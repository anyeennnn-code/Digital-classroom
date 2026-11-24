/* ===== Mô phỏng: danh mục 66 mục chuyển từ Thí nghiệm ảo (giai đoạn 1 của kế hoạch tách hai phân hệ, 19/11/2026) =====
   Mỗi mục: id (mới, ổn định), s (môn của bàn cũ: ly | hoa | sinh | toan), t ('tpl' mẫu lắp trên bàn | 'sim' mô phỏng hoàn chỉnh của module mophong),
   n (tên mẫu hoặc khóa LAB – cũng là bí danh để mở lại hình chụp NoteMath cũ), g (khóa nhóm), lop (nhãn lớp khi khác nhãn trong yc.js),
   fit ('mo_rong' khi nằm ngoài yêu cầu cần đạt), loai ('MP'). Ở giai đoạn này mọi mục chạy bằng mã cũ và mang nhãn “Đang chuyển đổi”. */
(function(){
const G={ // nhóm theo chủ đề, giữ tên bàn cũ để người dùng nhận ra
  ly:[['song','Dao động, sóng'],['truong','Điện trường, từ trường'],['dien','Dòng điện'],['nhiet','Nhiệt, chất khí'],['hn','Lượng tử, hạt nhân'],['co','Cơ học, năng lượng'],['tv','Trái Đất và bầu trời']],
  hoa:[['nt','Nguyên tử, phân tử'],['pu','Phản ứng hóa học'],['ts','Tốc độ, cân bằng'],['dh','Pin điện, điện phân, ăn mòn'],['td','Chuẩn độ, pH'],['cc','Công cụ']],
  sinh:[['tb','Tế bào'],['tdc','Trao đổi chất, chuyển hóa năng lượng'],['vs','Vi sinh vật'],['dt','Di truyền'],['st','Sinh thái, tiến hóa'],['bt','Bài tiết'],['md','Miễn dịch']],
  toan:[['xs','Xác suất'],['tk','Thống kê'],['hh','Hình học, đo lường'],['ds','Hàm số, giải tích'],['tc','Tài chính, tối ưu, đồ thị']]};
const L=[];
const add=(s,g,t,n,id,o)=>L.push(Object.assign({id:s+'.'+g+'.'+id,s:s,g:g,t:t,n:n,loai:'MP'},o||{}));
// Vật lí: 10 mẫu trên bàn + 2 mô phỏng hoàn chỉnh
add('ly','song','tpl','Sóng dừng trên dây','song-dung');
add('ly','song','tpl','Giao thoa ánh sáng qua hai khe Young','giao-thoa-young');
add('ly','song','tpl','Giao thoa sóng nước','giao-thoa-song-nuoc');
add('ly','song','sim','pend','con-lac-don',{fit:'mo_rong'});
add('ly','truong','tpl','Đường sức điện của hai điện tích','duong-suc-dien');
add('ly','truong','tpl','Chùm êlectron lệch trong tụ điện','electron-trong-tu');
add('ly','truong','tpl','Êlectron chuyển động tròn trong từ trường','electron-tu-truong');
add('ly','truong','tpl','Từ phổ nam châm thẳng và ống dây','tu-pho');
add('ly','truong','tpl','Từ trường của dòng điện thẳng','tu-truong-dong-thang');
add('ly','nhiet','tpl','Chuyển động Brown','brown');
add('ly','hn','tpl','Mô hình phân rã phóng xạ','phan-ra');
add('ly','co','sim','proj','nem-xien');
// Hóa học: 5 mẫu + chuẩn độ (phần ion, đường pH) + cân bằng phương trình (nhóm Công cụ)
add('hoa','nt','tpl','Cấu hình electron 20 nguyên tố đầu','cau-hinh-electron');
add('hoa','nt','tpl','Hình học phân tử theo VSEPR','vsepr');
add('hoa','nt','tpl','Tinh thể ion NaCl','tinh-the-nacl');
add('hoa','nt','tpl','Xu hướng biến đổi trong bảng tuần hoàn','bang-tuan-hoan');
add('hoa','ts','tpl','Cân bằng 2NO₂ ⇌ N₂O₄ và thủy phân CH₃COONa','can-bang-no2');
add('hoa','td','sim','titr','chuan-do-ph');
add('hoa','cc','sim','bal','can-bang-phuong-trinh');
// Sinh học: 11 mẫu + 2 mô phỏng hoàn chỉnh
add('sinh','vs','tpl','Sinh trưởng của quần thể vi khuẩn','sinh-truong-vi-khuan');
add('sinh','dt','tpl','Bộ NST người và đột biến số lượng','bo-nst');
add('sinh','dt','tpl','Liên kết gen, hoán vị gen (Morgan)','morgan');
add('sinh','dt','tpl','Di truyền liên kết với giới tính','lien-ket-gioi-tinh');
add('sinh','dt','tpl','Phân tích phả hệ','pha-he');
add('sinh','dt','tpl','Định luật Hardy – Weinberg, tự thụ phấn','hardy-weinberg');
add('sinh','dt','sim','mend','lai-mendel');
add('sinh','st','tpl','Thiết kế bể thủy sinh','be-thuy-sinh');
add('sinh','st','tpl','Tháp sinh thái và hiệu suất sinh thái','thap-sinh-thai');
add('sinh','st','tpl','Chọn lọc tự nhiên ở bướm bạch dương','buom-bach-duong');
add('sinh','st','sim','pop','tang-truong-quan-the');
add('sinh','bt','tpl','Lọc máu và tái hấp thu ở đơn vị thận','don-vi-than');
add('sinh','md','tpl','Đáp ứng miễn dịch, tiêm vaccine và tiêm nhắc','dap-ung-mien-dich');
// Toán: cả 32 mẫu của bàn Toán + 2 mô phỏng hoàn chỉnh. lop, fit theo đối chiếu Chương trình môn Toán (TT 32/2018)
const T=[
 ['xs','Tổng số chấm khi gieo hai xúc xắc','hai-xuc-xac'],
 ['xs','Rút hai viên bi không hoàn lại','rut-bi',{lop:'Toán 12'}],
 ['xs','Gieo đồng xu và xúc xắc','dong-xu-xuc-xac',{lop:'Toán 6, 8, 9'}],
 ['xs','Rút một lá bài','la-bai'],
 ['xs','Vòng quay 4 màu','vong-quay',{lop:'Toán 6, 8'}],
 ['tk','Số đặc trưng và biểu đồ hộp, so sánh hai lớp','bieu-do-hop',{fit:'mo_rong'}],
 ['tk','Mẫu số liệu ghép nhóm, histogram','ghep-nhom',{lop:'Toán 9, 11'}],
 ['tk','Biểu đồ đoạn thẳng: nhiệt độ theo tháng','bieu-do-doan-thang'],
 ['tk','Phát hiện giá trị ngoại lệ (số liệu tự nhập)','ngoai-le',{fit:'mo_rong'}],
 ['tk','Số liệu định tính: biểu đồ quạt tròn','quat-tron'],
 ['hh','Khối lăng trụ, chóp và hình khai triển','lang-tru-chop',{lop:'Toán 7, 8, 11'}],
 ['hh','Hình trụ, hình nón, hình cầu','tru-non-cau'],
 ['hh','Đo chiều cao cây bằng giác kế','giac-ke-cay'],
 ['hh','Đo chiều cao tòa nhà bên kia sông','giac-ke-toa-nha'],
 ['hh','Giải tam giác, định lí côsin và sin','giai-tam-giac'],
 ['hh','Tổng hai vectơ, tích vô hướng','vecto'],
 ['hh','Elip, hypebol, parabol','conic',{lop:'Toán 10, chuyên đề 10.3'}],
 ['hh','Phép quay, phép vị tự','phep-quay-vi-tu',{lop:'Toán 8, 9, 11 (chuyên đề)'}],
 ['ds','Hàm số bậc hai và parabol','ham-bac-hai'],
 ['ds','Hàm số mũ và lôgarit','mu-logarit'],
 ['ds','Cực trị của hàm số bậc ba','cuc-tri-bac-ba'],
 ['ds','Đường tròn lượng giác và đồ thị sin','duong-tron-luong-giac'],
 ['ds','Cấp số nhân và tổng lùi vô hạn','cap-so-nhan'],
 ['ds','Cát tuyến và tiếp tuyến: đạo hàm','cat-tuyen-tiep-tuyen'],
 ['ds','Tổng Riemann và tích phân','tong-riemann',{fit:'mo_rong'}],
 ['tc','Lãi đơn và lãi kép','lai-don-lai-kep',{lop:'Toán 11, chuyên đề 12.3'}],
 ['tc','Vay mua nhà trả góp','tra-gop',{lop:'Toán 11, chuyên đề 12.3'}],
 ['tc','Bài toán sản xuất (quy hoạch tuyến tính)','quy-hoach-tuyen-tinh',{lop:'Toán 10, chuyên đề 12.2'}],
 ['tc','Khẩu phần ăn chi phí thấp nhất','khau-phan',{lop:'Toán 10, chuyên đề 12.2'}],
 ['tc','Hộp không nắp có thể tích lớn nhất','hop-khong-nap',{lop:'Toán 12, chuyên đề 12.2'}],
 ['tc','Bảy cây cầu Königsberg, vẽ một nét','konigsberg'],
 ['tc','Đường đi ngắn nhất (Dijkstra)','dijkstra']];
T.forEach(r=>add('toan',r[0],'tpl',r[1],r[2],r[3]));
add('toan','xs','sim','prob','xac-suat-thuc-nghiem');
add('toan','xs','sim','pi','uoc-luong-pi',{lop:'Toán 8, 9',fit:'mo_rong'});
// Đợt 2 của giai đoạn 6 (phiên bản 97): mô phỏng lõi viết mới theo chương trình, xoắn ốc THCS – THPT (đặc tả mục 4.2). t:'new' = không có bài trên bàn cũ.
const NEW=[
 ['ly','nhiet','Chất khí và áp suất: mô hình động học phân tử','khi-ap-suat','KHTN 8; Vật lí 12',{c:'KHTN 8 – Nhiệt, tr. 49; Vật lí 12 – Khí lí tưởng, tr. 24–26',y:['KHTN 8: “Khi một vật được làm nóng, các phân tử của vật chuyển động nhanh hơn…”','Vật lí 12: “Sử dụng mô hình động học phân tử…”','Vật lí 12: “Giải thích được chuyển động của các phân tử ảnh hưởng … đến áp suất… (dùng mô hình va chạm một chiều đơn giản…)”; định luật Boyle, Charles.']}],
 ['ly','nhiet','Sự chuyển thể: đun nóng nước đá đến khi sôi','chuyen-the','KHTN 6; Vật lí 12',{c:'KHTN 6 – Các thể của chất, tr. 23; Vật lí 12 – Vật lí nhiệt, tr. 24',y:['KHTN 6: “Trình bày được quá trình diễn ra sự chuyển thể…”; học liệu “cấu trúc của chất rắn, lỏng, khí” (tr. 88).','Vật lí 12: “Giải thích được sơ lược … sự nóng chảy, sự hoá hơi”.']}],
 ['ly','song','Sóng âm: độ cao, độ to và bước sóng','song-am','KHTN 7; Vật lí 11',{c:'KHTN 7 – Âm thanh, tr. 36; Vật lí 11 – Sóng, tr. 18',y:['KHTN 7: “Giải thích được sự truyền sóng âm trong không khí”.','KHTN 7: “Sử dụng nhạc cụ (hoặc học liệu điện tử, dao động kí) chứng tỏ được độ cao của âm có liên hệ với tần số âm”.','Vật lí 11: “Thực hiện thí nghiệm (hoặc sử dụng tài liệu đa phương tiện) … mối liên hệ các đại lượng đặc trưng của sóng…”; “Sử dụng mô hình sóng giải thích…”.']}],
 ['ly','co','Chuyển hóa động năng – thế năng, cơ năng và ma sát','nang-luong','KHTN 6, 9; Vật lí 10',{c:'KHTN 6, tr. 31–32; KHTN 9, tr. 60; Vật lí 10 – Năng lượng, tr. 13',y:['KHTN 6: “(hình vẽ, học liệu điện tử) … tương tác giữa bề mặt … tạo ra lực ma sát”; “(hình vẽ, hoặc học liệu điện tử) … năng lượng”.','KHTN 9: “Vận dụng khái niệm cơ năng phân tích được sự chuyển hoá năng lượng…”.','Vật lí 10: “Phân tích được sự chuyển hoá động năng và thế năng…”.']}],
 ['ly','dien','Dòng điện trong dây kim loại, định luật Ohm','dinh-luat-ohm','KHTN 8, 9; Vật lí 11',{c:'KHTN 8, tr. 48; KHTN 9, tr. 61–62; Vật lí 11 – Dòng điện, tr. 20–21',y:['KHTN 8: “Định nghĩa được dòng điện là dòng chuyển dời có hướng của các hạt mang điện”.','KHTN 9: “Thực hiện thí nghiệm để xây dựng được định luật Ohm…” (mô phỏng giải thích ở cấp êlectron; phần lắp mạch, đo ở Thí nghiệm ảo).','Vật lí 11: “Vận dụng được biểu thức I = Snve…”; “nêu được các nguyên nhân chính gây ra điện trở”.']}],
 ['hoa','ts','Các yếu tố ảnh hưởng đến tốc độ phản ứng','toc-do-phan-ung','KHTN 8; Hóa học 10; chuyên đề 10.1',{c:'KHTN 8, tr. 44–45; Hóa học 10, tr. 15; chuyên đề 10.1, tr. 17',y:['KHTN 8: “Trình bày được một số yếu tố ảnh hưởng đến tốc độ phản ứng”; “Nêu được khái niệm về chất xúc tác”.','Hóa học 10: “Giải thích được các yếu tố ảnh hưởng tới tốc độ phản ứng như: nồng độ, nhiệt độ, áp suất, diện tích bề mặt, chất xúc tác”; “hệ số nhiệt độ Van’t Hoff (γ)”.','Chuyên đề 10.1: “Trình bày được khái niệm năng lượng hoạt hoá…”; “… phương trình Arrhenius k = A.e^(–Ea/RT)”.']}],
 ['hoa','pu','Định luật bảo toàn khối lượng','bao-toan-khoi-luong','KHTN 8',{c:'KHTN 8 – Phản ứng hóa học, tr. 43',y:['KHTN 8: “Nêu được sự sắp xếp khác nhau của các nguyên tử trong phân tử chất đầu và sản phẩm”.','KHTN 8: “Phát biểu được định luật bảo toàn khối lượng”.']}],
 ['sinh','tb','Thẩm thấu: tế bào trong môi trường ưu trương, nhược trương','tham-thau','Sinh học 10',{c:'Sinh học 10 – Trao đổi chất qua màng, tr. 17',y:['Sinh học 10: “Phân biệt được các hình thức vận chuyển các chất qua màng sinh chất…”.','Sinh học 10: “… giải thích một số hiện tượng thực tiễn (muối dưa, muối cà)”.']}],
 ['sinh','tb','Nguyên phân','nguyen-phan','KHTN 9; Sinh học 10',{c:'KHTN 9, tr. 71–74; Sinh học 10, tr. 19',y:['KHTN 9: “Dựa vào hình vẽ (hoặc sơ đồ, học liệu điện tử) về quá trình nguyên phân…”.','Sinh học 10: “Dựa vào sơ đồ, trình bày được các giai đoạn và mối quan hệ giữa các giai đoạn trong chu kì tế bào”; nguyên phân.']}],
 ['sinh','tb','Giảm phân','giam-phan','KHTN 9; Sinh học 10, 12',{c:'KHTN 9, tr. 71–74; Sinh học 10, tr. 19; Sinh học 12, tr. 43',y:['KHTN 9: “Dựa vào hình vẽ (hoặc sơ đồ, học liệu điện tử) về quá trình … giảm phân…”.','Sinh học 10: giảm phân (tr. 19).','Sinh học 12: “… nguyên phân, giảm phân và thụ tinh quyết định quy luật vận động … của các gene”.']}],
 ['sinh','tdc','Quang hợp và các yếu tố ảnh hưởng','quang-hop','KHTN 7; Sinh học 11',{c:'KHTN 7, tr. 38; Sinh học 11, tr. 27–28',y:['KHTN 7: “Mô tả được một cách tổng quát quá trình quang hợp…”; “Nêu được một số yếu tố chủ yếu ảnh hưởng đến quang hợp, hô hấp tế bào”.','Sinh học 11: “Phân tích được ảnh hưởng của các điều kiện đến quang hợp (ánh sáng, CO2, nhiệt độ)”; “Phân tích được mối quan hệ giữa quang hợp và hô hấp”.']}],
 ['sinh','dt','Tái bản DNA theo nguyên tắc bán bảo toàn','tai-ban-dna','KHTN 9; Sinh học 12',{c:'KHTN 9, tr. 72–73; Sinh học 12, tr. 41',y:['KHTN 9: “Quan sát hình ảnh (hoặc sơ đồ), mô tả sơ lược quá trình tái bản của DNA…”.','Sinh học 12: “Phân tích được cơ chế tái bản của DNA…”.']}]];
// Câu YCCĐ chép theo báo cáo “Phân hệ mô phỏng theo GDPT” (docs/mo-phong/BAO-CAO-GDPT.md, cột Neo YCCĐ – đã xác minh với PDF, rút gọn bằng “…”).
NEW.forEach(r=>add(r[0],r[1],'new',r[2],r[3],{lop:r[4],yc:r[5],dot:2}));
// Đợt 3 (phiên bản 99): 5 lõi còn thiếu so với 12 lõi của báo cáo (docs/mo-phong/DOI-CHIEU-12-LOI.md); YCCĐ theo cột “Neo YCCĐ” của báo cáo.
const NEW3=[
 ['hoa','dh','Pin Galvani: thế điện cực và sức điện động','pin-galvani','Hóa học 12',{c:'Hóa học 12 – Pin điện và điện phân, tr. 38',y:['Hóa học 12: “Nêu được cấu tạo, nguyên tắc hoạt động của pin Galvani”.','Hóa học 12: “Tính được sức điện động của pin điện hoá…”.']}],
 ['hoa','dh','Điện phân dung dịch CuSO₄, NaCl','dien-phan','Hóa học 12',{c:'Hóa học 12 – Pin điện và điện phân, tr. 38',y:['Hóa học 12: “Thực hiện được (hoặc quan sát video) thí nghiệm điện phân dung dịch copper(II) sulfate, … sodium chloride…”.']}],
 ['hoa','dh','Ăn mòn điện hóa: vì sao sắt gỉ, cách bảo vệ sắt','an-mon','Hóa học 12',{c:'Hóa học 12 – Ăn mòn kim loại, tr. 40',y:['Hóa học 12: “Thực hiện được (hoặc quan sát qua video) thí nghiệm ăn mòn điện hoá đối với sắt và thí nghiệm bảo vệ sắt…”.']}],
 ['ly','truong','Cảm ứng điện từ: từ thông, định luật Faraday và Lenz','cam-ung-dien-tu','KHTN 9; Vật lí 12',{c:'KHTN 9, tr. 62–63; Vật lí 12 – Từ trường, tr. 26–27',y:['KHTN 9: “Khi số đường sức từ xuyên qua tiết diện của cuộn dây dẫn kín biến thiên thì … xuất hiện dòng điện cảm ứng”; “nguyên tắc tạo ra dòng điện xoay chiều”.','Vật lí 12: “Định nghĩa được từ thông…”; “Vận dụng được định luật Faraday và định luật Lenz…”.']}],
 ['ly','co','Tốc độ, đồ thị chuyển động và khoảng cách phanh','toc-do-phanh','KHTN 7; Vật lí 10',{c:'KHTN 7, tr. 35, 88; Vật lí 10 – Mô tả chuyển động, tr. 10–11',y:['KHTN 7: “Vẽ được đồ thị quãng đường – thời gian…”; “Dựa vào tranh ảnh (hoặc học liệu điện tử) … tốc độ trong an toàn giao thông”; học liệu “khoảng cách phanh xe”.','Vật lí 10: “… vẽ được đồ thị độ dịch chuyển – thời gian…”; “… vận tốc – thời gian”; “Tính được tốc độ từ độ dốc…”.']}],
 ['ly','tv','Tuần Trăng, nhật thực, nguyệt thực, thủy triều','trang-nhat-nguyet-thuc','KHTN 6; chuyên đề Vật lí 10.2',{c:'KHTN 6 – Trái Đất và bầu trời, tr. 33; chuyên đề Vật lí 10.2, tr. 16',y:['KHTN 6: “Giải thích được … Mặt Trời mọc và lặn hằng ngày”; “Thiết kế mô hình thực tế (hoặc vẽ hình) … Tuần Trăng”.','Chuyên đề 10.2: “Dùng ảnh (hoặc tài liệu đa phương tiện), thảo luận để giải thích … nhật thực, nguyệt thực, thuỷ triều”.']}],
 ['sinh','tdc','Trao đổi nước ở thực vật và khí khổng','trao-doi-nuoc','KHTN 7; Sinh học 11',{c:'KHTN 7, tr. 39; Sinh học 11 – Trao đổi nước, tr. 25',y:['KHTN 7: “Dựa vào sơ đồ … con đường hấp thụ, vận chuyển nước”.','Sinh học 11: “Dựa vào sơ đồ, mô tả được quá trình trao đổi nước trong cây…”; “… động lực hút của lá … động lực đẩy … động lực trung gian”; “cơ chế đóng mở khí khổng”.']}]];
NEW3.forEach(r=>add(r[0],r[1],'new',r[2],r[3],{lop:r[4],yc:r[5],dot:3}));
// Đợt 4 (phiên bản 100): phần còn thiếu của các lõi trong báo cáo – truyền nhiệt, liên kết hóa học, acid – base – điện li, phiên mã – dịch mã.
const NEW4=[
 ['ly','nhiet','Dẫn nhiệt: viên sáp trên thanh kim loại','dan-nhiet','KHTN 8',{c:'KHTN 8 – Nhiệt, tr. 49',y:['KHTN 8: “Khi một vật được làm nóng, các phân tử của vật chuyển động nhanh hơn…”.','KHTN 8: dẫn nhiệt, đối lưu, bức xạ – lấy ví dụ về hiện tượng dẫn nhiệt.']}],
 ['ly','nhiet','Đối lưu: vì sao đun nước từ đáy nồi','doi-luu','KHTN 8',{c:'KHTN 8 – Nhiệt, tr. 49',y:['KHTN 8: dẫn nhiệt, đối lưu, bức xạ – lấy ví dụ về hiện tượng đối lưu.']}],
 ['ly','nhiet','Bức xạ nhiệt và hiệu ứng nhà kính','buc-xa','KHTN 8',{c:'KHTN 8 – Nhiệt, tr. 49, 88',y:['KHTN 8: dẫn nhiệt, đối lưu, bức xạ – lấy ví dụ về hiện tượng bức xạ nhiệt.','KHTN 8: “… hiệu ứng nhà kính”; học liệu “hiệu ứng nhà kính” (tr. 88).']}],
 ['hoa','nt','Liên kết ion và liên kết cộng hóa trị','lien-ket','KHTN 7; Hóa học 10',{c:'KHTN 7, tr. 34–35; Hóa học 10 – Liên kết hoá học, tr. 13–14',y:['KHTN 7: “… sự hình thành liên kết cộng hoá trị theo nguyên tắc dùng chung electron…”; “… liên kết ion theo nguyên tắc cho và nhận electron”.','Hóa học 10: “Giải thích được sự hình thành liên kết σ và liên kết π qua sự xen phủ AO”; “Nêu được cấu tạo tinh thể NaCl…”; “… liên kết hydrogen…”; “tương tác van der Waals … nhiệt độ nóng chảy, nhiệt độ sôi”.']}],
 ['hoa','td','Acid, base, thang pH và sự điện li','acid-base-dien-li','KHTN 8; Hóa học 11',{c:'KHTN 8, tr. 45–46; Hóa học 11 – Cân bằng trong dung dịch nước, tr. 21',y:['KHTN 8: “khái niệm acid (tạo ra ion H+)”; “base (tạo ra ion OH–)”; “Nêu được thang pH…”.','Hóa học 11: “… khái niệm sự điện li…”; “thuyết Brønsted – Lowry”; “pH = –lg[H+]…”.']}],
 ['sinh','dt','Phiên mã, dịch mã và đột biến gene','phien-ma-dich-ma','KHTN 9; Sinh học 12',{c:'KHTN 9, tr. 72–73; Sinh học 12, tr. 41–42',y:['KHTN 9: “Dựa vào sơ đồ, hình ảnh quá trình phiên mã…”; “… dịch mã”.','Sinh học 12: “… phiên mã…”; “… dịch mã”; “… cơ chế phát sinh của đột biến gene”.']}]];
NEW4.forEach(r=>add(r[0],r[1],'new',r[2],r[3],{lop:r[4],yc:r[5],dot:4}));
window.MP_CAT={items:L,groups:G};
})();
