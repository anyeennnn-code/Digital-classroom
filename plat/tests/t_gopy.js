// Góp ý (module gopy, docs/gop-y/SPEC-GOP-Y.md mục 10): nút ở chân thanh phân hệ, hộp một phiếu nhiều phân hệ, kiểm tra trước khi gửi,
// gửi tới máy chủ giả (201 / 400 / 429 / mất mạng), hàng đợi gửi bù cùng mã, Góp ý của tôi, chưa cấu hình, chặn localStorage, English, tối, 360 px,
// lời mời góp ý chủ động sau 3 lần mở trang. Chạy trong plat (sau python3 build.py): node tests/t_gopy.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const D = path.resolve('dist'); let BASE = '';
const VIEWS = ['notemath', 'soan-de', 'mo-phong', 'phan-tu', 'thi-nghiem', 'stem', 'toan', 'video', 'may-tinh'];
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(D) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((o) => srv.listen(0, '127.0.0.1', o)); BASE = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch(); const errs = [];
  /* máy chủ giả: mode = 201 | 400 | 429 | 500; ghi lại mọi yêu cầu */
  const api = { mode: 201, reqs: [], fields: [], retry: 25, scope: 'device' };
  const open = async (o = {}) => {
    const ctx = o.ctx || await b.newContext({ viewport: o.vp || { width: 1440, height: 900 } }); const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => (/^(data|blob|file):|^http:\/\/127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.route('**/api/feedback', (r) => { let j = null; try { j = JSON.parse(r.request().postData()); } catch (e) {} api.reqs.push(j);
      const m = api.mode; if (m === 201) return r.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, batch_id: j && j.batch_id, count: j && j.items.length }) });
      if (m === 400) return r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'invalid', fields: api.fields }) });
      if (m === 429) return r.fulfill({ status: 429, contentType: 'application/json', headers: { 'Retry-After': String(api.retry) }, body: JSON.stringify({ error: 'rate_limited', scope: api.scope, retry_after: api.retry }) });
      if (m === 'net') return r.abort('internetdisconnected'); // mất mạng (setOffline không áp cho yêu cầu đã chặn bằng route)
      return r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"server"}' }); });
    await p.addInitScript((i) => { if (!sessionStorage.getItem('fbt.init')) { localStorage.clear(); Object.entries(i.ls || {}).forEach(([k, v]) => localStorage.setItem(k, v)); sessionStorage.setItem('fbt.init', '1'); }
      const seen = {}; i.views.forEach((v) => { seen[v] = true; }); localStorage.setItem('phs.tour.seen', JSON.stringify(seen));
      if (i.cfg !== undefined) window.PHS_CONFIG = i.cfg;
      if (i.noLS) { const no = () => { throw new Error('blocked'); }; Storage.prototype.setItem = no; Storage.prototype.getItem = no; Storage.prototype.removeItem = no; } },
    { ls: o.ls, views: VIEWS, cfg: o.cfg === undefined ? { feedback: { endpoint: '/api/feedback', privacyUrl: '/chinh-sach.html', inviteDelayMs: 300 } } : o.cfg, noLS: !!o.noLS });
    await p.goto((o.url || BASE + 'index.html') + '#' + (o.hash || 'thi-nghiem')); await p.waitForTimeout(o.wait || 900); return p; };
  const st = (p) => p.evaluate(() => { const d = document.getElementById('fbDlg'), q = (s) => d.querySelector(s), A = document.activeElement;
    return { open: d.open, view: q('.fb-item.open .fb-view') && q('.fb-item.open .fb-view').value, opts: q('.fb-item.open .fb-view') ? Array.from(q('.fb-item.open .fb-view').options).map((x) => x.value) : [],
      items: d.querySelectorAll('.fb-item').length, openI: q('.fb-item.open') ? +q('.fb-item.open').dataset.i : -1, cols: d.querySelectorAll('.fb-item.col').length,
      errs: Array.from(d.querySelectorAll('.fb-err')).map((e) => e.textContent), status: q('#fbStatus').textContent, send: q('#fbSend').textContent, sendDis: q('#fbSend').disabled,
      add: !!q('.fb-add'), note: q('.fb-note') ? q('.fb-note').textContent : '', dels: d.querySelectorAll('[data-del]').length,
      focus: A ? (A.getAttribute('data-fk') || A.id || A.tagName) : '', title: q('#fbTitle').textContent, tabs: d.querySelectorAll('[role="tab"],#fbTabs,#fbTabMine').length, queue: q('.fb-queue') ? q('.fb-queue span').textContent : '',
      gradeL: q('label[for="fbGrade"]').textContent.replace('*', '').trim(), grades: Array.from(q('#fbGrade').options).map((o) => o.value + '=' + o.textContent), grade: q('#fbGrade').value,
      ls: (() => { try { return { draft: JSON.parse(localStorage.getItem('phs.fb.draft')), batches: JSON.parse(localStorage.getItem('phs.fb.batches') || '[]'), ask: JSON.parse(localStorage.getItem('phs.fb.ask')) }; } catch (e) { return null; } })() }; });
  const fillItem = async (p, o) => { if (o.view) await p.selectOption('.fb-item.open .fb-view', o.view); if (o.stars) await p.click('.fb-item.open [data-star="' + o.stars + '"]');
    if (o.type) await p.click('.fb-item.open [data-type="' + o.type + '"]'); if (o.text != null) await p.fill('.fb-item.open .fb-text', o.text); };
  const common = async (p, role, grade) => { await p.click('[data-role="' + role + '"]'); await p.selectOption('#fbGrade', grade); };

  // TC-U1: nút, mở hộp ở Thí nghiệm ảo
  let p = await open();
  const btn = await p.evaluate(() => { const b = document.getElementById('fbBtn'), s = document.getElementById('setBtn'), r = b.getBoundingClientRect();
    return { next: b.nextElementSibling === s, inFoot: !!b.closest('.rfoot'), vis: r.width > 0 && r.bottom <= innerHeight, txt: b.querySelector('.fb-bt').textContent.trim(), nw: !b.querySelector('.fb-new').hidden && b.classList.contains('is-new') && b.querySelector('.fb-new').textContent === 'Mới', name: b.querySelector('.fb-new').getAttribute('aria-hidden'), col: getComputedStyle(b).fontWeight, aria: b.getAttribute('aria-haspopup') + '|' + b.getAttribute('aria-controls') }; });
  check('Nút Góp ý ở chân thanh phân hệ, đứng ngay trước Cài đặt, nhìn thấy được', btn.next && btn.inFoot && btn.vis && btn.txt === 'Góp ý' && btn.aria === 'dialog|fbDlg', JSON.stringify(btn));
  check('Phương án 4: Góp ý chữ đậm, có nhãn “Mới” (aria-hidden) khi chưa mở lần nào', btn.nw && btn.name === 'true' && +btn.col >= 700, JSON.stringify(btn));
  await p.click('#fbBtn'); await p.waitForTimeout(200); let s = await st(p);
  check('TC-U1: mở hộp ở Thí nghiệm ảo → mục 1 là Thí nghiệm ảo, tiêu điểm ở Bạn là', s.open && s.view === 'thi-nghiem' && s.items === 1 && /^role-/.test(s.focus) && s.title === 'Góp ý cho BITEX EduHub', JSON.stringify(s));
  check('Danh sách phân hệ: 10 mục, không có Phiếu học tập', s.opts.length === 10 && !s.opts.includes('phieu') && s.opts.includes('khac'), s.opts.join(','));
  // làm nổi bật hộp (phương án A + C): đầu hộp nền xanh chữ trắng, sao trên nền vàng, chấm màu theo loại; tương phản đủ
  const hl = (p) => p.evaluate(() => { const rgb = (x) => { const n = x.match(/[\d.]+/g).slice(0, 3).map(Number); return /^color\(srgb/.test(x) ? n.map((v) => v * 255) : n; }, L = (a) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(a[0]) + 0.7152 * f(a[1]) + 0.0722 * f(a[2]); };
    const cr = (a, b) => { const x = L(rgb(a)), y = L(rgb(b)); return +((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(2); };
    const h = document.querySelector('.fb-head'), hs = getComputedStyle(h), g = hs.backgroundImage.match(/rgb\([^)]*\)/g) || [], t = getComputedStyle(document.getElementById('fbTitle')).color;
    const st = document.querySelector('.fb-item.open .fb-stars'), cap = document.querySelector('.fb-item.open .fb-cap'), sb = getComputedStyle(st).backgroundColor;
    const ch = Array.from(document.querySelectorAll('.fb-item.open .fb-chip[data-type]')), dots = ch.map((c) => getComputedStyle(c, '::before').backgroundColor);
    return { icon: !!h.querySelector('.fb-hic svg'), grad: g.length >= 2, title: Math.min(...g.map((c) => cr(t, c))), capC: cap.textContent ? cr(getComputedStyle(cap).color, sb) : 99, starBg: sb !== 'rgba(0, 0, 0, 0)',
      starW: Math.round(document.querySelector('.fb-item.open .fb-star svg').getBoundingClientRect().width), dots: new Set(dots).size, rows: new Set(ch.map((c) => Math.round(c.getBoundingClientRect().top))).size }; });
  // TC-U3: thiếu trường
  api.reqs = []; await p.click('#fbSend'); await p.waitForTimeout(200); s = await st(p);
  check('TC-U3: bấm Gửi khi thiếu → không gọi mạng; báo thiếu đối tượng, khối, sao, loại; tiêu điểm vào trường thiếu đầu tiên', api.reqs.length === 0 && s.errs.length === 4 && /đối tượng/.test(s.errs[0]) && /^role-/.test(s.focus), JSON.stringify(s));
  // TC-U13, U14, U15: nhiều mục
  await common(p, 'hs', '8'); await fillItem(p, { stars: 4, type: 'loi', text: 'Kéo dây vào ampe kế bị lệch' });
  let H = await hl(p);
  check('Phương án A + C (sáng): đầu hộp dải xanh có biểu tượng, tiêu đề trắng tương phản ≥ 4,5; sao 36 px trên nền vàng, chữ mức ≥ 4,5; 4 loại 4 màu chấm, một hàng ở 1440 px', H.icon && H.grad && H.title >= 4.5 && H.starBg && H.starW === 36 && H.capC >= 4.5 && H.dots === 4 && H.rows === 1, JSON.stringify(H));
  await p.click('.fb-add'); s = await st(p);
  check('TC-U13: + Thêm phân hệ → mục 1 thu gọn, mục 2 mở, ô Phân hệ không có phân hệ của mục 1', s.items === 2 && s.cols === 1 && s.openI === 1 && !s.opts.includes('thi-nghiem') && s.focus === 'view-1', JSON.stringify(s));
  await fillItem(p, { view: 'toan', type: 'khen' }); await p.click('.fb-add'); await fillItem(p, { view: 'stem', stars: 3, type: 'de-xuat' });
  await p.click('#fbSend'); await p.waitForTimeout(200); s = await st(p);
  check('TC-U14: phiếu 3 mục, mục 2 thiếu sao → không gửi, mục 2 mở ra, báo thiếu mức hài lòng', api.reqs.length === 0 && s.openI === 1 && s.errs.length === 1 && /mức hài lòng/.test(s.errs[0]), JSON.stringify(s));
  const badge = await p.$$eval('.fb-item.col .fb-bad', (x) => x.length);
  await p.click('.fb-item.open [data-star="5"]'); await p.click('.fb-add'); s = await st(p);
  check('TC-U15: thêm mục 4 để trống → nút ghi “Gửi 3 góp ý” (mục cuối trống không tính)', s.items === 4 && s.send === 'Gửi 3 góp ý', s.send);
  // TC-U16: xóa mục giữa
  await p.click('.fb-item[data-i="1"] [data-del]'); s = await st(p);
  check('TC-U16: xóa mục giữa → còn 3 mục, đúng các mục khác', s.items === 3 && (await p.$$eval('.fb-item', (L) => L.map((x) => x.querySelector('.fb-view') ? x.querySelector('.fb-view').value : x.querySelector('.fb-sum b').textContent).join('|'))) === 'Thí nghiệm ảo|Thí nghiệm STEM|', JSON.stringify(s));
  // TC-U18: đóng, tải lại, mở lại
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); const closed = !(await st(p)).open;
  await p.reload(); await p.waitForTimeout(900); await p.click('#fbBtn'); await p.waitForTimeout(150); s = await st(p);
  check('TC-U18: đóng bằng Esc, tải lại trang, mở lại → còn nguyên 3 mục; TC-U8: Bạn là / Khối lớp điền sẵn', closed && s.items === 3 && (await p.$eval('[data-role="hs"]', (x) => x.getAttribute('aria-checked'))) === 'true' && (await p.$eval('#fbGrade', (x) => x.value)) === '8', JSON.stringify(s));
  check('Mở lại khi đã điền đối tượng, khối → tiêu điểm vào ô sao của mục đang mở', /^star-/.test(s.focus), s.focus);
  // TC-U4: gửi 201
  api.mode = 201; api.reqs = []; await p.click('#fbSend'); await p.waitForTimeout(400); s = await st(p); const rq = api.reqs[0] || {};
  check('TC-U4: gửi phiếu 2 mục, máy chủ 201 → một yêu cầu đúng hợp đồng, báo “Đã gửi 2 góp ý. Cảm ơn bạn!”',
    api.reqs.length === 1 && rq.role === 'hs' && rq.grade === '8' && rq.lang === 'vi' && rq.website === '' && /^[0-9a-f-]{36}$/.test(rq.device) && rq.items.length === 2 && rq.items[0].view === 'thi-nghiem' && rq.items[0].stars === 4 && rq.items[0].type === 'loi' && rq.items[0].body === 'Kéo dây vào ampe kế bị lệch' && rq.items[1].view === 'stem' && s.status === 'Đã gửi 2 góp ý. Cảm ơn bạn!',
    JSON.stringify({ rq, s: s.status }));
  check('Sau khi gửi: nháp bị xóa, máy không lưu phiếu đã gửi (fb.batches trống), lời mời thôi (fb.ask = done), nút Gửi khóa có đếm ngược', s.ls.draft === null && s.ls.batches.length === 0 && s.ls.ask === 'done' && s.sendDis && /^Chờ \d+ giây$/.test(s.send), JSON.stringify(s));
  await p.waitForTimeout(1400); check('Hộp tự đóng sau 1,5 giây', !(await st(p)).open);
  // Không còn thẻ Góp ý của tôi; dữ liệu cũ (phiếu đã gửi / không hợp lệ) được dọn, chỉ giữ phiếu đang chờ
  await p.evaluate(() => localStorage.setItem('phs.fb.batches', JSON.stringify([
    { batch_id: 'b-sent', state: 'sent', at: 1, items: [{ id: 'i1', view: 'toan', stars: 4, type: 'loi', body: '<img src=x onerror="window.__xss=1">' }] },
    { batch_id: 'b-rej', state: 'rejected', at: 2, items: [{ id: 'i2', view: 'toan', stars: 4, type: 'loi', body: '' }] },
    { batch_id: 'b-q', state: 'queued', at: 3, tries: 0, lastTry: 0, until: 0, role: 'hs', grade: '8', lang: 'vi', app_version: '', items: [{ id: 'i3', view: 'stem', stars: 3, type: 'khen', body: '' }] }])));
  api.mode = 'net'; await p.reload(); await p.waitForTimeout(900); await p.click('#fbBtn'); await p.waitForTimeout(200); s = await st(p);
  check('Bỏ thẻ “Góp ý của tôi”: hộp chỉ có phần gửi góp ý, không có thẻ chuyển', s.tabs === 0 && !(await p.$('.fb-mine')) && !/Góp ý của tôi/.test(await p.$eval('#fbDlg', (d) => d.textContent)), JSON.stringify({ tabs: s.tabs }));
  check('Dữ liệu bản trước: phiếu đã gửi, không hợp lệ bị xóa khỏi máy; phiếu đang chờ giữ lại, hộp báo “Còn 1 góp ý chưa gửi được…”', s.ls.batches.length === 1 && s.ls.batches[0].batch_id === 'b-q' && /^Còn 1 góp ý chưa gửi được/.test(s.queue) && !(await p.evaluate(() => !!window.__xss)), JSON.stringify({ b: s.ls.batches.map((x) => x.batch_id), q: s.queue }));
  api.mode = 201; api.reqs = []; await p.click('#fbRetry'); await p.waitForTimeout(500); s = await st(p);
  check('Gửi lại ngay trong hộp → gửi được, phiếu xóa khỏi máy, dòng hàng đợi ẩn', api.reqs.length === 1 && api.reqs[0].batch_id === 'b-q' && s.ls.batches.length === 0 && s.queue === '' && /Đã gửi 1 góp ý đang chờ/.test(s.status), JSON.stringify({ n: api.reqs.length, s: s.status, b: s.ls.batches }));
  // Giáo viên: Cấp đang dạy chỉ có THCS, THPT; đổi đối tượng bỏ khối không hợp
  await p.click('[data-role="gv"]'); s = await st(p);
  check('Giáo viên → ô “Cấp đang dạy” chỉ có THCS, THPT; khối Lớp 8 đã chọn của học sinh bị bỏ', s.gradeL === 'Cấp đang dạy' && JSON.stringify(s.grades) === JSON.stringify(['=Chọn cấp', 'thcs=THCS', 'thpt=THPT']) && s.grade === '' && (await p.evaluate(() => JSON.parse(localStorage.getItem('phs.fb.grade')))) === '', JSON.stringify(s.grades));
  await fillItem(p, { stars: 4, type: 'khen' }); api.reqs = []; await p.click('#fbSend'); await p.waitForTimeout(200); s = await st(p);
  check('Giáo viên chưa chọn cấp → báo “Vui lòng chọn cấp đang dạy.”, không gửi', api.reqs.length === 0 && s.errs.includes('Vui lòng chọn cấp đang dạy.'), JSON.stringify(s.errs));
  await p.selectOption('#fbGrade', 'thpt'); await p.waitForTimeout(1600); await p.click('#fbSend'); await p.waitForTimeout(400);
  check('Giáo viên chọn THPT → gửi grade = "thpt"', api.reqs.length === 1 && api.reqs[0].role === 'gv' && api.reqs[0].grade === 'thpt', JSON.stringify(api.reqs[0]));
  await p.evaluate(() => GOPY.open()); await p.click('[data-role="hs"]'); s = await st(p);
  check('Đổi sang học sinh → ô “Khối lớp” Lớp 6–12, Khác; THPT bị bỏ', s.gradeL === 'Khối lớp' && s.grades.length === 9 && s.grades[1] === '6=Lớp 6' && s.grades[8] === 'khac=Khác' && s.grade === '', JSON.stringify(s.grades));
  await p.close();

  // TC-U5: mất mạng → hàng đợi → có mạng tự gửi cùng mã
  const ctx5 = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await open({ ctx: ctx5, ls: { 'phs.fb.role': '"gv"', 'phs.fb.grade': '"thpt"' } });
  await p.click('#fbBtn'); await fillItem(p, { stars: 2, type: 'noi-dung' }); api.reqs = []; api.mode = 'net';
  await p.click('#fbSend'); await p.waitForTimeout(500); s = await st(p);
  const dot = await p.evaluate(() => { const d = document.querySelector('#fbBtn .fb-dot'); return { hid: d.hidden, title: document.getElementById('fbBtn').title }; });
  check('TC-U5: mất mạng → phiếu Đang chờ gửi, báo sẽ tự gửi, chấm trên nút “Còn 1 góp ý chưa gửi”', s.ls.batches[0].state === 'queued' && /Chưa gửi được/.test(s.status) && !dot.hid && dot.title === 'Còn 1 góp ý chưa gửi', JSON.stringify({ s, dot }));
  const qid = s.ls.batches[0].batch_id, iid = s.ls.batches[0].items[0].id;
  api.mode = 201; await p.evaluate(() => window.dispatchEvent(new Event('online'))); await p.waitForTimeout(700); s = await st(p);
  check('Có mạng lại → tự gửi bù, cùng batch_id và id, không còn chấm', api.reqs.length >= 1 && api.reqs[api.reqs.length - 1].batch_id === qid && api.reqs[api.reqs.length - 1].items[0].id === iid && s.ls.batches.length === 0 && (await p.$eval('#fbBtn .fb-dot', (d) => d.hidden)), JSON.stringify(api.reqs.map((r) => r && r.batch_id)));
  // máy chủ 500 → hàng đợi, lùi thời gian
  await p.evaluate(() => GOPY.open()); await fillItem(p, { stars: 5, type: 'khen' }); api.mode = 500; api.reqs = [];
  await p.click('#fbSend'); await p.waitForTimeout(400); s = await st(p); const q5 = s.ls.batches.find((x) => x.state === 'queued');
  await p.evaluate(() => GOPY.flush(false)); await p.waitForTimeout(300);
  check('Máy chủ lỗi 500 → vào hàng đợi (tries = 1); gửi bù chưa tới hạn lùi thì không gửi lại', q5 && q5.tries === 1 && api.reqs.length === 1, JSON.stringify({ q5, n: api.reqs.length }));
  api.mode = 201; await p.evaluate(() => GOPY.flush(true)); await p.waitForTimeout(400);
  check('Gửi lại ngay (force) → gửi được, đếm mục đang chờ về 0', (await p.evaluate(() => GOPY.pending())) === 0 && api.reqs.length === 2);
  await p.close(); await ctx5.close();

  // TC-U6, U7: 429, 400
  p = await open({ ls: { 'phs.fb.role': '"hs"', 'phs.fb.grade': '"9"' }, hash: 'toan' }); await p.click('#fbBtn'); await fillItem(p, { stars: 4, type: 'loi', text: 'abc' });
  api.mode = 429; api.retry = 25; api.scope = 'device'; await p.click('#fbSend'); await p.waitForTimeout(300); s = await st(p);
  check('TC-U6: máy chủ 429 retry_after = 25 → báo thử lại sau 25 giây, nội dung giữ nguyên', s.status === 'Bạn vừa gửi góp ý. Vui lòng thử lại sau 25 giây.' && (await p.$eval('.fb-text', (x) => x.value)) === 'abc' && s.ls.batches.length === 0, JSON.stringify(s));
  api.scope = 'day'; await p.click('#fbSend'); await p.waitForTimeout(300); s = await st(p);
  check('429 hết hạn mức ngày → báo gửi tiếp vào ngày mai', /ngày mai/.test(s.status), s.status);
  await p.click('.fb-add'); await fillItem(p, { view: 'video', stars: 3, type: 'de-xuat' }); api.mode = 400; api.fields = ['items[0].stars']; await p.click('#fbSend'); await p.waitForTimeout(300); s = await st(p);
  check('TC-U7: máy chủ 400 fields = items[0].stars → mục 1 mở lại, báo lỗi ở ô sao, nội dung giữ nguyên', s.openI === 0 && s.errs.some((e) => /mức hài lòng/.test(e)) && /chưa hợp lệ/.test(s.status) && s.items === 2, JSON.stringify(s));
  await p.close();
  // giáo viên của bản trước nhớ khối “11” → khi mở trang thì bỏ, phải chọn lại cấp
  p = await open({ ls: { 'phs.fb.role': '"gv"', 'phs.fb.grade': '"11"' } }); await p.click('#fbBtn'); s = await st(p);
  check('Giáo viên bản trước nhớ “Lớp 11” → ô Cấp đang dạy để trống, chờ chọn THCS / THPT', s.gradeL === 'Cấp đang dạy' && s.grade === '' && s.grades.length === 3, JSON.stringify(s.grades));
  await p.close();

  // TC-U2, TC-U17: #phieu, 10 mục
  p = await open({ hash: 'phieu' }); await p.click('#fbBtn'); s = await st(p);
  check('TC-U2: mở ở #phieu (Phiếu học tập tắt, trang mở NoteMath) → mục 1 là NoteMath; giao diện mới mở Trang chủ → Khác', s.view === (process.env.MOI ? 'khac' : 'notemath'), s.view);
  for (let i = 1; i < 10; i++) { await p.click('.fb-add'); await p.selectOption('.fb-item.open .fb-view', { index: 1 }); }
  s = await st(p);
  check('TC-U17: đủ 10 mục → ẩn + Thêm phân hệ, hiện “Phiếu đã có đủ các phân hệ.”', s.items === 10 && !s.add && s.note === 'Phiếu đã có đủ các phân hệ.', JSON.stringify({ items: s.items, add: s.add, note: s.note }));
  while ((await st(p)).items > 1) await p.click('.fb-item [data-del]');
  check('TC-U16: còn 1 mục → không còn nút Xóa mục', (await st(p)).dels === 0);
  await p.close();

  // TC-U12: chưa cấu hình (enabled = false) và trang file:// không cấu hình
  p = await open({ cfg: { feedback: { enabled: false } }, ls: { 'phs.fb.role': '"gv"', 'phs.fb.grade': '"thcs"' } }); await p.click('#fbBtn'); await fillItem(p, { stars: 4, type: 'khen' }); api.reqs = [];
  await p.click('#fbSend'); await p.waitForTimeout(300); s = await st(p);
  check('TC-U12: enabled = false → không gọi mạng, báo chưa thiết lập, phiếu lưu trên máy (Đang chờ gửi)', api.reqs.length === 0 && /chưa được thiết lập/.test(s.status) && s.ls.batches[0].state === 'queued', JSON.stringify(s));
  await p.close();
  p = await open({ url: 'file://' + path.join(D, 'index.html'), cfg: null }); api.reqs = []; await p.click('#fbBtn'); await common(p, 'hs', '6'); await fillItem(p, { stars: 1, type: 'loi' }); await p.click('#fbSend'); await p.waitForTimeout(300); s = await st(p);
  check('Trang mở từ file:// không có PHS_CONFIG → coi là chưa thiết lập, không gọi mạng', api.reqs.length === 0 && /chưa được thiết lập/.test(s.status), s.status);
  await p.close();

  // TC-U19: chặn localStorage
  p = await open({ noLS: true }); await p.click('#fbBtn'); await common(p, 'hs', '10'); await fillItem(p, { stars: 4, type: 'loi' }); api.mode = 201; api.reqs = [];
  await p.click('#fbSend'); await p.waitForTimeout(400); s = await st(p);
  check('TC-U19: localStorage bị chặn → vẫn gửi được', api.reqs.length === 1 && /Đã gửi 1 góp ý/.test(s.status), s.status);
  await p.close();

  // TC-U10: English; TC-U11: 360 px, tối, bàn phím
  p = await open({ ls: { 'phs.lang': '"en"', 'phs.theme': '"dark"' }, vp: { width: 360, height: 760 } });
  const en = await p.evaluate(() => document.querySelector('#fbBtn .fb-bt').textContent.trim());
  await p.evaluate(() => GOPY.open()); await p.waitForTimeout(200); s = await st(p);
  const box = await p.evaluate(() => { const r = document.querySelector('.fb-box').getBoundingClientRect(); return { l: r.left, r: r.right, b: Math.round(r.bottom), iw: innerWidth, ih: innerHeight, sw: document.documentElement.scrollWidth, bg: getComputedStyle(document.querySelector('.fb-box')).backgroundColor,
    opt: document.querySelector('.fb-view option[value="toan"]').textContent, lab: Array.from(document.querySelectorAll('.fb-lab')).map((x) => x.textContent.replace('*', '').trim()).slice(0, 4) }; });
  check('TC-U10: English → nút Feedback, hộp tiếng Anh (Module, Rating, MathPad)', en === 'Feedback' && s.title === 'Feedback for BITEX EduHub' && box.opt === 'MathPad' && box.lab.join('|') === 'You are|Grade|Module|Rating', JSON.stringify({ en, t: s.title, box }));
  check('TC-U11: 360 px, tối → tấm trượt sát đáy, rộng hết màn hình, nền tối, trang không cuộn ngang', box.l >= 0 && box.r <= box.iw && box.b === box.ih && box.sw <= box.iw && /rgb\(([0-4]?\d),/.test(box.bg), JSON.stringify(box));
  { await p.hover('.fb-item.open [data-star="2"]'); const H = await hl(p); await p.mouse.move(2, 2);
    check('Phương án A + C (tối, 360 px): tiêu đề trắng trên dải xanh ≥ 4,5; chữ mức hài lòng vàng trên nền tối ≥ 4,5', H.title >= 4.5 && H.capC >= 4.5 && H.grad, JSON.stringify(H)); }
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('Tab'); await p.selectOption('#fbGrade', '7');
  await p.focus('.fb-item.open .fb-star[tabindex="0"]'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
  await p.focus('.fb-item.open .fb-chip[tabindex="0"]'); await p.keyboard.press('ArrowRight');
  api.mode = 201; api.reqs = []; await p.focus('#fbSend'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  const kr = api.reqs[0] || {};
  check('Dùng bàn phím: ← → chọn đối tượng, sao (3 lần → từ sao 1 sang sao 4), loại rồi Enter gửi; giá trị gửi là mã, lang = en', kr.role === 'hs' && kr.grade === '7' && kr.items && kr.items[0].stars === 4 && kr.items[0].type === 'de-xuat' && kr.lang === 'en', JSON.stringify(kr));
  await p.close();

  // TC-U22…U26: lời mời góp ý chủ động
  const ctxI = await b.newContext({ viewport: { width: 1440, height: 900 } });
  p = await open({ ctx: ctxI, ls: { 'phs.fb.test': '1' } });
  const inv = async () => { await p.waitForTimeout(500); return p.evaluate(() => { const x = document.getElementById('fbInvite'); if (!x) return null; const r = x.getBoundingClientRect(), bb = document.getElementById('fbBtn').getBoundingClientRect();
    return { txt: x.querySelector('p').textContent, beside: r.left >= bb.right && r.bottom >= bb.top, inView: r.right <= innerWidth && r.bottom <= innerHeight, focusIn: x.contains(document.activeElement), opens: JSON.parse(localStorage.getItem('phs.fb.opens')) }; }); };
  let iv = await inv(); const shown = []; if (iv) shown.push(iv.opens);
  for (let i = 2; i <= 12; i++) { await p.reload(); await p.waitForTimeout(400); iv = await inv(); if (iv) { shown.push(iv.opens); if (iv.opens === 3) { const first = iv; check('TC-U23: lần mở thứ 3 → lời mời hiện cạnh nút Góp ý, không lấy tiêu điểm', first.beside && first.inView && !first.focusIn && /Bạn thấy BITEX EduHub thế nào/.test(first.txt), JSON.stringify(first)); await p.click('#fbInvite [data-a="later"]'); } } }
  check('TC-U22, U24: không mời ở lần 1, 2; Để sau ở lần 3 → mời lại lần 6, 9; thôi từ lần 10', JSON.stringify(shown) === '[3,6,9]', JSON.stringify(shown));
  await p.close(); await ctxI.close();
  const ctxN = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await open({ ctx: ctxN, ls: { 'phs.fb.test': '1', 'phs.fb.opens': '2' } });
  await p.waitForTimeout(500); await p.click('#fbInvite [data-a="never"]'); await p.reload(); await p.waitForTimeout(400); await p.evaluate(() => localStorage.setItem('phs.fb.opens', '5')); await p.reload(); await p.waitForTimeout(900);
  check('TC-U25: Không hỏi lại → không mời nữa', !(await p.$('#fbInvite')) && (await p.evaluate(() => JSON.parse(localStorage.getItem('phs.fb.ask')))) === 'never');
  await p.close(); await ctxN.close();
  p = await open({ ls: { 'phs.fb.test': '1', 'phs.fb.opens': '2', 'phs.fb.ask': '"done"' } }); await p.waitForTimeout(600);
  check('TC-U25: đã gửi góp ý thành công (fb.ask = done) → lần mở thứ 3 không mời', !(await p.$('#fbInvite')));
  await p.close();
  p = await open({ ls: { 'phs.fb.test': '1', 'phs.fb.opens': '2' }, hash: 'mo-phong' }); await p.waitForTimeout(500);
  await p.click('#fbInvite [data-a="now"]'); await p.waitForTimeout(200); s = await st(p);
  check('TC-U26: Góp ý ngay ở Mô phỏng → hộp mở, mục 1 là Mô phỏng, không mời nữa, lời mời ẩn', s.open && s.view === 'mo-phong' && s.ls.ask === 'done' && !(await p.$('#fbInvite')), JSON.stringify(s));
  await p.close();
  p = await open({ ls: { 'phs.fb.opens': '2' } }); await p.waitForTimeout(600);
  check('Trình duyệt tự động không đặt phs.fb.test → không hiện lời mời (không che kiểm thử khác)', !(await p.$('#fbInvite')));
  await p.close();
  p = await open({ ls: { 'phs.fb.test': '1', 'phs.fb.opens': '2' }, vp: { width: 400, height: 800 } }); await p.waitForTimeout(500);
  const strip = await p.evaluate(() => { const x = document.getElementById('fbInvite'); if (!x) return null; const r = x.getBoundingClientRect(); return { strip: x.classList.contains('strip'), l: r.left, r: r.right, b: r.bottom, iw: innerWidth, ih: innerHeight, sw: document.documentElement.scrollWidth }; });
  check('Điện thoại 400 px: lời mời là dải ở đáy màn hình, không cuộn ngang', strip && strip.strip && strip.l >= 0 && strip.r <= strip.iw && strip.b <= strip.ih && strip.sw <= strip.iw, JSON.stringify(strip));
  await p.close();

  // Phương án 4: nhãn “Mới” mất sau lần mở đầu, không hiện lại sau khi tải lại; English; màn 768 px nhãn không che biểu tượng
  { const q = await open({ hash: 'notemath' });
    const nb = () => q.evaluate(() => { const b = document.getElementById('fbBtn'), n = b.querySelector('.fb-new'), i = b.querySelector('svg').getBoundingClientRect(), r = n.getBoundingClientRect();
      const ov = Math.max(0, Math.min(i.right, r.right) - Math.max(i.left, r.left)) * Math.max(0, Math.min(i.bottom, r.bottom) - Math.max(i.top, r.top));
      return { shown: !n.hidden, txt: n.textContent, ovr: ov / (i.width * i.height), inRail: r.right <= document.getElementById('rail').getBoundingClientRect().right + 0.5 }; });
    await q.evaluate(() => document.querySelector('#langSeg [data-v="en"],#langSeg button:last-child').click()); await q.waitForTimeout(200);
    let a = await nb(); check('Nhãn “Mới” dịch sang “New” khi chọn English', a.shown && a.txt === 'New', JSON.stringify(a));
    await q.evaluate(() => document.querySelector('#langSeg button').click());
    await q.setViewportSize({ width: 1366, height: 768 }); await q.waitForTimeout(200); a = await nb();
    check('Màn 768 px (chân thanh gọn): nhãn “Mới” che biểu tượng ≤ 25 %, không tràn khỏi thanh', a.shown && a.ovr <= 0.25 && a.inRail, JSON.stringify(a));
    await q.click('#fbBtn'); await q.waitForTimeout(150); await q.keyboard.press('Escape'); await q.reload(); await q.waitForTimeout(800); a = await nb();
    check('Đã mở hộp một lần → nhãn “Mới” không hiện nữa (cả sau khi tải lại trang)', !a.shown && !(await q.$eval('#fbBtn', (b) => b.classList.contains('is-new'))), JSON.stringify(a));
    await q.close(); }

  // Menu điện thoại (nền navy): chữ Góp ý đủ tương phản ≥ 4,5 : 1 ở cả sáng và tối
  for (const th of ['light', 'dark']) { const q = await open({ hash: 'notemath', vp: { width: 400, height: 800 }, ls: { 'phs.theme': JSON.stringify(th) } });
    await q.click('#menuBtn'); await q.waitForTimeout(300);
    const c = await q.evaluate(() => { const rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number), L = (a) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(a[0]) + 0.7152 * f(a[1]) + 0.0722 * f(a[2]); };
      const f = document.getElementById('fbBtn'); let e = f, bg = 'rgba(0, 0, 0, 0)'; while (e) { bg = getComputedStyle(e).backgroundColor; if (!/rgba\(0, 0, 0, 0\)/.test(bg)) break; e = e.parentElement; }
      const a = L(rgb(getComputedStyle(f).color)), b2 = L(rgb(bg)); return { col: getComputedStyle(f).color, bg, ratio: +((Math.max(a, b2) + 0.05) / (Math.min(a, b2) + 0.05)).toFixed(2) }; });
    check('Menu điện thoại (' + th + '): chữ Góp ý tương phản ≥ 4,5 : 1', c.ratio >= 4.5, JSON.stringify(c)); await q.close(); }

  // Q2 (mục 8.2): bản giả lập không có nút góp ý riêng, góp ý dồn về nút chung; các tiện ích khác vẫn hiện.
  // Từ 27/12/2026 hai repo 580vnx, 880btgplus đã bỏ hẳn biểu mẫu góp ý nên kiểm “không còn” (trước đây kiểm “bị ẩn”).
  // Lớp CSS dự phòng phsNoFb của gopy.js vẫn phải ẩn được nút nếu bản sau có lại: thử bằng nút giả chèn vào khung.
  { const q = await open({ hash: 'may-tinh', wait: 600 });
    const emuFb = async (model, sel) => { if (model) await q.evaluate((m) => window.CALC_EMU.select(m), model);
      await q.waitForFunction((m) => { const f = document.getElementById('emuFrame'); const d = f && f.contentDocument; return d && f.src.includes('/' + m + '/') && d.readyState === 'complete' && d.querySelector('#keylog-button'); }, model || 'fx580vnx', { timeout: 15000 });
      await q.waitForTimeout(300);
      return q.evaluate((s) => { const d = document.getElementById('emuFrame').contentDocument, w = d.defaultView, ot = d.querySelector('#keylog-button');
        const has = !!d.querySelector('#feedback-open,[data-panel="feedback-panel"],#feedback-dialog,#feedback-panel') || /góp ý/i.test(d.body.textContent);
        const t = d.createElement('button'); if (s[0] === '#') t.id = s.slice(1); else t.dataset.panel = 'feedback-panel'; ot.after(t);
        const hidden = w.getComputedStyle(t).display === 'none'; t.remove();
        return { has, hidden, other: w.getComputedStyle(ot).display !== 'none' }; }, sel); };
    const a = await emuFb(null, '#feedback-open');
    check('Q2: fx-580VN X – không có góp ý riêng (nút giả cũng bị ẩn), Nhật ký phím vẫn hiện', !a.has && a.hidden && a.other, JSON.stringify(a));
    const c = await emuFb('fx880plus', '[data-panel="feedback-panel"]');
    check('Q2: fx-880BTG PLUS – không có góp ý riêng (nút giả cũng bị ẩn), Nhật ký phím vẫn hiện', !c.has && c.hidden && c.other, JSON.stringify(c));
    await q.evaluate(() => window.CALC_EMU.select('fx580vnx')); await q.close(); }

  // TC-U20: trang không có module gopy (dựng --only video) → không có nút, hộp
  if (fs.existsSync(path.join(D, 'm_video.html'))) { p = await open({ url: BASE + 'm_video.html', hash: 'video' }); api.reqs = [];
    check('TC-U20: trang không có module gopy → không có nút, hộp, yêu cầu mạng nào', !(await p.$('#fbBtn')) && !(await p.$('#fbDlg')) && api.reqs.length === 0); await p.close(); }
  else console.log('(bỏ qua TC-U20: chưa dựng dist/m_video.html – chạy python3 build.py --only video)');

  check('Không có lỗi JavaScript', errs.length === 0, errs.join(' | '));
  await b.close(); srv.close();
  const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} đạt`); process.exit(n === results.length ? 0 : 1);
})();
