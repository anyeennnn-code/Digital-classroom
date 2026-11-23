# Mô phỏng viết mới (giai đoạn 6) – tiến độ

Đặc tả: `docs/mo-phong/DAC-TA.md` (giáo viên gửi ngày 23/11/2026). Mỗi mục viết mới chạy trên khung chung `MPS2`
(`plat/modules/mophonghientuong/shell.js`), không dùng bàn thí nghiệm cũ, không dùng db, không có chức năng giáo viên,
không có nút ToánPad / Giả lập máy tính khi `PHS_FLAGS` tắt.

## Khung chung (`window.MPS2`)

- 9 vùng: 1 câu hỏi hiện tượng + yêu cầu cần đạt; 2 sân khấu vĩ mô | biểu diễn thứ hai (vi mô, phân tích, năng lượng, bảng tần số…);
  3 thanh thời gian (Chạy / Dừng, Bước, Đặt lại, ×¼ ×1 ×2, tem “Chậm / Nhanh n lần so với thực tế”); 4 bảng điều khiển (min · mặc định · max,
  khóa ở chế độ Dự đoán trước tới khi chọn dự đoán); 5 số đo, đồ thị, bảng các lần ghi, quét tham số, Sao chép bảng (cột cách bằng tab),
  “Số liệu từ mô hình, không có sai số đo.”; 6 thẻ mô hình; 7 giải thích + quan niệm sai thường gặp; 8 Nhận định – Bằng chứng – Lập luận
  (mở khi đã ghi ≥ 3 trạng thái); 9 “Mô hình này bỏ qua…” (Toán: “Giả thiết của bài”).
- 3 màn: Quan sát (ẩn thẻ mô hình và khung lập luận) → Giải thích (bật biểu diễn thứ hai, kí hiệu) → Vận dụng (tình huống thực tế, bảng số liệu, câu hỏi).
- 2 chế độ: Khám phá tự do / Dự đoán trước (chọn dự đoán → ghi đủ số trạng thái → Kiểm tra dự đoán).
- 4 cấp biểu diễn bật / tắt riêng: Hiện tượng (vĩ mô), biểu diễn thứ hai, Kí hiệu, Đồ thị.
- 3 kiểu thời gian: liên tục (`cont`), theo lượt (`gen`); kiểu theo giai đoạn (`stage`) dùng cho các mục sau.
- Lưu cấu hình vào “Mô phỏng đã lưu” (`phs.mophong.saved`, bản `v2:1` kèm tham số, bản ghi, lập luận; tối đa 40), nhớ bài đang mở (`phs.mophong.last`).
- Chụp vào NoteMath: ảnh các sân khấu đang hiện + chú thích (số đo, các lần ghi, lập luận), nguồn `{app:'mophong', id, cfg}`; “Mở lại ở Mô phỏng” mở đúng bài, đúng tham số.
- Toàn màn hình bằng lớp CSS (`.mp2-full`), Esc thoát. 400 px: các vùng xếp 1-2-3-4-7-5-6-8-9.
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
