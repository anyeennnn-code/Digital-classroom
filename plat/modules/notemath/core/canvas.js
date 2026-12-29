NM.def('core/canvas', function (__req, __exp) {
const { toolArt } = __req('core/pointer'), { MOI, loadFonts } = __req('core/fonts');
/**
 * Bề mặt vẽ: hiển thị trang hiện tại, chuyển toạ độ màn hình ↔ trang,
 * phân phối thao tác chuột/bút/cảm ứng tới công cụ đang dùng.
 * Thu phóng/cuộn cơ bản có sẵn ở lõi (lăn chuột, giữ Space hoặc nút giữa để kéo trang).
 */
const { PAGE_W, PAGE_H, pageSize } = __req('core/objects');
const dims = (doc) => pageSize(doc && doc.paper);

function createCanvas({ canvasEl, stageEl, store, bus, renderers, tools, settings }) {
  const g = canvasEl.getContext('2d');
  let dpr = 1, cssW = 0, cssH = 0;
  let view = { zoom: 0.7, panX: 30, panY: 20 };
  let raf = 0;
  let pointer = null;
  let spaceDown = false;
  let fitted = false;

  const clampZoom = (z) => Math.min(8, Math.max(0.1, z));

  function invalidate() {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; render(); });
  }

  function resize() {
    const r = stageEl.getBoundingClientRect();
    cssW = r.width; cssH = r.height;
    dpr = window.devicePixelRatio || 1;
    // đặt lại width / height xóa sạch bảng vẽ: chỉ đặt khi cỡ thật sự đổi
    const nw = Math.max(1, Math.round(cssW * dpr)), nh = Math.max(1, Math.round(cssH * dpr));
    if (canvasEl.width !== nw) canvasEl.width = nw;
    if (canvasEl.height !== nh) canvasEl.height = nh;
    canvasEl.style.width = cssW + 'px';
    canvasEl.style.height = cssH + 'px';
    if (!fitted && cssW > 0) { fitted = true; fitWidth(); } else clampView();
    invalidate();
  }

  function drawPage(x, pageIndex, exporting, opts = {}) {
    const doc = store.getDoc();
    const page = doc.pages[pageIndex];
    if (!page) return;
    const { W, H } = dims(doc);
    const env = { doc, page, pageIndex, view, exporting, W, H };
    const layers = renderers.layers();
    x.save();
    // opts.transparent: ảnh không nền (bỏ màu giấy và lớp nền như dòng kẻ, lưới, ảnh nền trang)
    if (!opts.transparent) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); }
    x.beginPath();
    x.rect(0, 0, W, H);
    x.clip();
    if (!opts.noLayers && !opts.transparent) for (const L of layers) if (L.order < 0) renderers.drawLayer(x, L, env);
    for (const o of page.objects) if (!opts.skip || !opts.skip(o)) renderers.drawObject(x, o, env);
    x.restore();
    if (!exporting) {
      for (const L of layers) if (L.order >= 0) renderers.drawLayer(x, L, env);
      const t = tools.getActive();
      if (t?.drawOverlay) { x.save(); t.drawOverlay(x, env); x.restore(); }
    }
  }

  function render() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvasEl.width, canvasEl.height);
    const z = view.zoom * dpr;
    g.setTransform(z, 0, 0, z, view.panX * dpr, view.panY * dpr);
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.22)';
    g.shadowBlur = 16 * dpr;
    g.shadowOffsetY = 3 * dpr;
    g.fillStyle = '#fff';
    const D = dims(store.getDoc());
    g.fillRect(0, 0, D.W, D.H);
    g.restore();
    drawPage(g, store.currentPageIndex(), false);
  }

  /** Vẽ một trang ra canvas riêng (xuất PNG/PDF, ảnh nhỏ). Không gồm lớp phủ công cụ. */
  /** opts.noLayers: bỏ lớp nền (giấy, ảnh nền); opts.skip(o): bỏ đối tượng (dùng khi tô vùng kín). */
  function renderPage(index, scale = 1, opts = {}) {
    const c = document.createElement('canvas');
    const D = dims(store.getDoc());
    c.width = Math.max(1, Math.round(D.W * scale));
    c.height = Math.max(1, Math.round(D.H * scale));
    const x = c.getContext('2d');
    x.scale(scale, scale);
    drawPage(x, index, true, opts);
    return c;
  }

  function screenToPage(clientX, clientY) {
    const r = canvasEl.getBoundingClientRect();
    return { x: (clientX - r.left - view.panX) / view.zoom, y: (clientY - r.top - view.panY) / view.zoom };
  }

  /** Giữ trang cố định trong khung nhìn: trang lọt vừa thì nằm giữa (đầu trang, chân trang, hai lề không xê dịch);
   * trang lớn hơn khung (đang phóng to) thì chỉ cuộn trong phạm vi trang, mép trang luôn cách mép khung một khoảng M. */
  const MARGIN = 24;
  function clampView() {
    if (!cssW || !cssH) return;
    const D = dims(store.getDoc()), z = view.zoom, pw = D.W * z, ph = D.H * z;
    const fix = (pan, size, box) => size + 2 * MARGIN <= box ? (box - size) / 2 : Math.min(MARGIN, Math.max(box - size - MARGIN, pan));
    view.panX = fix(view.panX, pw, cssW);
    view.panY = fix(view.panY, ph, cssH);
  }
  function setView(v) {
    view = { ...view, ...v };
    view.zoom = clampZoom(view.zoom);
    clampView();
    invalidate();
    bus.emit('view:changed', { ...view });
  }

  /** Phóng theo hệ số f quanh điểm (sx, sy) tính theo pixel trong khung vẽ. */
  function zoomAt(f, sx = cssW / 2, sy = cssH / 2) {
    const nz = clampZoom(view.zoom * f);
    const px = (sx - view.panX) / view.zoom, py = (sy - view.panY) / view.zoom;
    setView({ zoom: nz, panX: sx - px * nz, panY: sy - py * nz });
  }

  function fitWidth() {
    const w = cssW || stageEl.clientWidth || 800;
    const D = dims(store.getDoc());
    const zoom = clampZoom(Math.min((w - 48) / D.W, 1.5));
    setView({ zoom, panX: (w - D.W * zoom) / 2, panY: 24 });
  }

  function viewCenter() {
    const r = canvasEl.getBoundingClientRect();
    const p = screenToPage(r.left + cssW / 2, r.top + cssH / 2);
    const D = dims(store.getDoc());
    return { x: Math.min(D.W - 50, Math.max(50, p.x)), y: Math.min(D.H - 50, Math.max(50, p.y)) };
  }

  /** Cuộn khung nhìn để thấy cả khung b (tọa độ trang); đã thấy thì giữ nguyên. */
  function reveal(b) {
    const a = screenToPage(canvasEl.getBoundingClientRect().left, canvasEl.getBoundingClientRect().top);
    const z = view.zoom, vw = cssW / z, vh = cssH / z;
    if (!vw || !vh || (b.x >= a.x && b.y >= a.y && b.x + b.w <= a.x + vw && b.y + b.h <= a.y + vh)) return;
    const panX = b.w * z > cssW ? 24 - b.x * z : cssW / 2 - (b.x + b.w / 2) * z;
    const panY = b.h * z > cssH ? 24 - b.y * z : cssH / 2 - (b.y + b.h / 2) * z;
    setView({ panX, panY });
  }

  if (MOI) loadFonts().then(() => invalidate()); if (document.fonts?.addEventListener) document.fonts.addEventListener('loadingdone', () => invalidate());
  function updateCursor() {
    if (pointer?.mode === 'pan') canvasEl.style.cursor = 'grabbing';
    else if (spaceDown) canvasEl.style.cursor = 'grab';
    else { const tl = tools.getActive(), a = artOf(tl); curKey = a ? a.key : ''; canvasEl.style.cursor = a ? `url("data:image/svg+xml,${encodeURIComponent(a.svg)}") ${a.x} ${a.y}, ${tl.cursor === 'none' ? 'crosshair' : tl.cursor}` : tl?.cursor || 'default'; }
  }
  /* hình công cụ: tip() trả null khi rê trên vật có thể chọn thì dùng con trỏ thường */
  let curKey = '';
  function artOf(tl) { if (!MOI || !tl) return null; let tip = {}; try { tip = tl.tip ? tl.tip() : {}; } catch (e) { tip = {}; } return tip ? toolArt(tl.id, tip) : null; }
  /* bút cảm ứng, ngón tay không có con trỏ: hình công cụ đi theo điểm chạm */
  const tipEl = document.createElement('div'); tipEl.className = 'nm-tip'; tipEl.hidden = true; tipEl.setAttribute('aria-hidden', 'true'); let tipKey = '', tipT = 0;
  function showTip(e) {
    if (!MOI) return;
    if (e.pointerType === 'mouse' || pointer?.mode === 'pan' || pointer?.mode === 'pinch') { tipEl.hidden = true; return; }
    const a = artOf(tools.getActive()); if (!a) { tipEl.hidden = true; return; }
    const host = canvasEl.parentElement; if (tipEl.parentElement !== host) host.appendChild(tipEl);
    if (tipKey !== a.key) { tipKey = a.key; tipEl.innerHTML = a.svg; }
    const r = host.getBoundingClientRect(); tipEl.style.transform = `translate(${e.clientX - r.left - a.x}px,${e.clientY - r.top - a.y}px)`; tipEl.hidden = false; clearTimeout(tipT);
  }
  const hideTip = () => { clearTimeout(tipT); tipT = setTimeout(() => { tipEl.hidden = true; }, 260); };
  canvasEl.addEventListener('pointerdown', (e) => setTimeout(() => { if (pointer) showTip(e); }, 0)); canvasEl.addEventListener('pointermove', showTip);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => canvasEl.addEventListener(n, hideTip));

  // ---------- thao tác ----------
  const pt = (e) => screenToPage(e.clientX, e.clientY);
  // "Tay cầm" của module (vd. thước, compa nằm trên trang): bấm trúng thì tay cầm nhận thao tác thay cho công cụ đang dùng.
  // g.hit(p, e) → { onDown?, onMove, onUp, onCancel? } | null ; g.cursor(p) → kiểu con trỏ khi rê qua | null.
  const grabbers = [];
  function grabAt(p, e) {
    for (let i = grabbers.length - 1; i >= 0; i--) {
      try { const hd = grabbers[i].hit(p, e); if (hd) return hd; } catch (err) { console.error(err); }
    }
    return null;
  }
  function grabCursor(p) {
    for (let i = grabbers.length - 1; i >= 0; i--) {
      try { const c = grabbers[i].cursor?.(p); if (c) return c; } catch (err) { console.error(err); }
    }
    return null;
  }

  // ---------- cảm ứng & bút (iPad, Android, màn hình cảm ứng) ----------
  // touchMode: 'auto' (mặc định: chưa thấy bút → ngón tay vẽ; đã dùng bút → ngón tay chỉ cuộn = chống chạm lòng bàn tay)
  //            'draw' (ngón tay luôn vẽ) · 'scroll' (ngón tay luôn cuộn / thu phóng)
  const touches = new Map(); // pointerId → {x, y}
  let penSeen = false;
  let pinch = null;
  const touchScrolls = () => {
    const m = settings?.get('touchMode') || 'auto';
    return m === 'scroll' || (m === 'auto' && penSeen);
  };
  const rel = (x, y) => { const r = canvasEl.getBoundingClientRect(); return { x: x - r.left, y: y - r.top }; };

  function startPinch() {
    const [a, b] = [...touches.values()];
    const m = rel((a.x + b.x) / 2, (a.y + b.y) / 2);
    pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, page: { x: (m.x - view.panX) / view.zoom, y: (m.y - view.panY) / view.zoom }, z0: view.zoom };
  }
  function updatePinch() {
    if (!pinch || touches.size < 2) return;
    const [a, b] = [...touches.values()];
    const m = rel((a.x + b.x) / 2, (a.y + b.y) / 2);
    const zoom = clampZoom(pinch.z0 * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.d0));
    setView({ zoom, panX: m.x - pinch.page.x * zoom, panY: m.y - pinch.page.y * zoom });
  }
  function cancelTool(e) {
    if (pointer?.mode === 'tool') pointer.tool.onCancel?.(pt(e), e);
    pointer = null;
  }

  canvasEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'pen') penSeen = true;
    if (e.pointerType === 'touch') {
      if (pointer?.type === 'pen') return; // đang viết bằng bút → bỏ qua lòng bàn tay
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) { cancelTool(e); startPinch(); pointer = { mode: 'pinch' }; invalidate(); return; }
      if (touches.size > 2 || pointer) return;
      if (touchScrolls()) {
        pointer = { id: e.pointerId, type: 'touch', mode: 'pan', sx: e.clientX, sy: e.clientY, px: view.panX, py: view.panY };
        return;
      }
    } else if (pointer?.type === 'touch') {
      cancelTool(e); // bút chạm màn hình khi lòng bàn tay đang "vẽ" → huỷ nét của lòng bàn tay
      touches.clear();
    }
    if (pointer) return;
    try { canvasEl.setPointerCapture?.(e.pointerId); } catch { /* con trỏ không hỗ trợ capture */ }
    if (e.button === 1 || spaceDown) {
      pointer = { id: e.pointerId, type: e.pointerType, mode: 'pan', sx: e.clientX, sy: e.clientY, px: view.panX, py: view.panY };
      updateCursor();
      e.preventDefault();
      return;
    }
    if (e.button !== 0) return;
    const grab = grabAt(pt(e), e);
    if (grab) { pointer = { id: e.pointerId, type: e.pointerType, mode: 'tool', tool: grab }; grab.onDown?.(pt(e), e); invalidate(); return; }
    const t = tools.getActive();
    if (!t) return;
    pointer = { id: e.pointerId, type: e.pointerType, mode: 'tool', tool: t };
    t.onDown?.(pt(e), e);
    invalidate();
  });

  canvasEl.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && touches.has(e.pointerId)) {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointer?.mode === 'pinch') { updatePinch(); return; }
    }
    if (!pointer) {
      const gc = grabbers.length ? grabCursor(pt(e)) : null;
      if (gc) { canvasEl.style.cursor = gc; return; }
      tools.getActive()?.onHover?.(pt(e), e);
      if (grabbers.length || (artOf(tools.getActive())?.key || '') !== curKey) updateCursor(); return;
    }
    if (e.pointerId !== pointer.id) return;
    if (pointer.mode === 'pan') {
      setView({ panX: pointer.px + e.clientX - pointer.sx, panY: pointer.py + e.clientY - pointer.sy });
      return;
    }
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ce of evs.length ? evs : [e]) pointer.tool.onMove?.(pt(ce), ce);
    invalidate();
  });

  const end = (e) => {
    if (e.pointerType === 'touch') touches.delete(e.pointerId);
    if (pointer?.mode === 'pinch') {
      if (touches.size < 2) { pinch = null; pointer = null; }
      return;
    }
    if (!pointer || e.pointerId !== pointer.id) return;
    const p = pointer;
    pointer = null;
    if (p.mode === 'tool') {
      if (e.type === 'pointercancel') p.tool.onCancel?.(pt(e), e);
      else p.tool.onUp?.(pt(e), e);
    }
    updateCursor();
    invalidate();
  };
  canvasEl.addEventListener('pointerup', end);
  canvasEl.addEventListener('pointercancel', end);
  canvasEl.addEventListener('dblclick', (e) => tools.getActive()?.onDoubleClick?.(pt(e), e));
  canvasEl.addEventListener('contextmenu', (e) => e.preventDefault());

  canvasEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = canvasEl.getBoundingClientRect();
    const evt = { event: e, point: pt(e), screen: { x: e.clientX - r.left, y: e.clientY - r.top }, handled: false };
    bus.emit('canvas:wheel', evt, 'core');
    if (!evt.handled) {
      setView({ panX: view.panX - (e.shiftKey ? e.deltaY : e.deltaX), panY: view.panY - (e.shiftKey ? 0 : e.deltaY) });
    }
  }, { passive: false });

  const editable = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !editable(e.target) && !spaceDown) { spaceDown = true; updateCursor(); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') { spaceDown = false; updateCursor(); }
  });

  new ResizeObserver(resize).observe(stageEl);
  bus.on('doc:changed', () => { clampView(); invalidate(); }, 'core');
  bus.on('doc:replaced', () => { clampView(); invalidate(); }, 'core');
  bus.on('ui:changed', invalidate, 'core');
  bus.on('modules:changed', invalidate, 'core');
  bus.on('tool:activated', () => { updateCursor(); invalidate(); }, 'core');

  const api = {
    invalidate, render, renderPage, screenToPage, setView, zoomAt, fitWidth, viewCenter, reveal, resize,
    getView: () => ({ ...view }),
    penSeen: () => penSeen,
    element: canvasEl,
    PAGE_W, PAGE_H, size: () => dims(store.getDoc()),
    addGrabber: (g) => { grabbers.push(g); return () => { const i = grabbers.indexOf(g); if (i >= 0) grabbers.splice(i, 1); }; },
  };
  api.forModule = () => api;
  return api;
}
Object.assign(__exp, { createCanvas });
});
