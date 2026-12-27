// Giai đoạn 7 (phiên bản 101): Thí nghiệm STEM tách khỏi Thí nghiệm ảo – lõi bàn thành module labcore, STEM chạy khi không có
// Thí nghiệm ảo (dựng --only stem), phân loại 52 bài (Sản phẩm / Đo đạc / Nguyên lí), nút sang Thí nghiệm ảo và Mô phỏng,
// thanh 4 bước, bản vẽ kĩ thuật (7 sản phẩm, kích thước theo thông số), English, tối, 400 px. Chạy trong plat: node tests/t_gd7.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { execSync } = require('child_process');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const URL = 'file://' + path.resolve('dist/index.html');
const BP = { beam: ['300', '8', '10', 'A – A (2 : 1)'], spring: ['24,8', 'Ø10,8', 'Ø0,8'], wfilter: ['30', '50', '100', '230'], print3d: ['80', '90', '70', '4'], arm: ['L₁ = 140', 'L₂ = 120'], pulley: ['Ø10', 'Ø30'], wind: ['R150', '120°', '12°'] };
(async () => {
  // ---- khai báo module ----
  const J = (m) => JSON.parse(fs.readFileSync(path.join('modules', m, 'module.json'), 'utf8'));
  const lc = J('labcore'), tn = J('thinghiem'), st = J('stem'), mp = J('mophonghientuong');
  check('Module labcore (lõi bàn: builder, art, measure, notebook, flow, report, zoom, steps…) không có phân hệ riêng; Thí nghiệm ảo chỉ còn giao diện, kịch bản Hóa',
    lc.view === null && ['builder.js', 'lab_core.js', 'lab_view.js', 'lab_shell.js', 'art.js', 'measure.js', 'notebook.js', 'flow.js', 'steps.js'].every((f) => lc.files.includes(f)) && tn.files.join() === 'labtabs.js,scenario.js,danh_muc.js' && tn.deps.includes('labcore'), JSON.stringify([lc.files, tn.files]));
  check('STEM và các môn cần labcore, không cần module thinghiem; Mô phỏng chỉ cần core (phiên bản 109: không còn mở bàn cũ)', ['stem', 'ly', 'hoa', 'sinh', 'toan'].every((m) => { const d = J(m).deps; return d.includes('labcore') && !d.includes('thinghiem'); }) && mp.deps.join() === 'core', JSON.stringify([st.deps, mp.deps]));
  execSync('python3 build.py --only stem', { stdio: 'ignore' });
  const b = await chromium.launch(); const errs = [];
  const open = async (url, vp, init) => { const p = await b.newPage({ viewport: vp || { width: 1366, height: 900 }, acceptDownloads: true }); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { localStorage.clear(); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1 }));
      const f = CanvasRenderingContext2D.prototype.fillText; window.__txt = []; CanvasRenderingContext2D.prototype.fillText = function (s, x, y, m) { window.__txt.push(String(s)); return f.call(this, s, x, y, m); }; }, init || {});
    await p.goto(url); await p.waitForTimeout(1500); return p; };

  // ---- STEM chạy khi không có Thí nghiệm ảo ----
  let p = await open('file://' + path.resolve('dist/m_stem.html') + '#stem');
  let r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const o = { tna: !!document.getElementById('v-thi-nghiem'), mods: Object.keys(window.__MOD).join(), bad: [], n: 0 };
    for (const lv of ['thcs', 'thpt']) { store.set('stem.lv', lv); BENCH.refresh(); const T = BENCH.def('stem').templates; o.n += T.length;
      for (let i = 0; i < T.length; i++) { BENCH.loadTpl(i); await w(25); const out = document.querySelector('#bdOut').innerText; if (out.trim().length < 20) o.bad.push(T[i][0]); } }
    o.host = document.querySelector('#bdWrap').parentNode.id; o.links = document.querySelectorAll('#stemLinks [data-sttna]').length; o.err = (PHS.errors('labcore') || []).concat(PHS.errors('stem') || []).length; return o; });
  check('Bản dựng chỉ có core + labcore + stem: không có phân hệ Thí nghiệm ảo, 52 bài STEM (THCS 24, THPT 28) mở đều có khung kết quả, bàn gắn trong #stemShop, không lỗi',
    !r.tna && r.mods === 'core,labcore,stem' && r.n === 52 && !r.bad.length && r.host === 'stemShop' && r.err === 0, JSON.stringify(r));
  check('Không có Thí nghiệm ảo thì không hiện nút “Đo thử → Thí nghiệm ảo”', r.links === 0);
  await p.close();

  // ---- trang đầy đủ: bàn chuyển qua lại giữa Thí nghiệm ảo và STEM ----
  p = await open(URL + '#thi-nghiem');
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const o = {}; o.t1 = document.querySelector('#bdWrap').parentNode.id; o.subj = BENCH.cur;
    location.hash = 'stem'; await w(400); o.t2 = document.querySelector('#bdWrap').parentNode.id; o.cur2 = BENCH.cur; location.hash = 'thi-nghiem'; await w(400); o.t3 = document.querySelector('#bdWrap').parentNode.id; o.cur3 = BENCH.cur;
    o.home = !!document.querySelector('#labHome'); return o; });
  check('Bàn ở #tnaHost khi mở Thí nghiệm ảo, sang #stemShop khi mở STEM, rồi trở lại #tnaHost', r.t1 === 'tnaHost' && r.t2 === 'stemShop' && r.cur2 === 'stem' && r.t3 === 'tnaHost' && r.cur3 === r.subj && r.home, JSON.stringify(r));

  // ---- phân loại 52 bài ----
  await p.evaluate(() => { location.hash = 'stem'; }); await p.waitForTimeout(400);
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const o = { miss: [], badLink: [], cnt: { sp: 0, do: 0, nl: 0 }, badge: 0, n: 0, mp: 0, tna: 0 };
    for (const lv of ['thcs', 'thpt']) { store.set('stem.lv', lv); BENCH.refresh(); BENCH.setLeft('lib'); await w(30); const T = BENCH.def('stem').templates; o.n += T.length;
      o.badge += document.querySelectorAll('#bdLib .litem[data-lk="tpl"] .stpl').length;
      T.forEach((tp) => { const e = STEMFLOW.PL[tp[0]]; if (!e) { o.miss.push(tp[0]); return; } o.cnt[e[0]]++; const L = e[1]; if (L.mp) { o.mp++; if (!STEMFLOW.mpItem(L.mp)) o.badLink.push(L.mp); } if (L.tna) { o.tna++; if (!STEMFLOW.tnaOk(L.tna)) o.badLink.push(L.tna[1]); } }); }
    return o; });
  check('Cả 52 bài có nhãn phân loại (Sản phẩm ' + r.cnt.sp + ', Đo đạc ' + r.cnt.do + ', Nguyên lí ' + r.cnt.nl + '), nhãn hiện trong thư viện bài', r.n === 52 && !r.miss.length && r.badge === 52 && r.cnt.sp + r.cnt.do + r.cnt.nl === 52 && r.cnt.do >= 5 && r.cnt.nl >= 5, JSON.stringify(r));
  check('Mọi liên kết trỏ tới bài có thật ở Thí nghiệm ảo (' + r.tna + ') và mục có thật ở Mô phỏng (' + r.mp + ')', !r.badLink.length && r.tna >= 15 && r.mp >= 15, r.badLink.join(' | '));

  // ---- nút liên kết và thanh 4 bước ----
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); store.set('stem.lv', 'thcs'); BENCH.refresh(); const o = {}; const T = BENCH.def('stem').templates;
    const cur = () => (document.querySelector('#bdSteps [aria-current]') || {}).textContent || 'done';
    o.labels = [...document.querySelectorAll('#bdSteps .bs')].map((x) => x.textContent.replace(/^\d|✓/, ''));
    BENCH.loadTpl(T.findIndex((x) => x[0] === 'Tua-bin gió mini thắp đèn')); await w(120); o.s1 = [STEMFLOW.stage(), cur()];
    o.bar = document.querySelector('#stemLinks').innerText; o.lbl = document.querySelectorAll('#stemLinks .stpl-nl').length;
    const run = [...document.querySelectorAll('#bdOut button,#bdProps button')].find((x) => x.offsetParent && /Bắt đầu/.test(x.textContent)); run.click(); await w(300); o.s2 = [STEMFLOW.stage(), cur()];
    BENCH.loadTpl(T.findIndex((x) => x[0] === 'Cân lò xo tự chế')); await w(120); o.s3 = STEMFLOW.stage(); const s = BENCH.S(); s.sel = s.items.find((x) => x.t === 'spring' && x.bench === s.bench).id; BENCH.change(); await w(80);
    const sel = document.querySelector('#bdProps input[type=range],#bdProps select'); sel.value = sel.max || sel.value; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); await w(200); o.s4 = STEMFLOW.stage();
    return o; });
  check('Thanh 4 bước STEM: Chọn đề tài → Thiết kế → Chế tạo và chạy thử → Đánh giá, cải tiến; mở đề tài ở bước Thiết kế, bấm Bắt đầu ghi thì sang bước đánh giá (có Đạt / Chưa đạt)',
    r.labels.join('|') === 'Chọn đề tài|Thiết kế|Chế tạo và chạy thử|Đánh giá, cải tiến' && r.s1[0] === 2 && r.s1[1].includes('Thiết kế') && r.s2[0] >= 3, JSON.stringify(r));
  check('Sản phẩm không có nút chạy (cân lò xo): chỉnh thông số lần đầu được tính là chạy thử', r.s3 === 2 && r.s4 >= 3, JSON.stringify([r.s3, r.s4]));
  check('Dải phân loại dưới tiêu đề: nhãn Nguyên lí, nút “Nguyên lí → Mô phỏng”, “Đo thử → Thí nghiệm ảo”', r.lbl === 1 && /Nguyên lí → Mô phỏng: Cảm ứng điện từ: từ thông/.test(r.bar) && /Đo thử → Thí nghiệm ảo: Cảm ứng điện từ: nam châm và cuộn dây/.test(r.bar), r.bar);
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const T = BENCH.def('stem').templates; BENCH.loadTpl(T.findIndex((x) => x[0] === 'Tua-bin gió mini thắp đèn')); await w(100); const o = {};
    document.querySelector('#stemLinks [data-sttna]').click(); await w(700); o.tna = [location.hash, BENCH.cur, document.querySelector('#bdTitle').textContent, document.querySelector('#bdWrap').parentNode.id];
    location.hash = 'stem'; await w(400); o.back = document.querySelector('#bdTitle').textContent; document.querySelector('#stemLinks [data-stmp]').click(); await w(700); o.mp = [location.hash, (document.querySelector('#mp2Title') || {}).textContent]; return o; });
  check('Bấm “Đo thử → Thí nghiệm ảo” mở đúng bài ở Thí nghiệm ảo; trở lại STEM vẫn giữ đề tài; “Nguyên lí → Mô phỏng” mở đúng mục',
    r.tna[0] === '#thi-nghiem' && r.tna[1] === 'ly' && r.tna[2] === 'Cảm ứng điện từ: nam châm và cuộn dây' && r.tna[3] === 'tnaHost' && r.back === 'Tua-bin gió mini thắp đèn' && r.mp[0] === '#mo-phong/ly.truong.cam-ung-dien-tu' && /Faraday và Lenz/.test(r.mp[1]), JSON.stringify(r));

  // ---- bản vẽ kĩ thuật ----
  await p.evaluate(() => { location.hash = 'stem'; }); await p.waitForTimeout(400);
  r = await p.evaluate(async (BP) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const o = {};
    for (const k of Object.keys(BP)) { const it = { id: 'x', t: k, p: JSON.parse(JSON.stringify(STEMX.T[k].p)) }; window.__txt = []; const d = BLUEPRINT.draw(it); const c = d.cv.getContext('2d'), img = c.getImageData(0, 0, d.cv.width, d.cv.height).data; let ink = 0; for (let i = 0; i < img.length; i += 4) if (img[i] < 128) ink++;
      o[k] = { miss: BP[k].filter((s) => !window.__txt.includes(s)), ink: ink, tb: ['Tỉ lệ ' + d.info.scale, 'Đơn vị: mm'].every((s) => window.__txt.some((x) => x.indexOf(s) >= 0)), notes: d.info.notes.length }; }
    const it = { id: 'x', t: 'beam', p: Object.assign(JSON.parse(JSON.stringify(STEMX.T.beam.p)), { L: 500, b: 20, n: 2, h: 5 }) }; window.__txt = []; BLUEPRINT.draw(it); o.beam2 = ['500', '10', '20'].filter((s) => !window.__txt.includes(s));
    const pr = { id: 'x', t: 'print3d', p: Object.assign(JSON.parse(JSON.stringify(STEMX.T.print3d.p)), { shape: 'tru', X: 40, Z: 60 }) }; window.__txt = []; BLUEPRINT.draw(pr); o.tru = ['Ø40', '60'].filter((s) => !window.__txt.includes(s));
    o.keys = Object.keys(STEMX.T).filter((k) => STEMX.T[k].blueprint).sort().join();
    return o; }, BP);
  const bad = Object.keys(BP).filter((k) => r[k].miss.length || r[k].ink < 3000 || !r[k].tb || r[k].notes < 2);
  check('Bản vẽ kĩ thuật của 7 sản phẩm (dầm, lò xo, bộ lọc, chi tiết in 3D, tay gắp, bộ truyền đai, tua-bin gió): đủ kích thước theo thông số mặc định, khung tên có tỉ lệ chuẩn và đơn vị mm, có yêu cầu kĩ thuật',
    !bad.length && r.keys === Object.keys(BP).sort().join(), JSON.stringify(bad.map((k) => [k, r[k]])) + ' ' + r.keys);
  check('Đổi thông số thì kích thước đổi theo (dầm 500 mm, 2 lớp 5 mm, rộng 20 mm; trụ Ø40 × 60)', !r.beam2.length && !r.tru.length, JSON.stringify([r.beam2, r.tru]));
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const T = BENCH.def('stem').templates; store.set('stem.lv', 'thcs'); BENCH.refresh();
    BENCH.loadTpl(T.findIndex((x) => x[0] === 'Cầu que kem chịu tải')); await w(100); const s = BENCH.S(); const bm = s.items.find((x) => x.t === 'beam' && x.bench === s.bench); s.sel = bm.id; BENCH.change(); await w(80);
    const btn = [...document.querySelectorAll('#bdProps [data-act="plan"]')][0]; const o = { btn: !!btn }; if (btn) btn.click(); await w(200); const dlg = document.querySelector('.bpdlg'); o.dlg = !!dlg && !!dlg.querySelector('canvas.bpcv');
    o.title = dlg && dlg.querySelector('#bpT').textContent; return o; });
  check('Chọn dầm trên bàn: nút “Bản vẽ kĩ thuật” ở khung thuộc tính mở hộp thoại có bản vẽ', r.btn && r.dlg && /Bản vẽ kĩ thuật: Kiểm tra kết cấu chịu lực/.test(r.title), JSON.stringify(r));
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.click('.bpdlg [data-dl]')]);
  check('Tải bản vẽ (PNG) tạo tệp ban-ve-…png', !!dl && /^ban-ve-kiem-tra-ket-cau.*\.png$/.test(dl.suggestedFilename()), dl ? dl.suggestedFilename() : 'không có tệp');
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  check('Esc đóng hộp thoại bản vẽ', !(await p.$('.bpdlg')));
  r = await p.evaluate(() => ({ proj: !!document.querySelector('#stemTab [data-k="proj"]'), cat: !!document.querySelector('#stemTab [data-k="cat"]'), done: !!(document.querySelector('#bdDone') && !document.querySelector('#bdDone').hidden), err: (PHS.errors('labcore') || []).concat(PHS.errors('stem') || []).map((e) => e.where + ': ' + e.msg) }));
  check('STEM giữ Dự án mẫu, Danh mục TT86; không có nút “Kết thúc và xem đáp án” của Thí nghiệm ảo; sổ lỗi PHS trống', r.proj && r.cat && !r.done && !r.err.length, JSON.stringify(r));
  check('Không có lỗi JavaScript (1 366 px)', errs.length === 0, errs.slice(0, 3).join(' | '));
  await p.close();

  // ---- English, tối, 400 px ----
  p = await open(URL + '#stem', { width: 1366, height: 900 }, { 'phs.lang': '"en"', 'phs.theme': '"dark"' });
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const T = BENCH.def('stem').templates; BENCH.loadTpl(T.findIndex((x) => x[0] === 'Tua-bin gió mini thắp đèn')); await w(200);
    const VN = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i; const left = [];
    [...document.querySelectorAll('#bdSteps .bs, #stemLinks .stpl, #stemLinks .stdesc, #bdLib .stpl')].forEach((x) => { if (VN.test(x.textContent)) left.push(x.textContent.slice(0, 50)); });
    const bt = [...document.querySelectorAll('#stemLinks button')].map((x) => x.textContent); window.__txt = []; BLUEPRINT.draw({ id: 'x', t: 'spring', p: JSON.parse(JSON.stringify(STEMX.T.spring.p)) });
    const cvLeft = window.__txt.filter((s) => VN.test(s) && !/^[\d,. …]+$/.test(s));
    return { left, bt, cvLeft, bg: getComputedStyle(document.body).backgroundColor }; });
  check('English: thanh 4 bước, nhãn phân loại, mô tả, nút liên kết và chữ trên bản vẽ đều có bản dịch', !r.left.length && /Principle → Simulations/.test(r.bt.join()) && /Practice measuring → Virtual lab/.test(r.bt.join()) && !r.cvLeft.length, JSON.stringify([r.left.slice(0, 4), r.bt, r.cvLeft.slice(0, 4)]));
  check('Giao diện tối', Number((r.bg.match(/\d+/) || [255])[0]) < 60, r.bg);
  await p.close();
  p = await open(URL + '#stem', { width: 400, height: 860 });
  r = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const T = BENCH.def('stem').templates; BENCH.loadTpl(T.findIndex((x) => x[0] === 'Cầu que kem chịu tải')); await w(150); const a = document.documentElement.scrollWidth;
    const s = BENCH.S(); BLUEPRINT.open(s.items.find((x) => x.t === 'beam' && x.bench === s.bench)); await w(150); const b2 = document.documentElement.scrollWidth, dw = document.querySelector('.bpdlg').getBoundingClientRect().width; return { a, b2, dw }; });
  check('400 px: STEM có dải liên kết và hộp thoại bản vẽ không làm trang cuộn ngang (bản vẽ cuộn trong khung)', r.a <= 401 && r.b2 <= 401 && r.dw <= 400, JSON.stringify(r));
  check('Không có lỗi JavaScript', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} kiểm tra đạt`); process.exit(n === results.length ? 0 : 1);
})();
