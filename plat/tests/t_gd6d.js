// Giai đoạn 6, đợt 3 (phiên bản 99): 5 lõi còn thiếu so với báo cáo “Phân hệ mô phỏng theo GDPT” – pin Galvani, điện phân, ăn mòn điện hóa,
// cảm ứng điện từ, tốc độ – khoảng cách phanh, tuần Trăng – nhật thực – nguyệt thực – thủy triều, trao đổi nước; đường cong pH của chuẩn độ gắn “Mở rộng”.
// Ca vàng tính tay (≥ 5 mỗi mục), mở cả 7 mục, mức lớp, English, tối, 400 px. Chạy trong plat: node tests/t_gd6d.js
const { chromium } = require('playwright'); const path = require('path');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const URL = 'file://' + path.resolve('dist/index.html');
const near = (a, b, t) => a != null && Math.abs(a - b) <= t;
const NEW = ['hoa.dh.pin-galvani', 'hoa.dh.dien-phan', 'hoa.dh.an-mon', 'ly.truong.cam-ung-dien-tu', 'ly.co.toc-do-phanh', 'ly.tv.trang-nhat-nguyet-thuc', 'sinh.tdc.trao-doi-nuoc'];
const F = 96485;
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, init) => { const p = await b.newPage({ viewport: vp }); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { localStorage.clear(); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1, notemath: true, 'mo-phong': true })); }, init || {});
    await p.goto(URL + '#mo-phong'); await p.waitForTimeout(1500); return p; };
  let p = await open({ width: 1366, height: 900 });
  const g = await p.evaluate(() => { const A = MPS2.KM3, r = (id, q, u) => MPS2.run(id, q, u == null ? -1 : u, 1), o = {};
    o.pin = [A.pin('Zn', 'Cu', true, 10), A.pin('Mg', 'Ag', true, 10).E, A.pin('Cu', 'Cu', true, 10).E, A.pin('Zn', 'Cu', false, 10).I, A.dm('Zn', 1.1 / 15, 60), A.dm('Cu', 1.1 / 15, 60), r('hoa.dh.pin-galvani', { a: 'Zn', b: 'Cu', cau: '1', Rn: 10 }, 70000).d, A.pin('Cu', 'Zn', true, 10).an];
    o.dp = [A.dp('cuso4', 2, 60), A.dp('nacl', 5, 60), A.dp('cuso4', 5, 70), r('hoa.dh.dien-phan', { dd: 'cuso4', I: 2 }, 70000).d];
    o.am = [A.ram('muoi', 'cu', 10).fe, A.ram('nuoc', 'khong', 10).fe, A.ram('muoi', 'zn', 10), A.ram('muoi', 'son', 10).fe, A.ram('kk', 'cu', 30).fe, r('hoa.dh.an-mon', { env: 'muoi', gh: 'khong' }, 40000).d.fe];
    const P = (m, v) => ({ mode: m, v: v || 0.3, f: 2, N: 400, Bm: 0.3 });
    let I = 0; const pv = P('vao'); for (let i = 0; i < 1000; i++) { const t = 0.6 * (i + 0.5) / 1000; I += A.emf(pv, t) * 0.6 / 1000; }
    o.cu = [A.flux(400, 0.3, 0), A.Bx(0.3, 0.02), A.emax({ N: 400, Bm: 0.3, f: 2 }), A.emf(P('vao'), 0.2), A.emf(P('ra'), 0.2), A.emf(P('yen'), 0.2), I, A.flux(400, 0.3, 0) - A.flux(400, 0.3, 0.15), A.emax({ N: 800, Bm: 0.3, f: 4 }) / A.emax({ N: 400, Bm: 0.3, f: 2 })];
    o.st = [A.stop(60, 1, 0.7), A.stop(120, 1, 0.7).dph / A.stop(60, 1, 0.7).dph, A.stop(60, 1, 0.4).dph, A.stop(60, 2, 0.7).dpu, r('ly.co.toc-do-phanh', { v0: 60, tr: 1, mat: 'kho', D: 40 }, 20000).d];
    o.mo = [A.phase(29.53 / 4).k, A.phase(29.53 / 2).k, A.pname(90), A.pname(180), A.pname(0), A.beta(0, 5.1, 90), A.ecl(0, 0), A.ecl(180, 0.5), A.ecl(0, 3), A.tide(0), A.tide(90), r('ly.tv.trang-nhat-nguyet-thuc', { a0: 0, inc: 5.1, node: 90 }, 400000).d, r('ly.tv.trang-nhat-nguyet-thuc', { a0: 0, inc: 0, node: 90 }, 400000).d];
    o.tx = [A.es(25), A.es(28), A.tx(800, 60, 28, 0, 'am'), A.tx(0, 95, 20, 0, 'am'), A.tx(800, 60, 28, 0, 'kho').op, A.tx(800, 90, 28, 0, 'am').E / A.tx(800, 50, 28, 0, 'am').E, A.tx(800, 60, 28, 2, 'am').E / A.tx(800, 60, 28, 0, 'am').E];
    return o; });
  const ok = (n, c, d) => check(n, !!c, d === undefined ? '' : JSON.stringify(d).slice(0, 400));
  { const q = g.pin; ok('Pin Galvani: Zn – Cu E = 1,10 V, I = 73,3 mA (R = 10 Ω, r = 5 Ω); Mg – Ag 3,17 V; hai cực Cu 0 V; bỏ cầu muối I = 0; sau 60 phút Zn giảm 0,0895 g, Cu tăng 0,0870 g; cực âm là kim loại có E° nhỏ hơn',
    near(q[0].E, 1.10, 1e-9) && near(q[0].I, 1.1 / 15, 1e-12) && q[0].an === 'Zn' && near(q[1], 3.17, 1e-9) && q[2] === 0 && q[3] === 0 && near(q[4], 65.38 * (1.1 / 15) * 3600 / (2 * F), 1e-9) && near(q[4], 0.0895, 2e-4) && near(q[5], 0.0870, 2e-4) && near(q[6].dA, q[4], 1e-4) && q[7] === 'Zn', q); }
  { const q = g.dp, ne = 2 * 3600 / F; ok('Điện phân: CuSO₄, 2 A, 60 phút → 0,0746 mol e, Cu 2,371 g, O₂ 462 mL; NaCl, 5 A → Cl₂ = H₂ = 2 313 mL; CuSO₄ hết Cu²⁺ (5 A, 70 phút) → Cu 6,355 g và bắt đầu có H₂ 219 mL; mô phỏng 60 phút khớp công thức',
    near(q[0].ne, ne, 1e-12) && near(q[0].mCu, ne / 2 * 63.55, 1e-9) && near(q[0].VA, ne / 4 * 24.79 * 1000, 1e-6) && q[0].VC === 0 && near(q[1].VA, q[1].VC, 1e-6) && near(q[1].VC, 5 * 3600 / F / 2 * 24790, 1e-6) && near(q[2].mCu, 6.355, 1e-9) && near(q[2].VC, (5 * 4200 / F - 0.2) / 2 * 24790, 1e-6) && near(q[3].mCu, q[0].mCu, 2e-3), q); }
  ok('Ăn mòn (mô hình): nước muối, quấn đồng 10 ngày 240 mg > đinh riêng trong nước cất 20 mg; gắn kẽm: sắt 0, kẽm 120 mg; sơn 4 mg; không khí khô 0; mô phỏng 30 ngày nước muối 240 mg',
    g.am[0] === 240 && g.am[1] === 20 && g.am[2].fe === 0 && g.am[2].zn === 120 && near(g.am[3], 4, 1e-9) && g.am[4] === 0 && near(g.am[5], 240, 0.1), g.am);
  { const q = g.cu; ok('Cảm ứng điện từ: Φ = NBS = 0,048 Wb khi nam châm ở giữa cuộn dây; B(2 cm) = B/2√2; máy phát N = 400, f = 2 Hz → E₀ = 0,2133 V; đưa vào e < 0, rút ra e > 0, đứng yên e = 0; ∫e dt = −ΔΦ (Faraday); gấp đôi N và f → E₀ gấp 4',
    near(q[0], 0.048, 1e-12) && near(q[1], 0.3 / Math.pow(2, 1.5), 1e-12) && near(q[2], 400 * 4e-4 * 0.3 / Math.pow(2, 1.5) * 4 * Math.PI, 1e-9) && near(q[2], 0.2133, 1e-4) && q[3] < 0 && q[4] > 0 && q[5] === 0 && near(q[6], -q[7], 2e-4) && near(q[8], 4, 1e-9), q); }
  { const q = g.st; ok('Khoảng cách phanh: 60 km/h, 1 s, đường khô → phản ứng 16,67 m, phanh 20,25 m, dừng 36,91 m; tốc độ gấp đôi → phanh gấp 4; đường ướt 35,43 m; phản ứng 2 s → 33,33 m; mô phỏng dừng đúng 36,91 m, không đâm vật cản ở 40 m',
    near(q[0].dpu, 16.6667, 1e-3) && near(q[0].dph, (60 / 3.6) ** 2 / (2 * 0.7 * 9.8), 1e-9) && near(q[0].d, 36.914, 2e-3) && near(q[1], 4, 1e-12) && near(q[2], 35.43, 0.01) && near(q[3], 33.333, 1e-3) && near(q[4].s, q[0].d, 0.02) && q[4].hit === false, q); }
  { const q = g.mo; ok('Mặt Trăng: tuổi 7,4 ngày sáng 50 % (thượng huyền), 14,8 ngày 100 % (Trăng tròn), 0 ngày Trăng mới; β = −5,1° khi lệch nút 90° (không nhật thực); thẳng hàng β = 0 → nhật thực, Trăng tròn β = 0,5° → nguyệt thực; triều cường 1,46, triều kém 0,54; một năm có ≥ 1 nhật thực và ≥ 1 nguyệt thực; quỹ đạo không nghiêng → tháng nào cũng có (≥ 12 lần mỗi loại)',
    near(q[0], 0.5, 1e-9) && near(q[1], 1, 1e-9) && q[2] === 'Trăng thượng huyền' && q[3] === 'Trăng tròn' && q[4] === 'Trăng mới (không trăng)' && near(q[5], -5.1, 1e-9) && q[6] === 'nhat' && q[7] === 'nguyet' && q[8] === '' && near(q[9], 1.46, 1e-12) && near(q[10], 0.54, 1e-12) && q[11].nN >= 1 && q[11].nG >= 1 && q[11].nN <= 4 && q[12].nN >= 12 && q[12].nG >= 12, q.slice(5).map((x) => (x && x.nN != null ? [x.nN, x.nG] : x))); }
  { const q = g.tx; ok('Trao đổi nước: áp suất hơi bão hòa 25 °C 3,168 kPa, 28 °C 3,780 kPa; 800 µmol, 60 %, 28 °C, đất ẩm → khí khổng mở 80 %, E = 4,84 mmol/(m²·s), 313 g/m² mỗi giờ; ban đêm, không khí ẩm 95 % → khí khổng đóng, ứ giọt; đất khô → mở 12 %; độ ẩm 90 % chỉ bằng 0,2 lần ở 50 %; gió mạnh ×1,6',
    near(q[0], 3.1678, 1e-3) && near(q[1], 3.7799, 1e-3) && near(q[2].op, 80, 1e-9) && near(q[2].E, 0.324 * 0.6108 * Math.exp(17.27 * 28 / 265.3) * 0.4 / 101.3 * 1000, 0.01) && near(q[2].W, q[2].E * 64.8, 1e-9) && q[3].op === 0 && q[3].gut === true && near(q[4], 12, 1e-9) && near(q[5], 0.2, 1e-9) && near(q[6], 1.6, 1e-12), q); }

  // ---- Danh mục, mở 7 mục ----
  let r = await p.evaluate((ids) => ({ tach: !!MP_CAT.groups.khtn, n: MOPHONG.items.length, has: ids.every((id) => MPS2.has(id)), yc: ids.map((id) => (MOPHONG.ycOf(MOPHONG.items.find((x) => x.id === id)) || { y: [] }).y.length), pg: ids.every((id) => !/tr\. \d/.test((MOPHONG.ycOf(MOPHONG.items.find((x) => x.id === id)) || {}).c || '')) }), NEW);
  check('Danh mục 91 mục (132 khi tách theo lớp); 7 mục đợt 3 trên khung mới, mỗi mục có yêu cầu cần đạt, nguồn chỉ ghi môn – lớp, không ghi số trang (phiên bản 124)', r.n === (r.tach ? 132 : 91) && r.has && r.yc.every((x) => x >= 1) && r.pg, JSON.stringify(r));
  const all = await p.evaluate(async (ids) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const out = [];
    for (const id of ids) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(60);
      const z = [1, 2, 3, 4, 5, 6, 7, 9].every((i) => !!document.querySelector('#mpZ' + i)); document.querySelector('#mp2Scr [data-k=exp]').click(); await w(30);
      const card = document.querySelector('#mpZ6').textContent.length > 10; document.querySelector('#mp2Scr [data-k=app]')?.click(); await w(30); const app = !!document.querySelector('#mpZ7 input[name=mpApp]') && !!document.querySelector('#mpZ5 table');
      document.querySelector('#mp2Scr [data-k=obs]').click(); await w(20);
      const CH = { 'ly.co.toc-do-phanh': 'k7', 'sinh.tdc.trao-doi-nuoc': 'k7', 'hoa.td.acid-base-dien-li': 'k8' }[id], chuyen = MP_CAT.groups.khtn && CH && !MPS2.REG[id].apply && !!MPS2.REG[id + '-' + CH].apply; /* tách theo lớp: màn Vận dụng chuyển sang bài lớp dưới, đặc tả mục 5 */
      out.push({ id, z, card, app: app || !!chuyen, q: document.querySelector('#mpZ1 .mp2-q').textContent.trim().endsWith('?'), ex: document.querySelectorAll('#mpZ7 p').length, lim: document.querySelectorAll('#mpZ9 li').length, poe: (MPS2.REG[id].poe || []).length }); }
    return out; }, NEW);
  check('7 mục mở được: đủ vùng, câu hỏi hiện tượng, thẻ mô hình, câu giải thích, giả thiết, Dự đoán trước, Vận dụng có bảng số liệu và câu hỏi', all.every((o) => o.z && o.q && o.card && o.ex >= 1 && o.lim >= 2 && o.poe >= 1 && o.app), JSON.stringify(all.filter((o) => !(o.z && o.q && o.card && o.ex >= 1 && o.lim >= 2 && o.poe >= 1 && o.app))));
  // ---- mức lớp ----
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)), out = {};
    /* tách theo lớp: dung chọn bài của lớp đó, không còn ô Mức */ const lvl = async (id, lv) => { MOPHONG.openItem(MOPHONG.dung(id, { lv })); await w(50); const s = document.querySelector('#mp2Lv'); if (s) { s.value = lv; s.dispatchEvent(new Event('change', { bubbles: true })); } await w(40); };
    await lvl('ly.truong.cam-ung-dien-tu', 'K9'); document.querySelector('#mpRun').click(); await w(500); out.k9 = document.querySelector('#mpZ7').textContent;
    await lvl('ly.truong.cam-ung-dien-tu', 'VL12'); document.querySelector('#mpRun').click(); await w(500); out.v12 = document.querySelector('#mpZ7').textContent;
    await lvl('ly.co.toc-do-phanh', 'VL10'); out.gv = MPS2.state.sim.graph(MPS2.state.st, MPS2.state.p, [], { k: 'VL10' }).ylab; await lvl('ly.co.toc-do-phanh', 'K7'); out.gk = MPS2.state.sim.graph(MPS2.state.st, MPS2.state.p, [], { k: 'K7' }).ylab;
    out.tach = !!MP_CAT.groups.khtn; await lvl('ly.tv.trang-nhat-nguyet-thuc', 'K6'); out.k6 = document.querySelector('#mpZ7').textContent;
    return out; });
  check('Mức lớp: cảm ứng ở KHTN 9 nói “số đường sức từ” (không dùng từ thông, Lenz), ở Vật lí 12 nói định luật Lenz; phanh: KHTN 7 đồ thị quãng đường – thời gian, Vật lí 10 đồ thị vận tốc – thời gian; Mặt Trăng ở KHTN 6 nói Mặt Trời mọc, lặn',
    /đường sức/.test(r.k9) && !/Lenz|từ thông/.test(r.k9) && /Lenz/.test(r.v12) && /Vận tốc/.test(r.gv) && /Quãng đường/.test(r.gk) && (r.tach ? /phản xạ ánh sáng Mặt Trời/ : /mọc ở phía đông/).test(r.k6) /* tách: bài KHTN 6 chỉ giải thích hình dạng Mặt Trăng, đặc tả bài 84 */, JSON.stringify(r).slice(0, 2600));
  // ---- chuẩn độ: đường cong pH là mở rộng ----
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'hoa.td.chuan-do-ph')); await w(80);
    return { ext: (document.querySelector('#mpZ5 .mp2-gext') || {}).textContent || '', lim: document.querySelector('#mpZ9').textContent }; });
  check('Chuẩn độ – pH: phía trên đồ thị có nhãn “Mở rộng” và lời ghi đường cong không có trong chương trình Hóa học 11; giả thiết không còn ghi chú nội bộ', /^Mở rộng/.test(r.ext) && /Hóa học 11/.test(r.ext) && /nội dung mở rộng/.test(r.lim) && !/đính chính/.test(r.lim), JSON.stringify(r));
  check('Không có lỗi JavaScript (1 366 px)', errs.length === 0, errs.slice(0, 3).join(' | '));
  await p.close();
  // ---- English, tối, 400 px ----
  p = await open({ width: 1366, height: 900 }, { 'phs.lang': '"en"', 'phs.theme': '"dark"' });
  r = await p.evaluate(async (ids) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const left = [];
    for (const id of ids.concat(['hoa.td.chuan-do-ph'])) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(80); const tx = id === 'hoa.td.chuan-do-ph' ? Array.from(document.querySelectorAll('#mpZ5 .mp2-gext')).map((x) => x.textContent) : [document.querySelector('#mpZ1 .mp2-q').textContent, document.querySelector('#mp2Title').textContent].concat(Array.from(document.querySelectorAll('#mpZ7 p,#mpZ9 li,#mpZ4 label > span,#mpZ5 .mp2-gext,#mpZ1 .mp2-yc')).map((x) => x.textContent));
      tx.forEach((t) => { if (/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t)) left.push(id + ': ' + t.slice(0, 60)); }); }
    return { left, bg: getComputedStyle(document.body).backgroundColor }; }, NEW);
  check('English: câu hỏi, tên mục, yêu cầu cần đạt, giải thích, giả thiết, nhãn tham số của 7 mục (và nhãn Mở rộng của chuẩn độ) đều có bản dịch', r.left.length === 0, r.left.slice(0, 5).join(' | '));
  check('Giao diện tối', Number((r.bg.match(/\d+/) || [255])[0]) < 60, r.bg);
  await p.close();
  p = await open({ width: 400, height: 860 });
  r = await p.evaluate(async (ids) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const bad = []; for (const id of ids) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(60); if (document.documentElement.scrollWidth > 401) bad.push(id + ' ' + document.documentElement.scrollWidth); } return bad; }, NEW);
  check('400 px: 7 mục không cuộn ngang', r.length === 0, r.join());
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} mục đạt`); process.exit(n === results.length ? 0 : 1);
})();
