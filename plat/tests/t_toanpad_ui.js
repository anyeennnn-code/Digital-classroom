// Kiểm thử bố cục gọn của ToánPad (phiên bản 74, 14_bo_cuc.js – TPUI): thanh công cụ trên hình, khung xổ xuống, hộp thoại, trang thay cột trái,
// dải hướng dẫn công cụ, sổ dựng hình Giả thiết / Dựng thêm / Số đo với đối tượng đang chọn mở rộng tại chỗ; 8 thẻ, English, tối, 400 px;
// cờ localStorage 'toanpad.ui.expand' = '1' giữ bố cục cũ. Chạy trong plat sau python3 build.py:  node tests/t_toanpad_ui.js
const { chromium } = require('playwright');
const path = require('path');
const D = path.resolve('dist');
const TABS = ['tinh-toan', 'do-thi', 'hinh-hoc', 'hinh-khong-gian', 'truc-so', 'day-so', 'thong-ke', 'tai-chinh'];
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  const errors = [];
  const open = async (w, hash, init) => {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (/TPUI/.test(m.text())) errors.push(m.text()); });
    await page.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
    if (init) await page.addInitScript(init);
    await page.goto('file://' + D + '/toanpad.html#' + hash);
    await page.evaluate(() => { localStorage.removeItem('toanpad.solid'); localStorage.removeItem('toanpad.geo'); localStorage.setItem('phs.lang', '"vi"'); });
    await page.reload(); await page.waitForTimeout(500);
    return page;
  };
  const vis = (p, sel) => p.locator(sel).first().isVisible();
  try {
    let p = await open(1300, 'hinh-khong-gian');
    check('Trang có lớp tpui (bố cục gọn)', await p.evaluate(() => document.documentElement.classList.contains('tpui') && !!window.TPUI));
    // ===== Hình không gian =====
    const grpBtns = await p.$$eval('#solidBar .tpb[data-tpg]', (b) => b.map((x) => x.dataset.tpg));
    check('Nhóm công cụ thành nút trên thanh của hình (Điểm, Đường, Mặt khối, …)', grpBtns.length >= 4 && grpBtns.includes('pt') && grpBtns.includes('ms'), grpBtns.join(','));
    check('Hàng nhóm cũ và khối Công cụ ở cột trái đã ẩn', !(await vis(p, '#solidGroups')) && !(await vis(p, '#solidTools')));
    const firstH = await p.evaluate(() => { const L = document.querySelector('#pane-solid').children[0]; const g = [...L.children].find((c) => c.offsetHeight > 0); return g.querySelector('h2').textContent.trim(); });
    check('Cột trái bắt đầu bằng ô Nhập bằng lệnh', firstH === 'Nhập bằng lệnh', firstH);
    check('Hình ban đầu đổi tên Giả thiết', await p.evaluate(() => [...document.querySelectorAll('#pane-solid h2')].some((h) => h.textContent.trim() === 'Giả thiết' && h.offsetHeight > 0)));
    check('Hiển thị ẩn (nằm trong bánh răng)', !(await vis(p, '#solidAxes')));
    await p.click('#solidBar .tpb[data-tpg=pt]'); await p.waitForTimeout(120);
    check('Bấm nhóm Điểm: khung xổ xuống có các công cụ của nhóm', (await vis(p, '.tptools:not([hidden])')) && (await p.locator('.tptools [data-st=mid]').isVisible()));
    const pos = await p.evaluate(() => { const b = document.querySelector('#solidBar .tpb[data-tpg=pt]').getBoundingClientRect(), d = document.querySelector('.tptools:not([hidden])').getBoundingClientRect(); return d.top - b.bottom; });
    check('Khung đặt ngay dưới nút', pos >= 0 && pos < 20, String(pos));
    check('Hướng dẫn công cụ chưa hiện khi đang Chọn', !(await vis(p, '#pane-solid .tphint')));
    await p.click('.tptools [data-st=mid]'); await p.waitForTimeout(150);
    check('Chọn công cụ Trung điểm: khung đóng, nút nhóm tô đặc', !(await vis(p, '.tptools:not([hidden])')) && (await p.locator('#solidBar .tpb[data-tpg=pt].on').count()) === 1);
    check('Dải hướng dẫn hiện trên hình', (await vis(p, '#pane-solid .tphint')) && /trung điểm/i.test(await p.textContent('#pane-solid .tphint')));
    await p.click('#solidBar [data-st=sel]'); await p.waitForTimeout(120);
    check('Trở về Chọn: dải hướng dẫn ẩn, nút nhóm thôi tô', !(await vis(p, '#pane-solid .tphint')) && (await p.locator('#solidBar .tpb.on').count()) === 0);
    // Esc, bấm ra ngoài
    await p.click('#solidBar .tpb[data-tpg=ln]'); await p.waitForTimeout(80); await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    const esc1 = !(await vis(p, '.tptools:not([hidden])'));
    await p.click('#solidBar .tpb[data-tpg=ln]'); await p.waitForTimeout(80); await p.mouse.click(200, 860); await p.waitForTimeout(80);
    check('Esc và bấm ra ngoài đều đóng khung xổ xuống', esc1 && !(await vis(p, '.tptools:not([hidden])')));
    // tô mặt: khung màu nằm trên dải hướng dẫn, đổi được màu
    await p.click('#solidBar .tpb[data-tpg=fc]'); await p.waitForTimeout(80); await p.click('.tptools [data-st=paint]'); await p.waitForTimeout(120);
    check('Tô mặt: bảng màu hiện trong dải hướng dẫn trên hình', (await vis(p, '.tphint #solidPaint [data-pc]')));
    await p.click('#solidPaint [data-pc="2"]'); await p.click('#solidPaint [data-pfl]'); await p.waitForTimeout(100);
    const f1 = await p.$$eval('#solidSvg .paintf', (a) => a.map((x) => x.style.fill).join());
    await p.click('#solidPaint [data-pc="3"]'); await p.click('#solidPaint [data-pfl]'); await p.waitForTimeout(100);
    const f2 = await p.$$eval('#solidSvg .paintf', (a) => a.map((x) => x.style.fill).join());
    check('Tô mặt: đổi màu được', f1 && f2 && f1 !== f2 && (await p.getAttribute('#solidPaint [data-pc="3"]', 'aria-pressed')) === 'true', f1 + ' → ' + f2);
    check('Dải hướng dẫn nằm giữa thanh công cụ và hình, không che hình', await p.evaluate(() => { const h = document.querySelector('#pane-solid .tphint').getBoundingClientRect(), s = document.querySelector('#solidSvg').getBoundingClientRect(); return h.bottom <= s.top + 1; }));
    await p.click('#solidUndo'); await p.click('#solidUndo'); await p.click('#solidBar [data-st=sel]'); await p.waitForTimeout(80);
    // sổ dựng hình
    await p.fill('#solidCmd', 'M = TrungDiem(A, B)'); await p.press('#solidCmd', 'Enter'); await p.waitForTimeout(120);
    const ttl = await p.$$eval('#solidList .ttl', (t) => t.map((x) => x.textContent));
    check('Sổ dựng hình chia Giả thiết / Dựng thêm', ttl[0] === 'Giả thiết' && ttl.includes('Dựng thêm'), ttl.join(' | '));
    await p.click('#solidList .gobj[data-o]'); await p.waitForTimeout(120);
    check('Bấm một dòng: chi tiết mở ngay dưới dòng đó', await p.evaluate(() => { const r = document.querySelector('#solidList .gobj.on'), b = document.getElementById('solidPropBox'); return !!r && r.nextElementSibling === b && !b.hidden; }));
    // kết quả nổi trên hình
    check('Kết quả công cụ / số đo nổi ở góc hình', await p.evaluate(() => !!document.querySelector('#pane-solid .tpres #solidDist')));
    // gear
    await p.click('#solidBar .tpgear'); await p.waitForTimeout(100);
    check('Bánh răng mở Hiển thị (trục, lưới, nét đứt…)', await vis(p, '#solidAxes'));
    await p.keyboard.press('Escape');
    // khối, mặt cong
    await p.click('#solidBar .tpb:has-text("Khối, mặt cong")'); await p.waitForTimeout(100);
    check('Menu Khối, mặt cong có 8 mục (Hình mẫu là nút riêng)', (await p.locator('.tpit:visible').count()) === 8);
    await p.click('.tpit[data-tpi="0"]'); await p.waitForTimeout(150);
    check('Khối tròn xoay mở thành trang thay cột trái (có Quay lại)', (await vis(p, '#rvGo')) && (await vis(p, '#pane-solid .tpsheet .tpback')) && !(await vis(p, '#solidCmd')));
    await p.fill('#rvF', 'sqrt(x)'); await p.fill('#rvA', '0'); await p.fill('#rvB', '4'); await p.click('#rvGo'); await p.waitForTimeout(200);
    check('Dựng khối từ trang: hình có lưới mặt cong', (await p.locator('#solidSvg polygon.umesh').count()) > 20);
    await p.click('.tpsheet:not([hidden]) .tpback'); await p.waitForTimeout(100);
    check('Quay lại: cột trái trở về sổ dựng hình', (await vis(p, '#solidCmd')) && !(await vis(p, '#rvGo')));
    await p.click('#solidBar .tpb:has-text("Khối, mặt cong")'); await p.waitForTimeout(80); await p.click('.tpit[data-tpi="2"]'); await p.waitForTimeout(80);
    check('Cắt khối: điền sẵn lệnh mẫu vào ô lệnh', /^CatKhoi\(/.test(await p.inputValue('#solidCmd')));
    // hình mẫu
    await p.click('#solidBar .tplib'); await p.waitForTimeout(100);
    check('Hình mẫu mở hộp thoại 7 hình', (await vis(p, '.tpdlg [data-tpl3]')) && (await p.locator('.tpdlg [data-tpl3]').count()) === 7);
    await p.click('.tpdlg [data-tpl3]'); await p.waitForTimeout(300);
    check('Chọn một hình mẫu: hộp thoại đóng, hình được dựng', !(await vis(p, '.tpscrim')) && (await p.locator('#solidSvg polygon.umesh').count()) > 20);
    await p.close();

    // ===== Hình học =====
    p = await open(1300, 'hinh-hoc');
    check('Hình học: nút Công cụ, Các bước dựng trên thanh của hình', (await vis(p, '#geoBar .tpb:has-text("Công cụ")')) && (await vis(p, '#geoBar .tpb:has-text("Các bước dựng")')));
    await p.click('#geoBar .tpb:has-text("Công cụ")'); await p.waitForTimeout(100);
    check('Khung Công cụ có hàng nhóm và công cụ', (await vis(p, '.tptools #geoGroups')) && (await p.locator('.tptools #geoTools button:visible').count()) > 0);
    await p.click('.tptools #geoTools button'); await p.waitForTimeout(120);
    check('Chọn công cụ: dải hướng dẫn hiện trên hình', await vis(p, '#pane-geo .tphint'));
    await p.close();

    // ===== các thẻ khác =====
    p = await open(1300, 'tinh-toan');
    await p.click('#pane-cas .tpb:has-text("Danh mục lệnh")'); await p.waitForTimeout(100);
    check('Tính toán: Danh mục lệnh là hộp thoại', (await vis(p, '.tpdlg #catalog')));
    await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    check('Esc đóng hộp thoại', !(await vis(p, '.tpscrim')));
    check('Bàn phím mở sẵn ngay dưới dòng lệnh', (await vis(p, '#keys')) && await p.evaluate(() => document.getElementById('casIn').closest('.row').nextElementSibling === document.getElementById('keys')));
    check('Nút bánh răng có chữ và viền màu nhấn', /Cài đặt/.test(await p.textContent('#pane-cas .tpgear')) && await p.$eval('#pane-cas .tpgear', (b) => getComputedStyle(b).borderTopWidth !== '0px'));
    await p.goto('file://' + D + '/toanpad.html#do-thi'); await p.reload(); await p.waitForTimeout(400);
    await p.click('#pane-graph .tpb:has-text("Phân tích đồ thị")'); await p.waitForTimeout(100);
    // giao diện mới (từ phiên bản 132): trang thay cột trái để không che đồ thị; giao diện cũ: khung xổ xuống như trước
    if (process.env.MOI) check('Đồ thị: Phân tích đồ thị là trang thay cột trái, có Quay lại', (await vis(p, '#pane-graph .tpsheet #anCtl')) && (await vis(p, '#pane-graph .tpsheet .tpback')) && !(await vis(p, '#fAdd')));
    else check('Đồ thị: Phân tích đồ thị trong khung xổ xuống', await vis(p, '.tpdd #anCtl'));
    await p.goto('file://' + D + '/toanpad.html#day-so'); await p.reload(); await p.waitForTimeout(400);
    check('Dãy số: Bảng số hạng nằm dưới đồ thị', await p.evaluate(() => document.getElementById('sqTbl').closest('#pane-seq > *') === document.querySelector('#pane-seq').children[1]));
    await p.click('#pane-seq .tpb:has-text("Ví dụ")'); await p.waitForTimeout(100);
    check('Dãy số: Ví dụ trong khung xổ xuống', await vis(p, '.tpdd #sqEx'));
    await p.goto('file://' + D + '/toanpad.html#thong-ke'); await p.reload(); await p.waitForTimeout(400);
    const lab1 = await p.textContent('#pane-stat .tpb .tpl');
    await p.click('#pane-stat .tpb'); await p.waitForTimeout(100); await p.selectOption('#st1Chart', { index: 1 }); await p.waitForTimeout(100);
    const lab2 = await p.textContent('#pane-stat .tpb .tpl');
    check('Thống kê: nút Loại biểu đồ ghi loại đang chọn và đổi theo', lab1 !== lab2 && lab2 === (await p.$eval('#st1Chart', (s) => s.options[s.selectedIndex].text)), lab1 + ' → ' + lab2);
    await p.keyboard.press('Escape');
    await p.goto('file://' + D + '/toanpad.html#tai-chinh'); await p.reload(); await p.waitForTimeout(400);
    await p.click('#pane-fin .tpwide'); await p.waitForTimeout(100);
    const fins = await p.locator('.tpdd [data-fin]:visible').count();
    await p.click('.tpdd [data-fin]:nth-child(3)'); await p.waitForTimeout(150);
    check('Tài chính: chọn loại tính toán từ khung, khung đóng, nút ghi tên loại', fins >= 10 && !(await vis(p, '.tpdd #finList')) && (await p.textContent('#pane-fin .tpwide .tpl')) === (await p.textContent('#finTitle')));
    await p.click('#pane-fin .tpgear'); await p.waitForTimeout(100);
    check('Tài chính: bánh răng mở Cài đặt', await vis(p, '#finSet'));
    await p.close();

    // ===== không cuộn ngang, 400 px =====
    for (const w of [1300, 400]) {
      p = await open(w, 'tinh-toan'); const bad = [];
      for (const t of TABS) { await p.goto('file://' + D + '/toanpad.html#' + t); await p.reload(); await p.waitForTimeout(250); const sw = await p.evaluate(() => document.documentElement.scrollWidth); if (sw > w) bad.push(t + ':' + sw); }
      check(`Rộng ${w} px: 8 thẻ không cuộn ngang`, !bad.length, bad.join(', '));
      await p.close();
    }
    p = await open(400, 'hinh-khong-gian');
    await p.click('#solidBar .tpb[data-tpg=fc]'); await p.waitForTimeout(120);
    const box = await p.evaluate(() => { const d = document.querySelector('.tptools:not([hidden])').getBoundingClientRect(); return [d.left, d.right]; });
    check('400 px: khung công cụ nằm trong màn hình', box[0] >= 0 && box[1] <= 400, box.join(','));
    await p.close();

    // ===== English, tối =====
    p = await open(1300, 'hinh-khong-gian', () => { localStorage.setItem('phs.lang', '"en"'); });
    await p.evaluate(() => localStorage.setItem('phs.lang', '"en"')); await p.reload(); await p.waitForTimeout(600);
    const en = await p.textContent('#solidBar');
    check('English: thanh công cụ dịch (Templates, Solids, surfaces)', /Templates/.test(en) && /Solids, surfaces/.test(en), en.slice(0, 120));
    await p.close();
    p = await open(1300, 'hinh-khong-gian', () => { localStorage.setItem('phs.theme', '"dark"'); });
    await p.evaluate(() => localStorage.setItem('phs.theme', '"dark"')); await p.reload(); await p.waitForTimeout(500);
    await p.click('#solidBar .tpb[data-tpg=pt]'); await p.waitForTimeout(80); await p.click('.tptools [data-st=mid]'); await p.waitForTimeout(120);
    const dark = await p.evaluate(() => [getComputedStyle(document.querySelector('#solidBar')).backgroundColor, getComputedStyle(document.querySelector('#pane-solid .tphint')).backgroundColor]);
    check('Giao diện tối: thanh nền tối, dải hướng dẫn màu ToánPad', !/255, 255, 255/.test(dark[0]) && (process.env.MOI ? /11, 74, 133/ : /47, 74, 184/).test(dark[1]), dark.join(' / '));
    await p.close();

    // ===== cờ giữ bố cục cũ =====
    p = await open(1300, 'hinh-khong-gian', () => { localStorage.setItem('toanpad.ui.expand', '1'); });
    check('Cờ toanpad.ui.expand = 1: giữ bố cục cũ', await p.evaluate(() => !document.documentElement.classList.contains('tpui') && document.getElementById('solidGroups').offsetHeight > 0));
    await p.close();
    check('Không có lỗi JavaScript', !errors.length, errors.slice(0, 3).join(' | '));
  } catch (e) { console.error(e); results.push(false); }
  await browser.close();
  const ok = results.filter(Boolean).length;
  console.log(`\n${ok}/${results.length} đạt`);
  process.exit(ok === results.length ? 0 : 1);
})();
