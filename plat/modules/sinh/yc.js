/* ===== Sinh học: mục tiêu (quan sát gì / đo gì) và yêu cầu cần đạt theo Chương trình GDPT 2018 của từng bài thí nghiệm =====
   Yêu cầu cần đạt ghi theo Chương trình môn Khoa học tự nhiên (THCS) và môn Sinh học (THPT) 2018, có rút gọn câu chữ. */
(function(){
const E=(c,m,...y)=>({c:c,m:m,y:y});
BENCH.yc('sinh',{
 /* ---- Tế bào, enzyme ---- */
 'Co nguyên sinh ở tế bào vảy hành':E('Sinh học 10 – Trao đổi chất qua màng','Quan sát tế bào biểu bì vảy hành dưới kính hiển vi khi nhỏ dung dịch ưu trương, nhược trương.',
  'Làm được thí nghiệm và quan sát hiện tượng co và phản co nguyên sinh (tế bào hành, tế bào máu,...); thí nghiệm tính thấm có chọn lọc của màng sinh chất tế bào sống.'),
 'Quan sát tế bào máu trong các môi trường':E('Sinh học 10 – Trao đổi chất qua màng','Quan sát hồng cầu trương lên, vỡ hoặc nhăn lại trong các môi trường có nồng độ khác nhau.',
  'Làm được thí nghiệm và quan sát hiện tượng co và phản co nguyên sinh (tế bào hành, tế bào máu,...); thí nghiệm tính thấm có chọn lọc của màng sinh chất tế bào sống.'),
 'Ảnh hưởng của nhiệt độ đến enzyme amylase':E('Sinh học 10 – Enzyme','Đo thời gian tinh bột bị thủy phân (thử iodine) ở các nhiệt độ khác nhau.',
  'Phân tích được các yếu tố ảnh hưởng đến hoạt động xúc tác của enzyme.','Thực hành: làm được thí nghiệm phân tích ảnh hưởng của một số yếu tố đến hoạt tính của enzyme; thí nghiệm kiểm tra hoạt tính thuỷ phân tinh bột của amylase.'),
 'Enzyme catalase trong khoai tây':E('Sinh học 10 – Enzyme','Quan sát và so sánh lượng bọt khí O₂ khi nhỏ H₂O₂ lên khoai tây sống, chín.',
  'Thực hành: làm được thí nghiệm phân tích ảnh hưởng của một số yếu tố đến hoạt tính của enzyme; thí nghiệm kiểm tra hoạt tính thuỷ phân tinh bột của amylase.','Phân tích được các yếu tố ảnh hưởng đến hoạt động xúc tác của enzyme.'),
 'Cành rong thải khí khi được chiếu sáng':E('KHTN 7 – Quang hợp','So sánh số bọt khí thoát ra từ cành rong khi có ánh sáng và khi không có ánh sáng.',
  'Tiến hành được thí nghiệm chứng minh quang hợp ở cây xanh.','Nêu được một số yếu tố chủ yếu ảnh hưởng đến quang hợp, hô hấp tế bào.'),
 'Ảnh hưởng của ánh sáng đến quang hợp':E('Sinh học 11 – Quang hợp','Đếm số bọt khí thoát ra từ cành rong trong một đơn vị thời gian khi thay đổi cường độ ánh sáng.',
  'Thiết kế và thực hiện được các thí nghiệm về sự hình thành tinh bột; thải oxygen trong quá trình quang hợp.','Phân tích được ảnh hưởng của các điều kiện đến quang hợp (ánh sáng, CO₂, nhiệt độ).'),
 'Xác định thành phần hóa học của tế bào':E('Sinh học 10 – Thành phần hóa học của tế bào','Quan sát màu sắc khi thử tinh bột (iodine), đường khử (Benedict), protein (biuret), lipid (ethanol, tạo nhũ tương).',
  'Thực hành xác định (định tính) được một số thành phần hoá học có trong tế bào (protein, lipid,...).'),
 'Quan sát nguyên phân ở đỉnh rễ hành':E('Sinh học 10 – Chu kì tế bào, nguyên phân','Quan sát các kì của nguyên phân trên tiêu bản đỉnh rễ hành.',
  'Thực hành làm được tiêu bản nhiễm sắc thể để quan sát quá trình nguyên phân (hành tây, hành ta, đại mạch, cây tỏi, lay ơn, khoai môn,...).'),
 'Quan sát giảm phân, vi khuẩn sữa chua':E('Sinh học 10 – Giảm phân; Vi sinh vật','Quan sát các kì giảm phân ở tiêu bản hoa hành và tinh hoàn châu chấu đực; quan sát vi khuẩn lactic trong sữa chua.',
  'Làm được tiêu bản quan sát quá trình giảm phân ở tế bào động vật, thực vật (châu chấu đực, hoa hành,...).','Thực hành làm được tiêu bản và quan sát được tế bào sinh vật nhân sơ (vi khuẩn).'),
 'Tính thấm có chọn lọc của màng sinh chất':E('Sinh học 10 – Màng sinh chất','Quan sát sự bắt màu của tế bào sống và tế bào chết khi nhuộm.',
  'Làm được thí nghiệm và quan sát hiện tượng co và phản co nguyên sinh (tế bào hành, tế bào máu,...); thí nghiệm tính thấm có chọn lọc của màng sinh chất tế bào sống.'),
 /* ---- Vi sinh vật ---- */
 'Sinh trưởng của quần thể vi khuẩn':E('Sinh học 10 – Sinh trưởng của vi sinh vật','Đếm số tế bào theo thời gian nuôi cấy; vẽ đường cong sinh trưởng.',
  'Trình bày được các pha sinh trưởng của quần thể vi khuẩn trong nuôi cấy không liên tục.','Vẽ và phân tích được đường cong sinh trưởng.'),
 'Đếm khuẩn lạc bằng phương pháp pha loãng':E('Sinh học 10 – Phương pháp nghiên cứu vi sinh vật','Đếm số khuẩn lạc trên đĩa thạch ở các độ pha loãng; tính mật độ vi khuẩn.',
  'Thực hành được một số phương pháp nghiên cứu vi sinh vật thông dụng.'),
 'Thử tác dụng của kháng sinh':E('Sinh học 10 – Vi sinh vật','Đo đường kính vòng vô khuẩn quanh khoanh giấy kháng sinh.',
  'Trình bày được ý nghĩa của việc sử dụng kháng sinh để ức chế hoặc tiêu diệt vi sinh vật gây bệnh và tác hại của việc lạm dụng thuốc kháng sinh trong chữa bệnh cho con người và động vật.'),
 'Làm sữa chua, lên men rượu':E('Sinh học 10 – Công nghệ vi sinh vật','Đo pH và nồng độ sản phẩm theo thời gian ủ trong lên men lactic, lên men rượu.',
  'Làm được một số sản phẩm lên men từ vi sinh vật (sữa chua, dưa chua, bánh mì,...).'),
 /* ---- Sinh lí thực vật ---- */
 'Đo cường độ thoát hơi nước':E('Sinh học 11 – Trao đổi nước ở thực vật','Đo lượng nước thoát qua lá trong thời gian xác định ở các điều kiện khác nhau.',
  'Thực hiện được các thí nghiệm chứng minh sự hút nước ở rễ; vận chuyển nước ở thân và thoát hơi nước ở lá.'),
 'Tách chiết sắc tố bằng sắc kí giấy':E('Sinh học 11 – Quang hợp','Quan sát các vạch màu của diệp lục, carotenoid trên giấy sắc kí.',
  'Thực hành, quan sát được lục lạp trong tế bào thực vật; nhận biết, tách chiết các sắc tố (chlorophyll a, b; carotene và xanthophyll) trong lá cây.'),
 'Quang hợp tạo tinh bột ở lá':E('Sinh học 11 – Quang hợp; KHTN 7','Quan sát phần lá được chiếu sáng bắt màu xanh tím với iodine, phần bị che không bắt màu.',
  'Thiết kế và thực hiện được các thí nghiệm về sự hình thành tinh bột; thải oxygen trong quá trình quang hợp. (Sinh học 11)','Tiến hành được thí nghiệm chứng minh quang hợp ở cây xanh. (KHTN 7)'),
 'Hô hấp ở hạt nảy mầm':E('Sinh học 11 – Hô hấp ở thực vật; KHTN 7','Quan sát que đóm tắt, nước vôi vẩn đục ở bình hạt nảy mầm; đo nhiệt độ.',
  'Thực hành được thí nghiệm hô hấp ở thực vật. (Sinh học 11)','Tiến hành được thí nghiệm về hô hấp tế bào ở thực vật thông qua sự nảy mầm của hạt. (KHTN 7)'),
 'Thủy canh: biểu hiện thiếu khoáng':E('Sinh học 11 – Dinh dưỡng khoáng','Quan sát biểu hiện của cây khi thiếu N, P, K, Mg… trong dung dịch thủy canh.',
  'Quan sát và nhận biết được một số biểu hiện của cây do thiếu khoáng.','Thực hiện được các bài thực hành về thuỷ canh, khí canh.'),
 'Hướng sáng, hướng trọng lực, cây trinh nữ':E('Sinh học 11 – Cảm ứng ở thực vật; KHTN 7','Quan sát hướng mọc của thân, rễ và phản ứng cụp lá của cây trinh nữ.',
  'Thực hiện được thí nghiệm về cảm ứng ở một số loài cây. (Sinh học 11)','Trình bày được cách làm thí nghiệm chứng minh tính cảm ứng ở thực vật (ví dụ hướng sáng, hướng nước, hướng tiếp xúc). (KHTN 7)'),
 /* ---- Sinh lí người, động vật ---- */
 'Đo huyết áp và nhịp tim':E('Sinh học 11 – Tuần hoàn; KHTN 8','Đo huyết áp tâm thu, tâm trương, nhịp tim và nhịp thở ở trạng thái nghỉ, sau vận động.',
  'Thực hành: Đo được huyết áp ở người và nhận biết được trạng thái sức khoẻ từ kết quả đo. Đo nhịp tim người ở các trạng thái hoạt động khác nhau và giải thích kết quả. (Sinh học 11)','Thực hiện được các bước đo huyết áp. (KHTN 8)'),
 'Tính tự động của tim ếch':E('Sinh học 11 – Tuần hoàn','Đếm nhịp tim ếch khi nhỏ adrenaline, acetylcholine hoặc kích thích dây thần kinh.',
  'Thực hành: mổ được tim ếch và tìm hiểu tính tự động của tim; tìm hiểu được vai trò của dây thần kinh giao cảm và đối giao cảm; tìm hiểu được tác động của adrenalin đến hoạt động của tim.'),
 /* ---- Di truyền ---- */
 'Tách chiết DNA':E('Sinh học 12 – DNA','Quan sát sợi DNA kết tủa trong cồn sau khi nghiền mẫu và xử lí.',
  'Thực hành tách chiết được DNA.'),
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
  'Thực hành tính được kích thước của quần thể thực vật và các động vật ít di chuyển; tính được kích thước của quần thể động vật theo phương pháp “bắt, đánh dấu, thả, bắt lại”.'),
 'Thiết kế bể thủy sinh':E('Sinh học 12 – Hệ sinh thái','Theo dõi O₂, CO₂, pH và số sinh vật trong bể thủy sinh theo ngày.',
  'Thiết kế được hệ sinh thái nhân tạo (bể thủy sinh); phân tích được các thành phần và sự cân bằng của hệ.',''),
 'Tháp sinh thái và hiệu suất sinh thái':E('Sinh học 12 – Dòng năng lượng','Quan sát tháp năng lượng, tính hiệu suất sinh thái giữa các bậc dinh dưỡng.',
  'Phân tích được dòng năng lượng và tính hiệu suất sinh thái trong chuỗi thức ăn.',''),
 'Chọn lọc tự nhiên ở bướm bạch dương':E('Sinh học 12 – Tiến hóa','Theo dõi tỉ lệ bướm sẫm màu qua các thế hệ khi môi trường thay đổi.',
  'Giải thích được vai trò của chọn lọc tự nhiên trong hình thành đặc điểm thích nghi.',''),
 /* ---- Tiêu hóa ---- */
 'Vai trò của enzyme amylase trong nước bọt':E('Sinh học 10 – Enzyme','Quan sát kết quả thử iodine, Benedict ở các ống nghiệm có nước bọt, ở các điều kiện khác nhau.',
  'Thực hành: làm được thí nghiệm phân tích ảnh hưởng của một số yếu tố đến hoạt tính của enzyme; thí nghiệm kiểm tra hoạt tính thuỷ phân tinh bột của amylase.','Phân tích được các yếu tố ảnh hưởng đến hoạt động xúc tác của enzyme.'),
 /* ---- Bài tiết ---- */
 'Phân tích nước tiểu bằng que thử':E('Sinh học 11 – Bài tiết','Đọc các chỉ số glucose, protein, pH… của mẫu nước tiểu trên que thử.',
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
 'Quan sát khí khổng':E('Sinh học 11 – Trao đổi nước và khoáng ở thực vật','Quan sát khí khổng ở biểu bì mặt trên, mặt dưới lá dưới kính hiển vi; đếm số khí khổng trong vi trường, tính mật độ khí khổng; quan sát khí khổng mở, đóng ở các điều kiện khác nhau.',
  'Thông qua thực hành, quan sát được cấu tạo khí khổng ở lá.','Trình bày được cơ chế đóng mở khí khổng thực hiện chức năng điều tiết quá trình thoát hơi nước.')
});
})();
