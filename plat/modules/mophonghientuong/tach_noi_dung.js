/* ===== Mô phỏng tách theo lớp: câu chữ của từng bài (docs/mo-phong/SPEC-TACH-LOP.md mục 5) =====
   Tệp này chỉ có chữ. Sửa câu ở đây thì sửa cả đặc tả và khóa tiếng Anh trong en_tach.js; tests/t_mophong_tach.js so từng câu với đặc tả.
   Phần khác nhau về thông số, hình vẽ, số đo ở tach_lop.js. Yêu cầu cần đạt lấy ở yc_ct.js theo nhãn lớp, không chép lại.
   MP_TACH[bài gốc] = [{ d: đuôi mã bài ('' là bài giữ mã cũ), lop, mon, cd: chủ đề (khóa nhóm ở danh mục), ten, q: câu hỏi mở đầu,
     poe:{q, o:[các lựa chọn], a: thứ tự đáp án đúng (0 là A), why, mis?, need?} }] */
window.MP_TACH={
'ly.nhiet.chuyen-the':[
 {d:'-k6',lop:'KHTN 6',mon:'khtn',cd:'chat',ten:'Nước đá tan rồi sôi: sự chuyển thể của nước',
  q:'Đun nóng liên tục một cốc nước đá thì nước lần lượt ở những thể nào?',
  poe:{q:'Nước đá đang tan trong cốc, ta tiếp tục đun nóng. Nhiệt độ của hỗn hợp nước – nước đá thế nào?',o:['Tăng dần','Không đổi (0 °C) tới khi tan hết','Giảm'],a:1,
   why:'Trong suốt lúc nước đá nóng chảy, nhiệt độ giữ ở 0 °C.',mis:'Cứ đun là nhiệt độ phải tăng.'}},
 {d:'',lop:'Vật lí 12',mon:'ly',cd:'nhiet',ten:'Nhiệt nóng chảy riêng và nhiệt hóa hơi riêng của nước',
  q:'Đun cùng một bếp, vì sao làm cạn ấm nước lâu hơn nhiều so với làm tan hết nước đá?',
  poe:{q:'Cùng một bếp, cùng khối lượng nước, giai đoạn nào kéo dài hơn?',o:['Nóng chảy hết','Hóa hơi hết từ lúc bắt đầu sôi','Bằng nhau'],a:1,need:2,
   why:'Nhiệt hóa hơi riêng của nước lớn gấp gần 7 lần nhiệt nóng chảy riêng.'}}],
'ly.co.nang-luong':[
 {d:'-k6',lop:'KHTN 6',mon:'khtn',cd:'nl',ten:'Năng lượng chuyển hóa và năng lượng hao phí trên máng cong',
  q:'Vì sao viên bi thả trên máng cong lên thấp dần rồi dừng lại?',
  poe:{q:'Máng có ma sát, viên bi lên thấp dần. Phần năng lượng giảm đi đã đi đâu?',o:['Biến mất hoàn toàn','Chuyển thành nhiệt','Vẫn nằm trong viên bi'],a:1,
   why:'Năng lượng không mất đi mà chuyển thành nhiệt ở chỗ tiếp xúc, gọi là năng lượng hao phí.'}},
 {d:'-k9',lop:'KHTN 9',mon:'khtn',cd:'nl',ten:'Động năng, thế năng và cơ năng',
  q:'Thả viên bi từ mép máng cong, bi lên tới đâu ở phía bên kia?',
  poe:{q:'Máng không có ma sát. Thả viên bi từ độ cao h ở một bên, bi lên tới độ cao nào ở bên kia?',o:['Thấp hơn h','Đúng bằng h','Cao hơn h'],a:1,need:2,
   why:'Không có ma sát, cơ năng không đổi nên bi lên đúng độ cao ban đầu.',mis:'Bi nặng hơn sẽ lên cao hơn: thực ra độ cao đạt được không phụ thuộc khối lượng.'}},
 {d:'',lop:'Vật lí 10',mon:'ly',cd:'co',ten:'Bảo toàn cơ năng và tốc độ ở đáy máng',
  q:'Vật nặng và vật nhẹ thả cùng độ cao, vật nào chạy nhanh hơn ở đáy máng?',
  poe:{q:'Máng không ma sát, tăng khối lượng vật gấp đôi thì tốc độ ở đáy máng thế nào?',o:['Gấp đôi','Không đổi','Lớn hơn nhưng chưa gấp đôi'],a:1,need:2,
   why:'mgh = ½mv² nên v = √(2gh), không phụ thuộc khối lượng.'}}],
'toan.xs.hai-xuc-xac':[
 {d:'-l8',lop:'Toán 8',mon:'toan',cd:'xs',ten:'Hai xúc xắc: xác suất thực nghiệm của tổng số chấm',
  q:'Gieo hai xúc xắc rất nhiều lần, tỉ lệ ra tổng bằng 7 có ổn định không?',
  poe:{q:'Gieo càng nhiều lần thì xác suất thực nghiệm của biến cố “tổng bằng 7” thế nào?',o:['Càng gần xác suất của biến cố','Càng lớn dần','Lúc nào cũng bằng đúng xác suất'],a:0,need:3,
   why:'Số lần gieo càng lớn, xác suất thực nghiệm càng gần xác suất.'}},
 {d:'-l9',lop:'Toán 9',mon:'toan',cd:'xs',ten:'Hai xúc xắc: đếm kết quả trong bảng 36 ô',
  q:'Trong 36 kết quả khi gieo hai xúc xắc, có bao nhiêu kết quả cho tổng bằng 7?',
  poe:{q:'Có bao nhiêu kết quả thuận lợi cho biến cố “tổng bằng 7”?',o:['1','6','7'],a:1,need:1,
   why:'(1;6), (2;5), (3;4), (4;3), (5;2), (6;1): 6 kết quả, xác suất 6/36 = 1/6.'}},
 {d:'',lop:'Toán 10',mon:'toan',cd:'xs',ten:'Hai xúc xắc: sơ đồ hình cây và tổng dễ xuất hiện nhất',
  q:'Vì sao tổng bằng 7 dễ xuất hiện hơn tổng bằng 2 hay 12?',
  poe:{q:'Tổng số chấm nào có xác suất lớn nhất?',o:['2','7','12','Mọi tổng như nhau'],a:1,need:1,
   why:'Tổng bằng 7 có 6 kết quả thuận lợi, nhiều hơn mọi tổng khác.',mis:'Mọi tổng đều có cùng khả năng: thực ra các tổng có số cách khác nhau (2 và 12 chỉ có 1 cách).'}}]
};
