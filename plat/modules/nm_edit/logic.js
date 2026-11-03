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
Object.assign(__exp, { HANDLES, selectionBox, handlePoints, handleAt, resizeBox, mapRect });
});
