# Góp ý và đánh giá của người dùng

Tài liệu cho tính năng góp ý, đánh giá của Phòng Học Số (tên hiển thị trên giao diện: **BITEX EduHub**). Trang chạy dưới dạng web công khai trên máy chủ của công ty. Người gửi góp ý không đăng nhập, chỉ quản trị đăng nhập.

| Tệp | Nội dung | Người đọc chính |
|---|---|---|
| [SPEC-GOP-Y.md](SPEC-GOP-Y.md) | Spec 1 – phía người dùng: nút Góp ý, hộp góp ý một phiếu nhiều phân hệ (phương án A), hàng đợi ngoại tuyến, song ngữ, hợp đồng gọi API, kiểm thử phía trình duyệt | Người làm giao diện (module `gopy`) |
| [SPEC-QUAN-TRI-MAY-CHU.md](SPEC-QUAN-TRI-MAY-CHU.md) | Spec 2 – trang quản trị và máy chủ công ty: API, cơ sở dữ liệu, chống gửi rác, xác thực quản trị, **yêu cầu vận hành** (hạ tầng, sao lưu, giám sát, bảo mật, quyền riêng tư, triển khai), danh sách việc bộ phận IT cần xác nhận | Người làm máy chủ, bộ phận IT, quản trị |

## Các quyết định đã chốt (07/12/2026)

| # | Nội dung | Quyết định |
|---|---|---|
| D1 | Ai được gửi | Mọi người dùng, không cần tài khoản |
| D2 | Vị trí nút | Một nút **Góp ý** cố định ở chân thanh phân hệ, đứng trước nút Cài đặt |
| D3 | Nội dung một góp ý | Số sao 1–5, loại góp ý (Báo lỗi / Đề xuất tính năng / Nội dung chưa đúng / Khen ngợi), nhận xét không bắt buộc ≤ 1000 ký tự |
| D4 | Danh tính | Ẩn danh, nhưng **bắt buộc** khai đối tượng (Giáo viên / Học sinh) và khối lớp (6–12 / Khác) |
| D5 | Ảnh đính kèm | Không có |
| D6 | Một phiếu nhiều phân hệ | Phần chung (đối tượng, khối) khai một lần; mỗi mục là một phân hệ với sao, loại, nhận xét riêng; mỗi phân hệ tối đa một lần trong một phiếu |
| D7 | Giao diện | Phương án A: hộp thoại giữa màn hình (trên điện thoại thành tấm trượt từ dưới lên) |
| D8 | Phiếu học tập | Không có trong danh sách phân hệ để góp ý (phân hệ đang tắt từ phiên bản 110, mã vẫn giữ trong hệ thống) |
| D9 | Nơi lưu | Máy chủ của công ty (không dùng Supabase, không dùng dịch vụ bên thứ ba) |
| D10 | Tên | Tài liệu giữ tên Phòng Học Số; chữ trên giao diện dùng BITEX EduHub |
| D11 | Hướng dẫn lần đầu | Không thêm bước Góp ý |
| D12 | Hỏi góp ý chủ động | Có: sau 3 lần mở trang thì mời góp ý (chi tiết ở Spec 1 mục 5.9) |

Các câu hỏi còn mở nằm ở cuối mỗi spec (mục **Câu hỏi còn mở**). Chưa chốt thì chưa làm phần liên quan.
