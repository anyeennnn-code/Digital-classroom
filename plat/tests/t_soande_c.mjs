// Soạn đề – giai đoạn C, kiểm thử đơn vị hàm thuần: DE_ZIP (ghi ZIP), DE_OMML.mathmlToOmml (MathML → OMML), DE_DOCX.build.
// Chạy trong plat: node --test tests/t_soande_c.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import cp from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
globalThis.window = globalThis;
['de_core/logic.js', 'de_parse/parse.js', 'de_docx/zip.js', 'de_docx/omml.js', 'de_docx/build.js'].forEach((f) => require(P + '/modules/' + f));
const L = globalThis.DE_LOGIC, Z = globalThis.DE_ZIP, O = globalThis.DE_OMML, D = globalThis.DE_DOCX;
const M = (s) => '<math xmlns="http://www.w3.org/1998/Math/MathML">' + s + '</math>';
const strip = (s) => s.replace(/<w:rPr>.*?<\/w:rPr>/g, '');

test('DE_ZIP: tệp ZIP đọc lại được bằng zipfile của Python, đúng nội dung và CRC', () => {
  const bytes = Z.make([{ name: 'a.txt', data: 'Xin chào – Câu 1' }, { name: 'thư mục/b.bin', data: new Uint8Array([0, 1, 2, 255]) }]);
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'zip-')), 't.zip'); fs.writeFileSync(f, bytes);
  const out = cp.execFileSync('python3', ['-I', '-c', 'import zipfile,sys; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print(z.read("a.txt").decode("utf8")); print(list(z.read("thư mục/b.bin")))', f]).toString();
  assert.equal(out, 'Xin chào – Câu 1\n[0, 1, 2, 255]\n');
  const back = Z.read(bytes); assert.equal(new TextDecoder().decode(back['a.txt']), 'Xin chào – Câu 1');
  assert.equal(Z.crc32(new TextEncoder().encode('123456789')), 0xCBF43926);
});

test('DE_OMML.parseXml: thực thể, thẻ tự đóng, báo lỗi thẻ lệch', () => {
  const r = O.parseXml('<math><mo>&#x2212;</mo><mspace width="1em"/><mtext>a&amp;b&#xA0;</mtext></math>');
  const m = r.kids[0]; assert.equal(m.kids[0].kids[0].text, '−'); assert.equal(m.kids[1].tag, 'mspace'); assert.equal(m.kids[2].kids[0].text, 'a&b ');
  assert.throws(() => O.parseXml('<a><b></a>'));
});

test('F-C2 mathmlToOmml: phân số, căn, mũ, chỉ số', () => {
  assert.equal(strip(O.mathmlToOmml(M('<mfrac><mi>a</mi><mi>b</mi></mfrac>'))), '<m:oMath><m:f><m:num><m:r><m:t>a</m:t></m:r></m:num><m:den><m:r><m:t>b</m:t></m:r></m:den></m:f></m:oMath>');
  assert.match(O.mathmlToOmml(M('<msqrt><mi>x</mi></msqrt>')), /<m:rad><m:radPr><m:degHide m:val="1"\/><\/m:radPr><m:deg\/><m:e>/);
  assert.match(strip(O.mathmlToOmml(M('<mroot><mi>x</mi><mn>3</mn></mroot>'))), /<m:rad><m:deg><m:r><m:t>3<\/m:t><\/m:r><\/m:deg><m:e><m:r><m:t>x<\/m:t>/);
  assert.match(O.mathmlToOmml(M('<msubsup><mi>x</mi><mn>1</mn><mn>2</mn></msubsup>')), /<m:sSubSup><m:e>.*<\/m:e><m:sub>.*<\/m:sub><m:sup>.*<\/m:sup><\/m:sSubSup>/);
  assert.match(O.mathmlToOmml(M('<mfrac linethickness="0"><mi>n</mi><mi>k</mi></mfrac>')), /<m:type m:val="noBar"\/>/);
});

test('F-C2 mathmlToOmml: ∫ ∑ thành m:nary và nuốt phần sau tới dấu =', () => {
  const s = strip(O.mathmlToOmml(M('<msubsup><mo>∫</mo><mn>0</mn><mn>1</mn></msubsup><mi>x</mi><mi>d</mi><mi>x</mi><mo>=</mo><mn>1</mn>')));
  assert.match(s, /^<m:oMath><m:nary><m:naryPr><m:chr m:val="∫"\/><m:limLoc m:val="subSup"\/><\/m:naryPr><m:sub>.*<\/m:sub><m:sup>.*<\/m:sup><m:e><m:r><m:t>x<\/m:t><\/m:r><m:r><m:t>d<\/m:t><\/m:r><m:r><m:t>x<\/m:t><\/m:r><\/m:e><\/m:nary><m:r><m:t>=<\/m:t>/);
  assert.match(O.mathmlToOmml(M('<mo>∫</mo><mi>f</mi>')), /<m:subHide m:val="1"\/><m:supHide m:val="1"\/>/);
  assert.match(O.mathmlToOmml(M('<munderover><mo>∑</mo><mi>k</mi><mi>n</mi></munderover><mi>k</mi>')), /m:val="∑"\/><m:limLoc m:val="undOvr"\/>/);
});

test('F-C2 mathmlToOmml: lim → m:func + m:limLow; hàm số với U+2061; tên hàm đứng', () => {
  assert.match(strip(O.mathmlToOmml(M('<munder><mo>lim</mo><mrow><mi>x</mi><mo>→</mo><mn>0</mn></mrow></munder><mi>f</mi>'))), /^<m:oMath><m:func><m:fName><m:limLow><m:e><m:r><m:rPr><m:sty m:val="p"\/><\/m:rPr><m:t>lim<\/m:t><\/m:r><\/m:e><m:lim>.*<\/m:lim><\/m:limLow><\/m:fName><m:e><m:r><m:t>f<\/m:t><\/m:r><\/m:e><\/m:func><\/m:oMath>$/);
  assert.match(strip(O.mathmlToOmml(M('<mi>sin</mi><mo>⁡</mo><mi>x</mi>'))), /<m:func><m:fName><m:r><m:rPr><m:sty m:val="p"\/><\/m:rPr><m:t>sin<\/m:t><\/m:r><\/m:fName><m:e><m:r><m:t>x<\/m:t><\/m:r><\/m:e><\/m:func>/);
});

test('F-C2 mathmlToOmml: dấu trên (vectơ, mũ, gạch), ngoặc, hệ, ma trận, chữ, kiểu chữ', () => {
  assert.match(O.mathmlToOmml(M('<mover><mi>u</mi><mo stretchy="false">→</mo></mover>')), /<m:acc><m:accPr><m:chr m:val="⃗"\/>/);
  assert.match(O.mathmlToOmml(M('<mover><mrow><mi>A</mi><mi>B</mi></mrow><mo>→</mo></mover>')), /<m:groupChr><m:groupChrPr><m:chr m:val="→"\/><m:pos m:val="top"\/>/);
  assert.match(O.mathmlToOmml(M('<mover><mrow><mi>A</mi></mrow><mo>^</mo></mover>')), /<m:acc><m:accPr><m:chr m:val="̂"\/>/);
  assert.match(O.mathmlToOmml(M('<mover><mi>x</mi><mo accent="true">―</mo></mover>')), /<m:bar><m:barPr><m:pos m:val="top"\/>/);
  assert.match(O.mathmlToOmml(M('<mrow><mo data-mjx-texclass="OPEN">|</mo><mi>x</mi><mo data-mjx-texclass="CLOSE">|</mo></mrow>')), /<m:d><m:dPr><m:begChr m:val="\|"\/><m:endChr m:val="\|"\/><\/m:dPr><m:e>/);
  assert.match(O.mathmlToOmml(M('<mrow><mo data-mjx-texclass="OPEN">{</mo><mtable><mtr><mtd><mi>x</mi></mtd></mtr><mtr><mtd><mi>y</mi></mtd></mtr></mtable><mo data-mjx-texclass="CLOSE" fence="true"></mo></mrow>')), /<m:begChr m:val="\{"\/><m:endChr m:val=""\/><\/m:dPr><m:e><m:eqArr><m:e>.*<\/m:e><m:e>.*<\/m:e><\/m:eqArr>/);
  assert.match(O.mathmlToOmml(M('<mrow><mo data-mjx-texclass="OPEN">(</mo><mtable><mtr><mtd><mn>1</mn></mtd><mtd><mn>2</mn></mtd></mtr></mtable><mo data-mjx-texclass="CLOSE">)</mo></mrow>')), /<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="2"\/>.*<m:mr><m:e>.*<\/m:e><m:e>.*<\/m:e><\/m:mr><\/m:m>/);
  assert.match(O.mathmlToOmml(M('<mtext>với mọi </mtext>')), /<m:r><m:rPr><m:nor\/><\/m:rPr><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"\/><\/w:rPr><m:t xml:space="preserve">với mọi <\/m:t>/);
  assert.match(O.mathmlToOmml(M('<mi mathvariant="double-struck">R</mi>')), /<m:scr m:val="double-struck"\/><m:sty m:val="p"\/>/);
  assert.match(O.mathmlToOmml(M('<mo>&lt;</mo>')), /<m:t>&lt;<\/m:t>/);
});

test('F-C2 mathmlToOmml: cấu trúc chưa hỗ trợ hoặc MathML hỏng → null (bên gọi xuất ảnh, báo cáo)', () => {
  assert.equal(O.mathmlToOmml(M('<mmultiscripts><mi>X</mi><mi>a</mi><none/></mmultiscripts>')), null);
  assert.equal(O.mathmlToOmml(M('<merror><mtext>Undefined control sequence</mtext></merror>')), null);
  assert.equal(O.mathmlToOmml('<math><mi>x</math>'), null);
  assert.equal(O.mathmlToOmml(''), null);
});

const SAMPLE = fs.readFileSync(P + '/tests/fixtures/de-mau-2025.txt', 'utf8');
const sampleDoc = () => { const d = L.newDoc('Đề thử'); d.blocks = L.parsePasted(SAMPLE); return d; };

test('F-C1 build: đủ phần tệp, trang A4, nhãn câu đậm thường, công thức không chuyển được thì báo cáo theo câu', () => {
  const d = sampleDoc(); const r = D.build(d, { variant: 'gv', math: () => null });
  const names = r.files.map((f) => f.name);
  ['[Content_Types].xml', '_rels/.rels', 'word/document.xml', 'word/styles.xml', 'word/settings.xml', 'word/_rels/document.xml.rels', 'docProps/core.xml', 'docProps/app.xml'].forEach((n) => assert.ok(names.includes(n), n));
  const doc = r.files.find((f) => f.name === 'word/document.xml').data;
  assert.match(doc, /<w:pgSz w:w="11906" w:h="16838"\/>/);
  assert.ok(!/<w:numPr>/.test(doc));
  assert.equal(r.name, L.slug('Đề thử') + '-GV.docx');
  assert.ok(r.report.length > 50 && r.report.some((x) => x.where === 'Câu 5'));
  assert.match(D.summary([{ where: 'Câu 5', tex: 'a' }, { where: 'Câu 12', tex: 'b' }]), /^2 công thức xuất dạng ảnh: Câu 5, Câu 12$/);
  assert.match(doc, /\$y = f\(x\)\$/); // không có MathJax: giữ mã LaTeX
});

test('F-C3 build: bản HS đi qua studentCopy (không đáp án, không bảng đáp án); bản GV có bảng đáp án theo phần', () => {
  const d = sampleDoc(); const omml = () => ({ omml: '<m:oMath><m:r><m:t>x</m:t></m:r></m:oMath>' });
  const gv = D.build(d, { variant: 'gv', withSol: true, math: omml }).files.find((f) => f.name === 'word/document.xml').data;
  const hs = D.build(d, { variant: 'hs', math: omml }).files.find((f) => f.name === 'word/document.xml').data;
  assert.match(gv, /BẢNG ĐÁP ÁN/); assert.match(gv, />PHẦN II</); assert.match(gv, /Đáp án: /);
  assert.ok(!/BẢNG ĐÁP ÁN|Đáp án: |\((Đ|S)\)|1D8456/.test(hs));
  assert.equal((hs.match(/>Câu \d+\. </g) || []).length, 22);
  assert.ok(d.blocks.some((b) => b.kind === 'question' && b.options.some((o) => o.correct === true)), 'đề gốc không bị đổi');
});

test('F-C1 build: hình rộng width × vùng chữ, căn theo align; cỡ ảnh PNG đọc từ IHDR', () => {
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAC0lEQVR4nGNgYAAAAAMAAWgmWQ0AAAAASUVORK5CYII=';
  const b = Uint8Array.from(Buffer.from(png.split(',')[1], 'base64')); assert.deepEqual(D.imgSize(b), { w: 2, h: 1, ext: 'png' });
  const d = sampleDoc(); const q = d.blocks.find((x) => x.kind === 'question'); const f = L.figureFrom({ natural: { w: 2, h: 1 } }, 680); f.width = 0.25; f.align = 'left';
  L.insertFigure(d, { where: 'q', qid: q.id }, f, png);
  const r = D.build(d, { variant: 'hs', math: () => null }); const doc = r.files.find((x) => x.name === 'word/document.xml').data;
  const W = Math.round(0.25 * 170 * 36000); assert.match(doc, new RegExp('<wp:extent cx="' + W + '" cy="' + Math.round(W / 2) + '"/>'));
  assert.ok(r.files.some((x) => x.name === 'word/media/image1.png')); assert.match(r.files.find((x) => x.name === 'word/_rels/document.xml.rels').data, /Target="media\/image1\.png"/);
});

test('F-C1 build: số cột phương án theo opts.cols (đo trên trang in), không có thì theo optionLayout / ước lượng', () => {
  const d = sampleDoc(); const mc = d.blocks.filter((b) => b.kind === 'question' && b.qtype === 'mc');
  const cols = {}; mc.forEach((q, i) => { cols[q.id] = [4, 2, 1][i % 3]; });
  const doc = D.build(d, { variant: 'hs', cols, math: () => null }).files.find((f) => f.name === 'word/document.xml').data;
  const grids = doc.split('<w:tblGrid>').slice(1).map((s) => (s.split('</w:tblGrid>')[0].match(/<w:gridCol /g) || []).length);
  assert.deepEqual(grids.slice(1, 1 + mc.length), mc.map((q) => cols[q.id]));
});

test('F-T4 bảng số liệu trong Word: w:tbl căn giữa, hàng tiêu đề đậm lặp lại, căn theo cột, viền theo tùy chọn, công thức trong ô', () => {
  const d = L.newDoc(); const q = L.question('mc', L.txt('Cho bảng')); d.blocks = [q];
  const t = L.tableFromTSV('x\t1\t2\ny\t$x^2$\t4\n'); t.align[2] = 'right'; q.tables = [t];
  const nb = L.newTable(2, 2); nb.border = false; nb.rows[1][0].content = L.txt('Không viền'); L.insertTable(d, null, nb);
  const math = []; const r = D.build(d, { variant: 'gv', math: (tex) => { math.push(tex); return { omml: '<m:oMath><m:r><m:t>' + tex + '</m:t></m:r></m:oMath>' }; } });
  const x = r.files.find((f) => f.name === 'word/document.xml').data;
  assert.equal((x.match(/<w:tblHeader\/>/g) || []).length, 2, 'hai bảng có hàng tiêu đề');
  assert.ok(/<w:tblHeader\/><\/w:trPr><w:tc>.*?<w:b\/>.*?<w:t xml:space="preserve">x<\/w:t>/.test(x), 'ô tiêu đề chữ đậm');
  assert.ok(x.includes('<m:t>x^2</m:t>'), 'công thức trong ô thành OMML'); assert.ok(math.includes('x^2'));
  assert.ok(/<w:jc w:val="right"\/><\/w:pPr><w:r><w:t xml:space="preserve">4<\/w:t>/.test(x), 'cột 3 căn phải');
  assert.ok(x.indexOf('Không viền') > 0 && /<w:insideV w:val="nil"\/>(?:(?!<w:tbl>).)*Không viền/.test(x), 'bảng tắt viền dùng viền nil');
  assert.ok(x.indexOf('Cho bảng') < x.indexOf('x^2') && x.indexOf('x^2') < x.indexOf('A. '), 'bảng nằm giữa đề bài và phương án');
  assert.deepEqual(D.collectMath(d).map((m) => m.tex), ['x^2']);
});
