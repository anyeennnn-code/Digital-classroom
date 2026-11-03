NM.def('modules/shapes/index', function (__req, __exp) {
/**
 * MODULE: Chữ, hình, đồ thị (Phần D — mục 19, 20, 21, 23, 26)
 * Khung chữ, đường kẻ & mũi tên, hình có sẵn, đồ thị hàm số, tô màu hình.
 */
const { makeObject } = __req('core/objects');
const { distToSegment, normalizeRect, snapAngle } = __req('core/geometry');
// Biểu thức hàm số tính bằng lõi tính toán của ToánPad (module tinhtoan, window.TPCore), dùng chung với Máy tính và ToánPad.
function compile(src) {
  const T = window.TPCore;
  const f = T.compileF(T.parse(String(src)), ['x']);
  return { fn: ({ x }) => { const deg = T.getDeg(); if (deg) T.setDeg(false); try { return f([x]); } finally { if (deg) T.setDeg(true); } } };
}
const { SHAPE_KINDS, shapeVertices, niceStep, sampleFunction, GRAPH_COLORS, splitFunctions } = __req('modules/shapes/logic');

const COLORS = ['#1d2b53', '#d62828', '#1f6feb', '#2a9d3f', '#7b2cbf'];
const FILLS = ['#ffd6d6', '#fff3bf', '#d3f9d8', '#d0ebff', '#e5dbff', '#dee2e6'];
const FONT_SIZES = [20, 28, 36, 48];

const EN = {
  'Chữ, hình, đồ thị': 'Text, shapes, graphs', 'Chữ': 'Text', 'Gõ chữ': 'Text box', 'Nội dung': 'Content',
  'Thêm chữ': 'Add text', 'Sửa chữ': 'Edit text', 'Cỡ chữ': 'Font size', 'Khung': 'Frame', 'Không khung': 'No frame',
  'Đậm': 'Bold', 'Bấm vào trang để gõ chữ; bấm vào chữ có sẵn để sửa': 'Click the page to type; click existing text to edit',
  'Đường kẻ & mũi tên': 'Lines & arrows', 'Đoạn thẳng': 'Line', 'Mũi tên': 'Arrow', 'Mũi tên 2 đầu': 'Double arrow',
  'Nét đứt': 'Dashed', 'Hình có sẵn': 'Shapes', 'Đồ thị hàm số': 'Function graph', 'Tô màu': 'Fill',
  'Hàm số (cách nhau bởi ;)': 'Functions (separate with ;)', 'Thêm đồ thị': 'Add graph', 'Sửa đồ thị': 'Edit graph',
  'Bấm vào một hình kín để tô màu': 'Click a closed shape to fill it', 'Bỏ tô': 'No fill', 'Giữ Shift để bắt góc 15°': 'Hold Shift to snap to 15°',
  'Giữ Shift để vẽ hình đều': 'Hold Shift for equal sides', 'Bấm vào trang để đặt đồ thị; bấm đồ thị có sẵn để sửa': 'Click to place a graph; click an existing graph to edit',
  'Lưới': 'Grid', 'Hàm số không hợp lệ: {msg}': 'Invalid function: {msg}',
};

// ---------- vẽ ----------
const fontOf = (d) => `${d.bold ? 'bold ' : ''}${d.fontSize || 28}px "Segoe UI", Roboto, Arial, sans-serif`;
let measureCtx = null;
function measureText(data) {
  measureCtx ||= document.createElement('canvas').getContext('2d');
  measureCtx.font = fontOf(data);
  const lines = String(data.text || ' ').split('\n');
  const w = Math.max(16, ...lines.map((l) => measureCtx.measureText(l).width));
  const pad = data.frame ? 12 : 4;
  return { w: w + pad * 2, h: lines.length * (data.fontSize || 28) * 1.3 + pad * 2 - 4, pad };
}

function drawText(g, o) {
  const d = o.data;
  const pad = d.frame ? 12 : 4;
  if (o.style.fill && o.style.fill !== 'none') { g.fillStyle = o.style.fill; g.fillRect(0, 0, o.w0, o.h0); }
  if (d.frame) { g.strokeStyle = o.style.color; g.lineWidth = 2; g.strokeRect(1, 1, o.w0 - 2, o.h0 - 2); }
  g.fillStyle = o.style.color;
  g.font = fontOf(d);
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

function drawLine(g, o) {
  const { x1, y1, x2, y2, arrowStart, arrowEnd } = o.data;
  const s = o.style;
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
  name: 'Chữ, hình, đồ thị',
  version: '1.0.0',
  description: 'Khung chữ, đường kẻ & mũi tên, hình có sẵn, đồ thị hàm số, tô màu.',
  features: [
    { id: 'text', name: 'Gõ chữ & khung chữ', description: 'Gõ chữ nhiều dòng, 4 cỡ chữ, chữ đậm, khung quanh chữ; bấm chữ có sẵn để sửa (phím T).' },
    { id: 'line', name: 'Đường kẻ & mũi tên', description: 'Đoạn thẳng, mũi tên 1 đầu / 2 đầu, nét đứt; giữ Shift bắt góc 15°.' },
    { id: 'shape', name: 'Hình có sẵn', description: '11 hình: chữ nhật, tròn, tam giác, thoi, bình hành, thang, đa giác đều, sao (phím S).' },
    { id: 'graph', name: 'Đồ thị hàm số', description: 'Vẽ đồ thị một hoặc nhiều hàm y = f(x), chỉnh khung nhìn, lưới (phím G).' },
    { id: 'fill', name: 'Tô màu hình', description: 'Bấm vào hình kín hoặc khung chữ để tô màu nền.' },
  ],

  init(ctx) {
    const { ui, t, store } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const st = Object.assign(ctx.state, {
      color: COLORS[0], fontSize: 28, bold: false, frame: false,
      lineKind: 'arrow', lineColor: COLORS[0], lineDash: false, lineWidth: 3,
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
      const m = measureText(data);
      return makeObject('text', { x, y, w: m.w, h: m.h, data, style: { color: opts.color ?? st.color, width: 2 } });
    }
    async function editText(existing, p) {
      const v = await ui.dialog({
        title: existing ? 'Sửa chữ' : 'Thêm chữ',
        fields: [{ name: 'text', label: 'Nội dung', type: 'textarea', value: existing?.data.text ?? '', rows: 4 }],
      });
      if (!v) return;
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
      id: 'text', icon: '𝐓', label: 'Gõ chữ', feature: 'text', shortcut: 'T', cursor: 'text',
      onUp(p) { editText(topmost(p, ['text']), p); },
      renderOptions(el) {
        el.append(...colorRow(st.color, (c) => { st.color = c; }), sep(), label('Cỡ chữ'),
          ...FONT_SIZES.map((s) => toggleBtn(String(s), st.fontSize === s, () => { st.fontSize = s; })), sep(),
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
      store.addObjects([o], { label: 'Chèn chữ' });
    }, { feature: 'text' });

    // ===== F2. Đường kẻ & mũi tên =====
    ctx.renderers.registerType('line', {
      draw: drawLine,
      hitTest: (o, lp, r) => distToSegment(lp.x, lp.y, o.data.x1, o.data.y1, o.data.x2, o.data.y2) <= r + o.style.width,
    });
    const lineData = () => ({ arrowStart: st.lineKind === 'double', arrowEnd: st.lineKind !== 'line' });
    const lineStyle = () => ({ color: st.lineColor, width: st.lineWidth, dash: st.lineDash ? [12, 8] : null });
    function lineObject(a, b) {
      const pad = 16;
      const x = Math.min(a.x, b.x) - pad, y = Math.min(a.y, b.y) - pad;
      return makeObject('line', {
        x, y, w: Math.abs(b.x - a.x) + pad * 2, h: Math.abs(b.y - a.y) + pad * 2, style: lineStyle(),
        data: { ...lineData(), x1: a.x - x, y1: a.y - y, x2: b.x - x, y2: b.y - y },
      });
    }
    let lineDrag = null;
    ctx.tools.register({
      id: 'line', icon: '↗', label: 'Đường kẻ & mũi tên', feature: 'line',
      onDown(p) { lineDrag = { a: p, b: p }; },
      onCancel() { lineDrag = null; },
      onMove(p, e) { if (lineDrag) lineDrag.b = e.shiftKey ? snapAngle(lineDrag.a.x, lineDrag.a.y, p.x, p.y) : p; },
      onUp() {
        if (!lineDrag) return;
        const { a, b } = lineDrag;
        lineDrag = null;
        if (Math.hypot(b.x - a.x, b.y - a.y) < 4) return;
        store.addObjects([lineObject(a, b)], { label: 'Kẻ đường' });
      },
      drawOverlay(g) {
        if (!lineDrag) return;
        const o = lineObject(lineDrag.a, lineDrag.b);
        g.translate(o.x, o.y); drawLine(g, o);
      },
      renderOptions(el) {
        el.append(...[['line', 'Đoạn thẳng', '—'], ['arrow', 'Mũi tên', '→'], ['double', 'Mũi tên 2 đầu', '↔']].map(([k, l, i]) =>
          h('button', { class: 'btn small' + (st.lineKind === k ? ' on' : ''), type: 'button', title: t(l), text: `${i} ${t(l)}`, onclick: () => { st.lineKind = k; ctx.tools.refreshOptions(); } })),
        toggleBtn('Nét đứt', st.lineDash, () => { st.lineDash = !st.lineDash; }), sep(),
        ...colorRow(st.lineColor, (c) => { st.lineColor = c; }), sep(),
        h('span', { class: 'opt-hint', text: t('Giữ Shift để bắt góc 15°') }));
      },
    });

    // ===== F3. Hình có sẵn =====
    ctx.renderers.registerType('shape', { draw: drawShape });
    let shapeDrag = null;
    const shapeRect = (a, b, square) => {
      let r = normalizeRect(a.x, a.y, b.x, b.y);
      if (square) { const s = Math.max(r.w, r.h); r = { x: b.x < a.x ? a.x - s : a.x, y: b.y < a.y ? a.y - s : a.y, w: s, h: s }; }
      return r;
    };
    const shapeObject = (r) => makeObject('shape', { ...r, data: { kind: st.shapeKind }, style: { color: st.shapeColor, width: 3, fill: null } });
    ctx.tools.register({
      id: 'shape', icon: '△', label: 'Hình có sẵn', feature: 'shape', shortcut: 'S',
      onDown(p) { shapeDrag = { a: p, b: p, square: false }; },
      onCancel() { shapeDrag = null; },
      onMove(p, e) { if (shapeDrag) { shapeDrag.b = p; shapeDrag.square = e.shiftKey; } },
      onUp() {
        if (!shapeDrag) return;
        let r = shapeRect(shapeDrag.a, shapeDrag.b, shapeDrag.square);
        if (r.w < 6 && r.h < 6) r = { x: shapeDrag.a.x - 60, y: shapeDrag.a.y - 50, w: 120, h: 100 };
        shapeDrag = null;
        store.addObjects([shapeObject(r)], { label: 'Vẽ hình' });
      },
      drawOverlay(g) {
        if (!shapeDrag) return;
        const o = shapeObject(shapeRect(shapeDrag.a, shapeDrag.b, shapeDrag.square));
        g.translate(o.x, o.y); g.globalAlpha = 0.7; drawShape(g, o);
      },
      renderOptions(el) {
        el.append(...SHAPE_KINDS.map((k) => h('button', {
          class: 'btn small icon' + (st.shapeKind === k.value ? ' on' : ''), type: 'button', title: t(k.label), text: k.icon,
          onclick: () => { st.shapeKind = k.value; ctx.tools.refreshOptions(); },
        })), sep(), ...colorRow(st.shapeColor, (c) => { st.shapeColor = c; }), sep(),
        h('span', { class: 'opt-hint', text: t('Giữ Shift để vẽ hình đều') }));
      },
    });
    ctx.keys.register('s', () => ctx.tools.activate('shape'), { feature: 'shape', description: 'Hình có sẵn' });

    // ===== F4. Đồ thị hàm số =====
    ctx.renderers.registerType('graph', { draw: drawGraph });
    async function graphDialog(existing, p) {
      const d = existing?.data ?? { expr: 'x^2 - 2x - 3', xmin: -5, xmax: 5, ymin: -5, ymax: 5, grid: true };
      const v = await ui.dialog({
        title: existing ? 'Sửa đồ thị' : 'Thêm đồ thị',
        fields: [
          { name: 'expr', label: 'Hàm số (cách nhau bởi ;)', value: d.expr, placeholder: 'x^2 - 2x - 3; 2x + 1', hint: 'Ví dụ: sin(x); sqrt(x); 1/x; |x-1|; e^x' },
          { name: 'xmin', label: 'x nhỏ nhất', type: 'number', value: d.xmin },
          { name: 'xmax', label: 'x lớn nhất', type: 'number', value: d.xmax },
          { name: 'ymin', label: 'y nhỏ nhất', type: 'number', value: d.ymin },
          { name: 'ymax', label: 'y lớn nhất', type: 'number', value: d.ymax },
          { name: 'grid', label: 'Lưới', type: 'checkbox', value: d.grid },
        ],
      });
      if (!v) return;
      const fns = splitFunctions(v.expr);
      try { for (const f of fns) compile(f); if (!fns.length) throw new Error('chưa nhập hàm'); } catch (err) {
        ui.toast(t('Hàm số không hợp lệ: {msg}', { msg: err.message }), 'error', 4000); return;
      }
      const num = (a, b) => (Number.isFinite(a) ? a : b);
      const data = { expr: fns.join('; '), xmin: num(v.xmin, -5), xmax: num(v.xmax, 5), ymin: num(v.ymin, -5), ymax: num(v.ymax, 5), grid: v.grid };
      if (data.xmax <= data.xmin || data.ymax <= data.ymin) { ui.toast('Khoảng giá trị không hợp lệ', 'error'); return; }
      if (existing) store.updateObjects([existing.id], (o) => { o.data = data; }, { label: 'Sửa đồ thị' });
      else store.addObjects([makeObject('graph', { x: p.x - 200, y: p.y - 200, w: 400, h: 400, data, style: { color: GRAPH_COLORS[0], width: 2.5 } })], { label: 'Thêm đồ thị' });
    }
    ctx.tools.register({
      id: 'graph', icon: '📈', label: 'Đồ thị hàm số', feature: 'graph', shortcut: 'G',
      onUp(p) { graphDialog(topmost(p, ['graph']), p); },
      renderOptions(el) { el.append(h('span', { class: 'opt-hint', text: t('Bấm vào trang để đặt đồ thị; bấm đồ thị có sẵn để sửa') })); },
    });
    ctx.keys.register('g', () => ctx.tools.activate('graph'), { feature: 'graph', description: 'Đồ thị hàm số' });

    // ===== F5. Tô màu =====
    ctx.tools.register({
      id: 'fill', icon: '🪣', label: 'Tô màu', feature: 'fill', cursor: 'copy',
      onUp(p) {
        const o = topmost(p, ['shape', 'text']);
        if (!o) { ui.toast('Bấm vào một hình kín để tô màu', 'warn'); return; }
        store.updateObjects([o.id], (x) => { x.style.fill = st.fill; }, { label: 'Tô màu' });
      },
      renderOptions(el) {
        el.append(...FILLS.map((c) => h('button', { class: 'dot big' + (st.fill === c ? ' sel' : ''), type: 'button', style: `--c:${c}`, onclick: () => { st.fill = c; ctx.tools.refreshOptions(); } })),
          h('button', { class: 'btn small' + (st.fill === 'none' ? ' on' : ''), type: 'button', text: t('Bỏ tô'), onclick: () => { st.fill = 'none'; ctx.tools.refreshOptions(); } }), sep(),
          h('span', { class: 'opt-hint', text: t('Bấm vào một hình kín để tô màu') }));
      },
    });
  },

  selfTest() {
    let parsed = false;
    try { compile('x^2-2x-3'); parsed = true; } catch { /* */ }
    const segs = sampleFunction((x) => 1 / x, -2, 2, -5, 5, 200);
    return [
      { name: '11 hình có sẵn có đỉnh hợp lệ', pass: SHAPE_KINDS.every((k) => ['ellipse', 'roundrect'].includes(k.value) || shapeVertices(k.value, 10, 10)?.length >= 3) },
      { name: 'Bước chia trục đẹp', pass: niceStep(10) === 1 && niceStep(100) === 10 },
      { name: 'Biên dịch hàm số', pass: parsed },
      { name: 'Ngắt đồ thị tại tiệm cận 1/x', pass: segs.length === 2 },
      { name: 'Tách nhiều hàm', pass: splitFunctions('y = x^2; f(x)=2x+1').join('|') === 'x^2|2x+1' },
    ];
  },
};
});
