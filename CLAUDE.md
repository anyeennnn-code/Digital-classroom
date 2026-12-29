# BITEX EduHub – hướng dẫn cho Claude Code

Nền tảng học tập cho giáo viên, học sinh Việt Nam theo Chương trình GDPT 2018: một trang web tĩnh gồm nhiều phân hệ (NoteMath, Soạn đề, Mô phỏng, Cấu trúc phân tử, Thí nghiệm ảo, Thí nghiệm STEM, ToánPad, Video, Giả lập máy tính). Người phụ trách, người duyệt là **An Yênnn**; trao đổi bằng tiếng Việt. Tên cũ của dự án là “Phòng Học Số”.

> Tệp này chỉ ghi **điều đang đúng và cần cho mọi phiên làm việc**: cấu trúc, quy tắc, quyết định còn hiệu lực, lệnh. **Không ghi lịch sử, số phiên bản, số mục kiểm thử vào đây**; những thứ đó ghi ở `docs/LICH-SU-PHIEN-BAN.md`. Khi một quy tắc đổi thì sửa thẳng câu cũ, không thêm câu mới bên cạnh. Giữ tệp dưới 250 dòng.

## 1. Đọc gì trước khi làm

| Việc | Đọc |
|---|---|
| Mọi thay đổi | `docs/QUY-TAC-CAP-NHAT.md` (loại thay đổi, ai duyệt, kiểm thử, phát hành) |
| Chọn việc tiếp theo | `docs/VIEC-CON-LAI.md` |
| Kiến trúc tổng thể, backend | `ARCHITECTURE.md`, `docs/kien-truc/BACKEND.md` |
| Sửa hoặc thêm module | `plat/modules/README.md` (hợp đồng module, tệp và đối tượng của từng module) |
| Giao diện | `docs/giao-dien/HE-THONG-THIET-KE.md` phần A, `docs/giao-dien/SPEC-GIAO-DIEN-MOI.md`, `docs/giao-dien/ROADMAP.md` |
| Lệnh kiểm thử, công cụ | `docs/KIEM-THU.md` |
| Vì sao một chỗ được làm như vậy | tìm trong `docs/LICH-SU-PHIEN-BAN.md` theo tên tệp, tên hàm |
| Bản web, Supabase, video | `docs/trien-khai-web/KE-HOACH.md`, `docs/trien-khai-web/QUAN-LY-VIDEO.md` |
| Góp ý | `docs/gop-y/SPEC-GOP-Y.md`, `docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md` |
| Thí nghiệm ảo, STEM | `docs/thi-nghiem/` (đo lường, quy trình – an toàn, thông số thiết bị, quy chuẩn hình) |
| Thí nghiệm STEM: kiến thức, yêu cầu cần đạt, mức chấm, bảng việc | `docs/stem/SPEC-MON-LOP-MO-RONG.md`, `docs/stem/ROADMAP.md`; Tự lắp thí nghiệm: `docs/stem/SPEC-TU-LAP.md` |
| Mô phỏng | `docs/mo-phong/DAC-TA.md`, `docs/mo-phong/TIEN-DO.md`; tách bài theo lớp: `docs/mo-phong/SPEC-TACH-LOP.md`, `docs/mo-phong/ROADMAP.md` |
| Soạn đề · Cấu trúc phân tử · NoteMath | `docs/soan-de/DAC-TA.md` · `docs/phan-tu/DAC-TA.md` · `plat/modules/notemath/LO_TRINH.md` |
| Liên kết giữa phân hệ, cổng máy tính | `docs/lien-ket/SPEC.md`, `docs/may-tinh/LIEN-KET-TOANPAD.md`, `docs/may-tinh/CONG-XUAT-DU-LIEU.md` |
| Vẽ 3D | `docs/ve-3d/SPEC.md` |
| Nhãn lớp, yêu cầu cần đạt | `References/` (văn bản chương trình; PDF là bản chuẩn, tệp `.md` có chỗ chen chữ, vỡ công thức) |

## 2. Bản chính và phát hành

- **Bản chính: `https://bitexeduhub.vercel.app/`.** Vercel (dự án `bitexeduhub`, gói Hobby) tự dựng mỗi khi nhánh `main` đổi, theo `vercel.json`: `cd plat && python3 build.py && python3 dich_web.py` → `plat/dist_vercel/`. Vì vậy **gộp vào `main` là phát hành**: làm trên nhánh riêng, chỉ gộp khi An Yênnn yêu cầu.
- Artifact trên claude.ai đã dừng, **không cập nhật** trừ khi An Yênnn yêu cầu.
- **Số phiên bản chỉ ghi ở `version` trong `plat/dich/congty.json`**; bản web tự lấy và thêm đuôi `-web`. Tăng số này mỗi lần phát hành thay đổi của trang, rồi ghi vào `docs/LICH-SU-PHIEN-BAN.md`.
- `plat/dich_web.py` thêm `window.PHS_CONFIG` (giá trị công khai ở `plat/dich/vercel.json`), trang `rieng-tu.html`, origin của trang vào bản giả lập máy tính, và đặt bản giả lập ở `emu/<model>-<mã băm>/`. Mã dò địa chỉ khung giả lập chỉ được dò `emu/`, không dò `emu/<model>/`.
- `mathjax/`, `pdfjs/` được trình duyệt giữ 24 giờ ở địa chỉ cố định: nâng bản hai bộ này thì người dùng cũ chưa nhận ngay.
- **Bản cho hosting công ty** (Apache, PHP, MySQL; địa chỉ `hub.bitexedu.com`, chạy thử ở `appp2026.bitex.vn`): `cd plat && python3 tools/dong_goi_congty.py` → `goi/eduhub-<phiên bản>-<commit>.zip`. Cấu hình ở `plat/dich/congty.json` (`bo_module`: phân hệ không đưa vào bản này, hiện là `video`); còn mục trống hoặc chưa commit thì gói mang chữ CHUA-DU. Nguồn, hướng dẫn: `plat/dich/congty/`. Góp ý ghi vào MySQL bằng `api/feedback.php`, cùng luật với `supabase/functions/feedback/logic.js`: **đổi luật kiểm phiếu thì sửa cả hai**. Kiểm thử: `node tests/t_dich_congty.js`.

**Supabase** (dự án `EduHub`, `gqqshneyvxltjayhtzzd`, Singapore):
- Góp ý: `/api/feedback` → Edge Function `supabase/functions/feedback` → bảng `feedback`, `feedback_rate`. Hạn mức chung chỉnh bằng biến `RATE_GLOBAL_DAY`, `RATE_GLOBAL_ITEMS`, `RATE_GLOBAL_MIN`; IP lấy bằng `pickIps` trong `logic.js`.
- Video: trang chỉ đọc bảng `videos`; An Yênnn quản lý trong Table editor.
- `supabase/config.toml` phải giữ `verify_jwt = false` cho hàm `feedback` (người gửi không đăng nhập). Tên tệp trong `supabase/migrations/` phải trùng số hiệu đã chạy trên cơ sở dữ liệu.
- Thay đổi cơ sở dữ liệu thật hoặc triển khai hàm: chỉ làm khi An Yênnn yêu cầu.

## 3. Cấu trúc

- `plat/shell.html` – khung trang, CSS chung, thanh phân hệ.
- `plat/modules/<id>/` – mỗi module một thư mục: `module.json`, mã `.js`, `view.html`, `en.js`.
- `plat/build.py` – ghép module thành `plat/dist/index.html`, `dist/toanpad.html`, `dist/w.html` (để kiểm thử). `plat/build.ps1` là bản PowerShell cho Windows: **hai tệp phải cho cùng kết quả**, sửa một thì sửa cả hai.
- `plat/dich/`, `plat/dich_web.py` – cấu hình và bước dựng bản web, bản công ty.
- `plat/tests/`, `plat/tools/` – kiểm thử, công cụ sinh tệp. `plat/_luu_tru/` – mã cũ không dùng.
- `supabase/` – hàm Góp ý, bản chuyển đổi cơ sở dữ liệu. `docs/` – đặc tả, hướng dẫn. `van-hanh/` – yêu cầu của IT.

**Không sửa tay các tệp do công cụ sinh hoặc chép về** (công cụ ở `plat/tools/`):

| Tệp | Cập nhật bằng |
|---|---|
| `calc/emu/<model>/` | `emu_sync.py fx580vnx` hoặc `fx880plus`, từ repo `anyeennnn-code/580vnx`, `anyeennnn-code/880btgplus`; phải đặt biến `BITEX_EXPORT_ORIGINS` (lệnh mẫu ở `docs/KIEM-THU.md`). Vỏ máy đổi thì chạy thêm `gen_may_tinh.js` |
| `nm_media/pdfjs/`, `de_math/mathjax/` | `pdfjs_sync.py`, `mathjax_sync.py` |
| `dich_en/en.js` | sửa `dich_en/dich.tsv` rồi chạy `gen_dich_en.py` |
| `phantu/lib_data.js`, `bang_th.js`, `chat_that.js` | `gen_phantu_lib.py`, `gen_bang_th.py`, `gen_chat_that.py` |
| `de_pdf/fonts.js` | `make_pdf_fonts.py` |
| Ảnh thẻ bài | `gen_the_bai.js` (sau khi thêm bài, đổi hình vẽ) |

## 4. Module

Chi tiết tệp, đối tượng `window.…`, khóa lưu của từng module: `plat/modules/README.md`. Mỗi module là một khối `<script>` riêng nên lỗi của module này không dừng module khác.

| Module | Nhiệm vụ |
|---|---|
| `core` | Tiện ích chung, điều hướng, `I18N`, sổ lỗi `PHS`. Lỗi ở đây làm hỏng cả trang |
| `giao_dien`, `trangchu`, `tour` | Giao diện mới (`GD`, `GX`, `THE`), Trang chủ, hướng dẫn lần đầu |
| `dich_en` | Bản dịch tiếng Anh bổ sung cho mọi phân hệ |
| `labcore` | Bàn thí nghiệm dùng chung: `LabCore` (trạng thái, không chạm DOM) · `LabView` (vẽ, kéo thả) · `LabShell` (khung, nút), ghép thành `BENCH`; đo lường `MEAS`, sổ `NOTEBOOK`, quy trình `LABFLOW`, vẽ `ART`, `V3`, kho `KHO` |
| `thinghiem` + `ly`, `hoa`, `sinh` | Thí nghiệm ảo và nội dung từng môn |
| `stem` | Thí nghiệm STEM: 52 thí nghiệm dựng sẵn, Tự lắp thí nghiệm; chạy được khi không có `thinghiem` |
| `mophonghientuong` | Phân hệ Mô phỏng: khung `MPS2`, danh mục `MP_CAT` |
| `mophong`, `toan` | 8 mô phỏng hoàn chỉnh `LAB`, bàn Toán: phần cũ, nội dung đã có ở phân hệ Mô phỏng |
| `phantu` | Cấu trúc phân tử |
| `toanpad`, `tinhtoan` | ToánPad (mã ở `toanpad/src/`); lõi tính toán `TPCore` lấy thẳng từ `01_loi_tinh_toan.js` |
| `notemath`, `nm_*` | Sổ ghi chép NoteMath và các phân hệ con |
| `de_core`, `de_parse`, `de_editor`, `de_math`, `de_figure`, `de_pdf`, `de_docx` | Soạn đề, công thức, hình, PDF, Word |
| `calc` | Giả lập máy tính fx-580VN X, fx-880BTG PLUS |
| `video`, `gopy` | Thư viện video, Góp ý |
| `sheet`, `de_publish` | Phiếu học tập, phát đề: **đang tắt** bằng `"tat": true`, giữ mã và dữ liệu |

## 5. Quy tắc bắt buộc

**Mã**
- Không viết lại từ đầu; sửa tăng dần, giữ `id` phần tử, tên hàm, khóa dữ liệu đang có.
- Gọi sang module khác luôn kiểm tra trước (`if(window.LAB)`), trừ module có trong `deps`. Lỗi lúc chạy ghi bằng `PHS.err(module, lỗi, nơi)`, bọc hàm bằng `PHS.guard`; không nuốt lỗi im lặng.
- Hàm của môn trên bàn thí nghiệm được gọi qua `run('tên', …)`.
- **Không đổi** tên mã và khóa cũ dù thương hiệu đã đổi: `PHS`, `PHS_FLAGS`, tiền tố localStorage `phs.`, tên cơ sở dữ liệu IndexedDB, đuôi `.phsde`, `.nmath`.
- Dữ liệu người dùng đã lưu phải mở được ở mọi bản sau.
- ToánPad: các tệp `src/` ghép thành một hàm nên tên mới phải tránh trùng; `09_khoi_dong.js` luôn ghép cuối.
- NoteMath: phân hệ con chỉ dùng `core/…` và tệp của chính nó; `ctx` là API duy nhất.
- PowerShell: không đặt tên hàm trùng bí danh có sẵn (`rd`, `cd`, `ls`, `cp`…).

**Bảo mật**
- **Không bao giờ ghi khóa bí mật** (`sb_secret_…`, `service_role`) vào repo.
- Chữ người dùng nhập hoặc đọc từ tệp ghép vào HTML phải qua `esc()`; SVG của MathJax phải qua `cleanSvg`, không bật lại gói `html` của TeX. Không dùng `eval`, `new Function` với dữ liệu người dùng.
- Bên nhận `postMessage` phải kiểm tra nguồn; ToánPad chỉ nhận lệnh từ trang đã nhúng nó. Giữ đoạn chặn trang lạ nhúng (`PHS_FRAMED`) ở `shell.html` và `trang.html`.

**Giao diện**
- Màu, phông lấy từ token ở `giao_dien/token.css`, không đặt màu cứng. Phải đúng ở giao diện sáng, tối và rộng 390 – 1920 px, không cuộn ngang cả trang.
- Không dùng emoji trên giao diện (sticker trong NoteMath là nội dung). Nút đưa dữ liệu sang phân hệ khác dùng lớp `.btn.go`.
- Mã tự đổi giá trị ô chọn thì gọi `GX.mark(ô)` (kiểm tra `window.GX` trước).
- Giao diện mới bật bằng `giao_dien_moi:true` ở đầu `plat/shell.html`. Mã giao diện cũ còn giữ cho tới khi làm việc 7.7 của ROADMAP; đổi hành vi dùng chung thì phải đúng ở cả hai.
- Chữ trên Trang chủ đã được duyệt: sửa chữ thì sửa cả bảng trong SPEC, vì kiểm thử so hai bên.

**Chữ và ngôn ngữ**
- Tiếng Việt là gốc: câu hoàn chỉnh, thuật ngữ SGK GDPT 2018, dấu phẩy thập phân, dấu trừ “−” (dùng `vn()`; trong Mô phỏng dùng `MPS2.vn`), đơn vị SI có dấu cách (“5 cm”).
- Danh pháp hóa học theo Chương trình 2018 (acid, base, ethanol, glucose, phenolphthalein…); vàng, bạc, đồng, sắt, nhôm, kẽm, chì, thiếc, lưu huỳnh, thủy ngân, nitơ, natri, kali giữ tên Việt. Công thức phức chất viết theo IUPAC 2005.
- Thêm hoặc đổi chữ thì thêm bản dịch vào `en.js` của module: `I18N.add({'Câu tiếng Việt':'English'})`, khóa đúng nguyên câu. Câu có số thay đổi dùng `I18N.addP`. Chữ vẽ trên canvas dùng `I18N.t()`. Vùng có `data-noi18n` không bị dịch.

**Nội dung giáo dục**
- Không tự suy diễn yêu cầu cần đạt, thông số thiết bị, số liệu. Nhãn lớp và yêu cầu cần đạt **tra `References/` trước**, chép nguyên văn; thông số thiết bị đối chiếu `docs/thi-nghiem/THONG-SO-THIET-BI.md`. Phần vượt chương trình gắn nhãn “Mở rộng”. Chưa rõ thì hỏi An Yênnn.
- Thí nghiệm ảo: **không thêm bài mà chương trình không nêu trong yêu cầu cần đạt**. Không có dụng cụ thì không có số; chưa kết thúc bài thì không hiện đáp án, giá trị tham khảo; số đo đi qua `MEAS`.
- Thêm bài thí nghiệm: thêm mục cùng tên vào `yc.js`, `quy_trinh.js`, `en.js` và ảnh thẻ của môn. “Kết quả cần ghi nhận” nêu đại lượng, đơn vị, chỗ đọc, không nêu giá trị đáp án.
- Đổi tên bài thí nghiệm: thêm một dòng vào `TEN_CU` trong `labcore/lab_core.js`, đổi khóa ở `yc.js`, `quy_trinh.js`, `en.js` và `thinghiem/anh-thi-nghiem/anh.js`.
- Thêm bài STEM: ghi cấp `'thcs'` hoặc `'thpt'` (hai bộ bài riêng), thêm vào `stem/yc.js`, `stem/phan_loai.js`, `stem/muc_dich.js`, `stem/thu.js`, `stem/an_toan.js`, bản dịch vào `stem/en_bai.js`; thiết bị mới thêm vào `KHOX` (b_stem.js). Câu Mục đích sửa thì sửa cả bảng duyệt trong `docs/thi-nghiem/`.
- Mô phỏng: câu yêu cầu cần đạt, nhãn lớp chỉ ở `mophonghientuong/yc_ct.js`, sửa thì sửa cả `en_yc.js`, đặc tả, bảng Excel; chữ của bài tách theo lớp ở `tach_noi_dung.js`, sửa thì sửa cả mục 5 của đặc tả và `en_tach.js`. Công tắc `PHS_FLAGS.mophong_tach_lop` ở `core/app.js` mặc định bật; tắt thì trở lại danh mục chưa tách.
- Thêm mô phỏng: mục trong `catalog.js`, `MPS2.reg` cùng `id`, bản dịch, ít nhất 5 giá trị tính tay trong kiểm thử. Tên mục không trùng tên bài Thí nghiệm ảo.
- Kết quả có đánh giá phải có khối “Đạt / Chưa đạt” kèm giải thích. Một số bài STEM cố ý “Chưa đạt” để học sinh cải tiến, không sửa thành “Đạt”.

## 6. Quyết định còn hiệu lực của An Yênnn

Không làm ngược các điều này khi chưa có quyết định mới.

- Trang **không dùng AI** và không có đăng nhập.
- NoteMath không làm lại tính năng phân hệ khác đã có (máy tính, dựng hình, đồ thị, thí nghiệm), chỉ liên kết. Không mở Thí nghiệm ảo trong khung bên cạnh, không nhập Word, không quay bài giảng có tiếng.
- Bàn Toán không làm Oxyz và ô gõ hàm số riêng; dẫn sang ToánPad.
- Thí nghiệm ảo: bộ lọc có môn KHTN (lớp 6 – 9), bài thuộc cả hai cấp hiện ở cả hai môn; bài lớp dưới tách riêng thì chỉ hiện đại lượng của lớp đó (thiết bị mang `p.lop`), không gộp lại với bài lớp trên.
- Thí nghiệm ảo: không có nút Trình diễn, Kịch bản, Báo cáo, Xóa bàn; dây nối là đoạn thẳng hoặc gấp khúc vuông góc; bài dựng sẵn khóa lắp ráp, muốn thêm thiết bị thì bấm Lắp thêm.
- STEM: bài dựng sẵn cho thêm bớt thiết bị ngay; không có nút Xóa bàn, Danh mục thiết bị TT86, Dự án mẫu (mã ở `plat/_luu_tru/stem_tt86_du_an/`). Kiểm tra trước khi chạy chỉ cảnh báo, không chỉ chỗ nối. Các mức chấm đã chốt: spec STEM mục 2.
- Mô phỏng: không có khung Nhận định – Bằng chứng – Lập luận, không có nút Toàn màn hình; nguồn yêu cầu cần đạt không ghi số trang. Khung yêu cầu cần đạt giữ kiểu riêng, không theo Thí nghiệm ảo, STEM. Bài tách theo lớp không có ô chọn Mức, không có nút dẫn sang bài cùng chủ đề ở lớp khác.
- Hai nút liên kết ở Mô phỏng và sổ thí nghiệm tên là “Xem đồ thị”, “Xử lí số liệu”.
- Giả lập máy tính: trang chỉ phím và kiểm tra, **không nhập thay học sinh**; máy không giữ dữ liệu khi tải lại trang; bản giả lập lấy từ hai repo của `anyeennnn-code`, không dùng repo cũ của `bitexedu`.
- Soạn đề: tải Word mặc định công thức MathType, chọn được Equation.
- ToánPad: (−8)^(1/3) = −2; mọi giá trị cùng tần số thì “không có mốt”; giữ ba bộ vẽ 3D riêng (ToánPad, Cấu trúc phân tử, Mô phỏng).
- Cấu trúc phân tử: chất không có trong danh sách và không phạm quy tắc thì ghi “chưa kết luận được”, không đoán.
- Góp ý: máy người dùng không lưu góp ý đã gửi, không có mục “Góp ý của tôi”.

## 7. Dựng và kiểm thử

Chạy trong thư mục `plat`:

```
python3 build.py                 # dựng dist/ (Windows: powershell -File build.ps1)
python3 build.py --moi           # thêm trang giao diện mới, cũ cho kiểm thử
python3 build.py --only ly       # dựng riêng một module: dist/m_ly.html
python3 build.py --iso           # mỗi trang một module bị chèn lỗi, dùng với tests/t_iso.py
VERCEL_PROJECT_PRODUCTION_URL=thu.vercel.app python3 dich_web.py    # sau build: dựng dist_vercel/
node -r ./tests/_moi.js tests/t_….js                                # kiểm thử cũ trên giao diện mới (_cu.js: giao diện cũ)
```

- Sửa một module: chạy các bộ trong `tests` của `module.json` module đó. Sửa `core`, `labcore`, `thinghiem`, `shell.html`: chạy tất cả.
- Trước khi gộp vào `main`: chạy thêm `node tests/t_dich_vercel.js` (sau `dich_web.py`) và `node tests/t_trangchu.js` (sau `--moi`).
- Sửa hàm Góp ý: `node --test tests/t_gopy_may_chu.mjs`; sửa bảng, hàm SQL: `node tests/t_gopy_han_muc.mjs` (cần PostgreSQL).
- Sửa lỗi thì thêm ca kiểm thử tái hiện: hỏng trên mã cũ, đạt trên mã mới. Không xóa hay nới kiểm thử để vượt qua.
- Danh sách đầy đủ, biến môi trường khi không có mạng, bộ kiểm thử chập chờn: `docs/KIEM-THU.md`.

## 8. Ghi chép khi xong việc

| Ghi gì | Ở đâu |
|---|---|
| Phiên bản mới, việc đã làm, số mục kiểm thử, sự cố | `docs/LICH-SU-PHIEN-BAN.md` |
| Việc xong, bỏ, còn lại | `docs/VIEC-CON-LAI.md` |
| Tiến độ giao diện mới | `docs/giao-dien/ROADMAP.md`, rồi chạy `python3 plat/tools/roadmap.py` |
| Bộ kiểm thử, công cụ mới hoặc chập chờn | `docs/KIEM-THU.md` |
| Tệp, đối tượng, khóa lưu của module | `plat/modules/README.md` |
| Câu trả lời, thay đổi của một phân hệ | đặc tả của phân hệ đó |
| Cấu trúc, quy tắc, quyết định dài hạn, lệnh thường dùng thay đổi | tệp này |
