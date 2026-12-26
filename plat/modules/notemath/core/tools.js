NM.def('core/tools', function (__req, __exp) {
/**
 * Quản lý công cụ thao tác trên trang (bút, tẩy, chọn, hình...).
 * Mỗi công cụ thuộc 1 module + 1 tính năng; khi bị tắt, công cụ tự ẩn và hệ thống chuyển về công cụ mặc định.
 */
const HANDLERS = ['onDown', 'onMove', 'onUp', 'onHover', 'onDoubleClick', 'drawOverlay', 'renderOptions', 'onActivate', 'onDeactivate', 'onCancel'];

function createTools({ bus, store, ui }) {
  const tools = new Map();
  let active = null;
  let preferredDefault = null;

  const api = {
    register(owner, def, h) {
      const id = `${owner}.${def.id}`;
      const t = { id, owner, feature: def.feature, label: def.label, cursor: def.cursor || 'crosshair', tip: def.tip || null, isActive: () => h.isActive(def.feature) };
      for (const k of HANDLERS) t[k] = typeof def[k] === 'function' ? h.guard(def[k].bind(def), `công cụ ${id}.${k}`, def.feature) : null;
      tools.set(id, t);
      if (def.button !== false && ui) {
        ui.addButton(owner, {
          id: def.id, icon: def.icon, label: def.label, title: def.title, feature: def.feature,
          shortcut: def.shortcut, toolId: id, onClick: () => api.activate(id),
        });
      }
      bus.emit('tools:changed', { id });
      return id;
    },

    activate(id) {
      const t = tools.get(id);
      if (!t || !t.isActive()) return false;
      if (active === id) return true;
      const prev = tools.get(active);
      active = id;
      prev?.onDeactivate?.();
      t.onActivate?.();
      store.setUI({ activeTool: id }, 'core');
      bus.emit('tool:activated', { id, previous: prev?.id ?? null });
      return true;
    },

    getActive() {
      const t = tools.get(active);
      return t && t.isActive() ? t : null;
    },

    setDefault(id) { preferredDefault = id; },

    /** Gọi khi bật/tắt module: nếu công cụ đang dùng không còn hợp lệ → chuyển công cụ khác. */
    ensureValid() {
      if (api.getActive()) return;
      const fallback = [preferredDefault, ...tools.keys()].find((id) => id && tools.get(id)?.isActive());
      if (fallback) api.activate(fallback);
      else if (active) { active = null; store.setUI({ activeTool: null }, 'core'); bus.emit('tool:activated', { id: null }); }
    },

    list: () => [...tools.values()].map((t) => ({ id: t.id, owner: t.owner, label: t.label, active: t.isActive() })),

    forModule(owner, h) {
      return {
        register: (def) => api.register(owner, def, h),
        activate: (id) => api.activate(id.includes('.') ? id : `${owner}.${id}`),
        active: () => active,
        refreshOptions: () => bus.emit('tool:options-refresh', { owner }),
      };
    },
  };
  return api;
}
Object.assign(__exp, { createTools });
});
