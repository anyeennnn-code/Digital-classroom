// Bàn thí nghiệm ba lớp (phiên bản 109): LabCore chạy trong Node không có DOM (không document, không window.$),
// LabView chỉ vẽ – kéo thả, LabShell lo khung; BENCH giữ nguyên API. Môn giả "thu" để thử lõi: thêm, nối dây, thả hóa chất, dời, xoay, xóa,
// sự kiện change, lưu – mở bài, mẫu, Kết thúc khóa thao tác, tick và Dừng, cô lập lỗi của môn, mục đã chuyển sang Mô phỏng.
// Chạy trong plat: node tests/t_labcore.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const results = []; const check = (n, ok, d = '') => { results.push(!!ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const src = (f) => fs.readFileSync(path.resolve('modules/labcore', f), 'utf8');

// ---- tách lớp: lab_core.js không dùng DOM ----
const core = src('lab_core.js');
const dom = core.replace(/\/\*[\s\S]*?\*\//g, '').match(/\bdocument\b|\$\(|\$\$\(|innerHTML|addEventListener|getBoundingClientRect|\btoast\(|fitCanvas|requestAnimationFrame/g);
check('lab_core.js không gọi DOM (document, $, innerHTML, sự kiện, toast, canvas)', !dom, dom && dom.join(','));
const view = src('lab_view.js');
check('lab_view.js không dựng khung (không #bdProps, #bdOut, #bdLib, #bdCat, store)', !/#bdProps|#bdOut|#bdLib|#bdCat|store\./.test(view));
check('builder.js chỉ ghép ba lớp (không còn hàm vẽ, trạng thái riêng)', !/function |fillRect|store\./.test(src('builder.js')) && /LabCore/.test(src('builder.js')) && /LabView/.test(src('builder.js')) && /LabShell/.test(src('builder.js')));

// ---- chạy LabCore trong ngữ cảnh không có DOM ----
const mem = {}, errs = [];
const ctx = { window: {}, console, Math, JSON, Date, Object, Array, String, Number, isFinite,
  store: { get: (k, d) => (k in mem ? JSON.parse(mem[k]) : d), set: (k, v) => { mem[k] = JSON.stringify(v); } },
  PHS: { err: (m, e, w) => errs.push([m, String(e && e.message || e), w]) }, I18N: { t: (s) => s }, lc: (s) => s.charAt(0).toLowerCase() + s.slice(1) };
vm.createContext(ctx); vm.runInContext(core + '\nwindow.LabCore=LabCore;', ctx);
const C = ctx.window.LabCore;
check('LabCore nạp được trong Node, không cần trình duyệt', !!C && typeof C.select === 'function');
const ev = { change: 0, toast: [], sound: 0 }; C.on('change', () => ev.change++); C.on('toast', (m) => ev.toast.push(m)); C.on('sound', () => ev.sound++);
const T = { bat: { n: 'Pin', kind: 'equip', w: 100, h: 40, p: { U: 3 }, terms: () => [[-50, 0], [50, 0]] },
  lamp: { n: 'Đèn', kind: 'equip', w: 60, h: 60, p: {}, terms: () => [[-30, 0], [30, 0]], rot: true },
  cup: { n: 'Cốc', kind: 'equip', w: 80, h: 100, p: {}, accepts: (t) => t === 'acid' },
  acid: { n: 'Axit', kind: 'subst' } };
let sims = 0;
C.reg('thu', { n: 'Thử', T, cats: [{ n: 'Tất cả', items: Object.keys(T) }], sim: (s) => { sims++; s.x.on = s.wires.length >= 2; },
  drop: (s, t, o) => { o.c[t] = (o.c[t] || 0) + 1; return 'Đã thêm ' + t; }, tick: (s, dt) => { s.time += dt; return true; },
  templates: [['Mạch một đèn', (s) => { const b = C.addRaw(s, 'bat', 200, 300), l = C.addRaw(s, 'lamp', 600, 300); C.wireRaw(s, b, 1, l, 0); C.wireRaw(s, l, 1, b, 0); }], ['Bài đã chuyển', () => {}]] });
C.reg('loi', { n: 'Lỗi', T, cats: [], sim: () => { throw new Error('hỏng'); }, templates: [] });
C.mp({ thu: { tpl: ['Bài đã chuyển'], sim: [] } });
let s = C.select('thu');
check('Lần đầu chọn môn: lắp mẫu đầu tiên không thuộc Mô phỏng, đặt tiêu đề', s.items.length === 2 && s.wires.length === 2 && C.title() === 'Mạch một đèn');
check('Thư viện bỏ mục đã chuyển sang Mô phỏng', C.libEntries().map((e) => e.n).join() === 'Mạch một đèn');
C.applyTpl(0); s = C.S();
const n0 = ev.change; C.change();
check('change(): chạy mô hình của môn, báo sự kiện change, lưu vào store bench.thu', sims > 0 && ev.change === n0 + 1 && s.x.on === true && JSON.parse(mem['bench.thu']).items.length === 2);
const cup = C.addItem('cup', 5000, -50);
check('addItem: thiết bị được kẹp trong bàn 1000 × 600, chọn sẵn, phát âm “cạch”', cup.x <= 1000 - 40 && cup.y >= 50 && s.sel === cup.id && ev.sound === 1, [cup.x, cup.y]);
C.drop('acid', cup.x, cup.y, false);
check('drop: thả hóa chất vào dụng cụ chứa nhận nó, ghi nhật kí của môn', cup.c.acid === 1 && s.log[0].m === 'Đã thêm acid');
C.drop('acid', 990, 590, false);
check('drop ra chỗ trống: báo qua sự kiện toast, không đổi dụng cụ', /Hãy thả/.test(ev.toast.pop()) && cup.c.acid === 1);
const [b, l] = s.items; const t0 = C.terms(b)[1], t1 = C.terms(l)[0];
check('terms / termAt: tọa độ cực theo vị trí, tìm lại đúng cực', C.termAt(t0[0], t0[1]).join() === b.id + ',1' && C.termAt(t1[0], t1[1]).join() === l.id + ',0');
check('connect: không nối trùng dây đã có', C.connect([b.id, 1], [l.id, 0]) === false && C.connect([b.id, 0], [cup.id, 0]) === true && s.wires.length === 3);
C.move(l, 700, 2000); check('move: dời thiết bị, giữ trong bàn', l.x === 700 && l.y === 590);
C.rotate(l); check('rotate: xoay 90°', l.rot === 90);
s.sel = cup.id; C.del(); check('del: xóa thiết bị đang chọn và dây nối với nó', !s.items.includes(cup) && s.wires.length === 2);
C.saveAs('Bài của em'); check('saveAs: lưu vào bench.saved, tiêu đề đổi theo tên', JSON.parse(mem['bench.saved'])[0].n === 'Bài của em' && C.title() === 'Bài của em');
C.clearBench(); check('clearBench: bàn trống', C.S().items.length === 0);
const it = C.loadSaved(0); C.select(it.subj); check('loadSaved: mở lại đúng 2 thiết bị, 2 dây', C.S().items.length === 2 && C.S().wires.length === 2 && C.title() === 'Bài của em');
C.setDone(true); const nb = C.S().items.length; C.addItem && C.drop('lamp', 100, 100, false);
check('setDone: bài khóa – thả thiết bị bị chặn, báo bằng toast; tick không chạy', C.isDone() && C.S().items.length === nb && /đã kết thúc/.test(ev.toast.pop()) && C.tick(0.1) === 'halt');
C.setDone(false); check('Mở khóa: tick chạy lại', C.tick(0.1) === 'ran');
C.halt(true); check('halt(true): Dừng – tick không chạy, ghi nhật kí', C.tick(0.1) === 'halt' && /Đã dừng/.test(C.S().log[0].m));
C.halt(false);
C.select('loi'); C.change();
check('Cô lập lỗi: mô hình của môn lỗi thì ghi sổ lỗi PHS và báo một lần, không ném ra ngoài', errs.some((e) => e[0] === 'loi' && /hỏng/.test(e[1])) && ev.toast.some((m) => /Bàn Lỗi vừa gặp lỗi/.test(m)));
check('subjects(): chỉ liệt kê 4 môn chính đã đăng ký (môn giả không có)', C.subjects().length === 0);

const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
