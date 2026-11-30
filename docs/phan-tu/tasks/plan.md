# Implementation Plan: Cấu trúc phân tử — đợt 2–4

Source spec: `spec/capability-map.md`, `spec/SPEC-chung.md`, `spec/SPEC-dung-sua.md`, `spec/SPEC-vsepr-cistrans.md`, `spec/SPEC-tinh-the-phuc-chat.md` (duyệt 28/11/2026).

Danh sách việc chi tiết: [`tasks/todo.md`](todo.md).

## Overview

Xây ba đợt còn lại của phân hệ “Cấu trúc phân tử” trên nền đợt 1 (phiên bản 102) đã có: chế độ **Dựng** (phiên bản 103), chế độ **VSEPR** + cis/trans + bài “dự đoán – dựng – kiểm tra” (104), **Tinh thể NaCl và phức chất** (105). Mỗi đợt là một nhánh, một PR, một lần giáo viên duyệt. Mỗi việc là một lát dọc: hàm thuần (nếu có) + giao diện + kiểm thử, để sau mỗi việc phân hệ vẫn chạy được.

## Architecture Decisions

- **Mỗi đợt một nhánh tách từ `main` mới nhất**, làm tuần tự 2 → 3 → 4. Không làm song song giữa các đợt vì cùng sửa `ui.js`, `render.js`, `view.html`, `en.js`.
- **Hàm thuần trước, giao diện sau trong cùng một việc.** Logic hóa học (đổi bậc, gắn nhóm, câu giải thích, chấm bài, tinh thể, phức) nằm ở `model.js` / `geom.js` / `crystal.js`, có kiểm thử `node --test` trước khi nối giao diện.
- **Tách giao diện chế độ ra tệp riêng:** `build.js` (Dựng), `vsepr.js` (VSEPR + bài tập), phần giao diện tinh thể nằm trong `ui.js` hoặc `crystal_ui.js` tùy kích thước. Lấy mặc định của spec vì giáo viên duyệt không có ý kiến khác; đổi được ở Việc 0.
- **Một bộ phát sự kiện thay đổi phân tử** (`PHANTU.onChange`) do `dung-sua` tạo ra; mọi chế độ sau nghe sự kiện này để cập nhật cột phải, thay vì gọi chéo nhau.
- **Mọi thao tác sửa đi qua `PT_MODEL.History`**, kể cả Làm đẹp, gắn nhóm, đổi cis/trans, thay phối tử.
- **Chấm bài so cấu trúc hóa học, không so tọa độ** (công thức Hill, điện tích, AXₙEₘ, bậc liên kết, nhãn cis/trans).
- **Định dạng tệp chỉ mở rộng bằng trường tùy chọn** (`crystal`, `complex`), giữ `v:1`, tệp cũ vẫn mở được. Giáo viên đã đồng ý ngày 28/11/2026, áp dụng cho cả tệp `.phantu.json` và `source` NoteMath.

## Mặc định đang dùng cho các câu hỏi mở

Giáo viên duyệt spec mà chưa trả lời câu hỏi mở, nên kế hoạch lấy **đề xuất trong spec**. Mỗi mặc định ghi việc mà nó ảnh hưởng; trả lời trước việc đó thì không phải làm lại.

| Câu hỏi | Mặc định | Ảnh hưởng việc |
|---|---|---|
| Tách `build.js`, `vsepr.js` | Có tách | 1, 13 |
| “Lắp theo mẫu” | Chưa làm; bài dự đoán thay thế | — |
| Nút “Sao chép ảnh” | Chưa làm (đợt sau) | — |
| Bấm vào nguyên tử cùng nguyên tố | Chỉ chọn | 2 |
| Thêm bước tour cho Dựng | Không thêm (tránh động `t_tour.js`) | 12 |
| Na trong bảng nhanh | Có, theo kế hoạch | 2 |
| Điện tích hình thức | −3…+3 | 4 |
| 10 bài tập | **Đã trả lời 28/11/2026:** 14 bài (thêm BeCl₂, SO₂ và 2 bài đồng phân cấu tạo C₂H₆O, C₄H₁₀) | 16 |
| Tên hình học | **Đã trả lời 28/11/2026:** giữ tên hiện có (`SHAPE` trong geom.js) | 13 |
| Nhãn cis/trans ở chế độ Xem | **Đã trả lời 28/11/2026:** tắt mặc định | 15 |
| So đồ thị liên kết (bài đồng phân cấu tạo) | **Đã trả lời 28/11/2026:** làm ngay ở đợt 3 | 16 |
| Trường `crystal` / `complex` trong tệp | **Đã duyệt 28/11/2026:** thêm vào tệp và `source` NoteMath | 26 |
| Phức tứ diện | [Zn(NH₃)₄]²⁺ | 23 |
| [Cu(NH₃)₄]²⁺ | Vuông phẳng | 23 |
| Tinh thể kim loại | Làm, nhãn “mở rộng”, việc cuối đợt 4 (cắt được) | 27 |

## Task List

### Đợt 2 — Dựng – sửa (phiên bản 103), nhánh riêng từ `main`

- [x] Việc 0: Đối chiếu spec với mã đợt 1 (chỉ đọc) — [biên bản](doi-chieu-viec-0.md)
- [x] Việc 1: Thanh chế độ Xem · Dựng
- [x] Việc 2: Thêm nguyên tử, thay nguyên tố, bảng nguyên tố nhanh
- [x] Việc 3: Kéo tạo liên kết, bấm đổi bậc
- [x] Việc 4: Xóa và điện tích hình thức
- [x] Việc 5: Tự thêm H
- [x] Việc 6: Hoàn tác / làm lại và phím tắt

**Checkpoint A (đạt 28/11/2026):** dựng ethylene từ khung trống bằng chuột và chạm; mọi kiểm thử qua.

- [x] Việc 7: Kiểm tra cấu trúc kèm câu giải thích
- [x] Việc 8: Làm đẹp theo VSEPR
- [x] Việc 9: Gắn nhanh nhóm
- [x] Việc 10: Phân tử tự dựng: lưu, mở, NoteMath, tải lại
- [x] Việc 11: Hộp thoại Bảng tuần hoàn
- [x] Việc 12: Hoàn thiện đợt 2 (400 px, tối, English, tài liệu, ảnh chụp)

**Checkpoint đợt 2 (đạt 28/11/2026, chờ giáo viên duyệt):** đủ Success Criteria của `SPEC-dung-sua.md`, giáo viên duyệt → (khi được yêu cầu) PR, gộp, xuất bản.

### Đợt 3 — VSEPR, cis/trans, bài dự đoán (phiên bản 106), nhánh mới từ `main` sau khi gộp đợt 2

- [x] Việc 13: Chế độ VSEPR và cột thông tin nguyên tử trung tâm
- [x] Việc 14: Tô σ / π
- [x] Việc 15: Nhãn và đổi cis/trans trên C=C

**Checkpoint B:** VSEPR đúng bộ ca vàng, σ/π và cis/trans đúng với mọi phân tử thư viện. — đạt 28/11/2026.

- ~~Việc 16: Đề bài tập và hàm chấm (hàm thuần)~~ – bỏ (30/11/2026)
- ~~Việc 17: Luồng làm bài trên giao diện, lưu `phantu.tasks`~~ – bỏ (30/11/2026)
- [x] Việc 18: Nút “Mở trong Cấu trúc phân tử” ở Mô phỏng
- [x] Việc 19: Hoàn thiện đợt 3

**Checkpoint đợt 3:** đủ Success Criteria của `SPEC-vsepr-cistrans.md`, giáo viên duyệt. — đạt 30/11/2026 (trừ tiêu chí bài tập đã bỏ), giáo viên duyệt 30/11/2026, xuất bản phiên bản 106.

### Đợt 4 — Tinh thể NaCl, phức chất (phiên bản 107), nhánh mới từ `main` sau khi gộp đợt 3

- [x] Việc 20: `crystal.js` — ô mạng NaCl, đếm ion, láng giềng (hàm thuần)
- [x] Việc 21: Chế độ Tinh thể – phức chất, vẽ ô NaCl, nhân ô
- [x] Việc 22: Tô 6 ion bao quanh và “Đếm ion”

**Checkpoint C:** NaCl 1/2/3 ô đúng, đếm ra 4 Na⁺ + 4 Cl⁻, 3×3×3 < 16 ms. — đạt 30/11/2026.

- [x] Việc 23: Phức chất — dựng mẫu, thay phối tử, công thức, đồng phân (hàm thuần)
- [x] Việc 24: Giao diện phức chất và thay phối tử
- [x] Việc 25: cis/trans của phức trên giao diện
- [x] Việc 26: Lưu tệp, PNG, NoteMath cho tinh thể và phức
- [x] Việc 27: Mẫu tinh thể kim loại (mở rộng, cắt được)
- [x] Việc 28: Hoàn thiện đợt 4

**Checkpoint đợt 4:** đủ Success Criteria của `SPEC-tinh-the-phuc-chat.md`, giáo viên duyệt. — đạt 30/11/2026, giáo viên duyệt 30/11/2026, xuất bản phiên bản 107.

## Risks and Mitigations

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| Mã đợt 1 khác tên hàm / cấu trúc so với spec (spec viết từ kế hoạch) | Cao | Việc 0 đối chiếu trước, sửa spec rồi mới làm |
| Bấm trúng nguyên tử / liên kết trên Canvas2D sai khi phân tử dày hoặc ở kiểu đặc | Cao | Việc 2–3 làm sớm; hit-test theo độ sâu (gần mắt nhất thắng), ngưỡng theo px; kiểm thử với ethanol và benzene |
| Chạm: kéo để nối liên kết lẫn với kéo để xoay | Trung bình | Quy tắc theo điểm bắt đầu (nguyên tử / chỗ trống); kiểm thử chạm ở 400 px |
| Tự thêm H làm xô lệch tọa độ sau mỗi thao tác | Trung bình | Chỉ thêm / bỏ H trên nguyên tử vừa đổi; giữ nguyên tọa độ nguyên tử nặng |
| `relax` chậm với phân tử lớn | Trung bình | Đo trong Việc 8 (< 300 ms cho 50 nguyên tử); nếu chậm thì giới hạn số vòng lặp |
| Màu σ/π và màu theo vị trí ion khó phân biệt ở giao diện tối hoặc với người mù màu | Thấp | Kèm nét khác (nét đứt, độ dày); ảnh chụp tối gửi giáo viên |
| Đổi định dạng tệp làm hỏng tệp / ảnh NoteMath cũ | Cao | Chỉ thêm trường tùy chọn đã duyệt; kiểm thử mở tệp đợt 1–3 và ảnh NoteMath cũ; Việc 0 xác nhận NoteMath trả `source` nguyên vẹn |
| `t_tour.js` lỗi thất thường, `t_ui3.py` hỏng sẵn | Thấp | Ghi rõ trong báo cáo, không coi là lỗi của đợt |
| Xuất bản đè mất phần người khác đã đưa vào `main` | Cao | Đối chiếu bản đang chạy trước khi xuất bản; chỉ xuất bản khi giáo viên duyệt |

## Parallelization

- Giữa các đợt: **tuần tự**.
- Trong một đợt có thể làm trước, độc lập: Việc 20 và 23 (`crystal.js`) chỉ đụng tệp riêng và `t_phantu.mjs`. Chỉ tách ra phiên khác khi giáo viên yêu cầu.

## Open Questions

- Các mặc định ở bảng trên có cần đổi chỗ nào không?
