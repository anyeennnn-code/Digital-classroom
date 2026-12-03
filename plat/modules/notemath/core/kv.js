NM.def('core/kv', function (__req, __exp) {
/**
 * Kho khoá–giá trị bất đồng bộ dùng chung cho các module cần lưu dữ liệu lớn.
 * Ưu tiên IndexedDB (hàng trăm MB, lưu được object trực tiếp), tự lùi về localStorage
 * hoặc bộ nhớ tạm nếu trình duyệt không cho dùng (chế độ ẩn danh, khung bị khoá...).
 *
 * API: get(key) · set(key, value) · del(key) · keys(prefix) · kind ('indexeddb' | 'localstorage' | 'memory')
 */
const clone = (v) => (v === undefined ? undefined : structuredClone(v));

function createMemoryKV() {
  const m = new Map();
  return {
    kind: 'memory',
    async get(k) { return clone(m.get(k)); },
    async set(k, v) { m.set(k, clone(v)); },
    async del(k) { m.delete(k); },
    async keys(prefix = '') { return [...m.keys()].filter((k) => k.startsWith(prefix)); },
  };
}

function createLocalStorageKV(ls, ns = 'phs.notemath.kv.') {
  return {
    kind: 'localstorage',
    async get(k) { const v = ls.getItem(ns + k); return v == null ? undefined : JSON.parse(v); },
    async set(k, v) { ls.setItem(ns + k, JSON.stringify(v)); },
    async del(k) { ls.removeItem(ns + k); },
    async keys(prefix = '') {
      const out = [];
      for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k?.startsWith(ns + prefix)) out.push(k.slice(ns.length)); }
      return out;
    },
  };
}

function req(r) {
  return new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
}

async function createIdbKV(dbName = 'notemath', storeName = 'kv') {
  const open = indexedDB.open(dbName, 1);
  open.onupgradeneeded = () => { if (!open.result.objectStoreNames.contains(storeName)) open.result.createObjectStore(storeName); };
  const db = await req(open);
  const tx = (mode) => db.transaction(storeName, mode).objectStore(storeName);
  return {
    kind: 'indexeddb',
    get: (k) => req(tx('readonly').get(k)),
    async set(k, v) {
      const t = db.transaction(storeName, 'readwrite');
      t.objectStore(storeName).put(v, k);
      await new Promise((resolve, reject) => { t.oncomplete = resolve; t.onerror = () => reject(t.error); t.onabort = () => reject(t.error || new Error('Ghi dữ liệu bị huỷ')); });
    },
    del: (k) => req(tx('readwrite').delete(k)),
    async keys(prefix = '') {
      const range = prefix ? IDBKeyRange.bound(prefix, prefix + '￿') : undefined;
      return (await req(tx('readonly').getAllKeys(range))).map(String);
    },
  };
}

/**
 * Gộp dữ liệu đã lưu tạm ở localStorage (buổi trước IndexedDB mở không kịp) vào IndexedDB rồi xoá bản tạm.
 * Khoá IndexedDB chưa có thì chép sang; khoá có ở cả hai thì gọi merge(key, giáTrịIDB, giáTrịLS) nếu có, không thì giữ bản IndexedDB.
 * Lỗi ở một khoá thì giữ nguyên bản tạm của khoá đó để lần sau thử lại. Trả về số khoá đã gộp.
 */
async function mergeFromLocalStorage(kv, merge, ls = globalThis.localStorage, ns = 'phs.notemath.kv.') {
  if (!ls) return 0;
  const lsKV = createLocalStorageKV(ls, ns);
  let n = 0;
  for (const k of await lsKV.keys('')) {
    try {
      const v = await lsKV.get(k);
      if (v !== undefined) {
        const cur = await kv.get(k);
        if (cur === undefined) await kv.set(k, v);
        else if (merge) await kv.set(k, merge(k, cur, v));
      }
      await lsKV.del(k); n++;
    } catch { /* giữ bản tạm */ }
  }
  return n;
}

/**
 * Mở kho tốt nhất hiện có. IndexedDB lần đầu mở có thể chậm (khởi động trình duyệt, kho lớn): chờ tối đa 10 giây
 * rồi mới lùi về localStorage. Mở được IndexedDB thì gộp lại phần đã lưu tạm ở localStorage (opts.merge cho khoá có ở cả hai).
 */
async function openKV(name = 'notemath', opts = {}) {
  try {
    if (globalThis.indexedDB) {
      const kv = await Promise.race([createIdbKV(name), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), opts.timeout ?? 10000))]);
      try { kv.merged = await mergeFromLocalStorage(kv, opts.merge); } catch { kv.merged = 0; }
      return kv;
    }
  } catch { /* IndexedDB bị chặn → thử localStorage */ }
  try {
    const ls = globalThis.localStorage;
    ls.setItem('__nm_kv', '1'); ls.removeItem('__nm_kv');
    return createLocalStorageKV(ls);
  } catch {
    return createMemoryKV();
  }
}

/** Xin trình duyệt giữ dữ liệu lâu dài + ước lượng dung lượng (nếu hỗ trợ). */
async function storageInfo() {
  const s = globalThis.navigator?.storage;
  if (!s?.estimate) return null;
  let persisted = false;
  try { persisted = (await s.persisted?.()) || (await s.persist?.()) || false; } catch { /* */ }
  const { usage = 0, quota = 0 } = await s.estimate();
  return { usage, quota, persisted };
}
Object.assign(__exp, { createMemoryKV, createLocalStorageKV, createIdbKV, openKV, mergeFromLocalStorage, storageInfo });
});
