# Kiến trúc BITEX EduHub

*Ngày 28/12/2026, theo phiên bản 139. Chi tiết phần máy chủ và đề xuất: [`docs/kien-truc/BACKEND.md`](docs/kien-truc/BACKEND.md).*

![Sơ đồ kiến trúc](docs/kien-truc/kien-truc-he-thong.png)

Bản sửa được: [`docs/kien-truc/kien-truc-he-thong.excalidraw`](docs/kien-truc/kien-truc-he-thong.excalidraw) (mở bằng excalidraw.com → Open). Nét liền xanh là phần **đang chạy**, nét đứt cam là phần **đề xuất, chưa triển khai**.

> **Đọc trước để không hiểu nhầm.** Hôm nay hệ thống chạy trên Vercel và Supabase. Cloudflare, Nginx, dịch vụ backend riêng, trang quản trị và vai trò Staff thuộc kiến trúc đích trên máy chủ công ty. Nginx mới có cấu hình mẫu; Cloudflare chưa có cấu hình nào.
>
> Trang đã mở được trên mạng nhưng **chưa có người dùng**; góp ý và video hiện có đều là nội dung thử (An Yênnn xác nhận 28/12/2026).

---

# Phần 1. Tổng thể

## 1.1. Mục tiêu

EduHub là trang web học tập cho giáo viên, học sinh Việt Nam theo Chương trình GDPT 2018: ghi chép, soạn đề, thí nghiệm ảo, mô phỏng, dựng hình, giả lập máy tính CASIO.

Ba nguyên tắc chi phối kiến trúc:

1. **Mở là dùng.** Không cài đặt, không đăng nhập.
2. **Bài làm ở trên máy người dùng.** Máy chủ không giữ sổ, đề hay bài của ai.
3. **Hỏng phần nào, dừng phần đó.** Mỗi module tách riêng; lỗi một phân hệ không kéo theo phân hệ khác.

## 1.2. Người dùng

| Ai | Là ai | Hôm nay làm được gì |
|---|---|---|
| **User** | Giáo viên, học sinh. Ngang quyền nhau | Dùng mọi phân hệ, gửi góp ý |
| **Admin** | An Yênnn | Quản lý video, đọc và xử lý góp ý trong Supabase dashboard |
| **Staff** | IT vận hành của công ty | Chưa có. Sẽ lo máy chủ, sao lưu, cảnh báo; không đọc nội dung góp ý |

**Workspace** trong tài liệu này là vùng làm việc của **một người trên một trình duyệt**: các phân hệ đang mở cùng dữ liệu đã lưu trên máy đó. Đây không phải không gian chung của lớp hay trường. Hai máy khác nhau là hai Workspace khác nhau.

## 1.3. Các khối lớn

| Khối | Vai trò | Tình trạng |
|---|---|---|
| Trang web (Workspace) | Toàn bộ phần dạy và học, chạy trong trình duyệt | Đang chạy |
| Vercel | Phát tệp của trang, chuyển tiếp góp ý | Đang chạy |
| Backend: Edge Function `feedback` | Kiểm và nhận góp ý | Đang chạy |
| Database: Supabase PostgreSQL | Góp ý, bộ đếm hạn mức, danh sách video | Đang chạy |
| Cloudflare → Nginx → Backend → PostgreSQL công ty | Thay Vercel và Supabase | Đề xuất |

## 1.4. Luồng chính

**A. Mở trang và làm bài**

1. User mở `bitexeduhub.vercel.app`. Vercel trả `index.html` (khoảng 2,1 MB khi nén).
2. Trang hiện Trang chủ, User chọn phân hệ.
3. ToánPad, bản giả lập máy tính, bộ đọc PDF, bộ vẽ công thức chỉ tải khi cần.
4. User làm bài. Trang tự lưu vào trình duyệt; User tải tệp (Word, PDF, PNG, sổ) về máy khi muốn.

**B. Chuyển kết quả giữa các phân hệ.** Ví dụ: Thí nghiệm ảo ghi số đo → ToánPad vẽ đồ thị → chụp hình vào NoteMath. Mọi việc xảy ra trong trình duyệt.

**C. Gửi góp ý.** Trang → Vercel → Edge Function → Database. Chưa gửi được thì phiếu nằm lại trên máy và tự gửi sau.

**D. Xem video.** Trang đọc danh sách từ Supabase; User bấm thì mở liên kết video (hiện là YouTube).

**E. Phát hành.** Mã vào nhánh `main` → Vercel tự dựng → trang mới lên ngay.

## 1.5. Luồng dữ liệu

| Dữ liệu | Từ | Đến | Có rời máy người dùng không |
|---|---|---|---|
| Sổ, đề, bài lưu, cài đặt | Các phân hệ | Trình duyệt | **Không** |
| Tệp Word, PDF, ảnh, sổ | Các phân hệ | Thư mục tải về | Không, trừ khi User tự gửi đi |
| Phiếu góp ý (ẩn danh) | Hộp Góp ý | Bảng `feedback` | Có |
| Danh sách video | Bảng `videos` | Phân hệ Video | Chỉ tải về |

---

# Phần 2. Chi tiết

## 2.1. Module của trang web

Mã nằm ở `plat/modules/`, gồm 40 module (38 đang bật). `plat/build.py` ghép thành `index.html` và `toanpad.html`; `plat/dich_web.py` thêm cấu hình cho bản web. Danh sách đầy đủ: [`plat/modules/README.md`](plat/modules/README.md).

### Phần nền

| Module | Làm gì | Không làm gì |
|---|---|---|
| `core` | Tiện ích chung, chuyển phân hệ, ngôn ngữ, lưu nhỏ, sổ lỗi | Không chứa nội dung môn học |
| `giao_dien` | Màu, khung trang, nút, lưới thẻ | Không giữ dữ liệu bài |
| `labcore` | Bàn thí nghiệm dùng chung: kéo thả, dụng cụ đo, sổ số liệu, quy trình | Không chứa bài của môn nào |
| `tinhtoan` | Lõi tính toán lấy từ ToánPad, vẽ đồ thị trong sổ NoteMath cũ | Không có giao diện |
| `dich_en`, `tour` | Bản tiếng Anh; hướng dẫn lần đầu | Không đổi nội dung gốc |

### Các phân hệ

| Phân hệ | Module | Làm gì | Không làm gì |
|---|---|---|---|
| Trang chủ | `trangchu` | Giới thiệu, dẫn vào phân hệ | Không lưu bài |
| NoteMath | `notemath` và 10 module `nm_…` | Viết tay, sổ, công thức, chèn ảnh và PDF, sơ đồ tư duy | Không tính toán, không dựng hình, không mô phỏng (chỉ mở phân hệ tương ứng) |
| Soạn đề | `de_core`, `de_parse`, `de_editor`, `de_math`, `de_figure`, `de_pdf`, `de_docx` | Soạn đề, xuất Word và PDF | Không giao đề, không chấm bài, không lưu lên máy chủ |
| Mô phỏng | `mophonghientuong`, `mophong` | 132 bài theo từng lớp (công tắc `mophong_tach_lop`; tắt: 91 mục) quan sát hiện tượng, số liệu từ mô hình | Không giả sai số dụng cụ |
| Cấu trúc phân tử | `phantu` | Xem, dựng phân tử 3D, tinh thể, phức chất | Không tính hóa lượng tử |
| Thí nghiệm ảo | `thinghiem`, `ly`, `hoa`, `sinh` | 120 bài có dụng cụ, số đo và sai số | Không có môn Toán; không nêu đáp án trước khi kết thúc |
| Thí nghiệm STEM | `stem` | 52 đề tài, danh mục Thông tư 86, dự án mẫu | Không cần Thí nghiệm ảo để chạy |
| ToánPad | `toanpad` | Tính toán, đồ thị, hình phẳng, hình không gian, thống kê, tài chính | Không quản lý sổ, đề |
| Video | `video` | Bài mẫu có sẵn, danh sách video | Không thêm, sửa video trên bản web |
| Giả lập máy tính | `calc` | Chạy fx-580VN X và fx-880BTG PLUS, chỉ phím, gửi sang ToánPad | Không tự sửa bản giả lập (lấy từ hai repo riêng) |
| Góp ý | `gopy` | Gửi góp ý ẩn danh, giữ phiếu chưa gửi được | Không lưu phiếu đã gửi, không hỏi tên |

`toan` còn trong mã nhưng bài Toán đã chuyển sang Mô phỏng. `sheet` (Phiếu học tập) và `de_publish` (Phát cho học sinh) đã tắt.

## 2.2. Module gọi nhau bằng cách nào

| Cách | Dùng khi | Ví dụ |
|---|---|---|
| Khai báo `deps` trong `module.json` | Module bắt buộc phải có trước | `ly` cần `labcore`. Thiếu thì phân hệ báo “tạm dừng” |
| Đối tượng chung trên `window`, kiểm tra trước khi gọi | Module có thì tốt, không có vẫn chạy | `if(window.PHANTU) PHANTU.open(…)` |
| Địa chỉ `#…` | Chuyển phân hệ | `#toan`, `#mo-phong/<mã mục>` |
| Tin nhắn `postMessage` | Trang chính ↔ khung riêng | `{toanpad:'graphData'}` gửi ToánPad; `{bitex:'export'}` hỏi bản giả lập |
| Lõi NoteMath đăng ký phân hệ con | Trong NoteMath | Module `nm_…` chỉ dùng lõi, không gọi nhau |

ToánPad và bản giả lập chạy trong khung riêng (iframe). Bản giả lập **chỉ trả lời địa chỉ trang đã khai báo lúc dựng**.

## 2.3. Dữ liệu trong Workspace

| Nơi lưu | Giữ gì |
|---|---|
| IndexedDB `notemath` | Sổ NoteMath, ảnh trong sổ |
| IndexedDB `phs-soande` | Đề thi |
| localStorage `phs.…` | Bài thí nghiệm, cấu hình mô phỏng, phân tử, cài đặt, góp ý chờ gửi |
| localStorage `toanpad.…` | Dữ liệu các thẻ ToánPad |

Dữ liệu gắn với **địa chỉ trang**. Đổi tên miền thì trình duyệt coi là trang mới và không thấy dữ liệu cũ.

## 2.4. Database

**Đang chạy** (Supabase, PostgreSQL 17, Singapore):

| Bảng | Giữ gì | Ghi chú |
|---|---|---|
| `feedback` | Từng mục góp ý | Không có tên, email, IP |
| `feedback_rate` | Bộ đếm chống gửi dồn dập | Khóa đã băm, xóa sau 2 ngày |
| `videos` | Danh sách video | Có cờ ẩn / hiện |

**Đề xuất thêm** ở máy chủ công ty: `admin_users` (ai được vào quản trị), `admin_audit` (nhật ký thao tác).

## 2.5. API

**Đang chạy:**

| Endpoint | Việc |
|---|---|
| `POST /api/feedback` | Nhận phiếu góp ý |
| `GET <Supabase>/rest/v1/videos` | Đọc danh sách video |

**Đề xuất:** `GET /api/videos`, `GET /api/health`, và nhóm `/api/admin/…` (đăng nhập, góp ý, thống kê, CSV, video). Bảng đầy đủ: [`BACKEND.md`](docs/kien-truc/BACKEND.md) mục 2.2 và 4.3.

## 2.6. Phân quyền

| Việc | User | Admin | Staff |
|---|---|---|---|
| Dùng mọi phân hệ | Có | Có | Có |
| Gửi góp ý, xem video đang hiện | Có | Có | Có |
| Đọc, xử lý, xóa góp ý | Không | Có | Không |
| Thêm, sửa, ẩn, xóa video | Không | Có | Không |
| Máy chủ, sao lưu, nhật ký hệ thống | Không | Hôm nay: có | Khi chuyển lên công ty |
| Cấp, khóa tài khoản quản trị | Không | Không | Khi chuyển lên công ty |

- **Hôm nay:** trang không có tài khoản. Admin dùng tài khoản Supabase, Vercel, GitHub của mình. Quyền dữ liệu do PostgreSQL giữ: người dùng trang chỉ đọc được video đang hiện.
- **Kiến trúc đích:** Admin vào trang quản trị bằng tài khoản công ty; mọi thao tác được ghi lại.
- “Giáo viên / Học sinh” trong phiếu góp ý là thông tin tự khai, không tạo ra quyền nào.

## 2.7. Dịch vụ ngoài

| Dịch vụ | Dùng để | Nếu dừng thì |
|---|---|---|
| Vercel | Phát trang | Không mở được trang |
| Supabase | Góp ý, danh sách video | Góp ý chờ trên máy; không thấy danh sách video |
| GitHub | Giữ mã, kích hoạt dựng trang | Trang vẫn chạy, không phát hành được |
| jsDelivr | JSXGraph, nerdamer cho ToánPad | Một số tính năng tính toán, vẽ hình của ToánPad không chạy |
| Google Fonts | Phông chữ | Chữ đổi sang phông có sẵn trên máy |
| cdnjs (Cloudflare) | Dự phòng cho bộ vẽ công thức | Không ảnh hưởng khi bản trên trang còn chạy |
| YouTube | Phát video | Không xem được video |

---

# Phần 3. Năm điểm dễ hỏng nhất

Hiện chưa có người dùng nên chưa điểm nào gây thiệt hại thật. Danh sách xếp theo mức thiệt hại **khi đã mở**; phần “Phòng ngừa” nên xong trước ngày đó.

## 3.1. Mất bài vì dữ liệu chỉ có trên một trình duyệt

- **Dễ hỏng vì:** xóa dữ liệu duyệt web, đổi máy, máy phòng thực hành tự xóa, hoặc trang đổi tên miền. Trang chưa có nút xuất toàn bộ dữ liệu và chưa xin trình duyệt giữ dữ liệu lâu dài.
- **Dấu hiệu:** người dùng báo “mở lại không thấy sổ, đề”.
- **Xử lý ngay:** hỏi còn tệp đã tải về không, và có đang mở đúng máy, đúng trình duyệt, đúng địa chỉ cũ không. Máy chủ không có bản nào để khôi phục.
- **Phòng ngừa:** chốt tên miền chính thức **trước khi mở**, khi đó không ai bị mất bài vì đổi địa chỉ. Làm nút **Xuất / Nhập toàn bộ dữ liệu** và nhắc sao lưu. Nếu phải đổi tên miền khi đã có người dùng thì giữ địa chỉ cũ chạy song song 1–2 tháng.

## 3.2. Một lỗi ở phần dùng chung làm hỏng cả trang

- **Dễ hỏng vì:** `core` lỗi thì mọi phân hệ dừng; `labcore` lỗi thì Thí nghiệm ảo và STEM dừng. Mã vào `main` là lên trang ngay, không có bước tự chạy kiểm thử.
- **Dấu hiệu:** trang trắng, hoặc phân hệ báo “tạm dừng”. Gõ `PHS.status()` trong Console để biết module nào lỗi.
- **Xử lý ngay:** trên Vercel, đưa bản trước đó trở lại; sửa lỗi trên nhánh riêng.
- **Phòng ngừa:** kiểm thử tự động trên mỗi yêu cầu gộp, không đạt thì không gộp được; sửa `core`, `labcore` phải chạy mọi kiểm thử.

## 3.3. Góp ý, video ngừng hoặc mất dữ liệu mà không ai biết

- **Dễ hỏng vì:** Supabase gói miễn phí có thể tự tạm dừng khi ít hoạt động; chưa có lịch sao lưu; không có cảnh báo tự động; triển khai lại hàm mà bỏ qua `supabase/config.toml` thì mọi phiếu bị từ chối.
- **Dấu hiệu:** thư viện video báo chưa tải được; nhiều ngày không có góp ý mới.
- **Xử lý ngay:** vào Supabase bật lại dự án, xem nhật ký hàm `feedback`. Phiếu gửi lỗi vì mất mạng hoặc máy chủ hỏng vẫn chờ trên máy người dùng.
- **Phòng ngừa:** trước khi mở, đặt lịch sao lưu hằng tuần, thêm `/api/health` và cảnh báo email (`BACKEND.md` mục 3).

## 3.4. Đổi tên miền làm đứt cổng giả lập và chặn góp ý

- **Dễ hỏng vì:** bản giả lập chỉ trả lời địa chỉ đã khai báo; hàm góp ý chỉ nhận trang đã khai báo. Thêm Cloudflare mà không khai báo IP thật thì nhiều người bị tính chung một IP.
- **Dấu hiệu:** nút Gửi sang ToánPad báo cổng chưa mở; góp ý bị trả mã `403` hoặc `429`.
- **Xử lý ngay:** thêm địa chỉ mới vào cấu hình (`plat/dich/congty.json`, cấu hình Nginx), dựng lại, chạy `kiem_tra.sh`.
- **Phòng ngừa:** mỗi lần đổi tên miền, thử bốn việc: mở trang, Gửi sang ToánPad ở cả hai máy, gửi góp ý, xem video. Làm đủ ba việc ở `BACKEND.md` mục 4.2.

## 3.5. ToánPad phụ thuộc thư viện tải từ nơi khác

- **Dễ hỏng vì:** JSXGraph và nerdamer tải từ jsDelivr. Mạng trường chặn hoặc jsDelivr ngừng thì ToánPad thiếu chức năng. Trang cũng chưa kiểm mã băm, nên tệp bị thay ở nguồn thì trang vẫn chạy tệp đó.
- **Dấu hiệu:** hình học, đồ thị hoặc lệnh giải phương trình không chạy, các phân hệ khác bình thường.
- **Xử lý ngay:** thử mạng khác; nhờ quản trị mạng của trường cho phép `cdn.jsdelivr.net`.
- **Phòng ngừa:** đưa hai thư viện vào trang như đã làm với bộ đọc PDF và bộ vẽ công thức; sau đó đặt chính sách chỉ cho chạy mã từ nguồn cho phép.

---

# Phụ lục. Đọc tiếp ở đâu

| Cần biết | Tệp |
|---|---|
| Quy tắc làm việc, lệnh thường dùng | `CLAUDE.md` |
| Danh sách kiểm thử đầy đủ | `docs/KIEM-THU.md` |
| Lịch sử phiên bản | `docs/LICH-SU-PHIEN-BAN.md` |
| Quy tắc cập nhật, phát hành | `docs/QUY-TAC-CAP-NHAT.md` |
| Kế hoạch Vercel – Supabase | `docs/trien-khai-web/KE-HOACH.md` |
| Phương án máy chủ công ty | `docs/web/PHUONG-AN-WEB.md` |
| Đặc tả trang quản trị, máy chủ góp ý | `docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md` |
| Cài đặt Nginx | `plat/dich/congty/HUONG-DAN.md` |
