// Kiểm thử sửa lỗi vẽ 3D (docs/ve-3d/SPEC.md) – ToánPad, Hình không gian.
// R1: hình chóp, lăng trụ tự dựng có nét khuất; đối chiếu với bộ kiểm độc lập (bắn tia về phía người nhìn);
// 15 khối có sẵn giữ nguyên hình (so với tests/fixtures/ve3d-svg, ghi bằng bản trước khi sửa).
// Chạy trong plat sau python3 build.py:   node tests/t_ve3d.js
// Ghi lại mốc hình của khối có sẵn (chỉ khi cố ý đổi hình):   node tests/t_ve3d.js --ghi
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const D = path.resolve('dist'), FX = path.resolve('tests/fixtures/ve3d-svg' + (process.env.MOI ? '-moi' : '')); // giao diện mới (node -r ./tests/_moi.js): cỡ khối, chỗ đặt tên điểm khác nên có bộ mốc riêng
const GHI = process.argv.includes('--ghi');
const KINDS = ['box', 'cube', 'pyr', 'pyr3', 'pyrSA4', 'pyrSA3', 'prism', 'prism6', 'tet', 'oct', 'frustum', 'cone', 'cyl', 'sph', 'free'];
const VIEWS = ['std', 'top', 'front', 'side'];
// hình có mặt cong (mốc hình mat-*.svg) – mỗi loại lưới một hình
const MESH = [['rv', ['TronXoay(1 + x/4, 0, 4)']], ['rv270', ['TronXoay(sqrt(x), 0, 4, 270°)']], ['cs', ['KhoiThietDien(vuong, sqrt(x), 0, 4)']],
  ['kc', ['CatKhoi(tru(2, 4), z = x, phan = ca)']], ['kcs', ['CatKhoi(cau(3), z = 1)']], ['ps', ['c = BeMat(cos(u)*(3+cos(v)), sin(u)*(3+cos(v)), sin(v), u, 0, 2π, v, 0, 2π)']],
  ['cv', ['DuongCong(2cos(t), 2sin(t), t/3, t, 0, 4π)']], ['sf', ['z = x^2/4 - y^2/4']], ['ght', ['GiaoHaiTru(2)']]];
const ANG = { std: [-2.0, 0.3], top: [0, Math.PI / 2], front: [0, 0], side: [-Math.PI / 2, 0] };

/* ----- bộ kiểm độc lập: phép quay như ToánPad (độ sâu r[1], lớn hơn là xa hơn) ----- */
const rot = (p, yaw, pitch) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), x1 = p[0] * cy - p[1] * sy, y1 = p[0] * sy + p[1] * cy; return [x1, y1 * cp - p[2] * sp, y1 * sp + p[2] * cp]; };
// mặt của khối: {pyr: [đỉnh, đáy…]} hoặc {pr: [đáy…], top: [đáy trên…]}
function faces(s) {
  if (s.pyr) { const [S, ...B] = s.pyr; return [B].concat(B.map((b, i) => [S, b, B[(i + 1) % B.length]])); }
  const B = s.pr, T = s.top; return [B, T].concat(B.map((b, i) => [b, B[(i + 1) % B.length], T[(i + 1) % B.length], T[i]]));
}
// điểm p có bị một mặt nào che không (bắn tia về phía người nhìn: độ sâu giảm, x, z giữ nguyên)
function hiddenOracle(p, solids, yaw, pitch, incl) {
  const q = rot(p, yaw, pitch);
  for (const s of solids) for (const F of faces(s)) for (let i = 1; i + 1 < F.length; i++) {
    const [a, b, c] = [F[0], F[i], F[i + 1]].map((v) => rot(v, yaw, pitch));
    const den = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(den) < 1e-12) continue;
    const w1 = ((b[2] - c[2]) * (q[0] - c[0]) + (c[0] - b[0]) * (q[2] - c[2])) / den, w2 = ((c[2] - a[2]) * (q[0] - c[0]) + (a[0] - c[0]) * (q[2] - c[2])) / den, w3 = 1 - w1 - w2;
    const e = incl ? -1e-9 : 1e-9; if (w1 < e || w2 < e || w3 < e) continue;
    if (w1 * a[1] + w2 * b[1] + w3 * c[1] < q[1] - 1e-4) return true;
  }
  return false;
}
// trạng thái mong đợi của một cạnh: 'v' (thấy hết), 'h' (khuất hết), 'm' (một phần)
// tính hai lần: tính và không tính điểm nằm đúng trên biên hình chiếu của mặt; khác nhau thì cạnh trùng hình chiếu với cạnh khác
// (góc nhìn trên / trước / bên) – không xác định, trả null để bỏ qua
function edgeState(a, b, solids, yaw, pitch) {
  const one = (incl) => { let hv = 0, vv = 0; for (let i = 1; i < 60; i++) { const t = i / 60, p = a.map((x, k) => x + (b[k] - x) * t); if (hiddenOracle(p, solids, yaw, pitch, incl)) hv++; else vv++; } return hv && vv ? 'm' : hv ? 'h' : 'v'; };
  const s1 = one(false), s2 = one(true); return s1 === s2 ? s1 : null;
}

(async () => {
  const results = [];
  const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
  const browser = await chromium.launch();
  const srv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(D) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const BASE = 'http://127.0.0.1:' + srv.address().port;
  try {
    const page = await browser.newPage({ viewport: { width: 1300, height: 900 } });
    await page.addInitScript(() => { try { localStorage.setItem('toanpad.ui.expand', '1'); } catch (e) {} });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::') && !m.text().includes('JXG is not defined')) errors.push(m.text()); });
    await page.route('**/*', (r) => (r.request().url().startsWith(BASE) ? r.continue() : r.abort()));
    await page.goto(BASE + '/toanpad.html#hinh-khong-gian');
    await page.evaluate(() => { localStorage.removeItem('toanpad.solid'); localStorage.setItem('phs.lang', '"vi"'); });
    await page.reload(); await page.waitForTimeout(500);
    const run = async (c) => { await page.fill('#solidCmd', c); await page.press('#solidCmd', 'Enter'); await page.waitForTimeout(40); return page.textContent('#solidMsg'); };
    const view = async (v) => { await page.selectOption('#solidView', v); await page.waitForTimeout(30); };
    const svgHTML = () => page.$eval('#solidSvg', (s) => s.innerHTML);

    /* ===== mốc hình của 15 khối có sẵn ===== */
    if (GHI) fs.mkdirSync(FX, { recursive: true });
    let same = 0, diff = [];
    for (const k of KINDS) {
      await page.selectOption('#solidKind', k); await page.waitForTimeout(60);
      for (const v of VIEWS) {
        await view(v); const h = await svgHTML(), f = path.join(FX, k + '-' + v + '.svg');
        if (GHI) fs.writeFileSync(f, h); else if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === h) same++; else diff.push(k + '-' + v);
      }
    }
    // mặt cong (R3.4: hình đứng yên giống hệt bản trước khi có hai mức chất lượng)
    let msame = 0, mdiff = [], mbad = [];
    for (const [k, cmds] of MESH) {
      await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(40);
      for (const c of cmds) { const m = await run(c); if (/Không hiểu|Lỗi|không hợp lệ/i.test(m)) mbad.push(k + ': ' + m); }
      for (const v of ['std', 'top']) {
        await view(v); const h = await svgHTML(), f = path.join(FX, 'mat-' + k + '-' + v + '.svg');
        if (GHI) fs.writeFileSync(f, h); else if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === h) msame++; else mdiff.push(k + '-' + v);
      }
    }
    if (GHI) { console.log('Đã ghi ' + (KINDS.length * VIEWS.length + MESH.length * 2) + ' mốc hình vào ' + FX + (mbad.length ? ' — lệnh lỗi: ' + mbad.join('; ') : '')); return; }
    check('Mặt cong (' + MESH.length + ' hình × 2 góc nhìn): hình đứng yên giống hệt bản trước khi sửa (R3.4)', !mdiff.length && !mbad.length, mdiff.concat(mbad).join(', '));
    check('15 khối có sẵn × 4 góc nhìn: hình SVG giống hệt bản trước khi sửa (R1.6)', !diff.length, diff.join(', '));
    await view('std');

    /* ===== R1: khối tự dựng ===== */
    // vị trí trên hình của điểm tự dựng: chấm tròn .up đứng ngay trước nhãn .upt
    const ptsOnSvg = () => page.$$eval('#solidSvg text:not(.axx)', (L) => { const o = {}; L.forEach((t) => { const c = t.previousElementSibling; if (c && c.tagName === 'circle') o[t.textContent.trim()] = [+c.getAttribute('cx'), +c.getAttribute('cy')]; }); return o; });
    // các đoạn của lớp cls (cả '… h') trên hình
    const segs = (cls) => page.$$eval('#solidSvg line', (L, cls) => L.filter((l) => cls.some((c) => l.classList.contains(c)) && !l.classList.contains('pk')).map((l) => ({ a: [+l.getAttribute('x1'), +l.getAttribute('y1')], b: [+l.getAttribute('x2'), +l.getAttribute('y2')], h: l.classList.contains('h') || l.classList.contains('eh') })), cls);
    // trạng thái của cạnh PQ trên hình: các đoạn nằm trên PQ (sai lệch ≤ 1,5 px)
    function stateOnSvg(P, Q, S) {
      const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy) || 1, on = (p) => Math.abs((p[0] - P[0]) * dy - (p[1] - P[1]) * dx) / L <= 1.5;
      const pr = (p) => ((p[0] - P[0]) * dx + (p[1] - P[1]) * dy) / (L * L);
      const mine = S.filter((s) => on(s.a) && on(s.b) && Math.min(pr(s.a), pr(s.b)) > -0.02 && Math.max(pr(s.a), pr(s.b)) < 1.02);
      const len = (h) => mine.filter((s) => s.h === h).reduce((t, s) => t + Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), 0);
      const hl = len(true), vl = len(false); if (!hl && !vl) return '?';
      return hl > 0.03 * L && vl > 0.03 * L ? 'm' : hl > vl ? 'h' : 'v';
    }
    // vị trí điểm lấy theo chấm tròn đứng ngay trước nhãn
    async function verify(name, solids, coords, edges, angs, cls) {
      let bad = [];
      for (const [vn, yaw, pitch, act] of angs) {
        await act();
        const S = await segs(cls || ['us', 'usf']), lab = await ptsOnSvg();
        const at = (n) => lab[n];
        for (const [p, q] of edges) {
          const P0 = at(p), Q0 = at(q); if (!P0 || !Q0 || Math.hypot(Q0[0] - P0[0], Q0[1] - P0[1]) < 3) continue; // cạnh chiếu thành một điểm
          const exp = edgeState(coords[p], coords[q], solids, yaw, pitch), got = stateOnSvg(P0, Q0, S);
          if (exp && exp !== got) bad.push(vn + ':' + p + q + ' mong đợi ' + exp + ', có ' + got);
        }
      }
      check(name, !bad.length, bad.join('; '));
    }
    // các góc nhìn: 4 góc chọn sẵn và 2 góc kéo chuột từ góc nhìn chuẩn (mỗi điểm ảnh 0,01 rad)
    const box = await page.locator('#solidSvg').boundingBox(), cx = box.x + box.width * 0.93, cy = box.y + box.height * 0.08;
    const dragFromStd = (dx, dy) => async () => { await view('std'); await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + dx, cy + dy, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(30); };
    const ANGS = VIEWS.map((v) => [v, ANG[v][0], ANG[v][1], () => view(v)]).concat([['kéo 1', -2.0 + 0.6, 0.3, dragFromStd(60, 0)], ['kéo 2', -2.0 - 0.9, 0.3 + 0.3, dragFromStd(-90, 30)]]);

    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(60);
    const C1 = { A: [0, 0, 0], B: [4, 0, 0], C: [4, 4, 0], D: [0, 4, 0], S: [2, 2, 4] };
    for (const n of 'ABCDS') await run(n + '=(' + C1[n].join(';') + ')');
    const msg = await run('HinhChop(S, ABCD)');
    check('Dựng hình chóp S.ABCD trên hình trống', /Hình chóp/.test(msg), msg);
    await view('std');
    const pyrH = await page.$$eval('#solidSvg line.h', (L) => L.filter((l) => /\b(us|usf)\b/.test(l.getAttribute('class'))).length);
    check('Ca tái hiện: hình chóp tự dựng có cạnh nét đứt (trước khi sửa: 0)', pyrH > 0, String(pyrH));
    const E1 = [['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D'], ['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']];
    await verify('Hình chóp tự dựng: nét khuất khớp bộ kiểm độc lập ở 6 góc nhìn', [{ pyr: [C1.S, C1.A, C1.B, C1.C, C1.D] }], C1, E1, ANGS);
    await view('std');
    const zH = await page.$$eval('#solidSvg polyline.axl.h', (L) => L.length);
    check('Trục tọa độ đi qua hình chóp: phần bên trong là nét đứt (R1.5)', zH > 0, String(zH));
    await page.uncheck('#solidHidden'); await page.waitForTimeout(40);
    const offH = await page.$$eval('#solidSvg .h', (L) => L.length);
    check('Bỏ chọn Nét đứt: không vẽ phần khuất của khối tự dựng (R1.7)', offH === 0, String(offH));
    await page.check('#solidHidden'); await page.waitForTimeout(40);

    // lăng trụ tự dựng
    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(60);
    const C2 = { A: [0, 0, 0], B: [4, 0, 0], C: [1, 3, 0] };
    for (const n of 'ABC') await run(n + '=(' + C2[n].join(';') + ')');
    const m2 = await run('LangTru(ABC, 3)');
    check('Dựng lăng trụ ABC với chiều cao 3', /Lăng trụ/.test(m2), m2);
    const top = await page.$$eval('#solidSvg text', (L) => L.map((t) => t.textContent.trim()).filter((s) => /′/.test(s)));
    const C2b = Object.assign({}, C2); ['A', 'B', 'C'].forEach((n) => { C2b[n + '′'] = [C2[n][0], C2[n][1], 3]; });
    check('Lăng trụ có ba đỉnh trên A′, B′, C′', ['A′', 'B′', 'C′'].every((n) => top.includes(n)), top.join(','));
    const E2 = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A′', 'B′'], ['B′', 'C′'], ['C′', 'A′'], ['A', 'A′'], ['B', 'B′'], ['C', 'C′']];
    await verify('Lăng trụ tự dựng: nét khuất khớp bộ kiểm độc lập ở 6 góc nhìn', [{ pr: [C2.A, C2.B, C2.C], top: [C2b['A′'], C2b['B′'], C2b['C′']] }], C2b, E2, ANGS);

    // hai khối chồng nhau: chóp đứng trước lăng trụ
    const C3 = { P: [6, -6, 0], Q: [9, -6, 0], R: [7, -3, 0], T: [7, -5, 6] };
    for (const n of 'PQRT') await run(n + '=(' + C3[n].join(';') + ')');
    await run('HinhChop(T, PQR)');
    const all3 = Object.assign({}, C2b, C3), sol3 = [{ pr: [C2.A, C2.B, C2.C], top: [C2b['A′'], C2b['B′'], C2b['C′']] }, { pyr: [C3.T, C3.P, C3.Q, C3.R] }];
    await verify('Hai khối tự dựng: cạnh bị khối kia che là nét đứt', sol3, all3, E2.concat([['T', 'P'], ['T', 'Q'], ['T', 'R'], ['P', 'Q'], ['Q', 'R'], ['R', 'P']]), ANGS.slice(0, 1).concat(ANGS.slice(4)));

    // đáy lõm, khối suy biến
    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(60);
    const C4 = { A: [0, 0, 0], B: [4, 0, 0], C: [1, 1, 0], D: [0, 4, 0], S: [1, 1, 4] };
    for (const n of 'ABCDS') await run(n + '=(' + C4[n].join(';') + ')');
    await run('HinhChop(S, ABCD)');
    await verify('Hình chóp đáy lõm: nét khuất khớp bộ kiểm độc lập', [{ pyr: [C4.S, C4.A, C4.B, C4.C, C4.D] }], C4, E1, ANGS);
    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(60);
    for (const c of ['A=(0;0;0)', 'B=(2;0;0)', 'C=(4;0;0)', 'S=(1;3;2)', 'HinhChop(S, ABC)', 'M=(1;1;-3)', 'N=(1;1;5)', 'DoanThang(M, N)']) await run(c);
    const degH = await page.$$eval('#solidSvg line.h', (L) => L.length);
    check('Đáy thẳng hàng (khối suy biến): không cạnh nào bị coi là khuất (R1.4)', degH === 0, String(degH));

    // ẩn khối thì khối thôi che; lưu – mở lại
    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(60);
    for (const n of 'ABCDS') await run(n + '=(' + C1[n].join(';') + ')');
    await run('HinhChop(S, ABCD)'); await run('M=(2;2;-2)'); await run('N=(2;2;6)'); await run('DoanThang(M, N)');
    await view('std');
    const lineMN = async () => { const lab = await ptsOnSvg(); if (!lab.M || !lab.N) return -1; const f = await flipsOnSvg(lab.M, lab.N); return f.pieces.filter((x) => x.h).length; };
    const norm = (h) => h.replace(/ sel"/g, '"').replace(/<line class="[^"]* pk"[^>]*><\/line>/g, ''); // đối tượng đang chọn (điểm, đường bấm chọn pk) không lưu khi tải lại
    const before = norm(await svgHTML()), hMN = await lineMN();
    check('Đoạn MN xuyên qua hình chóp: phần trong khối là nét đứt (R1.6)', hMN > 0, String(hMN));
    // ẩn khối thì khối thôi che; Hoàn tác; TPDE.getScene / setScene (hình đưa vào Soạn đề)
    await page.locator('#solidList .gobj', { hasText: 'Hình chóp' }).locator('[data-eye]').click(); await page.waitForTimeout(40);
    check('Ẩn hình chóp trong danh sách: đoạn MN thôi có nét đứt (R1 mục 8)', (await lineMN()) === 0, String(await lineMN()));
    await page.click('#solidUndo'); await page.waitForTimeout(40);
    check('Hoàn tác: hình chóp hiện lại và che đoạn MN như trước', norm(await svgHTML()) === before);
    const scene = await page.evaluate(() => window.TPDE && TPDE.getScene());
    await page.selectOption('#solidKind', 'cube'); await page.waitForTimeout(40);
    await page.evaluate((sc) => TPDE.setScene(sc), scene); await page.waitForTimeout(80); await view('std');
    check('TPDE.getScene → setScene: hình giống hệt (hình đưa vào Soạn đề)', !!scene && norm(await svgHTML()) === before);
    await page.reload(); await page.waitForTimeout(600); await view('std');
    const after = norm(await svgHTML()); if (after !== before) { let i = 0; while (before[i] === after[i]) i++; console.log('   khác từ: ' + before.slice(i - 80, i + 80) + '\n   ⇄ ' + after.slice(i - 80, i + 80)); }
    check('Tải lại trang: hình giống hệt trước khi tải lại (trừ điểm đang chọn)', after === before);
    const tSel = async () => { const t0 = await page.evaluate(() => { const s = document.querySelector('#solidView'), T = performance.now(); for (let i = 0; i < 20; i++) { s.value = i % 2 ? 'top' : 'std'; s.dispatchEvent(new Event('change')); } return (performance.now() - T) / 20; }); return t0; };
    for (const c of ['E=(6;0;0)', 'F=(9;0;0)', 'G=(8;3;0)', 'LangTru(EFG, 2)', 'H=(0;-6;0)', 'I=(3;-6;0)', 'J=(1;-3;0)', 'K=(1;-5;3)', 'HinhChop(K, HIJ)']) await run(c);
    const ms = await tSel();
    console.log('   (3 khối tự dựng: ' + ms.toFixed(2) + ' ms mỗi lần vẽ)');
    check('Tốc độ: 3 khối tự dựng vẽ dưới 6 ms mỗi lần (R1 mục 9)', ms < 6, ms.toFixed(2));


    /* ===== Phiên bản 118: Q1 (khối tự dựng che cạnh khối có sẵn) và khối tròn có sẵn trong suốt với khối nội tiếp ===== */
    {
      const BX = { A: [0, 0, 0], B: [4, 0, 0], C: [4, 3, 0], D: [0, 3, 0], 'A′': [0, 0, 2.5], 'B′': [4, 0, 2.5], 'C′': [4, 3, 2.5], 'D′': [0, 3, 2.5] };
      const boxS = { pr: [BX.A, BX.B, BX.C, BX.D], top: [BX['A′'], BX['B′'], BX['C′'], BX['D′']] };
      const ANG3 = ANGS.slice(0, 1).concat(ANGS.slice(4));
      const EB = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A′', 'B′'], ['B′', 'C′'], ['C′', 'D′'], ['D′', 'A′'], ['A', 'A′'], ['B', 'B′'], ['C', 'C′'], ['D', 'D′']];
      // mái nhà: hình chóp tự dựng trên mặt trên của hình hộp có sẵn
      await page.selectOption('#solidKind', 'box'); await page.waitForTimeout(60);
      const RF = { E: [0, 0, 2.5], F: [4, 0, 2.5], G: [4, 3, 2.5], H: [0, 3, 2.5], S: [2, 1.5, 5] };
      for (const n of 'EFGHS') await run(n + '=(' + RF[n].join(';') + ')');
      const mr = await run('HinhChop(S, EFGH)');
      check('Q1: dựng mái hình chóp trên hình hộp có sẵn', /Hình chóp/.test(mr), mr);
      const solR = [boxS, { pyr: [RF.S, RF.E, RF.F, RF.G, RF.H] }];
      await verify('Q1: cạnh hình hộp có sẵn bị mái che là nét đứt, khớp bộ kiểm độc lập (góc nhìn chuẩn và 2 góc kéo – ở góc nhìn trên / trước / bên cạnh trước và sau của hộp chiếu trùng nhau)', solR, BX, EB, ANG3, ['e', 'eh']);
      await verify('Q1: cạnh mái (hình chóp tự dựng) khớp bộ kiểm độc lập ở 6 góc nhìn', solR, RF, [['S', 'E'], ['S', 'F'], ['S', 'G'], ['S', 'H']], ANGS);
      // lăng trụ tự dựng đứng trước hình hộp có sẵn
      await page.selectOption('#solidKind', 'box'); await page.waitForTimeout(60);
      const LT = { E: [1, -3, 0], F: [3, -3, 0], G: [2, -1.5, 0] };
      for (const n of 'EFG') await run(n + '=(' + LT[n].join(';') + ')');
      await run('LangTru(EFG, 4)');
      const LTb = Object.assign({}, LT); 'EFG'.split('').forEach((n) => { LTb[n + '′'] = [LT[n][0], LT[n][1], 4]; });
      const solL = [boxS, { pr: [LT.E, LT.F, LT.G], top: [LTb['E′'], LTb['F′'], LTb['G′']] }];
      await verify('Q1: lăng trụ tự dựng đứng trước hình hộp có sẵn: cạnh hộp bị che là nét đứt (3 góc nhìn)', solL, BX, EB, ANG3, ['e', 'eh']);
      await page.uncheck('#solidHidden'); await page.waitForTimeout(40);
      const offQ = await page.$$eval('#solidSvg .h, #solidSvg .eh', (L) => L.length);
      check('Q1: bỏ chọn Nét đứt thì không vẽ phần cạnh hộp bị che', offQ === 0, String(offQ));
      await page.check('#solidHidden'); await page.waitForTimeout(40);
      // khối tròn có sẵn coi như trong suốt với hình chóp, lăng trụ tự dựng nội tiếp
      await page.selectOption('#solidKind', 'sph'); await page.waitForTimeout(60);
      const IN = { S: [0, 0, 2.5], E: [-1.5, -1.5, -1], F: [1.5, -1.5, -1], G: [1.5, 1.5, -1], H: [-1.5, 1.5, -1] };
      for (const n of 'EFGHS') await run(n + '=(' + IN[n].join(';') + ')');
      await run('HinhChop(S, EFGH)');
      const EIN = [['S', 'E'], ['S', 'F'], ['S', 'G'], ['S', 'H'], ['E', 'F'], ['F', 'G'], ['G', 'H'], ['H', 'E']];
      await verify('Khối cầu có sẵn: hình chóp nội tiếp giữ nét khuất của chính nó (6 góc nhìn)', [{ pyr: [IN.S, IN.E, IN.F, IN.G, IN.H] }], IN, EIN, ANGS);
      await view('std');
      const sphSame = await page.$$eval('#solidSvg line', (L) => L.filter((l) => (l.classList.contains('us') || l.classList.contains('usf')) && !l.classList.contains('pk')).map((l) => l.getAttribute('class')).sort().join());
      await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(60);
      for (const n of 'EFGHS') await run(n + '=(' + IN[n].join(';') + ')');
      await run('HinhChop(S, EFGH)'); await run('O=(0;0;0)'); await run('MatCau(O, 3)'); await view('std');
      const freeSame = await page.$$eval('#solidSvg line', (L) => L.filter((l) => (l.classList.contains('us') || l.classList.contains('usf')) && !l.classList.contains('pk')).map((l) => l.getAttribute('class')).sort().join());
      check('Khối cầu có sẵn và mặt cầu tự dựng: cạnh hình chóp nội tiếp vẽ như nhau', sphSame === freeSame, sphSame + ' ⇄ ' + freeSame);
      await page.selectOption('#solidKind', 'cyl'); await page.waitForTimeout(60);
      const CY = { E: [-1, -1, 0.5], F: [1.5, -0.5, 0.5], G: [0, 1.5, 0.5] };
      for (const n of 'EFG') await run(n + '=(' + CY[n].join(';') + ')');
      await run('LangTru(EFG, 3)');
      const CYb = Object.assign({}, CY); 'EFG'.split('').forEach((n) => { CYb[n + '′'] = [CY[n][0], CY[n][1], 3.5]; });
      await verify('Khối trụ có sẵn: lăng trụ nội tiếp giữ nét khuất của chính nó (6 góc nhìn)', [{ pr: [CY.E, CY.F, CY.G], top: [CYb['E′'], CYb['F′'], CYb['G′']] }], CYb, E2.map(([p, q]) => [p.replace('A', 'E').replace('B', 'F').replace('C', 'G'), q.replace('A', 'E').replace('B', 'F').replace('C', 'G')]), ANGS);
      // đoạn thẳng nằm trong khối tròn có sẵn vẫn là nét đứt
      await page.selectOption('#solidKind', 'sph'); await page.waitForTimeout(60);
      for (const c of ['M=(-1;0;0)', 'N=(1;1;1)', 'DoanThang(M, N)']) await run(c);
      await view('std');
      const segIn = await page.$$eval('#solidSvg line', (L) => L.filter((l) => l.classList.contains('us') && !l.classList.contains('pk')).map((l) => l.classList.contains('h')));
      check('Đoạn thẳng nằm trong khối cầu có sẵn vẫn là nét đứt', segIn.length > 0 && segIn.every((x) => x), JSON.stringify(segIn));
    }

    /* ===== R2: chỗ chuyển nét liền → nét đứt ===== */
    // chỗ chuyển mong đợi trên đoạn MN: lấy mẫu dày theo bộ kiểm độc lập rồi chia đôi; trả tham số t
    const flips = (hid, n = 1500) => { const T = []; let prev = hid(0.5 / n);
      for (let i = 1; i < n; i++) { const t = (i + 0.5) / n, h = hid(t); if (h !== prev) { let lo = t - 1 / n, hi = t; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (hid(m) === prev) lo = m; else hi = m; } T.push((lo + hi) / 2); prev = h; } }
      return T; };
    // chỗ chuyển trên hình: các đoạn nằm trên MN, sắp theo tham số, chỗ hai đoạn kề nhau khác kiểu nét
    async function flipsOnSvg(P, Q) {
      const S = await segs(['us', 'usl']), dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy), on = (p) => Math.abs((p[0] - P[0]) * dy - (p[1] - P[1]) * dx) / L <= 1.5;
      const pr = (p) => ((p[0] - P[0]) * dx + (p[1] - P[1]) * dy) / (L * L);
      const mine = S.filter((s) => on(s.a) && on(s.b)).map((s) => { const a = pr(s.a), b = pr(s.b); return { t0: Math.min(a, b), t1: Math.max(a, b), h: s.h }; }).filter((s) => s.t0 > -0.02 && s.t1 < 1.02).sort((u, v) => u.t0 - v.t0);
      const T = []; for (let i = 1; i < mine.length; i++) if (mine[i].h !== mine[i - 1].h) T.push((mine[i].t0 + mine[i - 1].t1) / 2);
      return { T: T, L: L, pieces: mine };
    }
    const lerpP = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t);
    async function r2check(name, kind, setup, solids, M, N, angs, tol) {
      if (kind) { await page.selectOption('#solidKind', kind); await page.waitForTimeout(60); }
      for (const c of setup.concat(['M=(' + M.join(';') + ')', 'N=(' + N.join(';') + ')', 'DoanThang(M, N)'])) await run(c);
      let bad = [], worst = 0, n = 0;
      for (const [vn, yaw, pitch, act] of angs) {
        await act();
        const lab = await ptsOnSvg(), P = lab.M, Q = lab.N; if (!P || !Q) { bad.push(vn + ': không thấy M, N'); continue; }
        const hidS = (t) => typeof solids === 'function' ? solids(lerpP(M, N, t), yaw, pitch) : hiddenOracle(lerpP(M, N, t), solids, yaw, pitch, false);
        const hidI = (t) => typeof solids === 'function' ? hidS(t) : hiddenOracle(lerpP(M, N, t), solids, yaw, pitch, true);
        const e1 = flips(hidS), e2 = flips(hidI); if (e1.length !== e2.length) continue; // đoạn đi qua đúng cạnh của hình chiếu: bỏ qua
        const got = await flipsOnSvg(P, Q);
        if (got.T.length !== e1.length) { bad.push(vn + ': ' + got.T.length + ' chỗ chuyển, mong đợi ' + e1.length); continue; }
        e1.forEach((t, i) => { const d = Math.abs(t - got.T[i]) * got.L; worst = Math.max(worst, d); n++; if (d > tol) bad.push(vn + ': lệch ' + d.toFixed(2) + ' px'); });
      }
      check(name + ' (' + n + ' chỗ chuyển, lệch nhiều nhất ' + worst.toFixed(2) + ' px)', !bad.length && n > 0, bad.join('; ') || 'không có chỗ chuyển nào');
    }
    const pyrP = { pyr: [[0, 0, 4], [-2, -2, 0], [2, -2, 0], [2, 2, 0], [-2, 2, 0]] };
    const boxP = { pr: [[0, 0, 0], [4, 0, 0], [4, 3, 0], [0, 3, 0]], top: [[0, 0, 2.5], [4, 0, 2.5], [4, 3, 2.5], [0, 3, 2.5]] };
    const k3 = 2 * Math.sqrt(3), prP = { pr: [[0, 0, 0], [4, 0, 0], [2, k3, 0]], top: [[0, 0, 4], [4, 0, 4], [2, k3, 4]] };
    await r2check('R2: chóp tứ giác đều có sẵn – đoạn xuyên khối, chỗ chuyển lệch ≤ 1 px ở 6 góc nhìn', 'pyr', [], [pyrP], [-3, -1, 1], [3, 1.5, 2.2], ANGS, 1);
    await r2check('R2: hình hộp có sẵn – chỗ chuyển lệch ≤ 1 px ở 6 góc nhìn', 'box', [], [boxP], [-1, 1, 0.5], [5, 2.2, 2], ANGS, 1);
    await r2check('R2: lăng trụ tam giác đều có sẵn – chỗ chuyển lệch ≤ 1 px ở 6 góc nhìn', 'prism', [], [prP], [-1, 1, 1], [5, 1.5, 3], ANGS, 1);
    await r2check('R2: hình chóp tự dựng – chỗ chuyển lệch ≤ 1 px ở 6 góc nhìn', 'free', 'ABCDS'.split('').map((n) => n + '=(' + C1[n].join(';') + ')').concat(['HinhChop(S, ABCD)']), [{ pyr: [C1.S, C1.A, C1.B, C1.C, C1.D] }], [-1, 1, 1], [5, 2.5, 2], ANGS, 1);
    await r2check('R2: lăng trụ tự dựng – chỗ chuyển lệch ≤ 1 px ở 6 góc nhìn', 'free', ['A=(0;0;0)', 'B=(4;0;0)', 'C=(1;3;0)', 'LangTru(ABC, 3)'], [{ pr: [C2.A, C2.B, C2.C], top: [C2b['A′'], C2b['B′'], C2b['C′']] }], [-1, 0.5, 1], [5, 1.5, 2.5], ANGS, 1);

    // đoạn khuất ngắn: đoạn nằm sau đỉnh chóp, bị che khoảng 6 px (cách cũ, 28 khúc trên đoạn dài khoảng 300 px, có thể bỏ sót)
    {
      const [yaw, pitch] = ANG.std, W = (v) => rot(v, yaw, pitch), dw = [W([1, 0, 0])[1], W([0, 1, 0])[1], W([0, 0, 1])[1]], uw = [W([1, 0, 0])[2], W([0, 1, 0])[2], W([0, 0, 1])[2]], rw = [W([1, 0, 0])[0], W([0, 1, 0])[0], W([0, 0, 1])[0]];
      const S0 = pyrP.pyr[0], mk = (dl) => { const c = S0.map((x, k) => x - uw[k] * dl + dw[k] * 2); return [c.map((x, k) => x - rw[k] * 4), c.map((x, k) => x + rw[k] * 4)]; };
      await page.selectOption('#solidKind', 'pyr'); await page.waitForTimeout(60); await view('std');
      const L0 = await ptsOnSvg(), kpx = Math.hypot(L0.A[0] - L0.B[0], L0.A[1] - L0.B[1]) / Math.hypot(...[0, 2].map((i) => W([-2, -2, 0])[i] - W([2, -2, 0])[i]));
      // chọn độ sâu dưới đỉnh để phần bị che dài 6 px trên hình (theo bộ kiểm độc lập)
      let dl = 0.05, M6, N6; for (let i = 0; i < 200; i++) { [M6, N6] = mk(dl); const T = flips((t) => hiddenOracle(lerpP(M6, N6, t), [pyrP], yaw, pitch, false), 4000); if (T.length === 2 && (T[1] - T[0]) * 8 * kpx >= 6) break; dl += 0.005; }
      for (const c of ['M=(' + M6.map((v) => v.toFixed(4)).join(';') + ')', 'N=(' + N6.map((v) => v.toFixed(4)).join(';') + ')', 'DoanThang(M, N)']) await run(c);
      await view('std');
      const lab = await ptsOnSvg(), got = await flipsOnSvg(lab.M, lab.N), T = flips((t) => hiddenOracle(lerpP(M6, N6, t), [pyrP], yaw, pitch, false), 4000);
      const want = (T[1] - T[0]) * got.L, hp = got.pieces.filter((p) => p.h).reduce((s, p) => s + (p.t1 - p.t0) * got.L, 0);
      check('R2: đoạn có phần khuất ngắn (' + want.toFixed(1) + ' px trên đoạn ' + got.L.toFixed(0) + ' px) được vẽ nét đứt đúng độ dài ±1 px', want > 5 && want < 8 && Math.abs(hp - want) <= 1, 'nét đứt ' + hp.toFixed(2) + ' px');
    }

    // mặt cong: khối tròn xoay (hình trụ quanh Ox) và cắt hình trụ – đoạn nằm sau khối, cắt đường viền ngoài trên hình
    const cylHid = (k, lo, hi, r) => (p, yaw, pitch) => { // tia về phía người nhìn có cắt hình trụ trục k (tâm trên trục tọa độ), lo ≤ t ≤ hi, bán kính r
      const W = (v) => rot(v, yaw, pitch), v = [0, 1, 2].map((i) => -W([0, 1, 2].map((j) => (j === i ? 1 : 0)))[1]);
      let s0 = 1e-6, s1 = 1e9; if (Math.abs(v[k]) < 1e-12) { if (p[k] < lo || p[k] > hi) return false; } else { let a = (lo - p[k]) / v[k], b = (hi - p[k]) / v[k]; if (a > b) [a, b] = [b, a]; s0 = Math.max(s0, a); s1 = Math.min(s1, b); }
      const o = [0, 1, 2].filter((i) => i !== k), A = v[o[0]] ** 2 + v[o[1]] ** 2, B = 2 * (p[o[0]] * v[o[0]] + p[o[1]] * v[o[1]]), C = p[o[0]] ** 2 + p[o[1]] ** 2 - r * r;
      if (A < 1e-12) { if (C > 0) return false; } else { const D = B * B - 4 * A * C; if (D <= 0) return false; const q = Math.sqrt(D); s0 = Math.max(s0, (-B - q) / (2 * A)); s1 = Math.min(s1, (-B + q) / (2 * A)); }
      return s0 < s1 - 1e-6; };
    const behind = (c, len) => { const [yaw, pitch] = ANG.std, W = (v) => rot(v, yaw, pitch), dw = [W([1, 0, 0])[1], W([0, 1, 0])[1], W([0, 0, 1])[1]], uw = [W([1, 0, 0])[2], W([0, 1, 0])[2], W([0, 0, 1])[2]], rw = [W([1, 0, 0])[0], W([0, 1, 0])[0], W([0, 0, 1])[0]];
      const m = c.map((x, k) => x + dw[k] * 3); return [m.map((x, k) => +(x - uw[k] * len + rw[k] * 0.4).toFixed(4)), m.map((x, k) => +(x + uw[k] * len - rw[k] * 0.3).toFixed(4))]; };
    const STD = ANGS.slice(0, 1);
    { const [M7, N7] = behind([2, 0, 0], 2.2); await r2check('R2: khối tròn xoay (bộ đệm độ sâu) – chỗ chuyển lệch ≤ 3 px', 'free', ['TronXoay(1, 0, 4)'], cylHid(0, 0, 4, 1), M7, N7, STD, 3); }
    { const [M8, N8] = behind([0, 0, 0.5], 3.5); await r2check('R2: cắt hình trụ (bộ đệm độ sâu) – chỗ chuyển lệch ≤ 3 px', 'free', ['CatKhoi(tru(2, 4), z = 1)'], cylHid(2, 0, 1, 2), M8, N8, STD, 3); }

    /* ===== R3: hai mức chất lượng khi kéo xoay, tự xoay ===== */
    {
      await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(40);
      const cnt = () => page.$eval('#solidSvg', (s) => s.querySelectorAll('*').length);
      // kéo xoay bằng sự kiện con trỏ (đo trong trang: mỗi lần di chuyển vẽ lại đồng bộ)
      const dragMs = (n) => page.evaluate((n) => { const s = document.querySelector('#solidSvg'), r = s.getBoundingClientRect(), x = r.left + r.width * 0.93, y = r.top + r.height * 0.08, o = { bubbles: true, pointerId: 7, isPrimary: true };
        s.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ clientX: x, clientY: y }, o))); const T = []; for (let i = 1; i <= n; i++) { const t = performance.now(); s.dispatchEvent(new PointerEvent('pointermove', Object.assign({ clientX: x + i * 3, clientY: y }, o))); T.push(performance.now() - t); }
        const nEl = s.querySelectorAll('*').length; s.dispatchEvent(new PointerEvent('pointerup', Object.assign({ clientX: x + n * 3, clientY: y }, o))); T.sort((a, b) => a - b); return { ms: T[Math.floor(T.length / 2)], nEl: nEl }; }, n);
      const fullMs = () => page.evaluate(() => { const c = document.querySelector('#solidHidden'), T = []; for (let i = 0; i < 8; i++) { const t = performance.now(); c.dispatchEvent(new Event('change')); T.push(performance.now() - t); } T.sort((a, b) => a - b); return T[4]; });
      await run('TronXoay(1 + x/4, 0, 4)'); await view('std');
      const f1 = await fullMs(), n1 = await cnt(), d1 = await dragMs(20);
      await run('TronXoay(sin(x) + 2, 0, 6, y = 0)'); await run('c = BeMat(cos(u)*(3+cos(v)), sin(u)*(3+cos(v)), sin(v), u, 0, 2π, v, 0, 2π)'); await view('std');
      const f3 = await fullMs(), d3 = await dragMs(20);
      console.log('   (đủ mật độ / đang kéo: 1 khối tròn xoay ' + f1.toFixed(1) + ' / ' + d1.ms.toFixed(1) + ' ms; 2 khối + mặt tham số ' + f3.toFixed(1) + ' / ' + d3.ms.toFixed(1) + ' ms)');
      check('R3: đang kéo, 1 khối tròn xoay vẽ không quá 10 ms (lưới thưa: ' + d1.nEl + ' phần tử, đủ mật độ ' + n1 + ')', d1.ms <= 10 && d1.nEl < n1 * 0.6, d1.ms.toFixed(1) + ' ms');
      check('R3: đang kéo, 2 khối tròn xoay + mặt tham số vẽ không quá 25 ms', d3.ms <= 25, d3.ms.toFixed(1) + ' ms');
      // thả chuột: sau 200 ms đủ mật độ, giống hệt hình vẽ lại đủ mật độ ở cùng góc nhìn
      await dragMs(10); await page.waitForTimeout(200);
      const afterDrag = await svgHTML();
      await page.evaluate(() => document.querySelector('#solidHidden').dispatchEvent(new Event('change')));
      check('R3: thả chuột 200 ms thì hình đủ mật độ, giống hệt hình vẽ lại ở cùng góc nhìn', afterDrag === await svgHTML());
      // Tải SVG ngay khi đang kéo (trong 120 ms sau lần di chuyển cuối)
      const dl = await page.evaluate(async () => { let blob = null; const cu = URL.createObjectURL; URL.createObjectURL = (b) => { blob = b; return cu.call(URL, b); }; const ck = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {};
        const s = document.querySelector('#solidSvg'), r = s.getBoundingClientRect(), x = r.left + r.width * 0.93, y = r.top + r.height * 0.08, o = { bubbles: true, pointerId: 8, isPrimary: true };
        s.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ clientX: x, clientY: y }, o))); for (let i = 1; i <= 5; i++) s.dispatchEvent(new PointerEvent('pointermove', Object.assign({ clientX: x + i * 3, clientY: y }, o)));
        const during = s.querySelectorAll('*').length; window.TPDownload('solid', 'svg', true); const after = s.querySelectorAll('*').length; s.dispatchEvent(new PointerEvent('pointerup', Object.assign({ clientX: x + 15, clientY: y }, o)));
        URL.createObjectURL = cu; HTMLAnchorElement.prototype.click = ck; const txt = blob ? await blob.text() : ''; return { during: during, after: after, inFile: (txt.match(/<(line|polygon|polyline|path|circle|text)\b/g) || []).length }; });
      await page.waitForTimeout(200); const full = await cnt();
      check('R3: Tải SVG khi đang kéo vẫn được hình đủ mật độ (' + dl.inFile + ' nét trong tệp, đang kéo ' + dl.during + ', đủ ' + full + ')', dl.during < full * 0.6 && dl.after === full && dl.inFile > full * 0.9, JSON.stringify(dl));
      // tự xoay: đếm lần gọi requestAnimationFrame
      await page.evaluate(() => { window.__raf = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { window.__raf++; return r.call(window, f); }; });
      const rafIn = async (ms) => { await page.evaluate(() => { window.__raf = 0; }); await page.waitForTimeout(ms); return page.evaluate(() => window.__raf); };
      await page.check('#solidSpin'); const spinning = await rafIn(400), nSpin = await cnt();
      await page.uncheck('#solidSpin'); await page.waitForTimeout(250); const nStop = await cnt(), hStop = await svgHTML(), idle = await rafIn(1000);
      await page.evaluate(() => document.querySelector('#solidHidden').dispatchEvent(new Event('change'))); const sameStop = hStop === await svgHTML();
      check('R3: tự xoay dùng lưới thưa (' + nSpin + ' phần tử), tắt thì vẽ lại đủ mật độ (' + nStop + ')', spinning > 5 && nSpin < nStop * 0.6 && sameStop, spinning + ' khung, giống hình vẽ lại: ' + sameStop);
      check('R3: tắt Tự xoay: sau 1 giây không còn khung hình nào được yêu cầu', idle === 0, idle + ' lần');
      await page.check('#solidSpin'); const again = await rafIn(300);
      await page.click('#t-graph'); await page.waitForTimeout(100); const away = await rafIn(1000);
      await page.click('#t-solid'); const back = await rafIn(300);
      await page.uncheck('#solidSpin'); await page.waitForTimeout(200);
      check('R3: bật lại thì chạy tiếp; rời thẻ Hình không gian thì dừng, quay lại thì chạy tiếp', again > 5 && away === 0 && back > 5, again + ' / ' + away + ' / ' + back);
    }

    check('Không có lỗi JavaScript', !errors.length, errors.slice(0, 3).join(' | '));
  } finally { await browser.close(); srv.close(); }
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} đạt`); process.exit(ok === results.length ? 0 : 1);
})();
