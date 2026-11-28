# Việc 0 – Đối chiếu spec với mã đợt 1

*Ngày 28/11/2026, nhánh `phan-tu-dot2` tách từ `main` (`d3e46e6`). Việc này chỉ đọc mã, không sửa mã; phần sai lệch đã sửa trong `spec/`.*

## Kiểm thử trên nhánh mới, trước khi sửa

| Lệnh | Kết quả |
|---|---|
| `python3 build.py` | sạch, không lỗi phụ thuộc |
| `node --test tests/t_phantu.mjs` | 10/10 nhóm đạt |
| `node tests/t_phantu.js` | 31/31 mục đạt |

`CLAUDE.md` và `TIEN-DO.md` ghi 27 mục; số đúng là 31. Đã sửa cả hai chỗ.

## Mã hiện có

| Tệp | Số dòng |
|---|---|
| `data.js` | 71 |
| `model.js` | 78 |
| `geom.js` | 162 |
| `lib_data.js` | 56 |
| `lib.js` | 52 |
| `render.js` | 148 |
| `ui.js` | 139 |
| `en.js` | 59 |
| `view.html` | 79 |

Mã viết dày, nhiều lệnh trên một dòng, nên số dòng thấp hơn khối lượng thật.

- **Quyết định:** giữ mặc định là tách giao diện chế độ Dựng ra `build.js`. Thêm `build.js` vào mục `files` của `module.json`, đứng sau `ui.js` và trước `en.js`: `build.js` đăng kí chế độ qua `PHANTU.addMode`, nên phải chạy sau `ui.js` (sửa ở Việc 1).
- **Thứ tự ghép trong `module.json`:** data, model, geom, lib_data, lib, render, ui, en.

## Tên thật so với spec

| Spec nhắc | Mã đợt 1 | Ghi chú |
|---|---|---|
| `PT_MODEL` | `make, clone, fromLib, addAtom, removeAtoms, bondIndex, setBond, nb, used, valOptions, valenceTarget, missingH, check, counts, charge, mass, formula, toFile, fromFile, History, sub, sup` | Chưa có `cycleBond` và `checkMessages`; đợt 2 sẽ viết. `setBond(m, a, b, 0)` xóa liên kết |
| `check` | trả `{ok, issues:[{i, kind:'thua'\|'thieu', have, want}]}` | Đủ thông tin để viết câu giải thích |
| `History` | `push(m)` gọi trước khi sửa; `undo(cur)`, `redo(cur)` trả **phân tử mới** (chép qua JSON); giới hạn 100 bước | Giao diện phải thay `S.mol` bằng phân tử trả về và gọi `V.setMol(m, true)` để giữ góc nhìn |
| `PT_GEOM` | `…, domains, shape, hyb, refAngle, lonePairDirs, freeDir, bondLen, attach, addHydrogens, removeHydrogens, dist, angle, dihedral, relax, cisTrans, flipCisTrans, inRing, bounds` | `removeHydrogens(m, idx)` đã có, dùng cho “Tự thêm H” và xóa kèm H. Chưa có `attachGroup` |
| `PT_VIEW.create(cv, cb)` | Có sẵn `editDrag` (bật kéo nối), `drag` (nét xem trước), móc `cb.bondDrag(from, to, p)` và `cb.click(hit, p, e)`, `unproject(x, y)`, `halo` (viền màu từng nguyên tử), `pick(x, y)` | Việc 2–3 có sẵn phần lõi. `pick` lấy nguyên tử gần mắt nhất theo bán kính chiếu (đúng cho cả kiểu đặc), rồi mới tới liên kết trong 7 px. Chưa có cách chọn một liên kết hay vẽ viền cho liên kết đang chọn |
| `window.PHANTU` | `open(src), state, view, openKey(k), measure, mol()` | Chưa có `setMode`, `onChange` |
| Tệp `.phantu.json` | `{v:1, kind:'phantu', mol:{atoms:[[el,x,y,z,q]], bonds:[[a,b,o,d]]}, name, lib, view}` | Spec ghi `{v:1, kind, mol, view}`; mã có thêm `name`, `lib`. Khi mở, tệp trùng đúng một mục thư viện thì mở như mục đó |
| `phantu.last` | `{style, labels, lp, topic, view, k \| file}` | Đợt 2 thêm `mode` |
| `source` NoteMath | `{app:'phantu', title, view, style, labels, lp, k \| file}` | |
| `PT_DATA` | 48 nguyên tố: 42 nguyên tố có Z ≤ 54, cùng Cs, Ba, Pt, Au, Hg, Pb. Trường `Z, s, n, m, c, rc, rv, ve, val, tm, noble, metal`; có hàm `pos(Z)` trả vị trí trong bảng tuần hoàn | Spec ghi “Z ≤ 54 và Pt”, đã sửa. Chưa có bán kính ion và số oxi hóa (`val` là hóa trị); đợt 4 phải thêm |
| Tên hình học | Bảng `SHAPE` trong `geom.js`: “Đường thẳng”, “Tam giác phẳng”, “Gấp khúc (chữ V)”, “Tứ diện”, “Chóp tam giác”, “Lưỡng chóp tam giác”, “Bập bênh”, “Chữ T”, “Bát diện”, “Chóp vuông”, “Vuông phẳng” | Spec đợt 3 ghi “thẳng”, đã sửa. Chưa có tên hình học electron và cờ `ext` |
| 7 phân tử của `hoa.nt.vsepr` | Khóa `VS`: BeCl2, CO2, BF3, SO2, CH4, NH3, H2O | Trùng khóa `PT_LIB`, nên không cần bảng ánh xạ |

## NoteMath giữ nguyên `source`

- `nm_media` (`content:insert-image`, `nm_media/index.js` dòng 161) cất cả đối tượng: `data: {…, ...(source ? {source} : {})}`.
- “Mở lại” (`start.js` dòng 72–79) xét `source.app === 'phantu'` trước mọi nhánh khác, rồi gọi `PHANTU.open(source)`.

Vì vậy trường mới (`mode`, `crystal`, `complex`) đi về nguyên vẹn. Việc 26 **không cần sửa NoteMath**.

Có một chỗ cần lưu ý: nhãn nút “Mở lại ở …” (`nm_edit/index.js` dòng 290) gọi `MOPHONG.find(source)` trước. Hàm này dò theo `title`, nên nếu tên một phân tử trùng tên một mục Mô phỏng thì nút sẽ ghi “Mở lại ở Mô phỏng”, dù khi bấm vẫn mở đúng Cấu trúc phân tử. Tôi đã thử cả 53 tên trong thư viện: không tên nào trùng. Bài tập ở đợt 3 thêm tên mới thì cần thử lại.

## Phải làm thêm, ngoài dự kiến của spec

- **Phím tắt** (`ui.js`, trình nghe `keydown`): hiện chỉ xét `location.hash === '#phan-tu'`, chưa bỏ qua phím gõ trong ô nhập. Việc 6 phải thêm điều kiện này trước khi gắn Delete, Ctrl+Z.
- **Chọn liên kết:** `render.js` chưa có trạng thái liên kết đang chọn. Việc 3–4 cần thêm, để bấm liên kết là đổi bậc và Xóa xóa được liên kết.
