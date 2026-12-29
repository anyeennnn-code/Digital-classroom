#!/usr/bin/env python3
"""So câu yêu cầu cần đạt của Thí nghiệm STEM (modules/stem/yc.js) với văn bản chương trình trong References/.
Mỗi câu phải khớp nguyên văn (bỏ qua hoa thường ở chữ đầu, dấu cách, xuống dòng); “…” là chỗ lược, từng đoạn hai bên phải khớp trong cùng một tệp.
Cũng kiểm: 52 bài, mỗi bài 2 – 3 câu, có môn, có ý mở rộng; bài THCS không ghi lớp 10 – 12; nguồn cuối câu nằm trong các môn của bài; chủ đề ghi sau nguồn có trong văn bản của môn đó và một câu chỉ thuộc một chủ đề.
Chạy: python3 plat/tools/doi_chieu_yc_stem.py   (cần node, pdftotext). Mã thoát 1 khi có chỗ sai."""
import json, re, subprocess, sys, unicodedata
from pathlib import Path
R = Path(__file__).resolve().parents[2]; REF = R / 'References'; ST = R / 'plat/modules/stem'
TEP = {'KHTN': 'mon-kntn|Khoa hoc tu nhien', 'Vật lí': 'mon-ly', 'Hóa học': 'mon-hoa', 'Sinh học': 'mon-sinh', 'Toán': 'mon-toan', 'Công nghệ': 'cong-nghe', 'Tin học': 'tin-hoc'}
JS = "const fs=require('fs');let K;global.BENCH={yc:(k,m)=>{K=m;}};(0,eval)(fs.readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(K))"

def chuan(s):
    s = unicodedata.normalize('NFC', s).lower()
    s = re.sub(r'<[^>]+>|\\|[*_|#+]', ' ', s)
    s = re.sub(r'[–—−‑]', '-', s)
    return re.sub(r'[\s ]+', '', s)

def doc(mon):
    ra = []
    for f in sorted(x for x in REF.iterdir() if re.search(TEP[mon], x.name)): # một môn có thể có cả bản .md và .pdf
        if f.suffix == '.md': ra.append(chuan(f.read_text(encoding='utf-8'))); continue
        # PDF có cột: đọc theo cả ba cách, bỏ số trang đứng riêng một dòng
        ra += [chuan(re.sub(r'(?m)^\s*\d+\s*$', '', subprocess.run(['pdftotext', *o, str(f), '-'], capture_output=True, text=True, check=True).stdout)) for o in ([], ['-layout'], ['-raw'])]
    return '\n'.join(ra)

def chu_de(d, v):
    # tên chủ đề ở cột hẹp có thể bị ngắt dòng xen với cột bên: khớp cả cụm, hoặc từng nửa
    c = chuan(d); return c in v or any(c[:i] in v and c[i:] in v for i in range(4, len(c) - 3))

def main():
    yc = json.loads(subprocess.run(['node', '-e', JS, str(ST / 'yc.js')], capture_output=True, text=True, check=True).stdout)
    cap = dict(re.findall(r"\['((?:[^'\\]|\\.)+)',[^\n]*?,'\w+','(thcs|thpt)'", (ST / 'b_stem.js').read_text(encoding='utf-8')))
    V = {m: doc(m) for m in TEP}; sai, cau, CD = [], 0, {}
    for ten, y in yc.items():
        mon = [k[0] for k in y['k']]
        if not (2 <= len(y['y']) <= 3 and mon and y['x']): sai.append(f'{ten}: thiếu môn, ý mở rộng hoặc không đủ 2 – 3 câu')
        if cap.get(ten) == 'thcs' and re.search(r'\b1[0-2]\b', ' '.join(mon)): sai.append(f'{ten}: bài THCS ghi lớp 10 – 12: {mon}')
        for c in y['y']:
            cau += 1; m = re.search(r' \((?:Chuyên đề |Mô đun )?(KHTN|Vật lí|Hóa học|Sinh học|Toán|Công nghệ|Tin học) (\d+)([^()–]*?) – (.+)\)$', c)
            if not m: sai.append(f'{ten}: thiếu nguồn và chủ đề: {c}'); continue
            ng, than = m[1], c[:m.start()]
            if not all(chuan(w) in V[ng] for w in re.findall(r'\w+', m[4])) or not chu_de(m[4], V[ng]): sai.append(f'{ten}: chủ đề “{m[4]}” không có trong {ng}')
            if CD.setdefault((than, m[1], m[2]), m[4]) != m[4]: sai.append(f'{ten}: một câu ghi hai chủ đề: {than}')
            if not any(k.startswith(ng) and re.search(rf'\b{m[2]}\b', k) for k in mon): sai.append(f'{ten}: nguồn {m[0].strip()} không có trong {mon}')
            for d in than.split('…'):
                d = chuan(d).strip('.;,:')
                if d and d not in V[ng]: sai.append(f'{ten}: không khớp {ng}: {than}'); break
    thieu = [t for t in yc if t not in cap]
    if thieu: print('Không đọc được cấp của:', thieu)
    print(*sai, sep='\n'); print(f'{len(yc)} bài, {cau} câu, {len(sai)} chỗ sai'); return 1 if sai or thieu or len(yc) != 52 else 0

if __name__ == '__main__': sys.exit(main())
