NM.def('core/objects', function (__req, __exp) {
/**
 * Mô hình đối tượng chung trên trang.
 *
 * Mọi đối tượng (nét bút, chữ, hình, ảnh, đồ thị...) đều có khung (x, y, w, h)
 * và kích thước gốc (w0, h0). Dữ liệu riêng (data) lưu theo toạ độ CỤC BỘ
 * trong khung gốc. Nhờ vậy module Chỉnh sửa có thể di chuyển / đổi cỡ / đổi màu
 * MỌI loại đối tượng mà không cần biết module nào tạo ra nó.
 */
const PAGE_W = 1000;
const PAGE_H = 1414; // tỉ lệ A4
// Khổ giấy (mm). Trang A4 dọc = 1000 × 1414 đơn vị; khổ khác giữ đúng cỡ thật (A3 lớn gấp √2 lần A4), nên dòng kẻ, nét bút, chữ không đổi cỡ.
const PAPER_SIZES = {
  A0: [841, 1189], A1: [594, 841], A2: [420, 594], A3: [297, 420], A4: [210, 297], A5: [148, 210], A6: [105, 148], A7: [74, 105], A8: [52, 74],
  Letter: [215.9, 279.4], Legal: [215.9, 355.6], Tabloid: [279.4, 431.8],
};
const UNIT_PER_MM = PAGE_W / 210;
/** Kích thước trang (đơn vị logic) và khổ giấy theo mm của sổ: paper.size, paper.orient ('portrait' | 'landscape'). */
function pageSize(paper) {
  // khổ "custom": đúng khổ trang PDF đã nhập (paper.wmm × paper.hmm)
  const mm = paper?.size === 'custom' && paper.wmm > 0 && paper.hmm > 0 ? [paper.wmm, paper.hmm] : PAPER_SIZES[paper?.size] || PAPER_SIZES.A4;
  let [wmm, hmm] = mm;
  if (paper?.orient === 'landscape') [wmm, hmm] = [hmm, wmm];
  return { W: Math.round(wmm * UNIT_PER_MM), H: Math.round(hmm * UNIT_PER_MM), wmm, hmm };
}

function uid(prefix = 'o') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function makeObject(type, { x = 0, y = 0, w = 1, h = 1, data = {}, style = {} } = {}) {
  w = Math.max(w, 1);
  h = Math.max(h, 1);
  return { id: uid('o'), type, x, y, w, h, w0: w, h0: h, style: { color: '#1d2b53', width: 3, ...style }, data };
}

/** Tạo đối tượng từ dãy điểm tuyệt đối [x0,y0,x1,y1,...]; điểm được đổi sang toạ độ cục bộ. */
function objectFromPoints(type, pts, style = {}, data = {}) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < pts.length; i += 2) {
    if (pts[i] < minX) minX = pts[i];
    if (pts[i] > maxX) maxX = pts[i];
    if (pts[i + 1] < minY) minY = pts[i + 1];
    if (pts[i + 1] > maxY) maxY = pts[i + 1];
  }
  const pad = (style.width ?? 3) / 2 + 1;
  const x = minX - pad, y = minY - pad;
  const points = pts.map((v, i) => (i % 2 === 0 ? v - x : v - y));
  return makeObject(type, { x, y, w: maxX - minX + 2 * pad, h: maxY - minY + 2 * pad, style, data: { ...data, points } });
}

function cloneObject(obj, dx = 0, dy = 0) {
  const c = structuredClone(obj);
  c.id = uid('o');
  c.x += dx;
  c.y += dy;
  return c;
}

/** Sao chép cả cụm: mũi tên dính khung (data.from, data.to) nối sang khung bản sao; khung không nằm trong cụm thì thôi dính. */
function cloneObjects(objs, dx = 0, dy = 0) {
  const out = objs.map((o) => cloneObject(o, dx, dy));
  const map = new Map(objs.map((o, i) => [o.id, out[i].id]));
  for (const c of out) for (const k of ['from', 'to']) if (c.data?.[k]) { const id = map.get(c.data[k]); if (id) c.data[k] = id; else delete c.data[k]; }
  return out;
}

function scaleOf(obj) {
  return { sx: obj.w / (obj.w0 || obj.w || 1), sy: obj.h / (obj.h0 || obj.h || 1) };
}
/**
 * Tìm chỗ trống trên trang để đặt một khung w×h (hình, chữ gửi từ phân hệ khác) không đè lên đối tượng có sẵn.
 * Thử các ô lưới 20 điểm, ưu tiên chỗ gần điểm mong muốn pref (góc trên trái). Trang kín thì xếp lệch dần từ pref.
 */
function findFreeSpot(objects, w, h, pref, W, H, gap = 12) {
  const boxes = (objects || []).filter((o) => o && o.w > 0 && o.h > 0 && !o.data?.scratch).map((o) => [o.x - gap, o.y - gap, o.x + o.w + gap, o.y + o.h + gap]);
  const free = (x, y) => boxes.every((b) => x + w <= b[0] || x >= b[2] || y + h <= b[1] || y >= b[3]);
  const m = 24, maxX = Math.max(m, W - w - m), maxY = Math.max(m, H - h - m);
  const px = Math.min(maxX, Math.max(m, pref.x)), py = Math.min(maxY, Math.max(m, pref.y));
  if (free(px, py)) return { x: px, y: py, free: true };
  let best = null, bd = Infinity;
  for (let y = m; y <= maxY; y += 20) for (let x = m; x <= maxX; x += 20) {
    const d = (x - px) ** 2 + 1.5 * (y - py) ** 2;   // ưu tiên cùng hàng hơn là lệch lên, xuống
    if (d < bd && free(x, y)) { bd = d; best = { x, y }; }
  }
  if (best) return { ...best, free: true };
  const n = boxes.length % 10;
  return { x: Math.min(maxX, px + 30 * n), y: Math.min(maxY, py + 30 * n), free: false };
}

Object.assign(__exp, { findFreeSpot, PAGE_W, PAGE_H, PAPER_SIZES, pageSize, uid, makeObject, objectFromPoints, cloneObject, cloneObjects, scaleOf });
});
