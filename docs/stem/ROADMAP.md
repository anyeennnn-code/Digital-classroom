# Bảng việc: Thí nghiệm STEM – môn chính, môn liên quan, yêu cầu cần đạt, phần Mở rộng

Theo [SPEC-MON-LOP-MO-RONG.md](SPEC-MON-LOP-MO-RONG.md), An Yênnn duyệt ngày 28/12/2026. Số trong ngoặc là mục của spec.

<!-- TONG-HOP: phần này do plat/tools/roadmap.py ghi, không sửa tay -->

Cập nhật 15:47 ngày 28/12/2026. Đã xong **4 / 30 việc**.

- 🟨 **AI đang làm:** chưa có việc nào
- **Chờ An Yênnn:** **0.5** Xem lại phần môn chính, môn liên quan
- **AI làm được tiếp ngay:** chưa có, phải chờ việc ở dòng trên
- 🟥 **Kẹt:** không có

| Bước | Nội dung | ⬜ Chưa làm | 🟨 Đang làm | 🟩 Xong | 🟦 Thiếu | 🟥 Kẹt | Tiến độ |
|---|---|--:|--:|--:|--:|--:|---|
| 0 | Chuẩn bị | 2 | 0 | 4 | 0 | 0 | 🟩🟩🟩🟩⬜⬜ |
| 1 | Gộp nhánh chính vào nhánh STEM | 3 | 0 | 0 | 0 | 0 | ⬜⬜⬜ |
| 2 | Môn chính, môn liên quan, yêu cầu cần đạt, dòng Mở rộng (4.1 – 4.3) | 5 | 0 | 0 | 0 | 0 | ⬜⬜⬜⬜⬜ |
| 3 | Thu gọn phần khó ở 5 bài THCS (4.4) | 7 | 0 | 0 | 0 | 0 | ⬜⬜⬜⬜⬜⬜⬜ |
| 4 | Tiếng Anh (4.5) | 2 | 0 | 0 | 0 | 0 | ⬜⬜ |
| 5 | Kiểm thử (6) | 3 | 0 | 0 | 0 | 0 | ⬜⬜⬜ |
| 6 | Xem trước và phát hành | 4 | 0 | 0 | 0 | 0 | ⬜⬜⬜⬜ |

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
| 🟩 | 0.1 | Đối chiếu 52 bài với 7 chương trình môn học | Mỗi ý kiến thức có căn cứ hoặc ghi rõ không có | AI |  | 28/12/2026. 265 ý: 173 trong chương trình, 69 mở rộng, 23 không có |
| 🟩 | 0.2 | Soạn spec, có hình minh họa và nội dung 52 bài | Gửi An Yênnn bản Word và bản .md | AI | 0.1 | 28/12/2026 |
| 🟩 | 0.3 | Duyệt spec và 4 điểm C1 – C4 | An Yênnn đồng ý | An Yênnn | 0.2 | 28/12/2026. Theo cả 4 phương án đề xuất |
| 🟩 | 0.4 | Bổ sung môn chính và đủ các môn liên quan của 52 bài vào spec | Mỗi môn có câu trong chương trình làm căn cứ | AI | 0.3 | 28/12/2026. An Yênnn yêu cầu; căn cứ ở Phụ lục 2 của spec |
| ⬜ | 0.5 | Xem lại phần môn chính, môn liên quan | An Yênnn đồng ý | An Yênnn | 0.4 |  |
| ⬜ | 0.6 | Cho phép bắt đầu làm | An Yênnn trả lời “bắt đầu” | An Yênnn | 0.5 |  |

## Bước 1. Gộp nhánh chính vào nhánh STEM

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| ⬜ | 1.1 | Gộp nhánh chính, xử lí các tệp xung đột | Dựng được trang; thay đổi mới của nhánh chính và của STEM đều còn đủ | AI | 0.6 | Ngày 28/12/2026 có 6 tệp xung đột |
| ⬜ | 1.2 | Đánh lại số phiên bản cho đợt 1 và đợt 2 của STEM | Không trùng số nào của nhánh chính | AI | 1.1 | Nhánh chính đã tới phiên bản 139 |
| ⬜ | 1.3 | Ghi kết quả kiểm thử và ảnh chụp trước khi sửa | Có mốc để so: kết luận của 52 bài và 153 gợi ý | AI | 1.1 |  |

## Bước 2. Môn chính, môn liên quan, yêu cầu cần đạt, dòng Mở rộng (4.1 – 4.3)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| ⬜ | 2.1 | Khung vàng hiện được Môn chính, Môn liên quan, Mở rộng | Giống Hình 1 của spec; Thí nghiệm ảo không đổi | AI | 1.3 |  |
| ⬜ | 2.2 | Đưa nội dung 24 bài THCS vào trang | Khớp Phụ lục; không bài nào ghi lớp 10 – 12 | AI | 2.1 |  |
| ⬜ | 2.3 | Đưa nội dung 28 bài THPT vào trang | Khớp Phụ lục; chuyên đề ghi rõ | AI | 2.1 |  |
| ⬜ | 2.4 | Công cụ so câu yêu cầu cần đạt với thư mục References | Mọi câu khớp nguyên văn | AI | 2.2, 2.3 |  |
| ⬜ | 2.5 | Nhãn màu của mọi môn trên thẻ ở danh mục | 52 thẻ đủ môn, môn chính đứng đầu, không tràn chữ | AI | 2.2, 2.3 |  |

## Bước 3. Thu gọn phần khó ở 5 bài THCS (4.4)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| ⬜ | 3.1 | Mục Phần mở rộng dùng chung, đóng sẵn, bấm thì mở | Chỉ có ở cấp THCS; dùng được bằng bàn phím | AI | 1.3 |  |
| ⬜ | 3.2 | Bài 3, Tua-bin gió mini thắp đèn | Hệ số Cp, giới hạn Betz nằm trong Phần mở rộng | AI | 3.1 |  |
| ⬜ | 3.3 | Bài 5, Hộp cách âm cho máy bơm bể cá | Định luật khối lượng nằm trong Phần mở rộng | AI | 3.1 |  |
| ⬜ | 3.4 | Bài 19, Cầu que kem chịu tải | Giống Hình 2 của spec; kết luận Đạt / Chưa đạt không đổi | AI | 3.1 |  |
| ⬜ | 3.5 | Bài 29, Robot dừng trước vật cản | Ô chỉnh Kp nằm trong Phần mở rộng | AI | 3.1 |  |
| ⬜ | 3.6 | Bài 36, Phân loại rác bằng camera AI | Hiện số ảnh đúng, sai, chưa chắc trong 120 ảnh; kết luận không đổi | AI | 3.1 |  |
| ⬜ | 3.7 | Bài đã lưu có Kp hoặc ngưỡng tin cậy khác giá trị gốc | Giữ đúng giá trị, Phần mở rộng mở sẵn | AI | 3.5, 3.6 |  |

## Bước 4. Tiếng Anh (4.5)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| ⬜ | 4.1 | Dịch môn chính, môn liên quan, yêu cầu cần đạt, dòng Mở rộng của 52 bài | Không còn chữ tiếng Việt trong khung vàng | AI | 2.4, 2.5 |  |
| ⬜ | 4.2 | Dịch chữ mới của 5 bài THCS | Không còn chữ tiếng Việt trong phần vừa sửa, kể cả sau khi chạy | AI | 3.2, 3.3, 3.4, 3.7 |  |

## Bước 5. Kiểm thử (6)

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| ⬜ | 5.1 | So kết luận 52 bài và 153 gợi ý với mốc ở 1.3 | Không kết luận nào đổi | AI | 2.4, 3.2, 3.3, 3.4, 3.7 |  |
| ⬜ | 5.2 | Kiểm tra hiển thị từ 390 đến 1 920 px, nền sáng, nền tối, giao diện cũ | Không cuộn ngang, không che chữ | AI | 4.1, 4.2 |  |
| ⬜ | 5.3 | Chạy kiểm thử Thí nghiệm STEM, Thí nghiệm ảo, Mô phỏng | Không có lỗi mới; mục hỏng từ trước báo riêng | AI | 5.1, 5.2 |  |

## Bước 6. Xem trước và phát hành

| Ô | Mã | Việc | Xong khi | Ai làm | Cần trước | Ghi chú |
|---|---|---|---|---|---|---|
| ⬜ | 6.1 | Gửi ảnh chụp cho An Yênnn xem | Có ảnh 5 bài THCS và một số bài THPT | AI | 5.3 |  |
| ⬜ | 6.2 | Duyệt bản xem trước | An Yênnn đồng ý | An Yênnn | 6.1 |  |
| ⬜ | 6.3 | Cho phép phát hành | An Yênnn đồng ý riêng cho việc này | An Yênnn | 6.2 | Phát hành sẽ đưa cả đợt 1 và đợt 2 của STEM lên trang chính |
| ⬜ | 6.4 | Phát hành lên trang chính | Trang chính chạy đúng phiên bản mới, bài đã lưu mở được | AI | 6.3 |  |

## Quy tắc cập nhật (cho AI)

1. Trước khi làm: đổi ô thành 🟨 rồi lưu lên repo, để An Yênnn thấy AI đang làm gì.
2. Làm xong: chỉ đổi thành 🟩 khi đã đạt đúng cột “Xong khi”; ghi ngày và kết quả kiểm thử vào Ghi chú.
3. Phát hiện việc chưa có trong bảng: thêm dòng 🟦 vào đúng bước, ghi vì sao cần. Bắt đầu làm thì đổi thành 🟨, xong thì 🟩.
4. Không làm tiếp được: đổi thành 🟥, ghi vì sao và cần ai. Báo An Yênnn ngay.
5. Việc của An Yênnn chỉ đổi thành 🟩 khi An Yênnn đã trả lời.
6. Sửa bảng xong thì chạy `python3 plat/tools/roadmap.py stem`: công cụ tính lại phần tổng hợp, báo lỗi ghi sai và tạo `roadmap.html`. Sau đó cập nhật trang xem của An Yênnn bằng tệp này: https://claude.ai/artifact/FB9ggJRTUJ2USDszCg2KuM
