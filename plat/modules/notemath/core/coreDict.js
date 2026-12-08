NM.def('core/coreDict', function (__req, __exp) {
/** Bản dịch tiếng Anh cho chuỗi giao diện của lõi hệ thống. */
const CORE_DICT = {
  en: {
    'Hệ thống': 'System',
    '📴 Đang ngoại tuyến — vẫn dùng bình thường': '📴 Offline — everything still works',
    'Kiểm tra module': 'Module health',
    'Đóng': 'Close',
    'Sổ chưa đặt tên': 'Untitled notebook',
    'Hủy': 'Cancel',
    'Xác nhận': 'Confirm',
    'Đồng ý': 'OK',
    'Hoạt động': 'Active',
    'Có lỗi': 'Has errors',
    'Bị cách ly': 'Quarantined',
    'Khởi tạo lỗi': 'Init failed',
    'Đang tải': 'Loading',
    'Đã tắt': 'Disabled',
    'Chạy self-test tất cả': 'Run all self-tests',
    'Xóa nhật ký': 'Clear log',
    'Nhật ký hệ thống': 'System log',
    'Tất cả nguồn': 'All sources',
    'Chưa có nhật ký': 'No log entries',
    'Self-test': 'Self-test',
    'Xem nhật ký': 'View log',
    'Xóa lỗi': 'Clear errors',
    'Thử gây lỗi': 'Inject error',
    'Bật / tắt module': 'Enable / disable module',
    'Tất cả module đạt kiểm tra': 'All modules passed',
    '{n} module có kiểm tra thất bại': '{n} module(s) failed checks',
    '{n} lỗi gần đây': '{n} recent errors',
    '{total} module · {ok} hoạt động · {warn} có lỗi · {bad} hỏng/cách ly · {off} tắt':
      '{total} modules · {ok} active · {warn} with errors · {bad} broken/quarantined · {off} off',
    '✓ Hệ thống ổn định': '✓ System healthy',
    'Mở bảng kiểm tra module': 'Open module health panel',
    'Cấu trúc module hợp lệ': 'Module structure valid',
    'Khởi tạo thành công': 'Initialized successfully',
  },
};
Object.assign(__exp, { CORE_DICT });
});
