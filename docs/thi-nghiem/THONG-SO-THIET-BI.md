# Thông số thiết bị đối chiếu với danh mục thiết bị dạy học tối thiểu (giai đoạn 5, mục 5.6)

Đối chiếu ngày 21/11/2026 với hai văn bản giáo viên gửi, bổ sung ngày 22/11/2026 với văn bản sửa đổi:

- **TT38** – Thông tư 38/2021/TT-BGDĐT, Danh mục thiết bị dạy học tối thiểu cấp THCS, môn Khoa học tự nhiên. Số mục dưới đây là số thứ tự trong phần I “Thiết bị dùng chung” hoặc phần III “Thiết bị, dụng cụ, hóa chất theo chủ đề”.
- **TT39** – Thông tư 39/2021/TT-BGDĐT, Danh mục thiết bị dạy học tối thiểu cấp THPT, môn Vật lí và môn Hóa học.

- **TT26** – Thông tư 26/2023/TT-BGDĐT (28/12/2023, hiệu lực 12/02/2024) sửa đổi, bổ sung TT38, TT39. Đã đối chiếu ngày 22/11/2026. Phần liên quan: KHTN (Phụ lục V) – kính lúp, bộ thanh nam châm, bình chia độ (giữ 250 mL, ĐCNN 2 mL), chậu thủy tinh, bộ thí nghiệm độ giãn lò xo (lò xo xoắn tối đa 5 N, 4 quả 50 g, thước ĐCNN 1 mm); Vật lí THPT (Phụ lục XI) – bổ sung thiết bị dùng chung mục 13 – 16: cảm biến âm thanh, loa, **cảm biến dòng điện ±1 A, độ phân giải 1 mA**, **cảm biến điện thế ±6 V, độ phân giải 0,01 V**; các bộ thí nghiệm 2, 8, 9, 10, 12, 14, 24 dẫn sang các thiết bị dùng chung này (đồng hồ đo thời gian giữ hai thang 9,999 s / 99,99 s, ĐCNN 0,001 s; thêm vật rơi hình trụ Φ10 mm dài 20 mm); Hóa học THPT (Phụ lục XII) – miếng kính mỏng (3 × 100 × 100) mm, bộ dụng cụ phân tích thể tích: buret 25 mL độ chia 0,05 mL (giữ), **pipet thẳng 10 mL, dài 360 mm, độ chia 0,1 mL** (TT39 ghi 0,01 mL).

Cột “Nguồn” cho biết số trên thiết bị lấy từ đâu (`spec_source`):

- **TT** – lấy đúng theo danh mục;
- **TT, có suy luận** – danh mục chỉ ghi một phần, phần còn lại suy ra (ghi rõ trong cột Ghi chú);
- **điển hình** – danh mục không ghi; giữ giá trị thường gặp ở phòng thực hành.

## 1. Vật lí, KHTN (phần Vật lí)

| Bàn | Thiết bị | Theo danh mục | Trên thiết bị (từ phiên bản 86) | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| Mạch một chiều | Ampe kế một chiều | TT38 I.22: thang 1 A (nội trở 0,17 Ω/V) và 3 A (0,05 Ω/V); ĐCNN 0,1 A; cấp chính xác 2,5. Cảm biến dòng điện ±1 A, độ phân giải 1 mA: TT38 I.15, TT39 Vật lí I.15 (bổ sung bởi TT26) | Thang 1 A **hiện số, độ phân giải 1 mA**; thang 3 A kim, ĐCNN 0,1 A; thêm 60 mA, 6 mA | TT, giáo viên chọn (22/11/2026) | Giáo viên chọn thang 1 A độ phân giải 1 mA. Mặt kim không chia được 1 mA trên thang 1 A (1000 vạch) nên thang này hiện số như cảm biến dòng điện; không có ô Cận cảnh thị sai. Thang mA theo đồng hồ đo điện đa năng (TT38 I.7, TT39 I.6). Bài đã lưu với thang 0,6 A mở ra thang 1 A |
| Mạch một chiều | Vôn kế một chiều | TT38 I.23: thang 6 V và 12 V; nội trở > 1000 Ω/V; ĐCNN 0,1 V; cấp chính xác 2,5 | Thang 6 V, 12 V; ĐCNN 0,1 V | TT | Thang cũ 3 V / 15 V bỏ; bài đã lưu mở ra thang gần nhất |
| Mạch một chiều | Nguồn điện | TT38 I.1, TT39 Vật lí I.1 (biến áp nguồn): một chiều điều chỉnh 0 – 24 V (3 A); xoay chiều 3, 6, 9, 12, 15, 24 V (5 A) | Một chiều 0 – 24 V, bước 0,5 V | TT | Trước đây 0 – 12 V |
| Mạch một chiều | Biến trở con chạy | TT38 I.21: loại 20 W – 2 A, dây Φ0,5 mm quấn lõi tròn dài 20 – 25 cm; TT39 Vật lí 14: biến trở 100 Ω | Hình vẽ theo TT38; giá trị lớn nhất chọn 20 / 50 / 100 / 500 Ω | TT (hình), điển hình (giá trị) | TT38 không ghi điện trở lớn nhất |
| Mạch một chiều | Đồng hồ đo điện đa năng | TT38 I.7, TT39 Vật lí I.6: hiện 4 chữ số; một chiều đến 10 A, thang µA, mA, A; điện áp đến 600 V | `T.multimeter` (ly/dong_ho.js, phiên bản 90): màn 4 chữ số có dấu; núm xoay V⎓ 600 mV (0,1 mV), 6 V (0,001 V), 60 V (0,01 V), 600 V (0,1 V); A⎓ 600 µA (0,1 µA), 60 mA (0,01 mA), 600 mA (0,1 mA), 10 A (0,01 A); lỗ A, VΩ, COM; vượt thang báo OL, đo dòng quá 2 lần thang đứt cầu chì | TT (thang theo dòng đồng hồ phổ biến 6 000 số đếm) | Xong |
| Mạch một chiều (THPT) | Cảm biến dòng điện, điện thế | TT26 (sửa TT39 Vật lí I.15, I.16): ±1 A (phân giải 1 mA); ±6 V (0,01 V). TT38 I.14, I.15: ±12 V (0,01 V); ±1 A (1 mA) | `T.vsens` ±6 V (0,01 V), `T.isens` ±1 A (1 mA) (ly/dong_ho.js, phiên bản 90), vượt thang báo OL; ampe kế vẫn có thang 1 A hiện số (1 mA) | TT26 | Xong |
| Cơ học | Đồng hồ đo thời gian hiện số | TT38 I.3, TT39 Vật lí 2: hai thang 9,999 s và 99,99 s, ĐCNN 0,001 s; 5 kiểu hoạt động | Thang 9,999 s (0,001 s), tự chuyển thang 99,99 s khi quá 9,999 s | TT | |
| Cơ học | Cổng quang điện | TT38 I.12: khung nhôm, dây tín hiệu 4 lõi dài 1,5 – 2 m, phích 5 chân; dùng tia hồng ngoại | Dòng thông số theo TT38 | TT | Bỏ thông số “khe 25 mm” (TT không ghi) |
| Cơ học | Giá đỡ rơi tự do | TT39 Vật lí 2: giá nhôm thẳng đứng dài 1000 mm | Không đổi | — | |
| Nhiệt | Nhiệt kế điện tử (cảm biến nhiệt độ) | TT38 I.16, TT39 Vật lí 17: −20 °C đến 110 °C, phân giải 0,1 °C | −20 °C đến 110 °C, 0,1 °C | TT | Trước đây −10 °C |
| Nhiệt | Oát kế – jun kế | TT39 Vật lí 17: công suất ≥ 75 W, I ≥ 3 A, điện áp vào 0 – 25 V một chiều, phân giải công suất 0,01 W, thời gian 0,1 s, LCD | Dòng thông số theo TT39; điện năng 1 J | TT | |
| Nhiệt | Cân | TT38 III (cân điện tử mục 52), TT39 Vật lí 17 (cân kĩ thuật): độ chính xác 0,1 đến 0,01 g, cân tối đa 240 g | GHĐ 240 g, ĐCNN 0,1 g | TT | Trước đây 500 g. Màn cân ở bàn Nhiệt hiện khối lượng chất lỏng |
| Nhiệt | Đồng hồ bấm giây | TT38 I.17, TT39 Vật lí 17: điện tử hiện số, 10 LAP, độ chính xác 1/100 s | 0,01 s | TT | |
| Chất khí | Áp kế | TT39 Vật lí 18, 19: 0 – 250 kPa (hoặc tương đương); cảm biến áp suất 0 – 250 kPa, phân giải 0,3 kPa | 0 – 250 kPa, vạch 5 kPa, đọc tới 0,5 kPa | TT | Trước đây 0 – 400 kPa. Nén khí xuống dưới khoảng 16 cm³ thì kim chạm đầu thang |
| Chất khí | Xi lanh | TT39 Vật lí 18: vật liệu trong, thể tích ≤ 150 mL, có chia độ, pít-tông gắn trục inox có ren; Vật lí 15: Φ ≤ 40 mm, ĐCNN 2 – 5 mL | 60 cm³, vạch 1 cm³, đọc tới 0,5 cm³ | TT, giáo viên chọn (22/11/2026) | TT ghi ĐCNN 2 – 5 mL cho xi lanh dùng với cảm biến; xi lanh dùng áp kế không ghi ĐCNN; TT26 không sửa mục này. Giáo viên chọn vạch 1 cm³ |
| Chất khí | Nhiệt kế (Charles) | TT39 Vật lí 19: nhiệt kế 0 – 110 °C, ĐCNN 1 °C hoặc cảm biến −20 – 110 °C | Dùng nhiệt kế điện tử (cảm biến) | TT | |
| Tĩnh học, Chất lỏng | Lực kế | TT39 Vật lí 11: 5 N, ĐCNN 0,1 N; Vật lí 4: lực kế có đế nam châm loại 5 N. TT38 I.18: 0 – 2,5 N (0,05 N), 0 – 5 N (0,1 N), 0 – 1 N (0,02 N) | 5 N, ĐCNN 0,1 N | TT | Trước đây 0,05 N |
| Tĩnh học | Thước đo góc | TT39 Vật lí 4: Φ180 mm, ĐCNN 1°. TT38 III.20 (lớp 7): bản phẳng chia độ 0 – 180° | Thước đo góc tròn, vạch 1° | TT | |
| Cân dòng điện | Cân đòn | TT39 Vật lí 22: 0 – 300 g, ĐCNN 0,01 g; dây đồng d = 2 mm, l = 200 mm | Lực kế điện tử 50 mN, 0,1 mN (0,01 g ≈ 0,098 mN) | TT, có suy luận | Cùng độ phân giải, hiện theo đơn vị lực |
| Lực đàn hồi | Cảm biến lực | TT38 I.18, TT39 Vật lí 7: ±50 N, phân giải 0,1 N | Không đổi | — | |
| Sóng | Ống cộng hưởng | TT39 Vật lí 12: ống nhựa trong Φ40 mm, dài 1000 mm, pít-tông | Không đổi | — | |
| Lượng tử | Bộ tế bào quang điện | TT39 Vật lí 26: đồng hồ đo ĐCNN nhỏ hơn 0,1 µA; nguồn một chiều tối đa 50 V / 100 mA | Micrôampe kế 0,001 µA | TT (đạt yêu cầu) | |
| Tia sáng | Nguồn sáng (laser) | TT38 I.24: 4 đèn laser, 6 V một chiều, điểm sáng 1,2 – 1,5 mm, công tắc riêng từng đèn; đèn 12 V – 21 W | Hình vẽ, dòng thông số theo TT38 | TT | |
| Thấu kính | Thấu kính | TT38 I.27, I.28: hội tụ f = 50 mm và 100 mm; phân kì f = −100 mm; giá quang học ≥ 750 mm, ĐCNN 1 mm | Không đổi | — | Đối chiếu tiêu cự ở đợt sau |

## 2. Phòng thực hành, dụng cụ đo (KHTN 6)

| Dụng cụ | Theo danh mục | Trên thiết bị | Nguồn | Ghi chú |
|---|---|---|---|---|
| Thước | TT38 III.12: thước cuộn dây không dãn, dài tối thiểu 1500 mm; III.15, III.21: thước thẳng / thước nhựa dẹt 300 mm, ĐCNN 1 mm | Thước kẻ 20 cm, 30 cm (1 mm); thước dây 150 cm (1 cm) | TT (30 cm, 150 cm), điển hình (20 cm, ĐCNN thước dây) | |
| Cân | TT38 III.12 (cân điện tử, TBDC), mục 52: 0,1 – 0,01 g, tối đa 240 g | Cân điện tử 240 g (0,1 g); cân 2 kg (1 g), cân đồng hồ 5 kg (20 g) | TT (240 g), điển hình (2 kg, 5 kg) | Hai cân lớn dùng để chọn cân phù hợp với vật |
| Đồng hồ | TT38 I.17: đồng hồ bấm giây 1/100 s | 0,01 s; đồng hồ treo tường 1 s | TT | |
| Nhiệt kế | TT38 I.26: nhiệt kế (lỏng) 0 °C – 100 °C, ĐCNN 1 °C; mục 54: nhiệt kế y tế ĐCNN 0,1 °C; I.16: cảm biến −20 °C – 110 °C | Nhiệt kế lỏng 0 – 100 °C (1 °C), y tế 35 – 42 °C (0,1 °C), điện tử −20 – 110 °C (0,1 °C) | TT | Trước đây nhiệt kế rượu −10 – 110 °C, điện tử −50 – 150 °C |
| Lực kế | TT38 I.18: 0 – 1 N (0,02 N), 0 – 2,5 N (0,05 N), 0 – 5 N (0,1 N) | Đủ 3 loại | TT | Thêm lực kế 2,5 N |
| Bình chia độ | TT38 I.37 (TT26 viết lại, giữ thông số): giới hạn đo 250 mL, ĐCNN 2 mL | 250 mL, vạch 2 mL (bàn Khối lượng riêng) | TT | Trước đây 100 mL, 1 mL |

## 3. Hóa học

| Bàn | Thiết bị | Theo danh mục | Trên thiết bị | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| Chuẩn độ | Buret | TT39 Hóa học III.1.24 (bộ dụng cụ thí nghiệm phân tích thể tích): 2 buret 25 mL loại A, vạch 0 – 25 mL, độ chia 0,05 mL, khóa Teflon | Buret 25 mL, độ chia 0,05 mL | TT | Trước đây 50 mL. Nồng độ ẩn 0,06 – 0,16 M với 10 mL mẫu cho thể tích tương đương ≤ 16 mL, vừa một lần nạp |
| Chuẩn độ | Pipet | TT39 Hóa học III.1.24 ghi độ chia 0,01 mL; **TT26 (Phụ lục XII, mục 1.24) sửa thành pipet thẳng 10 mL loại A, dài 360 mm, độ chia 0,1 mL** | Dòng thông số bình tam giác: “Mẫu lấy bằng pipet 10 mL, độ chia 0,1 mL” | TT26 | Giáo viên ghi 0,01 mL theo TT39; TT26 là văn bản sửa đổi có hiệu lực sau nên lấy 0,1 mL. Thể tích lấy 20, 25 mL là hút 2 – 3 lần |
| Chuẩn độ | Máy đo pH | TT39 Hóa học I.8: cảm biến pH 0 – 14, phân giải 0,01 | 0,00 – 14,00, 0,01 | TT | |
| Dung dịch | Cân | TT38 mục 52, TT39 Hóa học III (cân kĩ thuật): 0,1 – 0,01 g, tối đa 240 g | 0,01 g, GHĐ 240 g | TT | |
| Dung dịch | Ống đong | TT38 mục 42, TT39 Hóa học III.1.1: ống đong hình trụ 100 mL, ĐCNN 1 mL | 100 mL, ĐCNN 1 mL | TT | Trước đây 0,1 mL. Pha loãng 1 M → 0,2 M: lấy 20 mL dung dịch gốc, sai số đọc ±0,5 mL vẫn trong mức Đạt 3 % |
| Chung | Bình tam giác, cốc, ống nghiệm, bình cầu | TT39 Hóa học III.1.2 – 1.14: bình tam giác 100 mL Φ63 mm cao 93 mm; cốc 250 mL Φ72 mm (vạch 50 mL), 100 mL Φ50 mm (vạch 10 mL); ống nghiệm Φ16 mm cao 160 mm; bình cầu 250 mL Φ84 mm cao 130 mm | Dùng khi vẽ lại ở đợt 3 (Hóa học) | TT | |

## 3b. Thiết bị STEM – Thông tư 86/2026/TT-BGDĐT (đối chiếu 23/11/2026)

TT86 (ngày 30/9/2026) Phụ lục 2 (THCS, 20 mục) và Phụ lục 3 (THPT) là **danh mục khung**: chỉ định hướng chủng loại, chức năng, tính năng; không quy định số đo, số lượng. Vì vậy dòng thông số của thiết bị STEM (`stem/thiet_bi.js`, `stem/san_pham.js`) là giá trị điển hình, trừ các tính năng TT86 có nêu:

| Thiết bị | TT86 | Trên thiết bị |
|---|---|---|
| Biến áp nguồn (PL2 mục 3) | Có chỉ thị điện áp ra; mạch tự động đóng ngắt và bảo vệ quá dòng; xoay chiều và một chiều trong giới hạn an toàn | Một chiều 0 – 12 V, màn hiện điện áp, tự ngắt bảo vệ quá dòng (bài STEM chỉ dùng một chiều) |
| Máy gia công để bàn (PL2 mục 12, PL3 mục 15) | Khoan bàn điều chỉnh tốc độ; cữ chặn, che chắn, nút dừng khẩn cấp | Máy khoan có tấm che mũi khoan, nút dừng khẩn cấp |
| Máy in 3D (PL2 mục 13, PL3 mục 16) | Đùn nhựa nhiệt dẻo; che chắn bộ phận sinh nhiệt | Buồng che có mặt kính, nút dừng |
| Máy cắt, khắc laser (PL2 mục 14, PL3 mục 17) | Buồng kín, khóa liên động, nút dừng khẩn cấp, hút lọc khói; không gia công PVC | Nắp kín, đèn khóa liên động, nút dừng, nhãn “Không gia công PVC” |
| Máy CNC (PL3 mục 18) | Buồng che kín, khóa liên động, nút dừng khẩn cấp, hút bụi | Cửa che có mặt kính, nút dừng |
| Vật tư, vật liệu chế tạo (PL2 mục 16) | Xốp kĩ thuật, gỗ công nghiệp mỏng, mica mỏng, foam; vật liệu tái chế; sợi in 3D | Vân vật liệu trên vách hộp giữ nhiệt, hộp cách âm, tủ ấp; chai nhựa tái chế của bộ lọc nước; tấm mica gá chi tiết truyền động |
| Bộ chi tiết cơ cấu và truyền động (PL2 mục 15) | Bánh răng, trục, dây đai, ròng rọc…; thanh định hình, ke góc, ốc vít tạo khung theo mô-đun | Cặp bánh răng, bộ truyền đai, vít me, tời gá trên tấm mica có ốc vít |
| Bộ thu nhận dữ liệu và các cảm biến (PL2 mục 2, PL3 mục 1) | O₂, CO₂, pH, độ dẫn điện, âm thanh, nhiệt độ, hiệu điện thế, cường độ dòng điện, chuyển động | Đủ 10 cảm biến (thêm ánh sáng); thang đo là giá trị điển hình |
| Bộ học tập IoT (PL2 mục 18) | Bo mạch có kết nối không dây; cảm biến môi trường; cơ cấu chấp hành (servo, rơ-le); điện áp an toàn | Bo mạch Wi-Fi, 8 mô-đun cảm biến, 5 cơ cấu chấp hành qua rơ-le, servo |

## 4. Cách sửa thông số

- Dụng cụ chuẩn của lõi đo lường: `plat/modules/thinghiem/measure.js` (`MEAS.LIB`).
- Ampe kế, vôn kế: `PHYS.AMR`, `PHYS.VMR` trong `plat/modules/ly/b_phys.js`; thang mặc định theo bài ở cuối `ly/b_phys2.js` (`RNG`).
- Phòng thực hành: `RU`, `SC`, `WA`, `TH`, `FK` trong `ly/b_phys7.js`.
- Dòng thông số trong kho dụng cụ: `T[t].spec` trong `ly/thiet_bi_1.js`, `ly/thiet_bi_2.js`, `hoa/thiet_bi_1.js`; bản tiếng Anh trong `en.js` của môn.
