# R4 – Điều tra thứ tự vẽ xa → gần của Cấu trúc phân tử

Ngày 07/12/2026. Theo mục R4 của `docs/ve-3d/SPEC.md` (giáo viên chọn Q6: chỉ điều tra, sửa khi vượt ngưỡng).

## Kết luận

**Không có ca nào vượt ngưỡng 0,5 %** trong 1 908 hình (53 phân tử thư viện × 3 kiểu vẽ × 12 góc nhìn). Theo R4.2: **không sửa** `phantu/render.js`.

Ca xấu nhất: fructose (mạch hở), kiểu que, góc nhìn quay 270° và nghiêng −50°, **0,47 %** diện tích phân tử (45 điểm ảnh). Hai nguyên tử H của nhóm −CH₂− gần như trùng nhau trên hình; một nửa liên kết C–H được vẽ đè lên quả cầu H kia, mà theo không gian thì quả cầu đó gần người nhìn hơn. Cả hai cùng màu trắng nên mắt gần như không thấy.

| Ảnh | Nội dung |
|---|---|
| `r4/ca-xau-nhat.png` | Hình như trang vẽ (400 × 400 px) |
| `r4/ca-xau-nhat-to-do.png` | Cùng hình, điểm ảnh vẽ sai thứ tự tô đỏ |
| `r4/ca-xau-nhat-phong-to.png` | Phóng to 4 lần chỗ sai: trái là hình thật, phải là hình có tô đỏ |

## Cách đo (`plat/tests/t_phantu_thutu.mjs`)

- Chạy **đúng mã `render.js`** trong Node với một canvas giả. Canvas giả ghi lại từng nét theo thứ tự vẽ: đĩa của nguyên tử, nét của nửa liên kết, cả vệt sáng.
- Tô từng điểm ảnh hai lần:
  - theo thứ tự trang vẽ: nét vẽ sau cùng phủ điểm ảnh là “chủ” của điểm đó;
  - theo độ sâu thật: mặt cầu của nguyên tử, ống trụ của liên kết; phần gần người nhìn nhất là chủ.
- Điểm ảnh có hai chủ khác nhau là vẽ sai thứ tự. Cách này so “ai được vẽ”, không so màu, nên không bị ảnh hưởng bởi tô bóng, vệt sáng (spec ghi so màu; so chủ là cách chặt hơn).
- Điểm ảnh sai chia 3 loại:

| Loại | Là gì | Lớn nhất | Có tính vào ngưỡng |
|---|---|---|---|
| Chồng nhau | Hai phần không liền nhau, ví dụ nửa liên kết dài đi qua phía trước một nguyên tử ở xa. Đây là lỗi R4 nêu | 0,47 % (2 hình kiểu que có, 1 906 hình bằng 0) | Có |
| Chỗ nối | Quả cầu và que của chính nó; hai nửa liên kết gặp nhau ở một nguyên tử; hai quả cầu của hai nguyên tử liên kết với nhau | que – bi 4,49 %, que 54,8 % (H₂), đặc 35,4 % | Không |
| Cầu lồng nhau | Hai quả cầu không liên kết nhưng cắt nhau trong không gian (kiểu đặc) | 4,30 % | Không |

“Chỗ nối” lớn ở kiểu que vì quả cầu ở đầu que được vẽ đè lên que của chính nó khi que hướng về phía người nhìn. Quả cầu và que cùng bán kính, cùng màu, nên không nhìn thấy. Ở kiểu đặc, trang vẽ trọn quả cầu có tâm gần hơn, trong khi hình thật có đường giao của hai quả cầu. Cả hai là đặc điểm của thuật toán họa sĩ, ai dùng thuật toán này cũng gặp. Muốn hết phải vẽ theo từng điểm ảnh (bộ đệm độ sâu), trái với quyết định giữ Canvas2D. Không thuộc phạm vi R4.

## Bản sửa thử (`--sua`, không đưa vào mã)

Chia mỗi nửa liên kết thành 2 khúc khi sắp thứ tự (cách sửa R4.2 đề xuất):

| | Chồng nhau, lớn nhất | Chỗ nối, kiểu que – bi |
|---|---|---|
| Hiện tại | 0,47 % | 4,49 % |
| Sửa thử | 0 % | 6,73 % |

Bản sửa xóa được 2 ca nhỏ dưới ngưỡng nhưng làm chỗ nối của kiểu que – bi (kiểu mặc định) tệ hơn. Đây thêm một lí do để không sửa.

## Kiểm thử chặn lỗi về sau

`node tests/t_phantu_thutu.mjs` (khoảng 20 giây) trả mã lỗi khi có hình vượt ngưỡng. Đã thêm vào trường `tests` của `phantu/module.json`; sửa `render.js` thì chạy lại.

Tùy chọn của lệnh:
- `--k <mã>`: chỉ đo một phân tử;
- `--json <tệp>`: ghi số liệu từng hình;
- `--mask <tệp.pgm>`: ghi ảnh điểm ảnh sai của ca xấu nhất;
- `--sua`: đo bản sửa thử.

Ngoài phạm vi đã đo: tinh thể, phức chất (chế độ Tinh thể – phức chất), cặp electron không liên kết (bán trong suốt).
