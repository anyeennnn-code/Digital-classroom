# Các module của Phòng Học Số

Mỗi thư mục con là một module độc lập: có mã, giao diện, khai báo riêng. Khi vận hành, `build.py` (hoặc `build.ps1`) ghép tất cả thành một trang duy nhất, nhưng mỗi module là một khối `<script>` riêng nên **lỗi của module này không làm dừng module khác**.

## Danh sách và phụ thuộc

| Thứ tự | Module | Tên | Phân hệ (`#hash`) | Cần |
|---|---|---|---|---|
| 10 | `core` | Lõi nền tảng | — | — |
| 20 | `tinhtoan` | Lõi tính toán (ToánPad) | — | core |
| 25 | `labcore` | Lõi bàn thí nghiệm (`BENCH`, `MEAS`, `NOTEBOOK`, `LABFLOW`, `ART`…) | — | core |
| 30 | `thinghiem` | Phân hệ Thí nghiệm ảo (chọn môn, danh mục bài) | thi-nghiem | core, labcore |
| 40 | `mophong` | Mô phỏng hoàn chỉnh (`LAB`) | thi-nghiem | core |
| 50–53 | `ly` `hoa` `sinh` `toan` | Bàn thí nghiệm từng môn | thi-nghiem | core, labcore |
| 60 | `stem` | Thí nghiệm STEM | stem | core, labcore |
| 70 | `toanpad` | ToánPad | toan | core |
| 72 | `notemath` | NoteMath – lõi sổ ghi chép (`NM`, `NOTEMATH`) | notemath | core |
| 73–79 | `nm_notebook` `nm_library` `nm_pen` `nm_shapes` `nm_edit` `nm_media` `nm_settings` | Phân hệ con của NoteMath | notemath | core, notemath |
| 59 | `phantu` | Cấu trúc phân tử (`PT_DATA`, `PT_MODEL`, `PT_GEOM`, `PT_LIB`, `PT_VIEW`, `PHANTU`) | phan-tu | core |
| 80–83 | `video` `calc` `sheet` | Video, Máy tính, Phiếu học tập | video, may-tinh, phieu | core |
| 96 | `gopy` | Góp ý – đánh giá (nút ở chân thanh phân hệ, hộp `#fbDlg`, `GOPY_LOGIC`, `GOPY`) | — | core |

Ảnh hưởng khi một module lỗi:

- `core` lỗi → cả trang dừng (vì vậy `core` chỉ giữ tiện ích chung, không chứa nội dung môn học).
- `labcore` lỗi → Thí nghiệm ảo, 4 môn, STEM và Mô phỏng tạm dừng, có thông báo rõ lý do; Video, Máy tính, Phiếu, ToánPad vẫn chạy.
- `thinghiem` lỗi → chỉ phân hệ Thí nghiệm ảo báo lỗi; STEM, Mô phỏng vẫn chạy (bàn nằm ở `labcore`).
- `tinhtoan` lỗi → chỉ Giả lập máy tính tạm dừng. (`tinhtoan` lấy lõi từ `toanpad/src/01_loi_tinh_toan.js`: lỗi trong tệp đó ảnh hưởng cả Máy tính lẫn ToánPad.)
- `mophong` lỗi → thư viện Bài thí nghiệm chỉ còn bài lắp trên bàn.
- Một môn (`ly`, `hoa`, `sinh`, `toan`) lỗi → môn đó biến mất khỏi danh sách môn, các môn khác và STEM vẫn chạy.
- `toanpad` lỗi → nút “Gửi sang ToánPad” ở module khác chỉ hiện thông báo.
- `gopy` lỗi hoặc tắt → không có nút Góp ý, hộp, lời mời; mọi phân hệ khác chạy như cũ (nút do mã của module tự chèn).
- `notemath` lỗi → cả 7 phân hệ con NoteMath tạm dừng, có thông báo; các phân hệ khác vẫn chạy. Một `nm_<id>` lỗi → NoteMath vẫn mở, chỉ phân hệ con đó "Khởi tạo lỗi" (xem nút Kiểm tra module trong NoteMath).

## Khai báo `module.json`

```json
{
  "id": "ly",                      // trùng tên thư mục
  "name": "Thí nghiệm ảo – Vật lý",// tên hiện trong thông báo lỗi
  "order": 50,                     // thứ tự nạp; phải lớn hơn order của mọi module trong deps
  "desc": "…",
  "view": "thi-nghiem",            // phân hệ hiện thông báo khi module lỗi (null nếu là thư viện)
  "html": null,                    // tệp giao diện của module (thường là "view.html"), null nếu không có
  "files": ["b_phys.js", "…"],     // các tệp mã, theo thứ tự nạp
  "deps": ["core", "labcore"],     // module cần có trước; thiếu thì module này dừng hẳn, không chạy nửa chừng
  "tests": ["tests/t_subj.py ly"]  // kiểm thử cần chạy khi sửa module này
}
```

Mục tùy chọn `"kem": ["emu/fx580vnx"]`: thư mục trong module được chép nguyên sang `dist/` cùng đường dẫn (tệp tĩnh nạp trong khung riêng, vd. bản giả lập máy tính); danh sách tệp ghi ở `dist/kem.json`, phải đưa vào `files` khi xuất bản.

Bộ dựng kiểm tra: id trùng tên thư mục, đủ tệp, phụ thuộc tồn tại và được nạp trước. Sai thì dừng và báo rõ.

## Quy tắc để module thật sự độc lập

1. **Mã bọc trong `(function(){ … })();`**, không khai báo biến toàn cục. Chỉ mở ra ngoài đúng một đối tượng `window.TÊN` (ví dụ `window.PHYS`, `window.LAB`, `window.AI`, `window.TOANPAD`).
2. **Gọi sang module khác luôn kiểm tra trước**: `if(window.SHEET) window.SHEET.add(…)`, `if(window.LAB) …`. Không giả định module khác có mặt, trừ các module ghi trong `deps`.
3. **Chỉ được gọi trực tiếp vào module có trong `deps`.** Cần thêm phụ thuộc thì khai báo vào `module.json`.
4. **Lỗi lúc chạy**: dùng `PHS.err('id', lỗi, 'nơi xảy ra')` để ghi; `PHS.guard('id', hàm)` để bọc hàm xử lý sự kiện. `loop(fn, 'id')` tự bắt lỗi trong vòng lặp hoạt hình (lỗi 3 khung hình liền thì chỉ dừng vòng lặp đó).
5. **Bàn thí nghiệm**: mọi hàm của một môn (`sim`, `tick`, `panel`, `init`, mẫu, `drop`, `tap`…) được khung bàn (`labcore`) gọi qua lớp bảo vệ. Hàm lỗi → môn đó hiện thông báo, phần lỗi tạm dừng; mở lại mẫu thì được thử lại. Bài đã lưu có thiết bị không còn tồn tại thì thiết bị đó được bỏ qua.
6. **Lưu trữ**: khóa `store` đặt tiền tố theo module (`bench.*`, `stem.*`, `sheet.*`, `lab.*`, `calc.*`, `videos.*`) để không ghi đè dữ liệu của nhau.
7. **CSS**: CSS riêng để trong `view.html` của module; token màu và lớp dùng chung (`.btn`, `.card`, `.seg`…) ở `shell.html`.

## Theo dõi, kiểm tra, sửa lỗi một module

- Xem tình trạng khi trang đang chạy: mở Console, gõ `PHS.status()` → bảng module: đã tải / lỗi / chờ module nền, số lỗi lúc chạy. `PHS.errors('sinh')` xem chi tiết lỗi của một module.
- Dựng riêng một module để sửa: `python3 build.py --only ly` (hoặc `powershell -File build.ps1 -Only ly`) → `dist/m_ly.html` chỉ gồm `core`, `labcore`, `ly`. `--only all` dựng cho mọi module.
- Thử cô lập: `python3 build.py --iso` rồi `python3 tests/t_iso.py` (mỗi trang `w_<id>.html` có đúng một module bị chèn lỗi).
- Sửa xong một module: chạy các kiểm thử trong `tests` của `module.json` đó + vòng nhanh các module khác. Sửa `core` hoặc `labcore`: chạy tất cả.

## Thêm một module mới

Danh sách kiểm tra đầy đủ (đặc tả, màu, hướng dẫn lần đầu, kiểm thử phải sửa, ghi chép): `docs/QUY-TAC-CAP-NHAT.md` mục 13. Tóm tắt:

1. Tạo thư mục `modules/<id>/` với `module.json`, mã `.js`, và `view.html` nếu có phân hệ riêng (`<section class="view" id="v-<hash>" hidden>…</section>`).
2. Nếu là phân hệ mới: thêm `<hash>` vào `VIEWS` trong `core/app.js` và một liên kết `data-v="<hash>"` trong thanh phân hệ ở `shell.html`; đăng ký `ONSHOW['<hash>']`, `ONHIDE['<hash>']` trong mã của module.
3. Dựng lại. Không cần sửa `build.py`.

## Bản dịch tiếng Anh

Mỗi module có thể có `en.js` (ghi trong `files` của `module.json`): `I18N.add({'Câu tiếng Việt': 'English'})`. Khóa là câu tiếng Việt đúng như hiện trên giao diện (khoảng trắng thừa bỏ qua). Thêm chữ mới vào giao diện thì thêm luôn bản dịch vào `en.js` của module đó.

## Chi tiết từng module

Mô tả tệp, đối tượng mở ra ngoài (`window.…`), khóa lưu của từng module. Đổi các thứ này thì sửa bảng.

| Module | Tệp | Cần | Ghi chú |
|---|---|---|---|
| core | app.js | — | Tiện ích chung, điều hướng, sổ lỗi `PHS`. Lỗi ở đây làm hỏng toàn bộ → sửa xong phải chạy **mọi** kiểm thử |
| giao_dien | token.css khung.js dieu_khien.js the.js en.js, view.html | core | **Giao diện mới** (`docs/giao-dien/SPEC-GIAO-DIEN-MOI.md`), chỉ chạy khi `PHS_FLAGS.giao_dien_moi` bật (bật mặc định từ phiên bản 128; tắt thì trang như cũ, gỡ mã cũ sau 2 lần phát hành ổn định – ROADMAP 7.7). `token.css` là nguồn màu duy nhất, build ghép vào chỗ `<!--TOKEN-->` của `shell.html` và `toanpad/src/trang.html`; mọi CSS nằm dưới `html.gdm` (tối: `html.gdm.gdm-d`). `window.GD` (khung trang: `on`, `toi()`, `onToi(f)`, `head(phân hệ, tên, dòng phụ)`, `loi` lời giới thiệu chuyển vào Hướng dẫn), `window.GX` (ô điều khiển: `run(vùng)`, `auto('bộ chọn')`, `undo(vùng)`; ô gốc giữ nguyên và vẫn phát `change`), `window.THE.luoi({…})` (lưới thẻ có bộ lọc). Thành phần mẫu: `tests/fixtures/thanh_phan.html` |
| trangchu | trangchu.js en.js, view.html, trang-chu/ (mục `kem`) | core, giao_dien | Trang chủ `#trang-chu` (SPEC mục 5b), là trang mở mặc định khi công tắc bật. Chữ đã được duyệt: `t_trangchu.js` so với bảng trong SPEC, muốn sửa chữ thì sửa cả hai. Hình có hai bộ, bản tối thêm đuôi `-toi` |
| tinhtoan | ../toanpad/src/01_loi_tinh_toan.js, xuat.js | core | Lõi tính toán `TPCore` (đồ thị trong sổ NoteMath cũ), lấy thẳng từ lõi ToánPad |
| labcore | art.js notebook.js measure.js flow.js lab_core.js lab_view.js lab_shell.js builder.js zoom.js benchify.js nm_link.js steps.js ve3.js kho.js danh_muc.js luu_bai.js (đổi tên, xóa, hỏi trước khi ghi đè bài đã lưu) en.js, view.html | core | Lõi bàn thí nghiệm dùng chung (từ phiên bản 101) cho 4 môn, STEM. **Giao diện mới (cờ `giao_dien_moi`):** `V3` (ve3.js – bộ vẽ thiết bị; `ve_ly.js`, `ve_sinh.js`, `thiet_bi_3.js` và các khối `if(window.V3)` trong tệp môn), `KHO` (kho.js – thẻ hai mặt, khóa lắp ráp `s.x['khoa_<bàn>']`, `s.x['tu_<bàn>']`, nội dung mặt sau theo bảng duyệt `docs/thi-nghiem/DUYET-THIET-BI.md`: `muc_dich.js`, `thong_so.js`, `en_kho.js` của môn; `ly/ve_kho.js` vẽ dụng cụ chỉ có trong kho), `DANH_MUC` (danh_muc.js – danh mục, bài dựng sẵn, tự lắp; phân hệ gọi `DANH_MUC.gan({…})`, CSS dưới `.dm`); tắt cờ thì cả ba không có. Từ phiên bản 109 ba lớp: `LabCore` (lab_core.js – trạng thái, thiết bị, mô hình của môn qua `run()`, dây, nhật kí, lưu / mở bài, mẫu, Kết thúc, tick – **không chạm DOM**, báo lên bằng `on('change'|'toast'|'sound')`, chạy được trong Node), `LabView` (lab_view.js – canvas, kéo thả, nối dây), `LabShell` (lab_shell.js – cột trái, thuộc tính, khung kết quả, nút, Dừng, YCCĐ, mô phỏng hoàn chỉnh, mount / unmount); `BENCH` (builder.js) chỉ ghép ba lớp, giữ nguyên API; chế độ `'mp'` đã bỏ (`BENCH.mode` luôn `'tna'`, `openMP` = `openTpl`); `LABFLOW` (quy trình, an toàn, tự chấm; `LABFLOW.quyTrinh(môn, chữ)` đọc các bước và kết quả cần ghi trong `quy_trinh.js` của môn), `ART` (bộ vẽ), `LABZOOM` (ô Cận cảnh), thanh bước. Không có phân hệ riêng: DOM bàn (`#bdBench`, `#bdWrap`) nằm trong `#labHome` (ẩn), Thí nghiệm ảo gắn vào `#tnaHost`, STEM vào `#stemShop`. Sửa xong chạy kiểm thử 4 môn + STEM + Mô phỏng |
| thinghiem | labtabs.js danh_muc.js, view.html, anh-thi-nghiem/ (mục `kem`, ảnh thẻ bài) | core, labcore | Phân hệ Thí nghiệm ảo: đầu phân hệ, chọn môn `#bdSubj`, chỗ gắn bàn `#tnaHost`. `khtn` trong danh_muc.js bật môn KHTN ở bộ lọc. Bài lớp 6 – 9 dùng chung thiết bị với bài lớp trên: thiết bị trong mẫu mang `p.lop` (số lớp), thông số ẩn bằng `show:o=>!o.p.lop`, thông số chỉ của lớp dưới có `lop:true` và đặt sau, lời mô tả `dLop`, `p.an` liệt kê hóa chất không hiện trong khay. Lỗi ở đây chỉ dừng Thí nghiệm ảo |
| mophong | lab.js, yc.js | core | 8 mô phỏng hoàn chỉnh `LAB` (tùy chọn cho thinghiem; từ phiên bản 79 cả 8 hiện ở phân hệ Mô phỏng) |
| mophonghientuong | yc_ct.js catalog.js shell.js kit.js sims_1.js sims_toan.js sims_ly.js sims_hoa.js sims_sinh.js sims_moi_1.js sims_moi_2.js sims_moi_3.js sims_moi_4.js ve_mp.js lien_ket.js tach_noi_dung.js tach_lop_2.js tach_lop_3.js tach_lop.js mp.js danh_muc.js en.js en_yc.js en_tach.js, view.html, anh-mo-phong/ (mục `kem`, ảnh thẻ) | core (labcore tùy chọn) | Phân hệ **Mô phỏng** (`#mo-phong`): 91 mục (66 mục chuyển sang + 12 mục đợt 2 + 7 mục đợt 3 + 6 mục đợt 4, loại `t:'new'` có `yc` trong danh mục); cả 66 mục chạy trên khung 9 vùng `window.MPS2` (shell.js; bộ vẽ `window.MPK` ở kit.js; mô phỏng đăng kí bằng `MPS2.reg` trong sims_*.js, xem `docs/mo-phong/TIEN-DO.md`); từ phiên bản 109 không còn mở bàn cũ: bài đã lưu kiểu cũ chuyển một lần sang `{v2, id, cfg}` (`convertOld`, cờ `mophong.v2conv`), có `BENCH` thì chỉ dùng `BENCH.mp(MPS)` để Thí nghiệm ảo bỏ mục đã chuyển và `BENCH.ycOf`; danh mục `window.MP_CAT` (66 mục: id, môn, loại tpl/sim, tên cũ = bí danh, nhóm, nhãn lớp, `fit`), gắn bàn `BENCH.mount(#mpHost, môn, 'mp')`, cột trái vẽ qua `BENCH.hook('lib')`, `migrateSaves()`, `window.MOPHONG` (find/reopen/open). Không dùng db, không có chức năng giáo viên |
| | | | **Mô phỏng, giao diện mới:** `ve_mp.js` (hình vẽ mới, thay `views.macro`, hình cũ giữ ở `views.macro0`; cần `V3`), `window.MP_DM` (danh_muc.js – danh mục 132 thẻ, 91 khi chưa tách theo lớp, thanh tiêu đề ba bước, `vua()` chỉnh chiều cao sân khấu) |
| ly | b_phys*.js (đến b_phys7.js), an_toan.js, thiet_bi_1.js, thiet_bi_2.js, dong_ho.js, yc.js, quy_trinh.js | core, labcore | Vật lý (b_phys7: bàn Phòng thực hành, dụng cụ đo; thiet_bi_1/2: hình vẽ thiết bị giai đoạn 5; dong_ho: đồng hồ đa năng, cảm biến điện thế, dòng điện) |
| hoa | b_chem.js b_chem2.js b_chem3.js b_chem4.js an_toan.js thiet_bi_1.js thiet_bi_2.js, yc.js, quy_trinh.js | core, labcore | Hóa học (an_toan: luật an toàn, quy trình chuẩn độ; thiet_bi_1/2: hình vẽ thiết bị giai đoạn 5) |
| sinh | b_bio.js b_bio2.js b_bio3.js b_bio4.js thiet_bi_1.js, yc.js, quy_trinh.js | core, labcore | Sinh học (thiet_bi_1: hình vẽ thiết bị giai đoạn 5) |
| toan | b_math.js b_math2.js, yc.js | core, labcore | Toán (bàn thí nghiệm) |
| stem | b_stem.js thiet_bi.js san_pham.js stem_shop.js yc.js phan_loai.js ban_ve.js, view.html; giao diện mới: thu.js (`STEM_THU`: mục đích và gợi ý thử của 52 bài) thu_so.js (`STEM_SO`: áp dụng gợi ý, so sánh hai lần thử, về thông số ban đầu); hoan_tac.js (`STEM_HT`: hoàn tác, làm lại) kiem_tra.js (`STEM_KT`: 32 cảnh báo thiếu dây, nguồn, cảm biến) khai_bao.js (`STEM_KB`: hộp Thí nghiệm mới, khung mục đích, biết bài đã lưu chưa; dữ liệu ở `s.x['kb_<bàn>']`, `s.x['luu_<bàn>']`, đi cùng bài đã lưu); giao diện mới: ve_stem.js danh_muc.js muc_dich.js an_toan.js (`STEM_AN_TOAN`: ô An toàn khi làm thật) en_kho.js en_bai.js (câu tiếng Anh nguyên vẹn) en_mau.js (câu ghép có số liệu), anh-stem/ (mục `kem`, ảnh thẻ đề tài) | core, labcore | 52 thí nghiệm STEM dựng sẵn và Tự lắp thí nghiệm trên 4 nhóm bàn; kho xếp theo công dụng (`KHOX` trong b_stem.js); phân loại bài và liên kết (`STEMFLOW`, phan_loai.js), bản vẽ kĩ thuật (`BLUEPRINT`, ban_ve.js); chạy được khi không có module thinghiem. **Giao diện mới:** `window.STEM_DM` (danh_muc.js – danh mục 52 thí nghiệm, tự lắp; Danh mục TT86, Dự án mẫu bỏ từ phiên bản 140, mã ở `_luu_tru/stem_tt86_du_an/`; thí nghiệm mở ra thêm bớt được ngay, mở lại từ danh mục thì về bài gốc), 66 câu Mục đích ở `muc_dich.js` chép nguyên văn bảng An Yênnn duyệt `docs/thi-nghiem/duyet-muc-dich-stem.json` (kèm căn cứ: `DUYET-MUC-DICH-STEM.md`; sửa câu thì sửa cả hai) |
| toanpad | toanpad.js, view.html, src/ (trang.html + 01…09 .js) | core | Khung nhúng ToánPad; module khác gửi lệnh qua `toToanPad()` |
| notemath | nm.js, core/*.js, start.js, bo_cuc.js, view.html, phong-so/ (mục `kem`, phông của sổ) | core | NoteMath (sổ ghi chép, bảng giảng): bộ nạp mã `NM`, dịch vụ chung (registry, store, canvas, ui…), khởi động khi mở `#notemath`, `window.NOTEMATH` |
| nm_notebook, nm_library, nm_pen, nm_shapes, nm_mindmap, nm_edit, nm_media, nm_settings | logic.js, index.js, dangky.js | core, notemath | Phân hệ con của NoteMath; mỗi cái một module riêng. **nm_media** kèm bộ đọc PDF tự lưu trữ (`pdfjs/`, mục `kem` → `dist/pdfjs/`; cập nhật bằng `tools/pdfjs_sync.py`, không sửa tay); nhập PDF ở `index.js` (`importPdf`, `window.NM_PDF`), kiểm thử `tests/t_pdfjs.js` |
| de_core, de_parse, de_editor, de_math, de_pdf | logic.js core.js layout.js; parse.js; editor.js view.html; math.js; fonts.js textpdf.js pdf.js (mỗi cái + en.js) | core (+ de_core; de_editor cần de_parse; de_math cần de_editor) | Soạn đề (`#soan-de`): hàm thuần `DE_LOGIC`, kho `DE`, dàn trang `DE.layout` dùng chung cho màn hình và PDF; bảng số liệu (phiên bản 125): khối `{kind:'table', table}` hoặc `question.tables[]`, ô sửa `data-f="tc:<id bảng>:<hàng>:<cột>"`, hàm `newTable`, `insertTable`, `tableFromTSV`, `fillTable`, `findTable` trong `DE_LOGIC` |
| de_figure | figure.js en.js, view.html | core, de_core, de_editor | Soạn đề giai đoạn B: Bảng ⇄ Đề (NoteMath / ToánPad bên trái), kéo hình vào đề, chỉnh cỡ, căn lề, hình liên kết (`DE.figure`) |
| de_docx | zip.js omml.js mtef.js emf.js build.js docx.js en.js | core, de_core | Soạn đề giai đoạn C: nút Tải Word, công thức Equation hoặc MathType (F-C5: `DE_MTEF` MathML → MTEF 5 → tệp nhúng OLE, `DE_EMF` ảnh xem trước); `DE_ZIP` (ghi ZIP), `DE_OMML.mathmlToOmml`, `DE_DOCX.build` là hàm thuần (chạy cả trong node) |
| de_publish | logic.js publish.js en.js, view.html | core, de_core | Soạn đề giai đoạn E: nút Phát cho học sinh; `DE_PUBLISH.examToSheet` (hàm thuần) chuyển đề thành phiếu; phiếu ghi vào `sheets` |
| calc | models.js link.js fix.js task.js emu.js side.js, view.html, emu/<model>/ (mục `kem`) | core | Giả lập máy tính: ô chọn model (`window.EMU_MODELS`: fx-580VN X mặc định, fx-880BTG PLUS), khung `#emuFrame` nạp `emu/<model>/index.html`; Gửi sang ToánPad (`EMU_LINK`), Cách sửa lỗi thao tác (`EMU_FIX`); tệp bản giả lập lấy từ repo gốc bằng `tools/emu_sync.py`, không sửa tay |
| phantu | bang_th.js data.js model.js chat_that.js thuc_te.js geom.js lib_data.js lib.js crystal.js render.js ui.js build.js vsepr.js tinhthe.js en.js, view.html; giao diện mới: ve_pt.js (bộ vẽ thay `PT_VIEW`, màu nguyên tố, `PT_VIEW.thumb`) bo_cuc.js (chuyển chỗ khối có sẵn) | core | Phân hệ **Cấu trúc phân tử** (`#phan-tu`): bảng nguyên tố `PT_DATA`, mô hình `PT_MODEL` và hình học `PT_GEOM` (hàm thuần, chạy trong node: công thức, hóa trị, VSEPR, lai hóa, cặp electron, tự thêm H, làm đẹp, số đo, cis/trans), thư viện `PT_LIB` (tọa độ `lib_data.js` sinh bằng `tools/gen_phantu_lib.py`, cần `pip install rdkit`, không sửa tay), bộ vẽ Canvas2D `PT_VIEW`, giao diện `window.PHANTU` (open/openKey/state/view/mol, thanh chế độ `setMode`/`addMode`/`onChange`), chế độ Dựng `build.js` (`PHANTU.build`, `apply` cho chế độ khác sửa qua hoàn tác; đợt 2, phiên bản 103), chế độ VSEPR `vsepr.js` (`PHANTU.vsepr`; σ / π, nhãn và đổi cis/trans; đợt 3, phiên bản 106), tinh thể và phức chất `crystal.js` (`PT_CRYSTAL`, hàm thuần: NaCl, phức tứ diện / vuông phẳng / bát diện, thay phối tử, cis/trans) và chế độ Tinh thể – phức chất `tinhthe.js` (`PHANTU.crystal`; đợt 4, phiên bản 107; tệp và NoteMath qua `PHANTU.addOpener`, móc chế độ `saveFile`, `nmSource`; tinh thể kim loại mở rộng `PT_CRYSTAL.metal`). Chế độ khai báo `owns:['undo','tags']` thì tự lo hoàn tác, nhãn (`PHANTU.modeOwns`). `PHANTU.open({k, mode})` mở đúng chế độ (Mô phỏng dùng). Nguồn hình NoteMath `{app:'phantu', k | file, view, style}`; store `phantu.last` (có `mode`), `phantu.el`, `phantu.autoH`, `phantu.sp`, `phantu.ctVs`, `phantu.ctXem`. Đặc tả, đợt 1–4: `docs/phan-tu/DAC-TA.md`, `TIEN-DO.md`; spec và danh sách việc đợt 2–4: `docs/phan-tu/spec/`, `docs/phan-tu/tasks/` |
| dich_en | en.js (sinh từ dich.tsv) | core | Bản dịch tiếng Anh bổ sung cho mọi phân hệ (câu thu được khi quét giao diện English). Sửa `dich.tsv` (câu Việt TAB câu Anh) rồi chạy `python3 tools/gen_dich_en.py`; câu có số mà số giữ nguyên trong bản Anh thì sinh thêm mẫu `I18N.addP` thay số bằng nhóm số. Không sửa `en.js` bằng tay |
| tour | tour.js en.js | core | Hướng dẫn lần đầu: gợi ý chỉ vào nút chính mỗi phân hệ (`STEPS`), store `tour.seen`, nút `#tourAgain` ở chân thanh phân hệ; không tự hiện khi `navigator.webdriver` trừ khi localStorage `phs.tour.test`='1'. `window.TOUR` |
| gopy | logic.js gopy.js en.js, view.html | core | Góp ý – đánh giá (`docs/gop-y/SPEC-GOP-Y.md`): nút `#fbBtn` chèn trước `#setBtn`, hộp `#fbDlg` (một phiếu nhiều phân hệ, sao 1–5, loại, nhận xét ≤ 1000 ký tự; đối tượng, khối bắt buộc – học sinh lớp 6–12 / Khác, giáo viên Cấp đang dạy THCS / THPT; không có thẻ “Góp ý của tôi”), gửi `POST /api/feedback` theo `PHS_CONFIG.feedback`; chưa cấu hình (file:, claude.ai, `enabled:false`) thì chỉ giữ hàng đợi trên máy; máy không lưu góp ý đã gửi (`fb.batches` chỉ chứa phiếu chưa gửi được, gửi xong thì xóa); lời mời chủ động ở lần mở 3; hàm thuần `GOPY_LOGIC`; `window.GOPY` |
| video, sheet | store.js video.js, sheet.js, view.html | core | Các phân hệ độc lập. **`sheet` (Phiếu học tập) và `de_publish` tắt từ phiên bản 110** (`"tat": true` trong module.json; bật lại: xóa cờ, dựng lại, sửa `t_tour.js` đếm 10 phân hệ). sheet hiện trường `rich` của phiếu từ Soạn đề (công thức qua `DE.math` nếu có, hình), mở `window.SHEET` |

Mỗi module là một khối `<script>` riêng, kết thúc bằng `window.__MOD[id]=1`. Thiếu module nền (`deps`) thì module dừng hẳn và ghi lý do vào `window.__DEPFAIL[id]`; khối cuối hiện thông báo trong đúng phân hệ (“… tạm dừng vì … đang gặp lỗi”). Lỗi lúc chạy trong hàm của một môn chỉ tạm dừng môn đó (xem `run()`/`fault()` trong builder.js).

### ToánPad và lõi tính toán

- ToánPad: sửa **ngay trong repo này**, ở `plat/modules/toanpad/src/` (không còn bản riêng nào khác). `trang.html` là giao diện và CSS (chỗ `<!--MA_TOANPAD-->` là nơi chèn mã), các tệp `.js` theo thẻ: `01_loi_tinh_toan.js` (lõi biểu thức, lệnh), `02_the_tinh_toan.js`, `02b_giai.js` (giải phương trình, bất phương trình, giới hạn, tích phân số, tổng: tập nghiệm đúng trên cả ℝ, nghiệm theo k), `03_do_thi.js`, `04_hinh_hoc.js`, `05_hinh_khong_gian.js`, `05b_oxyz.js` (Oxyz, dựng hình mở rộng, khai triển; nối vào 05), `05c_mat_cong.js` (lưới mặt cong tô bóng, bộ đệm độ sâu cho nét khuất, khối tròn xoay, khối theo thiết diện, nhãn chữ, thanh trượt số, cắt khối, mặt tham số, đường cong, hàm tự đặt; nối vào 05), `06_truc_so.js`, `07_day_so.js` (kèm bộ vẽ biểu đồ SVG dùng chung `chartFrame`), `08_thong_ke.js`, `10_tai_chinh.js`, `11_tieng_anh.js` (bộ dịch), `12_tu_dien_en.js` (từ điển), `13_de.js` (`TPDE`: trạng thái hình, liên kết với Soạn đề), `14_bo_cuc.js` (`TPUI`: bố cục gọn, chỉ chuyển chỗ khối HTML có sẵn), `15_giao_dien_moi.js` (giao diện mới, chỉ chạy khi `GDM` – khung nạp `toanpad.html#gdm`: chỗ đặt tên điểm, Khối tô bóng, Hình khai triển mới, cụm nút trên hình, lớp `.gon` khi thanh công cụ thiếu chỗ), `16_luu.js` (`TPLUU`: tự lưu Tính toán, Đồ thị, Trục số, Dãy số, Thống kê vào `toanpad.<thẻ>` `{v:1, s}`, nút Đặt lại thẻ này), `09_khoi_dong.js` (luôn ghép cuối vì đóng hàm). Thứ tự ghép ghi ở `toanpad/module.json` (mục `toanpad.nguon`); các tệp nối tiếp nhau thành một hàm `(function(){ … })();` nên tệp giữa không tự đứng riêng được. Build ghép thành `dist/toanpad.html`.
- Lõi tính toán `TPCore` (module `tinhtoan`; trước phiên bản 40 là lõi của Giả lập máy tính, nay dùng cho đồ thị trong sổ NoteMath cũ) **không có bản sao**: nó lấy thẳng `toanpad/src/01_loi_tinh_toan.js` rồi thêm `tinhtoan/xuat.js` (mở `window.TPCore`); mục `thay` trong `tinhtoan/module.json` đổi tên lớp `.tab`/`.pane` khi ghép. Sửa `01_loi_tinh_toan.js` thì chạy `node tests/t_core*.js` (đọc `dist/tpcore.js` do build sinh ra) và kiểm tra ToánPad.

### NoteMath, tiện ích chung, khung bàn thí nghiệm

- **NoteMath**: mã chia theo tệp như bản gốc; mỗi tệp gọi `NM.def('core/ui', function(__req, __exp){…})`, lấy tệp khác bằng `__req('core/…')` hoặc `__req('modules/<id>/logic')`. Phân hệ con chỉ được dùng `core/…` và tệp của chính nó (kiểm thử tự kiểm tra). Hợp đồng phân hệ con (id, name, version, features, init(ctx), selfTest) như README cũ của noteMath; `ctx` là API duy nhất. Lỗi của phân hệ con ghi vào sổ lỗi NoteMath (nút Kiểm tra module trên thanh công cụ) và cả `PHS.err('nm_<id>', …)`. Phím tắt chỉ chạy khi đang mở NoteMath. **Nguyên tắc: tính năng nào Phòng Học Số đã có ở phân hệ riêng thì NoteMath không làm** (máy tính → Giả lập máy tính; hình có sẵn, dựng hình, đồ thị → ToánPad; công cụ thí nghiệm → Thí nghiệm ảo, STEM); NoteMath chỉ liên kết. Lộ trình và bảng đối chiếu 51 mục của tài liệu NoteRenderer: `plat/modules/notemath/LO_TRINH.md` — đọc trước khi làm tính năng mới cho NoteMath. Hình, đồ thị trong sổ cũ vẫn được vẽ (chỉ xem; đồ thị dùng `window.TPCore` nếu có). Tải tệp (sổ .nmath, PNG, PDF): trên claude.ai qua khả năng `downloads` của trang (tệp sổ lưu thêm đuôi `.json`), ngoài claude.ai tải bình thường; mở được .nmath, .nrn (cũ) và .json. Thư viện sổ lưu bằng IndexedDB (`core/kv.js`, cơ sở dữ liệu `notemath`), lùi về localStorage khóa `phs.notemath.kv.*`; cài đặt ở `phs.notemath.settings`. Biểu tượng nút là SVG trong `ICON_PATHS` (core/ui.js), không dùng emoji; sticker là nội dung nên giữ emoji.
- Tiện ích chung (core/app.js): `HSX.add('bộ chọn')` (thanh cuộn ngang: thanh cuộn mỏng, mép mờ khi còn nội dung, giữ chuột kéo, lăn chuột cuộn ngang, thẻ đang chọn tự cuộn vào tầm nhìn; ToánPad có bản riêng trong `09_khoi_dong.js`), `$`, `$$`, `esc`, `css(token)`, `vn(số, chữ số)` (dấu phẩy thập phân, dấu trừ “−”), `lc()` (viết thường chữ đầu), `store.get/set` (localStorage tiền tố `phs.`), `seg()`, `drawChart(canvas,{x0,x1,y0,y1,series,legend,xlab,ylab})`, `toast()`, `loop(fn, module)`, `ONSHOW/ONHIDE[view]`, điều hướng bằng `#hash`, `toToanPad(msg)`.
- Khung bàn thí nghiệm (labcore/builder.js, đối tượng `BENCH`): `BENCH.reg(môn, D)` với `D = {benches, cats, T:{thiết bị}, sim, panel(s,el,light), tick(s,dt), templates:[[tên, fn(s), bàn, (cấp)]] …}`. Canvas logic 1000×600. API: `addItem, wire, byId, loadTpl, change, note, S, mount/unmount` (gắn bàn vào phân hệ STEM), `refresh`, `gotoBench`. Trong builder.js, gọi hàm của môn qua `run('tên', …)` để được bảo vệ lỗi.
- `BENCHIFY(môn, bàn đầu, tên)` (benchify.js) chia một môn thành nhiều bàn; mỗi bàn có `H[bàn]` riêng, `own:true` để không chạy mã cũ. Khóa `s.x` có hậu tố `_<bàn>` được xóa theo bàn.
- Thiết bị STEM khai báo `tt:{thcs:[STT], thpt:[STT]}` theo Phụ lục 2/3 Thông tư 86; nay chỉ dùng để lọc kho theo cấp (danh mục ở `_luu_tru/stem_tt86_du_an/tt86.js`). Thiết bị mới phải thêm vào `KHOX` (b_stem.js) thì mới có trong kho. Chọn cấp lưu ở `store 'stem.lv'`. Lựa chọn mở, đóng yêu cầu cần đạt ở khung vàng lưu ở `store 'stem.ycopen'`.
