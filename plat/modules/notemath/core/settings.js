NM.def('core/settings', function (__req, __exp) {
/** Cài đặt dùng chung (lưu localStorage). Module Cài đặt chỉ là giao diện của dịch vụ này. */
const SETTINGS_DEFAULTS = Object.freeze({
  language: 'vi',
  theme: 'system',
  autosave: false,
  touchMode: 'auto',
  penPressure: true,
  subject: 'all',
  hiddenButtons: [],
  disabledModules: [],
  disabledFeatures: [],
});

function createMemoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}

/** localStorage nếu dùng được, ngược lại bộ nhớ tạm (chế độ ẩn danh, môi trường test). */
function safeLocalStorage() {
  try {
    const ls = globalThis.localStorage;
    ls.setItem('__nr_test', '1');
    ls.removeItem('__nr_test');
    return ls;
  } catch {
    return createMemoryStorage();
  }
}

function createSettings(bus, storage = createMemoryStorage(), key = 'phs.notemath.settings') {
  const values = { ...SETTINGS_DEFAULTS };
  try { Object.assign(values, JSON.parse(storage.getItem(key) || '{}')); } catch { /* cài đặt hỏng → dùng mặc định */ }

  const persist = () => {
    try { storage.setItem(key, JSON.stringify(values)); } catch { /* hết dung lượng */ }
  };

  return {
    get: (k) => values[k],
    set(k, v, source = 'core') {
      values[k] = v;
      persist();
      bus.emit('settings:changed', { key: k, value: v, source });
    },
    all: () => ({ ...values }),
    reset() {
      for (const k of Object.keys(values)) delete values[k];
      Object.assign(values, SETTINGS_DEFAULTS);
      persist();
      bus.emit('settings:changed', { key: '*', value: null });
    },
  };
}
Object.assign(__exp, { SETTINGS_DEFAULTS, createMemoryStorage, safeLocalStorage, createSettings });
});
