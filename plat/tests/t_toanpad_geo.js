// Kiểm thử ToánPad – Hình học: thanh trượt số (lệnh a = 2, Slider, dùng tên trong lệnh và ô số của công cụ, kéo, chạy tự động, đổi tên, xóa theo)
// và xem lại từng bước dựng (bước trước/sau, phát, bảng các bước). Chạy trong plat sau python3 build.py:  node tests/t_toanpad_geo.js
const { chromium } = require('playwright');
const path = require('path');
const D = path.resolve('dist');
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
    await page.addInitScript(() => { try { localStorage.setItem('toanpad.ui.expand', '1'); } catch (e) {} }); // bố cục cũ (kiểm thử bố cục mới: t_toanpad_ui.js)
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::') && !m.text().includes('JXG is not defined')) errors.push(m.text()); });
    await page.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
    await page.goto('file://' + D + '/toanpad.html');
    await page.evaluate(() => { localStorage.removeItem('toanpad.geo'); localStorage.setItem('phs.lang', '"vi"'); });
    await page.reload(); await page.waitForTimeout(400);
    await page.click('.tab[data-tab=geo]'); await page.waitForTimeout(300);
    await page.click('#geoClear'); await page.waitForTimeout(100);
    const run = async (c) => { await page.fill('#geoCmd', c); await page.press('#geoCmd', 'Enter'); await page.waitForTimeout(60); return (await page.textContent('#geoMsg')).trim(); };
    const list = async () => (await page.textContent('#geoList')).replace(/\s+/g, ' ');

    // ===== thanh trượt =====
    let m = await run('a = 2');
    check('Lệnh a = 2 tạo thanh trượt', (await page.locator('#geoSliders [data-sl]').count()) === 1 && /a = 2/.test(await list()), m);
    await run('A = (0, 0)');
    m = await run('c = Circle(A, a)');
    check('Circle(A, a): bán kính lấy từ thanh trượt', /r = 2\b/.test(await list()), m + ' | ' + (await list()));
    const rng = page.locator('#geoSliders [data-slr]').first();
    await rng.evaluate((el) => { el.value = '3.5'; el.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(150);
    check('Kéo thanh trượt: đường tròn đổi bán kính theo (r = 3,5)', /r = 3,5\b/.test(await list()), await list());
    await page.fill('#geoSliders [data-slv]', '1,5'); await page.press('#geoSliders [data-slv]', 'Enter'); await page.dispatchEvent('#geoSliders [data-slv]', 'change'); await page.waitForTimeout(120);
    check('Gõ giá trị thanh trượt 1,5 (dấu phẩy)', /r = 1,5\b/.test(await list()), await list());
    m = await run('M = (a, 1)');
    check('Điểm có tọa độ theo thanh trượt M = (a, 1)', /M\(1,5 ; 1\)/.test(await list()), m + ' | ' + (await list()));
    await run('B = (3, 0)');
    m = await run('Rotate(B, 60a, A)');
    check('Rotate(B, 60a, A): góc quay là biểu thức theo a (90°)', /B′\(0 ; 3\)/.test(await list()) || /B'\(0 ; 3\)/.test(await list()), m + ' | ' + (await list()));
    m = await run('k = Slider(1, 4, 0.5)');
    check('Lệnh Slider(1, 4, 0.5) tạo thanh trượt thứ hai, giá trị trong khoảng', (await page.locator('#geoSliders [data-sl]').count()) === 2 && /k = 1\b/.test(await list()), m);
    // ô số của công cụ Đường tròn tâm – bán kính nhận tên thanh trượt
    const hasCircr = await page.evaluate(() => !!document.querySelector('#geoGroups [data-gg=cr]'));
    if (hasCircr) {
      await page.click('#geoGroups [data-gg=cr]'); await page.waitForTimeout(60);
      const t = page.locator('#geoTools [data-gt=circr]');
      if (await t.count()) {
        await t.click(); await page.fill('#geoOptIn', 'k'); await page.dispatchEvent('#geoOptIn', 'input');
        const cv = await page.locator('#geoCv').boundingBox(); await page.mouse.click(cv.x + cv.width * 0.75, cv.y + cv.height * 0.3); await page.waitForTimeout(120);
        const before = await list();
        const r2 = page.locator('#geoSliders [data-sl]').nth(1).locator('[data-slr]');
        await r2.evaluate((el) => { el.value = '3'; el.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(150);
        check('Công cụ Đường tròn (tâm, bán kính) nhận tên thanh trượt k trong ô bán kính', /r = 1\b/.test(before) && /r = 3\b/.test(await list()), before + ' || ' + (await list()));
        await page.click('#geoBar [data-gt=move]');
      } else check('Công cụ Đường tròn tâm – bán kính', false, 'không thấy circr');
    }
    // chạy tự động
    await page.locator('#geoSliders [data-sl]').first().locator('[data-slp]').click(); await page.waitForTimeout(500);
    const v1 = await page.locator('#geoSliders [data-slv]').first().inputValue(); await page.waitForTimeout(400);
    const v2 = await page.locator('#geoSliders [data-slv]').first().inputValue();
    check('Thanh trượt chạy tự động', v1 !== v2, v1 + ' → ' + v2);
    await page.locator('#geoSliders [data-sl]').first().locator('[data-slp]').click();
    // đổi tên thanh trượt a → t: biểu thức đổi theo
    await page.click('#geoList .gobj:has-text("a =") .t'); await page.waitForTimeout(80);
    await page.fill('#gpName', 't'); await page.dispatchEvent('#gpName', 'change'); await page.waitForTimeout(80);
    const r3 = page.locator('#geoSliders [data-sl]').first().locator('[data-slr]');
    await r3.evaluate((el) => { el.value = '2'; el.dispatchEvent(new Event('input', { bubbles: true })); }); await page.waitForTimeout(150);
    check('Đổi tên thanh trượt a → t, hình vẫn theo thanh trượt', /t = 2\b/.test(await list()) && /M\(2 ; 1\)/.test(await list()), await list());
    // hoàn tác
    await page.click('#geoUndo'); await page.waitForTimeout(100);
    check('Hoàn tác sau khi kéo thanh trượt', !/M\(2 ; 1\)/.test(await list()), await list());
    // xóa thanh trượt: xóa theo các hình dùng nó
    const n0 = await page.locator('#geoList .gobj').count();
    await page.locator('#geoSliders [data-sl]').first().locator('[data-sldel]').click(); await page.waitForTimeout(100);
    const L = await list();
    check('Xóa thanh trượt thì xóa cả các hình dựng từ nó', (await page.locator('#geoList .gobj').count()) < n0 - 2 && !/M\(/.test(L) && /A\(0 ; 0\)/.test(L), L);

    // ===== xem từng bước =====
    await page.click('#geoClear'); await page.waitForTimeout(80);
    for (const c of ['A = (0, 0)', 'B = (4, 0)', 'C = (1, 3)', 'Polygon(A, B, C)', 'Midpoint(A, B)', 'Circle(A, B, C)']) await run(c);
    const nSteps = await page.locator('#geoProto li').count();
    check('Bảng các bước dựng: 6 bước (mỗi lệnh một bước)', nSteps === 6, String(nSteps));
    await page.click('#geoStOn'); await page.waitForTimeout(80);
    check('Bật Xem từng bước: đang ở bước cuối 6/6', /Bước 6\/6/.test(await page.textContent('#geoStTxt')), await page.textContent('#geoStTxt'));
    await page.click('#geoStFirst'); await page.waitForTimeout(60);
    const blank = await page.evaluate(() => { const c = document.querySelector('#geoCv'); return c.toDataURL().length; });
    await page.click('#geoStNext'); await page.click('#geoStNext'); await page.click('#geoStNext'); await page.click('#geoStNext'); await page.waitForTimeout(60);
    const t4 = await page.textContent('#geoStTxt');
    check('Bước sau ×4: bước 4/6 là tam giác ABC', /Bước 4\/6/.test(t4) && /Tam giác/.test(t4), t4);
    const four = await page.evaluate(() => document.querySelector('#geoCv').toDataURL().length);
    check('Bước 0 vẽ ít hơn bước 4 (hình hiện dần)', blank < four, blank + ' / ' + four);
    await page.click('#geoStPrev'); await page.waitForTimeout(40);
    check('Bước trước: 3/6', /Bước 3\/6/.test(await page.textContent('#geoStTxt')));
    await page.click('#geoProto [data-step="5"]'); await page.waitForTimeout(40);
    check('Bấm bước trong bảng: nhảy tới bước 5 (trung điểm)', /Bước 5\/6/.test(await page.textContent('#geoStTxt')) && /trung điểm/.test(await page.textContent('#geoStTxt')));
    await page.click('#geoStFirst'); await page.click('#geoStPlay'); await page.waitForTimeout(2500);
    const tp = await page.textContent('#geoStTxt');
    check('Phát từng bước: tự chuyển bước', /Bước [2-6]\/6/.test(tp), tp);
    await page.click('#geoStPlay');
    await run('P = (5, 5)');
    check('Dựng thêm khi đang xem từng bước thì trở về xem toàn bộ', (await page.locator('#geoStCtl').isHidden()) && (await page.locator('#geoProto li').count()) === 7, (await page.locator('#geoStCtl').isHidden()) + ' ' + (await page.locator('#geoProto li').count()) + ' ' + (await page.textContent('#geoMsg')));
    // tiếng Anh
    await page.evaluate(() => window.postMessage({ toanpad: 'lang', lang: 'en' }, '*')); await page.waitForTimeout(300);
    check('Tiếng Anh: nút Xem từng bước, nhóm Thanh trượt', (await page.textContent('#geoStOn')).trim() === 'Step through' && /Sliders/.test(await page.textContent('#pane-geo')));
    await page.evaluate(() => window.postMessage({ toanpad: 'lang', lang: 'vi' }, '*')); await page.waitForTimeout(200);
    // 400 px
    await page.setViewportSize({ width: 400, height: 900 }); await page.waitForTimeout(300);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    check('Rộng 400 px không cuộn ngang', sw <= 400, String(sw));
    check('Không có lỗi JavaScript', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); }
  const ok = results.filter(Boolean).length; console.log(`${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})();
