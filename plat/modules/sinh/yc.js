/* ===== Sinh học: mục tiêu (quan sát gì / đo gì) và yêu cầu cần đạt theo Chương trình GDPT 2018 của từng bài thí nghiệm =====
   Yêu cầu cần đạt ghi theo Chương trình môn Khoa học tự nhiên (THCS) và môn Sinh học (THPT) 2018, có rút gọn câu chữ. */
(function(){
const E=(c,m,...y)=>({c:c,m:m,y:y});
BENCH.yc('sinh',{
 /* ---- Tế bào, enzyme ---- */
 'Co nguyên sinh ở tế bào vảy hành':E('Sinh học 10 – Trao đổi chất qua màng','Quan sát tế bào biểu bì vảy hành dưới kính hiển vi khi nhỏ dung dịch ưu trương, nhược trương.',
  'Thực hành thí nghiệm co và phản co nguyên sinh; nêu được ý nghĩa của hiện tượng.','Phân biệt được môi trường ưu trương, nhược trương, đẳng trương.'),
 'Quan sát tế bào máu trong các môi trường':E('Sinh học 10 – Trao đổi chất qua màng','Quan sát hồng cầu trương lên, vỡ hoặc nhăn lại trong các môi trường có nồng độ khác nhau.',
  'Giải thích được hiện tượng thẩm thấu ở tế bào động vật.',''),
 'Ảnh hưởng của nhiệt độ đến enzyme amylase':E('Sinh học 10 – Enzyme','Đo thời gian tinh bột bị thủy phân (thử iodine) ở các nhiệt độ khác nhau.',
  'Thực hiện được thí nghiệm phân tích ảnh hưởng của một số yếu tố đến hoạt tính của enzyme (nhiệt độ, pH, nồng độ cơ chất).','Nêu được nhiệt độ tối ưu của enzyme.'),
 'Enzyme catalase trong khoai tây':E('Sinh học 10 – Enzyme','Quan sát và so sánh lượng bọt khí O₂ khi nhỏ H₂O₂ lên khoai tây sống, chín.',
  'Thực hành: làm được thí nghiệm phân tích ảnh hưởng của một số yếu tố đến hoạt tính của enzyme.','Phân tích được các yếu tố ảnh hưởng đến hoạt động xúc tác của enzyme.'),
 'Ảnh hưởng của ánh sáng đến quang hợp':E('Sinh học 11 – Quang hợp; KHTN 7','Đếm số bọt khí O₂ thoát ra từ cành rong trong một đơn vị thời gian khi thay đổi cường độ ánh sáng.',
  'Thực hành thí nghiệm chứng minh quang hợp thải O₂; phân tích được ảnh hưởng của cường độ ánh sáng đến quang hợp.',''),
 'Xác định thành phần hóa học của tế bào':E('Sinh học 10 – Thành phần hóa học của tế bào','Quan sát màu sắc khi thử tinh bột (iodine), đường khử (Benedict), protein (biuret), lipid (ethanol, tạo nhũ tương).',
  'Thực hành xác định (định tính) một số thành phần hóa học có trong tế bào.',''),
 'Quan sát nguyên phân ở đỉnh rễ hành':E('Sinh học 10 – Chu kì tế bào, nguyên phân','Quan sát các kì của nguyên phân trên tiêu bản đỉnh rễ hành.',
  'Thực hành làm và quan sát được tiêu bản quá trình nguyên phân.','Nhận biết được các kì qua hình thái nhiễm sắc thể.'),
 'Quan sát giảm phân, vi khuẩn sữa chua':E('Sinh học 10 – Giảm phân; Vi sinh vật','Quan sát các kì giảm phân ở tiêu bản hoa hành và tinh hoàn châu chấu đực; quan sát vi khuẩn lactic trong sữa chua.',
  'Thực hành quan sát được tiêu bản giảm phân và hình thái một số vi sinh vật.',''),
 'Tính thấm có chọn lọc của màng sinh chất':E('Sinh học 10 – Màng sinh chất','Quan sát sự bắt màu của tế bào sống và tế bào chết khi nhuộm.',
  'Thực hiện được thí nghiệm chứng minh tính thấm có chọn lọc của màng sinh chất.',''),
 /* ---- Vi sinh vật ---- */
 'Sinh trưởng của quần thể vi khuẩn':E('Sinh học 10 – Sinh trưởng của vi sinh vật','Đếm số tế bào theo thời gian nuôi cấy; vẽ đường cong sinh trưởng.',
  'Trình bày được các pha sinh trưởng của quần thể vi khuẩn trong nuôi cấy không liên tục.','Vẽ và phân tích được đường cong sinh trưởng.'),
 'Đếm khuẩn lạc bằng phương pháp pha loãng':E('Sinh học 10 – Phương pháp nghiên cứu vi sinh vật','Đếm số khuẩn lạc trên đĩa thạch ở các độ pha loãng; tính mật độ vi khuẩn.',
  'Thực hành được một số phương pháp nghiên cứu vi sinh vật thông dụng (nuôi cấy, đếm khuẩn lạc).',''),
 'Thử tác dụng của kháng sinh':E('Sinh học 10 – Vi sinh vật','Đo đường kính vòng vô khuẩn quanh khoanh giấy kháng sinh.',
  'Trình bày được ý nghĩa của việc sử dụng kháng sinh để ức chế hoặc tiêu diệt vi sinh vật gây bệnh và tác hại của việc lạm dụng thuốc kháng sinh trong chữa bệnh cho con người và động vật.'),
 'Làm sữa chua, lên men rượu':E('Sinh học 10 – Công nghệ vi sinh vật','Đo pH và nồng độ sản phẩm theo thời gian ủ trong lên men lactic, lên men rượu.',
  'Làm được một số sản phẩm lên men từ vi sinh vật (sữa chua, dưa chua, bánh mì,...).'),
 /* ---- Sinh lí thực vật ---- */
 'Đo cường độ thoát hơi nước':E('Sinh học 11 – Trao đổi nước ở thực vật','Đo lượng nước thoát qua lá trong thời gian xác định ở các điều kiện khác nhau.',
  'Thực hành thí nghiệm chứng minh sự thoát hơi nước ở lá; phân tích ảnh hưởng của điều kiện môi trường.',''),
 'Tách chiết sắc tố bằng sắc kí giấy':E('Sinh học 11 – Quang hợp','Quan sát các vạch màu của diệp lục, carotenoid trên giấy sắc kí.',
  'Thực hành tách chiết sắc tố từ lá cây và nhận biết các nhóm sắc tố.',''),
 'Quang hợp tạo tinh bột ở lá':E('Sinh học 11 – Quang hợp; KHTN 7','Quan sát phần lá được chiếu sáng bắt màu xanh tím với iodine, phần bị che không bắt màu.',
  'Thực hành thí nghiệm chứng minh quang hợp tạo tinh bột (KHTN 7: tiến hành thí nghiệm chứng minh quang hợp ở cây xanh).',''),
 'Hô hấp ở hạt nảy mầm':E('Sinh học 11 – Hô hấp ở thực vật; KHTN 7','Quan sát que đóm tắt, nước vôi vẩn đục ở bình hạt nảy mầm; đo nhiệt độ.',
  'Thực hành thí nghiệm chứng minh hô hấp thải CO₂, tỏa nhiệt.',''),
 'Thủy canh: biểu hiện thiếu khoáng':E('Sinh học 11 – Dinh dưỡng khoáng','Quan sát biểu hiện của cây khi thiếu N, P, K, Mg… trong dung dịch thủy canh.',
  'Thực hành thí nghiệm về vai trò của phân bón (trồng cây trong dung dịch thiếu khoáng); nhận biết triệu chứng thiếu khoáng.',''),
 'Hướng sáng, hướng trọng lực, cây trinh nữ':E('Sinh học 11 – Cảm ứng ở thực vật; KHTN 7','Quan sát hướng mọc của thân, rễ và phản ứng cụp lá của cây trinh nữ.',
  'Thực hành thí nghiệm về hướng động (hướng sáng, hướng trọng lực) và ứng động.',''),
 /* ---- Sinh lí người, động vật ---- */
 'Đo huyết áp và nhịp tim':E('Sinh học 11 – Tuần hoàn; KHTN 8','Đo huyết áp tâm thu, tâm trương, nhịp tim và nhịp thở ở trạng thái nghỉ, sau vận động.',
  'Thực hành đo được huyết áp, nhịp tim; nêu được ý nghĩa của các chỉ số.',''),
 'Tính tự động của tim ếch':E('Sinh học 11 – Tuần hoàn','Đếm nhịp tim ếch khi nhỏ adrenaline, acetylcholine hoặc kích thích dây thần kinh.',
  'Nêu được tính tự động của tim và sự điều hòa hoạt động tim mạch.',''),
 /* ---- Di truyền ---- */
 'Tách chiết DNA':E('Sinh học 12 – DNA','Quan sát sợi DNA kết tủa trong cồn sau khi nghiền mẫu và xử lí.',
  'Thực hành tách chiết được DNA từ mẫu tế bào.',''),
 'Bộ NST người và đột biến số lượng':E('Sinh học 12 – Nhiễm sắc thể, đột biến','Quan sát bộ NST người bình thường và trường hợp lệch bội (thể ba nhiễm 21, XXY…).',
  'Quan sát được bộ nhiễm sắc thể; nhận biết được một số dạng đột biến số lượng nhiễm sắc thể.',''),
 'Liên kết gen, hoán vị gen (Morgan)':E('Sinh học 12 – Di truyền liên kết','Đếm tỉ lệ kiểu hình đời con trong phép lai phân tích; tính tần số hoán vị gene.',
  'Phân tích được thí nghiệm của Morgan về liên kết gene và hoán vị gene; tính được tần số hoán vị.',''),
 'Di truyền liên kết với giới tính':E('Sinh học 12 – Di truyền liên kết giới tính','Đếm tỉ lệ kiểu hình theo giới ở đời con khi gene nằm trên NST X.',
  'Phân tích được thí nghiệm di truyền liên kết với giới tính (màu mắt ruồi giấm).',''),
 'Phân tích phả hệ':E('Sinh học 12 – Di truyền người','Quan sát phả hệ, xác định gene trội/lặn, trên NST thường/giới tính.',
  'Vận dụng phân tích phả hệ để xác định quy luật di truyền của một tính trạng ở người.',''),
 'Định luật Hardy – Weinberg, tự thụ phấn':E('Sinh học 12 – Di truyền quần thể','Theo dõi tần số allele, tần số kiểu gene qua các thế hệ ngẫu phối và tự thụ phấn.',
  'Vận dụng được định luật Hardy – Weinberg; giải thích được sự thay đổi cấu trúc di truyền khi tự thụ phấn.',''),
 /* ---- Sinh thái, tiến hóa ---- */
 'Ước tính kích thước quần thể, chỉ số Shannon':E('Sinh học 12 – Sinh thái học quần thể, quần xã','Đếm cá thể trong các ô tiêu chuẩn; ước tính mật độ và chỉ số đa dạng.',
  'Thực hành tính được kích thước của quần thể thực vật và các động vật ít di chuyển.','Tính được độ phong phú của loài trong quần xã; tính được độ đa dạng của quần xã theo chỉ số Shannon.'),
 'Bắt – đánh dấu – thả – bắt lại':E('Sinh học 12 – Sinh thái học quần thể','Đếm số cá thể được đánh dấu bị bắt lại; ước tính kích thước quần thể.',
  'Vận dụng phương pháp bắt – đánh dấu – thả – bắt lại để ước tính kích thước quần thể động vật.',''),
 'Thiết kế bể thủy sinh':E('Sinh học 12 – Hệ sinh thái','Theo dõi O₂, CO₂, pH và số sinh vật trong bể thủy sinh theo ngày.',
  'Thiết kế được hệ sinh thái nhân tạo (bể thủy sinh); phân tích được các thành phần và sự cân bằng của hệ.',''),
 'Tháp sinh thái và hiệu suất sinh thái':E('Sinh học 12 – Dòng năng lượng','Quan sát tháp năng lượng, tính hiệu suất sinh thái giữa các bậc dinh dưỡng.',
  'Phân tích được dòng năng lượng và tính hiệu suất sinh thái trong chuỗi thức ăn.',''),
 'Chọn lọc tự nhiên ở bướm bạch dương':E('Sinh học 12 – Tiến hóa','Theo dõi tỉ lệ bướm sẫm màu qua các thế hệ khi môi trường thay đổi.',
  'Giải thích được vai trò của chọn lọc tự nhiên trong hình thành đặc điểm thích nghi.',''),
 /* ---- Tiêu hóa ---- */
 'Vai trò của enzyme amylase trong nước bọt':E('Sinh học 10 – Enzyme','Quan sát kết quả thử iodine, Benedict ở các ống nghiệm có nước bọt, ở các điều kiện khác nhau.',
  'Thực hành: làm được thí nghiệm phân tích ảnh hưởng của một số yếu tố đến hoạt tính của enzyme; thí nghiệm kiểm tra hoạt tính thuỷ phân tinh bột của amylase.'),
 /* ---- Bài tiết ---- */
 'Phân tích nước tiểu bằng que thử':E('Sinh học 11 – Bài tiết; KHTN 8','Đọc các chỉ số glucose, protein, pH… của mẫu nước tiểu trên que thử.',
  'Nêu được tầm quan trọng của việc xét nghiệm định kì các chỉ số sinh hoá liên quan đến cân bằng nội môi. Giải thích được các kết quả xét nghiệm.'),
 'Lọc máu và tái hấp thu ở đơn vị thận':E('Sinh học 11 – Bài tiết, cân bằng nội môi','Quan sát lượng glucose, nước trong nước tiểu khi thay đổi glucose máu và ADH.',
  'Phân tích được quá trình lọc, tái hấp thu ở đơn vị thận và vai trò của thận trong cân bằng nội môi.',''),
 /* ---- Miễn dịch ---- */
 'Đáp ứng miễn dịch, tiêm vaccine và tiêm nhắc':E('Sinh học 11 – Miễn dịch','Theo dõi nồng độ kháng thể theo thời gian sau tiêm vaccine lần đầu, tiêm nhắc, khi nhiễm bệnh.',
  'Phân tích được đáp ứng miễn dịch sơ cấp, thứ cấp và cơ sở khoa học của tiêm chủng.',''),
 /* ---- Nuôi cấy mô ---- */
 'Nuôi cấy mô: tỉ lệ auxin/cytokinin':E('Sinh học 10 – Công nghệ tế bào; Sinh học 11 – Hormone thực vật','Quan sát sự hình thành rễ, chồi, mô sẹo khi thay đổi tỉ lệ auxin/cytokinin.',
  'Nêu được khái niệm, nguyên lí công nghệ và một số thành tựu của công nghệ tế bào thực vật. (Sinh học 10)','Trình bày được sự tương quan các hormone thực vật và nêu được ví dụ minh hoạ. (Sinh học 11)'),
 'Vô trùng trong nuôi cấy mô':E('Sinh học 10 – Công nghệ tế bào','Quan sát tỉ lệ mẫu bị nhiễm khi thực hiện và không thực hiện các bước vô trùng.',
  'Nêu được khái niệm, nguyên lí công nghệ và một số thành tựu của công nghệ tế bào thực vật.'),
 /* ---- PCR, điện di ---- */
 /* ---- Bổ sung: khí khổng ---- */
 'Quan sát khí khổng':E('Sinh học 11 – Trao đổi nước và khoáng ở thực vật; KHTN 7 – Trao đổi nước ở thực vật','Quan sát khí khổng ở biểu bì mặt trên, mặt dưới lá dưới kính hiển vi; đếm số khí khổng trong vi trường, tính mật độ khí khổng; quan sát khí khổng mở, đóng ở các điều kiện khác nhau.',
  'Thực hành được thí nghiệm quan sát khí khổng ở biểu bì lá.',
  'Trình bày được cấu tạo khí khổng và cơ chế đóng, mở khí khổng; vai trò của khí khổng trong thoát hơi nước.',
  'Giải thích được sự phân bố khí khổng ở hai mặt lá của các nhóm cây khác nhau.')
});
})();
