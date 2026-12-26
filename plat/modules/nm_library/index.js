NM.def('modules/library/index', function (__req, __exp) {
/**
 * MODULE: Thư viện & project (Phần B — mục 4.2, 4.5, 5)
 * Lưu sổ vào thư viện trong trình duyệt, chia theo project, tìm kiếm, quản lý sổ.
 */
const { DEFAULT_NAME } = __req('core/store');
const { openKV, createMemoryKV, storageInfo } = __req('core/kv');
const { createLibrary, PROJECT_COLORS, libMerge } = __req('modules/library/logic');

const EN = {
  'Thư viện & project': 'Library & projects', 'Cả project': 'Whole project', 'Thư mục': 'Folder', 'Thư mục mới': 'New folder', 'Sửa thư mục': 'Edit folder', 'Xóa thư mục': 'Delete folder', 'Tên thư mục': 'Folder name', 'Ví dụ: Chương 1 – Hàm số': 'e.g. Chapter 1 – Functions', 'Xóa thư mục "{name}"? Các sổ trong đó được giữ lại trong project.': 'Delete folder "{name}"? Its notebooks stay in the project.', 'Project, thư mục': 'Projects, folders', 'Thư viện': 'Library', 'Lưu': 'Save', 'Lưu sổ': 'Save notebook',
  'Tên': 'Name', 'Ví dụ: Hình học 10 – Chương 1': 'e.g. Geometry 10 – Chapter 1', 'Project': 'Project',
  'Không thuộc project': 'No project', '+ Project mới...': '+ New project...', 'Project mới': 'New project',
  'Tên project': 'Project name', 'Màu': 'Color', 'Tất cả sổ': 'All notebooks', 'Tìm sổ...': 'Search notebooks...',
  'Chưa có sổ nào. Bấm Lưu để đưa sổ đang mở vào thư viện.': 'No notebooks yet. Click Save to add the open notebook.',
  'Không tìm thấy sổ có tên “{q}”.': 'No notebook named “{q}”.', 'Chưa có sổ nào trong mục này.': 'No notebooks here yet.', 'Xóa tìm kiếm': 'Clear search', 'Trình duyệt không cho lưu lâu dài: sổ chỉ giữ tới khi đóng trang. Hãy dùng Lưu tệp.': 'This browser does not allow permanent storage: notebooks last until the page closes. Use Save file.',
  'Đang mở': 'Open', 'Đổi tên': 'Rename', 'Chuyển đến': 'Move to', 'Nhân bản': 'Duplicate', 'Xóa sổ': 'Delete',
  'Xóa sổ "{name}" khỏi thư viện?': 'Delete "{name}" from the library?', 'Đã lưu "{name}"': 'Saved "{name}"',
  'Không lưu được: {msg}': 'Could not save: {msg}', '✓ Đã tự lưu': '✓ Autosaved', 'Bỏ các thay đổi chưa lưu?': 'Discard unsaved changes?',
  'Xóa project "{name}"? Các sổ trong project được giữ lại.': 'Delete project "{name}"? Notebooks are kept.',
  'Đã mở "{name}"': 'Opened "{name}"', 'Đã chuyển {n} sổ từ thư viện cũ sang bộ nhớ mới': 'Moved {n} notebooks to the new storage', 'Đã gộp {n} mục lưu tạm (lúc kho chính mở chậm) vào thư viện': 'Merged {n} items saved temporarily (while the main storage was slow to open) into the library', 'Bộ nhớ: {used} / {quota}': 'Storage: {used} / {quota}', 'Đang tải thư viện...': 'Loading library...', 'Xóa project': 'Delete project', '{n} trang': '{n} pages', 'Lưu vào thư viện': 'Save to library',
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
    { id: 'projects', name: 'Project, thư mục', description: 'Tạo project (có màu), thư mục con trong project (có màu), lọc, chuyển sổ, xóa project / thư mục.' },
    { id: 'search', name: 'Tìm sổ', description: 'Tìm theo tên, không phân biệt dấu và hoa/thường.' },
    { id: 'manage', name: 'Quản lý sổ', description: 'Đổi tên, chuyển project, nhân bản, xóa sổ.' },
  ],

  init(ctx) {
    const { store, ui, t } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const st = ctx.state;
    st.filter = { project: 'all', folder: 'all', query: '' };
    const COLOR_NAMES = ['Đỏ đô', 'Xanh dương', 'Xanh lá', 'Cam', 'Tím', 'Xám'];

    // Kho IndexedDB mở bất đồng bộ — không chặn khởi động; các thao tác tự chờ kho sẵn sàng.
    const libReady = openKV('notemath', { merge: libMerge }).then(async (kv) => {
      const lib = createLibrary(kv);
      if (kv.merged) ui.toast(t('Đã gộp {n} mục lưu tạm (lúc kho chính mở chậm) vào thư viện', { n: kv.merged }), 'success', 4000);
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
          { name: 'color', label: 'Màu', type: 'select', options: PROJECT_COLORS.map((c, i) => ({ value: c, label: COLOR_NAMES[i] })) },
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
      const folders = projectId ? await lib.folders(projectId) : [];
      const folderId = folders.some((f) => f.id === st.filter.folder) ? st.filter.folder : null; // đang xem một thư mục → lưu vào đó
      store.commitDoc((d) => { d.name = name; d.meta.projectId = projectId; d.meta.folderId = folderId; }, { history: false, label: 'Lưu', pages: [] });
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
      // sổ đang mở: giữ nguyên phần đang viết, không nạp lại bản đã lưu
      if (id === store.getDoc().id) { panel.close(); return; }
      const viaTabs = ctx.commands.has('notebook.openDoc'); // có phân hệ Sổ: mở ở tab mới (hoặc tab đang trống)
      if (!viaTabs && store.getUI().dirty && !(await ui.confirm('Bỏ các thay đổi chưa lưu?'))) return;
      const d = await (await libReady).loadNotebook(id);
      if (!d) { ui.toast('Không đọc được sổ', 'error'); return; }
      if (viaTabs) ctx.commands.execute('notebook.openDoc', d);
      else { store.replaceDoc(d); ctx.canvas.fitWidth(); }
      panel.close();
      ui.toast(t('Đã mở "{name}"', { name: d.name }), 'success');
    }
    ctx.commands.register('open', openNotebook, { feature: 'browse' });
    ctx.commands.register('load', async (id) => (await libReady).loadNotebook(id));
    /** Sửa cả sổ đang mở ở tab khác (tên, project, thư mục). */
    const patchTabs = (fn) => { if (ctx.commands.has('notebook.patchTabs')) ctx.commands.execute('notebook.patchTabs', fn); };

    // Vẽ lại tuần tự: lần vẽ sau thay kết quả lần trước, không bị chồng do bất đồng bộ.
    let renderSeq = 0;
    const renderAll = ctx.guard(async () => {
      if (!panel.isOpen() || !gridEl) return;
      const seq = ++renderSeq;
      const lib = await libReady;
      const projects = await lib.projects();
      const query = ctx.isFeatureEnabled('search') ? st.filter.query : '';
      if (!ctx.isFeatureEnabled('projects')) st.filter.project = 'all';
      const folders = await lib.folders();
      if (!folders.some((f) => f.id === st.filter.folder && f.projectId === st.filter.project)) st.filter.folder = 'all';
      const items = await lib.list({ projectId: st.filter.project, folderId: st.filter.folder, query });
      if (seq !== renderSeq) return;
      renderChips(projects, folders);
      paintGrid(items, projects);
      const info = await storageInfo().catch(() => null);
      if (usageEl) usageEl.textContent = info?.quota ? `${t('Bộ nhớ: {used} / {quota}', { used: fmtBytes(info.usage), quota: fmtBytes(info.quota) })}` : '';
      if (usageEl && lib.kind === 'memory') usageEl.textContent = t('Trình duyệt không cho lưu lâu dài: sổ chỉ giữ tới khi đóng trang. Hãy dùng Lưu tệp.');
    }, 'vẽ thư viện');
    const renderGrid = renderAll;

    // ===== F3. Project =====
    async function folderDialog(projectId, f) {
      const v = await ui.dialog({
        title: f ? 'Sửa thư mục' : 'Thư mục mới',
        fields: [
          { name: 'name', label: 'Tên thư mục', value: f?.name || '', placeholder: 'Ví dụ: Chương 1 – Hàm số' },
          { name: 'color', label: 'Màu', type: 'select', value: f?.color || PROJECT_COLORS[1], options: PROJECT_COLORS.map((c, i) => ({ value: c, label: COLOR_NAMES[i] })) },
        ],
      });
      if (!v || !String(v.name || '').trim()) return;
      const lib = await libReady;
      if (f) await lib.updateFolder(f.id, v); else st.filter.folder = (await lib.createFolder(projectId, v.name, v.color)).id;
      renderAll();
    }
    ctx.commands.register('createFolder', async (projectId, name, color) => (await libReady).createFolder(projectId, name, color), { feature: 'projects' });
    function renderChips(projects, folders = []) {
      if (!ctx.isFeatureEnabled('projects')) { chipsEl.hidden = true; return; }
      chipsEl.hidden = false;
      const chip = (value, label, color) => h('button', {
        class: 'chip' + (st.filter.project === value ? ' on' : ''), type: 'button',
        style: color ? `--chip:${color}` : '', onclick: () => { st.filter.project = value; renderAll(); },
      }, color ? h('i', { class: 'chip-dot' }) : null, t(label));
      const cur = projects.find((p) => p.id === st.filter.project);
      chipsEl.replaceChildren(...[   // replaceChildren viết null thành chữ “null” nên phải lọc
        chip('all', 'Tất cả sổ'), chip('none', 'Không thuộc project'),
        ...projects.map((p) => chip(p.id, p.name, p.color)),
        h('button', { class: 'chip add', type: 'button', text: '+ ' + t('Project mới'), onclick: ctx.guard(createProjectDialog, 'tạo project', 'projects') }),
        cur ? h('button', { class: 'chip danger', type: 'button', title: t('Xóa project'), text: '🗑 ' + cur.name, onclick: ctx.guard(async () => {
          if (!(await ui.confirm(t('Xóa project "{name}"? Các sổ trong project được giữ lại.', { name: cur.name })))) return;
          await (await libReady).deleteProject(cur.id);
          if (store.getDoc().meta.projectId === cur.id) store.commitDoc((d) => { d.meta.projectId = null; }, { history: false, pages: [] });
          patchTabs((d) => (d.meta.projectId === cur.id ? { meta: { projectId: null, folderId: null } } : null));
          st.filter.project = 'all';
          renderAll();
        }, 'xóa project', 'projects') }) : null].filter(Boolean));
      // thư mục con của project đang chọn (mục 5)
      if (!cur) return;
      const fs = folders.filter((f) => f.projectId === cur.id), curF = fs.find((f) => f.id === st.filter.folder);
      const fchip = (value, label, color) => h('button', {
        class: 'chip small' + (st.filter.folder === value ? ' on' : ''), type: 'button', dataset: { folder: value },
        style: color ? `--chip:${color}` : '', onclick: () => { st.filter.folder = value; renderAll(); },
      }, color ? h('i', { class: 'chip-dot' }) : null, t(label));
      chipsEl.append(h('div', { class: 'chips folders' },
        fchip('all', 'Cả project'), ...fs.map((f) => fchip(f.id, f.name, f.color)),
        h('button', { class: 'chip add small', type: 'button', text: '+ ' + t('Thư mục'), onclick: ctx.guard(() => folderDialog(cur.id), 'tạo thư mục', 'projects') }),
        curF ? h('button', { class: 'chip small', type: 'button', title: t('Sửa thư mục'), text: '✎ ' + curF.name, onclick: ctx.guard(() => folderDialog(cur.id, curF), 'sửa thư mục', 'projects') }) : null,
        curF ? h('button', { class: 'chip danger small', type: 'button', title: t('Xóa thư mục'), text: '🗑', onclick: ctx.guard(async () => {
          if (!(await ui.confirm(t('Xóa thư mục "{name}"? Các sổ trong đó được giữ lại trong project.', { name: curF.name })))) return;
          await (await libReady).deleteFolder(curF.id);
          if (store.getDoc().meta.folderId === curF.id) store.commitDoc((d) => { d.meta.folderId = null; }, { history: false, pages: [] });
          patchTabs((d) => (d.meta.folderId === curF.id ? { meta: { folderId: null } } : null));
          st.filter.folder = 'all';
          renderAll();
        }, 'xóa thư mục', 'projects') }) : null));
    }
    ctx.commands.register('createProject', async (name, color) => (await libReady).createProject(name, color), { feature: 'projects' });

    // ===== F4. Tìm sổ ===== (ô tìm kiếm trong panel; ẩn nếu tính năng bị tắt)
    function paintGrid(items, projects) {
      searchEl.hidden = !ctx.isFeatureEnabled('search');
      const curId = store.getDoc().id;
      if (!items.length) {
        const q = ctx.isFeatureEnabled('search') ? st.filter.query.trim() : '', loc = st.filter.project !== 'all';
        gridEl.replaceChildren(h('p', { class: 'muted', text: q ? t('Không tìm thấy sổ có tên “{q}”.', { q }) : t(loc ? 'Chưa có sổ nào trong mục này.' : 'Chưa có sổ nào. Bấm Lưu để đưa sổ đang mở vào thư viện.') }),
          q ? h('button', { class: 'btn small', type: 'button', text: t('Xóa tìm kiếm'), onclick: () => { st.filter.query = ''; searchEl.value = ''; renderAll(); searchEl.focus(); } }) : '');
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
          } else patchTabs((d) => (d.id === n.id ? { name: v.name.trim() } : null));
          renderAll();
        }),
        ctx.isFeatureEnabled('projects') ? act('⇄', 'Chuyển đến', async () => {
          const fs = await (await libReady).folders();
          const opts = [{ value: '', label: 'Không thuộc project' }];
          for (const p of projects) { opts.push({ value: p.id, label: p.name }); for (const f of fs.filter((x) => x.projectId === p.id)) opts.push({ value: 'fd:' + f.id, label: `${p.name} / ${f.name}` }); }
          const v = await ui.dialog({ title: 'Chuyển đến', fields: [{ name: 'project', label: 'Project', type: 'select', value: n.folderId ? 'fd:' + n.folderId : n.projectId || '', options: opts }] });
          if (!v) return;
          const isF = String(v.project).startsWith('fd:'), folderId = isF ? v.project.slice(3) : null;
          const projectId = isF ? fs.find((f) => f.id === folderId)?.projectId : v.project || null;
          await (await libReady).move(n.id, projectId, folderId);
          if (n.id === store.getDoc().id) store.commitDoc((d) => { d.meta.projectId = projectId; d.meta.folderId = folderId; }, { history: false, pages: [] });
          else patchTabs((d) => (d.id === n.id ? { meta: { projectId, folderId } } : null));
          renderAll();
        }) : null,
        act('⧉', 'Nhân bản', async () => { await (await libReady).duplicate(n.id); renderAll(); }),
        act('🗑', 'Xóa sổ', async () => {
          if (!(await ui.confirm(t('Xóa sổ "{name}" khỏi thư viện?', { name: n.name })))) return;
          await (await libReady).remove(n.id);
          ctx.bus.emit('library:removed', { id: n.id });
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
