NM.def('modules/edit/logic', function (__req, __exp) {
/** Logic thuần của module Chỉnh sửa: khung chọn, tay nắm, đổi cỡ (test được bằng Node). */
const { unionRect } = __req('core/geometry');

const HANDLES = ['nw', 'ne', 'sw', 'se'];

const selectionBox = (objs) => unionRect(objs.map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h })));

function handlePoints(b) {
  return { nw: { x: b.x, y: b.y }, ne: { x: b.x + b.w, y: b.y }, sw: { x: b.x, y: b.y + b.h }, se: { x: b.x + b.w, y: b.y + b.h } };
}

function handleAt(box, p, tol) {
  if (!box) return null;
  const pts = handlePoints(box);
  for (const k of HANDLES) if (Math.abs(p.x - pts[k].x) <= tol && Math.abs(p.y - pts[k].y) <= tol) return k;
  return null;
}

/** Khung mới khi kéo tay nắm `handle` tới điểm p; góc đối diện cố định. */
function resizeBox(box, handle, p, keepRatio = false, min = 6) {
  const fixed = {
    nw: { x: box.x + box.w, y: box.y + box.h }, ne: { x: box.x, y: box.y + box.h },
    sw: { x: box.x + box.w, y: box.y }, se: { x: box.x, y: box.y },
  }[handle];
  let w = Math.max(min, Math.abs(p.x - fixed.x));
  let h = Math.max(min, Math.abs(p.y - fixed.y));
  if (keepRatio && box.w > 0 && box.h > 0) {
    const s = Math.max(w / box.w, h / box.h);
    w = box.w * s; h = box.h * s;
  }
  const left = handle === 'nw' || handle === 'sw';
  const top = handle === 'nw' || handle === 'ne';
  return { x: left ? fixed.x - w : fixed.x, y: top ? fixed.y - h : fixed.y, w, h };
}

/** Ánh xạ khung đối tượng từ khung chọn cũ sang khung chọn mới. */
function mapRect(r, from, to) {
  const sx = from.w ? to.w / from.w : 1;
  const sy = from.h ? to.h / from.h : 1;
  return { x: to.x + (r.x - from.x) * sx, y: to.y + (r.y - from.y) * sy, w: Math.max(1, r.w * sx), h: Math.max(1, r.h * sy) };
}
/** Độ dời (dx, dy) sao cho khung b còn ít nhất keep đơn vị nằm trong trang W × H; khung đang ở ngoài sẵn thì chỉ cho dời vào. */
function clampMove(b, dx, dy, W, H, keep = 24) {
  const one = (p, s, d, S) => { const k = Math.min(keep, s), lo = Math.min(p, k - s), hi = Math.max(p, S - k); return Math.min(hi, Math.max(lo, p + d)) - p; };
  return { dx: one(b.x, b.w, dx, W), dy: one(b.y, b.h, dy, H) };
}
/** Điểm nằm trong đa giác (khoanh vùng tự do, mục 28). poly = [x0, y0, x1, y1, ...] */
function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 2; i < poly.length; j = i, i += 2) {
    const xi = poly[i], yi = poly[i + 1], xj = poly[j], yj = poly[j + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
/** Dòng kẻ của giấy để căn chữ viết tay (mục 31): bước và vị trí dòng đầu; giấy trơn → null. Khớp với drawPaper của phân hệ Sổ. */
function paperLines(type) {
  return { grid: { step: 25, from: 25 }, lines: { step: 36, from: 90 }, dots: { step: 25, from: 25 }, oly: { step: 40, from: 40 }, mm: { step: 10, from: 10 } }[type] || null;
}
/** Gộp các khung nằm cạnh nhau trên cùng một hàng thành "từ" (khoảng cách ngang ≤ gap, chồng nhau theo chiều dọc). */
function groupWords(boxes, gap = 18) {
  const order = boxes.map((b, i) => i).sort((a, b) => boxes[a].x - boxes[b].x);
  const groups = [];
  for (const i of order) {
    const b = boxes[i];
    const g = groups.find((G) => b.x <= G.x1 + gap && b.y < G.y1 && b.y + b.h > G.y0);
    if (g) { g.ids.push(i); g.x1 = Math.max(g.x1, b.x + b.w); g.y0 = Math.min(g.y0, b.y); g.y1 = Math.max(g.y1, b.y + b.h); }
    else groups.push({ ids: [i], x1: b.x + b.w, y0: b.y, y1: b.y + b.h });
  }
  return groups;
}
/** Độ dời dọc để đáy của từ (y1) nằm đúng trên dòng kẻ gần nhất. */
function snapToLine(y1, lines) {
  if (!lines) return 0;
  const k = Math.max(0, Math.round((y1 - lines.from) / lines.step));
  return lines.from + k * lines.step - y1;
}
Object.assign(__exp, { clampMove, HANDLES, selectionBox, handlePoints, handleAt, resizeBox, mapRect, pointInPolygon, paperLines, groupWords, snapToLine });
});
