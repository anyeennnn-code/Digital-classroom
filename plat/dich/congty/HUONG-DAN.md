# BITEX EduHub – cài lên hosting (public_html, MySQL)

Phiên bản, commit và cấu hình của gói: `PHIEN-BAN.txt`. Gói có chữ **CHUA-DU** còn thiếu thông tin (ghi trong `PHIEN-BAN.txt`), không mở cho người dùng.

## 1. Trong gói có gì

Trong hướng dẫn này, `public_html` là **thư mục gốc của @MIEN@** (thư mục mà địa chỉ này trỏ vào), không phải thư mục của website khác trên cùng máy chủ.

| Đường dẫn | Đặt ở đâu | Nội dung |
|---|---|---|
| `public_html/` | Thư mục `public_html` của hosting | Toàn bộ trang, tệp ẩn `.htaccess`, `api/feedback.php` nhận góp ý |
| `eduhub-cau-hinh.mau.php` | Cùng cấp với `public_html`, **không đặt bên trong** | Mẫu khai báo CSDL |
| `csdl/eduhub_mysql.sql` | Nhập bằng phpMyAdmin | Tạo 2 bảng góp ý |
| `kiem_tra.sh`, `SHA256SUMS.txt` | Giữ trên máy người cài | Kiểm tra sau khi cài |

## 2. Yêu cầu

- Apache hoặc LiteSpeed có đọc `.htaccess`; địa chỉ trang trỏ thẳng vào `public_html`; đã có chứng chỉ SSL (`.htaccess` tự chuyển sang https và bỏ `www`).
- PHP 7.4 trở lên có `pdo_mysql`; nên có thêm `intl`. MySQL 5.7 hoặc MariaDB 10.3 trở lên. Không cần Node.js, không cần cron.
- Khoảng 30 MB ổ đĩa.
- Chung máy chủ với website khác: dùng thư mục gốc và CSDL **riêng**, thư mục gốc nên nằm ngoài thư mục của website chính. Nếu buộc phải nằm trong (ví dụ `public_html/hub`) thì tệp cấu hình ở bước 4 đặt vào `api/` cạnh `feedback.php`; `.htaccess` của gói đã chặn đọc tệp này. Khi cài lại nhớ giữ tệp đó.

## 3. Cài đặt

1. **Tạo CSDL** MySQL và một tài khoản riêng, cấp quyền SELECT, INSERT, UPDATE, DELETE trên CSDL đó.
2. **Tạo bảng**: mở CSDL trong phpMyAdmin, thẻ **Nhập (Import)**, chọn `csdl/eduhub_mysql.sql`. Tài khoản dùng ở bước này cần quyền tạo bảng.
3. **Tải trang lên**: chép mọi thứ trong `public_html/` của gói vào `public_html` của hosting, cả tệp ẩn `.htaccess` (bật *Show Hidden Files*). Xóa trang mặc định của hosting nếu có (`index.php`, `default.html`).
4. **Khai báo CSDL**: chép `eduhub-cau-hinh.mau.php` ra cùng cấp với `public_html`, đổi tên thành `eduhub-cau-hinh.php`, điền tên CSDL, tài khoản, mật khẩu.
5. Nếu trước hosting có Cloudflare hoặc proxy khác thì điền `tieu_de_ip`; không điền thì mọi người dùng bị tính chung một IP và góp ý dễ bị chặn.

Kết quả:

```
(thư mục chủ của hosting)/
├── eduhub-cau-hinh.php
└── public_html/
    ├── .htaccess
    ├── index.html
    ├── api/feedback.php
    ├── emu/ …  pdfjs/ …
```

## 4. Kiểm tra

Mở `https://@MIEN@/api/feedback.php` phải thấy `{"ok":true}`. Nếu không:

| Hiện ra | Nguyên nhân |
|---|---|
| `"loi":"cau_hinh"` | Chưa có `eduhub-cau-hinh.php`, đặt sai chỗ hoặc chưa điền tên CSDL |
| `"loi":"ket_noi"` | Sai tài khoản, mật khẩu, tên CSDL, hoặc PHP thiếu `pdo_mysql` |
| `"loi":"bang"` | Chưa nhập `eduhub_mysql.sql` |
| Hiện mã PHP hoặc tải tệp về | Hosting chưa bật PHP |

Trên máy có bash (Linux, macOS, Git Bash), trong thư mục gói đã giải nén:

```bash
bash kiem_tra.sh https://@MIEN@
```

Sau đó thử trên trình duyệt:

- [ ] Mở Trang chủ và đủ 8 phân hệ (bản này không có Video); Console không có lỗi đỏ.
- [ ] NoteMath: nhập một tệp PDF nhiều trang; viết, tải lại trang, sổ vẫn còn.
- [ ] Soạn đề: gõ một công thức, tải Word và PDF.
- [ ] Giả lập máy tính: tính một phép tính, bấm **Gửi sang ToánPad**.
- [ ] Góp ý: gửi một phiếu thử, thấy phiếu trong bảng `gop_y`.
- [ ] Trang quyền riêng tư mở được từ hộp Góp ý và ghi đúng đơn vị.
- [ ] Mở trên điện thoại hoặc iPad.

## 5. Cài lại, cập nhật

Xóa nội dung thư mục gốc của @MIEN@ (**không đụng tới thư mục của website khác**) rồi chép bản mới. **Giữ nguyên CSDL và `eduhub-cau-hinh.php`**: góp ý không mất. Sổ, đề của người dùng nằm trong trình duyệt của họ nên cũng không mất, miễn là không đổi tên miền.

## 6. Vận hành

- Xem góp ý: bảng `gop_y` trong phpMyAdmin. Hạn mức: 1 000 phiếu và 3 000 mục mỗi ngày, 60 phiếu mỗi phút, 20 phiếu mỗi máy, 600 phiếu mỗi IP (đổi ở đầu `api/feedback.php`).
- Bảng `gop_y_han_muc` là bộ đếm, tự dọn. Nhận xét quá 24 tháng tự xóa, như trang quyền riêng tư đã ghi.
- Nhật kí truy cập của hosting có địa chỉ IP: giữ tối đa **14 ngày**, đúng như trang quyền riêng tư. Hosting giữ lâu hơn thì báo lại để sửa trang này.
- Sao lưu CSDL định kì. Không sửa tay tệp trong `public_html`; cần đổi thì yêu cầu bản dựng mới.
- Bản này không có phân hệ Video và không dùng Supabase. Thư viện hình học và phông chữ tải từ jsDelivr, cdnjs, Google Fonts; bộ vẽ công thức nằm sẵn trong gói. Trình duyệt của người dùng tự tải, hosting không cần cấu hình.
