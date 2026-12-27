/* ===== Quy trình của các bài Sinh học dựng sẵn: cách thực hiện và kết quả cần ghi nhận (LABFLOW.quyTrinh, cách viết ghi ở labcore/flow.js) =====
   Chữ trong { } là tên nút, thông số, mẫu vật trên trang (kiểm thử t_quytrinh.js kiểm tra có thật). Không nêu trước kết quả quan sát. */
if(window.LABFLOW) LABFLOW.quyTrinh('sinh',`
# Co nguyên sinh ở tế bào vảy hành
- Quan sát tiêu bản vảy hành trong nước cất ở độ phóng đại 40×, kéo thanh {Tiêu cự} để ảnh rõ nét || Observe the onion slide in distilled water at 40× magnification, dragging {Tiêu cự} until the image is sharp
- Chuyển sang 100× rồi 400×, chỉnh nét và vẽ một tế bào || Switch to 100×, then 400×, refocus and draw one cell || l:400×
- Mở thẻ Hóa chất, nhỏ {NaCl 10 %} lên lam kính và quan sát tế bào || Open the Chemicals tab, add {NaCl 10 %} to the slide and observe the cells || d:s10
- Nhỏ {Nước cất} lên lam kính và quan sát tế bào trở lại || Add {Nước cất} to the slide and observe the cells again || d:water
- Vẽ, so sánh tế bào ở ba thời điểm || Draw and compare the cells at the three stages
= Vị trí của màng sinh chất so với thành tế bào trong nước cất, trong NaCl 10 %, sau khi nhỏ lại nước cất || Position of the plasma membrane relative to the cell wall in water, in 10 % NaCl and after water is added again
= Hình vẽ tế bào ở mỗi môi trường, có ghi độ phóng đại || Drawing of a cell in each medium, with the magnification
# Quan sát tế bào máu trong các môi trường
- Quan sát tiêu bản máu trong NaCl 0,9 %, kéo thanh {Tiêu cự} để ảnh rõ nét || Observe the blood slide in 0.9 % NaCl, dragging {Tiêu cự} until sharp
- Chuyển sang 400×, chỉnh nét và quan sát hình dạng hồng cầu || Switch to 400×, refocus and observe the shape of the red blood cells || l:400×
- Nhỏ {NaCl 10 %} lên lam kính đang đặt trên kính hiển vi, quan sát || Add {NaCl 10 %} to the slide on the microscope and observe || d:s10
- Nhỏ {Nước cất} lên lam kính còn lại, đưa lên kính hiển vi và quan sát || Add {Nước cất} to the other slide, place it on the microscope and observe || d:water
- So sánh hình dạng hồng cầu ở ba môi trường || Compare the red blood cells in the three media
= Hình dạng, kích thước hồng cầu trong NaCl 0,9 %, NaCl 10 % và nước cất || Shape and size of red blood cells in 0.9 % NaCl, 10 % NaCl and distilled water
= Môi trường nào ưu trương, đẳng trương, nhược trương so với hồng cầu || Which medium is hypertonic, isotonic or hypotonic to the cells
# Ảnh hưởng của nhiệt độ đến enzyme amylase
- Quan sát ba ống nghiệm chứa tinh bột và amylase đặt ở 0 °C, 37 °C, 100 °C || Look at the three tubes of starch and amylase at 0 °C, 37 °C and 100 °C
- Bấm {+10 phút} hoặc {Chạy đồng hồ (1 giây = 1 phút)} để enzyme tác dụng || Press {+10 phút} or {Chạy đồng hồ (1 giây = 1 phút)} to let the enzyme act || b:bioP10,b:bioRun
- Nhỏ {Dung dịch lugol (iodine)} vào từng ống || Add {Dung dịch lugol (iodine)} to each tube || d:lugol*3
- Quan sát màu ở từng ống, so sánh lượng tinh bột còn lại || Observe the colour in each tube and compare the starch remaining
- Bấm vào nồi cách thủy, đổi {Nhiệt độ} sang 20 °C hoặc 60 °C; dùng ống nghiệm mới (bấm vào ống cũ, chọn {Rửa sạch}, rồi cho lại {Hồ tinh bột 1 %} và {Dịch amylase (nước bọt pha loãng)}) và làm lại || Select a water bath and change {Nhiệt độ} to 20 °C or 60 °C; use a fresh tube (select the old tube, choose {Rửa sạch}, then add {Hồ tinh bột 1 %} and {Dịch amylase (nước bọt pha loãng)} again) and repeat || p:bath.temp&a:empty&d:starch&d:amylase
= Màu của từng ống khi thử bằng lugol || Colour of each tube with iodine solution
= Phần trăm tinh bột đã bị thủy phân (%) theo thời gian (phút) ở mỗi nhiệt độ || Percentage of starch hydrolysed (%) against time (min) at each temperature
= Nhiệt độ mà amylase hoạt động mạnh nhất || Temperature at which amylase is most active
# Enzyme catalase trong khoai tây
- Hai ống nghiệm ở 37 °C: ống thứ nhất chứa khoai tây sống, ống thứ hai chứa khoai tây luộc || Two tubes at 37 °C: the first holds raw potato, the second boiled potato
- Nhỏ {H₂O₂ 3 %} vào từng ống || Add {H₂O₂ 3 %} to each tube || d:h2o2*2
- So sánh lượng bọt khí ở hai ống || Compare the bubbles in both tubes
- Bấm vào nồi cách thủy, đổi {Nhiệt độ} và quan sát lại || Select the water bath, change {Nhiệt độ} and observe again || p:bath.temp
= Lượng bọt khí ở ống khoai sống và ống khoai luộc: nhiều, ít hay không có || Bubbles in the raw and boiled potato tubes: many, few or none
= Sự thay đổi lượng bọt khí khi đổi nhiệt độ || How the bubbling changes with temperature
# Ảnh hưởng của ánh sáng đến quang hợp
- Đọc khoảng cách từ đèn tới cốc và số bọt khí mỗi phút, bấm {Ghi số liệu} || Read the lamp distance and the bubbles per minute, press {Ghi số liệu} || b:bioRec
- Kéo đèn lại gần rồi ra xa cốc, ghi số liệu ở ít nhất 5 khoảng cách || Move the lamp closer to and farther from the beaker, recording at least 5 distances || m:light&b:bioRec*5
- Bấm vào đèn, chọn {Tắt đèn} và ghi số bọt khí || Select the lamp, choose {Tắt đèn} and record the bubbles || a:tog
- Bật đèn, thả thêm {NaHCO₃} vào cốc và ghi lại || Turn the lamp on, add more {NaHCO₃} to the beaker and record again || d:nahco3
- Vẽ đồ thị số bọt khí theo khoảng cách || Plot the bubble rate against distance
= Khoảng cách từ đèn tới cốc (cm) || Distance from the lamp to the beaker (cm)
= Tốc độ thải khí O₂ (bọt/phút) ở mỗi khoảng cách và khi tắt đèn || O₂ release rate (bubbles/min) at each distance and with the lamp off
# Xác định thành phần hóa học của tế bào
- Bốn bộ ống nghiệm chứa sữa tươi, nước cất, hồ tinh bột, dầu ăn; nước cất là mẫu đối chứng || The four tube sets hold milk, distilled water, starch and oil; distilled water is the control
- Với từng mẫu, bấm {Biuret (CuSO₄ + NaOH)} để thử protein || For each sample press {Biuret (CuSO₄ + NaOH)} to test for protein || l:Biuret (CuSO₄ + NaOH)*4
- Bấm {Benedict, đun sôi} để thử đường khử || Press {Benedict, đun sôi} to test for reducing sugar || l:Benedict, đun sôi*4
- Bấm {Lugol (iodine)} để thử tinh bột || Press {Lugol (iodine)} to test for starch || l:Lugol (iodine)*4
- Bấm {Ethanol 96 %, rồi nước cất} để thử lipid || Press {Ethanol 96 %, rồi nước cất} to test for lipid || l:Ethanol 96 %, rồi nước cất*4
- Đổi {Mẫu thử} để kiểm tra thực phẩm khác || Change {Mẫu thử} to test another food || p:biochem.sm
= Màu hoặc hiện tượng của từng mẫu với 4 phép thử || Colour or change of each sample in the 4 tests
= Mỗi mẫu có hay không có protein, đường khử, tinh bột, lipid || Whether each sample contains protein, reducing sugar, starch and lipid
# Quan sát nguyên phân ở đỉnh rễ hành
- Quan sát tiêu bản đỉnh rễ hành, nhận biết tế bào ở từng kì || Observe the onion root tip slide and identify cells in each phase
- Đọc số tế bào ở từng kì trong bảng || Read the number of cells in each phase in the table
- Bấm {Chuyển sang vi trường khác}, đếm ở ít nhất 3 vi trường || Press {Chuyển sang vi trường khác} and count at least 3 fields of view || l:Chuyển sang vi trường khác*2
- Cộng số liệu, tính chỉ số nguyên phân || Add up the data and calculate the mitotic index
- Vẽ một tế bào ở mỗi kì || Draw one cell in each phase
= Số tế bào ở kì trung gian, kì đầu, kì giữa, kì sau, kì cuối trong mỗi vi trường || Number of cells in interphase, prophase, metaphase, anaphase and telophase in each field
= Chỉ số nguyên phân (%): số tế bào đang phân chia chia cho tổng số tế bào || Mitotic index (%): dividing cells divided by total cells
# Quan sát giảm phân, vi khuẩn sữa chua
- Quan sát tiêu bản bao phấn hoa hành, nhận biết các kì của giảm phân I và giảm phân II || Observe the onion anther slide and identify the phases of meiosis I and II
- Bấm {Chuyển sang vi trường khác} để đếm thêm || Press {Chuyển sang vi trường khác} to count more cells || l:Chuyển sang vi trường khác
- Quan sát tiêu bản tinh hoàn châu chấu đực, đọc số nhiễm sắc thể ở từng kì || Observe the male grasshopper testis slide and read the chromosome number in each phase
- Quan sát tiêu bản sữa chua, mô tả hình dạng và cách sắp xếp của vi khuẩn || Observe the yogurt slide and describe the shape and arrangement of the bacteria
- Vẽ hình quan sát được, ghi chú thích || Draw and label what you see
= Số tế bào ở từng kì của giảm phân || Number of cells in each phase of meiosis
= Số nhiễm sắc thể trong tế bào ở từng kì (châu chấu đực) || Chromosome number per cell in each phase (male grasshopper)
= Hình dạng, cách sắp xếp của vi khuẩn trong sữa chua || Shape and arrangement of yogurt bacteria
# Tính thấm có chọn lọc của màng sinh chất
- Bấm vào hai hạt ngô (một hạt sống, một hạt đã luộc), chọn {Ngâm vào xanh methylene} || Select the two maize seeds (one live, one boiled) and choose {Ngâm vào xanh methylene} || a:soak
- Chọn {Rửa sạch bằng nước} để loại thuốc nhuộm bám ngoài hạt || Choose {Rửa sạch bằng nước} to remove dye from the outside || a:wash
- Chọn {Cắt đôi hạt}, quan sát phôi của hai hạt || Choose {Cắt đôi hạt} and observe both embryos || a:cut
- So sánh màu của hai phôi || Compare the colours of the two embryos
- Giải thích dựa vào chức năng của màng sinh chất || Explain using the function of the plasma membrane
= Phôi hạt sống có bắt màu xanh methylene hay không || Whether the live embryo takes up methylene blue
= Phôi hạt đã luộc có bắt màu xanh methylene hay không || Whether the boiled embryo takes up methylene blue
# Đếm khuẩn lạc bằng phương pháp pha loãng
- Ba đĩa thạch ứng với độ pha loãng 10⁻⁴, 10⁻⁵, 10⁻⁶: bấm {Cấy 0,1 mL và ủ 24 giờ} cho từng đĩa || The three plates are for dilutions 10⁻⁴, 10⁻⁵ and 10⁻⁶: press {Cấy 0,1 mL và ủ 24 giờ} for each || l:Cấy 0,1 mL và ủ 24 giờ*3
- Chọn đĩa có khoảng 30 đến 300 khuẩn lạc, đếm số khuẩn lạc trên hình || Choose the plate with about 30 to 300 colonies and count them on the picture
- Bấm vào đĩa, đổi {Độ pha loãng} nếu chưa đĩa nào đếm được || Select a plate and change {Độ pha loãng} if none can be counted || p:petri.dil
- Tính mật độ vi khuẩn từ số khuẩn lạc, thể tích cấy và độ pha loãng || Calculate the bacterial density from the colony count, volume plated and dilution
= Số khuẩn lạc trên từng đĩa và độ pha loãng tương ứng || Number of colonies on each plate and its dilution
= Mật độ vi khuẩn trong mẫu ban đầu (CFU/mL) tính được || Calculated bacterial density of the original sample (CFU/mL)
# Thử tác dụng của kháng sinh
- Hai đĩa thạch cấy tụ cầu vàng và E. coli: bấm {Cấy 0,1 mL và ủ 24 giờ} cho từng đĩa || The two plates are for Staphylococcus aureus and E. coli: press {Cấy 0,1 mL và ủ 24 giờ} for each || l:Cấy 0,1 mL và ủ 24 giờ*2
- Đọc đường kính vòng vô khuẩn quanh từng khoanh giấy || Read the diameter of the inhibition zone around each paper disc
- So sánh tác dụng của mỗi chất lên hai loại vi khuẩn || Compare the effect of each substance on the two bacteria
- Nêu vai trò của khoanh giấy tẩm nước cất || State the purpose of the distilled water disc
= Đường kính vòng vô khuẩn (mm) quanh penicillin, tetracycline, nước cất, cồn 70° trên từng đĩa || Diameter of the inhibition zone (mm) around penicillin, tetracycline, distilled water and 70° alcohol on each plate
= Vi khuẩn nào nhạy hơn với mỗi loại kháng sinh || Which bacterium is more sensitive to each antibiotic
# Làm sữa chua, lên men rượu
- Đọc sản phẩm và nhiệt độ ủ đang chọn, bấm {Bắt đầu ủ} || Note the product and incubation temperature, press {Bắt đầu ủ} || b:feGo
- Theo dõi thời gian ủ, đồ thị và trạng thái của sản phẩm || Follow the incubation time, the graph and the state of the product
- Bấm vào bình lên men, đổi {Nhiệt độ ủ} rồi ủ lại để so sánh || Select the fermenter, change {Nhiệt độ ủ} and incubate again to compare || p:ferment.T&b:feGo*2
- Đổi {Sản phẩm} sang nấm men và nước đường, ủ và quan sát khí thoát ra || Change {Sản phẩm} to yeast and sugar water, incubate and observe the gas || p:ferment.kind&b:feGo*3
= pH của sữa chua theo thời gian ủ (giờ) || pH of the yogurt against incubation time (h)
= Trạng thái của sữa trước và sau khi ủ || State of the milk before and after incubation
= Lượng khí CO₂ thoát ra khi lên men rượu || Amount of CO₂ released in alcoholic fermentation
# Đo cường độ thoát hơi nước
- Bấm {Bắt đầu đo} ở điều kiện ánh sáng thường, độ ẩm trung bình; theo dõi bọt khí || Press {Bắt đầu đo} under normal light and medium humidity; follow the bubble || b:poGo
- Bấm {Ghi kết quả} || Press {Ghi kết quả} || b:poRec
- Bấm vào bộ đo, chỉ đổi một điều kiện: {Ánh sáng}, {Có quạt gió}, {Độ ẩm không khí} hoặc {Phủ vaseline mặt dưới lá} || Select the potometer and change one condition only: {Ánh sáng}, {Có quạt gió}, {Độ ẩm không khí} or {Phủ vaseline mặt dưới lá} || p:potometer
- Đo và ghi kết quả ở ít nhất 4 điều kiện || Measure and record at least 4 conditions || b:poRec*4
- So sánh, giải thích bằng sự đóng mở khí khổng quan sát ở kính hiển vi || Compare and explain using the stomatal opening seen under the microscope
= Quãng đường bọt khí đi được (mm) và thời gian (s) || Distance moved by the bubble (mm) and time (s)
= Tốc độ bọt khí (mm/phút) ở mỗi điều kiện || Bubble speed (mm/min) under each condition
= Điều kiện làm cây thoát hơi nước mạnh nhất, yếu nhất || Conditions giving the fastest and slowest transpiration
# Tách chiết sắc tố bằng sắc kí giấy
- Bấm {Nhúng vào dung môi} để dung môi dâng lên theo giấy || Press {Nhúng vào dung môi} and let the solvent rise up the paper || b:chGo
- Chờ khoảng 20 giây tới khi các vạch sắc tố tách rời nhau || Wait about 20 seconds until the pigment bands separate
- Ghi màu, thứ tự các vạch từ dưới lên || Note the colours and order of the bands from bottom to top
- Tính Rf = quãng đường sắc tố đi được / quãng đường dung môi đi được || Calculate Rf = distance moved by the pigment / distance moved by the solvent
= Số vạch sắc tố, màu của từng vạch || Number of pigment bands and colour of each
= Giá trị Rf của từng sắc tố || Rf value of each pigment
# Quang hợp tạo tinh bột ở lá
- Bấm {Che lá, để trong tối 2 ngày} || Press {Che lá, để trong tối 2 ngày} || b:lsNext
- Bấm {Chiếu sáng 6 giờ} || Press {Chiếu sáng 6 giờ} || b:lsNext*2
- Bấm {Tẩy màu lá bằng cồn nóng} || Press {Tẩy màu lá bằng cồn nóng} || b:lsNext*3
- Bấm {Nhỏ dung dịch iodine} và quan sát màu của lá || Press {Nhỏ dung dịch iodine} and observe the leaf colour || b:lsNext*4
- So sánh phần lá bị che và phần lá được chiếu sáng, rút ra kết luận || Compare the covered and lit parts of the leaf and draw a conclusion
= Màu của phần lá được chiếu sáng khi thử iodine || Iodine colour of the lit part of the leaf
= Màu của phần lá bị che khi thử iodine || Iodine colour of the covered part of the leaf
# Hô hấp ở hạt nảy mầm
- Quan sát các bình: hạt nảy mầm và các bình đối chứng || Look at the jars: germinating seeds and the controls
- Bấm {Theo dõi 12 giờ}, theo dõi nhiệt kế và nước vôi trong || Press {Theo dõi 12 giờ} and watch the thermometers and limewater || b:sjGo
- Sau ít nhất 4 giờ mô phỏng, bấm {Đưa que đóm vào bình hạt nảy mầm} || After at least 4 simulated hours, press {Đưa que đóm vào bình hạt nảy mầm} || b:sjSp
- So sánh các bình và giải thích || Compare the jars and explain
= Nhiệt độ trong từng bình (°C) lúc đầu và lúc cuối || Temperature in each jar (°C) at the start and at the end
= Độ trong của nước vôi ở từng bình || Clarity of the limewater in each jar
= Hiện tượng của que đóm trong bình hạt nảy mầm || What happens to the splint in the germinating seed jar
# Thủy canh: biểu hiện thiếu khoáng
- Quan sát 6 chậu: dung dịch đầy đủ và các dung dịch thiếu N, P, K, Mg, Fe || Look at the 6 pots: complete solution and solutions lacking N, P, K, Mg and Fe
- Bấm {Theo dõi 3 tuần} || Press {Theo dõi 3 tuần} || b:hyGo
- Đọc chiều cao cây, quan sát màu lá non, lá già và rễ ở từng chậu || Read the plant height and observe young leaves, old leaves and roots in each pot
- So sánh từng chậu với chậu dung dịch đầy đủ || Compare each pot with the complete solution
= Chiều cao cây (cm) ở từng chậu sau 3 tuần || Plant height (cm) in each pot after 3 weeks
= Biểu hiện của cây khi thiếu từng nguyên tố N, P, K, Mg, Fe || Symptoms when N, P, K, Mg or Fe is lacking
# Hướng sáng, hướng trọng lực, cây trinh nữ
- Quan sát hướng thân, rễ ban đầu của cây ở hai thí nghiệm hướng sáng, hướng trọng lực || Note the initial direction of the stem and root in the phototropism and gravitropism set-ups
- Bấm {Theo dõi 24 giờ} và quan sát hướng mọc của thân, rễ || Press {Theo dõi 24 giờ} and observe how the stem and root grow || b:trGo
- Bấm vào cây trinh nữ trên bàn để chạm vào lá, quan sát || Click the sensitive plant on the bench to touch its leaves and observe || a:tap
- So sánh tốc độ phản ứng của các hình thức cảm ứng || Compare how quickly the different responses occur
= Hướng mọc của ngọn cây so với nguồn sáng || Growth direction of the shoot relative to the light
= Hướng mọc của thân và rễ khi đặt cây nằm ngang || Growth direction of the stem and root when the plant is laid horizontally
= Phản ứng của lá trinh nữ khi bị chạm và thời gian phản ứng || Response of the sensitive plant to touch and how long it takes
# Đo huyết áp và nhịp tim
- Người được đo ở trạng thái nghỉ ngơi: bấm {Đo}, chờ máy hiện kết quả || With the person at rest, press {Đo} and wait for the result || b:bpGo
- Bấm {Đếm nhịp thở trong 1 phút} || Press {Đếm nhịp thở trong 1 phút} || b:bpBr
- Bấm vào máy đo, đổi {Trạng thái} sang ngay sau khi chạy tại chỗ, đo lại || Select the monitor, change {Trạng thái} to just after running on the spot and measure again || p:bp.state&b:bpGo*2
- Đổi {Trạng thái} sang sau khi nghỉ 5 phút, đo lần thứ ba || Change {Trạng thái} to after 5 minutes of rest and measure a third time || b:bpGo*3
- So sánh các chỉ số ở ba trạng thái || Compare the values in the three states
= Huyết áp tâm thu và tâm trương (mmHg): màn hình máy đo || Systolic and diastolic blood pressure (mmHg): monitor display
= Nhịp tim (lần/phút): màn hình máy đo || Heart rate (beats/min): monitor display
= Nhịp thở (lần/phút): đếm trong 1 phút || Breathing rate (breaths/min): counted for 1 minute
# Tính tự động của tim ếch
- Quan sát tim ếch tách rời và đọc nhịp tim ban đầu trên máy ghi || Observe the isolated frog heart and read its initial rate on the recorder
- Bấm {Nhỏ adrenaline}, đọc nhịp tim || Press {Nhỏ adrenaline} and read the heart rate || l:Nhỏ adrenaline
- Bấm {Rửa bằng dung dịch NaCl 0,65 %}, chờ nhịp tim trở lại ban đầu || Press {Rửa bằng dung dịch NaCl 0,65 %} and wait for the rate to return to normal || l:Rửa bằng dung dịch NaCl 0,65 %
- Bấm {Nhỏ acetylcholine}, đọc nhịp tim rồi rửa lại || Press {Nhỏ acetylcholine}, read the rate, then rinse again || l:Nhỏ acetylcholine
- Bấm {Kích thích dây đối giao cảm}, đọc nhịp tim || Press {Kích thích dây đối giao cảm} and read the rate || l:Kích thích dây đối giao cảm
= Nhịp tim ban đầu (lần/phút): đọc trên máy ghi || Initial heart rate (beats/min): read on the recorder
= Nhịp tim (lần/phút) và độ mạnh của nhịp sau mỗi tác động || Heart rate (beats/min) and strength of beat after each treatment
# Đo dung tích sống
- Bấm {Thở bình thường}, đọc thể tích khí lưu thông trên đồ thị || Press {Thở bình thường} and read the tidal volume on the graph || l:Thở bình thường
- Bấm {Hít vào hết sức}, đọc khí dự trữ hít vào || Press {Hít vào hết sức} and read the inspiratory reserve volume || l:Hít vào hết sức
- Bấm {Thở ra hết sức}, đọc khí dự trữ thở ra || Press {Thở ra hết sức} and read the expiratory reserve volume || l:Thở ra hết sức
- Cộng ba thể tích để có dung tích sống || Add the three volumes to get the vital capacity
- Bấm vào hô hấp kế, đổi {Người đo} và so sánh || Select the spirometer, change {Người đo} and compare || p:spiro.who
= Khí lưu thông, khí dự trữ hít vào, khí dự trữ thở ra (mL): đọc trên hô hấp kế || Tidal, inspiratory reserve and expiratory reserve volumes (mL): read on the spirometer
= Dung tích sống (mL) của từng người || Vital capacity (mL) of each person
# Đo thời gian phản xạ
- Bấm {Chuẩn bị (thước sẽ rơi bất ngờ)}, nhìn vào thước || Press {Chuẩn bị (thước sẽ rơi bất ngờ)} and watch the ruler || b:ruGo
- Ngay khi thước rơi, bấm {Bắt thước!} || As soon as the ruler falls, press {Bắt thước!} || b:ruCatch
- Làm ít nhất 5 lần || Repeat at least 5 times || b:ruCatch*5
- Tính thời gian phản xạ mỗi lần t = √(2h/g), với h đổi ra mét và g = 9,8 m/s², rồi lấy trung bình || Calculate each reaction time t = √(2h/g), with h in metres and g = 9.8 m/s², then take the average
= Quãng đường thước rơi h (cm) ở mỗi lần || Distance fallen by the ruler h (cm) each time
= Thời gian phản xạ t (s) ở mỗi lần và giá trị trung bình || Reaction time t (s) each time and the average
# Tách chiết DNA
- Bấm nút {Bước 1} để nghiền mẫu với nước muối || Press {Bước 1} to grind the sample with salt water || b:dnNext
- Bấm nút {Bước 2}, đọc vai trò của chất tẩy rửa || Press {Bước 2} and read the role of the detergent || b:dnNext*2
- Bấm nút {Bước 3} để lọc lấy dịch || Press {Bước 3} to filter off the liquid || b:dnNext*3
- Bấm nút {Bước 4}, quan sát chất kết tủa || Press {Bước 4} and observe the precipitate || b:dnNext*4
- Bấm vào bộ tách chiết, đổi {Mẫu} và làm lại để so sánh || Select the kit, change {Mẫu} and repeat to compare || p:dna.src
= Màu, hình dạng của chất kết tủa thu được || Colour and shape of the precipitate obtained
= Vai trò của nước muối, chất tẩy rửa và cồn lạnh || Roles of the salt water, detergent and cold alcohol
# Ước tính kích thước quần thể, chỉ số Shannon
- Bấm nút {Đặt 10 ô ngẫu nhiên và đếm}, đọc số cá thể từng loài || Press {Đặt 10 ô ngẫu nhiên và đếm} and read the count for each species || b:fqGo
- Tính mật độ trung bình và ước tính số cá thể trên cả khu đất || Calculate the mean density and estimate the number of individuals in the whole area
- Bấm vào khu đất, đổi {Số ô tiêu chuẩn} thành 20 ô rồi đếm lại || Select the field, change {Số ô tiêu chuẩn} to 20 and count again || p:field.q&b:fqGo*2
- So sánh ước tính khi dùng 10 ô và 20 ô || Compare the estimates from 10 and 20 quadrats
= Số cá thể đếm được của từng loài || Number of individuals counted for each species
= Mật độ (cây/m²) và kích thước quần thể ước tính trên 600 m² || Density (plants/m²) and estimated population size in 600 m²
= Chỉ số đa dạng Shannon H của quần xã || Shannon diversity index H of the community
# Bắt – đánh dấu – thả – bắt lại
- Bấm nút {1. Bắt 60 con, đánh dấu, thả lại} || Press {1. Bắt 60 con, đánh dấu, thả lại} || b:pdA
- Bấm nút {2. Bắt lần hai 60 con}, đếm số cá có đánh dấu || Press {2. Bắt lần hai 60 con} and count the marked fish || b:pdB
- Tính kích thước quần thể N = M.C/R || Calculate the population size N = M.C/R
- Bấm vào ao, đổi {Số cá bắt lần 1} hoặc {Số cá bắt lần 2}, làm lại và so sánh || Select the pond, change {Số cá bắt lần 1} or {Số cá bắt lần 2}, repeat and compare || p:pond.M,p:pond.C
= Số cá đánh dấu M, số cá bắt lần hai C, số cá có đánh dấu bắt lại R || Fish marked M, fish in the second catch C, marked fish recaptured R
= Kích thước quần thể ước tính N (con) || Estimated population size N
# Vai trò của enzyme amylase trong nước bọt
- Đọc điều kiện của từng ống nghiệm trong bảng, xác định ống đối chứng || Read the condition of each tube in the table and identify the control
- Bấm {Ủ ở bể ổn nhiệt 30 phút}, chờ đủ thời gian || Press {Ủ ở bể ổn nhiệt 30 phút} and wait || b:dgRun
- Bấm {Thử bằng iodine}, đọc màu ở từng ống || Press {Thử bằng iodine} and read the colour in each tube || b:dgIot
- Bấm {Thử bằng Benedict}, đọc màu ở từng ống || Press {Thử bằng Benedict} and read the colour in each tube || b:dgBen
- Kết luận về điều kiện hoạt động của amylase || Draw a conclusion about the conditions amylase needs
= Màu của từng ống khi thử iodine và khi thử Benedict || Colour of each tube with iodine and with Benedict's solution
= Phần trăm tinh bột còn lại (%) ở từng ống || Percentage of starch remaining (%) in each tube
= Ống nào có tinh bột bị phân giải || Which tube had its starch broken down
# Tiêu hóa protein bằng pepsin ở dạ dày
- Đọc điều kiện của từng ống nghiệm: pH, nhiệt độ, trạng thái của enzyme || Read the condition of each tube: pH, temperature and state of the enzyme
- Bấm {Ủ ở bể ổn nhiệt 30 phút}, chờ đủ thời gian || Press {Ủ ở bể ổn nhiệt 30 phút} and wait || b:dgRun
- Quan sát độ trong của dịch và miếng lòng trắng trứng ở từng ống || Observe how clear the liquid is and the piece of egg white in each tube
- So sánh các ống, kết luận về điều kiện hoạt động của pepsin || Compare the tubes and draw a conclusion about the conditions pepsin needs
= Phần trăm protein còn lại (%) ở từng ống sau 30 phút || Percentage of protein remaining (%) in each tube after 30 minutes
= pH của từng ống và ống có protein bị phân giải nhiều nhất || pH of each tube and the tube with the most protein digested
# Tiêu hóa lipid: vai trò của lipase và muối mật
- Đọc điều kiện của từng ống nghiệm, chú ý ống không có muối mật và ống không có enzyme || Read the condition of each tube, noting the ones without bile salts and without enzyme
- Bấm {Ủ ở bể ổn nhiệt 30 phút}, chờ đủ thời gian || Press {Ủ ở bể ổn nhiệt 30 phút} and wait || b:dgRun
- Bấm {Thử phenolphthalein}, đọc màu ở từng ống || Press {Thử phenolphthalein} and read the colour in each tube || b:dgPhe
- So sánh các ống, nêu vai trò của lipase và muối mật || Compare the tubes and state the roles of lipase and bile salts
= Màu phenolphthalein ở từng ống sau khi ủ || Phenolphthalein colour in each tube after incubation
= Phần trăm lipid còn lại (%) và pH ở từng ống || Percentage of lipid remaining (%) and pH in each tube
# Phân tích nước tiểu bằng que thử
- Bấm {Nhúng que thử, đọc sau 60 giây} || Press {Nhúng que thử, đọc sau 60 giây} || b:urGo
- Đọc các thông số của ba mẫu, so sánh với cột giá trị bình thường || Read the values for the three samples and compare with the normal values
- Bấm vào một que thử, đổi {Mẫu nước tiểu} và đọc lại || Select a test strip, change {Mẫu nước tiểu} and read again || p:urine.who
- Đánh dấu thông số bất thường ở từng mẫu, nêu cơ quan có thể liên quan || Mark the abnormal values in each sample and name the organ that may be involved
= Glucose, protein, thể ketone, hồng cầu, bạch cầu, nitrit: âm tính hay dương tính || Glucose, protein, ketones, red cells, white cells, nitrite: negative or positive
= pH và tỉ trọng của từng mẫu nước tiểu || pH and specific gravity of each urine sample
= Thông số nằm ngoài giá trị bình thường ở từng mẫu || Values outside the normal range in each sample
# Xác định nhóm máu ABO, Rh
- Bấm {Nhỏ huyết thanh, trộn đều} để thử 4 mẫu máu với anti-A, anti-B, anti-D || Press {Nhỏ huyết thanh, trộn đều} to test the 4 blood samples with anti-A, anti-B and anti-D || b:aboGo
- Quan sát từng giọt máu: ngưng kết hay không ngưng kết || Observe each drop: agglutinated or not
- Suy ra nhóm máu ABO và Rh của từng mẫu || Work out the ABO and Rh group of each sample
- Bấm vào một bộ thử, đổi {Mẫu máu} và xác định thêm || Select a kit, change {Mẫu máu} and identify another sample || p:abo.b
= Ngưng kết hay không ngưng kết với anti-A, anti-B, anti-D ở từng mẫu || Agglutination or not with anti-A, anti-B and anti-D for each sample
= Nhóm máu ABO, Rh của từng mẫu || ABO and Rh group of each sample
# Nuôi cấy mô: tỉ lệ auxin/cytokinin
- Đọc loại mẫu cấy và tỉ lệ hormone của 4 bình || Read the explant and hormone ratio of the 4 flasks
- Bấm {Bắt đầu nuôi cấy (42 ngày)}, theo dõi các bình || Press {Bắt đầu nuôi cấy (42 ngày)} and follow the flasks || b:tcGo
- Khi đủ 42 ngày, đọc kích thước mô sẹo, số chồi, số rễ ở từng bình || At day 42, read the callus size, number of shoots and number of roots in each flask
- Bấm vào một bình, đổi {Mẫu cấy} hoặc {Hormone} và nuôi lại để so sánh || Select a flask, change {Mẫu cấy} or {Hormone} and culture again to compare || p:tissue.ex,p:tissue.horm
= Kích thước mô sẹo (mm), số chồi, số rễ ở từng bình || Callus size (mm), number of shoots and roots in each flask
= Tỉ lệ hormone tạo nhiều rễ, tạo nhiều chồi, tạo mô sẹo || Hormone ratio giving mostly roots, mostly shoots, or callus
# Vô trùng trong nuôi cấy mô
- So sánh hai bình: một bình được khử trùng, một bình không khử trùng || Compare the two flasks: one sterilised, one not
- Bấm {Bắt đầu nuôi cấy (42 ngày)}, theo dõi hai bình || Press {Bắt đầu nuôi cấy (42 ngày)} and follow both flasks || b:tcGo
- Đọc tình trạng và số chồi của từng bình || Read the condition and number of shoots of each flask
- Nêu các bước vô trùng cần làm khi nuôi cấy mô || List the sterile steps needed in tissue culture
= Tình trạng của từng bình: phát triển hay bị nhiễm || Condition of each flask: growing or contaminated
= Số chồi của từng bình sau 42 ngày || Number of shoots in each flask after 42 days
# Nhân bản DNA bằng PCR và điện di kiểm tra
- Đọc số chu kì, nhiệt độ gắn mồi và thành phần phản ứng || Note the number of cycles, annealing temperature and reaction mix
- Bấm {Chạy PCR}, chờ máy chạy đủ số chu kì || Press {Chạy PCR} and wait for all cycles || b:pcrGo
- Bấm {Chạy điện di 30 phút}, so sánh vạch của giếng mẫu với thang chuẩn || Press {Chạy điện di 30 phút} and compare the sample band with the ladder || b:gelGo
- Bấm vào máy PCR, đổi {Hỗn hợp phản ứng} (thiếu một thành phần) rồi chạy lại || Select the PCR machine, change {Hỗn hợp phản ứng} (one component missing) and run again || p:pcr.mix&b:pcrGo*2
- Giải thích vai trò của giếng đối chứng âm || Explain the purpose of the negative control lane
= Số bản sao DNA sau các chu kì PCR || Number of DNA copies after the PCR cycles
= Vị trí vạch của giếng mẫu so với thang chuẩn (bp) || Position of the sample band against the ladder (bp)
= Giếng đối chứng âm có vạch hay không || Whether the negative control lane shows a band
# Ảnh hưởng của nhiệt độ gắn mồi trong PCR
- Nhiệt độ gắn mồi đang là 45 °C: bấm {Chạy PCR} rồi {Chạy điện di 30 phút} || The annealing temperature is 45 °C: press {Chạy PCR}, then {Chạy điện di 30 phút} || b:pcrGo&b:gelGo
- Ghi số vạch và vị trí các vạch trên gel || Note the number and position of the bands on the gel
- Bấm vào máy PCR, đổi {Nhiệt độ gắn mồi} thành 58 °C, chạy PCR và điện di lại || Select the PCR machine, set {Nhiệt độ gắn mồi} to 58 °C and run PCR and electrophoresis again || p:pcr.ta&b:gelGo*2
- Làm lại ở 70 °C và so sánh ba kết quả || Repeat at 70 °C and compare the three results || b:gelGo*3
= Số vạch và kích thước vạch (bp) trên gel ở mỗi nhiệt độ gắn mồi || Number and size (bp) of bands at each annealing temperature
= Nhiệt độ cho đúng một vạch đặc hiệu || Temperature giving a single specific band
# Quan sát khí khổng
- Quan sát biểu bì mặt dưới lá, đếm số khí khổng trong vi trường, bấm {Ghi số đo} || Observe the lower epidermis, count the stomata in the field of view, press {Ghi số đo} || b:kkRec
- Bấm vào kính hiển vi, đổi {Biểu bì} sang mặt trên lá và ghi số đo || Select the microscope, change {Biểu bì} to the upper surface and record || p:stoma.side&b:kkRec*2
- Đổi {Điều kiện} sang để trong tối hoặc nhỏ NaCl 5 %, quan sát khe khí khổng và ghi số đo || Change {Điều kiện} to darkness or 5 % NaCl, observe the stomatal pore and record || p:stoma.cond&b:kkRec*3
- Đổi {Loại lá} và so sánh || Change {Loại lá} and compare || p:stoma.leaf
= Số khí khổng trong vi trường và diện tích vi trường (mm²) || Number of stomata in the field and field area (mm²)
= Mật độ khí khổng (khí khổng/mm²) ở mặt trên, mặt dưới lá || Stomatal density (stomata/mm²) on the upper and lower surfaces
= Trạng thái khí khổng (mở, đóng) ở mỗi điều kiện || State of the stomata (open or closed) under each condition
`);
