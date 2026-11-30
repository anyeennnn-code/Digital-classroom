# Phân hệ Cấu trúc phân tử – đặc tả

Phân hệ `#phan-tu` (module `plat/modules/phantu/`) là trình xem và dựng mô hình phân tử 3D cho dạy – học Hóa học theo Chương trình GDPT 2018. Nguồn gốc là báo cáo nghiên cứu “Rowan đối chiếu chương trình Hóa 2018”, trong đó trình dựng phân tử của Rowan được dùng làm mẫu tham khảo. Kế hoạch được giáo viên duyệt ngày 24/11/2026.

## Quyết định của giáo viên

- Đây là **phân hệ mới**, mục thứ 10 trên thanh phân hệ, đứng sau Mô phỏng.
- Vẽ bằng **Canvas2D tự viết**, không dùng WebGL hay thư viện ngoài, chạy được khi không có mạng.
- Bản đầu tiên gồm 4 phần, làm thành 4 đợt; mỗi đợt là một phiên bản:

| Đợt | Phiên bản | Nội dung |
|---|---|---|
| 1 | 102 | Khung phân hệ, thư viện theo bài học, bộ vẽ, chế độ Xem (que – bi / đặc / que, nhãn, cặp electron không liên kết, đo độ dài – góc – góc nhị diện), Tải PNG, Lưu – Mở tệp, Gửi sang NoteMath và Mở lại |
| 2 | 103 | Dựng – sửa: thêm, thay nguyên tố, liên kết bậc 1–3, xóa, điện tích, tự thêm H, “Làm đẹp theo VSEPR”, “Kiểm tra cấu trúc”, hoàn tác, gắn nhanh nhóm |
| 3 | 106 | Chế độ VSEPR (AXₙEₘ, lai hóa, σ/π), cis/trans (nhận biết, đổi), nút mở sang từ Mô phỏng (bài “dự đoán – dựng – kiểm tra” giáo viên bỏ ngày 30/11/2026) |
| 4 | 107 | Tinh thể NaCl (nhân ô, đếm ion), phức chất tứ diện / vuông phẳng / bát diện, đồng phân cis/trans của phức |

Spec chi tiết của đợt 2–4 (duyệt 28/11/2026) ở [`spec/`](spec/capability-map.md): [`SPEC-chung.md`](spec/SPEC-chung.md), [`SPEC-dung-sua.md`](spec/SPEC-dung-sua.md), [`SPEC-vsepr-cistrans.md`](spec/SPEC-vsepr-cistrans.md), [`SPEC-tinh-the-phuc-chat.md`](spec/SPEC-tinh-the-phuc-chat.md). Kế hoạch thực hiện: [`tasks/plan.md`](tasks/plan.md), danh sách việc: [`tasks/todo.md`](tasks/todo.md). Khi làm xong một đợt, phần đặc tả của đợt đó được chép vào tệp này.

## Căn cứ chương trình (Thông tư 32/2018, số dòng theo tệp giáo viên gửi)

| Yêu cầu cần đạt | Dòng | Tính năng | Đợt |
|---|---|---|---|
| Liên kết đơn, đôi, ba; liên kết cho nhận; σ, π | 191 | Thư viện “Liên kết hóa học”, liên kết bội vẽ song song; σ/π tô màu | 1, 3 |
| “Lắp được mô hình phân tử, tinh thể NaCl (theo mô hình có sẵn)” | 191 | Thư viện, dựng – sửa, mẫu NaCl | 1, 2, 4 |
| VSEPR, lai hóa sp, sp², sp³ (CO₂, BF₃, CH₄…) | 211 (Chuyên đề 10.1) | Bấm nguyên tử xem AXₙEₘ, hình học, lai hóa, góc tham khảo; cặp electron không liên kết | 1, 3 |
| Vẽ cấu trúc phân tử, “Lưu được các file, chèn được hình ảnh vào file Word, PowerPoint” | 222–223 (Chuyên đề 10.3) | Tải PNG có nền / không nền, Lưu – Mở tệp `.phantu.json` | 1 |
| “Tính tham số cấu trúc và năng lượng” bằng phương pháp bán kinh nghiệm | 222–223 | Chưa làm (cần máy chủ hoặc thư viện GPL) – chờ giáo viên quyết định | — |
| Đồng phân cấu tạo | 246 | Thư viện: butane / 2-methylpropane, ethanol / dimethyl ether | 1 |
| Hình dạng methane, ethane, ethylene, acetylene, benzene; đồng phân cis/trans | 249–252 | Thư viện; nhận biết, đổi cis/trans | 1, 3 |
| Hình dạng methanol, ethanol, phenol, methanal, ethanal, acetic acid | 256–261 | Thư viện | 1 |
| Glucose, fructose mạch hở, mạch vòng; methylamine, aniline | 293–298 | Thư viện | 1 |
| Tinh thể kim loại | 311 | Mẫu tham khảo (mở rộng – TT32 không nêu kiểu mạng) | 4 |
| Phức chất tứ diện, vuông phẳng, bát diện; đồng phân cis/trans của phức | 331, 346–348 | Mẫu phức, thay phối tử, đồng phân | 4 |
| Mô hình “dạng rỗng, dạng đặc” (danh mục thiết bị) | 532 | Kiểu que – bi / đặc | 1 |

Chương trình không có đồng phân quang học, R/S, nên phân hệ không làm đảo tâm lập thể.

## Tên chất, tên nguyên tố

Danh pháp theo IUPAC, có tham khảo TCVN 5529/5530:2010 (TT32, dòng 451–455). Riêng 13 nguyên tố giữ tên tiếng Việt: vàng, bạc, đồng, chì, sắt, nhôm, kẽm, lưu huỳnh, thiếc, nitơ, natri, kali, thủy ngân.

## Kĩ thuật

**Tệp của module**, ghép theo thứ tự:

| Tệp | Đối tượng | Nội dung |
|---|---|---|
| `data.js` | `PT_DATA` | Bảng nguyên tố: màu CPK, bán kính cộng hóa trị / van der Waals, số electron hóa trị, hóa trị |
| `model.js` | `PT_MODEL` | Phân tử, công thức, khối lượng mol, hóa trị, kiểm tra cấu trúc, tệp lưu, hoàn tác |
| `geom.js` | `PT_GEOM` | VSEPR, lai hóa, hướng cặp electron, đặt nguyên tử mới, tự thêm H, làm đẹp, số đo, cis/trans |
| `lib_data.js` | — | Tọa độ thư viện (sinh tự động) |
| `lib.js` | `PT_LIB` | Nhóm bài, yêu cầu cần đạt, danh sách phân tử |
| `render.js` | `PT_VIEW` | Bộ vẽ Canvas2D |
| `ui.js` | `PHANTU` | Giao diện phân hệ, thanh chế độ (`setMode`, `addMode`, `onChange`) |
| `build.js` | `PHANTU.build` | Chế độ Dựng (đợt 2) |
| `en.js` | — | Bản tiếng Anh |

`PT_MODEL` và `PT_GEOM` là hàm thuần, chạy được trong node.

**Tọa độ thư viện** sinh một lần bằng `python3 plat/tools/gen_phantu_lib.py` (cần `pip install rdkit`), không sửa tay `lib_data.js`:
- Phân tử vô cơ dựng từ hình học VSEPR, với độ dài liên kết và góc tham khảo (H₂O 104,5°, NH₃ 107°…).
- Phân tử hữu cơ nhúng bằng ETKDG rồi tối ưu MMFF94, hạt giống cố định.

**Tệp lưu** `.phantu.json` có dạng `{v:1, kind:'phantu', mol:{atoms:[[nguyên tố, x, y, z, điện tích]], bonds:[[a, b, bậc, cho-nhận]]}, name, lib, view}`. Tọa độ tính bằng Å.

**Liên kết với phân hệ khác:**
- Gửi sang NoteMath: nguồn hình `{app:'phantu', k | file, view, style, labels, lp}`. Nút “Mở lại ở Cấu trúc phân tử” trong NoteMath gọi `PHANTU.open(source)`.
- Soạn đề: đưa hình qua NoteMath rồi kéo vào đề.

**Lưu trên máy:** khóa `phs.phantu.last` ghi phân tử đang mở, kiểu mô hình, nhãn, góc nhìn, chủ đề và chế độ (`mode`); `phs.phantu.el` nguyên tố đang chọn khi dựng; `phs.phantu.autoH` công tắc Tự thêm H.

## Đợt 2 – chế độ Dựng (phiên bản 103)

Spec đầy đủ: [`spec/SPEC-dung-sua.md`](spec/SPEC-dung-sua.md). Phần dưới đây ghi cách đã làm.

**Thanh chế độ** `#ptMode` ở đầu phân hệ: Xem · Dựng. Tệp chế độ đăng kí bằng `PHANTU.addMode(id, tên, {enter, leave, click, bondDrag, info})`; đổi chế độ giữ phân tử, góc nhìn, lịch sử hoàn tác; chế độ lưu trong `phantu.last`.

**Thao tác trên hình (chế độ Dựng):**

| Thao tác | Kết quả |
|---|---|
| Bấm chỗ trống | Thêm nguyên tử của nguyên tố đang chọn trên mặt phẳng nhìn qua tâm; khung trống thì ở gốc tọa độ |
| Bấm nguyên tử | Khác nguyên tố đang chọn thì thay; cùng nguyên tố thì chỉ chọn |
| Kéo nguyên tử → nguyên tử | Liên kết đơn (đã có thì thôi) |
| Kéo nguyên tử → chỗ trống | Nguyên tử mới nối vào theo hướng VSEPR còn trống gần chỗ thả nhất; nguyên tử nguồn có H thì H gần chỗ thả nhất đổi thành nguyên tử mới |
| Bấm liên kết | Đổi bậc 1 → 2 → 3 → 1 |
| Kéo ở chỗ trống, lăn chuột, chụm hai ngón | Xoay, phóng to như chế độ Xem |
| Delete / Backspace | Xóa nguyên tử đang chọn (kèm H của nó) hoặc liên kết đang chọn |
| Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z (⌘ trên Mac) | Hoàn tác / làm lại (100 bước) |

Phím tắt chỉ chạy khi phân hệ đang hiện và không gõ trong ô nhập. Màn chạm: chạm = bấm, vuốt từ nguyên tử = nối liên kết.

**Thanh công cụ Dựng** `#ptBuildBar`: bảng nguyên tố nhanh H C N O F P S Cl Br I B Na và nút Bảng tuần hoàn (hộp thoại 48 nguyên tố theo nhóm, chu kì); Tự thêm H (mặc định bật); Điện tích −/+ (−3…+3); Phân tử mới; Xóa; Hoàn tác; Làm lại bước; Kiểm tra cấu trúc; Làm đẹp theo VSEPR; Gắn nhóm −CH₃, −OH, −NH₂, −COOH, −C₆H₅.

**Tự thêm H** (`PT_GEOM.fixHydrogens`): sau mỗi thao tác chỉ thêm / bỏ H trên nguyên tử nặng vừa đổi, số H theo hóa trị thường gặp nhỏ nhất đủ chứa các liên kết với nguyên tử nặng (có tính điện tích); tọa độ nguyên tử nặng giữ nguyên, H đặt lại theo VSEPR. Xóa một H thì không tự thêm lại. Kim loại, khí hiếm không thêm H.

**Kiểm tra cấu trúc** (`PT_MODEL.check`, `checkMessages`): nguyên tử thiếu / thừa hóa trị có viền đỏ, mỗi lỗi một câu giải thích (số liên kết tính cả bậc, hóa trị số La Mã, cách sửa), tiếng Việt hoặc tiếng Anh theo ngôn ngữ đang chọn. Chỉ báo, không tự sửa (đúng tinh thần “vận dụng được quy tắc octet”).

**Làm đẹp theo VSEPR** (`PT_GEOM.relax`): lò xo độ dài liên kết, khoảng cách 1–3 theo góc VSEPR, kéo thẳng hàng cho góc 180°, giữ phẳng quanh liên kết đôi.

**Gắn nhóm** (`PT_GEOM.attachGroup`): thay một H đầu mạch của nguyên tử đang chọn (đúng hướng H cũ), không có H thì đặt theo hướng VSEPR còn trống; vòng benzene phẳng, liên kết đôi – đơn xen kẽ.

**Phân tử tự dựng:** sửa phân tử thư viện thì bỏ khóa thư viện, ẩn yêu cầu cần đạt; chưa đặt tên thì tên hiển thị là công thức (Hill). Lưu tệp đặt tên theo công thức; Mở tệp đưa về chế độ Xem; Gửi sang NoteMath dùng `source.file`. Mở phân tử khác thì xóa lịch sử hoàn tác.

**Ngoài phạm vi đợt 2** (spec): chọn vùng, di chuyển một phần phân tử; nhập số cho độ dài / góc; gắn vòng khác benzene; tối ưu MMFF94; nhập SMILES, tên chất.

## Đợt 3 – chế độ VSEPR, σ / π, cis/trans (phiên bản 106)

Spec đầy đủ: [`spec/SPEC-vsepr-cistrans.md`](spec/SPEC-vsepr-cistrans.md). Tệp `vsepr.js` (ghép sau `build.js`), thanh chế độ Xem · Dựng · VSEPR.

**Chế độ VSEPR:** cặp electron không liên kết luôn hiện; vào chế độ hoặc mở phân tử mà chưa chọn gì thì tự chọn nguyên tử trung tâm. Bấm một nguyên tử: kiểu VSEPR (AXₙEₘ), số liên kết, số cặp electron không liên kết, hình học electron, hình học phân tử (tên theo bảng `SHAPE`, giáo viên chọn giữ), lai hóa, góc lí tưởng, góc tham khảo, góc đo trên mô hình (`PT_GEOM.vseprInfo`). Dạng 5, 6 miền (sp³d, sp³d²) có nhãn Mở rộng; nguyên tử một liên kết báo không phải nguyên tử trung tâm; kim loại chuyển tiếp báo VSEPR không áp dụng.

**σ / π:** nút “Liên kết σ / π” (chỉ ở chế độ VSEPR, nhớ `phantu.sp`): vạch σ xanh nét liền, vạch π cam nét đứt mảnh hơn; liên kết đơn 1 σ, đôi 1 σ + 1 π, ba 1 σ + 2 π, cho – nhận 1 σ; chú giải và số đếm (`PT_GEOM.sigmaPi`).

**cis / trans:** nút “Nhãn cis/trans” ở mọi chế độ – bật mặc định ở VSEPR, tắt ở Xem và Dựng (giáo viên chọn). Nhãn đặt cạnh C=C ngoài vòng có đồng phân hình học (`PT_GEOM.ctLabels`). Bấm một liên kết ở chế độ VSEPR: loại liên kết, số σ / π; với C=C: nhóm thế trên từng nguyên tử C (`fragFormula`), kết luận cis / trans hoặc câu “Không có đồng phân hình học vì C… có hai nhóm thế giống nhau (…)” (điều kiện a ≠ b, c ≠ d theo TT32 dòng 250); liên kết đôi trong vòng chỉ nêu lí do. Nút “Đổi cis ↔ trans” (`flipCisTrans`) là một bước hoàn tác (`PHANTU.build.apply`); đổi xong phân tử thành phân tử tự dựng mang tên công thức.

**Liên kết với Mô phỏng:** mục `hoa.nt.vsepr` có nút xanh lá “Mở trong Cấu trúc phân tử” (thuộc tính chung `link:{l, when, go}` của khung `MPS2`), chỉ hiện khi có `window.PHANTU`; bấm thì mở đúng phân tử đang chọn (7 chất) ở chế độ VSEPR – `PHANTU.open({k, mode})`.

**Không làm** (giáo viên quyết định 30/11/2026): bài tập “dự đoán – dựng – kiểm tra”, hàm chấm và so đồ thị liên kết (`sameGraph`) – Việc 16, 17 của danh sách việc.

## Đợt 4 – tinh thể, phức chất (phiên bản 107)

Spec đầy đủ: [`spec/SPEC-tinh-the-phuc-chat.md`](spec/SPEC-tinh-the-phuc-chat.md). Hàm thuần `crystal.js` (`PT_CRYSTAL`), giao diện `tinhthe.js` (chế độ **Tinh thể – phức chất**, ghép sau vsepr.js). Cột trái của chế độ là danh sách mẫu thay cho thư viện phân tử: Tinh thể ion (NaCl), Phức chất (5 mẫu), Tinh thể kim loại (mở rộng).

**Tinh thể NaCl** (TT32 dòng 190–191: “Nêu được cấu tạo tinh thể NaCl”, “Lắp được mô hình phân tử, tinh thể NaCl (theo mô hình có sẵn)”): a = 5,64 Å, nhân ô 1×1×1 / 2×2×2 / 3×3×3 (27 / 125 / 343 ion, 3×3×3 vẽ khoảng 2 ms một khung); ion là quả cầu theo bán kính ion Shannon (Na⁺ 1,02 Å, Cl⁻ 1,81 Å – kiểu Đặc ion kề nhau chạm nhau), không có liên kết, cạnh ô mạng nét mảnh; nhãn Nguyên tố ghi Na⁺, Cl⁻. Bấm một ion: 6 ion trái dấu gần nhất (a/2 = 2,82 Å) có vòng sáng và nét đứt, Số phối trí 6; ion ở mặt ngoài khối thì giải thích vì sao thấy ít hơn. Đếm ion: ô gốc (Cl⁻ ở 8 đỉnh, 6 tâm mặt; Na⁺ ở 12 trung điểm cạnh, tâm ô) tô theo vị trí, bảng 8 × 1/8 + 6 × 1/2 = 4 Cl⁻, 12 × 1/4 + 1 = 4 Na⁺. Đang xem tinh thể thì Xem · Dựng · VSEPR mờ (“Chế độ này dành cho phân tử”), bấm vào thì trở về phân tử đang mở trước đó.

**Phức chất** (Hóa học 12 – yêu cầu cần đạt nguyên văn 7 ý giáo viên gửi 30/11/2026; CĐ 12.3 – cis/trans): [Cu(H₂O)₆]²⁺ bát diện, [Cu(NH₃)₄]²⁺ vuông phẳng, [PtCl₂(NH₃)₂] vuông phẳng, [CoCl₂(NH₃)₄]⁺ bát diện, [Zn(NH₃)₄]²⁺ tứ diện (giáo viên chọn mẫu tứ diện và hình học của [Cu(NH₃)₄]²⁺). Phối tử H₂O, NH₃, Cl⁻, OH⁻; nguyên tử cho hướng vào tâm, liên kết cho – nhận nét đứt. Cột phải: nguyên tử trung tâm, số oxi hóa, phối tử, nguyên tử cho, số phối trí, hình học, công thức, điện tích. Bấm một phối tử → Thay bằng H₂O · NH₃ · Cl⁻ · OH⁻, mỗi lần thay một bước hoàn tác (Ctrl+Z, Ctrl+Y). cis / trans cho MA₂B₂ vuông phẳng, MA₄B₂ bát diện: nhãn ở nguyên tử trung tâm, nét đứt nối hai phối tử B, nút Đổi cis ↔ trans; dạng khác báo không có đồng phân cis/trans kèm lí do. Công thức viết phối tử theo IUPAC 2005 (Red Book IR-9.2.3.1): thứ tự chữ cái của công thức phối tử, không xét điện tích – Cl, H₂O, NH₃, OH, ví dụ [Cu(H₂O)₂(NH₃)₄]²⁺, [Cu(NH₃)₃(OH)]⁺ (giáo viên chọn 30/11/2026). Sang chế độ Xem / Dựng / VSEPR thì phức thành phân tử thường, tên là công thức phức.

**Tinh thể kim loại – mở rộng** (TT32 dòng 311 không nêu kiểu mạng; nhãn “Mở rộng — TT32 không nêu kiểu mạng”): lập phương tâm khối (α-Fe, a = 2,87 Å, 2 nguyên tử / ô, số phối trí 8, độ đặc khít 68 %), lập phương tâm diện (Cu, a = 3,61 Å, 4, 12, 74 %), lục phương (Mg, a = 3,21 Å, c = 5,21 Å, lăng trụ lục giác, 6, 12, 74 %); một ô mạng, Đếm nguyên tử theo vị trí.

**Tệp, ảnh, NoteMath** (định dạng giáo viên duyệt 28/11/2026): giữ `v:1`; tệp phức có `mol` (bản cũ mở thành phân tử thường) và `complex:{geom, center, ligands}`; tệp tinh thể chỉ có `crystal:{type, n, count}` (bản cũ báo không mở được). Nguồn hình NoteMath thêm `crystal` / `complex` (phức kèm `file` cho bản cũ). Tải PNG tên `NaCl-3x3x3.png`, `[PtCl2(NH3)2].png`, `Fe-bcc.png`. `phantu.last.tinhthe` nhớ mẫu, số ô, Đếm ion, phức đang sửa.

## Kiểm thử

- `node --test plat/tests/t_phantu.mjs`: hàm thuần (22 nhóm sau đợt 4).
- `node plat/tests/t_phantu.js`: trên trình duyệt, chạy qua máy chủ http cục bộ (113 mục sau đợt 4).
- `node plat/tests/t_mophong.js`: thêm 2 mục nút mở sang từ mục VSEPR (25 mục).
