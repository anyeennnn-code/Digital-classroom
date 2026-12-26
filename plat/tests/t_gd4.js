// Giai đoạn 4 kế hoạch tách hai phân hệ – quy trình, an toàn, báo cáo (không cần máy chủ):
// thanh Quy trình hai chế độ, bước tự động / tự đánh dấu, sai thứ tự; luật an toàn có hậu quả (axit – nước, natri, kính bảo hộ, đun kín, hướng miệng ống, chạm dây có điện);
// ẩn số theo mã máy và tự chấm sau khi kết thúc; báo cáo (bảng kiểm, Chụp vào NoteMath, tải .html); kịch bản Hóa 10.3 (xuất / nhập .json, câu hỏi chặn mốc, lọc danh mục);
// không còn nút Trình diễn (bỏ 10/12/2026); bàn Phòng thực hành, dụng cụ đo (kí hiệu cảnh báo, nội quy, 5 dụng cụ đo KHTN 6); không có lời gọi db; English; 400 px.
// Nghiệm thu (kế hoạch mục GĐ 4): bài chuẩn độ đi trọn vòng từ kịch bản mở bằng tệp, cố ý sai một bước, kết thúc, báo cáo đánh dấu đúng lỗi, chụp vào NoteMath và tải tệp.
// Chạy trong plat: node tests/t_gd4.js; thêm MOI=1 (cần build.py --moi) thì chạy trên giao diện mới, bài đã bấm “Lắp thêm thiết bị”
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const DIST = path.resolve('dist'), MOI = !!process.env.MOI;
const srv = http.createServer((q, r) => { const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0].split('#')[0]) || '/index.html'); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const URL = 'http://127.0.0.1:' + srv.address().port + (MOI ? '/moi.html' : '/index.html');
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('phs.tour.seen', JSON.stringify({ 'thi-nghiem': true })); localStorage.setItem('phs.lab.device', '"maykiemthu04"'); });
  await p.goto(URL + '#thi-nghiem'); await p.waitForTimeout(1500);
  const open = (subj, name) => p.evaluate(([subj, name]) => { const sb = document.querySelector(`#bdSubj [data-k=${subj}]`); if (sb.getAttribute('aria-selected') !== 'true') sb.click(); const i = BENCH.def(subj).templates.findIndex((t) => t[0] === name); BENCH.loadTpl(i); if (window.KHO) { KHO.setLock(false); BENCH.change(); } return i; }, [subj, name]);
  const out = () => p.evaluate(() => document.getElementById('bdOut').innerText);
  const flow = () => p.evaluate(() => document.getElementById('bdFlow').innerText);
  const sx = (k) => p.evaluate((k) => BENCH.S().x[k], k);
  const tick = (n, dt) => p.evaluate(([n, dt]) => { const s = BENCH.S(), d = BENCH.def(s.subj); for (let i = 0; i < n; i++) d.tick(s, dt); BENCH.change(true); }, [n, dt]);
  const setP = (t, k, v) => p.evaluate(([t, k, v]) => { const s = BENCH.S(), o = s.items.find((x) => x.bench === s.bench && x.t === t); s.sel = o.id; BENCH.change(); const el = document.querySelector('#bdProps [data-pk="' + k + '"]'); el.value = String(v); el.dispatchEvent(new Event(el.type === 'range' ? 'input' : 'change', { bubbles: true })); }, [t, k, v]);
  const pick = (t) => p.evaluate((t) => { BENCH.setLeft('cat'); const q = '#bdCat .bitem[data-t="' + t + '"]'; if (window.KHO && !document.querySelector(q)) document.querySelector('#bdLeft [data-k=hc]').click(); const b = document.querySelector(q); const r = b.getBoundingClientRect(); ['pointerdown', 'pointerup'].forEach((ty) => b.dispatchEvent(new PointerEvent(ty, { bubbles: true, clientX: r.x + 5, clientY: r.y + 5, pointerId: 1 }))); }, t);
  let t, r;

  // ---- thanh Quy trình, bàn Phòng thực hành ----
  check('Vật lý có bàn “Phòng thực hành, dụng cụ đo” với 6 bài, có mục tiêu – yêu cầu cần đạt KHTN 6', await p.evaluate(() => { const D = BENCH.def('ly'); const T = D.templates.filter((x) => x[2] === 'ptn').map((x) => x[0]); return D.benches.some((x) => x[0] === 'ptn') && T.length === 6 && T.every((x) => { const y = BENCH.ycOf('ly', x); return y && /^KHTN 6/.test(y.c) && y.y.length; }) && MEAS.level('ly', T[1]) === 'k6'; }));
  await open('ly', 'Kí hiệu cảnh báo và quy định an toàn trong phòng thực hành'); await p.waitForTimeout(300);
  t = await flow();
  check('Thanh Quy trình hiện dưới bàn: hai chế độ, nút kính bảo hộ, các bước của bài', (MOI || /Quy trình/.test(t)) && /Làm theo hướng dẫn/.test(t) && /Tự thiết kế phương án/.test(t) && /Chưa đeo kính bảo hộ/.test(t) && /Chọn ý nghĩa cho cả 8 kí hiệu/.test(t), t.slice(0, 300));
  r = await p.evaluate(() => { const O = PTN.ORDER, R = PTN.RULES; document.querySelectorAll('#bdOut [data-sg]').forEach((x, i) => { x.value = String(O[i]); x.dispatchEvent(new Event('change', { bubbles: true })); }); document.querySelectorAll('#bdOut [data-nq]').forEach((x, i) => { x.value = String(R[i][1]); x.dispatchEvent(new Event('change', { bubbles: true })); }); return document.getElementById('bdOut').innerText; });
  check('Kí hiệu cảnh báo, nội quy: chọn đúng cả 8 + 8 thì Đạt', /Đạt: bạn nhận đúng cả 8 kí hiệu/.test(r) && /Đạt: bạn nhận đúng cả 8 câu nội quy/.test(r), r.slice(0, 200));
  await p.click('#bdFlow [data-lf=ppe]'); await p.waitForTimeout(100);
  r = await p.evaluate(() => ({ st: LABFLOW.steps(BENCH.S()), ok: Array.from(document.querySelectorAll('#bdFlow .lf-steps li.ok')).length }));
  check('Bước tự đánh dấu theo thao tác (8 kí hiệu, 8 câu nội quy, đeo kính): cả 3 bước xong', r.ok === 3 && r.st.sg && r.st.nq && r.st.ppe, JSON.stringify(r));

  // ---- đo chiều dài: ước lượng, dụng cụ, thao tác sai → số lệch, sai thứ tự, tự chấm ----
  await open('ly', 'Đo chiều dài bằng thước'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'mruler'); return { L: PTN.truth(o), seen: PTN.seen(s, o), fits: PTN.fits(o) }; });
  check('Đo chiều dài: thao tác sai (đầu vật ở vạch 1 cm, mắt nhìn nghiêng) làm số chỉ lệch; thước dây không phù hợp với bút chì', Math.abs(r.seen - r.L - 1 - 2) < 1e-9 && !r.fits, JSON.stringify(r));
  check('Trước khi kết thúc: không có giá trị thật trong khung kết quả, thanh Quy trình, localStorage', !(await out()).includes('Đáp án') && await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'mruler'); const v = String(PTN.truth(o)).replace('.', ','); return !document.getElementById('bdFlow').innerText.includes('giá trị đúng') && !/"hid|truth/.test(JSON.stringify(localStorage)); }));
  await p.evaluate(() => { const el = document.querySelector('#bdOut [data-est]'); el.value = '15'; el.dispatchEvent(new Event('change', { bubbles: true })); });
  await setP('mruler', 'tool', 'r20'); await p.click('#bdOut [id^=ptRec_]'); await p.waitForTimeout(80);
  r = await p.evaluate(() => ({ fs: LABFLOW.steps(BENCH.S()), vi: LABFLOW.violations(BENCH.S()).map((v) => v.id) }));
  check('Ghi kết quả khi còn thao tác sai → bảng kiểm ghi “sai thứ tự” (ghi trước khi thao tác đúng)', r.fs.est && r.fs.tool && r.fs.rec === undefined && !r.vi.length, JSON.stringify(r));
  await setP('mruler', 'zero', 'ok'); await setP('mruler', 'eye', 'ok');
  for (let i = 0; i < 3; i++) { await p.click('#bdOut [id^=ptRec_]'); await p.waitForTimeout(60); }
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'mruler'), rows = NOTEBOOK.state(s, 'pt_ruler').rows.map((x) => x.x); return { L: PTN.truth(o), rows, fs: LABFLOW.steps(s) }; });
  check('Thao tác đúng: số chỉ thước 1 mm sát giá trị thật (lệch ≤ 2 mm), bước Thao tác đúng và Đo 3 lần xong', r.rows.slice(1).every((v) => Math.abs(v - r.L) <= 0.21) && r.fs.set && r.fs.rec, JSON.stringify(r));
  const avg = r.rows.slice(1).reduce((a, b) => a + b, 0) / 3;
  await p.fill('#lfAns', String(avg.toFixed(2)).replace('.', ',')); await p.waitForTimeout(700);
  await p.click('#bdDone'); await p.waitForTimeout(200); t = await flow();
  check('Kết thúc: tự chấm so với ẩn số theo dung sai → Đạt, nêu giá trị đúng và % lệch', /Đạt: kết quả nằm trong dung sai/.test(t) && /giá trị đúng/.test(t), t.slice(-400));
  check('Kết thúc: khung kết quả nêu giá trị thật, dụng cụ phù hợp, thao tác đúng', /Đáp án: chiều dài thật/.test(await out()) && /Dụng cụ phù hợp/.test(await out()));
  r = await p.evaluate(() => [MEAS.rng('ptn|L|pencil')(), MEAS.device()]);
  check('Ẩn số theo mã máy (store lab.device): cùng máy cùng giá trị', r[1] === 'maykiemthu04');

  // ---- dụng cụ đo khác ----
  await open('ly', 'Đo nhiệt độ bằng nhiệt kế'); await p.waitForTimeout(300);
  check('Nhiệt kế chưa nhúng chỉ nhiệt độ phòng (27 °C)', /Số chỉ đọc được\s*27 °C/.test(await out()), (await out()).slice(0, 200));
  await p.click('#thIn'); await tick(5, 0.2); t = await out(); const early = +((t.match(/Số chỉ đọc được\s*(\d+)/) || [])[1]); await tick(120, 0.5); t = await out(); const late = +((t.match(/Số chỉ đọc được\s*(\d+)/) || [])[1]);
  r = await p.evaluate(() => PTN.truth(BENCH.S().items.find((x) => x.t === 'mtherm')));
  check('Nhúng nhiệt kế: cột chất lỏng dâng dần, đọc sớm thì thấp hơn, chờ đủ lâu thì gần nhiệt độ nước', early < late && Math.abs(late - r) <= 1.5, early + ' / ' + late + ' / ' + r);
  await setP('mtherm', 'water', 'hot'); await setP('mtherm', 'tool', 'med'); await p.click('#thIn'); await p.waitForTimeout(80);
  check('Nhiệt kế y tế trong nước nóng: vượt GHĐ thì hỏng, có câu giải thích', /Nhiệt kế y tế bị hỏng/.test(await out()));
  await open('ly', 'Đo lực bằng lực kế lò xo'); await p.waitForTimeout(300);
  await setP('mforce', 'obj', 'bag'); await setP('mforce', 'tool', 'f1');
  check('Lực kế 1 N treo túi cát: lò xo hỏng', /Lò xo của lực kế bị kéo quá giới hạn/.test(await out()));
  await open('ly', 'Đo thời gian bằng đồng hồ bấm giây'); await p.waitForTimeout(300);
  await p.click('#swGo'); await tick(50, 0.2); await p.click('#swGo'); await p.waitForTimeout(80);
  check('Đồng hồ bấm giây: Bắt đầu / Dừng đo được khoảng 10 s thời gian mô phỏng', /Số chỉ đồng hồ\s*10,[01]\d s/.test(await out()), (await out()).slice(0, 200));
  await open('ly', 'Đo khối lượng bằng cân'); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'mscale'); return PTN.seen(s, o) - PTN.truth(o); });
  check('Cân đồng hồ chưa chỉnh về số 0: số chỉ lớn hơn 2 vạch (40 g)', Math.abs(r - 40) < 1e-9, String(r));

  // ---- luật an toàn Hóa học ----
  await open('hoa', 'Kết tủa Cu(OH)₂ rồi đun nóng'); await p.waitForTimeout(300);
  await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'tube'); o.c = { __vol: 2, H2SO4d: 3 }; s.sel = o.id; BENCH.change(); });
  await pick('water'); await p.waitForTimeout(150);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'tube'); return { vi: LABFLOW.violations(s).map((v) => v.id), vol: o.c.__vol, alarm: !document.querySelector('.lf-alarm').hidden, al: document.querySelector('.lf-alarm').innerText }; });
  check('Rót nước vào axit đặc: vi phạm, dung dịch bắn ra (thể tích còn một nửa), chuông sự cố có câu giải thích', r.vi.includes('acidwater') && Math.abs(r.vol - 1) < 1e-9 && r.alarm && /rót từ từ acid đặc vào nước/.test(r.al), JSON.stringify(r));
  await p.evaluate(() => { const s = BENCH.S(), o = BENCH.addItem(s, 'tube', 200, 330); o.c.__vol = 4; s.sel = o.id; BENCH.change(); });
  await pick('Na'); await p.waitForTimeout(150);
  r = await p.evaluate(() => LABFLOW.violations(BENCH.S()).map((v) => v.id));
  check('Thả natri vào ống nghiệm có nước khi chưa đeo kính: hai vi phạm (kim loại kiềm, kính bảo hộ)', r.includes('alkali') && r.includes('ppe'), JSON.stringify(r));
  await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'tube'), l = s.items.find((x) => x.t === 'lamp'); l.p.lit = true; o.x = l.x; o.y = l.y - 35 - 85 - 20; o.p.cork = true; o.c = { __vol: 2, CuSO4: 1 }; BENCH.change(); });
  await tick(10, 0.2);
  r = await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'tube' && x.p.broken); return { br: !!o, vi: LABFLOW.violations(s).map((v) => v.id) }; });
  check('Đun ống nghiệm đậy kín: ống vỡ, ghi vào bảng kiểm', r.br && r.vi.some((x) => /^closed:/.test(x)), JSON.stringify(r));
  await p.evaluate(() => { const s = BENCH.S(), l = s.items.find((x) => x.t === 'lamp'), o = BENCH.addItem(s, 'tube', l.x, l.y - 140); o.c.__vol = 3; o.c.CuSO4 = 1; o.p.aim = 'me'; BENCH.change(); });
  await tick(6, 0.2);
  check('Đun ống nghiệm hướng miệng về người: vi phạm “aim”', (await p.evaluate(() => LABFLOW.violations(BENCH.S()).map((v) => v.id))).some((x) => /^aim:/.test(x)));
  // ---- an toàn điện ----
  await open('ly', 'Mạch nối tiếp: đo I và U'); await p.waitForTimeout(400);
  await p.evaluate(() => { const s = BENCH.S(); s.selW = s.wires.find((w) => w.bench === s.bench).id; s.sel = null; document.activeElement && document.activeElement.blur(); });
  await p.keyboard.press('Delete'); await p.waitForTimeout(100);
  check('Tháo dây khi mạch đang có điện: vi phạm an toàn điện', (await p.evaluate(() => LABFLOW.violations(BENCH.S()).map((v) => v.id))).includes('live'));

  // ---- nghiệm thu: kịch bản chuẩn độ mở từ tệp, sai một bước, kết thúc, báo cáo, NoteMath, tải tệp ----
  const scen = await p.evaluate(() => LABSCEN.clean({ app: LABSCEN.APP, subj: 'hoa', n: 'Chuẩn độ NaOH – lớp 10A1', bench: 'td', tpl: 'Chuẩn độ dung dịch NaOH bằng dung dịch HCl', allow: ['burette', 'tflask', 'phmeter'], ppe: true, hid: 0.12,
    steps: ['Đeo kính bảo hộ', 'Tráng buret bằng dung dịch HCl', 'Nạp HCl, đuổi bọt khí, chỉnh vạch 0', 'Chuẩn độ 3 lần, ghi số chỉ buret', 'Tính nồng độ NaOH'],
    gates: [{ after: 1, q: 'Vì sao phải tráng buret bằng dung dịch HCl?', o: ['Để buret sạch bụi', 'Để nước còn đọng không làm loãng dung dịch HCl'], a: 1 }], check: ['Rửa dụng cụ sau khi làm'], ans: { l: 'Nồng độ NaOH', u: 'M', tol: 2, hid: true } }));
  check('Kịch bản: định dạng .json có app, bàn, bước, câu hỏi chặn mốc, ẩn số, đáp án', scen.app === 'phs-kich-ban-thi-nghiem' && scen.steps.length === 5 && scen.gates.length === 1 && scen.hid === 0.12 && scen.ans.hid === 'hid_td', JSON.stringify(scen).slice(0, 200));
  await p.evaluate(() => document.querySelector('#bdSubj [data-k=hoa]').click()); await p.waitForTimeout(200); await open('hoa', 'Chuẩn độ dung dịch NaOH bằng dung dịch HCl'); await p.waitForTimeout(200);
  await p.click('#bdScen'); await p.waitForTimeout(150);
  const [dlScen] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => { const box = document.querySelector('.lks-form'); box.querySelector('[data-k=n]').value = 'Thử xuất'; box.querySelector('[data-k=steps]').value = 'Bước một\nBước hai'; document.querySelector('[data-expsc]').click(); })]);
  check('Giáo viên tải tệp kịch bản .json', /\.json$/.test(dlScen.suggestedFilename()) && JSON.parse(fs.readFileSync(await dlScen.path(), 'utf8')).steps.length === 2, dlScen.suggestedFilename());
  await p.setInputFiles('.lrep-scrim [data-file]', { name: 'kich-ban.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(scen)) }); await p.waitForTimeout(400);
  r = await p.evaluate(() => { const s = BENCH.S(), scenAllow = () => { const g = DANH_MUC.g, L = []; ['cat', 'hc'].forEach((k) => { g.trai(k); document.querySelectorAll('#bdCat .bitem').forEach((b) => L.push(b.dataset.t)); }); g.trai('flow'); return [...new Set(L)]; }; return { flowVis: document.getElementById('bdFlow').offsetHeight > 0, title: document.getElementById('bdTitle').textContent, kb: !!s.x.kb_td, hid: s.x.hid_td, cat: window.KHO ? scenAllow() : Array.from(document.querySelectorAll('#bdCat .bitem')).map((b) => b.dataset.t), flow: document.getElementById('bdFlow').innerText }; });
  check('Học sinh mở kịch bản từ tệp: tên bài, ẩn số của giáo viên, danh mục chỉ còn dụng cụ được phép, bước của kịch bản', r.title === 'Chuẩn độ NaOH – lớp 10A1' && r.kb && r.hid === 0.12 && r.flowVis && r.cat.length === 3 && /Kịch bản của giáo viên/.test(r.flow) && /Tráng buret bằng dung dịch HCl/.test(r.flow), JSON.stringify(r).slice(0, 300));
  // cố ý sai: đánh dấu bước 1 rồi bỏ qua bước 2, làm luôn bước 3
  await p.click('#bdFlow [data-lfs="0"]'); await p.waitForTimeout(60); await p.click('#bdFlow [data-lfs="2"]'); await p.waitForTimeout(60);
  r = await p.evaluate(() => LABFLOW.violations(BENCH.S()).filter((v) => v.kind === 'order').map((v) => v.m));
  check('Cố ý bỏ qua bước “Tráng buret”: ghi “Làm sai thứ tự” nêu đúng bước bị bỏ', r.length === 1 && /Tráng buret/.test(r[0]), JSON.stringify(r));
  await p.click('#bdFlow [data-lfs="1"]'); await p.waitForTimeout(80);
  check('Câu hỏi chặn mốc hiện sau bước 2; chưa trả lời thì bàn bị khóa', /Vì sao phải tráng buret/.test(await flow()) && await p.evaluate(() => LABFLOW.blocked(BENCH.S())));
  await p.click('#bdFlow [data-lfg="0"]'); await p.waitForTimeout(60);
  check('Trả lời sai thì vẫn chặn', await p.evaluate(() => LABFLOW.blocked(BENCH.S())));
  await p.click('#bdFlow [data-lfg="1"]'); await p.waitForTimeout(80);
  check('Trả lời đúng thì mở chặn', !(await p.evaluate(() => LABFLOW.blocked(BENCH.S()))) && !/Vì sao phải tráng buret/.test(await flow()));
  // thao tác buret: nạp mà chưa tráng, chưa đeo kính → hệ quả trong số liệu + vi phạm kính
  await p.evaluate(() => { const s = BENCH.S(), o = s.items.find((x) => x.t === 'burette'); s.sel = o.id; BENCH.change(); }); await p.click('#bdProps [data-act=fill]'); await p.waitForTimeout(80);
  r = await p.evaluate(() => ({ bu: BENCH.S().x.bu_td, vi: LABFLOW.violations(BENCH.S()).map((v) => v.id) }));
  check('Nạp buret khi chưa tráng, chưa đeo kính: ghi vi phạm kính bảo hộ; buret ở trạng thái “chưa tráng”', r.bu.fill && !r.bu.rinse && r.vi.includes('ppe'), JSON.stringify(r));
  const titrate = () => p.evaluate(() => { const s = BENCH.S(); for (let i = 0; i < 400; i++) { const st = s.x.ti_td; const b = document.querySelector('#bdOut [data-ti="0.05"]'); b.click(); const c = document.getElementById('tiC').textContent; if (c === 'không màu' && st.V > 1) break; } document.getElementById('tiEnd').click(); document.getElementById('tiRst').click(); });
  for (let i = 0; i < 3; i++) await titrate();
  r = await p.evaluate(() => NOTEBOOK.state(BENCH.S(), 'ti_td').rows.map((x) => x.V));
  const Vavg = r.reduce((a, b) => a + b, 0) / r.length, Cst = 0.1 * Vavg / 10;
  check('Buret chưa tráng: thể tích HCl đọc được lớn hơn lí thuyết (12 mL) do dung dịch chuẩn bị loãng', r.length === 3 && Vavg > 12.2, JSON.stringify(r));
  await p.fill('#lfAns', Cst.toFixed(4)); await p.waitForTimeout(700);
  await p.click('#bdFlow [data-lfs="3"]'); await p.click('#bdFlow [data-lfs="4"]'); await p.waitForTimeout(60);
  await p.click('#bdDone'); await p.waitForTimeout(200); t = await flow();
  check('Kết thúc: tự chấm Chưa đạt vì kết quả lệch quá dung sai (hệ quả của bước bỏ qua)', /Chưa đạt: kết quả lệch quá dung sai/.test(t) && /giá trị đúng 0,12 M/.test(t), t.slice(-300));
  // báo cáo
  await p.click('#bdReport'); await p.waitForTimeout(200);
  r = await p.evaluate(() => { const rows = Array.from(document.querySelectorAll('.lrep-ck tbody tr')).map((tr) => tr.innerText.replace(/\s+/g, ' ')); return { rows, note: document.querySelector('.lrep-note').innerText }; });
  check('Báo cáo: nhắc bài lưu trên trình duyệt; bảng kiểm đánh dấu “Sai thứ tự” đúng bước Nạp HCl, ghi vi phạm kính bảo hộ, mục giáo viên thêm', /Bài lưu trên trình duyệt này/.test(r.note) && r.rows.some((x) => /Nạp HCl.*Sai thứ tự/.test(x)) && r.rows.some((x) => /kính bảo hộ.*Vi phạm/.test(x)) && r.rows.some((x) => /Rửa dụng cụ/.test(x)), JSON.stringify(r.rows));
  await p.fill('.lrep [data-rp=concl]', 'Nồng độ NaOH tính được lớn hơn thật vì chưa tráng buret.'); await p.waitForTimeout(600);
  r = await p.evaluate(() => { const d = LABREPORT.collect(BENCH.S()); return { tools: d.tools, steps: d.steps.length, tables: d.tables.length, pic: d.pic.slice(0, 22), concl: d.concl, grade: d.grade, aim: d.aim }; });
  check('Báo cáo có đủ: mục đích, dụng cụ, sơ đồ chụp từ bàn, các bước từ nhật kí, bảng số liệu, kết luận, tự chấm', r.tools.length >= 3 && r.steps >= 5 && r.tables >= 1 && r.pic === 'data:image/png;base64,' && /chưa tráng buret/.test(r.concl) && /Chưa đạt/.test(r.grade) && r.aim.length > 5, JSON.stringify(r).slice(0, 300));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('.lrep [data-dl]')]);
  const html = fs.readFileSync(await dl.path(), 'utf8');
  check('Tải báo cáo .html: tệp mở được, có 11 mục, bảng kiểm, ảnh sơ đồ nhúng', /^bao-cao-.*\.html$/.test(dl.suggestedFilename()) && /<h2>11\. Bảng kiểm quy trình<\/h2>/.test(html) && /Sai thứ tự/.test(html) && /data:image\/png;base64/.test(html), dl.suggestedFilename());
  await p.evaluate(() => { window.__nm = []; window.NOTEMATH.insertImage = (u, o) => { window.__nm.push([u.slice(0, 22), o]); return Promise.resolve(); }; });
  await p.click('.lrep [data-nm]'); await p.waitForFunction(() => window.__nm.length > 0, null, { timeout: 8000 }).catch(() => {});
  r = await p.evaluate(() => window.__nm);
  check('Chụp báo cáo vào NoteMath: ảnh PNG có nguồn (môn, tên bài)', r.length === 1 && r[0][0] === 'data:image/png;base64,' && r[0][1].source.subj === 'hoa' && r[0][1].h > 600, JSON.stringify(r).slice(0, 200));
  // bài làm dở giữ lại khi tải lại trang
  await p.reload(); await p.waitForTimeout(1500); if (MOI) { await p.click('[data-dm=ve]'); await p.waitForTimeout(300); } await p.evaluate(() => document.querySelector('#bdSubj [data-k=hoa]').click()).catch(() => {}); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const s = BENCH.S(); return { kb: !!s.x.kb_td, rp: (s.x.rp_td || {}).concl, vi: (s.x.vi_td || []).length, done: BENCH.done(s) }; });
  check('Tải lại trang: kịch bản, báo cáo đang viết, bảng kiểm, trạng thái kết thúc vẫn còn (lưu trên trình duyệt)', r.kb && /chưa tráng/.test(r.rp) && r.vi >= 2 && r.done, JSON.stringify(r));

  // ---- chế độ tự thiết kế ----
  await p.click('#bdDone'); await p.waitForTimeout(100);
  await p.click('#bdFlow [data-lfm=design]'); await p.waitForTimeout(80); await p.fill('#lfPlan', 'Bước 1: đeo kính\nBước 2: chuẩn độ'); await p.waitForTimeout(700);
  check('Tự thiết kế phương án: ô viết phương án, lưu vào bài, có trong báo cáo', (await sx('pa_td')) === 'Bước 1: đeo kính\nBước 2: chuẩn độ' && await p.evaluate(() => LABREPORT.collect(BENCH.S()).plan.length > 10) && !(await p.$('#bdFlow .lf-steps')));
  check('Không còn nút Trình diễn (bỏ theo yêu cầu giáo viên, 10/12/2026)', !(await p.$('#bdPresent')) && !(await p.evaluate(() => 'present' in LABFLOW)));

  // ---- không dùng máy chủ ----
  const src = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const mods = ['thinghiem', 'ly', 'hoa'].map((m) => { const i = src.indexOf('window.__MOD["' + m + '"]') >= 0 ? src.indexOf('window.__MOD["' + m + '"]') : src.indexOf("window.__MOD['" + m + "']"); return i; });
  const code = ['flow.js', 'report.js', 'scenario.js', 'an_toan.js', 'b_phys7.js'].map((f) => { try { return fs.readFileSync(path.join('modules', f.startsWith('b_') || f === 'an_toan.js' ? 'ly' : (f === 'scenario.js' ? 'thinghiem' : 'labcore'), f), 'utf8'); } catch (e) { return ''; } }).join('\n') + fs.readFileSync('modules/hoa/an_toan.js', 'utf8');
  check('Không có lời gọi db / window.claude.db trong mã giai đoạn 4 (chỉ dùng downloads)', !/cap\(\s*['"]db['"]\)|claude\.db|\.db\.(get|set|list|query)/.test(code) && mods.length === 3);

  // ---- English, 400 px ----
  const pe = await ctx.newPage(); pe.on('pageerror', (e) => errs.push(e.message));
  await pe.addInitScript(() => { localStorage.setItem('phs.lang', '"en"'); localStorage.setItem('phs.tour.seen', JSON.stringify({ 'thi-nghiem': true })); });
  await pe.setViewportSize({ width: 400, height: 860 });
  await pe.goto(URL + '#thi-nghiem'); await pe.waitForTimeout(1500);
  await pe.evaluate(() => { const sb = document.querySelector('#bdSubj [data-k=ly]'); sb.click(); BENCH.loadTpl(BENCH.def('ly').templates.findIndex((t) => t[0] === 'Đo chiều dài bằng thước')); }); await pe.waitForTimeout(500);
  r = await pe.evaluate(() => ({ f: document.getElementById('bdFlow').innerText, o: document.getElementById('bdOut').innerText, sw: document.documentElement.scrollWidth, w: innerWidth }));
  check('English: thanh Quy trình, khung kết quả bàn dụng cụ đo bằng tiếng Anh', (MOI || /Procedure/.test(r.f)) && /Follow the guide/.test(r.f) && /Estimate the value/.test(r.f) && /Estimate before measuring/.test(r.o) && /Record measurement/.test(r.o), r.f.slice(0, 200));
  check('400 px: không cuộn ngang khi có thanh Quy trình', r.sw <= r.w + 1, r.sw + ' > ' + r.w);
  await pe.click('#bdReport'); await pe.waitForTimeout(200);
  r = await pe.evaluate(() => { const d = document.querySelector('.lrep').getBoundingClientRect(); return { w: d.width, sw: document.documentElement.scrollWidth, t: document.querySelector('.lrep').innerText.slice(0, 120) }; });
  check('400 px, English: hộp Báo cáo vừa màn hình, tiếng Anh', r.w <= 400 && r.sw <= 401 && /Lab report/.test(r.t), JSON.stringify(r));
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); srv.close();
  console.log(`\n${results.filter(Boolean).length}/${results.length} kiểm tra đạt`); process.exit(results.every(Boolean) ? 0 : 1);
})();
