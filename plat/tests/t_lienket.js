// Phiên bản 111 – kết nối Mô phỏng, Thí nghiệm ảo với ToánPad và Giả lập máy tính (docs/lien-ket/SPEC.md).
// Mô phỏng → ToánPad (mục Toán: đồ thị; mục Lý: thống kê hai biến có nhãn, nút Quay lại giữ các lần ghi), Thí nghiệm ảo → ToánPad,
// nhiệm vụ máy tính ở khung bên phải (màn ≥ 1280 px: bề rộng theo máy, bố cục theo vùng còn lại, Chỉ phím, nhập số bằng bấm phím thật, Kiểm tra số liệu ✓ / ✗, hệ số a, b, r),
// đường chuyển trang (màn hẹp), fx-880BTG PLUS, tắt cờ thì không còn dấu vết (không nút, không tin nhắn bitex / ToánPad), English, tối, 400 px.
// Cổng bản giả lập chỉ trả lời origin khai báo trong thẻ meta: máy chủ kiểm thử thay thẻ đó bằng origin của chính nó.
// Chạy trong thư mục plat sau khi dựng: node tests/t_lienket.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const root = path.resolve('dist');
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(root, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  let body = fs.readFileSync(f);
  if (/^\/emu\/[^/]+\/index\.html$/.test(u)) body = Buffer.from(body.toString('utf8').replace(/name="bitex-export-origins" content="[^"]*"/, `name="bitex-export-origins" content="http://${q.headers.host}"`));
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(body); });

(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch(); const errs = [];
  const open = async (opt = {}) => { const ctx = await b.newContext({ viewport: opt.vp || { width: 1920, height: 1080 }, colorScheme: opt.dark ? 'dark' : 'light' }); const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    await p.addInitScript((o) => { try { localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1 })); if (o.model) localStorage.setItem('phs.calc.model', JSON.stringify(o.model)); if (o.lang) localStorage.setItem('phs.lang', JSON.stringify(o.lang)); } catch (e) {}
      if (o.off) window.PHS_FLAGS = { mophong_toanpad: false, mophong_casio: false, thinghiem_toanpad: false, thinghiem_casio: false, stem_toanpad: false };
      window.__bitex = 0; window.__tpMsg = 0; const pm = Window.prototype.postMessage; Window.prototype.postMessage = function (m) { try { if (m && m.bitex) window.__bitex++; if (m && m.toanpad && !/^(lang|theme|rects)$/.test(m.toanpad)) window.__tpMsg++; } catch (e) {} return pm.apply(this, arguments); }; }, opt);
    await p.goto(base + 'index.html' + (opt.hash || '#mo-phong')); await p.waitForTimeout(600); return p; };
  const openItem = async (p, id) => { await p.evaluate((id) => { location.hash = 'mo-phong'; }, id); await p.waitForTimeout(150); await p.evaluate((id) => MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)), id); await p.waitForTimeout(200); };
  const rec = (p, k, vals) => p.evaluate(([k, vals]) => { const S = MPS2.state; vals.forEach((v) => { S.p[k] = v; MPS2.record(); }); return S.recs.length; }, [k, vals]);
  const tpFrame = async (p) => { for (let i = 0; i < 60; i++) { const h = await p.$('#tpFrame'); const t = h && await h.contentFrame(); if (t && await t.$('#st2Tbl').catch(() => null)) { await p.waitForTimeout(700); return t; } await p.waitForTimeout(200); } return null; };
  const emuF = (p, sel) => p.frames().find((f) => { const e = f.parentFrame() && f.name !== undefined && f.url().includes('/emu/'); return e && (!sel || f === sel); });
  const sideFrame = async (p) => { for (let i = 0; i < 80; i++) { const h = await p.$('#calcSideFrame'); const f = h && await h.contentFrame(); if (f && await f.$('#keypad .key').catch(() => null)) { await p.waitForTimeout(400); return f; } await p.waitForTimeout(150); } return null; };
  const tap = async (f, keys) => { const is880 = f.url().includes('fx880plus'); const MAP = { menu: 'home', equals: 'exe', 'cursor-right': 'right', 'cursor-up': 'up', 'cursor-down': 'down', dot: 'dot' };
    for (const k of keys) { const sel = is880 ? `#keypad .key[data-key="${MAP[k] || k}"]` : `#keypad .key[data-action="${k}"], #keypad .key[data-digit="${k}"]`;
      const ok = await f.$eval(sel, (e) => { e.click(); return true; }).catch(() => false); if (!ok) throw new Error('không có phím ' + k); await f.waitForTimeout(25); } };
  const numK = (v) => { const out = []; let s = String(v); if (s[0] === '-') { out.push('negative'); s = s.slice(1); } for (const ch of s) out.push(ch === '.' ? 'dot' : ch); return out; };
  const enter = async (f, model, reg, rows) => { const two = rows[0].length > 1; const is880 = /880/.test(model);
    const R = { '1var': [0, '1'], linear: [0, '2'], quad: [0, '3'], log: [0, '4'], 'exp-e': [1, '1'], 'exp-ab': [1, '2'], power: [1, '3'], inverse: [1, '4'] }[reg];
    await tap(f, is880 ? ['menu', '2', two ? '2' : '1'] : ['menu', '6'].concat(R[0] ? ['cursor-down'] : [], [R[1]]));
    for (const r of rows) await tap(f, numK(r[0]).concat(['equals']));
    if (two) { await tap(f, ['cursor-right'].concat(rows.map(() => 'cursor-up'))); for (const r of rows) await tap(f, numK(r[1]).concat(['equals'])); } };

  // ===== 1. Mô phỏng Toán → ToánPad =====
  let p = await open();
  await openItem(p, 'toan.ds.ham-bac-hai');
  let r = await p.evaluate(() => ({ tp: !!document.querySelector('#mp2TP'), cs: !!document.querySelector('#mp2CS'), msgs: MPS2.tpMsgs() }));
  check('Mục Toán (hàm bậc hai): có nút Xem đồ thị, Xử lí số liệu; tin nhắn là đồ thị theo tham số đang chọn', r.tp && r.cs && r.msgs.length === 1 && r.msgs[0].expr === 'x^2-2*x-3', JSON.stringify(r));
  await p.click('#mp2TP'); let t = await tpFrame(p);
  r = await t.evaluate(() => [...document.querySelectorAll('#flist input[type=text]')].map((i) => i.value));
  check('ToánPad nhận đồ thị y = x² − 2x − 3', r.some((x) => x.replace(/\s/g, '') === 'x^2-2*x-3'), JSON.stringify(r));
  r = await p.evaluate(() => ({ h: location.hash, back: (document.querySelector('#v-toan .vhead .phs-back') || {}).textContent || '' }));
  check('Chuyển sang ToánPad, đầu phân hệ có nút “← Quay lại: Hàm số bậc hai…”', r.h === '#toan' && /Quay lại/.test(r.back), JSON.stringify(r));

  // ===== 2. Mô phỏng Lý (chất khí) → ToánPad: thống kê hai biến có nhãn, Quay lại giữ các lần ghi =====
  await openItem(p, 'ly.nhiet.khi-ap-suat');
  r = await p.evaluate(() => { document.querySelector('#mp2TP').click(); return { h: location.hash, toast: (document.getElementById('toast') || {}).textContent }; });
  check('Chưa đủ 3 lần ghi: báo “Cần ít nhất 3 lần ghi”, không chuyển trang', /^#mo-phong(\/|$)/.test(r.h) && /ít nhất 3/.test(r.toast), JSON.stringify(r));
  const n = await rec(p, 'V', [1, 1.5, 2, 3]);
  r = await p.evaluate(() => { const o = document.querySelector('#mpZ5 .mp2-out'); return { tp: !!(o && o.querySelector('#mp2TP')), cs: !!(o && o.querySelector('#mp2CS')), copy: !!(o && o.querySelector('.mp2-copy')), head: !!document.querySelector('.mp2-head #mp2TP, .mp2-head #mp2CS') }; });
  check('Nút Xem đồ thị, Xử lí số liệu nằm cạnh nút Sao chép bảng (vùng 5), không còn ở đầu mục', r.tp && r.cs && r.copy && !r.head, JSON.stringify(r));
  await p.click('#mp2TP'); t = await tpFrame(p); await p.waitForTimeout(300);
  r = await t.evaluate(() => ({ rows: document.querySelectorAll('#st2Tbl tbody tr').length || document.querySelectorAll('#st2Tbl tr').length, reg: [...document.querySelectorAll('#st2Reg input:checked')].map((x) => x.dataset.rg), lab: (document.getElementById('st2Lab') || {}).textContent || '', st2: document.getElementById('st2').value.split('\n').length }));
  check('Chất khí, 4 lần ghi → ToánPad thống kê hai biến: 4 dòng, hồi quy nghịch đảo, dòng nhãn x: Thể tích (L) · y: Áp suất p (kPa)', n === 4 && r.st2 === 4 && r.reg.indexOf('inv') >= 0 && /Thể tích \(L\)/.test(r.lab) && /kPa/.test(r.lab), JSON.stringify(r));
  await p.click('#v-toan .phs-back'); await p.waitForTimeout(400);
  r = await p.evaluate(() => ({ h: location.hash, id: MPS2.cur, recs: MPS2.state.recs.length, back: !!document.querySelector('.phs-back') }));
  check('Bấm Quay lại: về đúng mục Chất khí, còn đủ 4 lần ghi, nút Quay lại biến mất', /^#mo-phong(\/|$)/.test(r.h) && r.id === 'ly.nhiet.khi-ap-suat' && r.recs === 4 && !r.back, JSON.stringify(r));

  // ===== 3. Khung máy tính bên phải (1920×1080), Ohm, fx-580VN X =====
  await openItem(p, 'ly.dien.dinh-luat-ohm'); await rec(p, 'U', [2, 4, 6]);
  const task = await p.evaluate(() => MPS2.csTask());
  check('Ohm: nhiệm vụ máy tính dạng thống kê y = a + bx, 3 dòng đúng số hiện trong bảng (làm tròn theo bảng), có câu hỏi ý nghĩa', task.kind === 'stat' && task.reg === 'linear' && task.rows.length === 3 && task.rows.every((x) => x.length === 2) && !!task.ask, JSON.stringify(task));
  await p.click('#mp2CS'); let f = await sideFrame(p);
  r = await p.evaluate(() => { const s = document.getElementById('calcSide'), mt = document.querySelector('#mpTask'), main = document.getElementById('main'), cv = document.getElementById('mpCvA');
    return { side: !!s && getComputedStyle(s).display !== 'none', w: s && Math.round(s.getBoundingClientRect().width), h: location.hash, task: mt && !mt.hidden && mt.querySelectorAll('.ct-tbl tbody tr').length, stage: Math.round(cv.getBoundingClientRect().width), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }; });
  check('1920×1080: máy hiện ở khung bên phải rộng 430–460 px, không chuyển trang, bảng nhiệm vụ 3 dòng ngay trong Mô phỏng', r.side && r.w >= 430 && r.w <= 460 && /^#mo-phong(\/|$)/.test(r.h) && r.task === 3, JSON.stringify(r));
  check('1920×1080 có khung: sân khấu Mô phỏng ≥ 500 px, không cuộn ngang', r.stage >= 500 && r.sw <= r.cw, JSON.stringify(r));
  r = await f.evaluate(() => { const k = document.querySelector('#keypad'), d = document.querySelector('.calculator,.device'); const a = d.getBoundingClientRect(); return { b: a.bottom <= innerHeight + 1, r: a.right <= innerWidth + 1 }; });
  check('Máy nằm trọn trong khung bên phải', r.b && r.r, JSON.stringify(r));
  await p.click('#calcSide #calcSideKeys'); await p.waitForTimeout(300);
  r = await f.evaluate(() => document.querySelectorAll('#keypad .key.bitex-guide').length);
  check('Chỉ phím: phím đầu tiên (MENU) được tô sáng trong khung bên phải', r === 1);
  await enter(f, 'fx580vnx', 'linear', task.rows);
  await p.click('#calcSide #calcSideCheck'); await p.waitForTimeout(500);
  r = await p.evaluate(() => ({ ok: document.querySelectorAll('#mpTask .ct-tbl tr.ok').length, msg: (document.querySelector('#mpTask .ct-msg') || {}).textContent || '', coef: document.querySelectorAll('#mpTask [data-cf]').length }));
  check('Nhập đúng bằng bấm phím thật → Kiểm tra số liệu: ✓ cả 3 dòng, hiện ô a, b, r', r.ok === 3 && /khớp/.test(r.msg) && r.coef === 3, JSON.stringify(r));
  const want = await p.evaluate((rows) => CALC_TASK.regress(rows, 'linear'), task.rows);
  await p.evaluate((w) => { const s = (k, v) => { document.querySelector('#mpTask [data-cf=' + k + ']').value = v; }; s('a', String(+w.a.toPrecision(4)).replace('.', ',')); s('b', '999'); s('r', String(+w.r.toPrecision(4))); document.querySelector('#mpTask [data-ct=coef]').click(); }, want); await p.waitForTimeout(150);
  r = await p.evaluate(() => (document.querySelector('#mpTask .ct-coef ~ .msg') || {}).textContent || '');
  check('Gõ b sai: báo “Chưa đúng: b”', /Chưa đúng: b/.test(r), r);
  await p.evaluate((w) => { const s = (k, v) => { document.querySelector('#mpTask [data-cf=' + k + ']').value = v; }; s('a', String(+w.a.toPrecision(4))); s('b', String(+w.b.toPrecision(4)).replace('.', ',')); s('r', String(+w.r.toPrecision(4))); document.querySelector('#mpTask [data-ct=coef]').click(); }, want); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({ m: (document.querySelector('#mpTask .ct-coef ~ .msg') || {}).textContent || '', ask: !!document.querySelector('#mpTask .ct-ask') }));
  check('Gõ đúng a, b, r: báo đúng và hiện câu hỏi ý nghĩa', /đúng/.test(r.m) && r.ask, JSON.stringify(r));
  // sửa một dòng trên máy cho sai → ✗ đúng dòng
  await tap(f, ['cursor-up', 'cursor-up', '9', 'equals']); await p.click('#calcSide #calcSideCheck'); await p.waitForTimeout(500);
  r = await p.evaluate(() => [...document.querySelectorAll('#mpTask .ct-tbl tbody tr')].map((x) => x.className));
  check('Sửa một ô trên máy cho sai → Kiểm tra đánh ✗ đúng một dòng', r.filter((x) => x === 'bad').length === 1 && r.filter((x) => x === 'ok').length === 2, JSON.stringify(r));
  // rời phân hệ thì ẩn khung, quay lại hiện lại
  await p.evaluate(() => { location.hash = 'notemath'; }); await p.waitForTimeout(300);
  r = await p.evaluate(() => document.body.classList.contains('calc-side'));
  await p.evaluate(() => { location.hash = 'mo-phong'; }); await p.waitForTimeout(400);
  const r2 = await p.evaluate(() => document.body.classList.contains('calc-side') && !!document.querySelector('#mpTask .ct-tbl'));
  check('Rời Mô phỏng thì ẩn khung máy tính; quay lại thì khung và nhiệm vụ còn nguyên', !r && r2);
  await p.evaluate(() => { window.innerWidth; }); await p.setViewportSize({ width: 1200, height: 900 }); await p.waitForTimeout(400);
  r = await p.evaluate(() => ({ side: document.body.classList.contains('calc-side'), page: !!document.querySelector('#mpTask [data-ct=page]') }));
  check('Thu cửa sổ xuống 1200 px khi khung đang mở: khung đóng, bảng nhiệm vụ còn và có nút Mở máy tính', !r.side && r.page, JSON.stringify(r));
  await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(400);
  r = await p.evaluate(() => ({ side: document.body.classList.contains('calc-side'), shown: !document.getElementById('calcSide').hidden, src: !!document.getElementById('calcSideFrame').getAttribute('src'), tbl: !!document.querySelector('#mpTask .ct-tbl'), page: !!document.querySelector('#mpTask [data-ct=page]') }));
  check('Mở rộng lại 1920 px: khung máy tính bên phải hiện lại, có bản giả lập, bảng nhiệm vụ còn, hết nút Mở máy tính', r.side && r.shown && r.src && r.tbl && !r.page, JSON.stringify(r));
  /* Đóng nhiệm vụ trong lúc Kiểm tra số liệu đang chờ cổng trả lời: không lỗi, nhiệm vụ không hiện lại */
  r = await p.evaluate(async () => { const errs = []; const on = (e) => errs.push(String(e.reason || e.message)); addEventListener('unhandledrejection', on); addEventListener('error', on);
    const pr = CALC_TASKUI.check(); CALC_TASKUI.close(); await pr; await new Promise((res) => setTimeout(res, 100));
    removeEventListener('unhandledrejection', on); removeEventListener('error', on); return { errs, cur: CALC_TASKUI.cur, tbl: !!document.querySelector('#mpTask .ct-tbl') }; });
  check('Đóng nhiệm vụ khi Kiểm tra số liệu đang chờ: không lỗi JS, nhiệm vụ không hiện lại', !r.errs.length && r.cur === null && !r.tbl, JSON.stringify(r));
  await p.close();

  // ===== 4. 1366×768: bề rộng khung, bố cục Thí nghiệm ảo theo vùng còn lại =====
  p = await open({ vp: { width: 1366, height: 768 }, hash: '#thi-nghiem' }); await p.waitForTimeout(400);
  await p.evaluate(() => { const sb = document.querySelector('#bdSubj [data-k=ly]'); if (sb.getAttribute('aria-selected') !== 'true') sb.click(); const i = BENCH.def('ly').templates.findIndex((t) => /Hooke/.test(t[0])); BENCH.loadTpl(i); }); await p.waitForTimeout(400);
  r = await p.evaluate(() => { const s = BENCH.S(), keys = Object.keys(s.x).filter((k) => /^nb_/.test(k)); return keys; });
  const key = (r.find((k) => /co_hk/.test(k)) || 'nb_co_hk').slice(3);
  await p.evaluate((key) => { const s = BENCH.S(); [[1, 0.012], [2, 0.025], [3, 0.036]].forEach((v) => NOTEBOOK.add(s, key, { m: v[0] * 0.05, dl: v[1] })); BENCH.change(); }, key); await p.waitForTimeout(300);
  r = await p.evaluate(() => ({ tp: !!document.querySelector('#v-thi-nghiem [data-nb-tp]'), cs: !!document.querySelector('#v-thi-nghiem [data-nb-cs]') }));
  check('Thí nghiệm ảo (Hooke), 3 lần đo: sổ thí nghiệm có nút Xem đồ thị và Xử lí số liệu', r.tp && r.cs, JSON.stringify(r));
  await p.click('#v-thi-nghiem [data-nb-cs]'); f = await sideFrame(p);
  r = await p.evaluate(() => { const s = document.getElementById('calcSide'), cv = document.getElementById('bdCv'); return { w: Math.round(s.getBoundingClientRect().width), bench: cv ? Math.round(cv.getBoundingClientRect().width) : 0, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, task: document.querySelectorAll('#nbTask .ct-tbl tbody tr').length }; });
  check('1366×768: khung bên phải rộng 340–360 px, bàn Thí nghiệm ảo đủ rộng (≥ 580 px; giao diện mới có cột kết quả bên cạnh: ≥ 500 px), không cuộn ngang, bảng nhiệm vụ 3 dòng dưới khung kết quả', r.w >= 340 && r.w <= 360 && r.bench >= (process.env.MOI ? 500 : 580) && r.sw <= r.cw && r.task === 3, JSON.stringify(r));
  r = await f.evaluate(() => { const d = document.querySelector('.calculator,.device').getBoundingClientRect(); return d.bottom <= innerHeight + 1 && d.right <= innerWidth + 1; });
  check('Máy nằm trọn trong khung bên phải ở 1366×768', r);
  await p.click('#v-thi-nghiem [data-nb-tp]'); t = await tpFrame(p);
  r = await t.evaluate(() => ({ st2: document.getElementById('st2').value.split('\n').length, lab: (document.getElementById('st2Lab') || {}).textContent || '' }));
  check('Sổ thí nghiệm → ToánPad: đúng 3 lần đo theo trục đang chọn, có nhãn cột', r.st2 === 3 && /x: .+ · y: .+/.test(r.lab), JSON.stringify(r));
  await p.close();

  // ===== 5. Màn hẹp (1093 px CSS): chuyển trang, dải nhiệm vụ, fx-880BTG PLUS =====
  p = await open({ vp: { width: 1093, height: 615 }, model: 'fx880plus' });
  await openItem(p, 'ly.dien.dinh-luat-ohm'); await rec(p, 'U', [3, 6, 9]); const task2 = await p.evaluate(() => MPS2.csTask());
  await p.click('#mp2CS'); await p.waitForTimeout(600);
  r = await p.evaluate(() => ({ h: location.hash, side: document.body.classList.contains('calc-side'), task: !document.getElementById('emuTask').hidden && document.querySelectorAll('#emuTask .ct-tbl tbody tr').length, back: !!document.querySelector('#v-may-tinh .phs-back'), steps: (document.querySelector('#emuTask .ct-steps') || {}).textContent || '' }));
  check('1093 px: chuyển sang Giả lập máy tính, dải nhiệm vụ 3 dòng, có nút Quay lại, lời hướng dẫn theo phím 880 (HOME, EXE)', r.h === '#may-tinh' && !r.side && r.task === 3 && r.back && /HOME/.test(r.steps) && /EXE/.test(r.steps), JSON.stringify(r));
  for (let i = 0; i < 80 && !(f = p.frames().find((x) => x.url().includes('emu/fx880plus/index.html'))); i++) await p.waitForTimeout(150);
  for (let i = 0; i < 60 && !(await f.$('#keypad .key[data-key="7"]').catch(() => null)); i++) await p.waitForTimeout(150); await p.waitForTimeout(400);
  await enter(f, 'fx880plus', 'linear', task2.rows);
  await p.click('#emuTask [data-ct=check]'); await p.waitForTimeout(500);
  r = await p.evaluate(() => ({ ok: document.querySelectorAll('#emuTask .ct-tbl tr.ok').length, msg: (document.querySelector('#emuTask .ct-msg') || {}).textContent }));
  check('fx-880BTG PLUS: nhập bằng phím của 880 → Kiểm tra ✓ cả 3 dòng', r.ok === 3, JSON.stringify(r));
  await p.click('#v-may-tinh .phs-back'); await p.waitForTimeout(400);
  r = await p.evaluate(() => ({ h: location.hash, id: MPS2.cur, recs: MPS2.state.recs.length }));
  check('Quay lại từ Giả lập: về Mô phỏng Ohm, còn 3 lần ghi', /^#mo-phong(\/|$)/.test(r.h) && r.id === 'ly.dien.dinh-luat-ohm' && r.recs === 3, JSON.stringify(r));
  await p.close();

  // ===== 6. Tắt cờ: không còn dấu vết =====
  p = await open({ off: true });
  await openItem(p, 'ly.dien.dinh-luat-ohm'); await rec(p, 'U', [2, 4, 6]); await openItem(p, 'toan.ds.ham-bac-hai');
  r = await p.evaluate(() => ({ b: document.querySelectorAll('#mp2TP,#mp2CS,[data-nb-tp],[data-nb-cs],#calcSide:not([hidden])').length, txt: /ToánPad|CASIO|Xem đồ thị|Xử lí số liệu|Giả lập máy tính/.test(document.querySelector('#v-mo-phong .mp2').innerText) }));
  await p.evaluate(() => { location.hash = 'thi-nghiem'; }); await p.waitForTimeout(300);
  await p.evaluate(() => { const i = BENCH.def('ly').templates.findIndex((t) => /Hooke/.test(t[0])); BENCH.loadTpl(i); const s = BENCH.S(); const k = Object.keys(s.x).find((x) => /^nb_co_hk/.test(x)) || 'nb_co_hk'; [[1, 0.012], [2, 0.025]].forEach((v) => NOTEBOOK.add(s, k.slice(3), { m: v[0] * 0.05, dl: v[1] })); BENCH.change(); }); await p.waitForTimeout(300);
  const r3 = await p.evaluate(() => ({ nb: document.querySelectorAll('[data-nb-tp],[data-nb-cs]').length, bitex: window.__bitex, tp: window.__tpMsg }));
  await p.evaluate(() => { location.hash = 'stem'; }); await p.waitForTimeout(300);
  check('Tắt mọi cờ: Mô phỏng, sổ thí nghiệm không có nút, chữ ToánPad / CASIO; không có tin nhắn bitex, ToánPad', r.b === 0 && !r.txt && r3.nb === 0 && r3.bitex === 0 && r3.tp === 0, JSON.stringify([r, r3]));
  await p.close();

  // ===== 7. English, tối, 400 px =====
  p = await open({ lang: 'en', dark: true, vp: { width: 400, height: 860 } });
  await openItem(p, 'ly.dien.dinh-luat-ohm'); await rec(p, 'U', [2, 4, 6]);
  r = await p.evaluate(() => ({ tp: (document.querySelector('#mp2TP') || {}).textContent, cs: (document.querySelector('#mp2CS') || {}).textContent, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  check('English, tối, 400 px: nút dịch sang tiếng Anh, không cuộn ngang', r.tp === 'View graph' && r.cs === 'Process data' && r.sw <= r.cw, JSON.stringify(r));
  await p.click('#mp2CS'); await p.waitForTimeout(600);
  r = await p.evaluate(() => ({ h: location.hash, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, t: (document.querySelector('#emuTask h3') || {}).textContent }));
  check('400 px: nhiệm vụ máy tính chuyển trang, không cuộn ngang, tiêu đề tiếng Anh', r.h === '#may-tinh' && r.sw <= r.cw && /Process data/.test(r.t), JSON.stringify(r));
  await p.close();

  // ===== 8. Phiên bản 112: nhóm A (có hồi quy), nhóm C (chỉ ToánPad), bảng đếm phóng xạ, lực kế giữ thanh =====
  p = await open();
  const capTP = (id, o, k, vals) => p.evaluate(async ([id, o, k, vals]) => { location.hash = 'mo-phong'; await new Promise((r) => setTimeout(r, 80)); MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await new Promise((r) => setTimeout(r, 150));
    const S = MPS2.state; if (o.lv) { const l = document.querySelector('#mp2Lv'); l.value = o.lv; l.onchange(); } Object.keys(o).forEach((q) => { if (!['lv', 'run', 'gen'].includes(q)) S.p[q] = o[q]; });
    S.st = S.sim.model.init(S.p, 1); S.recs = [];
    const step = (t) => { let i = 0; if (S.sim.time === 'gen') { while (S.st.n < t && i++ < 1000) S.sim.model.step(S.st, S.p, 1); } else { while ((S.st.t || 0) < t && i++ < 2e6) S.sim.model.step(S.st, S.p, 0.001); } };
    if (o.run || o.gen) (o.run || o.gen).forEach((t) => { step(t); MPS2.record(); }); else vals.forEach((v) => { S.p[k] = v; MPS2.record(); });
    await new Promise((r) => setTimeout(r, 50)); const msgs = []; const old = window.toToanPad; window.toToanPad = (m) => msgs.push(m); const tp = document.querySelector('#mp2TP'); if (tp) tp.click(); window.toToanPad = old;
    const st = msgs.find((m) => m.toanpad === 'stat'), R = { lin: 'linear', inv: 'inverse', pow: 'power', exp: 'exp-e', abexp: 'exp-ab', log: 'log' }, f = st && st.reg && CALC_TASK.regress(st.rows.map((x) => [x[0], x[1]]), R[st.reg]);
    return { tp: !!tp, cs: !!document.querySelector('#mp2CS'), reg: st && st.reg, a: f && f.a, b: f && f.b, n: st && st.rows.length }; }, [id, o, k, vals]);
  const near = (x, y, e) => typeof x === 'number' && Math.abs(x - y) <= e * Math.max(1, Math.abs(y));
  const A = [['ly.song.giao-thoa-song-nuoc', {}, 'f', [5, 10, 15, 20], 'inv', 30], ['ly.co.nem-xien', { a: 45, h: 0 }, 'v0', [5, 10, 15, 20], 'pow', 2], ['ly.song.song-am', { lv: 'VL11' }, 'f', [100, 262, 440, 1000], 'inv', 343],
    ['ly.co.nang-luong', { lv: 'VL10', run: [0.1, 0.2, 0.3, 0.4] }, '', [], 'lin', 9.8], ['hoa.td.acid-base-dien-li', { lv: 'H11', k: 'hcl' }, 'C', [0.001, 0.01, 0.1, 1], 'log', -1 / Math.LN10],
    ['sinh.dt.hardy-weinberg', { gen: [1, 2, 3, 4] }, '', [], 'abexp', 0.5], ['sinh.st.thap-sinh-thai', {}, 'n', [3, 4, 5, 6], 'abexp', 0.1], ['sinh.dt.tai-ban-dna', { lv: 'S12', gen: [1, 2, 3] }, '', [], 'abexp', 2],
    ['sinh.st.tang-truong-quan-the', { m: 'exp', run: [2, 4, 6, 8] }, '', [], 'exp', 0.5]];
  const bad = []; for (const [id, o, k, vals, reg, b] of A) { const q = await capTP(id, o, k, vals); if (!(q.tp && q.cs && q.reg === reg && near(q.b, b, 0.01))) bad.push(id + ' ' + JSON.stringify(q)); }
  check('Nhóm A: 9 mục gửi đúng kiểu hồi quy, hệ số b đúng mô hình (λ = v/f, R ∝ v₀², Wt = mgh, pH = −lg C, Aa giảm một nửa, 2ⁿ, e^(rt)…)', !bad.length, bad.join(' | '));
  r = [await capTP('ly.truong.electron-trong-tu', {}, 'U', [20, 40, 60, 80]), await capTP('ly.truong.cam-ung-dien-tu', { lv: 'VL12', run: [0.3] }, 'N', [])];
  r.push(await p.evaluate(() => { const S = MPS2.state; S.recs = []; [200, 400, 600, 800].forEach((v) => { S.p.N = v; MPS2.record(); }); const P = S.recs.map((x) => [x.N, x.e]); const f = CALC_TASK.regress(P, 'linear'); return { a: f.a, b: f.b, r: f.r }; }));
  check('Êlectron trong tụ: y tỉ lệ U (a ≈ 0); cảm ứng điện từ: e tỉ lệ N khi dừng ở một thời điểm', r[0].reg === 'lin' && Math.abs(r[0].a) < 1e-6 && r[0].b > 0 && r[1].tp && r[1].cs && Math.abs(r[2].a) < 1e-9 && Math.abs(Math.abs(r[2].r) - 1) < 1e-9, JSON.stringify(r));
  const C = [['hoa.td.chuan-do-ph', 'V', [2, 5, 8]], ['hoa.nt.bang-tuan-hoan', 'Z', [3, 4, 5]], ['sinh.st.buom-bach-duong', '', []], ['sinh.dt.morgan', '', []], ['sinh.dt.lai-mendel', '', []], ['ly.nhiet.dan-nhiet', '', []], ['ly.nhiet.doi-luu', '', []], ['ly.nhiet.buc-xa', '', []], ['ly.tv.trang-nhat-nguyet-thuc', '', []]];
  const badC = []; for (const [id, k, vals] of C) { const q = await capTP(id, k ? {} : { run: [0.5, 1, 1.5], gen: undefined }, k, vals).catch((e) => ({ e: e.message })); if (!(q.tp && !q.cs && q.reg === undefined)) badC.push(id + ' ' + JSON.stringify(q)); }
  check('Nhóm C: 9 mục chỉ có nút ToánPad (không có nút máy tính), gửi bảng hai biến không kèm hồi quy', !badC.length, badC.join(' | '));
  r = await capTP('hoa.td.acid-base-dien-li', { lv: 'K8' }, 'C', [0.01, 0.1, 1]);
  check('Acid – base ở mức KHTN 8: không có nút (pH = −lg C thuộc Hóa học 11)', !r.tp && !r.cs, JSON.stringify(r));
  r = await capTP('sinh.st.tang-truong-quan-the', { m: 'log', run: [2, 4, 6] }, '', []);
  check('Tăng trưởng quần thể có giới hạn (chữ S): chỉ ToánPad, không hồi quy', r.tp && !r.cs && r.reg === undefined, JSON.stringify(r));
  // Thí nghiệm ảo: bảng đếm phóng xạ, lực kế giữ thanh
  const tna = (name) => p.evaluate(async (n) => { location.hash = 'thi-nghiem'; await new Promise((r) => setTimeout(r, 150)); document.querySelector('#bdSubj [data-k=ly]').click(); await new Promise((r) => setTimeout(r, 100)); [...document.querySelectorAll('#bdLib .litem[data-lk=tpl]')].find((x) => x.firstChild.textContent.trim() === n).click(); await new Promise((r) => setTimeout(r, 200)); }, name);
  const grab = () => p.evaluate(async () => { const msgs = []; const o = window.toToanPad; window.toToanPad = (m) => msgs.push(m); const tp = document.querySelector('#bdOut [data-nb-tp]'); if (tp) tp.click(); window.toToanPad = o; location.hash = 'thi-nghiem'; await new Promise((r) => setTimeout(r, 200));
    let task = null; const oc = CALC_EMU.task; CALC_EMU.task = (t) => { task = t; }; const cs = document.querySelector('#bdOut [data-nb-cs]'); if (cs) cs.click(); CALC_EMU.task = oc;
    const st = msgs.find((m) => m.toanpad === 'stat'), R = { inv: 'inverse', pow: 'power', exp: 'exp-e' }, f = st && CALC_TASK.regress(st.rows.map((x) => [x[0], x[1]]), R[st.reg]);
    return { tp: !!tp, cs: !!cs, reg: st && st.reg, creg: task && task.reg, lab: st && st.lab, b: f && f.b, r: f && f.r }; });
  await tna('Đo chu kì bán rã'); const G = {};
  for (const ax of ['t', 'd', 'th']) { await p.evaluate((ax) => { const s = BENCH.S(); s.x.grows_hn = [0, 20, 40, 60, 80].map((t, i) => ({ t: t, d: 5 + i * 2, sh: ax === 'th' ? 'Nhôm ' + [1, 3, 5, 10, 20][i] + ' mm' : 'không', n: Math.round(800 * Math.pow(0.5, t / 30)) })); s.x.gax_hn = ax; BENCH.change(); }, ax); await p.waitForTimeout(150); G[ax] = await grab(); }
  check('Đo chu kì bán rã: N theo t → hàm mũ (T½ = ln 2 / |b| ≈ 30 s), theo d → lũy thừa, theo bề dày tấm chắn → hàm mũ; có nút máy tính', G.t.reg === 'exp' && G.t.creg === 'exp-e' && near(Math.LN2 / -G.t.b, 30, 0.03) && G.d.reg === 'pow' && G.d.creg === 'power' && G.th.reg === 'exp' && /Bề dày/.test(G.th.lab.x), JSON.stringify(G));
  r = await p.evaluate(() => { const s = BENCH.S(); s.x.grows_hn = [{ t: 0, d: 5, sh: 'không', n: 800 }]; s.x.gax_hn = 't'; BENCH.change(); return { tp: !!document.querySelector('#bdOut [data-nb-tp]') }; });
  check('Bảng đếm phóng xạ một lần đo: chưa có nút', !r.tp, JSON.stringify(r));
  await tna('Dùng lực kế giữ thanh cân bằng');
  await p.evaluate(async () => { const s = BENCH.S(), sb = s.items.find((o) => o.t === 'sbal'); s.x.quiet_tinh = 1; /* tắt nhiễu theo mã máy để kiểm thử ổn định */ for (const h of [45, 50, 55, 60]) { sb.p.hole = h; BENCH.change(); await new Promise((r) => setTimeout(r, 60)); document.querySelector('#moRec').click(); await new Promise((r) => setTimeout(r, 60)); } });
  r = await grab();
  check('Lực kế giữ thanh: sổ ghi d, F; ToánPad, máy tính dùng hồi quy nghịch đảo F = a + b/d (b > 0, r > 0,99)', r.tp && r.cs && r.reg === 'inv' && r.creg === 'inverse' && r.b > 0 && r.r > 0.99, JSON.stringify(r));
  await p.close();

  // ===== 9. Phiên bản 114: ô chọn model trong khung máy tính bên phải đọc được (trước đây chữ trắng trên nền trắng) =====
  for (const dark of [false, true]) {
    p = await open({ dark });
    await openItem(p, 'ly.dien.dinh-luat-ohm'); await rec(p, 'U', [2, 4, 6]); await p.click('#mp2CS'); await p.waitForTimeout(600);
    r = await p.evaluate(() => { const s = document.querySelector('#calcSideModel'); if (!s) return null; const c = (e) => { const g = getComputedStyle(e); return [g.color, g.backgroundColor]; }; return { n: s.options.length, sel: c(s), opts: [...s.options].map(c) }; });
    const lum = (rgb) => { const m = rgb.match(/[\d.]+/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
    const ratio = ([f, bg]) => { const a = lum(f), b = lum(bg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
    check('Khung máy tính bên phải (' + (dark ? 'tối' : 'sáng') + '): ô chọn model và mọi dòng trong danh sách có chữ tương phản với nền (≥ 4,5 : 1)', r && r.n >= 2 && ratio(r.sel) >= 4.5 && r.opts.every((o) => ratio(o) >= 4.5), JSON.stringify(r));
    await p.close();
  }

  // ===== 10. Phiên bản 117 (R5 của docs/ve-3d/SPEC.md): hình khối của Mô phỏng → đúng mẫu ToánPad, cùng kích thước =====
  p = await open();
  const R5 = [['toan.hh.lang-tru-chop', { t: 'hhcn', a: 6, b: 4, h: 5 }, 'box', { a: 6, b: 4, c: 5 }], ['toan.hh.lang-tru-chop', { t: 'lt3', a: 5, h: 7 }, 'prism', { a: 5, h: 7 }],
    ['toan.hh.lang-tru-chop', { t: 'chop4', a: 6, h: 4.5 }, 'pyr', { a: 6, h: 4.5 }], ['toan.hh.lang-tru-chop', { t: 'chop3', a: 6, h: 8 }, 'pyr3', { a: 6, h: 8 }],
    ['toan.hh.tru-non-cau', { t: 'tru', r: 3, h: 6 }, 'cyl', { r: 3, h: 6 }], ['toan.hh.tru-non-cau', { t: 'non', r: 2.5, h: 7 }, 'cone', { r: 2.5, h: 7 }], ['toan.hh.tru-non-cau', { t: 'cau', r: 4 }, 'sph', { r: 4 }]];
  const volOf = (txt) => { const k = txt.indexOf('hể tích'); if (k < 0) return NaN; const v = txt.slice(k).split(';')[0].split('=').pop().split('≈').pop().trim().replace(/\./g, '').replace(',', '.'); return parseFloat(v); };
  const tpSolid = async () => { for (let i = 0; i < 60; i++) { const h = await p.$('#tpFrame'); const f = h && await h.contentFrame(); if (f && await f.$('#solidRes').catch(() => null)) { await p.waitForTimeout(500); return f; } await p.waitForTimeout(200); } return null; };
  let prev = null;
  for (const [id, prm, kind, dims] of R5) {
    await openItem(p, id);
    const V = await p.evaluate(([id, prm]) => { Object.assign(MPS2.state.p, prm); return MPS2.run(id, MPS2.state.p).d.V; }, [id, prm]);
    if (kind === 'box' || kind === 'cyl') { const n = (await p.textContent('#mp2TP')).trim(); check('Mục hình khối: nút ghi “Xem hình 3D”, không ghi “Xem đồ thị”', n === 'Xem hình 3D', n); }
    await p.click('#mp2TP'); const f = await tpSolid(); if (!f) { check('R5: mở ToánPad cho ' + kind, false, 'không thấy khung ToánPad'); continue; }
    await f.waitForTimeout(300);
    const g = await f.evaluate(() => { const D = {}; document.querySelectorAll('#solidDims input').forEach((i) => { D[i.previousElementSibling ? i.previousElementSibling.textContent.trim() : i.id] = +String(i.value).replace(',', '.'); }); return { kind: document.querySelector('#solidKind').value, dims: Object.values(D), res: ([...document.querySelectorAll('#solidRes span')].map((x) => x.textContent).find((t) => /hể tích/.test(t)) || ''), tab: !document.querySelector('#pane-solid').hidden }; });
    const vt = volOf(g.res), want = Object.values(dims);
    check('R5: ' + prm.t + ' → ToánPad mẫu ' + kind + ', kích thước ' + want.join(' ; ') + ', thể tích khớp Mô phỏng (' + V.toFixed(3) + ')', g.tab && g.kind === kind && JSON.stringify(g.dims) === JSON.stringify(want) && Math.abs(vt - V) < 0.01, JSON.stringify(Object.assign(g, { vt: vt })));
    if (prev) { // hoàn tác trả lại hình trước đó, rồi làm lại
      const u = await f.evaluate(() => { document.querySelector('#solidUndo').click(); const k = document.querySelector('#solidKind').value; document.querySelector('#solidRedo').click(); return k; });
      if (prev === 'pyr' && kind === 'pyr3') check('R5: Hoàn tác trả lại hình trước đó (' + prev + ')', u === prev, u);
    }
    prev = kind;
    // Quay lại về đúng mục, tham số giữ nguyên
    if (kind === 'pyr3' || kind === 'sph') { await p.click('#v-toan .vhead .phs-back'); await p.waitForTimeout(400);
      const b = await p.evaluate(() => ({ h: location.hash, id: MPS2.cur, p: Object.assign({}, MPS2.state.p) }));
      check('R5: Quay lại về đúng mục Mô phỏng, tham số giữ nguyên (' + prm.t + ')', /^#mo-phong\//.test(b.h) && b.id === id && Object.keys(prm).every((k) => b.p[k] === prm[k]), JSON.stringify(b)); }
  }
  await p.close();
  p = await open({ off: true }); await openItem(p, 'toan.hh.tru-non-cau');
  r = await p.evaluate(() => ({ tp: !!document.querySelector('#mp2TP') }));
  check('R5: tắt cờ mophong_toanpad thì mục Trụ, nón, cầu không có nút ToánPad', !r.tp, JSON.stringify(r));
  await p.close();

  check('Không có lỗi JavaScript trên trang', !errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  const fail = results.filter((x) => !x).length; console.log(`\n${results.length - fail}/${results.length} đạt`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
