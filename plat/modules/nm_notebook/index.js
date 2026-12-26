NM.def('modules/notebook/index', function (__req, __exp) {
/**
 * MODULE: Sổ & trang (Phần B của tài liệu — mục 4, 6, 7, 9)
 * Chỉ phụ thuộc lõi (ctx). Không import module khác.
 */
const { PAGE_W, PAGE_H, PAPER_SIZES, pageSize, uid } = __req('core/objects');
const { createPage, createSheet, createEmptyDoc, normalizeDoc } = __req('core/store');
const { buildSample } = __req('modules/notebook/mau');
const { downloadBlob, pickFiles, readAsText } = __req('core/files');
const { MOI } = __req('core/fonts');
const { serializeDoc, parseDoc, PAPER_TYPES, PAPER_COLORS, drawPaper, safeFileName, movePage } = __req('modules/notebook/logic');

const EN = {
  'Sổ & trang': 'Notebook & pages',
  'Sổ mẫu, hướng dẫn': 'Sample notebook, guide', 'Mở sổ mẫu: 6 bài thực hành và cách xử lý sự cố': 'Open the sample notebook: 6 practice lessons and troubleshooting', 'Đã mở sổ mẫu: 6 bài thực hành, sheet "Xử lý sự cố" ở thanh dưới trang': 'Sample notebook opened: 6 lessons; the "Troubleshooting" sheet is in the bar below the page',
  'Sheet {n}': 'Sheet {n}', 'Sheet': 'Sheet', 'Tên sheet': 'Sheet name', 'Xóa sheet này (xóa cả nội dung)': 'Delete this sheet (and its content)', 'Xóa sheet "{name}" và mọi trang trong đó?': 'Delete sheet "{name}" and all its pages?',
  'Bấm để đổi tên hoặc xóa sheet': 'Click to rename or delete the sheet', 'Thêm sheet': 'Add sheet', 'Sheet phải có ít nhất 1 trang': 'A sheet needs at least one page',
  'Đóng sổ': 'Close notebook', 'Sổ "{name}" có thay đổi chưa lưu. Vẫn đóng?': 'Notebook "{name}" has unsaved changes. Close anyway?', 'Tạo sổ, tab nhiều sổ': 'Notebooks and tabs',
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
  ...Object.fromEntries([['Giấy trắng', 'Blank'], ['Kẻ ô vuông', 'Grid'], ['Kẻ dòng', 'Lined'], ['Hệ trục tọa độ', 'Coordinate axes'], ['Chia hai cột', 'Two columns'], ['Ô li', 'School grid'], ['Kẻ ngang', 'Lined'], ['Ô vuông', 'Grid'], ['Tạo sổ mới', 'New notebook'], ['Chọn mẫu trang. Đổi lại được ở thẻ Trang và sổ, nút Chọn giấy.', 'Choose a page template. You can change it later in Pages and notebook, Choose paper.'], ['Tạo sổ', 'Create'], ['Mẫu trang', 'Page template'], ['Chấm', 'Dotted'], ['Ô ly (vở học sinh)', 'School grid'], ['Giấy kẻ li (mm)', 'Millimetre']]),
};

__exp.default = {
  id: 'notebook',
  name: 'Sổ & trang',
  version: '1.0.0',
  description: 'Tạo sổ, lưu/mở file .nmath, quản lý trang, chọn giấy, thu phóng & di chuyển.',
  features: [
    { id: 'notebook', name: 'Tạo sổ, tab nhiều sổ', description: 'Tạo sổ mới, đổi tên sổ, dấu • khi có thay đổi chưa lưu; mở nhiều sổ cùng lúc, mỗi sổ một tab (nút × đóng, nút + sổ mới).' },
    { id: 'file', name: 'Lưu / mở file .nmath', description: 'Lưu sổ ra file .nmath (Ctrl+Shift+S), mở file (Ctrl+O), cảnh báo khi đóng tab chưa lưu.' },
    { id: 'pages', name: 'Quản lý trang', description: 'Thêm, nhân bản, xóa, đổi thứ tự trang; cột ảnh nhỏ; PageUp/PageDown.' },
    { id: 'paper', name: 'Chọn giấy', description: 'Giấy trắng, kẻ ô, kẻ dòng, chấm, ô ly, kẻ li; màu đường kẻ; khổ A0–A8, Letter, Legal, Tabloid; dọc hoặc ngang.' },
    { id: 'sheets', name: 'Sheet', description: 'Chia sổ thành nhiều sheet, mỗi sheet một bộ trang (thanh sheet ở dưới trang); đổi tên, xóa sheet.' },
    { id: 'view', name: 'Thu phóng & di chuyển', description: 'Phóng to/thu nhỏ, bảng mức phóng 50–300 % hoặc gõ số, vừa khổ, Ctrl+lăn chuột, công cụ Bàn tay (H).' },
  ],

  init(ctx) {
    const { store, ui, t } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });

    // ===== F1. Tạo sổ & đặt tên =====

    // ----- Tab: mỗi sổ đang mở là một tab (mục 3). Sổ của tab đang chọn nằm trong store; các tab khác giữ bản chụp. -----
    const tabs = [{ id: uid('tab'), saved: null }];
    let active = 0;
    const isBlank = () => { const d = store.getDoc(); return !store.getUI().dirty && d.pages.length === 1 && !d.pages[0].objects.length && !d.pages[0].background; };
    function stash() { tabs[active].saved = { doc: store.getDoc(), dirty: store.getUI().dirty, view: ctx.canvas.getView() }; }
    function load(k) {
      const sv = tabs[k].saved; tabs[k].saved = null; active = k;
      store.replaceDoc(sv.doc);
      if (sv.dirty) store.setUI({ dirty: true });
      if (sv.view) ctx.canvas.setView(sv.view);
    }
    function switchTab(k) { if (k === active || !tabs[k]) return; stash(); load(k); renderTabs(); }
    function openInNewTab(doc) {
      stash();
      tabs.splice(active + 1, 0, { id: uid('tab'), saved: null });
      active += 1;
      store.replaceDoc(doc);
      ctx.canvas.fitWidth();
      renderTabs();
    }
    /** Mở một sổ: đã mở ở tab khác → chuyển sang tab đó; tab hiện tại đang trống → mở luôn ở đây; còn lại → tab mới. */
    function openDoc(doc) {
      const k = tabs.findIndex((tb, i) => i !== active && tb.saved?.doc.id === doc.id);
      if (k >= 0) { switchTab(k); return; }
      if (doc.id === store.getDoc().id || isBlank()) { store.replaceDoc(doc); ctx.canvas.fitWidth(); renderTabs(); return; }
      openInNewTab(doc);
    }
    async function closeTab(k) {
      const dirty = k === active ? store.getUI().dirty : tabs[k].saved?.dirty;
      const name = k === active ? store.getDoc().name : tabs[k].saved?.doc.name;
      if (dirty && !(await ui.confirm(t('Sổ "{name}" có thay đổi chưa lưu. Vẫn đóng?', { name })))) return;
      if (tabs.length === 1) { store.replaceDoc(createEmptyDoc()); ctx.canvas.fitWidth(); renderTabs(); return; }
      tabs.splice(k, 1);
      if (k === active) load(Math.min(k, tabs.length - 1));
      else if (k < active) active -= 1;
      renderTabs();
    }
    let tabBar = null;
    function renderTabs() { tabBar?.refresh(); }
    tabBar = ui.addBar({
      id: 'tabs', side: 'top', feature: 'notebook',
      render(el) {
        if (tabs.length < 2) { el.replaceChildren(); return false; }
        el.replaceChildren(...tabs.map((tb, k) => {
          const on = k === active, d = on ? store.getDoc() : tb.saved.doc, dirty = on ? store.getUI().dirty : tb.saved.dirty;
          return h('div', { class: 'nm-tab' + (on ? ' on' : ''), role: 'tab', 'aria-selected': String(on), dataset: { tab: String(k) }, title: d.name, onclick: () => switchTab(k) },
            h('span', { text: d.name + (dirty ? ' •' : '') }),
            h('button', { class: 'x', type: 'button', title: t('Đóng sổ'), text: '×', onclick: (e) => { e.stopPropagation(); closeTab(k); } }));
        }), h('button', { class: 'nm-tab add', type: 'button', title: t('Sổ mới'), text: '+', onclick: () => newNotebook() }));
      },
    });
    ctx.bus.on('doc:changed', renderTabs, { feature: 'notebook' });
    ctx.bus.on('ui:changed', ({ patch }) => { if ('dirty' in patch) renderTabs(); }, { feature: 'notebook' });

    async function newNotebook() {
      if (!MOI) { if (isBlank()) { store.replaceDoc(createEmptyDoc()); ctx.canvas.fitWidth(); } else openInNewTab(createEmptyDoc()); ui.toast('Đã tạo sổ mới', 'success'); return; }
      const TP = [['blank', 'Giấy trắng'], ['grid', 'Ô vuông'], ['oly', 'Ô li'], ['lines', 'Kẻ ngang'], ['axes', 'Hệ trục tọa độ'], ['cols', 'Chia hai cột']];
      let pick = ctx.settings.get('newPaper') || 'grid'; if (!TP.some((x) => x[0] === pick)) pick = 'grid';
      const box = h('div', { class: 'nm-tpl', role: 'radiogroup', 'aria-label': t('Mẫu trang') }, TP.map(([k, l]) => {
        const cv = h('canvas', { width: '240', height: '300', 'aria-hidden': 'true' }), g = cv.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, 240, 300); g.scale(0.5, 0.5); drawPaper(g, { type: k, color: '#a9c1da' }, 480, 600);
        const i = h('input', { type: 'radio', name: 'nmtpl', value: k }); i.checked = k === pick; i.addEventListener('change', () => { pick = k; });
        return h('label', {}, i, cv, h('span', { text: t(l) }));
      }));
      const pr = ui.dialog({ title: 'Tạo sổ mới', message: 'Chọn mẫu trang. Đổi lại được ở thẻ Trang và sổ, nút Chọn giấy.', content: box, okText: 'Tạo sổ', wide: true });
      box.querySelector('input:checked')?.focus();
      if (!(await pr)) return;
      ctx.settings.set('newPaper', pick);
      const doc = createEmptyDoc(); doc.paper = { ...doc.paper, type: pick };
      if (isBlank()) { store.replaceDoc(doc); ctx.canvas.fitWidth(); }
      else openInNewTab(doc);
      ui.toast('Đã tạo sổ mới', 'success');
    }
    ctx.commands.register('openDoc', openDoc, { feature: 'notebook' });
    // sổ mẫu: 6 bài thực hành + sheet Xử lý sự cố (mục 49, 51)
    const openSample = () => { openDoc(buildSample()); ui.toast('Đã mở sổ mẫu: 6 bài thực hành, sheet "Xử lý sự cố" ở thanh dưới trang', 'success', 4000); };
    ui.addButton({ id: 'sample', icon: '📒', label: 'Sổ mẫu, hướng dẫn', title: 'Mở sổ mẫu: 6 bài thực hành và cách xử lý sự cố', feature: 'notebook', onClick: openSample });
    ctx.commands.register('openSample', openSample, { feature: 'notebook' });
    ctx.commands.register('tabCount', () => tabs.length, { feature: 'notebook' });
    ctx.commands.register('switchTab', switchTab, { feature: 'notebook' });
    ctx.commands.register('closeTab', (k) => closeTab(k ?? active), { feature: 'notebook' });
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
      const [file] = await pickFiles({ accept: '.nmath,.nrn,.json,application/json' });
      if (!file) return;
      try {
        openDoc(parseDoc(await readAsText(file)));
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
      if (store.getUI().dirty || tabs.some((tb) => tb.saved?.dirty)) { e.preventDefault(); e.returnValue = ''; }
    }, 'beforeunload', 'file'));

    // ===== F3. Quản lý trang =====
    const goto = (i) => store.setUI({ currentPage: Math.max(0, Math.min(store.getDoc().pages.length - 1, i)) });
    // trang thuộc sheet: danh sách trang, lật trang, đánh số chỉ trong sheet đang mở (mục 8)
    const curSheet = () => store.currentPage()?.sheet;
    const sheetPages = (sid = curSheet()) => store.getDoc().pages.map((p, i) => (p.sheet === sid ? i : -1)).filter((i) => i >= 0);
    const posInSheet = () => sheetPages().indexOf(store.currentPageIndex());
    const gotoInSheet = (k) => { const L = sheetPages(); if (L.length) goto(L[Math.max(0, Math.min(L.length - 1, k))]); };
    function addPage() {
      const i = store.currentPageIndex(), sid = curSheet();
      store.commitDoc((d) => { d.pages.splice(i + 1, 0, createPage(sid)); }, { label: 'Thêm trang', pages: [] });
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
      const L = sheetPages(), k = L.indexOf(i);
      if (L.length <= 1) { ui.toast(d.sheets.length > 1 ? 'Sheet phải có ít nhất 1 trang' : 'Sổ phải có ít nhất 1 trang', 'warn'); return; }
      if (d.pages[i].objects.length && !(await ui.confirm(t('Xóa trang {i} và mọi nội dung trên đó?', { i: k + 1 })))) return;
      store.commitDoc((doc) => { doc.pages.splice(i, 1); }, { label: 'Xóa trang', pages: [] });
      const next = k + 1 < L.length ? L[k + 1] - 1 : L[k - 1];
      goto(next);
    }
    function move(dir) {
      const L = sheetPages(), k = L.indexOf(store.currentPageIndex()), j = L[k + dir];
      if (j === undefined) return;
      const i = L[k];
      store.commitDoc((d) => { const tmp = d.pages[i]; d.pages[i] = d.pages[j]; d.pages[j] = tmp; }, { label: 'Đổi thứ tự trang', pages: [] });
      goto(j);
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
      const L = sheetPages();
      const cur = store.currentPageIndex();
      const items = L.map((i, k) => h('button', { class: 'page-thumb' + (i === cur ? ' current' : ''), type: 'button', onclick: () => goto(i) }, ctx.canvas.renderPage(i, 0.13), h('span', { text: String(k + 1) })));
      listEl.replaceChildren(...items);
      listEl.children[L.indexOf(cur)]?.scrollIntoView({ block: 'nearest' });
    }
    const scheduleThumbs = () => { clearTimeout(thumbTimer); thumbTimer = setTimeout(ctx.guard(renderThumbs, 'ảnh nhỏ trang', 'pages'), 250); };
    ctx.bus.on('doc:changed', scheduleThumbs, { feature: 'pages' });
    ctx.bus.on('ui:changed', ({ patch }) => { if ('currentPage' in patch) scheduleThumbs(); }, { feature: 'pages' });

    ui.addButton({ id: 'pages', icon: '🗂️', label: 'Danh sách trang', feature: 'pages', onClick: () => pagesPanel.toggle() });
    ui.addButton({ id: 'add-page', icon: '➕', label: 'Thêm trang', feature: 'pages', shortcut: 'Ctrl+Enter', onClick: addPage });
    ctx.keys.register('pagedown', () => gotoInSheet(posInSheet() + 1), { feature: 'pages', description: 'Trang sau' });
    ctx.keys.register('pageup', () => gotoInSheet(posInSheet() - 1), { feature: 'pages', description: 'Trang trước' });
    ctx.keys.register('ctrl+enter', addPage, { feature: 'pages', description: 'Thêm trang' });
    ctx.commands.register('addPage', addPage, { feature: 'pages' });
    ctx.commands.register('goto', goto, { feature: 'pages' });

    const updatePageStatus = () => {
      ui.setStatus('page', {
        text: t('Trang {i} / {n}', { i: posInSheet() + 1, n: sheetPages().length }),
        title: 'Danh sách trang', onClick: () => pagesPanel.toggle(), feature: 'pages',
      });
    };
    ctx.bus.on('doc:changed', updatePageStatus, { feature: 'pages' });
    ctx.bus.on('ui:changed', updatePageStatus, { feature: 'pages' });
    updatePageStatus();

    // ----- Sheet (mục 8): thanh sheet ở dưới trang; bấm sheet khác để chuyển, bấm sheet đang mở để đổi tên / xóa -----
    function addSheet() {
      let target = -1;
      store.commitDoc((d) => {
        const sh = createSheet(t('Sheet {n}', { n: d.sheets.length + 1 }));
        d.sheets.push(sh); d.pages.push(createPage(sh.id)); target = d.pages.length - 1;
      }, { label: 'Thêm sheet', pages: [] });
      goto(target);
    }
    async function sheetDialog(sid) {
      const d = store.getDoc(), sh = d.sheets.find((x) => x.id === sid);
      if (!sh) return;
      const v = await ui.dialog({
        title: 'Sheet', okText: 'Áp dụng',
        fields: [{ name: 'name', label: 'Tên sheet', value: sh.name }, ...(d.sheets.length > 1 ? [{ name: 'del', label: 'Xóa sheet này (xóa cả nội dung)', type: 'checkbox', value: false }] : [])],
      });
      if (!v) return;
      if (v.del) {
        if (!(await ui.confirm(t('Xóa sheet "{name}" và mọi trang trong đó?', { name: sh.name })))) return;
        store.commitDoc((doc) => { doc.pages = doc.pages.filter((p) => p.sheet !== sid); doc.sheets = doc.sheets.filter((x) => x.id !== sid); }, { label: 'Xóa sheet', pages: [] });
        goto(0);
        return;
      }
      const name = String(v.name || '').trim();
      if (name && name !== sh.name) store.commitDoc((doc) => { doc.sheets.find((x) => x.id === sid).name = name; }, { label: 'Đổi tên sheet', pages: [] });
    }
    const sheetBar = ui.addBar({
      id: 'sheets', side: 'bottom', feature: 'sheets',
      render(el) {
        const d = store.getDoc(), cur = curSheet();
        el.replaceChildren(...d.sheets.map((sh) => h('button', {
          class: 'nm-tab' + (sh.id === cur ? ' on' : ''), type: 'button', dataset: { sheet: sh.id }, title: sh.id === cur ? t('Bấm để đổi tên hoặc xóa sheet') : sh.name,
          onclick: () => (sh.id === cur ? sheetDialog(sh.id) : goto(sheetPages(sh.id)[0])),
        }, h('span', { text: sh.name }))), h('button', { class: 'nm-tab add', type: 'button', title: t('Thêm sheet'), text: '+', onclick: ctx.guard(addSheet, 'thêm sheet', 'sheets') }));
      },
    });
    ctx.bus.on('doc:changed', () => sheetBar.refresh(), { feature: 'sheets' });
    ctx.bus.on('ui:changed', ({ patch }) => { if ('currentPage' in patch) sheetBar.refresh(); }, { feature: 'sheets' });
    ctx.commands.register('addSheet', addSheet, { feature: 'sheets' });
    ctx.commands.register('sheetPages', () => sheetPages(), { feature: 'sheets' });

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
      { name: MOI ? 'Có 8 loại giấy' : 'Có 6 loại giấy', pass: PAPER_TYPES.length === (MOI ? 8 : 6) },
      { name: 'Sổ hiện tại hợp lệ', pass: ctx.store.getDoc().pages.length > 0 },
    ];
  },
};
});
