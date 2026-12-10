// Soạn đề – giai đoạn B (docs/soan-de/DAC-TA.md): F-B1 soạn song song, F-B2 kéo từ NoteMath (chuột, bút, ngón tay),
// F-B3 kéo / gửi từ ToánPad (đồ thị y = x^3 − 3x, hình chóp S.ABCD có thiết diện), F-B4 chỉnh cỡ, căn lề, F-B5 hình liên kết.
// Chạy trong plat sau khi dựng: node tests/t_soande_b.js (tự mở máy chủ http cho dist/).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json' };
const root = path.resolve('dist');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const SAMPLE = fs.readFileSync(path.resolve('tests/fixtures/de-mau-2025.txt'), 'utf8');
const CHOP = JSON.parse(fs.readFileSync(path.resolve('tests/fixtures/hinh-chop.json'), 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => (r.request().url().startsWith(base) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p.goto(base + 'index.html#soan-de'); await p.waitForTimeout(1200);
  await p.evaluate((txt) => { const L = DE_LOGIC, d = L.newDoc('Đề thử hình'); d.blocks = L.parsePasted(txt); DE.open(d); }, SAMPLE); await p.waitForTimeout(500);
  const qid = (k) => p.evaluate((k) => [...DE.numbering().entries()].find((e) => e[1] === k)[0], k);
  const q1 = await qid(1), q2 = await qid(2), q3 = await qid(3), q4 = await qid(4);
  const center = async (sel) => { await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(80); return p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: { l: r.left, t: r.top, b: r.bottom, w: r.width } }; }, sel); };
  const figs = () => p.evaluate(() => DE_LOGIC.allFigures(DE.doc()).map((f) => ({ id: f.id, app: f.source && f.source.app, link: f.source && f.source.link, w: f.width, a: f.align, lost: !!(f.source && f.source.lost), asset: DE.doc().assets[f.assetId] || '' })));

  // ===== F-B1 =====
  await p.click('#deSplit'); await p.waitForTimeout(1200);
  const s1 = await p.evaluate(() => { const m = document.getElementById('main'), nm = document.getElementById('v-notemath'), de = document.getElementById('v-soan-de'); return { split: m.classList.contains('de-split'), nm: !nm.hidden, w1: nm.getBoundingClientRect().width, w2: de.getBoundingClientRect().width, div: !!document.getElementById('deDivider'), hash: location.hash }; });
  check('F-B1 Bảng ⇄ Đề: NoteMath bên trái, đề bên phải, có thanh kéo, vẫn ở #soan-de', s1.split && s1.nm && s1.div && s1.hash === '#soan-de' && Math.abs(s1.w1 - s1.w2) < 120, JSON.stringify(s1));
  // phiên bản 123: trang NoteMath thật sự hiện trên màn hình (trước đây vòng lặp resize giả xóa bảng vẽ mỗi khung hình)
  await sleep(600);
  const vis = await p.evaluate(() => new Promise((res) => { const c = document.getElementById('nm-canvas'); let n = 0; const on = () => n++; window.addEventListener('resize', on);
    let w = 0; const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width'); Object.defineProperty(c, 'width', { configurable: true, get() { return d.get.call(this); }, set(v) { w++; d.set.call(this, v); } });
    requestAnimationFrame(() => requestAnimationFrame(() => { const px = [...c.getContext('2d').getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data];
      setTimeout(() => { window.removeEventListener('resize', on); delete c.width; res({ px, n, w }); }, 600); })); }));
  check('F-B1 Trang NoteMath hiện trên màn hình (giữa bảng vẽ là giấy trắng), không có vòng lặp đổi cỡ', vis.px[3] === 255 && vis.px[0] > 200 && vis.n <= 2 && vis.w === 0, JSON.stringify(vis));
  // ===== F-B2: vẽ tam giác trong NoteMath, chọn, kéo vào đề bài Câu 3 =====
  await p.evaluate(() => { const a = NOTEMATH.app, o = { id: 'o_tri', type: 'stroke', x: 120, y: 120, w: 160, h: 130, w0: 160, h0: 130, style: { color: '#1d2b53', width: 3 }, data: { points: [0, 130, 80, 0, 160, 130, 0, 130] } };
    a.store.addObjects([o]); a.tools.activate('edit.select'); a.registry.commands.execute('edit.select', ['o_tri']); });
  await p.waitForTimeout(400);
  const grab = await p.evaluate(() => { const g = document.getElementById('deGrab'); if (!g || g.hidden) return null; const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  check('F-B2 Chọn đối tượng NoteMath: hiện tay nắm “⤴ Kéo vào đề”', !!grab, String(grab));
  const dragMouse = async (from, to, steps = 12) => { await p.mouse.move(from.x, from.y); await p.mouse.down(); for (let i = 1; i <= steps; i++) { await p.mouse.move(from.x + (to.x - from.x) * i / steps, from.y + (to.y - from.y) * i / steps); await sleep(15); } await sleep(60); await p.mouse.up(); await sleep(250); };
  let tgt = await center('.de-q[data-b="' + q3 + '"] .de-stem');
  const gp = await p.evaluate(() => { const g = document.getElementById('deGrab'); const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(gp.x, gp.y); await p.mouse.down(); await p.mouse.move((gp.x + tgt.x) / 2, (gp.y + tgt.y) / 2); await sleep(40); await p.mouse.move(tgt.x, tgt.y); await sleep(60);
  const during = await p.evaluate(() => ({ ghost: !!document.querySelector('.de-ghost:not([hidden])'), bar: !!document.querySelector('.de-dropbar:not([hidden])') }));
  await p.mouse.up(); await sleep(300);
  let f = await p.evaluate((q) => { const B = DE.doc().blocks.find((x) => x.id === q); return B.figures.map((g) => ({ a: g.align, w: g.width, src: g.source })); }, q3);
  check('F-B2 Khi kéo: ảnh mờ đi theo con trỏ và vạch chèn màu nhấn', during.ghost && during.bar, JSON.stringify(during));
  check('F-B2.1 Thả vào vùng đề bài Câu 3 → hình dưới đề bài Câu 3, căn giữa, nguồn NoteMath liên kết', f.length === 1 && f[0].a === 'center' && f[0].src.app === 'notemath' && f[0].src.link === 'live' && f[0].src.ref.objectIds[0] === 'o_tri', JSON.stringify(f));
  const png = (await figs())[0].asset;
  const transp = await p.evaluate(async (u) => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(1, 1, 1, 1).data[3]; }, png);
  check('F-B2 Ảnh nền trong suốt (không giấy, không lưới)', transp === 0, String(transp));
  check('F-B2 Thả xong: hình được chọn sẵn, có thanh chỉnh hình', await p.evaluate(() => !!DE.figure.selected && !document.querySelector('.de-figbar').hidden));
  // khe giữa Câu 3 và Câu 4
  const nBefore = await p.evaluate(() => JSON.stringify([...DE.numbering().values()]));
  await p.evaluate(() => DE.figure.select(null));
  const gap = await p.evaluate(([a, b]) => { const A = document.querySelector('.de-q[data-b="' + a + '"]'), B = document.querySelector('.de-q[data-b="' + b + '"]'); A.scrollIntoView({ block: 'center' }); const ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect(); return { x: ra.left + 200, y: (ra.bottom + rb.top) / 2 }; }, [q3, q4]);
  await p.evaluate(() => { NOTEMATH.app.registry.commands.execute('edit.select', ['o_tri']); }); await sleep(300);
  const gp2 = await p.evaluate(() => { const g = document.getElementById('deGrab'); const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const gap2 = await p.evaluate(([a, b]) => { const A = document.querySelector('.de-q[data-b="' + a + '"]'), B = document.querySelector('.de-q[data-b="' + b + '"]'); const ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect(); return { x: ra.left + 200, y: (ra.bottom + rb.top) / 2 }; }, [q3, q4]);
  await dragMouse(gp2, gap2);
  const blk = await p.evaluate(([a, b]) => { const bl = DE.doc().blocks, i = bl.findIndex((x) => x.id === a), j = bl.findIndex((x) => x.id === b); return { mid: bl.slice(i + 1, j).map((x) => x.kind) }; }, [q3, q4]);
  check('F-B2.2 Thả vào khe giữa Câu 3 và Câu 4 → khối hình riêng, số thứ tự câu không đổi', blk.mid.length === 1 && blk.mid[0] === 'figure' && (await p.evaluate(() => JSON.stringify([...DE.numbering().values()]))) === nBefore, JSON.stringify(blk));
  // ngoài trang: không đổi, không có bước hoàn tác thừa
  const snap = await p.evaluate(() => JSON.stringify(DE.doc().blocks));
  await p.evaluate(() => NOTEMATH.app.registry.commands.execute('edit.select', ['o_tri'])); await sleep(300);
  const gp3 = await p.evaluate(() => { const g = document.getElementById('deGrab'); const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const out = await p.evaluate(() => { const r = document.querySelector('.de-page').getBoundingClientRect(); return { x: r.right + 30, y: r.top + 200 }; });
  await dragMouse(gp3, out);
  const after = await p.evaluate(() => JSON.stringify(DE.doc().blocks));
  await p.evaluate(() => DE.undo()); await sleep(200);
  const undone = await p.evaluate(([a, b]) => { const bl = DE.doc().blocks, i = bl.findIndex((x) => x.id === a), j = bl.findIndex((x) => x.id === b); return j - i - 1; }, [q3, q4]);
  check('F-B2.3 Thả ra ngoài trang → đề không đổi, không có bước hoàn tác thừa', after === snap && undone === 0, 'undone ' + undone);
  await p.evaluate(() => DE.redo()); await sleep(200);
  // bút và ngón tay (sự kiện pointer giả lập)
  for (const kind of ['pen', 'touch']) {
    await p.evaluate(() => NOTEMATH.app.registry.commands.execute('edit.select', ['o_tri'])); await sleep(300);
    const n0 = (await figs()).length; const to = await center('.de-q[data-b="' + q1 + '"] .de-stem');
    await p.evaluate(([kind, to]) => { const g = document.getElementById('deGrab'), r = g.getBoundingClientRect(), x0 = r.left + 5, y0 = r.top + 5, ev = (t, x, y) => g.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerType: kind, pointerId: kind === 'pen' ? 7 : 9, isPrimary: true, clientX: x, clientY: y }));
      ev('pointerdown', x0, y0); for (let i = 1; i <= 6; i++) ev('pointermove', x0 + (to.x - x0) * i / 6, y0 + (to.y - y0) * i / 6); ev('pointerup', to.x, to.y); }, [kind, to]);
    await sleep(300);
    check('F-B2.4 Kéo bằng ' + (kind === 'pen' ? 'bút' : 'ngón tay') + ' (pointerType ' + kind + ')', (await figs()).length === n0 + 1 && (await p.evaluate((q) => DE.doc().blocks.find((x) => x.id === q).figures.length, q1)) >= 1);
  }

  // ===== F-B3: ToánPad =====
  await p.click('#deBoard [data-board="toan"]'); await p.waitForTimeout(2500);
  const tp = p.frame({ url: /toanpad\.html/ });
  check('F-B1 Đổi bảng sang ToánPad: khung ToánPad bên trái, có nút “Gửi vào đề”', !!tp && (await tp.evaluate(() => !document.querySelector('.tp-debar').hidden)));
  await tp.evaluate(() => { document.querySelector('.tab[data-tab=graph]').click(); }); await sleep(400);
  await tp.evaluate(() => { const i = document.querySelector('#flist input[type=text]'); i.value = 'x^3-3x'; i.dispatchEvent(new Event('change')); }); await sleep(300);
  await p.evaluate((q) => { DE.editor.focusField(q, 'stem', 0); DE.setSel({ blockId: q, field: 'stem' }); }, q2); await sleep(100);
  const nq2 = await p.evaluate((q) => DE.doc().blocks.find((x) => x.id === q).figures.length, q2);
  await tp.click('#pane-graph .tp-deins'); await sleep(900);
  const g2 = await p.evaluate((q) => DE.doc().blocks.find((x) => x.id === q).figures.map((f) => f.source), q2);
  check('F-B3 Nút “Gửi vào đề”: đồ thị y = x^3 − 3x vào dưới đề bài câu đang có con trỏ (Câu 2)', g2.length === nq2 + 1 && g2[g2.length - 1].app === 'toanpad' && g2[g2.length - 1].ref.state.graph.funcs.some((x) => x.expr === 'x^3-3x'), JSON.stringify(g2).slice(0, 200));
  // kéo tay nắm của ToánPad vào Câu 1
  const fr = await p.evaluate(() => { const r = document.getElementById('tpFrame').getBoundingClientRect(); return { l: r.left, t: r.top }; });
  const hb = await tp.evaluate(() => { const r = document.querySelector('#pane-graph .tp-dedrag').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const nq1 = await p.evaluate((q) => DE.doc().blocks.find((x) => x.id === q).figures.length, q1);
  const to1 = await center('.de-q[data-b="' + q1 + '"] .de-stem');
  const fr2 = await p.evaluate(() => { const r = document.getElementById('tpFrame').getBoundingClientRect(); return { l: r.left, t: r.top }; });
  const hb2 = { x: fr2.l + hb.x, y: fr2.t + hb.y };
  await p.mouse.move(hb2.x, hb2.y); await p.mouse.down(); await sleep(500); for (let i = 1; i <= 10; i++) { await p.mouse.move(hb2.x + (to1.x - hb2.x) * i / 10, hb2.y + (to1.y - hb2.y) * i / 10); await sleep(40); } await sleep(200); await p.mouse.up(); await sleep(700);
  const g1 = await p.evaluate((q) => DE.doc().blocks.find((x) => x.id === q).figures.map((f) => f.source.app), q1);
  check('F-B3 Kéo tay nắm “⤴ Kéo vào đề” từ ToánPad thả vào Câu 1', g1.length === nq1 + 1 && g1[g1.length - 1] === 'toanpad', JSON.stringify(g1));
  // hình chóp S.ABCD có thiết diện (trạng thái tests/fixtures/hinh-chop.json)
  await tp.evaluate((s) => TPDE.setScene(s), CHOP); await sleep(500);
  await p.evaluate((q) => { DE.editor.focusField(q, 'stem', 0); DE.setSel({ blockId: q, field: 'stem' }); }, q4); await sleep(100);
  await tp.click('#pane-solid .tp-deins'); await sleep(1000);
  let chop = await p.evaluate((q) => { const f = DE.doc().blocks.find((x) => x.id === q).figures.slice(-1)[0]; return f ? { id: f.id, app: f.source.app, kind: f.source.ref.state.solid.data.kind, sec: f.source.ref.state.solid.data.uf.length, w: f.width, asset: DE.doc().assets[f.assetId] } : null; }, q4);
  check('F-B3 Hình chóp S.ABCD có thiết diện vào đề (Câu 4), giữ trạng thái để dựng lại', !!chop && chop.app === 'toanpad' && chop.kind === 'pyr' && chop.sec === 1, JSON.stringify(chop && { ...chop, asset: 0 }));
  // ===== F-B5: đổi cỡ tên điểm trên bảng 16 → 24 → hình trong đề cập nhật, bề rộng giữ nguyên =====
  const t0 = Date.now();
  await tp.evaluate(() => { const r = document.getElementById('solidLab'); r.value = '24'; r.dispatchEvent(new Event('input')); });
  let upd = null; for (let i = 0; i < 20; i++) { await sleep(100); upd = await p.evaluate((id) => { const r = DE_LOGIC.findFigure(DE.doc(), id); return { w: r.fig.width, asset: DE.doc().assets[r.fig.assetId], lab: r.fig.source.ref.state.solid.data.lab }; }, chop.id); if (upd.asset !== chop.asset) break; }
  check('F-B5.1 Tăng cỡ tên điểm 16 → 24 trên bảng → hình trong đề cập nhật trong ≤ 1 giây, bề rộng không đổi', upd.asset !== chop.asset && upd.w === chop.w && upd.lab === 24 && Date.now() - t0 <= 1500, JSON.stringify({ w: upd.w, lab: upd.lab, ms: Date.now() - t0 }));
  const ur = await p.evaluate((id) => { DE.undo(); const gone = !DE_LOGIC.findFigure(DE.doc(), id); DE.redo(); const r = DE_LOGIC.findFigure(DE.doc(), id); return { gone, lab: r && r.fig.source.ref.state.solid.data.lab, asset: r && DE.doc().assets[r.fig.assetId] }; }, chop.id);
  check('F-B5 Cập nhật tự động không tạo bước hoàn tác riêng (Hoàn tác bỏ luôn lần chèn; Làm lại có hình mới nhất)', ur.gone && ur.lab === 24 && ur.asset === upd.asset, JSON.stringify({ gone: ur.gone, lab: ur.lab }));
  await sleep(200);
  // ===== F-B4: chọn hình chóp, 50 %, căn phải; bản PDF đúng 50 %, sát lề phải =====
  await p.evaluate((id) => DE.figure.select(id), chop.id); await sleep(200);
  await p.click('.de-figbar [data-fw="50"]'); await sleep(150); await p.click('.de-figbar [data-fa="right"]'); await sleep(200);
  const c2 = await p.evaluate((id) => { const r = DE_LOGIC.findFigure(DE.doc(), id); return { w: r.fig.width, a: r.fig.align }; }, chop.id);
  check('F-B4 Thanh hình: 50 % và căn phải', c2.w === 0.5 && c2.a === 'right', JSON.stringify(c2));
  const pdf = await p.evaluate(async (id) => { const r = await DE.pdf.exportPdf('gv', false, { noSave: true }); const host = document.createElement('div'); host.innerHTML = r.html; const el = host.querySelector('[data-fig="' + id + '"]'); return el ? { align: el.style.textAlign, w: el.querySelector('.de-figbox').style.width, pdf: r.blob.size } : null; }, chop.id);
  check('F-B4 Bản PDF: hình rộng đúng 50 % vùng chữ, sát lề phải', !!pdf && pdf.align === 'right' && pdf.w === '50%' && pdf.pdf > 1000, JSON.stringify(pdf));
  // kéo tay nắm góc để đổi cỡ: một lần kéo = một bước hoàn tác
  const hd = await p.evaluate(() => { const h = document.querySelector('.de-figsel [data-h="sw"]'); const r = h.getBoundingClientRect(); return { x: r.left + 6, y: r.top + 6 }; });
  await dragMouse(hd, { x: hd.x - 60, y: hd.y + 10 }, 6);
  const c3 = await p.evaluate((id) => DE_LOGIC.findFigure(DE.doc(), id).fig.width, chop.id);
  await p.evaluate(() => DE.undo()); await sleep(150);
  const c4 = await p.evaluate((id) => DE_LOGIC.findFigure(DE.doc(), id).fig.width, chop.id);
  check('F-B4 Kéo tay nắm góc: bề rộng đổi liên tục, làm tròn 1 %, một lần kéo = một bước hoàn tác', c3 > 0.5 && c3 <= 1 && Math.round(c3 * 100) === c3 * 100 && c4 === 0.5, c3 + ' / ' + c4);
  // phím mũi tên đổi căn lề, Delete xóa
  await p.evaluate((id) => DE.figure.select(id), chop.id); await sleep(100);
  await p.keyboard.press('ArrowLeft'); await sleep(150);
  check('F-B4 Phím ← đổi căn lề (phải → giữa)', (await p.evaluate((id) => DE_LOGIC.findFigure(DE.doc(), id).fig.align, chop.id)) === 'center');
  // ===== F-B5: ngắt liên kết → sửa bảng không đổi hình =====
  await p.click('.de-figbar [data-fx="unlink"]'); await sleep(200);
  const before = await p.evaluate((id) => { const r = DE_LOGIC.findFigure(DE.doc(), id); return DE.doc().assets[r.fig.assetId]; }, chop.id);
  await tp.evaluate(() => { const r = document.getElementById('solidLab'); r.value = '30'; r.dispatchEvent(new Event('input')); }); await sleep(1000);
  const after2 = await p.evaluate((id) => { const r = DE_LOGIC.findFigure(DE.doc(), id); return { a: DE.doc().assets[r.fig.assetId], link: r.fig.source.link }; }, chop.id);
  check('F-B5.3 Ngắt liên kết rồi sửa bảng → hình trong đề không đổi', after2.a === before && after2.link === 'snapshot');
  // Mở lại để sửa (ToánPad dựng lại đúng trạng thái đã lưu trong đề)
  await tp.evaluate(() => { document.getElementById('solidKind').value = 'cube'; document.getElementById('solidKind').dispatchEvent(new Event('change')); }); await sleep(200);
  await p.evaluate((id) => DE.figure.select(id), chop.id); await sleep(100); await p.click('.de-figbar [data-fx="open"]'); await sleep(900);
  const re = await tp.evaluate(() => { const s = TPDE.getScene(); return { kind: s.solid.data.kind, sec: s.solid.data.uf.length, tab: s.tab }; });
  check('F-B5 “Mở lại để sửa”: ToánPad dựng lại đúng hình đã lưu trong đề', re.kind === 'pyr' && re.sec === 1 && re.tab === 'solid', JSON.stringify(re));
  // ===== phiên bản 123: thẻ Hình học của ToánPad =====
  await tp.evaluate(() => { document.querySelector('.tab[data-tab=geo]').click(); }); await sleep(500);
  for (const c of ['A = (0, 0)', 'B = (4, 0)', 'C = (1, 3)', 'ABC']) { await tp.evaluate((c) => { const i = document.getElementById('geoCmd'); i.value = c; document.getElementById('geoGo').click(); }, c); await sleep(80); }
  check('Hình học: có nút “Gửi vào đề” trên bảng vẽ', await tp.evaluate(() => { const b = document.querySelector('#pane-geo .tp-debar'); return !!b && !b.hidden && b.getBoundingClientRect().width > 0; }));
  await p.evaluate((q) => { DE.editor.focusField(q, 'stem', 0); DE.setSel({ blockId: q, field: 'stem' }); }, q3); await sleep(100);
  await tp.click('#pane-geo .tp-deins'); await sleep(1000);
  let geo = await p.evaluate((q) => { const f = DE.doc().blocks.find((x) => x.id === q).figures.slice(-1)[0]; const st = f && f.source.ref.state; return f ? { id: f.id, app: f.source.app, tab: st.tab, n: st.geo && st.geo.data.o.length, names: st.geo && st.geo.data.o.map((o) => o.n).join(','), w: f.width, asset: DE.doc().assets[f.assetId] } : null; }, q3);
  check('Hình học: tam giác ABC vào đề (Câu 3), giữ trạng thái để dựng lại', !!geo && geo.app === 'toanpad' && geo.tab === 'geo' && /A,B,C/.test(geo.names), JSON.stringify(geo && { ...geo, asset: 0 }));
  // kéo tay nắm của thẻ Hình học vào Câu 1
  const nq1g = await p.evaluate((q) => DE.doc().blocks.find((x) => x.id === q).figures.length, q1);
  const hg = await tp.evaluate(() => { const r = document.querySelector('#pane-geo .tp-dedrag').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const to1g = await center('.de-q[data-b="' + q1 + '"] .de-stem');
  const frg = await p.evaluate(() => { const r = document.getElementById('tpFrame').getBoundingClientRect(); return { l: r.left, t: r.top }; });
  const hg2 = { x: frg.l + hg.x, y: frg.t + hg.y };
  await p.mouse.move(hg2.x, hg2.y); await p.mouse.down(); await sleep(500); for (let i = 1; i <= 10; i++) { await p.mouse.move(hg2.x + (to1g.x - hg2.x) * i / 10, hg2.y + (to1g.y - hg2.y) * i / 10); await sleep(40); } await sleep(200); await p.mouse.up(); await sleep(700);
  const g1g = await p.evaluate((q) => DE.doc().blocks.find((x) => x.id === q).figures.slice(-1).map((f) => f.source.ref.state.tab), q1);
  check('Hình học: kéo tay nắm “⤴ Kéo vào đề” thả vào Câu 1', (await p.evaluate((q) => DE.doc().blocks.find((x) => x.id === q).figures.length, q1)) === nq1g + 1 && g1g[0] === 'geo', JSON.stringify(g1g));
  // sửa hình trên bảng (thêm điểm D) → hình trong đề cập nhật
  await tp.evaluate(() => { const i = document.getElementById('geoCmd'); i.value = 'D = (2, -2)'; document.getElementById('geoGo').click(); });
  let gu = null; for (let i = 0; i < 20; i++) { await sleep(100); gu = await p.evaluate((id) => { const r = DE_LOGIC.findFigure(DE.doc(), id); return { w: r.fig.width, asset: DE.doc().assets[r.fig.assetId], names: r.fig.source.ref.state.geo.data.o.map((o) => o.n).join(',') }; }, geo.id); if (gu.asset !== geo.asset) break; }
  // hình kéo vào Câu 1 sau cùng là hình liên kết đang theo dõi; hình ở Câu 3 giữ ảnh cũ – lấy hình mới nhất
  const gl = await p.evaluate((q) => { const f = DE.doc().blocks.find((x) => x.id === q).figures.slice(-1)[0]; return { id: f.id, names: f.source.ref.state.geo.data.o.map((o) => o.n).join(',') }; }, q1);
  check('Hình học: thêm điểm D trên bảng → hình liên kết trong đề cập nhật', /D/.test(gl.names), JSON.stringify({ gl, gu: { names: gu.names } }));
  // Mở lại để sửa hình ở Câu 3 (chỉ A, B, C): bảng dựng lại hình đó, Hoàn tác lấy lại hình có D
  await p.evaluate((id) => DE.figure.select(id), geo.id); await sleep(100); await p.click('.de-figbar [data-fx="open"]'); await sleep(900);
  const rg = await tp.evaluate(() => { const s = TPDE.getScene(); return { tab: s.tab, names: s.geo.data.o.map((o) => o.n).join(',') }; });
  check('Hình học: “Mở lại để sửa” dựng lại đúng hình đã lưu trong đề', rg.tab === 'geo' && /A,B,C/.test(rg.names) && !/D/.test(rg.names), JSON.stringify(rg));
  await tp.click('#geoUndo'); await sleep(300);
  const ug = await tp.evaluate(() => TPDE.getScene().geo.data.o.map((o) => o.n).join(','));
  check('Hình học: Hoàn tác sau “Mở lại để sửa” lấy lại hình đang có trên bảng (có D)', /D/.test(ug), ug);
  // ===== F-B5.2: xóa đối tượng gốc NoteMath → hình còn, nhãn “Hình không còn liên kết” =====
  await p.click('#deBoard [data-board="notemath"]'); await p.waitForTimeout(800);
  await p.evaluate(() => { NOTEMATH.app.registry.commands.execute('edit.select', ['o_tri']); NOTEMATH.app.registry.commands.execute('edit.delete'); }); await sleep(1100);
  const lost = await figs(); const nmF = lost.filter((x) => x.app === 'notemath');
  check('F-B5.2 Xóa đối tượng gốc → hình trong đề vẫn còn, có nhãn “Hình không còn liên kết”', nmF.length >= 3 && nmF.every((x) => x.lost && x.asset) && (await p.evaluate(() => document.querySelectorAll('.de-figlost').length)) >= 3, JSON.stringify(nmF.map((x) => x.lost)));
  // Delete xóa hình đang chọn
  const nAll = lost.length; await p.evaluate((id) => DE.figure.select(id), nmF[0].id); await sleep(100); await p.keyboard.press('Delete'); await sleep(200);
  check('F-B4 Phím Delete xóa hình đang chọn', (await figs()).length === nAll - 1);
  // kéo hình đang chọn để chuyển chỗ (thả vào đề bài Câu 2)
  const mv = nmF[1].id; await p.evaluate((id) => DE.figure.select(id), mv); await sleep(150);
  const fm = await p.evaluate((id) => { const e = document.querySelector('[data-fig="' + id + '"] img'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, mv);
  const to2 = await p.evaluate((q) => { const r = document.querySelector('.de-q[data-b="' + q + '"] .de-stem').getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 }; }, q2);
  await dragMouse(fm, to2, 10);
  check('F-B4 Kéo hình đang chọn thả vào câu khác để chuyển chỗ', await p.evaluate(([id, q]) => DE.doc().blocks.find((x) => x.id === q).figures.some((f) => f.id === id), [mv, q2]));
  // ===== màn hình hẹp: hai thẻ Bảng / Đề =====
  await p.setViewportSize({ width: 820, height: 1000 }); await sleep(500);
  const nar = await p.evaluate(() => ({ tabs: getComputedStyle(document.getElementById('deSplitTabs')).display !== 'none', board: getComputedStyle(document.getElementById('v-notemath')).display, exam: getComputedStyle(document.getElementById('v-soan-de')).display }));
  check('F-B1 Màn hình hẹp hơn 900 px: hai thẻ Bảng / Đề, mỗi lúc một bên', nar.tabs && (nar.board === 'none') !== (nar.exam === 'none'), JSON.stringify(nar));
  await p.click('#deSplitTabs [data-dt="board"]'); await sleep(300);
  check('F-B1 Thẻ Bảng hiện NoteMath, ẩn đề', await p.evaluate(() => getComputedStyle(document.getElementById('v-soan-de')).display === 'none' && getComputedStyle(document.getElementById('v-notemath')).display !== 'none'));
  await p.setViewportSize({ width: 1600, height: 1000 }); await sleep(300);
  // tắt chế độ song song
  await p.click('#deSplit'); await sleep(400);
  check('Tắt Bảng ⇄ Đề: trở lại trình soạn toàn trang, NoteMath ẩn', await p.evaluate(() => !document.getElementById('main').classList.contains('de-split') && document.getElementById('v-notemath').hidden));
  check('Đề vẫn hợp lệ (quy tắc bất biến), không lỗi JavaScript', (await p.evaluate(() => DE.validate().length)) === 0 && errs.length === 0, errs.join(' | '));
  await b.close(); srv.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); srv.close(); process.exit(1); });
