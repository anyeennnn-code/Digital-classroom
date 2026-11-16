# Việc còn lại của Phòng Học Số

Cập nhật ngày 13/11/2026, sau phiên bản 49, theo quyết định của giáo viên. Sửa tệp này mỗi khi xong hoặc bỏ một việc.

## 1. Đang chờ BITEX

| # | Việc | Hiện trạng | Ưu tiên |
|---|---|---|---|
| 1.1 | Cổng xuất dữ liệu cho nút “Gửi sang ToánPad” | BITEX đã đưa cổng vào repo (commit `681e677`), Phòng Học Số đã đồng bộ và kiểm thử (phiên bản 50). **Còn: khai báo origin của trang trên claude.ai** khi đóng gói (`BITEX_EXPORT_ORIGINS`, xem `docs/may-tinh/LIEN-KET-TOANPAD.md`): giáo viên bấm Gửi sang ToánPad trên trang thật, gửi lại “Địa chỉ trang” trong thông báo; báo BITEX địa chỉ này | Cao |
| 1.2 | Gửi ma trận, vectơ, phương trình, bất phương trình, phân phối, Base-N sang ToánPad | Chưa hỗ trợ (cổng trả `unsupported`) | Thấp, làm sau 1.1 |
| 1.3 | Nhánh `cong-xuat-du-lieu` (1 commit) trong bản clone `/home/user/bitexedu/emulator580` | Không cần nữa: BITEX đã tự đưa cổng vào repo | Bỏ |

## 2. Chờ giáo viên đưa phương án

| # | Việc | Ghi chú |
|---|---|---|
| 2.1 | Kiểm tra thao tác trên Giả lập máy tính (chế độ tự do, chấm từng phím, chỉ vị trí sai, hướng dẫn sửa) | Giáo viên sẽ đưa phương án sau. Đã phân tích: cần BITEX mở rộng cổng (nhật ký phím, biểu thức dạng cây có vị trí, lỗi có vị trí, trạng thái máy; nên có lệnh tô sáng chỗ sai, bấm lại thao tác mẫu). Phương án A (cổng BITEX + bộ kiểm tra trong Phòng Học Số) được khuyên; B (đọc trực tiếp trang giả lập) chỉ để làm thử; C (tự viết lại bộ hiểu phím) không khuyên; D (BITEX làm trong máy giả lập) |

## 3. Cần kiểm tra thực tế

| # | Việc | Ưu tiên |
|---|---|---|
| 3.3 | Phát đề cho lớp thật qua Phiếu học tập (giáo viên phát, học sinh làm bằng tài khoản khác, đề có hình) — mới thử bằng giả lập `window.claude` | Cao |
| 3.4 | Dùng thử trên iPad (Safari), bút cảm ứng — mới thử bằng Chrome | Trung bình |

## 4. Rủi ro kỹ thuật

| # | Việc | Ưu tiên |
|---|---|---|
| 4.1 | `build.ps1` chưa chạy thử lần nào từ phiên bản 10 (máy dựng không có PowerShell), dù build.py đã đổi nhiều | Cao nếu giáo viên tự dựng trên Windows |
| 4.2 | Đề Soạn đề chỉ lưu trên máy đang soạn (IndexedDB); đổi máy hoặc xóa dữ liệu trình duyệt là mất; “Mở đề gốc” chỉ chạy trên máy đã soạn | Cao |
| 4.3 | Đáp án nằm trong dữ liệu phiếu (`sheets`) mà học sinh đọc được; giao diện chỉ hiện sau khi nộp | Trung bình (cao nếu dùng phiếu để kiểm tra lấy điểm) |
| 4.4 | Chưa đo hiệu năng Soạn đề với đề lớn (50 câu, 20 hình, 200 công thức; đặc tả: Word < 5 giây, PDF < 10 giây) | Trung bình |
| 4.5 | Bản dự phòng khi tải lại trang của Soạn đề không chứa nổi đề rất nhiều ảnh (quá dung lượng localStorage) | Thấp |
| 4.6 | Số mục kiểm thử ghi trong CLAUDE.md lệch thực tế vài chỗ (vd. `t_video.js` ghi 21, chạy ra 18, đều đạt) | Thấp |

## 5. Tính năng còn thiếu một phần

| # | Việc | Ưu tiên |
|---|---|---|
| 5.3 | PDF chữ thật: chép chữ trong công thức còn bị tách (“x 2”, “vớ i”); chữ thường chép đủ | Thấp |
| 5.4 | Tiếng Anh: chưa dịch nội dung bài giảng, câu hỏi Phiếu học tập, chữ vẽ trên bàn thí nghiệm, câu nhận xét có số liệu, thẻ mục tiêu – yêu cầu cần đạt | Thấp |

## Đã xong hoặc đã quyết định không làm (13/11/2026)

- 2.2 Không mở Thí nghiệm ảo ở khung bên phải NoteMath (khung chỉ có ToánPad, Máy tính).
- 2.3 Đã xóa hẳn artifact cũ “Phòng Học Số – không có máy tính” (`Kh2uYCvRN6VKBnVCA3gnyd`); chỉ còn một bản Phòng Học Số.
- 3.1 Tệp Word của Soạn đề: giáo viên đã mở bằng Microsoft Word, đạt.
- 3.2 PDF chữ thật: giáo viên đã kiểm tra, đạt.
- 3.5 Đề mẫu `plat/tests/fixtures/de-mau-2025.txt`: giáo viên đã kiểm tra, dùng tiếp.
- 3.6 Yêu cầu cần đạt của Thí nghiệm ảo, STEM: giáo viên đã đối chiếu, đạt.
- 5.1 NoteMath không cần nhập tệp Word.
- 5.2 NoteMath không cần quay bài giảng có tiếng.
- 5.5 Giao diện tiếng Anh và nút “Cài ngay”, “Gửi góp ý” của bản giả lập BITEX: bỏ qua.
