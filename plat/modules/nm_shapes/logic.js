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
Object.assign(__exp, { SHAPE_KINDS, shapeVertices, niceStep, sampleFunction, GRAPH_COLORS, splitFunctions });
});
