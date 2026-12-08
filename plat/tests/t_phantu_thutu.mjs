// R4 của docs/ve-3d/SPEC.md – điều tra thứ tự vẽ xa → gần của Cấu trúc phân tử (phantu/render.js).
// Chạy đúng mã render.js với một canvas giả ghi lại từng nét (đĩa của nguyên tử, nét của nửa liên kết),
// rồi tô từng điểm ảnh hai lần:
//   – theo thứ tự trang vẽ (nét vẽ sau cùng phủ điểm ảnh là "chủ" của điểm đó);
//   – theo độ sâu thật (mặt cầu, ống trụ: phần gần người nhìn nhất là chủ).
// Điểm ảnh có hai chủ khác nhau là vẽ sai thứ tự. Chia hai loại:
//   – "chỗ nối": hai phần liền nhau trong mô hình – nguyên tử và liên kết của nó, hai nửa liên kết gặp nhau ở một nguyên tử,
//     hai quả cầu của hai nguyên tử liên kết với nhau (kiểu đặc: hai quả cầu lồng vào nhau, trang vẽ trọn quả gần hơn);
//   – "cầu lồng nhau": hai quả cầu không liên kết nhưng cắt nhau trong không gian (chủ yếu kiểu đặc) – trang vẽ trọn quả có tâm gần hơn;
//   – "chồng nhau": hai phần không liền nhau (vd. nửa liên kết dài đi qua phía trước một nguyên tử ở xa) – đây là lỗi R4 nêu.
// Ngưỡng sửa (R4.2): "chồng nhau" vượt 0,5 % diện tích phân tử trên hình.
// Chạy trong thư mục plat:  node tests/t_phantu_thutu.mjs [--json out.json] [--k mã] [--sua]
//   --sua: đo với bản sửa thử (mỗi nửa liên kết chia 2 khúc khi sắp thứ tự) – chỉ để so, không đổi mã.
import fs from 'node:fs';
import vm from 'node:vm';

const args = process.argv.slice(2), arg = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const W = 400, H = 400, LIM = 0.005;
const ctx = { console, Math, JSON, Object, Array, Number, String, Set, Map, isFinite };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['data.js', 'model.js', 'geom.js', 'lib_data.js', 'lib.js']) vm.runInContext(fs.readFileSync('modules/phantu/' + f, 'utf8'), ctx, { filename: f });
ctx.requestAnimationFrame = () => 0; ctx.devicePixelRatio = 1; ctx.getComputedStyle = () => ({ getPropertyValue: () => '' });
vm.runInContext(fs.readFileSync('modules/phantu/render.js', 'utf8'), ctx, { filename: 'render.js' });
const { PT_MODEL: M, PT_LIBDATA: L, PT_LIB: LIB, PT_VIEW } = ctx;

/* canvas giả: ghi đường đang dựng, khi stroke / fill thì lưu thành một nét */
function fakeCanvas() {
  const rec = []; let path = [], cur = null;
  const c2 = { lineWidth: 1, lineCap: 'butt', globalAlpha: 1, setTransform() {}, clearRect() {}, fillRect() {}, setLineDash() {}, fillText() {}, measureText: () => ({ width: 10 }),
    createRadialGradient: () => ({ addColorStop() {} }), beginPath() { path = []; cur = null; }, moveTo(x, y) { cur = [[x, y]]; path.push({ t: 'l', p: cur }); }, lineTo(x, y) { if (!cur) this.moveTo(x, y); else cur.push([x, y]); },
    arc(x, y, r) { path.push({ t: 'c', x, y, r }); cur = null; }, ellipse(x, y, rx, ry, a) { path.push({ t: 'e', x, y, rx, ry, a }); cur = null; }, rect() {}, roundRect() {},
    stroke() { path.forEach((s) => { if (s.t === 'l' && s.p.length > 1) rec.push({ k: 'seg', a: s.p[0], b: s.p[s.p.length - 1], w: this.lineWidth, cap: this.lineCap }); else if (s.t === 'c') rec.push({ k: 'disk', x: s.x, y: s.y, r: s.r + this.lineWidth / 2, ring: true }); }); },
    fill() { path.forEach((s) => { if (s.t === 'c') rec.push({ k: 'disk', x: s.x, y: s.y, r: s.r }); else if (s.t === 'e') rec.push({ k: 'ell', ...s }); }); } };
  const cv = { width: W, height: H, getContext: () => c2, getBoundingClientRect: () => ({ width: W, height: H, left: 0, top: 0 }), addEventListener() {}, focus() {} };
  return { cv, rec };
}
const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const mm = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const rx = (a) => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
const ry = (a) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
const DEF = mm(rx(0.28), ry(-0.42));
// 12 góc nhìn: quay quanh trục đứng 0°, 90°, 180°, 270° × nghiêng −50°, 0°, 50°
const VIEWS = []; for (const p of [-50, 0, 50]) for (const y of [0, 90, 180, 270]) VIEWS.push({ n: 'y' + y + 'p' + p, R: mm(rx(p * Math.PI / 180), mm(ry(y * Math.PI / 180), DEF)) });
const STYLES = ['bs', 'stick', 'sf'];

/* gán nét cho nguyên tử / nửa liên kết; độ sâu thật tại điểm ảnh */
function analyse(m, style, R, fix) {
  const { cv, rec } = fakeCanvas(); const V = PT_VIEW.create(cv, {}); V.style = style; V.setMol(m); V.R = R.map((r) => r.slice()); V.draw();
  const P = V.proj; // [x, y, z, bán kính px]
  const rad = m.atoms.map((a) => PT_VIEW.radius(a, style)), sk = P.map((p, i) => p[3] / rad[i]); // px trên 1 Å tại nguyên tử i
  const near = (x, y, i) => Math.hypot(x - P[i][0], y - P[i][1]);
  const prims = [];
  for (const r of rec) {
    if (r.k === 'disk') { let best = -1, bd = 1e9; P.forEach((p, i) => { const d = near(r.x, r.y, i); if (d < bd) { bd = d; best = i; } }); if (best < 0 || bd > 0.5) continue; prims.push({ k: 'a', i: best, x: r.x, y: r.y, r: r.r, ring: r.ring }); continue; }
    if (r.k !== 'seg') continue;
    // nửa liên kết: một đầu gần tâm nguyên tử i (có thể lệch vì liên kết bội), đầu kia gần trung điểm của liên kết k
    let hit = null, hd = 1e9;
    m.bonds.forEach((b, k) => { for (const [i, j] of [[b.a, b.b], [b.b, b.a]]) { const mx = (P[i][0] + P[j][0]) / 2, my = (P[i][1] + P[j][1]) / 2;
      const d = Math.hypot(r.a[0] - P[i][0], r.a[1] - P[i][1]) + Math.hypot(r.b[0] - mx, r.b[1] - my); if (d < hd) { hd = d; hit = { k, i, j }; } } });
    if (!hit || hd > 4 * r.w + 2) continue;
    prims.push({ k: 'b', i: hit.i, j: hit.j, bk: hit.k, a: r.a, b: r.b, w: r.w, cap: r.cap });
  }
  // thứ tự vẽ thử nghiệm (--sua): chia mỗi nửa liên kết làm 2 khúc, sắp lại cùng nguyên tử theo độ sâu
  let order = prims;
  if (fix) {
    const items = []; const zb = (p, t) => { const z0 = P[p.i][2], z1 = (P[p.i][2] + P[p.j][2]) / 2; return z0 + (z1 - z0) * t; };
    // nhóm nét theo phần tử vẽ (nguyên tử, nửa liên kết) giữ thứ tự nét bên trong
    const groups = []; prims.forEach((p) => { const key = p.k === 'a' ? 'a' + p.i : 'b' + p.bk + '_' + p.i; const g = groups[groups.length - 1]; if (g && g.key === key) g.ps.push(p); else groups.push({ key, ps: [p] }); });
    groups.forEach((g) => { const p0 = g.ps[0];
      if (p0.k === 'a') { items.push({ z: P[p0.i][2], ps: g.ps }); return; }
      for (const [t0, t1] of [[0, 0.5], [0.5, 1]]) items.push({ z: Math.min(zb(p0, t0), zb(p0, t1)) - 0.02, ps: g.ps.map((p) => ({ ...p, a: [p.a[0] + (p.b[0] - p.a[0]) * t0, p.a[1] + (p.b[1] - p.a[1]) * t0], b: [p.a[0] + (p.b[0] - p.a[0]) * t1, p.a[1] + (p.b[1] - p.a[1]) * t1] })) }); });
    items.sort((x, y) => x.z - y.z); order = [].concat(...items.map((x) => x.ps));
  }
  const N = W * H, own = new Int32Array(N).fill(-1), ref = new Int32Array(N).fill(-1), zb = new Float64Array(N).fill(-Infinity);
  const id = (p) => (p.k === 'a' ? p.i : m.atoms.length + p.bk * 2 + (m.bonds[p.bk].a === p.i ? 0 : 1));
  // độ sâu thật (đơn vị Å, lớn hơn là gần người nhìn) của nét p tại điểm ảnh (x, y); null nếu không phủ
  function depth(p, x, y) {
    if (p.k === 'a') { const d = Math.hypot(x - p.x, y - p.y); if (d > p.r) return null; const R0 = rad[p.i], dm = d / sk[p.i]; return P[p.i][2] + Math.sqrt(Math.max(0, R0 * R0 - dm * dm)); }
    const dx = p.b[0] - p.a[0], dy = p.b[1] - p.a[1], l2 = dx * dx + dy * dy || 1e-9; let t = ((x - p.a[0]) * dx + (y - p.a[1]) * dy) / l2;
    if (p.cap !== 'round' && (t < 0 || t > 1)) return null; t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(p.a[0] + dx * t - x, p.a[1] + dy * t - y); if (d > p.w / 2) return null;
    // trục que: từ tâm nguyên tử i tới trung điểm liên kết; tham số theo đoạn đã vẽ (có thể là một khúc khi --sua)
    const ex = (P[p.i][0] + P[p.j][0]) / 2 - P[p.i][0], ey = (P[p.i][1] + P[p.j][1]) / 2 - P[p.i][1], el2 = ex * ex + ey * ey || 1e-9;
    const qx = p.a[0] + dx * t, qy = p.a[1] + dy * t, u = Math.max(0, Math.min(1, ((qx - P[p.i][0]) * ex + (qy - P[p.i][1]) * ey) / el2));
    const z0 = P[p.i][2], z1 = (P[p.i][2] + P[p.j][2]) / 2, s = sk[p.i] + ((sk[p.i] + sk[p.j]) / 2 - sk[p.i]) * u, rc = p.w / 2 / s, dm = d / s;
    return z0 + (z1 - z0) * u + Math.sqrt(Math.max(0, rc * rc - dm * dm));
  }
  const box = (p) => (p.k === 'a' ? [p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r] : [Math.min(p.a[0], p.b[0]) - p.w / 2, Math.min(p.a[1], p.b[1]) - p.w / 2, Math.max(p.a[0], p.b[0]) + p.w / 2, Math.max(p.a[1], p.b[1]) + p.w / 2]);
  for (const p of order) { const [x0, y0, x1, y1] = box(p), I = id(p);
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(W - 1, Math.ceil(x1)); x++) {
      const z = depth(p, x + 0.5, y + 0.5); if (z == null) continue; const n = y * W + x; own[n] = I; if (z > zb[n]) { zb[n] = z; ref[n] = I; } } }
  // phần tử: nguyên tử {a} hoặc nửa liên kết {b, a (đầu của nửa này), e: [hai đầu]}
  const el = (I) => { if (I < m.atoms.length) return { a: I }; const k = (I - m.atoms.length) >> 1, b = m.bonds[k]; return { b: k, a: (I - m.atoms.length) & 1 ? b.b : b.a, e: [b.a, b.b] }; };
  const bonded = new Set(m.bonds.map((b) => Math.min(b.a, b.b) + '-' + Math.max(b.a, b.b)));
  const isB = (i, j) => bonded.has(Math.min(i, j) + '-' + Math.max(i, j));
  // "chỗ nối": hai phần liền nhau trong mô hình (cùng nguyên tử; hai nguyên tử liên kết với nhau; nguyên tử và liên kết của nó;
  // hai nửa liên kết cùng gặp nhau ở một nguyên tử)
  const joined = (A, B) => { if (A.b == null && B.b == null) return A.a === B.a || isB(A.a, B.a);
    if (A.b != null && B.b != null) return A.b === B.b || A.a === B.a;
    const [X, Y] = A.b != null ? [A, B] : [B, A]; return Y.a === X.e[0] || Y.a === X.e[1]; };
  // "cầu lồng nhau": hai quả cầu không liên kết nhưng cắt nhau trong không gian (khoảng cách tâm < tổng bán kính vẽ)
  const X = (i) => [m.atoms[i].x, m.atoms[i].y, m.atoms[i].z], dist = (i, j) => Math.hypot(...[0, 1, 2].map((q) => X(i)[q] - X(j)[q]));
  const inter = (A, B) => A.b == null && B.b == null && dist(A.a, B.a) < rad[A.a] + rad[B.a];
  let area = 0, joint = 0, lens = 0, over = 0; const mask = new Uint8Array(N);
  for (let n = 0; n < N; n++) { if (own[n] < 0) continue; area++; if (own[n] === ref[n]) continue; const A = el(own[n]), B = el(ref[n]);
    if (joined(A, B)) joint++; else if (inter(A, B)) lens++; else { over++; mask[n] = 1; } }
  return { area, joint, lens, over, pj: joint / area, pl: lens / area, po: over / area, mask, own };
}

const items = LIB.items.filter((it) => !arg('--k') || it.k === arg('--k'));
const fix = args.includes('--sua');
const rows = []; let t0 = Date.now();
for (const it of items) { const m = M.fromLib(L[it.k]);
  for (const st of STYLES) for (const v of VIEWS) { const r = analyse(m, st, v.R, fix); rows.push({ k: it.k, st, v: v.n, area: r.area, joint: r.joint, lens: r.lens, over: r.over, pj: r.pj, pl: r.pl, po: r.po }); } }
const bad = rows.filter((r) => r.po > LIM).sort((a, b) => b.po - a.po);
const pct = (x) => (x * 100).toFixed(2) + ' %';
const by = (f) => { const o = {}; rows.forEach((r) => { const k = f(r); (o[k] = o[k] || []).push(r); }); return o; };
console.log('R4 – thứ tự vẽ của Cấu trúc phân tử' + (fix ? ' (BẢN SỬA THỬ: mỗi nửa liên kết 2 khúc)' : '') + ': ' + items.length + ' phân tử × ' + STYLES.length + ' kiểu × ' + VIEWS.length + ' góc nhìn = ' + rows.length + ' hình ' + W + '×' + H + ' px (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)');
for (const [st, rs] of Object.entries(by((r) => r.st))) {
  const mo = Math.max(...rs.map((r) => r.po)), mj = Math.max(...rs.map((r) => r.pj)), ml = Math.max(...rs.map((r) => r.pl)), nb = rs.filter((r) => r.po > LIM).length, no = rs.filter((r) => r.over > 0).length;
  console.log('  kiểu ' + st.padEnd(5) + ': chồng nhau – có ở ' + no + '/' + rs.length + ' hình, lớn nhất ' + pct(mo) + ', vượt 0,5 %: ' + nb + ' hình; chỗ nối – lớn nhất ' + pct(mj) + '; cầu lồng nhau – lớn nhất ' + pct(ml));
}
console.log('Vượt ngưỡng 0,5 % (chồng nhau): ' + bad.length + ' / ' + rows.length + ' hình' + (bad.length ? '; xấu nhất:' : ''));
bad.slice(0, 10).forEach((r) => console.log('  ' + r.k + ' · ' + r.st + ' · ' + r.v + ': ' + pct(r.po) + ' (' + r.over + ' / ' + r.area + ' điểm ảnh)'));
const worst = rows.slice().sort((a, b) => b.po - a.po)[0];
console.log('Ca xấu nhất: ' + worst.k + ' · ' + worst.st + ' · ' + worst.v + ': chồng nhau ' + pct(worst.po) + ' (' + worst.over + ' điểm ảnh), chỗ nối ' + pct(worst.pj));
if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify({ fix, W, H, rows, worst, views: VIEWS.map((v) => ({ n: v.n, R: v.R })) }));
if (arg('--mask')) { // ảnh đen trắng (PGM) của ca xấu nhất: trắng = phân tử, đỏ không có trong PGM nên dùng xám đậm cho điểm ảnh sai
  const v = VIEWS.find((x) => x.n === worst.v), r = analyse(M.fromLib(L[worst.k]), worst.st, v.R, fix), out = Buffer.alloc(W * H);
  for (let n = 0; n < W * H; n++) out[n] = r.mask[n] ? 0 : r.own[n] >= 0 ? 170 : 255;
  fs.writeFileSync(arg('--mask'), Buffer.concat([Buffer.from('P5\n' + W + ' ' + H + '\n255\n'), out]));
}
// dùng làm kiểm thử: không hình nào có "chồng nhau" vượt ngưỡng
console.log(bad.length ? '✘ ' + bad.length + ' hình vượt ngưỡng 0,5 %' : '✔ Không hình nào vẽ sai thứ tự quá 0,5 % diện tích (loại chồng nhau)');
process.exit(bad.length ? 1 : 0);
