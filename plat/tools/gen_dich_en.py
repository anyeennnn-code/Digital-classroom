r"""Sinh modules/dich_en/en.js từ tệp bản dịch modules/dich_en/dich.tsv (mỗi dòng: câu tiếng Việt<TAB>English).
Câu có số: số trong câu tiếng Việt thành nhóm ([−+\d.,]+) nếu bản tiếng Anh giữ đúng các số đó theo thứ tự, để câu số liệu thay đổi vẫn dịch được (I18N.addP).
Chạy trong plat: python3 tools/gen_dich_en.py"""
import re, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
NUM = re.compile(r'\d+(?:[.,]\d+)*')
rows = []
for line in open('modules/dich_en/dich.tsv', encoding='utf-8'):
    line = line.rstrip('\n')
    if not line or line.startswith('#') or '\t' not in line: continue
    vi, en = line.split('\t', 1); rows.append((vi.strip(), en.strip()))
plain, pats = {}, []
for vi, en in rows:
    toks = list(NUM.finditer(vi)); out = None
    if toks:
        tpl, pos, ok = '', 0, True
        for i, t in enumerate(toks):
            j = en.find(t.group(), pos)
            if j < 0: ok = False; break
            tpl += en[pos:j].replace('$', '$$') + '$' + str(i + 1); pos = j + len(t.group())
        if ok and len(toks) <= 9:
            tpl += en[pos:].replace('$', '$$'); src, last = '^', 0
            for t in toks: src += re.escape(vi[last:t.start()]) + r'([−+\d.,]+)'; last = t.end()
            src += re.escape(vi[last:]) + '$'
            out = (src.replace('/', '\\/'), tpl)
    plain[vi] = en
    if out: pats.append(out)
js = ['/* Bản dịch tiếng Anh bổ sung (phiên bản 115) – SINH TỰ ĐỘNG bằng tools/gen_dich_en.py từ dich.tsv, không sửa tay tệp này. */',
      'I18N.add(' + json.dumps(plain, ensure_ascii=False, indent=0) + ');',
      'I18N.addP([']
for s, t in pats: js.append('  [/' + s + '/, ' + json.dumps(t, ensure_ascii=False) + '],')
js.append(']);')
open('modules/dich_en/en.js', 'w', encoding='utf-8').write('\n'.join(js) + '\n')
print('câu:', len(plain), 'mẫu có số:', len(pats))
