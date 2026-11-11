// Soạn đề – giai đoạn C (docs/soan-de/DAC-TA.md): F-C1 tạo .docx, F-C2 công thức OMML (40 mẫu latex-40.txt, 0 mẫu dạng ảnh),
// F-C3 bản GV (bảng đáp án, lời giải) / HS. Mở lại tệp bằng LibreOffice (soffice) để kiểm tra: công thức thành đối tượng công thức
// sửa được, chữ "Câu 22." có trong bản PDF do LibreOffice dựng. Chạy trong plat: MATHJAX_FILE=… node tests/t_soande_c.js
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
const MJ = process.env.MATHJAX_FILE;
if (!MJ || !fs.existsSync(MJ)) { console.log('Cần MATHJAX_FILE (MathJax 3 tex-svg-full.js) để chạy khi không có mạng.'); process.exit(1); }
const SAMPLE = fs.readFileSync(path.resolve('tests/fixtures/de-mau-2025.txt'), 'utf8');
const LATEX = fs.readFileSync(path.resolve('tests/fixtures/latex-40.txt'), 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'soande-c-'));
const soffice = (() => { try { cp.execSync('command -v soffice', { stdio: 'ignore' }); return true; } catch (e) { return false; } })();
const unzip = (f) => JSON.parse(cp.execFileSync('python3', ['-I', '-c', 'import zipfile,sys,json; z=zipfile.ZipFile(sys.argv[1]); print(json.dumps({n:(z.read(n).decode("utf8") if n.endswith((".xml",".rels")) else len(z.read(n))) for n in z.namelist()}))', f], { maxBuffer: 1 << 28 }).toString());

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 950 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => { const u = r.request().url(); if (/mathjax|tex-(svg|chtml|mml)/i.test(u) && !u.startsWith('file:')) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(MJ, 'utf8') }); return /^(file|data|blob):/.test(u) ? r.continue() : r.abort(); });
  await p.goto('file://' + path.resolve('dist/index.html') + '#soan-de'); await p.waitForTimeout(1000);
  check('Nút “Tải Word” cạnh “Tải PDF”', await p.evaluate(() => [...document.querySelectorAll('#deExp button')].map((x) => x.textContent).join('|').startsWith('Tải PDF|Tải Word')));
  // ===== F-C2: 40 mẫu → OMML, 0 mẫu ảnh =====
  await p.evaluate(() => DE.math.load()); await p.waitForFunction(() => window.MathJax && MathJax.tex2mml, null, { timeout: 15000 });
  const conv = await p.evaluate((L) => L.map((tex) => { const o = DE_OMML.mathmlToOmml(MathJax.tex2mml(tex, { display: false })); return o; }), LATEX);
  const nul = conv.map((o, i) => (o ? null : LATEX[i])).filter(Boolean);
  check('F-C2 40 mẫu latex-40.txt chuyển thành OMML, 0 mẫu phải xuất dạng ảnh', LATEX.length === 40 && nul.length === 0, nul.join(' ; '));
  // kiểm tra lược đồ OMML cho các thẻ đã dùng (con bắt buộc, đúng thứ tự)
  const schema = await p.evaluate((list) => { const NSM = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
    const RULE = { f: [['fPr?', 'num', 'den']], rad: [['radPr?', 'deg', 'e']], sSup: [['e', 'sup']], sSub: [['e', 'sub']], sSubSup: [['e', 'sub', 'sup']], nary: [['naryPr', 'sub', 'sup', 'e']], func: [['fName', 'e']], limLow: [['e', 'lim']], limUpp: [['e', 'lim']], acc: [['accPr', 'e']], groupChr: [['groupChrPr', 'e']], bar: [['barPr', 'e']], d: [['dPr', 'e+']], eqArr: [['e+']], m: [['mPr?', 'mr+']], mr: [['e+']], r: [['rPr?', 'w:rPr?', 't']] };
    const bad = []; list.forEach((x, i) => { const dom = new DOMParser().parseFromString('<w xmlns:m="' + NSM + '" xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' + x + '</w>', 'application/xml');
      if (dom.querySelector('parsererror')) { bad.push(i + ': XML hỏng'); return; }
      dom.querySelectorAll('*').forEach((el) => { if (el.namespaceURI !== NSM) return; const n = el.localName; if (DE_OMML.TAGS.indexOf(n) < 0 && ['oMathParaPr', 'jc'].indexOf(n) < 0) bad.push(i + ': thẻ lạ m:' + n);
        const R = RULE[n]; if (!R) return; const kids = [...el.children].map((c) => (c.namespaceURI === NSM ? '' : 'w:') + c.localName); let k = 0;
        for (const pat of R[0]) { const opt = pat.endsWith('?'), many = pat.endsWith('+'), nm = pat.replace(/[?+]$/, '');
          if (kids[k] === nm) { k++; if (many) while (kids[k] === nm) k++; } else if (!opt) { bad.push(i + ': m:' + n + ' thiếu m:' + nm + ' (' + kids.join(',') + ')'); return; } }
        if (k !== kids.length) bad.push(i + ': m:' + n + ' có con thừa ' + kids.slice(k).join(',')); }); }); return bad; }, conv.filter(Boolean));
  check('F-C2 OMML là XML hợp lệ, đúng lược đồ cho các thẻ đã dùng', schema.length === 0, schema.slice(0, 5).join(' | '));
  const dbg = await p.evaluate((L) => { const pick = (i) => DE_OMML.mathmlToOmml(MathJax.tex2mml(L[i], { display: false })); return { frac: pick(0), cases: pick(6), sum: pick(9), lim: pick(10), vec: pick(12), arrow: pick(13), hat: pick(14), pm: pick(15), bar: pick(26), log: pick(27), text: pick(29), root: pick(3), C: pick(35) }; }, LATEX);
  check('F-C2 Bảng đối chiếu: phân số m:f, căn bậc n m:rad có m:deg, ∑ m:nary, lim m:func + m:limLow', /<m:f>/.test(dbg.frac) && /<m:rad><m:deg>/.test(dbg.root) && /<m:nary>.*m:val="∑".*limLoc m:val="undOvr"/.test(dbg.sum) && /<m:func><m:fName><m:limLow>/.test(dbg.lim));
  check('F-C2 \\vec → m:acc, \\overrightarrow → m:groupChr, \\widehat → m:acc, \\overline → m:bar', /<m:acc><m:accPr><m:chr m:val="⃗"/.test(dbg.vec) && /<m:groupChr>/.test(dbg.arrow) && /<m:acc><m:accPr><m:chr m:val="̂"/.test(dbg.hat) && /<m:bar>/.test(dbg.bar));
  check('F-C2 cases → m:d { m:eqArr; ma trận → m:d ( m:m; \\log_a, \\mathrm{C}, \\text', /<m:d><m:dPr><m:begChr m:val="\{"\/><m:endChr m:val=""\/><\/m:dPr><m:e><m:eqArr>/.test(dbg.cases) && /<m:begChr m:val="\("\/>.*<m:m>/.test(dbg.pm) && /<m:func><m:fName><m:sSub>.*log/.test(dbg.log) && /<m:nor\/>.*với mọi/.test(dbg.text) && /<m:sty m:val="p"\/>.*>C</.test(dbg.C));
  // ===== đề mẫu 22 câu + hình 50 % căn phải + công thức đứng riêng + lời giải =====
  await p.evaluate((txt) => { const L = DE_LOGIC, d = L.newDoc('Đề thi thử Word 2025'); d.header.code = '101'; d.blocks = L.parsePasted(txt);
    const c = document.createElement('canvas'); c.width = 400; c.height = 200; const g = c.getContext('2d'); g.strokeStyle = '#123'; g.lineWidth = 4; g.strokeRect(20, 20, 360, 160);
    const qs = d.blocks.filter((x) => x.kind === 'question'); const f = L.figureFrom({ natural: { w: 400, h: 200 }, source: { app: 'notemath', link: 'snapshot', ref: {} } }, 680); f.width = 0.5; f.align = 'right';
    L.insertFigure(d, { where: 'q', qid: qs[6].id }, f, c.toDataURL('image/png'));
    d.blocks.push(L.para([{ t: 'text', s: 'Công thức đứng riêng:' }, { t: 'math', tex: '\\int_{0}^{1} x^{2}\\,dx = \\dfrac{1}{3}', display: true }]));
    qs[1].solution = [L.para([{ t: 'text', s: 'Ta có ' }, { t: 'math', tex: "f'(x) = 3x^{2} - 3", display: false }, { t: 'text', s: ', f(2) = 4.' }])];
    DE.open(d); }, SAMPLE); await p.waitForTimeout(600);
  const info = await p.evaluate(() => ({ q: DE.doc().blocks.filter((x) => x.kind === 'question').length, m: DE_DOCX.collectMath(DE.doc()).length }));
  const ex = async (v, sol) => p.evaluate(async ([v, sol]) => { const r = await DE.docx.exportDocx(v, sol, { noSave: true }); let s = ''; const B = r.bytes; for (let i = 0; i < B.length; i += 0x8000) s += String.fromCharCode.apply(null, B.subarray(i, i + 0x8000)); return { b64: btoa(s), name: r.name, report: r.report, msg: r.message, size: r.blob.size, type: r.blob.type }; }, [v, sol]);
  const slug = await p.evaluate(() => DE_LOGIC.slug(DE.doc().title));
  const gv = await ex('gv', true), hs = await ex('hs', false);
  const fgv = path.join(TMP, gv.name), fhs = path.join(TMP, hs.name); fs.writeFileSync(fgv, Buffer.from(gv.b64, 'base64')); fs.writeFileSync(fhs, Buffer.from(hs.b64, 'base64'));
  check('F-C3 Tên tệp <tiêu đề không dấu>-GV.docx / -HS.docx, kiểu tệp Word', gv.name === slug + '-GV.docx' && hs.name === slug + '-HS.docx' && /^[A-Za-z0-9-]+$/.test(slug) && /wordprocessingml/.test(gv.type), gv.name + ' ' + hs.name);
  const zg = unzip(fgv), zh = unzip(fhs);
  const PARTS = ['[Content_Types].xml', '_rels/.rels', 'word/document.xml', 'word/styles.xml', 'word/settings.xml', 'word/_rels/document.xml.rels', 'docProps/core.xml', 'docProps/app.xml'];
  check('F-C1 Đủ các phần của tệp OOXML (đọc lại bằng zipfile của Python), có word/media/image1.png', PARTS.every((n) => n in zg) && Object.keys(zg).some((n) => /^word\/media\/image\d+\.png$/.test(n)), Object.keys(zg).join(','));
  const xmlOk = cp.spawnSync('python3', ['-I', '-c', 'import zipfile,sys\nfrom xml.dom import minidom\nfor f in sys.argv[1:]:\n z=zipfile.ZipFile(f)\n for n in z.namelist():\n  if n.endswith((".xml",".rels")): minidom.parseString(z.read(n))\nprint("ok")', fgv, fhs]).stdout.toString().trim();
  check('F-C2.2 Mọi phần XML (document.xml…) là XML hợp lệ', xmlOk === 'ok', xmlOk);
  const dg = zg['word/document.xml'], dh = zh['word/document.xml'];
  const nMath = (dg.match(/<m:oMath>/g) || []).length;
  check('F-C2 Mọi công thức của đề là công thức Word (m:oMath), không có công thức dạng ảnh', gv.report.length === 0 && gv.msg === '' && nMath >= info.m, nMath + ' / ' + info.m + ' ' + gv.msg);
  check('F-C2 Công thức đứng riêng → m:oMathPara', /<m:oMathPara>/.test(dg));
  check('F-C1 Trang A4, lề 20 mm, phông Times New Roman 12 pt, công thức Cambria Math', /<w:pgSz w:w="11906" w:h="16838"\/>/.test(dg) && /w:left="1134"/.test(dg) && /Times New Roman/.test(zg['word/styles.xml']) && /w:sz w:val="24"/.test(zg['word/styles.xml']) && /<m:mathFont m:val="Cambria Math"\/>/.test(zg['word/settings.xml']));
  check('F-C1 Nhãn “Câu k.” là chữ đậm thường (không đánh số tự động), đủ 22 câu, đánh số lại theo phần', !/<w:numPr>/.test(dg) && (dg.match(/<w:b\/><w:bCs\/><\/w:rPr><w:t xml:space="preserve">Câu \d+\. </g) || []).length >= 22 && /Câu 12\. /.test(dg) && /Câu 4\. /.test(dg));
  // phương án: bảng không viền 4 / 2 / 1 cột theo trang in
  const cols = await p.evaluate(() => DE.docx.measureCols(DE.doc()));
  const qs = await p.evaluate(() => DE.doc().blocks.filter((x) => x.kind === 'question' && x.qtype === 'mc').map((x) => x.id));
  const tbls = dg.split('<w:tbl>').slice(1).map((s) => ({ cols: (s.split('</w:tblGrid>')[0].match(/<w:gridCol /g) || []).length, nob: /<w:top w:val="nil"\/>/.test(s.split('</w:tblPr>')[0]) }));
  const ntf = await p.evaluate(() => DE.doc().blocks.filter((x) => x.kind === 'question' && x.qtype === 'tf').length);
  const want = [2].concat(qs.map((id) => cols[id] || 4), Array(ntf).fill(1)).sort().join(','), got = tbls.filter((x) => x.nob).map((x) => x.cols).sort().join(',');
  check('F-C1 Phương án trắc nghiệm là bảng không viền, số cột đúng như trang in (đo bằng DE.layout)', want === got && qs.every((id) => cols[id]), want + ' / ' + got);
  check('F-C1 Khối đầu đề là bảng 2 cột không viền, có mã đề', tbls[0].cols === 2 && tbls[0].nob && /Mã đề: /.test(dg) && /> 101 </.test(dg));
  // hình 50 % vùng chữ, căn phải, ảnh trong dòng
  const textEmu = Math.round((210 - 40) * 36000);
  const fig = /<w:p><w:pPr>(?:<w:keepNext\/>)?<w:spacing[^>]*\/><w:jc w:val="right"\/><\/w:pPr><w:r><w:drawing><wp:inline[^>]*><wp:extent cx="(\d+)" cy="(\d+)"\/>/.exec(dg);
  check('F-C1 Hình: đoạn riêng căn phải, ảnh trong dòng rộng 50 % vùng chữ (EMU), giữ tỉ lệ', !!fig && Math.abs(+fig[1] - textEmu / 2) <= 2 && Math.abs(+fig[2] - textEmu / 4) <= 2, fig ? fig[1] + 'x' + fig[2] : 'không thấy');
  // F-C3
  check('F-C3 Bản GV: bảng đáp án Phần I (A/B/C/D), Phần II (a b c d: Đ/S), Phần III (đáp số), rồi lời giải', /BẢNG ĐÁP ÁN/.test(dg) && /PHẦN I</.test(dg) && /PHẦN II</.test(dg) && /PHẦN III</.test(dg) && />Đ</.test(dg) && />S</.test(dg) && /LỜI GIẢI/.test(dg) && dg.indexOf('LỜI GIẢI') > dg.indexOf('BẢNG ĐÁP ÁN') && /f\(2\) = 4/.test(dg));
  check('F-C3 Bản HS: không có đáp án, không bảng đáp án, không lời giải, không đánh dấu phương án đúng', !/BẢNG ĐÁP ÁN|LỜI GIẢI|Đáp án: |\((Đ|S)\)|w:color w:val="1D8456"/.test(dh) && !/f\(2\) = 4/.test(dh) && (dh.match(/>Câu \d+\. </g) || []).length === 22, (dh.match(/BẢNG ĐÁP ÁN|LỜI GIẢI|Đáp án: |\((Đ|S)\)/) || [''])[0]);
  check('F-C3 Bản GV đánh dấu phương án đúng (gạch dưới, màu xanh)', /<w:b\/><w:bCs\/><w:u w:val="single"\/><w:color w:val="1D8456"\/><\/w:rPr><w:t xml:space="preserve">A\. /.test(dg));
  // ===== mở bằng LibreOffice =====
  if (soffice) {
    const conv2 = (f, fmt) => cp.spawnSync('soffice', ['--headless', '--norestore', '-env:UserInstallation=file://' + TMP + '/lo', '--convert-to', fmt, '--outdir', TMP, f], { timeout: 180000 });
    conv2(fgv, 'odt'); conv2(fgv, 'pdf'); conv2(fhs, 'pdf');
    const odt = fgv.replace(/\.docx$/, '.odt'), pg = fgv.replace(/\.docx$/, '.pdf'), ph = fhs.replace(/\.docx$/, '.pdf');
    let objs = -1, mathOk = false; if (fs.existsSync(odt)) { const z = unzip(odt); const names = Object.keys(z); objs = names.filter((n) => /^Object \d+\/content\.xml$/.test(n)).length; mathOk = names.filter((n) => /^Object \d+\/content\.xml$/.test(n)).every((n) => /<math /.test(z[n])); }
    check('LibreOffice Writer mở được tệp, mọi công thức thành đối tượng Công thức sửa được (MathML)', objs >= info.m && mathOk, objs + ' đối tượng / ' + info.m + ' công thức');
    const txt = fs.existsSync(pg) ? cp.execFileSync('pdftotext', ['-layout', pg, '-']).toString() : '', txh = fs.existsSync(ph) ? cp.execFileSync('pdftotext', ['-layout', ph, '-']).toString() : '';
    check('LibreOffice dựng PDF: đủ 22 câu, phương án “A.” … “D.”, bảng đáp án, số trang ở chân trang', (txt.match(/Câu \d+\./g) || []).length >= 22 && /A\./.test(txt) && /D\./.test(txt) && /BẢNG ĐÁP ÁN/.test(txt) && /Trang 1\/\d/.test(txt), txt.slice(0, 200));
    check('LibreOffice: bản HS không có bảng đáp án', (txh.match(/Câu \d+\./g) || []).length === 22 && !/BẢNG ĐÁP ÁN/.test(txh));
    fs.copyFileSync(pg, path.join(TMP, 'xem-gv.pdf'));
  } else console.log('  (bỏ qua phần LibreOffice: không có soffice)');
  // công thức chưa hỗ trợ → ảnh PNG trong dòng và báo cáo theo câu
  const fb = await p.evaluate(async () => { const L = DE_LOGIC, d = L.newDoc('Thử ảnh'); d.blocks = L.parsePasted('Câu 1. Đồng vị $\\sideset{_6^{14}}{}{\\mathrm{C}}$ và $x^2$.\nCâu 2. Cho $a$.'); DE.open(d); await new Promise((r) => setTimeout(r, 200));
    const r = await DE.docx.exportDocx('hs', false, { noSave: true }); const doc = r.files.find((f) => f.name === 'word/document.xml').data; return { msg: r.message, img: r.images, draw: (doc.match(/<w:drawing>/g) || []).length, om: (doc.match(/<m:oMath>/g) || []).length }; });
  check('F-C2 Công thức chưa hỗ trợ → ảnh PNG trong dòng, báo “1 công thức xuất dạng ảnh: Câu 1”', fb.msg === '1 công thức xuất dạng ảnh: Câu 1' && fb.img === 1 && fb.draw === 1 && fb.om === 2, JSON.stringify(fb));
  // hộp thoại, tiếng Anh
  await p.click('#deExp button:nth-child(2)'); await p.waitForTimeout(150);
  check('Hộp thoại Tải Word: chọn bản GV/HS, kèm lời giải', await p.evaluate(() => !!document.querySelector('.de-modal input[name=deWv][value=hs]') && !!document.querySelector('#deWsol')));
  await p.click('.de-modal [data-a=x]');
  await p.evaluate(() => I18N.set('en')); await p.waitForTimeout(300);
  check('English: nút “Download Word”', await p.evaluate(() => [...document.querySelectorAll('#deExp button')].some((x) => x.textContent === 'Download Word')));
  await p.evaluate(() => I18N.set('vi'));
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));
  console.log('  Tệp mẫu: ' + TMP);
  await b.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
