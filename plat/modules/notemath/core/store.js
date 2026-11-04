NM.def('core/store', function (__req, __exp) {
/**
 * Kho dữ liệu trung tâm: tài liệu (sổ) + trạng thái giao diện.
 *
 * Mọi thay đổi tài liệu đi qua commitDoc(): nếu hàm thay đổi của module ném lỗi,
 * tài liệu được KHÔI PHỤC nguyên trạng → lỗi một module không làm hỏng dữ liệu chung.
 *
 * Hoàn tác "sao chép khi ghi" (copy-on-write):
 *  - Mỗi lần sửa chỉ sao chép các trang được sửa (mặc định: trang hiện tại).
 *    Các trang khác được DÙNG CHUNG giữa lịch sử và tài liệu, và bị đóng băng (Object.freeze)
 *    để không ai sửa nhầm. Sửa trang khác thì khai báo opts.pages = [i, ...] hoặc 'all'.
 *  - Ảnh lớn nằm trong kho tài sản doc.assets (id → dataURL), đối tượng chỉ giữ data.assetId.
 *    Kho này chỉ thêm, không sửa, nên không bao giờ phải sao chép khi hoàn tác.
 */
const { createHistory } = __req('core/history');
const { uid } = __req('core/objects');

const DEFAULT_NAME = 'Sổ chưa đặt tên';
const DEFAULT_PAPER = { type: 'grid', color: '#cfdbe9' };
const DOC_FORMAT = 'nmath';
const DOC_FORMATS = ['nmath', 'nrn']; // 'nrn' = định dạng cũ, vẫn mở được

function createPage(sheet = null) {
  return { id: uid('pg'), objects: [], background: null, ...(sheet ? { sheet } : {}) };
}
/** Sheet (mục 8): sổ chia thành nhiều sheet, mỗi trang thuộc đúng một sheet (page.sheet = id). */
function createSheet(name = 'Sheet 1') { return { id: uid('sh'), name }; }

function createEmptyDoc(name = DEFAULT_NAME) {
  const now = Date.now();
  const sh = createSheet();
  return {
    format: DOC_FORMAT,
    version: 2,
    id: uid('nb'),
    name,
    paper: { ...DEFAULT_PAPER },
    sheets: [sh],
    pages: [createPage(sh.id)],
    assets: {},
    meta: { created: now, updated: now, projectId: null, lastPage: 0 },
  };
}

/** Thêm tài sản (ảnh) vào doc, trả về id. Cùng nội dung → dùng lại id cũ. */
function putAsset(doc, dataURL) {
  doc.assets ||= {};
  for (const [id, v] of Object.entries(doc.assets)) if (v === dataURL) return id;
  const id = uid('as');
  doc.assets[id] = dataURL;
  return id;
}

/** Danh sách id tài sản đang được dùng (data.assetId của đối tượng, background.assetId của trang). */
function usedAssetIds(doc) {
  const used = new Set();
  for (const p of doc.pages) {
    if (p.background?.assetId) used.add(p.background.assetId);
    for (const o of p.objects) if (o.data?.assetId) used.add(o.data.assetId);
  }
  return used;
}

/** Kiểm tra + chuẩn hoá tài liệu đọc từ file/thư viện (tự nâng cấp định dạng cũ). */
function normalizeDoc(d) {
  if (!d || typeof d !== 'object') throw new Error('Dữ liệu sổ không hợp lệ');
  if (!DOC_FORMATS.includes(d.format)) throw new Error('Không phải file sổ NoteMath (.nmath)');
  if (!Array.isArray(d.pages) || !d.pages.length) throw new Error('Sổ không có trang nào');
  const doc = structuredClone(d);
  doc.format = DOC_FORMAT;
  doc.version = 2;
  doc.id ||= uid('nb');
  doc.name ||= DEFAULT_NAME;
  doc.paper = { ...DEFAULT_PAPER, ...(doc.paper || {}) };
  doc.assets = doc.assets && typeof doc.assets === 'object' ? { ...doc.assets } : {};
  doc.meta = { created: Date.now(), updated: Date.now(), projectId: null, lastPage: 0, ...(doc.meta || {}) };
  doc.pages = doc.pages.map((p) => {
    const page = {
      id: p?.id || uid('pg'),
      sheet: p?.sheet,
      background: p?.background ?? null,
      objects: Array.isArray(p?.objects)
        ? p.objects.filter((o) => o && typeof o.type === 'string' && Number.isFinite(o.x) && Number.isFinite(o.y))
        : [],
    };
    // nâng cấp v1: ảnh nhúng trực tiếp → kho tài sản
    if (page.background?.src) page.background = { assetId: putAsset(doc, page.background.src) };
    for (const o of page.objects) {
      if (typeof o.data?.src === 'string' && o.data.src.startsWith('data:')) {
        o.data.assetId = putAsset(doc, o.data.src);
        delete o.data.src;
      }
    }
    return page;
  });
  // sheet: sổ cũ chưa có → một sheet chứa mọi trang; trang trỏ tới sheet không tồn tại → về sheet đầu
  doc.sheets = Array.isArray(doc.sheets) ? doc.sheets.filter((s) => s && s.id).map((s) => ({ id: s.id, name: String(s.name || 'Sheet') })) : [];
  if (!doc.sheets.length) doc.sheets = [createSheet()];
  const ids = new Set(doc.sheets.map((s) => s.id));
  for (const p of doc.pages) if (!ids.has(p.sheet)) p.sheet = doc.sheets[0].id;
  doc.sheets = doc.sheets.filter((s) => doc.pages.some((p) => p.sheet === s.id));
  return doc;
}

function deepFreeze(o) {
  if (o === null || typeof o !== 'object' || Object.isFrozen(o)) return o;
  Object.freeze(o);
  for (const k of Object.keys(o)) deepFreeze(o[k]);
  return o;
}

/** Ảnh chụp nhẹ: chỉ sao chép phần "vỏ" của tài liệu; các trang dùng chung và bị đóng băng. */
function snapshot(doc) {
  for (const p of doc.pages) deepFreeze(p);
  return { ...doc, paper: { ...doc.paper }, meta: { ...doc.meta }, sheets: (doc.sheets || []).map((x) => ({ ...x })), pages: doc.pages.slice() };
}

function createStore(bus) {
  let doc = createEmptyDoc();
  const ui = { currentPage: 0, activeTool: null, dirty: false };
  const history = createHistory({ limit: 200 });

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
     * @param opts.rollback khôi phục khi lỗi (mặc định true)
     * @param opts.pages    chỉ số các trang sẽ sửa nội dung (mặc định [trang hiện tại]); 'all' = mọi trang
     */
    commitDoc(mutator, { label = 'Chỉnh sửa', source = 'core', history: useHistory = true, rollback = true, pages } = {}) {
      clamp();
      const needSnap = useHistory || rollback;
      const before = needSnap ? snapshot(doc) : null;
      const targets = pages === 'all' ? doc.pages.map((_, i) => i) : (pages ?? [ui.currentPage]);
      for (const i of targets) {
        const p = doc.pages[i];
        if (p && (needSnap || Object.isFrozen(p))) doc.pages[i] = structuredClone(p);
      }
      if (needSnap) { doc.meta = { ...doc.meta }; doc.paper = { ...doc.paper }; doc.sheets = (doc.sheets || []).map((x) => ({ ...x })); }
      let result;
      try {
        result = mutator(doc);
      } catch (err) {
        if (before) doc = { ...before, pages: before.pages.slice() };
        if (err instanceof TypeError && /read only|read-only|not extensible|frozen/i.test(err.message)) {
          throw new Error(`Sửa trang ngoài phạm vi đã khai báo (thêm opts.pages khi gọi commitDoc): ${err.message}`);
        }
        throw err;
      }
      if (result === false) {
        if (before) doc = { ...before, pages: before.pages.slice() };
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

    /** Bản sao để lưu/xuất: bỏ các tài sản không còn dùng. */
    exportDoc() {
      const used = usedAssetIds(doc);
      const assets = Object.fromEntries(Object.entries(doc.assets || {}).filter(([id]) => used.has(id)));
      return { ...doc, assets };
    },

    setUI(patch, source = 'core') {
      Object.assign(ui, patch);
      clamp();
      if ('currentPage' in patch && doc.meta.lastPage !== ui.currentPage) doc.meta = { ...doc.meta, lastPage: ui.currentPage };
      bus.emit('ui:changed', { patch, source });
    },

    undo() {
      const prev = history.undo(snapshot(doc));
      if (!prev) return false;
      doc = { ...prev, pages: prev.pages.slice(), assets: doc.assets }; // kho tài sản chỉ thêm → giữ bản mới nhất
      ui.dirty = true;
      clamp();
      bus.emit('doc:changed', { label: 'Hoàn tác', source: 'history' });
      return true;
    },
    redo() {
      const next = history.redo(snapshot(doc));
      if (!next) return false;
      doc = { ...next, pages: next.pages.slice(), assets: doc.assets };
      ui.dirty = true;
      clamp();
      bus.emit('doc:changed', { label: 'Làm lại', source: 'history' });
      return true;
    },
    canUndo: () => history.canUndo(),
    canRedo: () => history.canRedo(),
    historySize: () => history.size(),
    markSaved() {
      ui.dirty = false;
      bus.emit('ui:changed', { patch: { dirty: false } });
    },

    // --- tài sản (ảnh) ---
    addAsset: (dataURL) => putAsset(doc, dataURL),
    getAsset: (id) => doc.assets?.[id] ?? null,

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
Object.assign(__exp, { DEFAULT_NAME, DEFAULT_PAPER, DOC_FORMAT, DOC_FORMATS, createPage, createSheet, createEmptyDoc, putAsset, usedAssetIds, normalizeDoc, createStore });
});
