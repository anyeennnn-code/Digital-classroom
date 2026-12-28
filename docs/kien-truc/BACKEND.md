# Backend BITEX EduHub – hiện trạng và đề xuất

*Ngày 28/12/2026, theo phiên bản 139 (commit `89bef5a`). Tổng quan cả hệ thống: [`ARCHITECTURE.md`](../../ARCHITECTURE.md). Sơ đồ: [`kien-truc-he-thong.excalidraw`](kien-truc-he-thong.excalidraw).*

Nguồn: mã trong repo, và đối chiếu chỉ đọc với hệ thống đang chạy cùng ngày (dự án Supabase `EduHub`, trang `bitexeduhub.vercel.app`). Chỗ nào chỉ lấy từ tài liệu thì ghi rõ.

## 1. Tóm tắt

- Backend hiện rất nhỏ: **một** hàm nhận góp ý, **ba** bảng dữ liệu, **một** việc dọn dẹp hằng ngày. Không đăng nhập, không có trang quản trị.
- Mọi phân hệ dạy học chạy trong trình duyệt. Backend dừng thì chỉ mất Góp ý (phiếu chờ gửi lại sau) và danh sách Video.
- Phần nhận góp ý được làm chắc: kiểm từng trường, chống gửi trùng, bốn lớp hạn mức, không lưu IP. Mã hàm đang chạy **trùng** với mã trong repo.
- **Hệ thống chưa có người dùng; góp ý và video hiện có đều là nội dung thử** (An Yênnn xác nhận 28/12/2026). Vì vậy không có dữ liệu phải cứu hay phải chuyển, và đây là lúc rẻ nhất để đổi tên miền, cấu trúc bảng, cách triển khai.
- Nên sửa trước: cấu hình triển khai lệch với repo. Sao lưu và cảnh báo chỉ cần xong **trước khi mở cho người dùng thật** (mục 3).

## 2. Hiện trạng

### 2.1. Thành phần

| Thành phần | Dùng để | Nằm ở |
|---|---|---|
| Vercel (gói Hobby) | Phát tệp tĩnh; chuyển tiếp `/api/feedback` sang Supabase; đặt tiêu đề bảo mật | `vercel.json` |
| Edge Function `feedback` (Deno, bản triển khai 3) | Nhận và kiểm phiếu góp ý | `supabase/functions/feedback/` |
| PostgreSQL 17, Singapore (gói Free, đang dùng 11 MB) | Lưu góp ý, bộ đếm hạn mức, danh sách video | `supabase/migrations/` |
| PostgREST (có sẵn trong Supabase) | Cho trình duyệt đọc bảng `videos` | Quyền đặt trong migration |
| pg_cron | Dọn dữ liệu cũ lúc 02:17 giờ Việt Nam; 19 lần chạy đều thành công | `20261209085425_gop_y.sql` |

### 2.2. API

| Endpoint | Ai gọi | Việc |
|---|---|---|
| `POST /api/feedback` | Trình duyệt, không đăng nhập | Gửi một phiếu góp ý (1–10 mục) |
| `GET https://<dự án>.supabase.co/rest/v1/videos` | Trình duyệt, kèm khóa công khai | Đọc tối đa 500 video đang hiện |
| `POST …/rest/v1/rpc/feedback_submit` | Chỉ Edge Function (khóa bí mật) | Ghi phiếu trong một giao dịch |

Chưa có `/api/videos`, `/api/health`, `/api/admin/…`.

**Mã trả về của `POST /api/feedback`:**

| Mã | Khi nào |
|---|---|
| `201` | Đã ghi; phiếu gửi lại (trùng `batch_id`) cũng trả `201`; dính bẫy máy gửi rác thì trả `201` giả, không ghi |
| `400` | JSON hỏng hoặc trường sai (trả danh sách trường sai) |
| `403` | Gửi từ trang lạ |
| `405`, `415`, `413` | Sai phương thức; sai kiểu nội dung; quá 24 KB |
| `429` | Quá hạn mức, kèm số giây cần chờ |
| `500` | Lỗi máy chủ, kèm mã yêu cầu để tra nhật ký |

### 2.3. Một phiếu góp ý đi qua đâu

1. Trình duyệt kiểm phiếu, gửi tới `/api/feedback`. Mất mạng hoặc máy chủ lỗi thì giữ phiếu trên máy, gửi lại sau.
2. Vercel chuyển tiếp sang Edge Function.
3. Hàm kiểm phương thức, kích thước, trang gửi, bẫy rác, rồi từng trường.
4. Hàm băm IP và mã thiết bị bằng muối đổi theo ngày. Không lưu IP, không lưu chuỗi trình duyệt gốc.
5. Hàm SQL `feedback_submit` làm trong một giao dịch: xét trùng → hạn mức thiết bị → IP → phút → ngày → ghi → tăng bộ đếm.

### 2.4. Hạn mức đang chạy

| Lớp | Ngưỡng |
|---|---|
| Thiết bị | 30 giây giữa hai phiếu, 20 phiếu mỗi ngày |
| IP nối tới Supabase | 600 phiếu mỗi ngày |
| Toàn hệ thống | 60 phiếu mỗi phút; 1 000 phiếu và 3 000 mục mỗi ngày |
| Cổng Vercel | 50 lượt mỗi phút mỗi IP (theo tài liệu; cấu hình nằm trên Vercel, repo không giữ) |

### 2.5. Bảng dữ liệu

| Bảng | Nội dung | Thời hạn giữ |
|---|---|---|
| `feedback` | Mỗi dòng là một mục: phiếu, đối tượng, khối, phân hệ, số sao, loại, nhận xét, ngôn ngữ, phiên bản, nhóm trình duyệt, trạng thái, ghi chú quản trị | Chữ nhận xét và ghi chú bị xóa sau 24 tháng, số liệu giữ lại |
| `feedback_rate` | Bộ đếm hạn mức theo khóa đã băm và ngày | 2 ngày |
| `videos` | Tiêu đề, môn, lớp, mô tả, liên kết `https`, cờ hiện / ẩn | Đến khi An Yênnn xóa |

Ba bảng không nối với nhau. Đây là chủ ý: không lần được từ bộ đếm sang nội dung góp ý.

### 2.6. Quyền

| Vai trò CSDL | `feedback` | `feedback_rate` | `videos` |
|---|---|---|---|
| Người dùng trang (`anon`) | Không | Không | Chỉ đọc dòng đang hiện |
| Edge Function (`service_role`) | Đọc, ghi | Đọc, ghi | Đọc, ghi |
| An Yênnn (Supabase dashboard) | Toàn quyền | Toàn quyền | Toàn quyền |

Đã đối chiếu trên CSDL thật: cả ba bảng bật RLS; quyền duy nhất của `anon` là đọc `videos`.

### 2.7. Bản cho máy chủ công ty (chưa triển khai)

`tools/dong_goi_congty.py` đóng gói trang tĩnh, cấu hình Nginx mẫu, tệp kiểm tra và hướng dẫn. Góp ý có hai cách:

- **Cách A:** Nginx tạm chuyển góp ý sang Supabase. Dùng được ngay, nhưng cả công ty chung một IP nên tối đa 600 phiếu mỗi ngày.
- **Cách B:** công ty có dịch vụ riêng theo [`SPEC-QUAN-TRI-MAY-CHU.md`](../gop-y/SPEC-QUAN-TRI-MAY-CHU.md). Chưa viết mã.

Cấu hình còn trống tên miền, đơn vị vận hành, đầu mối liên hệ và ngày, nên gói dựng ra sẽ mang chữ NHAP.

## 3. Đề xuất chỉnh sửa

Tất cả là đề xuất, **chưa áp dụng**, trừ mục ghi “Đã làm”. Công sức: Nhỏ = dưới nửa ngày; Vừa = 1–3 ngày; Lớn = hơn 1 tuần (ước lượng thô).

### Nhóm 1 – Xong trước khi mở cho người dùng thật

Mục 2, 3, 6 đã làm ngày 28/12/2026. Mục 1, 4, 5 làm trước ngày mở.

| # | Vấn đề | Căn cứ | Cách sửa | Công sức |
|---|---|---|---|---|
| 1 | Không có lịch sao lưu CSDL | Repo không có công cụ hay quy trình sao lưu; dự án ở gói Free | Hiện chưa cần vì chỉ có dữ liệu thử. Trước ngày mở: đặt lịch xuất `feedback`, `videos` mỗi tuần bằng `pg_dump`, lưu nơi riêng tư ngoài Supabase; thử khôi phục một lần | Nhỏ |
| 2 | **Đã làm 28/12/2026.** Triển khai lại hàm có thể làm hỏng Góp ý | Hàm đang tắt kiểm JWT, nhưng trước đó repo không có `supabase/config.toml`. Mặc định của Supabase là **bật**, khi đó mọi phiếu bị từ chối | Đã thêm `supabase/config.toml` (mục 3.1) | Nhỏ |
| 3 | **Đã làm 28/12/2026.** Số hiệu migration trong repo khác trên CSDL | Trước khi sửa, repo: `20261209000001`, `20261209000002`, `20261222000001`. CSDL: `20261209085425`, `20261209085515`, `20261223025730` | Đã đổi tên ba tệp theo CSDL (nội dung trùng khớp, giữ nguyên) và sửa các chỗ nhắc tên. Trước đó `supabase db push` coi ba tệp là chưa chạy | Nhỏ |
| 4 | Lượt bị từ chối vẫn để lại dòng rác trong `feedback_rate` | Đã thử trên PostgreSQL tạm: 2 000 lượt bị từ chối để lại 2 000 dòng. Người gọi đổi mã thiết bị liên tục thì hạn mức chung không chặn được phần này (dòng bị dọn sau 2 ngày) | Chỉ tạo dòng khi phiếu được nhận, như mục 3.2 | Nhỏ |
| 5 | Không ai được báo khi góp ý lỗi hoặc đầy hạn mức | Hàm chỉ ghi `global_80`, `global_full` vào nhật ký | Thêm `GET /api/health`; dùng dịch vụ gọi thử định kỳ và gửi email khi lỗi | Vừa |
| 6 | **Đã làm 28/12/2026**, có tác dụng khi gộp vào `main`. Góp ý ghi sai phiên bản | Trang đang chạy bản 139 nhưng cấu hình gửi đi là `138-web` | Số phiên bản nay chỉ ghi ở `plat/dich/congty.json`, bản web tự lấy và thêm đuôi `-web` | Nhỏ |

Gói Free còn tự tạm dừng dự án khi ít hoạt động trong 7 ngày ([tài liệu Supabase](https://supabase.com/docs/guides/platform/free-project-pausing)). Lượt gọi thử định kỳ ở mục 5 có truy vấn CSDL nên cũng tạo hoạt động; nếu trang dùng chính thức lâu dài trên Supabase thì nên lên gói trả phí.

### Nhóm 2 – Nên làm khi có thời gian

| # | Vấn đề | Căn cứ | Cách sửa | Công sức |
|---|---|---|---|---|
| 7 | Không có kiểm thử tự động trước khi lên trang | Repo không có `.github/`; Vercel dựng ngay khi `main` đổi, chỉ chạy lệnh dựng | GitHub Actions chạy kiểm thử trên mỗi yêu cầu gộp; bắt buộc đạt mới cho gộp vào `main` | Vừa |
| 8 | Video gọi thẳng Supabase | Trái định hướng “trang không gọi thẳng Supabase” (D7 trong `KE-HOACH.md`); đổi máy chủ phải sửa trang | Thêm `/api/videos` cùng tên miền, lưu đệm 5 phút; thêm cách nối `api` vào `video/store.js` | Vừa |
| 9 | Gọi thẳng Edge Function thì không qua giới hạn của Vercel | Đã ghi là rủi ro chấp nhận (G4.3) | Cổng trung gian gắn tiêu đề bí mật; hàm từ chối lượt thiếu. Chuyển máy chủ công ty thì không cần | Vừa |
| 10 | Chỉ mục thừa | `feedback_batch_idx (batch_id)` nằm trọn trong chỉ mục duy nhất `(batch_id, view)` | `drop index public.feedback_batch_idx;` | Nhỏ |
| 11 | Cảnh báo bảo mật của Supabase về hàm `rls_auto_enable` | Hàm không có trong repo. Đây là hàm chạy theo sự kiện, tự bật RLS cho bảng mới, nên khó lạm dụng | Thu quyền gọi của `public`, thử tạo một bảng để chắc RLS vẫn tự bật, rồi ghi vào migration | Nhỏ |

Không cần làm: cảnh báo “RLS bật mà không có policy” ở `feedback`, `feedback_rate`. Đó là chủ ý để không ai ngoài hàm đọc được. Cũng giữ `feedback_view_idx`: hiện quá ít dữ liệu nên chưa dùng, nhưng trang quản trị sẽ lọc theo phân hệ.

### 3.1. Cấu hình hàm (mục 2)

```toml
# supabase/config.toml
[functions.feedback]
verify_jwt = false   # người gửi góp ý không đăng nhập
```

### 3.2. Chặn dòng rác (mục 4)

Trong `feedback_submit`:

1. Thay lệnh chèn dòng trước bằng khóa tạm trong giao dịch: `perform pg_advisory_xact_lock(hashtextextended(p_dev, 0));` (tương tự với IP). Hai lượt cùng lúc vẫn phải xếp hàng.
2. Đọc bộ đếm, không có dòng thì coi là 0.
3. Chỉ `insert … on conflict do update` sau khi đã ghi phiếu.

Không nên sửa bằng cách xóa dòng khi từ chối: lượt đang chờ khóa sẽ không thấy dòng nữa và có thể lọt hạn mức. Sửa xong phải chạy `tests/t_gopy_han_muc.mjs` (có ca gửi đồng thời) và thêm ca đếm dòng rác.

## 4. Backend đích trên máy chủ công ty (đề xuất)

```
User → Cloudflare → Nginx → Backend (dịch vụ nội dung) → PostgreSQL
                      └── tệp tĩnh của trang
```

### 4.1. Việc của từng lớp

| Lớp | Làm | Không làm |
|---|---|---|
| Cloudflare | Tên miền, HTTPS, lưu đệm tệp tĩnh, chặn tấn công dồn dập | Không lưu đệm `/api/`, không sửa nội dung tệp |
| Nginx | Phát tệp, tiêu đề bảo mật, giới hạn 24 KB và số lượt, chuyển `/api/` | Không chứa nghiệp vụ |
| Backend | Góp ý, video, quản trị, ghi nhật ký thao tác | Không giữ sổ, đề, bài của người dùng |
| PostgreSQL | Lưu dữ liệu, giữ hạn mức | Không mở ra Internet |

Một dịch vụ duy nhất là đủ. Tải ước tính khoảng 200 phiếu mỗi ngày (theo đặc tả), chưa cần tách nhiều dịch vụ, hàng đợi hay bộ đệm riêng. Công nghệ do IT chọn; chọn được môi trường chạy JavaScript thì dùng lại nguyên `logic.js` đã có kiểm thử.

### 4.2. Ba việc bắt buộc khi đặt Cloudflare trước Nginx

1. **Lấy đúng IP người dùng.** Cấu hình mẫu giới hạn theo IP nối tới Nginx. Có Cloudflare thì IP đó là của Cloudflare, nhiều người dùng bị tính chung và bị chặn nhầm. Cần `set_real_ip_from` cho các dải IP Cloudflare công bố và `real_ip_header CF-Connecting-IP`.
2. **Chỉ cho Cloudflare vào máy chủ.** Tường lửa chỉ nhận cổng 443 từ dải IP Cloudflare; nếu không, người khác gọi thẳng và giả được tiêu đề IP.
3. **Tắt các chức năng tự sửa trang**, và không bật màn hình thử thách cho `/api/feedback`. Trang gửi bằng mã nên không vượt được màn hình này; tệp bị sửa cũng làm `kiem_tra.sh` báo sai mã băm.

Cloudflare sẽ thấy IP người dùng, nên trang Quyền riêng tư phải ghi thêm.

### 4.3. API đích

| Endpoint | Quyền | Việc |
|---|---|---|
| `POST /api/feedback` | Công khai | Giữ nguyên hợp đồng hiện nay |
| `GET /api/videos` | Công khai | Danh sách video đang hiện |
| `GET /api/health` | Công khai | Dịch vụ và CSDL còn sống không |
| `GET /api/admin/auth/login`, `/callback`; `POST …/logout` | — | Đăng nhập bằng tài khoản công ty |
| `GET /api/admin/me` | Admin | Tên, quyền, mã chống giả mạo yêu cầu |
| `GET /api/admin/feedback`, `/{id}`, `/stats`, `feedback.csv` | Admin | Xem, thống kê, xuất CSV |
| `PATCH`, `DELETE /api/admin/feedback/{id}` | Admin | Đổi trạng thái, ghi chú, xóa |
| `GET`, `POST /api/admin/videos`; `PATCH`, `DELETE …/{id}` | Admin | Quản lý video (**mới**, đặc tả cũ chưa có) |

Đường dẫn thống kê đầy đủ là `/api/admin/stats`. Chi tiết tham số, mã lỗi: đặc tả mục 4.

### 4.4. Bảng thêm

| Bảng | Nội dung |
|---|---|
| `admin_users` | Tài khoản được vào trang quản trị, quyền, còn hiệu lực không |
| `admin_audit` | Ai làm gì, lúc nào: đăng nhập, sửa, xóa, xuất CSV |

### 4.5. Admin và Staff

An Yênnn chốt ngày 28/12/2026: Admin quản lý nội dung và góp ý; Staff là IT vận hành, không đọc nội dung góp ý.

- **Admin** tương ứng quyền `xu-ly` trong đặc tả. Quyền `xem` giữ lại cho người chỉ cần đọc báo cáo, nếu sau này có.
- **Staff** không nằm trong `admin_users`. Staff làm việc trên máy chủ: cài đặt, sao lưu, khôi phục, cảnh báo, cấp và khóa tài khoản Admin.
- Người giữ quyền cao nhất của CSDL về kỹ thuật vẫn đọc được mọi bảng. Muốn giữ đúng nguyên tắc thì hằng ngày dùng tài khoản vận hành không có quyền đọc `feedback`, mã hóa bản sao lưu, chỉ mở tài khoản cao nhất khi có sự cố và có ghi lại.

## 5. Thứ tự làm

| Bước | Việc | Xong khi |
|---|---|---|
| 1 | Mục 2, 3, 6 (đã làm; còn gộp vào `main`) | Triển khai lại hàm mà Góp ý vẫn chạy; phiếu ghi đúng phiên bản |
| 2 | Mục 4, 10, 11 | Lượt bị từ chối không thêm dòng |
| 3 | Mục 7, 8 | Bản lỗi không gộp được vào `main`; trang không còn gọi thẳng Supabase |
| 4 | IT trả lời đặc tả mục 9.9; dựng Cloudflare, Nginx (cách A) | `kiem_tra.sh` báo đạt mọi mục |
| 5 | Viết dịch vụ nội dung (cách B), đóng dự án Supabase. Không phải chuyển dữ liệu nếu tới lúc đó vẫn chỉ có nội dung thử | Đạt tiêu chí nghiệm thu mục 12 của đặc tả |
| 6 | Ngay trước ngày mở: mục 1, 5; xóa góp ý và video thử | Khôi phục thử được bản sao lưu; tắt thử hàm thì nhận được email; bảng góp ý trống |

Nếu mở cho người dùng trước khi có máy chủ công ty thì làm bước 6 ngay sau bước 3.

## 6. Việc cần An Yênnn hoặc IT quyết định

1. Có làm tiếp bước 2 không.
2. Mở cho người dùng trên Vercel – Supabase trước, hay chờ máy chủ công ty. Nên chọn trước khi mở, vì đổi tên miền khi đã có người dùng thì họ không thấy bài cũ.
3. Tên miền chính thức; công ty có dùng Cloudflare không.
4. Ai viết dịch vụ nội dung: IT, hay viết trong repo này để IT duyệt.
5. Công ty có hệ thống đăng nhập chung (SSO) không.
6. Lưu bản sao lưu ở đâu (trước ngày mở).
