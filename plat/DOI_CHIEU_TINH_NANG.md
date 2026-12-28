# Đối chiếu tính năng: NoteMath, Thí nghiệm ảo, Thí nghiệm STEM, ToánPad

Rà soát ngày 06/11/2026 (phiên bản 28), cập nhật sau phiên bản 31. Căn cứ:
- các yêu cầu đã giao trong quá trình làm (ghi ở `docs/LICH-SU-PHIEN-BAN.md`);
- 51 mục của tài liệu NoteRenderer (`modules/notemath/LO_TRINH.md`);
- bản rà soát ToánPad so với GeoGebra (05/11/2026);
- kết quả kiểm thử của phiên bản 28.

Ký hiệu tình trạng:
- **Hoàn thiện**: đã làm đủ yêu cầu, có kiểm thử.
- **Có, cần điều chỉnh**: đã có nhưng còn hạn chế hoặc lệch so với yêu cầu; lý do ghi ở cột cuối.
- **Một phần**: mới làm được một phần.
- **Chưa có**: chưa làm.

---

## 1. NoteMath

| # | Tính năng đã yêu cầu | Tình trạng | Đánh giá, lý do |
|---|---|---|---|
| 1 | Ghép NoteMath vào Phòng Học Số: lõi, phân hệ con, cách ly lỗi | Hoàn thiện | 10 phân hệ con, lỗi phân hệ nào chỉ tắt phân hệ đó (`t_iso.py`). |
| 2 | Sổ, trang, lưu/mở .nmath, mở .nrn cũ, thư viện IndexedDB | Hoàn thiện | Không có IndexedDB thì lùi về localStorage. |
| 3 | Sheet, tab nhiều sổ, thư mục con có màu | Hoàn thiện | Hoàn tác tính riêng từng tab; đổi tab thì lịch sử bắt đầu lại. |
| 4 | Khổ giấy, hướng trang, mức phóng có sẵn | Hoàn thiện | |
| 5 | 5 loại bút, 5 bút nhớ, lực nhấn, bút dạ quang, nét đứt | Hoàn thiện | |
| 6 | Bút nháp, bút laser (giữ nét, mờ dần, màu, độ chói) | Hoàn thiện | |
| 7 | Tẩy từng đoạn | Hoàn thiện | |
| 8 | Tự kẻ thẳng, tự thành hình, giữ yên bút để kẻ thẳng | Hoàn thiện | |
| 9 | Chữ, bảng, đường gấp khúc, đường cong, mũi tên dính khung, khung chú thích | Hoàn thiện | |
| 10 | Tô vùng kín | Hoàn thiện | |
| 11 | Công thức toán (MathJax, bảng ký hiệu, `\ce{}`) | Có, cần điều chỉnh | Cần mạng để tải MathJax lần đầu; công thức đã chèn vẫn hiện được vì lưu kèm SVG. |
| 12 | Thước kẻ, ê-ke, thước đo độ, compa | Hoàn thiện | |
| 13 | Chọn, khoanh vùng, sao chép, dán giữa các sổ, hoàn tác | Hoàn thiện | |
| 14 | Căn dòng chữ viết tay, chèn khoảng trống | Hoàn thiện | |
| 15 | Ảnh, sticker, xoay và cắt ảnh | Hoàn thiện | |
| 16 | Nhập PDF làm trang | Có, cần điều chỉnh | Cần mạng để tải pdf.js. Không nhập trực tiếp được Word: phải lưu thành PDF trước (bộ chuyển đổi quá lớn). |
| 17 | Xuất PNG, PDF theo trang chọn | Hoàn thiện | Trên claude.ai tải qua khả năng `downloads`. |
| 18 | Quay bài giảng | Có, cần điều chỉnh | Chỉ ghi hình, **không có tiếng**, vì trang trên claude.ai không được dùng micro. Khi mở bằng máy chủ riêng có thể bổ sung tiếng. |
| 19 | Sắp xếp thanh công cụ, chọn môn dạy, phím tắt | Hoàn thiện | |
| 20 | iPad: lực nhấn, chống chạm lòng bàn tay, hai ngón thu phóng | Hoàn thiện | Kiểm thử bằng mô phỏng; chưa thử trên iPad thật. |
| 21 | Sổ mẫu 6 bài, trang Xử lý sự cố, nút Kiểm tra module | Hoàn thiện | |
| 22 | Liên kết: nhận hình từ ToánPad, Thí nghiệm ảo, STEM; kết quả Máy tính; gửi trang sang AI | Hoàn thiện | |
| 23 | Hình chèn từ phân hệ khác không chồng nhau, kéo được (bản 20) | Hoàn thiện | Đặt vào chỗ trống gần nhất, chọn sẵn để kéo. |
| 24 | Bỏ máy tính, hình có sẵn, đồ thị khỏi NoteMath (dùng phân hệ riêng) | Hoàn thiện | Hình, đồ thị trong sổ cũ chỉ xem được, không sửa được. |
| 25 | Tiếng Anh, giao diện sáng/tối dùng chung cả trang | Hoàn thiện | Từ bản 27, nút giao diện ở thanh phân hệ đồng bộ hai chiều với cài đặt NoteMath. |
| 26 | Giao diện bên trong theo kiểu mới | Hoàn thiện | Phiên bản 31. |
| 27 | Tài liệu lộ trình `LO_TRINH.md` | Hoàn thiện | Bảng 51 mục ghi lại ngày 06/11. |

## 2. Thí nghiệm ảo

| # | Tính năng đã yêu cầu | Tình trạng | Đánh giá, lý do |
|---|---|---|---|
| 1 | Bàn thí nghiệm 4 môn theo mạch kiến thức GDPT 2018 | Hoàn thiện | Lý 53 mẫu (10 bàn), Hóa 41 (6 bàn), Sinh 45 (11 bàn), Toán 32 (5 bàn). |
| 2 | Sinh học: bàn tiêu hóa, bài tiết, miễn dịch, nuôi cấy mô, PCR | Hoàn thiện | Làm ở phiên bản 30: 5 bàn, 11 mẫu (Sinh 45 mẫu). |
| 3 | Toán (bàn thí nghiệm): tọa độ không gian Oxyz | Hoàn thiện (dẫn sang ToánPad) | ToánPad đã có đủ Oxyz từ bản 25. Đề xuất bỏ khỏi danh sách để khỏi làm trùng hai nơi (theo nguyên tắc tính năng nào có ở phân hệ riêng thì không làm lại). |
| 4 | Toán: đồ thị hàm số trên bàn | Hoàn thiện | Phiên bản 32: nút “Vẽ hàm này trong ToánPad”; gõ hàm bất kì ở thẻ Đồ thị. |
| 5 | Tự lắp: kéo thả thiết bị, nối dây, xoay, xóa, lưu bài | Hoàn thiện | |
| 6 | 8 mô phỏng hoàn chỉnh mở từ thư viện bài | Hoàn thiện | |
| 7 | Khung kết quả “Đạt / Chưa đạt” kèm giải thích | Hoàn thiện | Kiểm thử `t_subj.py` mở mọi mẫu, không lỗi. |
| 8 | Lỗi một môn không làm hỏng môn khác | Hoàn thiện | `t_iso.py`. |
| 9 | Chụp bàn vào NoteMath kèm số liệu | Hoàn thiện | |
| 10 | Bố cục mới (bản 28): chip chủ đề, bàn trong khung, kết quả ngay dưới bàn | Hoàn thiện | Đúng sáng/tối, 400 px không cuộn ngang. |
| 11 | Tiếng Anh | Có, cần điều chỉnh | Phiên bản 32: đã dịch tên mẫu, thiết bị, thông số, câu nhận xét cố định. Còn lại: câu có số liệu ghép động, chữ vẽ trên bàn (canvas). |
| 12 | Kiểm thử cho điện thoại `tests/t_mob.py` | Hoàn thiện | Viết lại ngày 06/11 (11 kiểm tra). |

## 3. Thí nghiệm STEM

| # | Tính năng đã yêu cầu | Tình trạng | Đánh giá, lý do |
|---|---|---|---|
| 1 | Danh mục thiết bị theo Thông tư 86/2026 (THCS 20, THPT 25), có linh kiện mô phỏng | Hoàn thiện | Chọn cấp lưu lại cho lần sau. |
| 2 | Xưởng thiết kế 4 bàn, THCS 29, THPT 37 mẫu | Hoàn thiện | `t_stem.py` chạy mọi mẫu, có bấm chạy, không lỗi. |
| 3 | Mẫu cố ý “Chưa đạt” để học sinh cải tiến | Hoàn thiện, cần lưu ý | Có chủ đích (phòng chỉ có quạt, tủ ấp bật – tắt, hộp giữ nhiệt…). Nên ghi rõ trên giao diện “mẫu để cải tiến” để giáo viên không tưởng là lỗi. |
| 4 | Chạy dài: IoT 1 ngày, tủ ấp, camera AI | Hoàn thiện | `t_stemdyn.py`. |
| 5 | Dự án mẫu | Hoàn thiện | |
| 6 | Chụp vào NoteMath | Hoàn thiện | |
| 7 | Bố cục mới (bản 28) | Hoàn thiện | Đã bỏ khoảng trống: đồ thị chỉ hiện khi đã bấm Bắt đầu ghi. |
| 8 | Tiếng Anh | Có, cần điều chỉnh | Như Thí nghiệm ảo: đã dịch phần cố định, còn câu có số liệu ghép động. |

## 4. ToánPad

| # | Tính năng đã yêu cầu | Tình trạng | Đánh giá, lý do |
|---|---|---|---|
| 1 | Một nguồn duy nhất, dùng chung lõi với Giả lập máy tính | Hoàn thiện | |
| 2 | Tính toán: khoảng 190 lệnh | Có, cần điều chỉnh | Phương trình mũ, logarit giải bằng số trong đoạn [−50 ; 50], chưa ra dạng đúng. Chưa có số phức, trị riêng, tổng vô hạn: mức ưu tiên thấp vì ngoài chương trình GDPT 2018. |
| 3 | Đồ thị: hàm, ẩn, bất phương trình, tham số, cực, thanh trượt, phân tích | Hoàn thiện | Thiếu trường hướng (ưu tiên thấp). |
| 4 | Hình học: 43 công cụ, lệnh, kéo điểm, vết, hoàn tác | Hoàn thiện | Phiên bản 29: thanh trượt số, xem lại từng bước dựng. |
| 5 | Hình không gian kiểu GeoGebra 3D: 15 khối, lệnh, nét khuất, số đo dạng căn | Hoàn thiện | |
| 6 | Oxyz, dựng hình mở rộng, biến hình, kéo điểm, hình khai triển (bản 25) | Có, cần điều chỉnh | Còn 3 hạn chế: (a) nét khuất chỉ tính với khối ban đầu, khối tự dựng chưa che; (b) mặt z = f(x, y) chỉ vẽ lưới, chưa che khuất, chưa đo; (c) hình khai triển chưa gập dần lại thành khối. |
| 7 | Trục số, Dãy số, Thống kê theo ClassPad | Hoàn thiện | `t_toanpad_classpad.js` 72/72, số liệu đối chiếu với tài liệu ClassPad. |
| 8 | ANOVA hai yếu tố, kỳ lẻ của lãi kép | Hoàn thiện | ANOVA hai yếu tố chỉ nhận thiết kế cân bằng (mỗi ô cùng số lần lặp). |
| 9 | Toán tài chính 15 loại | Hoàn thiện | |
| 10 | Thống kê, Tài chính chỉ tính khi bấm Tính | Hoàn thiện | |
| 11 | Tải hình PNG/SVG ở mọi thẻ có hình | Hoàn thiện | |
| 12 | Gửi sang NoteMath giữ đúng màu | Hoàn thiện | |
| 13 | Tiếng Anh, bỏ tiêu đề con | Hoàn thiện | Câu kết quả ghép động dịch theo cụm từ; câu lạ có thể còn sót chữ tiếng Việt. |
| 14 | Bố cục: nhập bên trái, hình bên phải, cột hình dính khi cuộn | Hoàn thiện | |
| 15 | Giao diện sáng/tối theo trang chính | Hoàn thiện | |
| 16 | Giao diện bên trong theo kiểu mới | Hoàn thiện | Phiên bản 31. |

---

## 5. Tổng hợp

Cập nhật sau phiên bản 31 (06/11/2026), khi đã làm xong 6 việc ở mục 6.

| Phân hệ | Hoàn thiện | Có, cần điều chỉnh | Một phần | Chưa có |
|---|---|---|---|---|
| NoteMath | 24 | 3 | 0 | 0 |
| Thí nghiệm ảo | 11 | 1 | 0 | 0 |
| Thí nghiệm STEM | 7 | 1 | 0 | 0 |
| ToánPad | 14 | 2 | 0 | 0 |

## 6. Thứ tự xử lý (đã làm ngày 06/11/2026)

1. ToánPad – Hình học: thanh trượt số, xem lại từng bước dựng (phiên bản 29).
2. Sửa lỗi nhỏ: khoảng trống STEM, `tests/t_mob.py`, bảng 51 mục `LO_TRINH.md`.
3. Sinh học: 5 bàn mới (phiên bản 30).
4. Giao diện bên trong NoteMath, ToánPad (phiên bản 31).
5. Tiếng Anh cho tên mẫu, thiết bị, lời nhận xét (phiên bản 31).
6. Bàn Toán dẫn sang ToánPad thay cho làm lại Oxyz, ô gõ hàm số (phiên bản 31).

Việc còn lại đáng cân nhắc: tiếng Anh cho câu có số liệu ghép động và chữ trên canvas; quay bài giảng có tiếng (cần máy chủ riêng); ToánPad: nét khuất của khối tự dựng, mặt z = f(x, y) có che khuất, gập hình khai triển; giải đúng phương trình mũ, logarit.
