// Giả lập máy tính → ToánPad trên trình duyệt: nút "Gửi sang ToánPad" với bản giả lập CÓ cổng xuất dữ liệu
// (cổng bridge.js của BITEX đã có trong calc/emu/fx580vnx từ commit 681e677; cổng chỉ mở cho origin khai báo lúc đóng gói,
// nên kiểm thử dùng bản sao tạm có thẻ meta bitex-export-origins = origin của máy chủ kiểm thử)
// và bản giả lập CHƯA có cổng (bản đang dùng). Bảng giá trị → đường f(x) và các điểm; Thống kê → số liệu và hồi quy;
// Tính toán → ô lệnh; khung bên cạnh NoteMath; English.
// Chạy trong thư mục plat sau khi dựng: node tests/t_calc_link.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };

// bản sao tạm có cổng xuất
const patched = fs.mkdtempSync(path.join(os.tmpdir(), 'emu_patched_'));
fs.cpSync(path.resolve('modules/calc/emu/fx580vnx'), patched, { recursive: true });
if (!fs.existsSync(path.join(patched, 'bridge.js'))) { console.log('Bản giả lập trong calc/emu/fx580vnx chưa có bridge.js (cổng xuất dữ liệu): chạy python3 tools/emu_sync.py fx580vnx'); process.exit(1); }
// Phương trình: cổng của BITEX (681e677) chưa xuất mode Phương trình → áp bản vá đề xuất docs/may-tinh/emulator580-xuat-phuong-trinh.patch
// (chỉ engine.js, bridge.js) vào bản sao tạm. Khi BITEX đưa vào repo và đã đồng bộ lại thì bỏ qua bước này.
// bản như đang chạy (cổng mở, chưa có bản vá Phương trình): Phương trình phải báo cần bản cập nhật của BITEX
const plain = fs.mkdtempSync(path.join(os.tmpdir(), 'emu_plain_'));
fs.cpSync(path.resolve('modules/calc/emu/fx580vnx'), plain, { recursive: true });
const EQ_PATCH = path.resolve('../docs/may-tinh/emulator580-xuat-phuong-trinh.patch');
if (!/'equation'/.test(fs.readFileSync(path.join(patched, 'bridge.js'), 'utf8')))
  execFileSync('git', ['apply', '--include=engine.js', '--include=bridge.js', EQ_PATCH], { cwd: patched });
let usePatched = false, usePlain = false;
const root = path.resolve('dist');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(root, u);
  if ((usePatched || usePlain) && u.startsWith('/emu/fx580vnx/')) f = path.join(usePlain ? plain : patched, u.slice('/emu/fx580vnx/'.length));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });

(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${srv.address().port}/`;
  // mở cổng cho đúng origin của máy chủ kiểm thử (bản thật đóng gói bằng BITEX_EXPORT_ORIGINS, xem tools/emu_sync.py)
  const ix = path.join(patched, 'index.html'), html = fs.readFileSync(ix, 'utf8');
  if (!/name="bitex-export-origins" content="[^"]*"/.test(html)) { console.log('Không thấy thẻ meta bitex-export-origins trong bản giả lập'); process.exit(1); }
  for (const dir of [patched, plain]) { const fi = path.join(dir, 'index.html'); fs.writeFileSync(fi, fs.readFileSync(fi, 'utf8').replace(/name="bitex-export-origins" content="[^"]*"/, `name="bitex-export-origins" content="${base.slice(0, -1)}"`)); }
  const b = await chromium.launch();
  const open = async (lang) => { const ctx = await b.newContext({ viewport: { width: 1400, height: 950 } }); const p = await ctx.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message));
    await p.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    if (lang) await p.addInitScript((l) => { try { localStorage.setItem('phs.lang', JSON.stringify(l)); } catch (e) {} }, lang);
    await p.goto(base + 'index.html#may-tinh'); return p; };
  const emu = (p) => p.frame({ url: /emu\/fx580vnx\/index\.html/ });
  const ready = async (p) => { for (let i = 0; i < 60; i++) { const f = emu(p); if (f && await f.$('.key[data-digit="7"]').catch(() => null)) return f; await p.waitForTimeout(150); } return null; };
  const toastText = (p) => p.evaluate(() => (document.getElementById('toast') || {}).textContent || '');
  const tp = (p, id = 'tpFrame') => p.frames().find((f) => f.parentFrame() === p.mainFrame() && f.url().includes('toanpad.html') && f.name() !== 'x' && f !== null && (id === 'tpFrame' ? true : true)) ;
  const tpFrame = async (p, sel) => { const h = await p.$(sel); return h ? h.contentFrame() : null; };

  // ===== bản giả lập chưa có cổng =====
  let p = await open(); await ready(p);
  check('Có nút Gửi sang ToánPad trên thanh của Giả lập máy tính', await p.isVisible('#emuSend'));
  await p.click('#emuSend'); await p.waitForTimeout(1900);
  check('Cổng chưa mở cho địa chỉ trang (origin máy chủ kiểm thử không có trong danh sách khai báo): báo rõ kèm địa chỉ trang, vẫn ở Giả lập máy tính', /cổng xuất dữ liệu của BITEX chưa mở/.test(await toastText(p)) && (await toastText(p)).includes(base.slice(0, -1)) && (await p.evaluate(() => location.hash)) === '#may-tinh', await toastText(p));
  await p.context().close();

  // ===== bản như đang chạy: cổng mở, chưa xuất Phương trình =====
  if (!/'equation'/.test(fs.readFileSync(path.join(plain, 'bridge.js'), 'utf8'))) {
    usePlain = true; p = await open(); let f0 = await ready(p);
    await f0.evaluate(() => { engine.setCalcMode('equation'); engine.setEquationType('poly2'); });
    await p.click('#emuSend'); await p.waitForTimeout(1300);
    check('Bản giả lập chưa có bản vá: mode Phương trình báo cần bản cập nhật cổng của BITEX, giữ nguyên trang', /chưa xuất dữ liệu Phương trình/.test(await toastText(p)) && (await p.evaluate(() => location.hash)) === '#may-tinh', await toastText(p));
    await p.context().close(); usePlain = false;
  }

  // ===== bản giả lập có cổng =====
  usePatched = true;
  p = await open(); let f = await ready(p);
  check('Bản có cổng: nạp được bridge.js', await f.evaluate(() => [...document.scripts].some((s) => /bridge\.js$/.test(s.src))));
  // Bảng giá trị f(x) = x² − 1, x từ 1 đến 5
  await f.evaluate(() => { const en = engine; en.setCalcMode('table'); en.inputXVariable(); en.inputPower(); en.inputDigit('2'); en.moveCursor('right'); en.inputOperator('-'); en.inputDigit('1'); en.equals(); en.equals(); en.equals(); en.equals(); });
  await p.click('#emuSend'); await p.waitForTimeout(1500);
  check('Bảng giá trị: chuyển sang ToánPad, báo đã gửi', (await p.evaluate(() => location.hash)) === '#toan' && /Đã gửi sang ToánPad/.test(await toastText(p)), await toastText(p));
  let t = await tpFrame(p, '#tpFrame');
  for (let i = 0; i < 30 && !(t && await t.$('#flist').catch(() => null)); i++) { await p.waitForTimeout(200); t = await tpFrame(p, '#tpFrame'); }
  await p.waitForTimeout(400);
  const g = await t.evaluate(() => ({ tab: (document.querySelector('.tab[aria-selected="true"]') || {}).dataset?.tab, fx: [...document.querySelectorAll('#flist input[type=text]')].map((i) => i.value) }));
  check('ToánPad – Đồ thị: có đường f(x) = x^(2)-1', g.tab === 'graph' && g.fx.includes('x^(2)-1'), JSON.stringify(g));
  check('ToánPad – Đồ thị: bỏ hai hàm mẫu lúc mở, chỉ còn số liệu vừa gửi', g.fx.length === 2, JSON.stringify(g.fx));
  check('ToánPad – Đồ thị: có các điểm (1;0), (2;3), (3;8), (4;15), (5;24)', g.fx.includes('[[1,0],[2,3],[3,8],[4,15],[5,24]]'), JSON.stringify(g.fx));
  await p.screenshot({ path: path.join(os.tmpdir(), 'shot_link_graph.png') });

  // Thống kê hai biến, hồi quy y = a·bˣ
  await p.evaluate(() => { location.hash = 'may-tinh'; }); await p.waitForTimeout(400); f = await ready(p);
  await f.evaluate(() => { const en = engine; en.setCalcMode('statistics'); en.setStatisticsType('exp-ab'); for (const v of ['1', '2', '3', '4']) { en.inputDigit(v); en.equals(); } for (let i = 0; i < 4; i++) en.moveCursor('up'); en.moveCursor('right'); for (const v of ['3', '6', '9']) { en.inputDigit(v); en.equals(); } en.inputDigit('2'); en.inputDigit('5'); en.equals(); });
  await p.click('#emuSend'); await p.waitForTimeout(1200);
  const s = await t.evaluate(() => ({ tab: (document.querySelector('.tab[aria-selected="true"]') || {}).dataset?.tab, sub: (document.querySelector('#stTabs [aria-selected="true"]') || {}).dataset?.sv,
    rows: [...document.querySelectorAll('#st2Tbl tbody tr')].map((tr) => [...tr.querySelectorAll('input')].map((i) => i.value)), reg: [...document.querySelectorAll('#st2Reg input:checked')].map((i) => i.dataset.rg), out: (document.getElementById('st2Out') || {}).textContent || '' }));
  check('ToánPad – Thống kê hai biến: đủ 4 cặp số liệu', s.tab === 'stat' && s.sub === 'two' && JSON.stringify(s.rows.slice(0, 4)) === JSON.stringify([['1', '3'], ['2', '6'], ['3', '9'], ['4', '25']]), JSON.stringify(s));
  check('ToánPad – Thống kê: chọn đúng hồi quy y = a·bˣ', JSON.stringify(s.reg) === '["abexp"]', JSON.stringify(s.reg));

  // Thống kê một biến có tần số
  await p.evaluate(() => { location.hash = 'may-tinh'; }); await p.waitForTimeout(400); f = await ready(p);
  await f.evaluate(() => { const en = engine; en.setStatisticsFrequency(true); en.setCalcMode('statistics'); en.setStatisticsType('1var'); for (const v of ['5', '7']) { en.inputDigit(v); en.equals(); } en.moveCursor('up'); en.moveCursor('up'); en.moveCursor('right'); en.inputDigit('2'); en.equals(); en.inputDigit('3'); en.equals(); });
  await p.click('#emuSend'); await p.waitForTimeout(1200);
  const s1 = await t.evaluate(() => ({ sub: (document.querySelector('#stTabs [aria-selected="true"]') || {}).dataset?.sv, rows: [...document.querySelectorAll('#st1Tbl tbody tr')].map((tr) => [...tr.querySelectorAll('input')].map((i) => i.value)) }));
  check('ToánPad – Thống kê một biến: bảng tần số 5 (2 lần), 7 (3 lần)', s1.sub === 'one' && JSON.stringify(s1.rows.slice(0, 2)) === JSON.stringify([['5', '2'], ['7', '3']]), JSON.stringify(s1));

  // Tính toán: 1/2 + sin(30) ở chế độ độ
  await p.evaluate(() => { location.hash = 'may-tinh'; }); await p.waitForTimeout(400); f = await ready(p);
  await f.evaluate(() => { const en = engine; en.setStatisticsFrequency(false); en.setCalcMode('calculate'); en.inputFraction(); en.inputDigit('1'); en.moveCursor('down'); en.inputDigit('2'); en.moveCursor('right'); en.inputOperator('+'); en.inputFunction('sin('); en.inputDigit('3'); en.inputDigit('0'); en.inputCloseParen(); en.equals(); });
  await p.click('#emuSend'); await p.waitForTimeout(1500);
  const c = await t.evaluate(() => ({ tab: (document.querySelector('.tab[aria-selected="true"]') || {}).dataset?.tab, cmd: (document.getElementById('casIn') || {}).value, out: (document.getElementById('pane-cas') || document.body).innerText }));
  check('ToánPad – Tính toán: nhận lệnh, đổi sin theo độ sang radian, ra 1', c.tab === 'cas' && c.cmd === '((1)/(2))+sin((pi/180)*(30))' && /\b1\b/.test(c.out), JSON.stringify({ tab: c.tab, cmd: c.cmd }));

  // Mode chưa hỗ trợ
  await p.evaluate(() => { location.hash = 'may-tinh'; }); await p.waitForTimeout(400); f = await ready(p);
  await f.evaluate(() => engine.setCalcMode('matrix')); await p.click('#emuSend'); await p.waitForTimeout(600);
  check('Mode Ma trận: báo chưa gửi được, giữ nguyên trang', /Chế độ đang mở chưa gửi được/.test(await toastText(p)) && (await p.evaluate(() => location.hash)) === '#may-tinh', await toastText(p));

  // ===== Phương trình (MENU → Equation/Func) =====
  const eqSend = async (fn) => { await p.evaluate(() => { location.hash = 'may-tinh'; }); await p.waitForTimeout(400); f = await ready(p);
    await f.evaluate(fn); await p.click('#emuSend'); await p.waitForTimeout(1300); };
  const fx = () => t.evaluate(() => ({ tab: (document.querySelector('.tab[aria-selected="true"]') || {}).dataset?.tab, fx: [...document.querySelectorAll('#flist input[type=text]')].map((i) => i.value),
    err: [...document.querySelectorAll('#flist .err')].filter((e) => !e.hidden).map((e) => e.textContent) }));
  const flist0 = (await fx()).fx.length;
  // nhập hệ số: (−) cho số âm, "=" sang ô kế; "=" thêm một lần ở ô cuối thì giải
  const COEF = `(vals, solve) => { const en = engine; for (const v of vals) { const s = String(v); if (s[0] === '-') en.inputNegative(); for (const ch of s.replace('-', '')) ch === '.' ? en.inputDot() : en.inputDigit(ch); en.equals(); } if (solve) en.equals(); }`;
  const eq = (type, vals, solve = true) => eqSend(new Function(`engine.setCalcMode('equation'); engine.setEquationType('${type}'); (${COEF})(${JSON.stringify(vals)}, ${solve});`));
  await eq('poly2', [1, -3, 2]);
  let e = await fx();
  check('Phương trình bậc 2 x² − 3x + 2 = 0 (đã giải): ToánPad vẽ y = x^2-3x+2, điểm nghiệm (2;0), (1;0) và đỉnh (1,5;−0,25)', e.tab === 'graph' && e.fx.includes('x^2-3x+2') && e.fx.includes('[[2,0],[1,0]]') && e.fx.includes('[[1.5,-0.25]]') && !e.err.length && /Đã gửi sang ToánPad/.test(await toastText(p)), JSON.stringify(e) + ' ' + await toastText(p));
  await eq('poly3', [1, 0, -4, 1], false);
  e = await fx();
  check('Bậc 3 chưa bấm giải: vẽ đường y = x^3-4x+1, nhắc bấm = để có điểm nghiệm', e.fx.includes('x^3-4x+1') && /Bấm = trên máy để giải/.test(await toastText(p)), JSON.stringify(e.fx) + ' ' + await toastText(p));
  await eq('poly3', [1, -6, 11, -6]);
  e = await fx();
  check('Bậc 3 đã giải: điểm nghiệm 1, 3, 2 trên Ox và hai điểm cực trị', e.fx.includes('x^3-6x^2+11x-6') && e.fx.includes('[[1,0],[3,0],[2,0]]') && e.fx.some((v) => /^\[\[1\.42\d*,0\.38\d*\],\[2\.57\d*,-0\.38\d*\]\]$/.test(v)), JSON.stringify(e.fx));
  await eq('simul2', [1, 1, 3, 1, -1, 1]);
  e = await fx();
  check('Hệ 2 ẩn x + y = 3, x − y = 1: hai đường thẳng và giao điểm (2;1), ToánPad đọc được (không báo lỗi)', e.tab === 'graph' && e.fx.includes('x+y=3') && e.fx.includes('x-y=1') && e.fx.includes('[[2,1]]') && !e.err.length, JSON.stringify(e));
  await eq('simul3', [1, 1, 1, 6, 1, -1, 0, -1, 0, 2, -1, 1]);
  const sd = await t.evaluate(() => ({ tab: (document.querySelector('.tab[aria-selected="true"]') || {}).dataset?.tab, list: (document.getElementById('solidList') || {}).innerText || '', msg: (document.getElementById('solidMsg') || {}).textContent || '' }));
  check('Hệ 3 ẩn: Hình không gian có ba mặt phẳng (P), (Q), (R) và giao điểm I(1; 2; 3)', sd.tab === 'solid' && /\(P\)/.test(sd.list) && /\(Q\)/.test(sd.list) && /\(R\)/.test(sd.list) && /I\s*\(1\s*;\s*2\s*;\s*3\)/.test(sd.list) && /Đã dựng 4/.test(sd.msg), JSON.stringify(sd));
  await p.screenshot({ path: path.join(os.tmpdir(), 'shot_link_solid.png') });
  await eq('simul4', [1, 0, 0, 0, 1, 0, 1, 0, 0, 2, 0, 0, 1, 0, 3, 0, 0, 0, 1, 4]);
  check('Hệ 4 ẩn: báo không vẽ được, giữ nguyên trang', /4 ẩn không vẽ được/.test(await toastText(p)) && (await p.evaluate(() => location.hash)) === '#may-tinh', await toastText(p));
  // Bất phương trình x² − 3x + 2 > 0
  await eqSend(new Function(`engine.setCalcMode('inequality'); engine.setInequalityType('poly2-gt'); (${COEF})([1, -3, 2], true);`));
  e = await fx();
  const note = await t.evaluate(() => [...document.querySelectorAll('#flist .fnote')].filter((x) => !x.hidden).map((x) => x.textContent).join(' | '));
  check('Bất phương trình x² − 3x + 2 > 0: đường y = x^2-3x+2, miền nghiệm x^2-3x+2>0 (ToánPad ghi tập nghiệm), đầu mút (1;0), (2;0)', e.fx.includes('x^2-3x+2') && e.fx.includes('x^2-3x+2>0') && e.fx.includes('[[1,0],[2,0]]') && !e.err.length && /Tập nghiệm/.test(note), JSON.stringify(e) + ' ' + note);
  await p.screenshot({ path: path.join(os.tmpdir(), 'shot_link_ineq.png') });
  await eqSend(new Function(`engine.setCalcMode('inequality'); engine.setInequalityType('poly3-le'); (${COEF})([1, 0, -1, 0], false);`));
  e = await fx();
  check('Bất phương trình bậc 3 chưa giải: vẫn vẽ đường và miền x^3-x<=0, nhắc bấm =', e.fx.includes('x^3-x<=0') && /Bấm = trên máy để giải/.test(await toastText(p)), JSON.stringify(e.fx) + ' ' + await toastText(p));
  await eqSend(() => { engine.setCalcMode('inequality'); });
  check('Bất phương trình chưa chọn bậc: báo chưa có số liệu', /chưa có số liệu để gửi/.test(await toastText(p)), await toastText(p));
  void flist0;
  check('Không lỗi JavaScript', p.errs.length === 0, p.errs.join(' | '));
  await p.context().close();

  // ===== khung bên cạnh NoteMath =====
  p = await open(); await p.evaluate(() => { location.hash = 'notemath'; }); await p.waitForTimeout(1500);
  await p.click((process.env.MOI ? '#v-notemath [data-nut="dock-calc"]' : '[data-id="formula.dock-calc"]')); f = await ready(p);
  await f.evaluate(() => { const en = engine; en.setCalcMode('table'); en.inputDigit('2'); en.inputXVariable(); en.equals(); en.equals(); en.equals(); en.equals(); });
  await p.click('#emuSend'); await p.waitForTimeout(2500);
  const nt = await tpFrame(p, '#nmTpFrame');
  const d = await p.evaluate(() => ({ cur: NOTEMATH.dock.current, hash: location.hash }));
  const dfx = nt ? await nt.evaluate(() => [...document.querySelectorAll('#flist input[type=text]')].map((i) => i.value)) : [];
  check('NoteMath: gửi từ khung Máy tính → khung chuyển sang ToánPad, vẫn ở NoteMath, có đường 2x và các điểm', d.cur === 'toan' && d.hash === '#notemath' && dfx.includes('2x') && dfx.some((v) => v.startsWith('[[1,2],[2,4]')), JSON.stringify({ d, dfx }));
  check('NoteMath: không lỗi JavaScript', p.errs.length === 0, p.errs.join(' | '));
  await p.context().close();

  // ===== English =====
  usePatched = false; p = await open('en'); await ready(p);
  check('English: nút Send to MathPad', (await p.textContent('#emuSend')).trim() === 'Send to MathPad');
  await p.click('#emuSend'); await p.waitForTimeout(1900);
  check('English: thông báo chưa có cổng bằng tiếng Anh', /export port is not enabled for this page address/.test(await toastText(p)), await toastText(p));
  await b.close(); srv.close(); fs.rmSync(patched, { recursive: true, force: true }); fs.rmSync(plain, { recursive: true, force: true });
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); srv.close(); process.exit(1); });
