NM.def('modules/shapes/index', function (__req, __exp) {
/**
 * MODULE: Chữ, đường kẻ, tô màu (Phần D — mục 19, 20, 26)
 * Khung chữ, bảng, đường kẻ & mũi tên (thẳng, gấp khúc, cong, cung, ngoặc; dính vào khung), khung chú thích,
 * tô màu khung / tô vùng kín bao bởi nét bút, đường kẻ, ảnh.
 * Hình có sẵn (mục 21), dựng hình (22) và đồ thị hàm số (23, 24) KHÔNG làm trong NoteMath: BITEX EduHub đã có ở phân hệ ToánPad.
 * Hình và đồ thị đã có trong các sổ cũ vẫn được vẽ ra (chỉ vẽ, không còn công cụ tạo mới) để không mất dữ liệu.
 */
const { makeObject, findFreeSpot } = __req('core/objects');
const { distToSegment, distToPolyline, normalizeRect, snapAngle } = __req('core/geometry');
// Chỉ để vẽ lại đồ thị trong sổ cũ: biểu thức tính bằng lõi tính toán của ToánPad nếu trang có (window.TPCore); không có thì đồ thị chỉ hiện trục và báo lỗi.
function compile(src) {
  const T = window.TPCore;
  if (!T) throw new Error('cần lõi tính toán của ToánPad');
  const f = T.compileF(T.parse(String(src)), ['x']);
  return { fn: ({ x }) => { const deg = T.getDeg(); if (deg) T.setDeg(false); try { return f([x]); } finally { if (deg) T.setDeg(true); } } };
}
const { SHAPE_KINDS, shapeVertices, niceStep, sampleFunction, GRAPH_COLORS, splitFunctions, LINE_KINDS, linePath, edgePoint, parseTable, tableText, emptyTable, floodRegion } = __req('modules/shapes/logic');

const COLORS = ['#1d2b53', '#d62828', '#1f6feb', '#2a9d3f', '#7b2cbf'];
const FILLS = ['#ffd6d6', '#fff3bf', '#d3f9d8', '#d0ebff', '#e5dbff', '#dee2e6'];
const FONT_SIZES = [20, 28, 36, 48];

const EN = {
  'Chữ, hình, đồ thị': 'Text, shapes, graphs', 'Chữ, đường kẻ': 'Text, lines', 'Bấm vào khung chữ để tô màu': 'Click a text box to fill it', 'Chữ': 'Text', 'Gõ chữ': 'Text box', 'Nội dung': 'Content',
  'Thêm chữ': 'Add text', 'Sửa chữ': 'Edit text', 'Cỡ chữ': 'Font size', 'Khung': 'Frame', 'Không khung': 'No frame',
  'Đậm': 'Bold', 'Bấm vào trang để gõ chữ; bấm vào chữ có sẵn để sửa': 'Click the page to type; click existing text to edit',
  'Đường kẻ & mũi tên': 'Lines & arrows', 'Đoạn thẳng': 'Line', 'Mũi tên': 'Arrow', 'Mũi tên 2 đầu': 'Double arrow',
  'Nét đứt': 'Dashed', 'Hình có sẵn': 'Shapes', 'Đồ thị hàm số': 'Function graph', 'Tô màu': 'Fill',
  'Hàm số (cách nhau bởi ;)': 'Functions (separate with ;)', 'Thêm đồ thị': 'Add graph', 'Sửa đồ thị': 'Edit graph',
  'Bấm vào một hình kín để tô màu': 'Click a closed shape to fill it', 'Bỏ tô': 'No fill', 'Giữ Shift để bắt góc 15°': 'Hold Shift to snap to 15°',
  'Giữ Shift để vẽ hình đều': 'Hold Shift for equal sides', 'Bấm vào trang để đặt đồ thị; bấm đồ thị có sẵn để sửa': 'Click to place a graph; click an existing graph to edit',
  'Lưới': 'Grid', 'Hàm số không hợp lệ: {msg}': 'Invalid function: {msg}',
  'Mũi tên gấp khúc': 'Elbow arrow', 'Mũi tên cong': 'Curved arrow', 'Cung': 'Arc', 'Cặp ngoặc vuông': 'Square brackets', 'Cặp ngoặc nhọn': 'Curly braces',
  'Ngoặc nhọn trái': 'Left brace', 'Ngoặc nhọn phải': 'Right brace', 'Khung chú thích': 'Callout', 'Nội dung chú thích': 'Callout text',
  'Kéo từ chỗ cần chú thích tới chỗ đặt khung chữ': 'Drag from the point to annotate to where the box goes',
  'Kéo từ khung này sang khung kia: mũi tên dính vào khung, kéo khung thì mũi tên đi theo': 'Drag from one box to another: the arrow sticks to the boxes and follows them',
  'Bảng': 'Table', 'Thêm bảng': 'Add table', 'Sửa bảng': 'Edit table', 'Số hàng': 'Rows', 'Số cột': 'Columns', 'Hàng đầu là tiêu đề': 'First row is a header',
  'Nội dung (mỗi dòng một hàng, ô cách nhau bởi |)': 'Content (one row per line, cells separated by |)', 'Bấm vào trang để đặt bảng; bấm bảng có sẵn để sửa': 'Click to place a table; click a table to edit it',
  'Vùng chưa khép kín: hãy vẽ kín các cạnh rồi tô lại': 'The area is not closed: close the outline, then fill again', 'Bấm vào khung chữ, bảng hoặc vùng kín để tô màu': 'Click a text box, table or closed area to fill it',
  'Đã tô vùng kín': 'Area filled', 'Viết tay': 'Handwriting', 'Vở tập viết': 'School cursive', 'Chữ in': 'Print',
};

// ---------- vẽ ----------
const { MOI, famOf, lhOf, fsOf, loadFonts } = __req('core/fonts');
const fontOf = (d) => `${d.bold ? 'bold ' : ''}${fsOf(d.font, d.fontSize || 28)}px ${famOf(d.font)}`;
let measureCtx = null;
function measureText(data) {
  measureCtx ||= document.createElement('canvas').getContext('2d');
  measureCtx.font = fontOf(data);
  const lines = String(data.text || ' ').split('\n');
  const w = Math.max(16, ...lines.map((l) => measureCtx.measureText(l).width));
  const pad = data.frame ? 12 : 4;
  return { w: w + pad * 2, h: lines.length * (data.fontSize || 28) * lhOf(data.font) + pad * 2 - 4, pad };
}

function drawText(g, o) {
  const d = o.data;
  const pad = d.frame ? 12 : 4;
  if (o.style.fill && o.style.fill !== 'none') { g.fillStyle = o.style.fill; g.fillRect(0, 0, o.w0, o.h0); }
  if (d.frame) { g.strokeStyle = o.style.color; g.lineWidth = 2; g.strokeRect(1, 1, o.w0 - 2, o.h0 - 2); }
  g.fillStyle = o.style.color;
  g.font = fontOf(d);
  if (d.font) { const lh = d.fontSize * lhOf(d.font); g.textBaseline = 'alphabetic'; String(d.text).split('\n').forEach((l, i) => g.fillText(l, pad, pad - 2 + i * lh + lh * (d.font === 'vo' ? 0.68 : 0.74))); return; }
  g.textBaseline = 'top';
  String(d.text).split('\n').forEach((l, i) => g.fillText(l, pad, pad - 2 + i * d.fontSize * 1.3 + d.fontSize * 0.1));
}

function drawArrowHead(g, x1, y1, x2, y2, size) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - size * Math.cos(a - 0.45), y2 - size * Math.sin(a - 0.45));
  g.lineTo(x2 - size * Math.cos(a + 0.45), y2 - size * Math.sin(a + 0.45));
  g.closePath();
  g.fill();
}

/** Ngoặc vuông / ngoặc nhọn trong khung w × h (mục 20). */
function drawBracket(g, kind, w, h) {
  const curly = (x, dir) => {
    const k = Math.min(18, w * 0.25) * dir;
    g.beginPath(); g.moveTo(x + k, 0);
    g.quadraticCurveTo(x, 0, x, h * 0.12); g.lineTo(x, h * 0.4); g.quadraticCurveTo(x, h / 2, x - k, h / 2);
    g.quadraticCurveTo(x, h / 2, x, h * 0.6); g.lineTo(x, h * 0.88); g.quadraticCurveTo(x, h, x + k, h); g.stroke();
  };
  const square = (x, dir) => { const k = Math.min(14, w * 0.2) * dir; g.beginPath(); g.moveTo(x + k, 0); g.lineTo(x, 0); g.lineTo(x, h); g.lineTo(x + k, h); g.stroke(); };
  if (kind === 'brackets') { square(2, 1); square(w - 2, -1); }
  else if (kind === 'braces') { curly(Math.min(18, w * 0.25), 1); curly(w - Math.min(18, w * 0.25), -1); }
  else if (kind === 'lbrace') curly(Math.min(18, w * 0.5), 1);
  else if (kind === 'rbrace') curly(w - Math.min(18, w * 0.5), -1);
}

function drawLine(g, o) {
  const { x1, y1, x2, y2, arrowStart, arrowEnd } = o.data;
  const s = o.style;
  if (o.data.box) {
    g.strokeStyle = s.color; g.lineWidth = s.width; g.lineCap = 'round'; g.lineJoin = 'round';
    if (s.dash) g.setLineDash(s.dash);
    drawBracket(g, o.data.kind, o.w0, o.h0);
    return;
  }
  if (o.data.path && o.data.path !== 'straight') {
    const P = linePath(o.data), n = P.length;
    g.strokeStyle = s.color; g.fillStyle = s.color; g.lineWidth = s.width; g.lineCap = 'round'; g.lineJoin = 'round';
    if (s.dash) g.setLineDash(s.dash);
    g.beginPath(); g.moveTo(P[0], P[1]); for (let i = 2; i < n; i += 2) g.lineTo(P[i], P[i + 1]); g.stroke();
    g.setLineDash([]);
    const size = 10 + s.width * 2;
    if (arrowEnd) drawArrowHead(g, P[n - 4], P[n - 3], P[n - 2], P[n - 1], size);
    if (arrowStart) drawArrowHead(g, P[2], P[3], P[0], P[1], size);
    return;
  }
  g.strokeStyle = s.color; g.fillStyle = s.color; g.lineWidth = s.width; g.lineCap = 'round';
  const size = 10 + s.width * 2;
  if (s.dash) g.setLineDash(s.dash);
  // rút ngắn đoạn thẳng để mũi tên nhọn
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const sx = arrowStart ? x1 + ux * size * 0.8 : x1, sy = arrowStart ? y1 + uy * size * 0.8 : y1;
  const ex = arrowEnd ? x2 - ux * size * 0.8 : x2, ey = arrowEnd ? y2 - uy * size * 0.8 : y2;
  g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
  g.setLineDash([]);
  if (arrowEnd) drawArrowHead(g, x1, y1, x2, y2, size);
  if (arrowStart) drawArrowHead(g, x2, y2, x1, y1, size);
}

/** Bảng (mục 19): ô đều nhau trong khung; hàng đầu đậm nếu data.header. */
function drawTable(g, o) {
  const cells = o.data.cells || [['']], R = cells.length, C = cells[0].length, W = o.w0, H = o.h0, cw = W / C, rh = H / R, fs = o.data.fontSize || 22;
  if (o.style.fill && o.style.fill !== 'none') { g.fillStyle = o.style.fill; g.fillRect(0, 0, W, H); }
  if (o.data.header) { g.fillStyle = 'rgba(43,92,143,0.10)'; g.fillRect(0, 0, W, rh); }
  g.strokeStyle = o.style.color; g.lineWidth = Math.max(1, o.style.width || 1.5);
  g.strokeRect(0.5, 0.5, W - 1, H - 1);
  g.beginPath();
  for (let i = 1; i < C; i++) { g.moveTo(i * cw, 0); g.lineTo(i * cw, H); }
  for (let j = 1; j < R; j++) { g.moveTo(0, j * rh); g.lineTo(W, j * rh); }
  g.stroke();
  g.fillStyle = o.style.color; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    g.font = `${o.data.header && j === 0 ? 'bold ' : ''}${fsOf(o.data.font, fs)}px ${famOf(o.data.font)}`;
    g.save(); g.beginPath(); g.rect(i * cw + 2, j * rh + 2, cw - 4, rh - 4); g.clip();
    g.fillText(String(cells[j][i] ?? ''), i * cw + cw / 2, j * rh + rh / 2); g.restore();
  }
  g.textAlign = 'start';
}

const regionImages = new Map();
function drawRegion(g, o, env, invalidate) {
  const src = env.doc.assets?.[o.data.assetId];
  if (!src) return;
  let im = regionImages.get(o.data.assetId);
  if (!im) { im = new Image(); im.onload = () => invalidate(); im.src = src; regionImages.set(o.data.assetId, im); }
  if (im.complete && im.naturalWidth) { g.globalAlpha = o.style.opacity ?? 1; g.drawImage(im, 0, 0, o.w0, o.h0); }
}

function shapePath(g, kind, w, h, inset) {
  const W = w - inset * 2, H = h - inset * 2;
  g.beginPath();
  if (kind === 'ellipse') { g.ellipse(w / 2, h / 2, Math.max(W / 2, 0.5), Math.max(H / 2, 0.5), 0, 0, Math.PI * 2); return; }
  if (kind === 'roundrect') { g.roundRect(inset, inset, W, H, Math.min(W, H) * 0.18); return; }
  const v = shapeVertices(kind, W, H) || shapeVertices('rect', W, H);
  v.forEach(([x, y], i) => (i ? g.lineTo(x + inset, y + inset) : g.moveTo(x + inset, y + inset)));
  g.closePath();
}

function drawShape(g, o) {
  const s = o.style;
  shapePath(g, o.data.kind, o.w0, o.h0, s.width / 2);
  if (s.fill && s.fill !== 'none') { g.fillStyle = s.fill; g.fill(); }
  g.strokeStyle = s.color; g.lineWidth = s.width; g.lineJoin = 'round';
  if (s.dash) g.setLineDash(s.dash);
  g.stroke();
}

const compiled = new Map();
function getFn(src) {
  if (!compiled.has(src)) {
    try { const c = compile(src); compiled.set(src, (x) => c.fn({ x, __angle: 'rad' })); } catch (err) { compiled.set(src, err); }
  }
  return compiled.get(src);
}

function drawGraph(g, o) {
  const { xmin, xmax, ymin, ymax, grid = true } = o.data;
  const W = o.w0, H = o.h0;
  const sx = (x) => ((x - xmin) / (xmax - xmin)) * W;
  const sy = (y) => H - ((y - ymin) / (ymax - ymin)) * H;
  g.save();
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(0, 0, W, H);
  g.beginPath(); g.rect(0, 0, W, H); g.clip();
  const stepX = niceStep(xmax - xmin), stepY = niceStep(ymax - ymin);
  g.font = '12px sans-serif'; g.fillStyle = '#555';
  if (grid) {
    g.strokeStyle = 'rgba(110,130,160,0.22)'; g.lineWidth = 1; g.beginPath();
    for (let x = Math.ceil(xmin / stepX) * stepX; x <= xmax; x += stepX) { g.moveTo(sx(x), 0); g.lineTo(sx(x), H); }
    for (let y = Math.ceil(ymin / stepY) * stepY; y <= ymax; y += stepY) { g.moveTo(0, sy(y)); g.lineTo(W, sy(y)); }
    g.stroke();
  }
  // trục toạ độ
  const ax = Math.min(Math.max(sx(0), 0), W), ay = Math.min(Math.max(sy(0), 0), H);
  g.strokeStyle = '#222'; g.fillStyle = '#222'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(0, ay); g.lineTo(W, ay); g.moveTo(ax, H); g.lineTo(ax, 0); g.stroke();
  drawArrowHead(g, 0, ay, W, ay, 10); drawArrowHead(g, ax, H, ax, 0, 10);
  g.font = 'italic 15px serif'; g.fillText('x', W - 14, ay + 16); g.fillText('y', ax + 8, 14);
  g.font = '11px sans-serif'; g.fillStyle = '#444';
  const fmt = (v) => String(Math.round(v * 1000) / 1000);
  for (let x = Math.ceil(xmin / stepX) * stepX; x <= xmax; x += stepX) {
    if (Math.abs(x) < stepX / 2) continue;
    g.fillRect(sx(x) - 0.5, ay - 3, 1, 6); g.fillText(fmt(x), sx(x) - 6, ay + 14);
  }
  for (let y = Math.ceil(ymin / stepY) * stepY; y <= ymax; y += stepY) {
    if (Math.abs(y) < stepY / 2) continue;
    g.fillRect(ax - 3, sy(y) - 0.5, 6, 1); g.fillText(fmt(y), ax + 6, sy(y) + 4);
  }
  g.fillText('O', ax - 12, ay + 14);
  // đường cong
  const fns = splitFunctions(o.data.expr);
  fns.forEach((src, i) => {
    const f = getFn(src);
    const color = i === 0 ? o.style.color : GRAPH_COLORS[i % GRAPH_COLORS.length];
    if (f instanceof Error) { g.fillStyle = '#d62828'; g.fillText(`⚠ ${src}: ${f.message}`, 8, 18 + i * 16); return; }
    g.strokeStyle = color; g.lineWidth = o.style.width || 2.5; g.lineJoin = 'round';
    for (const seg of sampleFunction(f, xmin, xmax, ymin, ymax, Math.round(W * 1.5))) {
      g.beginPath();
      seg.forEach(([x, y], k) => (k ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y))));
      g.stroke();
    }
    g.fillStyle = color; g.font = 'italic 15px serif';
    g.fillText(`y = ${src}`, 8, 20 + i * 18);
  });
  g.restore();
  g.strokeStyle = '#99a'; g.lineWidth = 1; g.strokeRect(0, 0, W, H);
}

__exp.default = {
  id: 'shapes',
  name: 'Chữ, đường kẻ',
  version: '1.1.0',
  description: 'Khung chữ, đường kẻ & mũi tên, tô màu. Hình có sẵn và đồ thị hàm số dùng phân hệ ToánPad.',
  features: [
    { id: 'text', name: 'Gõ chữ & khung chữ', description: 'Gõ chữ nhiều dòng, 4 cỡ chữ, chữ đậm, khung quanh chữ; bấm chữ có sẵn để sửa (phím T).' },
    { id: 'line', name: 'Đường kẻ & mũi tên', description: 'Đoạn thẳng, mũi tên 1 / 2 đầu, gấp khúc, cong, cung, ngoặc vuông, ngoặc nhọn, khung chú thích; mũi tên dính vào khung; nét đứt; Shift bắt góc 15°.' },
    { id: 'table', name: 'Bảng', description: 'Chèn bảng (số hàng, số cột), hàng tiêu đề; bấm bảng để sửa nội dung, mỗi dòng một hàng, ô cách nhau bởi |.' },
    { id: 'fill', name: 'Tô màu', description: 'Tô nền khung chữ, bảng; tô vùng kín bao bởi nét bút, đường kẻ, ảnh (vùng chưa kín thì báo).' },
  ],

  init(ctx) {
    const { ui, t, store } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const st = Object.assign(ctx.state, {
      color: COLORS[0], fontSize: 28, bold: false, frame: false, ...(MOI ? { font: ctx.settings.get('textFont') || 'tay' } : {}),
      lineKind: 'arrow', lineColor: COLORS[0], lineDash: false, lineWidth: 3, tableHeader: true,
      shapeKind: 'triangle', shapeColor: COLORS[0],
      fill: FILLS[0],
    });
    const sep = () => h('span', { class: 'opt-sep' });
    const label = (s) => h('span', { class: 'opt-label', text: t(s) });
    const colorRow = (cur, set) => COLORS.map((c) => h('button', {
      class: 'dot' + (c === cur ? ' sel' : ''), type: 'button', style: `--c:${c}`, onclick: () => { set(c); ctx.tools.refreshOptions(); },
    }));
    const toggleBtn = (text, on, fn) => h('button', { class: 'btn small' + (on ? ' on' : ''), type: 'button', text: t(text), onclick: () => { fn(); ctx.tools.refreshOptions(); } });
    const topmost = (p, types) => ctx.renderers.topmostAt(store.currentPage().objects, p, 4, (o) => types.includes(o.type));

    // ===== F1. Gõ chữ & khung chữ =====
    ctx.renderers.registerType('text', { draw: drawText, feature: undefined });
    function textObject(text, x, y, opts = {}) {
      const data = { text, fontSize: opts.fontSize ?? st.fontSize, bold: opts.bold ?? st.bold, frame: opts.frame ?? st.frame };
      const f = opts.font ?? st.font; if (f) data.font = f;
      const m = measureText(data);
      return makeObject('text', { x, y, w: m.w, h: m.h, data, style: { color: opts.color ?? st.color, width: 2 } });
    }
    const faceDlg = (k) => k && setTimeout(() => { const a = document.querySelector('.nr-dialog[open] textarea'); if (a) { a.style.fontFamily = famOf(k); a.style.fontSize = '20px'; a.style.lineHeight = '1.6'; } }, 0);
    async function editText(existing, p) {
      faceDlg(existing ? existing.data.font : st.font); const k0 = existing ? existing.data.font : st.font, ready = k0 ? loadFonts() : null;
      const v = await ui.dialog({
        title: existing ? 'Sửa chữ' : 'Thêm chữ',
        fields: [{ name: 'text', label: 'Nội dung', type: 'textarea', value: existing?.data.text ?? '', rows: 4 }],
      });
      if (!v) return; await ready;
      const text = v.text.replace(/\s+$/, '');
      if (existing) {
        if (!text) { store.removeObjects([existing.id]); return; }
        store.updateObjects([existing.id], (o) => {
          const sx = o.w / o.w0, sy = o.h / o.h0;
          o.data.text = text;
          const m = measureText(o.data);
          o.w0 = m.w; o.h0 = m.h; o.w = m.w * sx; o.h = m.h * sy;
        }, { label: 'Sửa chữ' });
      } else if (text) {
        store.addObjects([textObject(text, p.x, p.y)], { label: 'Thêm chữ' });
      }
    }
    ctx.tools.register({
      id: 'text', tip: () => ({ c: st.color }), icon: '𝐓', label: 'Gõ chữ', feature: 'text', shortcut: 'T', cursor: 'text',
      onUp(p) { editText(topmost(p, ['text']), p); },
      renderOptions(el) {
        if (st.font) loadFonts();   // tải sẵn phông của sổ để gõ xong là chữ hiện ngay
        el.append(...colorRow(st.color, (c) => { st.color = c; }), sep(), label('Cỡ chữ'),
          ...FONT_SIZES.map((s) => toggleBtn(String(s), st.fontSize === s, () => { st.fontSize = s; })), sep(),
          ...(!MOI ? [] : [['tay', 'Viết tay'], ['vo', 'Vở tập viết'], ['in', 'Chữ in']].map(([k, l]) => { const b = toggleBtn(l, st.font === k, () => { st.font = k; ctx.settings.set('textFont', k); }); b.style.fontFamily = famOf(k); b.dataset.font = k; return b; }).concat(sep())),
          toggleBtn('Đậm', st.bold, () => { st.bold = !st.bold; }),
          toggleBtn('Khung', st.frame, () => { st.frame = !st.frame; }), sep(),
          h('span', { class: 'opt-hint', text: t('Bấm vào trang để gõ chữ; bấm vào chữ có sẵn để sửa') }));
      },
    });
    ctx.keys.register('t', () => ctx.tools.activate('text'), { feature: 'text', description: 'Gõ chữ' });
    // Hợp đồng sự kiện mềm: module khác (vd. Máy tính) có thể yêu cầu chèn chữ vào trang
    ctx.bus.on('content:insert-text', ({ text, x, y }) => {
      const c = ctx.canvas.viewCenter();
      const o = textObject(String(text), x ?? c.x - 100, y ?? c.y);
      if (x == null || y == null) {   // không ghi chỗ đặt: tìm chỗ trống để kết quả chèn nhiều lần không chồng nhau
        const at = () => { const v = ctx.canvas.viewCenter(), S = ctx.canvas.size(); return findFreeSpot(store.currentPage().objects, o.w, o.h, { x: v.x - o.w / 2, y: v.y - o.h / 2 }, S.W, S.H); };
        let p = at();
        if (!p.free && ctx.commands.has('notebook.addPage')) { ctx.commands.execute('notebook.addPage'); p = at(); }   // trang kín: sang trang mới
        o.x = p.x; o.y = p.y;
      }
      store.addObjects([o], { label: 'Chèn chữ' });
      ctx.canvas.reveal(o);
      if (ctx.commands.has('edit.select')) { ctx.tools.activate('edit.select'); ctx.commands.execute('edit.select', [o.id]); }
    }, { feature: 'text' });

    // ===== F2. Đường kẻ & mũi tên (mục 20) =====
    ctx.renderers.registerType('line', {
      draw: drawLine,
      hitTest: (o, lp, r) => {
        if (o.data.box) return lp.x >= -r && lp.y >= -r && lp.x <= o.w0 + r && lp.y <= o.h0 + r;
        const P = o.data.path && o.data.path !== 'straight' ? linePath(o.data, 24) : [o.data.x1, o.data.y1, o.data.x2, o.data.y2];
        return distToPolyline(P, lp.x, lp.y) <= r + o.style.width;
      },
    });
    const kindOf = () => LINE_KINDS.find((k) => k.value === st.lineKind) || LINE_KINDS[1];
    const lineStyle = () => ({ color: st.lineColor, width: st.lineWidth, dash: st.lineDash ? [12, 8] : null });
    const BOXY = ['text', 'table', 'formula', 'image'];
    /** Đường từ điểm a tới b (tuyệt đối). from/to: id khung mà đầu đường dính vào. */
    function lineObject(a, b, kind = kindOf().value, extra = {}) {
      const K = LINE_KINDS.find((k) => k.value === kind) || LINE_KINDS[1];
      if (K.box) {
        const r = normalizeRect(a.x, a.y, b.x, b.y);
        return makeObject('line', { x: r.x, y: r.y, w: Math.max(r.w, 12), h: Math.max(r.h, 12), style: lineStyle(), data: { box: true, kind } });
      }
      const pad = 16 + (kind === 'curve' || kind === 'arc' ? Math.hypot(b.x - a.x, b.y - a.y) * 0.5 : 0);
      const x = Math.min(a.x, b.x) - pad, y = Math.min(a.y, b.y) - pad;
      const path = { elbow: 'elbow', curve: 'curve', arc: 'arc' }[kind] || 'straight';
      return makeObject('line', {
        x, y, w: Math.abs(b.x - a.x) + pad * 2, h: Math.abs(b.y - a.y) + pad * 2, style: lineStyle(),
        data: { arrowStart: kind === 'double', arrowEnd: !['line', 'arc'].includes(kind), path, x1: a.x - x, y1: a.y - y, x2: b.x - x, y2: b.y - y, ...extra },
      });
    }
    // mũi tên dính khung: tính lại hai đầu theo mép khung hiện tại
    const rectOf = (o) => ({ x: o.x, y: o.y, w: o.w, h: o.h });
    function attachedEnds(objs, l) {
      const A = l.data.from && objs.find((o) => o.id === l.data.from), B = l.data.to && objs.find((o) => o.id === l.data.to);
      const sx = l.w / l.w0, sy = l.h / l.h0;
      let a = { x: l.x + l.data.x1 * sx, y: l.y + l.data.y1 * sy }, b = { x: l.x + l.data.x2 * sx, y: l.y + l.data.y2 * sy };
      const ca = A ? { x: A.x + A.w / 2, y: A.y + A.h / 2 } : a, cb = B ? { x: B.x + B.w / 2, y: B.y + B.h / 2 } : b;
      if (A) a = edgePoint(rectOf(A), cb.x, cb.y);
      if (B) b = edgePoint(rectOf(B), ca.x, ca.y);
      return { a, b };
    }
    let syncing = false;
    const syncLines = ({ label } = {}) => {
      if (syncing || label === 'Nối mũi tên') return;
      const objs = store.currentPage().objects, fix = [];
      for (const l of objs) {
        if (l.type !== 'line' || (!l.data.from && !l.data.to)) continue;
        const gone = (l.data.from && !objs.some((o) => o.id === l.data.from)) || (l.data.to && !objs.some((o) => o.id === l.data.to));
        const { a, b } = attachedEnds(objs, l), cur = attachedEnds([], l);
        if (gone || Math.hypot(a.x - cur.a.x, a.y - cur.a.y) > 0.5 || Math.hypot(b.x - cur.b.x, b.y - cur.b.y) > 0.5) fix.push({ id: l.id, a, b, gone });
      }
      if (!fix.length) return;
      syncing = true;
      try {
        store.commitDoc((d) => {
          const pg = d.pages[store.currentPageIndex()];
          for (const f of fix) {
            const i = pg.objects.findIndex((o) => o.id === f.id); if (i < 0) continue;
            const old = pg.objects[i], kind = old.data.path === 'elbow' ? 'elbow' : old.data.path === 'curve' ? 'curve' : old.data.arrowStart ? 'double' : 'arrow';
            const n = lineObject(f.a, f.b, kind, f.gone ? {} : { from: old.data.from, to: old.data.to });
            n.id = old.id; n.style = old.style; n.data.arrowStart = old.data.arrowStart; n.data.arrowEnd = old.data.arrowEnd;
            pg.objects[i] = n;
          }
        }, { label: 'Nối mũi tên', history: false });
      } finally { syncing = false; }
    };
    ctx.bus.on('doc:changed', syncLines, { feature: 'line' });
    ctx.bus.on('ui:changed', ({ patch }) => { if (patch && 'currentPage' in patch) syncLines({}); }, { feature: 'line' });

    async function makeCallout(a, b) {
      const v = await ui.dialog({ title: 'Khung chú thích', fields: [{ name: 'text', label: 'Nội dung chú thích', type: 'textarea', rows: 3 }] });
      if (!v || !v.text.trim()) return;
      const box = textObject(v.text.trim(), b.x, b.y - 20, { frame: true, color: st.lineColor });
      const { a: e } = { a: edgePoint(rectOf(box), a.x, a.y) };
      const arrow = lineObject(e, a, 'arrow', { from: box.id });
      store.addObjects([box, arrow], { label: 'Khung chú thích' });
    }
    let lineDrag = null;
    ctx.tools.register({
      id: 'line', icon: '↗', label: 'Đường kẻ & mũi tên', feature: 'line',
      onDown(p) { lineDrag = { a: p, b: p }; },
      onCancel() { lineDrag = null; },
      onMove(p, e) { if (lineDrag) lineDrag.b = e.shiftKey && !kindOf().box ? snapAngle(lineDrag.a.x, lineDrag.a.y, p.x, p.y) : p; },
      onUp() {
        if (!lineDrag) return;
        const { a, b } = lineDrag;
        lineDrag = null;
        if (Math.hypot(b.x - a.x, b.y - a.y) < 4) return;
        const K = kindOf();
        if (K.value === 'callout') { makeCallout(a, b); return; }
        if (K.box) { store.addObjects([lineObject(a, b)], { label: 'Kẻ ngoặc' }); return; }
        const A = topmost(a, BOXY), B = topmost(b, BOXY);
        let pa = a, pb = b;
        if (A) pa = edgePoint(rectOf(A), B ? B.x + B.w / 2 : b.x, B ? B.y + B.h / 2 : b.y);
        if (B) pb = edgePoint(rectOf(B), A ? A.x + A.w / 2 : a.x, A ? A.y + A.h / 2 : a.y);
        store.addObjects([lineObject(pa, pb, K.value, { ...(A ? { from: A.id } : {}), ...(B ? { to: B.id } : {}) })], { label: 'Kẻ đường' });
      },
      drawOverlay(g) {
        if (!lineDrag) return;
        const o = lineObject(lineDrag.a, lineDrag.b, kindOf().value === 'callout' ? 'arrow' : kindOf().value);
        g.translate(o.x, o.y); drawLine(g, o);
      },
      renderOptions(el) {
        el.append(...LINE_KINDS.map((k) =>
          h('button', { class: 'btn small' + (st.lineKind === k.value ? ' on' : ''), type: 'button', title: t(k.label), dataset: { linekind: k.value }, text: k.icon, onclick: () => { st.lineKind = k.value; ctx.tools.refreshOptions(); } })),
        toggleBtn('Nét đứt', st.lineDash, () => { st.lineDash = !st.lineDash; }), sep(),
        ...colorRow(st.lineColor, (c) => { st.lineColor = c; }), sep(),
        h('span', { class: 'opt-hint', text: t(st.lineKind === 'callout' ? 'Kéo từ chỗ cần chú thích tới chỗ đặt khung chữ' : 'Kéo từ khung này sang khung kia: mũi tên dính vào khung, kéo khung thì mũi tên đi theo') }));
      },
    });

    // ===== Bảng (mục 19) =====
    ctx.renderers.registerType('table', { draw: drawTable });
    async function tableDialog(existing, p) {
      const v = await ui.dialog({
        title: existing ? 'Sửa bảng' : 'Thêm bảng', wide: true,
        fields: existing
          ? [{ name: 'text', label: 'Nội dung (mỗi dòng một hàng, ô cách nhau bởi |)', type: 'textarea', rows: 8, value: tableText(existing.data.cells) },
             { name: 'header', label: 'Hàng đầu là tiêu đề', type: 'checkbox', value: !!existing.data.header }]
          : [{ name: 'rows', label: 'Số hàng', type: 'number', value: 3 }, { name: 'cols', label: 'Số cột', type: 'number', value: 3 },
             { name: 'text', label: 'Nội dung (mỗi dòng một hàng, ô cách nhau bởi |)', type: 'textarea', rows: 5, value: '' },
             { name: 'header', label: 'Hàng đầu là tiêu đề', type: 'checkbox', value: st.tableHeader }],
      });
      if (!v) return;
      let cells = v.text && v.text.trim() ? parseTable(v.text) : emptyTable(Math.min(20, v.rows || 3), Math.min(12, v.cols || 3));
      if (existing) {
        store.updateObjects([existing.id], (o) => {
          const sx = o.w / o.w0, sy = o.h / o.h0;
          const W = Math.max(o.w0 / (o.data.cells[0].length || 1), 60) * cells[0].length, H = Math.max(o.h0 / (o.data.cells.length || 1), 36) * cells.length;
          o.data.cells = cells; o.data.header = !!v.header; o.w0 = W; o.h0 = H; o.w = W * sx; o.h = H * sy;
        }, { label: 'Sửa bảng' });
        return;
      }
      st.tableHeader = !!v.header;
      const W = 120 * cells[0].length, H = 44 * cells.length;
      store.addObjects([makeObject('table', { x: p.x, y: p.y, w: W, h: H, data: { cells, header: !!v.header, fontSize: 22, ...(st.font ? { font: st.font } : {}) }, style: { color: st.color, width: 1.5, fill: null } })], { label: 'Thêm bảng' });
    }
    ctx.tools.register({
      id: 'table', icon: '⊞', label: 'Bảng', feature: 'table',
      onUp(p) { tableDialog(topmost(p, ['table']), p); },
      renderOptions(el) { el.append(...colorRow(st.color, (c) => { st.color = c; }), sep(), h('span', { class: 'opt-hint', text: t('Bấm vào trang để đặt bảng; bấm bảng có sẵn để sửa') })); },
    });
    ctx.commands.register('editTable', (id) => { const o = store.findObject(id); if (o) tableDialog(o); }, { feature: 'table' });

    // ===== Hình trong sổ cũ: chỉ vẽ (công cụ tạo hình đã chuyển sang ToánPad) =====
    ctx.renderers.registerType('shape', { draw: drawShape });

    // ===== Đồ thị trong sổ cũ: chỉ vẽ (vẽ đồ thị mới dùng ToánPad) =====
    ctx.renderers.registerType('graph', { draw: drawGraph });
    // đồ thị trong sổ cũ: gắn nguồn để bấm "Mở lại ở ToánPad" (thanh chọn) là vẽ lại trong ToánPad
    const tagGraphs = () => {
      const pages = store.getDoc().pages, idx = [];
      pages.forEach((p, i) => { if (p.objects.some((o) => o.type === 'graph' && !o.data.source)) idx.push(i); });
      if (!idx.length) return;
      store.commitDoc((d) => { for (const i of idx) for (const o of d.pages[i].objects) if (o.type === 'graph' && !o.data.source) o.data.source = { app: 'toanpad', tab: 'graph', exprs: splitFunctions(o.data.expr) }; }, { label: 'Gắn nguồn đồ thị', history: false, pages: idx });
    };
    ctx.bus.on('doc:replaced', tagGraphs);
    tagGraphs();

    // ===== F3. Tô màu (mục 26): khung chữ, bảng, hình cũ → tô nền; chỗ trống → tô vùng kín bao bởi nét =====
    ctx.renderers.registerType('region', { draw: (g, o, env) => drawRegion(g, o, env, () => ctx.canvas.invalidate()) });
    function fillRegion(p) {
      const S = 1.5, idx = store.currentPageIndex();
      const old = topmost(p, ['region']); // tô lại vùng đã tô → thay màu
      const c = ctx.canvas.renderPage(idx, S, { noLayers: true, skip: (o) => o.type === 'region' });
      const W = c.width, H = c.height, px = c.getContext('2d').getImageData(0, 0, W, H).data;
      const r = floodRegion(px, W, H, p.x * S, p.y * S, { maxArea: W * H * 0.6 });
      if (!r) return false;
      if (r.open) { ui.toast('Vùng chưa khép kín: hãy vẽ kín các cạnh rồi tô lại', 'warn', 3500); return true; }
      // nới 1 điểm ảnh để phủ kín phần răng cưa sát nét
      const x0 = Math.max(0, r.x0 - 1), y0 = Math.max(0, r.y0 - 1), w = Math.min(W, r.x1 + 2) - x0, hh = Math.min(H, r.y1 + 2) - y0;
      const out = document.createElement('canvas'); out.width = w; out.height = hh;
      const og = out.getContext('2d'), im = og.createImageData(w, hh);
      const hex = st.fill.replace('#', ''), rgb = [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16));
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
        const X = x + x0, Y = y + y0, i = Y * W + X;
        const on = r.mask[i] || r.mask[i - 1] || r.mask[i + 1] || r.mask[i - W] || r.mask[i + W];
        if (!on) continue;
        const k = (y * w + x) * 4; im.data[k] = rgb[0]; im.data[k + 1] = rgb[1]; im.data[k + 2] = rgb[2]; im.data[k + 3] = 255;
      }
      og.putImageData(im, 0, 0);
      const url = out.toDataURL('image/png');
      store.commitDoc((d) => {
        d.assets ||= {};
        const id = 'as_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        d.assets[id] = url;
        const o = makeObject('region', { x: x0 / S, y: y0 / S, w: w / S, h: hh / S, data: { assetId: id }, style: { color: st.fill, width: 0 } });
        if (old) d.pages[idx].objects = d.pages[idx].objects.filter((x) => x.id !== old.id);
        d.pages[idx].objects.unshift(o); // nằm dưới nét bút, chữ
      }, { label: 'Tô vùng kín' });
      ui.toast('Đã tô vùng kín', 'success');
      return true;
    }
    ctx.tools.register({
      id: 'fill', icon: '🪣', label: 'Tô màu', feature: 'fill', cursor: 'copy',
      onUp(p) {
        const o = topmost(p, ['shape', 'text', 'table']);
        if (o) { store.updateObjects([o.id], (x) => { x.style.fill = st.fill; }, { label: 'Tô màu' }); return; }
        if (st.fill === 'none') { const rg = topmost(p, ['region']); if (rg) store.removeObjects([rg.id], { label: 'Bỏ tô' }); return; }
        if (!fillRegion(p)) ui.toast('Bấm vào khung chữ, bảng hoặc vùng kín để tô màu', 'warn');
      },
      renderOptions(el) {
        el.append(...FILLS.map((c) => h('button', { class: 'dot big' + (st.fill === c ? ' sel' : ''), type: 'button', style: `--c:${c}`, onclick: () => { st.fill = c; ctx.tools.refreshOptions(); } })),
          h('button', { class: 'btn small' + (st.fill === 'none' ? ' on' : ''), type: 'button', text: t('Bỏ tô'), onclick: () => { st.fill = 'none'; ctx.tools.refreshOptions(); } }), sep(),
          h('span', { class: 'opt-hint', text: t('Bấm vào khung chữ, bảng hoặc vùng kín để tô màu') }));
      },
    });
    ctx.commands.register('fillAt', (p) => fillRegion(p), { feature: 'fill' });
  },

  selfTest() {
    const segs = sampleFunction((x) => 1 / x, -2, 2, -5, 5, 200);
    return [
      { name: 'Không còn công cụ Hình, Đồ thị (dùng ToánPad)', pass: !__exp.default.features.some((f) => f.id === 'shape' || f.id === 'graph') },
      { name: '11 hình có sẵn có đỉnh hợp lệ', pass: SHAPE_KINDS.every((k) => ['ellipse', 'roundrect'].includes(k.value) || shapeVertices(k.value, 10, 10)?.length >= 3) },
      { name: 'Bước chia trục đẹp', pass: niceStep(10) === 1 && niceStep(100) === 10 },
      { name: 'Ngắt đồ thị tại tiệm cận 1/x', pass: segs.length === 2 },
      { name: 'Tách nhiều hàm', pass: splitFunctions('y = x^2; f(x)=2x+1').join('|') === 'x^2|2x+1' },
    ];
  },
};
});
