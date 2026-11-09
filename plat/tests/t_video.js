// Video, bài mẫu: thư viện video – thêm bằng liên kết, tải tệp (kiểm tra loại, dung lượng, mã lỗi), sửa, thay tệp, xóa.
// Giả lập window.claude (db, assets, user) như trên claude.ai. Chạy trong thư mục plat sau khi dựng: node tests/t_video.js
const { chromium } = require('playwright');
const path = require('path');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };

const MOCK = () => {
  const rows = new Map(); let subs = []; let n = 0; const assets = new Map(); window.__V = { rows, assets, uploads: [], deleted: [] };
  const emit = () => { const docs = [...rows.entries()].sort((a, b) => b[1].at - a[1].at).map(([id, d]) => ({ id, data: () => d })); subs.forEach((f) => f({ docs })); };
  const col = { add: async (d) => { const id = 'r' + ++n; rows.set(id, d); setTimeout(emit, 10); return { id }; },
    doc: (id) => ({ set: async (d) => { rows.set(id, d); setTimeout(emit, 10); }, delete: async () => { rows.delete(id); setTimeout(emit, 10); } }),
    orderBy: () => ({ onSnapshot: (f) => { subs.push(f); setTimeout(emit, 10); return () => {}; } }) };
  const db = { collection: () => col };
  const as = { upload: async (blob, opt) => { const type = (opt && opt.type) || blob.type;
      if (!['video/mp4', 'video/webm'].includes(type)) throw { code: 'unsupported_type', message: 'unsupported' };
      if (blob.size > 20 * 1048576) throw { code: 'too_large', message: 'too large' };
      if (window.__failNext) { window.__failNext = false; throw { code: 'quota_or_state', message: 'quota' }; }
      const id = 'a'.repeat(31) + (assets.size + 1); assets.set(id, type); window.__V.uploads.push({ id, type }); return { id, url: '/_blob/' + id, sizeBytes: blob.size, contentType: type }; },
    delete: async (id) => { window.__V.deleted.push(id); return { deleted: assets.delete(id) }; } };
  const user = { canEdit: async () => true };
  window.claude = { use: (k) => Promise.resolve({ db, assets: as, user }[k] || null) };
};

(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1300, height: 900 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p.addInitScript(MOCK);
  await p.goto('file://' + path.resolve('dist/index.html') + '#video'); await p.waitForTimeout(1200);
  const msg = () => p.textContent('#vaMsg');
  const cards = () => p.$$eval('#vdList .vcard', (L) => L.map((c) => ({ t: c.querySelector('b').textContent, vid: !!c.querySelector('video'), src: (c.querySelector('video') || {}).src || '' })));
  check('Giáo viên (có quyền sửa): hiện ô Thêm video và ô tải tệp', await p.evaluate(() => !document.getElementById('vaBox').hidden && !document.getElementById('vaFileRow').hidden));
  await p.evaluate(() => { document.getElementById('vaBox').open = true; });
  const file = (name, type, mb) => ({ name, mimeType: type, buffer: Buffer.alloc(Math.round(mb * 1048576), 1) });

  // tệp .mov bị từ chối trước khi tải lên
  await p.fill('#vaT', 'Bài mov'); await p.setInputFiles('#vaFile', file('clip.mov', 'video/quicktime', 0.1));
  check('Chọn tệp .mov: báo ngay chỉ nhận MP4/WebM', /MP4 hoặc WebM/.test(await msg()));
  await p.click('#vaGo'); await p.waitForTimeout(100);
  check('Bấm Thêm với tệp .mov: không gọi tải lên, báo lỗi tiếng Việt', (await p.evaluate(() => __V.uploads.length)) === 0 && /MP4 hoặc WebM/.test(await msg()));
  await p.setInputFiles('#vaFile', file('lon.mp4', 'video/mp4', 21));
  check('Tệp 21 MB: báo vượt 20 MB, có dung lượng tệp', /20 MB/.test(await msg()) && /21/.test(await msg()));

  // tệp hợp lệ, trình duyệt không cho biết loại (type rỗng) → đoán theo đuôi
  await p.fill('#vaT', 'Phương trình mũ'); await p.setInputFiles('#vaFile', file('bai1.mp4', '', 0.2));
  await p.click('#vaGo'); await p.waitForTimeout(250);
  const up1 = await p.evaluate(() => __V.uploads[0]);
  check('Tệp .mp4 không có loại: tải lên với type video/mp4', up1 && up1.type === 'video/mp4', JSON.stringify(up1));
  let c = await cards();
  check('Video tải lên hiện trong thư viện, phát bằng /_blob/<id>', c.length === 1 && c[0].vid && c[0].src.endsWith('/_blob/' + up1.id), JSON.stringify(c));
  check('Thông báo đã thêm, biểu mẫu được xóa', /Đã thêm/.test(await msg()) && (await p.inputValue('#vaT')) === '');

  // thêm bằng liên kết
  await p.fill('#vaT', 'Định luật Ohm'); await p.fill('#vaU', 'https://www.youtube.com/watch?v=abc'); await p.click('#vaGo'); await p.waitForTimeout(200);
  c = await cards(); check('Thêm video bằng liên kết', c.length === 2 && c.some((x) => x.t === 'Định luật Ohm' && !x.vid));

  // lỗi kho đầy: báo tiếng Việt
  await p.fill('#vaT', 'Bài lỗi'); await p.setInputFiles('#vaFile', file('b.webm', 'video/webm', 0.1)); await p.evaluate(() => { window.__failNext = true; });
  await p.click('#vaGo'); await p.waitForTimeout(200);
  check('Kho đầy (quota_or_state): báo “Kho lưu trữ của trang đã đầy”', /Kho lưu trữ của trang đã đầy/.test(await msg()), await msg());
  await p.evaluate(() => { document.getElementById('vaT').value = ''; document.getElementById('vaFile').value = ''; });

  // sửa video đã lưu: đổi tên, môn, mô tả (giữ nguyên tệp)
  const id1 = await p.evaluate(() => [...__V.rows.entries()].find(([, d]) => d.title === 'Phương trình mũ')[0]);
  await p.click(`[data-vedit="${id1}"]`); await p.waitForTimeout(100);
  check('Bấm Sửa: biểu mẫu điền sẵn, nút thành Lưu thay đổi, có Hủy sửa', (await p.inputValue('#vaT')) === 'Phương trình mũ' && (await p.textContent('#vaGo')) === 'Lưu thay đổi' && !(await p.evaluate(() => document.getElementById('vaCancel').hidden)));
  await p.fill('#vaT', 'Phương trình mũ cơ bản'); await p.selectOption('#vaS', 'Toán'); await p.fill('#vaG', '11'); await p.fill('#vaD', 'Bài 1, 12 phút');
  await p.click('#vaGo'); await p.waitForTimeout(200);
  let r1 = await p.evaluate((id) => __V.rows.get(id), id1);
  check('Lưu thay đổi: cùng dòng, đổi tên, lớp, mô tả, giữ nguyên tệp', r1.title === 'Phương trình mũ cơ bản' && r1.grade === '11' && r1.desc === 'Bài 1, 12 phút' && r1.assetId === up1.id && (await p.evaluate(() => __V.rows.size)) === 2, JSON.stringify(r1));
  check('Sau khi lưu: biểu mẫu về Thêm video', (await p.textContent('#vaGo')) === 'Thêm vào thư viện' && /Đã lưu/.test(await msg()));

  // thay tệp: tệp mới tải lên, tệp cũ bị xóa khỏi kho
  await p.click(`[data-vedit="${id1}"]`); await p.setInputFiles('#vaFile', file('bai1b.webm', 'video/webm', 0.1)); await p.click('#vaGo'); await p.waitForTimeout(250);
  r1 = await p.evaluate((id) => __V.rows.get(id), id1); const st = await p.evaluate(() => ({ up: __V.uploads.length, del: __V.deleted }));
  check('Thay tệp: dòng trỏ tới tệp mới, tệp cũ được xóa khỏi kho', r1.assetId !== up1.id && st.del.includes(up1.id), JSON.stringify([r1, st]));

  // đổi tệp sang liên kết
  const a2 = r1.assetId; await p.click(`[data-vedit="${id1}"]`); await p.fill('#vaU', 'https://youtu.be/xyz'); await p.click('#vaGo'); await p.waitForTimeout(200);
  r1 = await p.evaluate((id) => __V.rows.get(id), id1);
  check('Đổi tệp sang liên kết: assetId rỗng, tệp cũ được xóa', r1.url === 'https://youtu.be/xyz' && !r1.assetId && (await p.evaluate((a) => __V.deleted.includes(a), a2)));

  // hủy sửa
  await p.click(`[data-vedit="${id1}"]`); await p.fill('#vaT', 'đổi rồi hủy'); await p.click('#vaCancel');
  check('Hủy sửa: không lưu, biểu mẫu trống', (await p.inputValue('#vaT')) === '' && (await p.evaluate((id) => __V.rows.get(id).title, id1)) === 'Phương trình mũ cơ bản');

  // xóa (bấm hai lần)
  await p.click(`[data-vdel="${id1}"]`); await p.click(`[data-vdel="${id1}"]`); await p.waitForTimeout(200);
  check('Xóa video (bấm hai lần)', (await p.evaluate(() => __V.rows.size)) === 1);
  await p.screenshot({ path: path.join(require('os').tmpdir(), 'shot_video.png'), fullPage: false });

  // English
  await p.evaluate(() => { document.querySelector('#langSeg [data-k=en]') && document.querySelector('#langSeg [data-k=en]').click(); }); await p.waitForTimeout(200);
  check('English: nút Edit', await p.evaluate(() => [...document.querySelectorAll('[data-vedit]')].every((x) => x.textContent === 'Edit')));
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));

  // ===== Bản không có Giả lập máy tính =====
  const q = await ctx.newPage(); const qe = []; q.on('pageerror', (e) => qe.push(e.message));
  await q.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await q.goto('file://' + path.resolve('dist/bo_calc/index.html') + '#may-tinh'); await q.waitForTimeout(1500);
  const nc = await q.evaluate(() => ({ link: !!document.querySelector('#side a[data-v="may-tinh"]:not([hidden])'), sec: !!document.getElementById('v-may-tinh'), view: [...document.querySelectorAll('section.view')].filter((s) => !s.hidden).map((s) => s.id), dock: !!document.querySelector('[data-id$=".dock-calc"]'), toan: !!document.querySelector('[data-id$=".dock-toan"]'), bad: window.__BAD || [] }));
  check('Bản không máy tính: không có liên kết, phân hệ; #may-tinh mở NoteMath', !nc.link && !nc.sec && nc.view.includes('v-notemath'), JSON.stringify(nc));
  check('Bản không máy tính: NoteMath còn nút ToánPad, không có nút Máy tính; không module lỗi', nc.toan && !nc.dock && nc.bad.length === 0, JSON.stringify(nc));
  for (const v of ['thi-nghiem', 'toan', 'video', 'soan-de']) { await q.evaluate((v) => { location.hash = v; }, v); await q.waitForTimeout(400); }
  check('Bản không máy tính: mở các phân hệ khác không lỗi JavaScript', qe.length === 0, qe.join(' | '));
  await b.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
