NM.def('modules/library/index', function (__req, __exp) {
/**
 * MODULE: Thư viện & project (Phần B — mục 4.2, 4.5, 5)
 * Lưu sổ vào thư viện trong trình duyệt, chia theo project, tìm kiếm, quản lý sổ.
 */
const { DEFAULT_NAME } = __req('core/store');
const { openKV, createMemoryKV, storageInfo } = __req('core/kv');
const { createLibrary, PROJECT_COLORS } = __req('modules/library/logic');

const EN = {
  'Thư viện & project': 'Library & projects', 'Thư viện': 'Library', 'Lưu': 'Save', 'Lưu sổ': 'Save notebook',
  'Tên': 'Name', 'Ví dụ: Hình học 10 – Chương 1': 'e.g. Geometry 10 – Chapter 1', 'Project': 'Project',
  'Không thuộc project': 'No project', '+ Project mới...': '+ New project...', 'Project mới': 'New project',
  'Tên project': 'Project name', 'Màu': 'Color', 'Tất cả sổ': 'All notebooks', 'Tìm sổ...': 'Search notebooks...',
  'Chưa có sổ nào. Bấm Lưu để đưa sổ đang mở vào thư viện.': 'No notebooks yet. Click Save to add the open notebook.',
  'Đang mở': 'Open', 'Đổi tên': 'Rename', 'Chuyển đến': 'Move to', 'Nhân bản': 'Duplicate', 'Xóa sổ': 'Delete',
  'Xóa sổ "{name}" khỏi thư viện?': 'Delete "{name}" from the library?', 'Đã lưu "{name}"': 'Saved "{name}"',
  'Không lưu được: {msg}': 'Could not save: {msg}', '✓ Đã tự lưu': '✓ Autosaved', 'Bỏ các thay đổi chưa lưu?': 'Discard unsaved changes?',
  'Xóa project "{name}"? Các sổ trong project được giữ lại.': 'Delete project "{name}"? Notebooks are kept.',
  'Đã mở "{name}"': 'Opened "{name}"', 'Đã chuyển {n} sổ từ thư viện cũ sang bộ nhớ mới': 'Moved {n} notebooks to the new storage', 'Bộ nhớ: {used} / {quota}': 'Storage: {used} / {quota}', 'Đang tải thư viện...': 'Loading library...', 'Xóa project': 'Delete project', '{n} trang': '{n} pages', 'Lưu vào thư viện': 'Save to library',
};

const quotaMsg = (err) => (/quota/i.test(err?.name + err?.message) ? 'bộ nhớ trình duyệt đã đầy (thử xóa bớt sổ hoặc ảnh lớn)' : err?.message ?? String(err));

__exp.default = {
  id: 'library',
  name: 'Thư viện & project',
  version: '1.1.0',
  description: 'Thư viện sổ trong trình duyệt (IndexedDB): lưu, mở, project, tìm kiếm, đổi tên / chuyển / nhân bản / xóa.',
  features: [
    { id: 'save', name: 'Lưu vào thư viện & tự động lưu', description: 'Lưu (Ctrl+S) — lần đầu hỏi tên và project; tự động lưu khi bật trong Cài đặt.' },
    { id: 'browse', name: 'Duyệt & mở sổ', description: 'Bảng Thư viện với ảnh nhỏ các sổ, nhãn "Đang mở", bấm để mở.' },
    { id: 'projects', name: 'Project', description: 'Tạo project (có màu), lọc theo project, xóa project.' },
    { id: 'search', name: 'Tìm sổ', description: 'Tìm theo tên, không phân biệt dấu và hoa/thường.' },
    { id: 'manage', name: 'Quản lý sổ', description: 'Đổi tên, chuyển project, nhân bản, xóa sổ.' },
  ],

  init(ctx) {
    const { store, ui, t } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const st = ctx.state;
    st.filter = { project: 'all', query: '' };

    // Kho IndexedDB mở bất đồng bộ — không chặn khởi động; các thao tác tự chờ kho sẵn sàng.
    const libReady = openKV('notemath').then(async (kv) => {
      const lib = createLibrary(kv);
      try {
        const n = await lib.migrateFromLocalStorage(globalThis.localStorage, 'phs.notemath.lib'); // thư viện của bản 12 (lưu bằng localStorage)
        if (n) ui.toast(t('Đã chuyển {n} sổ từ thư viện cũ sang bộ nhớ mới', { n }), 'success', 4000);
      } catch (err) { ctx.log.warn(`Không chuyển được thư viện cũ: ${err.message}`); }
      ctx.log.info(`Thư viện dùng kho: ${kv.kind}`);
      return lib;
    });
    st.libReady = libReady;

    const defaultName = () => `Sổ ${new Date().toLocaleString('vi-VN')}`;
    const makeThumb = () => { try { return ctx.canvas.renderPage(0, 0.16).toDataURL('image/jpeg', 0.7); } catch { return null; } };
    const fmtBytes = (b) => (b > 1e9 ? `${(b / 1e9).toFixed(1)} GB` : `${Math.max(0.1, b / 1e6).toFixed(1)} MB`);

    // ===== F1. Lưu =====
    async function persist({ silent = false } = {}) {
      const lib = await libReady;
      const doc = store.exportDoc();
      try {
        await lib.saveNotebook(doc, { thumb: makeThumb() });
        if (store.getDoc().id === doc.id) store.markSaved();
        if (!silent) ui.toast(t('Đã lưu "{name}"', { name: doc.name }), 'success');
        renderAll();
        ctx.bus.emit('library:saved', { id: doc.id });
        return true;
      } catch (err) {
        ui.toast(t('Không lưu được: {msg}', { msg: quotaMsg(err) }), 'error', 5000);
        return false;
      }
    }

    async function createProjectDialog() {
      const lib = await libReady;
      const v = await ui.dialog({
        title: 'Project mới',
        fields: [
          { name: 'name', label: 'Tên project', placeholder: 'Ví dụ: Toán 10A1' },
          { name: 'color', label: 'Màu', type: 'select', options: PROJECT_COLORS.map((c, i) => ({ value: c, label: ['Đỏ đô', 'Xanh dương', 'Xanh lá', 'Cam', 'Tím', 'Xám'][i] })) },
        ],
      });
      if (!v || !v.name.trim()) return null;
      const p = await lib.createProject(v.name, v.color);
      renderAll();
      return p.id;
    }

    async function save() {
      const lib = await libReady;
      const doc = store.getDoc();
      if (await lib.has(doc.id)) return persist();
      const fields = [{ name: 'name', label: 'Tên', value: doc.name === DEFAULT_NAME ? '' : doc.name, placeholder: 'Ví dụ: Hình học 10 – Chương 1' }];
      if (ctx.isFeatureEnabled('projects')) {
        fields.push({
          name: 'project', label: 'Project', type: 'select',
          value: doc.meta.projectId || (st.filter.project !== 'all' && st.filter.project !== 'none' ? st.filter.project : ''),
          options: [{ value: '', label: 'Không thuộc project' }, ...(await lib.projects()).map((p) => ({ value: p.id, label: p.name })), { value: '__new', label: '+ Project mới...' }],
        });
      }
      const v = await ui.dialog({ title: 'Lưu sổ', fields, okText: 'Lưu' });
      if (!v) return;
      let projectId = v.project || null;
      if (projectId === '__new') { projectId = await createProjectDialog(); if (!projectId) return; }
      const name = (v.name || '').trim() || defaultName();
      store.commitDoc((d) => { d.name = name; d.meta.projectId = projectId; }, { history: false, label: 'Lưu', pages: [] });
      return persist();
    }
    ui.addButton({ id: 'save', icon: '💾', label: 'Lưu vào thư viện', feature: 'save', shortcut: 'Ctrl+S', onClick: save });
    ctx.keys.register('ctrl+s', save, { feature: 'save', priority: 10, description: 'Lưu sổ vào thư viện' });
    ctx.commands.register('save', save, { feature: 'save' });

    let autoTimer = 0;
    ctx.bus.on('doc:changed', ({ label }) => {
      if (!ctx.settings.get('autosave') || label === 'Mở sổ') return;
      clearTimeout(autoTimer);
      autoTimer = setTimeout(ctx.guard(async () => {
        if (!store.getUI().dirty) return;
        const lib = await libReady;
        if (!(await lib.has(store.getDoc().id)) && store.getDoc().name === DEFAULT_NAME) {
          store.commitDoc((d) => { d.name = defaultName(); }, { history: false, label: 'Tự đặt tên', pages: [] });
        }
        if (await persist({ silent: true })) ui.setStatus('autosave', { text: '✓ Đã tự lưu', feature: 'save' });
      }, 'tự động lưu', 'save'), 1500);
    }, { feature: 'save' });

    // ===== F2. Duyệt & mở =====
    let chipsEl, gridEl, searchEl, usageEl;
    const panel = ui.addPanel({
      id: 'library', title: 'Thư viện', side: 'right', feature: 'browse', width: 380,
      render(body) {
        searchEl = h('input', { class: 'input', type: 'search', placeholder: t('Tìm sổ...'),
          oninput: ctx.guard((e) => { st.filter.query = e.target.value; renderGrid(); }, 'tìm sổ', 'search') });
        chipsEl = h('div', { class: 'chips' });
        gridEl = h('div', { class: 'lib-grid' }, h('p', { class: 'muted', text: t('Đang tải thư viện...') }));
        usageEl = h('small', { class: 'hint' });
        body.append(h('div', { class: 'row gap' },
          h('button', { class: 'btn primary small', type: 'button', text: '💾 ' + t('Lưu'), onclick: ctx.guard(save, 'lưu', 'save') }), searchEl), chipsEl, gridEl, usageEl);
      },
      onOpen: () => renderAll(),
    });
    ui.addButton({ id: 'library', icon: '📚', label: 'Thư viện', feature: 'browse', onClick: () => panel.toggle() });

    async function openNotebook(id) {
      if (id === store.getDoc().id && !store.getUI().dirty) { panel.close(); return; }
      if (store.getUI().dirty && !(await ui.confirm('Bỏ các thay đổi chưa lưu?'))) return;
      const d = await (await libReady).loadNotebook(id);
      if (!d) { ui.toast('Không đọc được sổ', 'error'); return; }
      store.replaceDoc(d);
      ctx.canvas.fitWidth();
      panel.close();
      ui.toast(t('Đã mở "{name}"', { name: d.name }), 'success');
    }
    ctx.commands.register('open', openNotebook, { feature: 'browse' });

    // Vẽ lại tuần tự: lần vẽ sau thay kết quả lần trước, không bị chồng do bất đồng bộ.
    let renderSeq = 0;
    const renderAll = ctx.guard(async () => {
      if (!panel.isOpen() || !gridEl) return;
      const seq = ++renderSeq;
      const lib = await libReady;
      const projects = await lib.projects();
      const query = ctx.isFeatureEnabled('search') ? st.filter.query : '';
      if (!ctx.isFeatureEnabled('projects')) st.filter.project = 'all';
      const items = await lib.list({ projectId: st.filter.project, query });
      if (seq !== renderSeq) return;
      renderChips(projects);
      paintGrid(items, projects);
      const info = await storageInfo().catch(() => null);
      if (usageEl) usageEl.textContent = info?.quota ? `${t('Bộ nhớ: {used} / {quota}', { used: fmtBytes(info.usage), quota: fmtBytes(info.quota) })} · ${lib.kind}` : lib.kind;
    }, 'vẽ thư viện');
    const renderGrid = renderAll;

    // ===== F3. Project =====
    function renderChips(projects) {
      if (!ctx.isFeatureEnabled('projects')) { chipsEl.hidden = true; return; }
      chipsEl.hidden = false;
      const chip = (value, label, color) => h('button', {
        class: 'chip' + (st.filter.project === value ? ' on' : ''), type: 'button',
        style: color ? `--chip:${color}` : '', onclick: () => { st.filter.project = value; renderAll(); },
      }, color ? h('i', { class: 'chip-dot' }) : null, t(label));
      const cur = projects.find((p) => p.id === st.filter.project);
      chipsEl.replaceChildren(
        chip('all', 'Tất cả sổ'), chip('none', 'Không thuộc project'),
        ...projects.map((p) => chip(p.id, p.name, p.color)),
        h('button', { class: 'chip add', type: 'button', text: '+ ' + t('Project mới'), onclick: ctx.guard(createProjectDialog, 'tạo project', 'projects') }),
        cur ? h('button', { class: 'chip danger', type: 'button', title: t('Xóa project'), text: '🗑 ' + cur.name, onclick: ctx.guard(async () => {
          if (!(await ui.confirm(t('Xóa project "{name}"? Các sổ trong project được giữ lại.', { name: cur.name })))) return;
          await (await libReady).deleteProject(cur.id);
          if (store.getDoc().meta.projectId === cur.id) store.commitDoc((d) => { d.meta.projectId = null; }, { history: false, pages: [] });
          st.filter.project = 'all';
          renderAll();
        }, 'xóa project', 'projects') }) : null);
    }
    ctx.commands.register('createProject', async (name, color) => (await libReady).createProject(name, color), { feature: 'projects' });

    // ===== F4. Tìm sổ ===== (ô tìm kiếm trong panel; ẩn nếu tính năng bị tắt)
    function paintGrid(items, projects) {
      searchEl.hidden = !ctx.isFeatureEnabled('search');
      const curId = store.getDoc().id;
      if (!items.length) {
        gridEl.replaceChildren(h('p', { class: 'muted', text: t('Chưa có sổ nào. Bấm Lưu để đưa sổ đang mở vào thư viện.') }));
        return;
      }
      gridEl.replaceChildren(...items.map((n) => {
        const proj = n.projectId ? projects.find((p) => p.id === n.projectId) : null;
        return h('article', { class: 'lib-card' + (n.id === curId ? ' current' : '') },
          h('button', { class: 'lib-thumb', type: 'button', onclick: ctx.guard(() => openNotebook(n.id), 'mở sổ', 'browse') },
            n.thumb ? h('img', { src: n.thumb, alt: '' }) : h('span', { text: '📒' }),
            n.id === curId ? h('em', { class: 'badge ok', text: t('Đang mở') }) : null),
          h('div', { class: 'lib-name', title: n.name, text: n.name }),
          h('div', { class: 'lib-meta' },
            proj ? h('i', { class: 'chip-dot', style: `--chip:${proj.color}`, title: proj.name }) : null,
            `${new Date(n.updated).toLocaleDateString('vi-VN')} · ${t('{n} trang', { n: n.pages })}`),
          manageButtons(n, projects));
      }));
    }

    // ===== F5. Quản lý sổ =====
    function manageButtons(n, projects) {
      if (!ctx.isFeatureEnabled('manage')) return null;
      const act = (icon, title, fn) => h('button', { class: 'icon-btn', type: 'button', title: t(title), text: icon, onclick: ctx.guard(fn, title, 'manage') });
      return h('div', { class: 'lib-actions' },
        act('✎', 'Đổi tên', async () => {
          const v = await ui.dialog({ title: 'Đổi tên', fields: [{ name: 'name', label: 'Tên', value: n.name }] });
          if (!v || !(await (await libReady).rename(n.id, v.name))) return;
          if (n.id === store.getDoc().id) {
            const wasDirty = store.getUI().dirty;
            store.commitDoc((d) => { d.name = v.name.trim(); }, { history: false, label: 'Đổi tên', pages: [] });
            if (!wasDirty) store.markSaved();
          }
          renderAll();
        }),
        ctx.isFeatureEnabled('projects') ? act('⇄', 'Chuyển đến', async () => {
          const v = await ui.dialog({ title: 'Chuyển đến', fields: [{ name: 'project', label: 'Project', type: 'select', value: n.projectId || '',
            options: [{ value: '', label: 'Không thuộc project' }, ...projects.map((p) => ({ value: p.id, label: p.name }))] }] });
          if (!v) return;
          await (await libReady).move(n.id, v.project || null);
          if (n.id === store.getDoc().id) store.commitDoc((d) => { d.meta.projectId = v.project || null; }, { history: false, pages: [] });
          renderAll();
        }) : null,
        act('⧉', 'Nhân bản', async () => { await (await libReady).duplicate(n.id); renderAll(); }),
        act('🗑', 'Xóa sổ', async () => {
          if (!(await ui.confirm(t('Xóa sổ "{name}" khỏi thư viện?', { name: n.name })))) return;
          await (await libReady).remove(n.id);
          renderAll();
        }));
    }

    ctx.bus.on('doc:replaced', () => renderAll());
    ctx.bus.on('modules:changed', () => renderAll());
  },

  async selfTest(ctx) {
    const lib = createLibrary(createMemoryKV());
    const p = await lib.createProject('Toán 10');
    const doc = { format: 'nmath', id: 'nb1', name: 'Hình học – Chương 1', pages: [{ objects: [] }], meta: { projectId: p.id } };
    await lib.saveNotebook(doc);
    const found = (await lib.list({ query: 'hinh hoc' })).length === 1;
    const inProject = (await lib.list({ projectId: p.id })).length === 1;
    await lib.rename('nb1', 'Đổi tên');
    const renamed = (await lib.loadNotebook('nb1')).name === 'Đổi tên';
    const dup = await lib.duplicate('nb1');
    await lib.deleteProject(p.id);
    const moved = (await lib.list({ projectId: 'none' })).length === 2;
    await lib.remove(dup.id);
    const real = await ctx.state.libReady;
    return [
      { name: 'Lưu và tìm sổ không dấu', pass: found },
      { name: 'Lọc theo project', pass: inProject },
      { name: 'Đổi tên sổ', pass: renamed },
      { name: 'Xóa project giữ lại sổ', pass: moved },
      { name: 'Nhân bản & xóa sổ', pass: (await lib.list()).length === 1 },
      { name: 'Kho lưu trữ thật đã mở', pass: !!real, detail: real?.kind },
    ];
  },
};
});
