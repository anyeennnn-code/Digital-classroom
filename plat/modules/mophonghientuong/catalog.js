/* ===== Mô phỏng: danh mục 66 mục chuyển từ Thí nghiệm ảo (giai đoạn 1 của kế hoạch tách hai phân hệ, 19/11/2026) =====
   Mỗi mục: id (mới, ổn định), s (môn của bàn cũ: ly | hoa | sinh | toan), t ('tpl' mẫu lắp trên bàn | 'sim' mô phỏng hoàn chỉnh của module mophong),
   n (tên mẫu hoặc khóa LAB – cũng là bí danh để mở lại hình chụp NoteMath cũ), g (khóa nhóm), lop (nhãn lớp khi khác nhãn trong yc.js),
   fit ('mo_rong' khi nằm ngoài yêu cầu cần đạt), loai ('MP'). Ở giai đoạn này mọi mục chạy bằng mã cũ và mang nhãn “Đang chuyển đổi”. */
(function(){
const G={ // nhóm theo chủ đề, giữ tên bàn cũ để người dùng nhận ra
  ly:[['song','Dao động, sóng'],['truong','Điện trường, từ trường'],['nhiet','Nhiệt, chất khí'],['hn','Lượng tử, hạt nhân'],['co','Cơ học']],
  hoa:[['nt','Nguyên tử, phân tử'],['ts','Tốc độ, cân bằng'],['td','Chuẩn độ, pH'],['cc','Công cụ']],
  sinh:[['vs','Vi sinh vật'],['dt','Di truyền'],['st','Sinh thái, tiến hóa'],['bt','Bài tiết'],['md','Miễn dịch']],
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
window.MP_CAT={items:L,groups:G};
})();
