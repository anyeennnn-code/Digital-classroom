# Việc còn lại của Phòng Học Số

Cập nhật ngày 16/11/2026, sau phiên bản 52, theo quyết định của giáo viên. Sửa tệp này mỗi khi xong hoặc bỏ một việc.

## 1. Đang chờ BITEX

| # | Việc | Hiện trạng | Ưu tiên |
|---|---|---|---|
| 1.1 | Cổng xuất dữ liệu cho nút “Gửi sang ToánPad” | Xong phía kỹ thuật (phiên bản 51): bản giả lập đã đóng gói với origin của trang `https://557b50d1-da9b-4161-a92c-fc68e415b0e7.frame.claudeusercontent.com`. Giáo viên đã thử trên trang thật: chạy được (16/11/2026). **Còn:** báo BITEX địa chỉ trang đã khai báo (tài liệu BITEX: origin “được BITEX phê duyệt”) | Trung bình |
| 1.2 | Gửi Phương trình, Bất phương trình sang ToánPad | Chạy trên trang (phiên bản 53), bản giả lập đóng gói từ nhánh `xuat-phuong-trinh-bat-phuong-trinh` của bản clone. **Còn:** đẩy nhánh lên repo BITEX — bị từ chối vì chưa cài Claude GitHub App cho `bitexedu` (chủ repo cài) hoặc kết nối lại GitHub; hoặc BITEX tự `git am docs/may-tinh/emulator580-xuat-phuong-trinh-bat-phuong-trinh.patch` | Trung bình |
| 1.3 | Nhánh `cong-xuat-du-lieu` (1 commit) trong bản clone `/home/user/bitexedu/emulator580` | Không cần nữa: BITEX đã tự đưa cổng vào repo | Bỏ |

## 2. Chờ giáo viên đưa phương án

| # | Việc | Ghi chú |
|---|---|---|
| 2.1 | Kiểm tra thao tác trên Giả lập máy tính (chế độ tự do, chấm từng phím, chỉ vị trí sai, hướng dẫn sửa) | **Giáo viên chọn phương án A (16/11/2026)**: BITEX mở rộng cổng + bộ kiểm tra trong Phòng Học Số. Chưa làm. Đã xác nhận mọi phím của bản giả lập đi qua một chỗ (`handleKeyPress` trong `ui.js`) nên ghi nhật ký phím được. Bước: (1) giáo viên chốt 5 câu hỏi (loại bài, cách tạo đáp án mẫu, thế nào là đúng, nơi dùng, có tính điểm không); (2) viết đặc tả mở rộng cổng (nhật ký phím kèm trạng thái máy sau mỗi phím, lỗi, lệnh tô sáng / bấm lại thao tác mẫu); (3) làm bản vá cho BITEX (cần quyền đẩy hoặc BITEX `git am`); (4) bộ kiểm tra, giao diện, kiểm thử trong Phòng Học Số |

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
