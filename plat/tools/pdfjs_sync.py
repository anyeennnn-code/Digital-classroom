#!/usr/bin/env python3
"""Chép bộ đọc PDF (pdfjs-dist, bản legacy) vào modules/nm_media/pdfjs/ – không sửa tay các tệp này.

Cách dùng (chạy trong thư mục plat):
    python3 tools/pdfjs_sync.py 6.5.438            # tải gói từ registry.npmjs.org, kiểm mã băm sha512
    python3 tools/pdfjs_sync.py 6.5.438 goi.tgz    # dùng tệp .tgz đã tải (vẫn kiểm mã băm với registry nếu có mạng)

Lấy: legacy/build/pdf.min.mjs, legacy/build/pdf.worker.min.mjs, cmaps/, standard_fonts/, wasm/ (bỏ quickjs – chỉ dùng
cho chạy JavaScript trong PDF, trang không bật), iccs/, LICENSE. Ghi nguồn, phiên bản, ngày lấy, mã băm vào NGUON.json.
"""
import base64, datetime, hashlib, io, json, os, shutil, ssl, sys, tarfile, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
DST = os.path.join(HERE, '..', 'modules', 'nm_media', 'pdfjs')
REG = 'https://registry.npmjs.org/pdfjs-dist/'
BO = ('quickjs',)  # tệp có chữ này trong tên bị bỏ


def ctx():
    for f in (os.environ.get('SSL_CERT_FILE'), os.environ.get('REQUESTS_CA_BUNDLE'), '/root/.ccr/ca-bundle.crt'):
        if f and os.path.isfile(f):
            return ssl.create_default_context(cafile=f)
    return ssl.create_default_context()


def get(url):
    with urllib.request.urlopen(url, context=ctx(), timeout=120) as r:
        return r.read()


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    ver = sys.argv[1]
    meta = None
    try:
        meta = json.loads(get(REG + ver))
    except Exception as e:  # không có mạng: chỉ dùng được với tệp .tgz đã có
        print('Không đọc được thông tin gói từ registry:', e)
    if len(sys.argv) > 2:
        data = open(sys.argv[2], 'rb').read()
    else:
        if not meta:
            sys.exit('Cần mạng tới registry.npmjs.org hoặc đường dẫn tệp .tgz.')
        data = get(meta['dist']['tarball'])
    sha = 'sha512-' + base64.b64encode(hashlib.sha512(data).digest()).decode()
    if meta:
        if meta['dist'].get('integrity') != sha:
            sys.exit('Mã băm của gói không khớp registry – dừng, không chép.')
    else:
        print('CẢNH BÁO: chưa kiểm được mã băm với registry.')
    tf = tarfile.open(fileobj=io.BytesIO(data), mode='r:gz')
    pick = {}
    for m in tf.getmembers():
        if not m.isfile():
            continue
        p = m.name.split('/', 1)[1] if '/' in m.name else m.name
        if '..' in p.split('/'):
            continue
        if any(b in p.lower() for b in BO):
            continue
        if p in ('legacy/build/pdf.min.mjs', 'legacy/build/pdf.worker.min.mjs'):
            out = os.path.basename(p)
        elif p == 'LICENSE' or p.split('/')[0] in ('cmaps', 'standard_fonts', 'wasm', 'iccs'):
            out = p
        else:
            continue
        pick[out] = tf.extractfile(m).read()
    need = ['pdf.min.mjs', 'pdf.worker.min.mjs', 'LICENSE']
    miss = [n for n in need if n not in pick]
    if miss:
        sys.exit('Gói thiếu tệp: ' + ', '.join(miss))
    shutil.rmtree(DST, ignore_errors=True)
    for out, b in pick.items():
        f = os.path.join(DST, out)
        os.makedirs(os.path.dirname(f), exist_ok=True)
        open(f, 'wb').write(b)
    info = {
        'goi': 'pdfjs-dist', 'phienBan': ver, 'nguon': REG + ver, 'integrity': sha,
        'ngayLay': datetime.date.today().isoformat(), 'banLegacy': True,
        'boQua': 'wasm/quickjs-* (chạy JavaScript trong PDF – trang không bật)',
        'soTep': len(pick), 'giayPhep': 'Apache-2.0 (LICENSE); giấy phép riêng của tệp kèm: cmaps/LICENSE, standard_fonts/LICENSE_*, wasm/LICENSE_*, iccs/LICENSE',
        'ghiChu': 'Sinh bằng tools/pdfjs_sync.py, không sửa tay.',
    }
    open(os.path.join(DST, 'NGUON.json'), 'w', encoding='utf-8').write(json.dumps(info, ensure_ascii=False, indent=1) + '\n')
    tong = sum(len(b) for b in pick.values())
    print(f'Đã chép {len(pick)} tệp ({tong/1048576:.1f} MB) vào modules/nm_media/pdfjs/')


if __name__ == '__main__':
    main()
