NM.def('modules/formula/logic', function (__req, __exp) {
/**
 * Logic thuần của phân hệ Công thức (mục 25): bảng ký hiệu theo nhóm, tìm ký hiệu không dấu, chèn mẫu vào ô soạn,
 * đọc kích thước SVG của MathJax, chữ thay thế khi chưa tải được MathJax.
 * Mỗi mục: [tên tiếng Việt (để tìm), LaTeX chèn vào, chữ hiện trên nút]. Dấu ¦ trong mẫu là chỗ con trỏ dừng sau khi chèn.
 */
const GROUPS = [
  { id: 'common', name: 'Hay dùng', items: [
    ['phân số', '\\frac{¦}{}', 'a/b'], ['căn bậc hai', '\\sqrt{¦}', '√'], ['căn bậc n', '\\sqrt[3]{¦}', '∛'], ['mũ, lũy thừa', '^{¦}', 'xⁿ'], ['chỉ số dưới', '_{¦}', 'xₙ'],
    ['pi', '\\pi', 'π'], ['vô cực', '\\infty', '∞'], ['thuộc', '\\in', '∈'], ['nhỏ hơn hoặc bằng', '\\le', '≤'], ['lớn hơn hoặc bằng', '\\ge', '≥'], ['khác', '\\ne', '≠'],
    ['hệ phương trình', '\\begin{cases} ¦ \\\\  \\end{cases}', '{'], ['vectơ', '\\overrightarrow{¦}', 'AB→'], ['góc', '\\widehat{¦}', '∠'], ['tích phân', '\\int_{}^{} ¦ \\,dx', '∫'],
    ['giới hạn', '\\lim_{x \\to ¦}', 'lim'], ['logarit', '\\log_{¦}', 'log'], ['tổ hợp', '\\mathrm{C}_{n}^{¦}', 'Cₙᵏ'], ['chỉnh hợp', '\\mathrm{A}_{n}^{¦}', 'Aₙᵏ'], ['độ', '^{\\circ}', '°'],
  ] },
  { id: 'rel', name: 'Quan hệ', items: [
    ['bằng', '=', '='], ['xấp xỉ', '\\approx', '≈'], ['đồng dạng', '\\sim', '∼'], ['đồng dư, tương đương', '\\equiv', '≡'], ['nhỏ hơn', '<', '<'], ['lớn hơn', '>', '>'],
    ['song song', '\\parallel', '∥'], ['vuông góc', '\\perp', '⊥'], ['tỉ lệ', '\\propto', '∝'], ['tập con', '\\subset', '⊂'], ['tập con hoặc bằng', '\\subseteq', '⊆'], ['không thuộc', '\\notin', '∉'],
  ] },
  { id: 'op', name: 'Phép toán', items: [
    ['cộng trừ', '\\pm', '±'], ['nhân', '\\times', '×'], ['nhân chấm', '\\cdot', '·'], ['chia', '\\div', '÷'], ['giá trị tuyệt đối', '\\left| ¦ \\right|', '|x|'],
    ['tổng sigma', '\\sum_{i=1}^{n} ¦', 'Σ'], ['tích pi', '\\prod_{i=1}^{n} ¦', 'Π'], ['giao', '\\cap', '∩'], ['hợp', '\\cup', '∪'], ['tập rỗng', '\\varnothing', '∅'], ['giai thừa', '¦!', 'n!'],
    ['phần nguyên', '\\left\\lfloor ¦ \\right\\rfloor', '⌊x⌋'], ['gạch bỏ', '\\cancel{¦}', 'x̸'],
  ] },
  { id: 'arrow', name: 'Mũi tên, logic', items: [
    ['suy ra', '\\Rightarrow', '⇒'], ['tương đương khi và chỉ khi', '\\Leftrightarrow', '⇔'], ['mũi tên phải', '\\rightarrow', '→'], ['mũi tên trái', '\\leftarrow', '←'],
    ['mọi', '\\forall', '∀'], ['tồn tại', '\\exists', '∃'], ['và', '\\land', '∧'], ['hoặc', '\\lor', '∨'], ['phủ định', '\\neg', '¬'], ['mũi tên hai chiều cân bằng', '\\rightleftharpoons', '⇌'],
  ] },
  { id: 'greek', name: 'Chữ Hy Lạp', items: [
    ['alpha', '\\alpha', 'α'], ['beta', '\\beta', 'β'], ['gamma', '\\gamma', 'γ'], ['delta', '\\delta', 'δ'], ['delta hoa', '\\Delta', 'Δ'], ['epsilon', '\\varepsilon', 'ε'],
    ['lambda', '\\lambda', 'λ'], ['mu', '\\mu', 'μ'], ['phi', '\\varphi', 'φ'], ['omega', '\\omega', 'ω'], ['omega hoa', '\\Omega', 'Ω'], ['rho', '\\rho', 'ρ'], ['sigma', '\\sigma', 'σ'], ['theta', '\\theta', 'θ'],
  ] },
  { id: 'calc', name: 'Giải tích', items: [
    ['đạo hàm', "f'(x)", "f′"], ['đạo hàm phân số', '\\frac{d¦}{dx}', 'd/dx'], ['đạo hàm riêng', '\\frac{\\partial ¦}{\\partial x}', '∂'], ['nguyên hàm', '\\int ¦ \\,dx', '∫dx'],
    ['tích phân cận', '\\int_{a}^{b} ¦ \\,dx', '∫ₐᵇ'], ['tích phân hai lớp', '\\iint ¦', '∬'], ['giới hạn vô cực', '\\lim_{x \\to +\\infty} ¦', 'lim∞'], ['dãy số', '\\left( u_n \\right)', '(uₙ)'],
    ['giá trị thay cận', '\\Big|_{a}^{b}', '|ₐᵇ'], ['e mũ', 'e^{¦}', 'eˣ'], ['ln', '\\ln ¦', 'ln'],
  ] },
  { id: 'geo', name: 'Hình học', items: [
    ['tam giác', '\\triangle ¦', '△'], ['góc', '\\angle ¦', '∠'], ['độ dài đoạn', '\\overline{¦}', 'AB̄'], ['cung', '\\overset{\\frown}{¦}', '⌒'], ['vectơ chữ thường', '\\vec{¦}', 'v⃗'],
    ['tích vô hướng', '\\overrightarrow{a} \\cdot \\overrightarrow{b}', 'a·b'], ['sin', '\\sin ¦', 'sin'], ['cos', '\\cos ¦', 'cos'], ['tan', '\\tan ¦', 'tan'], ['cot', '\\cot ¦', 'cot'],
  ] },
  { id: 'struct', name: 'Ma trận, ngoặc', items: [
    ['ma trận 2x2', '\\begin{pmatrix} ¦ & \\\\ & \\end{pmatrix}', '( )'], ['định thức', '\\begin{vmatrix} ¦ & \\\\ & \\end{vmatrix}', '| |'], ['ngoặc tròn co giãn', '\\left( ¦ \\right)', '( )'],
    ['ngoặc vuông', '\\left[ ¦ \\right]', '[ ]'], ['ngoặc nhọn tập hợp', '\\left\\{ ¦ \\right\\}', '{ }'], ['hệ hoặc (ngoặc vuông)', '\\left[ \\begin{array}{l} ¦ \\\\  \\end{array} \\right.', '['],
    ['chữ thường trong công thức', '\\text{¦}', 'Aa'], ['khoảng cách', '\\quad', '␣'],
  ] },
  { id: 'stat', name: 'Thống kê, tập hợp số', items: [
    ['trung bình', '\\overline{x}', 'x̄'], ['xác suất', 'P\\left( ¦ \\right)', 'P( )'], ['số tự nhiên', '\\mathbb{N}', 'ℕ'], ['số nguyên', '\\mathbb{Z}', 'ℤ'], ['số hữu tỉ', '\\mathbb{Q}', 'ℚ'],
    ['số thực', '\\mathbb{R}', 'ℝ'], ['số phức', '\\mathbb{C}', 'ℂ'], ['khoảng', '\\left( a ; b \\right)', '(a;b)'], ['đoạn', '\\left[ a ; b \\right]', '[a;b]'],
  ] },
  { id: 'chem', name: 'Hóa học', items: [
    ['phương trình hóa học', '\\ce{¦ -> }', 'A→B'], ['phản ứng thuận nghịch', '\\ce{¦ <=> }', '⇌'], ['đun nóng, nhiệt độ', '\\ce{->[t^\\circ]}', '→ᵗ'], ['xúc tác', '\\ce{->[xt]}', '→xt'],
    ['kết tủa', '\\ce{v}', '↓'], ['khí bay lên', '\\ce{^}', '↑'], ['ion', '\\ce{¦^{2+}}', 'X²⁺'], ['ví dụ: đốt metan', '\\ce{CH4 + 2O2 ->[t^\\circ] CO2 + 2H2O}', 'CH₄'],
  ] },
];

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();
/** Tìm ký hiệu theo tên (có dấu hay không dấu đều được), theo LaTeX, hoặc theo chữ trên nút. */
function searchSymbols(q) {
  const k = norm(q);
  if (!k) return [];
  const out = [];
  for (const g of GROUPS) for (const it of g.items) if (norm(it[0]).includes(k) || it[1].toLowerCase().includes(k) || it[2] === q) out.push(it);
  return out;
}

/** Chèn mẫu vào chuỗi tại vị trí [a, b); trả về chuỗi mới và vị trí con trỏ (tại ¦ hoặc cuối mẫu). */
function insertSnippet(text, a, b, snippet) {
  const sel = text.slice(a, b);
  let snip = snippet;
  if (sel && snip.includes('¦')) snip = snip.replace('¦', sel); // có chữ đang chọn → bọc vào mẫu
  const k = snip.indexOf('¦');
  const clean = snip.replace('¦', '');
  const before = text.slice(0, a), after = text.slice(b);
  const pad = before && !/[\s{(^_]$/.test(before) && /^\\[a-zA-Z]/.test(clean) ? ' ' : '';
  return { text: before + pad + clean + after, caret: before.length + pad.length + (k >= 0 && !sel ? k : clean.length) };
}

/** Kích thước SVG của MathJax: width/height đo bằng ex → điểm ảnh theo cỡ chữ (1 ex ≈ 0,442 em với phông MathJax). */
function svgSize(svg, fontPx) {
  const ex = fontPx * 0.442;
  const num = (attr) => { const m = String(svg.match(new RegExp(`${attr}="([\\d.]+)ex"`))?.[1] || ''); return m ? Number(m) * ex : 0; };
  return { w: Math.max(8, num('width')), h: Math.max(8, num('height')) };
}

/** Chữ thay thế khi chưa có MathJax (không mạng): đổi vài lệnh LaTeX thường gặp sang ký hiệu đọc được. */
function texToPlain(tex) {
  let s = String(tex || '');
  const MAP = { '\\pi': 'π', '\\infty': '∞', '\\le': '≤', '\\ge': '≥', '\\ne': '≠', '\\pm': '±', '\\times': '×', '\\cdot': '·', '\\div': '÷', '\\in': '∈', '\\Rightarrow': '⇒', '\\Leftrightarrow': '⇔', '\\rightarrow': '→', '\\alpha': 'α', '\\beta': 'β', '\\Delta': 'Δ', '\\delta': 'δ', '\\varphi': 'φ', '\\circ': '°' };
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/\\ce\{([^{}]*)\}/g, '$1').replace(/\\(?:overrightarrow|vec)\{([^{}]*)\}/g, '$1→').replace(/\\text\{([^{}]*)\}/g, '$1');
  }
  for (const [k, v] of Object.entries(MAP)) s = s.split(k).join(v);
  return s.replace(/\\left|\\right|\\,|\\quad/g, ' ').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
}

Object.assign(__exp, { GROUPS, searchSymbols, insertSnippet, svgSize, texToPlain, norm });
});
