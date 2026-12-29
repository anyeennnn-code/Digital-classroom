NM.def('modules/media/index', function (__req, __exp) {
/**
 * MODULE: Ảnh & xuất file (Phần F — mục 33, 34, 35, 36)
 * Chèn ảnh (chọn file / dán / kéo thả), sticker, ảnh làm nền trang (tài liệu để viết lên), xuất PNG, xuất PDF.
 */
const { makeObject, findFreeSpot } = __req('core/objects');
const { createPage, putAsset } = __req('core/store');
const { downloadBlob, pickFiles, readAsDataURL, loadImage } = __req('core/files');
const { STICKERS, fitInside, dataURLToBytes, buildPdf, parsePageRange } = __req('modules/media/logic');
const { pageSize } = __req('core/objects');

const MAX_IMAGE_SIDE = 1600;
const APP_NAMES = { toanpad: 'ToánPad', lab: 'Thí nghiệm ảo', mophong: 'Mô phỏng', phantu: 'Cấu trúc phân tử' };

const EN = {
  'Nền của ảnh': 'Image background', 'Ảnh có nền (giữ nguyên)': 'With background (keep as is)', 'Ảnh không nền (bỏ nền liền mép ảnh)': 'No background (remove the background touching the edges)',
  'Ảnh có nền (giấy, dòng kẻ)': 'With background (paper, ruled lines)', 'Ảnh không nền (trong suốt)': 'No background (transparent)',
  'Ảnh & xuất file': 'Images & export', 'Nhập file PDF': 'Import PDF', 'Nhập file PDF (đề thi, sách…) để viết lên, mỗi trang PDF thành một trang sổ': 'Import a PDF (exam, book…) to write on; each PDF page becomes a notebook page', 'Đang nhập PDF: trang {i}/{n}...': 'Importing PDF: page {i}/{n}...', 'Đã nhập {n} trang PDF': 'Imported {n} PDF pages', '(tối đa {n} trang một lần)': '(up to {n} pages at a time)', 'Tệp PDF lớn hơn 20 MB ({mb} MB). Hãy tách tệp hoặc giảm dung lượng rồi nhập lại.': 'The PDF is larger than 20 MB ({mb} MB). Split it or reduce its size, then import again.', 'Tệp này không phải PDF.': 'This file is not a PDF.', 'Chưa tải được bộ đọc PDF. Hãy thử lại.': 'Could not load the PDF reader. Please try again.', 'Tệp PDF có mật khẩu. Hãy mở tệp bằng trình đọc PDF, lưu bản không có mật khẩu rồi nhập lại.': 'The PDF is password-protected. Open it in a PDF reader, save a copy without a password, then import again.', 'Tệp PDF bị hỏng hoặc không đọc được. Hãy thử tải lại tệp hoặc lưu lại thành PDF.': 'The PDF is damaged or cannot be read. Try downloading it again or re-saving it as PDF.', 'Không nhập được tệp PDF này.': 'Could not import this PDF.', '(bỏ qua {k} trang lỗi: {ds})': '(skipped {k} damaged pages: {ds})',
  'Chưa nhập trực tiếp được file Word. Hãy lưu file Word thành PDF (Tệp → Lưu thành → PDF) rồi nhập PDF.': 'Word files cannot be imported directly yet. Save the Word file as PDF (File → Save As → PDF), then import the PDF.', 'Chưa tải được bộ đọc PDF (cần mạng). Hãy thử lại khi có mạng.': 'Could not load the PDF reader (needs internet). Try again when online.',
  'Chỉ thả được ảnh, tệp PDF hoặc tệp sổ .nmath vào đây.': 'You can drop images, a PDF or a .nmath notebook here.', 'Thường': 'Normal', 'Cao': 'High', 'Rất cao': 'Very high', 'trang': 'page',
  'Cắt ảnh': 'Crop image', 'Cắt': 'Crop', 'Cắt bên trái (%)': 'Crop left (%)', 'Cắt bên phải (%)': 'Crop right (%)', 'Cắt phía trên (%)': 'Crop top (%)', 'Cắt phía dưới (%)': 'Crop bottom (%)', 'Xoay ảnh': 'Rotate image',
  'Quay bài giảng': 'Record lesson', 'Quay bài giảng: ghi trang sổ thành video (chỉ hình)': 'Record lesson: capture the page as a video (picture only)', '● Đang quay {t} — bấm nút Quay lần nữa để dừng': '● Recording {t} — click Record again to stop', 'Trình duyệt này chưa quay được bài giảng.': 'This browser cannot record lessons.', 'Đã chèn hình từ {app}': 'Inserted a picture from {app}', 'Thí nghiệm ảo': 'Virtual lab', 'phân hệ khác': 'another module', 'Các trang ghi ở ô Trang': 'Pages listed in the Pages box', 'Các trang của sheet đang mở': 'Pages of the current sheet', 'Trang': 'Pages', 'Đã xuất {n} ảnh PNG': 'Exported {n} PNG images', 'Chưa chọn trang nào trong phạm vi của sổ': 'No pages of this notebook were selected', 'Chèn ảnh': 'Insert image', 'Sticker': 'Sticker',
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
    { id: 'background', name: 'Tài liệu làm nền trang', description: 'Nhập file PDF hoặc ảnh trang tài liệu / đề thi làm nền để viết lên, mỗi trang thành 1 trang sổ (sổ trống thì lấy đúng khổ trang PDF). File Word: lưu thành PDF rồi nhập.' },
    { id: 'record', name: 'Quay bài giảng', description: 'Ghi trang sổ đang viết thành video .webm (chỉ hình).' },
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

    // Lựa chọn nền của ảnh (chèn ảnh, xuất PNG)
    const BG_FIELD = (v, insert) => ({ name: 'bg', label: 'Nền của ảnh', type: 'select', value: v,
      options: [{ value: 'keep', label: insert ? 'Ảnh có nền (giữ nguyên)' : 'Ảnh có nền (giấy, dòng kẻ)' }, { value: 'none', label: insert ? 'Ảnh không nền (bỏ nền liền mép ảnh)' : 'Ảnh không nền (trong suốt)' }] });
    /** Bỏ nền: màu nền lấy theo viền ảnh; điểm ảnh gần màu nền và liền với mép ảnh (loang từ mép vào) thành trong suốt, mép chữ làm mờ dần. */
    async function knockOutBg(src) {
      const img = await loadImage(src), w = img.naturalWidth, h = img.naturalHeight;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      const im = g.getImageData(0, 0, w, h), d = im.data;
      const bg = borderColor(d, w, h), T = 42, T2 = 70, dist = (i) => Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2]);
      const seen = new Uint8Array(w * h), q = new Int32Array(w * h); let qh = 0, qt = 0;
      const push = (k) => { if (!seen[k] && (d[k * 4 + 3] === 0 || dist(k * 4) <= T)) { seen[k] = 1; q[qt++] = k; } };
      for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
      while (qh < qt) { const k = q[qh++], x = k % w, y = (k / w) | 0; d[k * 4 + 3] = 0;
        if (x > 0) push(k - 1); if (x < w - 1) push(k + 1); if (y > 0) push(k - w); if (y < h - 1) push(k + w); }
      for (let k = 0; k < w * h; k++) {   // điểm sát vùng đã bỏ mà vẫn gần màu nền: làm mờ dần cho mép mịn
        if (seen[k]) continue; const x = k % w, y = (k / w) | 0;
        if (!((x > 0 && seen[k - 1]) || (x < w - 1 && seen[k + 1]) || (y > 0 && seen[k - w]) || (y < h - 1 && seen[k + w]))) continue;
        const e = dist(k * 4); if (e < T2) d[k * 4 + 3] = Math.round(d[k * 4 + 3] * (e - T) / (T2 - T) * (e > T ? 1 : 0));
      }
      g.putImageData(im, 0, 0);
      return { src: c.toDataURL('image/png'), w, h };
    }
    function borderColor(d, w, h) {   // màu hay gặp nhất trên viền ảnh (làm tròn 16 mức)
      const cnt = new Map(); let best = null, bn = 0;
      const add = (x, y) => { const i = (y * w + x) * 4; if (d[i + 3] < 128) return; const key = (d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4); const v = cnt.get(key) || { n: 0, r: 0, g: 0, b: 0 }; v.n++; v.r += d[i]; v.g += d[i + 1]; v.b += d[i + 2]; cnt.set(key, v); if (v.n > bn) { bn = v.n; best = v; } };
      const sx = Math.max(1, Math.floor(w / 200)), sy = Math.max(1, Math.floor(h / 200));
      for (let x = 0; x < w; x += sx) { add(x, 0); add(x, h - 1); }
      for (let y = 0; y < h; y += sy) { add(0, y); add(w - 1, y); }
      return best ? [best.r / best.n, best.g / best.n, best.b / best.n] : [255, 255, 255];
    }

    // ===== F1. Chèn ảnh =====
    ctx.renderers.registerType('image', {
      styles: ['opacity'], ownOpacity: true,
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
      // hỏi nền: giữ nguyên ảnh, hay bỏ nền (vùng màu nền liền với mép ảnh thành trong suốt)
      const ask = await ui.dialog({ title: 'Chèn ảnh', okText: 'Chèn ảnh', fields: [BG_FIELD('keep', true)] });
      if (!ask) return;
      const c = at || ctx.canvas.viewCenter();
      const objs = [];
      for (const [i, f] of imgs.entries()) {
        const im = await prepare(f);
        if (ask.bg === 'none') Object.assign(im, await knockOutBg(im.src));
        const fit = fitInside(im.w, im.h, 600, 600);
        // thả vào chỗ nào đặt ở đó; bấm nút hoặc dán thì tìm chỗ trống gần giữa khung nhìn để không đè lên ảnh trước
        const S = ctx.canvas.size(), q = at ? { x: c.x - fit.w / 2 + i * 24, y: c.y - fit.h / 2 + i * 24 } : findFreeSpot([...store.currentPage().objects, ...objs], fit.w, fit.h, { x: c.x - fit.w / 2, y: c.y - fit.h / 2 }, S.W, S.H);
        objs.push(makeObject('image', { x: q.x, y: q.y, w: fit.w, h: fit.h, data: { assetId: store.addAsset(im.src), name: f.name }, style: { color: '#000', width: 0 } }));
      }
      store.addObjects(objs, { label: 'Chèn ảnh' });
      ui.toast(t('Đã chèn {n} ảnh', { n: objs.length }), 'success');
    }
    ui.addButton({ id: 'image', icon: '🖼️', label: 'Chèn ảnh', feature: 'image', onClick: async () => insertFiles(await pickFiles({ accept: 'image/*', multiple: true })) });
    // chỗ trống gần giữa khung nhìn; trang đã kín thì thêm trang mới ngay sau trang đang mở
    function placeFree(w, h) {
      const at = () => { const c = ctx.canvas.viewCenter(), S = ctx.canvas.size(); return findFreeSpot(store.currentPage().objects, w, h, { x: c.x - w / 2, y: c.y - h / 2 }, S.W, S.H); };
      let p = at();
      if (!p.free && ctx.commands.has('notebook.addPage')) { ctx.commands.execute('notebook.addPage'); p = at(); }
      return p;
    }
    // nội dung vừa chèn: chuyển sang công cụ Chọn và chọn sẵn (hình + chú thích kéo đi cùng nhau), cuộn tới chỗ đặt
    function focusInserted(objs, box) {
      ctx.canvas.reveal(box);
      if (!ctx.commands.has('edit.select')) return;
      ctx.tools.activate('edit.select');
      ctx.commands.execute('edit.select', objs.map((o) => o.id));
    }
    // Hợp đồng mềm: phân hệ khác (ToánPad, Thí nghiệm ảo…) gửi hình vào trang; source để "Mở lại ở nơi tạo", caption đặt dưới hình
    ctx.bus.on('content:insert-image', ctx.guard(async ({ src, w, h, source, caption }) => {
      const im = await loadImage(src);
      const fit = fitInside(w || im.naturalWidth, h || im.naturalHeight, 620, 520);
      const lines = caption ? String(caption).split('\n').slice(0, 14) : [], fs = 18;
      const capW = lines.length ? Math.min(620, Math.max(...lines.map((l) => l.length)) * fs * 0.55 + 12) : 0, capH = lines.length ? lines.length * fs * 1.3 + 6 : 0;
      // đặt vào chỗ trống gần giữa khung nhìn: hình gửi nhiều lần không chồng lên nhau
      const bw = Math.max(fit.w, capW), bh = fit.h + (capH ? 8 + capH : 0);
      const { x, y } = placeFree(bw, bh);
      const objs = [makeObject('image', { x, y, w: fit.w, h: fit.h, data: { assetId: store.addAsset(src), name: source?.title || source?.app || 'hinh', ...(source ? { source } : {}) }, style: { color: '#000', width: 0 } })];
      if (lines.length) objs.push(makeObject('text', { x, y: y + fit.h + 8, w: capW, h: capH, data: { text: lines.join('\n'), fontSize: fs, bold: false, frame: false }, style: { color: '#1d2b53', width: 2 } }));
      store.addObjects(objs, { label: 'Chèn hình' });
      focusInserted(objs, { x, y, w: bw, h: bh });
      ui.toast(t('Đã chèn hình từ {app}', { app: t(source?.app === 'lab' && source.subj === 'stem' ? 'Thí nghiệm STEM' : APP_NAMES[source?.app] || 'phân hệ khác') }), 'success');
    }, 'chèn hình từ phân hệ khác', 'image'), { feature: 'image' });
    window.addEventListener('paste', ctx.guard((e) => {
      const tag = e.target?.tagName;
      if (e.defaultPrevented || tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.closest?.('.nm-dock') || !ctx.canvas.element.getClientRects().length || document.querySelector('dialog[open]')) return;
      const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'));
      if (files.length) { e.preventDefault(); insertFiles(files); }
    }, 'dán ảnh', 'image'));
    // Kéo thả tệp: ảnh vào trang, PDF thành trang, .nmath mở sổ; thả trượt ra ngoài trang giấy cũng không để trình duyệt rời trang
    const app = ctx.canvas.element.closest('#nm-app') || ctx.canvas.element.parentElement;
    const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
    app.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
    app.addEventListener('drop', ctx.guard((e) => {
      const files = [...(e.dataTransfer?.files || [])];
      if (!files.length) return;
      e.preventDefault();
      if (files.some((f) => f.type.startsWith('image/'))) { insertFiles(files, e.target === ctx.canvas.element ? ctx.canvas.screenToPage(e.clientX, e.clientY) : null); return; }
      const f = files[0];
      if ((/\.(pdf|docx?)$/i.test(f.name) || f.type === 'application/pdf') && ctx.commands.has('media.importPdf')) return ctx.commands.execute('media.importPdf', f);
      if (/\.(nmath|nrn|json)$/i.test(f.name) && ctx.commands.has('notebook.openFile')) return ctx.commands.execute('notebook.openFile', f);
      ui.toast('Chỉ thả được ảnh, tệp PDF hoặc tệp sổ .nmath vào đây.', 'warn', 4000);
    }, 'kéo thả tệp', 'image'));

    // ===== F2. Sticker =====
    ctx.renderers.registerType('sticker', {
      styles: ['opacity'],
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
          const pg = createPage(cur.sheet); // trang mới cùng sheet với trang đang mở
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

    // ===== Nhập file PDF làm trang (mục 34) =====
    // Bộ đọc PDF là pdfjs-dist bản legacy tự lưu trữ ở pdfjs/ (mục "kem" của module, chép bằng tools/pdfjs_sync.py, không sửa tay).
    // Trước phiên bản 127 là pdf.js bản 3 tải từ cdnjs, có lỗ hổng CVE-2024-4367 – xem van-hanh/SPEC-PDFJS-GOPY.md (BM-1).
    const PDF_DIR = 'pdfjs/';
    const PDF_MAX_BYTES = 20 * 1024 * 1024; // 20 MiB: tệp đúng 20 971 520 byte được nhận
    const PDF_W = 1400, PDF_MAX_H = 4000, PDF_MAX_PAGES = 80;
    const pdfUrl = (f) => new URL(PDF_DIR + f, document.baseURI).href;
    const pdfInfo = window.NM_PDF = { version: null, worker: null, lastError: null };
    let pdfReady = null;
    function loadPdfJs() {
      pdfReady ||= import(pdfUrl('pdf.min.mjs')).then((lib) => {
        lib.GlobalWorkerOptions.workerSrc = pdfUrl('pdf.worker.min.mjs');
        pdfInfo.version = lib.version;
        return lib;
      }).catch((e) => { pdfReady = null; throw e; });
      return pdfReady;
    }
    function pdfErrText(err) {
      const n = (err && err.name) || '', m = String((err && err.message) || '');
      if (n === 'PasswordException' || /password/i.test(m)) return t('Tệp PDF có mật khẩu. Hãy mở tệp bằng trình đọc PDF, lưu bản không có mật khẩu rồi nhập lại.');
      if (n === 'InvalidPDFException' || n === 'FormatError' || /Invalid PDF|FormatError|corrupt|Unexpected/i.test(m)) return t('Tệp PDF bị hỏng hoặc không đọc được. Hãy thử tải lại tệp hoặc lưu lại thành PDF.');
      return t('Không nhập được tệp PDF này.');
    }
    async function importPdf(file) {
      if (!file) { [file] = await pickFiles({ accept: '.pdf,application/pdf,.doc,.docx' }); if (!file) return; }
      if (/\.docx?$/i.test(file.name)) { ui.toast(t('Chưa nhập trực tiếp được file Word. Hãy lưu file Word thành PDF (Tệp → Lưu thành → PDF) rồi nhập PDF.'), 'warn', 6000); return; }
      // P6: kiểm cỡ tệp trước khi đọc
      if (file.size > PDF_MAX_BYTES) { ui.toast(t('Tệp PDF lớn hơn 20 MB ({mb} MB). Hãy tách tệp hoặc giảm dung lượng rồi nhập lại.', { mb: (file.size / 1048576).toFixed(1).replace('.', ',') }), 'warn', 6000); return; }
      // P7: chữ ký %PDF- trong 1 024 byte đầu
      const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
      let sig = false;
      for (let i = 0; i + 4 < head.length && !sig; i++) sig = head[i] === 0x25 && head[i + 1] === 0x50 && head[i + 2] === 0x44 && head[i + 3] === 0x46 && head[i + 4] === 0x2D;
      if (!sig) { ui.toast(t('Tệp này không phải PDF.'), 'warn', 5000); return; }
      let lib;
      try { lib = await loadPdfJs(); } catch (err) { ui.toast(t('Chưa tải được bộ đọc PDF. Hãy thử lại.'), 'error', 5000); return; }
      let task = null, pdf = null;
      const bgs = [], bad = [];
      let first = null, n = 0;
      try {
        task = lib.getDocument({
          data: new Uint8Array(await file.arrayBuffer()),
          cMapUrl: pdfUrl('cmaps/'), cMapPacked: true,
          standardFontDataUrl: pdfUrl('standard_fonts/'),
          wasmUrl: pdfUrl('wasm/'), iccUrl: pdfUrl('iccs/'),
          isEvalSupported: false, // yêu cầu của IT; bản 6 không còn đường sinh mã bằng new Function nên cờ này chỉ là lớp phụ
          enableXfa: false, disableAutoFetch: true, stopAtErrors: false,
        });
        pdf = await task.promise;
        pdfInfo.worker = (typeof Worker !== 'undefined' && task._worker && task._worker.port instanceof Worker) ? 'worker' : 'main';
        if (pdfInfo.worker === 'main') ctx.log.info('PDF.js chạy trên luồng chính (không tạo được worker riêng)');
        n = Math.min(pdf.numPages, PDF_MAX_PAGES);
        for (let i = 1; i <= n; i++) {
          ui.setStatus('pdf', { text: t('Đang nhập PDF: trang {i}/{n}...', { i, n }), feature: 'background' });
          let c = null;
          try {
            const pg = await pdf.getPage(i), vp1 = pg.getViewport({ scale: 1 });
            if (!first) first = vp1;
            // P10: rộng 1 400 px, cao tối đa 4 000 px
            const sc = Math.min(PDF_W / vp1.width, PDF_MAX_H / vp1.height);
            const vp = pg.getViewport({ scale: sc });
            c = document.createElement('canvas'); c.width = Math.max(1, Math.round(vp.width)); c.height = Math.max(1, Math.round(vp.height));
            const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
            await pg.render({ canvasContext: g, canvas: c, viewport: vp }).promise;
            bgs.push(c.toDataURL('image/jpeg', 0.86));
            pg.cleanup();
          } catch (err) { bad.push(i); ctx.log.warn(`Nhập PDF: trang ${i} lỗi – ${err && err.message}`); }
          if (c) { c.width = c.height = 0; }
          await new Promise((r) => setTimeout(r, 0));
        }
      } catch (err) {
        ui.setStatus('pdf', { text: '' });
        pdfInfo.lastError = (err && err.name) || 'Error';
        if (!(err && /Password|InvalidPDF|FormatError/.test(err.name || ''))) ctx.log.error(`Nhập PDF: ${err && err.message}`);
        ui.toast(pdfErrText(err), 'error', 6000);
        try { if (task) await task.destroy(); } catch (e) {}
        return;
      }
      ui.setStatus('pdf', { text: '' });
      try { await task.destroy(); } catch (e) {}
      if (!bgs.length) { pdfInfo.lastError = 'NoPage'; ui.toast(t('Tệp PDF bị hỏng hoặc không đọc được. Hãy thử tải lại tệp hoặc lưu lại thành PDF.'), 'error', 6000); return; }
      pdfInfo.lastError = null;
      const d0 = store.getDoc(), blank = d0.pages.every((p) => !p.objects.length && !p.background);
      const start = store.currentPageIndex();
      store.commitDoc((d) => {
        // sổ còn trống: lấy đúng khổ trang PDF làm khổ giấy (không dư dải trắng)
        if (blank && first) d.paper = { ...d.paper, type: 'blank', size: 'custom', orient: 'portrait', wmm: Math.round((first.width * 25.4 / 72) * 10) / 10, hmm: Math.round((first.height * 25.4 / 72) * 10) / 10 };
        let idx = start;
        bgs.forEach((src, k) => {
          const cur = d.pages[idx];
          const assetId = putAsset(d, src);
          if (k === 0 && !cur.background && !cur.objects.length) { cur.background = { assetId }; return; }
          const pg = createPage(cur.sheet);
          pg.background = { assetId };
          d.pages.splice(++idx, 0, pg);
        });
      }, { label: 'Nhập PDF', pages: 'all' });
      if (blank) ctx.canvas.fitWidth();
      ui.toast(t('Đã nhập {n} trang PDF', { n: bgs.length })
        + (bad.length ? ' ' + t('(bỏ qua {k} trang lỗi: {ds})', { k: bad.length, ds: bad.join(', ') }) : '')
        + (pdf.numPages > n ? ' ' + t('(tối đa {n} trang một lần)', { n }) : ''), bad.length ? 'warn' : 'success', 5000);
    }
    ui.addButton({ id: 'pdf-in', icon: '📥', label: 'Nhập file PDF', title: 'Nhập file PDF (đề thi, sách…) để viết lên, mỗi trang PDF thành một trang sổ', feature: 'background', onClick: ctx.guard(() => importPdf(), 'nhập PDF', 'background') });
    ctx.commands.register('importPdf', (file) => importPdf(file), { feature: 'background' });

    // ===== Xoay, cắt ảnh (mục 33): đổi chính ảnh trong kho tài sản, hoàn tác được =====
    async function transformImage(id, fn, label) {
      const o = store.findObject(id); if (!o || o.type !== 'image') return;
      const im = await loadImage(store.getDoc().assets[o.data.assetId]);
      const r = fn(im); if (!r) return;
      store.commitDoc((d) => {
        const assetId = putAsset(d, r.canvas.toDataURL(o.data.name && /\.jpe?g$/i.test(o.data.name) ? 'image/jpeg' : 'image/png', 0.92));
        const x = d.pages[store.currentPageIndex()].objects.find((q) => q.id === id);
        x.data.assetId = assetId; r.apply(x);
      }, { label });
    }
    const rotateImage = (id) => transformImage(id, (im) => {
      const c = document.createElement('canvas'); c.width = im.naturalHeight; c.height = im.naturalWidth;
      const g = c.getContext('2d'); g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(im, 0, 0);
      return { canvas: c, apply: (x) => { const cx = x.x + x.w / 2, cy = x.y + x.h / 2; [x.w, x.h] = [x.h, x.w]; [x.w0, x.h0] = [x.h0, x.w0]; x.x = cx - x.w / 2; x.y = cy - x.h / 2; } };
    }, 'Xoay ảnh');
    async function cropImage(id) {
      const v = await ui.dialog({ title: 'Cắt ảnh', okText: 'Cắt', fields: [
        { name: 'l', label: 'Cắt bên trái (%)', type: 'number', value: 0 }, { name: 'r', label: 'Cắt bên phải (%)', type: 'number', value: 0 },
        { name: 't', label: 'Cắt phía trên (%)', type: 'number', value: 0 }, { name: 'b', label: 'Cắt phía dưới (%)', type: 'number', value: 0 }] });
      if (!v) return;
      const pc = (k) => Math.max(0, Math.min(90, Number(v[k]) || 0)) / 100;
      if (!pc('l') && !pc('r') && !pc('t') && !pc('b')) return;
      await transformImage(id, (im) => {
        const W = im.naturalWidth, H = im.naturalHeight, sx = Math.round(W * pc('l')), sy = Math.round(H * pc('t')), w = Math.max(1, W - sx - Math.round(W * pc('r'))), hh = Math.max(1, H - sy - Math.round(H * pc('b')));
        const c = document.createElement('canvas'); c.width = w; c.height = hh; c.getContext('2d').drawImage(im, sx, sy, w, hh, 0, 0, w, hh);
        return { canvas: c, apply: (x) => { const kx = x.w / W, ky = x.h / H; x.x += sx * kx; x.y += sy * ky; x.w = w * kx; x.h = hh * ky; x.w0 = x.w; x.h0 = x.h; } };
      }, 'Cắt ảnh');
    }
    ctx.commands.register('rotateImage', ctx.guard(rotateImage, 'xoay ảnh', 'image'), { feature: 'image' });
    ctx.commands.register('cropImage', ctx.guard(cropImage, 'cắt ảnh', 'image'), { feature: 'image' });

    // ===== Quay bài giảng (mục 36): ghi trang sổ thành video .webm (trên claude.ai chỉ có hình, không có tiếng) =====
    let rec = null, recT0 = 0, recTimer = 0;
    function toggleRecord() {
      if (rec) { rec.stop(); return; }
      if (!window.MediaRecorder || !ctx.canvas.element.captureStream) { ui.toast('Trình duyệt này chưa quay được bài giảng.', 'warn'); return; }
      const stream = ctx.canvas.element.captureStream(30);
      const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
      const chunks = [];
      rec = new MediaRecorder(stream, mime ? { mimeType: mime } : {});
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = ctx.guard(() => {
        stream.getTracks().forEach((tr) => tr.stop()); clearInterval(recTimer); rec = null; recBtn.setActive(false);
        ui.setStatus('rec', { text: '' });
        if (chunks.length) downloadBlob(new Blob(chunks, { type: 'video/webm' }), `${baseName()} - bai giang.webm`);
      }, 'kết thúc quay', 'record');
      rec.start(1000); recT0 = Date.now(); recBtn.setActive(true);
      const tick = () => { const s = Math.round((Date.now() - recT0) / 1000); ui.setStatus('rec', { text: t('● Đang quay {t} — bấm nút Quay lần nữa để dừng', { t: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }), feature: 'record' }); ctx.canvas.invalidate(); };
      tick(); recTimer = setInterval(tick, 1000);
    }
    const recBtn = ui.addButton({ id: 'record', icon: '⏺', label: 'Quay bài giảng', title: 'Quay bài giảng: ghi trang sổ thành video (chỉ hình)', feature: 'record', onClick: ctx.guard(toggleRecord, 'quay bài giảng', 'record') });
    ctx.commands.register('record', toggleRecord, { feature: 'record' });
    ctx.commands.register('isRecording', () => !!rec, { feature: 'record' });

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
    const checkPages = (v) => { try { pickPages(v); return ''; } catch (err) { return err.message; } };
    async function exportPng() {
      const v = await ui.dialog({ title: 'Xuất PNG', okText: 'Xuất PNG', validate: checkPages, fields: [...rangeFields('current'), BG_FIELD('keep')] });
      if (!v) return;
      const idx = pickPages(v), D = store.getDoc(), many = D.sheets.length > 1;
      // số trang như trên màn hình (tính trong sheet); sổ nhiều sheet thì thêm tên sheet
      const label = (i) => { const sid = D.pages[i].sheet, k = D.pages.slice(0, i + 1).filter((p) => p.sheet === sid).length; return `${many ? D.sheets.find((s) => s.id === sid).name.replace(/[\\/:*?"<>|]+/g, '_') + ' - ' : ''}${t('trang')} ${k}`; };
      for (const i of idx) {
        const blob = await new Promise((r) => ctx.canvas.renderPage(i, 2, { transparent: v.bg === 'none' }).toBlob(r, 'image/png'));
        if (blob) await downloadBlob(blob, `${baseName()} - ${label(i)}.png`);
      }
      ui.toast(t('Đã xuất {n} ảnh PNG', { n: idx.length }), 'success');
    }
    ui.addButton({ id: 'png', icon: '🏞️', label: 'Xuất PNG', feature: 'png', onClick: exportPng });
    ctx.commands.register('exportPng', exportPng, { feature: 'png' });

    // ===== F5. Xuất PDF =====
    async function exportPdf() {
      const v = await ui.dialog({
        title: 'Xuất PDF', okText: 'Xuất PDF', validate: checkPages,
        fields: [
          ...rangeFields('all'),
          { name: 'scale', label: 'Độ nét', type: 'select', value: '1.6', options: [{ value: '1', label: 'Thường' }, { value: '1.6', label: 'Cao' }, { value: '2.4', label: 'Rất cao' }] },
        ],
      });
      if (!v) return;
      ui.toast('Đang xuất PDF...');
      const doc = store.getDoc();
      const idx = pickPages(v);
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
