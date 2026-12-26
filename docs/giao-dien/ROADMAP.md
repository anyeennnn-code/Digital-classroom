# Bảng việc: giao diện mới BITEX EduHub

Theo kế hoạch 7 đợt đã chốt ở [SPEC-GIAO-DIEN-MOI.md](SPEC-GIAO-DIEN-MOI.md). Số trong ngoặc là mục của SPEC.

<!-- TONG-HOP: phần này do plat/tools/roadmap.py ghi, không sửa tay -->

Cập nhật 15:09 ngày 26/12/2026. Đã xong **71 / 73 việc**.

- 🟨 **AI đang làm:** chưa có việc nào
- **Chờ An Yênnn:** không có
- **AI làm được tiếp ngay:** **7.7** Gỡ công tắc và mã giao diện cũ (9.3)
- 🟥 **Kẹt:** **5.7** Nút “Cài ngay”, “⋯” che chữ trên thân máy fx-580VN X

| Đợt | Nội dung | ⬜ Chưa làm | 🟨 Đang làm | 🟩 Xong | 🟦 Thiếu | 🟥 Kẹt | Tiến độ |
|---|---|--:|--:|--:|--:|--:|---|
| 0 | Chốt thiết kế | 0 | 0 | 6 | 0 | 0 | 🟩🟩🟩🟩🟩🟩 |
| 1 | Nền tảng, khung trang, Trang chủ | 0 | 0 | 12 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩 |
| 2 | Thí nghiệm ảo | 0 | 0 | 14 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩 |
| 3 | Thí nghiệm STEM | 0 | 0 | 9 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩🟩 |
| 4 | Mô phỏng, Cấu trúc phân tử | 0 | 0 | 8 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩 |
| 5 | ToánPad, Giả lập máy tính | 0 | 0 | 8 | 0 | 1 | 🟩🟩🟩🟩🟩🟩🟩🟩🟥 |
| 6 | NoteMath, Soạn đề, Video | 0 | 0 | 7 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩 |
| 7 | Rà soát, phát hành | 1 | 0 | 7 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩⬜ |

<!-- HET-TONG-HOP -->

## Kí hiệu

| Ô | Nghĩa |
|---|---|
| ⬜ | **Chưa làm** |
| 🟨 | **Đang làm**: AI đang làm việc này. Mỗi lúc chỉ một việc, nhiều nhất hai |
| 🟩 | **Xong**: đã đạt cột “Xong khi” và đã lưu lên repo |
| 🟦 | **Thiếu**: việc phát hiện thêm hoặc bản chốt chưa có, phải bổ sung |
| 🟥 | **Kẹt**: không làm tiếp được, cột Ghi chú nói vì sao và cần ai |

## Đợt 0. Chốt thiết kế

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 0.1 | Chốt giao diện Thí nghiệm ảo | An Yênnn duyệt | An Yênnn | | 24/12/2026 |
| 🟩 | 0.2 | Duyệt nội dung 163 thiết bị | Nhận bảng Excel đã duyệt | An Yênnn | | 25/12/2026 |
| 🟩 | 0.3 | Vẽ lại hình 131 bài Thí nghiệm ảo, 52 bài STEM, 91 mô phỏng, 62 phân tử và tinh thể | An Yênnn duyệt trên bản xem trước | AI | 0.1 | 25/12/2026 |
| 🟩 | 0.4 | Chốt giao diện Trang chủ và 9 phân hệ | An Yênnn duyệt trên bản xem trước | An Yênnn | 0.1 | 25/12/2026 |
| 🟩 | 0.5 | Trả lời câu hỏi về STEM, chỉ số, M1 – M14 | Ghi đủ vào SPEC | An Yênnn | | 25/12/2026 |
| 🟩 | 0.6 | Viết SPEC, lưu mã và ảnh bản chốt | Dựng lại được bản đã duyệt | AI | 0.4, 0.5 | Đã có trên nhánh main |

## Đợt 1. Nền tảng, khung trang, Trang chủ

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 1.1 | Cho phép bắt đầu đợt 1 | An Yênnn đồng ý | An Yênnn | 0.6 | 25/12/2026 |
| 🟩 | 1.2 | Công tắc giao diện mới, mặc định tắt (9.3) | Tắt công tắc thì ảnh chụp giống hệt giao diện cũ | AI | 1.1 | 25/12/2026. Mọi phân hệ khi tắt công tắc: 0 khác biệt về kiểu và vị trí; hai lần chụp cùng một bản cũ cũng lệch vài điểm ảnh ở Mô phỏng |
| 🟩 | 1.3 | Bộ màu, chữ, nền dùng chung cho trang chính và ToánPad (3.1 – 3.3, 9.2) | Một nguồn màu; tương phản chữ từ 4,5 : 1 ở sáng và tối | AI | 1.2 | 25/12/2026. Một tệp màu `token.css`; đo tương phản đạt ở sáng và tối |
| 🟩 | 1.4 | 18 thành phần dùng chung TP1 – TP18 (4) | `t_giaodien.js` đạt: đủ trạng thái, dùng được bằng bàn phím | AI | 1.3 | 25/12/2026. `t_giaodien.js` 74/74 |
| 🟩 | 1.5 | Thanh phân hệ, nút Trang chủ, logo, menu điện thoại (5) | Không cuộn ngang ở 390 – 1920 px | AI | 1.4 | 25/12/2026. 9 phân hệ ở 390, 820, 1000, 1366, 1920 px |
| 🟩 | 1.6 | Hộp Cài đặt, hộp Góp ý (5) | Kiểm thử Góp ý cũ vẫn đạt | AI | 1.4 | 25/12/2026. `t_gopy.mjs`, `t_gopy.js` đạt khi tắt công tắc |
| 🟩 | 1.7 | Hướng dẫn lần đầu trỏ đúng phần tử mới (5) | Mỗi bước chỉ đúng chỗ ở phân hệ đã đổi | AI | 1.5 | 25/12/2026. 9 phân hệ, 4 – 6 bước. Bổ sung tiếp khi xong từng phân hệ |
| 🟩 | 1.8 | Trang chủ: bố cục, thẻ lật, hai bộ hình sáng và tối (5b) | `t_trangchu.js` đạt đủ mục 5b.7 | AI | 1.5 | 25/12/2026. `t_trangchu.js` 70/70, thử 320 – 2560 px |
| 🟩 | 1.9 | Bản tiếng Anh cho Trang chủ và chữ mô tả hình | Không còn chữ tiếng Việt ngoài chữ trong hình | AI | 1.8 | 25/12/2026. Đã dịch, `t_trangchu.js` kiểm tra ở 1366 và 390 px |
| 🟩 | 1.10 | Sửa `build.ps1` cho khớp `build.py` (9.2) | Hai công cụ dựng ra cùng kết quả | AI | 1.3 | 25/12/2026. Đã chạy PowerShell 7.4: `toanpad.html` giống từng byte, `index.html` chỉ khác khoảng trắng trong một danh sách |
| 🟩 | 1.11 | Chạy toàn bộ kiểm thử, gửi bản xem trước | Không có lỗi mới so với trước | AI | 1.6, 1.7, 1.8, 1.9, 1.10 | 25/12/2026. 80 lượt kiểm thử cũ, không có lỗi mới; `t_tour.js`, `t_notemath_gd6.js`, `t_soande_c.js` có mục hỏng từ trước, `t_toanpad_3d.js`, `t_toanpad_oxyz.js` lúc đạt lúc không trên cả bản cũ. [Bản xem trước](https://claude.ai/artifact/2ufkydp529HmLRoMmELSYH) |
| 🟩 | 1.12 | Duyệt đợt 1 | An Yênnn đồng ý | An Yênnn | 1.11 | 25/12/2026. Mặt sau thẻ giữ màu xanh, không đổi sang cam |

## Đợt 2. Thí nghiệm ảo

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 2.1 | Danh mục 131 bài: bộ lọc, thẻ có hình (6.1, 9.4) | Đủ 131 thẻ có ảnh và yêu cầu cần đạt; mở dưới 1 giây | AI | 1.12 | 26/12/2026. 131 thẻ đủ ảnh và yêu cầu cần đạt, mở trong 0,24 giây; `t_danhmuc.js` đạt. Ảnh chụp bằng `tools/gen_the_bai.js` |
| 🟩 | 2.2 | Bài dựng sẵn, Tự lắp, khóa lắp ráp, bỏ nút Xóa bàn (6.1, 6.2) | `t_khoa.js`, `t_tulap.js` đạt | AI | 2.1 | 26/12/2026. `t_khoa.js` 36/36, `t_tulap.js` 22/22 |
| 🟩 | 2.3 | Kho Thiết bị, Hóa chất; thẻ 3D lật mặt sau (TP13) | 163 thẻ không tràn chữ | AI | 2.2 | 26/12/2026. 160 thiết bị, 87 hóa chất, hai mặt không tràn chữ. 4 mô hình nguyên tử, phân tử không có trong kho vì chủ đề này đã chuyển hẳn sang Mô phỏng. Bản dịch tiếng Anh của câu Mục đích làm cùng 2.6 |
| 🟩 | 2.4 | Hình vẽ mới Hóa học, Vật lí, Sinh học (3.4) | 131 bài mở, chạy không lỗi; 25 thiết bị dưới 16 ms một khung | AI | 1.12 | 26/12/2026. `t_thinghiem_moi.js` 15/15: 131 bài mở, chạy không lỗi; 25 thiết bị 6 – 15 ms một khung; kiểm thử cũ của ba môn không có lỗi mới khi tắt công tắc |
| 🟩 | 2.5 | Vẽ nốt dụng cụ trong kho chưa thuộc bài nào: la bàn, điện tích, ống dây, cầu chì… (3.4) | Kho không còn lẫn hai kiểu vẽ | AI | 2.4 | 26/12/2026. Vẽ lại 16 dụng cụ: cầu chì, máy rung và dây, chậu giao thoa, bộ Young, quả cầu tích điện, đầu dò, tụ phẳng, súng điện tử, dây dẫn, ống dây, la bàn, vùng từ trường, kính hiển vi Brown, bảng phân rã, tủ hút, bể thủy sinh. Sơ đồ phả hệ, tháp sinh thái, bộ nhiễm sắc thể giữ dạng sơ đồ |
| 🟩 | 2.6 | Nội dung thiết bị đã duyệt: tên, mô tả, thông số, thuật ngữ (6.5) | `t_thietbi.js` khớp bảng đã duyệt | AI | 2.3 | 26/12/2026. `t_thietbi.js` 12/12: mục đích đúng nguyên văn, mọi con số thông số đã duyệt có trên thẻ, đủ tiếng Anh. Thuật ngữ đổi cả ở STEM, Mô phỏng |
| 🟩 | 2.7 | Vật lí: M1 lực kế, M2 dây đun, M3 lò xo, M4 tần số, M5 câu mô tả, M6 lăng kính, M7 laser | Kiểm thử số liệu môn Vật lí đạt; bài đã lưu mở được | AI | 2.4 | 26/12/2026. `t_solieu.js` mục ly, luu: giới hạn mới, bài đã lưu vượt giới hạn tự đưa về giới hạn. Chi tiết `docs/thi-nghiem/SO-LIEU-M1-M14.md` |
| 🟩 | 2.8 | Hóa học: M8 điện cực than chì, M12 pha dung dịch 100 mL | Kiểm thử số liệu môn Hóa học đạt | AI | 2.4 | 26/12/2026. Zn – than chì 1,53 V; 100 mL saccharose 0,2 M cần 6,84 g |
| 🟩 | 2.9 | Sinh học: M9 thử lipid, M10 NaHCO₃ và NaCl 0,65 %, M11 kính hiển vi | Kiểm thử số liệu môn Sinh học đạt | AI | 2.4 | 26/12/2026. Thử lipid bằng ethanol; bài enzyme có cột pH; thị kính 16×; vi khuẩn xem ở 100× có dầu soi |
| 🟩 | 2.10 | Sinh học: M13 tiêu bản châu chấu đực, M14 pH, CO₂, nhịp thở | Có hình, mô hình tính và kiểm thử | AI | 2.9 | 26/12/2026. Tiêu bản tinh hoàn châu chấu đực có hình 8 kì; bể thủy sinh có CO₂, pH; máy đo huyết áp có đếm nhịp thở |
| 🟩 | 2.11 | Duyệt số liệu M8, M10, M13, M14 | An Yênnn đồng ý | An Yênnn | 2.8, 2.10 | 26/12/2026. An Yênnn đồng ý toàn bộ số liệu |
| 🟩 | 2.12 | Hộp Kịch bản; sửa lỗi hiển thị cũ ở mục 6.4 | Hết các lỗi đã liệt kê | AI | 2.3 | 26/12/2026. Hộp Kịch bản: mọi ô cao 44 px, phím Tab không ra khỏi hộp, đủ tiếng Anh. Màn số không còn cắt chữ số, dùng dấu phẩy; số trong sổ thẳng cột; đầu khung máy tính màu xanh chung |
| 🟩 | 2.13 | Chạy toàn bộ kiểm thử, gửi bản xem trước | Đủ tính năng ở mục 6.3, không có lỗi mới | AI | 2.5, 2.6, 2.7, 2.11, 2.12 | 26/12/2026. Toàn bộ kiểm thử không có lỗi mới; tính năng ở mục 6.3 thử thêm khi bật giao diện mới (`MOI=1` cho `t_gd4.js`, `t_thinghiem_yc.js`). Sửa thêm: tên mẫu máy ở khung máy tính bên phải, thẻ Quy trình khi mở kịch bản, nhãn Δl của giá treo lò xo |
| 🟩 | 2.14 | Duyệt đợt 2 | An Yênnn đồng ý | An Yênnn | 2.13 | 26/12/2026. An Yênnn duyệt |

## Đợt 3. Thí nghiệm STEM

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 3.1 | Xưởng thiết kế: danh mục 52 đề tài, bộ lọc (7.1) | Đủ 52 thẻ có ảnh | AI | 2.14 | 26/12/2026. 52 thẻ đủ ảnh, mục tiêu, tag môn; bộ lọc Cấp, Nhóm hoạt động, Loại bài. `t_stem_moi.js` đạt |
| 🟩 | 3.2 | Trong bài: thêm thiết bị ngay, bỏ nút Xóa bàn, thanh 4 bước (7.2, 7.3) | Mở lại từ danh mục thì về đúng bài gốc | AI | 3.1 | 26/12/2026. Sửa rồi mở lại cả 52 bài đều ra đúng bài gốc. `t_stem_moi.js` đạt |
| 🟩 | 3.3 | Hình vẽ mới 52 bài (3.4) | 52 bài mở, chạy không lỗi; Đạt / Chưa đạt không đổi | AI | 2.14 | 26/12/2026. 52 bài chạy không lỗi, số liệu và Đạt / Chưa đạt như bản cũ (hai bài AI có phần ngẫu nhiên nên không so) |
| 🟩 | 3.4 | Thiết kế chi tiết Danh mục thiết bị TT86 và Dự án mẫu (7.1) | Hai mục dùng thẻ, bộ lọc mới | AI | 3.1 | 26/12/2026. TT86 dạng thẻ giữ nguyên văn (THCS 20, THPT 25); ba dự án mẫu dạng thẻ có hình |
| 🟩 | 3.5 | Soạn 66 câu Mục đích của thiết bị STEM (7.5) | Đủ 66 câu, có căn cứ Thông tư 86 | AI | 2.14 | 26/12/2026. 66 câu, mỗi câu kèm căn cứ Thông tư 86: `docs/thi-nghiem/DUYET-MUC-DICH-STEM.md` |
| 🟩 | 3.6 | Duyệt 66 câu Mục đích | An Yênnn đồng ý | An Yênnn | 3.5 | 26/12/2026. An Yênnn duyệt: 38 Đạt, 28 Sửa; đã chép nguyên văn |
| 🟩 | 3.7 | Chạy kiểm thử, gửi bản xem trước | Chuyển qua lại Thí nghiệm ảo và STEM không lỗi | AI | 3.2, 3.3, 3.4 | 26/12/2026. `t_stem_moi.js` 97 / 97, trong đó có qua lại Thí nghiệm ảo và STEM ba lượt; đã cập nhật bản xem trước. Không chờ 3.6: sửa câu Mục đích không ảnh hưởng kiểm thử |
| 🟩 | 3.8 | Duyệt đợt 3 | An Yênnn đồng ý | An Yênnn | 3.6, 3.7 | 26/12/2026. An Yênnn duyệt |
| 🟩 | 3.9 | Thang thời gian cho dao động kí hai kênh; sửa mục 9 Phụ lục 2 theo bản gốc Thông tư 86 | Chu kì đọc trên màn đúng 1/f | AI | 3.6 | 26/12/2026. An Yênnn yêu cầu. 12 thang từ 5 µs đến 20 ms mỗi ô; 10 tần số sai dưới 1 % |

## Đợt 4. Mô phỏng, Cấu trúc phân tử

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 4.1 | Danh mục 91 mô phỏng (8.3) | Đủ 91 thẻ có ảnh | AI | 2.14 | 26/12/2026. 91 thẻ (Vật lí 23, Hóa học 14, Sinh học 20, Toán 34) đủ ảnh, lọc môn – lớp – chủ đề |
| 🟩 | 4.2 | Bố cục trong mục, hình vẽ mới (8.3, 3.4) | 91 mục chạy không lỗi; nút Chạy luôn thấy | AI | 4.1 | 26/12/2026. 91 mục chạy ở 1280 × 720, 1366 × 768, 1920 × 1080, luôn thấy nút Chạy |
| 🟩 | 4.3 | Sửa lỗi Sự chuyển thể và êlectron trong từ trường (8.3) | Mỗi lỗi có một mục kiểm thử | AI | 2.14 | 26/12/2026. Sửa cả hình cũ và hình mới, có kiểm thử. Trang chính thức chưa cập nhật |
| 🟩 | 4.4 | Dịch “Wđ”, “mg/phút” khi dùng tiếng Anh | Hết chữ sót | AI | 4.2 | 26/12/2026. Wk, Wp, mg/min; đơn vị dịch theo ngôn ngữ |
| 🟩 | 4.5 | Cấu trúc phân tử: bố cục, hình phân tử, tinh thể (8.4) | Kiểm thử phân tử đạt; dưới 16 ms một khung | AI | 2.14 | 26/12/2026. Kiểm thử 113/113 ở cả hai giao diện; khung hình khi xoay dưới 16 ms |
| 🟩 | 4.6 | Viết đúng CO₂, BF₃, sp² trong yêu cầu cần đạt (8.4) | Không còn chỉ số viết ngang | AI | 4.5 | 26/12/2026 |
| 🟩 | 4.7 | Chạy kiểm thử, gửi bản xem trước | Không có lỗi mới | AI | 4.2, 4.3, 4.4, 4.6 | 26/12/2026. Kiểm thử hai phân hệ đạt; một mục của Hướng dẫn (tải lại trang) chập chờn từ trước |
| 🟩 | 4.8 | Duyệt đợt 4 | An Yênnn đồng ý | An Yênnn | 4.7 | 26/12/2026, An Yênnn duyệt |

## Đợt 5. ToánPad, Giả lập máy tính

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 5.1 | ToánPad: đầu trang 8 thẻ, thanh công cụ một hàng (8.5) | Đủ nút như cũ; dùng được ở khung hẹp | AI | 1.12 | 26/12/2026. Đủ 163 nút, ô nhập của bản cũ; 390 – 1920 px không cuộn ngang; màn hẹp nút nhóm chỉ còn biểu tượng, nút Hiển thị và Gửi sang NoteMath luôn thấy |
| 🟩 | 5.2 | Số thập phân gõ `2,5`, ngăn bằng `;` (8.5) | 187 lệnh ví dụ cho kết quả như trước | AI | 5.1 | 26/12/2026. 187 lệnh ví dụ gõ kiểu cũ và kiểu mới cho cùng kết quả (3 lệnh ngẫu nhiên không so được). Dấu phẩy trong ngoặc hiểu được hai cách thì giữ nghĩa cũ và nhắc dùng `;` |
| 🟩 | 5.3 | Tên điểm tránh đè, Khối tô bóng, Hình khai triển trong Hiển thị (8.5) | Nét liền, nét đứt không đổi; ghi lại 78 hình mẫu sau khi xem từng hình | AI | 5.1 | 26/12/2026. 60 hình của 15 khối có nét liền, nét đứt trùng bản cũ (lệch dưới 0,2 px sau khi quy về cùng cỡ); 18 hình mặt cong đã xem, chỉ đổi cỡ. Bộ mẫu mới ở `tests/fixtures/ve3d-svg-moi`, bộ cũ giữ nguyên |
| 🟩 | 5.4 | Tài chính: kết quả sang cột phải; tải phông STIX Two Math (8.5) | Kiểm thử ToánPad đạt | AI | 5.1 | 26/12/2026. Tám bộ kiểm thử ToánPad đạt khi bật và khi tắt công tắc |
| 🟩 | 5.5 | Giả lập máy tính: cột phải, Cách dùng nhanh, giữ đủ hai mẫu máy (8.7) | Kiểm thử máy tính đạt với cả hai mẫu | AI | 1.12 | 26/12/2026. Kiểm thử máy tính đạt với fx-580VN X và fx-880BTG PLUS |
| 🟩 | 5.6 | Khung máy tính bên phải và khung ToánPad, Máy tính cạnh NoteMath (5, 8.1) | Các bước chuyển số liệu giữa phân hệ vẫn chạy | AI | 5.1, 5.5 | 26/12/2026. Chuyển số liệu Mô phỏng, Thí nghiệm ảo, máy tính, ToánPad, NoteMath, Soạn đề đều đạt |
| 🟥 | 5.7 | Nút “Cài ngay”, “⋯” che chữ trên thân máy fx-580VN X | BITEX sửa, đồng bộ lại bản giả lập | BITEX | | Nút thuộc mã của BITEX, không sửa ở đây được. Không chặn các việc khác |
| 🟩 | 5.8 | Chạy kiểm thử, gửi bản xem trước | Không có lỗi mới | AI | 5.2, 5.3, 5.4, 5.6 | 26/12/2026. Không có lỗi mới; mục tải lại trang của Hướng dẫn vẫn chập chờn từ trước (chạy lại thì đạt) |
| 🟩 | 5.9 | Duyệt đợt 5 | An Yênnn đồng ý | An Yênnn | 5.8 | 26/12/2026, An Yênnn duyệt |

## Đợt 6. NoteMath, Soạn đề, Video

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 6.1 | NoteMath: bốn thẻ công cụ, nút có tên, đầu trang điện thoại (8.1) | Mọi công cụ cũ đều có ở một thẻ | AI | 5.9 | 26/12/2026. 4 thẻ có đủ mọi nút cũ; thẻ Viết vừa một hàng ở 1366 px; điện thoại đầu trang một hàng, 4 nút trong ⋯ |
| 🟩 | 6.2 | NoteMath: hình công cụ khi viết, bút đã lưu, chữ viết tay, mẫu sổ (8.1) | Sổ cũ mở lại không đổi chữ, nét | AI | 6.1 | 26/12/2026. Sổ mẫu 7 trang mở ở hai giao diện giống từng điểm ảnh, cả PNG và PDF |
| 🟩 | 6.3 | Lưu phông viết tay cùng trang (8.1) | Không có mạng, chữ trong sổ vẫn đúng dáng | AI | 6.2 | 26/12/2026. 11 tệp phông, 552 KB, kèm giấy phép; đã thử khi chặn mạng |
| 🟩 | 6.4 | Soạn đề: một hàng công cụ, cột Cấu trúc đề (8.2) | Tệp PDF, Word xuất ra không đổi | AI | 5.9 | 26/12/2026. PDF và Word giống từng byte bản trước đợt 1; trang đề không đổi cả ở giao diện tối |
| 🟩 | 6.5 | Video: thẻ bài giảng, khung lớn (8.6) | Cảnh đầu hiện sẵn; kiểm thử Video đạt | AI | 1.12 | 26/12/2026. Hình thẻ vẽ thẳng từ bài giảng; thêm, sửa video trong hộp thoại; kiểm thử Video đạt ở cả hai giao diện |
| 🟩 | 6.6 | Chạy kiểm thử, gửi bản xem trước | `t_xuat_khongdoi.js` đạt | AI | 6.2, 6.3, 6.4, 6.5 | 26/12/2026. `t_xuat_khongdoi.js` 36/36; NoteMath 46/46, Soạn đề 38/38, Video 31/31; bộ kiểm thử cũ đạt ở cả hai giao diện. Mục mở Word bằng LibreOffice chưa chạy được vì máy thiếu gói công thức |
| 🟩 | 6.7 | Duyệt đợt 6 | An Yênnn đồng ý | An Yênnn | 6.6 | 26/12/2026. An Yênnn duyệt |

## Đợt 7. Rà soát, phát hành

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 7.1 | Rà tiếng Anh, giao diện tối, điện thoại, bàn phím, tốc độ (11.1) | Đạt đủ 9 điều kiện nghiệm thu | AI | 3.8, 4.8, 5.9, 6.7 | 26/12/2026. Đủ 9 điều kiện trên Chromium (kết quả từng điều kiện ở SPEC 11.3). Khi giảm tốc CPU 4 lần, 19 mô phỏng và 2 bài thí nghiệm vẽ chậm hơn 33 ms một khung; kính tự đổi sang nền đặc khi máy cuộn chậm |
| 🟩 | 7.2 | Thử trên iPad, bảng tương tác, máy chiếu, máy yếu (11.5) | An Yênnn báo dùng được | An Yênnn | 6.7 | 26/12/2026. An Yênnn đã thử, báo dùng được |
| 🟩 | 7.3 | Chụp lại hình Trang chủ nếu phân hệ có đổi (5b.5) | Hình thẻ giống phân hệ thật | AI | 7.1 | 26/12/2026. So từng hình với phân hệ: chỉ hình sổ thí nghiệm (bước 1) khác, đã chụp lại cả bộ sáng và tối |
| 🟩 | 7.4 | Cập nhật tài liệu thiết kế và ảnh Hướng dẫn sử dụng | Ảnh đúng giao diện mới | AI | 7.1 | 26/12/2026. Hướng dẫn sử dụng viết lại, 17 ảnh mới, có bản PDF; tài liệu thiết kế viết lại. Trang Hướng dẫn trên mạng đổi cùng lúc phát hành (7.6) |
| 🟩 | 7.5 | Cho phép bật giao diện mới | An Yênnn đồng ý | An Yênnn | 7.2, 7.3, 7.4 | 26/12/2026. An Yênnn cho phát hành |
| 🟩 | 7.6 | Bật giao diện mới, phát hành một lần | Trang chính thức chạy, dữ liệu cũ mở được | AI | 7.5 | 26/12/2026. Phiên bản 128 chạy trên trang chính thức, mọi tệp khớp bản dựng; `t_dulieu.js` 24/24; Vercel dựng lại từ `main` thành công; trang Hướng dẫn đã cập nhật |
| ⬜ | 7.7 | Gỡ công tắc và mã giao diện cũ (9.3) | Sau 2 lần phát hành ổn định | AI | 7.6 | |
| 🟩 | 7.8 | Đổi các mục kiểm thử cũ chỉ đúng với giao diện cũ; đổi phông, màu dải “Bản web thử nghiệm” và trang quyền riêng tư | Mọi kiểm thử đạt khi công tắc bật | AI | 1.12 | 26/12/2026. Các bộ kiểm thử cũ đạt khi bật và khi tắt giao diện mới; dải thông báo và trang quyền riêng tư đổi theo công tắc |

## Quy tắc cập nhật (cho AI)

1. Trước khi làm: đổi ô thành 🟨 rồi lưu lên repo, để An Yênnn thấy AI đang làm gì.
2. Làm xong: chỉ đổi thành 🟩 khi đã đạt đúng cột “Xong khi”; ghi ngày và kết quả kiểm thử vào Ghi chú.
3. Phát hiện việc chưa có trong bảng: thêm dòng 🟦 vào đúng đợt, ghi vì sao cần. Bắt đầu làm thì đổi thành 🟨, xong thì 🟩.
4. Không làm tiếp được: đổi thành 🟥, ghi vì sao và cần ai. Báo An Yênnn ngay.
5. Việc của An Yênnn chỉ đổi thành 🟩 khi An Yênnn đã trả lời.
6. Sửa bảng xong thì chạy `python3 plat/tools/roadmap.py`: công cụ tính lại phần tổng hợp, báo lỗi ghi sai và tạo `roadmap.html`. Sau đó cập nhật trang xem của An Yênnn bằng tệp này: https://claude.ai/artifact/6fZihojqyRWFRAJwfk7sup
