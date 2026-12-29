/* ===== Mô phỏng: danh mục 66 mục chuyển từ Thí nghiệm ảo (giai đoạn 1 của kế hoạch tách hai phân hệ, 19/11/2026) =====
   Mỗi mục: id (mới, ổn định), s (môn của bàn cũ: ly | hoa | sinh | toan), t ('tpl' mẫu lắp trên bàn | 'sim' mô phỏng hoàn chỉnh của module mophong),
   ten (tên hiển thị mới; n giữ nguyên để tìm, mở bài cũ), n (tên mẫu hoặc khóa LAB – cũng là bí danh để mở lại hình chụp NoteMath cũ), g (khóa nhóm), lop (nhãn lớp khi khác nhãn trong yc.js),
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
add('ly','truong','tpl','Chùm êlectron lệch trong tụ điện','electron-trong-tu',{ten:'Chùm electron lệch trong tụ điện'});
add('ly','truong','tpl','Êlectron chuyển động tròn trong từ trường','electron-tu-truong',{ten:'Electron chuyển động tròn trong từ trường',fit:'mo_rong'});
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
add('sinh','dt','tpl','Liên kết gen, hoán vị gen (Morgan)','morgan',{ten:'Liên kết gene, hoán vị gene (Morgan)'});
add('sinh','dt','tpl','Di truyền liên kết với giới tính','lien-ket-gioi-tinh');
add('sinh','dt','tpl','Phân tích phả hệ','pha-he');
add('sinh','dt','tpl','Định luật Hardy – Weinberg, tự thụ phấn','hardy-weinberg');
add('sinh','dt','sim','mend','lai-mendel',{ten:'Phép lai Mendel'});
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
add('toan','xs','sim','prob','xac-suat-thuc-nghiem',{lop:'Toán 6, 8, 9'});
add('toan','xs','sim','pi','uoc-luong-pi',{lop:'Toán 8, 9',fit:'mo_rong'});
// Đợt 2 của giai đoạn 6 (phiên bản 97): mô phỏng lõi viết mới theo chương trình, xoắn ốc THCS – THPT (đặc tả mục 4.2). t:'new' = không có bài trên bàn cũ.
const NEW=[
 ['ly','nhiet','Chất khí và áp suất: mô hình động học phân tử','khi-ap-suat','KHTN 8; Vật lí 12'],
 ['ly','nhiet','Sự chuyển thể: đun nóng nước đá đến khi sôi','chuyen-the','KHTN 6; Vật lí 12'],
 ['ly','song','Sóng âm: độ cao, độ to và bước sóng','song-am','KHTN 7; Vật lí 11'],
 ['ly','co','Chuyển hóa động năng – thế năng, cơ năng và ma sát','nang-luong','KHTN 6, 9; Vật lí 10'],
 ['ly','dien','Dòng điện trong dây kim loại, định luật Ohm','dinh-luat-ohm','KHTN 8, 9; Vật lí 11'],
 ['hoa','ts','Các yếu tố ảnh hưởng đến tốc độ phản ứng','toc-do-phan-ung','KHTN 8; Hóa học 10; chuyên đề 10.1'],
 ['hoa','pu','Định luật bảo toàn khối lượng','bao-toan-khoi-luong','KHTN 8'],
 ['sinh','tb','Thẩm thấu: tế bào trong môi trường ưu trương, nhược trương','tham-thau','Sinh học 10'],
 ['sinh','tb','Nguyên phân','nguyen-phan','KHTN 9; Sinh học 10'],
 ['sinh','tb','Giảm phân','giam-phan','KHTN 9; Sinh học 10, 12'],
 ['sinh','tdc','Quang hợp và các yếu tố ảnh hưởng','quang-hop','KHTN 7; Sinh học 11'],
 ['sinh','dt','Tái bản DNA theo nguyên tắc bán bảo toàn','tai-ban-dna','KHTN 9; Sinh học 12']];
NEW.forEach(r=>add(r[0],r[1],'new',r[2],r[3],{lop:r[4],dot:2}));
// Đợt 3 (phiên bản 99): 5 lõi còn thiếu so với 12 lõi của báo cáo (docs/mo-phong/DOI-CHIEU-12-LOI.md).
const NEW3=[
 ['hoa','dh','Pin Galvani: thế điện cực và sức điện động','pin-galvani','Hóa học 12'],
 ['hoa','dh','Điện phân dung dịch CuSO₄, NaCl','dien-phan','Hóa học 12'],
 ['hoa','dh','Ăn mòn điện hóa: vì sao sắt gỉ, cách bảo vệ sắt','an-mon','Hóa học 12'],
 ['ly','truong','Cảm ứng điện từ: từ thông, định luật Faraday và Lenz','cam-ung-dien-tu','KHTN 9; Vật lí 12'],
 ['ly','co','Tốc độ, đồ thị chuyển động và khoảng cách phanh','toc-do-phanh','KHTN 7; Vật lí 10'],
 ['ly','tv','Tuần Trăng, nhật thực, nguyệt thực, thủy triều','trang-nhat-nguyet-thuc','KHTN 6; chuyên đề Vật lí 10.2'],
 ['sinh','tdc','Trao đổi nước ở thực vật và khí khổng','trao-doi-nuoc','KHTN 7; Sinh học 11']];
NEW3.forEach(r=>add(r[0],r[1],'new',r[2],r[3],{lop:r[4],dot:3}));
// Đợt 4 (phiên bản 100): phần còn thiếu của các lõi trong báo cáo – truyền nhiệt, liên kết hóa học, acid – base – điện li, phiên mã – dịch mã.
const NEW4=[
 ['ly','nhiet','Dẫn nhiệt: viên sáp trên thanh kim loại','dan-nhiet','KHTN 8'],
 ['ly','nhiet','Đối lưu: vì sao đun nước từ đáy nồi','doi-luu','KHTN 8'],
 ['ly','nhiet','Bức xạ nhiệt và hiệu ứng nhà kính','buc-xa','KHTN 8'],
 ['hoa','nt','Liên kết ion và liên kết cộng hóa trị','lien-ket','KHTN 7; Hóa học 10'],
 ['hoa','td','Acid, base, thang pH và sự điện li','acid-base-dien-li','KHTN 8; Hóa học 11'],
 ['sinh','dt','Phiên mã, dịch mã và đột biến gene','phien-ma-dich-ma','KHTN 9; Sinh học 12']];
NEW4.forEach(r=>add(r[0],r[1],'new',r[2],r[3],{lop:r[4],dot:4}));
/* nhãn lớp theo đối chiếu chương trình 28/12/2026 (yc_ct.js) */
L.forEach(it=>{ const c=window.MP_YC&&MP_YC[it.id]; if(c) it.lop=c.lop; });
window.MP_CAT={items:L,groups:G};
})();
