# Lõi đo lường Thí nghiệm ảo (giai đoạn 3)

Giai đoạn 3 của kế hoạch tách hai phân hệ Thí nghiệm ảo và Mô phỏng. Làm ngày 20/11/2026, phiên bản 82.

Nguyên tắc: **không có dụng cụ thì không có số**. Mọi số học sinh thấy hoặc ghi lại phải đi qua một dụng cụ đo, có giới hạn đo, độ chia nhỏ nhất và sai số như dụng cụ thật.

## 1. Dụng cụ đo – `thinghiem/measure.js` (`window.MEAS`)

Mỗi dụng cụ được mô tả bằng các trường sau:

```js
{ range:[min,max], unit, div /* ĐCNN */, dec, display:'needle'|'scale'|'digital',
  err /* sai số dụng cụ, mặc định div/2 */, noise /* độ lệch chuẩn nhiễu, mặc định 0,3·div */,
  overrange:'pin'|'OL'|'damage', name }
```

`MEAS.read(dụng cụ, giá trị thật, {s, key, kind, o})` trả về `{v, text, over, damaged}`. Hàm làm các việc sau:

- **Làm tròn theo ĐCNN.** Ví dụ ampe kế 0,6 A đọc bước 0,02 A, buret đọc bước 0,05 mL.
- **Xử lý khi vượt giới hạn đo (GHĐ):**
  - `pin`: kim chạm đầu thang, số đọc bằng GHĐ, kèm cảnh báo.
  - `OL`: màn số hiện chữ OL.
  - `damage`: kim chạm đầu thang. Nếu vượt quá 2 lần GHĐ thì dụng cụ hỏng (`o.p.damaged`), đọc “Hỏng” cho tới khi bấm **Thay cầu chì đồng hồ**.
- **Nhiễu ngẫu nhiên ở mỗi lần đọc:**
  - Seed lấy từ mã máy cục bộ (`store 'lab.device'`, sinh một lần), tên bài, khóa dụng cụ và số thứ tự lần đọc (`s.x['rn_<bàn>']`).
  - Hai lần đo cùng điều kiện cho số khác nhau. Mở lại bài từ đầu rồi đo theo cùng các bước thì ra đúng chuỗi số cũ.
  - Khóa dụng cụ phải ổn định (loại dụng cụ + thứ tự trên bàn), không dùng id ngẫu nhiên.
- **Nguồn sai số hệ thống ẩn:**
  - Mỗi bài có 0 hoặc 1 nguồn. Khoảng 40 % số bài không có, tính theo mã máy và tên bài.
  - Nếu có, dụng cụ được đọc đầu tiên bị lệch vạch số 0 đúng 1 ĐCNN.
  - Sau khi bấm Kết thúc và xem đáp án, sổ thí nghiệm nêu nguồn này (`MEAS.sysInfo`).
- **Chế độ Làm quen dụng cụ** (ô chọn trong sổ, lưu ở `s.x['quiet_<bàn>']`): tắt nhiễu, vẫn làm tròn theo ĐCNN và giữ GHĐ.

`MEAS.level(môn, tên bài)` chọn mức trình bày theo lớp ghi trong mục yêu cầu cần đạt:

| Mức | Khi nào | Sổ thí nghiệm |
|---|---|---|
| `k6` | KHTN 6 | Chỉ đọc đúng số chỉ, không có dòng tổng hợp (chương trình ghi “không yêu cầu tìm sai số”) |
| `k79` | KHTN 7–9 | Đo lặp, dòng **Trung bình** |
| `thpt` | Vật lí 10–12 | Dòng **Trung bình** và **Δ** (sai số ngẫu nhiên trung bình + sai số dụng cụ), nhắc viết x̄ ± Δ |
| `lap` | Hóa học, Sinh học | Dòng **Độ lặp lại (lớn nhất − nhỏ nhất)** và Trung bình, không dùng chữ “sai số” |

## 2. Sổ thí nghiệm – `thinghiem/notebook.js` (`window.NOTEBOOK`)

- **Bảng:** có cột **Lần đo** và các cột đo do dụng cụ ghi.
- **Cột tính:** học sinh tự gõ tên cột và công thức theo tên các cột khác, ví dụ `R` = `U/I*1000`, `rho` = `m/(V2-V1)`.
  - Bộ tính an toàn, không dùng `eval`. Hiểu số có dấu phẩy, `+ − * / ^`, phép nhân ngầm, ngoặc, `sqrt ln log exp abs sin cos tan`, `pi`.
  - Gõ tên chưa có trong bảng thì báo lỗi.
- **Hệ thống không tính sẵn cột kết luận:** đã bỏ cột R = U/I, “C cần tìm”, nồng độ trung bình, ρ tính sẵn.
- **Dòng tổng hợp:** theo mức ở mục 1, chỉ có ở bài đo lặp.
  - Bài đo mỗi lần một điều kiện (đường đặc trưng, đồ thị) đặt `repeat:false` nên không có dòng trung bình.
- **Đồ thị:** đồng bộ với bảng. Học sinh tự chọn trục ngang, trục đứng (cả cột tính) và vùng khớp đường thẳng (từ lần … đến lần …). Kết quả khớp ghi y = a + b·x và r.
- **Các nút khác:** Xóa lần đo cuối, Xóa bảng (bấm hai lần), **Sao chép bảng** (chữ cách nhau bằng tab, dán được vào Excel, Word, NoteMath).
  - Sau khi kết thúc bài, nút Sao chép bảng và ô chọn trục vẫn dùng được (vùng `data-keep`).
- **Giả lập máy tính, ToánPad** (phiên bản 111, `docs/lien-ket/SPEC.md` F8): sổ thí nghiệm có nút “Mở trong ToánPad” (cờ `thinghiem_toanpad`) và “Xử lí trên máy tính CASIO” (cờ `thinghiem_casio`) khi có ít nhất 2 lần đo, trừ mức KHTN 6. Chỉ gửi số đo học sinh đã ghi theo trục đang chọn, không có đường lí thuyết.
- **Dữ liệu:** `s.x['nb_<khóa>'] = {rows, calc, ax, fit}`, lưu cùng trạng thái bàn.

## 3. Các bài đã áp dụng (đợt 1)

| Bài | Dụng cụ | Thay đổi |
|---|---|---|
| Bàn **Mạch một chiều** (8 bài) | Ampe kế: thang 6 mA / 60 mA / 0,6 A / 3 A. Vôn kế: 3 V / 15 V. Có kim trên mặt đồng hồ | Bảng “Số liệu mạch điện” chỉ còn số chỉ của ampe kế, vôn kế (thang đo, số chỉ), không còn U, I, P của mọi thiết bị. Cảnh báo kim chạm đầu thang, đứt cầu chì đồng hồ. Thang mặc định của từng bài là thang nhỏ nhất vẫn lớn hơn giá trị cần đo. Ghi số đo vào sổ (U, I), học sinh tự thêm cột R |
| **Chuẩn độ NaOH bằng HCl** (và các bài chuẩn độ khác) | Buret 0,05 mL, máy đo pH 0,01 | Điểm cuối ghi số chỉ buret vào sổ. Điểm trên đồ thị là số chỉ máy đo pH. Bỏ cột “C cần tìm” và nồng độ trung bình tính sẵn. Đáp án sau khi kết thúc tính từ thể tích trung bình đã ghi |
| **Pha chế dung dịch theo nồng độ** | Cân 0,01 g, ống đong 0,1 mL | Lượng thật lấy được lệch nhẹ so với lượng định lấy. Màn cân hiện số chỉ của dụng cụ |
| **Đo khối lượng riêng bằng cân và bình chia độ** | Cân 0,1 g, bình chia độ 1 mL | Mỗi lần đo ghi m, V₁, V₂ vào sổ. Bỏ ρ tính sẵn. Bảng tra hiện sau khi kết thúc |

## 4. Các bài đã áp dụng (đợt 2, phiên bản 83)

Dụng cụ chuẩn dùng chung: `MEAS.LIB` và `MEAS.r(s, loại, giá trị thật, khóa, ghi đè)` (đồng hồ đo thời gian 0,001 s, cảm biến vận tốc 0,001 m/s, thước milimét 0,1 cm, thước mét 0,001 m, nhiệt kế 0,1 °C, jun kế 1 J, cân 0,1 g / 0,01 g, áp kế 0,5 kPa, xi lanh 0,5 cm³, thước đo góc 1°, lực kế 0,05 N, lực kế điện tử 0,1 mN, ampe kế 0,1 A, milivôn kế 0,1 mV, cảm biến áp suất 0,01 kPa). Số chỉ giữ đủ chữ số theo ĐCNN (“0,50 A”, “103,30 kPa”). Bỏ nhiễu `Math.random` cũ (`rnd`, `jit`): nhiễu đo chỉ còn của `MEAS`, nên mở lại bài ra đúng chuỗi số. Cột tính có thêm `sind`, `cosd`, `tand` (theo độ).

| Bài | Dụng cụ, sổ | Đáp án chỉ hiện sau khi kết thúc |
|---|---|---|
| Đo tốc độ, gia tốc bằng cổng quang điện; Định luật II Newton | Δt₁, Δt₂, t₁₂ trên đồng hồ đo thời gian; sổ `co_g` (m xe, m treo, Δt₁, Δt₂, t₁₂). Học sinh tự thêm v₁, v₂, a, F | Gia tốc lí thuyết |
| Va chạm hai xe | Vận tốc trước, sau va chạm đọc trên cảm biến chuyển động | Tổng động lượng, động năng trước – sau |
| Đo gia tốc rơi tự do | h₂ (thước mét), t₁, t₂; sổ `co_fr` (h, t) | — (bỏ bảng và đường khớp g tính sẵn) |
| Định luật Hooke | Khối lượng treo, Δl trên thước milimét; sổ `co_hk` | — (bỏ k tính sẵn) |
| Con lắc lò xo, dao động cưỡng bức | Đồ thị li độ của cảm biến | Động năng, thế năng; vạch tần số riêng f₀ |
| Tốc độ truyền âm (ống cộng hưởng) | Vị trí pít-tông trên thước; sổ `tl_song` | Giá trị tham khảo theo nhiệt độ |
| Nhiệt dung riêng nước, nóng chảy, hóa hơi; nhiệt dung riêng kim loại | Nhiệt kế, jun kế, đồng hồ, cân; sổ `cal_nhiet` (t, T, Q, m) | Giá trị tham khảo c<sub>kl</sub>; bỏ “Từ hai lần ghi cuối” |
| Boyle, Charles | Xi lanh, áp kế, nhiệt kế (°C); sổ `gas_nhiet` (V, p, t) | — (bỏ đồ thị tính sẵn) |
| Đo cảm ứng từ bằng cân dòng điện | Ampe kế, lực kế điện tử; sổ `bl_truong` (I, L, θ, F) | B của nam châm |
| Cảm ứng điện từ | Milivôn kế | Từ thông Φ |
| Hiện tượng quang điện, hằng số Planck | Vôn kế 0,01 V, micrôampe kế 0,001 µA; sổ `pc_hn` (λ, U_AK, I). Học sinh tự tìm U hãm (I = 0); đặc tuyến vẽ từ các lần đo | ε, A, λ₀, U hãm lí thuyết; kết luận có / không có hiện tượng quang điện |
| Chu kì bán rã | Số xung của máy đếm | T½ làm khớp |
| Phản xạ, khúc xạ, phản xạ toàn phần, lăng kính | Góc trên thước đo góc 1°; sổ `nb_tia` (i, r) | Chiết suất, góc giới hạn |
| Tĩnh học: đòn bẩy, hợp lực song song, mặt phẳng nghiêng | Lực kế 0,05 N (cả số trên hình); sổ `in_tinh` (α, m, F) | Cột momen, tổng momen, hợp lực; P₁, P₂ |
| Lực đẩy Archimedes | Lực kế khi ở ngoài không khí và khi chìm, V chìm; sổ `ar_luu` (ρ lỏng, V, P, F) | F_A, khối lượng riêng của vật |
| Áp suất chất lỏng | Cảm biến áp suất 0,01 kPa (số trên hình khớp); sổ `pr_luu` (ρ lỏng, h, p) | Δp = ρgh |
| Đo tần số âm bằng dao động kí | Số ô một chu kì đọc tới 0,2 ô; sổ `os_am` (n, ms/ô) | T, f |
| Bàn Xoay chiều | Chỉ số chỉ ampe kế, vôn kế (như mạch một chiều) | Tổng trở, cos φ, f₀; U₁, U₂ của máy biến áp |
| Bàn Thấu kính | Vị trí màn khi ảnh rõ nét, chiều cao ảnh trên thước; sổ `th_quang` (d, d′) | d′, k, vị trí ảnh rõ nét |
| Tụ điện (mạch một chiều) | Vôn kế | Q, W |

Kiểm thử: `tests/t_gd3b.js` (40).

## 5. Còn lại cho các đợt sau

- **Hình vẽ tia sáng của bàn Thấu kính** vẫn vẽ ảnh và đường truyền tia (là phần minh họa của bài vẽ ảnh); muốn bài đo tiêu cự “không có đáp án” thì cần chế độ ẩn ảnh trên hình.
- **Dụng cụ đo KHTN 6** (thước, nhiệt kế, đồng hồ bấm giây, lực kế): chưa có bàn riêng. Đề xuất: một bàn “Dụng cụ đo” với chế độ Làm quen dụng cụ, chờ giáo viên duyệt.
- **Cân dòng điện**: khung Thuộc tính vẫn cho xem B của nam châm (ghi ở giai đoạn 5).
- Một số màn số vẽ trên hình (nhiệt kế, jun kế của nhiệt lượng kế) vẫn hiện giá trị thật; khung kết quả là số chỉ chuẩn.
- **Mục 3.5** (bàn giao sang fx-580VN X) làm ở phiên bản 111: học sinh tự nhập, trang kiểm tra lại qua cổng của BITEX (`docs/lien-ket/SPEC.md`).
