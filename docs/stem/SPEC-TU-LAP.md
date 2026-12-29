# Spec: Tự lắp thí nghiệm (đợt 3 của Thí nghiệm STEM)

Ngày soạn: 29/12/2026. Người duyệt: An Yênnn. Tình trạng: **đã duyệt ngày 29/12/2026**, chọn cả năm phương án đề xuất D1 – D5. Tiến độ: `docs/stem/ROADMAP.md`, bước 10 – 16.

Tệp này chi tiết hóa đợt 3 trong `docs/stem/KE-HOACH.md`, theo Hình 3 và Hình 4 của phương án An Yênnn duyệt ngày 27/12/2026. Các hình bên dưới là hình minh họa dựng trên giao diện thật, chưa có trên trang.

## 1. Mục tiêu

- Học sinh nêu được mình muốn tìm hiểu điều gì trước khi lắp.
- Lắp nhầm thì quay lại được, không phải lắp lại từ đầu.
- Biết bài lắp còn thiếu gì trước khi tin vào kết quả.
- Không mất bài đang lắp khi chưa kịp lưu.

## 2. Hiện trạng đo được

Đã thử trên bản dựng của phiên bản 145.

| Mã | Mức | Hiện nay | Cách thử |
|---|---|---|---|
| T1 | Nặng | Bàn IoT chỉ có bo mạch, không nối cảm biến hay máy bơm, chạy đủ một ngày vẫn được chấm **Đạt**. | Công nghệ số → thêm bo mạch → chạy hết một ngày. |
| T2 | Nặng | Bài tự lắp chưa lưu bị xóa mà không hỏi. | Lắp vài thiết bị → Thoát → Tự lắp thí nghiệm → chọn lại nhóm đó. Mở bài dựng sẵn cùng nhóm cũng bị. |
| T3 | Vừa | Mở một bài đã lưu thì bàn của cả bốn nhóm bị thay, không chỉ nhóm của bài đó. | Lắp ở hai nhóm → mở bài đã lưu. |
| T4 | Vừa | Đặt tên bài tự lắp trùng tên bài dựng sẵn thì hiện nhầm Mục đích, Kiến thức, yêu cầu cần đạt của bài dựng sẵn. | Đặt tên “Cầu que kem chịu tải” cho bàn có hộp giữ nhiệt. |
| T5 | Vừa | Nhiều chỗ lắp thiếu không được nhắc: cảm biến sai loại, hai cảm biến chung một cổng, chưa có luật điều khiển… | Bảng ở Phụ lục, cột “Hiện nay”. |
| T6 | Nhẹ | Không có Hoàn tác. Xóa nhầm một thiết bị thì mất cả thông số và dây nối của nó. | Chọn thiết bị → phím Delete. |

T1 đến T4 là lỗi mới phát hiện khi khảo sát, không có trong danh sách lỗi trước đây.

## 3. Các điểm An Yênnn đã chọn (theo phương án đề xuất)

| Số | Câu hỏi | Phương án đề xuất | Phương án khác |
|---|---|---|---|
| D1 | Còn cảnh báo thì có cho chạy không? | **Vẫn cho chạy.** Riêng khi thiếu điều kiện tối thiểu (mục 5.3) thì không kết luận Đạt hay Chưa đạt. | Khóa nút chạy cho tới khi hết cảnh báo. Học sinh không tự khám phá được trường hợp lắp thiếu. |
| D2 | Thẻ kiểm tra hiện cả phần đã đủ hay chỉ phần thiếu? | **Hiện cả hai**, như Hình 4 đã duyệt. Phần đã đủ gộp trong một dòng. | Chỉ hiện phần thiếu, thẻ ngắn hơn. |
| D3 | Hoàn tác và cảnh báo có dùng cho 52 bài dựng sẵn không? | **Có.** Bài dựng sẵn cũng cho thêm bớt thiết bị nên cũng lắp nhầm được. Bài còn nguyên gốc thì không có cảnh báo nào. | Chỉ dùng khi Tự lắp. |
| D4 | Thí nghiệm ảo có thêm Hoàn tác luôn không? | **Chưa.** Thao tác như rót hóa chất, ghi sổ số liệu không quay ngược đúng bản chất thí nghiệm, cần đặc tả riêng. | Làm cùng đợt này, phạm vi lớn hơn nhiều. |
| D5 | Có thêm ô “Nhận xét sau khi chạy” để đối chiếu với điều muốn kiểm tra không? | **Chưa.** Không có trong phương án đã duyệt. | Thêm một ô, lưu cùng bài. |

## 4. Phạm vi

| Làm trong đợt này | Không làm |
|---|---|
| Khai báo thí nghiệm, khung mục đích, lưu cùng bài | Thí nghiệm mới ngoài 52 bài, thiết bị mới |
| Hoàn tác, Làm lại | Nút chỉ chỗ nối, tô sáng cực cần nối |
| Kiểm tra trước khi chạy | Chấm điểm bài tự lắp, gợi ý thiết kế tốt hơn |
| Sửa T1 đến T6 | Đổi công thức mô phỏng, đổi mức chấm đã chốt |
| Bản tiếng Anh cho chữ mới | Đăng nhập, gửi bài cho giáo viên |

## 5. Yêu cầu chi tiết

### 5.1. Khai báo trước khi lắp

![Hình 1](img/tu-lap-1-khai-bao.png)

- Bấm **Tự lắp thí nghiệm** thì mở hộp “Thí nghiệm mới”.
- Cấp học và nhóm hoạt động bắt buộc chọn, vì kho thiết bị mở theo hai mục này. Chưa chọn đủ thì hai nút Bắt đầu lắp, Bỏ qua chưa bấm được.
- Tên (tối đa 80 kí tự), Mục đích và Điều muốn kiểm tra (mỗi ô tối đa 300 kí tự) không bắt buộc. Ô trống có câu ví dụ mờ.
- **Bỏ qua, vào bàn trống**: không lấy chữ ở ba ô. Phía trên bàn còn nút “Ghi mục đích” để ghi sau.
- Phím Esc đóng hộp và trở về danh mục.
- Tên đã ghi được điền vào ô tên bài, dùng luôn khi lưu.
- Đổi sang nhóm khác chưa có khai báo thì không hiện lại hộp, chỉ có nút “Ghi mục đích”. Mỗi nhóm giữ khai báo riêng.

### 5.2. Khi đang lắp

![Hình 2](img/tu-lap-2-dang-lap.png)

- Khung mục đích nằm phía trên bàn, cùng chỗ và cùng kiểu với khung Mục đích của bài dựng sẵn. Ô nào trống thì không hiện dòng đó.
- Nút **Sửa** mở lại hộp ở mục 5.1, không cho đổi cấp và nhóm.
- Khai báo được lưu cùng bài và hiện lại khi mở. Chụp vào NoteMath thì kèm theo Mục đích, Điều muốn kiểm tra.
- Bài đã lưu trước đây không có khai báo vẫn mở được bình thường.
- Bài tự lắp không hiện Kiến thức, yêu cầu cần đạt, dù tên trùng với bài dựng sẵn (sửa T4).
- Trang không tự nhận xét nội dung học sinh ghi.

### 5.3. Kiểm tra trước khi chạy

- Thẻ nằm đầu cột bên phải, cập nhật ngay khi bàn thay đổi. Bàn trống thì không hiện.
- Dòng thiếu có dấu “!” và chữ, không chỉ dựa vào màu. Mỗi dòng nói **thiếu gì**, không nói nối vào cực nào.
- Nhiều hơn 4 dòng thiếu thì hiện 4 dòng đầu và nút “Xem thêm”.
- Không còn thiếu thì ghi “Chưa thấy thiếu dây, nguồn hay cảm biến.” Không ghi “Lắp đúng”, vì trang chỉ kiểm tra phần thiếu, không đánh giá thiết kế.
- Đủ 32 trường hợp ở Phụ lục.
- **Điều kiện tối thiểu ở nhóm Công nghệ số (sửa T1):** phải có ít nhất một cảm biến và một thiết bị được điều khiển cùng nối với bo mạch, kèm một luật dùng đúng hai thiết bị đó. Thiếu thì ghi “Chưa đủ điều kiện để kết luận”, kèm phần còn thiếu.

### 5.4. Hoàn tác, Làm lại

- Hai nút ở đầu thanh công cụ của bàn. Không còn bước nào thì nút mờ đi. Màn hình hẹp chỉ hiện biểu tượng, vẫn có tên nút cho trình đọc màn hình.
- Phím tắt: Ctrl + Z hoàn tác; Ctrl + Y hoặc Ctrl + Shift + Z làm lại; máy Mac dùng phím Command. Đang gõ trong ô chữ thì phím tắt thuộc về ô chữ.
- Giữ 50 bước gần nhất cho mỗi nhóm. Tải lại trang hoặc mở bài khác thì bắt đầu lại từ đầu.

| Hoàn tác được | Không hoàn tác |
|---|---|
| Thêm, xóa, dời, xoay thiết bị | Kết quả và bảng số liệu của lần chạy |
| Nối, xóa dây | Việc lưu, đổi tên, xóa bài đã lưu |
| Đổi thông số (một lần kéo thanh trượt là một bước) | Chữ trong hộp khai báo |
| Thêm, sửa, xóa luật điều khiển | Ảnh đã chụp vào NoteMath |
| Thử thay đổi, Về thông số ban đầu | |

- Xóa một thiết bị rồi hoàn tác thì thiết bị trở lại đúng chỗ, đủ thông số và dây nối.
- Đang chạy mà hoàn tác thì dừng lần chạy trước. Kết quả cũ không còn khớp thì xử lí như khi đổi thông số hiện nay.

### 5.5. Không làm mất bài đang lắp

![Hình 3](img/tu-lap-3-hoi-luu.png)

- Hỏi khi bàn có thiết bị, bài tự lắp đã thay đổi từ lần lưu gần nhất, và học sinh làm một trong ba việc: lắp bài mới ở nhóm đó, mở bài dựng sẵn cùng nhóm, mở bài đã lưu cùng nhóm.
- Ba lựa chọn: **Lưu rồi tiếp tục**, **Không lưu**, **Tiếp tục bài đang lắp**. Chữ trên nút đổi theo việc đang làm. Phím Esc tương đương với tiếp tục bài đang lắp.
- Bộ nhớ đã đủ 40 bài hoặc trùng tên thì dùng cách hỏi hiện có của nút Lưu. Chưa lưu được thì không xóa bàn.
- Mở bài đã lưu chỉ thay bàn của nhóm đó, giữ ba nhóm còn lại (sửa T3).
- Thoát rồi quay lại, đổi nhóm, tải lại trang vẫn giữ bài như hiện nay, không hỏi.

### 5.6. Màn hình nhỏ, giao diện tối, tiếng Anh

![Hình 4](img/tu-lap-4-dien-thoai.png)

- Dùng được từ 390 px đến 1920 px, không cuộn ngang cả trang. Trên điện thoại, hộp khai báo cuộn được bên trong khi bàn phím mở.
- Đúng ở giao diện sáng và tối. Màu lấy từ bộ màu chung.
- Chữ của trang có bản tiếng Anh. Chữ học sinh ghi giữ nguyên, không dịch.

## 6. Cách thực hiện

| Bước | Việc |
|---|---|
| 1 | Sửa T1, T3, T4 kèm ca kiểm thử tái hiện |
| 2 | Hoàn tác, Làm lại |
| 3 | Kiểm tra trước khi chạy, 32 trường hợp |
| 4 | Hộp khai báo, khung mục đích, lưu cùng bài |
| 5 | Hỏi trước khi bỏ bài chưa lưu |
| 6 | Tiếng Anh, hướng dẫn sử dụng, kiểm thử toàn bộ |

Sau khi duyệt, các bước này được đưa vào bảng việc có ô trạng thái như đợt trước. Phát hành lên trang chính là bước riêng, chờ An Yênnn yêu cầu.

## 7. Tiêu chí nghiệm thu

1. Sáu lỗi T1 đến T6 không còn; mỗi lỗi có ca kiểm thử hỏng trên bản 145 và đạt trên bản mới.
2. 52 bài dựng sẵn khi mới mở: không có cảnh báo, kết quả giống hệt bản 145.
3. Cả 32 trường hợp ở Phụ lục báo đúng câu; bổ sung đủ thì cảnh báo mất.
4. Với mỗi thao tác ở cột “Hoàn tác được”: hoàn tác rồi làm lại cho đúng bàn như trước.
5. Lưu, tải lại trang, mở lại: đủ tên, mục đích, điều muốn kiểm tra. Bài lưu từ bản 145 vẫn mở được.
6. Chữ có thẻ HTML gõ vào ba ô chỉ hiện ra là chữ.
7. Bàn của Thí nghiệm ảo không thay đổi hành vi.
8. Đạt ở 390, 820, 1366, 1920 px, sáng và tối, tiếng Việt và tiếng Anh.

## 8. Rủi ro và cách xử lí

| Rủi ro | Cách xử lí |
|---|---|
| Cảnh báo sai làm học sinh sửa một bài đang đúng | Chạy cả 52 bài dựng sẵn ở mọi lần kiểm thử, yêu cầu 0 cảnh báo |
| Bàn dùng chung mã với Thí nghiệm ảo | Tính năng mới chỉ bật cho STEM; chạy lại toàn bộ kiểm thử của Thí nghiệm ảo |
| Hộp khai báo thành một bước phiền | Bỏ qua bằng một lần bấm |
| Khung mục đích đẩy bàn xuống | Tối đa hai dòng ở máy tính; chữ dài thì thu gọn, bấm để xem hết |

## 9. Ghi chú kĩ thuật

- Khai báo lưu trong `s.x` theo nhóm bàn, đi cùng bài qua `saveAs`, `loadSaved`; không đổi khóa đang có.
- T4: tra yêu cầu cần đạt theo `s.x['tpl_'+bàn]`, không theo tên đang hiện.
- Hoàn tác: ảnh chụp trạng thái của một nhóm (thiết bị, dây, thông số), ghi khi `C.on('change')`, gộp các thay đổi liên tiếp của cùng một lần kéo.
- Quy tắc kiểm tra đặt trong một tệp mới của module `stem`, dùng lại `STEMX.oscWaves`, `T[...].read`. Giao diện cũ không thêm tính năng này nhưng không được hỏng.
- Bản thử của 32 quy tắc đã chạy trên trang dựng: mở thật 52 bài, 0 cảnh báo; mỗi quy tắc đều báo ít nhất một lần với bàn lắp thiếu tương ứng.

## Phụ lục. 32 trường hợp cảnh báo

“Hiện nay” là phản hồi của phiên bản 145: **không** (không nhắc), **chung** (chỉ có câu hướng dẫn chung hoặc kết quả trống), **có** (đã nhắc ở chỗ khác, sẽ đưa thêm vào thẻ).

### Mọi nhóm

| Mã | Câu cảnh báo | Hiện nay |
|---|---|---|
| C1 | Hai cực của cùng một thiết bị đang nối với nhau: *(tên thiết bị)*. | không |

### Khám phá, đo lường

| Mã | Câu cảnh báo | Hiện nay |
|---|---|---|
| K1 | Có cảm biến nhưng chưa có bộ thu nhận dữ liệu. | chỉ báo khi bấm ghi |
| K2 | Có bộ thu nhận dữ liệu nhưng chưa có cảm biến. | chung |
| K3 | *(Cảm biến)* chưa nối với bộ thu nhận dữ liệu. | chỉ báo khi bấm ghi |
| K4 | *(Cảm biến)* ở xa sản phẩm nên chỉ đo môi trường xung quanh. | chung |
| K5 | *(Cảm biến)* không đo được đại lượng nào của *(sản phẩm)*. | không |
| K6 | Có hai cảm biến dùng chung một cổng của bộ thu. | không |
| K7 | Nam châm điện chưa có nguồn điện. | có |
| K8 | Mạch nam châm điện chưa kín: cần đủ hai dây nối với nguồn. | có |
| K9 | Biến áp nguồn chưa cấp điện cho thiết bị nào. | không |
| K10 | Biến áp nguồn đang đặt 0 V. | không |
| K11 | Dao động kí chưa nhận được tín hiệu nào. | chung |
| K12 | Kênh *(CH1, CH2)* của dao động kí đã nối dây nhưng không có tín hiệu. | chung |
| K13 | Chưa có dao động kí để xem tín hiệu. | không |
| K14 | Chưa có máy phát tín hiệu. | không |

### Thiết kế, chế tạo

| Mã | Câu cảnh báo | Hiện nay |
|---|---|---|
| M1 | Chưa có động cơ. | chung |
| M2 | Động cơ chưa truyền chuyển động tới bánh xe, tời hoặc vít me. | có |
| M3 | Có bộ phận nối ngược chiều truyền động (trục ra nối với trục ra). | chung |
| M4 | *(Bộ phận)* chưa nối vào bộ truyền động. | chung |

### Lập trình, robot

| Mã | Câu cảnh báo | Hiện nay |
|---|---|---|
| R1 | Có xe robot nhưng chưa có sa bàn đường đi. | có |
| R2 | Có sa bàn nhưng chưa có xe robot. | chung |
| R3 | Có vật cản nhưng chưa có xe robot, sa bàn. | chung |
| R4 | Có vật cản nhưng xe robot chưa bật cảm biến siêu âm. | không |
| R5 | Có tay gắp nhưng chưa có vật cần gắp. | có |
| R6 | Có vật cần gắp nhưng chưa có tay gắp. | chung |

### Công nghệ số

| Mã | Câu cảnh báo | Hiện nay |
|---|---|---|
| I1 | Chưa có bo mạch điều khiển. | chung |
| I2 | Chưa có cảm biến. | chung |
| I3 | Chưa có thiết bị được điều khiển (máy bơm, quạt, đèn, còi, cửa). | chung |
| I4 | *(Thiết bị)* chưa nối với bo mạch. | chung |
| I5 | Có hai thiết bị dùng chung một chân của bo mạch. | không |
| I6 | Chưa có luật điều khiển “Nếu … thì …”. | không |
| I7 | Luật *(số)* dùng thiết bị không còn nối với bo mạch. | chưa thử |
