// Kiểm thử NoteMath giai đoạn 5 (nội dung bài giảng): công thức (MathJax), bảng, đường kẻ nâng cao, mũi tên dính khung,
// khung chú thích, tô vùng kín, thước – compa. Chạy trong thư mục plat, sau python3 build.py:  node tests/t_notemath_gd5.js
// MathJax: trang tải từ cdnjs. Máy kiểm thử không có mạng thì đặt MATHJAX_FILE=<đường dẫn tex-svg-full.js> (gói npm mathjax@3.2.2);
// không có tệp thì phần công thức chỉ kiểm tra chế độ không mạng (hiện dạng chữ).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const D = path.resolve('dist');
const MJ = process.env.MATHJAX_FILE && fs.existsSync(process.env.MATHJAX_FILE) ? process.env.MATHJAX_FILE : null;
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::')) errors.push(m.text()); });
    await page.route('**/*', (r) => {
      const u = r.request().url();
      if (u.startsWith('file')) return r.continue();
      if (MJ && u.includes('cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/es5/tex-svg-full.js')) return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(MJ) });
      return r.abort();
    });
    await page.goto('file://' + D + '/index.html#notemath');
    await page.waitForFunction(() => window.NoteMath?.registry);
    const ev = (fn, arg) => page.evaluate(fn, arg);
    const box = await page.locator('#nm-canvas').boundingBox();
    const toScreen = (p) => ev((q) => { const v = window.NoteMath.canvas.getView(); return { x: v.panX + q.x * v.zoom, y: v.panY + q.y * v.zoom }; }, p);
    const draw = async (pts) => {
      await page.mouse.move(box.x + pts[0][0], box.y + pts[0][1]); await page.mouse.down();
      for (const [x, y] of pts.slice(1)) await page.mouse.move(box.x + x, box.y + y, { steps: 4 });
      await page.mouse.up();
    };
    const ok = async () => { await page.locator('dialog[open] button[value=ok]').click(); await page.waitForTimeout(250); };
    const objs = () => ev(() => window.NoteMath.store.currentPage().objects.map((o) => ({ id: o.id, type: o.type, x: o.x, y: o.y, w: o.w, h: o.h, data: o.data })));
    const cmd = (name, ...a) => ev(([n, a]) => window.NoteMath.registry._context('notebook').commands.execute(n, ...a), [name, a]);

    // ===== mục 25: công thức =====
    await page.keyboard.press('f');
    await page.mouse.click(box.x + 200, box.y + 120);
    await page.waitForSelector('.fx-grid .fx-sym');
    check('Công thức: bảng ký hiệu 10 nhóm và nhóm Tất cả', (await page.locator('.fx-groups [data-group]').count()) === 11 && (await page.locator('.fx-groups [data-group=all]').count()) === 1);
    await page.click('.fx-groups [data-group=all]'); await page.waitForTimeout(80);
    check('Công thức: nhóm Tất cả hiện mọi nhóm có tiêu đề', (await page.locator('.fx-lib .fx-sec').count()) === 10 && (await page.locator('.fx-lib .fx-sym').count()) > 100);
    await page.fill('.fx-top input[type=search]', 'can'); await page.waitForTimeout(80);
    check('Công thức: kết quả tìm chia theo nhóm, mỗi ký hiệu có tên', (await page.locator('.fx-lib .fx-sec').count()) >= 1 && (await page.locator('.fx-lib .fx-sym .fx-name').first().textContent()).length > 0);
    await page.fill('.fx-top input[type=search]', ''); await page.click('.fx-groups [data-group=common]');
    await page.fill('.panel input[type=search]', 'phan so');
    check('Tìm ký hiệu không dấu: "phan so" ra phân số', (await page.locator('.fx-grid .fx-sym[data-tex^="\\\\frac"]').count()) >= 1);
    await page.click('.fx-grid .fx-sym[data-tex^="\\\\frac"]');
    check('Bấm ký hiệu: mẫu chèn vào ô soạn', (await page.inputValue('.fx-tex')).startsWith('\\frac{}{}'));
    await page.fill('.fx-tex', 'x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}');
    await page.waitForTimeout(MJ ? 3000 : 600);
    const prev = await page.locator('.fx-preview').innerHTML();
    if (MJ) check('Xem trước công thức bằng MathJax (SVG)', prev.includes('<svg'), prev.slice(0, 120));
    else check('Không có mạng: báo chưa tải được bộ hiển thị', /tải/.test(prev), prev);
    await page.click('.panel button.btn.primary');
    await page.waitForTimeout(MJ ? 800 : 300);
    let f = (await objs()).find((o) => o.type === 'formula');
    check('Chèn công thức vào trang', !!f && f.data.tex.includes('\\frac'), JSON.stringify(f || null).slice(0, 160));
    if (MJ) check('Công thức lưu kèm SVG (xuất PNG/PDF không cần mạng)', !!f?.data.svg && f.data.svg.includes('<svg') && f.w > 50);
    const fs1 = await toScreen({ x: f.x + f.w / 2, y: f.y + f.h / 2 });
    await page.mouse.click(box.x + fs1.x, box.y + fs1.y);
    await page.waitForTimeout(300);
    check('Bấm công thức có sẵn: mở lại để sửa', (await page.inputValue('.fx-tex')).includes('\\Delta') && (await page.locator('.panel button.btn.primary').innerText()).includes('Cập nhật'));
    await page.fill('.fx-tex', 'S = \\pi r^{2}');
    await page.click('.panel button.btn.primary');
    await page.waitForTimeout(MJ ? 800 : 300);
    f = (await objs()).find((o) => o.type === 'formula');
    check('Sửa công thức', f.data.tex === 'S = \\pi r^{2}' && (await objs()).filter((o) => o.type === 'formula').length === 1);
    if (MJ) {
      const id = await ev(() => window.NoteMath.registry._context('formula').commands.execute('formula.insertTex', '\\ce{CH4 + 2O2 ->[t^\\circ] CO2 + 2H2O}', { x: 120, y: 320 }));
      const ch = (await objs()).find((o) => o.id === id);
      check('Phương trình hóa học (mhchem)', !!ch?.data.svg && ch.w > 150, JSON.stringify(ch && { w: ch.w }));
    }
    await page.keyboard.press('Escape');

    // ===== mục 19: bảng =====
    // từ phiên bản 129 hộp bảng là lưới ô (L18: ô có |x| không bị tách), thay ô chữ ngăn bằng |
    const dien = async (R) => { for (const [j, r] of R.entries()) for (const [i, v] of r.entries()) await page.fill(`dialog[open] [data-cell="${j}:${i}"]`, v); };
    await ev(() => window.NoteMath.tools.activate('shapes.table'));
    await page.mouse.click(box.x + 600, box.y + 120);
    await page.fill('dialog[open] input[name=rows]', '2'); await page.fill('dialog[open] input[name=cols]', '3');
    await dien([['x', '1', '2'], ['y', '3', '5']]);
    await ok();
    let tb = (await objs()).find((o) => o.type === 'table');
    check('Bảng: 2 hàng × 3 cột, có nội dung', tb && tb.data.cells.length === 2 && tb.data.cells[0].length === 3 && tb.data.cells[1][2] === '5', JSON.stringify(tb?.data));
    const tsc = await toScreen({ x: tb.x + 10, y: tb.y + 10 });
    await page.mouse.click(box.x + tsc.x, box.y + tsc.y);
    await page.fill('dialog[open] input[name=cols]', '4'); await dien([['x', '1', '2', '3'], ['y', '3', '5', '7']]);
    await ok();
    tb = (await objs()).find((o) => o.type === 'table');
    check('Sửa bảng: thêm cột', tb.data.cells[0].length === 4);

    // ===== mục 20: đường kẻ nâng cao, mũi tên dính khung, chú thích =====
    await ev(() => window.NoteMath.tools.activate('shapes.line'));
    for (const [k, y] of [['elbow', 420], ['curve', 470], ['arc', 520], ['braces', 560]]) {
      await page.click(`#nm-tool-options [data-linekind="${k}"]`);
      await draw([[150, y], [300, y + 30]]);
    }
    const lines = (await objs()).filter((o) => o.type === 'line');
    check('Đường gấp khúc, cong, cung, ngoặc nhọn', lines.length === 4 && lines[0].data.path === 'elbow' && lines[1].data.path === 'curve' && lines[2].data.path === 'arc' && lines[3].data.box, JSON.stringify(lines.map((l) => l.data.path || l.data.kind)));
    const A = (await objs()).find((o) => o.type === 'table'), Fm = (await objs()).find((o) => o.type === 'formula');
    const sa = await toScreen({ x: Fm.x + Fm.w / 2, y: Fm.y + Fm.h / 2 }), sb = await toScreen({ x: A.x + A.w / 2, y: A.y + A.h / 2 });
    await page.click('#nm-tool-options [data-linekind="arrow"]');
    await draw([[sa.x, sa.y], [sb.x, sb.y]]);
    let con = (await objs()).filter((o) => o.type === 'line').pop();
    check('Mũi tên từ công thức tới bảng: dính vào hai khung', con.data.from === Fm.id && con.data.to === A.id, JSON.stringify(con.data));
    const endBefore = con.x + con.data.x2;
    await ev((id) => window.NoteMath.store.updateObjects([id], (o) => { o.x += 120; o.y += 60; }, { label: 'Di chuyển' }), A.id);
    await page.waitForTimeout(100);
    con = (await objs()).find((o) => o.id === con.id);
    check('Kéo khung: mũi tên đi theo', Math.abs((con.x + con.data.x2) - endBefore - 120) < 30 && con.data.to === A.id, `${endBefore} → ${con.x + con.data.x2}`);
    await page.click('#nm-tool-options [data-linekind="callout"]');
    await draw([[700, 600], [900, 650]]);
    await page.fill('dialog[open] textarea[name=text]', 'Đỉnh parabol');
    await ok();
    const co = (await objs()).slice(-2);
    check('Khung chú thích: khung chữ có khung + mũi tên dính khung', co[0].type === 'text' && co[0].data.frame && co[1].type === 'line' && co[1].data.from === co[0].id);

    // ===== mục 26: tô vùng kín =====
    await ev(() => window.NoteMath.store.commitDoc((d) => { d.paper = { ...d.paper, type: 'blank' }; }, { pages: [] }));
    await page.keyboard.press('p');
    await ev(() => window.NoteMath.registry._context('pen').commands.execute('pen.setMode', 'shape'));
    const sq = [[600, 250], [650, 252], [700, 250], [702, 300], [700, 350], [650, 352], [600, 350], [598, 300], [601, 253]];
    await draw(sq);
    await ev(() => window.NoteMath.registry._context('pen').commands.execute('pen.setMode', 'hand'));
    await ev(() => window.NoteMath.tools.activate('shapes.fill'));
    const n0 = (await objs()).length;
    await page.mouse.click(box.x + 650, box.y + 300);
    await page.waitForTimeout(300);
    const all = await objs();
    check('Tô vùng kín: vùng tô nằm dưới cùng, đúng cỡ hình', all.length === n0 + 1 && all[0].type === 'region' && all[0].w > 80 && all[0].w < 120, JSON.stringify(all[0] && { t: all[0].type, w: all[0].w, h: all[0].h }));
    await page.mouse.click(box.x + 450, box.y + 660);
    await page.waitForTimeout(300);
    check('Vùng chưa khép kín: không tô, có báo', (await objs()).length === n0 + 1 && /chưa khép kín/.test(await page.locator('#nm-toasts').innerText()), (await objs()).length + ' ' + n0 + ' ' + (await page.locator('#nm-toasts').innerText()).replace(/\n/g, ' | '));

    // ===== mục 27: thước – compa =====
    await page.keyboard.press('Escape');
    await page.keyboard.press('r');
    let I = await ev(() => window.NoteMath.registry._context('ruler').commands.execute('ruler.get'));
    check('Phím R: đặt thước kẻ lên trang', I && I.type === 'ruler');
    await ev(() => window.NoteMath.registry._context('ruler').commands.execute('ruler.set', { x: 500, y: 420, angle: 0 }));
    const c0 = await toScreen({ x: 500, y: 420 });
    await draw([[c0.x, c0.y], [c0.x + 40, c0.y + 20]]);
    I = await ev(() => window.NoteMath.registry._context('ruler').commands.execute('ruler.get'));
    const z = await ev(() => window.NoteMath.canvas.getView().zoom);
    check('Kéo thân thước: thước dời theo', Math.abs(I.x - 500 - 40 / z) < 1 && Math.abs(I.y - 420 - 20 / z) < 1, JSON.stringify(I));
    await page.keyboard.press('p');
    const MM = 1000 / 210, edgeY = I.y - 6 * MM;
    const e1 = await toScreen({ x: I.x - 150, y: edgeY - 4 }), e2 = await toScreen({ x: I.x + 150, y: edgeY - 3 });
    await draw([[e1.x, e1.y], [(e1.x + e2.x) / 2, e1.y - 2], [e2.x, e2.y]]);
    const st = (await objs()).filter((o) => o.type === 'stroke').pop();
    const ys = st.data.points.filter((v, i) => i % 2).map((v) => v + st.y);
    check('Viết sát mép thước: nét bám thẳng theo mép', ys.every((y) => Math.abs(y - edgeY) < 0.6), JSON.stringify(ys.slice(0, 5)));
    const H = await ev(() => { const L = window.NM.req('modules/ruler/logic'); return L.handles(window.NoteMath.registry._context('ruler').commands.execute('ruler.get')); });
    const hr = await toScreen(H.rotate), ctr = await toScreen({ x: I.x, y: I.y });
    await draw([[hr.x, hr.y], [ctr.x, ctr.y - 150]]);
    I = await ev(() => window.NoteMath.registry._context('ruler').commands.execute('ruler.get'));
    check('Kéo chấm tròn: xoay thước', Math.abs(I.angle) > 0.5, String(I.angle));
    await ev(() => window.NoteMath.registry._context('ruler').commands.execute('ruler.place', 'compass'));
    await ev(() => window.NoteMath.registry._context('ruler').commands.execute('ruler.set', { x: 300, y: 300, angle: 0, size: 100 }));
    const pc = await toScreen({ x: 400, y: 300 });
    const arc = Array.from({ length: 12 }, (_, k) => { const a = (k / 11) * Math.PI / 2; return [0, 0, a]; });
    const pts = [];
    for (const [, , a] of arc) pts.push(await toScreen({ x: 300 + 100 * Math.cos(a), y: 300 + 100 * Math.sin(a) }));
    await draw(pts.map((p) => [p.x, p.y]));
    const cs = (await objs()).filter((o) => o.type === 'stroke' && o.data.kind === 'compass').pop();
    const rr = cs && cs.data.points.reduce((acc, v, i, P) => (i % 2 ? acc : acc.concat(Math.hypot(P[i] + cs.x - 300, P[i + 1] + cs.y - 300))), []);
    check('Compa: kéo đầu chì vẽ cung tròn bán kính đúng', !!cs && rr.every((r) => Math.abs(r - 100) < 1), JSON.stringify(rr && [rr[0], rr[rr.length - 1]]));
    for (const ty of ['protractor', 'setsquare', 'circle', 'parabola']) await ev((tt) => window.NoteMath.registry._context('ruler').commands.execute('ruler.place', tt), ty);
    const png = await ev(() => window.NoteMath.canvas.renderPage(0, 0.5).toDataURL().length);
    check('Đủ 6 dụng cụ vẽ được; dụng cụ không in ra khi xuất', png > 1000);
    await page.keyboard.press('r');
    check('Phím R lần nữa: cất dụng cụ', (await ev(() => window.NoteMath.registry._context('ruler').commands.execute('ruler.get'))) === null);

    // ===== tiếng Anh, 400 px, không lỗi =====
    await page.evaluate(() => window.I18N.set('en')); await page.waitForTimeout(200);
    const lab = await page.locator('[data-id="formula.formula"]').getAttribute('title');
    check('Tiếng Anh: công cụ mới đã dịch', /Formula/.test(lab || ''), lab);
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
