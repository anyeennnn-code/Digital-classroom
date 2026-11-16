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
| 6. Kiểm thử | `tests/t_calc_link.mjs` (11), `tests/t_calc_link.js` (24; bản sao tạm mở cổng cho origin máy chủ kiểm thử, áp bản vá Phương trình) | Xong |
| 7. Phương trình → ToánPad | Phòng Học Số xong (phiên bản 52); bản vá cho BITEX `emulator580-xuat-phuong-trinh.patch` | **Chờ BITEX** đưa bản vá vào repo |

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

## Phương trình (16/11/2026)

Giáo viên yêu cầu gửi mode Phương trình (MENU → Equation/Func) sang ToánPad để vẽ đồ thị. Cổng của BITEX (681e677) chưa xuất mode này nên cần BITEX thêm `exportData()` cho handler Phương trình.

- **Bản vá cho BITEX**: `docs/may-tinh/emulator580-xuat-phuong-trinh.patch` (một commit, dùng `git am`): `engine.js` thêm `exportData()` trong `createEquationHandler` (kiểu, hệ số đã đăng ký; ở màn hình nghiệm thêm nghiệm `{label, re, im}` và đỉnh / cực trị `{kind, x, y}`; `message` khi hệ suy biến hoặc không có nghiệm thực); `bridge.js` thêm `'equation'` vào `features`; `bridge.test.js` 4 ca (bậc 2, bậc 2 nghiệm phức, bậc 3 có cực trị, hệ 2 ẩn và hệ vô nghiệm); `docs/CONG-XUAT-DU-LIEU.md` mục Phương trình. `node --test bridge.test.js` 15/15; `node run-tests.js` vẫn 4 FAIL Solve có sẵn từ trước (không liên quan). Định dạng giữ `v: 1` vì chỉ thêm mode, không đổi dữ liệu mode cũ. Nhánh `xuat-phuong-trinh` trong bản clone `/home/user/bitexedu/emulator580`, **chưa đẩy lên** (phiên làm việc chỉ có quyền đọc repo của BITEX).
- **Phòng Học Số** (`calc/link.js`, `plan`): đa thức bậc 2–4 → Đồ thị `y = đa thức` (hệ số viết gọn, vd. `x^2-3x+2`), các điểm nghiệm thực trên Ox, đỉnh parabol (bậc 2) hoặc cực đại – cực tiểu (bậc 3); chưa bấm giải thì chỉ có đường và nhắc bấm = rồi gửi lại. Hệ 2 ẩn → hai đường thẳng dạng `x+y=3` (cả đường thẳng đứng) và giao điểm. Hệ 3 ẩn → Hình không gian, hình trống mới: mặt phẳng (P), (Q), (R) và giao điểm I (`{toanpad:'solid', fresh, cmds}`, `solidImport` trong `toanpad/src/05b_oxyz.js`, hoàn tác được về hình trước). Hệ vô nghiệm / vô số nghiệm: vẫn vẽ, không có giao điểm, báo rõ. Hệ 4 ẩn: báo không vẽ được. Bản giả lập chưa có bản vá: báo “Bản giả lập hiện tại chưa xuất dữ liệu Phương trình…”.
- ToánPad – Đồ thị tối đa 8 dòng: nhận số liệu mới mà thiếu chỗ thì bỏ các dòng cũ nhất trước (trước đây `addFunc` bỏ dòng mới nhất nên lần gửi sau mất điểm).
- 16/11/2026: BITEX đã tải tệp bản vá lên repo (commit `7d1cfa8`, `docs/emulator580-xuat-phuong-trinh.patch`) nhưng **chưa áp vào mã** (`engine.js`, `bridge.js` không đổi). Đồng bộ lên `7d1cfa8`: các tệp bản giả lập giống hệt bản 681e677, chỉ `NGUON.json` đổi số commit; mode Phương trình vẫn chưa xuất được. BITEX cần chạy `git am docs/emulator580-xuat-phuong-trinh.patch` (hoặc `git apply`) rồi commit.
- **Khi BITEX đưa bản vá vào repo**: `BITEX_EXPORT_ORIGINS='https://557b50d1-da9b-4161-a92c-fc68e415b0e7.frame.claudeusercontent.com' python3 tools/emu_sync.py fx580vnx` → `python3 build.py` → `node tests/t_calc_link.js` (tự bỏ bước áp bản vá khi `bridge.js` đã có `'equation'`) → xuất bản.

## Giới hạn

- Biểu thức có Σ, ∫, d/dx, Ans, biến nhớ, hằng số khoa học, hàm hyperbolic ngược: chỉ gửi số liệu (các điểm, giá trị), không vẽ lại đường; trang báo rõ.
- Ma trận, vectơ, bất phương trình, phân phối, Base-N: chưa gửi (cổng trả `unsupported`). Phương trình: chờ BITEX (xem trên).
