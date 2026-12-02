NM.def('modules/library/logic', function (__req, __exp) {
/**
 * Kho thư viện sổ + project trên kho khoá–giá trị bất đồng bộ (IndexedDB qua core/kv.js).
 * Thuần logic, test được bằng Node với createMemoryKV().
 */
const { uid } = __req('core/objects');

const PROJECT_COLORS = ['#8b1e3f', '#1f6feb', '#2a9d3f', '#e8590c', '#7b2cbf', '#495057'];
const IDX = 'lib.index';
const docKey = (id) => `lib.doc.${id}`;

/** Bỏ dấu tiếng Việt + chữ thường để tìm kiếm. */
function normalizeText(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();
}

function createLibrary(kv) {
  // Chỉ mục nhỏ được giữ trong bộ nhớ sau lần đọc đầu → các thao tác liệt kê/tìm kiếm tức thì.
  let cache = null;
  // Ghi tuần tự để hai thao tác đồng thời không ghi đè chỉ mục của nhau.
  let queue = Promise.resolve();
  const serial = (fn) => { const p = queue.then(fn, fn); queue = p.catch(() => {}); return p; };

  async function load() {
    if (cache) return cache;
    const v = await kv.get(IDX);
    cache = v && Array.isArray(v.notebooks) && Array.isArray(v.projects) ? v : { projects: [], notebooks: [] };
    if (!Array.isArray(cache.folders)) cache.folders = []; // thư mục con trong project (mục 5)
    return cache;
  }
  const save = (idx) => kv.set(IDX, idx);

  const api = {
    kind: kv.kind,
    load,
    async projects() { return (await load()).projects; },
    async project(id) { return (await load()).projects.find((p) => p.id === id) || null; },

    createProject: (name, color = PROJECT_COLORS[0]) => serial(async () => {
      name = String(name || '').trim();
      if (!name) throw new Error('Tên project không được để trống');
      const idx = await load();
      const p = { id: uid('pj'), name, color, created: Date.now() };
      idx.projects.push(p);
      await save(idx);
      return p;
    }),
    renameProject: (id, name) => serial(async () => {
      const idx = await load();
      const p = idx.projects.find((x) => x.id === id);
      if (!p || !String(name).trim()) return false;
      p.name = String(name).trim();
      await save(idx);
      return true;
    }),
    // ----- thư mục con: { id, name, color, projectId } -----
    async folders(projectId) { return (await load()).folders.filter((f) => !projectId || f.projectId === projectId); },
    createFolder: (projectId, name, color = PROJECT_COLORS[1]) => serial(async () => {
      name = String(name || '').trim();
      if (!name) throw new Error('Tên thư mục không được để trống');
      const idx = await load();
      if (!idx.projects.some((p) => p.id === projectId)) throw new Error('Thư mục phải nằm trong một project');
      const f = { id: uid('fd'), name, color, projectId, created: Date.now() };
      idx.folders.push(f);
      await save(idx);
      return f;
    }),
    updateFolder: (id, { name, color } = {}) => serial(async () => {
      const idx = await load();
      const f = idx.folders.find((x) => x.id === id);
      if (!f) return false;
      if (name != null && String(name).trim()) f.name = String(name).trim();
      if (color) f.color = color;
      await save(idx);
      return true;
    }),
    deleteFolder: (id) => serial(async () => {
      const idx = await load();
      idx.folders = idx.folders.filter((f) => f.id !== id);
      for (const n of idx.notebooks) if (n.folderId === id) n.folderId = null; // sổ ở lại project
      await save(idx);
    }),
    deleteProject: (id) => serial(async () => {
      const idx = await load();
      idx.projects = idx.projects.filter((p) => p.id !== id);
      idx.folders = idx.folders.filter((f) => f.projectId !== id);
      const affected = idx.notebooks.filter((n) => n.projectId === id);
      for (const n of affected) { n.projectId = null; n.folderId = null; }
      await save(idx);
      for (const n of affected) {
        const d = await kv.get(docKey(n.id));
        if (d) { d.meta = { ...(d.meta || {}), projectId: null }; await kv.set(docKey(n.id), d); }
      }
    }),

    /** projectId: 'all' | 'none' | id; query: chuỗi tìm (không phân biệt dấu). */
    async list({ projectId = 'all', folderId = 'all', query = '' } = {}) {
      const q = normalizeText(query);
      return (await load()).notebooks
        .filter((n) => projectId === 'all' || (projectId === 'none' ? !n.projectId : n.projectId === projectId))
        .filter((n) => folderId === 'all' || (folderId === 'none' ? !n.folderId : n.folderId === folderId))
        .filter((n) => !q || normalizeText(n.name).includes(q))
        .sort((a, b) => b.updated - a.updated);
    },
    async has(id) { return (await load()).notebooks.some((n) => n.id === id); },

    saveNotebook: (doc, { thumb = null } = {}) => serial(async () => {
      await kv.set(docKey(doc.id), doc);
      const idx = await load();
      const meta = { id: doc.id, name: doc.name, projectId: doc.meta?.projectId ?? null, folderId: doc.meta?.folderId ?? null, updated: Date.now(), pages: doc.pages.length, thumb };
      const i = idx.notebooks.findIndex((n) => n.id === doc.id);
      if (i >= 0) idx.notebooks[i] = { ...idx.notebooks[i], ...meta, thumb: thumb ?? idx.notebooks[i].thumb };
      else idx.notebooks.push(meta);
      await save(idx);
      return meta;
    }),
    loadNotebook: async (id) => (await kv.get(docKey(id))) ?? null,

    rename: (id, name) => serial(async () => {
      name = String(name || '').trim();
      if (!name) return false;
      const idx = await load();
      const n = idx.notebooks.find((x) => x.id === id);
      if (!n) return false;
      n.name = name;
      await save(idx);
      const d = await kv.get(docKey(id));
      if (d) { d.name = name; await kv.set(docKey(id), d); }
      return true;
    }),
    move: (id, projectId, folderId = null) => serial(async () => {
      const idx = await load();
      const n = idx.notebooks.find((x) => x.id === id);
      if (!n) return false;
      const f = folderId ? idx.folders.find((x) => x.id === folderId) : null;
      if (f) projectId = f.projectId;
      n.projectId = projectId || null;
      n.folderId = f ? f.id : null;
      await save(idx);
      const d = await kv.get(docKey(id));
      if (d) { d.meta = { ...(d.meta || {}), projectId: projectId || null, folderId: n.folderId }; await kv.set(docKey(id), d); }
      return true;
    }),
    async duplicate(id) {
      const d = await kv.get(docKey(id));
      const src = (await load()).notebooks.find((x) => x.id === id);
      if (!d || !src) return null;
      d.id = uid('nb');
      d.name = `${d.name} (bản sao)`;
      return api.saveNotebook(d, { thumb: src.thumb });
    },
    remove: (id) => serial(async () => {
      const idx = await load();
      idx.notebooks = idx.notebooks.filter((n) => n.id !== id);
      await save(idx);
      await kv.del(docKey(id));
    }),

    /**
     * Chuyển thư viện cũ (localStorage, khoá "nr.lib.*") sang kho mới. Chạy 1 lần, an toàn khi gọi lại.
     * Trả về số sổ đã chuyển.
     */
    migrateFromLocalStorage: (ls, prefix = 'nr.lib') => serial(async () => {
      let old;
      try { old = JSON.parse(ls?.getItem(`${prefix}.index`) || 'null'); } catch { old = null; }
      if (!old || !Array.isArray(old.notebooks)) return 0;
      const idx = await load();
      let n = 0;
      for (const p of old.projects || []) if (!idx.projects.some((x) => x.id === p.id)) idx.projects.push(p);
      for (const meta of old.notebooks) {
        let d = null;
        try { d = JSON.parse(ls.getItem(`${prefix}.doc.${meta.id}`) || 'null'); } catch { /* sổ hỏng → bỏ qua */ }
        if (!d) continue;
        await kv.set(docKey(meta.id), d);
        if (!idx.notebooks.some((x) => x.id === meta.id)) idx.notebooks.push(meta);
        n++;
      }
      await save(idx);
      for (const meta of old.notebooks) ls.removeItem(`${prefix}.doc.${meta.id}`);
      ls.removeItem(`${prefix}.index`);
      return n;
    }),
  };
  return api;
}
/**
 * Gộp hai chỉ mục thư viện (core/kv.js mergeFromLocalStorage: bản IndexedDB và bản lưu tạm ở localStorage khi IndexedDB mở không kịp).
 * Hợp theo id: sổ, project, thư mục có ở bản tạm mà bản IndexedDB chưa có thì thêm vào; trùng id thì giữ bản sửa sau (updated lớn hơn).
 */
function mergeIndex(a, b) {
  const ok = (v) => v && typeof v === 'object';
  if (!ok(a)) return b; if (!ok(b)) return a;
  const un = (x, y) => {
    const out = (Array.isArray(x) ? x : []).slice();
    (Array.isArray(y) ? y : []).forEach((it) => {
      if (!it || it.id == null) return;
      const i = out.findIndex((o) => o && o.id === it.id);
      if (i < 0) out.push(it); else if ((it.updated || 0) > (out[i].updated || 0)) out[i] = it;
    });
    return out;
  };
  return { ...a, notebooks: un(a.notebooks, b.notebooks), projects: un(a.projects, b.projects), folders: un(a.folders, b.folders) };
}
const libMerge = (key, idbVal, lsVal) => (key === IDX ? mergeIndex(idbVal, lsVal) : idbVal);

Object.assign(__exp, { PROJECT_COLORS, normalizeText, createLibrary, mergeIndex, libMerge });
});
