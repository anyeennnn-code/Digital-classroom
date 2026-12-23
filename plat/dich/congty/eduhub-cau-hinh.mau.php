<?php
// Thông tin CSDL của BITEX EduHub. Đổi tên tệp thành eduhub-cau-hinh.php, đặt CÙNG CẤP với public_html (không đặt bên trong).
// Tệp này có mật khẩu: không gửi qua email, không đưa vào mã nguồn.
return [
  'may_chu'  => 'localhost',
  'csdl'     => '',          // tên cơ sở dữ liệu
  'nguoi'    => '',          // tài khoản MySQL, chỉ cần quyền SELECT, INSERT, UPDATE, DELETE
  'mat_khau' => '',
  // Chỉ điền khi trước hosting có CDN / proxy (ví dụ Cloudflare: 'CF-Connecting-IP'). Để trống thì dùng IP nối trực tiếp.
  'tieu_de_ip' => '',
];
