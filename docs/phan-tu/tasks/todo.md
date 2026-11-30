# Todo: Cấu trúc phân tử — đợt 2–4

Kế hoạch: [`tasks/plan.md`](plan.md). Spec: [`spec/`](../spec/capability-map.md).

Đường dẫn tính từ `plat/`; `M/` = `plat/modules/phantu/`.

**Lệnh kiểm tra dùng chung** (gọi tắt trong từng việc):
- `BUILD` = `python3 build.py`
- `UNIT` = `node --test tests/t_phantu.mjs`
- `E2E` = `node tests/t_phantu.js`
- `REG` = `node tests/t_notemath.js; node tests/t_notemath_mm.js; python3 tests/t_mob.py; python3 build.py --iso; python3 tests/t_iso.py`

**Definition of Done cho mọi việc:** `BUILD` sạch, `UNIT` và `E2E` qua, chuỗi mới có bản tiếng Anh, CSS trong phạm vi `#v-phan-tu`, không có lỗi console.

---

## Đợt 2 — Dựng – sửa (phiên bản 103)

- [x] **Việc 0: Đối chiếu spec với mã đợt 1** — XS, chỉ đọc — xong 28/11/2026, biên bản [`doi-chieu-viec-0.md`](doi-chieu-viec-0.md)
  - Mô tả: Đọc `M/*.js`, `module.json`, `plat/modules/README.md`, `docs/phan-tu/DAC-TA.md`, `tests/t_phantu.*`. Ghi lại tên hàm thật của `PT_MODEL`, `PT_GEOM`, `PT_VIEW`, `PHANTU`, cách store, cách test trình duyệt mở trang.
  - Chấp nhận:
    - [x] Mọi tên hàm / khóa / tệp spec nhắc tới đã khớp mã hoặc spec đã được sửa theo mã.
    - [x] Biết `ui.js` hiện dài bao nhiêu dòng để chốt có tách `build.js` không.
    - [x] Xác nhận NoteMath (`notemath/start.js`, `nm_media/index.js`) cất và trả `source` nguyên vẹn, kể cả trường lạ, để Việc 26 không phải sửa NoteMath.
  - Kiểm tra: `BUILD`, `UNIT`, `E2E` qua trên nhánh mới trước khi sửa gì.
  - Phụ thuộc: không. Tệp: `spec/*.md` (nếu phải sửa).

- [x] **Việc 1: Thanh chế độ Xem · Dựng** — S — xong 28/11/2026
  - Chấp nhận:
    - [x] `.seg` hiện ở đầu phân hệ; `PHANTU.setMode('xem'|'dung')` đổi chế độ, giữ phân tử và góc nhìn.
    - [x] Chế độ lưu trong `phantu.last`, tải lại trang giữ chế độ.
    - [x] Có `PHANTU.onChange(fn)` phát khi phân tử đổi.
  - Kiểm tra: `E2E` thêm mục “đổi chế độ + tải lại”.
  - Phụ thuộc: 0. Tệp: `M/ui.js`, `M/build.js` (mới, khung rỗng), `M/view.html`, `M/en.js`, `tests/t_phantu.js`.

- [x] **Việc 2: Thêm nguyên tử, thay nguyên tố, bảng nguyên tố nhanh** — M — xong 28/11/2026
  - Chấp nhận:
    - [x] Bảng nhanh H C N O F P S Cl Br I B Na, mặc định C.
    - [x] Bấm chỗ trống thêm nguyên tử trên mặt phẳng qua tâm phân tử (rỗng thì ở gốc); bấm nguyên tử khác nguyên tố thì thay, cùng nguyên tố thì chọn.
    - [x] Hit-test chọn nguyên tử gần mắt nhất, đúng ở cả kiểu que – bi và đặc.
  - Kiểm tra: `E2E` bấm 2 lần chỗ trống → 2 nguyên tử C; bấm vào một C với O đang chọn → CO.
  - Phụ thuộc: 1. Tệp: `M/build.js`, `M/render.js`, `M/view.html`, `M/en.js`, `tests/t_phantu.js`.

- [x] **Việc 3: Kéo tạo liên kết, bấm đổi bậc** — M — xong 28/11/2026
  - Chấp nhận:
    - [x] Kéo nguyên tử → nguyên tử tạo liên kết đơn (đã có thì bỏ qua); kéo nguyên tử → chỗ trống thêm nguyên tử mới qua `PT_GEOM.attach`; có nét xem trước khi kéo.
    - [x] Bấm liên kết đổi 1 → 2 → 3 → 1 (`PT_MODEL.cycleBond`).
    - [x] Kéo bắt đầu ở chỗ trống vẫn xoay; chạm hoạt động như chuột.
  - Kiểm tra: `UNIT` nhóm 11 (đổi bậc); `E2E` dựng C=C bằng chuột và bằng chạm.
  - Phụ thuộc: 2. Tệp: `M/model.js`, `M/build.js`, `M/render.js`, `tests/t_phantu.mjs`, `tests/t_phantu.js`.

- [x] **Việc 4: Xóa và điện tích hình thức** — S — xong 28/11/2026
  - Chấp nhận:
    - [x] Nút Xóa, phím Delete / Backspace xóa nguyên tử đang chọn kèm liên kết và H của nó (`PT_MODEL.removeAtoms`), hoặc liên kết đang chọn.
    - [x] Ô điện tích −/+ trong −3…+3 khi chọn một nguyên tử; nhãn điện tích vẽ cạnh nguyên tử.
  - Kiểm tra: `UNIT` nhóm 11 (xóa kèm H); `E2E` xóa O của ethanol, đặt N +1.
  - Phụ thuộc: 3. Tệp: `M/model.js`, `M/build.js`, `M/render.js`, `tests/t_phantu.mjs`, `tests/t_phantu.js`.

- [x] **Việc 5: Tự thêm H** — S — xong 28/11/2026
  - Chấp nhận:
    - [x] Công tắc mặc định bật; sau mỗi thao tác chỉ thêm / bỏ H trên nguyên tử nặng vừa đổi; tọa độ nguyên tử nặng không đổi.
    - [x] Tắt thì không thêm / bỏ H.
  - Kiểm tra: `E2E` 2 C + liên kết đôi → C₂H₄; tắt công tắc, dựng C–C → C₂.
  - Phụ thuộc: 4. Tệp: `M/build.js`, `M/view.html`, `M/en.js`, `tests/t_phantu.js`.

- [x] **Việc 6: Hoàn tác / làm lại và phím tắt** — S — xong 28/11/2026
  - Chấp nhận:
    - [x] Mọi thao tác ở Việc 2–5 là một bước `History`; nút và Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z.
    - [x] Phím tắt chỉ chạy khi phân hệ đang hiện và tiêu điểm không ở ô nhập.
  - Kiểm tra: `E2E` Ctrl+Z ×3, Ctrl+Y ×3 về đúng trạng thái; gõ trong ô tìm không kích hoạt phím.
  - Phụ thuộc: 5. Tệp: `M/build.js`, `M/ui.js`, `tests/t_phantu.js`.

### Checkpoint A — đạt 28/11/2026
- [x] `BUILD`, `UNIT`, `E2E`, `REG` qua (`t_phantu.mjs` 12/12, `t_phantu.js` 61/61, `t_notemath.js` 38/38, `t_notemath_mm.js` 45/45, `t_mob.py` 11/11, `t_iso.py` – lỗi ở `phantu` chỉ dừng Cấu trúc phân tử; `t_tour.js` 15/15, một lần lỗi thất thường ở bước tải lại trang như đã biết).
- [x] Dựng ethylene, acetylene từ khung trống bằng chuột và chạm.
- [x] Gửi giáo viên ảnh chụp chế độ Dựng để xem sớm.

- [x] **Việc 7: Kiểm tra cấu trúc kèm câu giải thích** — M — xong 28/11/2026
  - Chấp nhận:
    - [x] Nút Kiểm tra tô đỏ nguyên tử thiếu / thừa hóa trị; cột phải liệt kê từng lỗi bằng câu vi / en (`PT_MODEL.checkMessages`); không lỗi thì “Cấu trúc hợp lệ”.
    - [x] Không tự sửa cấu trúc.
  - Kiểm tra: `UNIT` nhóm 13 (CH₅, C₂H₃); `E2E` tắt Tự thêm H, C–C → 2 nguyên tử tô đỏ.
  - Phụ thuộc: 6. Tệp: `M/model.js`, `M/build.js`, `M/render.js`, `M/en.js`, `tests/t_phantu.mjs`.

- [x] **Việc 8: Làm đẹp theo VSEPR** — XS — xong 28/11/2026
  - Chấp nhận:
    - [x] Nút gọi `PT_GEOM.relax`, là một bước `History`.
    - [x] Phân tử 50 nguyên tử xong < 300 ms.
  - Kiểm tra: `E2E` đo thời gian; góc H–C–H của CH₄ dựng lệch về 109,5° ± 2°.
  - Phụ thuộc: 6. Tệp: `M/build.js`, `tests/t_phantu.js`.

- [x] **Việc 9: Gắn nhanh nhóm** — M — xong 28/11/2026
  - Chấp nhận:
    - [x] −CH₃, −OH, −NH₂, −COOH, benzene gắn vào nguyên tử đang chọn (thay một H nếu có) qua `PT_GEOM.attachGroup`.
    - [x] Không có hai nguyên tử gần hơn 0,8 Å; là một bước `History`.
  - Kiểm tra: `UNIT` nhóm 12 (5 nhóm trên CH₄, `check` không lỗi).
  - Phụ thuộc: 6. Tệp: `M/geom.js`, `M/build.js`, `M/view.html`, `M/en.js`, `tests/t_phantu.mjs`.

- [x] **Việc 10: Phân tử tự dựng — lưu, mở, NoteMath, tải lại** — M — xong 28/11/2026
  - Chấp nhận:
    - [x] Sửa phân tử thư viện thì bỏ `k`, tên là công thức Hill, ẩn YCCĐ; có nút “Phân tử mới” (hoàn tác được).
    - [x] Lưu / Mở `.phantu.json`, Gửi NoteMath với `source.file` và Mở lại ra đúng phân tử; tải lại trang giữ phân tử tự dựng.
  - Kiểm tra: `E2E` ethanol → thay O bằng N → Gửi NoteMath → Mở lại ra C₂H₇N; `REG` (NoteMath).
  - Phụ thuộc: 7. Tệp: `M/ui.js`, `M/build.js`, `M/en.js`, `tests/t_phantu.js`.

- [x] **Việc 11: Hộp thoại Bảng tuần hoàn** — S — xong 28/11/2026
  - Chấp nhận:
    - [x] Hiện mọi nguyên tố trong `PT_DATA` theo vị trí bảng tuần hoàn, tên theo TT32; chọn xong thành nguyên tố đang chọn; đóng bằng Esc.
    - [x] Vừa màn 400 px không cuộn ngang trang.
  - Kiểm tra: `E2E` chọn Pt từ hộp thoại rồi đặt nguyên tử.
  - Phụ thuộc: 2. Tệp: `M/build.js`, `M/view.html`, `M/en.js`, `tests/t_phantu.js`.

- [x] **Việc 12: Hoàn thiện đợt 2** — S — xong 28/11/2026
  - Chấp nhận:
    - [x] 400 px không cuộn ngang, ≤ 900 px xếp dọc; tối và English đúng.
    - [x] `CLAUDE.md` (phiên bản 103, danh sách kiểm thử), `docs/phan-tu/DAC-TA.md`, `docs/phan-tu/TIEN-DO.md` cập nhật.
    - [x] Ảnh chụp sáng / tối, 1440 / 400 px.
  - Kiểm tra: `BUILD`, `UNIT`, `E2E`, `REG`, `node tests/t_tour.js`.
  - Phụ thuộc: 8–11. Tệp: `M/view.html`, `CLAUDE.md`, `docs/phan-tu/DAC-TA.md`, `docs/phan-tu/TIEN-DO.md`.

### Checkpoint đợt 2
- [x] Đủ Success Criteria của `spec/SPEC-dung-sua.md` (28/11/2026, chi tiết ở `docs/phan-tu/TIEN-DO.md`).
- [ ] Giáo viên duyệt. Commit / PR / gộp / xuất bản **chỉ khi giáo viên yêu cầu**.

---

## Đợt 3 — VSEPR, cis/trans, bài dự đoán (phiên bản 106)

- [x] **Việc 13: Chế độ VSEPR và cột thông tin** — M — xong 28/11/2026
  - Chấp nhận:
    - [x] `.seg` thêm VSEPR; cặp electron luôn hiện; bấm nguyên tử trung tâm hiện AXₙEₘ, hình học electron, hình học phân tử, lai hóa, góc lí tưởng, góc tham khảo, góc đo.
    - [x] Dạng ngoài chuyên đề 10.1 có nhãn “mở rộng”; nguyên tử một liên kết báo “không phải trung tâm”.
  - Kiểm tra: `UNIT` bộ ca vàng 12 chất có tên hình học + cờ `ext`; `E2E` NH₃ → AX₃E₁, chóp tam giác, sp³.
  - Phụ thuộc: Checkpoint đợt 2. Tệp: `M/vsepr.js` (mới), `M/geom.js`, `M/ui.js`, `M/en.js`, `tests/t_phantu.mjs`.

- [x] **Việc 14: Tô σ / π** — S — xong 28/11/2026
  - Chấp nhận:
    - [x] Công tắc σ/π; đơn = σ, đôi = σ + π, ba = σ + 2π; vạch π khác nét; có chú giải; rõ ở sáng và tối.
  - Kiểm tra: `UNIT` ethylene 5σ+1π, acetylene 3σ+2π, CO₂ 2σ+2π; ảnh chụp tối.
  - Phụ thuộc: 13. Tệp: `M/geom.js`, `M/render.js`, `M/vsepr.js`, `M/view.html`, `tests/t_phantu.mjs`.

- [x] **Việc 15: Nhãn và đổi cis/trans** — M — xong 28/11/2026
  - Chấp nhận:
    - [x] Công tắc “Nhãn cis/trans” (bật ở VSEPR, tắt ở Xem); nhãn đặt cạnh C=C.
    - [x] Bấm C=C hiện a, b, c, d, kết luận hoặc “Không có đồng phân hình học” nêu nhóm trùng; nút Đổi (`flipCisTrans`) là một bước `History`.
  - Kiểm tra: `UNIT` but-2-ene, but-1-ene, 2-methylbut-2-ene; `E2E` cis → Đổi → trans → Ctrl+Z → cis.
  - Phụ thuộc: 13. Tệp: `M/render.js`, `M/vsepr.js`, `M/en.js`, `tests/t_phantu.mjs`, `tests/t_phantu.js`.

### Checkpoint B — đạt 28/11/2026
- [x] `BUILD`, `UNIT`, `E2E`, `REG` qua (`t_tour.js` mục “Tải lại trang: NoteMath…” chập chờn, hỏng cả trên bản trước thay đổi).
- [x] Mọi nguyên tử trung tâm và mọi C=C trong 53 phân tử cho kết quả đúng (172 nguyên tử trung tâm, 23 liên kết C=C; nhãn cis/trans chỉ ở cis-, trans-but-2-ene và cis-, trans-1,2-dichloroethene).

- [ ] ~~**Việc 16: Đề bài tập và hàm chấm** — M (hàm thuần)~~ — **bỏ** (giáo viên xác nhận 30/11/2026)
  - Chấp nhận:
    - [ ] `PT_LIB.tasks` có 14 bài theo spec (10 bài + BeCl₂, SO₂ + đồng phân C₂H₆O, C₄H₁₀ – giáo viên chọn 28/11/2026), mỗi bài có `src`, `predict`, `target`, `explain` vi / en.
    - [ ] Hàm thuần so cấu trúc theo đồ thị liên kết (`PT_MODEL.sameGraph(a, b)`: cùng nguyên tố, cùng cách nối và bậc liên kết, không so tọa độ) – giáo viên chọn làm ngay ở đợt 3; bài 13 (đồng phân của ethanol → dimethyl ether) và bài 14 (đồng phân mạch nhánh của butane → 2-methylpropane) dùng hàm này để chấm; dựng lại đúng chất gốc thì Chưa đạt kèm giải thích.
    - [ ] Hàm `grade(task, mol, pred)` trả `{predOk, ok, reasons[]}`; chạy `check` trước, so công thức, điện tích, AXₙEₘ, bậc liên kết, nhãn cis/trans; không so tọa độ.
  - Kiểm tra: `UNIT` — đáp án mẫu của mọi bài Đạt; biến thể sai (BF₃ thêm cặp e, cis thay trans) Chưa đạt với lí do đúng.
  - Phụ thuộc: 15. Tệp: `M/lib.js`, `M/vsepr.js`, `M/en.js`, `tests/t_phantu.mjs`.

- [ ] ~~**Việc 17: Luồng làm bài trên giao diện** — M~~ — **bỏ** (giáo viên xác nhận 30/11/2026)
  - Chấp nhận:
    - [ ] Mục “Bài tập” trong thư viện có danh sách và dấu Đạt.
    - [ ] Đề → chọn dự đoán (bắt buộc) → Dựng với khung trống → Nộp → hai kết quả Dự đoán / Cấu trúc kèm lí do và giải thích → làm lại được.
    - [ ] Lưu `phantu.tasks` `{pred, predOk, ok, tries, at}`; tải lại vẫn còn.
  - Kiểm tra: `E2E` làm trọn bài BF₃ → Đạt → tải lại thấy dấu Đạt.
  - Phụ thuộc: 16. Tệp: `M/vsepr.js`, `M/ui.js`, `M/view.html`, `M/en.js`, `tests/t_phantu.js`.

- [x] **Việc 18: Nút mở sang từ Mô phỏng** — S — xong 30/11/2026
  - Chấp nhận:
    - [x] Mục `hoa.nt.vsepr` có nút “Mở trong Cấu trúc phân tử”, chỉ hiện khi có `window.PHANTU`.
    - [x] Bấm thì sang `#phan-tu`, chế độ VSEPR, đúng phân tử cho cả 7 mục.
  - Kiểm tra: `node tests/t_mophong.js`; `E2E` thêm mục mở sang.
  - Phụ thuộc: 13. Tệp: `mophonghientuong/sims_hoa.js`, `tests/t_mophong.js`, `tests/t_phantu.js`.

- [x] **Việc 19: Hoàn thiện đợt 3** — S — xong 30/11/2026
  - Chấp nhận: như Việc 12 cho phiên bản 106.
  - Kiểm tra: `BUILD`, `UNIT`, `E2E`, `REG`, `t_mophong.js`, `t_tour.js`.
  - Phụ thuộc: 14, 18 (17 đã bỏ). Tệp: `M/view.html`, `CLAUDE.md`, `docs/phan-tu/*.md`.

### Checkpoint đợt 3
- [x] Đủ Success Criteria của `spec/SPEC-vsepr-cistrans.md`, trừ tiêu chí bài tập (bỏ theo quyết định 30/11/2026) – 30/11/2026, chi tiết ở `docs/phan-tu/TIEN-DO.md`.
- [x] Giáo viên duyệt và yêu cầu xuất bản (30/11/2026) – phiên bản 106.

---

## Đợt 4 — Tinh thể NaCl, phức chất (phiên bản 107)

- [x] **Việc 20: `crystal.js` — NaCl (hàm thuần)** — S — xong 30/11/2026
  - Chấp nhận:
    - [x] `nacl(n)` n ∈ {1,2,3}, a = 5,64 Å, mỗi ion có `site` theo ô gốc.
    - [x] `countCell` = 4 Na⁺ + 4 Cl⁻ đúng từng vị trí; `neighbors(i)` cho 6 ion trái dấu ở a/2.
  - Kiểm tra: `UNIT` nhóm đếm ion và láng giềng.
  - Phụ thuộc: Checkpoint đợt 3. Tệp: `M/crystal.js` (mới), `M/module.json`, `M/data.js` (bán kính ion), `tests/t_phantu.mjs`.

- [x] **Việc 21: Chế độ Tinh thể – phức chất, vẽ ô NaCl, nhân ô** — M — xong 30/11/2026
  - Chấp nhận:
    - [x] `.seg` thêm chế độ; cột trái là danh sách mẫu; chế độ phân tử bị mờ khi đang xem tinh thể.
    - [x] Vẽ ion không liên kết, cạnh ô nét mảnh, nhãn điện tích; nút 1×1×1 / 2×2×2 / 3×3×3; đặc / que – bi.
    - [x] 3×3×3 vẽ < 16 ms một khung (≈ 2 ms trên máy kiểm thử).
  - Kiểm tra: `E2E` NaCl 2×2×2 số ion đúng; đo khung hình 3×3×3.
  - Phụ thuộc: 20. Tệp: `M/render.js`, `M/ui.js`, `M/view.html`, `M/en.js`, `tests/t_phantu.js`.

- [x] **Việc 22: Tô 6 ion bao quanh và “Đếm ion”** — S — xong 30/11/2026
  - Chấp nhận:
    - [x] Bấm ion → tô 6 ion trái dấu, nối nét đứt, “Số phối trí: 6”.
    - [x] Công tắc Đếm ion tô theo vị trí, bảng đếm và tổng 4 Na⁺ + 4 Cl⁻.
  - Kiểm tra: `E2E` bấm Na⁺ giữa ô 2×2×2 → 6 Cl⁻ được tô; bật Đếm ion → bảng đúng.
  - Phụ thuộc: 21. Tệp: `M/ui.js`, `M/render.js`, `M/en.js`, `tests/t_phantu.js`.

### Checkpoint C — đạt 30/11/2026
- [x] `BUILD`, `UNIT`, `E2E`, `REG` qua; ảnh chụp NaCl gửi giáo viên.

- [x] **Việc 23: Phức chất (hàm thuần)** — M — xong 30/11/2026
  - Chấp nhận:
    - [x] `complex(geom, center, ligands)` cho tứ diện, vuông phẳng, bát diện; nguyên tử cho hướng vào tâm; liên kết cho – nhận.
    - [x] `replaceLigand`, `formula`, `charge`; 5 mẫu ([Cu(H₂O)₆]²⁺, [Cu(NH₃)₄]²⁺, [PtCl₂(NH₃)₂], [Co(NH₃)₄Cl₂]⁺, [Zn(NH₃)₄]²⁺) đúng số phối trí, công thức, điện tích.
    - [x] `isomer` / `flipIsomer` cho MA₂B₂ vuông phẳng và MA₄B₂ bát diện; dạng khác `null` kèm lí do.
  - Kiểm tra: `UNIT` nhóm phức và đồng phân phức.
  - Phụ thuộc: 20. Tệp: `M/crystal.js`, `M/data.js`, `tests/t_phantu.mjs`.

- [x] **Việc 24: Giao diện phức chất và thay phối tử** — M — xong 30/11/2026
  - Chấp nhận:
    - [x] Mở mẫu phức; cột phải hiện trung tâm, số oxi hóa, phối tử, nguyên tử cho, số phối trí, hình học, công thức, điện tích.
    - [x] Bấm phối tử → chọn H₂O / NH₃ / Cl⁻ / OH⁻; mỗi lần thay là một bước `History`.
    - [x] Chuyển sang Xem / VSEPR thì phức hiện như phân tử thường.
  - Kiểm tra: `E2E` [Cu(H₂O)₆]²⁺ thay 1 phối tử → công thức đổi → Ctrl+Z trả lại.
  - Phụ thuộc: 21, 23. Tệp: `M/ui.js`, `M/render.js`, `M/view.html`, `M/en.js`, `tests/t_phantu.js`.

- [x] **Việc 25: cis/trans của phức trên giao diện** — S — xong 30/11/2026
  - Chấp nhận:
    - [x] Nhãn cis / trans cho MA₂B₂ vuông phẳng, MA₄B₂ bát diện; nút Đổi là một bước `History`; dạng khác báo không có.
  - Kiểm tra: `E2E` [PtCl₂(NH₃)₂] Đổi → nhãn trans.
  - Phụ thuộc: 24. Tệp: `M/ui.js`, `M/render.js`, `M/en.js`, `tests/t_phantu.js`.

- [x] **Việc 26: Lưu tệp, PNG, NoteMath cho tinh thể và phức** — M — định dạng đã duyệt 28/11/2026 — xong 30/11/2026
  - Chấp nhận:
    - [x] Tệp và `source` NoteMath thêm trường tùy chọn `crystal: {type, n}` / `complex: {geom, center, ligands}`, giữ `v:1`; tệp và ảnh NoteMath đợt 1–3 vẫn mở được.
    - [x] Mở tệp có trường mới: phức khôi phục được thay phối tử và cis/trans; tinh thể khôi phục đúng mẫu và kích thước ô.
    - [x] Tải PNG, Gửi NoteMath, Mở lại đúng cho NaCl và phức; `phantu.last` nhớ mẫu, kích thước ô, Đếm ion.
  - Kiểm tra: `UNIT` lưu / mở tinh thể, phức, tệp đợt 1; `E2E` NoteMath vòng đi – về; `REG`.
  - Phụ thuộc: 22, 25. Tệp: `M/model.js`, `M/ui.js`, `M/crystal.js`, `tests/t_phantu.mjs`, `tests/t_phantu.js`.

- [x] **Việc 27: Mẫu tinh thể kim loại (mở rộng)** — S — giáo viên yêu cầu làm 30/11/2026 — xong 30/11/2026
  - Chấp nhận:
    - [x] `metal('bcc'|'fcc'|'hcp')` với `ext: true`; trong danh sách mẫu có nhãn “Mở rộng — TT32 không nêu kiểu mạng”.
  - Kiểm tra: `UNIT` số nguyên tử mỗi ô (2, 4, 6); `E2E` mở được cả ba mẫu.
  - Phụ thuộc: 21. Tệp: `M/crystal.js`, `M/ui.js`, `M/en.js`, `tests/t_phantu.mjs`.

- [x] **Việc 28: Hoàn thiện đợt 4** — S — xong 30/11/2026
  - Chấp nhận: như Việc 12 cho phiên bản 107.
  - Kiểm tra: `BUILD`, `UNIT`, `E2E`, `REG`, `t_tour.js`.
  - Phụ thuộc: 26, 27. Tệp: `M/view.html`, `CLAUDE.md`, `docs/phan-tu/*.md`.

### Checkpoint đợt 4
- [x] Đủ Success Criteria của `spec/SPEC-tinh-the-phuc-chat.md` (30/11/2026, chi tiết ở `docs/phan-tu/TIEN-DO.md`).
- [ ] Giáo viên duyệt. Commit / PR / gộp / xuất bản **chỉ khi giáo viên yêu cầu**.
