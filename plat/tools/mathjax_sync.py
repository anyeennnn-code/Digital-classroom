#!/usr/bin/env python3
"""Chép bộ vẽ công thức MathJax (es5/tex-svg-full.js) vào modules/de_math/mathjax/ – không sửa tay các tệp này.

Cách dùng (chạy trong thư mục plat):
    python3 tools/mathjax_sync.py 3.2.2            # tải gói từ registry.npmjs.org, kiểm mã băm sha512
    python3 tools/mathjax_sync.py 3.2.2 goi.tgz    # dùng tệp .tgz đã tải (vẫn kiểm mã băm với registry nếu có mạng)

Soạn đề và NoteMath nạp tệp này từ chính máy chủ của trang; không có mới lùi về cdnjs (cùng phiên bản – đổi phiên bản thì sửa cả
MJ_URL trong de_math/math.js, nm_formula/index.js). Bản tex-svg-full gói đủ phần mở rộng của TeX và nét chữ SVG trong một tệp.
"""
import datetime, base64, hashlib, io, json, os, shutil, sys, tarfile
from pdfjs_sync import get

HERE = os.path.dirname(os.path.abspath(__file__))
DST = os.path.join(HERE, '..', 'modules', 'de_math', 'mathjax')
REG = 'https://registry.npmjs.org/mathjax/'
LAY = {'es5/tex-svg-full.js': 'tex-svg-full.js', 'LICENSE': 'LICENSE'}


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    ver, meta = sys.argv[1], None
    try:
        meta = json.loads(get(REG + ver))
    except Exception as e:  # không có mạng: chỉ dùng được với tệp .tgz đã có
        print('Không đọc được thông tin gói từ registry:', e)
    if len(sys.argv) > 2:
        data = open(sys.argv[2], 'rb').read()
    elif meta:
        data = get(meta['dist']['tarball'])
    else:
        sys.exit('Cần mạng tới registry.npmjs.org hoặc đường dẫn tệp .tgz.')
    sha = 'sha512-' + base64.b64encode(hashlib.sha512(data).digest()).decode()
    if meta and meta['dist'].get('integrity') != sha:
        sys.exit('Mã băm của gói không khớp registry – dừng, không chép.')
    if not meta:
        print('CẢNH BÁO: chưa kiểm được mã băm với registry.')
    tf = tarfile.open(fileobj=io.BytesIO(data), mode='r:gz')
    pick = {ra: tf.extractfile('package/' + vao).read() for vao, ra in LAY.items()}
    shutil.rmtree(DST, ignore_errors=True)
    os.makedirs(DST)
    for ra, b in pick.items():
        open(os.path.join(DST, ra), 'wb').write(b)
    info = {
        'goi': 'mathjax', 'phienBan': ver, 'nguon': REG + ver, 'integrity': sha, 'ngayLay': datetime.date.today().isoformat(),
        'sha256': {ra: hashlib.sha256(b).hexdigest() for ra, b in pick.items()}, 'giayPhep': 'Apache-2.0 (LICENSE)', 'ghiChu': 'Sinh bằng tools/mathjax_sync.py, không sửa tay.',
    }
    open(os.path.join(DST, 'NGUON.json'), 'w', encoding='utf-8').write(json.dumps(info, ensure_ascii=False, indent=1) + '\n')
    print(f'Đã chép {len(pick)} tệp ({sum(map(len, pick.values()))/1048576:.1f} MB) vào modules/de_math/mathjax/')


if __name__ == '__main__':
    main()
