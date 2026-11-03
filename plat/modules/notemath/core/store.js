NM.def('core/store', function (__req, __exp) {
/**
 * Kho dữ liệu trung tâm: tài liệu (sổ) + trạng thái giao diện.
 * Mọi thay đổi tài liệu đi qua commitDoc(): nếu hàm thay đổi của module ném lỗi,
 * tài liệu được KHÔI PHỤC nguyên trạng → lỗi một module không làm hỏng dữ liệu chung.
 */
const { createHistory } = __req('core/history');
const { uid } = __req('core/objects');

const DEFAULT_NAME = 'Sổ chưa đặt tên';
const DEFAULT_PAPER = { type: 'grid', color: '#cfdbe9' };

function createPage() {
  return { id: uid('pg'), objects: [], background: null };
}

function createEmptyDoc(name = DEFAULT_NAME) {
  const now = Date.now();
  return {
    format: 'nrn',
    version: 1,
    id: uid('nb'),
    name,
    paper: { ...DEFAULT_PAPER },
    pages: [createPage()],
    meta: { created: now, updated: now, projectId: null, lastPage: 0 },
  };
}

/** Kiểm tra + chuẩn hoá tài liệu đọc từ file/thư viện. */
function normalizeDoc(d) {
  if (!d || typeof d !== 'object') throw new Error('Dữ liệu sổ không hợp lệ');
  if (d.format !== 'nrn') throw new Error('Không phải file sổ NoteMath (.nrn)');
  if (!Array.isArray(d.pages) || !d.pages.length) throw new Error('Sổ không có trang nào');
  const doc = structuredClone(d);
  doc.id ||= uid('nb');
  doc.name ||= DEFAULT_NAME;
  doc.version ||= 1;
  doc.paper = { ...DEFAULT_PAPER, ...(doc.paper || {}) };
  doc.meta = { created: Date.now(), updated: Date.now(), projectId: null, lastPage: 0, ...(doc.meta || {}) };
  doc.pages = doc.pages.map((p) => ({
    id: p?.id || uid('pg'),
    background: p?.background ?? null,
    objects: Array.isArray(p?.objects)
      ? p.objects.filter((o) => o && typeof o.type === 'string' && Number.isFinite(o.x) && Number.isFinite(o.y))
      : [],
  }));
  return doc;
}

function createStore(bus) {
  let doc = createEmptyDoc();
  const ui = { currentPage: 0, activeTool: null, dirty: false };
  const history = createHistory({ limit: 100 });

  const clamp = () => {
    ui.currentPage = Math.max(0, Math.min(ui.currentPage, doc.pages.length - 1));
  };

  const store = {
    getDoc: () => doc,
    getUI: () => ui,
    currentPageIndex: () => { clamp(); return ui.currentPage; },
    currentPage: () => { clamp(); return doc.pages[ui.currentPage]; },

    /**
     * Thay đổi tài liệu.
     * @param mutator (doc) => void | false  — trả false để huỷ thay đổi
     * @param opts.history  ghi vào lịch sử hoàn tác (mặc định true)
     * @param opts.rollback chụp ảnh để khôi phục khi lỗi (mặc định true)
     */
    commitDoc(mutator, { label = 'Chỉnh sửa', source = 'core', history: useHistory = true, rollback = true } = {}) {
      clamp();
      const before = useHistory || rollback ? structuredClone(doc) : null;
      let result;
      try {
        result = mutator(doc);
      } catch (err) {
        if (before) doc = before;
        throw err;
      }
      if (result === false) {
        if (before) doc = before;
        return false;
      }
      if (useHistory) history.push(before);
      doc.meta.updated = Date.now();
      ui.dirty = true;
      clamp();
      bus.emit('doc:changed', { label, source });
      return true;
    },

    replaceDoc(next, { source = 'core' } = {}) {
      doc = normalizeDoc(next);
      history.clear();
      ui.currentPage = Math.min(doc.meta.lastPage || 0, doc.pages.length - 1);
      ui.dirty = false;
      bus.emit('doc:replaced', { source });
      bus.emit('doc:changed', { label: 'Mở sổ', source });
      bus.emit('ui:changed', { patch: { currentPage: ui.currentPage }, source });
    },

    setUI(patch, source = 'core') {
      Object.assign(ui, patch);
      clamp();
      if ('currentPage' in patch) doc.meta.lastPage = ui.currentPage;
      bus.emit('ui:changed', { patch, source });
    },

    undo() {
      const prev = history.undo(structuredClone(doc));
      if (!prev) return false;
      doc = prev;
      ui.dirty = true;
      clamp();
      bus.emit('doc:changed', { label: 'Hoàn tác', source: 'history' });
      return true;
    },
    redo() {
      const next = history.redo(structuredClone(doc));
      if (!next) return false;
      doc = next;
      ui.dirty = true;
      clamp();
      bus.emit('doc:changed', { label: 'Làm lại', source: 'history' });
      return true;
    },
    canUndo: () => history.canUndo(),
    canRedo: () => history.canRedo(),
    markSaved() {
      ui.dirty = false;
      bus.emit('ui:changed', { patch: { dirty: false } });
    },

    // --- tiện ích thao tác đối tượng trên trang hiện tại ---
    addObjects(objs, opts = {}) {
      if (!objs.length) return false;
      return store.commitDoc((d) => { d.pages[ui.currentPage].objects.push(...objs); }, { label: 'Thêm', ...opts });
    },
    updateObjects(ids, fn, opts = {}) {
      const set = new Set(ids);
      return store.commitDoc((d) => {
        let n = 0;
        for (const o of d.pages[ui.currentPage].objects) if (set.has(o.id)) { fn(o); n++; }
        if (!n) return false;
      }, { label: 'Sửa', ...opts });
    },
    removeObjects(ids, opts = {}) {
      const set = new Set(ids);
      if (!set.size) return false;
      return store.commitDoc((d) => {
        const pg = d.pages[ui.currentPage];
        const n = pg.objects.length;
        pg.objects = pg.objects.filter((o) => !set.has(o.id));
        if (pg.objects.length === n) return false;
      }, { label: 'Xóa', ...opts });
    },
    findObject(id) {
      return store.currentPage().objects.find((o) => o.id === id) || null;
    },
  };
  return store;
}
Object.assign(__exp, { DEFAULT_NAME, DEFAULT_PAPER, createPage, createEmptyDoc, normalizeDoc, createStore });
});
