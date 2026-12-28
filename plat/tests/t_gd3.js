// Giai đoạn 3 kế hoạch tách hai phân hệ – lõi đo lường Thí nghiệm ảo: dụng cụ đo (GHĐ, ĐCNN, nhiễu, vượt thang, hỏng), nhiễu tất định theo mã máy,
// mở lại bài ra đúng chuỗi số cũ, mức theo cấp học, sổ thí nghiệm (cột lần đo, cột tính tự gõ, đồ thị chọn trục, vùng khớp, Sao chép bảng),
// áp dụng cho mạch điện, chuẩn độ, pha dung dịch, khối lượng riêng; không có nút / tin nhắn bitex khi cờ tắt. Chạy trong plat: node tests/t_gd3.js
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const DIST = path.resolve('dist');
const srv = http.createServer((q, r) => { const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0].split('#')[0]) || '/index.html'); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const URL = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await chromium.launch(); const errs = [], bitex = [];
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (/bitex/i.test(m.text())) bitex.push(m.text()); });
  await p.addInitScript(() => { /* phiên bản 111: các liên kết sang ToánPad, Giả lập máy tính mặc định bật; kiểm thử này kiểm “tắt cờ thì không có dấu vết” nên tắt mọi cờ (t_lienket.js kiểm khi bật) */ window.PHS_FLAGS={mophong_toanpad:false,mophong_casio:false,thinghiem_toanpad:false,thinghiem_casio:false,stem_toanpad:false}; localStorage.setItem('phs.tour.seen', JSON.stringify({ 'thi-nghiem': true })); localStorage.setItem('phs.lab.device', '"maykiemthu01"'); window.addEventListener('message', (e) => { if (e.data && e.data.bitex) window.__bitex = (window.__bitex || 0) + 1; }); });
  await p.goto(URL + '#thi-nghiem'); await p.waitForTimeout(1500);
  const open = (subj, name) => p.evaluate(([subj, name]) => { const sb = document.querySelector(`#bdSubj [data-k=${subj}]`); if (sb.getAttribute('aria-selected') !== 'true') sb.click(); const i = BENCH.def(subj).templates.findIndex((t) => t[0].indexOf(name) === 0); BENCH.loadTpl(i); return i; }, [subj, name]);

  // ---- bộ tính công thức, thống kê ----
  let r = await p.evaluate(() => ({ a: NOTEBOOK.evalExpr('U/I*1000', { U: 2, I: 100 }), b: NOTEBOOK.evalExpr('2U^2 + sqrt(9) - (1,5)', { U: 3 }), c: NOTEBOOK.evalExpr('0.1*V/10', { V: 12.5 }), d: (() => { try { NOTEBOOK.evalExpr('U+X', { U: 1 }); return 'ok'; } catch (e) { return e.message; } })(), e: NOTEBOOK.evalExpr('m/(V2-V1)', { m: 54, V1: 50, V2: 70 }), st: MEAS.stats([1, 2, 3], 0.5), f: NOTEBOOK.fit([[0, 1], [1, 3], [2, 5]]) }));
  check('Bộ tính công thức của cột tính: tên cột, phép nhân ngầm, ^, sqrt, dấu phẩy thập phân, báo tên chưa có', r.a === 20 && r.b === 19.5 && Math.abs(r.c - 0.125) < 1e-12 && r.d === 'name:X' && r.e === 2.7, JSON.stringify(r));
  check('Thống kê lần đo (trung bình, Δ = sai số ngẫu nhiên + dụng cụ, độ lặp lại) và khớp đường thẳng', r.st.mean === 2 && Math.abs(r.st.delta - (2 / 3 + 0.5)) < 1e-12 && r.st.spread === 2 && Math.abs(r.f.a - 1) < 1e-12 && Math.abs(r.f.b - 2) < 1e-12, JSON.stringify(r));
  r = await p.evaluate(() => [['-x^2', { x: 3 }], ['-2^2', {}], ['2^-1', {}], ['2^3^2', {}], ['1-x^2', { x: 3 }], ['2x^2', { x: 3 }], ['2*-x', { x: 3 }], ['(-x)^2', { x: 3 }]].map((c) => NOTEBOOK.evalExpr(c[0], c[1])));
  check('Cột tính: lũy thừa tính trước dấu trừ đứng đầu (-x^2 = −9, -2^2 = −4), số mũ âm, ^ kết hợp phải', JSON.stringify(r) === JSON.stringify([-9, -4, 0.5, 512, -8, 18, -6, 9]), JSON.stringify(r));

  // ---- dụng cụ đo ----
  r = await p.evaluate(() => { const s = { bench: 'z', x: { title_z: 'Bài thử' } }, A = { range: [0, 0.6], unit: 'A', div: 0.02, overrange: 'damage' }, o = { p: {} };
    const reads = []; for (let i = 0; i < 6; i++) { reads.push(MEAS.read(A, 0.3137, { s, key: 'a', kind: 'ammeter' }).v); MEAS.tick(s); }
    const s2 = { bench: 'z', x: { title_z: 'Bài thử' } }, again = []; for (let i = 0; i < 6; i++) { again.push(MEAS.read(A, 0.3137, { s: s2, key: 'a', kind: 'ammeter' }).v); MEAS.tick(s2); }
    const over = MEAS.read(A, 0.9, { s, key: 'a', kind: 'ammeter' }), dmg = MEAS.read(A, 1.5, { s, key: 'a', kind: 'ammeter', o }), after = MEAS.read(A, 0.1, { s, key: 'a', kind: 'ammeter', o });
    const OL = MEAS.read({ range: [0, 200], unit: 'g', div: 0.01, overrange: 'OL' }, 250, { s, key: 'b' });
    const q = { bench: 'z', x: { title_z: 'Bài thử', quiet_z: 1 } }, qv = []; for (let i = 0; i < 4; i++) { qv.push(MEAS.read({ range: [0, 10], unit: 'V', div: 0.1 }, 3.14, { s: q, key: 'v', kind: 'vv' }).v); MEAS.tick(q); }
    return { reads, again, over, dmg, damaged: o.p.damaged, after, OL: OL.text, qv }; });
  check('Số chỉ làm tròn theo ĐCNN (0,02 A) và nằm trong GHĐ', r.reads.every((v) => Math.abs(v / 0.02 - Math.round(v / 0.02)) < 1e-9 && v >= 0 && v <= 0.6), JSON.stringify(r.reads));
  check('Hai lần đo cùng điều kiện cho số khác nhau trong giới hạn nhiễu (lệch ≤ 3 ĐCNN)', new Set(r.reads).size > 1 && r.reads.every((v) => Math.abs(v - 0.3137) <= 0.06 + 1e-9), JSON.stringify(r.reads));
  check('Cùng mã máy, cùng bài: đo lại từ đầu ra đúng chuỗi số cũ', JSON.stringify(r.reads) === JSON.stringify(r.again), JSON.stringify(r.again));
  check('Vượt GHĐ: kim chạm đầu thang; quá 2 lần GHĐ: hỏng (đứt cầu chì) và đọc “Hỏng” tới khi sửa; màn số báo OL', r.over.over && r.over.v === 0.6 && r.dmg.damaged && r.damaged && r.after.damaged && r.after.text === 'Hỏng' && r.OL === 'OL', JSON.stringify([r.over, r.dmg, r.after, r.OL]));
  check('Chế độ Làm quen dụng cụ: tắt nhiễu, các lần đọc giống nhau (vẫn làm tròn theo ĐCNN)', new Set(r.qv).size === 1 && Math.abs(r.qv[0] - 3.1) < 0.11, JSON.stringify(r.qv));
  r = await p.evaluate(() => ({ k6: MEAS.level('ly', 'Đo khối lượng riêng bằng cân và bình chia độ'), boyle: MEAS.level('ly', 'Định luật Boyle (nhiệt độ không đổi)'), hoa: MEAS.level('hoa', 'Chuẩn độ dung dịch NaOH bằng dung dịch HCl'), sinh: MEAS.level('sinh', 'Đo huyết áp và nhịp tim') }));
  check('Mức theo cấp học: Vật lí THPT → trung bình ± Δ; Hóa học, Sinh học → độ lặp lại; KHTN → trung bình (không Δ)', r.boyle === 'thpt' && r.hoa === 'lap' && r.sinh === 'lap' && ['k79', 'k6'].includes(r.k6), JSON.stringify(r));

  // ---- mạch điện ----
  await open('ly', 'Đường đặc trưng I – U của đèn sợi đốt'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const out = document.getElementById('bdOut').innerText; return { out, hasP: /\bP\b.*W/.test(out), meters: Array.from(document.querySelectorAll('#bdOut table')).some((t) => /Dụng cụ.*Thang đo.*Số chỉ/s.test(t.innerText)) }; });
  check('Bàn mạch điện: bảng số liệu chỉ có số chỉ của ampe kế, vôn kế (thang đo, số chỉ), không còn U, I, P của mọi thiết bị', r.meters && !/Bóng đèn.*W\b/.test(r.out) && !/Thiết bị\s+U\s+I\s+P/.test(r.out), r.out.slice(0, 300));
  const rec3 = async () => { for (const E of [0.8, 1.4, 2]) { await p.evaluate((E) => { const s = BENCH.S(); s.items.find((o) => o.t === 'dcsrc').p.E = E; BENCH.change(); }, E); await p.click('#msRec'); await p.waitForTimeout(80); } };
  await rec3();
  r = await p.evaluate(() => { const d = NOTEBOOK.state(BENCH.S(), 'ms_dien'); const th = Array.from(document.querySelectorAll('#bdOut .nbt th')).map((x) => x.textContent); return { n: d.rows.length, rows: d.rows, th, sum: Array.from(document.querySelectorAll('#bdOut .nbsum td:first-child')).map((x) => x.textContent) }; });
  check('Ghi số đo 3 lần: sổ có cột Lần đo, U (V), I (mA); không có cột R = U/I tính sẵn; đường đặc trưng (mỗi lần một điều kiện) không có dòng trung bình', r.n === 3 && r.th.join('|').startsWith('Lần đo|U (V)|I (mA)') && !/R =/.test(r.th.join(' ')) && r.sum.length === 0, JSON.stringify(r));
  check('Số ghi được là số chỉ dụng cụ: U chia hết cho 0,1 V, I là số nguyên mA (thang 1 A hiện số, độ phân giải 1 mA), ba lần đo ở ba hiệu điện thế nguồn khác nhau', r.rows.every((x) => Math.abs(x.U * 10 - Math.round(x.U * 10)) < 1e-6 && Math.abs(x.I - Math.round(x.I)) < 1e-6), JSON.stringify(r.rows));
  await p.fill('#bdOut .nbn', 'R'); await p.fill('#bdOut .nbe', 'U/I*1000'); await p.click('#bdOut [data-nb-add]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => ({ th: Array.from(document.querySelectorAll('#bdOut .nbt th')).map((x) => x.textContent.replace('✕', '').trim()), v: Array.from(document.querySelectorAll('#bdOut .nbt tbody tr:first-child td')).map((x) => x.textContent), opts: Array.from(document.querySelectorAll('#bdOut [data-nb-y] option')).map((o) => o.value) }));
  check('Học sinh thêm cột tính R = U/I*1000: cột hiện trong bảng, có giá trị, chọn được làm trục đồ thị', r.th.includes('R = U/I*1000') && r.v[3] !== '—' && r.opts.includes('R'), JSON.stringify(r));
  await p.fill('#bdOut .nbn', 'Z'); await p.fill('#bdOut .nbe', 'U/Q'); await p.click('#bdOut [data-nb-add]'); await p.waitForTimeout(100);
  check('Công thức dùng tên chưa có: báo lỗi, không thêm cột', await p.evaluate(() => /Q/.test(document.querySelector('#bdOut .nbmsg').textContent) && !NOTEBOOK.state(BENCH.S(), 'ms_dien').calc.some((c) => c.k === 'Z')));
  await p.check('#bdOut [data-nb-fit]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => document.querySelector('#bdOut .nbfitres').textContent);
  check('Khớp đường thẳng theo vùng học sinh chọn: hiện phương trình và r', /^Đường thẳng khớp \(lần 1–3\): U = .* \+ .*·I; r = /.test(r), r);
  await p.click('#bdOut [data-nb-copy]'); await p.waitForTimeout(150);
  r = await p.evaluate(() => window.__nbCopied || '');
  check('Sao chép bảng: chữ cách nhau bằng tab, có tiêu đề và cột tính', /^Lần đo\tU \(V\)\tI \(mA\)\tR = U\/I\*1000\n1\t/.test(r), JSON.stringify(r.slice(0, 80)));
  // vượt thang đo, hỏng
  r = await p.evaluate(() => { const s = BENCH.S(), am = s.items.find((o) => o.t === 'ammeter'); am.p.rng = '0.006'; BENCH.change(); const t = document.getElementById('bdOut').innerText; return { damaged: am.p.damaged, t: /đứt cầu chì/.test(t), act: BENCH.def('ly').actions(am).map((a) => a[1]) }; });
  check('Chọn thang 6 mA cho dòng ≈ 0,3 A: ampe kế đứt cầu chì, báo trong bảng, có nút Thay cầu chì đồng hồ', r.damaged && r.t && r.act.includes('Thay cầu chì đồng hồ'), JSON.stringify(r));
  // mở lại bài ra đúng chuỗi số cũ (tải lại trang)
  const before = await p.evaluate(() => JSON.stringify(NOTEBOOK.state(BENCH.S(), 'ms_dien').rows));
  await p.reload(); await p.waitForTimeout(1500);
  r = await p.evaluate(() => JSON.stringify(NOTEBOOK.state(BENCH.S(), 'ms_dien').rows));
  check('Tải lại trang: sổ thí nghiệm giữ nguyên các lần đo', r === before, r + ' / ' + before);
  await open('ly', 'Đường đặc trưng I – U của đèn sợi đốt'); await p.waitForTimeout(300);
  await rec3();
  r = await p.evaluate(() => JSON.stringify(NOTEBOOK.state(BENCH.S(), 'ms_dien').rows));
  check('Mở lại bài từ đầu, đo lại cùng các bước: ra đúng chuỗi số cũ', r === before, r + ' / ' + before);

  // ---- chuẩn độ ----
  await open('hoa', 'Chuẩn độ dung dịch NaOH bằng dung dịch HCl'); await p.waitForTimeout(300);
  for (let i = 0; i < 9; i++) await p.click('#bdOut [data-ti="1"]');
  await p.click('#tiEnd'); await p.waitForTimeout(100); await p.click('#tiRst'); for (let i = 0; i < 9; i++) await p.click('#bdOut [data-ti="1"]'); await p.click('#tiEnd'); await p.waitForTimeout(150);
  r = await p.evaluate(() => { const d = NOTEBOOK.state(BENCH.S(), 'ti_td'); return { rows: d.rows.map((x) => x.V), th: Array.from(document.querySelectorAll('#bdOut .nbt th')).map((x) => x.textContent), sum: Array.from(document.querySelectorAll('#bdOut .nbsum td:first-child')).map((x) => x.textContent), out: document.getElementById('bdOut').innerText, pts: BENCH.S().x.ti_td.pts.slice(-3) }; });
  check('Chuẩn độ: điểm cuối ghi số chỉ buret (0,05 mL) vào sổ; không còn cột “C cần tìm” và trung bình nồng độ tính sẵn; Hóa học có dòng Độ lặp lại', r.rows.length === 2 && r.rows.every((v) => Math.abs(v / 0.05 - Math.round(v / 0.05)) < 1e-6 && Math.abs(v - 9) < 0.25) && !/C cần tìm|Trung bình: /.test(r.out) && r.sum.includes('Độ lặp lại (lớn nhất − nhỏ nhất)'), JSON.stringify(r).slice(0, 400));
  check('Chuẩn độ: điểm trên đồ thị là số chỉ máy đo pH (0,01) tại số chỉ buret (0,05 mL)', r.pts.every((q) => Math.abs(q[0] / 0.05 - Math.round(q[0] / 0.05)) < 1e-6 && Math.abs(q[1] * 100 - Math.round(q[1] * 100)) < 1e-6), JSON.stringify(r.pts));
  await p.click('#bdDone'); await p.waitForTimeout(200);
  r = await p.evaluate(() => document.getElementById('bdOut').innerText);
  check('Sau khi kết thúc: đáp án nồng độ thật, nồng độ tính từ thể tích trung bình, % lệch; nêu nguồn sai số hệ thống ẩn (hoặc không có)', /Đáp án: nồng độ thật .* M\. Từ thể tích trung bình đã ghi .* lệch .* %/.test(r) && /sai số hệ thống ẩn/.test(r), r.slice(0, 500));
  await p.click('#bdDone');

  // ---- pha dung dịch, khối lượng riêng ----
  await open('hoa', 'Pha chế dung dịch theo nồng độ'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const el = document.getElementById('bdOut'); el.querySelector('#ddW').value = '10'; el.querySelector('#ddPut').click(); const q = Object.values(BENCH.S().x.mix_ddc || {})[0] || {}; return { weigh: q.weigh, sol: q.sol, t: el.innerText }; });
  check('Pha dung dịch: cân 10 g → màn cân hiện số chỉ 0,01 g, lượng thật lấy được lệch nhẹ (≤ 0,02 g)', typeof r.weigh === 'number' && Math.abs(r.weigh * 100 - Math.round(r.weigh * 100)) < 1e-6 && Math.abs(r.sol - 10) <= 0.02 && /Số chỉ cân/.test(r.t), JSON.stringify(r).slice(0, 300));
  await open('ly', 'Đo khối lượng riêng bằng cân và bình chia độ'); await p.waitForTimeout(300);
  for (let i = 0; i < 2; i++) { await p.click('#dnW'); await p.click('#dnC'); await p.click('#dnRec'); await p.waitForTimeout(80); }
  r = await p.evaluate(() => ({ rows: NOTEBOOK.state(BENCH.S(), 'dn_luu').rows, t: document.getElementById('bdOut').innerText }));
  check('Bài đo lặp (khối lượng riêng): sổ có dòng Trung bình', /Trung bình/.test(r.t));
  check('Khối lượng riêng: mỗi lần ghi m (0,1 g), V₁, V₂ (1 mL) từ cân và bình chia độ; không tính sẵn ρ', r.rows.length === 2 && r.rows.every((x) => Math.abs(x.m * 10 - Math.round(x.m * 10)) < 1e-6 && Number.isInteger(x.V1) && Number.isInteger(x.V2)) && !/ρ = m\/\(V₂ − V₁\) = /.test(r.t), JSON.stringify(r.rows));

  // ---- Giả lập máy tính tạm ẩn ----
  r = await p.evaluate(() => ({ btn: Array.from(document.querySelectorAll('#v-thi-nghiem button')).filter((x) => /CASIO|Giả lập|máy tính/i.test(x.textContent)).length, msg: window.__bitex || 0 }));
  check('Cờ thinghiem_casio tắt: không có nút sang Giả lập máy tính, không có tin nhắn bitex', r.btn === 0 && r.msg === 0, JSON.stringify(r));
  // English
  const pe = await ctx.newPage(); pe.on('pageerror', (e) => errs.push(e.message));
  await pe.addInitScript(() => { localStorage.setItem('phs.lang', '"en"'); });
  await pe.goto(URL + '#thi-nghiem'); await pe.waitForTimeout(1500);
  await pe.evaluate(() => { const sb = document.querySelector('#bdSubj [data-k=ly]'); sb.click(); BENCH.loadTpl(BENCH.def('ly').templates.findIndex((t) => t[0].indexOf('Đường đặc trưng I – U của đèn') === 0)); }); await pe.waitForTimeout(400);
  r = await pe.evaluate(() => document.getElementById('bdOut').innerText);
  check('English: sổ thí nghiệm, thang đo bằng tiếng Anh', /Lab notebook/.test(r) && /Trial/.test(r) && /Copy table/.test(r) && /Range/.test(r), r.slice(0, 300));
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(`\n${results.filter(Boolean).length}/${results.length} kiểm tra đạt`); process.exit(results.every(Boolean) ? 0 : 1);
})();
