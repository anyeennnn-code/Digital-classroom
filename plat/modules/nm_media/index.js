NM.def('modules/media/index', function (__req, __exp) {
/**
 * MODULE: Ảnh & xuất file (Phần F — mục 33, 34, 35, 36)
 * Chèn ảnh (chọn file / dán / kéo thả), sticker, ảnh làm nền trang (tài liệu để viết lên), xuất PNG, xuất PDF.
 */
const { makeObject } = __req('core/objects');
const { createPage, putAsset } = __req('core/store');
const { downloadBlob, pickFiles, readAsDataURL, loadImage } = __req('core/files');
const { STICKERS, fitInside, dataURLToBytes, buildPdf, parsePageRange } = __req('modules/media/logic');
const { pageSize } = __req('core/objects');

const MAX_IMAGE_SIDE = 1600;
const APP_NAMES = { toanpad: 'ToánPad', lab: 'Thí nghiệm ảo' };

const EN = {
  'Ảnh & xuất file': 'Images & export', 'Đã chèn hình từ {app}': 'Inserted a picture from {app}', 'Thí nghiệm ảo': 'Virtual lab', 'phân hệ khác': 'another module', 'Các trang ghi ở ô Trang': 'Pages listed in the Pages box', 'Các trang của sheet đang mở': 'Pages of the current sheet', 'Trang': 'Pages', 'Đã xuất {n} ảnh PNG': 'Exported {n} PNG images', 'Chưa chọn trang nào trong phạm vi của sổ': 'No pages of this notebook were selected', 'Chèn ảnh': 'Insert image', 'Sticker': 'Sticker',
  'Nhập tài liệu làm nền': 'Import document as background', 'Xóa nền trang': 'Remove page background',
  'Xuất PNG': 'Export PNG', 'Xuất PDF': 'Export PDF', 'Đang xuất PDF...': 'Exporting PDF...',
  'Đã xuất {n} trang PDF': 'Exported {n} PDF pages', 'Đã chèn {n} ảnh': 'Inserted {n} image(s)',
  'Bấm vào trang để dán sticker': 'Click the page to place a sticker', 'Cỡ': 'Size',
  'Đã nhập {n} trang nền': 'Imported {n} background page(s)', 'Trang này chưa có nền': 'This page has no background',
  'Chọn ảnh các trang tài liệu (mỗi ảnh thành 1 trang)': 'Pick page images (one page per image)',
  'Xuất trang hiện tại': 'Current page', 'Xuất tất cả trang': 'All pages', 'Phạm vi': 'Range', 'Độ nét': 'Resolution',
};

__exp.default = {
  id: 'media',
  name: 'Ảnh & xuất file',
  version: '1.0.0',
  description: 'Chèn ảnh, sticker, nhập tài liệu làm nền trang, xuất PNG và PDF.',
  features: [
    { id: 'image', name: 'Chèn ảnh', description: 'Chọn ảnh từ máy, dán ảnh (Ctrl+V) hoặc kéo thả ảnh vào trang; ảnh lớn tự thu nhỏ.' },
    { id: 'sticker', name: 'Sticker', description: '24 sticker biểu tượng, 3 cỡ; bấm vào trang để dán.' },
    { id: 'background', name: 'Tài liệu làm nền trang', description: 'Nhập ảnh trang tài liệu / đề thi làm nền để viết lên, mỗi ảnh thành 1 trang.' },
    { id: 'png', name: 'Xuất PNG', description: 'Xuất trang hiện tại, mọi trang hoặc các trang chọn (1-5, 8…) thành ảnh PNG độ nét cao, mỗi trang một ảnh.' },
    { id: 'pdf', name: 'Xuất PDF', description: 'Xuất cả sổ hoặc các trang chọn (1-5, 8…) thành 1 file PDF, đúng khổ giấy của sổ.' },
  ],

  init(ctx) {
    const { ui, t, store } = ctx;
    const { h } = ui;
    ctx.i18n.add({ en: EN });
    const st = Object.assign(ctx.state, { sticker: STICKERS[0], stickerSize: 64 });

    // Bộ nhớ đệm ảnh đã giải mã
    const cache = new Map();
    function getImage(src) {
      let im = cache.get(src);
      if (!im) {
        im = new Image();
        im.onload = () => ctx.canvas.invalidate();
        im.src = src;
        cache.set(src, im);
      }
      return im;
    }

    async function prepare(file) {
      const src = await readAsDataURL(file);
      const img = await loadImage(src);
      const fit = fitInside(img.naturalWidth, img.naturalHeight, MAX_IMAGE_SIDE, MAX_IMAGE_SIDE);
      if (fit.scale >= 1) return { src, w: img.naturalWidth, h: img.naturalHeight };
      const c = document.createElement('canvas');
      c.width = Math.round(fit.w); c.height = Math.round(fit.h);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const png = file.type === 'image/png';
      return { src: c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.9), w: c.width, h: c.height };
    }

    // ===== F1. Chèn ảnh =====
    ctx.renderers.registerType('image', {
      draw(g, o, env) {
        const src = env.doc.assets?.[o.data.assetId];
        if (!src) { g.fillStyle = '#eee'; g.fillRect(0, 0, o.w0, o.h0); return; }
        const im = getImage(src);
        if (im.complete && im.naturalWidth) {
          g.globalAlpha = o.style.opacity ?? 1;
          g.drawImage(im, 0, 0, o.w0, o.h0);
        } else { g.fillStyle = '#eee'; g.fillRect(0, 0, o.w0, o.h0); }
      },
    });
    async function insertFiles(files, at) {
      const imgs = files.filter((f) => f.type.startsWith('image/'));
      if (!imgs.length) return;
      const c = at || ctx.canvas.viewCenter();
      const objs = [];
      for (const [i, f] of imgs.entries()) {
        const im = await prepare(f);
        const fit = fitInside(im.w, im.h, 600, 600);
        objs.push(makeObject('image', { x: c.x - fit.w / 2 + i * 24, y: c.y - fit.h / 2 + i * 24, w: fit.w, h: fit.h, data: { assetId: store.addAsset(im.src), name: f.name }, style: { color: '#000', width: 0 } }));
      }
      store.addObjects(objs, { label: 'Chèn ảnh' });
      ui.toast(t('Đã chèn {n} ảnh', { n: objs.length }), 'success');
    }
    ui.addButton({ id: 'image', icon: '🖼️', label: 'Chèn ảnh', feature: 'image', onClick: async () => insertFiles(await pickFiles({ accept: 'image/*', multiple: true })) });
    // Hợp đồng mềm: phân hệ khác (ToánPad, Thí nghiệm ảo…) gửi hình vào trang; source để "Mở lại ở nơi tạo", caption đặt dưới hình
    ctx.bus.on('content:insert-image', ctx.guard(async ({ src, w, h, source, caption }) => {
      const im = await loadImage(src);
      const fit = fitInside(w || im.naturalWidth, h || im.naturalHeight, 620, 520);
      const c = ctx.canvas.viewCenter(), x = c.x - fit.w / 2, y = c.y - fit.h / 2 - (caption ? 30 : 0);
      const objs = [makeObject('image', { x, y, w: fit.w, h: fit.h, data: { assetId: store.addAsset(src), name: source?.title || source?.app || 'hinh', ...(source ? { source } : {}) }, style: { color: '#000', width: 0 } })];
      if (caption) {
        const lines = String(caption).split('\n').slice(0, 14), fs = 18;
        objs.push(makeObject('text', { x, y: y + fit.h + 8, w: Math.min(620, Math.max(...lines.map((l) => l.length)) * fs * 0.55 + 12), h: lines.length * fs * 1.3 + 6, data: { text: lines.join('\n'), fontSize: fs, bold: false, frame: false }, style: { color: '#1d2b53', width: 2 } }));
      }
      store.addObjects(objs, { label: 'Chèn hình' });
      ui.toast(t('Đã chèn hình từ {app}', { app: t(APP_NAMES[source?.app] || 'phân hệ khác') }), 'success');
    }, 'chèn hình từ phân hệ khác', 'image'), { feature: 'image' });
    window.addEventListener('paste', ctx.guard((e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
      if (files.length) { e.preventDefault(); insertFiles(files); }
    }, 'dán ảnh', 'image'));
    const stage = ctx.canvas.element.parentElement;
    stage.addEventListener('dragover', (e) => { if ([...(e.dataTransfer?.items || [])].some((i) => i.type.startsWith('image/'))) e.preventDefault(); });
    stage.addEventListener('drop', ctx.guard((e) => {
      const files = [...(e.dataTransfer?.files || [])];
      if (!files.some((f) => f.type.startsWith('image/'))) return;
      e.preventDefault();
      insertFiles(files, ctx.canvas.screenToPage(e.clientX, e.clientY));
    }, 'kéo thả ảnh', 'image'));

    // ===== F2. Sticker =====
    ctx.renderers.registerType('sticker', {
      draw(g, o) {
        g.font = `${o.h0 * 0.82}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(o.data.emoji, o.w0 / 2, o.h0 / 2 + o.h0 * 0.04);
      },
    });
    let hover = null;
    ctx.tools.register({
      id: 'sticker', icon: '⭐', label: 'Sticker', feature: 'sticker', cursor: 'copy',
      onHover(p) { hover = p; ctx.canvas.invalidate(); },
      onUp(p) {
        const s = st.stickerSize;
        store.addObjects([makeObject('sticker', { x: p.x - s / 2, y: p.y - s / 2, w: s, h: s, data: { emoji: st.sticker } })], { label: 'Dán sticker' });
      },
      onDeactivate() { hover = null; },
      drawOverlay(g) {
        if (!hover) return;
        g.globalAlpha = 0.45;
        g.font = `${st.stickerSize * 0.82}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(st.sticker, hover.x, hover.y);
      },
      renderOptions(el) {
        el.append(...STICKERS.map((s) => h('button', { class: 'btn small icon' + (s === st.sticker ? ' on' : ''), type: 'button', text: s, onclick: () => { st.sticker = s; ctx.tools.refreshOptions(); } })),
          h('span', { class: 'opt-sep' }), h('span', { class: 'opt-label', text: t('Cỡ') }),
          ...[40, 64, 110].map((s) => h('button', { class: 'btn small' + (s === st.stickerSize ? ' on' : ''), type: 'button', text: s === 40 ? 'S' : s === 64 ? 'M' : 'L', onclick: () => { st.stickerSize = s; ctx.tools.refreshOptions(); } })));
      },
    });

    // ===== F3. Tài liệu làm nền trang =====
    ctx.renderers.registerLayer({
      id: 'background', order: -50, feature: 'background',
      draw(g, env) {
        const bg = env.page.background;
        const src = bg?.assetId && env.doc.assets?.[bg.assetId];
        if (!src) return;
        const im = getImage(src);
        if (!im.complete || !im.naturalWidth) return;
        const s = Math.min(env.W / im.naturalWidth, env.H / im.naturalHeight); // phóng vừa trang
        const w = im.naturalWidth * s, hgt = im.naturalHeight * s;
        g.drawImage(im, (env.W - w) / 2, (env.H - hgt) / 2, w, hgt);
      },
    });
    async function importBackground() {
      const files = (await pickFiles({ accept: 'image/*', multiple: true })).filter((f) => f.type.startsWith('image/'));
      if (!files.length) return;
      const bgs = [];
      for (const f of files) bgs.push((await prepare(f)).src);
      const start = store.currentPageIndex();
      store.commitDoc((d) => {
        let idx = start;
        bgs.forEach((src, k) => {
          const cur = d.pages[idx];
          const assetId = putAsset(d, src);
          if (k === 0 && !cur.background && !cur.objects.length) { cur.background = { assetId }; return; }
          const pg = createPage();
          pg.background = { assetId };
          d.pages.splice(++idx, 0, pg);
        });
      }, { label: 'Nhập tài liệu' });
      ui.toast(t('Đã nhập {n} trang nền', { n: bgs.length }), 'success');
    }
    function removeBackground() {
      if (!store.currentPage().background) { ui.toast('Trang này chưa có nền', 'warn'); return; }
      store.commitDoc((d) => { d.pages[store.currentPageIndex()].background = null; }, { label: 'Xóa nền trang' });
    }
    ui.addButton({ id: 'background', icon: '📑', label: 'Nhập tài liệu làm nền', title: 'Chọn ảnh các trang tài liệu (mỗi ảnh thành 1 trang)', feature: 'background', onClick: importBackground });
    ui.addButton({ id: 'remove-bg', icon: '🚫', label: 'Xóa nền trang', feature: 'background', onClick: removeBackground });

    // ===== F4. Xuất PNG =====
    const baseName = () => (store.getDoc().name || 'so').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 60);
    // chọn trang: tất cả / trang hiện tại / gõ danh sách (1-5, 8, 10-12)
    const rangeFields = (def) => [
      { name: 'range', label: 'Phạm vi', type: 'select', value: def, options: [{ value: 'all', label: 'Xuất tất cả trang' }, { value: 'current', label: 'Xuất trang hiện tại' }, ...((store.getDoc().sheets || []).length > 1 ? [{ value: 'sheet', label: 'Các trang của sheet đang mở' }] : []), { value: 'list', label: 'Các trang ghi ở ô Trang' }] },
      { name: 'pages', label: 'Trang', placeholder: '1-5, 8, 10-12', value: '' },
    ];
    function pickPages(v) {
      const sid = store.currentPage().sheet, inSheet = store.getDoc().pages.map((p, i) => (p.sheet === sid ? i : -1)).filter((i) => i >= 0);
      if (v.range === 'current') return [store.currentPageIndex()];
      if (v.range === 'sheet') return inSheet;
      // số trang trong ô Trang tính theo sheet đang mở (giống số hiện trên danh sách trang)
      if (v.range === 'list') { const idx = parsePageRange(v.pages, inSheet.length).map((k) => inSheet[k]); if (!idx.length) throw new Error('Chưa chọn trang nào trong phạm vi của sổ'); return idx; }
      return store.getDoc().pages.map((_, i) => i);
    }
    async function exportPng() {
      const v = await ui.dialog({ title: 'Xuất PNG', okText: 'Xuất PNG', fields: rangeFields('current') });
      if (!v) return;
      let idx; try { idx = pickPages(v); } catch (err) { ui.toast(err.message, 'error'); return; }
      for (const i of idx) {
        const blob = await new Promise((r) => ctx.canvas.renderPage(i, 2).toBlob(r, 'image/png'));
        if (blob) await downloadBlob(blob, `${baseName()} - trang ${i + 1}.png`);
      }
      ui.toast(t('Đã xuất {n} ảnh PNG', { n: idx.length }), 'success');
    }
    ui.addButton({ id: 'png', icon: '🏞️', label: 'Xuất PNG', feature: 'png', onClick: exportPng });
    ctx.commands.register('exportPng', exportPng, { feature: 'png' });

    // ===== F5. Xuất PDF =====
    async function exportPdf() {
      const v = await ui.dialog({
        title: 'Xuất PDF', okText: 'Xuất PDF',
        fields: [
          ...rangeFields('all'),
          { name: 'scale', label: 'Độ nét', type: 'select', value: '1.6', options: [{ value: '1', label: 'Thường' }, { value: '1.6', label: 'Cao' }, { value: '2.4', label: 'Rất cao' }] },
        ],
      });
      if (!v) return;
      ui.toast('Đang xuất PDF...');
      const doc = store.getDoc();
      let idx; try { idx = pickPages(v); } catch (err) { ui.toast(err.message, 'error'); return; }
      const pages = [];
      for (const i of idx) {
        const c = ctx.canvas.renderPage(i, Number(v.scale) || 1.6);
        pages.push({ jpeg: dataURLToBytes(c.toDataURL('image/jpeg', 0.92)), width: c.width, height: c.height });
        await new Promise((r) => setTimeout(r, 0)); // nhường luồng giao diện
      }
      const ps = pageSize(doc.paper), pt = (mm) => (mm * 72) / 25.4; // khổ PDF đúng khổ giấy của sổ
      downloadBlob(new Blob([buildPdf(pages, { pageWidth: pt(ps.wmm), pageHeight: pt(ps.hmm) })], { type: 'application/pdf' }), `${baseName()}.pdf`);
      ui.toast(t('Đã xuất {n} trang PDF', { n: pages.length }), 'success');
    }
    ui.addButton({ id: 'pdf', icon: '📄', label: 'Xuất PDF', feature: 'pdf', shortcut: 'Ctrl+P', onClick: exportPdf });
    ctx.keys.register('ctrl+p', exportPdf, { feature: 'pdf', description: 'Xuất PDF' });
    ctx.commands.register('exportPdf', exportPdf, { feature: 'pdf' });
  },

  selfTest() {
    const fake = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
    const pdf = buildPdf([{ jpeg: fake, width: 100, height: 141 }, { jpeg: fake, width: 100, height: 141 }]);
    const text = new TextDecoder('latin1').decode(pdf);
    const xrefPos = Number(/startxref\n(\d+)/.exec(text)?.[1]);
    return [
      { name: 'Tạo file PDF có header', pass: text.startsWith('%PDF-1.4') },
      { name: 'PDF có đúng 2 trang', pass: /\/Count 2/.test(text) },
      { name: 'Bảng xref đúng vị trí', pass: text.slice(xrefPos, xrefPos + 4) === 'xref' },
      { name: 'Thu nhỏ ảnh giữ tỉ lệ', pass: (() => { const f = fitInside(3200, 1600, 1600, 1600); return f.w === 1600 && f.h === 800; })() },
      { name: 'Có 24 sticker', pass: STICKERS.length === 24 },
    ];
  },
};
});
