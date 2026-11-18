// Kiểm thử ToánPad – Hình không gian, mặt cong (kế hoạch 4 bước từ 18/11/2026).
// Bước 2: khối tròn xoay (TronXoay / ô nhập nhanh): thể tích quanh Ox, Oy, y = k, miền giữa hai đồ thị, góc quay < 360° có mặt cắt, lỗi, tải lại trang, tiếng Anh.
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
    // ===== bước 2: khối tròn xoay =====
    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(80);
    const V = async (c) => (await run(c)) || '';
    let t = await V('TronXoay(sqrt(x), 0, 4)');
    check('TronXoay(sqrt(x), 0, 4): quanh Ox, V = π∫₀⁴ (√x)² dx = 8π', t.includes('quay quanh trục Ox') && t.includes('= 8π'), t);
    check('Khối tròn xoay vẽ thành mặt tô bóng (≥ 1000 ô), có đồ thị y = f(x)', (await cnt('polygon.umesh')) >= 1000 && (await cnt('polyline.ucurve')) >= 1);
    t = await V('TronXoay(x^2, 0, 2, Oy)'); check('Quanh Oy (vỏ trụ): y = x², 0 ≤ x ≤ 2 → V = 8π', t.includes('trục Oy') && t.includes('= 8π'), t);
    t = await V('TronXoay(sqrt(x), x/2, 0, 4)'); check('Miền giữa hai đồ thị √x và x/2 → V = 8π/3, vẽ cả đồ thị thứ hai', t.includes('8π/3') && (await cnt('polyline.ucurve.g2')) >= 1, t);
    t = await V('TronXoay(sqrt(x), x/2, 0, 4, 300°)'); check('Góc quay 300°: V = 5/6 · … = 20π/9', t.includes('một góc 300°') && t.includes('20π/9'), t);
    const cut = await page.evaluate(() => [...document.querySelectorAll('#solidSvg polygon.umesh')].filter((p) => { const m = (p.style.fill || '').match(/\d+/g); return m && +m[0] > 200 && +m[1] > 120 && +m[1] < 200 && +m[2] < 140; }).length);
    check('Góc quay < 360°: có hai mặt cắt tô màu cam', cut >= 100, String(cut));
    t = await V('TronXoay(1, 0, 2, y = -1)'); check('Quanh đường thẳng y = −1: hình trụ bán kính 2, dài 2 → V = 8π, vẽ trục quay', t.includes('đường thẳng y = −1') && t.includes('= 8π') && (await cnt('polyline.urvax')) >= 1, t);
    t = await V('TronXoay(3 + sqrt(1 - x^2), -1, 1, goc = 270)'); check('Miền không sát trục (y = 3 + √(1 − x²)), góc 270°', t.includes('một góc 270°') && /≈ 67,7/.test(t), t);
    t = await V('TronXoay(sqrt(x), -1, 4)'); check('Hàm không xác định trên đoạn: báo lỗi', t.includes('không xác định'), t);
    t = await V('TronXoay(sqrt(x))'); check('Thiếu cận: báo cú pháp', t.includes('Cú pháp'), t);
    t = await V('H = Revolve(x, 0, 3)'); check('Tên tiếng Anh Revolve, đặt tên H: hình nón V = 9π', t.includes('Khối tròn xoay H') && t.includes('= 9π'), t);
    await page.fill('#rvF', 'x^2'); await page.fill('#rvG', ''); await page.fill('#rvA', '0'); await page.fill('#rvB', '1'); await page.selectOption('#rvAx', 'x');
    check('Ô nhập nhanh: chọn đường thẳng x = k thì hiện ô k', await page.isVisible('#rvK'));
    await page.fill('#rvK', '-1'); await page.fill('#rvAng', '180'); await page.click('#rvGo'); await page.waitForTimeout(100);
    t = await page.textContent('#rvMsg'); check('Ô nhập nhanh: x² trên [0; 1] quay quanh x = −1 một góc 180° → V = 7π/12', t.includes('đường thẳng x = −1') && t.includes('7π/12'), t);
    const nRV = await page.evaluate(() => JSON.parse(localStorage.getItem('toanpad.solid') || '{}').uf.filter((f) => f.type === 'RV3').length).catch(() => -1);
    await page.click('#solidUndo'); await page.waitForTimeout(80);
    check('Hoàn tác bỏ khối vừa dựng', (await page.locator('#solidList').innerText()).split('Khối tròn xoay').length - 1 === 7, String((await page.locator('#solidList').innerText()).split('Khối tròn xoay').length - 1));
    await page.click('#solidGroups [data-sg=fc]'); await page.waitForTimeout(60);
    const paintOk = await page.evaluate(() => { const b = document.querySelector('#solidTools [data-st=paint]'); if (!b) return 'no tool'; b.click(); const box = document.querySelector('#solidPaint'); const k = [...box.querySelectorAll('[data-pfl]')].find((x) => /^Khối H/.test(x.textContent)); if (!k) return 'no key'; const before = document.querySelector('#solidSvg polygon.umesh').style.fill; document.querySelector('#solidPaint [data-pc="3"]').click(); [...document.querySelectorAll('#solidPaint [data-pfl]')].find((x) => /^Khối H/.test(x.textContent)).click(); return 'ok'; });
    check('Công cụ Tô mặt: chọn được “Khối H” trong danh sách mặt để đổi màu', paintOk === 'ok', paintOk);
    await page.click('#solidBar [data-st=sel]').catch(() => {});
    await page.waitForTimeout(500); await page.reload(); await page.waitForTimeout(600);
    check('Tải lại trang: khối tròn xoay còn nguyên và vẽ được', (await cnt('polygon.umesh')) >= 1000 && (await page.locator('#solidList').innerText()).includes('Khối tròn xoay'), String(nRV));
    await page.click('#tpLang'); await page.waitForTimeout(200);
    check('Tiếng Anh: ô nhập nhanh Solid of revolution', (await page.textContent('#rvBox')).includes('Solid of revolution') && (await page.textContent('#rvGo')).includes('Build solid'));
    await page.click('#tpLang'); await page.waitForTimeout(100);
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
