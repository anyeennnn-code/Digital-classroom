// Giai đoạn 5, đợt 2 – thông số dụng cụ theo TT38/2021 (KHTN THCS), TT39/2021 (Vật lí, Hóa học THPT); vẽ lại bóng đèn, biến trở, công tắc,
// đèn laser, khối bán trụ, thước đo góc tròn, xi lanh; mặt bàn thí nghiệm. Bảng đối chiếu: docs/thi-nghiem/THONG-SO-THIET-BI.md.
// Chạy trong plat: node tests/t_gd5b.js
const KHO = require('./_kho.js');
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const DIST = path.resolve('dist');
const srv = http.createServer((q, r) => { const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0].split('#')[0]) || '/index.html'); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const URL = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await chromium.launch(); const errs = [];
  const mk = async (theme, w, lang) => { const ctx = await b.newContext({ viewport: { width: w || 1440, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(([th, lg]) => { localStorage.setItem('phs.tour.seen', JSON.stringify({ 'thi-nghiem': true })); localStorage.setItem('phs.lab.device', '"maykiemthu05"'); localStorage.setItem('phs.lab.sound', 'false'); if (th) localStorage.setItem('phs.theme', JSON.stringify(th)); if (lg) localStorage.setItem('phs.lang', JSON.stringify(lg)); }, [theme, lang]);
    await p.goto(URL + '#thi-nghiem'); await p.waitForTimeout(1500); return p; };
  const open = (pg, subj, name) => pg.evaluate(([subj, name]) => { const sb = document.querySelector(`#bdSubj [data-k=${subj}]`); if (sb.getAttribute('aria-selected') !== 'true') sb.click(); const i = BENCH.def(subj).templates.findIndex((t) => t[0] === name); BENCH.loadTpl(i); return i; }, [subj, name]);
  const p = await mk();
  let r;

  // ---- thông số theo thông tư ----
  r = await p.evaluate(() => ({ th: MEAS.LIB.thermo.range, bal: MEAS.LIB.bal.range[1], mg: MEAS.LIB.balmg.range[1], pg: MEAS.LIB.pgauge.range[1], f: [MEAS.LIB.force.range[1], MEAS.LIB.force.div] }));
  check('MEAS: nhiệt kế điện tử −20 – 110 °C, cân 240 g, áp kế 0 – 250 kPa, lực kế 5 N ĐCNN 0,1 N (TT38, TT39)', r.th[0] === -20 && r.th[1] === 110 && r.bal === 240 && r.mg === 240 && r.pg === 250 && r.f[0] === 5 && r.f[1] === 0.1, JSON.stringify(r));
  r = await p.evaluate(() => { const s = { bench: 'z', x: { title_z: 'Bài thử', quiet_z: 1 } }; return [MEAS.r(s, 'timer', 1.23456, 'a').text, MEAS.r(s, 'timer', 12.3456, 'b').text]; });
  check('Đồng hồ đo thời gian hiện số: thang 9,999 s (0,001 s), tự sang thang 99,99 s', /^1,23[45] s$/.test(r[0]) && /^12,3[45] s$/.test(r[1]), JSON.stringify(r));
  r = await p.evaluate(() => ({ a: Object.keys(PHYS.AMR), v: Object.keys(PHYS.VMR), a1: PHYS.AMR['1'], v12: PHYS.VMR['12'], old: PHYS.meterSpec({ t: 'ammeter', p: { rng: '0.6' } }).range[1], oldv: PHYS.meterSpec({ t: 'voltmeter', p: { rng: '15' } }).range[1], defA: BENCH.def('ly').T.ammeter.p.rng, defV: BENCH.def('ly').T.voltmeter.p.rng, E: BENCH.def('ly').T.dcsrc.props[0].max }));
  check('Ampe kế thang 1 A hiện số (1 mA), 3 A kim (thêm 6 mA, 60 mA của đồng hồ đa năng); vôn kế 6 V, 12 V ĐCNN 0,1 V (TT38 mục 22, 23)', r.a.join() === '1,3,0.06,0.006' && r.v.join() === '6,12' && r.a1.div === 0.001 && r.a1.digital && r.v12.div === 0.1 && r.defA === '1' && r.defV === '12', JSON.stringify(r));
  check('Bài đã lưu với thang cũ (0,6 A, 15 V) mở ra thang gần nhất (1 A, 12 V); nguồn một chiều 0 – 24 V (biến áp nguồn)', r.old === 1 && r.oldv === 12 && r.E === 24, JSON.stringify(r));
  r = await p.evaluate(() => { const T = BENCH.def('ly').T; return { f: T.mforce.props.find((x) => x.k === 'tool').o.map((x) => x[0]), t: T.mtherm.props.find((x) => x.k === 'tool').o.map((x) => x[1]), sc: T.mscale.props.find((x) => x.k === 'tool').o.map((x) => x[1]) }; });
  check('Phòng thực hành: lực kế 1 N, 2,5 N, 5 N; nhiệt kế lỏng 0 – 100 °C (1 °C), điện tử −20 – 110 °C; cân điện tử 240 g (TT38 mục 18, 26, 52)', r.f.join() === 'f1,f25,f5' && r.t.some((x) => /0 °C đến 100 °C, ĐCNN 1 °C/.test(x)) && r.t.some((x) => /−20 °C đến 110 °C/.test(x)) && r.sc.some((x) => /240 g/.test(x)), JSON.stringify(r));

  await open(p, 'ly', 'Mạch nối tiếp: đo I và U'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'ammeter'); o.p.rng = '1'; BENCH.change(); const rd = PHYS.meterRead(s, o, PHYS.res(o).I); return { z: LABZOOM.value(o), text: rd.text, tb: Array.from(document.querySelectorAll('#bdOut table tr')).map((tr) => tr.innerText).find((x) => /^Ampe kế/.test(x)) }; });
  check('Ampe kế thang 1 A hiện số: số chỉ 3 chữ số thập phân (1 mA), không có ô Cận cảnh thị sai (dụng cụ hiện số)', r.z === null && /^0,\d{3} A$/.test(r.text) && /hiện số/.test(r.tb || ''), JSON.stringify(r));
  r = await p.evaluate(() => BENCH.def('hoa').T.tflask.spec);
  check('Pipet 10 mL độ chia 0,1 mL (TT39 Hóa học III.1.24 sửa bởi TT26/2023)', /pipette 10 mL, độ chia 0,1 mL/.test(r || ''), r);

  // ---- buret 25 mL ----
  await open(p, 'hoa', 'Chuẩn độ dung dịch NaOH bằng dung dịch HCl'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'burette'); const z = LABZOOM.value(o); return { z: { hi: z.hi, div: z.div }, n: BENCH.def('hoa').T.burette.n, spec: BENCH.def('hoa').T.burette.spec }; });
  check('Buret 25 mL, độ chia 0,05 mL (TT39 Hóa học, bộ dụng cụ phân tích thể tích): tên, dòng thông số, ô Cận cảnh', r.z.hi === 25 && r.z.div === 0.05 && /25 mL/.test(r.n) && /0,05 mL/.test(r.spec), JSON.stringify(r));
  r = await p.evaluate(() => { const s = BENCH.S(); for (let i = 0; i < 40; i++) { const b = document.querySelector('#bdOut [data-ti="1"]'); if (!b) break; b.click(); } return s.x.ti_td.V; });
  check('Thêm quá 25 mL: buret hết dung dịch, số chỉ dừng ở 25 mL', r === 25, String(r));

  // ---- khối lượng riêng: bình chia độ 250 mL, vạch 2 mL ----
  await open(p, 'ly', 'Đo khối lượng riêng bằng cân và bình chia độ'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'dens'); o.p.mat = 'cu'; o.p.V = 32; o.p.on = true; o.p.inCyl = false; BENCH.change(); return document.getElementById('bdOut').innerText; });
  check('Vật đồng cỡ lớn (≈ 285 g) đặt lên cân 240 g: cân báo vượt giới hạn đo (OL), không ra số', /OL/.test(r) && !/28[0-9],\d g/.test(r), r.slice(0, 300));

  // ---- thiết bị vẽ lại đợt 2 ----
  const D2 = ['bulb', 'rheo', 'switch', 'laser', 'half', 'protr', 'syringe'];
  r = await p.evaluate((D2) => { const T = BENCH.def('ly').T; return D2.filter((k) => !(T[k] && T[k].spec)); }, D2);
  check('7 thiết bị đợt 2 có dòng thông số cho kho dụng cụ', r.length === 0, JSON.stringify(r));
  r = await p.evaluate((D2) => { const T = BENCH.def('ly').T, cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; const c = cv.getContext('2d'), bad = []; D2.forEach((k) => { try { c.save(); c.translate(200, 150); T[k].draw(c, { id: 'x' + k, t: k, p: JSON.parse(JSON.stringify(T[k].p || {})), rot: 0, icon: true }, null); c.restore(); } catch (e) { bad.push(k + ': ' + e.message); c.restore(); } }); return bad; }, D2);
  check('Vẽ ảnh thu nhỏ 7 thiết bị không lỗi', r.length === 0, JSON.stringify(r));
  await open(p, 'ly', 'Biến trở điều chỉnh độ sáng đèn'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(); s.items.forEach((o) => { if (o.t === 'switch') o.p.on = true; if (o.t === 'dcsrc') o.p.E = 24; if (o.t === 'rheo') o.p.pos = 0.02; if (o.t === 'bulb') { o.p.Ud = 3; o.p.Pd = 1; } }); BENCH.change(); const bl = s.items.find((o) => o.t === 'bulb'); return { burn: !!(PHYS.res(bl) || {}).burn }; });
  check('Bóng đèn 3 V – 1 W nối nguồn 24 V, biến trở gần 0 Ω: đứt dây tóc (hình có dây tóc gãy)', r.burn, JSON.stringify(r));
  r = await p.evaluate(() => { const T = BENCH.def('ly').T; const t0 = performance.now(); const cv = document.createElement('canvas'); cv.width = 1000; cv.height = 600; const c = cv.getContext('2d'); for (let i = 0; i < 25; i++) { const k = ['bulb', 'rheo', 'switch', 'laser', 'half'][i % 5]; c.save(); c.translate(100 + (i % 5) * 180, 100 + Math.floor(i / 5) * 100); T[k].draw(c, { id: 'p' + i, t: k, p: JSON.parse(JSON.stringify(T[k].p)), rot: 0 }, BENCH.S()); c.restore(); } return performance.now() - t0; });
  check('25 thiết bị đợt 2 vẽ dưới 16 ms', r < 16, r.toFixed(1) + ' ms');

  r = await p.evaluate(() => { const G = BENCH.wireGeom(); return G.length > 0 && G.every((P) => P.length <= 4 && P.every((q, i) => !i || Math.abs(q[0] - P[i - 1][0]) < 1e-9 || Math.abs(q[1] - P[i - 1][1]) < 1e-9)); });
  check('Dây nối cố định: đoạn thẳng hoặc gấp khúc vuông góc (không rủ võng)', r === true, String(r));

  // ---- mặt bàn ----
  const px = async (pg) => pg.evaluate(() => { const cv = document.querySelector('#bdCv') || document.querySelector('#bdMain canvas'); const d = cv.getContext('2d').getImageData(6, 6, 1, 1).data; return [d[0], d[1], d[2]]; });
  await open(p, 'ly', 'Biến trở điều chỉnh độ sáng đèn'); await p.waitForTimeout(300);
  const L = await px(p);
  const pd = await mk('dark'); await open(pd, 'ly', 'Biến trở điều chỉnh độ sáng đèn'); await pd.waitForTimeout(400);
  const Dk = await px(pd);
  check('Mặt bàn: tấm phủ men sáng ở giao diện sáng, epoxy xám than ở giao diện tối (ART.benchTop)', await p.evaluate(() => typeof ART.benchTop === 'function') && L[0] > 215 && L[1] > 215 && (process.env.MOI ? Dk[0] < 90 && Dk[2] < 125 : Dk[0] < 60 && Dk[2] < 70), JSON.stringify([L, Dk]));

  // ---- English ----
  const pe = await mk(null, 1440, 'en'); await open(pe, 'ly', 'Biến trở điều chỉnh độ sáng đèn'); await pe.waitForTimeout(300);
  r = (await KHO(pe)).chu;
  check('English: dòng thông số thiết bị đợt 2 và dụng cụ đo đã dịch', (process.env.MOI ? /Filament lamp on a holder/.test(r) && /0 – 1 A \(digital, 1 mA resolution\)/.test(r) && /DC output 0 – 24 V/.test(r) && !/[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/.test(r) : /Sliding rheostat/.test(r) && /Filament lamp/.test(r) && /Ranges 1 A digital/.test(r) && /DC 0 – 24 V/.test(r)), r.slice(0, 400));

  // ---- 400 px ----
  const pm = await mk(null, 400); await open(pm, 'ly', 'Định luật khúc xạ: đo chiết suất bằng khối bán trụ'); await pm.waitForTimeout(300);
  r = await pm.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  check('400 px: bàn tia sáng không cuộn ngang', r);

  check('Không có lỗi JS', errs.length === 0, JSON.stringify(errs.slice(0, 5)));
  console.log(`${results.filter(Boolean).length}/${results.length} kiểm tra đạt`);
  await b.close(); srv.close(); process.exit(results.every(Boolean) ? 0 : 1);
})();
