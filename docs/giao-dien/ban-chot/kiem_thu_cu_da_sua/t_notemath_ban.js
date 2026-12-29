// Kiểm thử NoteMath trên trình duyệt thật (chạy trong thư mục plat, sau python3 build.py):  node tests/t_notemath.js
// Mở phân hệ NoteMath của BITEX EduHub, chạy self-test mọi phân hệ con, thao tác từng phân hệ, bút cảm ứng, hoàn tác sổ lớn,
// thư viện IndexedDB, cách ly khi tắt module, English, giao diện tối, 400 px. (Chuyển từ tests/e2e/smoke.mjs của repo noteMath cũ;
// bỏ phần máy tính riêng và phần dùng ngoại tuyến bằng service worker.)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
const D = path.resolve('dist'), shots = process.env.SHOTS_DIR || path.resolve('.');
const PNG = path.join(os.tmpdir(), 'nm_test_' + process.pid + '.png');
fs.writeFileSync(PNG, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAIklEQVR42mNk+M9Qz0AEYBxVSF+FjP8ZGBgYRhXSWSEjAwMAmXwH8UCBk7YAAAAASUVORK5CYII=', 'base64'));
(async () => {
const results = [];
const check = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true }); BAN(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('giả lập') && !m.text().includes('net::')) errors.push(m.text()); });
  await page.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
  await page.goto('file://' + D + '/index.html#notemath');
  await page.waitForFunction(() => window.NoteMath?.registry);

  const mods = await page.evaluate(() => window.NoteMath.registry.list().map((m) => [m.id, m.status, m.features.length]));
  check('10 phân hệ con đều hoạt động', mods.length === 10 && mods.every(([, s]) => s === 'active'), JSON.stringify(mods));
  check('mỗi phân hệ con có tính năng', mods.every(([, , n]) => n >= 3));
  const phs = await page.evaluate(() => (window.__BAD || []).join());
  check('BITEX EduHub: không module nào lỗi', phs === '', phs);

  const tests = await page.evaluate(async () => {
    const out = [];
    for (const m of window.NoteMath.registry.list()) {
      const r = await window.NoteMath.registry.runSelfTest(m.id);
      out.push(...r.filter((x) => !x.pass).map((x) => `${m.id}: ${x.name} ${x.detail}`));
    }
    return out;
  });
  check('self-test tất cả module đạt', tests.length === 0, tests.join(' | '));

  const box = await page.locator('#nm-canvas').boundingBox();
  const draw = async (pts) => {
    await page.mouse.move(box.x + pts[0][0], box.y + pts[0][1]);
    await page.mouse.down();
    for (const [x, y] of pts.slice(1)) await page.mouse.move(box.x + x, box.y + y, { steps: 4 });
    await page.mouse.up();
  };
  const count = () => page.evaluate(() => window.NoteMath.store.currentPage().objects.map((o) => o.type));

  // Bút
  await page.keyboard.press('p');
  await draw([[300, 200], [360, 260], [420, 210], [480, 270]]);
  check('Bút: vẽ được nét', (await count()).includes('stroke'));

  // Hình có sẵn, Đồ thị, Máy tính không có trong NoteMath (dùng phân hệ ToánPad, Giả lập máy tính)
  const gone = await page.evaluate(() => ['shapes.shape', 'shapes.graph', 'core.calc', 'calculator.calc'].filter((id) => document.querySelector(`[data-id="${id}"]`)));
  check('Không còn nút Hình có sẵn, Đồ thị, Máy tính', gone.length === 0, gone.join());

  // Đường kẻ, mũi tên
  await page.click('[data-id="shapes.line"]');
  await draw([[550, 200], [700, 330]]);
  check('Đường kẻ: vẽ được mũi tên', (await count()).includes('line'));

  // Chữ
  await page.click('[data-id="shapes.text"]');
  await page.mouse.click(box.x + 300, box.y + 120);
  await page.locator('dialog textarea').fill('Bài 1. Khảo sát hàm số');
  await page.locator('dialog button[value=ok]').click();
  await page.waitForTimeout(50);
  check('Chữ: thêm được khung chữ', (await count()).includes('text'));

  // Chọn & di chuyển & hoàn tác
  await page.keyboard.press('v');
  const before = await page.evaluate(() => { const o = window.NoteMath.store.currentPage().objects.find((x) => x.type === 'line'); return { x: o.x, y: o.y }; });
  await draw([[625, 265], [725, 325]]);
  const after = await page.evaluate(() => { const o = window.NoteMath.store.currentPage().objects.find((x) => x.type === 'line'); return { x: o.x, y: o.y }; });
  check('Chọn: kéo di chuyển được đường kẻ', after.x !== before.x, JSON.stringify({ before, after }));
  await page.keyboard.press('Control+z');
  const undone = await page.evaluate(() => { const o = window.NoteMath.store.currentPage().objects.find((x) => x.type === 'line'); return { x: o.x, y: o.y }; });
  check('Hoàn tác: đường kẻ về vị trí cũ', Math.abs(undone.x - before.x) < 0.01);

  // Sao chép / dán
  await page.mouse.click(box.x + 625, box.y + 265);
  await page.keyboard.press('Control+c');
  await page.keyboard.press('Control+v');
  check('Sao chép/dán: có 2 đường kẻ', (await count()).filter((t) => t === 'line').length === 2);

  // Tô màu
  await page.click('[data-id="shapes.fill"]');
  const tc = await page.evaluate(() => { const o = window.NoteMath.store.currentPage().objects.find((x) => x.type === 'text'), v = window.NoteMath.canvas.getView(), r = window.NoteMath.canvas.element.getBoundingClientRect();
    return { x: r.left + v.panX + (o.x + o.w / 2) * v.zoom, y: r.top + v.panY + (o.y + o.h / 2) * v.zoom }; });
  await page.mouse.click(tc.x, tc.y);
  const filled = await page.evaluate(() => window.NoteMath.store.currentPage().objects.some((o) => o.type === 'text' && o.style.fill));
  check('Tô màu: khung chữ được tô', filled);

  // Sticker
  await page.click('[data-id="media.sticker"]');
  await page.mouse.click(box.x + 800, box.y + 150);
  check('Sticker: dán được', (await count()).includes('sticker'));

  // Ảnh (kho tài sản)
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-id="media.image"]')]);
  await chooser.setFiles(PNG);
  await page.waitForSelector('dialog[open] select[name=bg]'); await page.click('dialog[open] button[value=ok]');   // hỏi nền của ảnh: giữ nguyên
  await page.waitForFunction(() => window.NoteMath.store.currentPage().objects.some((o) => o.type === 'image'), null, { timeout: 3000 }).catch(() => {});
  const img = await page.evaluate(() => {
    const { store } = window.NoteMath;
    const o = store.currentPage().objects.find((x) => x.type === 'image');
    if (!o) return null;
    const ok1 = !!store.getAsset(o.data.assetId) && !o.data.src;
    store.undo(); const gone = !store.currentPage().objects.some((x) => x.type === 'image');
    store.redo(); const back = store.currentPage().objects.some((x) => x.type === 'image');
    return ok1 && gone && back;
  });
  check('Ảnh: chèn được, lưu trong kho tài sản, hoàn tác/làm lại đúng', img === true);

  // Máy tính: không có trong NoteMath; Giả lập máy tính (phân hệ riêng) vẫn chèn được kết quả vào trang
  await page.evaluate(() => window.NOTEMATH.insertText('sin(30) + 2^3 = 8,5'));
  await page.waitForTimeout(300);
  const ins = await page.evaluate(() => window.NoteMath.store.currentPage().objects.filter((o) => o.type === 'text').map((o) => o.data && o.data.text));
  check('Máy tính: chèn được kết quả vào trang', ins.some((x) => String(x).includes('8,5')), JSON.stringify(ins));
  await page.screenshot({ path: `${shots}/s_nm_1.png` });

  // Trang + giấy
  await page.click('[data-id="notebook.add-page"]');
  const pages = await page.evaluate(() => window.NoteMath.store.getDoc().pages.length);
  check('Trang: thêm trang', pages === 2);
  await page.keyboard.press('PageUp');

  // Thư viện: lưu
  await page.keyboard.press('Control+s');
  await page.locator('dialog input[name=name]').fill('Hình học 10 – Chương 1');
  await page.locator('dialog button[value=ok]').click();
  await page.click('[data-id="library.library"]');
  await page.waitForSelector('.lib-card');
  check('Thư viện: sổ đã lưu xuất hiện', (await page.locator('.lib-card').count()) === 1);
  await page.screenshot({ path: `${shots}/s_nm_2.png` });

  // Xuất PDF
  await page.click('[data-id="media.pdf"]');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('dialog button[value=ok]').click()]);
  check('Xuất PDF: tải file .pdf', dl.suggestedFilename() === 'Hinh hoc 10 - Chuong 1.pdf', dl.suggestedFilename());

  // === Cách ly: tắt module Bút ===
  await page.evaluate(() => window.NoteMath.registry.setModuleEnabled('pen', false));
  const penHidden = await page.locator('.tb-group[data-module="pen"]').isHidden();
  check('Tắt module Bút: nhóm nút Bút bị ẩn', penHidden);
  const toolAfter = await page.evaluate(() => window.NoteMath.tools.getActive()?.id);
  check('Tắt module Bút: công cụ khác vẫn dùng được', !!toolAfter && !toolAfter.startsWith('pen.'), toolAfter);
  await page.click('[data-id="shapes.line"]');
  await draw([[300, 560], [420, 660]]);
  check('Tắt module Bút: module Chữ, đường kẻ vẫn vẽ được', (await count()).filter((t) => t === 'line').length === 3, JSON.stringify(await count()));
  await page.click('[data-id="core.diagnostics"]');
  await page.screenshot({ path: `${shots}/s_nm_3.png` });
  await page.evaluate(() => window.NoteMath.registry.setModuleEnabled('pen', true));
  check('Bật lại module Bút: nhóm nút hiện lại', await page.locator('.tb-group[data-module="pen"]').isVisible());

  // === Cách ly: tắt 1 tính năng ===
  await page.evaluate(() => window.NoteMath.registry.setFeatureEnabled('shapes', 'line', false));
  check('Tắt tính năng Đường kẻ: chỉ nút Đường kẻ ẩn', (await page.locator('[data-id="shapes.line"]').isHidden()) && (await page.locator('[data-id="shapes.text"]').isVisible()));
  await page.evaluate(() => window.NoteMath.registry.setFeatureEnabled('shapes', 'line', true));

  // === Cách ly: module ném lỗi khi vẽ ===
  const health = await page.evaluate(() => {
    const { registry } = window.NoteMath;
    const g = registry.guard('media', () => { throw new Error('giả lập'); }, 'test');
    g();
    return registry.list().map((m) => [m.id, m.status]);
  });
  check('Lỗi ở module Ảnh chỉ đánh dấu module Ảnh', health.filter(([, s]) => s !== 'active').map(([id]) => id).join() === 'media', JSON.stringify(health));
  await page.evaluate(() => window.NoteMath.registry.clearErrors('media'));

  // Giao diện tối + tiếng Anh
  await page.evaluate(() => { window.NoteMath.settings.set('theme', 'dark'); window.NoteMath.settings.set('language', 'en'); });
  await page.keyboard.press('Escape');
  await page.click('[data-id="settings.settings"]');
  await page.screenshot({ path: `${shots}/s_nm_4.png` });
  const title = await page.locator('[data-id="pen.pen"]').getAttribute('title');
  check('Đổi ngôn ngữ sang English', title?.startsWith('Pen'), title);
  check('NoteMath đổi ngôn ngữ thì cả trang đổi theo', (await page.evaluate(() => document.querySelector('#side a[data-v=stem]').textContent.trim())) === 'STEM lab');
  check('Giao diện tối áp dụng cho cả trang', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
  await page.evaluate(() => { window.NoteMath.settings.set('theme', 'system'); });

  // === Bút cảm ứng & cảm ứng ngón tay ===
  await page.keyboard.press('Escape');
  await page.evaluate(() => { window.NoteMath.settings.set('language', 'vi'); window.NoteMath.tools.activate('pen.pen'); });
  const fire = (type, o) => page.evaluate(([type, o]) => {
    const c = document.querySelector('#nm-canvas');
    c.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, ...o }));
  }, [type, o]);
  const bx = box.x, by = box.y;
  await fire('pointerdown', { pointerId: 11, pointerType: 'pen', clientX: bx + 300, clientY: by + 500, pressure: 0.2 });
  for (let i = 1; i <= 10; i++) await fire('pointermove', { pointerId: 11, pointerType: 'pen', clientX: bx + 300 + i * 12, clientY: by + 500 + i * 3, pressure: 0.2 + i * 0.07 });
  await fire('pointerup', { pointerId: 11, pointerType: 'pen', clientX: bx + 420, clientY: by + 530, pressure: 0 });
  const pr = await page.evaluate(() => window.NoteMath.store.currentPage().objects.filter((o) => o.data?.pressure).length);
  check('Bút cảm ứng: nét ghi lực nhấn', pr === 1);

  const strokesBefore = (await count()).filter((x) => x === 'stroke').length;
  const v0 = await page.evaluate(() => window.NoteMath.canvas.getView());
  await fire('pointerdown', { pointerId: 21, pointerType: 'touch', clientX: bx + 500, clientY: by + 400 });
  await fire('pointermove', { pointerId: 21, pointerType: 'touch', clientX: bx + 560, clientY: by + 340 });
  await fire('pointerup', { pointerId: 21, pointerType: 'touch', clientX: bx + 560, clientY: by + 340 });
  const v1 = await page.evaluate(() => window.NoteMath.canvas.getView());
  check('Chống chạm lòng bàn tay: đã dùng bút thì ngón tay cuộn, không vẽ',
    (await count()).filter((x) => x === 'stroke').length === strokesBefore && Math.round(v1.panX - v0.panX) === 0 && Math.round(v0.panY - v1.panY) === 60, JSON.stringify([v0, v1]));
  // trang cố định trong khung nhìn: không trượt ngang, cuộn dọc dừng ở đầu trang và chân trang
  {
    const box = await page.locator('#nm-canvas').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const keepV = await page.evaluate(() => window.NoteMath.canvas.getView());
    await page.evaluate(() => window.NoteMath.canvas.fitWidth()); await page.waitForTimeout(40);
    const h0 = await page.evaluate(() => window.NoteMath.canvas.getView());
    await page.mouse.wheel(600, 0); await page.waitForTimeout(60);
    const h1 = await page.evaluate(() => window.NoteMath.canvas.getView());
    await page.mouse.wheel(0, -50000); await page.waitForTimeout(60);
    const top = await page.evaluate(() => window.NoteMath.canvas.getView());
    await page.mouse.wheel(0, 90000); await page.waitForTimeout(60);
    const bot = await page.evaluate(() => window.NoteMath.canvas.getView());
    const pageH = await page.evaluate(() => window.NoteMath.canvas.renderPage(0, 1).height);
    check('Trang cố định (vừa chiều rộng): lăn ngang không làm trang trượt', Math.round(h1.panX) === Math.round(h0.panX), JSON.stringify([h0, h1]));
    check('Trang cố định: cuộn lên dừng ở đầu trang', Math.round(top.panY) === 24, JSON.stringify(top));
    check('Trang cố định: cuộn xuống dừng ở chân trang', pageH > 0 && Math.abs(bot.panY + pageH * bot.zoom - (box.height - 24)) < 2, JSON.stringify([bot, pageH, box.height]));
    await page.evaluate((v) => window.NoteMath.canvas.setView(v), keepV); await page.waitForTimeout(40);
  }

  await fire('pointerdown', { pointerId: 31, pointerType: 'touch', clientX: bx + 400, clientY: by + 400 });
  await fire('pointerdown', { pointerId: 32, pointerType: 'touch', clientX: bx + 500, clientY: by + 400 });
  await fire('pointermove', { pointerId: 31, pointerType: 'touch', clientX: bx + 350, clientY: by + 400 });
  await fire('pointermove', { pointerId: 32, pointerType: 'touch', clientX: bx + 550, clientY: by + 400 });
  await fire('pointerup', { pointerId: 31, pointerType: 'touch', clientX: bx + 350, clientY: by + 400 });
  await fire('pointerup', { pointerId: 32, pointerType: 'touch', clientX: bx + 550, clientY: by + 400 });
  const v2 = await page.evaluate(() => window.NoteMath.canvas.getView());
  check('Hai ngón tay: thu phóng (gấp 2 lần)', Math.abs(v2.zoom / v1.zoom - 2) < 0.01, `${v1.zoom} → ${v2.zoom}`);

  // === Hoàn tác với sổ lớn ===
  const undoMs = await page.evaluate(() => {
    const { store } = window.NoteMath;
    store.commitDoc((d) => {
      for (let k = 0; k < 30; k++) {
        const pts = Array.from({ length: 200 }, (_, i) => i);
        d.pages.push({ id: 'big' + k, background: null, objects: Array.from({ length: 150 }, (_, i) => ({ id: `b${k}_${i}`, type: 'stroke', x: 10, y: 10, w: 50, h: 50, w0: 50, h0: 50, style: { color: '#000', width: 2 }, data: { points: pts } })) });
      }
    }, { pages: [] });
    const t0 = performance.now();
    for (let i = 0; i < 20; i++) store.addObjects([{ id: 'u' + i, type: 'stroke', x: 0, y: 0, w: 1, h: 1, w0: 1, h0: 1, style: {}, data: { points: [0, 0, 1, 1] } }]);
    for (let i = 0; i < 20; i++) store.undo();
    store.undo(); // bỏ 30 trang lớn
    return (performance.now() - t0) / 41;
  });
  check('Hoàn tác nhanh với sổ 32 trang × 150 nét (< 30 ms/thao tác)', undoMs < 30, `${undoMs.toFixed(1)} ms`);

  // === IndexedDB: sổ trong thư viện còn sau khi tải lại trang ===
  await page.reload();
  await page.waitForFunction(() => window.NoteMath?.registry);
  const libAfter = await page.evaluate(async () => {
    const ctx = window.NoteMath.registry._context('library');
    const lib = await ctx.state.libReady;
    return { kind: lib.kind, n: (await lib.list()).length };
  });
  check('Thư viện lưu bằng IndexedDB và còn sau khi tải lại', libAfter.kind === 'indexeddb' && libAfter.n === 1, JSON.stringify(libAfter));

  // === Rộng 400 px ===
  await page.setViewportSize({ width: 400, height: 860 }); await page.waitForTimeout(300);
  const sw4 = await page.evaluate(() => document.documentElement.scrollWidth);
  await page.screenshot({ path: `${shots}/s_nm_m.png` });
  check('Rộng 400 px: trang không cuộn ngang', sw4 <= 400, String(sw4));
  const h4 = await page.evaluate(() => Math.round(document.getElementById('nm-stage').getBoundingClientRect().height));
  check('Rộng 400 px: vùng viết đủ cao (khung xếp dọc không bị thu về 0)', h4 > 300, String(h4));
  await page.evaluate(() => window.I18N && window.I18N.set('vi'));

  check('Không có lỗi JavaScript trên trang', errors.length === 0, errors.join(' | '));
} finally {
  await browser.close();
  try { fs.unlinkSync(PNG); } catch (e) { /* */ }
}
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} kiểm tra đạt`);
process.exit(failed.length ? 1 : 0);
})();

;(async()=>{})();function BAN(page){ page.addInitScript(()=>{ const f=()=>{ const s=document.createElement('style'); s.textContent='body.gdc #v-notemath #nm-toolbar .gm-no{display:inline-flex!important} body.gdc #v-notemath #nm-toolbar{flex-wrap:wrap!important}'; document.head.appendChild(s); }; document.addEventListener('DOMContentLoaded',f); }); const c=page.click.bind(page); page.click=async(s,o)=>{ await c(s,o); if(/notebook\.new/.test(s)) await c('.nr-dialog .btn.primary'); }; }
