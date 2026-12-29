# Việc còn lại của Phòng Học Số

Cập nhật ngày 01/12/2026, sau phiên bản 110 (tắt Phiếu học tập), theo quyết định của giáo viên. Bảng tổng hợp có đánh giá ảnh hưởng – khả thi ở mục 0. Sửa tệp này mỗi khi xong hoặc bỏ một việc.

## 0. Tổng hợp việc chưa làm (01/12/2026): ảnh hưởng và khả thi

Ảnh hưởng: mức thiệt hại cho giáo viên, học sinh nếu để nguyên. Khả thi: em làm được trong một phiên bản hay không, cần gì từ giáo viên / BITEX.

| # | Việc | Ảnh hưởng | Khả thi | Ghi chú |
|---|---|---|---|---|
| A | Kết nối Mô phỏng, Thí nghiệm ảo với ToánPad và Giả lập máy tính (`docs/lien-ket/KE-HOACH.md`, `SPEC.md`, giáo viên duyệt 01/12/2026) | Cao | Cao (2 phiên bản) | Kế hoạch, spec đã có; cổng BITEX chỉ đọc nên học sinh tự nhập số |
| B | 4.2 Đề Soạn đề chỉ lưu trên một máy | Cao | Cao | Làm được ngay: Sao lưu / Khôi phục tất cả đề ra một tệp, nhắc sao lưu; lưu lên máy chủ claude.ai thì cần khả năng lưu trữ của trang |
| C | Bàn Thấu kính vẽ sẵn ảnh, cân dòng điện cho xem B, màn số nhiệt kế – jun kế hiện giá trị thật (`LOI-DO-LUONG.md` mục 5) | Trung bình (lộ đáp án bài đo) | Cao | Ẩn tới khi Kết thúc, như các bài khác |
| D | 3.4 Dùng thử trên iPad, Safari, bút cảm ứng | Trung bình | Thấp với em | Cần giáo viên thử trên máy thật; em chỉ có Chromium |
| E | 4.4 Đo hiệu năng Soạn đề với đề lớn | Trung bình | Cao | Sinh đề 50 câu, 20 hình, 200 công thức rồi đo |
| F | 4.1 `build.ps1` chưa chạy thử | Thấp (giáo viên đang dựng bằng em) | Trung bình | Cần cài PowerShell trong máy dựng |
| G | Luật an toàn Sinh học (`QUY-TRINH-AN-TOAN-BAO-CAO.md` mục 9); quy trình cho 131 bài đã viết ở phiên bản 138, đã sửa 21 lỗi theo bảng kiểm tra 27/12/2026 và trang “Góp ý thêm” | Trung bình | Trung bình | Sửa câu trong `quy_trinh.js` của từng môn |
| H | Kết nối STEM với Giả lập, ToánPad (mục B của `KE-HOACH.md`) | Thấp – trung bình | Cao sau việc A | Đợt sau theo kế hoạch |
| I | Bản vẽ kĩ thuật bánh răng, tấm pin, hộp giữ nhiệt | Thấp | Trung bình | Cần giáo viên chọn kích thước mô hình |
| J | Đối chiếu số trang PDF: YCCĐ Boyle / Charles, bàn Phòng thực hành | Thấp | Cao khi có PDF | Cần tệp chương trình |
| K | 8.5 Câu YCCĐ cis/trans của Chuyên đề 12.3 | Thấp | Cao khi có câu | Chờ giáo viên gửi |
| L | 1.1 Báo BITEX địa chỉ trang đã khai báo | Thấp | Cao | Việc của giáo viên |
| M | 5.3 Chép công thức từ PDF chữ thật bị tách chữ | Thấp | Thấp | Phải đổi cách sinh lớp chữ ẩn của công thức |
| Đã làm | 5.4 Tiếng Anh còn thiếu | Thấp | — | Phiên bản 116: quét toàn trang, còn 6 chữ cố ý; còn chữ vẽ trên canvas bàn thí nghiệm |
| O | 4.5, 4.6 Dự phòng đề nhiều ảnh, số mục kiểm thử ghi lệch | Thấp | Cao | Việc nhỏ |
| P | T08 – kiểm thử hồi quy lỗ hổng PDF bằng mẫu được IT phê duyệt (`van-hanh/SPEC-PDFJS-GOPY.md`) | Trung bình | Cao khi có mẫu | Chờ IT gửi mẫu, môi trường cô lập |
| Q | Góp ý: chưa tự gửi cảnh báo khi chạm 80 %, 100 % hạn mức (F13); lượt gọi thẳng Supabase không qua Firewall của Vercel (G4.3) | Thấp (sắp chuyển hosting công ty) | Trung bình | Bản trên hosting công ty ghi thẳng MySQL, không qua Supabase nên G4.3 hết; F13 chưa có |
| S | Mô phỏng: 59 mục chưa có tình huống Vận dụng (nút 3 đang ẩn) | Trung bình | Cao (nội dung cần duyệt) | An Yênnn sẽ chỉnh sau (27/12/2026), chưa làm; `docs/mo-phong/TIEN-DO.md`, mục Phiên bản 136 |
| R | Giao diện mới cho toàn hệ thống (`docs/giao-dien/SPEC-GIAO-DIEN-MOI.md`, An Yênnn chốt bản mẫu 24/12/2026; mã bản mẫu ở `docs/giao-dien/ban-chot/`) | Cao | Cao (7 đợt) | 25/12/2026: đã chốt giao diện Trang chủ và mọi phân hệ; đã quyết định M1 – M14; chỉ còn chờ lệnh bắt đầu đợt 1. Tiến độ từng việc: `docs/giao-dien/ROADMAP.md` |
| S | Thí nghiệm STEM theo phương án mới: đợt 2, kiến thức – yêu cầu cần đạt – mở rộng, cách chấm, tiếng Anh đã phát hành ngày 29/12/2026, phiên bản 142 (`docs/stem/ROADMAP.md`); đợt 3 (Tự lắp, `docs/stem/SPEC-TU-LAP.md`) đã phát hành ngày 29/12/2026, phiên bản 146; L24 đã xong ở phiên bản 145 | Cao | Cao |

Không còn cần làm vì đã tắt Phiếu học tập (phiên bản 110): 3.3 (phát đề cho lớp thật), 4.3 (đáp án trong dữ liệu phiếu), nộp bài qua `submissions` (`QUY-TRINH-AN-TOAN-BAO-CAO.md` mục 9).

## Thí nghiệm ảo: việc còn lại sau phiên bản 138 (27/12/2026)

- Đã sửa 21 lỗi của bảng kiểm tra quy trình (27/12/2026). Trang “Góp ý thêm” cũng đã làm; ba nhãn còn chờ đã sửa ngày 28/12/2026 theo văn bản chương trình (`References/`): Mạch RLC thuộc Chuyên đề 12.1 Dòng điện xoay chiều, hai bài PCR thuộc Chuyên đề 12.1 Sinh học phân tử.
- Đối chiếu nhãn và yêu cầu cần đạt của 131 bài với `References/` (28/12/2026): **xong**, An Yênnn đã duyệt; sửa 39 bài, bỏ 11 bài không có trong yêu cầu cần đạt, còn 120 bài. Tách 6 bài theo lớp, thêm môn KHTN (29/12/2026): **xong**, 126 bài, phiên bản 143; đã chụp lại ảnh danh mục, còn phải tạo lại tệp PDF hướng dẫn (đang ghi 120 bài). Chưa đối chiếu STEM, Mô phỏng, Cấu trúc phân tử.
- Chờ An Yênnn quyết định nút “Kết thúc và xem đáp án”: giữ, bỏ hẳn, hay chỉ giữ ở bài có đáp án.
- Lỗi của đợt kiểm tra 26/12/2026 chưa sửa. Mức Cao: L01 máy tính bảng để dọc (768 – 834 px) bàn chỉ còn khoảng 214 px và nằm cuối trang; L02 bấm lại thẻ của bài đang làm thì mất số đo; L03 phím Delete xóa thiết bị khi bàn đang bị che; L04 chỉ giữ 40 bài lưu gần nhất mà không báo; L07 “Mở lại” từ NoteMath ghi sai môn. L16 – L18, L24 thuộc Kịch bản, Báo cáo nên không còn.

## Giả lập máy tính: việc còn lại sau phiên bản 135 (27/12/2026)

Từ 27/12/2026 bản giả lập lấy từ `anyeennnn-code/580vnx`, `anyeennnn-code/880btgplus`; các việc 1.1, 1.3, 1.5 bên dưới thuộc repo cũ, chỉ để tra cứu.

| Mã | Việc | Nơi sửa |
|---|---|---|
| L17, L25 | QR và mục Bắt đầu của 880 chưa có chức năng; chữ MENU, ON trên vỏ hồng của 580 khó đọc | Repo giả lập |
| L19 | Điện thoại cầm ngang không thấy cả LCD và phím (phần cầm dọc đã sửa ở phiên bản 135; trang có dòng nhắc xoay dọc) | Repo giả lập |
| L11 | Gửi phương trình và nghiệm của SOLVE sang ToánPad: cổng `exportData()` chỉ trả `unsupported` khi máy ở SOLVE (EduHub đã báo rõ lí do) | Repo giả lập, rồi `calc/link.js` |

Phiên bản 135 đã sửa L01, L02, L03, L06, L09 – L15, L23 và phần cầm dọc của L19.

## 1. Đang chờ BITEX

| # | Việc | Hiện trạng | Ưu tiên |
|---|---|---|---|
| 1.1 | Cổng xuất dữ liệu cho nút “Gửi sang ToánPad” | Xong phía kỹ thuật (phiên bản 51): bản giả lập đã đóng gói với origin của trang `https://557b50d1-da9b-4161-a92c-fc68e415b0e7.frame.claudeusercontent.com`. Giáo viên đã thử trên trang thật: chạy được (16/11/2026). **Còn:** báo BITEX địa chỉ trang đã khai báo (tài liệu BITEX: origin “được BITEX phê duyệt”) | Trung bình |
| 1.5 | Cổng trao đổi dữ liệu cho bản giả lập fx-880BTG PLUS (repo `bitexedu/emulator880PLUS`, công khai) | Bản vá đề xuất đã viết (28/11/2026): `docs/may-tinh/emulator880plus-cong-trao-doi-du-lieu.patch` (1 commit trên `1c53b6f`, áp sạch, bộ kiểm 6 699/6 699 đạt), tài liệu `docs/may-tinh/CONG-TRAO-DOI-DU-LIEU-880.md`. Cùng giao thức với 580 nên `EMU_LINK`, `EMU_FIX` dùng lại được (đã thử trên máy: Gửi sang ToánPad, Cách sửa lỗi thao tác). **Xong 28/11/2026 (phiên bản 104):** BITEX đưa cổng vào repo (commit `436f6cd`); model fx-880BTG PLUS có trong Giả lập máy tính, Gửi sang ToánPad và Cách sửa lỗi thao tác chạy, lời hướng dẫn theo phím 880 | Xong |
| 1.3 | Nhánh `cong-xuat-du-lieu` (1 commit) trong bản clone `/home/user/bitexedu/emulator580` | Không cần nữa: BITEX đã tự đưa cổng vào repo | Bỏ |

## 2. Chờ giáo viên đưa phương án

(Không còn việc.)

| # | Việc | Ghi chú |
|---|---|---|

## 3. Cần kiểm tra thực tế

| # | Việc | Ưu tiên |
|---|---|---|
| 3.3 | Phát đề cho lớp thật qua Phiếu học tập | Bỏ: Phiếu học tập tắt từ phiên bản 110 |
| 3.4 | Dùng thử trên iPad (Safari), bút cảm ứng — mới thử bằng Chrome | Trung bình |

## 4. Rủi ro kỹ thuật

| # | Việc | Ưu tiên |
|---|---|---|
| 4.1 | `build.ps1` chưa chạy thử lần nào từ phiên bản 10 (máy dựng không có PowerShell), dù build.py đã đổi nhiều | Cao nếu giáo viên tự dựng trên Windows |
| 4.2 | Đề Soạn đề chỉ lưu trên máy đang soạn (IndexedDB); đổi máy hoặc xóa dữ liệu trình duyệt là mất; “Mở đề gốc” chỉ chạy trên máy đã soạn | Cao |
| 4.3 | Đáp án nằm trong dữ liệu phiếu (`sheets`) | Bỏ: Phiếu học tập tắt từ phiên bản 110 |
| 4.4 | Chưa đo hiệu năng Soạn đề với đề lớn (50 câu, 20 hình, 200 công thức; đặc tả: Word < 5 giây, PDF < 10 giây) | Trung bình |
| 4.5 | Bản dự phòng khi tải lại trang của Soạn đề không chứa nổi đề rất nhiều ảnh (quá dung lượng localStorage) | Thấp |
| 4.6 | Tải Word kiểu MathType (phiên bản 130) mới đọc lại bằng công cụ độc lập và LibreOffice: cần mở trên Microsoft Word có cài MathType, nhấn đúp vài công thức | Cao |
| 4.7 | Gõ tiếng Việt trên trang đề (lỗi L01) mới giả lập bộ gõ trong Chromium: cần thử trên máy thật (macOS, iPad, điện thoại Android, bộ gõ Windows) | Cao |
| 4.8 | Soạn đề: dán từ Word chưa lấy được Equation và ảnh nằm trong đoạn; chưa kéo chuột chọn được nhiều đoạn (chỉ Ctrl+A hai lần); `\underbrace`, `\mathcal` chưa có dạng MathType | Trung bình |
| 4.6 | Số mục kiểm thử ghi trong `docs/LICH-SU-PHIEN-BAN.md` lệch thực tế vài chỗ (vd. `t_video.js` ghi 21, chạy ra 18, đều đạt) | Thấp |

## 5. Tính năng còn thiếu một phần

| # | Việc | Ưu tiên |
|---|---|---|
| 5.3 | PDF chữ thật: chép chữ trong công thức còn bị tách (“x 2”, “vớ i”); chữ thường chép đủ | Thấp |
| 5.4 | Tiếng Anh: **đã làm phiên bản 116** (module `dich_en`, `I18N.addP`, `tests/t_en_quet.js`); còn chữ vẽ trên canvas bàn thí nghiệm (quét DOM không thấy). Quét lại 29/12/2026: còn 142 câu tiếng Việt (Thí nghiệm ảo 127, phần lớn là nhãn nút Giảm, Tăng cho trình đọc màn hình; NoteMath và khung chung 9, STEM 5, ToánPad 1); Mô phỏng 0 | Thấp |
| 5.5 | ToánPad: `lim(e^x; x; -inf)` ra đúng 0 nhưng còn ghi “Giá trị ước lượng bằng phương pháp số” (`t_toanpad_loi` T11 hỏng, có từ trước phiên bản 141) | Thấp |

## 6. ToánPad – Hình không gian: mặt cong và khối theo thiết diện (giáo viên duyệt 18/11/2026, làm lần lượt, xuất bản sau mỗi bước để giáo viên xem)

Mục tiêu: vẽ được các hình tính thể tích của Toán 12 (khối tròn xoay, khối biết diện tích thiết diện S(x), cắt trụ / nón / cầu, giao hai trụ) như GeoGebra 3D. Giữ bộ vẽ SVG hiện có (không dùng WebGL).

| Bước | Việc | Tình trạng |
|---|---|---|
| 1 | Tô mặt cong có đổ bóng, nét khuất bằng bộ đệm độ sâu (`toanpad/src/05c_mat_cong.js`), áp dụng cho mặt z = f(x, y) | Xong (phiên bản 68) |
| 2 | Khối tròn xoay mở rộng: đồ thị y = f(x) trong không gian, quay quanh Ox / Oy / đường song song trục, miền giữa hai đường (có lỗ), góc quay < 360°, thể tích V = π∫f² | Xong (phiên bản 69) |
| 3 | Khối theo thiết diện: đáy là miền giữa hai đường hoặc hình tròn / elip; thiết diện vuông, tam giác đều, tam giác vuông cân, nửa tròn, chữ nhật cao k·a, viên phân parabol; thanh trượt thiết diện tại x, nhãn S(x), V = ∫S(x)dx (ẩn được “V = ?”); nhãn chữ trên hình; thanh trượt số | Xong (phiên bản 70) |
| 4 | Cắt trụ, nón, cầu bằng mặt phẳng (thiết diện elip, khối nêm); mẫu giao hai trụ; mặt tham số `BeMat` / `Surface`, đường cong `DuongCong` / `Curve` | Xong (phiên bản 71) |

## 7. Tách hai phân hệ Thí nghiệm ảo và Mô phỏng (kế hoạch bản 3, giáo viên duyệt 19/11/2026; mỗi giai đoạn một nhánh, xong thì gộp main và xuất bản để giáo viên xem)

| Giai đoạn | Việc | Tình trạng |
|---|---|---|
| 0–1 | Thêm phân hệ Mô phỏng (`mophonghientuong`), chuyển 66 mục chạy bằng bàn cũ, nhãn “Đang chuyển đổi”, bỏ Toán khỏi Thí nghiệm ảo, sửa nhãn lớp Toán, bí danh NoteMath, chuyển bài đã lưu, `PHS_FLAGS` | Xong (phiên bản 79), chờ giáo viên xem |
| 1.2 | Tách `BENCH` thành LabCore / LabView / LabShell | Xong (phiên bản 109, 30/11/2026) |
| 2 | Sửa lỗi nền tảng: Kết thúc và xem đáp án, bỏ chỗ lộ đáp án (`docs/lo-dap-an.md`), chuẩn độ NaOH bằng HCl, YCCĐ Boyle, thanh 3 bước, lượng và thứ tự hóa chất, móc an toàn | Xong (phiên bản 81), chờ giáo viên xem |
| 3 (đợt 1) | Lõi đo lường `MEAS`, sổ thí nghiệm `NOTEBOOK`; áp dụng cho mạch một chiều, chuẩn độ, pha dung dịch, khối lượng riêng (`docs/thi-nghiem/LOI-DO-LUONG.md`) | Xong (phiên bản 82), chờ giáo viên xem |
| 3 (đợt 2) | Lõi đo lường cho các bài Vật lí còn lại: cổng quang điện, rơi tự do, Hooke, nhiệt, chất khí, cân dòng điện, quang điện, khúc xạ, tĩnh học, chất lỏng, dao động kí, xoay chiều, thấu kính, tụ điện | Xong (phiên bản 83), chờ giáo viên xem; còn bàn Dụng cụ đo KHTN 6 (đề xuất) |
| 4 | Quy trình, an toàn, báo cáo; kịch bản Hóa 10.3; trình diễn; bàn Phòng thực hành, dụng cụ đo (`docs/thi-nghiem/QUY-TRINH-AN-TOAN-BAO-CAO.md`) | Xong (phiên bản 84), chờ giáo viên xem |
| 5 (đợt 1) | Bộ vẽ “Phòng thực hành”, dụng cụ đo dùng chung, ô Cận cảnh có thị sai, thông số kho dụng cụ (`docs/thi-nghiem/QUY-CHUAN-HINH-ANH.md`, `THONG-SO-THIET-BI.md`) | Xong (phiên bản 85), chờ giáo viên xem; thông số đã đối chiếu TT 38/39 ở phiên bản 86 |
| 5 (đợt 2) | Đối chiếu thông số với TT38/2021, TT39/2021 và sửa số trên thiết bị (ampe kế 1 A / 3 A, vôn kế 6 V / 12 V, nguồn 0 – 24 V, áp kế 250 kPa, cân 240 g, lực kế 0,1 N, buret 25 mL – 0,05 mL, ống đong 1 mL, bình chia độ 250 mL – 2 mL, nhiệt kế −20 – 110 °C, đồng hồ hai thang); vẽ lại bóng đèn, biến trở, công tắc, laser, khối bán trụ, thước đo góc, xi lanh; mặt bàn | Xong (phiên bản 86), chờ giáo viên xem; đã đối chiếu thêm TT 26/2023 và các lựa chọn của giáo viên ở phiên bản 87 (ampe kế 1 A hiện số 1 mA, xi lanh vạch 1 cm³, pipet 10 mL độ chia 0,1 mL) |
| 5 (đợt 3–4) | Thiết bị Hóa học (thủy tinh, bình cầu, đèn cồn, giá gỗ, lọ nhãn GHS, kẹp gỗ, phễu lọc có thao tác lọc, tủ hút có luật an toàn) và Sinh học (kính hiển vi, lam kính – lamen, máy đo huyết áp, bộ đo thoát hơi nước, ống nghiệm, cốc) | Xong (phiên bản 89), chờ giáo viên xem |
| 5 (còn lại) | Đồng hồ đo điện đa năng, cảm biến điện thế, cảm biến dòng điện: xong ở phiên bản 90. Bài mẫu đo E, r bằng cảm biến và đợt 5 STEM (33 thiết bị phần cứng): xong ở phiên bản 91. Sản phẩm tự thiết kế, máy gia công STEM (đối chiếu TT86): xong ở phiên bản 92; 8 hình còn lại: phiên bản 93. Giai đoạn 5 xong | Xong |
| 6 (đợt 1a) | Mô phỏng viết mới theo `docs/mo-phong/DAC-TA.md`: khung 9 vùng `MPS2`, 3 màn, 2 chế độ, lưu, chụp NoteMath, toàn màn hình; 4 mục đầu (ném xiên, con lắc đơn, cân bằng NO₂/N₂O₄, xác suất thực nghiệm) – tiến độ `docs/mo-phong/TIEN-DO.md` | Xong (phiên bản 94); phiên bản 95 bỏ khung Nhận định – Bằng chứng – Lập luận và nút Toàn màn hình theo quyết định của giáo viên; chờ giáo viên duyệt trước khi viết 62 mục còn lại |
| 6 (đợt 1b) | Viết lại 62 mục Mô phỏng còn lại (Toán 33, Vật lí 10, Hóa học 6, Sinh học 13), bỏ nhãn MP và “Đang chuyển đổi” – `docs/mo-phong/TIEN-DO.md` | Xong (phiên bản 96), chờ giáo viên xem |
| 6 (đợt 2) | 12 mô phỏng lõi viết mới theo chương trình (khí và áp suất, chuyển thể, sóng âm, năng lượng, định luật Ohm, tốc độ phản ứng, bảo toàn khối lượng, thẩm thấu, nguyên phân, giảm phân, quang hợp, tái bản DNA); kiểu thời gian theo giai đoạn có tên; sửa câu giải thích Bộ NST và 5 mục khác – `docs/mo-phong/TIEN-DO.md` | Xong (phiên bản 97); phiên bản 98 đối chiếu báo cáo *Phân hệ mô phỏng theo GDPT* (YCCĐ có số trang, sửa chất khí, Ohm, tốc độ phản ứng) – `docs/mo-phong/DOI-CHIEU-12-LOI.md`; 5 lõi còn thiếu đã viết ở đợt 3 (phiên bản 99) |
| 6 (đợt 3) | 5 lõi còn thiếu so với báo cáo: pin Galvani, điện phân, ăn mòn điện hóa, cảm ứng điện từ, tốc độ – khoảng cách phanh, tuần Trăng – nhật thực – thủy triều, trao đổi nước (85 mục); đường cong pH của chuẩn độ gắn nhãn Mở rộng | Xong (phiên bản 99) |
| 6 (đợt 4) | Phần còn thiếu của các lõi: dẫn nhiệt, đối lưu, bức xạ nhiệt – hiệu ứng nhà kính (KHTN 8), liên kết ion – cộng hóa trị (KHTN 7, Hóa 10), acid – base – thang pH – sự điện li (KHTN 8, Hóa 11), phiên mã – dịch mã – đột biến gene (KHTN 9, Sinh 12) – 91 mục; sửa lỗi vẽ đồ thị quang hợp, trao đổi nước | Xong (phiên bản 100), chờ giáo viên xem; 12 lõi của báo cáo đã đủ |
| 7 | Thí nghiệm STEM: lõi bàn thành module `labcore` (STEM chạy khi không có Thí nghiệm ảo), phân loại 52 bài (Sản phẩm / Đo đạc / Nguyên lí) có nút sang Thí nghiệm ảo, Mô phỏng, thanh 4 bước, bản vẽ kĩ thuật 7 sản phẩm | Xong (phiên bản 101), chờ giáo viên xem. Phiên bản 109: đã tách `BENCH` ba lớp, Mô phỏng thôi cần `labcore` (bài lưu kiểu cũ tự chuyển), đã sửa `t_bench.py`, `t_bench2.py`, `t_ui.py`, `t_ui3.py`. Còn: bản vẽ cho bánh răng, tấm pin, hộp giữ nhiệt cần thêm thông số (mô-đun, kích thước hộp) |
| 8–9 | Tích hợp cặp song sinh; kiểm định, hiệu năng, phát hành | Giáo viên quyết định không làm (30/11/2026) |

## 8. Phân hệ Cấu trúc phân tử (giáo viên duyệt 24/11/2026; 4 đợt, mỗi đợt một phiên bản; đặc tả `docs/phan-tu/DAC-TA.md`, tiến độ `docs/phan-tu/TIEN-DO.md`)

| # | Việc | Hiện trạng | Ưu tiên |
|---|---|---|---|
| 8.1 | Đợt 1 – khung phân hệ, thư viện 53 phân tử, chế độ Xem, PNG, tệp, NoteMath | Xong (phiên bản 102, nhánh `phan-tu-3d`), chờ giáo viên duyệt | Cao |
| 8.0 | Gộp chế độ Xem với VSEPR; vào Dựng thì khung trống, có nút Thêm từ danh sách | Xong (phiên bản 133) | — |
| 8.2 | Màu, tên phân hệ | Xong: màu như Phiếu học tập (#E64980), tên “Cấu trúc phân tử”, thêm thanh chủ đề, bỏ dòng trích dẫn chương trình (giáo viên yêu cầu 25/11/2026) | — |
| 8.3 | Đợt 2 – dựng, sửa phân tử | Xong (phiên bản 103, đã gộp và xuất bản 28/11/2026) | — |
| 8.4 | Đợt 3 – chế độ VSEPR, σ / π, cis/trans, nút mở từ Mô phỏng | Xong (phiên bản 106, giáo viên duyệt 30/11/2026); bài “dự đoán – dựng – kiểm tra” giáo viên bỏ 30/11/2026 | Trung bình |
| 8.5 | Đợt 4 – tinh thể NaCl, phức chất, tinh thể kim loại (mở rộng) | Xong, đã xuất bản (phiên bản 107, 30/11/2026); sau đó sửa công thức phức theo IUPAC 2005 và YCCĐ phức chất nguyên văn (phiên bản 108); còn chờ câu YCCĐ nguyên văn phần cis/trans của Chuyên đề 12.3 | Trung bình |
| 8.6 | Tính bán kinh nghiệm (Chuyên đề 10.3), tra tên PubChem, trình vẽ 2D / Lewis, đồng phân quang học | Ngoài phạm vi, chờ giáo viên quyết định | — |
| 8.7 | Sửa `tests/t_ui3.py` (bộ chọn Mô phỏng cũ, hỏng từ trước phiên bản 99) | Xong (phiên bản 109) | — |

## 9. Kết nối Mô phỏng, Thí nghiệm ảo với ToánPad và Giả lập máy tính (giáo viên duyệt 01/12/2026; kế hoạch `docs/lien-ket/KE-HOACH.md`, spec `docs/lien-ket/SPEC.md`)

- **Đã làm (phiên bản 111):** cờ `PHS_FLAGS` bật mặc định; nút Quay lại; Mô phỏng → ToánPad (14 mục Toán, 12 mục Lý / Hóa / Sinh có bảng ghi, mục Quang hợp chỉ ToánPad) và → Giả lập máy tính (nhiệm vụ thống kê / bảng giá trị); sổ Thí nghiệm ảo → cả hai; khung máy tính bên phải từ 1280 px; STEM chỉ gắn cờ `stem_toanpad`.
- **Khác spec:** mục xác suất `toan.xs.*` và biểu đồ hộp chưa có nút (số liệu là tần số theo lượt / hai lớp, chưa có dạng phù hợp để gửi); `toan.tk.ngoai-le` có cả hai nút.
- **Giáo viên duyệt 01/12/2026:** 19 câu hỏi ý nghĩa (`mophonghientuong/lien_ket.js` 18 câu, câu chung của sổ thí nghiệm) giữ nguyên.
- **Quyết định 01/12/2026:** không làm nút phóng to máy (spec O3) – nút Toàn trang ở đầu khung máy tính bên phải đã chuyển sang Giả lập máy tính toàn trang.
- **Đợt sau:** kết nối STEM (KE-HOACH.md mục B: pin trái cây, bộ thu nhận dữ liệu, hộp giấy, thước cặp), Sao chép bảng cho STEM, NoteMath mở lại hình `app:'stem'`.
- Nút cũ sang ToánPad trong `mophong/lab.js` (`#pTP`, `#jTP`) và bàn Toán (`#soTP`, `#fpTP`) theo cờ `mophong_toanpad` nhưng không còn hiện trên trang (8 mô phỏng hoàn chỉnh và bàn Toán đã chuyển sang khung Mô phỏng mới).

## 10. Sửa lỗi vẽ 3D (giáo viên chốt 07/12/2026: giữ ba bộ vẽ song song; spec `docs/ve-3d/SPEC.md`, giáo viên duyệt 07/12/2026)

- R1 (cao): hình chóp, lăng trụ tự dựng trong ToánPad – Hình không gian không có nét khuất (đã tái hiện). R2: chỗ chuyển nét liền → nét đứt lệch tới 1/28 đoạn. R3: vẽ lại 20–55 ms khi có mặt cong, vòng tự xoay chạy mãi. R4: thứ tự vẽ của Cấu trúc phân tử (điều tra trước). R5: nút ToánPad của “Lăng trụ, chóp”, “Trụ, nón, cầu” chỉ mở thẻ trống. R6: NaCl của Mô phỏng chưa có nút sang Cấu trúc phân tử.
- Giáo viên đồng ý cả 6 đề xuất (Q1–Q6). **R1, R2, R3, R5, R6 xong 07/12/2026** (đã xuất bản – phiên bản 117; số đo ở mục 10 của spec); quy ước ba bộ vẽ ghi ở `docs/giao-dien/HE-THONG-THIET-KE.md`; R4 điều tra xong, không vượt ngưỡng nên không sửa (`docs/ve-3d/R4-DIEU-TRA.md`). **Phiên bản 118 (08/12/2026, đã xuất bản)**: Q1 xong (khối tự dựng che cạnh khối có sẵn), sửa lỗi khối tròn có sẵn làm hình nội tiếp nét đứt hết; giáo viên quyết định **bỏ Q2** (spec mục 11).

## Đã xong hoặc đã quyết định không làm (13/11/2026)

- 1.2 (16/11/2026) BITEX đã gộp PR #2 vào `main` (`4060792`): Phương trình, Bất phương trình, Nhật ký phím, thông tin lỗi, tô sáng phím. Bản giả lập đồng bộ thẳng từ `main` (phiên bản 57).
- 2.1 (16/11/2026) Thay “Kiểm tra thao tác” bằng nút **Cách sửa lỗi thao tác** (giáo viên quyết định): đã làm, phiên bản 54.
- 1.4 (16/11/2026) Không gửi ma trận, vectơ, phân phối, Base-N sang ToánPad.

- 2.2 Không mở Thí nghiệm ảo ở khung bên phải NoteMath (khung chỉ có ToánPad, Máy tính).
- 2.3 Đã xóa hẳn artifact cũ “Phòng Học Số – không có máy tính” (`Kh2uYCvRN6VKBnVCA3gnyd`); chỉ còn một bản Phòng Học Số.
- 3.1 Tệp Word của Soạn đề: giáo viên đã mở bằng Microsoft Word, đạt.
- 3.2 PDF chữ thật: giáo viên đã kiểm tra, đạt.
- 3.5 Đề mẫu `plat/tests/fixtures/de-mau-2025.txt`: giáo viên đã kiểm tra, dùng tiếp.
- 3.6 Yêu cầu cần đạt của Thí nghiệm ảo, STEM: giáo viên đã đối chiếu, đạt.
- 5.1 NoteMath không cần nhập tệp Word.
- 5.2 NoteMath không cần quay bài giảng có tiếng.
- 5.5 Giao diện tiếng Anh và nút “Cài ngay”, “Gửi góp ý” của bản giả lập BITEX: bỏ qua.

## Tài liệu cho người dùng

- Hướng dẫn sử dụng theo giao diện mới viết xong 26/12/2026 (`docs/huong-dan/index.html`, PDF); đã cập nhật artifact cùng ngày. Bản cũ (16/11/2026, nay ở `docs/huong-dan/ban-cu/`): artifact riêng `https://claude.ai/artifact/Vnd4XBbkX1eQevnPQmYwxJ`, bản sao `docs/huong-dan/index.html` + `docs/huong-dan/img/`, bản PDF `docs/huong-dan/Huong-dan-Phong-Hoc-So.pdf` (18 trang, in từ trang bằng Playwright, phông Inter). Ảnh chụp bằng `plat/tools/chup_huong_dan.js` (cần bản MathJax, JSXGraph cục bộ; sửa đường dẫn đầu tệp). Thêm hoặc đổi tính năng lớn thì cập nhật hướng dẫn.
