# BITEX EduHub – hướng dẫn cài đặt trên máy chủ công ty

Bản phát hành, commit và cấu hình của gói này: `PHIEN-BAN.txt`. Gói có chữ **NHAP** chỉ dùng để thử, không đưa lên trang chính thức.

## 1. Trong gói có gì

| Đường dẫn | Nội dung |
|---|---|
| `trang/` | Trang tĩnh đã dựng sẵn. Không cần Node.js, Python hay cơ sở dữ liệu |
| `nginx/eduhub.conf` | Cấu hình Nginx mẫu: HTTPS, kiểu tệp, tiêu đề bảo mật, giới hạn góp ý |
| `kiem_tra.sh` | Kiểm tra nhanh sau khi cài |
| `SHA256SUMS.txt` | Mã băm của mọi tệp |
| `may-chu-gop-y/` | Spec và mã tham khảo, chỉ cần khi công ty tự dựng dịch vụ góp ý |

## 2. Yêu cầu

- Nginx 1.18 trở lên (máy chủ web khác vẫn dùng được nếu làm đúng các dòng trong `eduhub.conf`).
- Tên miền và chứng chỉ HTTPS. Trang đặt ở **gốc tên miền**.
- Khoảng 20 MB ổ đĩa cho mỗi bản.
- Máy chủ gọi ra được `gqqshneyvxltjayhtzzd.supabase.co:443` nếu dùng cách A ở mục 4.
- Trình duyệt của người dùng truy cập được: `cdnjs.cloudflare.com`, `cdn.jsdelivr.net` (thư viện hình học; bộ vẽ công thức nằm sẵn trong gói, cdnjs chỉ là dự phòng), `fonts.googleapis.com`, `fonts.gstatic.com` (phông chữ), `gqqshneyvxltjayhtzzd.supabase.co` (danh sách video).

## 3. Cài đặt

Kiểm tra gói rồi chép vào thư mục riêng của bản này:

```bash
sha256sum -c SHA256SUMS.txt --quiet && echo "Gói nguyên vẹn"
```

```bash
sudo mkdir -p /srv/eduhub/@TEN@ && sudo cp -r . /srv/eduhub/@TEN@/
```

```bash
sudo ln -sfn /srv/eduhub/@TEN@ /srv/eduhub/hien-tai
```

Chép `nginx/eduhub.conf` vào `/etc/nginx/conf.d/`, sửa các dòng có chữ **SỬA** (tên miền, chứng chỉ), rồi:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## 4. Nơi nhận góp ý – chọn một cách

| | Cách A: tạm chuyển tiếp sang Supabase | Cách B: dịch vụ của công ty |
|---|---|---|
| Việc phải làm | Không, đã đặt sẵn trong `eduhub.conf` | Viết dịch vụ và CSDL theo `may-chu-gop-y/SPEC-QUAN-TRI-MAY-CHU.md` |
| Hạn mức chung | 1 000 phiếu, 3 000 mục mỗi ngày, 60 phiếu mỗi phút (đang chạy) | Đề xuất 10 000 phiếu, 30 000 mục mỗi ngày, 300 phiếu mỗi phút |
| Lưu ý | Cả máy chủ công ty là một IP đối với Supabase nên tổng số thực tế tối đa **600 phiếu mỗi ngày** | Trang quyền riêng tư phải dựng lại (nơi lưu dữ liệu thay đổi) |

Dịch vụ của công ty phải tự kiểm hạn mức trong CSDL. Giới hạn trong Nginx chỉ chặn gửi dồn dập, không thay được hạn mức chung.

## 5. Kiểm tra sau khi cài

```bash
./kiem_tra.sh https://TEN-MIEN
```

Lệnh in ĐẠT / SAI cho từng mục, không ghi góp ý vào CSDL. Sau đó thử trên trình duyệt:

- [ ] Mở trang, chuyển qua đủ 9 phân hệ; Console không có lỗi đỏ.
- [ ] NoteMath: nhập một tệp PDF nhiều trang; viết, tải lại trang, sổ vẫn còn.
- [ ] Soạn đề: gõ một công thức, tải Word và PDF.
- [ ] Giả lập máy tính: tính một phép tính, bấm **Gửi sang ToánPad**.
- [ ] Video: danh sách hiện ra.
- [ ] Góp ý: gửi một phiếu thử, phiếu có trong CSDL.
- [ ] Trang quyền riêng tư mở được từ hộp Góp ý và ghi đúng đơn vị.
- [ ] Mở trên điện thoại hoặc iPad.

## 6. Quay lại bản cũ

Các bản nằm ở thư mục riêng nên chỉ cần đổi liên kết, không phải nạp lại Nginx:

```bash
sudo ln -sfn /srv/eduhub/TEN-BAN-CU /srv/eduhub/hien-tai
```

Giữ ít nhất hai bản gần nhất.

## 7. Vận hành

- Nhật ký truy cập có địa chỉ IP: giữ tối đa **14 ngày**, đúng như trang quyền riêng tư đã ghi.
- Sổ, đề, bài đã lưu nằm trong trình duyệt của người dùng theo từng tên miền. Đổi tên miền thì người dùng không thấy dữ liệu cũ; cần báo trước để họ tải tệp về.
- Không sửa tay tệp trong `trang/`. Cần đổi thì yêu cầu bản dựng mới để mã băm luôn khớp.
