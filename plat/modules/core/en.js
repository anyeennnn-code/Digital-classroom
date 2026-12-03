/* Bản dịch tiếng Anh: khung trang và các chữ dùng chung ở nhiều phân hệ. Khóa là câu tiếng Việt đúng như trên giao diện. */
I18N.add({
'ToánPad':'MathPad',
  'BITEX EduHub':'BITEX EduHub',
  'Bản minh họa':'Demo',
  'Nền tảng học tập GDPT 2018':'K-12 learning platform', 'Ngôn ngữ':'Language', 'Giao diện':'Theme', 'Tự động':'Auto', 'Sáng':'Light', 'Tối':'Dark',
  'Mở danh sách phân hệ':'Open the module list', 'Giao diện sáng hoặc tối':'Light or dark theme',
  'Thí nghiệm, toán học, soạn đề và video bài mẫu trên một nền tảng':'Experiments, mathematics, test writing and sample lessons on one platform',
  'Ngôn ngữ giao diện':'Interface language',
  'Phân hệ':'Modules', 'Soạn đề':'Exam editor', 'Học và làm':'Learn and do', 'Công cụ':'Tools',
  'Thí nghiệm ảo':'Virtual lab', 'Thí nghiệm STEM':'STEM lab', 
  'Video, bài mẫu':'Videos, sample lessons', 'Giả lập máy tính':'Calculator', 'Phiếu học tập':'Worksheets',
  // môn, lớp
  'Toán':'Mathematics', 'Vật lý':'Physics', 'Hóa học':'Chemistry', 'Sinh học':'Biology', 'STEM':'STEM',
  'Toán 8':'Mathematics 8', 'Toán 9':'Mathematics 9', 'Toán 10':'Mathematics 10', 'Toán 11':'Mathematics 11', 'Toán 12':'Mathematics 12',
  'Vật lý 10':'Physics 10', 'Vật lý 11':'Physics 11', 'Hóa học 10':'Chemistry 10', 'Hóa học 11':'Chemistry 11', 'Sinh học 12':'Biology 12',
  'Môn':'Subject', 'Lớp':'Grade', 'Môn học':'Subject', 'Tất cả các môn':'All subjects', 'Cấp học':'School level', 'THCS':'Secondary School', 'THPT':'High School',
  // nút, nhãn chung
  'Lưu':'Save', 'Dừng':'Stop', 'Gửi':'Send', 'Kiểm tra':'Check', 'Kết quả':'Result', 'Tốc độ':'Speed', 'Đúng':'True', 'Sai':'False',
  'Đạt':'Pass', 'Chưa đạt':'Not yet', 'Tìm kiếm':'Search', 'Đóng':'Close', 'Xóa':'Delete', 'Hủy':'Cancel',
  // thông báo lỗi phân hệ (khối cuối của trang)
  'Các phân hệ khác vẫn hoạt động bình thường.':'Other modules keep working normally.'
});

I18N.add({'Cài đặt':'Settings','Ngôn ngữ, giao diện sáng hoặc tối':'Language, light or dark theme','Hướng dẫn':'Guide'});
/* Phiên bản 111: liên kết sang ToánPad, Giả lập máy tính (dùng chung cho Mô phỏng, Thí nghiệm ảo) */
I18N.add({'Quay lại':'Back','Quay lại bài đang làm':'Back to the task in progress','Mở trong ToánPad':'Open in MathPad','Xử lí trên máy tính CASIO':'Work on the CASIO calculator',
  'Cần ít nhất {n} lần ghi.':'At least {n} records are needed.','Chưa có số liệu để gửi.':'There is no data to send yet.','Chưa có số liệu để đưa sang máy tính.':'There is no data to take to the calculator yet.','Cần ít nhất 2 lần đo.':'At least 2 measurements are needed.'});
I18N.add({ 'phút':'min', 'giờ':'h', 'năm':'years', 'ngày':'days', 'giây':'s', '/năm':'/year', '/ngày':'/day', '/giờ':'/h', 'mg/phút':'mg/min', 'mL/phút':'mL/min', 'lần':'times', 'thế hệ':'generations', 'tháng':'months', 'tuần':'weeks' });
/* Câu ghép từ nhiều phần đã có bản dịch (mô tả – thông số, môn · chương trình, số đo có số liệu): dịch từng phần (I18N.addP, phiên bản 115). */
I18N.addP([
  [/^\((.+?)\): (.+)$/, '($1): $2'],
  [/^“([^”]+)”$/, '“$1”'],
  [/^“([^”]+)” (“.+)$/, '“$1” $2'],
  [/^([−+-]?[\d.,]+)(\s*)([^\d\s].*)$/, (m, tr) => m[1] + m[2] + tr(m[3])],
  [/^(.+?) \(([^()]+)\)$/, '$1 ($2)'],
  [/^(.+?)(?<![Aa]cid|axit|Hardy|kim loại|Bohr|cis|Lewis|Michaelis|Boyle|Mariotte|Gay|\bI|\bU|\bV|vôn|nam|bắc) – (?=\p{Lu})(.+)$/u, '$1 – $2'],
  [/^(.+?) · (.+)$/, '$1 · $2'],
  [/^(.+?); (.+)$/, '$1; $2'],
  [/^Bước (\d+)\/(\d+)$/, 'Step $1/$2'],
  [/^Đến bước (\d+)$/, 'Go to step $1'],
  [/^(Toán|Vật lí|Hóa học|Sinh học|Tin học|Công nghệ|KHTN|Khoa học tự nhiên) ([\d, –]+(?:,? ?(?:chuyên đề|Chuyên đề|CĐ) [\d., ]+)*)( \(chuyên đề\))?$/, (m) => ({ 'Toán': 'Maths', 'Vật lí': 'Physics', 'Hóa học': 'Chemistry', 'Sinh học': 'Biology', 'Tin học': 'Informatics', 'Công nghệ': 'Technology', 'KHTN': 'Natural Science', 'Khoa học tự nhiên': 'Natural Science' })[m[1]] + ' ' + m[2].replace(/chuyên đề|Chuyên đề|CĐ/g, 'special topic') + (m[3] ? ' (special topic)' : '')],
  [/^khoảng (\d+) giây$/, 'about $1 seconds'],
  [/^(\d+) bước$/, '$1 steps'],
]);
