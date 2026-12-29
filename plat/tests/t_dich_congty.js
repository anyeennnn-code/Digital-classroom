// Gói cho hosting công ty (tools/dong_goi_congty.py) cài đúng theo HUONG-DAN.md: Apache đọc .htaccess, PHP, MariaDB / MySQL, HTTPS tự kí.
// Chạy trong plat: python3 tools/dong_goi_congty.py && node tests/t_dich_congty.js
// Cần: apache2 libapache2-mod-php php-mysql mariadb-server openssl curl unzip (apt), chạy bằng root. CSDL dựng trong thư mục tạm, xóa khi xong.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync, spawnSync, spawn } = require('child_process');
const results = []; const check = (n, ok, d = '') => { results.push(!!ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const zip = process.argv[2] || fs.readdirSync('goi').filter((f) => f.endsWith('.zip')).map((f) => 'goi/' + f).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'eduhub-')); fs.chmodSync(T, 0o755); const G = T + '/nha';
const HP = 18080, SP = 18443, DP = 13306, U = `https://localhost:${SP}`, API = U + '/api/feedback.php', SOCK = T + '/db.sock';
const cho = (ms) => new Promise((o) => setTimeout(o, ms));
const sql = (q, ...a) => { const r = spawnSync('mariadb', ['--no-defaults', '-uroot', '-S', SOCK, '--default-character-set=utf8mb4', '-N', ...a], { input: q, encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); return r.stdout.trim(); };
let dem = 0; const uid = () => 'aaaaaaaa-0000-4000-8000-' + String(++dem).padStart(12, '0');
const phieu = (o = {}) => ({ batch_id: uid(), device: uid(), role: 'hs', grade: '8', lang: 'vi', app_version: '127', website: '', items: [{ id: uid(), view: 'toan', stars: 5, type: 'khen', body: 'Tốt' }], ...o });
const goi1 = (body, h = {}) => new Promise((o) => { const f = `${T}/b${++dem}`; fs.writeFileSync(f, typeof body === 'string' ? body : JSON.stringify(body)); const H = { 'Content-Type': 'application/json', Origin: U, ...h };
  let s = ''; const p = spawn('curl', ['-sk', '--noproxy', '*', '-w', '\n%{http_code}', ...Object.entries(H).filter((x) => x[1] != null).flatMap(([k, v]) => ['-H', `${k}: ${v}`]), '--data-binary', '@' + f, API]);
  p.stdout.on('data', (d) => s += d); p.on('close', () => { const i = s.lastIndexOf('\n'); let j = {}; try { j = JSON.parse(s.slice(0, i)); } catch (e) { j = { tho: s.slice(0, i) }; } o({ m: +s.slice(i + 1), j }); }); });
const xoa = () => sql('DELETE FROM gop_y; DELETE FROM gop_y_han_muc;', 'eduhub');
(async () => {
  let ap, db, b;
  try {
    console.log('Gói: ' + zip);
    execFileSync('unzip', ['-q', zip, '-d', G]); fs.chmodSync(G, 0o755);
    check('Giải nén ra thẳng public_html, gói nguyên vẹn', fs.existsSync(G + '/public_html/.htaccess') && fs.existsSync(G + '/public_html/index.html') && spawnSync('sha256sum', ['-c', 'SHA256SUMS.txt', '--quiet'], { cwd: G }).status === 0);
    check('Không có khóa bí mật', spawnSync('grep', ['-rlE', 'sb_secret_[A-Za-z0-9_]{8}|eyJhbGciOi', G]).status === 1);
    check('Trong public_html không có tệp mật khẩu, tệp SQL', !execFileSync('find', [G + '/public_html', '-name', '*cau-hinh*', '-o', '-name', '*.sql'], { encoding: 'utf8' }));
    const cj = JSON.parse(fs.readFileSync('dich/congty.json', 'utf8')), EMU = fs.readdirSync(G + '/public_html/emu');
    check('Bản giả lập khai báo đúng các địa chỉ trong congty.json', EMU.length === 2 && EMU.every((m) => fs.readFileSync(`${G}/public_html/emu/${m}/index.html`, 'utf8').includes(`bitex-export-origins" content="${[...cj.origins].sort().join(' ')}"`)));
    const tr0 = fs.readFileSync(G + '/public_html/index.html', 'utf8'); check('Gói không có phân hệ Video, không nhắc Supabase', !/id="v-video"/.test(tr0) && spawnSync('grep', ['-rli', 'supabase\\.co', G + '/public_html']).status === 1);
    for (const m of EMU) { const r = `public_html/emu/${m}/index.html`, f = `${G}/${r}`; fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/(bitex-export-origins"\s+content=")[^"]*/, '$1' + U + ' https://hai.example'));
      const s = G + '/SHA256SUMS.txt'; fs.writeFileSync(s, fs.readFileSync(s, 'utf8').replace(new RegExp('^\\w+(?=  ' + r + '$)', 'm'), execFileSync('sha256sum', [f], { encoding: 'utf8' }).slice(0, 64))); }

    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=localhost', '-keyout', T + '/k.pem', '-out', T + '/c.pem'], { stdio: 'ignore' });
    const M = '/usr/lib/apache2/modules/', php = fs.readdirSync(M).find((f) => /^libphp.*\.so$/.test(f));
    const mod = ['authz_core', 'mpm_prefork', 'dir', 'mime', 'rewrite', 'setenvif', 'headers', 'filter', 'deflate', 'autoindex', 'ssl'].map((m) => `LoadModule ${m}_module ${M}mod_${m}.so`).join('\n');
    fs.writeFileSync(T + '/apache.conf', `ServerRoot ${T}\nPidFile ${T}/ap.pid\nErrorLog ${T}/ap.log\nServerName localhost\nUser www-data\nGroup www-data\n${mod}\nLoadModule php_module ${M}${php}\nTypesConfig /etc/mime.types\n<FilesMatch "\\.php$">\nSetHandler application/x-httpd-php\n</FilesMatch>\nphp_admin_value error_log ${T}/ap.log\nListen ${HP}\nListen ${SP}\nDocumentRoot ${G}/public_html\n<Directory ${G}/public_html>\nAllowOverride All\nRequire all granted\n</Directory>\n<VirtualHost *:${SP}>\nDocumentRoot ${G}/public_html\nSSLEngine on\nSSLCertificateFile ${T}/c.pem\nSSLCertificateKeyFile ${T}/k.pem\n</VirtualHost>\n`);
    fs.mkdirSync(T + '/db'); execFileSync('mariadb-install-db', ['--no-defaults', '--datadir=' + T + '/db', '--user=root', '--auth-root-authentication-method=normal', '--skip-test-db'], { stdio: 'ignore' });
    db = spawn('mariadbd', ['--no-defaults', '--user=root', '--datadir=' + T + '/db', '--socket=' + SOCK, '--port=' + DP, '--bind-address=127.0.0.1', '--pid-file=' + T + '/db.pid'], { stdio: 'ignore' });
    ap = spawn('apache2', ['-f', T + '/apache.conf', '-D', 'FOREGROUND'], { stdio: 'ignore', detached: true });   // Apache tắt cả nhóm tiến trình khi nhận SIGTERM
    for (let i = 0; i < 60; i++) { try { sql('select 1'); break; } catch (e) { await cho(250); } }
    const curl = (...a) => execFileSync('curl', ['-sk', '--noproxy', '*', ...a], { encoding: 'utf8', maxBuffer: 1e8 });
    for (let i = 0; i < 60 && spawnSync('curl', ['-sk', '--noproxy', '*', '-o', '/dev/null', U + '/']).status; i++) await cho(250);
    const cfg = (mk) => fs.writeFileSync(G + '/eduhub-cau-hinh.php', fs.readFileSync(G + '/eduhub-cau-hinh.mau.php', 'utf8').replace("=> 'localhost'", `=> '127.0.0.1:${DP}'`).replace(/'csdl'     => ''/, "'csdl' => 'eduhub'").replace(/'nguoi'    => ''/, "'nguoi' => 'eh'").replace(/'mat_khau' => ''/, `'mat_khau' => '${mk}'`));

    // cài từng bước, trang kiểm tra báo đúng chỗ thiếu
    const l1 = curl(API); cfg('sai'); const l2 = curl(API);
    sql("CREATE DATABASE eduhub CHARACTER SET latin1; CREATE USER 'eh'@'%' IDENTIFIED BY 'mk-thu'; GRANT SELECT,INSERT,UPDATE,DELETE ON eduhub.* TO 'eh'@'%';"); cfg('mk-thu'); const l3 = curl(API);
    const S = fs.readFileSync(G + '/csdl/eduhub_mysql.sql', 'utf8'); sql(S, 'eduhub'); sql(S, 'eduhub'); const l4 = curl(API);
    check('api/feedback.php nêu đúng bước còn thiếu: cấu hình → kết nối → bảng → ok', /cau_hinh/.test(l1) && /ket_noi/.test(l2) && /bang/.test(l3) && l4 === '{"ok":true}', [l1, l2, l3, l4].join(' '));

    const { NO_PROXY, no_proxy, ...env } = process.env; const k = spawnSync('bash', ['kiem_tra.sh', U], { cwd: G, env: { ...env, NO_PROXY: 'localhost', CURL_THEM: '-k' }, encoding: 'utf8' });
    check('kiem_tra.sh: tất cả đạt, không ghi góp ý', k.status === 0 && /Tất cả đạt/.test(k.stdout) && sql('SELECT COUNT(*) FROM gop_y', 'eduhub') === '0', k.stdout + k.stderr); console.log(k.stdout.replace(/^/gm, '    '));
    const r1 = curl('-I', `http://localhost:${HP}/`), r2 = curl('-I', '-H', 'Host: www.bitexeduhub.com', U + '/a?b=1');
    check('http → https; www → không www', /301[\s\S]*Location: https:\/\/localhost/i.test(r1) && /301[\s\S]*Location: https:\/\/bitexeduhub\.com\/a\?b=1/i.test(r2), r1 + r2);
    fs.copyFileSync(G + '/eduhub-cau-hinh.php', G + '/public_html/api/eduhub-cau-hinh.php'); const lo = curl('-o', '/dev/null', '-w', '%{http_code}', U + '/api/eduhub-cau-hinh.php'); fs.rmSync(G + '/public_html/api/eduhub-cau-hinh.php');
    check('Lỡ đặt tệp cấu hình trong api/ vẫn không đọc được; api/ không liệt kê tệp', lo === '403' && curl('-o', '/dev/null', '-w', '%{http_code}', U + '/api/') === '403', lo);
    const hd = curl('-I', U + '/emu/' + EMU[0] + '/index.html'), ha = curl('-D', '-', '-o', '/dev/null', API);
    check('Đệm: tệp kèm một ngày, api no-store', /max-age=86400/.test(hd) && /cache-control: no-store/i.test(ha), hd + ha);
    const gz = +curl('-o', '/dev/null', '-w', '%{size_download}', '-H', 'Accept-Encoding: gzip', U + '/'), raw = fs.statSync(G + '/public_html/index.html').size; check('Nén gzip trang chính', gz < raw / 2, `${gz}/${raw}`);

    const E1 = (a) => (curl('-D', '-', '-o', '/dev/null', ...a, U + '/').match(/^etag: (.*?)\r?$/im) || [])[1], ma = (a) => curl('-o', '/dev/null', '-w', '%{http_code} %{size_download}', ...a, U + '/'); const eg = E1(['-H', 'Accept-Encoding: gzip']), et = E1([]);
    const m1 = ma(['-H', 'Accept-Encoding: gzip', '-H', 'If-None-Match: ' + eg]), m2 = ma(['-H', 'If-None-Match: ' + et]); fs.utimesSync(G + '/public_html/index.html', 1, 1); const m3 = ma(['-H', 'Accept-Encoding: gzip', '-H', 'If-None-Match: ' + eg]);
    check('Mở lại trang: chưa đổi thì 304 không tải lại (cả khi nén), tệp đổi thì tải bản mới', /-gzip/.test(eg) && m1 === '304 0' && m2 === '304 0' && m3.startsWith('200 '), [eg, m1, m2, m3].join(' | '));

    // góp ý: cùng kết quả kiểm phiếu với hàm trên Supabase
    const L = await import(path.resolve('../supabase/functions/feedback/logic.js')); const it = (o) => ({ items: [{ id: uid(), view: 'toan', stars: 5, type: 'khen', body: '', ...o }] }); const x = uid();
    const sai = [phieu({ batch_id: 'x' }), phieu({ device: null }), phieu({ role: 'gv' }), phieu({ role: 'ad' }), phieu({ role: ['hs'] }), phieu({ grade: 'thpt' }), phieu({ lang: 'fr' }), phieu({ app_version: 'a b' }), phieu({ app_version: 'a\n' }), phieu({ items: [] }), phieu({ items: {} }), phieu({ items: { a: 1 } }), phieu({ items: [1] }),
      phieu(it({ view: 'abc' })), phieu(it({ stars: 6 })), phieu(it({ stars: '5' })), phieu(it({ stars: 2.5 })), phieu(it({ type: 'x' })), phieu(it({ body: 5 })), phieu(it({ body: 'ă'.repeat(1001) })), phieu({ items: [{ id: x, view: 'toan', stars: 1, type: 'loi' }, { id: x, view: 'toan', stars: 1, type: 'loi' }] }), phieu({ items: Array.from({ length: 11 }, () => ({ id: uid(), view: 'toan', stars: 1, type: 'loi' })) }), {}, 5, null];
    const lech = []; for (const c of sai) { const r = await goi1(c), v = L.validate(c); if (v.ok || r.m !== 400 || JSON.stringify(r.j.fields) !== JSON.stringify(v.fields)) lech.push(JSON.stringify(c).slice(0, 120) + ' → ' + r.m + JSON.stringify(r.j) + ' / ' + JSON.stringify(v.fields)); }
    check(`${sai.length} phiếu sai: 400 và cùng danh sách trường với logic.js`, !lech.length, lech.join('\n'));
    const nd = "  Kéo dây\r\nbị lệch\u0007 😀 '; DROP TABLE gop_y;-- <script> e\u0301 ", ph = phieu({ role: 'gv', grade: 'thpt', items: [{ id: uid(), view: 'thi-nghiem', stars: 4, type: 'loi', body: nd }, { id: uid(), view: 'stem', stars: 5, type: 'khen', body: 'ă'.repeat(1000) }] });
    const g1 = await goi1(ph, { 'User-Agent': 'Mozilla/5.0 (iPhone) Version/17 Mobile Safari/604.1' }), g2 = await goi1(ph);
    const hang = sql("SELECT CONCAT_WS('|', role, grade, stars, type, HEX(body), ua_group, status, TIMESTAMPDIFF(MINUTE, created_at, UTC_TIMESTAMP() + INTERVAL 7 HOUR)) FROM gop_y WHERE view='thi-nghiem'", 'eduhub');
    check('Ghi đúng tiếng Việt, emoji, chuẩn hóa như logic.js, giờ Việt Nam; gửi lại không nhân đôi', g1.m === 201 && g1.j.count === 2 && g2.m === 201 && g2.j.count === 2 && hang === `gv|thpt|4|loi|${Buffer.from(L.cleanBody(nd)).toString('hex').toUpperCase()}|safari-mobile|moi|0` && sql("SELECT COUNT(*), MAX(CHAR_LENGTH(body)) FROM gop_y", 'eduhub') === '2\t1000', JSON.stringify([g1, g2]) + hang);
    check('Không lưu IP, mã máy ở dạng gốc', !new RegExp('127\\.0\\.0\\.1|' + ph.device).test(sql('SELECT * FROM gop_y; SELECT * FROM gop_y_han_muc;', 'eduhub')));
    const mx = [await goi1(phieu(), { Origin: 'https://trang-la.example' }), await goi1('{"a":"' + 'x'.repeat(30000) + '"}'), await goi1('{hong'), await goi1(phieu(), { 'Content-Type': 'text/plain' })].map((r) => r.m).join();
    check('Origin lạ 403, quá lớn 413, JSON hỏng 400, sai kiểu 415', mx === '403,413,400,415', mx);

    // hạn mức
    await cho(1100); const g3 = await goi1(phieu({ device: ph.device })); check('Cùng máy gửi lại trong 30 giây → 429 device', g3.m === 429 && g3.j.scope === 'device' && g3.j.retry_after > 0 && g3.j.retry_after <= 30, JSON.stringify(g3));
    const dat = async (dk, gia) => { xoa(); const d = phieu(); await goi1(d); sql(`UPDATE gop_y_han_muc SET luc = luc - IF(khoa='g:min',0,60); UPDATE gop_y_han_muc SET ${gia} WHERE khoa LIKE '${dk}';`, 'eduhub'); return d.device; };
    let dv = await dat('d:%', 'so=20'); const h1 = await goi1(phieu({ device: dv })); await dat('i:%', 'so=600'); const h2 = await goi1(phieu());
    await dat('g:all', 'so=1000'); const h3 = await goi1(phieu()); await dat('g:all', 'so=999'); const h4 = await goi1(phieu()); await dat('g:all', 'muc=2999'); const h5 = await goi1(phieu({ items: ['toan', 'stem'].map((view) => ({ id: uid(), view, stars: 1, type: 'loi' })) })), h6 = await goi1(phieu());
    const hs = [h1, h2, h3, h4, h5, h6].map((r) => r.m + (r.j.scope || '')).join(); check('Trần ngày: máy 20, IP 600, chung 1 000 phiếu và 3 000 mục', hs === '429day,429ip,429global,201,429global,201', hs);
    // đua nhau: bỏ khoảng cách 1 giây mỗi IP bằng IP khác nhau qua tiêu đề khai báo
    fs.writeFileSync(G + '/eduhub-cau-hinh.php', fs.readFileSync(G + '/eduhub-cau-hinh.php', 'utf8').replace("'tieu_de_ip' => ''", "'tieu_de_ip' => 'X-Thu-IP'"));
    await cho(3000);   // OPcache giữ tệp cấu hình cũ khoảng 2 giây
    xoa(); while (Date.now() % 60000 > 50000) await cho(500);
    const dua = await Promise.all(Array.from({ length: 90 }, (_, i) => goi1(phieu(), { 'X-Thu-IP': `10.0.0.${i + 1}` }))); const d2 = dua.filter((r) => r.m === 201).length, d4 = dua.filter((r) => r.m === 429 && r.j.scope === 'global').length;
    check('90 phiếu cùng lúc từ 90 IP: đúng 60 phiếu được ghi, không khóa chéo', d2 === 60 && d4 === 30 && sql('SELECT COUNT(*) FROM gop_y', 'eduhub') === '60', `${d2}/${d4} ` + JSON.stringify(dua.find((r) => r.m !== 201 && r.j.scope !== 'global') || ''));
    xoa(); const mot = phieu(); const tr = await Promise.all(Array.from({ length: 12 }, (_, i) => goi1(mot, { 'X-Thu-IP': `10.1.0.${i + 1}` })));
    check('12 lượt cùng một phiếu cùng lúc: ghi một lần, đều 201', tr.every((r) => r.m === 201) && sql('SELECT COUNT(*) FROM gop_y', 'eduhub') === '1');
    sql("DELETE FROM gop_y_han_muc; INSERT INTO gop_y_han_muc VALUES('g:all', CURDATE() - INTERVAL 5 DAY, 1, 9, 9); UPDATE gop_y SET created_at = NOW() - INTERVAL 25 MONTH;", 'eduhub'); await goi1(phieu(), { 'X-Thu-IP': '10.2.0.1' });
    check('Phiếu đầu ngày: dọn bộ đếm cũ, xóa nhận xét quá 24 tháng', sql("SELECT (SELECT COUNT(*) FROM gop_y_han_muc WHERE ngay < CURDATE() - INTERVAL 3 DAY), (SELECT GROUP_CONCAT(body ORDER BY created_at) FROM gop_y)", 'eduhub') === '0\t,Tốt');
    cfg('mk-thu'); await cho(3000); xoa();

    // trình duyệt
    b = await chromium.launch(); const ctx = await b.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const errs = [], hong = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => { if (r.url().startsWith(U) && r.status() >= 400) hong.push(r.status() + ' ' + r.url()); });
    await p.route('**/*', (r) => /^(data|blob):/.test(r.request().url()) || r.request().url().startsWith(U) ? r.continue() : r.abort());
    await p.goto(U + '/'); await p.waitForTimeout(1500);
    const tc = await p.evaluate(() => ({ v: document.getElementById('v-trang-chu') && !document.getElementById('v-trang-chu').hidden, the: [...document.querySelectorAll('#v-trang-chu a.tc-c')].map((a) => a.dataset.m), chu: document.getElementById('v-trang-chu').innerText })); check('Trang chủ: 8 thẻ phân hệ, không có Video', tc.v && tc.the.length === 8 && !tc.the.includes('video') && !/video/i.test(tc.chu), JSON.stringify(tc).slice(0, 400));
    await p.goto(U + '/#notemath'); await p.waitForTimeout(800);
    const i = await p.evaluate(() => ({ t: PHS_CONFIG.target, f: window.PHS_FRAMED, n: !!document.getElementById('webNotice'), d: document.body.innerHTML.includes('Bản minh họa</span>') }));
    check('Trang chính: đúng cấu hình, không còn chữ thử nghiệm / minh họa', i.t === 'congty' && !i.f && !i.n && !i.d, JSON.stringify(i));
    await p.evaluate(() => { const k = {}; for (const a of document.querySelectorAll('#side a[data-v]')) k[a.dataset.v] = 1; localStorage.setItem('phs.tour.seen', JSON.stringify(k)); });
    const [ch] = await Promise.all([p.waitForEvent('filechooser', { timeout: 10000 }), p.evaluate(() => document.querySelector('[data-id="media.pdf-in"]').click())]); await ch.setFiles('tests/fixtures/pdf/vi_3trang.pdf');
    const pdf = await p.waitForFunction(() => NoteMath.store.getDoc().pages.filter((x) => x.background).length === 3, null, { timeout: 15000 }).then(() => p.evaluate(() => ({ v: NM_PDF.version, w: NM_PDF.worker }))).catch(() => null);
    check('NoteMath: nhập PDF 3 trang, bộ đọc nạp từ hosting, chạy worker riêng', pdf && pdf.v.startsWith('6.') && pdf.w === 'worker', JSON.stringify(pdf));
    await p.click('#fbBtn'); const ph0 = await p.$$eval('.fb-item.open select option', (a) => a.map((y) => y.value)); check('Góp ý: danh sách phân hệ không có Video', ph0.includes('notemath') && ph0.includes('khac') && !ph0.includes('video'), ph0.join()); await p.click('[data-role="hs"]'); await p.selectOption('#fbGrade', '8'); await p.click('.fb-item.open [data-star="4"]'); await p.click('.fb-item.open [data-type="loi"]'); await p.fill('.fb-item.open .fb-text', 'Gửi từ hộp góp ý'); await cho(1600); await p.click('#fbSend'); await p.waitForTimeout(1500);
    const tu = sql("SELECT CONCAT_WS('|', role, grade, view, stars, type, body, app_version, ua_group) FROM gop_y", 'eduhub'); check('Gửi góp ý bằng hộp trên trang: phiếu nằm trong MySQL, máy không còn hàng đợi', tu === 'hs|8|notemath|4|loi|Gửi từ hộp góp ý|' + cj.version + '|chrome-desktop' && !(await p.evaluate(() => JSON.parse(localStorage.getItem('phs.fb.batches') || '[]').length)), tu);
    const vs = await p.$$eval('#side a[data-v]', (a) => a.filter((y) => !y.hidden && y.getClientRects().length).map((y) => y.dataset.v)); let mo = 0;
    for (const v of vs) { await p.goto(U + '/#' + v); await p.waitForTimeout(500); if (await p.evaluate((y) => { const e = document.getElementById('v-' + y); return !!(e && e.offsetHeight > 100); }, v)) mo++; }
    check(`Mở đủ ${vs.length} phân hệ`, vs.length === 8 && mo === 8 && !vs.includes('video'), `${mo}/${vs.length}`);
    await p.goto(U + '/#may-tinh'); await p.waitForTimeout(2500);
    const hoi = await p.evaluate(() => new Promise((o) => { const f = document.querySelector('#emuFrame'); const h = (e) => { if (e.source === f.contentWindow && e.data && e.data.bitex === 'hello') { removeEventListener('message', h); o(true); } }; addEventListener('message', h); f.contentWindow.postMessage({ bitex: 'hello', id: 'a' }, location.origin); setTimeout(() => o(false), 2000); }));
    check('Cổng BITEX trả lời tên miền đã khai báo (Gửi sang ToánPad)', hoi);
    const pr = await p.goto(U + '/rieng-tu.html'), pt = await p.innerText('main'); check('Trang quyền riêng tư: không nhắc bản thử nghiệm, góp ý không còn ghi Supabase', pr.status() === 200 && !/thử nghiệm|claude\.ai|Supabase/.test(pt));
    check('Không lỗi JavaScript, không tệp nào lỗi', errs.length === 0 && hong.length === 0, errs.concat(hong).join(' | '));
  } catch (e) { check('Chạy hết kịch bản', false, e.stack + '\n' + (fs.existsSync(T + '/ap.log') ? fs.readFileSync(T + '/ap.log', 'utf8').slice(-1500) : '')); }
  finally { if (b) await b.close(); for (const q of [ap, db]) if (q) { const x = new Promise((o) => q.on('close', o)); q.kill('SIGTERM'); await Promise.race([x, cho(8000)]); } fs.rmSync(T, { recursive: true, force: true }); }
  const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} kiểm tra đạt`); process.exit(n === results.length ? 0 : 1);
})();
