// Phân hệ Mô phỏng (giai đoạn 1 kế hoạch tách hai phân hệ): 66 mục chuyển từ Thí nghiệm ảo chạy bằng bàn cũ, nhãn “Đang chuyển đổi”;
// Thí nghiệm ảo không còn mục Mô phỏng, không còn môn Toán; bài đã lưu của bàn Toán chuyển sang; hình chụp NoteMath cũ mở lại ở Mô phỏng;
// không có nút, lời gọi sang ToánPad / Giả lập máy tính khi PHS_FLAGS tắt; English, tối, 400 px. Chạy trong plat: node tests/t_mophong.js
const { chromium } = require('playwright'); const path = require('path');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const URL = 'file://' + path.resolve('dist/index.html');
const OLD = { // dữ liệu của người dùng trước khi tách: bài đã lưu, bàn Toán đang mở, môn Toán đang chọn
  'phs.bench.saved': JSON.stringify([{ n: 'Xúc xắc lớp 7A', subj: 'toan', at: 1, d: { bench: 'xs', items: [{ id: 'a', t: 'khong-co', x: 1, y: 1, p: {} }], wires: [], x: {} } }, { n: 'Mạch của tôi', subj: 'ly', at: 2, d: { bench: 'dien', items: [], wires: [], x: {} } }]),
  'phs.bench.subj': '"toan"', 'phs.bench.toan': JSON.stringify({ bench: 'tk', items: [], wires: [], x: { title_tk: 'Mẫu số liệu ghép nhóm, histogram' } }),
  'phs.bench.simk.ly': '"proj"', 'phs.bench.ly': JSON.stringify({ bench: 'song', items: [], wires: [], x: { title_song: 'Sóng dừng trên dây' } }) };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, hash, init) => { const p = await b.newPage({ viewport: vp }); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { if (!sessionStorage.getItem('__init')) { localStorage.clear(); sessionStorage.setItem('__init', '1'); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); } localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1, notemath: true, 'mo-phong': true, 'thi-nghiem': true })); }, init);
    await p.goto(URL + '#' + hash); await p.waitForTimeout(1800); return p; };
  const lib = (p) => p.evaluate(() => Array.from(document.querySelectorAll('#v-mo-phong #bdLib [data-lk=mp], #v-mo-phong #mp2Lib [data-lk=mp]')).map((x) => ({ v2: !!x.dataset.v2, id: x.dataset.id, s: x.dataset.s, n: x.firstChild.textContent, cur: x.getAttribute('aria-current'), conv: !!x.querySelector('.mpb.conv'), sub: x.querySelector('small').textContent })));

  let p = await open({ width: 1440, height: 900 }, 'mo-phong', OLD);
  const MIG = await p.evaluate(() => ({ mp: store.get('mophong.saved', []).map((x) => x.n), tn: store.get('bench.saved', []).map((x) => x.n), mpToan: !!store.get('bench.mp.toan', null), oldToan: store.get('bench.toan', null), subj: store.get('bench.subj'), simk: store.get('bench.mp.simk.ly'), oldsimk: store.get('bench.simk.ly', null), lyMp: !!store.get('bench.mp.ly', null) }));
  let r = await p.evaluate(() => ({ rail: Array.from(document.querySelectorAll('#side a[data-v]')).map((a) => a.dataset.v), cur: document.querySelector('#side a[aria-current]')?.dataset.v,
    h1: document.querySelector('#v-mo-phong .vhead h1').textContent, intro: document.querySelector('#v-mo-phong .vhead p').textContent, subj: Array.from(document.querySelectorAll('#mpSubj button')).map((x) => x.textContent),
    mod: getComputedStyle(document.querySelector('#v-mo-phong')).getPropertyValue('--mod').trim(), mc: document.querySelector('#side a[data-v="mo-phong"]').style.getPropertyValue('--mc'), n: MOPHONG.items.length }));
  check('Thanh phân hệ: Mô phỏng đứng sau Soạn đề, trước Thí nghiệm ảo, màu tím hoa cà #AE3EC9, đang mở', r.rail.slice(0, 4).join() === 'notemath,soan-de,mo-phong,thi-nghiem' && r.cur === 'mo-phong' && /AE3EC9/i.test(r.mc) && /AE3EC9/i.test(r.mod), JSON.stringify(r));
  check('Đầu phân hệ: tên Mô phỏng, lời giới thiệu theo đặc tả, nút chọn KHTN · Vật lí · Hóa học · Sinh học · Toán', r.h1 === 'Mô phỏng' && /^Quan sát hiện tượng, đổi từng đại lượng/.test(r.intro) && /dùng phân hệ Thí nghiệm ảo\.$/.test(r.intro) && r.subj.join('|') === 'KHTN|Vật lí|Hóa học|Sinh học|Toán', JSON.stringify(r));
  check('Danh mục có đủ 66 mục', r.n === 66, String(r.n));
  const per = {}; let all = []; const want = { ly: 12, hoa: 7, sinh: 13, toan: 34 };
  for (const k of ['ly', 'hoa', 'sinh', 'toan']) { await p.click(`#mpSubj [data-k=${k}]`); await p.waitForTimeout(350); const L = await lib(p); per[k] = L.length; all = all.concat(L); }
  check('Mỗi môn đủ mục: Vật lí 12, Hóa học 7, Sinh học 13, Toán 34 (cộng 66), mỗi mục có nhãn lớp, nhãn “Đang chuyển đổi” trừ 4 mục đã viết mới (giai đoạn 6)', Object.keys(want).every((k) => per[k] === want[k]) && all.length === 66 && all.every((x) => (x.v2 ? !x.conv : x.conv) && x.sub.length > 2) && all.filter((x) => x.v2).length === 4, JSON.stringify(per));
  await p.click('#mpSubj [data-k=khtn]'); await p.waitForTimeout(350); let L = await lib(p);
  r = await p.evaluate(() => MOPHONG.items.filter((it) => ['ly', 'hoa', 'sinh'].includes(it.s) && MOPHONG.grades(it).some((g) => g <= 9)).length);
  check('KHTN: lọc mục lớp 6–9 của Vật lí, Hóa học, Sinh học, không có Toán', L.length > 0 && L.length === r && L.every((x) => x.s !== 'toan'), L.length + ' / ' + r);
  r = await p.evaluate(() => Object.fromEntries(['toan.xs.rut-bi', 'toan.xs.dong-xu-xuc-xac', 'toan.hh.lang-tru-chop', 'toan.tk.ngoai-le', 'toan.xs.uoc-luong-pi', 'toan.tc.tra-gop', 'toan.hh.conic'].map((id) => { const it = MOPHONG.items.find((x) => x.id === id); return [id, MOPHONG.lop(it) + (it.fit ? ' ' + it.fit : '')]; })));
  check('Nhãn lớp Toán đã sửa theo chương trình (#2 Toán 12, #3 Toán 6, 8, 9, #11 Toán 7, 8, 11, #9 mở rộng, π Toán 8, 9 mở rộng, chuyên đề 12.3, 10.3)', r['toan.xs.rut-bi'] === 'Toán 12' && r['toan.xs.dong-xu-xuc-xac'] === 'Toán 6, 8, 9' && r['toan.hh.lang-tru-chop'] === 'Toán 7, 8, 11' && r['toan.tk.ngoai-le'] === 'Toán 10 mo_rong' && r['toan.xs.uoc-luong-pi'] === 'Toán 8, 9 mo_rong' && /12\.3/.test(r['toan.tc.tra-gop']) && /10\.3/.test(r['toan.hh.conic']), JSON.stringify(r));

  // mở lần lượt từng mục
  const bad = [];
  for (const k of ['ly', 'hoa', 'sinh', 'toan']) { await p.click(`#mpSubj [data-k=${k}]`); await p.waitForTimeout(250);
    for (const it of await lib(p)) { await p.click(`#v-mo-phong [data-lk=mp][data-id="${it.id}"]`); await p.waitForTimeout(120);
      if (it.v2) { const o = await p.evaluate((id) => ({ cur: document.querySelector(`#mp2Lib [data-id="${id}"]`)?.getAttribute('aria-current'), ok: MPS2.cur === id && !!document.querySelector('#v-mo-phong .mp2') }), it.id); if (o.cur !== 'true' || !o.ok) bad.push(it.id + ' ' + JSON.stringify(o)); continue; }
      const o = await p.evaluate((id) => { const x = document.querySelector(`#v-mo-phong #bdLib [data-id="${id}"]`), m = MOPHONG.items.find((z) => z.id === id), sim = BENCH.simK();
        const vis = sim ? !document.querySelector('#bdSim').hidden && document.querySelector('#simHost canvas') : !document.querySelector('#bdMain').hidden && document.querySelector('#bdTitle').textContent === m.n;
        return { cur: x && x.getAttribute('aria-current'), ok: !!vis && (m.t === 'sim' ? sim === m.n : !sim) && BENCH.cur === m.s, conv: getComputedStyle(document.querySelector(sim ? '#bdSim .bdconv' : '#bdMain .bdconv')).display !== 'none' }; }, it.id);
      if (o.cur !== 'true' || !o.ok || !o.conv) bad.push(it.id + ' ' + JSON.stringify(o)); } }
  check('Bấm từng mục trong 66 mục: mở đúng bài trên bàn hoặc mô phỏng hoàn chỉnh, mục đang mở được tô, tiêu đề có nhãn “Đang chuyển đổi”', bad.length === 0, bad.slice(0, 4).join(' | '));
  r = await p.evaluate(() => ({ tp: document.querySelectorAll('#v-mo-phong #soTP,#v-mo-phong #fpTP,#v-mo-phong [id$="TP"]:not([hidden])').length, txt: /ToánPad|Giả lập máy tính|CASIO/i.test(Array.from(document.querySelectorAll('#v-mo-phong button:not([hidden])')).filter((x) => x.offsetParent).map((x) => x.textContent).join(' ')),
    left: getComputedStyle(document.querySelector('#bdLeft')).display, bench: getComputedStyle(document.querySelector('#bdBench')).display, db: typeof window.__dbCalls }));
  check('Không có nút sang ToánPad, Giả lập máy tính trong Mô phỏng (PHS_FLAGS tắt); không có tab Thiết bị, hàng chủ đề', r.tp === 0 && !r.txt && r.left === 'none' && r.bench === 'none', JSON.stringify(r));
  // gọi toToanPad trong lúc dùng các mục Toán: không được có
  await p.evaluate(() => { window.__tp = 0; const o = window.toToanPad; window.toToanPad = function () { window.__tp++; return o && o.apply(this, arguments); }; });
  await p.click('#mpSubj [data-k=toan]'); await p.waitForTimeout(200);
  for (const id of ['toan.hh.lang-tru-chop', 'toan.ds.ham-bac-hai', 'toan.ds.mu-logarit']) { await p.click(`#v-mo-phong #bdLib [data-id="${id}"]`); await p.waitForTimeout(150); await p.evaluate(() => Array.from(document.querySelectorAll('#bdOut button,#bdProps button')).forEach((x) => { if (!/Xóa|Lưu/.test(x.textContent)) try { x.click(); } catch (e) {} })); }
  check('Các mục Toán: bấm mọi nút trong khung kết quả không gửi lệnh sang ToánPad', (await p.evaluate(() => window.__tp)) === 0);

  // dữ liệu cũ đã chuyển
  r = MIG;
  check('Chuyển dữ liệu cũ: bài đã lưu của bàn Toán sang Mô phỏng, bài Vật lí ở lại; bàn Toán, bàn Sóng dừng, mô phỏng ném xiên đang mở chuyển sang khóa của Mô phỏng', r.mp.join() === 'Xúc xắc lớp 7A' && r.tn.join() === 'Mạch của tôi' && r.mpToan && r.oldToan === null && r.subj === 'ly' && r.simk === 'proj' && r.oldsimk === null && r.lyMp, JSON.stringify(r));
  await p.click('#mpSubj [data-k=toan]'); await p.waitForTimeout(250);
  r = await p.evaluate(() => Array.from(document.querySelectorAll('#v-mo-phong #bdLib [data-lk=saved]')).map((x) => x.firstChild.textContent));
  check('Bài đã lưu của bàn Toán hiện ở nhóm “Mô phỏng đã lưu” của môn Toán', r.join() === 'Xúc xắc lớp 7A', JSON.stringify(r));

  // Thí nghiệm ảo
  await p.evaluate(() => { location.hash = '#thi-nghiem'; }); await p.waitForTimeout(900);
  const names = await p.evaluate(() => MOPHONG.items.map((it) => it.t === 'sim' ? LAB.SIMS.find((z) => z.k === it.n).n : it.n));
  r = await p.evaluate(() => ({ subj: Array.from(document.querySelectorAll('#bdSubj button')).map((x) => x.dataset.k), inTna: !!document.querySelector('#v-thi-nghiem #bdWrap'), bench: document.querySelector('#v-thi-nghiem #bdBench') && !document.querySelector('#v-thi-nghiem #bdBench').hidden, title: document.querySelector('#bdTitle').textContent }));
  check('Thí nghiệm ảo: chỉ còn Vật lý, Hóa học, Sinh học; bàn trở về phân hệ của mình', r.subj.join() === 'ly,hoa,sinh' && r.inTna && r.bench, JSON.stringify(r));
  const hits = [], cnt = {};
  for (const k of ['ly', 'hoa', 'sinh']) { await p.click(`#bdSubj [data-k=${k}]`); await p.waitForTimeout(250);
    const o = await p.evaluate(() => { const L = []; let bn = 0; for (const x of Array.from(document.querySelectorAll('#bdBench button'))) { x.click(); bn++; document.querySelectorAll('#v-thi-nghiem #bdLib .litem:not(.k-saved)').forEach((l) => L.push(l.firstChild.textContent)); } return { L, bn, benches: Array.from(document.querySelectorAll('#bdBench button')).map((x) => x.textContent) }; });
    cnt[k] = new Set(o.L).size; o.L.forEach((t) => { if (names.includes(t)) hits.push(k + ': ' + t); }); if (k === 'hoa') cnt.hoaNt = o.benches.includes('Nguyên tử, phân tử'); }
  check('Thí nghiệm ảo không còn mục nào đã chuyển (kể cả 8 mô phỏng hoàn chỉnh); bàn Nguyên tử, phân tử không còn', hits.length === 0 && cnt.hoaNt === false && cnt.ly === 55 /* 48 + 6 bài Phòng thực hành, dụng cụ đo (giai đoạn 4) + bài đo E, r bằng cảm biến (phiên bản 91) */ && cnt.hoa === 41 && cnt.sinh === 35, hits.slice(0, 5).join(' | ') + ' ' + JSON.stringify(cnt));
  r = await p.evaluate(() => Array.from(document.querySelectorAll('#v-thi-nghiem .bdconv')).filter((x) => getComputedStyle(x).display !== 'none').length);
  check('Thí nghiệm ảo không hiện nhãn “Đang chuyển đổi”', r === 0);
  // quay lại Mô phỏng: vẫn đúng mục, trạng thái riêng
  await p.evaluate(() => { location.hash = '#mo-phong'; }); await p.waitForTimeout(900);
  r = await p.evaluate(() => ({ inMp: !!document.querySelector('#v-mo-phong #bdWrap'), mode: BENCH.mode, n: document.querySelectorAll('#v-mo-phong #bdLib [data-lk=mp]').length }));
  check('Trở lại Mô phỏng: bàn gắn lại ở chế độ Mô phỏng, danh mục đủ', r.inMp && r.mode === 'mp' && r.n > 0, JSON.stringify(r));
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
  r = await p.evaluate(() => ({ v: curView, t: document.querySelector('#bdTitle').textContent, cur: BENCH.cur, mode: BENCH.mode }));
  check('“Mở lại” hình chụp cũ của bài Toán: mở ở Mô phỏng, đúng bài', r.v === 'mo-phong' && r.t === 'Tổng Riemann và tích phân' && r.cur === 'toan' && r.mode === 'mp', JSON.stringify(r));
  await p.evaluate(() => { location.hash = '#notemath'; }); await p.waitForTimeout(700);
  await p.evaluate(() => NOTEMATH.app.bus.emit('content:open-source', { source: { app: 'lab', subj: 'sinh', title: 'Phép lai Menđen', sim: true } }, 'core')); await p.waitForTimeout(1300);
  r = await p.evaluate(() => ({ v: curView, sim: BENCH.simK(), subj: document.querySelector('#mpSubj [aria-selected="true"]')?.dataset.k }));
  check('“Mở lại” hình chụp mô phỏng hoàn chỉnh (Phép lai Menđen): mở ở Mô phỏng, môn Sinh học', r.v === 'mo-phong' && r.sim === 'mend' && r.subj === 'sinh', JSON.stringify(r));
  await p.evaluate(() => { location.hash = '#notemath'; }); await p.waitForTimeout(700);
  await p.evaluate(() => NOTEMATH.app.bus.emit('content:open-source', { source: { app: 'lab', subj: 'ly', title: 'Mạch nối tiếp: đo I và U' } }, 'core')); await p.waitForTimeout(1300);
  r = await p.evaluate(() => ({ v: curView, t: document.querySelector('#bdTitle').textContent, mode: BENCH.mode }));
  check('“Mở lại” bài ở lại Thí nghiệm ảo: vẫn mở ở Thí nghiệm ảo', r.v === 'thi-nghiem' && r.t === 'Mạch nối tiếp: đo I và U' && r.mode === 'tna', JSON.stringify(r));
  await p.close();

  // English, tối, 400 px
  p = await open({ width: 1440, height: 900 }, 'mo-phong', { 'phs.lang': '"en"', 'phs.theme': '"dark"' });
  r = await p.evaluate(() => ({ h1: document.querySelector('#v-mo-phong .vhead h1').textContent, subj: Array.from(document.querySelectorAll('#mpSubj button')).map((x) => x.textContent).join('|'), conv: document.querySelector('#v-mo-phong .mpb.conv')?.textContent, q: document.querySelector('#bdQ').placeholder, rail: document.querySelector('#side a[data-v="mo-phong"]').textContent.trim(), bg: getComputedStyle(document.body).backgroundColor }));
  check('English, giao diện tối: tên, môn, nhãn, ô tìm bằng tiếng Anh, nền tối', r.h1 === 'Simulations' && r.subj === 'Natural Science|Physics|Chemistry|Biology|Maths' && r.conv === 'Being converted' && r.q === 'Search simulations…' && r.rail === 'Simulations' && /rgb\(([0-3]\d|\d),/.test(r.bg), JSON.stringify(r));
  await p.close();
  p = await open({ width: 400, height: 800 }, 'mo-phong');
  r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, n: document.querySelectorAll('#v-mo-phong #bdLib [data-lk=mp]').length, cv: document.querySelector('#bdCv').getBoundingClientRect().width }));
  check('Rộng 400 px: không cuộn ngang, danh mục và bàn hiện', r.sw <= r.iw && r.n > 0 && r.cv > 300, JSON.stringify(r));
  await p.close();
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`\n${results.filter(Boolean).length}/${results.length} kiểm tra đạt`); process.exit(results.every(Boolean) ? 0 : 1);
})();
