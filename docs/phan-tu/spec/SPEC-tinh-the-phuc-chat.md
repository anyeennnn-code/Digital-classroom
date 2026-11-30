# Spec: Cấu trúc phân tử — Tinh thể NaCl, phức chất (`tinh-the-phuc-chat`) — V1

*Đợt 4, phiên bản 107. Phụ thuộc: `xem` (dùng thanh chế độ `.seg` của `dung-sua`). Phần chung: [SPEC-chung.md](SPEC-chung.md).*

## Objective

Thêm hai loại cấu trúc không phải phân tử đơn lẻ:
- **Tinh thể ion NaCl**, YCCĐ cốt lõi lớp 10: “Nêu được cấu tạo tinh thể NaCl”, “Lắp được mô hình phân tử, tinh thể NaCl” (TT32 dòng 190–191). Tinh thể kim loại (dòng 311) chỉ là mẫu tham khảo, ghi rõ “mở rộng”.
- **Phức chất**, YCCĐ cốt lõi lớp 12: nguyên tử trung tâm, phối tử, liên kết cho – nhận, dạng hình học tứ diện, vuông phẳng, bát diện, thay thế phối tử (dòng 331); và đồng phân cis/trans của phức ở chuyên đề 12.3 (dòng 346–347).

### Câu chuyện người dùng

- Là học sinh lớp 10, tôi mở ô mạng NaCl, nhân lên 2×2×2, bấm một ion Na⁺ và thấy 6 ion Cl⁻ bao quanh được tô sáng.
- Là học sinh lớp 10, tôi bật “Đếm ion” và thấy bảng: 8 đỉnh × 1/8, 6 mặt × 1/2, 12 cạnh × 1/4, 1 tâm × 1, cộng lại 4 Na⁺ + 4 Cl⁻.
- Là học sinh lớp 12, tôi mở [Cu(H₂O)₆]²⁺, thay lần lượt 4 phối tử H₂O bằng NH₃ và thấy điện tích, công thức phức cập nhật.
- Là học sinh chuyên đề 12.3, tôi mở [PtCl₂(NH₃)₂], thấy nhãn cis, bấm Đổi và thấy dạng trans.

## Yêu cầu chức năng

### Chế độ Tinh thể – phức chất

- Thanh chế độ thêm **Tinh thể – phức chất**. Cột trái của chế độ này là danh sách mẫu thay cho thư viện phân tử, chia hai nhóm Tinh thể / Phức chất.
- Chuyển sang chế độ khác (Xem, Dựng, VSEPR) với mẫu phức chất thì phức được đưa vào như một phân tử thường; với tinh thể thì các chế độ khác bị mờ đi kèm câu “Chế độ này dành cho phân tử”.

### Tinh thể

**`PT_CRYSTAL` (hàm thuần, `crystal.js`):**
- `nacl(n)` với n ∈ {1, 2, 3}: trả về các ion `{el, q, x, y, z, site}` của n×n×n ô mạng lập phương tâm diện, hằng số mạng a = 5,64 Å, `site` ∈ {`corner`, `face`, `edge`, `body`} xét theo **một ô gốc**.
- `countCell(cell)`: đếm theo vị trí trong ô gốc → `{ Na: {corner, face, edge, body, total}, Cl: {…} }`; kết quả phải là 4 Na⁺ và 4 Cl⁻.
- `neighbors(cell, i, k=6)`: k ion trái dấu gần nhất, khoảng cách a/2.
- `metal(type)` với type ∈ {`bcc`, `fcc`, `hcp`}: mẫu tham khảo, cờ `ext: true`.

**Giao diện:**
- Vẽ ion bằng quả cầu (Na⁺ nhỏ, Cl⁻ lớn, theo bán kính ion), không vẽ liên kết; vẽ cạnh ô mạng bằng nét mảnh; nhãn điện tích bật / tắt.
- Nút nhân ô **1×1×1 / 2×2×2 / 3×3×3**.
- Bấm một ion → tô sáng 6 ion bao quanh và nối bằng nét đứt; cột phải ghi “Số phối trí: 6”.
- Công tắc **“Đếm ion”**: tô màu ion theo vị trí (đỉnh, mặt, cạnh, tâm), cột phải hiện bảng đếm và tổng 4 Na⁺ + 4 Cl⁻, công thức NaCl.
- Kiểu đặc / que – bi dùng lại: đặc = bán kính ion thật (thấy ion chạm nhau), que – bi = cầu nhỏ để nhìn xuyên.
- Mẫu kim loại (lập phương tâm khối, lập phương tâm diện, lục phương) có nhãn **“Mở rộng — TT32 không nêu kiểu mạng”**.
- 3×3×3 NaCl (≈ 343 ion) vẫn xoay mượt: vẽ < 16 ms một khung.

### Phức chất

**`PT_CRYSTAL` (phần phức):**
- `complex(geom, center, ligands)` với geom ∈ {`tetrahedral`, `square-planar`, `octahedral`}: đặt nguyên tử trung tâm ở gốc, phối tử theo hướng lí tưởng, nguyên tử cho của phối tử hướng vào tâm, liên kết trung tâm – phối tử là liên kết cho – nhận (vẽ nét đứt như đợt 1).
- Phối tử hỗ trợ: H₂O, NH₃, Cl⁻, OH⁻ (theo ví dụ ở TT32 dòng 331).
- `replaceLigand(cx, pos, ligand)`; `formula(cx)` cho công thức phức có ngoặc vuông và điện tích (ví dụ `[Cu(NH₃)₄(H₂O)₂]²⁺`); `charge = số oxi hóa trung tâm + tổng điện tích phối tử`.
- `isomer(cx)`: với phức vuông phẳng MA₂B₂ và bát diện MA₄B₂ trả về `cis` / `trans`; dạng khác trả về `null` kèm lí do. `flipIsomer(cx)` đổi cis ↔ trans.

**Mẫu có sẵn** (đề xuất, cần duyệt):

| Mẫu | Hình học | Ghi chú |
|---|---|---|
| [Cu(H₂O)₆]²⁺ | bát diện | phức aqua |
| [Cu(NH₃)₄]²⁺ | vuông phẳng | sản phẩm thay thế phối tử |
| [PtCl₂(NH₃)₂] | vuông phẳng | cis / trans |
| [Co(NH₃)₄Cl₂]⁺ | bát diện | MA₄B₂, cis / trans |
| [Zn(NH₃)₄]²⁺ | tứ diện | ví dụ tứ diện (cần giáo viên chọn) |

**Giao diện:**
- Cột phải: nguyên tử trung tâm, số oxi hóa, phối tử, nguyên tử cho, **số phối trí**, hình học, công thức phức, điện tích.
- Bấm một phối tử → bảng chọn phối tử thay thế; mỗi lần thay là một bước trong `History`.
- Nhãn cis / trans khi phức có dạng MA₂B₂ vuông phẳng hoặc MA₄B₂ bát diện; nút **Đổi cis ↔ trans**; dạng khác báo “Phức này không có đồng phân cis/trans”.

### Lưu, ảnh, NoteMath

- Tải PNG hoạt động với cả tinh thể và phức.
- Lưu tệp: định dạng `{v:1, kind:'phantu', mol, view}` thêm trường tùy chọn `crystal: {type, n}` hoặc `complex: {geom, center, ligands}`. Tệp đợt 1–3 vẫn mở được; tệp có trường mới mở ở bản cũ thì hiện như phân tử thường (với phức) hoặc báo không mở được (với tinh thể). **Giáo viên đã duyệt ngày 28/11/2026** (phương án 1).
- Gửi NoteMath / Mở lại: `source` thêm `crystal` / `complex` tương tự.
- `phantu.last` nhớ mẫu đang mở, kích thước ô, công tắc Đếm ion.

## Tệp sửa

- Trong module: `crystal.js` (mới), `module.json` (thêm `crystal.js` vào mục `files`; build ghép đúng các tệp có trong mục này), `render.js` (vẽ ion không liên kết, cạnh ô mạng, tô theo vị trí), `ui.js`, `en.js`, `view.html`; `data.js` (thêm bán kính ion Na⁺, Cl⁻ và số oxi hóa thường gặp của Cu, Pt, Co, Zn: đợt 1 chưa có hai trường này, trường `val` là hóa trị; Cu, Zn, Co, Pt đã có trong bảng).
- Ngoài module: `CLAUDE.md`, `docs/phan-tu/DAC-TA.md`, `docs/phan-tu/TIEN-DO.md`.

## Testing Strategy

**Hàm thuần** (`t_phantu.mjs`, thêm nhóm):
- Đếm ion NaCl: `countCell(nacl(1))` = 4 Na⁺ + 4 Cl⁻, đúng từng vị trí; số ion `nacl(2)`, `nacl(3)` đúng; mọi ion có đúng 6 ion trái dấu ở khoảng cách a/2 (trừ ion biên).
- Phức: 5 mẫu có số phối trí, điện tích, công thức đúng; thay 4 H₂O bằng NH₃ trong [Cu(H₂O)₆]²⁺ cho [Cu(NH₃)₄(H₂O)₂]²⁺.
- Đồng phân phức: [PtCl₂(NH₃)₂] cis và trans nhận đúng, đổi hai lần trở về; [Co(NH₃)₄Cl₂]⁺ cis / trans đúng; [Cu(H₂O)₆]²⁺ báo không có.
- Tệp: lưu rồi mở lại tinh thể và phức giữ nguyên; tệp đợt 1 vẫn mở được.

**Trình duyệt** (`t_phantu.js`):
- NaCl 2×2×2: số ion vẽ ra đúng; bấm Na⁺ ở giữa → 6 Cl⁻ được tô.
- Bật Đếm ion → bảng hiện 4 Na⁺ + 4 Cl⁻.
- Phức bát diện: mở [Cu(H₂O)₆]²⁺, thay một phối tử, Ctrl+Z trả lại.
- [PtCl₂(NH₃)₂] đổi cis ↔ trans, nhãn đổi theo.
- NaCl 3×3×3 vẽ < 16 ms một khung.
- Tải PNG, Lưu – Mở tệp, Gửi NoteMath – Mở lại với cả NaCl và phức.
- English, tối, 400 px.

**Hồi quy:** `t_notemath.js`, `t_notemath_mm.js`, `t_mob.py`, `build.py --iso` + `t_iso.py`.

## Success Criteria

- [x] Ô mạng NaCl nhân được 1×1×1 / 2×2×2 / 3×3×3, vẽ mượt, đếm ion cho đúng 4 Na⁺ + 4 Cl⁻ kèm bảng theo vị trí.
- [x] Bấm ion bất kì (không ở biên) đều thấy đúng 6 ion trái dấu bao quanh.
- [x] Mẫu kim loại có nhãn “mở rộng”.
- [x] Đủ ba hình học phức; thay phối tử cập nhật công thức, điện tích, số phối trí và hoàn tác được.
- [x] cis/trans của phức vuông phẳng MA₂B₂ và bát diện MA₄B₂ nhận đúng và đổi được; dạng khác báo không có.
- [x] Tệp, PNG, NoteMath hoạt động cho cả tinh thể và phức; tệp cũ vẫn mở được.
- [x] Kiểm thử mới qua, kiểm thử cũ không hỏng thêm; ảnh chụp đã gửi giáo viên.

## Boundaries (khác phần chung)

- **Đã duyệt:** thêm trường tùy chọn `crystal` / `complex` vào định dạng tệp và `source` của NoteMath (giữ `v:1`, tệp cũ vẫn mở được).
- **Ask first:** đổi thêm định dạng tệp ngoài hai trường trên; danh sách mẫu phức; thêm phối tử ngoài H₂O, NH₃, Cl⁻, OH⁻.
- **Never:** cho sửa vector mạng hay tạo ô mạng tùy ý (chỉ mẫu có sẵn, đúng “theo mô hình có sẵn”).

## Out of Scope (Deferred)

- Đồng phân ion hóa và đồng phân liên kết của phức (TT32 dòng 347): kế hoạch chỉ có cis/trans.
- Phối tử nhiều càng (en, oxalate), dung lượng phối trí > 1.
- Phức sinh học chlorophyll, heme B, B12; cisplatin / carboplatin dạng chỉ đọc.
- Liên kết theo thuyết liên kết hóa trị (lai hóa của nguyên tử trung tâm trong phức).
- Chế độ “lắp ô NaCl theo mẫu” cho học sinh tự đặt ion.
- Mạng tinh thể khác (CsCl, kim cương, graphite): TT32 không có.

## Open Questions

1. ~~Có đồng ý mở rộng định dạng tệp và `source` NoteMath bằng trường `crystal` / `complex` không?~~ **Đã trả lời 28/11/2026: đồng ý.**
2. ~~Ví dụ phức tứ diện dùng chất nào?~~ **[Zn(NH₃)₄]²⁺** (giáo viên chọn 30/11/2026).
3. ~~[Cu(NH₃)₄]²⁺ vuông phẳng hay theo bộ sách?~~ **Vuông phẳng** (giáo viên chọn 30/11/2026).
5. **Đã trả lời 30/11/2026: theo IUPAC 2005, thứ tự chữ cái của công thức phối tử (Cl, H₂O, NH₃, OH).** Thứ tự viết phối tử trong công thức: bảng mẫu ở trên viết [PtCl₂(NH₃)₂] nhưng [Co(NH₃)₄Cl₂]⁺ – hai quy tắc ngược nhau. Bản làm theo IUPAC 2005 (phối tử anion trước, rồi NH₃, rồi H₂O): [PtCl₂(NH₃)₂], [CoCl₂(NH₃)₄]⁺, [Cu(NH₃)₄(H₂O)₂]²⁺ – chờ giáo viên xác nhận hoặc chọn cách SGK đang dùng.
4. ~~Tinh thể kim loại có cần ở đợt này không?~~ **Có** – giáo viên yêu cầu làm Việc 27 (30/11/2026); để ở nhóm “Tinh thể kim loại – Mở rộng — TT32 không nêu kiểu mạng”.
