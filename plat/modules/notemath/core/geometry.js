NM.def('core/geometry', function (__req, __exp) {
/** Hàm hình học thuần (không phụ thuộc DOM) dùng chung cho các module. */

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - x1) * dx + (py - y1) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

/** Khoảng cách từ điểm tới đường gấp khúc (mảng phẳng [x0,y0,x1,y1,...]). */
function distToPolyline(pts, px, py) {
  if (pts.length < 2) return Infinity;
  if (pts.length < 4) return Math.hypot(px - pts[0], py - pts[1]);
  let best = Infinity;
  for (let i = 0; i < pts.length - 2; i += 2) {
    const d = distToSegment(px, py, pts[i], pts[i + 1], pts[i + 2], pts[i + 3]);
    if (d < best) best = d;
  }
  return best;
}

function normalizeRect(x1, y1, x2, y2) {
  return { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) };
}

function rectsIntersect(a, b) {
  return a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;
}

function rectContains(r, p, pad = 0) {
  return p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad;
}

function unionRect(rects) {
  if (!rects.length) return null;
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const r of rects) {
    x1 = Math.min(x1, r.x); y1 = Math.min(y1, r.y);
    x2 = Math.max(x2, r.x + r.w); y2 = Math.max(y2, r.y + r.h);
  }
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

/** Giảm số điểm của nét (bỏ điểm quá gần nhau). */
function simplifyPoints(pts, minDist = 0.5) {
  if (pts.length <= 4) return pts.slice();
  const out = [pts[0], pts[1]];
  for (let i = 2; i < pts.length - 2; i += 2) {
    const lx = out[out.length - 2], ly = out[out.length - 1];
    if (Math.hypot(pts[i] - lx, pts[i + 1] - ly) >= minDist) out.push(pts[i], pts[i + 1]);
  }
  out.push(pts[pts.length - 2], pts[pts.length - 1]);
  return out;
}

/** Bắt góc theo bước (độ) — dùng khi giữ Shift để kẻ thẳng. */
function snapAngle(x1, y1, x2, y2, stepDeg = 15) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const step = (stepDeg * Math.PI) / 180;
  const a = Math.round(Math.atan2(y2 - y1, x2 - x1) / step) * step;
  return { x: x1 + len * Math.cos(a), y: y1 + len * Math.sin(a) };
}
Object.assign(__exp, { distToSegment, distToPolyline, normalizeRect, rectsIntersect, rectContains, unionRect, simplifyPoints, snapAngle });
});
