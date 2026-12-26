# Đặc tả phân hệ "Soạn đề" — Phòng Học Số

> **Dành cho Claude (và lập trình viên) trước khi viết code.** Đọc hết mục 0–4 một lần, sau đó chỉ đọc
> mục của giai đoạn đang làm. Mỗi tính năng có mã `F-<giai đoạn><số>` (ví dụ `F-A3`). Khi commit, ghi mã
> tính năng vào thông điệp commit. Không làm tính năng của giai đoạn sau khi giai đoạn trước chưa đạt
> "Định nghĩa hoàn thành".
>
> Nguồn yêu cầu: bảng đối chiếu với tính năng "Soạn đề thi như Word" của bảng Mathvera (11/2026).
> Phiên bản đặc tả: 1.0 · Ngày 07/11/2026.

---

## 0. Mục tiêu một câu

Giáo viên **gõ đề thi như gõ Word** (câu tự đánh số, phương án tự thẳng cột, công thức đẹp như sách giáo khoa),
**kéo hình vẽ trên bảng NoteMath / ToánPad thả thẳng vào đề**, rồi **tải về Word (công thức vẫn sửa được) hoặc PDF**,
có **bản học sinh tự bỏ đáp án**, và **phát đề online** qua Phiếu học tập để chấm tự động.

### 0.1. Trong phạm vi

| Giai đoạn | Tên | Tính năng |
|---|---|---|
| A | Trình soạn đề cơ bản | F-A1 … F-A8 |
| B | Hình vẽ vào đề | F-B1 … F-B5 |
| C | Xuất Word | F-C1 … F-C4 |
| D | Nâng cấp ToánPad cho hình trong đề | F-D1 … F-D4 |
| E | Phát đề online qua Phiếu học tập | F-E1 … F-E3 |

### 0.2. Ngoài phạm vi (không làm, không "tiện tay" làm thêm)

- Trộn đề / nhiều mã đề, ngân hàng câu hỏi, ma trận đề.
- Nhập (import) file Word có sẵn vào trình soạn.
- Soạn nhiều người cùng lúc trên một đề.
- Chấm câu tự luận online.
- Chỉnh sửa ảnh (cắt, xoay) bên trong đề — chỉ đổi cỡ và căn lề.

Nếu một yêu cầu không có trong tài liệu này: **dừng lại và hỏi**, không tự suy diễn.

---

## 1. Hệ thống hiện có (đã kiểm tra trong mã nguồn Phòng Học Số)

Những sự thật dưới đây là điểm nối. Không được phá vỡ chúng.

| Thành phần | Hiện trạng | Dùng vào đâu |
|---|---|---|
| Khung module | Một trang HTML; mỗi module đăng ký `window.__MOD['<id>']=1`; module phụ thuộc kiểm tra `__MOD` và ghi lỗi vào `window.__DEPFAIL` nếu module nền hỏng | Phân hệ Soạn đề đăng ký theo đúng cơ chế này (mục 3) |
| Điều hướng | Thanh bên trái, mỗi phân hệ là `<section class="view" id="v-<id>">`, mở bằng `#<id>` | Thêm `#soan-de` vào nhóm "Học và làm" |
| Giao diện | Biến màu (token) `--bg --surface --panel --ink --muted --line --accent ...` có sẵn bản sáng và tối; phông `--f-body` (Be Vietnam Pro), `--f-math` (Noto Serif) | Soạn đề chỉ dùng token này, không đặt mã màu cứng |
| Đa ngôn ngữ | `I18N.add({ 'câu tiếng Việt': 'English' })`, khoá là câu tiếng Việt | Mọi chữ giao diện mới đều qua I18N |
| Công thức | MathJax 3 (`tex-svg-full.js`) đã được nạp, cấu hình `window.MathJax = {...}`. Khi không có mạng, công thức hiện dạng chữ | Soạn đề dùng lại MathJax này, **không** nạp thêm thư viện công thức khác |
| NoteMath | Nhúng trong `#v-notemath`, mã chia tệp qua `NM.def/NM.req`, phân hệ con `nm_<id>`. Có API toàn cục `window.NOTEMATH.insertImage(dataURL, { w, h, source })`. Đối tượng có loại `formula`. Đối tượng có khung chung `x, y, w, h, w0, h0`. Thư viện công thức mục 25 | Nguồn hình kéo vào đề (F-B2), thư viện ký hiệu (F-A4) |
| ToánPad | Tệp riêng `toanpad.html` chạy trong `<iframe id="tpFrame">`. Nhận lệnh qua `postMessage({ toanpad: 'tab' \| 'graph' \| 'cas' \| 'theme' \| 'lang', ... })`. Gửi hình ra bằng `postMessage({ notemath: 'image', dataURL, w, h, source })`. Có thẻ Đồ thị, Hình không gian (hình chóp, lăng trụ, trụ, nón, cầu, thiết diện, Oxyz) | Nguồn hình đồ thị và hình không gian (F-B3, giai đoạn D) |
| Phiếu học tập | Đề lưu ở bộ sưu tập `sheets` (giáo viên ghi, ai xem cũng đọc), bài nộp ở `submissions` (mỗi học sinh ghi bài của mình). Định dạng phiếu xem mục 2.4 | Đích của F-E1 |
| Lưu trữ trang | Trang khai báo các quyền `db`, `assets`, `downloads`, `user` | Tải file Word/PDF dùng quyền `downloads`; ảnh khi phát đề dùng `assets` |

Hạn chế của khung xem (trang chạy trong khung bị khoá): không gọi được `window.print()`, `alert()`, `confirm()`, `prompt()`.
Tải file **phải** qua quyền `downloads` của trang. Hộp thoại phải tự dựng bằng HTML.

---

## 2. Mô hình dữ liệu (nguồn sự thật duy nhất)

Mọi tính năng đọc và ghi **cùng một đối tượng `ExamDoc`**. Giao diện chỉ là hình chiếu của dữ liệu.
Số thứ tự câu **không lưu** mà luôn **tính ra** từ thứ tự khối, vì vậy không bao giờ bị lệch.

### 2.1. `ExamDoc`

```jsonc
{
  "format": "phs-exam",          // cố định
  "version": 1,                  // tăng khi đổi cấu trúc; phải có hàm nâng cấp từ bản cũ
  "id": "ex_k3f9...",
  "title": "Đề kiểm tra giữa kì I – Toán 12",
  "header": {                    // khối đầu đề (F-A5)
    "left":  ["SỞ GD&ĐT ...", "TRƯỜNG THPT ..."],
    "right": ["ĐỀ KIỂM TRA GIỮA KÌ I", "Môn: Toán 12", "Thời gian: 90 phút"],
    "code": "101"                // mã đề, có thể rỗng
  },
  "page": { "size": "A4", "margin_mm": [20, 20, 20, 20], "fontSize_pt": 12 },
  "numbering": { "restartEachPart": true, "label": "Câu" },
  "blocks": [ /* Block[] — mục 2.2 */ ],
  "assets": { "as_1": "data:image/png;base64,..." },   // ảnh của hình, đối tượng chỉ giữ assetId
  "meta": { "created": 0, "updated": 0, "owner": "<user id>", "subject": "Toán", "grade": 12 }
}
```

### 2.2. `Block` (các khối nối tiếp nhau trong đề)

```jsonc
// Đoạn văn thường
{ "id": "b1", "kind": "paragraph", "align": "left|center|right|justify", "content": Inline[] }

// Tiêu đề phần — "PHẦN I. ..." (làm mốc đánh số lại khi restartEachPart = true)
{ "id": "b2", "kind": "part", "content": Inline[] }

// Câu hỏi
{
  "id": "q1", "kind": "question",
  "qtype": "mc" | "tf" | "sa" | "essay",   // trắc nghiệm 4 phương án | đúng/sai | trả lời ngắn | tự luận
  "stem": Inline[],                         // đề bài, không chứa nhãn "Câu n."
  "figures": Figure[],                      // hình ngay dưới đề bài (F-B2/B3)
  "options": [                              // chỉ khi qtype = mc (đúng 4) hoặc tf (đúng 4 ý a, b, c, d)
    { "id": "o1", "content": Inline[], "correct": true | false | null }
    // mc: đúng 1 phương án correct = true, còn lại false; chưa chọn đáp án thì tất cả null
    // tf: mỗi ý true (Đúng) / false (Sai) / null (chưa chọn)
  ],
  "optionLayout": "auto" | 1 | 2 | 4,       // số cột: 4 = một dòng, 2 = hai dòng, 1 = bốn dòng
  "answer": "−2,5",                         // chỉ khi qtype = sa: chuỗi đáp số
  "solution": Block[],                      // lời giải (paragraph và figure), có thể rỗng
  "points": null                            // điểm, tuỳ chọn
}

// Hình đứng riêng giữa các khối
{ "id": "f1", "kind": "figure", "figure": Figure }
```

### 2.3. `Inline` (nội dung trong một dòng) và `Figure`

```jsonc
// Inline: mảng các mẩu nối tiếp
{ "t": "text", "s": "Cho hình chóp ", "b": false, "i": false, "u": false }
{ "t": "math", "tex": "S.ABCD", "display": false }     // display: true = công thức đứng riêng, căn giữa
{ "t": "br" }                                          // xuống dòng mềm trong cùng khối

// Figure
{
  "id": "fg1",
  "assetId": "as_1",               // ảnh PNG đã vẽ (độ phân giải gấp 2), dùng để hiển thị và xuất
  "svg": null,                     // tuỳ chọn: SVG nếu nguồn cung cấp (in PDF nét hơn)
  "natural": { "w": 640, "h": 480 },   // kích thước pixel ảnh
  "width": 0.5,                    // tỉ lệ so với bề rộng vùng chữ, 0.1–1.0
  "align": "left" | "center" | "right",
  "source": {                      // để "mở lại sửa" và tự cập nhật (F-B5)
    "app": "notemath" | "toanpad",
    "link": "live" | "snapshot",   // live = tự cập nhật khi hình gốc đổi
    "ref": { /* xem F-B5 */ }
  },
  "caption": null
}
```

Quy tắc bất biến (viết kiểm thử cho từng quy tắc):
1. Mọi `id` duy nhất trong một đề.
2. `qtype = mc` ⇒ đúng 4 phương án, nhiều nhất 1 phương án `correct = true`.
3. `qtype = tf` ⇒ đúng 4 ý, mỗi ý `correct ∈ {true, false, null}`.
4. `qtype = sa` ⇒ `options` rỗng; `answer` là chuỗi (có thể rỗng).
5. `qtype = essay` ⇒ không có `options` và `answer`.
6. Mọi `assetId` được tham chiếu đều có trong `assets`. Khi lưu, bỏ các ảnh không còn ai dùng.

### 2.4. Định dạng Phiếu học tập hiện có (đích của giai đoạn E — không được đổi nghĩa)

```js
{ t: 'Tên phiếu', min: 45,                                 // thời gian gợi ý (phút)
  mc: [[ 'đề', ['A','B','C','D'], 0, 'giải thích' ]],     // 0 = chỉ số phương án đúng
  tf: [[ 'đề', [['ý a', true], ['ý b', false], ...], 'giải thích' ]],
  sa: [[ 'đề', 4, 'giải thích' ]],                         // 4 = đáp số
  ai: false, note: '' }
```

Phiếu hiện in chữ bằng `esc(...)`, nghĩa là **chưa hiển thị được công thức và hình**. Giai đoạn E bổ sung trường mới
theo cách tương thích ngược (xem F-E1).

---

## 3. Kiến trúc module của phân hệ Soạn đề

Phân hệ mới `soan-de`, chia thành các module con. Mỗi module con đăng ký `__MOD`, khai báo module nền và tự dừng
nếu module nền lỗi (đúng cơ chế hiện có). **Lỗi ở module xuất Word không được làm hỏng trình soạn.**

| Module | Phụ thuộc | Trách nhiệm | Giai đoạn |
|---|---|---|---|
| `de_core` | `core` | `ExamDoc`: tạo, kiểm tra quy tắc bất biến, nâng cấp phiên bản, hoàn tác/làm lại, lưu nháp, đánh số câu (hàm thuần) | A |
| `de_parse` | `de_core` | Nhận dạng chữ gõ/dán → khối: "Câu n.", "A. B. C. D.", "a) b) c) d)", "PHẦN I." (hàm thuần) | A |
| `de_editor` | `de_core`, `de_parse` | Giao diện soạn: trang A4, con trỏ, gõ phím, chọn đáp án, xếp cột phương án | A |
| `de_math` | `de_editor` | Gõ và sửa công thức, vẽ bằng MathJax, bảng ký hiệu | A |
| `de_pdf` | `de_core` | Xuất PDF, bản GV/HS | A |
| `de_figure` | `de_editor` | Nhận hình kéo thả, chỉnh cỡ, căn lề, hình liên kết | B |
| `de_docx` | `de_core` | Xuất Word (OOXML + công thức OMML) | C |
| `de_publish` | `de_core`, `phieu` | Chuyển đề → phiếu, phát online | E |

Giao tiếp giữa các module **chỉ** qua:
- API toàn cục `window.DE` do `de_core` mở ra: `DE.doc()`, `DE.commit(fn, label)`, `DE.undo()`, `DE.redo()`,
  `DE.on(event, fn)`, `DE.numbering()`, `DE.validate()`, `DE.registerExporter(id, fn)`.
- Sự kiện: `de:changed { label }`, `de:selection { blockId, path }`, `de:opened { id }`.
- Giao thức kéo hình (mục F-B2/F-B3) và `postMessage` với ToánPad.

**Quy tắc sửa dữ liệu:** mọi thay đổi đi qua `DE.commit(fn, label)`. Nếu `fn` ném lỗi thì đề được khôi phục
nguyên trạng. Không module nào sửa `ExamDoc` trực tiếp.

---

## 4. Liên kết giữa các tính năng

```mermaid
flowchart LR
  A1[F-A1 Câu tự đánh số] --> A2[F-A2 Xếp cột phương án]
  A1 --> A3[F-A3 Chọn đáp án]
  A4[F-A4 Công thức] --> A2
  A1 & A3 & A4 --> A7[F-A7 Xuất PDF]
  A3 --> A8[F-A8 Bản học sinh]
  A7 --> A8
  B1[F-B1 Soạn song song] --> B2[F-B2 Kéo từ NoteMath]
  B1 --> B3[F-B3 Kéo từ ToánPad]
  B2 & B3 --> B4[F-B4 Chỉnh cỡ, căn lề]
  B2 & B3 --> B5[F-B5 Hình liên kết]
  D3[F-D3 Cỡ tên điểm] --> B5
  D1[F-D1 Tô mặt] & D2[F-D2 Trung điểm] --> B3
  A4 --> C2[F-C2 Công thức Word]
  B4 --> C1[F-C1 Tạo .docx]
  C2 --> C1
  A8 --> C3[F-C3 Bản GV/HS trong Word]
  A3 --> E1[F-E1 Đề → Phiếu]
  A4 & B4 --> E1
  E1 --> E2[F-E2 Phát đề] --> E3[F-E3 Kết quả]
```

| Nếu thay đổi… | …phải kiểm tra lại |
|---|---|
| Cấu trúc `ExamDoc` | Mọi module; tăng `version` và viết hàm nâng cấp |
| Bộ nhận dạng (`de_parse`) | F-A1, F-A2, F-A3 và kiểm thử dán đề mẫu |
| Cách vẽ công thức | F-A2 (đo bề rộng), F-A7, F-C2, F-E1 |
| Kích thước / căn lề hình | F-A7, F-C1, F-E1 |
| Trạng thái đáp án | F-A8, F-C3, F-E1 |

---

## GIAI ĐOẠN A — Trình soạn đề cơ bản

**Mục tiêu:** soạn được một đề Toán 12 theo cấu trúc 2025 (12 câu trắc nghiệm, 4 câu đúng/sai, 6 câu trả lời ngắn)
có công thức, rồi xuất PDF bản giáo viên và bản học sinh.

### F-A1. Gõ "Câu 1." tự gắn nhãn, tự đánh số

**Hành vi**
- Ở đầu một đoạn văn, khi gõ xong mẫu `Câu <số tuỳ ý hoặc trống><dấu . hoặc :>` rồi một dấu cách, đoạn đó **biến thành
  khối câu hỏi**. Phần chữ sau mẫu thành `stem`. Mẫu nhận dạng (không phân biệt hoa thường, cho phép khoảng trắng thừa):
  `/^\s*câu\s*\d*\s*[.:]\s/i`.
- Nhãn hiển thị **in đậm** `Câu k.`, trong đó k là thứ tự câu tính ra. Số giáo viên gõ chỉ để kích hoạt và bị bỏ qua.
  Ví dụ gõ "Câu 7." ở vị trí câu thứ ba thì hiển thị "Câu 3.".
- Đánh số: khi `restartEachPart = true` (mặc định, đúng cấu trúc 2025) mỗi khối `part` bắt đầu lại từ 1;
  khi `false` thì đánh liên tục cả đề.
- Gõ `PHẦN I.` / `Phần 2:` ở đầu đoạn → khối `part` (mẫu `/^\s*phần\s+([IVX]+|\d+)\s*[.:]\s/i`).
- Nhãn **không sửa được bằng con trỏ**. Đặt con trỏ ngay sau nhãn rồi bấm Backspace → khối câu trở lại đoạn văn
  thường, giữ nguyên chữ của `stem` (chữ "Câu k." **không** chèn lại vào nội dung).
- Thêm, xóa, kéo đổi chỗ câu → mọi nhãn sau đó cập nhật ngay, trong cùng khung hình (không trễ).
- Dán chữ nhiều dòng (từ Word, Zalo...) → chạy bộ nhận dạng cho cả đoạn dán: tách ra câu, phương án, phần
  (mục F-A2/F-A3 cho phương án và ý đúng/sai).
- Loại câu được suy ra:
  - có dòng `A.`, `B.`, `C.`, `D.` → `mc`;
  - có dòng `a)`, `b)`, `c)`, `d)` → `tf`;
  - có dòng bắt đầu bằng `Đáp án:` hoặc `Trả lời:` mà không có phương án → `sa`;
  - còn lại → `essay`.
  Giáo viên đổi loại bằng menu nhỏ cạnh nhãn: Trắc nghiệm / Đúng–Sai / Trả lời ngắn / Tự luận.

**Hàm thuần (đặt trong `de_parse` / `de_core`, có kiểm thử)**
- `detectQuestionStart(text) → { matched: bool, rest: string }`
- `parsePasted(text) → Block[]`
- `numberQuestions(blocks, numbering) → Map<blockId, k>`

**Tiêu chí chấp nhận**
1. Gõ `Câu 1. Tìm giá trị lớn nhất` → một khối câu, nhãn "Câu 1.", stem "Tìm giá trị lớn nhất".
2. Ba câu 1, 2, 3; xóa câu 2 → còn "Câu 1.", "Câu 2.".
3. `PHẦN I.` + 3 câu + `PHẦN II.` + 2 câu, `restartEachPart = true` → các nhãn là 1, 2, 3, 1, 2.
4. Dán đoạn mẫu `test/fixtures/de-mau-2025.txt` (giáo viên cung cấp, ≥ 22 câu) → nhận đúng 100% số câu và loại câu.
5. Backspace ngay sau nhãn → đoạn văn thường, chữ giữ nguyên, hoàn tác (Ctrl+Z) trả lại khối câu.
6. Chữ "câu" giữa đoạn ("...như câu trên") **không** bị nhận thành câu mới.

### F-A2. Phương án tự thẳng cột; bấm nút để chọn 2 dòng hoặc 4 dòng

**Hành vi**
- Phương án gõ liền một dòng `A. 1 B. 2 C. 3 D. 4` được tự tách thành 4 phương án (tách tại `\s[B-D][.)]\s`
  khi có đủ cả B, C, D theo đúng thứ tự). Mỗi phương án cũng có thể gõ trên dòng riêng.
- Nhãn `A.` `B.` `C.` `D.` in đậm, tự sinh, không gõ lại được. Enter ở cuối phương án A sang phương án B.
  Enter ở cuối D thì ra khỏi câu và tạo đoạn mới.
- `optionLayout = "auto"`: đo bề rộng hiển thị thật (sau khi MathJax vẽ xong) của từng phương án `w_i`
  (gồm nhãn), bề rộng vùng chữ `W`, khoảng cách cột `g = 12px`:
  - `max(w_i) ≤ W/4 − g` → 4 cột (cả 4 phương án trên 1 dòng);
  - ngược lại, nếu `max(w_i) ≤ W/2 − g` → 2 cột (2 dòng);
  - ngược lại → 1 cột (4 dòng).
- Thanh nhỏ khi con trỏ ở trong câu: `[Tự động] [1 dòng] [2 dòng] [4 dòng]`. Bấm → ghi `optionLayout` = `auto | 4 | 2 | 1`
  (1 dòng tương ứng 4 cột). Bản xuất PDF và Word **giữ đúng** lựa chọn này.
- Các cột thẳng hàng theo lưới cố định (cột bắt đầu tại 0, W/4, W/2, 3W/4 hoặc 0, W/2), không căn theo độ dài chữ.
- Câu đúng/sai: ý `a)` `b)` `c)` `d)` luôn 1 cột.

**Hàm thuần:** `chooseLayout(widths: number[], W: number, gap = 12) → 4 | 2 | 1`.

**Tiêu chí chấp nhận**
1. Phương án "1", "2", "3", "4" trên trang A4 → 4 cột.
2. Một phương án dài hơn W/4 nhưng ngắn hơn W/2 → 2 cột; bấm "4 dòng" → 1 cột, xuất PDF cũng 1 cột.
3. Sửa phương án cho dài ra → bố cục tự đổi khi đang ở chế độ Tự động; không đổi khi đã chọn tay.
4. Kiểm thử `chooseLayout` với các biên: đúng bằng W/4 − g (→ 4), lớn hơn 1px (→ 2).

### F-A3. Bấm vào chữ cái để chọn đáp án đúng

**Hành vi**
- Trắc nghiệm: bấm nhãn `B.` → B được đánh dấu đúng, các phương án khác về `false`. Bấm lại B → bỏ chọn (tất cả `null`).
  Đánh dấu đúng hiển thị bằng **khoanh tròn đậm màu `--good`** quanh chữ cái (chỉ trong trình soạn và bản giáo viên).
- Đúng/sai: cạnh mỗi ý có nút ba trạng thái `— → Đ → S → —`.
- Trả lời ngắn: dòng `Đáp án: [ ô nhập ]` ngay dưới đề. Cảnh báo (không chặn) nếu đáp số dài quá 4 ký tự
  tính cả dấu "−" và dấu ",", đúng quy định phiếu trả lời 2025.
- Bảng "Kiểm tra đề" (nút trên thanh công cụ) liệt kê: câu chưa có đáp án, câu trắc nghiệm có phương án trống,
  câu đúng/sai thiếu ý. Bấm một dòng → nhảy tới câu đó.

**Tiêu chí chấp nhận**
1. Bấm A rồi bấm C → chỉ C đúng; quy tắc bất biến số 2 luôn đúng.
2. Đề 22 câu, 3 câu chưa có đáp án → bảng Kiểm tra đề liệt kê đúng 3 câu.
3. Bản học sinh (F-A8) không còn bất kỳ dấu khoanh nào.

### F-A4. Gõ mọi công thức toán, hiện đẹp như sách giáo khoa

**Hành vi**
- **Gõ nhanh:** gõ `$` … `$` → khi gõ dấu `$` đóng, đoạn giữa thành mẩu `math` (công thức trong dòng).
  `$$` … `$$` → công thức đứng riêng, căn giữa.
- **Bảng ký hiệu:** nút Σ mở bảng; dùng lại thư viện công thức của NoteMath (mục 25) nếu có, để không làm hai bộ
  ký hiệu khác nhau. Bấm một mẫu → chèn LaTeX tại con trỏ.
- **Sửa:** bấm vào một công thức → khung nổi gồm ô LaTeX và bản xem trước cập nhật khi gõ (trễ ≤ 150 ms). Enter
  hoặc bấm ra ngoài → lưu; Esc → huỷ.
- **Vẽ:** MathJax `tex2svgPromise`, phông khớp cỡ chữ đề. Công thức trong dòng căn theo đường chữ (baseline).
- **LaTeX lỗi:** hiện khung viền `--bad` chứa mã gốc. Không làm hỏng các phần khác của đề.
- **Không có mạng / MathJax chưa tải:** hiện mã LaTeX bằng phông đơn cách. Tự vẽ lại khi MathJax sẵn sàng.
- **Tập lệnh bắt buộc hỗ trợ** (đây cũng là bộ kiểm thử chung cho F-A7, F-C2, F-E1):
  phân số `\frac{a}{b}`, `\dfrac`; căn `\sqrt{x}`, `\sqrt[3]{x}`; mũ/chỉ số `x^{2}`, `u_{n}`; hệ
  `\begin{cases}...\end{cases}`; tích phân `\int_{a}^{b} f(x)\,dx`; tổng `\sum_{k=1}^{n}`; giới hạn
  `\lim\limits_{x\to +\infty}`; vectơ `\vec{u}`, `\overrightarrow{AB}`; góc `\widehat{ABC}`; ma trận và định thức
  `\begin{pmatrix}`, `\begin{vmatrix}`; quan hệ `\le \ge \ne \approx \in \notin \subset \cup \cap \parallel \perp`;
  hình `\triangle`, `^\circ`; chữ Hy Lạp; dấu ngoặc co giãn `\left( \right)`, `\left| \right|`; `\overline{AB}`;
  `\log_{a}b`, `\ln`, `\sin`; chữ trong công thức `\text{...}`.

**Tiêu chí chấp nhận**
1. 40 mẫu LaTeX trong `test/fixtures/latex-40.txt` (danh sách trên, mỗi lệnh ít nhất một mẫu, có mẫu lồng nhau
   như phân số trong căn trong tích phân) đều vẽ được, không có khung lỗi.
2. Gõ `$\frac{1}{2}$` trong đề câu 1 → hiện phân số đứng; hoàn tác một lần → trở về chữ thô `$\frac{1}{2}$`.
3. Ngắt mạng rồi mở đề → công thức hiện dạng mã; có mạng lại → tự vẽ.

### F-A5. Trang A4 như Word

- Vùng soạn là các trang A4 có lề (mặc định 20 mm), tự chia trang khi đầy, số trang ở chân trang.
- Khối đầu đề (`header`): hai cột trái/phải, mã đề ở góc phải; bấm vào để sửa.
- Định dạng chữ: đậm (Ctrl+B), nghiêng (Ctrl+I), gạch chân (Ctrl+U), căn trái/giữa/phải/đều cho đoạn văn.
- Cỡ chữ chung của đề (11/12/13 pt) trong `page.fontSize_pt`.
- Chia trang **không cắt** giữa đề bài và các phương án của cùng một câu trắc nghiệm, trừ khi câu dài hơn một trang.

**Tiêu chí:** đề 22 câu chia đúng thành các trang A4; không câu trắc nghiệm nào bị tách giữa đề bài và phương án.

### F-A6. Lưu, mở, hoàn tác

- Lưu nháp tự động vào IndexedDB của máy (trễ 1,5 giây sau lần sửa cuối); danh sách "Đề của tôi" (mở, đổi tên,
  nhân bản, xóa).
- Hoàn tác / làm lại 200 bước (Ctrl+Z, Ctrl+Y); gõ liền nhau trong 1 giây gộp thành một bước.
- Lưu / mở file `.phsde` (JSON của `ExamDoc`) để chuyển máy.

**Tiêu chí:** đóng tab rồi mở lại → đề còn nguyên, con trỏ ở câu đang sửa gần nhất.

### F-A7. Xuất PDF

- Nút "Tải PDF" → hộp chọn **Bản giáo viên / Bản học sinh**, có hoặc không có lời giải.
- PDF khổ A4, đúng lề, chia trang giống hệt màn hình soạn (cùng một hàm dàn trang dùng chung).
- Giai đoạn A chấp nhận PDF dạng ảnh độ phân giải ≥ 200 dpi. Giai đoạn C (F-C4) nâng lên chữ thật.
- Tên file: `<tiêu đề không dấu>-GV.pdf` / `-HS.pdf`.

**Tiêu chí:** mở PDF đề 22 câu → số trang, vị trí ngắt trang và bố cục phương án giống màn hình soạn.

### F-A8. Bản phát cho học sinh tự bỏ đáp án và lời giải

- Hàm thuần `studentCopy(doc) → ExamDoc` trả về **bản sao**: mọi `correct = null`, `answer = ""`, `solution = []`,
  bỏ ghi chú giáo viên. Không đụng vào đề gốc.
- Mọi đường xuất (PDF, Word, phát online) đều đi qua `studentCopy` khi chọn bản học sinh. Không có đường xuất nào
  tự lọc riêng.

**Tiêu chí:** kiểm thử tự động: tìm trong bản học sinh xuất ra không thấy chuỗi đáp số, chữ "Lời giải" hay dấu khoanh đáp án.

### Định nghĩa hoàn thành giai đoạn A
- Tất cả tiêu chí F-A1…F-A8 đạt; kiểm thử đơn vị cho mọi hàm thuần; một kiểm thử trên trình duyệt soạn đề mẫu từ đầu đến khi xuất 2 file PDF.
- Tắt module `de_pdf` → trình soạn vẫn dùng bình thường, chỉ ẩn nút Tải PDF.
- Giao diện sáng/tối và tiếng Anh đúng.

---

## GIAI ĐOẠN B — Hình vẽ vào đề

**Mục tiêu:** "Vẽ hình trên bảng, kéo thẳng vào đề. Thả ở đâu, hình nằm đúng chỗ đó."

### F-B1. Chế độ soạn song song

- Nút "Bảng ⇄ Đề" chia màn hình: **bảng** bên trái (chọn NoteMath hoặc ToánPad), **đề** bên phải; thanh kéo
  giữa để chỉnh tỉ lệ (mặc định 50/50, nhớ lại lần sau).
- Màn hình hẹp hơn 900px: hai bên thành hai thẻ; kéo hình sang thẻ "Đề" thì tự chuyển thẻ.
- Không làm mất trạng thái NoteMath / ToánPad khi bật tắt chế độ này. Phải chuyển phần tử DOM, **không tạo lại** iframe ToánPad.

### F-B2. Kéo hình từ NoteMath vào đề

**Bắt đầu kéo**
- Dùng công cụ Chọn của NoteMath để chọn một hoặc nhiều đối tượng. Cạnh khung chọn xuất hiện tay nắm "⤴ Kéo vào đề".
  Kéo tay nắm đó (chuột, bút hoặc ngón tay) để bắt đầu.
- Khi kéo, một ảnh nhỏ mờ (≤ 160px) đi theo con trỏ. Dùng kéo bằng pointer tự viết, **không** dùng HTML5
  drag-and-drop, vì khung vẽ đã giữ con trỏ (pointer capture) và cần chạy được trên iPad.

**Gói dữ liệu hình (`FigurePayload`, dùng chung cho mọi nguồn)**
```jsonc
{ "png": "data:image/png;base64,...",   // vẽ gấp 2 lần, viền đệm 12px quanh khung các đối tượng
  "svg": null,
  "natural": { "w": 0, "h": 0 },
  "source": { "app": "notemath", "link": "live",
              "ref": { "docId": "...", "pageId": "...", "objectIds": ["o_1", "o_2"] } } }
```
- Ảnh vẽ trên nền **trong suốt**, không có giấy kẻ ô hay nền trang, để in đề không bị lưới.

**Thả (quy tắc vị trí — viết thành hàm thuần `resolveDrop(layout, point) → InsertTarget`)**

| Thả lên… | Hình được chèn vào… | Căn lề |
|---|---|---|
| Vùng đề bài của một câu | `question.figures`, ngay dưới đề bài, trước phương án | giữa |
| Vùng phương án của câu | `question.figures` (vẫn dưới đề bài; đúng như Mathvera "ngay dưới câu hỏi") | giữa |
| Vùng lời giải của câu | `question.solution`, tại vị trí khe gần nhất | giữa |
| Khe giữa hai khối (ngoài câu) | Khối `figure` mới tại khe đó | giữa |
| Ngoài trang đề | Huỷ, không chèn gì | — |

- Khi đang kéo trên đề: một **vạch chèn** màu `--accent` hiện đúng chỗ hình sẽ vào, cập nhật theo con trỏ.
- Bề rộng mặc định: `min(1, natural.w / 2 / W)`, tức kích thước thật theo tỉ lệ 1:1 trên trang, không vượt
  vùng chữ, tối thiểu 0,25.
- Thả xong: hình được chọn sẵn (để chỉnh F-B4 ngay), có một bước hoàn tác "Chèn hình".

**Tiêu chí chấp nhận**
1. Vẽ tam giác trong NoteMath, kéo thả vào vùng đề bài Câu 3 → hình nằm dưới đề bài Câu 3, căn giữa.
2. Thả vào khe giữa Câu 3 và Câu 4 → khối hình riêng nằm giữa hai câu; số thứ tự các câu không đổi.
3. Thả ra ngoài trang → không có gì thay đổi, không có bước hoàn tác thừa.
4. Làm được trên iPad bằng bút và bằng ngón tay (kiểm thử bằng sự kiện pointer giả lập loại `pen` và `touch`).

### F-B3. Kéo hình từ ToánPad (đồ thị, hình không gian) vào đề

> Bổ sung phiên bản 123 (10/12/2026, giáo viên duyệt): thẻ **Hình học** (hình phẳng) cũng có tay nắm “⤴ Kéo vào đề” và nút “Gửi vào đề”; `state.geo = { data: {o, s}, view, opts }` (`window.TPGEO.get/set` trong `toanpad/src/04_hinh_hoc.js`). “Mở lại để sửa” hình Hình học lưu một bước hoàn tác của ToánPad trước khi thay hình đang có trên bảng, nên bấm Hoàn tác là lấy lại hình cũ.

- ToánPad chạy trong iframe nên không kéo pointer xuyên khung được. Quy trình:
  1. Trong ToánPad thêm tay nắm "⤴ Kéo vào đề" ở góc khung vẽ.
  2. Khi bắt đầu kéo, ToánPad gửi `postMessage({ de: 'drag-start', payload: FigurePayload })` lên trang cha.
     `source.app = 'toanpad'`, `source.ref = { tab, state }`, trong đó `state` là trạng thái đầy đủ để dựng lại
     (biểu thức đồ thị, khung nhìn, hình khối, điểm, nhãn, màu tô — mục F-D4).
  3. Trang cha phủ một lớp trong suốt lên iframe trong lúc kéo để nhận sự kiện pointer, rồi dùng chung
     `resolveDrop` của F-B2.
- **Cách thay thế không cần kéo:** nút "Gửi vào đề" trong ToánPad
  (`postMessage({ de: 'insert', payload })`) chèn hình **dưới đề bài của câu đang có con trỏ**. Nếu con trỏ không
  ở trong câu nào thì chèn ở cuối đề.
- **Ví dụ bắt buộc chạy được:** gõ `y = x^3 - 3x` ở thẻ Đồ thị → có đồ thị → kéo vào Câu 1.
- Giữ nguyên giao thức cũ `notemath: 'image'`. Chỉ thêm loại thông điệp mới `de: ...`.

**Tiêu chí:** đồ thị `y = x^3 − 3x` và một hình chóp S.ABCD có thiết diện đều vào được đề bằng cả hai cách (kéo, nút).

### F-B4. Bấm ảnh để chỉnh cỡ, căn trái / giữa / phải như Word

- Bấm vào hình → khung chọn có 4 tay nắm ở góc (giữ tỉ lệ) và thanh nhỏ:
  `[⬅ Trái] [⬌ Giữa] [➡ Phải]  [25%] [50%] [75%] [100%]  [✎ Mở lại để sửa] [🗑 Xóa]`.
- Kéo tay nắm → `width` thay đổi liên tục, làm tròn tới 1%, giới hạn 0,1–1,0. Một lần kéo = một bước hoàn tác.
- Phím Delete xóa hình đang chọn. Phím mũi tên trái/phải đổi căn lề.
- Hình trong câu chỉ di chuyển bằng cách kéo thả lại (dùng chung F-B2), không kéo tự do như ảnh nổi.

**Tiêu chí:** đổi hình sang 50% và căn phải → bản PDF và (giai đoạn C) Word đúng 50% bề rộng vùng chữ, sát lề phải.

### F-B5. Hình liên kết: sửa trên bảng, hình trong đề tự cập nhật

- `source.link = "live"` (mặc định khi kéo từ bảng):
  - **NoteMath:** khi `doc:changed` chạm vào bất kỳ `objectIds` nào → vẽ lại ảnh của hình (trễ 500 ms, gộp các thay
    đổi liên tiếp). Giữ nguyên `width` và `align`; chiều cao theo tỉ lệ mới.
  - **ToánPad:** khi ToánPad gửi `postMessage({ de: 'scene-changed', figureId, payload })` cho hình đang được mở
    lại → cập nhật.
- Đổi cỡ tên điểm (F-D3) hoặc màu tô (F-D1) trên bảng → hình trong đề cập nhật theo quy tắc trên.
- "✎ Mở lại để sửa": mở nguồn đúng trạng thái đã lưu (`ref`), trong chế độ song song; sửa xong thì hình tự cập nhật.
- Đối tượng gốc bị xóa hoặc mở đề trên máy khác (không có sổ NoteMath gốc) → giữ ảnh cuối cùng, gắn nhãn nhỏ
  "Hình không còn liên kết". "Mở lại để sửa" với ToánPad vẫn làm được vì `state` lưu ngay trong đề.
- Menu hình có mục "Ngắt liên kết" → `link = "snapshot"`, không bao giờ tự cập nhật nữa.
- Cập nhật tự động không tạo bước hoàn tác riêng trong đề. Hoàn tác thực hiện ở bảng.

**Tiêu chí chấp nhận**
1. Kéo hình chóp vào đề, sau đó tăng cỡ tên điểm trên bảng từ 16 lên 24 → trong ≤ 1 giây hình trong đề có tên điểm to hơn, bề rộng hình trong đề không đổi.
2. Xóa đối tượng gốc → hình trong đề vẫn còn, có nhãn "Hình không còn liên kết".
3. Ngắt liên kết rồi sửa bảng → hình trong đề không đổi.

### Định nghĩa hoàn thành giai đoạn B
Tất cả tiêu chí F-B1…F-B5 đạt trên Chrome máy tính và trên iPad (thao tác giả lập). Tắt module `de_figure` thì trình soạn vẫn dùng được; hình đã có trong đề vẫn hiển thị nhưng không chỉnh được.

---

## GIAI ĐOẠN C — Xuất Word (công thức vẫn là công thức Word)

> Đây là phần rủi ro cao nhất. **Làm bản thử F-C2 trước tiên**, ngay khi bắt đầu giai đoạn A, và báo kết quả trước khi làm phần còn lại.

### F-C1. Tạo file `.docx`

- Tạo file Office Open XML ngay trên trình duyệt bằng JSZip (nạp từ cdnjs, ghim đúng phiên bản). Các phần:
  `[Content_Types].xml`, `_rels/.rels`, `word/document.xml`, `word/styles.xml`, `word/settings.xml`,
  `word/_rels/document.xml.rels`, `word/media/imageN.png`, `docProps/core.xml`, `docProps/app.xml`.
- Trang A4 và lề lấy từ `page`; phông Times New Roman, cỡ lấy từ `page.fontSize_pt`. Phông chữ trong công thức là Cambria Math.
- Nhãn "Câu k." và "A." là **chữ in đậm thường**, không dùng đánh số tự động của Word, để mở bằng phần mềm nào số cũng không đổi.
- Phương án theo `optionLayout`: **bảng không viền** 4 cột / 2 cột / 1 cột, các cột bằng nhau.
- Hình: đoạn riêng căn theo `align`, ảnh nằm trong dòng (inline) rộng `width × bề rộng vùng chữ` (đơn vị EMU), ảnh PNG gấp 2 lần.
- Khối đầu đề: bảng 2 cột không viền.

### F-C2. Công thức → công thức gốc của Word (OMML)

- Quy trình: LaTeX → MathML (`MathJax.tex2mml`) → OMML bằng **bộ chuyển đổi tự viết** cho tập lệnh của F-A4
  (hàm thuần `mathmlToOmml(mathml) → string`, có kiểm thử):

| MathML | OMML |
|---|---|
| `mfrac` | `m:f` |
| `msqrt` / `mroot` | `m:rad` (có `m:deg` với căn bậc n) |
| `msup` / `msub` / `msubsup` | `m:sSup` / `m:sSub` / `m:sSubSup` |
| `munderover` / `msubsup` với ∫ ∑ ∏ | `m:nary` (`m:chr` theo ký hiệu) |
| `munder` với lim | `m:func` + `m:limLow` |
| `mover` với → hoặc mũi tên | `m:acc` (`\vec`) hoặc `m:groupChr` (`\overrightarrow`) |
| `mover` với ^ (`\widehat`) / ‾ (`\overline`) | `m:acc` / `m:bar` |
| `mtable` trong `{` (`cases`) | `m:d` (`begChr="{"`, `endChr=""`) chứa `m:eqArr` |
| `mtable` trong ngoặc (ma trận) | `m:d` chứa `m:m` |
| `mrow` có `mo` co giãn hai đầu | `m:d` |
| `mi` / `mn` / `mo` / `mtext` | `m:r` / `m:t` (`mi` một chữ cái thì in nghiêng như chuẩn Word) |

- Công thức trong dòng → `m:oMath` nằm trong đoạn; công thức đứng riêng → `m:oMathPara`.
- Gặp cấu trúc chưa hỗ trợ → chèn ảnh PNG của công thức đó, và cuối lần xuất hiện **báo cáo**
  "2 công thức xuất dạng ảnh: Câu 5, Câu 12" để giáo viên biết.

**Tiêu chí chấp nhận**
1. 40 mẫu `latex-40.txt` xuất ra Word: mở bằng Microsoft Word 365 và LibreOffice Writer, bấm vào công thức thì
   ra công cụ Phương trình (Equation) và sửa được; **0** mẫu phải xuất dạng ảnh.
2. Kiểm thử tự động: mọi file `document.xml` tạo ra đều là XML hợp lệ và đúng lược đồ OMML cho các thẻ đã dùng.

### F-C3. Bản giáo viên / bản học sinh trong Word

- Cùng hộp chọn với F-A7. Bản học sinh đi qua `studentCopy` (F-A8).
- Bản giáo viên có thêm **bảng đáp án** ở cuối: Phần I (Câu – A/B/C/D), Phần II (Câu – a b c d: Đ/S),
  Phần III (Câu – đáp số); sau đó là lời giải nếu chọn "kèm lời giải".
- Tên file: `<tiêu đề không dấu>-GV.docx` / `-HS.docx`.

### F-C5. Công thức MathType trong tệp Word (bổ sung, phiên bản 130)
- Hộp Tải Word có mục **Công thức**: *MathType* (mặc định – An Yênnn quyết định 26/12/2026; nhấn đúp để sửa bằng MathType cài trên máy) hoặc *Equation của Word* (cho máy không có MathType; sửa bằng công cụ Phương trình có sẵn trong Word). Lựa chọn được nhớ trên từng máy. Trình duyệt không biết máy có cài MathType hay không, và Word không tự đổi đối tượng MathType thành Equation, nên người dùng chọn một lần.
- Kiểu MathType: mỗi công thức là một đối tượng nhúng `Equation.DSMT4` (`word/embeddings/oleObjectN.bin`, bên trong là MTEF 5) kèm ảnh xem trước dạng nét EMF, đặt thẳng chân chữ. Máy không có MathType vẫn xem và in được, chỉ không sửa được.
- Công thức có cấu trúc MathType chưa hỗ trợ (`\underbrace`, `\mathcal`) giữ dạng Equation; thông báo sau khi tải nêu câu nào.
- Chưa tải được bộ vẽ công thức thì hỏi trước (Vẫn tải / Thử lại), không lặng lẽ xuất mã LaTeX.
- Kiểm thử: `plat/tests/t_soande_mt.mjs`.

### F-C4. PDF chữ thật (nâng cấp F-A7)

- PDF có chữ chọn và tìm được, công thức dạng vectơ (từ SVG của MathJax). Bố cục giống hệt bản ảnh của giai đoạn A.
- Nếu không đạt thì giữ bản ảnh, không được làm hỏng F-A7.

### Định nghĩa hoàn thành giai đoạn C
Đề mẫu 22 câu xuất Word mở được trên Word 365, Word 2016 và LibreOffice: số câu, bố cục phương án, hình (cỡ, căn lề), công thức sửa được, bản HS không có đáp án.

---

## GIAI ĐOẠN D — Nâng cấp ToánPad cho hình trong đề

> Sửa trong mã ToánPad (`toanpad.html` và các tệp nguồn của nó). Mọi thay đổi phải đi kèm phần `state` của F-D4 để hình liên kết dựng lại được.

### F-D1. Tô màu từng mặt (cả thiết diện)
- Công cụ "Tô mặt": bấm vào một mặt của hình khối (đa giác chiếu), hoặc vào thiết diện, để tô màu đang chọn
  (6 màu nhạt), độ trong 35%. Bấm lại → bỏ tô. Mặt bị khuất vẫn tô được, hiện nhạt hơn.
- Danh sách mặt kèm tên (ví dụ "(SAB)", "(ABCD)") để chọn khi mặt khó bấm.

### F-D2. Trung điểm và điểm trên cạnh
- Công cụ "Trung điểm": bấm một cạnh, hoặc bấm hai điểm, để tạo điểm mới ở giữa. Điểm mới tự đặt tên chữ cái tiếp theo
  chưa dùng (M, N, P…); giáo viên đổi tên được.
- "Điểm chia theo tỉ số": chọn cạnh rồi nhập tỉ số k (ví dụ SM = 2/3 SA).
- Điểm mới dùng được ngay để dựng thiết diện có sẵn.

### F-D3. Cỡ tên điểm
- Thanh trượt cỡ chữ tên điểm (12–32 px) cho cả hình, và cỡ riêng cho từng điểm.
- Đổi cỡ gửi `scene-changed` (F-B5) cho các hình đang liên kết.

### F-D4. Trạng thái hình để dựng lại
- ToánPad nhận `postMessage({ toanpad: 'getScene', reqId })` và trả lời `{ de: 'scene', reqId, state }`.
  Nhận `{ toanpad: 'setScene', state }` thì dựng lại đúng hình đó.
- `state` là JSON đủ để dựng lại: thẻ, biểu thức, khung nhìn, hình khối và kích thước, góc xoay, điểm, nhãn,
  cỡ nhãn, mặt tô, thiết diện, nét khuất. Có trường `version`.

**Tiêu chí giai đoạn D:** `setScene(getScene())` cho ra ảnh giống hệt, so sánh từng điểm ảnh với sai lệch < 1%.
Hình chóp S.ABCD có trung điểm M của SA, thiết diện qua M tô màu, kéo vào đề, đổi cỡ tên điểm → đề cập nhật.

---

## GIAI ĐOẠN E — Phát đề online qua Phiếu học tập

### F-E1. Chuyển đề thành phiếu
- Hàm thuần `examToSheet(doc) → sheet` theo định dạng mục 2.4:
  - `mc`: đề bài và 4 phương án; chỉ số phương án đúng; lời giải → giải thích.
  - `tf`: 4 ý kèm Đúng/Sai.
  - `sa`: đáp số. Phiếu chấm bằng so sánh số, nên đổi dấu "," thành "." khi chuyển sang số.
  - `essay`: **không** đưa vào phiếu; báo trước "2 câu tự luận sẽ không có trong phiếu online".
- Phiếu hiện in chữ thuần. Bổ sung **tương thích ngược**: thêm trường tuỳ chọn `rich` cho mỗi câu
  (`{ stem: Inline[], options: Inline[][], figures: Figure[] }`, ảnh qua quyền `assets`). Phiếu cũ không có `rich`
  thì vẫn hiển thị như hiện nay. Phiếu có `rich` thì vẽ công thức bằng MathJax và hiện hình.
- Đề thiếu đáp án ở bất kỳ câu nào sẽ được chấm → không cho phát, mở bảng Kiểm tra đề (F-A3).

### F-E2. Phát đề
- Nút "Phát cho học sinh" → ghi phiếu vào bộ sưu tập `sheets` (chỉ giáo viên ghi được), đặt thời gian làm bài.
  Học sinh thấy phiếu mới trong Phiếu học tập. Đáp án không bao giờ hiện cho học sinh trước khi nộp.
- Sửa đề sau khi đã phát → hỏi "Cập nhật phiếu đã phát?". Bài đã nộp giữ nguyên.

### F-E3. Kết quả
- Dùng màn hình kết quả lớp sẵn có của Phiếu học tập; thêm nút "Mở đề gốc" quay về trình soạn.

**Tiêu chí giai đoạn E:** soạn đề 22 câu (có công thức, có hình), phát, một học sinh làm và nộp → điểm đúng,
câu có công thức và hình hiển thị đúng trên phiếu; phiếu cũ (không có `rich`) vẫn hiển thị như trước.

---

## BỔ SUNG — Bảng số liệu (F-T1 … F-T4, phiên bản 125)

Giáo viên báo ngày 10/12/2026: Soạn đề không chèn được bảng số liệu (kiểm tra mã: mô hình, trình soạn, dàn trang, xuất Word đều chưa có bảng). Giáo viên trả lời 4 câu hỏi cùng ngày:

1. **Vị trí**: trong câu (dưới đề bài của câu đang có con trỏ, đi cùng câu, không bị tách khỏi câu khi sang trang) và giữa đề (khối riêng giữa hai câu, như hình). Không làm bảng trong lời giải.
2. **Nội dung ô**: chữ có đậm / nghiêng / gạch chân và công thức `$…$`. Thêm / xóa hàng, cột; hàng tiêu đề chữ đậm; căn trái / giữa / phải theo cột. Không gộp ô.
3. **Dán**: dán vùng ô chép từ Excel, Word (chữ ngăn bằng Tab, mỗi dòng một hàng) thì tự thành bảng đúng số hàng, cột.
4. **Viền**: mặc định kẻ đủ viền mảnh màu đen; có tùy chọn bỏ viền cho từng bảng.

### Mô hình

```jsonc
// Table
{ "id": "tb_…", "rows": [[{ "content": Inline[] }, …], …],   // mọi hàng cùng số ô
  "header": true,                       // hàng đầu là tiêu đề (chữ đậm)
  "align": ["left" | "center" | "right", …],   // theo cột
  "border": true }
// khối giữa đề:   { "id", "kind": "table", "table": Table }
// trong câu:      question.tables: Table[]   (vẽ ngay dưới đề bài, trước hình và phương án)
```

Đề cũ không có `tables` vẫn mở bình thường (`upgrade` thêm mảng rỗng). Bản học sinh giữ nguyên bảng.

### F-T1. Nút Chèn bảng trên thanh công cụ
- Nút **Chèn bảng** mở khung chọn số hàng × số cột (bấm ô trên lưới hoặc gõ số; mặc định 3 × 4; tối đa 30 hàng, 12 cột).
- Con trỏ đang ở câu hỏi → bảng vào câu đó. Đang ở đoạn văn / tiêu đề phần / hình / bảng → khối bảng ngay sau khối đó (đoạn trống thì bảng thay chỗ đoạn, sau bảng luôn có một đoạn để gõ tiếp). Chưa có con trỏ → cuối đề.
- Chèn xong con trỏ ở ô đầu tiên. Một lần chèn là một bước hoàn tác.

### F-T2. Sửa bảng
- Mỗi ô là một ô sửa riêng; Tab / Shift+Tab sang ô sau / trước, Tab ở ô cuối thêm hàng mới; Enter xuống dòng trong ô.
- B / I / U, gõ `$…$`, bảng ký hiệu công thức dùng được trong ô.
- Đặt con trỏ trong bảng thì hiện thanh của bảng: thêm hàng trên / dưới, thêm cột trái / phải, xóa hàng, xóa cột, hàng tiêu đề, căn cột đang chọn, bật / tắt viền, xóa bảng. Bảng còn một hàng (một cột) thì không xóa hàng (cột) được, dùng Xóa bảng.

### F-T3. Dán từ Excel, Word
- Chữ dán có từ 2 dòng trở lên và mỗi dòng có ít nhất một Tab → bảng (dòng thiếu ô được bù ô trống; ô có `$…$` thành công thức). Dán trong ô của bảng → điền từ ô đó sang phải, xuống dưới, thiếu hàng / cột thì thêm.
- Dán chữ thường vẫn như F-A1.

### F-T4. In, xuất
- Bảng nằm giữa vùng chữ, viền 1 px đen (không viền nếu tắt), trang không cắt giữa bảng (bảng trong câu đi cùng câu).
- PDF (chữ thật và ảnh), Word: Word có bảng thật (`w:tbl`) với công thức OMML trong ô, hàng tiêu đề chữ đậm, căn theo cột, viền theo tùy chọn.

## BỔ SUNG — Quy tắc gõ, dán, lưu sau lần kiểm tra ngày 26/12/2026 (phiên bản 130)

Thay cho các quy tắc cũ trái với bảng này. Kiểm thử: `plat/tests/t_soande_sua.js` (mã lỗi L01 – L34).

| Việc | Quy tắc |
|---|---|
| Nhận câu | “Câu 1.”, “Câu 1:”, “Câu 1)”, “Câu 1 (NB).”, “Câu 1 (0,5 điểm):”, “Câu 1.Chữ”, “Bài 1.”; phần: “PHẦN I.”, “PHẦN II - …”, “I. TRẮC NGHIỆM” |
| Đáp án | “Đáp án: B”, “Đáp án B”, “Chọn B”, “Đáp án: ĐSĐS”; “Lời giải: …” |
| Câu Đúng – Sai | Đủ bốn ý a) – d), hoặc câu nằm trong phần Đúng – Sai. Ít ý hơn thì là câu tự luận, các ý ở trong đề bài |
| Phương án | Mỗi dòng một phương án, nhiều phương án một dòng (cách bằng khoảng trắng hoặc Tab), hoặc cùng dòng với đề bài khi đủ A, B, C, D theo thứ tự |
| Dán vào một ô | Chữ ở lại đúng ô đang đứng (đề bài, lời giải, đầu đề, ô bảng); phương án, đáp án dán ngay sau câu thì vào câu đó |
| Dán từ Word | Giữ đậm, nghiêng, gạch chân, chỉ số trên, dưới, bảng. Equation và ảnh trong đoạn dán không lấy được, trang báo số lượng; ảnh sao chép riêng thì dán, thả được |
| Enter trong đề bài | Câu đã có phương án: xuống dòng tại chỗ. Câu chưa có phương án: tách đoạn như trước |
| Bàn phím | ↑ ↓ ← → đi qua các ô; Delete cuối đoạn nối đoạn sau; Ctrl+A lần hai chọn cả thân đề (chép, cắt, xóa) |
| Sắp xếp câu | Thanh của câu: Lên, Xuống, Chèn câu bên dưới, Nhân bản, Xóa câu; cột Cấu trúc đề: kéo thả, Alt + ↑ / ↓ |
| Hai thẻ cùng mở một đề | Báo ở cả hai thẻ; lưu chồng thì bản sau thành đề riêng, không mất bản nào |
| Mở tệp trùng đề đã có | Hỏi: Mở bản sao hoặc Thay bản trên máy |
| Khối dài hơn một trang | Chảy qua nhiều tờ A4, không vào lề; tiêu đề phần luôn đi cùng câu đầu của phần |
| Công thức dài hơn dòng | Thu nhỏ cho vừa, Kiểm tra đề nêu câu |
| Màn hẹp (≤ 600 px) | Chế độ Dòng chảy, chữ 16 px, nút khoảng 40 px; có nút xem trang A4 |

---

## 5. Yêu cầu chung cho mọi giai đoạn

| Hạng mục | Yêu cầu |
|---|---|
| Hiệu năng | Đề 50 câu, 20 hình, 200 công thức: gõ phím phản hồi < 50 ms; xếp lại cột < 100 ms; xuất Word < 5 giây; xuất PDF < 10 giây |
| Cách ly | Mỗi module con lỗi thì chỉ module đó dừng; trình soạn và dữ liệu đề không hỏng (rollback trong `DE.commit`) |
| Tương thích | Chrome, Edge, Safari (iPad) bản mới nhất; chuột, bút, ngón tay |
| Ngôn ngữ, giao diện | Mọi chữ qua I18N; token màu, đúng cả nền sáng và nền tối; bàn phím dùng được cho mọi nút |
| Dữ liệu | `version` trong `ExamDoc`; mỗi lần đổi cấu trúc có hàm nâng cấp và kiểm thử mở đề bản cũ |
| Kiểm thử | Mỗi hàm thuần có kiểm thử đơn vị; mỗi giai đoạn có ít nhất một kiểm thử trình duyệt chạy hết quy trình chính |

### Bộ dữ liệu kiểm thử dùng chung (cần chuẩn bị ở đầu giai đoạn A)
- `test/fixtures/de-mau-2025.txt` — một đề Toán 12 thật dạng chữ (giáo viên cung cấp): 12 câu trắc nghiệm, 4 câu đúng/sai, 6 câu trả lời ngắn.
- `test/fixtures/latex-40.txt` — 40 công thức theo tập lệnh F-A4.
- `test/fixtures/hinh-chop.json` — trạng thái ToánPad của hình chóp S.ABCD có thiết diện (dùng từ giai đoạn D).

---

## 6. Cách giao việc cho Claude (mẫu yêu cầu)

Mỗi lần giao **một tính năng**, ví dụ:

> Đọc `docs/soan-de/DAC-TA.md`, mục 1–4 và mục **F-A2**. Làm F-A2 trong module `de_editor`, hàm `chooseLayout`
> đặt ở `de_core`. Viết kiểm thử cho mọi tiêu chí chấp nhận của F-A2 trước, rồi mới viết giao diện. Không sửa
> module khác ngoài những module mục F-A2 nhắc tới. Khi xong, báo từng tiêu chí: đạt / chưa đạt, kèm bằng chứng.

Thứ tự đề xuất: **F-C2 (bản thử)** → F-A1 → F-A2 → F-A3 → F-A4 → F-A5 → F-A6 → F-A8 → F-A7 → giai đoạn B → C → D → E.
Giai đoạn D có thể làm song song với B nếu có người làm riêng ToánPad.

---

## 7. Câu hỏi cần giáo viên / chủ sản phẩm trả lời trước khi làm

1. Mã nguồn Phòng Học Số đặt ở repo nào? Hiện mã chỉ nằm trong trang claude.ai, chưa có trên GitHub. Đây là việc **bắt buộc** trước giai đoạn A.
2. Đánh số câu mặc định: bắt đầu lại ở mỗi Phần (cấu trúc 2025) hay liên tục cả đề? Đặc tả đang chọn **bắt đầu lại**.
3. Phiên bản Word thấp nhất phải mở được: Word 2016 hay Word 2013?
4. Bản PDF dạng ảnh (giai đoạn A) có chấp nhận được cho tới giai đoạn C không?
5. Đề mẫu thật cho `de-mau-2025.txt`: giáo viên cung cấp một đề (bỏ thông tin cá nhân).

**Trả lời (giáo viên xác nhận ngày 07/11/2026):**
1. Dùng repo hiện có `anyeennnn-code/Digital-classroom`, mã ở `plat/modules/de_*`.
2. Bắt đầu lại ở mỗi Phần (có tùy chọn “Đánh số liên tục”).
3. Để lại, quyết định ở giai đoạn C. (11/11/2026: chọn mặc định Word 2016 trở lên; tệp ghi compatibilityMode 15, chỉ dùng thẻ có từ Word 2010.)
4. Chấp nhận PDF dạng ảnh tới giai đoạn C (F-C4 nâng lên PDF chữ thật).
5. Tạm dùng đề mẫu do Claude soạn (`plat/tests/fixtures/de-mau-2025.txt`); thay bằng đề thật khi giáo viên gửi.

---

## 8. Tình trạng thực hiện

- Giai đoạn A: xong (phiên bản 33, 07/11/2026).
- Giai đoạn B (F-B1…F-B5): xong (phiên bản 44, 11/11/2026), module `de_figure`, kiểm thử `plat/tests/t_soande_b.js`. Khác đặc tả một chỗ: kéo từ ToánPad do chính khung ToánPad giữ con trỏ và gửi tọa độ (`{de:'drag-move'}`) thay cho lớp phủ trong suốt, vì lớp phủ chặn thao tác trên bảng.
- Giai đoạn D (F-D1…F-D4): xong (phiên bản 44), kiểm thử `plat/tests/t_toanpad_de.js`.
- Giai đoạn C: F-C1, F-C2, F-C3 xong (phiên bản 45, 11/11/2026), module `de_docx`, kiểm thử `plat/tests/t_soande_c.mjs`, `t_soande_c.js` (40/40 công thức thành OMML; đã mở lại bằng LibreOffice Writer, chưa thử trên Microsoft Word thật). F-C4 (PDF chữ thật) làm ở phiên bản 47 (xem dưới).
- Giai đoạn E (F-E1…F-E3): xong (phiên bản 46, 11/11/2026), module `de_publish` và phần `rich` trong Phiếu học tập, kiểm thử `plat/tests/t_soande_e.mjs`, `t_soande_e.js` (giả lập db, assets, user của claude.ai; chưa thử với lớp học thật). Lưu ý: như các phiếu sẵn có, dữ liệu phiếu (cả đáp án) nằm trong `sheets` mà học sinh đọc được; giao diện chỉ hiện đáp án sau khi nộp.
- F-C4 (PDF chữ thật): xong (phiên bản 47, 11/11/2026), `plat/modules/de_pdf/textpdf.js`, phông nhúng PHS Serif (bản cắt gọn, đổi tên của Liberation Serif, SIL OFL); kiểm thử `plat/tests/t_soande_f.mjs`, `t_soande_f.js` (đọc lại bằng poppler). Bản ảnh F-A7 giữ làm lựa chọn và làm đường lùi khi lỗi.
- Bảng số liệu (F-T1…F-T4): xong (phiên bản 125, 10/12/2026), `de_core/logic.js`, `layout.js`, `de_editor/editor.js`, `de_docx/build.js`; kiểm thử `plat/tests/t_soande_bang.js`, `t_soande.mjs`, `t_soande_c.mjs`. Thanh của bảng đặt ở lề trái ngoài trang (lề phải đã có thanh của câu); màn hẹp thì nằm ngay dưới bảng.
- F-C5 (MathType) và 34 lỗi L01 – L34: xong (phiên bản 130, 26/12/2026), kiểm thử `plat/tests/t_soande_mt.mjs`, `t_soande_sua.js`. Chưa thử trên Microsoft Word có cài MathType và với bộ gõ tiếng Việt trên máy thật (mới giả lập trong Chromium).
