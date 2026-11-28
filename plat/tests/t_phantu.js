// Cấu trúc phân tử (đợt 1, phiên bản 102): thư viện mở được mọi mục, xoay, phóng to, kiểu que – bi / đặc / que, nhãn, cặp electron không liên kết,
// chọn nguyên tử – kiểu VSEPR, đo độ dài / góc / góc nhị diện, Tải PNG (có nền / không nền), Lưu – Mở tệp, Gửi sang NoteMath rồi Mở lại đúng phân tử,
// tải lại trang giữ phân tử, thanh chế độ Xem · Dựng (đợt 2), English, tối, 400 px, tốc độ vẽ, không lỗi JS. Chạy trong plat: node tests/t_phantu.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
// chạy qua máy chủ http cục bộ: Chrome đôi khi làm mất sessionStorage / localStorage khi tải lại trang file://
const D = path.resolve('dist'); let URL = '';
const near = (a, b, t) => a != null && Math.abs(a - b) <= t;
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(D) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((o) => srv.listen(0, '127.0.0.1', o)); URL = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await chromium.launch(); const errs = [];
  const open = async (vp, init, hash) => { const ctx = await b.newContext({ viewport: vp, acceptDownloads: true }); const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(file|data|blob):|^http:\/\/127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.addInitScript((i) => { if (!sessionStorage.getItem('pt.init')) { localStorage.clear(); Object.entries(i || {}).forEach(([k, v]) => localStorage.setItem(k, v)); sessionStorage.setItem('pt.init', '1'); }
      localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1, notemath: true, 'phan-tu': true }));
      window.__dl = []; window.claude = { use: (k) => Promise.resolve(k === 'downloads' ? { save: (o) => { window.__dl.push({ name: o.filename, size: o.data.size, type: o.data.type }); return Promise.resolve(); } } : null) }; }, init || {});
    await p.goto(URL + (hash || '#phan-tu')); await p.waitForTimeout(1200); return p; };
  let p = await open({ width: 1440, height: 950 });
  // bấm phân tử như người dùng: chọn chủ đề của nó trên thanh chủ đề rồi bấm trong thư viện
  const pick = async (k) => { const g = await p.evaluate((x) => PT_LIB.byKey[x].g, k); await p.click('#ptTopics [data-k="' + g + '"]'); await p.click('.pt-item[data-k="' + k + '"]'); };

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
      mod: getComputedStyle(v).getPropertyValue('--mod').trim(), modP: getComputedStyle(document.querySelector('#v-phieu')).getPropertyValue('--mod').trim(), mc: document.querySelector('#side a[data-v="phan-tu"]').style.getPropertyValue('--mc'),
      h1: v.querySelector('h1').textContent, hsx: document.querySelector('#ptTopics').classList.contains('hsx') }; });
  check('thanh chủ đề: 6 chủ đề, đang chọn chủ đề của phân tử đang mở (glycine → Ester, carbohydrate…)', tp.n === 6 && tp.cur === 'n12' && tp.nItems === 8, JSON.stringify(tp));
  check('tên “Cấu trúc phân tử”, màu như Phiếu học tập (#E64980), thanh chủ đề cuộn ngang', tp.h1 === 'Cấu trúc phân tử' && /E64980/i.test(tp.mod) && tp.mod.toUpperCase() === tp.modP.toUpperCase() && /E64980/i.test(tp.mc) && tp.hsx, JSON.stringify(tp));
  await p.click('#ptTopics [data-k="hc"]');
  check('bấm chủ đề Hydrocarbon: thư viện chỉ còn 14 phân tử của chủ đề', await p.evaluate(() => { const it = [...document.querySelectorAll('#ptLib .pt-item')]; return it.length === 14 && it.every((x) => PT_LIB.byKey[x.dataset.k].g === 'hc') && document.querySelectorAll('#ptLib .pt-grp').length === 1; }));
  // 3. tìm kiếm (tìm trong mọi chủ đề)
  await p.fill('#ptSearch', 'glucose'); const nG = await p.$$eval('#ptLib .pt-item', (x) => x.length); await p.fill('#ptSearch', ''); check('ô tìm tìm trong mọi chủ đề (glucose: 3 mục, dù đang ở chủ đề Hydrocarbon)', nG === 3, String(nG));
  // 4. xoay, phóng to, kiểu, nhãn
  await p.click('#ptTopics [data-k="vsepr"]'); await p.click('.pt-item[data-k="H2O"]');
  const box = await p.$eval('#ptCv', (c) => { const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  const R0 = await p.evaluate(() => JSON.stringify(PHANTU.view.R));
  await p.mouse.move(box[0] + 40, box[1] + 40); await p.mouse.down(); await p.mouse.move(box[0] + 160, box[1] + 90, { steps: 6 }); await p.mouse.up();
  check('kéo chuột xoay mô hình', await p.evaluate((r) => JSON.stringify(PHANTU.view.R) !== r, R0));
  await p.mouse.move(box[0] + box[2] / 2, box[1] + box[3] / 2); await p.mouse.wheel(0, -400); await p.waitForTimeout(100);
  check('lăn chuột phóng to', await p.evaluate(() => PHANTU.view.zoom > 1.3));
  await p.click('#ptReset'); check('Đặt lại góc nhìn', await p.evaluate(() => PHANTU.view.zoom === 1));
  const px = async () => p.evaluate(() => { PHANTU.view.draw(); const c = document.querySelector('#ptCv'), x = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, bg = [x[0], x[1], x[2]]; let n = 0;
    for (let i = 0; i < x.length; i += 16) if (Math.abs(x[i] - bg[0]) + Math.abs(x[i + 1] - bg[1]) + Math.abs(x[i + 2] - bg[2]) > 40) n++; return n; });
  const nBS = await px(); await p.click('#ptStyle [data-k="sf"]'); const nSF = await px(); await p.click('#ptStyle [data-k="stick"]'); const nST = await px(); await p.click('#ptStyle [data-k="bs"]');
  check('mô hình đặc chiếm nhiều điểm ảnh hơn que – bi, que ít nhất', nSF > nBS * 1.3 && nST < nBS, nBS + ' / ' + nSF + ' / ' + nST);
  const nNoLP = await px(); await p.click('#ptLP'); const nLP = await px();
  check('bật cặp electron không liên kết: H₂O vẽ thêm 2 thùy', nLP > nNoLP && await p.evaluate(() => PHANTU.state.lp), nNoLP + ' → ' + nLP);
  await p.click('#ptLabels [data-k="el"]'); check('nhãn nguyên tố', await p.evaluate(() => PHANTU.state.labels === 'el'));
  // 5. chọn nguyên tử, VSEPR, đo
  const clickAtom = async (i) => { const q = await p.evaluate((j) => PHANTU.view.proj[j], i); await p.mouse.click(box[0] + q[0], box[1] + q[1]); await p.waitForTimeout(60); };
  await clickAtom(0);
  const t1 = await p.$eval('#ptInfo', (e) => e.textContent);
  check('bấm O của H₂O: AX₂E₂, gấp khúc, sp³, 104,5°', /AX₂E₂/.test(t1) && /Gấp khúc/.test(t1) && /sp³/.test(t1) && /104,5°/.test(t1), t1.slice(0, 300));
  check('khung yêu cầu cần đạt không có dòng trích dẫn chương trình', /Yêu cầu cần đạt/.test(t1) && !/TT32|Chương trình môn Hóa học|dòng \d/.test(t1), t1.slice(-200));
  await clickAtom(1); const d = await p.evaluate(() => PHANTU.measure()); check('chọn 2 nguyên tử: độ dài O–H = 0,960 Å', d && d.k === 'd' && near(d.v, 0.96, 0.002));
  await p.keyboard.press('Escape'); await clickAtom(1); await clickAtom(0); await clickAtom(2);
  const a = await p.evaluate(() => PHANTU.measure()); check('chọn 3 nguyên tử: góc H–O–H = 104,5°', a && a.k === 'a' && near(a.v, 104.5, 0.05) && /104,5°/.test(await p.$eval('#ptInfo', (e) => e.textContent)));
  await pick('C2H6'); await p.waitForTimeout(50);
  const dh = await p.evaluate(() => { const m = PHANTU.mol(); const c = [0, 1]; const h0 = m.bonds.find((b) => (b.a === 0 && m.atoms[b.b].el === 'H')).b, h1 = m.bonds.find((b) => (b.a === 1 && m.atoms[b.b].el === 'H')).b; return [h0, 0, 1, h1]; });
  await p.evaluate((ids) => { PHANTU.view.sel = ids; }, dh);
  const t = await p.evaluate(() => PHANTU.measure()); check('chọn 4 nguyên tử: góc nhị diện H–C–C–H của ethane (so le: ±60° hoặc 180°)', t && t.k === 't' && [60, 180].some((v) => near(Math.abs(t.v), v, 3)), t && t.v);
  check('đổi phân tử thì bỏ chọn cũ', await p.evaluate(() => { PHANTU.openKey('NH3'); return PHANTU.state.sel.length === 0; }));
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
  check('Gửi sang NoteMath: ảnh PNG kèm nguồn {app:phantu, k:SO2, kiểu đặc}', sent && sent.u === 'data:image/png;base64,' && sent.o.source.app === 'phantu' && sent.o.source.k === 'SO2' && sent.o.source.style === 'sf' && /SO₂/.test(sent.o.caption));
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
  check('thanh chế độ ở đầu phân hệ: Xem (đang chọn) · Dựng', md0.vis && md0.seg === 'xem:true,dung:false' && md0.mode === 'xem', JSON.stringify(md0));
  await p.mouse.move(700, 450); await p.evaluate(() => PHANTU.view.rotate(0.4, 0.2)); const R1 = await p.evaluate(() => JSON.stringify(PHANTU.view.view()));
  await p.click('#ptMode [data-k="dung"]'); await p.waitForTimeout(150);
  const md1 = await p.evaluate(() => ({ mode: PHANTU.mode, k: PHANTU.state.k, n: PHANTU.state.n, R: JSON.stringify(PHANTU.view.view()), dm: document.querySelector('#v-phan-tu').dataset.mode,
    sel: document.querySelector('#ptMode [data-k="dung"]').getAttribute('aria-selected') }));
  check('bấm Dựng: chế độ dung, vẫn benzene, góc nhìn không đổi', md1.mode === 'dung' && md1.dm === 'dung' && md1.sel === 'true' && md1.k === 'benzene' && md1.n === 12 && md1.R === R1, JSON.stringify(md1));
  const oc = await p.evaluate(() => { const got = []; const off = PHANTU.onChange((e) => got.push(e.reason + ':' + (e.mol && e.mol.atoms.length))); PHANTU.openKey('H2O'); off(); PHANTU.openKey('NH3');
    return { got: got.join(','), bad: PHANTU.setMode('khong-co'), mode: PHANTU.mode }; });
  check('PHANTU.onChange báo khi đổi phân tử, hủy đăng kí được; chế độ không có thì không đổi', oc.got === 'open:3' && oc.bad === false && oc.mode === 'dung', JSON.stringify(oc));
  await p.reload(); await p.waitForTimeout(1200);
  const md2 = await p.evaluate(() => ({ mode: PHANTU.mode, k: PHANTU.state.k, sel: document.querySelector('#ptMode [data-k="dung"]').getAttribute('aria-selected') }));
  check('tải lại trang giữ chế độ Dựng và phân tử', md2.mode === 'dung' && md2.sel === 'true' && md2.k === 'NH3', JSON.stringify(md2));
  await p.click('#ptMode [data-k="xem"]'); check('về chế độ Xem', await p.evaluate(() => PHANTU.mode === 'xem' && document.querySelector('#v-phan-tu').dataset.mode === 'xem'));
  // 9. tốc độ vẽ: 200 nguyên tử
  const ms = await p.evaluate(() => { const M = PT_MODEL, m = M.make(); for (let i = 0; i < 200; i++) { M.addAtom(m, i % 3 ? 'H' : 'C', [Math.cos(i) * (i % 17) * 0.4, Math.sin(i * 1.3) * (i % 11) * 0.4, (i % 7) * 0.5]); if (i) M.setBond(m, i - 1, i, 1); }
    const V = PHANTU.view; V.setMol(m); V.draw(); const t0 = performance.now(); for (let k = 0; k < 10; k++) { V.rotate(0.05, 0); V.draw(); } return (performance.now() - t0) / 10; });
  check('200 nguyên tử: một khung hình < 16 ms', ms < 16, ms.toFixed(1) + ' ms');
  await p.close();

  // 10. English, tối, 400 px
  p = await open({ width: 400, height: 860 }, { 'phs.lang': '"en"', 'phs.theme': '"dark"' });
  const en = await p.evaluate(() => { const v = document.querySelector('#v-phan-tu'); const txt = [...v.querySelectorAll('.vhead,.pt-bar,.pt-out,#ptInfo .pt-dl dt,.pt-hint')].map((e) => e.textContent).join(' ');
    return { h1: v.querySelector('h1').textContent, viet: (txt.match(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi) || []).join(''), sw: document.documentElement.scrollWidth,
      bg: getComputedStyle(document.body).backgroundColor }; });
  check('English: tiêu đề Molecular Structure, không còn chữ tiếng Việt ở thanh công cụ và khung thông tin', en.h1 === 'Molecular Structure' && !en.viet, en.viet);
  check('giao diện tối', /rgb\((\d+)/.test(en.bg) && +en.bg.match(/rgb\((\d+)/)[1] < 60, en.bg);
  check('400 px không cuộn ngang', en.sw <= 401, String(en.sw));
  await p.close();
  check('Không có lỗi JavaScript', errs.length === 0, errs.join(' | '));
  await b.close(); srv.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} mục đạt`); process.exit(ok === results.length ? 0 : 1);
})();
