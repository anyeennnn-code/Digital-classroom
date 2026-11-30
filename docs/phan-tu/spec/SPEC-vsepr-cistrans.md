# Spec: Cấu trúc phân tử — VSEPR, cis/trans, bài dự đoán (`vsepr-cistrans`) — V1

*Đợt 3, phiên bản 106 (dự kiến 104; 104, 105 đã dùng cho Giả lập máy tính). Phụ thuộc: `xem`, `dung-sua`. Phần chung: [SPEC-chung.md](SPEC-chung.md).*

## Objective

Biến mô hình 3D thành công cụ **suy luận hình học**: học sinh thấy vì sao phân tử có hình dạng đó (VSEPR, lai hóa, σ/π), nhận biết đồng phân cis/trans, và tự kiểm tra hiểu biết qua bài “dự đoán – dựng – kiểm tra” được máy chấm.

YCCĐ phục vụ: σ/π qua xen phủ AO (TT32 dòng 191); VSEPR, lai hóa sp, sp², sp³ với CO₂, BF₃, CH₄ (dòng 211); hình dạng NH₃ (236), ethylene, acetylene (250); cis/trans alkene, điều kiện a ≠ b, c ≠ d (dòng 250); đồng phân cấu tạo (246).

Hàm đã có từ đợt 1: AXₙEₘ, tên hình học, lai hóa, hướng cặp electron (`PT_GEOM`); `cisTrans`, `flipCisTrans` đã kiểm thử.

### Câu chuyện người dùng

- Là học sinh chuyên đề 10.1, tôi bấm vào N của NH₃ và thấy AX₃E₁, “chóp tam giác”, sp³, góc lí tưởng 109,5°, góc thực tế 107°, cùng thùy cặp electron không liên kết.
- Là học sinh lớp 11, tôi mở but-2-ene, thấy nhãn “cis” trên liên kết C=C, bấm “Đổi cis ↔ trans” và thấy hai nhóm CH₃ chuyển sang hai phía.
- Là học sinh lớp 11, tôi mở but-1-ene và được báo “Không có đồng phân hình học vì C1 có hai nhóm thế giống nhau (H, H)”.
- Là học sinh, tôi làm bài “Dự đoán hình dạng BF₃”: chọn “tam giác phẳng”, dựng BF₃, bấm Nộp, máy báo Đạt cho cả dự đoán và cấu trúc.
- Là giáo viên đang dùng mục VSEPR trong Mô phỏng, tôi bấm “Mở trong Cấu trúc phân tử” để xoay, đo phân tử đó.

## Yêu cầu chức năng

### Chế độ VSEPR

Thanh chế độ thêm **VSEPR**. Trong chế độ này cặp electron không liên kết luôn hiện. Bấm một nguyên tử, cột phải hiện:

| Mục | Ví dụ (NH₃, nguyên tử N) |
|---|---|
| Kí hiệu | AX₃E₁ |
| Hình học electron | tứ diện |
| Hình học phân tử (tên SGK) | chóp tam giác |
| Lai hóa | sp³ |
| Góc lí tưởng | 109,5° |
| Góc tham khảo | 107° (H₂O 104,5°) |
| Góc đo trên mô hình | đo từ tọa độ hiện tại |

- Tên hình học (bảng `SHAPE` trong `geom.js`, đã có từ đợt 1): đường thẳng, tam giác phẳng, gấp khúc (chữ V), tứ diện, chóp tam giác, lưỡng chóp tam giác, bát diện, vuông phẳng, chữ T, bập bênh, chóp vuông. Những dạng ngoài chuyên đề 10.1 (lưỡng chóp tam giác trở đi, lai hóa sp³d, sp³d²) có nhãn **“mở rộng”**.
- Nguyên tử chỉ có một liên kết (H, halogen cuối mạch) thì báo “Nguyên tử không phải trung tâm”.
- Công tắc **σ / π**: liên kết đơn tô màu σ; liên kết đôi vẽ một vạch σ và một vạch π; liên kết ba một σ, hai π. Có chú giải màu. Màu đọc rõ trên cả sáng và tối, không chỉ dựa vào màu (vạch π nét khác).
- Nút “Làm đẹp theo VSEPR” dùng lại từ Dựng để đưa phân tử về hình học lí tưởng.

### cis/trans trên C=C

- Mọi liên kết C=C có đồng phân hình học được ghi nhãn **cis** hoặc **trans** cạnh liên kết (bật / tắt bằng công tắc “Nhãn cis/trans”, mặc định bật ở VSEPR, tắt ở Xem).
- Bấm một liên kết C=C ở chế độ VSEPR (hoặc Dựng), cột phải hiện:
  - nhóm thế a, b trên C thứ nhất và c, d trên C thứ hai;
  - kết luận cis / trans, hoặc “Không có đồng phân hình học” kèm lí do (a = b hoặc c = d, nêu rõ nhóm nào trùng);
  - nút **Đổi cis ↔ trans** (`PT_GEOM.flipCisTrans`), là một bước trong `History`.
- Quy ước: cis / trans xét theo nhóm thế mạch chính như SGK; không dùng E/Z.

### Bài “dự đoán – dựng – kiểm tra”

- Khoảng 10 bài, đề nằm trong `lib.js` (mảng `PT_LIB.tasks`). Danh sách đề xuất, cần giáo viên duyệt:

| # | Bài | Dự đoán | Máy so |
|---|---|---|---|
| 1 | CO₂ | hình học C | công thức + AXₙEₘ của C |
| 2 | BF₃ | hình học B | công thức + AXₙEₘ của B |
| 3 | CH₄ | hình học C, lai hóa | công thức + AXₙEₘ |
| 4 | NH₃ | hình học N | công thức + AXₙEₘ |
| 5 | H₂O | hình học O | công thức + AXₙEₘ |
| 6 | NH₄⁺ | hình học N | công thức + điện tích + AXₙEₘ |
| 7 | Ethylene | lai hóa C, số σ / π | công thức + bậc liên kết |
| 8 | Acetylene | lai hóa C, số σ / π | công thức + bậc liên kết |
| 9 | trans-but-2-ene | có / không đồng phân hình học | công thức + nhãn trans |
| 10 | But-1-ene | có / không đồng phân hình học | công thức + “không có” |
| 11 | BeCl₂ | hình học Be | công thức + AXₙEₘ của Be |
| 12 | SO₂ | hình học S | công thức + AXₙEₘ của S (AX₂E₁) |
| 13 | Đồng phân của ethanol (C₂H₆O) | chất nào là đồng phân của ethanol | công thức C₂H₆O + đồ thị liên kết khác ethanol, trùng dimethyl ether |
| 14 | Đồng phân mạch nhánh của butane (C₄H₁₀) | mạch thẳng hay mạch nhánh | công thức C₄H₁₀ + đồ thị liên kết trùng 2-methylpropane |

Bài 11, 12 thêm theo trả lời của giáo viên ngày 28/11/2026; bài 13, 14 (đồng phân cấu tạo, TT32 dòng 246) theo đề xuất giáo viên đồng ý cùng ngày – 14 bài. Bài “đủ các đồng phân của butene” (C₄H₈, so cả cách nối lẫn nhãn cis/trans) chưa làm, thêm sau nếu giáo viên cần.

- Dạng đề trong `lib.js`:

```js
{ id: "t-bf3", topic: "vsepr", grade: "CĐ 10.1", src: "TT32 dòng 211",
  title: "Hình dạng phân tử BF₃",
  predict: { q: "Phân tử BF₃ có hình dạng gì?",
             options: ["thẳng", "tam giác phẳng", "chóp tam giác", "tứ diện"], answer: 1 },
  target: { formula: "BF3", charge: 0, center: "B", axe: "AX3E0" },
  explain: "B có 3 cặp electron liên kết, không có cặp electron không liên kết…" }
```

- Luồng: chọn bài → đọc đề → chọn dự đoán (bắt buộc trước khi dựng) → chuyển sang Dựng với khung trống → dựng → **Nộp** → máy chấm.
- Chấm hai phần riêng: **Dự đoán** Đạt / Chưa đạt; **Cấu trúc** Đạt / Chưa đạt. Chưa đạt thì nêu điều chưa khớp (sai công thức, sai số cặp electron ở nguyên tử trung tâm, sai nhãn cis/trans) và câu giải thích của đề. Được làm lại.
- Máy so **cấu trúc hóa học**, không so tọa độ: công thức Hill, điện tích, AXₙEₘ của nguyên tử trung tâm, bậc liên kết, nhãn cis/trans. Trước khi chấm, tự chạy `check`; còn lỗi hóa trị thì báo lỗi đó trước.
- Kết quả lưu ở `phantu.tasks`: `{ [id]: { pred: số, predOk: bool, ok: bool, tries: số, at: ISO } }`. Không cần db, không gửi đi đâu.
- Thư viện có chủ đề / mục “Bài tập” hiện danh sách bài kèm dấu Đạt.

### Liên kết từ Mô phỏng

- Mục `hoa.nt.vsepr` trong `mophonghientuong/sims_hoa.js` có nút **“Mở trong Cấu trúc phân tử”**, chỉ hiện khi `window.PHANTU` tồn tại.
- Bấm thì chuyển sang `#phan-tu`, chế độ VSEPR, mở phân tử tương ứng bằng `PHANTU.openKey(key)`. 7 phân tử của mục này (khóa `VS` trong `sims_hoa.js`: BeCl2, CO2, BF3, SO2, CH4, NH3, H2O) trùng khóa `PT_LIB`, nên không cần bảng ánh xạ: truyền thẳng khóa đang chọn.

## Tệp sửa

- Trong module: `geom.js` (bảng tên hình học, góc tham khảo, nếu chưa đủ), `lib.js` (đề bài tập), `render.js` (tô σ/π, nhãn cis/trans), `ui.js` (chế độ VSEPR), `vsepr.js` (mới, đề xuất), `en.js`, `view.html`.
- Ngoài module: `mophonghientuong/sims_hoa.js` (nút mở sang, có kiểm tra trước); `CLAUDE.md`, `docs/phan-tu/DAC-TA.md`, `docs/phan-tu/TIEN-DO.md`.

## Testing Strategy

**Hàm thuần** (`t_phantu.mjs`, thêm nhóm):
- Tên hình học, lai hóa, góc lí tưởng cho bộ ca vàng CO₂, BeCl₂, BF₃, SO₂, CH₄, NH₃, H₂O, NH₄⁺, CO₃²⁻, PCl₅, SF₆, XeF₄; ca mở rộng có cờ `ext`.
- Phân loại σ/π: ethylene 5σ + 1π, acetylene 3σ + 2π, CO₂ 2σ + 2π.
- cis/trans: but-2-ene cis và trans nhận đúng, đổi hai lần trở về ban đầu, but-1-ene và 2-methylbut-2-ene báo không có kèm đúng nhóm trùng.
- Chấm bài: mỗi bài trong `PT_LIB.tasks` có đáp án dựng mẫu chấm Đạt; một biến thể sai (ví dụ BF₃ thêm một cặp electron, cis thay trans) chấm Chưa đạt với lí do đúng.
- Mọi bài có `src`, `explain` vi và en.

**Trình duyệt** (`t_phantu.js`):
- Chế độ VSEPR: bấm N của NH₃ → hiện AX₃E₁, chóp tam giác, sp³.
- Bật σ/π trên ethylene → vẽ đúng, có chú giải.
- Mở cis-but-2-ene → nhãn cis; Đổi → nhãn trans; Ctrl+Z → về cis.
- Làm bài BF₃ trọn luồng → Đạt; tải lại trang vẫn thấy dấu Đạt.
- Từ Mô phỏng `hoa.nt.vsepr` bấm “Mở trong Cấu trúc phân tử” → đúng phân tử, đúng chế độ.
- English, tối, 400 px.

**Hồi quy:** `t_mophong.js` (bắt buộc ở đợt này), `t_tour.js`, `t_mob.py`, `build.py --iso` + `t_iso.py`.

## Success Criteria

- [x] Bấm bất kì nguyên tử trung tâm nào trong 53 phân tử thư viện đều có AXₙEₘ, hình học, lai hóa đúng với bộ ca vàng.
- [x] Tô σ/π đúng số σ, π cho mọi phân tử thư viện và đọc rõ ở cả sáng / tối.
- [x] Mọi C=C trong thư viện được ghi nhãn đúng cis / trans hoặc báo không có; đổi cis ↔ trans hoàn tác được.
- [ ] ~~10 bài đều làm trọn được, chấm đúng cả đáp án đúng và biến thể sai, kết quả còn sau khi tải lại trang.~~ – bỏ: giáo viên xác nhận bỏ Việc 16, 17 ngày 30/11/2026.
- [x] Nút mở sang từ Mô phỏng chạy đúng 7 phân tử và không hiện khi thiếu `window.PHANTU`.
- [x] Kiểm thử mới qua, kiểm thử cũ không hỏng thêm; ảnh chụp đã gửi giáo viên (30/11/2026).

## Boundaries (khác phần chung)

- **Ask first:** danh sách và nội dung đề bài tập; góc tham khảo ngoài H₂O, NH₃; tên hình học SGK nếu khác bảng trên.
- **Never:** chấm theo tọa độ (học sinh dựng hình lệch vẫn phải Đạt nếu đúng cấu trúc); dùng E/Z.

## Out of Scope (Deferred)

- Chế độ “lắp theo mẫu” tổng quát: chờ giáo viên trả lời (SPEC-chung, câu hỏi 2).
- ~~Bài tập đồng phân cấu tạo: để V2.~~ Giáo viên chọn làm ngay ở đợt 3 (28/11/2026): thêm hàm so cấu trúc theo đồ thị liên kết, chấm được bài có nhiều đồng phân cùng công thức (bài 13 C₂H₆O, bài 14 C₄H₁₀ – giáo viên đồng ý 28/11/2026).
- Hình học electron và hình học phân tử vẽ chồng lên nhau (khung tứ diện mờ): chưa có trong kế hoạch.
- Hoạt họa xen phủ AO cho σ/π.
- Đồng bộ kết quả bài tập cho giáo viên.

## Open Questions

Giáo viên trả lời ngày 28/11/2026:

1. ~~Danh sách 10 bài?~~ **Thêm BeCl₂, SO₂ – 12 bài** (bảng ở mục Bài tập).
2. ~~So đồ thị liên kết ngay ở đợt này?~~ **Có, làm ngay ở đợt 3** – máy so cách các nguyên tử nối với nhau (không chỉ công thức), chấm được bài đồng phân cấu tạo như C₂H₆O (ethanol / dimethyl ether), C₄H₁₀ (butane / 2-methylpropane).
3. ~~Bảng tên hình học theo bộ sách nào?~~ **Giữ tên hiện có** (bảng `SHAPE` trong `geom.js`: đường thẳng, tam giác phẳng, gấp khúc (chữ V), tứ diện, chóp tam giác, lưỡng chóp tam giác, bập bênh, chữ T, bát diện, chóp vuông, vuông phẳng).
4. ~~Nhãn cis/trans ở chế độ Xem?~~ **Tắt mặc định ở chế độ Xem**, bật bằng công tắc; chế độ VSEPR luôn bật.
