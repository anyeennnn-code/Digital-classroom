// Soạn đề – bảng số liệu (F-T1 … F-T4, phiên bản 124). Chạy trong thư mục plat, sau khi dựng: node tests/t_soande_bang.js
// MathJax: đặt MATHJAX_FILE=<tex-svg-full.js> khi không có mạng (thiếu tệp thì bỏ qua phần công thức trong ô).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), cp = require('child_process'), os = require('os');
const DIST = path.resolve('dist');
const MJ = process.env.MATHJAX_FILE && fs.existsSync(process.env.MATHJAX_FILE) ? process.env.MATHJAX_FILE : null;
const MJ_URL = 'cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/es5/tex-svg-full.js';
const results = [];
const check = (name, pass, detail = '') => { results.push(!!pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
async function openPage(b, opts = {}) {
  const ctx = await b.newContext({ viewport: opts.viewport || { width: 1440, height: 950 }, colorScheme: opts.dark ? 'dark' : 'light', acceptDownloads: true });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route('**/*', r => { const u = r.request().url();
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue();
    if (MJ && u.includes(MJ_URL)) return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(MJ) });
    return r.abort(); });
  if (opts.init) await page.addInitScript(opts.init);
  await page.goto('file://' + path.join(DIST, 'index.html') + '#soan-de'); await page.waitForSelector('#dePages .de-page', { timeout: 8000 }); await page.waitForTimeout(300);
  return { ctx, page, errs };
}
const paste = (page, sel, text) => page.evaluate(([sel, text]) => { const el = document.querySelector(sel); el.focus(); const dt = new DataTransfer(); dt.setData('text/plain', text); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, [sel, text]);
const tables = page => page.evaluate(() => DE_LOGIC.allTables(DE.doc()).map(t => ({ id: t.id, rows: t.rows.map(r => r.map(c => DE_LOGIC.plain(c.content))), header: t.header, align: t.align, border: t.border })));
const kinds = page => page.evaluate(() => DE.doc().blocks.map(b => b.kind));
const active = page => page.evaluate(() => { const a = document.activeElement; return a && a.dataset ? a.dataset.f || '' : ''; });
const bar = (page, act) => page.click('.de-tw.act [data-tb="' + act + '"]');

(async () => {
  const b = await chromium.launch();
  // ===== F-T1: nút Chèn bảng =====
  let { ctx, page, errs } = await openPage(b);
  check('Thanh công cụ có nút Chèn bảng', await page.isVisible('#deTable'));
  await page.click('.de-p .de-f'); await page.keyboard.type('Bảng sau cho biết điểm của lớp.');
  await page.click('#deTable'); await page.waitForSelector('.de-tpick');
  check('Bấm Chèn bảng mở khung chọn hàng × cột (mặc định 3 × 4)', await page.evaluate(() => document.querySelector('.de-tpick .de-tp-n').textContent.trim() === '3 × 4' && document.querySelectorAll('.de-tp-g button.on').length === 12));
  await page.hover('.de-tp-g [data-r="2"][data-c="3"]');
  check('Rê chuột trên lưới đổi số hàng × cột', (await page.textContent('.de-tp-n')).trim() === '2 × 3');
  await page.click('.de-tp-g [data-r="2"][data-c="3"]'); await page.waitForTimeout(150);
  let t = await tables(page), k = await kinds(page);
  check('F-T1 chèn bảng 2 × 3 ngay sau đoạn văn, sau bảng có đoạn để gõ tiếp', t.length === 1 && t[0].rows.length === 2 && t[0].rows[0].length === 3 && k.join() === 'paragraph,table,paragraph', JSON.stringify(k));
  check('F-T1 khung chọn đóng, con trỏ ở ô đầu tiên', !(await page.$('.de-tpick')) && /^tc:.*:0:0$/.test(await active(page)), await active(page));
  check('F-T4 mặc định: hàng tiêu đề, kẻ viền, cột căn giữa', t[0].header && t[0].border && t[0].align.join() === 'center,center,center' && await page.evaluate(() => document.querySelectorAll('.de-tbl th').length === 3 && getComputedStyle(document.querySelector('.de-tbl td')).borderTopStyle === 'solid'));
  // ===== F-T2: gõ, Tab =====
  await page.keyboard.type('x'); await page.keyboard.press('Tab'); await page.keyboard.type('1'); await page.keyboard.press('Tab'); await page.keyboard.type('2');
  await page.keyboard.press('Tab'); await page.keyboard.type('Số HS');
  await page.keyboard.press('Shift+Tab'); check('Shift+Tab về ô trước', /:0:2$/.test(await active(page)), await active(page));
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.type('5'); await page.keyboard.press('Tab'); await page.keyboard.type('7');
  await page.keyboard.press('Tab'); await page.waitForTimeout(120); t = await tables(page);
  check('F-T2 gõ chữ, Tab sang ô sau', JSON.stringify(t[0].rows.slice(0, 2)) === JSON.stringify([['x', '1', '2'], ['Số HS', '5', '7']]), JSON.stringify(t[0].rows));
  check('F-T2 Tab ở ô cuối thêm hàng mới, con trỏ ở ô đầu hàng mới', t[0].rows.length === 3 && /:2:0$/.test(await active(page)), await active(page));
  await page.keyboard.press('Control+b'); await page.keyboard.type('Tổng'); await page.keyboard.press('Control+b'); await page.waitForTimeout(120);
  check('F-T2 chữ đậm trong ô', await page.evaluate(() => { const c = DE_LOGIC.allTables(DE.doc())[0].rows[2][0].content; return c.some(x => x.t === 'text' && x.b && x.s === 'Tổng'); }));
  if (MJ) { await page.keyboard.press('Tab'); await page.keyboard.type('$x^2$'); await page.waitForTimeout(400);
    check('F-T2 gõ $…$ trong ô thành công thức', await page.evaluate(() => DE_LOGIC.allTables(DE.doc())[0].rows[2][1].content.some(x => x.t === 'math' && x.tex === 'x^2') && !!document.querySelector('.de-tbl .m svg'))); }
  else console.log('  (bỏ qua công thức trong ô: chưa đặt MATHJAX_FILE)');
  // ===== thanh bảng =====
  await page.click('.de-tbl td [data-f$=":1:1"]');
  check('Đặt con trỏ trong bảng thì hiện thanh của bảng', await page.isVisible('.de-tw.act .de-tbar'));
  await bar(page, 'colRight'); await page.waitForTimeout(100); t = await tables(page);
  check('+ Cột phải thêm cột sau cột đang chọn', t[0].rows[0].length === 4 && t[0].rows[0].join('|') === 'x|1||2' && /:1:2$/.test(await active(page)), JSON.stringify(t[0].rows[0]));
  await bar(page, 'delCol'); await page.waitForTimeout(100); t = await tables(page);
  check('− Cột xóa cột đang chọn', t[0].rows[0].join('|') === 'x|1|2', JSON.stringify(t[0].rows[0]));
  await bar(page, 'rowAbove'); await page.waitForTimeout(100); t = await tables(page);
  check('+ Hàng trên thêm hàng', t[0].rows.length === 4 && t[0].rows[1].every(c => !c), JSON.stringify(t[0].rows));
  await bar(page, 'delRow'); await page.waitForTimeout(100); t = await tables(page);
  check('− Hàng xóa hàng', t[0].rows.length === 3 && t[0].rows[1][0] === 'Số HS', JSON.stringify(t[0].rows));
  await page.click('.de-tbl [data-f$=":1:1"]'); await bar(page, 'al:right'); await page.waitForTimeout(100); t = await tables(page);
  check('Căn phải cột đang chọn', t[0].align.join() === 'center,right,center' && await page.evaluate(() => document.querySelector('.de-tbl tr:nth-child(2) td:nth-child(2)').style.textAlign === 'right' && document.querySelector('.de-tw.act [data-tb="al:right"]').getAttribute('aria-pressed') === 'true'), JSON.stringify(t[0].align));
  await bar(page, 'header'); await page.waitForTimeout(100);
  check('Tắt hàng tiêu đề: hàng đầu thành ô thường', !(await tables(page))[0].header && await page.evaluate(() => !document.querySelector('.de-tbl th')));
  await bar(page, 'header'); await bar(page, 'border'); await page.waitForTimeout(100);
  check('Bỏ viền bảng', !(await tables(page))[0].border && await page.evaluate(() => document.querySelector('.de-tbl').classList.contains('nob')));
  await bar(page, 'border');
  const before = (await tables(page))[0].rows.length;
  await page.click('.de-tbl [data-f$=":0:0"]');
  // hoàn tác
  await page.keyboard.press('Control+z'); await page.waitForTimeout(120);
  check('Hoàn tác từng thao tác bảng (Ctrl+Z bỏ lần bật lại viền)', !(await tables(page))[0].border);
  await page.keyboard.press('Control+y'); await page.waitForTimeout(120);
  check('Làm lại (Ctrl+Y)', (await tables(page))[0].border && (await tables(page))[0].rows.length === before);
  // ===== bảng trong câu hỏi =====
  await page.click('.de-blk.de-p:last-child .de-f, .de-body > .de-p:last-of-type .de-f');
  await page.evaluate(() => { const ps = [...document.querySelectorAll('.de-p .de-f')]; const el = ps[ps.length - 1]; el.focus(); DE.editor.setCaret(el, Infinity); });
  await page.keyboard.type('Câu 1. Cho bảng giá trị'); await page.waitForTimeout(150);
  await page.click('#deTable'); await page.fill('#deTpR', '2'); await page.fill('#deTpC', '5'); await page.click('#deTpOk'); await page.waitForTimeout(150);
  const inQ = await page.evaluate(() => { const q = DE.doc().blocks.find(b => b.kind === 'question'); const el = document.querySelector('.de-q .de-tw'); return { n: (q.tables || []).length, c: q.tables[0] && q.tables[0].rows[0].length, dom: !!el && el.closest('.de-q').dataset.b === q.id, after: !!el && !!(el.previousElementSibling && el.previousElementSibling.closest('.de-qbar, .de-qs')) }; });
  check('F-T1 con trỏ ở câu hỏi: bảng vào câu (2 × 5), ngay dưới đề bài', inQ.n === 1 && inQ.c === 5 && inQ.dom && inQ.after, JSON.stringify(inQ));
  await page.keyboard.type('x'); await page.click('.de-q.act [data-qt-sel]').catch(() => {});
  await page.evaluate(() => { const q = DE.doc().blocks.find(b => b.kind === 'question'); DE.commit(x => { DE_LOGIC.setQtype(x.blocks.find(b => b.id === q.id), 'mc'); }, 'thử'); });
  await page.waitForTimeout(150);
  check('Bảng trong câu nằm trước phương án', await page.evaluate(() => { const q = document.querySelector('.de-q'); const tw = q.querySelector('.de-tw'), op = q.querySelector('.de-opts'); return !!tw && !!op && (tw.compareDocumentPosition(op) & Node.DOCUMENT_POSITION_FOLLOWING) > 0; }));
  // ===== F-T3: dán =====
  await page.evaluate(() => { const ps = [...document.querySelectorAll('.de-p .de-f')]; const el = ps[ps.length - 1]; DE.commit(x => { x.blocks.push(DE_LOGIC.para([])); }, 'thử'); });
  await page.waitForTimeout(120);
  await paste(page, '.de-body > .de-p:last-child .de-f', 'Năm\t2021\t2022\t2023\r\nSản lượng\t1,5\t$2^3$\t4\r\nGhi chú\t"a\tb"\r\n'); await page.waitForTimeout(200);
  t = await tables(page); const pt = t[t.length - 1];
  check('F-T3 dán vùng ô từ Excel thành bảng 3 × 4 (dòng thiếu ô bù ô trống, ô có ngoặc kép giữ Tab)', pt.rows.length === 3 && pt.rows[0].length === 4 && pt.rows[2].join('|') === 'Ghi chú|a b||', JSON.stringify(pt.rows));
  check('F-T3 ô có $…$ thành công thức', await page.evaluate(() => { const ts = DE_LOGIC.allTables(DE.doc()); return ts[ts.length - 1].rows[1][2].content.some(x => x.t === 'math' && x.tex === '2^3'); }));
  const lastTid = pt.id;
  await paste(page, '.de-tw[data-tbl="' + lastTid + '"] [data-f$=":2:2"]', 'p\tq\tr\ns\tt\tu'); await page.waitForTimeout(200);
  t = await tables(page); const pf = t.find(x => x.id === lastTid);
  check('F-T3 dán trong ô: điền từ ô đó, thiếu hàng / cột thì thêm', pf.rows.length === 4 && pf.rows[0].length === 5 && pf.rows[2].slice(2).join('') === 'pqr' && pf.rows[3].slice(2).join('') === 'stu', JSON.stringify(pf.rows));
  await paste(page, '.de-body > .de-p:last-child .de-f', 'Câu 9. Không phải bảng\nA. 1 B. 2 C. 3 D. 4'); await page.waitForTimeout(150);
  check('Dán chữ thường vẫn nhận dạng câu hỏi như cũ', await page.evaluate(() => DE.doc().blocks.filter(b => b.kind === 'question').length === 2));
  // Xóa bảng
  await page.click('.de-tw[data-tbl="' + lastTid + '"] [data-f$=":0:0"]');
  const nb = (await tables(page)).length;
  await bar(page, 'delTable'); await page.waitForTimeout(120);
  check('Xóa bảng này bỏ cả khối bảng, con trỏ sang khối kế tiếp', (await tables(page)).length === nb - 1 && !(await page.$('.de-tw[data-tbl="' + lastTid + '"]')) && /^(para|stem)$/.test(await active(page)), await active(page));
  await page.keyboard.press('Control+z'); await page.waitForTimeout(120);
  check('Hoàn tác lấy lại bảng vừa xóa', (await tables(page)).some(x => x.id === lastTid));
  check('Đề hợp lệ (validate), bản học sinh giữ bảng', await page.evaluate(() => DE.validate().length === 0 && DE_LOGIC.allTables(DE_LOGIC.studentCopy(DE.doc())).length === DE_LOGIC.allTables(DE.doc()).length));
  // ===== F-T4: PDF, Word =====
  const pdf = await page.evaluate(async () => { const r = await DE.pdf.exportPdf('gv', false, { noSave: true, mode: 'text' }); const u = new Uint8Array(await r.blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return { b64: btoa(s), mode: r.mode, fb: r.fallback }; });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bang-')), pf2 = path.join(tmp, 'de.pdf'); fs.writeFileSync(pf2, Buffer.from(pdf.b64, 'base64'));
  let txt = ''; try { txt = cp.execFileSync('pdftotext', ['-layout', pf2, '-'], { encoding: 'utf8' }); } catch (e) { txt = 'LỖI ' + e.message; }
  check('F-T4 PDF chữ thật có chữ trong ô bảng (không lùi về ảnh)', pdf.mode === 'text' && !pdf.fb && /Số HS/.test(txt) && /Sản lượng/.test(txt) && /2021/.test(txt), pdf.mode + ' ' + pdf.fb + ' ' + txt.slice(0, 1200));
  const img = await page.evaluate(async () => { const r = await DE.pdf.exportPdf('hs', false, { noSave: true, mode: 'image' }); return { pages: r.pages, tbl: /de-tbl/.test(r.html), bar: /de-tbar/.test(r.html) }; });
  check('F-T4 PDF ảnh có bảng, không có thanh của bảng', img.tbl && !img.bar, JSON.stringify(img));
  const dx = await page.evaluate(async () => { const r = await DE.docx.exportDocx('gv', false, { noSave: true }); const x = r.files.find(f => f.name === 'word/document.xml').data; return { tbl: (x.match(/<w:tbl>/g) || []).length, head: (x.match(/<w:tblHeader\/>/g) || []).length, cell: /Số HS/.test(x) && /Sản lượng/.test(x), right: /<w:jc w:val="right"\/>/.test(x), msg: r.message }; });
  check('F-T4 Word có bảng thật (w:tbl), hàng tiêu đề, chữ trong ô, căn phải', dx.tbl >= 5 && dx.head >= 3 && dx.cell && dx.right, JSON.stringify(dx));
  // trang không cắt bảng trong câu
  check('Bảng trong câu đi cùng câu trên một trang', await page.evaluate(() => { const q = document.querySelector('.de-q'); return q.querySelector('.de-tw').closest('.de-page') === q.closest('.de-page'); }));
  // ===== lưu, tải lại =====
  const snap = JSON.stringify(await tables(page));
  await page.evaluate(() => DE.saveNow()); await page.waitForTimeout(400);
  await page.reload(); await page.waitForSelector('#dePages .de-tw', { timeout: 8000 }); await page.waitForTimeout(300);
  check('Tải lại trang giữ nguyên các bảng', JSON.stringify(await tables(page)) === snap);
  check('Không có lỗi trang', !errs.length, errs.join(' | '));
  await ctx.close();
  // ===== đề cũ không có tables =====
  ({ ctx, page, errs } = await openPage(b));
  const old = await page.evaluate(() => { const d = DE_LOGIC.newDoc('Đề cũ'); const q = DE_LOGIC.question('mc', DE_LOGIC.txt('Câu cũ')); delete q.tables; d.blocks = [q]; DE.open(d); return { ok: Array.isArray(DE.doc().blocks[0].tables), v: DE.validate().length }; });
  check('Đề cũ không có trường tables vẫn mở, hợp lệ', old.ok && old.v === 0, JSON.stringify(old));
  await ctx.close();
  // ===== English, tối, 400 px =====
  ({ ctx, page, errs } = await openPage(b, { viewport: { width: 400, height: 860 }, dark: true, init: () => { localStorage.setItem('phs.lang', '"en"'); localStorage.setItem('phs.tour.seen', '{"soan-de":1,"notemath":1}'); } }));
  await page.waitForTimeout(300);
  check('English: nút Insert table', /Insert table/.test(await page.textContent('#deTable')));
  await page.click('.de-p .de-f'); await page.click('#deTable'); await page.waitForSelector('.de-tpick');
  check('400 px: khung chọn bảng nằm trong màn hình', await page.evaluate(() => { const r = document.querySelector('.de-tpick').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }));
  await page.click('#deTpOk'); await page.waitForTimeout(150);
  check('Giao diện tối: ô bảng chữ đen trên giấy trắng', await page.evaluate(() => { const c = document.querySelector('.de-tbl td'); return getComputedStyle(c).color === 'rgb(17, 17, 17)'; }));
  check('English: thanh bảng dịch (+ Row below, Delete table)', await page.evaluate(() => { const t = document.querySelector('.de-tbar').textContent; return /Row below/.test(t) && /Delete table/.test(t); }));
  check('400 px không cuộn ngang trang', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), String(await page.evaluate(() => document.documentElement.scrollWidth)));
  check('Không có lỗi trang (English, tối, 400 px)', !errs.length, errs.join(' | '));
  await ctx.close(); await b.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
