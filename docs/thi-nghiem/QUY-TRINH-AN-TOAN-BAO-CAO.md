# Giai đoạn 4 – Quy trình, an toàn, báo cáo (Thí nghiệm ảo)

Phiên bản 84 làm xong giai đoạn 4 của “Kế hoạch tách hai phân hệ Thí nghiệm ảo và Mô phỏng”. Giai đoạn này không dùng máy chủ: mọi thứ lưu trong trạng thái bàn trên trình duyệt (`localStorage`, tiền tố `phs.`). Báo cáo được chụp vào NoteMath hoặc tải về bằng khả năng `downloads` có sẵn.

## 1. Thanh Quy trình (mục 4.1)

- Thanh **Quy trình** nằm ngay dưới bàn thí nghiệm. Nó chỉ hiện ở Thí nghiệm ảo, không hiện ở STEM và Mô phỏng.
- Có hai chế độ:
  - **Làm theo hướng dẫn**: hiện các bước chuẩn của bài. Bước đã xong có dấu ✓, bước làm sai thứ tự có dấu !, bước đang làm được tô viền.
  - **Tự thiết kế phương án**: ẩn các bước; học sinh viết phương án của mình, mỗi dòng một bước. Phương án này được đưa vào báo cáo. Các bước chuẩn vẫn hiện trong bảng kiểm của báo cáo.
- Nút **Kính bảo hộ** (Chưa đeo / Đã đeo) dùng cho luật an toàn.
- **Nhật kí thao tác** (`s.x['jr_<bàn>']`) ghi các thao tác: đặt và bỏ thiết bị, cho hóa chất, nối và tháo dây, chỉnh thông số, bấm nút thao tác, ghi số đo, đeo kính, kết thúc.
- Mỗi bài khai báo các bước bằng `LABFLOW.flow(môn, {tên bài: {steps:[{id, l, after, check}], answer}})`.
  - Lần đầu một bước xong, số thứ tự thao tác được ghi lại (`s.x['fs_<bàn>']`).
  - Nếu bước đứng trước nó (`after`) chưa xong, bước đó bị ghi là “Làm sai thứ tự”.
  - Trạng thái bài dựng sẵn không tính: bước chỉ được xét từ thao tác đầu tiên của học sinh.
- Sai thứ tự có **hệ quả trong số liệu**. Ở bài chuẩn độ NaOH bằng HCl:
  - chưa tráng buret bằng dung dịch chuẩn thì dung dịch HCl loãng đi khoảng 3 %;
  - chưa đuổi bọt khí thì 0,3 mL bọt khí bị tính vào số chỉ buret.

  Cả hai làm nồng độ NaOH tính ra lớn hơn thật (`titState` trong `hoa/b_chem2.js`).

## 2. Luật an toàn có hậu quả (mục 4.2)

Luật chạy trước khi thao tác có hiệu lực (`LABFLOW.pre`). Khi học sinh vi phạm, bàn hiện một chuông sự cố màu đỏ gồm việc vừa xảy ra và một câu giải thích, đồng thời ghi vi phạm vào bảng kiểm (`s.x['vi_<bàn>']`).

| Luật | Môn | Hậu quả |
|---|---|---|
| Rót nước vào axit đặc | Hóa | Dung dịch bắn ra, mất một nửa; nước không được thêm |
| Thả natri vào ống nghiệm có nước | Hóa | Hỗn hợp phụt ra, mất 70 % |
| Lấy hóa chất nguy hiểm khi chưa đeo kính bảo hộ (axit, kiềm, Na, AgNO₃, KMnO₄, CaO; tráng / nạp buret) | Hóa | Một giọt bắn lên mặt; ghi vi phạm |
| Đun ống nghiệm đậy kín (thông số mới “Đậy nút cao su”) | Hóa | Ống nghiệm vỡ, mất hết chất; ống đã vỡ không nhận hóa chất |
| Đun ống nghiệm hướng miệng ống về phía người (thông số mới “Hướng miệng ống nghiệm”) | Hóa | Chất lỏng phụt ra, mất một nửa |
| Chạm, kéo, nối hay tháo dây dẫn, linh kiện khi mạch đang có điện (bàn Mạch một chiều, Xoay chiều) | Vật lý | Ghi vi phạm, nhắc ngắt công tắc |

Mỗi luật chỉ ghi một lần trong một bài. Luật đun nóng ghi một lần cho mỗi ống nghiệm.

## 3. Bài “Phòng thực hành ảo” (mục 4.3)

Bàn mới **Phòng thực hành, dụng cụ đo** thuộc môn Vật lý (`ly/b_phys7.js`) có 6 bài. Mục tiêu và yêu cầu cần đạt theo CT KHTN 6. Câu chữ yêu cầu cần đạt chép theo chương trình nhưng chưa đối chiếu số trang trên bản PDF.

| Bài | Nội dung |
|---|---|
| Kí hiệu cảnh báo và quy định an toàn trong phòng thực hành | 8 kí hiệu (dễ cháy, độc, ăn mòn, dễ nổ, nguy hiểm về điện, chất độc sinh học, cấm lửa, phải đeo kính bảo hộ) và 8 câu nội quy Đúng / Sai |
| Đo chiều dài bằng thước | Thước kẻ 20 cm, thước kẻ 30 cm, thước dây 150 cm. Thao tác sai: đầu vật đặt ở vạch 1 cm, mắt nhìn nghiêng |
| Đo khối lượng bằng cân | Cân điện tử 200 g, 2 kg; cân đồng hồ 5 kg. Thao tác sai: chưa chỉnh số 0, đặt vật lệch mép đĩa |
| Đo thời gian bằng đồng hồ bấm giây | Con lắc đơn có chiều dài ẩn. Học sinh tự bấm Bắt đầu / Dừng theo thời gian mô phỏng; đo 1, 10 hay 20 dao động |
| Đo nhiệt độ bằng nhiệt kế | Nhiệt kế rượu, nhiệt kế y tế, nhiệt kế điện tử. Cột chất lỏng dâng dần; nhấc nhiệt kế ra khi đọc hay để chạm đáy cốc làm số chỉ sai. Nhiệt kế y tế cho vào nước nóng thì hỏng |
| Đo lực bằng lực kế lò xo | Lực kế 1 N, 5 N. Thao tác sai: chưa chỉnh kim về 0, cầm nghiêng. Kéo quá 1,5 lần GHĐ thì lò xo hỏng |

Các bài đo đều có 5 bước:

1. Ước lượng.
2. Chọn dụng cụ có GHĐ đủ lớn và ĐCNN nhỏ nhất.
3. Thao tác đúng.
4. Đo, ghi ít nhất 3 lần.
5. Nhập kết quả.

## 4. Ẩn số và tự chấm (mục 4.4)

- Giá trị thật của vật đo và nồng độ dung dịch cần chuẩn độ là **ẩn số theo mã máy**: `MEAS.rng`, mã máy lưu ở `store 'lab.device'`. Nồng độ trước đây lấy bằng `Math.random()`.
- Trước khi kết thúc, ẩn số không xuất hiện trong khung kết quả, thanh Quy trình hay `localStorage`.
- Học sinh nhập kết quả vào ô **Kết quả của bạn**. Sau khi bấm **Kết thúc và xem đáp án**, kết quả được so với ẩn số theo dung sai:
  - bài đo: 1,6 ĐCNN;
  - chuẩn độ: 2 %;
  - rơi tự do: 3 %;
  - khối lượng riêng: 5 %.
- Kết quả tự chấm ghi Đạt / Chưa đạt, % lệch và dung sai.

## 5. Báo cáo thí nghiệm (mục 4.5)

- Nút **Báo cáo** trên thanh tiêu đề bàn mở hộp báo cáo gồm 11 mục:
  1. Mục đích (lấy từ mục tiêu của bài)
  2. Cơ sở lí thuyết
  3. Dụng cụ (lấy từ bàn)
  4. Sơ đồ bố trí (chụp từ bàn)
  5. Các bước (phương án tự thiết kế và nhật kí thao tác)
  6. Bảng số liệu (sổ thí nghiệm)
  7. Đồ thị
  8. Xử lí số liệu
  9. Kết luận (kèm kết quả tự chấm)
  10. Nhận xét theo cấp học: KHTN 6 – thao tác đo; KHTN 7–9 – các lần đo; THPT – sai số; Hóa, Sinh – độ lặp lại. Mục này kèm nguồn sai số hệ thống ẩn sau khi kết thúc.
  11. Bảng kiểm quy trình: ghi nhận của bàn và ô học sinh tự đánh dấu.
- Xuất bằng hai cách: **Chụp vào NoteMath** (ảnh của cả báo cáo) và **Tải báo cáo (.html)** (mở bằng trình duyệt, in ra PDF được).
- Phần học sinh viết lưu trong bài (`s.x['rp_<bàn>']`). Tên học sinh và lớp lưu ở `store 'lab.student'`, `'lab.class'`.
- Hộp báo cáo nhắc: “Bài lưu trên trình duyệt này. Xóa dữ liệu trình duyệt sẽ mất bài; hãy tải báo cáo về hoặc chụp vào NoteMath.”

## 6. Kịch bản thí nghiệm của giáo viên – CĐ Hóa 10.3 (mục 4.6)

Nút **Kịch bản** chỉ hiện ở môn Hóa học. Căn cứ: CT Hóa học, tr. 20.

- **Giáo viên** điền:
  - tên kịch bản, bàn, bài làm sẵn;
  - dụng cụ và hóa chất được phép (kể cả dụng cụ thừa; không chọn thì được dùng tất cả);
  - ẩn số (bàn Chuẩn độ: nồng độ dung dịch cần chuẩn độ; để trống thì mỗi máy một ẩn số);
  - bắt buộc đeo kính bảo hộ;
  - các bước;
  - câu hỏi chặn mốc (sau bước n, câu hỏi, các lựa chọn, lựa chọn đúng);
  - bảng kiểm thêm;
  - đáp án tự chấm (giá trị cố định hoặc lấy ẩn số, dung sai %).
- Kịch bản lưu ở `store 'tn.kb'`, tối đa 20 kịch bản. Giáo viên **tải tệp .json** để gửi cho học sinh.
- **Học sinh** bấm **Mở kịch bản từ tệp**. Bàn được lắp theo kịch bản, danh mục chỉ còn dụng cụ được phép, các bước hiện ở thanh Quy trình. Học sinh tự đánh dấu từng bước; đánh dấu bỏ qua bước thì bị ghi “Làm sai thứ tự”.
- Khi tới mốc, câu hỏi chặn mốc khóa bàn. Học sinh phải trả lời đúng mới làm tiếp được.

## 7. Chế độ trình diễn (mục 4.7) – đã bỏ

**Đã bỏ ở phiên bản 122 (10/12/2026, giáo viên yêu cầu).** Đoạn dưới mô tả cách làm cũ.

Nút **Trình diễn** ẩn thanh phân hệ, thư viện, khung Thuộc tính, mục tiêu. Bàn và khung kết quả hiện to, chữ khung kết quả 19 px. Bấm Esc hoặc Thoát trình diễn để trở lại.

## 8. Mã nguồn và kiểm thử

- `thinghiem/flow.js` (`window.LABFLOW`): nhật kí, bước, luật an toàn, câu hỏi chặn mốc, tự chấm, thanh Quy trình, trình diễn.
- `thinghiem/report.js` (`window.LABREPORT`): báo cáo.
- `thinghiem/scenario.js` (`window.LABSCEN`): kịch bản.
- `hoa/an_toan.js`: luật Hóa, nút tráng / nạp buret, quy trình chuẩn độ.
- `ly/an_toan.js`: luật điện, quy trình rơi tự do, khối lượng riêng.
- `ly/b_phys7.js`: bàn Phòng thực hành (`window.PTN`).
- Móc trong `builder.js`: `FL` ghi nhật kí, `PRE` chạy luật an toàn; `locked()` tính cả câu hỏi chặn mốc; danh mục lọc theo kịch bản; `s.x['tpl_<bàn>']` giữ tên bài mẫu khi bài được lưu với tên khác.

Kiểm thử: `tests/t_gd4.js` (45). Nghiệm thu theo kế hoạch:

1. Mở kịch bản chuẩn độ từ tệp.
2. Cố ý bỏ bước “Tráng buret”.
3. Câu hỏi chặn mốc khóa bàn.
4. Kết thúc; tự chấm “Chưa đạt” vì số liệu lệch.
5. Báo cáo đánh dấu “Sai thứ tự” đúng bước đó.
6. Chụp vào NoteMath và tải .html được.
7. Tải lại trang vẫn giữ bài.
8. Không có lời gọi `db`.

## 9. Chưa làm

- **Luật an toàn cho Sinh học** (kính hiển vi, mẫu sinh vật): chưa có.
- **Bước chuẩn**: mới có ở bài chuẩn độ NaOH bằng HCl, rơi tự do, khối lượng riêng, 6 bài Phòng thực hành. Các bài khác chỉ có nhật kí, vi phạm an toàn, báo cáo.
- **Giai đoạn mở rộng** (mục 13 của kế hoạch, chờ duyệt): nộp bài qua `submissions`, đồng bộ bài lên máy chủ, giao bài có hạn nộp.
