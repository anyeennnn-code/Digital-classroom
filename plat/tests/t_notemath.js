// Kiểm thử NoteMath trên trình duyệt thật (chạy trong thư mục plat, sau python3 build.py):  node tests/t_notemath.js
// Mở phân hệ NoteMath của Phòng Học Số, chạy self-test mọi phân hệ con, thao tác từng phân hệ, kiểm tra cách ly khi tắt module.
// (Chuyển từ tests/e2e/smoke.mjs của repo noteMath cũ.)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const D = path.resolve('dist'), shots = process.env.SHOTS_DIR || path.resolve('.');
(async () => {
const results = [];
const check = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('giả lập') && !m.text().includes('net::')) errors.push(m.text()); });
  await page.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
  await page.goto('file://' + D + '/index.html#notemath');
  await page.waitForFunction(() => window.NoteRenderer?.registry);

  const mods = await page.evaluate(() => window.NoteRenderer.registry.list().map((m) => [m.id, m.status, m.features.length]));
  check('7 phân hệ con đều hoạt động', mods.length === 7 && mods.every(([, s]) => s === 'active'), JSON.stringify(mods));
  check('mỗi phân hệ con có tính năng', mods.every(([, , n]) => n >= 4));
  const phs = await page.evaluate(() => (window.__BAD || []).join());
  check('Phòng Học Số: không module nào lỗi', phs === '', phs);

  const tests = await page.evaluate(async () => {
    const out = [];
    for (const m of window.NoteRenderer.registry.list()) {
      const r = await window.NoteRenderer.registry.runSelfTest(m.id);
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
  const count = () => page.evaluate(() => window.NoteRenderer.store.currentPage().objects.map((o) => o.type));

  // Bút
  await page.keyboard.press('p');
  await draw([[300, 200], [360, 260], [420, 210], [480, 270]]);
  check('Bút: vẽ được nét', (await count()).includes('stroke'));

  // Hình
  await page.click('[data-id="shapes.shape"]');
  await draw([[550, 200], [700, 330]]);
  check('Hình: vẽ được tam giác', (await count()).includes('shape'));

  // Đồ thị
  await page.click('[data-id="shapes.graph"]');
  await page.mouse.click(box.x + 250, box.y + 620);
  await page.locator('dialog input[name=expr]').fill('x^2-2x-3; 2x+1');
  await page.locator('dialog button[value=ok]').click();
  await page.waitForFunction(() => window.NoteRenderer.store.currentPage().objects.some((o) => o.type === 'graph'), null, { timeout: 2000 }).catch(() => {});
  check('Đồ thị: thêm được đồ thị 2 hàm', (await count()).includes('graph'));

  // Chữ
  await page.click('[data-id="shapes.text"]');
  await page.mouse.click(box.x + 300, box.y + 120);
  await page.locator('dialog textarea').fill('Bài 1. Khảo sát hàm số');
  await page.locator('dialog button[value=ok]').click();
  await page.waitForTimeout(50);
  check('Chữ: thêm được khung chữ', (await count()).includes('text'));

  // Chọn & di chuyển & hoàn tác
  await page.keyboard.press('v');
  const before = await page.evaluate(() => { const o = window.NoteRenderer.store.currentPage().objects.find((x) => x.type === 'shape'); return { x: o.x, y: o.y }; });
  await draw([[625, 290], [725, 350]]);
  const after = await page.evaluate(() => { const o = window.NoteRenderer.store.currentPage().objects.find((x) => x.type === 'shape'); return { x: o.x, y: o.y }; });
  check('Chọn: kéo di chuyển được hình', after.x !== before.x, JSON.stringify({ before, after }));
  await page.keyboard.press('Control+z');
  const undone = await page.evaluate(() => { const o = window.NoteRenderer.store.currentPage().objects.find((x) => x.type === 'shape'); return { x: o.x, y: o.y }; });
  check('Hoàn tác: hình về vị trí cũ', Math.abs(undone.x - before.x) < 0.01);

  // Sao chép / dán
  await page.mouse.click(box.x + 625, box.y + 290);
  await page.keyboard.press('Control+c');
  await page.keyboard.press('Control+v');
  check('Sao chép/dán: có 2 hình', (await count()).filter((t) => t === 'shape').length === 2);

  // Tô màu
  await page.click('[data-id="shapes.fill"]');
  await page.mouse.click(box.x + 625, box.y + 300);
  const filled = await page.evaluate(() => window.NoteRenderer.store.currentPage().objects.some((o) => o.type === 'shape' && o.style.fill));
  check('Tô màu: hình được tô', filled);

  // Sticker
  await page.click('[data-id="media.sticker"]');
  await page.mouse.click(box.x + 800, box.y + 150);
  check('Sticker: dán được', (await count()).includes('sticker'));

  // Máy tính: nút trên thanh công cụ mở Giả lập máy tính của Phòng Học Số; kết quả chèn lại vào trang
  await page.click('[data-id="core.calc"]');
  check('Máy tính: mở Giả lập máy tính', (await page.evaluate(() => location.hash)) === '#may-tinh');
  await page.evaluate(() => { location.hash = 'notemath'; });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.NOTEMATH.insertText('sin(30) + 2^3 = 8,5'));
  await page.waitForTimeout(300);
  const ins = await page.evaluate(() => window.NoteRenderer.store.currentPage().objects.filter((o) => o.type === 'text').map((o) => o.data && o.data.text));
  check('Máy tính: chèn được kết quả vào trang', ins.some((x) => String(x).includes('8,5')), JSON.stringify(ins));
  await page.screenshot({ path: `${shots}/s_nm_1.png` });

  // Trang + giấy
  await page.click('[data-id="notebook.add-page"]');
  const pages = await page.evaluate(() => window.NoteRenderer.store.getDoc().pages.length);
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
  await page.evaluate(() => window.NoteRenderer.registry.setModuleEnabled('pen', false));
  const penHidden = await page.locator('.tb-group[data-module="pen"]').isHidden();
  check('Tắt module Bút: nhóm nút Bút bị ẩn', penHidden);
  const toolAfter = await page.evaluate(() => window.NoteRenderer.tools.getActive()?.id);
  check('Tắt module Bút: công cụ khác vẫn dùng được', !!toolAfter && !toolAfter.startsWith('pen.'), toolAfter);
  await page.click('[data-id="shapes.shape"]');
  await draw([[300, 700], [400, 800]]);
  check('Tắt module Bút: module Hình vẫn vẽ được', (await count()).filter((t) => t === 'shape').length === 3);
  await page.click('[data-id="core.diagnostics"]');
  await page.screenshot({ path: `${shots}/s_nm_3.png` });
  await page.evaluate(() => window.NoteRenderer.registry.setModuleEnabled('pen', true));
  check('Bật lại module Bút: nhóm nút hiện lại', await page.locator('.tb-group[data-module="pen"]').isVisible());

  // === Cách ly: tắt 1 tính năng ===
  await page.evaluate(() => window.NoteRenderer.registry.setFeatureEnabled('shapes', 'graph', false));
  check('Tắt tính năng Đồ thị: chỉ nút Đồ thị ẩn', (await page.locator('[data-id="shapes.graph"]').isHidden()) && (await page.locator('[data-id="shapes.shape"]').isVisible()));
  await page.evaluate(() => window.NoteRenderer.registry.setFeatureEnabled('shapes', 'graph', true));

  // === Cách ly: module ném lỗi khi vẽ ===
  const health = await page.evaluate(() => {
    const { registry } = window.NoteRenderer;
    const g = registry.guard('media', () => { throw new Error('giả lập'); }, 'test');
    g();
    return registry.list().map((m) => [m.id, m.status]);
  });
  check('Lỗi ở module Ảnh chỉ đánh dấu module Ảnh', health.filter(([, s]) => s !== 'active').map(([id]) => id).join() === 'media', JSON.stringify(health));
  await page.evaluate(() => window.NoteRenderer.registry.clearErrors('media'));

  // Giao diện tối + tiếng Anh
  await page.evaluate(() => { window.NoteRenderer.settings.set('theme', 'dark'); window.NoteRenderer.settings.set('language', 'en'); });
  await page.keyboard.press('Escape');
  await page.click('[data-id="settings.settings"]');
  await page.screenshot({ path: `${shots}/s_nm_4.png` });
  const title = await page.locator('[data-id="pen.pen"]').getAttribute('title');
  check('Đổi ngôn ngữ sang English', title?.startsWith('Pen'), title);
  check('Giao diện tối áp dụng cho cả trang', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
  await page.evaluate(() => { window.NoteRenderer.settings.set('theme', 'system'); window.NoteRenderer.settings.set('language', 'vi'); });
  const sw = await page.evaluate(() => { document.documentElement.style.width = ''; return document.documentElement.scrollWidth; });
  await page.setViewportSize({ width: 400, height: 860 }); await page.waitForTimeout(300);
  const sw4 = await page.evaluate(() => document.documentElement.scrollWidth);
  await page.screenshot({ path: `${shots}/s_nm_m.png` });
  check('Rộng 400 px: trang không cuộn ngang', sw4 <= 400, String(sw4));

  check('Không có lỗi JavaScript trên trang', errors.length === 0, errors.join(' | '));
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} kiểm tra đạt`);
process.exit(failed.length ? 1 : 0);
})();
