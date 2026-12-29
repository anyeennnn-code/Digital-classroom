# Spec: giao diện mới cho toàn hệ thống BITEX EduHub

Ngày 24/12/2026, cập nhật 25/12/2026. An Yênnn đã **chốt giao diện Trang chủ và cả 9 phân hệ** trên bản xem trước (25/12/2026). Tài liệu này mô tả đúng bản đó; các quyết định bổ sung cùng ngày ghi ở mục 12.2.
Loại thay đổi: **C + T** (tính năng lớn, chạm mọi phân hệ) theo `docs/QUY-TAC-CAP-NHAT.md`.
Trạng thái: giao diện, hình vẽ đã chốt. An Yênnn đã trả lời hết các câu hỏi (mục 6.5, 12.2). Chỉ còn chờ lệnh bắt đầu đợt 1. **Chưa sửa mã đang chạy.**

| Tài liệu gốc | Ở đâu |
|---|---|
| Bản xem trước đã chốt | https://claude.ai/artifact/L4RL7gbi3zKHnhQ9ndtrAR |
| Mã của bản chốt | `docs/giao-dien/ban-chot/`: ba module `gdc/` (Thí nghiệm ảo, thành phần dùng chung), `gdm/` (8 phân hệ còn lại), `trangchu/`; và `va/he-thong.patch` sửa 74 tệp của `plat/` (hình vẽ, NoteMath, ToánPad, khung trang) |
| Cách dựng lại bản chốt | Chép `plat/` (đúng mã ở commit `945e973`) ra chỗ khác, vào thư mục đó chạy `patch -p1 < he-thong.patch`, chép ba module vào `modules/`, chạy `python3 build.py`. Đã dựng thử 25/12: ToánPad giống từng byte bản xem trước, trang chính chỉ khác danh sách duyệt tạm và số mẫu máy tính (mục 8.7) |
| Nội dung thiết bị đã duyệt | `docs/thi-nghiem/DUYET-THIET-BI.md`, `duyet-thiet-bi.json` |
| Ảnh chuẩn | `docs/giao-dien/ban-chot/anh/` |
| Kiểm thử của bản chốt | `ban-chot/kiem_thu_trang_chu.js` (57 mục), `kiem_thu_phan_he.js` (35 mục: NoteMath, Soạn đề, Mô phỏng, Cấu trúc phân tử), `kiem_thu_thao_tac.js` (40 mục thao tác chuột của Thí nghiệm ảo); bộ cũ đã sửa theo giao diện mới ở `kiem_thu_cu_da_sua/` |

![Trang chủ](ban-chot/anh/07-trang-chu.webp)
![Danh mục bài](ban-chot/anh/01-danh-muc.webp)
![Bài dựng sẵn](ban-chot/anh/02-bai-dung-san.webp)

Ảnh chuẩn 09 – 19 là các phân hệ còn lại và giao diện tối, xem ở mục 7 và 8. Ảnh 03 – 06 chụp ngày 24/12, dùng để xem bố cục; hình thiết bị trong đó chưa phải bản vẽ mới.

Mục lục: 1 Phạm vi · 2 Quyết định đã chốt · 3 Nền tảng (màu, chữ, kính, kiểu vẽ) · 4 Thành phần dùng chung · 5 Khung trang · 5b Trang chủ · 6 Thí nghiệm ảo · 7 Thí nghiệm STEM · 8 Bảy phân hệ còn lại (đã chốt) · 9 Kiến trúc mã · 10 Các đợt làm · 11 Kiểm thử và nghiệm thu · 12 Câu trả lời · 13 Rủi ro

---

## 1. Phạm vi

**Làm:** thêm Trang chủ `#trang-chu` (mục 5b); đổi màu, phông, bố cục khung, ô điều khiển, danh mục và thẻ của 9 phân hệ đang bật; vẽ lại dụng cụ, hiện tượng, phân tử (mục 3.4); một số chỉnh sửa dễ dùng của NoteMath, ToánPad (8.1, 8.5); thanh phân hệ; hộp Cài đặt, Góp ý, Hướng dẫn lần đầu; khung ToánPad và máy tính mở bên cạnh.

**Không đổi:**

1. Mô hình tính toán, số liệu, câu chữ yêu cầu cần đạt (YCCĐ). Chữ mô tả thiết bị đổi theo bản duyệt ở mục 6.5; khoảng chỉnh của mô phỏng chỉ đổi khi An Yênnn quyết định. Ngoại lệ: hai lỗi có sẵn phải sửa ở mục 8.3, và cách đọc dấu phẩy thập phân của ToánPad ở mục 8.5.
2. Khóa dữ liệu, định dạng tệp (`phs.*`, IndexedDB, `.nmath`, `.phsde`, tệp phân tử, kịch bản `.json`).
3. Nội dung xuất ra: trang đề PDF / Word (Times New Roman), PDF của NoteMath, KHBD Word. Hình ToánPad tải về và đưa vào đề vẫn là kiểu SGK, chỉ khác cỡ khối và chỗ đặt tên điểm.
4. Bên trong bản giả lập của BITEX (`calc/emu/…`) – không sửa tay.
5. Tên các phân hệ và địa chỉ `#…`. Thứ tự trên thanh phân hệ xếp lại theo bốn nhóm của Trang chủ.
6. Phiếu học tập và nút Phát cho học sinh vẫn tắt.

## 2. Quyết định đã chốt

| # | Quyết định | Áp dụng |
|---|---|---|
| Q1 | Một màu xanh cho toàn hệ thống, bỏ “mỗi phân hệ một màu” (thay quyết định phiên bản 76, 79, 80, 102) | Mọi phân hệ |
| Q2 | Hiệu ứng Liquid Glass; nút trượt mềm khi di chuyển giữa các mục trên thanh | Thanh phân hệ, thanh tiêu đề, thanh lọc, thanh bước |
| Q3 | Phông IBM Plex Sans thay Plus Jakarta Sans; tên màn hình viết hoa dùng Archivo | Mọi giao diện |
| Q4 | Tag môn dùng màu riêng, không dùng xanh dương | Mọi nơi có tên môn |
| Q5 | Yêu cầu cần đạt nổi bật: nền vàng, động từ đậm, đánh số | Thẻ bài, bài đang mở |
| Q6 | Bộ lọc là danh sách chọn; danh mục chỉ một dạng lưới | Danh mục |
| Q7 | Danh sách bài chỉ ở màn hình đầu của phân hệ, không hiện trong bài | Thí nghiệm ảo, STEM và Mô phỏng |
| Q8 | Bài dựng sẵn chỉ đo và chỉnh thông số; nút “Lắp thêm thiết bị” để mở lắp ráp. STEM **không khóa**, thêm thiết bị được ngay (quyết định 25/12) | Thí nghiệm ảo |
| Q9 | Tự lắp vào thẳng bàn trống, chọn môn và chủ đề bên trong; ô Môn theo màu môn | Thí nghiệm ảo, STEM |
| Q10 | Nút Thoát màu đỏ, luôn ở góc phải thanh tiêu đề | Mọi màn hình mở từ một danh mục |
| Q11 | Thiết bị dạng thẻ 3D, mặt sau có tên, mục đích, thông số kỹ thuật | Thí nghiệm ảo, STEM |
| Q12 | Kho tách hai mục Thiết bị và Hóa chất; chủ đề không có thì báo “Không có hóa chất” | Thí nghiệm ảo (STEM ẩn mục Hóa chất) |
| Q13 | Tên màn hình viết hoa bằng phông riêng; tên bài giữ chữ thường | Mọi phân hệ |
| Q14 | Trang chủ là màn hình mở đầu, chia bốn nhóm phân hệ; nội dung, hình theo bảng duyệt 25/12/2026 | Trang chủ |
| Q15 | Thẻ phân hệ lật 3D để xem mục đích, tính năng; hình thẻ là ảnh tĩnh 4 : 3 chụp từ chính phân hệ, có bộ nền sáng và nền tối; riêng hình máy tính giữ bản cũ | Trang chủ |
| Q16 | Bỏ chữ “Bản minh họa” ở chân trang và trong hộp Cài đặt | Mọi phân hệ |
| Q17 | Thuật ngữ, thông số thiết bị theo bản duyệt có căn cứ Thông tư | Thí nghiệm ảo |
| Q18 | Dụng cụ, hiện tượng vẽ sát thực tế, có khối, đặt trên bàn hoặc gắn giá, không lơ lửng trên nền trắng (mục 3.4) | Thí nghiệm ảo, STEM, Mô phỏng |
| Q19 | Phân tử, tinh thể, phức chất vẽ dạng cầu bóng và thanh kim loại, có bóng đổ | Cấu trúc phân tử |
| Q20 | Công cụ NoteMath chia bốn thẻ, nút có tên; con trỏ là hình công cụ đang dùng; chữ gõ mặc định là chữ viết tay | NoteMath |
| Q21 | ToánPad nhận `2,5`, dùng `;` để ngăn các số; có Khối tô bóng; hình đưa vào đề luôn là kiểu SGK | ToánPad |
| Q22 | Hình khai triển chỉ bật, tắt trong nút **Hiển thị**, không có nút riêng trên hình | ToánPad |
| Q23 | Trên Trang chủ, nhóm hai thẻ trải rộng, tên nhóm nằm giữa phần còn lại | Trang chủ |
| Q24 | Bỏ nút “Xóa bàn” | Thí nghiệm ảo, STEM |

## 3. Nền tảng

### 3.1. Màu

Mọi phân hệ dùng chung một bộ token. Tỉ lệ tương phản đã tính theo WCAG 2.1.

| Token | Sáng | Tối | Dùng cho |
|---|---|---|---|
| `--bg` + nền chuyển | `#7FB2DF → #A9CDEC → #6FA6D8` (155°) | `#0A2C4D → #0B1C2B → #0C3A66` | Nền trang, có vòng tròn đồng tâm trắng 9 % |
| `--surface` | `#F3F8FD` | `#142636` | Thẻ, cột, hộp thoại |
| `--panel` | `#DFECF8` | `#1B3246` | Nền nhóm nút, tiêu đề bảng |
| `--raise` | `#FFFFFF` | `#234058` | Ô nhập, nút thường |
| `--ink` | `#13232D` (15,1 : 1) | `#E9F0F3` (13,4 : 1) | Chữ chính |
| `--muted` | `#3A5163` (7,7 : 1) | `#AFC3D4` (8,5 : 1) | Chữ phụ, **chỉ trên `--surface`, `--panel`, `--raise`** |
| `--line` / `--line2` | `#B9CEE0` / `#8FB0CC` | `#2C475E` / `#456680` | Viền |
| `--title` | `#06335F` | `#F1F7FC` | Tiêu đề |
| `--accent` / `--accent-ink` | `#0B5CA8` / trắng (6,8 : 1) | `#7CC0EC` / `#08202F` (8,4 : 1) | Mục đang chọn, nút chính |
| `--accent-soft` | `#C5DCF1` | `#1D4468` | Nền nhạt, ô số liệu, di chuột |
| `--gl` | `rgba(226,239,250,.55)` | `rgba(20,44,66,.6)` | Kính sáng |
| `--gh` | `rgba(6,62,117,.86)` | `rgba(7,48,88,.86)` | Kính đậm (thanh tiêu đề) |
| `--rim`, `--rim2`, `--sh` | trắng 85 %, 35 %; `rgba(6,45,86,.28)` | trắng 28 %, 12 %; đen 50 % | Mép sáng, viền kính, bóng |
| Nút chính | `#1C74C8 → #0B5CA8` | như sáng | Chữ trắng, thấp nhất 4,8 : 1 |

**Quy tắc bắt buộc:** chữ nằm thẳng trên nền trang chỉ dùng `--ink`. `--muted` ở chỗ nền đậm nhất chỉ đạt 3,2 : 1 nên không được dùng.

**Màu có nghĩa cố định** (không dùng để trang trí):

| Nghĩa | Màu | Chỗ dùng |
|---|---|---|
| Thoát, xóa không lấy lại được | `#D92D2D → #BE1B1B` | Nút Thoát, nút xác nhận xóa |
| Đạt, đã xong, đã đeo kính | `#15803D` | Bước xong, Đạt |
| Cảnh báo an toàn chưa làm | viền `#C2410C`, chữ `#A63A0A`, nền `#FFF1E8` | Kính bảo hộ, Chưa đạt |
| Yêu cầu cần đạt | nền `#FFF6D8 → #FFE59B`, viền `#E3A72B`, chữ `#33240A` (12,1 : 1), động từ `#8A3D06` (6,2 : 1); tối: nền `#40300C → #55400F`, động từ `#FFCF66` | Khung YCCĐ, thẻ bài |
| Con trỏ bàn phím (focus) | viền 3 px `#F5B301` | Mọi ô bấm được |

**Màu môn** (nền tag, chữ trắng):

| Môn | Màu | Tương phản | Tình trạng |
|---|---|---|---|
| Vật lí | `#C2410C` | 5,2 | Đã chốt |
| Hóa học | `#7E22CE` | 7,0 | Đã chốt |
| Sinh học | `#15803D` | 5,0 | Đã chốt |
| Toán | `#BE185D` | 6,0 | Đã chốt |
| KHTN | `#0F766E` | 5,5 | Đã chốt |
| Công nghệ | `#854D0E` | 6,9 | Đã chốt |
| Tin học | `#475569` | 7,6 | Đã chốt |

Màu nội dung **giữ nguyên**: 6 màu dãy số liệu `--c1…--c6`, màu nguyên tố, màu hóa chất, màu bút, màu hình ToánPad. Đây là dữ liệu, không phải giao diện.

### 3.2. Chữ

| Vai trò | Cỡ / đậm | Ghi chú |
|---|---|---|
| Tên màn hình trên thanh tiêu đề | Archivo 700, độ rộng 112 %, 19 px (điện thoại 17 px), giãn chữ 0,03 em, viết hoa | Ví dụ CHỌN BÀI THÍ NGHIỆM, SOẠN ĐỀ. Chiều cao dòng tối thiểu 1,35 để dấu của Ấ, Ổ, Ử không bị cắt |
| Tên bài trên thanh tiêu đề | 19 px / 600, chữ thường, tối đa 2 dòng | Không viết hoa vì có công thức, đơn vị (pH, NaOH, mL) |
| Tiêu đề khung | 18 px / 600 | |
| Chữ thường, nút | 15 px / 400 – 500 (nút chính 600) | |
| Chữ phụ, gợi ý | 14 px / 400 | |
| Nhỏ nhất | 12 px, chỉ cho nhãn đếm; nội dung không dưới 13 px | Hiện NoteMath, Mô phỏng có chỗ 11 – 11,5 px, phải nâng |
| Số đo nổi bật | 21 px / 600, chữ số thẳng cột | |

- Giao diện: IBM Plex Sans 400, 500, 600, 700 và nghiêng 400. Tên màn hình: Archivo 700. Số liệu bảng, lệnh: JetBrains Mono. Công thức: MathJax, STIX Two.
- Ngoài tên màn hình, không viết hoa toàn bộ nhãn. Không dùng emoji. NoteMath hiện còn kí hiệu ➖ ⤢ ✎ 𝐓 ⊞ ⬚ dùng làm nhãn dự phòng trong mã; kiểm tra để không hiện ra màn hình.

### 3.3. Hình khối, kính, chuyển động

- Bo góc: thanh kính 26 px; khung, cột 20 px; hộp thoại 24 px; ô ảnh 16 px; ô nhập nhiều dòng 12 px; nút, ô chọn dạng viên thuốc.
- Kính: `blur(16px) saturate(1.7)`, mép trên sáng 1,5 px, bóng `0 10px 28px`. **Tối đa 3 lớp kính trên một màn hình**: thanh phân hệ, thanh tiêu đề, một thanh lọc hoặc thanh bước. Thẻ, cột, hộp thoại dùng nền đặc.
- Khi máy không hỗ trợ `backdrop-filter`, hoặc người dùng bật giảm trong suốt: kính đổi thành `--surface` đặc, không mất chữ.
- Nền trang vẽ trên một lớp `position:fixed` riêng, không dùng `background-attachment:fixed` (Safari trên iPad xử lí kém).
- Chuyển động: nút trượt 0,42 giây; nhấn thu 4 %; danh sách mở 0,24 giây. Giảm chuyển động thì tắt hết.
- Khoảng cách: giữa các khung 10 px, trong khung 14 – 16 px, lề trang 10 px.
- Vùng bấm: cao tối thiểu 40 px (thanh tiêu đề 44 px); trên điện thoại 44 px.

### 3.4. Kiểu vẽ hình (đã duyệt 25/12/2026)

- **Bộ vẽ chung** `labcore/ve3.js` (`window.V3`): thủy tinh tròn khối, kim loại, gỗ, nhựa, lửa, máy đo có màn số, giá sắt, dây mềm; phông tường – mặt bàn nhìn ngang và mặt bàn nhìn từ trên. Môn nào cần vật mới thì vẽ bằng bộ này, không tự pha màu riêng.
- **Góc nhìn:** dụng cụ đứng trên bàn nhìn ngang hơi chếch; mạch điện, tia sáng, đĩa thạch nhìn từ trên. Vật ở cao phải có giá đỡ, kệ hoặc bục.
- **Chỉ đổi cách vẽ.** Cực nối, tia sáng, vạch chia, công thức, số đo giữ nguyên. Chữ và vạch đo phải đọc được ở cỡ hiển thị thật.
- **Thiếu bộ vẽ mới thì vẽ như cũ**, không để trống sân khấu.
- Tốc độ như cũ: bàn 25 thiết bị dưới 16 ms một khung.

| Phần | Tệp | Phạm vi |
|---|---|---|
| Hóa học | `hoa/thiet_bi_3.js` | 41 bài |
| Vật lí | `ly/ve_ly.js` và hàm vẽ trong `b_phys*.js` | 55 bài |
| Sinh học | `sinh/ve_sinh.js` và hàm vẽ trong `b_bio*.js` | 35 bài |
| STEM | `stem/ve_stem.js` | 52 bài; bộ thu nhận dữ liệu, cảm biến, bộ nguồn, dao động kí, bo mạch, mô-đun IoT, xe robot, sa bàn chỉ thêm khối và bóng |
| Mô phỏng | `mophonghientuong/ve_mp.js` | 91 mục, sân khấu chính; khung vi mô bên cạnh giữ cách vẽ cũ |
| Cấu trúc phân tử | `phantu/render.js`, `data.js`, `tinhthe.js` | 55 phân tử, 9 mẫu tinh thể – phức chất |

Chưa vẽ lại: dụng cụ trong kho không thuộc bài soạn sẵn nào (la bàn, điện tích, ống dây, cầu chì…). Làm nốt ở đợt 2 để khi tự lắp không lẫn hai kiểu vẽ.

## 4. Thành phần dùng chung

Mỗi thành phần chỉ viết một lần, mọi phân hệ gọi lại.

| Mã | Thành phần | Mô tả | Nguồn trong bản chốt |
|---|---|---|---|
| TP1 | Thanh tiêu đề `.vhead` | Kính đậm, cao 64 px, ô biểu tượng trắng 44 px, tên, một dòng phụ (phân hệ · môn · chủ đề · trạng thái), chỗ giữa cho thẻ hoặc chế độ (`.gm-mid`), nhóm nút, nút Thoát. Lời giới thiệu dài chuyển vào Hướng dẫn | `gdc.js` `head()` |
| TP2 | Nút Thoát | Đỏ, ngoài nhóm nút, luôn cách mép phải 13 px ở mọi bề rộng | `#gcExit` |
| TP3 | Thanh lọc | Ô tìm + các danh sách chọn + Xóa bộ lọc; mỗi lựa chọn kèm số kết quả, lựa chọn 0 kết quả thì mờ | `.gc-fil` |
| TP4 | Danh sách chọn | Thay `<select>`: ô viên thuốc, danh sách nổi, phím ↑ ↓ Enter Esc. Ô gốc vẫn còn trong trang nên mã cũ và trình đọc màn hình không hỏng | `GX`, `.gx-s` |
| TP5 | Nhóm nút chọn | Thay `<select>` có ít lựa chọn ngắn (tối đa 4 lựa chọn, 26 kí tự trong khung thông số) và mọi `.seg` | `.gx-g` |
| TP6 | Thanh trượt | Rãnh 12 px tô phần đã chọn, núm 26 px, nút − / + một bước, số hiện ở viên thuốc | `.gx-r`, `.gx-b` |
| TP7 | Công tắc | Thay ô đánh dấu bật – tắt. Ô chọn nhiều mục (danh sách dụng cụ của kịch bản) vẫn là ô vuông | `view.html` |
| TP8 | Nút | Thường (nền trắng, viền xanh), chính (`.pri`), đưa sang phân hệ khác (`.go`, cùng màu nút chính), đỏ, tắt (viền nét đứt) | `view.html` |
| TP9 | Thẻ nội dung | Ảnh 16 : 9 chụp từ bài, tên 18 px, khung vàng 3 dòng (YCCĐ; STEM ghi Mục tiêu), tag môn + lớp ở chân | `.gc-cd`, `gdm.js` `catalogue()` |
| TP10 | Thanh bước | Bước xong màu xanh lá, bước đang làm tô đặc | `.bsteps` |
| TP11 | Khung YCCĐ | STEM: Mục tiêu, YCCĐ đánh số. Thí nghiệm ảo (An Yênnn, 28/12/2026) trình bày như Mô phỏng: dòng đầu Mục tiêu in đậm, dưới là “Yêu cầu cần đạt · lớp – chủ đề”, mỗi câu nguyên văn trong ngoặc kép một gạch đầu dòng, bài nhiều lớp có nhãn lớp đứng đầu câu. Thu gọn được, nhớ trạng thái | `#bdYC`, `.byc-nv` |
| TP12 | Hàng thẻ (tab) | Viên thuốc trong dải `--panel`, cuộn ngang bằng `HSX` | `#bdLeft` |
| TP13 | Thẻ thiết bị 3D | Mặt trước hình có bề dày, nghiêng theo chuột; mặt sau thông tin | `KHO`, `.gk` |
| TP14 | Hộp thoại | Bo 24 px, nền đặc, nút Đóng ở góc phải; Esc đóng; con trỏ bàn phím không ra ngoài hộp | `.lrep` |
| TP15 | Ô số liệu | Nền `--accent-soft`, nhãn 14 px, số 21 px | `.kv` |
| TP16 | Bảng | Tiêu đề nền `--accent-soft`, số thẳng cột, cuộn trong khung khi rộng | `table.t` |
| TP17 | Thông báo ngắn | Nền đậm, chữ sáng, ở giữa đáy, không che nút chính | `toast` |
| TP18 | Trạng thái trống | Nền lưới, một câu nói phải làm gì | `#gcEmpty` |

Mỗi thành phần phải có đủ trạng thái: thường, di chuột, nhấn, con trỏ bàn phím, đang chọn, tắt; ở cả sáng và tối.

## 5. Khung trang

| Phần | Hiện nay | Sau khi đổi |
|---|---|---|
| Thanh phân hệ | Nền trắng, 10 ô biểu tượng nhiều màu | Kính sáng 104 px, biểu tượng một màu; mục đang mở là viên xanh có hiệu ứng trượt |
| Chân thanh | Hướng dẫn, Góp ý, Cài đặt | Giữ ba nút, biểu tượng nét nâu #3A2703 trong hình tròn vàng (#FFE38A – #F7BD24, viền #B97F00), tên nút in đậm và luôn hiện (An Yênnn duyệt 26/12/2026). Màn cao từ 750 px: mỗi nút một hàng; thấp hơn: Hướng dẫn một hàng, Góp ý và Cài đặt một hàng. Trang chủ: biểu tượng và tên cùng hàng. Menu điện thoại: Hướng dẫn, Góp ý cùng kiểu. Nhãn “Mới” của Góp ý giữ màu đỏ, sát biểu tượng. Trang chủ không có nút Hướng dẫn |
| Nút Trang chủ `#tcHome` | Chưa có | Đứng yên trên đầu thanh phân hệ, ngoài vùng cuộn `#side`; bo 18 px, nền #0A4A87 – #063A6E, chữ trắng. Menu điện thoại cũng vậy |
| Logo | Logo chữ BITEX EduHub | Logo BITEX EDU trên nền trắng ở Trang chủ và thanh trên của điện thoại; bấm thì về đầu Trang chủ |
| Hộp Cài đặt `#rpop` | Ngôn ngữ, Giao diện, Bản minh họa | Bộ nút chọn TP5; chọn xong thì tự đóng sau 0,25 giây (điện thoại đóng cả menu). Bỏ nhãn “Bản minh họa”; dòng cuối là “BITEX EduHub – Kết nối tri thức, kiến tạo trải nghiệm học tập số.” |
| Hướng dẫn lần đầu | Khung sáng và hộp chữ | Hộp chữ theo TP14; **sửa lại các bước** trỏ vào phần tử mới của Thí nghiệm ảo, STEM, Mô phỏng, ToánPad |
| Hộp Góp ý | Đầu hộp xanh, sao vàng, chấm màu loại góp ý | Giữ cấu trúc và nội dung gửi đi; đổi ô chọn sang TP4, nút sang TP8; chỉ một nút Đóng, màu đỏ, ở cuối hộp |
| Khung máy tính bên phải (≥ 1280 px) | Đầu khung xanh dầu | Đầu khung kính đậm; ô Model là TP4; “Chỉ phím”, “Kiểm tra số liệu” là TP8 |
| Điện thoại ≤ 900 px | Thanh trên có nút menu | Giữ cách dùng, đổi sang kính; danh sách phân hệ nền đặc `--surface` (chữ tối trên nền navy như hiện nay khó đọc) |
| Dải “Bản web thử nghiệm”, `rieng-tu.html` | Phông, màu cũ | Token mới |

## 5b. Trang chủ (đã chốt 25/12/2026)

![Trang chủ trên điện thoại](ban-chot/anh/08-trang-chu-dien-thoai.webp)

Địa chỉ `#trang-chu`, đứng đầu `VIEWS`. Mở trang không kèm địa chỉ thì vào Trang chủ; mở bằng `#…` của phân hệ thì vào thẳng phân hệ. Module mới `trangchu`, chỉ cần `core`; phân hệ nào tắt hoặc lỗi thì thẻ của phân hệ đó tự ẩn, các thẻ khác vẫn dùng được. Nguồn duyệt: bảng Excel 62 mục An Yênnn gửi lại 25/12/2026. Bản mẫu HM-12 khác cột Duyệt ở vài chữ thì lấy theo cột Duyệt.

### 5b.1. Bố cục, từ trên xuống

| Vùng | Nội dung | Cách hoạt động |
|---|---|---|
| Thanh trên | Logo, Trang chủ, Giảng dạy, Tính toán, Thí nghiệm, Mô phỏng, Góp ý, Cài đặt | Đứng yên khi cuộn. Bấm nhóm thì cuộn tới vùng của nhóm và nháy viền; cuộn tay thì viên màu chạy theo. Điện thoại: nút Trang chủ chỉ còn biểu tượng để đủ một hàng |
| Phần mở đầu | Trái: tên trang, câu chính, đoạn giới thiệu. Phải: hình mở đầu có bốn vùng bấm | Hai cột từ 901 px, cột hình rộng tối đa 820 px; hẹp hơn thì xếp dọc |
| Bốn vùng nhóm | Biểu tượng, tên nhóm, mô tả, 2 – 3 thẻ phân hệ | Vị trí tên nhóm đổi bên trái, phải xen kẽ. Từ 1181 px: nhóm hai thẻ trải rộng, mỗi thẻ tối đa 620 px; tên nhóm nằm giữa phần còn lại; nội dung rộng tối đa 1880 px và nằm giữa màn hình. Nhóm ba thẻ: mỗi thẻ tối đa 480 px. Hẹp hơn 1181 px: tên nhóm nằm trên các thẻ |
| Từ số liệu đến kết luận | Bốn bước có hình chụp thật, hai ý ngắn | Từ 901 px: bốn cột, mũi tên cam sang phải. Hẹp hơn: xếp dọc, mũi tên xuống |
| Chân trang | Tên công ty, điện thoại, email, địa chỉ; Facebook, YouTube, TikTok | Chỉ có ở Trang chủ; liên kết mạng xã hội mở thẻ mới |

Trong từng phân hệ vẫn là thanh dọc như mục 5; thanh ngang chỉ có ở Trang chủ.

### 5b.2. Chữ

| Vị trí | Nội dung |
|---|---|
| Tên trang | BITEX EduHub (BITEX trắng, EduHub vàng, đường sóng cam tự vẽ) |
| Câu chính | Kết nối tri thức, kiến tạo trải nghiệm học tập số. |
| Đoạn giới thiệu | Nền tảng giáo dục số tích hợp công cụ dạy học, mô phỏng và thí nghiệm cho Toán, Vật lí, Hóa học, Sinh học và STEM. Giáo viên xây dựng bài giảng trực quan; học sinh chủ động khám phá, thực hành và kiểm chứng kiến thức. |
| Nhãn hình | Phân tử 3D · Quan sát tế bào · Chuẩn độ acid – base · Máy tính cầm tay |
| Giảng dạy | Soạn bài, trình bày bảng và xây dựng đề kiểm tra. |
| Tính toán | Tính toán, vẽ đồ thị và dựng hình không gian. |
| Thí nghiệm | Đo đạc, ghi nhận và xử lí số liệu. |
| Mô phỏng | Thay đổi tham số, quan sát và giải thích hiện tượng. |
| Tiêu đề phần số liệu | Từ số liệu đo đến kết luận khoa học |
| Câu dẫn | Số liệu từ bài thí nghiệm được dùng tiếp để tính toán, vẽ đồ thị và ghi vào sổ bài học. |
| Bước 1 | Đo với Thí nghiệm ảo: Thu thập số liệu bằng dụng cụ có giới hạn đo, độ chia nhỏ nhất và sai số. |
| Bước 2 | Tính trên máy cầm tay: Học sinh tự nhập số liệu; trang chỉ phím cần bấm và kiểm tra lại kết quả. |
| Bước 3 | Vẽ đồ thị với ToánPad: Biểu diễn số liệu thành các điểm và xác định đường hồi quy. |
| Bước 4 | Tổng hợp trong NoteMath: Đưa hình vào sổ, bổ sung nhận xét và mở lại để chỉnh sửa khi cần. |
| Ý 1 | Gắn với yêu cầu cần đạt: Bài thí nghiệm, đề tài STEM và mô phỏng đều nêu mục tiêu và yêu cầu cần đạt theo chương trình. |
| Ý 2 | Học sinh tự tìm ra kết quả: Trong bài thí nghiệm, đáp án và giá trị tham khảo chỉ hiển thị sau khi học sinh bấm Kết thúc. |
| Chân trang | Công ty Cổ phần XNK Bình Tây · 0938 52 54 56 · bitex@bitex.com.vn · 16 Trịnh Hoài Đức, Phường Chợ Lớn, TP. Hồ Chí Minh · KẾT NỐI BITEXEDU TRÊN MỌI NỀN TẢNG |

Đã bỏ theo bảng duyệt: ý “Dùng ngay, không cần tài khoản”, ý “Hợp với lớp học của bạn”, dòng “Bản minh họa của BITEX EduHub”.

### 5b.3. Thẻ phân hệ

| Mã | Nhóm | Phân hệ | Mặt trước | Mặt sau: mục đích | Mặt sau: tính năng nổi bật |
|---|---|---|---|---|---|
| HM-01 | Giảng dạy | **NoteMath** | Viết bảng, soạn công thức và sơ đồ tư duy.<br>*Lưu thành sổ, xuất PDF* | Trình bày bài giảng và ghi chép có hệ thống trên cùng một trang viết. | • Bút cảm ứng, tự chỉnh nét thẳng và hình vẽ tay<br>• Công thức, bảng biểu và sơ đồ tư duy<br>• Nhận hình từ ToánPad và Thí nghiệm ảo<br>• Nhập PDF; xuất PNG và PDF |
| HM-02 | Giảng dạy | **Soạn đề** | Soạn đề có công thức, hình vẽ và bảng biểu.<br>*Xuất PDF và Word* | Soạn đề kiểm tra rõ ràng, trình bày thống nhất và in được ngay. | • Tự nhận câu hỏi và phương án khi gõ hoặc dán<br>• Chèn hình từ NoteMath và ToánPad<br>• Phát hiện câu chưa chọn đáp án<br>• Tách bản giáo viên và bản học sinh |
| HM-03 | Giảng dạy | **Video, bài mẫu** | Bài giảng hình động, trình bày từng bước.<br>*Dừng và xem lại từng bước* | Làm rõ trình tự lập luận của một bài toán qua từng bước hình động. | • Mỗi bước có hình vẽ và lời giải tương ứng<br>• Điều chỉnh tốc độ phát, chuyển bước trước và sau<br>• Thư viện video phân theo môn học |
| HM-04 | Tính toán | **ToánPad** | Đồ thị, hình học, Oxyz, thống kê và tài chính.<br>*8 nhóm công cụ Toán* | Tính toán, vẽ đồ thị và dựng hình để khám phá, kiểm tra lại kết quả. | • Đồ thị hàm số, hình học phẳng, trục số, dãy số<br>• Hình không gian, tọa độ Oxyz, khối tròn xoay<br>• Thống kê, hồi quy và toán tài chính<br>• Chuyển hình sang NoteMath và Soạn đề |
| HM-05 | Tính toán | **Giả lập máy tính** | Thao tác phím quen thuộc và đầy đủ các tính năng.<br>*fx-580VN X, fx-880BTG PLUS* | Hướng dẫn và luyện kĩ năng sử dụng máy tính cầm tay ngay trên màn hình. | • Hai mẫu máy fx-580VN X và fx-880BTG PLUS<br>• Giải thích nguyên nhân lỗi, chỉ phím cần bấm<br>• Chuyển bảng số liệu, phương trình sang ToánPad |
| HM-06 | Thí nghiệm | **Thí nghiệm ảo** | Thực hành Vật lí, Hóa học, Sinh học với dụng cụ đo.<br>*126 bài thí nghiệm* | Chuẩn bị trước buổi thực hành, hoặc thực hiện thí nghiệm khi chưa đủ điều kiện thiết bị. | • Dụng cụ có giới hạn đo, độ chia nhỏ nhất và sai số<br>• Sổ thí nghiệm, đồ thị và các bước thực hiện<br>• Cảnh báo khi thao tác không an toàn<br>• Tự thiết kế thí nghiệm trên bàn trống |
| HM-07 | Thí nghiệm | **Thí nghiệm STEM** | Thiết kế, chạy thử và cải tiến sản phẩm.<br>*52 đề tài THCS, THPT* | Trải nghiệm quy trình thiết kế kĩ thuật và đánh giá sản phẩm theo tiêu chí Đạt, Chưa đạt. | • Đề tài riêng cho THCS và THPT<br>• Chỉnh thông số và xem kết quả ngay<br>• Tự lắp thí nghiệm mới từ kho thiết bị<br>• Bản vẽ kĩ thuật của sản phẩm |
| HM-08 | Mô phỏng | **Mô phỏng** | Khảo sát hiện tượng Toán, Lí, Hóa, Sinh.<br>*132 mô phỏng* | Quan sát hiện tượng khó thấy trong lớp học và rút ra mối liên hệ giữa các đại lượng. | • Thay đổi tham số, hình và đồ thị cập nhật ngay<br>• Dự đoán trước, quan sát và đối chiếu sau<br>• Ghi, quét tham số và sao chép bảng số liệu<br>• Giải thích riêng theo từng mức lớp |
| HM-09 | Mô phỏng | **Cấu trúc phân tử** | Quan sát, dựng và đo phân tử trong không gian 3D.<br>*55 phân tử* | Liên hệ công thức hóa học với liên kết và hình dạng không gian của phân tử. | • Đo độ dài liên kết và góc liên kết<br>• Dựng phân tử, kiểm tra hóa trị<br>• VSEPR, lai hóa, đồng phân cis – trans<br>• Tinh thể NaCl, kim loại và phức chất |

- Mặt trước: hình 4 : 3, tên, mô tả, dòng nhấn mạnh; bấm vào thẻ thì mở phân hệ. Nút **Thông tin** màu cam (#FFA040 – #FB8500, chữ #2A1500) ở góc phải bên dưới.
- Mặt sau: nền xanh đậm, nút Mở phân hệ và Quay lại. Mỗi lúc chỉ một thẻ lật; Esc lật về; mặt đang khuất không nhận con trỏ bàn phím.
- Các số 126, 52, 132, 55 đếm từ dữ liệu, không gõ tay (Mô phỏng: 132 bài từ phiên bản 141; Thí nghiệm ảo: 131 bài đến ngày 28/12/2026, bỏ 11 bài ngoài yêu cầu cần đạt; ngày 29/12/2026 tách 6 bài theo lớp).

### 5b.4. Phần mở đầu

| Vùng bấm | Đi tới |
|---|---|
| Phân tử 3D | Cấu trúc phân tử |
| Quan sát tế bào | Thí nghiệm ảo, danh mục đã lọc Sinh học |
| Chuẩn độ acid – base | Thí nghiệm ảo, bài “Chuẩn độ dung dịch NaOH bằng dung dịch HCl” |
| Máy tính cầm tay | Giả lập máy tính |

Phân tử benzene vẽ trực tiếp, quay quanh trục vuông góc với vòng; mặt phẳng vòng nghiêng cố định 42° nên luôn thấy vòng sáu cạnh và liên kết đôi, không có góc nhìn ngang thành một đường. Nhãn là chữ thật đặt trên hình để dịch được.

### 5b.5. Hình

An Yênnn yêu cầu lấy **hình thật của phân hệ**, thay bộ HM-01 đến HM-12; chỉ hình hai máy tính (HM-05) giữ nguyên, đổi nền phía sau. Bộ HM vẫn lưu ở `ban-chot/trangchu/hinh/` để đối chiếu; không còn phải chờ thư mục hình gốc.

| Vị trí | Hình | Cỡ |
|---|---|---|
| NoteMath | Trang bảng: đồ thị y = x³ − 3x + 1 màu cam nét đậm, hai cực trị chấm đỏ, sơ đồ tư duy; cây bút của NoteMath ghép vào đúng đầu nét | 960 × 720 |
| Soạn đề | Trang đề có công thức, hình hộp, đáp án đã chọn | 960 × 720 |
| Video | Bước ghép hình của bài định lí Pythagore | 960 × 720 |
| ToánPad | Hình hộp chữ nhật trong hệ Oxyz, tam giác A′BD tô màu | 960 × 720 |
| Giả lập máy tính | HM-05, giữ nguyên | 714 × 536 |
| Thí nghiệm ảo | Mạch hai bóng đèn mắc song song | 960 × 720 |
| Thí nghiệm STEM | Tua-bin gió và dụng cụ đo | 960 × 720 |
| Mô phỏng | Giao thoa sóng nước | 960 × 720 |
| Cấu trúc phân tử | Phân tử glucose dạng que – bi | 960 × 720 |
| Phần mở đầu | Kính hiển vi, buret chuẩn độ, máy tính; benzene vẽ trực tiếp | 1428 × 944 |
| Bốn bước | Sổ thí nghiệm; màn hình thật của bản giả lập fx-580VN X sau khi nhập số liệu; hồi quy trong ToánPad; trang NoteMath tổng hợp | 680 × 880 |

- **Hai bộ hình:** nền xanh nhạt cho giao diện sáng, nền xanh đậm cho giao diện tối. Hình đổi ngay khi đổi giao diện, kể cả khi theo cài đặt của máy. Hình máy tính ở bước 2 dùng chung một bản.
- Ở giao diện sáng, tờ đề của Soạn đề vẫn là giấy trắng, đặt trên nền xanh. Ở giao diện tối, trang giấy **trong hình minh họa** là màu tối; trong phân hệ, giấy vẫn trắng.
- Hai bộ nặng khoảng 0,75 MB. Khi đưa vào hệ thống: đặt ở mục `kem`, chỉ tải bộ đang dùng, hình dưới màn hình đầu tải khi cuộn tới. Không lấy được tệp thì thẻ vẫn còn tên và mô tả.
- Cách tạo hình: `ban-chot/trangchu/tao-hinh/`. Phân hệ đổi hình vẽ thì chụp lại hình thẻ tương ứng.
- Chữ thay thế (`ALT` trong `trangchu.js`) mô tả đúng hình mới; bản mẫu mới có tiếng Việt, đợt 1 phải dịch.
- Chữ trong hình là tiếng Việt, giao diện English dùng chung hình.

### 5b.6. Hiệu ứng

- Tên nhóm hiện lần lượt từng chữ cái khi tiêu đề đã vào trọn màn hình, kể cả khi cuộn bằng chuột; ra khỏi màn hình rồi quay lại thì chạy lại.
- Thẻ hiện dần khi cuộn tới, nghiêng nhẹ theo chuột, lật khi bấm Thông tin.
- Máy bật giảm chuyển động: bỏ mọi hiệu ứng trên, benzene đứng yên, thẻ đổi mặt ngay.

### 5b.7. Nghiệm thu Trang chủ

1. 320, 390, 960, 1366, 1920 px: không cuộn ngang; bốn nhãn hình không chồng nhau; chữ trong hình thẻ không bị cắt.
2. 9 mặt sau không tràn chữ ở mọi bề rộng, cả tiếng Anh.
3. 9 thẻ, 4 vùng bấm, 4 nhóm đều đi đúng chỗ; dùng được bằng bàn phím.
4. Sáng, tối, tiếng Anh, giảm chuyển động; mọi câu có bản dịch.
5. Đổi sáng – tối: mọi hình đổi theo, không còn hình nền trắng.
6. 1366, 1536, 1920, 2560 px: tên nhóm không nằm sát mép, khoảng trống hai bên tên nhóm chênh nhau không quá 5 px ở nhóm hai thẻ.
7. Tắt lần lượt từng phân hệ: Trang chủ vẫn mở, chỉ mất thẻ tương ứng.
8. Chữ trên trang so tự động với mục 5b.2 và 5b.3.

## 6. Thí nghiệm ảo (đã chốt)

Đưa nguyên bản chốt vào hệ thống, kèm hình vẽ mới (mục 3.4). 131 bài dựng sẵn, 163 loại thiết bị, 87 hóa chất.

### 6.1. Ba màn hình

1. **Danh mục:** thanh lọc (Tìm bài, Môn, Lớp, Chủ đề), Bài đã lưu trên máy này, các nhóm Lớp 6 đến 12. Nút “Về bàn thí nghiệm”, “Tự lắp thí nghiệm”.
2. **Bài dựng sẵn:** thanh tiêu đề, thanh 3 bước, YCCĐ, ba cột (Thiết bị · Hóa chất · Quy trình | bàn | thông số và số liệu).
3. **Tự lắp:** bàn trống, chọn Môn rồi Chủ đề; kho mở ở cột trái. Đổi chủ đề thì bàn cũ giữ nguyên trong lần tự lắp đó. Không có nút “Xóa bàn” (Q24): muốn bắt đầu lại thì Thoát, bấm “Tự lắp thí nghiệm” rồi chọn chủ đề là được bàn trống; muốn bỏ một thiết bị thì chọn nó rồi xóa.

### 6.2. Quyền thao tác

| Thao tác | Bài dựng sẵn | Đang lắp thêm | Tự lắp |
|---|---|---|---|
| Chọn, xem thông tin, chỉnh thông số, xoay | Có | Có | Có |
| Cho hóa chất vào dụng cụ | Có | Có | Có |
| Dời thiết bị chưa nối dây | Có | Có | Có |
| Dời thiết bị đã nối dây | Không | Có | Có |
| Thêm, xóa thiết bị; nối, tháo dây | Không | Có | Có |
| Làm lại từ đầu / Về bài gốc | Có (bấm hai lần) | Có (bấm hai lần) | Không áp dụng |
| Đo, ghi sổ, kết thúc | Có | Có | Có |

Trạng thái khóa lưu trong bài: `s.x['khoa_<bàn>']`, `s.x['tu_<bàn>']`. Bài đã lưu trước đây không có hai khóa này: nếu tên trùng bài mẫu thì là bài dựng sẵn, còn lại là tự lắp. Không cần chuyển đổi dữ liệu.

### 6.3. Tính năng phải còn đủ

Sổ thí nghiệm (cột tính, đồ thị, khớp đường, sao chép bảng), Đọc cận cảnh và thị sai, Quy trình hai chế độ, kính bảo hộ, sự cố an toàn, ẩn số tự chấm, Dừng / Tiếp tục, Kết thúc và mở khóa, Lưu và mở lại, Chụp vào NoteMath, Xem đồ thị, Xử lí số liệu, thay cầu chì, làm quen dụng cụ, đồng hồ đa năng, tiếng Anh.

### 6.4. Còn phải làm thêm so với bản chốt

- Hộp Kịch bản, hộp Báo cáo: đã bỏ ngày 27/12/2026 (An Yênnn yêu cầu, phiên bản 138). Các bước thực hiện và kết quả cần ghi nhận nằm trong thẻ Quy trình, có ở cả 131 bài dựng sẵn.
- Đầu khung máy tính bên phải còn màu xanh dầu.
- Sửa lỗi hiển thị đã thấy ở bản đang chạy: nhãn “10 Ω” dính hình điện trở; “141,76 g” bị cắt và dùng dấu chấm; số trong cột tính lệch chữ số; lọ thủy tinh trong kho không hiện hình (`lab_view.js` thiếu `id` khi vẽ hình nhỏ, bản vá đã có).
- Đưa nội dung thiết bị đã duyệt vào mặt sau thẻ, theo mục 6.5.

### 6.5. Nội dung thiết bị đã duyệt (25/12/2026)

An Yênnn đã duyệt cả 163 thiết bị: 54 Đạt, 109 Sửa (Vật lí 34 / 59, Hóa học 6 / 23, Sinh học 14 / 27). Nguyên văn từng thiết bị và căn cứ Thông tư ở `docs/thi-nghiem/DUYET-THIET-BI.md`.

| Loại ý kiến | Cách làm | Trạng thái |
|---|---|---|
| Mục đích (95 câu) | Thay nguyên văn trong `muc_dich.js` | Đã đưa vào bản mẫu |
| Thông số bổ sung, thông số đang trống | Thêm trường `ts` cho từng thiết bị. Mặt sau thẻ ghi hai phần riêng: **Theo danh mục thiết bị** (có căn cứ) và **Khoảng chỉnh trong mô phỏng**, để không lẫn số của Thông tư với số của mô phỏng | Đợt 2 |
| Tên, mô tả | Sửa `n`, `d` của thiết bị. Tên bài và mã thiết bị giữ nguyên để bài đã lưu mở được | Đợt 2 |
| Thuật ngữ | Đổi đồng loạt trong Thí nghiệm ảo: diode, anode, cathode, electron, iodine, hexane, acetone, chlorine, bromine, nitric acid, acid, saccharose, methyl da cam, phenol formaldehyde, Strontium, Cobalt, Americium, Caesium, gene, burette, pipette. Rà cả tên hóa chất, YCCĐ, bản tiếng Anh, STEM và Mô phỏng; câu YCCĐ trích nguyên văn chương trình thì giữ | Đợt 2 |
| Ghi chú “là phần mở rộng của mô phỏng” | Hiện ở phần Khoảng chỉnh trong mô phỏng | Đợt 2 |
| “Căn cứ”, “cần xác nhận nguồn” | Giữ trong tài liệu, không hiện cho học sinh | Đã lưu |

**Ý kiến chạm tới mô hình: An Yênnn đã quyết định 25/12/2026, làm ở đợt 2.**

| # | Thiết bị | Vấn đề | Quyết định |
|---|---|---|---|
| M1 | Lực kế, vật nặng, cốc chất lỏng | Vật sắt, đồng 100 cm³ nặng 7,7 N và 8,8 N, vượt lực kế 5 N | Sắt, đồng chỉ chọn tới 50 cm³ |
| M2 | Dây đun điện | 10 – 200 W, oát kế chỉ đo tới 75 W | Giới hạn 10 – 75 W; bài đã lưu trên 75 W đưa về 75 W |
| M3 | Giá treo lò xo; con lắc lò xo | Thông tư: 3 – 4 N/m; mô phỏng từ 20 và 5 N/m | Mở khoảng dưới tới 3 N/m |
| M4 | Máy phát âm tần; dao động kí và nguồn âm (Vật lí) | Mô phỏng tới 2000 Hz, Thông tư tới 1000 Hz | Giới hạn 1000 Hz; bài đã lưu trên 1000 Hz đưa về 1000 Hz. Chỉ áp dụng cho hai thiết bị này |
| M5 | Quả nặng treo | “Lực kéo bằng trọng lượng quả nặng” sai khi hệ có gia tốc | Chỉ sửa câu ở mô tả và gợi ý của sổ đo: trọng lượng quả nặng là lực làm cả hệ chuyển động. Đã xem mã: mô hình tính gia tốc theo khối lượng cả hệ nên đúng, không phải sửa |
| M6 | Lăng kính | Góc 45° là tam giác cân, chưa phải vuông cân | Thêm lựa chọn lăng kính vuông cân |
| M7 | Đèn laser | Chùm 5 tia, Thông tư 4 tia | Đổi thành 4 tia |
| M8 | Pin điện hóa | Thiếu điện cực than chì | Bổ sung điện cực trơ than chì, có cách tính và giải thích riêng |
| M9 | Thử thành phần tế bào | Sudan III không có trong danh mục | Đổi sang phép thử nhũ tương với ethanol, bỏ Sudan III |
| M10 | Enzyme tiêu hóa; tim ếch | NaOH thay cho NaHCO₃; Ringer thay cho NaCl 0,65 % | Đổi cả hai theo danh mục; tính lại pH của bài enzyme |
| M11 | Kính hiển vi | Thiếu thị kính 16×; quan sát vi khuẩn bằng vật kính 40× khó rõ | Thêm thị kính 16×; tiêu bản vi khuẩn dùng 100× với dầu soi |
| M12 | Bộ pha dung dịch | Nhiệm vụ 250 mL, danh mục chỉ có bình định mức 100 mL | Đổi nhiệm vụ thành 100 mL, tính lại khối lượng cần cân và đáp án |
| M13 | Tiêu bản phân bào | Thiếu tiêu bản châu chấu đực | **Làm ở đợt 2**: thêm tiêu bản, hình các kì giảm phân |
| M14 | Bể thủy sinh; máy đo huyết áp | Chưa có pH, CO₂; chưa đo nhịp thở | **Làm ở đợt 2**: thêm mô hình pH, CO₂ và nhịp thở |

Những chỗ này đổi số liệu nên phải sửa kèm kiểm thử của môn, và không làm hỏng bài đã lưu.

## 7. Thí nghiệm STEM (đã chốt, theo Thí nghiệm ảo)

![Danh mục STEM](ban-chot/anh/11-stem-danh-muc.webp)
![Bài STEM](ban-chot/anh/12-stem.webp)

Dùng chung bàn, kho, thẻ 3D với Thí nghiệm ảo; không khóa lắp ráp. 52 bài (THCS 24, THPT 28), 66 thiết bị, 4 nhóm bàn, 3 dự án mẫu.

> **Từ phiên bản 140 (duyệt 27/12/2026):** An Yênnn quyết định bỏ Danh mục thiết bị TT86 và Dự án mẫu, nút Tự thiết kế đổi thành **Tự lắp thí nghiệm**, kho xếp theo công dụng; xem `docs/stem/KE-HOACH.md`. Các chỗ nói về hai mục này bên dưới chỉ để tra cứu.

### 7.1. Màn hình đầu

Thanh tiêu đề có hàng thẻ ba mục: **Xưởng thiết kế** · **Danh mục thiết bị TT86** · **Dự án mẫu**, bên phải là nút **Tự thiết kế**.

| Mục | Thiết kế |
|---|---|
| Xưởng thiết kế | Thanh lọc: Tìm đề tài, **Cấp học** (THCS, THPT), **Nhóm hoạt động** (4 nhóm bàn), **Loại bài** (Sản phẩm, Đo đạc, Nguyên lí). Lưới 52 thẻ TP9, khung vàng ghi Mục tiêu, tag loại bài và cấp học |
| Danh mục TT86 | Thanh lọc: Tìm thiết bị, Cấp, Nhóm. Mỗi thiết bị một thẻ: STT, tên, chức năng giáo dục, tính năng kĩ thuật thu gọn, thiết bị mô phỏng tương ứng, nút mở bàn. Giữ nút Sao chép bảng và nguyên văn Thông tư |
| Dự án mẫu | Ba thẻ dự án. Mở ra là trang KHBD theo CV 5512, có nút Thoát; giữ phần đầu tự nhập, bước làm, mô phỏng, bảng số liệu, đồ thị, nút Tải KHBD (Word) |

Ở Xưởng thiết kế, cấp học chọn trong thanh lọc; hai mục còn lại giữ nút THCS / THPT trên thanh tiêu đề. Khóa nhớ `stem.lv` giữ nguyên. Danh mục TT86 và Dự án mẫu trên bản chốt mới đổi màu, khung; thiết kế chi tiết theo bảng trên làm ở đợt 3.

### 7.2. Trong bài

- Thanh 4 bước: Chọn đề tài → Thiết kế → Chế tạo và chạy thử → Đánh giá, cải tiến.
- Cột trái chỉ có **Thiết bị**, không hiện mục Hóa chất vì STEM không có hóa chất nào.
- Quy trình, Kết thúc và xem đáp án hiện chỉ có ở Thí nghiệm ảo (mã đang loại STEM ra). Đợt này **không thêm** cho STEM vì đó là tính năng mới, cần nội dung riêng cho 52 bài.
- Thanh tiêu đề có “Tự thiết kế” và Thoát. Mở bài là thêm, xóa, nối thiết bị được ngay, không có nút “Lắp thêm thiết bị”. Lưu, Chụp vào NoteMath ở thanh trên bàn; không có nút “Xóa bàn” (Q24).
- Muốn về bài gốc: Thoát rồi mở lại bài từ danh mục. Bấm “Tự thiết kế” thì được bàn trống.
- Cột phải: thông số thiết bị, Thu nhận dữ liệu (Bắt đầu ghi, Dừng, Tốc độ), số liệu, **Đạt / Chưa đạt**, **Yêu cầu nâng cao (THPT)**.
- Dải liên kết “Nguyên lí → Mô phỏng”, “Đo thử → Thí nghiệm ảo”, “Khảo sát trong ToánPad”: nút TP8 loại `.go`, đặt đầu cột phải.
- Nút Bản vẽ kĩ thuật ở khung thông số, hộp bản vẽ theo TP14 (7 sản phẩm).
- Bài mẫu cố ý “Chưa đạt” để học sinh cải tiến: **giữ nguyên**, học sinh cải tiến bằng cách chỉnh thông số hoặc thêm thiết bị.

### 7.3. Không khóa lắp ráp

An Yênnn quyết định 25/12/2026, thay câu trả lời số 4 ngày 24/12. Kiểm thử phải chắc rằng sau khi thêm, xóa thiết bị, mở lại bài từ danh mục vẫn ra đúng bài gốc.

### 7.4. Tự lắp

Chọn **Cấp** rồi **Nhóm** trên thanh, thay cho Môn và Chủ đề. Kho lọc theo cấp như hiện nay.

### 7.5. Thẻ thiết bị

66 thiết bị đều có mô tả, 42 có dòng thông số; 24 thiết bị còn lại lấy thông số từ khoảng chỉnh trong mô phỏng. Cần soạn thêm 66 câu “Mục đích”, ưu tiên lấy từ cột chức năng giáo dục của Thông tư 86/2026, An Yênnn duyệt.

### 7.6. Tag

Tag màu theo môn lấy từ dòng chương trình của bài (KHTN, Vật lí, Công nghệ, Tin học…). Loại bài dùng tag nền xám `--panel` để không lẫn với màu môn.

## 8. Bảy phân hệ còn lại (đã chốt 25/12/2026)

Mã khung ở `ban-chot/gdm/`: chuyển chỗ các nút, ô có sẵn và **giữ nguyên id**, nên thao tác bên trong không đổi. Quy tắc chung: đầu phân hệ một hàng, bỏ lời giới thiệu dài; việc chính nằm gọn trong màn hình 1366 × 768; danh mục chỉ hiện trước khi vào bài.

### 8.1. NoteMath

![NoteMath](ban-chot/anh/14-notemath.webp)

| Vùng / tính năng | Thiết kế đã chốt |
|---|---|
| Thanh tiêu đề | TP1; dòng phụ là tên sổ và Trang i / n; giữa là bốn thẻ; bên phải Thư viện sổ, Lưu, ToánPad, Máy tính |
| Thẻ **Viết** | Bút, Dạ quang, Nét đứt, Nháp, Laser, Tẩy, Chữ, Đường kẻ, Tô màu, Thước |
| Thẻ **Chèn** | Chữ, Bảng, Đường kẻ, Sơ đồ tư duy, Công thức, Ảnh, Sticker, Thước |
| Thẻ **Trang và sổ** | Sổ mới, Trang, Thêm trang, Chọn giấy, Sổ mẫu, Nền trang, Cài đặt; công cụ chưa xếp thẻ nào thì tự vào đây để không mất nút |
| Thẻ **Tệp** | Mở, Lưu tệp, Nhập PDF, Xuất PNG, PDF, Quay bài giảng |
| Nút luôn có | Chọn, Chèn chỗ, Hoàn tác, Làm lại ở thẻ Viết và Chèn; thu phóng, Vừa khổ ở thẻ Viết, Trang và sổ; Kéo trang ở thẻ Viết |
| Nút công cụ | Biểu tượng cùng một kiểu nét, tên ngắn bên dưới; công cụ đang dùng là viên xanh |
| Bút đã lưu | Hình cây bút thật (bi, dạ, máy, chì, lông), mũi đúng màu, có nét viết mẫu. Màu và cỡ nét giữ màu thật |
| Con trỏ trên giấy | Hình công cụ đang dùng, mũi đúng điểm viết, theo màu đang chọn; bút cảm ứng, ngón tay thì hình đi theo điểm chạm (`core/pointer.js`) |
| Kiểu chữ | Viết tay (Playpen Sans, mặc định), Vở tập viết (Playwrite VN), Chữ in (IBM Plex Sans). Vật cũ chưa ghi kiểu chữ giữ phông cũ (`core/fonts.js`) |
| Tạo sổ mới | Chọn mẫu: Giấy trắng, Ô vuông, Ô li, Kẻ ngang, Hệ trục tọa độ, Chia hai cột; lần sau chọn sẵn mẫu vừa dùng |
| Sơ đồ tư duy | Thanh định dạng cạnh nhánh vẽ lại theo TP8, TP14; điện thoại vuốt ngang; màu nhánh là nội dung nên giữ |
| Khung ToánPad / Máy tính bên cạnh | Một màu xanh chung, cao bằng trang giấy, nút Đóng đỏ |
| Trang, Sheet, tab, bảng bên, hộp thoại | TP12, TP14; nút xóa màu đỏ |
| Điện thoại | Đầu trang một hàng; Thư viện sổ, Lưu, ToánPad, Máy tính nằm trong nút “⋯” |
| Vùng giấy, laser, quay bài giảng, thước, compa | Giấy và nét vẽ không đổi, chỉ đổi vỏ nút |

Ba phông của sổ (Playpen Sans, Playwrite VN, IBM Plex Sans) lưu cùng trang ở `plat/modules/notemath/phong-so/` từ đợt 6, nên chữ trong sổ không đổi dáng giữa các máy và không cần mạng.

### 8.2. Soạn đề

![Soạn đề](ban-chot/anh/15-soan-de.webp)

| Vùng / tính năng | Thiết kế đã chốt |
|---|---|
| Thanh tiêu đề | TP1: tên đề sửa tại chỗ, dòng phụ là trạng thái lưu; bên phải Kiểm tra đề, Tải PDF, Tải Word |
| Thanh công cụ | Một hàng: danh sách **Tệp đề** (Đề mới, Đề của tôi, Mở tệp, Lưu tệp) · Hoàn tác, Làm lại · B I U · căn lề · Chèn bảng · cỡ chữ · cách đánh số · Công thức · Bảng ⇄ Đề |
| **Cấu trúc đề** (cột trái, mới) | Các phần và câu; chấm màu báo câu đã có hay chưa có đáp án; “n / m câu có đáp án”; bấm một câu thì cuộn tới và nháy câu đó. Câu tự luận không có chấm |
| Trang đề | **Không đổi**: giấy trắng, Times New Roman, viền bảng đen, cả ở giao diện tối |
| Chọn đáp án, thanh của câu, `.de-tbar`, `.de-figbar`, sửa công thức, bảng kí hiệu, lưới chọn bảng | Đổi vỏ theo TP5, TP8, TP14; giữ vị trí cạnh nội dung |
| Đề của tôi, Kiểm tra đề, hộp Tải PDF, Tải Word | TP14; lỗi theo màu cảnh báo |
| Bảng ⇄ Đề | Hai khung `--surface`, thanh kéo giữa; ≤ 900 px là hai thẻ TP12 |

Ràng buộc: tệp PDF và Word xuất ra phải giống bản trước khi đổi giao diện.

### 8.3. Mô phỏng (132 bài khi tách theo lớp, 91 mục khi chưa tách)

![Danh mục Mô phỏng](ban-chot/anh/09-mo-phong-danh-muc.webp)
![Trong một mục](ban-chot/anh/10-mo-phong.webp)

| Vùng / tính năng | Thiết kế đã chốt |
|---|---|
| Màn hình đầu | Thanh lọc Tìm mô phỏng, Môn (Khoa học tự nhiên, Vật lí, Hóa học, Sinh học, Toán), Lớp, Chủ đề; 132 thẻ TP9 có hình, xếp theo chủ đề, nhãn “Mở rộng”; nhóm “Mô phỏng đã lưu trên máy này” ở đầu. Chọn môn KHTN hoặc Lớp 6 – 9 đều được |
| Trong mục | Không còn cột danh mục; nút Thoát đỏ về danh mục |
| Quan sát – Giải thích – Vận dụng | Ở giữa thanh tiêu đề, có số bước, bấm chuyển được |
| Lưu cấu hình, Chụp vào NoteMath, Mở trong Cấu trúc phân tử | Bên phải thanh tiêu đề |
| Khám phá tự do / Dự đoán trước, mức lớp, Hiển thị (hiện tượng, vi mô, kí hiệu, đồ thị) | Một hàng TP5 |
| Câu hỏi hiện tượng và YCCĐ | Chung một khung vàng |
| Sân khấu | Hình vẽ mới (mục 3.4); tự chỉnh chiều cao để nút Chạy luôn thấy được |
| Chạy, Bước, Đặt lại, tốc độ, giai đoạn, tem thời gian | Một thanh liền dưới sân khấu |
| Bảng điều khiển | Cột phải, TP4, TP5, TP6; giữ dòng min · mặc định · max |
| Số đo, đồ thị, ghi, quét, bảng, sao chép; thẻ mô hình, giải thích, giả thiết | TP15, TP16, nằm dưới sân khấu; đồ thị giữ `drawChart` |
| Xem đồ thị (Xem hình 3D ở mục Lăng trụ – chóp, Trụ – nón – cầu), Xử lí số liệu | TP8, cạnh nút Sao chép bảng; giữ cờ `PHS_FLAGS` |

**Hai lỗi có sẵn trên hệ thống đang chạy, đã sửa ở bản chốt, phải đưa vào bản chính thức:**

1. `ly.nhiet.chuyen-the` (Sự chuyển thể): hình dùng sai tỉ lệ phần chất đã chuyển thể, nên đá đang tan mà nước đã đầy cốc, khi sôi cốc trống ngay.
2. `ly.truong.electron-tu-truong` (êlectron trong từ trường): êlectron quay ngược chiều so với hướng của từ trường B.

Mỗi lỗi thêm một mục kiểm thử. Còn sót khi giao diện là tiếng Anh: “Wđ”, “mg/phút”.

### 8.4. Cấu trúc phân tử (53 phân tử, 9 mẫu tinh thể – phức chất)

![Cấu trúc phân tử](ban-chot/anh/13-phan-tu.webp)

| Vùng / tính năng | Thiết kế đã chốt |
|---|---|
| Thanh tiêu đề | Ba chế độ Xem · Dựng · Tinh thể – phức chất ở giữa (VSEPR gộp vào Xem, An Yênnn duyệt 27/12/2026); dòng phụ là tên phân tử; bên phải Tải PNG, Lưu tệp, Mở tệp, Chụp vào NoteMath |
| Cột trái | Danh sách chọn Chủ đề, ô tìm, danh sách có hình nhỏ, tên, công thức |
| Giữa | Kiểu mô hình và nhãn ở trên khung 3D; cặp electron, cis / trans, Tự xoay, Đặt lại góc nhìn, Bỏ chọn ở dưới |
| Cột phải | Công cụ của chế độ đang mở (Dựng, Tinh thể), rồi thông tin, số đo, YCCĐ. Khung 3D không còn bị đẩy xuống |
| Hình phân tử | Cầu nhựa bóng, thanh kim loại, bóng đổ; liên kết đôi, ba tách từng thanh; kiểu Đặc cắt nhau đúng đường giao |
| Cặp electron không liên kết | Thùy tím trong suốt có hai electron, đúng thứ tự trước – sau |
| Xem | Nút Hình học (mặc định: bấm nguyên tử, liên kết xem thông tin) hoặc Đo (chọn 2 – 4 nguyên tử); σ là thanh xanh liền, π là thanh cam ngắt đoạn |
| Dựng | Khung riêng: lần đầu và sau Phân tử mới thì trống; danh sách phân tử ẩn, nút “Thêm từ danh sách” mở ra ở cột trái, thêm khi khung đã có cấu trúc thì đặt cạnh. Nút Đóng màu đỏ |
| Tinh thể, phức chất | Khung ô mạng kim loại, ion ở xa nhạt dần, liên kết cho – nhận ngắt đoạn |
| Màu nguyên tố | Cùng tông với Mô phỏng: C xám đen, O đỏ, N xanh dương, Cl xanh lá |

Câu YCCĐ viết đúng chỉ số: CO2 → CO₂, BF3 → BF₃, sp2 → sp² và các chỗ tương tự; chỉ đổi cách viết, giữ nguyên văn chương trình (quyết định 25/12).

### 8.5. ToánPad

![ToánPad](ban-chot/anh/16-toanpad.webp)

ToánPad chạy trong khung riêng nên cần bộ token riêng, lấy chung một nguồn (mục 9.2).

| Vùng / tính năng | Thiết kế đã chốt |
|---|---|
| Thanh tiêu đề | 8 thẻ ở giữa, “Gửi sang NoteMath” bên phải; bỏ nút Thực hiện trùng |
| Mở trang | Hiện ngay giao diện mới, không nháy giao diện cũ |
| Cột trái | Khung `--surface`; ô lệnh giữ JetBrains Mono |
| Thanh công cụ của Hình học, Hình không gian | Một hàng; điện thoại vuốt ngang. Hoàn tác, thu phóng, góc nhìn nằm ở góc hình |
| Nút “Chọn” | Đổi tên **“Chọn, xoay”**, có lời giải thích khi rê chuột |
| Tên điểm, tọa độ | Tự tìm chỗ trống để ít đè nhau. Đồ thị nhiều điểm sát nhau trên điện thoại vẫn có thể chạm |
| Khối | Vẽ to vừa khung |
| **Hiển thị** | Thêm Khối tô bóng (mặc định tắt) và Hình khai triển (Q22) |
| Hình khai triển | Bật thì nằm cạnh hình khối; mỗi mặt một màu, có tên mặt, độ dài cạnh; nét liền là đường cắt, nét đứt là nếp gấp |
| Tài chính | Kết quả, biểu đồ, bảng ở cột phải |
| Lời nhắc cuối trang | Câu ngắn nhắc kiểm tra lại kết quả quan trọng, thay dòng “Bản thử nghiệm…” |
| Danh sách chọn, ô đánh dấu, hộp thoại, bảng số liệu | TP4 – TP7, TP14, TP16; nút Tính là nút chính |

**Dấu phẩy thập phân (thẻ Tính toán):** `2,5` là số thập phân khi đứng ngoài ngoặc, khi trong ngoặc có dùng `;`, hoặc trong hàm chỉ có một đối số. Ví dụ `max(1,5; 2)`. Cách gõ cũ `[1,2,3]`, `max(1,5)` vẫn hiểu dấu phẩy là dấu ngăn cách và trang nhắc dùng `;`. 187 lệnh ví dụ cho kết quả như trước.

**Hình đưa vào Soạn đề** luôn là kiểu SGK, kể cả khi đang bật Khối tô bóng. 78 mốc hình ở `tests/fixtures/ve3d-svg` phải ghi lại một lần vì cỡ khối và chỗ đặt tên điểm đổi; phải xem từng hình trước khi ghi, nét liền – nét đứt không được đổi.

Sửa kèm: ToánPad chưa tải phông STIX Two Math.

### 8.6. Video, bài mẫu

![Video](ban-chot/anh/17-video.webp)

- Màn hình đầu: 3 thẻ Bài giảng hình động có hình và nút phát, dưới là Thư viện video có danh sách chọn môn.
- Mở bài giảng: khung hình lớn bên trái; bước, lời giảng, thanh tiến trình, nút điều khiển bên phải; nút Thoát đỏ.
- Hiện sẵn cảnh đầu tiên, không để khung trống tới khi bấm Phát.
- Thêm, sửa, xóa video: biểu mẫu trong hộp TP14; giữ kiểm tra loại tệp, 20 MB, câu báo lỗi; nút xóa màu đỏ.
- Lưu ý: bản web chỉ cho xem, giáo viên quản lí video ở nơi khác; phần thêm, sửa vẫn ẩn như hiện nay.

### 8.7. Giả lập máy tính

![Giả lập máy tính](ban-chot/anh/18-may-tinh.webp)

- Máy tính thấy trọn trong màn hình; cột phải có ô Model, Cách sửa lỗi thao tác, Gửi sang ToánPad và **Cách dùng nhanh** ba bước.
- Bên trong máy không đổi. Bản xem trước chỉ kèm fx-580VN X cho nhẹ; hệ thống thật **giữ đủ hai mẫu máy**, fx-880BTG PLUS không bị bỏ.
- Khung hướng dẫn sửa lỗi, nhiệm vụ máy tính: TP14, thanh bước TP10; phím tô sáng do bản giả lập BITEX vẽ, giữ nguyên.
- Dải nhiệm vụ trên màn hẹp và nút “← Quay lại”: giữ, vì đây là quay về phân hệ khác, không phải Thoát.

## 9. Kiến trúc mã

### 9.1. Tệp và module

Bản mẫu viết theo cách chồng lên giao diện cũ (`gdc`, `gdm`) để An Yênnn duyệt nhanh. Bảng dưới là cách chia khi viết chính thức; hình vẽ (`ve3.js`, `ve_*.js`, `thiet_bi_3.js`), NoteMath, ToánPad thì đưa thẳng từ bản vá.

| Tệp | Nội dung |
|---|---|
| `modules/giao_dien/` (mới, `order` 12, cần `core`) | `token.css` (một nguồn cho màu, chữ), `view.html` (CSS TP1 – TP18), `dieu_khien.js` (`GX`), `the.js` (`THE`: thanh lọc, lưới thẻ, danh sách nổi), `truot.js` (hiệu ứng trượt), `en.js` |
| `modules/trangchu/` (mới, `order` 98, chỉ cần `core`) | `trangchu.js`, `view.html`, `en.js`, hình ở mục `kem`. Bản mẫu đang cần `gdc` và ba phân hệ để đếm số bài; bản thật phải kiểm tra trước khi đọc |
| `modules/labcore/kho.js` | `KHO`: khóa lắp ráp (chỉ Thí nghiệm ảo bật), thẻ 3D, mặt sau, đầu khung thông số – dùng cho cả hai phân hệ thí nghiệm |
| `modules/labcore/danh_muc.js` | Ba màn hình Danh mục / Bài / Tự lắp, nhận cấu hình bộ lọc và dữ liệu của từng phân hệ |
| `modules/thinghiem/`, `modules/stem/` | Cấu hình bộ lọc riêng. Thí nghiệm ảo có môn KHTN (lớp 6 – 9) cùng Vật lí, Hóa học, Sinh học (lớp 10 – 12) |
| `modules/ly|hoa|sinh|stem/muc_dich.js` | Mục đích thiết bị đặt trong module của môn |
| `modules/mophonghientuong/danh_muc.js` | Danh mục Mô phỏng dùng `THE` |
| `labcore/lab_shell.js`, `lab_view.js`, `steps.js` | Sửa theo bản vá trong `ban-chot/va/` |

`giao_dien` lỗi thì trang phải vẫn dùng được: ô gốc `<select>`, thanh trượt còn nguyên, danh mục lùi về danh sách chữ.

### 9.2. Token chung cho trang chính và ToánPad

`build.py` chèn cùng một `token.css` vào `index.html` và `toanpad.html`. **Phải sửa cả `build.ps1`**. Nhờ vậy hai bên không còn lệch màu như trước.

### 9.3. Cờ và chuyển tiếp

- Cờ `PHS_FLAGS.giao_dien_moi`, mặc định tắt; bật thì `<html>` có lớp `gdm`. Trang gửi trạng thái cho ToánPad cùng tin nhắn giao diện sáng / tối.
- Trong lúc làm, CSS mới nằm dưới `.gdm`, CSS cũ giữ nguyên để so sánh và quay lại.
- Khi cờ đã bật ổn định qua 2 lần phát hành: gỡ cờ, gỡ các khối CSS “Phiên bản 58 … 102” trong `shell.html`, `trang.html`, `notemath/view.html`, và gỡ `--mod`, `--mc`.
- Không dùng thêm `!important` để đè; cần thì tăng thứ tự nạp.

### 9.4. Ảnh thẻ bài

- Thẻ có ảnh: Thí nghiệm ảo 131, STEM 52, Mô phỏng 91. Bản chốt đã có đủ ảnh cả ba phân hệ: `gdc/du_lieu.js` khoảng 1,1 MB, `gdm/anh_dm.js` khoảng 1,6 MB.
- Viết `tools/gen_the_bai.js`: mở từng bài, chụp, xuất **mỗi phân hệ một tệp dữ liệu**, nạp khi mở danh mục lần đầu (mục `kem`). Không để mỗi ảnh một tệp vì trang đang có 314 tệp kèm, một lần cập nhật gửi được tối đa 256.
- Chữ trên thẻ (tên, YCCĐ, lớp) đọc thẳng từ `yc.js`, danh mục; không chép tay để khỏi lệch khi sửa YCCĐ.
- Thêm bài mới mà chưa có ảnh: hiện hình mặc định; kiểm thử báo thiếu.

### 9.5. Dữ liệu người dùng

Không đổi khóa nào đang có. Khóa mới: `gd.loc.<phân hệ>` (bộ lọc gần nhất), thẻ công cụ và mẫu giấy gần nhất của NoteMath. Đối tượng chữ của NoteMath có thêm trường `font`; sổ mới mở bằng bản cũ vẫn đọc được chữ, chỉ mất kiểu chữ – phải kiểm thử cả hai chiều. `bench.left` trả về đúng giá trị cũ. Màu `--mod` không nằm trong dữ liệu lưu nên không cần chuyển đổi.

## 10. Các đợt làm

Mỗi đợt có bản xem trước để An Yênnn duyệt rồi mới sang đợt sau. Bản chính thức chỉ bật giao diện mới **một lần** khi đủ mọi phân hệ, để người dùng không gặp hai giao diện lẫn nhau.

| Đợt | Nội dung | Phụ thuộc | Duyệt gì |
|---|---|---|---|
| 0 | Duyệt nội dung Trang chủ, 163 thiết bị; chốt giao diện, hình vẽ trên bản xem trước | — | **Xong 25/12/2026** |
| 1 | Module `giao_dien`, token chung, cờ, khung trang, Cài đặt, Góp ý, Hướng dẫn; build.py và build.ps1; **Trang chủ** (mục 5b) | 0 | Thanh phân hệ, hộp thoại, Trang chủ so với bản chốt |
| 2 | Thí nghiệm ảo: chuyển bản chốt thành mã chính thức, bộ vẽ `V3` và hình ba môn (3.4), phần còn thiếu 6.4, nội dung thiết bị và M1 – M14 (6.5) | 1 | So với bản chốt; số liệu của M8, M10, M13, M14 |
| 3 | Thí nghiệm STEM, hình STEM | 2 | Ba mục màn hình đầu, bài mẫu, Tự thiết kế |
| 4 | Mô phỏng, Cấu trúc phân tử, hình vẽ của cả hai, hai lỗi ở 8.3 | 2 (cần bộ vẽ `V3`) | Danh mục 91 thẻ, cột công cụ Dựng |
| 5 | ToánPad, Giả lập máy tính, khung bên cạnh | 1 | 8 thẻ, khung hẹp |
| 6 | NoteMath, Soạn đề, Video | 1, 5 | Thanh công cụ, giấy và tệp xuất không đổi |
| 7 | Rà tiếng Anh, tối, điện thoại, tốc độ; cập nhật `HE-THONG-THIET-KE.md`, ảnh Hướng dẫn sử dụng; bật cờ, phát hành | 2 – 6 | Toàn hệ thống |

Đợt 3, 4, 5 có thể đổi thứ tự, sau đợt 2. Hai lỗi ở 8.3 có thể sửa sớm trên hệ thống đang chạy nếu An Yênnn muốn, không cần chờ giao diện mới.

## 11. Kiểm thử và nghiệm thu

### 11.1. Điều kiện nghiệm thu chung

1. Mọi tính năng liệt kê ở mục 5 – 8 còn dùng được; không nút nào mất.
2. 390, 820, 1000, 1366 × 768, 1920 px: không cuộn ngang; nút Thoát cách mép phải 13 px; bài thí nghiệm ở 1366 × 768 thấy được bàn và thông số mà không cuộn trang.
3. Tương phản chữ ≥ 4,5 : 1 ở cả sáng và tối, đo bằng mã trên màu thật.
4. Dùng được bằng bàn phím: đi qua ô chọn, thẻ, hộp thoại; con trỏ luôn nhìn thấy.
5. Tiếng Anh: chạy `t_en_quet.js`, số chữ tiếng Việt còn sót không tăng so với hiện tại (6 chữ cố ý).
6. Sổ lỗi `PHS` trống khi mở mọi bài, mọi mục, mọi thẻ.
7. Tốc độ: khung hình bàn 25 thiết bị dưới 16 ms như cũ; danh mục 131 thẻ mở dưới 1 giây; đo thêm khi giảm tốc CPU 4 lần.
8. Tắt cờ: giao diện cũ không đổi (so ảnh chụp trước và sau).
9. Dữ liệu lưu ở bản 127 mở lại đúng.

### 11.2. Kiểm thử mới

| Tệp | Kiểm |
|---|---|
| `t_giaodien.js` | Token, TP1 – TP18 đủ trạng thái, bàn phím, tương phản, lùi khi không có kính |
| `t_trangchu.js` | Mục 5b.7, chuyển từ `kiem_thu_trang_chu.js`, `kiem_thu_chan_trang.js`, `kiem_thu_hieu_ung_chu.js` |
| `t_thietbi.js` | Mặt sau thẻ khớp `duyet-thiet-bi.json`; không còn thuật ngữ cũ |
| `t_danhmuc.js` | Lọc, tìm, số lượng, thẻ đủ ảnh và YCCĐ cho Thí nghiệm ảo, STEM, Mô phỏng |
| `t_tulap.js` | 40 mục thao tác chuột của bản chốt, chạy cho cả STEM |
| `t_khoa.js` | 131 bài Thí nghiệm ảo ở trạng thái khóa: chạy được, không thêm / xóa / nối được. 52 bài STEM: thêm được, mở lại ra bài gốc. Hai phân hệ không có nút “Xóa bàn” |
| `t_nghiemthu.js` | Điều kiện 2 – 6 của mục 11.1 trên mọi phân hệ; máy cuộn chậm |
| `t_dulieu.js` | Dữ liệu lưu ở bản cũ mở ở giao diện mới và ngược lại |
| `t_xuat_khongdoi.js` | PDF, Word, PNG, SVG, KHBD trước và sau đổi giao diện giống nhau |

### 11.3. Kết quả trên bản xem trước (25/12/2026)

| Đã kiểm | Kết quả |
|---|---|
| Dựng lại từ mã đã lưu | Trang chủ 57/57, bốn phân hệ 35/35, không lỗi trang |
| Mở đủ bài | 131 bài Thí nghiệm ảo, 52 bài STEM, 91 mô phỏng đều mở được |
| Số liệu Mô phỏng | 153/155; hai mục không đạt vì dò màu nền tối kiểu cũ |
| Cấu trúc phân tử | 108/113; bốn mục dò màu, nền cũ; một mục tốc độ 18 ms khi máy đang chạy nhiều việc, chạy riêng 2 – 4 ms |
| ToánPad | Oxyz 59/59, 3D 44/44, mặt cong 74/74, bố cục 47/47; nét khuất 42/44, hai mục so mốc hình cũ |
| NoteMath | 56/56 hàm thuần; các bộ chạy trên trình duyệt chỉ còn lỗi có từ trước |

**Chưa kiểm lúc đó:** iPad, bảng tương tác, Safari; toàn bộ giao diện tiếng Anh của phần mới; giao diện tối của mọi bài Thí nghiệm ảo; `build.ps1`.

**Kết quả nghiệm thu đợt 7 (26/12/2026), theo số của mục 11.1**

| Điều kiện | Kết quả | Kiểm bằng |
|---|---|---|
| 1. Đủ tính năng | Đạt. Các bộ kiểm thử cũ chạy được cả khi bật giao diện mới | `node -r ./tests/_moi.js tests/t_….js` |
| 2. Bố cục năm cỡ màn hình | Đạt | `t_nghiemthu.js`, mục `bo-cuc` và từng phân hệ |
| 3. Tương phản | Đạt ở sáng và tối, đo trên điểm ảnh của màn hình | `t_nghiemthu.js` |
| 4. Bàn phím | Đạt, luôn thấy con trỏ | `t_nghiemthu.js` |
| 5. Tiếng Anh | Đạt, kể cả chữ vẽ trên hình của mọi bài | `t_nghiemthu.js`, `t_en_quet.js` |
| 6. Sổ lỗi | Trống | `t_nghiemthu.js` |
| 7. Tốc độ | 131 bài dưới 10 ms, 91 mô phỏng dưới 12 ms một khung; mở phân hệ dưới 0,2 giây. Khi giảm tốc CPU 4 lần: mở dưới 0,7 giây; 19 mô phỏng và 2 bài vượt 33 ms một khung | đo riêng khi máy rảnh |
| 8. Tắt công tắc | Ảnh chụp như bản đang chạy, trừ các thay đổi đã duyệt (chỉ số hóa học, câu báo lưu của Soạn đề) | so ảnh 9 phân hệ, sáng và tối |
| 9. Dữ liệu cũ | Đạt, mở được theo cả hai chiều | `t_dulieu.js` |

**Chưa kiểm được:** Safari, iPad, bảng tương tác, máy chiếu (mục 11.5); tệp Word mở bằng LibreOffice vì máy dựng thiếu gói công thức.

### 11.4. Kiểm thử cũ phải sửa

Khoảng 27 bộ bấm vào `#bdSubj` để đổi môn, 11 bộ dùng `#bdLib`, 8 bộ dùng `#bdBench`; các bộ của STEM, Mô phỏng, Cấu trúc phân tử, ToánPad, Soạn đề đọc hàng thẻ và ô chọn. Cách làm: giữ các phần tử này trong trang (ẩn) và thêm hàm mở bài dùng chung cho kiểm thử, chỉ sửa kiểm thử nào **thật sự** kiểm cách bố trí cũ. Không nới điều kiện, không xóa mục. Sửa `core`, `labcore`, `shell.html` nên phải chạy toàn bộ kiểm thử (loại T).

### 11.5. Cần An Yênnn thử trên máy thật

iPad Safari (kính, bút cảm ứng, hình công cụ đi theo mũi bút, kéo thiết bị), bảng tương tác, máy chiếu ở lớp, máy tính cấu hình thấp. Môi trường làm việc hiện chỉ có Chromium.

## 12. Câu trả lời và việc chờ quyết định

### 12.1. An Yênnn đã trả lời

| # | Câu hỏi | Trả lời |
|---|---|---|
| 1 | Màu tag Toán, KHTN, Công nghệ, Tin học | Theo bảng 3.1: hồng đậm, xanh ngọc, nâu, xám đá |
| 2 | Mô phỏng bỏ danh sách khi đã mở một mục | Bỏ, danh sách chỉ ở màn hình đầu |
| 3 | Cấu trúc phân tử giữ cột thư viện | Giữ |
| 4 | STEM khóa lắp ráp ở bài mẫu | ~~Khóa cả 52 bài, có nút “Lắp thêm thiết bị”~~ Đổi ngày 25/12: không khóa, xem 12.2 |
| 5 | Mục Hóa chất ở STEM | **Ẩn hẳn** ở STEM. Thí nghiệm ảo vẫn hiện và báo “Không có hóa chất” |
| 6 | Cách bật giao diện mới | Một lần, khi đã duyệt đủ mọi phân hệ |
| 7 | Duyệt câu “Mục đích” của thiết bị | Đã duyệt qua bảng Excel 25/12/2026, mục 6.5 |
| 8 | Chữ viết hoa | Chỉ tên màn hình viết hoa; tên bài giữ chữ thường. Tên màn hình dùng phông **Archivo**, chọn sau khi so 6 mẫu |

Trang chủ (25/12/2026): An Yênnn chốt giao diện sau khi duyệt bảng nội dung, xem mục 5b. Soạn đề nằm trong nhóm Giảng dạy vì câu mô tả nhóm đã duyệt có “xây dựng đề kiểm tra”.

25/12/2026: An Yênnn duyệt lần lượt hình vẽ ba môn, hình STEM, 91 mô phỏng, hình phân tử, NoteMath và ToánPad, rồi chốt giao diện Trang chủ và các phân hệ.

### 12.2. Quyết định bổ sung (25/12/2026)

| Câu hỏi | Trả lời |
|---|---|
| Bài STEM dựng sẵn có khóa lắp ráp không? | Không khóa, giữ như bản xem trước; **bỏ nút “Xóa bàn”** ở cả Thí nghiệm ảo và STEM |
| Đổi CO2, BF3, sp2 trong YCCĐ thành CO₂, BF₃, sp²? | Đổi |
| M1 – M4, M6 – M14 | Ghi ở mục 6.5. Khác đề xuất ban đầu: M4 giới hạn 1000 Hz; M13, M14 làm ngay ở đợt 2 |

Nút “Cài ngay”, “⋯” che chữ trên thân máy fx-580VN X là nút của bản BITEX, cần BITEX sửa.

## 13. Rủi ro

| Rủi ro | Mức | Cách xử lí |
|---|---|---|
| Kính làm chậm máy yếu, màn chiếu cũ | Trung bình | Tối đa 3 lớp kính; đo ở CPU chậm 4 lần; không đạt thì tự đổi sang nền đặc. Đã làm ở đợt 7: lớp `gdm-nhe` khi cuộn chậm hơn 38 ms một khung |
| CSS cũ nhiều lớp đè nhau (phiên bản 58 đến 102) | Cao | Làm sau cờ, gỡ CSS cũ một lần ở cuối, so ảnh từng màn hình |
| Bàn dùng chung làm STEM và Thí nghiệm ảo ảnh hưởng nhau | Cao | Làm đợt 2 xong mới đợt 3; kiểm thử chuyển qua lại hai phân hệ |
| ToánPad lệch màu với trang chính | Trung bình | Một nguồn token do bộ dựng chèn |
| Hình thẻ Trang chủ lỗi thời khi phân hệ đổi hình vẽ | Thấp | Chụp lại bằng `trangchu/tao-hinh/` ở đợt 7 |
| Dấu phẩy thập phân làm hiểu sai lệnh cũ | Trung bình | Chạy lại 187 lệnh ví dụ, có lời nhắc khi mơ hồ |
| Phông viết tay không tải được làm chữ trong sổ đổi dáng | Trung bình | Lưu phông cùng trang ở đợt 6 |
| `plat/` thay đổi trước khi làm nên bản vá không khớp | Trung bình | Bản vá tính trên commit `945e973`; làm từng đợt thì tách phần tương ứng và kiểm thử ngay |
| Đổi thuật ngữ làm lệch tên bài, tên hóa chất đã lưu | Cao | Chỉ đổi chữ hiển thị, giữ mã và bí danh tên cũ; kiểm thử mở bài đã lưu |
| Trang mặc định đổi từ NoteMath sang Trang chủ | Thấp | Đường dẫn `#notemath` giữ nguyên; sửa kiểm thử đang dựa vào trang mặc định |
| Kiểm thử cũ hỏng hàng loạt | Cao | Giữ phần tử cũ, hàm mở bài dùng chung (11.3) |
| Ảnh thẻ làm trang nặng | Trung bình | Nạp khi mở danh mục, mỗi phân hệ một tệp |
| Hai bộ dựng khác kết quả (`build.ps1` chưa từng chạy thử) | Trung bình | Sửa cùng lúc; cần một máy có PowerShell để so |
| Người dùng quen giao diện cũ | Thấp | Hướng dẫn lần đầu hiện lại một lần cho phân hệ đổi bố cục |

## 14. Không làm trong spec này

Mô hình 3D thật xoay 360° cho từng thiết bị; thêm bài, thiết bị, phân tử mới ngoài các mục đã duyệt ở 6.5; đổi nội dung chương trình; đổi giao diện bên trong máy tính BITEX.
