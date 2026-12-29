// Giai đoạn 3, đợt 2 – lõi đo lường cho các bài Vật lí còn lại: cổng quang điện, rơi tự do, Hooke, ống cộng hưởng, nhiệt lượng kế, chất khí, cân dòng điện, cảm ứng, quang điện,
// khúc xạ, tĩnh học, Archimedes, áp suất, dao động kí, xoay chiều, thấu kính; đáp án chỉ sau khi kết thúc; English. Chạy trong plat: node tests/t_gd3b.js
// áp dụng cho mạch điện, chuẩn độ, pha dung dịch, khối lượng riêng; không có nút / tin nhắn bitex khi cờ tắt. Chạy trong plat: node tests/t_gd3.js
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const DIST = path.resolve('dist');
const srv = http.createServer((q, r) => { const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0].split('#')[0]) || '/index.html'); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const URL = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await chromium.launch(); const errs = [], bitex = [];
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (/bitex/i.test(m.text())) bitex.push(m.text()); });
  await p.addInitScript(() => { localStorage.setItem('phs.tour.seen', JSON.stringify({ 'thi-nghiem': true })); localStorage.setItem('phs.lab.device', '"maykiemthu01"'); window.addEventListener('message', (e) => { if (e.data && e.data.bitex) window.__bitex = (window.__bitex || 0) + 1; }); });
  await p.goto(URL + '#thi-nghiem'); await p.waitForTimeout(1500);
  const open = (subj, name) => p.evaluate(([subj, name]) => { const sb = document.querySelector(`#bdSubj [data-k=${subj}]`); if (sb.getAttribute('aria-selected') !== 'true') sb.click(); const i = BENCH.def(subj).templates.findIndex((t) => t[0].indexOf(name) === 0); BENCH.loadTpl(i); return i; }, [subj, name]);

  const out = () => p.evaluate(() => document.getElementById('bdOut').innerText);
  const st = (k) => p.evaluate((k) => NOTEBOOK.state(BENCH.S(), k).rows, k);
  const done = async () => { await p.click('#bdDone'); await p.waitForTimeout(150); };
  const step = (v, d) => v != null && Math.abs(v / d - Math.round(v / d)) < 1e-6;
  const tick = (n, dt) => p.evaluate(([n, dt]) => { const s = BENCH.S(), d = BENCH.def('ly'); for (let i = 0; i < n; i++) d.tick(s, dt); BENCH.change(true); }, [n, dt]);
  let t, r;

  // ---- cổng quang điện, Newton II ----
  await open('ly', 'Định luật II Newton'); await p.waitForTimeout(300);
  await p.click('#coGo'); await tick(600, 0.02); await p.waitForTimeout(150); t = await out();
  check('Cổng quang điện: hiện Δt₁, Δt₂, t₁₂ (đồng hồ đo thời gian), không có gia tốc lí thuyết trước khi kết thúc', /Δt₁ \(cờ chắn qua cổng 1\)\s*0,\d{3} s/.test(t) && !/Gia tốc lí thuyết/.test(t), t.slice(0, 300));
  await p.click('#coRec'); await p.waitForTimeout(100); r = await st('co_g');
  check('Ghi lần đo: sổ co_g có Δt₁, Δt₂, t₁₂ chia hết cho 0,001 s, m treo; không có cột a tính sẵn', r.length === 1 && ['dt1', 'dt2', 't12'].every((k) => step(r[0][k], 0.001)) && r[0].mt > 0 && !('a' in r[0]), JSON.stringify(r));
  await done(); t = await out(); check('Sau khi kết thúc: hiện gia tốc lí thuyết', /Gia tốc lí thuyết/.test(t), t.slice(0, 300));

  // ---- rơi tự do ----
  await open('ly', 'Đo gia tốc rơi tự do'); await p.waitForTimeout(300);
  await p.click('#frGo'); await tick(400, 0.02); await p.waitForTimeout(150);
  await p.click('#frRec'); await p.waitForTimeout(100); r = await st('co_fr');
  check('Rơi tự do: sổ có h (thước mét, 0,001 m) và t (0,001 s); không có g tính sẵn trên khung', r.length === 1 && step(r[0].h, 0.001) && step(r[0].t, 0.001) && !/g =\s*9,/.test(await out()), JSON.stringify(r));

  // ---- Hooke ----
  await open('ly', 'Định luật Hooke'); await p.waitForTimeout(300);
  t = await out(); check('Hooke: độ dãn đọc trên thước milimét, không có độ cứng k tính sẵn', /Độ dãn Δl \(thước milimét\)\s*[\d,]+ cm/.test(t) && !/k =\s*[\d,]+ N\/m/.test(t), t.slice(0, 300));
  await p.click('#hkRec'); await p.waitForTimeout(100); r = await st('co_hk');
  check('Hooke: sổ co_hk có m (g), Δl chia hết cho 0,1 cm', r.length === 1 && r[0].m > 0 && step(r[0].dl, 0.1), JSON.stringify(r));

  // ---- ống cộng hưởng ----
  await open('ly', 'Đo tốc độ truyền âm'); await p.waitForTimeout(300);
  t = await out(); check('Ống cộng hưởng: vị trí pít-tông đọc trên thước, không có giá trị tham khảo trước khi kết thúc', /Vị trí pít-tông L \(thước milimét\)/.test(t) && !/tham khảo/.test(t), t.slice(0, 300));
  await done(); t = await out(); check('Ống cộng hưởng: sau khi kết thúc có giá trị tham khảo', /Giá trị tham khảo ở/.test(t), t.slice(0, 300));

  // ---- nhiệt ----
  await open('ly', 'Đo nhiệt dung riêng của nước'); await p.waitForTimeout(300);
  await p.click('#nhOn'); await tick(60, 0.5); await p.waitForTimeout(150); t = await out();
  check('Nhiệt lượng kế: nhiệt kế 0,1 °C, jun kế 1 J, cân 0,1 g; không còn “Từ hai lần ghi cuối” tính sẵn', /Nhiệt độ \(nhiệt kế\)\s*\d+,\d °C/.test(t) && /Điện năng \(jun kế\)\s*\d+ J/.test(t) && !/hai lần ghi cuối/.test(t), t.slice(0, 400));
  await p.click('#nhRec'); await p.waitForTimeout(100); r = await st('cal_nhiet');
  check('Nhiệt lượng kế: sổ cal_nhiet có T (0,1 °C), Q (1 J), m chất lỏng (0,1 g)', r.length === 1 && step(r[0].T, 0.1) && step(r[0].Q, 1) && step(r[0].m, 0.1), JSON.stringify(r));
  await open('ly', 'Định luật Boyle'); await p.waitForTimeout(300);
  await p.click('#gsRec'); await p.waitForTimeout(100); r = await st('gas_nhiet');
  check('Chất khí: sổ gas_nhiet có V (0,5 cm³), p (0,5 kPa), t (0,1 °C)', r.length === 1 && step(r[0].V, 0.5) && step(r[0].p, 0.5) && step(r[0].t, 0.1), JSON.stringify(r));

  // ---- cân dòng điện, cảm ứng ----
  await open('ly', 'Đo cảm ứng từ bằng cân dòng điện'); await p.waitForTimeout(300);
  t = await out(); check('Cân dòng điện: ampe kế, lực kế điện tử; B chỉ hiện sau khi kết thúc', /Lực từ F \(lực kế điện tử\)\s*[\d,]+ mN/.test(t) && !/Đáp án: cảm ứng từ/.test(t), t.slice(0, 300));
  await p.click('#blRec'); await p.waitForTimeout(100); r = await st('bl_truong');
  check('Cân dòng điện: sổ bl_truong có I (0,1 A), F (0,1 mN), L, θ', r.length === 1 && step(r[0].I, 0.1) && step(r[0].F, 0.1) && r[0].L > 0 && r[0].th > 0, JSON.stringify(r));
  await done(); check('Cân dòng điện: sau khi kết thúc có B', /Đáp án: cảm ứng từ của nam châm B =/.test(await out()));
  await open('ly', 'Cảm ứng điện từ'); await p.waitForTimeout(300);
  t = await out(); check('Cảm ứng điện từ: suất điện động đọc trên milivôn kế, chưa hiện từ thông Φ', /Suất điện động cảm ứng \(milivôn kế\)/.test(t) && !/Từ thông qua cuộn dây/.test(t), t.slice(0, 300));

  // ---- quang điện ----
  await open('ly', 'Hiện tượng quang điện'); await p.waitForTimeout(300);
  t = await out(); check('Quang điện: vôn kế, micrôampe kế; không có ε, A, λ₀, h tính sẵn', /Số chỉ micrôampe kế I\s*[\d,]+ µA/.test(t) && !/Năng lượng phôtôn|Công thoát|hằng số Planck h ≈/.test(t), t.slice(0, 400));
  await p.evaluate(() => { const C = BENCH.S().items.find((o) => o.t === 'photocell'); C.p.U = -3; BENCH.change(); }); await p.waitForTimeout(100);
  await p.click('#pcRec'); await p.waitForTimeout(100); r = await st('pc_hn');
  check('Quang điện: sổ pc_hn có λ, U_AK (0,01 V), I (0,001 µA); ở U_AK ≈ −3 V (có thể lệch 1 ĐCNN do sai số hệ thống) dòng bằng 0', r.length === 1 && Math.abs(r[0].U + 3) < 0.011 && step(r[0].I, 0.001) && r[0].I === 0 && r[0].lam > 0, JSON.stringify(r));
  await done(); check('Quang điện: sau khi kết thúc có năng lượng phôtôn, công thoát', /Năng lượng phôtôn/.test(await out()));

  // ---- khúc xạ ----
  await open('ly', 'Định luật khúc xạ'); await p.waitForTimeout(400);
  t = await out(); check('Khúc xạ: góc đọc trên thước đo góc (số nguyên độ), chưa có chiết suất n', /i = \d+°/.test(t) && !/n = 1,\d/.test(t) && !/Đáp án/.test(t), t.slice(0, 400));
  if (await p.$('#tiRec')) { await p.click('#tiRec'); await p.waitForTimeout(100); }
  r = await st('nb_tia'); check('Khúc xạ: sổ nb_tia có i, r là số nguyên độ', r.length === 1 && Number.isInteger(r[0].i) && Number.isInteger(r[0].r), JSON.stringify(r));
  r = await p.evaluate(() => NOTEBOOK.evalExpr('sind(30)+cosd(60)+tand(45)', {}));
  check('Cột tính có sind, cosd, tand theo độ', Math.abs(r - 2) < 1e-12, String(r));
  await done(); check('Khúc xạ: sau khi kết thúc có đáp án chiết suất', /Đáp án – .*chiết suất/.test(await out()));

  // ---- tĩnh học ----
  await open('ly', 'Dùng lực kế giữ thanh cân bằng'); await p.waitForTimeout(300);
  t = await out(); check('Đòn bẩy: số chỉ lực kế theo ĐCNN 0,05 N, chưa có cột moment và tổng moment', !/M = F·d \(N·m\)/.test(t) && !/Tổng moment cùng chiều/.test(t), t.slice(0, 400));
  await done(); t = await out(); check('Đòn bẩy: sau khi kết thúc có cột moment, tổng moment', /M = F·d/.test(t) && /Tổng moment cùng chiều/.test(t), t.slice(0, 400));
  await open('ly', 'Phân tích lực trên mặt phẳng nghiêng'); await p.waitForTimeout(300);
  t = await out(); check('Mặt phẳng nghiêng: chưa có P₁, P₂ tính sẵn', !/Thành phần song song P₁ = P·sinα\s*[\d,]/.test(t), t.slice(0, 300));
  await p.click('#inRec'); await p.waitForTimeout(100); r = await st('in_tinh');
  check('Mặt phẳng nghiêng: sổ in_tinh có α, m, F chia hết cho 0,05 N', r.length === 1 && step(r[0].F, 0.05) && r[0].al > 0, JSON.stringify(r));

  // ---- chất lỏng (Archimedes, áp suất đã kiểm ở t_thinghiem_yc) ----
  await open('ly', 'Lực đẩy Archimedes'); await p.waitForTimeout(300);
  await p.click('#arRec'); await p.waitForTimeout(100); r = await st('ar_luu');
  check('Archimedes: sổ ar_luu có P, F chia hết cho 0,05 N, V chìm, ρ chất lỏng', r.length === 1 && step(r[0].P, 0.05) && step(r[0].F, 0.05) && r[0].liq === 1000, JSON.stringify(r));
  await open('ly', 'Áp suất chất lỏng'); await p.waitForTimeout(300);
  await p.click('#prRec'); await p.waitForTimeout(100); r = await st('pr_luu');
  check('Áp suất: sổ pr_luu có h, p chia hết cho 0,01 kPa', r.length === 1 && step(r[0].p, 0.01) && r[0].h > 0, JSON.stringify(r));
  t = await out(); check('Số chỉ giữ đủ chữ số theo ĐCNN (dạng 103,30 kPa chứ không 103,3)', /cảm biến áp suất p\s*\d+,\d\d kPa/.test(t), t.slice(0, 200));

  // ---- dao động kí ----
  await open('ly', 'Đo tần số âm bằng dao động kí'); await p.waitForTimeout(300);
  t = await out(); check('Dao động kí: đọc số ô (0,2 ô), không có T, f tính sẵn', /Số ô ứng với một chu kì \(đọc trên màn\)\s*[\d,]+ ô/.test(t) && !/Tần số f = 1\/T/.test(t), t.slice(0, 300));
  await p.evaluate(() => document.getElementById('osRec').click()); await p.waitForTimeout(100); r = await st('os_am');
  check('Dao động kí: sổ os_am có số ô chia hết cho 0,2', r.length === 1 && step(r[0].n, 0.2), JSON.stringify(r));

  // ---- xoay chiều ----
  await open('ly', 'Mạch RLC nối tiếp'); await p.waitForTimeout(300);
  t = await out(); check('Xoay chiều: không còn bảng U, I, P mọi thiết bị, không có Z, cos φ trước khi kết thúc', !/Tổng trở Z/.test(t) && !/Hệ số công suất/.test(t) && !/Thiết bị\s+U hiệu dụng/.test(t), t.slice(0, 400));
  await done(); check('Xoay chiều: sau khi kết thúc có tổng trở Z', /Tổng trở Z/.test(await out()));
  await open('ly', 'Máy biến áp'); await p.waitForTimeout(300);
  t = await out(); check('Máy biến áp: không ghi sẵn U₁, U₂', !/U₂\/U₁ =/.test(t), t.slice(0, 300));

  // ---- thấu kính ----
  await open('ly', 'Thấu kính hội tụ tạo ảnh thật'); await p.waitForTimeout(300);
  t = await out(); check('Thấu kính: chưa có d′, k và vị trí cần dịch màn', !/Khoảng cách ảnh d′/.test(t) && !/dịch màn tới vị trí/.test(t), t.slice(0, 300));
  await p.evaluate(() => { const s = BENCH.S(), q = s.x.opt; const scr = s.items.find((o) => o.t === 'screen'); if (q && q.img) { scr.x = q.img.x; BENCH.change(); } }); await p.waitForTimeout(150);
  if (await p.$('#thRec:not([disabled])')) { await p.click('#thRec'); await p.waitForTimeout(100); }
  r = await st('th_quang'); check('Thấu kính: ảnh rõ nét thì ghi được d, d′ vào sổ th_quang', r.length === 1 && r[0].d > 0 && r[0].d2 > 0, JSON.stringify(r));
  await done(); check('Thấu kính: sau khi kết thúc có d′', /Đáp án: khoảng cách ảnh d′/.test(await out()));

  // ---- mở lại bài ra đúng số cũ ----
  await open('ly', 'Lực đẩy Archimedes'); await p.waitForTimeout(300);
  const a1 = await p.evaluate(() => MEAS.r(BENCH.S(), 'force', 1.2345, 'k').v);
  await open('ly', 'Áp suất chất lỏng'); await open('ly', 'Lực đẩy Archimedes'); await p.waitForTimeout(300);
  const a2 = await p.evaluate(() => MEAS.r(BENCH.S(), 'force', 1.2345, 'k').v);
  check('MEAS.r: mở lại bài, cùng lần đọc ra cùng số', a1 === a2 && step(a1, 0.05), a1 + ' / ' + a2);

  // English
  const pe = await ctx.newPage(); pe.on('pageerror', (e) => errs.push(e.message));
  await pe.addInitScript(() => { localStorage.setItem('phs.lang', '"en"'); });
  await pe.goto(URL + '#thi-nghiem'); await pe.waitForTimeout(1500);
  await pe.evaluate(() => { const sb = document.querySelector('#bdSubj [data-k=ly]'); sb.click(); BENCH.loadTpl(BENCH.def('ly').templates.findIndex((t) => t[0].indexOf('Áp suất chất lỏng') >= 0)); }); await pe.waitForTimeout(400);
  r = await pe.evaluate(() => document.getElementById('bdOut').innerText);
  check('English: nhãn số chỉ dụng cụ, gợi ý sổ bằng tiếng Anh', /Pressure sensor reading p/.test(r) && /Lab notebook/.test(r) && /Atmospheric pressure/.test(r), r.slice(0, 300));
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(`\n${results.filter(Boolean).length}/${results.length} kiểm tra đạt`); process.exit(results.every(Boolean) ? 0 : 1);
})();
