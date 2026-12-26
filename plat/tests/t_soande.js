// Soạn đề – kiểm thử trên trình duyệt (giai đoạn A: F-A1 … F-A8). Chạy trong thư mục plat, sau khi dựng: node tests/t_soande.js
// MathJax: trang tải từ cdnjs. Máy kiểm thử không có mạng thì đặt MATHJAX_FILE=<đường dẫn tex-svg-full.js> (gói npm mathjax@3.2.2);
// không có tệp thì phần công thức chỉ kiểm tra chế độ không mạng (hiện dạng chữ LaTeX).
// Kiểm tra tắt module de_pdf dùng dist/w_de_pdf.html (python3 build.py --iso); chưa có thì tự dựng.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), cp = require('child_process');
const DIST = path.resolve('dist'), FIX = path.resolve('tests/fixtures');
const MJ = process.env.MATHJAX_FILE && fs.existsSync(process.env.MATHJAX_FILE) ? process.env.MATHJAX_FILE : null;
const MJ_URL = 'cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/es5/tex-svg-full.js';
const results = [];
// Mỗi openPage là một ngữ cảnh trình duyệt mới nên kho lưu trữ vốn trống. (Trước đây có hàm xóa dữ liệu "một lần mỗi phiên" dựa vào
// sessionStorage, nhưng Chrome đôi khi làm mất sessionStorage khi tải lại trang file:// nên hàm đó xóa nhầm đề vừa lưu: lỗi chập chờn F-A6.)
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
async function openPage(b, file, opts = {}) {
  const ctx = await b.newContext({ viewport: opts.viewport || { width: 1440, height: 950 }, colorScheme: opts.dark ? 'dark' : 'light', acceptDownloads: true });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route('**/*', r => { const u = r.request().url();
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue();
    if (opts.mj && MJ && u.includes(MJ_URL)) return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(MJ) });
    return r.abort(); });
  if (opts.init) await page.addInitScript(opts.init);
  await page.goto('file://' + path.join(DIST, file) + '#soan-de'); await page.waitForSelector('#dePages .de-page', { timeout: 8000 }); await page.waitForTimeout(300);
  return { ctx, page, errs };
}
const state = page => page.evaluate(() => DE.doc().blocks.map(b => b.kind === 'question' ? { k: 'q', qt: b.qtype, stem: DE_LOGIC.plain(b.stem), o: b.options.map(o => DE_LOGIC.plain(o.content)), c: b.options.map(o => o.correct), a: b.answer, lay: b.optionLayout } : { k: b.kind, s: DE_LOGIC.plain(b.content) }));
const paste = (page, sel, text) => page.evaluate(([sel, text]) => { const el = document.querySelector(sel); el.focus(); const dt = new DataTransfer(); dt.setData('text/plain', text); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, [sel, text]);

(async () => {
  const b = await chromium.launch();
  // ===== 1. Gõ trực tiếp (F-A1, F-A2, F-A3) =====
  let { ctx, page, errs } = await openPage(b, 'index.html');
  check('Mở phân hệ Soạn đề, có trang A4', await page.evaluate(() => { const p = document.querySelector('#dePages .de-page'); return !!p && p.offsetWidth === DE.layout.PW && p.offsetHeight === DE.layout.PH; }));
  check('Thanh phân hệ có mục Soạn đề', await page.evaluate(() => !!document.querySelector('#side a[data-v="soan-de"]')));
  await page.click('.de-p .de-f'); await page.keyboard.type('Câu 1. Giá trị của $1+1$ bằng');
  let s = await state(page);
  check('F-A1.1 gõ “Câu 1. ” thành câu hỏi, nhãn tự đánh số', s[0] && s[0].k === 'q' && /^Giá trị/.test(s[0].stem) && (await page.textContent('.de-q .de-lbl')).trim() === 'Câu 1.', JSON.stringify(s[0]));
  check('F-A4 gõ $…$ đủ dấu đóng thành công thức', await page.evaluate(() => { const q = DE.doc().blocks[0]; return q.stem.some(x => x.t === 'math' && x.tex === '1+1'); }));
  await page.keyboard.press('Enter'); await page.keyboard.type('A. 1 B. 2 C. 3 D. 4'); await page.waitForTimeout(250);
  s = await state(page);
  check('F-A2.1 gõ “A. 1 B. 2 C. 3 D. 4” tách đủ 4 phương án', s[0].qt === 'mc' && s[0].o.join('|') === '1|2|3|4', JSON.stringify(s[0].o));
  check('F-A2.2 phương án ngắn tự xếp 1 dòng (4 cột)', await page.evaluate(() => document.querySelector('.de-opts').classList.contains('c4')));
  await page.click('.de-ol[data-ol="1"]'); s = await state(page);
  check('F-A3.1 bấm chữ B chọn đáp án B', s[0].c.join() === 'false,true,false,false', s[0].c.join());
  check('F-A3.1 chữ cái đáp án được khoanh', await page.evaluate(() => document.querySelectorAll('.de-ol.ok').length === 1 && document.querySelector('.de-ol.ok').dataset.ol === '1'));
  await page.click('.de-ol[data-ol="1"]'); s = await state(page);
  check('Bấm lại chữ B bỏ chọn', s[0].c.every(c => c === null));
  await page.click('.de-ol[data-ol="2"]');
  // xếp phương án bằng thanh của câu
  await page.click('.de-q.act [data-lay="1"]'); await page.waitForTimeout(100);
  check('F-A2 nút 4 dòng xếp mỗi phương án một dòng', await page.evaluate(() => document.querySelector('.de-opts').classList.contains('c1') && DE.doc().blocks[0].optionLayout === 1));
  await page.click('.de-q.act [data-lay="auto"]'); await page.waitForTimeout(100);
  check('Thanh của câu không che câu phía trên (đặt ở lề phải khi đủ chỗ)', await page.evaluate(() => { const bar = document.querySelector('.de-q.act .de-qbar'), pg = document.querySelector('.de-page'); return !!bar && bar.getBoundingClientRect().left >= pg.getBoundingClientRect().right; }));
  // Câu đúng – sai
  await page.click('.de-oc[data-f="opt:3"]'); await page.keyboard.press('End'); await page.keyboard.press('Enter');
  await page.keyboard.type('Câu 2. Xét tính đúng sai'); await page.keyboard.press('Enter'); await page.keyboard.type('a) Ý một'); await page.waitForTimeout(150);
  // Từ phiên bản 129 (lỗi L18): “a) ” đơn lẻ giữ là đoạn văn (câu tự luận cũng có ý a, b); gõ đủ bốn ý a) – d) thì cả bốn thành câu Đúng – Sai.
  check('L18 mới gõ “a) ” thì câu chưa đổi thành Đúng – Sai', (await state(page))[1].qt === 'essay');
  for (const x of ['b) Ý hai', 'c) Ý ba', 'd) Ý bốn']) { await page.keyboard.press('Enter'); await page.keyboard.type(x); } await page.waitForTimeout(150);
  s = await state(page);
  check('F-A1 câu thứ hai đánh số 2, đủ “a) – d) ” thành câu Đúng – Sai', s[1] && s[1].qt === 'tf' && s[1].o.join('|') === 'Ý một|Ý hai|Ý ba|Ý bốn' && (await page.$$eval('.de-q .de-lbl', x => x.map(e => e.textContent.trim()))).join() === 'Câu 1.,Câu 2.', JSON.stringify(s[1]));
  await page.click('.de-q[data-qt="tf"] [data-tf="0"]'); await page.click('.de-q[data-qt="tf"] [data-tf="1"]'); await page.click('.de-q[data-qt="tf"] [data-tf="1"]');
  s = await state(page);
  check('F-A3 nút Đ/S ba trạng thái (chưa chọn → Đúng → Sai)', s[1].c[0] === true && s[1].c[1] === false && s[1].c[2] === null, JSON.stringify(s[1].c));
  // Backspace đầu câu → đoạn văn; hoàn tác
  const nQ = s.filter(x => x.k === 'q').length;
  await page.click('.de-q[data-qt="tf"] .de-stem'); await page.keyboard.press('Home'); await page.keyboard.press('Backspace'); await page.waitForTimeout(100);
  s = await state(page);
  check('F-A1 Backspace ngay sau nhãn đổi câu về đoạn văn', s.filter(x => x.k === 'q').length === nQ - 1, JSON.stringify(s.map(x => x.k)));
  await page.keyboard.press('Control+z'); await page.waitForTimeout(100); s = await state(page);
  check('F-A6 Ctrl+Z khôi phục câu', s.filter(x => x.k === 'q').length === nQ && s[1].qt === 'tf');
  await page.keyboard.press('Control+y'); await page.keyboard.press('Control+z'); await page.waitForTimeout(100);
  check('F-A6 Ctrl+Y rồi Ctrl+Z vẫn đúng trạng thái', (await state(page)).filter(x => x.k === 'q').length === nQ);
  // Trả lời ngắn
  await page.evaluate(() => { const last = DE.doc().blocks[DE.doc().blocks.length - 1]; DE.editor.focusField(last.id, last.kind === 'question' ? 'opt:3' : 'para', Infinity); });
  await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
  await page.keyboard.type('Câu 3. Tính $2\\cdot 3$'); await page.keyboard.press('Enter'); await page.keyboard.type('Đáp án: 6'); await page.waitForTimeout(150);
  s = await state(page); const q3 = s.filter(x => x.k === 'q')[2];
  check('F-A1 “Đáp án: …” sau câu không phương án thành câu trả lời ngắn', q3 && q3.qt === 'sa' && q3.a === '6', JSON.stringify(q3));
  await page.fill('.de-q[data-qt="sa"] .de-ansin', '12,345'); await page.waitForTimeout(100);
  check('F-A3 đáp án ngắn quá 4 kí tự có cảnh báo', await page.evaluate(() => { const w = document.querySelector('.de-q[data-qt="sa"] .de-warn'); return !!w && w.textContent.trim().length > 0; }));
  await page.fill('.de-q[data-qt="sa"] .de-ansin', '6');
  // Kiểm tra đề
  await page.click('#deCheck'); await page.waitForTimeout(100);
  const issues = await page.$$eval('#deSide [data-go]', x => x.map(e => e.textContent));
  check('F-A3.2 Kiểm tra đề liệt kê câu thiếu đáp án (câu 2 Đ/S chưa đủ)', issues.length >= 1 && issues.some(t => /Câu 2/.test(t)), JSON.stringify(issues));
  await page.click('#deSide [data-go]'); await page.waitForTimeout(100);
  check('Bấm dòng trong Kiểm tra đề chuyển tới câu', await page.evaluate(() => { const a = document.activeElement; return !!a && a.closest('.de-q') && a.closest('.de-q').dataset.qt === 'tf'; }));
  await page.click('#deCheck');
  check('Không lỗi JS khi gõ', errs.length === 0, errs.join(' | '));
  // Lưu tự động + mở lại đúng chỗ
  await page.click('#deTitle'); await page.fill('#deTitle', 'Đề thử nghiệm gõ');
  await page.evaluate(() => DE.editor.focusField(DE.doc().blocks[0].id, 'stem', 3)); await page.waitForTimeout(1900);
  check('F-A6 tự lưu sau 1,5 giây', /Đã lưu/.test(await page.textContent('#deStatus')), await page.textContent('#deStatus'));
  const id1 = await page.evaluate(() => DE.doc().id);
  await page.reload(); await page.waitForSelector('#dePages .de-page'); await page.waitForTimeout(500);
  const re = await page.evaluate(async () => ({ ss: null, ls: Object.keys(localStorage).join(','), list: (await DE.list()).length, id: DE.doc().id, t: DE.doc().title, q: DE.doc().blocks.filter(b => b.kind === 'question').length }));
  check('F-A6 tải lại trang mở lại đề vừa sửa', re.id === id1 && re.t === 'Đề thử nghiệm gõ' && re.q === 3, JSON.stringify(re) + ' ' + id1);
  check('F-A6 con trỏ về đúng chỗ cũ', await page.evaluate(() => { const a = document.activeElement; return a && a.dataset && a.dataset.f === 'stem' && a.dataset.b === DE.doc().blocks[0].id && DE.editor.caret(a) === 3; }));
  // gõ rồi tải lại ngay (trước lúc tự lưu 1,5 giây): bản dự phòng ghi đồng bộ khi rời trang giữ lại chữ vừa gõ
  await page.evaluate(() => DE.editor.focusField(DE.doc().blocks[0].id, 'stem', 0)); await page.keyboard.type('Vừa gõ ');
  await page.reload(); await page.waitForSelector('#dePages .de-page'); await page.waitForTimeout(500);
  const fast = await page.evaluate(() => ({ s: DE_LOGIC.plain(DE.doc().blocks[0].stem || []), dirty: DE.isDirty() }));
  check('F-A6 gõ rồi tải lại trang ngay (chưa tới lúc tự lưu) vẫn giữ chữ vừa gõ', /^Vừa gõ /.test(fast.s), JSON.stringify(fast));
  await page.waitForTimeout(1800);
  // Đề của tôi
  // giao diện mới (MOI=1): bốn nút tệp nằm trong danh sách Tệp đề, ô chọn có nút kiểu mới thay ô gốc
  const tep = async (q) => { if (process.env.MOI) await page.click('.de-teb'); return page.click(q); };
  const chon = (q, v) => process.env.MOI ? page.$eval(q, (e, x) => { e.value = x; e.dispatchEvent(new Event('change', { bubbles: true })); }, v) : page.selectOption(q, v);
  await tep('#deNew'); await page.waitForTimeout(200); await page.evaluate(() => DE.saveNow()); await page.waitForTimeout(300);
  await tep('#deMine'); await page.waitForFunction(() => document.querySelectorAll('#deSide .de-mine li').length >= 2, null, { timeout: 5000 }).catch(() => {});
  check('F-A6 Đề của tôi có cả hai đề', (await page.$$('#deSide .de-mine li')).length >= 2);
  await page.click(`#deSide li[data-id="${id1}"] [data-m="dup"]`); await page.waitForTimeout(300);
  check('F-A6 Nhân bản đề', (await page.$$('#deSide .de-mine li')).length >= 3 && /bản sao/.test(await page.textContent('#deSide')));
  await page.click(`#deSide li[data-id="${id1}"] [data-m="open"]`); await page.waitForTimeout(400);
  check('F-A6 Mở đề từ danh sách', await page.evaluate(id => DE.doc().id === id, id1));
  const dupId = await page.$eval('#deSide .de-mine li:not(.cur)', x => [...document.querySelectorAll('#deSide .de-mine li')].find(l => /bản sao/.test(l.textContent)).dataset.id);
  await page.click(`#deSide li[data-id="${dupId}"] [data-m="del"]`); await page.click(`#deSide li[data-id="${dupId}"] [data-m="del"]`); await page.waitForTimeout(300);
  check('F-A6 Xóa đề (bấm hai lần)', !(await page.$(`#deSide li[data-id="${dupId}"]`)));
  await tep('#deMine');
  // Lưu tệp .phsde rồi mở lại
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }).catch(() => null), tep('#deSaveF')]);
  let phsde = null; if (dl) { const p = await dl.path(); phsde = JSON.parse(fs.readFileSync(p, 'utf8')); }
  check('F-A6 Lưu tệp .phsde', !!dl && /\.phsde$/.test(dl.suggestedFilename()) && phsde && phsde.blocks.length > 0, dl ? dl.suggestedFilename() : 'không tải');
  await tep('#deNew'); await page.waitForTimeout(100);
  if (dl) { await page.setInputFiles('#deFile', await dl.path()); await page.waitForTimeout(400); }
  check('F-A6 Mở tệp .phsde', await page.evaluate(() => DE.doc().title === 'Đề thử nghiệm gõ' && DE.doc().blocks.filter(b => b.kind === 'question').length === 3));
  // Hoàn tác 200 bước, gõ liền được gộp
  const und = await page.evaluate(() => { DE.newDoc(); const id = DE.doc().blocks[0].id; for (let i = 0; i < 230; i++) DE.commit(x => { x.title = 'T' + i; }, 'thử'); let n = 0; while (DE.canUndo()) { DE.undo(); n++; } return n; });
  check('F-A6 lịch sử hoàn tác giữ 200 bước', und === 200, String(und));
  await page.evaluate(() => DE.newDoc()); await page.click('.de-p .de-f'); await page.keyboard.type('xin chao cac em', { delay: 20 }); await page.waitForTimeout(100);
  const merged = await page.evaluate(() => { let n = 0; while (DE.canUndo()) { DE.undo(); n++; } return n; });
  check('F-A6 gõ liền trong 1 giây gộp thành một bước hoàn tác', merged === 1, String(merged));
  check('Không lỗi JS ở phần lưu, mở', errs.length === 0, errs.join(' | '));
  await ctx.close();

  // ===== 2. Dán đề mẫu (F-A1.4), trang, công thức, PDF =====
  ({ ctx, page, errs } = await openPage(b, 'index.html', { mj: true }));
  const sample = fs.readFileSync(path.join(FIX, 'de-mau-2025.txt'), 'utf8');
  await page.click('.de-p .de-f'); await paste(page, '.de-p .de-f', sample); await page.waitForTimeout(600);
  s = await state(page); const qs = s.filter(x => x.k === 'q');
  check('F-A1.4 dán đề mẫu: 22 câu (12 trắc nghiệm, 4 Đ/S, 6 trả lời ngắn)', qs.length === 22 && qs.filter(q => q.qt === 'mc').length === 12 && qs.filter(q => q.qt === 'tf').length === 4 && qs.filter(q => q.qt === 'sa').length === 6, `${qs.length}`);
  check('F-A1 dán: 3 phần, đánh số lại mỗi phần', s.filter(x => x.k === 'part').length === 3 && await page.evaluate(() => { const l = [...document.querySelectorAll('.de-q .de-lbl')].map(e => e.textContent.trim()); return l[0] === 'Câu 1.' && l[11] === 'Câu 12.' && l[12] === 'Câu 1.' && l[16] === 'Câu 1.'; }));
  check('F-A1 “như câu trên” giữa câu không tách câu mới', qs.some(q => /như câu trên/.test(q.stem)));
  check('F-A3 dán: đáp án trắc nghiệm, Đ/S, trả lời ngắn đã điền', qs.filter(q => q.qt === 'mc').every(q => q.c.filter(c => c === true).length === 1) && qs.filter(q => q.qt === 'tf').every(q => q.c.every(c => c !== null)) && qs.filter(q => q.qt === 'sa').every(q => q.a));
  check('Đề mẫu hợp lệ (bất biến)', await page.evaluate(() => DE.validate(DE.doc()).length === 0));
  await chon('#deNum', 'all'); await page.waitForTimeout(200);
  check('Đánh số liên tục: câu cuối là Câu 22.', await page.evaluate(() => { const l = [...document.querySelectorAll('.de-q .de-lbl')]; return l[l.length - 1].textContent.trim() === 'Câu 22.'; }));
  await chon('#deNum', 'part'); await page.waitForTimeout(200);
  // trang
  const pg = await page.evaluate(() => { const ps = [...document.querySelectorAll('#dePages .de-page')]; return { n: ps.length, num: ps.map(p => (p.querySelector('.de-foot') || {}).textContent || ''), split: ps.some(p => { const b = p.querySelector('.de-body'); return [...b.querySelectorAll(':scope > .de-q')].some(q => q.getBoundingClientRect().bottom > b.getBoundingClientRect().bottom + 1 && !q.classList.contains('tall')); }) }; });
  check('F-A5 đề dài chia nhiều trang A4, có số trang', pg.n >= 2 && pg.num.every((t, i) => t.includes(String(i + 1))), JSON.stringify(pg));
  check('F-A5 không câu nào tràn khỏi trang (câu, phương án đi cùng nhau)', !pg.split);
  await chon('#deFont', '13'); await page.waitForTimeout(300);
  const n13 = await page.$$eval('#dePages .de-page', x => x.length);
  await chon('#deFont', '11'); await page.waitForTimeout(300);
  const n11 = await page.$$eval('#dePages .de-page', x => x.length);
  check('F-A5 cỡ chữ 11/13 pt đổi số trang theo', n13 >= n11 && n13 > 0, `${n11} / ${n13}`);
  await chon('#deFont', '12'); await page.waitForTimeout(300);
  // tiêu đề trang sửa được
  await page.click('.de-f[data-f="h:left"]'); await page.keyboard.press('End'); await page.keyboard.type(' ABC'); await page.waitForTimeout(100);
  check('F-A5 phần đầu đề sửa được', await page.evaluate(() => DE.doc().header.left.join(' ').includes('ABC')));
  // đậm, căn lề
  await page.click('.de-p .de-f, .de-part .de-f'); await page.keyboard.press('Control+a').catch(() => {});
  // công thức
  if (MJ) {
    await page.evaluate(() => DE.math.load()); await page.waitForTimeout(800);
    const mt = await page.evaluate(() => ({ n: document.querySelectorAll('#dePages .m').length, svg: document.querySelectorAll('#dePages .m svg').length, err: document.querySelectorAll('#dePages .m.m-err').length }));
    check('F-A4 công thức hiển thị bằng MathJax (SVG)', mt.n > 0 && mt.svg >= mt.n - mt.err && mt.err === 0, JSON.stringify(mt));
    const lx = fs.readFileSync(path.join(FIX, 'latex-40.txt'), 'utf8').split('\n').map(x => x.trim()).filter(Boolean);
    const bad = await page.evaluate(async lx => { const out = []; for (const tex of lx) { const sp = document.createElement('span'); sp.className = 'm'; sp.dataset.tex = tex; document.body.appendChild(sp); await DE.math.render(sp); if (sp.classList.contains('m-err') || !sp.querySelector('svg')) out.push(tex); sp.remove(); } return out; }, lx);
    check(`F-A4 ${lx.length} công thức mẫu không lỗi`, lx.length >= 40 && bad.length === 0, bad.slice(0, 4).join(' ; '));
    // sửa công thức bằng ô bật lên
    const m0 = await page.$('#dePages .m'); await m0.click(); await page.waitForSelector('#deMathTa');
    await page.fill('#deMathTa', '\\frac{a}{b'); await page.waitForTimeout(250);
    check('F-A4 công thức sai báo lỗi trong ô xem trước', await page.evaluate(() => { const p = document.querySelector('.de-pop'); return !!p && !!p.querySelector('.de-merr'); }));
    await page.keyboard.press('Escape'); await page.waitForTimeout(100);
    check('F-A4 Esc hủy, công thức giữ nguyên', !(await page.$('#deMathTa')) && await page.evaluate(() => !JSON.stringify(DE.doc()).includes('\\\\frac{a}{b"')));
    const tex0 = await page.$eval('#dePages .m', e => e.dataset.tex);
    await (await page.$('#dePages .m')).click(); await page.waitForSelector('#deMathTa'); await page.fill('#deMathTa', 'x^{3}'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
    check('F-A4 Enter lưu công thức đã sửa', await page.evaluate(t0 => document.querySelector('#dePages .m').dataset.tex === 'x^{3}' && JSON.stringify(DE.doc()).includes('x^{3}'), tex0));
    // bảng ký hiệu
    await page.click('#deSigma'); await page.waitForTimeout(200);
    check('F-A4 bảng ký hiệu theo nhóm mở được', await page.evaluate(() => { const p = document.querySelector('.de-pop'); return !!p && p.querySelectorAll('button').length > 20; }));
    await page.keyboard.press('Escape');
  } else {
    console.log('  (bỏ qua phần MathJax: chưa đặt MATHJAX_FILE)');
  }
  // PDF
  await page.evaluate(() => { const q = DE.doc().blocks.find(b => b.kind === 'question'); DE.commit(x => { x.blocks.find(b => b.id === q.id).solution = [DE_LOGIC.para(DE_LOGIC.parseInline('Ta có lời giải mẫu.'))]; }, 'thử'); }); await page.waitForTimeout(200);
  const html = await page.evaluate(() => ({ n: document.querySelectorAll('#dePages .de-page').length }));
  const gv = await page.evaluate(async () => { const r = await DE.pdf.exportPdf('gv', true, { noSave: true, mode: 'image' }); const head = new TextDecoder().decode(new Uint8Array(await r.blob.slice(0, 8).arrayBuffer())); const all = new TextDecoder('latin1').decode(new Uint8Array(await r.blob.arrayBuffer())); const w = +(all.match(/\/Width (\d+)/) || [])[1]; return { name: r.name, pages: r.pages, head, size: r.blob.size, w, ok: /class="de-ol ok/.test(r.html), sol: /de-sol/.test(r.html), cnt: (all.match(/\/Type \/Page\b/g) || []).length }; });
  check('F-A7 PDF bản giáo viên: số trang bằng màn hình', gv.pages === html.n && gv.cnt === html.n && gv.head.startsWith('%PDF-'), JSON.stringify(gv));
  check('F-A7 PDF ≥ 200 dpi (ảnh rộng ≥ 1654 px cho 210 mm)', gv.w >= 1654, String(gv.w));
  check('F-A7 bản GV có khoanh đáp án', gv.ok);
  check('F-A7 bản GV kèm lời giải khi chọn', gv.sol);
  check('F-A7 tên tệp <tên>-GV.pdf', /-GV\.pdf$/.test(gv.name), gv.name);
  const hs = await page.evaluate(async () => { const r = await DE.pdf.exportPdf('hs', false, { noSave: true }); const d = DE_LOGIC.studentCopy(DE.doc()); return { name: r.name, pages: r.pages, ok: /de-ol ok/.test(r.html), sol: /de-sol|Lời giải/.test(r.html), ans: /de-ansin|value="/.test(r.html) && /12,5|0,25/.test(r.html), tfv: /data-v="(true|false)"/.test(r.html), clean: !JSON.stringify(d).match(/"correct":(true|false)/) && d.blocks.every(b => !b.solution || !b.solution.length) }; });
  check('F-A8 PDF bản học sinh không còn đáp án, lời giải', !hs.ok && !hs.sol && !hs.tfv && hs.clean, JSON.stringify(hs));
  check('F-A7 tên tệp <tên>-HS.pdf', /-HS\.pdf$/.test(hs.name), hs.name);
  await page.click('#deExp button'); await page.waitForSelector('.de-modal');
  await page.check('.de-modal input[value="hs"]');
  const [d2] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }).catch(() => null), page.click('.de-modal [data-a="go"]')]);
  check('F-A7 hộp Tải PDF tải được bản học sinh', !!d2 && /-HS\.pdf$/.test(d2.suggestedFilename()), d2 ? d2.suggestedFilename() : 'không tải');
  await page.waitForTimeout(300);
  check('Hộp Tải PDF tự đóng', !(await page.$('.de-modal')));
  await page.screenshot({ path: path.join(DIST, '_soande_1440.png') });
  check('Không lỗi JS khi dán, xuất PDF', errs.length === 0, errs.join(' | '));
  await ctx.close();

  // ===== 3. Không mạng: công thức hiện dạng chữ =====
  ({ ctx, page, errs } = await openPage(b, 'index.html', {}));
  // Từ phiên bản 129 bộ vẽ công thức nằm ngay trên máy chủ của trang (thư mục mathjax/) nên phải chặn cả bản này mới là “không tải được”.
  await page.route('**/mathjax/**', (r) => r.abort());
  await page.evaluate(() => { DE.newDoc(); DE.open(Object.assign(DE.doc(), { blocks: [DE_LOGIC.question('essay', DE_LOGIC.parseInline('Tính $\\sqrt{2}$'))] })); }); await page.waitForTimeout(1500);
  check('F-A4 không mạng: công thức hiện dạng LaTeX, không lỗi', await page.evaluate(() => { const m = document.querySelector('#dePages .m'); return !!m && /sqrt/.test(m.textContent) && !m.classList.contains('m-err'); }) && errs.length === 0, errs.join(' | '));
  await ctx.close();

  // ===== 4. Tối, English, 400 px =====
  ({ ctx, page, errs } = await openPage(b, 'index.html', { dark: true, init: () => { try { localStorage.setItem('phs.lang', '"en"'); } catch (e) {} } }));
  await page.waitForTimeout(300);
  const en = await page.evaluate(() => ({ h: document.querySelector('#v-soan-de .vhead h1').textContent, b: document.querySelector('#deCheck').textContent, pdf: (document.querySelector('#deExp button') || {}).textContent, bg: getComputedStyle(document.querySelector('#deScroll')).backgroundColor, page: getComputedStyle(document.querySelector('.de-page')).backgroundColor }));
  check('English: tiêu đề, nút đã dịch', en.h === 'Exam editor' && /Check/i.test(en.b) && /PDF/.test(en.pdf), JSON.stringify(en));
  check('Giao diện tối: khung tối, trang đề vẫn trắng', en.page === 'rgb(255, 255, 255)' && en.bg !== 'rgb(255, 255, 255)', JSON.stringify(en));
  await page.click('.de-p .de-f'); await page.keyboard.type('Câu 1. Test'); await page.waitForTimeout(100);
  check('English: nhãn câu trên trang đề giữ tiếng Việt', (await page.textContent('.de-q .de-lbl')).trim() === 'Câu 1.');
  await page.screenshot({ path: path.join(DIST, '_soande_dark_en.png') });
  await ctx.close();
  ({ ctx, page, errs } = await openPage(b, 'index.html', { viewport: { width: 400, height: 800 } }));
  // Từ phiên bản 129 (lỗi L23) màn hẹp mở ở chế độ Dòng chảy: chữ 16 px, không thu nhỏ; nút Xem trang A4 đưa về trang thu nhỏ như trước.
  const dc = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, z: +document.querySelector('#dePages').style.zoom || 1 }));
  check('400 px: mở ở chế độ Dòng chảy, không cuộn ngang, không thu nhỏ chữ', dc.sw <= dc.cw + 1 && dc.z === 1, JSON.stringify(dc));
  await page.evaluate(() => document.querySelector('#deFlow').click()); await page.waitForTimeout(200);
  const mob = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, z: +document.querySelector('#dePages').style.zoom || 1 }));
  check('400 px, xem trang A4: không cuộn ngang, trang thu nhỏ vừa khung', mob.sw <= mob.cw + 1 && mob.z < 1, JSON.stringify(mob));
  await page.screenshot({ path: path.join(DIST, '_soande_400.png') });
  check('Không lỗi JS (tối, English, 400 px)', errs.length === 0, errs.join(' | '));
  await ctx.close();

  // ===== 5. Tắt module de_pdf chỉ mất nút Tải PDF =====
  if (!fs.existsSync(path.join(DIST, 'w_de_pdf.html'))) cp.execSync('python3 build.py --iso', { stdio: 'ignore' });
  ({ ctx, page, errs } = await openPage(b, 'w_de_pdf.html', {}));
  await page.click('.de-p .de-f'); await page.keyboard.type('Câu 1. Vẫn gõ được');
  const iso = await page.evaluate(() => ({ btn: [...document.querySelectorAll('#deExp button')].some((x) => x.textContent === 'Tải PDF'), mod: !!window.__MOD.de_pdf, q: DE.doc().blocks[0].kind, note: (document.querySelector('#v-soan-de .msg.bad') || {}).textContent || '' }));
  check('Tắt de_pdf: không có nút Tải PDF, trình soạn vẫn chạy, có thông báo riêng phần PDF', !iso.btn && !iso.mod && iso.q === 'question' && /xuất PDF/.test(iso.note), JSON.stringify(iso));
  await ctx.close();

  await b.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
