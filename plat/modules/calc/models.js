/* ===== Giả lập máy tính: danh sách model =====
   Mỗi model là một bản giả lập độc lập, chép vào modules/calc/emu/<k>/ (tools/emu_sync.py <k>),
   build.py chép sang dist/emu/<k>/ và trang nạp emu/<k>/index.html trong khung riêng.
   Thêm model mới: thêm mục vào đây (và vào MODELS của tools/emu_sync.py), chép tệp vào emu/<k>/,
   thêm <k> vào mục "kem" của calc/module.json. */
window.EMU_MODELS=[
  {k:'fx580vnx', n:'fx-580VN X', nguon:'BITEX', repo:'https://github.com/anyeennnn-code/580vnx', src:'emu/fx580vnx/index.html'},
  {k:'fx880plus', n:'fx-880BTG PLUS', nguon:'BITEX', repo:'https://github.com/anyeennnn-code/880btgplus', src:'emu/fx880plus/index.html'}
];
