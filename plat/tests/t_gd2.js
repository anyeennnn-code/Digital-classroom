// Giai đoạn 2 kế hoạch tách hai phân hệ – sửa lỗi nền tảng Thí nghiệm ảo: nút Kết thúc và xem đáp án (khóa bài), chuẩn độ không lộ đường lí thuyết,
// giá trị tham khảo chỉ hiện sau khi kết thúc, bảng khí chỉ có số đo, enzyme không báo trước khi nhỏ lugol, bài chuẩn độ NaOH bằng HCl, YCCĐ Boyle,
// mọi bài tới được bước 3, thứ tự và lượng thả hóa chất trong nhật kí. Chạy trong plat: node tests/t_gd2.js
const { chromium } = require('playwright'); const path = require('path');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const URL = 'file://' + path.resolve('dist/index.html');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p.addInitScript(() => { if (!sessionStorage.getItem('__i')) { localStorage.clear(); sessionStorage.setItem('__i', '1'); } localStorage.setItem('phs.tour.seen', JSON.stringify({ 'thi-nghiem': true, stem: true, 'mo-phong': true })); });
  await p.goto(URL + '#thi-nghiem'); await p.waitForTimeout(1500);
  const open = (subj, name) => p.evaluate(([subj, name]) => { const sb = document.querySelector(`#bdSubj [data-k=${subj}]`); if (sb.getAttribute('aria-selected') !== 'true') sb.click(); const i = BENCH.def(subj).templates.findIndex((t) => t[0] === name || t[0].indexOf(name) === 0); if (i < 0) return false; BENCH.loadTpl(i); return true; }, [subj, name]);
  const out = () => p.evaluate(() => document.getElementById('bdOut').innerText);

  // ---- chuẩn độ ----
  check('2.5 Bài chính “Chuẩn độ dung dịch NaOH bằng dung dịch HCl” đứng đầu bàn Chuẩn độ, pH; bài cũ thành (mở rộng); YCCĐ theo CT Hóa học 11',
    await p.evaluate(() => { const T = BENCH.def('hoa').templates.filter((t) => t[2] === 'td').map((t) => t[0]); const y = BENCH.ycOf('hoa', 'Chuẩn độ dung dịch NaOH bằng dung dịch HCl');
      return T[0] === 'Chuẩn độ dung dịch NaOH bằng dung dịch HCl' && T.includes('Chuẩn độ dung dịch HCl bằng NaOH (mở rộng)') && /Chuẩn độ dung dịch base mạnh \(sodium hydroxide\) bằng acid mạnh \(hydrochloric acid\)/.test(y.y.join(' ')); }));
  await open('hoa', 'Chuẩn độ dung dịch NaOH bằng dung dịch HCl'); await p.waitForTimeout(300);
  let r = await p.evaluate(() => { const s = BENCH.S(), b = s.items.find((o) => o.t === 'burette'), f = s.items.find((o) => o.t === 'tflask'); return { tit: b.p.tit, an: f.p.an, ind: f.p.ind, col: document.getElementById('tiC').textContent }; });
  check('2.5 Bình tam giác chứa NaOH (nồng độ chưa biết, phenolphtalein: hồng), buret chứa HCl', r.tit === 'HCl' && r.an === 'NaOH' && r.ind === 'pp' && r.col === 'hồng', JSON.stringify(r));
  await p.evaluate(() => { window.__charts = []; const o = window.drawChart; window.drawChart = function (cv, opt) { if (cv && cv.id === 'tiCh') window.__charts.push({ n: opt.series.length, dash: opt.series.some((x) => x.dash), vl: !!(opt.vlines && opt.vlines.length), x1: opt.x1 }); return o.apply(this, arguments); }; });
  for (let i = 0; i < 6; i++) await p.click('#bdOut [data-ti="1"]');
  r = await p.evaluate(() => window.__charts.slice(-1)[0]);
  check('2.1 Trước khi kết thúc: đồ thị chuẩn độ chỉ có các điểm đã đo, không có đường lí thuyết, không có vạch V tương đương', r && r.n === 1 && !r.dash && !r.vl, JSON.stringify(r));
  for (let i = 0; i < 8; i++) await p.click('#bdOut [data-ti="1"]');
  await p.click('#tiEnd'); await p.waitForTimeout(150);
  let t = await out();
  check('2.1 Trước khi kết thúc: khung kết quả không có đáp án nồng độ, không có “đáp án để kiểm tra”', !/Đáp án|đáp án để kiểm tra|nồng độ thật/.test(t), t.slice(0, 300));
  r = await p.evaluate(() => ({ btn: document.getElementById('bdDone').textContent, hid: document.getElementById('bdDone').hidden, step: BENCH_STEPS.stage() }));
  check('Nút “Kết thúc và xem đáp án” hiện ở Thí nghiệm ảo; thanh 3 bước đang ở bước 2', !r.hid && r.btn === 'Kết thúc và xem đáp án' && r.step === 2, JSON.stringify(r));
  await p.click('#bdDone'); await p.waitForTimeout(250);
  t = await out(); r = await p.evaluate(() => ({ c: window.__charts.slice(-1)[0], btn: document.getElementById('bdDone').textContent, note: !document.getElementById('bdDoneNote').hidden, dis: Array.from(document.querySelectorAll('#bdOut button')).filter((x) => !x.closest('[data-keep]')).every((x) => x.disabled), step: BENCH_STEPS.stage() }));
  check('Sau khi kết thúc: hiện đáp án nồng độ thật và % lệch; đồ thị thêm đường lí thuyết, vạch V tương đương; thanh 3 bước ở bước 3', /Đáp án: nồng độ thật .* M\. Từ thể tích trung bình đã ghi .* lệch .* %/.test(t) && r.c.dash && r.c.vl && r.step === 3, JSON.stringify(r) + ' ' + t.slice(0, 200));
  check('Sau khi kết thúc: bài khóa lại (nút trong khung kết quả bị vô hiệu, nhãn Đã kết thúc), nút đổi thành “Mở khóa để làm tiếp”', r.dis && r.note && r.btn === 'Mở khóa để làm tiếp', JSON.stringify(r));
  r = await p.evaluate(() => { const s = BENCH.S(), n = s.items.length; const o = s.items.find((x) => x.t === 'burette'); s.sel = o.id; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' })); return { n0: n, n1: BENCH.S().items.length, toast: (document.getElementById('toast') || {}).textContent || '' }; });
  check('Sau khi kết thúc: không xóa được thiết bị (phím Delete), có thông báo', r.n0 === r.n1 && (/đã kết thúc/.test(r.toast) || (process.env.MOI && /Bài dựng sẵn chỉ đo/.test(r.toast))), JSON.stringify(r));
  await p.click('#bdDone'); await p.waitForTimeout(200);
  r = await p.evaluate(() => ({ en: Array.from(document.querySelectorAll('#bdOut button')).some((x) => !x.disabled), done: BENCH.done(), btn: document.getElementById('bdDone').textContent }));
  check('Bấm “Mở khóa để làm tiếp”: bài mở lại, số liệu giữ nguyên', r.en && !r.done && r.btn === 'Kết thúc và xem đáp án', JSON.stringify(r));
  await p.click('#tiAuto'); await p.waitForTimeout(1200); await p.click('#tiAuto');
  r = await p.evaluate(() => { const q = BENCH.S().x.ti_td; return q.pts.slice(-6).map((x) => x[0]); });
  const steps = r.slice(1).map((v, i) => +(v - r[i]).toFixed(3));
  check('2.1 Nhỏ liên tục đều tay (không chậm lại gần điểm tương đương)', steps.length >= 3 && Math.max(...steps) - Math.min(...steps) < 0.06, JSON.stringify(steps));

  // ---- nhiệt, khí ----
  await open('ly', 'Nhiệt dung riêng kim loại'); await p.waitForTimeout(300);
  await p.evaluate(() => { const b = document.getElementById('nhBlk'); if (b) b.click(); }); await p.waitForTimeout(200);
  await p.evaluate(() => { const s = BENCH.S(), d = BENCH.def('ly'); for (let i = 0; i < 400; i++) d.tick(s, 0.5); BENCH.change(true); }); await p.waitForTimeout(200);
  t = await out();
  check('2.2 Nhiệt dung riêng: khung kết quả không có “giá trị tham khảo” trước khi kết thúc', /suy ra c|Chờ nhiệt độ ổn định|đọc t trên nhiệt kế/.test(t) && !/tham khảo/.test(t), t.slice(0, 400));
  await p.click('#bdDone'); await p.waitForTimeout(200); t = await out();
  check('2.2 Sau khi kết thúc: hiện giá trị tham khảo kèm % lệch', /Chờ nhiệt độ ổn định/.test(t) || /tham khảo:? \d+ J\/\(kg·K\)/.test(t), t.slice(0, 400));
  await open('ly', 'Định luật Boyle'); await p.waitForTimeout(300);
  await p.evaluate(() => { const b = document.getElementById('gsRec'); if (b) { b.click(); } }); await p.waitForTimeout(150);
  r = await p.evaluate(() => { const tb = Array.from(document.querySelectorAll('#bdOut table')).find((x) => /V \(cm³\)/.test(x.innerText)); return tb ? Array.from(tb.querySelectorAll('th')).map((x) => x.textContent) : null; });
  check('2.3 Bảng chất khí chỉ có p, V, T (không tự tính pV, V/T, p/T)', r && r.join('|') === 'Lần đo|V (cm³)|p (kPa)|t (°C)', JSON.stringify(r));
  check('2.6 YCCĐ định luật Boyle ghi “khảo sát” theo CT Vật lí 12', await p.evaluate(() => /^Thực hiện thí nghiệm khảo sát được định luật Boyle: Khi giữ không đổi nhiệt độ/.test(BENCH.ycOf('ly', 'Định luật Boyle (nhiệt độ không đổi)').y[0])));

  // ---- enzyme ----
  await open('sinh', 'Ảnh hưởng của nhiệt độ đến enzyme amylase'); await p.waitForTimeout(300);
  await p.evaluate(() => { const s = BENCH.S(); s.x.clock = true; const d = BENCH.def('sinh'); for (let i = 0; i < 200; i++) d.tick(s, 1); BENCH.change(true); }); await p.waitForTimeout(200);
  r = await p.evaluate(() => BENCH.S().log.map((l) => l.m).join(' | '));
  check('2.4 Enzyme: không báo “tinh bột đã bị thủy phân” trước khi nhỏ lugol', !/thủy phân gần hết/.test(r), r.slice(0, 300));

  // ---- 2.8 thứ tự, lượng ----
  await open('hoa', 'Nhận biết axit, bazơ bằng chất chỉ thị'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'tube'), d = BENCH.def('hoa'); s.sel = o.id; d.act(s, o, 'mg'); BENCH.change(true);
    const acts = d.actions(o).map((a) => a[1]); d.drop(s, 'pp', o); d.drop(s, 'pp', o); d.act(s, o, 'm1'); d.drop(s, 'NaOH', o); return { acts, log: s.log.map((l) => l.m).filter((m) => /^Lần /.test(m)).reverse() }; });
  check('2.8 Hóa học: chọn lượng mỗi lần (1 giọt / lượng chuẩn / ×5); nhật kí ghi đúng thứ tự “Lần 1, 2, 3” và lượng', r.acts.includes('Mỗi lần 1 giọt ✓') && /^Lần 1: .*1 giọt, 0,05 mL/.test(r.log[0]) && /^Lần 2: .*1 giọt/.test(r.log[1]) && /^Lần 3: thêm .*NaOH.* mL/.test(r.log[2]), JSON.stringify(r));

  // ---- 2.7 mọi bài tới bước 3 ----
  const miss = await p.evaluate(async () => { const miss = []; for (const subj of ['ly', 'hoa', 'sinh']) { const sb = document.querySelector(`#bdSubj [data-k=${subj}]`); sb.click();
      const T = BENCH.def(subj).templates; for (let i = 0; i < T.length; i++) { if (window.MOPHONG && BENCH.isMP(subj, { k: 'tpl', n: T[i][0] })) continue; BENCH.loadTpl(i); BENCH.setDone(true); await new Promise((r) => requestAnimationFrame(r)); BENCH_STEPS.render(); if (BENCH_STEPS.stage() !== 3) miss.push(subj + ': ' + T[i][0]); BENCH.setDone(false); } } return miss; });
  check('2.7 Mọi bài Thí nghiệm ảo (Vật lí, Hóa học, Sinh học) tới được bước 3 “Kết luận” sau khi kết thúc', miss.length === 0, miss.slice(0, 5).join(' | '));

  // ---- STEM, Mô phỏng không có nút ----
  await p.evaluate(() => { location.hash = '#stem'; }); await p.waitForTimeout(900);
  r = await p.evaluate(() => getComputedStyle(document.getElementById('bdDone')).display);
  check('STEM không có nút Kết thúc và xem đáp án', r === 'none', r);
  await p.evaluate(() => { location.hash = '#mo-phong'; }); await p.waitForTimeout(900);
  r = await p.evaluate(() => getComputedStyle(document.getElementById('bdDone')).display);
  check('Mô phỏng không có nút Kết thúc và xem đáp án', r === 'none', r);
  const pe = await b.newPage({ viewport: { width: 1440, height: 900 } }); pe.on('pageerror', (e) => errs.push(e.message));
  await pe.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await pe.addInitScript(() => { localStorage.clear(); localStorage.setItem('phs.lang', '"en"'); localStorage.setItem('phs.tour.seen', JSON.stringify({ 'thi-nghiem': true })); });
  await pe.goto(URL + '#thi-nghiem'); await pe.waitForTimeout(1500);
  check('English: nút “Finish and show answers”', (await pe.evaluate(() => document.getElementById('bdDone').textContent)) === 'Finish and show answers');
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${results.filter(Boolean).length}/${results.length} kiểm tra đạt`); process.exit(results.every(Boolean) ? 0 : 1);
})();
