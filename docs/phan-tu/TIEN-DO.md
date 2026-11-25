# Phân tử 3D – tiến độ

## Đợt 1 (phiên bản 99, 24–25/11/2026) – xong, chờ giáo viên duyệt

**Phân hệ và đăng kí**
- Phân hệ `#phan-tu`, mục thứ 10 trên thanh phân hệ (sau Mô phỏng).
- Màu tạm xanh ngọc `#0CA678` (chữ `#087F5B`); giáo viên sẽ chọn màu chính thức.
- Biểu tượng là ba quả cầu nối que.
- Thanh phân hệ gọn lại (khối CSS “Phiên bản 99” trong `shell.html`) để màn hình cao 860–900 px vẫn thấy đủ 10 phân hệ.
- Hướng dẫn lần đầu có 3 bước.

**Thư viện:** 53 phân tử trong 6 nhóm bài. Mỗi nhóm có yêu cầu cần đạt trích nguyên văn TT32/2018 kèm số dòng; các mục mở rộng có nhãn riêng.

**Chế độ Xem**
- Xoay: kéo chuột, ngón tay hoặc phím mũi tên.
- Phóng to: lăn chuột, chụm hai ngón hoặc phím +/−. Dời: Shift + kéo.
- Tự xoay.
- Kiểu mô hình que – bi / đặc / que; nhãn nguyên tố / số thứ tự.
- Cặp electron không liên kết.
- Bấm một nguyên tử: xem số liên kết, cặp electron, kiểu VSEPR, hình học, lai hóa, góc tham khảo.
- Chọn 2, 3, 4 nguyên tử: đo độ dài, góc, góc nhị diện.

**Xuất và lưu**
- Tải PNG có nền / không nền.
- Lưu và mở tệp `.phantu.json`.
- Gửi sang NoteMath; “Mở lại ở Phân tử 3D” mở đúng phân tử và đúng kiểu mô hình.
- Tải lại trang vẫn giữ phân tử đang mở.

**Kiểm thử**
- `t_phantu.mjs`: 10 nhóm kiểm tra hàm thuần.
- `t_phantu.js`: 27 mục trên trình duyệt (English, giao diện tối, 400 px, 200 nguyên tử vẽ < 16 ms một khung).
- Kiểm thử cũ sửa theo 10 phân hệ: `t_tour.js`, `t_mophong.js`, `t_iso.py`.

**Mã đã có cho đợt 2–3**, có kiểm thử hàm thuần nhưng chưa có giao diện: dựng – sửa, tự thêm H, “Làm đẹp theo VSEPR”, “Kiểm tra cấu trúc”, cis/trans.

**Còn mở**
- Màu chính thức của phân hệ.
- `t_ui3.py` đã hỏng từ trước phiên bản 99, do bộ chọn cũ `#v-mo-phong #bdLib` của Mô phỏng. Đã thêm bước chụp Phân tử 3D nhưng bước đó chưa chạy tới được.
