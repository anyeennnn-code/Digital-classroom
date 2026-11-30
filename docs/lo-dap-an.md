# Rà soát chỗ lộ đáp án trong Thí nghiệm ảo

Giai đoạn 2 của kế hoạch tách hai phân hệ Thí nghiệm ảo và Mô phỏng, làm ngày 20/11/2026.

Nguyên tắc: **không có dụng cụ thì không có số; chưa kết thúc thì không có đáp án.** Đáp án là giá trị học sinh phải tự đo hoặc tự tính, hoặc giá trị dùng để so sánh với kết quả đo: giá trị tham khảo, đường lí thuyết, nồng độ ẩn, kết quả tính sẵn từ thông số đặt trước.

## Cách làm

- Mỗi bàn của Thí nghiệm ảo có nút **Kết thúc và xem đáp án**, nằm trên thanh tiêu đề bàn.
- Bấm nút thì bài khóa lại. Không thêm, kéo, nối dây, xóa hay chỉnh thiết bị được nữa. Các nút trong khung kết quả bị vô hiệu và quá trình đang chạy dừng.
- Lúc này đáp án hiện ra, kèm phần trăm lệch giữa kết quả đo và giá trị tham khảo.
- Nút đổi thành **Mở khóa để làm tiếp**. Bấm vào thì bài mở lại, số liệu giữ nguyên.
- Mã: `BENCH.done(s)` cho biết bàn đã kết thúc chưa. Cờ lưu ở `s.x['done_<bàn>']`, mở mẫu khác hoặc Xóa bàn thì cờ bị xóa. Phần này nằm trong `thinghiem/builder.js`.
- Phân hệ STEM và Mô phỏng không có nút này.

## Các chỗ đã sửa

| # | Bàn, bài | Chỗ lộ | Cách sửa | Tệp |
|---|---|---|---|---|
| 2.1 | Hóa – Chuẩn độ, pH | Đồ thị vẽ sẵn đường cong lí thuyết và vạch “V tương đương” tính từ nồng độ ẩn | Trước khi kết thúc chỉ vẽ các điểm đã đo, khung trục theo số liệu. Sau khi kết thúc mới vẽ đường lí thuyết và vạch V tương đương | `hoa/b_chem2.js` (`tiChart`) |
| 2.1 | Hóa – Chuẩn độ, pH | Dòng “đáp án để kiểm tra: … M” hiện ngay khi ghi điểm cuối | Chỉ hiện sau khi kết thúc, kèm phần trăm lệch của kết quả trung bình | `hoa/b_chem2.js` |
| 2.1 | Hóa – Chuẩn độ, pH | Chế độ nhỏ liên tục chậm lại khi gần điểm tương đương, nên đoán được điểm tương đương | Nhỏ đều 0,6 mL/s | `hoa/b_chem2.js` (`tick`) |
| 2.1 | Hóa – Chuẩn độ, pH | Nhật kí báo đổi màu tại thời điểm tính từ V tương đương ẩn | Nhật kí ghi lúc màu dung dịch thực sự đổi (“chuyển từ … sang … ở V = …”) | `hoa/b_chem2.js` (`titAdd`) |
| 2.2 | Lý – Nhiệt dung riêng kim loại | “Giá trị tham khảo … J/(kg·K)” in ngay cạnh kết quả | Chỉ hiện sau khi kết thúc, kèm phần trăm lệch | `ly/b_phys4.js` (`blkC`) |
| 2.3 | Lý – Định luật Boyle, Charles | Bảng tự tính pV, V/T, p/T | Bảng chỉ còn V, p, T. Học sinh tự thêm cột tính ở giai đoạn 3 | `ly/b_phys4.js` |
| 2.4 | Sinh – Enzyme amylase | Nhật kí báo “tinh bột đã bị thủy phân gần hết” trước khi nhỏ lugol | Bỏ câu này. Màu chỉ hiện khi nhỏ lugol | `sinh/b_bio.js` |
| — | Lý – Định luật II Newton | Ô “Gia tốc lí thuyết” và cột “a lí thuyết” trong bảng | Chỉ hiện sau khi kết thúc | `ly/b_phys3.js` |
| — | Lý – Con lắc lò xo | “Chu kì lí thuyết T = 2π√(m/k)”, “Tần số riêng f₀” hiện trước khi đo | Chỉ hiện sau khi kết thúc | `ly/b_phys3.js` |
| — | Lý – Ống cộng hưởng (tốc độ truyền âm) | “Giá trị tham khảo ở … °C” | Chỉ hiện sau khi kết thúc, kèm phần trăm lệch | `ly/b_phys3.js` |
| — | Lý – Lăng kính (góc lệch cực tiểu) | “Góc lệch cực tiểu lí thuyết D<sub>min</sub>” | Chỉ hiện sau khi kết thúc | `ly/b_phys5.js` |
| — | Lý – Bàn tổng hợp lực | Hợp lực F₁₂ tính sẵn; câu “Để cân bằng cần F₃ = … N theo hướng …” | Trước khi kết thúc chỉ báo vòng đã nằm ở tâm hay chưa. Hợp lực và F₃ cần đặt hiện sau khi kết thúc | `ly/b_phys5.js` |
| — | Lý – Khối lượng riêng | “Bảng tra: … kg/m³” | Chỉ hiện sau khi kết thúc, kèm phần trăm lệch | `ly/b_phys6.js` |
| — | Hóa – Nhiệt phản ứng trung hòa | “giá trị tham khảo ΔH” | Chỉ hiện sau khi kết thúc, kèm phần trăm lệch | `hoa/b_chem2.js` |

## Đã rà nhưng giữ nguyên

Cách rà: tìm theo các từ khóa `tham khảo`, `lí thuyết`, `lý thuyết`, `kết quả chuẩn`, `≈`, `so với`, `lệch`, biến ẩn `hid_` trong mọi tệp `b_*.js` của Vật lí, Hóa học, Sinh học.

- **Kết quả tính từ chính số liệu học sinh đã ghi**: đường thẳng khớp nhất U = E − r·I, R theo định luật Ohm, g từ đồ thị h – t², độ cứng k, nhiệt dung riêng từ hai lần ghi, hằng số Planck, chu kì bán rã, chiết suất từ độ dốc, khối lượng riêng ρ = m/V.
  - Các số này không lộ đáp án vì đi ra từ số đo của học sinh.
  - Giai đoạn 3 sẽ chuyển dần sang để học sinh tự thêm cột tính.
- **Kết quả so với yêu cầu đề bài** (pha chế dung dịch: lệch không quá 3 % so với nồng độ cần pha): yêu cầu đã có sẵn trong đề nên không phải đáp án.
- **Mục đã chuyển sang Mô phỏng** (ví dụ độ lệch chùm êlectron trong tụ): Mô phỏng được phép hiện quan hệ lí thuyết.
- **Thông tin hình học phân tử** (góc liên kết ≈ 120°): là kiến thức cần quan sát của bài VSEPR, nay thuộc Mô phỏng.

## Các mục khác của giai đoạn 2

- **2.5. Chuẩn độ theo chương trình Hóa học 11.**
  - Bài chính là “Chuẩn độ dung dịch NaOH bằng dung dịch HCl”: NaOH chưa biết nồng độ, phenolphtalein trong bình tam giác, HCl 0,1 M trên buret.
  - Bài cũ đổi tên thành “Chuẩn độ dung dịch HCl bằng NaOH (mở rộng)”.
- **2.6. YCCĐ định luật Boyle, Charles chép theo câu chữ của chương trình Vật lí 12**, gồm cả động từ “khảo sát” / “minh hoạ”.
  - Câu chữ chép theo bản chương trình Claude đang biết. **Chưa đối chiếu với tệp PDF**, vì tệp chưa có trong kho mã.
- **2.7. Thanh 3 bước.**
  - Bước 3 “Kết luận” đến khi bấm Kết thúc và xem đáp án, hoặc khi khung kết quả có kết luận Đạt / Chưa đạt. Mọi bài Vật lí, Hóa học, Sinh học đều tới được bước 3.
  - Đã sửa thêm một lỗi cũ: `steps.js` đọc `window.BENCH`, nhưng `BENCH` khai báo bằng `const` nên không có trên `window`. Vì vậy bàn có thiết bị mà chưa mở bài vẫn bị xem là bước 1.
  - Lõi trạng thái `LabCore` tách riêng ở phiên bản 109 (`labcore/lab_core.js`).
- **2.8. Hóa học: chọn lượng mỗi lần thả** (1 giọt 0,05 mL, lượng chuẩn ×1, ×5 – trong các nút của dụng cụ chứa). Nhật kí ghi “Lần n: thêm … (lượng) vào …” theo đúng thứ tự từng dụng cụ.
  - Phản ứng vẫn tính theo tổng lượng chất, chưa phụ thuộc thứ tự thêm (ví dụ NaOH vào AlCl₃ khác AlCl₃ vào NaOH). Việc này thuộc giai đoạn 3.
- **2.9. Móc luật an toàn**: `run('safety', s, {k:'drop', t, target})` gọi trước mỗi lần thả hóa chất. Môn nào trả về một câu thì câu đó vào nhật kí dạng cảnh báo. Giai đoạn 4 sẽ viết các luật.

Kiểm thử: `tests/t_gd2.js`.
