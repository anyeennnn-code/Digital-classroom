// Tệp xuất ra không đổi khi đổi giao diện (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 1.3, 10.2; bảng việc 6.6).
// Cùng một đề, một sổ, một bài thí nghiệm: xuất ở giao diện cũ (index.html) và giao diện mới (moi.html) rồi so từng byte:
//   Soạn đề – PDF chữ thật, PDF ảnh, Word (bản giáo viên, học sinh); NoteMath – PNG, PDF; STEM – KHBD Word; Thí nghiệm ảo – báo cáo
// (báo cáo: so toàn bộ chữ, bảng và số hình; hình bàn thí nghiệm là hình vẽ mới đã duyệt ở đợt 2 nên không so điểm ảnh).
// GOC=thư mục dist của một bản dựng cũ: so thêm Soạn đề, NoteMath với bản đó (bản trước đợt 1 là commit bdb9c80).
// Chạy trong plat, sau python3 build.py --moi:  MATHJAX_FILE=… node tests/t_xuat_khongdoi.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const kq = []; const check = (n, ok, d = '') => { kq.push(!!ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const MJ = process.env.MATHJAX_FILE, GOC = process.env.GOC, OUT = process.env.LUU;
if (!MJ || !fs.existsSync(MJ)) { console.log('Cần MATHJAX_FILE (MathJax 3 tex-svg-full.js).'); process.exit(1); }
const mau = fs.readFileSync('tests/fixtures/de-mau-2025.txt', 'utf8');
const KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const mo = (dir) => new Promise((ok) => { const s = http.createServer((q, r) => { const f = path.join(path.resolve(dir), decodeURIComponent(q.url.split(/[?#]/)[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': KIEU[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : b); }); }).listen(0, () => ok(s)); });
/* đồng hồ đứng yên cho ngày giờ ghi trong tệp; ghi lại mọi tệp trang tạo ra */
const init = () => {
  const T = 1766700000000, D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(T); } static now() { return T; } };
  localStorage.setItem('phs.tour.seen', '{"thi-nghiem":true}'); localStorage.setItem('phs.lab.device', '"maykiemthu"');
  window.__tep = []; const cu = URL.createObjectURL; URL.createObjectURL = (b) => { window.__tep.push(b); return cu.call(URL, b); };
  window.__b64 = async (b) => { const u = new Uint8Array(b.arrayBuffer ? await b.arrayBuffer() : b); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
};
let DE_, SO;   // đề và sổ dựng một lần ở trang đầu tiên, các trang sau mở lại đúng tệp đó
async function xuat(b, dir, tep, day) {
  const sv = await mo(dir), g = 'http://127.0.0.1:' + sv.address().port + '/' + tep, kqx = {}, loi = [];
  const trang = async (hash) => { const p = await b.newPage({ viewport: { width: 1500, height: 950 } }); p.on('pageerror', (e) => loi.push(hash + ' ' + e.message)); await p.addInitScript(init);
    await p.route(/^https:/, (r) => /mathjax|tex-(svg|chtml|mml)/i.test(r.request().url()) ? r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(MJ, 'utf8') }) : r.abort()); await p.goto(g + hash); await p.waitForTimeout(1200); return p; };
  const de = async () => { const p = await trang('#soan-de');
    if (!DE_) DE_ = await p.evaluate((tx) => { const L = DE_LOGIC, d = L.newDoc('Đề so tệp xuất'); d.header.code = '101'; d.blocks = L.parsePasted(tx); const q = d.blocks.filter((x) => x.kind === 'question');
      const c = document.createElement('canvas'); c.width = 400; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 200); g.strokeStyle = '#123'; g.lineWidth = 6; g.strokeRect(40, 40, 320, 120);
      const f = L.figureFrom({ natural: { w: 400, h: 200 }, source: { app: 'notemath', link: 'snapshot', ref: {} } }, 680); f.width = 0.5; L.insertFigure(d, { where: 'q', qid: q[6].id }, f, c.toDataURL('image/png'));
      const t = L.newTable(3, 4); t.rows.forEach((r, i) => r.forEach((o, j) => { o.content = [i && j ? { t: 'math', tex: 'x_{' + i + '}^{' + j + '}', display: false } : { t: 'text', s: 'Ô ' + i + j }]; })); d.blocks.push({ id: 'b_bang', kind: 'table', table: t });
      q[1].solution = [L.para([{ t: 'text', s: 'Ta có ' }, { t: 'math', tex: "f'(x) = 3x^{2} - 3", display: false }])]; return d; }, mau);
    await p.evaluate(async (d) => { DE.open(d); await DE.math.load(); }, DE_); await p.waitForTimeout(700);
    for (const [ten, fn, a] of [['PDF chữ thật, bản giáo viên', 'pdf', ['gv', true, 'text']], ['PDF chữ thật, bản học sinh', 'pdf', ['hs', false, 'text']], ['PDF ảnh, bản học sinh', 'pdf', ['hs', false, 'image']], ['Word, bản giáo viên', 'docx', ['gv', true]], ['Word, bản học sinh', 'docx', ['hs', false]]])
      kqx['Soạn đề: ' + ten] = await p.evaluate(async ([fn, [v, s, mode]]) => { const r = fn === 'pdf' ? await DE.pdf.exportPdf(v, s, { noSave: true, mode }) : await DE.docx.exportDocx(v, s, { noSave: true }); return __b64(r.blob || r.bytes); }, [fn, a]);
    await p.close(); };
  const so = async () => { const p = await trang('#notemath'); await p.waitForFunction(() => window.NoteMath && NoteMath.registry);
    if (!SO) SO = await p.evaluate(async () => { document.querySelector('[data-id="notebook.sample"]').click(); await new Promise((r) => setTimeout(r, 900)); const ok = document.querySelector('dialog[open] button[value=ok]'); if (ok) ok.click(); await new Promise((r) => setTimeout(r, 900)); const d = NoteMath.store.getDoc(); return JSON.parse(JSON.stringify(d)); });
    await p.evaluate((d) => { NoteMath.store.replaceDoc(d); }, SO); await p.waitForTimeout(1500);
    const n = await p.evaluate(() => NoteMath.store.getDoc().pages.length); kqx['NoteMath: số trang sổ mẫu'] = String(n);
    for (let i = 0; i < n; i++) kqx['NoteMath: PNG trang ' + (i + 1)] = await p.evaluate(async (i) => __b64(await new Promise((r) => NoteMath.canvas.renderPage(i, 2, {}).toBlob(r, 'image/png'))), i);
    kqx['NoteMath: PDF cả sổ'] = await p.evaluate(async () => { __tep.length = 0; document.querySelector('[data-id="media.pdf"]').click(); await new Promise((r) => setTimeout(r, 400)); document.querySelector('dialog[open] button[value=ok]').click(); for (let i = 0; i < 60 && !__tep.length; i++) await new Promise((r) => setTimeout(r, 200)); return __b64(__tep[0]); });
    await p.close(); };
  const kh = async () => { const p = await trang('#stem'); const T = await p.evaluate(async () => { const ra = {}; for (const k of Object.keys(STEM_KHBD)) { document.querySelector('#stemTab [data-k=proj]').click(); await new Promise((r) => setTimeout(r, 300)); if (window.STEM_DM) STEMPROJ.mo(k); else document.querySelector('#stemPick [data-pj="' + k + '"]').click();
      await new Promise((r) => setTimeout(r, 400)); const n = document.querySelector('[data-pb="' + k + '"] [data-khdoc]'); __tep.length = 0; if (n) n.click(); await new Promise((r) => setTimeout(r, 200)); ra[k] = __tep[0] ? await __b64(__tep[0]) : 'không có tệp'; } return ra; });
    for (const k in T) kqx['STEM: KHBD Word ' + k] = T[k]; await p.close(); };
  const bc = async () => { const p = await trang('#thi-nghiem'); for (const [m, i] of [['hoa', 0], ['ly', 0], ['sinh', 0]]) { kqx['Thí nghiệm ảo: báo cáo ' + m] = await p.evaluate(async ([m, i]) => { const n = document.querySelector('#bdSubj [data-k=' + m + ']'); if (n) n.click(); const ten = BENCH.def(m).templates[i][0]; if (window.DANH_MUC && DANH_MUC.g) DANH_MUC.g.mo(m, ten); else BENCH.openTpl(m, ten); await new Promise((r) => setTimeout(r, 500)); return LABREPORT.html().replace(/data:image[^"]+/g, 'HÌNH'); }, [m, i]); } await p.close(); };
  await Promise.all(day.map((x) => ({ de, so, kh, bc }[x])())); sv.close(); return { kqx, loi };
}
const doc = (k, s) => /^(Soạn đề|NoteMath: P|STEM)/.test(k) ? Buffer.from(s, 'base64') : Buffer.from(s);
const so = (nhan, a, b) => { for (const k of Object.keys(a.kqx)) { const x = a.kqx[k], y = b.kqx[k], bx = doc(k, x), by = doc(k, y || ''); if (OUT) { fs.mkdirSync(OUT, { recursive: true }); const t = k.replace(/[^\p{L}\d]+/gu, '_'); fs.writeFileSync(path.join(OUT, t + '_a'), bx); fs.writeFileSync(path.join(OUT, t + '_b'), by); }
  let i = 0; while (i < bx.length && bx[i] === by[i]) i++; check(nhan + k, x && x === y && bx.length > 0, `${bx.length} và ${by.length} byte, khác từ byte ${i}`); } check(nhan + 'không lỗi trang', !a.loi.length && !b.loi.length, a.loi.concat(b.loi).slice(0, 3).join(' | ')); };
(async () => { const b = await chromium.launch();
  const cu = await xuat(b, 'dist', 'index.html', ['de', 'so', 'kh', 'bc']), [moi, goc] = await Promise.all([xuat(b, 'dist', 'moi.html', ['de', 'so', 'kh', 'bc']), GOC ? xuat(b, GOC, 'index.html', ['de', 'so']) : null]);
  so('Cũ và mới – ', cu, moi); if (goc) so('Trước đợt 1 và mới – ', goc, moi);
  await b.close(); console.log(`\n${kq.filter(Boolean).length}/${kq.length} đạt`); process.exit(kq.every(Boolean) ? 0 : 1); })();
