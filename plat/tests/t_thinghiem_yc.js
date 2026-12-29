// Thí nghiệm ảo, STEM: mục tiêu – yêu cầu cần đạt cho mọi bài, nút Dừng / Tiếp tục, bài bổ sung theo Chương trình 2018.
// Chạy trong thư mục plat sau khi dựng: node tests/t_thinghiem_yc.js
// MOI=1 (cần build.py --moi): chạy trên giao diện mới
const { chromium } = require('playwright');
const path = require('path');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1500, height: 950 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p.goto('file://' + path.resolve(process.env.MOI ? 'dist/moi.html' : 'dist/index.html') + '#thi-nghiem'); await p.waitForTimeout(1500);
  const tplIdx = (s, re) => p.evaluate(([s, re]) => BENCH.def(s).templates.findIndex((t) => new RegExp(re).test(t[0])), [s, re]);
  const open = async (s, re) => { const i = await tplIdx(s, re); await p.evaluate((i) => BENCH.loadTpl(i), i); await p.waitForTimeout(250); return i; };

  // ===== Mục tiêu, yêu cầu cần đạt: đủ mọi bài =====
  const cov = await p.evaluate(() => { const out = {}; for (const s of ['ly', 'hoa', 'sinh', 'toan']) { const d = BENCH.def(s); out[s] = { n: d.templates.length, miss: d.templates.map((t) => t[0]).filter((n) => { const e = BENCH.ycOf(s, n); return !e || !e.m || !e.c || !(e.y || []).filter(Boolean).length; }) }; }
    out.sims = LAB.SIMS.filter((x) => { const e = (window.LAB_YC || {})[x.k]; return !e || !e.m || !(e.y || []).length; }).map((x) => x.k); return out; });
  for (const s of ['ly', 'hoa', 'sinh', 'toan']) check(`${s}: mọi bài (${cov[s].n}) có mục tiêu và yêu cầu cần đạt`, cov[s].miss.length === 0, cov[s].miss.join('; '));
  check('8 mô phỏng hoàn chỉnh có mục tiêu và yêu cầu cần đạt', cov.sims.length === 0, cov.sims.join(','));
  await p.evaluate(() => document.querySelector('#bdSubj [data-k=ly]').click()); await open('ly', 'cổng quang điện');
  const card = await p.evaluate(() => { const e = document.getElementById('bdYC'); return { vis: !e.hidden, t: e.innerText }; });
  check('Mở bài: thẻ Mục tiêu và Yêu cầu cần đạt hiện dưới tên bài', card.vis && /Mục tiêu/i.test(card.t) && /Yêu cầu cần đạt/i.test(card.t) && /Vật lí 10/.test(card.t), card.t.slice(0, 120));
  await p.evaluate(() => { const b = document.getElementById('bdClear'); b.click(); b.click(); }); await p.waitForTimeout(200);
  check('Bàn tự lắp (không phải bài mẫu): không hiện thẻ', await p.evaluate(() => document.getElementById('bdYC').hidden));
  await p.evaluate(() => BENCH.enterSim('pend')); await p.waitForTimeout(400);
  check('Mô phỏng hoàn chỉnh: hiện thẻ mục tiêu, yêu cầu cần đạt', await p.evaluate(() => !document.getElementById('bdSimYC').hidden && /chu kì/.test(document.getElementById('bdSimYC').innerText)));
  await p.evaluate(() => BENCH.exitSim());

  // ===== Dừng / Tiếp tục =====
  await open('ly', 'cổng quang điện');
  check('Chưa chạy: không hiện nút Dừng', await p.evaluate(() => document.getElementById('bdStop').hidden));
  await p.click('#bdOut button:has-text("Thả xe"), #bdProps button:has-text("Thả xe")'); await p.waitForTimeout(300);
  check('Đang đo: hiện nút Dừng', await p.evaluate(() => !document.getElementById('bdStop').hidden && document.getElementById('bdStop').textContent === 'Dừng'));
  await p.click('#bdStop'); await p.waitForTimeout(100);
  const snap = () => p.evaluate(() => document.getElementById('bdCv').toDataURL().length + '|' + document.getElementById('bdOut').innerText);
  const s1 = await snap(); await p.waitForTimeout(600); const s2 = await snap();
  check('Bấm Dừng: quá trình đứng yên, số liệu giữ nguyên, nút đổi thành Tiếp tục', s1 === s2 && await p.evaluate(() => BENCH.halted() && document.getElementById('bdStop').textContent === 'Tiếp tục' && !document.getElementById('bdHalted').hidden));
  await p.click('#bdStop'); await p.waitForTimeout(400);
  check('Bấm Tiếp tục: chạy tiếp', await p.evaluate(() => !BENCH.halted()) && (await snap()) !== s2);
  await p.evaluate(() => document.querySelector('#bdSubj [data-k=hoa]').click()); await open('hoa', 'Chuẩn độ dung dịch NaOH');
  await p.click('#bdOut button:has-text("Mở khóa nhỏ liên tục"), #bdProps button:has-text("Mở khóa nhỏ liên tục")'); await p.waitForTimeout(300);
  check('Hóa – chuẩn độ liên tục: có nút Dừng', await p.evaluate(() => !document.getElementById('bdStop').hidden));
  await p.evaluate(() => document.querySelector('#bdSubj [data-k=sinh]').click()); await open('sinh', 'nuôi cấy mô: tỉ lệ|Nuôi cấy mô: tỉ lệ');
  await p.click('#bdOut button:has-text("Bắt đầu nuôi cấy"), #bdProps button:has-text("Bắt đầu nuôi cấy")'); await p.waitForTimeout(300);
  check('Sinh – nuôi cấy 42 ngày: có nút Dừng', await p.evaluate(() => !document.getElementById('bdStop').hidden));
  await p.evaluate(() => BENCH.enterSim('proj')); await p.waitForTimeout(400); await p.click('#jGo'); await p.waitForTimeout(150);
  check('Mô phỏng ném xiên: có nút Dừng khi vật đang bay', await p.evaluate(() => !document.querySelector('#jStop').hidden));
  await p.evaluate(() => BENCH.exitSim());

  // ===== Bài bổ sung =====
  await p.evaluate(() => document.querySelector('#bdSubj [data-k=ly]').click());
  check('Vật lý có bàn Khối lượng riêng – chất lỏng và Âm thanh – dao động kí', await p.evaluate(() => { const b = BENCH.def('ly').benches.map((x) => x[0]); return b.includes('luu') && b.includes('am'); }));
  await open('ly', 'Archimedes');
  await p.evaluate(() => { const o = BENCH.S().items.find((x) => x.t === 'arch'); o.p.dep = 100; BENCH.change(); }); await p.waitForTimeout(150);
  const fa = await p.evaluate(() => document.getElementById('bdOut').innerText);
  check('Lực đẩy Archimedes: trước khi kết thúc chỉ có số chỉ lực kế (P ≈ 2,65 N, lực kế ĐCNN 0,1 N), không có F_A tính sẵn', /lực kế khi vật ở ngoài không khí P\s*2,[5-8] N/.test(fa) && !/Đáp án/.test(fa), fa.slice(0, 300));
  await p.click('#bdDone'); await p.waitForTimeout(150);
  check('Lực đẩy Archimedes: sau khi kết thúc có đáp án F_A ≈ 0,98 N', /Đáp án: F_A = 0,98\d? N/.test(await p.evaluate(() => document.getElementById('bdOut').innerText)));
  await open('ly', 'Áp suất chất lỏng');
  await p.evaluate(() => { const o = BENCH.S().items.find((x) => x.t === 'press'); o.p.h = 20; BENCH.change(); }); await p.waitForTimeout(150);
  const pt = await p.evaluate(() => document.getElementById('bdOut').innerText);
  check('Áp suất chất lỏng: nước, h = 20 cm → cảm biến chỉ ≈ 103,29 kPa, chưa có Δp tính sẵn', /cảm biến áp suất p\s*103,(2\d|3\d) kPa/.test(pt) && !/Đáp án/.test(pt), pt.slice(0, 300));
  await p.click('#bdDone'); await p.waitForTimeout(150);
  check('Áp suất chất lỏng: sau khi kết thúc có đáp án Δp = ρgh = 1,96 kPa', /Δp = ρgh = 1,96 kPa/.test(await p.evaluate(() => document.getElementById('bdOut').innerText)));
  await open('ly', 'khối lượng riêng bằng cân');
  await p.click('#dnW'); await p.click('#dnC'); await p.click('#dnRec'); await p.waitForTimeout(150);
  check('Khối lượng riêng: ghi m, V₁, V₂ từ cân và bình chia độ vào sổ thí nghiệm, nhắc công thức ρ = m/V (từ giai đoạn 3 học sinh tự tính)', await p.evaluate(() => /ρ = m\/V/.test(document.getElementById('bdOut').innerText) && NOTEBOOK.state(BENCH.S(), 'dn_luu').rows.length === 1));
  await open('ly', 'Đo tần số âm bằng dao động kí');
  check('Dao động kí: âm thoa 440 Hz, 0,5 ms/ô → đọc khoảng 4,5 ô một chu kì (ĐCNN 0,2 ô)', /4,[4-8] ô/.test(await p.evaluate(() => document.getElementById('bdOut').innerText)));
  await open('ly', 'Định luật Hooke');
  check('Định luật Hooke: có bài riêng ở bàn Cơ học', await p.evaluate(() => BENCH.S().bench === 'co' && BENCH.S().items.some((x) => x.t === 'hooke')));
  await p.evaluate(() => document.querySelector('#bdSubj [data-k=hoa]').click()); await open('hoa', 'Nước cứng');
  check('Hóa – Nước cứng: có thuốc thử nước cứng tạm thời, vĩnh cửu, xà phòng', await p.evaluate(() => ['hardT', 'hardP', 'soap'].every((k) => BENCH.def('hoa').T[k])));
  await open('hoa', 'ammonia');
  check('Hóa – Tính chất của ammonia: mở được, có dung dịch NH₃', await p.evaluate(() => BENCH.S().items.some((o) => o.c && o.c.NH3)));
  // ===== 3 bài bổ sung (phiên bản 38) =====
  const out = () => p.evaluate(() => document.getElementById('bdOut').innerText);
  await open('hoa', 'Pha chế dung dịch theo nồng độ');
  await p.fill('#ddCalc', '10'); await p.click('#ddChk'); await p.waitForTimeout(120);
  check('Pha chế dung dịch: tính đúng 10 g NaCl cho 100 g dung dịch 10 %', /Đúng/.test(await out()));
  await p.fill('#ddW', '10'); await p.click('#ddPut'); await p.fill('#ddWa', '90'); await p.click('#ddAdd'); await p.waitForTimeout(150);
  check('Pha chế dung dịch: 10 g NaCl + 90 g nước → Đạt (C% = 10 %)', /Đạt:/.test(await out()) && !/Chưa đạt:/.test(await out()), (await out()).slice(0, 300));
  await p.click('#ddRe'); await p.evaluate(() => { const o = BENCH.S().items.find((x) => x.t === 'prep'); o.p.task = 'cuso4'; BENCH.change(); }); await p.waitForTimeout(120);
  await p.fill('#ddW', '2'); await p.click('#ddPut'); await p.click('#ddFill'); await p.waitForTimeout(150);
  check('Pha chế CuSO₄ 0,1 M: cân thiếu (2 g thay vì 2,5 g) → Chưa đạt', /Chưa đạt:/.test(await out()));
  await p.locator('#bdMain').screenshot({ path: require('path').join(require('os').tmpdir(), 'shot_v38_dungdich.png') });
  await open('hoa', 'vật liệu polymer');
  for (const m of ['pe', 'pf', 'silk']) {
    await p.evaluate((m) => { const o = BENCH.S().items.find((x) => x.t === 'poly'); o.p.mat = m; BENCH.change(); }, m); await p.waitForTimeout(80);
    for (const t of ['heat', 'burn', 'acet', 'naoh', 'pull']) { await p.click('#bdOut [data-pt=' + t + ']'); await p.waitForTimeout(40); }
  }
  const pl = await out();
  check('Polymer: đủ 5 thử nghiệm với 3 mẫu → phân loại nhiệt dẻo, nhiệt rắn, tơ thiên nhiên', /Đạt:/.test(pl) && /nhiệt rắn/i.test(pl) && /nhiệt dẻo/i.test(pl), pl.slice(0, 300));
  await p.locator('#bdMain').screenshot({ path: require('path').join(require('os').tmpdir(), 'shot_v38_polymer.png') });
  await p.evaluate(() => document.querySelector('#bdSubj [data-k=sinh]').click()); await open('sinh', 'Quan sát khí khổng');
  const setK = (k, v) => p.evaluate(([k, v]) => { const o = BENCH.S().items.find((x) => x.t === 'stoma'); o.p[k] = v; BENCH.change(); }, [k, v]);
  const dens = async () => { const m = (await out()).match(/Mật độ khí khổng\s*([\d.]+)/); return m ? +m[1].replace(/\./g, '') : NaN; };
  const dDown = await dens(); await setK('side', 'up'); await p.waitForTimeout(100); const dUp = await dens();
  check('Khí khổng (thài lài tía): mặt dưới nhiều hơn mặt trên', dDown > dUp * 3, dDown + ' / ' + dUp);
  await p.click('#kkRec'); await setK('side', 'down'); await p.click('#kkRec'); await setK('cond', 'dark'); await p.waitForTimeout(100);
  check('Khí khổng: trong tối thì đóng', /Đóng/.test(await out()));
  await p.click('#kkRec'); await p.waitForTimeout(120);
  check('Khí khổng: ghi hai mặt lá, hai điều kiện → Đạt', /Đạt:/.test(await out()) && (await p.locator('#bdOut table tbody tr').count()) === 3 && /Đang đóng/.test(await out()));
  await setK('cond', 'light'); await p.waitForTimeout(100);
  await p.locator('#bdMain').screenshot({ path: require('path').join(require('os').tmpdir(), 'shot_v38_khikhong.png') });
  await p.evaluate(() => document.querySelector('#bdSubj [data-k=hoa]').click());

  // ===== STEM =====
  await p.evaluate(() => { location.hash = 'stem'; }); await p.waitForTimeout(800);
  for (const lv of ['thcs', 'thpt']) {
    await p.evaluate((lv) => { const x = document.querySelector('#stemLv [data-k=' + lv + ']'); x && x.click(); }, lv); await p.waitForTimeout(400);
    const m = await p.evaluate(() => { const d = BENCH.def('stem'); return [d.templates.length, d.templates.map((t) => t[0]).filter((n) => !BENCH.ycOf('stem', n))]; });
    check(`STEM ${lv.toUpperCase()}: mọi mẫu (${m[0]}) có mục tiêu và yêu cầu cần đạt`, m[1].length === 0, m[1].join('; '));
  }
  // THCS và THPT là hai bộ bài khác nhau; phần Yêu cầu nâng cao chỉ có ở THPT
  const lvNames = {};
  for (const lv of ['thcs', 'thpt']) { await p.evaluate((lv) => { const x = document.querySelector('#stemLv [data-k=' + lv + ']'); x && x.click(); }, lv); await p.waitForTimeout(300); lvNames[lv] = await p.evaluate(() => BENCH.def('stem').templates.map((t) => t[0])); }
  const both = lvNames.thcs.filter((n) => lvNames.thpt.includes(n));
  check('STEM: THCS (' + lvNames.thcs.length + ' bài) và THPT (' + lvNames.thpt.length + ' bài) không trùng bài nào', both.length === 0 && lvNames.thcs.length >= 20 && lvNames.thpt.length >= 25, both.join('; '));
  const advAt = async (lv, name) => { await p.evaluate((lv) => { const x = document.querySelector('#stemLv [data-k=' + lv + ']'); x && x.click(); }, lv); await p.waitForTimeout(300);
    const i = await p.evaluate((n) => BENCH.def('stem').templates.findIndex((t) => t[0] === n), name); if (i < 0) return null;
    await p.evaluate((i) => BENCH.loadTpl(i), i); await p.waitForTimeout(300); return p.evaluate(() => document.getElementById('bdOut').innerText); };
  const thcsBox = await advAt('thcs', 'Hộp giữ nhiệt cho cơm trưa'), thptBox = await advAt('thpt', 'Hộp giữ nhiệt: hệ số truyền nhiệt, giữ ấm 5 giờ');
  check('STEM THCS – Hộp giữ nhiệt: chỉ tiêu chí THCS, không có Yêu cầu nâng cao', !!thcsBox && !/Yêu cầu nâng cao/.test(thcsBox) && /sau 3 giờ/.test(thcsBox));
  check('STEM THPT – Hộp giữ nhiệt: có Yêu cầu nâng cao (5 giờ, hệ số UA)', !!thptBox && /Yêu cầu nâng cao \(THPT\)/.test(thptBox) && /ít nhất 5 giờ/.test(thptBox) && /UA/.test(thptBox));
  check('STEM THPT: bài mới có mục tiêu theo môn THPT', /Vật lí 12/.test(await p.evaluate(() => document.getElementById('bdYC').innerText)));
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));

  // ===== English =====
  const p2 = await ctx.newPage(); await p2.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p2.addInitScript(() => { try { localStorage.setItem('phs.lang', '"en"'); } catch (e) {} });
  await p2.goto('file://' + path.resolve(process.env.MOI ? 'dist/moi.html' : 'dist/index.html') + '#thi-nghiem'); await p2.waitForTimeout(1500); await p2.evaluate(() => document.querySelector('#bdSubj [data-k=ly]').click());
  const i2 = await p2.evaluate(() => BENCH.def('ly').templates.findIndex((t) => /cổng quang điện/.test(t[0]))); await p2.evaluate((i) => BENCH.loadTpl(i), i2); await p2.waitForTimeout(300);
  await p2.click('#bdOut button:has-text("Release"), #bdProps button:has-text("Release"), #bdOut button:has-text("Thả xe")'); await p2.waitForTimeout(300);
  const en = await p2.evaluate(() => ({ yc: document.getElementById('bdYC').innerText, stop: document.getElementById('bdStop').textContent }));
  check('English: nhãn Objective, Learning outcomes, nút Stop', /Objective/i.test(en.yc) && /Learning outcomes/i.test(en.yc) && en.stop === 'Stop', JSON.stringify(en).slice(0, 160));
  await b.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
