"""Đóng gói bản cho máy chủ công ty (chạy trong thư mục plat): python3 tools/dong_goi_congty.py

  Dựng dist/, dist_congty/ (dich_web.py --dich congty, cấu hình dich/congty.json) rồi tạo goi/<tên>.zip gồm trang/,
  nginx/, kiem_tra.sh, HUONG-DAN.md, may-chu-gop-y/ (tham khảo), PHIEN-BAN.txt, SHA256SUMS.txt.
  Thiếu tên miền, đơn vị vận hành, đầu mối liên hệ, ngày, hoặc còn thay đổi chưa commit → tên gói có chữ NHAP.
  Cùng một commit và cấu hình cho ra cùng mã băm.
"""
import os, sys, json, subprocess, shutil, hashlib, zipfile
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
run = lambda *a: subprocess.run(a, check=True, capture_output=True, text=True).stdout.strip()
print(run(sys.executable, 'build.py').splitlines()[-1]); print(run(sys.executable, 'dich_web.py', '--dich', 'congty'))

cfg = json.load(open('dich/congty.json', encoding='utf-8'))
commit = run('git', 'rev-parse', 'HEAD'); ngay = run('git', 'show', '-s', '--format=%cd', '--date=format:%d/%m/%Y %H:%M', 'HEAD')
thieu = [t for k, t in (('origins', 'tên miền chính thức'), ('don_vi', 'đơn vị vận hành'), ('lien_he', 'đầu mối liên hệ'), ('ngay_rieng_tu', 'ngày của trang quyền riêng tư')) if not cfg.get(k)]
if run('git', 'status', '--porcelain'): thieu.append('commit (còn thay đổi chưa commit)')
ten = 'eduhub-%s-%s%s' % (cfg['version'], commit[:7], '-NHAP' if thieu else '')
goc = os.path.join('goi', ten); shutil.rmtree(goc, ignore_errors=True); os.makedirs(goc + '/nginx'); os.makedirs(goc + '/may-chu-gop-y')

shutil.copytree('dist_congty', goc + '/trang')
conf = open('dich/congty/eduhub.conf', encoding='utf-8').read()
if cfg['origins']: conf = conf.replace('TEN-MIEN', cfg['origins'][0].split('//')[1])
open(goc + '/nginx/eduhub.conf', 'w', encoding='utf-8').write(conf)
shutil.copy2('dich/congty/kiem_tra.sh', goc)
open(goc + '/HUONG-DAN.md', 'w', encoding='utf-8').write(open('dich/congty/HUONG-DAN.md', encoding='utf-8').read().replace('@TEN@', ten))
for f in ('../docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md', '../supabase/functions/feedback/logic.js', '../supabase/functions/feedback/index.ts',
          '../supabase/migrations/20261209000001_gop_y.sql', '../supabase/migrations/20261222000001_gop_y_han_muc_chung.sql'):
    shutil.copy2(f, goc + '/may-chu-gop-y')
open(goc + '/PHIEN-BAN.txt', 'w', encoding='utf-8').write('\n'.join([
    'BITEX EduHub – ' + ten, 'Phiên bản trang: ' + cfg['version'], 'Commit: ' + commit, 'Ngày commit: ' + ngay,
    'Tên miền: ' + (', '.join(cfg['origins']) or '(chưa có)'), 'Góp ý lưu tại: ' + cfg['gop_y'],
    'BẢN NHÁP, còn thiếu: ' + '; '.join(thieu) if thieu else 'Bản phát hành', '']))

ds = sorted(os.path.relpath(os.path.join(d, f), goc).replace(os.sep, '/') for d, _, fs in os.walk(goc) for f in fs)
open(goc + '/SHA256SUMS.txt', 'w', encoding='utf-8').write(''.join('%s  %s\n' % (hashlib.sha256(open(os.path.join(goc, f), 'rb').read()).hexdigest(), f) for f in ds))
z = goc + '.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as o:
    for f in ds + ['SHA256SUMS.txt']:
        i = zipfile.ZipInfo(ten + '/' + f, (2026, 1, 1, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED
        i.external_attr = (0o755 if f.endswith('.sh') else 0o644) << 16
        o.writestr(i, open(os.path.join(goc, f), 'rb').read())
print('%s: %d tệp, %.1f MB\nSHA-256: %s' % (z, len(ds) + 1, os.path.getsize(z) / 1e6, hashlib.sha256(open(z, 'rb').read()).hexdigest()))
if thieu: print('BẢN NHÁP, còn thiếu: ' + '; '.join(thieu))
