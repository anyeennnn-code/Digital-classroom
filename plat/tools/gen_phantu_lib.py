#!/usr/bin/env python3
"""Sinh tọa độ 3D cho thư viện phân tử của phân hệ Cấu trúc phân tử: modules/phantu/lib_data.js.

Chạy một lần khi soạn thư viện (trang không cần RDKit, không cần mạng):

    pip install rdkit
    python3 tools/gen_phantu_lib.py --chi khóa,khóa   # chỉ tính các mục này, mục khác giữ nguyên tọa độ đang có
    python3 tools/gen_phantu_lib.py                   # tính lại tất cả (bản RDKit khác có thể cho cấu dạng khác)

Hai cách dựng:
- 'v' (VSEPR): phân tử vô cơ nhỏ dựng thẳng từ hình học lí tưởng và độ dài liên kết tham khảo (Å),
  góc tham khảo theo SGK (H₂O 104,5°, NH₃ 107°…), vì trường lực MMFF không có tham số cho PCl₅, SF₆, BeCl₂…
- 's' (SMILES): phân tử hữu cơ nhúng 3D bằng ETKDG rồi tối ưu MMFF94 (RDKit), hạt giống cố định nên chạy lại ra cùng tọa độ.
Mỗi mục: [khóa, cách, dữ liệu]. Tọa độ làm tròn 3 chữ số, đặt tâm hình học về gốc.
"""
import json, math, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'modules', 'phantu', 'lib_data.js')

def unit(v):
    n = math.sqrt(sum(c * c for c in v)); return [c / n for c in v]

def rot_dirs(dirs):
    return [unit(d) for d in dirs]

TET = rot_dirs([[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]])

def bent(theta_deg):
    t = math.radians(theta_deg) / 2
    return [[math.sin(t), -math.cos(t), 0], [-math.sin(t), -math.cos(t), 0]]

def pyramid(theta_deg, n=3):
    # n vectơ cách đều quanh trục -y, góc giữa hai vectơ bất kì = theta
    th = math.radians(theta_deg)
    # góc với trục: cos(theta) = cos²a + sin²a·cos(2π/n)
    c = math.cos(2 * math.pi / n)
    # cos th = cos^2 a + sin^2 a * c -> cos th = c + (1-c) cos^2 a
    ca = math.sqrt((math.cos(th) - c) / (1 - c)); sa = math.sqrt(1 - ca * ca)
    return [[sa * math.cos(2 * math.pi * k / n), -ca, sa * math.sin(2 * math.pi * k / n)] for k in range(n)]

TRIG = [[math.cos(2 * math.pi * k / 3), math.sin(2 * math.pi * k / 3), 0] for k in range(3)]
TBP = [[0, 0, 1], [0, 0, -1]] + TRIG
OCT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
SQP = [[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0]]

# (tâm, [(phối tử, độ dài, bậc)], hướng, điện tích của tâm, điện tích từng phối tử)
def vsepr(center, ligs, dirs, qc=0, ql=None):
    atoms = [[center, 0.0, 0.0, 0.0, qc]]; bonds = []
    for k, (el, d, o) in enumerate(ligs):
        v = dirs[k]; q = (ql or [0] * len(ligs))[k]
        atoms.append([el, v[0] * d, v[1] * d, v[2] * d, q]); bonds.append([0, k + 1, o])
    return atoms, bonds

def diatomic(a, b, d, o):
    return [[a, -d / 2, 0, 0, 0], [b, d / 2, 0, 0, 0]], [[0, 1, o]]

V = {
    'H2': lambda: diatomic('H', 'H', 0.74, 1),
    'Cl2': lambda: diatomic('Cl', 'Cl', 1.99, 1),
    'N2': lambda: diatomic('N', 'N', 1.10, 3),
    'O2': lambda: diatomic('O', 'O', 1.21, 2),
    'HCl': lambda: diatomic('H', 'Cl', 1.27, 1),
    'H2O': lambda: vsepr('O', [('H', 0.96, 1)] * 2, bent(104.5)),
    'NH3': lambda: vsepr('N', [('H', 1.01, 1)] * 3, pyramid(107)),
    'CH4': lambda: vsepr('C', [('H', 1.09, 1)] * 4, TET),
    'NH4+': lambda: vsepr('N', [('H', 1.03, 1)] * 4, TET, qc=1),
    'CO2': lambda: vsepr('C', [('O', 1.16, 2)] * 2, [[1, 0, 0], [-1, 0, 0]]),
    'BeCl2': lambda: vsepr('Be', [('Cl', 1.80, 1)] * 2, [[1, 0, 0], [-1, 0, 0]]),
    'BF3': lambda: vsepr('B', [('F', 1.31, 1)] * 3, TRIG),
    'SO2': lambda: vsepr('S', [('O', 1.43, 2)] * 2, bent(119)),
    'CO3': lambda: vsepr('C', [('O', 1.29, 2), ('O', 1.29, 1), ('O', 1.29, 1)], TRIG, ql=[0, -1, -1]),
    'PCl5': lambda: vsepr('P', [('Cl', 2.14, 1)] * 2 + [('Cl', 2.04, 1)] * 3, TBP),
    'SF6': lambda: vsepr('S', [('F', 1.56, 1)] * 6, OCT),
    'H2S': lambda: vsepr('S', [('H', 1.34, 1)] * 2, bent(92.1)),
    'HCN': lambda: ([['H', -1.07, 0, 0, 0], ['C', 0, 0, 0, 0], ['N', 1.16, 0, 0, 0]], [[0, 1, 1], [1, 2, 3]]),
    # acetylene dựng thẳng tuyệt đối (trường lực cho 179,9°); độ dài thực nghiệm C–H 1,06 Å, C≡C 1,20 Å
    'C2H2': lambda: ([['C', -0.6, 0, 0, 0], ['C', 0.6, 0, 0, 0], ['H', -1.66, 0, 0, 0], ['H', 1.66, 0, 0, 0]], [[0, 1, 3], [0, 2, 1], [1, 3, 1]]),
    'XeF4': lambda: vsepr('Xe', [('F', 1.95, 1)] * 4, SQP),
}

S = {
    'C2H6': 'CC', 'C2H4': 'C=C',
    'C3H8': 'CCC', 'C4H10_n': 'CCCC', 'C4H10_i': 'CC(C)C',
    'but2en_cis': 'C/C=C\\C', 'but2en_trans': 'C/C=C/C', 'but1en': 'C=CCC',
    'dce_cis': 'Cl/C=C\\Cl', 'dce_trans': 'Cl/C=C/Cl',
    'benzene': 'c1ccccc1', 'toluene': 'Cc1ccccc1',
    'methanol': 'CO', 'ethanol': 'CCO', 'dme': 'COC', 'glycerol': 'OCC(O)CO', 'phenol': 'Oc1ccccc1',
    'methanal': 'C=O', 'ethanal': 'CC=O', 'acetone': 'CC(C)=O', 'formic': 'OC=O', 'acetic': 'CC(=O)O',
    'etoac': 'CCOC(C)=O', 'methylamine': 'CN', 'aniline': 'Nc1ccccc1', 'glycine': 'NCC(=O)O',
    'glucose_open': 'OC[C@@H](O)[C@@H](O)[C@H](O)[C@@H](O)C=O',
    'glucose_a': 'OC[C@H]1O[C@H](O)[C@H](O)[C@@H](O)[C@@H]1O',
    'glucose_b': 'OC[C@H]1O[C@@H](O)[C@H](O)[C@@H](O)[C@@H]1O',
    'fructose_open': 'OCC(=O)[C@@H](O)[C@H](O)[C@H](O)CO',
    # D-fructofuranose: vòng 5 cạnh do nhóm −OH ở C5 cộng vào nhóm C=O ở C2; α, β khác nhau ở vị trí nhóm −OH trên C2
    'fructose_a': 'OC[C@H]1O[C@@](O)(CO)[C@@H](O)[C@@H]1O',
    'fructose_b': 'OC[C@H]1O[C@](O)(CO)[C@@H](O)[C@@H]1O',
    'cyclohexane': 'C1CCCCC1',
    'vinyl_chloride': 'C=CCl', 'styrene': 'C=Cc1ccccc1',
}

def from_smiles(smi):
    from rdkit import Chem
    from rdkit.Chem import AllChem
    m = Chem.AddHs(Chem.MolFromSmiles(smi))
    p = AllChem.ETKDGv3(); p.randomSeed = 20261124
    if AllChem.EmbedMolecule(m, p) != 0: raise RuntimeError('không nhúng được ' + smi)
    AllChem.MMFFOptimizeMolecule(m, maxIters=2000)
    if 'c' in smi:
        Chem.Kekulize(m, clearAromaticFlags=True)
    conf = m.GetConformer()
    atoms = [[a.GetSymbol(), *list(conf.GetAtomPosition(a.GetIdx())), a.GetFormalCharge()] for a in m.GetAtoms()]
    bonds = [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), int(round(b.GetBondTypeAsDouble()))] for b in m.GetBonds()]
    return atoms, bonds

def center(atoms):
    n = len(atoms); c = [sum(a[i] for a in atoms) / n for i in (1, 2, 3)]
    return [[a[0], round(a[1] - c[0], 3) + 0.0, round(a[2] - c[1], 3) + 0.0, round(a[3] - c[2], 3) + 0.0, a[4]] for a in atoms]

def main():
    chi = set(sys.argv[sys.argv.index('--chi') + 1].split(',')) if '--chi' in sys.argv else None
    cu = {}
    if chi:
        for ln in open(OUT, encoding='utf-8'):
            r = re.match(r' ("[^"]+"):(\{.*\}),$', ln)
            if r: cu[json.loads(r.group(1))] = r.group(2)
    out = {}
    for k, f in V.items():
        if chi and k not in chi: continue
        a, b = f(); out[k] = {'a': center(a), 'b': b}
    for k, smi in S.items():
        if chi and k not in chi: continue
        a, b = from_smiles(smi); out[k] = {'a': center(a), 'b': b}
    def row(a):
        s = '["%s",%s,%s,%s' % (a[0], fmt(a[1]), fmt(a[2]), fmt(a[3]))
        return s + (',%d]' % a[4] if a[4] else ']')
    lines = ['/* Tệp sinh tự động bằng tools/gen_phantu_lib.py – không sửa tay. Tọa độ Å; nguyên tử [nguyên tố, x, y, z, (điện tích)], liên kết [a, b, bậc]. */',
             'window.PT_LIBDATA={']
    for k in [*V, *S]:
        if k not in out:
            lines.append(' %s:%s,' % (json.dumps(k), cu[k])); continue
        v = out[k]
        lines.append(' %s:{a:[%s],b:%s},' % (json.dumps(k), ','.join(row(a) for a in v['a']), json.dumps(v['b'], separators=(',', ':'))))
    lines.append('};')
    with open(OUT, 'w', encoding='utf-8') as fh: fh.write('\n'.join(lines) + '\n')
    print('Đã ghi', os.path.relpath(OUT), len(lines) - 3, 'phân tử, tính mới', len(out))

def fmt(x):
    s = ('%.3f' % x).rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s

if __name__ == '__main__':
    main()
