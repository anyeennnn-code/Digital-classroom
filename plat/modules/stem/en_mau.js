/* Bản dịch tiếng Anh: câu ghép có số liệu hoặc ghép từ phần đã dịch ở phân hệ Thí nghiệm STEM (câu nguyên vẹn ở en.js, en_bai.js) */
(function(){
const hoa=x=>x.charAt(0).toUpperCase()+x.slice(1), thuong=x=>/^[A-Z][a-z]/.test(x)?x.charAt(0).toLowerCase()+x.slice(1):x;
/* tên có thể nằm giữa câu nên viết thường chữ đầu: tra cả dạng viết hoa */
const ten=(x,tr)=>{ const a=tr(x); if(a!==x) return a; const b=tr(hoa(x)); return b!==hoa(x)?thuong(b):x; };
const MON={'Toán':'Maths','Vật lí':'Physics','Hóa học':'Chemistry','Sinh học':'Biology','Tin học':'Informatics','Công nghệ':'Technology','KHTN':'Natural Science'};
const mon=(cd,m,l,md)=>MON[m]+' '+l+(cd?' special topic':'')+(md?', optional module':'');
I18N.addP([
  [/^(?:([\s\S]+?) )?\((Chuyên đề )?(Toán|Vật lí|Hóa học|Sinh học|Tin học|Công nghệ|KHTN) (\d+(?:\.\d)?)(, mô đun tự chọn)?\)$/,(m,tr)=>(m[1]?tr(m[1])+' ':'')+'('+mon(m[2],m[3],m[4],m[5])+')'],
  [/^Đạt: ([\s\S]+)$/,(m,tr)=>'Pass: '+tr(m[1])],
  [/^Chưa đạt: ([\s\S]+)$/,(m,tr)=>'Not yet: '+tr(m[1])],
  [/^Chưa đúng điều kiện đề bài: (.+)\. Hãy đặt lại để có kết luận\.$/,(m,tr)=>'Task conditions not met: '+tr(m[1]).replace(/\.$/,'')+'. Set them again to get a conclusion.'],
  [/^(Giảm|Tăng) (\p{Lu}.*)$/u,(m,tr)=>{ const t=tr(m[2]); return t===m[2]?null:(m[1]==='Giảm'?'Decrease ':'Increase ')+thuong(t); }],
  [/^Lựa chọn: (.+)$/,(m,tr)=>'Option: '+tr(m[1])],[/^Option: (.+)$/,(m,tr)=>'Option: '+tr(m[1])],
  [/^(\d\d:\d\d) · (BẬT|TẮT) (.+)$/,(m,tr)=>m[1]+' · '+(m[2]==='BẬT'?'ON: ':'OFF: ')+ten(m[3],tr)],
  [/^(Khoan) (.+), mũi ([\d,]+) mm$/,(m,tr)=>'Drilling '+ten(m[2],tr)+', '+m[3]+' mm bit'],
  [/^Khe hở giữa các sợi: (.+)$/,(m,tr)=>'Gaps between fibres: '+ten(m[1],tr)],
  [/^mẫu (.+) có khe hở nhỏ hơn 5 µm nên chặn được giọt bắn khi ho\.(?: Mẫu (.+) chưa đạt mức này\.)?$/,(m,tr)=>{ const L=x=>x.split(', ').map(y=>'“'+ten(y.slice(1,-1),tr)+'”').join(', '); return 'the sample '+L(m[1])+' has gaps under 5 µm, so it stops cough droplets.'+(m[2]?' The sample '+L(m[2])+' does not meet this level.':''); }],
  [/^khe hở nhỏ hơn 5 µm để chặn được giọt bắn khi ho; mẫu (.+) có khe hở lớn hơn\.$/,(m,tr)=>'gaps under 5 µm to stop cough droplets; the sample '+m[1].split(', ').map(y=>'“'+ten(y.slice(1,-1),tr)+'”').join(', ')+' has larger gaps.'],
  [/^(ảnh thật|ảnh ảo), (?:(lớn gấp|nhỏ bằng) ([\d,]+) lần|(bằng vật)), (ngược chiều|cùng chiều)$/,m=>(m[1]==='ảnh thật'?'real image, ':'virtual image, ')+(m[4]?'same size':m[2]==='lớn gấp'?m[3]+' times larger':m[3]+' times the size')+(m[5]==='ngược chiều'?', inverted':', upright')],
  [/^(\d+) trong 120 ảnh$/,'$1 of 120 images'],[/^([\d,]+) % sức kéo tối đa$/,'$1 % of maximum pull'],[/^khoảng ([\d,]+) kg$/,'about $1 kg'],
  [/^([\d,.]+) Wh \(([\d,.]+) kWh\/ngày\)$/,'$1 Wh ($2 kWh/day)'],[/^(\d+) \((\d+) lần\/giờ\)$/,'$1 ($2 times/hour)'],[/^(\d+) \((\d+) lần\/ngày\)$/,'$1 ($2 times/day)'],
  [/^Hoàn thành một vòng sau ([\d,.]+) s\.$/,'Lap completed in $1 s.'],[/^Robot trật khỏi đường sau ([\d,.]+) s\.$/,'The robot left the line after $1 s.'],
  [/^Đã chạy xong: ngày (\d+), (.+)\.$/,'Run finished: day $1, $2.'],[/^Động cơ và nguồn pin × (\d+)$/,'Motor and battery × $1'],
  [/^Vật nằm ngoài tầm với: khoảng cách ([\d,]+) cm, tầm với từ ([\d,]+) đến ([\d,]+) cm\.$/,'The object is out of reach: distance $1 cm, reach from $2 to $3 cm.'],
  [/^Bề rộng đường cắt gọi là kerf\. Mỗi cạnh của chi tiết nhỏ đi một nửa kerf \(([\d,]+) mm\), nên khi vẽ các mộng ghép cần cộng thêm phần này vào mỗi cạnh; cách làm này gọi là bù kerf\.$/,'The width of the cut is called the kerf. Each edge of the part shrinks by half the kerf ($1 mm), so add this amount to each edge when drawing the joints; this is called kerf compensation.'],
  [/^Tốc độ khuyến nghị n = 1000·v\/\(π·D\), trong đó v là tốc độ cắt của vật liệu \(ở đây là (\d+) m\/phút\), D là đường kính mũi khoan tính bằng mm\.$/,'Recommended speed n = 1000·v/(π·D), where v is the cutting speed of the material (here $1 m/min) and D is the bit diameter in mm.'],
  [/^Dụng cụ: (.+)\. Kẹp chặt phôi bằng ê-tô, đeo kính bảo hộ, buộc gọn tóc, không đeo găng tay khi khoan\.$/,(m,tr)=>'Tools: '+tr(m[1])+'. Clamp the workpiece in a vice, wear safety goggles, tie back your hair and do not wear gloves when drilling.'],
  /* câu chấm có số liệu */
  [/^cầu chịu được ít nhất gấp 2 lần tải đang đặt và võng không quá ([\d,]+) mm\.$/,'the bridge can carry at least twice the current load and sags no more than $1 mm.'],
  [/^thanh chịu được ít nhất gấp 2 lần tải đang đặt và võng không quá ([\d,]+) mm\.$/,'the bar can carry at least twice the current load and sags no more than $1 mm.'],
  [/^lực kế đo được tới 1 000 g và mỗi 100 g giãn ít nhất 2 mm \(độ cứng k = ([\d,]+) N\/m\)\.$/,'the spring scale measures up to 1 000 g and stretches at least 2 mm for every 100 g (stiffness k = $1 N/m).'],
  [/^quạt quay đủ mạnh khi công suất từ 0,5 W \((\d+) vòng\/phút\)\.$/,'the fan spins strongly enough when the power is at least 0,5 W ($1 rpm).'],
  [/^ảnh thật hiện trên tường cách thấu kính không quá 2,5 m, rộng từ 60 cm \(màn hình điện thoại rộng 14 cm\)\.$/,'a real image appears on a wall no more than 2,5 m from the lens and is at least 60 cm wide (the phone screen is 14 cm wide).'],
  [/^khe hở của mộng ghép là (−[\d,]+) mm, mộng lớn hơn lỗ nên không lắp được\. Giảm lượng bù mỗi cạnh\.$/,'the joint gap is $1 mm: the tab is larger than the slot and does not fit. Reduce the offset per edge.'],
  [/^động cơ phải dùng (\d+) % sức kéo tối đa: dễ quá nóng, nên tăng tỉ số truyền\.$/,'the motor must use $1 % of its maximum pull: it may overheat, so increase the gear ratio.'],
  [/^nguồn đã tự ngắt vì dòng điện ([\d,]+) A vượt mức 6 A \(mức quy ước của bài\)\. Giảm điện áp hoặc tăng số vòng dây để dòng điện nhỏ lại\.$/,'the supply cut out because the current of $1 A exceeds 6 A (a level set for this activity). Lower the voltage or add turns to reduce the current.'],
  [/^chịu tải gấp ít nhất 50 lần khối lượng thanh \(hiện (\d+) lần\) mà vẫn an toàn\.$/,'carries at least 50 times the mass of the bar (now $1 times) and is still safe.'],
  [/^gia tốc từ 1 m\/s² và năng lượng mất do ma sát không quá 20 %; hệ số cản lăn μ = ([\d,]+)\.$/,'acceleration of at least 1 m/s² and no more than 20 % of the energy lost to friction; rolling resistance coefficient μ = $1.'],
  [/^hệ số công suất Cp từ 0,30 \(hiện ([\d,]+)\) và công suất từ 0,3 W\.$/,'power coefficient Cp of at least 0,30 (now $1) and power of at least 0,3 W.'],
  [/^nhấc được ít nhất 25 kẹp giấy với công suất tỏa nhiệt của cuộn dây không quá 3 W \(hiện ([\d,]+) W\)\.$/,'lifts at least 25 paper clips while the coil dissipates no more than 3 W (now $1 W).'],
  [/^nâng vật với tốc độ từ 2 cm\/s, động cơ dưới 60 % mômen khởi động \(hiệu suất bộ truyền (\d+) %\)\.$/,'lifts at 2 cm/s or more with the motor below 60 % of its starting torque (transmission efficiency $1 %).'],
  [/^nước còn trên 60 °C ít nhất 5 giờ \(hiện ([\d,]+) giờ\) với hệ số truyền nhiệt UA = ([\d,]+) W\/K\.$/,'the water stays above 60 °C for at least 5 hours (now $1 hours) with heat transfer coefficient UA = $2 W/K.'],
  [/^tấm pin lệch góc tốt nhất không quá 5° \((\d+)° so với (\d+)°\) và vẫn cấp đủ công suất cho tải\.$/,'the panel is within 5° of the best angle ($1° versus $2°) and still powers the load.'],
  [/^xe leo dốc với tốc độ từ 0,3 m\/s \(hiện ([\d,]+) m\/s\) mà động cơ vẫn dưới 60 % mômen khởi động\.$/,'the car climbs at 0,3 m/s or more (now $1 m/s) while the motor stays below 60 % of its starting torque.'],
  [/^độ giảm âm từ 35 dB \(hiện ([\d,]+) dB\) và mức âm bên ngoài không quá 50 dB\.$/,'sound reduction of at least 35 dB (now $1 dB) and an outside level of no more than 50 dB.'],
  [/^độ đục ≤ 1 NTU, pH 6,0 – 8,5 và lưu lượng từ 5 L\/giờ \(hiện ([\d,]+) L\/giờ\)\.$/,'turbidity ≤ 1 NTU, pH 6,0 – 8,5 and a flow rate of at least 5 L/hour (now $1 L/hour).'],
  [/^cuộn dây tỏa nhiệt ([\d,]+) W, quá nóng; giảm điện áp hoặc tăng số vòng\.$/,'the coil dissipates $1 W and gets too hot; lower the voltage or add turns.'],
  [/^sạc pin khi dòng sạc từ 100 mA \((\d+) mA; pin 1000 mAh cần khoảng ([\d,]+) giờ\)\.$/,'charges the battery when the charging current is at least 100 mA ($1 mA; a 1000 mAh battery takes about $2 hours).'],
  [/^độ chính xác từ 90 %, tỉ lệ không chắc không quá 20 % và tốc độ khung hình đủ cho băng chuyền \(cần ([\d,]+) khung\/giây\)\.$/,'accuracy of at least 90 %, an unsure rate of at most 20 % and a frame rate fast enough for the conveyor ($1 frames per second needed).'],
  [/^động cơ làm việc (\d+) % mômen khởi động: dễ quá nóng, nên tăng tỉ số truyền\.$/,'the motor works at $1 % of its starting torque: it may overheat, so increase the gear ratio.'],
  /* nhãn: giá trị (ô chọn) – chỉ dịch khi cả hai phần đều có bản dịch */
  [/^([^:]{2,60}): (.{2,90})$/,(m,tr)=>{ const a=tr(m[1]), b=tr(m[2]), so=/^[\d,.]+ (Ω|kΩ|µF|mm|cm)$/.test(m[2]); return a!==m[1]&&(b!==m[2]||so)?a+': '+b:null; }]
],true);
})();
