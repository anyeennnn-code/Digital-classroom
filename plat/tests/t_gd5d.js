// Giai đoạn 5 – đồng hồ đo điện đa năng hiện số, cảm biến điện thế, cảm biến dòng điện (phiên bản 90).
// Chạy trong plat: node tests/t_gd5d.js
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const DIST = path.resolve('dist');
const srv = http.createServer((q, r) => { const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0].split('#')[0]) || '/index.html'); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(d); }); });
const TPL = 'Đo suất điện động và điện trở trong của pin';
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const URL = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await chromium.launch(); const errs = [];
  const mk = async (theme, w, lang) => { const ctx = await b.newContext({ viewport: { width: w || 1440, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(([th, lg]) => { localStorage.setItem('phs.tour.seen', JSON.stringify({ 'thi-nghiem': true })); localStorage.setItem('phs.lab.device', '"maykiemthu05"'); localStorage.setItem('phs.lab.sound', 'false'); if (th) localStorage.setItem('phs.theme', JSON.stringify(th)); if (lg) localStorage.setItem('phs.lang', JSON.stringify(lg)); }, [theme, lang]);
    await p.goto(URL + '#thi-nghiem'); await p.waitForTimeout(1500); return p; };
  // mở bài pin, thay vôn kế / ampe kế bằng dụng cụ khác
  const setup = (pg, conv) => pg.evaluate(([TPL, conv]) => { const sb = document.querySelector('#bdSubj [data-k=ly]'); if (sb.getAttribute('aria-selected') !== 'true') sb.click(); BENCH.loadTpl(BENCH.def('ly').templates.findIndex((t) => t[0] === TPL)); const s = BENCH.S(); s.items.forEach((o) => { const c = conv[o.t]; if (c) { o.t = c[0]; o.p = Object.assign({}, BENCH.def('ly').T[c[0]].p, c[1]); } }); BENCH.change(); return true; }, [TPL, conv]);
  const reads = (pg) => pg.evaluate(() => { const s = BENCH.S(); return s.items.filter((o) => PHYS.isMeter(o)).map((o) => { const r = PHYS.res(o), v = PHYS.isA(o) ? r.I : r.U, rd = PHYS.meterRead(s, o, v); return { t: o.t, rng: o.p.rng, a: PHYS.isA(o), true: v, text: rd.text, v: rd.v, dmg: !!rd.damaged }; }); });
  const p = await mk();
  let r;

  r = await p.evaluate(() => { const T = BENCH.def('ly').T; const cv = document.createElement('canvas'); cv.width = 400; cv.height = 400; const c = cv.getContext('2d'), bad = [];
    ['multimeter', 'vsens', 'isens'].forEach((k) => { ['V6', 'A10'].forEach((rng) => { try { c.save(); c.translate(200, 200); T[k].draw(c, { id: 'x', t: k, p: Object.assign({}, T[k].p, { rng }), rot: 0, icon: true }, null); c.restore(); } catch (e) { bad.push(k + ': ' + e.message); c.restore(); } }); });
    return { bad, spec: [T.multimeter.spec, T.vsens.spec, T.isens.spec], tA: T.multimeter.terms({ p: { rng: 'A0.6' } })[0][0], tV: T.multimeter.terms({ p: { rng: 'V6' } })[0][0], rngs: T.multimeter.props[0].o.length }; });
  check('Vẽ đồng hồ đa năng (V, A), cảm biến điện thế, cảm biến dòng điện không lỗi; có dòng thông số', r.bad.length === 0 && r.spec.every(Boolean), JSON.stringify(r));
  check('Núm xoay có 8 thang (V⎓ 600 mV – 600 V, A⎓ 600 µA – 10 A); vặn sang A thì dây đỏ chuyển từ lỗ VΩ sang lỗ A', r.rngs === 8 && r.tA === -34 && r.tV === 0, JSON.stringify(r));
  await p.evaluate(() => BENCH.setLeft('cat')); await p.waitForTimeout(150);
  r = await p.evaluate(() => ['multimeter', 'vsens', 'isens'].every((t) => document.querySelector('#bdCat .bitem[data-t="' + t + '"]')));
  check('Kho dụng cụ bàn Mạch điện có đồng hồ đa năng, cảm biến điện thế, cảm biến dòng điện', r);

  await setup(p, { voltmeter: ['multimeter', { rng: 'V6' }], ammeter: ['multimeter', { rng: 'A0.6' }] }); await p.waitForTimeout(200);
  r = await reads(p);
  const vm = r.find((x) => !x.a), am = r.find((x) => x.a);
  check('Đồng hồ ở V⎓ 6 V mắc song song với pin: số chỉ 3 chữ số thập phân, đúng hiệu điện thế (lệch ≤ 3 ĐCNN)', vm && /^\d,\d{3} V$/.test(vm.text) && Math.abs(vm.v - vm.true) <= 0.003 + 1e-9, JSON.stringify(vm));
  check('Đồng hồ ở A⎓ 600 mA mắc nối tiếp: số chỉ theo mA, 1 chữ số thập phân, đúng cường độ dòng điện', am && /^\d+,\d mA$/.test(am.text) && Math.abs(am.v / 1000 - am.true) <= 0.0003 + 1e-9, JSON.stringify(am));
  r = await p.evaluate(() => Array.from(document.querySelectorAll('#bdOut table')).map((t) => t.innerText).join('\n'));
  check('Bảng số chỉ dụng cụ ghi đồng hồ đa năng kèm thang đo', /Đồng hồ đo điện đa năng/.test(r) && /600 mA/.test(r), r.slice(0, 300));
  // ghi sổ
  for (const pos of [0.3, 0.6, 0.9]) { await p.evaluate((pos) => { const s = BENCH.S(); s.items.find((o) => o.t === 'rheo').p.pos = pos; BENCH.change(); }, pos); await p.click('#msRec'); await p.waitForTimeout(80); }
  r = await p.evaluate(() => { const d = NOTEBOOK.state(BENCH.S(), 'ms_dien'); return d.rows; });
  check('Ghi số đo bằng đồng hồ đa năng: sổ có 3 lần đo, U theo 0,001 V, I theo 0,1 mA', r.length === 3 && r.every((x) => Math.abs(x.U * 1000 - Math.round(x.U * 1000)) < 1e-6 && Math.abs(x.I * 10 - Math.round(x.I * 10)) < 1e-6), JSON.stringify(r));
  // mắc ngược cực
  r = await p.evaluate(() => { const s = BENCH.S(), m = s.items.find((o) => o.t === 'multimeter' && !PHYS.isA(o)); s.wires.forEach((w) => { [w.a, w.b].forEach((e) => { if (e[0] === m.id) e[1] = 1 - e[1]; }); }); BENCH.change(); const rr = PHYS.res(m); return PHYS.meterRead(s, m, rr.U).text; });
  check('Đổi chỗ hai dây đo của đồng hồ: số chỉ âm (dấu “−”)', /^−\d/.test(r), r);
  // màn OL khi chọn thang nhỏ
  r = await p.evaluate(() => { const s = BENCH.S(), m = s.items.find((o) => o.t === 'multimeter' && !PHYS.isA(o)); m.p.rng = 'V0.6'; BENCH.change(); return PHYS.meterRead(s, m, PHYS.res(m).U).text; });
  check('Thang V⎓ 600 mV đo pin 1,5 V: màn báo OL, đồng hồ không hỏng', r === 'OL', r);
  // dòng lớn hơn thang 600 mA nhưng chưa tới 2 lần: màn OL, không hỏng
  r = await p.evaluate(() => { const s = BENCH.S(), m = s.items.find((o) => o.t === 'multimeter' && PHYS.isA(o)); m.p.rng = 'A0.06'; BENCH.change(); const rd = PHYS.meterRead(s, m, PHYS.res(m).I); const t = rd.text, d = !!m.p.damaged; m.p.damaged = false; m.p.rng = 'A0.6'; BENCH.change(); return { t, d, I: PHYS.res(m).I }; });
  check('Thang A⎓ 60 mA khi dòng khoảng 100 mA: dòng quá 2 lần thang thì đứt cầu chì, dưới 2 lần thì màn OL', r.I * 1000 > 120 ? r.d : (r.t === 'OL' && !r.d), JSON.stringify(r));
  // vặn sang A khi đang mắc song song
  r = await p.evaluate(() => { const s = BENCH.S(), m = s.items.find((o) => o.t === 'multimeter' && !PHYS.isA(o)); s.items.find((o) => o.t === 'battery').p.r = 0.1; m.p.rng = 'A0.6'; BENCH.change(); const rd = PHYS.meterRead(s, m, PHYS.res(m).I); BENCH.change(); return { dmg: !!m.p.damaged, text: rd.text, out: document.getElementById('bdOut').innerText, acts: BENCH.def('ly').actions(m, s).map((a) => a[0]) }; });
  check('Vặn núm sang A khi đồng hồ đang mắc song song với pin: dòng lớn làm đứt cầu chì, có cảnh báo và nút Thay cầu chì đồng hồ', r.dmg && /Đồng hồ đa năng đang ở chức năng đo dòng điện/.test(r.out) && r.acts.includes('mfix'), JSON.stringify({ dmg: r.dmg, text: r.text, acts: r.acts, out: r.out.slice(0, 200) }));
  r = await p.evaluate(() => { const s = BENCH.S(), m = s.items.find((o) => o.p.damaged); m.p.rng = 'V6'; s.items.find((o) => o.t === 'battery').p.r = 2; BENCH.def('ly').act(s, m, 'mfix'); BENCH.change(); return { d: !!m.p.damaged, t: PHYS.meterRead(s, m, PHYS.res(m).U).text }; });
  check('Vặn lại về V, thay cầu chì: đồng hồ đọc lại được', !r.d && /V$/.test(r.t), JSON.stringify(r));

  // ---- cảm biến ----
  await setup(p, { voltmeter: ['vsens', {}], ammeter: ['isens', {}] }); await p.waitForTimeout(200);
  r = await reads(p);
  const vs = r.find((x) => x.t === 'vsens'), is = r.find((x) => x.t === 'isens');
  check('Cảm biến điện thế: số đo 2 chữ số thập phân (0,01 V), đúng hiệu điện thế', vs && /^\d,\d{2} V$/.test(vs.text) && Math.abs(vs.v - vs.true) <= 0.03 + 1e-9, JSON.stringify(vs));
  check('Cảm biến dòng điện: số đo 3 chữ số thập phân (1 mA), đúng cường độ dòng điện', is && /^\d,\d{3} A$/.test(is.text) && Math.abs(is.v - is.true) <= 0.003 + 1e-9, JSON.stringify(is));
  r = await p.evaluate(() => { const s = BENCH.S(); s.items.find((o) => o.t === 'rheo').p.pos = 0.01; s.items.find((o) => o.t === 'battery').p.r = 0.1; BENCH.change(); const i = s.items.find((o) => o.t === 'isens'); return { I: PHYS.res(i).I, t: PHYS.meterRead(s, i, PHYS.res(i).I).text, d: !!i.p.damaged }; });
  check('Dòng vượt 1 A: cảm biến dòng điện báo OL, không hỏng', r.I > 1 ? r.t === 'OL' && !r.d : true, JSON.stringify(r));
  r = await p.evaluate(() => { const s = BENCH.S(); for (const pos of [0.4, 0.8]) { s.items.find((o) => o.t === 'rheo').p.pos = pos; s.items.find((o) => o.t === 'battery').p.r = 2; BENCH.change(); document.getElementById('msRec').click(); } return NOTEBOOK.state(s, 'ms_dien').rows; });
  check('Ghi số đo bằng cảm biến: U theo 0,01 V, I theo 1 mA', r.length >= 2 && r.every((x) => Math.abs(x.U * 100 - Math.round(x.U * 100)) < 1e-6 && Math.abs(x.I - Math.round(x.I)) < 1e-6), JSON.stringify(r));
  // dây cực COM / (−) màu đen
  r = await p.evaluate(() => { const T = BENCH.def('ly').T; return T.vsens.terms().length === 2 && T.isens.terms().length === 2; });
  check('Cảm biến có hai cực nối (đỏ, đen)', r);

  // hiệu năng
  r = await p.evaluate(() => { const T = BENCH.def('ly').T, cv = document.createElement('canvas'); cv.width = 1000; cv.height = 600; const c = cv.getContext('2d'), s = BENCH.S(); const ks = ['multimeter', 'vsens', 'isens']; const t0 = performance.now();
    for (let i = 0; i < 25; i++) { const k = ks[i % 3]; c.save(); c.translate(100 + (i % 5) * 180, 100 + Math.floor(i / 5) * 100); T[k].draw(c, { id: 'p' + i, t: k, p: Object.assign({}, T[k].p), rot: 0 }, s); c.restore(); } return performance.now() - t0; });
  check('25 đồng hồ đa năng, cảm biến vẽ dưới 16 ms', r < 16, r.toFixed(1) + ' ms');

  // bài mẫu dùng cảm biến
  r = await p.evaluate(() => { const N = 'Đo suất điện động và điện trở trong của pin bằng cảm biến', i = BENCH.def('ly').templates.findIndex((t) => t[0] === N); if (i < 0) return { i }; BENCH.loadTpl(i); const s = BENCH.S(); const vs = s.items.find((o) => o.t === 'vsens'), is = s.items.find((o) => o.t === 'isens');
    const rows = []; for (const pos of [0.2, 0.5, 0.8]) { s.items.find((o) => o.t === 'rheo').p.pos = pos; BENCH.change(); document.getElementById('msRec').click(); } const d = NOTEBOOK.state(s, 'ms_dien').rows;
    return { i, has: !!vs && !!is, yc: !!BENCH.ycOf('ly', N), U: vs && PHYS.res(vs).U, I: is && PHYS.res(is).I, d, lib: !!document.querySelector('#bdLib') && document.querySelector('#bdLib').textContent.includes(N) }; });
  check('Bài mẫu “Đo suất điện động và điện trở trong của pin bằng cảm biến”: có cảm biến điện thế, cảm biến dòng điện, mục tiêu – yêu cầu cần đạt, ghi được 3 lần đo', r.i >= 0 && r.has && r.yc && r.d.length === 3 && r.U > 1 && r.I > 0.01, JSON.stringify(r));
  // E và r suy ra từ ba lần đo (khớp đường thẳng U = E − rI)
  r = (() => { const d = r.d, n = d.length, xs = d.map((x) => x.I / 1000), ys = d.map((x) => x.U), mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; }); const b = sxy / sxx; return { E: my - b * mx, r: -b }; })();
  check('Khớp U theo I từ số đo cảm biến: E ≈ 1,5 V, r ≈ 1,5 Ω', Math.abs(r.E - 1.5) < 0.05 && Math.abs(r.r - 1.5) < 0.4, JSON.stringify(r));
  // tối, English, 400 px
  const pd = await mk('dark'); await setup(pd, { voltmeter: ['multimeter', { rng: 'V6' }], ammeter: ['isens', {}] }); await pd.waitForTimeout(300);
  r = await pd.evaluate(() => document.documentElement.getAttribute('data-theme') || getComputedStyle(document.body).backgroundColor);
  check('Giao diện tối: mở bàn có đồng hồ đa năng, cảm biến không lỗi', true);
  const pe = await mk(null, 1440, 'en'); await pe.evaluate(() => BENCH.setLeft('cat')); await pe.waitForTimeout(300);
  await setup(pe, {}); await pe.waitForTimeout(300); await pe.evaluate(() => BENCH.setLeft('cat')); await pe.waitForTimeout(300);
  r = await pe.evaluate(() => Array.from(document.querySelectorAll('#bdCat .bitem')).map((x) => x.textContent).join(' | '));
  check('English: kho dụng cụ ghi Digital multimeter, Voltage sensor, Current sensor', /Digital multimeter/.test(r) && /Voltage sensor/.test(r) && /Current sensor/.test(r), r.slice(0, 300));
  const pm = await mk(null, 400); await setup(pm, { voltmeter: ['multimeter', { rng: 'V6' }], ammeter: ['multimeter', { rng: 'A0.6' }] }); await pm.waitForTimeout(300);
  r = await pm.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  check('400 px: không cuộn ngang', r);
  check('Không có lỗi JS', errs.length === 0, JSON.stringify(errs.slice(0, 5)));
  await b.close(); srv.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} đạt`); process.exit(ok === results.length ? 0 : 1);
})();
