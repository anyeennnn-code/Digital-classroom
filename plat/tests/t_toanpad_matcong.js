// Kiểm thử ToánPad – Hình không gian, mặt cong (kế hoạch 4 bước từ 18/11/2026).
// Bước 1: lưới tô bóng (sắp xa trước gần sau), nét khuất bằng bộ đệm độ sâu: đoạn, trục đi sau mặt cong thành nét đứt,
// tắt Nét đứt / Tô mặt, giao diện tối, tốc độ vẽ. Chạy trong plat sau python3 build.py:  node tests/t_toanpad_matcong.js
const { chromium } = require('playwright');
const path = require('path');
const D = path.resolve('dist');
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::') && !m.text().includes('JXG is not defined')) errors.push(m.text()); });
    await page.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
    await page.goto('file://' + D + '/toanpad.html#hinh-khong-gian');
    await page.evaluate(() => { localStorage.removeItem('toanpad.solid'); localStorage.setItem('phs.lang', '"vi"'); });
    await page.reload(); await page.waitForTimeout(500);
    const run = async (c) => { await page.fill('#solidCmd', c); await page.press('#solidCmd', 'Enter'); await page.waitForTimeout(60); return page.textContent('#solidMsg'); };
    const cnt = (sel) => page.locator('#solidSvg ' + sel).count();
    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(80);
    // ===== bước 1: tô bóng, nét khuất =====
    await run('z = 0.25(x^2 + y^2)');
    const polys = await cnt('polygon.umesh');
    check('Mặt cong z = f(x, y) vẽ thành lưới ô tô màu (≥ 600 ô)', polys >= 600, String(polys));
    const shade = await page.evaluate(() => { const L = [...document.querySelectorAll('#solidSvg polygon.umesh')]; return { fills: new Set(L.map((p) => p.style.fill)).size, ops: new Set(L.map((p) => p.style.fillOpacity)).size }; });
    check('Đổ bóng: ô có nhiều sắc độ, phần bị che nhạt hơn', shade.fills > 20 && shade.ops > 1, JSON.stringify(shade));
    check('Biên, đường viền ngoài của mặt vẽ nét đậm', (await cnt('.umsh')) > 5);
    for (const c of ['A = (1; 1; 5)', 'B = (1; 1; -1)', 'DoanThang(A, B)']) await run(c);
    check('Đoạn AB xuyên qua mặt: phần bị mặt che vẽ nét đứt', (await cnt('line.us.h')) >= 1 && (await cnt('line.us:not(.h)')) >= 1);
    check('Trục Oz đi sau mặt cong: có phần nét đứt', (await cnt('polyline.axl.h')) >= 1);
    await page.uncheck('#solidHidden'); await page.waitForTimeout(80);
    check('Tắt “Nét đứt cho phần khuất”: không còn nét đứt', (await cnt('.h')) === 0, String(await cnt('.h')));
    await page.check('#solidHidden'); await page.uncheck('#solidFill'); await page.waitForTimeout(80);
    const op0 = await page.evaluate(() => [...document.querySelectorAll('#solidSvg polygon.umesh')].every((p) => +p.style.fillOpacity === 0));
    check('Tắt “Tô mặt”: lưới không tô màu', op0);
    await page.check('#solidFill'); await page.waitForTimeout(60);
    const ms = await page.evaluate(() => { const s = document.querySelector('#solidSvg'), t = performance.now(); for (let i = 0; i < 20; i++) s.dispatchEvent(new WheelEvent('wheel', { deltaY: i % 2 ? 1 : -1, bubbles: true, cancelable: true })); return (performance.now() - t) / 20; });
    check('Vẽ lại nhanh (dưới 40 ms một lần)', ms < 40, ms.toFixed(1) + ' ms');
    await run('z = sin(x) + cos(y)');
    check('Hai mặt cong cùng lúc: mỗi mặt một màu', await page.evaluate(() => new Set([...document.querySelectorAll('#solidSvg polygon.umesh')].map((p) => p.style.stroke)).size >= 2));
    await page.evaluate(() => { localStorage.setItem('phs.theme', '"dark"'); }); await page.reload(); await page.waitForTimeout(500);
    check('Giao diện tối: mặt cong vẫn vẽ, lưu lại sau khi tải lại trang', (await cnt('polygon.umesh')) >= 600);
    await page.setViewportSize({ width: 400, height: 860 }); await page.waitForTimeout(200);
    check('400 px: không cuộn ngang', await page.evaluate(() => document.documentElement.scrollWidth <= 400));
    check('Không có lỗi JavaScript', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); }
  const bad = results.filter((x) => !x).length;
  console.log(`\n${results.length - bad}/${results.length} kiểm tra đạt`);
  process.exit(bad ? 1 : 0);
})();
