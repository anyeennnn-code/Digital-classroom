NM.def('modules/mindmap/logic', function (__req, __exp) {
/**
 * Logic sơ đồ tư duy (không phụ thuộc DOM). Một sơ đồ là MỘT đối tượng 'mindmap' trên trang:
 *   data = { nodes: [{ id, p (id nút cha | null), t (nội dung), x, y (tâm nút, toạ độ cục bộ chưa co giãn),
 *                      shape, fill, stroke, color, fs, b (đậm), i (nghiêng), dash, bw (độ dày viền), lc (màu nhánh nối tới nút) }],
 *            curve (nhánh cong), lw (độ dày nhánh), auto (tự sắp xếp khi thêm nhánh) }
 * Đo chữ cần canvas nên các hàm nhận measure(text, font) → độ rộng.
 */
const SHAPES = [
  { value: 'rect', label: 'Chữ nhật' },
  { value: 'round', label: 'Chữ nhật bo góc' },
  { value: 'ellipse', label: 'Elip' },
  { value: 'hexagon', label: 'Lục giác' },
  { value: 'cloud', label: 'Đám mây' },
];
const BRANCH = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2', '#ca8a04', '#db2777'];
const SOFT = { '#2563eb': '#dbeafe', '#dc2626': '#fee2e2', '#16a34a': '#dcfce7', '#9333ea': '#f3e8ff', '#ea580c': '#ffedd5', '#0891b2': '#cffafe', '#ca8a04': '#fef9c3', '#db2777': '#fce7f3' };
const FONT = '"Segoe UI", Roboto, Arial, sans-serif';
const GAP_X = 56, GAP_Y = 18;

let seq = 0;
const nid = () => 'n' + Date.now().toString(36) + (seq++).toString(36);
const famOf = (k) => (k === 'tay' ? '"Playpen Sans","Segoe Print","Comic Sans MS",cursive' : k === 'in' ? '"IBM Plex Sans","So In","Segoe UI",Arial,sans-serif' : FONT);
const { MOI } = __req('core/fonts'), XANH = MOI ? '#0B5CA8' : '#1e3a8a';
const fontOf = (n) => `${n.i ? 'italic ' : ''}${n.b ? 'bold ' : ''}${n.fs || 18}px ${famOf(n.f)}`;
const byId = (m, id) => m.nodes.find((n) => n.id === id) || null;
const root = (m) => m.nodes.find((n) => !n.p) || null;
const children = (m, id) => m.nodes.filter((n) => n.p === id);
function depth(m, id) { let d = 0, n = byId(m, id); while (n && n.p) { d++; n = byId(m, n.p); } return d; }
/** id của nút và mọi nút con cháu. */
function subtree(m, id) { const out = new Set([id]); let grew = true; while (grew) { grew = false; for (const n of m.nodes) if (n.p && out.has(n.p) && !out.has(n.id)) { out.add(n.id); grew = true; } } return out; }
/** Nút cấp 1 chứa nút id (nhánh lớn), null nếu là gốc. */
function branchOf(m, id) { let n = byId(m, id); if (!n || !n.p) return null; while (n.p && byId(m, n.p)?.p) n = byId(m, n.p); return n; }

/** Kích thước khung của một nút theo nội dung và hình khung. */
function nodeSize(n, measure) {
  const lines = String(n.t || ' ').split('\n'), fs = n.fs || 18;
  const tw = Math.max(fs * 2, ...lines.map((l) => measure(l || ' ', fontOf(n)))), th = lines.length * fs * 1.3;
  let w = tw + 32, h = th + 20;
  switch (n.shape) {
    case 'ellipse': w = (tw + 24) * 1.32; h = (th + 14) * 1.5; break;
    case 'hexagon': w = tw + 32 + th * 0.9; h = th + 24; break;
    case 'cloud': w = (tw + 28) * 1.34; h = (th + 18) * 1.65; break;
    default: break;
  }
  return { w: Math.max(56, w), h: Math.max(fs + 16, h) };
}
const box = (n, measure) => { const s = nodeSize(n, measure); return { x: n.x - s.w / 2, y: n.y - s.h / 2, w: s.w, h: s.h }; };

/** Kiểu mặc định của nút theo cấp (0 gốc, 1 nhánh lớn, ≥ 2 nhánh nhỏ) và màu nhánh. */
function styleFor(level, color) {
  if (level === 0) return { shape: 'ellipse', fill: XANH, stroke: XANH, color: '#ffffff', fs: 24, b: true, i: false, dash: false, bw: 2 };
  if (level === 1) return { shape: 'round', fill: SOFT[color] || '#eef2ff', stroke: color, color: '#1d2b53', fs: 19, b: true, i: false, dash: false, bw: 2.5 };
  return { shape: 'round', fill: '#ffffff', stroke: color, color: '#1d2b53', fs: 16, b: false, i: false, dash: false, bw: 1.5 };
}
/** Sơ đồ mới: một nút gốc ở (0, 0). */
function newMap(text = 'Chủ đề chính') {
  return { nodes: [{ id: nid(), p: null, t: text, x: 0, y: 0, ...(MOI ? { f: 'tay' } : {}), ...styleFor(0) }], curve: true, lw: 3, auto: true };
}

/** Thêm nhánh con của pid; after: chèn ngay sau nút anh em này. Trả về nút mới. */
function addChild(m, pid, measure, text = 'Ý mới', after = null) {
  const p = byId(m, pid); if (!p) return null;
  const lv = depth(m, pid) + 1;
  const color = lv === 1 ? BRANCH[children(m, pid).length % BRANCH.length] : (branchOf(m, pid)?.stroke || p.stroke || BRANCH[0]);
  const n = { id: nid(), p: pid, t: text, x: p.x, y: p.y, ...(p.f ? { f: p.f } : {}), ...styleFor(lv, color) };
  if (lv === 1) {   // nhánh lớn: xen kẽ phải, trái để sơ đồ cân
    const kids = children(m, pid), right = kids.filter((k) => k.x >= p.x).length, left = kids.length - right;
    n.side = right <= left ? 1 : -1;
  }
  const at = after ? m.nodes.findIndex((x) => x.id === after) : -1;
  const ins = at >= 0 ? Math.max(at, ...[...subtree(m, after)].map((id) => m.nodes.findIndex((x) => x.id === id))) + 1 : m.nodes.length;
  m.nodes.splice(ins, 0, n);
  if (m.auto) autoLayout(m, measure);
  else {   // tự đặt: cạnh nút cha, dưới nhánh anh em cuối cùng
    const side = sideOf(m, n), pb = box(p, measure), sz = nodeSize(n, measure), sib = children(m, pid).filter((k) => k.id !== n.id);
    n.x = p.x + side * (pb.w / 2 + GAP_X + sz.w / 2);
    n.y = sib.length ? Math.max(...sib.map((k) => box(k, measure).y + box(k, measure).h)) + GAP_Y + sz.h / 2 : p.y;
  }
  return n;
}
/** Thêm nhánh cùng cấp ngay sau id (gốc thì thêm nhánh con). */
function addSibling(m, id, measure, text = 'Ý mới') {
  const n = byId(m, id); if (!n) return null;
  return n.p ? addChild(m, n.p, measure, text, id) : addChild(m, id, measure, text);
}
/** Phía của nhánh: 1 bên phải gốc, −1 bên trái. */
function sideOf(m, n) { const b = n.p ? branchOf(m, n.id) : null; if (!b) return 1; const r = root(m); return b.side ?? (b.x >= r.x ? 1 : -1); }

/** Xếp lại cả sơ đồ: gốc ở giữa, nhánh lớn chia hai bên, nhánh con xếp dọc không chồng nhau. */
function autoLayout(m, measure) {
  const r = root(m); if (!r) return m;
  const kids = children(m, r.id);
  kids.forEach((k, i) => { if (k.side == null) k.side = i % 2 ? -1 : 1; });
  const H = new Map();
  const subH = (n) => { if (H.has(n.id)) return H.get(n.id); const c = children(m, n.id), s = nodeSize(n, measure).h;
    const v = c.length ? Math.max(s, c.reduce((a, k) => a + subH(k), 0) + GAP_Y * (c.length - 1)) : s; H.set(n.id, v); return v; };
  const place = (n, side) => { const c = children(m, n.id); if (!c.length) return;
    const nb = nodeSize(n, measure), total = c.reduce((a, k) => a + subH(k), 0) + GAP_Y * (c.length - 1);
    let y = n.y - total / 2;
    for (const k of c) { const kh = subH(k), kw = nodeSize(k, measure).w; k.x = n.x + side * (nb.w / 2 + GAP_X + kw / 2); k.y = y + kh / 2; y += kh + GAP_Y; place(k, side); } };
  for (const side of [1, -1]) {
    const c = kids.filter((k) => k.side === side); if (!c.length) continue;
    const rb = nodeSize(r, measure), total = c.reduce((a, k) => a + subH(k), 0) + GAP_Y * 2 * (c.length - 1);
    let y = r.y - total / 2;
    for (const k of c) { const kh = subH(k), kw = nodeSize(k, measure).w; k.x = r.x + side * (rb.w / 2 + GAP_X * 1.3 + kw / 2); k.y = y + kh / 2; y += kh + GAP_Y * 2; place(k, side); }
  }
  return m;
}
/** Xoá nút và nhánh con; xoá gốc thì trả về null (xoá cả sơ đồ). */
function remove(m, id) { const n = byId(m, id); if (!n) return m; if (!n.p) return null; const s = subtree(m, id); m.nodes = m.nodes.filter((x) => !s.has(x.id)); return m; }
/** Dời nút cùng nhánh con. Dời tay thì thôi tự sắp xếp. */
function move(m, id, dx, dy) { for (const k of subtree(m, id)) { const n = byId(m, k); n.x += dx; n.y += dy; } if (dx || dy) m.auto = false; return m; }
/** Khung bao mọi nút (cục bộ), có lề. */
function bounds(m, measure, pad = 8) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of m.nodes) { const b = box(n, measure); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }
  if (!isFinite(x0)) return { x: 0, y: 0, w: 1, h: 1 };
  return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad };
}
/** Nút trúng điểm cục bộ (nút vẽ sau nằm trên). */
function hit(m, lx, ly, measure, r = 0) {
  for (let i = m.nodes.length - 1; i >= 0; i--) { const b = box(m.nodes[i], measure); if (lx >= b.x - r && lx <= b.x + b.w + r && ly >= b.y - r && ly <= b.y + b.h + r) return m.nodes[i]; }
  return null;
}
/** Sau mỗi lần sửa: khung đối tượng ôm vừa các nút, nút giữ nguyên chỗ trên trang (theo tỉ lệ co giãn hiện có). */
function normalize(o, measure) {
  const sx = o.w0 ? o.w / o.w0 : 1, sy = o.h0 ? o.h / o.h0 : 1, b = bounds(o.data, measure);
  o.x += b.x * sx; o.y += b.y * sy;
  for (const n of o.data.nodes) { n.x -= b.x; n.y -= b.y; }
  o.w0 = b.w; o.h0 = b.h; o.w = b.w * sx; o.h = b.h * sy;
  return o;
}
/** Đường nối nút cha a tới con b: [x1, y1, c1x, c1y, c2x, c2y, x2, y2] (cong) hoặc 2 điểm đầu, cuối khi thẳng. */
function edge(a, b, measure, curve = true) {
  const A = nodeSize(a, measure), B = nodeSize(b, measure), dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dx) < (A.w + B.w) / 4) {   // con nằm trên / dưới cha: nối theo chiều dọc
    const s = dy >= 0 ? 1 : -1, x1 = a.x, y1 = a.y + s * A.h / 2, x2 = b.x, y2 = b.y - s * B.h / 2, k = (y2 - y1) / 2;
    return curve ? [x1, y1, x1, y1 + k, x2, y2 - k, x2, y2] : [x1, y1, x1, y1, x2, y2, x2, y2];
  }
  const s = dx >= 0 ? 1 : -1, x1 = a.x + s * A.w / 2, y1 = a.y, x2 = b.x - s * B.w / 2, y2 = b.y, k = (x2 - x1) / 2;
  return curve ? [x1, y1, x1 + k, y1, x2 - k, y2, x2, y2] : [x1, y1, x1, y1, x2, y2, x2, y2];
}
/** Vẽ đường viền hình khung (tâm 0, 0; rộng w, cao h) vào g (CanvasRenderingContext2D hoặc Path2D). */
function shapePath(g, shape, w, h) {
  const x = -w / 2, y = -h / 2;
  switch (shape) {
    case 'rect': g.rect(x, y, w, h); break;
    case 'ellipse': g.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); break;
    case 'hexagon': { const k = Math.min(h * 0.45, w * 0.25); g.moveTo(x + k, y); g.lineTo(x + w - k, y); g.lineTo(x + w, 0); g.lineTo(x + w - k, y + h); g.lineTo(x + k, y + h); g.lineTo(x, 0); g.closePath(); break; }
    case 'cloud': {   // 10 vòng cung nối quanh một elip
      const n = 10, rx = w / 2 * 0.86, ry = h / 2 * 0.8, pts = [];
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push([rx * Math.cos(a), ry * Math.sin(a)]); }
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, len = Math.hypot(mx, my) || 1, bulge = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.55;
        g.quadraticCurveTo(mx + (mx / len) * bulge, my + (my / len) * bulge, q[0], q[1]); }
      g.closePath(); break;
    }
    default: { const r = Math.min(14, h / 2.6, w / 4); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  }
}

__exp.SHAPES = SHAPES; __exp.BRANCH = BRANCH; __exp.SOFT = SOFT; __exp.FONT = FONT;
Object.assign(__exp, { fontOf, byId, root, children, depth, subtree, branchOf, nodeSize, box, styleFor, newMap, addChild, addSibling, sideOf, autoLayout, remove, move, bounds, hit, normalize, edge, shapePath });
});
