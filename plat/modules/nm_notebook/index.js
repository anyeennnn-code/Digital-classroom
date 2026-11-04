NM.def('modules/notebook/index', function (__req, __exp) {
/**
 * MODULE: Sổ & trang (Phần B của tài liệu — mục 4, 6, 7, 9)
 * Chỉ phụ thuộc lõi (ctx). Không import module khác.
 */
const { PAGE_W, PAGE_H, PAPER_SIZES, pageSize, uid } = __req('core/objects');
const { createPage, createEmptyDoc, normalizeDoc } = __req('core/store');
const { downloadBlob, pickFiles, readAsText } = __req('core/files');
const { serializeDoc, parseDoc, PAPER_TYPES, PAPER_COLORS, drawPaper, safeFileName, movePage } = __req('modules/notebook/logic');

const EN = {
  'Sổ & trang': 'Notebook & pages',
  'Khổ giấy': 'Paper size', 'Hướng trang': 'Orientation', 'Dọc': 'Portrait', 'Ngang': 'Landscape', 'Thu phóng': 'Zoom', 'Mức phóng': 'Zoom level',
  'Vừa chiều rộng': 'Fit width', 'Số khác (ô bên dưới)': 'Other (box below)', 'Thu phóng (%)': 'Zoom (%)', 'Áp dụng': 'Apply', 'Mức phóng — bấm để chọn': 'Zoom level — click to choose',
  'Sổ mới': 'New notebook', 'Đã tạo sổ mới': 'New notebook created',
  'Bỏ các thay đổi chưa lưu?': 'Discard unsaved changes?',
  'Đổi tên sổ': 'Rename notebook', 'Tên sổ': 'Notebook name', 'Bấm để đổi tên sổ': 'Click to rename',
  'Mở file .nmath': 'Open .nmath file', 'Lưu ra file .nmath': 'Save as .nmath file', 'Đã lưu "{name}"': 'Saved "{name}"',
  'Đã mở "{name}"': 'Opened "{name}"',
  'Danh sách trang': 'Page list', 'Trang': 'Pages', 'Thêm trang': 'Add page', 'Nhân bản trang': 'Duplicate page',
  'Xóa trang': 'Delete page', 'Lên': 'Up', 'Xuống': 'Down', 'Trang {i} / {n}': 'Page {i} / {n}',
  'Sổ phải có ít nhất 1 trang': 'A notebook needs at least one page', 'Xóa trang {i} và mọi nội dung trên đó?': 'Delete page {i} and its content?',
  'Chọn giấy': 'Paper', 'Loại giấy': 'Paper type', 'Màu đường kẻ': 'Line color', 'Áp dụng': 'Apply',
  'Thu nhỏ': 'Zoom out', 'Phóng to': 'Zoom in', 'Vừa khổ': 'Fit width', 'Bàn tay (kéo trang)': 'Hand (pan)',
  'Mức phóng — bấm để vừa khổ': 'Zoom level — click to fit',
  ...Object.fromEntries([['Giấy trắng', 'Blank'], ['Kẻ ô vuông', 'Grid'], ['Kẻ dòng', 'Lined'], ['Chấm', 'Dotted'], ['Ô ly (vở học sinh)', 'School grid'], ['Giấy kẻ li (mm)', 'Millimetre']]),
};

__exp.default = {
  id: 'notebook',
  name: 'Sổ & trang',
  version: '1.0.0',
  description: 'Tạo sổ, lưu/mở file .nmath, quản lý trang, chọn giấy, thu phóng & di chuyển.',
  features: [
    { id: 'notebook', name: 'Tạo sổ & đặt tên', description: 'Tạo sổ mới, đổi tên sổ, dấu • khi có thay đổi chưa lưu.' },
    { id: 'file', name: 'Lưu / mở file .nmath', description: 'Lưu sổ ra file .nmath (Ctrl+Shift+S), mở file (Ctrl+O), cảnh báo khi đóng tab chưa lưu.' },
    { id: 'pages', name: 'Quản lý trang', description: 'Thêm, nhân bản, xóa, đổi thứ tự trang; cột ảnh nhỏ; PageUp/PageDown.' },
    { id: 'paper', name: 'Chọn giấy', description: 'Giấy trắng, kẻ ô, kẻ dòng, chấm, ô ly, kẻ li; màu đường kẻ; khổ A0–A8, Letter, Legal, Tabloid; dọc hoặc ngang.' },
    { id: 'view', name: 'Thu phóng & di chuyển', description: 'Phóng to/thu nhỏ, bảng mức phóng 50–300 % hoặc gõ số, vừa khổ, Ctrl+lăn chuột, công cụ Bàn tay (H).' },
  ],

  init(ctx) {
    const { store, ui, t } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });

    // ===== F1. Tạo sổ & đặt tên =====
    const confirmDiscard = async () => !store.getUI().dirty || ui.confirm('Bỏ các thay đổi chưa lưu?');

    async function newNotebook() {
      if (!(await confirmDiscard())) return;
      store.replaceDoc(createEmptyDoc());
      ctx.canvas.fitWidth();
      ui.toast('Đã tạo sổ mới', 'success');
    }
    async function rename() {
      const v = await ui.dialog({ title: 'Đổi tên sổ', fields: [{ name: 'name', label: 'Tên sổ', value: store.getDoc().name }] });
      if (!v || !v.name.trim()) return;
      store.commitDoc((d) => { d.name = v.name.trim(); }, { label: 'Đổi tên sổ', pages: [] });
    }
    ui.addButton({ id: 'new', icon: '📄', label: 'Sổ mới', feature: 'notebook', shortcut: 'Ctrl+Alt+N', onClick: newNotebook });
    ctx.keys.register('ctrl+alt+n', newNotebook, { feature: 'notebook', description: 'Sổ mới' });
    ctx.commands.register('new', newNotebook, { feature: 'notebook' });
    ctx.commands.register('rename', rename, { feature: 'notebook' });

    const updateTitle = () => {
      const d = store.getDoc();
      const dirty = store.getUI().dirty;
      ui.setStatus('name', { text: `${d.name}${dirty ? ' •' : ''}`, title: 'Bấm để đổi tên sổ', onClick: rename, feature: 'notebook' });
    };
    ctx.bus.on('doc:changed', updateTitle, { feature: 'notebook' });
    ctx.bus.on('ui:changed', updateTitle, { feature: 'notebook' });
    updateTitle();

    // ===== F2. Lưu / mở file .nmath =====
    function saveFile() {
      const d = store.exportDoc();
      downloadBlob(new Blob([serializeDoc(d)], { type: 'application/json' }), safeFileName(d.name) + '.nmath');
      store.markSaved();
      ui.toast(t('Đã lưu "{name}"', { name: d.name }), 'success');
    }
    async function openFile() {
      if (!(await confirmDiscard())) return;
      const [file] = await pickFiles({ accept: '.nmath,.nrn,.json,application/json' });
      if (!file) return;
      try {
        const doc = parseDoc(await readAsText(file));
        store.replaceDoc(doc);
        ctx.canvas.fitWidth();
        ui.toast(t('Đã mở "{name}"', { name: store.getDoc().name }), 'success');
      } catch (err) {
        ui.toast(err.message, 'error');
      }
    }
    ui.addButton({ id: 'open', icon: '📂', label: 'Mở file .nmath', feature: 'file', shortcut: 'Ctrl+O', onClick: openFile });
    ui.addButton({ id: 'save-file', icon: '⬇️', label: 'Lưu ra file .nmath', feature: 'file', shortcut: 'Ctrl+Shift+S', onClick: saveFile });
    ctx.keys.register('ctrl+o', openFile, { feature: 'file', description: 'Mở file .nmath' });
    ctx.keys.register('ctrl+shift+s', saveFile, { feature: 'file', description: 'Lưu ra file .nmath' });
    // Ctrl+S dự phòng: chỉ chạy khi module Thư viện (ưu tiên cao hơn) bị tắt
    ctx.keys.register('ctrl+s', saveFile, { feature: 'file', priority: -10, description: 'Lưu ra file (khi Thư viện tắt)' });
    ctx.commands.register('saveFile', saveFile, { feature: 'file' });
    window.addEventListener('beforeunload', ctx.guard((e) => {
      if (store.getUI().dirty) { e.preventDefault(); e.returnValue = ''; }
    }, 'beforeunload', 'file'));

    // ===== F3. Quản lý trang =====
    const goto = (i) => store.setUI({ currentPage: Math.max(0, Math.min(store.getDoc().pages.length - 1, i)) });
    function addPage() {
      const i = store.currentPageIndex();
      store.commitDoc((d) => { d.pages.splice(i + 1, 0, createPage()); }, { label: 'Thêm trang', pages: [] });
      goto(i + 1);
    }
    function duplicatePage() {
      const i = store.currentPageIndex();
      store.commitDoc((d) => {
        const copy = structuredClone(d.pages[i]);
        copy.id = uid('pg');
        for (const o of copy.objects) o.id = uid('o');
        d.pages.splice(i + 1, 0, copy);
      }, { label: 'Nhân bản trang' });
      goto(i + 1);
    }
    async function deletePage() {
      const i = store.currentPageIndex();
      const d = store.getDoc();
      if (d.pages.length <= 1) { ui.toast('Sổ phải có ít nhất 1 trang', 'warn'); return; }
      if (d.pages[i].objects.length && !(await ui.confirm(t('Xóa trang {i} và mọi nội dung trên đó?', { i: i + 1 })))) return;
      store.commitDoc((doc) => { doc.pages.splice(i, 1); }, { label: 'Xóa trang', pages: [] });
      goto(Math.min(i, store.getDoc().pages.length - 1));
    }
    function move(dir) {
      let j = -1;
      store.commitDoc((d) => { j = movePage(d.pages, store.currentPageIndex(), dir); if (j < 0) return false; }, { label: 'Đổi thứ tự trang', pages: [] });
      if (j >= 0) goto(j);
    }

    let listEl = null;
    let thumbTimer = 0;
    const pagesPanel = ui.addPanel({
      id: 'pages', title: 'Trang', side: 'left', feature: 'pages', width: 170,
      render(body) {
        body.append(h('div', { class: 'row gap wrap' },
          h('button', { class: 'btn small', type: 'button', title: t('Thêm trang'), text: '➕', onclick: ctx.guard(addPage, 'thêm trang', 'pages') }),
          h('button', { class: 'btn small', type: 'button', title: t('Nhân bản trang'), text: '⧉', onclick: ctx.guard(duplicatePage, 'nhân bản trang', 'pages') }),
          h('button', { class: 'btn small', type: 'button', title: t('Lên'), text: '↑', onclick: ctx.guard(() => move(-1), 'đổi trang', 'pages') }),
          h('button', { class: 'btn small', type: 'button', title: t('Xuống'), text: '↓', onclick: ctx.guard(() => move(1), 'đổi trang', 'pages') }),
          h('button', { class: 'btn small danger', type: 'button', title: t('Xóa trang'), text: '🗑', onclick: ctx.guard(deletePage, 'xóa trang', 'pages') })));
        listEl = h('div', { class: 'page-list' });
        body.append(listEl);
      },
      onOpen: () => renderThumbs(),
    });
    function renderThumbs() {
      if (!listEl || !pagesPanel.isOpen()) return;
      const n = store.getDoc().pages.length;
      const cur = store.currentPageIndex();
      const items = [];
      for (let i = 0; i < n; i++) {
        const c = ctx.canvas.renderPage(i, 0.13);
        items.push(h('button', { class: 'page-thumb' + (i === cur ? ' current' : ''), type: 'button', onclick: () => goto(i) }, c, h('span', { text: String(i + 1) })));
      }
      listEl.replaceChildren(...items);
      listEl.children[cur]?.scrollIntoView({ block: 'nearest' });
    }
    const scheduleThumbs = () => { clearTimeout(thumbTimer); thumbTimer = setTimeout(ctx.guard(renderThumbs, 'ảnh nhỏ trang', 'pages'), 250); };
    ctx.bus.on('doc:changed', scheduleThumbs, { feature: 'pages' });
    ctx.bus.on('ui:changed', ({ patch }) => { if ('currentPage' in patch) scheduleThumbs(); }, { feature: 'pages' });

    ui.addButton({ id: 'pages', icon: '🗂️', label: 'Danh sách trang', feature: 'pages', onClick: () => pagesPanel.toggle() });
    ui.addButton({ id: 'add-page', icon: '➕', label: 'Thêm trang', feature: 'pages', shortcut: 'Ctrl+Enter', onClick: addPage });
    ctx.keys.register('pagedown', () => goto(store.currentPageIndex() + 1), { feature: 'pages', description: 'Trang sau' });
    ctx.keys.register('pageup', () => goto(store.currentPageIndex() - 1), { feature: 'pages', description: 'Trang trước' });
    ctx.keys.register('ctrl+enter', addPage, { feature: 'pages', description: 'Thêm trang' });
    ctx.commands.register('addPage', addPage, { feature: 'pages' });
    ctx.commands.register('goto', goto, { feature: 'pages' });

    const updatePageStatus = () => {
      ui.setStatus('page', {
        text: t('Trang {i} / {n}', { i: store.currentPageIndex() + 1, n: store.getDoc().pages.length }),
        title: 'Danh sách trang', onClick: () => pagesPanel.toggle(), feature: 'pages',
      });
    };
    ctx.bus.on('doc:changed', updatePageStatus, { feature: 'pages' });
    ctx.bus.on('ui:changed', updatePageStatus, { feature: 'pages' });
    updatePageStatus();

    // ===== F4. Chọn giấy =====
    ctx.renderers.registerLayer({ id: 'paper', order: -100, feature: 'paper', draw: (g, env) => drawPaper(g, env.doc.paper, env.W, env.H) });
    async function choosePaper() {
      const p = store.getDoc().paper || {};
      const v = await ui.dialog({
        title: 'Chọn giấy', okText: 'Áp dụng',
        fields: [
          { name: 'type', label: 'Loại giấy', type: 'select', value: p.type, options: PAPER_TYPES },
          { name: 'color', label: 'Màu đường kẻ', type: 'select', value: p.color, options: PAPER_COLORS },
          { name: 'size', label: 'Khổ giấy', type: 'select', value: p.size || 'A4', options: Object.keys(PAPER_SIZES).map((k) => ({ value: k, label: `${k} (${PAPER_SIZES[k].map((x) => String(x).replace('.', ',')).join(' × ')} mm)` })) },
          { name: 'orient', label: 'Hướng trang', type: 'select', value: p.orient || 'portrait', options: [{ value: 'portrait', label: 'Dọc' }, { value: 'landscape', label: 'Ngang' }] },
        ],
      });
      if (!v) return;
      const sizeChanged = (v.size || 'A4') !== (p.size || 'A4') || (v.orient || 'portrait') !== (p.orient || 'portrait');
      store.commitDoc((d) => { d.paper = { ...d.paper, type: v.type, color: v.color, size: v.size, orient: v.orient }; }, { label: 'Đổi giấy', pages: [] });
      if (sizeChanged) ctx.canvas.fitWidth();
    }
    ui.addButton({ id: 'paper', icon: '▦', label: 'Chọn giấy', feature: 'paper', onClick: choosePaper });
    ctx.commands.register('setPaper', (type, color) => store.commitDoc((d) => { d.paper = { ...d.paper, type, ...(color ? { color } : {}) }; }, { label: 'Đổi giấy' }), { feature: 'paper' });

    // ===== F5. Thu phóng & di chuyển =====
    ui.addButton({ id: 'zoom-out', icon: '➖', label: 'Thu nhỏ', feature: 'view', shortcut: 'Ctrl+-', onClick: () => ctx.canvas.zoomAt(1 / 1.2) });
    // Mục 9: bảng mức phóng có sẵn, hoặc gõ số
    async function chooseZoom() {
      const cur = Math.round(ctx.canvas.getView().zoom * 100);
      const v = await ui.dialog({
        title: 'Thu phóng', okText: 'Áp dụng',
        fields: [
          { name: 'preset', label: 'Mức phóng', type: 'select', value: 'fit', options: [{ value: 'fit', label: 'Vừa chiều rộng' }, ...[50, 75, 100, 150, 200, 300].map((z) => ({ value: String(z), label: `${z}%` })), { value: 'custom', label: 'Số khác (ô bên dưới)' }] },
          { name: 'custom', label: 'Thu phóng (%)', type: 'number', value: cur },
        ],
      });
      if (!v) return;
      if (v.preset === 'fit') { ctx.canvas.fitWidth(); return; }
      const z = v.preset === 'custom' ? Number(v.custom) : Number(v.preset);
      if (Number.isFinite(z) && z > 0) ctx.canvas.zoomAt(z / 100 / ctx.canvas.getView().zoom);
    }
    const zoomBtn = ui.addButton({ id: 'zoom', icon: '70%', label: 'Mức phóng — bấm để chọn', feature: 'view', wide: true, onClick: chooseZoom });
    ctx.commands.register('zoomTo', (z) => ctx.canvas.zoomAt(z / ctx.canvas.getView().zoom), { feature: 'view' });
    ui.addButton({ id: 'zoom-in', icon: '➕', label: 'Phóng to', feature: 'view', shortcut: 'Ctrl+=', onClick: () => ctx.canvas.zoomAt(1.2) });
    ui.addButton({ id: 'fit', icon: '⤢', label: 'Vừa khổ', feature: 'view', shortcut: 'Ctrl+0', onClick: () => ctx.canvas.fitWidth() });
    ctx.bus.on('view:changed', (v) => zoomBtn.setIcon(`${Math.round(v.zoom * 100)}%`), { feature: 'view' });
    zoomBtn.setIcon(`${Math.round(ctx.canvas.getView().zoom * 100)}%`);

    let drag = null;
    ctx.tools.register({
      id: 'hand', icon: '✋', label: 'Bàn tay (kéo trang)', feature: 'view', cursor: 'grab', shortcut: 'H',
      onDown(p, e) { drag = { x: e.clientX, y: e.clientY, v: ctx.canvas.getView() }; },
      onMove(p, e) { if (drag) ctx.canvas.setView({ panX: drag.v.panX + e.clientX - drag.x, panY: drag.v.panY + e.clientY - drag.y }); },
      onUp() { drag = null; },
    });
    ctx.bus.on('canvas:wheel', (evt) => {
      if (evt.event.ctrlKey || evt.event.metaKey) {
        evt.handled = true;
        ctx.canvas.zoomAt(Math.exp(-evt.event.deltaY * 0.0015), evt.screen.x, evt.screen.y);
      }
    }, { feature: 'view' });
    ctx.keys.register('ctrl+=', () => ctx.canvas.zoomAt(1.2), { feature: 'view', description: 'Phóng to' });
    ctx.keys.register('ctrl+shift++', () => ctx.canvas.zoomAt(1.2), { feature: 'view', description: 'Phóng to' });
    ctx.keys.register('ctrl+-', () => ctx.canvas.zoomAt(1 / 1.2), { feature: 'view', description: 'Thu nhỏ' });
    ctx.keys.register('ctrl+0', () => ctx.canvas.fitWidth(), { feature: 'view', description: 'Vừa khổ' });
    ctx.keys.register('h', () => ctx.tools.activate('hand'), { feature: 'view', description: 'Công cụ Bàn tay' });
  },

  selfTest(ctx) {
    const doc = createEmptyDoc('Kiểm tra');
    doc.pages[0].objects.push({ id: 'a', type: 'stroke', x: 1, y: 2, w: 3, h: 4 });
    const back = normalizeDoc(parseDoc(serializeDoc(doc)));
    let badFile = false;
    try { parseDoc('{"format":"khac"}'); } catch { badFile = true; }
    const pages = [1, 2, 3];
    const j = movePage(pages, 0, 1);
    return [
      { name: 'Lưu rồi mở lại sổ giữ nguyên nội dung', pass: back.name === 'Kiểm tra' && back.pages[0].objects.length === 1 },
      { name: 'Từ chối file không phải .nmath', pass: badFile },
      { name: 'Đổi thứ tự trang', pass: j === 1 && pages.join() === '2,1,3' },
      { name: 'Có 6 loại giấy', pass: PAPER_TYPES.length === 6 },
      { name: 'Sổ hiện tại hợp lệ', pass: ctx.store.getDoc().pages.length > 0 },
    ];
  },
};
});
