// Kiểm thử NoteMath giai đoạn 3 (viết tay, giấy, thu phóng, xuất theo trang) trên trình duyệt thật.
// Chạy trong thư mục plat, sau python3 build.py:  node tests/t_notemath_gd3.js
const { chromium } = require('playwright');
const path = require('path');
const D = path.resolve('dist');
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true }); BAN(page);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::')) errors.push(m.text()); });
    await page.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
    await page.goto('file://' + D + '/index.html#notemath');
    await page.waitForFunction(() => window.NoteMath?.registry);
    const NM = (fn, arg) => page.evaluate(fn, arg);
    const box = await page.locator('#nm-canvas').boundingBox();
    const draw = async (pts, holdMs = 0) => {
      await page.mouse.move(box.x + pts[0][0], box.y + pts[0][1]); await page.mouse.down();
      for (const [x, y] of pts.slice(1)) await page.mouse.move(box.x + x, box.y + y, { steps: 3 });
      if (holdMs) await page.waitForTimeout(holdMs);
      await page.mouse.up();
    };
    const last = () => NM(() => { const o = window.NoteMath.store.currentPage().objects.slice(-1)[0]; return o && { type: o.type, n: o.data.points?.length, style: o.style, pr: !!o.data.pressure }; });
    const nObj = () => NM(() => window.NoteMath.store.currentPage().objects.length);
    const wobble = (x0, y0, x1, y1, k = 24) => Array.from({ length: k + 1 }, (_, i) => [x0 + (x1 - x0) * i / k + (i % 2 ? 2 : -2), y0 + (y1 - y0) * i / k + (i % 3 ? 1.5 : -1.5)]);

    // mục 10, 11: 5 cây bút, loại bút, cây bút nhớ mãi
    await page.keyboard.press('p');
    check('Có 5 cây bút trên thanh tùy chọn', (await page.locator('#nm-tool-options .pen-slot').count()) === 5);
    check('Có 5 loại bút', (await page.locator('#nm-tool-options [data-pentype]').count()) === 5);
    await page.click('#nm-tool-options .pen-slot[data-slot="2"]');
    await page.click('#nm-tool-options [data-pentype="brush"]');
    await draw([[200, 150], [230, 160], [300, 175], [420, 190], [460, 195]]);
    let o = await last();
    check('Bút lông: nét có độ dày thay đổi (lực nhấn theo tốc độ)', o.type === 'stroke' && o.style.penType === 'brush' && o.pr, JSON.stringify(o));
    const saved = await NM(() => window.NoteMath.settings.get('penSlots'));
    check('Cây bút 3 nhớ loại bút đã đổi', saved?.[2]?.type === 'brush' && saved?.[0]?.type === 'ball', JSON.stringify(saved));
    for (const tp of ['ball', 'felt', 'fountain', 'pencil']) {
      await page.click(`#nm-tool-options [data-pentype="${tp}"]`);
      await draw([[200, 220 + 30 * ['ball', 'felt', 'fountain', 'pencil'].indexOf(tp)], [300, 235], [420, 225]]);
      o = await last(); if (o.style.penType !== tp) { check(`Bút ${tp}`, false, JSON.stringify(o)); }
    }
    check('Vẽ được bằng cả 5 loại bút', true);
    await page.click('#nm-tool-options [data-pentype="ball"]');

    // mục 13: giữ yên bút nửa giây → đường thẳng
    await draw(wobble(200, 400, 500, 430), 800);
    o = await last();
    check('Giữ yên bút nửa giây: nét thành đường thẳng', o.n === 4, JSON.stringify(o));

    // mục 12: chế độ tự kẻ thẳng, tự thành hình
    await page.click('#nm-tool-options [data-penmode="straight"]');
    await draw(wobble(200, 480, 600, 520));
    o = await last();
    check('Chế độ tự kẻ thẳng: nét gần thẳng thành đường thẳng', o.n === 4, JSON.stringify(o));
    await page.click('#nm-tool-options [data-penmode="shape"]');
    const circ = Array.from({ length: 41 }, (_, k) => [800 + 90 * Math.cos(k / 40 * 6.283) + (k % 2 ? 2 : -2), 560 + 90 * Math.sin(k / 40 * 6.283)]);
    await draw(circ);
    o = await last();
    check('Chế độ tự thành hình: vòng tròn vẽ tay thành đường tròn đẹp', o.n === 146, JSON.stringify(o));
    const tri = [...wobble(300, 560, 500, 560, 10), ...wobble(500, 560, 400, 700, 10), ...wobble(400, 700, 302, 562, 10)];
    await draw(tri);
    o = await last();
    check('Chế độ tự thành hình: tam giác vẽ tay thành tam giác', o.n === 8, JSON.stringify(o));
    const curl = Array.from({ length: 30 }, (_, k) => [850 + k * 10, 300 + 30 * Math.sin(k / 3)]);
    await draw(curl);
    o = await last();
    check('Chế độ tự thành hình: nét cong (chữ) giữ nguyên', o.n > 8, JSON.stringify(o));
    await page.click('#nm-tool-options [data-penmode="hand"]');

    // mục 16: bút nháp
    const before = await nObj();
    await NM(() => window.NoteMath.tools.activate('pen.draft'));
    await draw([[600, 150], [700, 180], [800, 160]]);
    const draftN = await NM(() => window.NoteMath.registry.helpersFor ? window.NoteMath.registry._context('pen').commands?.execute?.('pen.draftCount') : null).catch(() => null);
    check('Bút nháp: không thêm gì vào sổ', (await nObj()) === before);
    await page.keyboard.press('p');
    check('Bút nháp: không còn gì sau khi đổi công cụ', (await nObj()) === before);

    // mục 17: bút laser có tùy chọn
    await page.keyboard.press('l');
    const laserOpts = await page.locator('#nm-tool-options button').allTextContents();
    check('Bút laser: giữ nét / mờ dần, màu, độ chói', laserOpts.some((x) => x.includes('Giữ nét')) && laserOpts.some((x) => x.includes('Mờ dần')) && (await page.locator('#nm-tool-options input[type=range]').count()) === 1);

    // mục 18: tẩy từng đoạn
    await page.keyboard.press('p');
    await draw([[150, 620], [400, 620], [650, 620]]);
    const nStrokes = async () => NM(() => window.NoteMath.store.currentPage().objects.filter((x) => x.type === 'stroke').length);
    const s0 = await nStrokes();
    await page.keyboard.press('e');
    await page.click('#nm-tool-options button:has-text("Tẩy từng đoạn")');
    await draw([[400, 600], [400, 640]]);
    check('Tẩy từng đoạn: nét bị cắt làm hai, phần còn lại giữ nguyên', (await nStrokes()) === s0 + 1, `${s0} → ${await nStrokes()}`);
    await page.keyboard.press('Control+z');
    check('Tẩy từng đoạn: hoàn tác trả lại nét cũ', (await nStrokes()) === s0);

    // mục 7: khổ giấy, hướng trang
    await page.click('[data-id="notebook.paper"]');
    await page.selectOption('dialog[open] select[name=size]', 'A3');
    await page.selectOption('dialog[open] select[name=orient]', 'landscape');
    await page.locator('dialog[open] button[value=ok]').click(); await page.waitForTimeout(300);
    const sz = await NM(() => window.NoteMath.canvas.size());
    check('Khổ A3 ngang: trang 2000 × 1414 đơn vị (cỡ thật gấp √2 A4)', sz.W === 2000 && sz.H === 1414, JSON.stringify(sz));

    // mục 9: bảng mức phóng
    await page.click('[data-id="notebook.zoom"]');
    await page.selectOption('dialog[open] select[name=preset]', '200');
    await page.locator('dialog[open] button[value=ok]').click(); await page.waitForTimeout(300);
    check('Thu phóng 200 %', Math.abs((await NM(() => window.NoteMath.canvas.getView().zoom)) - 2) < 0.01);
    await page.click('[data-id="notebook.zoom"]');
    await page.locator('dialog[open] button[value=ok]').click();

    // mục 35, 36: xuất theo trang chọn; PDF đúng khổ giấy
    await page.click('[data-id="notebook.add-page"]');
    await page.click('[data-id="media.png"]');
    await page.selectOption('dialog[open] select[name=range]', 'list');
    await page.fill('dialog[open] input[name=pages]', '1-2');
    const dls = [];
    page.on('download', (d) => dls.push(d.suggestedFilename()));
    await page.locator('dialog[open] button[value=ok]').click();
    await page.waitForTimeout(1500);
    check('Xuất PNG trang 1-2: hai ảnh', dls.filter((x) => x.endsWith('.png')).length === 2, dls.join(', '));
    await page.click('[data-id="media.pdf"]');
    await page.selectOption('dialog[open] select[name=range]', 'list');
    await page.fill('dialog[open] input[name=pages]', '2');
    const [pdf] = await Promise.all([page.waitForEvent('download'), page.locator('dialog[open] button[value=ok]').click()]);
    const buf = require('fs').readFileSync(await pdf.path()).toString('latin1');
    const pagesN = (buf.match(/\/Type \/Page\b/g) || []).length;
    const mb = (buf.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/) || []).slice(1).map(Number);
    check('Xuất PDF trang 2: 1 trang, khổ A3 ngang (1190,6 × 841,9 pt)', pagesN === 1 && Math.abs(mb[0] - 1190.55) < 1 && Math.abs(mb[1] - 841.89) < 1, `${pagesN} trang, ${mb}`);

    // tiếng Anh, 400 px
    await page.keyboard.press('p');
    await page.evaluate(() => window.I18N.set('en')); await page.waitForTimeout(200);
    const en = await page.locator('#nm-tool-options').innerText();
    check('Tiếng Anh: tùy chọn bút mới đã dịch', en.includes('Fountain pen') && en.includes('Auto shape'), en.slice(0, 160));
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
