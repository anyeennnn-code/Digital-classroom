<!-- Kế hoạch đã được An Yênnn duyệt ngày 01/12/2026. Spec chi tiết: SPEC.md cùng thư mục. -->

# Kế hoạch: kết nối Mô phỏng, Thí nghiệm ảo với ToánPad và Giả lập máy tính (phiên bản 111)

## Bối cảnh

Từ phiên bản 79, liên kết từ Mô phỏng và Thí nghiệm ảo sang ToánPad và Giả lập máy tính bị tạm ẩn bằng `PHS_FLAGS` (`core/app.js:23`, cả ba cờ `mophong_casio`, `mophong_toanpad`, `thinghiem_casio` đều tắt). Mã hiện chỉ có chỗ giữ chỗ:
- trường `casio?` và `toanpad?` trong hợp đồng mô phỏng (`mophonghientuong/shell.js:16`), chưa mục nào khai báo;
- `const FL` ở `shell.js:20`, khai báo nhưng chưa dùng;
- chỗ trống ở `labcore/notebook.js:53`.

An Yênnn đã quyết định (30/11/2026):
1. **Sang máy tính**: học sinh tự nhập số liệu, trang chỉ phím rồi kiểm tra lại. Lí do: cổng BITEX chỉ có `hello`, `export`, `highlight`, **không có lệnh ghi số liệu vào máy**.
2. **Nơi mở**:
   - ToánPad: chuyển trang, có nút **Quay lại bài đang làm**.
   - Giả lập máy tính (quyết định 01/12): **khung bên phải rộng theo máy (~1/4 vùng làm việc)** khi màn ≥ 1280 px CSS; màn hẹp hơn thì chuyển trang có nút Quay lại. Đánh giá ở mục A cuối kế hoạch.
3. **Phạm vi đợt này**: Mô phỏng → ToánPad, Mô phỏng → Giả lập máy tính, Thí nghiệm ảo → cả hai.
   - STEM: chỉ gắn cờ `stem_toanpad` cho nút `#bxTP` (mặc định bật, hành vi không đổi).
   - Kết nối STEM làm đợt sau, theo bảng đánh giá ở mục B.

Nguyên tắc giữ nguyên:
- Phòng Học Số chỉ đọc qua cổng BITEX: không giả lập bấm phím, không ghi localStorage của bản giả lập.
- Không sửa tay tệp `emu/`.
- Thí nghiệm ảo: chưa kết thúc thì không đưa đường lí thuyết hay đáp án sang phân hệ khác.
- Tắt cờ thì trên trang không còn dấu vết nào (theo DAC-TA §5.7).

## Cách làm

### 1. Nút quay lại dùng chung (`core/app.js`)
- Thêm `PHS.back.set(hash, nhãn)`, `PHS.back.clear()`. Lưu vào biến trong bộ nhớ và `store 'back'`.
- Ở đầu phân hệ `#v-toan` và `#v-may-tinh`, `SHELL` gắn nút `.btn` “← Quay lại: <nhãn>” khi có giá trị. Bấm thì đặt `location.hash`, rồi xóa giá trị.
- Rời ToánPad hoặc Giả lập theo đường khác (thanh phân hệ) thì nút vẫn còn tới khi người dùng vào lại đúng phân hệ đó. Điểm này cần thử lại khi làm.
- Cần kiểm tra: quay lại Mô phỏng phải giữ đúng mục, tham số và các lần ghi (`MPS2.state`). Nếu `ONHIDE` làm mất trạng thái thì lưu tạm qua `cfg`, như cơ chế `mophong.last`. Thí nghiệm ảo vốn lưu bàn trong store.

### 2. Mô phỏng → ToánPad (cờ `mophong_toanpad`)
- **Hợp đồng**: trường `toanpad(p, recs, lv)` trả về mảng tin nhắn ToánPad hoặc `null`.
  - Khung `MPS2` hiện nút xanh lá `.btn.go` “Mở trong ToánPad” cạnh `#mp2NM` khi `FL().mophong_toanpad`, có `window.TOANPAD`, hàm trả về khác `null`, và mức lớp không phải THCS định tính.
  - Bấm nút: `PHS.back.set('mo-phong', tên mục)`, rồi lần lượt `toToanPad(m)`.
  - Tận dụng cách vẽ nút `#mp2Link` có sẵn (`shell.js:56,84`).
- **Mục Toán** (`sims_toan.js`): gửi `{toanpad:'graph', expr:'… | a<x<b'}` theo tham số đang chọn. Gồm các mục sau:
  - hàm bậc hai, mũ – lôgarit (hai đường), cực trị bậc ba (kèm y′);
  - đường tròn lượng giác (sin, cos), cát tuyến – tiếp tuyến (hàm + tiếp tuyến), tổng Riemann (hàm trên [a; b]);
  - hộp không nắp V(x), quy hoạch tuyến tính và khẩu phần (các đường biên);
  - lãi kép, trả góp (`graphData` theo n);
  - lăng trụ – chóp, trụ – nón – cầu: `{toanpad:'tab', tab:'solid'}`. Không dựng sẵn khối vì lệnh `solid` chưa có khối cùng thông số.
  - Mục xác suất, thống kê (`toan.xs.*`, `toan.tk.*`): gửi `{toanpad:'stat', kind:'one', rows}` từ kết quả phép thử hoặc số liệu tự nhập.
- **Mục Lý / Hóa / Sinh có bảng ghi số** (danh sách ở mục 7): gửi `{toanpad:'stat', kind:'two', rows:[[x,y,1]…], reg}` lấy từ `S.recs` (số thô, không lấy chuỗi đã định dạng).
  - Kèm `graphData` với đường mô hình khi có, ví dụ `p = k/V`, `T = 2π√(l/g)`.
  - Mỗi mục khai báo `toanpad` gồm `x`, `y`, phép biến đổi (vd. `1/V`, `T^2`) và `reg` (`lin`, `pow`, `inv`, `exp`…).
  - Mục chưa đủ 3 lần ghi thì nút báo “Cần ít nhất 3 lần ghi”.
- **Mở rộng ToánPad nhỏ** (vì ToánPad không nhận tên cột):
  - `statImport` (`toanpad/src/08_thong_ke.js:357`) nhận thêm `lab:{x:'V (L)', y:'p (kPa)'}` và hiện thành dòng chú thích phía trên bảng hai biến.
  - Thêm câu tiếng Anh vào `12_tu_dien_en.js`. Không phải sửa bộ nghe ở `build.py` / `build.ps1` vì vẫn là loại `stat`.

### 3. Mô phỏng → Giả lập máy tính (cờ `mophong_casio`)
- **Hợp đồng**: trường `casio(p, recs, lv)` trả về một nhiệm vụ máy tính hoặc `null`. Có hai dạng:
  - Thống kê: `{kind:'stat', title, cols:[nhãn x, nhãn y], rows:[[x,y]], reg:'linear'|'quad'|'log'|'exp-e'|'exp-ab'|'power'|'inverse'|'1var', ask:'câu hỏi ý nghĩa'}`. Kiểu hồi quy lấy theo `STATISTICS_TYPES` của bản giả lập; giới hạn 80 dòng hai biến.
  - Bảng giá trị (mục Toán): `{kind:'table', f, start, end, step}`.
- Nút “Xử lí trên máy tính CASIO” chỉ hiện khi cờ bật và có `window.CALC_EMU`. Bấm nút thì `CALC_EMU.task(nhiệm vụ, {from:'mo-phong'|'thi-nghiem', label})`, đi theo hai đường:
  - **Màn ≥ 1280 px CSS: mở khung bên phải** (mục 3b). Không rời bài; bảng số liệu là bảng sẵn có của Mô phỏng (vùng 5) hoặc của sổ thí nghiệm, dòng cần nhập được tô sáng.
  - **Màn hẹp hơn:** `PHS.back.set(...)`, chuyển `#may-tinh`. Phân hệ Giả lập hiện dải nhiệm vụ có bảng số liệu.
- **Lõi nhiệm vụ** (`calc/task.js` mới, mở `CALC_EMU.task`, `CALC_EMU.taskClose`; phần so sánh, hồi quy là hàm thuần dùng chung cho cả hai đường):
  - Dải nhiệm vụ (đường chuyển trang): đặt bên cạnh khung bản giả lập (≤ 900 px thì xếp dưới), có tên bài, bảng số liệu cần nhập và nút **Chỉ phím**.
  - Nút Chỉ phím gửi `{bitex:'highlight', keys}` theo từng bước: vào chế độ Thống kê, chọn kiểu hồi quy, nhập dòng đang chọn.
  - Tên phím lấy từ danh sách `data-action` của `bridge.js`. Bản 880 tự dịch tên qua `KEYMAP`, đổi lời theo `adapt880` có sẵn ở `fix.js`.
  - Nút **Kiểm tra số liệu** gọi `CALC_EMU.ask()`, rồi so `data.mode==='statistics'`, `type`, từng dòng `rows` với bảng (sai số tương đối 1e-6). Báo đúng: dòng thiếu, dòng sai, sai kiểu hồi quy.
  - Số liệu đã khớp thì học sinh tự gõ a, b, r đọc trên máy vào ô.
    - Cổng export không trả về hệ số hồi quy, nên trang tự tính bằng bình phương tối thiểu, tận dụng `NOTEBOOK.fit` hoặc hàm hồi quy của ToánPad chép sang `calc/task.js`.
    - Trang so với kết quả tự tính rồi hiện câu hỏi ý nghĩa (`ask`), ví dụ “b có ý nghĩa vật lí gì?”.
  - Dạng `table`: kiểm tra `data.mode==='table'`, các giá trị `f`, `start`, `end`, `step`.
  - Cổng chưa mở cho origin của trang thì dùng lại lời báo có sẵn trong `emu.js`.
- Tận dụng `CALC_EMU.ask`, `hl()` (`calc/emu.js:25-50`) và kiểu khung hướng dẫn của `EMU_FIX`.

### 3b. Khung máy tính bên phải (`calc/side.js` mới + `core`)
- **Vị trí:** khung `#calcSide` gắn ở trang chính, bên phải `#main` (cùng lớp với thanh phân hệ). Mở khung thì `body.calc-side`; `#main` co lại.
- **Bề rộng:** cố định theo máy, không chia theo tỉ lệ.
  - Tính `w = clamp(340, 0,49 × chiều cao khung bản giả lập + 24, 460)`, ≈ 350 px ở màn 1366×768 và ≈ 440 px ở màn 1920×1080.
  - Đổi cỡ cửa sổ thì tính lại; xuống dưới 1280 px CSS thì tự đóng khung và chuyển sang đường chuyển trang.
- **Đầu khung:**
  - nền xanh dầu của Giả lập (như `.nm-dock[data-k]` của NoteMath), tên model, ô Model;
  - dải hai nút “Chỉ phím” · “Kiểm tra số liệu”;
  - nút Mở toàn trang (chuyển `#may-tinh` kèm `PHS.back`), nút Đóng.
- **Bản giả lập riêng:** iframe thứ hai nạp `emu/<model>/index.html` cùng origin. Không chuyển `#v-may-tinh` như NoteMath, vì chuyển iframe là nạp lại máy.
  - Cổng BITEX chỉ kiểm `event.source === window.parent` nên vẫn trả lời.
  - `CALC_EMU.ask(frame)`, `hl(frame, keys)` nhận khung làm tham số (mặc định `#emuFrame`).
  - Đóng khung thì gỡ iframe; mở lại nạp lại (phép tính đang nhập mất, ghi rõ trong hướng dẫn).
- **Bố cục hai phân hệ theo vùng còn lại** (bắt buộc; đo được: giữ CSS hiện tại thì sân khấu Mô phỏng còn 240 px, cột bàn còn ~250 px).
  - Đặt `container-type:inline-size` cho `#v-mo-phong`, `#v-thi-nghiem`.
  - Các `@media (min-width:1200px)`, `(max-width:820px)`… liên quan bố cục cột trong `mophonghientuong/view.html`, `labcore/view.html` chuyển thành `@container` cùng ngưỡng (giữ `@media` làm dự phòng cho trình duyệt cũ).
  - Mục tiêu: ở 1366×768 có khung, sân khấu Mô phỏng ≥ 500 px, bàn ≥ 580 px, không cuộn ngang.
- **Liên kết với bảng:** khung đang mở theo một nhiệm vụ thì Mô phỏng (vùng 5) và sổ thí nghiệm tô dòng cần nhập, hiện dấu ✓ / ✗ từng dòng sau khi Kiểm tra, và ô a, b, r + câu hỏi ý nghĩa ngay dưới bảng.
- **Chỉ ở Mô phỏng và Thí nghiệm ảo.** Rời phân hệ thì ẩn khung, giữ nhiệm vụ; quay lại thì hiện lại. Không xung đột với khung bên cạnh của NoteMath vì hai phân hệ khác nhau.

### 4. Thí nghiệm ảo → ToánPad và Giả lập (`labcore/notebook.js`, cờ `thinghiem_casio` + cờ mới `thinghiem_toanpad`)
- Chỗ giữ chỗ ở `:53` thành hai nút `data-keep`, dùng được cả sau khi kết thúc:
  - **“Mở trong ToánPad”**: `stat kind:'two'` theo trục đang chọn `ax.x`, `ax.y`, lấy từ `NOTEBOOK.rows` (gồm cột tính), kèm `lab` từ nhãn và đơn vị của cột. Bảng chỉ có một cột số liệu thì gửi `kind:'one'`.
  - **“Xử lí trên máy tính CASIO”**: nhiệm vụ `stat` như mục 3. Kiểu hồi quy mặc định `linear` (vùng khớp đường thẳng của sổ).
- Cả hai nút chỉ có số đo học sinh đã ghi, không có đường lí thuyết. Ẩn ở mức `k6` (KHTN 6 chưa xử lí thống kê). Cần ≥ 2 dòng.
- Cờ mới `thinghiem_toanpad` thêm vào `PHS_FLAGS` để bật / tắt riêng hai hướng.
- `PHS.back.set('thi-nghiem', tên bài)`.
- Áp dụng tự động cho mọi bàn có sổ (khoảng 18 khóa: `ms_dien`, `co_fr`, `co_hk`, `gas_nhiet`, `nb_tia`, `ti_td`, `th_quang`…). Không sửa từng môn.

### 5. Bật cờ, tiếng Anh, tài liệu
- `PHS_FLAGS` mặc định bật `mophong_toanpad`, `mophong_casio`, `thinghiem_casio`, `thinghiem_toanpad`, `stem_toanpad`. Ghi đè bằng `window.PHS_FLAGS` vẫn tắt được.
- Bật `mophong_toanpad` cũng làm hiện lại nút cũ ở `mophong/lab.js:29,80` và `toan/b_math2.js:161,215`. Phải kiểm tra các nút này có còn hiện trên trang không. Nếu là mã chết thì để nguyên, ghi vào tài liệu.
- Câu mới vào `en.js` của `mophonghientuong`, `labcore`, `calc`, `core`.
- Cập nhật tài liệu:
  - `docs/mo-phong/DAC-TA.md` §5.7, tiêu chí 7;
  - `docs/thi-nghiem/LOI-DO-LUONG.md` mục 3.5;
  - `docs/may-tinh/LIEN-KET-TOANPAD.md` (chiều ngược: nhiệm vụ máy tính);
  - `docs/VIEC-CON-LAI.md`;
  - `CLAUDE.md` (phiên bản 110, bảng module thêm `calc/task.js`).

### 6. STEM: đợt này chỉ gắn cờ
- Thêm cờ `stem_toanpad` (mặc định bật) vào `PHS_FLAGS`; nút `#bxTP` (`stem/stem.js:75,91`) chỉ hiện khi cờ bật. Hành vi hiện tại không đổi.
- Kết nối STEM với ToánPad, Giả lập làm đợt sau, dùng lại khung ở mục 3, 3b; đánh giá chi tiết ở mục B.

Đánh giá ban đầu (đã thay bằng mục B): **kết nối được**, dùng lại nguyên khung nhiệm vụ ở mục 3, không cần cổng BITEX mới.

| Nguồn STEM | Số liệu | Hướng máy tính phù hợp |
|---|---|---|
| Pin trái cây (`stem.js:121-144`) | n quả, U đo | Thống kê `linear` U = a + b·n; b ≈ suất điện động một quả. **Hợp nhất** |
| Hộp giấy không nắp (`stem.js:61-92`) | x, V đo | Máy không có hồi quy bậc ba, nên dùng chế độ Bảng f(x) = x(a − 2x)(b − 2x) tìm x cho V lớn nhất, kiểm tra bằng export `table` |
| Tên lửa nước (`stem.js:95-118`) | 3 biến vào, 1 biến ra | Không hợp: hồi quy một biến không giải thích được. Chỉ so dự đoán – đo |
| Bộ thu nhận dữ liệu (`b_stem.js:150-165`) | tới 2000 điểm theo thời gian | Phải lấy mẫu thưa ≤ 80 dòng. Chỉ hợp với đoạn tuyến tính (vd. nhiệt độ tăng đều) |

Việc tồn đọng của STEM nên làm khi mở đợt sau:
- Nút `#bxTP` (`stem.js:91`) gọi ToánPad mà không có cờ: cần cờ `stem_toanpad`.
- STEM chưa có nút Sao chép bảng.
- NoteMath chưa mở lại được hình nguồn `app:'stem'`.

### 7. Mục Mô phỏng được nhận nút
Danh sách sơ bộ, chốt khi làm; mục nào không có quan hệ để hồi quy thì chỉ gửi ToánPad hoặc không có nút.

Lý / Hóa / Sinh:

| Mục | Hồi quy |
|---|---|
| Chất khí | p – V `inverse` hoặc p – 1/V `linear` |
| Ohm | I – U `linear` |
| Con lắc đơn | T – l `power` |
| Sóng dừng | λ – f `inverse` |
| Young | i – D `linear` |
| Từ trường dòng thẳng | B – r `inverse` |
| Êlectron trong từ trường | r – B `inverse` |
| Khoảng cách phanh | d – v₀ `quad` |
| Phân rã | N – t `exp-e` |
| Điện phân | m – t `linear` |
| Tốc độ phản ứng | v – T `exp-e` |
| Quang hợp | Pn – I: chỉ ToánPad (đường bão hòa) |
| Sinh trưởng vi khuẩn | lgN – t `linear` |

Toán:
- Các mục hàm số ở mục 2 sang ToánPad.
- Mục hàm số và tài chính sang chế độ Bảng của máy tính.
- Mục thống kê sang `1var`.

## Đánh giá bổ sung (01/12/2026, theo yêu cầu của An Yênnn)

### A. Giả lập máy tính hiện ở khung bên phải, không chuyển trang
Đo bằng Chromium trên bản dựng phiên bản 109 trong thư mục tạm.

**1. Khung bản giả lập bị giới hạn theo chiều cao, không theo chiều rộng.**
- fx-580VN X có tỉ lệ 375 : 760 và rộng tối đa 420 px.
- fx-880BTG PLUS có tỉ lệ 506 : 1059, rộng tối đa 380 px.

| Chiều cao khung | Bề rộng máy 580 / 880 | Phím nhỏ nhất 580 / 880 |
|---|---|---|
| 660 px (màn 1366×768) | 324 / 313 px | 30×22 / 30×30 px |
| 860 px | 376–422 / 376–409 px | 35×26 – 39×29 / 36–40 px |
| 900 px (màn 1920×1080) | 442 / 428 px | 41×31 / 41×41 px |

- Khung rộng hơn bề rộng máy chỉ thêm khoảng trống: ở cao 660 px, khung 340 hay 420 px đều cho máy 324 px.
- **Kết luận: khung nên rộng cố định bằng bề rộng máy cộng lề, không chia theo tỉ lệ.**
  - Khoảng 350 px ở màn 1366×768, tức 27 % vùng làm việc (≈ 1 : 3).
  - Khoảng 440 px ở màn 1920×1080, tức 24 % (≈ 1 : 3).
- Tỉ lệ 1/3 của khung bên cạnh NoteMath (chính 2 : khung 1) để thừa 80–170 px.
- Phím ở màn 768 px cao chỉ 22–30 px, dưới mức 44 px khuyến nghị cho màn cảm ứng. Dùng chuột thì được; bấm ngón tay trên màn tương tác thì khó.

**2. Bố cục Mô phỏng và Thí nghiệm ảo hiện đổi theo bề rộng màn hình, không theo bề rộng vùng còn lại.** Chừa khung thì phải sửa phần này.

| Trường hợp (1366×768) | Sân khấu Mô phỏng | Bàn Thí nghiệm ảo |
|---|---|---|
| Không có khung | 600 px | bố cục 3 cột |
| Chừa khung 360 px, giữ CSS hiện tại | **240 px**, không đọc được | **≈ 250 px** cột giữa, bàn bị đẩy xuống |
| Màn thật rộng 1006 px (cùng vùng còn lại) | 514 px | bố cục 2 cột, bàn ≈ 590 px, dùng tốt |

- Vì vậy khi mở khung phải đổi các `@media` của `mophonghientuong/view.html` và `labcore/view.html` thành truy vấn theo vùng chứa (`container queries`), hoặc gắn lớp khi khung mở.
- Khi đó vùng còn lại 932 px dùng được như màn 1006 px.

**3. Ngưỡng dùng khung.**
- Chỉ mở khung khi màn rộng từ khoảng **1280 px CSS** trở lên. Hẹp hơn thì chuyển trang kèm nút Quay lại, như phương án đã duyệt.
- Lưu ý: máy xách tay 1366×768 chạy Windows thường đặt thu phóng 125 %, chỉ còn khoảng 1093 px CSS, nên sẽ rơi vào trường hợp chuyển trang. Đây là thiết lập điển hình, chưa đo trên máy của trường.

**4. Cách làm nếu chọn khung.**
- Khung dùng **một bản giả lập riêng** (iframe thứ hai, cùng origin), không chuyển `#v-may-tinh` như NoteMath, vì chuyển iframe thì máy nạp lại và mất phép tính.
  - Cổng BITEX chỉ kiểm `event.source === window.parent`, nên iframe nào đặt trong trang chính cũng được trả lời.
  - `CALC_EMU.ask` phải nhận khung làm tham số.
- Bảng số liệu và nút Kiểm tra đặt ngay trong Mô phỏng (vùng 5) và sổ thí nghiệm, vì bảng vốn đã ở đó. Khung bên phải chỉ có máy tính và một dải nhỏ “Chỉ phím · Kiểm tra”.
  - Không cần dải nhiệm vụ trong phân hệ Giả lập.
  - Học sinh nhìn bảng bên trái, bấm máy bên phải.

**5. So hai phương án.**
- Khung bên phải:
  - Hợp với thao tác nhập số liệu, vì vừa nhìn bảng vừa bấm.
  - Đổi lại phải sửa CSS hai phân hệ lớn và có thêm một bản giả lập chạy song song (≈ 3 MB).
- Chuyển trang:
  - Ít việc.
  - Nhưng học sinh phải nhớ hoặc chép số liệu sang, nên vẫn cần dải nhiệm vụ trong phân hệ Giả lập.

### B. STEM với Giả lập máy tính và ToánPad

| Nguồn STEM | Sang ToánPad | Sang Giả lập máy tính |
|---|---|---|
| Hộp giấy không nắp (dự án mẫu) | Đã có nút V(x), nhưng chưa có cờ. KHBD đã ghi dùng ToánPad (`stem_khbd.js` dòng 18, 23, 40, 55). Thêm điểm đo V của học sinh (`graphData`) | Chế độ Bảng f(x) = x(a − 2x)(b − 2x), tìm x cho V lớn nhất. Máy không có hồi quy bậc ba |
| Pin trái cây (dự án mẫu) | Thống kê hai biến n – U, hồi quy tuyến tính | **Hợp nhất**: hồi quy tuyến tính, b ≈ suất điện động một quả |
| Tên lửa nước (dự án mẫu) | Điểm tầm xa đo so với dự đoán, đường L theo % nước | Không hợp: ba biến vào, máy chỉ hồi quy một biến |
| Bộ thu nhận dữ liệu (17 bài `kp`: hộp giữ nhiệt, pin mặt trời, tua-bin gió, máng nghiêng, tủ ấp, bình sinh thái…) | **Hợp nhất**: chuỗi số đo theo thời gian thành điểm, hoặc thống kê hai biến (vd. nhiệt độ nguội dần, hồi quy mũ) | Phải lấy mẫu thưa ≤ 80 dòng. Hợp với đoạn tuyến tính hoặc dạng mũ |
| Thước cặp “Đo 5 lần” (dung sai in 3D) | Thống kê một biến | Thống kê `1var` (trung bình, độ lệch chuẩn) |
| Bản vẽ kĩ thuật, IoT, robot | Không cần | Không cần |

Việc chung phải làm cho STEM:
- Gắn cờ `stem_toanpad` / `stem_casio` (nút `#bxTP` đang hiện, không có cờ).
- Thêm Sao chép bảng.
- Dùng chung khung nhiệm vụ máy tính của mục 3 hoặc khung bên phải ở A.

## Tệp chính sẽ sửa
- `plat/modules/core/app.js`: `PHS_FLAGS`, `PHS.back`, nút quay lại trong `SHELL`.
- `plat/modules/mophonghientuong/shell.js`: nút ToánPad / CASIO, dùng `FL`. Thêm trường `toanpad`, `casio` vào `sims_toan.js`, `sims_ly.js`, `sims_moi_*.js`, `sims_sinh.js`, `sims_1.js` và `en.js`.
- `plat/modules/labcore/notebook.js` (`:53`), `en.js`.
- `plat/modules/calc/task.js` (mới), `side.js` (mới, khung bên phải), `emu.js` (`ask`/`hl` nhận khung, mở `task`), `view.html` (dải nhiệm vụ, CSS khung), `module.json`, `en.js`.
- `plat/modules/mophonghientuong/view.html`, `plat/modules/labcore/view.html`: `@media` → `@container`.
- `plat/modules/core/app.js`, `plat/shell.html`: chỗ gắn `#calcSide`, lớp `body.calc-side`.
- `plat/modules/stem/stem.js`: cờ `stem_toanpad` cho `#bxTP`.
- `plat/modules/toanpad/src/08_thong_ke.js` (`lab`), `12_tu_dien_en.js`.
- Kiểm thử, tài liệu: xem bên dưới và mục 5.

## Kiểm thử
- **Sửa kiểm thử đang khẳng định “không có liên kết”**: `t_mophong.js:48-55`, `t_gd6.js:104`, `t_gd3.js:93-95`, `t_gd3b.js`, `t_ui.py:35-38`.
  - Các kiểm thử này giữ nguyên ý nhưng chạy với `addInitScript(() => window.PHS_FLAGS = {mophong_toanpad:false, mophong_casio:false, thinghiem_casio:false, thinghiem_toanpad:false})`.
  - Mục đích: khẳng định tắt cờ thì không còn dấu vết nào.
- **Kiểm thử mới `tests/t_lienket.js`**: máy chủ http, mở cổng bản giả lập cho origin thử như `t_calc_link.js`. Các ca:
  - Mô phỏng Toán → ToánPad: `#flist` có đúng biểu thức.
  - Chất khí ghi 4 lần → ToánPad `#st2Tbl` 4 dòng, `#st2Reg` đúng kiểu, có dòng nhãn.
  - Nút Quay lại về đúng mục, còn tham số và các lần ghi.
  - Khung bên phải ở 1366×768 và 1920×1080: bề rộng ≈ 350 / ≈ 440 px, máy không bị cắt, sân khấu Mô phỏng ≥ 500 px, bàn Thí nghiệm ảo ≥ 580 px, không cuộn ngang; ở 1093 px CSS (1366 thu phóng 125 %) thì chuyển trang có nút Quay lại; đổi cỡ cửa sổ qua ngưỡng thì khung tự đóng.
  - Khung bên phải: cổng trả lời iframe thứ hai, Chỉ phím tô đúng phím trong khung, Kiểm tra số liệu đánh ✓ / ✗ đúng dòng trong bảng Mô phỏng / sổ thí nghiệm; mở toàn trang có nút Quay lại.
  - STEM: tắt cờ `stem_toanpad` thì không có nút `#bxTP`; bật thì như cũ.
  - Mô phỏng → Giả lập (đường chuyển trang): dải nhiệm vụ hiện bảng; Chỉ phím gửi `highlight`; nhập tay bằng sự kiện bấm phím → Kiểm tra số liệu báo khớp; nhập sai một dòng → báo đúng dòng; gõ a, b, r đúng / sai.
  - Bản 880: cùng các ca trên, theo tên phím 880.
  - Thí nghiệm ảo sổ `co_hk` → ToánPad, máy tính; không lộ đường lí thuyết khi chưa kết thúc; mức k6 không có nút.
  - Tắt cờ thì không có nút, không có tin `bitex`.
  - English, giao diện tối, 400 px không cuộn ngang.
- **Kiểm thử đơn vị**: hàm so số liệu, hồi quy của `calc/task.js` bằng `node --test` (`t_calc_task.mjs`), tách thành hàm thuần như `EMU_FIX`.
- **Chạy lại** (vì sửa `core` và `labcore` thì chạy tất cả):
  - `python3 build.py`;
  - toàn bộ `node tests/t_*.js`, `node --test tests/*.mjs`;
  - `python3 tests/t_bench.py`, `t_bench2.py`, `t_ui.py`, `t_ui3.py`, `t_mob.py`, `t_iso.py` (sau `build.py --iso`; tắt module `calc` hoặc `toanpad` thì nút tự ẩn).
- **Xuất bản**: lên artifact `BZEC1GLBMDhzcJxmxRMGnS` kèm `files` theo `dist/kem.json`. Thử thật trên claude.ai rằng cổng trả lời origin của trang.
