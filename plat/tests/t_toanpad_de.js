// ToánPad – giai đoạn D của Soạn đề (docs/soan-de/DAC-TA.md): F-D1 tô mặt, F-D2 trung điểm / điểm chia theo cạnh,
// F-D3 cỡ tên điểm, F-D4 getScene / setScene (dựng lại giống hệt, sai lệch điểm ảnh < 1 %). Chạy: node tests/t_toanpad_de.js
const { chromium } = require('playwright');
const path = require('path');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } }); await p.addInitScript(() => { try { localStorage.setItem('toanpad.ui.expand', '1'); } catch (e) {} }); /* bố cục cũ */ const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p.goto('file://' + path.resolve('dist/toanpad.html')); await p.waitForTimeout(800);
  await p.click('.tab[data-tab=solid]'); await p.waitForTimeout(300);
  await p.selectOption('#solidKind', 'pyr'); await p.waitForTimeout(200);
  const tool = async (k) => { await p.evaluate((k) => { const b = document.querySelector('#solidGroups [data-sg="' + ({ mid: 'pt', div: 'pt', paint: 'fc' })[k] + '"]'); b && b.click(); }, k); await p.click('#solidTools [data-st="' + k + '"]'); await p.waitForTimeout(80); };
  // F-D2: trung điểm bằng cách bấm một cạnh (SA)
  await tool('mid');
  const edge = await p.evaluate(() => { const names = {}; document.querySelectorAll('#solidSvg [data-e]').forEach((l) => { names[l.dataset.e] = 1; }); return Object.keys(names); });
  check('Trung điểm: các cạnh của khối bấm được khi dùng công cụ', edge.length >= 8, String(edge.length));
  const sa = await p.evaluate(() => { const M = {}; document.querySelectorAll('#solidSvg text').forEach(() => {}); return [...document.querySelectorAll('#solidSvg [data-e]')].map((l) => l.dataset.e); });
  const clickEdge = async (k) => { const box = await p.evaluate((k) => { const l = document.querySelector('#solidSvg [data-e="' + k + '"]'); const r = l.getBoundingClientRect(); const x1 = +l.getAttribute('x1'), y1 = +l.getAttribute('y1'), x2 = +l.getAttribute('x2'), y2 = +l.getAttribute('y2'); const svg = l.ownerSVGElement.getBoundingClientRect(), s = svg.width / 600; return { x: svg.left + (x1 + x2) / 2 * s, y: svg.top + (y1 + y2) / 2 * s }; }, k); await p.mouse.click(box.x, box.y); await p.waitForTimeout(120); };
  const before = await p.evaluate(() => document.querySelectorAll('#solidSvg circle.v.up').length);
  await clickEdge(sa[0]);
  const mid = await p.evaluate(() => ({ n: document.querySelectorAll('#solidSvg circle.v.up').length, names: [...document.querySelectorAll('#solidSvg text.upt')].map((t) => t.textContent) }));
  check('Trung điểm: bấm một cạnh tạo điểm mới, tự đặt tên chữ cái chưa dùng', mid.n === before + 1 && /^[MNPQ]/.test(mid.names[mid.names.length - 1] || ''), JSON.stringify(mid));
  // Điểm chia theo tỉ số k = 2/3 trên cạnh
  await tool('div'); await p.fill('#solidK', '2/3'); await clickEdge(sa[1]);
  const dv = await p.evaluate(() => (document.getElementById('solidList').innerText.match(/k = [^\n]*/) || [''])[0]);
  check('Điểm chia theo tỉ số: k = 2/3 trên một cạnh', /k = 2\/3|k = 0,667/.test(dv), dv);
  // F-D1: tô mặt, mặt bị khuất chọn được trong danh sách
  await tool('paint');
  const faces = await p.evaluate(() => [...document.querySelectorAll('#solidPaint [data-pfl]')].map((b) => b.textContent));
  check('Tô mặt: danh sách mặt kèm tên, ví dụ (SAB), (ABCD)', faces.some((f) => /^\(S[A-D]{2}\)$/.test(f)) && faces.some((f) => /^\([A-D]{4}\)$/.test(f)), faces.join(' '));
  await p.click('#solidPaint [data-pc="1"]');
  const base = faces.find((f) => /^\([A-D]{4}\)$/.test(f));
  await p.click('#solidPaint [data-pfl]:text-is("' + base + '")');
  const pa = await p.evaluate(() => [...document.querySelectorAll('#solidSvg .paintf')].map((x) => x.getAttribute('style')));
  check('Tô mặt: mặt đáy (khuất) được tô, nhạt hơn mặt thấy', pa.length === 1 && /fill-opacity:0\.18/.test(pa[0]), JSON.stringify(pa));
  // bấm trực tiếp vào một mặt bên đang thấy
  const fhit = await p.evaluate(() => { const hs = [...document.querySelectorAll('#solidSvg [data-pf]')]; const h = hs[hs.length - 1]; const r = h.getBoundingClientRect(); return { key: h.dataset.pf, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.click(fhit.x, fhit.y); await p.waitForTimeout(100);
  const pa2 = await p.evaluate(() => [...document.querySelectorAll('#solidSvg .paintf')].map((x) => x.getAttribute('style')));
  check('Tô mặt: bấm vào mặt bên đang thấy để tô (độ trong 35 %)', pa2.length === 2 && pa2.some((s) => /fill-opacity:0\.35/.test(s)), JSON.stringify(pa2));
  await p.mouse.click(fhit.x, fhit.y); await p.waitForTimeout(100);
  check('Tô mặt: bấm lại thì bỏ tô', (await p.evaluate(() => document.querySelectorAll('#solidSvg .paintf').length)) === 1);
  // F-D3: cỡ tên điểm cho cả hình và cho từng điểm
  await p.evaluate(() => { const r = document.getElementById('solidLab'); r.value = '24'; r.dispatchEvent(new Event('input')); });
  const fz = await p.evaluate(() => [...document.querySelectorAll('#solidSvg text')].filter((t) => !t.classList.contains('axx')).map((t) => t.style.fontSize));
  check('Cỡ tên điểm 24 px cho cả hình', fz.length > 4 && fz.every((s) => s === '24px'), JSON.stringify(fz));
  // F-D4: getScene → setScene dựng lại giống hệt (so điểm ảnh)
  const shot = async () => p.evaluate(async () => { const svg = document.getElementById('solidSvg'); const r = await window.TPSnapshot ? null : null; return svg.innerHTML.length; });
  const raster = () => p.locator('#solidSvg').screenshot();
  await p.click('#solidTools [data-st="paint"]'); await tool('mid'); await p.evaluate(() => { document.querySelector('#solidBar [data-st="sel"], #solidTools [data-st="sel"]'); });
  await p.evaluate(() => { const b = document.querySelector('[data-st="sel"]'); b && b.click(); });
  await p.waitForTimeout(100);
  const st = await p.evaluate(() => JSON.stringify(TPDE.getScene()));
  const img1 = await raster();
  await p.selectOption('#solidKind', 'cube'); await p.evaluate(() => { const r = document.getElementById('solidLab'); r.value = '15'; r.dispatchEvent(new Event('input')); }); await p.waitForTimeout(150);
  const img2 = await raster();
  await p.evaluate((s) => TPDE.setScene(JSON.parse(s)), st); await p.waitForTimeout(200);
  const img3 = await raster();
  const diff = await p.evaluate(async ([a, b]) => { const load = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + u; });
    const [A, B] = await Promise.all([load(a), load(b)]); if (A.width !== B.width || A.height !== B.height) return 1; const c = document.createElement('canvas'); c.width = A.width; c.height = A.height; const g = c.getContext('2d');
    g.drawImage(A, 0, 0); const da = g.getImageData(0, 0, c.width, c.height).data; g.clearRect(0, 0, c.width, c.height); g.drawImage(B, 0, 0); const db = g.getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 30) n++; return n / (da.length / 4); }, [img1.toString('base64'), img3.toString('base64')]);
  const diff2 = await p.evaluate(async ([a, b]) => a === b ? 0 : 1, [img1.toString('base64'), img2.toString('base64')]);
  check('setScene(getScene()): dựng lại giống hệt (sai lệch < 1 % điểm ảnh)', diff < 0.01 && diff2 === 1, 'lệch ' + (diff * 100).toFixed(2) + ' %');
  const sc = JSON.parse(st);
  check('Trạng thái có version, thẻ, hình khối, điểm, mặt tô, cỡ tên, góc xoay', sc.version === 1 && sc.tab === 'solid' && sc.solid.data.kind === 'pyr' && sc.solid.data.up.length === 2 && Object.keys(sc.solid.data.paint).length === 1 && sc.solid.data.lab === 24 && isFinite(sc.solid.yaw), st.slice(0, 200));
  // đồ thị: biểu thức và khung nhìn
  await p.click('.tab[data-tab=graph]'); await p.waitForTimeout(300);
  await p.evaluate(() => { const i = document.querySelector('#flist input[type=text]'); i.value = 'x^3-3x'; i.dispatchEvent(new Event('change')); });
  const gs = await p.evaluate(() => TPDE.getScene());
  await p.evaluate(() => { const i = document.querySelector('#flist input[type=text]'); i.value = 'sin(x)'; i.dispatchEvent(new Event('change')); });
  await p.evaluate((s) => TPDE.setScene(s), gs); await p.waitForTimeout(150);
  const gv = await p.evaluate(() => document.querySelector('#flist input[type=text]').value);
  check('Đồ thị: getScene / setScene giữ biểu thức và khung nhìn', gs.graph.funcs[0].expr === 'x^3-3x' && gv === 'x^3-3x' && gs.graph.view && isFinite(gs.graph.view.x0), JSON.stringify(gs.graph).slice(0, 160));
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
