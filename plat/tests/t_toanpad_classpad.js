// Kiểm thử ToánPad theo tài liệu ClassPad: Trục số, Dãy số, Thống kê (một biến, hồi quy, phân phối, kiểm định, khoảng tin cậy),
// Toán tài chính (15 loại), tiếng Anh, bỏ tiêu đề con. Chạy trong plat sau python3 build.py:  node tests/t_toanpad_classpad.js
const { chromium } = require('playwright');
const path = require('path');
const D = path.resolve('dist');
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
    await page.addInitScript(() => { try { localStorage.setItem('toanpad.ui.expand', '1'); } catch (e) {} }); // bố cục cũ (kiểm thử bố cục mới: t_toanpad_ui.js)
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::') && !m.text().includes('JXG is not defined')) errors.push(m.text()); });
    await page.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
    await page.goto('file://' + D + '/toanpad.html');
    await page.evaluate(() => { localStorage.removeItem('toanpad.fin'); localStorage.setItem('phs.lang', '"vi"'); });
    await page.reload(); await page.waitForTimeout(500);
    const txt = (s) => page.textContent(s);
    check('Bỏ tiêu đề con (ToánPad, Bản thử nghiệm, mô tả)', (await page.locator('header.top, .brand, .tagline').count()) === 0);

    // ===== Trục số =====
    await page.click('.tab[data-tab=nl]'); await page.waitForTimeout(300);
    await page.selectOption('#nlScale', 'pi'); await page.waitForTimeout(80);
    check('Trục số: thang chia theo π', (await page.locator('#nlSvg text.tl').allTextContents()).some((t) => t === 'π' || t === '−π'));
    await page.selectOption('#nlScale', 'dec');
    await page.fill('#nlA', '-10'); await page.fill('#nlB', '10'); await page.click('#nlRange'); await page.waitForTimeout(60);
    check('Trục số: đặt khoảng hiển thị −10 … 10', (await page.locator('#nlSvg text.tl').allTextContents()).includes('10') || (await page.locator('#nlSvg text.tl').allTextContents()).includes('−10'));
    await page.check('#nlSnap');
    const hit = page.locator('#nlSvg circle.nhit[data-k="0"]'); const bb = await hit.boundingBox();
    await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await page.mouse.move(bb.x + bb.width / 2 + 80, bb.y + bb.height / 2, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(60);
    const lab0 = (await page.locator('#nlList .item .t').first().textContent());
    check('Trục số: kéo điểm, bắt vào vạch chia (giá trị nguyên)', /x = \d+$/.test(lab0) && !lab0.includes('1,414'), lab0);
    const n0 = await page.locator('#nlList .item').count();
    await page.locator('#nlList .item').nth(1).click(); await page.locator('#nlSvg').focus(); await page.keyboard.press('Delete'); await page.waitForTimeout(60);
    check('Trục số: chọn rồi bấm Delete để xóa', (await page.locator('#nlList .item').count()) === n0 - 1);
    await page.click('#nlFit'); await page.click('#nlDelAll');
    check('Trục số: Xóa hết', (await page.locator('#nlList .item').count()) === 0);

    // ===== Dãy số =====
    await page.click('.tab[data-tab=seq]'); await page.waitForTimeout(300);
    await page.click('#sqEx button:has-text("Truy hồi tuyến tính cấp một")'); await page.waitForTimeout(80);
    const col = async (c) => page.locator('#sqTbl tbody tr').evaluateAll((rows, c) => rows.map((r) => r.children[c]?.textContent), c);
    check('Dãy số: a(n+1) = 0,5a(n) + 1, a₀ = 1 → 1; 1,5; 1,75; 1,875; 1,9375 (như tài liệu)', (await col(1)).slice(0, 5).join('|') === '1|1,5|1,75|1,875|1,9375', (await col(1)).slice(0, 5).join('|'));
    check('Dãy số: nhận dạng dần tới 2', (await txt('#sqKind')).includes('dần tới') && (await txt('#sqKind')).includes('2'));
    await page.click('#sqEx button:has-text("Fibonacci")'); await page.waitForTimeout(80);
    check('Dãy số: truy hồi cấp hai (Fibonacci) 1, 1, 2, 3, 5, 8', (await col(1)).slice(0, 6).join(',') === '1,1,2,3,5,8' && (await txt('#sqKind')).includes('Fibonacci'), (await col(1)).join(','));
    await page.click('#sqEx button:has-text("So sánh hai dãy")'); await page.waitForTimeout(80);
    const heads = await page.locator('#sqTbl thead th').allTextContents();
    const bcol = heads.findIndex((h) => h.startsWith('b(n)'));
    check('Dãy số: hai dãy trong cùng bảng; b(n+1) = n + 3b(n), b₀ = 2 → 2, 6, 19, 59', bcol > 0 && (await col(bcol)).slice(0, 4).join(',') === '2,6,19,59', (await col(bcol)).slice(0, 4).join(','));
    check('Dãy số: hai dãy trên đồ thị, có chú thích', (await page.locator('#sqSvg text').allTextContents()).filter((t) => /^[ab]\(n\)$/.test(t)).length === 2);
    await page.uncheck('#sqDf'); await page.uncheck('#sqQt'); await page.waitForTimeout(40);
    check('Dãy số: ẩn cột hiệu, cột thương', (await page.locator('#sqTbl thead th').count()) === 5);
    await page.selectOption('#sqWhat', 's'); await page.waitForTimeout(40);
    check('Dãy số: vẽ tổng Σ', (await page.locator('#sqSvg text').allTextContents()).some((t) => t.startsWith('Σ')));
    await page.click('#sqAdd'); await page.waitForTimeout(40);
    check('Dãy số: tối đa 3 dãy', (await page.locator('.sqcard').count()) === 3 && (await page.isDisabled('#sqAdd')));

    // ===== Thống kê =====
    await page.click('.tab[data-tab=stat]'); await page.waitForTimeout(300);
    const st1 = await txt('#st1Out');
    check('Thống kê một biến: n = 30, x̄ = 7,283, Σx, Σx², σ, s, Q₁, Q₃, mốt, ngoại lai', st1.includes('30') && st1.includes('7,283') && st1.includes('218,5') && st1.includes('1649,75') && st1.includes('1,418') && st1.includes('Giá trị ngoại lai'), st1.slice(0, 200));
    for (const [k, t] of [['line', 'Biểu đồ đoạn thẳng'], ['hist', 'Biểu đồ tần suất ghép nhóm'], ['box', 'Biểu đồ hộp'], ['pie', 'Biểu đồ hình quạt tròn'], ['dot', 'Biểu đồ chấm']]) {
      await page.selectOption('#st1Chart', k); await page.waitForTimeout(40);
      check('Biểu đồ: ' + t, (await page.locator('#st1Svg text').allTextContents()).includes(t));
    }
    await page.selectOption('#st1Chart', 'box');
    check('Biểu đồ hộp: đánh dấu giá trị ngoại lai', (await page.locator('#st1Svg circle').count()) === 1);
    await page.click('#stTabs [data-sv=two]'); await page.waitForTimeout(80);
    for (const k of ['quad', 'exp', 'pow', 'sin', 'logi', 'med']) await page.check(`#st2Reg [data-rg=${k}]`);
    const st2 = await txt('#st2Out');
    check('Hồi quy: tuyến tính y = 0,4715x + 4,2921, r = 0,9944 và nhiều dạng khác vẽ chồng', st2.includes('y = 0,4715x + 4,2921') && st2.includes('r = 0,9944') && st2.includes('Hình sin') && st2.includes('Logistic') && (await page.locator('#st2Svg path').count()) >= 7, st2.slice(0, 120));
    const dot = page.locator('#st2Svg circle.dpt').first(); const db = await dot.boundingBox();
    await page.mouse.move(db.x + db.width / 2, db.y + db.height / 2); await page.mouse.down(); await page.mouse.move(db.x + db.width / 2, db.y + db.height / 2 - 60, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(80);
    check('Kéo điểm trên biểu đồ phân tán: bảng số liệu đổi theo', (await page.inputValue('#st2Tbl input[data-r="0"][data-c="1"]')) !== '5,1');
    const form = async (v, sel, id, fill) => { await page.click(`#stTabs [data-sv=${v}]`); await page.selectOption(sel + ' .stsel', id); for (const [k, x] of Object.entries(fill || {})) await page.fill(`${sel} [data-k=${k}]`, x); await page.click(sel + ' [data-go]'); await page.waitForTimeout(60); return txt(sel + ' .sto'); };
    check('Phân phối chuẩn: P(−1 ≤ X ≤ 1) = 0,682689', (await form('dist', '#stdForm', 'ncd')).includes('0,682689'));
    check('Student t ngược: df = 10, p = 0,95 → 1,812461', (await form('dist', '#stdForm', 'tinv')).includes('1,812461'));
    check('Nhị thức: n = 10, p = 0,5: P(X = 3) ≈ 0,11719', (await form('dist', '#stdForm', 'bpd')).includes('0,11718'));
    check('Nhị thức ngược: x nhỏ nhất để P(X ≤ x) ≥ 0,9 là 7', (await form('dist', '#stdForm', 'binv')).includes('x nhỏ nhất = 7'));
    check('Poisson λ = 3: P(X = 3) = 0,224042', (await form('dist', '#stdForm', 'ppd')).includes('0,224042'));
    const z = await form('test', '#sttForm', 'z1');
    check('Kiểm định Z một mẫu (n = 48, x̄ = 24,5, σ = 3): z = −1,154701, kết luận', z.includes('−1,154701') && z.includes('bác bỏ H₀'), z);
    check('χ² tính độc lập bảng 2 × 2: χ² = 4, p = 0,0455', (await form('test', '#sttForm', 'chi')).includes('0,0455'));
    check('ANOVA một yếu tố: F = 8,296296', (await form('test', '#sttForm', 'anova')).includes('8,296296'));
    { const r = await form('test', '#sttForm', 'anova2'); check('ANOVA hai yếu tố: F_A = 15,842105, F_B = 21,210526, F_AB = 0,526316, có kết luận', r.includes('15,842105') && r.includes('21,210526') && r.includes('0,526316') && r.includes('tương tác A × B chưa thấy ảnh hưởng'), r.slice(0, 160)); }
    await page.selectOption('#sttForm .stsel', 'z1');
    check('Đổi loại kiểm định: chưa tự tính, chờ bấm Tính', (await txt('#sttForm .sto')).includes('bấm Tính'));
    await page.fill('#sttForm [data-k=n]', '100'); await page.waitForTimeout(400);
    check('Nhập đủ tham số: không tự tính khi chưa bấm Tính', !(await txt('#sttForm .sto')).includes('z ='));
    await page.press('#sttForm [data-k=n]', 'Enter'); await page.waitForTimeout(60);
    check('Nhấn Enter (hoặc bấm Tính) thì tính: z = −1,666667', (await txt('#sttForm .sto')).includes('−1,666667'));
    await page.fill('#sttForm [data-k=n]', '48'); await page.waitForTimeout(60);
    check('Sửa tham số sau khi đã tính: báo cần bấm Tính lại, xóa kết quả cũ', (await txt('#sttForm .sto')).includes('bấm Tính để tính lại') && (await page.locator('#sttSvg *').count()) === 0);
    { const ci = await form('ci', '#stcForm', 'z1'); check('Khoảng tin cậy Z: cận dưới 23,651311, cận trên 25,348689', ci.includes('Cận dưới = 23,651311') && ci.includes('Cận trên = 25,348689'), ci); }
    await page.selectOption('#stcForm .stsel', 't1'); await page.click('#stcForm [data-fill]'); await page.waitForTimeout(60);
    check('Lấy n, x̄, sₓ từ số liệu một biến', (await page.inputValue('#stcForm [data-k=n]')) === '30');

    // ===== Toán tài chính =====
    await page.click('.tab[data-tab=fin]'); await page.waitForTimeout(300);
    check('Tài chính: đủ 15 loại tính toán', (await page.locator('#finList button').count()) === 15);
    const fin = async (id) => { await page.click(`#finList [data-fin=${id}]`); await page.waitForTimeout(60); await page.click('#finGo'); await page.waitForTimeout(60); return txt('#finOut'); };
    await page.click('#finList [data-fin=simple]'); await page.waitForTimeout(60);
    check('Tài chính: chọn loại tính toán thì chưa tự tính, chờ bấm Tính', (await txt('#finOut')).includes('bấm Tính') && (await page.isHidden('#finChartBox')));
    const si = await fin('simple');
    check('Lãi đơn 5% trên 3.000 trong 730 ngày: lãi 300, giá trị tương lai 3.300 (như tài liệu)', si.includes('300') && si.includes('3.300'), si);
    await page.fill('#ff_I', '3'); await page.waitForTimeout(60);
    check('Tài chính: sửa số sau khi đã tính thì xóa kết quả cũ, chờ bấm Tính', (await txt('#finOut')).includes('bấm Tính để tính lại') && (await page.isHidden('#finChartBox')));
    await page.click('#finGo'); await page.waitForTimeout(60);
    check('Đổi lãi suất sang 3%: lãi 180', (await txt('#finOut')).includes('Tiền lãi SI: 180'));
    const tv = await fin('tvm');
    check('Lãi kép: gửi 100 triệu, 6%/năm, ghép tháng, 60 kỳ → FV = 134.885.015,26', tv.includes('134.885.015,26'), tv);
    await page.fill('#ff_I', ''); await page.click('[data-solve=I]'); await page.waitForTimeout(80);
    check('Lãi kép: bấm Tính bên cạnh I% → 6', (await page.inputValue('#ff_I')).startsWith('6'), await page.inputValue('#ff_I'));
    await page.evaluate(() => { document.querySelector('#finSetBox').open = true; });
    for (const [o, want] of [['ci', '135.221.807,33'], ['si', '135.222.227,79']]) { await page.selectOption('#fs_odd', o); await page.waitForTimeout(60); await page.fill('#ff_N', '60,5'); await page.fill('#ff_FV', ''); await page.click('[data-solve=FV]'); await page.waitForTimeout(80);
      check('Lãi kép, kỳ lẻ ' + (o === 'ci' ? 'tính lãi kép' : 'tính lãi đơn') + ': N = 60,5 → FV ≈ ' + want, (await page.inputValue('#ff_FV')).startsWith(want.slice(0, -1)) && (await txt('#finOut')).includes('Kỳ lẻ'), await page.inputValue('#ff_FV')); }
    await page.fill('#ff_N', ''); await page.click('[data-solve=N]'); await page.waitForTimeout(80);
    check('Kỳ lẻ: tính ngược số kỳ N = 60,5', (await page.inputValue('#ff_N')).startsWith('60,5'), await page.inputValue('#ff_N'));
    await page.selectOption('#fs_odd', 'off'); await page.fill('#ff_N', '60'); await page.fill('#ff_FV', ''); await page.click('#finGo'); await page.waitForTimeout(60);
    const am = await fin('amort');
    check('Khấu trừ nợ: vay 500 triệu, 9%/năm, 60 tháng → PMT 10.379.177,61; có lịch trả nợ', am.includes('10.379.177,61') && (await page.locator('#finTbl tbody tr').count()) === 60, am.slice(0, 120));
    const cf = await fin('cash');
    check('Dòng tiền: NPV = 183,87; IRR ≈ 18,03 %', cf.includes('183,87') && cf.includes('18,028'), cf);
    check('Quy đổi lãi suất: APR 12%, ghép tháng → EFF 12,682503 %', (await fin('conv')).includes('12,682503'));
    check('Giá vốn 80, giá bán 100 → biên lợi nhuận 20 %', (await fin('csm')).includes('20 %'));
    check('Số ngày 15/01/2026 → 05/11/2026: 294 ngày', (await fin('days')).includes('294'));
    await page.evaluate(() => { document.querySelector('#finSetBox').open = true; }); await page.selectOption('#fs_days', '360'); await page.waitForTimeout(80); await page.click('#finGo'); await page.waitForTimeout(60);
    check('Cài đặt năm 360 ngày: số ngày tính 30/360 = 290', (await txt('#finOut')).includes('290'), await txt('#finOut'));
    await page.selectOption('#fs_days', '365');
    const dp = await fin('dep');
    check('Khấu hao: SL 18 triệu, FP 30 triệu, SYD 30 triệu, DB 40 triệu ở năm 1', dp.includes('18.000.000') && dp.includes('30.000.000') && dp.includes('40.000.000'));
    check('Trái phiếu: 10 kỳ nửa năm, coupon 5%, lợi suất 4% → giá 104,49', (await fin('bond')).includes('104,49'));
    check('Hòa vốn: QBE = 1.000, SBE = 50.000.000', (await fin('be')).includes('1.000') && (await txt('#finOut')).includes('50.000.000'));
    check('Biên an toàn 28,57 %; DOL 3,5; DFL 1,33; DCL 4,67', (await fin('mos')).includes('28,57') && (await fin('dol')).includes('3,5') && (await fin('dfl')).includes('1,333') && (await fin('dcl')).includes('4,666'));
    check('Quy đổi số lượng: doanh thu 70.000.000, tổng biến phí 42.000.000', (await fin('qty')).includes('70.000.000') && (await txt('#finOut')).includes('42.000.000'));
    await fin('be'); check('Tài chính: biểu đồ có nút tải hình', !(await page.isHidden('#finChartBox')) && (await page.locator('#pane-fin .dlrow [data-dlf=png]').count()) === 1);

    // ===== Tiếng Anh =====
    await page.click('#tpLang'); await page.waitForTimeout(200);
    check('Nút English: thẻ đổi sang tiếng Anh', (await txt('.tab[data-tab=fin]')).includes('Finance') && (await txt('.tab[data-tab=stat]')).includes('Statistics'));
    check('Tiếng Anh: biểu mẫu tài chính, kết quả', (await txt('#finTitle')).includes('Break-even point') && (await txt('#finOut')).includes('Break-even quantity QBE:'), await txt('#finTitle'));
    await page.click('#finList [data-fin=simple]'); await page.waitForTimeout(80); await page.click('#finGo'); await page.waitForTimeout(80);
    check('Tiếng Anh: nội dung vẽ lại cũng được dịch', (await txt('#finOut')).includes('Interest SI'));
    await page.click('#tpLang'); await page.waitForTimeout(150);
    check('Về tiếng Việt', (await txt('.tab[data-tab=fin]')).includes('Tài chính') && (await txt('#finOut')).includes('Tiền lãi SI'));

    // ===== trong BITEX EduHub: theo ngôn ngữ trang chính =====
    const p2 = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
    await p2.addInitScript(() => { try { localStorage.setItem('toanpad.ui.expand', '1'); } catch (e) {} }); // bố cục cũ (kiểm thử bố cục mới: t_toanpad_ui.js)
    p2.on('pageerror', (e) => errors.push('PHS: ' + e.message));
    await p2.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
    await p2.goto('file://' + D + '/index.html#toan');
    let fr = null; for (let i = 0; i < 40 && !fr; i++) { await p2.waitForTimeout(250); fr = p2.frame({ url: /toanpad\.html/ }); }
    await fr.waitForSelector('.tab[data-tab=fin]'); await p2.waitForTimeout(600);
    await p2.evaluate(() => window.I18N.set('en')); await p2.waitForTimeout(400);
    check('BITEX EduHub chọn English: ToánPad đổi theo', (await fr.textContent('.tab[data-tab=stat]')).includes('Statistics'));
    check('Trong BITEX EduHub: không có nút chọn ngôn ngữ riêng', (await fr.locator('#tpLang').count()) === 0);
    await p2.evaluate(() => window.I18N.set('vi')); await p2.waitForTimeout(300);
    check('BITEX EduHub về tiếng Việt: ToánPad về theo', (await fr.textContent('.tab[data-tab=stat]')).includes('Thống kê'));
    await p2.setViewportSize({ width: 400, height: 900 }); await p2.waitForTimeout(300);
    for (const t of ['stat', 'fin', 'seq', 'nl']) { await fr.click(`.tab[data-tab=${t}]`); await p2.waitForTimeout(250); const sw = await fr.evaluate(() => document.documentElement.scrollWidth); check(`Rộng 400 px: thẻ ${t} không cuộn ngang`, sw <= 400, String(sw)); }
    check('Không có lỗi JavaScript', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); }
  const bad = results.filter((x) => !x).length;
  console.log(`\n${results.length - bad}/${results.length} kiểm tra đạt`);
  process.exit(bad ? 1 : 0);
})();
