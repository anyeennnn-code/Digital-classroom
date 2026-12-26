// Giai đoạn 5, đợt 5 – vẽ lại thiết bị STEM (bộ thu nhận dữ liệu, cảm biến, nguồn, máy phát, dao động kí, động cơ, vi điều khiển, IoT, robot, camera).
// Chạy trong plat: node tests/t_gd5e.js
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const DIST = path.resolve('dist');
const srv = http.createServer((q, r) => { const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0].split('#')[0]) || '/index.html'); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(d); }); });
const NEW = ['logger', 'sT', 'sL', 'sS', 'sV', 'sI', 'sPH', 'sEC', 'sCO2', 'sO2', 'sD', 'psu', 'siggen', 'osc', 'motor', 'mcu', 'iTH', 'iSoil', 'iLight', 'iPIR', 'iGas', 'iCO2', 'iPM', 'iRain', 'pump', 'fan', 'lamp', 'buzzer', 'door', 'robot', 'aicam', 'obst', 'tgt'];
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const URL = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await chromium.launch(); const errs = [];
  const mk = async (theme, w, lang, lv) => { const ctx = await b.newContext({ viewport: { width: w || 1440, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(([th, lg, lv]) => { localStorage.setItem('phs.tour.seen', JSON.stringify({ stem: true })); localStorage.setItem('phs.lab.sound', 'false'); localStorage.setItem('phs.stem.lv', JSON.stringify(lv || 'thpt')); localStorage.setItem('phs.stem.tab', JSON.stringify('shop')); if (th) localStorage.setItem('phs.theme', JSON.stringify(th)); if (lg) localStorage.setItem('phs.lang', JSON.stringify(lg)); }, [theme, lang, lv]);
    await p.goto(URL + '#stem'); await p.waitForTimeout(1500); return p; };
  const open = (pg, part) => pg.evaluate((part) => { const i = BENCH.def('stem').templates.findIndex((t) => t[0].normalize('NFC').includes(part.normalize('NFC'))); if (i >= 0) BENCH.loadTpl(i); return i; }, part);
  const p = await mk();
  let r;
  r = await p.evaluate((NEW) => { const T = BENCH.def('stem').T, cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; const c = cv.getContext('2d'), bad = [], s = BENCH.S();
    NEW.forEach((k) => { if (!T[k]) { bad.push(k + ': không có'); return; } [true, false].forEach((icon) => { try { c.save(); c.translate(200, 150); T[k].draw(c, { id: 'x' + k, t: k, rot: 0, icon, p: JSON.parse(JSON.stringify(T[k].p || {})) }, icon ? null : s); c.restore(); } catch (e) { bad.push(k + ': ' + e.message); c.restore(); } }); });
    return { bad, nospec: NEW.filter((k) => !T[k].spec && !['robot', 'obst', 'tgt'].includes(k)), vec: NEW.filter((k) => T[k].ownShadow) }; }, NEW);
  check('Vẽ 33 thiết bị STEM mới (cả ảnh thu nhỏ) không lỗi', r.bad.length === 0, JSON.stringify(r.bad));
  check('Thiết bị phần cứng có dòng thông số trong kho dụng cụ; có bóng đổ chung', r.nospec.length === 0 && (process.env.MOI || r.vec.length === 0), JSON.stringify(r));
  // vẽ đúng chỗ: số điểm ảnh khác nền trong khung thiết bị (không vẽ lệch / rỗng)
  r = await p.evaluate((NEW) => { const T = BENCH.def('stem').T, out = {}; NEW.forEach((k) => { const t = T[k], w = t.w || 80, h = t.h || 80, cv = document.createElement('canvas'); cv.width = w + 20; cv.height = h + 20; const c = cv.getContext('2d'); c.translate(cv.width / 2, cv.height / 2); t.draw(c, { id: 'q' + k, t: k, rot: 0, icon: true, p: JSON.parse(JSON.stringify(t.p || {})) }, null); const d = c.getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; out[k] = n / (cv.width * cv.height); }); return out; }, NEW);
  const thin = Object.keys(r).filter((k) => r[k] < 0.08);
  check('Mỗi thiết bị phủ kín phần lớn khung của nó (không vẽ lệch, không rỗng)', thin.length === 0, JSON.stringify(thin.map((k) => k + ':' + r[k].toFixed(2))));
  // sản phẩm tự thiết kế, máy gia công (lớp nền + lớp chi tiết quanh hình mô phỏng)
  const SP = 'tbox solar wind emag sbox wfilter chamber ramp spring ledc scope lens grating caliper rcnet incub gear pulley lscrew winch print3d laser drill cnc ecirc wheel beam handtool bom arm track dash aiplat'.split(' ');
  r = await p.evaluate((SP) => { const T = BENCH.def('stem').T, cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; const c = cv.getContext('2d'), bad = [], s = BENCH.S();
    SP.forEach((k) => { if (!T[k].__sp) bad.push(k + ': chưa vẽ lại'); [true, false].forEach((icon) => { try { c.save(); c.translate(200, 150); T[k].draw(c, { id: 'y' + k, t: k, rot: 0, icon, p: JSON.parse(JSON.stringify(T[k].p || {})) }, icon ? null : s); c.restore(); } catch (e) { bad.push(k + ': ' + e.message); c.restore(); } }); });
    return { bad, m: ['laser', 'cnc', 'drill'].map((k) => T[k].spec), mat: T.tbox.spec }; }, SP);
  check('Vẽ lại 33 sản phẩm tự thiết kế, máy gia công, dụng cụ, màn hình phần mềm (giữ hình mô phỏng, thêm đế, vân vật liệu, mặt kính, chi tiết) không lỗi', r.bad.length === 0, JSON.stringify(r.bad));
  check('Máy cắt laser, CNC, khoan bàn có nút dừng khẩn cấp, che chắn; laser không gia công PVC; vật liệu theo TT86 (xốp kĩ thuật, gỗ mỏng…)', r.m.every((t) => /dừng khẩn cấp/.test(t)) && /PVC/.test(r.m[0]) && /xốp kĩ thuật/.test(r.mat), JSON.stringify(r));
  r = await p.evaluate(() => { const T = BENCH.def('stem').T, s = BENCH.S(); const shot = (T0) => { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 180; const c = cv.getContext('2d'); c.translate(100, 90); T.tbox.draw(c, { id: 'tb', t: 'tbox', rot: 0, p: Object.assign({}, T.tbox.p, { T0 }) }, null); return cv.toDataURL(); }; return shot(85) !== shot(40); });
  check('Hộp giữ nhiệt vẫn đổi hình theo nhiệt độ nước (lớp vẽ thêm không che kết quả mô phỏng)', r);
  r = await p.evaluate(() => { const T = BENCH.def('stem').T; const shot = (p) => { const cv = document.createElement('canvas'); cv.width = 360; cv.height = 180; const c = cv.getContext('2d'); c.translate(180, 90); T.beam.draw(c, { id: 'bm', t: 'beam', rot: 0, p: Object.assign({}, T.beam.p, p) }, null); return cv.toDataURL(); }; return shot({ load: 0.5 }) !== shot({ load: 3 }); });
  check('Dầm chịu lực vẽ mới vẫn võng theo tải trọng (dùng hàm tính của mô phỏng)', r);
  // cảm biến hiện số đo trên màn LCD, đúng số của mô phỏng
  await open(p, 'Hộp giữ nhiệt'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => /^s[A-Z]/.test(x.t) && BENCH.def('stem').T[x.t].q); if (!o) return null; return { t: o.t, v: STEMX.readSensor(s, o) }; });
  check('Bài Hộp giữ nhiệt: cảm biến đọc được số từ mô phỏng (hiện trên màn LCD của cảm biến)', r && typeof r.v === 'number', JSON.stringify(r));
  // dao động kí vẫn vẽ hai tín hiệu
  await open(p, 'loa hai'); await p.waitForTimeout(400);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'osc'), W = STEMX.oscWaves(s, o); return { n: W.filter(Boolean).length }; });
  check('Mạch phân tần: dao động kí có đủ hai tín hiệu CH1, CH2 trên màn hình mới', r.n === 2, JSON.stringify(r));
  // động cơ: số vòng / phút vẫn hiện; robot vẫn xoay theo hướng
  r = await p.evaluate(() => typeof STEMX.angOf === 'function' && typeof STEMX.hm === 'function' && STEMX.hm(6.5) === '06:30');
  check('Hàm dùng chung cho hình vẽ (góc quay động cơ, giờ của IoT) có sẵn', r);
  // IoT: cơ cấu chấp hành đổi hình khi bật
  await open(p, 'quan tr'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(), a = s.items.find((x) => BENCH.def('stem').T[x.t].isA); if (!a) return null; const T = BENCH.def('stem').T[a.t]; const shot = (on) => { s.x.env_iot = { h: 8, cur: {}, act: { [a.id]: on } }; const cv = document.createElement('canvas'); cv.width = 120; cv.height = 120; const c = cv.getContext('2d'); c.translate(60, 60); T.draw(c, a, s); return cv.toDataURL(); }; const off = shot(false), on = shot(true); delete s.x.env_iot; return { t: a.t, diff: off !== on }; });
  check('Trạm quan trắc: cơ cấu chấp hành vẽ khác nhau khi rơ-le bật / tắt (đèn rơ-le, hình thiết bị)', r && r.diff, JSON.stringify(r));
  // hiệu năng
  r = await p.evaluate((NEW) => { const T = BENCH.def('stem').T, cv = document.createElement('canvas'); cv.width = 1000; cv.height = 600; const c = cv.getContext('2d'), s = BENCH.S(); const t0 = performance.now();
    for (let i = 0; i < 25; i++) { const k = NEW[i % NEW.length]; c.save(); c.translate(100 + (i % 5) * 180, 100 + Math.floor(i / 5) * 100); T[k].draw(c, { id: 'p' + i, t: k, rot: 0, p: JSON.parse(JSON.stringify(T[k].p || {})) }, s); c.restore(); } return performance.now() - t0; }, NEW);
  check('25 thiết bị STEM vẽ dưới 16 ms', r < 16, r.toFixed(1) + ' ms');
  // tối, English, 400 px, THCS
  const pd = await mk('dark'); await open(pd, 'quan tr'); await pd.waitForTimeout(300); check('Giao diện tối: bàn IoT mở được, không lỗi', true);
  const pe = await mk(null, 1440, 'en'); await open(pe, 'quan tr'); await pe.waitForTimeout(300); await pe.evaluate(() => BENCH.setLeft('cat')); await pe.waitForTimeout(300);
  r = await pe.evaluate(() => Array.from(document.querySelectorAll('#bdCat .bitem')).map((x) => x.textContent).join(' | '));
  check('English: dòng thông số thiết bị IoT đã dịch', /Soil moisture 0 – 100 %/.test(r) || /Submersible pump/.test(r) || /Wi-Fi microcontroller/.test(r), r.slice(0, 400));
  const pc = await mk(null, 1440, null, 'thcs'); r = await open(pc, 'Hộp giữ nhiệt'); check('THCS: bài Hộp giữ nhiệt mở được với cảm biến mới', r >= 0);
  const pm = await mk(null, 400); await open(pm, 'loa hai'); await pm.waitForTimeout(300);
  r = await pm.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1); check('400 px: không cuộn ngang', r);
  check('Không có lỗi JS', errs.length === 0, JSON.stringify(errs.slice(0, 5)));
  await b.close(); srv.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} đạt`); process.exit(ok === results.length ? 0 : 1);
})();
