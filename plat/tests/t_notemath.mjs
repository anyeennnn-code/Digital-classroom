// Kiểm thử đơn vị NoteMath (không cần trình duyệt), chạy trong thư mục plat:  node --test tests/t_notemath.mjs
// Chuyển từ tests/core.test.mjs, logic.test.mjs, modules.test.mjs của repo noteMath cũ. Phần biểu thức và máy tính
// của noteMath đã bỏ (dùng lõi tính toán và Giả lập máy tính của BITEX EduHub), kiểm thử của chúng nằm ở tests/t_core*.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const PLAT = join(dirname(fileURLToPath(import.meta.url)), '..'), MD = join(PLAT, 'modules');
const NMIDS = ['notebook', 'library', 'pen', 'shapes', 'mindmap', 'formula', 'ruler', 'edit', 'media', 'settings'];
// nạp mã NoteMath như trang thật: notemath (lõi) rồi từng nm_<id>, theo thứ tự tệp trong module.json
globalThis.window = globalThis;
const load = (dir) => { const m = JSON.parse(readFileSync(join(MD, dir, 'module.json'), 'utf8')); for (const f of m.files) { if (f === 'start.js' || f === 'en.js') continue; /* hai tệp này cần trang thật (curView, I18N) */ vm.runInThisContext(readFileSync(join(MD, dir, f), 'utf8'), { filename: dir + '/' + f }); } return m; };
load('notemath'); const NMMODS = NMIDS.map((id) => load('nm_' + id));
const req = (id) => globalThis.NM.req(id);

// ===== lõi =====
// Kiểm tra lõi: cách ly lỗi giữa các module, khôi phục dữ liệu, bật/tắt module & tính năng.
const { createEventBus } = req('core/eventBus');
const { createLogger } = req('core/logger');
const { createStore } = req('core/store');
const { createSettings, createMemoryStorage } = req('core/settings');
const { createI18n } = req('core/i18n');
const { createRegistry, validateModule } = req('core/registry');
const { normalizeCombo } = req('core/keys');

function makeSystem() {
  const logger = createLogger({ echo: false });
  let registry;
  const bus = createEventBus({ onError: (e, o, w) => registry.reportError(o, e, w) });
  const settings = createSettings(bus, createMemoryStorage());
  const i18n = createI18n(() => settings.get('language'));
  const store = createStore(bus);
  registry = createRegistry({ bus, store, logger, settings, i18n });
  return { bus, store, settings, registry, logger };
}

const mod = (id, init, extra = {}) => ({
  id, name: id, version: '1.0.0',
  features: [1, 2, 3, 4, 5].map((n) => ({ id: `f${n}`, name: `F${n}` })),
  init, ...extra,
});

test('module khởi tạo lỗi không chặn module khác', async () => {
  const { registry } = makeSystem();
  let bInit = false;
  registry.register(mod('a', () => { throw new Error('hỏng'); }));
  registry.register(mod('b', () => { bInit = true; }));
  await registry.initAll();
  assert.equal(registry.get('a').status, 'failed');
  assert.equal(registry.get('b').status, 'active');
  assert.ok(bInit);
});

test('lỗi trong listener của module A không ảnh hưởng listener của module B', async () => {
  const { registry, bus } = makeSystem();
  let got = 0;
  registry.register(mod('a', (ctx) => ctx.bus.on('ping', () => { throw new Error('boom'); })));
  registry.register(mod('b', (ctx) => ctx.bus.on('ping', () => { got++; })));
  await registry.initAll();
  bus.emit('ping');
  assert.equal(got, 1);
  assert.equal(registry.get('a').status, 'degraded');
  assert.equal(registry.get('a').errorCount, 1);
  assert.equal(registry.get('b').status, 'active');
});

test('lỗi dồn dập → module tự cách ly, callback ngừng chạy', async () => {
  const { registry, bus } = makeSystem();
  let calls = 0;
  registry.register(mod('a', (ctx) => ctx.bus.on('ping', () => { calls++; throw new Error('x'); })));
  await registry.initAll();
  for (let i = 0; i < 15; i++) bus.emit('ping');
  assert.equal(registry.get('a').status, 'quarantined');
  assert.equal(calls, 10);
  registry.setModuleEnabled('a', true); // bật lại → hết cách ly
  assert.equal(registry.get('a').status, 'active');
});

test('mutator ném lỗi → tài liệu được khôi phục nguyên trạng', async () => {
  const { registry, store } = makeSystem();
  let ctxA;
  registry.register(mod('a', (ctx) => { ctxA = ctx; }));
  await registry.initAll();
  const before = JSON.stringify(store.getDoc().pages);
  assert.throws(() => ctxA.store.commitDoc((d) => { d.pages.length = 0; throw new Error('giữa chừng'); }));
  assert.equal(JSON.stringify(store.getDoc().pages), before);
});

test('tắt tính năng → lệnh của tính năng đó không chạy; tính năng khác vẫn chạy', async () => {
  const { registry } = makeSystem();
  registry.register(mod('a', (ctx) => {
    ctx.commands.register('one', () => 1, { feature: 'f1' });
    ctx.commands.register('two', () => 2, { feature: 'f2' });
  }));
  await registry.initAll();
  registry.setFeatureEnabled('a', 'f1', false);
  assert.equal(registry.commands.execute('a.one'), undefined);
  assert.equal(registry.commands.execute('a.two'), 2);
  registry.setFeatureEnabled('a', 'f1', true);
  assert.equal(registry.commands.execute('a.one'), 1);
});

test('tắt module → mọi callback của nó dừng, gọi lệnh từ module khác trả undefined', async () => {
  const { registry, bus } = makeSystem();
  let hits = 0;
  registry.register(mod('a', (ctx) => { ctx.bus.on('ping', () => hits++); ctx.commands.register('x', () => 'ok'); }));
  registry.register(mod('b', () => {}));
  await registry.initAll();
  registry.setModuleEnabled('a', false);
  bus.emit('ping');
  assert.equal(hits, 0);
  assert.equal(registry._context('b').commands.execute('a.x'), undefined);
  registry.setModuleEnabled('a', true);
  bus.emit('ping');
  assert.equal(hits, 1);
});

test('trạng thái tắt module được lưu vào cài đặt', async () => {
  const { registry, settings } = makeSystem();
  registry.register(mod('a', () => {}));
  await registry.initAll();
  registry.setModuleEnabled('a', false);
  assert.deepEqual(settings.get('disabledModules'), ['a']);
});

test('module sai cấu trúc bị từ chối với thông báo rõ ràng', () => {
  assert.ok(validateModule({}).length > 0);
  assert.ok(validateModule(mod('Bad Id', () => {})).some((e) => e.includes('id')));
  assert.equal(validateModule(mod('good', () => {})).length, 0);
  const { registry } = makeSystem();
  registry.registerBroken('ghost', new Error('SyntaxError'));
  assert.equal(registry.get('ghost').status, 'failed');
});

test('hoàn tác / làm lại', () => {
  const { store } = makeSystem();
  store.addObjects([{ id: 'o1', type: 't', x: 0, y: 0, w: 1, h: 1 }]);
  store.addObjects([{ id: 'o2', type: 't', x: 0, y: 0, w: 1, h: 1 }]);
  assert.equal(store.currentPage().objects.length, 2);
  store.undo();
  assert.equal(store.currentPage().objects.length, 1);
  store.redo();
  assert.equal(store.currentPage().objects.length, 2);
});

test('self-test của module chạy và báo kết quả', async () => {
  const { registry } = makeSystem();
  registry.register(mod('a', () => {}, { selfTest: () => [{ name: 'x', pass: true }, { name: 'y', pass: false }] }));
  await registry.initAll();
  const r = await registry.runSelfTest('a');
  assert.equal(r.find((x) => x.name === 'x').pass, true);
  assert.equal(r.find((x) => x.name === 'y').pass, false);
});

test('chuẩn hoá tổ hợp phím', () => {
  assert.equal(normalizeCombo('Shift+Ctrl+S'), 'ctrl+shift+s');
  assert.equal(normalizeCombo('cmd+z'), 'ctrl+z');
  assert.equal(normalizeCombo('ctrl+shift++'), 'ctrl+shift++');
});

// ---------- Hoàn tác sao-chép-khi-ghi & kho tài sản ----------
const { normalizeDoc, createPage } = req('core/store');

function bigStore(pages = 40, perPage = 150) {
  const { store } = makeSystem();
  store.commitDoc((d) => {
    d.pages = Array.from({ length: pages }, () => {
      const p = createPage();
      for (let i = 0; i < perPage; i++) p.objects.push({ id: `o${i}`, type: 'stroke', x: i, y: i, w: 10, h: 10, data: { points: Array.from({ length: 200 }, (_, k) => k) } });
      return p;
    });
  }, { pages: [] });
  return store;
}

test('sửa 1 trang chỉ sao chép trang đó; các trang khác dùng chung (không tốn bộ nhớ)', () => {
  const store = bigStore();
  const before = store.getDoc().pages.slice();
  store.addObjects([{ id: 'n', type: 't', x: 0, y: 0, w: 1, h: 1 }]);
  const after = store.getDoc().pages;
  assert.notEqual(after[0], before[0]);               // trang hiện tại: bản sao mới
  for (let i = 1; i < after.length; i++) assert.equal(after[i], before[i]); // trang khác: dùng chung
  store.undo();
  assert.equal(store.currentPage().objects.length, 150);
  store.redo();
  assert.equal(store.currentPage().objects.length, 151);
});

test('hoàn tác nhanh với sổ lớn (40 trang × 150 nét)', () => {
  const store = bigStore();
  const t0 = performance.now();
  for (let i = 0; i < 50; i++) store.addObjects([{ id: `n${i}`, type: 't', x: 0, y: 0, w: 1, h: 1 }]);
  for (let i = 0; i < 50; i++) store.undo();
  const ms = (performance.now() - t0) / 100;
  assert.equal(store.currentPage().objects.length, 150);
  assert.ok(ms < 40, `trung bình ${ms.toFixed(1)}ms mỗi thao tác`);
});

test('sửa nhầm trang ngoài phạm vi bị chặn và dữ liệu được khôi phục', () => {
  const store = bigStore(3, 2);
  store.addObjects([{ id: 'x', type: 't', x: 0, y: 0, w: 1, h: 1 }]); // đóng băng các trang trong lịch sử
  const snap = JSON.stringify(store.getDoc().pages);
  assert.throws(() => store.commitDoc((d) => { d.pages[2].objects.push({}); }), /ngoài phạm vi/);
  assert.equal(JSON.stringify(store.getDoc().pages), snap);
  assert.ok(store.commitDoc((d) => { d.pages[2].objects.push({ id: 'y', type: 't', x: 0, y: 0, w: 1, h: 1 }); }, { pages: [2] }));
  assert.equal(store.getDoc().pages[2].objects.length, 3);
});

test('ảnh nằm trong kho tài sản, không bị sao chép khi hoàn tác; xuất file bỏ ảnh thừa', () => {
  const { store } = makeSystem();
  const big = 'data:image/png;base64,' + 'A'.repeat(200000);
  const id = store.addAsset(big);
  assert.equal(store.addAsset(big), id); // cùng ảnh → cùng id
  store.addObjects([{ id: 'img', type: 'image', x: 0, y: 0, w: 1, h: 1, data: { assetId: id } }]);
  store.addAsset('data:image/png;base64,THUA');
  const out = store.exportDoc();
  assert.deepEqual(Object.keys(out.assets), [id]);
  store.undo();
  assert.equal(store.getAsset(id), big); // kho tài sản giữ nguyên sau hoàn tác
});

test('mở sổ định dạng cũ (.nrn, ảnh nhúng) tự nâng cấp sang kho tài sản', () => {
  const d = normalizeDoc({ format: 'nrn', pages: [{ background: { src: 'data:image/png;base64,BG' }, objects: [{ type: 'image', x: 0, y: 0, w: 1, h: 1, data: { src: 'data:image/png;base64,IM' } }] }] });
  assert.equal(d.format, 'nmath');
  const bg = d.pages[0].background.assetId, im = d.pages[0].objects[0].data.assetId;
  assert.equal(d.assets[bg], 'data:image/png;base64,BG');
  assert.equal(d.assets[im], 'data:image/png;base64,IM');
  assert.equal(d.pages[0].objects[0].data.src, undefined);
});

test('kho khoá–giá trị bộ nhớ: lưu bản sao độc lập, liệt kê theo tiền tố', async () => {
  const { createMemoryKV } = req('core/kv');
  const kv = createMemoryKV();
  const v = { a: [1] };
  await kv.set('lib.x', v);
  v.a.push(2);
  assert.deepEqual(await kv.get('lib.x'), { a: [1] });
  await kv.set('other', 1);
  assert.deepEqual(await kv.keys('lib.'), ['lib.x']);
});

test('kho: IndexedDB mở chậm thì lưu tạm ở localStorage; lần sau gộp lại (chỉ mục hợp theo id, sổ chưa có thì chép), xoá bản tạm', async () => {
  const { createMemoryKV, mergeFromLocalStorage } = req('core/kv');
  const { libMerge, mergeIndex } = req('modules/library/logic');
  const m = new Map(), ls = { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  const idb = createMemoryKV();
  await idb.set('lib.index', { projects: [{ id: 'p1' }], notebooks: [{ id: 'a', updated: 1 }], folders: [] });
  await idb.set('lib.doc.a', { id: 'a', name: 'Cũ' });
  ls.setItem('phs.notemath.kv.lib.index', JSON.stringify({ projects: [], notebooks: [{ id: 'b', updated: 2 }], folders: [] }));
  ls.setItem('phs.notemath.kv.lib.doc.b', JSON.stringify({ id: 'b', name: 'Lưu tạm' }));
  ls.setItem('khac', '1');
  assert.equal(await mergeFromLocalStorage(idb, libMerge, ls), 2);
  const ix = await idb.get('lib.index');
  assert.deepEqual(ix.notebooks.map((n) => n.id), ['a', 'b']);
  assert.deepEqual(ix.projects.map((n) => n.id), ['p1']);
  assert.equal((await idb.get('lib.doc.b')).name, 'Lưu tạm');
  assert.equal((await idb.get('lib.doc.a')).name, 'Cũ');
  assert.equal(ls.getItem('phs.notemath.kv.lib.doc.b'), null);
  assert.equal(ls.getItem('khac'), '1');
  assert.equal(await mergeFromLocalStorage(idb, libMerge, ls), 0);
  assert.deepEqual(mergeIndex({ notebooks: [{ id: 'a', updated: 1 }] }, { notebooks: [{ id: 'a', updated: 5, name: 'mới' }] }).notebooks, [{ id: 'a', updated: 5, name: 'mới' }]);
});

// ===== logic từng phân hệ =====
// Kiểm tra logic thuần của từng module (không cần trình duyệt).

const { createMemoryKV } = req('core/kv');
const { createLibrary, normalizeText } = req('modules/library/logic');
const { buildPdf, fitInside } = req('modules/media/logic');
const { resizeBox, mapRect, handleAt } = req('modules/edit/logic');
const { sampleFunction, niceStep, splitFunctions } = req('modules/shapes/logic');
const { parseDoc, serializeDoc, movePage } = req('modules/notebook/logic');
const { createEmptyDoc } = req('core/store');

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);

test('thư viện: project, lưu, tìm không dấu, chuyển, xóa (kho bất đồng bộ)', async () => {
  const lib = createLibrary(createMemoryKV());
  const p = await lib.createProject('Lớp 10A1');
  await assert.rejects(() => lib.createProject('  '));
  const doc = { format: 'nmath', id: 'n1', name: 'Đại số – Hàm số bậc hai', pages: [{}], meta: { projectId: p.id } };
  await Promise.all([lib.saveNotebook(doc), lib.saveNotebook({ ...doc, id: 'n2', name: 'Hình học', meta: {} })]);
  assert.equal(normalizeText('Đại Số'), 'dai so');
  assert.equal((await lib.list({ query: 'ham so' })).length, 1);
  assert.equal((await lib.list({ projectId: p.id })).length, 1);
  assert.equal((await lib.list({ projectId: 'none' })).length, 1);
  await lib.move('n2', p.id);
  assert.equal((await lib.list({ projectId: p.id })).length, 2);
  await lib.deleteProject(p.id);
  assert.equal((await lib.list({ projectId: 'none' })).length, 2);
  assert.equal((await lib.loadNotebook('n1')).meta.projectId, null);
  await lib.remove('n1');
  assert.equal(await lib.has('n1'), false);
});

test('thư viện: chuyển dữ liệu cũ từ localStorage sang kho mới', async () => {
  const ls = createMemoryStorage();
  ls.setItem('nr.lib.index', JSON.stringify({ projects: [{ id: 'p1', name: 'Cũ' }], notebooks: [{ id: 'a', name: 'Sổ cũ', updated: 1, pages: 1 }] }));
  ls.setItem('nr.lib.doc.a', JSON.stringify({ format: 'nrn', id: 'a', name: 'Sổ cũ', pages: [{ objects: [] }] }));
  const lib = createLibrary(createMemoryKV());
  assert.equal(await lib.migrateFromLocalStorage(ls), 1);
  assert.equal((await lib.loadNotebook('a')).name, 'Sổ cũ');
  assert.equal((await lib.projects()).length, 1);
  assert.equal(ls.getItem('nr.lib.index'), null);
  assert.equal(await lib.migrateFromLocalStorage(ls), 0); // chạy lại an toàn
});

test('xuất PDF: cấu trúc file và bảng xref đúng byte offset', () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 1, 2, 3, 0xff, 0xd9]);
  const pdf = buildPdf([{ jpeg, width: 10, height: 14 }]);
  const text = Buffer.from(pdf).toString('latin1');
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.ok(text.trimEnd().endsWith('%%EOF'));
  const xref = Number(/startxref\n(\d+)/.exec(text)[1]);
  assert.equal(text.slice(xref, xref + 4), 'xref');
  // offset của object 1 phải trỏ đúng "1 0 obj"
  const off1 = Number(/xref\n0 \d+\n0000000000 65535 f \n(\d{10})/.exec(text)[1]);
  assert.equal(text.slice(off1, off1 + 7), '1 0 obj');
  assert.deepEqual(fitInside(100, 50, 400, 400), { w: 100, h: 50, scale: 1 });
});

test('chỉnh sửa: tay nắm, đổi cỡ, ánh xạ khung', () => {
  const b = { x: 10, y: 10, w: 100, h: 100 };
  assert.equal(handleAt(b, { x: 10, y: 10 }, 3), 'nw');
  const nb = resizeBox(b, 'ne', { x: 210, y: -90 });
  assert.deepEqual(nb, { x: 10, y: -90, w: 200, h: 200 });
  assert.deepEqual(mapRect({ x: 60, y: 60, w: 50, h: 50 }, b, nb), { x: 110, y: 10, w: 100, h: 100 });
});

test('đồ thị: lấy mẫu, bước trục, tách hàm', () => {
  assert.equal(sampleFunction((x) => Math.sqrt(x), -1, 1, -1, 1, 100).length, 1);
  assert.equal(sampleFunction((x) => Math.tan(x), -3, 3, -5, 5, 600).length >= 2, true);
  assert.equal(niceStep(20), 2);
  assert.deepEqual(splitFunctions('x^2\n y = 2x; '), ['x^2', '2x']);
});

test('sổ: lưu/mở file .nmath, đổi thứ tự trang, chuẩn hoá dữ liệu hỏng', () => {
  const d = createEmptyDoc('A');
  const back = normalizeDoc(parseDoc(serializeDoc(d)));
  assert.equal(back.id, d.id);
  assert.throws(() => parseDoc('không phải json'), /hỏng/);
  const pages = ['a', 'b'];
  assert.equal(movePage(pages, 1, 1), -1);
  const messy = normalizeDoc({ format: 'nmath', pages: [{ objects: [null, { type: 'x', x: 1, y: 1 }, { type: 'y', x: 'bad' }] }] });
  assert.equal(messy.pages[0].objects.length, 1);
});

// ===== giai đoạn 3: viết tay, giấy, xuất theo trang =====
test('bút: nhận dạng nét thẳng, hình (tròn, elip, tam giác, chữ nhật, đa giác), nét cong giữ nguyên', () => {
  const L = req('modules/pen/logic');
  const j = (k) => ((k * 7919) % 5) - 2; // nhiễu cố định để kết quả ổn định
  const seg = (pts) => { const o = []; let k = 0; for (let i = 0; i < pts.length - 1; i++) for (let t = 0; t < 1; t += 0.05) o.push(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t + j(k++), pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t + j(k++)); o.push(...pts[pts.length - 1]); return o; };
  const ring = (rx, ry) => { const o = []; for (let k = 0; k <= 60; k++) { const a = (k / 60) * 2 * Math.PI; o.push(300 + rx * Math.cos(a) + j(k), 300 + ry * Math.sin(a) + j(k + 1)); } return o; };
  assert.equal(L.recognizeShape(ring(100, 100)).kind, 'circle');
  assert.equal(L.recognizeShape(ring(150, 70)).kind, 'ellipse');
  assert.equal(L.recognizeShape(seg([[100, 100], [300, 120], [180, 300], [102, 104]])).kind, 'triangle');
  const r = L.recognizeShape(seg([[100, 100], [400, 102], [398, 300], [101, 298], [100, 104]]));
  assert.equal(r.kind, 'rectangle'); assert.equal(r.points.length, 10);
  const pent = []; for (let k = 0; k <= 5; k++) { const a = (k / 5) * 2 * Math.PI - Math.PI / 2; pent.push([300 + 120 * Math.cos(a), 300 + 120 * Math.sin(a)]); }
  assert.equal(L.recognizeShape(seg(pent)).kind, 'polygon');
  const wave = []; for (let k = 0; k < 40; k++) wave.push(k * 10, 30 * Math.sin(k / 3));
  assert.equal(L.recognizeShape(wave), null);
  assert.equal(L.isNearlyStraight(wave), false);
  assert.equal(L.isNearlyStraight(seg([[0, 0], [200, 30]])), true);
});

test('bút: tẩy từng đoạn, toạ độ tuyệt đối, lực nhấn theo tốc độ, 5 loại bút', () => {
  const L = req('modules/pen/logic');
  const runs = L.eraseFromPolyline([0, 0, 200, 0], [100, 0], 10);
  assert.equal(runs.length, 2);
  assert.ok(runs[0][runs[0].length - 2] < 92 && runs[1][0] > 108);
  assert.equal(L.eraseFromPolyline([0, 0, 200, 0], [100, 50], 10), null);
  assert.deepEqual(L.absPoints({ x: 10, y: 20, w: 200, h: 100, w0: 100, h0: 100, data: { points: [0, 0, 50, 50] } }), [10, 20, 110, 70]);
  const pr = L.speedPressure([0, 0, 2, 0, 4, 0, 30, 0, 60, 0, 62, 0, 64, 0]);
  assert.equal(pr.length, 7); assert.ok(pr.every((v) => v > 0 && v <= 1));
  assert.deepEqual(L.PEN_TYPES.map((x) => x.value), ['ball', 'felt', 'fountain', 'pencil', 'brush']);
  assert.equal(L.DEFAULT_SLOTS.length, 5);
});

test('giấy: khổ A0–A8, Letter, Legal, Tabloid, hướng ngang; chọn trang khi xuất', () => {
  const { pageSize, PAPER_SIZES } = req('core/objects');
  assert.deepEqual([pageSize({}).W, pageSize({}).H], [1000, 1414]);
  assert.deepEqual([pageSize({ size: 'A3' }).W, pageSize({ size: 'A3' }).H], [1414, 2000]);
  assert.deepEqual([pageSize({ size: 'A4', orient: 'landscape' }).W, pageSize({ size: 'A4', orient: 'landscape' }).H], [1414, 1000]);
  assert.equal(Object.keys(PAPER_SIZES).length, 12);
  const { parsePageRange } = req('modules/media/logic');
  assert.deepEqual(parsePageRange('1-3, 8, 2', 10), [0, 1, 2, 7]);
  assert.deepEqual(parsePageRange('5-3; 20', 6), [2, 3, 4]);
  assert.throws(() => parsePageRange('1-a', 5), /Không hiểu/);
});

// ===== giai đoạn 4: tổ chức sổ =====
test('sheet: sổ mới có 1 sheet; sổ cũ tự nâng cấp; trang trỏ sheet lạ về sheet đầu; sheet rỗng bị bỏ', () => {
  const { createEmptyDoc, normalizeDoc } = req('core/store');
  const d = createEmptyDoc();
  assert.equal(d.sheets.length, 1); assert.equal(d.pages[0].sheet, d.sheets[0].id);
  const old = normalizeDoc({ format: 'nrn', pages: [{ objects: [] }, { objects: [] }] });
  assert.equal(old.sheets.length, 1); assert.ok(old.pages.every((p) => p.sheet === old.sheets[0].id));
  const odd = normalizeDoc({ format: 'nmath', sheets: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], pages: [{ sheet: 'a', objects: [] }, { sheet: 'zz', objects: [] }] });
  assert.deepEqual(odd.pages.map((p) => p.sheet), ['a', 'a']); assert.deepEqual(odd.sheets.map((x) => x.id), ['a']);
});

test('sheet: hoàn tác thêm sheet trả lại đúng danh sách sheet', () => {
  const { createEmptyDoc, createPage, createSheet, createStore } = req('core/store');
  const { createEventBus } = req('core/eventBus');
  const st = createStore(createEventBus());
  st.commitDoc((d) => { const sh = createSheet('Sheet 2'); d.sheets.push(sh); d.pages.push(createPage(sh.id)); }, { pages: [] });
  assert.equal(st.getDoc().sheets.length, 2);
  st.undo();
  assert.equal(st.getDoc().sheets.length, 1); assert.equal(st.getDoc().pages.length, 1);
});

test('thư viện: thư mục con trong project, chuyển sổ vào thư mục, xóa thư mục giữ sổ', async () => {
  const { createMemoryKV } = req('core/kv');
  const { createLibrary } = req('modules/library/logic');
  const { createEmptyDoc } = req('core/store');
  const lib = createLibrary(createMemoryKV());
  const pj = await lib.createProject('Toán 10');
  const fd = await lib.createFolder(pj.id, 'Chương 1', '#2a9d3f');
  await assert.rejects(() => lib.createFolder('khong-co', 'X'), /project/);
  const d = createEmptyDoc('Bài 1'); await lib.saveNotebook(d);
  await lib.move(d.id, null, fd.id);
  assert.equal((await lib.list({ folderId: fd.id })).length, 1);
  assert.equal((await lib.list({ projectId: pj.id })).length, 1);
  assert.equal((await lib.loadNotebook(d.id)).meta.folderId, fd.id);
  await lib.updateFolder(fd.id, { name: 'Chương 1 – Hàm số' });
  assert.equal((await lib.folders(pj.id))[0].name, 'Chương 1 – Hàm số');
  await lib.deleteFolder(fd.id);
  assert.equal((await lib.list({ projectId: pj.id })).length, 1);
  assert.equal((await lib.list({ folderId: 'none' })).length, 1);
});

test('chỉnh sửa: khoanh vùng tự do, gộp nét thành từ, căn đáy từ theo dòng kẻ', () => {
  const L = req('modules/edit/logic');
  const sq = [0, 0, 100, 0, 100, 100, 0, 100];
  assert.equal(L.pointInPolygon(50, 50, sq), true); assert.equal(L.pointInPolygon(150, 50, sq), false);
  assert.deepEqual(L.paperLines('lines'), { step: 36, from: 90 }); assert.equal(L.paperLines('blank'), null);
  const g = L.groupWords([{ x: 0, y: 100, w: 20, h: 30 }, { x: 25, y: 105, w: 20, h: 25 }, { x: 120, y: 100, w: 20, h: 30 }]);
  assert.equal(g.length, 2);
  assert.equal(L.snapToLine(125, { step: 36, from: 90 }), 1); assert.equal(L.snapToLine(130, { step: 36, from: 90 }), -4);
});

test('NoteMath có 10 phân hệ con, module.json khớp thư mục, đều cần lõi notemath', () => {
  assert.equal(NMMODS.length, 10);
  for (const m of NMMODS) { assert.ok(m.deps.includes('notemath') && m.deps.includes('core'), m.id); assert.ok(existsSync(join(MD, m.id))); }
});
const { validateModule: vm2 } = req('core/registry');
for (const id of NMIDS) {
  test(`[${id}] cấu trúc hợp lệ, đủ tính năng có mô tả, đã đăng ký`, () => {
    const def = req(`modules/${id}/index`).default;
    assert.deepEqual(vm2(def), []);
    assert.equal(def.id, id);
    assert.ok(def.features.length >= 3, `${id} chỉ có ${def.features.length} tính năng`);
    for (const f of def.features) assert.ok(f.description, `${id}/${f.id} thiếu mô tả`);
    assert.ok(globalThis.NM.added.includes(id));
  });
  test(`[${id}] không dùng mã của phân hệ con khác`, () => {
    const dir = join(MD, 'nm_' + id);
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
      const src = readFileSync(join(dir, file), 'utf8');
      for (const [, target] of src.matchAll(/__req\('([^']+)'\)/g)) {
        assert.ok(target.startsWith('core/') || target.startsWith(`modules/${id}/`), `nm_${id}/${file} dùng "${target}" (vi phạm tính độc lập)`);
      }
    }
  });
}

test('findFreeSpot: chỗ trống không đè đối tượng có sẵn; trang kín thì báo free = false', () => {
  const { findFreeSpot } = req('core/objects');
  const W = 800, H = 1100, a = { x: 250, y: 400, w: 300, h: 200 };
  const p1 = findFreeSpot([], 300, 200, { x: 250, y: 400 }, W, H);
  assert.deepEqual([p1.x, p1.y, p1.free], [250, 400, true]);
  const p2 = findFreeSpot([a], 300, 200, { x: 250, y: 400 }, W, H);
  assert.ok(p2.free && (p2.x + 300 <= a.x || p2.x >= a.x + a.w || p2.y + 200 <= a.y || p2.y >= a.y + a.h));
  const full = [{ x: 0, y: 0, w: W, h: H }];
  assert.equal(findFreeSpot(full, 300, 200, { x: 250, y: 400 }, W, H).free, false);
});

// ===== Sơ đồ tư duy (nm_mindmap/logic) =====
test('Sơ đồ tư duy: thêm nhánh, tự sắp xếp hai bên, không chồng nút', () => {
  const L = req('modules/mindmap/logic'), meas = (s) => s.length * 9;
  const m = L.newMap('Hàm số'), r = L.root(m);
  const kids = ['Tập xác định', 'Đạo hàm', 'Cực trị', 'Tiệm cận', 'Đồ thị'].map((t) => L.addChild(m, r.id, meas, t));
  assert.equal(L.children(m, r.id).length, 5);
  assert.ok(kids.filter((k) => k.x > r.x).length >= 2 && kids.filter((k) => k.x < r.x).length >= 2, 'nhánh lớn chia hai bên');
  const g = L.addChild(m, kids[1].id, meas, 'y′ = 3x² − 3'), g2 = L.addSibling(m, g.id, meas, 'y′ = 0');
  assert.equal(g2.p, kids[1].id); assert.equal(L.depth(m, g2.id), 2);
  const far = (n) => Math.abs(n.x - r.x); assert.ok(far(g) > far(kids[1]) && far(g2) > far(kids[1]) && Math.sign(g.x - r.x) === Math.sign(kids[1].x - r.x), 'nhánh con ở ngoài nhánh cha, cùng phía');
  const B = m.nodes.map((n) => L.box(n, meas));
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    const a = B[i], b = B[j]; assert.ok(!(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h), `nút ${i} chồng nút ${j}`);
  }
  assert.equal(kids[1].stroke, g.stroke, 'nhánh con cùng màu nhánh lớn');
});
test('Sơ đồ tư duy: 5 hình khung, xóa nhánh, dời nhánh, chọn trúng nút', () => {
  const L = req('modules/mindmap/logic'), meas = (s) => s.length * 9;
  assert.deepEqual(L.SHAPES.map((s) => s.value), ['rect', 'round', 'ellipse', 'hexagon', 'cloud']);
  const sz = L.SHAPES.map((s) => L.nodeSize({ t: 'Nội dung', fs: 18, shape: s.value }, meas));
  assert.ok(sz[2].w > sz[0].w && sz[4].h > sz[0].h, 'elip, đám mây rộng hơn để chữ không tràn');
  const m = L.newMap('A'), r = L.root(m), a = L.addChild(m, r.id, meas, 'B'), b = L.addChild(m, a.id, meas, 'C');
  const bx = b.x; L.move(m, a.id, 40, 10);
  assert.equal(b.x, bx + 40, 'dời nhánh kéo theo nhánh con'); assert.equal(m.auto, false, 'dời tay thì thôi tự sắp xếp');
  assert.equal(L.hit(m, a.x, a.y, meas).id, a.id); assert.equal(L.hit(m, 9999, 9999, meas), null);
  L.remove(m, a.id); assert.equal(m.nodes.length, 1, 'xóa nhánh xóa cả nhánh con');
  assert.equal(L.remove(m, r.id), null, 'xóa gốc là xóa cả sơ đồ');
});
test('Sơ đồ tư duy: khung đối tượng ôm vừa nút, nút giữ nguyên chỗ trên trang khi đã phóng to', () => {
  const L = req('modules/mindmap/logic'), meas = (s) => s.length * 9;
  const o = { x: 100, y: 200, w: 10, h: 10, w0: 10, h0: 10, data: L.newMap('Gốc') };
  L.normalize(o, meas); o.w *= 2; o.h *= 2;   // đã phóng to gấp đôi bằng công cụ Chọn
  const r = L.root(o.data), page = (n) => ({ x: o.x + n.x * o.w / o.w0, y: o.y + n.y * o.h / o.h0 }), before = page(r);
  L.addChild(o.data, r.id, meas, 'Nhánh bên phải'); L.addChild(o.data, r.id, meas, 'Nhánh bên trái'); L.normalize(o, meas);
  const after = page(L.root(o.data));
  assert.ok(Math.abs(after.x - before.x) < 1e-6 && Math.abs(after.y - before.y) < 1e-6, 'nút gốc không bị xô đi');
  const b = L.bounds(o.data, meas); assert.ok(Math.abs(b.x) < 1e-6 && Math.abs(b.y) < 1e-6 && Math.abs(b.w - o.w0) < 1e-6);
});
