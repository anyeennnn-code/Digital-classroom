NM.def('core/registry', function (__req, __exp) {
/**
 * BỘ QUẢN LÝ MODULE — trái tim của kiến trúc tách phân hệ.
 *
 * - Mỗi module khai báo: id, name, version, features[], init(ctx), selfTest?(ctx).
 * - Module KHÔNG import lẫn nhau; chỉ dùng `ctx` (API hệ thống) do registry cấp.
 * - Mọi callback module đăng ký (nút, công cụ, sự kiện, lệnh, phím tắt, vẽ...)
 *   đều được bọc bởi guard():
 *     + module/tính năng bị tắt → callback không chạy;
 *     + callback ném lỗi → lỗi được ghi cho đúng module, hệ thống chạy tiếp;
 *     + lỗi dồn dập (>= 10 lỗi / 5 giây) → module tự động bị cách ly.
 * - Module khởi tạo lỗi chỉ bị đánh dấu "failed", các module khác vẫn chạy.
 *
 * File này không phụ thuộc DOM (chạy được trong Node để test).
 */
const ID_RE = /^[a-z][a-z0-9-]*$/;
const QUARANTINE_ERRORS = 10;
const QUARANTINE_WINDOW = 5000;

function validateModule(def) {
  const errs = [];
  if (!def || typeof def !== 'object') return ['Module phải export default một object'];
  if (!ID_RE.test(def.id || '')) errs.push(`id không hợp lệ: "${def.id}"`);
  if (!def.name) errs.push('thiếu name');
  if (!/^\d+\.\d+\.\d+$/.test(def.version || '')) errs.push('version phải có dạng x.y.z');
  if (!Array.isArray(def.features) || def.features.length === 0) errs.push('thiếu danh sách features');
  else {
    const ids = new Set();
    for (const f of def.features) {
      if (!ID_RE.test(f?.id || '')) errs.push(`feature id không hợp lệ: "${f?.id}"`);
      else if (ids.has(f.id)) errs.push(`trùng feature id: ${f.id}`);
      ids.add(f?.id);
      if (!f?.name) errs.push(`feature ${f?.id} thiếu name`);
    }
  }
  if (typeof def.init !== 'function') errs.push('thiếu hàm init(ctx)');
  return errs;
}

function createRegistry({ bus, store, logger, settings, i18n, ext = {} }) {
  const records = new Map();
  const commands = new Map();
  const coreLog = logger.child('core');
  const disabledModules = new Set(settings.get('disabledModules') || []);
  const disabledFeatures = new Set(settings.get('disabledFeatures') || []);

  // ---------- trạng thái ----------
  function isActive(id, feature) {
    if (id === 'core') return true;
    const r = records.get(id);
    if (!r || !r.enabled) return false;
    if (r.status === 'failed' || r.status === 'quarantined' || r.status === 'registered') {
      // 'registered' = đang init: cho phép chạy để init đăng ký được
      if (r.status !== 'registered' || !r.initializing) return false;
    }
    if (feature && disabledFeatures.has(`${id}/${feature}`)) return false;
    return true;
  }

  function reportError(id, err, where = 'không rõ') {
    const msg = err?.message ?? String(err);
    logger.child(id || 'unknown').error(`${where}: ${msg}`, err?.stack);
    const r = records.get(id);
    if (!r) return;
    const now = Date.now();
    r.errors.push({ t: now, where, message: msg });
    if (r.errors.length > 50) r.errors.shift();
    r.errorCount++;
    if (r.status === 'active') r.status = 'degraded';
    const recent = r.errors.filter((e) => now - e.t < QUARANTINE_WINDOW).length;
    if (recent >= QUARANTINE_ERRORS && r.status !== 'quarantined' && r.status !== 'failed') {
      r.status = 'quarantined';
      coreLog.warn(`Module "${id}" bị cách ly vì lỗi liên tục (${recent} lỗi / ${QUARANTINE_WINDOW / 1000}s)`);
    }
    // Phát sự kiện bất đồng bộ để tránh vòng lặp: lỗi → modules:changed → listener lỗi → ...
    queueMicrotask(() => {
      bus.emit('module:error', { id, where, message: msg });
      bus.emit('modules:changed', { id });
    });
  }

  function guard(id, fn, where, feature) {
    if (typeof fn !== 'function') return fn;
    const guarded = function (...args) {
      if (!isActive(id, feature)) return undefined;
      try {
        const res = fn.apply(this, args);
        if (res && typeof res.then === 'function') {
          return res.catch((err) => { reportError(id, err, where); return undefined; });
        }
        return res;
      } catch (err) {
        reportError(id, err, where);
        return undefined;
      }
    };
    guarded.owner = id;
    guarded.feature = feature;
    return guarded;
  }

  function helpersFor(id) {
    return {
      guard: (fn, where, feature) => guard(id, fn, where, feature),
      isActive: (feature) => isActive(id, feature),
      report: (err, where) => reportError(id, err, where),
      log: logger.child(id),
    };
  }

  // ---------- lệnh (giao tiếp mềm giữa module) ----------
  const commandApi = {
    register(owner, name, fn, opts = {}) {
      const full = name.includes('.') ? name : `${owner}.${name}`;
      if (commands.has(full) && commands.get(full).owner !== owner) {
        logger.child(owner).warn(`Ghi đè lệnh của module khác: ${full}`);
      }
      commands.set(full, { owner, feature: opts.feature, description: opts.description || '', fn: guard(owner, fn, `lệnh ${full}`, opts.feature) });
      return full;
    },
    execute(full, ...args) {
      const c = commands.get(full);
      if (!c) { coreLog.warn(`Lệnh không tồn tại: ${full}`); return undefined; }
      if (!isActive(c.owner, c.feature)) return undefined;
      return c.fn(...args);
    },
    has(full) {
      const c = commands.get(full);
      return !!c && isActive(c.owner, c.feature);
    },
    list() {
      return [...commands.entries()].map(([name, c]) => ({ name, owner: c.owner, feature: c.feature, description: c.description, active: isActive(c.owner, c.feature) }));
    },
  };

  // ---------- ngữ cảnh cấp cho từng module ----------
  function buildContext(def) {
    const id = def.id;
    const h = helpersFor(id);
    const ctx = {
      id,
      log: h.log,
      state: {},
      t: (text, vars) => i18n.t(text, vars),
      i18n: { add: (d) => i18n.add(d) },
      isFeatureEnabled: (f) => isActive(id, f),
      guard: (fn, where = 'callback', feature) => guard(id, fn, where, feature),
      bus: {
        on: (evt, fn, opts = {}) => bus.on(evt, guard(id, fn, `sự kiện ${evt}`, opts.feature), id),
        emit: (evt, payload) => bus.emit(evt, payload, id),
      },
      store: {
        getDoc: () => store.getDoc(),
        getUI: () => store.getUI(),
        currentPage: () => store.currentPage(),
        currentPageIndex: () => store.currentPageIndex(),
        commitDoc: (fn, o = {}) => store.commitDoc(fn, { ...o, source: id }),
        replaceDoc: (d, o = {}) => store.replaceDoc(d, { ...o, source: id }),
        setUI: (p) => store.setUI(p, id),
        undo: () => store.undo(),
        redo: () => store.redo(),
        canUndo: () => store.canUndo(),
        canRedo: () => store.canRedo(),
        markSaved: () => store.markSaved(),
        addObjects: (objs, o = {}) => store.addObjects(objs, { ...o, source: id }),
        updateObjects: (ids, fn, o = {}) => store.updateObjects(ids, fn, { ...o, source: id }),
        removeObjects: (ids, o = {}) => store.removeObjects(ids, { ...o, source: id }),
        findObject: (oid) => store.findObject(oid),
        addAsset: (dataURL) => store.addAsset(dataURL),
        getAsset: (aid) => store.getAsset(aid),
        exportDoc: () => store.exportDoc(),
        historySize: () => store.historySize(),
      },
      settings: {
        get: (k) => settings.get(k),
        set: (k, v) => settings.set(k, v, id),
        all: () => settings.all(),
        reset: () => settings.reset(),
      },
      commands: {
        register: (name, fn, o) => commandApi.register(id, name, fn, o),
        execute: (full, ...args) => commandApi.execute(full, ...args),
        has: (full) => commandApi.has(full),
      },
    };
    // Dịch vụ phía giao diện (ui, tools, renderers, keys, canvas) do app.js cung cấp.
    for (const [name, adapter] of Object.entries(ext)) {
      ctx[name] = typeof adapter?.forModule === 'function' ? adapter.forModule(id, h) : adapter;
    }
    return ctx;
  }

  // ---------- đăng ký & khởi tạo ----------
  function makeRecord(id, def) {
    return {
      id, def,
      name: def?.name ?? id,
      version: def?.version ?? '?',
      description: def?.description ?? '',
      features: Array.isArray(def?.features) ? def.features : [],
      enabled: !disabledModules.has(id),
      status: 'registered',
      initializing: false,
      errors: [],
      errorCount: 0,
      initMs: 0,
      ctx: null,
    };
  }

  function register(def) {
    const errs = validateModule(def);
    let id = typeof def?.id === 'string' && def.id ? def.id : `invalid-${records.size}`;
    if (records.has(id)) { errs.push(`trùng id module "${id}"`); id = `${id}#${records.size}`; }
    const rec = makeRecord(id, def);
    records.set(id, rec);
    if (errs.length) {
      rec.status = 'failed';
      rec.errors.push({ t: Date.now(), where: 'kiểm tra cấu trúc', message: errs.join('; ') });
      coreLog.error(`Module "${id}" không hợp lệ: ${errs.join('; ')}`);
    }
    return rec;
  }

  /** Module không tải được (lỗi cú pháp, thiếu file...) vẫn hiện trong bảng kiểm tra. */
  function registerBroken(id, err) {
    const rec = makeRecord(id, { name: id, features: [] });
    rec.status = 'failed';
    rec.errors.push({ t: Date.now(), where: 'tải file', message: err?.message ?? String(err) });
    records.set(id, rec);
    coreLog.error(`Không tải được module "${id}": ${err?.message ?? err}`);
    return rec;
  }

  async function initOne(rec) {
    const t0 = Date.now();
    rec.initializing = true;
    try {
      rec.ctx = buildContext(rec.def);
      await rec.def.init(rec.ctx);
      rec.status = 'active';
    } catch (err) {
      rec.status = 'failed';
      rec.errors.push({ t: Date.now(), where: 'khởi tạo', message: err?.message ?? String(err) });
      logger.child(rec.id).error(`Khởi tạo thất bại: ${err?.message ?? err}`, err?.stack);
    } finally {
      rec.initializing = false;
      rec.initMs = Date.now() - t0;
    }
  }

  async function initAll() {
    for (const rec of records.values()) {
      if (rec.status === 'registered') await initOne(rec);
    }
    bus.emit('modules:changed', {});
    bus.emit('app:ready', {});
  }

  // ---------- điều khiển lúc chạy ----------
  function persistToggles() {
    settings.set('disabledModules', [...disabledModules], 'core');
    settings.set('disabledFeatures', [...disabledFeatures], 'core');
  }

  function setModuleEnabled(id, on) {
    const r = records.get(id);
    if (!r) return false;
    r.enabled = !!on;
    if (on) {
      disabledModules.delete(id);
      if (r.status === 'quarantined' || r.status === 'degraded') { r.status = 'active'; r.errors = []; }
    } else disabledModules.add(id);
    persistToggles();
    try { (on ? r.def?.onEnable : r.def?.onDisable)?.(r.ctx); } catch (err) { reportError(id, err, on ? 'onEnable' : 'onDisable'); }
    coreLog.info(`Module "${id}" ${on ? 'được bật' : 'bị tắt'}`);
    bus.emit('modules:changed', { id });
    return true;
  }

  function setFeatureEnabled(id, feature, on) {
    const key = `${id}/${feature}`;
    if (on) disabledFeatures.delete(key); else disabledFeatures.add(key);
    persistToggles();
    bus.emit('modules:changed', { id, feature });
  }

  function clearErrors(id) {
    const r = records.get(id);
    if (!r) return;
    r.errors = [];
    r.errorCount = 0;
    if (r.status === 'degraded' || r.status === 'quarantined') r.status = 'active';
    bus.emit('modules:changed', { id });
  }

  async function runSelfTest(id) {
    const r = records.get(id);
    if (!r) return [{ name: 'Module tồn tại', pass: false, detail: id }];
    const results = [
      { name: 'Cấu trúc hợp lệ', pass: validateModule(r.def).length === 0, detail: validateModule(r.def).join('; ') },
      { name: 'Khởi tạo thành công', pass: r.status !== 'failed', detail: r.status },
    ];
    if (typeof r.def?.selfTest === 'function' && r.ctx) {
      try {
        const extra = await r.def.selfTest(r.ctx);
        for (const x of extra || []) results.push({ name: x.name, pass: !!x.pass, detail: x.detail ?? '' });
      } catch (err) {
        results.push({ name: 'selfTest() chạy không lỗi', pass: false, detail: err?.message ?? String(err) });
      }
    }
    r.lastTest = { t: Date.now(), results };
    bus.emit('modules:changed', { id });
    return results;
  }

  function summary(r) {
    return {
      id: r.id, name: r.name, version: r.version, description: r.description,
      status: r.status, enabled: r.enabled, errorCount: r.errorCount, errors: [...r.errors],
      initMs: r.initMs, lastTest: r.lastTest ?? null,
      features: r.features.map((f) => ({ ...f, enabled: !disabledFeatures.has(`${r.id}/${f.id}`) })),
    };
  }

  return {
    register, registerBroken, initAll, isActive, guard, reportError, helpersFor,
    setModuleEnabled, setFeatureEnabled, clearErrors, runSelfTest,
    commands: commandApi,
    get: (id) => (records.has(id) ? summary(records.get(id)) : null),
    list: () => [...records.values()].map(summary),
    /** Chỉ dùng cho test / màn hình kiểm tra: ngữ cảnh của module. */
    _context: (id) => records.get(id)?.ctx ?? null,
  };
}
Object.assign(__exp, { validateModule, createRegistry });
});
