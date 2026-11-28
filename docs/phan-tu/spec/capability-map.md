# Capability Map: Phân hệ “Cấu trúc phân tử” (Phòng Học Số)

*Lập ngày 28/11/2026 từ `ke-hoach-cau-truc-phan-tu.md` (bản chốt 25/11/2026). Trạng thái: **chờ giáo viên duyệt**.*

Bản đồ này là mục lục của mọi spec trong `spec/`. Mỗi module tương ứng một đợt trong kế hoạch, một phiên bản, một nhánh git và một lần duyệt. Mã module là cố định, không đổi tên giữa chừng.

| Mã module | Đợt / phiên bản | Trách nhiệm | Phụ thuộc | Spec | Tình trạng |
|---|---|---|---|---|---|
| `xem` | 1 / 102 | Khung phân hệ, dữ liệu nguyên tố, mô hình phân tử, hình học, thư viện 53 phân tử, bộ vẽ Canvas2D, chế độ Xem, tải / lưu / mở tệp, NoteMath | — | [SPEC-chung.md](SPEC-chung.md) (mô tả phần đã có) | **Xong**, đã gộp PR #2, đã xuất bản |
| `dung-sua` | 2 / 103 | Chế độ Dựng: thêm / xóa / thay nguyên tử, liên kết và bậc, điện tích, tự thêm H, làm đẹp, kiểm tra cấu trúc, hoàn tác, gắn nhóm | `xem` | [SPEC-dung-sua.md](SPEC-dung-sua.md) | Chưa làm |
| `vsepr-cistrans` | 3 / 104 | Chế độ VSEPR, tô σ/π, nhãn và đổi cis/trans trên C=C, bài “dự đoán – dựng – kiểm tra”, nút mở sang từ Mô phỏng | `xem`, `dung-sua` | [SPEC-vsepr-cistrans.md](SPEC-vsepr-cistrans.md) | Chưa làm |
| `tinh-the-phuc-chat` | 4 / 105 | `crystal.js`: ô mạng NaCl, nhân ô, đếm ion, tinh thể kim loại (mở rộng); mẫu phức chất 3 hình học, thay phối tử, cis/trans của phức | `xem` (dùng thanh chế độ `.seg` của `dung-sua`) | [SPEC-tinh-the-phuc-chat.md](SPEC-tinh-the-phuc-chat.md) | Chưa làm |

```
xem ──→ dung-sua ──→ vsepr-cistrans
  │          │
  └──────────┴──→ tinh-the-phuc-chat
```

**Thứ tự làm:** `dung-sua` → `vsepr-cistrans` → `tinh-the-phuc-chat`, đúng thứ tự đợt trong kế hoạch.

- `vsepr-cistrans` cần chế độ Dựng vì bài “dự đoán – dựng – kiểm tra” cho học sinh tự dựng.
- `tinh-the-phuc-chat` về logic chỉ cần `xem`. Nó đứng sau vì dùng lại thanh chế độ `.seg` mà `dung-sua` tạo ra và vì kế hoạch đặt nó ở đợt 4. Nếu giáo viên muốn làm sớm hơn thì chỉ cần tạo `.seg` trước.

**Hợp đồng giữa các module** (bên cung cấp ghi trong spec của mình):

| Bên cung cấp | Bên dùng | Hợp đồng |
|---|---|---|
| `xem` | mọi module | `PT_MODEL`, `PT_GEOM`, `PT_VIEW`, `PT_LIB`, `window.PHANTU`, định dạng tệp `{v:1, kind:'phantu', mol, view}` |
| `dung-sua` | `vsepr-cistrans`, `tinh-the-phuc-chat` | Thanh chế độ `.seg`, `PHANTU.setMode(id)`, sự kiện thay đổi phân tử, `History` gắn với giao diện |
| `vsepr-cistrans` | Mô phỏng (`sims_hoa.js`) | `PHANTU.openKey(key)` cho 7 phân tử của `hoa.nt.vsepr` |
| `tinh-the-phuc-chat` | (không) | Mở rộng định dạng tệp và `source` NoteMath bằng trường tùy chọn `crystal` / `complex`, giữ `v:1` (đã duyệt 28/11/2026) |
