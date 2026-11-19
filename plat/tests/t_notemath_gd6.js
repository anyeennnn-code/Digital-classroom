// Kiểm thử NoteMath giai đoạn 6 (liên kết thay cho làm lại): Thí nghiệm ảo → NoteMath, ToánPad → NoteMath, mở lại ở nơi tạo,
// đồ thị trong sổ cũ mở bằng ToánPad. Chạy trong plat sau python3 build.py:  node tests/t_notemath_gd6.js
const { chromium } = require('playwright');
const path = require('path');
const D = path.resolve('dist');
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::')) errors.push(m.text()); });
    await page.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
    await page.goto('file://' + D + '/index.html#notemath');
    await page.waitForFunction(() => window.NoteMath?.registry);
    const ev = (fn, arg) => page.evaluate(fn, arg);
    const hash = () => ev(() => location.hash);
    const objs = () => ev(() => window.NoteMath.store.currentPage().objects.map((o) => ({ id: o.id, type: o.type, x: o.x, y: o.y, w: o.w, h: o.h, data: { ...o.data, points: undefined } })));
    const selectObj = async (id) => { await ev((i) => { window.NoteMath.tools.activate('edit.select'); const st = window.NoteMath.registry._context('edit').state; st.sel = new Set([i]); window.NoteMath.bus.emit('tool:options-refresh', {}); }, id); await page.waitForTimeout(100); };

    // ===== Thí nghiệm ảo → NoteMath =====
    await ev(() => { location.hash = 'thi-nghiem'; }); await page.waitForTimeout(500);
    await page.click('#bdSubj [data-k=ly]'); await page.waitForTimeout(300);
    const title = (await page.locator('#bdTitle').innerText()).trim();
    check('Thí nghiệm ảo: có nút "Chụp vào NoteMath"', await page.locator('#bdNM').isVisible());
    await page.click('#bdNM'); await page.waitForTimeout(800);
    let all = await objs(), img = all.find((o) => o.type === 'image');
    check('Chụp bàn thí nghiệm: hình vào trang NoteMath, kèm nguồn (môn, tên bài)', (await hash()) === '#notemath' && img?.data.source?.app === 'lab' && img.data.source.subj === 'ly' && img.data.source.title === title, JSON.stringify(img?.data.source));
    const cap = all.find((o) => o.type === 'text');
    check('Kèm số liệu đo dưới hình', !!cap && cap.data.text.startsWith(title) && cap.data.text.split('\n').length >= 2, cap && cap.data.text.slice(0, 80));
    await selectObj(img.id);
    check('Thanh chọn: nút "Mở lại ở Thí nghiệm ảo"', (await page.locator('#nm-tool-options [data-opensource]').innerText()).includes('Thí nghiệm ảo'));
    await page.click('#nm-tool-options [data-opensource]'); await page.waitForTimeout(800);
    check('Mở lại: về đúng bài trên bàn thí nghiệm', (await hash()) === '#thi-nghiem' && (await page.locator('#bdTitle').innerText()).trim() === title);
    // con lắc đơn: từ phiên bản 79 ở phân hệ Mô phỏng
    await ev(() => { location.hash = 'mo-phong'; }); await page.waitForTimeout(600);
    await page.click('#mpSubj [data-k=ly]'); await page.waitForTimeout(300);
    await page.click('#v-mo-phong #bdLib [data-id="ly.song.con-lac-don"]'); await page.waitForTimeout(600);
    await page.click('#bdNM2'); await page.waitForTimeout(800);
    img = (await objs()).filter((o) => o.type === 'image').pop();
    check('Chụp mô phỏng hoàn chỉnh (con lắc đơn) ở Mô phỏng: nguồn là Mô phỏng', img.data.source?.sim === true && img.data.source.title === 'Con lắc đơn' && img.data.source.app === 'mophong', JSON.stringify(img.data.source));
    await selectObj(img.id);
    check('Thanh chọn: nút "Mở lại ở Mô phỏng"', (await page.locator('#nm-tool-options [data-opensource]').innerText()).includes('Mô phỏng'));

    // ===== ToánPad → NoteMath =====
    await ev(() => window.TOANPAD.send({ toanpad: 'graph', expr: 'x^2-1' }));
    await page.waitForTimeout(2500);
    const fr = page.frame({ url: /toanpad\.html/ });
    check('ToánPad trong Phòng Học Số: có nút "Gửi sang NoteMath"', !!fr && (await fr.locator('#tpSendNM').count()) === 1);
    await fr.click('#tpSendNM'); await fr.click('.tp-bgask [data-bg="1"]'); await page.waitForTimeout(1000);
    img = (await objs()).filter((o) => o.type === 'image').pop();
    check('Gửi đồ thị sang NoteMath: hình kèm nguồn (thẻ, hàm số)', (await hash()) === '#notemath' && img.data.source?.app === 'toanpad' && img.data.source.tab === 'graph' && (img.data.source.exprs || []).includes('x^2-1'), JSON.stringify(img.data.source));
    await selectObj(img.id);
    await page.click('#nm-tool-options [data-opensource]'); await page.waitForTimeout(1500);
    const rows = await fr.locator('#flist input[type=text]').evaluateAll((x) => x.map((i) => i.value));
    check('Mở lại ở ToánPad: về thẻ Đồ thị có lại hàm số', (await hash()) === '#toan' && rows.includes('x^2-1'), JSON.stringify(rows));

    // ===== đồ thị trong sổ cũ =====
    await ev(() => { location.hash = 'notemath'; });
    await page.waitForTimeout(300);
    await ev(() => { const { createEmptyDoc } = window.NM.req('core/store'); const d = createEmptyDoc('Sổ cũ'); d.pages[0].objects.push({ id: 'g1', type: 'graph', x: 100, y: 100, w: 300, h: 300, w0: 300, h0: 300, style: { color: '#d62828', width: 2 }, data: { expr: 'x^3 - 3x; 2x', xmin: -3, xmax: 3, ymin: -3, ymax: 3, grid: true } }); window.NoteMath.registry._context('notebook').commands.execute('notebook.openDoc', d); });
    await page.waitForTimeout(300);
    const g = (await objs()).find((o) => o.type === 'graph');
    check('Đồ thị trong sổ cũ: tự gắn nguồn ToánPad', g?.data.source?.app === 'toanpad' && g.data.source.exprs.join('|') === 'x^3 - 3x|2x', JSON.stringify(g?.data.source));
    await selectObj('g1');
    check('Đồ thị cũ: thanh chọn có "Mở lại ở ToánPad"', (await page.locator('#nm-tool-options [data-opensource]').innerText()).includes('ToánPad'));

    // ===== hình, chữ gửi sang không chồng lên nhau; chọn sẵn để kéo được ngay =====
    await ev(() => { const { createEmptyDoc } = window.NM.req('core/store'); window.NoteMath.registry._context('notebook').commands.execute('notebook.openDoc', createEmptyDoc('Sổ đặt hình')); window.NoteMath.tools.activate('pen.pen'); });
    await page.waitForTimeout(300);
    const red = await ev(() => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#c33'; g.fillRect(0, 0, 300, 200); return c.toDataURL(); });
    for (let i = 0; i < 3; i++) { await ev((s) => window.NOTEMATH.insertImage(s, { w: 300, h: 200, caption: 'Số liệu\nU = 3 V', source: { app: 'lab', subj: 'ly', title: 'X' } }), red); await page.waitForTimeout(250); }
    await ev(() => window.NOTEMATH.insertText('1 + 1 = 2')); await page.waitForTimeout(200);
    await ev(() => window.NOTEMATH.insertText('2 + 2 = 4')); await page.waitForTimeout(200);
    const boxes = await objs();
    const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const nOv = boxes.reduce((n, a, i) => n + boxes.slice(i + 1).filter((b) => overlap(a, b)).length, 0);
    check('Gửi nhiều lần: hình, chú thích, chữ không chồng lên nhau', boxes.length === 8 && nOv === 0, JSON.stringify(boxes.map((o) => [o.type, Math.round(o.x), Math.round(o.y)])));
    check('Vừa chèn: chuyển sang công cụ Chọn, chọn sẵn chữ vừa chèn', await ev(() => window.NoteMath.registry._context('edit').state.sel.size === 1 && !!document.querySelector('#nm-tool-options')?.innerText.includes('Đã chọn')));
    await ev((s) => window.NOTEMATH.insertImage(s, { w: 300, h: 200, caption: 'kèm', source: { app: 'lab' } }), red); await page.waitForTimeout(250);
    const [i0, c0] = (await objs()).slice(-2);
    const sp = await ev((id) => { const o = window.NoteMath.store.currentPage().objects.find((x) => x.id === id), c = window.NoteMath.canvas, a = c.screenToPage(0, 0), b = c.screenToPage(100, 100), z = 100 / (b.x - a.x); return { x: (o.x + o.w / 2 - a.x) * z, y: (o.y + o.h / 2 - a.y) * z }; }, i0.id);
    await page.mouse.move(sp.x, sp.y); await page.mouse.down(); await page.mouse.move(sp.x + 60, sp.y + 40, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(200);
    const moved = await objs(), i1 = moved.find((o) => o.id === i0.id), c1 = moved.find((o) => o.id === c0.id);
    check('Kéo được ngay hình vừa chèn, chú thích đi theo', i1.x - i0.x > 20 && Math.abs((c1.x - c0.x) - (i1.x - i0.x)) < 0.5 && Math.abs((c1.y - c0.y) - (i1.y - i0.y)) < 0.5, JSON.stringify([i0, i1].map((o) => [o.x, o.y])));
    for (let i = 0; i < 16; i++) { await ev((s) => window.NOTEMATH.insertImage(s, { w: 300, h: 200, source: { app: 'toanpad', tab: 'graph' } }), red); await page.waitForTimeout(150); }
    const pagesN = await ev(() => window.NoteMath.store.getDoc().pages.length);
    const allPages = await ev(() => window.NoteMath.store.getDoc().pages.map((p) => p.objects.map((o) => ({ id: o.id, x: o.x, y: o.y, w: o.w, h: o.h }))));
    const ovAll = allPages.map((L) => L.filter((o) => o.id !== i0.id && o.id !== c0.id)).reduce((n, L) => n + L.reduce((m, a, i) => m + L.slice(i + 1).filter((b) => overlap(a, b)).length, 0), 0);
    check('Trang kín: hình tiếp theo sang trang mới, vẫn không chồng nhau', pagesN >= 2 && ovAll === 0, JSON.stringify([pagesN, ovAll]));

    // ===== NoteMath không còn nút gửi trang cho AI (bỏ tính năng AI ngày 18/11/2026) =====
    check('Không còn nút Gửi trang cho AI', (await page.locator('[data-id="core.ai"]').count()) === 0);
    check('Không có lỗi JavaScript', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); }
  const bad = results.filter((x) => !x).length;
  console.log(`\n${results.length - bad}/${results.length} kiểm tra đạt`);
  process.exit(bad ? 1 : 0);
})();
