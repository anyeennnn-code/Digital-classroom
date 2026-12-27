// Gói cho máy chủ công ty (tools/dong_goi_congty.py) chạy trên Nginx thật có HTTPS tự kí, nơi nhận góp ý là máy chủ giả.
// Chạy trong plat: python3 tools/dong_goi_congty.py && node tests/t_dich_congty.js   (cần nginx ≥ 1.18, openssl, curl)
// Thử: nginx -t, kiem_tra.sh, kiểu tệp, góp ý (tiêu đề gửi đi, Origin lạ, giả IP, thân quá lớn, giới hạn 50 lượt/phút), nhập PDF, Gửi sang ToánPad, mọi phân hệ.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
const { execFileSync, spawnSync, spawn } = require('child_process');
const results = []; const check = (n, ok, d = '') => { results.push(!!ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const goi = fs.readdirSync('goi').filter((f) => fs.statSync('goi/' + f).isDirectory()).map((f) => 'goi/' + f).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'eduhub-')); fs.chmodSync(T, 0o755);
const HP = 18080, SP = 18443, UP = 18081, U = `https://localhost:${SP}`;
(async () => {
  let ng, b, up;
  try {
    console.log('Gói: ' + goi);
    check('sha256sum -c: gói nguyên vẹn', spawnSync('sha256sum', ['-c', 'SHA256SUMS.txt', '--quiet'], { cwd: goi }).status === 0);
    const kh = spawnSync('grep', ['-rlE', 'sb_secret_[A-Za-z0-9_]{8}|eyJhbGciOi', goi], { encoding: 'utf8' });
    check('Không có khóa bí mật', kh.status === 1, kh.stdout);
    fs.cpSync(goi, T + '/goi', { recursive: true });
    for (const m of fs.readdirSync(`${T}/goi/trang/emu`)) { const f = `${T}/goi/trang/emu/${m}/index.html`; fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/(bitex-export-origins"\s+content=")[^"]*/, '$1' + U)); }
    // mã băm của bản sao đã đổi tên miền
    const sums = fs.readFileSync(T + '/goi/SHA256SUMS.txt', 'utf8').split('\n').map((l) => { const m = l.match(/^\w+  (trang\/emu\/[^/]+\/index\.html)$/); return m ? execFileSync('sha256sum', [m[1]], { cwd: T + '/goi', encoding: 'utf8' }).trim() : l; });
    fs.writeFileSync(T + '/goi/SHA256SUMS.txt', sums.join('\n'));
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=localhost', '-keyout', T + '/k.pem', '-out', T + '/c.pem'], { stdio: 'ignore' });
    const reqs = [];
    up = http.createServer((q, r) => { let s = ''; q.on('data', (c) => s += c); q.on('end', () => { reqs.push({ h: q.headers, b: s }); const j = JSON.parse(s || '{}'); r.writeHead(201, { 'Content-Type': 'application/json' }); r.end(JSON.stringify({ ok: true, batch_id: j.batch_id || '', count: (j.items || []).length })); }); });
    await new Promise((o) => up.listen(UP, '127.0.0.1', o));
    let c = fs.readFileSync(goi + '/nginx/eduhub.conf', 'utf8'); const ten = (c.match(/server_name ([^;]+);/) || [])[1];
    c = c.split(`"https://${ten}"`).join(`"${U}"`).split(ten).join('localhost').replace('listen 80;', `listen ${HP};`).replace('listen 443 ssl;', `listen ${SP} ssl;`)
      .replace('/etc/ssl/eduhub/fullchain.pem', T + '/c.pem').replace('/etc/ssl/eduhub/privkey.pem', T + '/k.pem').replace('/srv/eduhub/hien-tai/trang', T + '/goi/trang')
      .replace(/proxy_pass https:\/\/[^;]+;/, `proxy_pass http://127.0.0.1:${UP}/functions/v1/feedback;`);
    // include mime.types mặc định ở khối http như bản cài thường gặp (không có .mjs)
    fs.writeFileSync(T + '/nginx.conf', `pid ${T}/pid; error_log ${T}/err.log; events{} http{ include /etc/nginx/mime.types; access_log off;\n${c}\n}`);
    const t = spawnSync('nginx', ['-t', '-c', T + '/nginx.conf', '-e', T + '/err.log'], { encoding: 'utf8' });
    check('nginx -t đạt, không cảnh báo', t.status === 0 && !/\[(warn|emerg)\]/.test(t.stderr.replace(/.*"user" directive.*\n?/g, '')), t.stderr);
    ng = spawn('nginx', ['-c', T + '/nginx.conf', '-e', T + '/err.log', '-g', 'daemon off;'], { stdio: 'ignore' }); await new Promise((o) => setTimeout(o, 700));
    const curl = (...a) => execFileSync('curl', ['-sk', '--noproxy', '*', ...a], { encoding: 'utf8', maxBuffer: 1e8 });

    const { NO_PROXY, no_proxy, ...env } = process.env;
    const k = await new Promise((o) => { let s = ''; const p = spawn('bash', ['kiem_tra.sh', U], { cwd: T + '/goi', env: { ...env, NO_PROXY: 'localhost', CURL_THEM: '-k' } }); p.stdout.on('data', (d) => s += d); p.stderr.on('data', (d) => s += d); p.on('close', (m) => o({ m, s })); });
    check('kiem_tra.sh: tất cả đạt', k.m === 0 && /Tất cả đạt/.test(k.s), k.s); console.log(k.s.replace(/^/gm, '    '));
    check('HTTP chuyển sang HTTPS', /^HTTP\/1.1 301[\s\S]*Location: https:\/\/localhost\//i.test(curl('-I', `http://localhost:${HP}/`)));
    const gz = +curl('-o', '/dev/null', '-w', '%{size_download}', '-H', 'Accept-Encoding: gzip', U + '/'); const raw = fs.statSync(goi + '/trang/index.html').size;
    check('Nén gzip trang chính', gz < raw / 2, `${gz}/${raw}`); console.log(`    index.html ${(raw / 1e6).toFixed(1)} MB → ${(gz / 1e6).toFixed(1)} MB`);

    const post = async (h, body = '{"website":"x","items":[]}') => { const f = T + '/body'; fs.writeFileSync(f, body); return new Promise((o) => { let s = ''; const p = spawn('curl', ['-sk', '--noproxy', '*', '-o', '/dev/null', '-w', '%{http_code}', '-H', 'Content-Type: application/json', ...h.flatMap((x) => ['-H', x]), '--data-binary', '@' + f, U + '/api/feedback']); p.stdout.on('data', (d) => s += d); p.on('close', () => o(+s)); }); };
    reqs.length = 0; const m1 = await post([`Origin: ${U}`, 'X-Vercel-Forwarded-For: 1.2.3.4']); const h = (reqs[0] || { h: {} }).h;
    check('Chuyển tiếp góp ý: bỏ Origin, IP là IP người gọi (giá trị giả bị ghi đè), đúng Host', m1 === 201 && !h.origin && /^(127\.0\.0\.1|::1)$/.test(h['x-vercel-forwarded-for']) && /supabase\.co$/.test(h.host), JSON.stringify(h));
    reqs.length = 0;
    check('Origin lạ → 403; thân trên 24 KB → 413; đều không tới nơi nhận', await post(['Origin: https://trang-la.example']) === 403 && await post([], '{"a":"' + 'x'.repeat(30000) + '"}') === 413 && reqs.length === 0);

    // trình duyệt
    b = await chromium.launch(); const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const errs = [], hong = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => { if (r.url().startsWith(U) && r.status() >= 400) hong.push(r.status() + ' ' + r.url()); });
    await p.route('**/*', (r) => /^(data|blob):/.test(r.request().url()) || r.request().url().startsWith(U) ? r.continue() : r.abort());
    await p.goto(U + '/'); await p.waitForTimeout(1500);
    const i = await p.evaluate(() => ({ t: PHS_CONFIG.target, f: window.PHS_FRAMED, n: !!document.getElementById('webNotice'), d: document.body.innerHTML.includes('Bản minh họa</span>') }));
    check('Trang chính: đúng cấu hình, không còn chữ thử nghiệm / minh họa', i.t === 'congty' && !i.f && !i.n && !i.d, JSON.stringify(i));
    await p.evaluate(() => { const k = {}; for (const a of document.querySelectorAll('#side a[data-v]')) k[a.dataset.v] = 1; localStorage.setItem('phs.tour.seen', JSON.stringify(k)); });
    const [ch] = await Promise.all([p.waitForEvent('filechooser', { timeout: 10000 }), p.click('[data-id="media.pdf-in"]')]); await ch.setFiles('tests/fixtures/pdf/vi_3trang.pdf');
    const pdf = await p.waitForFunction(() => NoteMath.store.getDoc().pages.filter((x) => x.background).length === 3, null, { timeout: 15000 }).then(() => p.evaluate(() => ({ v: NM_PDF.version, w: NM_PDF.worker }))).catch(() => null);
    check('NoteMath: nhập PDF 3 trang, bộ đọc nạp từ máy chủ, chạy worker riêng', pdf && pdf.v.startsWith('6.') && pdf.w === 'worker', JSON.stringify(pdf));
    const vs = await p.$$eval('#side a[data-v]', (a) => a.filter((x) => x.offsetParent).map((x) => x.dataset.v)); let mo = 0;
    for (const v of vs) { await p.goto(U + '/#' + v); await p.waitForTimeout(500); if (await p.evaluate((x) => { const e = document.getElementById('v-' + x); return !!(e && e.offsetHeight > 100); }, v)) mo++; }
    check(`Mở đủ ${vs.length} phân hệ`, vs.length === 9 && mo === 9, `${mo}/${vs.length}`);
    await p.goto(U + '/#may-tinh'); await p.waitForTimeout(2500);
    const hoi = await p.evaluate(() => new Promise((o) => { const f = document.querySelector('#emuFrame'); const h = (e) => { if (e.source === f.contentWindow && e.data && e.data.bitex === 'hello') { removeEventListener('message', h); o(true); } }; addEventListener('message', h); f.contentWindow.postMessage({ bitex: 'hello', id: 'a' }, location.origin); setTimeout(() => o(false), 2000); }));
    check('Cổng BITEX trả lời tên miền đã khai báo (Gửi sang ToánPad)', hoi);
    const pr = await p.goto(U + '/rieng-tu.html'); check('Trang quyền riêng tư mở được, không nhắc bản thử nghiệm', pr.status() === 200 && !/thử nghiệm|claude\.ai|cá nhân\./.test(await p.innerText('main p')));
    check('Không lỗi JavaScript, không tệp nào lỗi', errs.length === 0 && hong.length === 0, errs.concat(hong).join(' | '));

    // giới hạn: 51 lượt tức thời (1 + burst 50), đã dùng vài lượt ở trên
    const ma = await Promise.all(Array.from({ length: 70 }, () => post([`Origin: ${U}`]))); const n201 = ma.filter((x) => x === 201).length, n429 = ma.filter((x) => x === 429).length;
    check('Gửi dồn 70 lượt: khoảng 50 lượt đầu nhận, còn lại 429', n201 + n429 === 70 && n201 >= 44 && n201 <= 56, `201: ${n201}, 429: ${n429}`);
  } catch (e) { check('Chạy hết kịch bản', false, e.stack); }
  finally { if (b) await b.close(); if (ng) ng.kill('SIGTERM'); if (up) up.close(); fs.rmSync(T, { recursive: true, force: true }); }
  const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} kiểm tra đạt`); process.exit(n === results.length ? 0 : 1);
})();
