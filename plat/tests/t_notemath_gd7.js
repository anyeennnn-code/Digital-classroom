// Kiểm thử NoteMath giai đoạn 7 (tài liệu và bài giảng): nhập PDF, file Word, xoay / cắt ảnh, quay bài giảng, sắp xếp thanh công cụ,
// sổ mẫu + xử lý sự cố. Chạy trong plat sau python3 build.py:  node tests/t_notemath_gd7.js
// Bộ đọc PDF nằm sẵn trong dist/pdfjs/ (tự lưu trữ từ phiên bản 127) nên trang chạy qua máy chủ http cục bộ (module ES không nạp được từ file://).
// Máy không có mạng: MATHJAX_FILE=<tex-svg-full.js của mathjax@3.2.2> (không có thì bỏ qua phần cần thư viện).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
const D = path.resolve('dist');
const http = require('http');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.wasm': 'application/wasm', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
const serve = () => new Promise((res) => { const sv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(D) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); sv.listen(0, '127.0.0.1', () => res(sv)); });
const MJ = process.env.MATHJAX_FILE && fs.existsSync(process.env.MATHJAX_FILE) ? process.env.MATHJAX_FILE : null;
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  const sv = await serve(), BASE = `http://127.0.0.1:${sv.address().port}`;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nm7-'));
  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::')) errors.push(m.text()); });
    await page.route('**/*', (r) => {
      const u = r.request().url();
      if (u.startsWith(BASE) || u.startsWith('blob:') || u.startsWith('data:')) return r.continue();
      if (MJ && u.includes('mathjax/3.2.2/es5/tex-svg-full.js')) return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(MJ) });
      return r.abort();
    });
    await page.goto(BASE + '/index.html#notemath');
    await page.waitForFunction(() => window.NoteMath?.registry);
    const ev = (fn, arg) => page.evaluate(fn, arg);
    const cmd = (mod, name, ...a) => ev(([m, n, a]) => window.NoteMath.registry._context(m).commands.execute(n, ...a), [mod, name, a]);
    const objs = () => ev(() => window.NoteMath.store.currentPage().objects.map((o) => ({ id: o.id, type: o.type, x: o.x, y: o.y, w: o.w, h: o.h, data: { ...o.data, points: undefined } })));
    const toasts = () => page.locator('#nm-toasts').innerText();
    const pickFile = async (btnSel, file) => { const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.click(btnSel)]); await ch.setFiles(file); };

    // ===== mục 34: nhập PDF (file PDF 2 trang khổ Letter, tạo bằng chính bộ xuất PDF của NoteMath) =====
    const pdfB64 = await ev(() => {
      const { buildPdf, dataURLToBytes } = window.NM.req('modules/media/logic');
      const mk = (txt) => { const c = document.createElement('canvas'); c.width = 612; c.height = 792; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 612, 792); g.fillStyle = '#000'; g.font = '40px serif'; g.fillText(txt, 60, 120); return { jpeg: dataURLToBytes(c.toDataURL('image/jpeg', 0.9)), width: 612, height: 792 }; };
      const b = buildPdf([mk('Đề 1'), mk('Đề 2')], { pageWidth: 612, pageHeight: 792 });
      let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s);
    });
    const pdfPath = path.join(tmp, 'de-thi.pdf'); fs.writeFileSync(pdfPath, Buffer.from(pdfB64, 'base64'));
    await pickFile('[data-id="media.pdf-in"]', pdfPath);
    {
      await page.waitForFunction(() => window.NoteMath.store.getDoc().pages.length === 2 && window.NoteMath.store.getDoc().pages.every((p) => p.background), null, { timeout: 15000 }).catch(() => {});
      const d = await ev(() => { const d = window.NoteMath.store.getDoc(); return { n: d.pages.length, bg: d.pages.every((p) => p.background), sheet: d.pages.every((p) => p.sheet === d.sheets[0].id), paper: d.paper, size: window.NoteMath.canvas.size() }; });
      check('Nhập PDF 2 trang: mỗi trang PDF thành một trang sổ có nền', d.n === 2 && d.bg && d.sheet, JSON.stringify(d).slice(0, 200));
      check('Sổ trống: khổ giấy lấy đúng khổ trang PDF (Letter 215,9 × 279,4 mm)', d.paper.size === 'custom' && Math.abs(d.paper.wmm - 215.9) < 0.2 && Math.abs(d.paper.hmm - 279.4) < 0.2, JSON.stringify(d.paper));
    }
    const docx = path.join(tmp, 'de.docx'); fs.writeFileSync(docx, 'PK');
    await pickFile('[data-id="media.pdf-in"]', docx);
    await page.waitForTimeout(300);
    check('File Word: hướng dẫn lưu thành PDF', /lưu file Word thành PDF/.test(await toasts()));

    // ===== mục 33: xoay, cắt ảnh =====
    await ev(() => window.NoteMath.store.commitDoc((d) => { d.pages[window.NoteMath.store.currentPageIndex()].objects = []; }));
    const png = await ev(() => { const c = document.createElement('canvas'); c.width = 200; c.height = 100; const g = c.getContext('2d'); g.fillStyle = '#d62828'; g.fillRect(0, 0, 100, 100); g.fillStyle = '#1f6feb'; g.fillRect(100, 0, 100, 100); return c.toDataURL(); });
    await ev((src) => window.NOTEMATH.insertImage(src, { w: 200, h: 100 }), png);
    await page.waitForTimeout(500);
    let im = (await objs()).find((o) => o.type === 'image');
    await ev((id) => { window.NoteMath.tools.activate('edit.select'); window.NoteMath.registry._context('edit').state.sel = new Set([id]); window.NoteMath.bus.emit('tool:options-refresh', {}); }, im.id);
    await page.waitForTimeout(100);
    await page.click('#nm-tool-options button:has-text("Xoay 90°")'); await page.waitForTimeout(400);
    let im2 = (await objs()).find((o) => o.type === 'image');
    check('Xoay ảnh 90°: đổi chiều rộng – cao, ảnh mới trong kho', Math.abs(im2.w - im.h) < 0.5 && Math.abs(im2.h - im.w) < 0.5 && im2.data.assetId !== im.data.assetId, JSON.stringify([im.w, im.h, im2.w, im2.h]));
    await page.keyboard.press('Control+z'); await page.waitForTimeout(150);
    im2 = (await objs()).find((o) => o.type === 'image');
    check('Hoàn tác xoay ảnh', Math.abs(im2.w - im.w) < 0.5 && im2.data.assetId === im.data.assetId);
    await ev((id) => { window.NoteMath.registry._context('edit').state.sel = new Set([id]); window.NoteMath.bus.emit('tool:options-refresh', {}); }, im.id);
    await page.click('#nm-tool-options button:has-text("Cắt ảnh")');
    await page.fill('dialog[open] input[name=r]', '50');
    await page.locator('dialog[open] button[value=ok]').click(); await page.waitForTimeout(500);
    im2 = (await objs()).find((o) => o.type === 'image');
    check('Cắt ảnh: bỏ nửa bên phải', Math.abs(im2.w - im.w / 2) < 1 && Math.abs(im2.h - im.h) < 0.5 && Math.abs(im2.x - im.x) < 0.5, JSON.stringify([im.w, im2.w]));

    // ===== mục 36: quay bài giảng =====
    await page.click('[data-id="media.record"]');
    await page.waitForTimeout(400);
    check('Quay bài giảng: trạng thái đang quay', (await cmd('media', 'media.isRecording')) === true && /Đang quay/.test(await page.locator('#nm-status-right').innerText()));
    await page.keyboard.press('p');
    const box = await page.locator('#nm-canvas').boundingBox();
    await page.mouse.move(box.x + 200, box.y + 300); await page.mouse.down(); await page.mouse.move(box.x + 400, box.y + 340, { steps: 10 }); await page.mouse.up();
    await page.waitForTimeout(1200);
    const [vid] = await Promise.all([page.waitForEvent('download'), page.click('[data-id="media.record"]')]);
    const vp = await vid.path();
    check('Dừng quay: tải về video .webm có nội dung', vid.suggestedFilename().endsWith('.webm') && fs.statSync(vp).size > 500, `${vid.suggestedFilename()} ${fs.statSync(vp).size}`);

    // ===== mục 47: sắp xếp thanh công cụ =====
    await ev(() => window.NoteMath.settings.set('toolbarOrder', ['media', 'pen']));
    await page.waitForTimeout(100);
    const first = await page.locator('#nm-toolbar .tb-group').first().getAttribute('data-module');
    const last = await page.locator('#nm-toolbar .tb-group').last().getAttribute('data-module');
    check('Thứ tự nhóm nút theo cài đặt; nhóm Hệ thống luôn ở cuối', first === 'media' && last === 'core', `${first} … ${last}`);
    await page.click('[data-id="settings.settings"]'); await page.waitForTimeout(200);
    await page.locator('.tb-order li').nth(1).locator('button').first().click(); await page.waitForTimeout(200);
    const order = await ev(() => window.NoteMath.settings.get('toolbarOrder'));
    check('Cài đặt: bấm ▲ đưa nhóm lên trước', order[0] === 'pen' && order[1] === 'media', JSON.stringify(order));
    await page.click('.panel button:has-text("Thứ tự mặc định")'); await page.waitForTimeout(150);
    check('Thứ tự mặc định', (await page.locator('#nm-toolbar .tb-group').first().getAttribute('data-module')) === 'notebook');
    await page.keyboard.press('Escape');

    // ===== mục 49, 51: sổ mẫu, xử lý sự cố =====
    await page.click('[data-id="notebook.sample"]'); await page.waitForTimeout(MJ ? 4000 : 500);
    const s = await ev(() => { const d = window.NoteMath.store.getDoc(); return { name: d.name, sheets: d.sheets.map((x) => x.name), n: d.pages.filter((p) => p.sheet === d.sheets[0].id).length, f: d.pages.flatMap((p) => p.objects).filter((o) => o.type === 'formula').map((o) => !!o.data.svg) }; });
    check('Sổ mẫu: 6 bài thực hành + sheet "Xử lý sự cố", mở ở tab mới', /Sổ mẫu/.test(s.name) && s.n === 6 && s.sheets[1] === 'Xử lý sự cố' && (await page.locator('#nm-bar-top [data-tab]').count()) >= 2, JSON.stringify(s));
    if (MJ) check('Sổ mẫu: công thức tự vẽ bằng MathJax khi mở', s.f.length >= 3 && s.f.every(Boolean), JSON.stringify(s.f));
    await ev(() => window.NoteMath.registry._context('notebook').commands.execute('notebook.goto', 3));
    await page.waitForTimeout(200);
    const ln = (await objs()).find((o) => o.type === 'line');
    check('Bài 4: mũi tên dính hai khung tự về đúng chỗ khi mở trang', ln && ln.w > 40 && ln.data.from && ln.data.to, JSON.stringify(ln && { w: ln.w, h: ln.h }));
    await page.click('#nm-bar-bottom [data-sheet]:nth-child(2)'); await page.waitForTimeout(200);
    const tb = (await objs()).find((o) => o.type === 'table');
    check('Sheet "Xử lý sự cố": bảng hiện tượng – cách xử lý', tb && tb.data.cells.length >= 7);

    // ===== tiếng Anh, 400 px, không lỗi =====
    await page.evaluate(() => window.I18N.set('en')); await page.waitForTimeout(200);
    const lab = await page.locator('[data-id="media.pdf-in"]').getAttribute('title');
    check('Tiếng Anh: nút mới đã dịch', /Import a PDF/.test(lab || ''), lab);
    await page.evaluate(() => window.I18N.set('vi'));
    await page.setViewportSize({ width: 400, height: 860 }); await page.waitForTimeout(300);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    check('Rộng 400 px: không cuộn ngang', sw <= 400, String(sw));
    check('Không có lỗi JavaScript', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); sv.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
  const bad = results.filter((x) => !x).length;
  console.log(`\n${results.length - bad}/${results.length} kiểm tra đạt`);
  process.exit(bad ? 1 : 0);
})();
