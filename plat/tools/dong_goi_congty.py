"""Đóng gói bản cho hosting công ty (public_html + MySQL) (chạy trong thư mục plat): python3 tools/dong_goi_congty.py

  Dựng dist/, dist_congty/ (dich_web.py --dich congty, cấu hình dich/congty.json) rồi tạo goi/<tên>.zip gồm public_html/
  (trang, .htaccess, api/feedback.php), csdl/, eduhub-cau-hinh.mau.php, kiem_tra.sh, HUONG-DAN.md, PHIEN-BAN.txt, SHA256SUMS.txt.
  Thiếu tên miền, đơn vị vận hành, đầu mối liên hệ, ngày, hoặc còn thay đổi chưa commit → tên gói có chữ CHUA-DU.
  Cùng một commit và cấu hình cho ra cùng mã băm.
"""
import os, sys, json, subprocess, shutil, hashlib, zipfile
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
run = lambda *a: subprocess.run(a, check=True, capture_output=True, text=True).stdout.strip()
cfg = json.load(open('dich/congty.json', encoding='utf-8')); bo = cfg.get('bo_module', [])
print(run(sys.executable, 'build.py', *(['--bo', ','.join(bo)] if bo else [])).splitlines()[-1]); print(run(sys.executable, 'dich_web.py', '--dich', 'congty'))
if bo: run(sys.executable, 'build.py')   # trả dist/ về bản đủ module cho kiểm thử, bản web

commit = run('git', 'rev-parse', 'HEAD'); ngay = run('git', 'show', '-s', '--format=%cd', '--date=format:%d/%m/%Y %H:%M', 'HEAD')
thieu = [t for k, t in (('origins', 'tên miền chính thức'), ('don_vi', 'đơn vị vận hành'), ('lien_he', 'đầu mối liên hệ'), ('ngay_rieng_tu', 'ngày của trang quyền riêng tư')) if not cfg.get(k)]
if run('git', 'status', '--porcelain'): thieu.append('commit (còn thay đổi chưa commit)')
ten = 'eduhub-%s-%s%s' % (cfg['version'], commit[:7], '-CHUA-DU' if thieu else '')
goc = os.path.join('goi', ten); shutil.rmtree(goc, ignore_errors=True)

shutil.copytree('dist_congty', goc + '/public_html')
shutil.copytree('dich/congty/public_html', goc + '/public_html', dirs_exist_ok=True)
shutil.copytree('dich/congty/csdl', goc + '/csdl')
for f in ('kiem_tra.sh', 'eduhub-cau-hinh.mau.php'): shutil.copy2('dich/congty/' + f, goc)
mien = cfg['origins'][0].split('//')[1] if cfg['origins'] else 'TEN-MIEN'
open(goc + '/HUONG-DAN.md', 'w', encoding='utf-8').write(open('dich/congty/HUONG-DAN.md', encoding='utf-8').read().replace('@MIEN@', mien))
open(goc + '/PHIEN-BAN.txt', 'w', encoding='utf-8').write('\n'.join([
    'BITEX EduHub – ' + ten, 'Phiên bản trang: ' + cfg['version'], 'Commit: ' + commit, 'Ngày commit: ' + ngay,
    'Tên miền: ' + (', '.join(cfg['origins']) or '(chưa có)'), 'Góp ý lưu tại: ' + cfg['gop_y'], 'Không gồm phân hệ: ' + (', '.join(bo) or '(đủ)'),
    'CHƯA ĐỦ, còn thiếu: ' + '; '.join(thieu) if thieu else 'Bản phát hành', '']))

ds = sorted(os.path.relpath(os.path.join(d, f), goc).replace(os.sep, '/') for d, _, fs in os.walk(goc) for f in fs)
open(goc + '/SHA256SUMS.txt', 'w', encoding='utf-8').write(''.join('%s  %s\n' % (hashlib.sha256(open(os.path.join(goc, f), 'rb').read()).hexdigest(), f) for f in ds))
z = goc + '.zip'; gio = tuple(map(int, run('git', 'show', '-s', '--format=%cd', '--date=format:%Y %m %d %H %M %S', 'HEAD').split()))
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as o:
    for f in ds + ['SHA256SUMS.txt']:
        i = zipfile.ZipInfo(f, gio); i.compress_type = zipfile.ZIP_DEFLATED   # giờ tệp theo commit: máy chủ dựa vào giờ và cỡ tệp để báo trình duyệt có bản mới
        i.external_attr = (0o755 if f.endswith('.sh') else 0o644) << 16
        o.writestr(i, open(os.path.join(goc, f), 'rb').read())
print('%s: %d tệp, %.1f MB\nSHA-256: %s' % (z, len(ds) + 1, os.path.getsize(z) / 1e6, hashlib.sha256(open(z, 'rb').read()).hexdigest()))
if thieu: print('CHƯA ĐỦ, còn thiếu: ' + '; '.join(thieu))
