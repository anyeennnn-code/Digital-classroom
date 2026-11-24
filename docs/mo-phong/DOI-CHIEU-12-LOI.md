# Đối chiếu 12 mục đợt 2 với báo cáo “Phân hệ mô phỏng theo GDPT” (24/11/2026)

Báo cáo (bản sao `docs/mo-phong/BAO-CAO-GDPT.md`, giáo viên gửi sau phiên bản 97) có mục “Lộ trình bắt đầu từ mười hai lõi mô phỏng xoắn ốc”,
“Danh mục ưu tiên dựng lại từ YCCĐ nguyên văn” (câu YCCĐ và số trang đã xác minh với PDF) và “Bảng đính chính”.
Phiên bản 97 chọn 12 mục khi chưa có báo cáo; phiên bản 98 sửa theo báo cáo.

## 1. 12 lõi của báo cáo và mức phủ hiện tại (78 mục)

| Lõi (báo cáo) | Lớp | Mục đã có | Còn thiếu |
|---|---|---|---|
| 1. Hạt – nhiệt – khí | KHTN 6, 8; VL 12 | Chất khí và áp suất, Sự chuyển thể (đợt 2); Brown | — (phiên bản 100: dẫn nhiệt, đối lưu, bức xạ nhiệt – hiệu ứng nhà kính) |
| 2. Nguyên tử – liên kết | KHTN 7; Hóa 10; CĐ 10.1 | Cấu hình electron, VSEPR, tinh thể NaCl, xu hướng bảng tuần hoàn | — (phiên bản 100: liên kết ion và liên kết cộng hóa trị, σ/π, liên kết hydrogen, van der Waals) |
| 3. Tốc độ phản ứng | KHTN 8; Hóa 10; CĐ 10.1–10.2 | Tốc độ phản ứng (đợt 2) | — (đã sửa theo đính chính #8) |
| 4. Cân bằng – ion – pH | KHTN 8; Hóa 11 | Cân bằng NO₂/N₂O₄, chuẩn độ – pH | — (phiên bản 100: acid, base, thang pH và sự điện li; phiên bản 99: đường cong pH của chuẩn độ gắn nhãn Mở rộng theo đính chính #11) |
| 5. Điện hóa: pin, điện phân, ăn mòn | Hóa 12 | — | **Cả lõi** (pin Galvani, điện phân CuSO₄ / NaCl, ăn mòn điện hóa và bảo vệ sắt) |
| 6. Sóng âm và sóng cơ | KHTN 7; VL 11 | Sóng âm (đợt 2), sóng dừng, giao thoa Young, giao thoa sóng nước | — |
| 7. Dòng điện vi mô | KHTN 8–9; VL 11 | Định luật Ohm (đợt 2, phiên bản 98 thêm mức KHTN 8 và I = Snve) | — |
| 8. Trường và cảm ứng | KHTN 7, 9; VL 11, 12 | Đường sức điện, êlectron trong tụ, từ phổ, từ trường dòng thẳng, êlectron trong từ trường | **Cảm ứng điện từ** (KHTN 9 tr. 62–63; VL 12 tr. 26–27: từ thông, Faraday, Lenz); từ trường Trái Đất (KHTN 7) |
| 9. Chuyển động ném và đồ thị | KHTN 7; VL 10 | Ném xiên | **Tốc độ, đồ thị quãng đường – thời gian, khoảng cách phanh** (KHTN 7 tr. 35); đồ thị d–t, v–t (VL 10 tr. 10–11) |
| 10. Thiên văn | KHTN 6; CĐ VL 10.2 | — | **Cả lõi** (Mặt Trời mọc – lặn, tuần Trăng, hệ Mặt Trời; nhật thực, nguyệt thực, thủy triều, Kim Tinh, mô hình Copernic) |
| 11. Phân bào – di truyền | KHTN 9; Sinh 10, 12 | Nguyên phân, giảm phân, tái bản DNA (đợt 2); Mendel, Morgan, bộ NST… | — (phiên bản 100: phiên mã, dịch mã và đột biến gene) |
| 12. Quang hợp và trao đổi nước | KHTN 7; Sinh 11 | Quang hợp (đợt 2) | **Trao đổi nước, khí khổng** (KHTN 7 tr. 39; Sinh 11 tr. 25) |

Hai mục đợt 2 không thuộc 12 lõi nhưng có trong danh mục ưu tiên của báo cáo: Chuyển hóa năng lượng (VL 10 tr. 13, P2; KHTN 9 tr. 60, P3),
Bảo toàn khối lượng (KHTN 8 tr. 43, P1). Thẩm thấu là dòng P1 của Sinh 10 (tr. 17).

## 2. Sửa ở phiên bản 98

| Mục | Báo cáo (đính chính) | Đã sửa |
|---|---|---|
| Cả 12 mục | YCCĐ cần nguyên văn, có số trang | `yc` trong `catalog.js` chép theo cột “Neo YCCĐ” của báo cáo (rút gọn bằng “…”, ghi trang); bỏ các câu dạng quy trình (“Tiến hành được thí nghiệm…”, “Làm được thí nghiệm co và phản co nguyên sinh”) vì báo cáo xếp vào Thí nghiệm ảo |
| Chất khí và áp suất | #5, #6: “áp suất do va chạm” chỉ có ở VL 12; KHTN 8 là mục Nhiệt (“phân tử chuyển động nhanh hơn”) | Nhãn “KHTN 8 – Nhiệt, tr. 49”; ở mức KHTN 8 câu giải thích chỉ nói phân tử chuyển động nhanh / chậm theo nhiệt độ |
| Định luật Ohm | #1: KHTN 8 có định nghĩa dòng điện; Ohm ở KHTN 9, VL 11 (I = Snve, nguyên nhân điện trở) | Thêm mức KHTN 8 (định nghĩa dòng điện); số đo “tốc độ trôi của êlectron” và câu giải thích I = Snve ở mức Vật lí 11 |
| Tốc độ phản ứng | #8: chữ “va chạm” không có trong chương trình, chỉ là mô hình giải thích; Arrhenius, năng lượng hoạt hóa thuộc CĐ 10.1; Hóa 10 có hệ số Van’t Hoff γ, tốc độ trung bình | Ba mức KHTN 8 (định tính, không dùng từ “va chạm”) · Hóa học 10 (γ, tốc độ trung bình) · Chuyên đề 10.1 (năng lượng hoạt hóa, Arrhenius); biểu diễn thứ hai đổi tên “Mô hình hạt (dùng để giải thích)”, giả thiết ghi rõ |
| Thẩm thấu | #4: chỉ Sinh 10, dùng câu chữ “vận chuyển thụ động…”, “muối dưa, muối cà” | YCCĐ theo câu chữ; giữ nhãn Sinh học 10 |
| Giảm phân | Lõi 11 gồm cả Sinh 12 (tr. 43) | Nhãn “KHTN 9; Sinh học 10, 12” |

## 3. Việc chờ giáo viên quyết định

- Viết 5 lõi còn thiếu hoàn toàn hoặc phần lớn: điện hóa (Hóa 12), cảm ứng điện từ (KHTN 9, VL 12), tốc độ – đồ thị chuyển động (KHTN 7, VL 10),
  thiên văn (KHTN 6, CĐ VL 10.2), trao đổi nước (KHTN 7, Sinh 11).
- Chuẩn độ – pH (mục cũ): báo cáo xếp đường cong pH là mở rộng (#11) – có gắn nhãn “Mở rộng” cho phần đồ thị hay không.

## 4. Phiên bản 99 (giáo viên đồng ý đề xuất 1 và 2)

- Đã viết 5 lõi còn thiếu thành 7 mục: pin Galvani, điện phân, ăn mòn điện hóa (lõi 5); cảm ứng điện từ (lõi 8); tốc độ và khoảng cách phanh (lõi 9);
  tuần Trăng – nhật thực – nguyệt thực – thủy triều (lõi 10); trao đổi nước (lõi 12). Cả 12 lõi đều đã có mục.
- Mục chuẩn độ – pH: phía trên đồ thị có nhãn “Mở rộng” kèm lời ghi; chú thích đường đồ thị đổi thành “Đường cong pH (mở rộng)”.
- Phiên bản 100 (đợt 4) viết nốt phần còn thiếu: dẫn nhiệt, đối lưu, bức xạ nhiệt – hiệu ứng nhà kính (lõi 1, KHTN 8); liên kết ion – cộng hóa trị (lõi 2, KHTN 7, Hóa 10); acid – base – thang pH – sự điện li (lõi 4, KHTN 8, Hóa 11); phiên mã – dịch mã – đột biến gene (lõi 11, KHTN 9, Sinh 12). 12 lõi của báo cáo đã đủ.
