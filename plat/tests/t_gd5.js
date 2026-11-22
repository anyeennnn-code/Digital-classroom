// Giai đoạn 5, đợt 1 – vẽ lại dụng cụ đo dùng chung, ô Cận cảnh có thị sai, thẻ thông số trong kho dụng cụ, dây rủ đỏ / đen, hiệu năng.
// Nghiệm thu (kế hoạch GĐ 5): đọc từ ô Cận cảnh lệch không quá ½ ĐCNN; 25 thiết bị trên bàn vẽ dưới 16 ms một khung; ảnh ở nền sáng và tối không lỗi.
// Chạy trong plat: node tests/t_gd5.js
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
  const p = await mk();
  const open = (pg, subj, name) => pg.evaluate(([subj, name]) => { const sb = document.querySelector(`#bdSubj [data-k=${subj}]`); if (sb.getAttribute('aria-selected') !== 'true') sb.click(); const i = BENCH.def(subj).templates.findIndex((t) => t[0] === name); BENCH.loadTpl(i); return i; }, [subj, name]);
  const sel = (pg, t) => pg.evaluate((t) => { const s = BENCH.S(), o = s.items.find((x) => x.bench === s.bench && x.t === t); s.sel = o.id; BENCH.change(); return o.id; }, t);
  let r;

  // ---- hạ tầng vẽ ----
  r = await p.evaluate(() => { const P = ART.wirePath([0, 0], [200, 0]); return { n: P.length, mid: P[Math.floor(P.length / 2)][1], lcd: ART.lcdText('0,045 s'), ol: ART.lcdText('OL'), neg: ART.lcdText('−1,5 °C') }; });
  check('ART: hàm dây rủ (giữ lại, bàn dùng dây cố định từ phiên bản 88); chuỗi LCD đổi dấu phẩy thành dấu chấm, giữ OL, dấu trừ', r.n > 8 && r.mid > 20 && r.lcd === '0.045' && r.ol === 'OL' && r.neg === '-1.5', JSON.stringify(r));
  const D1 = { ly: ['ammeter', 'voltmeter', 'dcsrc', 'timer', 'gate', 'thermo', 'joule', 'scale', 'gauge', 'sbal', 'mruler', 'mscale', 'mwatch', 'mtherm', 'mforce'], hoa: ['burette', 'phmeter'] };
  r = await p.evaluate((D1) => Object.entries(D1).flatMap(([k, L]) => L.filter((t) => !BENCH.def(k).T[t].spec).map((t) => k + ':' + t)), D1);
  check('17 dụng cụ đo đợt 1 đều có dòng thông số (GHĐ / ĐCNN) cho kho dụng cụ', r.length === 0, JSON.stringify(r));

  // ---- mạch điện: ampe kế, vôn kế ----
  await open(p, 'ly', 'Mạch nối tiếp: đo I và U'); await p.waitForTimeout(300);
  await p.evaluate(() => BENCH.setLeft('cat')); await p.waitForTimeout(100);
  r = await p.evaluate(() => { const b = document.querySelector('#bdCat .bitem[data-t=ammeter] .bspec'); return b ? b.textContent : null; });
  check('Kho dụng cụ: thẻ Ampe kế có dòng thông số dưới tên (thang 1 A hiện số, 3 A kim)', /Thang 1 A hiện số/.test(r || ''), r);
  await p.evaluate(() => { const s = BENCH.S(); s.items.forEach((o) => { if (o.t === 'ammeter') o.p.rng = '3'; }); BENCH.change(); }); await p.waitForTimeout(150);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'ammeter'); return { terms: BENCH.def('ly').T.ammeter.terms(o), z: LABZOOM.value(o), tb: Array.from(document.querySelectorAll('#bdOut table tr')).map((tr) => tr.innerText).find((x) => /^Ampe kế/.test(x)) }; });
  const vTb = r.tb ? parseFloat(r.tb.split('\t').pop().replace(',', '.')) : NaN;
  check('Ô Cận cảnh ampe kế: số chỉ ở mắt đúng bằng số chỉ trong bảng (lệch ≤ ½ ĐCNN), đúng thang đo', r.z && Math.abs(r.z.v - vTb) <= r.z.div / 2 + 1e-9 && r.z.div === 0.1 && r.z.hi === 3 && r.z.unit === 'A', JSON.stringify(r));
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'ammeter'), z = LABZOOM.value(o); return { a0: LABZOOM.apparent(z, 0), z: z.v, a1: LABZOOM.apparent(z, 0.8), a2: LABZOOM.apparent(z, -0.8), div: z.div }; });
  check('Thị sai: mắt ngang vạch đọc đúng; mắt thấp / cao đọc lệch ít nhất ½ ĐCNN theo hai phía', r.a0 === r.z && r.a1 - r.z >= r.div / 2 && r.z - r.a2 >= r.div / 2, JSON.stringify(r));
  await sel(p, 'ammeter'); await p.click('#bdProps [data-act=zoom]'); await p.waitForTimeout(300);
  check('Nút “Đọc (cận cảnh)” mở ô Cận cảnh có thanh Vị trí mắt, câu trạng thái', !!(await p.$('.lzoom canvas')) && /Mắt đang thấp hơn vạch/.test(await p.evaluate(() => document.querySelector('.lzoom-st').textContent)));
  await p.evaluate(() => { const rg = document.querySelector('.lzoom input[type=range]'); rg.value = '0'; rg.dispatchEvent(new Event('input')); });
  check('Đặt mắt ngang vạch: trạng thái “đọc được đúng số chỉ”', /đọc được đúng số chỉ/.test(await p.evaluate(() => document.querySelector('.lzoom-st').textContent)));
  await p.click('.lzoom [data-ok]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => LABFLOW.journal(BENCH.S()).filter((e) => e.k === 'read'));
  check('Ghi nhận cách đọc: nhật kí có thao tác “read” đúng tư thế', r.length === 1 && r[0].ok === true && r[0].t === 'ammeter', JSON.stringify(r));
  r = await p.evaluate(() => { const s = BENCH.S(); s.items.forEach((o) => { if (o.t === 'dcsrc') o.p.E = 0; }); BENCH.change(); const o = s.items.find((x) => x.t === 'ammeter'); const rd = PHYS.meterRead(s, o, 0); return rd; });
  check('Dòng điện bằng 0: ampe kế chỉ 0, không báo vượt thang (nhiễu sát số 0 không đẩy kim xuống dưới thang)', r.v === 0 && !r.over, JSON.stringify(r));
  await p.evaluate(() => { BENCH.setDone(true); }); await p.waitForTimeout(100);
  await sel(p, 'voltmeter');
  check('Sau khi kết thúc bài, nút Đọc (cận cảnh) vẫn bấm được', await p.evaluate(() => { const b = document.querySelector('#bdProps [data-act=zoom]'); return !!b && !b.disabled; }));
  await p.evaluate(() => BENCH.setDone(false));

  // ---- buret ----
  await open(p, 'hoa', 'Chuẩn độ dung dịch NaOH bằng dung dịch HCl'); await p.waitForTimeout(300);
  await p.evaluate(() => { for (let i = 0; i < 7; i++) document.querySelector('#bdOut [data-ti="1"]').click(); document.querySelector('#bdOut [data-ti="0.05"]').click(); });
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'burette'); return { z: LABZOOM.value(o), panel: document.getElementById('tiV').textContent }; });
  check('Ô Cận cảnh buret 25 mL: đáy mặt khum đúng số chỉ buret, độ chia 0,05 mL (TT39), số tăng dần xuống dưới', r.z && Math.abs(r.z.v - parseFloat(r.panel.replace(',', '.'))) < 1e-9 && r.z.div === 0.05 && r.z.hi === 25 && r.z.dir === 1, JSON.stringify(r));
  await sel(p, 'burette'); await p.click('#bdProps [data-act=zoom]'); await p.waitForTimeout(250);
  await (await p.$('.lzoom')).screenshot({ path: '/tmp/gd5_buret.png' });
  await p.evaluate(() => LABZOOM.close());

  // ---- bảng kiểm KHTN 6: đọc sai tư thế ----
  await open(p, 'ly', 'Đo lực bằng lực kế lò xo'); await p.waitForTimeout(300);
  await sel(p, 'mforce'); await p.click('#bdProps [data-act=zoom]'); await p.waitForTimeout(200);
  await p.evaluate(() => { const rg = document.querySelector('.lzoom input[type=range]'); rg.value = '0.7'; rg.dispatchEvent(new Event('input')); }); await p.click('.lzoom [data-ok]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => LABFLOW.checklist(BENCH.S()).find((x) => /Đặt mắt ngang vạch/.test(x.l)));
  check('KHTN 6: đọc lực kế với mắt lệch → bảng kiểm ghi “Đọc sai tư thế”', r && r.state === 'tech', JSON.stringify(r));
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'mforce'), z = LABZOOM.value(o), rd = PTN.read(s, o); return { z: z.v, rd: rd.v }; });
  check('Ô Cận cảnh lực kế: số chỉ bằng số chỉ của dụng cụ', r.z === r.rd, JSON.stringify(r));

  // ---- hiệu năng: 25 thiết bị ----
  await open(p, 'ly', 'Mạch nối tiếp: đo I và U'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(); const L = ['ammeter', 'voltmeter', 'dcsrc', 'ammeter', 'voltmeter']; for (let i = 0; i < 19; i++) BENCH.addItem(s, L[i % 5], 80 + (i % 7) * 130, 80 + Math.floor(i / 7) * 160); BENCH.change(); const n = s.items.filter((o) => o.bench === s.bench).length;
    const t0 = performance.now(); for (let k = 0; k < 60; k++) BENCH.redraw(); return { n, ms: (performance.now() - t0) / 60 }; });
  check('25 thiết bị trên bàn: mỗi khung vẽ dưới 16 ms (≥ 60 khung hình/giây)', r.n >= 25 && r.ms < 16, JSON.stringify(r));

  // ---- giao diện tối, English, 400 px ----
  const pd = await mk('dark');
  await open(pd, 'ly', 'Định luật Boyle (nhiệt độ không đổi)'); await pd.waitForTimeout(400);
  await (await pd.$('#bdCv')).screenshot({ path: '/tmp/gd5_dark.png' });
  await sel(pd, 'gauge'); await pd.click('#bdProps [data-act=zoom]'); await pd.waitForTimeout(250);
  check('Giao diện tối: áp kế vẽ được, ô Cận cảnh mở được', !!(await pd.$('.lzoom canvas')) && await pd.evaluate(() => ART.dark()));
  const pe = await mk(null, 400, 'en');
  await open(pe, 'ly', 'Mạch nối tiếp: đo I và U'); await pe.waitForTimeout(400); await pe.evaluate(() => { BENCH.S().items.forEach((o) => { if (o.t === 'ammeter') o.p.rng = '3'; }); BENCH.change(); }); await sel(pe, 'ammeter');
  r = await pe.evaluate(() => document.querySelector('#bdProps [data-act=zoom]').textContent);
  await pe.click('#bdProps [data-act=zoom]'); await pe.waitForTimeout(250);
  const r2 = await pe.evaluate(() => ({ w: document.querySelector('.lzoom').getBoundingClientRect().width, sw: document.documentElement.scrollWidth, st: document.querySelector('.lzoom-st').textContent }));
  check('English, 400 px: nút “Read (close-up)”, ô Cận cảnh vừa màn hình, câu trạng thái tiếng Anh', r === 'Read (close-up)' && r2.w <= 400 && r2.sw <= 401 && /Eye/.test(r2.st), JSON.stringify([r, r2]));
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(`\n${results.filter(Boolean).length}/${results.length} kiểm tra đạt`); process.exit(results.every(Boolean) ? 0 : 1);
})();
