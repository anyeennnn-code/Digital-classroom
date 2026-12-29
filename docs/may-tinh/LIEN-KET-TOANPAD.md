# Liên kết Giả lập máy tính với ToánPad

Ngày 10/11/2026 (phiên bản 42). Giáo viên chọn hướng (a): **BITEX thêm cổng xuất dữ liệu vào repo `bitexedu/emulator580`**; Phòng Học Số chỉ đọc dữ liệu qua cổng đó, không đọc trạng thái bên trong bản giả lập. Gửi bảng giá trị sang ToánPad thì **vẽ cả đường f(x) lẫn các điểm**.

## Tình trạng

| Giai đoạn | Nội dung | Tình trạng |
|---|---|---|
| 1. Dạng dữ liệu trao đổi | `CONG-XUAT-DU-LIEU.md` (phiên bản định dạng `v: 1`) | Xong |
| 2. Cổng xuất trên bản giả lập | BITEX đã đưa vào repo (PR #1, commit `681e677`): `bridge.js`, `engine.exportData`, lệnh `hello`; cổng chỉ mở cho origin khai báo lúc đóng gói (`BITEX_EXPORT_ORIGINS`) | Xong phía BITEX; Phòng Học Số đã đồng bộ (phiên bản 50) và khai báo origin của trang trên claude.ai `https://557b50d1-da9b-4161-a92c-fc68e415b0e7.frame.claudeusercontent.com` (phiên bản 51) |
| 3. Chuyển cách viết | `plat/modules/calc/link.js` (`EMU_LINK.toTP`, `plan`): log cơ số, log10, căn, lượng giác theo độ/grad đổi về radian | Xong |
| 4. Nút Gửi sang ToánPad | Thanh của Giả lập máy tính; ToánPad nhận `graphData` (đường f, g và các điểm, khung nhìn vừa điểm), `stat` (một biến, hai biến, dạng hồi quy), `cas` (biểu thức) | Xong |
| 5. Hiển thị song song | Trong NoteMath, gửi từ khung Máy tính thì khung bên cạnh chuyển sang ToánPad | Xong |
| 6. Kiểm thử | `tests/t_calc_link.mjs` (11), `tests/t_calc_link.js` (24; bản sao tạm mở cổng cho origin máy chủ kiểm thử, áp bản vá Phương trình) | Xong |
| 7. Phương trình, Bất phương trình → ToánPad | Xong và chạy trên trang (phiên bản 53): bản giả lập đóng gói từ nhánh `xuat-phuong-trinh-bat-phuong-trinh` (commit `4db7d14`) | **Còn:** đưa nhánh lên repo BITEX (phiên chưa đẩy được, xem mục Bất phương trình) |

Khi bản giả lập đang dùng chưa có cổng, nút vẫn hiện; bấm thì báo “Bản giả lập này chưa hỗ trợ gửi số liệu sang ToánPad (cần bản cập nhật của BITEX)”.

## Khai báo origin (bắt buộc để nút chạy trên claude.ai)

Cổng của BITEX mặc định tắt và chỉ trả lời trang có origin nằm trong danh sách khai báo lúc đóng gói. Khi chưa khai báo, bấm Gửi sang ToánPad sẽ báo “cổng xuất dữ liệu của BITEX chưa mở cho địa chỉ của trang này” kèm **địa chỉ trang** (origin). Lấy địa chỉ đó rồi đóng gói lại:

```
BITEX_EXPORT_ORIGINS='https://…' python3 tools/emu_sync.py fx580vnx
```

Tài liệu của BITEX ghi danh sách này là các origin “được BITEX phê duyệt”, nên báo BITEX địa chỉ đã khai báo. Danh sách đang dùng ghi ở `plat/modules/calc/emu/fx580vnx/NGUON.json` (mục `exportOrigins`).

Origin đang khai báo (16/11/2026): `https://557b50d1-da9b-4161-a92c-fc68e415b0e7.frame.claudeusercontent.com` (origin của artifact Phòng Học Số; mỗi artifact có origin riêng, không đổi khi xuất bản lại cùng đường dẫn). Lần sau đồng bộ bản giả lập phải đặt lại biến này, nếu không cổng sẽ tắt.

## Việc của BITEX (đã xong 11/11/2026)

Trong repo `emulator580`: `git am emulator580-cong-xuat-du-lieu.patch` (hoặc chép tay theo bản vá), chạy `node --test bridge.test.js`, `node run-tests.js`, `node check-engine-isolation.js` (bản vá không đổi kết quả hai lệnh sau: 4 FAIL Solve có sẵn trước đó, isolation 0 FAIL).

## Sau khi BITEX cập nhật

Trong `plat`: `python3 tools/emu_sync.py fx580vnx` → `python3 build.py` → `node tests/t_calc_emu.js`, `node tests/t_calc_link.js` → xuất bản. Có thể bỏ bước áp bản vá trong `t_calc_link.js` khi bản giả lập đã có `bridge.js`.

## Phương trình (16/11/2026)

Giáo viên yêu cầu gửi mode Phương trình (MENU → Equation/Func) sang ToánPad để vẽ đồ thị. Cổng của BITEX (681e677) chưa xuất mode này nên cần BITEX thêm `exportData()` cho handler Phương trình.

- **Bản vá cho BITEX**: `docs/may-tinh/emulator580-xuat-phuong-trinh.patch` (một commit, dùng `git am`): `engine.js` thêm `exportData()` trong `createEquationHandler` (kiểu, hệ số đã đăng ký; ở màn hình nghiệm thêm nghiệm `{label, re, im}` và đỉnh / cực trị `{kind, x, y}`; `message` khi hệ suy biến hoặc không có nghiệm thực); `bridge.js` thêm `'equation'` vào `features`; `bridge.test.js` 4 ca (bậc 2, bậc 2 nghiệm phức, bậc 3 có cực trị, hệ 2 ẩn và hệ vô nghiệm); `docs/CONG-XUAT-DU-LIEU.md` mục Phương trình. `node --test bridge.test.js` 15/15; `node run-tests.js` vẫn 4 FAIL Solve có sẵn từ trước (không liên quan). Định dạng giữ `v: 1` vì chỉ thêm mode, không đổi dữ liệu mode cũ. Nhánh `xuat-phuong-trinh` trong bản clone `/home/user/bitexedu/emulator580`, **chưa đẩy lên** (phiên làm việc chỉ có quyền đọc repo của BITEX).
- **Phòng Học Số** (`calc/link.js`, `plan`): đa thức bậc 2–4 → Đồ thị `y = đa thức` (hệ số viết gọn, vd. `x^2-3x+2`), các điểm nghiệm thực trên Ox, đỉnh parabol (bậc 2) hoặc cực đại – cực tiểu (bậc 3); chưa bấm giải thì chỉ có đường và nhắc bấm = rồi gửi lại. Hệ 2 ẩn → hai đường thẳng dạng `x+y=3` (cả đường thẳng đứng) và giao điểm. Hệ 3 ẩn → Hình không gian, hình trống mới: mặt phẳng (P), (Q), (R) và giao điểm I (`{toanpad:'solid', fresh, cmds}`, `solidImport` trong `toanpad/src/05b_oxyz.js`, hoàn tác được về hình trước). Hệ vô nghiệm / vô số nghiệm: vẫn vẽ, không có giao điểm, báo rõ. Hệ 4 ẩn: báo không vẽ được. Bản giả lập chưa có bản vá: báo “Bản giả lập hiện tại chưa xuất dữ liệu Phương trình…”.
- ToánPad – Đồ thị tối đa 8 dòng: nhận số liệu mới mà thiếu chỗ thì bỏ các dòng cũ nhất trước (trước đây `addFunc` bỏ dòng mới nhất nên lần gửi sau mất điểm).
- 16/11/2026: BITEX đã tải tệp bản vá lên repo (commit `7d1cfa8`, `docs/emulator580-xuat-phuong-trinh.patch`) nhưng **chưa áp vào mã** (`engine.js`, `bridge.js` không đổi). Đồng bộ lên `7d1cfa8`: các tệp bản giả lập giống hệt bản 681e677, chỉ `NGUON.json` đổi số commit; mode Phương trình vẫn chưa xuất được. BITEX cần chạy `git am docs/emulator580-xuat-phuong-trinh.patch` (hoặc `git apply`) rồi commit.
- **Khi BITEX đưa bản vá vào repo**: `BITEX_EXPORT_ORIGINS='https://557b50d1-da9b-4161-a92c-fc68e415b0e7.frame.claudeusercontent.com' python3 tools/emu_sync.py fx580vnx` → `python3 build.py` → `node tests/t_calc_link.js` (tự bỏ bước áp bản vá khi `bridge.js` đã có `'equation'`) → xuất bản.

## Bất phương trình và đẩy lên repo BITEX (16/11/2026)

BITEX chia sẻ quyền repo cho giáo viên. Trong bản clone `/home/user/emulator580`, nhánh `xuat-phuong-trinh-bat-phuong-trinh` gồm 2 commit trên `7d1cfa8`: (1) áp bản vá Phương trình (`git am docs/emulator580-xuat-phuong-trinh.patch`); (2) `exportData()` cho handler Bất phương trình (`type` `poly<bậc>-gt|lt|ge|le` hoặc null ở màn chọn, `degree`, `relation`, `symbol`, `coefficients`, `solved`, `result` = `{kind:'all'|'none'}` hoặc `{kind:'set', segments:[{low, high, includeLow, includeHigh}]}`, vô cực là `null`), `'inequality'` trong `features`, 1 ca kiểm thử, mục trong đặc tả. `node --test bridge.test.js` 16/16, `node run-tests.js` 4 FAIL Solve có sẵn, isolation 0 FAIL. Bản vá dạng tệp: `docs/may-tinh/emulator580-xuat-phuong-trinh-bat-phuong-trinh.patch` (2 commit, `git am`).

**Đẩy lên GitHub bị từ chối (403)**: quyền của tài khoản giáo viên chưa đủ — Claude cần ứng dụng Claude GitHub App được cài cho tổ chức/tài khoản `bitexedu` (chủ repo cài ở https://github.com/apps/claude/installations/select_target), hoặc giáo viên kết nối lại GitHub ở https://claude.ai/connect-github. Khi có quyền: `git -C /home/user/emulator580 push -u origin xuat-phuong-trinh-bat-phuong-trinh`, mở PR. Hoặc BITEX tự `git am` tệp bản vá trên.

Trong lúc chờ, Phòng Học Số đóng gói bản giả lập từ nhánh này (`emu_sync.py fx580vnx /home/user/emulator580`, `NGUON.json` ghi commit `4db7d14`); BITEX đưa vào repo (cùng nội dung) thì đồng bộ lại như thường.

Phòng Học Số: Bất phương trình → Đồ thị: `y = đa thức`, dòng bất phương trình một ẩn (vd. `x^2-3x+2>0`; ToánPad gạch miền không phải nghiệm và ghi tập nghiệm S, đường biên nét đứt khi bất phương trình ngặt), các đầu mút trên Ox; chưa giải vẫn vẽ và nhắc bấm =; chưa chọn bậc thì báo chưa có số liệu.

## Cách sửa lỗi thao tác (16/11/2026, phiên bản 54)

Giáo viên quyết định (thay cho “Kiểm tra thao tác” chấm từng phím): học sinh bấm tự do; khi bấm = mà máy báo lỗi thì nút **Cách sửa lỗi thao tác** (thanh của Giả lập máy tính, cạnh Gửi sang ToánPad) nêu nguyên nhân và cách khắc phục cụ thể, tô sáng lần lượt các phím cần bấm. Không chấm điểm, dùng mọi loại bài.

- **Cổng của bản giả lập** (commit thứ 3 của nhánh `xuat-phuong-trinh-bat-phuong-trinh`, `c4d8af8`): khi máy đang báo lỗi, `data.error = {message, source, text, expr, tree, at}` (cây gọn của biểu thức gây lỗi; `at` là vị trí dấu (−) đặt sai – chỗ máy biết, đúng chỗ Goto đặt con trỏ); lệnh `{bitex:'highlight', keys:[…]}` tô sáng lần lượt (bấm đúng phím đang sáng thì sang phím kế; phím ở SHIFT tô SHIFT trước; `keys: []` tắt); `features` thêm `error`, `highlight`. Bản giả lập chỉ biết vị trí lỗi với dấu (−) đặt sai; với lỗi khác, Phòng Học Số tự phân tích cây biểu thức và chuỗi trao đổi.
- **Phòng Học Số** `calc/fix.js` (`EMU_FIX.explain(data)`, hàm thuần): Syntax ERROR – dấu (−) sau số (tô ◀ ▶ DEL − =), ô nhập còn trống (phân số, căn, mũ, log cơ số…), thiếu số sau dấu (ở cuối thì tô ◀ DEL =), thiếu số trước dấu ×, ÷, hai dấu liền nhau, hàm có ngoặc rỗng, số có hai dấu thập phân, thừa ngoặc đóng; Math ERROR – tính lại chuỗi trao đổi theo đơn vị góc, tìm phép tính đầu tiên vượt miền: chia cho 0, căn bậc hai số âm (trừ mode Số phức), log / ln số không dương, cơ số log không hợp lệ, sin⁻¹ / cos⁻¹ ngoài [−1 ; 1], tan 90° + k·180°, 0⁰, 0 mũ âm, số âm mũ không nguyên, căn bậc chẵn số âm, cosh⁻¹, tanh⁻¹, kết quả ≥ 10¹⁰⁰; biểu thức có Ans, biến nhớ, giai thừa, ∫, Σ, CALC thì gợi ý theo nội dung; Phương trình / Bất phương trình hệ số a = 0; Range ERROR của Bảng (Step = 0 hoặc quá 45 / 30 dòng, tính số dòng cần); Stack, Argument, Dimension ERROR, Cannot Solve, Time Out, Variable ERROR. Giao diện: nút `#emuFixBtn`, khung `#emuFix` (Nguyên nhân, Cách khắc phục, Tô sáng lại phím, Đóng); máy không lỗi thì báo “Máy không báo lỗi”. Chạy cả trong khung Máy tính bên cạnh NoteMath.
- Kiểm thử `tests/t_calc_fix.mjs` (8, dữ liệu lỗi thật từ engine của bản giả lập), `tests/t_calc_fix.js` (14, trên trình duyệt: bấm lần lượt phím được tô sáng, sửa 3 (−) 5 thành 3 − 5 = −2).

## Đồng bộ 16/11/2026 (phiên bản 55)

BITEX đã tự làm phần Phương trình, Bất phương trình (cùng định dạng dữ liệu với bản đề xuất) và thêm **Nhật ký phím** (Tiện ích → Nhật ký phím: 500 thao tác gần nhất, sao chép, tải PNG / JSON) trên nhánh `codex/xuat-nghiem-keylog` (`ac46553`), **chưa gộp vào `main`** (`main` mới chỉ thêm rồi xóa các tệp vá). Hai tệp vá cũ (`emulator580-xuat-phuong-trinh.patch`, `emulator580-xuat-phuong-trinh-bat-phuong-trinh.patch`) đã bỏ. Phần thông tin lỗi và tô sáng phím tách thành **tệp vá riêng** `docs/may-tinh/emulator580-cach-sua-loi.patch` (1 commit `645311d`, áp lên `codex/xuat-nghiem-keylog`; `bridge.test.js` 18/18, `run-tests.js` 4 FAIL Solve có sẵn trên nhánh của BITEX). Bản giả lập trong Phòng Học Số đóng gói từ nhánh `cach-sua-loi` của bản clone `/home/user/emulator580` (= nhánh BITEX + commit đó), giữ `BITEX_EXPORT_ORIGINS`.

**Khi BITEX gộp vào `main`** (cả nhánh của họ và tệp vá): `BITEX_EXPORT_ORIGINS='https://557b50d1-da9b-4161-a92c-fc68e415b0e7.frame.claudeusercontent.com' python3 tools/emu_sync.py fx580vnx` (không cần đường dẫn bản clone nữa), dựng, chạy `t_calc_emu.js`, `t_calc_link.js`, `t_calc_fix.js`, xuất bản.

## Đồng bộ 16/11/2026 (phiên bản 56)

BITEX đã tự đưa phần thông tin lỗi và tô sáng phím vào nhánh `codex/xuat-nghiem-keylog` (commit `9979ae8` “Bổ sung dữ liệu lỗi và hướng dẫn sửa theo từng phím”, mở PR #2), cùng hiển thị nhật ký phím song song để trình chiếu (`72729e8`). So với tệp vá của Phòng Học Số: cùng giao thức, cùng dữ liệu; BITEX chỉ tìm phím trong `#keypad`, bỏ qua tên phím không hợp lệ, và ở mode Tính toán khi lỗi vẫn trả thêm `expr`/`text` rỗng. Tệp vá `emulator580-cach-sua-loi.patch` đã bỏ. Bản giả lập đóng gói thẳng từ nhánh của BITEX (bản clone `/home/user/emulator580`, nhánh `bitex-keylog` = `9979ae8`, không sửa gì), giữ `BITEX_EXPORT_ORIGINS`. Khi PR #2 gộp vào `main` thì đồng bộ bằng `emu_sync.py fx580vnx` không cần đường dẫn bản clone.

## Đồng bộ 16/11/2026 (phiên bản 57)

BITEX gộp PR #2 vào `main` (commit `4060792`, cùng nội dung `9979ae8`). Bản giả lập đồng bộ thẳng từ `main` trên GitHub (`BITEX_EXPORT_ORIGINS='…' python3 tools/emu_sync.py fx580vnx`, không cần bản clone); tệp bản giả lập không đổi, chỉ `NGUON.json`. Từ nay cập nhật theo cách thường lệ.

## Giới hạn

- Biểu thức có Σ, ∫, d/dx, Ans, biến nhớ, hằng số khoa học, hàm hyperbolic ngược: chỉ gửi số liệu (các điểm, giá trị), không vẽ lại đường; trang báo rõ.
- Ma trận, vectơ, phân phối, Base-N: chưa gửi (cổng trả `unsupported`).

## fx-880BTG PLUS (28/11/2026, phiên bản 104)

BITEX đưa cổng trao đổi dữ liệu vào repo `bitexedu/emulator880PLUS` (commit `436f6cd`, tài liệu `docs/CONG-TRAO-DOI-DU-LIEU.md` của repo đó; bản đề xuất của Phòng Học Số: `CONG-TRAO-DOI-DU-LIEU-880.md`, `emulator880plus-cong-trao-doi-du-lieu.patch`). Giao thức, định dạng `data` và tên phím của lệnh `highlight` giống emulator580 nên `EMU_LINK`, `EMU_FIX` dùng chung; khác:

- Không có bước đóng gói: `emu_sync.py fx880plus` chép thẳng `web/` và điền `BITEX_EXPORT_ORIGINS` vào thẻ meta (quên đặt biến thì cổng tắt).
- `data.app` (`null` ở màn hình chọn ứng dụng), `data.unsupported` cho ứng dụng chưa có cổng → nút Gửi sang ToánPad báo “màn hình chọn ứng dụng” hoặc “chế độ chưa gửi được”.
- Rời màn hình lỗi bằng EXE / Quay lại / OK / AC (không bằng ← →); con trỏ đặt ở chỗ lỗi. `EMU_FIX` đổi lời và phím tô sáng theo máy (`adapt880` trong `calc/fix.js`).

Cập nhật: `BITEX_EXPORT_ORIGINS='https://557b50d1-da9b-4161-a92c-fc68e415b0e7.frame.claudeusercontent.com' python3 tools/emu_sync.py fx880plus`, dựng, `node tests/t_calc_880.js`, xuất bản (kèm mọi đường dẫn trong `dist/kem.json`).

## Đồng bộ 28/11/2026 (phiên bản 105)

fx-580VN X lấy từ nhánh `codex/bugs-2111` của BITEX (commit `3a826ae`, bản qa.1 đã phát hành trên website; `main` vẫn ở `4060792`). Cổng `bridge.js` không đổi. Khi BITEX gộp vào `main`: `BITEX_EXPORT_ORIGINS='…' python3 tools/emu_sync.py fx580vnx` (không cần bản clone).

## Đổi repo nguồn 27/12/2026 (phiên bản 134)

Hai bản giả lập lấy từ `anyeennnn-code/580vnx` và `anyeennnn-code/880btgplus`, thay cho hai repo của `bitexedu` (An Yênnn quyết định). Cổng trao đổi dữ liệu giữ nguyên giao thức và định dạng. Cập nhật: `BITEX_EXPORT_ORIGINS='…' python3 tools/emu_sync.py fx580vnx|fx880plus [bản đã clone]`. Các mục phía trên nói về repo cũ, chỉ để tra cứu.

## Chiều ngược: nhiệm vụ máy tính từ Mô phỏng, Thí nghiệm ảo (01/12/2026, phiên bản 111)

Đặc tả: `docs/lien-ket/SPEC.md` (F4–F8). Cổng của BITEX chỉ đọc nên trang **không nhập số liệu thay học sinh**:

- `calc/task.js` (`CALC_TASK`, hàm thuần): `norm` (≤ 80 dòng hai biến, 160 dòng một biến), `regress` (đúng dạng 8 kiểu thống kê của máy), `compare` (so `data` của lệnh export từng dòng, sai số tương đối 1e-6; fx-880BTG PLUS chỉ xét 1 biến / 2 biến vì kiểu hồi quy chọn lúc tính), `checkCoef` (a, b, c, r hoặc x̄, σx đúng tới 3 chữ số có nghĩa), `keySteps` / `allKeys` (dãy phím: MENU 6 [▼] kiểu, cột x mỗi số `=`, ▶ rồi ▲ n lần, cột y; fx-880BTG PLUS HOME 2 1|2, EXE).
- Giao diện nhiệm vụ (`CALC_TASKUI`, cũng qua `CALC_EMU.task(nhiệm vụ, {from, label, host})`): bảng số liệu, Chỉ phím (`bitex:'highlight'`), Kiểm tra số liệu (`bitex:'export'`, ✓ / ✗ từng dòng), ô hệ số, câu hỏi ý nghĩa.
- Màn ≥ 1280 px CSS: khung máy tính bên phải (`calc/side.js`, iframe riêng `#calcSideFrame`, rộng `clamp(340, 0,49 × chiều cao khung + 24, 460)` px); màn hẹp hơn: chuyển sang `#may-tinh`, dải `#emuTask`, nút Quay lại (`PHS.back`).
- `CALC_EMU.ask(khung)`, `CALC_EMU.hl(phím, khung)` nhận khung làm tham số (mặc định `#emuFrame`).
- Trình tự phím đã thử trên cả hai bản giả lập (kiểm thử `tests/t_lienket.js` nhập bằng bấm phím thật rồi đọc lại qua cổng).

## Phiên bản 135 (27/12/2026)

- Giá trị gửi đi làm tròn 10 chữ số có nghĩa như trên màn hình máy (`lcd` trong `calc/link.js`).
- Sau CALC, cổng trả `expr: null`, chỉ có `text`: `EMU_LINK.fromText` đọc lại biểu thức. Phân số viết đứng, phép ÷ đứng trước phép nhân ngầm, Ans, kí hiệu lạ thì bỏ qua, chỉ gửi giá trị.
- Máy đang báo lỗi: `why: 'error'`. Máy ở SOLVE hoặc đang nhập giá trị CALC (`unsupported` trong Tính toán): `why: 'solve'`. Muốn gửi được SOLVE thì hai repo giả lập phải xuất phương trình và nghiệm.
- Tin `{toanpad:'stat'}` có thêm `src` (nơi gửi); thẻ Thống kê ghi “Số liệu nhận từ …” và nhớ khi tải lại trang.
- Cách sửa lỗi thao tác: `EMU_FIX.explain(data, {t, lcd})`; kết quả có `hand: true` khi có bước người học phải tự làm, lúc đó `keys` dừng ngay trước bước ấy.
