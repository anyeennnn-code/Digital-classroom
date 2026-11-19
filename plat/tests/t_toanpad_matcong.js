// Kiểm thử ToánPad – Hình không gian, mặt cong (kế hoạch 4 bước từ 18/11/2026).
// Bước 4: CatKhoi (trụ, nón, cầu cắt bởi mặt phẳng: khối nêm, thiết diện elip, chỏm cầu, phần lớn / cả hai, khối đã dựng), GiaoHaiTru, BeMat như GeoGebra
// (hàm tự đặt f(x), thanh trượt), DuongCong, nhóm Hình mẫu mặt cong.
// Bước 3: khối theo thiết diện (KhoiThietDien / ô nhập nhanh): thể tích các dạng thiết diện, đáy miền / tròn / elip, thanh kéo thiết diện, V = ?, chú thích,
// nhãn chữ NhanChu, thanh trượt số dùng trong lệnh khối (kéo đổi hình, chạy tự động), lưu khi tải lại.
// Bước 2: khối tròn xoay (TronXoay / ô nhập nhanh): thể tích quanh Ox, Oy, y = k, miền giữa hai đồ thị, góc quay < 360° có mặt cắt, lỗi, tải lại trang, tiếng Anh.
// Bước 1: lưới tô bóng (sắp xa trước gần sau), nét khuất bằng bộ đệm độ sâu: đoạn, trục đi sau mặt cong thành nét đứt,
// tắt Nét đứt / Tô mặt, giao diện tối, tốc độ vẽ. Chạy trong plat sau python3 build.py:  node tests/t_toanpad_matcong.js
const { chromium } = require('playwright');
const path = require('path');
const D = path.resolve('dist');
(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
    await page.addInitScript(() => { try { localStorage.setItem('toanpad.ui.expand', '1'); } catch (e) {} }); // bố cục cũ (kiểm thử bố cục mới: t_toanpad_ui.js)
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::') && !m.text().includes('JXG is not defined')) errors.push(m.text()); });
    // máy chủ http cục bộ: Chrome đôi khi làm trống localStorage khi tải lại trang file:// (xem phiên bản 48), làm hỏng các mục “tải lại trang”
    const http = require('http'), fs = require('fs');
    const srv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(D) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const BASE = 'http://127.0.0.1:' + srv.address().port;
    process.on('exit', () => srv.close());
    await page.route('**/*', (r) => (r.request().url().startsWith(BASE) ? r.continue() : r.abort()));
    await page.goto(BASE + '/toanpad.html#hinh-khong-gian');
    await page.evaluate(() => { localStorage.removeItem('toanpad.solid'); localStorage.setItem('phs.lang', '"vi"'); });
    await page.reload(); await page.waitForTimeout(500);
    const run = async (c) => { await page.fill('#solidCmd', c); await page.press('#solidCmd', 'Enter'); await page.waitForTimeout(60); return page.textContent('#solidMsg'); };
    const cnt = (sel) => page.locator('#solidSvg ' + sel).count();
    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(80);
    // ===== bước 1: tô bóng, nét khuất =====
    await run('z = 0.25(x^2 + y^2)');
    const polys = await cnt('polygon.umesh');
    check('Mặt cong z = f(x, y) vẽ thành lưới ô tô màu (≥ 600 ô)', polys >= 600, String(polys));
    const shade = await page.evaluate(() => { const L = [...document.querySelectorAll('#solidSvg polygon.umesh')]; return { fills: new Set(L.map((p) => p.style.fill)).size, ops: new Set(L.map((p) => p.style.fillOpacity)).size }; });
    check('Đổ bóng: ô có nhiều sắc độ, phần bị che nhạt hơn', shade.fills > 20 && shade.ops > 1, JSON.stringify(shade));
    check('Biên, đường viền ngoài của mặt vẽ nét đậm', (await cnt('.umsh')) > 5);
    for (const c of ['A = (1; 1; 5)', 'B = (1; 1; -1)', 'DoanThang(A, B)']) await run(c);
    check('Đoạn AB xuyên qua mặt: phần bị mặt che vẽ nét đứt', (await cnt('line.us.h')) >= 1 && (await cnt('line.us:not(.h)')) >= 1);
    check('Trục Oz đi sau mặt cong: có phần nét đứt', (await cnt('polyline.axl.h')) >= 1);
    await page.uncheck('#solidHidden'); await page.waitForTimeout(80);
    check('Tắt “Nét đứt cho phần khuất”: không còn nét đứt', (await cnt('.h')) === 0, String(await cnt('.h')));
    await page.check('#solidHidden'); await page.uncheck('#solidFill'); await page.waitForTimeout(80);
    const op0 = await page.evaluate(() => [...document.querySelectorAll('#solidSvg polygon.umesh')].every((p) => +p.style.fillOpacity === 0));
    check('Tắt “Tô mặt”: lưới không tô màu', op0);
    await page.check('#solidFill'); await page.waitForTimeout(60);
    const ms = await page.evaluate(() => { const s = document.querySelector('#solidSvg'), t = performance.now(); for (let i = 0; i < 20; i++) s.dispatchEvent(new WheelEvent('wheel', { deltaY: i % 2 ? 1 : -1, bubbles: true, cancelable: true })); return (performance.now() - t) / 20; });
    check('Vẽ lại nhanh (dưới 40 ms một lần)', ms < 40, ms.toFixed(1) + ' ms');
    await run('z = sin(x) + cos(y)');
    check('Hai mặt cong cùng lúc: mỗi mặt một màu', await page.evaluate(() => new Set([...document.querySelectorAll('#solidSvg polygon.umesh')].map((p) => p.style.stroke)).size >= 2));
    // ===== bước 2: khối tròn xoay =====
    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(80);
    const V = async (c) => (await run(c)) || '';
    let t = await V('TronXoay(sqrt(x), 0, 4)');
    check('TronXoay(sqrt(x), 0, 4): quanh Ox, V = π∫₀⁴ (√x)² dx = 8π', t.includes('quay quanh trục Ox') && t.includes('= 8π'), t);
    check('Khối tròn xoay vẽ thành mặt tô bóng (≥ 1000 ô), có đồ thị y = f(x)', (await cnt('polygon.umesh')) >= 1000 && (await cnt('polyline.ucurve')) >= 1);
    t = await V('TronXoay(x^2, 0, 2, Oy)'); check('Quanh Oy (vỏ trụ): y = x², 0 ≤ x ≤ 2 → V = 8π', t.includes('trục Oy') && t.includes('= 8π'), t);
    t = await V('TronXoay(sqrt(x), x/2, 0, 4)'); check('Miền giữa hai đồ thị √x và x/2 → V = 8π/3, vẽ cả đồ thị thứ hai', t.includes('8π/3') && (await cnt('polyline.ucurve.g2')) >= 1, t);
    t = await V('TronXoay(sqrt(x), x/2, 0, 4, 300°)'); check('Góc quay 300°: V = 5/6 · … = 20π/9', t.includes('một góc 300°') && t.includes('20π/9'), t);
    const cut = await page.evaluate(() => [...document.querySelectorAll('#solidSvg polygon.umesh')].filter((p) => { const m = (p.style.fill || '').match(/\d+/g); return m && +m[0] > 200 && +m[1] > 120 && +m[1] < 200 && +m[2] < 140; }).length);
    check('Góc quay < 360°: có hai mặt cắt tô màu cam', cut >= 100, String(cut));
    t = await V('TronXoay(1, 0, 2, y = -1)'); check('Quanh đường thẳng y = −1: hình trụ bán kính 2, dài 2 → V = 8π, vẽ trục quay', t.includes('đường thẳng y = −1') && t.includes('= 8π') && (await cnt('polyline.urvax')) >= 1, t);
    t = await V('TronXoay(3 + sqrt(1 - x^2), -1, 1, goc = 270)'); check('Miền không sát trục (y = 3 + √(1 − x²)), góc 270°', t.includes('một góc 270°') && /≈ 67,7/.test(t), t);
    t = await V('TronXoay(sqrt(x), -1, 4)'); check('Hàm không xác định trên đoạn: báo lỗi', t.includes('không xác định'), t);
    t = await V('TronXoay(sqrt(x))'); check('Thiếu cận: báo cú pháp', t.includes('Cú pháp'), t);
    t = await V('H = Revolve(x, 0, 3)'); check('Tên tiếng Anh Revolve, đặt tên H: hình nón V = 9π', t.includes('Khối tròn xoay H') && t.includes('= 9π'), t);
    await page.fill('#rvF', 'x^2'); await page.fill('#rvG', ''); await page.fill('#rvA', '0'); await page.fill('#rvB', '1'); await page.selectOption('#rvAx', 'x');
    check('Ô nhập nhanh: chọn đường thẳng x = k thì hiện ô k', await page.isVisible('#rvK'));
    await page.fill('#rvK', '-1'); await page.fill('#rvAng', '180'); await page.click('#rvGo'); await page.waitForTimeout(100);
    t = await page.textContent('#rvMsg'); check('Ô nhập nhanh: x² trên [0; 1] quay quanh x = −1 một góc 180° → V = 7π/12', t.includes('đường thẳng x = −1') && t.includes('7π/12'), t);
    const nRV = await page.evaluate(() => JSON.parse(localStorage.getItem('toanpad.solid') || '{}').uf.filter((f) => f.type === 'RV3').length).catch(() => -1);
    await page.click('#solidUndo'); await page.waitForTimeout(80);
    check('Hoàn tác bỏ khối vừa dựng', (await page.locator('#solidList').innerText()).split('Khối tròn xoay').length - 1 === 7, String((await page.locator('#solidList').innerText()).split('Khối tròn xoay').length - 1));
    await page.click('#solidGroups [data-sg=fc]'); await page.waitForTimeout(60);
    const paintOk = await page.evaluate(() => { const b = document.querySelector('#solidTools [data-st=paint]'); if (!b) return 'no tool'; b.click(); const box = document.querySelector('#solidPaint'); const k = [...box.querySelectorAll('[data-pfl]')].find((x) => /^Khối H/.test(x.textContent)); if (!k) return 'no key'; const before = document.querySelector('#solidSvg polygon.umesh').style.fill; document.querySelector('#solidPaint [data-pc="3"]').click(); [...document.querySelectorAll('#solidPaint [data-pfl]')].find((x) => /^Khối H/.test(x.textContent)).click(); return 'ok'; });
    check('Công cụ Tô mặt: chọn được “Khối H” trong danh sách mặt để đổi màu', paintOk === 'ok', paintOk);
    await page.click('#solidBar [data-st=sel]').catch(() => {});
    await page.waitForTimeout(1500); await page.reload(); await page.waitForTimeout(600);
    check('Tải lại trang: khối tròn xoay còn nguyên và vẽ được', (await cnt('polygon.umesh')) >= 1000 && (await page.locator('#solidList').innerText()).includes('Khối tròn xoay'), String(nRV));
    await page.click('#tpLang'); await page.waitForTimeout(200);
    check('Tiếng Anh: ô nhập nhanh Solid of revolution', (await page.textContent('#rvBox')).includes('Solid of revolution') && (await page.textContent('#rvGo')).includes('Build solid'));
    await page.click('#tpLang'); await page.waitForTimeout(100);
    // ===== bước 3: khối theo thiết diện, nhãn chữ, thanh trượt =====
    await page.click('#solidClear'); await page.waitForTimeout(60);
    t = await V('KhoiThietDien(vuong, sqrt(x), 0, 4)'); check('Thiết diện hình vuông trên miền dưới y = √x, 0 ≤ x ≤ 4: V = ∫x dx = 8', /V = ∫.*= 8(?![0-9])/.test(t) && t.includes('hình vuông'), t);
    check('Vẽ khối: mặt tô bóng, đáy xanh, thiết diện tại M tô vàng, chú thích A, B, M, S(x), V', (await cnt('polygon.umesh')) > 150 && (await page.evaluate(() => [...document.querySelectorAll('#solidSvg text.utx')].map((x) => x.textContent).join('|'))).match(/A\|B\|M\|S\(x\) = a²\(x\)\|V = 8/) !== null, await page.evaluate(() => [...document.querySelectorAll('#solidSvg text.utx')].map((x) => x.textContent).join('|')));
    t = await V('KhoiThietDien(tamgiacdeu, tron(3))'); check('Đáy hình tròn R = 3, thiết diện tam giác đều: V = 36√3', t.includes('36√3'), t);
    t = await V('KhoiThietDien(nuatron, sqrt(x), -sqrt(x), 0, 4)'); check('Miền giữa √x và −√x, thiết diện nửa hình tròn: V = 4π', t.includes('= 4π'), t);
    t = await V('KhoiThietDien(vienphan, tron(3), V = ?)'); check('Viên phân parabol h = a/2 (k mặc định 1/2), V = ?: ẩn thể tích ở mô tả và trên hình', t.includes('= ?') && (await page.evaluate(() => [...document.querySelectorAll('#solidSvg text.utxv')].some((x) => x.textContent.trim() === 'V = ?'))), t);
    t = await V('KhoiThietDien(chunhat, elip(3, 2), k = 2)'); check('Đáy elip 3, 2, thiết diện hình chữ nhật cao 2a: S = 2a², V = 2·∫16(1 − x²/9) dx = 128', /= 128(?![0-9])/.test(t), t);
    t = await V('KhoiThietDien(vuongcan_huyen, x, 0, 3)'); check('Tam giác vuông cân cạnh huyền là dây cung: S = a²/4, a = x trên [0; 3] → V = 9/4', t.includes('9/4'), t);
    t = await V('KhoiThietDien(vuongcan_canh, x, 0, 3)'); check('Tam giác vuông cân cạnh góc vuông là dây cung: S = a²/2 → V = 9/2', t.includes('9/2'), t);
    t = await V('KhoiThietDien(hinh_thang, x, 0, 3)'); check('Dạng thiết diện không có: báo các dạng dùng được', t.includes('Dạng thiết diện'), t);
    check('Thanh kéo thiết diện hiện khi có khối', await page.isVisible('#csX'));
    const sec0 = await page.evaluate(() => [...document.querySelectorAll('#solidSvg .usecl')].map((e) => e.getAttribute('points')).join('|'));
    await page.evaluate(() => { const r = document.querySelector('#csX'); r.value = String(+r.min + 0.8 * (+r.max - +r.min)); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
    await page.waitForTimeout(60);
    check('Kéo thanh thiết diện: thiết diện tô vàng dời chỗ, mô tả đổi vị trí x', (await page.evaluate(() => [...document.querySelectorAll('#solidSvg .usecl')].map((e) => e.getAttribute('points')).join('|'))) !== sec0 && (await page.locator('#solidList').innerText()).includes('tại x = 2,4'), (await page.locator('#solidList').innerText()).slice(-300));
    await page.click('#csPlay'); await page.waitForTimeout(400); const p1 = await page.evaluate(() => [...document.querySelectorAll('#solidSvg .usecl')].map((e) => e.getAttribute('points')).join('|')); await page.waitForTimeout(300);
    const p2 = await page.evaluate(() => [...document.querySelectorAll('#solidSvg .usecl')].map((e) => e.getAttribute('points')).join('|')); await page.click('#csPlay'); await page.waitForTimeout(100);
    check('Nút Chạy: thiết diện tự di chuyển, bấm Dừng thì dừng', p1 !== p2 && (await page.textContent('#csPlay')) === 'Chạy');
    // ô nhập nhanh
    await page.selectOption('#csBase', 'tron'); await page.fill('#csR', '2'); await page.selectOption('#csSh', 'vuong'); await page.check('#csHideV'); await page.click('#csGo'); await page.waitForTimeout(100);
    t = await page.textContent('#csMsg'); check('Ô nhập nhanh: đáy tròn R = 2, thiết diện vuông, ẩn V', t.includes('hình tròn tâm O bán kính 2') && t.includes('= ?'), t);
    await page.uncheck('#csHideV'); await page.waitForTimeout(80);
    check('Bỏ “Ẩn thể tích”: hiện V = 128/3', (await page.locator('#solidList').innerText()).includes('128/3'));
    // nhãn chữ
    t = await V('NhanChu("V = ?", 0, 0, 3)'); check('Nhãn chữ NhanChu("V = ?", 0, 0, 3) hiện trên hình', t.includes('Nhãn chữ') && (await page.evaluate(() => [...document.querySelectorAll('#solidSvg text.utx')].some((x) => x.textContent === 'V = ?'))), t);
    // thanh trượt
    await page.click('#solidClear'); await page.waitForTimeout(60);
    await V('b = 4'); check('Gõ b = 4: tạo thanh trượt b trong nhóm Thanh trượt', (await page.locator('#numList [data-num="b"]').count()) === 1);
    t = await V('TronXoay(sqrt(x), 0, b)'); check('Dùng thanh trượt trong lệnh: TronXoay(sqrt(x), 0, b) → 8π', t.includes('= 8π'), t);
    await page.evaluate(() => { const r = document.querySelector('#numList [data-num="b"] input'); r.value = '2'; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
    await page.waitForTimeout(80);
    check('Kéo b = 2: khối cập nhật, V = 2π', (await page.locator('#solidList').innerText()).includes('= 2π'), (await page.locator('#solidList').innerText()).slice(0, 300));
    t = await V('g = ThanhTruot(0, 360, 10)'); t = await V('TronXoay(1, 0, 1, y = 0, goc = g)'); check('Góc quay theo thanh trượt g (ThanhTruot(0, 360, 10), bắt đầu ở 360°)', t.includes('= π'), t);
    await page.click('#numList [data-num="g"] [data-nplay]'); await page.waitForTimeout(500); await page.click('#numList [data-num="g"] [data-nplay]'); await page.waitForTimeout(100);
    check('Nút Chạy của thanh trượt: giá trị thay đổi rồi dừng', await page.evaluate(() => JSON.parse(localStorage.getItem('toanpad.solid')).num.find((n) => n.n === 'g').v < 360));
    t = await V('e = 2'); check('Tên thanh trượt không hợp lệ (e) thì không tạo', (await page.locator('#numList [data-num="e"]').count()) === 0, t);
    await page.waitForTimeout(1500); await page.reload(); await page.waitForTimeout(600);
    check('Tải lại trang: thanh trượt và khối theo thanh trượt còn nguyên', (await page.locator('#numList [data-num="b"]').count()) === 1 && (await page.locator('#solidList').innerText()).includes('= 2π'));
    await page.click('#tpLang'); await page.waitForTimeout(200);
    check('Tiếng Anh: Solid with known cross-sections, Sliders', (await page.textContent('#csBox')).includes('Solid with known cross-sections') && (await page.textContent('#numBox')).includes('Sliders'));
    await page.click('#tpLang'); await page.waitForTimeout(100);
    // ===== bước 4: cắt khối, giao hai trụ, mặt tham số, đường cong =====
    await page.click('#solidClear'); await page.waitForTimeout(60);
    t = await V('CatKhoi(tru(2, 4), z = x)'); check('Khối nêm: trụ r = 2 cắt bởi z = x qua đường kính đáy → V = 16/3, thiết diện một phần elip S = 2√2π', t.includes('V = 16/3') && t.includes('2√2π') && t.includes('một phần elip'), t);
    check('Khối nêm vẽ mặt tô bóng và thiết diện tô vàng', (await cnt('polygon.umesh')) > 300 && (await cnt('.usecl')) >= 1);
    t = await V('CatKhoi(tru(2, 4), z = 2 + 0.5x)'); check('Mặt phẳng nghiêng cắt hết trụ: thiết diện elip S = 2√5π, V = 8π', t.includes('elip, ') && t.includes('2√5π') && t.includes('V = 8π'), t);
    t = await V('CatKhoi(cau(3), z = 1)'); check('Chỏm cầu: R = 3, mặt phẳng z = 1 → thiết diện tròn r = 2√2, S = 8π, V = 28π/3', t.includes('2√2') && t.includes('S = 8π') && t.includes('V = 28π/3'), t);
    t = await V('CatKhoi(cau(3), z = 1, phan = lon)'); check('phan = lon: phần lớn hơn V = 80π/3', t.includes('80π/3'), t);
    t = await V('CatKhoi(non(2, 4), z = 1)'); check('Nón cắt bởi mặt phẳng vuông góc trục: thiết diện tròn r = 3/2, phần nhỏ V = 9π/4', t.includes('3/2') && t.includes('V = 9π/4'), t);
    t = await V('CatKhoi(cau(3), z = 1, phan = ca)'); check('phan = ca: vẽ cả phần kia (mờ)', t.includes('hai phần') && (await page.evaluate(() => [...document.querySelectorAll('#solidSvg polygon.umesh')].some((p) => +p.style.fillOpacity > 0 && +p.style.fillOpacity < 0.2))), t);
    await V('A1 = (0; 0; 0)'); await V('B1 = (0; 0; 3)'); await V('Tr = HinhTru(A1, B1, 1)'); await V('(P): z = 1.5');
    t = await V('CatKhoi(Tr, (P))'); check('Cắt hình trụ đã dựng bằng mặt phẳng (P): V = 3π/2, ẩn hình trụ gốc', t.includes('V = 3π/2') && (await cnt('.ucy')) === 0, t);
    t = await V('CatKhoi(tru(2, 4), x^2 = 1)'); check('Phương trình không bậc nhất: báo lỗi', t.includes('bậc nhất') || t.includes('Không xác định'), t);
    t = await V('GiaoHaiTru(2)'); check('Giao hai hình trụ r = 2: V = 128/3, vẽ hai trụ mờ', t.includes('giao của hai hình trụ') && t.includes('128/3'), t);
    t = await V('f(x) = sqrt(x)'); check('Hàm tự đặt f(x) = sqrt(x): hiện trong nhóm Thanh trượt', (await page.textContent('#numList')).includes('f(x)'), t);
    await V('a = 0'); await V('b = 4');
    t = await V('c = BeMat(u, f(u) cos(v), f(u) sin(v), u, a, b, v, 0, 2π)'); check('BeMat (hàm f, thanh trượt a, b, 2π): vẽ mặt tham số', t.includes('Mặt tham số c') && (await cnt('polygon.umesh')) > 600, t);
    t = await V('DuongCong(t, f(t), 0, t, 0, 6)'); check('DuongCong: đồ thị y = √x trong không gian', t.includes('Đường cong') && (await cnt('polyline.ucurve')) >= 1, t);
    t = await V('Surface(u, v, u^2 - v^2, u, -1, 1, v, -1, 1)'); check('Tên tiếng Anh Surface: yên ngựa z = u² − v²', t.includes('Mặt tham số'), t);
    t = await V('BeMat(u, v, w, u, 0, 1, v, 0, 1)'); check('BeMat có biến lạ: báo lỗi', t.includes('Không vẽ được') || t.includes('Không'), t);
    check('Hình mẫu mặt cong dạng xổ xuống: ban đầu thu gọn', !(await page.isVisible('#tplBox ul.tpllist')));
    await page.click('#tplDD > summary'); await page.waitForTimeout(60);
    check('Bấm tiêu đề: xổ xuống danh sách 7 hình', await page.isVisible('#tplBox ul.tpllist'));
    await page.click('#tplBox li:nth-child(1) [data-tpl3]'); await page.waitForTimeout(150);
    t = await page.textContent('#solidMsg'); check('Hình mẫu “Khối nêm”: dựng trên hình trống, V = 16/3', t.includes('16/3') && (await page.locator('#solidList').innerText()).split('Khối ').length - 1 === 1, t);
    await page.click('#tplBox li:nth-child(6) [data-tpl3]'); await page.waitForTimeout(200);
    t = await page.textContent('#solidMsg'); check('Hình mẫu BeMat dựng đủ (hàm, thanh trượt, mặt, đường cong)', !t.includes('Không dựng được') && (await page.locator('#numList [data-num]').count()) === 3, t);
    await page.waitForTimeout(1500); await page.reload(); await page.waitForTimeout(600);
    check('Tải lại trang: mặt tham số, đường cong, hàm tự đặt còn nguyên', (await cnt('polygon.umesh')) > 600 && (await cnt('polyline.ucurve')) >= 1 && (await page.textContent('#numList')).includes('f(x)'));
    await page.click('#tpLang'); await page.waitForTimeout(200);
    await page.evaluate(() => { document.querySelector('#tplDD').open = true; });
    check('Tiếng Anh: Curved-solid templates', (await page.textContent('#tplBox')).includes('Curved-solid templates'));
    check('Hình mẫu mặt cong là danh sách 7 dòng, không còn chữ “như GeoGebra”', (await page.locator('#tplBox ul.tpllist li').count()) === 7 && !(await page.textContent('#tplBox')).includes('GeoGebra'));
    await page.click('#tpLang'); await page.waitForTimeout(100);
    await page.evaluate(() => { localStorage.setItem('phs.theme', '"dark"'); }); await page.reload(); await page.waitForTimeout(500);
    check('Giao diện tối: mặt cong vẫn vẽ, lưu lại sau khi tải lại trang', (await cnt('polygon.umesh')) >= 600);
    await page.setViewportSize({ width: 400, height: 860 }); await page.waitForTimeout(200);
    check('400 px: không cuộn ngang', await page.evaluate(() => document.documentElement.scrollWidth <= 400));
    check('Không có lỗi JavaScript', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); }
  const bad = results.filter((x) => !x).length;
  console.log(`\n${results.length - bad}/${results.length} kiểm tra đạt`);
  process.exit(bad ? 1 : 0);
})();
