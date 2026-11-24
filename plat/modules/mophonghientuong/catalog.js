/* ===== Mô phỏng: danh mục 66 mục chuyển từ Thí nghiệm ảo (giai đoạn 1 của kế hoạch tách hai phân hệ, 19/11/2026) =====
   Mỗi mục: id (mới, ổn định), s (môn của bàn cũ: ly | hoa | sinh | toan), t ('tpl' mẫu lắp trên bàn | 'sim' mô phỏng hoàn chỉnh của module mophong),
   n (tên mẫu hoặc khóa LAB – cũng là bí danh để mở lại hình chụp NoteMath cũ), g (khóa nhóm), lop (nhãn lớp khi khác nhãn trong yc.js),
   fit ('mo_rong' khi nằm ngoài yêu cầu cần đạt), loai ('MP'). Ở giai đoạn này mọi mục chạy bằng mã cũ và mang nhãn “Đang chuyển đổi”. */
(function(){
const G={ // nhóm theo chủ đề, giữ tên bàn cũ để người dùng nhận ra
  ly:[['song','Dao động, sóng'],['truong','Điện trường, từ trường'],['dien','Dòng điện'],['nhiet','Nhiệt, chất khí'],['hn','Lượng tử, hạt nhân'],['co','Cơ học, năng lượng']],
  hoa:[['nt','Nguyên tử, phân tử'],['pu','Phản ứng hóa học'],['ts','Tốc độ, cân bằng'],['td','Chuẩn độ, pH'],['cc','Công cụ']],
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
// yc: yêu cầu cần đạt chép theo Chương trình GDPT 2018 (cần đối chiếu nguyên văn PDF).
const NEW=[
 ['ly','nhiet','Chất khí và áp suất: mô hình động học phân tử','khi-ap-suat','KHTN 8; Vật lí 12',{c:'KHTN 8 – Áp suất; Vật lí 12 – Khí lí tưởng',y:['Thực hiện được thí nghiệm khảo sát định luật Boyle.','Giải thích được chuyển động của các phân tử ảnh hưởng như thế nào đến áp suất tác dụng lên thành bình.','Sử dụng mô hình động học phân tử, nêu được sơ lược cấu trúc của chất khí.']}],
 ['ly','nhiet','Sự chuyển thể: đun nóng nước đá đến khi sôi','chuyen-the','KHTN 6; Vật lí 12',{c:'KHTN 6 – Các thể của chất; Vật lí 12 – Vật lí nhiệt',y:['Nêu được khái niệm về sự nóng chảy, sự sôi, sự bay hơi, sự ngưng tụ, đông đặc.','Giải thích được sơ lược một số hiện tượng vật lí liên quan đến sự chuyển thể: sự nóng chảy, sự hoá hơi.','Nêu được định nghĩa nhiệt nóng chảy riêng, nhiệt hoá hơi riêng.']}],
 ['ly','song','Sóng âm: độ cao, độ to và bước sóng','song-am','KHTN 7; Vật lí 11',{c:'KHTN 7 – Âm thanh; Vật lí 11 – Sóng',y:['Từ hình ảnh hoặc đồ thị xác định được biên độ và tần số sóng âm.','Nêu được sự liên quan của độ to của âm với biên độ âm, của độ cao của âm với tần số âm.','Rút ra được biểu thức v = λf từ định nghĩa của tốc độ, tần số và bước sóng.']}],
 ['ly','co','Chuyển hóa động năng – thế năng, cơ năng và ma sát','nang-luong','KHTN 6, 9; Vật lí 10',{c:'KHTN 6, 9 – Năng lượng; Vật lí 10 – Năng lượng',y:['Nêu được định luật bảo toàn năng lượng và lấy được ví dụ minh hoạ.','Phân tích được sự chuyển hoá động năng và thế năng của vật trong một số trường hợp đơn giản.','Phát biểu được định luật bảo toàn cơ năng và vận dụng được định luật bảo toàn cơ năng trong một số trường hợp đơn giản.']}],
 ['ly','dien','Dòng điện trong dây kim loại, định luật Ohm','dinh-luat-ohm','KHTN 9; Vật lí 11',{c:'KHTN 9 – Điện; Vật lí 11 – Dòng điện',y:['Điện trở của một dây dẫn tỉ lệ thuận với độ dài, tỉ lệ nghịch với tiết diện và phụ thuộc vào vật liệu làm dây dẫn.','Vẽ phác và thảo luận được về đường đặc trưng I – U của vật dẫn kim loại ở nhiệt độ xác định.','Định nghĩa được điện trở, đơn vị đo điện trở và nêu được các nguyên nhân chính gây ra điện trở.']}],
 ['hoa','ts','Các yếu tố ảnh hưởng đến tốc độ phản ứng','toc-do-phan-ung','KHTN 8; Hóa học 10',{c:'KHTN 8 – Tốc độ phản ứng và chất xúc tác; Hóa học 10 – Tốc độ phản ứng',y:['So sánh được tốc độ một số phản ứng hoá học; nêu được các yếu tố làm thay đổi tốc độ phản ứng.','Trình bày được các yếu tố ảnh hưởng đến tốc độ phản ứng: nồng độ, nhiệt độ, diện tích bề mặt, chất xúc tác.','Giải thích được ảnh hưởng của nhiệt độ dựa vào năng lượng hoạt hoá.']}],
 ['hoa','pu','Định luật bảo toàn khối lượng','bao-toan-khoi-luong','KHTN 8',{c:'KHTN 8 – Phản ứng hóa học',y:['Tiến hành được thí nghiệm để chứng minh: Trong phản ứng hoá học, khối lượng được bảo toàn.','Phát biểu được định luật bảo toàn khối lượng.']}],
 ['sinh','tb','Thẩm thấu: tế bào trong môi trường ưu trương, nhược trương','tham-thau','Sinh học 10',{c:'Sinh học 10 – Trao đổi chất qua màng tế bào',y:['Phân biệt được các hình thức vận chuyển các chất qua màng sinh chất: vận chuyển thụ động, chủ động.','Vận dụng hiểu biết về sự vận chuyển các chất qua màng sinh chất để giải thích một số hiện tượng thực tiễn (muối dưa, muối cà).','Làm được thí nghiệm co và phản co nguyên sinh.']}],
 ['sinh','tb','Nguyên phân','nguyen-phan','KHTN 9; Sinh học 10',{c:'KHTN 9 – Nguyên phân và giảm phân; Sinh học 10 – Chu kì tế bào và phân bào',y:['Dựa vào sơ đồ, trình bày được quá trình nguyên phân.','Giải thích được nguyên phân là quá trình phân bào tạo ra các tế bào con có bộ nhiễm sắc thể giống tế bào mẹ.','Nêu được ý nghĩa của nguyên phân.']}],
 ['sinh','tb','Giảm phân','giam-phan','KHTN 9; Sinh học 10',{c:'KHTN 9 – Nguyên phân và giảm phân; Sinh học 10 – Chu kì tế bào và phân bào',y:['Dựa vào sơ đồ, trình bày được quá trình giảm phân.','Phân tích được ý nghĩa của giảm phân trong việc tạo ra sự đa dạng di truyền.','Lập được bảng so sánh quá trình nguyên phân và giảm phân.']}],
 ['sinh','tdc','Quang hợp và các yếu tố ảnh hưởng','quang-hop','KHTN 7; Sinh học 11',{c:'KHTN 7 – Quang hợp; Sinh học 11 – Quang hợp ở thực vật',y:['Nêu được một số yếu tố chủ yếu ảnh hưởng đến quang hợp.','Tiến hành được thí nghiệm chứng minh quang hợp ở cây xanh.','Phân tích được ảnh hưởng của các điều kiện đến quang hợp (ánh sáng, nồng độ CO₂, nhiệt độ).']}],
 ['sinh','dt','Tái bản DNA theo nguyên tắc bán bảo toàn','tai-ban-dna','KHTN 9; Sinh học 12',{c:'KHTN 9 – Gene và tái bản DNA; Sinh học 12 – Di truyền phân tử',y:['Nêu được quá trình tái bản DNA diễn ra theo nguyên tắc bổ sung và bán bảo toàn.','Trình bày được cơ chế tái bản của DNA.','Nêu được ý nghĩa của quá trình tái bản DNA.']}]];
NEW.forEach(r=>add(r[0],r[1],'new',r[2],r[3],{lop:r[4],yc:r[5],dot:2}));
window.MP_CAT={items:L,groups:G};
})();
