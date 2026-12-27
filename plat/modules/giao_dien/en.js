/* Bản dịch tiếng Anh của khung trang và thành phần dùng chung (giao diện mới) */
if(window.GD&&GD.on){
I18N.add({
 'Giảng dạy':'Teaching',
 'Tính toán':'Calculation',
 'Thí nghiệm':'Experiments',
 'Trang chủ':'Home',
 'Nhóm phân hệ':'Module groups',
 'BITEX EDU, về đầu Trang chủ':'BITEX EDU, back to the top of Home',
 'BITEX EduHub – Kết nối tri thức, kiến tạo trải nghiệm học tập số.':'BITEX EduHub – Connecting knowledge, creating digital learning experiences.',
 'Sổ ghi chép, bảng giảng':'Notebook and teaching board',
 'Đề kiểm tra':'Test paper',
 'Toán, Vật lí, Hóa học, Sinh học':'Mathematics, Physics, Chemistry, Biology',
 'Mô hình phân tử 3D':'3D molecular models',
 'Vật lí, Hóa học, Sinh học':'Physics, Chemistry, Biology',
 'Đề tài THCS, THPT':'Secondary and high school projects',
 'Tính toán, đồ thị, hình học':'Calculation, graphs, geometry',
 'Bài giảng hình động, thư viện video':'Animated lessons, video library',
 'Bản giả lập của BITEX':'Emulator by BITEX',
 'Tìm bài':'Search',
 'Xóa bộ lọc':'Clear filters',
 'Môn':'Subject',
 'Lớp':'Grade',
 'Chủ đề':'Topic',
 'Cấp học':'Level',
 'Tất cả các môn':'All subjects',
 'Tất cả các lớp':'All grades',
 'Tất cả chủ đề':'All topics',
 'Yêu cầu cần đạt':'Learning outcomes',
 'Thoát':'Exit',
 'Giảm':'Decrease',
 'Tăng':'Increase',
 'Lựa chọn':'Option',
 'Không có mục phù hợp. Hãy xóa bớt bộ lọc hoặc đổi từ khóa.':'No matches. Clear some filters or change the search words.'
});
I18N.add({'bài':'experiments','bài phù hợp':'matching experiments','mục phù hợp':'matching items','thí nghiệm phù hợp':'matching experiments','phân tử phù hợp':'matching molecules'});
/* nhãn của ô chọn “tên: giá trị”: chỉ đổi khi dịch được cả hai vế */
I18N.addP([[/^([^:]{2,60}): ?([^:]{0,60})$/,(m,tr)=>{ const a=tr(m[1]), b=tr(m[2]); const ok=(x,y)=>x!==y||!/[À-ÖØ-öø-ỹ]/.test(y); return (a!==m[1]||b!==m[2])&&ok(a,m[1])&&ok(b,m[2])?(a+': '+b).trim():null; }]]);
I18N.addP([[/^Lớp (\d+)$/,'Grade $1'],[/^((?:KHTN|Vật lí|Hóa học|Sinh học|Toán) \d+), (.+)$/,'$1, $2']]);
}
