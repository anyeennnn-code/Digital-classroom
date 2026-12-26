NM.def('modules/shapes/logic', function (__req, __exp) {
/** Logic hình học & đồ thị của module Chữ – hình – đồ thị (không phụ thuộc DOM). */

const SHAPE_KINDS = [
  { value: 'rect', label: 'Hình chữ nhật', icon: '▭' },
  { value: 'roundrect', label: 'Chữ nhật bo góc', icon: '▢' },
  { value: 'ellipse', label: 'Hình tròn / elip', icon: '◯' },
  { value: 'triangle', label: 'Tam giác', icon: '△' },
  { value: 'rtriangle', label: 'Tam giác vuông', icon: '◺' },
  { value: 'diamond', label: 'Hình thoi', icon: '◇' },
  { value: 'parallelogram', label: 'Hình bình hành', icon: '▱' },
  { value: 'trapezoid', label: 'Hình thang', icon: '⏢' },
  { value: 'pentagon', label: 'Ngũ giác đều', icon: '⬠' },
  { value: 'hexagon', label: 'Lục giác đều', icon: '⬡' },
  { value: 'star', label: 'Ngôi sao', icon: '☆' },
];

const regular = (n, w, h, rot = -Math.PI / 2) =>
  Array.from({ length: n }, (_, i) => [w / 2 + (w / 2) * Math.cos(rot + (i * 2 * Math.PI) / n), h / 2 + (h / 2) * Math.sin(rot + (i * 2 * Math.PI) / n)]);

/** Đỉnh của đa giác (toạ độ trong khung w×h), null nếu hình cong. */
function shapeVertices(kind, w, h) {
  switch (kind) {
    case 'rect': return [[0, 0], [w, 0], [w, h], [0, h]];
    case 'triangle': return [[w / 2, 0], [w, h], [0, h]];
    case 'rtriangle': return [[0, 0], [w, h], [0, h]];
    case 'diamond': return [[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]];
    case 'parallelogram': return [[w * 0.25, 0], [w, 0], [w * 0.75, h], [0, h]];
    case 'trapezoid': return [[w * 0.25, 0], [w * 0.75, 0], [w, h], [0, h]];
    case 'pentagon': return regular(5, w, h);
    case 'hexagon': return regular(6, w, h, 0);
    case 'star': {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 0.4 : 1;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        pts.push([w / 2 + (w / 2) * r * Math.cos(a), h / 2 + (h / 2) * r * Math.sin(a)]);
      }
      return pts;
    }
    default: return null;
  }
}

/** Bước chia trục "đẹp" (1, 2, 5 × 10^k) cho khoảng giá trị. */
function niceStep(range, target = 10) {
  if (!(range > 0)) return 1;
  const raw = range / target;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

/**
 * Lấy mẫu hàm số f trên [xmin, xmax] thành các đoạn liền (ngắt tại điểm không xác định / tiệm cận).
 * Trả về mảng các đoạn, mỗi đoạn là mảng [x, y].
 */
function sampleFunction(f, xmin, xmax, ymin, ymax, n = 400) {
  const segs = [];
  let cur = [];
  const span = ymax - ymin;
  let prevY = null;
  for (let i = 0; i <= n; i++) {
    const x = xmin + ((xmax - xmin) * i) / n;
    let y;
    try { y = f(x); } catch { y = NaN; }
    const bad = !Number.isFinite(y) || Math.abs(y) > 1e7;
    const jump = prevY !== null && Number.isFinite(y) && Math.abs(y - prevY) > span * 3;
    if (bad || jump) {
      if (cur.length > 1) segs.push(cur);
      cur = bad ? [] : [[x, y]];
      prevY = bad ? null : y;
      continue;
    }
    cur.push([x, y]);
    prevY = y;
  }
  if (cur.length > 1) segs.push(cur);
  return segs;
}

const GRAPH_COLORS = ['#d62828', '#1f6feb', '#2a9d3f', '#7b2cbf', '#e8590c'];

/** Tách chuỗi nhiều hàm "x^2; 2x+1" → ['x^2', '2x+1'], bỏ tiền tố "y =" / "f(x) =". */
function splitFunctions(src) {
  return String(src || '').split(/[;\n]/).map((s) => s.replace(/^\s*(y|f\s*\(\s*x\s*\))\s*=\s*/i, '').trim()).filter(Boolean);
}
// ===================== Giai đoạn 5 =====================
/** Các kiểu đường (mục 20). box: true → vẽ trong khung kéo (ngoặc); còn lại vẽ từ điểm đầu tới điểm cuối. */
const LINE_KINDS = [
  { value: 'line', label: 'Đoạn thẳng', icon: '—' }, { value: 'arrow', label: 'Mũi tên', icon: '→' }, { value: 'double', label: 'Mũi tên 2 đầu', icon: '↔' },
  { value: 'elbow', label: 'Mũi tên gấp khúc', icon: '↳' }, { value: 'curve', label: 'Mũi tên cong', icon: '⤻' }, { value: 'arc', label: 'Cung', icon: '◠' },
  { value: 'brackets', label: 'Cặp ngoặc vuông', icon: '[ ]', box: true }, { value: 'braces', label: 'Cặp ngoặc nhọn', icon: '{ }', box: true },
  { value: 'lbrace', label: 'Ngoặc nhọn trái', icon: '{', box: true }, { value: 'rbrace', label: 'Ngoặc nhọn phải', icon: '}', box: true },
  { value: 'callout', label: 'Khung chú thích', icon: '▭→' },
];
/** Dãy điểm của đường (toạ độ cục bộ) để vẽ và để bấm trúng. path: 'straight' | 'elbow' | 'curve' | 'arc'. */
function linePath(d, n = 40) {
  const { x1, y1, x2, y2 } = d;
  if (d.path === 'elbow') return [x1, y1, x2, y1, x2, y2];
  if (d.path === 'curve' || d.path === 'arc') {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    const out = [];
    if (d.path === 'curve') {
      const cx = mx - (dy / L) * L * 0.3, cy = my + (dx / L) * L * 0.3;
      for (let i = 0; i <= n; i++) { const t = i / n; out.push((1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2); }
    } else {
      const a0 = Math.atan2(y1 - my, x1 - mx), r = L / 2;
      for (let i = 0; i <= n; i++) { const a = a0 - (Math.PI * i) / n; out.push(mx + r * Math.cos(a), my + r * Math.sin(a)); }
    }
    return out;
  }
  return [x1, y1, x2, y2];
}
/** Điểm trên mép khung r (x, y, w, h) theo hướng từ tâm khung tới điểm (tx, ty): dùng cho mũi tên dính khung. */
function edgePoint(r, tx, ty, gap = 4) {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, dx = tx - cx, dy = ty - cy;
  if (!dx && !dy) return { x: cx, y: cy };
  const k = Math.min((r.w / 2 + gap) / Math.abs(dx || 1e-9), (r.h / 2 + gap) / Math.abs(dy || 1e-9));
  return { x: cx + dx * Math.min(k, 1), y: cy + dy * Math.min(k, 1) };
}

/** Ngắt dòng theo bề rộng: đo(chuỗi) trả về bề rộng; giữ chỗ xuống dòng có sẵn, từ dài hơn một dòng thì ngắt theo chữ. */
function wrapLines(text, maxW, width) {
  const out = [];
  for (const para of String(text ?? '').split('\n')) {
    if (width(para) <= maxW) { out.push(para); continue; }
    let cur = '';
    for (const w of para.split(/(?<=\s)/)) {
      if (width((cur + w).trimEnd()) <= maxW) { cur += w; continue; }
      if (cur.trim()) out.push(cur.trimEnd());
      cur = w;
      while (width(cur.trimEnd()) > maxW && [...cur].length > 1) {
        const ch = [...cur]; let k = 1;
        while (k < ch.length - 1 && width(ch.slice(0, k + 1).join('')) <= maxW) k++;
        out.push(ch.slice(0, k).join('')); cur = ch.slice(k).join('');
      }
    }
    out.push(cur.trimEnd());
  }
  return out;
}

/** Bảng (mục 19): chữ "a | b | c" mỗi dòng một hàng → mảng ô; số cột = hàng dài nhất. */
function parseTable(text) {
  const rows = String(text || '').split('\n').map((r) => r.split('|').map((c) => c.trim()));
  while (rows.length > 1 && rows[rows.length - 1].every((c) => !c)) rows.pop();
  const cols = Math.max(1, ...rows.map((r) => r.length));
  return rows.map((r) => Array.from({ length: cols }, (_, i) => r[i] ?? ''));
}
const tableText = (cells) => cells.map((r) => r.join(' | ')).join('\n');
function emptyTable(rows, cols) { return Array.from({ length: Math.max(1, rows) }, () => Array.from({ length: Math.max(1, cols) }, () => '')); }

/**
 * Tô vùng kín (mục 26): loang từ (sx, sy) trên ảnh RGBA (w × h) qua các điểm ảnh "trống" (gần trắng).
 * Trả về { mask (Uint8Array, 1 = thuộc vùng), x0, y0, x1, y1, area } hoặc { open: true } nếu vùng chạm mép trang (chưa khép kín).
 */
function floodRegion(px, w, h, sx, sy, { tol = 40 } = {}) {
  sx = Math.round(sx); sy = Math.round(sy);
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return { open: true };
  const empty = (i) => px[i * 4 + 3] < 20 || (px[i * 4] > 255 - tol && px[i * 4 + 1] > 255 - tol && px[i * 4 + 2] > 255 - tol);
  const start = sy * w + sx;
  if (!empty(start)) return null;
  const mask = new Uint8Array(w * h);
  const stack = [start];
  let x0 = sx, x1 = sx, y0 = sy, y1 = sy, area = 0;
  mask[start] = 1;
  while (stack.length) {
    const i = stack.pop(), x = i % w, y = (i - x) / w;
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1) return { open: true };
    area++;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const j of [i - 1, i + 1, i - w, i + w]) if (!mask[j] && empty(j)) { mask[j] = 1; stack.push(j); }
  }
  return { mask, x0, y0, x1, y1, area };
}

Object.assign(__exp, { SHAPE_KINDS, shapeVertices, niceStep, sampleFunction, GRAPH_COLORS, splitFunctions, LINE_KINDS, linePath, edgePoint, wrapLines, parseTable, tableText, emptyTable, floodRegion });
});
