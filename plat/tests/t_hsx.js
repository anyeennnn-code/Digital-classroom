// Thanh cuộn ngang (HSX: core/app.js, toanpad/src/09_khoi_dong.js): thanh thẻ ToánPad trong khung bên cạnh NoteMath và hàng chủ đề
// Thí nghiệm ảo không đủ chỗ thì có thanh cuộn, mép còn nội dung mờ dần, giữ chuột kéo ngang, lăn chuột cuộn ngang, thẻ đang chọn
// luôn trong tầm nhìn, kéo xong không tính là bấm. Chạy trong plat: node tests/t_hsx.js
const { chromium } = require('playwright'); const path = require('path');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
(async () => {
  const b = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p.goto('file://' + path.resolve('dist/index.html') + '#notemath'); await p.waitForTimeout(1500);
  await p.evaluate(() => NOTEMATH.dock.show('toan')); await p.waitForTimeout(2000);
  const f = p.frame({ url: /toanpad/ }); const fr = await p.evaluate(() => { const r = document.getElementById('nmTpFrame').getBoundingClientRect(); return { l: r.left, t: r.top }; });
  const t0 = await f.evaluate(() => { const t = document.querySelector('.tabs'), r = t.getBoundingClientRect(), cs = getComputedStyle(t); return { more: t.classList.contains('hsx-more'), fr: t.style.getPropertyValue('--fr'), fl: t.style.getPropertyValue('--fl'), bar: t.offsetHeight - t.clientHeight - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth), sw: cs.scrollbarWidth, x: r.left + r.width * 0.8, y: r.top + r.height / 2 }; });
  check('ToánPad trong khung NoteMath: thanh thẻ không đủ chỗ → có thanh cuộn mỏng, mép phải mờ (còn thẻ phía sau)', t0.more && t0.fr === '28px' && t0.fl === '0px' && (process.env.MOI ? t0.sw === 'none' : t0.bar > 0 && t0.sw === 'thin'), JSON.stringify(t0));
  const X = fr.l + t0.x, Y = fr.t + t0.y; await p.mouse.move(X, Y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(X - 20 * i, Y); await p.mouse.up(); await p.waitForTimeout(200);
  const t1 = await f.evaluate(() => ({ sl: document.querySelector('.tabs').scrollLeft, pane: [...document.querySelectorAll('.pane')].find((x) => !x.hidden).id, fl: document.querySelector('.tabs').style.getPropertyValue('--fl') }));
  check('Giữ chuột kéo qua trái: thanh thẻ cuộn theo, không đổi thẻ (kéo không tính là bấm), mép trái mờ', t1.sl >= 180 && t1.pane === 'pane-cas' && t1.fl === '28px', JSON.stringify(t1));
  await p.mouse.wheel(0, 300); await p.waitForTimeout(200);
  check('Lăn chuột trên thanh thẻ cuộn ngang', (await f.evaluate(() => document.querySelector('.tabs').scrollLeft)) > t1.sl);
  await f.evaluate(() => { document.querySelector('.tabs').scrollLeft = 0; document.querySelector('.tab[data-tab=fin]').click(); }); await p.waitForTimeout(300);
  const t3 = await f.evaluate(() => { const t = document.querySelector('.tabs'), a = document.querySelector('.tab[data-tab=fin]'), r = a.getBoundingClientRect(), e = t.getBoundingClientRect(); return { inview: r.left >= e.left - 1 && r.right <= e.right + 1, pane: [...document.querySelectorAll('.pane')].find((x) => !x.hidden).id }; });
  check('Bấm thẻ ở cuối (Tài chính): mở đúng thẻ, thẻ đang chọn cuộn vào tầm nhìn', t3.inview && t3.pane === 'pane-fin', JSON.stringify(t3));
  await p.goto('file://' + path.resolve('dist/index.html') + '#thi-nghiem'); await p.waitForTimeout(1500);
  if (process.env.MOI) check('Thí nghiệm ảo, giao diện mới: chủ đề chọn ở bộ lọc của danh mục, không còn hàng phải cuộn', await p.isVisible('#v-thi-nghiem .gc-f[data-dd=t] .gc-sel') && !(await p.isVisible('#bdBench')));
  else {
  const b0 = await p.evaluate(() => { const t = document.getElementById('bdBench'), r = t.getBoundingClientRect(); return { more: t.classList.contains('hsx-more'), fr: t.style.getPropertyValue('--fr'), bar: t.offsetHeight - t.clientHeight, x: r.left + r.width * 0.7, y: r.top + 14 }; });
  check('Thí nghiệm ảo: hàng chủ đề có thanh cuộn, mép phải mờ', b0.more && b0.fr === '28px' && b0.bar > 0, JSON.stringify(b0));
  await p.mouse.move(b0.x, b0.y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(b0.x - 30 * i, b0.y); await p.mouse.up(); await p.waitForTimeout(200);
  const b1 = await p.evaluate(() => ({ sl: document.getElementById('bdBench').scrollLeft, sel: (document.querySelector('#bdBench [aria-selected=true]') || {}).textContent }));
  check('Thí nghiệm ảo: kéo hàng chủ đề, chủ đề đang chọn không đổi', b1.sl >= 250 && b1.sel === 'Mạch một chiều', JSON.stringify(b1));
  }
  await p.setViewportSize({ width: 400, height: 800 }); await p.waitForTimeout(400);
  check('400 px: trang không cuộn ngang', (await p.evaluate(() => document.documentElement.scrollWidth)) <= 400);
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));
  await b.close(); const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
