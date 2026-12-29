// Phân hệ Mô phỏng (giai đoạn 1 kế hoạch tách hai phân hệ): 66 mục chuyển từ Thí nghiệm ảo chạy bằng bàn cũ, nhãn “Đang chuyển đổi”;
// Thí nghiệm ảo không còn mục Mô phỏng, không còn môn Toán; bài đã lưu của bàn Toán chuyển sang; hình chụp NoteMath cũ mở lại ở Mô phỏng;
// không có nút, lời gọi sang ToánPad / Giả lập máy tính khi PHS_FLAGS tắt; English, tối, 400 px. Chạy trong plat: node tests/t_mophong.js
const { chromium } = require('playwright'); const path = require('path');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const URL = 'file://' + path.resolve('dist/index.html');
const OLD = { // dữ liệu của người dùng trước khi tách: bài đã lưu, bàn Toán đang mở, môn Toán đang chọn
  'phs.bench.saved': JSON.stringify([{ n: 'Xúc xắc lớp 7A', subj: 'toan', at: 1, d: { bench: 'xs', items: [{ id: 'a', t: 'khong-co', x: 1, y: 1, p: {} }], wires: [], x: {} } }, { n: 'Mạch của tôi', subj: 'ly', at: 2, d: { bench: 'dien', items: [], wires: [], x: {} } }]),
  'phs.bench.subj': '"toan"', 'phs.bench.toan': JSON.stringify({ bench: 'tk', items: [], wires: [], x: { title_tk: 'Mẫu số liệu ghép nhóm, histogram' } }),
  'phs.bench.simk.ly': '"proj"', 'phs.bench.ly': JSON.stringify({ bench: 'song', items: [], wires: [], x: { title_song: 'Sóng dừng trên dây' } }),
  // bài đã lưu kiểu cũ của chế độ Mô phỏng (bàn thí nghiệm): một bài có mẫu cùng tên, thông số f = 30 Hz trên máy phát; một bài tự lắp không có mẫu
  'phs.mophong.saved': JSON.stringify([{ n: 'Sóng dây của tôi', subj: 'ly', at: 3, d: { bench: 'song', items: [{ id: 'g', t: 'gen', x: 1, y: 1, p: { f: 30, L: 9 } }], wires: [], x: { title_song: 'Sóng dừng trên dây', tpl_song: 'Sóng dừng trên dây' } } }, { n: 'Bàn sinh tự lắp', subj: 'sinh', at: 4, d: { bench: 'dt', items: [], wires: [], x: {} } }]) };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, hash, init) => { const p = await b.newPage({ viewport: vp }); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { /* phiên bản 111: các liên kết sang ToánPad, Giả lập máy tính mặc định bật; kiểm thử này kiểm “tắt cờ thì không có dấu vết” nên tắt mọi cờ (t_lienket.js kiểm khi bật) */ window.PHS_FLAGS={mophong_toanpad:false,mophong_casio:false,thinghiem_toanpad:false,thinghiem_casio:false,stem_toanpad:false}; if (!sessionStorage.getItem('__init')) { localStorage.clear(); sessionStorage.setItem('__init', '1'); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); } localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1, notemath: true, 'mo-phong': true, 'thi-nghiem': true })); }, init);
    await p.goto(URL + '#' + hash); await p.waitForTimeout(1800); return p; };
  const lib = (p) => p.evaluate(() => Array.from(document.querySelectorAll('#v-mo-phong #bdLib [data-lk=mp], #v-mo-phong #mp2Lib [data-lk=mp]')).map((x) => ({ v2: !!x.dataset.v2, id: x.dataset.id, s: x.dataset.s, n: x.firstChild.textContent, cur: x.getAttribute('aria-current'), conv: !!x.querySelector('.mpb.conv'), sub: x.querySelector('small').textContent })));

  let p = await open({ width: 1440, height: 900 }, 'mo-phong', OLD);
  const MIG = await p.evaluate(() => ({ mp: store.get('mophong.saved', []).map((x) => [x.n, x.v2, x.id, x.cfg && x.cfg.p]), tn: store.get('bench.saved', []).map((x) => x.n), mpLeft: ['toan', 'ly'].filter((k) => store.get('bench.mp.' + k, null) || store.get('bench.mp.simk.' + k, null)), oldToan: store.get('bench.toan', null), subj: store.get('bench.subj'), oldsimk: store.get('bench.simk.ly', null), conv: store.get('mophong.v2conv', 0) }));
  let r = await p.evaluate(() => ({ rail: Array.from(document.querySelectorAll('#side a[data-v]')).map((a) => a.dataset.v), cur: document.querySelector('#side a[aria-current]')?.dataset.v,
    h1: document.querySelector('#v-mo-phong .vhead h1').textContent, intro: document.querySelector('#v-mo-phong .vhead p').textContent, subj: Array.from(document.querySelectorAll('#mpSubj button')).map((x) => x.textContent),
    mod: getComputedStyle(document.querySelector('#v-mo-phong')).getPropertyValue('--mod').trim(), mc: document.querySelector('#side a[data-v="mo-phong"]').style.getPropertyValue('--mc'), n: MOPHONG.items.length }));
  check('Thanh phân hệ: Mô phỏng đứng sau Soạn đề, trước Cấu trúc phân tử và Thí nghiệm ảo (phiên bản 102), màu tím hoa cà #AE3EC9, đang mở', r.rail.slice(0, 5).join() === 'notemath,soan-de,mo-phong,phan-tu,thi-nghiem' && r.cur === 'mo-phong' && /AE3EC9/i.test(r.mc) && /AE3EC9/i.test(r.mod), JSON.stringify(r));
  check('Đầu phân hệ: tên Mô phỏng, lời giới thiệu theo đặc tả, nút chọn KHTN · Vật lí · Hóa học · Sinh học · Toán', r.h1 === 'Mô phỏng' && /^Quan sát hiện tượng, đổi từng đại lượng/.test(r.intro) && /dùng phân hệ Thí nghiệm ảo\.$/.test(r.intro) && r.subj.join('|') === 'KHTN|Vật lí|Hóa học|Sinh học|Toán', JSON.stringify(r));
  check('Danh mục có đủ 91 mục (66 mục chuyển sang + 12 mục đợt 2 + 7 mục đợt 3 + 6 mục đợt 4)', r.n === 91, String(r.n));
  const per = {}; let all = []; const want = { ly: 23, hoa: 14, sinh: 20, toan: 34 };
  for (const k of ['ly', 'hoa', 'sinh', 'toan']) { await p.click(`#mpSubj [data-k=${k}]`); await p.waitForTimeout(350); const L = await lib(p); per[k] = L.length; all = all.concat(L); }
  check('Mỗi môn đủ mục: Vật lí 23, Hóa học 14, Sinh học 20, Toán 34 (cộng 91), mỗi mục có nhãn lớp, không còn nhãn “Đang chuyển đổi”', Object.keys(want).every((k) => per[k] === want[k]) && all.length === 91 && all.every((x) => x.v2 && !x.conv && x.sub.length > 2), JSON.stringify(per));
  await p.click('#mpSubj [data-k=khtn]'); await p.waitForTimeout(350); let L = await lib(p);
  r = await p.evaluate(() => MOPHONG.items.filter((it) => ['ly', 'hoa', 'sinh'].includes(it.s) && MOPHONG.grades(it).some((g) => g <= 9)).length);
  check('KHTN: lọc mục lớp 6–9 của Vật lí, Hóa học, Sinh học, không có Toán', L.length > 0 && L.length === r && L.every((x) => x.s !== 'toan'), L.length + ' / ' + r);
  r = await p.evaluate(() => Object.fromEntries(['toan.xs.rut-bi', 'toan.xs.dong-xu-xuc-xac', 'toan.hh.lang-tru-chop', 'toan.tk.ngoai-le', 'toan.xs.uoc-luong-pi', 'toan.tc.tra-gop', 'toan.hh.conic'].map((id) => { const it = MOPHONG.items.find((x) => x.id === id); return [id, MOPHONG.lop(it) + (it.fit ? ' ' + it.fit : '')]; })));
  check('Nhãn lớp Toán đã sửa theo chương trình (#2 Toán 11, 12, #3 Toán 6, 8, 9, #11 Toán 7, 8, 11, #9 mở rộng, π Toán 8 mở rộng, chuyên đề 12.3, 10.3)', r['toan.xs.rut-bi'] === 'Toán 11, 12' && r['toan.xs.dong-xu-xuc-xac'] === 'Toán 6, 8, 9' && r['toan.hh.lang-tru-chop'] === 'Toán 7, 8, 11' && r['toan.tk.ngoai-le'] === 'Toán 10 mo_rong' && r['toan.xs.uoc-luong-pi'] === 'Toán 8 mo_rong' && /12\.3/.test(r['toan.tc.tra-gop']) && /10\.3/.test(r['toan.hh.conic']), JSON.stringify(r));

  // mở lần lượt từng mục
  const bad = [];
  for (const k of ['ly', 'hoa', 'sinh', 'toan']) { await p.click(`#mpSubj [data-k=${k}]`); await p.waitForTimeout(250);
    for (const it of await lib(p)) { await p.click(`#v-mo-phong [data-lk=mp][data-id="${it.id}"]`); await p.waitForTimeout(120);
      if (it.v2) { const o = await p.evaluate((id) => ({ cur: document.querySelector(`#mp2Lib [data-id="${id}"]`)?.getAttribute('aria-current'), ok: MPS2.cur === id && !!document.querySelector('#v-mo-phong .mp2') }), it.id); if (o.cur !== 'true' || !o.ok) bad.push(it.id + ' ' + JSON.stringify(o)); continue; }
      const o = await p.evaluate((id) => { const x = document.querySelector(`#v-mo-phong #bdLib [data-id="${id}"]`), m = MOPHONG.items.find((z) => z.id === id), sim = BENCH.simK();
        const vis = sim ? !document.querySelector('#bdSim').hidden && document.querySelector('#simHost canvas') : !document.querySelector('#bdMain').hidden && document.querySelector('#bdTitle').textContent === m.n;
        return { cur: x && x.getAttribute('aria-current'), ok: !!vis && (m.t === 'sim' ? sim === m.n : !sim) && BENCH.cur === m.s, conv: getComputedStyle(document.querySelector(sim ? '#bdSim .bdconv' : '#bdMain .bdconv')).display !== 'none' }; }, it.id);
      if (o.cur !== 'true' || !o.ok || !o.conv) bad.push(it.id + ' ' + JSON.stringify(o)); } }
  check('Bấm từng mục trong 91 mục: mở đúng mục trên khung mới, mục đang mở được tô', bad.length === 0, bad.slice(0, 4).join(' | '));
  r = await p.evaluate(() => ({ tp: document.querySelectorAll('#v-mo-phong #soTP,#v-mo-phong #fpTP,#v-mo-phong [id$="TP"]:not([hidden])').length, txt: /ToánPad|Giả lập máy tính|CASIO/i.test(Array.from(document.querySelectorAll('#v-mo-phong button:not([hidden])')).filter((x) => x.offsetParent).map((x) => x.textContent).join(' ')),
    bench: !!document.querySelector('#v-mo-phong #bdBench, #v-mo-phong #bdLeft'), db: typeof window.__dbCalls }));
  check('Không có nút sang ToánPad, Giả lập máy tính trong Mô phỏng (PHS_FLAGS tắt); không còn bàn thí nghiệm, tab Thiết bị, hàng chủ đề', r.tp === 0 && !r.txt && !r.bench, JSON.stringify(r));
  // gọi toToanPad trong lúc dùng các mục Toán: không được có
  await p.evaluate(() => { window.__tp = 0; const o = window.toToanPad; window.toToanPad = function () { window.__tp++; return o && o.apply(this, arguments); }; });
  await p.click('#mpSubj [data-k=toan]'); await p.waitForTimeout(200);
  for (const id of ['toan.hh.lang-tru-chop', 'toan.ds.ham-bac-hai', 'toan.ds.mu-logarit']) { await p.click(`#v-mo-phong [data-lk=mp][data-id="${id}"]`); await p.waitForTimeout(150); await p.evaluate(() => Array.from(document.querySelectorAll('#mpZ3 button,#mpZ4 button,#mpZ5 button,#mpZ7 button')).forEach((x) => { if (!/Xóa|Lưu/.test(x.textContent)) try { x.click(); } catch (e) {} })); }
  check('Các mục Toán: bấm mọi nút trong khung kết quả không gửi lệnh sang ToánPad', (await p.evaluate(() => window.__tp)) === 0);

  // dữ liệu cũ đã chuyển
  r = MIG;
  check('Chuyển dữ liệu cũ: bài đã lưu của bàn Toán sang Mô phỏng, bài Vật lí ở lại Thí nghiệm ảo; bàn đang mở kiểu cũ của Mô phỏng không còn', r.tn.join() === 'Mạch của tôi' && r.mpLeft.length === 0 && r.oldToan === null && r.subj === 'ly' && r.oldsimk === null && r.conv === 1, JSON.stringify(r));
  const byN = Object.fromEntries(r.mp.map((x) => [x[0], x]));
  check('Phiên bản 109: mọi bài đã lưu kiểu cũ thành bài lưu của khung mới (v2) – bài Toán (nhóm xs, không có tên mẫu) gắn mục đầu của nhóm Xác suất; bài tự lắp gắn mục đầu nhóm cùng tên bàn', r.mp.length === 3 && r.mp.every((x) => x[1] === 1) && /^toan\.xs\./.test(byN['Xúc xắc lớp 7A'][2]) && /^sinh\.dt\./.test(byN['Bàn sinh tự lắp'][2]), JSON.stringify(r.mp));
  check('Bài có mẫu cùng tên mở đúng mục ly.song.song-dung, giữ thông số trùng tên trong khoảng (f = 30 Hz), bỏ thông số ngoài khoảng (L = 9 m)', byN['Sóng dây của tôi'][2] === 'ly.song.song-dung' && JSON.stringify(byN['Sóng dây của tôi'][3]) === '{"f":30}', JSON.stringify(byN['Sóng dây của tôi']));
  await p.click('#mpSubj [data-k=toan]'); await p.waitForTimeout(250);
  r = await p.evaluate(() => Array.from(document.querySelectorAll('#v-mo-phong :is(#bdLib,#mp2Lib) [data-lk=saved]')).map((x) => x.firstChild.textContent));
  check('Bài đã lưu của bàn Toán hiện ở nhóm “Mô phỏng đã lưu” của môn Toán', r.join() === 'Xúc xắc lớp 7A', JSON.stringify(r));
  await p.click('#mpSubj [data-k=ly]'); await p.waitForTimeout(250);
  await p.evaluate(() => Array.from(document.querySelectorAll('#v-mo-phong [data-lk=saved]')).find((x) => x.firstChild.textContent === 'Sóng dây của tôi').click()); await p.waitForTimeout(300);
  r = await p.evaluate(() => ({ cur: MPS2.cur, f: MPS2.state && MPS2.state.p.f, L: MPS2.state && MPS2.state.p.L, bench: !!document.querySelector('#v-mo-phong #bdWrap') }));
  check('Bấm bài đã chuyển: mở khung mới đúng mục, f = 30 Hz, L mặc định 1,2 m; Mô phỏng không còn gắn bàn thí nghiệm cũ', r.cur === 'ly.song.song-dung' && r.f === 30 && r.L === 1.2 && !r.bench, JSON.stringify(r));

  // Thí nghiệm ảo
  await p.evaluate(() => { location.hash = '#thi-nghiem'; }); await p.waitForTimeout(900);
  const names = await p.evaluate(() => MOPHONG.items.map((it) => it.t === 'sim' ? LAB.SIMS.find((z) => z.k === it.n).n : it.n));
  r = await p.evaluate(() => ({ subj: Array.from(document.querySelectorAll('#bdSubj button')).map((x) => x.dataset.k), inTna: !!document.querySelector('#v-thi-nghiem #bdWrap'), bench: document.querySelector('#v-thi-nghiem #bdBench') && !document.querySelector('#v-thi-nghiem #bdBench').hidden, title: document.querySelector('#bdTitle').textContent }));
  check('Thí nghiệm ảo: chỉ còn Vật lý, Hóa học, Sinh học; bàn trở về phân hệ của mình', r.subj.join() === 'ly,hoa,sinh' && r.inTna && r.bench, JSON.stringify(r));
  const hits = [], cnt = {};
  for (const k of ['ly', 'hoa', 'sinh']) { await p.click(`#bdSubj [data-k=${k}]`); await p.waitForTimeout(250);
    const o = await p.evaluate(() => { const L = []; let bn = 0; for (const x of Array.from(document.querySelectorAll('#bdBench button'))) { x.click(); bn++; document.querySelectorAll('#v-thi-nghiem #bdLib .litem:not(.k-saved)').forEach((l) => L.push(l.firstChild.textContent)); } return { L, bn, benches: Array.from(document.querySelectorAll('#bdBench button')).map((x) => x.textContent) }; });
    cnt[k] = new Set(o.L).size; o.L.forEach((t) => { if (names.includes(t)) hits.push(k + ': ' + t); }); if (k === 'hoa') cnt.hoaNt = o.benches.includes('Nguyên tử, phân tử'); }
  check('Thí nghiệm ảo không còn mục nào đã chuyển (kể cả 8 mô phỏng hoàn chỉnh); bàn Nguyên tử, phân tử không còn', hits.length === 0 && cnt.hoaNt === false && cnt.ly === 58 /* 54 + 4 bài tách theo lớp; 48 + 6 bài Phòng thực hành, dụng cụ đo (giai đoạn 4) + bài đo E, r bằng cảm biến (phiên bản 91) */ && cnt.hoa === 39 && cnt.sinh === 29, hits.slice(0, 5).join(' | ') + ' ' + JSON.stringify(cnt));
  r = await p.evaluate(() => Array.from(document.querySelectorAll('#v-thi-nghiem .bdconv')).filter((x) => getComputedStyle(x).display !== 'none').length);
  check('Thí nghiệm ảo không hiện nhãn “Đang chuyển đổi”', r === 0);
  // quay lại Mô phỏng: vẫn đúng mục, trạng thái riêng
  await p.evaluate(() => { location.hash = '#mo-phong'; }); await p.waitForTimeout(900);
  r = await p.evaluate(() => ({ inMp: !!document.querySelector('#v-mo-phong .mp2'), cur: MPS2.cur, n: document.querySelectorAll('#v-mo-phong #mp2Lib [data-lk=mp]').length }));
  check('Trở lại Mô phỏng: mục đang mở vẫn ở khung mới, danh mục đủ', r.inMp && !!r.cur && r.n > 0, JSON.stringify(r));
  // STEM vẫn mượn bàn được
  await p.evaluate(() => { location.hash = '#stem'; }); await p.waitForTimeout(900);
  r = await p.evaluate(() => ({ mode: BENCH.mode, cur: BENCH.cur }));
  check('Sang STEM: bàn ở chế độ thường, môn STEM', r.mode === 'tna' && r.cur === 'stem', JSON.stringify(r));
  await p.close();

  // NoteMath: hình chụp cũ từ Thí nghiệm ảo của bài đã chuyển mở lại ở Mô phỏng; bài ở lại thì mở ở Thí nghiệm ảo
  p = await open({ width: 1440, height: 900 }, 'notemath');
  r = await p.evaluate(() => [MOPHONG.find({ app: 'lab', subj: 'ly', title: 'Sóng dừng trên dây' })?.id, MOPHONG.find({ app: 'lab', subj: 'toan', title: 'Tổng Riemann và tích phân' })?.id, MOPHONG.find({ app: 'lab', subj: 'sinh', title: 'Phép lai Menđen', sim: true })?.id, MOPHONG.find({ app: 'lab', subj: 'ly', title: 'Mạch nối tiếp: đo I và U' })]);
  check('Bảng bí danh: tên bài cũ → mục Mô phỏng; bài Thí nghiệm ảo không bị nhận nhầm', r[0] === 'ly.song.song-dung' && r[1] === 'toan.ds.tong-riemann' && r[2] === 'sinh.dt.lai-mendel' && r[3] === null, JSON.stringify(r));
  await p.evaluate(() => NOTEMATH.app.bus.emit('content:open-source', { source: { app: 'lab', subj: 'toan', title: 'Tổng Riemann và tích phân' } }, 'core')); await p.waitForTimeout(1300);
  r = await p.evaluate(() => ({ v: curView, id: MPS2.cur, t: document.querySelector('#mp2Title')?.textContent }));
  check('“Mở lại” hình chụp cũ của bài Toán: mở ở Mô phỏng, đúng mục (khung mới)', r.v === 'mo-phong' && r.id === 'toan.ds.tong-riemann' && r.t === 'Tổng Riemann và tích phân', JSON.stringify(r));
  await p.evaluate(() => { location.hash = '#notemath'; }); await p.waitForTimeout(700);
  await p.evaluate(() => NOTEMATH.app.bus.emit('content:open-source', { source: { app: 'lab', subj: 'sinh', title: 'Phép lai Menđen', sim: true } }, 'core')); await p.waitForTimeout(1300);
  r = await p.evaluate(() => ({ v: curView, id: MPS2.cur, subj: document.querySelector('#mpSubj [aria-selected="true"]')?.dataset.k }));
  check('“Mở lại” hình chụp mô phỏng hoàn chỉnh (Phép lai Menđen): mở ở Mô phỏng, môn Sinh học', r.v === 'mo-phong' && r.id === 'sinh.dt.lai-mendel' && r.subj === 'sinh', JSON.stringify(r));
  await p.evaluate(() => { location.hash = '#notemath'; }); await p.waitForTimeout(700);
  await p.evaluate(() => NOTEMATH.app.bus.emit('content:open-source', { source: { app: 'lab', subj: 'ly', title: 'Mạch nối tiếp: đo I và U' } }, 'core')); await p.waitForTimeout(1300);
  r = await p.evaluate(() => ({ v: curView, t: document.querySelector('#bdTitle').textContent, mode: BENCH.mode }));
  check('“Mở lại” bài ở lại Thí nghiệm ảo: vẫn mở ở Thí nghiệm ảo', r.v === 'thi-nghiem' && r.t === 'Mạch nối tiếp: đo I và U' && r.mode === 'tna', JSON.stringify(r));
  await p.close();

  // Cấu trúc phân tử đợt 3, Việc 18: mục VSEPR có nút “Mở trong Cấu trúc phân tử” – đúng 7 phân tử, chế độ VSEPR; không hiện khi thiếu window.PHANTU
  p = await open({ width: 1440, height: 900 }, 'mo-phong');
  const vsOpen = async () => { await p.evaluate(() => { location.hash = '#mo-phong'; }); await p.waitForTimeout(400); await p.evaluate(() => MOPHONG.open('hoa.nt.vsepr')); await p.waitForTimeout(700); };
  const got = [];
  for (const k of ['BeCl2', 'CO2', 'BF3', 'SO2', 'CH4', 'NH3', 'H2O']) {
    await vsOpen(); await p.selectOption('#v-mo-phong select[data-k="m"]', k); await p.waitForTimeout(150);
    await p.click('#mp2Link'); await p.waitForTimeout(700);
    got.push(await p.evaluate(() => { const st = PHANTU.state, m = PHANTU.mol(), c = st.sel[0]; return [curView, st.k, st.mode, c != null && PT_MODEL.nb(m, c).length >= 2, !!document.querySelector('#ptInfo .pt-vs dl')].join(); })); }
  check('Mục VSEPR → nút “Mở trong Cấu trúc phân tử”: 7 phân tử mở đúng, chế độ Xem với nút Hình học (gộp VSEPR vào Xem, phiên bản 133), tự chọn nguyên tử trung tâm, có bảng VSEPR',
    got.every((g, i) => g === 'phan-tu,' + ['BeCl2', 'CO2', 'BF3', 'SO2', 'CH4', 'NH3', 'H2O'][i] + ',xem,true,true'), got.join(' | '));
  await vsOpen(); r = await p.evaluate(() => { const a = !!document.querySelector('#mp2Link'), cls = document.querySelector('#mp2Link').className; const it = MOPHONG.items.find((x) => x.id === 'hoa.nt.vsepr');
    const keep = window.PHANTU; delete window.PHANTU; MPS2.close(); MOPHONG.openItem(it); const b = !!document.querySelector('#mp2Link'); window.PHANTU = keep;
    MPS2.close(); MOPHONG.openItem(MOPHONG.items.find((x) => x.id === 'toan.ds.ham-bac-hai')); const c = !!document.querySelector('#mp2Link'); return [a, cls, b, c]; });
  check('Nút là nút liên kết phân hệ (.btn.go); không hiện khi thiếu window.PHANTU; mục khác không có nút', r[0] && /\bgo\b/.test(r[1]) && !r[2] && !r[3], JSON.stringify(r));
  // Phiên bản 117 (R6 của docs/ve-3d/SPEC.md): tinh thể NaCl → Cấu trúc phân tử, chế độ Tinh thể – phức chất, mạng 2 × 2 × 2; KCl, MgO không có nút
  const naOpen = async () => { await p.evaluate(() => { location.hash = '#mo-phong'; }); await p.waitForTimeout(400); await p.evaluate(() => MOPHONG.open('hoa.nt.tinh-the-nacl')); await p.waitForTimeout(600); };
  await naOpen(); await p.evaluate(() => { const E = PHS.errors(); window.__e0 = Object.keys(E).reduce((t, k) => t + E[k].length, 0); });
  const vis = () => p.evaluate(() => { const b = document.querySelector('#mp2Link'); return !!b && !b.hidden && b.offsetParent !== null; });
  const v0 = await vis();
  await p.selectOption('#v-mo-phong select[data-k="k"]', 'KCl'); await p.waitForTimeout(150); const v1 = await vis();
  await p.selectOption('#v-mo-phong select[data-k="k"]', 'MgO'); await p.waitForTimeout(150); const v2 = await vis();
  await p.selectOption('#v-mo-phong select[data-k="k"]', 'NaCl'); await p.waitForTimeout(150); const v3 = await vis();
  check('Tinh thể NaCl: có nút “Mở trong Cấu trúc phân tử”; chọn KCl, MgO thì ẩn, chọn lại NaCl thì hiện', v0 && !v1 && !v2 && v3, [v0, v1, v2, v3].join());
  await p.click('#mp2Link'); await p.waitForTimeout(900);
  r = await p.evaluate(() => ({ v: curView, mode: PHANTU.state.mode, c: PHANTU.crystal ? PHANTU.crystal.state : null, n: document.querySelectorAll('#ptMode [aria-pressed="true"], #ptMode [aria-selected="true"]').length, t: (document.querySelector('#ptMode [aria-pressed="true"], #ptMode [aria-selected="true"]') || {}).textContent, err: ((E) => Object.keys(E).reduce((t, k) => t + E[k].length, 0))(PHS.errors()) - window.__e0 }));
  check('Bấm nút: sang Cấu trúc phân tử, chế độ Tinh thể – phức chất, mạng NaCl 2 × 2 × 2, sổ lỗi PHS không thêm lỗi', r.v === 'phan-tu' && r.mode === 'tinhthe' && r.err === 0 && r.c && r.c.k === 'nacl' && r.c.n === 2 && r.c.ions === 125, JSON.stringify(r));
  await p.close();

  // English, tối, 400 px
  p = await open({ width: 1440, height: 900 }, 'mo-phong', { 'phs.lang': '"en"', 'phs.theme': '"dark"' });
  r = await p.evaluate(() => ({ h1: document.querySelector('#v-mo-phong .vhead h1').textContent, subj: Array.from(document.querySelectorAll('#mpSubj button')).map((x) => x.textContent).join('|'), conv: document.querySelector('#v-mo-phong .mpb.conv')?.textContent, q: document.querySelector('#mp2Q').placeholder, rail: document.querySelector('#side a[data-v="mo-phong"]').textContent.trim(), bg: getComputedStyle(document.body).backgroundColor }));
  check('English, giao diện tối: tên, môn, nhãn, ô tìm bằng tiếng Anh, nền tối', r.h1 === 'Simulations' && r.subj === 'Natural Science|Physics|Chemistry|Biology|Maths' && !r.conv && r.q === 'Search simulations…' && r.rail === 'Simulations' && /rgb\(([0-3]\d|\d),/.test(r.bg), JSON.stringify(r));
  await p.close();
  p = await open({ width: 400, height: 800 }, 'mo-phong');
  r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, n: document.querySelectorAll('#v-mo-phong #mp2Lib [data-lk=mp]').length, cv: document.querySelector('#mpCvA').getBoundingClientRect().width }));
  check('Rộng 400 px: không cuộn ngang, danh mục và sân khấu hiện', r.sw <= r.iw && r.n > 0 && r.cv > 300, JSON.stringify(r));
  await p.close();
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${results.filter(Boolean).length}/${results.length} kiểm tra đạt`); process.exit(results.every(Boolean) ? 0 : 1);
})();
