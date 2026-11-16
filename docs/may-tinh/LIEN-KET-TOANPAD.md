# Liên kết Giả lập máy tính với ToánPad

Ngày 10/11/2026 (phiên bản 42). Giáo viên chọn hướng (a): **BITEX thêm cổng xuất dữ liệu vào repo `bitexedu/emulator580`**; Phòng Học Số chỉ đọc dữ liệu qua cổng đó, không đọc trạng thái bên trong bản giả lập. Gửi bảng giá trị sang ToánPad thì **vẽ cả đường f(x) lẫn các điểm**.

## Tình trạng

| Giai đoạn | Nội dung | Tình trạng |
|---|---|---|
| 1. Dạng dữ liệu trao đổi | `CONG-XUAT-DU-LIEU.md` (phiên bản định dạng `v: 1`) | Xong |
| 2. Cổng xuất trên bản giả lập | BITEX đã đưa vào repo (PR #1, commit `681e677`): `bridge.js`, `engine.exportData`, lệnh `hello`; cổng chỉ mở cho origin khai báo lúc đóng gói (`BITEX_EXPORT_ORIGINS`) | Xong phía BITEX; Phòng Học Số đã đồng bộ (phiên bản 50) và khai báo origin của trang trên claude.ai `https://557b50d1-da9b-4161-a92c-fc68e415b0e7.frame.claudeusercontent.com` (phiên bản 51) |
| 3. Chuyển cách viết | `plat/modules/calc/link.js` (`EMU_LINK.toTP`, `plan`): log cơ số, log10, căn, lượng giác theo độ/grad đổi về radian | Xong |
| 4. Nút Gửi sang ToánPad | Thanh của Giả lập máy tính; ToánPad nhận `graphData` (đường f, g và các điểm, khung nhìn vừa điểm), `stat` (một biến, hai biến, dạng hồi quy), `cas` (biểu thức) | Xong |
| 5. Hiển thị song song | Trong NoteMath, gửi từ khung Máy tính thì khung bên cạnh chuyển sang ToánPad | Xong |
| 6. Kiểm thử | `tests/t_calc_link.mjs` (7), `tests/t_calc_link.js` (17, áp bản vá vào bản sao tạm) | Xong |

Khi bản giả lập đang dùng chưa có cổng, nút vẫn hiện; bấm thì báo “Bản giả lập này chưa hỗ trợ gửi số liệu sang ToánPad (cần bản cập nhật của BITEX)”.

## Khai báo origin (bắt buộc để nút chạy trên claude.ai)

Cổng của BITEX mặc định tắt và chỉ trả lời trang có origin nằm trong danh sách khai báo lúc đóng gói. Khi chưa khai báo, bấm Gửi sang ToánPad sẽ báo “cổng xuất dữ liệu của BITEX chưa mở cho địa chỉ của trang này” kèm **địa chỉ trang** (origin). Lấy địa chỉ đó rồi đóng gói lại:

```
BITEX_EXPORT_ORIGINS='https://…' python3 tools/emu_sync.py fx580vnx
```

Tài liệu của BITEX ghi danh sách này là các origin “được BITEX phê duyệt”, nên báo BITEX địa chỉ đã khai báo. Danh sách đang dùng ghi ở `plat/modules/calc/emu/fx580vnx/NGUON.json` (mục `exportOrigins`).

Origin đang khai báo (16/11/2026): `https://557b50d1-da9b-4161-a92c-fc68e415b0e7.frame.claudeusercontent.com` (origin của artifact Phòng Học Số; mỗi artifact có origin riêng, không đổi khi xuất bản lại cùng đường dẫn). Lần sau đồng bộ bản giả lập phải đặt lại biến này, nếu không cổng sẽ tắt.

## Việc của BITEX (đã xong 11/11/2026)

Trong repo `emulator580`: `git am emulator580-cong-xuat-du-lieu.patch` (hoặc chép tay theo bản vá), chạy `node --test bridge.test.js`, `node run-tests.js`, `node check-engine-isolation.js` (bản vá không đổi kết quả hai lệnh sau: 4 FAIL Solve có sẵn trước đó, isolation 0 FAIL).

## Sau khi BITEX cập nhật

Trong `plat`: `python3 tools/emu_sync.py fx580vnx` → `python3 build.py` → `node tests/t_calc_emu.js`, `node tests/t_calc_link.js` → xuất bản. Có thể bỏ bước áp bản vá trong `t_calc_link.js` khi bản giả lập đã có `bridge.js`.

## Giới hạn

- Biểu thức có Σ, ∫, d/dx, Ans, biến nhớ, hằng số khoa học, hàm hyperbolic ngược: chỉ gửi số liệu (các điểm, giá trị), không vẽ lại đường; trang báo rõ.
- Ma trận, vectơ, phương trình, bất phương trình, phân phối, Base-N: chưa gửi (cổng trả `unsupported`).
