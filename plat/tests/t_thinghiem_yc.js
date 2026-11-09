// Thí nghiệm ảo, STEM: mục tiêu – yêu cầu cần đạt cho mọi bài, nút Dừng / Tiếp tục, bài bổ sung theo Chương trình 2018.
// Chạy trong thư mục plat sau khi dựng: node tests/t_thinghiem_yc.js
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
  await p.goto('file://' + path.resolve('dist/index.html') + '#thi-nghiem'); await p.waitForTimeout(1500);
  const tplIdx = (s, re) => p.evaluate(([s, re]) => BENCH.def(s).templates.findIndex((t) => new RegExp(re).test(t[0])), [s, re]);
  const open = async (s, re) => { const i = await tplIdx(s, re); await p.evaluate((i) => BENCH.loadTpl(i), i); await p.waitForTimeout(250); return i; };

  // ===== Mục tiêu, yêu cầu cần đạt: đủ mọi bài =====
  const cov = await p.evaluate(() => { const out = {}; for (const s of ['ly', 'hoa', 'sinh', 'toan']) { const d = BENCH.def(s); out[s] = { n: d.templates.length, miss: d.templates.map((t) => t[0]).filter((n) => { const e = BENCH.ycOf(s, n); return !e || !e.m || !e.c || !(e.y || []).filter(Boolean).length; }) }; }
    out.sims = LAB.SIMS.filter((x) => { const e = (window.LAB_YC || {})[x.k]; return !e || !e.m || !(e.y || []).length; }).map((x) => x.k); return out; });
  for (const s of ['ly', 'hoa', 'sinh', 'toan']) check(`${s}: mọi bài (${cov[s].n}) có mục tiêu và yêu cầu cần đạt`, cov[s].miss.length === 0, cov[s].miss.join('; '));
  check('8 mô phỏng hoàn chỉnh có mục tiêu và yêu cầu cần đạt', cov.sims.length === 0, cov.sims.join(','));
  await p.click('#bdSubj [data-k=ly]'); await open('ly', 'cổng quang điện');
  const card = await p.evaluate(() => { const e = document.getElementById('bdYC'); return { vis: !e.hidden, t: e.innerText }; });
  check('Mở bài: thẻ Mục tiêu và Yêu cầu cần đạt hiện dưới tên bài', card.vis && /Mục tiêu/i.test(card.t) && /Yêu cầu cần đạt/i.test(card.t) && /Vật lí 10/.test(card.t), card.t.slice(0, 120));
  await p.click('#bdClear'); await p.click('#bdClear'); await p.waitForTimeout(200);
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
  await p.click('#bdSubj [data-k=hoa]'); await open('hoa', 'Chuẩn độ dung dịch HCl');
  await p.click('#bdOut button:has-text("Mở khóa nhỏ liên tục"), #bdProps button:has-text("Mở khóa nhỏ liên tục")'); await p.waitForTimeout(300);
  check('Hóa – chuẩn độ liên tục: có nút Dừng', await p.evaluate(() => !document.getElementById('bdStop').hidden));
  await p.click('#bdSubj [data-k=sinh]'); await open('sinh', 'nuôi cấy mô: tỉ lệ|Nuôi cấy mô: tỉ lệ');
  await p.click('#bdOut button:has-text("Bắt đầu nuôi cấy"), #bdProps button:has-text("Bắt đầu nuôi cấy")'); await p.waitForTimeout(300);
  check('Sinh – nuôi cấy 42 ngày: có nút Dừng', await p.evaluate(() => !document.getElementById('bdStop').hidden));
  await p.evaluate(() => BENCH.enterSim('proj')); await p.waitForTimeout(400); await p.click('#jGo'); await p.waitForTimeout(150);
  check('Mô phỏng ném xiên: có nút Dừng khi vật đang bay', await p.evaluate(() => !document.querySelector('#jStop').hidden));
  await p.evaluate(() => BENCH.exitSim());

  // ===== Bài bổ sung =====
  await p.click('#bdSubj [data-k=ly]');
  check('Vật lý có bàn Khối lượng riêng – chất lỏng và Âm thanh – dao động kí', await p.evaluate(() => { const b = BENCH.def('ly').benches.map((x) => x[0]); return b.includes('luu') && b.includes('am'); }));
  await open('ly', 'Archimedes');
  await p.evaluate(() => { const o = BENCH.S().items.find((x) => x.t === 'arch'); o.p.dep = 100; BENCH.change(); }); await p.waitForTimeout(150);
  const fa = await p.evaluate(() => document.getElementById('bdOut').innerText);
  check('Lực đẩy Archimedes: vật nhôm 100 cm³ chìm hẳn trong nước, F_A ≈ 0,98 N', /F_A = P − F\s*0,98 N/.test(fa), fa.slice(0, 200));
  await open('ly', 'Áp suất chất lỏng');
  await p.evaluate(() => { const o = BENCH.S().items.find((x) => x.t === 'press'); o.p.h = 20; BENCH.change(); }); await p.waitForTimeout(150);
  check('Áp suất chất lỏng: nước, h = 20 cm → Δp ≈ 1,96 kPa', /1,96 kPa/.test(await p.evaluate(() => document.getElementById('bdOut').innerText)));
  await open('ly', 'khối lượng riêng bằng cân');
  await p.click('#dnW'); await p.click('#dnC'); await p.waitForTimeout(150);
  check('Khối lượng riêng: tính ρ = m/V và so với bảng tra', /ρ = m\/\(V₂ − V₁\)/.test(await p.evaluate(() => document.getElementById('bdOut').innerText)));
  await open('ly', 'dao động kí');
  check('Dao động kí: âm thoa 440 Hz, 0,5 ms/ô → 4,5 ô một chu kì', /4,5 ô/.test(await p.evaluate(() => document.getElementById('bdOut').innerText)));
  await open('ly', 'Định luật Hooke');
  check('Định luật Hooke: có bài riêng ở bàn Cơ học', await p.evaluate(() => BENCH.S().bench === 'co' && BENCH.S().items.some((x) => x.t === 'hooke')));
  await p.click('#bdSubj [data-k=hoa]'); await open('hoa', 'Nước cứng');
  check('Hóa – Nước cứng: có thuốc thử nước cứng tạm thời, vĩnh cửu, xà phòng', await p.evaluate(() => ['hardT', 'hardP', 'soap'].every((k) => BENCH.def('hoa').T[k])));
  await open('hoa', 'amoniac');
  check('Hóa – Tính chất của amoniac: mở được, có dung dịch NH₃', await p.evaluate(() => BENCH.S().items.some((o) => o.c && o.c.NH3)));

  // ===== STEM =====
  await p.evaluate(() => { location.hash = 'stem'; }); await p.waitForTimeout(800);
  for (const lv of ['thcs', 'thpt']) {
    await p.evaluate((lv) => { const x = document.querySelector('#stemLv [data-k=' + lv + ']'); x && x.click(); }, lv); await p.waitForTimeout(400);
    const m = await p.evaluate(() => { const d = BENCH.def('stem'); return [d.templates.length, d.templates.map((t) => t[0]).filter((n) => !BENCH.ycOf('stem', n))]; });
    check(`STEM ${lv.toUpperCase()}: mọi mẫu (${m[0]}) có mục tiêu và yêu cầu cần đạt`, m[1].length === 0, m[1].join('; '));
  }
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));

  // ===== English =====
  const p2 = await ctx.newPage(); await p2.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p2.addInitScript(() => { try { localStorage.setItem('phs.lang', '"en"'); } catch (e) {} });
  await p2.goto('file://' + path.resolve('dist/index.html') + '#thi-nghiem'); await p2.waitForTimeout(1500); await p2.click('#bdSubj [data-k=ly]');
  const i2 = await p2.evaluate(() => BENCH.def('ly').templates.findIndex((t) => /cổng quang điện/.test(t[0]))); await p2.evaluate((i) => BENCH.loadTpl(i), i2); await p2.waitForTimeout(300);
  await p2.click('#bdOut button:has-text("Release"), #bdProps button:has-text("Release"), #bdOut button:has-text("Thả xe")'); await p2.waitForTimeout(300);
  const en = await p2.evaluate(() => ({ yc: document.getElementById('bdYC').innerText, stop: document.getElementById('bdStop').textContent }));
  check('English: nhãn Objective, Learning outcomes, nút Stop', /Objective/i.test(en.yc) && /Learning outcomes/i.test(en.yc) && en.stop === 'Stop', JSON.stringify(en).slice(0, 160));
  await b.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
