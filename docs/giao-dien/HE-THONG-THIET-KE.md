# Hệ thống thiết kế BITEX EduHub

Tài liệu này là chuẩn khi thêm hoặc sửa giao diện. Phần A mô tả giao diện mới (công tắc `PHS_FLAGS.giao_dien_moi`), viết ngày 26/12/2026 theo mã hiện có. Phần B giữ quy định của giao diện cũ, chỉ còn dùng tới khi gỡ công tắc (việc 7.7). Lí do của từng quyết định nằm ở [`SPEC-GIAO-DIEN-MOI.md`](SPEC-GIAO-DIEN-MOI.md).

# A. Giao diện mới

## A1. Nơi khai báo

| Việc | Tệp |
|---|---|
| Mọi màu, phông, bo góc | `plat/modules/giao_dien/token.css`. Build chép tệp này vào cả trang chính và ToánPad, nên **chỉ sửa ở đây** |
| Khung trang, thanh tiêu đề | `giao_dien/khung.js` (`window.GD`) |
| Ô chọn, nhóm nút, thanh trượt | `giao_dien/dieu_khien.js` (`window.GX`) |
| Lưới thẻ có bộ lọc | `giao_dien/the.js` (`THE.luoi`) |
| Kho thẻ thiết bị hai mặt | `labcore/kho.js` (`window.KHO`) |
| Bộ vẽ thiết bị | `labcore/ve3.js` (`window.V3`) |
| Xem đủ 18 thành phần, mọi trạng thái | `plat/tests/fixtures/thanh_phan.html` |
| Mặc định bật hay tắt | một dòng `giao_dien_moi:true` (bật từ phiên bản 128) ở đầu `plat/shell.html` |

CSS của giao diện mới viết dưới `html.gdm`; giao diện tối là `html.gdm.gdm-d`.

## A2. Màu

- Giao diện dùng **một màu xanh** `--accent` (sáng `#0B5CA8`, tối `#7CC0EC`). Không đặt màu riêng cho từng phân hệ.
- Màu khác chỉ dùng khi có nghĩa: đỏ là Thoát hoặc xóa, xanh lá là đạt hoặc đã xong, cam là cảnh báo an toàn, vàng là yêu cầu cần đạt, con trỏ bàn phím và biểu tượng ba nút Hướng dẫn, Góp ý, Cài đặt.
- Môn học có màu tag riêng: Vật lí `#C2410C`, Hóa học `#7E22CE`, Sinh học `#15803D`, Toán `#BE185D`, KHTN `#0F766E`, Công nghệ `#854D0E`, Tin học `#475569`.
- Màu của nội dung (dãy số liệu `--c1` … `--c6`, nguyên tố, hóa chất, màu bút) không đổi theo giao diện.
- Chữ nằm thẳng trên nền trang dùng `--ink`. `--muted` chỉ dùng trên `--surface`, `--panel`, `--raise`.
- Tương phản tối thiểu 4,5 : 1 ở cả sáng và tối; `t_nghiemthu.js` đo trên màu thật của màn hình.

## A3. Chữ

| Chỗ dùng | Phông, cỡ |
|---|---|
| Tên màn hình trên thanh tiêu đề | Archivo 700, 19 px, viết hoa |
| Tên bài trên thanh tiêu đề | IBM Plex Sans 600, 19 px, chữ thường (có công thức, đơn vị) |
| Tiêu đề khung | 18 px / 600 |
| Chữ thường, nút | 15 px |
| Chữ phụ | 14 px; nội dung không nhỏ hơn 13 px |
| Số liệu trong bảng, lệnh | JetBrains Mono |
| Công thức | MathJax, STIX Two |

Sổ NoteMath có phông riêng, lưu cùng trang ở `notemath/phong-so/`. Trang đề của Soạn đề dùng phông của đề thi. Hai phần này không theo phông giao diện.

## A4. Kính và máy yếu

- Mỗi màn hình tối đa ba lớp kính: thanh phân hệ, thanh tiêu đề, một thanh lọc hoặc thanh bước. Thẻ, cột, hộp thoại dùng nền đặc.
- Kính tự đổi sang nền đặc khi: trình duyệt không có `backdrop-filter`; máy bật giảm trong suốt; hoặc trang đo thấy cuộn chậm (trung vị trên 38 ms một khung), khi đó `<html>` có thêm lớp `gdm-nhe` và nhớ tới hết phiên.
- Mọi quy tắc CSS mới phải đọc được khi kính đã thành nền đặc.

## A5. Bố cục

- Thanh phân hệ 104 px bên trái, nút Trang chủ đứng yên ở trên. Rộng ≤ 900 px thì thu thành thanh trên cùng có nút menu.
- Đầu mỗi phân hệ là một thanh tiêu đề: biểu tượng, tên, một dòng phụ, thẻ ở giữa, nhóm nút, nút Thoát ở ngoài cùng bên phải.
- Thí nghiệm ảo, STEM, Mô phỏng mở ra ở danh mục dạng lưới có bộ lọc. Danh sách bài không hiện trong bài.
- Không cuộn ngang từ 390 đến 1920 px. Bài thí nghiệm ở 1366 × 768 thấy bàn và thông số cùng lúc.
- Vùng bấm cao tối thiểu 40 px, trên điện thoại 44 px.

## A6. Thêm một màn hình mới

1. Dùng thành phần có sẵn (bảng TP1 – TP18 ở SPEC mục 4). Chưa có thì thêm vào `giao_dien` và vào `thanh_phan.html`, không viết riêng trong phân hệ.
2. Câu chữ mới phải có bản tiếng Anh trong `en.js` của module. Chữ vẽ trên canvas qua `fitCanvas` được dịch tự động theo cùng bảng câu.
3. Ô chọn, thanh trượt giữ ô gốc trong trang. Mã tự đổi giá trị thì gọi `GX.mark(ô)`.
4. Chạy `t_giaodien.js` và mục của phân hệ đó trong `t_nghiemthu.js`.

## A7. Đồ thị và hình 3D

Quy định ở phần B vẫn còn hiệu lực cho hai mục: *Chuẩn đồ thị chung* (phiên bản 61) và *Vẽ 3D: ba bộ vẽ* (phiên bản 117).

# B. Giao diện cũ (phiên bản 58 – 127)

Bốn nguyên tắc (giáo viên đặt ra): **Khoa học** (chính xác, rõ ràng), **Chuyên nghiệp** (có cấu trúc, hợp môi trường giáo dục), **Dễ dùng** (không phải làm quen lâu), **Trực quan** (ưu tiên đồ thị, biểu đồ, bảng tính, mô hình).

### Màu (token trong `plat/shell.html`, đồng bộ ở `toanpad/src/trang.html`)

| Token | Sáng | Tối | Dùng cho |
|---|---|---|---|
| `--navy` / `--navy2` | #0F2A4C / #16385F | #1A4385 / #22529E (xanh hoàng gia, tách khỏi nền tối) | Thanh phân hệ (màu chủ đạo Navy Blue) |
| `--accent` | #1A63D6 | #5C9BFF | Màu nhấn Scientific Blue: nút chính, mục đang chọn, liên kết |
| `--accent-soft` | #E7EFFC | #16294A | Nền mục đang chọn |
| `--bg` | #EDF1F6 | #0B1220 | Nền trang (xám rất nhạt) |
| `--title` | #0F2A4C | #F2F6FC | Tên phân hệ, chữ trên nút công cụ |
| `--work` | #DDE4ED | #070C16 | Vùng làm việc quanh trang giấy (NoteMath) – đậm hơn nền để trang nổi lên |
| `--bar` | #F4F7FC | #152037 | Thanh tùy chọn (dưới thanh công cụ) |
| `--btn-ink` | #1550B0 | #8DBBFF | Chữ nút thao tác (nút viền xanh) |
| `--go` / `--go-ink` | #13855C / trắng | #2FB27A / #06140D | Nút liên kết sang phân hệ khác (`.btn.go`) |
| `--tb` | #E4ECF7 | #16233A | Nền thanh công cụ NoteMath |
| `--surface` | #FFFFFF | #111A2B | Thẻ, ô nhập |
| `--panel` | #EEF2F7 | #172236 | Nền nhóm nút, tiêu đề bảng |
| `--ink` / `--muted` | #0F1D30 / #56667D | #E5ECF6 / #97A6BC | Chữ chính / chữ phụ (đều đạt WCAG AA trên `--bg`) |
| `--line` / `--line2` | #E2E8F0 / #CBD5E1 | #223049 / #2F3F5C | Viền thẻ / viền nút, ô nhập |
| `--good` `--bad` `--warn` | #16805A #C23B2A #A86A0C | … | Đạt / Chưa đạt / Lưu ý |
| `--c1…--c6` | xanh, đỏ cam, lục, tím, hổ phách, lam ngọc | bản sáng hơn | Bảng màu dãy số liệu của đồ thị, biểu đồ |

Thanh phân hệ định nghĩa lại các token trong phạm vi `.rail` (chữ sáng trên nền navy), nên khối con (nút chọn ngôn ngữ, giao diện) tự đổi theo.

### Chữ

- Giao diện: **Inter** (Google Fonts, có tiếng Việt), số dùng `tabular-nums` để cột số thẳng hàng.
- Công thức: MathJax (phông TeX, đủ phân số, căn, tích phân, ma trận); chữ toán ngoài MathJax (`.math`, số đo trong `.kv`) dùng `--f-math` = STIX Two Text → STIX Two Math → Cambria Math; thẻ `<math>` dùng STIX Two Math / Cambria Math / Latin Modern Math.
- Mã, ô lệnh: JetBrains Mono.

### Hình khối

- Bo góc: `--r-sm` 6 px (nút trong nhóm), `--r` 8 px (nút, ô nhập, ô số liệu), `--r-card` 10 px (thẻ, khung). Không dùng bo 12–16 px.
- Thẻ phẳng: nền `--surface`, viền 1 px `--line`, **không đổ bóng**; chỉ hộp nổi (thả xuống, hộp thoại) dùng `--shadow-lg`.
- Nút: cao 36 px (nhỏ 30 px), nút chính nền `--accent` không bóng; di chuột đổi viền sang `--accent`.
- Bảng số liệu: tiêu đề nền `--panel`, chữ hoa nhỏ; dòng chẵn tô nhạt; số `tabular-nums`.

### Biểu tượng

Biểu tượng nét (line icon) SVG 24 × 24, nét 1,7–1,8 px, đầu tròn, **một màu** theo chữ (`currentColor`); không dùng emoji (trừ sticker là nội dung của NoteMath). Mục đang chọn trên thanh phân hệ: biểu tượng màu `--accent`, vạch nhấn bên trái.

### Phân lớp (phiên bản 59)

Mỗi màn hình có bốn lớp, mỗi lớp một màu để mắt phân biệt ngay: **nền trang** (`--bg`) → **thẻ, thanh công cụ** (`--surface`, viền `--line`/`--line2`) → **thanh tùy chọn** (`--bar`, xanh rất nhạt) → **vùng làm việc** (`--work`, xám đậm hơn; trang giấy, bảng vẽ màu trắng nằm trên đó).

- **Đầu phân hệ** (`.vhead`): dải trắng có vạch màu nhấn 4 px bên trái, tên phân hệ 25 px đậm màu `--title`, ô biểu tượng nền màu nhấn, biểu tượng trắng.
- **Nút thao tác** (`.btn`): viền xanh nhạt, chữ xanh đậm `--btn-ink`, đậm 600; di chuột thì nền `--accent-soft`. Nút chính (`.btn.pri`) nền đặc màu nhấn. Nút đang bật (`aria-pressed`) nền đặc màu nhấn.
- **Thẻ đang chọn** (thanh thẻ ToánPad): nền đặc màu nhấn, chữ trắng.

### Phiên bản 60

- **Đầu phân hệ** (`.vhead`) nền navy chuyển sang navy sáng hơn, chữ trắng, vạch xanh nhạt bên trái; token được định nghĩa lại trong `.vhead` nên nút, ô chọn, nhóm nút bên trong tự đổi màu sáng.
- **Nhóm nút chọn** (`.seg`: Vật lý / Hóa học…, Bài thí nghiệm / Thiết bị, Radian / Độ): mục đang chọn tô đặc màu nhấn, chữ trắng (trên nền navy: chữ navy).
- **Chip chủ đề** (`#bdBench`): nền xanh nhạt, viền xanh, chữ đậm; chip đang chọn tô đặc.
- **NoteMath**: thanh công cụ nền `--tb`, mỗi nút là ô trắng có viền, nút đang dùng tô đặc; thanh tùy chọn nền trắng, nút đang chọn tô đặc.
- **Nút liên kết phân hệ** (`.btn.go`, xanh lá): Chụp vào NoteMath, Gửi sang ToánPad, Gửi sang NoteMath, Gửi vào đề, Cách sửa lỗi thao tác, Mở Hình không gian / Vẽ hàm này trong ToánPad. Thêm nút đưa dữ liệu sang phân hệ khác → dùng lớp `go`.

### Phiên bản 61

#### Chuẩn đồ thị chung (Thí nghiệm ảo, STEM, ToánPad)

| Thành phần | Quy định | Ở đâu |
|---|---|---|
| Màu dãy số liệu | 6 màu theo thứ tự `--c1…--c6` (xanh #1A63D6, đỏ cam #D2492F, lục #14946A, tím #7448CC, hổ phách #BF7608, lam ngọc #0B879B); dãy không ghi màu tự lấy màu theo thứ tự | `drawChart` (core/app.js), `GCOL`, `CCOL`, `--s1…--s6` (ToánPad) |
| Lưới | `--line`, 1 px | cả hai |
| Trục | `--ink`, 1,3 px | cả hai |
| Số trên trục | 12 px, `--muted`, dấu phẩy thập phân (`vn()`), chữ số thẳng cột | cả hai |
| Tên trục | 12,5 px, `--ink`, dạng **“đại lượng (đơn vị)”** – vd. `F (N)`, `t (s)`, `t (ngày)`; trục ngang ghi giữa, dưới số; trục đứng xoay dọc bên trái | cả hai |

Thêm đồ thị mới: dùng `drawChart` (canvas) hoặc `chartFrame` (SVG, ToánPad), không tự vẽ trục riêng; ghi tên trục kèm đơn vị trong ngoặc.

#### Hướng dẫn lần đầu (module `tour`)

Lần đầu mở mỗi phân hệ: 2–4 gợi ý (khung sáng quanh vùng, hộp chữ có Bước i/n, Bỏ qua, Trước, Tiếp/Xong; Esc, ←/→). Nút “Hướng dẫn nhanh” ở chân thanh phân hệ xem lại. Thêm nút chính mới cho phân hệ → thêm gợi ý vào `STEPS` trong `tour/tour.js` và bản dịch vào `tour/en.js`.

#### Khác
- Thanh đầu khung bên cạnh NoteMath nền navy; “Toàn trang” nút nổi bật xanh nhạt, “Đóng” viền trắng; nút liên kết trong khung cũng xanh lá.
- Chip, nhãn (badge) bo 6 px; màu riêng từng phân hệ của bàn thí nghiệm (`--bcol`) thống nhất về màu nhấn.
- Bản dịch tiếng Anh: ToánPad → **MathPad**, THCS → **Secondary School**, THPT → **High School**.

### Phiên bản 62

Giao diện tối: `--navy` đổi từ #0A1830 (gần trùng nền #0B1220) sang #1A4385, `--navy2` #22529E, để thanh phân hệ, đầu phân hệ, đầu khung bên cạnh nổi rõ trên nền tối; chữ trắng 9,6:1. Nhãn nhóm thanh phân hệ dùng token `--rail-grp` (sáng #8095B2, tối #B9C8DE).

### Phiên bản 63

Mục đang chọn luôn **tô đặc màu nhấn** (chữ `--accent-ink`) ở cả hai giao diện: phân hệ đang mở trên thanh phân hệ (nền xanh sáng #8DBBFF, chữ navy), bài đang mở trong thư viện Thí nghiệm ảo / STEM, nút bật (`aria-pressed`), lựa chọn trong danh sách (`.simb`), nút bật của NoteMath (`.btn.on`, sơ đồ tư duy), ToánPad (nút bật, thẻ bàn phím, bước dựng). Mục trong danh sách đối tượng ToánPad: nền `--accent-soft` kèm vạch màu nhấn trái. `--accent-soft` tối đổi #16294A → #234A85 cho rõ trên nền tối.

### Phiên bản 64 – giao diện C (giáo viên duyệt 18/11/2026)

Bản mẫu duyệt: 4 nguyên tắc Scientific, Professional, Intuitive, Visual Learning.

- **Thanh phân hệ hẹp 84 px**: biểu tượng nét trên, tên dưới (11 px); nhóm cách nhau bằng vạch mảnh (không còn nhãn chữ hoa). Chân thanh: nút **Hướng dẫn** (`#tourAgain`, module tour) và **Cài đặt** (`#setBtn`) mở hộp nổi `#rpop` (Ngôn ngữ, Giao diện, Bản minh họa); Esc hoặc bấm ra ngoài thì đóng (`SHELL.settings(open)`). ≤ 900 px giữ thanh trên cùng + menu thả xuống, hộp Cài đặt hiện thẳng trong menu.
- **Đầu phân hệ**: dải trắng sát mép trên, viền dưới, tên 21 px đậm, mô tả 13,5 px; bỏ ô biểu tượng. Phân hệ canh lề 24 px (`#main>.view{padding-inline:24px}`, dải đầu kéo ra sát mép bằng lề âm).
- **Không dùng chữ hoa toàn bộ** cho nhãn (bảng, nhóm thư viện, Mục tiêu / Yêu cầu cần đạt, nhãn nhóm thanh công cụ NoteMath).
- **Bàn thí nghiệm (Thí nghiệm ảo, STEM)**: thanh 3 bước `#bdSteps` (`thinghiem/steps.js`) đầu `.bwrap` – Thí nghiệm ảo: Chọn bài → Đo và ghi số liệu → Kết luận; STEM: Chọn đề tài → Lắp và chạy thử → Đánh giá, cải tiến; bước tự suy ra (chưa mở bài / đã mở bài hoặc có thiết bị / khung kết quả có “Đạt” hoặc “Chưa đạt”). Ba cột 240 | bàn | 330 px từ 1200 px; ô thiết bị dạng thẻ viền, 3 cột (4 cột trên điện thoại); số đo `.kv b` 22 px.
- **NoteMath**: nút mở ToánPad / Máy tính viền xanh lá (liên kết phân hệ).

### Phiên bản 65

ToánPad đồng bộ giao diện C: khi chạy trong Phòng Học Số (`html.embed`, gắn ở `09_khoi_dong.js`) nội dung trải hết bề rộng, nền trong suốt, canh lề theo trang chính (`.tpframe` bỏ viền, nền); ≤ 700 px (khung bên cạnh NoteMath) lề 10 px. Nhãn `.panel h2` (Dòng lệnh, Kết quả, Đơn vị góc…) viết thường 15 px chữ đậm; nhãn kết quả, nhóm, danh sách đối tượng viết thường. Mở riêng `toanpad.html` vẫn như cũ (khung 1180 px giữa trang).

### Phiên bản 76 – mỗi phân hệ một màu (giáo viên chọn 19/11/2026)

Giáo viên chọn qua 4 vòng bản mẫu: phương án A (màu riêng từng phân hệ), đầu phân hệ kiểu A2, thanh phân hệ cách 3, hàng thẻ viên thuốc (hàng thẻ 1) trên nền 1. Mã ở khối CSS “Phiên bản 76” cuối `plat/shell.html` và cuối `toanpad/src/trang.html`.

**Phông chữ**: Be Vietnam Pro (giao diện, tiêu đề – `--f-body`, `--f-display`, ToánPad `--ui`); công thức vẫn STIX Two. **Từ phiên bản 126: Plus Jakarta Sans** thay Be Vietnam Pro ở mọi chỗ trên (giáo viên chọn 16/12/2026); số liệu JetBrains Mono, công thức STIX Two (cả ToánPad `--math`), đề thi Times New Roman.

**Màu phân hệ** (`#v-<id>{--mod, --mod-ink}`; `--mod` để trang trí, `--mod-ink` cho chữ và nút có chữ trắng, đủ tương phản):

| Phân hệ | `--mod` | `--mod-ink` |
|---|---|---|
| NoteMath | #6E56CF tím | #6E56CF |
| Soạn đề | #C2255C đỏ mận | #C2255C |
| Thí nghiệm ảo | #2B9348 xanh lá | #237A3B |
| Thí nghiệm STEM | #D9480F cam | #C03E0B |
| ToánPad | #3B5BDB xanh lam | #3B5BDB |
| Video bài giảng | #F59F00 vàng nghệ | #B35C00 |
| Giả lập máy tính | #0B7285 xanh dầu | #0B7285 |
| Phiếu học tập | #E64980 hồng | #C92A6B |

Trong mỗi phân hệ, `--accent`, `--accent-soft`, `--btn-ink` (và các biến `--*-main` của đầu phân hệ) lấy theo màu phân hệ, nên nút chính, mục đang chọn, dải hướng dẫn… đổi màu theo phân hệ mà không phải sửa CSS của module. Giao diện tối: `--mod-ink` = màu phân hệ pha 38 % trắng, chữ trên nút màu là #10162E. Nút đưa dữ liệu sang phân hệ khác giữ màu xanh lá `.btn.go`.

**Thanh phân hệ** (cách 3): nền sáng (`--rsurf` #FFFFFF; tối #141B2E), bóng nhẹ bên phải; mỗi liên kết có ô biểu tượng 38 px tô đặc màu riêng của phân hệ (`--mc` trong `style` của `a[data-v]`), biểu tượng trắng; phân hệ đang mở: nền màu phân hệ nhạt 14 %, vạch trái 4 px, chữ đậm, vòng viền quanh ô. Logo nền chuyển xanh lam → tím.

**Đầu phân hệ** (A2): vạch màu phân hệ 5 px trên cùng, nền chuyển từ màu phân hệ 14 % sang trắng, ô biểu tượng 52 px màu đặc (`.vic`, do `SHELL` chép từ thanh phân hệ), tên 24 px đậm 800.

**Hàng thẻ** (viên thuốc, nền 1): `#bdBench`, `#stemTab`, nhóm nút trong đầu phân hệ (`.vhead .seg`) và thanh thẻ ToánPad (`.tabs`): dải nền màu phân hệ khoảng 20 % (`--tint`), bo 14 px; mỗi thẻ là viên thuốc nền trắng viền nhạt; thẻ đang chọn tô đặc `--mod-ink`, chữ trắng, bóng màu. Thêm hàng thẻ mới cho một phân hệ → dùng cùng quy tắc (thêm bộ chọn vào khối Phiên bản 76).

### Phiên bản 77 – bên trong NoteMath (giáo viên chọn cách 1)

Khối CSS “Phiên bản 77” cuối `plat/modules/notemath/view.html`, dùng `--mod`, `--mod-ink`, `--tint` của khung trang (tím NoteMath). Thanh công cụ nền trắng; nhãn nhóm và biểu tượng màu tím; mỗi nút là ô tím rất nhạt viền tím nhạt; công cụ đang dùng ô tím đặc, biểu tượng trắng. Thanh tùy chọn (`#nm-tool-options`) và hàng thẻ trang (`#nm-bar-bottom .nm-tab`) là viên thuốc trên dải tím nhạt như hàng thẻ chung; chỉ áp cho nút `.btn` – ô màu bút `.pen-slot`, chấm màu `.dot`, chấm cỡ nét `.size-dot` giữ nguyên. Nền quanh trang giấy ngả tím rất nhẹ. Không chọn cách tô màu theo từng nhóm công cụ.

### Phiên bản 78 – khung bên cạnh NoteMath, bên trong ToánPad, hướng dẫn ToánPad

- **Khung bên cạnh NoteMath** (`notemath/view.html` khối “Phiên bản 78”; `start.js` gắn `data-k` = `toan` | `calc` cho `.nm-dock` và chép ô biểu tượng `.nm-dic` từ thanh phân hệ): đầu khung như đầu phân hệ thu nhỏ theo màu công cụ đang mở – ToánPad xanh lam #3B5BDB, Giả lập xanh dầu #0B7285 (`--dm`): vạch màu 4 px trên cùng, nền chuyển nhẹ, ô biểu tượng 30 px, Toàn trang tô đặc, Đóng viền viên thuốc. Giả lập trong khung dùng màu xanh dầu (`#nmDockCalc` đặt lại `--mod`, `--accent`…), không lấy màu tím của NoteMath.
- **Bên trong ToánPad** (`trang.html` khối “Phiên bản 78”, giống NoteMath cách 1): nút nhóm trên thanh của hình (`.tpbar .tpb`) ô xanh lam rất nhạt, chữ và biểu tượng xanh lam, nhóm đang dùng tô đặc; tiêu đề mục cột trái màu xanh lam có vạch 4 px phía trước; cột trái viền xanh lam 3 px trên cùng; khung hình viền xanh lam nhạt; nút chính tô xanh lam.

### Phiên bản 79 – phân hệ Mô phỏng

- Màu phân hệ (phiên bản 80): tím hoa cà `--mod:#AE3EC9` (trang trí, ô biểu tượng, vạch đầu trang), `--mod-ink:#9C36B5` (chữ, nút chữ trắng – tương phản 5,8 : 1). Giáo viên chọn sau khi so sánh 4 phương án (xanh chàm ban đầu gần trùng ToánPad; mận trùng họ Soạn đề, Phiếu; xanh lơ trùng sắc Giả lập máy tính).
- Biểu tượng: quỹ đạo quanh hạt nhân (ba elip xoay 0°, 60°, 120° và chấm tâm), nét 1,8 như các biểu tượng khác.
- Mục trong danh mục: tên, nhãn lớp, hàng huy hiệu nhỏ 11 px – `MP` (màu phân hệ nhạt), `Đang chuyển đổi` (cam nhạt), `Mở rộng` (viền xám). Mục đang mở tô đặc, huy hiệu nền trắng mờ.
- Thanh phân hệ có 9 phân hệ: ở màn hình rộng ô biểu tượng 34 px, đệm dọc 6/5 px.

### Phiên bản 102 – phân hệ Cấu trúc phân tử

- Màu như Phiếu học tập (giáo viên chọn 25/11/2026): `#v-phan-tu{--mod:#E64980;--mod-ink:#C92A6B}` – hai phân hệ cùng màu; tên “Cấu trúc phân tử”.
- Thanh chủ đề `#ptTopics`: viên thuốc trên dải `--tint`, chủ đề đang chọn tô đặc `--mod-ink`, cuộn ngang (`HSX`) – cùng kiểu hàng chủ đề `#bdBench` của Thí nghiệm ảo.
- Biểu tượng: ba quả cầu nối que, nét một màu 1,8 px.
- Thanh phân hệ có 10 mục. Từ 901 px ô biểu tượng 30 px, lề trên dưới 4/3 px, để màn hình cao 860 px vẫn thấy đủ (khối CSS “Phiên bản 102” cuối `shell.html`).
- Bên trong phân hệ:
  - Ba cột thư viện | khung 3D | thông tin; ≤ 1250 px khung thông tin xuống dưới; ≤ 900 px một cột.
  - Nút “Gửi sang NoteMath” dùng `.btn.go`.
  - Cặp electron không liên kết vẽ màu tím nhạt, sáng hơn ở giao diện tối.

### Phiên bản 117 – Vẽ 3D: ba bộ vẽ, mỗi bộ một việc (giáo viên chốt 07/12/2026)

BITEX EduHub giữ **ba bộ vẽ 3D song song**, không gộp, không viết bộ thứ tư. Lí do và các lỗi đã sửa: `docs/ve-3d/SPEC.md`.

| Nội dung 3D | Bộ vẽ | Phép chiếu | Nét khuất |
|---|---|---|---|
| Hình học không gian (đa diện, khối tròn xoay, mặt cong, Oxyz) | ToánPad – Hình không gian (SVG, `toanpad/src/05*.js`) | Song song, trục z hướng lên | Đa diện tính theo mặt (`makeOcc`, `userOcc3`), mặt cong theo bộ đệm độ sâu (`zbuf3`); phần khuất là **nét đứt**, chỗ chuyển tìm bằng chia đôi (`segParts`) |
| Phân tử, tinh thể, phức chất | Cấu trúc phân tử (Canvas2D, `phantu/render.js`) | Phối cảnh nhẹ | Vẽ xa → gần (thuật toán họa sĩ), **không có nét đứt** |
| Minh họa trong Mô phỏng | Canvas2D của từng mục (`mophonghientuong/sims_*.js`) | Góc nhìn cố định (xiên) | Cạnh khuất ghi sẵn trong dữ liệu của mục |

Quy tắc khi thêm nội dung:
- Mô phỏng chỉ vẽ hình 3D **tĩnh, góc nhìn cố định** để minh họa hiện tượng.
- Cần xoay, dựng, đo thì đặt nút mở sang ToánPad (hình học) hoặc Cấu trúc phân tử (phân tử, tinh thể), **kèm đúng tham số đang xem**:
  - ToánPad: tin nhắn `{toanpad:'solid', kind, d}` (mẫu khối, kích thước) hoặc `{toanpad:'solid', fresh, cmds}` (lệnh);
  - Cấu trúc phân tử: thuộc tính `link:{l, ok(), when(p), go(p)}` của khung `MPS2` gọi `PHANTU.open({k, mode})` hoặc `PHANTU.open({crystal:{…}})`;
  - nút màu xanh lá `.btn.go`; nút chỉ hiện khi phân hệ đích có trên trang và tham số đang chọn có mô hình tương ứng.
- Không viết bộ vẽ 3D thứ tư; không chép mô hình của phân hệ này sang phân hệ kia.
- Chỉnh ToánPad – Hình không gian thì chạy `tests/t_ve3d.js`: hình đứng yên của 15 khối có sẵn và 9 mặt cong phải giống hệt mốc trong `tests/fixtures/ve3d-svg` (cố ý đổi hình thì ghi lại bằng `--ghi` và ghi lí do).
- Nét khuất trong ToánPad (phiên bản 118, giáo viên quyết định 08/12/2026):
  - khối tự dựng (hình chóp, lăng trụ) che được cạnh của khối có sẵn: phần bị che là nét đứt;
  - khối nội tiếp trong khối tròn (cầu, trụ, nón) giữ nét khuất của chính nó, mặt bao ngoài coi là trong suốt;
  - đoạn, đường, đa giác nằm trong khối tròn là nét đứt;
  - trụ, nón, cầu **tự dựng** không che đối tượng khác (Q2 không làm).
- Hình mặt cong khi kéo xoay, tự xoay được phép thưa hơn; mọi đường xuất hình (Tải PNG, Tải SVG, Gửi sang NoteMath, Soạn đề) phải đủ mật độ.
