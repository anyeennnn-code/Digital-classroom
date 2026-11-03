NM.def('core/i18n', function (__req, __exp) {
/**
 * Đa ngôn ngữ đơn giản: khoá chính là câu tiếng Việt.
 * Module bổ sung bản dịch bằng ctx.i18n.add({ en: { 'Bút': 'Pen' } }).
 */
function createI18n(getLang) {
  const dicts = {};
  return {
    add(dict) {
      for (const [lang, map] of Object.entries(dict || {})) dicts[lang] = { ...(dicts[lang] || {}), ...map };
    },
    t(text, vars) {
      if (text == null) return '';
      const lang = getLang();
      let s = dicts[lang]?.[text] ?? String(text);
      if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
      return s;
    },
  };
}
Object.assign(__exp, { createI18n });
});
