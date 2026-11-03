# Phòng Học Số — ghi chú bàn giao cho Claude Code

Nền tảng học tập cho giáo viên, học sinh Việt Nam theo Chương trình GDPT 2018. Toàn bộ giao diện, nội dung, thông báo bằng **tiếng Việt**. Người dùng (giáo viên) trao đổi bằng tiếng Việt.

Bản đang chạy: claude.ai artifact `https://claude.ai/artifact/BZEC1GLBMDhzcJxmxRMGnS` (phiên bản 11, ngày 03/11/2026: thêm thẻ Máy tính Bitex; phiên bản 10: bản dựng từ mã nguồn đã tách module, gồm các lỗi đã sửa ngày 03/11; phiên bản 9 ngày 02/11/2026 là bản trước khi tách). Ngày 03/11/2026 mã nguồn được tách thành các module độc lập (nội dung, chức năng giữ nguyên bản 9; bản trước khi tách: `_saoluu/ban9_truoc_tach_module_2026-11-03.zip`). Không viết lại từ đầu; mọi thay đổi là chỉnh sửa tăng dần.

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
| video, calc, ai, sheet | video.js calc.js ai.js sheet.js, view.html | core (calc: + tinhtoan) | Các phân hệ độc lập |

Mỗi module là một khối `<script>` riêng, kết thúc bằng `window.__MOD[id]=1`. Thiếu module nền (`deps`) thì module dừng hẳn và ghi lý do vào `window.__DEPFAIL[id]`; khối cuối hiện thông báo trong đúng phân hệ (“… tạm dừng vì … đang gặp lỗi”). Lỗi lúc chạy trong hàm của một môn chỉ tạm dừng môn đó (xem `run()`/`fault()` trong builder.js).

## Quy ước quan trọng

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
```
Kiểm thử cần chạy cho mỗi module ghi ở trường `tests` trong `module.json`. Nguyên tắc: sửa một module → chạy kiểm thử của module đó + vòng nhanh các module khác; sửa `core` hoặc `thinghiem` → chạy tất cả. Máy của người dùng (Windows) hiện chưa có Python/Node: dùng `build.ps1`; mở `dist/` qua một máy chủ tĩnh (trình duyệt không cho mở `file://` ở một số nơi).

## Hiện trạng và việc còn dở

- Đã có: Thí nghiệm ảo 4 môn đủ mạch kiến thức GDPT 2018 (Lý 53, Hóa 41, Sinh 34, Toán 32 mẫu); STEM: danh mục TT86 (THCS 20, THPT 25 thiết bị, đều có linh kiện mô phỏng), Xưởng thiết kế (THCS 29, THPT 37 mẫu).
- Còn thiếu: Sinh – bàn tiêu hóa, bài tiết, miễn dịch, nuôi cấy mô, PCR; Toán – tọa độ không gian Oxyz; đồ thị hàm số chỉ chỉnh bằng thanh trượt.
- Một số mẫu STEM cố ý “Chưa đạt” để học sinh cải tiến (phòng học chỉ có quạt, tủ ấp bật – tắt, hộp giữ nhiệt…).
- Đã sửa 03/11/2026 (lỗi có từ bản 9): kính hiển vi bàn Sinh – Tế bào (`micro()` trong b_bio.js) vẽ khi canvas chưa hiển thị thì bán kính âm, làm đứt khung kết quả → chặn bán kính ≥ 1, và khung bàn dựng lại khung kết quả mỗi lần mở lại phân hệ; lớp `.simbar`/`.simb` (danh sách chọn ở Phiếu học tập, STEM – Dự án mẫu, Video) chưa có CSS → đã thêm vào `shell.html` (dùng chung cho 3 module).
- Thêm 03/11/2026: thẻ “Máy tính Bitex” trong Giả lập máy tính (calc). Bitex là phần mềm riêng ở `https://bitex-calculator-beta.netlify.app/`. Trên claude.ai (có `window.claude`) trang không được nhúng trang web khác nên chỉ có nút mở thẻ mới; khi mở `dist/` bằng máy chủ riêng thì Bitex được nhúng trong khung `#bxFrame`.
- Đổi 03/11/2026: ToánPad thôi là một tệp riêng `toanpad.html` 390 KB (cùng bản tham khảo `src_thamkhao/` đã cũ) và bản sao lõi `tinhtoan/tpcore.js`; nay chỉ còn một nguồn ở `toanpad/src/`. Kết quả dựng `dist/toanpad.html` giống hệt từng byte bản trước; `dist/index.html` chỉ khác chú thích. Chưa chạy thử được `build.ps1` (máy dựng không có PowerShell). `tests/t_ui.py`, `tests/t_ui2.py` đã sửa cho giao diện hiện tại: mô phỏng hoàn chỉnh mở từ thư viện bài (`#bdLib [data-lk=sim][data-li=…]`, hiện trong `#simHost`), Dự án mẫu STEM ở thẻ `#stemTab [data-k=proj]`.
