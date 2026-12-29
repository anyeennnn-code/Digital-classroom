// Kiểm thử ToánPad: thẻ Hình không gian (khối, lệnh, công cụ, số đo, chọn – ẩn – xóa – sửa, hoàn tác, góc nhìn, lưu)
// và nút tải hình ở mọi thẻ có hình (đứng riêng và trong BITEX EduHub). Chạy trong plat sau python3 build.py:  node tests/t_toanpad_3d.js
// Không có mạng: đặt JSXGRAPH_FILE=…/jsxgraphcore.js để thẻ Dãy số, Thống kê có bảng vẽ (bỏ qua các kiểm tra đó nếu thiếu).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const D = path.resolve('dist'), JSX = process.env.JSXGRAPH_FILE && fs.existsSync(process.env.JSXGRAPH_FILE) ? fs.readFileSync(process.env.JSXGRAPH_FILE, 'utf8') : null;
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  // chạy qua máy chủ cục bộ: Chrome đôi khi làm trống localStorage khi tải lại trang file:// (mục Mở lại trang chập chờn, không phải lỗi của ToánPad)
  const srv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(D) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': /\.html$/.test(f) ? 'text/html; charset=utf-8' : /\.m?js$/.test(f) ? 'text/javascript' : /\.css$/.test(f) ? 'text/css' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const BASE = 'http://127.0.0.1:' + srv.address().port;
  const route = (r) => { const u = r.request().url(); if (u.startsWith(BASE)) return r.continue(); if (JSX && /jsxgraphcore\.js/.test(u)) return r.fulfill({ body: JSX, contentType: 'text/javascript' }); return r.abort(); };
  try {
    const ctx = await browser.newContext({ viewport: { width: 1300, height: 1000 }, acceptDownloads: true });
    const page = await ctx.newPage();
    await ctx.addInitScript(() => { try { localStorage.setItem('toanpad.ui.expand', '1'); } catch (e) {} }); // bố cục cũ (kiểm thử bố cục mới: t_toanpad_ui.js)
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::') && (JSX || !m.text().includes('JXG is not defined'))) errors.push(m.text()); });   // không có JSXGraph: ToánPad ghi lỗi bảng vẽ ra Console (đã có từ trước)
    await page.route('**/*', route);
    await page.goto(BASE + '/toanpad.html#hinh-khong-gian');
    await page.evaluate(() => localStorage.removeItem('toanpad.solid'));
    await page.reload(); await page.waitForTimeout(600);
    const run = async (c) => { await page.fill('#solidCmd', c); await page.press('#solidCmd', 'Enter'); await page.waitForTimeout(60); return page.textContent('#solidMsg'); };
    const list = () => page.locator('#solidList').innerText();

    // ===== khối ban đầu =====
    const kinds = await page.locator('#solidKind option').count();
    check('Có đủ khối ban đầu (hộp, lập phương, chóp đều, chóp SA ⊥ đáy, lăng trụ, tứ diện, bát diện, chóp cụt, nón, trụ, cầu)', kinds >= 14, String(kinds));
    check('Sổ mẫu mở sẵn: hình hộp có M, N, đoạn AC′, tam giác CMN', (await list()).includes('trung điểm B′C′') && (await list()).includes('Tam giác CMN'));
    await page.selectOption('#solidKind', 'pyrSA4'); await page.waitForTimeout(150);
    check('Chóp S.ABCD (SA ⊥ đáy): V = 16', (await page.textContent('#solidRes')).includes('V = 16'));

    // ===== lệnh =====
    const r = {};
    for (const c of ['O = TrongTam(A, C)', 'I = TrungDiem(S, C)', 'KhoangCach(A, (SBC))', 'KhoangCach(SB, CD)', 'Goc(SC, (ABCD))', 'Goc((SBC), (ABCD))', 'H = HinhChieu(A, (SBC))', 'ThietDien(I, B, D)', 'TheTich(S, ABCD)', 'GiaoDiem(SC, (ABD))', 'MatCau(I, S)', 'T = (1; 2; 3)', 'Goc(A, B, C)', 'DiemChia(S, B, 1/3)', 'Distance(SC, (ABD))']) r[c] = await run(c);
    check('Lệnh: trọng tâm, trung điểm đặt tên', r['O = TrongTam(A, C)'].includes('O(2 ; 1,5 ; 0)') && r['I = TrungDiem(S, C)'].includes('I(2 ; 1,5 ; 2)'));
    check('Khoảng cách điểm – mặt phẳng ở dạng căn: d(A, (SBC)) = 2√2', r['KhoangCach(A, (SBC))'].includes('2√2'), r['KhoangCach(A, (SBC))']);
    check('Khoảng cách hai đường thẳng chéo nhau: d(SB, CD) = 3', r['KhoangCach(SB, CD)'].includes('= 3'), r['KhoangCach(SB, CD)']);
    check('Góc đường thẳng – mặt phẳng: (SC, (ABCD)) = 38,66°, tan = 4/5', r['Goc(SC, (ABCD))'].includes('38,66°') && r['Goc(SC, (ABCD))'].includes('tan = 4/5'), r['Goc(SC, (ABCD))']);
    check('Góc hai mặt phẳng: ((SBC), (ABCD)) = 45°', r['Goc((SBC), (ABCD))'].includes('45°'));
    check('Hình chiếu của A trên (SBC): H(2 ; 0 ; 2)', r['H = HinhChieu(A, (SBC))'].includes('H(2 ; 0 ; 2)'));
    check('Thiết diện, thể tích, giao điểm, mặt cầu', r['ThietDien(I, B, D)'].includes('tam giác') && r['TheTich(S, ABCD)'].includes('= 16') && r['GiaoDiem(SC, (ABD))'].includes('(4 ; 3 ; 0)') && r['MatCau(I, S)'].includes('√41/2'));
    check('Điểm theo tọa độ, góc ABC = 90°, điểm chia, lệnh tiếng Anh', r['T = (1; 2; 3)'].includes('T(1 ; 2 ; 3)') && r['Goc(A, B, C)'].includes('90°') && r['DiemChia(S, B, 1/3)'].includes('k = 1/3') && r['Distance(SC, (ABD))'].includes('cắt'), JSON.stringify([r['T = (1; 2; 3)'], r['Goc(A, B, C)'], r['DiemChia(S, B, 1/3)'], r['Distance(SC, (ABD))']]));
    check('Lệnh sai: báo lỗi rõ ràng, không dựng gì', (await run('Foo(A)')).includes('Không có lệnh') && (await run('M = (1; 2)')).includes('ba tọa độ') && (await run('M = (0; 0; 1)')).includes('đã được dùng'));
    await page.fill('#solidCmd', 'Kho'); await page.dispatchEvent('#solidCmd', 'input'); await page.waitForTimeout(50);
    check('Gợi ý lệnh khi gõ vài chữ cái', (await page.locator('#solidSug button').allInnerTexts()).some((t) => t.startsWith('KhoangCach')));
    await page.fill('#solidCmd', '');

    // ===== thiết diện lục giác đều của hình lập phương =====
    await page.selectOption('#solidKind', 'cube'); await page.waitForTimeout(100);
    for (const c of ['M = TrungDiem(A, B)', 'N = TrungDiem(B, C)', "P = TrungDiem(C, C')"]) await run(c);
    const hex = await run('ThietDien(M, N, P)');
    check('Lập phương cạnh 4: thiết diện qua trung điểm AB, BC, CC′ là lục giác, diện tích 12√3', hex.includes('lục giác') && hex.includes('12√3'), hex);
    check('Thiết diện được tô trên hình', (await page.locator('#solidSvg polygon.usec').count()) >= 1);

    // ===== công cụ bấm điểm, chọn, ẩn, xóa, hoàn tác =====
    const clickPt = async (id) => { await page.locator(`#solidSvg circle.hit[data-i="${id}"]`).click(); await page.waitForTimeout(40); };
    await page.click('#solidGroups [data-sg=ln]'); await page.click('#solidTools [data-st=seg]');
    await clickPt('v0'); await clickPt('v6');
    check('Công cụ Đoạn thẳng: bấm A, C′ → đoạn AC′ = 4√3', (await list()).includes('Đoạn AC′ = 4√3'));
    check('Đoạn AC′ đi trong khối: phần bị che vẽ nét đứt', (await page.locator('#solidSvg line.us.h').count()) > 0 && (await page.locator('#solidSvg line.us:not(.h)').count()) > 0);
    await page.click('#solidGroups [data-sg=ms]'); await page.click('#solidTools [data-st=dpl]');
    for (const id of ['v4', 'v0', 'v2', 'v5']) await clickPt(id);
    check('Công cụ khoảng cách điểm – mặt phẳng: d(A′, (ACB′)) = 4√3/3', (await list()).includes('4√3/3'), await page.textContent('#solidDist'));
    const nUndo = (await list()).split('\n').length;
    await page.click('#solidUndo'); await page.waitForTimeout(60);
    check('Hoàn tác bỏ số đo vừa dựng', !(await list()).includes('4√3/3'));
    await page.click('#solidRedo'); await page.waitForTimeout(60);
    check('Làm lại', (await list()).includes('4√3/3') && (await list()).split('\n').length === nUndo);
    await page.click('#solidBar [data-st=sel]');
    await page.locator('#solidList .gobj', { hasText: 'Điểm M(' }).click();
    check('Bấm dòng trong danh sách: chọn đối tượng, hiện ở "Đối tượng đang chọn"', !(await page.isHidden('#solidPropBox')) && (await page.textContent('#solidProps')).includes('trung điểm AB'));
    await page.locator('#solidList .gobj', { hasText: 'Điểm M(' }).locator('[data-eye]').click(); await page.waitForTimeout(40);
    const mId = await page.evaluate(() => document.querySelector('#solidList .gobj.off')?.dataset.o);
    check('Ẩn điểm: không còn vẽ trên hình', !!mId && (await page.locator(`#solidSvg circle.hit[data-i="${mId}"]`).count()) === 0);
    await page.locator('#solidList .gobj', { hasText: 'Điểm M(' }).locator('[data-del]').click(); await page.waitForTimeout(40);
    check('Xóa điểm M: thiết diện dựng từ M bị xóa theo', !(await list()).includes('Điểm M(') && !(await list()).includes('Thiết diện'));
    await page.click('#solidUndo'); await page.waitForTimeout(60);
    await run('Q = (1; 1; 5)');
    await page.fill('#spX', '2'); await page.fill('#spN', 'K'); await page.click('#spSet'); await page.waitForTimeout(60);
    check('Sửa tọa độ, đổi tên điểm đang chọn', (await list()).includes('Điểm K(2 ; 1 ; 5)'));
    await page.locator('#solidSvg').focus(); await page.keyboard.press('Delete'); await page.waitForTimeout(60);
    check('Phím Delete xóa đối tượng đang chọn', !(await list()).includes('Điểm K('));
    // bấm vào đoạn trên hình để chọn
    const seg = page.locator('#solidSvg line.ohit').first(); const bb = await seg.boundingBox();
    const sx = await seg.evaluate((l) => { const r = l.ownerSVGElement.getBoundingClientRect(), k = r.width / 600; return { x: r.left + (+l.getAttribute('x1') * 0.5 + +l.getAttribute('x2') * 0.5) * k, y: r.top + (+l.getAttribute('y1') * 0.5 + +l.getAttribute('y2') * 0.5) * k }; });
    await page.mouse.click(sx.x, sx.y); await page.waitForTimeout(60);
    check('Bấm vào đoạn trên hình: chọn được, đoạn được tô nổi', !!bb && (await page.locator('#solidSvg .pk').count()) > 0 && (await page.textContent('#solidProps')).includes('Đoạn'));

    // ===== hiển thị =====
    await page.selectOption('#solidView', 'top'); await page.waitForTimeout(40);
    const topXY = await page.evaluate(() => { const c = [...document.querySelectorAll('#solidSvg circle.hit')].map((e) => [Math.round(+e.getAttribute('cx')), Math.round(+e.getAttribute('cy'))]); return c; });
    check('Nhìn từ trên: A và A′ trùng chỗ trên hình', topXY.length > 5 && topXY[0][0] === topXY[4][0] && topXY[0][1] === topXY[4][1], JSON.stringify(topXY.slice(0, 5)));
    await page.selectOption('#solidView', 'std');
    const w0 = await page.evaluate(() => { const r = document.querySelector('#solidSvg circle.hit[data-i=v0]'), q = document.querySelector('#solidSvg circle.hit[data-i=v6]'); return Math.hypot(r.cx.baseVal.value - q.cx.baseVal.value, r.cy.baseVal.value - q.cy.baseVal.value); });
    await page.click('#solidIn'); await page.waitForTimeout(40);
    const w1 = await page.evaluate(() => { const r = document.querySelector('#solidSvg circle.hit[data-i=v0]'), q = document.querySelector('#solidSvg circle.hit[data-i=v6]'); return Math.hypot(r.cx.baseVal.value - q.cx.baseVal.value, r.cy.baseVal.value - q.cy.baseVal.value); });
    check('Phóng to', w1 > w0 * 1.2, JSON.stringify([w0, w1]));
    await page.uncheck('#solidLabels'); await page.waitForTimeout(30);
    check('Tắt tên điểm', (await page.locator('#solidSvg text:not(.axx)').count()) === 0);
    await page.check('#solidLabels');
    for (const k of ['cone', 'cyl', 'sph']) { await page.selectOption('#solidKind', k); await page.waitForTimeout(60); }
    check('Mặt cầu: V = 36π, S = 36π; nửa sau đường tròn lớn nét đứt', (await page.textContent('#solidRes')).includes('36π') && (await page.locator('#solidSvg line.eh').count()) > 10);
    await page.selectOption('#solidKind', 'cone'); await page.waitForTimeout(60);
    check('Hình nón: V = 25π/3', (await page.textContent('#solidRes')).includes('25π/3'));
    await page.waitForTimeout(100); await page.reload(); await page.waitForTimeout(600);
    check('Mở lại trang: giữ nguyên khối và đối tượng đã vẽ', (await page.inputValue('#solidKind')) === 'cone');

    // ===== tải hình (ToánPad đứng riêng) =====
    const dl = async (pane, fmt) => { const [d] = await Promise.all([page.waitForEvent('download', { timeout: 4000 }).catch(() => null), page.locator(`#pane-${pane} .dlrow [data-dlf=${fmt}]`).first().click().then(() => page.click('.tp-bgask [data-bg="1"]'))]); if (!d) return null; const f = await d.path(); return { name: d.suggestedFilename(), body: fs.readFileSync(f) }; };
    let f = await dl('solid', 'png');
    check('Hình không gian: tải PNG', !!f && f.name.endsWith('.png') && f.body.slice(1, 4).toString() === 'PNG', f && f.name);
    f = await dl('solid', 'svg');
    const svgTxt = f ? f.body.toString() : '';
    check('Hình không gian: tải SVG giữ màu, nét đứt; bỏ vùng bấm vô hình', svgTxt.includes('<svg') && svgTxt.includes('stroke-dasharray') && !svgTxt.includes('class=') && !/data-i=/.test(svgTxt));
    for (const [tab, pane] of [['do-thi', 'graph'], ['hinh-hoc', 'geo'], ['truc-so', 'nl']]) {
      await page.click(`.tab[data-tab=${pane}]`); await page.waitForTimeout(400);
      f = await dl(pane, 'png');
      check(`Thẻ ${tab}: tải PNG`, !!f && f.body.slice(1, 4).toString() === 'PNG' && f.body.length > 3000, f && f.name);
    }
    await page.click('.tab[data-tab=stat]'); await page.waitForTimeout(500);
    f = await dl('stat', 'png');
    check('Thống kê: tải biểu đồ một biến', !!f && f.name.includes('Bieu do thong ke') && f.body.slice(1, 4).toString() === 'PNG', f && f.name);
    await page.click('#stTabs [data-sv=two]'); await page.waitForTimeout(200);
    const [d2] = await Promise.all([page.waitForEvent('download', { timeout: 4000 }).catch(() => null), page.locator('#pane-stat .stv[data-v=two] .dlrow [data-dlf=png]').click().then(() => page.click('.tp-bgask [data-bg="1"]'))]);
    check('Thống kê: tải biểu đồ phân tán, hồi quy', !!d2 && d2.suggestedFilename().includes('Hoi quy'));
    await page.click('.tab[data-tab=seq]'); await page.waitForTimeout(500);
    f = await dl('seq', 'svg');
    check('Dãy số: tải SVG có chữ số trên trục', !!f && f.body.toString().includes('<text'), f && f.name);

    // ===== trong BITEX EduHub: tải qua trang chính, gửi sang NoteMath giữ màu =====
    const p2 = await ctx.newPage(); await p2.route('**/*', route);
    p2.on('pageerror', (e) => errors.push('PHS: ' + e.message));
    await p2.goto(BASE + '/index.html#toan');
    let fr = null; for (let i = 0; i < 40 && !fr; i++) { await p2.waitForTimeout(250); fr = p2.frame({ url: /toanpad\.html/ }); }
    await fr.waitForSelector('#solidSvg', { state: 'attached' }); await p2.waitForTimeout(800);
    await fr.click('.tab[data-tab=solid]'); await fr.waitForTimeout(300);
    const [d3] = await Promise.all([p2.waitForEvent('download', { timeout: 5000 }).catch(() => null), fr.locator('#pane-solid .dlrow [data-dlf=png]').first().click().then(() => fr.click('.tp-bgask [data-bg="1"]'))]);
    check('Trong BITEX EduHub: bấm Tải hình → trang chính lưu tệp (tên không dấu)', !!d3 && /^ToanPad - Hinh khong gian .*\.png$/.test(d3.suggestedFilename()), d3 && d3.suggestedFilename());
    const snap = await fr.evaluate(() => window.TPSnapshot().then((r) => new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let dark = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 90) dark++; res(dark / (d.length / 4)); }; im.src = r.dataURL; })));
    check('Gửi sang NoteMath: ảnh hình không gian giữ màu (không bị tô đen)', snap < 0.08, String(snap));
    await p2.setViewportSize({ width: 400, height: 900 }); await p2.waitForTimeout(400);
    const sw = await fr.evaluate(() => document.documentElement.scrollWidth);
    check('Rộng 400 px: thẻ Hình không gian không cuộn ngang', sw <= 400, String(sw));
    check('Không có lỗi JavaScript', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); }
  const bad = results.filter((x) => !x).length;
  console.log(`\n${results.length - bad}/${results.length} kiểm tra đạt`);
  process.exit(bad ? 1 : 0);
})();
