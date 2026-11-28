# Spec: Cấu trúc phân tử — Dựng – sửa (`dung-sua`) — V1

*Đợt 2, phiên bản 103. Phụ thuộc: `xem`. Phần chung (stack, lệnh, cấu trúc, style, ranh giới): [SPEC-chung.md](SPEC-chung.md).*

## Objective

Cho học sinh và giáo viên **dựng phân tử từ đầu hoặc sửa phân tử thư viện** ngay trên mô hình 3D, với phản hồi hóa học: đủ / thiếu / thừa hóa trị, bậc liên kết, điện tích hình thức.

YCCĐ phục vụ: liên kết đơn, đôi, ba và quy tắc octet (TT32 dòng 189–191); “Lắp được mô hình phân tử” (dòng 191); vẽ cấu trúc, lưu tệp (dòng 223).

Phần hàm thuần đã có và đã kiểm thử ở đợt 1: `PT_MODEL` (thêm / xóa / đổi nguyên tố, bậc 1–3, điện tích, `check`, `History`), `PT_GEOM.attach`, `PT_GEOM.addHydrogens`, `PT_GEOM.relax`. Đợt này chủ yếu là **giao diện** và nối các hàm đó lại.

### Câu chuyện người dùng

- Là học sinh, tôi chọn C, bấm hai lần vào khung trống, kéo nối hai C, bấm liên kết để thành liên kết đôi, và thấy máy tự thêm H thành ethylene.
- Là học sinh, tôi bấm “Kiểm tra cấu trúc” và được chỉ đúng nguyên tử nào thiếu / thừa hóa trị, kèm câu giải thích.
- Là giáo viên, tôi mở ethanol trong thư viện, thay O bằng N, gắn thêm −CH₃, rồi Gửi sang NoteMath để làm hình cho đề.
- Là người dùng, tôi lỡ xóa nhầm thì bấm Ctrl+Z để lấy lại.

## Yêu cầu chức năng

### Thanh chế độ

- Đầu phân hệ có nút chọn chế độ `.seg`: **Xem · Dựng**. Đợt 3 thêm VSEPR, đợt 4 thêm Tinh thể – phức chất.
- `PHANTU.setMode(id)` đổi chế độ; chế độ đang dùng lưu trong `phantu.last`.
- Chuyển chế độ không làm mất phân tử, góc nhìn hay lịch sử hoàn tác.

### Chế độ Dựng

| Thao tác | Hành vi |
|---|---|
| Bảng nguyên tố nhanh | H C N O F P S Cl Br I B Na; một nguyên tố đang chọn, mặc định C |
| Nút “Bảng tuần hoàn” | Hộp thoại 48 nguyên tố có trong `PT_DATA`, đặt theo vị trí bảng tuần hoàn (`PT_DATA.pos(Z)` đã có), tên theo TT32; chọn xong thành nguyên tố đang chọn |
| Bấm vào chỗ trống | Thêm một nguyên tử của nguyên tố đang chọn, đặt trên mặt phẳng màn hình đi qua tâm phân tử (phân tử rỗng thì đặt ở gốc tọa độ) |
| Bấm vào nguyên tử | Thay bằng nguyên tố đang chọn. Bấm vào nguyên tử cùng nguyên tố thì chỉ chọn nó |
| Kéo từ nguyên tử sang nguyên tử | Tạo liên kết đơn. Đã có liên kết thì không làm gì |
| Kéo từ nguyên tử ra chỗ trống | Thêm nguyên tử mới nối với nguyên tử đầu, đặt bằng `PT_GEOM.attach` |
| Bấm vào liên kết | Đổi bậc 1 → 2 → 3 → 1 |
| Kéo trên chỗ trống | Xoay như chế độ Xem (phóng, dời giữ nguyên) |
| Nút Xóa / phím Delete, Backspace | Xóa nguyên tử đang chọn (kèm liên kết và H của nó) hoặc liên kết đang chọn |
| Ô điện tích hình thức | Hiện khi chọn một nguyên tử; nút −/+ trong khoảng −3…+3; nhãn điện tích hiện cạnh nguyên tử |
| Công tắc “Tự thêm H” | Mặc định bật. Sau mỗi thao tác, gọi `PT_GEOM.addHydrogens` cho các nguyên tử nặng vừa bị đổi để đủ hóa trị thường gặp; tắt thì không thêm / bỏ H |
| Gắn nhanh nhóm | −CH₃, −OH, −NH₂, −COOH, vòng benzene. Gắn vào nguyên tử đang chọn: nếu nó có H thì thay một H, không có H thì thêm liên kết mới |
| Nút “Làm đẹp theo VSEPR” | `PT_GEOM.relax`: lò xo cho độ dài liên kết, khoảng cách 1–3 và độ phẳng 1–4 quanh liên kết đôi |
| Nút “Kiểm tra cấu trúc” | `PT_MODEL.check`: tô đỏ nguyên tử thiếu / thừa hóa trị, cột phải liệt kê từng lỗi bằng câu giải thích (ví dụ “C số 2 có 5 liên kết, carbon thường có hóa trị IV”). Không lỗi thì báo “Cấu trúc hợp lệ” |
| Hoàn tác / Làm lại | Nút và phím Ctrl+Z, Ctrl+Y (Ctrl+Shift+Z). Mỗi thao tác trên là một bước, kể cả Làm đẹp và gắn nhóm |

- Phím tắt chỉ có hiệu lực khi phân hệ đang hiện và tiêu điểm không ở ô nhập.
- Trên màn chạm: chạm = bấm; kéo bắt đầu từ nguyên tử = tạo liên kết; kéo bắt đầu ở chỗ trống = xoay; chụm hai ngón = phóng.
- Thanh công cụ Dựng ở 400 px gói xuống dòng, không cuộn ngang.

### Thư viện, lưu và liên kết

- Sửa một phân tử thư viện thì phân tử thành “Phân tử tự dựng”: bỏ khóa `k`, cột phải ẩn YCCĐ, tên hiển thị là công thức Hill.
- Nút “Phân tử mới” xóa khung (có hoàn tác).
- Tự lưu phân tử đang dựng vào `phantu.last`; tải lại trang được đúng phân tử, chế độ, lịch sử không cần giữ.
- Lưu tệp `.phantu.json` theo định dạng đã có `{v:1, kind:'phantu', mol, view}`; Mở tệp đưa về chế độ Xem.
- Gửi sang NoteMath với phân tử tự dựng dùng `source.file` (không có `k`); Mở lại ở Cấu trúc phân tử trả về đúng phân tử.

### Hàm thuần mới (nếu chưa có trong đợt 1)

Đã có từ đợt 1 (đối chiếu ở Việc 0): `PT_MODEL.setBond(m, a, b, o)` (o = 0 thì xóa liên kết), `removeAtoms`, `check` trả `{ok, issues:[{i, kind:'thua'|'thieu', have, want}]}`, `History` (`push` trước khi sửa, `undo(cur)` / `redo(cur)` trả phân tử mới); `PT_GEOM.attach`, `addHydrogens(m, idx)`, `removeHydrogens(m, idx)`, `relax`; bộ vẽ `PT_VIEW` có sẵn `editDrag`, nét xem trước khi kéo (`drag`), móc `bondDrag(from, to, p)`, `unproject(x, y)` (điểm màn hình → tọa độ trên mặt phẳng qua tâm), `halo` (viền màu từng nguyên tử, dùng để tô lỗi), `pick(x, y)` (nguyên tử gần mắt nhất, rồi liên kết trong 7 px). Cần viết thêm:


- `PT_MODEL.cycleBond(mol, bi)`.
- Xóa nguyên tử kèm H: dùng `PT_MODEL.removeAtoms(mol, idx)` đã có (nhận danh sách chỉ số), thêm hàm nhỏ gom chỉ số nguyên tử cùng các H nối với nó, không viết hàm xóa song song.
- `PT_GEOM.attachGroup(mol, ai, groupId)` cho 5 nhóm, trả về phân tử mới, các nguyên tử mới có tọa độ hợp lý (không chồng lên nguyên tử cũ, khoảng cách > 0,8 Å).
- `PT_MODEL.checkMessages(result, lang)` sinh câu giải thích vi / en từ kết quả `check`.

## Tệp sửa

- Trong module: `ui.js` (thanh chế độ, `setMode`), `build.js` (mới, đề xuất), `model.js` / `geom.js` (chỉ thêm hàm), `render.js` (nét chọn, xem trước liên kết khi kéo, tô lỗi), `en.js`, `view.html`.
- Ngoài module: `tour/tour.js`, `tour/en.js` (thêm 1 bước giới thiệu Dựng, nếu giáo viên đồng ý); `CLAUDE.md`, `docs/phan-tu/DAC-TA.md`, `docs/phan-tu/TIEN-DO.md`.

## Testing Strategy

**Hàm thuần** (`t_phantu.mjs`, thêm nhóm 11–13):
- 11. Đổi bậc liên kết xoay vòng 1→2→3→1; xóa nguyên tử xóa kèm H.
- 12. Gắn 5 nhóm vào CH₄ (thay một H): công thức đúng (CH₃−CH₃ = C₂H₆, CH₃OH, CH₃NH₂, CH₃COOH, C₆H₅CH₃), `check` không lỗi, không có hai nguyên tử gần hơn 0,8 Å.
- 13. Câu giải thích: CH₅ (C 5 liên kết) báo thừa; C₂H₄ thiếu một H báo thiếu; cả vi và en.

**Trình duyệt** (`t_phantu.js`, thêm mục):
- Dựng ethylene từ đầu bằng chuột: 2 lần bấm chỗ trống, 1 lần kéo, 1 lần bấm liên kết → công thức C₂H₄, Kiểm tra báo hợp lệ.
- Tắt Tự thêm H, dựng C–C → Kiểm tra báo 2 nguyên tử thiếu hóa trị và tô đỏ đúng 2 nguyên tử.
- Ctrl+Z ba lần rồi Ctrl+Y ba lần trả về đúng trạng thái; Delete xóa nguyên tử đang chọn.
- Phím tắt không chạy khi đang gõ trong ô tìm.
- Mở ethanol, thay O bằng N → tên chuyển “Phân tử tự dựng”, YCCĐ ẩn; Gửi NoteMath rồi Mở lại ra đúng C₂H₇N.
- Tải lại trang giữ chế độ Dựng và phân tử.
- Làm đẹp trên phân tử 50 nguyên tử xong < 300 ms.
- English, tối, 400 px không cuộn ngang với thanh công cụ Dựng.

**Hồi quy:** `t_tour.js` (nếu thêm bước tour), `t_notemath.js`, `t_notemath_mm.js`, `t_mob.py`, `build.py --iso` + `t_iso.py`.

## Success Criteria

- [ ] Dựng được ethylene, acetylene, ethanol, acetic acid từ khung trống chỉ bằng chuột hoặc chạm, Kiểm tra báo hợp lệ.
- [ ] Mỗi lỗi hóa trị được tô đúng nguyên tử và có câu giải thích tiếng Việt và tiếng Anh.
- [ ] Mọi thao tác Dựng đều hoàn tác / làm lại được, kể cả Làm đẹp và gắn nhóm.
- [ ] Chuyển Xem ↔ Dựng không mất phân tử, góc nhìn.
- [ ] Phân tử tự dựng lưu / mở tệp, gửi / mở lại NoteMath và qua tải lại trang đều đúng.
- [ ] Kiểm thử hàm thuần và trình duyệt mới đều qua; kiểm thử cũ không hỏng thêm.
- [ ] Ảnh chụp sáng / tối, 1440 px / 400 px đã gửi giáo viên.

## Boundaries (khác phần chung)

- **Ask first:** thêm bước vào tour; thêm nguyên tố vào bảng nhanh; đổi định dạng tệp.
- **Never:** tự sửa cấu trúc khi Kiểm tra (chỉ báo, không tự chữa — đúng tinh thần “vận dụng được quy tắc octet”).

## Out of Scope (Deferred)

- Chọn vùng chữ nhật / lasso, di chuyển – xoay một phần phân tử: kế hoạch không có.
- Thanh trượt nhập số cho độ dài / góc / góc nhị diện: báo cáo đề xuất, kế hoạch chỉ có đo.
- Gắn vòng naphthalene, vòng đường: báo cáo đề xuất, kế hoạch chỉ có benzene.
- Tối ưu MMFF94 khi dựng: Làm đẹp theo VSEPR đã thay.
- Nhập SMILES, tên chất.

## Open Questions

1. Bấm vào nguyên tử cùng nguyên tố đang chọn: chỉ chọn (đề xuất trên) hay thêm một nguyên tử nối vào như nhiều trình dựng khác?
2. Thêm 1 bước tour cho chế độ Dựng có cần không (ảnh hưởng `t_tour.js`)?
3. Bảng nguyên tố nhanh có cần Na không, khi Dựng chủ yếu cho phân tử cộng hóa trị? (Kế hoạch có ghi Na.)
4. Khoảng điện tích hình thức −3…+3 có đủ không?
