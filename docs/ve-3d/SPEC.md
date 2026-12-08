# Spec: Sửa lỗi vẽ 3D – giữ ba bộ vẽ song song (`ve-3d`) — V1, đã duyệt 07/12/2026

*Giáo viên duyệt ngày 07/12/2026: đồng ý cả 6 đề xuất ở mục Câu hỏi (Q1–Q6). Tiến độ ở mục 10.*

*Lập ngày 07/12/2026, sau bản phân tích kỹ thuật vẽ 3D ngày 04/12/2026. Giáo viên đã chốt giữ ba bộ vẽ song song (ToánPad – Hình không gian, Cấu trúc phân tử, Mô phỏng) và không gộp lõi, không chuyển sang WebGL. Spec này là căn cứ để làm và nghiệm thu sau khi giáo viên duyệt. Chỗ nào chưa rõ ghi ở mục **Câu hỏi chờ giáo viên**, chưa tự quyết.*

## 0. Tóm tắt

| Mã | Lỗi | Phân hệ | Mức | Đã tái hiện | Đề xuất |
|---|---|---|---|---|---|
| R1 | Khối tự dựng (hình chóp, lăng trụ) không có nét khuất | ToánPad – Hình không gian | Cao | Có | Làm |
| R2 | Chỗ chuyển nét liền → nét đứt lệch, đoạn khuất ngắn bị bỏ sót | ToánPad – Hình không gian | Trung bình | Theo thuật toán | Làm |
| R3 | Vẽ lại chậm khi có mặt cong; vòng tự xoay chạy mãi | ToánPad – Hình không gian | Trung bình | Có (đo) | Làm |
| R4 | Thứ tự vẽ xa → gần có thể sai ở liên kết dài | Cấu trúc phân tử | Thấp | Chưa | Điều tra trước, sửa nếu tái hiện được |
| R5 | Nút ToánPad của “Lăng trụ, chóp”, “Trụ, nón, cầu” chỉ mở thẻ trống | Mô phỏng | Thấp | Có (đọc mã) | Làm |
| R6 | Tinh thể NaCl vẽ ở hai nơi, không có đường sang Cấu trúc phân tử | Mô phỏng | Thấp | Có (đọc mã) | Làm |
| — | Quy ước ba bộ vẽ | Tài liệu | — | — | Ghi vào `docs/giao-dien/HE-THONG-THIET-KE.md` |

Các số đo trong spec lấy trên bản dựng `plat/dist/` ngày 04/12/2026, Chromium không giao diện của máy dựng. Thời gian chỉ tính phần JavaScript và nạp chuỗi SVG, chưa tính dàn trang và tô màu của trình duyệt.

---

## R1. Khối tự dựng không có nét khuất (ToánPad – Hình không gian)

### Hiện trạng

- Hàm che khuất `occ` trong `solidDraw` (`plat/modules/toanpad/src/05_hinh_khong_gian.js`) chỉ ghép hai nguồn:
  - `makeOcc(so.m)`: **khối ban đầu** chọn ở ô Giả thiết, coi là đa diện lồi (hoặc mặt cầu);
  - `zbuf3(...)`: bộ đệm độ sâu của các **mặt cong** (`05c_mat_cong.js`).
- Các khối người dùng tự dựng nằm trong `so.uf` nhưng không góp vào `occ`:
  - hình chóp `type:'pyr'` (lệnh `HinhChop`, công cụ Hình chóp);
  - lăng trụ `type:'PR3'` (lệnh `LangTru`, `05b_oxyz.js`).
  Cạnh của chúng vẽ qua `seg3`, mà `seg3` chỉ hỏi `occ`, nên không cạnh nào bị coi là khuất, kể cả cạnh bị chính khối che.
- Trục tọa độ chỉ được vẽ lại có che khuất (`axesOver3`) khi có mặt cong; nếu không thì vẽ liền suốt.

### Tái hiện (04/12/2026)

Chế độ “Tự vẽ từ đầu”, góc nhìn chuẩn:

| Lệnh | Số nét đứt | Đúng ra |
|---|---|---|
| `A=(0;0;0)`, `B=(4;0;0)`, `C=(4;4;0)`, `D=(0;4;0)`, `S=(2;2;4)`, `HinhChop(S, ABCD)` | 0 | 3 (SA, AB, AD – A nằm phía sau) |
| `A`, `B`, `C` như trên, `LangTru(ABC, 3)` | 0 | Có cạnh khuất |
| Mẫu có sẵn “Chóp tứ giác đều S.ABCD” | 3 (lớp `eh`) | 3 – đúng |

Trục Oz đi xuyên qua hình chóp tự dựng nhưng vẫn vẽ liền.

**Hậu quả:** giáo viên dựng hình theo đề rồi kéo vào Soạn đề sẽ được hình sai quy ước nét khuất của SGK.

### Yêu cầu

**R1.1 – Khối tự dựng tham gia che khuất.** Mỗi khối `pyr` và `PR3` đang hiện (không ẩn trong danh sách) tạo một hàm che khuất. `occ` cuối cùng là phép “hoặc” của: khối ban đầu, mặt cong, các khối tự dựng.

**R1.2 – Cách tính: theo mặt thật của khối, không giả định lồi.**
- Mặt của hình chóp: đáy (đa giác theo thứ tự điểm người dùng chọn) và các mặt bên tam giác.
- Mặt của lăng trụ: hai đáy và các mặt bên tứ giác.
- Mỗi mặt tách thành tam giác theo hình quạt.
- Một điểm P bị che khi có ít nhất một tam giác mà:
  - hình chiếu của tam giác chứa hình chiếu của P;
  - độ sâu của tam giác tại đó gần người nhìn hơn P quá một dung sai (dùng lại thang dung sai của `makeOcc`: `1e-6 × kích thước hình`, nhân 10).
- Kiểm tra mọi tam giác, không lọc theo mặt quay ra trước. Vì vậy khối có đáy lõm hoặc đáy không phẳng vẫn đúng.
- `makeOcc` của khối ban đầu giữ nguyên.

**R1.3 – Bao ngoài để chạy nhanh.** Mỗi khối có hình chữ nhật bao trên màn hình; điểm nằm ngoài thì bỏ qua khối đó.

**R1.4 – Khối suy biến không che gì.** Thể tích gần 0 hoặc có điểm chưa xác định thì khối đó không tham gia che khuất. Khối vẫn được vẽ như hiện nay.

**R1.5 – Trục tọa độ.** Khi có ít nhất một khối tự dựng tham gia che khuất, trục được vẽ qua `seg3` (cùng cách `axesOver3` đang làm với mặt cong): phần trong hoặc sau khối là nét đứt, tắt ô Nét đứt thì không vẽ phần đó.

**R1.6 – Phạm vi bị che.** Khối tự dựng che được:
- cạnh của chính nó và của khối tự dựng khác;
- đoạn, đường thẳng, giao tuyến, thiết diện, trục vẽ thêm;
- đường cong, đồ thị trong mặt Oxy của 05c (những gì vẽ qua `seg3` hoặc `X.cut`).

Khối tự dựng **không** đổi cách vẽ cạnh của khối ban đầu (xem Câu hỏi Q1). *Đổi ở phiên bản 118: Q1 đã làm, xem mục 11.*

**R1.7 – Ô “Nét đứt” (`#solidHidden`).** Bỏ chọn thì phần khuất của khối tự dựng không vẽ, giống khối ban đầu.

### Nghiệm thu R1

1. Ca tái hiện ở trên: hình chóp có đúng 3 cạnh nét đứt SA, AB, AD; 5 cạnh còn lại nét liền. Phần trục Oz trong hình chóp là nét đứt.
2. Đối chiếu độc lập: với hình chóp, lăng trụ ở 6 góc nhìn (chuẩn, trên, trước, bên, và hai góc kéo tay cố định), một bộ kiểm trong kiểm thử tự tính cạnh nào khuất (bắn tia từ trung điểm cạnh về người nhìn). Kết quả phải khớp hoàn toàn với lớp `h` trên hình.
3. Hai khối tự dựng chồng nhau: cạnh của khối sau bị khối trước che là nét đứt.
4. Hình chóp đáy tứ giác lõm (ví dụ đáy A(0;0;0), B(4;0;0), C(1;1;0), D(0;4;0)): không có lỗi JavaScript, nét khuất khớp bộ kiểm ở mục 2.
5. Ba điểm thẳng hàng làm đáy (khối suy biến): không có lỗi, không cạnh nào bị coi là khuất.
6. **Không đổi hình cũ:** với 15 khối ban đầu ở góc nhìn chuẩn và chưa dựng thêm gì, chuỗi SVG trước và sau khi sửa giống hệt.
7. Hoàn tác, Lưu – mở lại (localStorage `toanpad.solid`), `TPDE.getScene` / `setScene`, kéo vào đề: hình giống lúc vẽ trên màn hình.
8. Ẩn khối trong danh sách thì khối đó thôi che.
9. Tốc độ: 3 khối tự dựng cộng khối ban đầu, mỗi lần vẽ thêm không quá 2 ms so với trước khi sửa.

---

## R2. Chỗ chuyển nét liền → nét đứt (ToánPad – Hình không gian)

### Hiện trạng

`segParts(a, b, occ, n)` chia mỗi đoạn thành `n = 28` khúc đều nhau và chỉ xét điểm giữa từng khúc. Hệ quả:
- Chỗ chuyển lệch tới khoảng 1/28 chiều dài đoạn. Đoạn dài 250 px trên hình 600 × 450 có thể lệch tới khoảng 9 px.
- Phần khuất ngắn hơn một khúc có thể bị bỏ sót hoàn toàn.

### Yêu cầu

**R2.1 – Số khúc theo độ dài trên màn hình:** `n = max(28, ⌈độ dài hình chiếu / 4 px⌉)`, tối đa 200.

**R2.2 – Tìm đúng chỗ chuyển bằng chia đôi.** Giữa hai khúc kề nhau có trạng thái khác nhau (thấy / khuất), chia đôi khoảng tham số 10 lần (sai số còn khoảng 1/1000 khúc) rồi đặt chỗ chuyển ở đó. Cách này dùng chung cho mọi nguồn che khuất: đa diện, khối tự dựng, mặt cong.

**R2.3 – Mặt cong:** độ chính xác bị giới hạn bởi ô của bộ đệm độ sâu (2 px), giữ nguyên, không tăng độ phân giải bộ đệm.

### Nghiệm thu R2

1. Hình chóp đều, hình hộp, lăng trụ tam giác (khối ban đầu và khối tự dựng), 6 góc nhìn: chỗ chuyển của mọi cạnh lệch không quá 1 px (đơn vị viewBox) so với điểm tính đúng trong kiểm thử (giao của hình chiếu đoạn với hình chiếu cạnh viền).
2. Một đoạn có phần khuất dài 6 px (dựng sẵn trong kiểm thử) được vẽ có phần nét đứt.
3. Mặt cong (khối tròn xoay, cắt trụ): chỗ chuyển lệch không quá 3 px.
4. Thời gian vẽ các khối ban đầu tăng không quá 30 %.

---

## R3. Vẽ lại chậm khi có mặt cong (ToánPad – Hình không gian)

### Hiện trạng (đo 04/12/2026)

| Hình | ms mỗi lần vẽ | Phần tử SVG | Dung lượng SVG |
|---|---|---|---|
| 1 khối tròn xoay | 19,5 | 2 105 | 297 KB |
| 2 khối tròn xoay | 43 | 5 669 | 808 KB |
| 2 khối + mặt tham số | 55 | 7 242 | 1 MB |
| Cắt trụ, vẽ cả phần còn lại | 31 | 2 842 | 434 KB |

Mỗi lần kéo xoay hoặc tự xoay, `solidDraw` dựng lại toàn bộ lưới, bộ đệm độ sâu và chuỗi SVG. Trên máy cũ hoặc máy tính bảng, khi kéo hình sẽ còn dưới 20 khung/giây.

Ngoài ra, vòng tự xoay (`spin`, cuối `05_hinh_khong_gian.js`) sau khi bật một lần thì gọi `requestAnimationFrame` mãi kể cả khi đã tắt ô Tự xoay. Mỗi khung không làm gì, nhưng vẫn tốn pin.

### Yêu cầu

**R3.1 – Hai mức chất lượng.**
- Trong lúc kéo xoay (từ `pointermove` đầu tiên có `drag.moving` tới `pointerup`) và khi tự xoay: mọi hàm dựng lưới dùng mật độ bằng **một nửa** mỗi chiều. Các hàm đó là `meshOf3`, lưới khối tròn xoay, khối theo thiết diện, cắt khối, mặt tham số, đường cong.
- Thả chuột hoặc tắt tự xoay: vẽ lại đủ mật độ sau 120 ms không thao tác.

**R3.2 – Xuất hình luôn đủ chất lượng.** Trước khi lấy hình, nếu đang ở mức thưa thì vẽ lại đủ mật độ. Áp dụng cho: Tải hình PNG, Tải SVG, Gửi sang NoteMath, Kéo vào đề, Gửi vào đề, `TPDE.getScene`, hình liên kết của Soạn đề.

**R3.3 – Vòng tự xoay dừng hẳn khi tắt ô Tự xoay hoặc rời thẻ Hình không gian**, bật lại thì chạy tiếp.

**R3.4 – Không đổi hình khi đứng yên:** hình đủ mật độ sau khi sửa giống hệt từng ký tự hình trước khi sửa.

### Nghiệm thu R3

1. Đo như bảng trên, đang kéo: 2 khối + mặt tham số không quá 25 ms; 1 khối tròn xoay không quá 10 ms.
2. Thả chuột: sau 200 ms hình đủ mật độ; chuỗi SVG giống bản trước khi sửa ở cùng góc nhìn.
3. Tải SVG ngay khi đang kéo vẫn được hình đủ mật độ.
4. Tắt Tự xoay: sau 1 giây không còn khung hình nào được yêu cầu (đếm lần gọi `requestAnimationFrame`).
5. `t_toanpad_matcong.js` (74), `t_toanpad_3d.js`, `t_toanpad_de.js`, `t_soande_b.js` vẫn đạt.

---

## R4. Thứ tự vẽ xa → gần (Cấu trúc phân tử) — điều tra trước

### Hiện trạng

`phantu/render.js` sắp nguyên tử, nửa liên kết, cặp electron theo độ sâu rồi vẽ lần lượt. Nửa liên kết lấy độ sâu nhỏ nhất của hai đầu. Một nửa liên kết dài đi qua phía trước một nguyên tử ở xa có thể bị nguyên tử đó vẽ đè lên.

**Chưa tái hiện được bằng mắt.** Kiểm thử hiện tại (`t_phantu.js`, 113 mục) không phát hiện lỗi.

### Yêu cầu

**R4.1 – Điều tra:** viết một kiểm thử đo số điểm ảnh vẽ sai thứ tự.
- Phạm vi: mọi phân tử thư viện (53), 3 kiểu vẽ, 12 góc nhìn.
- Cách đo: vẽ lại bằng bộ đệm độ sâu theo từng điểm ảnh trên canvas ẩn, đếm số điểm ảnh khác màu so với hình hiện tại.

**R4.2 – Chỉ sửa khi** có ca sai quá 0,5 % diện tích phân tử. Cách sửa: chia mỗi nửa liên kết thành 2 khúc khi sắp thứ tự.

### Nghiệm thu R4

Báo cáo điều tra gồm số ca vượt ngưỡng và ảnh chụp ca xấu nhất. Nếu có sửa:
- ca xấu nhất xuống dưới ngưỡng;
- 200 nguyên tử vẫn vẽ dưới 16 ms;
- `t_phantu.js` vẫn đạt.

---

## R5. Mô phỏng → ToánPad đưa theo đúng hình (Mô phỏng)

### Hiện trạng

`mophonghientuong/lien_ket.js` dòng 76: hai mục `toan.hh.lang-tru-chop` và `toan.hh.tru-non-cau` chỉ gửi `{toanpad:'tab', tab:'solid'}`. ToánPad mở thẻ Hình không gian với hình đang có từ trước, không phải hình học sinh đang xem.

### Yêu cầu

**R5.1 – Tin nhắn mới** `{toanpad:'solid', kind, d}`: ToánPad gọi `solidSet(kind)`, gán kích thước `d` (chỉ các khóa có trong `SOL[kind].dims`, giá trị số dương), dựng lại, hiện thẻ. Tin nhắn cũ `{toanpad:'solid', fresh, cmds}` giữ nguyên. Sửa ở:
- `solidImport` (`05b_oxyz.js`);
- bộ nghe tin trong `build.py` và `build.ps1`. Hai tệp phải cho cùng kết quả, theo quy ước của dự án.

**R5.2 – Đối chiếu mục Mô phỏng → mẫu ToánPad:**

| Mục Mô phỏng | Hình | Mẫu ToánPad | Kích thước gửi đi |
|---|---|---|---|
| Lăng trụ, chóp | Hình hộp chữ nhật | `box` | a = a, b = b, c = h |
| | Lăng trụ tam giác đều | `prism` | a, h |
| | Chóp tứ giác đều | `pyr` | a, h |
| | Chóp tam giác đều | `pyr3` | a, h |
| Trụ, nón, cầu | Hình trụ | `cyl` | r, h |
| | Hình nón | `cone` | r, h |
| | Hình cầu | `sph` | r |

**R5.3 –** Hình đang có trong ToánPad bị thay. Thao tác này là một bước hoàn tác (`solidSnap` trước khi đổi), nên Ctrl+Z trả lại hình cũ.

**R5.4 –** Cờ `PHS_FLAGS.mophong_toanpad` tắt thì không có nút, như hiện nay.

### Nghiệm thu R5

1. Mỗi dòng của bảng R5.2: bấm nút ToánPad, ToánPad hiện đúng mẫu, ô kích thước đúng số, thể tích trong kết quả khớp số đo V của Mô phỏng (sai lệch dưới 0,01).
2. Hoàn tác trả lại hình trước đó.
3. Nút Quay lại về đúng mục Mô phỏng, tham số giữ nguyên.
4. `t_lienket.js` vẫn đạt; English, giao diện tối, 400 px.

---

## R6. Tinh thể NaCl: Mô phỏng mở sang Cấu trúc phân tử

### Hiện trạng

`mophonghientuong/sims_hoa.js` mục 3 (`hoa.nt.tinh-the-nacl`) tự chiếu tinh thể bằng phép xoay xiên riêng, với 3 chất NaCl, KCl, MgO. Cấu trúc phân tử có mô hình NaCl đầy đủ (`phantu/crystal.js`: nhân ô, bấm ion, Đếm ion) nhưng hai bên không nối với nhau.

### Yêu cầu

**R6.1 –** Mục NaCl thêm thuộc tính `link` của khung `MPS2`, như mục VSEPR:
- nút xanh lá “Mở trong Cấu trúc phân tử”;
- hiện khi `window.PHANTU` có và chất đang chọn là NaCl (KCl, MgO xem Q5);
- bấm thì gọi `PHANTU.open({crystal:{type:'nacl', n:2, count:false}, title:'NaCl'})`, mở chế độ Tinh thể – phức chất.

**R6.2 –** Hình của Mô phỏng giữ nguyên (minh họa tĩnh có xoay). Không chép mô hình của Cấu trúc phân tử sang.

**R6.3 –** Câu tiếng Anh: nhãn nút đã có bản dịch. Nếu có câu mới thì thêm vào `mophonghientuong/en.js`.

### Nghiệm thu R6

1. Bấm nút: trang chuyển `#phan-tu`, chế độ Tinh thể – phức chất, mạng 2 × 2 × 2, không có lỗi trong sổ lỗi PHS.
2. Đổi chất sang KCl thì nút ẩn (hoặc theo Q5).
3. Build `--iso` làm lỗi `phantu`: Mô phỏng vẫn chạy, nút không hiện.
4. `t_mophong.js`, `t_phantu.js` vẫn đạt; English, tối, 400 px.

---

## 7. Quy ước ba bộ vẽ (tài liệu)

Thêm mục “Vẽ 3D” vào `docs/giao-dien/HE-THONG-THIET-KE.md`:

| Nội dung 3D | Bộ vẽ | Phép chiếu | Nét khuất |
|---|---|---|---|
| Hình học không gian (đa diện, khối tròn xoay, mặt cong, Oxyz) | ToánPad – Hình không gian (SVG) | Song song, trục z hướng lên | Tính theo mặt (đa diện), bộ đệm độ sâu (mặt cong); khuất là nét đứt |
| Phân tử, tinh thể, phức chất | Cấu trúc phân tử (Canvas2D) | Phối cảnh nhẹ | Vẽ xa → gần, không có nét đứt |
| Minh họa trong Mô phỏng | Canvas2D của từng mục | Góc nhìn cố định | Ghi sẵn trong dữ liệu |

Quy tắc khi thêm nội dung:
- Mô phỏng chỉ vẽ hình 3D tĩnh, góc nhìn cố định.
- Cần xoay, dựng hoặc đo thì đặt nút mở sang ToánPad hoặc Cấu trúc phân tử, kèm đúng tham số đang xem.
- Không viết bộ vẽ 3D thứ tư.

---

## 8. Kiểm thử

| Tệp | Nội dung |
|---|---|
| `plat/tests/t_ve3d.js` (mới) | R1 (9 mục), R2 (4), R3 (5): bộ kiểm độc lập bằng bắn tia, đo thời gian, so chuỗi SVG trước / sau (bản trước lưu ở `tests/fixtures/ve3d-svg/*.svg`, sinh từ bản dựng hiện tại trước khi sửa) |
| `plat/tests/t_phantu_thutu.js` (mới, R4) | Đo điểm ảnh sai thứ tự; chỉ báo cáo, không làm hỏng lượt chạy nếu chưa quyết định sửa |
| `t_lienket.js` | Thêm mục R5 |
| `t_mophong.js` | Thêm mục R6 |
| Chạy lại | `t_toanpad_3d.js`, `t_toanpad_oxyz.js`, `t_toanpad_matcong.js`, `t_toanpad_ui.js`, `t_toanpad_de.js`, `t_soande_b.js`, `t_phantu.mjs`, `t_phantu.js`, `t_gd6b.js`, `t_iso.py` |

Kiểm thử ToánPad chạy qua máy chủ http cục bộ (theo ghi chú phiên bản 75) và đặt `toanpad.ui.expand` như các kiểm thử cũ.

## 9. Kế hoạch làm (đề xuất)

Một phiên bản (117), mỗi mục một commit theo thứ tự: R1 → R2 → R3 → R5 → R6 → quy ước tài liệu → R4 (điều tra). Xong thì dựng, chạy kiểm thử ở mục 8, xuất bản, cập nhật `CLAUDE.md` và `docs/VIEC-CON-LAI.md`.

Tệp sửa:
- `toanpad/src/05_hinh_khong_gian.js`, `05b_oxyz.js`, `05c_mat_cong.js`, `09_khoi_dong.js`, `13_de.js` (gọi vẽ đủ mật độ trước khi lấy hình);
- `build.py`, `build.ps1`;
- `mophonghientuong/lien_ket.js`, `sims_hoa.js`;
- `phantu/render.js` (chỉ khi R4 cần sửa).

## Câu hỏi đã trả lời (07/12/2026: đồng ý cả 6 đề xuất)

| # | Câu hỏi | Đề xuất của Claude |
|---|---|---|
| Q1 | Khối tự dựng có che cạnh của **khối ban đầu** không? Ví dụ dựng thêm một hình chóp đứng trước hình hộp. | Chưa làm đợt này. Hình trong SGK thường chỉ có một khối; làm thì phải đổi cách vẽ cạnh của 15 khối ban đầu, rủi ro đổi hình cũ |
| Q2 | Hình trụ, hình nón, mặt cầu **tự dựng** (dựng qua hai điểm, qua tâm và bán kính) có che các đối tượng khác không? Hiện chỉ tự xử lí nét khuất của đáy. | Làm ở đợt sau, sau khi R1 ổn định (cùng cách, mặt cong thì tách tam giác) |
| Q3 | Trong lúc kéo xoay, hình mặt cong thưa hơn (R3.1) có chấp nhận được không? | Chấp nhận; thả chuột là đủ nét |
| Q4 | Bấm nút ToánPad ở Mô phỏng sẽ **thay** hình đang có trong ToánPad (hoàn tác được). Đồng ý không? | Đồng ý; nhất quán với các liên kết khác của phiên bản 111 |
| Q5 | KCl, MgO cùng kiểu mạng với NaCl nhưng Cấu trúc phân tử chỉ có NaCl. Khi chọn KCl, MgO thì ẩn nút, hay vẫn hiện và mở NaCl kèm câu “Cùng kiểu mạng với NaCl”? | Ẩn nút, để không cho học sinh thấy NaCl khi đang học KCl |
| Q6 | R4 chưa tái hiện được. Có làm bước điều tra trong phiên bản này không? | Có, chỉ điều tra; sửa khi vượt ngưỡng |

## 10. Tiến độ

| Mục | Trạng thái | Ghi chú |
|---|---|---|
| R1 | Xong (07/12/2026), chưa xuất bản | `userOcc3` trong `toanpad/src/05_hinh_khong_gian.js`; trục vẽ có che khuất khi có khối tự dựng. `tests/t_ve3d.js` 19/19; mốc hình 15 khối × 4 góc nhìn ở `tests/fixtures/ve3d-svg/` giống hệt. Vẽ 3 khối tự dựng 0,9 ms (trước 0,5 ms) |
| R2 | Xong (07/12/2026), chưa xuất bản | `segParts`: số khúc theo độ dài hình chiếu (4 px một khúc, 28 – 200), chia đôi 10 lần ở chỗ đổi trạng thái; `axesOver3` dùng cùng cách. Đo: lệch lớn nhất 0,10 px (đa diện, 6 góc nhìn), 0,40 px (khối tròn xoay), 0,31 px (cắt trụ); đoạn khuất 6,2 px được vẽ nét đứt. Thời gian vẽ khối ban đầu thay đổi trong khoảng nhiễu đo (−12 % … +13 %) |
| R3 | Xong (07/12/2026), chưa xuất bản | `q3`, `draft3`, `solidFull3` (05); 6 hàm dựng lưới dùng `q3` (05c); `svgClone` (09) gọi `solidFull3` nên mọi đường xuất hình đủ mật độ; số đo thiết diện của cắt khối luôn tính trên lưới đủ. Đo trên máy dựng: 1 khối tròn xoay 13–18 ms → 5,5–8 ms khi kéo; 2 khối + mặt tham số 36–40 ms → 13–15 ms. Mốc hình 9 mặt cong × 2 góc nhìn (`mat-*.svg`, ghi từ bản trước R3) giống hệt |
| R5 | Xong (07/12/2026), chưa xuất bản | `solidImport` nhận `{kind, d}`; `lien_ket.js` gửi 7 mẫu. Bộ nghe tin trong `build.py`, `build.ps1` **không cần sửa** (đã chuyển nguyên tin nhắn cho `solidImport`), nên hai tệp vẫn cho cùng kết quả. Thể tích ToánPad khớp Mô phỏng ở cả 7 mẫu |
| R6 | Xong (07/12/2026), chưa xuất bản | Khung `MPS2`: `link.ok()` (phân hệ đích có trên trang) và `link.when(p)` theo tham số, nút cập nhật khi đổi tham số. Thử cô lập (`build.py --iso`, trang `w_phantu.html`): Mô phỏng mở mục NaCl bình thường, không có nút |
| Quy ước (mục 7) | Xong (07/12/2026) | Mục “Phiên bản 117 – Vẽ 3D” trong `docs/giao-dien/HE-THONG-THIET-KE.md` |
| R4 (điều tra) | Xong (07/12/2026): **không sửa** | 1 908 hình, không hình nào vượt 0,5 % (xấu nhất 0,47 %, fructose mạch hở, kiểu que). Báo cáo, ảnh: `docs/ve-3d/R4-DIEU-TRA.md`, `docs/ve-3d/r4/`. Kiểm thử chặn lỗi `tests/t_phantu_thutu.mjs` |

Khác spec ở R3: kéo **điểm** (không chỉ kéo xoay) cũng dùng lưới thưa, vì mỗi lần kéo cũng vẽ lại cả hình. Hình đứng yên không đổi.

Sửa kiểm thử: mục “đoạn MN” của R1 trước đây dùng lệnh `MN` (không dựng đoạn), nên đếm nhầm cạnh của hình chóp; nay dùng `DoanThang(M, N)` và chỉ xét đường nằm trên MN.

Khác spec ở R1: bộ kiểm độc lập bỏ qua cạnh **trùng hình chiếu** với cạnh khác (góc nhìn trên / trước / bên, ví dụ hai cạnh đáy trên và dưới của lăng trụ nhìn từ trên). Những cạnh này vẽ nét liền vì cạnh thấy được nằm đè lên, giống hình trong SGK.

## 11. Phiên bản 118 (08/12/2026): Q1 và lỗi khối tròn có sẵn

Giáo viên quyết định ngày 08/12/2026 (sau bản phân tích mức ảnh hưởng của Q1, Q2):
1. Khối nội tiếp trong khối tròn **giữ nét khuất của chính nó**; mặt bao ngoài coi là trong suốt.
2. Đoạn thẳng nằm trong khối tròn vẫn **nét đứt**.
3. Làm Q1 và lỗi mới phát hiện; **bỏ qua Q2** (trụ, nón, cầu tự dựng vẫn không che đối tượng khác).

| Mục | Trạng thái | Ghi chú |
|---|---|---|
| Q1 – khối tự dựng che cạnh khối có sẵn | Xong (08/12/2026), đã xuất bản – phiên bản 118 | Cạnh thấy được của khối có sẵn chia khúc theo `userOcc3` (`eSeg` trong `solidDraw`): phần bị hình chóp, lăng trụ tự dựng che vẽ nét đứt (`eh`). Không có khối tự dựng hoặc bỏ chọn Nét đứt thì vẽ như cũ – mốc hình 15 khối × 4 góc nhìn giống hệt |
| Lỗi mới – khối tròn có sẵn che hết hình nội tiếp | Xong (08/12/2026), đã xuất bản – phiên bản 118 | Trước đây hình chóp nội tiếp khối cầu có sẵn vẽ nét đứt cả 6 cạnh (khối cầu “trong khối = khuất”), lăng trụ nội tiếp khối trụ 5/9 cạnh. Nay cạnh hình chóp, lăng trụ tự dựng dùng `seg3s`: khi khối có sẵn là khối tròn (`m.round`) thì bỏ phần che của khối tròn, chỉ giữ bộ đệm mặt cong và khối tự dựng. Đoạn, đường, đa giác vẫn dùng `seg3` nên nằm trong khối tròn là nét đứt (quyết định 2) |
| Q2 | Không làm (giáo viên quyết định 08/12/2026) | Trụ, nón, cầu tự dựng vẫn chỉ tự xử lí nét khuất của đáy, không che đối tượng khác, cũng không làm ẩn cạnh của hình nội tiếp |

Kiểm thử `tests/t_ve3d.js` (44): mái hình chóp trên hình hộp có sẵn và lăng trụ đứng trước hình hộp – cạnh hộp khớp bộ kiểm độc lập ở góc nhìn chuẩn và 2 góc kéo (ở góc nhìn trên / trước / bên cạnh trước và sau của hộp chiếu trùng nhau nên bỏ); hình chóp nội tiếp khối cầu có sẵn, lăng trụ nội tiếp khối trụ có sẵn khớp bộ kiểm chỉ tính chính khối đó ở 6 góc nhìn; khối cầu có sẵn và mặt cầu tự dựng cho cùng nét cạnh hình chóp; đoạn thẳng trong khối cầu có sẵn vẫn nét đứt; bỏ chọn Nét đứt thì không vẽ phần cạnh hộp bị che.
