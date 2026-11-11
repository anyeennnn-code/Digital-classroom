// Soạn đề – giai đoạn E (docs/soan-de/DAC-TA.md): F-E1 đề → phiếu (công thức, hình), F-E2 phát / cập nhật phiếu, F-E3 Mở đề gốc.
// Giả lập window.claude (db, assets, user) như trên claude.ai; trang giáo viên phát đề, trang học sinh (cùng dữ liệu db) làm và nộp bài.
// Chạy trong plat: MATHJAX_FILE=… node tests/t_soande_e.js
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
const MJ = process.env.MATHJAX_FILE && fs.existsSync(process.env.MATHJAX_FILE) ? process.env.MATHJAX_FILE : null;
const SAMPLE = fs.readFileSync(path.resolve('tests/fixtures/de-mau-2025.txt'), 'utf8');
const URL0 = 'file://' + path.resolve('dist/index.html');

const MOCK = (cfg) => {
  const cols = {}, subs = {}; const C = (n) => (cols[n] = cols[n] || new Map());
  // dữ liệu db giữ qua các lần tải lại trang (như db thật): sessionStorage của trang
  let saved = null; try { saved = JSON.parse(sessionStorage.getItem('__mockdb') || 'null'); } catch (e) {}
  if (saved) Object.keys(saved).forEach((n) => saved[n].forEach(([id, d]) => C(n).set(id, d))); else (cfg.seed || []).forEach(([c, id, d]) => C(c).set(id, d));
  const persist = () => { try { const o = {}; Object.keys(cols).forEach((n) => { o[n] = [...cols[n].entries()]; }); sessionStorage.setItem('__mockdb', JSON.stringify(o)); } catch (e) {} };
  window.__DB = { cols, writes: [] };
  const emit = (n) => (subs[n] || []).forEach((f) => { const docs = [...C(n).entries()].sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).map(([id, d]) => ({ id, data: () => JSON.parse(JSON.stringify(d)) })); f({ docs }); });
  const coll = (n) => ({ doc: (id) => ({ get: async () => ({ exists: C(n).has(id), data: () => JSON.parse(JSON.stringify(C(n).get(id))) }), set: async (d) => { const s = JSON.stringify(d); if (s.length > 262144) throw { code: 'too_large' }; C(n).set(id, JSON.parse(s)); persist(); window.__DB.writes.push([n, id]); setTimeout(() => emit(n), 5); }, delete: async () => { C(n).delete(id); persist(); setTimeout(() => emit(n), 5); } }),
    orderBy: () => ({ onSnapshot: (f) => { (subs[n] = subs[n] || []).push(f); setTimeout(() => emit(n), 5); return () => {}; } }), onSnapshot: (f) => { (subs[n] = subs[n] || []).push(f); setTimeout(() => emit(n), 5); return () => {}; } });
  const db = { collection: coll };
  let up = 0; const assets = cfg.editor ? { upload: async (blob, o) => { if (!/^image\//.test((o && o.type) || blob.type)) throw { code: 'unsupported_type' }; up = (+sessionStorage.getItem('__ups') || 0) + 1; sessionStorage.setItem('__ups', up); window.__DB.uploads = up; const url = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }); return { id: 'img' + up, url, sizeBytes: blob.size, contentType: 'image/png' }; } } : null;
  const user = { canEdit: async () => !!cfg.editor, id: async () => cfg.uid, isOwner: () => !!cfg.editor };
  window.claude = { use: (k) => Promise.resolve({ db, assets, user, downloads: null, sample: null }[k] || null) };
};

(async () => {
  const b = await chromium.launch(); const errs = [];
  const mkPage = async (cfg, vw) => { const ctx = await b.newContext({ viewport: vw || { width: 1400, height: 950 } }); const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => { const u = r.request().url(); if (MJ && /mathjax|tex-(svg|chtml|mml)/i.test(u) && !u.startsWith('file:')) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(MJ, 'utf8') }); return /^(file|data|blob):/.test(u) ? r.continue() : r.abort(); });
    if (cfg) await p.addInitScript(MOCK, cfg); return { p, ctx }; };
  // ===== giáo viên =====
  const { p: T } = await mkPage({ editor: true, uid: 'gv1' });
  await T.goto(URL0 + '#soan-de'); await T.waitForTimeout(1200);
  check('Nút “Phát cho học sinh” cạnh Tải PDF, Tải Word', await T.evaluate(() => [...document.querySelectorAll('#deExp button')].map((x) => x.textContent).join('|') === 'Tải PDF|Tải Word|Phát cho học sinh'));
  await T.evaluate((txt) => { const L = DE_LOGIC, d = L.newDoc('Kiểm tra giữa kì Toán 12'); d.blocks = L.parsePasted(txt);
    const qs = d.blocks.filter((x) => x.kind === 'question'); const c = document.createElement('canvas'); c.width = 300; c.height = 150; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 300, 150); g.strokeStyle = '#123'; g.lineWidth = 5; g.beginPath(); g.moveTo(20, 130); g.lineTo(150, 20); g.lineTo(280, 130); g.closePath(); g.stroke();
    const f = L.figureFrom({ natural: { w: 300, h: 150 }, source: { app: 'notemath', link: 'snapshot', ref: {} } }, 680); f.width = 0.5; f.align = 'right'; L.insertFigure(d, { where: 'q', qid: qs[6].id }, f, c.toDataURL('image/png'));
    qs[1].solution = [L.para([{ t: 'text', s: 'Ta có ' }, { t: 'math', tex: "f'(x) = 3x^{2} - 3", display: false }, { t: 'text', s: ', f(2) = 4.' }])];
    qs[0].options.forEach((o) => { o.correct = null; });
    d.blocks.push(L.question('essay', [{ t: 'text', s: 'Chứng minh bất đẳng thức.' }]));
    DE.open(d); }, SAMPLE); await T.waitForTimeout(500);
  // F-E1: thiếu đáp án → không cho phát
  await T.click('#deExp button:nth-child(3)'); await T.waitForTimeout(200);
  const miss = await T.evaluate(() => ({ list: [...document.querySelectorAll('.de-modal .de-pbmiss li')].map((x) => x.textContent), go: !!document.querySelector('.de-modal [data-a=go]') }));
  check('F-E1 Đề thiếu đáp án ở câu được chấm → không cho phát, nêu đúng câu', miss.list.length === 1 && /PHẦN I, Câu 1: chưa chọn đáp án/.test(miss.list[0]) && !miss.go, JSON.stringify(miss));
  await T.click('.de-modal [data-a=chk]'); await T.waitForTimeout(300);
  check('F-E1 Nút “Mở Kiểm tra đề” mở bảng Kiểm tra đề', await T.evaluate(() => !document.getElementById('deSide').hidden && /Câu 1/.test(document.getElementById('deSide').textContent)));
  await T.evaluate(() => { const q = DE.doc().blocks.find((x) => x.kind === 'question'); DE.commit((d) => { d.blocks.find((x) => x.id === q.id).options[0].correct = true; }, 'đáp án'); });
  await T.click('#deExp button:nth-child(3)'); await T.waitForTimeout(200);
  const dlg = await T.evaluate(() => ({ txt: document.querySelector('.de-modal').textContent, min: document.getElementById('dePbMin').value }));
  check('F-E1 Báo trước “1 câu tự luận sẽ không có trong phiếu online”; thời gian làm bài lấy từ đầu đề (90 phút)', /1 câu tự luận sẽ không có trong phiếu online/.test(dlg.txt) && dlg.min === '90', dlg.txt.slice(0, 160));
  await T.fill('#dePbMin', '60'); await T.click('.de-modal [data-a=go]'); await T.waitForTimeout(800);
  const pub = await T.evaluate(() => { const d = DE.doc(), m = d.meta.published, row = window.__DB.cols.sheets && window.__DB.cols.sheets.get(m.sheetId); return { m: { id: m.sheetId, mode: m.mode }, row: row && { t: row.t, min: row.min, mc: row.mc.length, tf: row.tf.length, sa: row.sa.length, fig: row.mc[6][4].figures, src: row.src, size: JSON.stringify(row).length }, ups: window.__DB.uploads, msg: document.querySelector('.de-modal').textContent, undo: DE.canUndo() }; });
  check('F-E2 Phát: phiếu ghi vào bộ sưu tập sheets (22 câu chấm được: 12 + 4 + 6), thời gian 60 phút', pub.m.mode === 'db' && pub.row && pub.row.mc === 12 && pub.row.tf === 4 && pub.row.sa === 6 && pub.row.min === 60 && pub.row.size < 240000, JSON.stringify(pub).slice(0, 300));
  check('F-E1 Hình tải lên qua quyền assets, phiếu giữ url, cỡ 50 %, căn phải', pub.ups === 1 && pub.row.fig.length === 1 && /^data:image\/png/.test(pub.row.fig[0].url) && pub.row.fig[0].width === 0.5 && pub.row.fig[0].align === 'right');
  check('F-E2 Thông báo đã phát, có nút Xem phiếu', /đã có trong Phiếu học tập cho cả lớp/.test(pub.msg) && /Xem phiếu/.test(pub.msg), pub.msg);
  const sheetRow = await T.evaluate((id) => JSON.parse(JSON.stringify(window.__DB.cols.sheets.get(id))), pub.m.id);
  // giáo viên xem phiếu: công thức, hình, nút Mở đề gốc
  await T.click('.de-modal [data-a=see]'); await T.waitForTimeout(1500);
  const tv = await T.evaluate(() => ({ hash: location.hash, title: (document.querySelector('#shBody h2') || {}).textContent, src: !!document.querySelector('#shBody [data-srcdoc]:not([hidden])'), pick: [...document.querySelectorAll('#shPick [data-sh]')].map((x) => x.dataset.sh) }));
  check('F-E2 Phiếu mới hiện trong Phiếu học tập; giáo viên thấy nút “Mở đề gốc”', tv.hash === '#phieu' && tv.title === 'Kiểm tra giữa kì Toán 12' && tv.src && tv.pick.includes(pub.m.id), JSON.stringify(tv));
  // ===== học sinh (trang khác, cùng dữ liệu) =====
  const { p: H } = await mkPage({ editor: false, uid: 'hs1', seed: [['sheets', pub.m.id, sheetRow]] }, { width: 400, height: 900 });
  await H.goto(URL0 + '#phieu'); await H.waitForTimeout(1200);
  await H.click('#shPick [data-sh="' + pub.m.id + '"]'); await H.waitForTimeout(MJ ? 2500 : 600);
  const hv = await H.evaluate(() => { const q7 = document.querySelector('[data-q="mc6"]'), im = q7 && q7.querySelector('.shfig img');
    return { q: document.querySelectorAll('#shBody .q').length, m: document.querySelectorAll('#shBody .sh-m').length, svg: document.querySelectorAll('#shBody .sh-m svg').length, img: im ? { w: im.naturalWidth, align: im.parentNode.style.textAlign, pct: im.style.width } : null,
      ans: document.querySelectorAll('#shBody .right,#shBody .wrong').length + document.querySelectorAll('#shBody .fb:not(:empty)').length, src: !!document.querySelector('#shBody [data-srcdoc]:not([hidden])'), sw: document.documentElement.scrollWidth }; });
  check('F-E1 Học sinh thấy 22 câu, công thức vẽ bằng MathJax' + (MJ ? '' : ' (bỏ qua phần vẽ: chưa đặt MATHJAX_FILE)'), hv.q === 22 && hv.m > 60 && (!MJ || hv.svg === hv.m), JSON.stringify(hv));
  check('F-E1 Hình hiện trên phiếu (ảnh tải được, rộng 50 %, căn phải)', !!hv.img && hv.img.w === 300 && hv.img.align === 'right' && hv.img.pct === '50%', JSON.stringify(hv.img));
  check('F-E2 Trước khi nộp: không hiện đáp án; học sinh không thấy nút “Mở đề gốc”; 400 px không cuộn ngang', hv.ans === 0 && !hv.src && hv.sw <= 400, JSON.stringify(hv));
  // làm đúng hết rồi nộp
  await H.evaluate((sh) => { const set = (n, v) => { const r = document.querySelector('#shBody [name="' + n + '"][value="' + v + '"]'); r.checked = true; };
    sh.mc.forEach((q, i) => set('mc' + i, q[2])); sh.tf.forEach((q, i) => q[1].forEach((it, j) => set('tf' + i + '_' + j, it[1] ? '1' : '0'))); sh.sa.forEach((q, i) => { document.getElementById('sa' + i).value = String(q[1]).replace('.', ','); });
    document.getElementById('shName').value = 'Nguyễn Văn A'; document.getElementById('shBody').dispatchEvent(new Event('input')); }, sheetRow);
  await H.click('#shSubmit'); await H.waitForTimeout(MJ ? 1500 : 500);
  const res = await H.evaluate((id) => { const s = window.__DB.cols.submissions && window.__DB.cols.submissions.get('hs1'); return { score: (document.querySelector('.score b') || {}).textContent, saved: s && s.results[id] && s.results[id].score, sol: (document.querySelector('[data-q="mc1"] .fbt') || {}).innerHTML || '', solsvg: !!document.querySelector('[data-q="mc1"] .fbt .sh-m svg') }; }, pub.m.id);
  check('F-E2 Học sinh làm đúng hết, nộp → 10 điểm, điểm gửi cho giáo viên', /^10(,0)?$/.test(res.score) && res.saved === 10, JSON.stringify(res).slice(0, 200));
  check('F-E1 Sau khi nộp: lời giải hiện kèm công thức', /Đáp án B\. Ta có /.test(res.sol.replace(/<[^>]+>/g, '')) && (!MJ || res.solsvg), res.sol.slice(0, 160));
  // phiếu cũ (không có rich) vẫn hiển thị như trước
  await H.click('#shPick [data-sh="t10-hs2"]'); await H.waitForTimeout(300);
  const old = await H.evaluate(() => ({ q: document.querySelectorAll('#shBody .q').length, m: document.querySelectorAll('#shBody .sh-m,#shBody .shfig').length, p: document.querySelector('[data-q="mc0"] p').textContent, o: document.querySelector('[data-q="mc0"] .opt span').textContent }));
  check('F-E1 Phiếu cũ (không có rich) vẫn hiển thị như trước', old.q === 8 && old.m === 0 && old.p === 'Câu 1. Tọa độ đỉnh của parabol y = x² − 4x + 3 là' && old.o === '(2 ; −1)', JSON.stringify(old));
  // ===== giáo viên sửa đề sau khi phát → hỏi cập nhật =====
  await T.goto(URL0 + '#soan-de'); await T.waitForTimeout(1200);
  const subBefore = await H.evaluate(() => JSON.stringify(window.__DB.cols.submissions.get('hs1')));
  await T.evaluate(() => { const q = DE.doc().blocks.find((x) => x.kind === 'question'); DE.commit((d) => { d.blocks.find((x) => x.id === q.id).stem.push({ t: 'text', s: ' (đã sửa)', b: false, i: false, u: false }); }, 'sửa'); }); await T.waitForTimeout(1000);
  check('F-E2 Sửa đề sau khi đã phát → hiện “Cập nhật phiếu đã phát?”', await T.evaluate(() => { const n = document.getElementById('dePubNote'); return !!n && !n.hidden && /Cập nhật phiếu đã phát\?/.test(n.textContent); }));
  await T.click('#dePubNote [data-pb=up]'); await T.waitForTimeout(800);
  const up2 = await T.evaluate((id) => ({ stem: window.__DB.cols.sheets.get(id).mc[0][0], n: window.__DB.cols.sheets.size, hid: document.getElementById('dePubNote').hidden, ups: +sessionStorage.getItem('__ups') }), pub.m.id);
  check('F-E2 Cập nhật: cùng phiếu (không tạo phiếu mới), nội dung mới, không tải lại hình; dải nhắc ẩn', /\(đã sửa\)$/.test(up2.stem) && up2.n === 1 && up2.hid && up2.ups === 1, JSON.stringify(up2));
  check('F-E2 Bài đã nộp giữ nguyên', (await H.evaluate(() => JSON.stringify(window.__DB.cols.submissions.get('hs1')))) === subBefore);
  // F-E3: kết quả lớp + Mở đề gốc
  await T.evaluate((s) => { const o = JSON.parse(sessionStorage.getItem('__mockdb') || '{}'); o.submissions = [['hs1', JSON.parse(s)]]; sessionStorage.setItem('__mockdb', JSON.stringify(o)); }, subBefore);
  await T.goto(URL0 + '#phieu'); await T.reload(); await T.waitForTimeout(1500);
  const cl = await T.evaluate(() => ({ rows: [...document.querySelectorAll('#shClass tbody tr')].map((r) => r.textContent), btn: !!document.querySelector('#shClass [data-srcdoc]') }));
  check('F-E3 Kết quả của lớp: điểm học sinh, nút “Mở đề gốc” cạnh phiếu từ Soạn đề', cl.rows.some((r) => /Nguyễn Văn A.*Kiểm tra giữa kì Toán 12.*10/.test(r)) && cl.btn, JSON.stringify(cl));
  const docId = sheetRow.src.docId; await T.evaluate(() => DE.newDoc()); await T.waitForTimeout(200);
  await T.click('#shClass [data-srcdoc]'); await T.waitForTimeout(800);
  check('F-E3 “Mở đề gốc” quay về trình soạn với đúng đề', await T.evaluate((id) => location.hash === '#soan-de' && DE.doc().id === id, docId));
  // phát thành phiếu mới
  await T.click('#deExp button:nth-child(3)'); await T.waitForTimeout(200);
  const again = await T.evaluate(() => /Đề này đã phát lúc/.test(document.querySelector('.de-modal').textContent));
  await T.click('.de-modal input[name=dePbM][value=new]'); await T.click('.de-modal [data-a=go]'); await T.waitForTimeout(800);
  check('F-E2 Đề đã phát: hộp thoại hỏi cập nhật hay phát thành phiếu mới; chọn phiếu mới → thêm phiếu thứ hai', again && (await T.evaluate(() => window.__DB.cols.sheets.size)) === 2);
  await T.click('.de-modal [data-a=x]');
  // ===== người không sửa được trang (học sinh) không phát được =====
  await H.goto(URL0 + '#soan-de'); await H.waitForTimeout(1200);
  await H.evaluate((txt) => { const L = DE_LOGIC, d = L.newDoc('Thử'); d.blocks = L.parsePasted(txt); DE.open(d); }, SAMPLE); await H.waitForTimeout(300);
  const nonEd = await H.evaluate(async () => { try { await DE.publish.publish({}); return 'đã phát'; } catch (e) { return e.message; } });
  check('F-E2 Chỉ giáo viên (người sửa được trang) mới phát được phiếu', /Chỉ giáo viên/.test(nonEd), nonEd);
  // ===== ngoài claude.ai (không có quyền db): phiếu thêm vào Phiếu học tập trên máy này =====
  const { p: O } = await mkPage(null);
  await O.goto(URL0 + '#soan-de'); await O.waitForTimeout(1200);
  await O.evaluate((txt) => { const L = DE_LOGIC, d = L.newDoc('Đề không mạng'); d.blocks = L.parsePasted(txt); DE.open(d); }, SAMPLE); await O.waitForTimeout(300);
  const loc = await O.evaluate(async () => { const r = await DE.publish.publish({}); return { mode: r.mode, id: r.sheet.id, saved: (JSON.parse(localStorage.getItem('phs.sheet.local') || '[]')).length }; });
  await O.goto(URL0 + '#phieu'); await O.waitForTimeout(800);
  check('Ngoài claude.ai: phiếu thêm vào Phiếu học tập trên máy này', loc.mode === 'local' && loc.saved === 1 && (await O.evaluate((id) => !!document.querySelector('#shPick [data-sh="' + id + '"]'), loc.id)), JSON.stringify(loc));
  // tiếng Anh
  await T.goto(URL0 + '#soan-de'); await T.waitForTimeout(1000); await T.evaluate(() => I18N.set('en')); await T.waitForTimeout(300);
  check('English: nút “Assign to students”', await T.evaluate(() => [...document.querySelectorAll('#deExp button')].some((x) => x.textContent === 'Assign to students')));
  await T.evaluate(() => I18N.set('vi'));
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
