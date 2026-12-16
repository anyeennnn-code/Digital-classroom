# BITEX EduHub – Phương án và lộ trình đưa lên web của công ty

*Ngày 08/12/2026, rà soát theo phiên bản 121 (artifact version 121, `main` = commit `7ad04e0`). Tài liệu này thay cho các bản phương án trao đổi trong chat trước đây. Quy tắc cập nhật mã: [`docs/QUY-TAC-CAP-NHAT.md`](../QUY-TAC-CAP-NHAT.md); máy chủ góp ý: [`docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md`](../gop-y/SPEC-QUAN-TRI-MAY-CHU.md).*

## 0. Tóm tắt

- **Giai đoạn 1 (mở trước): không đăng nhập.** Trang là tệp tĩnh; bài, sổ, đề của người dùng nằm trên trình duyệt của họ. Máy chủ chỉ có **một dịch vụ nhỏ** cho hai việc: nhận góp ý và phát danh sách video. Có **trang quản trị riêng** cho Admin (đăng nhập bằng tài khoản công ty) để đẩy video lên và xem góp ý. Người dùng không có quyền sửa nào.
- **Giai đoạn 2 (sau này): có đăng nhập**, chỉ để mỗi người giữ và đồng bộ dữ liệu **của chính mình** trên nhiều máy. Vẫn không có quyền sửa nội dung chung. Không đăng nhập thì dùng như giai đoạn 1.
- **Đường đi đề xuất:** chuẩn bị (2 tuần) → dựng bản web và hạ tầng (song song, 4–6 tuần) → kiểm thử trên bản chạy thử (2 tuần) → mở giai đoạn 1 → ổn định, đo số liệu → chuẩn bị kho dữ liệu thống nhất → giai đoạn 2. Mở giai đoạn 1 mất khoảng **2–2,5 tháng**; giai đoạn 2 thêm **4–6 tháng**. Đây là ước lượng thô, cần IT xác nhận nhân lực.
- **Phân vai:** An Yênnn quyết định, duyệt, chuẩn bị nội dung và pháp lý. IT lo hạ tầng, máy chủ, bảo mật vận hành. Mã trong repo do Claude Code làm theo yêu cầu của An Yênnn, IT duyệt trước khi triển khai (mục 5).

**Cách hiểu các quyết định đã chốt** (nếu khác, báo để sửa):

| Quyết định | Cách hiểu trong tài liệu này |
|---|---|
| Phiếu học tập, Phát cho học sinh: tắt, không bật lại | Gỡ hẳn module `sheet`, `de_publish` khỏi bản dựng web (không chỉ tắt cờ). Mã giữ trong repo ở trạng thái tắt. |
| Giả lập BITEX: đã thỏa thuận, đổi địa chỉ thì khai báo lại | Mỗi tên miền (chạy thử, chính thức) phải được đóng gói lại vào bản giả lập. Không cần xin phép thêm. |
| Người dùng không có quyền sửa, edit, admin | Giáo viên, học sinh ngang quyền: chỉ dùng và làm việc trên dữ liệu của mình. Không có nút Sửa / Xóa nội dung chung trên trang. |
| Video, bài mẫu do Admin đẩy lên | Admin là nhân sự công ty, dùng **trang quản trị riêng** (không nằm trong ứng dụng), đăng nhập bằng tài khoản công ty. Người dùng chỉ xem. |

---

## 1. Hiện trạng bản 121 (đã kiểm tra trong mã)

### 1.1. Đã sẵn sàng cho web
- Trang chạy hoàn toàn trên trình duyệt, không cần máy chủ cho các phân hệ chính.
- Mã chia 50 module, mỗi module khai báo phụ thuộc và kiểm thử; lỗi ở một module chỉ dừng phân hệ đó.
- Khoảng 50 bộ kiểm thử Node và 8 bộ Python; quy tắc cập nhật, phân loại thay đổi, kiểm thử bắt buộc đã có.
- **Bảo mật đã sửa ở bản 121:** công thức không chạy được mã, `esc` thoát đủ kí tự, chặn trang lạ nhúng trang, ToánPad chỉ nhận lệnh từ trang nhúng nó.
- Phần gửi góp ý phía trình duyệt đã xong, chờ máy chủ (`POST /api/feedback`). Đặc tả máy chủ và trang quản trị đã có.
- Nút tải tệp (PDF, Word, PNG, sổ NoteMath…) đã có nhánh tải bình thường khi không ở trên claude.ai.

### 1.2. Còn phụ thuộc claude.ai hoặc chưa hợp với web

| # | Điểm | Chi tiết | Cách xử lí trên web |
|---|---|---|---|
| H1 | Khả năng riêng của claude.ai | 7 chỗ tải tệp (`downloads`); thư viện video dùng `db`, `assets`, `user.canEdit()`; Phiếu học tập dùng `db` | Tải tệp thường (đã có nhánh); video đọc từ API (mục 3.3); gỡ Phiếu |
| H2 | Thư viện ngoài nạp từ CDN của người khác | MathJax 3.2.2, pdf.js 3.11.174 (cdnjs), JSXGraph 1.8.0, nerdamer 1.1.13 (jsDelivr), Google Fonts | Đặt trên máy chủ của công ty |
| H3 | Mã nội tuyến | `index.html` có 39 khối `<script>` nội tuyến, `toanpad.html` có 7 | Dựng thành tệp `.js` riêng để có CSP chặt |
| H4 | Một tệp lớn | `index.html` 4,7 MB (1,6 MB sau nén), `toanpad.html` 0,9 MB (0,28 MB sau nén), bản giả lập 5,3 MB | Giai đoạn 1 chấp nhận được; tách theo phân hệ ở bước ổn định |
| H5 | Gửi tin giữa các khung bằng `'*'` | 12 chỗ `postMessage(…, '*')` (đích đều là khung của chính trang) | Ghi rõ địa chỉ đích |
| H6 | Bản giả lập | Cổng xuất dữ liệu chỉ trả lời địa chỉ khai báo lúc đóng gói (hiện là địa chỉ artifact); thư mục `emu/` không có đoạn chặn nhúng | BITEX đóng gói lại; header `frame-ancestors` cho cả `emu/` |
| H7 | Dữ liệu người dùng gắn với địa chỉ artifact | Đổi địa chỉ thì trình duyệt coi là trang mới, dữ liệu cũ không tự sang | Nút Xuất / Nhập toàn bộ dữ liệu (mục 3.4) |
| H8 | Số phiên bản | `PHS_VERSION` chưa được đặt khi dựng (góp ý gửi phiên bản rỗng) | Dựng ghi số phiên bản, hiện ở chân thanh phân hệ |
| H9 | Kiểm thử chưa tự động | Chạy tay; còn bộ chập chờn (`t_thinghiem_yc`, `t_tour`, `t_lienket` mục lực kế), bộ cũ (`t_notemath_gd6`, `t_subj.py toan`), `t_soande_c` cần LibreOffice có gói Math; `build.ps1` chưa từng chạy | Sửa trước khi bật CI |
| H10 | Dữ liệu chưa sẵn cho đồng bộ (giai đoạn 2) | Bài Thí nghiệm ảo / STEM và cấu hình Mô phỏng là danh sách chung tối đa 40; ToánPad lưu riêng trong khung; nhiễu số đo theo mã máy `lab.device` | Kho tài liệu thống nhất (mục 4.1) |

---

## 2. Kiến trúc

### 2.1. Giai đoạn 1

```
Trình duyệt ──HTTPS──> [Proxy ngược / CDN: TLS, nén, header bảo mật, giới hạn tốc độ]
                          ├── /                 tệp tĩnh: index.html, toanpad.html, assets/…, lib/…
                          ├── /emu/<model>/…    bản giả lập BITEX (tệp tĩnh)
                          ├── /api/feedback     nhận góp ý (công khai)
                          ├── /api/videos       danh sách video (công khai, chỉ đọc)
                          ├── /media/…          tệp video Admin tải lên (nếu không dùng YouTube)
                          ├── /api/health
                          └── /admin/, /api/admin/…   trang quản trị (chỉ Admin, SSO công ty)
                       [Dịch vụ nội dung] ──> [CSDL]   (mạng nội bộ)
                                         └──> [Kho tệp video]
```

- **Một dịch vụ nhỏ** gồm góp ý + video + trang quản trị, theo đặc tả `SPEC-QUAN-TRI-MAY-CHU.md` mở rộng thêm phần video (mục 3.3). Không lưu dữ liệu cá nhân của người dùng.
- Trang và API **cùng tên miền**: không cần CORS.
- Trang quản trị có thể đặt trên tên miền nội bộ hoặc chỉ mở từ mạng công ty (IT chọn).

### 2.2. Giai đoạn 2 (thêm vào, không thay)

```
                          ├── /api/auth/…       đăng nhập, đăng xuất (Google, Microsoft, email mã một lần)
                          ├── /api/docs/…       tài liệu của chính người dùng (đọc, ghi có phiên bản, xóa)
                          ├── /api/files/…      liên kết tải lên / tải về có thời hạn
                       [Dịch vụ tài khoản – đồng bộ] ──> [CSDL] + [Kho tệp người dùng, tên miền riêng]
```

---

## 3. Giai đoạn 1 – không đăng nhập

### 3.1. Phạm vi
- **Mở:** NoteMath, Soạn đề (Tải PDF, Word), Mô phỏng, Cấu trúc phân tử, Thí nghiệm ảo, Thí nghiệm STEM, ToánPad, Video – bài mẫu (chỉ xem), Giả lập máy tính (fx-580VN X, fx-880BTG PLUS), Góp ý, Hướng dẫn nhanh.
- **Không có:** Phiếu học tập, Phát cho học sinh, đăng nhập, quyền sửa nội dung chung.

### 3.2. Dữ liệu người dùng
- Lưu trên trình duyệt như hiện nay (IndexedDB, localStorage). Máy chủ không giữ bài, sổ, đề của ai.
- Trang ghi rõ: “Dữ liệu chỉ nằm trên máy này. Hãy xuất tệp để sao lưu hoặc chuyển máy.”
- Nút **Xuất toàn bộ dữ liệu / Nhập dữ liệu** (mục 3.4), nhắc sao lưu sau khoảng 7 ngày có thay đổi mà chưa xuất.
- Xin trình duyệt giữ dữ liệu lâu dài (`navigator.storage.persist`) cho mọi phân hệ, hiện dung lượng đã dùng.
- Nút **Xóa dữ liệu của tôi trên máy này** cho máy dùng chung ở phòng máy.

### 3.3. Video, bài mẫu do Admin đẩy lên
**Phía người dùng (sửa module `video`):**
- Đọc danh sách từ `GET /api/videos` (JSON: id, tiêu đề, môn, lớp, mô tả, loại `youtube` | `file`, đường dẫn, thời lượng, ảnh đại diện, thứ tự). Lưu đệm 5 phút; mất mạng thì hiện bản đệm gần nhất.
- Bỏ khung Thêm / Sửa / Xóa và phần tải tệp lên. Không còn gọi `db`, `assets`, `user` của claude.ai.
- Video YouTube: mở bằng liên kết hoặc nhúng `youtube-nocookie.com` (chọn một, ảnh hưởng CSP). Video tệp: thẻ `<video>` phát từ `/media/…`.
- Phần “Bài mẫu” hoạt hình hiện có (vẽ trong trang) giữ nguyên.

**Phía Admin (trang quản trị):**
- Thêm video bằng liên kết YouTube hoặc tải tệp lên; sửa thông tin; ẩn / hiện; sắp thứ tự; xóa (xóa cả tệp).
- Tệp: chỉ MP4 (H.264 + AAC) hoặc WebM; kiểm tra loại theo nội dung; giới hạn đề xuất 500 MB mỗi tệp; tải lên có tiếp tục khi đứt mạng.
- Mỗi thao tác ghi nhật kí quản trị (ai, lúc nào, làm gì).
- **Khuyến nghị:** ưu tiên YouTube (để chế độ không công khai) cho video dài, vì băng thông phát video là chi phí lớn nhất của giai đoạn 1. Chỉ tải tệp lên khi cần dùng trong mạng chặn YouTube.

### 3.4. Chuyển dữ liệu từ bản artifact
1. Trên bản artifact: thêm nút **Xuất toàn bộ dữ liệu** (localStorage `phs.*`, IndexedDB `notemath`, `phs-soande`, dữ liệu ToánPad) thành một tệp có số phiên bản định dạng.
2. Trên web: nút **Nhập dữ liệu**; trùng mã thì hỏi giữ bản nào.
3. Hướng dẫn chuyển cho giáo viên; giữ bản artifact chạy song song 1–2 tháng, có dòng báo địa chỉ mới.

### 3.5. Bản dựng cho web (`build.py --web`)
Thêm chế độ dựng riêng, bản artifact vẫn dựng như cũ cho tới khi dừng hẳn:
1. Bỏ module có `"tat": true` (đã có) và không chép mã của chúng.
2. Tách mỗi module thành tệp `.js` có mã băm trong tên; `index.html` chỉ còn khung và thẻ `<script src>`.
3. Thư viện ngoài, phông chữ chép vào `lib/`, `fonts/` (chỉ bộ chữ Latin và tiếng Việt); bỏ Google Fonts.
4. Đặt `PHS_CONFIG` (địa chỉ góp ý, video, phiên bản, `frameAncestors`) từ tệp cấu hình theo môi trường.
5. Tải tệp bằng cách thường của trình duyệt; bỏ nhánh `window.claude` trong bản web.
6. `postMessage` ghi rõ địa chỉ đích.
7. `build.ps1`: chạy thử trên Windows hoặc bỏ, chỉ giữ `build.py` (CI chạy Linux).

### 3.6. Mã cần làm trong repo (tổng hợp)

| # | Việc | Ước lượng |
|---|---|---|
| M1 | Nút Xuất toàn bộ dữ liệu trên artifact (mục 3.4) + kiểm thử đủ 9 phân hệ | 3–4 ngày |
| M2 | `build.py --web` (mục 3.5) + kiểm thử chạy trên bản dựng web | 1–1,5 tuần |
| M3 | Module `video` đọc API, bỏ phần sửa | 2–3 ngày |
| M4 | Nhập dữ liệu, nhắc sao lưu, Xóa dữ liệu trên máy này, giữ dữ liệu lâu dài | 3–4 ngày |
| M5 | Dịch vụ góp ý + video + trang quản trị (nếu IT giao cho Claude Code viết, xem mục 5.3) | 2–3 tuần |
| M6 | Sửa kiểm thử chập chờn / cũ, cấu hình chạy kiểm thử trong CI | 3–5 ngày |
| M7 | Kiểm thử gọi cổng bản giả lập trên địa chỉ thật sau mỗi lần phát hành | 1 ngày |
| M8 | Trang Quyền riêng tư, Điều khoản, Giấy phép bên thứ ba, Có gì mới (nội dung do An Yênnn duyệt) | 2 ngày |

---

## 4. Giai đoạn 2 – có đăng nhập

### 4.1. Việc chuẩn bị trước (làm được ngay sau khi mở giai đoạn 1)
**Kho tài liệu thống nhất:** người dùng không thấy khác, nhưng mọi dữ liệu thành dạng đồng bộ được.
- Mỗi tài liệu có mã ngẫu nhiên, loại, tên, nội dung, số phiên bản, thời điểm sửa, cờ đã xóa; ảnh, PDF tách thành tệp theo mã băm.
- Bài Thí nghiệm ảo / STEM, cấu hình Mô phỏng: từ danh sách chung thành tài liệu riêng, bỏ giới hạn 40.
- ToánPad lưu qua trang chính thay cho localStorage riêng trong khung.
- Mã máy của Thí nghiệm ảo lưu vào bài, để mở trên máy khác vẫn ra đúng số đo.
- Tệp Xuất toàn bộ dữ liệu dùng chung định dạng này.
- Mỗi lần chuyển dữ liệu cũ có kiểm thử đối chiếu trước – sau. Ước lượng 4–6 tuần.

### 4.2. Đăng nhập và tài khoản
- Cách đăng nhập: Google (cả Workspace for Education), Microsoft 365, email kèm mã một lần. Không dùng mật khẩu.
- Học sinh dưới 16 tuổi (Nghị định 13/2023/NĐ-CP): cần đồng ý của cha mẹ hoặc nhà trường. Hướng đơn giản: chỉ nhận tài khoản do trường cấp. **Cần ý kiến pháp lý.**
- Dữ liệu tài khoản tối thiểu: mã định danh, email, tên hiển thị, vai trò tự khai (GV / HS), cấp học. Vai trò không tạo quyền.
- Người dùng tự tải toàn bộ dữ liệu, tự xóa tài khoản (xóa hết trong 30 ngày, kể cả bản sao lưu khi hết hạn).
- Đăng nhập là **tùy chọn**; lần đầu đăng nhập hỏi “Đưa dữ liệu trên máy này vào tài khoản?”; máy chung có “Không ghi nhớ”.

### 4.3. Đồng bộ
- Ghi trên máy trước, đẩy lên khi có mạng; kéo bản mới khi mở trang.
- Xung đột: giữ cả hai bản, không tự ghi đè.
- Lịch sử 10 bản mỗi tài liệu trong 30 ngày.
- Hạn mức đề xuất 500 MB mỗi tài khoản, tệp ≤ 20 MB.
- Trạng thái trên trang: Đã đồng bộ / Đang chờ mạng / Có xung đột.

### 4.4. Điều kiện bắt đầu và mở giai đoạn 2
- **Bắt đầu khi:** có số liệu sử dụng của giai đoạn 1 và ý kiến pháp lý bằng văn bản (nơi đặt máy chủ, học sinh dưới 16 tuổi).
- **Mở cho mọi người khi:** thử nghiệm đóng ở vài trường không mất dữ liệu; lỗi đồng bộ < 0,1 %; kiểm thử xâm nhập độc lập không còn lỗi mức cao; đã thử khôi phục sao lưu.

---

## 5. Phân vai

### 5.1. An Yênnn cần thực hiện

| # | Việc | Khi nào |
|---|---|---|
| A1 | Chốt tên miền chính thức và tên miền chạy thử (ví dụ `eduhub.<tên miền công ty>`, `thu-eduhub.…`) | Tuần 1 |
| A2 | Ước lượng số người dùng: mỗi ngày, cao điểm cùng lúc (giờ học), số trường; số lượng và dung lượng video dự kiến | Tuần 1 |
| A3 | Chọn cách phát video: YouTube (liên kết hay nhúng) / tự lưu tệp / cả hai | Tuần 1 |
| A4 | Chỉ định Admin video và người xem góp ý (tên, tài khoản công ty) | Tuần 2 |
| A5 | Báo nhóm BITEX giả lập hai tên miền để đóng gói lại cả hai model | Khi có tên miền |
| A6 | Chuẩn bị danh sách video, bài mẫu đầu tiên (tiêu đề, môn, lớp, liên kết hoặc tệp) | Trước khi chạy thử |
| A7 | Duyệt nội dung trang Quyền riêng tư, Điều khoản sử dụng, Giới thiệu; nhờ pháp chế công ty xem | Trước khi chạy thử |
| A8 | Xác nhận quyền dùng tên “CASIO”, “fx-580VN X”, “fx-880BTG PLUS” trên trang công khai | Trước khi mở |
| A9 | Quyết định bản tiếng Anh: mở hay tạm ẩn | Trước khi chạy thử |
| A10 | Kiểm thử chấp nhận trên bản chạy thử theo danh sách mục 7 (máy tính, iPad, điện thoại, máy phòng máy, máy chiếu) | 2 tuần trước khi mở |
| A11 | Báo giáo viên: ngày chuyển, cách xuất / nhập dữ liệu | 2 tuần trước khi mở |
| A12 | Duyệt và bấm phát hành bản chính thức (hoặc giao người được quyền) | Mỗi lần phát hành |
| A13 | Giai đoạn 2: nhờ pháp chế ý kiến về Nghị định 13/2023, 53/2022; chọn cách đăng nhập; chọn trường thử nghiệm | Sau khi mở giai đoạn 1 |

### 5.2. IT cần thực hiện
**Hạ tầng (giai đoạn 1):**

| # | Việc |
|---|---|
| I1 | Tên miền, DNS, chứng chỉ TLS tự gia hạn cho bản chính thức và bản chạy thử |
| I2 | Máy chủ trang tĩnh + proxy ngược (hoặc CDN có điểm phục vụ tại Việt Nam): HTTPS, nén, lưu đệm, header bảo mật (mục 6.3), giới hạn tốc độ |
| I3 | Dịch vụ góp ý + video + trang quản trị, CSDL, kho tệp video (mục 2.1) – IT tự làm hoặc triển khai mã do Claude Code viết (mục 5.3) |
| I4 | Đăng nhập quản trị bằng SSO công ty (OIDC / SAML); không có SSO thì tài khoản nội bộ có xác thực hai lớp |
| I5 | Ba môi trường: phát triển, chạy thử, chính thức; CSDL và bí mật riêng mỗi môi trường |
| I6 | CI/CD: mỗi yêu cầu gộp chạy `build.py --web` + toàn bộ kiểm thử (Linux, Node 20+, Python 3.11+, Chromium, LibreOffice có gói Math, poppler) → bản xem trước; gộp vào `main` → bản chạy thử; duyệt → bản chính thức; giữ 5 bản trước để quay lại |
| I7 | Sao lưu CSDL và kho video; thử khôi phục mỗi quý |
| I8 | Giám sát: tỉ lệ lỗi, thời gian phản hồi, dung lượng, băng thông video, hạn chứng chỉ, kết quả sao lưu; kênh cảnh báo |
| I9 | Kho bí mật cho khóa CSDL, khóa SSO, muối băm IP của góp ý |
| I10 | Quét lỗ hổng phụ thuộc mỗi lần dựng; vá mức nghiêm trọng trong 48 giờ, còn lại trong 7 ngày |
| I11 | Trả lời danh sách câu hỏi ở `SPEC-QUAN-TRI-MAY-CHU.md` mục 9.9 |

**Giai đoạn 2 thêm:** dịch vụ tài khoản – đồng bộ (mục 4), kho tệp người dùng trên tên miền riêng, khóa đăng nhập Google / Microsoft, dịch vụ gửi email mã một lần, mã hóa khi lưu, kiểm thử xâm nhập độc lập trước khi mở và mỗi năm, quy trình báo sự cố lộ dữ liệu trong 72 giờ.

### 5.3. Mã trong repo (Claude Code, theo yêu cầu của An Yênnn)
- Các việc M1–M8 ở mục 3.6; giai đoạn 2 là kho tài liệu thống nhất và phần đồng bộ trên trang.
- Làm trên nhánh, mở yêu cầu gộp; **IT duyệt mã trước khi triển khai**. Claude Code không tự phát hành bản chính thức.
- **Cần IT chọn (I3):** (a) IT tự viết dịch vụ theo đặc tả, Claude Code chỉ làm phía trang; hoặc (b) Claude Code viết dịch vụ trong thư mục `server/` của repo theo công nghệ IT chỉ định, kèm kiểm thử, IT duyệt và vận hành. Phương án (b) nhanh hơn; phương án (a) hợp hơn nếu IT đã có khung dịch vụ chuẩn của công ty.

### 5.4. Nhóm BITEX giả lập
- Đóng gói lại fx-580VN X và fx-880BTG PLUS với `BITEX_EXPORT_ORIGINS` = tên miền chính thức và tên miền chạy thử (`tools/emu_sync.py`); làm lại mỗi khi đổi tên miền hoặc phát hành bản giả lập mới.

---

## 6. Yêu cầu hạ tầng, hiệu năng, máy chủ, bảo mật

### 6.1. Hạ tầng

| # | Yêu cầu | Giai đoạn | Mức |
|---|---|---|---|
| R1 | HTTPS bắt buộc, TLS 1.2 trở lên, HTTP chuyển 301 sang HTTPS, HSTS | 1 | Bắt buộc |
| R2 | Nén brotli (dự phòng gzip) cho HTML, JS, CSS, JSON, SVG | 1 | Bắt buộc |
| R3 | Lưu đệm: tệp có mã băm `Cache-Control: public, max-age=31536000, immutable`; `index.html`, `toanpad.html`, `/api/videos` `no-cache`; `/api/feedback` `no-store` | 1 | Bắt buộc |
| R4 | Kiểu MIME đúng cho `.js`, `.mjs`, `.css`, `.json`, `.svg`, `.wasm`, `.woff2`, `.webmanifest`, `.mp4`, `.webm` | 1 | Bắt buộc |
| R5 | Video tự lưu: hỗ trợ yêu cầu theo đoạn (`Range`), phát qua CDN | 1 | Bắt buộc nếu tự lưu |
| R6 | Ba môi trường tách biệt; bản xem trước cho mỗi yêu cầu gộp | 1 | Bắt buộc (bản xem trước: nên có) |
| R7 | Dịch vụ: 1 vCPU, 1 GB RAM (chạy 2 bản để cập nhật không gián đoạn); CSDL 2 vCPU, 2 GB RAM, 20 GB SSD; kho video theo A2 | 1 | Bắt buộc, chỉnh theo A2 |
| R8 | Đồng hồ NTP; CSDL lưu UTC | 1 | Bắt buộc |
| R9 | Dịch vụ tài khoản – đồng bộ chạy nhiều bản sau cân bằng tải, phiên lưu ở CSDL / bộ đệm chung | 2 | Bắt buộc |
| R10 | Máy chủ đặt tại Việt Nam nếu pháp chế yêu cầu (Nghị định 53/2022) | 2 | Theo ý kiến pháp lý |

### 6.2. Hiệu năng (mục tiêu)

| # | Chỉ số | Mục tiêu | Giai đoạn |
|---|---|---|---|
| P1 | Lần đầu mở trang, 4G, máy tầm trung: nội dung chính hiện (LCP) | ≤ 3,5 giây khi mở; ≤ 2,5 giây sau khi tách theo phân hệ | 1 |
| P2 | Mở lại (đã lưu đệm) | ≤ 1 giây | 1 |
| P3 | Phản hồi thao tác (INP); xô lệch bố cục (CLS) | ≤ 200 ms; ≤ 0,1 | 1 |
| P4 | Dung lượng tải lần đầu sau nén | ≤ 1,7 MB khi mở; ≤ 600 KB (khung + NoteMath) sau khi tách | 1 |
| P5 | Bản giả lập, MathJax, pdf.js | Chỉ tải khi cần (đã đúng hiện nay) | 1 |
| P6 | Vẽ một khung hình | < 16 ms (bàn 25 thiết bị, phân tử 200 nguyên tử) – đo cả trên máy phòng máy 4 GB RAM | 1 |
| P7 | `POST /api/feedback`, `GET /api/videos` | 95 % ≤ 300 ms | 1 |
| P8 | Tỉ lệ hoạt động trang tĩnh / dịch vụ | ≥ 99,9 % / ≥ 99,5 % mỗi tháng | 1 |
| P9 | API đồng bộ; đăng nhập xong đến khi thấy danh sách tài liệu | 95 % ≤ 300 ms; ≤ 2 giây | 2 |
| P10 | Ngưỡng chặn phát hành | Điểm Lighthouse hiệu năng giảm > 10 hoặc vượt ngân sách P4 thì không phát hành | 1 |

### 6.3. Bảo mật

**Header (mọi đường dẫn, gồm `emu/`):**
- `Content-Security-Policy` (sau khi tách mã nội tuyến – mục 3.5):
  - `default-src 'self'`; `script-src 'self'` (không `unsafe-inline`, `unsafe-eval` – cần kiểm tra JSXGraph, nerdamer; nếu cần `eval` thì chỉ cho `toanpad.html`);
  - `style-src 'self' 'unsafe-inline'` (MathJax và bộ vẽ tự chèn style);
  - `img-src 'self' data: blob:` (+ ảnh đại diện YouTube nếu dùng); `media-src 'self' blob:`; `font-src 'self'`;
  - `connect-src 'self'`; `frame-src 'self'` (+ `https://www.youtube-nocookie.com` nếu nhúng);
  - `frame-ancestors 'self'`; `base-uri 'self'`; `form-action 'self'`; `object-src 'none'`.
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`: tắt camera, micro, vị trí, thanh toán; `display-capture=(self)` nếu giữ chức năng quay bài giảng của NoteMath.
- `Cross-Origin-Opener-Policy: same-origin`

**Trang (đã có ở bản 121, giữ khi lên web):** công thức không tạo liên kết / thuộc tính chạy mã; `esc` thoát đủ kí tự; ToánPad chỉ nhận lệnh từ trang nhúng; đoạn chặn nhúng (lớp thứ hai sau `frame-ancestors`); tệp người dùng mở được kiểm tra cấu trúc, ảnh chỉ `data:image`, liên kết chỉ `https:`. Kiểm thử `t_baomat.js` chạy trong CI.

**Dịch vụ giai đoạn 1:**
- Góp ý: theo `SPEC-QUAN-TRI-MAY-CHU.md` (giới hạn tần suất, chống trùng, băm IP có muối, không lưu định danh, nhật kí quản trị).
- Trang quản trị: SSO công ty; phiên `HttpOnly; Secure; SameSite=Strict`, hết hạn 8 giờ hoặc 30 phút không dùng; chống CSRF; chỉ tài khoản trong danh sách Admin; nên giới hạn theo mạng công ty.
- Tệp video tải lên: kiểm tra loại theo nội dung, giới hạn kích thước, tên tệp ngẫu nhiên, `Content-Disposition` và `nosniff`; chỉ Admin tải lên được.
- `GET /api/videos` chỉ trả mục đang hiện; nội dung chữ do Admin nhập được trang hiện bằng `esc`, liên kết chỉ nhận `https:` của YouTube hoặc `/media/`.

**Dịch vụ giai đoạn 2 thêm:** OWASP ASVS mức 2; người dùng chỉ đọc, ghi tài liệu của mình (kiểm tra chủ sở hữu ở mọi yêu cầu, mã tài liệu ngẫu nhiên); giới hạn tần suất đăng nhập (5 lần / 15 phút), ghi (60 / phút), tải lên (100 tệp / giờ); tệp người dùng phục vụ từ tên miền riêng; mã hóa khi lưu, khóa trong dịch vụ quản lý khóa; nhật kí không ghi nội dung tài liệu, giữ 90 ngày; kiểm thử xâm nhập độc lập; quy trình báo lộ dữ liệu 72 giờ.

### 6.4. Sao lưu, giám sát, vận hành

| # | Yêu cầu | Giai đoạn |
|---|---|---|
| O1 | CSDL sao lưu hằng ngày giữ 30 ngày ở vị trí khác; giai đoạn 2: sao lưu liên tục, mất tối đa 15 phút (RPO), khôi phục trong 4 giờ (RTO) | 1 / 2 |
| O2 | Kho video sao lưu hoặc có bản gốc ở nơi khác | 1 |
| O3 | Cảnh báo: dịch vụ không trả lời 2 phút; tỉ lệ lỗi 5xx > 2 % trong 5 phút; chứng chỉ còn < 14 ngày; sao lưu thất bại; băng thông video vượt ngưỡng | 1 |
| O4 | Nhật kí truy cập proxy giữ theo chính sách công ty; IP góp ý chỉ lưu dạng băm | 1 |
| O5 | Phát hành ngoài giờ học (tối, cuối tuần), trừ sửa lỗi khẩn cấp; người dùng đang mở trang thấy “Có bản mới – Tải lại”, không tự tải lại | 1 |
| O6 | Quay lại bản trước trong ≤ 5 phút | 1 |
| O7 | Sau mỗi lần phát hành: kiểm thử khói trên bản chính thức (mở 9 phân hệ, gọi cổng bản giả lập, gửi thử góp ý vào môi trường chạy thử) | 1 |

---

## 7. Lộ trình

| Bước | Thời gian | Việc chính | Người làm | Xong khi |
|---|---|---|---|---|
| **B0. Chốt và chuẩn bị** | Tuần 1–2 | A1–A4, A9; IT trả lời mục 9.9 và chọn I3 (a/b); M1 Xuất toàn bộ dữ liệu trên artifact | An Yênnn, IT, Claude Code | Có tên miền, nhà hạ tầng, người phụ trách; tệp xuất đủ 9 phân hệ |
| **B1. Dựng bản web** | Tuần 3–6 | M2–M4, M6–M8 | Claude Code (IT duyệt mã) | Bản dựng web chạy trên máy kiểm thử, kiểm thử đạt |
| **B1'. Hạ tầng** (song song B1) | Tuần 3–7 | I1–I10; M5 hoặc IT tự làm dịch vụ; A5 đóng gói bản giả lập | IT, BITEX giả lập | Bản chạy thử có HTTPS, CI/CD, dịch vụ, trang quản trị |
| **B2. Chạy thử** | Tuần 8–9 | A6 nhập video; A10 kiểm thử chấp nhận; kiểm thử xâm nhập nhẹ trang và dịch vụ; sửa lỗi | An Yênnn, IT, Claude Code | Điều kiện mở bên dưới đạt |
| **B3. Mở giai đoạn 1** | Tuần 10 | A11 báo giáo viên; phát hành ngoài giờ học; theo dõi 48 giờ; artifact chạy song song 1–2 tháng | An Yênnn, IT | Không có lỗi mức cao sau 48 giờ |
| **B4. Ổn định** | Tháng 3–4 | Tách theo phân hệ (P1, P4), dùng khi không có mạng, báo lỗi ẩn danh, thống kê ẩn danh, khả năng tiếp cận WCAG 2.1 AA | Claude Code, IT | Đạt ngân sách hiệu năng sau tách; có số liệu sử dụng |
| **B5. Kho tài liệu thống nhất** | Tháng 4–5 | Mục 4.1 (có ích cả khi chưa làm giai đoạn 2) | Claude Code | Mọi dữ liệu người dùng đi qua kho chung, kiểm thử chuyển đổi đạt |
| **B6. Pháp lý + máy chủ giai đoạn 2** (song song B5) | Tháng 4–7 | A13; dịch vụ tài khoản – đồng bộ, bảo mật mục 6.3 | An Yênnn (pháp lý), IT | Ý kiến pháp lý bằng văn bản; kiểm thử xâm nhập độc lập đạt; thử khôi phục đạt |
| **B7. Đồng bộ trên trang + thử nghiệm đóng** | Tháng 7–9 | Mục 4.2–4.3 phía trang; thử ở vài trường | Claude Code, An Yênnn | Điều kiện mục 4.4 |
| **B8. Mở giai đoạn 2** | Tháng 9–10 | Mở đăng nhập (không bắt buộc), cập nhật chính sách quyền riêng tư | An Yênnn, IT | – |

**Điều kiện mở giai đoạn 1 (B2 → B3):**
- [ ] Toàn bộ kiểm thử đạt trong CI trên bản dựng web, kể cả `t_baomat.js`.
- [ ] Cổng bản giả lập trả lời trên tên miền chính thức (cả hai model).
- [ ] Nhập đúng tệp xuất từ artifact (9 phân hệ).
- [ ] Gửi góp ý vào máy chủ, Admin thấy trên trang quản trị; Admin thêm video, người dùng thấy.
- [ ] Header bảo mật (mục 6.3) có trên mọi đường dẫn, kể cả `emu/`; trang lạ không nhúng được.
- [ ] Chạy được trên Chrome, Edge, Firefox, Safari (iPad, iPhone), Android tầm trung, máy phòng máy, màn 400 px, máy chiếu 1366 × 768.
- [ ] Có trang Quyền riêng tư, Điều khoản, Giấy phép bên thứ ba; đã bỏ nhãn “Bản minh họa”.
- [ ] Sao lưu, giám sát, cảnh báo chạy; đã thử quay lại bản trước.

---

## 8. Rủi ro chính

| Rủi ro | Ảnh hưởng | Cách giảm |
|---|---|---|
| Quên đóng gói lại bản giả lập khi đổi tên miền | Gửi sang ToánPad, Cách sửa lỗi, Kiểm tra số liệu hỏng mà trang không báo | Kiểm thử gọi cổng sau mỗi lần phát hành (M7, O7) |
| Người dùng không chuyển dữ liệu từ artifact | Mất bài, sổ, đề | Nút xuất trên artifact sớm (B0), chạy song song 1–2 tháng, nhắc nhiều lần |
| Máy dùng chung, xóa dữ liệu trình duyệt (giai đoạn 1) | Mất dữ liệu | Nhắc sao lưu, giữ dữ liệu lâu dài, Xóa dữ liệu trên máy này; giai đoạn 2 giải quyết hẳn |
| Băng thông video tự lưu | Chi phí, chậm giờ cao điểm | Ưu tiên YouTube; CDN; giới hạn kích thước |
| CSP chặt làm hỏng thư viện (JSXGraph, nerdamer, MathJax) | Phân hệ không chạy | Thử CSP ở chế độ chỉ báo (`Report-Only`) trên bản chạy thử trước |
| Pháp lý học sinh dưới 16 tuổi kéo dài | Lùi giai đoạn 2 | Bắt đầu hỏi pháp chế ngay sau khi mở giai đoạn 1 |
| Chuyển dữ liệu sang kho thống nhất (B5) bị lỗi | Mất bài trên máy người dùng | Chỉ chuyển lên, không xóa bản cũ tới khi xong; kiểm thử đối chiếu từng phân hệ |

## 9. Việc đã bỏ khỏi phạm vi
- Phiếu học tập, Phát cho học sinh (module `sheet`, `de_publish`): không bật lại, không có trên web.
- Lớp học, giao bài, quyền giáo viên với học sinh, quyền sửa nội dung trong ứng dụng: không làm ở cả hai giai đoạn.
- Bản không có Giả lập máy tính: đã bỏ từ phiên bản 40.
