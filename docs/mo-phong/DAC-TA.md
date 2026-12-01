# Mô tả phân hệ Mô phỏng (bản điều chỉnh lần 2, trình duyệt)

**Áp dụng cho:** Phòng Học Số, https://claude.ai/artifact/BZEC1GLBMDhzcJxmxRMGnS
**Thay thế:** các phần mô tả "phân hệ mô phỏng hiện tượng" trong hai báo cáo *Phân hệ mô phỏng theo GDPT* và *Cấu trúc phân hệ mô phỏng hiện tượng*. Nếu có chỗ mâu thuẫn, tài liệu này được ưu tiên.

## Các quyết định của An Yênnn đã áp dụng

| # | Quyết định | Áp dụng trong tài liệu này |
|---|---|---|
| 1 | Tên phân hệ là **Mô phỏng** | Tên trên thanh phân hệ, tiêu đề trang, huy hiệu `MP` |
| 2 | Trước mắt **không lưu bài trên máy chủ** | Mọi lưu trữ dùng bộ nhớ trình duyệt (`store`, tiền tố `phs.`) và NoteMath; không thêm luật `db` |
| 3 | Các bài **Toán** đang nằm trong Thí nghiệm ảo **chuyển vào Mô phỏng** | Mô phỏng có 5 môn: KHTN, Vật lí, Hóa học, Sinh học, Toán |
| 4 | Mô phỏng **không có mục giáo viên** | Bỏ giao bài, bảng theo dõi lớp, thẻ KHBD, chấm điểm. Giáo viên dùng chung giao diện học sinh và các phân hệ khác |
| 5 | Màu riêng, **không dùng chung màu với ToánPad** | Thêm token mới `--c7` (màu mận), mục 1 |
| 6 | **Tạm ẩn** liên kết với ToánPad và Giả lập máy tính | Không có nút, khung hay lời gọi nào sang hai phân hệ này. Phần CASIO chỉ giữ chỗ trong cấu trúc dữ liệu, tắt bằng cờ (mục 5.7, 7) |
| 7 | Đồng ý đặt công cụ cân bằng phương trình hóa học (`bal`) vào nhóm "Công cụ" của môn Hóa học | Mục 4.1 |
| 8 | Đã có văn bản CT môn Toán (bản Markdown chuyển từ PDF) | Đối chiếu đủ 34 mục Toán, mục 4.3 |

---

## 1. Vị trí trong Phòng Học Số

Thanh phân hệ sau khi thêm Mô phỏng (nhóm và biểu tượng giữ theo kiểu hiện có):

| Nhóm | Phân hệ | Ghi chú |
|---|---|---|
| Học và làm | NoteMath | Ghi chép, nhận ảnh chụp và cấu hình từ Mô phỏng |
| | Soạn đề | Không đổi |
| | **Mô phỏng** *(mới)* | Biểu tượng nét: quỹ đạo quanh hạt nhân. Màu riêng `--c7` (mận), xem bảng màu dưới |
| | Thí nghiệm ảo | Còn Vật lí, Hóa học, Sinh học; Toán chuyển đi |
| | Thí nghiệm STEM | Không đổi về vị trí |
| | ToánPad | Giữ màu `--c4`. **Liên kết với Mô phỏng tạm ẩn** |
| | Video, bài mẫu | Không đổi |
| Công cụ | Giả lập máy tính | **Liên kết với Mô phỏng tạm ẩn** |
| | Phiếu học tập | Không đổi |

**Bảng màu thanh phân hệ sau khi thêm Mô phỏng:**

| Phân hệ | Token | Giao diện sáng | Giao diện tối |
|---|---|---|---|
| NoteMath | `--c1` | #1A63D6 | #5C9BFF |
| Video, bài mẫu | `--c2` | #D2492F | #F07A5F |
| Thí nghiệm ảo | `--c3` | #14946A | #3FBF8A |
| ToánPad | `--c4` | #7448CC | #A88BF2 |
| Thí nghiệm STEM | `--c5` | #BF7608 | #E5A33D |
| Giả lập máy tính | `--c6` | #0B879B | #37BFD0 |
| **Mô phỏng** | **`--c7` (mới)** | **#A8327A** | **#E27AB4** |

Lí do chọn màu mận: không trùng sắc độ với các màu phân hệ đang dùng, tách hẳn khỏi tím của ToánPad và đỏ cam của Video. Chữ trắng trên nền #A8327A có tỉ lệ tương phản khoảng 6:1, đạt mức AA. Token mới phải khai báo đủ ở `:root`, ở khối `prefers-color-scheme: dark` và ở `[data-theme="dark"]`, giống các token `--c1…c6` hiện có.

Đường dẫn: `#mo-phong`. Nền tảng chạy trong artifact nên **chỉ truyền được tên mục `#tên` trơn**, không truyền được tham số. Vì vậy không có "liên kết chia sẻ chứa thông số" như FreeSimulators. Việc mở lại đúng một mô phỏng và đúng thông số làm qua NoteMath và cấu hình đã lưu (mục 5.8).

## 2. Lời giới thiệu trên đầu phân hệ

Đặt trong khối `.vhead`, theo giọng các phân hệ hiện có:

> **Mô phỏng**
> Quan sát hiện tượng, đổi từng đại lượng để thấy mối liên hệ, xem quá trình diễn ra theo thời gian rồi tự giải thích. Có KHTN, Vật lí, Hóa học, Sinh học và Toán. Muốn đo bằng dụng cụ và làm đúng quy trình, dùng phân hệ Thí nghiệm ảo.

Bên phải khối đầu là nút chọn môn (giống `#bdSubj` của Thí nghiệm ảo): **KHTN · Vật lí · Hóa học · Sinh học · Toán**.

## 3. Mô phỏng khác Thí nghiệm ảo ở đâu

Mỗi bài phải qua ba phép thử trước khi xếp vào phân hệ:

| Phép thử | Mô phỏng | Thí nghiệm ảo |
|---|---|---|
| Học sinh có thấy giá trị "đúng" mà không cần dụng cụ đo? | **Có**. Số liệu hiện trực tiếp từ mô hình | **Không**. Chỉ biết qua dụng cụ có giới hạn đo, độ chia, sai số |
| Học sinh tác động vào cái gì? | Biến của mô hình, cấp biểu diễn, thời gian | Dụng cụ, hóa chất, thứ tự thao tác |
| Thế nào là xong bài? | Giải thích được hiện tượng (khung Nhận định – Bằng chứng – Lập luận) | Có số đo hợp lệ, đúng quy trình, có báo cáo |

Những thứ **Mô phỏng không có**: kho dụng cụ, kéo thả lắp ráp, nối dây, quy tắc an toàn phòng thí nghiệm, chấm thao tác, ẩn số, báo cáo thí nghiệm, nộp bài, mục giáo viên.

## 4. Nội dung khi ra mắt và lộ trình nội dung

### 4.1. Chuyển từ Thí nghiệm ảo sang (bản kiểm kê ngày 19/11/2026)

| Môn | Mục chuyển sang | Số mục |
|---|---|---|
| Vật lí | Sóng dừng, giao thoa Young, giao thoa sóng nước, đường sức điện, chùm êlectron trong tụ, êlectron trong từ trường, từ phổ, từ trường dòng thẳng, chuyển động Brown, mô hình phân rã 400 hạt nhân; ném xiên (`proj`); con lắc đơn (`pend`, gắn cờ "mở rộng" vì chương trình không có) | 12 |
| Hóa học | 4 bài nguyên tử – phân tử, cân bằng NO₂/N₂O₄; phần ion và đường pH của `titr`; cân bằng phương trình (`bal`, nhóm "Công cụ", đã duyệt) | 7 |
| Sinh học | Sinh trưởng vi khuẩn, karyotype, Morgan, liên kết giới tính, phả hệ, Hardy – Weinberg, bể thủy sinh, tháp sinh thái, bướm bạch dương, nephron, đáp ứng miễn dịch; lai Mendel (`mend`); tăng trưởng quần thể (`pop`) | 13 |
| Toán | 32 bài trên bàn Toán (5 nhóm: Xác suất; Thống kê; Hình học, đo lường; Hàm số, giải tích; Tài chính, tối ưu, đồ thị) + xác suất thực nghiệm (`prob`) + ước lượng π (`pi`) | 34 |
| **Tổng** | | **66** |

Ở đợt đầu, các mục này **chạy bằng mã cũ trong khung mới** và mang nhãn "Đang chuyển đổi". Từng mục được viết lại theo màn hình chuẩn ở mục 5. Thí nghiệm ảo hiện không có bàn KHTN riêng: các bài KHTN 6–9 nằm rải trong bàn Vật lí, Hóa học, Sinh học. Vì vậy nút chọn môn "KHTN" của Mô phỏng là bộ lọc theo mã YCCĐ lớp 6–9, không phải một nhóm mục riêng.

### 4.2. Viết mới theo chương trình

- Mười hai mô phỏng lõi xoắn ốc THCS – THPT theo báo cáo *Phân hệ mô phỏng theo GDPT*. Hai mục đã có mẫu chạy được: khí và áp suất, nguyên phân / chọn lọc tự nhiên.
- Nửa "Mô phỏng" của các cặp song sinh với Thí nghiệm ảo (57 bài lai). Ưu tiên YCCĐ có hai vế "thực hiện … và giải thích".

### 4.3. Toán: kết quả đối chiếu với CT môn Toán

Nguồn: văn bản CT GDPT 2018 môn Toán (TT 32/2018) do An Yênnn tải lên, dạng Markdown chuyển từ PDF. Bản này **không có số trang trong thân văn bản**, nên vị trí ghi theo lớp, mạch và **số dòng** trong tệp Markdown. Chi tiết đủ 34 mục ở `/home/user/research_notes/Phân hệ thí nghiệm ảo/toan_doi_chieu_ct.md`.

**Căn cứ chương trình cho Mô phỏng Toán.** Tôi đã kiểm tra trực tiếp các câu dưới đây trong tệp.
- Lớp 8 (dòng 661) và Lớp 9 (dòng 706): "Sử dụng được phần mềm mô tả thí nghiệm ngẫu nhiên." Đây là căn cứ trực tiếp cho nhóm Xác suất và hai mục `prob`, `pi`.
- Lớp 11 (dòng 802): "Thực hành sử dụng phần mềm để tạo mô hình thao tác động mô tả giới hạn, mô tả hàm số liên tục". Dòng này cũng có mô hình mô tả đạo hàm và ý nghĩa hình học của tiếp tuyến. Đây là căn cứ cho cát tuyến – tiếp tuyến, cấp số nhân, đường tròn lượng giác.
- Lớp 10 (dòng 739): xem xét sự thay đổi hình dạng của đường khi thay đổi các yếu tố trong phương trình. Đây là căn cứ cho ba đường conic.
- Các mục "Thực hành trong phòng máy tính với phần mềm toán học (nếu nhà trường có điều kiện thực hiện)" có ở mọi lớp 6–12.

**Năm mục phải sửa nhãn lớp trên nền tảng:**

| # | Mục | Nhãn hiện tại | Sửa thành | Căn cứ |
|---|---|---|---|---|
| 2 | Rút hai viên bi không hoàn lại | Toán 11 – Xác suất có điều kiện | **Toán 12** | Lớp 11 chỉ có công thức nhân "cho trường hợp biến cố độc lập" (dòng 825); xác suất có điều kiện ở Lớp 12 (dòng 877) |
| 3 | Gieo đồng xu và xúc xắc | Toán 6, 10 | **Toán 6, 8, 9** | Lớp 10 chỉ có định nghĩa cổ điển (dòng 748–752); thí nghiệm ngẫu nhiên bằng phần mềm ở Lớp 8, 9 (dòng 661, 706) |
| 11 | Lăng trụ, chóp, hình khai triển | Toán 8, 11, 12 | **Toán 7, 8, 11** | Lớp 12 chính khóa chỉ có tọa độ Oxyz (dòng 866–870); lăng trụ đứng ở Lớp 7 (dòng 592) |
| 9 | Phát hiện giá trị ngoại lệ | Toán 10 | **Toán 10, cờ "mở rộng"** | Không có nguyên văn trong CT |
| 34 | Ước lượng π (Monte Carlo) | — | **Toán 8, 9, cờ "mở rộng"** | Không có trong CT; dựa trên "phần mềm mô tả thí nghiệm ngẫu nhiên" |

**Mục cần bổ sung nhãn:**
- #1 hai xúc xắc: Lớp 10 có ví dụ trùng nguyên văn "tổng số chấm … bằng 7" (dòng 749).
- #5 vòng quay: đổi Lớp 7 thành Lớp 6, 8.
- #7 histogram: Lớp 9 (dòng 698).
- #6 biểu đồ hộp và #25 tổng Riemann: phần khái niệm không có trong CT, gắn cờ "mở rộng".
- #26, #27 lãi kép và trả góp: Chuyên đề 12.3 (dòng 900).
- #28, #29, #30 tối ưu: Chuyên đề 12.2.
- #17 ba đường conic: Chuyên đề 10.3 nếu dùng tâm sai.
- #18 phép vị tự: Lớp 8.

Các mục #4, 8, 10, 12, 14, 15, 16, 19–24, 31, 32 đã gắn đúng.

**Hai mục đo bằng giác kế:**
- #13 khớp Hoạt động thực hành Lớp 9 (dòng 708). Ví dụ trong CT là đo khoảng cách có vật cản, chưa phải đo chiều cao. Có thể gắn thêm Lớp 8 (dòng 645).
- #14 khớp nguyên văn Lớp 10 (dòng 730): "xác định chiều cao của vật khi không thể đo trực tiếp".

Cả hai vào Mô phỏng theo quyết định. Màn hình giữ phần đọc giác kế có độ chia 1° để không mất ý nghĩa hoạt động thực hành.

**Thứ tự viết lại 34 mục Toán** (đề xuất, theo mức "có quá trình và tham số"):

| Nhóm | Mục | Kiểu thời gian |
|---|---|---|
| A. Ngẫu nhiên | #33 (gộp #3; #4 và #5 thành lựa chọn dụng cụ gieo), #1, #2, #34 | Theo số lần lặp |
| B. Giới hạn, giải tích | #24, #23, #22, #25 | Theo số bước tiến tới giới hạn |
| C. Theo giai đoạn | #27, #26, #32, #31 | Theo kì hạn / bước thuật toán |
| D. Thay đổi tham số liên tục | #30, #17, #18, #16, #28 gộp #29, #12, #11, #21, #19, #20, #7, #9 | Liên tục |
| E. Đo gián tiếp theo bước | #14, #13 | Theo giai đoạn |
| F. Công cụ tĩnh | #15, #6, #8, #10 | Không có thời gian; xếp cuối, giữ ở nhóm "Công cụ" của môn Toán |

**Ba lưu ý:**
- Một vài ô trong tệp Markdown bị lỗi khi chuyển từ PDF: phân số ở dòng 511, công thức giới hạn ở dòng 788. Khi chép nguyên văn vào nền tảng phải đối chiếu lại với bản PDF.
- Mô phỏng Toán **tự vẽ đồ thị trong sân khấu của mình**, vì liên kết ToánPad đang tạm ẩn. Không dựng một trình vẽ đồ thị tổng quát; chỉ vẽ đúng đồ thị bài cần.
- CT Toán có thành tố năng lực "Sử dụng được máy tính cầm tay, phần mềm, phương tiện công nghệ… để giải quyết một số vấn đề toán học" (dòng 218). Khi bật lại liên kết Giả lập máy tính, đây là căn cứ cho lớp CASIO của Toán.

## 5. Màn hình và chức năng

### 5.1. Màn danh mục

Bố cục khớp cột trái của Thí nghiệm ảo để người dùng không phải học lại:

- **Cột trái:** ô tìm kiếm, rồi danh sách nhóm theo chủ đề của môn đang chọn. Mỗi mục ghi **câu hỏi hiện tượng** (ví dụ "Vì sao bóng bay xẹp trong tủ lạnh?") và một dòng phụ: lớp, cấp biểu diễn, kiểu thời gian.
- **Bộ lọc:** lớp; vai trò so với thí nghiệm thật (thay thế được / bổ trợ); kiểu thời gian. Bộ lọc "có bài CASIO" chỉ thêm khi bật lại liên kết Giả lập máy tính.
- **Huy hiệu:** `MP`; thêm `TNA ↔` nếu mục có cặp bên Thí nghiệm ảo; thêm "Mở rộng" nếu nằm ngoài YCCĐ.

### 5.2. Màn mô phỏng: 9 vùng

Theo mẫu đã dựng, chạy được tại `/home/user/reports/minh-hoa-phan-he.html`:

| Vùng | Nội dung | Ghi chú cho Toán |
|---|---|---|
| 1 | Câu hỏi hiện tượng, YCCĐ nguyên văn, số trang văn bản chương trình | Câu hỏi khám phá ("Gieo bao nhiêu lần thì tần suất ổn định?") |
| 2 | Sân khấu: vĩ mô bên trái, kính lúp vi mô bên phải | "Vi mô" đổi thành **biểu diễn thứ hai**: bảng, hình khai triển, đường tròn lượng giác… |
| 3 | Thanh thời gian: chạy / dừng, bước, tốc độ ×¼ ×1 ×2, tem co giãn thời gian | Dùng cho quá trình lặp: số lần gieo, số khoảng chia, số bước thuật toán |
| 4 | Bảng điều khiển: mỗi biến hiện min / mặc định / max; khóa trong chế độ Dự đoán | |
| 5 | Số đo, đồ thị, bảng: ghi trạng thái, quét tham số | Bảng tần suất, biểu đồ |
| 6 | Thẻ mô hình: phương trình, biến giữ cố định | Công thức, định lí đang dùng |
| 7 | Câu giải thích tiếng Việt sinh từ trạng thái, cảnh báo quan niệm sai | Câu nhận xét theo quy luật ("tần suất dao động quanh 1/6, biên độ giảm khi n tăng") |
| 8 | Khung **Nhận định – Bằng chứng – Lập luận**, mở khi có ít nhất 3 bản ghi | Giữ nguyên |
| 9 | "Mô hình này bỏ qua…", tem tỉ lệ | "Giả thiết của bài": đồng xu cân đối, lãi suất cố định… |

Màn hình chia **ba màn** theo trình tự chương trình Vật lí ("mô tả hiện tượng trước … giải thích … ứng dụng"):
- **Quan sát:** ẩn thẻ mô hình.
- **Giải thích:** mở vi mô, thẻ mô hình, khung lập luận.
- **Vận dụng:** tình huống đời sống và bảng số liệu để học sinh tự xử lí. Nút sang máy CASIO và ToánPad đang tạm ẩn.

Trên điện thoại, các vùng xếp theo thứ tự 1 – 2 – 3 – 4 – 7 – 5 – 6 – 8 – 9.

### 5.3. Hai chế độ

- **Khám phá tự do.**
- **Dự đoán trước:** thanh điều khiển khóa cho tới khi học sinh chọn một dự đoán. Sau khi chạy, so dự đoán với kết quả và hiện cảnh báo quan niệm sai nếu có.

### 5.4. Mức lớp trong cùng một mô phỏng

Một mô phỏng phục vụ nhiều lớp, ví dụ KHTN 8 và Vật lí 12. Ở mức THCS chỉ hiện mô tả định tính, đúng động từ của YCCĐ ("nêu được", "mô tả sơ lược"). Ở mức THPT mở thêm số liệu, công thức và đồ thị.

### 5.5. Bốn cấp biểu diễn

Vĩ mô, vi mô, kí hiệu, đồ thị. Mỗi cấp bật/tắt riêng và mặc định không hiện tất cả cùng lúc, để học sinh không bị quá tải.

### 5.6. Ba kiểu thời gian

- **Liên tục:** khí, sóng, dòng điện, phản ứng.
- **Theo giai đoạn có tên:** nguyên phân, giảm phân, tái bản DNA, synapse.
- **Theo thế hệ:** lai, chọn lọc tự nhiên, quần thể; với Toán là số lần lặp.

### 5.7. Lớp CASIO và ToánPad (bật từ phiên bản 110)

Liên kết bật lại ngày 01/12/2026 theo [docs/lien-ket/SPEC.md](../lien-ket/SPEC.md) (F3, F7). Trước đó (phiên bản 79–109) hai liên kết này tạm ẩn.

- **Nút "Mở trong ToánPad"** (`#mp2TP`, cờ `PHS_FLAGS.mophong_toanpad`): mục Toán gửi đồ thị theo tham số đang chọn; mục Lý / Hóa / Sinh có bảng ghi gửi thống kê hai biến (số thô, kiểu hồi quy, nhãn cột) và các điểm. Cần ít nhất 3 lần ghi. Chuyển sang ToánPad, có nút Quay lại giữ nguyên mục, tham số, các lần ghi.
- **Nút "Xử lí trên máy tính CASIO"** (`#mp2CS`, cờ `PHS_FLAGS.mophong_casio`): học sinh tự nhập số liệu (đúng số đã làm tròn trong bảng) vào chế độ Thống kê hoặc Bảng giá trị. Trang chỉ phím (`bitex:'highlight'`), đọc lại máy (`bitex:'export'`) để đánh ✓ / ✗ từng dòng, rồi kiểm a, b, r học sinh gõ và hỏi về ý nghĩa. Màn ≥ 1280 px: máy ở khung bên phải; màn hẹp: chuyển trang.
- Không có nút ở mức THCS chỉ định tính. Tắt cờ thì không có nút, chữ, khung, tin nhắn nào.
- Vẫn giữ nút **"Sao chép bảng"** và dòng "Số liệu từ mô hình, không có sai số đo".
- Các trường của hợp đồng: `data:{x, y, reg, fn?, ask, creg?}` (Lý / Hóa / Sinh) hoặc `toanpad(p, recs, lv)`, `casio(p, recs, lv)` (Toán), gắn ở `lien_ket.js`.

### 5.8. Lưu và mở lại (chỉ trên máy người dùng)

- **Lưu cấu hình:** bộ thông số và các bản ghi lưu vào `store` với khóa `phs.mophong.saved`, tối đa 40 mục, giống quy ước bài đã lưu của Thí nghiệm ảo.
- **Chụp vào NoteMath:** chèn ảnh sân khấu, bảng số liệu và nội dung khung lập luận vào trang NoteMath đang mở. Ảnh mang "nguồn" (môn, mã mô phỏng, cấu hình) để bấm **"Mở lại ở Mô phỏng"** trong NoteMath, cùng cơ chế "Mở lại ở Thí nghiệm ảo" đang có.
- **Không** lưu lên máy chủ, **không** có liên kết chia sẻ kèm thông số.

### 5.9. Toàn màn hình

Nút phóng sân khấu ra toàn màn hình, chữ lớn hơn, ẩn cột danh mục. Đây là chức năng chung cho mọi người dùng, không phải mục giáo viên. Giáo viên dùng nút này khi chiếu bài cho cả lớp.

## 6. Liên kết với các phân hệ hiện có

| Phân hệ | Mô phỏng gửi / nhận gì | Cơ chế sẵn có trong mã |
|---|---|---|
| NoteMath | Gửi ảnh, bảng, đoạn lập luận; nhận lệnh "Mở lại ở Mô phỏng" | `NOTEMATH.insertText`, `NOTEMATH.dock`, nguồn ảnh kiểu "Mở lại ở Thí nghiệm ảo" (L2622–2643, L12067–12070) |
| ToánPad | **Tạm ẩn.** Không nút, không lời gọi. Giữ chỗ để sau này gửi hàm số và dữ liệu | (khi bật: `TOANPAD.send`, L9661) |
| Giả lập máy tính | **Tạm ẩn.** Không nút, không khung, không tin nhắn `bitex` | (khi bật: `bitex:'highlight'`, `bitex:'export'`, L17342, L17090–17094) |
| Thí nghiệm ảo | Nút "Đo thật trên bàn → Thí nghiệm ảo" ở các mục có cặp; bên kia có nút "Vì sao? → Mô phỏng" | Bảng `twin_id` trong danh mục chung |
| Thí nghiệm STEM | Nút "Nguyên lí → Mô phỏng" ở bài STEM có nguyên lí khoa học | Bảng liên kết, thêm ở GĐ 7 |
| Video, bài mẫu | Nếu có video cùng chủ đề, hiện liên kết "Xem bài mẫu" | Tra theo mã chủ đề |
| Phiếu học tập, Soạn đề | **Mô phỏng không gửi gì sang.** Giáo viên tự chèn ảnh đã chụp qua NoteMath nếu cần | — |

## 7. Kĩ thuật bắt buộc để khớp nền tảng

- Đăng kí như các module hiện có: `window.__MOD['mophong2']`, phụ thuộc `core`; báo lỗi bằng `PHS.err` và `PHS.guard`; vào và rời phân hệ bằng `ONSHOW['mo-phong']` / `ONHIDE['mo-phong']`.
- **Hai ngôn ngữ:** mọi chuỗi qua `I18N.add({...})` và `I18N.t()`. Câu giải thích sinh động cũng phải có bản tiếng Anh.
- **Giao diện sáng/tối:** chỉ dùng token màu của trang (`--surface`, `--ink`, `--accent`, `--c1…c7`), không dùng mã màu cứng. Canvas đọc màu từ token mỗi lần vẽ. Màu nhận diện của phân hệ là `--c7`: thanh phân hệ, viền đầu trang, huy hiệu `MP`.
- **Cờ tính năng:** khai báo `PHS_FLAGS = { mophong_casio:false, mophong_toanpad:false }` trong `core`. Mọi nút, khung và lời gọi sang Giả lập máy tính hay ToánPad đều nằm sau cờ. Khi cờ tắt, trên trang không có dấu vết nào của chúng: không nút mờ, không chú thích "sắp có".
- **Hướng dẫn nhanh:** thêm khóa `'mo-phong'` vào bảng `STEPS` của `TOUR` (L19276): chọn môn, chọn mục, thanh thời gian, cấp biểu diễn, khung lập luận, chụp vào NoteMath.
- **Mô hình dùng chung với Thí nghiệm ảo:** gọi qua `LabCore` (tách ở GĐ 1 của kế hoạch). Không viết mô hình thứ hai cho cùng hiện tượng.
- **Tải khi mở:** mã của Mô phỏng chỉ chạy khi vào `#mo-phong`, để trang đầu không chậm hơn hiện nay.

## 8. Tiêu chí hoàn thành phân hệ

1. Thanh phân hệ có "Mô phỏng". Mở `#mo-phong` không có lỗi console ở cả hai ngôn ngữ, hai giao diện và ba khổ màn hình (1440, 1024, 400 px).
2. Đủ 66 mục chuyển sang. Mục nào đã viết lại thì dùng màn 9 vùng; mục chưa viết lại mang nhãn "Đang chuyển đổi".
3. Mỗi mô phỏng viết lại có ít nhất 5 ca kiểm tra tính tay. Thẻ, bảng và câu giải thích dùng một quy tắc làm tròn. Không hiện kết quả khi trạng thái chưa hợp lệ.
4. Chụp vào NoteMath rồi "Mở lại ở Mô phỏng" khôi phục đúng mục và đúng thông số.
5. Không có thành phần nào thuộc mục giáo viên. Không có lời gọi nào tới kho `db`.
6. Câu chữ YCCĐ của KHTN, Vật lí, Hóa học, Sinh học khớp nguyên văn PDF. YCCĐ Toán khớp tệp CT Toán, đã sửa 5 nhãn lớp ở mục 4.3. Hai ô bị lỗi chuyển đổi (dòng 511, 788) được đối chiếu với PDF trước khi đưa vào.
7. Khi hai cờ `mophong_casio` và `mophong_toanpad` tắt, Mô phỏng không có nút hay lời gọi nào tới Giả lập máy tính và ToánPad. Kiểm bằng cách quét DOM và chặn tin nhắn trong Playwright.
8. Màu `--c7` hiển thị đúng ở giao diện sáng và tối, không trùng màu phân hệ nào khác.

## 9. Điểm còn chờ An Yênnn duyệt

1. **Màu mận `--c7`** (#A8327A sáng / #E27AB4 tối) cho Mô phỏng. Nếu muốn sắc khác, chỉ cần đổi giá trị token, không ảnh hưởng chỗ khác.
2. **Năm chỗ sửa nhãn lớp** của các mục Toán #2, #3, #11, #9, #34 (mục 4.3). Đề xuất sửa luôn khi chuyển sang Mô phỏng ở GĐ 1.
3. **Bốn công cụ tĩnh** #15, #6, #8, #10 (giải tam giác, biểu đồ hộp, biểu đồ đoạn thẳng, biểu đồ quạt). Vẫn giữ trong Mô phỏng, nhóm "Công cụ" của môn Toán, viết lại sau cùng.
