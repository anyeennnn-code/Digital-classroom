#!/usr/bin/env python3
"""Cập nhật bản giả lập máy tính trong modules/calc/emu/<model>/ từ repo gốc.

  python3 tools/emu_sync.py fx580vnx|fx880plus [đường dẫn repo đã clone]

Không có đường dẫn thì clone (nông) repo ghi trong MODELS vào thư mục tạm.
Bản giả lập được đóng gói bằng build-release.js của chính repo đó (cần Node.js), rồi
chép vào modules/calc/emu/<model>/ — bỏ sw.js, _headers, robots.txt, release.json vì
trang chạy trong claude.ai, không dùng service worker và tệp cấu hình máy chủ.
Commit nguồn ghi ở modules/calc/emu/<model>/NGUON.json.

Cổng xuất dữ liệu (bridge.js của BITEX) mặc định tắt; chỉ trả lời trang có origin được khai báo lúc đóng gói:
  BITEX_EXPORT_ORIGINS='https://<origin của trang Phòng Học Số>' python3 tools/emu_sync.py fx580vnx
(build-release.js của BITEX đọc biến này; danh sách được ghi vào NGUON.json, mục exportOrigins).

fx880plus (repo bitexedu/emulator880PLUS) không có bước đóng gói: chép thẳng thư mục web/ của repo
và điền BITEX_EXPORT_ORIGINS vào thẻ <meta name="bitex-export-origins"> của index.html.
"""
import json, os, shutil, subprocess, sys, tempfile

MODELS = {'fx580vnx': 'https://github.com/bitexedu/emulator580',
          'fx880plus': 'https://github.com/bitexedu/emulator880PLUS'}
# Cách lấy tệp: 'release' = node build-release.js; 'web' = chép thư mục web/ rồi điền origin vào thẻ meta.
PACK = {'fx580vnx': 'release', 'fx880plus': 'web'}
SKIP = {'sw.js', '_headers', 'robots.txt', 'release.json', 'feedback-success.html'}
HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in MODELS:
        sys.exit('Dùng: python3 tools/emu_sync.py <' + '|'.join(MODELS) + '> [đường dẫn repo]')
    model = sys.argv[1]
    tmp = tempfile.mkdtemp(prefix='emu_')
    src = sys.argv[2] if len(sys.argv) > 2 else os.path.join(tmp, 'repo')
    if len(sys.argv) <= 2:
        subprocess.run(['git', 'clone', '--depth', '1', MODELS[model], src], check=True)
    sha = subprocess.run(['git', '-C', src, 'rev-parse', 'HEAD'], check=True, capture_output=True, text=True).stdout.strip()
    origins = (os.environ.get('BITEX_EXPORT_ORIGINS') or '').split()
    if PACK[model] == 'web':
        out = os.path.join(src, 'web')
    else:
        out = os.path.join(tmp, 'out')
        subprocess.run(['node', 'build-release.js', out], cwd=src, check=True)
    dst = os.path.join(HERE, '..', 'modules', 'calc', 'emu', model)
    if os.path.isdir(dst):
        shutil.rmtree(dst)
    n = 0
    for root, _, files in os.walk(out):
        for f in files:
            rel = os.path.relpath(os.path.join(root, f), out).replace(os.sep, '/')
            if rel in SKIP:
                continue
            os.makedirs(os.path.dirname(os.path.join(dst, rel)), exist_ok=True)
            shutil.copyfile(os.path.join(root, f), os.path.join(dst, rel))
            n += 1
    if PACK[model] == 'web':
        idx = os.path.join(dst, 'index.html')
        html = open(idx, encoding='utf-8').read()
        tag = '<meta name="bitex-export-origins" content="">'
        if tag not in html:
            sys.exit('Không tìm thấy thẻ meta bitex-export-origins trống trong index.html')
        attr = ' '.join(origins).replace('&', '&amp;').replace('"', '&quot;')
        html = html.replace(tag, '<meta name="bitex-export-origins" content="' + attr + '">')
        with open(idx, 'w', encoding='utf-8') as fh:
            fh.write(html)
    with open(os.path.join(dst, 'NGUON.json'), 'w', encoding='utf-8') as fh:
        json.dump({'repo': MODELS[model], 'commit': sha, 'exportOrigins': origins}, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    shutil.rmtree(tmp, ignore_errors=True)
    print(f'Đã chép {n} tệp của {model} (commit {sha[:7]}) vào modules/calc/emu/{model}/')


main()
