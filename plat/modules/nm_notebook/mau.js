NM.def('modules/notebook/mau', function (__req, __exp) {
/**
 * Sổ mẫu (mục 49 – bài thực hành mẫu, mục 51 – xử lý sự cố): 6 bài kết hợp nhiều tính năng và một sheet tra cứu sự cố.
 * Chỉ dùng các loại đối tượng chung (chữ, bảng, công thức, đường kẻ); công thức được phân hệ Công thức vẽ lại bằng MathJax khi mở sổ.
 */
const { makeObject, uid } = __req('core/objects');
const { createEmptyDoc, createPage, createSheet } = __req('core/store');

const INK = '#1d2b53', RED = '#d62828', BLUE = '#1f6feb';
const text = (x, y, s, o = {}) => {
  const fs = o.fontSize || 22, lines = String(s).split('\n');
  return makeObject('text', { x, y, w: Math.min(900, Math.max(...lines.map((l) => l.length)) * fs * 0.52 + 16), h: lines.length * fs * 1.3 + 8, data: { text: s, fontSize: fs, bold: !!o.bold, frame: !!o.frame }, style: { color: o.color || INK, width: 2, ...(o.fill ? { fill: o.fill } : {}) } });
};
const formula = (x, y, tex, o = {}) => makeObject('formula', { x, y, w: Math.max(60, tex.length * 9), h: 54, data: { tex, svg: null, color: o.color || INK, size: o.size || 32 }, style: { color: o.color || INK, width: 0 } });
const table = (x, y, cells, o = {}) => makeObject('table', { x, y, w: (o.cw || 120) * cells[0].length, h: 44 * cells.length, data: { cells, header: o.header !== false, fontSize: 20 }, style: { color: INK, width: 1.5 } });
const arrow = (a, b, color = BLUE) => { const pad = 16, x = Math.min(a[0], b[0]) - pad, y = Math.min(a[1], b[1]) - pad;
  return makeObject('line', { x, y, w: Math.abs(b[0] - a[0]) + 2 * pad, h: Math.abs(b[1] - a[1]) + 2 * pad, style: { color, width: 3, dash: null }, data: { arrowStart: false, arrowEnd: true, path: 'straight', x1: a[0] - x, y1: a[1] - y, x2: b[0] - x, y2: b[1] - y } }); };
const hint = (x, y, s) => text(x, y, s, { fontSize: 18, color: '#5b6b80', frame: true, fill: '#f3f6fa' });

function buildSample() {
  const doc = createEmptyDoc('Sổ mẫu NoteMath – 6 bài thực hành');
  const s1 = doc.sheets[0]; s1.name = 'Bài mẫu';
  const s2 = createSheet('Xử lý sự cố'); doc.sheets.push(s2);
  doc.paper = { ...doc.paper, type: 'grid' };
  const P = [];
  // Bài 1
  P.push([
    text(60, 50, 'Bài 1. Khảo sát hàm số y = x³ − 3x + 1', { fontSize: 30, bold: true }),
    text(60, 110, 'Đạo hàm và nghiệm của đạo hàm:'),
    formula(60, 150, "y' = 3x^{2} - 3 = 0 \\Leftrightarrow x = \\pm 1"),
    text(60, 240, 'Bảng biến thiên:'),
    table(60, 280, [['x', '−∞', '−1', '1', '+∞'], ["y'", '', '+  0  −', '−  0  +', ''], ['y', '−∞', '↗ 3', '↘ −1 ↗', '+∞']], { cw: 140 }),
    hint(60, 440, 'Thử: mở ToánPad → thẻ Đồ thị → gõ x^3 - 3x + 1 → bấm "Gửi sang NoteMath".\nHình đồ thị vào trang này; chọn hình rồi bấm "Mở lại ở ToánPad" để sửa tiếp.'),
    text(60, 540, 'Kết luận: hàm số đồng biến trên (−∞; −1) và (1; +∞), nghịch biến trên (−1; 1).', { color: RED }),
  ]);
  // Bài 2
  P.push([
    text(60, 50, 'Bài 2. Dựng tam giác đều bằng thước và compa', { fontSize: 30, bold: true }),
    text(60, 110, '1. Bấm phím R (hoặc nút Dụng cụ) để đặt thước kẻ lên trang.\n2. Viết bút sát mép thước: nét bám thẳng theo mép → đoạn AB.\n3. Chọn Compa: kéo kim đặt ở A, kéo khớp để bán kính bằng AB, kéo đầu chì vẽ cung.\n4. Làm lại từ B: hai cung cắt nhau tại C. Nối AC, BC.\n5. Dùng Thước đo độ kiểm tra góc ACB = 60°.'),
    hint(60, 300, 'Mẹo: bấm vào chấm tròn trên dụng cụ để xoay; giữ Shift khi xoay để bắt góc 15°.\nDụng cụ không in ra khi xuất PDF, PNG.'),
    text(60, 400, 'Kiểm tra bằng ToánPad: thẻ Hình học có sẵn dựng hình động, đo góc, đo độ dài.'),
  ]);
  // Bài 3
  P.push([
    text(60, 50, 'Bài 3. Hóa học: phản ứng của nhôm với axit sunfuric loãng', { fontSize: 30, bold: true }),
    formula(60, 120, '\\ce{2Al + 3H2SO4 -> Al2(SO4)3 + 3H2 ^}', { color: RED }),
    text(60, 210, 'Tỉ lệ số mol:'),
    table(60, 250, [['Chất', 'Al', 'H₂SO₄', 'Al₂(SO₄)₃', 'H₂'], ['Hệ số', '2', '3', '1', '3'], ['Số mol (mol)', '0,2', '0,3', '0,1', '0,3']], { cw: 150 }),
    hint(60, 410, 'Công thức hóa học: nút Công thức (phím F) → nhóm Hóa học → \\ce{…}.\nXem phản ứng: Thí nghiệm ảo → Hóa học → bàn Phản ứng vô cơ → "Chụp vào NoteMath".'),
  ]);
  // Bài 4
  const t4 = text(60, 120, 'Đo cường độ dòng điện và hiệu điện thế trong mạch nối tiếp', { frame: true });
  const b4 = table(560, 230, [['Lần đo', 'U (V)', 'I (A)', 'R = U/I (Ω)'], ['1', '3,0', '0,10', '30'], ['2', '6,0', '0,20', '30'], ['3', '9,0', '0,30', '30']], { cw: 110 });
  P.push([
    text(60, 50, 'Bài 4. Vật lý: ghi số đo từ Thí nghiệm ảo', { fontSize: 30, bold: true }), t4, b4,
    makeObject('line', { x: 0, y: 0, w: 1, h: 1, style: { color: BLUE, width: 3 }, data: { arrowStart: false, arrowEnd: true, path: 'straight', x1: 0, y1: 0, x2: 1, y2: 1, from: t4.id, to: b4.id } }),
    hint(60, 470, 'Thí nghiệm ảo → Vật lý → Mạch một chiều → bấm "Chụp vào NoteMath": hình bàn thí nghiệm\nvà số liệu đo vào trang. Mũi tên trên dính vào hai khung: kéo khung, mũi tên đi theo.'),
    formula(60, 580, 'R = \\frac{U}{I} = \\frac{3{,}0}{0{,}10} = 30\\ \\Omega'),
  ]);
  // Bài 5
  P.push([
    text(60, 50, 'Bài 5. Viết tay trên giấy kẻ dòng', { fontSize: 30, bold: true }),
    text(60, 110, '• Năm cây bút trên thanh tùy chọn nhớ riêng loại bút (bi, dạ, máy, chì, lông), màu, độ dày.\n• Chế độ "Tự kẻ thẳng": nét gần thẳng thành đường thẳng; "Tự thành hình": vòng tròn, tam giác vẽ tay thành hình đẹp.\n• Viết xiêu dòng: Chọn (V) → khoanh vùng → "Căn dòng".\n• Thiếu chỗ: công cụ Chèn khoảng trống (phím I), kéo xuống.\n• Bút nháp: nét mờ, đổi công cụ là mất. Bút laser: chỉ khi giảng.', { fontSize: 20 }),
    hint(60, 330, 'Đổi giấy: nút Chọn giấy → Kẻ dòng, Ô ly…; khổ A0–A8, Letter; dọc hoặc ngang.'),
  ]);
  // Bài 6
  P.push([
    text(60, 50, 'Bài 6. Chữa đề thi PDF và quay bài giảng', { fontSize: 30, bold: true }),
    text(60, 110, '1. Nút Nhập file PDF: mỗi trang PDF thành một trang sổ (file Word: lưu thành PDF trước).\n2. Bút dạ quang đánh dấu đề, bút đỏ chữa bài, Công thức cho lời giải mẫu.\n3. Nút Quay bài giảng: ghi lại trang sổ đang viết thành video .webm.\n4. Xuất PDF: chọn trang (ví dụ 1-3, 5) để gửi học sinh.\n5. Gửi trang cho AI kiểm tra: AI hướng dẫn đọc ảnh trang và nhận xét bước sai.', { fontSize: 20 }),
    hint(60, 300, 'Sheet "Xử lý sự cố" ở thanh dưới trang: các lỗi hay gặp và cách xử lý.'),
  ]);
  doc.pages = P.map((objs) => ({ ...createPage(s1.id), objects: objs }));
  // Xử lý sự cố
  doc.pages.push({ ...createPage(s2.id), objects: [
    text(60, 50, 'Xử lý sự cố', { fontSize: 30, bold: true }),
    table(60, 110, [
      ['Hiện tượng', 'Cách xử lý'],
      ['Công thức chỉ hiện dạng chữ', 'Cần mạng để tải bộ hiển thị (MathJax). Mở lại khi có mạng, bấm công thức → Cập nhật.'],
      ['Không nhập được PDF', 'Cần mạng để tải bộ đọc PDF. File Word: lưu thành PDF rồi nhập.'],
      ['Bấm Lưu ra file không thấy gì', 'Trên claude.ai, trình duyệt hỏi cho phép lưu tệp: bấm đồng ý.'],
      ['Ngón tay không vẽ được', 'Cài đặt → Bút cảm ứng & ngón tay → chọn "Ngón tay vẽ".'],
      ['Một nhóm nút biến mất', 'Cài đặt → Môn dạy & thanh công cụ → bật lại nút; nút Kiểm tra hoạt động xem phần đang lỗi.'],
      ['Tô màu báo "chưa khép kín"', 'Vẽ kín các cạnh (có thể dùng chế độ Tự thành hình) rồi tô lại.'],
      ['Mất sổ khi đổi máy', 'Thư viện lưu trong trình duyệt: Lưu ra file .nmath để mang sang máy khác.'],
    ], { cw: 440 }),
  ] });
  doc.meta.sample = true;
  return doc;
}

Object.assign(__exp, { buildSample });
});
