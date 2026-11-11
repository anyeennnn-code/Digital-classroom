// Soạn đề – F-C4 (PDF chữ thật), kiểm thử đơn vị phần thuần của de_pdf/textpdf.js: đọc phông, đường SVG → PDF, transform.
// Chạy trong plat: node --test tests/t_soande_f.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
globalThis.window = globalThis;
require(P + '/modules/de_pdf/fonts.js'); require(P + '/modules/de_pdf/textpdf.js');
const T = globalThis.DE_TEXTPDF;
const font = (k) => T.parseTTF(new Uint8Array(Buffer.from(globalThis.DE_PDF_FONTS[k], 'base64')));

test('Phông PHS Serif: 4 kiểu, đủ chữ tiếng Việt, số đo như Times New Roman (2048 đơn vị/em)', () => {
  ['r', 'b', 'i', 'bi'].forEach((k) => {
    const f = font(k); assert.equal(f.upem, 2048); assert.equal(f.asc, 1825); assert.equal(f.desc, -443);
    for (const ch of 'ĂÂĐÊÔƠƯăâđêôơư' + 'ẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼẾỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪỬỮỰỲỴỶỸ' + 'ạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ' + '−≤≥≠≈∞°αβγπΔ→')
      assert.ok(f.has(ch.codePointAt(0)), k + ' thiếu ' + ch);
  });
  const r = font('r'); assert.equal(r.adv(r.gid(0x41)), 1479); // chữ A rộng như Times New Roman
  assert.ok(font('i').italic < 0);
});

test('Tên phông đã đổi (giấy phép OFL: không dùng tên bảo lưu "Liberation", "Tinos")', () => {
  ['r', 'b', 'i', 'bi'].forEach((k) => { const t = Buffer.from(globalThis.DE_PDF_FONTS[k], 'base64').toString('latin1').replace(/\0/g, '');
    assert.match(t, /PHS Serif/); assert.ok(!/Liberation ?Serif|Tinos ?(Regular|Bold|Italic)|Tinos-/.test(t), k + ' còn tên phông bảo lưu'); });
});

test('pathOps: M/L/H/V/C/S/Q/T/Z tuyệt đối và tương đối → m l c h; cung tròn báo lỗi', () => {
  assert.equal(T.pathOps('M10 20L30 40Z'), '10 20 m\n30 40 l\nh');
  assert.equal(T.pathOps('m1 1 2 2 h3 v4'), '1 1 m\n3 3 l\n6 3 l\n6 7 l');
  assert.equal(T.pathOps('M0 0Q30 30 60 0'), '0 0 m\n20 20 40 20 60 0 c');
  assert.equal(T.pathOps('M0 0Q30 30 60 0T120 0').split('\n')[2], '80 -20 100 -20 120 0 c');
  assert.equal(T.pathOps('M0 0C1 1 2 2 3 3S5 5 6 6').split('\n')[2], '4 4 5 5 6 6 c');
  assert.equal(T.pathOps('M0 0L1e1 -5e-1'), '0 0 m\n10 -0.5 l');
  assert.throws(() => T.pathOps('M0 0A5 5 0 0 1 10 10'));
});

test('parseTransform: translate, scale, matrix, nhiều phép theo thứ tự SVG', () => {
  assert.deepEqual(T.parseTransform('translate(10,20) scale(2)'), [2, 0, 0, 2, 10, 20]);
  assert.deepEqual(T.parseTransform('scale(1,-1)'), [1, 0, 0, -1, 0, 0]);
  assert.deepEqual(T.parseTransform('matrix(1 0 0 1 5 6)'), [1, 0, 0, 1, 5, 6]);
  const M = T.parseTransform('scale(2) translate(10,0)'); assert.deepEqual([M[0] * 1 + M[4], M[5]], [22, 0]); // điểm (1,0) → (22,0)
  assert.deepEqual(T.mul([1, 0, 0, 1, 5, 0], [2, 0, 0, 2, 0, 0]), [2, 0, 0, 2, 10, 0]);
});
