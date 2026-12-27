# Mô phỏng viết mới (giai đoạn 6) – tiến độ

Đặc tả: `docs/mo-phong/DAC-TA.md` (giáo viên gửi ngày 23/11/2026). Mỗi mục viết mới chạy trên khung chung `MPS2`
(`plat/modules/mophonghientuong/shell.js`), không dùng bàn thí nghiệm cũ, không dùng db, không có chức năng giáo viên,
không có nút ToánPad / Giả lập máy tính khi `PHS_FLAGS` tắt.

## Khung chung (`window.MPS2`)

- Phiên bản 95 (giáo viên quyết định): bỏ vùng 8 Nhận định – Bằng chứng – Lập luận và nút Toàn màn hình; còn 8 vùng.
- Các vùng: 1 câu hỏi hiện tượng + yêu cầu cần đạt; 2 sân khấu vĩ mô | biểu diễn thứ hai (vi mô, phân tích, năng lượng, bảng tần số…);
  3 thanh thời gian (Chạy / Dừng, Bước, Đặt lại, ×¼ ×1 ×2, tem “Chậm / Nhanh n lần so với thực tế”); 4 bảng điều khiển (min · mặc định · max,
  khóa ở chế độ Dự đoán trước tới khi chọn dự đoán); 5 số đo, đồ thị, bảng các lần ghi, quét tham số, Sao chép bảng (cột cách bằng tab),
  “Số liệu từ mô hình, không có sai số đo.”; 6 thẻ mô hình; 7 giải thích + quan niệm sai thường gặp; 9 “Mô hình này bỏ qua…” (Toán: “Giả thiết của bài”).
- 3 màn: Quan sát (ẩn thẻ mô hình) → Giải thích (bật biểu diễn thứ hai, kí hiệu) → Vận dụng (tình huống thực tế, bảng số liệu, câu hỏi).
- 2 chế độ: Khám phá tự do / Dự đoán trước (chọn dự đoán → ghi đủ số trạng thái → Kiểm tra dự đoán).
- 4 cấp biểu diễn bật / tắt riêng: Hiện tượng (vĩ mô), biểu diễn thứ hai, Kí hiệu, Đồ thị.
- 3 kiểu thời gian: liên tục (`cont`), theo lượt (`gen`); kiểu theo giai đoạn (`stage`) dùng cho các mục sau.
- Lưu cấu hình vào “Mô phỏng đã lưu” (`phs.mophong.saved`, bản `v2:1` kèm tham số, bản ghi; tối đa 40), nhớ bài đang mở (`phs.mophong.last`).
- Chụp vào NoteMath: ảnh các sân khấu đang hiện + chú thích (số đo, các lần ghi), nguồn `{app:'mophong', id, cfg}`; “Mở lại ở Mô phỏng” mở đúng bài, đúng tham số.
- 400 px: các vùng xếp 1-2-3-4-7-5-6-9.
- Màu phân hệ giữ tím hoa cà #AE3EC9 (giáo viên chọn ở phiên bản 80).
- Đăng kí một mô phỏng: `MPS2.reg({id, time, q, yc, levels, params, model:{init, step, derived, done, sweepDone}, qty, show, rec, sweep, views:{macro, second, secondName}, graph, card, explain, poe, apply, limits, keepState})`.
  Mục có `id` trùng `MP_CAT` thì danh mục tự bỏ nhãn “Đang chuyển đổi” và mở bằng khung mới.

## Đợt 1a (phiên bản 94): khung chung + 4 mục

| Mục | Kiểu thời gian | Biểu diễn thứ hai | Ca vàng (`tests/t_gd6.js`) |
|---|---|---|---|
| Chuyển động ném xiên (`ly.co.nem-xien`) | liên tục, nghiệm giải tích | Phân tích chuyển động (hình chiếu ngang, đứng) | 7 |
| Con lắc đơn (`ly.song.con-lac-don`) | liên tục, RK4, chu kì đúng mọi biên độ (tích phân elip) | Năng lượng | 6 + chạy RK4 |
| Cân bằng 2NO₂ ⇌ N₂O₄ (`hoa.ts.can-bang-no2`) | liên tục, động học, Kc theo van ’t Hoff | Mức hạt (vi mô) | 5 |
| Xác suất thực nghiệm (`toan.xs.xac-suat-thuc-nghiem`) | theo lượt, hạt giống cố định | Bảng tần số | 7 xác suất + luật số lớn |

Còn lại: 62 mục vẫn chạy bằng bàn cũ (nhãn “Đang chuyển đổi”), viết lại sau khi giáo viên duyệt khung và 4 mục đầu.

## Đợt 1b (phiên bản 96): 62 mục còn lại – xong cả 66 mục

Giáo viên yêu cầu viết lại mọi mục còn lại và bỏ nhãn MP (mục đã nằm trong phân hệ Mô phỏng). Không còn mục nào chạy bằng bàn cũ;
chế độ `'mp'` của `BENCH` chỉ còn dùng để mở bài đã lưu kiểu cũ (lưu từ bàn trước phiên bản 96).

Khung chung bổ sung: tự lấy yêu cầu cần đạt, nhãn lớp từ danh mục có sẵn (`toan/yc.js`, `ly/yc.js`…, `mophong/yc.js`) khi mục không ghi `yc`, `levels`;
mục tĩnh (`time:'none'`, mặc định) ẩn thanh thời gian; tham số nhập chữ (`text:true`, dùng cho số liệu tự nhập); đơn vị thời gian của mô hình
(`tunit`: giờ, ngày, năm – tem “1 giây ứng với n giờ”); chip biểu diễn thứ hai, kí hiệu, đồ thị chỉ hiện khi mục có. Bộ công cụ vẽ `window.MPK` (`kit.js`).

| Tệp | Mục |
|---|---|
| `sims_toan.js` | 33 mục Toán: 5 xác suất (khung chung phép thử lặp `EXP`), 5 thống kê, 8 hình học – đo lường, 7 hàm số – giải tích, 8 tài chính – tối ưu – đồ thị (cả ước lượng π) |
| `sims_ly.js` | 10 mục Vật lí: sóng dừng, Young, giao thoa sóng nước, đường sức điện, êlectron trong tụ, trong từ trường, từ phổ, từ trường dòng thẳng, Brown, phân rã |
| `sims_hoa.js` | 6 mục Hóa học: cấu hình electron, VSEPR, tinh thể NaCl, xu hướng bảng tuần hoàn, chuẩn độ axit – bazơ, cân bằng phương trình |
| `sims_sinh.js` | 13 mục Sinh học: sinh trưởng vi khuẩn, bộ NST, Morgan, liên kết giới tính, phả hệ, Hardy – Weinberg, Mendel, bể thủy sinh, tháp sinh thái, bướm bạch dương, tăng trưởng quần thể, đơn vị thận, đáp ứng miễn dịch |

Ca vàng: `tests/t_gd6b.js` (mỗi mục ≥ 5 giá trị tính tay). Tiếng Anh: câu hỏi, nhãn, lựa chọn, giải thích, giả thiết ở khối cuối `en.js`.

## Đợt 2 (phiên bản 97): 12 mô phỏng lõi viết mới theo chương trình

Theo mục 4.2 của đặc tả (“mô phỏng lõi xoắn ốc THCS – THPT”). Khi làm phiên bản 97 chưa có báo cáo *Phân hệ mô phỏng theo GDPT* nên danh sách 12 mục
do Claude chọn theo các chủ đề xoắn ốc của chương trình, gồm hai mục đặc tả nêu tên (khí và áp suất, nguyên phân); chọn lọc tự nhiên đã có
(bướm bạch dương) nên thay bằng giảm phân. Mỗi mục có hai mức (THCS chỉ mô tả định tính, THPT có số liệu, đồ thị), trừ bảo toàn khối lượng
(KHTN 8, có số liệu) và thẩm thấu (Sinh học 10).

Danh mục: loại mục mới `t:'new'` (không có bài trên bàn cũ, yêu cầu cần đạt ghi ngay trong `catalog.js`, mục `yc`). Phiên bản 98: giáo viên gửi báo cáo (`docs/mo-phong/BAO-CAO-GDPT.md`); yêu cầu cần đạt của 12 mục chép lại theo cột “Neo YCCĐ” (có số trang),
sửa 3 mục theo bảng đính chính – chi tiết và các lõi còn thiếu ở `docs/mo-phong/DOI-CHIEU-12-LOI.md`. Nhóm mới:
Vật lí “Dòng điện”, Hóa học “Phản ứng hóa học”, Sinh học “Tế bào”, “Trao đổi chất, chuyển hóa năng lượng”; nhóm “Cơ học” đổi tên “Cơ học, năng lượng”.

Khung chung bổ sung kiểu thời gian **theo giai đoạn có tên** (`time:'stage'`, `stages:[…]`, `st.stage`): thanh thời gian có dãy tên giai đoạn
(giai đoạn đang chạy tô màu), nút “Giai đoạn tiếp”, tem “Giai đoạn i/n”. Số đo dạng chữ (“Kép”, “4, 4”) hiện được trong bảng.

| Mục | Tệp | Thời gian | Mức | Ca vàng (`tests/t_gd6c.js`) |
|---|---|---|---|---|
| Chất khí và áp suất (`ly.nhiet.khi-ap-suat`) | sims_moi_1.js | liên tục (hạt va thành bình, đếm va chạm lên pít-tông) | KHTN 8 · Vật lí 12 | pV = nRT, v_rms, Boyle |
| Sự chuyển thể (`ly.nhiet.chuyen-the`) | sims_moi_1.js | liên tục | KHTN 6 · Vật lí 12 | đường đun nóng, λ, L, thời gian |
| Sóng âm (`ly.song.song-am`) | sims_moi_1.js | liên tục | KHTN 7 · Vật lí 11 | λ = v/f, T, hạ âm / siêu âm |
| Chuyển hóa năng lượng (`ly.co.nang-luong`) | sims_moi_1.js | liên tục (máng parabol, ma sát) | KHTN 6 · KHTN 9 · Vật lí 10 | bảo toàn cơ năng, cơ năng + nhiệt |
| Định luật Ohm (`ly.dien.dinh-luat-ohm`) | sims_moi_1.js | liên tục (êlectron trôi) | KHTN 9 · Vật lí 11 | R = ρl/S, I = U/R |
| Tốc độ phản ứng (`hoa.ts.toc-do-phan-ung`) | sims_moi_1.js | liên tục (thu khí) | KHTN 8 · Hóa học 10 | nồng độ, nhiệt độ (Arrhenius), bề mặt, MnO₂ |
| Bảo toàn khối lượng (`hoa.pu.bao-toan-khoi-luong`) | sims_moi_1.js | liên tục (4 s) | KHTN 8 | CaCO₃ + HCl hở / kín, đốt Mg, BaCl₂ + Na₂SO₄ |
| Thẩm thấu (`sinh.tb.tham-thau`) | sims_moi_2.js | liên tục | Sinh học 10 | NaCl 0,9 % đẳng trương, tan máu, co nguyên sinh |
| Nguyên phân (`sinh.tb.nguyen-phan`) | sims_moi_2.js | theo giai đoạn (6) | KHTN 9 · Sinh học 10 | số NST, crômatit, tâm động mỗi kì; cônsixin |
| Giảm phân (`sinh.tb.giam-phan`) | sims_moi_2.js | theo giai đoạn (9) | KHTN 9 · Sinh học 10 | n, 2ⁿ tổ hợp, trao đổi chéo, không phân li I / II |
| Quang hợp (`sinh.tdc.quang-hop`) | sims_moi_2.js | liên tục (đếm bọt khí) | KHTN 7 · Sinh học 11 | yếu tố giới hạn, điểm bù ánh sáng |
| Tái bản DNA (`sinh.dt.tai-ban-dna`) | sims_moi_2.js | theo lượt (lần nhân đôi) | KHTN 9 · Sinh học 12 | 2ᵏ phân tử, N(2ᵏ − 1), Meselson – Stahl |

Sửa kèm (phiên bản 97, giáo viên báo): Bộ NST người – câu giải thích trước đây chỉ đổi ý đầu; nay mỗi bộ NST có ý biểu hiện và ý cơ chế hình thành riêng
(Turner, Klinefelter thêm lưu ý). Quét mọi mục có ô chọn, sửa thêm 5 mục có câu giải thích không đổi theo lựa chọn: từ phổ (nam châm / ống dây),
tinh thể NaCl (chất, cách đếm), chuẩn độ (chất chỉ thị), đơn vị thận (ADH), biểu đồ đoạn thẳng (thành phố so sánh).

Còn lại của giai đoạn 6: nửa “Mô phỏng” của các cặp song sinh với Thí nghiệm ảo (huy hiệu TNA ↔, nút “Đo thật trên bàn”), tách `LabCore`.

## Đợt 3 (phiên bản 99): 5 lõi còn thiếu so với báo cáo – 7 mục mới, 85 mục

Giáo viên đồng ý viết 5 lõi còn thiếu (bảng ở `docs/mo-phong/DOI-CHIEU-12-LOI.md`) và gắn nhãn “Mở rộng” cho đường cong pH. Tệp `sims_moi_3.js`
(hàm thuần `MPS2.KM3`), danh mục `NEW3` trong `catalog.js` (YCCĐ theo cột “Neo YCCĐ” của báo cáo, có số trang). Nhóm mới: Hóa học
“Pin điện, điện phân, ăn mòn”, Vật lí “Trái Đất và bầu trời”.

| Mục | Lõi | Mức | Ca vàng (`tests/t_gd6d.js`) |
|---|---|---|---|
| Pin Galvani (`hoa.dh.pin-galvani`) | 5 | Hóa học 12 | E = E°(+) − E°(−), I = E/(R + r), Δm = MIt/(nF), bỏ cầu muối I = 0 |
| Điện phân CuSO₄, NaCl (`hoa.dh.dien-phan`) | 5 | Hóa học 12 | Faraday; Cu²⁺ hết thì có H₂; Cl⁻ hết thì có O₂ |
| Ăn mòn điện hóa (`hoa.dh.an-mon`) | 5 | Hóa học 12 | tốc độ tương đối: nước muối, ghép đồng, gắn kẽm, sơn, không khí khô |
| Cảm ứng điện từ (`ly.truong.cam-ung-dien-tu`) | 8 | KHTN 9 · Vật lí 12 | Φ = NBS, ∫e dt = −ΔΦ, dấu theo Lenz, E₀ = NBSω |
| Tốc độ và khoảng cách phanh (`ly.co.toc-do-phanh`) | 9 | KHTN 7 (đồ thị s – t) · Vật lí 10 (đồ thị v – t) | v·t_pư + v²/(2μg) |
| Tuần Trăng, nhật thực, nguyệt thực, thủy triều (`ly.tv.trang-nhat-nguyet-thuc`) | 10 | KHTN 6 · CĐ Vật lí 10.2 | k = (1 − cos θ)/2, β theo góc nghiêng và nút, triều 1 ± 0,46 |
| Trao đổi nước (`sinh.tdc.trao-doi-nuoc`) | 12 | KHTN 7 · Sinh học 11 | Tetens, độ mở khí khổng, E = g·VPD, ứ giọt |

Khung chung: thuộc tính `graphExt` (nhãn “Mở rộng” và lời ghi phía trên đồ thị) – dùng cho đường cong pH của mục chuẩn độ (đính chính #11).
Tên mục Mô phỏng không trùng tên bài ở Thí nghiệm ảo (cặp song sinh: “Cảm ứng điện từ: từ thông, định luật Faraday và Lenz”, “Ăn mòn điện hóa: vì sao sắt gỉ, cách bảo vệ sắt”).

## Đợt 4 (phiên bản 100): phần còn thiếu của các lõi – 6 mục mới, 91 mục

Giáo viên yêu cầu “làm tiếp các phần lõi còn thiếu”. Tệp `sims_moi_4.js` (hàm thuần `MPS2.KM4`), danh mục `NEW4` trong `catalog.js`
(YCCĐ theo cột “Neo YCCĐ” của báo cáo, có số trang).

| Mục | Lõi | Mức | Ca vàng (`tests/t_gd6e.js`) |
|---|---|---|---|
| Dẫn nhiệt (`ly.nhiet.dan-nhiet`) | 1 | KHTN 8 | T = 25 + 75·erfc(x / 2√(αt)); sáp 55 °C chảy khi erfc = 0,4; đồng 0,265 phút ở 5 cm, thép chậm 9,25 lần, gỗ không chảy trong 30 phút |
| Đối lưu (`ly.nhiet.doi-luu`) | 1 | KHTN 8 | Q = mcΔt: đun đáy cả nồi đều; đun trên chỉ lớp trên nóng |
| Bức xạ nhiệt, hiệu ứng nhà kính (`ly.nhiet.buc-xa`) | 1 | KHTN 8 | T_cb = 30 + aS/h (đen có kính 77,5 °C, trắng không kính 34,8 °C), tăng theo hàm mũ |
| Liên kết ion, cộng hóa trị (`hoa.nt.lien-ket`) | 2 | KHTN 7 · Hóa học 10 | Δχ (Pauling): ion ≥ 1,7, có cực 0,4–1,7; số σ, π; nhiệt độ sôi, liên kết hydrogen |
| Acid, base, thang pH, sự điện li (`hoa.td.acid-base-dien-li`) | 4 | KHTN 8 · Hóa học 11 | pH = −lg[H⁺], Ka, Kb (CH₃COOH 0,1 M pH 2,88, α 1,31 %; NH₃ 0,1 M pH 11,12), độ dẫn điện tương đối |
| Phiên mã, dịch mã, đột biến gene (`sinh.dt.phien-ma-dich-ma`) | 11 | KHTN 9 · Sinh học 12 | bảng mã di truyền, 5 dạng đột biến (đồng nghĩa, sai nghĩa, vô nghĩa, mất, thêm – dịch khung) |

Sửa thêm: đồ thị của “Quang hợp” và “Trao đổi nước” gọi biến `d` không có trong hàm `graph` nên không vẽ được đồ thị (lỗi ghi ở sổ lỗi PHS);
`t_gd6e.js` mở cả 91 mục, bật mọi cấp biểu diễn, chạy rồi dừng và kiểm tra sổ lỗi PHS trống.

## Phiên bản 136 (27/12/2026): sửa 38 lỗi của đợt kiểm tra

- Mỗi lỗi có mục tái hiện trong `plat/tests/t_mophong_loi.js` (mã L01 – L17: thao tác; N01 – N21: nội dung, hình).
- **Màn Vận dụng:** 32 mục có tình huống (`apply`). 59 mục chưa có thì ẩn nút 3; khai báo `apply` là nút tự hiện. An Yênnn sẽ chỉnh sau (27/12/2026).
- **Mức Giảm phân:** thêm Sinh học 12 cho khớp nhãn thẻ (`DOI-CHIEU-12-LOI.md`); nội dung như mức Sinh học 10.
- **Xác suất thực nghiệm:** nhãn thẻ sửa thành Toán 6, 8, 9 cho khớp mức trong bài.
- Tham số, giá trị số viết bằng `MPS2.vn` (tách nhóm ba chữ số từ 10 000, dấu thập phân theo ngôn ngữ), không dùng `vn` chung.
- An Yênnn duyệt 27/12/2026: cất rồi trả lại bảng ở Dự đoán trước; mức lớp của Giảm phân, Xác suất thực nghiệm; cách viết “nichrome”; nút sang ToánPad của Lăng trụ – chóp, Trụ – nón – cầu ghi **Xem hình 3D** (`tpNut` trong `lien_ket.js`).
