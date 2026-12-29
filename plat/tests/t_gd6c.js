// Giai đoạn 6, đợt 2 (phiên bản 97): 12 mô phỏng lõi viết mới (Vật lí 5, Hóa học 2, Sinh học 5), kiểu thời gian theo giai đoạn có tên,
// câu giải thích của Bộ NST thay đổi theo hội chứng (và 5 mục khác có lựa chọn). Ca vàng tính tay (≥ 5 mỗi mục), mở cả 12 mục,
// nút Giai đoạn tiếp, KHTN, Dự đoán trước, lưu và mở lại, English, tối, 400 px. Chạy trong plat: node tests/t_gd6c.js
const { chromium } = require('playwright'); const path = require('path');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const URL = 'file://' + path.resolve('dist/index.html');
const near = (a, b, t) => a != null && Math.abs(a - b) <= t;
const NEW = ['ly.nhiet.khi-ap-suat', 'ly.nhiet.chuyen-the', 'ly.song.song-am', 'ly.co.nang-luong', 'ly.dien.dinh-luat-ohm', 'hoa.ts.toc-do-phan-ung', 'hoa.pu.bao-toan-khoi-luong',
  'sinh.tb.tham-thau', 'sinh.tb.nguyen-phan', 'sinh.tb.giam-phan', 'sinh.tdc.quang-hop', 'sinh.dt.tai-ban-dna'];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, init) => { const p = await b.newPage({ viewport: vp }); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { localStorage.clear(); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1, notemath: true, 'mo-phong': true })); }, init || {});
    await p.goto(URL + '#mo-phong'); await p.waitForTimeout(1500); return p; };
  let p = await open({ width: 1366, height: 900 });
  const g = await p.evaluate(() => { const A = MPS2.KM, B = MPS2.KM2, r = (id, q, u) => MPS2.run(id, q, u == null ? -1 : u, 1), o = {};
    o.gas = [A.gasP(0.1, 300, 2.5), A.gasP(0.1, 300, 1.25), A.vrms(300, 0.028), A.vrms(300, 0.004), A.gasP(0.2, 400, 4)];
    o.heat = [A.heat(0.1, -20, 2100).T, A.heat(0.1, -20, 20000), A.heat(0.1, -20, 58600).T, A.heat(0.1, -20, 200000), A.heat(0.1, -20, 0).mark, r('ly.nhiet.chuyen-the', { m: 0.1, P: 500, T0: -20 }).d];
    o.am = [A.lam(343, 440), r('ly.song.song-am', { f: 440 }).d.Tp, A.lam(1480, 1000), A.kind(10), A.kind(40000), A.kind(440), A.dB(1), A.dB(0.1)];
    const e0 = r('ly.co.nang-luong', { h: 2, m: 1, mu: 0 }, 3000).d, e1 = r('ly.co.nang-luong', { h: 2, m: 1, mu: 0.1 }, 60000);
    o.nl = [A.track(2, 0), A.track(2, 4), e0.W, e0.vmax, e1.d.E, e1.d.W, e1.d.Q, MPS2.REG['ly.co.nang-luong'].model.done(e1.st, e1.p), r('ly.co.nang-luong', { h: 3, m: 2, mu: 0 }).d.W];
    o.ohm = [A.Rw('nicr', 1, 0.5), r('ly.dien.dinh-luat-ohm', { U: 6, mat: 'nicr', l: 1, S: 0.5 }).d.I, A.Rw('cu', 1, 0.1), A.Rw('nicr', 2, 0.5), A.Rw('nicr', 1, 1), r('ly.dien.dinh-luat-ohm', { U: 6 }).d.P, r('ly.dien.dinh-luat-ohm', { U: 12 }).d.I];
    o.rx = [A.kRx({ rx: 'caco3', T: 25, dg: 'vien' }), r('hoa.ts.toc-do-phan-ung', { rx: 'caco3', T: 25, dg: 'vien' }).d.th, r('hoa.ts.toc-do-phan-ung', { rx: 'caco3', T: 25, dg: 'bot' }).d.th, r('hoa.ts.toc-do-phan-ung', { rx: 'caco3', T: 35 }).d.kr,
      A.kRx({ rx: 'h2o2', T: 25, xt: 'khong' }), A.kRx({ rx: 'h2o2', T: 25, xt: 'mno2' }), A.gasV(1, 1, 1e9), r('hoa.ts.toc-do-phan-ung', { C: 2 }).d.v0 / r('hoa.ts.toc-do-phan-ung', { C: 1 }).d.v0];
    o.bt = [A.btMass('ca', 5, false, 1) - A.btMass('ca', 5, false, 0), A.btMass('ca', 5, true, 1) - A.btMass('ca', 5, true, 0), A.btMass('mg', 1.2, false, 1) - A.btMass('mg', 1.2, false, 0), A.btMass('ba', 3, false, 1) - A.btMass('ba', 3, false, 0), A.btProd('ba', 2.082),
      r('hoa.pu.bao-toan-khoi-luong', { rx: 'ca', b: 'ho', x: 2 }, 10000).d.dm];
    o.os = [B.osm(0.9), B.osEq('hc', 0.3), B.osEq('hc', 2).V, B.osEq('tv', 3), B.osEq('tv', 0), B.osEq('hc', 0.9).V, r('sinh.tb.tham-thau', { cell: 'hc', pct: 0 }, 40000).d.lys, r('sinh.tb.tham-thau', { cell: 'hc', pct: 2 }, 40000).d.V];
    o.np = [B.np(8, 0, 0.2, false), B.np(8, 2, 0.5, false), B.np(8, 3, 0.5, false), B.np(8, 5, 1, false), B.np(8, 5, 1, true), B.np(46, 2, 0, false)];
    o.gp = [B.gp(8, 4, 'khong'), B.gp(8, 8, 'khong').nst, B.gp(8, 8, 'I').nst, B.gp(8, 8, 'II').nst, B.combos(23), B.gp(4, 7, 'khong').nst];
    o.qh = [B.qh(600, 0.04, 25), B.qh(0, 0.04, 25).Pn, B.qh(600, 0.04, 45).Pn, B.qh(1500, 0.04, 25).Pn - B.qh(1200, 0.04, 25).Pn, B.qh(1200, 0.08, 25).Pn / B.qh(1200, 0.04, 25).Pn];
    o.dna = [B.dna(3000, 20, 3), B.bands('bbt', 1), B.bands('bbt', 2), B.bands('bt', 1), B.bands('bbt', 3)[2], r('sinh.dt.tai-ban-dna', { kmax: 4 }, 100).d.mol];
    return o; });
  const ok = (n, c, d) => check(n, !!c, d === undefined ? '' : JSON.stringify(d).slice(0, 300));
  const P = (n, T, V) => n * 8.314 * T / V;
  ok('Chất khí: p(0,1 mol; 300 K; 2,5 L) = 99,77 kPa; V giảm nửa → p gấp đôi; v_rms N₂ 300 K = 516,9 m/s, He = 1 367,7 m/s; p(0,2; 400; 4) = 166,28', near(g.gas[0], P(0.1, 300, 2.5), 1e-9) && near(g.gas[0], 99.768, 1e-3) && near(g.gas[1], 2 * g.gas[0], 1e-9) && near(g.gas[2], 516.94, 0.05) && near(g.gas[3], 1367.7, 0.1) && near(g.gas[4], 166.28, 0.01), g.gas);
  { const h = g.heat; ok('Chuyển thể (0,1 kg đá −20 °C): Q = 2,1 kJ → −10 °C; Q = 20 kJ đang nóng chảy 47,3 %; Q = 58,6 kJ → 50 °C; Q = 200 kJ đang sôi 53,3 %; mốc 4,2 / 37,6 / 79,6 / 305,6 kJ; bếp 500 W nóng chảy 66,8 s, sôi cạn 452 s',
    near(h[0], -10, 1e-9) && h[1].ph === 'nc' && near(h[1].fr, 15800 / 33400, 1e-9) && h[1].T === 0 && near(h[2], 50, 1e-9) && h[3].ph === 's' && near(h[3].fr, 120400 / 226000, 1e-9) && h[4].join() === '4200,37600,79600,305600' && near(h[5].tm, 66.8, 1e-9) && near(h[5].ts, 452, 1e-9), h); }
  ok('Sóng âm: λ(440 Hz, không khí) = 0,7795 m; T = 2,273 ms; λ(1 000 Hz, nước) = 1,48 m; 10 Hz hạ âm, 40 000 Hz siêu âm, 440 Hz nghe được; A = 1 → 60 dB, A = 0,1 → 40 dB', near(g.am[0], 343 / 440, 1e-12) && near(g.am[1], 1000 / 440, 1e-9) && near(g.am[2], 1.48, 1e-12) && g.am[3] === 'ha' && g.am[4] === 'sieu' && g.am[5] === 'nghe' && near(g.am[6], 60, 1e-9) && near(g.am[7], 40, 1e-9), g.am);
  { const n = g.nl; ok('Năng lượng (h = 2 m, m = 1 kg): máng y(0) = 0, y(4) = 2; không ma sát cơ năng 19,6 J giữ nguyên (lệch < 0,5 %) sau 3 s; v ở đáy = √(2gh) = 6,261 m/s; μ = 0,1: cơ năng giảm, cơ năng + nhiệt = 19,6 J, cuối cùng dừng lại; h = 3, m = 2 → 58,8 J',
    n[0] === 0 && n[1] === 2 && near(n[2], 19.6, 0.1) && near(n[3], Math.sqrt(2 * 9.8 * 2), 1e-9) && near(n[4], 19.6, 0.2) && n[5] < 19.6 && n[6] > 1 && n[7] === true && near(n[8], 58.8, 1e-9), n); }
  ok('Định luật Ohm: nicrom 1 m, 0,5 mm² → R = 2,2 Ω, I(6 V) = 2,727 A; đồng 1 m, 0,1 mm² → 0,17 Ω; dài gấp đôi → 4,4 Ω; tiết diện gấp đôi → 1,1 Ω; P = 16,36 W; U gấp đôi → I gấp đôi', near(g.ohm[0], 2.2, 1e-9) && near(g.ohm[1], 6 / 2.2, 1e-9) && near(g.ohm[2], 0.17, 1e-9) && near(g.ohm[3], 4.4, 1e-9) && near(g.ohm[4], 1.1, 1e-9) && near(g.ohm[5], 36 / 2.2, 1e-9) && near(g.ohm[6], 2 * g.ohm[1], 1e-9), g.ohm);
  ok('Tốc độ phản ứng: CaCO₃ viên 25 °C t½ = 60 s; bột t½ = 10 s; 35 °C nhanh gấp 1,803 lần (Ea = 45 kJ/mol); H₂O₂ k = 10⁻⁵ s⁻¹, có MnO₂ k = 9,55·10⁻³ (≈ 955 lần); 1 M → 619,75 mL khí; nồng độ gấp đôi → tốc độ ban đầu gấp đôi',
    near(g.rx[0], Math.LN2 / 60, 1e-12) && near(g.rx[1], 60, 1e-9) && near(g.rx[2], 10, 1e-9) && near(g.rx[3], Math.exp(45000 / 8.314 * (1 / 298 - 1 / 308)), 1e-9) && near(g.rx[3], 1.8034, 1e-3) && near(g.rx[4], 1e-5, 1e-15) && near(g.rx[5], 9.55e-3, 0.02e-3) && near(g.rx[6], 619.75, 1e-9) && near(g.rx[7], 2, 1e-9), g.rx);
  ok('Bảo toàn khối lượng: 5 g CaCO₃ để hở giảm 2,1985 g (CO₂ bay ra), bình kín không đổi; đốt 1,2 g Mg ngoài không khí tăng 0,7898 g; BaCl₂ + Na₂SO₄ không đổi; 2,082 g BaCl₂ → 2,3339 g BaSO₄; mô phỏng 2 g CaCO₃ để hở giảm 0,8794 g',
    near(g.bt[0], -5 * 44.01 / 100.09, 1e-9) && g.bt[1] === 0 && near(g.bt[2], 1.2 * 16 / 24.31, 1e-9) && near(g.bt[3], 0, 1e-12) && near(g.bt[4], 2.3339, 1e-4) && near(g.bt[5], -2 * 44.01 / 100.09, 1e-9), g.bt);
  { const s = g.os; ok('Thẩm thấu: NaCl 0,9 % → 0,308 osmol/L (đẳng trương với hồng cầu); hồng cầu trong 0,3 % vỡ; trong 2 % còn 67,0 %; tế bào lá trong 3 % co nguyên sinh (64,1 %); trong nước cất trương nước 105 % không vỡ; mô phỏng: nước cất làm hồng cầu vỡ, NaCl 2 % hồng cầu co về ≈ 67 %',
    near(s[0], 0.30801, 1e-4) && s[1].lys === true && near(s[2], 0.4 + 0.6 * s[0] / (2 * 10 / 58.44 * 2), 1e-9) && near(s[2], 0.670, 0.002) && s[3].plas && near(s[3].V, 0.641, 0.002) && s[4].turg && s[4].V === 1.05 && !s[4].lys && near(s[5], 1, 1e-9) && s[6] === true && near(s[7], 67.0, 0.5), s); }
  { const n = g.np; ok('Nguyên phân (2n = 8): kì trung gian đầu 8 NST đơn; kì giữa 8 kép, 16 crômatit, 8 tâm động; kì sau 16 NST đơn; kết thúc 2 tế bào 8 NST; cônsixin → 1 tế bào 16 NST; người kì giữa 92 crômatit',
    n[0].nst === 8 && !n[0].kep && n[1].kep && n[1].cro === 16 && n[1].td === 8 && n[2].nst === 16 && !n[2].kep && n[2].td === 16 && n[3].cells === 2 && n[3].nst === 8 && n[4].cells === 1 && n[4].nst === 16 && n[5].cro === 92, n); }
  ok('Giảm phân (2n = 8): cuối I 2 tế bào 4 NST kép; cuối II 4 tế bào n = 4; không phân li ở giảm phân I → 5, 5, 3, 3; ở giảm phân II → 5, 3, 4, 4; người 2²³ = 8 388 608 tổ hợp; 2n = 4 kì sau II mỗi tế bào 4 NST đơn',
    g.gp[0].cells === 2 && g.gp[0].nst.join() === '4,4' && g.gp[0].kep && g.gp[1].join() === '4,4,4,4' && g.gp[2].join() === '5,5,3,3' && g.gp[3].join() === '5,3,4,4' && g.gp[4] === 8388608 && g.gp[5].join() === '4,4', g.gp);
  { const q = g.qh[0], Pm = 30 * Math.exp(-Math.pow(5 / 11, 2)), P0 = Pm * (0.04 / 0.07) * (600 / 950); ok('Quang hợp (600; 0,04 %; 25 °C): Pn = 6,806, 13,6 bọt/phút, điểm bù ánh sáng 58,6; tối → −2 (chỉ hô hấp); 45 °C → âm; 1 200 → 1 500 tăng ít (< 1,5); thêm CO₂ 0,08 % tăng ≥ 25 %',
    near(q.Pn, P0 - 2, 1e-9) && near(q.Pn, 6.806, 0.002) && near(q.Ic, 700 / (Pm * 0.04 / 0.07 - 2), 1e-9) && near(q.Ic, 58.6, 0.1) && g.qh[1] === -2 && g.qh[2] < 0 && g.qh[3] > 0 && g.qh[3] < 1.5 && g.qh[4] > 1.25, g.qh); }
  { const d = g.dna; ok('Tái bản DNA (N = 3 000, A = 20 %, 3 lần): 8 phân tử, 21 000 nucleotide, A = 4 200, G = 6 300, 14 mạch mới, 2 phân tử còn mạch cũ; bán bảo toàn lần 1 toàn lai, lần 2 nửa lai nửa nhẹ, lần 3 nhẹ 75 %; bảo toàn lần 1 nửa nặng nửa nhẹ; 4 lần → 16 phân tử',
    d[0].mol === 8 && d[0].nt === 21000 && d[0].A === 4200 && d[0].G === 6300 && d[0].newStr === 14 && d[0].oldMol === 2 && d[1].join() === '0,1,0' && d[2].join() === '0,0.5,0.5' && d[3].join() === '0.5,0,0.5' && d[4] === 0.75 && d[5] === 16, d); }

  // ---- Đối chiếu báo cáo “Phân hệ mô phỏng theo GDPT” (phiên bản 98) ----
  let rb = await p.evaluate(() => { const A = MPS2.KM, r = (id, q) => MPS2.run(id, q, -1, 1).d; return { vd: A.vd('nicr', 6 / 2.2, 0.5), vdCu: A.vd('cu', 1, 1), gam: r('hoa.ts.toc-do-phan-ung', { rx: 'caco3', T: 25 }).gam, gam2: r('hoa.ts.toc-do-phan-ung', { rx: 'h2o2', T: 25, xt: 'khong' }).gam }; });
  check('I = Snve: nicrom 0,5 mm², I = 2,727 A → v = 0,378 mm/s; đồng 1 mm², 1 A → 0,0734 mm/s; Van’t Hoff γ (25 → 35 °C): đá vôi 1,803, H₂O₂ 2,66',
    near(rb.vd, (6 / 2.2) / (9e28 * 1.602e-19 * 0.5e-6) * 1000, 1e-9) && near(rb.vd, 0.378, 0.001) && near(rb.vdCu, 0.0734, 0.0002) && near(rb.gam, 1.8034, 1e-3) && near(rb.gam2, Math.exp(75000 / 8.314 * (1 / 298 - 1 / 308)), 1e-6), JSON.stringify(rb));
  rb = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)), out = {};
    for (const [id, lv] of [['ly.nhiet.khi-ap-suat', 'K8'], ['hoa.ts.toc-do-phan-ung', 'K8'], ['ly.dien.dinh-luat-ohm', 'K8'], ['ly.dien.dinh-luat-ohm', 'VL11'], ['hoa.ts.toc-do-phan-ung', 'CD101']]) {
      MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(50); const sel = document.querySelector('#mp2Lv'); sel.value = lv; sel.dispatchEvent(new Event('change', { bubbles: true })); await w(50);
      out[id + ' ' + lv] = document.querySelector('#mpZ7').textContent + ' || ' + document.querySelector('#mpZ1').textContent; } return out; });
  check('Mức KHTN 8: chất khí không nói áp suất do va chạm (chỉ có ở Vật lí 12); tốc độ phản ứng không dùng từ “va chạm”; dòng điện có định nghĩa của KHTN 8; Vật lí 11 có I = Snve; chuyên đề 10.1 có năng lượng hoạt hóa; YCCĐ không ghi số trang (bỏ ở phiên bản 124)',
    !/va chạm|áp suất/.test(rb['ly.nhiet.khi-ap-suat K8'].split(' || ')[0]) && !/va chạm/.test(rb['hoa.ts.toc-do-phan-ung K8'].split(' || ')[0]) && /chuyển dời có hướng/.test(rb['ly.dien.dinh-luat-ohm K8']) && /I = Snve/.test(rb['ly.dien.dinh-luat-ohm VL11'].split(' || ')[0]) && /hoạt hóa/.test(rb['hoa.ts.toc-do-phan-ung CD101'].split(' || ')[0]) && !/tr\. \d/.test(rb['ly.nhiet.khi-ap-suat K8']), JSON.stringify(rb).slice(0, 600));
  // ---- Danh mục ----
  let r = await p.evaluate((ids) => ({ n: MOPHONG.items.length, has: ids.every((id) => MPS2.has(id) && MOPHONG.items.some((x) => x.id === id && x.t === 'new')), yc: ids.map((id) => { const it = MOPHONG.items.find((x) => x.id === id); return (MOPHONG.ycOf(it) || { y: [] }).y.length; }),
    khtn: ids.filter((id) => MOPHONG.grades(MOPHONG.items.find((x) => x.id === id)).some((x) => x <= 9)).length }), NEW);
  check('Danh mục có 91 mục; 12 mục đợt 2 đăng kí trên khung mới, mỗi mục có ≥ 2 yêu cầu cần đạt; 11 mục có lớp 6–9 (hiện cả ở KHTN)', r.n === 91 && r.has && r.yc.every((x) => x >= 2) && r.khtn === 11, JSON.stringify(r));
  if (process.env.MOI) { // giao diện mới: danh mục dạng thẻ có bộ lọc môn
    r = await p.evaluate((ids) => MP_DM.items.filter((x) => ids.includes(x.it.id) && x.f.g.some((g) => +g <= 9)).length, NEW);
  } else {
  await p.click('#mpSubj [data-k=khtn]'); await p.waitForTimeout(300);
  r = await p.evaluate((ids) => { const L = Array.from(document.querySelectorAll('#v-mo-phong .litem[data-id]')).map((x) => x.dataset.id); return ids.filter((id) => L.includes(id)).length; }, NEW);
  }
  check('KHTN: danh mục có 11 mục mới (trừ Thẩm thấu – Sinh học 10)', r === 11, String(r));

  // ---- Mở cả 12 mục ----
  const all = await p.evaluate(async (ids) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const out = [];
    for (const id of ids) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(60);
      const z = [1, 2, 3, 4, 5, 6, 7, 9].every((i) => !!document.querySelector('#mpZ' + i)); document.querySelector('#mp2Scr [data-k=exp]').click(); await w(30);
      const card = document.querySelector('#mpZ6').textContent.length > 10; document.querySelector('#mp2Scr [data-k=app]')?.click(); await w(30); const app = !!document.querySelector('#mpZ7 input[name=mpApp]') && !!document.querySelector('#mpZ5 table');
      document.querySelector('#mp2Scr [data-k=obs]').click(); await w(20);
      out.push({ id, z, card, app, q: document.querySelector('#mpZ1 .mp2-q').textContent.trim().endsWith('?'), yc: !!document.querySelector('#mpZ1 .mp2-yc'), lim: document.querySelectorAll('#mpZ9 li').length, ex: document.querySelectorAll('#mpZ7 p').length, t3: !document.querySelector('#mpZ3').hidden, poe: (MPS2.REG[id].poe || []).length }); }
    return out; }, NEW);
  check('12 mục mở được: đủ vùng 1–7, 9; câu hỏi hiện tượng; yêu cầu cần đạt; thẻ mô hình; câu giải thích; ≥ 2 giả thiết; có thanh thời gian; có Dự đoán trước; màn Vận dụng có bảng số liệu và câu hỏi',
    all.every((o) => o.z && o.q && o.yc && o.card && o.ex >= 1 && o.lim >= 2 && o.t3 && o.poe >= 1 && o.app), JSON.stringify(all.filter((o) => !(o.z && o.q && o.yc && o.card && o.ex >= 1 && o.lim >= 2 && o.t3 && o.poe >= 1 && o.app))));

  // ---- Kiểu thời gian theo giai đoạn: nguyên phân, giảm phân ----
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'sinh.tb.nguyen-phan')); await w(60);
    const li = () => Array.from(document.querySelectorAll('#mpStages li')).map((x) => x.getAttribute('aria-current') ? 'C' : x.classList.contains('done') ? 'D' : '-').join('');
    const out = { n: document.querySelectorAll('#mpStages li').length, btn: document.querySelector('#mpStep').textContent, s0: li(), stamp: document.querySelector('#mpStamp').textContent, ex: [] };
    for (let i = 0; i < 5; i++) { document.querySelector('#mpStep').click(); await w(30); out.ex.push(document.querySelector('#mpZ7 p').textContent.slice(0, 14)); }
    out.s5 = li(); out.cells = MPS2.state.sim.model.derived(MPS2.state.st, MPS2.state.p).cells; out.clock = document.querySelector('#mpClock').textContent; out.done = MPS2.state.sim.model.done(MPS2.state.st);
    MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'sinh.tb.giam-phan')); await w(60); for (let i = 0; i < 8; i++) { document.querySelector('#mpStep').click(); await w(20); }
    out.gp = { n: document.querySelectorAll('#mpStages li').length, cells: document.querySelector('#mpZ5 .kv b').textContent, clock: document.querySelector('#mpClock').textContent }; return out; });
  check('Nguyên phân: thanh thời gian có 6 giai đoạn có tên, nút “Giai đoạn tiếp”, tem “Giai đoạn 1/6”; bấm 5 lần tới Phân chia tế bào chất, 2 tế bào, câu giải thích đổi theo kì',
    r.n === 6 && r.btn === 'Giai đoạn tiếp' && r.s0 === 'C-----' && r.stamp === 'Giai đoạn 1/6' && r.s5 === 'DDDDDC' && r.cells === 2 && r.clock === 'Phân chia tế bào chất' && new Set(r.ex).size === 5 && r.done === false, JSON.stringify(r));
  check('Giảm phân: 9 giai đoạn, bấm 8 lần tới Kì cuối II, 4 tế bào', r.gp.n === 9 && r.gp.cells === '4' && r.gp.clock === 'Kì cuối II', JSON.stringify(r.gp));

  // ---- Bộ NST: câu giải thích đổi theo từng bộ ----
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'sinh.dt.bo-nst')); await w(60); const s = document.querySelector('#mpZ4 select[data-k=k]'), out = {};
    for (const o of Array.from(s.options)) { s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); s.dispatchEvent(new Event('input', { bubbles: true })); await w(30); out[o.value] = Array.from(document.querySelectorAll('#mpZ7 p')).map((x) => x.textContent); }
    return out; });
  { const ks = Object.keys(r), lines = [0, 1, 2].map((i) => new Set(ks.map((k) => r[k][i])).size);
    check('Bộ NST và đột biến số lượng: 7 lựa chọn, cả 3 ý giải thích (số NST, biểu hiện, cơ chế hình thành) đều đổi theo bộ NST; Turner, Klinefelter có thêm lưu ý', ks.length === 7 && lines.every((x) => x === 7) && r.turner.length === 4 && r.kline.length === 4 && /XO/.test(r.turner[1]) && /21/.test(r.down[2]), JSON.stringify(lines)); }
  // các mục khác có lựa chọn: ý giải thích đổi theo lựa chọn
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const T = [['hoa.nt.tinh-the-nacl', 'k'], ['hoa.nt.tinh-the-nacl', 'cnt'], ['hoa.td.chuan-do-ph', 'ind'], ['sinh.bt.don-vi-than', 'adh'], ['ly.truong.tu-pho', 't'], ['toan.tk.bieu-do-doan-thang', 'c2']], out = {};
    for (const [id, k] of T) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(50); const s = document.querySelector(`#mpZ4 select[data-k=${k}]`), seen = new Set();
      for (const o of Array.from(s.options)) { s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); s.dispatchEvent(new Event('input', { bubbles: true })); await w(25); seen.add(document.querySelector('#mpZ7').textContent); }
      out[id + ' ' + k] = seen.size >= s.options.length - (k === 'c2' ? 1 : 0); } return out; });
  check('Tinh thể NaCl (chất, cách đếm), chất chỉ thị chuẩn độ, ADH, từ phổ, thành phố so sánh: lời giải thích khác nhau với mỗi lựa chọn (so sánh với chính thành phố đang xem thì như không so sánh)', Object.values(r).every(Boolean), JSON.stringify(r));

  // ---- Chạy, Dự đoán trước, lưu và mở lại ----
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'hoa.pu.bao-toan-khoi-luong')); await w(60);
    const st0 = document.querySelector('#mpZ7').textContent; document.querySelector('#mpRun').click(); await w(4600); const d = MPS2.state.sim.model.derived(MPS2.state.st, MPS2.state.p);
    return { pre: /Chưa cho các chất phản ứng/.test(st0), dm: d.dm, xi: d.xi, txt: document.querySelector('#mpZ7').textContent }; });
  check('Bảo toàn khối lượng: trước khi chạy không nói “cân giảm”; chạy xong 4 s: 2 g CaCO₃ để hở giảm 0,88 g, giải thích khí CO₂ bay ra', r.pre && near(r.dm, -0.8794, 1e-3) && r.xi === 100 && /CO₂/.test(r.txt), JSON.stringify(r));
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'sinh.tdc.quang-hop')); await w(60);
    document.querySelector('#mp2Mode [data-k=pred]').click(); await w(40); const locked = document.querySelector('#mpZ4 input[type=range]').disabled; document.querySelector('#mpZ4 input[name=mpPred][value=sat]').click(); await w(40);
    const un = !document.querySelector('#mpZ4 input[type=range]').disabled; document.querySelector('#mp2Mode [data-k=free]').click(); await w(30);
    const s = document.querySelector('#mpZ4 input[data-k=I]'); s.value = 1200; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); await w(30);
    document.querySelector('#mpRec').click(); await w(30); document.querySelector('#mp2Save').click(); document.querySelector('.mp-dlg .pri').click(); await w(60); const sv = store.get('mophong.saved', []).find((x) => x.v2 && x.id === 'sinh.tdc.quang-hop');
    MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'ly.song.song-am')); await w(40); MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'sinh.tdc.quang-hop'), sv && sv.cfg); await w(60);
    return { locked, un, saved: !!sv, I: MPS2.state.p.I, recs: MPS2.state.recs.length, lim: document.querySelector('#mpZ7').textContent }; });
  check('Quang hợp: Dự đoán trước khóa bảng điều khiển tới khi chọn; ghi trạng thái, lưu cấu hình, mở lại đúng tham số (I = 1 200) và bảng ghi; ánh sáng mạnh thì CO₂ là yếu tố giới hạn', r.locked && r.un && r.saved && r.I === 1200 && r.recs === 1 && /CO₂/.test(r.lim), JSON.stringify(r));
  check('Không có lỗi JavaScript (1 366 px)', errs.length === 0, errs.slice(0, 3).join(' | '));
  await p.close();

  // ---- English, tối, 400 px ----
  p = await open({ width: 1366, height: 900 }, { 'phs.lang': '"en"', 'phs.theme': '"dark"' });
  r = await p.evaluate(async (ids) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const left = [];
    for (const id of ids) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(80); const tx = [document.querySelector('#mpZ1 .mp2-q').textContent, document.querySelector('#mp2Title').textContent].concat(Array.from(document.querySelectorAll('#mpZ7 p,#mpZ9 li,#mpZ4 label > span')).map((x) => x.textContent));
      tx.forEach((t) => { if (/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t)) left.push(id + ': ' + t.slice(0, 60)); }); }
    return { left, bg: getComputedStyle(document.body).backgroundColor, moi: document.documentElement.classList.contains('gdm-d'), nen: css('--bg') }; }, NEW);
  check('English: câu hỏi, tên mục, giải thích, giả thiết, nhãn tham số của 12 mục đều có bản dịch', r.left.length === 0, r.left.slice(0, 5).join(' | '));
  check('Giao diện tối', process.env.MOI ? r.moi && r.nen === '#0B1C2B' : /rgb\((\d+), (\d+), (\d+)\)/.test(r.bg) && Number(r.bg.match(/\d+/)[0]) < 60, r.bg);
  await p.close();
  p = await open({ width: 400, height: 860 });
  r = await p.evaluate(async (ids) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const bad = []; for (const id of ids) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(60); if (document.documentElement.scrollWidth > 401) bad.push(id + ' ' + document.documentElement.scrollWidth); } return bad; }, NEW);
  check('400 px: 12 mục không cuộn ngang', r.length === 0, r.join());
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} mục đạt`); process.exit(n === results.length ? 0 : 1);
})();
