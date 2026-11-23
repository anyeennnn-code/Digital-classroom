// Giai đoạn 6, đợt 1a: khung 9 vùng của phân hệ Mô phỏng (MPS2) và 4 mô phỏng viết mới – ném xiên, con lắc đơn,
// cân bằng NO₂/N₂O₄, xác suất thực nghiệm. Ca vàng (≥ 5 mỗi bài), 3 màn, 2 chế độ, ghi – quét – sao chép bảng, CER,
// lưu và mở lại, chụp vào NoteMath và mở lại đúng cấu hình, không ToánPad / Giả lập / db, English, tối, 400 px.
// Chạy trong plat: node tests/t_gd6.js
const { chromium } = require('playwright'); const path = require('path');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const URL = 'file://' + path.resolve('dist/index.html');
const IDS = ['ly.co.nem-xien', 'ly.song.con-lac-don', 'hoa.ts.can-bang-no2', 'toan.xs.xac-suat-thuc-nghiem'];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, hash, init) => { const ctx = await b.newContext({ viewport: vp, permissions: ['clipboard-read', 'clipboard-write'] }); const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { if (!sessionStorage.getItem('__init')) { localStorage.clear(); sessionStorage.setItem('__init', '1'); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); } localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1, notemath: true, 'mo-phong': true })); window.__msgs = []; const pm = window.postMessage; }, init || {});
    await p.goto(URL + '#' + hash); await p.waitForTimeout(1600); return p; };
  const go = (p, id) => p.evaluate((id) => { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); return !!document.querySelector('#v-mo-phong .mp2'); }, id);
  const near = (a, b, tol) => Math.abs(a - b) <= tol;

  let p = await open({ width: 1440, height: 900 }, 'mo-phong');
  // ---- Ca vàng: lời giải giải tích / số ----
  const G = await p.evaluate(() => { const K = MPS2.K, r = {};
    const P = (v0, a, h, g) => ({ R: K.proj.R({ v0, a, h, g }), H: K.proj.H({ v0, a, h, g }), T: K.proj.time({ v0, a, h, g }) });
    r.proj = [P(10, 45, 0, 9.8), P(20, 30, 0, 9.8), P(20, 90, 0, 9.8), P(10, 0, 10, 9.8), P(15, 60, 0, 1.6), P(15, 30, 0, 9.8), P(15, 60, 0, 9.8)];
    r.pend = [K.pend.T0({ l: 1, g: 9.8 }), K.pend.T0({ l: 0.25, g: 9.8 }), K.pend.T0({ l: 2, g: 9.8 }), K.pend.T0({ l: 1, g: 1.62 }), K.pend.Tex({ l: 1, g: 9.8, a0: 60 }), K.pend.Tex({ l: 1, g: 9.8, a0: 2 })];
    const run = MPS2.run('ly.song.con-lac-don', { l: 1, a0: 10, m: 0.1, g: 9.8 }, 6000); const run2 = MPS2.run('ly.song.con-lac-don', { l: 1, a0: 10, m: 0.4, g: 9.8 }, 6000);
    r.pendRun = [run.st.Tm, run2.st.Tm, run.d.T, Math.abs(run.d.Wt + run.d.Wd - run.d.W) / run.d.W];
    const n1 = MPS2.run('hoa.ts.can-bang-no2', { T: 298, C: 0.05, Vf: 1 }), n2 = MPS2.run('hoa.ts.can-bang-no2', { T: 373, C: 0.05, Vf: 1 }), n3 = MPS2.run('hoa.ts.can-bang-no2', { T: 273, C: 0.05, Vf: 1 });
    r.no = [n1.d.a, n1.d.b, n1.d.Q, n1.d.Kc, n2.d.pa, n3.d.pa, n1.d.a + 2 * n1.d.b, K.NO.Kc(298)];
    const E = ['coin-s', 'die-6', 'die-ch', 'die-lt3', 'spin-r', 'card-co', 'card-k']; r.pOf = E.map(K.pOf);
    const x1 = MPS2.run('toan.xs.xac-suat-thuc-nghiem', { ev: 'die-6', batch: 100, nmax: 10000 }, 0, 7), x2 = MPS2.run('toan.xs.xac-suat-thuc-nghiem', { ev: 'die-6', batch: 100, nmax: 10000 }, 0, 7), x3 = MPS2.run('toan.xs.xac-suat-thuc-nghiem', { ev: 'coin-s', batch: 100, nmax: 10000 }, 0, 3);
    r.xs = [x1.d.n, x1.d.k, x2.d.k, x1.d.f, x3.d.f]; r.inv = [MPS2.run('toan.xs.xac-suat-thuc-nghiem', { nmax: 100 }, -1).d.valid];
    return r; });
  const pr = G.proj;
  check('Ném xiên – 7 ca vàng: (10 m/s, 45°) R = 10,20 m H = 2,55 m T = 1,44 s; (20, 30°) R = 35,35 m; (20, 90°) R ≈ 0, H = 20,41 m; (10, 0°, h = 10 m) T = 1,429 s R = 14,29 m; Mặt Trăng R = 121,8 m; 30° và 60° cùng tầm xa',
    near(pr[0].R, 10.204, 0.005) && near(pr[0].H, 2.551, 0.002) && near(pr[0].T, 1.443, 0.002) && near(pr[1].R, 35.35, 0.01) && near(pr[1].H, 5.102, 0.002) && near(pr[2].R, 0, 1e-6) && near(pr[2].H, 20.408, 0.002) && near(pr[3].T, 1.4286, 0.0005) && near(pr[3].R, 14.286, 0.005) && near(pr[4].R, 121.79, 0.05) && near(pr[5].R, pr[6].R, 1e-9) && pr[6].H > pr[5].H, JSON.stringify(pr));
  check('Con lắc đơn – 6 ca vàng: T₀(1 m) = 2,007 s, T₀(0,25 m) = 1,004 s, T₀(2 m) = 2,838 s, Mặt Trăng 4,937 s, biên độ 60° T = 2,154 s, biên độ 2° gần T₀',
    near(G.pend[0], 2.0071, 5e-4) && near(G.pend[1], 1.0036, 5e-4) && near(G.pend[2], 2.8384, 5e-4) && near(G.pend[3], 4.9365, 5e-4) && near(G.pend[4], 2.154, 3e-3) && near(G.pend[5], G.pend[0], 2e-3), JSON.stringify(G.pend));
  check('Con lắc đơn – chạy RK4: chu kì đếm trên mô hình khớp công thức (lệch < 0,5 %), không phụ thuộc khối lượng, cơ năng bảo toàn (< 0,1 %)',
    G.pendRun[0] && Math.abs(G.pendRun[0] - G.pendRun[2]) / G.pendRun[2] < 0.005 && near(G.pendRun[0], G.pendRun[1], 1e-6) && G.pendRun[3] < 1e-3, JSON.stringify(G.pendRun));
  check('NO₂/N₂O₄ – 5 ca vàng: 298 K, 0,05 mol/L → [NO₂] = 0,0109, [N₂O₄] = 0,0195, Q = Kc = 164; bảo toàn nguyên tố N; 373 K nhiều NO₂ hơn 273 K',
    near(G.no[0], 0.010916, 2e-4) && near(G.no[1], 0.019542, 1e-4) && near(G.no[2], 164, 3) && near(G.no[3], 164, 1e-6) && near(G.no[6], 0.05, 1e-6) && G.no[4] > 60 && G.no[5] < 25 && G.no[4] > G.no[5], JSON.stringify(G.no));
  check('Xác suất thực nghiệm – 7 xác suất lí thuyết (1/2, 1/6, 1/2, 1/3, 1/4, 1/4, 4/52), 10 000 lần tần suất lệch < 0,015, cùng hạt giống ra cùng kết quả, chưa thử thì không có kết quả',
    [0.5, 1 / 6, 0.5, 1 / 3, 0.25, 0.25, 4 / 52].every((v, i) => near(G.pOf[i], v, 1e-12)) && G.xs[0] === 10000 && G.xs[1] === G.xs[2] && near(G.xs[3], 1 / 6, 0.015) && near(G.xs[4], 0.5, 0.015) && G.inv[0] === false, JSON.stringify(G.xs));

  // ---- Giao diện 9 vùng ----
  for (const id of IDS) {
    const ok = await go(p, id); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ z: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => !!document.querySelector('#mpZ' + i)), conv: !!document.querySelector('#v-mo-phong .mp2-head .mpb.conv'), q: document.querySelector('#mpZ1 .mp2-q')?.textContent, scr: document.querySelector('.mp2').dataset.screen, z6: getComputedStyle(document.querySelector('#mpZ6')).display, note: /không có sai số đo/.test(document.querySelector('#mpZ5').textContent), z9: document.querySelector('#mpZ9 h3').textContent, act: document.querySelector('#mp2Lib [aria-current="true"]')?.dataset.id, cur: MPS2.cur }));
    check(`${id}: đủ 9 vùng, không nhãn “Đang chuyển đổi”, mở ở màn Quan sát (ẩn thẻ mô hình), có câu hỏi hiện tượng, ghi chú “không có sai số đo”, vùng 9`, ok && r.z.every(Boolean) && !r.conv && r.scr === 'obs' && r.z6 === 'none' && r.q && r.q.endsWith('?') && r.note && /bỏ qua|Giả thiết/.test(r.z9) && r.act === r.cur, JSON.stringify(r));
  }
  // Ném xiên: chạy, ghi, quét, sao chép, CER, Giải thích, Vận dụng
  await go(p, IDS[0]);
  let r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const clk = (t) => [...document.querySelectorAll('#mpZ3 button')].find((x) => x.textContent.trim() === t)?.click();
    const out = {}; out.t0 = document.querySelector('#mpClock').textContent; clk('Chạy'); await w(700); out.t1 = document.querySelector('#mpClock').textContent;
    document.querySelector('#mpRec').click(); await w(50); out.cerLocked = !document.querySelector('#mpZ8 textarea');
    document.querySelector('#mpSweep').click(); await w(300); out.rows = document.querySelectorAll('#mpZ5 table tbody tr').length; out.cerObs = document.querySelector('#mpZ8').hidden;
    out.stamp = document.querySelector('.mp2-stamp')?.textContent; document.querySelector('#mpZ3 .seg button:last-child')?.click(); await w(50); out.stamp2 = document.querySelector('.mp2-stamp')?.textContent;
    document.querySelector('#mp2Scr [data-k=exp]').click(); await w(100); out.cer = document.querySelectorAll('#mpZ8 textarea').length; out.exp = { z6: getComputedStyle(document.querySelector('#mpZ6')).display, second: document.querySelector('.mp2').dataset.second, card: document.querySelector('#mpZ6').textContent };
    document.querySelector('#mp2Scr [data-k=app]').click(); await w(100); out.app = { q: document.querySelector('#mpZ1').textContent, tbl: document.querySelectorAll('#mpZ5 table tbody tr').length, opts: document.querySelectorAll('#mpZ7 input[name=mpApp]').length };
    const a = document.querySelector('#mpZ7 input[name=mpApp][value=a]'); a.click(); a.dispatchEvent(new Event('change')); await w(50); out.appOk = /Dự đoán đúng/.test(document.querySelector('#mpZ7').textContent) || /msg good/.test(document.querySelector('#mpZ7').innerHTML);
    return out; });
  check('Ném xiên: Chạy làm thời gian tăng; ghi trạng thái; quét góc 15° – 75° thêm ≥ 5 dòng; khung Nhận định – Bằng chứng – Lập luận ẩn ở màn Quan sát, mở ở màn Giải thích khi đủ 3 bản ghi', r.t0 !== r.t1 && r.cerLocked && r.rows >= 6 && r.cerObs && r.cer === 3, JSON.stringify(r));
  check('Tem tốc độ: ×1 “Thời gian như thực tế”, ×2 “Nhanh 2 lần”', /như thực tế/.test(r.stamp) && /Nhanh 2 lần/.test(r.stamp2), JSON.stringify([r.stamp, r.stamp2]));
  check('Màn Giải thích mở thẻ mô hình và biểu diễn thứ hai; màn Vận dụng có tình huống, bảng số liệu, câu hỏi chọn và nhận xét', r.exp.z6 !== 'none' && r.exp.second === '1' && /R =|v₀/.test(r.exp.card) && /Vận dụng/.test(r.app.q) && r.app.tbl >= 5 && r.app.opts === 3 && r.appOk, JSON.stringify(r));
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); document.querySelector('#mp2Scr [data-k=obs]').click(); await w(50);
    let txt = null; try { document.querySelector('#mpZ5 .mp2-copy, #mpZ5 [data-copy], #mpCopy').click(); await w(200); txt = await navigator.clipboard.readText(); } catch (e) { txt = 'ERR ' + e.message; } return txt; });
  check('Sao chép bảng: chữ có cột cách nhau bằng tab, dòng tiêu đề và số liệu', typeof r === 'string' && r.split('\n').length >= 6 && r.split('\n')[0].includes('\t'), String(r).slice(0, 120));
  // Dự đoán trước khóa bảng điều khiển
  await go(p, IDS[1]);
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); document.querySelector('#mp2Mode [data-k=pred]').click(); await w(80);
    const o = { lock: [...document.querySelectorAll('#mpZ4 input[type=range], #mpZ4 select')].every((x) => x.disabled), radios: document.querySelectorAll('#mpZ4 input[name=mpPred]').length };
    const s = document.querySelector('#mpZ4 input[name=mpPred][value=up]'); s.click(); s.dispatchEvent(new Event('change')); await w(80);
    o.unlock = [...document.querySelectorAll('#mpZ4 input[type=range]')].some((x) => !x.disabled); o.wait = /ghi ít nhất/i.test(document.querySelector('#mpZ7').textContent);
    const m = document.querySelector('#mpZ4 input[data-k=m]'); for (const v of [0.1, 0.25, 0.4]) { m.value = v; m.dispatchEvent(new Event('input')); m.dispatchEvent(new Event('change')); await w(30); document.querySelector('#mpRec').click(); await w(30); }
    o.btn = !!document.querySelector('#mpReveal'); document.querySelector('#mpReveal')?.click(); await w(50); o.verdict = document.querySelector('#mpZ7').textContent; o.mis = /Quan niệm sai/.test(o.verdict); return o; });
  check('Dự đoán trước: bảng điều khiển khóa tới khi chọn dự đoán; đủ bản ghi thì báo “Dự đoán chưa đúng” kèm quan niệm sai thường gặp', r.lock && r.radios === 3 && r.unlock && r.wait && r.btn && /Dự đoán chưa đúng/.test(r.verdict) && r.mis, JSON.stringify(r));
  // Cấp biểu diễn tắt bật riêng
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const c = (k) => document.querySelector(`#mp2Reps [data-k=${k}]`); c('second').click(); await w(50); const a = document.querySelector('.mp2').dataset.second; c('macro').click(); await w(50); const m = getComputedStyle(document.querySelector('.mp2-macro')).display; c('macro').click(); return { a, m }; });
  check('Cấp biểu diễn bật / tắt riêng (vĩ mô, biểu diễn thứ hai)', r.a === '1' && r.m === 'none', JSON.stringify(r));
  // Lưu cấu hình, mở lại
  await go(p, IDS[0]);
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const a = document.querySelector('#mpZ4 input[data-k=a]'); a.value = 30; a.dispatchEvent(new Event('input')); a.dispatchEvent(new Event('change')); await w(50);
    document.querySelector('#mp2Save').click(); await w(80); const L = store.get('mophong.saved', []);
    MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'hoa.ts.can-bang-no2')); await w(150); document.querySelector('#mpSubj [data-k=ly]').click(); await w(150);
    const btn = document.querySelector('#v-mo-phong [data-lk=saved][data-v2="1"]');
    btn && btn.click(); await w(200); return { n: L.length, v2: L[0]?.v2, cfg: L[0]?.cfg, found: !!btn, title: document.querySelector('#mp2Title')?.textContent, a: document.querySelector('#mpZ4 input[data-k=a]')?.value }; });
  check('Lưu cấu hình vào “mophong.saved” (bản v2 kèm tham số); bấm bài đã lưu thì mở lại đúng bài, đúng góc 30°', r.n === 1 && r.v2 === 1 && r.cfg && r.cfg.p && +r.cfg.p.a === 30 && r.found && /ném xiên/.test(r.title) && +r.a === 30, JSON.stringify(r));
  // Chụp vào NoteMath, mở lại ở Mô phỏng
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); let got = null; const orig = NOTEMATH.insertImage; NOTEMATH.insertImage = (u, o) => { got = { u: u.slice(0, 22), o }; return orig ? true : true; };
    document.querySelector('#mp2NM').click(); await w(400); NOTEMATH.insertImage = orig; if (!got) return null;
    const src = got.o.source; MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'toan.xs.xac-suat-thuc-nghiem')); await w(150);
    const f = MOPHONG.find(src); MOPHONG.reopen(src); await w(500); return { png: got.u, src, f: f && f.id, title: document.querySelector('#mp2Title')?.textContent, a: document.querySelector('#mpZ4 input[data-k=a]')?.value, cap: got.o.caption }; });
  check('Chụp vào NoteMath: ảnh PNG, nguồn {app: mophong, id, cfg}, chú thích có số liệu; “Mở lại ở Mô phỏng” mở đúng bài, đúng góc', r && r.png.startsWith('data:image/png') && r.src.app === 'mophong' && r.src.id === 'ly.co.nem-xien' && r.f === 'ly.co.nem-xien' && /ném xiên/.test(r.title) && +r.a === 30 && r.cap && r.cap.length > 10, JSON.stringify(r).slice(0, 300));
  // Toán: thời gian theo lượt, bảng tần số, nút Thêm một lượt
  await go(p, IDS[3]);
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const add = [...document.querySelectorAll('#mpZ3 button')].find((x) => /Thêm một lượt/.test(x.textContent)); add.click(); add.click(); await w(250);
    return { n: MPS2.state.st.n, z9: document.querySelector('#mpZ9 h3').textContent, clock: document.querySelector('#mpClock').textContent }; });
  check('Xác suất thực nghiệm: thời gian theo lượt (2 lượt × 10 lần = 20), vùng 9 là “Giả thiết của bài”', r.n === 20 && /Giả thiết của bài/.test(r.z9) && /20/.test(r.clock), JSON.stringify(r));
  // NO₂: đổi thể tích giữ trạng thái
  await go(p, IDS[2]);
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const st0 = Object.assign({}, MPS2.state.st); const v = document.querySelector('#mpZ4 input[data-k=Vf]'); v.value = 0.5; v.dispatchEvent(new Event('input')); v.dispatchEvent(new Event('change')); await w(50); const st = MPS2.state.st; return { r: st.a / st0.a, t: st.t === st0.t || st.t >= st0.t }; });
  check('NO₂/N₂O₄: nén thể tích còn một nửa thì nồng độ tức thời gấp đôi (không đặt lại thời gian)', near(r.r, 2, 1e-6) && r.t, JSON.stringify(r));
  // Không ToánPad / Giả lập / db; toàn màn hình
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const h = document.querySelector('#v-mo-phong .mp2').innerHTML; document.querySelector('#mp2Full').click(); await w(80); const f = document.querySelector('.mp2').classList.contains('mp2-full') && getComputedStyle(document.querySelector('.mp2')).position === 'fixed';
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await w(80); return { tp: /ToánPad|MathPad|toToanPad|Giả lập máy tính|CASIO|bitex/i.test(h), f, off: !document.querySelector('.mp2').classList.contains('mp2-full'), db: typeof window.claude === 'undefined' }; });
  check('Không có nút ToánPad / Giả lập máy tính; Toàn màn hình phủ kín, Esc thoát', !r.tp && r.f && r.off, JSON.stringify(r));
  await p.close();

  // ---- English, tối, 400 px ----
  p = await open({ width: 400, height: 860 }, 'mo-phong', { 'phs.lang': '"en"', 'phs.theme': '"dark"' });
  const E = {};
  for (const id of IDS) { await go(p, id); await p.waitForTimeout(500);
    E[id] = await p.evaluate(() => ({ hs: document.documentElement.scrollWidth > innerWidth + 1, q: document.querySelector('#mpZ1 .mp2-q').textContent, vn: /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(document.querySelector('#v-mo-phong .mp2-main').innerText.replace(/[A-Za-z0-9\s.,:;()\-–—+=×·/%°′″'"“”‘’?!|<>≈≤≥√π₀₁₂₃₄ₓαθλΔ∑∫[\]{}^_*&#@$€₫…→←↔⇌·−]/g, '').slice(0, 2000)),
      bad: [...document.querySelectorAll('#v-mo-phong .mp2-main button, #v-mo-phong .mp2-main h3, #v-mo-phong .mp2-main label > span')].map((x) => x.textContent.trim()).filter((t) => /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t)).slice(0, 8),
      ord: [...document.querySelectorAll('.mp2-grid > .z')].filter((x) => !x.hidden && getComputedStyle(x).display !== 'none').sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map((x) => x.id.slice(3)).join(''), bg: getComputedStyle(document.body).backgroundColor })); }
  check('400 px: không cuộn ngang ở cả 4 bài; thứ tự vùng 1-2-3-4-7-5-6-8-9 (màn Quan sát ẩn 6, 8)', IDS.every((i) => !E[i].hs) && IDS.every((i) => /^123475(6)?(8)?9$/.test(E[i].ord)), JSON.stringify(IDS.map((i) => [E[i].hs, E[i].ord])));
  check('English: câu hỏi, nút, tiêu đề vùng, nhãn tham số đã dịch', IDS.every((i) => !/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệ]/i.test(E[i].q) && E[i].bad.length === 0), JSON.stringify(IDS.map((i) => [E[i].q, E[i].bad])));
  check('Giao diện tối: nền tối', /rgb\((\d{1,2}), (\d{1,2}), (\d{1,2})\)/.test(E[IDS[0]].bg), E[IDS[0]].bg);
  await p.close();

  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 5).join(' | '));
  await b.close(); const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} mục đạt`); process.exit(n === results.length ? 0 : 1);
})();
