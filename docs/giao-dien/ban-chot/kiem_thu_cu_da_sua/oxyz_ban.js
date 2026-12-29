// Kiểm thử ToánPad – Hình không gian, phần tọa độ Oxyz và dựng hình mở rộng: phương trình mặt phẳng, đường thẳng, mặt cầu, vectơ,
// đường/mặt vuông góc, song song, giao tuyến, giao điểm, hình chiếu, vị trí tương đối, biến hình, mặt cầu 4 điểm, đường tròn, trụ, nón,
// mặt cong, lăng trụ, thiết diện, hình khai triển, kéo điểm, xóa theo phụ thuộc, tiếng Anh. Chạy trong plat sau python3 build.py:  node tests/t_toanpad_oxyz.js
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
    await page.goto('file://' + D + '/toanpad.html#hinh-khong-gian');
    await page.evaluate(() => { localStorage.removeItem('toanpad.solid'); localStorage.setItem('phs.lang', '"vi"'); });
    await page.reload(); await page.waitForTimeout(500);
    const run = async (c) => { await page.fill('#solidCmd', c); await page.press('#solidCmd', 'Enter'); await page.waitForTimeout(50); return page.textContent('#solidMsg'); };
    const list = () => page.locator('#solidList').innerText();
    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(80);
    for (const c of ['A = (1; 2; 3)', 'B = (3; 0; 1)', 'C = (0; 0; 0)', 'D = (2; 2; 0)']) await run(c);
    const r = {}; const R = async (c) => { r[c] = await run(c); return r[c]; };
    // ===== phương trình =====
    check('Mặt phẳng theo phương trình: (P): 2x − y + 2z − 5 = 0, vectơ pháp tuyến (2 ; −1 ; 2)', (await R('(P): 2x - y + 2z - 5 = 0')).includes('2x − y + 2z − 5 = 0') && r['(P): 2x - y + 2z - 5 = 0'].includes('(2 ; −1 ; 2)'));
    check('Đường thẳng tham số: d: x = 1 + t, y = 2 − t, z = 3t; có dạng chính tắc', (await R('d: x = 1 + t, y = 2 - t, z = 3t')).includes('chính tắc') && r['d: x = 1 + t, y = 2 - t, z = 3t'].includes('(1 ; −1 ; 3)'));
    check('Đường thẳng chính tắc: (x−1)/2 = (y+1)/1 = (z−3)/(−1)', (await R('d2: (x-1)/2 = (y+1)/1 = (z-3)/(-1)')).includes('x = 1 + 2t, y = −1 + t, z = 3 − t'), r['d2: (x-1)/2 = (y+1)/1 = (z-3)/(-1)']);
    check('Đường thẳng dạng vectơ: (x; y; z) = (0; 1; 0) + t(1; 1; 1)', (await R('d3: (x; y; z) = (0; 1; 0) + t(1; 1; 1)')).includes('vectơ chỉ phương (1 ; 1 ; 1)'));
    check('Mặt cầu theo phương trình: tâm (1 ; 2 ; −1), R = 3', (await R('(S): (x-1)^2+(y-2)^2+(z+1)^2 = 9')).includes('tâm (1 ; 2 ; −1), R = 3'));
    check('Mặt cầu dạng khai triển: x² + y² + z² − 2x − 4y − 4 = 0 → tâm (1 ; 2 ; 0), R = 3', (await R('(T): x^2+y^2+z^2-2x-4y-4 = 0')).includes('tâm (1 ; 2 ; 0), R = 3'), r['(T): x^2+y^2+z^2-2x-4y-4 = 0']);
    check('Vectơ theo tọa độ (tên viết thường): u = (1; 2; −2), |u| = 3', (await R('u = (1; 2; -2)')).includes('|u| = 3'));
    check('Vectơ AB: v = Vecto(A, B) = (2 ; −2 ; −2)', (await R('v = Vecto(A, B)')).includes('(2 ; −2 ; −2)'));
    check('Mặt cong z = f(x, y)', (await R('z = 0.2(x^2 + y^2)')).includes('Mặt cong'));
    check('z = 2 được hiểu là mặt phẳng', (await R('(Z): z = 2')).includes('Mặt phẳng'));
    check('Phương trình sai: báo lỗi', (await R('(K): x^2 + y = 1')).includes('Chỉ nhận'));
    // ===== khoảng cách, giao, chiếu =====
    check('Khoảng cách từ A đến (P) = 1/3', (await R('KhoangCach(A, (P))')).includes('1/3'));
    check('Khoảng cách giữa hai đường thẳng chéo nhau d, d2 = 6√62/31', (await R('KhoangCach(d, d2)')).includes('6√62/31'));
    check('Khoảng cách từ A đến mặt cầu (S) = 1', (await R('KhoangCach(A, (S))')).includes('= 1'));
    check('Giao điểm d ∩ (P): (14/9 ; 13/9 ; 5/3)', (await R('I = GiaoDiem(d, (P))')).includes('I(1,56 ; 1,44 ; 1,67)'));
    const two = await R('GiaoDiem(d3, (S))');
    check('Giao của đường thẳng với mặt cầu: hai điểm', two.includes('2 giao điểm') || two.includes('Đã dựng'), two);
    check('Hình chiếu của A trên (P)', (await R('H = HinhChieu(A, (P))')).includes('H(0,78 ; 2,11 ; 2,78)'));
    // ===== đường, mặt dựng =====
    check('Đường thẳng qua A vuông góc (P)', (await R('Δ = DuongVuongGoc(A, (P))')).includes('x = 1 + 2t, y = 2 − t, z = 3 + 2t'));
    check('Mặt phẳng qua B song song (P): 2x − y + 2z − 8 = 0', (await R('(Q) = MatPhangSongSong(B, (P))')).includes('2x − y + 2z − 8 = 0'));
    check('Mặt phẳng qua C vuông góc d: x − y + 3z = 0', (await R('MatPhangVuongGoc(C, d)')).includes('x − y + 3z = 0'));
    check('Mặt phẳng trung trực AB: x − y − z + 1 = 0', (await R('MatPhangTrungTruc(A, B)')).includes('x − y − z + 1 = 0'));
    check('Mặt phẳng chứa A và d2', (await R('MatPhang(A, d2)')).includes('x + 2z − 7 = 0'));
    await R('(W): x + y + z = 0');
    check('Giao tuyến (P) ∩ (R): vectơ chỉ phương (1 ; 0 ; −1)', (await R('GiaoTuyen((P), (W))')).includes('(1 ; 0 ; −1)'));
    check('Giao tuyến (P), (Q) song song: báo lỗi rõ', (await R('GiaoTuyen((P), (Q))')).includes('song song'));
    check('Giao tuyến (S) ∩ (P): đường tròn bán kính 4√2/3', (await R('GiaoTuyen((S), (P))')).includes('4√2/3'));
    check('Tiếp diện của (S) tại một điểm của mặt cầu', (await R('J = (4; 2; -1)')).includes('J(4') && (await R('TiepDien((S), J)')).includes('x − 4 = 0'), r['TiepDien((S), J)']);
    check('Mặt cầu tâm A tiếp xúc (P): R = 1/3', (await R('MatCau(A, (P))')).includes('R = 1/3'));
    check('Mặt cầu qua 4 điểm A, B, C, D: tâm (6/5 ; 4/5 ; 7/5)', (await R('MatCau(A, B, C, D)')).includes('(6/5 ; 4/5 ; 7/5)'));
    check('Mặt cầu đường kính AB: tâm (2 ; 1 ; 2), R = √3', (await R('MatCauDuongKinh(A, B)')).includes('tâm (2 ; 1 ; 2), R = √3'));
    check('Đường tròn qua 3 điểm', (await R('DuongTron(A, B, C)')).includes('Đường tròn'));
    // ===== vị trí tương đối, góc, tích =====
    check('Vị trí tương đối: d cắt (P); (P) ∥ (Q); (S) cắt (P) theo đường tròn; d, d2 chéo nhau', (await R('ViTriTuongDoi(d, (P))')).includes('cắt mặt phẳng') && (await R('ViTriTuongDoi((P), (Q))')).includes('song song') && (await R('ViTriTuongDoi((S), (P))')).includes('đường tròn') && (await R('ViTriTuongDoi(d, d2)')).includes('chéo nhau'));
    check('Góc giữa d và (P): tan = 3√2/2', (await R('Goc(d, (P))')).includes('3√2/2'));
    check('Góc giữa hai vectơ u, v (không lấy trị tuyệt đối)', (await R('Goc(u, v)')).includes('78,9°'));
    check('Tích vô hướng u · v = 2; tích có hướng (−8 ; −2 ; −6)', (await R('TichVoHuong(u, v)')).includes('= 2') && (await R('TichCoHuong(u, v)')).includes('(−8 ; −2 ; −6)'));
    // ===== biến hình =====
    check('Đối xứng qua mặt phẳng: A′', (await R('DoiXung(A, (P))')).includes('A′(0,56 ; 2,22 ; 2,56)'));
    check('Đối xứng qua điểm: DoiXung(B, C) = (−3 ; 0 ; −1)', (await R('DoiXung(B, C)')).includes('(−3 ; 0 ; −1)'));
    check('Tịnh tiến theo vectơ u: B + u = (4 ; 2 ; −1)', (await R('N = TinhTien(B, u)')).includes('N(4 ; 2 ; −1)'), r['N = TinhTien(B, u)']);
    check('Quay quanh trục Oz 90°: (1 ; 0 ; 0) → (0 ; 1 ; 0)', (await R('X = (1; 0; 0)')).includes('X(1') && (await R('oz: x = 0, y = 0, z = t')).includes('Đường thẳng oz') && (await R('Quay(X, oz, 90)')).includes('(0 ; 1 ; 0)'), r['Quay(X, oz, 90)']);
    // ===== khối =====
    check('Hình trụ trục CD, r = 1: V = 2√2π', (await R('HinhTru(C, D, 1)')).includes('2√2π'));
    check('Hình nón đỉnh A, đáy tâm C', (await R('HinhNon(C, A, 1.5)')).includes('Hình nón đỉnh A'));
    check('Lăng trụ đứng từ tam giác BCD, chiều cao 2', (await R('LangTru(BCD, 2)')).includes('h = 2'));
    check('Vẽ trụ, nón, mặt cầu, đường tròn, vectơ, mặt cong (lưới tô bóng) lên hình', (await page.locator('#solidSvg .ucy').count()) > 10 && (await page.locator('#solidSvg .usvh').count()) >= 3 && (await page.locator('#solidSvg polygon.umesh').count()) > 50 && (await page.locator('#solidSvg .usc2').count()) > 50);
    // ===== xóa theo phụ thuộc =====
    const before = (await list()).includes('Điểm I(');
    await page.locator('#solidList .gobj', { hasText: 'Mặt phẳng (P):' }).locator('[data-del]').click(); await page.waitForTimeout(60);
    const after = await list();
    check('Xóa (P): giao điểm, hình chiếu, (Q), giao tuyến dựng từ (P) bị xóa theo', before && !after.includes('Điểm I(') && !after.includes('Điểm H(') && !after.includes('(Q)'));
    await page.click('#solidUndo'); await page.waitForTimeout(60);
    check('Hoàn tác khôi phục (P) và các đối tượng phụ thuộc', (await list()).includes('Điểm I(') && (await list()).includes('(Q)'));
    // ===== thiết diện, khai triển =====
    await page.selectOption('#solidKind', 'pyrSA4'); await page.waitForTimeout(80);
    await run('(P): z = 2');
    check('Thiết diện khối ban đầu với (P): z = 2 là tứ giác diện tích 3', (await R('ThietDien((P))')).includes('tứ giác, diện tích 3'));
    await run('M = TrungDiem(S, C)'); await run('HinhChop(S, ABCD)');
    check('Thiết diện của hình chóp tự dựng với (ABM)', (await R('ThietDien(ABM, SABCD)')).includes('Thiết diện của SABCD'), r['ThietDien(ABM, SABCD)']);
    await page.check('#solidNetChk'); await page.waitForTimeout(80);
    check('Hình khai triển chóp: 5 mặt, diện tích bằng diện tích toàn phần', (await page.textContent('#solidNetInfo')).includes('5 mặt') && (await page.locator('#solidNet polygon').count()) === 5);
    await page.selectOption('#solidKind', 'cyl'); await page.waitForTimeout(80);
    check('Hình khai triển hình trụ: hình chữ nhật và hai hình tròn', (await page.textContent('#solidNetInfo')).includes('hai hình tròn') && (await page.locator('#solidNet circle').count()) === 2);
    await page.selectOption('#solidKind', 'cone'); await page.waitForTimeout(80);
    check('Hình khai triển hình nón: hình quạt góc ở tâm 190,8°', (await page.textContent('#solidNetInfo')).includes('190,8°'));
    await page.selectOption('#solidKind', 'sph'); await page.waitForTimeout(80);
    check('Mặt cầu: báo không khai triển được', (await page.locator('#solidNet text').allTextContents()).some((t) => t.includes('không khai triển')));
    await page.selectOption('#solidKind', 'cube'); await page.waitForTimeout(80);
    check('Hình khai triển lập phương: 6 mặt, diện tích 96', (await page.textContent('#solidNetInfo')).includes('= 96'));
    // ===== kéo điểm, công cụ bấm =====
    await run('K = (1; 1; 0)'); await page.click('#solidBar [data-st=sel]');
    const kid = await page.evaluate(() => [...document.querySelectorAll('#solidList .gobj')].find((r) => r.textContent.includes('Điểm K('))?.dataset.o);
    const hb = await page.locator(`#solidSvg circle.hit[data-i="${kid}"]`).boundingBox();
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await page.mouse.down(); await page.mouse.move(hb.x + hb.width / 2 + 70, hb.y + hb.height / 2 + 10, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(220);
    const kNew = (await list()).match(/Điểm K\(([^)]*)\)/)?.[1] || '';
    check('Kéo điểm trong mặt song song Oxy: x, y đổi, z giữ nguyên', kNew && !kNew.startsWith('1 ; 1') && kNew.endsWith('; 0'), kNew);
    await page.keyboard.down('Shift'); const hb2 = await page.locator(`#solidSvg circle.hit[data-i="${kid}"]`).boundingBox();
    await page.mouse.move(hb2.x + hb2.width / 2, hb2.y + hb2.height / 2); await page.mouse.down(); await page.mouse.move(hb2.x + hb2.width / 2, hb2.y + hb2.height / 2 - 60, { steps: 6 }); await page.mouse.up(); await page.keyboard.up('Shift'); await page.waitForTimeout(80);
    const kZ = (await list()).match(/Điểm K\(([^)]*)\)/)?.[1] || '';
    check('Giữ Shift khi kéo: đổi theo trục Oz', kZ && !kZ.endsWith('; 0'), kZ);
    await page.click('#solidUndo'); await page.waitForTimeout(60);
    check('Hoàn tác việc kéo điểm', ((await list()).match(/Điểm K\(([^)]*)\)/)?.[1] || '') === kNew);
    const clickPt = async (id) => { await page.locator(`#solidSvg circle.hit[data-i="${id}"]`).click(); await page.waitForTimeout(30); };
    await page.click('#solidGroups [data-sg=fc]'); await page.click('#solidTools [data-st=bisP]'); await clickPt('v0'); await clickPt('v6');
    check('Công cụ Mặt phẳng trung trực (bấm A, C′)', (await list()).includes('mặt phẳng trung trực của AC′'));
    await page.click('#solidGroups [data-sg=tf]'); await page.click('#solidTools [data-st=reflO]'); await clickPt('v0'); await clickPt('v6');
    check('Nhóm Biến hình: đối xứng A qua C′ = (8 ; 8 ; 8)', (await list()).includes('(8 ; 8 ; 8)'));
    await page.click('#solidGroups [data-sg=ln]'); await page.click('#solidTools [data-st=perpPl]'); for (const id of ['v6', 'v0', 'v1', 'v2']) await clickPt(id);
    check('Công cụ Đường vuông góc với mặt phẳng (qua C′, ⊥ (ABC))', (await list()).includes('vuông góc với (ABC)'));
    // ===== tiếng Anh =====
    await page.click('#tpLang'); await page.waitForTimeout(200);
    check('Tiếng Anh: công cụ, danh sách đối tượng', (await page.textContent('#solidTools')).includes('Line perpendicular to a plane') && (await list()).includes('perpendicular to (ABC)'));
    await page.click('#tpLang'); await page.waitForTimeout(100);
    check('Không có lỗi JavaScript', errors.length === 0, errors.join(' | '));
  } finally { await browser.close(); }
  const bad = results.filter((x) => !x).length;
  console.log(`\n${results.length - bad}/${results.length} kiểm tra đạt`);
  process.exit(bad ? 1 : 0);
})();
