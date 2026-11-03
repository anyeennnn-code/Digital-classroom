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

/** Mở kho tốt nhất hiện có. */
async function openKV(name = 'notemath') {
  try {
    if (globalThis.indexedDB) {
      const kv = await Promise.race([createIdbKV(name), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))]);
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
Object.assign(__exp, { createMemoryKV, createLocalStorageKV, createIdbKV, openKV, storageInfo });
});
