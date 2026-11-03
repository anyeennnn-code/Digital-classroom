NM.def('modules/pen/index', function (__req, __exp) {
/**
 * MODULE: Viết & vẽ tay (Phần C — mục 10, 11, 13, 14, 15, 17, 18)
 * Bút (5 màu, 3 cỡ, giữ Shift để kẻ thẳng), bút dạ quang, nét đứt, bút laser, tẩy.
 */
const { objectFromPoints } = __req('core/objects');
const { distToPolyline, simplifyPoints } = __req('core/geometry');

const PEN_COLORS = ['#1d2b53', '#d62828', '#1f6feb', '#2a9d3f', '#7b2cbf'];
const PEN_SIZES = [2, 4, 8];
const HL_COLORS = ['#ffe066', '#8ce99a', '#66d9e8'];

const EN = {
  'Viết & vẽ tay': 'Handwriting', 'Bút': 'Pen', 'Bút dạ quang': 'Highlighter', 'Nét đứt': 'Dashed pen',
  'Bút laser': 'Laser pointer', 'Tẩy': 'Eraser', 'Màu': 'Color', 'Cỡ nét': 'Width', 'Màu khác': 'Custom color',
  'Giữ Shift để kẻ thẳng': 'Hold Shift for a straight line', 'Tẩy nét bút': 'Erase ink', 'Tẩy mọi đối tượng': 'Erase anything',
  'Cỡ tẩy': 'Eraser size', 'Xóa cả trang': 'Clear page', 'Xóa toàn bộ nội dung trang này?': 'Clear everything on this page?',
  'Kiểu nét': 'Dash style', 'Gạch': 'Dash', 'Chấm': 'Dot', 'Gạch chấm': 'Dash-dot',
  'Bút laser: chỉ trỏ, nét tự mờ và không lưu vào sổ': 'Laser: pointing only, fades out and is not saved',
};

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

function drawPoints(g, p, s, pr = null) {
  if (!p || p.length < 2) return;
  if (pr && pr.length * 2 === p.length && p.length >= 4 && !s.dash) return drawPressure(g, p, pr, s);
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
    { id: 'pen', name: 'Bút viết', description: '5 chấm màu + màu tự chọn, 3 cỡ nét, nét làm mượt, nét đậm/nhạt theo lực bút cảm ứng, giữ Shift để kẻ thẳng (phím P).' },
    { id: 'highlighter', name: 'Bút dạ quang', description: '3 màu vàng, xanh lá, xanh ngọc; nét trong suốt không che chữ (phím K).' },
    { id: 'dashed', name: 'Nét đứt', description: 'Vẽ nét đứt: gạch, chấm, gạch chấm (phím D).' },
    { id: 'laser', name: 'Bút laser', description: 'Trỏ khi giảng bài, nét tự mờ dần, không lưu vào sổ (phím L).' },
    { id: 'eraser', name: 'Tẩy', description: 'Tẩy nét bút hoặc mọi đối tượng, 3 cỡ tẩy, xóa cả trang (phím E).' },
  ],

  init(ctx) {
    const { ui, t, store } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const st = Object.assign(ctx.state, {
      color: PEN_COLORS[0], size: PEN_SIZES[1],
      hl: HL_COLORS[0], hlSize: 22,
      dashColor: PEN_COLORS[0], dashSize: 3, dashKind: 'dash',
      eraserMode: 'ink', eraserSize: 16,
    });

    ctx.renderers.registerType('stroke', {
      draw: (g, o) => drawPoints(g, o.data.points, o.style, o.data.pressure),
      hitTest: (o, lp, r) => distToPolyline(o.data.points, lp.x, lp.y) <= r + o.style.width / 2,
    });

    // --- tiện ích dựng thanh tuỳ chọn ---
    const colorRow = (colors, cur, set, big = false) => colors.map((c) => h('button', {
      class: 'dot' + (big ? ' big' : '') + (c === cur ? ' sel' : ''), type: 'button', style: `--c:${c}`, title: c,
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
      const usePressure = (e) => kind === 'pen' && e.pointerType === 'pen' && ctx.settings.get('penPressure') !== false;
      return {
        onDown(p, e) { pts = [p.x, p.y]; straight = !!e.shiftKey; pr = usePressure(e) ? [e.pressure || 0.5] : null; },
        onMove(p, e) {
          if (!pts) return;
          if (e.shiftKey || straight) { straight = true; pr = null; pts = [pts[0], pts[1], p.x, p.y]; return; }
          const n = pts.length;
          if (Math.hypot(p.x - pts[n - 2], p.y - pts[n - 1]) < 0.7) return;
          pts.push(p.x, p.y);
          if (pr) pr.push(e.pressure || pr[pr.length - 1]);
        },
        onUp() {
          if (!pts) return;
          let p = pts;
          const pressure = pr;
          pts = null; pr = null;
          if (p.length === 2) { p = [p[0], p[1], p[0] + 0.5, p[1] + 0.5]; pressure?.push(pressure[0]); }
          const points = straight || pressure ? p : simplifyPoints(p, 0.6);
          const obj = objectFromPoints('stroke', points, styleFn(), pressure ? { kind, pressure } : { kind });
          store.addObjects([obj], { label: kind });
        },
        onCancel() { pts = null; pr = null; },
        drawOverlay(g) { if (pts) drawPoints(g, pts, styleFn(), pr); },
      };
    }

    // ===== F1. Bút =====
    const penStyle = () => ({ color: st.color, width: st.size });
    ctx.tools.register({
      id: 'pen', icon: '✒️', label: 'Bút', feature: 'pen', shortcut: 'P', cursor: 'crosshair',
      ...freehand('pen', penStyle, 'pen'),
      renderOptions(el) {
        el.append(h('span', { class: 'opt-label', text: t('Màu') }), ...colorRow(PEN_COLORS, st.color, (c) => { st.color = c; }),
          customColor(st.color, (c) => { st.color = c; }), sep(),
          h('span', { class: 'opt-label', text: t('Cỡ nét') }), ...sizeRow(PEN_SIZES, st.size, (s) => { st.size = s; }), sep(),
          h('span', { class: 'opt-hint', text: t('Giữ Shift để kẻ thẳng') }));
      },
    });
    ctx.keys.register('p', () => ctx.tools.activate('pen'), { feature: 'pen', description: 'Bút' });

    // ===== F2. Bút dạ quang =====
    const hlStyle = () => ({ color: st.hl, width: st.hlSize, opacity: 0.45, composite: 'multiply' });
    ctx.tools.register({
      id: 'highlighter', icon: '🖍️', label: 'Bút dạ quang', feature: 'highlighter', shortcut: 'K',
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
      id: 'dashed', icon: '┄', label: 'Nét đứt', feature: 'dashed', shortcut: 'D',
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

    // ===== F4. Bút laser =====
    const trail = [];
    let animating = false;
    const LIFE = 900;
    function animate() {
      const now = performance.now();
      while (trail.length && now - trail[0].t > LIFE) trail.shift();
      ctx.canvas.invalidate();
      if (trail.length) requestAnimationFrame(animate); else animating = false;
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
        const now = performance.now();
        g.lineCap = 'round';
        for (let i = 1; i < trail.length; i++) {
          if (trail[i].brk) continue;
          const a = 1 - (now - trail[i].t) / LIFE;
          if (a <= 0) continue;
          g.strokeStyle = `rgba(255,40,40,${a.toFixed(3)})`;
          g.lineWidth = 6 / env.view.zoom;
          g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke();
        }
        if (last) {
          g.fillStyle = 'rgba(255,30,30,0.9)';
          g.shadowColor = 'rgba(255,0,0,0.8)'; g.shadowBlur = 12;
          g.beginPath(); g.arc(last.x, last.y, 6 / env.view.zoom, 0, Math.PI * 2); g.fill();
        }
      },
      renderOptions(el) { el.append(h('span', { class: 'opt-hint', text: t('Bút laser: chỉ trỏ, nét tự mờ và không lưu vào sổ') })); },
    });
    ctx.keys.register('l', () => ctx.tools.activate('laser'), { feature: 'laser', description: 'Bút laser' });

    // ===== F5. Tẩy =====
    let pending = null;
    let cursor = null;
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
      onDown(p) { pending = new Set(); cursor = p; collect(p); },
      onMove(p) { cursor = p; if (pending) collect(p); },
      onHover(p) { cursor = p; ctx.canvas.invalidate(); },
      onUp() { if (pending?.size) store.removeObjects([...pending], { label: 'Tẩy' }); pending = null; },
      onCancel() { pending = null; },
      onDeactivate() { cursor = null; },
      drawOverlay(g, env) {
        if (pending) {
          g.save(); g.fillStyle = 'rgba(214,40,40,0.18)';
          for (const o of env.page.objects) if (pending.has(o.id)) g.fillRect(o.x, o.y, o.w, o.h);
          g.restore();
        }
        if (cursor) {
          g.strokeStyle = '#555'; g.lineWidth = 1 / env.view.zoom; g.setLineDash([3 / env.view.zoom, 3 / env.view.zoom]);
          g.beginPath(); g.arc(cursor.x, cursor.y, st.eraserSize / 2, 0, Math.PI * 2); g.stroke();
        }
      },
      renderOptions(el) {
        el.append(
          ...[['ink', 'Tẩy nét bút'], ['all', 'Tẩy mọi đối tượng']].map(([k, l]) => h('button', {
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
      { name: '3 màu dạ quang', pass: HL_COLORS.length === 3 },
    ];
  },
};
Object.assign(__exp, { PEN_COLORS, PEN_SIZES, HL_COLORS });
});
