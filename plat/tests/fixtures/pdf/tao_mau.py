#!/usr/bin/env python3
"""Sinh tệp PDF mẫu cho tests/t_pdfjs.js (BM-1, van-hanh/SPEC-PDFJS-GOPY.md mục 2.6).

Chạy trong thư mục plat:  python3 tests/fixtures/pdf/tao_mau.py
Cần: pip install fpdf2 pillow; phông DejaVu Sans (gói fonts-dejavu). Tệp sinh ra được lưu vào repo để kiểm thử không cần Python.
5 tệp mẫu của IT (hợp lệ, nhiều trang, bị cắt, không phải PDF, vượt 20 MiB) đọc thẳng ở van-hanh/CVE-2024-4367-test/.
Tệp PoC CVE-2024-4367 không lưu ở đây: t_pdfjs.js tự dựng lúc chạy.
"""
import io, os, zlib
from fpdf import FPDF
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def out(name, data):
    open(os.path.join(HERE, name), 'wb').write(data)
    print(name, len(data), 'byte')


def raw_pdf(pages, extra=()):
    """pages: danh sách (rộng, cao, nội dung trang bytes, tài nguyên bytes). extra: đối tượng thêm (bytes), đánh số sau trang."""
    objs = [b'<< /Type /Catalog /Pages 2 0 R >>', None]
    kids = []
    for (w, h, content, res) in pages:
        cid = len(objs) + 2
        objs.append(b'<< /Length %d >>\nstream\n' % len(content) + content + b'\nendstream')
        pid = len(objs) + 1
        objs.append(b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %g %g] /Contents %d 0 R /Resources %s >>' % (w, h, cid, res))
        kids.append(pid)
    objs.extend(extra)
    objs[1] = b'<< /Type /Pages /Kids [' + b' '.join(b'%d 0 R' % k for k in kids) + b'] /Count %d >>' % len(kids)
    buf = io.BytesIO(); buf.write(b'%PDF-1.7\n%\xe2\xe3\xcf\xd3\n'); offs = []
    for i, o in enumerate(objs, 1):
        offs.append(buf.tell()); buf.write(b'%d 0 obj\n' % i + o + b'\nendobj\n')
    x = buf.tell()
    buf.write(b'xref\n0 %d\n0000000000 65535 f \n' % (len(objs) + 1))
    for o in offs: buf.write(b'%010d 00000 n \n' % o)
    buf.write(b'trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n' % (len(objs) + 1, x))
    return buf.getvalue()


HELV = b'<< /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >>'


def vi_3trang():
    p = FPDF(format='A4'); p.add_font('DejaVu', '', FONT); p.set_font('DejaVu', size=28)
    for i in range(1, 4):
        p.add_page(); p.set_fill_color(30, 90, 200); p.rect(20, 20, 170, 40, 'F')
        p.set_xy(20, 80); p.multi_cell(170, 14, f'Trang {i}: Đề kiểm tra Toán – phương trình bậc hai, hàm số, xác suất.')
    out('vi_3trang.pdf', bytes(p.output()))


def mat_khau():
    p = FPDF(); p.add_page(); p.set_font('helvetica', size=20); p.cell(0, 20, 'Protected')
    p.set_encryption(owner_password='chu', user_password='1234')
    out('mat_khau.pdf', bytes(p.output()))


def nhieu_trang(n=90):
    pages = [(595, 842, b'BT /F1 48 Tf 60 700 Td (Trang %d) Tj ET 0 0 1 rg 60 100 300 200 re f' % i, HELV) for i in range(1, n + 1)]
    out('90trang.pdf', raw_pdf(pages))


def trang_dai():
    # trang rộng 20 pt, cao 1 000 pt (tỉ lệ 1 : 50)
    out('trang_dai.pdf', raw_pdf([(20, 1000, b'1 0 0 rg 0 0 20 1000 re f', b'<< >>')]))


def jpx():
    im = Image.new('RGB', (200, 150), (255, 255, 255)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 99, 149], fill=(220, 30, 30)); d.rectangle([100, 0, 199, 149], fill=(30, 60, 220))
    b = io.BytesIO(); im.save(b, 'JPEG2000'); j = b.getvalue()
    img = b'<< /Type /XObject /Subtype /Image /Width 200 /Height 150 /Filter /JPXDecode /Length %d >>\nstream\n' % len(j) + j + b'\nendstream'
    # đối tượng ảnh là số 5 (1 catalog, 2 pages, 3 contents, 4 page)
    out('jpx.pdf', raw_pdf([(400, 300, b'q 400 0 0 300 0 0 cm /Im1 Do Q', b'<< /XObject << /Im1 5 0 R >> >>')], extra=[img]))


if __name__ == '__main__':
    vi_3trang(); mat_khau(); nhieu_trang(); trang_dai(); jpx()
