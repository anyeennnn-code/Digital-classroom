#!/usr/bin/env python3
"""So câu yêu cầu cần đạt của Thí nghiệm STEM (modules/stem/yc.js) với văn bản chương trình trong References/.
Mỗi câu phải khớp nguyên văn (bỏ qua hoa thường ở chữ đầu, dấu cách, xuống dòng); “…” là chỗ lược, từng đoạn hai bên phải khớp trong cùng một tệp.
Cũng kiểm: 52 bài, mỗi bài 2 – 3 câu, có môn, có ý mở rộng; bài THCS không ghi lớp 10 – 12; nguồn cuối câu nằm trong các môn của bài.
Chạy: python3 plat/tools/doi_chieu_yc_stem.py   (cần node, pdftotext). Mã thoát 1 khi có chỗ sai."""
import json, re, subprocess, sys, unicodedata
from pathlib import Path
R = Path(__file__).resolve().parents[2]; REF = R / 'References'; ST = R / 'plat/modules/stem'
TEP = {'KHTN': 'mon-kntn', 'Vật lí': 'mon-ly', 'Hóa học': 'mon-hoa', 'Sinh học': 'mon-sinh', 'Toán': 'mon-toan', 'Công nghệ': 'cong-nghe', 'Tin học': 'tin-hoc'}
JS = "const fs=require('fs');let K;global.BENCH={yc:(k,m)=>{K=m;}};(0,eval)(fs.readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(K))"

def chuan(s):
    s = unicodedata.normalize('NFC', s).lower()
    s = re.sub(r'<[^>]+>|\\|[*_|#+]', ' ', s)
    s = re.sub(r'[–—−‑]', '-', s)
    return re.sub(r'[\s ]+', '', s)

def doc(mon):
    f = next(x for x in REF.iterdir() if TEP[mon] in x.name)
    if f.suffix == '.md': return chuan(f.read_text(encoding='utf-8'))
    # PDF có cột: đọc theo cả hai cách, bỏ số trang đứng riêng một dòng
    ra = [subprocess.run(['pdftotext', *o, str(f), '-'], capture_output=True, text=True, check=True).stdout for o in ([], ['-layout'], ['-raw'])]
    return '\n'.join(chuan(re.sub(r'(?m)^\s*\d+\s*$', '', x)) for x in ra)

def main():
    yc = json.loads(subprocess.run(['node', '-e', JS, str(ST / 'yc.js')], capture_output=True, text=True, check=True).stdout)
    cap = dict(re.findall(r"\['((?:[^'\\]|\\.)+)',[^\n]*?,'\w+','(thcs|thpt)'", (ST / 'b_stem.js').read_text(encoding='utf-8')))
    V = {m: doc(m) for m in TEP}; sai, cau = [], 0
    for ten, y in yc.items():
        mon = [k[0] for k in y['k']]
        if not (2 <= len(y['y']) <= 3 and mon and y['x']): sai.append(f'{ten}: thiếu môn, ý mở rộng hoặc không đủ 2 – 3 câu')
        if cap.get(ten) == 'thcs' and re.search(r'\b1[0-2]\b', ' '.join(mon)): sai.append(f'{ten}: bài THCS ghi lớp 10 – 12: {mon}')
        for c in y['y']:
            cau += 1; m = re.search(r' \((?:Chuyên đề |Mô đun )?(KHTN|Vật lí|Hóa học|Sinh học|Toán|Công nghệ|Tin học) (\d+)([^)]*)\)$', c)
            ng, than = (m[1], c[:m.start()]) if m else (re.match(r'\D+', mon[0])[0].strip(), c)
            if m and not any(k.startswith(ng) and re.search(rf'\b{m[2]}\b', k) for k in mon): sai.append(f'{ten}: nguồn {m[0].strip()} không có trong {mon}')
            for d in than.split('…'):
                d = chuan(d).strip('.;,:')
                if d and d not in V[ng]: sai.append(f'{ten}: không khớp {ng}: {than}'); break
    thieu = [t for t in yc if t not in cap]
    if thieu: print('Không đọc được cấp của:', thieu)
    print(*sai, sep='\n'); print(f'{len(yc)} bài, {cau} câu, {len(sai)} chỗ sai'); return 1 if sai or thieu or len(yc) != 52 else 0

if __name__ == '__main__': sys.exit(main())
