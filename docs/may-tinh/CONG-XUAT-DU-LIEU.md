# Cổng xuất dữ liệu (bridge.js)

Cho phép trang web chứa bản giả lập trong khung (`<iframe>`) **đọc** dữ liệu đang có trên máy để dùng ở ứng dụng khác, ví dụ Phòng Học Số gửi sang ToánPad để vẽ đồ thị, làm thống kê. Cổng chỉ đọc trạng thái: không bấm phím, không đổi màn hình, không đổi phép tính. Mở bản giả lập riêng (không nằm trong khung) thì cổng không làm gì.

## Thành phần

| Tệp | Nội dung |
|---|---|
| `engine.js` | `serializeForExchange(nodes)`: dịch cây biểu thức thành chuỗi trao đổi; `engine.exportData()`; `exportData()` của handler Bảng giá trị và Thống kê |
| `bridge.js` | Nghe `postMessage` từ trang chứa, trả `engine.exportData()` |
| `index.html`, `sw.js` | Nạp `bridge.js` sau `ui.js`; thêm vào bộ nhớ ngoại tuyến |
| `bridge.test.js` | `node --test bridge.test.js` |

## Giao thức

```
trang chứa → máy:  { bitex: 'hello',  id }
máy → trang chứa:  { bitex: 'hello',  id, ok: true, v: 1, model: 'fx-580VN X', features: ['calculate','table','statistics'] }

trang chứa → máy:  { bitex: 'export', id }
máy → trang chứa:  { bitex: 'export', id, ok: true, data }      // data = engine.exportData()
                   { bitex: 'export', id, ok: false, error }   // khi có lỗi
```

Máy chỉ trả lời tin đến từ đúng trang chứa (`event.source === window.parent`) và gửi lại về đúng origin của tin.

## `engine.exportData()`

Mọi kết quả có `v: 1` (phiên bản định dạng), `mode` (mode đang mở), `angleUnit` (`deg` | `rad` | `grad`).

**Tính toán** (`mode: 'calculate'`): mục kết quả đang xem; nếu đang gõ thì là biểu thức đang gõ; vừa AC thì là mục cuối của lịch sử.

```json
{ "v": 1, "mode": "calculate", "angleUnit": "deg", "expr": "((1)/(2))+sin(30)", "text": "1/2+sin(30)", "value": 1 }
```

**Bảng giá trị** (`mode: 'table'`): ô lỗi là `null`; `g`, `gText` chỉ có khi đã nhập g(x).

```json
{ "v": 1, "mode": "table", "angleUnit": "deg", "f": "x^(2)-1", "fText": "x^(2)-1", "g": null, "gText": "",
  "start": 1, "end": 5, "step": 1, "rows": [ { "x": 1, "f": 0, "g": null }, { "x": 2, "f": 3, "g": null } ] }
```

**Thống kê** (`mode: 'statistics'`): `type` là `id` trong `STATISTICS_TYPES` (`1var`, `linear`, `quad`, `log`, `exp-e`, `exp-ab`, `power`, `inverse`); mỗi dòng luôn đủ `x`, `y`, `f` như `newStatRow()`.

```json
{ "v": 1, "mode": "statistics", "angleUnit": "deg", "type": "linear", "label": "y=a+bx", "twoVar": true,
  "frequency": false, "rows": [ { "x": 1, "y": 3, "f": 1 } ] }
```

**Mode khác**: `{ v, mode, angleUnit, unsupported: true }`.

## Chuỗi trao đổi (`expr`, `f`, `g`)

Một dòng, chỉ ký tự ASCII, dấu chấm thập phân: số, `x`, `+ - * / ^ ( ) ,`, hằng `pi`, `e`, hàm `sqrt cbrt root(x,n) abs ln log10 logb(b,x) sin cos tan asin acos atan sinh cosh tanh asinh acosh atanh`. Phân số viết `((tử)/(mẫu))`, hỗn số `(nguyên+(tử)/(mẫu))`, ×10ˣ viết `*10^(n)`. Đối số lượng giác theo `angleUnit`.

Biểu thức có thành phần không dịch được (Σ, ∫, d/dx, Ans, biến nhớ A–F, M, hằng số khoa học, đổi đơn vị, GCD, Pol…) thì giá trị là `null`; bên nhận khi đó chỉ dùng số liệu (`value`, `rows`), vẫn có `text` / `fText` để hiển thị.

## Mở rộng

Thêm mode mới: viết `exportData()` trong handler của mode đó, thêm tên mode vào `features` của `bridge.js`, thêm ca vào `bridge.test.js`. Đổi cấu trúc dữ liệu thì tăng `v`.
