NM.def('modules/settings/index', function (__req, __exp) {
/**
 * MODULE: Cài đặt (Phần H — mục 46, 47, 50)
 * Chỉ là giao diện cho dịch vụ settings của lõi: các module khác đọc settings trực tiếp từ lõi,
 * nên tắt module này KHÔNG làm mất các cài đặt đã chọn.
 */
const EN = {
  'Cài đặt': 'Settings', 'Tự động lưu': 'Autosave', 'Ngôn ngữ': 'Language', 'Giao diện': 'Appearance',
  'Sáng': 'Light', 'Tối': 'Dark', 'Theo hệ thống': 'System', 'Môn dạy & thanh công cụ': 'Subject & toolbar',
  'Phím tắt': 'Keyboard shortcuts', 'Tự lưu sổ vào thư viện khi đang viết (cần phân hệ Thư viện).': 'Save the notebook to the library while you write (needs the Library part).', 'Đã khôi phục cài đặt mặc định': 'Settings are back to defaults',
  'Môn dạy': 'Subject', 'Tất cả công cụ': 'All tools', 'Toán': 'Math', 'Vật lí / Hóa học': 'Physics / Chemistry',
  'Ngữ văn / Xã hội': 'Literature / Social', 'Tối giản': 'Minimal', 'Hiện / ẩn từng nút:': 'Show / hide each button:',
  'Khôi phục mặc định': 'Reset to defaults', 'Khôi phục mọi cài đặt về mặc định?': 'Reset all settings to defaults?',
  'Bút cảm ứng & ngón tay': 'Stylus & touch', 'Ngón tay trên trang': 'Finger on the page',
  'Tự động (có bút thì ngón tay cuộn)': 'Auto (finger scrolls once a stylus is used)', 'Ngón tay vẽ': 'Finger draws', 'Ngón tay cuộn / thu phóng': 'Finger scrolls / zooms',
  'Nét đậm nhạt theo lực nhấn bút': 'Pressure-sensitive stroke width', 'Hai ngón tay luôn dùng để thu phóng và kéo trang.': 'Two fingers always pinch-zoom and pan.',
  '☝ Ngón tay: vẽ': '☝ Finger: draw', '☝ Ngón tay: cuộn': '☝ Finger: scroll', '☝ Ngón tay: tự động': '☝ Finger: auto', 'Bấm để đổi chế độ ngón tay': 'Tap to change finger mode',
  'Thứ tự nhóm nút (kéo thả hoặc bấm ▲ ▼):': 'Toolbar group order (drag, or use ▲ ▼):', 'Thứ tự mặc định': 'Default order', 'Lên': 'Up', 'Xuống': 'Down', 'Tổ hợp': 'Keys', 'Chức năng': 'Action', 'Nhóm': 'Group',
};

// Môn dạy → danh sách nút bị ẩn (theo id nút; module không tồn tại thì bỏ qua)
const SUBJECT_PRESETS = {
  all: [],
  math: ['media.sticker'],
  science: [],
  literature: ['shapes.fill'],
  minimal: ['notebook.paper', 'notebook.zoom-out', 'notebook.zoom-in', 'notebook.fit', 'notebook.hand', 'pen.dashed', 'pen.laser',
    'shapes.line', 'shapes.fill', 'media.sticker', 'media.background', 'media.remove-bg', 'media.png'],
};

const TOUCH_MODES = [['auto', 'Tự động (có bút thì ngón tay cuộn)'], ['draw', 'Ngón tay vẽ'], ['scroll', 'Ngón tay cuộn / thu phóng']];

const fmtCombo = (c) => {
  const TENPHIM = { arrowleft: '←', arrowright: '→', arrowup: '↑', arrowdown: '↓', escape: 'Esc', pagedown: 'Page Down', pageup: 'Page Up', enter: 'Enter', delete: 'Delete', backspace: 'Backspace' };
  const parts = c.endsWith('++') ? [...c.slice(0, -2).split('+'), '+'] : c.split('+');
  return parts.filter(Boolean).map((k) => TENPHIM[k] || (k.length === 1 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1))).join(' + ');
};

__exp.default = {
  id: 'settings',
  name: 'Cài đặt',
  version: '1.1.0',
  description: 'Tự động lưu, ngôn ngữ, giao diện sáng/tối, môn dạy & tùy biến thanh công cụ, bảng phím tắt, bút cảm ứng & ngón tay.',
  features: [
    { id: 'autosave', name: 'Tự động lưu', description: 'Bật/tắt tự động lưu sổ vào thư viện khi đang viết.' },
    { id: 'language', name: 'Ngôn ngữ', description: 'Tiếng Việt / English cho toàn bộ giao diện.' },
    { id: 'theme', name: 'Giao diện sáng / tối', description: 'Sáng, tối hoặc theo hệ thống.' },
    { id: 'toolbar', name: 'Môn dạy & thanh công cụ', description: 'Chọn môn dạy để gợi ý bộ công cụ; ẩn/hiện từng nút trên thanh.' },
    { id: 'shortcuts', name: 'Bảng phím tắt', description: 'Danh sách mọi phím tắt đang dùng được.' },
    { id: 'input', name: 'Bút cảm ứng & ngón tay', description: 'Ngón tay vẽ hay cuộn trang, chống chạm lòng bàn tay, nét theo lực nhấn bút (iPad, Android, màn hình cảm ứng).' },
  ],

  init(ctx) {
    const { ui, t, settings } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });

    // F3 áp dụng ngay khi khởi động
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const origTheme = document.documentElement.getAttribute('data-theme');
    const applyTheme = ctx.guard(() => {
      // BITEX EduHub mặc định theo giao diện của hệ thống (hoặc của claude.ai); chỉ đặt data-theme khi người dùng chọn hẳn Sáng/Tối.
      const v = settings.get('theme') || 'system', root = document.documentElement;
      // Trong BITEX EduHub: giao diện là lựa chọn chung (nút Tự động / Sáng / Tối ở thanh phân hệ, window.THEME).
      if (window.THEME) { if (THEME.get() !== v) THEME.set(v); return; }
      if (v === 'system') { if (root.dataset.nmTheme) { if (origTheme == null) root.removeAttribute('data-theme'); else root.dataset.theme = origTheme; delete root.dataset.nmTheme; } }
      else { root.dataset.theme = v; root.dataset.nmTheme = '1'; }
    }, 'áp dụng giao diện', 'theme');
    if (window.THEME) {
      if ((settings.get('theme') || 'system') !== THEME.get()) settings.set('theme', THEME.get());
      THEME.on((v) => { if (settings.get('theme') !== v) settings.set('theme', v); });
    }
    applyTheme();
    mq?.addEventListener?.('change', applyTheme);
    document.documentElement.lang = settings.get('language') || 'vi';

    const panel = ui.addPanel({ id: 'settings', title: 'Cài đặt', side: 'right', width: 400, render: (b) => { bodyEl = b; }, onOpen: () => renderBody() });
    let bodyEl = null;
    ui.addButton({ id: 'settings', icon: '⚙️', label: 'Cài đặt', onClick: () => panel.toggle() });
    ctx.bus.on('settings:changed', ({ key }) => {
      if (key === 'theme' || key === '*') applyTheme();
      if (key === 'language' || key === '*') document.documentElement.lang = settings.get('language');
      if (panel.isOpen() && key !== 'disabledModules' && key !== 'disabledFeatures') renderBody();
    });
    ctx.bus.on('modules:changed', () => { if (panel.isOpen()) renderBody(); });

    const section = (title, ...children) => h('section', { class: 'set-section' }, h('h4', { text: t(title) }), ...children);

    function renderBody() {
      if (!bodyEl) return;
      const parts = [];
      // ===== F1. Tự động lưu =====
      if (ctx.isFeatureEnabled('autosave')) {
        parts.push(section('Tự động lưu', h('label', { class: 'check' },
          h('input', { type: 'checkbox', checked: !!settings.get('autosave'), onchange: (e) => settings.set('autosave', e.target.checked) }),
          h('span', { text: t('Tự lưu sổ vào thư viện khi đang viết (cần phân hệ Thư viện).') }))));
      }
      // ===== F2. Ngôn ngữ =====
      if (ctx.isFeatureEnabled('language')) {
        const sel = h('select', { class: 'input', onchange: (e) => settings.set('language', e.target.value) },
          h('option', { value: 'vi', text: 'Tiếng Việt' }), h('option', { value: 'en', text: 'English' }));
        sel.value = settings.get('language') || 'vi';
        parts.push(section('Ngôn ngữ', sel));
      }
      // ===== F3. Giao diện =====
      if (ctx.isFeatureEnabled('theme')) {
        parts.push(section('Giao diện', h('div', { class: 'row gap' }, [['light', 'Sáng'], ['dark', 'Tối'], ['system', 'Theo hệ thống']].map(([v, l]) =>
          h('button', { class: 'btn small' + (settings.get('theme') === v ? ' on' : ''), type: 'button', text: t(l), onclick: () => settings.set('theme', v) })))));
      }
      // ===== F4. Môn dạy & thanh công cụ =====
      if (ctx.isFeatureEnabled('toolbar')) {
        const subj = h('select', { class: 'input', onchange: (e) => {
          settings.set('subject', e.target.value);
          settings.set('hiddenButtons', [...(SUBJECT_PRESETS[e.target.value] || [])]);
        } }, [['all', 'Tất cả công cụ'], ['math', 'Toán'], ['science', 'Vật lí / Hóa học'], ['literature', 'Ngữ văn / Xã hội'], ['minimal', 'Tối giản']]
          .map(([v, l]) => h('option', { value: v, text: t(l) })));
        subj.value = settings.get('subject') || 'all';
        const hidden = new Set(settings.get('hiddenButtons') || []);
        const byModule = new Map();
        for (const b of ui.listButtons()) {
          if (b.owner === 'core' || b.owner === ctx.id) continue; // không cho ẩn nút Cài đặt / Kiểm tra
          if (!byModule.has(b.module)) byModule.set(b.module, []);
          byModule.get(b.module).push(b);
        }
        const list = h('div', { class: 'btn-toggles' }, [...byModule].map(([mod, btns]) => h('div', {},
          h('div', { class: 'opt-label', text: mod }),
          ...btns.map((b) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !hidden.has(b.id), onchange: (e) => {
            const s = new Set(settings.get('hiddenButtons') || []);
            e.target.checked ? s.delete(b.id) : s.add(b.id);
            settings.set('hiddenButtons', [...s]);
          } }), h('span', { class: 'btn-ten' }, ui.iconEl(b.id === 'notebook.zoom' ? '' : b.icon), b.label))))));
        // sắp xếp nhóm nút: kéo thả hoặc bấm ▲ ▼ (mục 47)
        const groupsNow = ui.listGroups(), saved = settings.get('toolbarOrder') || [];
        const ordered = groupsNow.slice().sort((a, b) => { const ia = saved.indexOf(a.owner), ib = saved.indexOf(b.owner); return (ia < 0 ? 99 + groupsNow.indexOf(a) : ia) - (ib < 0 ? 99 + groupsNow.indexOf(b) : ib); });
        const setOrder = (arr) => settings.set('toolbarOrder', arr.map((g) => g.owner));
        const move = (i, d) => { const a = ordered.slice(), j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setOrder(a); };
        let dragFrom = -1;
        const orderList = h('ol', { class: 'tb-order' }, ordered.map((g, i) => h('li', {
          draggable: 'true', dataset: { owner: g.owner },
          ondragstart: () => { dragFrom = i; }, ondragover: (e) => e.preventDefault(),
          ondrop: (e) => { e.preventDefault(); if (dragFrom < 0 || dragFrom === i) return; const a = ordered.slice(); const [x] = a.splice(dragFrom, 1); a.splice(i, 0, x); dragFrom = -1; setOrder(a); },
        }, h('span', { text: g.name }), h('span', { class: 'row gap' },
          h('button', { class: 'icon-btn', type: 'button', title: t('Lên'), text: '▲', disabled: i === 0, onclick: () => move(i, -1) }),
          h('button', { class: 'icon-btn', type: 'button', title: t('Xuống'), text: '▼', disabled: i === ordered.length - 1, onclick: () => move(i, 1) })))));
        parts.push(section('Môn dạy & thanh công cụ', h('label', { class: 'field' }, h('span', { text: t('Môn dạy') }), subj),
          h('div', { class: 'opt-label', text: t('Thứ tự nhóm nút (kéo thả hoặc bấm ▲ ▼):') }), orderList,
          h('button', { class: 'btn small', type: 'button', text: t('Thứ tự mặc định'), onclick: () => settings.set('toolbarOrder', []) }),
          h('div', { class: 'opt-label', text: t('Hiện / ẩn từng nút:') }), list));
      }
      // ===== F6. Bút cảm ứng & ngón tay =====
      if (ctx.isFeatureEnabled('input')) {
        const mode = h('select', { class: 'input', onchange: (e) => settings.set('touchMode', e.target.value) },
          TOUCH_MODES.map(([v, l]) => h('option', { value: v, text: t(l) })));
        mode.value = settings.get('touchMode') || 'auto';
        parts.push(section('Bút cảm ứng & ngón tay',
          h('label', { class: 'field' }, h('span', { text: t('Ngón tay trên trang') }), mode),
          h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: settings.get('penPressure') !== false, onchange: (e) => settings.set('penPressure', e.target.checked) }),
            h('span', { text: t('Nét đậm nhạt theo lực nhấn bút') })),
          h('small', { class: 'hint', text: t('Hai ngón tay luôn dùng để thu phóng và kéo trang.') })));
      }
      // ===== F5. Bảng phím tắt =====
      if (ctx.isFeatureEnabled('shortcuts')) {
        const names = new Map(ui.listGroups().map((g) => [g.owner, g.name])), keys = ctx.keys.list().sort((a, b) => a.owner.localeCompare(b.owner));
        parts.push(section('Phím tắt', h('table', { class: 'stat-table' },
          h('tr', {}, h('th', { text: t('Tổ hợp') }), h('th', { text: t('Chức năng') }), h('th', { text: t('Nhóm') })),
          keys.map((k) => h('tr', {}, h('td', {}, h('kbd', { text: fmtCombo(k.combo) })), h('td', { text: t(k.description) }), h('td', { class: 'muted', text: names.get(k.owner) || '' }))))));
      }
      parts.push(h('div', { class: 'row gap' }, h('button', { class: 'btn small danger', type: 'button', text: t('Khôi phục mặc định'), onclick: ctx.guard(async () => {
        if (await ui.confirm('Khôi phục mọi cài đặt về mặc định?')) { settings.reset(); ui.toast('Đã khôi phục cài đặt mặc định', 'success'); }
      }, 'khôi phục') })));
      bodyEl.replaceChildren(...parts);
    }
    ctx.commands.register('open', () => panel.open());

    // Nút nhanh "Ngón tay vẽ / cuộn" trên thanh trạng thái — chỉ hiện trên thiết bị cảm ứng
    const isTouch = (navigator.maxTouchPoints || 0) > 0;
    const fingerStatus = () => {
      const m = settings.get('touchMode') || 'auto';
      ui.setStatus('finger', {
        text: isTouch ? { draw: '☝ Ngón tay: vẽ', scroll: '☝ Ngón tay: cuộn', auto: '☝ Ngón tay: tự động' }[m] : '',
        title: 'Bấm để đổi chế độ ngón tay', feature: 'input',
        onClick: () => settings.set('touchMode', { auto: 'draw', draw: 'scroll', scroll: 'auto' }[m]),
      });
    };
    ctx.bus.on('settings:changed', ({ key }) => { if (key === 'touchMode' || key === '*') fingerStatus(); });
    fingerStatus();
  },

  selfTest(ctx) {
    const keys = ctx.keys.list();
    return [
      { name: 'Đọc được cài đặt lõi', pass: typeof ctx.settings.get('language') === 'string' },
      { name: 'Giao diện đã áp dụng', pass: (settings => { const v = settings.get('theme') || 'system'; return v === 'system' || document.documentElement.dataset.theme === v; })(ctx.settings) },
      { name: 'Có bộ công cụ theo môn', pass: Object.keys(SUBJECT_PRESETS).length === 5 },
      { name: 'Liệt kê được phím tắt', pass: Array.isArray(keys) },
      { name: 'Có 3 chế độ ngón tay', pass: TOUCH_MODES.length === 3 },
      { name: 'Định dạng tổ hợp phím', pass: fmtCombo('ctrl+shift+s') === 'Ctrl + Shift + S' && fmtCombo('ctrl+shift++') === 'Ctrl + Shift + +' },
    ];
  },
};
});
