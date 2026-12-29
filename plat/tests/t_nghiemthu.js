// Nghiệm thu giao diện mới (SPEC mục 11.1), cần build --moi. Mỗi phân hệ một mục:
//   node tests/t_nghiemthu.js [trang-chu notemath soan-de mo-phong phan-tu thi-nghiem stem toan may-tinh video khac]
// Với từng màn hình (kể cả trong bài): tương phản đo trên điểm ảnh thật ở sáng / tối, tiếng Anh không sót, không cuộn ngang ở 5 cỡ, đi bằng phím Tab luôn thấy con trỏ, sổ lỗi PHS trống.
const chay = require('./_dot6.js'), { conViet, tran } = chay;
const nut = (p, q, t) => p.evaluate(([q, t]) => { const e = [...document.querySelectorAll(q)].filter((x) => x.getClientRects().length).find((x) => !t || new RegExp(t).test(x.textContent.trim())); if (!e) throw Error('không thấy ' + q + ' ' + t); e.click(); }, [q, t]);
const tp = (t) => ['thẻ ' + t, async (p) => { const f = p.frames().find((x) => /toanpad\.html/.test(x.url())); await f.click(`.tabs [data-tab="${t}"]`); }];
const MO = { // màn hình thứ hai trở đi của từng phân hệ
  'trang-chu': [1, 2, 3, 4].map((i) => ['cuộn ' + i, (p) => p.evaluate((i) => { const m = document.scrollingElement, H = document.querySelector('#main'); [m, H].forEach((x) => { x.scrollTop = i * innerHeight * 0.85; }); }, i)]),
  notemath: ['chen', 'trang', 'tep'].map((k) => ['thẻ ' + k, (p) => p.evaluate((k) => { NM_THE.chon(NM_THE.ds[{ chen: 1, trang: 2, tep: 3 }[k]]); }, k)]),
  'thi-nghiem': [['trong bài', (p) => p.click('#v-thi-nghiem .gc-cd')]],
  stem: [['trong bài', (p) => p.click('#v-stem .gc-cd')], ['mở yêu cầu cần đạt', (p) => p.evaluate(() => { document.querySelector('#bdYC details').open = true; })]],
  'mo-phong': [['trong mục', (p) => p.click('#v-mo-phong .gc-cd')]],
  'phan-tu': [1, 2].map((i) => ['chế độ ' + i, (p) => p.evaluate((i) => document.querySelectorAll('#ptMode button')[i].click(), i)]),
  toan: ['graph', 'geo', 'solid', 'nl', 'seq', 'stat', 'fin'].map(tp),
  video: [['trong bài giảng', (p) => p.click('#v-video .gc-cd')]],
};
/** Đo tương phản: ẩn chữ, chụp nền, so màu chữ với màu nền đo được sau mỗi dòng chữ. */
async function tuongPhan(p, vung = '') {
  await p.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}' });
  const F = p.frames().filter((f) => /toanpad\.html/.test(f.url())); for (const f of F) await f.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
  await p.waitForTimeout(250);
  const lay = (vung) => { const ra = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true });
    const mau = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (vung && !(e && e.closest(vung))) continue; if (!n.data.trim() || !/[\p{L}\p{N}]/u.test(n.data) || !e || e.closest('script,style,noscript,option,svg,canvas,.de-page,[disabled],[aria-disabled=true],[hidden]')) continue;
      if (e.checkVisibility && !e.checkVisibility()) continue; /* chữ trong khối <details> đang gập */
      const s = getComputedStyle(e); if (s.visibility !== 'visible' || +s.fontSize.slice(0, -2) < 6) continue; if (s.webkitBackgroundClip === 'text') continue;
      let op = 1; for (let x = e; x; x = x.parentElement) op *= +getComputedStyle(x).opacity; if (op < 0.2) continue;
      const r = document.createRange(); r.selectNodeContents(n); const b = [...r.getClientRects()].find((x) => x.width > 3 && x.height > 5 && x.top >= 0 && x.left >= 0 && x.bottom <= innerHeight && x.right <= innerWidth); if (!b) continue;
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2, tr = document.elementFromPoint(cx, cy); if (!tr || !(tr === e || e.contains(tr) || tr.contains(e))) continue;
      const m = mau(s.color); m[3] *= op; ra.push({ t: n.data.trim().slice(0, 40), q: (e.closest('[id]') ? '#' + e.closest('[id]').id + ' ' : '') + e.tagName.toLowerCase() + '.' + String(e.className).slice(0, 30), m, x: b.left, y: b.top, w: b.width, h: b.height, lon: +s.fontSize.slice(0, -2) >= 24 || (+s.fontSize.slice(0, -2) >= 18.66 && +s.fontWeight >= 700) }); }
    return ra; };
  // thông báo nổi cho bấm xuyên qua (phiên bản 133): khi đo thì tính nó là vật che, không thì đo cả chữ nằm dưới nó
  const che = (v) => p.evaluate((v) => { const e = document.querySelector('#toast'); if (e) e.style.pointerEvents = v && +getComputedStyle(e).opacity > 0 ? 'auto' : 'none'; }, v);
  await che(true); let L = await p.evaluate(lay, vung); await che(false); for (const f of F) { const k = await (await f.frameElement()).boundingBox(); if (!k || k.width < 50) continue; const M = await f.evaluate(lay, vung); L = L.concat(M.map((o) => ({ ...o, x: o.x + k.x, y: o.y + k.y, q: 'ToánPad ' + o.q }))); }
  const AN = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}'; for (const f of [p.mainFrame(), ...F]) await f.evaluate((c) => { const s = document.createElement('style'); s.id = '__an'; s.textContent = c; document.head.append(s); }, AN);
  const anh = (await p.screenshot()).toString('base64'); for (const f of [p.mainFrame(), ...F]) await f.evaluate(() => document.getElementById('__an').remove());
  return p.evaluate(async ([anh, L]) => { const im = new Image(); im.src = 'data:image/png;base64,' + anh; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const lum = (v) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]); };
    const ra = []; for (const o of L) { const d = g.getImageData(Math.max(0, o.x | 0), Math.max(0, o.y | 0), Math.max(1, o.w | 0), Math.max(1, o.h | 0)).data, K = []; for (let i = 0; i < d.length; i += 4 * Math.max(1, (d.length / 4 / 400) | 0)) { const n = [d[i], d[i + 1], d[i + 2]], a = o.m[3], h = [0, 1, 2].map((j) => o.m[j] * a + n[j] * (1 - a)), A = lum(h), B = lum(n); K.push((Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05)); }
      K.sort((a, b) => a - b); const k = K[(K.length * 0.25) | 0]; if (k < (o.lon ? 3 : 4.5) - 0.05) ra.push(k.toFixed(2) + ' “' + o.t + '” ' + o.q); } return { n: L.length, xau: [...new Set(ra)] }; }, [anh, L]);
}
const phim = async (p, n = 45) => { await p.evaluate(() => { document.activeElement && document.activeElement.blur(); }); const xau = [], qua = new Set();
  for (let i = 0; i < n; i++) { await p.keyboard.press('Tab'); const r = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body || e.tagName === 'IFRAME') return null; const s = getComputedStyle(e), b = e.getBoundingClientRect(), nhan = (e.closest('[id]') ? '#' + e.closest('[id]').id + ' ' : '') + e.tagName.toLowerCase() + '.' + String(e.className).slice(0, 30) + ' “' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24) + '”';
    const vien = (x) => { if (!x) return false; const s = getComputedStyle(x); return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1) || /\dpx/.test(s.boxShadow); };
    const thay = vien(e) || vien(e.parentElement) || vien(e.nextElementSibling) || e.isContentEditable || (e.tagName === 'INPUT' && /range|text|number|search/.test(e.type) && s.borderColor !== ''); return { nhan, thay: thay && b.width > 0 && b.height > 0 }; });
    if (!r) continue; qua.add(r.nhan); if (!r.thay) xau.push(r.nhan); } return { n: qua.size, xau: [...new Set(xau)] }; };
const loi = (p) => p.evaluate(() => Object.entries(PHS.errors()).flatMap(([k, L]) => L.map((x) => k + ' · ' + x.where + ': ' + x.msg)));
const M = {};
for (const h of ['trang-chu', 'notemath', 'soan-de', 'mo-phong', 'phan-tu', 'thi-nghiem', 'stem', 'toan', 'may-tinh', 'video']) M[h] = async (ck, mo) => {
  const cho = h === 'toan' || h === 'may-tinh' ? 1800 : 1000;
  await Promise.all([false, true].map(async (toi) => { const p = await mo({ hash: '#' + h, toi, cho }), T = toi ? 'tối' : 'sáng';
    for (const [ten, f] of [['màn đầu', null], ...(MO[h] || [])]) { if (f) { await f(p); await p.waitForTimeout(900); } const r = await tuongPhan(p); ck(`${ten}, ${T}: ${r.n} chỗ chữ đủ tương phản`, r.n > 5 && !r.xau.length, r.xau.slice(0, 12)); }
    const L = await loi(p); ck(`sổ lỗi PHS trống (${T})`, !L.length, L); }));
  { const p = await mo({ hash: '#' + h, en: true, cho }); for (const [ten, f] of [['màn đầu', null], ...(MO[h] || [])]) { if (f) { await f(p); await p.waitForTimeout(900); } const v = await conViet(p, '#v-' + h + ', #rail', '#langSeg, [data-noi18n].de-page, .de-page, [lang=vi]'); const x = v.filter((c) => !/TT-BGDĐT|“Câu 1\.”|BGDĐT-GDTrH|Công ty Cổ phần XNK Bình Tây|16 Trịnh Hoài Đức/.test(c)); ck(`English, ${ten}: không sót tiếng Việt`, !x.length, x.slice(0, 15)); } }
  { const p = await mo({ hash: '#' + h, cho }); for (const [ten, f] of [['màn đầu', null], ...(MO[h] || [])]) { await p.setViewportSize({ width: 1366, height: 768 }); if (f) { await f(p); await p.waitForTimeout(700); } const xau = []; for (const [w, c] of [[390, 844], [820, 1180], [1000, 700], [1366, 768], [1920, 1080]]) { await p.setViewportSize({ width: w, height: c }); await p.waitForTimeout(250); const t = await tran(p); if (t > 0) xau.push([w, t]); } ck(`${ten}: không cuộn ngang ở 390 – 1920 px`, !xau.length, xau); await p.setViewportSize({ width: 1366, height: 768 }); await p.waitForTimeout(200); const k = await phim(p); ck(`${ten}: phím Tab qua ${k.n} chỗ, con trỏ luôn thấy`, k.n > 5 && !k.xau.length, k.xau.slice(0, 10)); } }
};
M.khac = async (ck, mo) => { // hộp thoại chung và tự kiểm phép đo
  for (const toi of [false, true]) { const p = await mo({ hash: '#notemath', toi }), T = toi ? 'tối' : 'sáng';
    await p.evaluate(() => PHS.err('thu', new Error('lỗi cố ý'), 'kiểm thử')); ck('phép đọc sổ lỗi bắt được lỗi cố ý (' + T + ')', (await loi(p)).some((x) => /lỗi cố ý/.test(x)));
    const t = await p.evaluate(() => { const d = document.createElement('div'); d.id = 'thuDo'; d.style.cssText = 'position:fixed;left:200px;top:200px;z-index:99999;background:#fff;color:#aaa;font-size:15px;padding:9px'; d.textContent = 'Chữ mờ cố ý'; document.body.append(d); }).then(() => tuongPhan(p)); ck('phép đo bắt được chữ mờ cố ý (' + T + ')', t.xau.some((x) => /mờ cố ý/.test(x)), t.xau); await p.evaluate(() => document.getElementById('thuDo').remove());
    for (const [ten, q] of [['Cài đặt', '#setBtn'], ['Góp ý', '#fbBtn'], ['Hướng dẫn', '#tourAgain']]) { await p.click(q); await p.waitForTimeout(500); const r = await tuongPhan(p, ten === 'Hướng dẫn' ? '.tour-box' : ''); ck(`hộp ${ten}, ${T}: ${r.n} chỗ chữ đủ tương phản`, !r.xau.length, r.xau.slice(0, 12)); await p.keyboard.press('Escape'); await p.waitForTimeout(300); } }
  const p = await mo({ hash: '#notemath', en: true }); for (const [ten, q, v] of [['Cài đặt', '#setBtn', '#rpop'], ['Góp ý', '#fbBtn', '#fbDlg'], ['Hướng dẫn', '#tourAgain', '.tour-box,.tour']]) { await p.click(q); await p.waitForTimeout(400); const x = await conViet(p, v, '#langSeg'); ck('English, hộp ' + ten + ': không sót tiếng Việt', !x.length, x); await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
};
// Chữ vẽ trên canvas ở giao diện English: mở đủ 120 bài, 52 đề tài, mọi mô phỏng, ghi lại chữ còn tiếng Việt.
const BAT = () => { window.__V = {}; const V = /[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i, f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s) { if (V.test(s)) window.__V[s] = window.__V[s] || window.__bai || '?'; return f.apply(this, arguments); }; };
M['may-yeu'] = async (ck, mo) => { // cuộn chậm thì kính tự đổi sang nền đặc, chữ vẫn rõ
  const cuon = (p, cham) => p.evaluate(async (cham) => { for (let i = 0; i < 40; i++) { window.scrollTo(0, i * 14); await new Promise((o) => requestAnimationFrame(o)); if (cham) { const t = performance.now(); while (performance.now() - t < 45); } } return document.documentElement.classList.contains('gdm-nhe'); }, cham);
  for (const toi of [false, true]) { const p = await mo({ hash: '#trang-chu', toi, init: () => sessionStorage.setItem('gd.nhe.thu', '1') }), T = toi ? 'tối' : 'sáng'; ck('cuộn chậm: tự đổi kính sang nền đặc (' + T + ')', await cuon(p, true));
    ck('không còn lớp mờ', await p.evaluate(() => [...document.querySelectorAll('*')].every((e) => getComputedStyle(e).backdropFilter === 'none'))); const r = await tuongPhan(p); ck(`nền đặc, ${T}: ${r.n} chỗ chữ đủ tương phản`, !r.xau.length, r.xau); await p.reload(); await p.waitForTimeout(600); ck('tải lại trang trong thẻ: vẫn nền đặc', await p.evaluate(() => document.documentElement.classList.contains('gdm-nhe'))); }
  const p = await mo({ hash: '#thi-nghiem', init: () => sessionStorage.setItem('gd.nhe.thu', '1') }); await p.evaluate(() => { const r = window.requestAnimationFrame; window.requestAnimationFrame = (f) => r((t) => f((window.__k = (window.__k || 0) + 16.7))); }); ck('cuộn mượt: giữ lớp kính', !(await cuon(p, false)));
};
M['bo-cuc'] = async (ck, mo) => { // điều kiện 2: nút Thoát cách mép phải 13 px; bài ở 1366 × 768 thấy bàn và thông số mà không cuộn
  const MO2 = { 'thi-nghiem': () => DANH_MUC.g.mo('ly', 'Hai bóng đèn mắc song song'), stem: () => { STEM_DM.mo(STEM_DM.items[0].n); const s = BENCH.S(); s.sel = s.items.find((o) => o.bench === s.bench).id; LabCore.change(); /* khung thông số lên đầu cột khi đang chọn thiết bị (An Yênnn duyệt 29/12/2026) */ }, 'mo-phong': () => MOPHONG.open(MOPHONG.items[0].id), video: () => document.querySelector('#v-video .gc-cd').click() };
  await Promise.all(Object.entries(MO2).map(async ([h, f]) => { const p = await mo({ hash: '#' + h }); await p.evaluate(f); await p.waitForTimeout(500); const xa = [];
    if (h !== 'video') { const r = await p.evaluate((h) => { const v = (q) => { const e = [...document.querySelectorAll(q)].find((x) => x.getClientRects().length); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; }; return { y: scrollY, cuon: document.documentElement.scrollHeight - innerHeight, ban: v(h === 'mo-phong' ? '#v-mo-phong canvas' : '#bdCv'), ts: v(h === 'mo-phong' ? '#mpZ4 input[type=range],#mpZ4 .gx-r,#mpZ4 button' /* bài đầu danh mục chỉ có ô chọn, không có thanh trượt */ : '#bdProps') }; }, h); ck(h + ' 1366 × 768: thấy trọn bàn và đầu phần thông số', r.ban && r.ts && r.ban[1] <= 768 && r.ts[0] + 40 <= 768, r); }
    for (const [w, c] of [[390, 844], [820, 1180], [1000, 700], [1366, 768], [1920, 1080]]) { await p.setViewportSize({ width: w, height: c }); await p.waitForTimeout(250); const d = await p.evaluate(() => { const b = [...document.querySelectorAll('.vhead button')].find((x) => x.getClientRects().length && /Thoát/.test(x.textContent + (x.getAttribute('aria-label') || ''))); return b ? Math.round((b.closest('.vhead').getBoundingClientRect().right - b.getBoundingClientRect().right) * 10) / 10 : null; }); if (d === null || Math.abs(d - 13) > 1.5) xa.push([w, d]); }
    ck(h + ': nút Thoát cách mép phải 13 px ở 5 bề rộng', !xa.length, xa); })); };
M.hinh = async (ck, mo) => { const w = `const w=t=>new Promise(o=>setTimeout(o,t)), bam=()=>{ const b=[...document.querySelectorAll('#bdProps button,#bdOut button')].find(b=>b.offsetParent&&!b.closest('[data-keep],.nb,.gx-b,.gx-g')); if(b) b.click(); };`;
  const bai = [...['ly', 'hoa', 'sinh'].map((m) => ['Thí nghiệm ảo ' + m, '#thi-nghiem', `for(const x of DANH_MUC.g.items.filter(x=>x.m==='${m}')){ __bai=x.n; DANH_MUC.g.mo('${m}',x.n); await w(70); bam(); await w(60); }`]),
    ['STEM', '#stem', `const T=BENCH.def('stem').templates; for(let i=0;i<T.length;i++){ __bai=T[i][0]; BENCH.loadTpl(i); await w(80); bam(); await w(120); }`],
    ['Mô phỏng', '#mo-phong', `for(const x of MP_DM.items){ __bai=x.it.id; MOPHONG.open(x.it.id); await w(120); document.querySelectorAll('#mp2Reps button').forEach(b=>{ if(b.getAttribute('aria-pressed')==='false') b.click(); }); await w(100); }`],
    ['Video', '#video', `for(let i=0;i<document.querySelectorAll('#v-video .gc-cd').length;i++) await w(50);`]];
  await Promise.all(bai.map(async ([ten, hash, ma]) => { const p = await mo({ hash, en: true, init: BAT }); const r = await p.evaluate(`(async()=>{ ${w} ${ma} return {v:__V, loi:Object.entries(PHS.errors()).flatMap(([k,L])=>L.map(x=>k+' · '+x.where+': '+x.msg))}; })()`); const k = Object.entries(r.v); ck(`English, ${ten}: chữ trên hình không còn tiếng Việt`, !k.length, k.slice(0, 12)); ck(`${ten}: sổ lỗi PHS trống`, !r.loi.length, r.loi.slice(0, 3)); })); };
chay(M);
