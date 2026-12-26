NM.def('modules/mindmap/index', function (__req, __exp) {
/**
 * MODULE: Sơ đồ tư duy
 * Bấm vào trang để tạo sơ đồ (nút gốc ở giữa). Bấm một nút để chọn; Tab thêm nhánh con, Enter thêm nhánh cùng cấp,
 * F2 hoặc bấm đúp để sửa chữ, Delete xoá nhánh, kéo nút để dời cả nhánh. 5 hình khung: chữ nhật, bo góc, elip, lục giác, đám mây.
 * Định dạng từng nút (hoặc cả nhánh): hình khung, màu nền, màu viền, màu chữ, cỡ chữ, đậm, nghiêng, viền nét đứt, độ dày viền, màu nhánh;
 * cả sơ đồ: nhánh cong / thẳng, độ dày nhánh, tự sắp xếp.
 * Cả sơ đồ là MỘT đối tượng 'mindmap' nên công cụ Chọn của phân hệ Chỉnh sửa dời, phóng to, xoá, sao chép được như mọi đối tượng.
 */
const { makeObject } = __req('core/objects');
const L = __req('modules/mindmap/logic');
const { SHAPES, BRANCH, fontOf } = L;

const EN = {
  'Thêm tùy chọn': 'More options', 'Màu nhánh': 'Branch colour', 'Độ dày': 'Width', 'Cỡ chữ': 'Font size', 'Định dạng áp cho cả nhánh con': 'Apply formatting to the whole branch',
  'Sơ đồ tư duy': 'Mind map', 'Chữ nhật': 'Rectangle', 'Chữ nhật bo góc': 'Rounded rectangle', 'Elip': 'Ellipse', 'Lục giác': 'Hexagon', 'Đám mây': 'Cloud',
  'Chủ đề chính': 'Main topic', 'Ý mới': 'New idea', 'Hình khung': 'Shape', 'Nền': 'Fill', 'Viền': 'Border', 'Chữ': 'Text', 'Nhánh': 'Branch',
  'Đậm': 'Bold', 'Nghiêng': 'Italic', 'Nét đứt': 'Dashed', 'Không nền': 'No fill', 'Cả nhánh con': 'Whole branch',
  '+ Nhánh con': '+ Child', '+ Cùng cấp': '+ Sibling', 'Sửa chữ': 'Edit text', 'Xóa nhánh': 'Delete branch', 'Tự sắp xếp': 'Auto layout',
  'Nhánh cong': 'Curved branches', 'Độ dày nhánh': 'Branch width', 'Cỡ': 'Size',
  'Sửa nội dung nhánh': 'Edit branch text', 'Nội dung': 'Text', 'Tạo sơ đồ tư duy': 'New mind map',
  'Bấm vào trang để tạo sơ đồ tư duy; bấm một nhánh để chọn và định dạng': 'Click the page to start a mind map; click a branch to select and format it',
  'Tab: nhánh con · Enter: cùng cấp · F2: sửa chữ · Delete: xóa · kéo để dời': 'Tab: child · Enter: sibling · F2: edit · Delete: remove · drag to move',
  'Thêm nhánh': 'Add branch', 'Dời nhánh': 'Move branch', 'Định dạng nhánh': 'Format branch', 'Xóa sơ đồ tư duy': 'Delete mind map',
  'Vẽ sơ đồ tư duy: nút gốc, nhánh con, nhánh cùng cấp; kéo để dời cả nhánh (phím M).': 'Draw mind maps: central topic, child and sibling branches; drag to move a whole branch (key M).',
  'Năm hình khung: chữ nhật, chữ nhật bo góc, elip, lục giác, đám mây.': 'Five node shapes: rectangle, rounded rectangle, ellipse, hexagon, cloud.',
  'Nhánh con': 'Child', 'Cùng cấp': 'Sibling', 'Chữ viết tay': 'Handwriting',
  'Màu nền, màu viền, màu chữ, cỡ chữ, đậm, nghiêng, nét đứt, độ dày viền, màu nhánh; áp dụng cho một nút hoặc cả nhánh con.': 'Fill, border and text colour, font size, bold, italic, dashed border, border width, branch colour; for one node or a whole branch.',
  'Nhánh cong hoặc thẳng, độ dày nhánh, tự sắp xếp hai bên nút gốc.': 'Curved or straight branches, branch width, automatic two-sided layout.',
  'Hình khung': 'Shape', 'Định dạng': 'Formatting', 'Bố cục, nhánh nối': 'Layout and branches',
};
const { MOI } = __req('core/fonts');
const FILLS = ['#ffffff', '#dbeafe', '#fee2e2', '#dcfce7', '#f3e8ff', '#ffedd5', '#fef9c3', MOI ? '#0B5CA8' : '#1e3a8a'];
const INKS = ['#1d2b53', '#ffffff', ...BRANCH.slice(0, 6)];
const SIZES = [14, 16, 19, 24, 30];

let mctx = null;
const measure = (text, font) => { mctx ||= document.createElement('canvas').getContext('2d'); mctx.font = font; return mctx.measureText(text).width; };

/** Biểu tượng nhỏ cho nút chọn hình khung. */
const ICN = { child: 'M4 9h7v6H4zM11 12h4M15 12V7h5M15 12v5h5M17.500 4.500v5M15 7h5', sib: 'M3 9.500h6v5H3zM9 12h3M12 6v12M12 6h3M12 18h3M15 4h6v4h-6zM18 15.500v5M15.500 18h5', edit: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3', del: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', more: 'M5 12h.01M12 12h.01M19 12h.01', bold: 'M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z', ital: 'M10 4h8M6 20h8M14 4l-4 16', fill: 'M5 11l7-7 7 7-7 7zM5 11h14', stroke: 'M4 4h16v16H4z', color: 'M6 17L12 4l6 13M8.500 12h7', all: 'M4 10h5v4H4zM15 4h5v4h-5zM15 16h5v4h-5zM9 12h3M12 6v12M12 6h3M12 18h3', curve: 'M4 18C12 18 11 6 20 6', auto: 'M4 6h16M4 12h10M4 18h13' };
function icn(k) { const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '20'); s.setAttribute('height', '20'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(ns, 'path'); p.setAttribute('d', ICN[k]); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', k === 'more' ? '3.2' : k === 'bold' ? '2.6' : '1.8'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); s.append(p); return s; }
function shapeIcon(shape) {
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '-13 -9 26 18'); svg.setAttribute('width', '26'); svg.setAttribute('height', '18'); svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(ns, 'path'); const P = new Path2DRecorder(); L.shapePath(P, shape, 22, 14);
  p.setAttribute('d', P.d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.6'); svg.append(p); return svg;
}
/** Ghi lệnh vẽ của shapePath thành chuỗi đường SVG (để dùng cùng một hàm cho canvas và biểu tượng). */
function Path2DRecorder() { this.d = ''; this.cx = 0; this.cy = 0; }
Path2DRecorder.prototype = {
  moveTo(x, y) { this.d += `M${x} ${y}`; this.cx = x; this.cy = y; }, lineTo(x, y) { this.d += `L${x} ${y}`; this.cx = x; this.cy = y; }, closePath() { this.d += 'Z'; },
  quadraticCurveTo(a, b, x, y) { this.d += `Q${a} ${b} ${x} ${y}`; this.cx = x; this.cy = y; },
  rect(x, y, w, h) { this.d += `M${x} ${y}h${w}v${h}h${-w}Z`; },
  ellipse(cx, cy, rx, ry) { this.d += `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`; },
  arcTo(x1, y1, x2, y2) { this.d += `L${x1} ${y1}`; this.cx = x1; this.cy = y1; },
};

__exp.default = {
  id: 'mindmap',
  name: 'Sơ đồ tư duy',
  version: '1.0.0',
  description: 'Sơ đồ tư duy trên trang: nút gốc, nhánh con, nhánh cùng cấp, 5 hình khung, định dạng từng nút hoặc cả nhánh.',
  features: [
    { id: 'mindmap', name: 'Sơ đồ tư duy', description: 'Vẽ sơ đồ tư duy: nút gốc, nhánh con, nhánh cùng cấp; kéo để dời cả nhánh (phím M).' },
    { id: 'shapes', name: 'Hình khung', description: 'Năm hình khung: chữ nhật, chữ nhật bo góc, elip, lục giác, đám mây.' },
    { id: 'format', name: 'Định dạng', description: 'Màu nền, màu viền, màu chữ, cỡ chữ, đậm, nghiêng, nét đứt, độ dày viền, màu nhánh; áp dụng cho một nút hoặc cả nhánh con.' },
    { id: 'layout', name: 'Bố cục, nhánh nối', description: 'Nhánh cong hoặc thẳng, độ dày nhánh, tự sắp xếp hai bên nút gốc.' },
  ],

  init(ctx) {
    const { ui, t, store } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const st = Object.assign(ctx.state, { mapId: null, nodeId: null, drag: null, all: false, pal: null });
    const TOOL = 'mindmap.mindmap';
    const isOn = () => { const a = ctx.tools.active(); return (a && (a.id || a)) === TOOL; };
    const scale = (o) => ({ sx: o.w0 ? o.w / o.w0 : 1, sy: o.h0 ? o.h / o.h0 : 1 });
    const local = (o, p) => { const s = scale(o); return { x: (p.x - o.x) / s.sx, y: (p.y - o.y) / s.sy }; };
    const mapAt = (p) => ctx.renderers.topmostAt(store.currentPage().objects, p, 4, (o) => o.type === 'mindmap');
    const curMap = () => (st.mapId ? store.findObject(st.mapId) : null);
    const curNode = () => { const o = curMap(); return o && st.nodeId ? L.byId(o.data, st.nodeId) : null; };
    const refresh = () => { ctx.tools.refreshOptions(); paintPop(); };
    const select = (mapId, nodeId) => { if (nodeId !== st.nodeId) st.pal = null; st.mapId = mapId; st.nodeId = nodeId; refresh(); ctx.canvas.invalidate(); };

    // ===== vẽ =====
    function draw(g, o) {
      const m = o.data, D = st.drag && st.drag.mapId === o.id ? st.drag : null;
      const P = (n) => (D && D.ids.has(n.id) ? { ...n, x: n.x + D.dx, y: n.y + D.dy } : n);
      const nodes = m.nodes.map(P), map = new Map(nodes.map((n) => [n.id, n]));
      g.lineCap = 'round';
      for (const n of nodes) {   // nhánh nối vẽ trước, nằm dưới nút
        const a = n.p && map.get(n.p); if (!a) continue;
        const e = L.edge(a, n, measure, m.curve !== false), lv = L.depth(m, n.id);
        g.strokeStyle = n.lc || n.stroke || '#64748b'; g.lineWidth = (m.lw || 3) * (lv === 1 ? 1.25 : lv === 2 ? 0.85 : 0.7); g.setLineDash([]);
        g.beginPath(); g.moveTo(e[0], e[1]); g.bezierCurveTo(e[2], e[3], e[4], e[5], e[6], e[7]); g.stroke();
      }
      for (const n of nodes) {
        const s = L.nodeSize(n, measure);
        g.save(); g.translate(n.x, n.y);
        g.beginPath(); L.shapePath(g, n.shape, s.w, s.h);
        if (n.fill && n.fill !== 'none') { g.fillStyle = n.fill; g.fill(); }
        if (n.bw > 0) { g.strokeStyle = n.stroke || '#1d2b53'; g.lineWidth = n.bw; g.setLineDash(n.dash ? [7, 5] : []); g.stroke(); g.setLineDash([]); }
        g.fillStyle = n.color || '#1d2b53'; g.font = fontOf(n); g.textAlign = 'center'; g.textBaseline = 'middle';
        const lines = String(n.t || '').split('\n'), lh = (n.fs || 18) * 1.3;
        lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * lh));
        g.restore();
      }
    }
    ctx.renderers.registerType('mindmap', {
      styles: ['opacity'],
      draw, feature: 'mindmap',
      hitTest: (o, lp, r) => !!L.hit(o.data, lp.x, lp.y, measure, r),
    });

    // ===== sửa sơ đồ (mọi thay đổi đi qua store để hoàn tác được) =====
    function commit(fn, label) {
      const id = st.mapId; if (!id) return false;
      let gone = false;
      const ok = store.commitDoc((d) => {
        const pg = d.pages[store.currentPageIndex()], o = pg.objects.find((x) => x.id === id); if (!o) return false;
        const r = fn(o.data, o);
        if (r === null) { pg.objects = pg.objects.filter((x) => x.id !== id); gone = true; return; }
        L.normalize(o, measure); keepOnPage(o);
      }, { label: t(label) });
      if (gone) select(null, null); else { refresh(); ctx.canvas.invalidate(); }
      return ok;
    }
    /** Sơ đồ lớn dần về hai bên: dời cả đối tượng để không tràn khỏi mép trang (nếu sơ đồ nhỏ hơn trang). */
    function keepOnPage(o) {
      const S = ctx.canvas.size ? ctx.canvas.size() : null; if (!S) return; const m = 12;
      if (o.w <= S.W - 2 * m) o.x = Math.min(Math.max(o.x, m), S.W - m - o.w);
      if (o.h <= S.H - 2 * m) o.y = Math.min(Math.max(o.y, m), S.H - m - o.h);
    }
    /** Hỏi chữ trước, bấm OK mới tạo sơ đồ / nhánh; Hủy thì trang giữ nguyên. */
    async function askText(value) {
      const v = await ui.dialog({ title: 'Sửa nội dung nhánh', fields: [{ name: 'text', label: 'Nội dung', type: 'textarea', rows: 3, value }] });
      return v ? String(v.text).replace(/\s+$/, '') || value : null;
    }
    async function editText(nodeId) {
      const o = curMap(), n = o && L.byId(o.data, nodeId); if (!n) return;
      const v = await ui.dialog({ title: 'Sửa nội dung nhánh', fields: [{ name: 'text', label: 'Nội dung', type: 'textarea', rows: 3, value: n.t }] });
      if (!v) return;
      const text = String(v.text).replace(/\s+$/, '') || n.t;
      commit((m) => { L.byId(m, nodeId).t = text; if (m.auto) L.autoLayout(m, measure); }, 'Sửa nội dung nhánh');
    }
    async function create(p) {
      const text = await askText(t('Chủ đề chính')); if (text == null) return;
      const data = L.newMap(text);
      const o = makeObject('mindmap', { x: p.x, y: p.y, w: 10, h: 10, data, style: { color: '#1d2b53', width: 2 } });
      L.normalize(o, measure);
      const r = L.root(data); o.x = p.x - r.x; o.y = p.y - r.y;   // tâm nút gốc đúng chỗ bấm
      store.addObjects([o], { label: t('Tạo sơ đồ tư duy') });
      select(o.id, r.id);
    }
    async function addBranch(kind) {
      const n0 = curNode(), mapId = st.mapId; if (!n0) return;
      const text = await askText(t('Ý mới')); if (text == null) return;
      const n = curNode(); if (!n || n.id !== n0.id || st.mapId !== mapId) return;
      let made = null;
      commit((m) => { made = kind === 'sibling' ? L.addSibling(m, n.id, measure, text) : L.addChild(m, n.id, measure, text); }, 'Thêm nhánh');
      if (made) { st.nodeId = made.id; refresh(); ctx.canvas.invalidate(); }
    }
    function removeNode() {
      const n = curNode(); if (!n) return false;
      const parent = n.p;
      commit((m) => L.remove(m, n.id), n.p ? 'Xóa nhánh' : 'Xóa sơ đồ tư duy');
      if (st.mapId) select(st.mapId, parent);
      return true;
    }
    /** Định dạng nút đang chọn (cả nhánh con nếu bật “Cả nhánh con”). */
    function fmt(patch) {
      const n = curNode(); if (!n) return;
      commit((m) => { const ids = st.all ? L.subtree(m, n.id) : new Set([n.id]); for (const x of m.nodes) if (ids.has(x.id)) Object.assign(x, typeof patch === 'function' ? patch(x) : patch); if (m.auto) L.autoLayout(m, measure); }, 'Định dạng nhánh');
    }
    const mapFmt = (patch, label = 'Định dạng nhánh') => commit((m) => { Object.assign(m, patch); if (patch.auto) L.autoLayout(m, measure); }, label);

    // ===== công cụ =====
    ctx.tools.register({
      id: 'mindmap', icon: '🧠', label: 'Sơ đồ tư duy', title: 'Sơ đồ tư duy', feature: 'mindmap', shortcut: 'M', cursor: 'default', tip: () => (st.hov ? null : {}), onHover(p) { st.hov = !!mapAt(p); },
      onDown(p) {
        const o = mapAt(p);
        if (!o) { st.pendingCreate = p; return; }
        st.pendingCreate = null;
        const lp = local(o, p), n = L.hit(o.data, lp.x, lp.y, measure, 2);
        select(o.id, n ? n.id : null);
        if (n) st.drag = { mapId: o.id, id: n.id, ids: L.subtree(o.data, n.id), sx: lp.x, sy: lp.y, dx: 0, dy: 0, moved: false };
      },
      onMove(p) {
        const D = st.drag; if (!D) return; const o = store.findObject(D.mapId); if (!o) return;
        const lp = local(o, p); D.dx = lp.x - D.sx; D.dy = lp.y - D.sy; if (Math.hypot(D.dx, D.dy) > 3) D.moved = true; ctx.canvas.invalidate();
      },
      onUp(p) {
        const D = st.drag; st.drag = null;
        if (D && D.moved) { commit((m) => { L.move(m, D.id, D.dx, D.dy); }, 'Dời nhánh'); paintPop(); return; }
        if (st.pendingCreate) { const q = st.pendingCreate; st.pendingCreate = null; if (Math.hypot(q.x - p.x, q.y - p.y) < 6) { if (st.mapId) select(null, null); else create(q); } }
        ctx.canvas.invalidate();
      },
      onCancel() { st.drag = null; st.pendingCreate = null; ctx.canvas.invalidate(); },
      onDoubleClick(p) { const o = mapAt(p); if (!o) return; const lp = local(o, p), n = L.hit(o.data, lp.x, lp.y, measure, 2); if (n) { select(o.id, n.id); editText(n.id); } },
      onDeactivate() { st.drag = null; st.pendingCreate = null; hidePop(); },
      onActivate() { setTimeout(paintPop, 0); },
      drawOverlay(g) {   // viền chọn quanh nút đang chọn
        placePop();
        const o = curMap(), n = curNode(); if (!o || !n) return;
        const D = st.drag && st.drag.mapId === o.id && st.drag.ids.has(n.id) ? st.drag : { dx: 0, dy: 0 };
        const s = L.nodeSize(n, measure), { sx, sy } = scale(o);
        g.save(); g.translate(o.x, o.y); g.scale(sx, sy);
        g.strokeStyle = MOI ? '#0B5CA8' : '#1f5fd1'; g.lineWidth = 2 / Math.max(sx, 0.2); g.setLineDash([6, 4]);
        g.strokeRect(n.x + D.dx - s.w / 2 - 6, n.y + D.dy - s.h / 2 - 6, s.w + 12, s.h + 12); g.restore();
      },
      renderOptions(el) {
        el.append(h('span', { class: 'opt-hint', text: t(curNode() ? 'Tab: nhánh con · Enter: cùng cấp · F2: sửa chữ · Delete: xóa · kéo để dời' : 'Bấm vào trang để tạo sơ đồ tư duy; bấm một nhánh để chọn và định dạng') }));
      },
    });

    // ===== thanh định dạng nổi: chỉ hiện khi đã chọn một nhánh, đặt ngay trên (hoặc dưới) nhánh đó =====
    let pop = null;
    function popEl() {
      if (pop) return pop;
      pop = h('div', { class: 'mm-pop', role: 'toolbar' }); pop.hidden = true;
      pop.setAttribute('aria-label', t('Định dạng nhánh'));
      ['pointerdown', 'mousedown', 'dblclick', 'wheel'].forEach((ev) => pop.addEventListener(ev, (e) => e.stopPropagation()));
      const stage = ctx.canvas.element.parentElement; stage.appendChild(pop);
      return pop;
    }
    function hidePop() { if (pop) pop.hidden = true; }
    function paintPop() {
      const o = curMap(), n = curNode();
      if (!o || !n || !isOn()) { hidePop(); return; }
      const P = popEl(), m = o.data; P.innerHTML = ''; P.hidden = false;
      const btn = (text, on, fn, title, cls = '') => h('button', { class: 'mm-b' + (on ? ' on' : '') + (cls ? ' ' + cls : ''), type: 'button', text: text == null ? '' : t(text), title: title ? t(title) : null, 'aria-label': title && text !== undefined && !text ? t(title) : null, 'aria-pressed': String(!!on), onclick: fn });
      const ib = (k, b) => { if (MOI) b.prepend(icn(k)); return b; };
      const sep = () => h('span', { class: 'mm-sep' });
      const swatch = (key, label, color) => { const b = btn(null, st.pal === key, () => { st.pal = st.pal === key ? null : key; paintPop(); }, label, 'mm-sw'); b.dataset.pal = key;
        b.append(h('i', { style: `--c:${color === 'none' ? 'transparent' : color}` }), h('span', { text: t(label) })); return b; };
      const dots = (cols, cur, fn) => cols.map((c) => h('button', { class: 'dot' + (c === cur ? ' sel' : ''), type: 'button', style: `--c:${c}`, title: c, onclick: () => fn(c) }));
      const row1 = h('div', { class: 'mm-row' });
      if (ctx.isFeatureEnabled('shapes')) {
        row1.append(...SHAPES.map((s) => { const b = btn(null, n.shape === s.value, () => fmt({ shape: s.value }), s.label, 'mm-shape'); b.dataset.shape = s.value; b.append(shapeIcon(s.value)); return b; }), sep());
      }
      if (ctx.isFeatureEnabled('format')) {
        const size = h('select', { class: 'mm-size', title: t('Cỡ chữ') }); size.setAttribute('aria-label', t('Cỡ chữ'));
        SIZES.forEach((s) => { const op = h('option', { value: String(s), text: String(s) }); if (n.fs === s) op.selected = true; size.append(op); });
        if (!SIZES.includes(n.fs)) { const op = h('option', { value: String(n.fs), text: String(n.fs) }); op.selected = true; size.prepend(op); }
        size.onchange = () => fmt({ fs: +size.value });
        row1.append(ib('bold', btn(MOI ? '' : 'B', !!n.b, () => fmt({ b: !n.b }), 'Đậm', 'mm-bold')), ib('ital', btn(MOI ? '' : 'I', !!n.i, () => fmt({ i: !n.i }), 'Nghiêng', 'mm-ital')), size, sep(),
          swatch('fill', 'Nền', n.fill), swatch('stroke', 'Viền', n.stroke), swatch('color', 'Chữ', n.color), sep());
      }
      const more = btn(MOI ? '' : '⋯', st.pal === 'more', () => { st.pal = st.pal === 'more' ? null : 'more'; paintPop(); }, 'Thêm tùy chọn', 'mm-more'); more.dataset.pal = 'more'; ib('more', more);
      row1.append(more);
      const row2 = h('div', { class: 'mm-row' },
        ib('child', btn(MOI ? 'Nhánh con' : '+ Nhánh con', false, () => addBranch('child'), 'Tab', 'mm-pri')), ib('sib', btn(MOI ? 'Cùng cấp' : '+ Cùng cấp', false, () => addBranch('sibling'), 'Enter', 'mm-pri')),
        ib('edit', btn('Sửa chữ', false, () => editText(n.id), 'F2')), ib('del', btn('Xóa nhánh', false, () => removeNode(), 'Delete', 'mm-del')));
      P.append(row1, row2);
      if (st.pal) {
        const row3 = h('div', { class: 'mm-row mm-pal' });
        if (st.pal === 'fill') row3.append(...dots(FILLS, n.fill, (c) => fmt({ fill: c })), btn('Không nền', n.fill === 'none', () => fmt({ fill: 'none' })));
        if (st.pal === 'stroke') row3.append(...dots(BRANCH.slice(0, 6).concat(['#1d2b53']), n.stroke, (c) => fmt({ stroke: c })), sep(),
          h('span', { class: 'mm-lab', text: t('Độ dày') }), ...[0, 1.5, 3].map((w) => btn(w ? String(w).replace('.', ',') : '0', n.bw === w, () => fmt({ bw: w }))), btn('Nét đứt', !!n.dash, () => fmt({ dash: !n.dash })));
        if (st.pal === 'color') row3.append(...dots(INKS, n.color, (c) => fmt({ color: c })));
        if (st.pal === 'more') {
          if (n.p && ctx.isFeatureEnabled('format')) row3.append(h('span', { class: 'mm-lab', text: t('Màu nhánh') }), ...dots(BRANCH.slice(0, 6).concat(['#64748b']), n.lc || n.stroke, (c) => fmt({ lc: c })), sep());
          row3.append(ib('all', btn('Cả nhánh con', st.all, () => { st.all = !st.all; paintPop(); }, 'Định dạng áp cho cả nhánh con')), ...(!MOI ? [] : [btn('Chữ viết tay', L.root(m).f === 'tay', () => { const k = L.root(m).f === 'tay' ? 'in' : 'tay'; commit((q) => { q.nodes.forEach((x) => { x.f = k; }); if (q.auto) L.autoLayout(q, measure); }, 'Định dạng nhánh'); })]));
          if (ctx.isFeatureEnabled('layout')) row3.append(sep(), ib('curve', btn('Nhánh cong', m.curve !== false, () => mapFmt({ curve: m.curve === false }))),
            h('span', { class: 'mm-lab', text: t('Độ dày nhánh') }), ...[2, 3, 5].map((w) => btn(String(w), (m.lw || 3) === w, () => mapFmt({ lw: w }))), ib('auto', btn('Tự sắp xếp', !!m.auto, () => mapFmt({ auto: true }, 'Tự sắp xếp'))));
        }
        P.append(row3);
      }
      placePop();
    }
    /** Đặt thanh nổi ngay trên nhánh đang chọn (không đủ chỗ thì đặt dưới), không ra khỏi khung. */
    function placePop() {
      const P = pop, o = curMap(), n = curNode(); if (!P || P.hidden || !o || !n) return;
      if (st.drag && st.drag.moved) { P.style.visibility = 'hidden'; return; }
      P.style.visibility = '';
      const v = ctx.canvas.getView(), { sx, sy } = scale(o), s = L.nodeSize(n, measure), stage = P.parentElement, cv = ctx.canvas.element;
      const ox = cv.offsetLeft, oy = cv.offsetTop, z = v.zoom;
      const left = ox + v.panX + (o.x + (n.x - s.w / 2) * sx) * z, top = oy + v.panY + (o.y + (n.y - s.h / 2) * sy) * z, w = s.w * sx * z, hh = s.h * sy * z;
      const pw = P.offsetWidth, ph = P.offsetHeight, SW = stage.clientWidth, SH = stage.clientHeight;
      let y = top - ph - 12; if (y < 4) y = top + hh + 12; if (y + ph > SH - 4) y = Math.max(4, SH - ph - 4);
      const x = Math.min(Math.max(4, left + w / 2 - pw / 2), Math.max(4, SW - pw - 4));
      P.style.left = Math.round(x) + 'px'; P.style.top = Math.round(y) + 'px';
    }
    // phím chỉ có tác dụng khi đang dùng công cụ Sơ đồ tư duy và đã chọn một nút; trả về false để phím rơi về module khác
    const when = (fn) => () => (isOn() && curNode() ? fn() : false);
    ctx.keys.register('m', () => ctx.tools.activate('mindmap'), { feature: 'mindmap', description: 'Sơ đồ tư duy' });
    ctx.keys.register('tab', when(() => addBranch('child')), { feature: 'mindmap', priority: 5, description: 'Thêm nhánh con' });
    ctx.keys.register('enter', when(() => addBranch('sibling')), { feature: 'mindmap', priority: 5, description: 'Thêm nhánh cùng cấp' });
    ctx.keys.register('f2', when(() => { editText(st.nodeId); }), { feature: 'mindmap', priority: 5, description: 'Sửa chữ' });
    ctx.keys.register('delete', when(() => removeNode()), { feature: 'mindmap', priority: 5, description: 'Xóa nhánh' });
    ctx.keys.register('backspace', when(() => removeNode()), { feature: 'mindmap', priority: 5, description: 'Xóa nhánh' });
    ctx.keys.register('escape', when(() => { select(null, null); }), { feature: 'mindmap', priority: 5, description: 'Bỏ chọn' });
    // hoàn tác, đổi trang, mở sổ khác: bỏ chọn nút không còn tồn tại
    const prune = () => { if (st.mapId && !curMap()) { st.mapId = null; st.nodeId = null; } else if (st.nodeId && !curNode()) st.nodeId = null; paintPop(); };
    ctx.bus.on('doc:changed', prune); ctx.bus.on('doc:replaced', () => { st.mapId = null; st.nodeId = null; hidePop(); });

    // lệnh mềm cho phân hệ khác và kiểm thử
    ctx.commands.register('create', (x, y, text) => { create({ x, y }); return st.mapId; }, { feature: 'mindmap' });
    ctx.commands.register('select', (mapId, nodeId) => select(mapId, nodeId), { feature: 'mindmap' });
    ctx.commands.register('addChild', () => addBranch('child'), { feature: 'mindmap' });
    ctx.commands.register('addSibling', () => addBranch('sibling'), { feature: 'mindmap' });
    ctx.commands.register('format', (patch) => fmt(patch), { feature: 'format' });
    ctx.commands.register('selection', () => ({ mapId: st.mapId, nodeId: st.nodeId }), { feature: 'mindmap' });
  },

  selfTest() {
    const m = L.newMap('A');
    const meas = (s) => s.length * 9;
    const c1 = L.addChild(m, L.root(m).id, meas), c2 = L.addChild(m, L.root(m).id, meas), g1 = L.addChild(m, c1.id, meas);
    const bx = (n) => L.box(n, meas);
    const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    return [
      { name: 'Năm hình khung', pass: SHAPES.length === 5 },
      { name: 'Nhánh lớn chia hai bên nút gốc', pass: c1.x > 0 && c2.x < 0 },
      { name: 'Nhánh con nằm ngoài nhánh cha', pass: g1.x > c1.x },
      { name: 'Tự sắp xếp không chồng nút', pass: !overlap(bx(c1), bx(g1)) && !overlap(bx(c1), bx(c2)) },
      { name: 'Xóa nhánh xóa cả nhánh con', pass: L.remove(L.newMap('B'), 'x') !== null && (() => { const k = JSON.parse(JSON.stringify(m)); L.remove(k, c1.id); return k.nodes.length === 2; })() },
    ];
  },
};
});
