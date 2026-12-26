// Hướng dẫn lần đầu (module tour): lần đầu mở phân hệ hiện gợi ý chỉ vào nút chính, Tiếp / Trước / Bỏ qua, đã xem thì không hiện lại,
// nút "Hướng dẫn nhanh" xem lại, mọi phân hệ có ít nhất 2 gợi ý tìm được vùng, English, tối, 400 px. Chạy trong plat: node tests/t_tour.js
const { chromium } = require('playwright'); const path = require('path');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const URL = 'file://' + path.resolve('dist/index.html');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, hash, init) => { const p = await b.newPage({ viewport: vp }); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { if (!sessionStorage.getItem('__init')) { localStorage.clear(); sessionStorage.setItem('__init', '1'); } localStorage.setItem('phs.tour.test', '1'); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); }, init);
    await p.goto(URL + '#' + hash); await p.waitForTimeout(2200); return p; };
  const state = (p) => p.evaluate(() => { const bx = document.querySelector('.tour-box'), rg = document.querySelector('.tour-ring');
    if (!bx || bx.hidden) return { shown: false };
    const r = bx.getBoundingClientRect(), g = rg.getBoundingClientRect();
    return { shown: true, a: TOUR.active, h: bx.querySelector('.tour-h').textContent, step: bx.querySelector('.tour-step').textContent, skip: bx.querySelector('.tour-skip').textContent,
      next: bx.querySelector('.tour-next').textContent, prevHidden: bx.querySelector('.tour-prev').hidden, inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, ring: g.width > 10 && g.height > 10,
      bg: getComputedStyle(bx).backgroundColor, sw: document.documentElement.scrollWidth, iw: innerWidth }; });

  // Giao diện mới (MOI=1): thêm bước giới thiệu ở đầu và bước “Bốn thẻ công cụ”.
  const N = process.env.MOI ? 6 : 4;
  let p = await open({ width: 1440, height: 900 }, 'notemath');
  let s = await state(p);
  check('Lần đầu mở NoteMath: hiện hướng dẫn bước đầu, khung sáng quanh thanh công cụ, nút Bỏ qua, Tiếp', s.shown && s.a.view === 'notemath' && s.a.i === 0 && s.a.n === N && s.ring && s.skip === 'Bỏ qua' && s.next === 'Tiếp' && s.prevHidden && s.inView, JSON.stringify(s));
  await p.click('.tour-next'); await p.waitForTimeout(300); s = await state(p);
  check('Bấm Tiếp: sang bước 2, hiện nút Trước', s.a.i === 1 && !s.prevHidden && s.h === (process.env.MOI ? 'Bốn thẻ công cụ' : 'Thanh tùy chọn'), JSON.stringify(s));
  for (let i = 2; i < N; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250); } s = await state(p);
  check('Phím → sang bước cuối, nút đổi thành Xong', s.a.i === N - 1 && s.next === 'Xong', JSON.stringify(s));
  await p.click('.tour-next'); await p.waitForTimeout(300); s = await state(p);
  check('Bấm Xong: đóng hướng dẫn, ghi đã xem', !s.shown && (await p.evaluate(() => JSON.parse(localStorage.getItem('phs.tour.seen')).notemath === true)));
  await p.reload(); await p.waitForTimeout(2200);
  check('Tải lại trang: NoteMath không hiện hướng dẫn nữa', !(await state(p)).shown);
  await p.evaluate(() => { location.hash = '#soan-de'; }); await p.waitForTimeout(1800); s = await state(p);
  check('Mở Soạn đề lần đầu: hiện hướng dẫn của Soạn đề', s.shown && s.a.view === 'soan-de', JSON.stringify(s));
  await p.click('.tour-skip'); await p.waitForTimeout(300);
  check('Bỏ qua: đóng ngay, Soạn đề ghi đã xem', !(await state(p)).shown && (await p.evaluate(() => JSON.parse(localStorage.getItem('phs.tour.seen'))['soan-de'] === true)));
  await p.evaluate(() => { location.hash = '#thi-nghiem'; }); await p.waitForTimeout(1800);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  check('Phím Esc: đóng hướng dẫn Thí nghiệm ảo', !(await state(p)).shown);
  await p.click('#tourAgain'); await p.waitForTimeout(400); s = await state(p);
  check('Nút “Hướng dẫn nhanh” ở chân thanh phân hệ: mở lại hướng dẫn của phân hệ đang mở', s.shown && s.a.view === 'thi-nghiem' && s.a.i === 0, JSON.stringify(s));
  await p.click('.tour-skip');
  const cover = await p.evaluate(async () => { const out = {}; for (const v of Object.keys(TOUR.steps).filter((v) => document.getElementById('v-' + v))) { location.hash = '#' + v; await new Promise((r) => setTimeout(r, 900)); TOUR.stop();
      if (v === 'toan') await new Promise((r) => setTimeout(r, 1500)); // vùng bên trong khung ToánPad: hỏi vị trí qua tin nhắn
      const found = await TOUR.count(v); out[v] = found + '/' + TOUR.steps[v].length; }
    return out; });
  check('ToánPad: hướng dẫn chỉ đúng 5 vùng bên trong khung (thẻ, nhập liệu, thanh trên hình, Hiển thị, Gửi sang NoteMath)', cover.toan === '5/5', cover.toan);
  check('Mọi phân hệ đang bật (9 – Phiếu học tập tắt từ phiên bản 110): tìm được vùng cho ít nhất 2 gợi ý', Object.keys(cover).length === 9 && Object.values(cover).every((x) => +x.split('/')[0] >= 2), JSON.stringify(cover));
  await p.close();

  p = await open({ width: 1440, height: 900 }, 'may-tinh', { 'phs.lang': '"en"', 'phs.theme': '"dark"' }); s = await state(p);
  check('English, giao diện tối: chữ hướng dẫn tiếng Anh (Skip, Next, Quick guide), nền tối', s.shown && s.skip === 'Skip' && s.next === 'Next' && /Quick guide/.test(s.step) && /rgb\((1\d|2\d|3\d),/.test(s.bg), JSON.stringify(s));
  await p.close();

  p = await open({ width: 400, height: 800 }, 'thi-nghiem'); s = await state(p);
  check('Rộng 400 px: khung hướng dẫn nằm trong màn hình, trang không cuộn ngang', s.shown && s.inView && s.sw <= s.iw, JSON.stringify(s));
  await p.close();

  const pw = await b.newPage(); pw.on('pageerror', (e) => errs.push(e.message)); await pw.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await pw.goto(URL + '#notemath'); await pw.waitForTimeout(2000);
  check('Trình duyệt tự động (không đặt phs.tour.test): không tự hiện, các kiểm thử khác không bị che', !(await state(pw)).shown);
  check('Không có lỗi JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(`\n${results.filter(Boolean).length}/${results.length} kiểm tra đạt`); process.exit(results.every(Boolean) ? 0 : 1);
})();
