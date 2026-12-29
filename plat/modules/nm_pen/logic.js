NM.def('modules/pen/logic', function (__req, __exp) {
/**
 * Logic thuần của phân hệ Viết & vẽ tay (không đụng giao diện, kiểm thử được bằng Node):
 * loại bút, 5 cây bút mặc định, nhận dạng nét thẳng và hình (mục 12, 13), tẩy từng đoạn (mục 18),
 * lực nhấn giả theo tốc độ cho bút lông khi viết bằng chuột / ngón tay (mục 10).
 * Điểm luôn là mảng phẳng [x0, y0, x1, y1, ...].
 */
const PEN_TYPES = [
  { value: 'ball', label: 'Bút bi' },
  { value: 'felt', label: 'Bút dạ' },
  { value: 'fountain', label: 'Bút máy' },
  { value: 'pencil', label: 'Bút chì' },
  { value: 'brush', label: 'Bút lông' },
];
const DEFAULT_SLOTS = [
  { type: 'ball', color: '#1d2b53', size: 4 },
  { type: 'ball', color: '#d62828', size: 4 },
  { type: 'ball', color: '#1f6feb', size: 4 },
  { type: 'felt', color: '#2a9d3f', size: 4 },
  { type: 'fountain', color: '#7b2cbf', size: 4 },
];

const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
function pathLength(p) { let L = 0; for (let i = 2; i < p.length; i += 2) L += dist(p[i - 2], p[i - 1], p[i], p[i + 1]); return L; }
function distToSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, n = dx * dx + dy * dy;
  const t = n ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / n)) : 0;
  return dist(px, py, ax + t * dx, ay + t * dy);
}

/** Lấy lại điểm cách đều nhau `step` dọc theo nét. */
/** pr (tùy chọn): lực nhấn từng điểm; có thì trả về { points, pressure } nội suy theo vị trí. */
function resample(p, step, pr = null) {
  if (p.length < 4) return pr ? { points: p.slice(), pressure: pr.slice() } : p.slice();
  const out = [p[0], p[1]], q = pr ? [pr[0]] : null;
  let carry = 0;
  for (let i = 2; i < p.length; i += 2) {
    let ax = p[i - 2], ay = p[i - 1];
    const bx = p[i], by = p[i + 1];
    let seg = dist(ax, ay, bx, by);
    while (carry + seg >= step && seg > 0) {
      const t = (step - carry) / seg;
      ax += (bx - ax) * t; ay += (by - ay) * t;
      out.push(ax, ay);
      if (q) { const L = dist(p[i - 2], p[i - 1], bx, by) || 1, u = Math.min(1, dist(p[i - 2], p[i - 1], ax, ay) / L), a = pr[i / 2 - 1] ?? 0.5, b = pr[i / 2] ?? a; q.push(a + (b - a) * u); }
      seg = dist(ax, ay, bx, by); carry = 0;
    }
    carry += seg;
  }
  const n = out.length;
  if (out[n - 2] !== p[p.length - 2] || out[n - 1] !== p[p.length - 1]) { out.push(p[p.length - 2], p[p.length - 1]); if (q) q.push(pr[p.length / 2 - 1] ?? q[q.length - 1]); }
  return q ? { points: out, pressure: q } : out;
}

/** Ramer–Douglas–Peucker: giữ các điểm góc. Trả về chỉ số điểm (theo cặp) được giữ. */
function rdp(p, eps) {
  const n = p.length / 2, keep = new Uint8Array(n);
  keep[0] = keep[n - 1] = 1;
  const stack = [[0, n - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let best = -1, bd = 0;
    for (let i = a + 1; i < b; i++) {
      const d = distToSeg(p[2 * i], p[2 * i + 1], p[2 * a], p[2 * a + 1], p[2 * b], p[2 * b + 1]);
      if (d > bd) { bd = d; best = i; }
    }
    if (best > 0 && bd > eps) { keep[best] = 1; stack.push([a, best], [best, b]); }
  }
  const idx = []; for (let i = 0; i < n; i++) if (keep[i]) idx.push(i);
  return idx;
}

/** Nét gần thẳng: đủ dài và mọi điểm cách dây cung không quá tol × độ dài dây cung. */
function isNearlyStraight(p, tol = 0.06, minLen = 30) {
  if (p.length < 4) return false;
  const ax = p[0], ay = p[1], bx = p[p.length - 2], by = p[p.length - 1], D = dist(ax, ay, bx, by);
  if (D < minLen) return false;
  if (pathLength(p) > D * 1.12) return false;
  for (let i = 2; i < p.length - 2; i += 2) if (distToSeg(p[i], p[i + 1], ax, ay, bx, by) > tol * D) return false;
  return true;
}

/** Nét khép kín: điểm cuối gần điểm đầu so với chiều dài nét. */
function isClosed(p) {
  if (p.length < 12) return false;
  const L = pathLength(p);
  return L > 80 && dist(p[0], p[1], p[p.length - 2], p[p.length - 1]) < Math.max(22, 0.2 * L);
}

const angleAt = (ax, ay, bx, by, cx, cy) => {
  const u = Math.atan2(ay - by, ax - bx), v = Math.atan2(cy - by, cx - bx);
  let d = Math.abs(u - v) * 180 / Math.PI; if (d > 180) d = 360 - d; return d;
};

/**
 * Nhận dạng nét khép kín thành hình đẹp: đường tròn / elip, tam giác, tứ giác (chữ nhật nếu gần vuông góc), đa giác 5–8 cạnh.
 * Trả về { kind, points } (điểm tuyệt đối, khép kín) hoặc null nếu không nhận ra.
 */
function recognizeShape(p0) {
  if (!isClosed(p0)) return null;
  const L = pathLength(p0);
  const p = resample(p0, L / 96);
  const n = p.length / 2;
  let cx = 0, cy = 0, minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < n; i++) {
    const x = p[2 * i], y = p[2 * i + 1]; cx += x; cy += y;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  cx /= n; cy /= n;
  const rx = (maxX - minX) / 2, ry = (maxY - minY) / 2;
  if (rx < 8 || ry < 8) return null;
  // độ lệch so với elip nội tiếp khung
  let dev = 0;
  for (let i = 0; i < n; i++) {
    const ex = (p[2 * i] - (minX + rx)) / rx, ey = (p[2 * i + 1] - (minY + ry)) / ry;
    dev += Math.abs(Math.hypot(ex, ey) - 1);
  }
  dev /= n;
  // đỉnh: RDP trên nét đã đóng
  const closedP = p.slice(); closedP.push(p[0], p[1]);
  const idx = rdp(closedP, 0.07 * Math.hypot(maxX - minX, maxY - minY));
  const verts = idx.slice(0, -1).map((i) => [closedP[2 * i], closedP[2 * i + 1]]);
  // gộp đỉnh quá gần, bỏ đỉnh gần thẳng hàng
  const V = [];
  for (const v of verts) if (!V.length || dist(v[0], v[1], V[V.length - 1][0], V[V.length - 1][1]) > 0.08 * L) V.push(v);
  if (V.length > 2 && dist(V[0][0], V[0][1], V[V.length - 1][0], V[V.length - 1][1]) < 0.08 * L) V.pop();
  for (let k = 0; k < V.length && V.length > 3; k++) {
    const a = V[(k - 1 + V.length) % V.length], b = V[k], c = V[(k + 1) % V.length];
    if (angleAt(a[0], a[1], b[0], b[1], c[0], c[1]) > 160) { V.splice(k, 1); k--; }
  }
  const poly = (vs) => { const out = []; for (const v of vs) out.push(v[0], v[1]); out.push(vs[0][0], vs[0][1]); return out; };
  if (V.length >= 3 && V.length <= 8 && dev > 0.075) {
    if (V.length === 4) {
      const ang = V.map((b, k) => { const a = V[(k + 3) % 4], c = V[(k + 1) % 4]; return angleAt(a[0], a[1], b[0], b[1], c[0], c[1]); });
      if (ang.every((x) => Math.abs(x - 90) < 18)) {
        // chữ nhật: lấy theo khung (nếu cạnh gần song song trục) để thẳng hàng tuyệt đối
        const e = Math.atan2(V[1][1] - V[0][1], V[1][0] - V[0][0]) * 180 / Math.PI, near = ((e % 90) + 90) % 90;
        if (near < 12 || near > 78) return { kind: 'rectangle', points: poly([[minX, minY], [maxX, minY], [maxX, maxY], [minX, maxY]]) };
        return { kind: 'rectangle', points: poly(V) };
      }
      return { kind: 'quadrilateral', points: poly(V) };
    }
    return { kind: V.length === 3 ? 'triangle' : 'polygon', points: poly(V) };
  }
  if (dev <= 0.12) {
    const out = [];
    const circle = Math.abs(rx - ry) / Math.max(rx, ry) < 0.15, R = (rx + ry) / 2;
    for (let k = 0; k <= 72; k++) {
      const a = (k / 72) * Math.PI * 2;
      out.push(minX + rx + (circle ? R : rx) * Math.cos(a), minY + ry + (circle ? R : ry) * Math.sin(a));
    }
    return { kind: circle ? 'circle' : 'ellipse', points: out };
  }
  return null;
}

/**
 * Tẩy từng đoạn: bỏ mọi điểm của nét nằm trong vòng tẩy (bán kính r quanh từng điểm của đường tẩy).
 * Trả về các đoạn còn lại (mỗi đoạn là mảng điểm, ít nhất 2 điểm) — hoặc null nếu nét không bị chạm.
 * Có pr (lực nhấn từng điểm) thì mỗi đoạn là { points, pressure }, độ đậm nhạt giữ nguyên.
 */
function eraseFromPolyline(pts, path, r, pr = null) {
  const rs = resample(pts, Math.max(1, r / 3), pr), p = pr ? rs.points : rs, q = pr ? rs.pressure : null;
  const n = p.length / 2;
  const hit = new Uint8Array(n);
  let any = false;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < path.length; k += 2) {
      if (dist(p[2 * i], p[2 * i + 1], path[k], path[k + 1]) <= r) { hit[i] = 1; any = true; break; }
    }
  }
  if (!any) return null;
  const runs = [];
  let cur = [], cq = [];
  const cut = () => { if (cur.length >= 4) runs.push(q ? { points: cur, pressure: cq } : cur); cur = []; cq = []; };
  for (let i = 0; i < n; i++) {
    if (hit[i]) cut(); else { cur.push(p[2 * i], p[2 * i + 1]); if (q) cq.push(q[i]); }
  }
  cut();
  return runs;
}

/** Điểm tuyệt đối của một nét (đổi từ toạ độ cục bộ, tính cả đổi cỡ). */
function absPoints(o) {
  const sx = o.w / (o.w0 || o.w || 1), sy = o.h / (o.h0 || o.h || 1);
  return o.data.points.map((v, i) => (i % 2 === 0 ? o.x + v * sx : o.y + v * sy));
}

/** Bút lông viết bằng chuột / ngón tay: nét to khi chậm, nhỏ khi nhanh, vuốt nhọn hai đầu. */
function speedPressure(p) {
  const n = p.length / 2, out = new Array(n);
  let prev = 0.6;
  for (let i = 0; i < n; i++) {
    const seg = i ? dist(p[2 * i - 2], p[2 * i - 1], p[2 * i], p[2 * i + 1]) : 0;
    const target = Math.max(0.2, Math.min(1, 1.05 - seg / 14));
    prev = prev * 0.7 + target * 0.3;
    const taper = Math.min(1, (i + 1) / 6, (n - i) / 6);
    out[i] = Math.max(0.08, prev * (0.35 + 0.65 * taper));
  }
  return out;
}

Object.assign(__exp, { PEN_TYPES, DEFAULT_SLOTS, pathLength, resample, rdp, isNearlyStraight, isClosed, recognizeShape, eraseFromPolyline, absPoints, speedPressure });
});
