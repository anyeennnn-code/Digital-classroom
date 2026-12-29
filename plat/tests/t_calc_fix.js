// Giả lập máy tính: nút “Cách sửa lỗi thao tác” trên trình duyệt với cổng THẬT của bản giả lập (bản sao tạm mở cổng cho origin
// máy chủ kiểm thử): giải thích lỗi, tô sáng lần lượt phím cần bấm (bấm đúng phím thì phím kế sáng), sửa xong ra kết quả đúng;
// Math ERROR, máy không lỗi, khung bên cạnh NoteMath, English, 400 px. Chạy trong plat sau khi dựng: node tests/t_calc_fix.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'emu_fix_'));
fs.cpSync(path.resolve('modules/calc/emu/fx580vnx'), copy, { recursive: true });
if (!/'highlight'/.test(fs.readFileSync(path.join(copy, 'bridge.js'), 'utf8'))) { console.log('Bản giả lập chưa có lệnh highlight / thông tin lỗi trong cổng xuất dữ liệu'); process.exit(1); }
const root = path.resolve('dist');
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(root, u);
  if (u.startsWith('/emu/fx580vnx/')) f = path.join(copy, u.slice('/emu/fx580vnx/'.length));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const ix = path.join(copy, 'index.html'); fs.writeFileSync(ix, fs.readFileSync(ix, 'utf8').replace(/name="bitex-export-origins" content="[^"]*"/, `name="bitex-export-origins" content="${base.slice(0, -1)}"`));
  const b = await chromium.launch();
  const open = async (lang, w = 1400) => { const ctx = await b.newContext({ viewport: { width: w, height: 950 } }); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message));
    await p.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    if (lang) await p.addInitScript((l) => { try { localStorage.setItem('phs.lang', JSON.stringify(l)); } catch (e) {} }, lang);
    await p.goto(base + 'index.html#may-tinh'); return p; };
  const ready = async (p) => { for (let i = 0; i < 60; i++) { const f = p.frame({ url: /emu\/fx580vnx\/index\.html/ }); if (f && await f.$('.key[data-digit="7"]').catch(() => null)) return f; await p.waitForTimeout(150); } return null; };
  const lit = (f) => f.evaluate(() => [...document.querySelectorAll('.key.bitex-guide')].map((k) => k.dataset.action || k.dataset.digit));
  const tap = (f, sel) => f.$eval(sel, (el) => el.click()); // bấm phím (sự kiện click như chuột; khung bản giả lập có thể nằm ngoài vùng nhìn)
  const fixText = (p) => p.evaluate(() => { const x = document.getElementById('emuFix'); return { hidden: x.hidden, text: x.innerText }; });

  let p = await open(); let f = await ready(p);
  check('Có nút Cách sửa lỗi thao tác', await p.isVisible('#emuFixBtn'));
  // 3 (−) 5 = → Syntax ERROR
  await f.evaluate(() => { engine.inputDigit('3'); engine.inputNegative(); engine.inputDigit('5'); });
  await tap(f, '.key[data-action="equals"]'); await p.waitForTimeout(150);
  check('Máy báo Syntax ERROR', await f.evaluate(() => engine.getState().message) === 'Syntax ERROR');
  await p.click('#emuFixBtn'); await p.waitForTimeout(500);
  let t = await fixText(p);
  check('Khung hướng dẫn: Syntax ERROR, Dấu (−) đặt sai chỗ, nêu nguyên nhân (sau số 3) và các bước', !t.hidden && /Syntax ERROR/.test(t.text) && /Dấu \(−\) đặt sai chỗ/.test(t.text) && /sau số 3/.test(t.text) && /Bấm DEL để xóa dấu \(−\)/.test(t.text), t.text);
  await p.screenshot({ path: path.join(os.tmpdir(), 'shot_fix.png') });
  check('Tô sáng phím đầu tiên ◀ trên máy', JSON.stringify(await lit(f)) === '["cursor-left"]', JSON.stringify(await lit(f)));
  const seq = [];
  for (const k of ['cursor-left', 'cursor-right', 'delete', 'subtract', 'equals']) { const now = await lit(f); seq.push(now[0]); const sel = /^\d$/.test(k) ? `.key[data-digit="${k}"]` : `.key[data-action="${k}"]`; await tap(f, sel); await p.waitForTimeout(120); }
  check('Bấm lần lượt đúng phím đang sáng: ◀ → ▶ → DEL → − → = (phím kế sáng lên sau mỗi lần bấm)', JSON.stringify(seq) === JSON.stringify(['cursor-left', 'cursor-right', 'delete', 'subtract', 'equals']), JSON.stringify(seq));
  const res = await f.evaluate(() => ({ st: engine.getState().mode, d: engine.exportData() }));
  check('Sửa xong: máy tính 3 − 5 ra −2, hết tô sáng', res.st === 'result' && res.d.value === -2 && (await lit(f)).length === 0, JSON.stringify(res));
  // Math ERROR: 2 + ln((−)2)
  await f.evaluate(() => { engine.clear(); engine.inputDigit('2'); engine.inputOperator('+'); engine.inputFunction('ln('); engine.inputNegative(); engine.inputDigit('2'); engine.inputCloseParen(); engine.equals(); });
  await p.click('#emuFixBtn'); await p.waitForTimeout(500); t = await fixText(p);
  check('Math ERROR: Logarit của số không dương, chỉ ra ln(−2)', /Math ERROR/.test(t.text) && /Logarit của số không dương/.test(t.text) && /ln\(−2\)/.test(t.text), t.text);
  await p.click('#emuFix [data-fx="close"]'); await p.waitForTimeout(150);
  check('Đóng khung: ẩn khung, tắt tô sáng', (await fixText(p)).hidden && (await lit(f)).length === 0);
  await f.evaluate(() => { engine.clear(); engine.clear(); engine.inputDigit('2'); engine.equals(); });
  await p.click('#emuFixBtn'); await p.waitForTimeout(500); t = await fixText(p);
  check('Máy không lỗi: báo “Máy không báo lỗi”, không tô phím', /Máy không báo lỗi/.test(t.text) && (await lit(f)).length === 0, t.text);
  check('Không lỗi JavaScript', p.errs.length === 0, p.errs.join(' | '));
  await p.context().close();

  // khung bên cạnh NoteMath
  p = await open(); await p.evaluate(() => { location.hash = 'notemath'; }); await p.waitForTimeout(1500);
  await p.click((process.env.MOI ? '#v-notemath [data-nut="dock-calc"]' : '[data-id="formula.dock-calc"]')); f = await ready(p);
  await f.evaluate(() => { engine.inputDigit('5'); engine.inputOperator('÷'); engine.inputDigit('0'); engine.equals(); });
  await p.click('#emuFixBtn'); await p.waitForTimeout(500); t = await fixText(p);
  check('NoteMath – khung Máy tính: nút chạy, “Chia cho 0”, tô ◀', /Chia cho 0/.test(t.text) && JSON.stringify(await lit(f)) === '["cursor-left"]', t.text);
  check('NoteMath: không lỗi JavaScript', p.errs.length === 0, p.errs.join(' | '));
  await p.context().close();

  // English, 400 px
  p = await open('en', 400); f = await ready(p);
  check('English: nút How to fix the error', (await p.textContent('#emuFixBtn')).trim() === 'How to fix the error');
  await f.evaluate(() => { engine.inputDigit('3'); engine.inputOperator('+'); engine.equals(); });
  await p.click('#emuFixBtn'); await p.waitForTimeout(500); t = await fixText(p);
  check('400 px: khung hướng dẫn hiện, trang không cuộn ngang', !t.hidden && /Cause/.test(t.text) && (await p.evaluate(() => document.documentElement.scrollWidth)) <= 400, String(await p.evaluate(() => document.documentElement.scrollWidth)));
  await b.close(); srv.close(); fs.rmSync(copy, { recursive: true, force: true });
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); srv.close(); process.exit(1); });
