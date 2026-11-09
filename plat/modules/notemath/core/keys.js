NM.def('core/keys', function (__req, __exp) {
/**
 * Phím tắt. Nhiều module có thể đăng ký cùng tổ hợp phím với độ ưu tiên khác nhau:
 * module ưu tiên cao bị tắt thì phím tự rơi về module kế tiếp (ví dụ Ctrl+S).
 */
const MOD_ORDER = ['ctrl', 'alt', 'shift'];

function normalizeCombo(combo) {
  const parts = String(combo).toLowerCase().split('+').map((s) => s.trim());
  // hỗ trợ phím '+' : "ctrl++" → ['ctrl','','']
  let key = parts.pop();
  if (key === '' && parts[parts.length - 1] === '') { parts.pop(); key = '+'; }
  const mods = MOD_ORDER.filter((m) => parts.includes(m) || (m === 'ctrl' && (parts.includes('cmd') || parts.includes('meta'))));
  return [...mods, key].join('+');
}

function comboFromEvent(e) {
  let k = (e.key || '').toLowerCase();
  if (['control', 'meta', 'alt', 'shift'].includes(k)) return null;
  if (k === ' ') k = 'space';
  const mods = [];
  if (e.ctrlKey || e.metaKey) mods.push('ctrl');
  if (e.altKey) mods.push('alt');
  if (e.shiftKey) mods.push('shift');
  return [...mods, k].join('+');
}

function createKeys() {
  const bindings = [];

  function handle(e) {
    const tg = e.target;
    const editable = tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable);
    if (document.querySelector('dialog[open]')) return; // hộp thoại đang mở
    if (tg && tg.closest && tg.closest('.nm-dock')) return; // phím gõ trong khung bên cạnh (ToánPad, Máy tính) không phải phím tắt NoteMath
    const combo = comboFromEvent(e);
    if (!combo || (editable && combo !== 'escape')) return;
    const cands = bindings.filter((b) => b.combo === combo && b.isActive()).sort((a, b) => b.priority - a.priority);
    for (const b of cands) {
      const r = b.fn(e);
      if (r !== false) { e.preventDefault(); return; }
    }
  }

  return {
    handle,
    list: () => bindings.filter((b) => b.isActive()).map((b) => ({ combo: b.combo, owner: b.owner, description: b.description })),
    forModule(owner, h) {
      return {
        register(combo, fn, opts = {}) {
          bindings.push({
            combo: normalizeCombo(combo), owner, description: opts.description || '', priority: opts.priority || 0,
            fn: h.guard(fn, `phím ${combo}`, opts.feature), isActive: () => h.isActive(opts.feature),
          });
        },
        list: () => bindings.filter((b) => b.isActive()).map((b) => ({ combo: b.combo, owner: b.owner, description: b.description })),
      };
    },
  };
}
Object.assign(__exp, { normalizeCombo, comboFromEvent, createKeys });
});
