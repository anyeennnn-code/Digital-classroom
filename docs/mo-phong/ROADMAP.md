# Bảng việc: tách mô phỏng theo lớp

Theo đặc tả [SPEC-TACH-LOP.md](SPEC-TACH-LOP.md). Số trong ngoặc là mục của đặc tả; số bài là số thứ tự ở mục 4.

<!-- TONG-HOP: phần này do plat/tools/roadmap.py ghi, không sửa tay -->

Cập nhật 11:08 ngày 29/12/2026. Đã xong **64 / 65 việc**.

- 🟨 **AI đang làm:** chưa có việc nào
- **Chờ An Yênnn:** không có
- **AI làm được tiếp ngay:** **4.9** Gỡ công tắc và mã cũ (8)
- 🟥 **Kẹt:** không có

| Đợt | Nội dung | ⬜ Chưa làm | 🟨 Đang làm | 🟩 Xong | 🟦 Thiếu | 🟥 Kẹt | Tiến độ |
|---|---|--:|--:|--:|--:|--:|---|
| 0 | Duyệt đặc tả, sửa theo chương trình | 0 | 0 | 14 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩 |
| 1 | Khung tách bài và ba chủ đề mẫu | 0 | 0 | 9 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩🟩 |
| 2 | Mười lăm bài Vật lí, Hóa học, Sinh học | 0 | 0 | 17 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩 |
| 3 | Mendel, Bướm bạch dương và mười hai bài Toán | 0 | 0 | 16 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩 |
| 4 | Hoàn thiện, phát hành | 1 | 0 | 8 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩⬜ |

<!-- HET-TONG-HOP -->

## Kí hiệu

| Ô | Nghĩa |
|---|---|
| ⬜ | **Chưa làm** |
| 🟨 | **Đang làm**: AI đang làm việc này. Mỗi lúc nhiều nhất hai việc |
| 🟩 | **Xong**: đã đạt cột “Xong khi” và đã lưu lên repo |
| 🟦 | **Thiếu**: việc phát hiện thêm, phải bổ sung |
| 🟥 | **Kẹt**: không làm tiếp được, cột Ghi chú nói vì sao và cần ai |

## Đợt 0. Duyệt đặc tả, sửa theo chương trình

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 0.1 | Soạn đặc tả tách mô phỏng theo lớp | Có tệp SPEC-TACH-LOP.md, đủ 73 bài | AI |  | 28/12/2026 |
| 🟩 | 0.2 | Cập nhật đặc tả: không có nút mở bài cùng chủ đề ở lớp khác (6, 9) | Đặc tả không còn nút hay dòng dẫn này | AI | 0.1 | 28/12/2026. Theo yêu cầu của An Yênnn |
| 🟩 | 0.3 | Lập bảng việc | Có bảng việc và trang xem | AI | 0.1 | 28/12/2026 |
| 🟩 | 0.4 | Duyệt đặc tả và năm điểm Q1 – Q5 (2) | An Yênnn trả lời | An Yênnn | 0.2 | 28/12/2026. An Yênnn duyệt Q1 – Q5 theo cột Đề xuất |
| 🟩 | 0.5 | Duyệt bảng Excel đối chiếu mô phỏng với chương trình | An Yênnn trả lời | An Yênnn | 0.12 | 28/12/2026. An Yênnn gửi lại bảng đã kiểm tra, duyệt hai đề xuất và cho sửa đợt 0 |
| 🟩 | 0.6 | Đọc lại các câu yêu cầu cần đạt bị chen chữ hoặc bị cắt | Từng câu khớp nghĩa với đoạn văn trong References | AI | 0.1 | 28/12/2026. Sửa 9 câu bị cắt trong đặc tả (bài 59, 65, 67, 71, 72, 82, 89, 90). 29/12/2026: An Yênnn thêm PDF năm môn vào References; so lại mọi câu với PDF đều khớp, sửa cách viết 4 câu, bỏ dấu (*), ghi số trang PDF vào bảng Excel |
| 🟩 | 0.7 | Sửa 7 bài sai lớp hoặc sai yêu cầu cần đạt (13.1, 5) | Khớp tệp chương trình trong References | AI | 0.5 | 28/12/2026. Nhãn lớp và câu mới ở yc_ct.js |
| 🟩 | 0.8 | Sửa 28 bài có ý ngoài chương trình (13.1, 5) | Khớp tệp chương trình trong References | AI | 0.5 | 28/12/2026. Câu ngoài chương trình đã thay |
| 🟩 | 0.9 | Chép nguyên văn yêu cầu cần đạt cho 40 bài đúng ý nhưng chưa đúng câu, chép đủ 16 bài đang rút gọn (13.1, 5) | So tự động khớp với tệp chương trình | AI | 0.5 | 28/12/2026. So tự động 247 câu với References: khớp, trừ kí hiệu công thức mà tệp chương trình bị vỡ chữ |
| 🟩 | 0.10 | Sửa 14 lỗi nội dung và thuật ngữ (13.2) | Không còn lỗi nào ở mục 13.2 | AI | 0.5 | 28/12/2026. Đủ 14 lỗi; thêm chiều chuẩn độ và phần thủy phân CH₃COONa |
| 🟩 | 0.11 | Kiểm thử đợt 0 | Các bộ kiểm thử Mô phỏng đạt | AI | 0.7, 0.8, 0.9, 0.10, 0.14 | 28/12/2026. t_mophong_ct 28/28, t_mophong_loi 85/85, t_mophong 30/30, t_lienket 54/54, t_gd6 – t_gd6e và t_dulieu đạt |
| 🟩 | 0.12 | Cập nhật bảng Excel đối chiếu theo 132 bài sau khi tách | Đủ 132 dòng, mỗi dòng một lớp, câu chương trình khớp References | AI | 0.4 | 28/12/2026. Tệp doi-chieu-mo-phong-132-bai.xlsx |
| 🟩 | 0.13 | Bổ sung mục 13 vào đặc tả: 59 bài giữ nguyên, 14 lỗi nội dung, phần ngoài yêu cầu cần đạt | Mọi lỗi trong bảng Excel đều có trong đặc tả | AI | 0.12 | 28/12/2026. Theo yêu cầu của An Yênnn |
| 🟩 | 0.14 | Ghi “mở rộng” cho phần ngoài yêu cầu cần đạt của 24 bài; 2 bài hình khai triển chỉ bỏ khỏi câu yêu cầu (13.3) | Đủ các dòng ở mục 13.3 | AI | 0.5 | 28/12/2026. Bổ sung: trước đây bảng việc chưa có dòng cho việc này |

## Đợt 1. Khung tách bài và ba chủ đề mẫu

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 1.1 | Công tắc tính năng, mặc định tắt (8) | Tắt công tắc thì phân hệ như hiện nay | AI | 0.4, 0.11 | 28/12: tắt thì đủ 91 bài, các bộ kiểm thử cũ của Mô phỏng đạt như trước |
| 🟩 | 1.2 | Khung tạo bài theo lớp từ bài gốc, bỏ ô chọn Mức (6, 8) | Một mô hình dùng được cho nhiều lớp | AI | 1.1 | 28/12: `MPS2.con`, `tach_lop.js` |
| 🟩 | 1.3 | Môn KHTN với bốn chủ đề, bộ lọc Môn và Lớp (6) | Lọc lớp nào chỉ ra bài lớp đó | AI | 1.2 | Theo Q1. 28/12: 96 bài; KHTN 9, Vật lí 19, Hóa học 12, Sinh học 20, Toán 36 |
| 🟩 | 1.4 | Mở bài đã lưu, địa chỉ cũ, hình NoteMath (7) | Dữ liệu cũ mở đúng khi bật và khi tắt công tắc | AI | 1.2 | 28/12: thử 6 bài lưu cũ, 5 hình NoteMath, bật và tắt |
| 🟩 | 1.5 | Bài 68. Sự chuyển thể: đun nóng nước đá đến khi sôi → KHTN 6, Vật lí 12 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.2 | Làm thêm: KHTN 6 – Viết lại câu giải thích không dùng từ phân tử, thế năng. 28/12: đạt |
| 🟩 | 1.6 | Bài 70. Chuyển hóa động năng – thế năng, cơ năng và ma sát → KHTN 6, KHTN 9, Vật lí 10 | 3 bài mở, chạy đúng nội dung mục 5 | AI | 1.2 | Làm thêm: KHTN 6 – Đổi hệ số ma sát thành lựa chọn có / không, bật ma sát mặc định. KHTN 9 – Bỏ phần suy ra v = √(2gh). 28/12: đạt. Vật lí 10 thêm quét độ cao thả; Xử lí số liệu đổi sang tốc độ ở đáy theo độ cao thả |
| 🟩 | 1.7 | Bài 33. Tổng số chấm khi gieo hai xúc xắc → Toán 8, Toán 9, Toán 10 | 3 bài mở, chạy đúng nội dung mục 5 | AI | 1.2 | Làm thêm: Toán 8 – Mở thẳng ở đồ thị theo số lần gieo. Toán 9 – Đưa bảng 36 ô thành hình chính. Toán 10 – Vẽ mới sơ đồ hình cây. 28/12: đạt |
| 🟩 | 1.8 | Kiểm thử đợt 1, gửi bản xem thử | Các bài của đợt đạt ở sáng, tối, tiếng Anh, 390 – 1920 px; sổ lỗi trống | AI | 1.3, 1.4, 1.5, 1.6, 1.7 | 28/12: t_mophong_tach.js đạt ở mọi mục; đã gửi bản xem thử |
| 🟩 | 1.9 | Duyệt đợt 1 | An Yênnn đồng ý | An Yênnn | 1.8 | An Yênnn duyệt 29/12 |

## Đợt 2. Mười lăm bài Vật lí, Hóa học, Sinh học

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 2.1 | Bài 67. Chất khí và áp suất: mô hình động học phân tử → KHTN 8, Vật lí 12 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 8 – Lọc thông số, thêm câu về nội năng. 29/12: đạt. KHTN 8 chọn nhiệt độ theo °C, khóa thể tích và lượng khí |
| 🟩 | 2.2 | Bài 69. Sóng âm: độ cao, độ to và bước sóng → KHTN 7, Vật lí 11 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 7 – Mở đồ thị dao động cho mức KHTN 7. 29/12: đạt. KHTN 7 có màn hình dao động kí với trục thời gian thật để đọc tần số |
| 🟩 | 2.3 | Bài 71. Dòng điện trong dây kim loại, định luật Ohm → KHTN 8, KHTN 9, Vật lí 11 | 3 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 8 – Mở thẳng ở khung electron, đặt U ban đầu bằng 0. KHTN 9 – Ẩn số đo tốc độ trôi. 29/12: đạt. Vẽ mới khung electron cho KHTN 8; Vật lí 11 đưa tốc độ electron lên đầu |
| 🟩 | 2.4 | Bài 82. Cảm ứng điện từ: từ thông, định luật Faraday và Lenz → KHTN 9, Vật lí 12 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 9 – Lọc thông số. 29/12: đạt. KHTN 9 thêm đường sức từ đi qua cuộn dây |
| 🟩 | 2.5 | Bài 83. Tốc độ, đồ thị chuyển động và khoảng cách phanh → KHTN 7, Vật lí 10 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 7 – Thêm lần ghi chồng hai đồ thị để so sánh. 29/12: đạt. Sửa thêm: đồ thị vận tốc của Vật lí 10 trước đây vọt lên từ 0 |
| 🟩 | 2.6 | Bài 84. Tuần Trăng, nhật thực, nguyệt thực, thủy triều → KHTN 6, Chuyên đề Vật lí 10.2 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 6 – Lọc hiển thị; bỏ nhật thực, nguyệt thực. 29/12: đạt |
| 🟩 | 2.7 | Bài 72. Các yếu tố ảnh hưởng đến tốc độ phản ứng → KHTN 8, Hóa học 10, Chuyên đề Hóa học 10.1 | 3 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 8 – Lọc hiển thị. Chuyên đề Hóa học 10.1 – Vẽ mới sơ đồ năng lượng hoạt hóa. 29/12: đạt. Chuyên đề 10.1 ghi k, Eₐ; đồ thị k theo nhiệt độ |
| 🟩 | 2.8 | Bài 89. Liên kết ion và liên kết cộng hóa trị → KHTN 7, Hóa học 10 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 7 – Thêm chất CO₂, lọc hiển thị. 29/12: đạt. Có CO₂ ở cả hai lớp |
| 🟩 | 2.9 | Bài 90. Acid, base, thang pH và sự điện li → KHTN 8, Hóa học 11 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | 29/12: đạt. KHTN 8 bỏ mạch đèn, độ điện li |
| 🟩 | 2.10 | Bài 75. Nguyên phân → KHTN 9, Sinh học 10 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 9 – Lọc thông số. 29/12: đạt |
| 🟩 | 2.11 | Bài 76. Giảm phân → KHTN 9, Sinh học 10, Sinh học 12 | 3 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 9 – Thêm bảng so sánh nguyên phân – giảm phân. 29/12: đạt. Sinh học 10 cũng có bảng so sánh |
| 🟩 | 2.12 | Bài 77. Quang hợp và các yếu tố ảnh hưởng → KHTN 7, Sinh học 11 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 7 – Đổi thanh trượt thành ba mức. 29/12: đạt |
| 🟩 | 2.13 | Bài 78. Tái bản DNA theo nguyên tắc bán bảo toàn → KHTN 9, Sinh học 12 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 9 – Vẽ hình tháo xoắn, ghép nucleotide từng bước. 29/12: đạt |
| 🟩 | 2.14 | Bài 85. Trao đổi nước ở thực vật và khí khổng → KHTN 7, Sinh học 11 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 7 – Đổi thanh trượt thành mức. 29/12: đạt |
| 🟩 | 2.15 | Bài 91. Phiên mã, dịch mã và đột biến gene → KHTN 9, Sinh học 12 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 1.9 | Làm thêm: KHTN 9 – Lọc lựa chọn đột biến còn hai. 29/12: đạt |
| 🟩 | 2.16 | Kiểm thử đợt 2, gửi bản xem thử | Các bài của đợt đạt ở sáng, tối, tiếng Anh, 390 – 1920 px; sổ lỗi trống | AI | 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 2.12, 2.13, 2.14, 2.15 | 29/12: t_mophong_tach.js đạt ở mọi mục; đã gửi bản xem thử |
| 🟩 | 2.17 | Duyệt đợt 2 | An Yênnn đồng ý | An Yênnn | 2.16 | An Yênnn duyệt 29/12 |

## Đợt 3. Mendel, Bướm bạch dương và mười hai bài Toán

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 3.1 | Bài 26. Phép lai Menđen → KHTN 9, Sinh học 12 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Sinh học 12 – Vẽ mới khung NST mang gene. Xong 29/12/2026. Tính tay khớp: khung NST mang gene: 2 hoặc 4 loại giao tử. |
| 🟩 | 3.2 | Bài 29. Chọn lọc tự nhiên ở bướm bạch dương → KHTN 9, Sinh học 12 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Sinh học 12 – Cho vẽ chồng hai áp lực chọn lọc. Xong 29/12/2026. Tính tay khớp: áp lực 60 % tăng nhanh hơn 30 %; chồng hai đường. |
| 🟩 | 3.3 | Bài 34. Rút hai viên bi không hoàn lại → Toán 11, Toán 12 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 11 – Đưa sơ đồ hình cây thành hình chính. Xong 29/12/2026. Tính tay khớp: 3/5 · 2/4 = 3/10; sửa lỗi k/m của xác suất có điều kiện. |
| 🟩 | 3.4 | Bài 35. Gieo đồng xu và xúc xắc → Toán 6, Toán 8, Toán 9 | 3 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 6 – Thêm biến cố đơn, bảng kiểm đếm. Toán 9 – Đưa bảng 12 ô thành hình chính. Xong 29/12/2026. Tính tay khớp: 1/12, 1/4, 1/6, 7/12; bảng kiểm đếm đủ 100 lần. |
| 🟩 | 3.5 | Bài 37. Vòng quay 4 màu → Toán 6, Toán 8 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 6 – Thay ba góc bằng ba mức độ rộng. Xong 29/12/2026. Tính tay khớp: ô hẹp 1/8, rộng 1/2. |
| 🟩 | 3.6 | Bài 65. Xác suất thực nghiệm → Toán 6, Toán 8, Toán 9 | 3 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 6 – Bảng kiểm đếm dùng chung với hai bài Toán 6 khác. Toán 9 – Khung liệt kê các trường hợp. Xong 29/12/2026. Tính tay khớp: 7 phép thử đếm đúng số trường hợp. |
| 🟩 | 3.7 | Bài 39. Mẫu số liệu ghép nhóm, histogram → Toán 9, Toán 11 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 9 – Thêm cột tần số tương đối, biểu đồ đoạn thẳng. Toán 11 – Thêm số đo tứ phân vị. Xong 29/12/2026. Tính tay khớp: 7,5 %, 5 %; Q₁ = 160, Q₃ = 169. |
| 🟩 | 3.8 | Bài 43. Khối lăng trụ, chóp và hình khai triển → Toán 7, Toán 8, Toán 11 | 3 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 7 – Chỉ còn lăng trụ đứng. Toán 8 – Chỉ còn chóp đều, thêm hình so sánh. Toán 11 – Thêm thông số độ lệch của đỉnh, vẽ đường cao. Xong 29/12/2026. Tính tay khớp: 62,4; 48 và 144 cm³; lệch đỉnh V không đổi. |
| 🟩 | 3.9 | Bài 49. Elip, hypebol, parabol → Toán 10, Chuyên đề Toán 10.3 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 10 – Ẩn tâm sai. Chuyên đề Toán 10.3 – Vẽ đường chuẩn, thêm câu dự đoán mới. Xong 29/12/2026. Tính tay khớp: a/e = 6,25; MF₁/d(M, Δ₁) = e. |
| 🟩 | 3.10 | Bài 50. Phép quay, phép vị tự → Toán 8, Toán 9, Chuyên đề Toán 11.1 | 3 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 8 – Bỏ phép quay, k âm, tọa độ. Toán 9 – Vẽ mới đa giác đều và kiểm tra trùng. Xong 29/12/2026. Tính tay khớp: trùng khi góc là bội của 360°/n. |
| 🟩 | 3.11 | Bài 58. Lãi đơn và lãi kép → Toán 11, Chuyên đề Toán 12.3 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Chuyên đề Toán 12.3 – Thêm thông số và mô hình lạm phát. Xong 29/12/2026. Tính tay khớp: 179,08; 120,98; 1,92 %/năm. |
| 🟩 | 3.12 | Bài 59. Vay mua nhà trả góp → Toán 11, Chuyên đề Toán 12.3 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 11 – Viết mô hình mới. Xong 29/12/2026. Tính tay khớp: 327,8 triệu, gốc 240. |
| 🟩 | 3.13 | Bài 60. Bài toán sản xuất (quy hoạch tuyến tính) → Toán 10, Chuyên đề Toán 12.2 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 10 – Bảng giá trị F tại các đỉnh. Chuyên đề Toán 12.2 – Thêm hai thông số giới hạn, tính lại đỉnh. Xong 29/12/2026. Tính tay khớp: (4; 3) vượt giờ máy; đỉnh (5; 0) được 45. |
| 🟩 | 3.14 | Bài 61. Khẩu phần ăn chi phí thấp nhất → Toán 10, Chuyên đề Toán 12.2 | 2 bài mở, chạy đúng nội dung mục 5 | AI | 2.17 | Làm thêm: Toán 10 – Thêm điểm thử. Xong 29/12/2026. Tính tay khớp: (2; 2) thiếu đạm, (4; 0) thiếu vitamin. |
| 🟩 | 3.15 | Kiểm thử đợt 3, gửi bản xem thử | Các bài của đợt đạt ở sáng, tối, tiếng Anh, 390 – 1920 px; sổ lỗi trống | AI | 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10, 3.11, 3.12, 3.13, 3.14 | Xong 29/12/2026. Kiểm thử tách lớp đạt cả 10 mục; bản xem thử gửi An Yênnn. |
| 🟩 | 3.16 | Duyệt đợt 3 | An Yênnn đồng ý | An Yênnn | 3.15 | 29/12/2026. An Yênnn duyệt. |

## Đợt 4. Hoàn thiện, phát hành

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 4.1 | Chụp ảnh thẻ cho 73 bài (6) | Mọi thẻ có ảnh đúng nội dung của bài | AI | 3.16 | Xong 29/12/2026. 73 ảnh, 13 cặp trùng ảnh đã chụp khác nhau. |
| 🟩 | 4.2 | Rà bản tiếng Anh cho mọi câu mới (8) | Không còn chữ tiếng Việt khi chọn English | AI | 3.16 | Xong 29/12/2026. Quét mọi bài Mô phỏng: 0 chữ còn tiếng Việt. |
| 🟩 | 4.3 | Trỏ lại liên kết của 6 đề tài STEM cấp THCS (7) | Nút mở đúng bài KHTN | AI | 3.16 | Xong 29/12/2026. Bấm thử 13 nút, bật và tắt công tắc. |
| 🟩 | 4.4 | Sửa các kiểm thử đang đếm 91 bài, thêm bộ kiểm thử mới (9) | Đếm đúng 132 bài, đối chiếu tự động với mục 5 | AI | 3.16 | Xong 29/12/2026. Kiểm thử tự nhận 91 bài khi tắt, 132 bài khi bật. |
| 🟩 | 4.5 | Cập nhật số bài ở Trang chủ, Hướng dẫn sử dụng | Không còn chỗ ghi 91 mô phỏng | AI | 3.16 | Xong 29/12/2026. Hướng dẫn: chữ, ba ảnh, PDF. Chỉ còn 91 ở phần ghi lịch sử và trạng thái tắt công tắc. |
| 🟩 | 4.6 | Nghiệm thu đủ các tiêu chí ở mục 9 | Mọi tiêu chí đạt | AI | 4.1, 4.2, 4.3, 4.4, 4.5 | Xong 29/12/2026. Mọi bộ kiểm thử liên quan đạt khi bật và khi tắt. |
| 🟩 | 4.7 | Cho phép phát hành | An Yênnn đồng ý | An Yênnn | 4.6 | An Yênnn cho phép ngày 29/12/2026. |
| 🟩 | 4.8 | Bật tính năng, phát hành trên bản web | Trang chính thức có đủ bài, dữ liệu cũ mở được | AI | 4.7 | Xong 29/12/2026, phiên bản 141. Kiểm trên trang chính thức: 132 bài mở được, địa chỉ cũ và bài đã lưu mở đúng bài. |
| ⬜ | 4.9 | Gỡ công tắc và mã cũ (8) | Sau hai lần phát hành ổn định | AI | 4.8 |  |

## Quy tắc cập nhật (cho AI)

1. Trước khi làm: đổi ô thành 🟨 rồi lưu lên repo, để An Yênnn thấy AI đang làm gì.
2. Chỉ đổi thành 🟩 khi đã đạt đúng cột “Xong khi”; ghi ngày và kết quả kiểm thử vào Ghi chú.
3. Phát hiện việc chưa có trong bảng: thêm dòng 🟦 vào cuối đúng đợt, ghi vì sao cần.
4. Không làm tiếp được: đổi thành 🟥, ghi vì sao và cần ai. Báo An Yênnn ngay.
5. Việc của An Yênnn chỉ đổi thành 🟩 khi An Yênnn đã trả lời.
6. Sửa bảng xong thì chạy `python3 plat/tools/roadmap.py mo-phong` để tính lại phần tổng hợp, kiểm tra lỗi ghi và tạo `roadmap.html`.
