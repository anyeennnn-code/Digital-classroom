// Giai đoạn 6, đợt 4 (phiên bản 100): phần còn thiếu của các lõi – dẫn nhiệt, đối lưu, bức xạ nhiệt (KHTN 8), liên kết ion – cộng hóa trị (KHTN 7, Hóa học 10),
// acid – base – thang pH – sự điện li (KHTN 8, Hóa học 11), phiên mã – dịch mã (KHTN 9, Sinh học 12).
// Ca vàng tính tay (≥ 5 mỗi mục), mở cả 6 mục, mức lớp, English, tối, 400 px. Chạy trong plat: node tests/t_gd6e.js
const { chromium } = require('playwright'); const path = require('path');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const URL = 'file://' + path.resolve('dist/index.html');
const near = (a, b, t) => a != null && Math.abs(a - b) <= t;
const NEW = ['ly.nhiet.dan-nhiet', 'ly.nhiet.doi-luu', 'ly.nhiet.buc-xa', 'hoa.nt.lien-ket', 'hoa.td.acid-base-dien-li', 'sinh.dt.phien-ma-dich-ma'];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, init) => { const p = await b.newPage({ viewport: vp }); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { localStorage.clear(); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1, notemath: true, 'mo-phong': true })); }, init || {});
    await p.goto(URL + '#mo-phong'); await p.waitForTimeout(1500); return p; };
  let p = await open({ width: 1366, height: 900 });
  const g = await p.evaluate(() => { const A = MPS2.KM4, r = (id, q, u) => MPS2.run(id, q, u == null ? -1 : u, 1), o = {};
    o.dn = [A.erfc(0), A.erfc(1), A.erfc(0.5951), A.Trod('cu', 0, 5), A.Trod('cu', 0.1, 0), A.tmelt('cu', 0.05), A.tmelt('thep', 0.05) / A.tmelt('cu', 0.05), A.tmelt('cu', 0.1) / A.tmelt('cu', 0.05), A.Trod('cu', 2 * Math.sqrt(1.11e-4 * 600), 10), r('ly.nhiet.dan-nhiet', { mat: 'cu' }, 30000).d, r('ly.nhiet.dan-nhiet', { mat: 'go' }, 30000).d];
    o.dl = [A.dl('duoi', 1000, 5), A.dl('tren', 1000, 5), A.dl('tren', 500, 1), A.dl('duoi', 2000, 0), r('ly.nhiet.doi-luu', { vt: 'duoi', P: 1000 }, 5000).d];
    o.bx = [A.bx('den', 'co', 1e9).Teq, A.bx('den', 'khong', 1e9).Teq, A.bx('trang', 'co', 1e9).Teq, A.bx('trang', 'khong', 1e9).Teq, A.bx('den', 'co', 10).T, A.bx('den', 'co', 0).T, r('ly.nhiet.buc-xa', { mau: 'den', kinh: 'co' }, 60000).d];
    o.lk = ['NaCl', 'MgO', 'HCl', 'H2', 'N2', 'O2', 'H2O', 'NH3', 'CH4'].map((k) => A.lk(k));
    o.lkd = [r('hoa.nt.lien-ket', { s: 'NaCl' }).d.kind, r('hoa.nt.lien-ket', { s: 'HCl' }).d.kind, r('hoa.nt.lien-ket', { s: 'N2' }).d.sp];
    o.ab = [A.ab('hcl', 0.1), A.ab('naoh', 0.01), A.ab('ch3cooh', 0.1), A.ab('nh3', 0.1), A.ab('nacl', 0.1), A.ab('duong', 0.1), A.ab('nuoc', 0.1), A.ab('hcl', 0.001), r('hoa.td.acid-base-dien-li', { k: 'naoh', C: 0.01 }).d.loai];
    const tl = (m) => A.translate(A.mrna(A.gene(m)));
    o.pm = [A.mrna(A.gene('khong')), tl('khong'), tl('tn'), tl('tt'), tl('kt'), tl('mat'), tl('them'), A.comp('ATG'), A.codon('AUG'), A.codon('UGA'), r('sinh.dt.phien-ma-dich-ma', { m: 'khong' }, 100000).d.naa, r('sinh.dt.phien-ma-dich-ma', { m: 'khong' }).d.naa];
    return o; });
  const ok = (n, c, d) => check(n, !!c, d === undefined ? '' : JSON.stringify(d).slice(0, 400));
  { const q = g.dn; ok('Dẫn nhiệt: erfc(0) = 1, erfc(1) = 0,1573, erfc(0,5951) = 0,4 (sáp 55 °C); đầu nóng 100 °C, chưa đun 25 °C; viên sáp 5 cm trên thanh đồng chảy sau 0,265 phút; thép chậm 9,25 lần; cách xa gấp đôi chậm 4 lần; x = 2√(αt) → 36,80 °C; 30 phút: đồng chảy cả 5 viên, gỗ không viên nào',
    near(q[0], 1, 1e-6) && near(q[1], 0.157299, 1e-6) && near(q[2], 0.4, 1e-4) && near(q[3], 100, 1e-4) && q[4] === 25 && near(q[5], 0.26498, 1e-4) && near(q[6], 9.25, 1e-9) && near(q[7], 4, 1e-9) && near(q[8], 25 + 75 * 0.157299, 1e-3) && q[9].n === 5 && q[10].n === 0, q); }
  { const q = g.dl; ok('Đối lưu: 1 kg nước, 1 000 W, 5 phút đun ở đáy → cả nồi 96,43 °C (Q = mcΔt); đun ở trên → lớp trên 100 °C, lớp dưới 28 °C; 500 W, 1 phút ở trên → 53,57 °C; chưa đun 25 °C; mô phỏng 5 phút khớp công thức',
    near(q[0].Ttr, 25 + 300000 / 4200, 1e-9) && q[0].Ttr === q[0].Tdu && q[1].Ttr === 100 && near(q[1].Tdu, 28, 1e-9) && near(q[2].Ttr, 25 + 30000 / 1050, 1e-9) && q[3].Ttr === 25 && near(q[4].Ttr, q[0].Ttr, 0.01) && near(q[4].dT, 0, 1e-9), q); }
  { const q = g.bx; ok('Bức xạ (mô hình): nhiệt độ ổn định đen có kính 77,5 °C, đen không kính 52,8 °C, trắng có kính 40 °C, trắng không kính 34,8 °C; sau 10 phút (một hằng số thời gian) 60,03 °C; ban đầu 30 °C; mô phỏng 60 phút gần 77,5 °C',
    near(q[0], 77.5, 1e-9) && near(q[1], 52.8, 1e-9) && near(q[2], 40, 1e-9) && near(q[3], 34.8, 1e-9) && near(q[4], 30 + 47.5 * (1 - Math.exp(-1)), 1e-9) && q[5] === 30 && near(q[6].T, 30 + 47.5 * (1 - Math.exp(-6)), 0.01), q); }
  { const q = g.lk; ok('Liên kết: NaCl Δχ = 2,23 ion, nhường 1 e; MgO 2,13 ion, 2 e; HCl 0,96 có cực; H₂ 0 không cực; N₂ 3 cặp, 1 σ + 2 π; O₂ 1 σ + 1 π; H₂O 2 σ, liên kết hydrogen; NH₃ 0,84 có cực; CH₄ 0,35 không cực; nhiệt độ sôi NaCl 1 465 °C > H₂O 100 °C > HCl −85 °C',
    near(q[0].dEN, 2.23, 1e-9) && q[0].type === 'ion' && q[0].tr === 1 && near(q[1].dEN, 2.13, 1e-9) && q[1].tr === 2 && near(q[2].dEN, 0.96, 1e-9) && q[2].type === 'phancuc' && q[3].dEN === 0 && q[3].type === 'kpc' && q[4].pairs === 3 && q[4].sig === 1 && q[4].pi === 2 && q[5].sig === 1 && q[5].pi === 1 && q[6].sig === 2 && q[6].pi === 0 && q[6].hb && near(q[7].dEN, 0.84, 1e-9) && q[7].type === 'phancuc' && near(q[8].dEN, 0.35, 1e-9) && q[8].type === 'kpc' && q[0].bp > q[6].bp && q[6].bp > q[2].bp && g.lkd[0] === 'Liên kết ion' && g.lkd[1] === 'Cộng hóa trị có cực' && g.lkd[2] === '1 σ, 2 π', [q, g.lkd]); }
  { const q = g.ab; ok('Acid – base: HCl 0,1 M pH 1, α 100 %; NaOH 0,01 M pH 12; CH₃COOH 0,1 M pH 2,88, α 1,31 %; NH₃ 0,1 M pH 11,12; NaCl pH 7 nhưng dẫn điện 1,26; đường và nước cất không dẫn điện; HCl 0,001 M pH 3; NaOH là base',
    near(q[0].pH, 1, 1e-9) && q[0].alpha === 1 && near(q[1].pH, 12, 1e-9) && near(q[2].pH, 2.8814, 1e-3) && near(q[2].alpha, 0.013142, 1e-5) && near(q[3].pH, 11.1247, 1e-3) && near(q[4].pH, 7, 1e-9) && near(q[4].kap, 1.26, 1e-9) && q[5].kap === 0 && q[6].kap === 0 && near(q[7].pH, 3, 1e-9) && q[0].kap > 10 * q[2].kap && q[8] === 'Base', q); }
  { const q = g.pm; ok('Phiên mã – dịch mã: mRNA AUGGCUAAAGGCUUUCCGUGGUAA → Met–Ala–Lys–Gly–Phe–Pro–Trp (7 amino acid, gặp UAA dừng); GCU → GCC vẫn 7, không đổi; AAA → AGA: Lys → Arg; AAA → UAA: chỉ còn Met–Ala; mất một cặp: Met–Val–Lys–Ala–Phe–Arg–Gly, không gặp bộ ba kết thúc; thêm một cặp: Met–Gly rồi dừng; ATG bổ sung TAC; AUG = Met, UGA kết thúc; chạy hết 7 amino acid, chưa chạy 0',
    q[0] === 'AUGGCUAAAGGCUUUCCGUGGUAA' && q[1].aa.join('-') === 'Met-Ala-Lys-Gly-Phe-Pro-Trp' && q[1].stop && q[2].aa.join('-') === q[1].aa.join('-') && q[3].aa.join('-') === 'Met-Ala-Arg-Gly-Phe-Pro-Trp' && q[4].aa.join('-') === 'Met-Ala' && q[5].aa.join('-') === 'Met-Val-Lys-Ala-Phe-Arg-Gly' && !q[5].stop && q[6].aa.join('-') === 'Met-Gly' && q[6].stop && q[7] === 'TAC' && q[8] === 'M' && q[9] === '*' && q[10] === 7 && q[11] === 0, q); }

  // ---- Danh mục, mở 6 mục ----
  let r = await p.evaluate((ids) => ({ tach: !!MP_CAT.groups.khtn, n: MOPHONG.items.length, has: ids.every((id) => MPS2.has(id)), yc: ids.map((id) => (MOPHONG.ycOf(MOPHONG.items.find((x) => x.id === id)) || { y: [] }).y.length), pg: ids.every((id) => !/tr\. \d/.test((MOPHONG.ycOf(MOPHONG.items.find((x) => x.id === id)) || {}).c || '')) }), NEW);
  check('Danh mục 91 mục (132 khi tách theo lớp); 6 mục đợt 4 trên khung mới, mỗi mục có yêu cầu cần đạt, nguồn chỉ ghi môn – lớp, không ghi số trang (phiên bản 124)', r.n === (r.tach ? 132 : 91) && r.has && r.yc.every((x) => x >= 1) && r.pg, JSON.stringify(r));
  const all = await p.evaluate(async (ids) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const out = [];
    for (const id of ids) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(60);
      const z = [1, 2, 3, 4, 5, 6, 7, 9].every((i) => !!document.querySelector('#mpZ' + i)); document.querySelector('#mp2Scr [data-k=exp]').click(); await w(30);
      const card = document.querySelector('#mpZ6').textContent.length > 10; document.querySelector('#mp2Scr [data-k=app]')?.click(); await w(30); const app = !!document.querySelector('#mpZ7 input[name=mpApp]') && !!document.querySelector('#mpZ5 table');
      document.querySelector('#mp2Scr [data-k=obs]').click(); await w(20);
      const CH = { 'ly.co.toc-do-phanh': 'k7', 'sinh.tdc.trao-doi-nuoc': 'k7', 'hoa.td.acid-base-dien-li': 'k8' }[id], chuyen = MP_CAT.groups.khtn && CH && !MPS2.REG[id].apply && !!MPS2.REG[id + '-' + CH].apply; /* tách theo lớp: màn Vận dụng chuyển sang bài lớp dưới, đặc tả mục 5 */
      out.push({ id, z, card, app: app || !!chuyen, q: document.querySelector('#mpZ1 .mp2-q').textContent.trim().endsWith('?'), ex: document.querySelectorAll('#mpZ7 p').length, lim: document.querySelectorAll('#mpZ9 li').length, poe: (MPS2.REG[id].poe || []).length }); }
    return out; }, NEW);
  check('6 mục mở được: đủ vùng, câu hỏi hiện tượng, thẻ mô hình, câu giải thích, giả thiết, Dự đoán trước, Vận dụng có bảng số liệu và câu hỏi', all.every((o) => o.z && o.q && o.card && o.ex >= 1 && o.lim >= 2 && o.poe >= 1 && o.app), JSON.stringify(all.filter((o) => !(o.z && o.q && o.card && o.ex >= 1 && o.lim >= 2 && o.poe >= 1 && o.app))));
  // ---- mức lớp, giai đoạn ----
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)), out = {};
    /* tách theo lớp: dung chọn bài của lớp đó, không còn ô Mức */ const lvl = async (id, lv, pr) => { MOPHONG.openItem(MOPHONG.dung(id, { lv })); await w(50); if (pr) { Object.assign(MPS2.state.p, pr); } const s = document.querySelector('#mp2Lv'); if (s) { s.value = lv; s.dispatchEvent(new Event('change', { bubbles: true })); } await w(40); };
    const fin = async () => { for (let i = 0; i < 6; i++) { document.querySelector('#mpStep').click(); await w(20); } return document.querySelector('#mpZ7').textContent; };
    await lvl('hoa.nt.lien-ket', 'K7'); out.k7 = await fin(); await lvl('hoa.nt.lien-ket', 'H10', { s: 'N2' }); out.h10 = await fin();
    await lvl('hoa.td.acid-base-dien-li', 'K8'); out.k8 = document.querySelector('#mpZ7').textContent + document.querySelector('#mpZ6').textContent;
    await lvl('hoa.td.acid-base-dien-li', 'H11'); out.h11 = document.querySelector('#mpZ7').textContent + document.querySelector('#mpZ6').textContent;
    await lvl('sinh.dt.phien-ma-dich-ma', 'K9'); out.st = document.querySelector('#mpStages') ? document.querySelectorAll('#mpStages li').length : 0; out.k9 = await fin(); out.k9pp = MPS2.state.sim.model.derived(MPS2.state.st, MPS2.state.p).pp;
    await lvl('sinh.dt.phien-ma-dich-ma', 'S12', { m: 'mat' }); out.s12 = await fin();
    return out; });
  check('Mức lớp: liên kết ở KHTN 7 không nói σ, π, ở Hóa học 10 nói Δχ, σ, π và nhiệt độ sôi; acid ở KHTN 8 không nói điện li, ở Hóa học 11 nói chất điện li yếu, α, pH = −lg[H⁺]; phiên mã 5 giai đoạn, “Giai đoạn tiếp” tới cuối ra Met–Ala–Lys–Gly–Phe–Pro–Trp; Sinh học 12 giải thích đột biến dịch khung',
    !/σ/.test(r.k7) && /nhường 1 electron/.test(r.k7) && /1 liên kết σ và 2 liên kết π/.test(r.h10) && /Δχ/.test(r.h10) && /nhiệt độ sôi/.test(r.h10) && !/điện li/.test(r.k8) && /điện li yếu/.test(r.h11) && /Brønsted/.test(r.h11) && r.st === 5 && r.k9pp === 'Met–Ala–Lys–Gly–Phe–Pro–Trp' && /dịch khung/.test(r.s12), JSON.stringify(r).slice(0, 3000));
  r = await p.evaluate(async (ids) => { const w = (t) => new Promise((o) => setTimeout(o, t)); for (const id of ids) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(40); document.querySelectorAll('#mp2Reps input[type=checkbox]').forEach((x) => { if (!x.checked) x.click(); }); const rb = document.querySelector('#mpRun'); if (rb) { rb.click(); await w(400); rb.click(); } await w(40); } return (PHS.errors('mophonghientuong') || []).map((e) => String(e.msg || e.message || e).slice(0, 120)); }, NEW);
  check('Vẽ cả hai sân khấu của 6 mục khi chạy: sổ lỗi PHS không ghi lỗi nào', r.length === 0, r.slice(0, 3).join(' | '));
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); for (const it of MOPHONG.items) { MOPHONG.openItem(it); await w(30); document.querySelectorAll('#mp2Reps input[type=checkbox]').forEach((x) => { if (!x.checked) x.click(); }); const rb = document.querySelector('#mpRun'); if (rb && rb.offsetParent) { rb.click(); await w(200); rb.click(); } await w(20); } return (PHS.errors('mophonghientuong') || []).map((e) => e.where + ': ' + e.msg); });
  check('Cả 91 mục: bật mọi cấp biểu diễn, chạy rồi dừng – sổ lỗi PHS không ghi lỗi vẽ, lỗi đồ thị nào (sửa đồ thị quang hợp, trao đổi nước)', r.length === 0, r.slice(0, 3).join(' | '));
  check('Không có lỗi JavaScript (1 366 px)', errs.length === 0, errs.slice(0, 3).join(' | '));
  await p.close();
  // ---- English, tối, 400 px ----
  p = await open({ width: 1366, height: 900 }, { 'phs.lang': '"en"', 'phs.theme': '"dark"' });
  r = await p.evaluate(async (ids) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const left = [];
    for (const id of ids) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(80); for (let i = 0; i < 3; i++) { const sb = document.querySelector('#mpStep'); if (sb) sb.click(); await w(20); }
      const tx = [document.querySelector('#mpZ1 .mp2-q').textContent, document.querySelector('#mp2Title').textContent].concat(Array.from(document.querySelectorAll('#mpZ7 p,#mpZ9 li,#mpZ4 label > span,#mpZ4 option,#mpZ5 .mp2-gext,#mpZ1 .mp2-yc,#mpZ6 p')).map((x) => x.textContent));
      tx.forEach((t) => { if (/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t)) left.push(id + ': ' + t.slice(0, 70)); }); }
    return { left, bg: getComputedStyle(document.body).backgroundColor }; }, NEW);
  check('English: câu hỏi, tên mục, yêu cầu cần đạt, giải thích, thẻ mô hình, giả thiết, nhãn và lựa chọn tham số của 6 mục đều có bản dịch', r.left.length === 0, r.left.slice(0, 8).join(' | '));
  check('Giao diện tối', Number((r.bg.match(/\d+/) || [255])[0]) < 60, r.bg);
  await p.close();
  p = await open({ width: 400, height: 860 });
  r = await p.evaluate(async (ids) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const bad = []; for (const id of ids) { MOPHONG.openItem(MOPHONG.items.find((x) => x.id === id)); await w(60); if (document.documentElement.scrollWidth > 401) bad.push(id + ' ' + document.documentElement.scrollWidth); } return bad; }, NEW);
  check('400 px: 6 mục không cuộn ngang', r.length === 0, r.join());
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} mục đạt`); process.exit(n === results.length ? 0 : 1);
})();
