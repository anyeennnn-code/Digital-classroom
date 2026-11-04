# Phòng Học Số — ghi chú bàn giao cho Claude Code

Nền tảng học tập cho giáo viên, học sinh Việt Nam theo Chương trình GDPT 2018. Giao diện, nội dung, thông báo viết bằng **tiếng Việt** (ngôn ngữ gốc); có thêm bản tiếng Anh cho giao diện (xem “Ngôn ngữ” bên dưới). Người dùng (giáo viên) trao đổi bằng tiếng Việt.

Bản đang chạy: claude.ai artifact `https://claude.ai/artifact/BZEC1GLBMDhzcJxmxRMGnS` (phiên bản 20, ngày 04/11/2026: hình, chữ gửi sang NoteMath đặt vào chỗ trống và chọn sẵn để kéo; phiên bản 19: NoteMath xong giai đoạn 3–7 của `LO_TRINH.md`; phiên bản 14: NoteMath lên đầu và là trang mặc định, bỏ khỏi NoteMath máy tính, hình có sẵn, đồ thị; đổi tên ToánPad; phiên bản 13: thêm NoteMath (gồm giai đoạn 2), tiếng Anh, CALC/SOLVE…; phiên bản 11: thêm thẻ Máy tính Bitex; phiên bản 10: bản dựng từ mã nguồn đã tách module, gồm các lỗi đã sửa ngày 03/11; phiên bản 9 ngày 02/11/2026 là bản trước khi tách). Ngày 03/11/2026 mã nguồn được tách thành các module độc lập (nội dung, chức năng giữ nguyên bản 9; bản trước khi tách: `_saoluu/ban9_truoc_tach_module_2026-11-03.zip`). Không viết lại từ đầu; mọi thay đổi là chỉnh sửa tăng dần.

## Cấu trúc

- `plat/shell.html` — khung trang, token màu (sáng/tối), CSS chung, thanh phân hệ.
- `plat/modules/<id>/` — **mỗi module một thư mục**: `module.json` (khai báo), mã `.js`, `view.html` (giao diện, nếu có). Hợp đồng module, quy tắc độc lập, cách thêm module: xem `plat/modules/README.md`.
- `plat/build.py` — đọc mọi `module.json`, kiểm tra phụ thuộc, ghép thành `plat/dist/index.html` + `dist/toanpad.html` + `dist/w.html` (bản bọc để kiểm thử). `plat/build.ps1` là bản PowerShell cho Windows chưa có Python — **hai tệp phải cho cùng kết quả** (build.ps1 lấy đoạn mã thông báo lỗi `POST` trực tiếp từ build.py).
- `plat/tests/` — kịch bản kiểm thử; `plat/tools/gen_doc.js` — sinh danh mục TT86 dạng Markdown; `plat/_luu_tru/` — mã cũ không còn dùng (builder_lib.js là bản trùng của một phần builder.js).
- ToánPad: sửa **ngay trong repo này**, ở `plat/modules/toanpad/src/` (không còn bản riêng nào khác). `trang.html` là giao diện và CSS (chỗ `<!--MA_TOANPAD-->` là nơi chèn mã), các tệp `.js` theo thẻ: `01_loi_tinh_toan.js` (lõi biểu thức, lệnh), `02_the_tinh_toan.js`, `03_do_thi.js`, `04_hinh_hoc.js`, `05_hinh_khong_gian.js`, `06_truc_so.js`, `07_day_so.js`, `08_thong_ke.js`, `09_khoi_dong.js`. Thứ tự ghép ghi ở `toanpad/module.json` (mục `toanpad.nguon`); các tệp nối tiếp nhau thành một hàm `(function(){ … })();` nên tệp giữa không tự đứng riêng được. Build ghép thành `dist/toanpad.html`.
- Lõi tính toán của Giả lập máy tính (module `tinhtoan`) **không có bản sao**: nó lấy thẳng `toanpad/src/01_loi_tinh_toan.js` rồi thêm `tinhtoan/xuat.js` (mở `window.TPCore`); mục `thay` trong `tinhtoan/module.json` đổi tên lớp `.tab`/`.pane` khi ghép. Sửa lõi ToánPad là máy tính cũng được cập nhật → sửa `01_loi_tinh_toan.js` thì chạy `node tests/t_core*.js` (đọc `dist/tpcore.js` do build sinh ra) và kiểm tra cả Máy tính lẫn ToánPad.

## Module

| Module | Tệp | Cần | Ghi chú |
|---|---|---|---|
| core | app.js | — | Tiện ích chung, điều hướng, sổ lỗi `PHS`. Lỗi ở đây làm hỏng toàn bộ → sửa xong phải chạy **mọi** kiểm thử |
| tinhtoan | ../toanpad/src/01_loi_tinh_toan.js, xuat.js | core | Lõi tính toán `TPCore` (Máy tính dùng), lấy thẳng từ lõi ToánPad |
| thinghiem | builder.js benchify.js labtabs.js, view.html | core | Khung bàn thí nghiệm `BENCH` cho 4 môn và STEM. Sửa xong chạy kiểm thử 4 môn + STEM |
| mophong | lab.js | core | 8 mô phỏng hoàn chỉnh `LAB` (tùy chọn cho thinghiem) |
| ly | b_phys*.js | core, thinghiem | Vật lý |
| hoa | b_chem.js b_chem2.js | core, thinghiem | Hóa học |
| sinh | b_bio.js b_bio2.js | core, thinghiem | Sinh học |
| toan | b_math.js b_math2.js | core, thinghiem | Toán (bàn thí nghiệm) |
| stem | tt86.js b_stem.js stem.js stem_shop.js, view.html | core, thinghiem | Danh mục Thông tư 86/2026, Xưởng thiết kế 4 bàn, dự án mẫu |
| toanpad | toanpad.js, view.html, src/ (trang.html + 01…09 .js) | core | Khung nhúng ToánPad; module khác gửi lệnh qua `toToanPad()` |
| notemath | nm.js, core/*.js, start.js, view.html | core | NoteMath (sổ ghi chép, bảng giảng): bộ nạp mã `NM`, dịch vụ chung (registry, store, canvas, ui…), khởi động khi mở `#notemath`, `window.NOTEMATH` |
| nm_notebook, nm_library, nm_pen, nm_shapes, nm_edit, nm_media, nm_settings | logic.js, index.js, dangky.js | core, notemath | Phân hệ con của NoteMath; mỗi cái một module riêng |
| video, calc, ai, sheet | video.js, logic2.js + calc.js, ai.js, sheet.js, view.html | core (calc: + tinhtoan) | Các phân hệ độc lập |

Mỗi module là một khối `<script>` riêng, kết thúc bằng `window.__MOD[id]=1`. Thiếu module nền (`deps`) thì module dừng hẳn và ghi lý do vào `window.__DEPFAIL[id]`; khối cuối hiện thông báo trong đúng phân hệ (“… tạm dừng vì … đang gặp lỗi”). Lỗi lúc chạy trong hàm của một môn chỉ tạm dừng môn đó (xem `run()`/`fault()` trong builder.js).

## Quy ước quan trọng

- **Ngôn ngữ (Tiếng Việt / English)**: `core/i18n.js` tạo `I18N`. Khóa là câu tiếng Việt đúng như trên giao diện; mỗi module có `en.js` gọi `I18N.add({'Câu tiếng Việt':'English'})`. Khi chọn English, chữ và placeholder/title/aria-label trùng khóa được đổi tại chỗ (cả phần vẽ ra sau, nhờ MutationObserver); chữ chưa có bản dịch giữ tiếng Việt. Thêm giao diện mới → thêm câu vào `en.js` của module đó. Vùng có `data-noi18n` không bị đổi (NoteMath có bộ dịch riêng, theo cùng ngôn ngữ). Chữ vẽ trên canvas không tự dịch: dùng `I18N.t('câu')` nếu cần. Nút chọn ngôn ngữ ở đầu trang, lưu ở `store 'lang'`.
- **NoteMath**: mã chia theo tệp như bản gốc; mỗi tệp gọi `NM.def('core/ui', function(__req, __exp){…})`, lấy tệp khác bằng `__req('core/…')` hoặc `__req('modules/<id>/logic')`. Phân hệ con chỉ được dùng `core/…` và tệp của chính nó (kiểm thử tự kiểm tra). Hợp đồng phân hệ con (id, name, version, features, init(ctx), selfTest) như README cũ của noteMath; `ctx` là API duy nhất. Lỗi của phân hệ con ghi vào sổ lỗi NoteMath (nút Kiểm tra module trên thanh công cụ) và cả `PHS.err('nm_<id>', …)`. Phím tắt chỉ chạy khi đang mở NoteMath. **Nguyên tắc: tính năng nào Phòng Học Số đã có ở phân hệ riêng thì NoteMath không làm** (máy tính → Giả lập máy tính; hình có sẵn, dựng hình, đồ thị → ToánPad; công cụ thí nghiệm → Thí nghiệm ảo, STEM); NoteMath chỉ liên kết. Lộ trình và bảng đối chiếu 51 mục của tài liệu NoteRenderer: `plat/modules/notemath/LO_TRINH.md` — đọc trước khi làm tính năng mới cho NoteMath. Giả lập máy tính có nút “Chèn vào NoteMath” → `NOTEMATH.insertText()`. Hình, đồ thị trong sổ cũ vẫn được vẽ (chỉ xem; đồ thị dùng `window.TPCore` nếu có). Tải tệp (sổ .nmath, PNG, PDF): trên claude.ai qua khả năng `downloads` của trang (tệp sổ lưu thêm đuôi `.json`), ngoài claude.ai tải bình thường; mở được .nmath, .nrn (cũ) và .json. Thư viện sổ lưu bằng IndexedDB (`core/kv.js`, cơ sở dữ liệu `notemath`), lùi về localStorage khóa `phs.notemath.kv.*`; cài đặt ở `phs.notemath.settings`. Biểu tượng nút là SVG trong `ICON_PATHS` (core/ui.js), không dùng emoji; sticker là nội dung nên giữ emoji.

- Tiện ích chung (core/app.js): `$`, `$$`, `esc`, `css(token)`, `vn(số, chữ số)` (dấu phẩy thập phân, dấu trừ “−”), `lc()` (viết thường chữ đầu), `store.get/set` (localStorage tiền tố `phs.`), `seg()`, `drawChart(canvas,{x0,x1,y0,y1,series,legend,xlab,ylab})`, `toast()`, `loop(fn, module)`, `ONSHOW/ONHIDE[view]`, điều hướng bằng `#hash`, `toToanPad(msg)`.
- Sổ lỗi: `PHS.err(module, lỗi, nơi)`, `PHS.guard(module, hàm)`, `PHS.status()` (bảng tình trạng trong Console), `PHS.errors(module)`.
- Gọi sang module khác luôn kiểm tra trước (`if(window.LAB)`, `if(window.AI)`), trừ module có trong `deps`.
- Khung bàn thí nghiệm (thinghiem/builder.js, đối tượng `BENCH`): `BENCH.reg(môn, D)` với `D = {benches, cats, T:{thiết bị}, sim, panel(s,el,light), tick(s,dt), templates:[[tên, fn(s), bàn, (cấp)]] …}`. Canvas logic 1000×600. API: `addItem, wire, byId, loadTpl, change, note, S, mount/unmount` (gắn bàn vào phân hệ STEM), `refresh`, `gotoBench`. Trong builder.js, gọi hàm của môn qua `run('tên', …)` để được bảo vệ lỗi.
- `BENCHIFY(môn, bàn đầu, tên)` (benchify.js) chia một môn thành nhiều bàn; mỗi bàn có `H[bàn]` riêng, `own:true` để không chạy mã cũ. Khóa `s.x` có hậu tố `_<bàn>` được xóa theo bàn.
- Thiết bị STEM khai báo `tt:{thcs:[STT], thpt:[STT]}` theo Phụ lục 2/3 Thông tư 86; danh mục ở `stem/tt86.js`. Chọn cấp lưu ở `store 'stem.lv'`.
- Văn phong: câu hoàn chỉnh, thuật ngữ SGK GDPT 2018, đơn vị SI có dấu cách (“5 cm”, “37,5 °C”). Không dùng emoji. Kết quả mô phỏng có khối “Đạt / Chưa đạt” kèm giải thích.
- Giao diện phải đúng ở cả giao diện sáng/tối (dùng token `--ink --muted --line --surface --bg --accent --c1..c3 --good --bad`) và rộng 400 px không cuộn ngang.
- PowerShell: không đặt tên hàm trùng bí danh có sẵn (`rd` = Remove-Item, `cd`, `ls`, `cp`…), bí danh được ưu tiên hơn hàm.

## Dựng và kiểm thử (chạy trong thư mục `plat`)

```
python3 build.py                 # hoặc: powershell -File build.ps1
python3 build.py --only ly       # dist/m_ly.html: chỉ module ly + module nó cần (sửa lỗi riêng); --only all cho mọi module
python3 build.py --iso           # dist/w_<id>.html: mỗi trang có một module bị chèn lỗi
python3 tests/t_subj.py ly|hoa|sinh|toan   # mở mọi mẫu của môn, in khung kết quả, báo lỗi JS (dòng ERR [] = sạch)
python3 tests/t_stem.py thcs|thpt [lọc]    # mọi mẫu Xưởng STEM, có bấm chạy
python3 tests/t_stemdyn.py [tên]           # chạy dài: IoT 1 ngày, tủ ấp, camera AI
python3 tests/t_ui3.py                     # 3 cỡ màn hình, kiểm tra cuộn ngang
python3 tests/t_iso.py [id,id]             # cần dựng --iso trước; đọc danh sách module từ dist/modules.json
node --test tests/t_notemath.mjs           # NoteMath: kiểm thử đơn vị (lõi, logic phân hệ con, hợp đồng, tính độc lập)
node tests/t_notemath.js                   # NoteMath trên trình duyệt: vẽ, hình, đồ thị, chữ, chọn, hoàn tác, thư viện, PDF, cách ly, English, 400 px
node tests/t_calc2.js                      # Máy tính: CALC, SOLVE, bậc 4, ghép nhóm, hồi quy, chèn vào NoteMath
```
Kiểm thử cần chạy cho mỗi module ghi ở trường `tests` trong `module.json`. Nguyên tắc: sửa một module → chạy kiểm thử của module đó + vòng nhanh các module khác; sửa `core` hoặc `thinghiem` → chạy tất cả. Máy của người dùng (Windows) hiện chưa có Python/Node: dùng `build.ps1`; mở `dist/` qua một máy chủ tĩnh (trình duyệt không cho mở `file://` ở một số nơi).

## Hiện trạng và việc còn dở

- Đã có: Thí nghiệm ảo 4 môn đủ mạch kiến thức GDPT 2018 (Lý 53, Hóa 41, Sinh 34, Toán 32 mẫu); STEM: danh mục TT86 (THCS 20, THPT 25 thiết bị, đều có linh kiện mô phỏng), Xưởng thiết kế (THCS 29, THPT 37 mẫu).
- Còn thiếu: Sinh – bàn tiêu hóa, bài tiết, miễn dịch, nuôi cấy mô, PCR; Toán – tọa độ không gian Oxyz; đồ thị hàm số chỉ chỉnh bằng thanh trượt.
- Một số mẫu STEM cố ý “Chưa đạt” để học sinh cải tiến (phòng học chỉ có quạt, tủ ấp bật – tắt, hộp giữ nhiệt…).
- Đã sửa 03/11/2026 (lỗi có từ bản 9): kính hiển vi bàn Sinh – Tế bào (`micro()` trong b_bio.js) vẽ khi canvas chưa hiển thị thì bán kính âm, làm đứt khung kết quả → chặn bán kính ≥ 1, và khung bàn dựng lại khung kết quả mỗi lần mở lại phân hệ; lớp `.simbar`/`.simb` (danh sách chọn ở Phiếu học tập, STEM – Dự án mẫu, Video) chưa có CSS → đã thêm vào `shell.html` (dùng chung cho 3 module).
- Thêm 03/11/2026: thẻ “Máy tính Bitex” trong Giả lập máy tính (calc). Bitex là phần mềm riêng ở `https://bitex-calculator-beta.netlify.app/`. Trên claude.ai (có `window.claude`) trang không được nhúng trang web khác nên chỉ có nút mở thẻ mới; khi mở `dist/` bằng máy chủ riêng thì Bitex được nhúng trong khung `#bxFrame`.
- Đổi 03/11/2026: ToánPad thôi là một tệp riêng `toanpad.html` 390 KB (cùng bản tham khảo `src_thamkhao/` đã cũ) và bản sao lõi `tinhtoan/tpcore.js`; nay chỉ còn một nguồn ở `toanpad/src/`. Kết quả dựng `dist/toanpad.html` giống hệt từng byte bản trước; `dist/index.html` chỉ khác chú thích. Chưa chạy thử được `build.ps1` (máy dựng không có PowerShell). `tests/t_ui.py`, `tests/t_ui2.py` đã sửa cho giao diện hiện tại: mô phỏng hoàn chỉnh mở từ thư viện bài (`#bdLib [data-lk=sim][data-li=…]`, hiện trong `#simHost`), Dự án mẫu STEM ở thẻ `#stemTab [data-k=proj]`.
- Thêm 03/11/2026: phân hệ **NoteMath** (gộp từ repo `anyeennnn-code/noteMath`, giờ chỉ sửa ở đây). Đã gộp cả “giai đoạn 2” của noteMath (commit f98a261: IndexedDB, hoàn tác sao-chép-khi-ghi, kho tài sản ảnh, bút cảm ứng iPad, định dạng .nmath); phần PWA/service worker không dùng vì Phòng Học Số chạy trên claude.ai. Giữ 7 phân hệ con của noteMath; bỏ máy tính và bộ tính biểu thức riêng của noteMath, thay bằng Giả lập máy tính và lõi ToánPad. Giả lập máy tính nhận thêm từ noteMath: CALC, SOLVE, phương trình bậc 4 (cả nghiệm phức bậc 3, 4), thống kê mẫu ghép nhóm, hồi quy tuyến tính (`calc/logic2.js`). Giao diện sáng/tối của NoteMath thành lựa chọn chung (mặc định theo hệ thống).
- Thêm 03/11/2026: tiếng Anh cho cả trang (`I18N`). Đã dịch: khung trang, phần đầu mọi phân hệ, nút và nhãn tĩnh, tên bàn và nhóm thiết bị 4 môn, STEM, 8 mô phỏng hoàn chỉnh, toàn bộ NoteMath, Giả lập máy tính. Chưa dịch: tên từng mẫu thí nghiệm và thiết bị, lời nhận xét kết quả, nội dung bài giảng, câu hỏi trong Phiếu học tập, bên trong ToánPad, chữ vẽ trên canvas.
- Đổi 04/11/2026 (phiên bản 14): NoteMath đứng đầu thanh phân hệ và là trang mở mặc định (`VIEWS[0]`, logo dẫn về `#notemath`); “Toán học (ToánPad)” đổi tên thành “ToánPad”; NoteMath bỏ nút Máy tính, công cụ Hình có sẵn, công cụ Đồ thị hàm số (nm_shapes còn Chữ, Đường kẻ, Tô màu; thôi cần `tinhtoan`). Lộ trình tiếp theo: `plat/modules/notemath/LO_TRINH.md`.
- Thêm 04/11/2026 (phiên bản 15–19): NoteMath giai đoạn 3–7 của `LO_TRINH.md` — viết tay (5 loại bút, bút nháp, laser, tự kẻ thẳng/tự thành hình), sheet, tab nhiều sổ, thư mục, công thức MathJax (`nm_formula`), bảng, đường nối, tô vùng kín, thước–compa (`nm_ruler`), liên kết ToánPad/Thí nghiệm ảo/AI, nhập PDF (pdf.js), quay bài giảng .webm (chỉ hình), xoay/cắt ảnh, sắp xếp thanh công cụ, sổ mẫu 6 bài + sheet Xử lý sự cố (`nm_notebook/mau.js`). Kiểm thử: `tests/t_notemath_gd3.js` … `t_notemath_gd7.js` (gd5, gd7 cần `MATHJAX_FILE`, `PDFJS_DIR` khi chạy không có mạng). Lịch sử hoàn tác tính riêng từng tab sổ, đổi tab là bắt đầu lại.
- Sửa 04/11/2026 (phiên bản 20): hình, chữ gửi từ phân hệ khác (`content:insert-image`, `content:insert-text`) không còn chồng lên nhau ở giữa khung nhìn: đặt vào chỗ trống gần nhất (`findFreeSpot` trong `notemath/core/objects.js`), trang kín thì thêm trang mới; sau khi chèn tự chuyển sang công cụ Chọn và chọn sẵn hình + chú thích (kéo đi cùng nhau), cuộn tới chỗ đặt (`canvas.reveal`).
