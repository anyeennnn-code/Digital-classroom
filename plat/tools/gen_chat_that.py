#!/usr/bin/env python3
"""Sinh modules/phantu/chat_that.js: danh sách chất có thật để Kiểm tra cấu trúc (chế độ Dựng) đối chiếu.

    pip install rdkit
    python3 tools/gen_chat_that.py

Nguồn: tools/chat_that.tsv – mỗi dòng: tên <TAB> tên tiếng Việt (bỏ trống nếu giống) <TAB> SMILES. Tên có hệ thống đã được đổi sang SMILES bằng OPSIN
(bộ đọc danh pháp IUPAC của Đại học Cambridge) nên tên và cấu tạo khớp nhau. Thêm chất: thêm dòng rồi chạy lại.
Lưu cấu tạo (nguyên tử nặng + số H + điện tích, liên kết không ghi bậc), không phân biệt đồng phân lập thể.
"""
import os
from rdkit import Chem
from rdkit.Chem.rdMolDescriptors import CalcMolFormula
H = os.path.dirname(os.path.abspath(__file__))
out, seen, bo = [], {}, 0
for line in open(os.path.join(H, 'chat_that.tsv'), encoding='utf-8'):
    if not line.strip() or line[0] == '#': continue
    ten, vi, smi = line.rstrip('\n').split('\t')
    m = Chem.MolFromSmiles(smi, sanitize=False); m.UpdatePropertyCache(strict=False)
    try: Chem.SanitizeMol(m)
    except Exception: pass
    m = Chem.RemoveHs(m, sanitize=False) if m.GetNumAtoms() > 1 and not all(a.GetSymbol() == 'H' for a in m.GetAtoms()) else m
    if len(Chem.GetMolFrags(m)) > 1: bo += 1; continue
    Chem.RemoveStereochemistry(m); key = Chem.MolToSmiles(m)
    if key in seen: continue
    seen[key] = ten
    at = '.'.join(a.GetSymbol() + (str(a.GetTotalNumHs()) if a.GetTotalNumHs() else '') + ('+' if a.GetFormalCharge() > 0 else '-' if a.GetFormalCharge() < 0 else '') for a in m.GetAtoms())
    # liên kết với nguyên tử đứng ngay trước (0-1, 1-2…) là mặc định nên không ghi; ghi các liên kết khác và chỗ đứt bằng !
    B = {(min(b.GetBeginAtomIdx(), b.GetEndAtomIdx()), max(b.GetBeginAtomIdx(), b.GetEndAtomIdx())) for b in m.GetBonds()}
    ex = ['%d-%d' % b for b in sorted(B) if b[1] - b[0] != 1] + ['!%d' % i for i in range(1, m.GetNumAtoms()) if (i - 1, i) not in B]
    q = Chem.GetFormalCharge(m)
    if q and 'ion' not in ten.split() and not ten.endswith(' ion'): vi = vi or 'ion ' + ten; ten += ' ion'
    out.append('|'.join([ten, vi, at, '.'.join(ex)]))
with open(os.path.join(H, '..', 'modules', 'phantu', 'chat_that.js'), 'w', encoding='utf-8') as f:
    f.write('/* Tệp sinh tự động bằng tools/gen_chat_that.py – không sửa tay. Mỗi dòng: tên|tên tiếng Việt nếu khác|nguyên tử nặng (kí hiệu, số H, điện tích)|liên kết ngoài mạch 0-1-2…; !n: nguyên tử n không nối với n−1 */\n'
            'window.PT_CHAT=`' + '\n'.join(out) + '`;\n')
print(len(out), 'chất, bỏ', bo)
