#!/usr/bin/env python3
"""Sinh modules/phantu/bang_th.js: bảng tuần hoàn 118 nguyên tố của phân hệ Cấu trúc phân tử.

    pip install mendeleev
    python3 tools/gen_bang_th.py

Nguồn số liệu: gói mendeleev (nguyên tử khối theo IUPAC, độ âm điện Pauling, bán kính cộng hóa trị Cordero 2008, bán kính van der Waals Alvarez 2013).
Nguyên tố chưa có bán kính cộng hóa trị (Z > 96) chỉ xem thông tin, không dùng để dựng. Cột của tệp sinh ra ghi ở dòng đầu bang_th.js.
"""
import json, os, re
from mendeleev import get_all_elements

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'modules', 'phantu', 'bang_th.js')
LOAI = {'Alkali metals': 'k', 'Alkaline earth metals': 'kt', 'Transition metals': 'ct', 'Lanthanides': 'la', 'Actinides': 'ac', 'Poor metals': 'kl',
        'Metalloids': 'ak', 'Nonmetals': 'pk', 'Halogens': 'ha', 'Noble gases': 'kh'}
AB = {1: 'IA', 2: 'IIA', 3: 'IIIB', 4: 'IVB', 5: 'VB', 6: 'VIB', 7: 'VIIB', 8: 'VIIIB', 9: 'VIIIB', 10: 'VIIIB', 11: 'IB', 12: 'IIB', 13: 'IIIA', 14: 'IVA', 15: 'VA', 16: 'VIA', 17: 'VIIA', 18: 'VIIIA'}

TEN = {'Al': 'aluminium', 'Cs': 'caesium'}         # cách viết IUPAC
SUA_LOAI = {'Lu': 'la', 'Lr': 'ac', 'Po': 'kl'}
RAN = {'C', 'P', 'S', 'Se', 'Sn', 'Fr'}              # nhiều dạng thù hình hoặc số liệu ước tính: đều là chất rắn ở 25 °C
# số oxi hóa thường gặp trong chương trình phổ thông, bổ sung cho dữ liệu gốc
OXI = {'C': [-4, 2, 4], 'N': [-3, 1, 2, 3, 4, 5], 'O': [-2, -1], 'Cu': [1, 2], 'Au': [1, 3], 'Cr': [2, 3, 6], 'Re': [4, 7], 'Os': [4, 8], 'P': [-3, 3, 5]}

def the(e):
    if e.symbol in RAN: return 'r'
    if e.atomic_number > 99: return ''            # chưa đủ mẫu để đo
    t = 298.15; mp, bp = e.melting_point, e.boiling_point
    if e.symbol == 'He': return 'k'
    if isinstance(mp, dict): mp = min(mp.values())
    if bp and bp < t: return 'k'
    if mp and mp < t: return 'l'
    return 'r' if mp else ''

rows = []
for e in sorted(get_all_elements(), key=lambda x: x.atomic_number):
    g = e.group_id
    m = e.atomic_weight
    mass = '[%d]' % round(m) if e.is_radioactive and e.symbol not in ('Bi', 'Th', 'Pa', 'U') else round(m, 3)
    ox = OXI.get(e.symbol) or ([o for o in e.oxistates if o] if e.oxistates else [])
    rc = round(e.covalent_radius_cordero / 100, 2) if e.covalent_radius_cordero else 0
    rv = round(e.vdw_radius_alvarez / 100, 2) if e.vdw_radius_alvarez else 0
    rows.append([e.atomic_number, e.symbol, TEN.get(e.symbol, e.name.lower()), mass, re.sub(r'(\d[spdf])(?= |$)', r'\g<1>1', e.econf), e.en_pauling or 0, ox, SUA_LOAI.get(e.symbol) or LOAI.get(e.series, ''), g or 0, e.period, AB.get(g, ''), the(e), rc, rv, (e.jmol_color or '#CCCCCC').upper()])
with open(OUT, 'w', encoding='utf-8') as f:
    f.write('/* Tệp sinh tự động bằng tools/gen_bang_th.py – không sửa tay. Cột: Z, kí hiệu, tên tiếng Anh (IUPAC), nguyên tử khối ([số khối] với nguyên tố phóng xạ), cấu hình electron,\n'
            '   độ âm điện Pauling (0: chưa có), số oxi hóa thường gặp, loại, cột 1–18 (0: họ f), chu kì, nhóm A / B, thể ở 25 °C (r, l, k), bán kính cộng hóa trị (Å), bán kính van der Waals (Å), màu */\n'
            'window.PT_BTH=[\n' + ',\n'.join(' ' + json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows) + '\n];\n')
print(len(rows))
