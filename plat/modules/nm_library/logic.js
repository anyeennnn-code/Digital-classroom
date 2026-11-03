NM.def('modules/library/logic', function (__req, __exp) {
/**
 * Kho thư viện sổ + project trên một storage kiểu localStorage.
 * Thuần logic, test được bằng Node với createMemoryStorage().
 */
const { uid } = __req('core/objects');

const PROJECT_COLORS = ['#8b1e3f', '#1f6feb', '#2a9d3f', '#e8590c', '#7b2cbf', '#495057'];

/** Bỏ dấu tiếng Việt + chữ thường để tìm kiếm. */
function normalizeText(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();
}

function createLibrary(storage, { prefix = 'phs.notemath.lib' } = {}) {
  const IDX = `${prefix}.index`;
  const docKey = (id) => `${prefix}.doc.${id}`;

  function load() {
    try {
      const v = JSON.parse(storage.getItem(IDX) || 'null');
      if (v && Array.isArray(v.notebooks) && Array.isArray(v.projects)) return v;
    } catch { /* chỉ mục hỏng → tạo mới */ }
    return { projects: [], notebooks: [] };
  }
  const save = (idx) => storage.setItem(IDX, JSON.stringify(idx));

  const api = {
    projects: () => load().projects,
    project: (id) => load().projects.find((p) => p.id === id) || null,

    createProject(name, color = PROJECT_COLORS[0]) {
      name = String(name || '').trim();
      if (!name) throw new Error('Tên project không được để trống');
      const idx = load();
      const p = { id: uid('pj'), name, color, created: Date.now() };
      idx.projects.push(p);
      save(idx);
      return p;
    },
    renameProject(id, name) {
      const idx = load();
      const p = idx.projects.find((x) => x.id === id);
      if (!p || !String(name).trim()) return false;
      p.name = String(name).trim();
      save(idx);
      return true;
    },
    deleteProject(id) {
      const idx = load();
      idx.projects = idx.projects.filter((p) => p.id !== id);
      for (const n of idx.notebooks) if (n.projectId === id) n.projectId = null;
      save(idx);
      // cập nhật projectId trong dữ liệu sổ
      for (const n of idx.notebooks) {
        const d = api.loadNotebook(n.id);
        if (d && d.meta?.projectId === id) { d.meta.projectId = null; storage.setItem(docKey(n.id), JSON.stringify(d)); }
      }
    },

    /** projectId: 'all' | 'none' | id; query: chuỗi tìm (không phân biệt dấu). */
    list({ projectId = 'all', query = '' } = {}) {
      const q = normalizeText(query);
      return load().notebooks
        .filter((n) => projectId === 'all' || (projectId === 'none' ? !n.projectId : n.projectId === projectId))
        .filter((n) => !q || normalizeText(n.name).includes(q))
        .sort((a, b) => b.updated - a.updated);
    },
    has: (id) => load().notebooks.some((n) => n.id === id),

    saveNotebook(doc, { thumb = null } = {}) {
      storage.setItem(docKey(doc.id), JSON.stringify(doc));
      const idx = load();
      const meta = {
        id: doc.id, name: doc.name, projectId: doc.meta?.projectId ?? null,
        updated: Date.now(), pages: doc.pages.length, thumb,
      };
      const i = idx.notebooks.findIndex((n) => n.id === doc.id);
      if (i >= 0) idx.notebooks[i] = { ...idx.notebooks[i], ...meta, thumb: thumb ?? idx.notebooks[i].thumb };
      else idx.notebooks.push(meta);
      save(idx);
      return meta;
    },
    loadNotebook(id) {
      try { return JSON.parse(storage.getItem(docKey(id)) || 'null'); } catch { return null; }
    },
    rename(id, name) {
      name = String(name || '').trim();
      if (!name) return false;
      const idx = load();
      const n = idx.notebooks.find((x) => x.id === id);
      if (!n) return false;
      n.name = name;
      save(idx);
      const d = api.loadNotebook(id);
      if (d) { d.name = name; storage.setItem(docKey(id), JSON.stringify(d)); }
      return true;
    },
    move(id, projectId) {
      const idx = load();
      const n = idx.notebooks.find((x) => x.id === id);
      if (!n) return false;
      n.projectId = projectId || null;
      save(idx);
      const d = api.loadNotebook(id);
      if (d) { d.meta = { ...(d.meta || {}), projectId: projectId || null }; storage.setItem(docKey(id), JSON.stringify(d)); }
      return true;
    },
    duplicate(id) {
      const d = api.loadNotebook(id);
      const src = load().notebooks.find((x) => x.id === id);
      if (!d || !src) return null;
      d.id = uid('nb');
      d.name = `${d.name} (bản sao)`;
      return api.saveNotebook(d, { thumb: src.thumb });
    },
    remove(id) {
      const idx = load();
      idx.notebooks = idx.notebooks.filter((n) => n.id !== id);
      save(idx);
      storage.removeItem(docKey(id));
    },
  };
  return api;
}
Object.assign(__exp, { PROJECT_COLORS, normalizeText, createLibrary });
});
