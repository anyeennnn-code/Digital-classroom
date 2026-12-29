NM.def('modules/edit/index', function (__req, __exp) {
/**
 * MODULE: Chỉnh sửa (Phần E — mục 28, 29, 30)
 * Hoạt động với MỌI loại đối tượng nhờ mô hình khung chung (x, y, w, h) của lõi,
 * nên không cần biết đối tượng do module nào tạo ra.
 */
const { cloneObjects } = __req('core/objects');
const { normalizeRect, rectsIntersect, rectContains } = __req('core/geometry');
const { selectionBox, handleAt, handlePoints, resizeBox, mapRect, clampMove, HANDLES, pointInPolygon, paperLines, groupWords, snapToLine } = __req('modules/edit/logic');

const COLORS = ['#1d2b53', '#d62828', '#1f6feb', '#2a9d3f', '#7b2cbf', '#e8590c'];

const EN = {
  'Chỉnh sửa': 'Edit', 'Chọn': 'Select', 'Hoàn tác': 'Undo', 'Làm lại': 'Redo',
  'Bấm vào đối tượng hoặc kéo để chọn vùng. Shift+bấm để chọn thêm.': 'Click an object or drag to select. Shift+click to add.',
  'Đã chọn {n}': '{n} selected', 'Nét': 'Width', 'Nét đứt': 'Dashed', 'Lên trên': 'Bring to front', 'Xuống dưới': 'Send to back',
  'Sao chép': 'Copy', 'Cắt': 'Cut', 'Dán': 'Paste', 'Nhân bản': 'Duplicate', 'Xóa': 'Delete', 'Chọn tất cả': 'Select all',
  'Màu': 'Color', 'Đã sao chép {n} đối tượng': 'Copied {n} objects', 'Độ mờ': 'Opacity', 'Đổi bề rộng chữ': 'Change text width', 'Đối tượng này chép ở cửa sổ khác. Hãy mở hai sổ trong cùng một cửa sổ (mỗi sổ một tab của NoteMath) rồi chép lại.': 'These objects were copied in another window. Open both notebooks in the same window (one NoteMath tab each) and copy again.',
  'Mở lại ở {app}': 'Open again in {app}', 'Xoay 90°': 'Rotate 90°', 'Cắt ảnh': 'Crop', 'Thí nghiệm ảo': 'Virtual lab', 'Mô phỏng': 'Simulations', 'nơi tạo': 'its source', 'Khung chữ nhật': 'Rectangle', 'Khoanh vùng tự do': 'Lasso', 'Kiểu chọn': 'Selection', 'Căn dòng': 'Align to lines',
  'Căn dòng cần giấy có dòng kẻ (kẻ dòng, ô vuông, ô ly…)': 'Aligning needs ruled paper (lines, grid, school grid…)', 'Đã căn {n} từ theo dòng kẻ': 'Aligned {n} words to the lines',
  'Chèn khoảng trống': 'Insert space', 'Đặt bút ở chỗ cần chèn, kéo xuống để đẩy mọi thứ bên dưới xuống (kéo lên để thu hẹp)': 'Put the pen where you need space and drag down to push everything below (drag up to close the gap)',
  'Có {n} đối tượng ra ngoài trang': '{n} objects moved past the bottom of the page',
};

__exp.default = {
  id: 'edit',
  name: 'Chỉnh sửa',
  version: '1.0.0',
  description: 'Chọn, di chuyển, đổi cỡ, đổi màu/nét, sao chép – cắt – dán – xóa, hoàn tác / làm lại.',
  features: [
    { id: 'select', name: 'Chọn đối tượng', description: 'Bấm chọn, Shift+bấm chọn thêm, kéo khung chọn vùng, Ctrl+A chọn tất cả (phím V).' },
    { id: 'transform', name: 'Di chuyển & đổi cỡ', description: 'Kéo để di chuyển, kéo 4 tay nắm góc để đổi cỡ (Shift giữ tỉ lệ), phím mũi tên để nhích.' },
    { id: 'stylebar', name: 'Thanh chọn: màu, nét, lớp', description: 'Đổi màu, độ dày nét, nét đứt, độ mờ, đưa lên trên / xuống dưới.' },
    { id: 'clipboard', name: 'Sao chép, cắt, dán, xóa', description: 'Ctrl+C, Ctrl+X, Ctrl+V, Ctrl+D nhân bản, Delete xóa.' },
    { id: 'history', name: 'Hoàn tác / làm lại', description: 'Ctrl+Z hoàn tác, Ctrl+Y hoặc Ctrl+Shift+Z làm lại (100 bước).' },
    { id: 'lasso', name: 'Khoanh vùng tự do', description: 'Chọn bằng đường khoanh tự do thay cho khung chữ nhật.' },
    { id: 'align', name: 'Căn dòng chữ viết tay', description: 'Đưa các từ viết tay đã chọn về đúng dòng kẻ, chữ vẫn là nét của bạn.' },
    { id: 'space', name: 'Chèn khoảng trống', description: 'Kéo xuống để đẩy mọi thứ bên dưới xuống, có chỗ viết thêm (phím I).' },
  ],

  init(ctx) {
    const { ui, t, store } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const st = Object.assign(ctx.state, { sel: new Set(), clip: [], clipAssets: {}, clipId: '', clipText: '', clipMarked: false, pasteN: 0, lasso: false });

    const page = () => store.currentPage();
    const selected = () => page().objects.filter((o) => st.sel.has(o.id));
    const zoom = () => ctx.canvas.getView().zoom;
    function setSel(ids) {
      st.sel = new Set(ids);
      ctx.bus.emit('selection:changed', { ids: [...st.sel] });
      ctx.tools.refreshOptions();
      ctx.canvas.invalidate();
    }
    // loại bỏ id không còn tồn tại (sau xóa/hoàn tác)
    ctx.bus.on('doc:changed', () => {
      const ids = new Set(page().objects.map((o) => o.id));
      const keep = [...st.sel].filter((id) => ids.has(id));
      if (keep.length !== st.sel.size) setSel(keep);
    });
    ctx.bus.on('ui:changed', ({ patch }) => { if ('currentPage' in patch && st.sel.size) setSel([]); });
    ctx.bus.on('doc:replaced', () => setSel([]));
    ctx.bus.on('tool:activated', ({ id }) => { if (id !== 'edit.select' && st.sel.size) setSel([]); });

    // ===== F1 + F2. Công cụ Chọn (chọn / di chuyển / đổi cỡ) =====
    let drag = null;
    const snapshot = () => Object.fromEntries(selected().map((o) => [o.id, { x: o.x, y: o.y, w: o.w, h: o.h }]));
    /** Một khối chữ đang chọn: có tay nắm ở cạnh phải để đổi bề rộng, chữ tự xuống dòng lại. */
    const widthTarget = () => { const s = selected(); return canTransform() && s.length === 1 && ctx.renderers.widthSetter(s[0].type) ? s[0] : null; };
    /** Độ dời không để cụm đang chọn ra hẳn ngoài trang. */
    const inPage = (box, dx, dy) => { const S = ctx.canvas.size(); return box ? clampMove(box, dx, dy, S.W, S.H) : { dx, dy }; };
    const canTransform = () => ctx.isFeatureEnabled('transform');

    ctx.tools.register({
      id: 'select', icon: '⬚', label: 'Chọn', feature: 'select', shortcut: 'V', cursor: 'default',
      onDown(p, e) {
        const tol = 8 / zoom();
        const box = selectionBox(selected());
        const handle = canTransform() && handleAt(box, p, tol);
        if (handle) { drag = { mode: 'resize', handle, box, orig: snapshot(), first: true }; return; }
        const one = widthTarget();
        if (one && Math.abs(p.x - (one.x + one.w)) <= tol && Math.abs(p.y - (one.y + one.h / 2)) <= tol * 1.6) { drag = { mode: 'width', id: one.id, first: true }; return; }
        const hit = ctx.renderers.topmostAt(page().objects, p, 5 / zoom());
        if (hit) {
          if (e.shiftKey) {
            const s = new Set(st.sel);
            s.has(hit.id) ? s.delete(hit.id) : s.add(hit.id);
            setSel(s);
          } else if (!st.sel.has(hit.id)) setSel([hit.id]);
          drag = canTransform() ? { mode: 'move', start: p, orig: snapshot(), box: selectionBox(selected()), first: true } : null;
          return;
        }
        if (box && rectContains(box, p) && canTransform()) { drag = { mode: 'move', start: p, orig: snapshot(), box, first: true }; return; }
        if (!e.shiftKey) setSel([]);
        drag = { mode: 'marquee', start: p, cur: p, add: e.shiftKey, path: st.lasso && ctx.isFeatureEnabled('lasso') ? [p.x, p.y] : null };
      },
      onMove(p, e) {
        if (!drag) return;
        if (drag.mode === 'marquee') { drag.cur = p; if (drag.path) drag.path.push(p.x, p.y); return; }
        if (drag.mode === 'move') {
          if (drag.first && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) < 2 / zoom()) return;
          const { dx, dy } = inPage(drag.box, p.x - drag.start.x, p.y - drag.start.y);
          store.updateObjects([...st.sel], (o) => { const r = drag.orig[o.id]; o.x = r.x + dx; o.y = r.y + dy; },
            { history: drag.first, rollback: drag.first, label: 'Di chuyển' });
          drag.first = false;
        } else if (drag.mode === 'width') {
          store.updateObjects([drag.id], (o) => ctx.renderers.widthSetter(o.type)(o, Math.max(60, p.x - o.x)), { history: drag.first, rollback: drag.first, label: 'Đổi bề rộng chữ' });
          drag.first = false;
        } else if (drag.mode === 'resize') {
          const nb = resizeBox(drag.box, drag.handle, p, e.shiftKey);
          store.updateObjects([...st.sel], (o) => Object.assign(o, mapRect(drag.orig[o.id], drag.box, nb)),
            { history: drag.first, rollback: drag.first, label: 'Đổi cỡ' });
          drag.first = false;
        }
      },
      onUp() {
        if (drag?.mode === 'marquee' && drag.path) {
          // khoanh vùng tự do: chọn đối tượng có tâm nằm trong đường khoanh
          if (drag.path.length >= 6) {
            const ids = page().objects.filter((o) => pointInPolygon(o.x + o.w / 2, o.y + o.h / 2, drag.path)).map((o) => o.id);
            setSel(drag.add ? [...st.sel, ...ids] : ids);
          }
        } else if (drag?.mode === 'marquee') {
          const r = normalizeRect(drag.start.x, drag.start.y, drag.cur.x, drag.cur.y);
          if (r.w > 2 || r.h > 2) {
            const ids = page().objects.filter((o) => rectsIntersect(r, o)).map((o) => o.id);
            setSel(drag.add ? [...st.sel, ...ids] : ids);
          }
        }
        drag = null;
        ctx.tools.refreshOptions();
      },
      onCancel() { drag = null; },
      onHover(p) {
        const box = selectionBox(selected());
        const hd = canTransform() && handleAt(box, p, 8 / zoom());
        const wt = widthTarget(), tol = 8 / zoom(), onW = wt && Math.abs(p.x - (wt.x + wt.w)) <= tol && Math.abs(p.y - (wt.y + wt.h / 2)) <= tol * 1.6;
        ctx.canvas.element.style.cursor = onW ? 'ew-resize' : hd ? (hd === 'nw' || hd === 'se' ? 'nwse-resize' : 'nesw-resize')
          : ctx.renderers.topmostAt(page().objects, p, 5 / zoom()) ? 'move' : 'default';
      },
      drawOverlay(g, env) {
        if (drag?.mode === 'marquee' && drag.path) {
          const P = drag.path; g.fillStyle = 'rgba(43,92,143,0.08)'; g.strokeStyle = '#2b5c8f'; g.lineWidth = 1 / env.view.zoom; g.setLineDash([4 / env.view.zoom, 3 / env.view.zoom]);
          g.beginPath(); g.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]); g.closePath(); g.fill(); g.stroke();
        } else if (drag?.mode === 'marquee') {
          const r = normalizeRect(drag.start.x, drag.start.y, drag.cur.x, drag.cur.y);
          g.fillStyle = 'rgba(139,30,63,0.08)'; g.fillRect(r.x, r.y, r.w, r.h);
          g.strokeStyle = '#8b1e3f'; g.lineWidth = 1 / env.view.zoom; g.setLineDash([4 / env.view.zoom, 3 / env.view.zoom]);
          g.strokeRect(r.x, r.y, r.w, r.h);
        }
      },
      renderOptions: (el) => renderBar(el),
    });

    // Lớp phủ vùng chọn (vẽ trên mọi đối tượng)
    ctx.renderers.registerLayer({
      id: 'selection', order: 100, feature: 'select',
      draw(g, env) {
        const objs = env.page.objects.filter((o) => st.sel.has(o.id));
        if (!objs.length) return;
        const z = env.view.zoom;
        g.strokeStyle = 'rgba(139,30,63,0.55)'; g.lineWidth = 1 / z; g.setLineDash([4 / z, 3 / z]);
        for (const o of objs) g.strokeRect(o.x, o.y, o.w, o.h);
        const b = selectionBox(objs);
        g.setLineDash([]); g.strokeStyle = '#8b1e3f'; g.lineWidth = 1.5 / z;
        g.strokeRect(b.x, b.y, b.w, b.h);
        if (!canTransform()) return;
        const hs = 9 / z;
        const pts = handlePoints(b);
        g.fillStyle = '#fff';
        for (const k of HANDLES) { g.fillRect(pts[k].x - hs / 2, pts[k].y - hs / 2, hs, hs); g.strokeRect(pts[k].x - hs / 2, pts[k].y - hs / 2, hs, hs); }
        const wt = widthTarget();
        if (wt) { const x = wt.x + wt.w, y = wt.y + wt.h / 2; g.beginPath(); g.roundRect(x - hs * 0.35, y - hs * 0.9, hs * 0.7, hs * 1.8, hs * 0.35); g.fill(); g.stroke(); }
      },
    });

    const selectAll = () => { ctx.tools.activate('select'); setSel(page().objects.map((o) => o.id)); };
    ctx.keys.register('v', () => ctx.tools.activate('select'), { feature: 'select', description: 'Công cụ Chọn' });

    // ===== Căn dòng chữ viết tay (mục 31): từng "từ" (các nét sát nhau) dời lên/xuống cho đáy chạm dòng kẻ gần nhất =====
    function alignLines() {
      const lines = paperLines(store.getDoc().paper?.type);
      if (!lines) { ui.toast('Căn dòng cần giấy có dòng kẻ (kẻ dòng, ô vuông, ô ly…)', 'warn'); return; }
      const strokes = selected().filter((o) => o.type === 'stroke');
      const groups = groupWords(strokes);
      const dy = new Map();
      for (const g of groups) { const d = snapToLine(g.y1, lines); for (const i of g.ids) dy.set(strokes[i].id, d); }
      store.updateObjects([...dy.keys()], (o) => { o.y += dy.get(o.id); }, { label: 'Căn dòng' });
      ui.toast(t('Đã căn {n} từ theo dòng kẻ', { n: groups.length }), 'success');
    }
    ctx.commands.register('alignLines', alignLines, { feature: 'align' });

    // ===== Chèn khoảng trống (mục 32) =====
    let gap = null;
    ctx.tools.register({
      id: 'space', icon: '↕', label: 'Chèn khoảng trống', feature: 'space', shortcut: 'I', cursor: 'ns-resize',
      onDown(p) { gap = { y0: p.y, dy: 0 }; },
      onMove(p) { if (gap) { gap.dy = p.y - gap.y0; ctx.canvas.invalidate(); } },
      onUp() {
        if (!gap) return;
        const { y0, dy } = gap; gap = null;
        if (Math.abs(dy) < 3) return;
        const ids = page().objects.filter((o) => o.y >= y0 - 1).map((o) => o.id);
        if (!ids.length) return;
        store.updateObjects(ids, (o) => { o.y += dy; }, { label: 'Chèn khoảng trống' });
        const H = ctx.canvas.size().H, out = page().objects.filter((o) => o.y > H).length;
        if (out) ui.toast(t('Có {n} đối tượng ra ngoài trang', { n: out }), 'warn');
      },
      onCancel() { gap = null; },
      drawOverlay(g, env) {
        if (!gap) return;
        const z = env.view.zoom, W = env.W;
        g.fillStyle = gap.dy >= 0 ? 'rgba(43,92,143,0.10)' : 'rgba(190,63,43,0.10)';
        g.fillRect(0, Math.min(gap.y0, gap.y0 + gap.dy), W, Math.abs(gap.dy));
        g.strokeStyle = '#2b5c8f'; g.lineWidth = 1.5 / z; g.setLineDash([6 / z, 4 / z]);
        g.beginPath(); g.moveTo(0, gap.y0); g.lineTo(W, gap.y0); g.moveTo(0, gap.y0 + gap.dy); g.lineTo(W, gap.y0 + gap.dy); g.stroke();
      },
      renderOptions(el) { el.append(h('span', { class: 'opt-hint', text: t('Đặt bút ở chỗ cần chèn, kéo xuống để đẩy mọi thứ bên dưới xuống (kéo lên để thu hẹp)') })); },
    });
    ctx.keys.register('i', () => ctx.tools.activate('space'), { feature: 'space', description: 'Chèn khoảng trống' });
    ctx.keys.register('ctrl+a', selectAll, { feature: 'select', description: 'Chọn tất cả' });
    ctx.keys.register('escape', () => { if (!st.sel.size) return false; setSel([]); }, { feature: 'select', description: 'Bỏ chọn' });
    ctx.commands.register('select', (ids) => setSel(ids), { feature: 'select' });
    ctx.commands.register('selection', () => [...st.sel], { feature: 'select' });

    const nudge = (dx, dy) => () => {
      if (!st.sel.size) return false;
      const m = inPage(selectionBox(selected()), dx, dy);
      if (!m.dx && !m.dy) return;
      store.updateObjects([...st.sel], (o) => { o.x += m.dx; o.y += m.dy; }, { label: 'Nhích' });
    };
    for (const [k, dx, dy] of [['arrowleft', -1, 0], ['arrowright', 1, 0], ['arrowup', 0, -1], ['arrowdown', 0, 1]]) {
      ctx.keys.register(k, nudge(dx, dy), { feature: 'transform', description: 'Nhích 1 đơn vị' });
      ctx.keys.register(`shift+${k}`, nudge(dx * 10, dy * 10), { feature: 'transform', description: 'Nhích 10 đơn vị' });
    }

    // ===== F3. Thanh chọn =====
    const apply = (fn, label) => store.updateObjects([...st.sel], fn, { label });
    function reorder(front) {
      const ids = st.sel;
      store.commitDoc((d) => {
        const pg = d.pages[store.currentPageIndex()];
        const a = pg.objects.filter((o) => ids.has(o.id));
        const b = pg.objects.filter((o) => !ids.has(o.id));
        pg.objects = front ? [...b, ...a] : [...a, ...b];
      }, { label: front ? 'Lên trên' : 'Xuống dưới' });
    }

    // ===== F4. Sao chép / cắt / dán / xóa =====
    function copy() {
      if (!st.sel.size) return false;
      st.clip = structuredClone(selected());
      st.pasteN = 0;
      // mang theo ảnh để dán được sang sổ khác
      st.clipAssets = {};
      for (const o of st.clip) { const id = o.data?.assetId, src = id && store.getAsset(id); if (src) st.clipAssets[id] = src; }
      st.clipId = Math.random().toString(36).slice(2); st.clipMarked = false;
      st.clipText = st.clip.filter((o) => typeof o.data?.text === 'string').map((o) => o.data.text).join('\n') || 'NoteMath';
      ui.toast(t('Đã sao chép {n} đối tượng', { n: st.clip.length }));
    }
    function cut() { if (!st.sel.size) return false; copy(); del(); }
    function paste() {
      if (!st.clip.length) return false;
      st.pasteN++;
      const S = ctx.canvas.size(), d = clampMove(selectionBox(st.clip), 20 * st.pasteN, 20 * st.pasteN, S.W, S.H);
      const objs = cloneObjects(st.clip, d.dx, d.dy);
      for (const o of objs) { const id = o.data?.assetId, src = id && st.clipAssets[id]; if (src && store.getAsset(id) !== src) o.data.assetId = store.addAsset(src); }
      store.addObjects(objs, { label: 'Dán' });
      ctx.tools.activate('select');
      setSel(objs.map((o) => o.id));
    }
    function duplicate() {
      if (!st.sel.size) return false;
      const d = inPage(selectionBox(selected()), 20, 20), objs = cloneObjects(selected(), d.dx, d.dy);
      store.addObjects(objs, { label: 'Nhân bản' });
      setSel(objs.map((o) => o.id));
    }
    function del() {
      if (!st.sel.size) return false;
      store.removeObjects([...st.sel], { label: 'Xóa' });
      setSel([]);
    }
    // Bộ nhớ tạm của máy: mỗi lần sao chép trong sổ ghi một dấu vào đó. Khi dán, còn dấu là dán đối tượng của sổ; không còn dấu nghĩa là
    // người dùng vừa sao chép ảnh, chữ ở nơi khác nên dán nội dung mới đó. Trả về false để trình duyệt vẫn phát sự kiện copy / cut / paste.
    const onPage = (e) => { const el = e.target, tag = el?.tagName; return ctx.canvas.element.getClientRects().length > 0 && !document.querySelector('dialog[open]') && !(tag === 'INPUT' || tag === 'TEXTAREA' || el?.isContentEditable) && !el?.closest?.('.nm-dock'); };
    const MARK = 'text/x-notemath';
    let marking = false;
    const mark = (e) => { if (!marking || !e.clipboardData) return; marking = false; e.preventDefault(); e.clipboardData.setData('text/plain', st.clipText); try { e.clipboardData.setData(MARK, st.clipId); } catch { /* trình duyệt chỉ nhận chữ */ } st.clipMarked = true; };
    window.addEventListener('copy', ctx.guard(mark, 'sao chép', 'clipboard')); window.addEventListener('cut', ctx.guard(mark, 'cắt', 'clipboard'));
    const viaKey = (fn) => () => { if (fn() !== false) { marking = true; setTimeout(() => { marking = false; }, 500); } return false; };
    const viaButton = (fn) => () => { if (fn() === false) return; marking = true; try { document.execCommand('copy'); } catch { /* không có quyền */ } marking = false; };
    ctx.keys.register('ctrl+c', viaKey(copy), { feature: 'clipboard', description: 'Sao chép' });
    ctx.keys.register('ctrl+x', viaKey(cut), { feature: 'clipboard', description: 'Cắt' });
    ctx.keys.register('ctrl+v', () => false, { feature: 'clipboard', description: 'Dán' });   // dán ở sự kiện paste bên dưới
    window.addEventListener('paste', ctx.guard((e) => {
      if (e.defaultPrevented || !onPage(e)) return;
      const D = e.clipboardData, text = (D?.getData('text/plain') || '').replace(/\r/g, ''), img = [...(D?.files || [])].some((f) => f.type.startsWith('image/'));
      const mine = st.clip.length && (!st.clipMarked || (!img && (!text.trim() || D.getData(MARK) === st.clipId || text === st.clipText)));
      if (mine) { e.preventDefault(); paste(); return; }
      // đối tượng chép ở cửa sổ NoteMath khác: chỉ chuyển được phần chữ
      if (D.getData(MARK) && text === 'NoteMath') { e.preventDefault(); ui.toast('Đối tượng này chép ở cửa sổ khác. Hãy mở hai sổ trong cùng một cửa sổ (mỗi sổ một tab của NoteMath) rồi chép lại.', 'warn', 5000); return; }
      if (img || !text.trim()) return;                    // ảnh: phân hệ Ảnh nhận
      e.preventDefault();
      ctx.bus.emit('content:insert-text', { text: text.replace(/\t/g, '    ').replace(/\s+$/, '').slice(0, 20000) });
    }, 'dán', 'clipboard'));
    ctx.keys.register('ctrl+d', duplicate, { feature: 'clipboard', description: 'Nhân bản' });
    ctx.keys.register('delete', del, { feature: 'clipboard', description: 'Xóa đối tượng đã chọn' });
    ctx.keys.register('backspace', del, { feature: 'clipboard', description: 'Xóa đối tượng đã chọn' });
    ctx.commands.register('copy', copy, { feature: 'clipboard' });
    ctx.commands.register('paste', paste, { feature: 'clipboard' });
    ctx.commands.register('delete', del, { feature: 'clipboard' });

    function renderBar(el) {
      const objs = selected();
      const btn = (text, title, fn, cls = '') => h('button', { class: `btn small ${cls}`, type: 'button', title: t(title), text, onclick: ctx.guard(fn, title) });
      const sep = () => h('span', { class: 'opt-sep' });
      if (!objs.length) {
        if (ctx.isFeatureEnabled('lasso')) el.append(h('span', { class: 'opt-label', text: t('Kiểu chọn') }),
          ...[[false, 'Khung chữ nhật'], [true, 'Khoanh vùng tự do']].map(([v, l]) => h('button', { class: 'btn small' + (st.lasso === v ? ' on' : ''), type: 'button', dataset: { lasso: String(v) }, text: t(l), onclick: () => { st.lasso = v; ctx.tools.refreshOptions(); } })), sep());
        el.append(h('span', { class: 'opt-hint', text: t('Bấm vào đối tượng hoặc kéo để chọn vùng. Shift+bấm để chọn thêm.') }));
        if (ctx.isFeatureEnabled('clipboard') && st.clip.length) el.append(sep(), btn('📋 ' + t('Dán'), 'Dán', paste));
        return;
      }
      el.append(h('span', { class: 'opt-label', text: t('Đã chọn {n}', { n: objs.length }) }));
      if (ctx.isFeatureEnabled('align') && objs.some((o) => o.type === 'stroke')) el.append(sep(), btn(t('Căn dòng'), 'Căn dòng', alignLines));
      if (objs.length === 1 && objs[0].type === 'image' && ctx.commands.has('media.rotateImage')) el.append(sep(),
        btn('⟳ ' + t('Xoay 90°'), 'Xoay 90°', () => ctx.commands.execute('media.rotateImage', objs[0].id)),
        btn('✂ ' + t('Cắt ảnh'), 'Cắt ảnh', () => ctx.commands.execute('media.cropImage', objs[0].id)));
      // hình chụp từ ToánPad, bàn thí nghiệm… (data.source): mở lại đúng chỗ đã tạo
      if (objs.length === 1 && objs[0].data?.source) el.append(sep(), h('button', { class: 'btn small', type: 'button', dataset: { opensource: '' }, text: t('Mở lại ở {app}', { app: t(objs[0].data.source.app === 'lab' && objs[0].data.source.subj === 'stem' ? 'Thí nghiệm STEM' : { toanpad: 'ToánPad', lab: 'Thí nghiệm ảo', mophong: 'Mô phỏng', phantu: 'Cấu trúc phân tử' }[(window.MOPHONG && window.MOPHONG.find(objs[0].data.source)) ? 'mophong' : objs[0].data.source.app] || 'nơi tạo') }), onclick: () => ctx.bus.emit('content:open-source', { id: objs[0].id, source: objs[0].data.source }) }));
      if (ctx.isFeatureEnabled('stylebar')) {
        const op = objs[0].style.opacity ?? 1;
        const can = (k) => objs.some((o) => ctx.renderers.styles(o.type).includes(k));
        if (can('color')) el.append(sep(), h('span', { class: 'opt-label', text: t('Màu') }),
          ...COLORS.map((c) => h('button', { class: 'dot', type: 'button', style: `--c:${c}`, title: ui.colorName(c), 'aria-label': ui.colorName(c), onclick: ctx.guard(() => apply((o) => ctx.renderers.setColor(o, c), 'Đổi màu'), 'đổi màu', 'stylebar') })));
        // chỉ hiện nút có tác dụng với loại đang chọn
        if (can('width')) el.append(sep(), h('span', { class: 'opt-label', text: t('Nét') }),
          btn('−', 'Nét', () => apply((o) => { o.style.width = Math.max(1, (o.style.width || 3) / 1.4); }, 'Đổi nét')),
          btn('+', 'Nét', () => apply((o) => { o.style.width = Math.min(60, (o.style.width || 3) * 1.4); }, 'Đổi nét')));
        if (can('dash')) el.append(btn('┄', 'Nét đứt', () => apply((o) => { o.style.dash = o.style.dash ? null : [12, 8]; }, 'Nét đứt')));
        if (can('opacity')) el.append(sep(), h('label', { class: 'opt-label nm-mo', title: t('Độ mờ') }, t('Độ mờ') + ' ', h('input', { 'aria-label': t('Độ mờ'), type: 'range', min: '0.15', max: '1', step: '0.05', value: String(op), class: 'range',
            onchange: ctx.guard((e) => apply((o) => { o.style.opacity = Number(e.target.value); }, 'Độ mờ'), 'độ mờ', 'stylebar') })));
        el.append(sep(), btn('⤒', 'Lên trên', () => reorder(true)), btn('⤓', 'Xuống dưới', () => reorder(false)));
      }
      if (ctx.isFeatureEnabled('clipboard')) {
        el.append(sep(), btn('⧉', 'Sao chép', viaButton(copy)), btn('✂', 'Cắt', viaButton(cut)), btn('📋', 'Dán', paste), btn('⿻', 'Nhân bản', duplicate), btn('🗑', 'Xóa', del, 'danger'));
      }
    }

    // ===== F5. Hoàn tác / làm lại =====
    const draftN = () => (ctx.commands.has('pen.draftCount') ? ctx.commands.execute('pen.draftCount') || 0 : 0);
    const undo = () => (draftN() ? ctx.commands.execute('pen.undoDraft') : store.undo());
    const undoBtn = ui.addButton({ id: 'undo', icon: '↶', label: 'Hoàn tác', feature: 'history', shortcut: 'Ctrl+Z', onClick: () => undo() });
    const redoBtn = ui.addButton({ id: 'redo', icon: '↷', label: 'Làm lại', feature: 'history', shortcut: 'Ctrl+Y', onClick: () => store.redo() });
    const syncHistory = () => { undoBtn.setDisabled(!store.canUndo() && !draftN()); redoBtn.setDisabled(!store.canRedo()); };
    ctx.bus.on('doc:changed', syncHistory, { feature: 'history' });
    ctx.bus.on('draft:changed', syncHistory, { feature: 'history' });
    syncHistory();
    ctx.keys.register('ctrl+z', undo, { feature: 'history', description: 'Hoàn tác' });
    ctx.keys.register('ctrl+y', () => store.redo(), { feature: 'history', description: 'Làm lại' });
    ctx.keys.register('ctrl+shift+z', () => store.redo(), { feature: 'history', description: 'Làm lại' });
  },

  selfTest() {
    const box = { x: 0, y: 0, w: 100, h: 50 };
    const nb = resizeBox(box, 'se', { x: 200, y: 100 });
    const m = mapRect({ x: 50, y: 25, w: 10, h: 10 }, box, nb);
    const kept = resizeBox(box, 'se', { x: 300, y: 60 }, true);
    return [
      { name: 'Tìm tay nắm góc', pass: handleAt(box, { x: 99, y: 49 }, 4) === 'se' && handleAt(box, { x: 50, y: 25 }, 4) === null },
      { name: 'Đổi cỡ theo góc', pass: nb.w === 200 && nb.h === 100 && nb.x === 0 },
      { name: 'Đổi cỡ từ góc trên trái giữ góc đối', pass: (() => { const r = resizeBox(box, 'nw', { x: -50, y: -50 }); return r.x === -50 && r.x + r.w === 100; })() },
      { name: 'Ánh xạ đối tượng khi đổi cỡ', pass: m.x === 100 && m.y === 50 && m.w === 20 },
      { name: 'Giữ tỉ lệ khi giữ Shift', pass: Math.abs(kept.w / kept.h - 2) < 1e-9 },
    ];
  },
};
});
