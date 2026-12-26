#!/usr/bin/env python3
"""Tạo phông nhúng cho PDF chữ thật của Soạn đề (F-C4): modules/de_pdf/fonts.js + modules/de_pdf/FONT-LICENSE.txt.

Lấy 4 kiểu Liberation Serif 2.x (SIL OFL 1.1, cùng số đo chữ với Times New Roman), cắt còn bảng chữ Latin, tiếng Việt,
Hy Lạp, dấu câu, mũi tên, ký hiệu toán; bỏ hinting. Bản cắt là "bản sửa đổi" theo OFL nên phải đổi tên (tên "Liberation",
"Tinos" là tên được bảo lưu): đặt tên họ phông "PHS Serif". Chạy lại khi cần thêm ký tự:

    pip install fonttools
    python3 tools/make_pdf_fonts.py [thư mục chứa LiberationSerif-*.ttf] [STIXTwoMath-Regular.ttf]

Kiểu thứ năm 's' ("PHS Symbol", từ phiên bản 129) chỉ gồm các kí hiệu toán, hóa mà Liberation Serif không có (∈ ⊥ ∥ △ ℝ ⇌ ⁺ ℃…), cắt từ
STIX Two Math 2.12 (SIL OFL 1.1, tên bảo lưu "TM Math"; github.com/google/fonts/tree/main/ofl/stixtwomath, để kèm OFL.txt cùng thư mục).
"""
import base64, hashlib, io, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

SRC = sys.argv[1] if len(sys.argv) > 1 else '/usr/share/fonts/truetype/liberation'
STIX = sys.argv[2] if len(sys.argv) > 2 else 'STIXTwoMath-Regular.ttf'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'modules', 'de_pdf')
STYLES = [('r', 'Regular', 'Regular'), ('b', 'Bold', 'Bold'), ('i', 'Italic', 'Italic'), ('bi', 'BoldItalic', 'Bold Italic')]
RANGES = [(0x20, 0x7E), (0xA0, 0x24F), (0x2B0, 0x2FF), (0x300, 0x36F), (0x370, 0x3FF), (0x1E00, 0x1EFF), (0x2000, 0x206F),
          (0x2070, 0x209F), (0x20A0, 0x20CF), (0x2100, 0x214F), (0x2150, 0x218F), (0x2190, 0x21FF), (0x2200, 0x22FF),
          (0x2300, 0x23FF), (0x25A0, 0x25FF), (0x2600, 0x26FF), (0xFB00, 0xFB06)]
NAME = 'PHS Serif'
SYM_NAME = 'PHS Symbol'
SYM_RANGES = [(0x2010, 0x206F), (0x2070, 0x209F), (0x2100, 0x214F), (0x2150, 0x218F), (0x2190, 0x21FF), (0x2200, 0x22FF), (0x2300, 0x2335), (0x23B0, 0x23B1), (0x23DC, 0x23E1),
              (0x2460, 0x2473), (0x24B6, 0x24E9), (0x25A0, 0x25FF), (0x2600, 0x266F), (0x2713, 0x2713), (0x2720, 0x2720), (0x2776, 0x277F), (0x27C2, 0x27C2), (0x27D5, 0x27EF), (0x27F0, 0x27FF), (0x2A00, 0x2AFF), (0x3003, 0x3003)]


def build(path, style_name, NAME=NAME, unis=None, note='Modified (subset, renamed "PHS Serif") for Phong Hoc So, 2026.'):
    f = TTFont(path, recalcTimestamp=False)     # chạy lại ra đúng tệp cũ
    opts = subset.Options()
    opts.hinting = False
    opts.layout_features = []          # PDF đặt từng từ theo vị trí trình duyệt đã dàn, không cần bảng GSUB/GPOS
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    opts.glyph_names = False
    opts.drop_tables += ['DSIG', 'GSUB', 'GPOS', 'GDEF', 'kern', 'MATH', 'hdmx', 'LTSH', 'VDMX', 'gasp']
    unis = unis or [c for a, b in RANGES for c in range(a, b + 1)]
    s = subset.Subsetter(opts)
    s.populate(unicodes=unis)
    s.subset(f)
    name = f['name']
    for rec in list(name.names):
        if rec.nameID in (1, 3, 4, 6, 16, 17, 21, 22):
            name.removeNames(nameID=rec.nameID)
    full = NAME + ('' if style_name == 'Regular' else ' ' + style_name)
    ps = NAME.replace(' ', '') + '-' + style_name.replace(' ', '')
    for nid, val in ((1, NAME), (2, style_name), (3, ps + ';PHS'), (4, full), (6, ps)):
        name.setName(val, nid, 3, 1, 0x409)
        name.setName(val, nid, 1, 0, 0)
    old = name.getDebugName(0) or ''
    name.setName(old + ' ' + note, 0, 3, 1, 0x409)
    buf = io.BytesIO()
    f.save(buf)
    return buf.getvalue()


def main():
    data = {}
    for k, fn, st in STYLES:
        b = build(os.path.join(SRC, 'LiberationSerif-%s.ttf' % fn), st)
        data[k] = base64.b64encode(b).decode('ascii')
        print('%-2s %-10s %7d byte' % (k, st, len(b)))
    co = set(TTFont(os.path.join(SRC, 'LiberationSerif-Regular.ttf')).getBestCmap())
    b = build(STIX, 'Regular', SYM_NAME, [c for a, z in SYM_RANGES for c in range(a, z + 1) if c not in co], 'Modified (subset, renamed "PHS Symbol") for BITEX EduHub, 2026.')
    data['s'] = base64.b64encode(b).decode('ascii')
    print('s  Symbol     %7d byte, nguồn sha256 %s' % (len(b), hashlib.sha256(open(STIX, 'rb').read()).hexdigest()))
    js = ('/* Phông nhúng cho PDF chữ thật (Soạn đề, F-C4): "PHS Serif" = bản cắt gọn, đổi tên của Liberation Serif 2.1.5\n'
          '   (Copyright (c) 2010 Google Corporation; Copyright (c) 2012 Red Hat, Inc.), SIL Open Font License 1.1 – xem FONT-LICENSE.txt.\n'
          '   Kiểu s: "PHS Symbol" = bản cắt gọn, đổi tên của STIX Two Math 2.12 (Copyright 2001-2021 The STIX Fonts Project Authors), SIL OFL 1.1.\n'
          '   Tệp do tools/make_pdf_fonts.py sinh ra, không sửa tay. */\n'
          'window.DE_PDF_FONTS=' + '{' + ','.join("%s:'%s'" % (k, data[k]) for k in ['r', 'b', 'i', 'bi', 's']) + '};\n')
    open(os.path.join(OUT, 'fonts.js'), 'w', encoding='utf8').write(js)
    lic = '/usr/share/doc/fonts-liberation2/copyright'
    text = ''
    if os.path.exists(lic):
        text = open(lic, encoding='utf8').read()
    open(os.path.join(OUT, 'FONT-LICENSE.txt'), 'w', encoding='utf8').write(
        'Phông "PHS Serif" trong fonts.js là bản cắt gọn (chỉ giữ một phần bảng chữ, bỏ hinting) và đổi tên của\n'
        'Liberation Serif 2.1.5, theo SIL Open Font License 1.1. Tên "Liberation", "Tinos" là tên được bảo lưu nên bản sửa đổi\n'
        'mang tên khác. Giấy phép và bản quyền gốc:\n\n' + text +
        '\n\n=====\n\nPhông "PHS Symbol" (kiểu s trong fonts.js) là bản cắt gọn, bỏ hinting và đổi tên của STIX Two Math 2.12\n'
        '(https://github.com/stipub/stixfonts), theo SIL Open Font License 1.1. Giấy phép và bản quyền gốc:\n\n' + open(os.path.join(os.path.dirname(os.path.abspath(STIX)), 'OFL.txt'), encoding='utf8').read())
    print('đã ghi', os.path.join(OUT, 'fonts.js'))


if __name__ == '__main__':
    main()
