// Chụp lại hình máy tính trên Trang chủ từ hai bản giả lập đang dùng (dist/emu/…), cần build trước. Chạy lại mỗi khi bản giả lập đổi vỏ máy:
//   node tools/gen_may_tinh.js   → modules/trangchu/trang-chu/dau.webp, dau-toi.webp (chỉ vẽ lại phần bên phải có máy), may-tinh.webp, may-tinh-toi.webp, b2.webp, b2-toi.webp
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright');
process.chdir(path.join(__dirname, '..')); const D = path.resolve('dist'), A = 'modules/trangchu/trang-chu/';
const KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const sv = http.createServer((q, r) => fs.readFile(path.join(D, decodeURIComponent(q.url.split(/[?#]/)[0])), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': KIEU[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(e ? '' : b); }));
const so = (v) => String(v).split('').map((c) => (c === '.' ? 'dot' : c));
const chup = async (b, model, phim) => { const p = await b.newPage({ viewport: { width: 760, height: 1000 }, deviceScaleFactor: 2 }); await p.goto(`http://127.0.0.1:${sv.address().port}/emu/${model}/index.html`); await p.waitForTimeout(2000);
  for (const k of phim) { await p.click(`#keypad .key[data-action="${k}"], #keypad .key[data-digit="${k}"]`); await p.waitForTimeout(50); }
  await p.evaluate(() => { for (const e of document.querySelectorAll('button')) if (/^(⋯|…|\.\.\.|···)$/.test(e.textContent.trim())) e.style.visibility = 'hidden';
    // chỉ giữ thân máy: bỏ bóng đổ, nền của mọi khối bao ngoài bàn phím; khối có hình vỏ máy (background-image, img) giữ nguyên
    for (let e = document.querySelector('#keypad') || document.querySelector('.key').parentElement; e; e = e.parentElement) { e.style.boxShadow = 'none'; e.style.filter = 'none'; e.style.backgroundColor = 'transparent'; } if (document.activeElement) document.activeElement.blur(); });
  await p.mouse.move(2, 2); await p.waitForTimeout(500); const png = await p.screenshot({ omitBackground: true }); await p.close(); return 'data:image/png;base64,' + png.toString('base64'); };
(async () => { await new Promise((ok) => sv.listen(0, ok)); const b = await chromium.launch(), TK = ['menu', '6', '2']; // Thống kê hai biến y = a + bx, số liệu trùng hình Bước 1
  for (const v of [1, 2, 3, 4, 5]) TK.push(...so(v), 'equals'); TK.push('cursor-right', ...Array(5).fill('cursor-up')); for (const v of [0.1, 0.21, 0.29, 0.41, 0.5]) TK.push(...so(v), 'equals'); TK.push('optn', '4');
  const [m5, tk, m8] = await Promise.all([chup(b, 'fx580vnx', ['menu']), chup(b, 'fx580vnx', TK), chup(b, 'fx880plus', [])]);
  const cu = (n) => 'data:image/webp;base64,' + fs.readFileSync(A + n + '.webp').toString('base64'), p = await b.newPage();
  const ra = await p.evaluate(async (H) => { const nap = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
    const cat = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(i, -x0, -y0); return o; };
    const M5 = cat(await nap(H.m5)), TK = cat(await nap(H.tk)), M8 = cat(await nap(H.m8)), O = {};
    const moi = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return [c, g]; }, doc = (g, y0, y1, a, z) => { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, `rgb(${a})`); l.addColorStop(1, `rgb(${z})`); return l; };
    // thu nhỏ từng nửa để nét chữ trên phím không bị răng cưa
    const thu = (m, h) => { while (m.height > h * 2) { const [c, g] = moi(m.width / 2 | 0, m.height / 2 | 0); g.drawImage(m, 0, 0, c.width, c.height); m = c; } return m; };
    const dat = (g, m, cx, cy, h, goc, bong) => { m = thu(m, h); const w = m.width * h / m.height; g.save(); g.translate(cx, cy); g.rotate(goc * Math.PI / 180); g.shadowColor = bong; g.shadowBlur = 36; g.shadowOffsetY = 10; g.drawImage(m, -w / 2, -h / 2, w, h); g.restore(); };
    for (const toi of [false, true]) { const s = toi ? '-toi' : '', K = 2, bong = toi ? 'rgba(0,8,24,.6)' : 'rgba(10,30,60,.45)';
      { const [c, g] = moi(1428, 944); g.drawImage(await nap(H['dau' + s]), 0, 0); g.save(); g.beginPath(); g.rect(936, 0, 492, 944); g.clip(); // nền: cùng công thức với hình gốc (docs/giao-dien/ban-chot/trangchu/tao-hinh/hinh_tc2.py)
        g.fillStyle = doc(g, 0, 944, toi ? '16,34,60' : '214,232,250', toi ? '24,52,88' : '178,210,243'); g.fillRect(0, 0, 1428, 944); g.fillStyle = toi ? 'rgb(30,54,86)' : 'rgb(198,220,243)'; for (let i = 0; i < 1428; i += 48) g.fillRect(i - 1, 0, 2, 944); for (let i = 0; i < 944; i += 48) g.fillRect(0, i - 1, 1428, 2);
        g.strokeStyle = 'rgb(133,176,226)'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); for (let x = 0; x < 1428; x += 4) g.lineTo(x, (200 + 75 * Math.sin((x / K - 60) / 78)) * K); g.stroke();
        g.fillStyle = doc(g, 748, 944, toi ? '34,60,94' : '150,190,230', toi ? '20,38,64' : '104,154,208'); g.fillRect(0, 748, 1428, 196); g.fillStyle = toi ? 'rgb(70,104,146)' : 'rgb(226,240,254)'; g.fillRect(0, 746, 1428, 4);
        dat(g, M5, 1168, 452, 796, 0, bong); g.restore(); O['dau' + s] = c.toDataURL('image/webp', .9); }
      { const [c, g] = moi(714, 536); g.fillStyle = doc(g, 0, 536, toi ? '16,34,60' : '191,218,244', toi ? '30,64,106' : '156,195,240'); g.fillRect(0, 0, 714, 536); if (!toi) { g.fillStyle = 'rgba(70,130,200,.13)'; for (let i = 0; i < 714; i += 29.75) { g.fillRect(i, 0, 1.2, 536); g.fillRect(0, i, 714, 1.2); } }
        dat(g, M8, 500, 297, 512, 5, bong); dat(g, M5, 226, 297, 512, -5, bong); O['may-tinh' + s] = c.toDataURL('image/webp', .92); } }
    for (const toi of [false, true]) { const [c, g] = moi(680, 880); g.fillStyle = doc(g, 0, 880, toi ? '16,34,60' : '214,232,251', toi ? '30,64,106' : '186,215,246'); g.fillRect(0, 0, 680, 880); const h = 664 * TK.height / TK.width, m = thu(TK, h); g.drawImage(m, 8, 10, 664, h); O['b2' + (toi ? '-toi' : '')] = c.toDataURL('image/webp', .86); }
    return O; }, { m5, tk, m8, dau: cu('dau'), 'dau-toi': cu('dau-toi') });
  for (const [k, u] of Object.entries(ra)) fs.writeFileSync(A + k + '.webp', Buffer.from(u.split(',')[1], 'base64')); await b.close(); sv.close(); console.log(Object.keys(ra).join(' ')); })();
