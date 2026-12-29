# Quy tắc cập nhật và mở phân hệ mới – BITEX EduHub

Phiên bản quy tắc: 1.2 (28/12/2026). Áp dụng cho mọi người và mọi phiên Claude Code sửa mã trong repo này.

Mức bắt buộc:

- **PHẢI** – bắt buộc; không làm thì không được phát hành.
- **NÊN** – làm trừ khi có lí do, và ghi lí do vào mô tả thay đổi.
- **KHÔNG ĐƯỢC** – cấm.

Tài liệu liên quan (đọc kèm, quy tắc ở đây không chép lại nội dung của chúng):

| Tài liệu | Nội dung |
|---|---|
| `CLAUDE.md` | Hướng dẫn cho Claude Code: cấu trúc, quy tắc, quyết định còn hiệu lực, lệnh thường dùng (không ghi lịch sử) |
| `docs/LICH-SU-PHIEN-BAN.md` | Lịch sử phiên bản, số mục kiểm thử, sự cố |
| `docs/KIEM-THU.md` | Danh sách đầy đủ lệnh kiểm thử, công cụ, bộ kiểm thử chập chờn |
| `plat/modules/README.md` | Hợp đồng module (`module.json`, độc lập, phụ thuộc) |
| `docs/giao-dien/HE-THONG-THIET-KE.md` | Hệ thống thiết kế (màu, phông, nút, bố cục) |
| `docs/VIEC-CON-LAI.md` | Việc còn lại, mức ưu tiên, quyết định của giáo viên |
| `plat/modules/notemath/LO_TRINH.md` | Lộ trình NoteMath |
| `docs/<phân hệ>/DAC-TA.md` | Đặc tả từng phân hệ |

---

## 1. Nguyên tắc chung

1. **PHẢI** chỉnh sửa tăng dần trên mã hiện có. **KHÔNG ĐƯỢC** viết lại từ đầu một module đang chạy nếu chưa có phê duyệt bằng văn bản.
2. **PHẢI** hỏi lại khi yêu cầu chưa rõ (phạm vi, câu chữ, số liệu, nguồn chương trình). **KHÔNG ĐƯỢC** tự suy diễn nội dung giáo dục, thông số thiết bị, yêu cầu cần đạt.
3. **KHÔNG ĐƯỢC** làm mất dữ liệu người dùng đã lưu (bài, sổ, đề, cấu hình, cài đặt) dưới bất kỳ hình thức nào (mục 7).
4. **PHẢI** giữ chỉ **một** bản phát hành chính thức. Từ 26/12/2026 là bản web ghi trong `CLAUDE.md` (dựng từ nhánh `main`); artifact dừng ở phiên bản 128, không cập nhật nữa. Không mở thêm bản song song nếu chưa có quyết định.
5. Quyết định về nội dung, giao diện, bật / tắt phân hệ thuộc về giáo viên phụ trách (An Yênnn) và BITEX. Mọi quyết định **PHẢI** ghi lại (mục 12).
6. **KHÔNG ĐƯỢC** thêm tính năng dùng AI, hay khả năng gọi mô hình AI từ trang (quyết định phiên bản 66–67), nếu chưa có quyết định mới.
7. **KHÔNG ĐƯỢC** thêm tính năng vào NoteMath khi phân hệ riêng đã có tính năng đó (máy tính, dựng hình, đồ thị, thí nghiệm); NoteMath chỉ liên kết.

## 2. Phân loại thay đổi

Mỗi thay đổi **PHẢI** được xếp vào một loại trước khi làm. Loại quyết định ai duyệt, kiểm thử gì, phát hành thế nào.

| Loại | Ví dụ | Cần duyệt trước khi làm | Kiểm thử tối thiểu | Phát hành |
|---|---|---|---|---|
| **A. Sửa lỗi** | Sai số liệu, nút không chạy, lỗi JS | Không (lỗi đã xác nhận) | Ca tái hiện lỗi + kiểm thử của module | Bình thường |
| **B. Cải tiến nhỏ** | Đổi câu chữ, thêm một tùy chọn, chỉnh bố cục trong một phân hệ | Có, bằng lời nhắn | Kiểm thử của module | Bình thường |
| **C. Tính năng lớn** | Chế độ mới, bàn mới, nhóm mô phỏng mới, liên kết giữa phân hệ | Có, bằng đặc tả (mục 3) | Kiểm thử mới đầy đủ + mọi kiểm thử liên quan | Sau cờ tính năng (mục 11.3) |
| **D. Phân hệ mới** | Một mục mới trên thanh phân hệ | Có, bằng đặc tả + bản mẫu giao diện | Bộ kiểm thử riêng + mọi kiểm thử | Theo mục 13 |
| **E. Đổi cách lưu dữ liệu** | Đổi định dạng bài, sổ, đề; đổi khóa lưu | Có, bằng văn bản | Kiểm thử chuyển đổi trước – sau (mục 7) | Bình thường, theo dõi 48 giờ |
| **F. Cập nhật bản giả lập BITEX** | Đồng bộ bản fx-580VN X, fx-880BTG PLUS mới | BITEX báo có bản mới | Kiểm thử calc + gọi thử cổng | Bình thường |
| **G. Nội dung do BITEX biên soạn** | Danh sách video, đề mẫu, bài mẫu | Người biên soạn duyệt | Kiểm tra định dạng tệp | Bình thường |
| **H. Tắt / gỡ phân hệ** | Như Phiếu học tập (phiên bản 110) | Có, bằng văn bản | Mọi kiểm thử | Bình thường |
| **K. Khẩn cấp** | Mất dữ liệu, trang không mở, lỗ hổng bảo mật | Báo ngay, sửa trước, duyệt sau | Ca tái hiện + kiểm thử của module | Ngay lập tức (mục 15) |
| **T. Thay đổi cho mọi phân hệ** | Sửa `core`, `labcore`, `thinghiem`, `shell.html` | Như loại của thay đổi | **Mọi** kiểm thử | Bình thường |

## 3. Trước khi bắt đầu

1. **PHẢI** đọc `CLAUDE.md`, `docs/VIEC-CON-LAI.md` và đặc tả của phân hệ liên quan.
2. **PHẢI** kiểm tra việc đó có trùng hay mâu thuẫn với quyết định đã ghi không (ví dụ: không làm Oxyz trong bàn Toán, không nhập Word vào NoteMath).
3. Loại **C, D, E, H** **PHẢI** có đặc tả trước khi viết mã, gồm:
   - mục tiêu và đối tượng (lớp, môn);
   - yêu cầu cần đạt và nguồn (văn bản, trang, dòng);
   - danh sách tính năng, có đánh số;
   - giao diện (bản mẫu hoặc mô tả từng vùng);
   - dữ liệu lưu (khóa, định dạng);
   - liên kết với phân hệ khác;
   - kiểm thử dự kiến;
   - câu hỏi cần giáo viên trả lời.

   Đặc tả lưu ở `docs/<phân hệ>/DAC-TA.md` (hoặc `spec/`, `tasks/` như `docs/phan-tu/`).
4. **PHẢI** có câu trả lời cho mọi câu hỏi trong đặc tả trước khi làm phần liên quan. Câu trả lời ghi ở cuối đặc tả, kèm ngày.
5. **PHẢI** làm trên nhánh riêng, không sửa thẳng nhánh chính.

## 4. Quy tắc mã

### 4.1. Module
1. **PHẢI** tuân theo hợp đồng ở `plat/modules/README.md`:
   - mỗi module một thư mục, có `module.json`;
   - mã bọc trong hàm, chỉ mở ra **một** đối tượng `window.TÊN`;
   - gọi sang module ngoài `deps` thì kiểm tra trước (`if(window.X)`).
2. **PHẢI** khai báo đủ `deps` và `tests` trong `module.json`; `order` lớn hơn mọi module trong `deps`.
3. **PHẢI** ghi lỗi lúc chạy bằng `PHS.err('<id>', lỗi, 'nơi xảy ra')` hoặc bọc bằng `PHS.guard`. **KHÔNG ĐƯỢC** nuốt lỗi im lặng (`catch(e){}`) ở chỗ lỗi làm sai kết quả.
4. Vòng lặp hoạt hình **PHẢI** dùng `loop(fn, '<id>')` và dừng khi rời phân hệ (`ONHIDE`).
5. Hàm của môn trên bàn thí nghiệm **PHẢI** được gọi qua `run()` của `labcore`.
6. **KHÔNG ĐƯỢC** đặt mã nội dung môn học vào `core`. `core` chỉ chứa tiện ích chung.
7. **KHÔNG ĐƯỢC** sửa tay tệp trong `calc/emu/<model>/`; chỉ cập nhật bằng `tools/emu_sync.py` (mục 10.3).
8. **KHÔNG ĐƯỢC** sửa tay `phantu/lib_data.js`; sinh lại bằng `tools/gen_phantu_lib.py`.
9. **ToánPad:** các tệp `src/01…14` chung một phạm vi nên tên mới **PHẢI** tránh trùng (kiểm tra bằng tìm kiếm trước khi đặt); `09_khoi_dong.js` luôn ghép cuối.
10. **NoteMath:** phân hệ con chỉ dùng `core/…` và tệp của chính nó; giao tiếp qua `ctx`.
11. **Tên mã và khóa dữ liệu cũ** (`PHS`, `PHS_FLAGS`, tiền tố `phs.`, tên cơ sở dữ liệu IndexedDB, đuôi `.phsde`) **KHÔNG ĐƯỢC** đổi, kể cả khi đổi tên thương hiệu.
12. Thư viện ngoài mới (MathJax, pdf.js… là ví dụ đã có):
    - **PHẢI** được duyệt;
    - **PHẢI** ghi phiên bản cố định (không dùng `@latest`);
    - **PHẢI** ghi giấy phép vào trang giấy phép bên thứ ba;
    - **NÊN** đặt trên máy chủ của mình khi lên web.
13. **KHÔNG ĐƯỢC** dùng `eval`, `new Function` với dữ liệu người dùng; biểu thức người dùng gõ **PHẢI** qua bộ tính an toàn (như `NOTEBOOK.compile`, lõi ToánPad).
14. Chữ người dùng nhập hay chữ đọc từ tệp, khi ghép vào HTML, **PHẢI** qua `esc()` hoặc gán `textContent`.
15. Tin nhắn giữa các khung (`postMessage`):
    - bên nhận **PHẢI** kiểm tra `e.source` (và `e.origin` khi lên web);
    - bên gửi **NÊN** ghi rõ địa chỉ đích thay cho `'*'`.

### 4.2. `build.py` và `build.ps1`
1. **PHẢI** cho cùng kết quả. Sửa một tệp thì sửa tệp kia trong cùng thay đổi.
2. Module mới **KHÔNG** cần sửa `build.py`, trừ khi cần một bộ nghe tin nhắn mới cho ToánPad (như `graphData`, `stat`, `solid`): khi đó sửa cả hai tệp dựng.

## 5. Quy tắc giao diện

1. **PHẢI** theo `docs/giao-dien/HE-THONG-THIET-KE.md`. **KHÔNG ĐƯỢC** đặt màu cứng thay cho token (`--ink`, `--muted`, `--line`, `--surface`, `--bg`, `--accent`, `--c1…--c6`, `--good`, `--bad`, `--mod`).
2. **PHẢI** đúng ở giao diện sáng và tối, ở bề rộng 400 px (không cuộn ngang), 1366×768 và 1920×1080.
3. Nút đưa dữ liệu sang phân hệ khác **PHẢI** dùng lớp `.btn.go`. Mục đang chọn tô đặc màu nhấn.
4. **KHÔNG ĐƯỢC** dùng emoji trên giao diện (sticker trong NoteMath là nội dung, được giữ). Biểu tượng là SVG nét.
5. **Văn phong:**
   - câu hoàn chỉnh, thuật ngữ SGK GDPT 2018;
   - đơn vị SI có dấu cách (“5 cm”, “37,5 °C”);
   - dấu phẩy thập phân, dấu trừ “−” (dùng `vn()`);
   - không viết hoa toàn bộ nhãn.
6. **Tiếng Anh:**
   - mọi chữ mới trên giao diện **PHẢI** có bản dịch trong `en.js` của module, khóa đúng nguyên câu tiếng Việt;
   - chữ vẽ trên canvas dùng `I18N.t()`;
   - khóa ngắn đã có bản dịch khác (“Đóng”, “Làm lại”…) thì không thêm lại.
7. Phân hệ có nút chính mới **NÊN** thêm bước vào hướng dẫn lần đầu (`tour/tour.js`, `STEPS`).
8. Thay đổi giao diện đáng kể **PHẢI** có bản mẫu cho giáo viên chọn trước khi làm, như các phiên bản 64, 76, 80.

## 6. Quy tắc nội dung giáo dục

1. Yêu cầu cần đạt **PHẢI** chép nguyên văn chương trình GDPT 2018 (hoặc văn bản giáo viên gửi), ghi nguồn (văn bản, trang hoặc dòng). Chưa đối chiếu được nguyên văn thì **PHẢI** ghi “chưa đối chiếu” trong tài liệu và báo giáo viên.
2. Thông số thiết bị **PHẢI** theo Thông tư danh mục thiết bị (38/2021, 39/2021, 26/2023, 86/2026), ghi đối chiếu ở `docs/thi-nghiem/THONG-SO-THIET-BI.md`. Giá trị không có trong thông tư thì ghi là “điển hình”.
3. Nội dung vượt chương trình **PHẢI** gắn nhãn “Mở rộng”.
4. Bài mẫu mới **PHẢI** có mục tiêu – yêu cầu cần đạt trong `yc.js` của môn (kiểm thử báo thiếu); mẫu STEM ghi cấp THCS / THPT.
5. Thí nghiệm ảo:
   - không có dụng cụ thì không có số;
   - chưa kết thúc thì không hiện đáp án, giá trị tham khảo;
   - số đo qua `MEAS` (có ĐCNN, GHĐ, nhiễu tất định).
6. Mô phỏng: số liệu là số liệu mô hình, có ca vàng tính tay (ít nhất 5 giá trị mỗi mục) trong kiểm thử.
7. Kết quả có đánh giá **PHẢI** có khối “Đạt / Chưa đạt” kèm giải thích.
8. **KHÔNG ĐƯỢC** đặt tên mục Mô phỏng trùng tên bài Thí nghiệm ảo.

## 7. Quy tắc dữ liệu người dùng

1. Khóa lưu **PHẢI** có tiền tố theo module (`<module>.…`), qua `store.get/set` (tự thêm `phs.`) hoặc kho IndexedDB của module.
2. Mỗi loại dữ liệu đã lưu **PHẢI** có số phiên bản định dạng (ví dụ `v:1`). Đổi định dạng thì tăng phiên bản.
3. Đổi định dạng (loại **E**) **PHẢI** có mã chuyển đổi chạy một lần khi mở trang, như `mophong.v2conv`:
   - **PHẢI** đọc được mọi định dạng cũ, kể cả tệp người dùng đã xuất từ lâu;
   - **KHÔNG ĐƯỢC** xóa bản cũ cho tới khi chuyển xong và ghi thành công bản mới;
   - chuyển lỗi thì giữ nguyên bản cũ, ghi `PHS.err` và báo người dùng;
   - phần không chuyển được **PHẢI** báo rõ, không xóa im lặng (như việc báo số thiết bị không còn khi chuyển bài Toán, phiên bản 79);
   - **PHẢI** có kiểm thử đối chiếu dữ liệu trước – sau.
4. Tệp xuất (.nmath, .phsde, tệp phân tử, tệp xuất toàn bộ) **PHẢI** mở được ở mọi phiên bản sau.
5. Dữ liệu đang gõ **PHẢI** không mất khi tải lại / đóng trang. Có tự lưu trễ thì **PHẢI** có bản dự phòng ghi đồng bộ khi rời trang (như Soạn đề, phiên bản 48).
6. **KHÔNG ĐƯỢC** gửi dữ liệu của người dùng ra ngoài trang (máy chủ khác, dịch vụ thống kê) nếu chưa có quyết định và chính sách quyền riêng tư tương ứng. Trường hợp đã có quyết định: Góp ý (module `gopy`, gửi tới `POST /api/feedback` theo `docs/gop-y/SPEC-GOP-Y.md`); thêm dữ liệu gửi đi cho Góp ý cũng phải theo đặc tả đó.

## 8. Quy tắc liên kết giữa phân hệ

1. Gọi sang phân hệ khác **PHẢI** kiểm tra phân hệ đó có trên trang. Thiếu thì ẩn nút hoặc báo, không lỗi.
2. Liên kết mới sang ToánPad / Giả lập máy tính **PHẢI** đi qua cờ `PHS_FLAGS`; tắt cờ thì không còn nút, chữ, tin nhắn nào.
3. Chuyển sang phân hệ khác rồi quay lại **PHẢI** giữ trạng thái đang làm (`PHS.back`, không xóa các lần ghi).
4. Tin nhắn mới cho ToánPad hoặc bản giả lập **PHẢI** ghi định dạng vào tài liệu (`docs/lien-ket/SPEC.md`, `docs/may-tinh/CONG-XUAT-DU-LIEU.md`).

## 9. Quy tắc kiểm thử

1. Mỗi thay đổi **PHẢI** chạy các kiểm thử ghi trong `tests` của `module.json` mọi module bị sửa.
2. Sửa `core`, `labcore`, `thinghiem`, `shell.html` (loại **T**) **PHẢI** chạy toàn bộ kiểm thử.
3. Thay đổi loại **A**, **C**, **D**, **E** **PHẢI** thêm kiểm thử mới:
   - loại A: ca tái hiện đúng lỗi. **PHẢI** chạy ca đó trên mã cũ để thấy hỏng, rồi trên mã mới để thấy đạt;
   - loại C, D: kiểm thử tính năng + English + giao diện tối + 400 px;
   - loại E: kiểm thử chuyển đổi.
4. **KHÔNG ĐƯỢC** xóa, tắt, nới điều kiện, bỏ qua kiểm thử để vượt qua. Kiểm thử sai vì giao diện đổi có chủ đích thì sửa kiểm thử và ghi lí do.
5. Kiểm thử chập chờn **PHẢI** chạy lại riêng ít nhất 3 lần và chạy trên mã trước khi sửa để xác định có từ trước. Ghi tên mục chập chờn vào `docs/KIEM-THU.md`.
6. Kiểm thử hỏng do môi trường (thiếu MathJax khi không có mạng, thiếu trình duyệt…) **PHẢI** ghi rõ là chưa chạy được, **KHÔNG ĐƯỢC** coi là đạt.
7. Báo kết quả **PHẢI** ghi số mục đạt / tổng của từng bộ; số mục ghi vào `docs/LICH-SU-PHIEN-BAN.md` ở mục phiên bản.
8. Ảnh do kiểm thử tự chụp (`plat/st_*.png`…) **KHÔNG ĐƯỢC** commit khi chỉ bị chụp lại; trả về bản cũ bằng `git checkout`.

## 10. Quy tắc hiệu năng, bảo mật, bản giả lập

### 10.1. Hiệu năng
1. Vẽ một khung hình **PHẢI** dưới 16 ms ở mức tải chuẩn của phân hệ (bàn 25 thiết bị, phân tử 200 nguyên tử…); có kiểm thử đo.
2. Phân hệ mới **NÊN** tải mã khi mở (khi bản web đã chia tệp theo phân hệ) và không làm chậm phân hệ khác lúc mở trang.
3. Tệp kèm lớn (bản giả lập, phông) **PHẢI** chỉ tải khi cần.

### 10.2. Bảo mật
1. Tệp người dùng mở (.json, .nmath, .phsde, kịch bản):
   - **PHẢI** kiểm tra cấu trúc và kích thước;
   - ảnh chỉ nhận `data:image/…`;
   - liên kết chỉ nhận `https:`.
2. **KHÔNG ĐƯỢC** ghi khóa, mật khẩu, mã bí mật vào mã hay tài liệu.
3. Khi lên web: thay đổi làm hỏng chính sách bảo mật nội dung (CSP) **PHẢI** sửa mã cho hợp chính sách, không nới chính sách, trừ khi được duyệt.

### 10.3. Cập nhật bản giả lập BITEX (loại F)
1. Chạy `tools/emu_sync.py <model>` với `BITEX_EXPORT_ORIGINS` = địa chỉ trang **chính thức** (và bản chạy thử khi lên web). Quên biến này thì cổng xuất dữ liệu tắt.
2. Đổi địa chỉ trang (đổi tên miền, đổi artifact) **PHẢI** đóng gói lại cả hai model.
3. **PHẢI** chạy kiểm thử calc (`t_calc_*`, `t_lienket.js`) và ghi commit của repo nguồn (từ 27/12/2026: `anyeennnn-code/580vnx`, `anyeennnn-code/880btgplus`) vào `NGUON.json` và `docs/LICH-SU-PHIEN-BAN.md`.

## 11. Quy trình duyệt và phát hành

### 11.1. Artifact (đã dừng từ 26/12/2026, chỉ để tra cứu)
1. Dựng `python3 build.py`; chạy kiểm thử theo mục 9.
2. Giáo viên duyệt thay đổi loại B, C, D, E, H trước khi xuất bản.
3. Xuất bản đúng artifact ghi trong `docs/LICH-SU-PHIEN-BAN.md`:
   - `dist/index.html` + `toanpad.html` + mọi tệp trong `dist/kem.json`;
   - tệp không đổi (so mã băm với bản đang chạy) thì không cần gửi lại;
   - **KHÔNG ĐƯỢC** đổi khả năng (`capabilities`) của trang nếu không có quyết định.
4. Ghi phiên bản vào `docs/LICH-SU-PHIEN-BAN.md` (mục 12), commit, đẩy nhánh.

### 11.2. Khi đã lên web
1. Mỗi việc một nhánh → yêu cầu gộp (pull request). Hệ thống tự dựng, chạy toàn bộ kiểm thử, đo hiệu năng, quét lỗ hổng. **Không đạt thì không gộp.**
2. Người duyệt mở **bản xem trước** của yêu cầu gộp trên máy tính, iPad, điện thoại.
3. Gộp → tự lên **bản chạy thử** → kiểm thử lại trên bản chạy thử (kể cả gọi thử cổng bản giả lập).
4. **Phát hành bản chính thức:**
   - người có quyền bấm duyệt;
   - **NÊN** ngoài giờ học (tối, cuối tuần), trừ loại K;
   - Claude Code **KHÔNG ĐƯỢC** tự phát hành bản chính thức; chỉ đẩy nhánh và mở yêu cầu gộp.
5. Theo dõi báo lỗi 24–48 giờ sau phát hành; lỗi tăng thì quay lại bản trước (mục 15).
6. Người dùng đang mở trang: hiện “Có bản mới – Tải lại”, **KHÔNG ĐƯỢC** tự tải lại.

### 11.3. Cờ tính năng
1. Tính năng loại C, D **PHẢI** phát hành sau cờ (mở rộng từ `PHS_FLAGS`), mặc định tắt. Giáo viên bật thử, duyệt rồi mới bật cho mọi người.
2. Tắt / gỡ phân hệ dùng `"tat": true` (kèm `tat_ly_do`) trong `module.json`. Dữ liệu cũ giữ nguyên.
3. Cờ đã bật ổn định qua 2 lần phát hành **NÊN** gỡ khỏi mã; kiểm thử chế độ cờ tắt **PHẢI** gỡ cùng lúc.

## 12. Ghi chép bắt buộc

Mỗi lần phát hành **PHẢI** cập nhật:

1. **`docs/LICH-SU-PHIEN-BAN.md`:**
   - mục 1: một dòng tóm tắt gồm số phiên bản, ngày;
   - mục 2: ai yêu cầu, làm gì, tệp nào, hàm nào, khóa dữ liệu, số mục kiểm thử.

   **`docs/KIEM-THU.md`** khi có bộ kiểm thử hoặc công cụ mới.

   **`CLAUDE.md`** chỉ sửa khi cấu trúc, danh sách module, quy tắc, quyết định dài hạn hoặc lệnh thường dùng thay đổi: sửa thẳng câu cũ. **KHÔNG ĐƯỢC** ghi lịch sử, số phiên bản, số mục kiểm thử vào `CLAUDE.md`; giữ tệp dưới 250 dòng.
2. **`plat/modules/README.md`** khi thêm module, đổi phụ thuộc, đổi ảnh hưởng khi lỗi, đổi tệp, đối tượng mở ra ngoài, khóa lưu của module.
3. **`docs/VIEC-CON-LAI.md`** khi xong, bỏ hoặc thêm việc.
4. **Đặc tả của phân hệ:** câu trả lời của giáo viên, tiến độ (`TIEN-DO.md`).
5. **Quyết định của giáo viên:** ghi ngày và nội dung vào `docs/LICH-SU-PHIEN-BAN.md` hoặc `docs/VIEC-CON-LAI.md`; quyết định áp dụng lâu dài thì thêm một câu vào `CLAUDE.md` mục 6.
6. **Commit:**
   - tiêu đề tiếng Việt nói rõ việc;
   - thân liệt kê tệp chính và kiểm thử;
   - **KHÔNG ĐƯỢC** ghi tên mô hình AI trong commit, mã, tài liệu.
7. **Khi lên web:** mục “Có gì mới” cho người dùng, bằng lời dễ hiểu.

## 13. Danh sách kiểm tra: mở phân hệ mới (loại D)

**Chuẩn bị:**
- [ ] Đặc tả `docs/<phân hệ>/DAC-TA.md` có đủ mục 3.3; giáo viên trả lời hết câu hỏi.
- [ ] Bản mẫu giao diện được duyệt; chọn màu phân hệ (`--mod`, `--mod-ink`) cách xa màu các phân hệ khác, chữ trắng trên `--mod-ink` đạt tương phản AA.
- [ ] Chọn `id` module và `#hash` (chữ thường, gạch nối, không dấu), không trùng.

**Mã:**
- [ ] `plat/modules/<id>/module.json`: `id`, `name`, `order`, `desc`, `view`, `html`, `files`, `deps`, `tests`.
- [ ] `view.html`: `<section class="view" id="v-<hash>" hidden>` có `.vhead` (tên, mô tả ngắn).
- [ ] `core/app.js`: thêm `<hash>` vào `VIEWS` đúng vị trí trên thanh phân hệ.
- [ ] `shell.html`:
  - liên kết `a[data-v="<hash>"]` có `span.ic` (SVG nét) và `--mc`;
  - quy tắc `#v-<hash>{--mod:…;--mod-ink:…}`;
  - kiểm tra thanh phân hệ còn vừa màn hình cao 860 px.
- [ ] Mã đăng ký `ONSHOW['<hash>']`, `ONHIDE['<hash>']`; mở ra một đối tượng `window.<TÊN>`.
- [ ] `en.js` đủ bản dịch; `tour/tour.js` thêm `STEPS['<hash>']` (ít nhất 2 bước).
- [ ] Liên kết sang phân hệ khác theo mục 8, có cờ.
- [ ] Dữ liệu lưu theo mục 7 (tiền tố, phiên bản định dạng); có xuất / nhập tệp nếu người dùng tạo nội dung.
- [ ] NoteMath (nếu gửi hình sang): nguồn `{app:'<id>', …}`, nhánh Mở lại trong `notemath/start.js`, tên ứng dụng trong `nm_media`, `nm_edit`.

**Kiểm thử:**
- [ ] Bộ kiểm thử riêng `tests/t_<id>.js` (và `.mjs` cho hàm thuần): tính năng, English, tối, 400 px, tải lại trang giữ dữ liệu, sổ lỗi `PHS` trống.
- [ ] Sửa các kiểm thử đếm phân hệ:
  - `tests/t_tour.js` (số phân hệ đang bật);
  - `tests/t_iso.py` (danh sách `VIEWS`);
  - kiểm thử thứ tự thanh phân hệ (`t_mophong.js`);
  - kiểm thử so màu phân hệ (`t_phantu.js`).
- [ ] Thử cô lập: `python3 build.py --iso` rồi `python3 tests/t_iso.py <id>`. Module lỗi thì chỉ phân hệ đó báo lỗi.
- [ ] Chạy toàn bộ kiểm thử (vì sửa `core`, `shell.html`).

**Ghi chép và phát hành:**
- [ ] `CLAUDE.md` (bảng module), `docs/KIEM-THU.md`, `docs/LICH-SU-PHIEN-BAN.md`, `plat/modules/README.md`, `docs/giao-dien/HE-THONG-THIET-KE.md` (màu mới), `docs/VIEC-CON-LAI.md`.
- [ ] Phát hành sau cờ; giáo viên duyệt; bật cờ ở lần phát hành sau.
- [ ] Cập nhật Hướng dẫn sử dụng (`docs/huong-dan/`).

## 14. Danh sách kiểm tra: cập nhật phân hệ có sẵn (loại A, B, C)

- [ ] Xếp loại thay đổi (mục 2); có duyệt / đặc tả theo loại.
- [ ] Đọc `CLAUDE.md` (mục 5, 6), mục của module trong `plat/modules/README.md` và đặc tả; tìm quyết định cũ liên quan trong `docs/LICH-SU-PHIEN-BAN.md`.
- [ ] Sửa tăng dần, giữ `id` phần tử, tên hàm, khóa dữ liệu đang có (kiểm thử và dữ liệu người dùng dựa vào chúng).
- [ ] Đổi câu chữ trên giao diện thì sửa khóa tương ứng trong `en.js`.
- [ ] Đổi dữ liệu lưu thì theo mục 7 (loại E).
- [ ] Thêm kiểm thử theo mục 9.3; chạy kiểm thử của module (loại T: toàn bộ).
- [ ] Kiểm tra sáng / tối, 400 px, English cho phần đã sửa.
- [ ] Ghi chép theo mục 12; phát hành theo mục 11.

## 15. Danh sách kiểm tra: trước khi phát hành và khi phải quay lại

**Trước khi phát hành:**
- [ ] Mọi kiểm thử bắt buộc đạt; kiểm thử không chạy được đã ghi rõ lí do.
- [ ] `build.py` dựng không lỗi; (nếu đã sửa) `build.ps1` cho cùng kết quả.
- [ ] Không còn tệp tạm, ảnh kiểm thử chụp lại, khóa bí mật trong thay đổi.
- [ ] Bản giả lập đóng gói đúng địa chỉ trang (nếu có loại F hoặc đổi địa chỉ).
- [ ] Giáo viên đã duyệt (trừ loại A, K).
- [ ] `docs/LICH-SU-PHIEN-BAN.md` đã ghi phiên bản.

**Khi phải quay lại (loại K):**
1. Quay lại bản phát hành trước ngay (artifact: xuất bản lại tệp của bản trước từ git; web: chọn bản trước).
2. Nếu lỗi liên quan dữ liệu: dừng mọi mã chuyển đổi, **KHÔNG ĐƯỢC** chạy mã “sửa dữ liệu” lên máy người dùng khi chưa có kiểm thử.
3. Tìm nguyên nhân, viết ca kiểm thử tái hiện, sửa, đi lại quy trình bình thường.
4. Ghi sự cố vào `docs/LICH-SU-PHIEN-BAN.md`: thời gian, ảnh hưởng, nguyên nhân, cách sửa, kiểm thử thêm.
5. Báo người dùng nếu có dữ liệu bị ảnh hưởng, kèm cách khôi phục (tệp xuất, bản dự phòng).

## 16. Sửa đổi bộ quy tắc

Quy tắc này do giáo viên phụ trách và BITEX duyệt. Sửa đổi **PHẢI**:
- tăng số phiên bản ở đầu tệp;
- ghi ngày và lí do ở cuối tệp.

| Phiên bản | Ngày | Nội dung |
|---|---|---|
| 1.2 | 28/12/2026 | Lịch sử, số mục kiểm thử, sự cố ghi ở `docs/LICH-SU-PHIEN-BAN.md`, không ghi vào `CLAUDE.md` nữa; danh sách kiểm thử ở `docs/KIEM-THU.md` (An Yênnn quyết định). |
| 1.1 | 27/12/2026 | Mục 10.3: ghi hai repo nguồn mới của bản giả lập (An Yênnn quyết định). |
| 1 | 08/12/2026 | Bản đầu, soạn từ các quy ước trong `CLAUDE.md`, `plat/modules/README.md` và quy trình phát hành web đề xuất. |
