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

function scaleOf(obj) {
  return { sx: obj.w / (obj.w0 || obj.w || 1), sy: obj.h / (obj.h0 || obj.h || 1) };
}
Object.assign(__exp, { PAGE_W, PAGE_H, PAPER_SIZES, pageSize, uid, makeObject, objectFromPoints, cloneObject, scaleOf });
});
