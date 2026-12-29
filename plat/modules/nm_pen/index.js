NM.def('modules/pen/index', function (__req, __exp) {
/**
 * MODULE: Viết & vẽ tay (Phần C — mục 10–18)
 * 5 loại bút (bi, dạ, máy, chì, lông) và 5 cây bút nhớ riêng loại, màu, độ dày; chế độ viết tay / tự kẻ thẳng / tự thành hình;
 * giữ yên bút nửa giây để kẻ thẳng; bút dạ quang; nét đứt; bút nháp; bút laser (giữ nét hoặc mờ dần); tẩy cả nét, tẩy từng đoạn.
 */
const { objectFromPoints } = __req('core/objects');
const { distToPolyline, simplifyPoints } = __req('core/geometry');
const { PEN_TYPES, DEFAULT_SLOTS, isNearlyStraight, recognizeShape, eraseFromPolyline, absPoints, speedPressure, pathLength } = __req('modules/pen/logic');

const PEN_COLORS = ['#1d2b53', '#d62828', '#1f6feb', '#2a9d3f', '#7b2cbf'];
const PEN_SIZES = [2, 4, 8];
const HL_COLORS = ['#ffe066', '#8ce99a', '#66d9e8'];

const EN = {
  'bi': 'ball', 'dạ': 'felt', 'máy': 'ink', 'chì': 'pencil', 'lông': 'brush',
  'Viết & vẽ tay': 'Handwriting', 'Bút': 'Pen', 'Bút dạ quang': 'Highlighter', 'Nét đứt': 'Dashed pen',
  'Bút laser': 'Laser pointer', 'Tẩy': 'Eraser', 'Màu': 'Color', 'Cỡ nét': 'Width', 'Màu khác': 'Custom color',
  'Giữ Shift để kẻ thẳng': 'Hold Shift for a straight line', 'Tẩy nét bút': 'Erase ink', 'Tẩy mọi đối tượng': 'Erase anything',
  'Cỡ tẩy': 'Eraser size', 'Xóa cả trang': 'Clear page', 'Xóa toàn bộ nội dung trang này?': 'Clear everything on this page?',
  'Kiểu nét': 'Dash style', 'Gạch': 'Dash', 'Chấm': 'Dot', 'Gạch chấm': 'Dash-dot',
  'Bút laser: chỉ trỏ, nét tự mờ và không lưu vào sổ': 'Laser: pointing only, fades out and is not saved',
  'Bút bi': 'Ballpoint', 'Bút dạ': 'Felt-tip', 'Bút máy': 'Fountain pen', 'Bút chì': 'Pencil', 'Bút lông': 'Brush pen', 'Loại bút': 'Pen type',
  'Bút {n}': 'Pen {n}', 'Chế độ viết': 'Writing mode', 'Viết tay': 'Freehand', 'Tự kẻ thẳng': 'Auto straighten', 'Tự thành hình': 'Auto shape',
  'Giữ yên bút nửa giây hoặc giữ Shift để kẻ thẳng': 'Hold the pen still for half a second, or hold Shift, for a straight line',
  'Bấm lại cây bút đang chọn để đổi loại, màu, độ dày; cây bút nhớ mãi': 'Each pen remembers its type, colour and width',
  'Bút nháp': 'Scratch pen', 'Nét nháp mờ, không lưu; đổi công cụ là tự mất': 'Faint scratch strokes, not saved; they disappear when you switch tools',
  'Giữ nét tới khi đổi công cụ': 'Keep until tool change', 'Mờ dần sau khi viết': 'Fade after writing', 'Màu laser': 'Laser colour', 'Theo màu bút': 'Pen colour', 'Độ chói': 'Glow',
  'Laser đỏ': 'Red laser', 'Laser xanh lá': 'Green laser', 'Laser xanh dương': 'Blue laser',
  'Tẩy từng đoạn': 'Erase part', 'Đã tự kẻ thẳng': 'Straightened', 'Đã thành hình: {k}': 'Shape: {k}',
  'đường tròn': 'circle', 'elip': 'ellipse', 'tam giác': 'triangle', 'hình chữ nhật': 'rectangle', 'tứ giác': 'quadrilateral', 'đa giác': 'polygon',
};
const SHAPE_NAMES = { circle: 'đường tròn', ellipse: 'elip', triangle: 'tam giác', rectangle: 'hình chữ nhật', quadrilateral: 'tứ giác', polygon: 'đa giác' };

/** Nét có lực nhấn: vẽ từng đoạn với độ dày thay đổi theo lực bút. */
function drawPressure(g, p, pr, s) {
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = s.color;
  g.globalAlpha = s.opacity ?? 1;
  if (s.composite) g.globalCompositeOperation = s.composite;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const k = i / 2;
    g.lineWidth = s.width * (0.35 + 1.3 * ((pr[k] + (pr[k + 1] ?? pr[k])) / 2));
    g.beginPath(); g.moveTo(p[i], p[i + 1]); g.lineTo(p[i + 2], p[i + 3]); g.stroke();
  }
  g.restore();
}

/** Bút máy: ngòi nghiêng 45°, nét đậm khi đi chéo xuống, mảnh khi đi chéo lên. */
function drawNib(g, p, s, pr) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = s.color; g.globalAlpha = s.opacity ?? 1;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const a = Math.atan2(p[i + 3] - p[i + 1], p[i + 2] - p[i]);
    const k = pr ? 0.5 + ((pr[i / 2] ?? 0.5) + (pr[i / 2 + 1] ?? 0.5)) / 2 : 1;
    g.lineWidth = s.width * k * (0.3 + 1.15 * Math.abs(Math.sin(a - Math.PI / 4)));
    g.beginPath(); g.moveTo(p[i], p[i + 1]); g.lineTo(p[i + 2], p[i + 3]); g.stroke();
  }
  g.restore();
}

function drawPoints(g, p, s, pr = null) {
  if (!p || p.length < 2) return;
  const hasPr = pr && pr.length * 2 === p.length && p.length >= 4;
  if (s.penType === 'fountain' && p.length >= 4 && !s.dash) return drawNib(g, p, s, hasPr ? pr : null);
  if (s.penType === 'pencil' && !s.dash) {
    // bút chì: nét xám nhạt, hai lớp lệch nhau một chút cho có vân giấy
    drawPoints(g, p, { ...s, penType: 'ball', opacity: 0.55 }, null);
    g.save(); g.translate(0.45, 0.35); drawPoints(g, p, { ...s, penType: 'ball', width: s.width * 0.6, opacity: 0.35 }, null); g.restore();
    return;
  }
  if (s.penType === 'felt' && !s.dash) s = { ...s, width: s.width * 1.5, opacity: (s.opacity ?? 1) * 0.92 };
  if (s.penType === 'brush' && hasPr && !s.dash) return drawPressure(g, p, pr, { ...s, width: s.width * 1.9 });
  if (hasPr && !s.dash) return drawPressure(g, p, pr, s);
  g.save();
  g.lineCap = s.dash ? 'butt' : 'round';
  g.lineJoin = 'round';
  g.strokeStyle = s.color;
  g.lineWidth = s.width;
  g.globalAlpha = s.opacity ?? 1;
  if (s.composite) g.globalCompositeOperation = s.composite;
  if (s.dash) g.setLineDash(s.dash);
  g.beginPath();
  g.moveTo(p[0], p[1]);
  if (p.length <= 4) {
    g.lineTo(p[2] ?? p[0] + 0.1, p[3] ?? p[1]);
  } else {
    for (let i = 2; i < p.length - 2; i += 2) {
      g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
    }
    g.lineTo(p[p.length - 2], p[p.length - 1]);
  }
  g.stroke();
  g.restore();
}

__exp.default = {
  id: 'pen',
  name: 'Viết & vẽ tay',
  version: '1.1.0',
  description: 'Bút viết, bút dạ quang, nét đứt, bút laser và tẩy.',
  features: [
    { id: 'pen', name: 'Bút viết', description: '5 loại bút (bi, dạ, máy, chì, lông); 5 cây bút nhớ riêng loại, màu, độ dày; nét đậm/nhạt theo lực bút cảm ứng; chế độ viết tay / tự kẻ thẳng / tự thành hình; giữ yên bút hoặc Shift để kẻ thẳng (phím P).' },
    { id: 'highlighter', name: 'Bút dạ quang', description: '3 màu vàng, xanh lá, xanh ngọc; nét trong suốt không che chữ (phím K).' },
    { id: 'dashed', name: 'Nét đứt', description: 'Vẽ nét đứt: gạch, chấm, gạch chấm (phím D).' },
    { id: 'draft', name: 'Bút nháp', description: 'Nét nháp mờ, không lưu vào sổ, tự mất khi đổi công cụ.' },
    { id: 'laser', name: 'Bút laser', description: 'Trỏ khi giảng bài: giữ nét tới khi đổi công cụ hoặc mờ dần; chọn màu, độ chói; không lưu vào sổ (phím L).' },
    { id: 'eraser', name: 'Tẩy', description: 'Tẩy cả nét, tẩy từng đoạn (chỉ phần bị quét) hoặc mọi đối tượng; 3 cỡ tẩy; xóa cả trang (phím E).' },
  ],

  init(ctx) {
    const { ui, t, store } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const savedSlots = ctx.settings.get('penSlots');
    const st = Object.assign(ctx.state, {
      slots: Array.isArray(savedSlots) && savedSlots.length === 5 ? savedSlots.map((x) => ({ ...x })) : DEFAULT_SLOTS.map((x) => ({ ...x })),
      slot: 0, mode: ctx.settings.get('penMode') || 'hand',
      laserMode: 'fade', laserColor: 'red', laserGlow: 0.6,
      color: PEN_COLORS[0], size: PEN_SIZES[1],
      hl: HL_COLORS[0], hlSize: 22,
      dashColor: PEN_COLORS[0], dashSize: 3, dashKind: 'dash',
      eraserMode: 'ink', eraserSize: 16,
    });

    ctx.renderers.registerType('stroke', {
      ownOpacity: true,
      draw: (g, o) => drawPoints(g, o.data.points, o.style, o.data.pressure),
      hitTest: (o, lp, r) => distToPolyline(o.data.points, lp.x, lp.y) <= r + o.style.width / 2,
    });

    // --- tiện ích dựng thanh tuỳ chọn ---
    const colorRow = (colors, cur, set, big = false) => colors.map((c) => h('button', {
      class: 'dot' + (big ? ' big' : '') + (c === cur ? ' sel' : ''), type: 'button', style: `--c:${c}`, title: ui.colorName(c), 'aria-label': ui.colorName(c),
      onclick: () => { set(c); ctx.tools.refreshOptions(); },
    }));
    const sizeRow = (sizes, cur, set) => sizes.map((s) => h('button', {
      class: 'size-dot' + (s === cur ? ' sel' : ''), type: 'button', title: `${s}px`,
      onclick: () => { set(s); ctx.tools.refreshOptions(); },
    }, h('i', { style: `width:${Math.min(4 + s * 1.4, 22)}px;height:${Math.min(4 + s * 1.4, 22)}px` })));
    const sep = () => h('span', { class: 'opt-sep' });
    const customColor = (cur, set) => h('label', { class: 'color-pick', title: t('Màu khác') },
      h('input', { type: 'color', value: cur, oninput: (e) => { set(e.target.value); } , onchange: () => ctx.tools.refreshOptions() }));

    /** Công cụ vẽ tự do dùng chung cho bút / dạ quang / nét đứt. */
    function freehand(feature, styleFn, kind) {
      let pts = null;
      let pr = null; // lực nhấn từng điểm (chỉ khi dùng bút cảm ứng)
      let straight = false;
      let hold = null; // hẹn giờ "giữ yên bút" (mục 13)
      const usePressure = (e) => kind === 'pen' && e.pointerType === 'pen' && ctx.settings.get('penPressure') !== false;
      const armHold = () => {
        clearTimeout(hold);
        if (kind === 'highlighter') return;
        hold = setTimeout(() => {
          if (!pts || straight || pts.length < 6 || pathLength(pts) < 24) return;
          straight = true; pr = null; pts = [pts[0], pts[1], pts[pts.length - 2], pts[pts.length - 1]]; ctx.canvas.invalidate();
        }, 500);
      };
      // nét sát mép thước / ê-ke / thước đo độ… bám theo mép (lệnh mềm của phân hệ Thước – compa; không có thì bỏ qua)
      const snapP = (p) => (kind === 'highlighter' ? p : ctx.commands.execute('ruler.snap', p) || p);
      return {
        onDown(p0, e) { const p = snapP(p0); pts = [p.x, p.y]; straight = !!e.shiftKey; pr = usePressure(e) ? [e.pressure || 0.5] : null; armHold(); },
        onMove(p0, e) {
          if (!pts) return;
          const p = snapP(p0);
          if (e.shiftKey || straight) { straight = true; pr = null; pts = [pts[0], pts[1], p.x, p.y]; return; }
          const n = pts.length;
          if (Math.hypot(p.x - pts[n - 2], p.y - pts[n - 1]) < 0.7) return;
          pts.push(p.x, p.y);
          if (pr) pr.push(e.pressure || pr[pr.length - 1]);
          armHold();
        },
        onUp() {
          clearTimeout(hold);
          if (!pts) return;
          let p = pts;
          let pressure = pr;
          pts = null; pr = null;
          if (p.length === 2) { p = [p[0], p[1], p[0] + 0.5, p[1] + 0.5]; pressure?.push(pressure[0]); }
          let points = straight || pressure ? p : simplifyPoints(p, 0.6);
          const style = styleFn();
          // chế độ viết (mục 12): chỉ áp dụng cho bút viết và nét đứt
          if (!straight && kind !== 'highlighter' && st.mode !== 'hand') {
            const shape = st.mode === 'shape' ? recognizeShape(p) : null;
            if (shape) { points = shape.points; pressure = null; ui.toast(t('Đã thành hình: {k}', { k: t(SHAPE_NAMES[shape.kind]) })); }
            else if (isNearlyStraight(p)) { points = [p[0], p[1], p[p.length - 2], p[p.length - 1]]; pressure = null; }
          } else if (straight) pressure = null;
          if (!pressure && style.penType === 'brush' && points.length >= 8) pressure = speedPressure(points);
          const obj = objectFromPoints('stroke', points, style, pressure ? { kind, pressure } : { kind });
          store.addObjects([obj], { label: kind });
        },
        onCancel() { clearTimeout(hold); pts = null; pr = null; },
        drawOverlay(g) { if (pts) { const s = styleFn(); drawPoints(g, pts, s, pr || (s.penType === 'brush' && pts.length >= 8 ? speedPressure(pts) : null)); } },
      };
    }

    // ===== F1. Bút =====
    const cur = () => st.slots[st.slot];
    const saveSlots = () => ctx.settings.set('penSlots', st.slots.map((x) => ({ ...x })));
    const penStyle = () => ({ color: cur().color, width: cur().size, penType: cur().type });
    /* hình cây bút (mũi bút tại gốc tọa độ, thân hướng lên) kèm nét viết mẫu */
    const { PEN_ART } = __req('core/pointer'), { MOI } = __req('core/fonts');
    const PEN_LINE = { ball: 1.6, felt: 3.4, fountain: 2.2, pencil: 1.5, brush: 3.8 };
    const penArt = (type) => { const s = document.createElement('span'); s.className = 'pen-art'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<svg viewBox="0 0 48 40" width="48" height="40"><path d="M11 34.500c5-3.500 7 2.500 12 0s7-2 11-.5 6 .5 10-1" fill="none" stroke="var(--c)" stroke-width="${PEN_LINE[type] || 2}" stroke-linecap="round"${type === 'pencil' ? ' stroke-dasharray="1.6 1.1"' : ''}/><g transform="translate(11 34) rotate(42)" stroke-linejoin="round"><path d="M${({felt:5.4,fountain:4.8,pencil:4.4,brush:3.2})[type]||3.8} -11V-36" stroke="#3E5265" stroke-width="1.4"/><path d="M-${({felt:5.4,fountain:4.8,pencil:4.4,brush:3.2})[type]||3.8} -11V-36" stroke="#3E5265" stroke-width="1.4"/>${PEN_ART[type] || PEN_ART.ball}</g></svg>`; return s; };
    const TYPE_MARK = { ball: 'bi', felt: 'dạ', fountain: 'máy', pencil: 'chì', brush: 'lông' };
    ctx.tools.register({
      id: 'pen', icon: '✒️', label: 'Bút', feature: 'pen', shortcut: 'P', cursor: 'crosshair', tip: () => ({ k: cur().type, c: cur().color }),
      ...freehand('pen', penStyle, 'pen'),
      renderOptions(el) {
        const slotBtns = st.slots.map((sl, k) => h('button', {
          class: 'pen-slot' + (k === st.slot ? ' sel' : ''), type: 'button', dataset: { slot: String(k) },
          title: `${t('Bút {n}', { n: k + 1 })}: ${t(PEN_TYPES.find((x) => x.value === sl.type)?.label || '')}`,
          style: `--c:${sl.color}`, onclick: () => { st.slot = k; ctx.tools.refreshOptions(); },
        }, MOI ? penArt(sl.type) : h('i'), h('small', { text: t(TYPE_MARK[sl.type] || '') })));
        const set = (k, v) => { cur()[k] = v; saveSlots(); };
        el.append(...slotBtns, sep(),
          h('span', { class: 'opt-label', text: t('Loại bút') }),
          ...PEN_TYPES.map((pt) => h('button', { class: 'btn small' + (cur().type === pt.value ? ' on' : ''), type: 'button', dataset: { pentype: pt.value }, text: t(pt.label), onclick: () => { set('type', pt.value); ctx.tools.refreshOptions(); } })), sep(),
          h('span', { class: 'opt-label', text: t('Màu') }), ...colorRow(PEN_COLORS, cur().color, (c) => set('color', c)),
          customColor(cur().color, (c) => set('color', c)), sep(),
          h('span', { class: 'opt-label', text: t('Cỡ nét') }), ...sizeRow(PEN_SIZES, cur().size, (s) => set('size', s)), sep(),
          h('span', { class: 'opt-label', text: t('Chế độ viết') }),
          ...[['hand', 'Viết tay'], ['straight', 'Tự kẻ thẳng'], ['shape', 'Tự thành hình']].map(([k, l]) => h('button', {
            class: 'btn small' + (st.mode === k ? ' on' : ''), type: 'button', dataset: { penmode: k }, text: t(l),
            onclick: () => { st.mode = k; ctx.settings.set('penMode', k); ctx.tools.refreshOptions(); },
          })), sep(),
          h('span', { class: 'opt-hint', text: t('Giữ yên bút nửa giây hoặc giữ Shift để kẻ thẳng') }));
      },
    });
    ctx.commands.register('selectPen', (k) => { st.slot = Math.max(0, Math.min(4, k)); ctx.tools.activate('pen'); ctx.tools.refreshOptions(); }, { feature: 'pen' });
    ctx.commands.register('setMode', (k) => { st.mode = k; ctx.settings.set('penMode', k); }, { feature: 'pen' });
    ctx.keys.register('p', () => ctx.tools.activate('pen'), { feature: 'pen', description: 'Bút' });

    // Khôi phục mặc định ở Cài đặt: năm cây bút và chế độ viết cũng về ban đầu
    ctx.bus.on('settings:changed', ({ key }) => { if (key !== '*') return; st.slots = DEFAULT_SLOTS.map((x) => ({ ...x })); st.slot = 0; st.mode = 'hand'; ctx.tools.refreshOptions(); });

    // ===== F2. Bút dạ quang =====
    const hlStyle = () => ({ color: st.hl, width: st.hlSize, opacity: 0.45, composite: 'multiply' });
    ctx.tools.register({
      id: 'highlighter', icon: '🖍️', label: 'Bút dạ quang', feature: 'highlighter', shortcut: 'K', tip: () => ({ c: st.hl }),
      ...freehand('highlighter', hlStyle, 'highlighter'),
      renderOptions(el) {
        el.append(h('span', { class: 'opt-label', text: t('Màu') }), ...colorRow(HL_COLORS, st.hl, (c) => { st.hl = c; }, true), sep(),
          h('span', { class: 'opt-label', text: t('Cỡ nét') }), ...sizeRow([14, 22, 32], st.hlSize, (s) => { st.hlSize = s; }));
      },
    });
    ctx.keys.register('k', () => ctx.tools.activate('highlighter'), { feature: 'highlighter', description: 'Bút dạ quang' });

    // ===== F3. Nét đứt =====
    const DASHES = { dash: [14, 9], dot: [2, 8], dashdot: [14, 7, 2, 7] };
    const dashStyle = () => ({ color: st.dashColor, width: st.dashSize, dash: DASHES[st.dashKind].map((v) => v * Math.max(1, st.dashSize / 3)) });
    ctx.tools.register({
      id: 'dashed', icon: '┄', label: 'Nét đứt', feature: 'dashed', shortcut: 'D', tip: () => ({ c: st.dashColor }),
      ...freehand('dashed', dashStyle, 'dashed'),
      renderOptions(el) {
        el.append(h('span', { class: 'opt-label', text: t('Kiểu nét') }),
          ...[['dash', 'Gạch'], ['dot', 'Chấm'], ['dashdot', 'Gạch chấm']].map(([k, l]) => h('button', {
            class: 'btn small' + (st.dashKind === k ? ' on' : ''), type: 'button', text: t(l),
            onclick: () => { st.dashKind = k; ctx.tools.refreshOptions(); },
          })), sep(),
          ...colorRow(PEN_COLORS, st.dashColor, (c) => { st.dashColor = c; }), sep(),
          ...sizeRow(PEN_SIZES, st.dashSize, (s) => { st.dashSize = s; }));
      },
    });
    ctx.keys.register('d', () => ctx.tools.activate('dashed'), { feature: 'dashed', description: 'Nét đứt' });

    // ===== Bút nháp (mục 16): nét chỉ nằm ở lớp phủ của công cụ, không vào sổ =====
    const drafts = [];
    let draftPts = null;
    const draftStyle = () => ({ color: '#6b7280', width: 3, opacity: 0.45 });
    ctx.tools.register({
      id: 'draft', icon: '✎', label: 'Bút nháp', feature: 'draft', cursor: 'crosshair',
      onDown(p) { draftPts = [p.x, p.y]; },
      onMove(p) { if (draftPts) { draftPts.push(p.x, p.y); ctx.canvas.invalidate(); } },
      onUp() { if (draftPts && draftPts.length >= 4) drafts.push(draftPts); draftPts = null; ctx.canvas.invalidate(); ctx.bus.emit('draft:changed', { n: drafts.length }); },
      onCancel() { draftPts = null; },
      onDeactivate() { drafts.length = 0; draftPts = null; ctx.canvas.invalidate(); ctx.bus.emit('draft:changed', { n: 0 }); },
      drawOverlay(g) { for (const d of drafts) drawPoints(g, d, draftStyle()); if (draftPts) drawPoints(g, draftPts, draftStyle()); },
      renderOptions(el) { el.append(h('span', { class: 'opt-hint', text: t('Nét nháp mờ, không lưu; đổi công cụ là tự mất') })); },
    });
    // Hoàn tác khi đang dùng Bút nháp: bỏ nét nháp cuối trước, hết nét nháp mới tới nét thật
    ctx.commands.register('undoDraft', () => { if (!drafts.length) return false; drafts.pop(); ctx.canvas.invalidate(); ctx.bus.emit('draft:changed', { n: drafts.length }); return true; }, { feature: 'draft' });
    ctx.commands.register('draftCount', () => drafts.length, { feature: 'draft' });

    // ===== F4. Bút laser =====
    const trail = [];
    let animating = false;
    const LIFE = 900;
    const LASER_COLORS = { red: [255, 40, 40], green: [30, 200, 90], blue: [40, 120, 255] };
    const laserRGB = () => {
      if (st.laserColor !== 'pen') return LASER_COLORS[st.laserColor] || LASER_COLORS.red;
      const c = cur().color.replace('#', ''); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
    };
    function animate() {
      const now = performance.now();
      if (st.laserMode === 'fade') while (trail.length && now - trail[0].t > LIFE) trail.shift();
      ctx.canvas.invalidate();
      if (trail.length && st.laserMode === 'fade') requestAnimationFrame(animate); else animating = false;
    }
    let laserDown = false;
    let last = null;
    ctx.tools.register({
      id: 'laser', icon: '🔴', label: 'Bút laser', feature: 'laser', shortcut: 'L', cursor: 'none',
      onDown(p) { laserDown = true; trail.push({ ...p, t: performance.now(), brk: true }); },
      onMove(p) { if (laserDown) trail.push({ ...p, t: performance.now() }); last = p; },
      onHover(p) { last = p; ctx.canvas.invalidate(); },
      onUp() { laserDown = false; if (!animating) { animating = true; requestAnimationFrame(animate); } },
      onDeactivate() { trail.length = 0; last = null; },
      drawOverlay(g, env) {
        const now = performance.now(), [r, gg, b] = laserRGB(), glow = st.laserGlow;
        g.lineCap = 'round';
        g.shadowColor = `rgba(${r},${gg},${b},${(0.4 + 0.6 * glow).toFixed(2)})`; g.shadowBlur = 2 + 18 * glow;
        for (let i = 1; i < trail.length; i++) {
          if (trail[i].brk) continue;
          const a = st.laserMode === 'keep' ? 1 : 1 - (now - trail[i].t) / LIFE;
          if (a <= 0) continue;
          g.strokeStyle = `rgba(${r},${gg},${b},${a.toFixed(3)})`;
          g.lineWidth = (4 + 4 * glow) / env.view.zoom;
          g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke();
        }
        if (last) {
          g.fillStyle = `rgba(${r},${gg},${b},0.9)`;
          g.beginPath(); g.arc(last.x, last.y, 6 / env.view.zoom, 0, Math.PI * 2); g.fill();
        }
      },
      renderOptions(el) {
        el.append(...[['keep', 'Giữ nét tới khi đổi công cụ'], ['fade', 'Mờ dần sau khi viết']].map(([k, l]) => h('button', {
          class: 'btn small' + (st.laserMode === k ? ' on' : ''), type: 'button', text: t(l), onclick: () => { st.laserMode = k; if (k === 'fade' && !animating && trail.length) { animating = true; requestAnimationFrame(animate); } ctx.tools.refreshOptions(); },
        })), sep(), h('span', { class: 'opt-label', text: t('Màu laser') }),
        h('button', { class: 'btn small' + (st.laserColor === 'pen' ? ' on' : ''), type: 'button', text: t('Theo màu bút'), onclick: () => { st.laserColor = 'pen'; ctx.tools.refreshOptions(); } }),
        ...Object.keys(LASER_COLORS).map((k) => h('button', { class: 'dot' + (st.laserColor === k ? ' sel' : ''), type: 'button', title: t({ red: 'Laser đỏ', green: 'Laser xanh lá', blue: 'Laser xanh dương' }[k]), 'aria-label': t({ red: 'Laser đỏ', green: 'Laser xanh lá', blue: 'Laser xanh dương' }[k]), style: `--c:rgb(${LASER_COLORS[k].join(',')})`, onclick: () => { st.laserColor = k; ctx.tools.refreshOptions(); } })), sep(),
        h('label', { class: 'opt-label' }, t('Độ chói'), h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(st.laserGlow), oninput: (e) => { st.laserGlow = Number(e.target.value); ctx.canvas.invalidate(); } })), sep(),
        h('span', { class: 'opt-hint', text: t('Bút laser: chỉ trỏ, nét tự mờ và không lưu vào sổ') }));
      },
    });
    ctx.keys.register('l', () => ctx.tools.activate('laser'), { feature: 'laser', description: 'Bút laser' });

    // ===== F5. Tẩy =====
    let pending = null;
    let cursor = null;
    let epath = null; // đường quét của tẩy từng đoạn
    function erasePart() {
      const r = st.eraserSize / 2, path = epath; epath = null;
      if (!path || !path.length) return;
      const pg = store.currentPage();
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < path.length; i += 2) { x0 = Math.min(x0, path[i]); x1 = Math.max(x1, path[i]); y0 = Math.min(y0, path[i + 1]); y1 = Math.max(y1, path[i + 1]); }
      const changes = [];
      for (const o of pg.objects) {
        if (o.type !== 'stroke' || o.x > x1 + r || o.y > y1 + r || o.x + o.w < x0 - r || o.y + o.h < y0 - r) continue;
        const pr = Array.isArray(o.data.pressure) && o.data.pressure.length * 2 === o.data.points.length ? o.data.pressure : null;
        const runs = eraseFromPolyline(absPoints(o), path, r + (o.style.width || 2) / 2, pr);
        if (runs) changes.push({ id: o.id, add: runs.map((x) => objectFromPoints('stroke', pr ? x.points : x, { ...o.style }, { kind: o.data.kind, ...(pr ? { pressure: x.pressure } : {}) })) });
      }
      if (!changes.length) return;
      store.commitDoc((d) => {
        const page = d.pages[store.currentPageIndex()];
        const gone = new Set(changes.map((c) => c.id));
        page.objects = page.objects.filter((o) => !gone.has(o.id));
        for (const c of changes) page.objects.push(...c.add);
      }, { label: 'Tẩy từng đoạn' });
    }
    function collect(p) {
      const r = st.eraserSize / 2;
      for (const o of store.currentPage().objects) {
        if (pending.has(o.id)) continue;
        if (st.eraserMode === 'ink' && o.type !== 'stroke') continue;
        if (ctx.renderers.hitTest(o, p, r)) pending.add(o.id);
      }
    }
    ctx.tools.register({
      id: 'eraser', icon: '🧽', label: 'Tẩy', feature: 'eraser', shortcut: 'E', cursor: 'cell',
      onDown(p) { cursor = p; if (st.eraserMode === 'part') { epath = [p.x, p.y]; return; } pending = new Set(); collect(p); },
      onMove(p) { cursor = p; if (epath) { epath.push(p.x, p.y); ctx.canvas.invalidate(); return; } if (pending) collect(p); },
      onHover(p) { cursor = p; ctx.canvas.invalidate(); },
      onUp() { if (epath) { erasePart(); return; } if (pending?.size) store.removeObjects([...pending], { label: 'Tẩy' }); pending = null; },
      onCancel() { pending = null; epath = null; },
      onDeactivate() { cursor = null; },
      drawOverlay(g, env) {
        if (pending) {
          g.save(); g.fillStyle = 'rgba(214,40,40,0.18)';
          for (const o of env.page.objects) if (pending.has(o.id)) g.fillRect(o.x, o.y, o.w, o.h);
          g.restore();
        }
        if (epath && epath.length >= 4) {
          g.save(); g.strokeStyle = 'rgba(214,40,40,0.25)'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = st.eraserSize;
          g.beginPath(); g.moveTo(epath[0], epath[1]); for (let i = 2; i < epath.length; i += 2) g.lineTo(epath[i], epath[i + 1]); g.stroke(); g.restore();
        }
        if (cursor) {
          g.strokeStyle = '#555'; g.lineWidth = 1 / env.view.zoom; g.setLineDash([3 / env.view.zoom, 3 / env.view.zoom]);
          g.beginPath(); g.arc(cursor.x, cursor.y, st.eraserSize / 2, 0, Math.PI * 2); g.stroke();
        }
      },
      renderOptions(el) {
        el.append(
          ...[['ink', 'Tẩy nét bút'], ['part', 'Tẩy từng đoạn'], ['all', 'Tẩy mọi đối tượng']].map(([k, l]) => h('button', {
            class: 'btn small' + (st.eraserMode === k ? ' on' : ''), type: 'button', text: t(l),
            onclick: () => { st.eraserMode = k; ctx.tools.refreshOptions(); },
          })), sep(),
          h('span', { class: 'opt-label', text: t('Cỡ tẩy') }), ...sizeRow([8, 16, 40], st.eraserSize, (s) => { st.eraserSize = s; }), sep(),
          h('button', { class: 'btn small danger', type: 'button', text: '🗑 ' + t('Xóa cả trang'), onclick: ctx.guard(async () => {
            if (!store.currentPage().objects.length) return;
            if (await ui.confirm('Xóa toàn bộ nội dung trang này?')) store.commitDoc((d) => { d.pages[store.currentPageIndex()].objects = []; }, { label: 'Xóa trang' });
          }, 'xóa trang', 'eraser') }));
      },
    });
    ctx.keys.register('e', () => ctx.tools.activate('eraser'), { feature: 'eraser', description: 'Tẩy' });
  },

  selfTest() {
    const o = objectFromPoints('stroke', [10, 10, 50, 10, 90, 10], { width: 4 }, { kind: 'pen' });
    const lp = { x: 50 - o.x, y: 12 - o.y };
    return [
      { name: 'Tạo nét từ dãy điểm', pass: o.type === 'stroke' && o.data.points.length === 6 },
      { name: 'Nhận diện điểm chạm nét (tẩy)', pass: distToPolyline(o.data.points, lp.x, lp.y) <= 4 },
      { name: 'Làm gọn nét giữ điểm đầu/cuối', pass: simplifyPoints([0, 0, 0.1, 0, 0.2, 0, 5, 5], 1).length === 4 },
      { name: '5 màu bút + 3 cỡ nét', pass: PEN_COLORS.length === 5 && PEN_SIZES.length === 3 },
      { name: '5 loại bút, 5 cây bút mặc định', pass: PEN_TYPES.length === 5 && DEFAULT_SLOTS.length === 5 },
      { name: 'Nhận ra nét thẳng', pass: isNearlyStraight([0, 0, 50, 2, 100, 1, 150, 0]) },
      { name: 'Tẩy từng đoạn cắt nét làm hai', pass: (eraseFromPolyline([0, 0, 200, 0], [100, 0], 10) || []).length === 2 },
      { name: '3 màu dạ quang', pass: HL_COLORS.length === 3 },
    ];
  },
};
Object.assign(__exp, { PEN_COLORS, PEN_SIZES, HL_COLORS });
});
