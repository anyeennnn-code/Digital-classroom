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
| 3 | 104 | Chế độ VSEPR (AXₙEₘ, lai hóa, σ/π), cis/trans (nhận biết, đổi), bài “dự đoán – dựng – kiểm tra” |
| 4 | 105 | Tinh thể NaCl (nhân ô, đếm ion), phức chất tứ diện / vuông phẳng / bát diện, đồng phân cis/trans của phức |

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
| `ui.js` | `PHANTU` | Giao diện phân hệ |
| `en.js` | — | Bản tiếng Anh |

`PT_MODEL` và `PT_GEOM` là hàm thuần, chạy được trong node.

**Tọa độ thư viện** sinh một lần bằng `python3 plat/tools/gen_phantu_lib.py` (cần `pip install rdkit`), không sửa tay `lib_data.js`:
- Phân tử vô cơ dựng từ hình học VSEPR, với độ dài liên kết và góc tham khảo (H₂O 104,5°, NH₃ 107°…).
- Phân tử hữu cơ nhúng bằng ETKDG rồi tối ưu MMFF94, hạt giống cố định.

**Tệp lưu** `.phantu.json` có dạng `{v:1, kind:'phantu', mol:{atoms:[[nguyên tố, x, y, z, điện tích]], bonds:[[a, b, bậc, cho-nhận]]}, name, lib, view}`. Tọa độ tính bằng Å.

**Liên kết với phân hệ khác:**
- Gửi sang NoteMath: nguồn hình `{app:'phantu', k | file, view, style, labels, lp}`. Nút “Mở lại ở Cấu trúc phân tử” trong NoteMath gọi `PHANTU.open(source)`.
- Soạn đề: đưa hình qua NoteMath rồi kéo vào đề.

**Lưu trên máy:** khóa `phs.phantu.last` ghi phân tử đang mở, kiểu mô hình, nhãn và góc nhìn.

## Kiểm thử

- `node --test plat/tests/t_phantu.mjs`: hàm thuần.
- `node plat/tests/t_phantu.js`: trên trình duyệt, chạy qua máy chủ http cục bộ.
