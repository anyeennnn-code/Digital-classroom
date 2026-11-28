# Spec: Cấu trúc phân tử — phần chung — V1

*Áp dụng cho mọi module trong [capability-map.md](capability-map.md). Spec của từng module chỉ ghi phần riêng; phần nào không ghi thì theo tệp này.*

## Giả định khi viết spec

1. Spec được viết từ kế hoạch `ke-hoach-cau-truc-phan-tu.md` và báo cáo “Rowan đối chiếu chương trình Hóa 2018”, sau đó lưu cùng repo với mã (`docs/phan-tu/spec/`, mã ở `plat/modules/phantu/`). Ngày 28/11/2026 đã đối chiếu sơ bộ với mã đợt 1 và sửa: tên hàm xóa nguyên tử (`PT_MODEL.removeAtoms`), độ dài `ui.js`, mục `files` của `module.json`. Việc 0 của `tasks/todo.md` đối chiếu đầy đủ trước khi làm đợt 2.
2. Khi kế hoạch và báo cáo nghiên cứu khác nhau thì **theo kế hoạch** (ví dụ: kế hoạch chọn Canvas2D tự viết, báo cáo đề xuất Three.js; kế hoạch chỉ có tệp `.phantu.json`, báo cáo đề xuất .mol/.sdf).
3. Những đề xuất của báo cáo mà kế hoạch không nhắc thì ghi vào **Out of Scope (Deferred)**, không tự đưa vào.
4. `docs/phan-tu/DAC-TA.md` trong kho mã là đặc tả đợt 1. Các spec ở đây bổ sung cho đợt 2–4; khi gộp, nội dung được chép vào `DAC-TA.md`.

## Objective

Phân hệ thứ 10 của Phòng Học Số, tên **“Cấu trúc phân tử”**, giúp giáo viên và học sinh THPT xem, dựng và kiểm tra cấu trúc 3D của phân tử, tinh thể NaCl và phức chất theo yêu cầu cần đạt (YCCĐ) của Chương trình Hóa học 2018 (TT32/2018).

Người dùng:
- **Giáo viên** trình chiếu trên màn lớn, soạn hình cho đề và phiếu học tập qua NoteMath.
- **Học sinh** tự xoay, đo, dựng, làm bài “dự đoán – dựng – kiểm tra” trên máy tính, máy tính bảng hoặc điện thoại, kể cả khi không có mạng.

Căn cứ YCCĐ (số dòng theo tệp TT32 giáo viên gửi):

| Lớp / chuyên đề | Dòng | Nội dung | Module |
|---|---|---|---|
| Lớp 10 cốt lõi | 190–191 | Lewis, σ/π, “Lắp được mô hình phân tử, tinh thể NaCl” | `xem`, `dung-sua`, `vsepr-cistrans`, `tinh-the-phuc-chat` |
| Chuyên đề 10.1 | 211 | VSEPR, lai hóa sp, sp², sp³ (CO₂, BF₃, CH₄) | `xem`, `vsepr-cistrans` |
| Chuyên đề 10.3 | 222–223 | Vẽ cấu trúc, lưu tệp, chèn ảnh vào Word / PowerPoint | `xem`, `dung-sua` |
| Lớp 11 | 246, 250 | Đồng phân cấu tạo, cis/trans của alkene | `vsepr-cistrans` |
| Lớp 12 | 311 | Tinh thể kim loại | `tinh-the-phuc-chat` (mở rộng) |
| Lớp 12 | 331 | Phức tứ diện, vuông phẳng, bát diện | `tinh-the-phuc-chat` |
| Chuyên đề 12.3 | 346–348 | Đồng phân cis/trans của phức | `tinh-the-phuc-chat` |
| Danh mục thiết bị | 532 | Mô hình “dạng rỗng, dạng đặc” | `xem` |

Chương trình không có đồng phân quang học hay R/S, nên phân hệ **không** làm đảo tâm lập thể.

## Tech Stack

- JavaScript thuần, không framework, không thư viện ngoài khi chạy. Chạy được khi không có mạng.
- Vẽ bằng **Canvas2D tự viết** (`render.js`), không WebGL.
- Dữ liệu tọa độ thư viện sinh sẵn bằng `tools/gen_phantu_lib.py` (Python + RDKit, chỉ cần khi sinh lại, không cần lúc chạy).
- Build: `build.py` / `build.ps1` có sẵn, tự đọc `module.json`.
- Kiểm thử: `node --test` cho hàm thuần; `tests/t_phantu.js` chạy trình duyệt trên `dist/` với mạng bị chặn; một số kiểm thử Python có sẵn.

## Commands

Chạy trong thư mục `plat`:

```
Build:            python3 build.py
Build cô lập:     python3 build.py --iso
Test hàm thuần:   node --test tests/t_phantu.mjs
Test trình duyệt: node tests/t_phantu.js
Test bị ảnh hưởng: node tests/t_tour.js; node tests/t_notemath.js; node tests/t_notemath_mm.js; node tests/t_mophong.js; python3 tests/t_mob.py; python3 tests/t_iso.py
```

## Project Structure

```
plat/modules/phantu/
  module.json   → id phantu, view phan-tu, order 59, deps ["core"]
  data.js       → PT_DATA: 48 nguyên tố (42 nguyên tố Z ≤ 54 và Cs, Ba, Pt, Au, Hg, Pb), tên TT32, màu CPK, bán kính, hóa trị   [đợt 1]
  model.js      → PT_MODEL: phân tử, công thức, M, check, History, tệp lưu                  [đợt 1]
  geom.js       → PT_GEOM: AXₙEₘ, lai hóa, attach, addHydrogens, relax, đo, cisTrans         [đợt 1]
  lib_data.js   → tọa độ thư viện, sinh bằng tools/gen_phantu_lib.py, không sửa tay           [đợt 1]
  lib.js        → PT_LIB: 53 phân tử, 6 chủ đề, YCCĐ kèm số dòng; đề bài tập (đợt 3)          [đợt 1, 3]
  render.js     → PT_VIEW: Canvas2D, que – bi / đặc / que, chọn, lớp phủ, toCanvas            [đợt 1]
  ui.js         → window.PHANTU, thanh chủ đề, chế độ, ONSHOW / ONHIDE, lưu tự động            [đợt 1, mở rộng mỗi đợt]
  build.js      → (đề xuất) giao diện chế độ Dựng, tách khỏi ui.js cho gọn                    [đợt 2]
  vsepr.js      → (đề xuất) giao diện chế độ VSEPR và bài tập                                  [đợt 3]
  crystal.js    → PT_CRYSTAL: tinh thể và phức chất                                            [đợt 4]
  en.js         → bản tiếng Anh, thêm chuỗi ở mỗi đợt
  view.html     → khung giao diện và CSS, phạm vi #v-phan-tu
tools/gen_phantu_lib.py
tests/t_phantu.mjs   → hàm thuần
tests/t_phantu.js    → trình duyệt
docs/phan-tu/DAC-TA.md, docs/phan-tu/TIEN-DO.md
```

`build.js` và `vsepr.js` là đề xuất để giao diện mỗi chế độ nằm ở tệp riêng. `ui.js` của đợt 1 mới có 139 dòng (28/11/2026), nên tách không phải vì `ui.js` quá dài mà vì giao diện Dựng, VSEPR sẽ dài; nếu giáo viên muốn giữ một tệp `ui.js` thì gộp lại (xem Open Questions). `module.json` liệt kê từng tệp ở mục `files` theo thứ tự ghép, nên mọi tệp mới (`build.js`, `vsepr.js`, `crystal.js`) phải được thêm vào đó.

## Code Style

Theo hợp đồng `plat/modules/README.md` và cách viết của mã đợt 1 (đối chiếu ở Việc 0, `tasks/doi-chieu-viec-0.md`): JavaScript ES2017 (`const`, hàm mũi tên), lấy module nền ở đầu tệp, mở ra đúng một tên `window.PT_*`:

```js
/* Cấu trúc phân tử – giao diện chế độ Dựng. */
(function(){
const D=window.PT_DATA, M=window.PT_MODEL, G=window.PT_GEOM;
const T=(s,o)=>window.I18N?I18N.t(s,o):s;          // chữ vẽ trên canvas, toast: dịch bằng I18N.t

/* hàm thuần nằm ở model.js / geom.js (chạy trong node); tệp giao diện chỉ gọi */
function cycle(m,k){ M.cycleBond(m,k); }

/* gọi module khác thì kiểm tra trước; NOTEMATH.insertImage(dataURL, {w, h, source, caption}) */
function toNoteMath(png,w,h,src,cap){ if(!window.NOTEMATH){ toast(T('Phân hệ NoteMath đang tạm dừng nên chưa gửi được.')); return false; }
  window.NOTEMATH.insertImage(png,{w:w,h:h,source:src,caption:cap}); return true; }

/* khóa store luôn có tiền tố phantu. (store của core tự thêm tiền tố phs.) */
const saveLast=o=>store.set('phantu.last',o);

window.PT_BUILD={cycle:cycle};
})();
```

Quy ước:
- Toàn bộ mã của một tệp nằm trong một `(function(){…})();`, mở ra ngoài đúng một tên `PT_*` hoặc `PHANTU`.
- Tách **hàm thuần** (logic hóa học, chạy trong node, có kiểm thử) khỏi **giao diện** (DOM, canvas, sự kiện).
- CSS chỉ trong `view.html`, mọi bộ chọn bắt đầu bằng `#v-phan-tu`. Màu dùng `--mod:#E64980`, `--mod-ink:#C92A6B` và biến chung của hệ thống thiết kế; có giao diện tối.
- Chuỗi hiển thị có bản tiếng Anh trong `en.js`. Tên nguyên tố theo TT32 dòng 451–455 (IUPAC, giữ 13 tên Việt).
- YCCĐ hiện trên giao diện **không** kèm dòng trích dẫn; số dòng chỉ ghi trong trường `src` của `lib.js` và trong tài liệu.
- Không sửa `build.py` / `build.ps1`. Không sửa `lib_data.js` bằng tay.

## Testing Strategy

| Mức | Công cụ | Kiểm cái gì |
|---|---|---|
| Hàm thuần | `node --test tests/t_phantu.mjs` | Logic hóa học: công thức, hóa trị, hình học, cis/trans, tinh thể, phức. Mỗi đợt thêm nhóm mới, không xóa nhóm cũ |
| Trình duyệt | `node tests/t_phantu.js` | Thao tác thật trên `dist/` với mạng bị chặn: chuột, phím, chạm, lưu / mở, NoteMath, tải lại trang, English, tối, 400 px |
| Hồi quy | các kiểm thử bị ảnh hưởng ở mục Commands | Không làm hỏng phân hệ khác |
| Hiệu năng | trong `t_phantu.js` | 200 nguyên tử vẽ < 16 ms một khung |
| Ảnh chụp | thủ công | Sáng / tối, 1440 px và 400 px, gửi giáo viên trước khi duyệt |

Lỗi đã biết, không do phân hệ này, không chặn duyệt:
- `t_ui3.py` hỏng từ trước phiên bản 99 vì bộ chọn cũ `#v-mo-phong #bdLib`.
- `t_tour.js` đôi khi lỗi ở bước tải lại trang; trên `main` cũng gặp.

## Boundaries

- **Always:**
  - Làm mỗi đợt trên nhánh riêng tách từ `main` mới nhất.
  - Chạy `python3 build.py`, `t_phantu.mjs`, `t_phantu.js` và các kiểm thử bị ảnh hưởng trước khi báo xong.
  - Viết kiểm thử hàm thuần trước hoặc cùng lúc với hàm.
  - Cập nhật `CLAUDE.md` (lịch sử phiên bản, danh sách kiểm thử), `docs/phan-tu/DAC-TA.md`, `docs/phan-tu/TIEN-DO.md`.
  - Thêm chuỗi tiếng Anh cho mọi chuỗi mới.
  - Kiểm tra `window.X` trước khi gọi module khác.
- **Ask first:**
  - Commit, đẩy lên, tạo PR, gộp vào `main`.
  - Xuất bản lên artifact Phòng Học Số (đối chiếu bản đang chạy trước khi xuất bản; gồm `dist/index.html`, `toanpad.html` và mọi tệp trong `dist/kem.json`).
  - Đổi định dạng tệp `.phantu.json` hoặc khóa store đã có.
  - Sửa tệp ngoài `plat/modules/phantu/` mà spec không liệt kê.
  - Thêm thư viện ngoài hoặc bất cứ thứ gì cần mạng.
  - Thêm hay bớt mục thư viện, đổi YCCĐ, đổi tên chủ đề.
- **Never:**
  - Sửa thẳng `main`.
  - Sửa `build.py` / `build.ps1`, `de_figure`, `lib_data.js` bằng tay.
  - Dùng WebGL hay thư viện vẽ ngoài.
  - Làm đồng phân quang học, R/S.
  - Xóa hoặc bỏ qua kiểm thử đang hỏng mà không hỏi.

## Success Criteria (chung cho mọi đợt)

- `python3 build.py` không có lỗi phụ thuộc; `build.py --iso` + `t_iso.py` qua.
- Mọi kiểm thử của đợt trước vẫn qua (trừ hai lỗi đã biết).
- Ở 400 px không có cuộn ngang; ≤ 900 px bố cục xếp dọc.
- Giao diện sáng, tối và English đều hiển thị đúng, không có chuỗi tiếng Việt sót trong bản English.
- Chạy được khi chặn mạng.
- Tải lại trang giữ phân tử, kiểu mô hình, chủ đề và chế độ đang dùng.

## Out of Scope (Deferred) — toàn phân hệ

Theo kế hoạch mục 7 (ghi ở `docs/VIEC-CON-LAI.md` mục 8) và các đề xuất của báo cáo mà kế hoạch chưa nhận:

- Tính toán bán kinh nghiệm của chuyên đề 10.3 (GFN2-xTB / PM-x): cần máy chủ hoặc thư viện GPL.
- Tra tên từ PubChem / OPSIN: cần mạng.
- Trình vẽ 2D, công thức Lewis 2D.
- Đồng phân quang học, R/S, Mirror.
- Xuất / nhập .mol, .sdf, .xyz, SVG: kế hoạch chỉ có `.phantu.json` và PNG.
- Nút “Sao chép ảnh” vào clipboard.
- Tô màu liên kết theo Δχ; mũi tên moment lưỡng cực.
- Liên kết hydrogen, cảnh nhiều phân tử.
- Hoạt họa xen phủ AO, trình xem AO s/p.
- Carbohydrate mạch vòng, peptide, polymer, phức sinh học (chlorophyll, heme B, B12), cisplatin / carboplatin chỉ đọc.
- Đồng phân ion hóa, đồng phân liên kết của phức.
- Chế độ trình chiếu chữ to, mã lớp / QR, dashboard giáo viên.
- Tối ưu MMFF94 / GFN-FF.

## Open Questions

1. Có tách giao diện Dựng / VSEPR ra `build.js`, `vsepr.js` không, hay giữ hết trong `ui.js`?
2. Báo cáo đề xuất chế độ “lắp theo mẫu” (dựng lại theo mô hình có sẵn rồi tự kiểm tra) cho TT32 dòng 191. Bài “dự đoán – dựng – kiểm tra” ở đợt 3 có đủ thay thế không, hay cần thêm?
3. Nút “Sao chép ảnh” (clipboard) rẻ và khớp “chèn được hình ảnh vào Word, PowerPoint”. Có đưa vào đợt 2 không?
