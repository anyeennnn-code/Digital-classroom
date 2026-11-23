// Giai đoạn 5, đợt 3–4 – vẽ lại thiết bị Hóa học (thủy tinh, mặt khum, vạch cốc 10 mL, đèn cồn, giá gỗ, lọ có nhãn GHS, bình cầu,
// kẹp gỗ, phễu lọc lọc được hỗn hợp, tủ hút có luật an toàn) và Sinh học (kính hiển vi, lam kính – lamen, máy đo huyết áp, bộ đo thoát hơi nước).
// Chạy trong plat: node tests/t_gd5c.js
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
  const pick = (pg, t) => pg.evaluate((t) => { BENCH.setLeft('cat'); const b = document.querySelector('#bdCat .bitem[data-t="' + t + '"]'); if (!b) return false; const r = b.getBoundingClientRect(); ['pointerdown', 'pointerup'].forEach((ty) => b.dispatchEvent(new PointerEvent(ty, { bubbles: true, clientX: r.x + 5, clientY: r.y + 5, pointerId: 1 }))); return true; }, t);
  const p = await mk();
  let r;

  // ---- Hóa học ----
  await open(p, 'hoa', 'Tính chất của amoniac'); await p.waitForTimeout(300);
  const H2 = ['beaker', 'tube', 'flask', 'rflask', 'lamp', 'rack', 'holder', 'funnel', 'hood', 'HCl', 'NaOH', 'KMnO4', 'CuSO4', 'Zn', 'Cl2w', 'EtOH'];
  r = await p.evaluate((H2) => { const T = BENCH.def('hoa').T, cv = document.createElement('canvas'); cv.width = 500; cv.height = 400; const c = cv.getContext('2d'), bad = []; H2.forEach((k) => { if (!T[k]) { bad.push(k + ': không có'); return; } try { c.save(); c.translate(250, 200); T[k].draw(c, { id: 'x' + k, t: k, p: JSON.parse(JSON.stringify(T[k].p || {})), c: { __vol: 5, AgCl: 1 }, rot: 0, icon: true }, null); c.restore(); } catch (e) { bad.push(k + ': ' + e.message); c.restore(); } }); return bad; }, H2);
  check('Vẽ 16 thiết bị, hóa chất Hóa học (cả bình cầu, kẹp gỗ, phễu lọc, tủ hút) không lỗi', r.length === 0, JSON.stringify(r));
  r = await p.evaluate(() => { const T = BENCH.def('hoa').T; return { hcl: T.HCl.spec, kmno4: T.KMnO4.spec, etoh: T.EtOH && T.EtOH.spec, nacl: T.NaCl.spec, rf: T.rflask.cap, lamp: T.lamp.spec }; });
  check('Lọ hóa chất có nhãn cảnh báo GHS trong dòng thông số (HCl ăn mòn, KMnO₄ chất oxi hóa, etanol dễ cháy; NaCl không cảnh báo); bình cầu 250 mL', /Ăn mòn/.test(r.hcl) && /oxi hóa/.test(r.kmno4) && /Dễ cháy/.test(r.etoh || '') && !r.nacl && r.rf === 250 && /sứ/.test(r.lamp), JSON.stringify(r));
  await p.evaluate(() => BENCH.setLeft('cat')); await p.waitForTimeout(150);
  r = await p.evaluate(() => ['rflask', 'funnel', 'holder', 'hood'].every((t) => document.querySelector('#bdCat .bitem[data-t="' + t + '"]')));
  check('Kho dụng cụ có nhóm Lọc, tủ hút và dụng cụ phụ (bình cầu, phễu lọc, kẹp gỗ, tủ hút)', r);
  // lọc hỗn hợp
  r = await p.evaluate(() => { const s = BENCH.S(); s.items.slice().forEach((o) => { if (o.bench === s.bench) s.items.splice(s.items.indexOf(o), 1); });
    const src = BENCH.addItem(s, 'beaker', 250, 380); src.c = { __vol: 12, AgCl: 0.2, NaNO3: 0.2 }; const f = BENCH.addItem(s, 'funnel', 520, 280); const rc = BENCH.addItem(s, 'beaker', 520, 430); rc.c = {}; BENCH.change();
    const acts = BENCH.def('hoa').actions(f, s).map((a) => a[0]); BENCH.def('hoa').act(s, f, 'filter'); BENCH.change(); return { acts, fun: f.c, rc: rc.c, src: src.c }; });
  check('Phễu lọc: chất rắn không tan (AgCl) nằm lại trên giấy lọc, dung dịch (NaNO₃, nước) chảy xuống cốc hứng', r.acts.includes('filter') && r.fun.AgCl === 0.2 && !r.rc.AgCl && r.rc.__vol === 12 && r.rc.NaNO3 === 0.2 && !r.src.__vol, JSON.stringify(r));
  r = await p.evaluate(() => { const s = BENCH.S(), f = s.items.find((o) => o.t === 'funnel'); s.items.filter((o) => o.t === 'beaker' && o.y > 400).forEach((o) => s.items.splice(s.items.indexOf(o), 1)); const ms = [], n0 = BENCH.note; BENCH.note = (m) => ms.push(m); BENCH.def('hoa').act(s, f, 'filter'); BENCH.note = n0; return ms.join(' '); });
  check('Lọc khi chưa có cốc hứng dưới phễu: báo cần đặt cốc hứng', /dưới phễu/.test(r), r);
  // tủ hút
  r = await p.evaluate(() => { const s = BENCH.S(); s.items.slice().forEach((o) => { if (o.bench === s.bench) s.items.splice(s.items.indexOf(o), 1); }); const h = BENCH.addItem(s, 'hood', 760, 300); const b1 = BENCH.addItem(s, 'beaker', 250, 380); b1.c.__vol = 10; s.sel = b1.id; BENCH.change(); return { h: h.id, b1: b1.id }; });
  await p.evaluate(() => { const s = BENCH.S(); s.x['ppe_' + s.bench] = 1; }); await pick(p, 'Cl2w'); await p.waitForTimeout(150);
  r = await p.evaluate(() => LABFLOW.violations(BENCH.S()).map((v) => v.id));
  check('Cho nước clo vào cốc đặt ngoài tủ hút đang chạy: ghi vi phạm an toàn “khí độc ngoài tủ hút”', r.some((x) => /^hood/.test(x)), JSON.stringify(r));
  r = await p.evaluate(() => { const s = BENCH.S(), h = s.items.find((o) => o.t === 'hood'), b2 = BENCH.addItem(s, 'beaker', h.x, h.y + 40); b2.c.__vol = 10; s.sel = b2.id; s.x['vi_' + s.bench] = []; BENCH.change(); return b2.id; });
  await pick(p, 'Cl2w'); await p.waitForTimeout(150);
  r = await p.evaluate(() => LABFLOW.violations(BENCH.S()).map((v) => v.id));
  check('Cho nước clo vào cốc đặt trong tủ hút đang bật quạt: không vi phạm', !r.some((x) => /^hood/.test(x)), JSON.stringify(r));

  // ---- Sinh học ----
  await open(p, 'sinh', 'Co nguyên sinh ở tế bào vảy hành'); await p.waitForTimeout(300);
  const S4 = ['scope', 'slide', 'tube', 'beaker', 'bp', 'potometer'];
  r = await p.evaluate((S4) => { const T = BENCH.def('sinh').T, cv = document.createElement('canvas'); cv.width = 500; cv.height = 400; const c = cv.getContext('2d'), bad = []; S4.forEach((k) => { try { c.save(); c.translate(250, 200); T[k].draw(c, { id: 'x' + k, t: k, p: JSON.parse(JSON.stringify(T[k].p || {})), c: { spec: 'onion', mb: 1, lamen: 1, v: 5 }, rot: 0, icon: false }, BENCH.S()); c.restore(); } catch (e) { bad.push(k + ': ' + e.message); c.restore(); } }); return { bad, spec: S4.filter((k) => !T[k].spec && k !== 'tube' && k !== 'beaker') }; }, S4);
  check('Vẽ kính hiển vi, lam kính – lamen, ống nghiệm, cốc, máy đo huyết áp, bộ đo thoát hơi nước không lỗi; có dòng thông số', r.bad.length === 0 && r.spec.length === 0, JSON.stringify(r));
  r = await p.evaluate(() => BENCH.def('sinh').T.scope.spec);
  check('Kính hiển vi: phóng đại 40 – 1600 lần, vật kính 4×, 10×, 40×, 100× (TT38 KHTN mục 55)', /40 – 1600/.test(r) && /100×/.test(r), r);
  r = await p.evaluate(() => { const s = BENCH.S(); return { msg: document.getElementById('bioMsg') ? document.getElementById('bioMsg').textContent : '', mic: !!document.getElementById('bioMic') }; });
  check('Kính hiển vi vẫn hiện thị trường và trạng thái lấy nét ở khung bên phải', r.mic && r.msg.length > 0, JSON.stringify(r));

  // hiệu năng
  r = await p.evaluate(() => { const TH = BENCH.def('hoa').T, TS = BENCH.def('sinh').T, cv = document.createElement('canvas'); cv.width = 1000; cv.height = 600; const c = cv.getContext('2d'), ks = [['h', 'beaker'], ['h', 'tube'], ['h', 'flask'], ['h', 'lamp'], ['h', 'HCl'], ['s', 'scope'], ['s', 'slide'], ['s', 'bp']]; const t0 = performance.now();
    for (let i = 0; i < 25; i++) { const [m, k] = ks[i % ks.length], T = m === 'h' ? TH : TS; c.save(); c.translate(100 + (i % 5) * 180, 100 + Math.floor(i / 5) * 100); T[k].draw(c, { id: 'p' + i, t: k, p: JSON.parse(JSON.stringify(T[k].p || {})), c: { __vol: 20 }, rot: 0 }, null); c.restore(); } return performance.now() - t0; });
  check('25 thiết bị Hóa, Sinh vẽ dưới 16 ms', r < 16, r.toFixed(1) + ' ms');

  // tối, English, 400 px
  const pd = await mk('dark'); await open(pd, 'hoa', 'Tính chất của amoniac'); await pd.waitForTimeout(300);
  check('Giao diện tối: bàn Hóa mở được, không lỗi', true);
  const pe = await mk(null, 1440, 'en'); await open(pe, 'hoa', 'Tính chất của amoniac'); await pe.waitForTimeout(300); await pe.evaluate(() => BENCH.setLeft('cat')); await pe.waitForTimeout(200);
  r = await pe.evaluate(() => Array.from(document.querySelectorAll('#bdCat .bitem')).map((x) => x.textContent).join(' | '));
  check('English: tên bình cầu, phễu lọc, tủ hút, cảnh báo GHS đã dịch', /round-bottom flask/.test(r) && /Fume hood/.test(r) && /filter funnel/.test(r) && /Corrosive/.test(r), r.slice(0, 500));
  const pm = await mk(null, 400); await open(pm, 'sinh', 'Đo huyết áp và nhịp tim'); await pm.waitForTimeout(300);
  check('400 px: bàn Sinh không cuộn ngang', await pm.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  check('Không có lỗi JS', errs.length === 0, JSON.stringify(errs.slice(0, 5)));
  console.log(`${results.filter(Boolean).length}/${results.length} kiểm tra đạt`);
  await b.close(); srv.close(); process.exit(results.every(Boolean) ? 0 : 1);
})();
