# Spec 1: Góp ý và đánh giá – phía người dùng (`gopy`) — V1

*Ngày 07/12/2026. Áp dụng cho Phòng Học Số bản web công khai trên máy chủ công ty (tên hiển thị BITEX EduHub). Phía máy chủ và trang quản trị: [SPEC-QUAN-TRI-MAY-CHU.md](SPEC-QUAN-TRI-MAY-CHU.md). Quyết định đã chốt: [README.md](README.md). Chỗ nào chưa rõ ghi ở mục 12, chưa tự quyết.*

## 1. Mục tiêu

1. Giáo viên, học sinh gửi được đánh giá cho một hay nhiều phân hệ trong vòng 30 giây, không cần tài khoản.
2. Mỗi góp ý luôn có đối tượng (GV / HS) và khối lớp, để nhóm phát triển biết ý kiến đến từ đâu.
3. Mất mạng không làm mất góp ý: trang giữ lại và tự gửi khi có mạng, gửi lại không tạo bản trùng.
4. Không thu thông tin định danh người gửi.

### Câu chuyện người dùng

- Là học sinh lớp 8 đang ở Thí nghiệm ảo, tôi bấm **Góp ý**. Hộp mở, phân hệ đã chọn sẵn Thí nghiệm ảo. Tôi chọn Học sinh, lớp 8, 4 sao, Báo lỗi, ghi “Kéo dây vào ampe kế bị lệch”, bấm **Gửi góp ý**. Trang báo “Đã gửi 1 góp ý. Cảm ơn bạn!”.
- Là giáo viên dạy lớp 11, tôi muốn khen ToánPad và báo lỗi Mô phỏng trong một lần. Điền mục 1 (Mô phỏng), bấm **+ Thêm phân hệ**, chọn ToánPad, 5 sao, Khen ngợi, rồi bấm **Gửi 2 góp ý**. Lần sau mở hộp, ô Bạn là và Khối đang dạy đã điền sẵn.
- Là học sinh ở phòng máy mất mạng, tôi vẫn gửi được. Trang báo góp ý đã lưu trên máy, nút Góp ý có chấm vàng. Khi có mạng, trang tự gửi và báo đã gửi.

## 2. Phạm vi

**Trong phạm vi:** nút Góp ý, hộp góp ý (phương án A), hàng đợi ngoại tuyến (chỉ phiếu chưa gửi được), gọi API `POST /api/feedback`, song ngữ Việt / Anh, sáng / tối, điện thoại, khả năng tiếp cận, kiểm thử phía trình duyệt.

**Ngoài phạm vi:** máy chủ, cơ sở dữ liệu, trang quản trị (Spec 2); ảnh đính kèm; trả lời người gửi (người gửi ẩn danh nên không có kênh phản hồi); sửa mã bản giả lập máy tính của BITEX.

## 3. Khái niệm

- **Phiếu góp ý** (`batch`): một lần bấm Gửi. Gồm **phần chung** (đối tượng, khối lớp) và **1 đến 10 mục**.
- **Mục** (`item`): đánh giá cho **một phân hệ**: số sao, loại, nhận xét. Một phân hệ chỉ có một mục trong một phiếu.
- Máy chủ lưu **mỗi mục một dòng**, các dòng cùng phiếu có chung `batch_id`. Thống kê tính theo mục.

## 4. Nút Góp ý

- Vị trí: trong `.rfoot` của `aside#rail`, đứng **trước** `#setBtn`; cùng kiểu `.rset` (biểu tượng 22 px + chữ 11 px). Trên điện thoại (≤ 900 px) nằm trong danh sách mở bằng `#menuBtn`, cùng chỗ với Hướng dẫn và Cài đặt.
- Thuộc tính: `id="fbBtn"`, `type="button"`, `aria-haspopup="dialog"`, `aria-controls="fbDlg"`. Chữ “Góp ý” / “Feedback”.
- Biểu tượng: bong bóng hội thoại có ngôi sao, SVG nét, `stroke="currentColor"`, `stroke-width="1.8"` như các biểu tượng trên thanh. Không dùng emoji.
- Hàng đợi còn phiếu chưa gửi: chấm 8 px màu `--warn` ở góc trên phải biểu tượng, `title` “Còn {n} góp ý chưa gửi”.
- Không có phím tắt (tránh trùng phím của Giả lập máy tính, NoteMath).

## 5. Hộp góp ý (phương án A)

### 5.1 Khung

- `<dialog id="fbDlg">` mở bằng `showModal()`, giữa màn hình, rộng tối đa 560 px, cao tối đa 88 vh, phần thân cuộn bên trong, đầu và chân hộp đứng yên.
- ≤ 600 px: tấm trượt từ dưới lên, rộng hết màn hình, bo hai góc trên, lề trong 16 px; nút Gửi dính ở chân.
- Tiêu đề: “Góp ý cho BITEX EduHub” / “Feedback for BITEX EduHub”. Dòng phụ: “Ý kiến của bạn giúp chúng tôi sửa lỗi và cải thiện nội dung.”
- Hộp chỉ có phần gửi góp ý, không có thẻ (bỏ thẻ “Góp ý của tôi” theo quyết định của giáo viên ngày 08/12/2026). Còn phiếu đang chờ gửi thì đầu thân hộp có dòng “Còn {n} góp ý chưa gửi được, sẽ tự gửi khi có mạng.” kèm nút **Gửi lại ngay**.
- Mở hộp: tiêu điểm vào nhóm **Bạn là** (đã điền sẵn thì vào ô Mức hài lòng của mục đang mở). Đóng hộp: trả tiêu điểm về `#fbBtn`.
- Đóng bằng Esc, nút Đóng, bấm nền mờ: **giữ nháp cả phiếu** (mọi mục).
- Màu: hộp dùng màu nhấn chung của trang (`--accent`), không theo màu phân hệ đang mở.
- Làm nổi bật (giáo viên chọn phương án A + C, 08/12/2026), màu cố định của hộp, không theo màu phân hệ:
  - **A – đầu hộp**: dải chuyển màu xanh #1F5FD1 → #123E86 (tối #1D4FA8 → #132E66), ô biểu tượng góp ý 44 px nền trắng mờ, tiêu đề, dòng phụ và nút đóng chữ trắng (tương phản ≥ 4,5 : 1 với cả hai đầu dải).
  - **C – mức hài lòng**: sao 36 px trên ô nền vàng nhạt (vàng #F59F00 pha 11 % vào `--surface`), sao đã chọn tô vàng; chữ mức (“Hài lòng”…) 15 px đậm màu #9A4F00 (tối #F7C25C), tương phản ≥ 4,5 : 1 với nền ô.
  - **C – loại góp ý**: mỗi nút có chấm màu 8 px: Báo lỗi đỏ, Đề xuất tính năng xanh, Nội dung chưa đúng cam, Khen ngợi xanh lá; nút đang chọn thì chấm cùng màu chữ của nút. Chế độ tương phản cao (`forced-colors`) giữ chấm, đầu hộp thêm viền dưới.

### 5.2 Phần chung của phiếu (một lần, ở đầu hộp)

| # | Nhãn VI / EN | Điều khiển | Giá trị gửi | Bắt buộc | Mặc định |
|---|---|---|---|---|---|
| C1 | Bạn là / You are | 2 nút chọn (radiogroup): Giáo viên, Học sinh | `gv` \| `hs` | Có | Lần trước (`store 'fb.role'`) |
| C2 | Khối lớp / Grade (GV: Cấp đang dạy / School level you teach) | `<select>` theo đối tượng – HS: 6, 7, 8, 9, 10, 11, 12, Khác; GV: THCS, THPT (giáo viên quyết định 08/12/2026). Đổi đối tượng thì khối không còn trong danh sách bị bỏ, phải chọn lại | HS `'6'`…`'12'` \| `khac`; GV `thcs` \| `thpt` | Có | Lần trước (`store 'fb.grade'`) |
| C3 | (ẩn) `website` | `<input>` bẫy máy gửi rác: ngoài màn hình, `tabindex="-1"`, `autocomplete="off"`, `aria-hidden="true"` | phải rỗng | — | rỗng |

### 5.3 Mỗi mục

| # | Nhãn VI / EN | Điều khiển | Giá trị gửi | Bắt buộc | Mặc định |
|---|---|---|---|---|---|
| M1 | Phân hệ / Module | `<select>` theo mục 5.5, **chỉ liệt kê phân hệ chưa có trong phiếu** | mã phân hệ | Có | Mục 1: phân hệ đang mở (`curView`; không có trong danh sách thì `khac`). Mục sau: trống |
| M2 | Mức hài lòng / Rating | 5 sao (radiogroup; ← → đổi, rê chuột xem trước). Chú thích dưới sao: 1 Rất chưa hài lòng · 2 Chưa hài lòng · 3 Bình thường · 4 Hài lòng · 5 Rất hài lòng | 1–5 | Có | Chưa chọn |
| M3 | Loại góp ý / Type | 4 nút chọn: Báo lỗi · Đề xuất tính năng · Nội dung chưa đúng · Khen ngợi | `loi` \| `de-xuat` \| `noi-dung` \| `khen` | Có | Chưa chọn |
| M4 | Nhận xét (không bắt buộc) / Comment (optional) | `<textarea>` 3 dòng, tự giãn tới 8 dòng, `maxlength="1000"`, bộ đếm “{n}/1000” | chuỗi đã cắt khoảng trắng đầu / cuối | Không | Nháp |

Gợi ý trong ô nhận xét đổi theo loại:

| Loại | Gợi ý |
|---|---|
| Báo lỗi | Bạn đã làm gì, điều gì xảy ra, bạn mong đợi điều gì? |
| Nội dung chưa đúng | Chỗ nào chưa đúng (bài, mục, câu) và nên sửa thế nào? |
| Đề xuất tính năng | Bạn muốn có thêm gì, dùng vào việc gì? |
| Khen ngợi | Điều gì bạn thấy hữu ích? |
| Chưa chọn loại | Không ghi họ tên, số điện thoại hay thông tin cá nhân. |

### 5.4 Thao tác với mục

- **+ Thêm phân hệ** (`.btn`, dưới mục cuối): thêm mục mới và mở mục đó, thu gọn các mục khác, tiêu điểm vào ô Phân hệ của mục mới. Phiếu đủ 10 mục thì ẩn nút, hiện dòng “Phiếu đã có đủ các phân hệ.”
- Chỉ **một mục mở** tại một thời điểm (dạng accordion).
- **Mục thu gọn** là một dòng: tên phân hệ · số sao · loại · 40 ký tự đầu của nhận xét · nút **Sửa** · nút **Xóa mục** (biểu tượng ✕, `aria-label` “Xóa mục {tên phân hệ}”). Mục còn thiếu trường bắt buộc có nhãn đỏ “Chưa xong”.
- Phiếu chỉ còn 1 mục thì ẩn nút Xóa mục.
- Nút gửi đổi nhãn: **Gửi góp ý** (1 mục) / **Gửi {n} góp ý** (≥ 2 mục). Đang gửi: `disabled`, chữ “Đang gửi…”.
- Dòng quyền riêng tư dưới nút Gửi: “Góp ý ẩn danh: không thu tên, email hay địa chỉ IP.” kèm liên kết **Xem chi tiết** mở trang chính sách (đường dẫn do máy chủ cung cấp, mục 9).

### 5.5 Danh sách phân hệ (10 mục)

| Mã | Tên VI | Tên EN |
|---|---|---|
| `notemath` | NoteMath | NoteMath |
| `soan-de` | Soạn đề | Test builder |
| `mo-phong` | Mô phỏng | Simulations |
| `phan-tu` | Cấu trúc phân tử | Molecular structure |
| `thi-nghiem` | Thí nghiệm ảo | Virtual lab |
| `stem` | Thí nghiệm STEM | STEM lab |
| `toan` | ToánPad | MathPad |
| `video` | Video, bài mẫu | Videos, sample lessons |
| `may-tinh` | Giả lập máy tính | Calculator emulator |
| `khac` | Chung / Khác | General / Other |

- **Không có `phieu`** (Phiếu học tập). Đang ở `#phieu` (nay mở NoteMath) thì `curView` là `notemath`; nếu `curView` không thuộc danh sách thì mục 1 lấy `khac`.
- Phân hệ không có trên trang (module tắt hoặc lỗi) vẫn hiện trong danh sách, để người dùng báo được “phân hệ không mở được”.
- Tên EN lấy theo bản dịch đang có trong trang nếu khác bảng trên.

### 5.6 Kiểm tra trước khi gửi

- Thiếu trường bắt buộc (phần chung hoặc bất kỳ mục nào): không gửi; **mở mục thiếu đầu tiên**; dòng đỏ “Vui lòng chọn {tên trường}.” ngay dưới từng trường thiếu; `aria-invalid="true"`; tiêu điểm vào trường thiếu đầu tiên; mục thu gọn còn thiếu có nhãn “Chưa xong”.
- Mục **cuối** hoàn toàn trống (chưa chọn sao, loại, chưa viết gì) được bỏ qua khi gửi, không tính là lỗi.
- Bộ đếm ký tự đổi màu `--bad` khi ≥ 950.
- Gửi thành công thì nút Gửi khóa 30 giây (có đếm ngược). Đây chỉ là tiện ích; chặn thật ở máy chủ.

### 5.7 Không lưu góp ý đã gửi (thay cho thẻ Góp ý của tôi, 08/12/2026)

- Máy người dùng **không lưu** góp ý đã gửi: gửi thành công (kể cả gửi bù) thì phiếu bị xóa khỏi `fb.batches`; máy chủ trả `400` cho phiếu gửi bù thì phiếu cũng bị xóa (ghi sổ lỗi `PHS.err('gopy', …)`).
- Chỉ giữ tạm phiếu **chưa gửi được** (mất mạng, máy chủ lỗi, chưa thiết lập nơi nhận) để tự gửi lại.
- Vẫn nhớ: nháp đang viết dở (`fb.draft`), đối tượng và khối lần trước (`fb.role`, `fb.grade`).
- Dữ liệu của bản trước (phiếu `sent`, `rejected` trong `fb.batches`) được dọn một lần khi nạp trang (`GOPY_LOGIC.queueOnly`). Giáo viên đã nhớ khối kiểu lớp (vd. `'11'`) thì ô Cấp đang dạy để trống.

### 5.8 Thông báo (nguyên văn)

| Tình huống | VI | EN |
|---|---|---|
| Thành công | Đã gửi {n} góp ý. Cảm ơn bạn! | Sent {n} feedback item(s). Thank you! |
| Thiếu trường | Vui lòng chọn {tên trường}. | Please choose {field}. |
| Mục chưa xong | Chưa xong | Incomplete |
| Đủ phân hệ | Phiếu đã có đủ các phân hệ. | All modules are already in this form. |
| Vào hàng đợi | Chưa gửi được (mất mạng hoặc máy chủ bận). Góp ý đã lưu trên máy này và sẽ tự gửi khi có mạng. | Couldn't send yet. Your feedback is saved on this device and will be sent automatically when you're back online. |
| Gửi bù xong | Đã gửi {n} góp ý đang chờ. | Sent {n} pending feedback item(s). |
| 429 thiết bị | Bạn vừa gửi góp ý. Vui lòng thử lại sau {s} giây. | You just sent feedback. Please try again in {s} seconds. |
| 429 trong ngày | Hôm nay đã có nhiều góp ý từ máy này. Vui lòng gửi tiếp vào ngày mai. | This device has sent a lot of feedback today. Please continue tomorrow. |
| 400 | Một số thông tin chưa hợp lệ, vui lòng kiểm tra lại. | Some fields are invalid. Please check and try again. |
| Chưa cấu hình | Nơi nhận góp ý chưa được thiết lập. Góp ý đã lưu trên máy này. | The feedback service isn't set up yet. Your feedback is saved on this device. |

Thông báo hiện trong vùng `aria-live="polite"` của hộp; thông báo gửi bù khi hộp đóng dùng `toast()`.

### 5.9 Lời mời góp ý chủ động

Quyết định ngày 07/12/2026: **sau 3 lần mở trang** thì trang chủ động mời góp ý. Hướng dẫn lần đầu (`tour`) **không** có bước Góp ý.

- **Lần mở trang** = một lần tải trang (tải mới hoặc tải lại `index.html`), không tính chuyển phân hệ bằng `#hash` trong cùng lần tải. Đếm ở `store 'fb.opens'`, tăng 1 mỗi lần tải trang.
- Lời mời hiện ở **lần mở thứ 3** (`fb.opens` đạt 3), sau khi trang mở được 20 giây và người dùng không đang thao tác (không có hộp thoại nào đang mở, hướng dẫn lần đầu không đang hiện).
- Hình thức: thẻ nhỏ không chặn thao tác, gắn cạnh nút `#fbBtn` (trên điện thoại: dải ở đáy màn hình), `role="dialog"` không modal, `aria-live="polite"`. Không làm mờ nền, không lấy tiêu điểm.
- Nội dung: “Bạn thấy BITEX EduHub thế nào? Hãy dành 30 giây góp ý để chúng tôi làm tốt hơn.” / “How is BITEX EduHub working for you? Take 30 seconds to share feedback.”
- Ba nút:
  - **Góp ý ngay** → mở hộp góp ý (mục 5), mục 1 là phân hệ đang mở; đặt `fb.ask = 'done'`.
  - **Để sau** → ẩn thẻ; hỏi lại khi `fb.opens` tăng thêm 3 lần nữa (tức lần mở thứ 6, 9…), tối đa 2 lần nhắc lại; đặt `fb.ask = {next: <số lần mở>, left: <số lần còn lại>}`.
  - **Không hỏi lại** → ẩn thẻ, `fb.ask = 'never'`.
- Bấm ✕ hoặc Esc khi thẻ có tiêu điểm = **Để sau**.
- Không hiện lời mời khi: đã gửi ít nhất một phiếu thành công trên máy này (`fb.ask = 'done'` đặt lúc nhận `201`), `fb.ask = 'never'`, chưa cấu hình nơi nhận (mục 7), không dùng được `localStorage`, đang chạy kiểm thử tự động (`navigator.webdriver`) trừ khi `localStorage 'phs.fb.test' = '1'` (giống module `tour`).
- Mỗi lần tải trang hiện tối đa một lần; lời mời tự ẩn khi người dùng mở hộp góp ý bằng nút `#fbBtn`.

## 6. Hàng đợi ngoại tuyến và lưu cục bộ

Khóa lưu qua `store` (tiền tố `phs.` sẵn có):

| Khóa | Nội dung |
|---|---|
| `fb.role`, `fb.grade` | Lựa chọn lần trước |
| `fb.opens` | Số lần mở trang (mục 5.9) |
| `fb.ask` | Trạng thái lời mời: không có · `{next, left}` · `'done'` · `'never'` |
| `fb.device` | UUID ngẫu nhiên của trình duyệt, tạo một lần; chỉ dùng để máy chủ giới hạn tần suất, không gắn với người |
| `fb.draft` | Phiếu chưa gửi: `{items:[{view, stars, type, text}], open}` |
| `fb.batches` | Chỉ phiếu đang chờ gửi: `{batch_id, role, grade, lang, app_version, items:[{id, view, stars, type, body}], state:'queued', tries, lastTry, until, at}`; gửi được hoặc bị `400` thì xóa |

- Bấm Gửi thì phiếu được **đóng băng một lần**: `batch_id` và `id` từng mục tạo bằng `crypto.randomUUID()` (dự phòng: UUID v4 từ `crypto.getRandomValues`). Gửi lại luôn dùng **cùng các mã**, máy chủ không tạo bản trùng.
- Gửi bù chạy khi: tải trang (sau 3 giây), sự kiện `online`, mở hộp góp ý, bấm Gửi lại ngay.
- Gửi lần lượt từng phiếu; dừng ngay khi gặp `429` hoặc lỗi mạng. Phiếu bị `400` → xóa khỏi hàng đợi, không thử lại.
- Lùi thời gian: không thử lại một phiếu trước `lastTry + min(2^tries, 60)` phút, trừ khi bấm Gửi lại ngay.
- Không dùng được `localStorage` (chế độ riêng tư chặn): vẫn gửi trực tiếp; không có nháp, hàng đợi; không báo lỗi. Mọi lần đọc / ghi bọc `try/catch`.

## 7. Hợp đồng gọi API (phía trình duyệt)

Chi tiết xử lý ở Spec 2 mục 4.1. Phần trình duyệt cần biết:

- Địa chỉ: `PHS_CONFIG.feedback.endpoint`, mặc định `'/api/feedback'` (cùng nguồn với trang, không cần CORS). `PHS_CONFIG.feedback.enabled === false` hoặc không có `PHS_CONFIG` mà trang mở từ `file://` → coi là **chưa cấu hình**: lưu hàng đợi, báo “chưa thiết lập”, không gọi mạng.
- Yêu cầu: `POST`, `Content-Type: application/json`, `credentials: 'omit'` (không gửi cookie), hẹn giờ 10 giây (`AbortController`).

```json
{
  "batch_id": "a71e…-uuid",
  "role": "hs",
  "grade": "8",
  "lang": "vi",
  "app_version": "116",
  "device": "8c1d…-uuid",
  "website": "",
  "items": [
    { "id": "3f6c…", "view": "thi-nghiem", "stars": 4, "type": "loi",  "body": "Kéo dây nối vào ampe kế bị lệch" },
    { "id": "9b20…", "view": "toan",       "stars": 5, "type": "khen", "body": "" }
  ]
}
```

- `lang`: `I18N.lang()` (`vi` | `en`). `app_version`: số phiên bản ghi lúc dựng trang (build.py chèn; chưa có thì chuỗi rỗng).
- Không gửi: `User-Agent` tự thêm (trình duyệt tự gửi tiêu đề, máy chủ chỉ suy nhóm thô), tên, email, địa chỉ trang đang mở.

| Mã trả về | Thân | Trình duyệt làm |
|---|---|---|
| `201` | `{ok:true, batch_id, count}` | Không lưu phiếu (gửi bù: xóa khỏi hàng đợi), xóa nháp, báo thành công, đóng hộp sau 1,5 giây |
| `400` | `{error:"invalid", fields:["grade","items[1].stars"]}` | Báo 400; nếu gửi trực tiếp thì mở mục có lỗi theo `fields`, giữ nội dung; nếu gửi bù thì xóa phiếu khỏi hàng đợi |
| `403` | `{error:"forbidden"\|"captcha"}` | Coi như lỗi máy chủ: giữ trong hàng đợi, ghi `PHS.err('gopy', …)` |
| `413` | `{error:"too_large"}` | Như `400` |
| `429` | `{error:"rate_limited", scope:"device"\|"ip"\|"day", retry_after}` | Báo theo `scope`; giữ nội dung; hàng đợi chờ tới `retry_after` |
| `5xx`, hết giờ, lỗi mạng | — | Vào hàng đợi, báo “Chưa gửi được…” |

## 8. Tích hợp vào mã nguồn

### 8.1 Module mới `plat/modules/gopy/`

| Tệp | Nội dung |
|---|---|
| `module.json` | `id: "gopy"`, `deps: ["core"]`, `order` sau `tour`, `tests: ["tests/t_gopy.js", "tests/t_gopy.mjs"]` |
| `logic.js` | Hàm thuần `window.GOPY_LOGIC`: kiểm tra phiếu, dựng thân yêu cầu, bỏ mục cuối trống, lịch lùi thời gian, cắt hàng đợi 50 phiếu. Chạy được trong Node |
| `gopy.js` | Nút, hộp thoại, hàng đợi, gọi API. Xuất `window.GOPY = {open(view?), flush(), pending()}` |
| `view.html` | Khối `<dialog id="fbDlg">` và CSS của hộp; chỉ dùng token sẵn có (`--surface --ink --muted --line --accent --bad --warn --good --r --r-card`) |
| `en.js` | `I18N.add({...})` mọi câu ở mục 5 |

- Nút `#fbBtn` do `gopy.js` chèn vào `.rfoot` trước `#setBtn` lúc khởi động (không sửa `shell.html`), để tắt module (`"tat": true`) là mất nút, không để lại dấu vết.
- Khởi động bọc trong `PHS.guard('gopy', …)`: lỗi của module này không làm dừng phân hệ khác.
- Dùng lại: `$`, `$$`, `esc`, `store`, `toast`, `I18N.add/t/lang/on`, `curView`, `PHS.err/guard`. Dữ liệu người dùng hiển thị bằng `textContent` hoặc `esc()`, không đưa vào `innerHTML` thô.
- Cấu hình: `window.PHS_CONFIG.feedback = {endpoint, enabled, privacyUrl}` do máy chủ chèn vào trang (Spec 2 mục 9.2). Thiếu thì dùng mặc định ở mục 7.
- Hướng dẫn lần đầu (`tour`) **không** thêm bước Góp ý (quyết định 07/12/2026); không sửa module `tour`, `t_tour.js`. Lời mời góp ý chủ động ở mục 5.9 do `gopy.js` tự lo, chỉ đọc trạng thái hướng dẫn (đang hiện hay không) để tránh hiện chồng.

### 8.2 Giả lập máy tính

Bản giả lập fx-580VN X của BITEX có nút góp ý riêng (`#feedback-open`, biểu mẫu Netlify). Trên máy chủ công ty biểu mẫu đó không gửi được. Đề xuất: khi khung `emu/<model>/index.html` đã nạp (cùng nguồn), chèn CSS `#feedback-open{display:none!important}` vào tài liệu của khung để dồn góp ý về nút chung; không sửa tệp của BITEX. **[Câu hỏi Q2]**

### 8.3 Song ngữ, khả năng tiếp cận, hiển thị

- Mọi câu qua `I18N`; dữ liệu gửi luôn là **mã** (`gv`, `loi`…), không gửi chữ hiển thị.
- WCAG 2.1 AA: nhãn cho mọi điều khiển, radiogroup có `aria-labelledby`, tương phản ≥ 4,5 : 1 ở sáng và tối, vùng chạm ≥ 44 px trên điện thoại, dùng được hoàn toàn bằng bàn phím.
- Đúng ở giao diện sáng / tối (`THEME`), rộng 360 px không cuộn ngang.
- Văn phong theo CLAUDE.md: câu hoàn chỉnh, không emoji.

## 9. Quyền riêng tư (phía trình duyệt)

- Trình duyệt không gửi tên, email, địa chỉ trang, nội dung sổ / đề / bài làm.
- `fb.device` là số ngẫu nhiên, không suy ra người; người dùng xóa bằng cách xóa dữ liệu trang.
- Nhắc trong ô nhận xét: không ghi họ tên, số điện thoại (mục 5.3).
- Văn bản chính sách và thời hạn lưu: Spec 2 mục 8.

## 10. Tiêu chí nghiệm thu

Chạy trên trang dựng (`dist/`) với máy chủ giả trả mã theo ý muốn (Playwright chặn `route('/api/feedback')`).

| Mã | Ca | Kết quả mong đợi |
|---|---|---|
| TC-U1 | Mở hộp khi đang ở Thí nghiệm ảo | Mục 1 có Phân hệ = Thí nghiệm ảo; tiêu điểm ở Bạn là |
| TC-U2 | Mở hộp khi đang ở `#phieu` hoặc trang lạ | Mục 1 là NoteMath (hoặc Chung / Khác); danh sách không có Phiếu học tập |
| TC-U3 | Bấm Gửi khi thiếu Bạn là và sao | Không gọi mạng; 2 lỗi hiện đúng trường; tiêu điểm vào trường thiếu đầu tiên |
| TC-U4 | Gửi hợp lệ, máy chủ `201` | Thân yêu cầu đúng mục 7; báo thành công; máy không lưu phiếu (`fb.batches` trống); nháp bị xóa |
| TC-U5 | Gửi khi mất mạng | Phiếu Đang chờ gửi; chấm trên nút; bật mạng → tự gửi, `batch_id` và `id` giữ nguyên |
| TC-U6 | Máy chủ `429 retry_after=25 scope=device` | Báo đếm 25 giây; nội dung giữ nguyên |
| TC-U7 | Máy chủ `400 fields=["items[1].stars"]` | Mục 2 mở, báo thiếu sao; nội dung giữ nguyên |
| TC-U8 | Lần mở sau | Bạn là / Khối lớp điền sẵn lần trước |
| TC-U9 | Dữ liệu bản trước có phiếu `sent`, `rejected`, `queued` | Chỉ còn phiếu `queued`; hộp báo “Còn 1 góp ý chưa gửi được…”; Gửi lại ngay gửi được thì xóa. Giáo viên: Cấp đang dạy chỉ THCS, THPT |
| TC-U10 | Chuyển English | Mọi chữ trong hộp đổi; giá trị gửi vẫn là mã |
| TC-U11 | 360 px, giao diện tối, chỉ dùng bàn phím | Dùng được hết, không cuộn ngang, tương phản đạt |
| TC-U12 | `PHS_CONFIG.feedback.enabled=false` | Lưu cục bộ, báo chưa thiết lập, không gọi mạng, không lỗi console |
| TC-U13 | Điền mục 1, bấm + Thêm phân hệ | Mục 1 thu gọn; mục 2 mở, ô Phân hệ không có phân hệ của mục 1 |
| TC-U14 | Phiếu 3 mục, mục 2 thiếu sao, bấm Gửi | Không gửi; mục 2 mở, báo thiếu sao |
| TC-U15 | Mục cuối hoàn toàn trống, bấm Gửi | Gửi 2 mục; nút ghi “Gửi 2 góp ý” trước khi bấm |
| TC-U16 | Xóa mục giữa; còn 1 mục | Còn đúng các mục khác; nút Xóa mục của mục cuối cùng bị ẩn |
| TC-U17 | Đủ 10 mục | Nút + Thêm phân hệ ẩn, hiện “Phiếu đã có đủ các phân hệ.” |
| TC-U18 | Đóng hộp khi phiếu có 3 mục, tải lại trang, mở lại | Cả 3 mục còn nguyên |
| TC-U19 | Chặn `localStorage` (ném lỗi) | Vẫn gửi được; không lỗi console |
| TC-U20 | Module `gopy` tắt (`"tat": true`) | Không có nút, hộp, yêu cầu mạng nào; các kiểm thử khác không đổi |
| TC-U21 | Module `gopy` bị chèn lỗi (`build.py --iso`) | Chỉ mất nút Góp ý; các phân hệ khác chạy |
| TC-U22 | Tải trang lần 1, 2 (`phs.fb.test='1'`) | Không có lời mời |
| TC-U23 | Tải trang lần 3, chờ 20 giây | Lời mời hiện cạnh `#fbBtn`, không lấy tiêu điểm, vẫn thao tác được phân hệ; hướng dẫn lần đầu không có bước Góp ý |
| TC-U24 | Bấm Để sau ở lần 3 | Không mời ở lần 4, 5; mời lại ở lần 6 và 9; không mời từ lần 10 |
| TC-U25 | Bấm Không hỏi lại; hoặc đã gửi góp ý thành công trước lần 3 | Không mời nữa |
| TC-U26 | Bấm Góp ý ngay khi đang ở Mô phỏng | Hộp mở, mục 1 là Mô phỏng; không mời nữa |

Kiểm thử hàm thuần `tests/t_gopy.mjs` (node --test): kiểm tra phiếu, bỏ mục cuối trống, không trùng phân hệ, lịch lùi thời gian, cắt 50 phiếu, dựng thân yêu cầu, lịch lời mời (lần mở 3, Để sau → 6, 9, rồi thôi). Chạy lại `t_iso.py` vì có module mới.

## 11. Thứ tự làm

1. `logic.js` + `t_gopy.mjs`.
2. `view.html`, `gopy.js`, `en.js` với máy chủ giả → TC-U1…U21.
3. Ghép với máy chủ thử của công ty (Spec 2) → chạy lại TC-U4…U7 trên máy chủ thật.
4. Cập nhật CLAUDE.md (bảng Module, lệnh kiểm thử), `docs/VIEC-CON-LAI.md`.

## 12. Câu hỏi còn mở

| # | Câu hỏi | Đề xuất |
|---|---|---|
| Q1 | Thời gian khóa nút Gửi sau khi gửi (mục 5.6), phải khớp ngưỡng máy chủ | 30 giây |
| ~~Q2~~ | Ẩn nút góp ý riêng của bản giả lập BITEX (mục 8.2) | **Đã chốt 08/12/2026: ẩn** (cả fx-580VN X và fx-880BTG PLUS) |
| ~~Q3~~ | Thêm bước Góp ý vào hướng dẫn lần đầu | **Đã chốt 07/12/2026: không** |
| ~~Q4~~ | Có hỏi góp ý chủ động | **Đã chốt 07/12/2026: có, sau 3 lần mở trang** (mục 5.9) |
| Q5 | Chi tiết lời mời: chờ 20 giây sau khi mở, Để sau hỏi lại sau mỗi 3 lần mở, tối đa 2 lần nhắc, đã gửi góp ý thì không mời nữa | Như mục 5.9; An Yênnn sửa nếu muốn khác |

## 13. Ghi chú khi xây dựng (07/12/2026, nhánh `feat/gop-y`)

Những điểm đặc tả chưa nói rõ, đã chọn khi làm phía trình duyệt (module `plat/modules/gopy/`):

- **Chưa cấu hình nơi nhận**: không có `PHS_CONFIG.feedback` mà trang mở bằng `file:` hoặc trên claude.ai (có `window.claude`) thì coi như chưa thiết lập: góp ý vẫn ghi được, nằm trong hàng đợi trên máy, không gọi mạng, không hiện lời mời. `enabled:false` cũng vậy.
- **Thêm khóa cấu hình** `inviteDelayMs` (mặc định 20 000) để đổi thời gian chờ của lời mời (dùng cho kiểm thử). `app_version` lấy từ `PHS_CONFIG.version` hoặc `window.PHS_VERSION`; chưa đặt thì gửi chuỗi rỗng.
- **Lời mời**: mỗi lần lời mời hiện được tính như một lần “Để sau” (người dùng đóng trang không bấm gì thì vẫn chỉ hiện tối đa 3 lần: lần mở 3, 6, 9). Lời mời không hiện khi đang có hộp thoại, hướng dẫn lần đầu, menu điện thoại hoặc hộp Cài đặt đang mở; thử lại mỗi 5 giây.
- **Gửi lại**: lỗi máy chủ (5xx) tăng `tries` (lùi min(2^tries, 60) phút); mất mạng không tăng `tries`, gửi lại ngay khi có sự kiện `online`. Nút “Gửi lại ngay” vẫn tôn trọng `retry_after` của lỗi 429.
- **Bản dịch tiếng Anh** để trong `gopy/en.js` dạng từ điển riêng `window.GOPY_EN`, tra trước `I18N`, vì một số câu ngắn (“Phân hệ”) đã có bản dịch khác ở nơi khác.
- **Chân thanh phân hệ**: thêm nút làm thanh 10 phân hệ phải cuộn ở màn cao 768 px; nên khi rộng ≥ 901 px và cao ≤ 820 px, ba nút Hướng dẫn, Góp ý, Cài đặt gọn thành một hàng nút biểu tượng (chữ chỉ ẩn bằng cỡ chữ 0, trình đọc màn hình vẫn đọc tên nút).
- **Ẩn nút góp ý của bản giả lập BITEX** (Q2, 08/12/2026): `gopy.js` bắt sự kiện `load` của mọi khung có `src` chứa `emu/` (phân hệ Giả lập, khung bên phải `#calcSideFrame`, khung bên cạnh NoteMath) và chèn CSS ẩn `#feedback-open` (fx-580VN X), `[data-panel="feedback-panel"]` (fx-880BTG PLUS) cùng hộp góp ý của bản giả lập. Không sửa tệp của BITEX; tắt module `gopy` thì nút của BITEX hiện lại.
- **Làm nổi bật nút Góp ý ở chân thanh phân hệ** (phương án 4, An Yênnn chọn 08/12/2026): chữ Góp ý màu nhấn, đậm; đến khi người dùng mở hộp góp ý lần đầu (`phs.fb.seen`) có nhãn đỏ “Mới” (`aria-hidden`, tiếng Anh “New”) và viền sáng nhấp nháy 2 lần sau khi mở trang 1 giây (tắt khi `prefers-reduced-motion`). Chân thanh gọn (màn ≤ 820 px cao) nhãn nằm trên góc nút, không che biểu tượng; menu điện thoại (nền navy) chữ màu #8DBBFF để đủ tương phản. Lối vào góp ý riêng trong phân hệ Giả lập máy tính: không làm.
- **Chưa làm**: phần máy chủ và trang quản trị (Spec 2).
