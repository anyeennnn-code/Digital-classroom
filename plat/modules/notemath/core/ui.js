NM.def('core/ui', function (__req, __exp) {
/**
 * Giao diện dùng chung: thanh công cụ (nhóm theo module), panel, thanh tuỳ chọn công cụ,
 * thanh trạng thái, thông báo nổi, hộp thoại.
 * Nút/panel của module bị tắt sẽ tự ẩn khi refresh().
 */
/* Biểu tượng vẽ bằng SVG thay cho emoji (quy ước của BITEX EduHub: không dùng emoji trên giao diện).
   Chuỗi chữ chứa một trong các ký tự dưới đây được h() tự đổi thành hình vẽ; emoji khác (ví dụ sticker) giữ nguyên. */
const ICON_PATHS = {
  '📄': 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  '🧠': !__req('core/fonts').MOI ? 'M9 9h6v6H9zM2 3h5v4H2zM17 3h5v4h-5zM2 17h5v4H2zM17 17h5v4h-5zM9 10L7 7M15 10l2-3M9 14l-2 3M15 14l2 3' : 'M9 9.5h6v5H9zM2.5 4h5v4h-5zM16.5 4h5v4h-5zM2.5 16h5v4h-5zM16.5 16h5v4h-5zM7.5 6L10 9.5M16.5 6L14 9.5M7.5 18L10 14.5M16.5 18L14 14.5',
  '➕': 'M12 5v14M5 12h14',
  '🪣': 'M5 9l7-6 7 6-7 7zM19 13c1 2 2 3 2 4a2 2 0 0 1-4 0c0-1 1-2 2-4M5 9v3',
  '🩺': 'M3 12h4l2-5 4 10 2-5h6',
  '🧽': 'M15 4l5 5-9 9H6l-3-3zM9 10l5 5M6 18h14',
  '🧮': 'M6 3h12v18H6zM9 6h6v3H9zM9 13h.01M12 13h.01M15 13h.01M9 17h.01M12 17h.01M15 17h.01',
  '🚫': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM6 6l12 12',
  '🗂️': 'M3 7h7l2 2h9v10H3zM3 7V5h6l2 2',
  '🖼️': 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15 9h.01',
  '🖍️': 'M14 4l6 6-8 8H6v-6zM6 18l-2 2M11 7l6 6',
  '🔴': 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2M12 20v2M2 12h2M20 12h2',
  '📚': 'M4 4h4v16H4zM10 4h4v16h-4zM16 5l3-1 3 15-3 1z',
  '📑': 'M8 3h10v14H8zM5 6v15h11M11 7h4M11 11h4',
  '📈': 'M3 3v18h18M7 15l4-5 3 3 5-7',
  '📂': 'M3 6h6l2 2h8v3M3 6v13h15l3-8H7l-4 8',
  '💾': 'M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7',
  '🏞️': 'M3 4h18v16H3zM3 16l6-6 5 5 2-2 5 5M7 8h.01',
  '⭐': 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z',
  '⬇️': 'M12 4v11M7 10l5 5 5-5M5 20h14',
  '✒️': 'M4 20l2-6L16 4l4 4-10 10zM14 6l4 4M4 20l6-2',
  '✋': 'M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5a1.5 1.5 0 0 1 3 0v7M17 12V8a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-3-5a1.5 1.5 0 0 1 2.5-1.5L8 13',
  '⚙️': 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
  '📋': 'M8 4h8v3H8zM6 5H5v16h14V5h-1M9 12h6M9 16h6',
  '🗑': 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
  '📒': 'M6 3h12v18H6zM9 3v18M12 8h4',
  '⚠': 'M12 3l10 18H2zM12 10v5M12 18h.01',
  '✂': 'M6 6a2 2 0 1 0 0 .01M6 18a2 2 0 1 0 0 .01M8 7l12 10M8 17l12-10',
  '🤖': 'M5 8h14v11H5zM12 4v4M9 13h.01M15 13h.01M9.5 16.5h5M3 12v3M21 12v3',
  '⏺': 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  '📥': 'M6 3h8l4 4v6M14 3v4h4M6 3v18h7M17 15v6M14 18l3 3 3-3',
  '📏': 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
  '📴': 'M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01M3 3l18 18',
  '⤒': 'M4 21h16M6 16.500h12M12 13V3M8 7l4-4 4 4',
  '⤓': 'M4 3h16M6 7.500h12M12 11v10M8 17l4 4 4-4',
  '☝': 'M10 11V4a1.5 1.5 0 0 1 3 0v8M13 12h3a3 3 0 0 1 3 3v1a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.5-3L6 15a1.5 1.5 0 0 1 2.5-1.5L10 15',
};
/* biểu tượng công cụ cùng một kiểu nét (chỉ dùng cho nút trên thanh công cụ) */
const COLOR_NAMES = { '#1d2b53': 'Xanh đen', '#d62828': 'Đỏ', '#1f6feb': 'Xanh dương', '#2a9d3f': 'Xanh lá', '#7b2cbf': 'Tím', '#e8590c': 'Cam', '#ffe066': 'Vàng', '#8ce99a': 'Xanh lá nhạt', '#66d9e8': 'Xanh ngọc',
  '#ffd6d6': 'Hồng nhạt', '#fff3bf': 'Vàng nhạt', '#d3f9d8': 'Xanh lá nhạt', '#d0ebff': 'Xanh dương nhạt', '#e5dbff': 'Tím nhạt', '#dee2e6': 'Xám nhạt' };
const colorName = (c) => COLOR_NAMES[String(c).toLowerCase()] || c;
const TOOL_PATHS = !__req('core/fonts').MOI ? {} : {"┄": "M3 18L7.5 13.500M10.500 10.500L14 7M17 4.500L20 2M4 22h16", "✎": "M5 19l1-4L16 5l3 3L9 18zM14 7l3 3M12 21h1M16 21h1M20 21h.01", "𝐓": "M5 7V4h14v3M12 4v16M9 20h6", "↗": "M5 19L19 5M10 5h9v9", "⊞": "M4 4h16v16H4zM4 10h16M4 15h16M10 4v16", "⬚": "M5 3l14 8-6 2-3 6z", "↕": "M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4M3 12h5M16 12h5", "↶": "M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3", "↷": "M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3", "▦": "M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16", "⤢": "M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5", "−": "M5 12h14", "➖": "M5 12h14"};
const ICON_RE = new RegExp('(' + Object.keys(ICON_PATHS).map((k) => k.replace(/️/g, '')).join('|') + ')\\uFE0F?', 'g');
function svgIcon(ch) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', '1.1em'); svg.setAttribute('height', '1.1em');
  svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round'); svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('nm-ico');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', ICON_PATHS[ch] || ICON_PATHS[ch + '️'] || '');
  svg.append(path);
  return svg;
}
/** Đặt chữ cho một phần tử; ký tự biểu tượng trong ICON_PATHS được vẽ thành SVG. */
function setText(el, text) {
  const s = String(text);
  ICON_RE.lastIndex = 0;
  if (!ICON_RE.test(s)) { el.textContent = s; return; }
  el.textContent = '';
  for (const part of s.split(ICON_RE)) {
    if (!part) continue;
    const key = part.replace(/️/g, '');
    if (ICON_PATHS[key] || ICON_PATHS[key + '️']) el.append(svgIcon(key)); else el.append(document.createTextNode(part));
  }
}

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') setText(el, v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'string') el.style.cssText = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    if (c instanceof Node) el.append(c); else { const sp = document.createElement('span'); setText(sp, c); if (sp.childNodes.length === 1 && sp.firstChild.nodeType === 3) el.append(sp.firstChild); else el.append(...sp.childNodes); }
  }
  return el;
}

function createUI({ root, bus, i18n, settings, isActive, moduleName }) {
  const $ = (s) => root.querySelector(s);
  const toolbar = $('#nm-toolbar');
  const optionsBar = $('#nm-tool-options');
  const sides = { left: $('#nm-left-panels'), right: $('#nm-right-panels') };
  const barHosts = { top: $('#nm-bar-top'), bottom: $('#nm-bar-bottom') };
  const bars = [];
  const statusEl = $('#nm-status-right');
  const toastsEl = $('#nm-toasts');
  const t = (s, v) => i18n.t(s, v);

  const groups = new Map();
  const buttons = [];
  const panels = [];
  const statuses = new Map();
  let activeToolId = null;

  function groupEl(owner) {
    let g = groups.get(owner);
    if (!g) {
      const label = h('span', { class: 'tb-label' });
      const items = h('div', { class: 'tb-items' });
      const el = h('div', { class: 'tb-group', dataset: { module: owner } }, label, items);
      toolbar.append(el);
      g = { el, label, items };
      groups.set(owner, g);
    }
    return g;
  }

  function updateButton(b) {
    const hidden = settings.get('hiddenButtons') || [];
    const vis = isActive(b.owner, b.o.feature) && !hidden.includes(b.fullId) && !b.forceHidden;
    b.el.hidden = !vis;
    b.label.textContent = b.o.showLabel ? t(b.o.label || '') : '';
    b.el.title = t(b.o.title || b.o.label || '') + (b.o.shortcut ? ` (${b.o.shortcut})` : '');
    b.el.setAttribute('aria-label', t(b.o.label || b.o.title || b.o.id));
    b.el.classList.toggle('active', !!b.toolId && b.toolId === activeToolId);
  }

  function addButton(owner, o) {
    const icon = h('span', { class: 'tb-icon', text: o.icon || '•' });
    if (TOOL_PATHS[o.icon]) { icon.textContent = ''; const s = svgIcon('✋'); s.firstChild.setAttribute('d', TOOL_PATHS[o.icon]); icon.append(s); }
    const label = h('span', { class: 'tb-text' });
    const el = h('button', { class: 'tb-btn' + (o.wide ? ' wide' : ''), type: 'button', dataset: { id: `${owner}.${o.id}` } }, icon, label);
    if (o.onClick) el.addEventListener('click', (e) => o.onClick(e));
    groupEl(owner).items.append(el);
    const b = { fullId: `${owner}.${o.id}`, owner, o, el, label, toolId: o.toolId };
    buttons.push(b);
    updateButton(b);
    refreshGroups();
    return {
      el,
      setActive: (v) => el.classList.toggle('on', !!v),
      setDisabled: (v) => { el.disabled = !!v; },
      setIcon: (s) => { setText(icon, s); },
      setLabel: (s) => { b.o = { ...b.o, label: s }; updateButton(b); },
      setHidden: (v) => { b.forceHidden = !!v; updateButton(b); refreshGroups(); },
    };
  }

  function refreshGroups() {
    for (const [owner, g] of groups) {
      g.label.textContent = t(moduleName(owner));
      g.el.hidden = !buttons.some((b) => b.owner === owner && !b.el.hidden);
    }
    // thứ tự nhóm nút do người dùng sắp (mục 47); nhóm "Hệ thống" (core) luôn ở cuối
    const order = settings.get('toolbarOrder') || [];
    const owners = [...groups.keys()].filter((o) => o !== 'core');
    const rank = (o) => { const i = order.indexOf(o); return i < 0 ? order.length + owners.indexOf(o) : i; };
    const want = owners.sort((a, b) => rank(a) - rank(b)).concat(groups.has('core') ? ['core'] : []);
    const cur = [...toolbar.children].map((el) => el.dataset.module);
    if (want.join() !== cur.join()) for (const o of want) toolbar.append(groups.get(o).el);
  }

  function refresh() {
    for (const b of buttons) updateButton(b);
    for (const b of bars) b.refresh();
    refreshGroups();
    for (const p of panels) {
      p.setTitle(p.o.title);
      if (p.isOpen() && !isActive(p.owner, p.o.feature)) p.close();
    }
    for (const s of statuses.values()) {
      setText(s.el, t(s.text));
      s.el.title = t(s.title);
      s.el.hidden = !isActive(s.owner, s.feature) || !s.text;
    }
  }

  /** Thanh ngang trên (dưới thanh tab trình duyệt) hoặc dưới trang: module tự vẽ nội dung trong render(el). Ẩn khi tính năng tắt hoặc render trả false. */
  function addBar(owner, o) {
    const host = barHosts[o.side || 'bottom'];
    const el = h('div', { class: 'nm-bar-part', dataset: { bar: `${owner}.${o.id}` }, style: 'display:flex;gap:2px;align-items:stretch' });
    if (host) host.append(el);
    const b = {
      owner, o, el,
      refresh() {
        const on = isActive(owner, o.feature) && o.render(el) !== false;
        el.hidden = !on;
        const side = o.side || 'bottom';
        if (host) host.hidden = !bars.some((x) => (x.o.side || 'bottom') === side && !x.el.hidden);
      },
    };
    bars.push(b);
    b.refresh();
    return { el, refresh: () => b.refresh() };
  }

  function addPanel(owner, o) {
    const side = o.side || 'right';
    const body = h('div', { class: 'panel-body' });
    const title = h('h3', { text: t(o.title) });
    const closeBtn = h('button', { class: 'icon-btn', type: 'button', title: t('Đóng'), text: '×' });
    const el = h('section', { class: `panel panel-${side}`, hidden: true, dataset: { panel: `${owner}.${o.id}` } },
      h('header', { class: 'panel-head' }, title, closeBtn), body);
    if (o.width) el.style.width = o.width + 'px';
    sides[side].append(el);
    let rendered = false;
    const updateSide = () => sides[side].classList.toggle('has-open', panels.some((p) => p.side === side && p.isOpen()));
    const api = {
      owner, o, el, body, side,
      isOpen: () => !el.hidden,
      open() {
        if (!isActive(owner, o.feature)) return;
        if (side === 'right') for (const p of panels) if (p !== api && p.side === 'right') p.close();
        if (!rendered) { rendered = true; o.render?.(body, api); }
        el.hidden = false;
        updateSide();
        o.onOpen?.(body, api);
        bus.emit('panel:toggled', { id: `${owner}.${o.id}`, open: true });
      },
      close() {
        if (el.hidden) return;
        el.hidden = true;
        updateSide();
        o.onClose?.();
        bus.emit('panel:toggled', { id: `${owner}.${o.id}`, open: false });
      },
      toggle() { api.isOpen() ? api.close() : api.open(); },
      setTitle(s) { title.textContent = t(s); },
      rerender() { body.innerHTML = ''; rendered = true; o.render?.(body, api); },
    };
    closeBtn.addEventListener('click', () => api.close());
    panels.push(api);
    return api;
  }

  function setToolOptions(tool) {
    optionsBar.innerHTML = '';
    if (tool?.renderOptions) tool.renderOptions(optionsBar);
    optionsBar.hidden = optionsBar.childElementCount === 0;
  }

  function setActiveTool(id) {
    activeToolId = id;
    for (const b of buttons) b.el.classList.toggle('active', !!b.toolId && b.toolId === id);
  }

  function toast(msg, type = 'info', timeout = 2600) {
    const el = h('div', { class: `toast ${type}`, role: 'status', text: t(msg) });
    toastsEl.append(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, timeout);
  }

  function dialog({ title, message, fields = [], okText = 'OK', cancelText = 'Hủy', wide = false, content, after, setup, validate } = {}) {
    return new Promise((resolve) => {
      const dlg = h('dialog', { class: 'nr-dialog' + (wide ? ' wide' : ''), 'data-noi18n': '' });
      const form = h('form', { method: 'dialog' });
      form.append(h('h3', { text: t(title || '') }));
      if (message) form.append(h('p', { class: 'dlg-msg', text: t(message) }));
      if (content) form.append(content);
      const inputs = {};
      const values = () => { const v = {}; for (const [k, i] of Object.entries(inputs)) v[k] = i.type === 'checkbox' ? i.checked : i.type === 'number' ? (i.value === '' ? null : Number(i.value)) : i.value; return v; };
      for (const f of fields) {
        let input;
        if (f.type === 'select') {
          input = h('select', { name: f.name }, f.options.map((op) => h('option', { value: op.value, text: t(op.label) })));
          input.value = f.value ?? f.options[0]?.value ?? '';
        } else if (f.type === 'textarea') {
          input = h('textarea', { name: f.name, rows: String(f.rows || 4) });
          input.value = f.value ?? '';
        } else if (f.type === 'checkbox') {
          input = h('input', { type: 'checkbox', name: f.name });
          input.checked = !!f.value;
        } else {
          input = h('input', { type: f.type || 'text', name: f.name, step: f.type === 'number' ? 'any' : null, autocomplete: 'off' });
          input.value = f.value ?? '';
        }
        if (f.placeholder) input.placeholder = t(f.placeholder);
        inputs[f.name] = input;
        form.append(h('label', { class: 'field' + (f.type === 'checkbox' ? ' check' : '') }, h('span', { text: t(f.label || f.name) }), input,
          f.hint ? h('small', { class: 'hint', text: t(f.hint) }) : null));
      }
      if (after) form.append(after);
      // validate(giá trị) trả về câu báo lỗi: hộp thoại giữ nguyên để sửa
      const errEl = h('p', { class: 'dlg-err', role: 'alert', hidden: true });
      form.append(errEl);
      if (validate) form.addEventListener('submit', (e) => {
        if (e.submitter && e.submitter.value === 'cancel') return;
        const m = validate(values()); if (!m) return;
        e.preventDefault(); errEl.textContent = t(m); errEl.hidden = false;
      });
      // nút OK đặt trước trong DOM để phím Enter = OK (hiển thị đảo bằng CSS)
      const actions = h('div', { class: 'dlg-actions' },
        h('button', { type: 'submit', value: 'ok', class: 'btn primary', text: t(okText) }),
        cancelText ? h('button', { type: 'submit', value: 'cancel', class: 'btn', text: t(cancelText), formnovalidate: true }) : null);
      form.append(actions);
      dlg.append(form);
      document.body.append(dlg);
      dlg.addEventListener('close', () => {
        const ok = dlg.returnValue === 'ok';
        const vals = values();
        dlg.remove();
        resolve(ok ? vals : null);
      });
      setup?.({ form, inputs });
      dlg.showModal();
      const first = Object.values(inputs)[0];
      if (first) { first.focus(); first.select?.(); }
    });
  }

  /** Biểu tượng của nút (hình nét như trên thanh công cụ) để dùng ở danh sách, bảng. */
  function iconEl(icon) {
    const el = h('span', { class: 'tb-icon', 'aria-hidden': 'true', text: icon || '' }), p = TOOL_PATHS[icon] || TOOL_PATHS[icon + '\uFE0F'];
    if (p) { el.textContent = ''; const s = svgIcon('✋'); s.firstChild.setAttribute('d', p); el.append(s); }
    return el;
  }
  const confirm = (message, okText = 'Đồng ý') => dialog({ title: 'Xác nhận', message, okText }).then((v) => !!v);

  function setStatus(owner, key, { text = '', title = '', onClick = null, feature, ok = false } = {}) {
    const k = `${owner}.${key}`;
    let s = statuses.get(k);
    if (!s) {
      const el = h('button', { class: 'status-item', type: 'button' });
      el.addEventListener('click', () => s.onClick?.());
      statusEl.append(el);
      s = { el, owner, feature };
      statuses.set(k, s);
    }
    s.onClick = onClick;
    s.feature = feature;
    s.text = text;
    s.title = title;
    setText(s.el, t(text));
    s.el.title = t(title);
    s.el.classList.toggle('clickable', !!onClick);
    s.el.classList.toggle('st-ok', !!ok);   // tin “mọi thứ bình thường”: màn hẹp thì ẩn để nhường chỗ cho tên sổ, số trang
    s.el.hidden = !isActive(owner, feature) || !text;
  }

  return {
    h, addButton, addPanel, addBar, refresh, listGroups: () => [...groups.keys()].filter((o) => o !== 'core').map((o) => ({ owner: o, name: t(moduleName(o)) })), setToolOptions, setActiveTool, toast, dialog, confirm, setStatus,
    listButtons: () => buttons.map((b) => ({ id: b.fullId, owner: b.owner, icon: b.o.icon, label: t(b.o.label || b.o.title || b.o.id), module: t(moduleName(b.owner)) })),
    forModule(owner, hp) {
      const g = (fn, where, feature) => (fn ? hp.guard(fn, where, feature) : fn);
      return {
        h,
        addButton: (o) => addButton(owner, { ...o, onClick: g(o.onClick, `nút ${o.id}`, o.feature) }),
        addPanel: (o) => addPanel(owner, { ...o, render: g(o.render, `panel ${o.id}`, o.feature), onOpen: g(o.onOpen, `mở panel ${o.id}`, o.feature) }),
        addBar: (o) => addBar(owner, { ...o, render: g(o.render, `thanh ${o.id}`, o.feature) }),
        setStatus: (key, o = {}) => setStatus(owner, key, { ...o, onClick: g(o.onClick, `trạng thái ${key}`, o.feature) }),
        toast, dialog, confirm, iconEl, colorName: (c) => t(colorName(c)),
        listButtons: () => buttons.map((b) => ({ id: b.fullId, owner: b.owner, icon: b.o.icon, label: t(b.o.label || b.o.title || b.o.id), module: t(moduleName(b.owner)) })),
        listGroups: () => [...groups.keys()].filter((o) => o !== 'core').map((o) => ({ owner: o, name: t(moduleName(o)) })),
      };
    },
  };
}
Object.assign(__exp, { h, colorName, createUI, setText, svgIcon });
});
