// Giả lập máy tính: chỉ hiện bản giả lập (fx-580VN X của BITEX) trong khung riêng, ô chọn model,
// bấm phím và gõ bàn phím ra đúng kết quả, khung bên cạnh của NoteMath, English, 400 px.
// Chạy trong thư mục plat sau khi dựng: node tests/t_calc_emu.js (tự mở máy chủ tĩnh cho dist/).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const root = path.resolve('dist');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });

(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1400, height: 950 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => (r.request().url().startsWith(base) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p.goto(base + 'index.html#may-tinh'); await p.waitForTimeout(800);
  const emu = () => p.frame({ url: /emu\/fx580vnx\/index\.html/ });
  for (let i = 0; i < 40 && !(emu() && await emu().$('.key[data-digit="7"]').catch(() => null)); i++) await p.waitForTimeout(150);
  const v = await p.evaluate(() => { const s = document.getElementById('v-may-tinh'); return { vis: !s.hidden, frames: s.querySelectorAll('iframe').length, src: document.getElementById('emuFrame').getAttribute('src'), opts: [...document.querySelectorAll('#emuModel option')].map((o) => o.textContent), old: !!document.querySelector('#calcBody, #lcdIn, #bxFrame'), w: document.getElementById('emuFrame').getBoundingClientRect().width, h: document.getElementById('emuFrame').getBoundingClientRect().height }; });
  check('Mở Giả lập máy tính: chỉ có một khung giả lập, nạp emu/fx580vnx/index.html', v.vis && v.frames === 1 && v.src === 'emu/fx580vnx/index.html' && !v.old, JSON.stringify(v));
  check('Ô chọn model có fx-580VN X', v.opts.length >= 1 && v.opts[0] === 'fx-580VN X', JSON.stringify(v.opts));
  check('Khung giả lập đủ lớn (≥ 560 px cao)', v.h >= 560 && v.w > 600, JSON.stringify(v));
  const f = emu();
  check('Bản giả lập đã chạy (có bàn phím)', !!f && (await f.$$('.key')).length > 30);
  const tapIn = (fr, sel) => fr.$eval(sel, (el) => { const w = el.ownerDocument.defaultView, r = el.getBoundingClientRect(), pt = { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 };
    for (const t of ['pointerdown', 'pointerup']) el.dispatchEvent(new w.PointerEvent(t, { bubbles: true, cancelable: true, pointerType: 'touch', pointerId: 1, isPrimary: true, ...pt }));
    el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, ...pt })); });
  const tap = (sel) => tapIn(f, sel);
  const key = (k) => '.key[' + (/^\d$/.test(k) ? 'data-digit="' + k : 'data-action="' + k) + '"]';
  for (const k of ['clear', '7', 'multiply', '8', 'equals']) await tap(key(k));
  const res = () => f.evaluate(() => (document.querySelector('.math-result') || {}).textContent || '').then((s) => s.trim());
  check('Bấm phím 7 × 8 = → 56', (await res()) === '56', await res());
  await tap(key('clear')); await p.click('#emuFrame'); for (const k of ['6', '^', '6', 'Enter']) await p.keyboard.press(k); await p.waitForTimeout(100);
  check('Gõ bàn phím 6^6 Enter → 46656', (await res()) === '46656', await res());
  const ss = await f.evaluate(() => [...document.querySelectorAll('script')].filter((s) => s.src).length);
  check('Bản giả lập nạp đủ mã (không lỗi tải tệp)', ss >= 15, String(ss));
  await p.screenshot({ path: path.join(require('os').tmpdir(), 'shot_calc_emu.png') });

  // chọn model: lưu ở phs.calc.model, mở lại vẫn giữ
  await p.selectOption('#emuModel', 'fx580vnx');
  check('Chọn model được lưu (phs.calc.model)', (await p.evaluate(() => localStorage.getItem('phs.calc.model'))) === '"fx580vnx"');
  check('Có danh sách model để thêm sau (window.EMU_MODELS)', await p.evaluate(() => Array.isArray(window.EMU_MODELS) && window.EMU_MODELS.every((m) => m.k && m.n && m.src)));

  // khung bên cạnh của NoteMath
  await p.evaluate(() => { location.hash = 'notemath'; }); await p.waitForTimeout(1500);
  await p.click((process.env.MOI ? '#v-notemath [data-nut="dock-calc"]' : '[data-id="formula.dock-calc"]')); await p.waitForTimeout(600);
  const d = await p.evaluate(() => ({ cur: NOTEMATH.dock.current, inDock: !!document.querySelector('#nmDockCalc #v-may-tinh #emuFrame'), h: document.getElementById('emuFrame').getBoundingClientRect().height, title: document.getElementById('nmDockTitle').textContent }));
  check('NoteMath – nút Máy tính: khung bên phải hiện bản giả lập', d.cur === 'calc' && d.inDock && d.h > 400 && d.title === 'Giả lập máy tính', JSON.stringify(d));
  // chuyển khung sang chỗ khác thì trình duyệt nạp lại bản giả lập: chờ nạp xong
  let f2 = null; for (let i = 0; i < 60; i++) { f2 = emu(); if (f2 && await f2.$('.key[data-digit="9"]').catch(() => null)) break; await p.waitForTimeout(150); }
  for (const k of ['clear', '9', 'multiply', '9', 'equals']) await tapIn(f2, key(k));
  check('Trong khung NoteMath bấm 9 × 9 = → 81', (await f2.evaluate(() => (document.querySelector('.math-result') || {}).textContent || '').then((s) => s.trim())) === '81');
  check('Bấm phím trong khung không thêm nét vào NoteMath', (await p.evaluate(() => NOTEMATH.app.store.currentPage().objects.length)) === 0);
  await p.click((process.env.MOI ? '#v-notemath [data-nut="dock-calc"]' : '[data-id="formula.dock-calc"]')); await p.waitForTimeout(200);
  check('Đóng khung: phân hệ về chỗ cũ', await p.evaluate(() => !document.querySelector('#nmDockCalc #v-may-tinh') && !!document.getElementById('v-may-tinh')));
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));

  // English, 400 px
  const q = await b.newPage({ viewport: { width: 400, height: 800 } }); const qe = []; q.on('pageerror', (e) => qe.push(e.message));
  await q.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  await q.addInitScript(() => { try { localStorage.setItem('phs.lang', '"en"'); } catch (e) {} });
  await q.goto(base + 'index.html#may-tinh'); await q.waitForTimeout(1500);
  const e = await q.evaluate(() => ({ h: document.querySelector('#v-may-tinh h1').textContent, lab: document.querySelector('#emuInfo span').textContent, sw: document.documentElement.scrollWidth, fw: document.getElementById('emuFrame').getBoundingClientRect().width }));
  check('English: tiêu đề, nhãn đã dịch', e.h === 'Calculator' && e.lab === 'Emulator by', JSON.stringify(e));
  check('400 px: không cuộn ngang, khung vừa màn hình', e.sw <= 400 && e.fw <= 400 && e.fw > 300, JSON.stringify(e));
  check('400 px, English: không lỗi JavaScript', qe.length === 0, qe.join(' | '));
  await b.close(); srv.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); srv.close(); process.exit(1); });
