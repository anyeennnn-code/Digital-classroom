# Các module của Phòng Học Số

Mỗi thư mục con là một module độc lập: có mã, giao diện, khai báo riêng. Khi vận hành, `build.py` (hoặc `build.ps1`) ghép tất cả thành một trang duy nhất, nhưng mỗi module là một khối `<script>` riêng nên **lỗi của module này không làm dừng module khác**.

## Danh sách và phụ thuộc

| Thứ tự | Module | Tên | Phân hệ (`#hash`) | Cần |
|---|---|---|---|---|
| 10 | `core` | Lõi nền tảng | — | — |
| 20 | `tinhtoan` | Lõi tính toán (ToánPad) | — | core |
| 25 | `labcore` | Lõi bàn thí nghiệm (`BENCH`, `MEAS`, `NOTEBOOK`, `LABFLOW`, `ART`…) | — | core |
| 30 | `thinghiem` | Phân hệ Thí nghiệm ảo (chọn môn, kịch bản Hóa) | thi-nghiem | core, labcore |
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
