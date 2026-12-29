# Bảng việc: Thí nghiệm STEM

Bước 0 – 9 theo [SPEC-MON-LOP-MO-RONG.md](SPEC-MON-LOP-MO-RONG.md), An Yênnn duyệt ngày 28/12/2026. Bước 10 – 16 là đợt 3, Tự lắp thí nghiệm, theo [SPEC-TU-LAP.md](SPEC-TU-LAP.md), duyệt ngày 29/12/2026. Số trong ngoặc là mục của spec tương ứng.

<!-- TONG-HOP: phần này do plat/tools/roadmap.py ghi, không sửa tay -->

Cập nhật 14:50 ngày 29/12/2026. Đã xong **73 / 73 việc**.

- 🟨 **AI đang làm:** chưa có việc nào
- **Chờ An Yênnn:** không có
- **AI làm được tiếp ngay:** chưa có, phải chờ việc ở dòng trên
- 🟥 **Kẹt:** không có

| Bước | Nội dung | ⬜ Chưa làm | 🟨 Đang làm | 🟩 Xong | 🟦 Thiếu | 🟥 Kẹt | Tiến độ |
|---|---|--:|--:|--:|--:|--:|---|
| 0 | Chuẩn bị | 0 | 0 | 10 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩 |
| 1 | Gộp nhánh chính vào nhánh STEM | 0 | 0 | 3 | 0 | 0 | 🟩🟩🟩 |
| 2 | Kiến thức, yêu cầu cần đạt, dòng Mở rộng (4.1 – 4.3) | 0 | 0 | 5 | 0 | 0 | 🟩🟩🟩🟩🟩 |
| 3 | Thu gọn phần khó ở các bài THCS (4.4, 4.4b) | 0 | 0 | 8 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩 |
| 4 | Lỗi giao diện và thao tác (4.6) | 0 | 0 | 9 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩🟩 |
| 5 | Lỗi nội dung, câu gợi ý, ô An toàn (4.7, 4.9, 4.10) | 0 | 0 | 13 | 0 | 0 | 🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩 |
| 6 | Tiếng Anh (4.5) | 0 | 0 | 4 | 0 | 0 | 🟩🟩🟩🟩 |
| 7 | Kiểm thử (6) | 0 | 0 | 3 | 0 | 0 | 🟩🟩🟩 |
| 8 | Xem trước và phát hành | 0 | 0 | 4 | 0 | 0 | 🟩🟩🟩🟩 |
| 9 | Việc chờ thông tin (4.8), không chặn phát hành | 0 | 0 | 1 | 0 | 0 | 🟩 |
| 10 | Đợt 3: chuẩn bị | 0 | 0 | 1 | 0 | 0 | 🟩 |
| 11 | Đợt 3: sửa lỗi T1 – T4 (2, 5.3) | 0 | 0 | 3 | 0 | 0 | 🟩🟩🟩 |
| 12 | Đợt 3: Hoàn tác, Làm lại (5.4) | 0 | 0 | 1 | 0 | 0 | 🟩 |
| 13 | Đợt 3: Kiểm tra trước khi chạy (5.3) | 0 | 0 | 1 | 0 | 0 | 🟩 |
| 14 | Đợt 3: Khai báo và giữ bài (5.1, 5.2, 5.5) | 0 | 0 | 2 | 0 | 0 | 🟩🟩 |
| 15 | Đợt 3: tiếng Anh, hướng dẫn, kiểm thử (5.6, 7) | 0 | 0 | 2 | 0 | 0 | 🟩🟩 |
| 16 | Đợt 3: xem trước và phát hành | 0 | 0 | 3 | 0 | 0 | 🟩🟩🟩 |

<!-- HET-TONG-HOP -->

## Kí hiệu

| Ô | Nghĩa |
|---|---|
| ⬜ | **Chưa làm** |
| 🟨 | **Đang làm**: AI đang làm việc này. Mỗi lúc chỉ một việc, nhiều nhất hai |
| 🟩 | **Xong**: đã đạt cột “Xong khi” và đã lưu lên repo |
| 🟦 | **Thiếu**: việc phát hiện thêm, phải bổ sung |
| 🟥 | **Kẹt**: không làm tiếp được, cột Ghi chú nói vì sao và cần ai |

## Bước 0. Chuẩn bị

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 0.1 | Đối chiếu 52 bài với 7 chương trình môn học | Mỗi ý kiến thức có căn cứ hoặc ghi rõ không có | AI |  | 28/12/2026. 265 ý: 173 trong chương trình, 70 mở rộng, 22 không có (bài 6 chuyển 1 ý theo góp ý trong Excel) |
| 🟩 | 0.2 | Soạn spec, có hình minh họa và nội dung 52 bài | Gửi An Yênnn bản Word và bản .md | AI | 0.1 | 28/12/2026 |
| 🟩 | 0.3 | Duyệt spec và 4 điểm C1 – C4 | An Yênnn đồng ý | An Yênnn | 0.2 | 28/12/2026. Theo cả 4 phương án đề xuất |
| 🟩 | 0.4 | Bổ sung mục Kiến thức, đủ các môn của 52 bài vào spec | Mỗi môn có câu trong chương trình làm căn cứ | AI | 0.3 | 28/12/2026. An Yênnn yêu cầu, gộp thành một mục, không tách môn chính và môn liên quan; căn cứ ở Phụ lục 2 của spec |
| 🟩 | 0.7 | Đưa 16 lỗi còn lại và 8 điểm nội dung vào spec | Mỗi lỗi có yêu cầu sau khi sửa | AI | 0.4 | 28/12/2026. An Yênnn yêu cầu; spec mục 4.6 – 4.8 |
| 🟩 | 0.8 | Duyệt 11 mức chấm, 44 câu Mục đích, 136 gợi ý; chốt C5 – C7 | An Yênnn trả lời | An Yênnn | 0.7 | 28/12/2026. Theo tệp Excel An Yênnn gửi |
| 🟩 | 0.9 | Đối chiếu hai tệp Excel đã điền, cập nhật spec | Mỗi góp ý được đưa vào spec hoặc nêu lí do không đưa | AI | 0.8 | 28/12/2026. Spec mục 2, 4.4b, 4.7 – 4.10, Phụ lục 3 |
| 🟩 | 0.10 | Chốt 5 điểm C8 – C12 | An Yênnn chọn từng điểm | An Yênnn | 0.9 | 28/12/2026. Theo cả 5 phương án đề xuất |
| 🟩 | 0.5 | Xem lại mục Kiến thức của 52 bài | An Yênnn đồng ý | An Yênnn | 0.4 | 29/12/2026 |
| 🟩 | 0.6 | Cho phép bắt đầu làm | An Yênnn trả lời “bắt đầu” | An Yênnn | 0.5 | 29/12/2026 |

## Bước 1. Gộp nhánh chính vào nhánh STEM

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 1.1 | Gộp nhánh chính, xử lí các tệp xung đột | Dựng được trang; thay đổi mới của nhánh chính và của STEM đều còn đủ | AI | 0.6 | 29/12/2026. Dựng được; 10 bộ kiểm thử: chỉ còn 2 mục English vốn chưa dịch |
| 🟩 | 1.2 | Đánh lại số phiên bản cho đợt 1 và đợt 2 của STEM | Không trùng số nào của nhánh chính | AI | 1.1 | 29/12/2026. Cả hai đợt thuộc phiên bản 142 |
| 🟩 | 1.3 | Ghi kết quả kiểm thử và ảnh chụp trước khi sửa | Có mốc để so: kết luận của 52 bài và 153 gợi ý | AI | 1.1 | 29/12/2026. Mốc: tests/fixtures/stem-moc.json, 205 lượt; so bằng tests/t_stem_moc.js |

## Bước 2. Kiến thức, yêu cầu cần đạt, dòng Mở rộng (4.1 – 4.3)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 2.1 | Khung vàng hiện được mục Kiến thức và dòng Mở rộng | Giống Hình 1 của spec; Thí nghiệm ảo không đổi | AI | 1.3 | 29/12/2026. Đúng Hình 1; Thí nghiệm ảo như cũ |
| 🟩 | 2.2 | Đưa nội dung 24 bài THCS vào trang | Khớp Phụ lục; không bài nào ghi lớp 10 – 12 | AI | 2.1 | 29/12/2026. Kiểm thử so với Phụ lục 1 |
| 🟩 | 2.3 | Đưa nội dung 28 bài THPT vào trang | Khớp Phụ lục; chuyên đề ghi rõ | AI | 2.1 | 29/12/2026. Kiểm thử so với Phụ lục 1 |
| 🟩 | 2.4 | Công cụ so câu yêu cầu cần đạt với thư mục References | Mọi câu khớp nguyên văn | AI | 2.2, 2.3 | 29/12/2026. plat/tools/doi_chieu_yc_stem.py: 150 câu, 0 chỗ sai |
| 🟩 | 2.5 | Nhãn màu của mọi môn trên thẻ ở danh mục | 52 thẻ đủ môn, không tràn chữ | AI | 2.2, 2.3 | 29/12/2026. Kiểm thử t_stem_moi.js kt, the |

## Bước 3. Thu gọn phần khó ở các bài THCS (4.4, 4.4b)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 3.1 | Mục Phần mở rộng dùng chung, đóng sẵn, bấm thì mở | Chỉ có ở cấp THCS; dùng được bằng bàn phím | AI | 1.3 | 29/12/2026 |
| 🟩 | 3.2 | Bài 3, Tua-bin gió mini thắp đèn | Hệ số Cp, giới hạn Betz nằm trong Phần mở rộng | AI | 3.1 | 29/12/2026 |
| 🟩 | 3.3 | Bài 5, Hộp cách âm cho máy bơm bể cá | Định luật khối lượng nằm trong Phần mở rộng | AI | 3.1 | 29/12/2026 |
| 🟩 | 3.4 | Bài 19, Cầu que kem chịu tải | Giống Hình 2 của spec; kết luận Đạt / Chưa đạt không đổi | AI | 3.1 | 29/12/2026 |
| 🟩 | 3.5 | Bài 29, Robot dừng trước vật cản | Ô chỉnh Kp nằm trong Phần mở rộng | AI | 3.1 | 29/12/2026 |
| 🟩 | 3.6 | Bài 36, Phân loại rác bằng camera AI | Hiện số ảnh đúng, sai, chưa chắc trong 120 ảnh; kết luận không đổi | AI | 3.1 | 29/12/2026 |
| 🟩 | 3.7 | Bài đã lưu có Kp hoặc ngưỡng tin cậy khác giá trị gốc | Giữ đúng giá trị, Phần mở rộng mở sẵn | AI | 3.5, 3.6 | 29/12/2026 |
| 🟩 | 3.8 | Thu gọn thêm 11 bài THCS (4.4b) | Công thức khó nằm trong Phần mở rộng; kết luận không đổi | AI | 3.1, 0.10 | 29/12/2026 |

## Bước 4. Lỗi giao diện và thao tác (4.6)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 4.1 | So kết luận 52 bài và 153 gợi ý với mốc ở 1.3 | Không kết luận nào đổi | AI | 2.4, 3.2, 3.3, 3.4, 3.7, 3.8 | 29/12/2026. Giống mốc cả 205 lượt |
| 🟩 | 4.2 | L18: màn hình IoT, phân tích dữ liệu | Hiện số của lần chạy hiện tại; đồ thị có tên trục | AI | 1.3 | 29/12/2026 |
| 🟩 | 4.3 | L20: xóa, đổi tên bài đã lưu, báo khi đủ 40 bài | Không bài nào mất mà không báo; Thí nghiệm ảo cũng đúng | AI | 1.3 | 29/12/2026 |
| 🟩 | 4.4 | L35, L36: vị trí danh mục khi đổi bộ lọc và khi thoát bài | Hàng thẻ đầu thấy trọn; thoát thì về đúng thẻ vừa mở | AI | 1.3 | 29/12/2026 |
| 🟩 | 4.5 | L39: nút Quay lại khi sang phân hệ khác | Về đúng bài, giữ thông số đang chỉnh | AI | 1.3 | 29/12/2026 |
| 🟩 | 4.6 | L40: nguồn hình khi chụp vào NoteMath | Ghi Thí nghiệm STEM; mở lại đúng bài; hình cũ vẫn mở được | AI | 1.3 | 29/12/2026 |
| 🟩 | 4.7 | L43: tìm “tua bin” | “tua bin”, “tua-bin”, “tuabin” cho cùng kết quả | AI | 1.3 | 29/12/2026 |
| 🟩 | 4.8 | L44, L45: lời hướng dẫn thiết bị | Hiện đủ câu; không còn “ở cột trái” | AI | 1.3 | 29/12/2026 |
| 🟩 | 4.9 | L46: số bước của Hướng dẫn nhanh | Số bước liên tục, không nhảy | AI | 1.3 | 29/12/2026 |

## Bước 5. Lỗi nội dung, câu gợi ý, ô An toàn (4.7, 4.9, 4.10)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 5.1 | L05: bài 7, Bình sinh thái kín | Có thiết kế Đạt và có thiết kế Chưa đạt, theo C5 | AI | 4.1, 0.8 | 29/12/2026. 3 L chưa đạt (1 920 ppm), 10 L đạt (576 ppm) |
| 🟩 | 5.2 | L07: bài 43, Hộp cách âm | Tên bài và mức chấm khớp nhau; bài lưu tên cũ mở được | AI | 4.1, 0.8 | 29/12/2026. Tên và mức chấm đều 35 dB; tên cũ đổi được |
| 🟩 | 5.3 | L08: bài 41, Tua-bin gió | Cp hiện ra bằng đúng công thức | AI | 4.1, 0.8 | 29/12/2026 |
| 🟩 | 5.4 | L12: bài 4 và 42, nguồn tự ngắt | Quá dòng thì ngắt và nêu lí do, theo C8 | AI | 4.1, 0.10 | 29/12/2026. 12 V, 50 vòng: 7,5 A thì ngắt |
| 🟩 | 5.5 | N3: bài 32, số lần đóng ngắt máy bơm | Khoảng trễ 0 thì Chưa đạt, theo C9 | AI | 4.1, 0.10 | 29/12/2026. 60 lần: chưa đạt |
| 🟩 | 5.6 | N1, N7: bài 11, kích thước muỗi và câu kết luận | Lưới chặn được muỗi; một kết luận có tên mẫu | AI | 4.1 | 29/12/2026 |
| 🟩 | 5.7 | N2: bài 23, công suất có ích | Hiện 1,67 W ở thông số ban đầu | AI | 4.1 | 29/12/2026. 1,67 W |
| 🟩 | 5.8 | N4: bài 36 và 37, ngưỡng tin cậy của camera AI | Tăng ngưỡng thì độ chính xác tăng, số ảnh chưa chắc tăng | AI | 4.1 | 29/12/2026. Bài 37: ngưỡng 0,6 → 0,95 thì 94,9 → 98,4 % |
| 🟩 | 5.9 | N5, N6: bài 38 và 15 | Hệ số 3 chữ số có nghĩa; có ghi chú về mạch RC | AI | 4.1 | 29/12/2026 |
| 🟩 | 5.10 | N9 – N11: khe hở âm, điều kiện đề bài, ghi chú robot | Khe hở âm thì Chưa đạt; thiếu tải thì ghi Chưa đúng điều kiện đề bài | AI | 4.1 | 29/12/2026 |
| 🟩 | 5.11 | Sửa 8 câu Mục đích, 17 gợi ý, thêm 4 gợi ý mới (4.9) | Khớp mục 4.9 | AI | 0.10, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10 | 29/12/2026 |
| 🟩 | 5.12 | Thêm ô An toàn khi làm thật (4.10) | 47 bài khớp Phụ lục 3; đúng 8 bài có nhãn giáo viên giám sát | AI | 4.1, 0.10 | 29/12/2026 |
| 🟩 | 5.13 | Chạy lại mọi gợi ý của những bài vừa sửa | Số liệu và câu hỏi khớp kết quả chạy | AI | 5.11 | 29/12/2026. 157 gợi ý chạy lại; ghi mốc mới |

## Bước 6. Tiếng Anh (4.5)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 6.1 | Dịch mục Kiến thức, yêu cầu cần đạt, dòng Mở rộng của 52 bài | Không còn chữ tiếng Việt trong khung vàng | AI | 2.4, 2.5 | 29/12/2026. `t_stem_en.js`: khung vàng của 52 bài đủ tiếng Anh |
| 🟩 | 6.2 | Dịch chữ mới của các bài THCS đã thu gọn | Không còn chữ tiếng Việt trong phần vừa sửa, kể cả sau khi chạy | AI | 3.2, 3.3, 3.4, 3.7, 3.8 | 29/12/2026. Đủ tiếng Anh, kể cả sau khi chạy |
| 🟩 | 6.3 | Dịch chữ mới của các lỗi ở Bước 4 và Bước 5 | Không còn chữ tiếng Việt trong phần vừa sửa | AI | 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 5.12, 5.13 | 29/12/2026. Câu chấm, ô An toàn, nút Quay lại, hộp hỏi đều có bản dịch |
| 🟩 | 6.4 | L19: dịch câu Mục đích, gợi ý, kết quả sau khi chạy của 52 bài | Không còn chữ tiếng Việt khi chọn English, kể cả sau khi chạy | AI | 5.13 | 29/12/2026. `t_stem_en.js`: 52 bài, 157 gợi ý, sau khi chạy đều không còn tiếng Việt; `t_stem_moi.js` 210/210 |

## Bước 7. Kiểm thử (6)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 7.1 | So lại kết luận 52 bài và 153 gợi ý với mốc ở 1.3 | Chỉ các bài ở mục 4.7 đổi; mỗi chỗ đổi có lí do | AI | 4.1, 5.13 | 29/12/2026. Kết luận chỉ đổi ở bài 7, 11, 32, 52, đúng mục 4.7 |
| 🟩 | 7.2 | Kiểm tra hiển thị từ 390 đến 1 920 px, nền sáng, nền tối, giao diện cũ | Không cuộn ngang, không che chữ | AI | 6.1, 6.2, 6.3, 6.4 | 29/12/2026. 9 cấu hình (390 – 1 920 px, sáng, tối, giao diện mới, cũ), mỗi cấu hình 52 bài: không cuộn ngang, không tràn chữ |
| 🟩 | 7.3 | Chạy kiểm thử Thí nghiệm STEM, Thí nghiệm ảo, Mô phỏng | Không có lỗi mới; mục hỏng từ trước báo riêng | AI | 7.1, 7.2 | 29/12/2026. 105 bộ và các bộ riêng: không có lỗi mới. Mục hỏng từ trước (bản chính cũng vậy) ghi ở docs/KIEM-THU.md |

## Bước 8. Xem trước và phát hành

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 8.1 | Gửi ảnh chụp cho An Yênnn xem | Có ảnh 5 bài THCS và một số bài THPT | AI | 7.3 | 29/12/2026. Gửi 9 bài và ảnh điện thoại nền tối; gửi lại khung yêu cầu cần đạt theo mẫu mới |
| 🟩 | 8.2 | Duyệt bản xem trước | An Yênnn đồng ý | An Yênnn | 8.1 | 29/12/2026. An Yênnn yêu cầu gộp vào nhánh chính |
| 🟩 | 8.3 | Cho phép phát hành | An Yênnn đồng ý riêng cho việc này | An Yênnn | 8.2 | 29/12/2026. An Yênnn yêu cầu gộp vào nhánh chính |
| 🟩 | 8.4 | Phát hành lên trang chính | Trang chính chạy đúng phiên bản mới, bài đã lưu mở được | AI | 8.3 | 29/12/2026. Phiên bản 142. Kiểm trên trang chính: 52 bài mở được, khung yêu cầu cần đạt đúng mẫu, bài lưu từ bản 141 mở được, không có lỗi trang |

## Bước 9. Việc chờ thông tin (4.8), không chặn phát hành

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 9.1 | L24: bài 6, quy chuẩn nước sạch | Tên quy chuẩn và ngưỡng khớp văn bản gốc | AI |  | 29/12/2026. QCVN 01-1:2024/BYT, phiên bản 145. An Yênnn đã đối chiếu văn bản gốc: độ đục 2 NTU, pH 6,0 – 8,5 |

## Bước 10. Đợt 3: chuẩn bị

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 10.1 | Soạn đặc tả Tự lắp thí nghiệm kèm hình | An Yênnn duyệt | AI |  | 29/12/2026. An Yênnn duyệt theo đề xuất D1 – D5 |

## Bước 11. Đợt 3: sửa lỗi T1 – T4 (2, 5.3)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 11.1 | T1: bàn IoT thiếu cảm biến, thiết bị hoặc luật không được chấm Đạt | Ghi “Chưa đủ điều kiện để kết luận”; 52 bài giữ kết quả cũ | AI | 10.1 | 29/12/2026. Mục loi của t_stem_tulap.js, hỏng trên bản 145 |
| 🟩 | 11.2 | T3: mở bài đã lưu chỉ thay bàn của nhóm đó | Ba nhóm còn lại giữ nguyên | AI | 10.1 | 29/12/2026. Bài lưu từ bản cũ vẫn mở được |
| 🟩 | 11.3 | T4: bài tự lắp trùng tên không hiện nhầm yêu cầu cần đạt | Khung vàng lấy theo bài gốc, không theo tên | AI | 10.1 | 29/12/2026 |

## Bước 12. Đợt 3: Hoàn tác, Làm lại (5.4)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 12.1 | Hai nút, phím tắt, 50 bước mỗi nhóm | Mọi thao tác ở cột “Hoàn tác được” quay lại và làm lại đúng | AI | 11.2 | 29/12/2026. 8 loại thao tác, mỗi thao tác đúng một bước |

## Bước 13. Đợt 3: Kiểm tra trước khi chạy (5.3)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 13.1 | Thẻ cảnh báo, 32 trường hợp | Cả 32 trường hợp báo đúng; 52 bài dựng sẵn không có cảnh báo | AI | 11.1 | 29/12/2026. 52 bài mở thật: 0 cảnh báo |

## Bước 14. Đợt 3: Khai báo và giữ bài (5.1, 5.2, 5.5)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 14.1 | Hộp Thí nghiệm mới, khung mục đích, lưu cùng bài, NoteMath | Lưu, tải lại, mở lại còn đủ ba ô | AI | 11.3 | 29/12/2026. Giữ hàng chọn cấp, nhóm phía trên khung mục đích vì còn cần để đổi nhóm |
| 🟩 | 14.2 | Hỏi trước khi bỏ bài chưa lưu | Ba lựa chọn đúng ở cả ba tình huống | AI | 14.1 | 29/12/2026 |

## Bước 15. Đợt 3: tiếng Anh, hướng dẫn, kiểm thử (5.6, 7)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 15.1 | Bản tiếng Anh, cập nhật hướng dẫn sử dụng | Không sót chữ Việt ở phần mới | AI | 12.1, 13.1, 14.2 | 29/12/2026. Cập nhật docs/huong-dan, hướng dẫn lần đầu |
| 🟩 | 15.2 | Chạy toàn bộ kiểm thử | Đạt 8 tiêu chí ở mục 7 của spec | AI | 15.1 | 29/12/2026. 109 bộ. t_stem_tulap 189, t_stem_moi 213, t_stem_moc giống mốc; ba mục hỏng có từ trước, ghi ở docs/LICH-SU-PHIEN-BAN.md |

## Bước 16. Đợt 3: xem trước và phát hành

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| 🟩 | 16.1 | Gửi ảnh chụp bản thật cho An Yênnn xem | Có ảnh máy tính và điện thoại | AI | 15.2 | 29/12/2026. Gửi trong phiên làm việc |
| 🟩 | 16.2 | Duyệt và cho phép phát hành | An Yênnn đồng ý riêng cho việc này | An Yênnn | 16.1 | 29/12/2026. An Yênnn: “Phát hành bản 146” |
| 🟩 | 16.3 | Phát hành lên trang chính | Trang chính chạy đúng phiên bản mới | AI | 16.2 | 29/12/2026. Thử trên trang chính ở 1366 và 390 px: 18 / 18 mục đạt |

## Quy tắc cập nhật (cho AI)

1. Trước khi làm: đổi ô thành 🟨 rồi lưu lên repo, để An Yênnn thấy AI đang làm gì.
2. Làm xong: chỉ đổi thành 🟩 khi đã đạt đúng cột “Xong khi”; ghi ngày và kết quả kiểm thử vào Ghi chú.
3. Phát hiện việc chưa có trong bảng: thêm dòng 🟦 vào đúng bước, ghi vì sao cần. Bắt đầu làm thì đổi thành 🟨, xong thì 🟩.
4. Không làm tiếp được: đổi thành 🟥, ghi vì sao và cần ai. Báo An Yênnn ngay.
5. Việc của An Yênnn chỉ đổi thành 🟩 khi An Yênnn đã trả lời.
6. Sửa bảng xong thì chạy `python3 plat/tools/roadmap.py stem`: công cụ tính lại phần tổng hợp, báo lỗi ghi sai và tạo `roadmap.html`. Sau đó cập nhật trang xem của An Yênnn bằng tệp này: https://claude.ai/artifact/FB9ggJRTUJ2USDszCg2KuM
