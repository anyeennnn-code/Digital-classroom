# Quản lý thư viện video của bản web

*Chỉ An Yênnn làm. Trang web chỉ hiện video, không có nút thêm / sửa / xóa. Bản trên claude.ai có thư viện riêng, quản lý ngay trong trang như cũ.*

## Mở bảng

1. Vào https://supabase.com/dashboard → dự án **EduHub**.
2. Bên trái chọn **Table Editor** → bảng **videos**.

## Thêm video

Bấm **Insert** → **Insert row**, điền:

| Cột | Điền | Ví dụ |
|---|---|---|
| `title` | Tên bài giảng (bắt buộc, tối đa 200 ký tự) | Định luật Ohm cho đoạn mạch |
| `subject` | **Đúng một trong 5 chữ**: `Toán`, `Vật lý`, `Hóa học`, `Sinh học`, `STEM` | Vật lý |
| `grade` | Lớp (có thể để trống) | 11 |
| `descr` | Mô tả ngắn (có thể để trống) | Đo U, I bằng vôn kế, ampe kế |
| `url` | Liên kết **bắt đầu bằng `https://`** | https://www.youtube.com/watch?v=… |
| `hien` | Để `true` | true |

Để trống `id`, `created_at` (tự điền). Bấm **Save**. Mở lại trang web (hoặc tải lại trang) là thấy video; video mới nhất đứng đầu.

Sai tên môn hoặc liên kết không bắt đầu bằng `https://` thì Supabase báo lỗi `violates check constraint` và không lưu: sửa lại rồi lưu.

## Sửa, ẩn, xóa

- **Sửa:** bấm đúp vào ô cần sửa, gõ, Enter.
- **Ẩn tạm** (giữ lại để sau dùng): đổi `hien` thành `false`.
- **Xóa hẳn:** đánh dấu ô vuông đầu dòng → **Delete**.

## Lưu ý

- Gói miễn phí của Supabase tạm dừng dự án sau khoảng 7 ngày không ai truy cập. Khi đó trang báo “Chưa tải được thư viện video”: vào bảng điều khiển bấm **Restore project**, chờ vài phút.
- Không dán liên kết có thông tin cá nhân học sinh (tên, ảnh) nếu video không công khai.
