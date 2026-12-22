# Bộ kiểm thử hạn mức góp ý EduHub / feedback_submit

**Mục tiêu:** kiểm chứng bộ đếm chung toàn hệ thống chống lạm dụng gây quá tải, ngoài hạn mức theo thiết bị/IP. Chạy **chỉ trên staging**, dùng dữ liệu giả, có sự cho phép của chủ hệ thống.

## Thông số cần xác nhận trước khi chạy
- `G`: hạn mức toàn hệ thống theo ngày. Báo cáo đề xuất **10.000 góp ý/ngày**, chưa phải cấu hình đã xác nhận.
- `D`, `I`: ngưỡng theo thiết bị và IP, lấy từ cấu hình thực tế.
- Múi giờ và cửa sổ reset (UTC hay Asia/Ho_Chi_Minh), semantics của `Retry-After`.
- Điểm gọi API, auth token thử nghiệm, request schema, proxy tin cậy, chính sách Origin.
- Tạo cơ chế seed/reset bộ đếm **chỉ trên staging** để kiểm tra G-1 mà không cần gửi 10.000 request.

## Cách chạy an toàn
1. Sao lưu cấu hình staging; đặt ngưỡng thử G=10 hoặc 20 nếu có thể.
2. Gửi 1 request hợp lệ và xác nhận HTTP status, dữ liệu ghi DB.
3. Chạy F01-F03 tuần tự; dùng device/IP riêng cho F03 để không chạm giới hạn nhỏ hơn.
4. Với F04: seed G-1, gửi đồng thời tối đa 20 yêu cầu trong staging. Đối chiếu **số bản ghi thực tế** và bộ đếm, không chỉ status code.
5. Với F05: fault injection có kiểm soát; đối chiếu trạng thái DB trước/sau.
6. F07: dùng clock/test fixture hoặc cửa sổ ngắn ở staging; không chỉnh giờ production.
7. F10-F15: chỉ thực hiện nếu được phép và đã đặt giới hạn tải; theo dõi CPU, DB connections, latency, HTTP 429/5xx; dừng nếu vượt SLO.
8. Điền PASS/FAIL, timestamp, build/commit, log và ảnh chụp vào CSV.

## Tiêu chí chấp nhận quan trọng
- Kiểm tra và tăng hạn mức chung **atomic** trong cùng transaction; không vượt G khi nhiều request đồng thời.
- Request bị từ chối hoặc lỗi không làm sai lệch bộ đếm; chỉ tính các lượt được chấp nhận theo đặc tả.
- Vượt hạn mức trả HTTP 429, `Retry-After` phù hợp; không lộ thông tin nội bộ.
- Bộ đếm chung dùng chung cho mọi instance; IP chuyển tiếp chỉ tin từ proxy được phép.
- Có metric/alert và rate limit tại gateway để bảo vệ DB trước burst.

**Chú ý:** 10.000/ngày là đề xuất từ báo cáo, không phải giá trị được xác minh. Không thực hiện flood/DDoS trên production.
