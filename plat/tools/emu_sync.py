#!/usr/bin/env python3
"""Cập nhật bản giả lập máy tính trong modules/calc/emu/<model>/ từ repo gốc.

  python3 tools/emu_sync.py fx580vnx [đường dẫn repo đã clone]

Không có đường dẫn thì clone (nông) repo ghi trong MODELS vào thư mục tạm.
Bản giả lập được đóng gói bằng build-release.js của chính repo đó (cần Node.js), rồi
chép vào modules/calc/emu/<model>/ — bỏ sw.js, _headers, robots.txt, release.json vì
trang chạy trong claude.ai, không dùng service worker và tệp cấu hình máy chủ.
Commit nguồn ghi ở modules/calc/emu/<model>/NGUON.json.

Cổng xuất dữ liệu (bridge.js của BITEX) mặc định tắt; chỉ trả lời trang có origin được khai báo lúc đóng gói:
  BITEX_EXPORT_ORIGINS='https://<origin của trang Phòng Học Số>' python3 tools/emu_sync.py fx580vnx
(build-release.js của BITEX đọc biến này; danh sách được ghi vào NGUON.json, mục exportOrigins).
"""
import json, os, shutil, subprocess, sys, tempfile

MODELS = {'fx580vnx': 'https://github.com/bitexedu/emulator580'}
SKIP = {'sw.js', '_headers', 'robots.txt', 'release.json'}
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
    with open(os.path.join(dst, 'NGUON.json'), 'w', encoding='utf-8') as fh:
        origins = (os.environ.get('BITEX_EXPORT_ORIGINS') or '').split()
        json.dump({'repo': MODELS[model], 'commit': sha, 'exportOrigins': origins}, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    shutil.rmtree(tmp, ignore_errors=True)
    print(f'Đã chép {n} tệp của {model} (commit {sha[:7]}) vào modules/calc/emu/{model}/')


main()
