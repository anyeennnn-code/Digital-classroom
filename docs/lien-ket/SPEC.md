# Spec: Kết nối Mô phỏng, Thí nghiệm ảo với ToánPad và Giả lập máy tính (`lien-ket`) — V1

*Phiên bản 111 (dự kiến). Theo kế hoạch đã duyệt ngày 01/12/2026: [KE-HOACH.md](KE-HOACH.md). Spec này là căn cứ để làm và nghiệm thu. Chỗ nào khác kế hoạch thì theo spec; chỗ nào chưa rõ thì ghi ở mục Open Questions, chưa tự quyết.*

## Objective

Từ phiên bản 79, Mô phỏng và Thí nghiệm ảo không có đường sang ToánPad và Giả lập máy tính (`PHS_FLAGS` tắt hết). Đợt này bật lại các liên kết đó theo đúng nguyên tắc sư phạm đã thống nhất:

- **ToánPad** nhận hàm số và bảng số liệu để học sinh vẽ, hồi quy, khảo sát tiếp.
- **Giả lập máy tính** dùng để **học sinh tự nhập** số liệu vào máy và xử lí thống kê. Trang chỉ phím cần bấm, đọc lại máy qua cổng BITEX để kiểm tra, rồi hỏi về ý nghĩa của kết quả. Trang không nhập thay học sinh.
- **STEM** đợt này chỉ gắn cờ cho nút ToánPad đang có. Phần kết nối STEM làm đợt sau (bảng đánh giá ở KE-HOACH.md mục B).

### Quyết định của giáo viên (01/12/2026)

| # | Nội dung | Quyết định |
|---|---|---|
| Q1 | Đưa số liệu sang máy tính | Học sinh tự nhập; trang chỉ phím (`highlight`) và kiểm tra lại (`export`). Không đề nghị BITEX thêm lệnh nhập |
| Q2 | Nơi mở ToánPad | Chuyển trang sang `#toan`, có nút **Quay lại** bài đang làm |
| Q3 | Nơi mở Giả lập máy tính | Màn ≥ 1280 px CSS: **khung bên phải** rộng theo máy (khoảng 1/4 vùng làm việc). Màn hẹp hơn: chuyển trang, có nút Quay lại |
| Q4 | Phạm vi | Mô phỏng → ToánPad; Mô phỏng → Giả lập; Thí nghiệm ảo → cả hai; STEM chỉ gắn cờ |

### Câu chuyện người dùng

- Là học sinh lớp 10, tôi mở mô phỏng Chất khí, ghi 5 trạng thái, bấm **Mở trong ToánPad**. ToánPad mở thẻ Thống kê hai biến có 5 dòng p – V, dòng chú thích “x: V (L) · y: p (kPa)”, hồi quy nghịch đảo đã chọn. Tôi bấm **Quay lại: Chất khí** và về đúng mục, còn đủ 5 lần ghi.
- Là học sinh lớp 11 dùng máy 1920×1080, tôi ở mục Định luật Ohm, bấm **Xử lí trên máy tính CASIO**. Máy fx-580VN X hiện ở khung bên phải, dòng đầu trong bảng của tôi được tô sáng. Bấm **Chỉ phím** thì các phím cần bấm sáng lần lượt. Nhập xong, bấm **Kiểm tra số liệu**: bảng hiện ✓ ở mỗi dòng đúng, ✗ ở dòng 3 tôi gõ nhầm. Sửa xong, tôi gõ a, b, r đọc trên máy, trang báo đúng và hỏi “b có ý nghĩa vật lí gì?”.
- Là học sinh dùng máy 1366×768 thu phóng 125 %, tôi bấm cùng nút đó. Trang chuyển sang Giả lập máy tính, bảng số liệu nằm ngay cạnh máy, có nút **Quay lại: Định luật Ohm**.
- Là học sinh ở Thí nghiệm ảo, tôi đo Hooke 6 lần và bấm **Mở trong ToánPad** trong sổ thí nghiệm. ToánPad nhận đúng 6 lần đo của tôi theo trục đang chọn trong sổ, không có đường lí thuyết.
- Là giáo viên, tôi muốn tắt cả các liên kết này. Đặt `PHS_FLAGS` thì trên trang không còn nút, chữ hay tin nhắn nào về ToánPad, máy tính.

## Yêu cầu chức năng

### F1. Cờ (`core/app.js`)

`PHS_FLAGS` mặc định:

```js
{ mophong_toanpad:true, mophong_casio:true, thinghiem_toanpad:true, thinghiem_casio:true, stem_toanpad:true }
```

- `window.PHS_FLAGS` đặt trước khi trang nạp vẫn ghi đè từng cờ được.
- Cờ tắt thì không có nút, không có chữ, không có khung, không gửi tin `bitex` / `toanpad` từ phân hệ đó (DAC-TA Mô phỏng §5.7).
- `thinghiem_toanpad`, `stem_toanpad` là cờ mới.

### F2. Nút Quay lại (`core/app.js`)

- API:
  - `PHS.back.set(hash, nhãn)` ghi `{hash, label}` vào biến trong bộ nhớ và `store 'back'`;
  - `PHS.back.get()`, `PHS.back.clear()`.
- Đầu phân hệ `#v-toan` và `#v-may-tinh` có nút `.btn` “← Quay lại: <nhãn>” khi `back` có giá trị. Nút do `SHELL` thêm mỗi lần mở phân hệ.
- Bấm nút: đặt `location.hash = hash`, rồi `clear()`.
- Vào ToánPad hoặc Giả lập từ thanh phân hệ mà `back` còn giá trị cũ thì vẫn hiện nút. Giá trị bị thay khi có lần gửi mới và bị xóa khi bấm.
- Quay lại phải về đúng chỗ:
  - Mô phỏng: đúng mục, tham số, các lần ghi, màn (Quan sát / Giải thích / Vận dụng).
  - Thí nghiệm ảo: đúng bài, bàn, sổ.
  - Nếu `ONHIDE` của phân hệ làm mất trạng thái thì lưu tạm trước khi rời (xem Open Questions O1).

### F3. Mô phỏng → ToánPad (`mophonghientuong/shell.js`, `sims_*.js`)

- **Hợp đồng mục:** thêm trường tùy chọn
  ```js
  toanpad(p, recs, lv) → Array<tinNhắnToánPad> | {need:n} | null
  ```
  - `p`: tham số hiện tại;
  - `recs`: `S.recs` (số thô, không phải chuỗi đã định dạng);
  - `lv`: mức lớp.
  - Trả về `{need:n}` khi chưa đủ số lần ghi.
- **Nút:** `.btn.go#mp2TP` “Mở trong ToánPad”, đặt cạnh `#mp2NM`, vẽ cùng chỗ với `#mp2Link`. Nút chỉ hiện khi đủ bốn điều kiện:
  - `FL().mophong_toanpad`;
  - có `window.TOANPAD`;
  - mục có `toanpad`;
  - không ở mức THCS chỉ định tính (`lv.thcs` và mục không có `toan:true`).
- **Bấm nút:**
  - Hàm trả `{need:n}`: báo “Cần ít nhất n lần ghi.” và không chuyển trang.
  - Có tin nhắn: `PHS.back.set('mo-phong', tên mục)`, rồi lần lượt `toToanPad(m)`.
- **Mục Toán:**

  | Nhóm mục | Tin nhắn |
  |---|---|
  | Hàm bậc hai, mũ – lôgarit, cực trị bậc ba (kèm y′), đường tròn lượng giác, cát tuyến – tiếp tuyến, tổng Riemann, hộp không nắp, quy hoạch tuyến tính, khẩu phần | `{toanpad:'graph', expr}` cho từng đường, dùng tham số đang chọn và miền `| a<x<b` khi có |
  | Lãi đơn – lãi kép, trả góp | `{toanpad:'graphData', funcs:[], points:[…]}` theo n |
  | Lăng trụ – chóp, trụ – nón – cầu | `{toanpad:'tab', tab:'solid'}` |
  | Xác suất `toan.xs.*`, thống kê `toan.tk.*` | `{toanpad:'stat', kind:'one', rows:[[x,0,f]…]}` |

  Biểu thức gửi đi phải vẽ được trong ToánPad. Kiểm bằng cách đọc `#flist input` sau khi gửi.
- **Mục Lý / Hóa / Sinh có bảng ghi:**
  - Gửi `{toanpad:'stat', kind:'two', rows:[[x,y,1]…], reg, lab:{x,y}}`.
  - Kèm `{toanpad:'graphData', funcs:[đường mô hình]}` khi mô hình có công thức đóng.
  - Cần ít nhất 3 lần ghi.
  - Danh sách mục và kiểu hồi quy dự kiến (khóa `REGS` của ToánPad):

  | Mục | x | y | `reg` | Đường mô hình |
  |---|---|---|---|---|
  | Chất khí `ly.nhiet.khi-ap-suat` | V | p | `inv` | p = (pV)/V |
  | Ohm `ly.dien.dinh-luat-ohm` | U | I | `lin` | I = U/R |
  | Con lắc đơn `ly.song.con-lac-don` | l | T | `pow` | T = 2π√(l/g) |
  | Sóng dừng `ly.song.song-dung` | f | λ | `inv` | λ = v/f |
  | Young `ly.song.giao-thoa-young` | D | i | `lin` | i = λD/a |
  | Từ trường dòng thẳng `ly.truong.tu-truong-dong-thang` | r | B | `inv` | B = 2·10⁻⁷ I/r |
  | Êlectron trong từ trường `ly.truong.electron-tu-truong` | B | r | `inv` | — |
  | Khoảng cách phanh `ly.co.toc-do-phanh` | v₀ | d | `quad` | — |
  | Phân rã `ly.hn.phan-ra` | t | N | `exp` | — |
  | Điện phân `hoa.dh.dien-phan` | t | m | `lin` | — |
  | Tốc độ phản ứng `hoa.ts.toc-do-phan-ung` | T | v | `exp` | — |
  | Quang hợp `sinh.tdc.quang-hop` | I | Pn | (không chọn) | — |
  | Sinh trưởng vi khuẩn `sinh.vs.sinh-truong-vi-khuan` | t | lgN | `lin` | — |

  Cột x, y phải đối chiếu với `rec.cols` thật của từng mục khi làm. Cột không có thì bỏ mục đó và ghi vào TIEN-DO.
- **ToánPad** (`toanpad/src/08_thong_ke.js`, `statImport`):
  - nhận thêm `lab:{x,y}`, hiện thành dòng chú thích `.st-lab` phía trên bảng hai biến;
  - nhập số liệu mới thì thay chú thích, sửa tay số liệu thì không xóa;
  - thêm bản dịch tiếng Anh vào `12_tu_dien_en.js`;
  - không sửa bộ nghe trong `build.py` / `build.ps1`.

### F4. Lõi nhiệm vụ máy tính (`calc/task.js`, mới)

**Hàm thuần** `window.CALC_TASK` (chạy được trong Node):

| Hàm | Việc |
|---|---|
| `norm(task)` | Kiểm và chuẩn hóa nhiệm vụ: bỏ dòng không phải số; hai biến quá 80 dòng (một biến quá 160) thì cắt và trả `trimmed` |
| `regress(rows, reg)` | Bình phương tối thiểu cho `linear`, `quad`, `log`, `exp-e`, `exp-ab`, `power`, `inverse`, trả `{a, b, c?, r?}` theo đúng dạng của máy (`STATISTICS_TYPES`) |
| `compare(task, data)` | So với `data` của cổng export. Trả `{ok, mode, type, rows:[{i, ok, got, want}], missing, extra}`; sai số tương đối 1e-6, số 0 so tuyệt đối 1e-9 |
| `checkCoef(task, {a,b,r})` | So số học sinh gõ (nhận dấu phẩy) với `regress`, theo 3 chữ số có nghĩa. Trả từng hệ số đúng / sai |
| `keySteps(task, model, i)` | Danh sách bước `{text, keys}` để vào Thống kê, chọn kiểu, nhập dòng i. Tên phím theo bản 580; bản 880 tự dịch qua `KEYMAP`, lời theo `adapt880` của `fix.js` |

**Dạng nhiệm vụ:**

```js
{ kind:'stat', title, cols:[nhãn x, nhãn y?], rows:[[x,y?]…],
  reg:'1var'|'linear'|'quad'|'log'|'exp-e'|'exp-ab'|'power'|'inverse', ask }
{ kind:'table', title, f, start, end, step, ask }
```

- `ask` là câu hỏi về ý nghĩa kết quả, hiện sau khi hệ số đúng.
- Với `kind:'table'`, `compare` so `mode==='table'`, `f`, `start`, `end`, `step`.

**API giao diện:** `CALC_EMU.task(task, {from, label, host})` và `CALC_EMU.taskClose()`.

- `host` là phần tử bảng ở phân hệ gọi. Có `host` thì tô dòng, gắn ✓ / ✗ và ô a, b, r ngay dưới bảng đó.
- Chọn đường:
  - màn ≥ 1280 px CSS và `#calcSide` dùng được → F5;
  - ngược lại → F6.

**Kiểm tra số liệu:**
- Gọi `CALC_EMU.ask(frame)`.
- Không có trả lời: dùng lại lời báo cổng chưa mở (kèm `location.origin`).
- Máy ở chế độ khác: “Máy chưa ở chế độ Thống kê.”
- Sai kiểu hồi quy: nêu kiểu cần chọn.
- Thiếu dòng hoặc thừa dòng: nêu số dòng.
- Sai dòng: đánh ✗ đúng dòng, chú thích “máy: …, cần: …”.
- Số liệu khớp: hiện ô a, b, (c), r để học sinh gõ số đọc trên máy, rồi kiểm bằng `checkCoef`.

**Phím:** `{bitex:'highlight', keys}` gửi tới đúng khung đang dùng.
- `hl(frame, keys)`, `keys=[]` để tắt.
- Đóng nhiệm vụ thì tắt tô sáng.

### F5. Khung máy tính bên phải (`calc/side.js`, mới)

- **Vị trí:** phần tử `aside#calcSide` cạnh `#main` trong `plat/shell.html`.
  - Mở khung: `body.calc-side`; `#main` co bớt đúng bề rộng khung.
  - Khung cao hết màn hình, dính khi cuộn.
- **Bề rộng:**
  - Tính `w = clamp(340, round(0.49 × hFrame) + 24, 460)` px, với `hFrame` là chiều cao vùng iframe (màn hình trừ đầu khung, dải nút).
  - Đo trên bản 109: ≈ 350 px ở 1366×768, ≈ 440 px ở 1920×1080.
  - Đổi cỡ cửa sổ thì tính lại. Xuống dưới 1280 px CSS thì đóng khung, giữ nhiệm vụ và chuyển sang đường F6.
- **Đầu khung:**
  - Nền xanh dầu của Giả lập (như `.nm-dock[data-k="calc"]`), ô biểu tượng, tên model, ô Model (dùng `EMU_MODELS`, nhớ `calc.model`).
  - Nút **Mở toàn trang**: chuyển `#may-tinh` kèm `PHS.back`.
  - Nút **Đóng**: `CALC_EMU.taskClose()`.
  - Dải nút: **Chỉ phím** · **Kiểm tra số liệu**.
- **Bản giả lập riêng:**
  - `iframe#calcSideFrame` nạp `emu/<model>/index.html`, cùng origin với trang.
  - Không chuyển `#v-may-tinh` (chuyển iframe là nạp lại máy).
  - Cổng BITEX chỉ kiểm `event.source === window.parent` nên trả lời khung này.
  - Đóng khung thì gỡ `src`; mở lại là nạp lại máy. Hướng dẫn ghi rõ phép tính đang nhập sẽ mất.
- **Phân hệ:** khung chỉ hiện ở `#mo-phong` và `#thi-nghiem`.
  - Rời phân hệ thì ẩn khung, giữ nhiệm vụ và iframe; quay lại thì hiện lại.
  - Đổi mục / bài trong phân hệ thì đóng nhiệm vụ (bảng cũ không còn).
- **Bố cục hai phân hệ** (bắt buộc; đo được: giữ CSS hiện tại thì sân khấu Mô phỏng còn 240 px, cột bàn khoảng 250 px):
  - `#v-mo-phong`, `#v-thi-nghiem` đặt `container-type:inline-size`, `container-name:view`.
  - Các `@media` quyết định số cột trong `mophonghientuong/view.html` và `labcore/view.html` có thêm `@container view (…)` cùng ngưỡng.
  - Khi khung đóng, kết quả phải giống hệt hiện tại.
- **Giao diện sáng / tối:** dùng token có sẵn.
- **Tiếng Anh:** mọi câu mới có trong `calc/en.js`.

### F6. Đường chuyển trang của Giả lập (`calc/view.html`, `task.js`)

- `PHS.back.set(from, label)`, `location.hash='may-tinh'`.
- Phân hệ Giả lập hiện **dải nhiệm vụ** `#emuTask` cạnh `#emuHost` (≤ 900 px xếp dưới), gồm:
  - tên bài, bảng số liệu (dòng đang nhập tô sáng);
  - nút Chỉ phím, Kiểm tra số liệu;
  - ô a, b, r; câu hỏi ý nghĩa; nút Đóng nhiệm vụ.
- Kiểm tra dùng `#emuFrame`.

### F7. Mô phỏng → Giả lập (`shell.js`, `sims_*.js`)

- **Hợp đồng:** `casio(p, recs, lv) → task | {need:n} | null`.
- **Nút:** `.btn.go#mp2CS` “Xử lí trên máy tính CASIO”. Điều kiện hiện như F3, thay cờ `mophong_casio` và `window.CALC_EMU`.
- **Mục áp dụng:**
  - Lý / Hóa / Sinh: cùng bảng ở F3. Đổi khóa hồi quy sang tên của máy: `lin→linear`, `inv→inverse`, `pow→power`, `exp→exp-e`, `quad→quad`. Mục Quang hợp không có nút máy tính (không có dạng hồi quy phù hợp).
  - Toán hàm số, tài chính: `kind:'table'`.
  - Toán thống kê: `reg:'1var'`.
- **Câu hỏi ý nghĩa:** mỗi mục viết một câu `ask`. Ví dụ Ohm: “Hệ số b của đường y = a + bx có ý nghĩa gì với dây dẫn?”
- **Bảng tô dòng:** bảng các lần ghi của vùng 5 (`host`).

### F8. Thí nghiệm ảo (`labcore/notebook.js`)

- **Nút:** chỗ giữ chỗ ở dòng 53 thành hai nút `data-keep` (vẫn dùng được sau khi Kết thúc):
  - `[data-nb-tp]` “Mở trong ToánPad”, theo cờ `thinghiem_toanpad`:
    - lấy `NOTEBOOK.rows(s,key,cfg)`, trục `ax.x`, `ax.y`;
    - gửi `stat kind:'two', reg:'lin'`, `lab` từ nhãn và đơn vị cột;
    - sổ chỉ có một cột số thì gửi `kind:'one'`.
  - `[data-nb-cs]` “Xử lí trên máy tính CASIO”, theo cờ `thinghiem_casio`: nhiệm vụ `stat`, `reg:'linear'`, `host` là bảng của sổ.
- **Điều kiện hiện:**
  - ít nhất 2 dòng;
  - mức khác `k6`;
  - có `window.TOANPAD` / `window.CALC_EMU`.
- **Chỉ số đo của học sinh:** không kèm đường lí thuyết, giá trị tham khảo hay đáp án, kể cả khi đã kết thúc.
- `PHS.back.set('thi-nghiem', tên bài)`.
- Áp dụng cho mọi bàn có sổ; không sửa từng môn.

### F9. STEM (`stem/stem.js`)

- Nút `#bxTP` chỉ hiện khi `PHS_FLAGS.stem_toanpad`.
- Mặc định bật, hành vi không đổi.

## Tệp sửa

| Tệp | Việc |
|---|---|
| `plat/modules/core/app.js` | F1, F2 |
| `plat/shell.html` | `aside#calcSide`, CSS `body.calc-side` |
| `plat/modules/calc/task.js` (mới) | F4; thêm vào `module.json` trước `emu.js` |
| `plat/modules/calc/side.js` (mới) | F5; sau `emu.js` |
| `plat/modules/calc/emu.js` | `ask(frame)`, `hl(frame,keys)`, mở `task`, `taskClose` |
| `plat/modules/calc/view.html` | `#emuTask`, CSS |
| `plat/modules/calc/en.js`, `module.json` | câu mới; `tests` |
| `plat/modules/mophonghientuong/shell.js` | F3, F7 |
| `plat/modules/mophonghientuong/sims_*.js`, `sims_1.js` | trường `toanpad`, `casio` của từng mục |
| `plat/modules/mophonghientuong/view.html`, `en.js` | `@container`, câu mới |
| `plat/modules/labcore/notebook.js`, `view.html`, `en.js` | F8, `@container` |
| `plat/modules/stem/stem.js` | F9 |
| `plat/modules/toanpad/src/08_thong_ke.js`, `12_tu_dien_en.js` | `lab` |
| `docs/mo-phong/DAC-TA.md` §5.7, `docs/thi-nghiem/LOI-DO-LUONG.md` §3.5, `docs/may-tinh/LIEN-KET-TOANPAD.md`, `docs/VIEC-CON-LAI.md`, `CLAUDE.md` | tài liệu |

Không sửa: tệp trong `calc/emu/` (đồng bộ từ BITEX), `build.py` / `build.ps1` (không có loại tin nhắn ToánPad mới).

## Testing Strategy

**Hàm thuần** — `tests/t_calc_task.mjs` (`node --test`):
- `regress` với số liệu biết trước cho cả 7 kiểu. Ca vàng tính tay hoặc so với `fit` của NOTEBOOK cho `linear`.
- `compare`:
  - khớp hết;
  - sai một dòng (đúng chỉ số);
  - thiếu dòng, thừa dòng;
  - sai kiểu;
  - sai chế độ.
  Dữ liệu `data` theo đúng định dạng export thật (lấy mẫu từ `t_calc_link.mjs`).
- `checkCoef`: nhận dấu phẩy, dấu “−”; sai ở chữ số có nghĩa thứ 3.
- `norm`: cắt 80 dòng.
- `keySteps`: bản 880 đổi tên phím.

**Trình duyệt** — `tests/t_lienket.js`:
- Máy chủ http cục bộ; mở cổng bản giả lập cho origin thử như `t_calc_link.js` (bản sao tạm hoặc đổi thẻ meta khi phục vụ).
- Mô phỏng Toán (hàm bậc hai) → ToánPad: `#flist` có biểu thức đúng tham số.
- Chất khí ghi 4 lần → ToánPad:
  - `#st2Tbl` có 4 dòng, `#st2Reg` chọn `inv`, có `.st-lab`.
  - Quay lại về đúng mục, còn 4 lần ghi.
- Thí nghiệm ảo, sổ `co_hk`:
  - có 3 lần đo → ToánPad đúng 3 dòng;
  - chưa kết thúc thì không có đường lí thuyết;
  - mức k6 (bàn Phòng thực hành) không có nút.
- Khung bên phải, ở 1366×768 và 1920×1080:
  - bề rộng 340–360 / 430–460 px;
  - máy nằm trọn trong khung;
  - sân khấu Mô phỏng ≥ 500 px, bàn Thí nghiệm ảo ≥ 580 px;
  - `scrollWidth ≤ clientWidth`.
- Khung bên phải, thao tác:
  - Chỉ phím trả `highlight` có `keys > 0`;
  - nhập số liệu bằng bấm phím thật trong khung → Kiểm tra ✓ mọi dòng;
  - sửa một dòng sai → ✗ đúng dòng;
  - gõ a, b, r đúng / sai.
  - Làm cho cả fx-580VN X và fx-880BTG PLUS.
- Ở 1093 px CSS:
  - chuyển trang `#may-tinh`, có `#emuTask` và nút Quay lại;
  - thu cửa sổ từ 1400 xuống 1200 px khi khung đang mở thì khung đóng.
- Tắt cờ (`addInitScript` đặt `window.PHS_FLAGS` với mọi cờ false):
  - không có `#mp2TP`, `#mp2CS`, `[data-nb-tp]`, `[data-nb-cs]`, `#bxTP`, `#calcSide` hiện;
  - không có tin `bitex`, không gọi `toToanPad`.
- English, giao diện tối, 400 px không cuộn ngang.

**Sửa kiểm thử cũ** đang khẳng định “không có liên kết”: `t_mophong.js:48-55`, `t_gd6.js:104`, `t_gd3.js:93-95`, `t_gd3b.js:13`, `t_ui.py:35-38`.
- Giữ nguyên ý nhưng chạy với mọi cờ tắt.
- Ghi chú trong tệp: kiểm thử này kiểm “tắt cờ thì không có dấu vết”.

**Chạy toàn bộ** (sửa `core`, `labcore`):
- `python3 build.py`;
- mọi `node tests/t_*.js`, `node --test tests/*.mjs`;
- `t_bench.py`, `t_bench2.py`, `t_ui.py`, `t_ui3.py`, `t_mob.py`;
- `build.py --iso` + `t_iso.py`. Tắt `calc` hoặc `toanpad` thì nút tương ứng tự ẩn, phân hệ kia vẫn chạy.

## Success Criteria

1. Bật cờ:
   - Mọi mục trong bảng F3 có nút ToánPad.
   - Mọi mục trong bảng F7 có nút máy tính.
   - Mọi sổ thí nghiệm (trừ k6) có hai nút khi đủ 2 dòng.
2. Số gửi sang ToánPad / so với máy là số thô của mô hình hoặc của lần đo, không phải chuỗi đã làm tròn.
3. Trang không ghi gì vào bản giả lập ngoài lệnh `highlight`. Không bấm phím thay, không ghi localStorage của bản giả lập.
4. Khung bên phải đúng bề rộng và bố cục ở hai cỡ màn đo. Khung đóng thì Mô phỏng, Thí nghiệm ảo giống hệt phiên bản 109 (so ảnh chụp ở 1366 và 1920).
5. Tắt cờ thì không còn dấu vết nào (kiểm bằng quét DOM + chặn tin nhắn).
6. Mọi kiểm thử cũ và mới đạt. Sổ lỗi `PHS` trống khi bấm mọi nút mới.
7. Đúng ở sáng / tối, English, 400 px.

## Boundaries

- **Luôn:**
  - theo `CLAUDE.md` (văn phong, đơn vị SI có dấu cách, không emoji, token màu);
  - mỗi câu giao diện mới có bản tiếng Anh;
  - gọi sang module khác luôn kiểm `window.X` trước.
- **Hỏi trước:**
  - thêm hoặc bớt mục khỏi bảng F3 / F7;
  - đổi kiểu hồi quy;
  - đổi ngưỡng 1280 px hoặc công thức bề rộng;
  - viết câu `ask` có nội dung kiến thức ngoài YCCĐ của mục.
- **Không bao giờ:**
  - sửa tay `calc/emu/`;
  - giả lập bấm phím hay ghi dữ liệu vào bản giả lập (trừ trong kiểm thử);
  - đưa đường lí thuyết hoặc đáp án của Thí nghiệm ảo sang phân hệ khác;
  - để nút mờ hay chữ “sắp có” khi cờ tắt.

## Out of Scope (Deferred)

- Kết nối STEM với ToánPad, Giả lập (pin trái cây, bộ thu nhận dữ liệu, hộp giấy, thước cặp), nút Sao chép bảng của STEM, cờ `stem_casio` (KE-HOACH mục B).
- Khung ToánPad bên phải trong Mô phỏng / Thí nghiệm ảo (giáo viên chọn chuyển trang).
- Lệnh nhập dữ liệu vào máy (`{bitex:'import'}`) — không đề nghị BITEX.
- Đọc hệ số hồi quy trực tiếp từ máy (cổng export không có).
- NoteMath mở lại hình nguồn `app:'stem'`.

## Open Questions

Mỗi câu ghi cách xử lí tạm khi làm.

- **O1.** `ONHIDE` của Mô phỏng có giữ `MPS2.state` (mục, tham số, các lần ghi) khi chuyển sang `#toan` rồi quay lại không? Làm bước đầu tiên là kiểm. Nếu mất thì lưu tạm `{id, cfg, recs}` vào biến trong bộ nhớ trước khi rời và khôi phục ở `ONSHOW`. Không ghi store vì các lần ghi không thuộc cấu hình đã lưu.
- **O2.** Tên phím để chỉ đường vào chế độ Thống kê, chọn kiểu, nhập ô trên fx-580VN X và fx-880BTG PLUS: lấy từ `data-action` / `data-digit` / `data-shift-action` của `#keypad` và `KEYMAP` của bản 880. Khi làm phải liệt kê và thử từng bước trên bản giả lập thật. Bước nào không tô được thì chỉ ghi lời, không bỏ bước.
- **O3.** ~~Có cần nút “Phóng to máy” trên màn tương tác không?~~ Giáo viên trả lời 01/12/2026: không cần, vì nút Toàn trang ở đầu khung đã chuyển sang Giả lập máy tính toàn trang.
- **O4.** Câu hỏi ý nghĩa (`ask`) của từng mục: Claude soạn theo YCCĐ của mục. Giáo viên duyệt danh sách trước khi xuất bản. **Đã duyệt 01/12/2026: 19 câu giữ nguyên.**
- **O5.** Bàn Thí nghiệm ảo có nhiều sổ (vd. `ms_dien` và `ms_xc`) cùng mở khung máy tính: mỗi lần chỉ một nhiệm vụ. Mở nhiệm vụ mới thì thay nhiệm vụ cũ, có báo.
