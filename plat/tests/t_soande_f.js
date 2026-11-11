// Soạn đề – F-C4 (docs/soan-de/DAC-TA.md): PDF chữ thật. Chữ chọn và tìm được (có ToUnicode, phông nhúng), công thức là vectơ
// (không có ảnh nào ngoài hình của đề), bố cục giống hệt trang in (vị trí từng chữ “Câu” so với trang in, cùng chia trang với bản ảnh),
// lỗi thì lùi về PDF ảnh (F-A7 không hỏng). Đọc PDF bằng poppler (pdftotext, pdffonts, pdfimages).
// Chạy trong plat: MATHJAX_FILE=… node tests/t_soande_f.js
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
const MJ = process.env.MATHJAX_FILE;
if (!MJ || !fs.existsSync(MJ)) { console.log('Cần MATHJAX_FILE (MathJax 3 tex-svg-full.js) để chạy khi không có mạng.'); process.exit(1); }
const SAMPLE = fs.readFileSync(path.resolve('tests/fixtures/de-mau-2025.txt'), 'utf8');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'soande-f-'));
const run = (c, a) => cp.execFileSync(c, a, { maxBuffer: 1 << 26 }).toString();

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 950 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => { const u = r.request().url(); if (/mathjax|tex-(svg|chtml|mml)/i.test(u) && !u.startsWith('file:')) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(MJ, 'utf8') }); return /^(file|data|blob):/.test(u) ? r.continue() : r.abort(); });
  await p.goto('file://' + path.resolve('dist/index.html') + '#soan-de'); await p.waitForTimeout(1000);
  await p.evaluate((txt) => { const L = DE_LOGIC, d = L.newDoc('Đề thi thử PDF chữ'); d.header.code = '101'; d.blocks = L.parsePasted(txt);
    const qs = d.blocks.filter((x) => x.kind === 'question'); const c = document.createElement('canvas'); c.width = 400; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 200); g.strokeStyle = '#123'; g.lineWidth = 6; g.strokeRect(20, 20, 360, 160);
    const f = L.figureFrom({ natural: { w: 400, h: 200 }, source: { app: 'notemath', link: 'snapshot', ref: {} } }, 680); f.width = 0.5; f.align = 'right'; L.insertFigure(d, { where: 'q', qid: qs[6].id }, f, c.toDataURL('image/png'));
    qs[1].solution = [L.para([{ t: 'text', s: 'Ta có ' }, { t: 'math', tex: "f'(x) = 3x^{2} - 3", display: false }, { t: 'text', s: ', ' }, { t: 'math', tex: '\\text{với mọi } x \\in \\mathbb{R}', display: false }, { t: 'text', s: '.' }])];
    d.blocks.push(L.para([{ t: 'text', s: 'Công thức đứng riêng:' }, { t: 'math', tex: '\\int_{0}^{1} x^{2}\\,dx = \\dfrac{1}{3}', display: true }]));
    DE.open(d); }, SAMPLE);
  await p.evaluate(() => DE.math.load()); await p.waitForTimeout(400);
  const ex = (v, sol, mode) => p.evaluate(async ([v, sol, mode]) => { const t0 = performance.now(); const r = await DE.pdf.exportPdf(v, sol, { noSave: true, mode }); const ms = performance.now() - t0;
    const u = new Uint8Array(await r.blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    const host = document.createElement('div'); host.innerHTML = r.html; const per = [...host.querySelectorAll('.de-page')].map((pg) => [...pg.querySelectorAll('.de-lbl')].map((x) => x.textContent.trim()));
    return { b64: btoa(s), mode: r.mode, fb: r.fallback, stats: r.stats, pages: r.pages, ms, size: u.length, name: r.name, per }; }, [v, sol, mode]);
  const gv = await ex('gv', true, 'text'), gvImg = await ex('gv', true, 'image'), hs = await ex('hs', false, 'text');
  const W = (n, r) => { const f = path.join(TMP, n); fs.writeFileSync(f, Buffer.from(r.b64, 'base64')); return f; };
  const fg = W('gv.pdf', gv), fi = W('gv-anh.pdf', gvImg), fh = W('hs.pdf', hs);
  check('F-C4 Mặc định xuất PDF chữ thật; dựng được, mọi chữ có trong phông nhúng', gv.mode === 'text' && !gv.fb && gv.stats.missing === 0 && gv.stats.words > 500, JSON.stringify(gv.stats) + ' ' + gv.fb);
  check('F-C4 Cùng số trang và cùng các câu trên từng trang như bản ảnh (F-A7)', gv.pages === gvImg.pages && JSON.stringify(gv.per) === JSON.stringify(gvImg.per), gv.pages + '/' + gvImg.pages);
  const fonts = run('pdffonts', [fg]);
  check('F-C4 Phông PHS Serif nhúng trong tệp, có bảng mã Unicode (ToUnicode)', /PHSSerif-Regular\s+CID TrueType\s+Identity-H\s+yes\s+\S+\s+yes/.test(fonts) && /PHSSerif-Bold\s/.test(fonts), fonts);
  const txt = run('pdftotext', ['-layout', fg, '-']), pages = txt.split('\f');
  check('F-C4 Chữ chọn, chép, tìm được: tiếng Việt, “Câu k.”, phương án, chân trang', /Tiệm cận ngang của đồ thị hàm số/.test(txt) && /Mỗi câu hỏi thí sinh chỉ chọn một phương án\./.test(txt) && (txt.match(/Câu \d+\./g) || []).length >= 22 && /Trang 1\/\d/.test(txt) && /Lời giải\./.test(txt), txt.slice(0, 300));
  const raw = run('pdftotext', [fg, '-']);
  check('F-C4 Chữ trong công thức cũng chọn, chép được (lớp chữ ẩn): f′(x) = 3x², \\text{với mọi}, ℝ', /f ?′ ?\(x\) ?= ?3x/.test(raw) && /vớ ?i m ?ọi/.test(raw) && /\(S\) ?: ?\(x ?− ?1\)/.test(raw), (txt.match(/Lời giải[^\n]*/) || [''])[0]);
  const per = pages.slice(0, gv.pages).map((t) => (t.match(/Câu \d+\./g) || []).map((x) => x.slice(0, -1)));
  check('F-C4 Câu nằm đúng trang như trang in', JSON.stringify(per) === JSON.stringify(gv.per.map((a) => a.map((x) => x.replace(/\.$/, '')))), JSON.stringify(per) + ' ≠ ' + JSON.stringify(gv.per));
  const imgs = run('pdfimages', ['-list', fg]).split('\n').slice(2).filter((l) => l.trim());
  check('F-C4 Công thức là vectơ: trong tệp chỉ có 1 ảnh (hình của Câu 7), không ảnh trang, không ảnh công thức', imgs.length === 1 && gv.stats.math >= 100 && gv.stats.mathRaster === 0, imgs.length + ' ảnh, ' + gv.stats.math + ' công thức');
  check('F-C4 Tệp nhỏ hơn bản ảnh, xuất dưới 10 giây', gv.size < gvImg.size && gv.ms < 10000, gv.size + ' / ' + gvImg.size + ' byte, ' + Math.round(gv.ms) + ' ms');
  // chữ phải nhìn thấy được (không chỉ chép ra được): lượng mực từng trang gần bằng bản ảnh
  const ink = (f) => { const out = []; for (let i = 1; i <= gv.pages; i++) { const base = path.join(TMP, 'ink'); cp.execFileSync('pdftoppm', ['-r', '40', '-gray', '-f', String(i), '-l', String(i), '-singlefile', f, base]);
      const pgm = fs.readFileSync(base + '.pgm'); const hdr = pgm.toString('latin1', 0, 40).match(/^P5\s+(\d+)\s+(\d+)\s+(\d+)\s/); const data = pgm.subarray(hdr[0].length); let n = 0; for (const v of data) if (v < 160) n++; out.push(n); } return out; };
  const it = ink(fg), ii = ink(fi), ratio = it.map((v, i) => v / Math.max(1, ii[i]));
  check('F-C4 Chữ và công thức hiện rõ khi in: lượng mực từng trang bằng 80–125 % bản ảnh', ratio.every((r) => r > 0.8 && r < 1.25), ratio.map((r) => r.toFixed(2)).join(', '));
  // vị trí chữ so với trang in: mọi chữ "Câu" trên trang 1 (pdftotext -bbox) so với vị trí trên trang in (DOM)
  const bb = run('pdftotext', ['-bbox', '-f', '1', '-l', '1', fg, '-']); const words = [...bb.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">Câu<\/word>/g)].map((m) => [+m[1], +m[4]]);
  const dom = await p.evaluate(async () => { const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-20000px;top:0;width:' + DE.layout.PW + 'px'; document.body.appendChild(host);
    const pages = await DE.layout.build(DE.doc(), { mode: 'print', answers: true, solutions: true }, host), P = pages[0].getBoundingClientRect(), k = 595.28 / P.width, out = [];
    const tw = document.createTreeWalker(pages[0], NodeFilter.SHOW_TEXT); let n; const rg = document.createRange();
    while ((n = tw.nextNode())) { let i = -1; while ((i = n.data.indexOf('Câu', i + 1)) >= 0) { rg.setStart(n, i); rg.setEnd(n, i + 3); const r = rg.getBoundingClientRect(); out.push([(r.left - P.left) * k, (r.bottom - P.top) * k]); } }
    host.remove(); return out; });
  const srt = (a) => a.sort((u, v) => (Math.abs(u[1] - v[1]) > 3 ? u[1] - v[1] : u[0] - v[0])); srt(words); srt(dom);
  const dx = words.length === dom.length ? Math.max(...words.map((w, i) => Math.abs(w[0] - dom[i][0]))) : 99, dy = words.length === dom.length ? Math.max(...words.map((w, i) => Math.abs(w[1] - dom[i][1]))) : 99;
  check('F-C4 Bố cục giống trang in: mọi chữ “Câu” ở trang 1 lệch dưới 1,5 pt', words.length >= 10 && dx < 1.5 && dy < 1.5, words.length + ' / ' + dom.length + ' từ, lệch x ' + dx.toFixed(2) + ' pt, y ' + dy.toFixed(2) + ' pt');
  // hình: 50 % vùng chữ, sát lề phải
  const il = run('pdfimages', ['-list', fg]).split('\n')[2].trim().split(/\s+/);
  check('F-C4 Hình của đề giữ trong tệp (ảnh JPEG)', il[2] === 'image' && il[8] === 'jpeg', il.join(' '));
  // bản HS
  const th = run('pdftotext', ['-layout', fh, '-']);
  check('F-C4 Bản HS chữ thật: không lời giải, không (Đ)/(S)', hs.mode === 'text' && !/Lời giải\.|\((Đ|S)\)[ \t]*$/m.test(th) && (th.match(/Câu \d+\./g) || []).length === 22 && hs.name === gv.name.replace('-GV', '-HS'));
  // lỗi → lùi về PDF ảnh
  const fb = await p.evaluate(async () => { const old = DE_TEXTPDF.make; DE_TEXTPDF.make = () => Promise.reject(new Error('thử lỗi')); try { const r = await DE.pdf.exportPdf('gv', false, { noSave: true, mode: 'text' }); return { mode: r.mode, fb: r.fallback, size: r.blob.size }; } finally { DE_TEXTPDF.make = old; } });
  check('F-C4 Không dựng được PDF chữ thật → tự lùi về PDF ảnh (F-A7 không hỏng)', fb.mode === 'image' && fb.fb === 'thử lỗi' && fb.size > 10000, JSON.stringify(fb));
  // hộp thoại
  await p.click('#deExp button:nth-child(1)'); await p.waitForTimeout(150);
  const dl = await p.evaluate(() => ({ text: !!document.querySelector('.de-modal input[name=dePm][value=text]:checked'), img: !!document.querySelector('.de-modal input[name=dePm][value=image]') }));
  check('Hộp thoại Tải PDF: chọn kiểu PDF, mặc định Chữ thật', dl.text && dl.img, JSON.stringify(dl));
  await p.click('.de-modal [data-a=x]');
  await p.evaluate(() => I18N.set('en')); await p.click('#deExp button:nth-child(1)'); await p.waitForTimeout(200);
  check('English: “PDF type”, “Real text: …”', await p.evaluate(() => /PDF type/.test(document.querySelector('.de-modal').textContent) && /Real text/.test(document.querySelector('.de-modal').textContent)));
  await p.click('.de-modal [data-a=x]'); await p.evaluate(() => I18N.set('vi'));
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));
  console.log('  Tệp mẫu: ' + TMP);
  await b.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
