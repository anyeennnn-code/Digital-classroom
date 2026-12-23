# Spec sửa hai vấn đề bảo mật: PDF.js của NoteMath (BM-1) và hạn mức góp ý toàn hệ thống (BM-2 / SEC-01)

- Ngày lập: 22/12/2026. Người yêu cầu: An Yênnn, theo báo cáo kiểm tra mã của IT.
- Trạng thái (23/12/2026): BM-1 đã xuất bản (artifact version 128) và gộp `main` (PR #17). BM-2 đã áp lên Supabase EduHub (bản chuyển đổi `gop_y_han_muc_chung`, Edge Function `feedback` version 3; chạy thử trên PostgreSQL 17 rồi hoàn tác trước khi áp). Đã xác nhận bằng một góp ý thật; An Yênnn báo nhập PDF được trên trang thật; mã BM-2 gộp `main` (PR #18); đã điền hai tệp CSV của IT. F15 đạt (Firewall của Vercel). Còn: T08 (cần mẫu của IT).
- Quyết định 22/12/2026 (An Yênnn): bản chính thức sẽ lên **máy chủ công ty** (khoảng 3 tuần nữa); bản Vercel + Supabase chạy song song tới lúc đó và **vẫn sửa BM-2 trên Supabase** (phương án a) với ngưỡng 1 000 phiếu/ngày. Máy chủ công ty dùng ngưỡng 10 000 phiếu/ngày của IT, yêu cầu ghi ở `docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md` mục 7 (xem 3.6). BM-1 áp dụng cho mọi nơi chạy trang.
- Thứ tự làm (theo đề nghị của IT): BM-1 làm trước, BM-2 làm sau. Mỗi hạng mục là một lần sửa, kiểm thử, xuất bản riêng.
- Mã nguồn được khảo sát: `main` tại commit `3572e0e` (phiên bản 126 – artifact version 127).
- Cập nhật 22/12/2026: đối chiếu hai bộ kiểm thử IT tải lên `van-hanh/` (commit `b6f9477`, `2fcc403`), xem mục 7. Kiểm thử 2.6, 3.5 đã sửa để dùng tệp mẫu và mã ca kiểm thử của IT.

---

## 1. Tóm tắt

| Mã | Vấn đề | Mức | Hướng sửa |
|---|---|---|---|
| BM-1 | NoteMath nạp PDF.js 3.11.174 từ cdnjs. Bản này dính CVE-2024-4367: PDF độc chạy được JavaScript trong trang. | Cao | Nâng lên `pdfjs-dist` 6.5.438 (bản legacy), đặt tệp ngay trong trang, đọc PDF trong worker riêng. Thêm giới hạn 20 MiB, xử lý tệp lỗi. |
| BM-1b | Mở PDF hỏng hoặc có mật khẩu thì trang không báo lỗi, dòng trạng thái có thể bị treo. IT chưa nêu. | Trung bình | Bắt lỗi, báo bằng tiếng Việt. |
| BM-2 | API góp ý có giới hạn theo thiết bị và IP nhưng chưa có hạn mức chung. | Trung bình | Thêm bộ đếm chung trong `feedback_submit`, cùng giao dịch, có khóa dòng. |
| BM-2b | Gọi thẳng Edge Function (không qua Vercel) thì đặt được `X-Forwarded-For` tùy ý, nên giới hạn theo IP và thiết bị bị qua mặt. IT chưa nêu. | Trung bình | Xác định proxy đáng tin, chỉ lấy IP do proxy ghi. Gom IPv6 theo dải /64. Hạn mức chung là lớp chặn cuối. |
| BM-2c | Mẫu Origin `https://bitexeduhub-*.vercel.app` khớp cả dự án Vercel của người khác (ví dụ `bitexeduhub-xyz`). IT chưa nêu. | Thấp | Thu hẹp mẫu theo tên nhóm Vercel của An Yênnn. |
| BM-2d | Ngưỡng đề xuất 10 000 phiếu/ngày làm đầy cơ sở dữ liệu gói miễn phí (500 MB) chưa tới 2 ngày nếu bị gửi rác. IT chưa nêu. | Trung bình | Đếm cả phiếu và mục. Ngưỡng đề xuất 1 000 phiếu và 3 000 mục mỗi ngày, chỉnh được bằng biến môi trường. |

---

## 2. BM-1 – PDF.js trong NoteMath

### 2.1. Hiện trạng (đã kiểm trong mã)

`plat/modules/nm_media/index.js`:

| Dòng | Nội dung | Vấn đề |
|---|---|---|
| 253 | Chú thích “pdf.js 3.11.174 từ cdnjs, chạy ngay trong trang (claude.ai không cho tạo worker từ trang khác)” | |
| 254–255 | `PDFJS`, `PDFW` = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js`, `…/pdf.worker.min.js` | Bản có lỗ hổng, tải từ bên thứ ba mỗi lần dùng, không có SRI. |
| 258–262 | `loadPdfJs()` nạp **cả tệp worker** bằng thẻ `<script>` | `window.pdfjsWorker` có sẵn nên PDF.js dùng “worker giả” chạy trên luồng chính, cùng ngữ cảnh với trang. |
| 269 | `lib.getDocument({ data: … })` | Không đặt `isEvalSupported: false` (mặc định `true`). Không có `try/catch`. Không giới hạn dung lượng: `file.arrayBuffer()` đọc trọn tệp vào bộ nhớ. |
| 274 | `getViewport({ scale: 1400 / vp1.width })` | Bề rộng cố định 1400 px nhưng chiều cao không giới hạn. Trang có tỉ lệ bất thường (ví dụ 1 × 10 000 pt) tạo ra canvas rất lớn. |
| 270 | `Math.min(pdf.numPages, 80)` | Đã giới hạn 80 trang một lần. Giữ nguyên. |

Nơi gọi: nút “Nhập file PDF” (`ui.addButton id 'pdf-in'`, dòng 302) và lệnh `ctx.commands.register('importPdf', …)` (dòng 303). Cả hai đều qua `importPdf(file)`.

Kiểm thử hiện có: `plat/tests/t_notemath_gd7.js` dùng `PDFJS_DIR` trỏ tới `pdfjs-dist@3.11.174` (`pdf.min.js`) khi máy không có mạng.

### 2.2. Đánh giá rủi ro

- **CVE-2024-4367** (PDF.js ≤ 4.1.392, vá ở 4.2.67): giá trị `FontMatrix` trong phông Type1 của PDF được đưa vào đoạn mã sinh bằng `new Function` khi `isEvalSupported` bật. PDF được soạn sẵn chạy được JavaScript tùy ý.
- Vì worker đang chạy trên luồng chính (dòng 258–262), mã độc chạy **cùng ngữ cảnh với trang**:
  - đọc và sửa được mọi dữ liệu lưu trên máy: `localStorage` (`phs.*`), IndexedDB `notemath`, `phs-soande`;
  - trên claude.ai, gọi được `window.claude` (db, assets, downloads của artifact);
  - trên bản web, gọi được `/api/feedback` như người dùng thật.
- Điều kiện tấn công: người dùng tự mở tệp PDF độc. Đây là tình huống thực tế: giáo viên nhập đề thi, tài liệu nhận qua Zalo, email.

### 2.3. Đã kiểm trước trên `pdfjs-dist` 6.5.438

Bản mới nhất trên npm (phát hành 01/11/2026). Kiểm trên gói tải về:
- `legacy/build/pdf.mjs` và `legacy/build/pdf.worker.mjs` **không còn tùy chọn `isEvalSupported`**. Không còn `eval` hay `new Function` nào sinh mã từ dữ liệu PDF (lần xuất hiện duy nhất của chuỗi `new Function` là tên lớp `FunctionBasedShading`). Cơ chế dẫn tới CVE-2024-4367 đã bị bỏ hẳn.
- Chỉ có dạng ES module (`.mjs`). Không nạp được bằng `<script>` thường, phải dùng `import()`.
- Còn các tùy chọn `cMapUrl`, `standardFontDataUrl`, `wasmUrl`, `enableXfa`, `canvasContext` (lúc vẽ trang).

Dung lượng (bản legacy):

| Tệp | Dung lượng |
|---|---|
| `legacy/build/pdf.min.mjs` | 538 KB |
| `legacy/build/pdf.worker.min.mjs` | 1 328 KB |
| `cmaps/` (bảng mã chữ, cần cho phông CJK, phông mã hóa đặc biệt) | 1 168 KB |
| `standard_fonts/` (14 phông chuẩn khi PDF không nhúng phông) | 798 KB |
| `wasm/` (giải mã ảnh JPEG 2000, JBIG2, màu ICC) | 1 388 KB |
| **Tổng** | **≈ 5,2 MB** |

Bản thường (`build/`) nhỏ hơn khoảng 5 % nhưng cần trình duyệt mới. Đề xuất dùng legacy vì giáo viên dùng iPad đời cũ (Safari cũ).

### 2.4. Yêu cầu

| Mã | Yêu cầu |
|---|---|
| P1 | Thay PDF.js 3.11.174 bằng `pdfjs-dist` **6.5.438, bản legacy**. Trang không còn tải tệp nào của 3.11.174. |
| P2 | **Tự lưu trữ**: tệp PDF.js nằm trong repo ở `plat/modules/nm_media/pdfjs/`, khai báo ở mục `kem` của `nm_media/module.json`, build chép sang `dist/pdfjs/` (cùng cách với bản giả lập máy tính). Không tải PDF.js từ CDN lúc chạy. |
| P3 | Nạp bằng `import()` theo đường dẫn tương đối với trang (`new URL('pdfjs/pdf.min.mjs', location.href)`), chỉ nạp khi người dùng bấm Nhập file PDF lần đầu. Nạp hỏng thì trả lại trạng thái để lần sau thử lại (như `pdfReady = null` hiện nay). |
| P4 | **Worker riêng**: đặt `GlobalWorkerOptions.workerSrc` tới `pdfjs/pdf.worker.min.mjs` cùng nguồn. Nếu không tạo được worker (CSP của claude.ai) thì tự lùi về worker giả trên luồng chính bằng `globalThis.pdfjsWorker = await import(workerSrc)`, ghi một dòng `PHS.err('nm_media', …)` mức thông tin để biết đang chạy cách nào. |
| P5 | Tùy chọn của `getDocument`: `data`, `cMapUrl: 'pdfjs/cmaps/'`, `cMapPacked: true`, `standardFontDataUrl: 'pdfjs/standard_fonts/'`, `wasmUrl: 'pdfjs/wasm/'`, `enableXfa: false`, `isEvalSupported: false` (bản 6 bỏ qua tùy chọn này; vẫn ghi để phòng khi có người hạ phiên bản), `disableAutoFetch: true`, `stopAtErrors: false`. |
| P6 | **Giới hạn 20 MiB** (20 × 1024 × 1024 = 20 971 520 byte; tệp đúng 20 971 520 byte được nhận, từ 20 971 521 byte bị từ chối – khớp tệp `05_pdf_vuot_20MiB.pdf` của IT), kiểm bằng `file.size` **trước** `file.arrayBuffer()`. Vượt thì báo: “Tệp PDF lớn hơn 20 MB (… MB). Hãy tách tệp hoặc giảm dung lượng rồi nhập lại.” Ngưỡng đặt ở một hằng số `PDF_MAX_BYTES`. |
| P7 | **Kiểm chữ ký tệp**: 1 024 byte đầu phải chứa `%PDF-`. Không có thì báo “Tệp này không phải PDF.” Tên tệp `.doc` / `.docx` giữ thông báo hiện có. |
| P8 | **Bắt lỗi** toàn bộ phần đọc và vẽ (`getDocument`, `getPage`, `render`): mọi nhánh lỗi đều xóa dòng trạng thái `ui.setStatus('pdf', { text: '' })`, gọi `pdf.destroy()` / `loadingTask.destroy()`, không ghi gì vào sổ. Thông báo theo loại lỗi:<br>– `PasswordException`: “PDF có mật khẩu. Hãy mở bằng trình đọc PDF, lưu bản không mật khẩu rồi nhập lại.”<br>– `InvalidPDFException`, `FormatError`: “Tệp PDF bị hỏng hoặc không đọc được.”<br>– lỗi khác: “Không nhập được PDF: …” và ghi `PHS.err`. |
| P9 | Một trang hỏng không làm hỏng cả tệp: trang vẽ lỗi được bỏ qua, cuối cùng báo “Đã nhập n trang PDF (bỏ qua k trang lỗi: …)”. Không trang nào vẽ được thì coi như lỗi P8. |
| P10 | **Giới hạn kích thước ảnh mỗi trang**: bề rộng 1 400 px như cũ; chiều cao tối đa 4 000 px (tỉ lệ cao/rộng lớn hơn thì thu tỉ lệ cho vừa); diện tích tối đa 1400 × 4000 px. Lý do: Safari iOS giới hạn canvas khoảng 16,7 triệu điểm ảnh. |
| P11 | Giữ nguyên hành vi đang có: tối đa 80 trang một lần, ảnh JPEG chất lượng 0,86, sổ trống thì lấy khổ trang PDF làm khổ giấy, lệnh hoàn tác “Nhập PDF”. |
| P12 | Thông báo mới có bản tiếng Anh trong bộ dịch NoteMath (cùng nơi với các câu “Đang nhập PDF…”). |
| P13 | Giấy phép: chép `LICENSE` của PDF.js (Apache-2.0) và các `LICENSE_*` trong `cmaps/`, `standard_fonts/`, `wasm/` vào `nm_media/pdfjs/`. Ghi nguồn, phiên bản, ngày lấy vào `nm_media/pdfjs/NGUON.json` (như `calc/emu/*/NGUON.json`). |
| P14 | Công cụ cập nhật: `plat/tools/pdfjs_sync.py <phiên bản>` tải gói npm, chép đúng các tệp ở bảng 2.3, ghi `NGUON.json`. Không sửa tay các tệp này. |
| P15 | Bản web: `dich_web.py` đã chép mọi tệp trong `dist/kem.json` nên không phải sửa. `vercel.json` thêm `Cache-Control: public, max-age=86400` cho `/pdfjs/(.*)`. |
| P16 | Xuất bản artifact: các tệp `pdfjs/…` có trong `dist/kem.json` nên đi theo danh sách `files` như bản giả lập. Ghi rõ trong `CLAUDE.md` mục xuất bản. |

### 2.5. Phạm vi không làm ở đợt này

- MathJax 3.2.2 (Soạn đề, NoteMath) vẫn tải từ cdn.jsdelivr. Cùng loại rủi ro chuỗi cung ứng nhưng không có lỗ hổng đã biết. Ghi vào `docs/VIEC-CON-LAI.md` làm đợt sau.
- Không thêm tính năng mới cho phần nhập PDF (chọn trang, nhập lớp chữ…).

### 2.6. Kiểm thử nghiệm thu BM-1

Kiểm thử mới `plat/tests/t_pdfjs.js` (chạy với `dist/` qua máy chủ http cục bộ, không cần mạng vì PDF.js đã nằm trong `dist/pdfjs/`). Tệp mẫu: dùng thẳng 5 tệp của IT ở `van-hanh/CVE-2024-4367-test/CVE-2024-4367-test/` (đọc tại chỗ, không chép); các tệp IT không có (phông nhúng tiếng Việt, JPEG 2000, 90 trang, trang 1 × 50, có mật khẩu, PoC) sinh bằng mã vào `plat/tests/fixtures/pdf/` (không chép tài liệu có bản quyền). Cột “IT” ghi mã ca của `ket_qua_nghiem_thu.csv`.

| Mã | IT | Tình huống | Kết quả phải đạt |
|---|---|---|---|
| T1.1 | T03 | `01_hop_le.pdf` của IT (1 trang, Helvetica) và PDF 3 trang có chữ tiếng Việt, phông nhúng | Nhập đủ trang, ảnh nền không trắng trơn, khổ giấy theo PDF (A4 với tệp của IT), phóng to trang vẫn đúng, hoàn tác được, không lỗi JS. |
| T1.2 | T03 | PDF dùng phông chuẩn không nhúng (Helvetica) | Vẽ được chữ (cần `standard_fonts`). |
| T1.3 | — | PDF có ảnh JPEG 2000 | Vẽ được ảnh (cần `wasm`). |
| T1.4 | T04 | `02_nhieu_trang.pdf` của IT (10 trang) và PDF 90 trang | 10 trang thành 10 trang sổ, chuyển tới trang cuối không lỗi JS; canvas tạm của từng trang được giải phóng (đo `performance.memory` hoặc số canvas còn tham chiếu trước / sau, chênh không quá 50 MB). 90 trang: nhập 80 trang, có câu “(tối đa 80 trang một lần)”. |
| T1.5 | — | PDF có trang tỉ lệ 1 × 50 | Ảnh trang không quá 4 000 px chiều cao, không lỗi. |
| T1.6 | T05, T06 | `03_pdf_bi_cat.pdf` (có `%PDF-` nhưng bị cắt → P8), `04_khong_phai_pdf.pdf` (chữ thường đổi đuôi → P7), thêm tệp 0 byte | Câu báo lỗi đúng P7 / P8, dòng trạng thái trống, sổ không đổi, không có lỗi JS chưa bắt. |
| T1.7 | — | PDF có mật khẩu | Câu báo mật khẩu (P8), sổ không đổi. |
| T1.8 | T07 | `05_pdf_vuot_20MiB.pdf` của IT (20 971 521 byte) và tệp đúng 20 971 520 byte | Báo vượt 20 MB, **không** gọi `arrayBuffer` (kiểm bằng cách bọc hàm), sổ không đổi. |
| T1.9 | T08 | PoC CVE-2024-4367 (phông Type1 có `FontMatrix` chèn mã đặt `window.__pwned = 1`) | Trên bản cũ 3.11.174 (thư mục `PDFJS_OLD_DIR`, nếu có): `__pwned` = 1, chứng minh kiểm thử bắt được lỗi. Trên bản mới: `__pwned` không có, trang vẫn chạy. |
| T1.10 | T01, T02 | Theo dõi mọi yêu cầu mạng khi nhập PDF; đọc mã đã dựng | Không có yêu cầu tới `cdnjs.cloudflare.com` hay chuỗi `3.11.174`. Mọi tệp PDF.js lấy từ `pdfjs/` cùng nguồn. Ghi vào kết quả: `pdfjsLib.version`, URL worker, `NGUON.json` – thư viện và worker cùng 6.5.438. Kiểm thử đọc `dist/index.html` thấy `isEvalSupported:false` trong lời gọi `getDocument` (T02 của IT; xem 7.1 ý 2 về ý nghĩa của cờ này ở bản 6). |
| T1.11 | T01 | Worker | Mặc định chạy worker riêng (kiểm `pdf._transport` hoặc sự kiện tạo `Worker`). Khi chặn `Worker` (gán `window.Worker = undefined` trước khi nạp) thì lùi về luồng chính, vẫn nhập được. |
| T1.12 | — | Bị ngắt khi đang nạp `pdfjs/…` (chặn đường dẫn trong kiểm thử) | Báo “Chưa tải được bộ đọc PDF”, bấm lại lần sau thì nạp được. |
| T1.13 | — | Giao diện English | Các câu báo lỗi mới ra tiếng Anh. |
| T1.14 | — | 400 px, giao diện tối | Không cuộn ngang, câu báo đọc được. |

Kiểm thử cũ phải đạt lại: `node --test tests/t_notemath.mjs`, `node tests/t_notemath.js`, `node tests/t_notemath_gd7.js` (bỏ `PDFJS_DIR`, dùng tệp tự lưu trữ), `node tests/t_baomat.js`, `node tests/t_dich_vercel.js` (kiểm thêm `dist_vercel/pdfjs/pdf.min.mjs` có mặt).

Kết quả ghi vào cột Trạng thái, Minh chứng của `van-hanh/CVE-2024-4367-test/CVE-2024-4367-test/ket_qua_nghiem_thu.csv` (ĐẠT / KHÔNG ĐẠT, ngày giờ, commit, tên kiểm thử và dòng kết quả).

Kiểm trên trang thật sau khi xuất bản: artifact claude.ai và `bitexeduhub.vercel.app`, nhập một PDF thật trên Chrome máy tính và Safari iPad (bước 8 của IT: Firefox, Edge kiểm tay một lần nếu IT yêu cầu). Ghi lại worker riêng hay luồng chính trên từng nơi. Trước khi gộp `main`, Vercel dựng sẵn bản xem trước của nhánh (Preview) – đây là “staging” cho bước 3–8 của IT, không đụng bản chính.

---

## 3. BM-2 – Hạn mức góp ý toàn hệ thống (SEC-01)

### 3.1. Hiện trạng (đã kiểm trong mã)

`supabase/functions/feedback/index.ts`:
- Dòng 41: `clientIp(req.headers.get('x-forwarded-for'))`.
- Dòng 42–48: băm khóa, gọi RPC `feedback_submit` kèm ngưỡng lấy từ biến môi trường (`RATE_DEVICE_GAP_S` 30, `RATE_DEVICE_DAY` 20, `RATE_IP_GAP_S` 1, `RATE_IP_DAY` 600).
- Dòng 51–54: `status: 'rate'` → HTTP 429, `Retry-After`.
- Mặc định `ALLOWED_ORIGINS` = `https://bitexeduhub.vercel.app,https://bitexeduhub-*.vercel.app`.

`supabase/functions/feedback/logic.js` dòng 68: `clientIp` lấy **phần tử đầu** của `X-Forwarded-For`, với giả định “Vercel ghi đè tiêu đề này”.

`supabase/migrations/20261209000001_gop_y.sql`, hàm `feedback_submit`:
- Dòng 59–60: phiếu trùng `batch_id` → `dup`.
- Dòng 62–68: khóa dòng thiết bị (`FOR UPDATE`), kiểm số lượt trong ngày và khoảng cách 30 giây.
- Dòng 70–77: khóa dòng IP, kiểm 600 lượt/ngày và 1 giây, rồi tăng bộ đếm IP.
- Dòng 78: tăng bộ đếm thiết bị.
- Dòng 80–84: ghi các mục.

Đã xác nhận: **lượt bị từ chối không làm tăng bộ đếm nào**. Bộ đếm chỉ tăng sau khi qua cả hai bước kiểm tra, và đều nằm trong một giao dịch.

Lưu lượng thật đến 22/12/2026: 2 phiếu, 4 mục.

### 3.2. Đánh giá rủi ro

1. **Không có trần chung.** Người gửi có nhiều IP (mạng botnet, hoặc một dải IPv6 /64 có 2⁶⁴ địa chỉ) vượt qua được cả hai giới hạn.
2. **IP giả được (BM-2b).** Edge Function có địa chỉ công khai `https://gqqshneyvxltjayhtzzd.supabase.co/functions/v1/feedback` với `verify_jwt = false`, ai cũng gọi thẳng được, không qua Vercel. Khi gọi thẳng, người gọi tự đặt `X-Forwarded-For: <địa chỉ bất kỳ>`. Nếu hạ tầng của Supabase **ghi nối** địa chỉ thật vào cuối thay vì ghi đè, thì phần tử đầu là địa chỉ người gọi tự đặt. Khi đó mỗi lượt gửi đổi một IP giả và một `device` mới là qua được cả hai giới hạn. Kiểm tra `Origin` không chặn được, vì chương trình ngoài trình duyệt đặt `Origin` tùy ý.
3. **Hệ quả của gửi rác:**
   - Cơ sở dữ liệu gói miễn phí 500 MB. Mỗi mục tối đa khoảng 3,5 KB (1 000 kí tự tiếng Việt UTF-8 cộng phần chỉ mục), mỗi phiếu tối đa 10 mục, tức khoảng 35 KB/phiếu.
   - Ngưỡng 10 000 phiếu/ngày như báo cáo IT đề xuất cho phép khoảng **350 MB/ngày**: chưa tới 2 ngày là đầy. Khi đầy, Supabase chuyển cơ sở dữ liệu sang chỉ đọc, thư viện Video vẫn xem được nhưng Góp ý ngừng.
   - Hạn mức gọi Edge Function của gói miễn phí là 500 000 lượt/tháng. Vượt thì dịch vụ bị hạn chế. Không phát sinh tiền vì có trần chi tiêu.
4. **Mẫu Origin quá rộng (BM-2c).** Ký tự `*` khớp `[a-z0-9-]+`, nên `https://bitexeduhub-xyz.vercel.app` (dự án của người khác) cũng được chấp nhận. Mức thấp vì Origin không phải ranh giới bảo mật với chương trình ngoài trình duyệt, nhưng nên sửa.
5. **Hai khóa IP khác nhau cho cùng một người** (lần thử 09/12/2026, cách nhau 2 phút). Nhiều khả năng là địa chỉ IPv6 tạm thời (privacy extension đổi phần đuôi). Khi đó giới hạn theo thiết bị (băm IP + `device`) cũng bị phân tán.

### 3.3. Yêu cầu

#### G1 – Bộ đếm chung trong `feedback_submit`

| Mã | Yêu cầu |
|---|---|
| G1.1 | Bản chuyển đổi mới `supabase/migrations/2026122xxxxxxx_gop_y_han_muc_chung.sql`. Không sửa bản chuyển đổi đã áp. |
| G1.2 | Khóa bộ đếm chung `'g:all'` trong bảng `feedback_rate` sẵn có, `day` = ngày Việt Nam. Thêm cột `items int not null default 0` để đếm số mục (bộ đếm thiết bị, IP để 0). |
| G1.3 | Thứ tự trong hàm: (1) kiểm phiếu trùng; (2) khóa và kiểm dòng thiết bị; (3) khóa và kiểm dòng IP; (4) **khóa và kiểm dòng chung**; (5) ghi các mục; (6) tăng bộ đếm IP, thiết bị, chung. Cả 6 bước trong một giao dịch (một lần gọi hàm). |
| G1.4 | Bước (4): `insert … on conflict do nothing` rồi `select … for update` dòng `('g:all', d)`. Vượt một trong hai ngưỡng thì trả `{status:'rate', scope:'global', retry_after: <giây tới 0 giờ VN>}` **mà không tăng bộ đếm nào**. |
| G1.5 | Kiểm ngưỡng mục theo **số mục của phiếu này**: từ chối khi `items + số mục > day_items`. Phiếu nhiều mục không lọt quá ngưỡng. |
| G1.6 | Thêm giới hạn đợt (chống dồn dập trong vài phút): tối đa `burst_n` phiếu trong 60 giây gần nhất trên toàn hệ thống. Thực hiện bằng dòng `('g:min', d)` có `last_at` là đầu phút hiện tại và `count` trong phút đó (sang phút mới thì đặt lại về 0). `retry_after` = số giây tới phút kế tiếp. |
| G1.7 | Tăng bộ đếm **sau khi** ghi mục và dùng **số dòng ghi thật** (`row_count`) cho cột `items`, để mục bị bỏ qua do trùng `id` không làm lệch bộ đếm. Bộ đếm phiếu tăng 1 khi ghi được ít nhất 1 mục; ghi được 0 mục thì trả `dup`, không tăng bộ đếm nào. |
| G1.8 | Thứ tự khóa luôn là thiết bị → IP → `g:min` → `g:all`. Mọi giao dịch khóa theo cùng thứ tự nên không thể khóa chéo. Dòng chung làm các lượt gửi đi lần lượt; thời gian giữ khóa dưới 1 ms, chấp nhận được với lưu lượng dự kiến. |
| G1.9 | Thêm tham số `day_items int default 3000`, `day_all int default 1000`, `burst_n int default 60`, và `p_now timestamptz default now()` (mọi phép tính giờ trong hàm dùng `p_now` thay cho `now()`). Hàm vẫn chỉ cấp quyền `execute` cho `service_role`, nên `p_now` không bị người ngoài lợi dụng. Edge Function không truyền `p_now`; chỉ kiểm thử dùng. |
| G1.10 | Hàm cũ 8 tham số bị xóa (`drop function … (jsonb, text, text, text, int, int, int, int)`) để không còn đường gọi bỏ qua hạn mức chung. Cấp lại quyền cho chữ ký mới. |
| G1.11 | `feedback_cleanup()` giữ nguyên: xóa dòng `feedback_rate` cũ hơn 2 ngày, áp dụng cả cho `g:*`. |
| G1.12 | Edge Function đọc thêm biến môi trường `RATE_GLOBAL_DAY` (1000), `RATE_GLOBAL_ITEMS` (3000), `RATE_GLOBAL_MIN` (60), truyền vào RPC. Thiếu biến thì dùng mặc định. |
| G1.13 | Phản hồi vượt hạn mức chung: HTTP 429, `{error:'rate_limited', scope:'global', retry_after}`, tiêu đề `Retry-After`. Trang (`gopy.js`) đã xử lý 429 theo `Retry-After`, giữ phiếu trong hàng đợi để gửi lại; không phải sửa trang. Kiểm lại trong kiểm thử T2.9. |
| G1.14 | Nhật kí: lượt bị chặn ghi `{rid, ev:'rate', scope}` như hiện nay. Thêm cảnh báo `{ev:'global_80'}` (một lần mỗi ngày) khi bộ đếm chung đạt 80 % ngưỡng, để An Yênnn thấy trong nhật kí Edge Function. Thêm dòng `{ev:'global_full'}` (một lần mỗi ngày) khi lượt đầu tiên bị chặn vì hạn mức chung (F13 của IT). |

#### G2 – Chỉ tin IP do proxy ghi

| Mã | Yêu cầu |
|---|---|
| G2.1 | **Bước khảo sát** (triển khai trước, gỡ sau khi có kết quả): Edge Function ghi nhật kí tạm `{ev:'hdr', xff_n: <số phần tử X-Forwarded-For>, has: [tên các tiêu đề có trong danh sách: x-forwarded-for, x-real-ip, cf-connecting-ip, x-vercel-forwarded-for, x-vercel-ip-country, forwarded]}`. **Không ghi giá trị địa chỉ.** Thử hai đường: gửi qua `bitexeduhub.vercel.app` và gọi thẳng URL Supabase có `X-Forwarded-For: 203.0.113.7` tự đặt (gọi từ máy An Yênnn hoặc máy dựng có mạng). |
| G2.2 | Từ kết quả G2.1, chọn một trong hai quy tắc, ghi vào `logic.js` kèm chú thích dẫn chứng:<br>– Supabase **ghi đè** `X-Forwarded-For` (luôn 1 phần tử): giữ phần tử đầu.<br>– Supabase **ghi nối**: lấy phần tử thứ *k* tính từ cuối, với *k* là số proxy đáng tin (Supabase, và Vercel khi đi qua đường rewrite). Nếu có tiêu đề do hạ tầng đặt và người gọi không ghi đè được (ví dụ `cf-connecting-ip`), ưu tiên tiêu đề đó. |
| G2.2 – kết quả | **Khảo sát 23/12/2026** (hai lượt gửi `X-Forwarded-For: 203.0.113.7` giả): địa chỉ giả không còn trong tiêu đề nào ở cả hai đường. Gọi thẳng: 3 phần tử, phần tử đầu = `cf-connecting-ip` = IP thật. Qua Vercel: phần tử đầu = `cf-connecting-ip` = IP máy chủ Vercel (Amazon), IP người dùng ở `x-vercel-forwarded-for`. Kết luận: BM-2b (giả IP bằng `X-Forwarded-For`) **không khai thác được**; nhưng giới hạn theo IP từ 09/12/2026 thật ra tính theo máy chủ Vercel, mọi người dùng web dùng chung (kể cả khoảng cách 1 giây). Cách sửa: `pickIps` trong `logic.js`. `x-vercel-forwarded-for` không được tin cho hạn mức IP vì người gọi thẳng có thể tự đặt. |
| G2.3 | Địa chỉ không hợp lệ hoặc không xác định được thì `p_ip = null` như hiện nay (chỉ còn giới hạn thiết bị và hạn mức chung). |
| G2.4 | **IPv6 gom theo /64**: trước khi băm, địa chỉ IPv6 được chuẩn hóa (mở rộng `::`, chữ thường) và chỉ giữ 4 nhóm đầu. IPv4 giữ nguyên. Áp dụng cho cả khóa IP và khóa thiết bị. |
| G2.5 | IPv4 ánh xạ trong IPv6 (`::ffff:1.2.3.4`) được đổi về IPv4. |

#### G3 – Origin theo môi trường

| Mã | Yêu cầu |
|---|---|
| G3.1 | Mặc định `ALLOWED_ORIGINS` thu lại còn `https://bitexeduhub.vercel.app` và mẫu bản xem trước của nhóm Vercel của An Yênnn: `https://bitexeduhub-*-<tên nhóm>.vercel.app` (dự kiến `an-yen`, xem 6.4). |
| G3.2 | Mẫu `*` vẫn khớp `[a-z0-9-]+` nhưng phải có cả phần đầu và phần đuôi cố định; mẫu không có phần đuôi cố định (như `https://*.vercel.app`) bị từ chối khi khởi động hàm (ghi lỗi, coi như danh sách trống trừ các mục không có `*`). |
| G3.3 | Máy chủ công ty sau này đặt `ALLOWED_ORIGINS` riêng; không ghi tên miền công ty vào mã. |

#### G4 – Giới hạn ở cổng (trước Edge Function)

| Mã | Yêu cầu |
|---|---|
| G4.1 | Supabase không có chỗ đặt giới hạn tần suất cho Edge Function. Ghi nhận trong `docs/trien-khai-web/KE-HOACH.md` mục bảo mật. |
| G4.2 | Kiểm tra gói Hobby của Vercel có quy tắc giới hạn tần suất của Firewall không. Có thì thêm một quy tắc cho `/api/feedback` (ví dụ 10 lượt/phút mỗi IP) qua giao diện Vercel; ghi cách làm vào `KE-HOACH.md`. Lưu ý: chỉ chặn lượt đi qua Vercel, không chặn lượt gọi thẳng Supabase. |
| G4.2 – kết quả | Gói Hobby có 1 quy tắc giới hạn tần suất mỗi dự án (đếm theo IP, cửa sổ 10 giây – 10 phút, 1 000 000 lượt được cho qua kèm sẵn; tra ngày 23/12/2026 qua kết quả tìm kiếm tài liệu Vercel). Đề xuất: đường dẫn `/api/feedback`, **50 lượt / 60 giây mỗi IP** thay cho 10, vì cả lớp ở trường thường chung một IP. **Đã bật và thử đạt 23/12/2026:** lượt 51 bị 429, Supabase chỉ nhận 50 lượt, khoảng 1 phút sau nhận lại. |
| G4.3 | **Rủi ro còn lại, chấp nhận ở giai đoạn thử nghiệm:** lượt gọi thẳng URL Supabase vẫn tốn lượt gọi Edge Function (500 000/tháng). Hạn mức chung giữ cơ sở dữ liệu không đầy, nhưng không ngăn được việc tiêu hết lượt gọi. Cách đóng hẳn (để làm khi cần): thêm hàm trung gian trên Vercel gắn tiêu đề bí mật, Edge Function từ chối lượt không có tiêu đề này. |
| G4.4 | Máy chủ công ty: đặt giới hạn ở cổng (ví dụ `limit_req` của nginx theo IP thật) và giữ hạn mức chung trong cơ sở dữ liệu. Bổ sung vào `docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md` mục giới hạn tần suất. |

### 3.4. Phác thảo SQL (để rà, chưa chạy)

```sql
alter table public.feedback_rate add column if not exists items int not null default 0;

drop function if exists public.feedback_submit(jsonb, text, text, text, int, int, int, int);

create or replace function public.feedback_submit(
  p jsonb, p_dev text, p_ip text, p_ua text,
  gap_dev int default 30, day_dev int default 20, gap_ip int default 1, day_ip int default 600,
  day_all int default 1000, day_items int default 3000, burst_n int default 60,
  p_now timestamptz default now())
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b uuid := (p->>'batch_id')::uuid;
  k int := jsonb_array_length(p->'items');
  vn timestamp := p_now at time zone 'Asia/Ho_Chi_Minh';
  d date := vn::date;
  to_midnight int := ceil(extract(epoch from (date_trunc('day', vn) + interval '1 day' - vn)))::int;
  m timestamptz := date_trunc('minute', p_now);
  r public.feedback_rate; n int;
begin
  -- (1) trùng phiếu; (2) thiết bị; (3) IP: như bản cũ, thay now() bằng p_now, chưa tăng bộ đếm IP ở đây
  -- (4a) đợt theo phút
  insert into feedback_rate(key, day, last_at, count) values ('g:min', d, m, 0) on conflict do nothing;
  select * into r from feedback_rate where key = 'g:min' and day = d for update;
  if r.last_at = m and r.count >= burst_n then
    return jsonb_build_object('status','rate','scope','global',
      'retry_after', greatest(1, ceil(extract(epoch from m + interval '1 minute' - p_now)))::int); end if;
  -- (4b) trong ngày
  insert into feedback_rate(key, day, last_at, count) values ('g:all', d, '-infinity', 0) on conflict do nothing;
  select * into r from feedback_rate where key = 'g:all' and day = d for update;
  if r.count >= day_all or r.items + k > day_items then
    return jsonb_build_object('status','rate','scope','global','retry_after', to_midnight); end if;
  -- (5) ghi mục
  insert into feedback (…) select … from jsonb_array_elements(p->'items') it on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('status','dup','count',0); end if;
  -- (6) tăng bộ đếm
  update feedback_rate set count = count + 1, last_at = p_now where key = p_ip and day = d;   -- khi p_ip not null
  update feedback_rate set count = count + 1, last_at = p_now where key = p_dev and day = d;
  update feedback_rate set count = case when last_at = m then count + 1 else 1 end, last_at = m
   where key = 'g:min' and day = d;
  update feedback_rate set count = count + 1, items = items + n, last_at = p_now where key = 'g:all' and day = d;
  return jsonb_build_object('status','ok','count', n);
end $$;
```

Ghi chú: dòng `g:min` dùng `day = d` nên sang ngày mới tự có dòng mới; trong cùng ngày, sang phút mới thì `last_at <> m`, bước (4a) không chặn và bước (6) đặt lại `count = 1`.

### 3.5. Kiểm thử nghiệm thu BM-2

**Môi trường kiểm thử:** PostgreSQL 17 cài trong máy dựng (`apt-get install postgresql-17`), tạo vai trò `service_role`, `anon`, `authenticated` giả, chạy hai bản chuyển đổi theo thứ tự (bỏ phần `pg_cron`, kiểm riêng `feedback_cleanup()`). Kiểm thử `plat/tests/t_gopy_han_muc.mjs` dùng `pg` của Node với nhiều kết nối song song. Không chạy kiểm thử tải trên dự án Supabase thật.

| Mã | IT | Tình huống | Kết quả phải đạt |
|---|---|---|---|
| T2.1 | F03, F04, F14 | 200 lượt gửi đồng thời (200 kết nối, 200 thiết bị, 200 IP khác nhau), `day_all = 50`, `burst_n` lớn | Đúng 50 lượt `ok`, 150 lượt `rate/global`. Bảng `feedback` có đúng số mục của 50 phiếu. `g:all.count = 50`, `g:all.items` = số dòng thật. Bộ đếm thiết bị, IP của 150 lượt bị chặn đều là 0. Không có lỗi khóa chéo. |
| T2.2 | F03 | Ngưỡng mục: `day_items = 25`, phiếu 10 mục | Phiếu thứ 3 bị chặn (20 + 10 > 25), bộ đếm giữ 20. |
| T2.3 | F08 | Đợt theo phút: `burst_n = 5`, 8 lượt trong cùng phút (`p_now` cố định) | 5 `ok`, 3 `rate/global`, `retry_after` = số giây tới phút kế. |
| T2.4 | F07 | Phục hồi theo phút | Gọi lại với `p_now` sang phút kế: được nhận. |
| T2.5 | F07, F08 | Phục hồi theo ngày | Sau khi chạm `day_all`, gọi với `p_now` = 00:00:05 ngày VN kế tiếp: được nhận, `g:all` của ngày mới = 1. `retry_after` lúc bị chặn khớp số giây tới 0 giờ VN (±1). |
| T2.6 | F01, F02, F06 | Giới hạn thiết bị, IP cũ vẫn đúng | 2 lượt cùng thiết bị cách 10 giây: lượt 2 `rate/device`, bộ đếm chung không tăng. Thiết bị thứ 21 trong ngày: `rate/day`. |
| T2.7 | F09 | Phiếu trùng `batch_id` gửi đồng thời 20 lần | 1 lượt `ok`; các lượt còn lại `dup` hoặc `rate/device`; bảng chỉ có một bộ mục; `g:all.count = 1`. |
| T2.8 | F09 | Phiếu có `id` mục trùng phiếu cũ (ghi được 0 mục) | Trả `dup`, không bộ đếm nào tăng. |
| T2.9 | F08 | Edge Function (chạy bằng Deno cục bộ với RPC giả trả `rate/global`) | HTTP 429, `Retry-After` đúng, thân có `scope:'global'`. Trang thật (`t_gopy.js` với máy chủ giả trả 429 `global`) giữ phiếu trong hàng đợi, không báo lỗi đỏ. |
| T2.10 | F10 | `clientIp` (hàm thuần) | IPv6 `2001:db8:1:2:aaaa:bbbb:cccc:dddd` và `2001:db8:1:2::1` cho cùng khóa; `::ffff:203.0.113.7` = `203.0.113.7`; chuỗi rác → `null`; quy tắc chọn phần tử theo G2.2. |
| T2.11 | F11 | `originOk` (hàm thuần) | `https://bitexeduhub-git-main-an-yen.vercel.app` được; `https://bitexeduhub-xyz.vercel.app` bị từ chối; mẫu `https://*.vercel.app` bị loại khi khởi động. |
| T2.12 | — | Quyền | `anon`, `authenticated` không gọi được hàm mới; hàm cũ 8 tham số không còn. |
| T2.13 | — | Dọn dữ liệu | `feedback_cleanup()` xóa `g:all`, `g:min` cũ hơn 2 ngày. |
| T2.14 | F04 | Ranh giới đúng như IT: đặt sẵn `g:all.count = G − 1` (seed bằng SQL, chỉ trên PostgreSQL thử), gửi đồng thời 20 lượt khác thiết bị, IP | Đúng 1 lượt `ok`, 19 lượt `rate/global`; `g:all.count = G`; số phiếu thật trong bảng tăng đúng 1. |
| T2.15 | F05 | Lỗi sau bước kiểm hạn mức: chèn lỗi có kiểm soát khi ghi `feedback` (ví dụ trigger thử chỉ có trên PostgreSQL thử, `raise exception` khi `body = '__loi__'`) | Hàm báo lỗi, giao dịch hủy: mọi bộ đếm (`g:all`, `g:min`, thiết bị, IP) và bảng `feedback` giữ nguyên như trước lượt gửi. |
| T2.16 | F12 | Tải hợp lệ sát ngưỡng: 2 000 lượt trong 60 giây qua 20 kết nối, ngưỡng thử | Không lỗi khóa chéo, không lượt nào chờ khóa quá 1 giây (`lock_timeout` thử), thời gian xử lí trung vị mỗi lượt ghi vào kết quả. Chỉ chạy trên PostgreSQL thử. |
| T2.17 | F13 | Chạm 80 % rồi 100 % ngưỡng chung | Nhật kí Edge Function ghi đúng một dòng `global_80` và một dòng `global_full` mỗi ngày (G1.14), không có IP, mã thiết bị, nội dung góp ý. |
| T2.18 | F15 | Giới hạn ở cổng | Chỉ làm nếu G4.2 bật được quy tắc Vercel Firewall: một đợt nhỏ (khoảng 15 lượt/phút từ một máy) qua `bitexeduhub.vercel.app/api/feedback` bị Vercel chặn trước Edge Function. Không bật được thì ghi KHÔNG ÁP DỤNG kèm lí do (G4.1, G4.3). |

Kiểm thử cũ phải đạt lại: `node --test tests/t_gopy_may_chu.mjs`, `node --test tests/t_gopy.mjs`, `node tests/t_gopy.js`.

Kết quả ghi vào cột Kết quả thực tế, PASS/FAIL, Minh chứng của `van-hanh/Bộ kiểm thử hạn mức góp ý (ZIP)/feedback_test_cases.csv`. Theo README của IT, F01–F15 chạy “chỉ trên staging”: ở đây staging là PostgreSQL 17 trong máy dựng (Supabase Branching cần gói trả phí). Trên dự án thật chỉ làm bước kiểm có `rollback` và một góp ý thật, không gửi dồn dập.

Sau khi An Yênnn đồng ý từng bước ghi: (1) áp bản chuyển đổi lên Supabase; (2) đặt biến môi trường nếu muốn khác mặc định; (3) triển khai lại Edge Function; (4) kiểm trên dự án thật bằng SQL: gọi `feedback_submit` trong một giao dịch rồi `rollback` (như lần kiểm 09/12/2026), kiểm `get_advisors`; (5) An Yênnn gửi một góp ý thật từ trang để xác nhận đường đi bình thường.

---

### 3.6. Máy chủ công ty

Phần máy chủ góp ý trên máy chủ công ty do IT tự viết theo `docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md` (công nghệ do IT chọn); Edge Function, hàm SQL của Supabase trong repo là bản tham khảo. Ngày 22/12/2026 spec đó đã thêm:

- Mục 7: khóa “Toàn hệ thống” – 10 000 phiếu, 30 000 mục mỗi ngày, 300 phiếu mỗi phút (`RATE_GLOBAL_DAY`, `RATE_GLOBAL_ITEMS`, `RATE_GLOBAL_MIN`); thứ tự kiểm; chỉ tăng bộ đếm khi phiếu được nhận; bộ đếm trong CSDL dùng chung mọi phiên bản; `scope:"global"`; bộ kiểm thử F01–F15 của IT là phần nghiệm thu bổ sung.
- Mục 9.2: ba biến môi trường mới. Mục 9.5: cảnh báo 80 %, 100 % hạn mức. Mục 9.6: dung lượng trường hợp xấu nhất (≈ 350 MB/ngày) để IT chọn ngưỡng theo ổ đĩa.
- Mục 12.1: TC-S17 (ranh giới đồng thời), TC-S18 (giao dịch hủy), TC-S19 (phục hồi), TC-S20 (IP giả). Q1 cập nhật ngưỡng.

Các yêu cầu G2 (chỉ tin IP do proxy ghi, `TRUSTED_PROXIES`), G3 (Origin theo môi trường, `PUBLIC_ORIGIN`), G4.4 (giới hạn ở proxy nginx) vốn đã có trong spec máy chủ công ty.

## 4. Thứ tự thực hiện, xuất bản

1. Dựng lại nhánh làm việc từ `main` hiện tại.
2. **BM-1**: P1–P16, kiểm thử 2.6 → xuất bản artifact (phiên bản mới, `files` gồm `pdfjs/…`) → gộp `main` qua PR (Vercel tự dựng) → kiểm trên trang thật.
3. **BM-2**: bước khảo sát G2.1 (triển khai Edge Function có nhật kí tạm, cần An Yênnn đồng ý) → G1, G2.2–G2.5, G3 → kiểm thử 3.5 → áp bản chuyển đổi, triển khai Edge Function → G4.
4. Ghi chép: `CLAUDE.md` (lịch sử phiên bản, bảng module, kiểm thử), `docs/trien-khai-web/KE-HOACH.md`, `docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md`, `docs/VIEC-CON-LAI.md` (MathJax tự lưu trữ).
5. Trả lời IT: bảng đối chiếu từng đề nghị của IT ↔ mã yêu cầu trong spec này ↔ kết quả kiểm thử, kèm hai tệp CSV của IT đã điền (mục 7).

## 5. Quay lại bản cũ khi có sự cố

- **BM-1**: xuất bản lại phiên bản artifact trước đó (bản 127). Bản web: Vercel → Deployments → Promote bản trước. **Không** quay về PDF.js 3.11.174 mà không có `isEvalSupported: false`.
- **BM-2**: hàm SQL mới có tham số mặc định; nếu hạn mức chặn nhầm thì tăng ngưỡng bằng biến môi trường (không cần sửa mã). Lỗi nặng thì triển khai lại Edge Function bản trước và chạy bản chuyển đổi đảo ngược (khôi phục hàm 8 tham số; cột `items` giữ lại vô hại).

## 6. Quyết định còn chờ An Yênnn

| Mã | Câu hỏi | Đề xuất |
|---|---|---|
| 6.1 | Bản PDF.js | 6.5.438 legacy, tự lưu trữ, kèm `cmaps`, `standard_fonts`, `wasm` (≈ 5,2 MB). |
| 6.2 | Ngưỡng 20 MiB cho PDF | Đồng ý theo IT. |
| 6.3 | Ngưỡng góp ý chung trên Supabase | 1 000 phiếu/ngày, 3 000 mục/ngày, 60 phiếu/phút. |
| 6.4 | Tên nhóm Vercel để thu hẹp mẫu Origin | `an-yen` (lấy từ địa chỉ `vercel.com/an-yen/bitexeduhub`), cần An Yênnn xác nhận. |
| 6.5 | Chấp nhận rủi ro còn lại G4.3 ở giai đoạn thử nghiệm | Chấp nhận; làm hàm trung gian khi lên máy chủ công ty hoặc khi thấy dấu hiệu gửi rác. |
| 6.6 | Cách gọi thẳng URL Supabase cho bước khảo sát G2.1 | An Yênnn chạy một lệnh `curl` do Claude soạn sẵn trên máy của mình (máy dựng không ra được mạng tới supabase.co). |
| 6.7 | Ngưỡng chung: IT đề xuất 10 000/ngày | **Đã chốt 22/12/2026:** 10 000 là ngưỡng cho máy chủ công ty (không còn giới hạn 500 MB của Supabase; IT chỉnh theo dung lượng máy). Bản Supabase chạy thêm khoảng 3 tuần dùng 1 000 phiếu, 3 000 mục mỗi ngày (lí do ở 3.2). Cùng mã, chỉ khác biến môi trường. |
| 6.8 | Tên thư mục và tệp 20 MiB của IT trong repo | Giữ nguyên tên thư mục IT đặt để IT đối chiếu được. Thư mục lồng hai lần `CVE-2024-4367-test/CVE-2024-4367-test/` và tên có dấu cách, dấu ngoặc chạy được với kiểm thử (đường dẫn đặt trong dấu nháy). Tệp `05_pdf_vuot_20MiB.pdf` (20 MB, phần lớn là byte 0) đã nằm trong lịch sử git nên xóa cũng không giảm dung lượng repo; không thêm tệp lớn nào nữa – tệp lớn khác (nếu cần) sinh lúc chạy kiểm thử. |

---

## 7. Đối chiếu với bộ kiểm thử của IT (tải lên 22/12/2026)

IT tải lên hai thư mục trong `van-hanh/`:

- `CVE-2024-4367-test/CVE-2024-4367-test/`: README quy trình 9 bước, `ket_qua_nghiem_thu.csv` (T01–T08), 5 tệp mẫu. Đã kiểm 5 tệp: `01_hop_le.pdf` 1 trang A4 (ReportLab, Helvetica), `02_nhieu_trang.pdf` 10 trang, `03_pdf_bi_cat.pdf` 51 byte (có `%PDF-1.7`, cắt sau đối tượng 1), `04_khong_phai_pdf.pdf` 31 byte chữ thường, `05_pdf_vuot_20MiB.pdf` 20 971 521 byte (một trang hợp lệ rồi đệm byte 0). Không tệp nào chứa `FontMatrix`, JavaScript, `OpenAction` – đúng như IT ghi là bộ này **không có PDF khai thác**.
- `Bộ kiểm thử hạn mức góp ý (ZIP)/`: README cách chạy an toàn, `feedback_test_cases.csv` (F01–F15).

### 7.1. Điểm khớp và điều chỉnh của BM-1

1. **Thư viện và worker cùng phiên bản, không còn 3.11.174** (T01): khớp P1, P4; T1.10 ghi thêm `pdfjsLib.version`, URL worker như bước 1 của IT.
2. **`isEvalSupported: false`** (T02, bước 2 của IT): spec vẫn đặt cờ này (P5) để đúng yêu cầu của IT và để an toàn nếu sau này lỡ dùng bản cũ. Cần nói rõ với IT: ở PDF.js 6.5.438 cờ này **không còn tác dụng** vì đường sinh mã bằng `new Function` đã bị xóa khỏi thư viện (đã kiểm ở 2.3). Bằng chứng chính cho CVE là phiên bản vá (T01) + PoC T1.9 không chạy được mã; cờ chỉ là lớp phụ.
3. **Hồi quy bảo mật với bộ mẫu được phê duyệt nội bộ** (T08, bước 9): bộ của IT không có PDF khai thác, nên dùng PoC T1.9 do kiểm thử tự sinh (chỉ đặt `window.__pwned = 1`, không đọc dữ liệu, không gọi mạng), chạy trong trình duyệt kiểm thử cô lập. PoC này được chạy trên cả bản cũ (phải bắt được lỗi) và bản mới (phải không chạy). Nếu IT có bộ mẫu nội bộ thì xin IT gửi để chạy thêm; tệp mẫu khai thác **không** đưa vào repo.
4. **Tệp vượt 20 MiB bị từ chối trước khi đọc** (T07): khớp P6; ranh giới đúng 20 971 520 byte ghi rõ ở P6, T1.8.
5. **PDF bị cắt, tệp giả PDF** (T05, T06): `03` có chữ ký `%PDF-` nên qua P7 và phải được P8 bắt (“Tệp PDF bị hỏng…”); `04` bị P7 chặn (“Tệp này không phải PDF.”). Cả hai: không treo, dòng trạng thái trống, sổ không đổi.
6. **Chuyển trang, phóng to, bộ nhớ** (T03, T04): NoteMath không có trình xem PDF; mỗi trang PDF thành một trang sổ có ảnh nền. “Chuyển trang” là cuộn tới trang sổ cuối, “phóng to” là phóng trang sổ. T1.1, T1.4 đã sửa theo; thêm đo bộ nhớ.
7. **Nhiều trình duyệt** (bước 8): kiểm thử tự động chạy Chromium; Chrome máy tính, Safari iPad kiểm trên trang thật (2.6); trình duyệt khác kiểm tay nếu IT yêu cầu.
8. **Staging** (điều kiện tiên quyết): bản xem trước Vercel của nhánh làm việc, dùng PDF không nhạy cảm (chính 5 tệp của IT).

### 7.2. Điểm khớp và điều chỉnh của BM-2

| IT | Nội dung | Trong spec |
|---|---|---|
| F01, F02, F06 | Thiết bị, IP, thứ tự kiểm | G1 (thứ tự trùng → thiết bị → IP → chung), T2.6. Bộ đếm chỉ tăng khi mọi bước qua (đã đúng ở hàm hiện tại). |
| F03, F04 | Ngưỡng chung, ranh giới đồng thời | G1, T2.1 (200 lượt), **thêm T2.14** đúng kịch bản G − 1 với 20 lượt của IT. |
| F05 | Giao dịch hủy thì bộ đếm không tăng | **Thêm T2.15** (chèn lỗi có kiểm soát). Hàm PL/pgSQL chạy trong một giao dịch nên lỗi bất kì hủy cả bộ đếm. |
| F07, F08 | Cửa sổ, `Retry-After` | Theo ngày giờ Việt Nam (`Asia/Ho_Chi_Minh`, như hàm hiện tại) và theo phút; T2.3–T2.5, T2.9. |
| F09 | Gửi lại cùng yêu cầu | Có sẵn khóa chống trùng `batch_id` và `id` từng mục; T2.7, T2.8. |
| F10 | `X-Forwarded-For` giả | G2 (khảo sát trước, rồi chọn quy tắc tin), T2.10. Lưu ý: gọi thẳng URL Supabase vẫn qua cổng của Supabase; quy tắc G2.2 quyết định có vượt được hay không – chỉ kết luận sau khảo sát G2.1. |
| F11 | Origin | G3, T2.11. Đồng ý với IT: kiểm Origin không thay xác thực / hạn mức. |
| F12 | Tải, độ trễ | **Thêm T2.16**, chỉ trên PostgreSQL thử. Không chạy thử tải trên dự án thật (README của IT cũng cấm làm trên production). |
| F13 | Theo dõi 80 %, 100 % | G1.14 thêm dòng `global_full`; **thêm T2.17**. Gói miễn phí của Supabase không có cảnh báo tự gửi: An Yênnn xem nhật kí trong Supabase → Edge Functions → Logs (tìm `global_80`, `global_full`). Cảnh báo tự động để khi lên máy chủ công ty. |
| F14 | Nhiều phiên bản Edge Function | Bộ đếm nằm trong cơ sở dữ liệu nên mọi phiên bản dùng chung. Không ép được Supabase chạy hai phiên bản; T2.1 dùng 200 kết nối song song là phép thử tương đương. |
| F15 | Giới hạn ở cổng | G4; **thêm T2.18** (có thể là KHÔNG ÁP DỤNG ở gói Hobby). |
| README | “auth token thử nghiệm” | Không áp dụng: Góp ý không đăng nhập; hàm chỉ gọi được bằng khóa `service_role` nằm trong Edge Function (T2.12). |
| README | `G` = 10 000 | Xem 6.7. |

