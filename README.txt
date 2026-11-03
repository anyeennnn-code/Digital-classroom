PHÒNG HỌC SỐ – MÃ NGUỒN (tách module ngày 03/11/2026, nội dung đúng bản 9 ngày 02/11/2026)
Bản đang xuất bản: https://claude.ai/artifact/BZEC1GLBMDhzcJxmxRMGnS (phiên bản 13, ngày 03/11/2026, dựng từ mã nguồn này). Xem thêm CLAUDE.md
Bản trước khi tách module: _saoluu/ban9_truoc_tach_module_2026-11-03.zip

CẤU TRÚC
  plat/shell.html          Khung trang, giao diện chung, thanh phân hệ
  plat/modules/<module>/   Mỗi module một thư mục: module.json (khai báo), mã .js, view.html (giao diện)
  plat/modules/README.md   Quy tắc module độc lập, cách theo dõi lỗi, cách thêm module
  plat/build.py            Ghép các module thành trang hoàn chỉnh (build.ps1: bản cho Windows chưa có Python)
  plat/tests/              Kịch bản kiểm thử tự động (Playwright)
  plat/tools/              Công cụ phụ (sinh danh mục TT86)

CÁC MODULE (mỗi module là một khối <script> riêng; module lỗi chỉ làm tắt chính nó và các module ghi nó trong "deps")
  core       app.js                                   Lõi nền tảng (lỗi ở đây ảnh hưởng toàn bộ)
  tinhtoan   xuat.js (+ lõi ToánPad)                  Lõi tính toán (Máy tính dùng), lấy thẳng từ toanpad/src
  thinghiem  builder.js benchify.js labtabs.js        Khung Thí nghiệm ảo (4 môn và STEM dùng)
  mophong    lab.js                                   8 mô phỏng hoàn chỉnh
  ly hoa sinh toan                                    Bàn thí nghiệm từng môn
  stem       tt86.js b_stem.js stem.js stem_shop.js   Thí nghiệm STEM
  toanpad    toanpad.js, src/ (trang.html + 01..09)    Toán học (ToánPad) – sửa ToánPad tại đây, trong src/
  video  calc  ai  sheet                              Video, Máy tính, AI hướng dẫn, Phiếu học tập
  notemath   nm.js core/*.js start.js                 NoteMath: sổ ghi chép, bảng giảng (gộp từ repo noteMath, sửa tại đây)
  nm_notebook nm_library nm_pen nm_shapes nm_edit nm_media nm_settings   Phân hệ con của NoteMath
  Mỗi module có en.js: bản dịch tiếng Anh (nút Tiếng Việt / English ở đầu trang).

DỰNG LẠI (trong thư mục plat)
  python3 build.py          hoặc trên Windows:  powershell -ExecutionPolicy Bypass -File build.ps1
  Kết quả trong plat/dist/: index.html (trang chính) và toanpad.html (đặt cùng thư mục với index.html).
  Dựng riêng một module để sửa lỗi:  python3 build.py --only ly   →  dist/m_ly.html
  Xem tình trạng các module khi trang đang chạy: mở Console, gõ PHS.status()
  Kiểm thử (cần Playwright + Chromium): python3 tests/t_subj.py ly | hoa | sinh | toan ; python3 tests/t_stem.py thcs | thpt
