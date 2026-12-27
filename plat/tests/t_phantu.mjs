// Cấu trúc phân tử – kiểm thử hàm thuần (node --test tests/t_phantu.mjs, chạy trong thư mục plat)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {}, console };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['bang_th.js', 'data.js', 'model.js', 'chat_that.js', 'thuc_te.js', 'geom.js', 'lib_data.js', 'lib.js', 'crystal.js']) vm.runInContext(fs.readFileSync('modules/phantu/' + f, 'utf8'), ctx, { filename: f });
const { PT_MODEL: M, PT_GEOM: G, PT_LIBDATA: L, PT_LIB: LIB, PT_DATA: D, PT_CRYSTAL: CR } = ctx;
const lib = k => M.fromLib(L[k]);
const near = (a, b, t, msg) => assert.ok(Math.abs(a - b) <= t, `${msg}: ${a} ≠ ${b} ± ${t}`);

test('bảng nguyên tố: 13 tên tiếng Việt theo TT32, còn lại theo IUPAC', () => {
  const vi = { N: 'nitơ', Na: 'natri', Al: 'nhôm', S: 'lưu huỳnh', K: 'kali', Fe: 'sắt', Cu: 'đồng', Zn: 'kẽm', Ag: 'bạc', Sn: 'thiếc', Au: 'vàng', Hg: 'thủy ngân', Pb: 'chì' };
  for (const [s, n] of Object.entries(vi)) assert.equal(D.E[s].n, n);
  assert.equal(D.E.O.n, 'oxygen'); assert.equal(D.E.Cl.n, 'chlorine'); assert.equal(D.E.H.n, 'hydrogen');
});

test('công thức, khối lượng mol, điện tích', () => {
  const cases = { H2O: ['H₂O', 18.02], NH3: ['NH₃', 17.03], CH4: ['CH₄', 16.04], CO2: ['CO₂', 44.01], 'NH4+': ['NH₄⁺', 18.04], CO3: ['CO₃²⁻', 60.01],
    SO2: ['SO₂', 64.06], BF3: ['BF₃', 67.80], ethanol: ['C₂H₆O', 46.07], glucose_a: ['C₆H₁₂O₆', 180.16], benzene: ['C₆H₆', 78.11], aniline: ['C₆H₇N', 93.13] };
  for (const [k, [f, m]] of Object.entries(cases)) { const x = lib(k); assert.equal(M.formula(x).text, f, k); near(M.mass(x), m, 0.01, k); }
  assert.equal(M.charge(lib('CO3')), -2); assert.equal(M.formula(lib('NH4+')).plain, 'NH4+');
});

test('mọi phân tử trong thư viện có tọa độ và đủ hóa trị', () => {
  assert.ok(LIB.items.length >= 50);
  for (const it of LIB.items) { const d = L[it.k]; assert.ok(d, 'thiếu tọa độ ' + it.k); const m = M.fromLib(d); assert.ok(M.check(m).ok, it.k + ' ' + JSON.stringify(M.check(m).issues));
    assert.ok(LIB.group(it.g), 'nhóm ' + it.g); }
  for (const g of LIB.groups) assert.ok(g.yc.length && /TT32\/2018, dòng/.test(g.src), g.id);
});

test('VSEPR: AXnEm, hình học, lai hóa (ca vàng)', () => {
  const C = { CO2: ['AX2', 'Đường thẳng', 'sp'], BeCl2: ['AX2', 'Đường thẳng', 'sp'], BF3: ['AX3', 'Tam giác phẳng', 'sp²'], SO2: ['AX2E1', 'Gấp khúc (chữ V)', 'sp²'],
    CH4: ['AX4', 'Tứ diện', 'sp³'], NH3: ['AX3E1', 'Chóp tam giác', 'sp³'], H2O: ['AX2E2', 'Gấp khúc (chữ V)', 'sp³'], 'NH4+': ['AX4', 'Tứ diện', 'sp³'],
    CO3: ['AX3', 'Tam giác phẳng', 'sp²'], PCl5: ['AX5', 'Lưỡng chóp tam giác', 'sp³d'], SF6: ['AX6', 'Bát diện', 'sp³d²'], XeF4: ['AX4E2', 'Vuông phẳng', 'sp³d²'] };
  for (const [k, [axe, sh, hy]] of Object.entries(C)) { const m = lib(k); const i = m.atoms.findIndex((a, j) => M.nb(m, j).length >= 2); const d = G.domains(m, i);
    assert.equal(d.axe, axe, k); assert.equal(G.shape(d.X, d.E), sh, k); assert.equal(G.hyb(d), hy, k); assert.equal(G.lonePairDirs(m, i).length, d.E, k); }
  const C2H4 = lib('C2H4'); assert.equal(G.hyb(G.domains(C2H4, 0)), 'sp²'); const C2H2 = lib('C2H2'); assert.equal(G.hyb(G.domains(C2H2, 0)), 'sp');
});

test('góc và độ dài trong thư viện khớp giá trị tham khảo', () => {
  near(G.angle(lib('H2O'), 1, 0, 2), 104.5, 0.1, 'H₂O'); near(G.angle(lib('NH3'), 1, 0, 2), 107, 0.1, 'NH₃'); near(G.angle(lib('CH4'), 1, 0, 2), 109.47, 0.1, 'CH₄');
  near(G.angle(lib('CO2'), 1, 0, 2), 180, 0.1, 'CO₂'); near(G.angle(lib('BF3'), 1, 0, 2), 120, 0.1, 'BF₃'); near(G.dist(lib('N2'), 0, 1), 1.10, 0.005, 'N≡N');
  const e = lib('C2H4'); const cc = e.bonds.find(b => b.o === 2); near(G.dist(e, cc.a, cc.b), 1.33, 0.02, 'C=C');
  const pl = lib('PCl5'); near(G.angle(pl, 1, 0, 3), 90, 0.1, 'PCl₅ trục – xích đạo'); near(G.angle(pl, 3, 0, 4), 120, 0.1, 'PCl₅ xích đạo');
});

test('góc nhị diện; cis/trans', () => {
  const cis = lib('but2en_cis'), tr = lib('but2en_trans'), b1 = lib('but1en');
  const k = m => m.bonds.findIndex(b => b.o === 2);
  assert.equal(G.cisTrans(cis, k(cis)).type, 'cis'); assert.equal(G.cisTrans(tr, k(tr)).type, 'trans');
  near(Math.abs(G.cisTrans(cis, k(cis)).phi), 0, 5, 'cis φ'); near(Math.abs(G.cisTrans(tr, k(tr)).phi), 180, 5, 'trans φ');
  const r = G.cisTrans(b1, k(b1)); assert.equal(r.ok, false); assert.equal(r.why, 'same');
  assert.equal(G.cisTrans(lib('dce_cis'), k(lib('dce_cis'))).type, 'cis');
  const x = M.clone(cis); assert.ok(G.flipCisTrans(x, k(x))); assert.equal(G.cisTrans(x, k(x)).type, 'trans');
  assert.equal(G.flipCisTrans(lib('benzene'), k(lib('benzene'))), false, 'liên kết đôi trong vòng không đổi được');
});

test('dựng từ đầu: tự thêm H, làm đẹp theo VSEPR', () => {
  let m = M.make(); M.addAtom(m, 'C', [0, 0, 0]); G.addHydrogens(m); G.relax(m);
  assert.equal(M.formula(m).text, 'CH₄'); near(G.angle(m, 1, 0, 2), 109.47, 1, 'CH₄ dựng'); near(G.dist(m, 0, 1), G.bondLen('C', 'H', 1), 0.05, 'C–H');
  m = M.make(); M.addAtom(m, 'O', [0, 0, 0]); G.addHydrogens(m); G.relax(m); near(G.angle(m, 1, 0, 2), 104.5, 1, 'H₂O dựng');
  m = M.make(); M.addAtom(m, 'N', [0, 0, 0]); G.addHydrogens(m); G.relax(m); near(G.angle(m, 1, 0, 2), 107, 1, 'NH₃ dựng');
  m = M.make(); M.addAtom(m, 'C', [0, 0, 0]); G.attach(m, 0, 'C', 2); G.addHydrogens(m); G.relax(m);
  assert.equal(M.formula(m).text, 'C₂H₄'); assert.ok(M.check(m).ok); near(G.angle(m, 2, 0, 3), 120, 1.5, 'H–C–H ethylene'); near(Math.abs(G.dihedral(m, 2, 0, 1, 4)) % 180, 0, 3, 'ethylene phẳng');
  m = M.make(); M.addAtom(m, 'C', [0, 0, 0]); G.attach(m, 0, 'C', 3); G.addHydrogens(m); G.relax(m); near(G.angle(m, 2, 0, 1), 180, 2, 'acetylene thẳng');
  const n = M.missingH(m, 0); assert.equal(n, 0);
});

test('kiểm tra cấu trúc: thiếu / thừa hóa trị', () => {
  const m = M.make(); M.addAtom(m, 'C', [0, 0, 0]); M.addAtom(m, 'O', [1.4, 0, 0]); M.setBond(m, 0, 1, 1);
  let r = M.check(m); assert.equal(r.ok, false); assert.equal(JSON.stringify(r.issues.map(x => [x.i, x.kind])), JSON.stringify([[0, 'thieu'], [1, 'thieu']]));
  M.setBond(m, 0, 1, 3); M.addAtom(m, 'H', [2.4, 0, 0]); M.setBond(m, 1, 2, 1); r = M.check(m); assert.ok(r.issues.some(x => x.i === 1 && x.kind === 'thua'));
});

test('tệp lưu: ghi rồi đọc giữ nguyên; tệp lỗi bị từ chối', () => {
  const m = lib('acetic'); const f = M.toFile(m, { name: 'Acetic acid' }); const back = M.fromFile(JSON.parse(JSON.stringify(f)));
  assert.equal(JSON.stringify(M.toFile(back).mol), JSON.stringify(f.mol)); assert.equal(f.kind, 'phantu');
  assert.throws(() => M.fromFile({ kind: 'khac' })); assert.throws(() => M.fromFile({ kind: 'phantu', mol: { atoms: [['Xx', 0, 0, 0]], bonds: [] } }));
  assert.throws(() => M.fromFile({ kind: 'phantu', mol: { atoms: [['C', 0, 0, 0]], bonds: [[0, 5, 1]] } }));
});

test('hoàn tác / làm lại', () => {
  const h = new M.History(3); let m = M.make(); h.push(m); M.addAtom(m, 'C', [0, 0, 0]); const a = M.clone(m); h.push(m); M.addAtom(m, 'O', [1, 0, 0]);
  m = h.undo(m); assert.equal(m.atoms.length, 1); m = h.redo(m); assert.equal(m.atoms.length, 2); m = h.undo(h.undo(m) || m) || m; assert.ok(m.atoms.length <= 1); void a;
});

test('đợt 2 – đổi bậc liên kết 1 → 2 → 3 → 1; gắn nguyên tử theo hướng ưu tiên', () => {
  const m = M.make(); M.addAtom(m, 'C', [0, 0, 0]); M.addAtom(m, 'C', [1.5, 0, 0]); const k = M.setBond(m, 0, 1, 1);
  assert.equal(JSON.stringify([M.cycleBond(m, k), M.cycleBond(m, k), M.cycleBond(m, k)]), '[2,3,1]'); assert.equal(M.cycleBond(m, 99), 0);
  const d = M.make(); M.addAtom(d, 'N', [0, 0, 0]); M.addAtom(d, 'Cu', [2, 0, 0]); M.setBond(d, 0, 1, 1, 1); M.cycleBond(d, 0); assert.equal(d.bonds[0].d, 0, 'liên kết cho – nhận thành liên kết thường');
  // nguyên tử đứng riêng: đặt đúng theo hướng ưu tiên, độ dài theo bảng
  const a = M.make(); M.addAtom(a, 'C', [0, 0, 0]); const j = G.attach(a, 0, 'C', 1, [0, 3, 0]);
  near(a.atoms[j].y, G.bondLen('C', 'C', 1), 1e-9, 'C đứng riêng, hướng +y'); near(Math.abs(a.atoms[j].x) + Math.abs(a.atoms[j].z), 0, 1e-9, 'không lệch');
  // đã có liên kết: chọn hướng VSEPR còn trống gần hướng ưu tiên nhất
  const b = M.make(); M.addAtom(b, 'C', [0, 0, 0]); G.attach(b, 0, 'C', 1, [1, 0, 0]); const pre = [0, 1, 0]; const j2 = G.attach(b, 0, 'C', 1, pre);
  const u = G.unit(G.sub(G.P(b.atoms[j2]), G.P(b.atoms[0])));
  assert.ok(G.dot(u, pre) > 0.5, 'gần hướng ưu tiên: ' + G.dot(u, pre).toFixed(2)); near(G.angle(b, 1, 0, j2), 109.47, 0.5, 'vẫn đúng góc tứ diện');
});

test('đợt 2 – tự thêm / bỏ H trên nguyên tử vừa đổi, giữ tọa độ nguyên tử nặng; xóa kèm H', () => {
  const heavy = (m) => JSON.stringify(m.atoms.filter((a) => a.el !== 'H').map((a) => [a.x, a.y, a.z].map((v) => v.toFixed(6))));
  // C đứng riêng → CH₄; thêm C thứ hai rồi nối: mỗi C bỏ một H → C₂H₆
  const m = M.make(); M.addAtom(m, 'C', [0, 0, 0]); G.fixHydrogens(m, [0], { tidy: true }); assert.equal(M.formula(m).text, 'CH₄');
  const c2 = M.addAtom(m, 'C', [3, 0, 0]); G.fixHydrogens(m, [c2], { tidy: true }); const h0 = heavy(m);
  const i = m.atoms.findIndex((a) => a.el === 'C' && a.x > 2); M.setBond(m, 0, i, 1);
  const r = G.fixHydrogens(m, [0, i], { tidy: true, toward: { 0: [1, 0, 0], [i]: [-1, 0, 0] } });
  assert.equal(M.formula(m).text, 'C₂H₆'); assert.equal(r.removed, 2); assert.equal(heavy(m), h0, 'nguyên tử nặng không dời'); assert.ok(M.check(m).ok);
  // đổi liên kết thành đôi → C₂H₄, phẳng sau khi đặt lại H
  const k = m.bonds.findIndex((b) => m.atoms[b.a].el === 'C' && m.atoms[b.b].el === 'C'); M.cycleBond(m, k); const cc = [m.bonds[k].a, m.bonds[k].b];
  G.fixHydrogens(m, cc, { tidy: true }); assert.equal(M.formula(m).text, 'C₂H₄'); assert.ok(M.check(m).ok);
  const a0 = m.bonds.find((b) => b.o === 2).a, H = M.nb(m, a0).filter((x) => m.atoms[x.j].el === 'H').map((x) => x.j); near(G.angle(m, H[0], a0, H[1]), 120, 6, 'H–C–H gần 120°');
  // liên kết ba → C₂H₂ thẳng hàng (relax có lực kéo thẳng cho góc 180°)
  const k2 = m.bonds.findIndex((b) => b.o === 2), t2 = [m.bonds[k2].a, m.bonds[k2].b]; M.cycleBond(m, k2); G.fixHydrogens(m, t2, { tidy: true });
  assert.equal(M.formula(m).text, 'C₂H₂'); const cs = m.atoms.map((x, i) => (x.el === 'C' ? i : -1)).filter((i) => i >= 0), hh = M.nb(m, cs[0]).find((x) => m.atoms[x.j].el === 'H').j;
  near(G.angle(m, hh, cs[0], cs[1]), 180, 1, 'H–C≡C thẳng hàng');
  // C đứng riêng đổi thành O → H₂O; O điện tích +1 → H₃O⁺; N điện tích +1 → NH₄⁺
  const o = M.make(); M.addAtom(o, 'C', [0, 0, 0]); G.fixHydrogens(o, [0]); o.atoms[0].el = 'O'; G.fixHydrogens(o, [0]); assert.equal(M.formula(o).text, 'H₂O');
  o.atoms[0].q = 1; G.fixHydrogens(o, [0]); assert.equal(M.formula(o).text, 'H₃O⁺', 'O điện tích +1 có hóa trị 3');
  const n = M.make(); M.addAtom(n, 'N', [0, 0, 0]); n.atoms[0].q = 1; G.fixHydrogens(n, [0]); assert.equal(M.formula(n).text, 'NH₄⁺');
  // kim loại: không thêm H
  const na = M.make(); M.addAtom(na, 'Na', [0, 0, 0]); G.fixHydrogens(na, [0]); assert.equal(na.atoms.length, 1);
  // xóa nguyên tử kèm H của nó
  const et = lib('ethanol'); const oi = et.atoms.findIndex((a) => a.el === 'O'); const del = M.withH(et, [oi]); assert.equal(del.length, 2);
  M.removeAtoms(et, del); assert.equal(M.formula(et).text, 'C₂H₅');
});

test('đợt 2 – câu giải thích Kiểm tra cấu trúc (vi, en)', () => {
  const ch5 = M.make(); M.addAtom(ch5, 'C', [0, 0, 0]); G.fixHydrogens(ch5, [0]); const h = M.addAtom(ch5, 'H', [0, 0, 1.6]); M.setBond(ch5, 0, h, 1);
  const r = M.check(ch5); assert.equal(JSON.stringify(r.issues.map((x) => [x.i, x.kind])), '[[0,"thua"]]');
  const vi = M.checkMessages(ch5, r), en = M.checkMessages(ch5, r, 'en');
  assert.match(vi[0], /^C1 \(carbon\) đang tạo 5 liên kết .*nhiều hơn hóa trị IV/); assert.match(en[0], /^C1 \(carbon\) forms 5 bonds .*more than its valence of IV/);
  const c2h3 = lib('C2H4'); const hi = c2h3.atoms.findIndex((a) => a.el === 'H'); const ci = M.nb(c2h3, hi)[0].j; M.removeAtoms(c2h3, [hi]);
  const ci2 = ci > hi ? ci - 1 : ci, r2 = M.check(c2h3); assert.equal(JSON.stringify(r2.issues.map((x) => [x.i, x.kind, x.have, x.want])), JSON.stringify([[ci2, 'thieu', 3, 4]]));
  assert.match(M.checkMessages(c2h3, r2)[0], /mới tạo 3 liên kết; hóa trị IV cần 4 liên kết nên còn thiếu 1/); assert.match(M.checkMessages(c2h3, r2, 'en')[0], /forms only 3 bonds; valence IV needs 4, so 1 more is missing/);
  const n = M.make(); M.addAtom(n, 'N', [0, 0, 0]); n.atoms[0].q = 1; assert.match(M.checkMessages(n, null, 'en')[0], /^N1 \(nitrogen, charge \+1\)/); assert.match(M.checkMessages(n)[0], /^N1 \(nitơ, điện tích \+1\) mới tạo 0 liên kết; hóa trị IV/);
  assert.equal(M.checkMessages(lib('ethanol'))[0], 'Cấu trúc hợp lệ: mọi nguyên tử đều đủ hóa trị.');
});

test('đợt 2 – gắn nhanh nhóm −CH₃, −OH, −NH₂, −COOH, −C₆H₅ vào CH₄ (thay một H)', () => {
  const want = { CH3: 'C₂H₆', OH: 'CH₄O', NH2: 'CH₅N', COOH: 'C₂H₄O₂', C6H5: 'C₇H₈' };
  for (const g of G.GROUPS) { const m = M.make(); M.addAtom(m, 'C', [0, 0, 0]); G.fixHydrogens(m, [0]); const r = G.attachGroup(m, 0, g);
    assert.equal(M.formula(m).text, want[g], g); assert.ok(M.check(m).ok, g + ' ' + JSON.stringify(M.check(m).issues));
    for (let i = 0; i < m.atoms.length; i++) for (let j = i + 1; j < m.atoms.length; j++) assert.ok(G.dist(m, i, j) > 0.8, g + ': ' + i + '–' + j + ' quá gần');
    assert.equal(M.bondIndex(m, r.atom, r.first) >= 0, true, g + ' nối với nguyên tử đã chọn'); near(G.dist(m, r.atom, r.first), G.bondLen('C', m.atoms[r.first].el, 1), 1e-6, g + ' độ dài'); }
  const bz = M.make(); M.addAtom(bz, 'C', [0, 0, 0]); G.fixHydrogens(bz, [0]); G.attachGroup(bz, 0, 'C6H5');
  const ring = bz.atoms.map((a, i) => (a.el === 'C' && i > 0 ? i : -1)).filter((i) => i > 0); near(Math.abs(G.dihedral(bz, ring[0], ring[1], ring[2], ring[3])), 0, 1, 'vòng benzene phẳng');
  const none = M.make(); M.addAtom(none, 'O', [0, 0, 0]); M.addAtom(none, 'C', [1.2, 0, 0]); M.setBond(none, 0, 1, 2); const r0 = G.attachGroup(none, 0, 'CH3'); assert.equal(none.atoms[r0.first].el, 'C', 'không có H thì thêm liên kết mới');
  assert.equal(G.attachGroup(M.make(), 0, 'CH3'), null); assert.equal(G.attachGroup(none, 0, 'XX'), null);
});

test('đợt 3 – vseprInfo: hình học electron, hình học phân tử, lai hóa, góc lí tưởng / tham khảo / đo, cờ mở rộng (ca vàng 12 chất)', () => {
  const C = { CO2: ['AX2', 'Đường thẳng', 'Đường thẳng', 'sp', 180, false], BeCl2: ['AX2', 'Đường thẳng', 'Đường thẳng', 'sp', 180, false],
    BF3: ['AX3', 'Tam giác phẳng', 'Tam giác phẳng', 'sp²', 120, false], SO2: ['AX2E1', 'Tam giác phẳng', 'Gấp khúc (chữ V)', 'sp²', 120, false],
    CH4: ['AX4', 'Tứ diện', 'Tứ diện', 'sp³', 109.5, false], NH3: ['AX3E1', 'Tứ diện', 'Chóp tam giác', 'sp³', 109.5, false],
    H2O: ['AX2E2', 'Tứ diện', 'Gấp khúc (chữ V)', 'sp³', 109.5, false], 'NH4+': ['AX4', 'Tứ diện', 'Tứ diện', 'sp³', 109.5, false],
    CO3: ['AX3', 'Tam giác phẳng', 'Tam giác phẳng', 'sp²', 120, false], PCl5: ['AX5', 'Lưỡng chóp tam giác', 'Lưỡng chóp tam giác', 'sp³d', 90, true],
    SF6: ['AX6', 'Bát diện', 'Bát diện', 'sp³d²', 90, true], XeF4: ['AX4E2', 'Bát diện', 'Vuông phẳng', 'sp³d²', 90, true] };
  for (const [k, [axe, eg, sh, hy, ideal, ext]] of Object.entries(C)) { const m = lib(k); const i = m.atoms.findIndex((a, j) => M.nb(m, j).length >= 2); const r = G.vseprInfo(m, i);
    assert.equal(JSON.stringify([r.central, r.axe, r.eGeom, r.shape, r.hyb, r.ideal.v, r.ext]), JSON.stringify([true, axe, eg, sh, hy, ideal, ext]), k); }
  const w = lib('H2O'), r = G.vseprInfo(w, 0); near(r.measured.avg, 104.5, 0.05, 'góc đo H₂O'); assert.equal(r.ref.v, 104.5);
  near(G.vseprInfo(lib('NH3'), 0).measured.avg, 107, 0.05, 'góc đo NH₃');
  assert.equal(JSON.stringify(G.vseprInfo(w, 1)), JSON.stringify({ central: false, why: 'terminal', X: 1 }), 'H không phải nguyên tử trung tâm');
  assert.equal(G.vseprInfo(lib('PCl5'), 0).ideal.t, '90° và 120°');
  const pt = M.make(); M.addAtom(pt, 'Pt', [0, 0, 0]); M.addAtom(pt, 'Cl', [2.3, 0, 0]); M.addAtom(pt, 'Cl', [-2.3, 0, 0]); M.setBond(pt, 0, 1, 1); M.setBond(pt, 0, 2, 1);
  assert.equal(G.vseprInfo(pt, 0).why, 'tm', 'kim loại chuyển tiếp không áp dụng VSEPR'); assert.equal(G.vseprInfo(pt, 9), null);
});

test('đợt 3 – σ / π: đơn 1σ, đôi 1σ + 1π, ba 1σ + 2π, cho – nhận 1σ', () => {
  const C = { C2H4: [5, 1], C2H2: [3, 2], CO2: [2, 2], benzene: [12, 3], styrene: [16, 4], HCN: [2, 2], CH4: [4, 0], N2: [1, 2] };
  for (const [k, [s, p]] of Object.entries(C)) { const r = G.sigmaPi(lib(k)); assert.equal(r.sigma + '/' + r.pi, s + '/' + p, k); }
  const r = G.sigmaPi(lib('C2H2')); assert.equal(JSON.stringify(r.bonds.map((b) => b.p).sort()), JSON.stringify([0, 0, 2]));
});

test('đợt 3 – cis/trans: nhóm thế, lí do không có đồng phân hình học, đổi cis ↔ trans', () => {
  const c = lib('but2en_cis'), d = G.ctDetail(c, 1);
  assert.equal(JSON.stringify([d.ok, d.type, d.ring, d.sideA.map((g) => g.f).sort(), d.sideB.map((g) => g.f).sort()]), JSON.stringify([true, 'cis', false, ['CH₃', 'H'], ['CH₃', 'H']]));
  assert.ok(G.flipCisTrans(c, 1)); assert.equal(G.ctDetail(c, 1).type, 'trans'); assert.ok(M.check(c).ok, 'đổi xong vẫn đủ hóa trị');
  assert.ok(G.flipCisTrans(c, 1)); assert.equal(G.ctDetail(c, 1).type, 'cis');
  const b1 = G.ctDetail(lib('but1en'), 0); assert.equal(JSON.stringify([b1.ok, b1.why, b1.sameAt]), JSON.stringify([false, 'same', 0]), 'but-1-ene: C1 có hai H');
  // 2-methylbut-2-ene dựng từ cis-but-2-ene: thay H trên C2 bằng −CH₃ → C2 mang hai −CH₃, không còn đồng phân hình học
  const mb = lib('but2en_cis'); G.attachGroup(mb, 1, 'CH3'); assert.equal(M.formula(mb).text, 'C₅H₁₀');
  const k = mb.bonds.findIndex((b) => b.o === 2), r = G.ctDetail(mb, k);
  assert.equal(JSON.stringify([r.ok, r.why, r.sameAt, r.sideA.map((g) => g.f)]), JSON.stringify([false, 'same', 1, ['CH₃', 'CH₃']]));
  assert.equal(G.ctLabels(mb).length, 0);
  assert.equal(G.fragFormula(lib('but1en'), 2, 1), 'C₂H₅');
  const bz = G.ctDetail(lib('benzene'), lib('benzene').bonds.findIndex((b) => b.o === 2)); assert.ok(bz.ring, 'C=C của benzene nằm trong vòng');
  const co = G.ctDetail(lib('methanal'), lib('methanal').bonds.findIndex((b) => b.o === 2)); assert.equal(co.cc, false, 'C=O không phải C=C');
});

test('Checkpoint B – mọi nguyên tử trung tâm và mọi C=C trong 53 phân tử thư viện', () => {
  let central = 0, cc = 0; const labels = {};
  for (const it of LIB.items) { const m = lib(it.k);
    m.atoms.forEach((a, i) => { const r = G.vseprInfo(m, i); const X = M.nb(m, i).length;
      if (X < 2) { assert.equal(r.central, false, it.k + ' ' + i); return; }
      if (r.why === 'tm') return; central++;
      assert.ok(r.central && r.shape && r.hyb && r.eGeom && r.ideal, it.k + ' nguyên tử ' + (i + 1) + ' ' + JSON.stringify(r));
      assert.equal(r.X + r.E, r.n, it.k + ' ' + i);
      // góc đo trên mô hình gần góc lí tưởng (lệch ≤ 12°, trừ dạng có cặp electron không liên kết hoặc vòng nhỏ)
      if (r.ideal.v && !r.E && r.n <= 4) assert.ok(Math.abs(r.measured.avg - r.ideal.v) <= 12, it.k + ' nguyên tử ' + (i + 1) + ' góc ' + r.measured.avg); });
    m.bonds.forEach((b, k) => { if (b.o === 2 && m.atoms[b.a].el === 'C' && m.atoms[b.b].el === 'C') cc++; });
    G.ctLabels(m).forEach((l) => { labels[it.k] = l.type; }); }
  assert.ok(central > 100, 'số nguyên tử trung tâm ' + central); assert.ok(cc >= 12, 'số C=C ' + cc);
  assert.equal(JSON.stringify(labels), JSON.stringify({ but2en_cis: 'cis', but2en_trans: 'trans', dce_cis: 'cis', dce_trans: 'trans' }));
});

test('đợt 4 – tinh thể NaCl: số ion, vị trí trong ô gốc, đếm 4 Na⁺ + 4 Cl⁻, 6 ion trái dấu ở a/2', () => {
  for (const [n, N] of [[1, 27], [2, 125], [3, 343]]) {
    const x = CR.nacl(n); assert.equal(x.ions.length, N, 'số ion ' + n); assert.equal(x.a, 5.64);
    const c = CR.countCell(x);
    assert.equal(JSON.stringify(c.Cl), JSON.stringify({ corner: 8, edge: 0, face: 6, body: 0, total: 4 }), 'Cl⁻ ' + n);
    assert.equal(JSON.stringify(c.Na), JSON.stringify({ corner: 0, edge: 12, face: 0, body: 1, total: 4 }), 'Na⁺ ' + n);
    assert.equal(x.ions.filter((o) => o.site).length, 27, 'ô gốc có 27 ion (tính cả ion dùng chung) ' + n);
    assert.equal(CR.formula(x), 'NaCl');
    assert.equal(CR.edges(x).length, 3 * n * (n + 1) * (n + 1), 'số cạnh ô ' + n); assert.equal(CR.edges(x).filter((e) => e.ref).length, 12, 'ô gốc 12 cạnh ' + n);
    // ion trong khối: đúng 6 ion trái dấu, cùng cách a/2; điện tích trái dấu
    x.ions.forEach((o, i) => { if (!CR.inner(x, i)) return; const nb = CR.neighbors(x, i);
      assert.equal(nb.length, 6, 'ion ' + i + ' khối ' + n); nb.forEach((v) => { near(v.d, 2.82, 1e-9, 'a/2'); assert.ok(x.ions[v.j].q * o.q < 0, 'trái dấu'); }); });
    const m = CR.toMol(x); assert.equal(m.bonds.length, 0); assert.equal(m.atoms.length, N);
    assert.equal(M.charge(m), x.ions.reduce((s, o) => s + o.q, 0), 'tổng điện tích khớp'); }
  // ion ở đỉnh khối 1×1×1: 3 ion trái dấu; ion giữa mặt ngoài: 5
  const x = CR.nacl(1), corner = x.ions.findIndex((o) => o.g.join() === '0,0,0'), face = x.ions.findIndex((o) => o.g.join() === '1,1,0');
  assert.equal(CR.neighbors(x, corner).length, 3); assert.equal(CR.neighbors(x, face).length, 5);
  assert.equal(x.ions[x.ions.findIndex((o) => o.g.join() === '1,1,1')].el, 'Na', 'tâm ô là Na⁺');
  // bán kính ion: hai ion kề nhau chạm nhau (r Na⁺ + r Cl⁻ ≈ a/2)
  near(D.ION['Na+'].r + D.ION['Cl-'].r, 5.64 / 2, 0.02, 'r⁺ + r⁻ = a/2');
  assert.throws(() => CR.nacl(4));
});

test('đợt 4 – phức chất: 5 mẫu (số phối trí, hình học, công thức, điện tích), thay phối tử, cis/trans MA₂B₂ – MA₄B₂', () => {
  const want = { cu_aq: [6, 'octahedral', '[Cu(H₂O)₆]²⁺', 2], cu_nh3: [4, 'square-planar', '[Cu(NH₃)₄]²⁺', 2], pt: [4, 'square-planar', '[PtCl₂(NH₃)₂]', 0],
    co: [6, 'octahedral', '[CoCl₂(NH₃)₄]⁺', 1], zn: [4, 'tetrahedral', '[Zn(NH₃)₄]²⁺', 2] };
  for (const [k, [cn, geo, f, q]] of Object.entries(want)) { const t = CR.CX_TPL[k].cx, x = CR.complex(t.geom, t.center, t.ligands), r = CR.cxMol(x), m = r.mol;
    assert.equal(JSON.stringify([x.ligands.length, x.geom, CR.cxFormula(x), CR.charge(x), M.charge(m)]), JSON.stringify([cn, geo, f, q, q]), k);
    assert.ok(M.check(m).ok, k + ' ' + JSON.stringify(M.check(m).issues));
    // nguyên tử cho hướng vào tâm: liên kết cho – nhận từ nguyên tử cho tới nguyên tử trung tâm, độ dài = tổng bán kính cộng hóa trị
    const dat = m.bonds.filter((b) => b.d); assert.equal(dat.length, cn, k + ' số liên kết cho – nhận');
    dat.forEach((b) => { assert.equal(b.b, 0); near(G.dist(m, b.a, 0), D.get('Cu').rc * 0 + D.get(m.atoms[0].el).rc + D.get(m.atoms[b.a].el).rc, 1e-9, k); assert.equal(r.map[b.a] >= 0, true); });
    // góc giữa các liên kết cho – nhận đúng hình học (bát diện, vuông phẳng 90° / 180°, tứ diện 109,5°)
    const ang = []; for (let i = 0; i < dat.length; i++) for (let j = i + 1; j < dat.length; j++) ang.push(Math.round(G.angle(m, dat[i].a, 0, dat[j].a) * 10) / 10);
    const set = [...new Set(ang)].sort((a, b) => a - b).join(); assert.equal(set, geo === 'tetrahedral' ? '109.5' : '90,180', k + ' góc'); }
  // thay 4 H₂O bằng NH₃ trong [Cu(H₂O)₆]²⁺
  let x = CR.complex('octahedral', { el: 'Cu', ox: 2 }, Array(6).fill('H2O')); for (const i of [0, 1, 2, 3]) x = CR.replaceLigand(x, i, 'NH3');
  assert.equal(CR.cxFormula(x), '[Cu(H₂O)₂(NH₃)₄]²⁺'); assert.equal(CR.charge(x), 2);
  x = CR.replaceLigand(x, 4, 'Cl'); assert.equal(CR.cxFormula(x), '[CuCl(H₂O)(NH₃)₄]⁺'); assert.equal(CR.charge(x), 1);
  x = CR.replaceLigand(x, 5, 'OH'); assert.equal(CR.cxFormula(x), '[CuCl(NH₃)₄(OH)]'); assert.equal(CR.replaceLigand(x, 9, 'NH3'), null); assert.equal(CR.replaceLigand(x, 0, 'CN'), null);
  // IUPAC 2005: phối tử theo thứ tự chữ cái của công thức, không xét điện tích (Cl, H₂O, NH₃, OH)
  assert.equal(CR.LORD.join(','), 'Cl,H2O,NH3,OH');
  assert.equal(CR.cxFormula(CR.complex('square-planar', { el: 'Cu', ox: 2 }, ['NH3', 'OH', 'NH3', 'NH3'])), '[Cu(NH₃)₃(OH)]⁺');
  assert.equal(CR.cxFormula(CR.complex('octahedral', { el: 'Co', ox: 3 }, ['H2O', 'Cl', 'NH3', 'NH3', 'NH3', 'NH3'])), '[CoCl(H₂O)(NH₃)₄]²⁺');
  // đồng phân
  const pt = CR.CX_TPL.pt.cx, co = CR.CX_TPL.co.cx;
  assert.equal(CR.isomer(pt).type, 'cis'); const pt2 = CR.flipIsomer(pt); assert.equal(CR.isomer(pt2).type, 'trans'); assert.equal(CR.isomer(CR.flipIsomer(pt2)).type, 'cis');
  assert.equal(CR.cxFormula(pt2), '[PtCl₂(NH₃)₂]', 'đổi đồng phân không đổi công thức');
  assert.equal(CR.isomer(co).type, 'trans'); const co2 = CR.flipIsomer(co); assert.equal(CR.isomer(co2).type, 'cis'); assert.equal(CR.isomer(CR.flipIsomer(co2)).type, 'trans');
  assert.equal(JSON.stringify(['cu_aq', 'zn', 'cu_nh3'].map((k) => CR.isomer(CR.CX_TPL[k].cx).why)), JSON.stringify(['same', 'tet', 'same']));
  assert.equal(CR.isomer(CR.complex('octahedral', { el: 'Co', ox: 3 }, ['NH3', 'NH3', 'NH3', 'Cl', 'Cl', 'Cl'])).why, 'form', 'MA₃B₃ (fac/mer) ngoài phạm vi');
  assert.equal(CR.flipIsomer(CR.CX_TPL.zn.cx), null);
  // trans trong bát diện: hai Cl đối diện, góc Cl–Co–Cl 180°; cis 90°
  const ang = (cx) => { const r = CR.cxMol(cx), m = r.mol, cl = m.atoms.map((a, i) => (a.el === 'Cl' ? i : -1)).filter((i) => i > 0); return Math.round(G.angle(m, cl[0], 0, cl[1])); };
  assert.equal(ang(co) + '/' + ang(co2), '180/90');
  assert.throws(() => CR.complex('octahedral', { el: 'Cu', ox: 2 }, ['H2O']));
});

test('đợt 4 – tinh thể kim loại (mở rộng): số nguyên tử mỗi ô 2, 4, 6; số phối trí; nguyên tử kề nhau chạm nhau', () => {
  const want = { bcc: [9, 2, 8, 'Fe'], fcc: [14, 4, 12, 'Cu'], hcp: [17, 6, 12, 'Mg'] };
  for (const [t, [n, per, cn, el]] of Object.entries(want)) { const x = CR.metal(t), c = CR.countCell(x)[el], m = CR.toMol(x);
    assert.equal(JSON.stringify([x.ions.length, c.total, x.per, x.cn, x.ext, CR.formula(x)]), JSON.stringify([n, per, per, cn, true, el]), t);
    let dmin = 9; for (let i = 0; i < m.atoms.length; i++) for (let j = i + 1; j < m.atoms.length; j++) dmin = Math.min(dmin, G.dist(m, i, j));
    near(dmin, 2 * x.r, t === 'hcp' ? 0.02 : 1e-9, t + ' 2r'); assert.equal(m.bonds.length, 0); }
  assert.equal(JSON.stringify(CR.countCell(CR.metal('hcp')).Mg), JSON.stringify({ corner: 12, edge: 0, face: 2, body: 3, total: 6 }));
  const b = CR.metal('bcc'), body = b.ions.findIndex((o) => o.site === 'body'), nb = CR.neighbors(b, body);
  assert.equal(nb.length, 8); nb.forEach((v) => near(v.d, Math.sqrt(3) * 2.87 / 2, 1e-9, 'bcc √3a/2'));
  assert.equal(CR.edges(CR.metal('hcp')).length, 18); assert.throws(() => CR.metal('xyz'));
});

test('đợt 4 – tệp tinh thể, phức chất (v:1, trường crystal / complex); tệp cũ và bản đọc cũ', () => {
  const f = CR.crystalFile({ type: 'nacl', n: 3, count: true }, { name: 'Tinh thể NaCl' });
  assert.equal(JSON.stringify(CR.readSpecial(JSON.parse(JSON.stringify(f)))), JSON.stringify({ crystal: { type: 'nacl', n: 3, count: true } }));
  assert.equal(f.v, 1); assert.equal(f.mol, undefined, 'tệp tinh thể không có mol');
  assert.throws(() => M.fromFile(f), /không phải phân tử/, 'bản đọc cũ báo không mở được tệp tinh thể');
  assert.equal(JSON.stringify(CR.readSpecial(CR.crystalFile({ type: 'fcc' }))), JSON.stringify({ crystal: { type: 'fcc', n: 1, count: false } }));
  assert.throws(() => CR.readSpecial(CR.crystalFile({ type: 'nacl', n: 5 }))); assert.throws(() => CR.readSpecial(CR.crystalFile({ type: 'cscl', n: 1 })));
  let cx = CR.flipIsomer(CR.CX_TPL.pt.cx); cx = CR.replaceLigand(cx, 2, 'H2O');
  const cf = JSON.parse(JSON.stringify(CR.complexFile(cx, { view: { zoom: 1.5 } })));
  const r = CR.readSpecial(cf).complex;
  assert.equal(JSON.stringify([r.geom, r.center, r.ligands, CR.cxFormula(r), CR.isomer(r).type]), JSON.stringify([cx.geom, cx.center, cx.ligands, CR.cxFormula(cx), CR.isomer(cx).type]));
  assert.equal(cf.name, CR.cxFormula(cx)); assert.equal(cf.view.zoom, 1.5);
  const old = M.fromFile(cf); assert.equal(old.atoms.length, CR.cxMol(cx).mol.atoms.length, 'bản đọc cũ mở tệp phức thành phân tử thường'); assert.equal(old.bonds.filter((b) => b.d).length, 4);
  // tệp phân tử đợt 1–3: không có trường mới
  const mf = M.toFile(lib('CH4'), { name: 'Methane', lib: 'CH4' }); assert.equal(CR.readSpecial(mf), null); assert.equal(M.fromFile(mf).atoms.length, 5);
  assert.equal(CR.readSpecial({ kind: 'khac', crystal: { type: 'nacl', n: 1 } }), null);
});
