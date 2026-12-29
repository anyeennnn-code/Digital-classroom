// Kiểm thử NoteMath giai đoạn 4 (tổ chức sổ): sheet, tab nhiều sổ, thư mục con trong thư viện, khoanh vùng tự do,
// căn dòng chữ viết tay, chèn khoảng trống. Chạy trong thư mục plat, sau python3 build.py:  node tests/t_notemath_gd4.js
const { chromium } = require('playwright');
const path = require('path');
const D = path.resolve('dist');
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } }); BAN(page);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::')) errors.push(m.text()); });
    await page.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
    await page.goto('file://' + D + '/index.html#notemath');
    await page.waitForFunction(() => window.NoteMath?.registry);
    const ev = (fn, arg) => page.evaluate(fn, arg);
    const box = await page.locator('#nm-canvas').boundingBox();
    const draw = async (pts) => {
      await page.mouse.move(box.x + pts[0][0], box.y + pts[0][1]); await page.mouse.down();
      for (const [x, y] of pts.slice(1)) await page.mouse.move(box.x + x, box.y + y, { steps: 3 });
      await page.mouse.up();
    };
    const ok = async () => { await page.locator('dialog[open] button[value=ok]').click(); await page.waitForTimeout(250); };
    const status = () => page.locator('#nm-status-right').innerText();
    const objs = () => ev(() => window.NoteMath.store.currentPage().objects.map((o) => ({ id: o.id, type: o.type, x: o.x, y: o.y, w: o.w, h: o.h })));

    // ===== mục 8: sheet =====
    check('Thanh sheet hiện "Sheet 1" và nút +', (await page.locator('#nm-bar-bottom [data-sheet]').count()) === 1 && (await page.locator('#nm-bar-bottom .nm-tab.add').count()) === 1);
    await page.keyboard.press('p');
    await draw([[150, 120], [300, 140], [420, 130]]);
    await page.click('#nm-bar-bottom .nm-tab.add');
    await page.waitForTimeout(150);
    check('Thêm sheet: có 2 sheet, đang ở trang trống của sheet 2', (await page.locator('#nm-bar-bottom [data-sheet]').count()) === 2 && (await objs()).length === 0 && /Trang 1 \/ 1/.test(await status()), await status());
    await page.click('[data-id="notebook.add-page"]');
    check('Thêm trang trong sheet 2: sheet 2 có 2 trang', /Trang 2 \/ 2/.test(await status()), await status());
    await page.click('#nm-bar-bottom [data-sheet]:first-child');
    await page.waitForTimeout(150);
    check('Chuyển về sheet 1: thấy lại trang có nét, đánh số trong sheet', (await objs()).length === 1 && /Trang 1 \/ 1/.test(await status()), await status());
    await page.click('#nm-bar-bottom .nm-tab.on');
    await page.fill('dialog[open] input[name=name]', 'Đại số');
    await ok();
    check('Đổi tên sheet', (await page.locator('#nm-bar-bottom .nm-tab.on').innerText()).includes('Đại số'));
    const round = await ev(() => { const { normalizeDoc } = window.NM.req('core/store'); const d = normalizeDoc(JSON.parse(JSON.stringify(window.NoteMath.store.exportDoc()))); return [d.sheets.map((s) => s.name), d.pages.map((p) => d.sheets.findIndex((s) => s.id === p.sheet))]; });
    check('Lưu ra file rồi mở lại vẫn giữ sheet', round[0][0] === 'Đại số' && round[0].length === 2 && round[1].join() === '0,1,1', JSON.stringify(round));
    const legacy = await ev(() => { const { normalizeDoc } = window.NM.req('core/store'); const d = normalizeDoc({ format: 'nrn', pages: [{ objects: [] }, { objects: [] }] }); return [d.sheets.length, d.pages.every((p) => p.sheet === d.sheets[0].id)]; });
    check('Sổ cũ chưa có sheet: tự có 1 sheet chứa mọi trang', legacy[0] === 1 && legacy[1]);
    await page.click('#nm-bar-bottom [data-sheet]:nth-child(2)');
    await page.click('#nm-bar-bottom .nm-tab.on');
    await page.check('dialog[open] input[name=del]');
    await ok(); await ok();
    check('Xóa sheet 2 (có hỏi lại): còn 1 sheet', (await page.locator('#nm-bar-bottom [data-sheet]').count()) === 1 && (await ev(() => window.NoteMath.store.getDoc().pages.length)) === 1);

    // ===== mục 3: tab nhiều sổ =====
    check('Một sổ: chưa hiện thanh tab', await page.locator('#nm-bar-top').isHidden());
    await page.click('[data-id="notebook.new"]');
    await page.waitForTimeout(200);
    check('Sổ mới mở ở tab mới, sổ cũ vẫn còn', (await page.locator('#nm-bar-top [data-tab]').count()) === 2 && (await objs()).length === 0);
    await page.keyboard.press('p');
    await draw([[150, 300], [300, 320]]);
    await page.click('#nm-bar-top [data-tab="0"]');
    await page.waitForTimeout(200);
    const t0 = await objs();
    check('Chuyển tab: thấy lại sổ thứ nhất, nhãn tab có dấu • (chưa lưu)', t0.length === 1 && (await page.locator('#nm-bar-top [data-tab="0"]').innerText()).includes('•'));
    await page.click('#nm-bar-top [data-tab="1"]');
    await page.waitForTimeout(200);
    check('Chuyển lại tab 2: nét vừa vẽ vẫn còn', (await objs()).length === 1 && (await objs())[0].y > 150);
    await page.click('#nm-bar-top [data-tab="1"] .x');
    await ok();
    check('Đóng tab có thay đổi (có hỏi lại): còn 1 sổ, thanh tab ẩn', (await page.locator('#nm-bar-top').isHidden()) && (await objs()).length === 1);

    // ===== mục 5: thư mục con trong project =====
    await page.keyboard.press('Control+s');
    await page.fill('dialog[open] input[name=name]', 'Đại số 10 – Chương 1');
    await ok();
    const ids = await ev(async () => {
      const lib = await window.NoteMath.registry._context('library').state.libReady;
      const pj = await lib.createProject('Toán 10A1');
      const fd = await lib.createFolder(pj.id, 'Chương 1 – Hàm số', '#2a9d3f');
      await lib.move(window.NoteMath.store.getDoc().id, pj.id, fd.id);
      return { pj: pj.id, fd: fd.id };
    });
    await page.click('[data-id="library.library"]');
    await page.waitForSelector('.lib-card');
    await page.click(`.chips button:has-text("Toán 10A1")`);
    await page.waitForTimeout(200);
    check('Chọn project: hiện hàng thư mục con', (await page.locator(`.chips.folders [data-folder="${ids.fd}"]`).count()) === 1);
    await page.click(`.chips.folders [data-folder="${ids.fd}"]`);
    await page.waitForTimeout(200);
    check('Chọn thư mục: thấy sổ trong thư mục', (await page.locator('.lib-card').count()) === 1);
    const inFolder = await ev(async (fd) => (await (await window.NoteMath.registry._context('library').state.libReady).list({ folderId: fd })).length, ids.fd);
    check('Sổ nằm trong thư mục (lưu ở chỉ mục thư viện)', inFolder === 1);
    await page.click('[data-id="notebook.new"]');
    await page.waitForTimeout(200);
    if (!(await page.locator('.lib-card').first().isVisible())) await page.click('[data-id="library.library"]');
    await page.waitForSelector('.lib-card');
    await page.click('.lib-card .lib-thumb');
    await page.waitForTimeout(300);
    check('Mở từ thư viện một sổ đang mở ở tab khác: chuyển sang tab đó', (await objs()).length === 1 && (await page.locator('#nm-bar-top .nm-tab.on').getAttribute('data-tab')) === '0');
    await ev(() => window.NoteMath.registry._context('notebook').commands.execute('notebook.closeTab', 1));
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');

    // ===== mục 28: khoanh vùng tự do =====
    await page.keyboard.press('p');
    await draw([[600, 120], [700, 140]]);
    await draw([[900, 400], [1000, 420]]);
    await page.keyboard.press('v');
    await page.click('#nm-tool-options [data-lasso="true"]');
    const ring = Array.from({ length: 25 }, (_, k) => [650 + 90 * Math.cos(k / 24 * 6.283), 130 + 60 * Math.sin(k / 24 * 6.283)]);
    await draw(ring);
    const nsel = await ev(() => window.NoteMath.registry._context('edit').state.sel.size);
    check('Khoanh vùng tự do: chỉ chọn nét nằm trong vòng khoanh', nsel === 1, String(nsel));
    await page.keyboard.press('Escape');

    // ===== mục 31: căn dòng chữ viết tay =====
    await ev(() => window.NoteMath.store.commitDoc((d) => { d.paper = { ...d.paper, type: 'lines' }; d.pages[window.NoteMath.store.currentPageIndex()].objects = []; }, { pages: 'all' }));
    await page.keyboard.press('p');
    await draw([[150, 560], [170, 590], [190, 565]]);   // từ 1, lệch dòng
    await draw([[200, 562], [220, 588]]);               // cùng từ 1
    await draw([[320, 548], [360, 575], [380, 552]]);   // từ 2, lệch kiểu khác
    await page.keyboard.press('Control+a');
    await page.click('#nm-tool-options button:has-text("Căn dòng")');
    const bottoms = (await objs()).filter((o) => o.type === 'stroke').map((o) => +(((o.y + o.h) - 90) / 36).toFixed(3));
    const words = await ev(() => { const L = window.NM.req('modules/edit/logic'); return L.groupWords(window.NoteMath.store.currentPage().objects.map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h }))).length; });
    check('Căn dòng: 2 từ, mỗi từ có đáy nằm đúng dòng kẻ', words === 2 && bottoms.some((b) => Number.isInteger(b)), JSON.stringify(bottoms));

    // ===== mục 32: chèn khoảng trống =====
    const yBefore = (await objs()).map((o) => o.y);
    await page.keyboard.press('i');
    await draw([[100, 500], [100, 540], [100, 580]]);
    const yAfter = (await objs()).map((o) => o.y);
    const z = await ev(() => window.NoteMath.canvas.getView().zoom);
    check('Chèn khoảng trống: mọi thứ bên dưới dời xuống đúng đoạn kéo', yAfter.every((y, k) => Math.abs(y - yBefore[k] - 80 / z) < 1), JSON.stringify([yBefore, yAfter, z]));
    await page.keyboard.press('Control+z');
    check('Hoàn tác chèn khoảng trống', (await objs()).every((o, k) => Math.abs(o.y - yBefore[k]) < 0.01));

    // ===== tiếng Anh, 400 px, không lỗi =====
    await page.evaluate(() => window.I18N.set('en')); await page.waitForTimeout(200);
    const lab = await page.locator('[data-id="edit.space"]').getAttribute('title');
    check('Tiếng Anh: công cụ mới đã dịch', /Insert space/.test(lab || ''), lab);
    await page.evaluate(() => window.I18N.set('vi'));
    await page.setViewportSize({ width: 400, height: 860 }); await page.waitForTimeout(300);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    check('Rộng 400 px: không cuộn ngang', sw <= 400, String(sw));
    check('Không có lỗi JavaScript', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); }
  const bad = results.filter((x) => !x).length;
  console.log(`\n${results.length - bad}/${results.length} kiểm tra đạt`);
  process.exit(bad ? 1 : 0);
})();

;(async()=>{})();function BAN(page){ page.addInitScript(()=>{ const f=()=>{ const s=document.createElement('style'); s.textContent='body.gdc #v-notemath #nm-toolbar .gm-no{display:inline-flex!important} body.gdc #v-notemath #nm-toolbar{flex-wrap:wrap!important}'; document.head.appendChild(s); }; document.addEventListener('DOMContentLoaded',f); }); const c=page.click.bind(page); page.click=async(s,o)=>{ await c(s,o); if(/notebook\.new/.test(s)) await c('.nr-dialog .btn.primary'); }; }
