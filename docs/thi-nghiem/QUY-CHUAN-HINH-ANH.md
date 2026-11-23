# Quy chuẩn hình ảnh “Phòng thực hành” (giai đoạn 5)

Tài liệu này áp dụng cho mọi thiết bị vẽ trên bàn của Thí nghiệm ảo và STEM (kế hoạch tách hai phân hệ, mục 5.1–5.2). Bộ vẽ dùng chung nằm ở `plat/modules/thinghiem/art.js` (`window.ART`).

## 1. Nguyên tắc

- **Vẽ như vật thật ở phòng thực hành trường phổ thông**, không vẽ kí hiệu sơ đồ. Không dùng biểu tượng cảm xúc, nền gradient tím – xanh, màu neon, kiểu hoạt hình tròn trịa.
- **Một nguồn sáng** từ trên trái. Bóng đổ mềm đổ về phía dưới phải (`ART.LIGHT = {dx:4, dy:5}`).
  - Khung bàn tự vẽ bóng elip mờ dưới mọi thiết bị (`kind:'equip'`). Thiết bị có bóng riêng thì đặt `ownShadow:true`; không muốn có bóng thì đặt `shadow:false`.
  - Khi đang kéo, thiết bị nổi lên 3 đơn vị và bóng giãn ra.
- **Chất liệu:**
  - vỏ nhựa đồng hồ xám mờ, góc bo nhỏ (`ART.casing`, tông `grey`, `dark`, `blue`, `cream`, `red`);
  - kim loại có dải sáng tối (`ART.metal`);
  - thủy tinh trong, có vệt phản quang, mép dày (`ART.glass`);
  - chốt cắm đỏ (+) / đen (− hoặc COM) (`ART.post`).
- **Đồng hồ kim** (`ART.dialFace`, `ART.needle`, `ART.needleFrac`):
  - có cung thang đo và vạch theo đúng ĐCNN của thang;
  - có số, đơn vị, gương chống thị sai, vít chỉnh không;
  - kim có quán tính: tiến dần tới vị trí mới với hằng số thời gian 0,12 s.
- **Máy đo hiện số** dùng màn LCD 7 đoạn có bóng mờ của đoạn tắt (`ART.lcd`). Số hiện trên màn là số chỉ của lõi đo lường `MEAS` (cùng khóa với khung kết quả), nên hình và bảng số liệu khớp nhau.
- **Chất lỏng có mặt khum lõm.** Đáy mặt khum nằm đúng mức chất lỏng.
- **Dây nối cố định** (giáo viên chọn 22/11/2026, thay dây rủ của phiên bản 85): đoạn thẳng nếu hai cực cùng hàng hoặc cùng cột, còn lại gấp khúc vuông góc qua điểm giữa như sơ đồ mạch (`wirePts` trong builder.js). Hàm `ART.wirePath` (dây rủ) vẫn giữ trong art.js nhưng không dùng.
  - dây nối cực âm của nguồn hoặc chốt (−) của đồng hồ màu đen, dây còn lại màu đỏ;
  - hai đầu có jack chuối;
  - khi đang kéo dây, cực ở gần (dưới 45 đơn vị) sáng lên.
- **Âm “cạch”** khi đặt thiết bị (`ART.click`); tắt bằng `store 'lab.sound' = false`.
- **Trạng thái hỏng vẽ cụ thể**: đồng hồ đứt cầu chì (chữ đỏ, kim đỏ), ống nghiệm vỡ (đường nứt), lò xo hỏng.
- **Chữ, số trên thiết bị luôn đứng thẳng** khi thiết bị xoay. Chữ trên hình qua `I18N.t` để theo ngôn ngữ.

## 2. Kĩ thuật

- Giữ Canvas 2D và hợp đồng `draw(c, o, s)`. Vẽ ba lớp: bóng đổ, thân, chi tiết.
- **Phần tĩnh** (mặt thang đo, số) vẽ một lần vào canvas ẩn: `ART.cache(c, khóa, w, h, fn)`. Khóa gồm cả tỉ lệ vẽ và giao diện sáng / tối.
- **Phần động** (kim, mực chất lỏng, số LCD, lửa) vẽ mỗi khung hình.
- Kim còn đang chạy thì `ART` xin vẽ lại khung sau qua `BENCH.redraw()`.
- **Hiệu năng:** 25 thiết bị trên bàn vẽ dưới 16 ms một khung (kiểm thử `t_gd5.js`).

## 3. Ô Cận cảnh (mục 5.3)

- Thiết bị khai báo `T[t].zoom = {kind:'dial'|'vscale', value(s, o)}`. Hàm `value` trả về:
  - `v`: số chỉ MEAS;
  - `lo`, `hi`, `div` (vạch chia), `unit`;
  - `labels`, `maj`, `mid`, `ldec`;
  - `dir`: 1 nếu số tăng xuống dưới, −1 nếu tăng lên trên;
  - `fill` (màu chất lỏng có mặt khum) hoặc `pointer` (con trỏ);
  - `span`: số vạch hiện mỗi bên;
  - `par`: độ lệch thị sai tính theo ĐCNN khi mắt ở mép.
- Khung bàn thêm nút **Đọc (cận cảnh)** ở khung Thuộc tính. Nút vẫn bấm được sau khi bài đã kết thúc.
- **Thị sai:** kéo thanh Vị trí mắt hoặc kéo lên xuống trên hình.
  - Mắt ngang vạch: kim trùng ảnh của nó trong gương, đáy mặt khum nằm đúng số chỉ.
  - Mắt lệch: số đọc lệch tối đa `par` ĐCNN.
- **Ghi nhận cách đọc** ghi `{k:'read', t, ok}` vào nhật kí (đúng khi mắt lệch không quá 0,12). Ở KHTN 6–7 (mức `k6`, `k79`), bảng kiểm của báo cáo có dòng “Đặt mắt ngang vạch, nhìn vuông góc khi đọc dụng cụ”.

## 4. Thẻ trong kho dụng cụ (mục 5.5)

- Ảnh thu nhỏ sinh từ chính hàm `draw`.
- Dưới tên có một dòng thông số `T[t].spec` (GHĐ / ĐCNN), cũng hiện trong chú thích khi rê chuột.

## 5. Tiến độ vẽ lại (mục 5.4)

| Đợt | Thiết bị | Tình trạng |
|---|---|---|
| 1 – dụng cụ đo dùng chung | Ampe kế, vôn kế (đồng hồ bảng, kim có quán tính, chốt chuyển xuống dưới), nguồn một chiều (LCD, núm), cổng quang điện, đồng hồ đo thời gian hiện số (3 màn LCD), nhiệt kế điện tử, oát kế – jun kế, cân điện tử (bàn Nhiệt), áp kế Bourdon, lực kế lò xo (bàn Tĩnh học), buret 50 mL, máy đo pH; màn LCD của cân, đồng hồ bấm giây, nhiệt kế điện tử bàn Phòng thực hành | Xong (phiên bản 85) |
| 1 – còn lại | Đồng hồ đo điện đa năng hiện số, cảm biến điện thế, cảm biến dòng điện (ly/dong_ho.js); cân đòn, ống đong, pipet có thông số trong thiết bị chứa chúng | Xong (phiên bản 90) |
| 2 – Vật lí | Bóng đèn có đui, bầu thủy tinh, dây tóc (gãy khi đứt), biến trở con chạy, công tắc cầu dao, hộp đèn laser, khối bán trụ, thước đo góc tròn (vạch 1°), xi lanh nhựa trong (vạch 1 cm³); mặt bàn phủ men / epoxy | Xong (phiên bản 86) |
| 2 – còn lại | Bình cầu (môn Vật lí không có thiết bị này; vẽ cùng dụng cụ thủy tinh ở đợt 3) | Chuyển sang đợt 3 |
| 3 – Hóa học | Ống nghiệm, cốc (vạch 10 mL), bình tam giác: thủy tinh trong, mép miệng dày, mỏ rót, mặt khum lõm (`vessel` + `glassOutline` trong b_chem.js); bình cầu đáy tròn 250 mL; đèn cồn có lửa động hai vùng, nắp khi tắt; giá ống nghiệm gỗ có vân; lọ hóa chất có nhãn và hình cảnh báo GHS (ăn mòn, chất oxi hóa, dễ cháy, độc, gây hại); kẹp gỗ; phễu lọc có giấy lọc (lọc được hỗn hợp); tủ hút (luật an toàn khí độc) – `hoa/thiet_bi_2.js` | Xong (phiên bản 89) |
| 4 – Sinh học | Kính hiển vi (chân đế, thân, ống kính, mâm vật kính 4×/10×/40×/100× – vật kính đang dùng sáng lên, bàn kính có kẹp, tụ quang, đèn, núm sơ cấp và vi cấp xoay theo tiêu cự), lam kính có đầu mài mờ, lamen; máy đo huyết áp (LCD SYS/DIA/PUL, vòng bít); bộ đo thoát hơi nước; ống nghiệm, cốc thủy tinh – `sinh/thiet_bi_1.js`, `bioGlass` trong b_bio.js. Thị trường kính hiển vi vẫn ở khung bên phải (đã có lấy nét) | Xong (phiên bản 89) |
| 5 – STEM | 33 thiết bị phần cứng (`stem/thiet_bi.js`): bộ thu nhận dữ liệu (màn hình màu, nút ghi, 4 cổng), 10 cảm biến của bộ thu nhận (thân màu có màn LCD hiện số đo, đầu đo theo loại: que inox, điện cực thủy tinh, hai cực, đầu siêu âm, vòm thu sáng, micro, khe thông khí), biến áp nguồn, máy phát tín hiệu (LCD tần số, màn dạng sóng, nút chọn sóng, cổng BNC), dao động kí hai kênh (giữ tín hiệu, núm, cổng BNC), động cơ có hộp số và hộp pin, bo mạch vi điều khiển Wi-Fi (khối vỏ kim loại, ăng-ten mạch in, hàng chân, đèn báo), 8 mô-đun cảm biến IoT (bảng mạch có linh kiện theo loại), 5 cơ cấu chấp hành qua rơ-le (đèn rơ-le, quạt quay, đèn sáng, bơm phun nước, còi, servo quay tay), xe robot (khung mica, bánh có gai, thanh cảm biến), camera AI, vật cản sọc vàng – đen, khối gỗ cần gắp; có dòng thông số. Sản phẩm học sinh tự thiết kế (hộp giữ nhiệt, pin mặt trời, tua-bin, cần cẩu, hộp cách âm, bộ lọc, bình sinh học, máng nghiêng, cân lò xo, bảng mạch LED / RC / điện tử, máy công cụ…) và màn hình phần mềm (nền tảng IoT, phân tích dữ liệu) vẽ theo trạng thái mô phỏng nên giữ nguyên | Xong (phiên bản 91) |
| 5 – STEM, phần 2 | 25 sản phẩm tự thiết kế và máy gia công (`stem/san_pham.js`): giữ hình mô phỏng cũ, vẽ thêm lớp nền (đế, giá, trụ thon và vỏ máy phát của tua-bin, giá gỗ của cần cẩu, ray quang học, tấm mica có ốc vít) và lớp chi tiết (vân vật liệu của vách theo vật liệu chọn – xốp, bìa, gỗ, nỉ, nhựa, nhôm, cao su; que nhiệt kế; khung nhôm và mặt kính pin mặt trời; cổ chai lọc nước; vệt sáng thủy tinh; thước đo góc của máng; đường nguồn đỏ / xanh của bảng mạch cắm; vòng thị kính; buồng che có mặt kính, nút dừng khẩn cấp, nhãn không gia công PVC cho máy theo TT86). Khối màu đặc trong b_stem.js có chuyển sắc, vệt sáng mép trên | Xong (phiên bản 92) |
| 5 – STEM, phần 3 | 8 hình còn lại vẽ mới hoàn toàn trong `stem/san_pham.js` (giữ hình học, trạng thái mô phỏng; `STEMX.beamOp`, `trackPath`): bánh xe (lốp có gai, vành, nan hoa, mặt dốc gỗ), dầm chịu lực (gối đỡ thép, tường gạch cho dầm công-xôn, màu theo vật liệu, vết nứt khi gãy, quả nặng), hộp dụng cụ cầm tay (cưa, tua vít, cờ lê, kìm), bảng kê vật tư (kẹp tài liệu), tay gắp (đế servo, thanh nhôm có lỗ, khớp, má kẹp), sa bàn (tấm bạt, băng keo đen, vạch xuất phát ô cờ), nền tảng IoT và phân tích dữ liệu (cửa sổ trình duyệt). Mọi thiết bị STEM đã vẽ lại | Xong (phiên bản 93) |

**Mặt bàn** (đợt 2, `ART.benchTop`): giao diện sáng là tấm phủ men sáng (#F1F3F4 → #E4E8EB), giao diện tối là epoxy xám than (#252B33 → #1D2229); có hạt mịn, lưới 5 cm mờ để canh chỗ đặt, mép trước tối hơn. Không dùng epoxy đen ở giao diện sáng vì chữ, nhãn màu `--ink` trên thiết bị sẽ khó đọc. Bàn có nền riêng (`D.bg`, ví dụ bàn tia sáng) giữ nền đó.

Thông số trên thiết bị theo TT38/2021, TT39/2021: `docs/thi-nghiem/THONG-SO-THIET-BI.md`. Ảnh tham chiếu `docs/art/` chưa có.
