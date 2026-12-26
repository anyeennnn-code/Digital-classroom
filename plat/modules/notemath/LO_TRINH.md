# NoteMath – lộ trình xây dựng

Mục tiêu: NoteMath có các tính năng như NoteRenderer (tài liệu *NoteRenderer – Hướng dẫn sử dụng từng bước*, phiên bản 0.7.1, 51 mục), chạy trong Phòng Học Số. **Tính năng nào Phòng Học Số đã có ở một phân hệ riêng thì NoteMath không làm lại**; NoteMath chỉ liên kết sang phân hệ đó (gửi đi, nhận kết quả về trang sổ).

Cập nhật: 06/11/2026 (sau phiên bản 29; bảng mục 2 đã ghi lại theo các giai đoạn 3–7).

## 1. Phân công giữa NoteMath và các phân hệ khác

| Nhóm tính năng của NoteRenderer | Làm ở đâu |
|---|---|
| Sổ, trang, giấy, thư viện, sheet, tab (B) | NoteMath |
| Viết và vẽ tay, bút, tẩy, laser (C) | NoteMath |
| Chữ, khung chữ, bảng, đường kẻ, mũi tên, tô màu, thước – compa (D 19, 20, 26, 27) | NoteMath |
| Công thức toán (D 25, phần công thức) | NoteMath |
| Hình có sẵn, dựng hình động (D 21, 22) | **ToánPad** (thẻ Hình học, Hình không gian) |
| Đồ thị hàm số, bảng biến thiên, tròn xoay, miền nghiệm (D 23, 24) | **ToánPad** (thẻ Đồ thị) |
| Thí nghiệm ảo, dụng cụ thí nghiệm, mạch điện, quang hình (D 25, phần công cụ môn học) | **Thí nghiệm ảo, Thí nghiệm STEM** |
| Chỉnh sửa (E) | NoteMath |
| Ảnh, PDF, xuất file, quay bài giảng (F) | NoteMath |
| Máy tính khoa học (G 37–45) | **Giả lập máy tính** |
| Cài đặt, iPad (H) | NoteMath (ngôn ngữ, giao diện sáng/tối dùng chung cả trang) |
| Bản quyền, dùng thử (A 2) | Không áp dụng (Phòng Học Số chạy trên claude.ai) |

Đã thực hiện theo phân công này (phiên bản 14): bỏ khỏi NoteMath nút Máy tính, công cụ Hình có sẵn, công cụ Đồ thị hàm số. Hình và đồ thị trong sổ cũ vẫn hiện (chỉ xem, không tạo mới).

## 2. Đối chiếu 51 mục của tài liệu

Cập nhật lại ngày 06/11/2026, sau giai đoạn 3–7 (phiên bản 15–19) và các bản 20–29. Ký hiệu: **Có** = đã làm · **Một phần** = có, còn thiếu ý ghi bên cạnh · **Chưa** = cần làm trong NoteMath · **→ phân hệ** = thuộc phân hệ khác, NoteMath không làm.

| Mục | Tính năng | Tình trạng | Còn thiếu / ghi chú |
|---|---|---|---|
| 1 | Cách đọc tài liệu | – | Dòng gợi ý khi chọn công cụ: Có |
| 2 | Bản quyền, dùng thử | Không áp dụng | |
| 3 | Màn hình làm việc | Có | Thanh tab nhiều sổ (giai đoạn 4) |
| 4 | Tạo, lưu, mở sổ | Có | Định dạng .nmath, mở được .nrn cũ và .json |
| 5 | Thư viện và project | Có | Thư mục con, tô màu thư mục (giai đoạn 4) |
| 6 | Làm việc với trang | Có | |
| 7 | Chọn giấy | Có | Hướng trang, khổ Letter, Legal, Tabloid, A0–A8, khổ tùy chỉnh theo PDF |
| 8 | Sheet | Có | Thanh sheet dưới trang; sổ cũ tự có Sheet 1 |
| 9 | Thu phóng, di chuyển | Có | Bảng mức phóng, ô gõ mức phóng |
| 10 | Viết bằng bút | Có | 5 loại bút theo lực nhấn |
| 11 | 5 bút có sẵn, cỡ nét | Có | Mỗi bút nhớ loại, màu, độ dày |
| 12 | Chế độ viết: tự kẻ thẳng, tự thành hình | Có | |
| 13 | Kẻ thẳng bằng tay (giữ yên bút) | Có | Giữ Shift hoặc giữ yên bút nửa giây |
| 14 | Bút dạ quang | Có | |
| 15 | Nét đứt | Có | |
| 16 | Bút nháp | Có | |
| 17 | Bút laser | Có | Giữ nét / mờ dần, màu, độ chói |
| 18 | Tẩy | Có | Tẩy từng đoạn |
| 19 | Chữ, khung chữ, bảng | Có | |
| 20 | Đường kẻ, mũi tên nối khung, chú thích | Có | Gấp khúc, đường cong, cung, ngoặc, mũi tên dính khung, khung chú thích |
| 21 | Hình có sẵn | → ToánPad | Hình học, Hình không gian; nút Gửi sang NoteMath |
| 22 | Dựng hình động | → ToánPad | Từ phiên bản 29 có thanh trượt số và xem lại từng bước dựng |
| 23 | Đồ thị, bảng biến thiên, tròn xoay | → ToánPad | |
| 24 | Miền nghiệm | → ToánPad | |
| 25 | Công thức toán (LaTeX, bảng ký hiệu) | Có | Phân hệ con `nm_formula`; cần mạng để tải MathJax lần đầu |
| 25 | Công cụ Hóa, Lí, Sinh | → Thí nghiệm ảo, STEM | Phương trình hóa học gõ bằng `\ce{…}` trong công thức |
| 26 | Tô màu vùng kín | Có | Tô theo điểm ảnh, vùng bao bởi nét bút, đường kẻ |
| 27 | Thước kẻ, ê-ke, thước đo độ, thước tròn, thước parabol, compa | Có | Phân hệ con `nm_ruler`, nét bút bám mép |
| 28 | Chọn, di chuyển, đổi cỡ | Có | Có khoanh vùng tự do |
| 29 | Thanh chọn | Có | Tên điểm, độ dài thuộc ToánPad |
| 30 | Sao chép, cắt, dán, hoàn tác | Có | Dán giữa các sổ qua tab; hoàn tác tính riêng từng tab |
| 31 | Căn dòng chữ viết tay | Có | |
| 32 | Chèn khoảng trống | Có | |
| 33 | Chèn ảnh, sticker | Có | Xoay 90°, cắt ảnh |
| 34 | Nhập PDF, Word để viết lên | Một phần | PDF: có (pdf.js, cần mạng lần đầu). Word: không nhập trực tiếp, hướng dẫn lưu thành PDF |
| 35 | Xuất PNG | Có | Chọn trang |
| 36 | Xuất PDF, quay bài giảng | Một phần | Xuất PDF theo trang chọn: có. Quay bài giảng .webm chỉ có hình, không có tiếng trên claude.ai |
| 37–45 | Máy tính khoa học | → Giả lập máy tính | Việc còn thiếu ghi ở mục 4 |
| 46 | Cài đặt, chọn môn dạy | Có | Giao diện sáng/tối, ngôn ngữ dùng chung cả trang (phiên bản 27) |
| 47 | Sắp xếp thanh công cụ, ngôn ngữ | Có | Kéo thả đổi thứ tự nút |
| 48 | iPad, iPhone, Android | Có | Kiểm thử bằng mô phỏng, chưa thử trên máy thật |
| 49 | Bài thực hành mẫu | Có | Sổ mẫu 6 bài (`nm_notebook/mau.js`) |
| 50 | Bảng phím tắt | Có | |
| 51 | Xử lý sự cố | Có | Sheet Xử lý sự cố trong sổ mẫu, nút Kiểm tra hoạt động |

Tổng (theo dòng bảng): **Có** 34 · **Một phần** 2 · **Chưa** 0 · thuộc phân hệ khác: mục 21–24, 37–45 và phần công cụ môn học của mục 25 · không áp dụng: mục 2.

Bảng trước khi cập nhật (sau phiên bản 14, ngày 04/11/2026) ghi Có 10, Một phần 18, Chưa 8.

## 3. Lộ trình trong NoteMath

Mỗi giai đoạn kết thúc bằng: kiểm thử (`node --test tests/t_notemath.mjs`, `node tests/t_notemath.js`, bổ sung ca mới), bản dịch tiếng Anh cho chữ mới, xuất bản lên artifact, ghi lại vào `CLAUDE.md`. Cỡ việc: S nhỏ (vài giờ), M vừa (khoảng một ngày), L lớn (nhiều ngày).

### Giai đoạn 3 – Viết tay như sổ thật — ĐÃ XONG (phiên bản 15, 04/11/2026)
Đã làm: 5 loại bút, 5 cây bút nhớ riêng, tẩy từng đoạn, bút nháp, laser giữ nét / mờ dần / màu / độ chói, giữ yên bút để kẻ thẳng, chế độ tự kẻ thẳng và tự thành hình (tròn, elip, tam giác, chữ nhật, tứ giác, đa giác), khổ giấy A0–A8 / Letter / Legal / Tabloid và hướng trang, bảng mức phóng; kèm việc của GĐ7: xuất PNG, PDF theo trang chọn, PDF đúng khổ giấy. Kiểm thử: `tests/t_notemath_gd3.js`.

Lý do: giáo viên dùng NoteMath chủ yếu để viết; đây là khác biệt lớn nhất so với NoteRenderer.

| Việc | Mục | Phân hệ con | Cỡ |
|---|---|---|---|
| 5 loại bút (bi, dạ, máy, chì, lông) theo lực nhấn | 10 | nm_pen | M |
| 5 cây bút trên thanh, mỗi cây nhớ loại, màu, độ dày | 11 | nm_pen, nm_settings | S |
| Tẩy từng đoạn (cắt nét tại chỗ quét) | 18 | nm_pen | M |
| Bút nháp | 16 | nm_pen | S |
| Bút laser: giữ nét / mờ dần, màu, độ chói | 17 | nm_pen | S |
| Giữ yên bút để kẻ thẳng; chế độ tự kẻ thẳng, tự thành hình (tròn, tam giác, chữ nhật) | 12, 13 | nm_pen (nhận dạng nét trong logic.js) | L |
| Khổ giấy, hướng trang; bảng mức phóng | 7, 9 | nm_notebook | M |

### Giai đoạn 4 – Tổ chức sổ — ĐÃ XONG (phiên bản 16, 04/11/2026)
Đã làm: sheet (thanh sheet dưới trang; thêm, đổi tên, xóa; trang đánh số trong sheet; sổ cũ tự có Sheet 1), tab nhiều sổ (sổ mới / mở file / mở từ thư viện mở ở tab mới hoặc tab trống; chuyển tab giữ nguyên sổ, dấu • chưa lưu, đóng tab có hỏi lại; dán giữa các sổ), thư mục con có màu trong project, khoanh vùng tự do, căn dòng chữ viết tay, chèn khoảng trống (phím I). Kiểm thử: `tests/t_notemath_gd4.js`. Lưu ý: chuyển tab thì lịch sử hoàn tác của sổ được làm mới.

#### Kế hoạch ban đầu
| Việc | Mục | Phân hệ con | Cỡ |
|---|---|---|---|
| Sheet trong sổ (đổi cấu trúc dữ liệu: sổ → sheet → trang, mở được sổ cũ) | 8 | lõi store + nm_notebook | L |
| Tab nhiều sổ mở cùng lúc, dán giữa các sổ | 3, 30 | lõi + nm_notebook | L |
| Thư mục con trong project, màu thư mục | 5 | nm_library | M |
| Chèn khoảng trống | 32 | nm_edit | M |
| Căn dòng chữ viết tay theo dòng kẻ | 31 | nm_edit | M |
| Chọn bằng khoanh vùng tự do | 28 | nm_edit | S |

### Giai đoạn 5 – Nội dung bài giảng trên trang — ĐÃ XONG (phiên bản 17, 04/11/2026)
Đã làm: phân hệ con `nm_formula` (bảng 10 nhóm ký hiệu, tìm không dấu, ô soạn LaTeX xem trước ngay, phương trình hóa học \ce{…}; MathJax 3.2.2 `tex-svg-full.js` tải từ cdnjs khi dùng lần đầu, công thức lưu kèm SVG; không mạng thì hiện dạng chữ), bảng trong trang, đường gấp khúc / cong / cung / ngoặc vuông / ngoặc nhọn, mũi tên dính khung (kéo khung thì mũi tên đi theo), khung chú thích, tô vùng kín bao bởi nét (báo khi vùng chưa kín), phân hệ con `nm_ruler` (thước kẻ, ê-ke, thước đo độ, thước tròn, thước parabol, compa; nét bút bám mép; không in ra khi xuất). Thanh tuỳ chọn công cụ giữ một hàng để trang không nhảy. Chưa làm: ô soạn công thức trực quan kiểu WYSIWYG (hiện là ô LaTeX + bảng ký hiệu + xem trước). Kiểm thử: `tests/t_notemath_gd5.js` (đặt `MATHJAX_FILE` để kiểm cả MathJax).

#### Kế hoạch ban đầu
| Việc | Mục | Phân hệ con | Cỡ |
|---|---|---|---|
| Công thức toán: bảng ký hiệu, ô soạn trực quan, gõ LaTeX; hiển thị bằng MathJax (tải từ cdnjs, xuất SVG vì claude.ai không cho tải CSS ngoài) | 25 | phân hệ con mới `nm_formula` | L |
| Bảng trong khung chữ | 19 | nm_shapes | M |
| Đường gấp khúc, cong, cung, ngoặc; mũi tên dính khung; khung chú thích | 20 | nm_shapes | M |
| Tô màu vùng kín bao bởi nét bút, đường kẻ (tô theo điểm ảnh) | 26 | nm_shapes | M |
| Thước kẻ, ê-ke, thước đo độ, thước tròn, thước parabol, compa; nét bút bám mép | 27 | phân hệ con mới `nm_ruler` | L |

### Giai đoạn 6 – Liên kết với các phân hệ khác (thay cho việc làm lại) — ĐÃ XONG (phiên bản 18, 04/11/2026)
Đã làm: nút "Gửi sang NoteMath" trong ToánPad (chụp bảng vẽ thẻ đang mở, kèm thẻ và hàm số), nút "Chụp vào NoteMath" ở Thí nghiệm ảo và Xưởng STEM (bàn thí nghiệm hoặc mô phỏng hoàn chỉnh, kèm số liệu đo dưới hình), nút "Mở lại ở …" trên thanh chọn của NoteMath (về đúng thẻ, hàm số trong ToánPad; đúng bài, đúng mô phỏng trong Thí nghiệm ảo), đồ thị trong sổ cũ tự gắn nguồn để mở lại bằng ToánPad. Chèn kết quả máy tính đã có từ trước. API: `NOTEMATH.insertImage(dataURL, {w, h, source, caption})`, sự kiện `content:insert-image`, `content:open-source`. (Nút “Gửi trang cho AI kiểm tra” đã bỏ ngày 18/11/2026 cùng phân hệ AI hướng dẫn.) Kiểm thử: `tests/t_notemath_gd6.js`.

#### Kế hoạch ban đầu
| Việc | Phân hệ liên quan | Cỡ |
|---|---|---|
| Chèn hình, đồ thị từ ToánPad vào trang (ảnh kèm dữ liệu để bấm “Sửa trong ToánPad” là mở lại đúng hình) | ToánPad, nm_media | M |
| Chèn ảnh chụp bàn thí nghiệm ảo, sản phẩm STEM, kèm bảng số đo | Thí nghiệm ảo, STEM | M |
| Chèn kết quả máy tính: đã có (nút “Chèn vào NoteMath” ở Giả lập máy tính) | Giả lập máy tính | – |
| ~~Gửi trang sổ sang AI hướng dẫn để kiểm tra bài viết tay (ảnh trang)~~ – đã bỏ ngày 18/11/2026 cùng phân hệ AI hướng dẫn | AI hướng dẫn | – |
| Chuyển đổi hình, đồ thị trong sổ cũ sang ToánPad | ToánPad | S |

### Giai đoạn 7 – Tài liệu và bài giảng — ĐÃ XONG (phiên bản 19, 04/11/2026)
Đã làm: nhập PDF (pdf.js 3.11.174 từ cdnjs, chạy trong luồng trang): mỗi trang PDF thành một trang sổ có nền, sổ trống lấy đúng khổ trang PDF (khổ giấy "tùy chỉnh" `paper.wmm/hmm`); file Word: hướng dẫn lưu thành PDF rồi nhập; xuất PNG, PDF theo trang chọn (đã có, thêm "các trang của sheet đang mở"); quay bài giảng (MediaRecorder trên canvas, tải về .webm, chỉ có hình); xoay 90°, cắt ảnh (theo %, ảnh mới vào kho tài sản, hoàn tác được); sắp xếp nhóm nút trên thanh công cụ trong Cài đặt (kéo thả hoặc ▲▼, nút "Thứ tự mặc định"; nhóm Hệ thống luôn ở cuối); sổ mẫu 6 bài thực hành kết hợp nhiều tính năng và sheet "Xử lý sự cố" (`nm_notebook/mau.js`, công thức tự vẽ bằng MathJax khi mở). Kiểm thử: `tests/t_notemath_gd7.js` (cần `PDFJS_DIR`, `MATHJAX_FILE` trỏ tới bản tải về để chạy không có mạng; thiếu thì bỏ qua các kiểm tra đó).

#### Kế hoạch ban đầu
| Việc | Mục | Phân hệ con | Cỡ |
|---|---|---|---|
| Nhập PDF làm trang (pdf.js từ cdnjs), giữ đúng khổ trang PDF | 34 | nm_media | M |
| Xuất PNG, PDF theo trang chọn | 35, 36 | nm_media | S |
| Quay bài giảng (ghi trang sổ thành video .webm; trên claude.ai chỉ có hình, không ghi tiếng) | 36 | nm_media | M |
| Xoay, cắt ảnh | 33 | nm_media | S |
| Kéo thả sắp xếp thanh công cụ | 47 | nm_settings | S |
| Bài thực hành mẫu (6 bài như tài liệu), trang Xử lý sự cố | 49, 51 | nm_notebook (sổ mẫu) | M |

## 4. Việc cho các phân hệ khác (để NoteMath không phải làm)

| Phân hệ | Việc còn thiếu so với NoteRenderer | Mục |
|---|---|---|
| Giả lập máy tính | Bất phương trình bậc 2–4 | 41 |
| Giả lập máy tính | Ma trận, vectơ, số phức, hệ cơ số | 44 |
| Giả lập máy tính | Phân phối xác suất, tỉ lệ thức | 43 |
| Giả lập máy tính | Thêm dạng hồi quy (bậc hai, ln, mũ, lũy thừa, nghịch đảo) | 42 |
| Giả lập máy tính | Hằng số, đổi đơn vị, SETUP (Fix, Sci, Norm) | 45 |
| ToánPad | Đối chiếu danh sách hình có sẵn (hình chóp, lăng trụ, nón, trụ, cầu…) với mục 21; nút “Gửi hình sang NoteMath” | 21, 22 |
| ToánPad | Đối chiếu đồ thị (điểm, vectơ, diện tích, tròn xoay, kiểu hiển thị) với mục 23, 24 | 23, 24 |

Đã làm 05/11/2026: ToánPad – Hình không gian theo GeoGebra 3D (khối, lệnh, giao điểm, hình chiếu, thiết diện, khoảng cách, góc, thể tích), tải hình ở mọi thẻ của ToánPad; nút “Gửi sang NoteMath” giữ đúng màu hình SVG.

## 5. Không làm
- Bản quyền, dùng thử 7 ngày (mục 2).
- Cài như ứng dụng, dùng khi mất mạng (PWA của repo noteMath cũ): Phòng Học Số chạy trên claude.ai.
- Mở trực tiếp file Word (.docx): cần bộ chuyển đổi lớn; hướng dẫn lưu thành PDF.
- Ghi tiếng khi quay bài giảng trên claude.ai (trang không được dùng micro); khi mở bằng máy chủ riêng có thể bổ sung sau.

## Bổ sung ngoài 51 mục (09/11/2026, phiên bản 35)

- **Khung bên cạnh**: nút ToánPad, Máy tính trên thanh công cụ (nhóm Hệ thống) mở phân hệ có sẵn của Phòng Học Số ở khung bên phải, chiếm 1/3; NoteMath vẫn ở 2/3 bên trái, không chuyển trang. ToánPad là một khung `toanpad.html` riêng (`#nmTpFrame`); Giả lập máy tính được chuyển nguyên phần `#v-may-tinh` vào khung và trả về chỗ cũ khi đóng, đổi thẻ hoặc rời NoteMath. Mã ở `notemath/start.js` (`DOCK`, `NOTEMATH.dock`), giao diện ở `notemath/view.html` (`#nmSplit`, `#nmDock`).
- **Sơ đồ tư duy** (phân hệ con `nm_mindmap`, phím M): cả sơ đồ là một đối tượng `mindmap`; 5 hình khung (chữ nhật, bo góc, elip, lục giác, đám mây); Tab nhánh con, Enter cùng cấp, F2 sửa chữ, Delete xóa, kéo để dời cả nhánh; định dạng nền, viền, chữ, cỡ, đậm, nghiêng, nét đứt, độ dày viền, màu nhánh cho một nút hoặc cả nhánh con; nhánh cong/thẳng, độ dày nhánh, tự sắp xếp hai bên nút gốc.
- Phiên bản 36: khung bên cạnh chỉ hiện đúng công cụ được bấm (không có thẻ chuyển); định dạng sơ đồ tư duy ở thanh nổi cạnh nhánh đang chọn; chèn ảnh, xuất PNG chọn có nền / không nền.

## Phiên bản 129 (26/12/2026): sửa 38 lỗi sau đợt kiểm tra

Mã lỗi L01 – L38 dùng chung với `plat/tests/t_notemath_loi.js`. Thay đổi đáng nhớ khi làm tính năng mới:

- Loại đối tượng khai báo `styles` (nút nào của thanh chọn có tác dụng), `ownOpacity` (tự vẽ độ mờ), `setColor`, `setWidth` trong `registerType`.
- Sao chép cụm đối tượng dùng `cloneObjects` (giữ liên kết mũi tên – khung), không lặp `cloneObject`.
- `ui.dialog` nhận `validate(giá trị)` (trả về câu báo lỗi thì hộp còn mở), `after` (phần tử thêm dưới các ô), `setup({form, inputs})`.
- Bản khôi phục: `nm_notebook/phuc_hoi.js`; khóa IndexedDB `draft.<phiên>`, localStorage `phs.notemath.draft.<phiên>`.
- Bảng có `data.rh` (chiều cao từng hàng), chữ có `data.wrap`, `data.lines`; sổ cũ không có các khóa này vẫn vẽ như trước.
