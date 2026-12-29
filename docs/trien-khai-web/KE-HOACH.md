# Kế hoạch đưa BITEX EduHub lên web (Vercel + Supabase) — bản 2, chờ duyệt

*Ngày 09/12/2026. Người duyệt: An Yênnn. Chưa sửa mã nào; mọi mục dưới đây là đề xuất. Bản 2: thêm quyết định D8–D13, thư viện Video chỉ xem trên trang, bỏ đăng nhập.*

## 0. Quyết định đã chốt (09/12/2026)

| # | Nội dung | Quyết định |
|---|---|---|
| D1 | Quan hệ với artifact claude.ai | **Chạy song song**, artifact là bản chính. **Đổi ngày 26/12/2026:** bản web là bản chính, artifact dừng ở phiên bản 128, không cập nhật nữa |
| D2 | Supabase dùng cho | **Góp ý** và **thư viện Video** |
| D3 | Thư viện Video | **Chỉ dán liên kết**, không tải tệp video lên (bản Vercel) |
| D4 | Tài khoản | Vercel, Supabase **cá nhân** của An Yênnn, không phải của công ty |
| D5 | Tên miền | Tạm dùng `….vercel.app`; địa chỉ trên hosting công ty: `hub.bitexedu.com` (IT đề xuất, thay cho `bitexeduhub.com` chọn ngày 23/12/2026); chạy thử ở `appp2026.bitex.vn`. Ngày mở trang trên máy chủ công ty giáo viên chọn: **12/01/2027**, chờ IT xác nhận; gói chính thức dự kiến gửi 05/01/2027. Hosting `public_html`, PHP, MySQL; góp ý ghi vào MySQL bằng `api/feedback.php` |
| D6 | Bản giả lập BITEX | Được phép đưa lên web công khai |
| D7 | Định hướng | Sau này chuyển lên máy chủ công ty → **trang không gọi thẳng Supabase**, mọi chỗ phụ thuộc nhà cung cấp nằm sau một lớp trung gian hoặc cấu hình |
| D8 | Đăng nhập | **Không ai đăng nhập trên trang**, kể cả giáo viên |
| D9 | Người quản lý, vận hành | **Chỉ An Yênnn** |
| D10 | Cách quản lý video | Thêm, sửa, xóa trong **Table editor của Supabase**; trang bản Vercel chỉ để xem |
| D11 | Gói Vercel | **Hobby** (An Yênnn chấp nhận điều khoản) |
| D12 | Video có sẵn trên artifact | **Không chép** sang Supabase |
| D13 | Dải thông báo bản thử nghiệm | **Có hiện** một lần (mục 8); trang quyền riêng tư ghi người vận hành là “An Yênnn”, liên hệ qua nút Góp ý |

## 1. Kiến trúc

```
Trình duyệt ── https://<ten>.vercel.app
   ├── /                 tệp tĩnh: index.html, toanpad.html, emu/fx580vnx/…, emu/fx880plus/…
   ├── /api/feedback  ──(Vercel rewrite)──> Supabase Edge Function "feedback" ──> bảng feedback, feedback_rate
   └── Thư viện Video ──(REST chỉ đọc, khóa công khai anon + RLS)──> bảng videos
                                   An Yênnn thêm / sửa / xóa trong bảng điều khiển Supabase
```

- Góp ý đi **cùng tên miền** (`/api/feedback`) đúng như `SPEC-QUAN-TRI-MAY-CHU.md` mục 2 → khi chuyển lên máy chủ công ty chỉ đổi đích của đường dẫn, trang không đổi.
- Video gọi Supabase qua **lớp lưu trữ** `VIDEO_STORE` (mục 5) → khi chuyển chỉ thêm một cách nối mới.
- Không dùng thư viện `supabase-js` (tránh thêm mã ngoài 1 tệp CDN); gọi REST (PostgREST) bằng `fetch`.

## 2. Dựng theo đích (`build.py`, `build.ps1`)

**Thêm tùy chọn `--dich claude|vercel`** (mặc định `claude`, kết quả như hiện nay, không đổi một byte nào của `dist/`).

`--dich vercel` dựng vào thư mục riêng `dist_vercel/`:

1. Chèn ngay sau `<head>` của `index.html`, **trước** đoạn chống nhúng của `shell.html`:
   ```html
   <script>window.PHS_CONFIG={target:'vercel',version:'…',
     feedback:{endpoint:'/api/feedback',enabled:true,privacyUrl:'/rieng-tu.html'},
     video:{backend:'supabase',url:'https://<ref>.supabase.co',anon:'<khóa anon>'},
     frameAncestors:[]};</script>
   ```
   Giá trị lấy từ tệp `plat/dich/vercel.json` (chỉ chứa giá trị **công khai**: địa chỉ Supabase, khóa anon). Không có khóa bí mật nào trong repo.
2. Chép `emu/…` như mục `kem`, rồi **thay nội dung thẻ** `meta[name="bitex-export-origins"]` trong `emu/fx580vnx/index.html`, `emu/fx880plus/index.html` bằng danh sách origin của đích (`https://<ten>.vercel.app`). Đã kiểm tra: `bridge.js` của cả hai model chỉ đọc thẻ meta này, nên thay ở bước dựng cho kết quả như đóng gói lại bằng `emu_sync.py`. Tệp gốc trong `modules/calc/emu/` không đổi.
3. Thêm `rieng-tu.html` (chính sách quyền riêng tư, mục 7) và `vercel.json`.
4. Ghi `dist_vercel/kem.json` như bản claude.

`build.ps1` làm đúng như trên (quy tắc hai tệp cho cùng kết quả).

## 3. Vercel

### 3.1 Cách đưa lên
- **Đề xuất:** dựng trên máy (hoặc phiên Claude Code) rồi đẩy bằng `vercel deploy --prebuilt --prod` từ `dist_vercel/`. Không phụ thuộc máy dựng của Vercel có Python hay không, và bản lên web giống hệt bản đã kiểm thử.
- Phương án khác (cần thử trước): nối repo GitHub, Build Command `cd plat && python3 build.py --dich vercel`, Output `plat/dist_vercel`.
- **Tắt bản xem trước (preview)** hoặc chấp nhận trên preview: cổng máy tính BITEX không mở (origin ngẫu nhiên) và góp ý bị Edge Function từ chối vì Origin lạ.

### 3.2 `vercel.json`
```json
{
  "cleanUrls": false,
  "rewrites": [{ "source": "/api/feedback", "destination": "https://<ref>.supabase.co/functions/v1/feedback" }],
  "headers": [
    { "source": "/(.*)", "headers": [
      { "key": "Content-Security-Policy", "value": "frame-ancestors 'self'" },
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
      { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" } ] },
    { "source": "/emu/(.*)", "headers": [ { "key": "Cache-Control", "value": "public, max-age=86400" } ] }
  ]
}
```
- `frame-ancestors 'self'` áp cho cả `emu/…` (tệp BITEX không có đoạn chặn nhúng – mục 1.2 báo cáo bảo mật phiên bản 121).
- **Chưa đặt `script-src`** ở giai đoạn này: trang tải mã từ `cdn.jsdelivr.net` (JSXGraph, nerdamer), `cdnjs.cloudflare.com` (MathJax, pdf.js), `fonts.googleapis.com` / `fonts.gstatic.com`, và có mã nội tuyến lớn. CSP chặt cho mã cần một đợt riêng (băm hoặc nonce cho khối mã) – ghi ở mục 10.
- Cần kiểm tra khi chạy thật: qua rewrite ngoài, Supabase nhận được tiêu đề `Origin` và IP người dùng (`x-forwarded-for`) như mong muốn không (mục 4.3).

### 3.3 Điều khoản
Dùng gói Hobby (D11). Gói này ghi chỉ dùng phi thương mại, cá nhân; An Yênnn đã biết và chấp nhận. Nếu sau này trang thu phí hoặc công ty dùng chính thức thì chuyển gói hoặc chuyển lên máy chủ công ty.

## 4. Góp ý trên Supabase

> **Đã làm (09/12/2026):** `supabase/migrations/20261209085425_gop_y.sql` (bảng, hàm `feedback_submit` ghi một giao dịch có giới hạn tần suất, `feedback_cleanup` + pg_cron 02:17 giờ VN), `supabase/functions/feedback/` (`logic.js` thuần – kiểm thử `tests/t_gopy_may_chu.mjs`; `index.ts`). Khóa bí mật đọc từ `SUPABASE_SECRET_KEYS` (biến mặc định của Supabase) nên **không cần đặt bí mật nào**; `RATE_SECRET`, `ALLOWED_ORIGINS`, ngưỡng tần suất là tùy chọn. Origin mặc định: `https://bitexeduhub.vercel.app`, `https://bitexeduhub-*.vercel.app`.

### 4.1 Cơ sở dữ liệu (bản chuyển đổi `supabase/migrations/0001_feedback.sql`)
- Bảng `feedback`, `feedback_rate` **chép nguyên** từ `SPEC-QUAN-TRI-MAY-CHU.md` mục 5 (cùng tên cột, cùng ràng buộc, cùng chỉ mục) → khi chuyển chỉ cần `pg_dump` bảng `feedback` rồi nạp vào CSDL công ty.
- **Không** tạo `admin_users`, `admin_audit` (giai đoạn này không có trang quản trị).
- Bật RLS cho cả hai bảng, **không tạo policy nào** cho `anon`, `authenticated` → chỉ Edge Function (dùng khóa `service_role`) đọc, ghi được.
- Vùng máy chủ: Singapore (`ap-southeast-1`).

### 4.2 Edge Function `feedback` (`supabase/functions/feedback/index.ts`)
Làm đúng `SPEC-QUAN-TRI-MAY-CHU.md` mục 4.1 (bước 1–10) và mục 7:
- `verify_jwt = false` (người gửi không đăng nhập).
- Kiểm `Origin` thuộc danh sách `ALLOWED_ORIGINS` (biến bí mật của hàm: `https://<ten>.vercel.app`).
- Thân ≤ 24 KB, kiểm từng trường, bẫy `website`, `batch_id` đã có → 201 ngay.
- Giới hạn tần suất theo thiết bị và IP với `SALT_NGAY = HMAC(RATE_SECRET, ngày giờ VN)`; kiểm và tăng đếm trong **một hàm SQL** (`security definer`, khóa dòng) để hai yêu cầu đồng thời không cùng lọt.
- Ghi mọi mục trong một giao dịch (hàm SQL `feedback_insert(jsonb)`), trùng `id` / `(batch_id, view)` coi như đã ghi.
- Suy `ua_group`; **không lưu IP, không lưu User-Agent gốc**.
- Bí mật: `SUPABASE_SERVICE_ROLE_KEY` (Supabase tự cấp), `RATE_SECRET`, `ALLOWED_ORIGINS` – đặt bằng `supabase secrets set`, không ghi vào repo.
- Dọn `feedback_rate` cũ hơn 2 ngày: `pg_cron` mỗi ngày.

### 4.3 Điểm cần kiểm khi chạy thật
- IP người dùng: qua rewrite của Vercel, IP đầu tiên trong `x-forwarded-for` có phải IP người dùng không. Nếu không tin được thì giới hạn chỉ theo thiết bị + giới hạn tổng mỗi ngày, ghi rõ trong tài liệu.
- Gói miễn phí tạm dừng dự án sau khoảng 7 ngày không có truy cập: góp ý **không mất** vì hàng đợi trên máy gửi lại sau (`gopy.js` đã có lùi thời gian); cần một người vào bảng điều khiển bật lại dự án.

### 4.4 Xem góp ý
Giai đoạn này **không làm trang quản trị**: xem, lọc, xuất CSV ngay trong bảng điều khiển Supabase (Table editor / SQL). Trang quản trị theo spec công ty để lúc chuyển lên máy chủ công ty.

### 4.5 Phía trang
Không sửa `gopy.js`: chỉ cần `PHS_CONFIG.feedback` do bước dựng chèn (mục 2). Bản claude.ai giữ như cũ (chỉ hàng đợi trên máy).

### 4.6 BM-2 — hạn mức chung, IP, Origin (SEC-01, báo cáo IT 22/12/2026)

Chi tiết và kiểm thử: `van-hanh/SPEC-PDFJS-GOPY.md` mục 3. Tóm tắt phần đã làm trên Supabase:

- **Bộ đếm chung** (`supabase/migrations/20261223025730_gop_y_han_muc_chung.sql`, G1): thêm cột `items` vào `feedback_rate`, khóa `g:all` (ngày) và `g:min` (phút) trong giờ Việt Nam; hàm `feedback_submit` mới 12 tham số (thêm `day_all` 1000, `day_items` 3000, `burst_n` 60, `p_now` cho kiểm thử); thứ tự khóa thiết bị → IP → `g:min` → `g:all`; bộ đếm chỉ tăng sau khi ghi mục, theo số dòng thật; hàm cũ 8 tham số bị xóa. Ngưỡng chỉnh bằng biến môi trường `RATE_GLOBAL_DAY`, `RATE_GLOBAL_ITEMS`, `RATE_GLOBAL_MIN`. **Supabase dùng 1000/3000/60; máy chủ công ty dùng 10000/30000/300** (lí do: CSDL gói miễn phí 500 MB; xem `SPEC-PDFJS-GOPY.md` 3.2, 6.7).
- **IP đáng tin** (`logic.js`, G2): `normIp` gom IPv6 theo /64, đổi `::ffff:1.2.3.4` về IPv4, bỏ cổng / ngoặc; `pickIps` chọn IP theo **khảo sát G2.1 (23/12/2026)**: gọi thẳng Supabase thì `X-Forwarded-For` giả bị thay hẳn, `cf-connecting-ip` là IP thật; qua trang web thì `cf-connecting-ip` là IP **máy chủ Vercel** (Amazon, Hồng Kông), IP người dùng ở `x-vercel-forwarded-for`. Vì vậy: hạn mức IP (600 phiếu/ngày) tính theo IP nối tới Supabase – với lượt qua web là theo từng máy chủ Vercel; khóa thiết bị băm theo IP người dùng; lượt qua Vercel không áp khoảng cách 1 giây (nhiều người dùng chung máy chủ).
- **Giới hạn ở cổng (G4.2, bật 23/12/2026):** Vercel → dự án `bitexeduhub` → Firewall, quy tắc Request Path = `/api/feedback`, Fixed Window 60 giây, 50 lượt mỗi IP, vượt thì 429. Gói Hobby chỉ có 1 quy tắc loại này. Cấu hình nằm trên Vercel, không có trong repo; tạo lại dự án thì phải đặt lại.
- **Origin** (G3): mặc định thu còn `https://bitexeduhub.vercel.app` và `https://bitexeduhub-*-an-yen.vercel.app` (nhóm Vercel `an-yen`); mẫu không có phần đầu / đuôi cố định (như `https://*.vercel.app`) bị loại lúc khởi động hàm.
- **Cảnh báo** (G1.14): hàm trả `warn` = `global_80` / `global_full`; Edge Function ghi vào Logs (không kèm IP, mã máy, nội dung). Gói miễn phí không tự gửi cảnh báo → An Yênnn xem trong Supabase → Edge Functions → Logs. Cảnh báo tự động để dành cho máy chủ công ty.

**G4 — giới hạn ở cổng (trước Edge Function):**
- G4.1: Supabase **không** có chỗ đặt giới hạn tần suất cho Edge Function; hạn mức chung trong CSDL là lớp chặn cuối.
- G4.2: nếu gói Hobby của Vercel có Firewall với quy tắc giới hạn tần suất, thêm một quy tắc cho `/api/feedback` (ví dụ 10 lượt/phút mỗi IP) trong giao diện Vercel (Project → Firewall). **Chỉ chặn lượt đi qua Vercel**, không chặn lượt gọi thẳng URL Supabase.
- G4.3 (**rủi ro còn lại, chấp nhận ở giai đoạn thử nghiệm**): lượt gọi thẳng `https://<ref>.supabase.co/functions/v1/feedback` vẫn tốn lượt gọi Edge Function (500 000/tháng). Hạn mức chung giữ CSDL không đầy nhưng không ngăn tiêu hết lượt gọi. Đóng hẳn (làm khi cần): hàm trung gian trên Vercel gắn tiêu đề bí mật, Edge Function từ chối lượt thiếu tiêu đề.
- G4.4: máy chủ công ty đặt giới hạn ở proxy nginx theo IP thật (`SPEC-QUAN-TRI-MAY-CHU.md` mục 7).

## 5. Thư viện Video trên Supabase (chỉ liên kết, chỉ xem trên trang)

> **Đã làm (09/12/2026), khác bản kế hoạch:** `video/store.js` (`window.VIDEO_STORE`) chỉ có cách nối `supabase` (đọc). Trên claude.ai (`window.claude`) và khi không có cấu hình, `video.js` chạy đúng mã cũ – không bọc lại phần claude / local để không đổi hành vi của artifact. Thêm cách nối `api` sau này: thêm vào `VIDEO_STORE.get()`. Hướng dẫn quản lý: `QUAN-LY-VIDEO.md`.

### 5.1 Lớp lưu trữ `VIDEO_STORE` (tệp mới `video/store.js`, ghép trước `video.js`)
Giao diện chung, `video.js` chỉ gọi lớp này:
```
VIDEO_STORE.init()   → {canEdit, canUpload, mode}
VIDEO_STORE.list()   → [{id,title,subject,grade,desc,url,assetId,at}]
VIDEO_STORE.add(doc) / update(id, doc) / remove(id)   // cách nối không cho ghi thì báo lỗi
VIDEO_STORE.watch(cb)
```
Ba cách nối, chọn theo `PHS_CONFIG.video.backend`:
| Cách nối | Khi nào | Ghi chú |
|---|---|---|
| `claude` | Có `window.claude` (artifact) | Mã hiện tại (`db`, `user`, `assets`), **hành vi không đổi**, vẫn có ô Thêm video, tải tệp |
| `supabase` | Bản Vercel | `canEdit:false`, `canUpload:false`: chỉ đọc danh sách; không có ô Thêm video, nút Sửa / Xóa |
| `local` | Không có cả hai (mở `file://`, dựng thử) | Như chế độ ngoại tuyến hiện nay |

Sau này thêm cách nối `api` (máy chủ công ty) mà không sửa `video.js`.

### 5.2 Bảng `videos` (`supabase/migrations/0002_videos.sql`)
```sql
create table videos (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(title) between 1 and 200),
  subject     text not null check (subject in ('Toán','Vật lý','Hóa học','Sinh học','STEM')),
  grade       text not null default '' check (char_length(grade) <= 20),
  descr       text not null default '' check (char_length(descr) <= 1000),
  url         text not null check (url ~ '^https://' and char_length(url) <= 500),
  hien        boolean not null default true,      -- bỏ chọn để ẩn tạm mà không xóa
  created_at  timestamptz not null default now()
);
alter table videos enable row level security;
create policy "ai cũng xem video đang hiện" on videos for select to anon using (hien);
-- không có policy ghi: chỉ An Yênnn sửa trong bảng điều khiển Supabase (quyền chủ dự án)
revoke insert, update, delete on videos from anon, authenticated;
```
- Cột trang dùng `desc`, `at`; bảng dùng `descr`, `created_at` (tránh từ khóa SQL), lớp lưu trữ đổi tên khi đọc.
- Ràng buộc trong bảng chặn sai sót khi gõ tay: môn phải đúng 1 trong 5 môn, liên kết phải `https://`.
- Có tệp hướng dẫn ngắn `docs/trien-khai-web/QUAN-LY-VIDEO.md`: mở Table editor → bảng `videos` → Insert row, điền cột nào, ẩn / xóa video.

### 5.3 Thay đổi trong `video.js`
- `libStart`, `libAdd`, nút Xóa gọi `VIDEO_STORE` thay cho `db`, `assets` trực tiếp.
- Bản Vercel: ẩn ô Thêm video (`#vaBox`); thư viện trống thì ghi “Thư viện chưa có video nào.”; không còn dòng “Chế độ ngoại tuyến…”.
- Supabase không trả lời (dự án đang tạm dừng, mất mạng): “Chưa tải được thư viện video. Thử lại sau.”; câu tiếng Anh vào `video/en.js`.
- Phần bài giảng hình động (3 bài) không đổi. (Đã bỏ từ phiên bản 148, 29/12/2026.)

## 6. Bảo mật

| Mục | Cách làm |
|---|---|
| Khóa `anon` | Công khai trong trang được; quyền thật do RLS quyết định |
| Khóa `service_role`, `RATE_SECRET` | Chỉ ở bí mật của Edge Function, **không bao giờ** vào repo hay trang |
| RLS | Bật cho mọi bảng; `anon` chỉ được đọc `videos` đang hiện, không ghi được bảng nào; kiểm bằng `get_advisors` của Supabase trước khi phát hành |
| Đăng nhập | Không có trên trang (D8) → không có tài khoản, mật khẩu, phiên nào để bị lộ |
| Chống nhúng | Header `frame-ancestors 'self'` + đoạn mã của `shell.html` (`PHS_CONFIG.frameAncestors` để trống) |
| Liên kết video | Chỉ `https://`; hiện bằng `esc()` như hiện nay; mở thẻ mới `rel="noopener"` |
| Mã ngoài | 4 nguồn CDN (mục 3.2) – rủi ro chuỗi cung ứng như bản claude.ai; đợt sau thêm `integrity` (SRI) hoặc tự chứa tệp |

## 7. Quyền riêng tư (Nghị định 13/2023/NĐ-CP)

- Trang `rieng-tu.html` (hai thứ tiếng): **bên vận hành là An Yênnn** (cá nhân, không ghi là công ty), liên hệ qua nút Góp ý của trang (không công khai email); dữ liệu thu: chỉ góp ý không định danh (đối tượng, khối, số sao, loại, nhận xét, phiên bản, nhóm trình duyệt); không thu IP, không có tài khoản; mục đích; nơi lưu (Supabase – Singapore); thời hạn lưu (theo `SPEC-QUAN-TRI-MAY-CHU.md` mục 11); dữ liệu NoteMath, Soạn đề… chỉ nằm trên máy người dùng.
- Lưu ý cho người viết nhận xét: không ghi họ tên, số điện thoại (câu nhắc đã có trong hộp góp ý theo SPEC-GOP-Y).
- Khi chuyển lên máy chủ công ty: chuyển dữ liệu rồi **xóa hẳn** dự án Supabase cá nhân, cập nhật trang quyền riêng tư.

## 8. Dữ liệu người dùng giữa hai bản

- NoteMath, Soạn đề, bài đã lưu nằm trong trình duyệt và **gắn với địa chỉ trang**: bản claude.ai và bản Vercel **không thấy dữ liệu của nhau**. Chuyển bằng tệp (.nmath, .phsde, tệp bài thí nghiệm, tệp phân tử).
- Đổi từ `….vercel.app` sang tên miền công ty sau này cũng mất dữ liệu trong trình duyệt lần nữa → bản Vercel hiện **một lần** dải thông báo “Bản web thử nghiệm: dữ liệu lưu trên máy này; hãy tải tệp về để giữ.” có nút Đã hiểu (store `web.notice`), chỉ khi `PHS_CONFIG.target === 'vercel'`; mã đặt trong `core/app.js` (đọc cấu hình, không cần module mới); câu tiếng Anh vào `core/en.js`. **Đã bỏ dải này ngày 26/12/2026** theo quyết định của An Yênnn; nội dung vẫn nằm trong trang Quyền riêng tư.

## 9. Kiểm thử

| Kiểm thử | Nội dung |
|---|---|
| Mọi kiểm thử hiện có | Chạy trên `--dich claude` → `dist/` không đổi (so byte với bản trước) |
| `tests/t_dich_vercel.js` (mới) | `dist_vercel/`: có `PHS_CONFIG`, thẻ meta BITEX đúng origin, `vercel.json`, `rieng-tu.html`, đủ tệp trong `kem.json`; trang chạy không lỗi JS; nút Góp ý gửi tới `/api/feedback` |
| `tests/t_video_store.mjs` (mới) | Hàm thuần của `VIDEO_STORE`: đổi tên cột, kiểm liên kết, ba cách nối chọn đúng |
| `tests/t_video.js` (sửa) | Giữ các ca claude; thêm ca supabase với máy chủ REST giả: danh sách hiện đúng, lọc theo môn, video `hien = false` không hiện, không có ô Thêm video / nút Sửa / Xóa, Supabase không trả lời, English, 400 px |
| Kiểm RLS (SQL) | Bằng khóa `anon`: đọc được video đang hiện; `insert`, `update`, `delete` mọi bảng đều bị từ chối; đọc `feedback` bị từ chối |
| Dải thông báo | Hiện lần đầu ở bản Vercel, không hiện lại sau Đã hiểu, không bao giờ hiện ở bản claude.ai |
| `supabase/functions/feedback/test.ts` (mới) | Ca của `SPEC-QUAN-TRI-MAY-CHU.md` mục 12.1 chạy với `supabase start` (CSDL cục bộ): 201, 400 từng trường, bẫy `website`, gửi lại cùng `batch_id`, 429, Origin lạ 403, thân quá 24 KB |
| Kiểm thử trên web thật | Sau mỗi lần phát hành: mở trang, mở 9 phân hệ, gửi một góp ý thử (rồi xóa trong bảng), xem thư viện video, Gửi sang ToánPad từ Giả lập máy tính (kiểm cổng BITEX), kiểm header bằng `curl -I` |

## 10. Phát hành và vận hành

- Quy tắc: thêm loại thay đổi “bản web” vào `docs/QUY-TAC-CAP-NHAT.md`: mỗi lần xuất bản artifact thì dựng lại `--dich vercel`, chạy `t_dich_vercel.js`, đẩy lên Vercel cùng số phiên bản (`PHS_CONFIG.version`).
- Quay lui: Vercel giữ các bản cũ, bấm *Promote* bản trước. CSDL: bản chuyển đổi có câu lệnh quay lui.
- `CLAUDE.md`: thêm đoạn “Bản web” (địa chỉ, cách dựng, cách đẩy, nơi đặt bí mật).
- Theo dõi: nhật ký Edge Function trong Supabase; mỗi tuần xem số góp ý, lỗi 5xx.
- Đợt sau (không thuộc kế hoạch này): CSP cho mã (`script-src` có băm), SRI cho tệp CDN, tự chứa MathJax / JSXGraph.

## 11. Khi chuyển lên máy chủ công ty

1. Công ty dựng dịch vụ góp ý theo `SPEC-QUAN-TRI-MAY-CHU.md` (cùng hợp đồng `/api/feedback`).
2. `pg_dump` bảng `feedback` từ Supabase → nạp vào CSDL công ty (cùng cấu trúc). Bảng `videos` → bảng tương ứng của công ty (cần bổ sung phần video vào spec công ty).
3. Thêm cách nối `api` cho `VIDEO_STORE` (chưa làm, tạm đọc Supabase). Đích `--dich congty` **đã có** (23/12/2026): `tools/dong_goi_congty.py`, cấu hình `dich/congty.json`. IT chưa có dịch vụ góp ý thì Nginx tạm chuyển tiếp sang Supabase (cách A trong `dich/congty/HUONG-DAN.md`), không phải sửa Edge Function.
4. Báo trước người dùng tải tệp về (mục 8), sau đó trỏ người dùng sang tên miền công ty.
5. Xóa dự án Supabase và Vercel cá nhân; cập nhật trang quyền riêng tư.

Không có bước nào phải sửa mã các phân hệ ngoài `video/store.js`.

## 12. Phân việc và thứ tự

| Bước | Ai | Việc |
|---|---|---|
| 1 | An Yênnn | Tạo dự án Supabase (vùng Singapore), dự án Vercel (gói Hobby); gửi Claude **địa chỉ dự án Supabase và khóa anon** (khóa công khai). **Không gửi khóa `service_role` qua chat** |
| 2 | Claude | `build.py` / `build.ps1` `--dich`, `vercel.json`, `rieng-tu.html`, dải thông báo, `t_dich_vercel.js` |
| 3 | Claude | Bản chuyển đổi SQL, Edge Function góp ý, kiểm thử hàm (chạy CSDL cục bộ) |
| 4 | Claude | `VIDEO_STORE`, sửa `video.js`, kiểm thử, `QUAN-LY-VIDEO.md` |
| 5 | An Yênnn (Claude hỗ trợ) | Áp bản chuyển đổi, đặt bí mật của hàm (`supabase secrets set`, An Yênnn tự gõ), triển khai hàm, thêm vài video thử trong Table editor |
| 6 | Claude | Dựng `dist_vercel`, chạy toàn bộ kiểm thử; An Yênnn đẩy lên Vercel (hoặc cấp mã truy cập Vercel cho phiên) |
| 7 | Cả hai | Kiểm thử trên web thật (mục 9), cập nhật `CLAUDE.md`, `QUY-TAC-CAP-NHAT.md` |

Claude có công cụ Supabase trong phiên này (nếu tài khoản đã kết nối) nên bước 3, 5 có thể làm trực tiếp, mỗi thao tác ghi lên dự án đều hỏi An Yênnn trước.

## 13. Câu hỏi

Đã trả lời hết (D8–D13, ngày 09/12/2026). Câu mới phát sinh khi làm sẽ ghi tiếp ở đây.
