// Cấu trúc phân tử (đợt 1, phiên bản 102): thư viện mở được mọi mục, xoay, phóng to, kiểu que – bi / đặc / que, nhãn, cặp electron không liên kết,
// chọn nguyên tử – kiểu VSEPR, đo độ dài / góc / góc nhị diện, Tải PNG (có nền / không nền), Lưu – Mở tệp, Chụp vào NoteMath rồi Mở lại đúng phân tử,
// tải lại trang giữ phân tử, thanh chế độ Xem · Dựng, dựng bằng chuột và ngón tay (đợt 2), English, tối, 400 px, tốc độ vẽ, không lỗi JS. Chạy trong plat: node tests/t_phantu.js; MOI=1 (cần build.py --moi): chạy trên giao diện mới
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
// chạy qua máy chủ http cục bộ: Chrome đôi khi làm mất sessionStorage / localStorage khi tải lại trang file://
const D = path.resolve('dist'); let URL = '';
// giao diện mới: chủ đề nằm trong ô chọn, hàng nút chủ đề ẩn
const MOI = !!process.env.MOI, topic = (p, s) => MOI ? p.evaluate((s) => document.querySelector(s).click(), s) : p.click(s);
const near = (a, b, t) => a != null && Math.abs(a - b) <= t;
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(D) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((o) => srv.listen(0, '127.0.0.1', o)); URL = 'http://127.0.0.1:' + srv.address().port + (process.env.MOI ? '/moi.html' : '/index.html');
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, init, hash, opt) => { const ctx = await b.newContext(Object.assign({ viewport: vp, acceptDownloads: true }, opt || {})); const p = await ctx.newPage(); p.on('pageerror', (e) => { errs.push(e.message); if (process.env.PTDBG) console.log('PAGEERR', e.stack.split('\n').slice(0, 4).join(' | ')); });
    await p.route('**/*', (r) => (/^(file|data|blob):|^http:\/\/127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { if (!sessionStorage.getItem('pt.init')) { localStorage.clear(); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); sessionStorage.setItem('pt.init', '1'); }
      localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1, notemath: true, 'phan-tu': true }));
      window.__dl = []; window.claude = { use: (k) => Promise.resolve(k === 'downloads' ? { save: (o) => { window.__dl.push({ name: o.filename, size: o.data.size, type: o.data.type }); return Promise.resolve(); } } : null) }; }, init || {});
    await p.goto(URL + (hash || '#phan-tu')); await p.waitForTimeout(1200); return p; };
  let p = await open({ width: 1440, height: 950 });
  // bấm phân tử như người dùng: chọn chủ đề của nó trên thanh chủ đề rồi bấm trong thư viện
  const pick = async (k) => { const g = await p.evaluate((x) => PT_LIB.byKey[x].g, k); await topic(p, '#ptTopics [data-k="' + g + '"]'); await p.click('.pt-item[data-k="' + k + '"]'); };

  // 1. phân hệ có trên thanh, mở mặc định CH4
  check('liên kết Cấu trúc phân tử trên thanh phân hệ', await p.$eval('#side a[data-v="phan-tu"]', (a) => a.offsetParent !== null && /Cấu trúc phân tử/.test(a.textContent)));
  check('mở phân hệ: mặc định methane', await p.evaluate(() => PHANTU.state.k === 'CH4' && PHANTU.state.n === 5 && /CH₄/.test(document.querySelector('#ptInfo').textContent)));
  // 2. mọi mục thư viện mở được và vẽ có điểm ảnh
  const all = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const bad = []; const keys = PT_LIB.items.map((x) => x.k);
    for (const key of keys) { PHANTU.openKey(key); await w(30); PHANTU.view.draw(); const c = document.querySelector('#ptCv'), x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0;
      const bg = [x[0], x[1], x[2]]; for (let i = 0; i < x.length; i += 64) if (Math.abs(x[i] - bg[0]) + Math.abs(x[i + 1] - bg[1]) + Math.abs(x[i + 2] - bg[2]) > 40) n++;
      if (n < 20 || PHANTU.state.k !== key) bad.push(key); }
    return { n: keys.length, bad }; });
  check('mở được mọi mục thư viện (' + all.n + ' phân tử), mỗi mục đều vẽ ra hình', all.n >= 50 && !all.bad.length, all.bad.join(','));
  // 2b. thanh chủ đề như Thí nghiệm ảo, màu như Phiếu học tập, tên Cấu trúc phân tử
  const tp = await p.evaluate(() => { const T = [...document.querySelectorAll('#ptTopics button')]; const cur = T.find((b) => b.getAttribute('aria-selected') === 'true');
    const v = document.querySelector('#v-phan-tu'); return { n: T.length, cur: cur && cur.dataset.k, nItems: document.querySelectorAll('#ptLib .pt-item').length,
      mod: getComputedStyle(v).getPropertyValue('--mod').trim(), mc: document.querySelector('#side a[data-v="phan-tu"]').style.getPropertyValue('--mc'),
      h1: v.querySelector('h1').textContent, hsx: document.querySelector('#ptTopics').classList.contains('hsx') }; });
  check('thanh chủ đề: 6 chủ đề, đang chọn chủ đề của phân tử đang mở (glycine → Ester, carbohydrate…)', tp.n === 6 && tp.cur === 'n12' && tp.nItems === 10, JSON.stringify(tp));
  check('tên “Cấu trúc phân tử”, màu như Phiếu học tập (#E64980), thanh chủ đề cuộn ngang', tp.h1 === 'Cấu trúc phân tử' && (MOI || /E64980/i.test(tp.mod)) && /E64980/i.test(tp.mc) && tp.hsx, JSON.stringify(tp));
  await topic(p, '#ptTopics [data-k="hc"]');
  check('bấm chủ đề Hydrocarbon: thư viện chỉ còn 14 phân tử của chủ đề', await p.evaluate(() => { const it = [...document.querySelectorAll('#ptLib .pt-item')]; return it.length === 14 && it.every((x) => PT_LIB.byKey[x.dataset.k].g === 'hc') && document.querySelectorAll('#ptLib .pt-grp').length === 1; }));
  // 3. tìm kiếm (tìm trong mọi chủ đề)
  await p.fill('#ptSearch', 'glucose'); const nG = await p.$$eval('#ptLib .pt-item', (x) => x.length); await p.fill('#ptSearch', ''); check('ô tìm tìm trong mọi chủ đề (glucose: 3 mục, dù đang ở chủ đề Hydrocarbon)', nG === 3, String(nG));
  // 4. xoay, phóng to, kiểu, nhãn
  await topic(p, '#ptTopics [data-k="vsepr"]'); await p.click('.pt-item[data-k="H2O"]');
  const box = await p.$eval('#ptCv', (c) => { const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  const R0 = await p.evaluate(() => JSON.stringify(PHANTU.view.R));
  await p.mouse.move(box[0] + 40, box[1] + 40); await p.mouse.down(); await p.mouse.move(box[0] + 160, box[1] + 90, { steps: 6 }); await p.mouse.up();
  check('kéo chuột xoay mô hình', await p.evaluate((r) => JSON.stringify(PHANTU.view.R) !== r, R0));
  await p.mouse.move(box[0] + box[2] / 2, box[1] + box[3] / 2); await p.mouse.wheel(0, -400); await p.waitForTimeout(100);
  check('lăn chuột phóng to', await p.evaluate(() => PHANTU.view.zoom > 1.3));
  await p.click('#ptReset'); check('Đặt lại góc nhìn', await p.evaluate(() => PHANTU.view.zoom === 1));
  const px = async () => MOI ? p.evaluate(() => { const c = PHANTU.view.toCanvas(1, true), x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < x.length; i += 16) if (x[i] > 40) n++; return n; }) : p.evaluate(() => { PHANTU.view.draw(); const c = document.querySelector('#ptCv'), x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, bg = [x[0], x[1], x[2]]; let n = 0;
    for (let i = 0; i < x.length; i += 16) if (Math.abs(x[i] - bg[0]) + Math.abs(x[i + 1] - bg[1]) + Math.abs(x[i + 2] - bg[2]) > 40) n++; return n; });
  const nBS = await px(); await p.click('#ptStyle [data-k="sf"]'); const nSF = await px(); await p.click('#ptStyle [data-k="stick"]'); const nST = await px(); await p.click('#ptStyle [data-k="bs"]');
  check('mô hình đặc chiếm nhiều điểm ảnh hơn que – bi, que ít nhất', nSF > nBS * 1.3 && nST < nBS, nBS + ' / ' + nSF + ' / ' + nST);
  await p.click('#ptLP'); const nNoLP = await px(); await p.click('#ptLP'); const nLP = await px();
  check('tắt rồi bật cặp electron không liên kết (Xem mặc định bật từ phiên bản 133): H₂O vẽ thêm 2 thùy', nLP > nNoLP && await p.evaluate(() => PHANTU.state.lp), nNoLP + ' → ' + nLP);
  await p.click('#ptLabels [data-k="el"]'); check('nhãn nguyên tố', await p.evaluate(() => PHANTU.state.labels === 'el'));
  // 5. chọn nguyên tử, VSEPR, đo
  const clickAtom = async (i) => { const q = await p.evaluate((j) => PHANTU.view.proj[j], i); await p.mouse.click(box[0] + q[0], box[1] + q[1]); await p.waitForTimeout(60); };
  await clickAtom(0);
  const t1 = await p.$eval('#ptInfo', (e) => e.textContent);
  check('bấm O của H₂O: AX₂E₂, gấp khúc, sp³, 104,5°', /AX₂E₂/.test(t1) && /Gấp khúc/.test(t1) && /sp³/.test(t1) && /104,5°/.test(t1), t1.slice(0, 300));
  check('khung yêu cầu cần đạt không có dòng trích dẫn chương trình', /Yêu cầu cần đạt/.test(t1) && !/TT32|Chương trình môn Hóa học|dòng \d/.test(t1), t1.slice(-200));
  await p.click('#ptTool [data-k="do"]'); await clickAtom(0); await clickAtom(1); const d = await p.evaluate(() => PHANTU.measure()); check('chọn 2 nguyên tử: độ dài O–H = 0,960 Å', d && d.k === 'd' && near(d.v, 0.96, 0.002));
  await p.keyboard.press('Escape'); await clickAtom(1); await clickAtom(0); await clickAtom(2);
  const a = await p.evaluate(() => PHANTU.measure()); check('chọn 3 nguyên tử: góc H–O–H = 104,5°', a && a.k === 'a' && near(a.v, 104.5, 0.05) && /104,5°/.test(await p.$eval('#ptInfo', (e) => e.textContent)));
  await pick('C2H6'); await p.waitForTimeout(50);
  const dh = await p.evaluate(() => { const m = PHANTU.mol(); const c = [0, 1]; const h0 = m.bonds.find((b) => (b.a === 0 && m.atoms[b.b].el === 'H')).b, h1 = m.bonds.find((b) => (b.a === 1 && m.atoms[b.b].el === 'H')).b; return [h0, 0, 1, h1]; });
  await p.evaluate((ids) => { PHANTU.view.sel = ids; }, dh);
  const t = await p.evaluate(() => PHANTU.measure()); check('chọn 4 nguyên tử: góc nhị diện H–C–C–H của ethane (so le: ±60° hoặc 180°)', t && t.k === 't' && [60, 180].some((v) => near(Math.abs(t.v), v, 3)), t && t.v);
  check('đổi phân tử thì bỏ chọn cũ', await p.evaluate(() => { PHANTU.openKey('NH3'); return PHANTU.state.sel.length === 0; }));
  await p.click('#ptTool [data-k="hinh"]');
  // 6. tải PNG, lưu tệp, mở tệp
  await p.click('#ptPng'); check('Tải PNG hỏi có nền / không nền', await p.$eval('#ptPngAsk', (e) => !e.hidden));
  await p.click('#ptPngNo'); await p.waitForTimeout(400);
  await p.click('#ptPng'); await p.click('#ptPngBg'); await p.waitForTimeout(400);
  await p.click('#ptSave'); await p.waitForTimeout(300);
  const dl = await p.evaluate(() => window.__dl);
  check('tải 2 ảnh PNG và 1 tệp .json qua khả năng downloads', dl.length === 3 && dl[0].type === 'image/png' && dl[0].size > 2000 && /\.png$/.test(dl[0].name) && /\.phantu\.json$/.test(dl[2].name) && dl[2].type === 'application/json', JSON.stringify(dl));
  const file = await p.evaluate(() => JSON.stringify(PT_MODEL.toFile(PHANTU.mol(), { name: 'Phân tử thử', view: PHANTU.view.view() })));
  const tmp = path.resolve('tests/_pt_tmp.json'); const m2 = JSON.parse(file); m2.mol.atoms[0][1] += 0.5; fs.writeFileSync(tmp, JSON.stringify(m2));
  await p.setInputFiles('#ptFile', tmp); await p.waitForTimeout(300); fs.unlinkSync(tmp);
  check('Mở tệp .json: hiện phân tử từ tệp (tên trong tệp)', await p.evaluate(() => PHANTU.state.k === null && PHANTU.state.name === 'Phân tử thử' && PHANTU.state.n === 4));
  fs.writeFileSync(tmp, '{"kind":"khac"}'); await p.setInputFiles('#ptFile', tmp); await p.waitForTimeout(300); fs.unlinkSync(tmp);
  check('tệp không đúng định dạng: báo lỗi, giữ phân tử cũ', await p.evaluate(() => PHANTU.state.name === 'Phân tử thử' && /Không mở được tệp/.test((document.querySelector('#toast') || {}).textContent || '')));
  // 7. NoteMath: gửi rồi mở lại
  await pick('SO2'); await p.click('#ptStyle [data-k="sf"]');
  const sent = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); let got = null; const orig = NOTEMATH.insertImage; NOTEMATH.insertImage = (u, o) => { got = { u: u.slice(0, 22), o }; return Promise.resolve(true); };
    document.querySelector('#ptNM').click(); await w(200); NOTEMATH.insertImage = orig; return got; });
  check('Chụp vào NoteMath: ảnh PNG kèm nguồn {app:phantu, k:SO2, kiểu đặc}', sent && sent.u === 'data:image/png;base64,' && sent.o.source.app === 'phantu' && sent.o.source.k === 'SO2' && sent.o.source.style === 'sf' && /SO₂/.test(sent.o.caption));
  await pick('CH4'); await p.click('#ptStyle [data-k="bs"]');
  await p.evaluate((src) => { location.hash = 'notemath'; }, sent && sent.o.source); await p.waitForTimeout(1200);
  const reo = await p.evaluate(async (src) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const cv = document.createElement('canvas'); cv.width = 100; cv.height = 80; cv.getContext('2d').fillRect(10, 10, 50, 40);
    await NOTEMATH.insertImage(cv.toDataURL('image/png'), { w: 100, h: 80, source: src, caption: 'x' }); await w(1200);
    const N = window.NoteMath, img = N.store.currentPage().objects.filter((o) => o.type === 'image').pop();
    N.tools.activate('edit.select'); N.registry._context('edit').state.sel = new Set([img.id]); N.bus.emit('tool:options-refresh', {}); await w(200);
    const bt = document.querySelector('#nm-tool-options [data-opensource]'); const lab = bt ? bt.textContent : ''; if (bt) bt.click(); await w(600); return { lab, hash: location.hash, st: PHANTU.state }; }, sent.o.source);
  check('NoteMath: nút “Mở lại ở Cấu trúc phân tử” mở đúng SO₂ ở kiểu đặc', /Cấu trúc phân tử/.test(reo.lab) && reo.hash === '#phan-tu' && reo.st.k === 'SO2' && reo.st.style === 'sf', JSON.stringify(reo));
  // 8. tải lại trang giữ phân tử và kiểu
  await pick('benzene'); await p.click('#ptLabels [data-k="idx"]'); await p.waitForTimeout(200); await p.reload(); await p.waitForTimeout(1200);
  const rl = await p.evaluate(() => ({ st: PHANTU.state, h: location.hash, ls: localStorage.getItem('phs.phantu.last') && localStorage.getItem('phs.phantu.last').slice(0, 80) }));
  check('tải lại trang vẫn mở benzene, nhãn số thứ tự', rl.st.k === 'benzene' && rl.st.labels === 'idx', JSON.stringify(rl));
  // 8b. thanh chế độ Xem · Dựng (đợt 2, Việc 1): đổi chế độ giữ phân tử, góc nhìn; onChange; tải lại trang giữ chế độ
  const md0 = await p.evaluate(() => ({ seg: [...document.querySelectorAll('#ptMode [data-k]')].map((b) => b.dataset.k + ':' + b.getAttribute('aria-selected')).join(','),
    vis: !document.querySelector('#ptMode').hidden && document.querySelector('#ptMode').closest('.vhead') !== null, mode: PHANTU.mode, R: JSON.stringify(PHANTU.view.view()) }));
  check('thanh chế độ ở đầu phân hệ: Xem (đang chọn) · Dựng · Tinh thể – phức chất', md0.vis && md0.seg === 'xem:true,dung:false,tinhthe:false' && md0.mode === 'xem', JSON.stringify(md0));
  await p.mouse.move(700, 450); await p.evaluate(() => PHANTU.view.rotate(0.4, 0.2)); const R1 = await p.evaluate(() => JSON.stringify(PHANTU.view.view()));
  await p.click('#ptMode [data-k="dung"]'); await p.waitForTimeout(150);
  const md1 = await p.evaluate(() => ({ mode: PHANTU.mode, k: PHANTU.state.k, n: PHANTU.state.n, R: JSON.stringify(PHANTU.view.view()), dm: document.querySelector('#v-phan-tu').dataset.mode,
    sel: document.querySelector('#ptMode [data-k="dung"]').getAttribute('aria-selected') }));
  check('đang xem benzene, bấm Dựng: hiện bản đang dựng (phân tử mở từ tệp ở trên, 4 nguyên tử), không mang benzene theo (phiên bản 133)', md1.mode === 'dung' && md1.dm === 'dung' && md1.sel === 'true' && md1.k === null && md1.n === 4, JSON.stringify(md1));
  const oc = await p.evaluate(() => { const got = []; const off = PHANTU.onChange((e) => got.push(e.reason + ':' + (e.mol && e.mol.atoms.length))); PHANTU.openKey('H2O'); off(); PHANTU.openKey('NH3');
    return { got: got.join(','), bad: PHANTU.setMode('khong-co'), mode: PHANTU.mode }; });
  check('PHANTU.onChange báo khi đổi phân tử, hủy đăng kí được; chế độ không có thì không đổi', oc.got === 'opening:4,open:3' && oc.bad === false && oc.mode === 'dung', JSON.stringify(oc));
  await p.reload(); await p.waitForTimeout(1200);
  const md2 = await p.evaluate(() => ({ mode: PHANTU.mode, k: PHANTU.state.k, sel: document.querySelector('#ptMode [data-k="dung"]').getAttribute('aria-selected') }));
  check('tải lại trang giữ chế độ Dựng và phân tử', md2.mode === 'dung' && md2.sel === 'true' && md2.k === 'NH3', JSON.stringify(md2));
  // 8c. Dựng – Việc 2: bảng nguyên tố nhanh, bấm chỗ trống thêm nguyên tử, bấm nguyên tử thay nguyên tố, chọn nguyên tử gần mắt nhất
  const bq = await p.evaluate(() => ({ vis: !document.querySelector('#ptBuildBar').hidden, els: [...document.querySelectorAll('#ptEls .pt-el:not(#ptElX)')].map((b) => b.dataset.el).join(' '),
    on: (document.querySelector('#ptEls [aria-pressed="true"]') || {}).dataset }));
  check('Tự thêm H mặc định bật', await p.evaluate(() => PHANTU.build.autoH === true && document.querySelector('#ptAutoH').getAttribute('aria-pressed') === 'true'));
  await p.click('#ptAutoH');   // Việc 2–3 kiểm khi tắt Tự thêm H
  check('bảng nguyên tố nhanh: H C N O F P S Cl Br I B Na, mặc định C', bq.vis && bq.els === 'H C N O F P S Cl Br I B Na' && bq.on && bq.on.el === 'C', JSON.stringify(bq));
  const cvAt = async (x, y) => { const r = await p.$eval('#ptCv', (c) => { c.scrollIntoView({ block: 'nearest' }); const b = c.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }); await p.mouse.click(r[0] + (x == null ? r[2] / 2 : x), r[1] + (y == null ? r[3] / 2 : y)); await p.waitForTimeout(120); return r; };
  await p.evaluate(() => { const m = PHANTU.mol(); PT_MODEL.removeAtoms(m, m.atoms.map((_, i) => i)); PHANTU.view.redraw(); });
  const cr = await cvAt(); await cvAt(cr[2] / 2 + 130, cr[3] / 2);
  const b2 = await p.evaluate(() => { const m = PHANTU.mol(); return { els: m.atoms.map((a) => a.el).join(','), a0: [m.atoms[0].x, m.atoms[0].y, m.atoms[0].z].map((v) => Math.round(v * 100) / 100).join(','),
    d: Math.hypot(m.atoms[1].x - m.atoms[0].x, m.atoms[1].y - m.atoms[0].y, m.atoms[1].z - m.atoms[0].z), k: PHANTU.state.k }; });
  check('khung trống: bấm 2 lần chỗ trống → 2 nguyên tử C, nguyên tử đầu ở gốc tọa độ, nguyên tử sau trên mặt phẳng nhìn', b2.els === 'C,C' && b2.a0 === '0,0,0' && b2.d > 1 && b2.d < 3.5 && b2.k === null, JSON.stringify(b2));
  await p.click('#ptEls [data-el="O"]'); await cvAt();
  const b3 = await p.evaluate(() => ({ els: PHANTU.mol().atoms.map((a) => a.el).join(','), sel: PHANTU.state.sel.join(','), el: PHANTU.build.el, name: PHANTU.state.name, last: JSON.parse(localStorage.getItem('phs.phantu.el')) }));
  check('chọn O rồi bấm vào C đầu → thành O (C, O), nguyên tử đó được chọn; nhớ nguyên tố đang chọn', b3.els === 'O,C' && b3.sel === '0' && b3.el === 'O' && b3.last === 'O' && b3.name === 'O + C', JSON.stringify(b3));
  await cvAt(); check('bấm nguyên tử cùng nguyên tố đang chọn: chỉ chọn, không thêm, không đổi', await p.evaluate(() => PHANTU.mol().atoms.length === 2 && PHANTU.mol().atoms[0].el === 'O' && PHANTU.state.sel.join() === '0'));
  const pickTest = async (style, el) => { await p.evaluate((st) => { PHANTU.openKey('H2O'); document.querySelector('#ptStyle [data-k="' + st + '"]').click(); PHANTU.view.rotate(0.3, 0.5); PHANTU.view.draw(); }, style);
    const t = await p.evaluate(() => { const P = PHANTU.view.proj; let best = 0; P.forEach((q, i) => { if (q[2] > P[best][2]) best = i; });
      // điểm chung của nguyên tử gần mắt nhất và một nguyên tử chồng lên nó (nếu có), lệch về phía nguyên tử xa hơn
      const q = P[best]; let x = q[0], y = q[1]; P.forEach((o, i) => { if (i !== best && Math.hypot(o[0] - q[0], o[1] - q[1]) < q[3] + o[3]) { const d = Math.hypot(o[0] - q[0], o[1] - q[1]) || 1; const s = Math.min(q[3] * 0.8, d * 0.6); x = q[0] + (o[0] - q[0]) / d * s; y = q[1] + (o[1] - q[1]) / d * s; } });
      return { best, x, y, before: PHANTU.mol().atoms.map((a) => a.el).join(',') }; });
    await p.click('#ptEls [data-el="' + el + '"]'); await cvAt(t.x, t.y);
    const after = await p.evaluate(() => PHANTU.mol().atoms.map((a) => a.el));
    const exp = t.before.split(','); exp[t.best] = el; return { ok: after.join(',') === exp.join(','), t, after: after.join(',') }; };
  const pk1 = await pickTest('bs', 'F'), pk2 = await pickTest('sf', 'S');
  check('bấm chọn đúng nguyên tử gần mắt nhất ở kiểu que – bi và kiểu đặc', pk1.ok && pk2.ok, JSON.stringify([pk1, pk2]));
  await p.click('#ptStyle [data-k="bs"]');
  // 8d. Dựng – Việc 3: kéo tạo liên kết, kéo ra chỗ trống thêm nguyên tử nối vào, bấm liên kết đổi bậc, kéo ở chỗ trống vẫn xoay
  const drag = async (a, bb) => { const r = await p.$eval('#ptCv', (c) => { c.scrollIntoView({ block: 'nearest' }); const q = c.getBoundingClientRect(); return [q.left, q.top]; });
    await p.mouse.move(r[0] + a[0], r[1] + a[1]); await p.mouse.down(); await p.mouse.move(r[0] + (a[0] + bb[0]) / 2, r[1] + (a[1] + bb[1]) / 2, { steps: 4 }); await p.mouse.move(r[0] + bb[0], r[1] + bb[1], { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(120); };
  const proj = () => p.evaluate(() => { PHANTU.view.draw(); return PHANTU.view.proj.map((q) => [q[0], q[1]]); });
  const mid = (P, i, j) => [(P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2];
  await p.evaluate(() => { const m = PHANTU.mol(); PT_MODEL.removeAtoms(m, m.atoms.map((_, i) => i)); PHANTU.view.redraw(); }); await p.click('#ptEls [data-el="C"]');
  const c0 = await cvAt(); const W2 = c0[2] / 2, H2 = c0[3] / 2;
  await drag([W2, H2], [W2 + 140, H2]);
  const d1 = await p.evaluate(() => { const m = PHANTU.mol(); return { n: m.atoms.length, b: m.bonds.map((x) => x.a + '-' + x.b + ':' + x.o).join(','), len: Math.hypot(m.atoms[1].x - m.atoms[0].x, m.atoms[1].y - m.atoms[0].y, m.atoms[1].z - m.atoms[0].z), ref: PT_GEOM.bondLen('C', 'C', 1), sel: PHANTU.state.sel.join() }; });
  check('kéo từ nguyên tử ra chỗ trống → thêm C nối vào, liên kết đơn dài đúng bảng (1,52 Å)', d1.n === 2 && d1.b === '0-1:1' && Math.abs(d1.len - d1.ref) < 1e-6 && d1.sel === '1', JSON.stringify(d1));
  let P = await proj(); const ord = []; for (let k = 0; k < 4; k++) { await cvAt(...mid(P, 0, 1)); ord.push(await p.evaluate(() => PHANTU.mol().bonds[0].o)); }
  check('bấm liên kết đổi bậc 1 → 2 → 3 → 1 → 2, liên kết được tô chọn', ord.join() === '2,3,1,2' && await p.evaluate(() => PHANTU.view.selBond === 0 && PHANTU.state.sel.length === 0), ord.join());
  await cvAt(W2 - 150, H2 + 90); P = await proj(); await drag(P[1], P[2]);
  const d2 = await p.evaluate(() => PHANTU.mol().bonds.map((x) => [Math.min(x.a, x.b), Math.max(x.a, x.b), x.o].join('-')).join(','));
  P = await proj(); await drag(P[1], P[2]); await drag(P[1], P[1].map((v, i) => v + (i ? 3 : 2)));
  const d3 = await p.evaluate(() => ({ b: PHANTU.mol().bonds.length, n: PHANTU.mol().atoms.length }));
  check('kéo từ nguyên tử sang nguyên tử → liên kết đơn; kéo lại lần nữa không thêm liên kết trùng', d2 === '0-1-2,1-2-1' && d3.b === 2 && d3.n === 3, d2 + ' ' + JSON.stringify(d3));
  const R0d = await p.evaluate(() => JSON.stringify(PHANTU.view.R)); await drag([30, 30], [130, 80]);
  check('kéo bắt đầu ở chỗ trống: xoay hình, không thêm nguyên tử', await p.evaluate((r) => JSON.stringify(PHANTU.view.R) !== r && PHANTU.mol().atoms.length === 3 && PHANTU.mol().bonds.length === 2, R0d));
  // 8e. Dựng – Việc 5: Tự thêm H (giữ tọa độ nguyên tử nặng), Việc 4: xóa, điện tích
  const fml = () => p.evaluate(() => PT_MODEL.formula(PHANTU.mol()).text);
  const heavyXYZ = () => p.evaluate(() => JSON.stringify(PHANTU.mol().atoms.filter((a) => a.el !== 'H').map((a) => [a.x, a.y, a.z].map((v) => v.toFixed(5)))));
  const cIdx = () => p.evaluate(() => { PHANTU.view.draw(); return PHANTU.mol().atoms.map((a, i) => (a.el === 'C' ? i : -1)).filter((i) => i >= 0); });
  await p.evaluate(() => { const m = PHANTU.mol(); PT_MODEL.removeAtoms(m, m.atoms.map((_, i) => i)); PHANTU.view.redraw(); PHANTU.build.setEl('C'); });
  await p.click('#ptAutoH'); const ah = await p.evaluate(() => PHANTU.build.autoH && JSON.parse(localStorage.getItem('phs.phantu.autoH')));
  await cvAt(); const f1 = await fml(); await cvAt(W2 + 170, H2 + 10); const f2 = await fml(); const hx0 = await heavyXYZ();
  let ci = await cIdx(); P = await proj(); await drag(P[ci[0]], P[ci[1]]); const f3 = await fml(), hx1 = await heavyXYZ();
  check('Tự thêm H: bấm chỗ trống ra CH₄, thêm C thứ hai, nối hai C → C₂H₆; tọa độ C không đổi', ah === true && f1 === 'CH₄' && f2 === 'C₂H₈' && f3 === 'C₂H₆' && hx0 === hx1, [f1, f2, f3].join(' '));
  ci = await cIdx(); P = await proj(); await cvAt(...mid(P, ci[0], ci[1])); const f4 = await fml();
  const ok4 = await p.evaluate(() => PT_MODEL.check(PHANTU.mol()).ok);
  check('bấm liên kết C–C → C=C, tự bỏ H → C₂H₄, đủ hóa trị, tọa độ C không đổi', f4 === 'C₂H₄' && ok4 && (await heavyXYZ()) === hx1, f4);
  ci = await cIdx(); P = await proj(); await p.click('#ptEls [data-el="O"]'); await cvAt(...P[ci[0]]); const f5 = await fml(); await p.click('#ptEls [data-el="C"]');
  check('đổi một C của C₂H₄ thành O: O ở liên kết đôi không còn H → CH₂O (H₂C=O)', f5 === 'CH₂O', f5);
  // tắt Tự thêm H: dựng C–C → C₂
  await p.click('#ptAutoH'); await p.evaluate(() => { const m = PHANTU.mol(); PT_MODEL.removeAtoms(m, m.atoms.map((_, i) => i)); PHANTU.view.redraw(); });
  await cvAt(); await drag([W2, H2], [W2 + 140, H2]); const f6 = await fml(); await p.click('#ptAutoH');
  check('tắt Tự thêm H: dựng C–C ra C₂ (không thêm H)', f6 === 'C₂', f6);
  // Việc 4: xóa O của ethanol (kèm H của O; C bên cạnh được thêm H lại) → ethane
  await p.evaluate(() => PHANTU.openKey('ethanol')); await p.click('#ptEls [data-el="O"]');
  const oi = await p.evaluate(() => PHANTU.mol().atoms.findIndex((a) => a.el === 'O')); P = await proj();
  const delDis = await p.evaluate(() => { PHANTU.view.sel = []; PHANTU.view.selBond = -1; document.querySelector('#ptAutoH').click(); document.querySelector('#ptAutoH').click(); return document.querySelector('#ptDel').disabled; });
  await cvAt(...P[oi]); const selO = await p.evaluate(() => PHANTU.state.sel.join()); await p.keyboard.press('Delete'); const f7 = await fml();
  check('chọn O của ethanol, phím Delete: xóa O kèm H của nó, C bên cạnh tự thêm H → C₂H₆; nút Xóa mờ khi chưa chọn gì', delDis && selO === String(oi) && f7 === 'C₂H₆' && await p.evaluate(() => PT_MODEL.check(PHANTU.mol()).ok), selO + ' ' + f7);
  await p.click('#ptAdd'); await p.focus('#ptSearch'); ci = await cIdx(); await p.evaluate((i) => { PHANTU.view.sel = [i]; }, ci[0]); await p.keyboard.press('Delete'); const f8 = await fml(); await p.$eval('#ptSearch', (e) => e.blur()); await p.click('#ptAddX');
  check('đang gõ trong ô tìm: phím Delete không xóa nguyên tử', f8 === 'C₂H₆', f8);
  ci = await cIdx(); P = await proj(); await cvAt(...mid(P, ci[0], ci[1])); await cvAt(...mid(P, ci[0], ci[1])); await cvAt(...mid(P, ci[0], ci[1]));   // bậc 2 → 3 → 1, đang chọn liên kết
  await p.click('#ptDel'); const f9 = await p.evaluate(() => ({ f: PT_MODEL.formula(PHANTU.mol()).text, b: PHANTU.mol().bonds.filter((b) => PHANTU.mol().atoms[b.a].el === 'C' && PHANTU.mol().atoms[b.b].el === 'C').length }));
  check('chọn liên kết C–C, nút Xóa: bỏ liên kết, mỗi C tự thêm H → 2 CH₄', f9.b === 0 && f9.f === 'C₂H₈', JSON.stringify(f9));
  // điện tích: NH₃ → chọn N → +1 → NH₄⁺; −1 hai lần → NH₂⁻; giới hạn +3
  await p.evaluate(() => PHANTU.openKey('NH3')); await p.click('#ptEls [data-el="N"]'); P = await proj(); await cvAt(...P[0]);
  await p.click('#ptQp'); const q1 = await p.evaluate(() => ({ f: PT_MODEL.formula(PHANTU.mol()).text, v: document.querySelector('#ptQv').textContent, sel: PHANTU.state.sel.join() }));
  const nBadge = await p.evaluate(() => { const V = PHANTU.view; V.draw(); const c = document.querySelector('#ptCv'), q = V.proj[PHANTU.state.sel[0]], d = V.dpr; const rb = Math.max(7, Math.min(11, q[3] * 0.42)), x = Math.round((q[0] + q[3] * 0.72 + rb * 0.5) * d), y = Math.round((q[1] - q[3] * 0.72 - rb * 0.5) * d);
    const px = c.getContext('2d').getImageData(x, y, 1, 1).data; return [px[0], px[1], px[2]]; });
  await p.click('#ptQm'); await p.click('#ptQm'); const q2 = await p.evaluate(() => ({ f: PT_MODEL.formula(PHANTU.mol()).text, v: document.querySelector('#ptQv').textContent }));
  for (let k = 0; k < 6; k++) await p.evaluate(() => PHANTU.build.charge(1));
  const q3 = await p.evaluate(() => ({ q: PHANTU.mol().atoms[PHANTU.state.sel[0]].q, dis: document.querySelector('#ptQp').disabled }));
  check('điện tích: N của NH₃ +1 → NH₄⁺ (nhãn đỏ cạnh N), −1 hai lần → NH₂⁻, dừng ở +3', q1.f === 'NH₄⁺' && q1.v === '+1' && nBadge[0] > 150 && nBadge[1] < 90 && q2.f === 'NH₂⁻' && q2.v === '−1' && q3.q === 3 && q3.dis,
    JSON.stringify([q1, nBadge, q2, q3]));
  // 8f. Việc 6: hoàn tác / làm lại (nút, Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z), lịch sử giữ khi đổi chế độ, mở phân tử khác thì phân tử tự dựng vào lịch sử (L04, phiên bản 133)
  await p.evaluate(() => PHANTU.openKey('CH4')); await p.click('#ptEls [data-el="C"]');
  const st0 = await p.evaluate(() => ({ steps: PHANTU.build.steps.join(), u0: PHANTU.build.steps[0], rd: document.querySelector('#ptRedo').disabled }));
  const fq = [await fml()]; await cvAt(W2 + 170, H2 - 40); fq.push(await fml());
  ci = await cIdx(); P = await proj(); await drag(P[ci[0]], P[ci[1]]); fq.push(await fml());
  ci = await cIdx(); P = await proj(); await cvAt(...mid(P, ci[0], ci[1])); fq.push(await fml());
  check('mở CH₄: không có bước làm lại, nút Làm lại bước mờ; 3 thao tác CH₄ → C₂H₈ → C₂H₆ → C₂H₄', st0.steps === st0.u0 + ',0' && st0.rd && fq.join() === 'CH₄,C₂H₈,C₂H₆,C₂H₄', JSON.stringify([st0, fq]));
  await p.$eval('#ptCv', (c) => c.focus()); const un = [];
  for (let k = 0; k < 3; k++) { await p.keyboard.press('Control+z'); un.push(await fml()); }
  const kU = await p.evaluate(() => ({ k: PHANTU.state.k, steps: PHANTU.build.steps.join() }));
  const re = []; await p.keyboard.press('Control+y'); re.push(await fml()); await p.keyboard.press('Control+Shift+Z'); re.push(await fml()); await p.click('#ptRedo'); re.push(await fml());
  check('Ctrl+Z ×3 về CH₄ của thư viện (khóa CH4); Ctrl+Y, Ctrl+Shift+Z, nút Làm lại bước trở lại C₂H₄', un.join() === 'C₂H₆,C₂H₈,CH₄' && kU.k === 'CH4' && kU.steps === st0.u0 + ',3' && re.join() === 'C₂H₈,C₂H₆,C₂H₄',
    JSON.stringify([un, kU, re]));
  await p.click('#ptUndo'); const u1 = await fml(); await p.click('#ptAdd'); await p.focus('#ptSearch'); await p.keyboard.press('Control+z'); const u2 = await fml(); await p.$eval('#ptSearch', (e) => e.blur()); await p.click('#ptAddX');
  check('nút Hoàn tác lùi một bước; đang gõ trong ô tìm thì Ctrl+Z không đụng tới phân tử', u1 === 'C₂H₆' && u2 === 'C₂H₆', u1 + ' ' + u2);
  await p.click('#ptMode [data-k="xem"]'); await p.click('#ptMode [data-k="dung"]'); const keep = await p.evaluate(() => PHANTU.build.steps.join());
  ci = await cIdx(); P = await proj(); await p.click('#ptEls [data-el="C"]'); await cvAt(...P[ci[0]]); await p.keyboard.press('Delete'); const fd = await fml(); await p.keyboard.press('Control+z'); const fu = await fml();
  await p.evaluate(() => PHANTU.openKey('H2O')); const cl0 = await fml(); await p.keyboard.press('Control+z'); const cl = cl0 + ',' + await fml(); await p.evaluate(() => PHANTU.openKey('H2O'));
  check('đổi chế độ giữ lịch sử; Delete rồi Ctrl+Z lấy lại nguyên tử; mở phân tử khác rồi Ctrl+Z thì lấy lại phân tử tự dựng', keep === (st0.u0 + 2) + ',1' && fd === 'CH₄' && fu === 'C₂H₆' && cl === 'H₂O,C₂H₆', JSON.stringify([keep, fd, fu, cl]));
  // Checkpoint A: dựng ethylene, acetylene từ khung trống bằng chuột (Tự thêm H bật)
  await p.evaluate(() => { const m = PHANTU.mol(); PT_MODEL.removeAtoms(m, m.atoms.map((_, i) => i)); PHANTU.view.redraw(); PHANTU.build.setEl('C'); PHANTU.build.setAutoH(true); });
  await cvAt(); await drag([W2, H2], [W2 + 140, H2 + 20]); ci = await cIdx(); P = await proj(); await cvAt(...mid(P, ci[0], ci[1])); const eth = await fml(); const ethOk = await p.evaluate(() => PT_MODEL.check(PHANTU.mol()).ok);
  ci = await cIdx(); P = await proj(); await cvAt(...mid(P, ci[0], ci[1])); const ace = await fml();
  const aceG = await p.evaluate(() => { const m = PHANTU.mol(), c = m.atoms.map((a, i) => (a.el === 'C' ? i : -1)).filter((i) => i >= 0), h = PT_MODEL.nb(m, c[0]).find((x) => m.atoms[x.j].el === 'H').j; return { ok: PT_MODEL.check(m).ok, ang: PT_GEOM.angle(m, h, c[0], c[1]) }; });
  check('Checkpoint A (chuột): khung trống → 1 lần bấm, 1 lần kéo, bấm liên kết → ethylene C₂H₄; bấm lần nữa → acetylene C₂H₂ thẳng hàng', eth === 'C₂H₄' && ethOk && ace === 'C₂H₂' && aceG.ok && Math.abs(aceG.ang - 180) < 3, JSON.stringify([eth, ace, aceG]));
  // 8g. Việc 7: Kiểm tra cấu trúc (viền đỏ, câu giải thích, không tự sửa); Việc 8: Làm đẹp theo VSEPR; Việc 9: gắn nhanh nhóm
  await p.evaluate(() => { const m = PHANTU.mol(); PT_MODEL.removeAtoms(m, m.atoms.map((_, i) => i)); PHANTU.view.redraw(); PHANTU.build.setEl('C'); PHANTU.build.setAutoH(false); });
  await cvAt(); await drag([W2, H2], [W2 + 140, H2]); await p.click('#ptCheck');
  const k7 = await p.evaluate(() => { const box = document.querySelector('#ptInfo .pt-chk'); return { halo: Object.keys(PHANTU.view.halo).sort().join(), cls: box && box.className, h: box && box.querySelector('h4').textContent,
    li: box ? [...box.querySelectorAll('li')].map((l) => l.textContent) : [], n: PHANTU.mol().atoms.length, b: PHANTU.mol().bonds.length }; });
  check('Kiểm tra cấu trúc (tắt Tự thêm H, C–C): viền đỏ đúng 2 nguyên tử, khung “Chưa đạt” 2 câu giải thích, không tự sửa', k7.halo === '0,1' && /bad/.test(k7.cls) && /Chưa đạt/.test(k7.h) && k7.li.length === 2 &&
    /^C1 \(carbon\) mới tạo 1 liên kết; hóa trị IV cần 4 liên kết nên còn thiếu 3/.test(k7.li[0]) && k7.n === 2 && k7.b === 1, JSON.stringify(k7));
  P = await proj(); await cvAt(...mid(P, 0, 1));
  check('sửa phân tử (đổi bậc) thì kết quả kiểm tra cũ và viền đỏ mất', await p.evaluate(() => !document.querySelector('#ptInfo .pt-chk') && !Object.keys(PHANTU.view.halo).length));
  await p.evaluate(() => { PHANTU.build.setAutoH(true); PHANTU.openKey('ethanol'); }); await p.click('#ptCheck');
  const ok7 = await p.evaluate(() => document.querySelector('#ptInfo .pt-chk').textContent);
  await p.evaluate(() => I18N.set('en')); await p.waitForTimeout(150); const en7 = await p.evaluate(() => document.querySelector('#ptInfo .pt-chk').textContent); await p.evaluate(() => I18N.set('vi')); await p.waitForTimeout(150);
  check('ethanol: “Đạt · Kiểm tra cấu trúc – Cấu trúc hợp lệ…”; đổi sang English thì câu cũng đổi', /Đạt/.test(ok7) && /Cấu trúc hợp lệ/.test(ok7) && /Valid structure/.test(en7) && /Check structure/.test(en7), ok7 + ' | ' + en7);
  // Việc 8
  await p.evaluate(() => { PHANTU.openKey('CH4'); const m = PHANTU.mol(); [[0.5, 0.3, -0.2], [-0.4, 0.6, 0.3], [0.2, -0.5, 0.6], [-0.3, -0.2, -0.5]].forEach((d, k) => { const a = m.atoms[k + 1]; a.x += d[0]; a.y += d[1]; a.z += d[2]; }); PHANTU.view.redraw(); });
  const angs = () => p.evaluate(() => { const m = PHANTU.mol(), r = []; for (let i = 1; i < 5; i++) for (let j = i + 1; j < 5; j++) r.push(PT_GEOM.angle(m, i, 0, j)); return r; });
  const a0 = await angs(); await p.click('#ptTidy'); const a1 = await angs();
  await p.$eval('#ptCv', (c) => c.focus()); await p.keyboard.press('Control+z'); const a2 = await angs();
  check('Làm đẹp theo VSEPR: CH₄ bị kéo lệch trở về 109,5° ± 2° mọi góc H–C–H; Ctrl+Z một lần trả lại hình lệch', a0.some((v) => Math.abs(v - 109.47) > 10) && a1.every((v) => Math.abs(v - 109.47) <= 2) && JSON.stringify(a2) === JSON.stringify(a0),
    a1.map((v) => v.toFixed(1)).join(','));
  const t50 = await p.evaluate(() => { const M = PT_MODEL, G = PT_GEOM, m = PHANTU.mol(); M.removeAtoms(m, m.atoms.map((_, i) => i)); let prev = M.addAtom(m, 'C', [0, 0, 0]);
    for (let k = 1; k < 16; k++) prev = G.attach(m, prev, 'C', 1); G.addHydrogens(m); m.atoms.forEach((a, i) => { a.x += Math.sin(i * 1.7) * 0.25; a.y += Math.cos(i * 2.3) * 0.25; });
    const n = m.atoms.length; PHANTU.build.tidy(); return { n, ms: PHANTU.build.tidyMs, ok: M.check(m).ok }; });
  check('Làm đẹp phân tử 50 nguyên tử (C₁₆H₃₄) xong dưới 300 ms', t50.n === 50 && t50.ms < 300 && t50.ok, JSON.stringify(t50));
  // Việc 9
  await p.evaluate(() => { PHANTU.openKey('CH4'); PHANTU.view.sel = []; PHANTU.view.redraw(); document.querySelector('#ptAutoH').click(); document.querySelector('#ptAutoH').click(); });
  const g0 = await p.evaluate(() => [...document.querySelectorAll('.pt-gb')].map((b) => b.textContent + (b.disabled ? ':mờ' : '')).join(' '));
  await p.click('#ptEls [data-el="C"]'); P = await proj(); await cvAt(...P[0]); await p.click('.pt-gb[data-g="COOH"]'); const g1 = await p.evaluate(() => [PT_MODEL.formula(PHANTU.mol()).text, PT_MODEL.check(PHANTU.mol()).ok].join());
  await p.$eval('#ptCv', (c) => c.focus()); await p.keyboard.press('Control+z'); const g2 = await fml();
  await p.evaluate(() => { PHANTU.view.sel = [0]; PHANTU.build.group('C6H5'); }); const g3 = await p.evaluate(() => { const m = PHANTU.mol(); let dmin = 9; for (let i = 0; i < m.atoms.length; i++) for (let j = i + 1; j < m.atoms.length; j++) dmin = Math.min(dmin, PT_GEOM.dist(m, i, j)); return [PT_MODEL.formula(m).text, PT_MODEL.check(m).ok, dmin > 0.8].join(); });
  check('Gắn nhóm: nút mờ khi chưa chọn; chọn C của CH₄ → −COOH → C₂H₄O₂ (acetic acid) đủ hóa trị; Ctrl+Z → CH₄; −C₆H₅ → C₇H₈ (toluene), không hai nguyên tử nào gần hơn 0,8 Å',
    g0 === '−CH₃:mờ −OH:mờ −NH₂:mờ −COOH:mờ −C₆H₅:mờ' && g1 === 'C₂H₄O₂,true' && g2 === 'CH₄' && g3 === 'C₇H₈,true,true', JSON.stringify([g0, g1, g2, g3]));
  // 8h. Việc 10: phân tử tự dựng (tên là công thức, ẩn YCCĐ, Phân tử mới, NoteMath, lưu tệp); Việc 11: Bảng tuần hoàn
  await p.evaluate(() => { PHANTU.build.setAutoH(true); PHANTU.openKey('ethanol'); }); await p.click('#ptEls [data-el="N"]');
  const oN = await p.evaluate(() => PHANTU.mol().atoms.findIndex((a) => a.el === 'O')); P = await proj(); await cvAt(...P[oN]);
  const c10 = await p.evaluate(() => ({ st: PHANTU.state, h3: document.querySelector('#ptInfo .pt-name').textContent, sub: (document.querySelector('#ptInfo .pt-sub') || {}).textContent,
    yc: !!document.querySelector('#ptInfo .pt-yc'), cur: !!document.querySelector('#ptLib [aria-current="true"]') }));
  check('ethanol → đổi O thành N: thành phân tử tự dựng, tên hiển thị là công thức C₂H₇N, ẩn yêu cầu cần đạt, bỏ tô mục thư viện', c10.st.k === null && c10.st.auto && c10.st.name === 'C₂H₇N' && c10.h3 === 'C₂H₇N' &&
    c10.sub === 'Phân tử tự dựng' && !c10.yc && !c10.cur, JSON.stringify(c10));
  const s10 = await p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); let got = null; const orig = NOTEMATH.insertImage; NOTEMATH.insertImage = (u, o) => { got = o; return Promise.resolve(true); };
    document.querySelector('#ptNM').click(); await w(200); NOTEMATH.insertImage = orig; return got; });
  check('Chụp vào NoteMath phân tử tự dựng: nguồn có tệp phân tử (không có khóa thư viện), chú thích là công thức', s10 && !s10.source.k && s10.source.file && s10.source.file.kind === 'phantu' && s10.caption === 'C₂H₇N', JSON.stringify(s10 && { k: s10.source.k, cap: s10.caption }));
  await p.evaluate(() => PHANTU.openKey('CH4')); await p.evaluate(() => { location.hash = 'notemath'; }); await p.waitForTimeout(1200);
  const r10 = await p.evaluate(async (src) => { const w = (t) => new Promise((o) => setTimeout(o, t)); const cv = document.createElement('canvas'); cv.width = 100; cv.height = 80; cv.getContext('2d').fillRect(10, 10, 50, 40);
    await NOTEMATH.insertImage(cv.toDataURL('image/png'), { w: 100, h: 80, source: src, caption: 'x' }); await w(1200);
    const N = window.NoteMath, img = N.store.currentPage().objects.filter((o) => o.type === 'image').pop();
    N.tools.activate('edit.select'); N.registry._context('edit').state.sel = new Set([img.id]); N.bus.emit('tool:options-refresh', {}); await w(200);
    const bt = document.querySelector('#nm-tool-options [data-opensource]'); if (bt) bt.click(); await w(600); return { hash: location.hash, st: PHANTU.state, f: PT_MODEL.formula(PHANTU.mol()).text }; }, s10.source);
  check('NoteMath: Mở lại ở Cấu trúc phân tử ra đúng C₂H₇N', r10.hash === '#phan-tu' && r10.f === 'C₂H₇N' && r10.st.k === null && r10.st.name === 'C₂H₇N', JSON.stringify(r10));
  await p.reload(); await p.waitForTimeout(1300);
  const l10 = await p.evaluate(() => ({ f: PT_MODEL.formula(PHANTU.mol()).text, st: PHANTU.state }));
  check('tải lại trang giữ phân tử tự dựng C₂H₇N và chế độ Dựng', l10.f === 'C₂H₇N' && l10.st.k === null && l10.st.mode === 'dung' && l10.st.name === 'C₂H₇N', JSON.stringify(l10));
  await p.evaluate(() => { window.__dl = []; }); await p.click('#ptSave'); await p.waitForTimeout(300);
  const sv = await p.evaluate(() => window.__dl.map((d) => d.name).join());
  await p.click('#ptNew'); const nw = await p.evaluate(() => ({ n: PHANTU.state.n, name: PHANTU.state.name, h3: document.querySelector('#ptInfo .pt-name').textContent }));
  await p.$eval('#ptCv', (c) => c.focus()); await p.keyboard.press('Control+z'); const nz = await fml();
  check('Lưu tệp tên theo công thức (C2H7N.phantu.json); Phân tử mới xóa khung, Ctrl+Z lấy lại', sv === 'C2H7N.phantu.json' && nw.n === 0 && nw.h3 === 'Phân tử tự dựng' && nz === 'C₂H₇N', JSON.stringify([sv, nw, nz]));
  const tf = await p.evaluate(() => JSON.stringify(PT_MODEL.toFile(PHANTU.mol(), {}))); const tmp2 = path.resolve('tests/_pt_tmp2.json'); fs.writeFileSync(tmp2, tf);
  await p.setInputFiles('#ptFile', tmp2); await p.waitForTimeout(300); fs.unlinkSync(tmp2);
  const of = await p.evaluate(() => ({ mode: PHANTU.mode, name: PHANTU.state.name, f: PT_MODEL.formula(PHANTU.mol()).text }));
  check('Mở tệp phân tử tự dựng (không tên): về chế độ Xem, tên là công thức', of.mode === 'xem' && of.name === 'C₂H₇N' && of.f === 'C₂H₇N', JSON.stringify(of));
  await p.click('#ptMode [data-k="dung"]');
  // Việc 11
  await p.click('#ptPTBtn'); const t11 = await p.evaluate(() => { const w = document.querySelector('#v-phan-tu .pt-ptwrap'); return { vis: w && !w.hidden, n: w.querySelectorAll('.pt-pc').length,
    pt: (() => { const c = w.querySelector('.pt-pc[data-el="Pt"]'); return c && [c.style.gridColumn, c.style.gridRow].join('/'); })(), fe: (() => { const c = w.querySelector('.pt-pc[data-el="Fe"]'); return c && [c.style.gridColumn, c.style.gridRow].join('/'); })(),
    foc: document.activeElement && document.activeElement.dataset.el, name: w.querySelector('.pt-ptname').textContent }; });
  await p.keyboard.press('Escape'); const esc11 = await p.evaluate(() => document.querySelector('#v-phan-tu .pt-ptwrap').hidden);
  check('Bảng tuần hoàn: 118 nguyên tố đúng ô (cột 1 là số chu kì nên Fe nhóm 8 ở cột 9, Pt nhóm 10 ở cột 11), tên theo TT32, Esc đóng', t11.vis && t11.n === 118 && t11.fe === '9/5' && t11.pt === '11/7' && /nitơ/.test(t11.name) && t11.foc === 'N' && esc11, JSON.stringify(t11));
  await p.click('#ptPTBtn'); await p.click('#v-phan-tu .pt-pc[data-el="Pt"]');
  const p11 = await p.evaluate(() => ({ el: PHANTU.build.el, hid: document.querySelector('#v-phan-tu .pt-ptwrap').hidden, x: (() => { const b = document.querySelector('#ptElX'); return !b.hidden && b.textContent + ':' + b.getAttribute('aria-pressed'); })() }));
  await p.click('#ptNew'); await cvAt(); const a11 = await fml();
  check('chọn Pt trong bảng: thành nguyên tố đang chọn (hiện thêm nút Pt), hộp đóng; bấm chỗ trống đặt nguyên tử Pt (kim loại chuyển tiếp, không thêm H)', p11.el === 'Pt' && p11.hid && p11.x === 'Pt:true' && a11 === 'Pt', JSON.stringify([p11, a11]));
  await p.click('#ptEls [data-el="C"]');
  // Checkpoint đợt 2: ethanol, acetic acid từ khung trống chỉ bằng chuột (Tự thêm H bật), Kiểm tra báo hợp lệ
  const atomAt = async (el, k) => p.evaluate(([e, kk]) => { PHANTU.view.draw(); const m = PHANTU.mol(), ids = m.atoms.map((a, i) => (a.el === e ? i : -1)).filter((i) => i >= 0); return PHANTU.view.proj[ids[kk]]; }, [el, k]);
  const fromAtom = async (q, dx, dy) => { await drag([q[0], q[1]], [q[0] + dx, q[1] + dy]); };
  await p.evaluate(() => PHANTU.build.setAutoH(true)); await p.click('#ptNew'); await p.click('#ptEls [data-el="C"]');
  await cvAt(); await fromAtom(await atomAt('C', 0), 120, 0); await p.click('#ptEls [data-el="O"]'); await fromAtom(await atomAt('C', 1), 60, -110);
  await p.click('#ptCheck'); const eth2 = await p.evaluate(() => [PT_MODEL.formula(PHANTU.mol()).text, document.querySelector('#ptInfo .pt-chk').className].join());
  await p.click('#ptNew'); await p.click('#ptEls [data-el="C"]'); await cvAt(); await fromAtom(await atomAt('C', 0), 120, 0);
  await p.click('#ptEls [data-el="O"]'); await fromAtom(await atomAt('C', 1), 60, -110); await fromAtom(await atomAt('C', 1), 80, 100);
  const ac = await p.evaluate(() => { PHANTU.view.draw(); const m = PHANTU.mol(), c = m.atoms.findIndex((a, i) => a.el === 'C' && PT_MODEL.nb(m, i).filter((x) => m.atoms[x.j].el === 'O').length === 2);
    const o = PT_MODEL.nb(m, c).find((x) => m.atoms[x.j].el === 'O').j, P = PHANTU.view.proj; return [(P[c][0] + P[o][0]) / 2, (P[c][1] + P[o][1]) / 2]; });
  await cvAt(...ac); await p.click('#ptCheck'); const aca = await p.evaluate(() => [PT_MODEL.formula(PHANTU.mol()).text, document.querySelector('#ptInfo .pt-chk').className].join());
  check('Checkpoint đợt 2 (chuột): ethanol C₂H₆O và acetic acid C₂H₄O₂ dựng từ khung trống, Kiểm tra cấu trúc báo Đạt', eth2 === 'C₂H₆O,pt-chk ok' && aca === 'C₂H₄O₂,pt-chk ok', eth2 + ' | ' + aca);
  // 8i. Đợt 3 – Việc 13: chế độ VSEPR (cặp electron luôn hiện, tự chọn nguyên tử trung tâm, bảng AXₙEₘ – hình học – lai hóa – góc, mở rộng, nguyên tử đầu mạch)
  await p.evaluate(() => { PHANTU.setMode('vsepr'); PHANTU.openKey('NH3'); });   // 'vsepr' là tên cũ của Xem, nút Hình học
  await p.waitForTimeout(150);
  const v13 = await p.evaluate(() => { const box = document.querySelector('#ptInfo .pt-vs'); return { mode: PHANTU.mode, lp: PHANTU.view.lp, lpBtn: document.querySelector('#ptLP').disabled,
    sel: PHANTU.state.sel.join(), bar: document.querySelector('#ptTool [aria-selected="true"]').dataset.k === 'hinh' && document.querySelector('#ptBuildBar').hidden, dt: [...box.querySelectorAll('dt')].map((d) => d.textContent),
    dd: [...box.querySelectorAll('dd')].map((d) => d.textContent), dup: document.querySelectorAll('#ptInfo .pt-sel').length }; });
  const ddOf = (o, k) => o.dd[o.dt.indexOf(k)];
  check('Xem, nút Hình học với NH₃: tự chọn N, cặp electron hiện sẵn, tắt được, bảng AX₃E₁ – tứ diện – chóp tam giác – sp³ – 109,5° – 107° – góc đo 107°', v13.mode === 'xem' && v13.lp && !v13.lpBtn && v13.sel === '0' && v13.bar &&
    ddOf(v13, 'Kiểu VSEPR') === 'AX₃E₁' && ddOf(v13, 'Hình học electron') === 'Tứ diện' && ddOf(v13, 'Hình học phân tử') === 'Chóp tam giác' && ddOf(v13, 'Lai hóa') === 'sp³' &&
    ddOf(v13, 'Góc lí tưởng') === '109,5°' && ddOf(v13, 'Góc tham khảo') === '107°' && ddOf(v13, 'Góc đo trên mô hình') === '107°' && v13.dup === 1, JSON.stringify(v13));
  P = await proj(); await cvAt(...P[1]);
  const v13b = await p.evaluate(() => ({ sel: PHANTU.state.sel.join(), t: document.querySelector('#ptInfo .pt-vs').textContent }));
  check('bấm H của NH₃: báo không phải nguyên tử trung tâm', v13b.sel === '1' && /không phải nguyên tử trung tâm/.test(v13b.t), JSON.stringify(v13b));
  await p.evaluate(() => PHANTU.openKey('PCl5')); await p.waitForTimeout(100);
  const v13c = await p.evaluate(() => ({ sel: PHANTU.state.sel.join(), t: document.querySelector('#ptInfo .pt-vs').textContent }));
  check('mở PCl₅ ở Xem: tự chọn P, AX₅ có nhãn Mở rộng, lưỡng chóp tam giác, sp³d, góc lí tưởng 90° và 120°', v13c.sel === '0' && /AX₅Mở rộng/.test(v13c.t) && /Lưỡng chóp tam giác/.test(v13c.t) && /sp³d/.test(v13c.t) && /90° và 120°/.test(v13c.t) && /90° · 120° · 180°/.test(v13c.t), v13c.t);
  await p.reload(); await p.waitForTimeout(1300);
  const v13d = await p.evaluate(() => ({ mode: PHANTU.mode, k: PHANTU.state.k, lp: PHANTU.view.lp, sel: PHANTU.state.sel.join() }));
  await p.click('#ptTool [data-k="do"]'); const v13e = await p.evaluate(() => ({ sel: PHANTU.state.sel.length, info: document.querySelectorAll('#ptInfo .pt-vs').length, tip: document.querySelector('#ptInfo').textContent }));
  await p.click('#ptTool [data-k="hinh"]');
  check('tải lại trang giữ Xem và PCl₅, chọn sẵn P; nút Đo: bỏ chọn, bỏ bảng hình học, có câu nhắc chọn 2 – 4 nguyên tử', v13d.mode === 'xem' && v13d.k === 'PCl5' && v13d.lp && v13d.sel === '0' &&
    v13e.sel === 0 && v13e.info === 0 && /Bấm 2 nguyên tử để đo độ dài/.test(v13e.tip), JSON.stringify([v13d, v13e]));
  // 8j. Đợt 3 – Việc 14–15: σ / π, nhãn cis / trans, bấm liên kết đôi, đổi cis ↔ trans có hoàn tác; Checkpoint B
  await p.evaluate(() => { localStorage.removeItem('phs.phantu.sp'); localStorage.removeItem('phs.phantu.ctVs'); localStorage.removeItem('phs.phantu.ctXem'); PHANTU.openKey('C2H4'); });
  await p.waitForTimeout(120);
  const orange = () => p.evaluate(() => { PHANTU.view.draw(); const c = document.querySelector('#ptCv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 0xE8) < 14 && Math.abs(d[i + 1] - 0x59) < 14 && Math.abs(d[i + 2] - 0x0C) < 14) n++; return n; });
  const sp0 = await orange(); await p.click('#ptSP'); await p.waitForTimeout(80);
  const sp1 = await p.evaluate(() => ({ on: PHANTU.view.sigmaPi, pr: document.querySelector('#ptSP').getAttribute('aria-pressed'), leg: !document.querySelector('#ptSPLeg').hidden, n: document.querySelector('#ptSPCount').textContent }));
  const sp1o = await orange();
  check('Liên kết σ / π (C₂H₄): bật thì vạch π màu cam xuất hiện, chú giải σ / π, đếm 5 σ · 1 π', sp0 === 0 && sp1o > 30 && sp1.on && sp1.pr === 'true' && sp1.leg && sp1.n === '5 σ · 1 π', JSON.stringify([sp0, sp1o, sp1]));
  await p.evaluate(() => PHANTU.openKey('C2H2')); await p.waitForTimeout(80);
  const sp2 = await p.evaluate(() => document.querySelector('#ptSPCount').textContent);
  await p.click('#ptMode [data-k="dung"]'); await p.evaluate(() => PHANTU.openKey('C2H2')); const sp3 = await p.evaluate(() => PHANTU.view.sigmaPi); const sp3o = await orange();
  await p.click('#ptMode [data-k="xem"]'); const sp4 = await p.evaluate(() => PHANTU.view.sigmaPi);
  check('C₂H₂: 3 σ · 2 π; sang Dựng thì thôi tô σ / π, về Xem thì tô tiếp (nhớ lựa chọn)', sp2 === '3 σ · 2 π' && sp3 === false && sp3o === 0 && sp4 === true, JSON.stringify([sp2, sp3, sp3o, sp4]));
  await p.click('#ptSP');
  await p.evaluate(() => PHANTU.openKey('but2en_cis')); await p.waitForTimeout(80);
  const ct1 = await p.evaluate(() => ({ tags: JSON.stringify(PHANTU.view.tags.map((t) => [t.k, t.t])), pr: document.querySelector('#ptCT').getAttribute('aria-pressed'), vis: !document.querySelector('#ptCT').hidden }));
  const bondMid = (k) => p.evaluate((kk) => { PHANTU.view.draw(); const b = PHANTU.mol().bonds[kk], P = PHANTU.view.proj; return [(P[b.a][0] + P[b.b][0]) / 2, (P[b.a][1] + P[b.b][1]) / 2]; }, k);
  await cvAt(...await bondMid(1)); await p.waitForTimeout(80);
  const ct2 = await p.evaluate(() => ({ sb: PHANTU.view.selBond, t: document.querySelector('#ptInfo .pt-ct').textContent, flip: !!document.querySelector('#ptFlip') }));
  check('cis-but-2-ene ở Xem: nhãn “cis” trên C=C (bật mặc định); bấm liên kết đôi: nhóm thế −CH₃, −H mỗi bên, “Đồng phân cis”, nút Đổi cis ↔ trans', ct1.tags === '[[1,"cis"]]' && ct1.pr === 'true' && ct1.vis &&
    ct2.sb === 1 && /Liên kết đôi/.test(ct2.t) && /1 σ · 1 π/.test(ct2.t) && /−CH₃/.test(ct2.t) && /Đồng phân cis/.test(ct2.t) && ct2.flip, JSON.stringify([ct1, ct2]));
  await p.click('#ptFlip'); await p.waitForTimeout(100);
  const ct3 = await p.evaluate(() => ({ d: PT_GEOM.ctDetail(PHANTU.mol(), 1).type, tags: PHANTU.view.tags.map((t) => t.t).join(), t: document.querySelector('#ptInfo .pt-ct').textContent, ok: PT_MODEL.check(PHANTU.mol()).ok, sb: PHANTU.view.selBond }));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(100);
  const ct4 = await p.evaluate(() => ({ d: PT_GEOM.ctDetail(PHANTU.mol(), 1).type, tags: PHANTU.view.tags.map((t) => t.t).join(), k: PHANTU.state.k }));
  check('Đổi cis ↔ trans: thành trans (nhãn, khung thông tin đổi theo, vẫn đủ hóa trị); Ctrl+Z trở về cis và tên bài', ct3.d === 'trans' && ct3.tags === 'trans' && /Đồng phân trans/.test(ct3.t) && ct3.ok && ct3.sb === 1 &&
    ct4.d === 'cis' && ct4.tags === 'cis' && ct4.k === 'but2en_cis', JSON.stringify([ct3, ct4]));
  await p.evaluate(() => PHANTU.openKey('but1en')); await cvAt(...await bondMid(0)); await p.waitForTimeout(80);
  const ct5 = await p.evaluate(() => ({ t: document.querySelector('#ptInfo .pt-ct').textContent, flip: !!document.querySelector('#ptFlip'), tags: PHANTU.view.tags.length }));
  await p.evaluate(() => PHANTU.openKey('benzene')); await cvAt(...await bondMid(await p.evaluate(() => PHANTU.mol().bonds.findIndex((b) => b.o === 2)))); await p.waitForTimeout(80);
  const ct6 = await p.evaluate(() => document.querySelector('#ptInfo .pt-ct').textContent);
  check('but-1-ene: không nhãn, “Không có đồng phân hình học vì C1 có hai nhóm thế giống nhau (H, H)”, không có nút đổi; benzene: liên kết đôi trong vòng', ct5.tags === 0 && !ct5.flip &&
    /Không có đồng phân hình học vì C1 có hai nhóm thế giống nhau \(H, H\)/.test(ct5.t) && /trong vòng/.test(ct6) && !/C₅H₅/.test(ct6), JSON.stringify([ct5, ct6]));
  await p.evaluate(() => PHANTU.openKey('dce_trans')); await p.waitForTimeout(80);
  const tg = () => p.evaluate(() => [PHANTU.view.tags.map((t) => t.t).join(), document.querySelector('#ptCT').getAttribute('aria-pressed')].join());
  const ct7 = await tg(); await p.click('#ptMode [data-k="dung"]'); await p.evaluate(() => PHANTU.openKey('dce_trans')); const ct8 = await tg(); await p.click('#ptCT'); const ct9 = await tg(); await p.click('#ptCT');
  await p.click('#ptMode [data-k="xem"]'); await p.click('#ptCT'); const ct10 = await tg(); await p.click('#ptCT');
  check('nhãn cis/trans: Xem bật mặc định, Dựng tắt mặc định, mỗi chế độ nhớ riêng và bật tắt được', ct7 === 'trans,true' && ct8 === ',false' && ct9 === 'trans,true' && ct10 === ',false', JSON.stringify([ct7, ct8, ct9, ct10]));
  const cpB = await p.evaluate(() => { let bad = []; for (const it of PT_LIB.items) { PHANTU.openKey(it.k); const m = PHANTU.mol();
      m.atoms.forEach((a, i) => { const r = PT_GEOM.vseprInfo(m, i); if (PT_MODEL.nb(m, i).length >= 2 && r.why !== 'tm' && !(r.central && r.shape && r.hyb)) bad.push(it.k + ':' + i); }); } return bad; });
  check('Checkpoint B: mọi nguyên tử trung tâm trong 55 phân tử có AXₙEₘ, hình học, lai hóa', cpB.length === 0, cpB.join());
  // 8k. Đợt 4 – Việc 21–22: chế độ Tinh thể – phức chất, ô mạng NaCl, nhân ô, bấm ion → 6 ion trái dấu, Đếm ion
  await p.evaluate(() => { PHANTU.openKey('H2O'); }); await p.click('#ptMode [data-k="xem"]');
  await p.click('#ptMode [data-k="tinhthe"]'); await p.waitForTimeout(200);
  const cr1 = await p.evaluate(() => ({ mode: PHANTU.mode, st: PHANTU.crystal.state, n: PHANTU.view.mol.atoms.length, bonds: PHANTU.view.mol.bonds.length, ex: PHANTU.view.extras.length,
    dim: [...document.querySelectorAll('#ptMode .pt-mdim')].map((b) => b.dataset.k).join(), topics: document.querySelector('#ptTopics').hidden, search: document.querySelector('#ptSearch').hidden,
    lib: [...document.querySelectorAll('#ptLib .pt-tpl')].map((b) => b.textContent).join('|'), bar: !document.querySelector('#ptCryBar').hidden, save: document.querySelector('#ptSave').disabled,
    nm: document.querySelector('#ptNM').disabled, f: document.querySelector('#ptInfo .pt-f').textContent, yc: document.querySelector('#ptInfo .pt-yc').textContent }));
  check('Tinh thể – phức chất: mẫu Tinh thể NaCl ở cột trái (ẩn chủ đề, ô tìm), 2×2×2 = 125 ion, không liên kết, 54 cạnh ô; Xem · Dựng · VSEPR mờ; Lưu tệp, NoteMath dùng được; YCCĐ nêu cấu tạo, lắp mô hình tinh thể NaCl',
    cr1.mode === 'tinhthe' && cr1.st.n === 2 && cr1.n === 125 && cr1.bonds === 0 && cr1.ex === 54 && cr1.dim === 'xem,dung' && cr1.topics && cr1.search && /^Tinh thể NaCl/.test(cr1.lib) && cr1.bar && !cr1.save && !cr1.nm && /Nêu được cấu tạo tinh thể NaCl/.test(cr1.yc) &&
    cr1.f === 'NaCl' && /tinh thể NaCl \(theo mô hình có sẵn\)/.test(cr1.yc), JSON.stringify(cr1));
  const cnN = async (k) => { await p.click('#ptCryN [data-k="' + k + '"]'); await p.waitForTimeout(80); return p.evaluate(() => [PHANTU.view.mol.atoms.length, PHANTU.view.extras.length].join('/')); };
  const nn = [await cnN('1'), await cnN('3')];
  const ms3 = await p.evaluate(() => { const V = PHANTU.view; V.draw(); const t0 = performance.now(); for (let k = 0; k < 10; k++) { V.rotate(0.05, 0); V.draw(); } return (performance.now() - t0) / 10; });
  check('nhân ô: 1×1×1 = 27 ion, 12 cạnh; 3×3×3 = 343 ion, 144 cạnh; 3×3×3 vẽ < 16 ms một khung', nn[0] === '27/12' && nn[1] === '343/144' && ms3 < 16, nn.join(' ') + ' ' + ms3.toFixed(1) + ' ms');
  const rad = await p.evaluate(() => [PT_VIEW.radius({ el: 'Na', r: 1.02 }, 'sf'), PT_VIEW.radius({ el: 'Cl', r: 1.81 }, 'sf'), PT_VIEW.radius({ el: 'Na', r: 1.02 }, 'bs') < 1.02].join());
  check('kiểu Đặc vẽ đúng bán kính ion (Na⁺ 1,02 Å, Cl⁻ 1,81 Å – chạm nhau ở a/2), Que – bi thu nhỏ', rad === '1.02,1.81,true', rad);
  await cnN('2');
  // bấm bằng chuột một ion Na⁺ ở giữa khối (không bị ion khác che)
  const tgt = await p.evaluate(() => { const V = PHANTU.view, c = PHANTU.crystal.cell; V.draw(); const cv = document.querySelector('#ptCv'); cv.scrollIntoView({ block: 'center' }); V.draw(); const r = cv.getBoundingClientRect();
    for (let i = 0; i < c.ions.length; i++) { const o = c.ions[i]; if (o.el !== 'Na' || !PT_CRYSTAL.inner(c, i)) continue; const q = V.proj[i]; if (V.pick(q[0], q[1]).atom === i) return { i: i, x: r.left + q[0], y: r.top + q[1] }; } return null; });
  await p.mouse.click(tgt.x, tgt.y); await p.waitForTimeout(150);
  const cr2 = await p.evaluate(() => { const V = PHANTU.view, c = PHANTU.crystal.cell, h = Object.keys(V.halo).map(Number);
    return { sel: PHANTU.crystal.state.sel, halo: h.length, cl: h.every((j) => c.ions[j].el === 'Cl'), d: h.map((j) => Math.round(PT_GEOM.dist(V.mol, j, PHANTU.crystal.state.sel) * 100) / 100).join(), dash: V.extras.filter((e) => e.dash).length,
      dim: Object.keys(V.aal).length, t: document.querySelector('#ptInfo .pt-cry').textContent }; });
  check('bấm Na⁺ giữa khối 2×2×2 (chuột): tô đúng 6 Cl⁻ cách 2,82 Å, 6 nét đứt, các ion khác mờ; “Số phối trí 6”, “6 Cl⁻”', cr2.sel === tgt.i && cr2.halo === 6 && cr2.cl && cr2.d === '2.82,2.82,2.82,2.82,2.82,2.82' && cr2.dash === 6 &&
    cr2.dim === 125 - 7 && /Số phối trí6/.test(cr2.t) && /6 Cl⁻/.test(cr2.t), JSON.stringify(cr2));
  await p.keyboard.press('Escape'); const esc1 = await p.evaluate(() => [PHANTU.crystal.state.sel, Object.keys(PHANTU.view.halo).length].join());
  await p.click('#ptCount'); await p.waitForTimeout(100);
  const cr3 = await p.evaluate(() => { const V = PHANTU.view, rows = [...document.querySelectorAll('#ptInfo .pt-cnt tbody tr')].map((r) => [...r.children].map((td) => td.textContent.trim()).join(';'));
    return { rows: rows, res: document.querySelector('#ptInfo .pt-cnt .pt-ctres').textContent, col: Object.keys(V.acol).length, ref: V.extras.filter((e) => e.w > 2).length, pr: document.querySelector('#ptCount').getAttribute('aria-pressed') }; });
  check('Esc bỏ chọn; Đếm ion: 27 ion của ô gốc tô theo vị trí, 12 cạnh ô gốc đậm; bảng Đỉnh ô 8 × 1/8 = 1 Cl⁻, Trung điểm cạnh 12 × 1/4 = 3 Na⁺, Tâm mặt 6 × 1/2 = 3 Cl⁻, Tâm ô 1 × 1 = 1 Na⁺; “4 Na⁺ và 4 Cl⁻ … NaCl”',
    esc1 === '-1,0' && cr3.pr === 'true' && cr3.col === 27 && cr3.ref === 12 && cr3.rows.join('|') === 'Đỉnh ô;Cl⁻;8 × 1/8;1|Trung điểm cạnh;Na⁺;12 × 1/4;3|Tâm mặt;Cl⁻;6 × 1/2;3|Tâm ô;Na⁺;1 × 1;1' &&
    /4 Na⁺ và 4 Cl⁻: tỉ lệ 1 : 1, công thức NaCl/.test(cr3.res), JSON.stringify([esc1, cr3]));
  await p.keyboard.press('Control+z'); const und = await p.evaluate(() => [PHANTU.mode, PHANTU.mol().atoms.length, PHANTU.view.mol.atoms.length].join());
  await p.reload(); await p.waitForTimeout(1300);
  const cr4 = await p.evaluate(() => ({ mode: PHANTU.mode, st: PHANTU.crystal.state, n: PHANTU.view.mol.atoms.length }));
  await p.click('#ptMode [data-k="xem"]'); await p.waitForTimeout(150);
  const cr5 = await p.evaluate(() => ({ mode: PHANTU.mode, k: PHANTU.state.k, n: PHANTU.view.mol.atoms.length, ex: PHANTU.view.extras.length, save: document.querySelector('#ptSave').disabled, topics: document.querySelector('#ptTopics').hidden, dim: document.querySelectorAll('#ptMode .pt-mdim').length, f: document.querySelector('#ptInfo .pt-f').textContent }));
  check('Ctrl+Z không đụng phân tử ẩn phía sau; tải lại trang giữ Tinh thể, 2×2×2, Đếm ion; bấm Xem trở về đúng H₂O, mở lại Lưu tệp, thư viện, bỏ mờ',
    und === 'tinhthe,3,125' && cr4.mode === 'tinhthe' && cr4.st.n === 2 && cr4.st.count && cr4.n === 125 && cr5.mode === 'xem' && cr5.k === 'H2O' && cr5.n === 3 && cr5.ex === 0 && !cr5.save && !cr5.topics && cr5.dim === 0 && cr5.f === 'H₂O', JSON.stringify([und, cr4, cr5]));
  await p.evaluate(() => { PHANTU.setMode('tinhthe'); }); await p.waitForTimeout(100); await p.evaluate(() => PHANTU.openKey('CH4')); await p.waitForTimeout(100);
  const cr6 = await p.evaluate(() => [PHANTU.mode, PHANTU.view.mol.atoms.length].join());
  check('đang ở Tinh thể mà mở một phân tử (NoteMath, Mô phỏng…): tự về chế độ Xem với phân tử đó', cr6 === 'xem,5', cr6);
  // 8l. Đợt 4 – Việc 24–25: phức chất – mẫu, cột thông tin, bấm phối tử thay bằng phối tử khác (hoàn tác), cis/trans, chuyển sang phân tử
  await p.evaluate(() => PHANTU.openKey('H2O')); await p.click('#ptMode [data-k="tinhthe"]'); await p.waitForTimeout(150);
  await p.click('#ptLib .pt-tpl[data-ck="cu_aq"]'); await p.waitForTimeout(150);
  const ddi = () => p.evaluate(() => { const box = document.querySelector('#ptInfo'), dt = [...box.querySelectorAll('.pt-cdl dt')].map((d) => d.textContent), dd = [...box.querySelectorAll('.pt-cdl dd')].map((d) => d.textContent); const o = {}; dt.forEach((k, i) => { o[k] = dd[i]; }); return o; });
  const cx1 = await p.evaluate(() => ({ st: PHANTU.crystal.state, dim: document.querySelectorAll('#ptMode .pt-mdim').length, dat: PHANTU.view.mol.bonds.filter((b) => b.d).length, tpl: [...document.querySelectorAll('#ptLib .pt-tpl')].map((b) => b.querySelector('span').textContent).join('|'),
    noIso: /không có đồng phân cis\/trans/.test(document.querySelector('#ptInfo .pt-cxiso').textContent), mol: PHANTU.mol().atoms.length,
    yc: (() => { const y = [...document.querySelectorAll('#ptInfo .pt-yc')].pop(); return y ? { h: y.querySelector('h4').textContent, n: y.querySelectorAll('li').length, first: y.querySelector('li').textContent } : null; })() }));
  const cx1d = await ddi();
  check('Phức chất: 5 mẫu [Cu(H₂O)₆]²⁺, [Cu(NH₃)₄]²⁺, [PtCl₂(NH₃)₂], [CoCl₂(NH₃)₄]⁺, [Zn(NH₃)₄]²⁺; mở [Cu(H₂O)₆]²⁺: 6 liên kết cho – nhận, trung tâm Cu²⁺, số oxi hóa +2, 6 H₂O, nguyên tử cho O, số phối trí 6, bát diện, điện tích +2; chế độ phân tử mờ đi (từ phiên bản 133 phức không tự thành phân tử); YCCĐ Hóa học 12 nguyên văn 7 ý, không còn chữ “tóm tắt”',
    cx1.tpl === 'Tinh thể NaCl|[Cu(H₂O)₆]²⁺|[Cu(NH₃)₄]²⁺|[PtCl₂(NH₃)₂]|[CoCl₂(NH₃)₄]⁺|[Zn(NH₃)₄]²⁺|Lập phương tâm khối|Lập phương tâm diện|Lục phương' && cx1.st.kind === 'complex' && cx1.dat === 6 && cx1.dim === 2 && cx1.noIso &&
    cx1d['Nguyên tử trung tâm'] === 'Cu²⁺ (đồng)' && cx1d['Số oxi hóa'] === '+2' && cx1d['Phối tử'] === '6 H₂O' && cx1d['Nguyên tử cho'] === 'O' && cx1d['Số phối trí'] === '6' && cx1d['Hình học'] === 'Bát diện' && cx1d['Điện tích'] === '+2' && cx1d['Công thức'] === '[Cu(H₂O)₆]²⁺' &&
    cx1.yc && cx1.yc.h === 'Yêu cầu cần đạt · Hóa học 12' && cx1.yc.n === 7 && /^Nêu được nguyên tử trung tâm; phối tử; liên kết cho nhận/.test(cx1.yc.first),
    JSON.stringify([cx1, cx1d]));
  // bấm bằng chuột một nguyên tử O của phối tử H₂O (không bị che)
  const lxy = await p.evaluate(() => { const V = PHANTU.view, mp = PHANTU.crystal.map, cv = document.querySelector('#ptCv'); cv.scrollIntoView({ block: 'center' }); V.draw(); const r = cv.getBoundingClientRect();
    for (let i = 1; i < mp.length; i++) { if (V.mol.atoms[i].el !== 'O') continue; const q = V.proj[i]; if (V.pick(q[0], q[1]).atom === i) return { x: r.left + q[0], y: r.top + q[1], pos: mp[i] }; } return null; });
  await p.mouse.click(lxy.x, lxy.y); await p.waitForTimeout(120);
  const cx2 = await p.evaluate(() => ({ lig: PHANTU.crystal.state.lig, btn: [...document.querySelectorAll('#ptInfo .pt-lig')].map((b) => b.textContent + ':' + b.getAttribute('aria-pressed')).join(','), halo: Object.keys(PHANTU.view.halo).length }));
  await p.click('#ptInfo .pt-lig[data-l="NH3"]'); await p.waitForTimeout(120);
  const cx3 = await p.evaluate(() => PHANTU.crystal.state); const cx3d = await ddi();
  await p.click('#ptInfo .pt-lig[data-l="Cl"]'); await p.waitForTimeout(120); const cx4d = await ddi();
  await p.keyboard.press('Control+z'); await p.waitForTimeout(80); const xu1 = await p.evaluate(() => PHANTU.crystal.state.formula);
  await p.keyboard.press('Control+z'); await p.waitForTimeout(80); const xu2 = await p.evaluate(() => [PHANTU.crystal.state.formula, PHANTU.mol().atoms.length].join());
  await p.keyboard.press('Control+y'); await p.waitForTimeout(80); const xu3 = await p.evaluate(() => PHANTU.crystal.state.formula);
  check('bấm một phối tử H₂O (chuột): tô phối tử, bảng thay H₂O · NH₃ · Cl⁻ · OH⁻ (H₂O đang chọn); thay bằng NH₃ → [Cu(H₂O)₅(NH₃)]²⁺, số phối trí 6; thay tiếp bằng Cl⁻ → [CuCl(H₂O)₅]⁺, điện tích +1, phối tử 1 Cl⁻, 5 H₂O; Ctrl+Z hai lần về [Cu(H₂O)₆]²⁺ (phân tử H₂O phía sau không đổi), Ctrl+Y lại [Cu(H₂O)₅(NH₃)]²⁺',
    lxy && cx2.lig === lxy.pos && cx2.btn === 'H₂O:true,NH₃:false,Cl⁻:false,OH⁻:false' && cx2.halo === 3 && cx3.formula === '[Cu(H₂O)₅(NH₃)]²⁺' && cx3.undo === 1 && cx3d['Số phối trí'] === '6' &&
    cx4d['Công thức'] === '[CuCl(H₂O)₅]⁺' && cx4d['Điện tích'] === '+1' && cx4d['Phối tử'] === '1 Cl⁻, 5 H₂O' && cx4d['Nguyên tử cho'] === 'Cl, O' && xu1 === '[Cu(H₂O)₅(NH₃)]²⁺' && xu2 === '[Cu(H₂O)₆]²⁺,3' && xu3 === '[Cu(H₂O)₅(NH₃)]²⁺',
    JSON.stringify([cx2, cx3, cx4d, xu1, xu2, xu3]));
  await p.click('#ptLib .pt-tpl[data-ck="pt"]'); await p.waitForTimeout(120);
  const xiso = () => p.evaluate(() => ({ t: PHANTU.view.tags.map((x) => x.a + ':' + x.t).join(), dash: PHANTU.view.extras.filter((e) => e.dash).length, txt: document.querySelector('#ptInfo .pt-cxiso .pt-ctres').textContent, st: PHANTU.crystal.state }));
  const pi1 = await xiso(); await p.click('#ptCxFlip'); await p.waitForTimeout(120); const pi2 = await xiso();
  await p.keyboard.press('Control+z'); await p.waitForTimeout(80); const pi3 = await xiso();
  check('[PtCl₂(NH₃)₂]: nhãn cis ở Pt, nét đứt nối hai Cl⁻, “Đồng phân cis … góc 90°”; Đổi cis ↔ trans → nhãn trans, “góc 180°”, công thức giữ nguyên; Ctrl+Z → cis',
    pi1.t === '0:cis' && pi1.dash === 1 && /Đồng phân cis: hai phối tử Cl⁻ ở cạnh nhau \(góc 90°\)/.test(pi1.txt) && pi2.t === '0:trans' && /góc 180°/.test(pi2.txt) && pi2.st.formula === '[PtCl₂(NH₃)₂]' && pi2.st.undo === 1 && pi3.t === '0:cis', JSON.stringify([pi1, pi2, pi3]));
  await p.click('#ptLib .pt-tpl[data-ck="co"]'); await p.waitForTimeout(100); const co1 = await xiso(); await p.click('#ptCxFlip'); await p.waitForTimeout(100); const co2 = await xiso();
  await p.click('#ptLib .pt-tpl[data-ck="zn"]'); await p.waitForTimeout(100);
  const xzn = await p.evaluate(() => ({ t: PHANTU.view.tags.length, txt: document.querySelector('#ptInfo .pt-cxiso').textContent, flip: !!document.querySelector('#ptCxFlip'), geo: document.querySelector('#ptInfo .pt-sub').textContent }));
  await p.click('#ptLib .pt-tpl[data-ck="cu_nh3"]'); await p.waitForTimeout(100); const cun = await ddi();
  check('[CoCl₂(NH₃)₄]⁺ (MA₄B₂): trans → Đổi → cis; [Zn(NH₃)₄]²⁺ tứ diện: không nhãn, “Phức này không có đồng phân cis/trans” và lí do, không có nút Đổi; [Cu(NH₃)₄]²⁺ vuông phẳng, số phối trí 4',
    co1.t === '0:trans' && co2.t === '0:cis' && xzn.t === 0 && /Phức này không có đồng phân cis\/trans\.Phức tứ diện/.test(xzn.txt) && !xzn.flip && /Tứ diện/.test(xzn.geo) && cun['Hình học'] === 'Vuông phẳng' && cun['Số phối trí'] === '4' && cun['Điện tích'] === '+2',
    JSON.stringify([co1.t, co2.t, xzn, cun]));
  await p.click('#ptLib .pt-tpl[data-ck="pt"]'); await p.click('#ptCxFlip'); await p.waitForTimeout(100);
  await p.reload(); await p.waitForTimeout(1300);
  const xrl = await p.evaluate(() => ({ mode: PHANTU.mode, st: PHANTU.crystal.state, t: PHANTU.view.tags.map((x) => x.t).join() }));
  await p.click('#ptMode [data-k="xem"]'); await p.waitForTimeout(150);
  const xasm = await p.evaluate(() => ({ mode: PHANTU.mode, st: PHANTU.state, dat: PHANTU.mol().bonds.filter((b) => b.d).length, n: PHANTU.mol().atoms.length, name: document.querySelector('#ptInfo .pt-name').textContent, save: document.querySelector('#ptSave').disabled }));
  await p.click('#ptMode [data-k="tinhthe"]'); await p.waitForTimeout(150); const xback = await p.evaluate(() => PHANTU.crystal.state);
  check('tải lại trang giữ phức trans-[PtCl₂(NH₃)₂]; sang Xem: trở về phân tử H₂O đang mở trước đó (L05); quay lại chế độ thì vẫn là phức đó',
    xrl.mode === 'tinhthe' && xrl.st.k === 'pt' && xrl.st.iso === 'trans' && xrl.t === 'trans' && xasm.mode === 'xem' && xasm.st.k === 'H2O' && xasm.n === 3 && xasm.dat === 0 && !xasm.save &&
    xback.k === 'pt' && xback.iso === 'trans', JSON.stringify([xrl, xasm, xback]));
  await p.evaluate(() => PHANTU.openKey('H2O')); await p.click('#ptMode [data-k="xem"]');
  // 8m. Đợt 4 – Việc 26–27: Tải PNG, Lưu – Mở tệp, Gửi NoteMath – Mở lại cho tinh thể và phức chất; tinh thể kim loại (mở rộng)
  const saveCap = () => p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const orig = window.claude.use; const got = [];
    window.claude.use = (k) => Promise.resolve({ save: (o) => { got.push(o); return Promise.resolve(); } }); document.querySelector('#ptSave').click(); await w(300); window.claude.use = orig;
    return got.length ? { name: got[0].filename, text: await got[0].data.text() } : null; });
  const nmCap = () => p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); let got = null; const orig = NOTEMATH.insertImage; NOTEMATH.insertImage = (u, o) => { got = { u: u.slice(0, 22), o }; return Promise.resolve(true); };
    document.querySelector('#ptNM').click(); await w(200); NOTEMATH.insertImage = orig; return got; });
  const reopenNM = (src) => p.evaluate(async (src) => { location.hash = 'notemath'; const w = (t) => new Promise((o) => setTimeout(o, t)); await w(1200); const cv = document.createElement('canvas'); cv.width = 100; cv.height = 80; cv.getContext('2d').fillRect(10, 10, 50, 40);
    await NOTEMATH.insertImage(cv.toDataURL('image/png'), { w: 100, h: 80, source: src, caption: 'x' }); await w(1200);
    const N = window.NoteMath, img = N.store.currentPage().objects.filter((o) => o.type === 'image').pop();
    N.tools.activate('edit.select'); N.registry._context('edit').state.sel = new Set([img.id]); N.bus.emit('tool:options-refresh', {}); await w(200);
    const bt = document.querySelector('#nm-tool-options [data-opensource]'); if (bt) bt.click(); await w(700); return { hash: location.hash, mode: PHANTU.mode, st: PHANTU.crystal.state }; }, src);
  const openFile = async (text) => { const t = path.resolve('tests/_pt_tmp3.json'); fs.writeFileSync(t, text); await p.setInputFiles('#ptFile', t); await p.waitForTimeout(350); fs.unlinkSync(t); };
  await p.click('#ptMode [data-k="tinhthe"]'); await p.waitForTimeout(120); await p.click('#ptLib .pt-tpl[data-ck="nacl"]'); await p.click('#ptCryN [data-k="3"]');
  if (!(await p.evaluate(() => PHANTU.crystal.state.count))) await p.click('#ptCount');
  await p.evaluate(() => { window.__dl = []; }); await p.click('#ptPng'); await p.click('#ptPngBg'); await p.waitForTimeout(400);
  const png1 = await p.evaluate(() => window.__dl.map((d) => d.name + ':' + d.type + ':' + (d.size > 5000)).join());
  const sf1 = await saveCap(); const sf1o = JSON.parse(sf1.text);
  const nm1 = await nmCap();
  check('NaCl 3×3×3 + Đếm ion: Tải PNG “NaCl-3x3x3.png”; Lưu tệp “NaCl-3x3x3.phantu.json” {v:1, crystal:{nacl, 3, Đếm ion}, không có mol}; Gửi NoteMath: nguồn crystal, chú thích “Tinh thể NaCl · 3×3×3 ô mạng”',
    png1 === 'NaCl-3x3x3.png:image/png:true' && sf1.name === 'NaCl-3x3x3.phantu.json' && sf1o.v === 1 && sf1o.kind === 'phantu' && JSON.stringify(sf1o.crystal) === '{"type":"nacl","n":3,"count":true}' && !sf1o.mol && sf1o.view &&
    nm1 && nm1.u === 'data:image/png;base64,' && nm1.o.source.app === 'phantu' && JSON.stringify(nm1.o.source.crystal) === '{"type":"nacl","n":3,"count":true}' && nm1.o.caption === 'Tinh thể NaCl · 3×3×3 ô mạng', JSON.stringify([png1, sf1.name, sf1o, nm1 && nm1.o]));
  // trở về phân tử, rồi mở tệp tinh thể và Mở lại từ NoteMath
  await p.evaluate(() => { PHANTU.openKey('CH4'); }); await p.waitForTimeout(100);
  await openFile(sf1.text); const of1 = await p.evaluate(() => ({ mode: PHANTU.mode, st: PHANTU.crystal.state, n: PHANTU.view.mol.atoms.length }));
  await p.evaluate(() => { PHANTU.openKey('CH4'); }); const rn1 = await reopenNM(nm1.o.source);
  check('Mở tệp tinh thể khi đang xem CH₄: sang chế độ Tinh thể, NaCl 3×3×3 (343 ion), Đếm ion bật; NoteMath “Mở lại” ra đúng tinh thể đó',
    of1.mode === 'tinhthe' && of1.st.k === 'nacl' && of1.st.n === 3 && of1.st.count && of1.n === 343 && rn1.hash === '#phan-tu' && rn1.mode === 'tinhthe' && rn1.st.k === 'nacl' && rn1.st.n === 3, JSON.stringify([of1, rn1]));
  // phức chất: trans-[PtCl₂(NH₃)₂] có một NH₃ thay bằng H₂O
  await p.evaluate(() => PHANTU.crystal.open('pt')); await p.click('#ptCxFlip'); await p.waitForTimeout(80);
  const ligXY = await p.evaluate(() => { const V = PHANTU.view, mp = PHANTU.crystal.map, cv = document.querySelector('#ptCv'); cv.scrollIntoView({ block: 'center' }); V.draw(); const r = cv.getBoundingClientRect();
    for (let i = 1; i < mp.length; i++) { if (V.mol.atoms[i].el !== 'N') continue; const q = V.proj[i]; if (V.pick(q[0], q[1]).atom === i) return [r.left + q[0], r.top + q[1]]; } return null; });
  await p.mouse.click(ligXY[0], ligXY[1]); await p.click('#ptInfo .pt-lig[data-l="H2O"]'); await p.waitForTimeout(100);
  const cxSt = await p.evaluate(() => PHANTU.crystal.state);
  await p.evaluate(() => { window.__dl = []; }); await p.click('#ptPng'); await p.click('#ptPngNo'); await p.waitForTimeout(300);
  const png2 = await p.evaluate(() => window.__dl.map((d) => d.name).join()); const sf2 = await saveCap(); const sf2o = JSON.parse(sf2.text); const nm2 = await nmCap();
  check('phức [PtCl₂(H₂O)(NH₃)] (trans, đã thay phối tử): PNG, tệp “[PtCl2(H2O)(NH3)].phantu.json” có mol 10 nguyên tử (bản cũ mở thành phân tử) và complex; NoteMath: nguồn complex + tệp phân tử, chú thích là công thức',
    cxSt.formula === '[PtCl₂(H₂O)(NH₃)]' && png2 === '[PtCl2(H2O)(NH3)].png' && sf2.name === '[PtCl2(H2O)(NH3)].phantu.json' && sf2o.mol && sf2o.mol.atoms.length === 10 &&
    sf2o.complex && sf2o.complex.geom === 'square-planar' && sf2o.name === '[PtCl₂(H₂O)(NH₃)]' && nm2.o.source.complex && nm2.o.source.file && nm2.o.source.file.kind === 'phantu' && nm2.o.caption === '[PtCl₂(H₂O)(NH₃)]',
    JSON.stringify([cxSt, png2, sf2.name, nm2 && nm2.o.caption]));
  await p.evaluate(() => PHANTU.crystal.open('zn')); await openFile(sf2.text);
  const of2 = await p.evaluate(() => ({ mode: PHANTU.mode, st: PHANTU.crystal.state, cur: (document.querySelector('#ptLib [aria-current="true"]') || {}).dataset }));
  await p.evaluate(() => { PHANTU.openKey('H2O'); }); const rn2 = await reopenNM(nm2.o.source);
  check('Mở tệp phức (đang xem [Zn(NH₃)₄]²⁺): khôi phục phối tử đã thay, Cl⁻ vẫn trans, lịch sử hoàn tác trống, mẫu gốc Pt được tô; NoteMath “Mở lại” ra đúng phức đó',
    of2.mode === 'tinhthe' && of2.st.formula === '[PtCl₂(H₂O)(NH₃)]' && of2.st.iso === null && of2.st.undo === 0 && of2.cur && of2.cur.ck === 'pt' &&
    rn2.hash === '#phan-tu' && rn2.mode === 'tinhthe' && rn2.st.formula === '[PtCl₂(H₂O)(NH₃)]', JSON.stringify([of2, rn2]));
  await openFile(JSON.stringify({ v: 1, kind: 'phantu', crystal: { type: 'nacl', n: 9 } }));
  const bad = await p.evaluate(() => ({ t: (document.querySelector('#toast') || {}).textContent || '', st: PHANTU.crystal.state }));
  check('tệp tinh thể hỏng (n = 9): báo “Không mở được tệp”, giữ phức đang xem', /Không mở được tệp/.test(bad.t) && bad.st.formula === '[PtCl₂(H₂O)(NH₃)]', JSON.stringify(bad));
  // Việc 27: tinh thể kim loại (mở rộng)
  const mt = [];
  for (const k of ['bcc', 'fcc', 'hcp']) { await p.click('#ptLib .pt-tpl[data-ck="' + k + '"]'); await p.waitForTimeout(80); if (!(await p.evaluate(() => PHANTU.crystal.state.count))) await p.click('#ptCount');
    mt.push(await p.evaluate(() => ({ n: PHANTU.view.mol.atoms.length, ext: (document.querySelector('#ptInfo .pt-ext') || {}).textContent, cryN: !!document.querySelector('#ptCryN'), res: document.querySelector('#ptInfo .pt-cnt .pt-ctres').textContent,
      dim: document.querySelectorAll('#ptMode .pt-mdim').length, cnt: document.querySelector('#ptCount').textContent, edges: PHANTU.view.extras.length }))); }
  const grp = await p.evaluate(() => [...document.querySelectorAll('#ptLib .pt-grp h3')].map((h) => h.textContent).join('|'));
  await p.evaluate(() => { window.__dl = []; }); await p.click('#ptPng'); await p.click('#ptPngBg'); await p.waitForTimeout(300); const png3 = await p.evaluate(() => window.__dl.map((d) => d.name).join());
  check('tinh thể kim loại (mở rộng): nhóm “Tinh thể kim loại – Mở rộng — TT32 không nêu kiểu mạng”; lập phương tâm khối 9 nguyên tử – 2 Fe mỗi ô, tâm diện 14 – 4 Cu, lục phương 17 – 6 Mg (18 cạnh); nhãn Mở rộng, nút Đếm nguyên tử, không có nút số ô; chế độ phân tử mờ; PNG “Mg-hcp.png”',
    /Tinh thể kim loại\s*Mở rộng — TT32 không nêu kiểu mạng/.test(grp) && mt.map((x) => x.n).join() === '9,14,17' && mt.every((x) => x.ext === 'Mở rộng — TT32 không nêu kiểu mạng' && !x.cryN && x.dim === 2 && x.cnt === 'Đếm nguyên tử') &&
    /2 nguyên tử Fe/.test(mt[0].res) && /4 nguyên tử Cu/.test(mt[1].res) && /6 nguyên tử Mg/.test(mt[2].res) && mt[2].edges === 18 && png3 === 'Mg-hcp.png', JSON.stringify([grp, mt, png3]));
  await p.reload(); await p.waitForTimeout(1300); const rlm = await p.evaluate(() => ({ mode: PHANTU.mode, st: PHANTU.crystal.state }));
  check('tải lại trang giữ mẫu kim loại lục phương và Đếm nguyên tử', rlm.mode === 'tinhthe' && rlm.st.k === 'hcp' && rlm.st.count && rlm.st.ions === 17, JSON.stringify(rlm));
  await p.click('#ptLib .pt-tpl[data-ck="nacl"]'); if (await p.evaluate(() => PHANTU.crystal.state.count)) await p.click('#ptCount');
  await p.evaluate(() => PHANTU.openKey('H2O')); await p.click('#ptMode [data-k="xem"]');
  await p.evaluate(() => { const v = JSON.parse(localStorage.getItem('phs.phantu.last')); v.tinhthe = { k: 'nacl', n: 2, count: false }; localStorage.setItem('phs.phantu.last', JSON.stringify(v)); });
  await p.click('#ptMode [data-k="xem"]'); check('về chế độ Xem', await p.evaluate(() => PHANTU.mode === 'xem' && document.querySelector('#v-phan-tu').dataset.mode === 'xem'));
  // 9. tốc độ vẽ: 200 nguyên tử
  const ms = await p.evaluate(() => { const M = PT_MODEL, m = M.make(); for (let i = 0; i < 200; i++) { M.addAtom(m, i % 3 ? 'H' : 'C', [Math.cos(i) * (i % 17) * 0.4, Math.sin(i * 1.3) * (i % 11) * 0.4, (i % 7) * 0.5]); if (i) M.setBond(m, i - 1, i, 1); }
    const V = PHANTU.view; V.setMol(m); V.draw(); const t0 = performance.now(); for (let k = 0; k < 10; k++) { V.rotate(0.05, 0); V.draw(); } return (performance.now() - t0) / 10; });
  check('200 nguyên tử: một khung hình < 16 ms', ms < 16, ms.toFixed(1) + ' ms');
  await p.close();

  // 9a. ≤ 900 px: thư viện, hình, khung thông tin xếp dọc; thanh Dựng không tràn
  p = await open({ width: 880, height: 900 }, { 'phs.phantu.last': JSON.stringify({ k: 'CH4', mode: 'dung', dung: { own: true } }) });
  const st900 = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const L = r('.pt-lib'), C = r('.pt-stagebox'), I = r('#ptInfo'), B = r('#ptBuildBar');
    return { stacked: (L.bottom <= C.top + 1 || (window.GD && GD.on && L.right <= C.left + 1)) && C.bottom <= I.top + 1, bar: B.right <= C.right + 1, sw: document.documentElement.scrollWidth }; });
  check('≤ 900 px: thư viện, hình, khung thông tin xếp dọc; thanh Dựng nằm gọn trong khung; không cuộn ngang', st900.stacked && st900.bar && st900.sw <= 881, JSON.stringify(st900));
  await p.close();

  // 9b. Dựng bằng ngón tay (màn chạm): chạm thêm nguyên tử, vuốt từ nguyên tử nối liên kết, chạm liên kết đổi bậc
  p = await open({ width: 820, height: 1000 }, { 'phs.phantu.last': JSON.stringify({ k: 'CH4', mode: 'dung', dung: { own: true } }) }, '#phan-tu', { hasTouch: true });
  await p.evaluate(() => { const m = PHANTU.mol(); PT_MODEL.removeAtoms(m, m.atoms.map((_, i) => i)); PHANTU.view.redraw(); PHANTU.build.setEl('C'); PHANTU.build.setAutoH(false); });
  await p.$eval('#ptCv', (c) => c.scrollIntoView({ block: 'center' })); await p.waitForTimeout(150);
  const tr = await p.$eval('#ptCv', (c) => { const q = c.getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; }); const tx = tr[0] + tr[2] / 2, ty = tr[1] + tr[3] / 2;
  await p.touchscreen.tap(tx, ty); await p.waitForTimeout(150);
  const cdp = await p.context().newCDPSession(p); const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
  await touch('touchStart', [[tx, ty]]); for (let k = 1; k <= 8; k++) await touch('touchMove', [[tx + 18 * k, ty]]); await touch('touchEnd', []); await p.waitForTimeout(150);
  const tmid = await p.evaluate(() => { PHANTU.view.draw(); const P = PHANTU.view.proj; return [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2]; });
  await p.touchscreen.tap(tr[0] + tmid[0], tr[1] + tmid[1]); await p.waitForTimeout(150);
  const tch = await p.evaluate(() => ({ mode: PHANTU.mode, n: PHANTU.mol().atoms.length, b: PHANTU.mol().bonds.map((x) => x.o).join() }));
  check('màn chạm: chạm thêm C, vuốt từ C ra chỗ trống thêm C nối vào, chạm liên kết thành liên kết đôi', tch.mode === 'dung' && tch.n === 2 && tch.b === '2', JSON.stringify(tch));
  // Checkpoint A (ngón tay, Tự thêm H bật): ethylene rồi acetylene
  await p.evaluate(() => { const m = PHANTU.mol(); PT_MODEL.removeAtoms(m, m.atoms.map((_, i) => i)); PHANTU.view.redraw(); PHANTU.build.setAutoH(true); });
  await p.touchscreen.tap(tx, ty); await p.waitForTimeout(150);
  await touch('touchStart', [[tx, ty]]); for (let k = 1; k <= 8; k++) await touch('touchMove', [[tx + 18 * k, ty + 3 * k]]); await touch('touchEnd', []); await p.waitForTimeout(200);
  const cmid = () => p.evaluate(() => { PHANTU.view.draw(); const m = PHANTU.mol(), P = PHANTU.view.proj, c = m.atoms.map((a, i) => (a.el === 'C' ? i : -1)).filter((i) => i >= 0); return [(P[c[0]][0] + P[c[1]][0]) / 2, (P[c[0]][1] + P[c[1]][1]) / 2]; });
  let tm = await cmid(); await p.touchscreen.tap(tr[0] + tm[0], tr[1] + tm[1]); await p.waitForTimeout(200); const te = await p.evaluate(() => PT_MODEL.formula(PHANTU.mol()).text);
  tm = await cmid(); await p.touchscreen.tap(tr[0] + tm[0], tr[1] + tm[1]); await p.waitForTimeout(200); const ta = await p.evaluate(() => [PT_MODEL.formula(PHANTU.mol()).text, PT_MODEL.check(PHANTU.mol()).ok].join());
  check('Checkpoint A (ngón tay): chạm, vuốt, chạm liên kết → C₂H₄; chạm lần nữa → C₂H₂', te === 'C₂H₄' && ta === 'C₂H₂,true', te + ' ' + ta);
  await p.close();

  // 10. English, tối, 400 px
  p = await open({ width: 400, height: 860 }, { 'phs.lang': '"en"', 'phs.theme': '"dark"' });
  const en = await p.evaluate(() => { const v = document.querySelector('#v-phan-tu'); const txt = [...v.querySelectorAll('.vhead,.pt-bar,.pt-out,#ptInfo .pt-dl dt,.pt-hint')].map((e) => e.textContent).join(' ');
    return { h1: v.querySelector('h1').textContent, viet: (txt.match(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi) || []).join(''), sw: document.documentElement.scrollWidth,
      bg: getComputedStyle(window.GD && GD.on ? v.querySelector('.pt-lib') : document.body).backgroundColor }; });
  check('English: tiêu đề Molecular Structure, không còn chữ tiếng Việt ở thanh công cụ và khung thông tin', en.h1 === 'Molecular Structure' && !en.viet, en.viet);
  check('giao diện tối', /rgb\((\d+)/.test(en.bg) && +en.bg.match(/rgb\((\d+)/)[1] < 60, en.bg);
  check('400 px không cuộn ngang', en.sw <= 401, String(en.sw));
  await p.evaluate(() => PHANTU.setMode('dung')); await p.click('#ptPTBtn'); await p.waitForTimeout(150);
  const pt400 = await p.evaluate(() => { const d = document.querySelector('#v-phan-tu .pt-ptdlg').getBoundingClientRect(); const h = document.querySelector('#v-phan-tu .pt-pc[data-el="H"]').getBoundingClientRect(), hint = document.querySelector('#v-phan-tu .pt-pthint');
    return { sw: document.documentElement.scrollWidth, l: d.left, r: d.right, t: document.querySelector('#v-phan-tu .pt-ptdlg h3').textContent, sl: document.querySelector('#v-phan-tu .pt-ptscroll').scrollLeft,
      hIn: h.left >= d.left && h.right <= d.right, hint: getComputedStyle(hint).display !== 'none' && hint.textContent }; });
  await p.keyboard.press('Escape');
  check('400 px, English: hộp Periodic table nằm trong màn hình, mở ở cột 1 (thấy H), có dòng gợi ý vuốt ngang, trang không cuộn ngang; thanh Dựng không còn chữ tiếng Việt', pt400.sw <= 401 && pt400.l >= 0 && pt400.r <= 400 && pt400.t === 'Periodic table of the elements' && pt400.sl === 0 && pt400.hIn && pt400.hint === 'Swipe sideways to see the whole table.' &&
    !(await p.evaluate(() => (document.querySelector('#ptBuildBar').textContent.match(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi) || []).join(''))), JSON.stringify(pt400));
  // Việc 19: Xem, nút Hình học ở 400 px, English, tối – chú giải σ / π, khung liên kết đôi, không cuộn ngang
  await p.evaluate(() => { PHANTU.setMode('vsepr'); PHANTU.openKey('but2en_cis'); }); await p.waitForTimeout(150); await p.click('#ptSP');
  const bm = await p.evaluate(() => { const c = document.querySelector('#ptCv'); c.scrollIntoView({ block: 'center' }); PHANTU.view.draw(); const r = c.getBoundingClientRect(), b = PHANTU.mol().bonds[1], P = PHANTU.view.proj; return [r.left + (P[b.a][0] + P[b.b][0]) / 2, r.top + (P[b.a][1] + P[b.b][1]) / 2]; });
  await p.mouse.click(bm[0], bm[1]); await p.waitForTimeout(150);
  const vs400 = await p.evaluate(() => { const t = document.querySelector('.pt-bar').textContent + ' ' + document.querySelector('#ptSPLeg').textContent + document.querySelector('#ptSP').textContent + document.querySelector('#ptTool').textContent + ' ' + document.querySelector('#ptInfo .pt-ct').textContent + ' ' + document.querySelector('#ptCT').textContent;
    return { sw: document.documentElement.scrollWidth, viet: (t.match(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi) || []).join(''), cis: /cis isomer/.test(t), flip: document.querySelector('#ptFlip').textContent,
      bar: document.querySelector('#ptTool').getBoundingClientRect().right <= 400 }; });
  check('400 px, English, tối: Xem, nút Hình học – chú giải σ / π và khung liên kết đôi bằng tiếng Anh (cis isomer, Switch cis ↔ trans), không cuộn ngang', vs400.sw <= 401 && !vs400.viet && vs400.cis && vs400.flip === 'Switch cis ↔ trans' && vs400.bar, JSON.stringify(vs400));
  await p.close();
  p = await open({ width: 400, height: 860 }, { 'phs.lang': '"en"', 'phs.theme': '"dark"', 'phs.phantu.last': JSON.stringify({ k: 'CH4', mode: 'tinhthe', tinhthe: { k: 'nacl', n: 2, count: true } }) });
  const cr400 = await p.evaluate(() => { const t = document.querySelector('#ptCryBar').textContent + ' ' + document.querySelector('#ptInfo').textContent + ' ' + document.querySelector('#ptLib').textContent + ' ' + document.querySelector('#ptMode').textContent;
    return { sw: document.documentElement.scrollWidth, viet: (t.match(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi) || []).join(''), res: (document.querySelector('#ptInfo .pt-ctres') || {}).textContent, n: PHANTU.view.mol.atoms.length }; });
  await p.evaluate(() => PHANTU.crystal.open('pt')); await p.waitForTimeout(150);
  const cx400 = await p.evaluate(() => { const t = document.querySelector('#ptCryBar').textContent + ' ' + document.querySelector('#ptInfo').textContent;
    return { sw: document.documentElement.scrollWidth, viet: (t.match(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi) || []).join(''), iso: document.querySelector('#ptInfo .pt-cxiso .pt-ctres').textContent }; });
  check('400 px, English, tối: phức [PtCl₂(NH₃)₂] (khung thông tin, cis isomer, nút thay phối tử) không còn chữ tiếng Việt, không cuộn ngang', cx400.sw <= 401 && !cx400.viet && /^cis isomer/.test(cx400.iso), JSON.stringify(cx400));
  await p.evaluate(() => PHANTU.crystal.open('hcp')); await p.waitForTimeout(150);
  const kl400 = await p.evaluate(() => { const t = document.querySelector('#ptCryBar').textContent + ' ' + document.querySelector('#ptInfo').textContent + ' ' + document.querySelector('#ptLib').textContent;
    return { sw: document.documentElement.scrollWidth, viet: (t.match(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi) || []).join(''), ext: (document.querySelector('#ptInfo .pt-ext') || {}).textContent }; });
  check('400 px, English, tối: mẫu kim loại lục phương (nhãn Extension, bảng đếm, danh sách mẫu) không còn chữ tiếng Việt, không cuộn ngang', kl400.sw <= 401 && !kl400.viet && /^Extension/.test(kl400.ext || ''), JSON.stringify(kl400));
  await p.evaluate(() => PHANTU.crystal.open('nacl')); await p.waitForTimeout(100);
  check('400 px, English, tối: chế độ Tinh thể (thanh, danh sách mẫu, bảng đếm “Each unit cell holds 4 Na⁺ and 4 Cl⁻”) không còn chữ tiếng Việt, không cuộn ngang', cr400.sw <= 401 && !cr400.viet && /Each unit cell holds 4 Na⁺ and 4 Cl⁻/.test(cr400.res) && cr400.n === 125, JSON.stringify(cr400));
  await p.close();
  // 10b. Đợt 3 – Việc 18: từ Mô phỏng (mục VSEPR, English) mở sang Cấu trúc phân tử ở chế độ VSEPR
  p = await open({ width: 1440, height: 900 }, { 'phs.lang': '"en"' }, '#mo-phong');
  await p.evaluate(() => MOPHONG.open('hoa.nt.vsepr')); await p.waitForTimeout(800);
  const lk = await p.evaluate(() => document.querySelector('#mp2Link')?.textContent);
  await p.click('#mp2Link'); await p.waitForTimeout(800);
  const lk2 = await p.evaluate(() => ({ v: location.hash, k: PHANTU.state.k, mode: PHANTU.state.mode, seg: document.querySelector('#ptMode [aria-selected="true"]')?.dataset.k, t: document.querySelector('#ptInfo .pt-vs')?.textContent || '' }));
  check('Mô phỏng (English): nút “Open in Molecular Structure”; bấm thì sang #phan-tu, H₂O, Xem với nút Hình học, bảng AX₂E₂ – Bent', lk === 'Open in Molecular Structure' && lk2.v === '#phan-tu' && lk2.k === 'H2O' && lk2.mode === 'xem' && lk2.seg === 'xem' && /AX₂E₂/.test(lk2.t), JSON.stringify([lk, lk2]));
  await p.close();
  check('Không có lỗi JavaScript', errs.length === 0, errs.join(' | '));
  await b.close(); srv.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} mục đạt`); process.exit(ok === results.length ? 0 : 1);
})();
