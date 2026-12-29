# Thí nghiệm STEM – phương án mới (An Yênnn duyệt 27/12/2026)

Mục tiêu An Yênnn đặt ra: giáo viên và học sinh tham khảo thí nghiệm dựng sẵn, điều chỉnh thông số để hiểu mục đích thí nghiệm, và tự lắp một thí nghiệm mới.

## Quyết định

- Bỏ Danh mục thiết bị TT86 và Dự án mẫu (cả tải KHBD Word, ba mô phỏng của dự án); mã lưu ở `plat/_luu_tru/stem_tt86_du_an/`.
- Nút **Tự lắp thí nghiệm** (không dùng “Tự thiết kế thí nghiệm mới”).
- Kho thiết bị xếp theo công dụng. Tên 14 nhóm do Claude Code đề xuất, chờ An Yênnn xem.
- Bỏ dòng Thông tư 86 và Kế hoạch bài dạy ở thẻ Trang chủ.
- Kiểm tra trước khi chạy (đợt 3): chỉ đưa ra cảnh báo, **không** có nút chỉ chỗ nối.

## Các đợt

| Đợt | Việc | Tình trạng |
|---|---|---|
| 1 | Bỏ hai mục, đổi tên nút, kho theo công dụng, sửa lỗi nặng | Đã phát hành ngày 29/12/2026 (phiên bản 142) |
| 2 | Khung Mục đích thí nghiệm (viết lại 52 câu), Thử thay đổi (153 gợi ý), So sánh hai lần thử, Về thông số ban đầu, 20 lỗi | Đã phát hành ngày 29/12/2026 (phiên bản 142). Nội dung 52 bài và các mức chấm An Yênnn đã duyệt; tiếng Anh xong ngày 29/12/2026 |
| 3 | Tự lắp: ghi tên, mục đích, điều muốn kiểm tra (bỏ qua được, lưu cùng bài); Hoàn tác, Làm lại; cảnh báo thiếu dây, nguồn, cảm biến | Đặc tả `docs/stem/SPEC-TU-LAP.md` đã duyệt và phát hành 29/12/2026, phiên bản 146. Xóa, đổi tên bài đã lưu đã có từ phiên bản 142 (L20) |

Môn – lớp, yêu cầu cần đạt và phần Mở rộng: [spec đã duyệt](SPEC-MON-LOP-MO-RONG.md), [bảng việc](ROADMAP.md).

## Mức chấm đợt 2, An Yênnn duyệt ngày 28/12/2026

- Robot dò line: đi hết một vòng, lệch vạch không quá 5 cm. Robot vật cản: tự dừng, không va chạm.
- Khẩu trang: khe hở dưới 5 µm. Mạch phân tần: tần số cắt 2 000 – 4 000 Hz. Đèn LED 9 V: 5 – 20 mA.
- Mộng ghép mica: khe hở 0 – 0,1 mm. Khe hở = 2·kerf − 4·lượng bù mỗi cạnh.
- Điều kiện tối thiểu của đề bài (`DK` trong b_stem.js): cầu 1 kg, dầm 10 kg, xe dốc 10° và 20°, tời 1 kg và 2 kg.
- Đã chốt và đã sửa: L05, L07, L08, câu “nhiệt độ sau 3 giờ”. Nguồn tự ngắt ở 6 A (L12), máy bơm đóng ngắt không quá 10 lần mỗi ngày. Xem [spec](SPEC-MON-LOP-MO-RONG.md) mục 2.

## Danh sách lỗi của đợt kiểm tra 26/12/2026

Các lỗi chưa sửa trong bảng này đã đưa vào [spec](SPEC-MON-LOP-MO-RONG.md) mục 4.6 – 4.8 (28/12/2026).

L05 đã chốt ngưỡng ngày 28/12/2026 (không quá 1 000 ppm trong 12 giờ tối). Trước đó: công thức hiện tại cho lượng CO₂ thay đổi mỗi ngày là 720/V ppm (V tính bằng L), luôn dưới ngưỡng 1 500 ppm nên thiết kế nào cũng Đạt.

| Mã | Mức | Nơi | Lỗi | Đề xuất | Tình trạng |
|---|---|---|---|---|---|
| L01 | Nặng | Bàn thiết kế | iPad cầm dọc: bàn thiết kế chỉ còn 214 × 128 px, nằm dưới cùng trang | Sửa bố cục hai cột ở khoảng 756 – 900 px: hoặc giữ hai cột “bàn / bảng kết quả” như ở 901 px, hoặc xếp một cột như ở 700 px. | Đã sửa (đợt 1) |
| L02 | Nặng | Đề tài Tủ ấp trứng | Đặt 30 °C vẫn báo “Đạt 37,2 – 37,8 °C” | So nhiệt độ đo với mốc cố định 37,5 °C, không so với nhiệt độ đang đặt. | Đã sửa (đợt 1) |
| L03 | Nặng | Đề tài Bảng kê chi phí | Tổng chi phí cộng cả thiết bị của đề tài khác và thiết bị dùng chung | Chỉ cộng thiết bị thuộc bàn đang mở; đánh dấu thiết bị dùng chung để loại khỏi bảng. | Đã sửa (đợt 1) |
| L04 | Nặng | Đề tài Bộ lọc nước | Nước còn mặn (7 840 µS/cm) vẫn được chấm “Đạt … nước sạch sinh hoạt” | Thêm điều kiện về độ mặn / độ dẫn điện vào kết luận, hoặc đổi câu thành “Đạt về độ đục và pH” kèm cảnh báo còn mặn. | Đã sửa (đợt 1) |
| L05 | Nặng | Đề tài Bình sinh thái kín | Luôn báo “Đạt” với mọi thiết kế | Chấm theo thể tích, chế độ chiếu sáng và nồng độ CO₂, O₂ cao nhất – thấp nhất trong ngày. An Yênnn chốt ngưỡng trước khi sửa. | Đã sửa (29/12/2026) |
| L06 | Nặng | IoT – luật điều khiển | Gõ ngưỡng có dấu phẩy (45,5) thì luật ngừng chạy mà không báo | Đổi dấu phẩy thành dấu chấm khi đọc ngưỡng và độ trễ; gõ không phải số thì viền đỏ và báo. | Đã sửa (đợt 1) |
| L07 | Vừa | Đề tài Hộp cách âm (THPT) | Tên bài yêu cầu giảm 30 dB nhưng thực tế phải giảm 35 dB mới đạt | Đổi mức bên ngoài thành 55 dB cho khớp 30 dB, hoặc đổi tên bài và tiêu chí thành 35 dB. | Đã sửa (29/12/2026) |
| L08 | Vừa | Đề tài Tua-bin gió (THPT) | Hệ số Cp hiển thị khác công thức ghi ngay bên dưới | Ghi Cp = P_cơ của cánh / P_gió và nêu thêm hiệu suất máy phát 60 %, hoặc tính Cp theo công suất điện và chỉnh lại ngưỡng. | Đã sửa (29/12/2026) |
| L09 | Vừa | Đề tài Pin mặt trời | Dòng sạc 107 mA vẫn “Chưa đạt … từ 100 mA” | Chấm theo dòng sạc như câu chữ, hoặc sửa câu thành “công suất từ 0,5 W”. | Đã sửa (đợt 2) |
| L10 | Vừa | IoT – chạy mô phỏng | Bấm Dừng sớm vẫn ghi “Đã chạy xong” và chấm “Đạt” | Tách trạng thái Đã dừng và Đã chạy xong; chỉ kết luận khi chạy đủ 1 hoặc 3 ngày. | Đã sửa (đợt 2) |
| L11 | Vừa | Khung kết quả | Đổi thông số sau khi chạy, kết quả cũ vẫn giữ nguyên | Khi thông số đổi: hiện nhãn “Kết quả của lần chạy trước – hãy chạy lại”, bỏ kết luận Đạt / Chưa đạt. | Đã sửa (đợt 2) |
| L12 | Vừa | Đề tài Nam châm điện | Chỉ nối một dây mạch vẫn chạy; nguồn không ngắt khi quá dòng | Kiểm tra đủ hai cực mới tính dòng; thêm mức ngắt của nguồn và ghi mức đó trên thẻ thiết bị. | Đã sửa phần đủ hai dây (đợt 2); mức ngắt quá dòng của nguồn chưa làm |
| L13 | Vừa | Đề tài Đèn báo LED | Điện trở hiện số lẻ dạng 220.00000000000003 Ω | Làm tròn giá trị dãy E12 trước khi hiện. | Đã sửa (đợt 2) |
| L14 | Vừa | Đề tài Đèn LED ngôi nhà | Trang khuyên dùng điện trở không có trong danh sách chọn | Bổ sung đủ dãy E12 vào ô chọn, hoặc chỉ khuyên giá trị có trong danh sách. | Đã sửa (đợt 2) |
| L15 | Vừa | Đề tài Khoan | Mũi khoan nhỏ không có tốc độ nào đạt | Khi tốc độ cần vượt tối đa của máy thì chấp nhận tốc độ tối đa kèm lời giải thích, hoặc giới hạn đường kính mũi nhỏ nhất theo vật liệu. | Đã sửa (đợt 2) |
| L16 | Vừa | Đề tài cơ khí | Bỏ điều kiện của đề bài vẫn được “Đạt” | Đưa điều kiện của đề bài vào câu chấm, hoặc đặt giá trị tối thiểu cho thông số đó. | Đã sửa (đợt 2) |
| L17 | Vừa | Động cơ, bộ truyền | Xe nhiều động cơ nhưng dòng điện, thời gian pin chỉ tính cho một động cơ | Nhân dòng điện và công suất với số động cơ; ghi rõ “mỗi động cơ” hoặc “cả xe”. | Đã sửa (đợt 2) |
| L18 | Vừa | Nền tảng IoT, phân tích dữ liệu | Màn hình vẽ trên bàn hiện số cố định, đồ thị không có tên trục | Vẽ màn hình theo số liệu đang chạy (chưa chạy thì để “--”); thêm tên trục. | Đã sửa (29/12/2026) |
| L19 | Vừa | Giao diện English | Sau khi chạy, phần kết quả còn tiếng Việt | Bổ sung bản dịch và mẫu câu có số cho các câu chỉ hiện sau khi chạy; thêm bước chạy đề tài vào kiểm thử tiếng Anh. | Đã sửa (29/12/2026) |
| L20 | Vừa | Bài đã lưu | Bài đã lưu không xóa, không đổi tên được; vượt 40 bài thì mất bài cũ không báo | Thêm nút xóa, đổi tên, ngày lưu; hỏi khi trùng tên; báo trước khi bỏ bài cũ. Áp dụng chung cho Thí nghiệm ảo. | Đã sửa (29/12/2026) |
| L21 | Vừa | Dự án mẫu – bảng số liệu | “Điền số liệu mẫu”, “Xóa bảng” xóa số đo của học sinh mà không hỏi | Thêm hộp xác nhận khi bảng không trống và nút Hoàn tác trong thông báo. | Không còn (đã bỏ mục) |
| L22 | Vừa | Dự án Tên lửa nước | Quỹ đạo bị cắt mất phần đỉnh | Chọn tỉ lệ vẽ theo cả tầm xa và độ cao lớn nhất; ghi thêm độ cao cực đại. | Không còn (đã bỏ mục) |
| L23 | Vừa | Bản vẽ kĩ thuật – bộ truyền đai | Dây đai vẽ cắt vào trong bánh lớn, không tiếp xúc | Sửa dấu của góc nghiêng khi tính tiếp điểm. | Đã sửa (đợt 2) |
| L24 | Vừa | Đề tài Bộ lọc nước | Trang viện dẫn quy chuẩn nước sạch đã được thay thế | Đổi tên quy chuẩn và đối chiếu lại ngưỡng độ đục, pH với văn bản gốc. Đợt kiểm tra này chưa đối chiếu được ngưỡng độ đục của bản 2024. | Đã đổi sang QCVN 01-1:2024/BYT, ngưỡng không đổi (phiên bản 145) |
| L25 | Vừa | Mục tiêu – yêu cầu cần đạt | Mục tiêu của 11 đề tài nêu việc mô phỏng chưa làm được | Chọn một trong hai cho từng đề tài: sửa câu Mục tiêu, hoặc bổ sung thông số, số đo còn thiếu. Cần An Yênnn quyết định vì nội dung này đã được duyệt trước đây. | Đã sửa (đợt 2) |
| L26 | Vừa | Đề tài Cắt laser mộng ghép | Tên bài là “bù bề rộng đường cắt” nhưng không có chỗ để bù | Thêm thông số lượng bù và kết quả khe hở của mộng; thêm “Mica đục 3 mm” vào danh sách. | Đã sửa (đợt 2) |
| L27 | Vừa | Dự án Pin trái cây | Vật liệu 4 – 6 quả chanh không đủ để đèn “sáng rõ” như mục tiêu | Đổi mục tiêu thành “đèn LED sáng thấy được” hoặc ghi số quả cần chuẩn bị theo mô phỏng. | Không còn (đã bỏ mục) |
| L28 | Nhẹ | Đề tài Lực kế 1 kg | Bảng số liệu chỉ tới 500 g | Ở cấp THPT kéo bảng tới 1 000 g, bước 200 g. | Đã sửa (đợt 2) |
| L29 | Nhẹ | Đề tài Máy quang phổ | Dùng lăng kính vẫn hiện công thức của cách tử | Chỉ hiện câu này khi chọn cách tử. | Đã sửa (đợt 2) |
| L30 | Nhẹ | Đề tài Tay gắp | Vị trí ngoài phạm vi vẫn bấm được “Di chuyển tới vật” | Khóa nút khi góc ngoài 0° – 180°; chưa kết luận Đạt. | Đã sửa (đợt 2) |
| L31 | Nhẹ | Thông số thiết bị | Đề tài THCS vẫn hiện thông số ghi “(THPT)” | Ẩn thông số THPT khi đang ở cấp THCS. | Đã sửa (đợt 2) |
| L32 | Nhẹ | Câu nhận xét | Câu “Chưa đạt: …” đọc dễ hiểu ngược | Đổi thành “Chưa đạt tiêu chí: …” kèm giá trị hiện tại, ví dụ “hiện 51,3 °C sau 3 giờ”. | Đã sửa (đợt 2) |
| L33 | Nhẹ | Thanh 4 bước | 7 đề tài không bao giờ tới bước 4 | Bổ sung tiêu chí Đạt / Chưa đạt cho 7 đề tài này, ví dụ độ lệch lớn nhất và thời gian một vòng của robot. | Đã sửa (đợt 2) |
| L34 | Nhẹ | Thu nhận dữ liệu | Bấm Bắt đầu ghi khi cảm biến chưa nối: không có đồ thị, không có lời nhắc | Hiện thông báo khi bấm ghi mà chưa có cảm biến nào được nối. | Đã sửa (đợt 2) |
| L35 | Nhẹ | Danh mục đề tài | Đổi bộ lọc khi đang cuộn: hàng thẻ đầu bị che | Cuộn về đầu danh sách mỗi khi đổi bộ lọc. | Đã sửa (29/12/2026) |
| L36 | Nhẹ | Nút Thoát | Thoát về đầu danh mục, mất chỗ đang xem và mất vị trí bàn phím | Nhớ vị trí cuộn và đặt lại tiêu điểm vào thẻ vừa mở. | Đã sửa (29/12/2026) |
| L37 | Nhẹ | Danh mục TT86 | Mở bàn từ danh mục TT86 rồi Thoát thì không về danh mục TT86 | Nhớ mục đã đi vào để Thoát quay lại đúng mục. | Không còn (đã bỏ mục) |
| L38 | Nhẹ | Danh mục TT86 | Sao chép bảng bỏ qua bộ lọc đang chọn | Chép theo bộ lọc; hoặc đổi tên nút thành “Sao chép toàn bộ (25)”. | Không còn (đã bỏ mục) |
| L39 | Nhẹ | Liên kết phân hệ | Sang ToánPad, Mô phỏng, Thí nghiệm ảo không có nút quay lại | Dùng lại nút Quay lại đang có ở Mô phỏng. | Đã sửa (29/12/2026) |
| L40 | Nhẹ | Chụp vào NoteMath | Thông báo ghi sai nguồn: “Đã chèn hình từ Thí nghiệm ảo” | Ghi tên phân hệ theo bàn đang mở. | Đã sửa (29/12/2026) |
| L41 | Nhẹ | Dự án mẫu – bảng số liệu | Ô số nhận cả chữ mà không báo | Kiểm tra khi rời ô. | Không còn (đã bỏ mục) |
| L42 | Nhẹ | Dự án mẫu | “Vật lý” và “Vật lí” dùng lẫn trên cùng dự án | Đổi trong dữ liệu gốc của dự án và tệp Word tải về. | Không còn (đã bỏ mục) |
| L43 | Nhẹ | Tìm kiếm | Gõ “tua bin” không ra “Tua-bin” | Bỏ dấu gạch nối khi so chữ. | Đã sửa (29/12/2026) |
| L44 | Nhẹ | Khung Thiết bị đang chọn | Lời hướng dẫn bị cắt bằng dấu “…” | Rút câu còn tối đa hai dòng hoặc cho xuống dòng đủ. | Đã sửa (29/12/2026) |
| L45 | Nhẹ | Điện thoại 390 px | Ba mục đầu trang bị cắt, lời hướng dẫn ghi “ở cột trái” | Đặt hàng ba mục xuống dòng riêng, rộng hết màn hình; đổi câu thành “Kéo thiết bị từ kho vào bàn”. | Đã sửa (29/12/2026) |
| L46 | Nhẹ | Hướng dẫn nhanh | Số bước nhảy 1/7 → 3/7 → 5/7 | Chỉ đếm các bước có trên màn hình. | Đã sửa (29/12/2026) |
| L47 | Nhẹ | Phiên bản trang | Trang vẫn ghi phiên bản 129 | Cập nhật số phiên bản mỗi lần phát hành. | Đã sửa (đợt 1) |
| L48 | Vừa | 4 bài robot | Kd từ 0,2 đến 1,5 cho kết quả giống hệt nhau, tốc độ gần như không ảnh hưởng độ lệch (phát hiện ở đợt 2) | Thêm thời gian đáp ứng của động cơ (`RBT` 0,15 s) và lọc thành phần vi phân (`RBD` 0,05 s); hai số do Claude Code chọn để mô hình có tính chất đúng, không lấy từ tài liệu | Đã sửa (đợt 2) |
