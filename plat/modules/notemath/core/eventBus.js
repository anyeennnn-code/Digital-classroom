NM.def('core/eventBus', function (__req, __exp) {
/**
 * Event bus dùng chung cho toàn hệ thống.
 * Mỗi listener gắn với "owner" (id module). Lỗi trong một listener được bắt lại
 * và báo về owner, KHÔNG làm gián đoạn các listener khác.
 */
function createEventBus({ onError } = {}) {
  const listeners = new Map(); // event -> Set<{fn, owner}>

  return {
    on(event, fn, owner = 'core') {
      if (typeof fn !== 'function') throw new TypeError('listener phải là function');
      if (!listeners.has(event)) listeners.set(event, new Set());
      const entry = { fn, owner };
      listeners.get(event).add(entry);
      return () => listeners.get(event)?.delete(entry);
    },

    emit(event, payload, source = 'core') {
      const set = listeners.get(event);
      if (!set) return;
      for (const entry of [...set]) {
        try {
          entry.fn(payload, { event, source });
        } catch (err) {
          if (onError) onError(err, entry.owner, `sự kiện ${event}`);
          else console.error(`[bus:${entry.owner}] ${event}`, err);
        }
      }
    },

    removeOwner(owner) {
      for (const set of listeners.values()) {
        for (const e of [...set]) if (e.owner === owner) set.delete(e);
      }
    },

    /** Thống kê số listener theo owner (phục vụ màn hình kiểm tra module). */
    stats() {
      const out = {};
      for (const [event, set] of listeners) {
        for (const e of set) {
          out[e.owner] ??= {};
          out[e.owner][event] = (out[e.owner][event] || 0) + 1;
        }
      }
      return out;
    },
  };
}
Object.assign(__exp, { createEventBus });
});
