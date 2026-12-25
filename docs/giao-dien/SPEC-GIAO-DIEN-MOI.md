# Spec: giao diện mới cho toàn hệ thống BITEX EduHub

Ngày 24/12/2026, cập nhật 25/12/2026. An Yênnn đã chốt hai màn hình làm chuẩn: **Thí nghiệm ảo** (24/12) và **Trang chủ** (25/12). Thí nghiệm STEM theo Thí nghiệm ảo.
Loại thay đổi: **C + T** (tính năng lớn, chạm mọi phân hệ) theo `docs/QUY-TAC-CAP-NHAT.md`.
Trạng thái: đã trả lời 8 câu ở mục 12; đã duyệt nội dung Trang chủ (mục 5b) và 163 thiết bị (mục 6.5). Còn chờ: hình gốc của Trang chủ (5b.5) và quyết định về mô hình thiết bị (6.5). **Chưa sửa mã đang chạy.**

| Tài liệu gốc | Ở đâu |
|---|---|
| Bản xem trước đã chốt | https://claude.ai/artifact/L4RL7gbi3zKHnhQ9ndtrAR |
| Mã của bản chốt | Thí nghiệm ảo: `docs/giao-dien/ban-chot/gdc/` và 5 bản vá ở `ban-chot/va/`; Trang chủ: `ban-chot/trangchu/` |
| Nội dung thiết bị đã duyệt | `docs/thi-nghiem/DUYET-THIET-BI.md`, `duyet-thiet-bi.json` |
| Ảnh chuẩn | `docs/giao-dien/ban-chot/anh/` |
| Kiểm thử thao tác bằng chuột | `docs/giao-dien/ban-chot/kiem_thu_thao_tac.js` (40 mục), Trang chủ `kiem_thu_trang_chu.js` (57 mục) |

![Trang chủ](ban-chot/anh/07-trang-chu.webp)
![Danh mục bài](ban-chot/anh/01-danh-muc.webp)
![Bài dựng sẵn](ban-chot/anh/02-bai-dung-san.webp)

Mục lục: 1 Phạm vi · 2 Quyết định đã chốt · 3 Nền tảng (màu, chữ, kính) · 4 Thành phần dùng chung · 5 Khung trang · 5b Trang chủ · 6 Thí nghiệm ảo · 7 Thí nghiệm STEM · 8 Bảy phân hệ còn lại · 9 Kiến trúc mã · 10 Các đợt làm · 11 Kiểm thử và nghiệm thu · 12 Câu trả lời · 13 Rủi ro

---

## 1. Phạm vi

**Làm:** thêm Trang chủ `#trang-chu` (mục 5b); đổi màu, phông, bố cục khung, ô điều khiển, danh mục và thẻ của 9 phân hệ đang bật; thanh phân hệ; hộp Cài đặt, Góp ý, Hướng dẫn lần đầu; khung ToánPad và máy tính mở bên cạnh.

**Không đổi:**

1. Mô hình tính toán, số liệu, câu chữ yêu cầu cần đạt (YCCĐ). Chữ mô tả thiết bị đổi theo bản duyệt ở mục 6.5; khoảng chỉnh của mô phỏng chỉ đổi khi An Yênnn quyết định.
2. Khóa dữ liệu, định dạng tệp (`phs.*`, IndexedDB, `.nmath`, `.phsde`, tệp phân tử, kịch bản `.json`).
3. Nội dung xuất ra: trang đề PDF / Word (Times New Roman), PDF của NoteMath, hình ToánPad tải về, KHBD Word, báo cáo thí nghiệm.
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
| Q8 | Bài dựng sẵn chỉ đo và chỉnh thông số; nút “Lắp thêm thiết bị” để mở lắp ráp | Thí nghiệm ảo, STEM |
| Q9 | Tự lắp vào thẳng bàn trống, chọn môn và chủ đề bên trong; ô Môn theo màu môn | Thí nghiệm ảo, STEM |
| Q10 | Nút Thoát màu đỏ, luôn ở góc phải thanh tiêu đề | Mọi màn hình mở từ một danh mục |
| Q11 | Thiết bị dạng thẻ 3D, mặt sau có tên, mục đích, thông số kỹ thuật | Thí nghiệm ảo, STEM |
| Q12 | Kho tách hai mục Thiết bị và Hóa chất; chủ đề không có thì báo “Không có hóa chất” | Thí nghiệm ảo (STEM ẩn mục Hóa chất) |
| Q13 | Tên màn hình viết hoa bằng phông riêng; tên bài giữ chữ thường | Mọi phân hệ |
| Q14 | Trang chủ là màn hình mở đầu, chia bốn nhóm phân hệ; nội dung, hình theo bảng duyệt 25/12/2026 | Trang chủ |
| Q15 | Thẻ phân hệ lật 3D để xem mục đích, tính năng; hình thẻ là hình vẽ tĩnh tỉ lệ 4 : 3, thay ảnh động | Trang chủ |
| Q16 | Bỏ chữ “Bản minh họa” ở chân trang và trong hộp Cài đặt | Mọi phân hệ |
| Q17 | Thuật ngữ, thông số thiết bị theo bản duyệt có căn cứ Thông tư | Thí nghiệm ảo |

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

## 4. Thành phần dùng chung

Mỗi thành phần chỉ viết một lần, mọi phân hệ gọi lại.

| Mã | Thành phần | Mô tả | Nguồn trong bản chốt |
|---|---|---|---|
| TP1 | Thanh tiêu đề `.vhead` | Kính đậm, cao 64 px, ô biểu tượng trắng 44 px, tên, một dòng phụ (phân hệ · môn · chủ đề · trạng thái), nhóm nút, nút Thoát. Lời giới thiệu dài chuyển vào Hướng dẫn | `gdc.js` `head()` |
| TP2 | Nút Thoát | Đỏ, ngoài nhóm nút, luôn cách mép phải 13 px ở mọi bề rộng | `#gcExit` |
| TP3 | Thanh lọc | Ô tìm + các danh sách chọn + Xóa bộ lọc; mỗi lựa chọn kèm số kết quả, lựa chọn 0 kết quả thì mờ | `.gc-fil` |
| TP4 | Danh sách chọn | Thay `<select>`: ô viên thuốc, danh sách nổi, phím ↑ ↓ Enter Esc. Ô gốc vẫn còn trong trang nên mã cũ và trình đọc màn hình không hỏng | `GX`, `.gx-s` |
| TP5 | Nhóm nút chọn | Thay `<select>` có ít lựa chọn ngắn (tối đa 4 lựa chọn, 26 kí tự trong khung thông số) và mọi `.seg` | `.gx-g` |
| TP6 | Thanh trượt | Rãnh 12 px tô phần đã chọn, núm 26 px, nút − / + một bước, số hiện ở viên thuốc | `.gx-r`, `.gx-b` |
| TP7 | Công tắc | Thay ô đánh dấu bật – tắt. Ô chọn nhiều mục (danh sách dụng cụ của kịch bản) vẫn là ô vuông | `view.html` |
| TP8 | Nút | Thường (nền trắng, viền xanh), chính (`.pri`), đưa sang phân hệ khác (`.go`, cùng màu nút chính), đỏ, tắt (viền nét đứt) | `view.html` |
| TP9 | Thẻ nội dung | Ảnh 16 : 9 trên nền tròn xanh, tên 18 px, khung YCCĐ vàng 3 dòng, tag môn + lớp ở chân | `.gc-cd` |
| TP10 | Thanh bước | Bước xong màu xanh lá, bước đang làm tô đặc | `.bsteps` |
| TP11 | Khung YCCĐ | Mục tiêu, YCCĐ đánh số, thu gọn được, nhớ trạng thái | `#bdYC` |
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
| Chân thanh | Hướng dẫn, Góp ý, Cài đặt | Giữ ba nút, nhãn “Mới” của Góp ý giữ màu đỏ. Trang chủ không có nút Hướng dẫn |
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
| Phần mở đầu | Trái: tên trang, câu chính, đoạn giới thiệu. Phải: hình HM-10 có bốn vùng bấm | Hai cột từ 901 px, cột hình rộng tối đa 820 px; hẹp hơn thì xếp dọc |
| Bốn vùng nhóm | Biểu tượng, tên nhóm, mô tả, 2 – 3 thẻ phân hệ | Vị trí tên nhóm đổi bên trái, phải xen kẽ; thẻ rộng tối đa 480 px |
| Từ số liệu đến kết luận | Bốn bước có hình (HM-11 cắt thành bốn phần), hai ý ngắn | Từ 901 px: bốn cột, mũi tên cam sang phải. Hẹp hơn: xếp dọc, mũi tên xuống |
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

| Hình | Nhóm | Phân hệ | Mặt trước | Mặt sau: mục đích | Mặt sau: tính năng nổi bật |
|---|---|---|---|---|---|
| HM-01 | Giảng dạy | **NoteMath** | Viết bảng, soạn công thức và sơ đồ tư duy.<br>*Lưu thành sổ, xuất PDF* | Trình bày bài giảng và ghi chép có hệ thống trên cùng một trang viết. | • Bút cảm ứng, tự chỉnh nét thẳng và hình vẽ tay<br>• Công thức, bảng biểu và sơ đồ tư duy<br>• Nhận hình từ ToánPad và Thí nghiệm ảo<br>• Nhập PDF; xuất PNG và PDF |
| HM-02 | Giảng dạy | **Soạn đề** | Soạn đề có công thức, hình vẽ và bảng biểu.<br>*Xuất PDF và Word* | Soạn đề kiểm tra rõ ràng, trình bày thống nhất và in được ngay. | • Tự nhận câu hỏi và phương án khi gõ hoặc dán<br>• Chèn hình từ NoteMath và ToánPad<br>• Phát hiện câu chưa chọn đáp án<br>• Tách bản giáo viên và bản học sinh |
| HM-03 | Giảng dạy | **Video, bài mẫu** | Bài giảng hình động, trình bày từng bước.<br>*Dừng và xem lại từng bước* | Làm rõ trình tự lập luận của một bài toán qua từng bước hình động. | • Mỗi bước có hình vẽ và lời giải tương ứng<br>• Điều chỉnh tốc độ phát, chuyển bước trước và sau<br>• Thư viện video phân theo môn học |
| HM-04 | Tính toán | **ToánPad** | Đồ thị, hình học, Oxyz, thống kê và tài chính.<br>*8 nhóm công cụ Toán* | Tính toán, vẽ đồ thị và dựng hình để khám phá, kiểm tra lại kết quả. | • Đồ thị hàm số, hình học phẳng, trục số, dãy số<br>• Hình không gian, tọa độ Oxyz, khối tròn xoay<br>• Thống kê, hồi quy và toán tài chính<br>• Chuyển hình sang NoteMath và Soạn đề |
| HM-05 | Tính toán | **Giả lập máy tính** | Thao tác phím như trên máy CASIO cầm tay.<br>*fx-580VN X, fx-880BTG PLUS* | Hướng dẫn và luyện kĩ năng sử dụng máy tính cầm tay ngay trên màn hình. | • Hai mẫu máy fx-580VN X và fx-880BTG PLUS<br>• Giải thích nguyên nhân lỗi, chỉ phím cần bấm<br>• Chuyển bảng số liệu, phương trình sang ToánPad |
| HM-06 | Thí nghiệm | **Thí nghiệm ảo** | Thực hành Vật lí, Hóa học, Sinh học với dụng cụ đo.<br>*131 bài thí nghiệm* | Chuẩn bị trước buổi thực hành, hoặc thực hiện thí nghiệm khi chưa đủ điều kiện thiết bị. | • Dụng cụ có giới hạn đo, độ chia nhỏ nhất và sai số<br>• Sổ thí nghiệm, đồ thị và báo cáo<br>• Cảnh báo khi thao tác không an toàn<br>• Tự thiết kế thí nghiệm trên bàn trống |
| HM-07 | Thí nghiệm | **Thí nghiệm STEM** | Thiết kế, chạy thử và cải tiến sản phẩm.<br>*52 đề tài THCS, THPT* | Trải nghiệm quy trình thiết kế kĩ thuật và đánh giá sản phẩm theo tiêu chí Đạt, Chưa đạt. | • Đề tài riêng cho THCS và THPT<br>• Thiết bị theo Thông tư 86/2026/TT-BGDĐT<br>• Bản vẽ kĩ thuật của sản phẩm<br>• Kế hoạch bài dạy tải về dạng Word |
| HM-08 | Mô phỏng | **Mô phỏng** | Khảo sát hiện tượng Toán, Lí, Hóa, Sinh.<br>*91 mô phỏng* | Quan sát hiện tượng khó thấy trong lớp học và rút ra mối liên hệ giữa các đại lượng. | • Thay đổi tham số, hình và đồ thị cập nhật ngay<br>• Dự đoán trước, quan sát và đối chiếu sau<br>• Ghi, quét tham số và sao chép bảng số liệu<br>• Giải thích riêng theo từng mức lớp |
| HM-09 | Mô phỏng | **Cấu trúc phân tử** | Quan sát, dựng và đo phân tử trong không gian 3D.<br>*53 phân tử* | Liên hệ công thức hóa học với liên kết và hình dạng không gian của phân tử. | • Đo độ dài liên kết và góc liên kết<br>• Dựng phân tử, kiểm tra hóa trị<br>• VSEPR, lai hóa, đồng phân cis – trans<br>• Tinh thể NaCl, kim loại và phức chất |

- Mặt trước: hình 4 : 3, tên, mô tả, dòng nhấn mạnh; bấm vào thẻ thì mở phân hệ. Nút **Thông tin** màu cam (#FFA040 – #FB8500, chữ #2A1500) ở góc phải bên dưới.
- Mặt sau: nền xanh đậm, nút Mở phân hệ và Quay lại. Mỗi lúc chỉ một thẻ lật; Esc lật về; mặt đang khuất không nhận con trỏ bàn phím.
- Các số 131, 52, 91, 53 đếm từ dữ liệu, không gõ tay.

### 5b.4. Phần mở đầu

| Vùng bấm | Đi tới |
|---|---|
| Phân tử 3D | Cấu trúc phân tử |
| Quan sát tế bào | Thí nghiệm ảo, danh mục đã lọc Sinh học |
| Chuẩn độ acid – base | Thí nghiệm ảo, bài “Chuẩn độ dung dịch NaOH bằng dung dịch HCl” |
| Máy tính cầm tay | Giả lập máy tính |

Phân tử benzene vẽ trực tiếp, quay quanh trục vuông góc với vòng; mặt phẳng vòng nghiêng cố định 42° nên luôn thấy vòng sáu cạnh và liên kết đôi, không có góc nhìn ngang thành một đường. Nhãn là chữ thật đặt trên hình để dịch được.

### 5b.5. Hình

- Bộ HM-01 đến HM-12 do An Yênnn cung cấp, bản lấy ra từ Excel ở `ban-chot/trangchu/hinh/`: hình thẻ 714 × 536 điểm ảnh, HM-10 714 × 472, HM-11 1054 × 343.
- Các bản này đủ cho màn hình thường, nhưng **sẽ mờ trên màn hình nét cao, trên màn hình lớn và ở hình mở đầu**. Trước khi phát hành cần thư mục gốc “hinh-minh-hoa-trang-chu” (hình thẻ 2400 × 1800).
- Khi có hình gốc: xuất WebP 1200 × 900 cho thẻ, 1640 px cho hình mở đầu, đặt ở mục `kem`; tổng không quá 1,5 MB; hình dưới màn hình đầu chỉ tải khi cuộn tới. Không lấy được tệp thì thẻ vẫn còn tên và mô tả.
- Chữ thay thế của từng hình lấy nguyên văn cột “Nội dung hình” trong bảng duyệt.
- Chữ trong hình là tiếng Việt. Giao diện English dùng chung hình, chữ thay thế dịch sang tiếng Anh; muốn chữ trong hình cũng đổi thì cần thêm bộ hình thứ hai.

### 5b.6. Hiệu ứng

- Tên nhóm hiện lần lượt từng chữ cái khi tiêu đề đã vào trọn màn hình, kể cả khi cuộn bằng chuột; ra khỏi màn hình rồi quay lại thì chạy lại.
- Thẻ hiện dần khi cuộn tới, nghiêng nhẹ theo chuột, lật khi bấm Thông tin.
- Máy bật giảm chuyển động: bỏ mọi hiệu ứng trên, benzene đứng yên, thẻ đổi mặt ngay.

### 5b.7. Nghiệm thu Trang chủ

1. 320, 390, 960, 1366, 1920 px: không cuộn ngang; bốn nhãn hình không chồng nhau; chữ trong hình thẻ không bị cắt.
2. 9 mặt sau không tràn chữ ở mọi bề rộng, cả tiếng Anh.
3. 9 thẻ, 4 vùng bấm, 4 nhóm đều đi đúng chỗ; dùng được bằng bàn phím.
4. Sáng, tối, tiếng Anh, giảm chuyển động; mọi câu có bản dịch.
5. Tắt lần lượt từng phân hệ: Trang chủ vẫn mở, chỉ mất thẻ tương ứng.
6. Chữ trên trang so tự động với mục 5b.2 và 5b.3.

## 6. Thí nghiệm ảo (đã chốt)

Đưa nguyên bản chốt vào hệ thống. 131 bài dựng sẵn, 163 loại thiết bị, 87 hóa chất.

### 6.1. Ba màn hình

1. **Danh mục:** thanh lọc (Tìm bài, Môn, Lớp, Chủ đề), Bài đã lưu trên máy này, các nhóm Lớp 6 đến 12. Nút “Về bàn thí nghiệm”, “Tự lắp thí nghiệm”.
2. **Bài dựng sẵn:** thanh tiêu đề, thanh 3 bước, YCCĐ, ba cột (Thiết bị · Hóa chất · Quy trình | bàn | thông số và số liệu).
3. **Tự lắp:** bàn trống, chọn Môn rồi Chủ đề; kho mở ở cột trái. Đổi chủ đề thì bàn cũ giữ nguyên trong lần tự lắp đó.

### 6.2. Quyền thao tác

| Thao tác | Bài dựng sẵn | Đang lắp thêm | Tự lắp |
|---|---|---|---|
| Chọn, xem thông tin, chỉnh thông số, xoay | Có | Có | Có |
| Cho hóa chất vào dụng cụ | Có | Có | Có |
| Dời thiết bị chưa nối dây | Có | Có | Có |
| Dời thiết bị đã nối dây | Không | Có | Có |
| Thêm, xóa thiết bị; nối, tháo dây | Không | Có | Có |
| Làm lại từ đầu / Về bài gốc | Có (bấm hai lần) | Có (bấm hai lần) | Không áp dụng |
| Đo, ghi sổ, báo cáo, kết thúc | Có | Có | Có |

Trạng thái khóa lưu trong bài: `s.x['khoa_<bàn>']`, `s.x['tu_<bàn>']`. Bài đã lưu trước đây không có hai khóa này: nếu tên trùng bài mẫu thì là bài dựng sẵn, còn lại là tự lắp. Không cần chuyển đổi dữ liệu.

### 6.3. Tính năng phải còn đủ

Sổ thí nghiệm (cột tính, đồ thị, khớp đường, sao chép bảng), Đọc cận cảnh và thị sai, Quy trình hai chế độ, kính bảo hộ, sự cố an toàn, ẩn số tự chấm, Dừng / Tiếp tục, Kịch bản (Hóa học), Báo cáo, Kết thúc và mở khóa, Lưu và mở lại, Chụp vào NoteMath, Mở trong ToánPad, Xử lí trên máy tính CASIO, thay cầu chì, làm quen dụng cụ, đồng hồ đa năng, tiếng Anh.

### 6.4. Còn phải làm thêm so với bản chốt

- Hộp Kịch bản: ô chọn, ô nhập, ô đánh dấu lệch cỡ nhau; làm lại theo TP4, TP7, TP14.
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

**Ý kiến chạm tới mô hình, cần An Yênnn quyết định trước đợt 2.** Đề xuất ở cột phải; chưa trả lời thì giữ mô hình như cũ.

| # | Thiết bị | Vấn đề | Đề xuất |
|---|---|---|---|
| M1 | Lực kế, vật nặng, cốc chất lỏng | Vật sắt, đồng 100 cm³ nặng 7,7 N và 8,8 N, vượt lực kế 5 N | Sắt, đồng chỉ chọn tới 50 cm³ |
| M2 | Dây đun điện | 10 – 200 W, oát kế chỉ đo tới 75 W | Giới hạn 10 – 75 W; bài đã lưu trên 75 W đưa về 75 W |
| M3 | Giá treo lò xo; con lắc lò xo | Thông tư: 3 – 4 N/m; mô phỏng từ 20 và 5 N/m | Mở khoảng dưới tới 3 N/m |
| M4 | Máy phát âm tần; dao động kí và nguồn âm | Mô phỏng tới 2000 Hz, Thông tư tới 1000 Hz | Giữ, ghi là phần mở rộng |
| M5 | Quả nặng treo | “Lực kéo bằng trọng lượng quả nặng” sai khi hệ có gia tốc | Chỉ sửa câu ở mô tả và gợi ý của sổ đo: trọng lượng quả nặng là lực làm cả hệ chuyển động. Đã xem mã: mô hình tính gia tốc theo khối lượng cả hệ nên đúng, không phải sửa |
| M6 | Lăng kính | Góc 45° là tam giác cân, chưa phải vuông cân | Thêm lựa chọn lăng kính vuông cân |
| M7 | Đèn laser | Chùm 5 tia, Thông tư 4 tia | Đổi thành 4 tia |
| M8 | Pin điện hóa | Thiếu điện cực than chì | Bổ sung |
| M9 | Thử thành phần tế bào | Sudan III không có trong danh mục | Đổi sang phép thử nhũ tương với ethanol |
| M10 | Enzyme tiêu hóa; tim ếch | NaOH thay cho NaHCO₃; Ringer thay cho NaCl 0,65 % | Đổi theo danh mục |
| M11 | Kính hiển vi | Thiếu thị kính 16×; quan sát vi khuẩn bằng vật kính 40× khó rõ | Thêm thị kính 16×; tiêu bản vi khuẩn dùng 100× với dầu soi |
| M12 | Bộ pha dung dịch | Nhiệm vụ 250 mL, danh mục chỉ có bình định mức 100 mL | Đổi nhiệm vụ thành 100 mL |
| M13 | Tiêu bản phân bào | Thiếu tiêu bản châu chấu đực | Bổ sung ở đợt sau |
| M14 | Bể thủy sinh; máy đo huyết áp | Chưa có pH, CO₂; chưa đo nhịp thở | Bổ sung ở đợt sau |

Những chỗ này đổi số liệu nên phải sửa kèm kiểm thử của môn, và không làm hỏng bài đã lưu.

## 7. Thí nghiệm STEM (theo Thí nghiệm ảo)

Dùng chung bàn, kho, thẻ 3D, khóa lắp ráp với Thí nghiệm ảo. 52 bài (THCS 24, THPT 28), 66 thiết bị, 4 nhóm bàn, 3 dự án mẫu.

### 7.1. Màn hình đầu

Thanh tiêu đề có hàng thẻ ba mục: **Bài thực hành** · **Danh mục thiết bị TT86** · **Dự án mẫu**.

| Mục | Thiết kế |
|---|---|
| Bài thực hành | Thanh lọc: Tìm bài, **Cấp** (THCS, THPT), **Nhóm** (Khám phá, đo lường · Thiết kế, chế tạo · Lập trình, robot · Công nghệ số, AI, IoT), **Loại** (Sản phẩm, Đo đạc, Nguyên lí). Lưới thẻ TP9. Nút “Tự lắp thí nghiệm” |
| Danh mục TT86 | Thanh lọc: Tìm thiết bị, Cấp, Nhóm. Mỗi thiết bị một thẻ: STT, tên, chức năng giáo dục, tính năng kĩ thuật thu gọn, thiết bị mô phỏng tương ứng, nút mở bàn. Giữ nút Sao chép bảng và nguyên văn Thông tư |
| Dự án mẫu | Ba thẻ dự án. Mở ra là trang KHBD theo CV 5512, có nút Thoát; giữ phần đầu tự nhập, bước làm, mô phỏng, bảng số liệu, đồ thị, nút Tải KHBD (Word) |

Cấp học hiện chọn bằng nút trên thanh tiêu đề, chuyển vào thanh lọc. Khóa nhớ `stem.lv` giữ nguyên.

### 7.2. Trong bài

- Thanh 4 bước: Chọn đề tài → Thiết kế → Chế tạo và chạy thử → Đánh giá, cải tiến.
- Cột trái chỉ có **Thiết bị**, không hiện mục Hóa chất vì STEM không có hóa chất nào.
- Quy trình, Kịch bản, Báo cáo, Kết thúc và xem đáp án hiện chỉ có ở Thí nghiệm ảo (mã đang loại STEM ra). Đợt này **không thêm** cho STEM vì đó là tính năng mới, cần nội dung riêng cho 52 bài.
- Thanh tiêu đề chỉ có “Lắp thêm thiết bị” và Thoát. Lưu, Chụp vào NoteMath, Làm lại từ đầu ở thanh trên bàn.
- Cột phải: thông số thiết bị, Thu nhận dữ liệu (Bắt đầu ghi, Dừng, Tốc độ), số liệu, **Đạt / Chưa đạt**, **Yêu cầu nâng cao (THPT)**.
- Dải liên kết “Nguyên lí → Mô phỏng”, “Đo thử → Thí nghiệm ảo”, “Khảo sát trong ToánPad”: nút TP8 loại `.go`, đặt ngay dưới khung YCCĐ.
- Nút Bản vẽ kĩ thuật ở khung thông số, hộp bản vẽ theo TP14 (7 sản phẩm).
- Bài mẫu cố ý “Chưa đạt” để học sinh cải tiến: **giữ nguyên**, vì cải tiến bằng cách chỉnh thông số vẫn làm được khi khóa lắp ráp.

### 7.3. Khóa lắp ráp có an toàn không

Đã mở cả 52 bài: không bài nào thiếu dây cần thiết. Các cực còn trống chỉ là cổng dự phòng của bộ thu nhận dữ liệu, bo vi điều khiển và camera AI. Vì vậy khóa thêm thiết bị và nối dây không làm bài nào không chạy được. Kiểm thử sẽ chạy lại toàn bộ 52 bài ở trạng thái khóa.

### 7.4. Tự lắp

Chọn **Cấp** rồi **Nhóm** trên thanh, thay cho Môn và Chủ đề. Kho lọc theo cấp như hiện nay.

### 7.5. Thẻ thiết bị

66 thiết bị đều có mô tả, 42 có dòng thông số; 24 thiết bị còn lại lấy thông số từ khoảng chỉnh trong mô phỏng. Cần soạn thêm 66 câu “Mục đích”, ưu tiên lấy từ cột chức năng giáo dục của Thông tư 86/2026, An Yênnn duyệt.

### 7.6. Tag

Tag màu theo môn lấy từ dòng chương trình của bài (KHTN, Vật lí, Công nghệ, Tin học…). Loại bài dùng tag nền xám `--panel` để không lẫn với màu môn.

## 8. Bảy phân hệ còn lại

### 8.1. NoteMath

| Vùng / tính năng | Hiện nay | Sau khi đổi |
|---|---|---|
| Thanh tiêu đề | Cao, có đoạn giới thiệu | TP1 thấp 56 px, hiện tên sổ và Trang i / n; nhường chỗ cho trang giấy |
| Thanh công cụ (43 nút, nhóm Sổ và trang · Thư viện · Viết và vẽ tay · Chữ, đường kẻ · Sơ đồ tư duy · Công thức · Dụng cụ · Chọn, sửa · Ảnh, tài liệu · Xuất · Hệ thống) | Nút tím | Một thanh `--surface`, nút 40 px, biểu tượng một màu, công cụ đang dùng là viên xanh có hiệu ứng trượt; nhãn nhóm 13 px. Vẫn cuộn ngang và sắp xếp được trong Cài đặt |
| Thanh tùy chọn (loại bút, màu, cỡ nét, chế độ viết; tẩy; chữ; đường kẻ; bảng; tô màu; dụng cụ) | Viên trên dải tím | TP5 cho loại và chế độ; ô màu, cỡ nét **giữ màu thật** của bút |
| Vùng giấy | Nền tím nhạt | Nền `--panel`; giấy và nét vẽ không đổi |
| Trang, Sheet, tab nhiều sổ | Viên tím | TP12 |
| Bảng bên: Trang, Thư viện (project, thư mục, tìm), Công thức (10 nhóm kí hiệu), Cài đặt | Khung riêng | Nền `--surface`, bo 20 px; ô tìm và thẻ nhóm theo TP3, TP12 |
| Hộp thoại (Lưu sổ, Chọn giấy, Chèn ảnh, Cắt ảnh, Xuất PNG, Xuất PDF, Chọn dụng cụ, Đổi tên, Chuyển đến, các hộp xác nhận xóa…) | `ui.dialog`, `ui.confirm` | Sửa một chỗ ở `core/ui.js` theo TP14; nút xóa màu đỏ |
| Sơ đồ tư duy | Thanh nổi cạnh nhánh | Giữ vị trí, đổi vỏ; màu nhánh là nội dung nên giữ |
| Khung bên cạnh ToánPad / Máy tính | Đầu khung theo màu công cụ | Kính đậm, nút Toàn trang và Đóng |
| Toàn màn hình, laser, quay bài giảng, thước, compa | — | Chỉ đổi vỏ nút, không đổi cách dùng |

Sửa kèm: nhãn loại bút đang chọn không nhìn thấy chữ.

### 8.2. Soạn đề

| Vùng / tính năng | Sau khi đổi |
|---|---|
| Thanh tiêu đề | TP1: tên đề sửa tại chỗ, dòng phụ “Đã lưu 15:53”; bên phải Kiểm tra đề, Tải Word, Tải PDF (nút chính) |
| Thanh công cụ | Một thanh `--surface` dính trên: Đề mới, Đề của tôi, Mở tệp, Lưu tệp · Hoàn tác, Làm lại · B I U · bốn kiểu căn · Chèn bảng · Công thức · Bảng ⇄ Đề. Ô cỡ chữ, cách đánh số là TP4 |
| Trang đề | **Không đổi**: giấy trắng, Times New Roman, viền bảng đen; giao diện tối vẫn là giấy trắng |
| Chọn đáp án, thanh của câu, thanh bảng `.de-tbar`, thanh hình `.de-figbar`, sửa công thức, bảng kí hiệu | Đổi vỏ theo TP5, TP8, TP14; giữ vị trí cạnh nội dung |
| Khung chọn lưới bảng | Ô đang chọn màu nhấn |
| Đề của tôi, Kiểm tra đề (cột phải), hộp Tải PDF, Tải Word | TP14; lỗi theo màu cảnh báo |
| Bảng ⇄ Đề | Hai khung `--surface`, thanh kéo giữa rộng 12 px, vùng thả hình có viền màu nhấn; ≤ 900 px là hai thẻ TP12 |

Ràng buộc: tệp PDF và Word xuất ra phải giống bản trước khi đổi giao diện.

### 8.3. Mô phỏng (91 mục)

| Vùng / tính năng | Sau khi đổi |
|---|---|
| Màn hình đầu | Danh mục như Thí nghiệm ảo: lọc Tìm, Môn (KHTN, Vật lí, Hóa học, Sinh học, Toán), Lớp, Chủ đề; thẻ TP9 có hình thu nhỏ, tag môn, nhãn “Mở rộng”; nhóm “Cấu hình đã lưu” ở đầu |
| Trong mục | Bỏ cột danh mục bên trái, sân khấu rộng thêm khoảng 200 px; nút Thoát đỏ |
| 3 màn Quan sát – Giải thích – Vận dụng | Dạng thanh bước TP10, bấm chuyển được |
| Khám phá tự do / Dự đoán trước, mức lớp, cấp biểu diễn | TP5 |
| Câu hỏi hiện tượng và YCCĐ | Câu hỏi 19 px; YCCĐ theo TP11 |
| Sân khấu, biểu diễn thứ hai | Khung bo 16 px, nền theo mô phỏng, **không đổi hình vẽ** |
| Thời gian: Chạy, Bước, Đặt lại, tốc độ, giai đoạn, tem thời gian | Một thanh liền dưới sân khấu |
| Bảng điều khiển | TP4, TP5, TP6; dòng min · mặc định · max giữ, cỡ 13 px |
| Số đo, đồ thị, ghi trạng thái, quét, bảng, sao chép | TP15, TP16; đồ thị giữ `drawChart` |
| Mở trong ToánPad, Xử lí trên máy tính CASIO, Mở trong Cấu trúc phân tử, Chụp vào NoteMath, Lưu cấu hình | TP8; giữ cờ `PHS_FLAGS` |
| Thẻ mô hình, giải thích, quan niệm sai, giả thiết | Khung `--surface`, chữ 15 px |

Bố cục theo khung nhìn hẹp và khi mở máy tính bên phải giữ thứ tự vùng 1-2-3-4-7-5-6-9.

### 8.4. Cấu trúc phân tử (53 phân tử, 9 mẫu tinh thể – phức chất)

| Vùng / tính năng | Sau khi đổi |
|---|---|
| Thanh tiêu đề | Bốn chế độ Xem · Dựng · VSEPR · Tinh thể – phức chất dạng TP5 có hiệu ứng trượt |
| Chủ đề | Danh sách chọn trong cột trái thay hàng thẻ dài |
| Thư viện bên trái | **Giữ cột**; mỗi phân tử một dòng có hình nhỏ, tên, công thức |
| Khung 3D | Nền `--raise`, bo 20 px; màu nguyên tố không đổi |
| Kiểu mô hình, nhãn, cặp electron, tự xoay, đặt lại, bỏ chọn, cis / trans | TP5 và nút bật TP8 trên một thanh nổi phía trên khung 3D |
| Dựng: nguyên tố nhanh, Bảng tuần hoàn, điện tích, Tự thêm H, Kiểm tra cấu trúc, Làm đẹp, Gắn nhóm, hoàn tác | Hai hàng gọn thay bốn hàng hiện nay để khung 3D không bị đẩy xuống dưới màn hình 768 px |
| VSEPR: σ / π, chú giải, đổi cis ↔ trans; Tinh thể: nhân ô, Đếm ion, thay phối tử | TP5, TP8, TP16 |
| Thông tin, số đo, YCCĐ | TP15, TP11 |
| Tải PNG, Lưu tệp, Mở tệp, Gửi sang NoteMath | Một hàng dưới khung 3D |

Sửa kèm: công thức trong câu YCCĐ thiếu chỉ số dưới (CO2 → CO₂); chỉ sửa cách hiện, không sửa câu chữ.

### 8.5. ToánPad

ToánPad chạy trong khung riêng nên cần bộ token riêng, lấy chung một nguồn (mục 9.2).

| Vùng / tính năng | Sau khi đổi |
|---|---|
| Thanh tiêu đề | TP1; 8 thẻ Tính toán, Đồ thị, Hình học, Hình không gian, Trục số, Dãy số, Thống kê, Tài chính dạng TP12; “Gửi sang NoteMath” bên phải |
| Cột trái (lệnh, tham số, danh sách đối tượng) | Khung `--surface` bo 20 px; ô lệnh giữ JetBrains Mono |
| Bàn phím lệnh | Phím 44 px, phím phép tính nền `--accent-soft`, phím Thực hiện màu nhấn |
| Thanh trên hình: Công cụ, Điểm, Đường, Mặt, khối, Biến hình, Đo đạc, Khối, mặt cong, Hình mẫu, Phân tích đồ thị, Các bước dựng, phóng to, góc nhìn, Hiển thị / Cài đặt | TP8; khung xổ xuống `.tpdd` theo TP4; dải hướng dẫn công cụ giữ nền xanh đặc |
| Hộp thoại, trang thay cột trái (Danh mục lệnh, Hình mẫu, Khối tròn xoay, Khối theo thiết diện), ô thuộc tính, bảng màu | TP14, TP6, TP7 |
| 17 danh sách chọn, 32 ô đánh dấu | TP4 / TP5, TP7 |
| Bảng số liệu, biểu mẫu thống kê, tài chính | TP16; nút Tính là nút chính |
| Vùng hình, màu đối tượng, nét khuất | **Không đổi**; 78 mốc hình ở `tests/fixtures/ve3d-svg` phải giữ nguyên |
| Trong khung bên cạnh NoteMath, Soạn đề (hẹp) | Nút chỉ còn biểu tượng dưới 700 px như hiện nay |

Sửa kèm: ToánPad chưa tải phông STIX Two Math.

### 8.6. Video, bài mẫu

- Màn hình đầu: hai nhóm thẻ TP9 – Bài giảng hình động (3 bài) và Thư viện video; lọc theo Môn bằng TP3.
- Mở bài giảng: khung hình lớn, thanh bước, nút Bước trước – Phát – Bước sau, Tốc độ (TP5), nút Thoát.
- Khung hình đang trống tới khi bấm Phát: hiện sẵn cảnh đầu tiên.
- Thêm, sửa, xóa video: biểu mẫu trong hộp TP14; giữ kiểm tra loại tệp, 20 MB, câu báo lỗi; nút xóa màu đỏ.
- Lưu ý: bản web chỉ cho xem, giáo viên quản lí video ở nơi khác; phần thêm, sửa vẫn ẩn như hiện nay.

### 8.7. Giả lập máy tính

- Thanh tiêu đề: ô Model (TP4), Cách sửa lỗi thao tác, Gửi sang ToánPad.
- Vùng máy tính nền kính sáng, không che hình máy; bên trong máy không đổi.
- Khung hướng dẫn sửa lỗi, nhiệm vụ máy tính: TP14, thanh bước TP10; phím tô sáng do bản giả lập BITEX vẽ, giữ nguyên.
- Dải nhiệm vụ trên màn hẹp và nút “← Quay lại”: giữ, vì đây là quay về phân hệ khác, không phải Thoát.

## 9. Kiến trúc mã

### 9.1. Tệp và module

| Tệp | Nội dung |
|---|---|
| `modules/giao_dien/` (mới, `order` 12, cần `core`) | `token.css` (một nguồn cho màu, chữ), `view.html` (CSS TP1 – TP18), `dieu_khien.js` (`GX`), `the.js` (`THE`: thanh lọc, lưới thẻ, danh sách nổi), `truot.js` (hiệu ứng trượt), `en.js` |
| `modules/trangchu/` (mới, `order` 98, chỉ cần `core`) | `trangchu.js`, `view.html`, `en.js`, hình ở mục `kem`. Bản mẫu đang cần `gdc` và ba phân hệ để đếm số bài; bản thật phải kiểm tra trước khi đọc |
| `modules/labcore/kho.js` | `KHO`: khóa lắp ráp, thẻ 3D, mặt sau, đầu khung thông số – dùng cho cả hai phân hệ thí nghiệm |
| `modules/labcore/danh_muc.js` | Ba màn hình Danh mục / Bài / Tự lắp, nhận cấu hình bộ lọc và dữ liệu của từng phân hệ |
| `modules/thinghiem/`, `modules/stem/` | Cấu hình bộ lọc riêng |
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

- Thẻ có ảnh: Thí nghiệm ảo 131, STEM 52, Mô phỏng 91. Ảnh Thí nghiệm ảo của bản chốt chiếm khoảng 0,6 MB trong `du_lieu.js`.
- Viết `tools/gen_the_bai.js`: mở từng bài, chụp, xuất **mỗi phân hệ một tệp dữ liệu**, nạp khi mở danh mục lần đầu (mục `kem`). Không để mỗi ảnh một tệp vì trang đang có 314 tệp kèm, một lần cập nhật gửi được tối đa 256.
- Chữ trên thẻ (tên, YCCĐ, lớp) đọc thẳng từ `yc.js`, danh mục; không chép tay để khỏi lệch khi sửa YCCĐ.
- Thêm bài mới mà chưa có ảnh: hiện hình mặc định; kiểm thử báo thiếu.

### 9.5. Dữ liệu người dùng

Không đổi khóa nào đang có. Khóa mới: `gd.loc.<phân hệ>` (bộ lọc gần nhất). `bench.left` trả về đúng giá trị cũ. Màu `--mod` không nằm trong dữ liệu lưu nên không cần chuyển đổi.

## 10. Các đợt làm

Mỗi đợt có bản xem trước để An Yênnn duyệt rồi mới sang đợt sau. Bản chính thức chỉ bật giao diện mới **một lần** khi đủ mọi phân hệ, để người dùng không gặp hai giao diện lẫn nhau.

| Đợt | Nội dung | Phụ thuộc | Duyệt gì |
|---|---|---|---|
| 0 | Duyệt nội dung Trang chủ và 163 thiết bị qua Excel | — | **Xong 25/12/2026** |
| 1 | Module `giao_dien`, token chung, cờ, khung trang, Cài đặt, Góp ý, Hướng dẫn; build.py và build.ps1; **Trang chủ** (mục 5b) | 0, hình gốc 5b.5 | Thanh phân hệ, hộp thoại, Trang chủ so với bản chốt |
| 2 | Thí nghiệm ảo: chuyển bản chốt thành mã chính thức, phần còn thiếu 6.4, nội dung thiết bị 6.5 | 1, quyết định M1 – M14 | So với bản chốt |
| 3 | Thí nghiệm STEM | 2 | Ba mục màn hình đầu, bài khóa / tự lắp |
| 4 | Mô phỏng, Cấu trúc phân tử | 1 | Danh mục 91 thẻ, thanh Dựng gọn |
| 5 | ToánPad, Giả lập máy tính, khung bên cạnh | 1 | 8 thẻ, khung hẹp |
| 6 | NoteMath, Soạn đề, Video | 1, 5 | Thanh công cụ, giấy và tệp xuất không đổi |
| 7 | Rà tiếng Anh, tối, điện thoại, tốc độ; cập nhật `HE-THONG-THIET-KE.md`, ảnh Hướng dẫn sử dụng; bật cờ, phát hành | 2 – 6 | Toàn hệ thống |

Đợt 3, 4, 5 có thể đổi thứ tự.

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
| `t_khoa.js` | 131 + 52 bài ở trạng thái khóa: chạy được, không thêm / xóa / nối được |
| `t_xuat_khongdoi.js` | PDF, Word, PNG, SVG, KHBD, báo cáo trước và sau đổi giao diện giống nhau |

### 11.3. Kiểm thử cũ phải sửa

Khoảng 27 bộ bấm vào `#bdSubj` để đổi môn, 11 bộ dùng `#bdLib`, 8 bộ dùng `#bdBench`; các bộ của STEM, Mô phỏng, Cấu trúc phân tử, ToánPad, Soạn đề đọc hàng thẻ và ô chọn. Cách làm: giữ các phần tử này trong trang (ẩn) và thêm hàm mở bài dùng chung cho kiểm thử, chỉ sửa kiểm thử nào **thật sự** kiểm cách bố trí cũ. Không nới điều kiện, không xóa mục. Sửa `core`, `labcore`, `shell.html` nên phải chạy toàn bộ kiểm thử (loại T).

### 11.4. Cần An Yênnn thử trên máy thật

iPad Safari (kính, bút cảm ứng, kéo thiết bị), máy chiếu ở lớp, máy tính cấu hình thấp. Môi trường làm việc hiện chỉ có Chromium.

## 12. Câu trả lời của An Yênnn (24/12/2026)

| # | Câu hỏi | Trả lời |
|---|---|---|
| 1 | Màu tag Toán, KHTN, Công nghệ, Tin học | Theo bảng 3.1: hồng đậm, xanh ngọc, nâu, xám đá |
| 2 | Mô phỏng bỏ danh sách khi đã mở một mục | Bỏ, danh sách chỉ ở màn hình đầu |
| 3 | Cấu trúc phân tử giữ cột thư viện | Giữ |
| 4 | STEM khóa lắp ráp ở bài mẫu | Khóa cả 52 bài, có nút “Lắp thêm thiết bị” |
| 5 | Mục Hóa chất ở STEM | **Ẩn hẳn** ở STEM. Thí nghiệm ảo vẫn hiện và báo “Không có hóa chất” |
| 6 | Cách bật giao diện mới | Một lần, khi đã duyệt đủ mọi phân hệ |
| 7 | Duyệt câu “Mục đích” của thiết bị | Đã duyệt qua bảng Excel 25/12/2026, mục 6.5 |
| 8 | Chữ viết hoa | Chỉ tên màn hình viết hoa; tên bài giữ chữ thường. Tên màn hình dùng phông **Archivo**, chọn sau khi so 6 mẫu |

Trang chủ (25/12/2026): An Yênnn chốt giao diện sau khi duyệt bảng nội dung, xem mục 5b. Soạn đề nằm trong nhóm Giảng dạy vì câu mô tả nhóm đã duyệt có “xây dựng đề kiểm tra”.

## 13. Rủi ro

| Rủi ro | Mức | Cách xử lí |
|---|---|---|
| Kính làm chậm máy yếu, màn chiếu cũ | Trung bình | Tối đa 3 lớp kính; đo ở CPU chậm 4 lần; không đạt thì tự đổi sang nền đặc |
| CSS cũ nhiều lớp đè nhau (phiên bản 58 đến 102) | Cao | Làm sau cờ, gỡ CSS cũ một lần ở cuối, so ảnh từng màn hình |
| Bàn dùng chung làm STEM và Thí nghiệm ảo ảnh hưởng nhau | Cao | Làm đợt 2 xong mới đợt 3; kiểm thử chuyển qua lại hai phân hệ |
| ToánPad lệch màu với trang chính | Trung bình | Một nguồn token do bộ dựng chèn |
| Hình Trang chủ mờ nếu không có hình gốc | Trung bình | Lấy thư mục gốc trước khi phát hành (5b.5) |
| Đổi thuật ngữ làm lệch tên bài, tên hóa chất đã lưu | Cao | Chỉ đổi chữ hiển thị, giữ mã và bí danh tên cũ; kiểm thử mở bài đã lưu |
| Trang mặc định đổi từ NoteMath sang Trang chủ | Thấp | Đường dẫn `#notemath` giữ nguyên; sửa kiểm thử đang dựa vào trang mặc định |
| Kiểm thử cũ hỏng hàng loạt | Cao | Giữ phần tử cũ, hàm mở bài dùng chung (11.3) |
| Ảnh thẻ làm trang nặng | Trung bình | Nạp khi mở danh mục, mỗi phân hệ một tệp |
| Hai bộ dựng khác kết quả (`build.ps1` chưa từng chạy thử) | Trung bình | Sửa cùng lúc; cần một máy có PowerShell để so |
| Người dùng quen giao diện cũ | Thấp | Hướng dẫn lần đầu hiện lại một lần cho phân hệ đổi bố cục |

## 14. Không làm trong spec này

Mô hình 3D thật xoay 360° cho từng thiết bị; thêm bài, thiết bị, phân tử mới; đổi nội dung chương trình; đổi giao diện bên trong máy tính BITEX.
