# Thống kê liên kết ToánPad, Giả lập máy tính

## Cập nhật phiên bản 112 (01/12/2026)

Giáo viên chọn nhóm A, C và E1, E2, E3 trong danh sách đề xuất (01/12/2026). Các nhóm B, D, E4–E14 chưa làm, chờ quyết định.

| Mô phỏng | Số mục | Có ToánPad | Có máy tính | Chưa có liên kết |
|---|---|---|---|---|
| Vật lí | 23 | 19 | 15 | 4 |
| Hóa học | 14 | 5 | 3 | 9 |
| Sinh học | 20 | 9 | 5 | 11 |
| Toán | 34 | 15 | 6 | 19 |
| **Cộng** | **91** | **48** | **29** | **43** |

**Nhóm A – có hồi quy trên máy** (`mophonghientuong/lien_ket.js`; hệ số kiểm tra bằng `tests/t_lienket.js` mục 8):

| Mục | x → y | Kiểu | Hệ số theo mô hình |
|---|---|---|---|
| Giao thoa sóng nước | f → λ | y = a + b/x | b = v |
| Chùm êlectron lệch trong tụ | U → y | y = a + bx | a = 0 |
| Chuyển động ném xiên | v₀ → R | y = a·x^b | b = 2 (h = 0) |
| Sóng âm (Vật lí 11) | f → λ | y = a + b/x | b = v |
| Chuyển hóa năng lượng | h → Wt | y = a + bx | b = mg |
| Cảm ứng điện từ (Vật lí 12) | N → e (dừng ở một thời điểm) | y = a + bx | a = 0 |
| Acid, base (chỉ mức Hóa học 11, `data.lv`) | C → pH | y = a + b·ln x | acid mạnh b = −1/ln 10 |
| Hardy – Weinberg, tự thụ phấn | n → Aa | y = a·b^x | b = 0,5 |
| Tháp sinh thái | số bậc → năng lượng bậc cao nhất | y = a·b^x | b = hiệu suất |
| Tái bản DNA (Sinh học 12) | n → số phân tử | y = a·b^x | b = 2 |
| Tăng trưởng quần thể (mô hình hàm mũ) | t → N | y = a·e^(bx) | b = r; mô hình chữ S chỉ có ToánPad |

**Nhóm C – chỉ ToánPad** (bảng hai biến, không hồi quy): Chuẩn độ axit – bazơ (V → pH), Xu hướng trong bảng tuần hoàn (Z → giá trị), Tuần Trăng (t → phần đĩa sáng), Dẫn nhiệt (t → T ở 10 cm), Đối lưu (t → T lớp dưới), Bức xạ nhiệt (t → T), Chọn lọc bướm bạch dương (n → tỉ lệ bướm đen), Morgan (n → tỉ lệ kiểu hình mới), Menđen (n → tỉ lệ kiểu hình trội).

**Thí nghiệm ảo**: Vật lí 37 / 55 bài có liên kết (thêm 3).
- Đo chu kì bán rã, Khả năng đâm xuyên của tia phóng xạ: bảng đếm của bàn (không phải sổ) có nút qua `NOTEBOOK.link`; trục N theo t → y = a·e^(bx) (T½ = ln 2 / |b|), theo d → y = a·x^b, theo bề dày tấm chắn (mới, khi mọi lần đo dùng một loại tấm chắn) → y = a·e^(bx).
- Dùng lực kế giữ thanh cân bằng: sổ mới `mo_tinh` (d, F của lực kế), hồi quy y = a + b/x (`cfg.reg` của sổ), b = tổng momen các quả nặng. Bài “Quy tắc momen lực” chỉ có sổ khi học sinh đặt thêm lực kế lên thanh.

## Phiên bản 111 (01/12/2026)

Đếm bằng cách mở từng mục trên bản dựng (Chromium). Mô phỏng: mục có nút “Xem đồ thị” / “Xử lí số liệu”. Thí nghiệm ảo: bài có sổ thí nghiệm (NOTEBOOK) ở mức khác KHTN 6 – nút hiện khi có ít nhất 2 lần đo.

## Mô phỏng (91 mục)

| Môn | Số mục | Có ToánPad | Có máy tính | Chưa có liên kết |
|---|---|---|---|---|
| Vật lí | 23 | 9 | 9 | 14 |
| Hóa học | 14 | 2 | 2 | 12 |
| Sinh học | 20 | 2 | 1 | 18 |
| Toán | 34 | 15 | 6 | 19 |
| **Cộng** | **91** | **28** | **18** | **63** |

### Vật lí – chưa có liên kết

- Giao thoa sóng nước
- Đường sức điện của hai điện tích
- Chùm êlectron lệch trong tụ điện
- Từ phổ nam châm thẳng và ống dây
- Chuyển động Brown
- Chuyển động ném xiên
- Sự chuyển thể: đun nóng nước đá đến khi sôi
- Sóng âm: độ cao, độ to và bước sóng
- Chuyển hóa động năng – thế năng, cơ năng và ma sát
- Cảm ứng điện từ: từ thông, định luật Faraday và Lenz
- Tuần Trăng, nhật thực, nguyệt thực, thủy triều
- Dẫn nhiệt: viên sáp trên thanh kim loại
- Đối lưu: vì sao đun nước từ đáy nồi
- Bức xạ nhiệt và hiệu ứng nhà kính

### Hóa học – chưa có liên kết

- Cấu hình electron 20 nguyên tố đầu
- Hình học phân tử theo VSEPR
- Tinh thể ion NaCl
- Xu hướng biến đổi trong bảng tuần hoàn
- Cân bằng 2NO₂ ⇌ N₂O₄ và thủy phân CH₃COONa
- Chuẩn độ axit – bazơ
- Cân bằng phương trình hóa học
- Định luật bảo toàn khối lượng
- Pin Galvani: thế điện cực và sức điện động
- Ăn mòn điện hóa: vì sao sắt gỉ, cách bảo vệ sắt
- Liên kết ion và liên kết cộng hóa trị
- Acid, base, thang pH và sự điện li

### Sinh học – chưa có liên kết

- Bộ NST người và đột biến số lượng
- Liên kết gen, hoán vị gen (Morgan)
- Di truyền liên kết với giới tính
- Phân tích phả hệ
- Định luật Hardy – Weinberg, tự thụ phấn
- Phép lai Menđen
- Thiết kế bể thủy sinh
- Tháp sinh thái và hiệu suất sinh thái
- Chọn lọc tự nhiên ở bướm bạch dương
- Tăng trưởng quần thể
- Lọc máu và tái hấp thu ở đơn vị thận
- Đáp ứng miễn dịch, tiêm vaccine và tiêm nhắc
- Thẩm thấu: tế bào trong môi trường ưu trương, nhược trương
- Nguyên phân
- Giảm phân
- Tái bản DNA theo nguyên tắc bán bảo toàn
- Trao đổi nước ở thực vật và khí khổng
- Phiên mã, dịch mã và đột biến gene

Sinh học – chỉ có ToánPad: Quang hợp và các yếu tố ảnh hưởng.

### Toán – chưa có liên kết

- Tổng số chấm khi gieo hai xúc xắc
- Rút hai viên bi không hoàn lại
- Gieo đồng xu và xúc xắc
- Rút một lá bài
- Vòng quay 4 màu
- Số đặc trưng và biểu đồ hộp, so sánh hai lớp
- Mẫu số liệu ghép nhóm, histogram
- Biểu đồ đoạn thẳng: nhiệt độ theo tháng
- Số liệu định tính: biểu đồ quạt tròn
- Đo chiều cao cây bằng giác kế
- Đo chiều cao tòa nhà bên kia sông
- Giải tam giác, định lí côsin và sin
- Tổng hai vectơ, tích vô hướng
- Elip, hypebol, parabol
- Phép quay, phép vị tự
- Bảy cây cầu Königsberg, vẽ một nét
- Đường đi ngắn nhất (Dijkstra)
- Xác suất thực nghiệm
- Ước lượng số π (Monte Carlo)

Toán – chỉ có ToánPad: Khối lăng trụ, chóp và hình khai triển; Hình trụ, hình nón, hình cầu; Đường tròn lượng giác và đồ thị sin; Cấp số nhân và tổng lùi vô hạn; Cát tuyến và tiếp tuyến: đạo hàm; Tổng Riemann và tích phân; Vay mua nhà trả góp; Bài toán sản xuất (quy hoạch tuyến tính); Khẩu phần ăn chi phí thấp nhất.

## Thí nghiệm ảo (131 bài mẫu)

| Môn | Số bài | Có sổ thí nghiệm | Có liên kết | Chưa có liên kết |
|---|---|---|---|---|
| Vật lí | 55 | 39 | 34 | 21 |
| Hóa học | 41 | 4 | 4 | 37 |
| Sinh học | 35 | 0 | 0 | 35 |
| **Cộng** | **131** | **43** | **38** | **93** |

Vật lí: 5 bài Phòng thực hành (KHTN 6) có sổ nhưng không có nút theo spec F8.

### Vật lí – chưa có liên kết

- Mạch RLC nối tiếp, cộng hưởng
- Máy biến áp
- Chỉnh lưu nửa chu kì
- Chỉnh lưu cả chu kì bằng cầu diode
- Va chạm hai xe, bảo toàn động lượng
- Quy tắc momen lực (đòn bẩy cân bằng)
- Dùng lực kế giữ thanh cân bằng
- Hợp lực song song (treo bằng hai lực kế)
- Tổng hợp hai lực đồng quy (bàn lực)
- Xác định trọng tâm bản mỏng
- Con lắc lò xo, dao động cưỡng bức
- Thấu kính phân kì tạo ảnh ảo
- Cảm ứng điện từ: nam châm và cuộn dây
- Khả năng đâm xuyên của tia phóng xạ
- Đo chu kì bán rã
- Kí hiệu cảnh báo và quy định an toàn trong phòng thực hành
- Đo chiều dài bằng thước
- Đo khối lượng bằng cân
- Đo thời gian bằng đồng hồ bấm giây
- Đo nhiệt độ bằng nhiệt kế
- Đo lực bằng lực kế lò xo

### Hóa học – chưa có liên kết

- Kẽm tác dụng với acid, thử khí bằng que đóm
- Nhận biết acid, base bằng chất chỉ thị
- Kết tủa Cu(OH)₂ rồi đun nóng
- Đinh sắt trong dung dịch CuSO₄
- Nhiệt phân thuốc tím (điều chế oxygen)
- Tính oxi hóa của các halogen
- Phân biệt ion F⁻, Cl⁻, Br⁻, I⁻ bằng AgNO₃
- Tính háo nước của H₂SO₄ đặc với đường
- Phức chất của Cu²⁺ với NH₃; nhận biết Fe³⁺
- Kim loại kiềm tác dụng với nước
- Nhận biết ion kim loại qua màu ngọn lửa
- Lưu huỳnh tác dụng với sắt khi đun nóng
- Xử lí nước đục bằng phèn chua
- Nước cứng và cách làm mềm nước cứng
- Tính chất của ammonia
- Ethylene, acetylene làm mất màu nước bromine và thuốc tím
- Glycerol tác dụng với Cu(OH)₂
- Phản ứng tráng bạc của aldehyde, glucose
- Phản ứng iodoform của acetone
- Điều chế ethyl acetate
- Phenol tác dụng với nước bromine và NaOH
- Xà phòng hóa chất béo
- Glucose và saccharose với Cu(OH)₂
- Protein: phản ứng biuret, đông tụ, màu với HNO₃
- Tính base của methylamine, phản ứng của aniline
- Chưng cất rượu 40°
- Chiết iodine bằng hexane
- Đo pH các dung dịch trong đời sống
- Yếu tố ảnh hưởng đến tốc độ phản ứng
- Chất xúc tác MnO₂ phân hủy H₂O₂
- Nhiệt của phản ứng trung hòa, sự hòa tan
- Pin điện hóa Zn – Cu
- Pin chanh thắp sáng đèn LED
- Điện phân dung dịch CuSO₄ và NaCl
- Ăn mòn điện hóa và bảo vệ sắt
- Pha chế dung dịch theo nồng độ
- Tính chất của vật liệu polymer

### Sinh học – chưa có liên kết

- Co nguyên sinh ở tế bào vảy hành
- Quan sát tế bào máu trong các môi trường
- Ảnh hưởng của nhiệt độ đến enzyme amylase
- Enzyme catalase trong khoai tây
- Ảnh hưởng của ánh sáng đến quang hợp
- Xác định thành phần hóa học của tế bào
- Quan sát nguyên phân ở đỉnh rễ hành
- Quan sát giảm phân, vi khuẩn sữa chua
- Tính thấm có chọn lọc của màng sinh chất
- Đếm khuẩn lạc bằng phương pháp pha loãng
- Thử tác dụng của kháng sinh
- Làm sữa chua, lên men rượu
- Đo cường độ thoát hơi nước
- Tách chiết sắc tố bằng sắc kí giấy
- Quang hợp tạo tinh bột ở lá
- Hô hấp ở hạt nảy mầm
- Thủy canh: biểu hiện thiếu khoáng
- Hướng sáng, hướng trọng lực, cây trinh nữ
- Đo huyết áp và nhịp tim
- Tính tự động của tim ếch
- Đo dung tích sống
- Đo thời gian phản xạ
- Tách chiết DNA
- Ước tính kích thước quần thể, chỉ số Shannon
- Bắt – đánh dấu – thả – bắt lại
- Vai trò của enzyme amylase trong nước bọt
- Tiêu hóa protein bằng pepsin ở dạ dày
- Tiêu hóa lipid: vai trò của lipase và muối mật
- Phân tích nước tiểu bằng que thử
- Xác định nhóm máu ABO, Rh
- Nuôi cấy mô: tỉ lệ auxin/cytokinin
- Vô trùng trong nuôi cấy mô
- Nhân bản DNA bằng PCR và điện di kiểm tra
- Ảnh hưởng của nhiệt độ gắn mồi trong PCR
- Quan sát khí khổng

