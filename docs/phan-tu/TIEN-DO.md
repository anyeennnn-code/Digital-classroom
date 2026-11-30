# Cấu trúc phân tử – tiến độ

Spec đợt 2–4: [`spec/capability-map.md`](spec/capability-map.md). Kế hoạch thực hiện: [`tasks/plan.md`](tasks/plan.md), danh sách việc: [`tasks/todo.md`](tasks/todo.md).

## Đợt 3 (phiên bản 106; số 104, 105 đã dùng cho Giả lập máy tính) – nhánh `phan-tu-dot3`

- 28/11/2026: giáo viên trả lời 4 câu hỏi mở của `spec/SPEC-vsepr-cistrans.md` – 14 bài tập (thêm BeCl₂, SO₂ và 2 bài đồng phân cấu tạo C₂H₆O, C₄H₁₀); làm ngay phần so đồ thị liên kết để chấm bài đồng phân cấu tạo; giữ tên hình học hiện có; nhãn cis/trans tắt mặc định ở chế độ Xem.
- Việc 13 (28/11/2026): chế độ **VSEPR** (tệp mới `vsepr.js`, ghép sau `build.js`; thanh chế độ Xem · Dựng · VSEPR). Cặp electron không liên kết luôn hiện (nút mờ, rời chế độ thì trả về như trước); vào chế độ hoặc mở phân tử mà chưa chọn gì thì tự chọn nguyên tử trung tâm (nhiều liên kết nhất, không phải H). Bấm một nguyên tử: bảng Kiểu VSEPR (AXₙEₘ), số liên kết, cặp electron không liên kết, hình học electron, hình học phân tử (tên giữ như bảng `SHAPE`), lai hóa, góc lí tưởng, góc tham khảo, góc đo trên mô hình (gom nhóm: XeF₄ “90° · 180°”, PCl₅ “90° · 120° · 180°”); dạng 5, 6 miền (sp³d, sp³d²) có nhãn Mở rộng và câu ghi ngoài chuyên đề 10.1; nguyên tử một liên kết báo không phải nguyên tử trung tâm; kim loại chuyển tiếp báo VSEPR không áp dụng. Hàm thuần `PT_GEOM.vseprInfo(m, i)`, `PT_GEOM.EGEOM`. ui.js: chế độ khai báo `atomInfo:false` để ẩn khối “Nguyên tử đang chọn” mặc định. `t_phantu.mjs` 15 nhóm, `t_phantu.js` 82 mục.
- Việc 14 (28/11/2026): **tô σ / π** – nút “Liên kết σ / π” trên thanh VSEPR (nhớ ở `phantu.sp`, chỉ tô khi ở chế độ VSEPR): vạch σ xanh nét liền, vạch π cam nét đứt mảnh hơn, liên kết ba thì vạch giữa là σ, liên kết cho – nhận 1 σ; kiểu que cũng vẽ đủ vạch (thu nhỏ để không đè nhau); chú giải và số đếm (“5 σ · 1 π”). Hàm thuần `PT_GEOM.sigmaPi(m)`. Ở kiểu que – bi, quả cầu C có thể che gần hết C=C khi nhìn chéo – xoay hình hoặc dùng kiểu que.
- Việc 15 (28/11/2026): **nhãn và đổi cis / trans** – nút “Nhãn cis/trans” (`#ptCT`) ở mọi chế độ: bật mặc định ở VSEPR (`phantu.ctVs`), tắt ở Xem và Dựng (`phantu.ctXem`); nhãn hình viên thuốc cạnh liên kết C=C ngoài vòng (`PT_GEOM.ctLabels`, `V.tags` trong render.js). Bấm một liên kết ở chế độ VSEPR: loại liên kết, số σ / π; với C=C: nhóm thế trên từng nguyên tử C (`fragFormula`: −CH₃, −C₂H₅, −Cl, −H), kết luận cis / trans hoặc “Không có đồng phân hình học vì C… có hai nhóm thế giống nhau (…)”; liên kết đôi trong vòng thì chỉ nêu lí do (không liệt kê nhóm thế). Nút “Đổi cis ↔ trans” (`flipCisTrans`) là một bước hoàn tác qua `PHANTU.build.apply` (Ctrl+Z trở về bài thư viện cũ). ui.js báo `onChange` lí do `mode` khi đổi chế độ. Hàm thuần `PT_GEOM.ctDetail(m, k)`.
- **Checkpoint B** (28/11/2026): thư viện 53 phân tử – 172 nguyên tử trung tâm đều có AXₙEₘ, hình học, lai hóa (nguyên tử không có cặp electron không liên kết lệch góc lí tưởng tối đa 0,3°); 23 liên kết C=C, nhãn chỉ ở cis-, trans-but-2-ene và cis-, trans-1,2-dichloroethene. `t_phantu.mjs` 18 nhóm, `t_phantu.js` 89 mục; `t_notemath.js` 38, `t_notemath_mm.js` 45, `t_mophong.js` 23, `t_mob.py` 11, `t_iso.py` (phantu lỗi chỉ dừng Cấu trúc phân tử) đạt; `t_tour.js` 15 (mục “Tải lại trang: NoteMath không hiện hướng dẫn nữa” chập chờn, hỏng cả trên bản trước thay đổi).
- 30/11/2026: giáo viên xác nhận **bỏ Việc 16, 17** (14 bài tập “dự đoán – dựng – kiểm tra”, hàm chấm, so đồ thị liên kết `sameGraph`, luồng làm bài, `phantu.tasks`).
- Việc 18 (30/11/2026): **nút mở sang từ Mô phỏng** – khung `MPS2` (shell.js) có thuộc tính chung `link:{l, when(), go(p)}`: nút xanh lá `#mp2Link` trên thanh đầu mục, chỉ hiện khi `when()` đúng. Mục `hoa.nt.vsepr` (sims_hoa.js): “Mở trong Cấu trúc phân tử”, hiện khi có `window.PHANTU`, gọi `PHANTU.open({k, mode:'vsepr'})` – 7 khóa của mục (BeCl₂, CO₂, BF₃, SO₂, CH₄, NH₃, H₂O) trùng khóa thư viện. `PHANTU.open` nhận thêm `mode`. Tiếng Anh “Open in Molecular Structure”.
- Việc 19 (30/11/2026): hoàn thiện – chế độ VSEPR ở 400 px, English, tối (thanh σ / π, khung liên kết đôi) không cuộn ngang, không còn chữ tiếng Việt; ≤ 900 px xếp dọc; ảnh chụp sáng / tối 1440 / 880 / 400 px và nút ở Mô phỏng gửi giáo viên; `CLAUDE.md` (phiên bản 106), `DAC-TA.md` cập nhật.
- **Checkpoint đợt 3** (30/11/2026): Success Criteria của `spec/SPEC-vsepr-cistrans.md` đạt, trừ tiêu chí bài tập đã bỏ. `t_phantu.mjs` 18 nhóm, `t_phantu.js` 91 mục, `t_mophong.js` 25 mục (7 phân tử mở đúng; không có nút khi thiếu `window.PHANTU`). Giáo viên duyệt và yêu cầu xuất bản ngày 30/11/2026: gộp `main` (phiên bản 104, 105 của Giả lập máy tính) vào nhánh, xuất bản thành **phiên bản 106** (artifact Phòng Học Số, mã phiên bản `1796004648-e91f`; trước khi xuất bản đã đối chiếu bản đang chạy trùng với bản dựng từ `main` `f50455e`).

## Đợt 2 (phiên bản 103, 28/11/2026) – xong, đã gộp vào `main` (PR #4) và xuất bản phiên bản 103

- Việc 0 (28/11/2026): đối chiếu spec với mã đợt 1, biên bản `tasks/doi-chieu-viec-0.md`.
- Việc 1 (28/11/2026): thanh chế độ `#ptMode` (Xem · Dựng) ở đầu phân hệ; `PHANTU.setMode`, `addMode`, `onChange`, `mode`, `modes`; chế độ lưu trong `phantu.last` (`mode`); thuộc tính `data-mode` trên `#v-phan-tu`; tệp mới `build.js` đăng kí chế độ Dựng, thanh công cụ `#ptBuildBar` còn trống (công cụ thêm ở Việc 2–11). `t_phantu.js` 36 mục.
- Việc 2 (28/11/2026): thanh `#ptBuildBar` có bảng nguyên tố nhanh `#ptEls` (H C N O F P S Cl Br I B Na, mặc định C, nhớ ở `phantu.el`); bấm chỗ trống thêm nguyên tử trên mặt phẳng qua tâm vuông góc hướng nhìn (`V.unproject`; khung trống thì đặt ở gốc tọa độ, khung nhìn bán kính 4 Å, chỉ nới khi nguyên tử mới ra ngoài); bấm nguyên tử khác nguyên tố thì thay, cùng nguyên tố thì chỉ chọn; sửa phân tử thư viện thì thành “Phân tử tự dựng”. Móc `click` của chế độ (`PHANTU.addMode`) nhận lượt bấm trên hình trước chế độ Xem. `t_phantu.js` 41 mục (chọn đúng nguyên tử gần mắt nhất ở kiểu que – bi và kiểu đặc).
- Việc 3 (28/11/2026): kéo từ nguyên tử sang nguyên tử tạo liên kết đơn (đã có thì thôi, có nét xem trước khi kéo); kéo ra chỗ trống thêm nguyên tử của nguyên tố đang chọn nối vào, đặt theo hướng VSEPR còn trống gần chỗ thả nhất, độ dài theo bảng (`PT_GEOM.attach(m, i, el, o, prefer)` – thêm đối số `prefer`); bấm liên kết đổi bậc 1 → 2 → 3 → 1 (`PT_MODEL.cycleBond`, liên kết cho – nhận thành liên kết thường), liên kết đang chọn có viền màu nhấn (`PT_VIEW.selBond`); kéo bắt đầu ở chỗ trống vẫn xoay; chạm tay như chuột, chụm hai ngón thì hủy nét kéo. `t_phantu.mjs` 11 nhóm, `t_phantu.js` 46 mục (cả dựng bằng ngón tay qua sự kiện chạm thật).
- Việc 4 (28/11/2026): nút Xóa và phím Delete / Backspace (chỉ ở chế độ Dựng, không khi đang gõ trong ô nhập) xóa nguyên tử đang chọn kèm H chỉ nối với nó (`PT_MODEL.withH`) hoặc liên kết đang chọn; ô Điện tích −/+ (−3…+3) cho nguyên tử đang chọn; điện tích vẽ thành vòng nhỏ đỏ (+) / xanh (−) ở góc trên phải quả cầu, ở mọi chế độ (nhãn Nguyên tố đã ghi điện tích thì thôi). Nút Xóa, −, + mờ khi không dùng được.
- Việc 5 (28/11/2026): công tắc “Tự thêm H” (mặc định bật, nhớ ở `phantu.autoH`); sau mỗi thao tác chỉ thêm / bỏ H trên nguyên tử nặng vừa đổi (`PT_GEOM.fixHydrogens(m, idx, {toward, tidy})`: số H = hóa trị thường gặp nhỏ nhất đủ chứa các liên kết với nguyên tử nặng, theo điện tích; bỏ H gần hướng liên kết mới nhất trước; có thay đổi thì đặt lại H theo VSEPR bằng `relax` giữ cố định nguyên tử nặng), tọa độ nguyên tử nặng giữ nguyên; kéo từ nguyên tử có H ra chỗ trống thì H gần chỗ thả nhất đổi thành nguyên tử mới; xóa nguyên tử nặng thì nguyên tử bên cạnh được thêm H lại, xóa chính một H thì không. Kim loại, khí hiếm không thêm H. Sửa lỗi: `PT_VIEW.pick` vẽ lại trước khi chọn nếu phân tử vừa đổi mà chưa kịp vẽ (trước đây cú bấm đầu tiên sau khi phân tử đổi có thể trúng nguyên tử không còn); `paintBar` bỏ qua vùng chọn trỏ tới nguyên tử không còn. `t_phantu.mjs` 12 nhóm, `t_phantu.js` 55 mục.
- Việc 6 (28/11/2026): hoàn tác / làm lại 100 bước (`PT_MODEL.History`, mỗi bước chụp phân tử kèm khóa thư viện và tên, nên hoàn tác hết thì về đúng mục thư viện): nút Hoàn tác, Làm lại bước (khóa “Làm lại” đã có bản dịch khác ở module khác nên không dùng), phím Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z (⌘ trên máy Mac) khi phân hệ đang hiện và không gõ trong ô nhập; đổi chế độ giữ lịch sử, mở phân tử khác thì xóa lịch sử. Sửa `relax`: góc mục tiêu 180° có lực kéo thẳng hàng (trước đây lò xo khoảng cách 1–3 yếu dần gần 180° nên H của acetylene dựng được chỉ tới ~150°, CO₂ không thẳng); hai nguyên tử đều giữ cố định thì dùng khoảng cách thật thay cho độ dài chuẩn. `t_phantu.mjs` 12 nhóm, `t_phantu.js` 61 mục.
- Việc 7 (28/11/2026): nút Kiểm tra cấu trúc – nguyên tử thiếu / thừa hóa trị có viền đỏ (`PT_VIEW.halo`, không vào ảnh xuất), khung thông tin có khối “Đạt / Chưa đạt · Kiểm tra cấu trúc” với từng câu giải thích (`PT_MODEL.checkMessages(m, r, lang)`: nhãn nguyên tử C1, O3…, tên nguyên tố theo TT32 – tiếng Anh đổi 13 tên Việt sang tên IUPAC tiếng Anh –, số liên kết tính cả bậc, hóa trị số La Mã, cách sửa); không tự sửa; sửa phân tử, hoàn tác, mở phân tử khác thì bỏ kết quả cũ; câu đổi theo ngôn ngữ đang chọn. Móc `info` của chế độ (`PHANTU.addMode`) chèn khối riêng vào khung thông tin.
- Việc 8 (28/11/2026): nút Làm đẹp theo VSEPR (`PT_GEOM.relax` trên cả phân tử, một bước hoàn tác); C₁₆H₃₄ (50 nguyên tử) dưới 300 ms.
- Việc 9 (28/11/2026): Gắn nhóm −CH₃, −OH, −NH₂, −COOH, −C₆H₅ vào nguyên tử đang chọn (`PT_GEOM.attachGroup(m, i, id)`, `PT_GEOM.GROUPS`): nguyên tử có H đầu mạch thì nhóm thay H đó, đúng hướng H cũ; không có H thì đặt theo hướng VSEPR còn trống; vòng benzene phẳng, liên kết đôi – đơn xen kẽ; bật Tự thêm H thì nguyên tử được gắn tự điều chỉnh H; nút mờ khi chưa chọn đúng một nguyên tử. `t_phantu.mjs` 14 nhóm, `t_phantu.js` 67 mục.
- Việc 10 (28/11/2026): phân tử tự dựng chưa đặt tên thì tên hiển thị là công thức (Hill), dưới tên có dòng “Phân tử tự dựng”; ẩn yêu cầu cần đạt, bỏ tô mục thư viện; tên cũ “Phân tử tự dựng” của đợt 1 cũng coi là chưa đặt (`S.name = null`, `dispName()`, `fileName()` trong ui.js; `PHANTU.state.name` trả tên hiển thị, thêm `state.auto`). Nút Phân tử mới xóa khung (hoàn tác được). Lưu tệp đặt tên theo công thức (vd. `C2H7N.phantu.json`), không ghi tên vào tệp khi chưa đặt; Mở tệp đưa về chế độ Xem; Gửi sang NoteMath dùng `source.file`, chú thích là công thức, Mở lại ra đúng phân tử; tải lại trang giữ phân tử tự dựng và chế độ.
- Việc 11 (28/11/2026): nút Bảng tuần hoàn mở hộp thoại (`.pt-ptwrap`, `role=dialog`): 48 nguyên tố của `PT_DATA` đặt theo nhóm 1–18 và chu kì (`PT_DATA.pos`), số hiệu, vạch màu CPK, dòng tên theo TT32 khi rê chuột / di tiêu điểm (tiếng Anh: `PT_MODEL.elName(s, 'en')`), khối lượng mol; chọn xong thành nguyên tố đang chọn (hiện thêm nút cạnh bảng nguyên tố nhanh nếu không có sẵn), Esc / Đóng / bấm nền thì đóng; 400 px: bảng cuộn ngang trong hộp, trang không cuộn ngang. `t_phantu.js` 76 mục.
- **Checkpoint A** (28/11/2026): đạt – dựng ethylene, acetylene từ khung trống bằng chuột và bằng ngón tay; hồi quy NoteMath, 400 px, thử cô lập đều đạt. Kiểm thử Python (`t_mob.py`, `t_iso.py`) trên máy dựng cần trỏ Playwright của Python tới Chromium có sẵn `/opt/pw-browsers/chromium` (bản Python đòi Chromium bản khác).

- Việc 12 (28/11/2026): hộp Bảng tuần hoàn luôn mở ở cột 1 (trước đây ở 400 px tự cuộn tới nguyên tố đang chọn nên các cột 1–8 bị khuất), màn ≤ 760 px có dòng “Vuốt ngang để xem cả bảng.”. Sửa lỗi: nút Phân tử mới làm khung thông tin đọc vùng chọn cũ trỏ tới nguyên tử đã xóa (lỗi JavaScript) – `edit()` lọc vùng chọn, `info()` bỏ chỉ số không còn. `CLAUDE.md`, `DAC-TA.md` cập nhật phiên bản 103.
- **Checkpoint đợt 2** (28/11/2026): đạt các tiêu chí của `spec/SPEC-dung-sua.md` – dựng ethylene, acetylene, ethanol, acetic acid từ khung trống bằng chuột (ethylene, acetylene cả bằng ngón tay), Kiểm tra cấu trúc báo Đạt; lỗi hóa trị tô đúng nguyên tử, câu vi / en; mọi thao tác hoàn tác được; Xem ↔ Dựng giữ phân tử, góc nhìn; phân tử tự dựng qua lưu – mở tệp, NoteMath, tải lại trang. Kiểm thử: `t_phantu.mjs` 14/14, `t_phantu.js` 78/78, `t_notemath.js` 38/38, `t_notemath_mm.js` 45/45, `t_mob.py` 11/11, `t_mophong.js` 23/23, `t_iso.py` (lỗi ở `phantu` chỉ dừng Cấu trúc phân tử), `t_tour.js` 15/15 (một số lần lỗi thất thường ở bước tải lại trang, như trên `main`). Gộp vào `main` (PR #4, `aed63c4`) và xuất bản phiên bản 103 ngày 28/11/2026 (bản đang chạy trước đó trùng bản dựng `db35eb5`).

## Đợt 1 (phiên bản 102, 24–25/11/2026) – xong, đã gộp vào `main` (PR #2) và xuất bản

**Phân hệ và đăng kí**
- Phân hệ `#phan-tu`, mục thứ 10 trên thanh phân hệ (sau Mô phỏng).
- Màu theo Phiếu học tập (giáo viên chọn 25/11/2026): `--mod:#E64980`, `--mod-ink:#C92A6B`.
- Tên phân hệ “Cấu trúc phân tử” (giáo viên đổi 25/11/2026, trước là “Phân tử 3D”); đường dẫn `#phan-tu`, module `phantu` giữ nguyên.
- Thanh chủ đề `#ptTopics` (6 chủ đề) như hàng chủ đề của Thí nghiệm ảo; thư viện chỉ hiện phân tử của chủ đề đang chọn, ô tìm tìm trong mọi chủ đề.
- Yêu cầu cần đạt hiện không kèm dòng trích dẫn chương trình (giáo viên yêu cầu).
- Biểu tượng là ba quả cầu nối que.
- Thanh phân hệ gọn lại (khối CSS “Phiên bản 102” trong `shell.html`) để màn hình cao 860–900 px vẫn thấy đủ 10 phân hệ.
- Hướng dẫn lần đầu có 3 bước.

**Thư viện:** 53 phân tử trong 6 nhóm bài. Mỗi nhóm có yêu cầu cần đạt trích nguyên văn TT32/2018 kèm số dòng; các mục mở rộng có nhãn riêng.

**Chế độ Xem**
- Xoay: kéo chuột, ngón tay hoặc phím mũi tên.
- Phóng to: lăn chuột, chụm hai ngón hoặc phím +/−. Dời: Shift + kéo.
- Tự xoay.
- Kiểu mô hình que – bi / đặc / que; nhãn nguyên tố / số thứ tự.
- Cặp electron không liên kết.
- Bấm một nguyên tử: xem số liên kết, cặp electron, kiểu VSEPR, hình học, lai hóa, góc tham khảo.
- Chọn 2, 3, 4 nguyên tử: đo độ dài, góc, góc nhị diện.

**Xuất và lưu**
- Tải PNG có nền / không nền.
- Lưu và mở tệp `.phantu.json`.
- Gửi sang NoteMath; “Mở lại ở Cấu trúc phân tử” mở đúng phân tử và đúng kiểu mô hình.
- Tải lại trang vẫn giữ phân tử đang mở.

**Kiểm thử**
- `t_phantu.mjs`: 10 nhóm kiểm tra hàm thuần.
- `t_phantu.js`: 31 mục trên trình duyệt (English, giao diện tối, 400 px, 200 nguyên tử vẽ < 16 ms một khung).
- Kiểm thử cũ sửa theo 10 phân hệ: `t_tour.js`, `t_mophong.js`, `t_iso.py`.

**Mã đã có cho đợt 2–3**, có kiểm thử hàm thuần nhưng chưa có giao diện: dựng – sửa, tự thêm H, “Làm đẹp theo VSEPR”, “Kiểm tra cấu trúc”, cis/trans.

**Còn mở**
- `t_ui3.py` đã hỏng từ trước phiên bản 99, do bộ chọn cũ `#v-mo-phong #bdLib` của Mô phỏng. Đã thêm bước chụp Cấu trúc phân tử nhưng bước đó chưa chạy tới được.
