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
- **Giả lập máy tính:** cờ `PHS_FLAGS.thinghiem_casio` đang tắt, nên không có nút sang Giả lập máy tính và không có tin nhắn `bitex` (mục 3.5 của kế hoạch).
- **Dữ liệu:** `s.x['nb_<khóa>'] = {rows, calc, ax, fit}`, lưu cùng trạng thái bàn.

## 3. Các bài đã áp dụng (đợt 1)

| Bài | Dụng cụ | Thay đổi |
|---|---|---|
| Bàn **Mạch một chiều** (8 bài) | Ampe kế: thang 6 mA / 60 mA / 0,6 A / 3 A. Vôn kế: 3 V / 15 V. Có kim trên mặt đồng hồ | Bảng “Số liệu mạch điện” chỉ còn số chỉ của ampe kế, vôn kế (thang đo, số chỉ), không còn U, I, P của mọi thiết bị. Cảnh báo kim chạm đầu thang, đứt cầu chì đồng hồ. Thang mặc định của từng bài là thang nhỏ nhất vẫn lớn hơn giá trị cần đo. Ghi số đo vào sổ (U, I), học sinh tự thêm cột R |
| **Chuẩn độ NaOH bằng HCl** (và các bài chuẩn độ khác) | Buret 0,05 mL, máy đo pH 0,01 | Điểm cuối ghi số chỉ buret vào sổ. Điểm trên đồ thị là số chỉ máy đo pH. Bỏ cột “C cần tìm” và nồng độ trung bình tính sẵn. Đáp án sau khi kết thúc tính từ thể tích trung bình đã ghi |
| **Pha chế dung dịch theo nồng độ** | Cân 0,01 g, ống đong 0,1 mL | Lượng thật lấy được lệch nhẹ so với lượng định lấy. Màn cân hiện số chỉ của dụng cụ |
| **Đo khối lượng riêng bằng cân và bình chia độ** | Cân 0,1 g, bình chia độ 1 mL | Mỗi lần đo ghi m, V₁, V₂ vào sổ. Bỏ ρ tính sẵn. Bảng tra hiện sau khi kết thúc |

## 4. Còn lại cho các đợt sau

Kế hoạch mục 3.6 xếp thứ tự áp dụng như sau. Các mục chưa làm:

- **12 bài đo trùng danh mục thực hành CT Vật lí** (tr. 38). Mới có các bài thuộc bàn mạch một chiều.
  - Còn: đo tốc độ, gia tốc bằng cổng quang điện, định luật II Newton, va chạm, gia tốc rơi tự do, định luật Hooke, nhiệt dung riêng, nhiệt nóng chảy, nhiệt hóa hơi, Boyle, Charles, cảm ứng từ, tốc độ truyền âm, suất điện động (đã có), chiết suất.
  - Các bài này còn hiện số trực tiếp (nhiệt kế, đồng hồ, lực kế, áp kế lí tưởng) và cần đổi sang `MEAS` + sổ thí nghiệm.
- **Các bài dụng cụ đo KHTN 6** (CT KHTN, tr. 23): thước, nhiệt kế, đồng hồ bấm giây, lực kế. Mới có cân và bình chia độ (bài khối lượng riêng).
- **Bàn Xoay chiều** vẫn hiện bảng U, I, P của mọi thiết bị, và tổng trở, cos φ, tần số cộng hưởng tính sẵn.
- **Bàn Thấu kính** hiện d′, k và vị trí màn cần đặt (“dịch màn tới …”).
- **Tụ điện** trên bàn Mạch một chiều hiện Q, W tính sẵn.
- **Mục 3.5** (bàn giao sang fx-580VN X) chưa làm, vì cờ `thinghiem_casio` đang tắt theo quyết định của giáo viên.

Kiểm thử: `tests/t_gd3.js` (27).
