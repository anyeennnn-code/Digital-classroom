// Giả lập máy tính – model fx-880BTG PLUS (bản giả lập của BITEX, repo bitexedu/emulator880PLUS, tệp ở calc/emu/fx880plus):
// ô chọn model, bấm phím, Gửi sang ToánPad (Tính toán, Bảng giá trị, Thống kê, Phương trình, màn hình chọn ứng dụng),
// Cách sửa lỗi thao tác (lời hướng dẫn theo phím của 880: ←, EXE; tô sáng lần lượt), đổi model, khung bên cạnh NoteMath, 400 px.
// Cổng trao đổi dữ liệu chỉ trả lời origin khai báo trong thẻ meta; máy chủ kiểm thử thay thẻ đó bằng origin của chính nó
// (trừ ca "cổng chưa mở"). Chạy trong thư mục plat sau khi dựng: node tests/t_calc_880.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const root = path.resolve('dist');
if (!fs.existsSync(path.join(root, 'emu/fx880plus/bridge.js'))) { console.log('Chưa có dist/emu/fx880plus/bridge.js: chạy tools/emu_sync.py fx880plus rồi build.py'); process.exit(1); }
let openPort = true; const missing = [];
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(root, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (u.startsWith('/emu/fx880plus/') && !/release\.json$/.test(u)) missing.push(u); r.writeHead(404); return r.end(); }
  let body = fs.readFileSync(f);
  if (openPort && u === '/emu/fx880plus/index.html') body = Buffer.from(body.toString('utf8').replace(/name="bitex-export-origins" content="[^"]*"/, `name="bitex-export-origins" content="http://${q.headers.host}"`));
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(body); });

(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch(); const errs = [];
  const open = async (opt = {}) => { const ctx = await b.newContext({ viewport: opt.vp || { width: 1400, height: 950 } }); const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    await p.addInitScript((m) => { try { localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1 })); if (m) localStorage.setItem('phs.calc.model', JSON.stringify(m)); } catch (e) {} }, opt.model === undefined ? 'fx880plus' : opt.model);
    await p.goto(base + 'index.html' + (opt.hash || '#may-tinh')); return p; };
  const emu = (p, k = 'fx880plus') => p.frames().find((f) => f.url().includes('emu/' + k + '/index.html'));
  const ready = async (p, k = 'fx880plus') => { for (let i = 0; i < 80; i++) { const f = emu(p, k); if (f && await f.$(k === 'fx880plus' ? '#keypad .key[data-key="7"]' : '.key[data-digit="7"]').catch(() => null)) { await p.waitForTimeout(300); return f; } await p.waitForTimeout(150); } return null; };
  const press = async (f, ...keys) => { for (const k of keys) { await f.$eval('#keypad .key[data-key="' + k + '"]', (e) => e.click()); await f.waitForTimeout(15); } };
  const toastText = (p) => p.evaluate(() => (document.getElementById('toast') || {}).textContent || '');
  const tpFx = async (p) => { let t = null; for (let i = 0; i < 40; i++) { const h = await p.$('#tpFrame'); t = h && await h.contentFrame(); if (t && await t.$('#flist').catch(() => null)) break; await p.waitForTimeout(200); }
    await p.waitForTimeout(500); return t.evaluate(() => ({ tab: (document.querySelector('.tab[aria-selected="true"]') || {}).dataset?.tab, fx: [...document.querySelectorAll('#flist input[type=text]')].map((i) => i.value) })); };

  // ===== chọn model =====
  let p = await open({ model: '' }); await ready(p, 'fx580vnx');
  const opts = await p.$$eval('#emuModel option', (o) => o.map((x) => [x.value, x.textContent]));
  check('Ô Model có fx-580VN X và fx-880BTG PLUS; mặc định vẫn là fx-580VN X', JSON.stringify(opts) === JSON.stringify([['fx580vnx', 'fx-580VN X'], ['fx880plus', 'fx-880BTG PLUS']]) && await p.$eval('#emuModel', (s) => s.value) === 'fx580vnx', JSON.stringify(opts));
  await p.selectOption('#emuModel', 'fx880plus'); let f = await ready(p);
  check('Chọn fx-880BTG PLUS: khung nạp emu/fx880plus/index.html, có bàn phím, ghi nhớ lựa chọn', !!f && await p.evaluate(() => localStorage.getItem('phs.calc.model')) === '"fx880plus"' && await p.$eval('#emuFrame', (e) => e.title) === 'fx-880BTG PLUS');
  check('Bản giả lập 880: nguồn BITEX, có cổng bridge.js', await p.$eval('#emuSrc', (e) => e.textContent) === 'BITEX' && await f.evaluate(() => [...document.scripts].some((s) => /bridge\.js$/.test(s.src))));
  await press(f, '1', '1', 'add', '2', 'exe');
  check('Bấm phím trên máy 880: 1 + 2 ra 3', await f.evaluate(() => calculator.exportData().value) === 3, JSON.stringify(await f.evaluate(() => calculator.exportData())));
  await p.selectOption('#emuModel', 'fx580vnx'); const f5 = await ready(p, 'fx580vnx');
  check('Đổi lại fx-580VN X: khung nạp lại bản 580', !!f5 && !emu(p));
  await p.context().close();

  // ===== cổng chưa mở cho origin này (thẻ meta giữ origin của trang trên claude.ai) =====
  openPort = false; p = await open(); f = await ready(p);
  await press(f, '1', '1', 'add', '2'); await p.click('#emuSend'); await p.waitForTimeout(1900);
  check('Cổng chưa mở cho địa chỉ trang: báo rõ kèm địa chỉ trang', /chưa mở cho địa chỉ của trang này/.test(await toastText(p)) && (await toastText(p)).includes(base.slice(0, -1)), await toastText(p));
  await p.context().close(); openPort = true;

  // ===== Gửi sang ToánPad =====
  p = await open(); f = await ready(p);
  await press(f, 'home'); await p.waitForTimeout(200); await p.click('#emuSend'); await p.waitForTimeout(1300);
  check('Màn hình chọn ứng dụng: báo hãy mở một ứng dụng, giữ nguyên trang', /màn hình chọn ứng dụng/.test(await toastText(p)) && (await p.evaluate(() => location.hash)) === '#may-tinh', await toastText(p));
  await press(f, '1', '1', 'fraction', '2', 'right', 'add', 'sin', '3', '0', 'close', 'exe');
  await p.click('#emuSend'); await p.waitForTimeout(1600);
  let t0 = null; for (let i = 0; i < 40; i++) { const h = await p.$('#tpFrame'); t0 = h && await h.contentFrame(); if (t0 && await t0.$('#casIn').catch(() => null)) break; await p.waitForTimeout(200); }
  await p.waitForTimeout(600);
  const c = await t0.evaluate(() => ({ tab: (document.querySelector('.tab[aria-selected="true"]') || {}).dataset?.tab, cmd: (document.getElementById('casIn') || {}).value, out: (document.getElementById('pane-cas') || document.body).innerText }));
  check('Ptính thường 1/2 + sin(30) (độ) → ToánPad Tính toán, đổi sin theo độ, ra 1', (await p.evaluate(() => location.hash)) === '#toan' && c.tab === 'cas' && c.cmd === '((1)/(2))+sin((pi/180)*(30))' && /\b1\b/.test(c.out), JSON.stringify({ tab: c.tab, cmd: c.cmd }));
  let g;
  await p.context().close();

  p = await open(); f = await ready(p);
  await press(f, 'home', '5', 'tools', '2', '1', 'x', 'square', 'exe', 'tools', '1', '1', 'exe', '5', 'exe', '1', 'exe', 'exe');
  await p.click('#emuSend'); await p.waitForTimeout(1600); g = await tpFx(p);
  check('Bảng giá trị f(x) = x², x từ 1 đến 5 → đường và 5 điểm', g.fx.some((v) => /x\^\(?2\)?/.test(v)) && g.fx.includes('[[1,1],[2,4],[3,9],[4,16],[5,25]]'), JSON.stringify(g));
  await p.context().close();

  p = await open(); f = await ready(p);
  await press(f, 'home', '6', '2', '1', '1', 'exe', '5', 'exe', 'shift', 'subtract', '6', 'exe', 'exe');
  await p.click('#emuSend'); await p.waitForTimeout(1600); g = await tpFx(p);
  check('Ptrình x² + 5x − 6 = 0 → đồ thị và điểm nghiệm 1, −6', g.fx.some((v) => /x\^\(?2\)?\+5x-6/.test(v.replace(/\s/g, ''))) && g.fx.some((v) => /\[1,0\]/.test(v) && /\[-6,0\]/.test(v)), JSON.stringify(g));
  await p.context().close();

  p = await open(); f = await ready(p);
  await press(f, 'home', '2', '2', '1', 'exe', '2', 'exe', '3', 'exe', 'up', 'up', 'up', 'right', '2', 'exe', '4', 'exe', '6', 'exe');
  await p.click('#emuSend'); await p.waitForTimeout(1600);
  let t = null; for (let i = 0; i < 40; i++) { const h = await p.$('#tpFrame'); t = h && await h.contentFrame(); if (t && await t.$('#t-stat').catch(() => null)) break; await p.waitForTimeout(200); }
  await p.waitForTimeout(500);
  const st = await t.evaluate(() => ({ tab: (document.querySelector('.tab[aria-selected="true"]') || {}).dataset?.tab, txt: (document.querySelector('#t-stat, [data-pane="stat"]') || document.body).innerText.slice(0, 4000) }));
  check('Thống kê hai biến (1;2), (2;4), (3;6) → ToánPad Thống kê', st.tab === 'stat' && /Đã gửi sang ToánPad/.test(await toastText(p)), st.tab + ' ' + await toastText(p));
  await p.context().close();

  // ===== Cách sửa lỗi thao tác =====
  p = await open(); f = await ready(p);
  await press(f, 'home', '1', '3', 'shift', 'subtract', '5', 'exe'); await p.click('#emuFixBtn'); await p.waitForTimeout(1300);
  let box = await p.$eval('#emuFix', (e) => e.hidden ? '' : e.innerText);
  check('Syntax ERROR (3 (−)5): giải thích Dấu (−) đặt sai chỗ', /Dấu \(−\) đặt sai chỗ/.test(box), box.slice(0, 200));
  check('Lời hướng dẫn theo phím 880: có EXE, Quay lại, →; không còn ◀ ▶ hay “bấm =”', /Quay lại/.test(box) && /→/.test(box) && /EXE/.test(box) && !/◀|▶|[Bb]ấm =/.test(box), box);
  const lit = () => f.evaluate(() => [...document.querySelectorAll('#keypad .key.bitex-guide')].map((k) => k.dataset.key));
  check('Tô sáng phím EXE trước tiên (880 tắt thông báo lỗi bằng EXE / Quay lại)', JSON.stringify(await lit()) === '["exe"]', JSON.stringify(await lit()));
  await press(f, 'exe'); await p.waitForTimeout(150);
  check('Bấm EXE thì phím → sáng lên', JSON.stringify(await lit()) === '["right"]', JSON.stringify(await lit()));
  for (const k of ['right', 'delete']) await f.$eval('#keypad .key[data-key="' + k + '"]', (e) => e.click());
  await p.waitForTimeout(100);
  check('Bấm → rồi DEL thì phím − (trừ) sáng', JSON.stringify(await lit()) === '["subtract"]', JSON.stringify(await lit()));
  for (const k of ['subtract', 'exe']) await f.$eval('#keypad .key[data-key="' + k + '"]', (e) => e.click());
  await p.waitForTimeout(150);
  check('Sửa xong bấm EXE: 3 − 5 ra −2, hết phím sáng', await f.evaluate(() => calculator.exportData().value) === -2 && (await lit()).length === 0, JSON.stringify(await f.evaluate(() => calculator.exportData())));
  await p.click('#emuFix [data-fx="close"]');
  for (const k of ['ac', '8', 'divide', '0', 'exe']) await f.$eval('#keypad .key[data-key="' + k + '"]', (e) => e.click()); await p.click('#emuFixBtn'); await p.waitForTimeout(1300);
  box = await p.$eval('#emuFix', (e) => e.hidden ? '' : e.innerText);
  check('Math ERROR 8 ÷ 0: giải thích Chia cho 0', /Chia cho 0/.test(box) && /EXE/.test(box), box.slice(0, 200));
  await p.selectOption('#emuModel', 'fx580vnx'); await p.waitForTimeout(300);
  check('Đổi model thì đóng khung hướng dẫn', await p.$eval('#emuFix', (e) => e.hidden));
  await p.context().close();

  // ===== khung bên cạnh NoteMath =====
  p = await open({ hash: '#notemath' }); await p.waitForTimeout(1500);
  await p.evaluate(() => NOTEMATH.dock.show('calc')); f = await ready(p);
  check('Khung bên cạnh NoteMath (Máy tính) hiện bản 880 đã chọn', !!f && !!(await p.$('#nmDockCalc #emuFrame')));
  await p.context().close();

  // ===== 400 px =====
  p = await open({ vp: { width: 400, height: 860 } }); f = await ready(p);
  check('400 px: có bản 880, không cuộn ngang', !!f && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await p.context().close();

  check('Không lỗi JavaScript trên trang', errs.length === 0, errs.slice(0, 3).join(' | '));
  check('Không thiếu tệp của bản giả lập 880 (trừ release.json không dùng)', missing.length === 0, missing.slice(0, 5).join(', '));
  await b.close(); srv.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})();
