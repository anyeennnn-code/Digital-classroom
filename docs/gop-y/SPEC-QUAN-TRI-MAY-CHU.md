# Spec 2: Góp ý – trang quản trị và máy chủ công ty — V1

*Ngày 07/12/2026. Phía người dùng: [SPEC-GOP-Y.md](SPEC-GOP-Y.md). Quyết định đã chốt: [README.md](README.md). Spec này nêu điều máy chủ phải làm và **điều kiện để hệ thống vận hành được** (mục 9–11). Công nghệ cụ thể (ngôn ngữ, khung, máy chủ web) do bộ phận IT chọn; chỗ spec đưa ví dụ (PostgreSQL, Nginx) là để nói rõ yêu cầu, không bắt buộc. Câu hỏi chưa chốt ở mục 13.*

## 1. Mục tiêu

1. Nhận góp ý của người không đăng nhập mà vẫn chặn được gửi rác, không ghi một phần phiếu, không tạo bản trùng.
2. Quản trị (nhóm phát triển, giáo viên phụ trách) xem tổng hợp theo phân hệ, đối tượng, khối lớp; đổi trạng thái xử lý; xuất CSV.
3. Không lưu thông tin định danh người gửi; tuân thủ Nghị định 13/2023/NĐ-CP (người gửi có thể là học sinh dưới 16 tuổi).
4. Chạy ổn định trên hạ tầng công ty, có sao lưu, giám sát, người chịu trách nhiệm rõ ràng.

## 2. Kiến trúc

```
Trình duyệt ──HTTPS──> [Máy chủ web / proxy ngược: TLS, nén, giới hạn kích thước, nhật ký truy cập]
                          ├── /            tệp tĩnh dist/ (index.html, toanpad.html, emu/…)
                          ├── /api/feedback          dịch vụ góp ý (công khai)
                          ├── /api/admin/…           dịch vụ góp ý (cần đăng nhập quản trị)
                          └── /api/health            kiểm tra sống
                       [Dịch vụ góp ý] ──> [Cơ sở dữ liệu]   (mạng nội bộ, không mở ra Internet)
```

- Trang và API **cùng nguồn** (cùng tên miền) → không cần CORS; cookie quản trị `SameSite=Strict` dùng được.
- Dịch vụ góp ý không có trạng thái trong bộ nhớ (trừ bộ đệm tạm) → chạy được nhiều bản sau proxy.
- Cơ sở dữ liệu chỉ nhận kết nối từ dịch vụ góp ý; tài khoản CSDL của dịch vụ chỉ có quyền trên các bảng ở mục 5.

## 3. Vai trò

| Vai trò | Xác thực | Được làm |
|---|---|---|
| Người dùng (GV / HS) | Không | `POST /api/feedback` |
| Quản trị – xem | Đăng nhập (mục 6) | Xem, lọc, thống kê, xuất CSV |
| Quản trị – xử lý | Đăng nhập | Như trên + đổi trạng thái, ghi chú, xóa góp ý |
| Quản trị hệ thống (IT) | Truy cập máy chủ | Thêm / bớt tài khoản quản trị, sao lưu, khôi phục, xem nhật ký |

“GV / HS” trong góp ý là thông tin người gửi tự khai, không phải quyền.

## 4. API

Mọi phản hồi là JSON UTF-8 (trừ CSV), có `Cache-Control: no-store`. Thời gian lưu và trả theo UTC dạng ISO 8601; giao diện quản trị đổi sang `Asia/Ho_Chi_Minh`.

### 4.1 `POST /api/feedback` (công khai)

Thân yêu cầu: như Spec 1 mục 7. Ràng buộc:

| Trường | Ràng buộc |
|---|---|
| `batch_id`, `items[].id`, `device` | UUID; các `id` khác nhau và khác `batch_id` |
| `role` | `gv` \| `hs` |
| `grade` | `role = hs`: `6`…`12` \| `khac`; `role = gv`: `thcs` \| `thpt` (08/12/2026). Sai cặp đối tượng – khối → `400` |
| `lang` | `vi` \| `en` |
| `app_version` | ≤ 40 ký tự `[0-9A-Za-z._-]` |
| `website` | phải rỗng (bẫy máy gửi rác) |
| `items` | 1–10 phần tử; `view` không trùng nhau |
| `items[].view` | `notemath`, `soan-de`, `mo-phong`, `phan-tu`, `thi-nghiem`, `stem`, `toan`, `video`, `may-tinh`, `khac` |
| `items[].stars` | số nguyên 1–5 |
| `items[].type` | `loi` \| `de-xuat` \| `noi-dung` \| `khen` |
| `items[].body` | ≤ 1000 ký tự **sau khi** cắt khoảng trắng, chuẩn hóa NFC, bỏ ký tự điều khiển (giữ xuống dòng) |

Xử lý theo thứ tự:

1. Phương thức khác `POST` → `405`. `Content-Type` khác `application/json` → `415`.
2. Thân > 24 KB → `413 {error:"too_large"}` (chặn ngay ở proxy). Không phải JSON → `400 {error:"bad_request"}`.
3. Có tiêu đề `Origin` mà khác tên miền của trang → `403 {error:"forbidden"}`.
4. `website` khác rỗng → trả `201` giả, **không ghi** (không cho máy gửi rác biết bị chặn); ghi đếm vào số liệu giám sát.
5. Kiểm mọi trường như bảng trên. Sai bất kỳ chỗ nào → **từ chối cả phiếu** `400 {error:"invalid", fields:["grade","items[2].stars"]}`.
6. `batch_id` đã có trong CSDL (hàng đợi gửi bù) → `201 {ok:true, batch_id, count}` ngay, **không** tính lượt ở bước 7.
7. Giới hạn tần suất, **đếm theo phiếu** (mục 7).
8. (Tùy chọn) bật captcha (`CAPTCHA_SECRET` có giá trị) → bắt buộc trường `captcha`, xác minh; sai → `403 {error:"captcha"}`. Captcha phải là dịch vụ công ty chấp nhận về dữ liệu (mục 13 Q6).
9. Ghi **mọi mục trong một giao dịch**; phần chung chép vào từng dòng; `ua_group` suy từ `User-Agent` (mục 5). Trùng `id` hoặc `(batch_id, view)` do đua nhau → coi như đã ghi. Lỗi khác → hủy cả giao dịch.
10. `201 {ok:true, batch_id, count}`. Lỗi CSDL → `500 {error:"server"}`, ghi nhật ký có mã yêu cầu, không trả chi tiết lỗi.

### 4.2 API quản trị (cần phiên đăng nhập)

Mọi đường dẫn `/api/admin/*`: không có phiên hợp lệ → `401`; có phiên nhưng không đủ quyền → `403`. Yêu cầu thay đổi dữ liệu (`PATCH`, `DELETE`, `POST`) bắt buộc tiêu đề `X-CSRF-Token` khớp phiên.

| Phương thức, đường dẫn | Quyền | Mô tả |
|---|---|---|
| `GET /api/admin/auth/login` | — | Bắt đầu đăng nhập (chuyển sang SSO, mục 6) |
| `GET /api/admin/auth/callback` | — | Nhận kết quả SSO, tạo phiên, chuyển về `/#gop-y-quan-tri` |
| `POST /api/admin/auth/logout` | đã đăng nhập | Hủy phiên |
| `GET /api/admin/me` | đã đăng nhập | `{name, role:"xem"\|"xu-ly", csrf}` |
| `GET /api/admin/stats?from&to` | xem | Chỉ số, bảng theo phân hệ, bảng chéo đối tượng × khối (mục 4.3) |
| `GET /api/admin/feedback?…` | xem | Danh sách có lọc, phân trang |
| `GET /api/admin/feedback/{id}` | xem | Một mục + các mục cùng `batch_id` |
| `PATCH /api/admin/feedback/{id}` | xử lý | Chỉ đổi `status`, `admin_note`; trường khác → `400` |
| `DELETE /api/admin/feedback/{id}?batch=0\|1` | xử lý | Xóa một mục hoặc cả phiếu |
| `GET /api/admin/feedback.csv?…` | xem | CSV theo cùng bộ lọc (mục 4.4) |

Tham số lọc danh sách: `from`, `to` (ngày, theo giờ Việt Nam), `view`, `role`, `grade`, `type`, `stars`, `status`, `q` (tìm trong nhận xét, không phân biệt hoa thường, ≤ 100 ký tự), `sort` (`new` | `old` | `stars_asc` | `stars_desc`), `page` (từ 1), `size` (≤ 100, mặc định 50). Giá trị lạ → `400`.

Trả về danh sách: `{total, page, size, rows:[{id, batch_id, batch_size, created_at, view, role, grade, stars, type, body, lang, app_version, ua_group, status, admin_note, updated_at}]}`.

### 4.3 Thống kê

`GET /api/admin/stats` trả:

- `kpi`: tổng số góp ý (mục), số phiếu, trung bình phân hệ mỗi phiếu, điểm trung bình (1 chữ số thập phân), số chưa xem, tỉ lệ Báo lỗi, tỉ lệ Khen ngợi.
- `by_view`: mỗi phân hệ – số góp ý, điểm trung bình, phân bố 1–5 sao, số theo 4 loại.
- `by_role_grade`: hàng `hs` × cột `6`…`12`, `khac`; hàng `gv` × cột `thcs`, `thpt` – số góp ý và điểm trung bình.
- `by_month`: 12 tháng gần nhất – số góp ý, điểm trung bình.

Nguyên tắc: **mỗi mục là một góp ý** khi đếm và tính trung bình.

### 4.4 CSV

- Theo bộ lọc đang áp dụng, tối đa 10 000 dòng (quá thì báo, đề nghị thu hẹp thời gian).
- UTF-8 có BOM, phân cách dấu phẩy, xuống dòng CRLF, ngày giờ `dd/MM/yyyy HH:mm` theo `Asia/Ho_Chi_Minh`.
- Cột: `ma, ma_phieu, thoi_gian, phan_he, doi_tuong, khoi, so_sao, loai, nhan_xet, ngon_ngu, phien_ban, trinh_duyet, trang_thai, ghi_chu`. Phân hệ, đối tượng, loại, trạng thái ghi bằng tên tiếng Việt.
- Ô bắt đầu bằng `=`, `+`, `-`, `@`, Tab, CR được thêm `'` ở đầu để chống chèn công thức khi mở bằng Excel.
- Tên tệp `gop-y_YYYY-MM-DD.csv`. Mỗi lần xuất ghi vào nhật ký thao tác quản trị.

### 4.5 `GET /api/health`

`200 {ok:true, db:true, version}` khi dịch vụ chạy và truy vấn được CSDL trong 2 giây; ngược lại `503`. Không cần đăng nhập, không trả thông tin nhạy cảm.

## 5. Cơ sở dữ liệu

Ví dụ cho PostgreSQL 14 trở lên (dùng hệ khác thì giữ đúng ràng buộc).

```sql
create table feedback (
  id           uuid primary key,                 -- mã của MỤC
  batch_id     uuid not null,                    -- mã PHIẾU
  created_at   timestamptz not null default now(),
  role         text not null check (role in ('gv','hs')),
  grade        text not null check (grade in ('6','7','8','9','10','11','12','khac','thcs','thpt')),
  view         text not null check (view in ('notemath','soan-de','mo-phong','phan-tu','thi-nghiem',
                                              'stem','toan','video','may-tinh','khac')),
  stars        smallint not null check (stars between 1 and 5),
  type         text not null check (type in ('loi','de-xuat','noi-dung','khen')),
  body         text not null default '' check (char_length(body) <= 1000),
  lang         text not null default 'vi' check (lang in ('vi','en')),
  app_version  text not null default '' check (char_length(app_version) <= 40),
  ua_group     text not null default '' check (char_length(ua_group) <= 40),
  status       text not null default 'moi' check (status in ('moi','da-xem','da-xu-ly')),
  admin_note   text not null default '' check (char_length(admin_note) <= 1000),
  updated_at   timestamptz not null default now(),
  updated_by   text not null default '',
  -- học sinh chọn lớp, giáo viên chọn cấp (08/12/2026)
  check ((role = 'hs' and grade in ('6','7','8','9','10','11','12','khac')) or (role = 'gv' and grade in ('thcs','thpt')))
);
create index feedback_created_idx on feedback (created_at desc);
create index feedback_view_idx    on feedback (view, created_at desc);
create index feedback_batch_idx   on feedback (batch_id);
create unique index feedback_batch_view_uq on feedback (batch_id, view);

create table feedback_rate (            -- chỉ để giới hạn tần suất, không nối với feedback
  key      text not null,               -- 'd:' || băm(thiết bị) | 'i:' || băm(IP)
  day      date not null,
  last_at  timestamptz not null,
  count    int  not null default 0,
  primary key (key, day)
);

create table admin_users (
  subject     text primary key,          -- mã người dùng từ SSO (hoặc tên đăng nhập)
  name        text not null,
  role        text not null check (role in ('xem','xu-ly')),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table admin_audit (
  id          bigserial primary key,
  at          timestamptz not null default now(),
  subject     text not null,
  action      text not null,             -- login, logout, update, delete, export
  target      text not null default '',  -- id mục / batch_id / bộ lọc CSV
  detail      jsonb not null default '{}'
);
```

- `ua_group`: nhóm thô do **máy chủ** suy từ `User-Agent` (ví dụ `chrome-desktop`, `safari-mobile`, `khac`). Không lưu chuỗi `User-Agent` gốc, không lưu IP.
- Thêm phân hệ mới vào nền tảng → sửa ràng buộc `view` bằng một bản chuyển đổi (migration) và danh sách ở Spec 1 mục 5.5 cùng lúc.
- Tài khoản CSDL của dịch vụ: `SELECT, INSERT, UPDATE, DELETE` trên 4 bảng; không có quyền tạo / xóa bảng. Bản chuyển đổi chạy bằng tài khoản riêng lúc triển khai.
- Mọi bản chuyển đổi lược đồ đánh số, lưu trong mã nguồn dịch vụ, chạy tự động khi triển khai, có cách quay lui.

## 6. Xác thực quản trị

- **Ưu tiên SSO của công ty** (OpenID Connect / SAML qua hệ thống tài khoản hiện có). Đăng nhập xong, `subject` phải có trong `admin_users` với `active = true`; không có → trang báo “Tài khoản này không có quyền quản trị góp ý”, không tạo phiên.
- Không có SSO: tài khoản nội bộ của dịch vụ, mật khẩu băm Argon2id (hoặc bcrypt cost ≥ 12), **bắt buộc xác thực hai lớp TOTP**, khóa 15 phút sau 5 lần sai liên tiếp. Không có “Quên mật khẩu” trên trang; IT đặt lại. **[Q2]**
- Phiên: cookie `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api/admin`; hết hạn sau 8 giờ hoặc 30 phút không hoạt động; đăng xuất hủy phiên ở máy chủ.
- Chống CSRF: mã `csrf` cấp qua `GET /api/admin/me`, gửi lại ở tiêu đề `X-CSRF-Token`.
- Ghi `admin_audit` cho đăng nhập, đăng xuất, đổi trạng thái, ghi chú, xóa, xuất CSV.

## 7. Chống gửi rác và giới hạn tần suất

Cả một trường học thường dùng **chung một địa chỉ IP**, nên không thể chỉ giới hạn theo IP. Dùng hai khóa theo người gửi và một hạn mức chung toàn hệ thống (bổ sung 22/12/2026 theo báo cáo SEC-01 của IT, chi tiết ở `van-hanh/SPEC-PDFJS-GOPY.md` mục 3):

| Khóa | Cách tính | Ngưỡng mặc định (biến môi trường) |
|---|---|---|
| Thiết bị | `băm(SALT_NGAY + IP + device)` | Hai phiếu cách nhau ≥ 30 giây (`RATE_DEVICE_GAP_S`); ≤ 20 phiếu / ngày (`RATE_DEVICE_DAY`) |
| IP | `băm(SALT_NGAY + IP)` | ≤ 600 phiếu / ngày (`RATE_IP_DAY`); cách nhau ≥ 1 giây |
| Toàn hệ thống | Một bộ đếm chung theo ngày giờ Việt Nam và một bộ đếm theo phút | ≤ 10 000 phiếu / ngày (`RATE_GLOBAL_DAY`, theo đề xuất của IT); ≤ 30 000 mục / ngày (`RATE_GLOBAL_ITEMS`); ≤ 300 phiếu / phút (`RATE_GLOBAL_MIN`). IT chỉnh theo dung lượng thật của máy (mục 9.6) |

- `SALT_NGAY` = HMAC-SHA-256(`RATE_SECRET`, ngày hiện tại theo giờ Việt Nam). Sang ngày mới thì khóa đổi, không theo dõi được một máy qua nhiều ngày.
- Kiểm và tăng đếm trong **một giao dịch** (khóa dòng), không để hai yêu cầu đồng thời cùng lọt.
- Thứ tự kiểm: phiếu trùng → thiết bị → IP → toàn hệ thống. Bộ đếm (cả bộ đếm chung) **chỉ tăng khi phiếu được nhận** và tăng theo số mục thật sự ghi được; lượt bị từ chối, lỗi hoặc phiếu trùng không làm đổi bộ đếm. Bộ đếm chung nằm trong CSDL nên mọi phiên bản dịch vụ dùng chung (không đếm trong bộ nhớ của từng tiến trình).
- Vượt → `429 {error:"rate_limited", scope:"device"|"ip"|"day"|"global", retry_after}` + tiêu đề `Retry-After`. `scope:"day"` khi hết hạn mức ngày của thiết bị; `scope:"global"` khi hết hạn mức chung, `retry_after` là số giây tới 0 giờ Việt Nam (hạn mức ngày) hoặc tới phút kế (hạn mức phút). Trình duyệt đã xử lí `429` theo `Retry-After`, giữ phiếu trong hàng đợi.
- Dọn `feedback_rate` dòng cũ hơn 2 ngày, mỗi ngày một lần.
- IP lấy từ tiêu đề do **proxy của công ty** đặt (ví dụ `X-Real-IP`); dịch vụ chỉ tin tiêu đề này khi yêu cầu đến từ địa chỉ proxy đã khai báo (`TRUSTED_PROXIES`).
- Proxy giới hạn thêm ở tầng mạng: `/api/feedback` ≤ 10 yêu cầu / giây mỗi IP, thân ≤ 24 KB.
- Ngưỡng là đề xuất. **[Q1]**
- Bộ kiểm thử F01–F15 của IT (`van-hanh/Bộ kiểm thử hạn mức góp ý (ZIP)/`) dùng làm phần nghiệm thu bổ sung cho mục này.

## 8. Bảo mật và quyền riêng tư

| Rủi ro | Biện pháp |
|---|---|
| Đọc trộm góp ý | API quản trị bắt buộc phiên + quyền; CSDL không mở ra Internet |
| Gửi rác hàng loạt | Mục 7; bẫy `website`; captcha tùy chọn; giới hạn ở proxy |
| Chèn mã (XSS) qua nhận xét | Giao diện quản trị hiện bằng `textContent` / `esc()`; CSP chặn mã nội tuyến lạ (mục 9.3) |
| Chèn SQL | Chỉ dùng truy vấn tham số hóa |
| Chèn công thức khi mở CSV | Mục 4.4 |
| Lộ bí mật | Bí mật đặt ở kho bí mật / biến môi trường của máy chủ, không trong mã nguồn, không trong trang |
| Lần ra người gửi | Không lưu tên, email, IP, `User-Agent` gốc; khóa giới hạn là băm có muối đổi theo ngày, bảng riêng, xóa sau 2 ngày |
| Nhật ký proxy chứa IP | Giữ nhật ký truy cập tối đa 14 ngày, chỉ IT xem; ghi trong chính sách quyền riêng tư **[Q4]** |
| Người gửi tự ghi thông tin cá nhân | Nhắc trong hộp; quản trị xóa được |
| Lưu quá lâu | Đề xuất: sau 24 tháng xóa nội dung `body`, `admin_note`, giữ số liệu thống kê **[Q3]** |

**Văn bản chính sách quyền riêng tư** (trang tĩnh, đường dẫn đưa vào `PHS_CONFIG.feedback.privacyUrl`) nêu: dữ liệu thu (đối tượng, khối, phân hệ, sao, loại, nhận xét, ngôn ngữ, phiên bản, nhóm trình duyệt), mục đích (cải thiện sản phẩm), nơi lưu (máy chủ công ty, tại …), thời hạn lưu, cách yêu cầu xóa (đầu mối liên hệ), lưu ý với học sinh dưới 16 tuổi theo NĐ 13/2023/NĐ-CP. **Bộ phận pháp chế của công ty duyệt trước khi mở.** **[Q5]**

## 9. Yêu cầu vận hành

Các yêu cầu dưới đây là điều kiện để mở tính năng cho người dùng thật. Cột “Bắt buộc” = phải có trước khi mở; “Nên có” = làm trong 1 tháng đầu.

### 9.1 Hạ tầng và môi trường

| # | Yêu cầu | Mức |
|---|---|---|
| H1 | Ba môi trường tách biệt: **phát triển**, **thử nghiệm (staging)**, **chính thức**; mỗi môi trường CSDL riêng, bí mật riêng | Bắt buộc (phát triển có thể là máy cá nhân) |
| H2 | Tên miền chính thức và tên miền thử nghiệm; chứng chỉ TLS tự gia hạn; chỉ HTTPS (HTTP chuyển hướng 301), bật HSTS | Bắt buộc |
| H3 | Máy chủ ứng dụng: tối thiểu 1 vCPU, 1 GB RAM cho dịch vụ góp ý; CSDL 2 vCPU, 2 GB RAM, 20 GB ổ SSD (dư nhiều so với ước tính mục 9.6) | Bắt buộc |
| H4 | Proxy ngược trước dịch vụ: TLS, nén gzip/brotli cho tệp tĩnh, giới hạn kích thước thân, giới hạn tốc độ, đặt `X-Real-IP` | Bắt buộc |
| H5 | Tệp tĩnh `dist/` (gồm `toanpad.html`, `emu/<model>/…` theo `dist/kem.json`) phục vụ đúng kiểu MIME; `index.html` không lưu bộ đệm lâu (`no-cache`), tệp khác lưu bộ đệm có kiểm tra | Bắt buộc |
| H6 | Đồng hồ máy chủ đồng bộ NTP; CSDL lưu UTC | Bắt buộc |
| H7 | Chạy 2 bản dịch vụ sau proxy để cập nhật không gián đoạn | Nên có |

### 9.2 Cấu hình và bí mật

| Biến | Bắt buộc | Ghi chú |
|---|---|---|
| `DATABASE_URL` | Có | Tài khoản quyền hạn chế (mục 5) |
| `PUBLIC_ORIGIN` | Có | Ví dụ `https://eduhub.<tên miền công ty>`; dùng kiểm `Origin` |
| `RATE_SECRET` | Có | Ngẫu nhiên ≥ 32 byte; đổi thì mọi bộ đếm trong ngày làm lại từ đầu |
| `TRUSTED_PROXIES` | Có | Địa chỉ proxy được tin tiêu đề IP |
| `SSO_ISSUER`, `SSO_CLIENT_ID`, `SSO_CLIENT_SECRET`, `SSO_REDIRECT_URI` | Có nếu dùng SSO | |
| `SESSION_SECRET` | Có | Ký cookie phiên |
| `RATE_DEVICE_GAP_S`, `RATE_DEVICE_DAY`, `RATE_IP_DAY` | Không | Mặc định 30, 20, 600 |
| `RATE_GLOBAL_DAY`, `RATE_GLOBAL_ITEMS`, `RATE_GLOBAL_MIN` | Không | Mặc định 10 000, 30 000, 300 (mục 7) |
| `CAPTCHA_SECRET` | Không | Bật captcha khi có |
| `RETENTION_MONTHS` | Không | Mặc định 24 |
| `FEEDBACK_ENABLED` | Không | `false` → `POST /api/feedback` trả `503`, trình duyệt giữ trong hàng đợi (tắt khẩn cấp) |

- Trang nhận cấu hình phía trình duyệt qua tệp `config.js` do máy chủ phục vụ (nạp trước mã trang): `window.PHS_CONFIG={feedback:{endpoint:'/api/feedback', enabled:true, privacyUrl:'/chinh-sach-gop-y.html'}}`. Tệp này **không chứa bí mật**. Cách chèn tệp vào `dist/index.html` (thẻ `<script src="config.js">` do build.py thêm) cần thống nhất với người làm Spec 1. **[Q7]**
- Bí mật nằm trong kho bí mật của công ty hoặc biến môi trường của dịch vụ; không đưa vào kho mã nguồn; đổi ít nhất mỗi năm và ngay khi nghi lộ.

### 9.3 Bảo mật vận hành

| # | Yêu cầu | Mức |
|---|---|---|
| B1 | Tiêu đề bảo mật: `Content-Security-Policy` (ít nhất `connect-src 'self'`, `frame-ancestors 'self'`, `object-src 'none'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` | Bắt buộc |
| B2 | CSP phải cho phép những gì trang đang dùng: phông Google Fonts, MathJax / pdf.js / JSXGraph từ CDN (hoặc tự lưu các thư viện đó trên máy chủ – khuyến nghị), khung `toanpad.html` và `emu/` cùng nguồn. Chạy toàn bộ kiểm thử trình duyệt của repo trên staging để chắc CSP không làm hỏng phân hệ nào | Bắt buộc |
| B3 | Cổng CSDL, cổng quản trị máy chủ chỉ mở trong mạng nội bộ / VPN | Bắt buộc |
| B4 | Cập nhật bản vá hệ điều hành, thư viện của dịch vụ hằng tháng; quét lỗ hổng phụ thuộc trong CI | Bắt buộc |
| B5 | Rà soát theo OWASP ASVS mức 1 trước khi mở; kiểm thử xâm nhập nhẹ (đường công khai, đường quản trị) | Nên có |
| B6 | Danh sách người có quyền quản trị rà soát mỗi học kì; người nghỉ việc khóa ngay (`active = false`) | Bắt buộc |

### 9.4 Sao lưu và khôi phục

| # | Yêu cầu | Mức |
|---|---|---|
| S1 | Sao lưu CSDL tự động mỗi ngày, giữ 30 bản ngày + 12 bản tháng; lưu ở vị trí tách khỏi máy chủ CSDL, mã hóa | Bắt buộc |
| S2 | Mục tiêu: mất tối đa 24 giờ dữ liệu (RPO), khôi phục trong 4 giờ (RTO) | Bắt buộc |
| S3 | Thử khôi phục sang staging ít nhất mỗi quý, ghi lại kết quả | Bắt buộc |
| S4 | Bản sao lưu cũng phải tuân thủ thời hạn lưu (bản quá hạn bị xóa theo lịch) | Bắt buộc |

### 9.5 Nhật ký, giám sát, cảnh báo

| # | Yêu cầu | Mức |
|---|---|---|
| G1 | Nhật ký dịch vụ dạng có cấu trúc (JSON): thời gian, mã yêu cầu, đường dẫn, mã trả về, thời gian xử lý, `scope` khi `429`. **Không** ghi thân yêu cầu, nhận xét, IP | Bắt buộc |
| G2 | Giám sát `/api/health` mỗi phút từ ngoài mạng; không đạt 3 lần liên tiếp → cảnh báo người trực | Bắt buộc |
| G3 | Chỉ số: số phiếu nhận / giờ, tỉ lệ `4xx`, `5xx`, `429`, số lần bẫy rác bắt được, độ trễ p95 của `POST /api/feedback`, dung lượng CSDL | Bắt buộc |
| G4 | Cảnh báo: bộ đếm chung đạt 80 % và 100 % hạn mức ngày (mỗi mức một lần mỗi ngày); `5xx` > 2 % trong 15 phút; độ trễ p95 > 1 giây trong 15 phút; số phiếu / giờ gấp 10 lần trung bình 7 ngày (nghi rác); ổ đĩa CSDL > 80 %; sao lưu ngày thất bại; chứng chỉ TLS còn < 14 ngày | Bắt buộc |
| G5 | Kênh nhận cảnh báo (email / chat nội bộ) và người nhận ghi rõ ở mục 9.8 | Bắt buộc |
| G6 | Nhật ký giữ 30 ngày (nhật ký proxy có IP: 14 ngày, mục 8) | Bắt buộc |

### 9.6 Dung lượng và hiệu năng

Ước tính để IT đối chiếu (thay bằng số thật khi có):

| Đại lượng | Giả định | Kết quả |
|---|---|---|
| Người dùng hoạt động / ngày | 20 000 | — |
| Tỉ lệ gửi góp ý / ngày | 1 % | 200 phiếu ≈ 300 mục / ngày |
| Cao điểm (đầu giờ học, cả lớp gửi cùng lúc) | 40 phiếu trong 1 phút từ một IP | Ngưỡng IP 600 / ngày, cách 1 giây vẫn nhận đủ |
| Kích thước một dòng | ≈ 1 KB kể cả chỉ mục | ≈ 110 MB / năm |
| Trường hợp xấu nhất: bị gửi rác chạm hạn mức chung mỗi ngày | 10 000 phiếu × tối đa ≈ 35 KB | ≈ 350 MB / ngày; IT đặt `RATE_GLOBAL_DAY` sao cho ổ CSDL chịu được ít nhất thời gian từ lúc cảnh báo 80 % tới lúc người trực xử lí |

Yêu cầu: `POST /api/feedback` p95 ≤ 300 ms ở 20 yêu cầu / giây; trang quản trị tải thống kê ≤ 2 giây với 500 000 dòng. Mức khả dụng mục tiêu: 99,5 % theo tháng trong giờ học (6:00–22:00); ngoài giờ cho phép bảo trì có báo trước. Khi dịch vụ góp ý ngừng, phần còn lại của trang vẫn chạy (trình duyệt giữ góp ý trong hàng đợi).

### 9.7 Triển khai và thay đổi

| # | Yêu cầu | Mức |
|---|---|---|
| T1 | Mã nguồn dịch vụ trong kho mã của công ty; mọi thay đổi qua PR có người duyệt | Bắt buộc |
| T2 | CI: kiểm thử tự động (mục 12), quét phụ thuộc, dựng gói / ảnh container có số phiên bản | Bắt buộc |
| T3 | Triển khai staging trước, chạy kiểm thử nghiệm thu, rồi mới lên chính thức; có lệnh quay lui về bản trước trong 15 phút | Bắt buộc |
| T4 | Bản chuyển đổi CSDL chạy tự động, tương thích ngược ít nhất một phiên bản (thêm cột trước, bỏ cột sau) | Bắt buộc |
| T5 | Mỗi lần cập nhật `dist/` của Phòng Học Số (theo quy trình build.py) phải chép đủ tệp trong `dist/kem.json`; tệp `config.js` của máy chủ không bị ghi đè | Bắt buộc |
| T6 | Lịch bảo trì báo trước 48 giờ trên trang nếu ngừng quá 30 phút | Nên có |

### 9.8 Con người và quy trình

| Việc | Người chịu trách nhiệm (công ty điền) |
|---|---|
| Vận hành máy chủ, sao lưu, cảnh báo, bản vá | … (IT) |
| Phát triển, sửa lỗi dịch vụ góp ý | … |
| Cấp / thu hồi quyền quản trị | … |
| Đọc và phân loại góp ý (ít nhất 2 lần / tuần) | … (đề xuất: An Yênnn hoặc người được giao) |
| Nhận và xử lý yêu cầu xóa dữ liệu | … |
| Xử lý sự cố ngoài giờ (có / không) | … |

Quy trình xử lý góp ý đề xuất: `moi` → đọc, phân loại → `da-xem` → chuyển thành việc trong danh sách việc của nhóm (ghi mã việc vào `admin_note`) → khi phát hành bản sửa thì `da-xu-ly`.

Quy trình sự cố: phát hiện (cảnh báo) → báo kênh nội bộ → tắt khẩn cấp bằng `FEEDBACK_ENABLED=false` nếu bị rác hoặc lỗi dữ liệu → khắc phục → ghi lại nguyên nhân trong 3 ngày làm việc. Nghi lộ dữ liệu cá nhân: báo đầu mối pháp chế ngay (NĐ 13/2023 có thời hạn thông báo).

### 9.9 Danh sách bộ phận IT cần xác nhận trước khi làm

- [ ] Tên miền chính thức, tên miền staging, nơi cấp chứng chỉ TLS.
- [ ] Hạ tầng: máy ảo / container / Kubernetes; hệ CSDL dùng được (PostgreSQL hay hệ khác).
- [ ] Có SSO công ty không; giao thức (OIDC / SAML); ai cấp `client_id`.
- [ ] Proxy ngược đang dùng, cách đặt tiêu đề IP thật, khả năng giới hạn tốc độ.
- [ ] Kho bí mật đang dùng.
- [ ] Nơi lưu bản sao lưu, công cụ giám sát và kênh cảnh báo.
- [ ] CI/CD và kho mã cho dịch vụ.
- [ ] CSP có chấp nhận tải thư viện từ CDN không, hay phải tự lưu (ảnh hưởng MathJax, pdf.js, JSXGraph, phông).
- [ ] Thời hạn giữ nhật ký proxy hiện tại.
- [ ] Người chịu trách nhiệm ở bảng mục 9.8.

## 10. Trang quản trị

### 10.1 Truy cập

- Hiện trong nền tảng ở `#gop-y-quan-tri`, là phân hệ ẩn (không có mục trên thanh phân hệ). Mã giao diện nằm trong module `gopy_qt` (`deps: core, gopy`); **không chứa dữ liệu hay bí mật**, mọi dữ liệu lấy qua API có phiên. **[Q8]**
- Chưa đăng nhập: khung “Đăng nhập quản trị” có nút **Đăng nhập bằng tài khoản công ty** (gọi `/api/admin/auth/login`). Đăng nhập xong quay về `#gop-y-quan-tri`.
- Không có quyền: “Tài khoản này không có quyền quản trị góp ý.” + Đăng xuất.
- Hết phiên giữa chừng: quay về khung đăng nhập, giữ bộ lọc trong `sessionStorage`.

### 10.2 Bố cục

1. **Đầu trang** (`.vhead`): tiêu đề “Góp ý của người dùng”, tên người đăng nhập, bộ lọc thời gian (7 ngày · 30 ngày · Học kì này · Tất cả · Tùy chọn từ – đến), nút **Tải CSV**, **Làm mới**, **Đăng xuất**.
2. **Hàng chỉ số**: Tổng góp ý · Số phiếu · Điểm trung bình (★) · Chưa xem · Tỉ lệ Báo lỗi · Tỉ lệ Khen ngợi.
3. **Bảng theo phân hệ**: Phân hệ · Số góp ý · Điểm trung bình · Phân bố 1–5 sao (thanh ngang 5 đoạn) · Báo lỗi · Đề xuất · Nội dung · Khen. Bấm dòng → lọc danh sách theo phân hệ.
4. **Bảng chéo đối tượng × khối**: hàng HS × cột 6…12, Khác; hàng GV × cột THCS, THPT; ô “số góp ý (điểm trung bình)”.
5. **Danh sách góp ý**: bộ lọc Đối tượng · Khối · Phân hệ · Loại · Số sao · Trạng thái · ô tìm trong nhận xét. Cột: Thời gian · Phân hệ · Đối tượng / khối · ★ · Loại · Nhận xét (rút gọn) · Trạng thái (ô chọn, chỉ quyền xử lý) · biểu tượng “phiếu {n} phân hệ” khi phiếu có nhiều mục. 50 dòng / trang.
6. **Khung chi tiết** khi bấm một dòng: toàn văn nhận xét, ngôn ngữ, phiên bản, nhóm trình duyệt, ô ghi chú (lưu khi rời ô), nút **Xóa mục** / **Xóa cả phiếu** (hỏi xác nhận), khối **Cùng phiếu ({n} phân hệ)** liệt kê các mục cùng `batch_id`.

Biểu đồ, bảng theo `drawChart` và hệ thống thiết kế hiện có (`docs/giao-dien/HE-THONG-THIET-KE.md`); đúng ở sáng / tối, rộng 400 px (bảng cuộn trong khung).

### 10.3 Thao tác

- Đổi trạng thái: chọn tự do giữa Mới / Đã xem / Đã xử lí; lưu ngay, báo “Đã lưu”; lỗi → trả giá trị cũ, báo lỗi.
- Mở chi tiết **không** tự đổi Mới → Đã xem. **[Q9]**
- Không cập nhật thời gian thực; tải lại khi bấm Làm mới hoặc đổi bộ lọc. Mỗi lần tải hẹn giờ 10 giây.
- Trạng thái rỗng: “Chưa có góp ý nào trong khoảng thời gian này.” Lỗi: “Chưa tải được dữ liệu.” + **Thử lại**.

## 11. Thời hạn lưu và xóa dữ liệu

- Tác vụ hằng ngày: `feedback_rate` cũ hơn 2 ngày → xóa; `feedback` cũ hơn `RETENTION_MONTHS` → xóa nội dung `body`, `admin_note` (giữ các cột còn lại cho thống kê); `admin_audit` cũ hơn 24 tháng → xóa.
- Yêu cầu xóa của người gửi: người gửi ẩn danh nên chỉ tìm được theo nội dung, thời gian, phân hệ họ cung cấp; quản trị xóa bằng giao diện, thao tác ghi vào `admin_audit`.

## 12. Tiêu chí nghiệm thu

### 12.1 API công khai

| Mã | Ca | Kết quả mong đợi |
|---|---|---|
| TC-S1 | Phiếu 1 mục hợp lệ | `201`; 1 dòng |
| TC-S2 | Phiếu 3 mục hợp lệ | `201 count=3`; 3 dòng cùng `batch_id` |
| TC-S3 | Gửi lại cùng phiếu ngay sau đó | `201`, không `429`, không thêm dòng |
| TC-S4 | Phiếu 3 mục, mục 3 `stars=0` | `400 fields=["items[2].stars"]`; không dòng nào được ghi |
| TC-S5 | 2 mục cùng `view`; 11 mục; `view="phieu"` | `400` |
| TC-S6 | `role="x"`, `grade="5"`, body 1001 ký tự | `400` liệt kê đủ trường sai |
| TC-S7 | Thân 30 KB | `413` |
| TC-S8 | Bẫy `website` có giá trị | `201`, không dòng mới, chỉ số bẫy tăng |
| TC-S9 | `Origin` lạ | `403` |
| TC-S10 | Hai phiếu khác nhau cùng thiết bị cách 5 giây | Lần 2 `429 scope=device`, có `Retry-After` |
| TC-S11 | 21 phiếu / ngày cùng thiết bị (giảm ngưỡng khi thử) | Lần 21 `429 scope=day` |
| TC-S12 | 50 thiết bị khác nhau cùng IP, mỗi máy 1 phiếu | Đều `201` |
| TC-S13 | 20 yêu cầu đồng thời cùng thiết bị | Đúng 1 phiếu được ghi |
| TC-S14 | CSDL ngừng | `500 {error:"server"}`; `/api/health` trả `503`; cảnh báo bắn |
| TC-S15 | `FEEDBACK_ENABLED=false` | `503`; trình duyệt giữ trong hàng đợi (Spec 1 TC-U5) |
| TC-S17 | Đặt bộ đếm chung = hạn mức − 1 (trên staging), 20 yêu cầu đồng thời khác thiết bị, IP | Đúng 1 phiếu `201`, 19 lượt `429 scope=global`; bộ đếm = hạn mức |
| TC-S18 | Lỗi CSDL khi ghi phiếu sau bước kiểm hạn mức | Mọi bộ đếm giữ nguyên |
| TC-S19 | Sang 0 giờ Việt Nam / sang phút kế sau khi chạm hạn mức chung | Nhận lại bình thường; `Retry-After` lúc bị chặn khớp thời điểm này |
| TC-S20 | `X-Forwarded-For` / `X-Real-IP` giả từ máy không thuộc `TRUSTED_PROXIES` | Không dùng được để lách giới hạn IP, thiết bị |
| TC-S16 | Kiểm tra CSDL sau các ca trên | Không có cột / bảng nào chứa IP hay `User-Agent` gốc |

### 12.2 Quản trị và bảo mật

| Mã | Ca | Kết quả mong đợi |
|---|---|---|
| TC-A1 | Gọi `/api/admin/feedback` không phiên | `401` |
| TC-A2 | Đăng nhập SSO, không có trong `admin_users` | Không tạo phiên, báo không có quyền |
| TC-A3 | Quyền xem gọi `PATCH` | `403` |
| TC-A4 | `PATCH` thiếu `X-CSRF-Token` | `403` |
| TC-A5 | `PATCH` đổi `stars` | `400`; dữ liệu không đổi |
| TC-A6 | Số liệu `stats` | Khớp truy vấn SQL đối chứng |
| TC-A7 | Lọc Phân hệ + Loại + 30 ngày | Danh sách và CSV đúng bộ lọc |
| TC-A8 | CSV mở bằng Excel | Tiếng Việt đúng dấu; ô `=1+1` hiện thành chữ |
| TC-A9 | Nhận xét `<script>…` hiện ở trang quản trị | Hiện nguyên văn, không chạy |
| TC-A10 | Đổi trạng thái, xóa, xuất CSV | Có dòng tương ứng trong `admin_audit` |
| TC-A11 | Hết phiên giữa chừng | Về khung đăng nhập, giữ bộ lọc |

### 12.3 Vận hành (trên staging)

| Mã | Ca | Kết quả mong đợi |
|---|---|---|
| TC-O1 | Khôi phục bản sao lưu đêm trước sang CSDL trống | Số dòng khớp; dịch vụ chạy được |
| TC-O2 | Cập nhật dịch vụ khi đang gửi liên tục | Không mất phiếu (trình duyệt gửi lại được) |
| TC-O3 | Quay lui về bản trước | ≤ 15 phút, dữ liệu còn nguyên |
| TC-O4 | Toàn bộ kiểm thử trình duyệt của repo chạy trên staging (có CSP) | Đạt như khi chạy cục bộ |
| TC-O5 | Tắt dịch vụ góp ý | Các phân hệ khác của trang vẫn dùng được |

## 13. Câu hỏi còn mở

| # | Câu hỏi | Đề xuất |
|---|---|---|
| Q1 | Ngưỡng giới hạn tần suất (mục 7) | Thiết bị 30 giây, 20 phiếu / ngày; IP 600 phiếu / ngày; toàn hệ thống 10 000 phiếu, 30 000 mục / ngày, 300 phiếu / phút (IT xác nhận theo dung lượng máy) |
| Q2 | Đăng nhập quản trị bằng SSO công ty hay tài khoản riêng | SSO nếu có |
| Q3 | Thời hạn lưu nội dung nhận xét | 24 tháng, sau đó xóa nội dung, giữ số liệu |
| Q4 | Thời hạn giữ nhật ký proxy có IP | 14 ngày |
| Q5 | Đầu mối nhận yêu cầu xóa dữ liệu, người duyệt chính sách | Công ty chỉ định |
| Q6 | Captcha: có bật không, dùng dịch vụ nào | Không bật lúc đầu; bật khi thấy rác |
| Q7 | Cách đưa `config.js` vào trang (build.py thêm thẻ script hay máy chủ chèn) | build.py thêm `<script src="config.js">`, thiếu tệp thì trang vẫn chạy |
| Q8 | Trang quản trị nằm trong nền tảng (`#gop-y-quan-tri`) hay đường dẫn riêng do máy chủ phục vụ (`/quan-tri/`) | Trong nền tảng như đã thống nhất; nếu IT muốn tách khỏi mã công khai thì chuyển sang đường dẫn riêng, API giữ nguyên |
| Q9 | Mở chi tiết có tự đổi Mới → Đã xem không | Không |
| Q10 | Có phân quyền xem / xử lý hay mọi quản trị cùng quyền | Có hai mức như mục 3 |
