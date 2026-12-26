NM.def('modules/formula/index', function (__req, __exp) {
/**
 * MODULE: Công thức toán (Phần D — mục 25, phần công thức)
 * Bảng ký hiệu theo nhóm + ô tìm ký hiệu (có dấu hay không dấu), ô soạn LaTeX xem trước ngay, phương trình hóa học (\ce{…}, mhchem).
 * Hiển thị bằng MathJax 3 (tải từ cdnjs khi dùng lần đầu, xuất SVG). Công thức lưu kèm ảnh SVG nên mở lại, xuất PNG/PDF không cần mạng.
 * Công cụ thí nghiệm, mạch điện, sơ đồ… của mục 25 không làm ở đây: BITEX EduHub đã có ở Thí nghiệm ảo và Thí nghiệm STEM.
 */
const { makeObject } = __req('core/objects');
const { GROUPS, searchSymbols, insertSnippet, svgSize, texToPlain } = __req('modules/formula/logic');

const MJ_URL = ['mathjax/tex-svg-full.js', 'https://cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/es5/tex-svg-full.js']; // bản tự lưu trữ (đi kèm module de_math) trước, cdnjs dự phòng
const COLORS = ['#1d2b53', '#d62828', '#1f6feb', '#2a9d3f', '#7b2cbf'];
const SIZES = [24, 32, 44, 60];

const EN = {
  'Công thức': 'Formula', 'Công thức toán': 'Math formula', 'Tìm ký hiệu...': 'Find a symbol...', 'Soạn công thức (LaTeX)': 'Formula (LaTeX)',
  'Chèn vào trang': 'Insert into page', 'Cập nhật công thức': 'Update formula', 'Cỡ': 'Size', 'Màu': 'Color',
  'Đang tải bộ hiển thị công thức…': 'Loading the formula renderer…', 'Chưa tải được bộ hiển thị công thức (cần mạng). Công thức vẫn được lưu và hiện dạng chữ.': 'Could not load the formula renderer (needs internet). The formula is saved and shown as text.',
  'Bấm vào trang để chèn công thức; bấm công thức có sẵn để sửa': 'Click the page to insert a formula; click a formula to edit it',
  'Gõ LaTeX hoặc bấm ký hiệu ở trên. Ví dụ: \\frac{-b \\pm \\sqrt{\\Delta}}{2a}': 'Type LaTeX or click a symbol above. Example: \\frac{-b \\pm \\sqrt{\\Delta}}{2a}',
  'Công thức lỗi: {msg}': 'Formula error: {msg}', 'Chưa có công thức': 'No formula yet', 'Không tìm thấy ký hiệu': 'No symbol found',
  'Hay dùng': 'Common', 'Quan hệ': 'Relations', 'Phép toán': 'Operators', 'Mũi tên, logic': 'Arrows, logic', 'Chữ Hy Lạp': 'Greek', 'Giải tích': 'Calculus',
  'Hình học': 'Geometry', 'Ma trận, ngoặc': 'Matrices, brackets', 'Thống kê, tập hợp số': 'Statistics, number sets', 'Hóa học': 'Chemistry', 'Tất cả': 'All', 'Nhóm ký hiệu': 'Symbol groups',
};

// ----- MathJax: tải một lần, dùng chung -----
let mjPromise = null;
function loadMathJax() {
  if (window.MathJax?.tex2svgPromise) return Promise.resolve(window.MathJax);
  if (mjPromise) return mjPromise;
  if (window.__phsMJ) return window.__phsMJ; // phân hệ Soạn đề đang tải cùng bản MathJax
  mjPromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => { mjPromise = null; reject(new Error('quá thời gian tải')); }, 20000);
    window.MathJax = {
      // an toàn: gỡ gói html của TeX (\href, \class, \cssId, \style); cùng cấu hình với Soạn đề (de_math)
      tex: { packages: { '[+]': ['mhchem', 'ams', 'cancel', 'color'], '[-]': ['html'] } },
      svg: { fontCache: 'none' },
      startup: { typeset: false, ready() { window.MathJax.startup.defaultReady(); window.MathJax.startup.promise.then(() => { clearTimeout(timer); resolve(window.MathJax); }); } },
    };
    const nap = (i) => {
      const sc = document.createElement('script');
      sc.src = MJ_URL[i]; sc.async = true;
      sc.onerror = () => { sc.remove(); if (i + 1 < MJ_URL.length) return nap(i + 1); clearTimeout(timer); mjPromise = null; window.__phsMJ = null; reject(new Error('không tải được MathJax')); };
      document.head.appendChild(sc);
    };
    nap(0);
  });
  window.__phsMJ = mjPromise;
  return mjPromise;
}
/** Lớp bảo vệ thứ hai: gỡ liên kết, thuộc tính sự kiện on…, url(…) khỏi hình công thức (công thức từ sổ người khác gửi không chạy được mã). */
function cleanSvg(s) {
  s.querySelectorAll('a').forEach((a) => { while (a.firstChild) a.parentNode.insertBefore(a.firstChild, a); a.remove(); });
  [s, ...s.querySelectorAll('*')].forEach((el) => { [...el.attributes].forEach((at) => { const n = at.name.toLowerCase(), v = at.value || '';
    if (n.startsWith('on') || n === 'href' || n === 'xlink:href' || n === 'src' || (n === 'style' && /url\s*\(|expression|javascript:/i.test(v))) el.removeAttribute(at.name); }); });
  s.querySelectorAll('script,foreignObject,iframe,object,embed').forEach((x) => x.remove());
  return s;
}
/** LaTeX → { svg (chuỗi, đã tô màu), w, h } theo cỡ chữ fontPx. */
async function renderTex(tex, color, fontPx) {
  const MJ = await loadMathJax();
  const node = await MJ.tex2svgPromise(tex, { display: true });
  const svgEl = node.querySelector('svg');
  if (!svgEl) throw new Error('MathJax không trả về hình');
  const err = svgEl.querySelector('[data-mjx-error]');
  if (err) throw new Error(err.getAttribute('data-mjx-error'));
  cleanSvg(svgEl);
  svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  let svg = svgEl.outerHTML.replace(/currentColor/g, color);
  const { w, h } = svgSize(svg, fontPx);
  svg = svg.replace(/width="[\d.]+ex"/, `width="${w.toFixed(1)}"`).replace(/height="[\d.]+ex"/, `height="${h.toFixed(1)}"`);
  return { svg, w, h };
}

function formulaBox(tex, r, color, size) {
  const w = r ? r.w : Math.max(40, texToPlain(tex).length * size * 0.55), h = r ? r.h : size * 1.4;
  return { w, h, data: { tex, svg: r ? r.svg : null, color, size } };
}
const imgCache = new Map();
function drawFormula(g, o, invalidate) {
  const d = o.data;
  if (d.svg) {
    let im = imgCache.get(d.svg);
    if (!im) { im = new Image(); im.onload = invalidate; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(d.svg); imgCache.set(d.svg, im); }
    if (im.complete && im.naturalWidth) { g.drawImage(im, 0, 0, o.w0, o.h0); return; }
  }
  // chưa có SVG (không tải được MathJax): hiện dạng chữ
  g.fillStyle = d.color || '#1d2b53';
  g.font = `italic ${d.size || 32}px "Noto Serif", "Times New Roman", serif`;
  g.textBaseline = 'middle';
  g.fillText(texToPlain(d.tex), 4, o.h0 / 2);
}

__exp.default = {
  id: 'formula',
  name: 'Công thức',
  version: '1.0.0',
  description: 'Công thức toán, phương trình hóa học: bảng ký hiệu, tìm ký hiệu, ô soạn LaTeX xem trước ngay.',
  features: [
    { id: 'formula', name: 'Chèn công thức', description: 'Bấm vào trang để chèn công thức; bấm công thức có sẵn để sửa (phím F).' },
    { id: 'palette', name: 'Bảng ký hiệu', description: 'Nhóm ký hiệu và mẫu (phân số, căn, hệ, vectơ, tích phân, ma trận, Hy Lạp, hóa học…); hàng hay dùng luôn hiện.' },
    { id: 'search', name: 'Tìm ký hiệu', description: 'Gõ tên ký hiệu, có dấu hay không dấu (phan so, tich phan, vecto…).' },
    { id: 'chem', name: 'Phương trình hóa học', description: 'Viết \\ce{…}: chỉ số, điện tích, mũi tên phản ứng, điều kiện, kết tủa, khí.' },
  ],

  init(ctx) {
    const { ui, t, store } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const st = Object.assign(ctx.state, { group: 'common', at: null, editing: null, color: COLORS[0], size: 32, query: '' });
    ctx.renderers.registerType('formula', { styles: ['color', 'opacity'],
      setColor(o, c) { const d = o.data; if (d.svg && d.color) d.svg = d.svg.split(d.color).join(c); d.color = c; },
      draw: (g, o) => drawFormula(g, o, () => ctx.canvas.invalidate()) });

    let texEl, previewEl, gridEl, groupsEl, searchEl, actionBtn, colorEl, sizeEl;
    const panel = ui.addPanel({
      id: 'formula', title: 'Công thức toán', side: 'right', width: 420, feature: 'formula',
      render(body) {
        searchEl = h('input', { class: 'input', type: 'search', placeholder: t('Tìm ký hiệu...'), 'aria-label': t('Tìm ký hiệu...'),
          oninput: (e) => { st.query = e.target.value; paintGrid(); } });
        groupsEl = h('div', { class: 'chips fx-groups', role: 'tablist', 'aria-label': t('Nhóm ký hiệu') });
        gridEl = h('div', { class: 'fx-lib' });
        texEl = h('textarea', { class: 'input fx-tex', rows: 2, spellcheck: 'false', placeholder: t('Gõ LaTeX hoặc bấm ký hiệu ở trên. Ví dụ: \\frac{-b \\pm \\sqrt{\\Delta}}{2a}'), 'aria-label': t('Soạn công thức (LaTeX)'),
          oninput: () => schedulePreview() });
        previewEl = h('div', { class: 'fx-preview', 'aria-live': 'polite' });
        colorEl = h('div', { class: 'row gap' }, ...COLORS.map((c) => h('button', { class: 'dot', type: 'button', title: ui.colorName(c), 'aria-label': ui.colorName(c), style: `--c:${c}`, dataset: { c }, onclick: () => { st.color = c; paintColors(); schedulePreview(); } })));
        sizeEl = h('select', { class: 'input', 'aria-label': t('Cỡ'), onchange: (e) => { st.size = Number(e.target.value); } }, SIZES.map((s) => h('option', { value: String(s), text: String(s) })));
        actionBtn = h('button', { class: 'btn primary', type: 'button', text: t('Chèn vào trang'), onclick: ctx.guard(commit, 'chèn công thức', 'formula') });
        body.classList.add('fx-body');
        body.append(h('div', { class: 'fx-top' }, searchEl, groupsEl), gridEl,
          h('div', { class: 'fx-compose' }, h('label', { class: 'fx-label', text: t('Soạn công thức (LaTeX)') }), texEl, previewEl,
            h('div', { class: 'fx-opts' }, h('span', { class: 'opt-label', text: t('Màu') }), colorEl, h('span', { class: 'opt-label', text: t('Cỡ') }), sizeEl, actionBtn)));
      },
      onOpen: () => { paintGroups(); paintGrid(); paintColors(); sizeEl.value = String(st.size); actionBtn.textContent = t(st.editing ? 'Cập nhật công thức' : 'Chèn vào trang'); schedulePreview(); setTimeout(() => texEl.focus(), 30); },
    });
    function paintGroups() {
      searchEl.hidden = !ctx.isFeatureEnabled('search');
      groupsEl.hidden = !ctx.isFeatureEnabled('palette');
      groupsEl.replaceChildren(...[{ id: 'all', name: 'Tất cả' }].concat(shownGroups()).map((g) => h('button', {
        class: 'chip small' + (st.group === g.id && !st.query ? ' on' : ''), type: 'button', role: 'tab', 'aria-selected': String(st.group === g.id && !st.query), dataset: { group: g.id }, text: t(g.name), onclick: () => { st.group = g.id; st.query = ''; searchEl.value = ''; paintGroups(); paintGrid(); gridEl.scrollTop = 0; },
      })));
    }
    const shownGroups = () => GROUPS.filter((g) => g.id !== 'chem' || ctx.isFeatureEnabled('chem'));
    /** Tên hiện dưới ký hiệu: tiếng Việt thì dùng tên, tiếng Anh thì dùng lệnh LaTeX (bỏ ô trống ¦). */
    const symLabel = (it) => t('Tất cả') !== 'Tất cả' ? it[1].replace(/¦/g, '').replace(/\\(begin|end)\{[a-z]+\}/g, '').replace(/[{}]/g, '').trim().slice(0, 16) : it[0];
    const symBtn = (it) => h('button', { class: 'fx-sym', type: 'button', title: it[0] + '  ' + it[1].replace(/¦/g, ''), dataset: { tex: it[1] }, onclick: () => insert(it[1]) },
      h('span', { class: 'fx-glyph', text: it[2] }), h('span', { class: 'fx-name', text: symLabel(it) }));
    function paintGrid() {
      if (!ctx.isFeatureEnabled('palette')) { gridEl.replaceChildren(); return; }
      let secs;
      if (st.query) { const hit = new Set(searchSymbols(st.query).map((it) => it[1])); secs = shownGroups().map((g) => [g, g.items.filter((it) => hit.has(it[1]))]).filter((x) => x[1].length); }
      else if (st.group === 'all') secs = shownGroups().map((g) => [g, g.items]);
      else { const g = shownGroups().find((x) => x.id === st.group) || GROUPS[0]; secs = [[g, g.items]]; }
      gridEl.replaceChildren(...(secs.length ? secs.flatMap(([g, items]) => [
        ...(secs.length > 1 || st.query ? [h('div', { class: 'fx-sec', text: t(g.name) + ' (' + items.length + ')' })] : []),
        h('div', { class: 'fx-grid' }, ...items.map(symBtn))])
        : [h('span', { class: 'muted', text: t('Không tìm thấy ký hiệu') })]));
    }
    function paintColors() { for (const b of colorEl.children) b.classList.toggle('sel', b.dataset.c === st.color); }
    function insert(snippet) {
      const r = insertSnippet(texEl.value, texEl.selectionStart ?? texEl.value.length, texEl.selectionEnd ?? texEl.value.length, snippet);
      texEl.value = r.text; texEl.focus(); texEl.setSelectionRange(r.caret, r.caret); schedulePreview();
    }
    let timer = 0, seq = 0;
    function schedulePreview() { clearTimeout(timer); timer = setTimeout(ctx.guard(preview, 'xem trước công thức', 'formula'), 200); }
    async function preview() {
      const tex = texEl.value.trim(), my = ++seq;
      if (!tex) { previewEl.textContent = t('Chưa có công thức'); return; }
      if (!window.MathJax?.tex2svgPromise) previewEl.textContent = t('Đang tải bộ hiển thị công thức…');
      try {
        const r = await renderTex(tex, st.color, st.size);
        if (my !== seq) return;
        previewEl.innerHTML = r.svg;
      } catch (err) {
        if (my !== seq) return;
        previewEl.textContent = /tải|thời gian/.test(err.message) ? t('Chưa tải được bộ hiển thị công thức (cần mạng). Công thức vẫn được lưu và hiện dạng chữ.') : t('Công thức lỗi: {msg}', { msg: err.message });
      }
    }
    async function commit() {
      const tex = texEl.value.trim();
      if (!tex) { ui.toast('Chưa có công thức', 'warn'); return; }
      let r = null;
      try { r = await renderTex(tex, st.color, st.size); } catch (err) {
        if (!/tải|thời gian/.test(err.message)) { ui.toast(t('Công thức lỗi: {msg}', { msg: err.message }), 'error', 4000); return; }
      }
      const { w, h: hgt, data } = formulaBox(tex, r, st.color, st.size);
      if (st.editing) {
        const id = st.editing;
        store.updateObjects([id], (o) => { const sx = o.w / o.w0, sy = o.h / o.h0; o.data = data; o.style.color = st.color; o.w0 = w; o.h0 = hgt; o.w = w * sx; o.h = hgt * sy; }, { label: 'Sửa công thức' });
      } else {
        const p = st.at || ctx.canvas.viewCenter();
        store.addObjects([makeObject('formula', { x: p.x, y: p.y, w, h: hgt, data, style: { color: st.color, width: 0 } })], { label: 'Chèn công thức' });
      }
      st.editing = null; st.at = null;
      panel.close();
    }
    function open(at, existing) {
      st.at = at || null;
      st.editing = existing ? existing.id : null;
      if (existing) { st.color = existing.data.color || st.color; st.size = existing.data.size || st.size; }
      panel.open();
      if (texEl) { texEl.value = existing ? existing.data.tex : ''; schedulePreview(); }
      loadMathJax().catch(() => {});
    }
    ctx.tools.register({
      id: 'formula', icon: 'Σ', label: 'Công thức', feature: 'formula', shortcut: 'F', cursor: 'text',
      onUp(p) { const o = ctx.renderers.topmostAt(store.currentPage().objects, p, 4, (x) => x.type === 'formula'); open(o ? null : p, o); },
      renderOptions(el) { el.append(h('span', { class: 'opt-hint', text: t('Bấm vào trang để chèn công thức; bấm công thức có sẵn để sửa') })); },
    });
    ctx.keys.register('f', () => ctx.tools.activate('formula'), { feature: 'formula', description: 'Công thức' });
    // công thức chưa có SVG (sổ mẫu, sổ soạn khi không có mạng): tải MathJax rồi vẽ lại, giữ nguyên vị trí
    async function upgrade() {
      const doc = store.getDoc(), todo = [];
      doc.pages.forEach((p, i) => p.objects.forEach((o) => { if (o.type === 'formula' && !o.data.svg && o.data.tex) todo.push([i, o.id, o.data]); }));
      if (!todo.length) return;
      const done = [];
      for (const [i, id, d] of todo) { try { done.push([i, id, await renderTex(d.tex, d.color || '#1d2b53', d.size || 32)]); } catch (err) { if (/tải|thời gian/.test(err.message)) return; } }
      if (!done.length || store.getDoc().id !== doc.id) return;
      store.commitDoc((D) => {
        for (const [i, id, r] of done) { const o = D.pages[i]?.objects.find((x) => x.id === id); if (!o) continue; o.data = { ...o.data, svg: r.svg }; o.w0 = r.w; o.h0 = r.h; o.w = r.w; o.h = r.h; }
      }, { label: 'Vẽ công thức', history: false, pages: [...new Set(done.map((x) => x[0]))] });
    }
    ctx.bus.on('doc:replaced', ctx.guard(() => { upgrade(); }, 'vẽ lại công thức', 'formula'));
    ctx.commands.register('upgrade', upgrade, { feature: 'formula' });
    ctx.commands.register('open', (tex) => { open(null, null); if (texEl && tex) { texEl.value = tex; schedulePreview(); } }, { feature: 'formula' });
    /** Module khác (ToánPad…) chèn thẳng một công thức LaTeX vào trang. Trả về id đối tượng. */
    ctx.commands.register('insertTex', async (tex, at, opts = {}) => {
      const color = opts.color || st.color, size = opts.size || st.size;
      let r = null; try { r = await renderTex(tex, color, size); } catch (err) { if (!/tải|thời gian/.test(err.message)) throw err; }
      const { w, h: hgt, data } = formulaBox(tex, r, color, size), p = at || ctx.canvas.viewCenter();
      const o = makeObject('formula', { x: p.x, y: p.y, w, h: hgt, data, style: { color, width: 0 } });
      store.addObjects([o], { label: 'Chèn công thức' });
      return o.id;
    }, { feature: 'formula' });
  },

  selfTest() {
    const r = insertSnippet('x + ', 4, 4, '\\frac{¦}{}');
    return [
      { name: 'Có 10 nhóm ký hiệu', pass: GROUPS.length === 10 },
      { name: 'Tìm không dấu: "phan so" ra phân số', pass: searchSymbols('phan so').some((it) => it[1].startsWith('\\frac')) },
      { name: 'Chèn mẫu đặt con trỏ vào ô trống', pass: r.text === 'x + \\frac{}{}' && r.caret === 10 },
      { name: 'Chữ thay thế khi không có mạng', pass: texToPlain('\\frac{1}{2} \\le \\pi') === '(1)/(2) ≤ π' },
    ];
  },
};
});
