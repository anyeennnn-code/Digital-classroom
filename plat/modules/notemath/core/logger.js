NM.def('core/logger', function (__req, __exp) {
/** Nhật ký tập trung, mỗi dòng gắn nguồn (module) để lọc khi theo dõi / sửa lỗi. */
function createLogger({ max = 500, echo = true } = {}) {
  const entries = [];
  const subs = new Set();

  function write(level, source, msg, extra) {
    const e = { t: Date.now(), level, source, msg: String(msg), extra };
    entries.push(e);
    if (entries.length > max) entries.shift();
    for (const f of subs) {
      try { f(e); } catch { /* bỏ qua lỗi của subscriber */ }
    }
    if (echo) {
      if (level === 'error') console.error(`[${source}] ${msg}`, extra ?? '');
      else if (level === 'warn') console.warn(`[${source}] ${msg}`);
    }
  }

  return {
    child(source) {
      return {
        debug: (m, x) => write('debug', source, m, x),
        info: (m, x) => write('info', source, m, x),
        warn: (m, x) => write('warn', source, m, x),
        error: (m, x) => write('error', source, m, x),
      };
    },
    entries(filter = {}) {
      return entries.filter(
        (e) => (!filter.source || e.source === filter.source) && (!filter.level || e.level === filter.level),
      );
    },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    clear() { entries.length = 0; },
  };
}
Object.assign(__exp, { createLogger });
});
