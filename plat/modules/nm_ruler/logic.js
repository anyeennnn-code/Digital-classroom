NM.def('modules/ruler/logic', function (__req, __exp) {
/**
 * Logic thuần của Thước – compa (mục 27): hình học của từng dụng cụ, bám mép (snap), bấm trúng thân / tay cầm.
 * Dụng cụ: { type, x, y (tâm), angle (rad), size } — toạ độ trang. 1 mm = 1000 / 210 đơn vị (trang A4 rộng 1000).
 */
const MM = 1000 / 210;
const TYPES = [
  { value: 'ruler', label: 'Thước kẻ' }, { value: 'protractor', label: 'Thước đo độ' }, { value: 'circle', label: 'Thước tròn' },
  { value: 'setsquare', label: 'Ê-ke' }, { value: 'parabola', label: 'Thước parabol' }, { value: 'compass', label: 'Compa' },
];
const DEFAULT_SIZE = { ruler: 150 * MM, protractor: 50 * MM, circle: 30 * MM, setsquare: 90 * MM, parabola: 60 * MM, compass: 40 * MM };

const rot = (x, y, a) => ({ x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) });
/** Đổi điểm trang → toạ độ của dụng cụ (gốc tại tâm, trục theo góc xoay) và ngược lại. */
const toLocal = (I, p) => rot(p.x - I.x, p.y - I.y, -I.angle);
const toPage = (I, q) => { const r = rot(q.x, q.y, I.angle); return { x: I.x + r.x, y: I.y + r.y }; };

/** Đường bao (toạ độ cục bộ) dùng để vẽ, bấm trúng và bám mép: danh sách cạnh {a, b} hoặc cung {c, r, a0, a1} hoặc đường cong {pts}. */
function outline(I) {
  const s = I.size;
  switch (I.type) {
    case 'ruler': { const w = s, h = 12 * MM; return { body: [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], edges: [{ a: [-w / 2, -h / 2], b: [w / 2, -h / 2] }, { a: [-w / 2, h / 2], b: [w / 2, h / 2] }] }; }
    case 'setsquare': { const a = s, b = s * Math.tan(Math.PI / 6); const P = [[-a / 3, -b / 3 * 2], [-a / 3, b / 3], [a / 3 * 2, b / 3]]; return { body: P, edges: [{ a: P[0], b: P[1] }, { a: P[1], b: P[2] }, { a: P[2], b: P[0] }] }; }
    case 'protractor': { const r = s; const body = []; for (let k = 0; k <= 36; k++) { const t = Math.PI + (Math.PI * k) / 36; body.push([r * Math.cos(t), r * Math.sin(t)]); } return { body, edges: [{ a: [-r, 0], b: [r, 0] }], arcs: [{ c: [0, 0], r, a0: Math.PI, a1: 2 * Math.PI }] }; }
    case 'circle': { const r = s; const body = []; for (let k = 0; k < 48; k++) { const t = (2 * Math.PI * k) / 48; body.push([(r + 8 * MM) * Math.cos(t), (r + 8 * MM) * Math.sin(t)]); } return { body, ring: r, arcs: [{ c: [0, 0], r, a0: 0, a1: 2 * Math.PI }] }; }
    case 'parabola': { const w = s, k = 1 / (w * 0.6), pts = []; for (let i = 0; i <= 40; i++) { const x = -w / 2 + (w * i) / 40; pts.push([x, k * x * x - w * 0.15]); } const body = [...pts, [w / 2, w * 0.25], [-w / 2, w * 0.25]]; return { body, curve: pts }; }
    case 'compass': return { body: [], compass: true };
    default: return { body: [] };
  }
}

function pointInPoly(x, y, P) {
  let ins = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
const nearestOnSeg = (q, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], n = dx * dx + dy * dy, t = n ? Math.max(0, Math.min(1, ((q.x - a[0]) * dx + (q.y - a[1]) * dy) / n)) : 0;
  return { x: a[0] + t * dx, y: a[1] + t * dy };
};

/** Bám mép: điểm p (trang) cách mép dụng cụ ≤ tol → điểm trên mép (trang); không thì null. Compa không có mép. */
function snap(I, p, tol) {
  if (!I) return null;
  const q = toLocal(I, p), O = outline(I);
  let best = null, bd = tol;
  const consider = (c) => { const d = Math.hypot(c.x - q.x, c.y - q.y); if (d <= bd) { bd = d; best = c; } };
  for (const e of O.edges || []) consider(nearestOnSeg(q, e.a, e.b));
  for (const a of O.arcs || []) {
    let t = Math.atan2(q.y - a.c[1], q.x - a.c[0]); if (t < 0) t += 2 * Math.PI;
    if (a.a1 - a.a0 < 2 * Math.PI - 1e-6) { const lo = a.a0 % (2 * Math.PI), hi = lo + (a.a1 - a.a0); const tt = t < lo ? t + 2 * Math.PI : t; if (tt > hi) continue; }
    consider({ x: a.c[0] + a.r * Math.cos(t), y: a.c[1] + a.r * Math.sin(t) });
  }
  if (O.curve) for (let i = 1; i < O.curve.length; i++) consider(nearestOnSeg(q, O.curve[i - 1], O.curve[i]));
  return best ? toPage(I, best) : null;
}

/** Bấm trúng thân dụng cụ (trừ dải sát mép để bút vẫn viết được dọc mép). */
function hitBody(I, p, edgeBand) {
  if (!I || I.type === 'compass') return false;
  const q = toLocal(I, p), O = outline(I);
  if (O.ring) { const d = Math.hypot(q.x, q.y); return d > O.ring + edgeBand && d < O.ring + 8 * MM; }
  if (!pointInPoly(q.x, q.y, O.body)) return false;
  return !snap(I, p, edgeBand);
}
/** Tay cầm xoay (và đổi cỡ với thước tròn, parabol): vị trí trang. */
function handles(I) {
  const s = I.size;
  if (I.type === 'compass') { const leg = toPage(I, { x: s, y: 0 }); return { center: { x: I.x, y: I.y }, pencil: leg, hinge: toPage(I, { x: s / 2, y: -s * 0.9 }) }; }
  const loc = { ruler: { x: s / 2 - 8 * MM, y: 3.6 * MM }, setsquare: { x: -s / 3 + 7 * MM, y: -s * Math.tan(Math.PI / 6) / 6 } /* tránh hàng số đo */, protractor: { x: 0, y: -s * 0.55 }, circle: { x: s + 4 * MM, y: 0 }, parabola: { x: 0, y: s * 0.18 } }[I.type];
  return { rotate: toPage(I, loc), ...(I.type === 'circle' ? { resize: toPage(I, { x: 0, y: s + 4 * MM }) } : {}) };
}
/** Góc (độ, 0–180) đọc trên thước đo độ cho điểm p. */
function protractorAngle(I, p) {
  const q = toLocal(I, p);
  let a = (Math.atan2(-q.y, q.x) * 180) / Math.PI;
  if (a < 0) a += 360;
  return Math.round(a > 180 ? 360 - a : a);
}
/** Cung compa: tâm c, bán kính r, từ góc a0 tới a1 (rad, theo chiều kéo) → dãy điểm trang. */
function arcPoints(c, r, a0, a1, step = 0.03) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / step)), out = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; out.push(c.x + r * Math.cos(a), c.y + r * Math.sin(a)); }
  return out;
}

Object.assign(__exp, { MM, TYPES, DEFAULT_SIZE, toLocal, toPage, outline, snap, hitBody, handles, protractorAngle, arcPoints, pointInPoly });
});
