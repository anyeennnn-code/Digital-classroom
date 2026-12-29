// Giai đoạn 6, đợt 1b: viết lại 62 mục còn lại của phân hệ Mô phỏng (Toán, Vật lí, Hóa học, Sinh học) trên khung MPS2.
// Ca vàng tính tay (≥ 5 mỗi mục), mở cả 66 mục (đủ vùng, không lỗi JS, không còn nhãn “Đang chuyển đổi”, không nhãn MP),
// mục tĩnh không có thanh thời gian, số liệu tự nhập, tiếng Anh, tối, 400 px. Chạy trong plat: node tests/t_gd6b.js
const { chromium } = require('playwright'); const path = require('path');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const URL = 'file://' + path.resolve('dist/index.html');
const near = (a, b, t) => a != null && Math.abs(a - b) <= t;
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, init) => { const p = await b.newPage({ viewport: vp }); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { localStorage.clear(); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1, notemath: true, 'mo-phong': true })); }, init || {});
    await p.goto(URL + '#mo-phong'); await p.waitForTimeout(1500); return p; };
  let p = await open({ width: 1366, height: 900 });
  const G = await p.evaluate(() => { const r = (id, q, u, s) => MPS2.run(id, q, u == null ? -1 : u, s || 1).d; const T = MPS2.KT, L = MPS2.KL, H = MPS2.KH, S = MPS2.KS, o = {};
    // ---- Toán ----
    o.xx = [2, 7, 10, 12, 6].map(T.ways);
    o.bi = [T.biP({ r: 3, b: 2 }, 'rr'), T.biP({ r: 3, b: 2 }, 'same'), T.biP({ r: 3, b: 2 }, 'one'), T.biP({ r: 3, b: 2 }, 'r2|r1'), T.biP({ r: 5, b: 5 }, 'rr')];
    o.cd = ['s6', 'sev', 'nlt3', 'sor6'].map(T.cdP); o.card = ['co', 'k', 'red', 'face', 'kco', 'ace'].map(T.cardP);
    o.vq = [r('toan.xs.vong-quay', { a1: 180, a2: 60, a3: 60, e: 0, nmax: 100 }, 0).p, r('toan.xs.vong-quay', { a1: 180, a2: 60, a3: 60, e: 3, nmax: 100 }, 0).p, r('toan.xs.vong-quay', { a1: 90, a2: 90, a3: 90, e: 1, nmax: 100 }, 0).p, r('toan.xs.vong-quay', { a1: 180, a2: 90, a3: 90, nmax: 100 }, 0).valid, r('toan.xs.vong-quay', { a1: 30, a2: 60, a3: 90, e: 3, nmax: 100 }, 0).p];
    const h1 = r('toan.tk.bieu-do-hop', { x: 'A', y: 'B', d: 0 }), h2 = r('toan.tk.bieu-do-hop', { x: 'A', y: 'B', d: 1 }); o.hop = [h1.me1, h1.qa.q1, h1.qa.q3, h1.iqr1, h1.iqr2, h1.m1, h2.me2, h2.iqr2];
    const gn = r('toan.tk.ghep-nhom', { g: 'chieu_cao', add: 0 }); o.gn = [gn.n, gn.mean, gn.me, gn.mo, r('toan.tk.ghep-nhom', { add: 10 }).mean];
    const td = r('toan.tk.bieu-do-doan-thang', { c: 'hn' }); o.td = [td.tmax, td.mmax, td.tmin, td.range, td.mup];
    const nl = r('toan.tk.ngoai-le', {}); o.nl = [nl.q1, nl.q3, nl.iqr, nl.hi, nl.no, nl.out[0], r('toan.tk.ngoai-le', { s: '1; 2; a' }).valid, r('toan.tk.ngoai-le', { s: '1,5; 2,5; 3; 3,5; 4; 4,5; 100' }).no];
    const qt = r('toan.tk.quat-tron', {}); o.qt = [qt.n, qt.pa, qt.ga, qt.pb, qt.pe, r('toan.tk.quat-tron', { a: 0, b: 0, c: 0, e: 0 }).valid];
    o.lt = [T.solidM({ t: 'chop4', a: 6, b: 4, h: 4 }), T.solidM({ t: 'hhcn', a: 6, b: 4, h: 4 }), T.solidM({ t: 'lt3', a: 6, b: 4, h: 4 }), T.solidM({ t: 'chop3', a: 6, b: 4, h: 4 })];
    o.rnd = [T.rndM({ t: 'non', r: 3, h: 4 }), T.rndM({ t: 'tru', r: 3, h: 6 }), T.rndM({ t: 'cau', r: 3, h: 0 })];
    o.gk = [r('toan.hh.giac-ke-cay', { d: 10, a: 45, h0: 1.5 }).H, r('toan.hh.giac-ke-cay', { d: 20, a: 30, h0: 1.5 }).H, r('toan.hh.giac-ke-cay', { d: 10, a: 45, h0: 1.5 }).Hc];
    o.tn = [r('toan.hh.giac-ke-toa-nha', { a: 40, al: 30, be: 45, h0: 1.5 }), r('toan.hh.giac-ke-toa-nha', { a: 40, al: 45, be: 30 }).valid];
    o.tri = [T.triM({ b: 6, c: 8, A: 60 }), T.triM({ b: 3, c: 4, A: 90 })];
    o.vec = [T.vecM({ u: 4, au: 20, v: 3, av: 80 }), T.vecM({ u: 3, au: 0, v: 4, av: 90 }), T.vecM({ u: 2, au: 10, v: 2, av: 350 })];
    o.con = [T.conM({ t: 'elip', a: 5, b: 3 }), T.conM({ t: 'hyp', a: 3, b: 4 }), T.conM({ t: 'par', p: 2 }), r('toan.hh.conic', { t: 'elip', a: 5, b: 3 }, 2000).k, r('toan.hh.conic', { t: 'hyp', a: 3, b: 4 }, 2000).k, r('toan.hh.conic', { t: 'par', p: 2 }, 2000).k, r('toan.hh.conic', { t: 'elip', a: 3, b: 3 }).valid];
    o.pq = [r('toan.hh.phep-quay-vi-tu', { t: 'q', phi: 90 }), r('toan.hh.phep-quay-vi-tu', { t: 'vt', k: 2 }), r('toan.hh.phep-quay-vi-tu', { t: 'vt', k: -1.5 }), r('toan.hh.phep-quay-vi-tu', { t: 'qv', phi: 180, k: 2 }), r('toan.hh.phep-quay-vi-tu', { t: 'vt', k: 0 }).valid].map((x) => x.valid === undefined ? x : x);
    o.b2 = [r('toan.ds.ham-bac-hai', { a: 1, b: -2, c: -3 }), r('toan.ds.ham-bac-hai', { a: 1, b: 2, c: 1 }).D, r('toan.ds.ham-bac-hai', { a: 0 }).valid, r('toan.ds.ham-bac-hai', { a: -1, b: 0, c: -1 }).x1];
    o.ml = [r('toan.ds.mu-logarit', { a: 2, x0: 3 }).y0, r('toan.ds.mu-logarit', { a: 2, x0: 3 }).l0, r('toan.ds.mu-logarit', { a: 1 }).valid, r('toan.ds.mu-logarit', { a: 0.5, x0: 2 }).y0, r('toan.ds.mu-logarit', { a: 3, x0: 0 }).y0];
    o.ct = [r('toan.ds.cuc-tri-bac-ba', { a: 1, b: -3, c: 0, d: 2 }), r('toan.ds.cuc-tri-bac-ba', { a: 1, b: 0, c: 3, d: 0 })];
    o.lg = [r('toan.ds.duong-tron-luong-giac', { x: 30 }).s, r('toan.ds.duong-tron-luong-giac', { x: 390 }).s, r('toan.ds.duong-tron-luong-giac', { x: -90 }).s, r('toan.ds.duong-tron-luong-giac', { x: 60 }).co, r('toan.ds.duong-tron-luong-giac', { x: 180 }).rad];
    o.csn = [r('toan.ds.cap-so-nhan', { u1: 4, q: 0.5, n: 6 }), r('toan.ds.cap-so-nhan', { u1: 2, q: 1, n: 5 }), r('toan.ds.cap-so-nhan', { u1: 1, q: 1.5, n: 3 })];
    o.tt = [r('toan.ds.cat-tuyen-tiep-tuyen', { f: 'sq', x0: 1, h: 1 }), r('toan.ds.cat-tuyen-tiep-tuyen', { f: 'sq', x0: 1, h: 0.01 }).ks, r('toan.ds.cat-tuyen-tiep-tuyen', { f: 'sn', x0: 0, h: 0.5 }).kt, r('toan.ds.cat-tuyen-tiep-tuyen', { h: 0 }).valid, r('toan.ds.cat-tuyen-tiep-tuyen', { f: 'ex', x0: 0, h: 1 }).ks];
    o.rm = [r('toan.ds.tong-riemann', { f: 'sq', a: 0, b: 2, n: 6, r: 'l' }), r('toan.ds.tong-riemann', { f: 'sq', a: 0, b: 2, n: 6, r: 'r' }).S, r('toan.ds.tong-riemann', { f: 'sq', a: 0, b: 2, n: 6, r: 'm' }).S, r('toan.ds.tong-riemann', { f: 'sq', a: 0, b: 2, n: 100, r: 'm' }).err, r('toan.ds.tong-riemann', { a: 2, b: 1 }).valid];
    o.lai = [T.laiM({ P: 100, r: 6, n: 10, m: 'nam' }), T.laiM({ P: 100, r: 6, n: 10, m: 'thang' }).comp, T.laiM({ P: 200, r: 6, n: 12, m: 'nam' }).comp];
    o.gop = [T.gopM({ P: 1000, r: 9, n: 15 }), T.gopM({ P: 120, r: 12, n: 1 })];
    o.qh = [r('toan.tc.quy-hoach-tuyen-tinh', { a: 3, b: 4 }), r('toan.tc.quy-hoach-tuyen-tinh', { a: 10, b: 1 }), r('toan.tc.quy-hoach-tuyen-tinh', { a: 1, b: 10 }), r('toan.tc.quy-hoach-tuyen-tinh' + (MP_CAT.groups.khtn ? '-l10' : ''), { x: 6, y: 6 }).ok] /* tách theo lớp: thử điểm (x; y) chỉ còn ở bài Toán 10 */;
    o.kp = [r('toan.tc.khau-phan', { ca: 20, cb: 15 }), r('toan.tc.khau-phan', { ca: 40, cb: 15 }), r('toan.tc.khau-phan', { ca: 5, cb: 15 })];
    o.hop2 = [r('toan.tc.hop-khong-nap', { a: 30, x: 5 }), r('toan.tc.hop-khong-nap', { a: 30, x: 3 }).V, r('toan.tc.hop-khong-nap', { a: 60, x: 3 }).Vo, r('toan.tc.hop-khong-nap', { a: 12, x: 6.5 }).valid];
    o.kb = ['kb', 'env', 'sq', 'kb8', 'star'].map((g) => { const d = r('toan.tc.konigsberg', { g }); return [d.odd, d.euler]; }); o.kbdeg = r('toan.tc.konigsberg', { g: 'kb' }).deg;
    const dj = r('toan.tc.dijkstra', { s: 0, t: 5 }, 10); o.dj = [dj.dt, dj.best, dj.path.join(''), r('toan.tc.dijkstra', { s: 0, t: 4 }, 10).dt, r('toan.tc.dijkstra', { s: 5, t: 0 }, 10).dt, r('toan.tc.dijkstra', { s: 0, t: 5 }, 1).dt];
    const pi1 = r('toan.xs.uoc-luong-pi', { nmax: 10000 }, 0, 7), pi2 = r('toan.xs.uoc-luong-pi', { nmax: 10000 }, 0, 7); o.pi = [pi1.est, pi2.est, pi1.p, pi1.n];
    // ---- Vật lí ----
    o.sd = [L.sd({ L: 1.2, v: 12, f: 15 }), L.sd({ L: 1.2, v: 12, f: 14 }), L.sd({ L: 1, v: 10, f: 20 }), r('ly.song.song-dung', { L: 1.2, v: 12, f: 15 }, -1).nb];
    o.yg = [r('ly.song.giao-thoa-young', { lam: 600, a: 1, D: 2 }).i, r('ly.song.giao-thoa-young', { lam: 400, a: 1, D: 2 }).i, r('ly.song.giao-thoa-young', { lam: 600, a: 0.5, D: 2 }).i, r('ly.song.giao-thoa-young', { lam: 600, a: 1, D: 2 }).x3, r('ly.song.giao-thoa-young', { lam: 500, a: 2, D: 1 }).i];
    o.sn = [r('ly.song.giao-thoa-song-nuoc', { d: 8, v: 30, f: 10 }, -1), r('ly.song.giao-thoa-song-nuoc', { d: 10, v: 40, f: 20 }, -1)];
    o.ds = [r('ly.truong.duong-suc-dien', { q1: 2, q2: 2, d: 0.2, xm: 0 }).Em, r('ly.truong.duong-suc-dien', { q1: 2, q2: -2, d: 0.2, xm: 0 }).Em, r('ly.truong.duong-suc-dien', { q1: 2, q2: 0, d: 0.2, xm: 0.05 }).Em, r('ly.truong.duong-suc-dien', { q1: 2, q2: 2, d: 0.2, xm: 0.1 }).valid, r('ly.truong.duong-suc-dien', { q1: 4, q2: 1, d: 0.3, xm: 0.35 }).Em];
    o.et = [L.tuM({ U: 60, v0: 20, L: 5, d: 2 }), L.tuM({ U: 200, v0: 20, L: 5, d: 2 }), L.tuM({ U: 200, v0: 20, L: 5, d: 1 }), r('ly.truong.electron-trong-tu', { U: 200, v0: 20, L: 5, d: 1 }).y, L.tuM({ U: 0, v0: 20, L: 5, d: 2 }).y];
    o.tt2 = [L.etM({ B: 1, v: 10 }), L.etM({ B: 2, v: 10 }), L.etM({ B: 1, v: 20 })];
    o.tp = [r('ly.truong.tu-pho', { t: 'od', N: 500, l: 25, I: 2 }).B, r('ly.truong.tu-pho', { t: 'od', N: 500, l: 25, I: -2 }).B, r('ly.truong.tu-pho', { t: 'od', N: 1000, l: 50, I: 1 }).B, r('ly.truong.tu-pho', { t: 'nc' }).B, r('ly.truong.tu-pho', { t: 'od', N: 2000, l: 10, I: 3 }).B];
    o.dt = [r('ly.truong.tu-truong-dong-thang', { I: 10, r: 5 }).B, r('ly.truong.tu-truong-dong-thang', { I: 10, r: 10 }).B, r('ly.truong.tu-truong-dong-thang', { I: -20, r: 2 }).B, r('ly.truong.tu-truong-dong-thang', { I: 0, r: 2 }).B, r('ly.truong.tu-truong-dong-thang', { I: 1, r: 20 }).B];
    o.br = [L.brD({ T: 300, r: 0.5 }) * 1e12, L.brD({ T: 360, r: 1 }) * 1e12, L.brD({ T: 300, r: 1 }) / L.brD({ T: 300, r: 0.5 })];
    const pr1 = MPS2.run('ly.hn.phan-ra', { N0: 2500, Th: 4, tmax: 20 }, 0, 3), pr2 = MPS2.run('ly.hn.phan-ra', { N0: 2500, Th: 4, tmax: 20 }, 0, 3), pr3 = MPS2.run('ly.hn.phan-ra', { N0: 2500, Th: 4, tmax: 20 }, 0, 4);
    o.pr = [pr1.d.Nt, pr1.d.N, pr2.d.N, pr3.d.N, pr1.st.hist.find((q) => q[0] === 8)[1], pr1.d.t];
    // ---- Hóa học ----
    o.ec = [11, 17, 20, 10, 6, 2].map((z) => { const e = H.econf(z); return [e.txt, e.per, e.grp, e.val]; });
    o.vs = ['CH4', 'NH3', 'H2O', 'CO2', 'BF3', 'SO2'].map((m) => r('hoa.nt.vsepr', { m }, -1).ang);
    o.rho = ['NaCl', 'KCl', 'MgO'].map(H.rho); o.cry = [r('hoa.nt.tinh-the-nacl', {}, -1).n, r('hoa.nt.tinh-the-nacl', {}, -1).cn];
    o.bth = [r('hoa.nt.bang-tuan-hoan', { pr: 'r', Z: 11 }).v, r('hoa.nt.bang-tuan-hoan', { pr: 'en', Z: 9 }).v, r('hoa.nt.bang-tuan-hoan', { pr: 'ie', Z: 2 }).v, r('hoa.nt.bang-tuan-hoan', { pr: 'en', Z: 10 }).v, r('hoa.nt.bang-tuan-hoan', { pr: 'ie', Z: 19 }).v, r('hoa.nt.bang-tuan-hoan', { pr: 'r', Z: 19 }).per];
    const tp = { Ca: 0.1, Va: 20, Cb: 0.1 }; o.ph = [H.phOf(tp, 0), H.phOf(tp, 10), H.phOf(tp, 20), H.phOf(tp, 25), r('hoa.td.chuan-do-ph', { ch: 'ba', Cb: 0.2 }, -1).Veq, H.phOf(tp, 19.98), H.phOf(tp, 20.02)];
    o.bal = Object.keys(H.EQS).map((k) => { const e = H.EQS[k], at = H.balance(e, e.ans); return Object.keys(at).every((x) => at[x][0] === at[x][1]); });
    o.bal2 = [r('hoa.cc.can-bang-phuong-trinh', { e: 'ch4', c1: 1, c2: 1, c3: 1, c4: 1 }).bal, r('hoa.cc.can-bang-phuong-trinh', { e: 'ch4', c1: 1, c2: 2, c3: 1, c4: 2 }).bal, r('hoa.cc.can-bang-phuong-trinh', { e: 'ch4', c1: 2, c2: 4, c3: 2, c4: 4 }).min, r('hoa.cc.can-bang-phuong-trinh', { e: 'h2o', c1: 2, c2: 1, c3: 2 }).bal, r('hoa.cc.can-bang-phuong-trinh', { e: 'h2o', c1: 2, c2: 1, c3: 2 }).ok];
    // ---- Sinh học ----
    const bp = { g: 30, lag: 1, N0: 1000, lk: 9, td: 20 }; o.bac = [S.bac(bp, 0.5), S.bac(bp, 3), r('sinh.vs.sinh-truong-vi-khuan', {}, -1).ph, S.bac(bp, 19) > 0.95e9, S.bac(bp, 25) < S.bac(bp, 20)];
    o.nst = ['nam', 'nu', 'down', 'turner', 'kline', 'patau', 'edw'].map((k) => r('sinh.dt.bo-nst', { k }).n);
    const mo = MPS2.run('sinh.dt.morgan', { f: 17, nmax: 5000, batch: 100 }, 0, 9).d; o.mor = [S.morP(0.17).AB, S.morP(0.17).Ab, mo.pr, MPS2.run('sinh.dt.morgan', { f: 0, nmax: 1000 }, 0, 9).d.pr, S.morP(0.5).AB];
    o.xl = [['Aa', 'A'], ['aa', 'A'], ['AA', 'a'], ['Aa', 'a']].map((q) => { const d = r('sinh.dt.lien-ket-gioi-tinh', { m: q[0], d: q[1] }); return [d.ps, d.pd, d.pc]; });
    o.ped = ['lan', 'troi', 'xlan'].map((k) => r('sinh.dt.pha-he', { k }).pr);
    o.hw = [S.hwRun({ mode: 'hw', p: 0.6 }, 0), S.hwRun({ mode: 'tu', d0: 0, h0: 1 }, 3), r('sinh.dt.hardy-weinberg', { mode: 'tu', d0: 0.2, h0: 0.6 }, 10).pA, r('sinh.dt.hardy-weinberg', { mode: 'tu', d0: 0.6, h0: 0.6 }, 0).valid, S.hwRun({ mode: 'hw', p: 0.6 }, 5)];
    o.men = ['mono', 'test', 'di', 'dtest'].map((k) => { const m = S.mendel(k); return m.ks.map((x) => m.cnt[x]).join(':') + '/' + m.n; }); o.men2 = MPS2.run('sinh.dt.lai-mendel', { k: 'mono', nmax: 5000, batch: 100 }, 0, 5).d.r1;
    o.tank = [S.tankBal({ fish: 6, pl: 4, L: 10 }), S.tankBal({ fish: 2, pl: 8, L: 14 }), S.tankBal({ fish: 0, pl: 0, L: 0 })];
    o.thap = [r('sinh.st.thap-sinh-thai', { E1: 1e6, e: 10, n: 4 }), r('sinh.st.thap-sinh-thai', { E1: 1e6, e: 5, n: 3 }).Etop];
    o.moth = [S.moth({ q0: 2, s: 30, env: 'onh' }, 10), S.moth({ q0: 2, s: 30, env: 'onh' }, 0), S.moth({ q0: 90, s: 30, env: 'sach' }, 10), S.moth({ q0: 50, s: 30, env: 'onh' }, 1)];
    o.pop = [S.popN({ m: 'log', N0: 20, r: 0.5, K: 1000 }, 10), S.popN({ m: 'exp', N0: 20, r: 0.5 }, 4), r('sinh.st.tang-truong-quan-the', { m: 'log', N0: 500, r: 0.5, K: 1000 }, -1).dN, S.popN({ m: 'log', N0: 20, r: 0.5, K: 1000 }, 200)];
    o.than = [S.than({ G: 100, adh: 'bt' }), S.than({ G: 300, adh: 'bt' }), S.than({ G: 180, adh: 'bt' }).exc, S.than({ G: 100, adh: 'cao' }).urine, S.than({ G: 100, adh: 'thap' }).urine];
    const im = r('sinh.md.dap-ung-mien-dich', { b: 30, inf: 1 }, 200000), im0 = r('sinh.md.dap-ung-mien-dich', { b: 0, inf: 0 }, 200000); o.im = [im.Amax1, im.Amax2, im.Amax2 / im.Amax1, im0.Amax2, S.titer({ b: 30, inf: 0 }, 5)];
    return o; });
  // ---- So với giá trị tính tay ----
  const g = G; const ok = (n, c, d) => check(n, !!c, d === undefined ? '' : JSON.stringify(d).slice(0, 300));
  ok('Hai xúc xắc: số cách tổng 2, 7, 10, 12, 6 là 1, 6, 3, 1, 5', g.xx.join() === '1,6,3,1,5', g.xx);
  ok('Rút bi (3 đỏ, 2 xanh): P(cả hai đỏ) = 3/10, cùng màu 2/5, đúng một đỏ 3/5, P(đỏ | đỏ) = 1/2; 5 đỏ 5 xanh: 2/9', near(g.bi[0], 0.3, 1e-12) && near(g.bi[1], 0.4, 1e-12) && near(g.bi[2], 0.6, 1e-12) && near(g.bi[3], 0.5, 1e-12) && near(g.bi[4], 2 / 9, 1e-12), g.bi);
  ok('Đồng xu và xúc xắc: 1/12, 3/12, 2/12, 7/12', [1, 3, 2, 7].every((v, i) => near(g.cd[i], v / 12, 1e-12)), g.cd);
  ok('Lá bài: cơ 13/52, K 4/52, đỏ 26/52, J Q K 12/52, K hoặc cơ 16/52, A đen 2/52', [13, 4, 26, 12, 16, 2].every((v, i) => near(g.card[i], v / 52, 1e-12)), g.card);
  ok('Vòng quay: đỏ 180° → 1/2, cam 60° → 1/6, lục 90° → 1/4, tổng ≥ 360° không hợp lệ, cam 180° → 1/2', near(g.vq[0], 0.5, 1e-12) && near(g.vq[1], 1 / 6, 1e-12) && near(g.vq[2], 0.25, 1e-12) && g.vq[3] === false && near(g.vq[4], 0.5, 1e-12), g.vq);
  ok('Biểu đồ hộp 10A: Me = 8, Q₁ = 6,5, Q₃ = 8,5, ΔQ = 2; 10B: ΔQ = 4; x̄(10A) = 7,538; cộng 1 điểm: Me 9, ΔQ vẫn 4', g.hop[0] === 8 && g.hop[1] === 6.5 && g.hop[2] === 8.5 && g.hop[3] === 2 && g.hop[4] === 4 && near(g.hop[5], 98 / 13, 1e-9) && g.hop[6] === 9 && g.hop[7] === 4, g.hop);
  ok('Ghép nhóm chiều cao: n = 40, x̄ = 164,375, Me = 164,167, Mo = 163,571; thêm 10 học sinh nhóm cao làm x̄ tăng', g.gn[0] === 40 && near(g.gn[1], 164.375, 1e-9) && near(g.gn[2], 160 + 50 / 12, 1e-9) && near(g.gn[3], 160 + 25 / 7, 1e-9) && g.gn[4] > g.gn[1], g.gn);
  ok('Nhiệt độ Hà Nội: cao nhất 28,9 °C tháng 7, thấp nhất 16,4 °C, biên độ 12,5 °C, tăng nhiều nhất tháng 5', g.td[0] === 28.9 && g.td[1] === 7 && g.td[2] === 16.4 && near(g.td[3], 12.5, 1e-9) && g.td[4] === 5, g.td);
  ok('Ngoại lệ: Q₁ = 13, Q₃ = 15, ΔQ = 2, cận trên 18, một ngoại lệ 35; nhập chữ thì báo lỗi; nhận dấu phẩy thập phân', g.nl[0] === 13 && g.nl[1] === 15 && g.nl[2] === 2 && g.nl[3] === 18 && g.nl[4] === 1 && g.nl[5] === 35 && g.nl[6] === false && g.nl[7] === 1, g.nl);
  ok('Quạt tròn: n = 40, Bóng đá 45 %, góc 162°, Cầu lông 25 %, Cờ vua 10 %, không ai chọn thì không hợp lệ', g.qt[0] === 40 && g.qt[1] === 45 && near(g.qt[2], 162, 1e-9) && g.qt[3] === 25 && g.qt[4] === 10 && g.qt[5] === false, g.qt);
  const lt = g.lt; ok('Lăng trụ, chóp: chóp tứ giác đều (6; 4) V = 48, trung đoạn 5, Sxq = 60, Stp = 96; hộp 6×4×4 V = 96, Stp = 128; lăng trụ tam giác đều V = 62,354; chóp tam giác đều Sxq = 39,23',
    lt[0].V === 48 && lt[0].d === 5 && lt[0].Sxq === 60 && lt[0].Stp === 96 && lt[1].V === 96 && lt[1].Stp === 128 && near(lt[2].V, 9 * Math.sqrt(3) * 4, 1e-9) && near(lt[3].Sxq, 1.5 * 6 * Math.sqrt(19), 1e-9), lt);
  ok('Trụ, nón, cầu: nón (3; 4) l = 5, V = 12π, Sxq = 15π, Stp = 24π; trụ (3; 6) V = 54π; cầu r = 3 V = 36π', g.rnd[0].l === 5 && near(g.rnd[0].V, 12 * Math.PI, 1e-9) && near(g.rnd[0].Sxq, 15 * Math.PI, 1e-9) && near(g.rnd[0].Stp, 24 * Math.PI, 1e-9) && near(g.rnd[1].V, 54 * Math.PI, 1e-9) && near(g.rnd[2].V, 36 * Math.PI, 1e-9), g.rnd);
  ok('Giác kế (cây): d = 10 m, 45° → H = 11,5 m; d = 20 m, 30° → 13,047 m; phần trên tầm mắt 10 m', near(g.gk[0], 11.5, 1e-9) && near(g.gk[1], 20 / Math.sqrt(3) + 1.5, 1e-9) && near(g.gk[2], 10, 1e-9), g.gk);
  ok('Giác kế (tòa nhà): a = 40 m, 30°, 45° → x = 54,641 m, H = 56,141 m; góc B ≤ góc A thì không hợp lệ', near(g.tn[0].x, 40 / (Math.sqrt(3) - 1), 1e-6) && near(g.tn[0].H, 40 / (Math.sqrt(3) - 1) + 1.5, 1e-6) && near(g.tn[0].Hc, g.tn[0].x, 1e-9) && g.tn[1] === false && g.tn[0].valid, g.tn);
  ok('Giải tam giác: b = 6, c = 8, A = 60° → a = √52, S = 12√3, B = 46,10°, C = 73,90°, R = 4,163; (3; 4; 90°) → a = 5', near(g.tri[0].a, Math.sqrt(52), 1e-9) && near(g.tri[0].S, 12 * Math.sqrt(3), 1e-9) && near(g.tri[0].B, 46.1021, 1e-3) && near(g.tri[0].C, 73.8979, 1e-3) && near(g.tri[0].Rc, Math.sqrt(52) / Math.sqrt(3), 1e-9) && near(g.tri[1].a, 5, 1e-9), g.tri);
  ok('Vectơ: |u| = 4, |v| = 3, góc 60° → u·v = 6, |u + v| = √37; vuông góc → u·v = 0, |u + v| = 5; góc 20° qua 0°', near(g.vec[0].dot, 6, 1e-9) && near(g.vec[0].sum, Math.sqrt(37), 1e-9) && near(g.vec[0].ang, 60, 1e-9) && near(g.vec[1].dot, 0, 1e-9) && near(g.vec[1].sum, 5, 1e-9) && near(g.vec[2].ang, 20, 1e-9), g.vec);
  ok('Conic: elip (5; 3) c = 4, e = 0,8, MF₁ + MF₂ = 10; hypebol (3; 4) c = 5, e = 5/3, |MF₁ − MF₂| = 6; parabol p = 2 F(1; 0), MF = d(M, Δ); a = b không hợp lệ', g.con[0].c === 4 && g.con[0].e === 0.8 && g.con[1].c === 5 && near(g.con[1].e, 5 / 3, 1e-12) && g.con[2].c === 1 && near(g.con[3], 10, 1e-9) && near(g.con[4], 6, 1e-9) && near(g.con[5], 0, 1e-9) && g.con[6] === false, g.con);
  const pq = g.pq; ok('Phép quay 90°: A(2; 1) → (−1; 2), giữ độ dài; vị tự k = 2 → (4; 2), diện tích ×4; k = −1,5 → (−3; −1,5), ×2,25; quay 180° rồi k = 2 → (−4; −2); k = 0 không hợp lệ',
    near(pq[0].xa, -1, 1e-9) && near(pq[0].ya, 2, 1e-9) && near(pq[0].lr, 1, 1e-9) && near(pq[1].xa, 4, 1e-9) && near(pq[1].sr, 4, 1e-9) && near(pq[2].xa, -3, 1e-9) && near(pq[2].sr, 2.25, 1e-9) && near(pq[3].xa, -4, 1e-9) && near(pq[3].ya, -2, 1e-9) && pq[4] === false, pq.map((x) => x.xa));
  ok('Bậc hai: y = x² − 2x − 3 → đỉnh (1; −4), Δ = 16, nghiệm −1 và 3; x² + 2x + 1 → Δ = 0; a = 0 không hợp lệ; Δ < 0 không có nghiệm', g.b2[0].xv === 1 && g.b2[0].yv === -4 && g.b2[0].D === 16 && g.b2[0].x1 === -1 && g.b2[0].x2 === 3 && g.b2[1] === 0 && g.b2[2] === false && g.b2[3] === null, g.b2);
  ok('Mũ, lôgarit: 2³ = 8, log₂8 = 3, a = 1 không hợp lệ, (½)² = 0,25, 3⁰ = 1', g.ml[0] === 8 && near(g.ml[1], 3, 1e-12) && g.ml[2] === false && g.ml[3] === 0.25 && g.ml[4] === 1, g.ml);
  ok('Cực trị: y = x³ − 3x² + 2 → Δ′ = 9, CĐ (0; 2), CT (2; −2); y = x³ + 3x → Δ′ = −9, không cực trị', g.ct[0].Dp === 9 && g.ct[0].xcd === 0 && g.ct[0].ycd === 2 && g.ct[0].xct === 2 && g.ct[0].yct === -2 && g.ct[1].Dp === -9 && g.ct[1].xcd === null, g.ct);
  ok('Đường tròn lượng giác: sin 30° = 0,5, sin 390° = 0,5, sin(−90°) = −1, cos 60° = 0,5, 180° = π rad', near(g.lg[0], 0.5, 1e-12) && near(g.lg[1], 0.5, 1e-12) && near(g.lg[2], -1, 1e-12) && near(g.lg[3], 0.5, 1e-12) && near(g.lg[4], Math.PI, 1e-12), g.lg);
  ok('Cấp số nhân: u₁ = 4, q = ½, n = 6 → u₆ = 0,125, S₆ = 7,875, S = 8; q = 1 → Sₙ = nu₁; |q| > 1 không có tổng lùi vô hạn', g.csn[0].un === 0.125 && near(g.csn[0].Sn, 7.875, 1e-12) && g.csn[0].S === 8 && g.csn[1].Sn === 10 && g.csn[1].S === null && g.csn[2].S === null && near(g.csn[2].Sn, 4.75, 1e-12), g.csn);
  ok('Cát tuyến: y = x², x₀ = 1, h = 1 → 3, f′(1) = 2, h = 0,01 → 2,01; sin tại 0 → 1; h = 0 không hợp lệ; eˣ: (e − 1)', g.tt[0].ks === 3 && g.tt[0].kt === 2 && near(g.tt[1], 2.01, 1e-9) && g.tt[2] === 1 && g.tt[3] === false && near(g.tt[4], Math.E - 1, 1e-12), g.tt);
  ok('Tổng Riemann x² trên [0; 2], n = 6: trái 55/27, phải 91/27, giữa 286/108, tích phân 8/3; n = 100 giữa sai số < 0,001; b ≤ a không hợp lệ', near(g.rm[0].S, 55 / 27, 1e-9) && near(g.rm[0].I, 8 / 3, 1e-12) && near(g.rm[1], 91 / 27, 1e-9) && near(g.rm[2], 286 / 108, 1e-9) && g.rm[3] < 0.001 && g.rm[4] === false, g.rm);
  ok('Lãi: 100 triệu, 6 %, 10 năm → lãi đơn 160, lãi kép 179,085; nhập lãi tháng 181,940; 200 triệu × 1,06¹² = 402,44', near(g.lai[0].simple, 160, 1e-9) && near(g.lai[0].comp, 100 * Math.pow(1.06, 10), 1e-9) && near(g.lai[0].comp, 179.0848, 1e-3) && near(g.lai[1], 100 * Math.pow(1.005, 120), 1e-9) && near(g.lai[2], 402.44, 0.01), g.lai);
  { const M = (P, r, n) => { const i = r / 1200, N = n * 12; return P * i * Math.pow(1 + i, N) / (Math.pow(1 + i, N) - 1); }; ok('Trả góp: 1 000 triệu, 9 %, 15 năm → M = 10,1427 triệu/tháng; tổng lãi = 180M − 1 000; 120 triệu, 12 %, 1 năm → M = 10,6618', near(g.gop[0].M, M(1000, 9, 15), 1e-9) && near(g.gop[0].M, 10.1427, 1e-3) && near(g.gop[0].int, 180 * g.gop[0].M - 1000, 1e-6) && near(g.gop[1].M, 10.6618, 1e-3) && near(g.gop[0].tot, 180 * g.gop[0].M, 1e-6), g.gop); }
  ok('Quy hoạch: lãi (3; 4) → (3; 4), 25 triệu; (10; 1) → (5; 0), 50; (1; 10) → (0; 5), 50; (6; 6) ngoài miền nghiệm', g.qh[0].xo === 3 && g.qh[0].yo === 4 && g.qh[0].Lo === 25 && g.qh[1].xo === 5 && g.qh[1].Lo === 50 && g.qh[2].yo === 5 && g.qh[2].Lo === 50 && g.qh[3] === false, g.qh);
  ok('Khẩu phần: giá (20; 15) → (10/3; 4/3), 86,67 nghìn; (40; 15) → (0; 8), 120; (5; 15) → (6; 0), 30', near(g.kp[0].xo, 10 / 3, 1e-12) && near(g.kp[0].Co, 260 / 3, 1e-9) && g.kp[1].xo === 0 && g.kp[1].yo === 8 && g.kp[1].Co === 120 && g.kp[2].xo === 6 && g.kp[2].Co === 30, g.kp);
  ok('Hộp không nắp: a = 30, x = 5 → V = 2 000 = Vmax; x = 3 → 1 728; a = 60 → Vmax = 16 000; 2x ≥ a không hợp lệ', g.hop2[0].V === 2000 && g.hop2[0].xo === 5 && near(g.hop2[0].Vo, 2000, 1e-9) && g.hop2[1] === 1728 && near(g.hop2[2], 16000, 1e-9) && g.hop2[3] === false, g.hop2);
  ok('Königsberg: bậc 5, 3, 3, 3 → 4 đỉnh lẻ, không vẽ được; phong bì 2 đỉnh lẻ; hình vuông 2 chéo 4 đỉnh lẻ; thêm cầu B – C 2 đỉnh lẻ; ngôi sao 0 đỉnh lẻ', g.kbdeg.join() === '5,3,3,3' && JSON.stringify(g.kb) === JSON.stringify([[4, 'none'], [2, 'path'], [4, 'none'], [2, 'path'], [0, 'cycle']]), g.kb);
  ok('Dijkstra: A → F = 13 qua A, C, B, D, E, F; A → E = 10; F → A = 13; mới chốt 1 đỉnh thì chưa có kết quả tới F', g.dj[0] === 13 && g.dj[1] === 13 && g.dj[2] === '021345' && g.dj[3] === 10 && g.dj[4] === 13 && g.dj[5] === null, g.dj);
  ok('Ước lượng π: 10 000 điểm, lệch < 0,05; cùng hạt giống ra cùng kết quả; P = π/4', near(g.pi[0], Math.PI, 0.05) && g.pi[0] === g.pi[1] && near(g.pi[2], Math.PI / 4, 1e-12) && g.pi[3] === 10000, g.pi);
  // Vật lí
  ok('Sóng dừng: L = 1,2 m, v = 12 m/s, f = 15 Hz → λ = 0,8 m, 3 bó, 4 nút, f₁ = 5 Hz; f = 14 Hz không có sóng dừng; L = 1 m, v = 10 m/s, f = 20 Hz → 4 bó', near(g.sd[0].lam, 0.8, 1e-12) && g.sd[0].nr === 3 && g.sd[0].res && g.sd[0].f1 === 5 && g.sd[3] === 4 && !g.sd[1].res && g.sd[2].nr === 4 && g.sd[2].res, g.sd);
  ok('Young: λ = 600 nm, a = 1 mm, D = 2 m → i = 1,2 mm; 400 nm → 0,8 mm; a = 0,5 mm → 2,4 mm; vân sáng bậc 3 ở 3,6 mm; 500 nm, a = 2 mm, D = 1 m → 0,25 mm', near(g.yg[0], 1.2, 1e-9) && near(g.yg[1], 0.8, 1e-9) && near(g.yg[2], 2.4, 1e-9) && near(g.yg[3], 3.6, 1e-9) && near(g.yg[4], 0.25, 1e-9), g.yg);
  ok('Sóng nước: d = 8 cm, λ = 3 cm → 5 cực đại, 6 cực tiểu; d = 10 cm, λ = 2 cm → 9 cực đại, 10 cực tiểu', g.sn[0].lam === 3 && g.sn[0].nmax === 5 && g.sn[0].nmin === 6 && g.sn[1].lam === 2 && g.sn[1].nmax === 9 && g.sn[1].nmin === 10, g.sn);
  ok('Điện trường: hai điện tích +2 μC tại trung điểm E = 0; +2 và −2 μC cách 0,2 m → 3,6·10⁶ V/m; một điện tích cách 0,15 m → 8·10⁵ V/m; M trùng điện tích không hợp lệ; ngoài đoạn nối cộng hai thành phần', g.ds[0] < 1e-6 && near(g.ds[1], 3.6e6, 1) && near(g.ds[2], 8e5, 1e-3) && g.ds[3] === false && near(g.ds[4], 9e9 * 4e-6 / 0.5 ** 2 + 9e9 * 1e-6 / 0.2 ** 2, 1e-3), g.ds);
  { const y = (U, v, L, d) => 0.5 * 1.6e-19 * U / (9.1e-31 * d / 100) * (L / 100 / (v * 1e6)) ** 2 * 100; ok('Êlectron trong tụ: U = 60 V → y = 0,1648 cm, t = 2,5 ns; U = 200 V → 0,549 cm; d = 1 cm → chạm bản (không có độ lệch); U = 0 → không lệch', near(g.et[0].y, y(60, 20, 5, 2), 1e-12) && near(g.et[0].y, 0.16484, 1e-4) && near(g.et[0].t, 2.5e-9, 1e-15) && near(g.et[1].y, y(200, 20, 5, 2), 1e-12) && !g.et[1].hit && g.et[2].hit && g.et[3] === null && g.et[4] === 0, g.et); }
  ok('Êlectron trong từ trường: B = 1 mT, v = 10⁷ m/s → r = 5,6875 cm, T = 35,74 ns; B gấp đôi → r giảm nửa, T giảm nửa; v gấp đôi → r gấp đôi, T không đổi', near(g.tt2[0].r, 5.6875, 1e-9) && near(g.tt2[0].T, 2 * Math.PI * 9.1e-31 / 1.6e-22, 1e-20) && near(g.tt2[1].r, g.tt2[0].r / 2, 1e-12) && near(g.tt2[1].T, g.tt2[0].T / 2, 1e-20) && near(g.tt2[2].r, 2 * g.tt2[0].r, 1e-12) && near(g.tt2[2].T, g.tt2[0].T, 1e-20), g.tt2);
  ok('Ống dây: N = 500, l = 25 cm, I = 2 A → B = 5,0265 mT; đổi chiều I cùng độ lớn; 1 000 vòng / 50 cm, 1 A → 2,513 mT; nam châm không tính; 2 000 vòng / 10 cm, 3 A → 75,40 mT', near(g.tp[0], 4 * Math.PI * 1e-4 * 2000 * 2 * 1e3 / 1e3 * 1e0, 1e-6) && near(g.tp[0], 5.0265, 1e-3) && g.tp[1] === g.tp[0] && near(g.tp[2], 2.5133, 1e-3) && g.tp[3] === null && near(g.tp[4], 75.398, 1e-2), g.tp);
  ok('Dòng thẳng: I = 10 A, r = 5 cm → 40 μT; r = 10 cm → 20 μT; I = −20 A, r = 2 cm → 200 μT; I = 0 → 0; 1 A, 20 cm → 1 μT', near(g.dt[0], 40, 1e-9) && near(g.dt[1], 20, 1e-9) && near(g.dt[2], 200, 1e-9) && g.dt[3] === 0 && near(g.dt[4], 1, 1e-9), g.dt);
  ok('Brown: D(300 K; 0,5 μm) = 0,4393 μm²/s; D(360 K; 1 μm) = 0,2636; hạt to gấp đôi → D giảm nửa', near(g.br[0], 0.43927, 1e-4) && near(g.br[1], 0.26356, 1e-4) && near(g.br[2], 0.5, 1e-12), g.br);
  ok('Phân rã: N₀ = 2 500, T = 4 phút, sau 20 phút lí thuyết 78,1; mô phỏng lệch < 5σ; cùng hạt giống cùng kết quả; khác hạt giống khác kết quả; sau 8 phút gần 625', near(g.pr[0], 2500 / 32, 1e-9) && Math.abs(g.pr[1] - 78.125) < 5 * Math.sqrt(78) && g.pr[1] === g.pr[2] && g.pr[3] !== g.pr[1] && Math.abs(g.pr[4] - 625) < 5 * Math.sqrt(470) && g.pr[5] === 20, g.pr);
  // Hóa học
  ok('Cấu hình electron: Na 1s² 2s² 2p⁶ 3s¹ (chu kì 3, nhóm IA); Cl nhóm VIIA; Ca chu kì 4 nhóm IIA; Ne nhóm VIIIA 8 e ngoài cùng; C nhóm IVA; He chu kì 1', g.ec[0][0] === '1s² 2s² 2p⁶ 3s¹' && g.ec[0][1] === 3 && g.ec[0][2] === 1 && g.ec[1][2] === 7 && g.ec[1][1] === 3 && g.ec[2][1] === 4 && g.ec[2][2] === 2 && g.ec[3][2] === 8 && g.ec[3][3] === 8 && g.ec[4][2] === 4 && g.ec[5][1] === 1, g.ec);
  ok('VSEPR: CH₄ 109,5°, NH₃ 107°, H₂O 104,5°, CO₂ 180°, BF₃ 120°, SO₂ 119°', g.vs.join() === '109.5,107,104.5,180,120,119', g.vs);
  ok('Tinh thể: NaCl D = 2,164 g/cm³, KCl 1,990, MgO 3,587; 4 phân tử mỗi ô, số phối trí 6', near(g.rho[0], 2.164, 0.002) && near(g.rho[1], 1.990, 0.002) && near(g.rho[2], 3.587, 0.003) && g.cry[0] === 4 && g.cry[1] === 6, g.rho);
  ok('Bảng tuần hoàn: r(Na) = 190 pm, χ(F) = 3,98, I₁(He) = 2 372 kJ/mol, Ne không có độ âm điện, I₁(K) = 419, K thuộc chu kì 4', g.bth[0] === 190 && g.bth[1] === 3.98 && g.bth[2] === 2372 && g.bth[3] === null && g.bth[4] === 419 && g.bth[5] === 4, g.bth);
  ok('Chuẩn độ 20 mL HCl 0,1 M bằng NaOH 0,1 M: pH đầu 1; 10 mL → 1,477; 20 mL → 7; 25 mL → 12,046; NaOH 0,2 M → Vtđ = 10 mL; bước nhảy ±0,02 mL từ ≈ 4,3 đến ≈ 9,7', g.ph[0] === 1 && near(g.ph[1], -Math.log10(1 / 30), 1e-9) && g.ph[2] === 7 && near(g.ph[3], 14 + Math.log10(0.0005 / 0.045), 1e-9) && g.ph[4] === 10 && near(g.ph[5], 4.3, 0.01) && near(g.ph[6], 9.7, 0.01), g.ph);
  ok('Cân bằng phương trình: cả 7 phương trình với hệ số đáp án đều cân bằng; CH₄ (1; 1; 1; 1) chưa cân bằng, (1; 2; 1; 2) cân bằng, (2; 4; 2; 4) chưa tối giản; H₂O (2; 1; 2) cân bằng 2/2 nguyên tố', g.bal.every(Boolean) && g.bal.length === 7 && g.bal2[0] === false && g.bal2[1] === true && g.bal2[2] === false && g.bal2[3] === true && g.bal2[4] === 2, [g.bal, g.bal2]);
  // Sinh học
  ok('Vi khuẩn: g = 30 phút, tiềm phát 1 giờ: t = 0,5 giờ vẫn 1 000; t = 3 giờ ≈ 16 000 (4 thế hệ); pha tiềm phát lúc đầu; gần 10⁹ trước khi cạn dinh dưỡng; sau đó giảm', near(g.bac[0], 1000, 1e-9) && near(g.bac[1], 16000, 5) && g.bac[2] === 'Pha tiềm phát' && g.bac[3] && g.bac[4], g.bac);
  ok('Bộ NST: nam, nữ 46; Down 47; Turner 45; Klinefelter 47; Patau 47; Edwards 47', g.nst.join() === '46,46,47,45,47,47,47', g.nst);
  ok('Morgan: f = 17 % → AB 41,5 %, Ab 8,5 %; 5 000 con lệch < 1,5 %; f = 0 không có kiểu hình mới; f = 50 % → 25 % mỗi loại', near(g.mor[0], 0.415, 1e-12) && near(g.mor[1], 0.085, 1e-12) && near(g.mor[2], 17, 1.5) && g.mor[3] === 0 && near(g.mor[4], 0.25, 1e-12), g.mor);
  ok('Liên kết X: XᴬXᵃ × XᴬY → con trai bệnh 50 %, con gái 0 %, mang gen 50 %; XᵃXᵃ × XᴬY → con trai 100 %; XᴬXᴬ × XᵃY → con gái mang gen 100 %; XᴬXᵃ × XᵃY → con gái bệnh 50 %', JSON.stringify(g.xl) === JSON.stringify([[50, 0, 50], [100, 0, 100], [0, 0, 100], [50, 50, 50]]), g.xl);
  ok('Phả hệ: gen lặn NST thường – người con bình thường mang gen 2/3; gen trội – 1/2; lặn trên X – con trai 1/2', near(g.ped[0], 2 / 3, 1e-12) && g.ped[1] === 0.5 && g.ped[2] === 0.5, g.ped);
  ok('Hardy – Weinberg: p = 0,6 → 0,36 : 0,48 : 0,16 và giữ nguyên sau 5 thế hệ; 100 % Aa tự thụ 3 thế hệ → Aa = 1/8, AA = 7/16; tần số alen không đổi; tổng ban đầu > 1 không hợp lệ', near(g.hw[0].AA, 0.36, 1e-12) && near(g.hw[0].Aa, 0.48, 1e-12) && near(g.hw[0].aa, 0.16, 1e-12) && near(g.hw[1].Aa, 0.125, 1e-12) && near(g.hw[1].AA, 0.4375, 1e-12) && near(g.hw[2], 0.5, 1e-12) && g.hw[3] === false && near(g.hw[4].Aa, 0.48, 1e-12), g.hw);
  ok('Mendel: Aa × Aa 3 : 1; Aa × aa 1 : 1; AaBb × AaBb 9 : 3 : 3 : 1; lai phân tích 1 : 1 : 1 : 1; 5 000 hạt ≈ 75 %', g.men.join(' ') === '3:1/4 2:2/4 9:3:3:1/16 4:4:4:4/16' && near(g.men2, 75, 1.8), [g.men, g.men2]);
  ok('Bể thủy sinh: 6 cá, 4 khóm cây, 10 giờ sáng → thiếu oxi (−1,28 mg/L mỗi giờ); 2 cá, 8 khóm, 14 giờ → dư 2,34; bể trống → −0,2', near(g.tank[0], 1.5 - 2.78, 1e-9) && near(g.tank[1], 4.2 - 1.86, 1e-9) && near(g.tank[2], -0.2, 1e-12), g.tank);
  ok('Tháp sinh thái: 10⁶ kJ, 10 %, 4 bậc → 10⁵, 10⁴, 1 000 kJ; 5 %, 3 bậc → 2 500 kJ', near(g.thap[0].E2, 1e5, 1e-6) && near(g.thap[0].E3, 1e4, 1e-6) && near(g.thap[0].Etop, 1000, 1e-6) && near(g.thap[1], 2500, 1e-6), g.thap);
  { let q = 0.02; for (let i = 0; i < 10; i++) q = q / (q + (1 - q) * 0.7); ok('Bướm bạch dương: ô nhiễm, s = 30 %, q₀ = 2 % → sau 10 thế hệ khớp công thức lặp; n = 0 giữ 2 %; môi trường sạch thì bướm đen giảm; một thế hệ từ 50 % → 58,8 %', near(g.moth[0], q, 1e-12) && near(g.moth[1], 0.02, 1e-12) && g.moth[2] < 0.9 && near(g.moth[3], 0.5 / (0.5 + 0.35), 1e-12), g.moth); }
  ok('Quần thể: logistic N₀ = 20, r = 0,5, K = 1 000 → N(10) = 751,8; hàm mũ N(4) = 20e² = 147,8; dN/dt tại K/2 = rK/4 = 125; về lâu dài N → K', near(g.pop[0], 1000 / (1 + 49 * Math.exp(-5)), 1e-9) && near(g.pop[1], 20 * Math.E ** 2, 1e-9) && near(g.pop[2], 125, 1e-9) && near(g.pop[3], 1000, 1e-6), g.pop);
  ok('Đơn vị thận: glucose 100 mg/dL → lọc 125 mg/phút, không thải; 300 mg/dL → lọc 375, thải 150; 180 mg/dL (ngưỡng) không thải; ADH cao nước tiểu 0,5 mL/phút, ADH thấp 8', g.than[0].load === 125 && g.than[0].exc === 0 && g.than[1].load === 375 && g.than[1].exc === 150 && g.than[2] === 0 && g.than[3] === 0.5 && g.than[4] === 8, g.than);
  ok('Miễn dịch: đỉnh sơ cấp 1; tiêm nhắc ngày 30 → đỉnh ≈ 10 (gấp ≈ 10 lần); không tiêm nhắc thì không có đỉnh thứ cấp; trong 7 ngày đầu chưa có kháng thể', near(g.im[0], 1, 0.02) && near(g.im[1], 10, 0.3) && near(g.im[2], 10, 0.4) && g.im[3] === null && g.im[4] === 0, g.im);

  // ---- Mở cả 66 mục trên giao diện ----
  const all = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const out = []; const bad = [];
    for (const it of MOPHONG.items) { const okv = MPS2.has(it.id); if (!okv) { bad.push(it.id); continue; } MOPHONG.openItem(it); await w(40);
      const z = [1, 2, 3, 4, 5, 6, 7, 9].map((i) => !!document.querySelector('#mpZ' + i)); const st = MPS2.REG[it.id].time === 'none', z3h = document.querySelector('#mpZ3').hidden;
      document.querySelector('#mp2Scr [data-k=exp]').click(); await w(20); document.querySelector('#mp2Scr [data-k=app]')?.click(); await w(20); document.querySelector('#mp2Scr [data-k=obs]').click(); await w(10);
      out.push({ id: it.id, z: z.every(Boolean), st, z3h, card: !!document.querySelector('#mpZ6').innerHTML, lim: document.querySelectorAll('#mpZ9 li').length, q: document.querySelector('#mpZ1 .mp2-q').textContent.endsWith('?'), yc: !!document.querySelector('#mpZ1 .mp2-yc') }); }
    const lib = document.querySelectorAll('#v-mo-phong .mpb.conv').length + document.querySelectorAll('#v-mo-phong .mpb').length - document.querySelectorAll('#v-mo-phong .mpb.ext').length;
    return { out, bad, lib, tach: !!MP_CAT.groups.khtn, n: MOPHONG.items.length }; });
  check('Cả 91 mục (66 mục cũ + 12 mục đợt 2 + 7 mục đợt 3 + 6 mục đợt 4) đều chạy trên khung mới (không còn mục chạy bằng bàn cũ)', all.bad.length === 0 && all.n === (all.tach ? 132 : 91), all.bad.join());
  check('Mọi mục: đủ vùng 1–7, 9; câu hỏi hiện tượng kết thúc bằng dấu “?”; có yêu cầu cần đạt; có dòng “Mô hình này bỏ qua / Giả thiết của bài”', all.out.every((o) => o.z && o.q && o.yc && o.lim >= 1), JSON.stringify(all.out.filter((o) => !(o.z && o.q && o.yc && o.lim >= 1)).map((o) => o.id)));
  check('Mục tĩnh (không có diễn biến theo thời gian) ẩn thanh thời gian; mục có thời gian hiện thanh thời gian', all.out.every((o) => o.z3h === o.st), JSON.stringify(all.out.filter((o) => o.z3h !== o.st).map((o) => o.id)));
  check('Danh mục không còn nhãn “Đang chuyển đổi” và nhãn MP (chỉ còn nhãn Mở rộng)', all.lib === 0, String(all.lib));
  // số liệu tự nhập
  let r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'toan.tk.ngoai-le')); await w(80); const inp = document.querySelector('#mpZ4 input[type=text]'); inp.value = '4; 5; 5; 6; 6; 7; 30; 1'; inp.dispatchEvent(new Event('change')); await w(60);
    return { no: MPS2.state.sim.model.derived(MPS2.state.st, MPS2.state.p).no, txt: document.querySelector('#mpZ7').textContent }; });
  check('Ngoại lệ: gõ mẫu số liệu mới vào ô nhập thì tính lại ngay (4; 5; 5; 6; 6; 7; 30; 1 → 2 giá trị ngoại lệ 30 và 1)', r.no === 2 && /30/.test(r.txt), JSON.stringify(r));
  // tem thời gian theo đơn vị mô hình
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'sinh.md.dap-ung-mien-dich')); await w(80); return { stamp: document.querySelector('#mpStamp').textContent, clock: document.querySelector('#mpClock').textContent }; });
  check('Mô hình theo ngày: tem ghi “1 giây ứng với 3 ngày”, đồng hồ ghi theo ngày', /1 giây ứng với 3 ngày/.test(r.stamp) && /ngày/.test(r.clock), JSON.stringify(r));
  await p.close();
  // ---- English, tối, 400 px ----
  p = await open({ width: 400, height: 860 }, { 'phs.lang': '"en"', 'phs.theme': '"dark"' });
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const ids = ['toan.tk.quat-tron', 'ly.song.song-dung', 'hoa.td.chuan-do-ph', 'sinh.dt.lai-mendel', 'toan.hh.conic', 'sinh.bt.don-vi-than']; const o = [];
    for (const id of ids) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(400); const vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
      o.push({ id, hs: document.documentElement.scrollWidth > innerWidth + 1, q: document.querySelector('#mpZ1 .mp2-q').textContent, bad: [...document.querySelectorAll('#v-mo-phong .mp2-main button, #v-mo-phong .mp2-main h3, #v-mo-phong .mp2-main label > span, #mpZ1 .mp2-q')].map((x) => x.textContent.trim()).filter((t) => vi.test(t)).slice(0, 4) }); }
    return o; });
  check('400 px: không cuộn ngang', r.every((o) => !o.hs), JSON.stringify(r.map((o) => o.hs)));
  check('English: câu hỏi, nút, tiêu đề vùng, nhãn tham số đã dịch', r.every((o) => o.bad.length === 0), JSON.stringify(r.filter((o) => o.bad.length).map((o) => [o.id, o.bad])));
  await p.close();
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 5).join(' | '));
  await b.close(); const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} mục đạt`); process.exit(n === results.length ? 0 : 1);
})();
