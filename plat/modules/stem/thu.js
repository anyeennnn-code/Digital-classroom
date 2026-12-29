/* ===== Thí nghiệm STEM: mục đích và gợi ý “Thử thay đổi” của 52 thí nghiệm dựng sẵn (đợt 2, docs/stem/KE-HOACH.md) =====
   'tên bài': {m: mục đích, t: [[câu gợi ý, thay đổi], …]}. Mỗi gợi ý tính từ thông số ban đầu của bài.
   Thay đổi: {thiết bị: {thông số: giá trị}}; thiết bị thứ hai cùng loại ghi 'scope#1'; luật IoT: mcu: {luat: [thứ tự, {v: ngưỡng, h: trễ}], them: [cảm biến, phép so, ngưỡng, trễ, thiết bị]}.
   Câu chữ do An Yênnn duyệt trong bảng Excel; sửa câu ở đây thì sửa cả bản dịch ở en_thu.js. */
window.STEM_THU={
'Hộp giữ nhiệt cho cơm trưa':{m:'Tìm cách làm hộp để nước nóng 85 °C còn trên 60 °C sau 3 giờ; hiểu vật liệu, độ dày vách và nắp ảnh hưởng thế nào đến sự truyền nhiệt.',t:[
 ['Tăng độ dày vách từ 20 lên 40 mm. Sau 3 giờ nước còn bao nhiêu độ?',{tbox:{d:40}}],
 ['Bỏ nắp hộp. Nước nguội nhanh hơn bao nhiêu?',{tbox:{lid:false}}],
 ['Đổi vách xốp thành bìa carton cùng độ dày. Nước giữ ấm lâu hơn hay mau nguội hơn?',{tbox:{mat:'carton'}}]]},
'Pin mặt trời chạy quạt mini':{m:'Tìm cách đặt tấm pin để quạt quay đủ mạnh; hiểu góc nghiêng, thời điểm trong ngày và bóng che ảnh hưởng thế nào đến công suất.',t:[
 ['Che bóng 30 % tấm pin. Quạt còn quay đủ mạnh không?',{solar:{shade:30}}],
 ['Đổi giờ từ 12 giờ sang 8 giờ sáng. Công suất giảm bao nhiêu?',{solar:{h:8}}],
 ['Dựng tấm pin nghiêng 60° lúc giữa trưa. Vì sao công suất giảm?',{solar:{beta:60}}]]},
'Tua-bin gió mini thắp đèn':{m:'Tìm cỡ cánh và góc đặt cánh để tua-bin thắp sáng được đèn LED; hiểu tốc độ gió và chiều dài cánh ảnh hưởng thế nào đến công suất.',t:[
 ['Giảm tốc độ gió từ 5 xuống 3 m/s. Đèn còn sáng không?',{wind:{v:3}}],
 ['Rút ngắn cánh từ 15 xuống 7 cm. Công suất còn bao nhiêu phần?',{wind:{r:7}}],
 ['Xoay cánh từ 12° lên 30°. Tua-bin còn lấy được bao nhiêu năng lượng gió?',{wind:{pitch:30}}]]},
'Cần cẩu nam châm điện':{m:'Tìm cách tăng lực hút của nam châm điện mà cuộn dây không quá nóng; hiểu vai trò của số vòng dây, dòng điện và lõi sắt.',t:[
 ['Giảm điện áp từ 6 xuống 3 V. Cuộn dây còn nóng không, hút được bao nhiêu kẹp giấy?',{psu:{V:3}}],
 ['Tăng số vòng dây từ 200 lên 450. Dòng điện và độ nóng thay đổi thế nào?',{emag:{N:450}}],
 ['Rút lõi sắt, chỉ để ống nhựa. Nam châm còn hút được kẹp giấy không?',{emag:{core:'khong'}}]]},
'Hộp cách âm cho máy bơm bể cá':{m:'Tìm vật liệu và độ dày vỏ hộp để tiếng máy bơm bên ngoài không quá 55 dB; hiểu vì sao vỏ nặng và kín cách âm tốt hơn.',t:[
 ['Tăng độ dày vỏ MDF từ 9 lên 12 mm. Bên ngoài còn bao nhiêu dB?',{sbox:{d:12}}],
 ['Để một khe hở luồn dây điện. Hộp còn cách âm được bao nhiêu?',{sbox:{gap:true}}],
 ['Đổi vỏ MDF thành xốp cùng độ dày. Vật liệu nhẹ cách âm tốt hơn hay kém hơn?',{sbox:{mat:'xop'}}]]},
'Bộ lọc nước sinh hoạt':{m:'Tìm độ dày các lớp lọc để nước ao hồ đạt độ đục không quá 2 NTU; hiểu vai trò của cát, than hoạt tính và giới hạn của cách lọc này.',t:[
 ['Tăng lớp cát từ 10 lên 25 cm. Nước trong hơn bao nhiêu, chảy chậm đi bao nhiêu?',{wfilter:{cat:25}}],
 ['Tăng cả cát lên 25 cm và than lên 15 cm. Nước đã đạt chưa?',{wfilter:{cat:25,than:15}}],
 ['Giữ cát 25 cm và than 15 cm, đổi nguồn thành nước lợ. Nước đã trong nhưng có hết mặn không?',{wfilter:{src:'man',cat:25,than:15}}]]},
'Bình sinh thái kín':{m:'Tìm thể tích bình để trong 12 giờ tối lượng CO₂ tăng không quá 1 000 ppm; hiểu quan hệ giữa quang hợp và hô hấp.',t:[
 ['Tắt đèn chiếu sáng. Lượng CO₂ tăng hay giảm?',{chamber:{light:false}}],
 ['Tăng thể tích bình từ 3 lên 10 L. Trong 12 giờ tối CO₂ tăng bao nhiêu, bình đã đạt chưa?',{chamber:{V:10}}],
 ['Thay sinh vật bằng hạt đậu nảy mầm. Vì sao có đèn mà CO₂ vẫn tăng?',{chamber:{org:'hat'}}]]},
'Xe tự chế lăn trên máng nghiêng':{m:'Tìm cách để xe lăn hết máng 1 m trong không quá 1,5 giây; hiểu độ nghiêng, loại bánh và ổ bi ảnh hưởng thế nào đến tốc độ.',t:[
 ['Giảm độ nghiêng từ 8° xuống 5°. Xe đi hết máng mất bao lâu?',{ramp:{ang:5}}],
 ['Lắp ổ bi vào trục bánh xe. Năng lượng mất do ma sát còn bao nhiêu?',{ramp:{bi:true}}],
 ['Đổi bánh cao su thành bánh xốp. Vì sao xe chậm hơn?',{ramp:{wheel:'xop'}}]]},
'Cân lò xo tự chế':{m:'Chọn lò xo để cân được vật tới 500 g và dễ đọc vạch chia; hiểu độ giãn của lò xo tỉ lệ với khối lượng vật treo.',t:[
 ['Tăng vật treo từ 200 lên 400 g. Độ giãn có tăng gấp đôi không?',{spring:{m:400}}],
 ['Đổi dây thép từ 0,8 xuống 0,5 mm. Cân còn đo được tới 500 g không?',{spring:{d:0.5}}],
 ['Giảm số vòng từ 30 xuống 10. Lò xo cứng hơn hay mềm hơn?',{spring:{n:10}}]]},
'Đèn LED cho mô hình ngôi nhà':{m:'Chọn điện trở để đèn LED sáng tốt mà không cháy; hiểu điện trở làm thay đổi dòng điện qua đèn thế nào.',t:[
 ['Giảm điện trở từ 150 xuống 47 Ω. Đèn có bị cháy không?',{ledc:{R:47}}],
 ['Tăng điện trở lên 1 kΩ. Đèn còn đủ sáng không?',{ledc:{R:1000}}],
 ['Mắc 3 đèn nối tiếp vào nguồn 5 V. Vì sao đèn không sáng?',{ledc:{mode:'nt'}}]]},
'Chọn vải làm khẩu trang':{m:'So sánh khe hở giữa các sợi của nhiều loại vải để chọn lớp chặn được giọt bắn từ 5 µm; hiểu đây là chặn cơ học, khẩu trang y tế còn giữ hạt nhờ lớp lọc tích điện.',t:[
 ['Đổi vải cotton thành giấy lọc cà phê. Khe hở nhỏ hơn bao nhiêu lần?',{'scope#1':{smp:'giay',obj:40}}],
 ['Đổi vải cotton thành vải thun mỏng. Vải nào chặn hạt tốt hơn?',{'scope#1':{smp:'thun'}}],
 ['Đổi vải cotton thành lưới chống muỗi. Lưới chặn được hạt nào trong bảng?',{'scope#1':{smp:'luoi',obj:4}}]]},
'Máy chiếu ảnh từ điện thoại':{m:'Tìm vị trí đặt điện thoại để ảnh hiện rõ và lớn trên tường; hiểu khoảng cách vật và tiêu cự quyết định vị trí, cỡ ảnh.',t:[
 ['Đưa điện thoại từ 18 ra 25 cm. Ảnh to lên hay nhỏ đi?',{lens:{d:25}}],
 ['Đưa điện thoại vào 16 cm, gần sát tiêu cự. Phải đặt màn cách bao xa?',{lens:{d:16}}],
 ['Đưa điện thoại vào 10 cm, trong khoảng tiêu cự. Còn hứng được ảnh trên tường không?',{lens:{d:10}}]]},
'Kiểm tra dung sai chi tiết in 3D':{m:'Đo chi tiết in 3D bằng thước cặp và kết luận có nằm trong dung sai không; hiểu nhựa co lại khi nguội làm sai kích thước.',t:[
 ['Đổi nhựa PLA thành ABS rồi đo lại. Chi tiết nhỏ đi bao nhiêu?',{caliper:{mat:'abs'}}],
 ['Tăng kích thước từ 20 lên 100 mm rồi đo lại. Chi tiết còn trong dung sai không?',{caliper:{D:100}}],
 ['Vẫn 100 mm nhưng bù co ngót trong phần mềm rồi đo lại. Chi tiết đã đạt chưa?',{caliper:{D:100,comp:true}}]]},
'Máy quang phổ mini từ đĩa CD':{m:'Tìm bộ phận tách màu và khoảng cách màn để thấy rõ quang phổ; phân biệt quang phổ liên tục của đèn sợi đốt với quang phổ vạch của đèn huỳnh quang.',t:[
 ['Đổi mảnh đĩa CD thành cách tử 300 vạch/mm. Dải màu rộng ra hay hẹp lại?',{grating:{g:'ct300'}}],
 ['Tăng khoảng cách tới màn từ 30 lên 60 cm. Dải màu rộng gấp mấy lần?',{grating:{L:60}}],
 ['Đổi đĩa CD thành lăng kính. Dải màu có đủ rộng để quan sát không?',{grating:{g:'prism'}}],
 ['Đổi đèn huỳnh quang thành đèn sợi đốt. Quang phổ khác nhau thế nào?',{grating:{src:'trang'}}]]},
'Mạch phân tần cho loa hai đường tiếng':{m:'Chọn điện trở và tụ điện để tần số cắt nằm trong khoảng 2 000 – 4 000 Hz; hiểu mạch lọc giữ lại hay làm yếu tín hiệu theo tần số.',t:[
 ['Giảm điện trở từ 1 kΩ xuống 470 Ω. Tần số cắt tăng hay giảm?',{rcnet:{R:470}}],
 ['Tăng tần số máy phát từ 1 lên 10 kHz. Tín hiệu ra loa trầm còn bao nhiêu phần?',{siggen:{f:10000},osc:{tb:20}}],
 ['Đổi mạch thông thấp thành thông cao. Ở 1 kHz tín hiệu ra mạnh lên hay yếu đi?',{rcnet:{type:'hp'}}]]},
'Tủ ấp trứng điều khiển tự động':{m:'Tìm cách điều khiển đèn sưởi để tủ giữ được 37,5 ± 0,3 °C ít nhất 90 % thời gian; so sánh điều khiển bật – tắt với điều khiển PI.',t:[
 ['Giảm độ trễ đóng ngắt từ 0,6 xuống 0,2 °C rồi ghi lại. Nhiệt độ ổn định hơn không, rơ-le đóng ngắt bao nhiêu lần?',{incub:{hy:0.2}}],
 ['Đổi sang điều khiển PI rồi ghi lại. Tủ giữ đúng nhiệt độ bao nhiêu phần thời gian?',{incub:{mode:'pi'}}],
 ['Đổi vỏ xốp 3 cm thành thùng carton rồi ghi lại. Tủ tốn thêm bao nhiêu điện?',{incub:{ins:'carton'}}]]},
'Xe mô hình leo dốc':{m:'Chọn tỉ số truyền để xe 1,2 kg leo được dốc 10° mà động cơ không quá tải; hiểu bánh răng đổi tốc độ lấy lực kéo.',t:[
 ['Đổi bánh răng bị dẫn từ 24 lên 48 răng. Xe chậm đi bao nhiêu, động cơ nhẹ tải hơn bao nhiêu?',{gear:{z2:48}}],
 ['Tăng độ dốc từ 10° lên 30°. Động cơ có bị quá tải không?',{wheel:{slope:30}}],
 ['Chỉ dùng 1 động cơ thay vì 2. Tải của động cơ tăng bao nhiêu?',{wheel:{nm:1}}]]},
'Tời nâng hàng mini':{m:'Chọn bộ truyền đai và trục quấn để tời nâng được vật 1 kg; hiểu nâng nặng hơn thì phải nâng chậm hơn.',t:[
 ['Tăng vật nâng từ 1 lên 3 kg. Động cơ có bị quá tải không?',{winch:{m:3}}],
 ['Vẫn 3 kg nhưng đổi bánh bị dẫn từ 30 lên 60 mm. Tời đã nâng tốt chưa?',{winch:{m:3},pulley:{d2:60}}],
 ['Tăng đường kính trục quấn từ 20 lên 40 mm. Nâng nhanh hơn hay chậm hơn?',{winch:{d:40}}]]},
'Cầu que kem chịu tải':{m:'Tìm cách dán que kem để cầu dài 30 cm mang được vật 1 kg mà không võng quá 3 mm; hiểu vì sao cầu dày cứng hơn cầu rộng.',t:[
 ['Bỏ bớt một nửa: từ 4 lớp còn 2 lớp. Cầu võng thêm bao nhiêu lần?',{beam:{n:2}}],
 ['Vẫn 2 lớp nhưng rộng gấp đôi, 20 mm. Cầu có cứng bằng 4 lớp không?',{beam:{n:2,b:20}}],
 ['Tăng tải từ 1 lên 3 kg. Cầu còn an toàn không?',{beam:{load:3}}]]},
'In 3D giá đỡ điện thoại':{m:'Chọn độ dày lớp và mật độ điền đầy để in xong giá đỡ trong không quá 4 giờ; hiểu in mịn và in đặc tốn thêm thời gian, nhựa.',t:[
 ['Đổi lớp in từ 0,2 xuống 0,1 mm. Thời gian in tăng bao nhiêu?',{print3d:{lh:0.1}}],
 ['Tăng mật độ điền đầy từ 20 lên 80 %. Tốn thêm bao nhiêu nhựa, bền hơn bao nhiêu?',{print3d:{inf:80}}],
 ['Tăng chiều cao từ 90 lên 260 mm. Máy có in được không?',{print3d:{Z:260}}]]},
'Cắt laser vỏ hộp gỗ':{m:'Chọn vật liệu và loại máy laser để cắt đứt vỏ hộp mà mép ít cháy; biết vật liệu nào không được đưa vào máy laser.',t:[
 ['Đổi gỗ MDF từ 3 lên 5 mm. Máy phải cắt mấy lượt?',{laser:{mat:'mdf5'}}],
 ['Vẫn MDF 5 mm nhưng dùng máy CO₂ 40 W. Thời gian còn bao nhiêu?',{laser:{mat:'mdf5',m:'co40'}}],
 ['Chọn tấm nhựa PVC. Vì sao trang không cho cắt?',{laser:{mat:'pvc'}}]]},
'Khoan lỗ lắp động cơ trên tấm mica':{m:'Chọn tốc độ quay phù hợp để khoan mica không nứt, không chảy; hiểu mũi khoan càng lớn càng phải quay chậm.',t:[
 ['Đổi mũi khoan từ 3 lên 8 mm, giữ 3 000 vòng/phút. Tốc độ còn phù hợp không?',{drill:{D:8}}],
 ['Vẫn mũi 8 mm nhưng giảm còn 1 200 vòng/phút. Đã đạt chưa?',{drill:{D:8,n:1200}}],
 ['Đổi mica thành gỗ, giữ mũi 3 mm. Gỗ cần quay nhanh hơn hay chậm hơn?',{drill:{mat:'go'}}]]},
'Bàn trượt vít me cho máy vẽ':{m:'Chọn bước ren vít me để bàn trượt chạy đủ nhanh mà động cơ không quá tải; hiểu mỗi vòng quay bàn trượt đi đúng một bước ren.',t:[
 ['Đổi bước ren từ 8 xuống 2 mm. Bàn trượt chậm đi bao nhiêu lần?',{lscrew:{pitch:2}}],
 ['Tăng lực cản từ 30 lên 90 N. Động cơ còn đẩy được không?',{lscrew:{F:90}}],
 ['Vẫn 90 N nhưng đổi bước ren xuống 2 mm. Vì sao động cơ nhẹ tải hơn?',{lscrew:{F:90,pitch:2}}]]},
'Phay CNC biển tên lớp học':{m:'Chọn dao và chế độ cắt để phay biển tên nhanh mà dao không quá tải; hiểu vật liệu cứng phải cắt nông và chậm hơn.',t:[
 ['Đổi dao từ 3,175 xuống 1 mm để khắc nét nhỏ. Thời gian phay tăng bao nhiêu?',{cnc:{D:1}}],
 ['Đổi vật liệu từ gỗ thành nhôm. Phải cắt bao nhiêu lượt?',{cnc:{mat:'nhom'}}],
 ['Phay nhôm bằng dao 2 mm, sâu 4 mm. Dao có bị quá tải không?',{cnc:{mat:'nhom',D:2}}]]},
'Đèn báo LED dùng pin 9 V':{m:'Tính và chọn điện trở chuẩn để dòng điện qua đèn báo từ 5 đến 20 mA; hiểu dòng điện càng lớn thì pin càng mau hết.',t:[
 ['Giảm dòng mong muốn từ 15 xuống 8 mA. Pin dùng được lâu hơn bao nhiêu?',{ecirc:{I:8}}],
 ['Tăng dòng mong muốn lên 25 mA. Vì sao không nên?',{ecirc:{I:25}}],
 ['Đổi pin 9 V thành 3 pin AA. Cần điện trở bao nhiêu, công suất tỏa ra giảm thế nào?',{ecirc:{src:'aa3'}}]]},
'Bảng kê chi phí sản phẩm':{m:'Lập bảng kê linh kiện của xe mô hình và so với ngân sách; hiểu thay đổi thiết kế làm thay đổi chi phí.',t:[
 ['Tăng từ 2 lên 4 động cơ. Tổng chi phí tăng bao nhiêu?',{wheel:{nm:4}}],
 ['Giảm ngân sách từ 300 xuống 100 nghìn đồng. Sản phẩm còn trong ngân sách không?',{bom:{budget:100}}],
 ['Đổi bánh răng bị dẫn từ 36 xuống 24 răng. Xe nhanh hơn mà chi phí có đổi không?',{gear:{z2:24}}]]},
'Robot dò line hai mắt (bật – tắt)':{m:'Tìm tốc độ lớn nhất để robot hai mắt đi hết vòng mà không lệch vạch quá 5 cm; hiểu chạy càng nhanh càng rẽ trễ.',t:[
 ['Tăng tốc độ từ 25 lên 50 cm/s rồi chạy. Robot lệch khỏi vạch thêm bao nhiêu?',{robot:{v:50}}],
 ['Tăng tốc độ lên 65 cm/s rồi chạy. Robot còn bám được vạch không?',{robot:{v:65}}],
 ['Vẫn 25 cm/s nhưng đổi sang 3 mắt dò rồi chạy. Robot đi êm hơn không?',{robot:{ns:3}}]]},
'Robot dò line ba mắt (tỉ lệ P)':{m:'Tìm hệ số Kp để robot bám đường uốn lượn mà ít lắc; hiểu Kp nhỏ thì rẽ chậm, Kp lớn thì xe lắc.',t:[
 ['Giảm Kp từ 3 xuống 1 rồi chạy. Robot có kịp rẽ ở khúc cua không?',{robot:{kp:1}}],
 ['Tăng Kp từ 3 lên 10 rồi chạy. Độ lệch trung bình thay đổi thế nào?',{robot:{kp:10}}],
 ['Đổi sang điều khiển bật – tắt rồi chạy. Cách nào bám vạch tốt hơn?',{robot:{ctl:'bb'}}]]},
'Robot dừng trước vật cản':{m:'Tìm hiểu cảm biến siêu âm giúp robot dừng trước vật cản thế nào; hiểu chạy càng nhanh thì quãng đường trượt thêm càng dài.',t:[
 ['Tắt cảm biến siêu âm rồi chạy. Điều gì xảy ra với robot?',{robot:{us:false}}],
 ['Tăng tốc độ từ 30 lên 60 cm/s rồi chạy. Robot dừng cách vật bao xa?',{robot:{v:60}}],
 ['Giảm tốc độ xuống 10 cm/s rồi chạy. Khoảng cách khi dừng thay đổi thế nào?',{robot:{v:10}}]]},
'Robot dò line PID tốc độ cao':{m:'Chỉnh hệ số Kd để robot chạy đường số 8 ở 80 cm/s mà không lệch vạch quá 5 cm; hiểu thành phần vi phân giúp xe bớt lắc khi chạy nhanh.',t:[
 ['Tăng tốc độ từ 60 lên 80 cm/s rồi chạy. Robot còn bám được vạch không?',{robot:{v:80}}],
 ['Vẫn 80 cm/s nhưng đặt Kd về 0 rồi chạy. Độ lệch lớn nhất tăng bao nhiêu?',{robot:{v:80,kd:0}}],
 ['Vẫn 80 cm/s, tăng Kd lên 3 rồi chạy. Kd quá lớn có tốt không?',{robot:{v:80,kd:3}}]]},
'Tay gắp hai khâu':{m:'Chọn chiều dài khâu và servo để tay gắp với tới và nâng được vật; hiểu tay càng dài thì khớp vai càng phải khỏe.',t:[
 ['Đổi servo MG996R thành SG90. Khớp vai còn đủ khỏe không?',{arm:{sv:'sg90'}}],
 ['Tăng vật gắp từ 50 lên 300 g. Mômen ở vai tăng bao nhiêu?',{arm:{m:300}}],
 ['Rút ngắn cả hai khâu còn 10 cm. Tay còn với tới vật không?',{arm:{L1:10,L2:10}}]]},
'Vườn rau tưới tự động':{m:'Tìm ngưỡng bật bơm và khoảng trễ để đất đủ ẩm mà ít tốn nước; hiểu cách cảm biến điều khiển máy bơm.',t:[
 ['Giảm ngưỡng bật bơm từ 45 xuống 25 % rồi chạy. Trong ngày máy bơm có bật lần nào không?',{mcu:{luat:[0,{v:'25'}]}}],
 ['Bỏ khoảng trễ (đặt 0) rồi chạy. Máy bơm đóng ngắt bao nhiêu lần?',{mcu:{luat:[0,{h:'0'}]}}],
 ['Tăng ngưỡng lên 70 % rồi chạy. Tốn thêm bao nhiêu nước?',{mcu:{luat:[0,{v:'70'}]}}]]},
'Nhà thông minh: đèn tự bật, báo khí gas':{m:'Đặt luật để đèn chỉ sáng khi trời tối và có người, còi báo sớm khi rò khí gas; hiểu cách kết hợp hai cảm biến.',t:[
 ['Bỏ điều kiện có người rồi chạy. Đèn sáng lãng phí bao nhiêu giờ?',{mcu:{luat:[0,{s2:null}]}}],
 ['Tăng ngưỡng báo khí gas từ 300 lên 900 ppm rồi chạy. Còi báo chậm hơn bao nhiêu phút?',{mcu:{luat:[1,{v:'900'}]}}],
 ['Giảm ngưỡng ánh sáng từ 100 xuống 10 lux rồi chạy. Có lúc nào người ở trong tối không?',{mcu:{luat:[0,{v:'10'}]}}]]},
'Phòng học: thông gió theo CO₂':{m:'Tìm luật điều khiển quạt và cửa sổ để CO₂ trong lớp không quá 1 000 ppm; hiểu vì sao một quạt có thể chưa đủ.',t:[
 ['Hạ ngưỡng bật quạt từ 1 000 xuống 700 ppm rồi chạy. CO₂ đã đạt chưa?',{mcu:{luat:[0,{v:'700'}]}}],
 ['Thêm luật mở cửa sổ khi CO₂ trên 800 ppm rồi chạy. Kết quả thay đổi thế nào?',{mcu:{them:['iCO2','>','800','200','door']}}],
 ['Tắt quạt, chỉ mở cửa sổ khi CO₂ trên 800 ppm rồi chạy. Chỉ mở cửa sổ đã đủ chưa?',{mcu:{luat:[0,{v:'800',a:'door'}]}}]]},
'Trạm quan trắc không khí':{m:'Theo dõi bụi mịn PM2,5 trong ngày và chọn mức cảnh báo để không bỏ sót lúc bụi cao mà còi không kêu suốt ngày; biết lúc nào trong ngày không khí bụi nhất.',t:[
 ['Hạ ngưỡng cảnh báo từ 50 xuống 25 µg/m³ rồi chạy. Còi bật mấy lần, kêu tổng cộng bao nhiêu giờ? Vì sao đặt ngưỡng quá thấp cũng không tốt?',{mcu:{luat:[0,{v:'25'}]}}],
 ['Tăng ngưỡng lên 150 µg/m³ rồi chạy. Trạm có bỏ sót lúc bụi cao không?',{mcu:{luat:[0,{v:'150'}]}}],
 ['Đổi ngưỡng cảnh báo thành 60 µg/m³ rồi chạy. Còi có kêu vào đúng hai lúc bụi cao nhất trong ngày không?',{mcu:{luat:[0,{v:'60'}]}}]]},
'Phân loại rác bằng camera AI':{m:'Tìm số ảnh và cách chụp ảnh huấn luyện để máy phân loại rác đúng từ 90 %; hiểu máy học từ dữ liệu như thế nào.',t:[
 ['Tăng số ảnh từ 20 lên 100 ảnh mỗi lớp rồi huấn luyện. Máy đúng bao nhiêu phần trăm?',{aicam:{n:100}}],
 ['Vẫn 100 ảnh nhưng chụp nhiều góc, nhiều nền rồi huấn luyện. Kết quả đã đạt chưa?',{aicam:{n:100,div:'cao'}}],
 ['Quay lại ảnh cùng góc, cùng nền và đổi ánh sáng khi sử dụng. Máy còn nhận đúng không?',{aicam:{n:100,lt:'khac'}}]]},
'Camera AI tại biên trên băng chuyền':{m:'Chọn cỡ mô hình AI để vừa nhận đúng, vừa kịp tốc độ băng chuyền; hiểu mô hình lớn chính xác hơn nhưng chạy chậm hơn.',t:[
 ['Tăng tốc độ băng chuyền từ 60 lên 120 vật mỗi phút rồi chạy thử. Camera cần bao nhiêu khung/giây, có còn kịp không?',{aicam:{rate:120}}],
 ['Đổi sang mô hình cỡ nhỏ rồi chạy thử. Nhanh hơn mấy lần, có còn đủ chính xác không?',{aicam:{size:'nho'}}],
 ['Tăng ngưỡng độ tin cậy từ 0,6 lên 0,95 rồi chạy thử. Bao nhiêu vật bị bỏ qua?',{aicam:{thr:0.95}}]]},
'Phân tích dữ liệu vườn rau':{m:'Dùng số liệu cảm biến của vườn rau để tìm hai đại lượng liên quan với nhau; hiểu hệ số tương quan r cho biết điều gì.',t:[
 ['Đổi trục tung thành nhiệt độ rồi chạy. Ánh sáng và nhiệt độ liên hệ chặt không?',{aiplat:{y:'temp'}}],
 ['Đổi trục hoành thành thời gian rồi chạy. Độ ẩm đất thay đổi thế nào trong 3 ngày?',{aiplat:{x:'h'}}],
 ['Đổi trục hoành thành nhiệt độ, trục tung thành độ ẩm đất rồi chạy. Hệ số r nói lên điều gì, có chắc nhiệt độ là nguyên nhân không?',{aiplat:{x:'temp',y:'soil'}}]]},
'Hộp giữ nhiệt: hệ số truyền nhiệt, giữ ấm 5 giờ':{m:'Thiết kế hộp để nước còn trên 60 °C ít nhất 5 giờ; hiểu hệ số truyền nhiệt UA quyết định thời gian giữ ấm.',t:[
 ['Đổi vách carton 10 mm thành xốp 40 mm. Hệ số UA giảm mấy lần?',{tbox:{mat:'xop',d:40}}],
 ['Vẫn xốp 40 mm, phủ thêm giấy bạc. Giữ ấm được mấy giờ?',{tbox:{mat:'xop',d:40,col:'bac'}}],
 ['Thêm nữa: tăng lượng nước từ 0,5 lên 1 kg. Vì sao nước nguội chậm hơn?',{tbox:{mat:'xop',d:40,col:'bac',m:1}}]]},
'Pin mặt trời: góc nghiêng tối ưu, sạc pin dự phòng':{m:'Tìm góc nghiêng cho công suất lớn nhất và tính thời gian sạc pin 1 000 mAh; hiểu góc tốt nhất thay đổi theo giờ trong ngày.',t:[
 ['Giảm góc nghiêng từ 45° xuống 35°. Công suất tăng bao nhiêu?',{solar:{beta:35}}],
 ['Đổi giờ từ 9 giờ sang 12 giờ, giữ góc 45°. Góc tốt nhất lúc này là bao nhiêu?',{solar:{h:12}}],
 ['Đặt góc nghiêng 35°, giảm diện tích tấm pin từ 100 xuống 50 cm². Sạc đầy mất bao lâu?',{solar:{beta:35,A:50}}]]},
'Tua-bin gió: tối ưu hệ số công suất Cp':{m:'Tìm số cánh và góc đặt cánh để hệ số công suất Cp lớn nhất; hiểu tua-bin chỉ lấy được một phần năng lượng gió.',t:[
 ['Giảm góc đặt cánh từ 30° xuống 12°. Cp tăng bao nhiêu lần?',{wind:{pitch:12}}],
 ['Vẫn 12° nhưng giảm từ 6 còn 3 cánh. Cp tăng thêm bao nhiêu?',{wind:{pitch:12,nb:3}}],
 ['Giữ 3 cánh, 12°, tăng gió từ 5 lên 10 m/s. Cp có đổi không, công suất tăng mấy lần?',{wind:{pitch:12,nb:3,v:10}}]]},
'Nam châm điện: từ trường ống dây, công suất tỏa nhiệt':{m:'Tìm số vòng dây và điện áp để hút ít nhất 25 kẹp giấy mà cuộn dây tỏa nhiệt không quá 3 W; so sánh cách tăng vòng dây với cách tăng điện áp.',t:[
 ['Tăng số vòng dây từ 100 lên 500, giữ 12 V. Công suất tỏa nhiệt còn bao nhiêu?',{emag:{N:500}}],
 ['Vẫn 500 vòng nhưng giảm điện áp còn 4 V. Đã đạt chưa?',{emag:{N:500},psu:{V:4}}],
 ['Giữ 500 vòng, 4 V, đổi lõi sắt non thành đinh thép. Lực hút giảm bao nhiêu?',{emag:{N:500,core:'thep'},psu:{V:4}}]]},
'Hộp cách âm: định luật khối lượng, giảm 35 dB':{m:'Tìm vỏ hộp giảm được 35 dB; hiểu định luật khối lượng: vỏ nặng gấp đôi thì giảm thêm khoảng 6 dB.',t:[
 ['Bịt kín khe hở. Độ giảm âm tăng bao nhiêu?',{sbox:{gap:false}}],
 ['Bịt khe và đổi carton 5 mm thành MDF 9 mm. Giảm được bao nhiêu dB?',{sbox:{gap:false,mat:'mdf',d:9}}],
 ['Vẫn MDF, tăng từ 9 lên 18 mm. Khối lượng vỏ gấp đôi thì giảm thêm bao nhiêu dB? Lót thêm mút tiêu âm thì đạt chưa?',{sbox:{gap:false,mat:'mdf',d:18,abs:true}}]]},
'Bộ lọc nước nhiễm phèn: độ trong và lưu lượng':{m:'Tìm độ dày các lớp lọc để nước nhiễm phèn hết chua, trong và vẫn chảy đủ 5 L/giờ; hiểu vai trò của đá vôi.',t:[
 ['Thêm lớp đá vôi dày 5 cm. Độ pH tăng lên bao nhiêu?',{wfilter:{voi:5}}],
 ['Vẫn 5 cm đá vôi, giảm than từ 10 xuống 8 cm. Nước chảy nhanh hơn bao nhiêu, còn đủ trong không?',{wfilter:{voi:5,than:8}}],
 ['Tăng cát từ 20 lên 25 cm, đá vôi 5 cm. Nước trong hơn nhưng còn chảy đủ nhanh không?',{wfilter:{voi:5,cat:25}}]]},
'Máng nghiêng: gia tốc và hệ số cản lăn':{m:'Đo gia tốc của xe trên máng và tính hệ số cản lăn μ; tìm cách để xe đạt gia tốc từ 1 m/s² và mất không quá 20 % năng lượng do ma sát.',t:[
 ['Đổi bánh xốp thành đĩa CD. Hệ số cản lăn giảm bao nhiêu?',{ramp:{wheel:'cd'}}],
 ['Vẫn đĩa CD, lắp thêm ổ bi. Năng lượng mất do ma sát còn bao nhiêu?',{ramp:{wheel:'cd',bi:true}}],
 ['Đĩa CD, ổ bi, tăng độ nghiêng từ 5° lên 8°. Gia tốc đã đạt 1 m/s² chưa?',{ramp:{wheel:'cd',bi:true,ang:8}}]]},
'Lực kế lò xo 1 kg theo định luật Hooke':{m:'Chọn dây, đường kính vòng và số vòng để lực kế đo được tới 1 kg mà vẫn nhạy; hiểu đường kính dây ảnh hưởng rất mạnh đến độ cứng.',t:[
 ['Đổi dây thép từ 0,5 lên 1 mm. Độ cứng tăng bao nhiêu lần?',{spring:{d:1}}],
 ['Dây 1,2 mm, giữ vòng 15 mm. Lực kế đã đo được tới 1 kg chưa?',{spring:{d:1.2}}],
 ['Dây 1,2 mm, giảm còn 5 vòng. Vì sao mỗi 100 g lò xo giãn quá ít?',{spring:{d:1.2,n:5}}]]},
'Xe leo dốc 20°: chọn tỉ số truyền và công suất':{m:'Chọn tỉ số truyền, bánh xe và nguồn điện để xe leo dốc 20° với tốc độ từ 0,3 m/s; hiểu tăng lực kéo thì phải giảm tốc độ.',t:[
 ['Đổi bánh răng bị dẫn từ 12 lên 24 răng. Xe nhanh hơn hay chậm hơn khi leo dốc?',{gear:{z2:24}}],
 ['Vẫn 24 răng, đổi 4 pin AA thành 2 pin Li-ion. Xe đã đạt 0,3 m/s chưa?',{gear:{z2:24},motor:{bat:'li2'}}],
 ['Thêm nữa: dùng 4 động cơ. Tốc độ và thời gian dùng pin thay đổi thế nào?',{gear:{z2:24},motor:{bat:'li2'},wheel:{nm:4}}]]},
'Tời nâng 2 kg: công suất và hiệu suất':{m:'Chọn bộ truyền đai để tời nâng 2 kg với tốc độ từ 2 cm/s; hiểu công suất, lực kéo và tốc độ nâng liên hệ với nhau.',t:[
 ['Đổi bánh bị dẫn từ 10 lên 30 mm. Tời có nâng được không?',{pulley:{d2:30}}],
 ['Đổi bánh bị dẫn lên 60 mm. Tốc độ nâng giảm bao nhiêu?',{pulley:{d2:60}}],
 ['Giữ bánh 30 mm, giảm trục quấn từ 20 xuống 10 mm. Vì sao động cơ nhẹ tải hơn?',{pulley:{d2:30},winch:{d:10}}]]},
'Dầm gỗ chịu tải: ứng suất, độ võng, khối lượng':{m:'Tìm tiết diện dầm gỗ mang được 10 kg mà vẫn nhẹ; hiểu tăng chiều cao có lợi hơn nhiều so với tăng bề rộng.',t:[
 ['Tăng bề rộng từ 20 lên 40 mm. Dầm còn gãy không?',{beam:{b:40}}],
 ['Giữ bề rộng 20 mm, tăng chiều cao từ 5 lên 20 mm. Ứng suất giảm mấy lần?',{beam:{h:20}}],
 ['Đặt tiết diện 10 × 25 mm. Dầm nhẹ hơn mà còn đạt không?',{beam:{b:10,h:25}}]]},
'In 3D bánh răng chịu lực: độ bền và thời gian in':{m:'Chọn số đường viền, mật độ điền đầy và độ dày lớp để bánh răng đủ bền mà in dưới 3 giờ; hiểu thêm đường viền có lợi hơn in đặc.',t:[
 ['Tăng số đường viền từ 1 lên 3. Độ bền tăng bao nhiêu, in lâu thêm bao nhiêu?',{print3d:{wall:3}}],
 ['Giữ 1 đường viền, tăng điền đầy từ 15 lên 75 %. Tốn thời gian hơn cách trên bao nhiêu?',{print3d:{inf:75}}],
 ['Dùng 3 đường viền và lớp dày 0,2 mm. Thời gian in còn bao nhiêu?',{print3d:{wall:3,lh:0.2}}]]},
'Khoan nhôm, thép: chọn tốc độ cắt':{m:'Tính tốc độ quay từ công thức n = 1000·v/(π·D) rồi chọn mức gần nhất trên máy; hiểu thép phải khoan chậm hơn nhôm.',t:[
 ['Giảm tốc độ từ 3 000 xuống 800 vòng/phút. Đã phù hợp để khoan thép chưa?',{drill:{n:800}}],
 ['Đổi thép thành nhôm, giữ 3 000 vòng/phút. Tốc độ này có phù hợp không?',{drill:{mat:'nhom'}}],
 ['Khoan thép bằng mũi 4 mm ở 2 000 vòng/phút. Vì sao mũi nhỏ được quay nhanh hơn?',{drill:{D:4,n:2000}}]]},
'Cắt laser mộng ghép mica: bù bề rộng đường cắt':{m:'Chọn đúng loại máy cho mica và bù bề rộng đường cắt để mộng ghép khít; hiểu tia laser làm mộng nhỏ đi, lỗ mộng rộng ra.',t:[
 ['Đổi máy diode thành máy CO₂ 40 W. Cắt được mica trong chưa, mộng hở bao nhiêu?',{laser:{m:'co40'}}],
 ['Máy CO₂, bù 0,05 mm mỗi cạnh. Mộng đã khít chưa?',{laser:{m:'co40',bu:0.05}}],
 ['Máy CO₂, bù 0,1 mm mỗi cạnh. Vì sao không lắp vào được?',{laser:{m:'co40',bu:0.1}}]]}
};
