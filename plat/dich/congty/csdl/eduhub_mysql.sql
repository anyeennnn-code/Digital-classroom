-- BITEX EduHub – bảng góp ý. Nhập một lần bằng phpMyAdmin (thẻ Nhập / Import) vào CSDL đã tạo. MySQL 5.7+ hoặc MariaDB 10.3+.
-- Chạy lại không xóa dữ liệu đang có.
CREATE TABLE IF NOT EXISTS gop_y (
  id          CHAR(36)     CHARACTER SET ascii NOT NULL PRIMARY KEY,
  batch_id    CHAR(36)     CHARACTER SET ascii NOT NULL COMMENT 'Mã phiếu; một phiếu có 1–10 mục',
  created_at  DATETIME     NOT NULL COMMENT 'Giờ Việt Nam',
  role        ENUM('gv','hs') NOT NULL COMMENT 'gv: giáo viên, hs: học sinh',
  grade       ENUM('6','7','8','9','10','11','12','khac','thcs','thpt') NOT NULL COMMENT 'Lớp (học sinh) hoặc cấp dạy (giáo viên)',
  view        VARCHAR(20)  CHARACTER SET ascii NOT NULL COMMENT 'Phân hệ',
  stars       TINYINT UNSIGNED NOT NULL COMMENT 'Mức hài lòng 1–5',
  type        ENUM('loi','de-xuat','noi-dung','khen') NOT NULL,
  body        TEXT         NOT NULL COMMENT 'Nhận xét, tối đa 1000 ký tự',
  lang        ENUM('vi','en') NOT NULL,
  app_version VARCHAR(40)  CHARACTER SET ascii NOT NULL,
  ua_group    VARCHAR(40)  CHARACTER SET ascii NOT NULL COMMENT 'Nhóm trình duyệt',
  status      ENUM('moi','da-xem','da-xu-ly') NOT NULL DEFAULT 'moi',
  admin_note  VARCHAR(1000) NOT NULL DEFAULT '',
  UNIQUE KEY gop_y_phieu (batch_id, view),
  KEY gop_y_ngay (created_at),
  KEY gop_y_phan_he (view, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bộ đếm hạn mức. Khóa đã băm, đổi mỗi ngày; không có địa chỉ IP. Tự dọn sau 2 ngày.
CREATE TABLE IF NOT EXISTS gop_y_han_muc (
  khoa CHAR(42) CHARACTER SET ascii NOT NULL,
  ngay DATE     NOT NULL,
  luc  BIGINT   NOT NULL DEFAULT 0,
  so   INT      NOT NULL DEFAULT 0,
  muc  INT      NOT NULL DEFAULT 0,
  PRIMARY KEY (khoa, ngay)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
