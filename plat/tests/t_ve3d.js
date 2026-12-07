// Kiểm thử sửa lỗi vẽ 3D (docs/ve-3d/SPEC.md) – ToánPad, Hình không gian.
// R1: hình chóp, lăng trụ tự dựng có nét khuất; đối chiếu với bộ kiểm độc lập (bắn tia về phía người nhìn);
// 15 khối có sẵn giữ nguyên hình (so với tests/fixtures/ve3d-svg, ghi bằng bản trước khi sửa).
// Chạy trong plat sau python3 build.py:   node tests/t_ve3d.js
// Ghi lại mốc hình của khối có sẵn (chỉ khi cố ý đổi hình):   node tests/t_ve3d.js --ghi
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const D = path.resolve('dist'), FX = path.resolve('tests/fixtures/ve3d-svg');
const GHI = process.argv.includes('--ghi');
const KINDS = ['box', 'cube', 'pyr', 'pyr3', 'pyrSA4', 'pyrSA3', 'prism', 'prism6', 'tet', 'oct', 'frustum', 'cone', 'cyl', 'sph', 'free'];
const VIEWS = ['std', 'top', 'front', 'side'];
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
    if (GHI) { console.log('Đã ghi ' + KINDS.length * VIEWS.length + ' mốc hình vào ' + FX); return; }
    check('15 khối có sẵn × 4 góc nhìn: hình SVG giống hệt bản trước khi sửa (R1.6)', !diff.length, diff.join(', '));
    await view('std');

    /* ===== R1: khối tự dựng ===== */
    // vị trí trên hình của điểm tự dựng: chấm tròn .up đứng ngay trước nhãn .upt
    const ptsOnSvg = () => page.$$eval('#solidSvg text.upt', (L) => { const o = {}; L.forEach((t) => { const c = t.previousElementSibling; if (c && c.tagName === 'circle') o[t.textContent.trim()] = [+c.getAttribute('cx'), +c.getAttribute('cy')]; }); return o; });
    // các đoạn của lớp cls (cả '… h') trên hình
    const segs = (cls) => page.$$eval('#solidSvg line', (L, cls) => L.filter((l) => cls.some((c) => l.classList.contains(c)) && !l.classList.contains('pk')).map((l) => ({ a: [+l.getAttribute('x1'), +l.getAttribute('y1')], b: [+l.getAttribute('x2'), +l.getAttribute('y2')], h: l.classList.contains('h') })), cls);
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
    async function verify(name, solids, coords, edges, angs) {
      let bad = [];
      for (const [vn, yaw, pitch, act] of angs) {
        await act();
        const S = await segs(['us', 'usf']), lab = await ptsOnSvg();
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
    for (const c of ['A=(0;0;0)', 'B=(2;0;0)', 'C=(4;0;0)', 'S=(1;3;2)', 'HinhChop(S, ABC)', 'M=(1;1;-3)', 'N=(1;1;5)', 'MN']) await run(c);
    const degH = await page.$$eval('#solidSvg line.h', (L) => L.length);
    check('Đáy thẳng hàng (khối suy biến): không cạnh nào bị coi là khuất (R1.4)', degH === 0, String(degH));

    // ẩn khối thì khối thôi che; lưu – mở lại
    await page.selectOption('#solidKind', 'free'); await page.waitForTimeout(60);
    for (const n of 'ABCDS') await run(n + '=(' + C1[n].join(';') + ')');
    await run('HinhChop(S, ABCD)'); await run('M=(2;2;-2)'); await run('N=(2;2;6)'); await run('MN');
    await view('std');
    const lineMN = async () => page.$$eval('#solidSvg line.us, #solidSvg line.usl', (L) => L.filter((l) => l.classList.contains('h')).length);
    const norm = (h) => h.replace(/ sel"/g, '"'); // điểm đang chọn không lưu khi tải lại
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

    check('Không có lỗi JavaScript', !errors.length, errors.slice(0, 3).join(' | '));
  } finally { await browser.close(); srv.close(); }
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} đạt`); process.exit(ok === results.length ? 0 : 1);
})();
