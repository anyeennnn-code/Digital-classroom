/* ===== Quy trình của các bài Vật lí dựng sẵn: cách thực hiện và kết quả cần ghi nhận (LABFLOW.quyTrinh, cách viết ghi ở labcore/flow.js) =====
   Tên bài đúng như danh mục. Chữ trong { } là nhãn nút, thông số trên trang (kiểm thử t_quytrinh.js kiểm tra nhãn có thật). Không nêu đáp án. */
if(window.LABFLOW) LABFLOW.quyTrinh('ly',`
# Mạch nối tiếp: đo I và U
- Quan sát mạch: ampe kế mắc nối tiếp, vôn kế mắc song song với điện trở 20 Ω, công tắc đang đóng || Look at the circuit: the ammeter is in series, the voltmeter is in parallel with the 20 Ω resistor, the switch is closed
- Đọc số chỉ ampe kế, vôn kế rồi bấm {Ghi số đo} || Read the ammeter and voltmeter, then press {Ghi số đo} || r>=1
- Bấm vào nguồn, đổi {Hiệu điện thế} của nguồn, không quá 18 V || Select the power supply and change its {Hiệu điện thế}, no higher than 18 V || p:dcsrc.E
- Ghi số đo ở ít nhất 3 giá trị hiệu điện thế khác nhau || Record readings for at least 3 different voltages || r>=3
- Đo tiếp điện trở 10 Ω: mở công tắc, bấm {Lắp thêm thiết bị}, chuyển hai dây của vôn kế sang hai đầu điện trở 10 Ω, đặt lại nguồn đúng bằng một giá trị hiệu điện thế đã đo ở bước 4, đóng công tắc và đọc số chỉ || Measure the 10 Ω resistor: open the switch, press {Lắp thêm thiết bị}, move both voltmeter leads to the 10 Ω resistor, set the supply back to exactly one of the voltages used in step 4, close the switch and read the meter || w
= Cường độ dòng điện I của mạch (A hoặc mA): số chỉ ampe kế || Current I in the circuit (A or mA): ammeter reading
= Hiệu điện thế U hai đầu từng điện trở (V): số chỉ vôn kế || Voltage U across each resistor (V): voltmeter reading
= So sánh tổng hiệu điện thế hai đầu các điện trở với hiệu điện thế của nguồn || Compare the sum of the voltages across the resistors with the supply voltage
# Hai bóng đèn mắc song song
- Quan sát mạch: hai bóng đèn mắc song song, ampe kế đo cường độ dòng điện mạch chính || Look at the circuit: the two bulbs are in parallel, the ammeter measures the main current
- Đọc số chỉ ampe kế khi cả hai đèn sáng, bấm {Ghi số đo} || Read the ammeter while both bulbs are lit, press {Ghi số đo} || r>=1
- Bấm vào nguồn, giảm {Hiệu điện thế}; quan sát độ sáng hai đèn và ghi số đo ở mỗi lần đổi || Select the supply and lower its {Hiệu điện thế}; watch both bulbs and record a reading each time || p:dcsrc.E&r>=3
- Đo mạch rẽ: mở công tắc, bấm {Lắp thêm thiết bị}, mắc thêm một ampe kế nối tiếp với một bóng đèn và một vôn kế song song với bóng đèn đó || Measure one branch: open the switch, press {Lắp thêm thiết bị}, add an ammeter in series with one bulb and a voltmeter in parallel with it || w
- Làm tương tự với bóng đèn còn lại, giữ nguyên hiệu điện thế của nguồn || Do the same for the other bulb, keeping the supply voltage unchanged
= Cường độ dòng điện mạch chính I và mạch rẽ I₁, I₂ (A): số chỉ ampe kế || Main current I and branch currents I₁, I₂ (A): ammeter readings
= Hiệu điện thế U hai đầu mỗi bóng đèn (V): số chỉ vôn kế || Voltage U across each bulb (V): voltmeter reading
= Độ sáng của hai đèn khi đổi hiệu điện thế của nguồn || Brightness of both bulbs as the supply voltage changes
# Biến trở điều chỉnh độ sáng đèn
- Đọc số chỉ vôn kế, quan sát độ sáng của đèn, bấm {Ghi số đo} || Read the voltmeter, observe the bulb, press {Ghi số đo} || r>=1
- Bấm vào biến trở, kéo {Vị trí con chạy} sang vị trí khác || Select the rheostat and move the slider ({Vị trí con chạy}) || p:rheo.pos
- Ghi số đo ở ít nhất 4 vị trí con chạy, từ điện trở nhỏ đến điện trở lớn || Record readings for at least 4 slider positions, from low to high resistance || r>=4
- Đo thêm cường độ dòng điện: bấm {Lắp thêm thiết bị}, mắc ampe kế nối tiếp với đèn || To measure the current too: press {Lắp thêm thiết bị} and connect an ammeter in series with the bulb || w
= Hiệu điện thế U hai đầu đèn (V): số chỉ vôn kế || Voltage U across the bulb (V): voltmeter reading
= Cường độ dòng điện I qua đèn (A), khi đã mắc thêm ampe kế || Current I through the bulb (A), once an ammeter is added
= Độ sáng của đèn ở mỗi vị trí con chạy || Brightness of the bulb at each slider position
# Thấu kính hội tụ tạo ảnh thật
- Kéo màn ảnh dọc theo giá quang học tới khi ảnh rõ nét || Drag the screen along the optical bench until the image is sharp || m:screen
- Đọc d, d′ trên thước rồi bấm {Ghi d, d′ khi ảnh rõ nét} || Read d and d′ on the scale, then press {Ghi d, d′ khi ảnh rõ nét} || r>=1
- Kéo thấu kính tới vị trí khác, dịch màn cho ảnh rõ nét trở lại rồi ghi; làm ít nhất 3 lần || Move the lens, refocus the screen and record; repeat at least 3 times || r>=3
- Thêm cột tính trong sổ để tính tiêu cự f từ 1/f = 1/d + 1/d′ || Add a calculated column to find the focal length f from 1/f = 1/d + 1/d′
= Khoảng cách vật – thấu kính d (cm): đọc trên thước || Object distance d (cm): read on the scale
= Khoảng cách ảnh – thấu kính d′ (cm): đọc trên thước khi ảnh rõ nét || Image distance d′ (cm): read on the scale when the image is sharp
= Tính chất của ảnh: chiều và độ lớn so với vật; tiêu cự f (cm) tính được || Nature of the image: orientation and size compared with the object; calculated focal length f (cm)
# Thấu kính phân kì tạo ảnh ảo
- Quan sát đường đi của tia sáng và ảnh của vật AB qua thấu kính phân kì || Observe the rays and the image of object AB formed by the diverging lens
- Kéo thấu kính lại gần rồi ra xa vật, đọc khoảng cách d ở khung kết quả || Drag the lens closer to and farther from the object, reading the distance d in the results panel || m:lensD,m:obj
- Bấm vào thấu kính, đổi {Tiêu cự |f|} và quan sát lại || Select the lens, change {Tiêu cự |f|} and observe again || p:lensD.f
= Khoảng cách vật – thấu kính d (cm) ở mỗi lần quan sát || Object distance d (cm) for each observation
= Tính chất của ảnh ở mỗi vị trí: ảnh thật hay ảo, cùng chiều hay ngược chiều, lớn hơn hay nhỏ hơn vật || Nature of the image at each position: real or virtual, upright or inverted, larger or smaller than the object
# Đo suất điện động và điện trở trong của pin
- Đọc số chỉ ampe kế, vôn kế khi công tắc đóng, bấm {Ghi số đo} || With the switch closed, read the ammeter and voltmeter, press {Ghi số đo} || r>=1
- Bấm vào biến trở, đổi {Vị trí con chạy} để thay đổi điện trở mạch ngoài || Select the rheostat and change {Vị trí con chạy} to vary the external resistance || p:rheo.pos
- Ghi số đo ở ít nhất 5 vị trí con chạy || Record readings at 5 or more slider positions || r>=5
- Trong sổ thí nghiệm, vẽ đồ thị U theo I và khớp đường thẳng || In the notebook, plot U against I and fit a straight line
- Suy ra suất điện động E từ giao điểm với trục U, điện trở trong r từ độ dốc của đường thẳng || Find the EMF E from the U-intercept and the internal resistance r from the slope of the line
= Hiệu điện thế U giữa hai cực của pin (V): số chỉ vôn kế || Terminal voltage U (V): voltmeter reading
= Cường độ dòng điện I (A hoặc mA): số chỉ ampe kế || Current I (A or mA): ammeter reading
= Suất điện động E (V) và điện trở trong r (Ω) suy ra từ đồ thị || EMF E (V) and internal resistance r (Ω) found from the graph
# Đo suất điện động và điện trở trong của pin bằng cảm biến
- Đọc số chỉ hai cảm biến khi công tắc đóng, bấm {Ghi số đo} || With the switch closed, read both sensors, press {Ghi số đo} || r>=1
- Bấm vào biến trở, đổi {Vị trí con chạy} để thay đổi điện trở mạch ngoài || Select the rheostat and change {Vị trí con chạy} to vary the external resistance || p:rheo.pos
- Ghi số đo ở ít nhất 5 vị trí con chạy || Record readings at 5 or more slider positions || r>=5
- Trong sổ thí nghiệm, vẽ đồ thị U theo I và khớp đường thẳng || In the notebook, plot U against I and fit a straight line
- Suy ra suất điện động E từ giao điểm với trục U, điện trở trong r từ độ dốc của đường thẳng || Find the EMF E from the U-intercept and the internal resistance r from the slope of the line
= Hiệu điện thế U giữa hai cực của pin (V): số chỉ cảm biến điện thế || Terminal voltage U (V): voltage sensor reading
= Cường độ dòng điện I (A hoặc mA): số chỉ cảm biến dòng điện || Current I (A or mA): current sensor reading
= Suất điện động E (V) và điện trở trong r (Ω) suy ra từ đồ thị || EMF E (V) and internal resistance r (Ω) found from the graph
# Đường đặc trưng I – U của đèn sợi đốt
- Đọc số chỉ ampe kế, vôn kế, bấm {Ghi số đo} || Read the ammeter and voltmeter, press {Ghi số đo} || r>=1
- Bấm vào nguồn, tăng dần {Hiệu điện thế} từ 0 V đến 6 V, mỗi lần khoảng 1 V || Select the supply and raise its {Hiệu điện thế} from 0 V to 6 V in steps of about 1 V || p:dcsrc.E
- Ghi số đo ở ít nhất 6 giá trị hiệu điện thế || Record readings for at least 6 voltages || r>=6
- Trong sổ thí nghiệm, vẽ đồ thị I theo U và nhận xét dạng đường đặc trưng || In the notebook, plot I against U and describe the shape of the curve
= Hiệu điện thế U hai đầu đèn (V): số chỉ vôn kế || Voltage U across the bulb (V): voltmeter reading
= Cường độ dòng điện I qua đèn (A hoặc mA): số chỉ ampe kế || Current I through the bulb (A or mA): ammeter reading
= Dạng của đường đặc trưng I – U: đường thẳng hay đường cong || Shape of the I–U characteristic: straight or curved
# Đường đặc trưng I – U của diode
- Đọc số chỉ ampe kế, vôn kế khi diode mắc thuận, bấm {Ghi số đo} || With the diode forward biased, read the ammeter and voltmeter, press {Ghi số đo} || r>=1
- Bấm vào nguồn, tăng dần {Hiệu điện thế} từ 0 V tới khoảng 6 V, chia nhỏ khoảng đo khi dòng điện bắt đầu tăng nhanh; muốn đo cao hơn thì đổi {Thang đo} của ampe kế, vôn kế trước || Select the supply and raise its {Hiệu điện thế} from 0 V to about 6 V, using smaller steps once the current starts to rise quickly; to go higher, change the {Thang đo} of the ammeter and voltmeter first || p:dcsrc.E
- Ghi số đo ở ít nhất 6 giá trị hiệu điện thế || Record readings for at least 6 voltages || r>=6
- Đo chiều nghịch: bấm {Lắp thêm thiết bị}, nối lại dây để đảo hai cực của diode rồi ghi số đo || Measure in reverse: press {Lắp thêm thiết bị}, rewire to swap the diode terminals and record readings || w
- Trong sổ thí nghiệm, vẽ đồ thị I theo U || In the notebook, plot I against U
= Hiệu điện thế U hai đầu diode (V): số chỉ vôn kế || Voltage U across the diode (V): voltmeter reading
= Cường độ dòng điện I qua diode (mA): số chỉ ampe kế, theo chiều thuận và chiều nghịch || Current I through the diode (mA): ammeter reading, forward and reverse
= Hiệu điện thế mà từ đó dòng điện thuận tăng nhanh (V) || Voltage above which the forward current rises quickly (V)
# Điện trở nhiệt và quang trở trong mạch
- Đọc số chỉ hai ampe kế (ampe kế 1 đo dòng điện qua điện trở nhiệt, ampe kế 2 qua quang trở), bấm {Ghi số đo} || Read both ammeters (ammeter 1 is for the thermistor, ammeter 2 for the LDR), press {Ghi số đo} || r>=1
- Bấm vào điện trở nhiệt, đổi {Nhiệt độ}, chép nhiệt độ vào vở và bấm {Ghi số đo}; đo ở ít nhất 4 nhiệt độ, chỉ tăng tới khoảng 70 °C || Select the thermistor, change {Nhiệt độ}, write down the temperature and press {Ghi số đo}; use at least 4 temperatures, no higher than about 70 °C || p:therm.T&r>=4
- Bấm vào quang trở, đổi {Độ rọi}, chép độ rọi vào vở và bấm {Ghi số đo}; đo ở ít nhất 4 độ rọi, chỉ tăng tới khoảng 3 000 lux; muốn đo cao hơn thì đổi {Thang đo} của ampe kế trước || Select the LDR, change {Độ rọi}, write down the light level and press {Ghi số đo}; use at least 4 light levels, no higher than about 3 000 lux; to go higher, change the {Thang đo} of the ammeter first || p:ldr.lux&r>=8
- Tính điện trở R = U/I với hiệu điện thế của pin là 9 V || Calculate R = U/I using the 9 V battery voltage
= Nhiệt độ t (°C) và cường độ dòng điện qua điện trở nhiệt (mA) || Temperature t (°C) and current through the thermistor (mA)
= Độ rọi (lux) và cường độ dòng điện qua quang trở (mA) || Illuminance (lux) and current through the LDR (mA)
= Điện trở tính được (kΩ) và chiều thay đổi của nó khi nhiệt độ, độ rọi tăng || Calculated resistance (kΩ) and how it changes as temperature and light level increase
# Mạch RLC nối tiếp, cộng hưởng
- Đọc số chỉ ampe kế ở tần số 50 Hz, quan sát hai đường trên dao động kí || Read the ammeter at 50 Hz and look at both traces on the oscilloscope
- Bấm vào nguồn xoay chiều, đổi {Tần số}, đọc số chỉ ampe kế ở ít nhất 6 tần số, lấy các tần số sát nhau hơn ở quanh 50 Hz || Select the AC source, change {Tần số} and read the ammeter at 6 or more frequencies, closer together around 50 Hz || p:acsrc.f
- Bấm {Quét tần số 10 Hz – 3 kHz} để vẽ đường I theo f || Press {Quét tần số 10 Hz – 3 kHz} to plot I against f || b:xcSweep
- Bấm vào tụ điện hoặc cuộn cảm, đổi {Điện dung} hoặc {Độ tự cảm} rồi quét lại || Select the capacitor or inductor, change {Điện dung} or {Độ tự cảm} and sweep again || p:cap.C,p:ind.L
= Tần số f của nguồn (Hz) và cường độ dòng điện hiệu dụng I (A): số chỉ ampe kế || Source frequency f (Hz) and RMS current I (A): ammeter reading
= Tần số cộng hưởng f₀ (Hz): tần số mà I lớn nhất || Resonant frequency f₀ (Hz): the frequency at which I is greatest
= Độ lệch pha giữa hai tín hiệu trên dao động kí (°) || Phase difference between the two oscilloscope signals (°)
# Máy biến áp
- Đọc số chỉ vôn kế ở cuộn sơ cấp U₁ và ở cuộn thứ cấp U₂ || Read the voltmeters on the primary coil U₁ and the secondary coil U₂
- Bấm vào máy biến áp, đổi {Số vòng thứ cấp N₂}, đọc lại U₁, U₂ || Select the transformer, change {Số vòng thứ cấp N₂} and read U₁, U₂ again || p:xfmr.N2
- Đổi {Số vòng sơ cấp N₁}, đọc lại U₁, U₂; đổi thang đo nếu vôn kế quá thang || Change {Số vòng sơ cấp N₁} and read U₁, U₂ again; change the range if a meter is over scale || p:xfmr.N1
- Lập bảng, so sánh tỉ số U₂/U₁ với N₂/N₁ || Make a table and compare U₂/U₁ with N₂/N₁
= Số vòng dây N₁, N₂ || Numbers of turns N₁, N₂
= Điện áp hiệu dụng U₁, U₂ (V): số chỉ hai vôn kế || RMS voltages U₁, U₂ (V): readings of the two voltmeters
= Tỉ số U₂/U₁ và N₂/N₁ ở mỗi lần đo || Ratios U₂/U₁ and N₂/N₁ for each measurement
# Chỉnh lưu nửa chu kì
- Quan sát trên dao động kí điện áp của nguồn và điện áp hai đầu điện trở tải || On the oscilloscope, compare the source voltage with the voltage across the load resistor
- Đọc số chỉ vôn kế ở chế độ đo một chiều || Read the voltmeter in DC mode
- Bấm vào nguồn xoay chiều, đổi {Điện áp hiệu dụng} và đọc lại || Select the AC source, change {Điện áp hiệu dụng} and read again || p:acsrc.U
- Vẽ lại dạng điện áp vào và điện áp ra trong hai chu kì || Sketch the input and output waveforms for two periods
= Dạng điện áp ra so với điện áp vào: phần nào của mỗi chu kì còn lại || Output waveform compared with the input: which part of each period remains
= Điện áp trung bình hai đầu điện trở tải (V): số chỉ vôn kế một chiều || Average voltage across the load (V): DC voltmeter reading
# Chỉnh lưu cả chu kì bằng cầu diode
- Quan sát trên dao động kí: kênh 1 nối với điện trở tải (điện áp ra), kênh 2 nối với hai cực nguồn xoay chiều (điện áp vào) || Watch the oscilloscope: channel 1 is across the load resistor (output voltage), channel 2 is across the AC source (input voltage)
- Bấm vào nguồn xoay chiều, đổi {Tần số} hoặc {Điện áp hiệu dụng} rồi quan sát lại || Select the AC source, change {Tần số} or {Điện áp hiệu dụng} and observe again || p:acsrc.f,p:acsrc.U
- Vẽ lại dạng điện áp vào và điện áp ra trong hai chu kì || Sketch the input and output waveforms for two periods
- So sánh với bài Chỉnh lưu nửa chu kì || Compare with the half-wave rectification experiment
= Dạng điện áp ra: số nửa chu kì có điện áp trong mỗi chu kì của nguồn || Output waveform: number of half-cycles with voltage in each source period
= Biên độ điện áp vào, điện áp ra (V): đọc trên dao động kí || Peak input and output voltages (V): read on the oscilloscope
# Đo tốc độ và gia tốc bằng cổng quang điện
- Đọc {Góc nghiêng} của máng, khối lượng xe; bề rộng cờ chắn d = 1,0 cm || Note the track angle ({Góc nghiêng}) and cart mass; the flag width is d = 1.0 cm
- Bấm {Thả xe} để xe chạy qua hai cổng quang điện || Press {Thả xe} so the cart runs through both light gates || b:coGo
- Bấm {Ghi lần đo}; đặt lại xe và đo ít nhất 3 lần || Press {Ghi lần đo}; reset the cart and measure at least 3 times || r>=3
- Bấm vào máng, đổi {Góc nghiêng} và đo lại || Select the track, change {Góc nghiêng} and measure again || p:track.ang
- Thêm cột tính v₁ = d/Δt₁, v₂ = d/Δt₂, a = (v₂ − v₁)/t₁₂ || Add calculated columns v₁ = d/Δt₁, v₂ = d/Δt₂, a = (v₂ − v₁)/t₁₂
= Thời gian cờ chắn đi qua từng cổng Δt₁, Δt₂ (s): đồng hồ đo thời gian || Time for the flag to pass each gate Δt₁, Δt₂ (s): timer
= Thời gian xe đi từ cổng 1 đến cổng 2, t₁₂ (s) || Time from gate 1 to gate 2, t₁₂ (s)
= Tốc độ v₁, v₂ (m/s) và gia tốc a (m/s²) tính được || Calculated speeds v₁, v₂ (m/s) and acceleration a (m/s²)
# Định luật II Newton: a theo F
- Đọc khối lượng xe và khối lượng quả nặng treo; máng nằm ngang || Note the cart mass and the hanging mass; the track is level
- Bấm {Thả xe} rồi bấm {Ghi lần đo} || Press {Thả xe}, then {Ghi lần đo} || r>=1
- Giữ nguyên xe, bấm vào quả nặng treo, đổi {Khối lượng} và đo ở ít nhất 4 giá trị || Keep the cart, select the hanging mass, change {Khối lượng} and measure for at least 4 values || p:hang.m&r>=4
- Giữ nguyên quả nặng, bấm vào xe, đổi {Khối lượng} của xe và đo lại || Keep the hanging mass, select the cart, change its {Khối lượng} and measure again || p:cart.m
- Thêm cột tính gia tốc a, lực kéo F = m₂.g của quả nặng treo m₂ và khối lượng của hệ M = m₁ + m₂ (m₁ là khối lượng xe); vẽ đồ thị a theo F/M || Add columns for the acceleration a, the pull F = m₂.g of the hanging mass m₂ and the mass of the system M = m₁ + m₂ (m₁ is the cart mass); plot a against F/M
= Khối lượng xe m₁, khối lượng quả nặng m₂ và khối lượng của hệ M = m₁ + m₂ (g) || Cart mass m₁, hanging mass m₂ and mass of the system M = m₁ + m₂ (g)
= Thời gian Δt₁, Δt₂, t₁₂ (s): đồng hồ đo thời gian || Times Δt₁, Δt₂, t₁₂ (s): timer
= Gia tốc a (m/s²) ứng với mỗi lực kéo F (N) và mỗi khối lượng M của hệ || Acceleration a (m/s²) for each pull F (N) and each system mass M
# Va chạm hai xe, bảo toàn động lượng
- Đọc khối lượng hai xe: xe 1 đang được đẩy về phía xe 2 đứng yên || Note both cart masses: cart 1 is pushed towards cart 2, which is at rest
- Bấm {Thả xe}, chờ hai xe va chạm, đọc vận tốc trước và sau va chạm || Press {Thả xe}, wait for the collision, read the velocities before and after || b:coGo
- Bấm vào từng xe, đổi {Đầu xe} sang băng dính để có va chạm mềm rồi thả lại || Select each cart, change {Đầu xe} to sticky tape for a perfectly inelastic collision and release again || p:cart.bump
- Đổi {Khối lượng} hoặc {Vận tốc đẩy ban đầu} của xe và đo lại || Change {Khối lượng} or {Vận tốc đẩy ban đầu} of a cart and measure again || p:cart.m,p:cart.v0
- Tính tổng động lượng, tổng động năng trước và sau va chạm || Calculate the total momentum and total kinetic energy before and after the collision
= Khối lượng m₁, m₂ (g) || Masses m₁, m₂ (g)
= Vận tốc trước va chạm v₁, v₂ và sau va chạm v₁′, v₂′ (m/s), có dấu theo chiều chuyển động || Velocities before (v₁, v₂) and after (v₁′, v₂′) the collision (m/s), signed by direction
= Tổng động lượng (kg.m/s) và tổng động năng (J) trước, sau va chạm || Total momentum (kg.m/s) and total kinetic energy (J) before and after
# Đo gia tốc rơi tự do
= Khoảng cách h (m) từ điểm thả bi đến cổng quang điện 2: đọc trên thước mét || Distance h (m) from the release point to light gate 2: read on the metre rule
= Thời gian rơi t (s) từ điểm thả đến cổng quang điện 2: đồng hồ đo thời gian || Fall time t (s) from the release point to light gate 2: timer
= Gia tốc rơi tự do g (m/s²) suy ra từ đồ thị h theo t² || Free-fall acceleration g (m/s²) found from the graph of h against t²
# Con lắc lò xo, dao động cưỡng bức
- Bấm nút {Kéo ra 5 cm rồi thả}, quan sát đồ thị li độ theo thời gian || Press {Kéo ra 5 cm rồi thả} and watch the displacement–time graph || l:Kéo ra
- Đọc trên đồ thị thời gian của nhiều dao động, chia cho số dao động để có chu kì T || Read the time for several oscillations on the graph and divide by their number to get the period T
- Bấm vào con lắc, đổi {Khối lượng m} rồi đổi {Độ cứng k}, đo lại T || Select the pendulum, change {Khối lượng m}, then {Độ cứng k}, and measure T again || p:osc.m,p:osc.k
- Đổi {Hệ số lực cản} và quan sát dao động tắt dần || Change {Hệ số lực cản} and observe damped oscillation || p:osc.b
- Bật {Có lực cưỡng bức}, đổi tần số lực cưỡng bức và tìm tần số cho biên độ lớn nhất || Turn on {Có lực cưỡng bức}, vary the driving frequency and find the one giving the largest amplitude || p:osc.drive
= Chu kì T (s): đọc trên đồ thị, ứng với mỗi giá trị m, k || Period T (s): read from the graph for each m and k
= Sự giảm biên độ theo thời gian khi có lực cản || How the amplitude decreases with time when damped
= Biên độ A (cm) theo tần số lực cưỡng bức (Hz); tần số xảy ra cộng hưởng || Amplitude A (cm) against driving frequency (Hz); the resonant frequency
# Đo tốc độ truyền âm bằng ống cộng hưởng
- Đọc {Tần số âm thoa} đang dùng || Note the tuning fork frequency ({Tần số âm thoa})
- Bấm vào ống, tăng dần {Chiều dài cột khí L} tới khi nghe âm to nhất lần thứ nhất, bấm {Ghi L₁} || Select the tube, increase {Chiều dài cột khí L} until the first loudest sound, press {Ghi L₁} || p:tube.L
- Tiếp tục tăng L tới lần âm to nhất kế tiếp, ghi L₂; làm ít nhất 3 lần || Keep increasing L to the next loudest sound and record L₂; repeat at least 3 times || r>=3
- Đổi {Tần số âm thoa} sang 384 Hz, 440 Hz hoặc 512 Hz và đo lại (ở 256 Hz chỉ tìm được L₁ vì ống không đủ dài) || Change the tuning fork frequency ({Tần số âm thoa}) to 384 Hz, 440 Hz or 512 Hz and measure again (at 256 Hz only L₁ can be found because the tube is too short) || p:tube.f
- Tính bước sóng λ = 2(L₂ − L₁) và tốc độ truyền âm v = λ.f || Calculate the wavelength λ = 2(L₂ − L₁) and the speed of sound v = λ.f
= Hai vị trí pít-tông liên tiếp có âm to nhất L₁, L₂ (cm): đọc trên thước || Two consecutive piston positions with the loudest sound L₁, L₂ (cm): read on the scale
= Tần số âm f (Hz) và nhiệt độ không khí (°C) || Sound frequency f (Hz) and air temperature (°C)
= Tốc độ truyền âm v (m/s) tính được || Calculated speed of sound v (m/s)
# Đo cảm ứng từ bằng cân dòng điện
- Đọc cường độ dòng điện I và lực từ F, bấm {Ghi số đo} || Read the current I and the magnetic force F, press {Ghi số đo} || r>=1
- Bấm vào cân dòng điện, đổi {Cường độ dòng điện I} và ghi ở ít nhất 5 giá trị || Select the current balance, change {Cường độ dòng điện I} and record at least 5 values || p:balance.I&r>=5
- Đổi {Chiều dài đoạn dây L} rồi {Góc giữa dây và từ trường θ}, ghi lại lực từ || Change {Chiều dài đoạn dây L}, then {Góc giữa dây và từ trường θ}, and record the force || p:balance.L,p:balance.th
- Vẽ đồ thị F theo I, tính cảm ứng từ B = F/(I.L.sinθ) || Plot F against I and calculate B = F/(I.L.sinθ)
= Cường độ dòng điện I (A): số chỉ ampe kế || Current I (A): ammeter reading
= Lực từ F (mN): số chỉ lực kế điện tử || Magnetic force F (mN): electronic force meter reading
= Chiều dài đoạn dây L (cm), góc θ (°) và cảm ứng từ B (T) tính được || Wire length L (cm), angle θ (°) and calculated field B (T)
# Tạo dòng điện cảm ứng bằng nam châm và cuộn dây
- Dừng dao động của nam châm; quan sát kim điện kế và số đường sức từ qua cuộn dây khi nam châm đứng yên || Stop the magnet's oscillation; watch the galvanometer needle and the number of field lines through the coil while the magnet is at rest || a:osc
- Kéo nam châm lại gần cuộn dây, quan sát kim và số đường sức từ qua cuộn dây || Drag the magnet towards the coil and watch the needle and the number of field lines through the coil || m:magnet
- Kéo nam châm ra xa cuộn dây, quan sát số đường sức từ qua cuộn dây, so sánh chiều lệch của kim || Drag the magnet away, watch the number of field lines through the coil and compare the deflections of the needle || m:magnet*2
- Bấm {Cho dao động qua lại}, quan sát kim và số đường sức từ qua cuộn dây trong vài lần dao động || Press {Cho dao động qua lại} and watch the needle and the number of field lines through the coil over several oscillations || a:osc*2
- Nêu khi nào có dòng điện cảm ứng và cách tạo ra dòng điện đổi chiều || State when there is an induced current and how to produce a current that changes direction
= Kim điện kế lệch hay không, lệch về phía nào ở mỗi trường hợp || Whether the needle deflects, and in which direction, in each case
= Số đường sức từ qua cuộn dây tăng, giảm hay không đổi ở mỗi trường hợp || Whether the number of field lines through the coil increases, decreases or stays the same in each case
= Chuyển động của kim khi nam châm dao động qua lại || Motion of the needle while the magnet oscillates
# Cảm ứng điện từ: nam châm và cuộn dây
- Bấm vào nam châm, dừng dao động; đọc milivôn kế khi nam châm đứng yên || Select the magnet, stop its oscillation and read the millivoltmeter while it is at rest || a:osc
- Kéo nam châm lại gần rồi ra xa cuộn dây, so sánh chiều lệch || Drag the magnet towards the coil, then away from it, and compare the deflections || m:magnet*2
- Kéo nhanh hơn, đổi {Độ mạnh} của nam châm hoặc {Số vòng} của cuộn dây rồi so sánh || Move faster, change the magnet's {Độ mạnh} or the coil's {Số vòng}, and compare || p:magnet.str,p:coil.N
- Dùng định luật Lenz giải thích chiều dòng điện, định luật Faraday giải thích độ lớn || Use Lenz's law to explain the direction of the current and Faraday's law to explain its size
= Chiều lệch của kim ở mỗi trường hợp || Direction of the needle deflection in each case
= Suất điện động cảm ứng lớn nhất (mV): số chỉ milivôn kế || Largest induced EMF (mV): millivoltmeter reading
= Các yếu tố làm suất điện động cảm ứng lớn hơn || Factors that make the induced EMF larger
# Đo nhiệt dung riêng của nước
- Đọc khối lượng nước, nhiệt độ ban đầu, bấm {Ghi số đo} || Read the mass of water and its initial temperature, press {Ghi số đo} || r>=1
- Bấm {Bật dây đun}; chọn {Tua ×20} để rút ngắn thời gian chờ || Press {Bật dây đun}; choose {Tua ×20} to shorten the wait || b:nhOn
- Cứ nhiệt độ tăng khoảng 3 °C thì ghi số đo một lần, ít nhất 5 lần || Record a reading for every rise of about 3 °C, at least 5 times || r>=5
- Vẽ đồ thị nhiệt độ theo điện năng Q; tính c = (Q/Δt − C)/m, với C = 60 J/K là nhiệt dung của bình || Plot temperature against electrical energy Q; calculate c = (Q/Δt − C)/m, where C = 60 J/K is the heat capacity of the container
= Khối lượng nước m (g): số chỉ cân || Mass of water m (g): balance reading
= Nhiệt độ của nước (°C) theo thời gian (s): nhiệt kế và đồng hồ || Water temperature (°C) against time (s): thermometer and clock
= Điện năng cung cấp Q (J): số chỉ jun kế; nhiệt dung riêng c (J/(kg.K)) tính được || Energy supplied Q (J): joulemeter reading; calculated specific heat c (J/(kg.K))
# Đo nhiệt nóng chảy riêng của nước đá
- Đọc khối lượng chất lỏng trên cân, nhiệt độ và số chỉ jun kế, bấm {Ghi số đo} || Read the liquid mass, temperature and joulemeter, press {Ghi số đo} || r>=1
- Bấm {Bật dây đun}, tua nhanh; kiểm tra nhiệt độ giữ ở 0 °C khi còn nước đá || Press {Bật dây đun} and fast-forward; check that the temperature stays at 0 °C while ice remains || b:nhOn
- Ghi số đo ít nhất 4 lần trong khi nước đá còn đang tan || Record at least 4 readings while the ice is melting || r>=4
- Tính khối lượng nước đá đã tan Δm và nhiệt nóng chảy riêng λ = Q/Δm || Calculate the mass of ice melted Δm and the specific latent heat of fusion λ = Q/Δm
= Khối lượng chất lỏng (g) tại mỗi lần ghi, suy ra khối lượng nước đá đã tan || Liquid mass (g) at each reading, giving the mass of ice melted
= Điện năng cung cấp Q (J): số chỉ jun kế || Energy supplied Q (J): joulemeter reading
= Nhiệt nóng chảy riêng λ (J/kg) tính được || Calculated specific latent heat of fusion λ (J/kg)
# Đo nhiệt hóa hơi riêng của nước
- Bấm {Bật dây đun}, tua nhanh tới khi nước sôi (nhiệt độ không tăng nữa) || Press {Bật dây đun} and fast-forward until the water boils (temperature stops rising) || b:nhOn
- Khi nước sôi, đọc khối lượng nước và số chỉ jun kế, bấm {Ghi số đo} || Once boiling, read the water mass and joulemeter, press {Ghi số đo} || r>=1
- Ghi số đo ít nhất 4 lần trong khi nước đang sôi || Record at least 4 readings while the water is boiling || r>=4
- Tính nhiệt hóa hơi riêng L = ΔQ/Δm, trong đó ΔQ, Δm là phần thay đổi của điện năng Q và khối lượng nước kể từ lần ghi đầu tiên khi nước đã sôi || Calculate the specific latent heat of vaporisation L = ΔQ/Δm, where ΔQ and Δm are the changes in energy Q and water mass since the first reading taken after boiling started
= Nhiệt độ sôi của nước (°C): số chỉ nhiệt kế || Boiling temperature (°C): thermometer reading
= Khối lượng nước còn lại (g) và điện năng Q (J) tại mỗi lần ghi || Remaining water mass (g) and energy Q (J) at each reading
= Nhiệt hóa hơi riêng L (J/kg) tính được || Calculated specific latent heat of vaporisation L (J/kg)
# Nhiệt dung riêng kim loại (cân bằng nhiệt)
- Đọc khối lượng nước và nhiệt độ ban đầu của nước, bấm {Ghi số đo} || Read the water mass and initial temperature, press {Ghi số đo} || r>=1
- Bấm vào khối kim loại, đọc {Khối lượng} và {Nhiệt độ ban đầu} của khối || Select the metal block and note its {Khối lượng} and {Nhiệt độ ban đầu}
- Bấm {Thả khối kim loại vào}, theo dõi nhiệt kế || Press {Thả khối kim loại vào} and watch the thermometer || b:nhBlk
- Khi nhiệt độ không đổi nữa, bấm {Ghi số đo} || When the temperature stops changing, press {Ghi số đo} || r>=2
- Viết phương trình cân bằng nhiệt, tính cả nhiệt dung của bình C = 60 J/K, rồi suy ra nhiệt dung riêng của kim loại || Write the heat balance equation, including the heat capacity of the container C = 60 J/K, then find the specific heat of the metal
= Khối lượng nước và khối kim loại (g) || Masses of the water and the metal block (g)
= Nhiệt độ ban đầu của nước, của khối kim loại và nhiệt độ cân bằng (°C) || Initial temperatures of the water and the block, and the equilibrium temperature (°C)
= Nhiệt dung riêng của kim loại c (J/(kg.K)) tính được || Calculated specific heat of the metal c (J/(kg.K))
# Định luật Boyle (nhiệt độ không đổi)
- Đọc thể tích V trên xi lanh, áp suất p trên áp kế, bấm {Ghi trạng thái} || Read V on the syringe and p on the gauge, press {Ghi trạng thái} || r>=1
- Bấm vào xi lanh, đổi {Thể tích khí V}; kiểm tra nhiệt độ không đổi || Select the syringe, change {Thể tích khí V}; check that the temperature stays constant || p:syringe.V
- Ghi ít nhất 5 trạng thái, cả khi nén và khi dãn || Record at least 5 states, both compressed and expanded || r>=5
- Thêm cột tính p.V, vẽ đồ thị p theo V || Add a calculated column p.V and plot p against V
= Thể tích khí V (cm³): vạch trên xi lanh || Gas volume V (cm³): syringe scale
= Áp suất khí p (kPa): số chỉ áp kế || Gas pressure p (kPa): gauge reading
= Tích p.V ở mỗi trạng thái và nhận xét || Product p.V for each state, with a conclusion
# Định luật Charles (áp suất không đổi)
- Đọc thể tích V, nhiệt độ của khí, bấm {Ghi trạng thái} || Read the volume V and the gas temperature, press {Ghi trạng thái} || r>=1
- Bấm vào bể nước điều nhiệt, đổi {Nhiệt độ nước}, chờ nhiệt độ ổn định || Select the water bath, change {Nhiệt độ nước} and wait for the temperature to settle || p:bath.T
- Ghi ít nhất 5 trạng thái ở các nhiệt độ khác nhau; kiểm tra áp suất không đổi || Record at least 5 states at different temperatures; check that the pressure stays constant || r>=5
- Thêm cột tính T = t + 273 và V/T, vẽ đồ thị V theo T || Add columns T = t + 273 and V/T, and plot V against T
= Nhiệt độ của khí t (°C): số chỉ nhiệt kế, đổi ra T (K) || Gas temperature t (°C): thermometer reading, converted to T (K)
= Thể tích khí V (cm³): vạch trên xi lanh || Gas volume V (cm³): syringe scale
= Tỉ số V/T ở mỗi trạng thái và nhận xét || Ratio V/T for each state, with a conclusion
# Hiện tượng quang điện, đo hằng số Planck
- Đọc bước sóng λ, hiệu điện thế U_AK và cường độ dòng quang điện I || Read the wavelength λ, the voltage U_AK and the photocurrent I
- Bấm vào tế bào quang điện, giảm {Hiệu điện thế U_AK} tới khi dòng quang điện vừa bằng 0, bấm {Ghi λ, U_AK, I} || Select the photocell and lower {Hiệu điện thế U_AK} until the photocurrent just reaches 0, press {Ghi λ, U_AK, I} || p:photocell.U&r>=1
- Bấm vào đèn, đổi {Bước sóng λ} và tìm lại hiệu điện thế hãm; làm với ít nhất 4 bước sóng || Select the lamp, change {Bước sóng λ} and find the stopping voltage again; use at least 4 wavelengths || p:lamp.lam&r>=4
- Đổi {Cường độ chùm sáng} và xem hiệu điện thế hãm có thay đổi không || Change {Cường độ chùm sáng} and check whether the stopping voltage changes || p:lamp.I
- Vẽ đồ thị hiệu điện thế hãm theo tần số f = c/λ, suy ra hằng số Planck từ độ dốc || Plot stopping voltage against frequency f = c/λ and find Planck's constant from the slope
= Bước sóng ánh sáng λ (nm): kính lọc sắc || Wavelength λ (nm): colour filter
= Hiệu điện thế hãm U_h (V): số chỉ vôn kế khi dòng quang điện vừa triệt tiêu || Stopping voltage U_h (V): voltmeter reading when the photocurrent just vanishes
= Hằng số Planck h (J.s) và giới hạn quang điện λ₀ (nm) suy ra từ đồ thị || Planck's constant h (J.s) and threshold wavelength λ₀ (nm) found from the graph
# Khả năng đâm xuyên của tia phóng xạ
- Bấm {Đếm trong 10 s} với tấm nhôm 1 mm, chờ máy đếm xong || Press {Đếm trong 10 s} with the 1 mm aluminium sheet and wait for the count || b:gmGo
- Bấm vào tấm chắn, đổi {Bề dày} và đếm lại ở mỗi bề dày || Select the shield, change {Bề dày} and count again for each thickness || p:shield.th
- Đổi {Vật liệu} của tấm chắn (giấy, nhôm, chì) và đếm lại || Change the shield {Vật liệu} (paper, aluminium, lead) and count again || p:shield.mat
- Bấm vào nguồn, đổi {Đồng vị} để so sánh tia α, β, γ || Select the source and change {Đồng vị} to compare α, β and γ rays || p:source.iso
= Số xung đếm được trong 10 s ở mỗi lần đo: máy đếm Geiger – Müller || Counts in 10 s for each measurement: Geiger–Müller counter
= Loại tia, vật liệu và bề dày tấm chắn (mm) ứng với mỗi số xung || Type of radiation, shield material and thickness (mm) for each count
= Thứ tự khả năng đâm xuyên của các tia α, β, γ || Order of penetrating power of α, β and γ rays
# Đo chu kì bán rã
- Bấm {Thay nguồn mới} rồi bấm ngay {Đếm trong 10 s} || Press {Thay nguồn mới}, then immediately {Đếm trong 10 s} || b:gmGo
- Cứ sau khoảng 20 s lại đếm một lần, ít nhất 6 lần || Count again about every 20 s, at least 6 times || b:gmGo*6
- Vẽ đồ thị số xung theo thời gian || Plot counts against time
- Tìm khoảng thời gian để số xung giảm còn một nửa || Find the time taken for the count to fall by half
= Thời điểm đo t (s) || Time of measurement t (s)
= Số xung N đếm được trong 10 s: máy đếm Geiger – Müller || Counts N in 10 s: Geiger–Müller counter
= Chu kì bán rã T (s) suy ra từ đồ thị || Half-life T (s) found from the graph
# Định luật phản xạ ánh sáng (gương phẳng)
- Đọc góc tới i và góc phản xạ i′ trên thước đo góc, bấm {Ghi góc tới và góc phản xạ} || Read the angles of incidence i and reflection i′ on the protractor, press {Ghi góc tới và góc phản xạ} || r>=1
- Kéo đèn laser tới vị trí khác hoặc đổi {Hướng chiếu} để tia sáng vẫn tới tâm thước || Move the laser or change {Hướng chiếu} so the ray still hits the centre of the protractor || m:laser,p:laser.ang
- Ghi ít nhất 5 cặp góc khác nhau || Record at least 5 different pairs of angles || r>=5
- So sánh i và i′ ở mỗi lần đo || Compare i and i′ for each measurement
= Góc tới i (°): đọc trên thước đo góc || Angle of incidence i (°): read on the protractor
= Góc phản xạ i′ (°): đọc trên thước đo góc || Angle of reflection i′ (°): read on the protractor
# Định luật khúc xạ: đo chiết suất bằng khối bán trụ
- Đọc góc tới i và góc khúc xạ r trên thước đo góc, bấm {Ghi góc tới và góc khúc xạ} || Read the angles of incidence i and refraction r on the protractor, press {Ghi góc tới và góc khúc xạ} || r>=1
- Kéo đèn laser hoặc đổi {Hướng chiếu} để thay đổi góc tới, tia sáng luôn tới tâm mặt phẳng của khối || Move the laser or change {Hướng chiếu} to vary the angle, keeping the ray on the centre of the flat face || m:laser,p:laser.ang
- Ghi ít nhất 5 cặp góc i, r || Record at least 5 pairs of angles i, r || r>=5
- Thêm cột tính sin i / sin r; vẽ đồ thị sin i theo sin r || Add a column for sin i / sin r; plot sin i against sin r
= Góc tới i và góc khúc xạ r (°): đọc trên thước đo góc || Angles of incidence i and refraction r (°): read on the protractor
= Tỉ số sin i / sin r ở mỗi lần đo || Ratio sin i / sin r for each measurement
= Chiết suất n của khối bán trụ tính được || Calculated refractive index n of the half-cylinder
# Phản xạ toàn phần
- Tia sáng đi từ khối ra không khí: đọc góc tới và góc khúc xạ, bấm {Ghi góc tới và góc khúc xạ} || The ray goes from the block into air: read both angles, press {Ghi góc tới và góc khúc xạ} || r>=1
- Kéo đèn laser hoặc đổi {Hướng chiếu} để tăng dần góc tới, quan sát tia khúc xạ và tia phản xạ || Move the laser or change {Hướng chiếu} to increase the angle of incidence, watching the refracted and reflected rays || m:laser,p:laser.ang
- Tìm góc tới mà tia khúc xạ vừa biến mất || Find the angle of incidence at which the refracted ray just disappears
- Bấm vào khối, đổi {Chất làm khối} và tìm lại góc giới hạn || Select the block, change {Chất làm khối} and find the critical angle again || p:half.n
= Các cặp góc tới, góc khúc xạ (°) trước khi xảy ra phản xạ toàn phần || Pairs of incidence and refraction angles (°) before total internal reflection
= Góc giới hạn i_th (°) của mỗi chất || Critical angle i_th (°) for each material
= Chiết suất n = 1/sin i_th tính được || Calculated refractive index n = 1/sin i_th
# Bản mặt song song
- Quan sát tia tới, tia trong khối và tia ló || Observe the incident ray, the ray inside the block and the emergent ray
- Đọc góc ở hai mặt của khối, bấm {Ghi góc tới và góc khúc xạ} || Read the angles at both faces, press {Ghi góc tới và góc khúc xạ} || r>=1
- Đổi {Hướng chiếu} của đèn laser, ghi ít nhất 3 góc tới khác nhau || Change the laser's {Hướng chiếu} and record at least 3 angles of incidence || r>=3
- So sánh phương của tia ló với phương của tia tới || Compare the direction of the emergent ray with that of the incident ray
= Góc tới ở mặt thứ nhất và góc ló ở mặt thứ hai (°) || Angle of incidence at the first face and angle of emergence at the second (°)
= Phương của tia ló so với tia tới; tia ló bị dịch ngang nhiều hay ít khi góc tới thay đổi || Direction of the emergent ray compared with the incident ray; how the sideways shift changes with angle
# Tán sắc ánh sáng trắng qua lăng kính
- Chiếu ánh sáng trắng vào lăng kính, quan sát dải màu trên màn || Shine white light on the prism and observe the coloured band on the screen
- Bấm vào đèn laser, đổi {Màu ánh sáng} sang đỏ, lục, tím và đọc góc lệch D của từng màu || Select the laser, change {Màu ánh sáng} to red, green and violet, and read the deviation D of each || p:laser.col
- Trở lại ánh sáng trắng, đổi {Hướng chiếu} để tìm góc lệch nhỏ nhất || Return to white light and vary {Hướng chiếu} to find the minimum deviation || p:laser.ang
- Bấm vào lăng kính, đổi {Chất làm lăng kính} và so sánh độ rộng dải màu || Select the prism, change {Chất làm lăng kính} and compare the width of the band || p:prism.n
= Thứ tự các màu trên màn, màu lệch ít nhất và màu lệch nhiều nhất || Order of the colours on the screen; the least and most deviated colours
= Góc lệch D của từng màu (°) || Deviation D of each colour (°)
# Đường đi tia sáng qua thấu kính
- Chiếu chùm 4 tia song song với trục chính, quan sát chùm tia ló || Shine 4 rays parallel to the principal axis and observe the emergent beam
- Xác định vị trí các tia ló cắt nhau và đo khoảng cách tới thấu kính || Locate where the emergent rays meet and measure the distance to the lens
- Bấm vào thấu kính, đổi {Tiêu cự f} và quan sát lại || Select the lens, change {Tiêu cự f} and observe again || p:tlens.f
- Đổi {Tiêu cự f} sang giá trị âm để có thấu kính phân kì, so sánh hai loại thấu kính || Set {Tiêu cự f} to a negative value for a diverging lens and compare the two types
= Chùm tia ló hội tụ hay phân kì || Whether the emergent beam converges or diverges
= Vị trí tiêu điểm F′ và tiêu cự f (cm) của mỗi thấu kính || Position of the focal point F′ and focal length f (cm) of each lens
# Tác dụng làm quay của lực lên thanh có trục quay
- Bài mở sẵn thanh có trục quay ở giữa, chưa treo quả nặng || The bar is set up with its pivot in the middle and no weights hanging from it
- Treo 1 quả nặng vào bên phải trục, quan sát chiều quay của thanh || Hang 1 weight to the right of the pivot and watch which way the bar turns || m:wt
- Chuyển quả nặng sang bên trái trục, so sánh chiều quay || Move the weight to the left of the pivot and compare the direction of rotation || m:wt*2
- Treo quả nặng ở cả hai bên sao cho thanh nằm ngang || Hang weights on both sides so that the bar is level || m:wt*3
- Tăng số quả nặng ở một bên, rồi dời quả nặng lại gần hoặc ra xa trục tới khi thanh nằm ngang trở lại || Add weights on one side, then move them nearer to or farther from the pivot until the bar is level again || p:wt.n&m:wt*4
- Nêu các yếu tố làm tác dụng làm quay của lực mạnh hơn; ghi nhớ: đại lượng đặc trưng cho tác dụng làm quay của lực là moment lực (chưa cần công thức) || State what makes the turning effect of a force stronger; remember: the quantity that describes the turning effect of a force is the moment of the force (no formula needed yet)
= Chiều quay của thanh khi treo quả nặng ở mỗi bên trục || Direction in which the bar turns with a weight on each side of the pivot
= Số quả nặng và khoảng cách tới trục ở mỗi bên khi thanh nằm ngang || Number of weights and distance to the pivot on each side when the bar is level
= Các yếu tố ảnh hưởng đến tác dụng làm quay của lực || Factors that affect the turning effect of a force
= Tên đại lượng đặc trưng cho tác dụng làm quay của lực || Name of the quantity that describes the turning effect of a force
# Quy tắc moment lực (đòn bẩy cân bằng)
- Đọc độ lớn và cánh tay đòn của từng lực trong bảng || Read the size and lever arm of each force in the table
- Đổi d ra mét, tính moment M = F.d của từng lực, cộng riêng theo hai chiều quay || Convert d to metres, calculate the moment M = F.d of each force and add them separately for each direction of rotation
- Bấm vào một nhóm quả nặng, đổi {Số quả} để thanh mất cân bằng || Select a set of weights and change {Số quả} so the bar is no longer balanced || p:wt.n
- Kéo quả nặng sang lỗ khác tới khi thanh nằm ngang trở lại, đọc lại số liệu || Move weights to other holes until the bar is level again, then read the data || m:wt
= Độ lớn lực F (N) và cánh tay đòn d (cm) của từng lực || Force F (N) and lever arm d (cm) for each force
= Tổng moment theo chiều kim đồng hồ và ngược chiều kim đồng hồ (N.m) khi thanh cân bằng || Total clockwise and anticlockwise moments (N.m) when the bar is balanced
# Dùng lực kế giữ thanh cân bằng
- Đọc số chỉ lực kế và khoảng cách d từ lực kế tới trục quay, bấm {Ghi d, F của lực kế} || Read the force meter and its distance d from the pivot, press {Ghi d, F của lực kế} || r>=1
- Giữ nguyên quả nặng, kéo lực kế sang lỗ khác || Keep the weights in place and drag the force meter to another hole || m:sbal
- Ghi ít nhất 4 vị trí của lực kế || Record at least 4 positions of the force meter || r>=4
- Thêm cột tính F.d và so sánh giữa các lần đo || Add a column for F.d and compare the measurements
= Khoảng cách d từ lực kế tới trục quay (cm) || Distance d from the force meter to the pivot (cm)
= Lực kéo F của lực kế khi thanh cân bằng (N) || Pull F of the force meter when the bar is balanced (N)
= Tích F.d ở mỗi vị trí (N.m) || Product F.d at each position (N.m)
# Hợp lực song song (treo bằng hai lực kế)
- Đọc số chỉ hai lực kế và vị trí treo quả nặng || Read both force meters and the position of the weights
- Kéo quả nặng sang lỗ khác, đọc lại số chỉ hai lực kế; làm ít nhất 3 vị trí || Move the weights to another hole and read both meters again; use at least 3 positions || m:wt
- So sánh tổng hai số chỉ với tổng trọng lượng của thanh và quả nặng || Compare the sum of the readings with the total weight of the bar and weights
- Tính vị trí điểm đặt của hợp lực từ hai số chỉ lực kế || Calculate the point of action of the resultant from the two readings
= Số chỉ hai lực kế F₁, F₂ (N) ở mỗi vị trí quả nặng || Readings F₁, F₂ (N) of the two force meters for each weight position
= Vị trí treo quả nặng trên thanh (cm) || Position of the weights on the bar (cm)
= Độ lớn hợp lực F₁ + F₂ (N) và điểm đặt của hợp lực (cm) || Resultant F₁ + F₂ (N) and its point of action (cm)
# Tổng hợp hai lực đồng quy (bàn lực)
- Đọc độ lớn, hướng của F₁ và F₂ || Note the size and direction of F₁ and F₂
- Đổi {Hướng F₃} và độ lớn F₃ tới khi vòng nằm ở tâm bàn lực || Change {Hướng F₃} and the size of F₃ until the ring is at the centre of the force table || p:ftable.F3&p:ftable.a3
- Đổi {F₁}, {F₂} hoặc hướng của chúng rồi cân bằng lại; làm ít nhất 3 bộ số || Change {F₁}, {F₂} or their directions and rebalance; use at least 3 sets of values || p:ftable.F1,p:ftable.F2,p:ftable.a1,p:ftable.a2
- Vẽ hình bình hành từ F₁, F₂; so sánh đường chéo với lực F₃ || Draw the parallelogram of F₁ and F₂ and compare its diagonal with F₃
= Độ lớn (N) và hướng (°) của F₁, F₂ || Size (N) and direction (°) of F₁ and F₂
= Độ lớn (N) và hướng (°) của F₃ khi vòng ở tâm || Size (N) and direction (°) of F₃ when the ring is centred
= Hợp lực của F₁, F₂ theo quy tắc hình bình hành (N) so với F₃ || Resultant of F₁ and F₂ from the parallelogram rule (N) compared with F₃
# Xác định trọng tâm bản mỏng
- Bản đang treo ở lỗ A: khi bản đứng yên, bấm {Kẻ theo dây dọi} || The plate hangs from hole A: once it is still, press {Kẻ theo dây dọi} || b:cgLine
- Bấm {Treo tại lỗ B}, chờ bản đứng yên rồi kẻ tiếp || Press {Treo tại lỗ B}, wait until it is still and draw again || l:Treo tại lỗ B&b:cgLine*2
- Bấm {Treo tại lỗ C} và kẻ đường thứ ba để kiểm tra || Press {Treo tại lỗ C} and draw a third line as a check || l:Treo tại lỗ C&b:cgLine*3
- Xác định điểm cắt nhau của các đường đã kẻ || Find where the lines intersect
= Các đường kẻ theo phương dây dọi khi treo ở lỗ A, B, C || Lines drawn along the plumb line from holes A, B and C
= Vị trí giao điểm của các đường kẻ: trọng tâm của bản || Position of their intersection: the centre of gravity of the plate
# Phân tích lực trên mặt phẳng nghiêng
- Đọc khối lượng vật, góc nghiêng α và số chỉ lực kế, bấm {Ghi lần đo} || Read the mass, the angle α and the force meter, press {Ghi lần đo} || r>=1
- Bấm vào mặt phẳng nghiêng, đổi {Góc nghiêng α} và ghi ở ít nhất 5 góc || Select the inclined plane, change {Góc nghiêng α} and record at least 5 angles || p:incl.al&r>=5
- Thêm cột tính P.sinα và so sánh với số chỉ lực kế || Add a column for P.sinα and compare with the force meter reading
- Đổi {Hệ số ma sát nghỉ} và quan sát số chỉ lực kế thay đổi thế nào || Change {Hệ số ma sát nghỉ} and see how the reading changes || p:incl.mu
= Góc nghiêng α (°): thước đo góc || Angle α (°): protractor
= Lực kéo F giữ vật đứng yên (N): số chỉ lực kế || Pull F holding the object at rest (N): force meter reading
= Thành phần P.sinα của trọng lực (N) tính được || Calculated weight component P.sinα (N)
# Độ giãn của lò xo và khối lượng vật treo
- Quan sát lò xo khi chưa treo và khi treo 1 quả nặng 50 g || Observe the spring with nothing hanging and with one 50 g weight || p:hooke.n
- Đọc độ giãn trên thước, bấm {Ghi lần đo} || Read the extension on the scale and press {Ghi lần đo} || r>=1
- Tăng dần {Số quả nặng 50 g}, ghi ở ít nhất 5 giá trị || Increase {Số quả nặng 50 g} step by step and record at least 5 values || p:hooke.n&r>=5
- So sánh: khối lượng vật treo tăng gấp 2, gấp 3 thì độ giãn thay đổi thế nào || Compare: how does the extension change when the hanging mass is doubled or tripled
- Nêu kết luận || State your conclusion
= Khối lượng vật treo (g) || Hanging mass (g)
= Độ giãn của lò xo (cm): đọc trên thước || Spring extension (cm): read on the scale
= Nhận xét quan hệ giữa độ giãn và khối lượng vật treo || Relationship between the extension and the hanging mass
# Định luật Hooke: đo độ cứng lò xo
- Đọc độ dãn Δl trên thước khi treo 2 quả nặng, bấm {Ghi lần đo} || Read the extension Δl on the scale with 2 weights, press {Ghi lần đo} || r>=1
- Bấm vào giá treo, đổi {Số quả nặng 50 g} và ghi ở ít nhất 5 giá trị || Select the stand, change {Số quả nặng 50 g} and record at least 5 values || p:hooke.n&r>=5
- Đổi g ra kg, cm ra m; thêm cột tính lực F = m.g, vẽ đồ thị F theo Δl và khớp đường thẳng || Convert g to kg and cm to m; add a column for F = m.g, plot F against Δl and fit a straight line
- Đổi {Độ cứng lò xo} để so sánh hai lò xo khác nhau || Change {Độ cứng lò xo} to compare two different springs || p:hooke.k
= Khối lượng treo m (g) || Hanging mass m (g)
= Độ dãn của lò xo Δl (cm): đọc trên thước || Spring extension Δl (cm): read on the scale
= Độ cứng k (N/m) suy ra từ độ dốc của đồ thị || Spring constant k (N/m) found from the slope of the graph
# Đo khối lượng riêng bằng cân và bình chia độ
= Khối lượng vật m (g): số chỉ cân || Mass m (g): balance reading
= Mực nước ban đầu V₁ và mực nước khi thả vật V₂ (mL): đọc trên bình chia độ || Initial water level V₁ and level with the object V₂ (mL): read on the measuring cylinder
= Thể tích vật V = V₂ − V₁ (cm³) và khối lượng riêng (g/cm³) tính được || Volume V = V₂ − V₁ (cm³) and calculated density (g/cm³)
# Lực đẩy Archimedes
- Đọc số chỉ lực kế P khi vật còn ở ngoài chất lỏng, bấm {Ghi lần đo} || Read the force meter P with the object out of the liquid, press {Ghi lần đo} || r>=1
- Bấm vào bộ thí nghiệm, tăng {Phần vật chìm} và ghi số chỉ F ở ít nhất 4 mức chìm || Select the apparatus, increase {Phần vật chìm} and record F for at least 4 depths || p:arch.dep&r>=4
- Đổi {Chất lỏng} và đo lại khi vật chìm hoàn toàn || Change {Chất lỏng} and measure again with the object fully submerged || p:arch.liq
- Thêm cột tính lực đẩy F_A = P − F || Add a column for the buoyant force F_A = P − F
= Số chỉ lực kế khi vật ở ngoài không khí P và khi vật chìm F (N) || Force meter reading in air P and in the liquid F (N)
= Thể tích phần chìm V (cm³) và khối lượng riêng của chất lỏng (kg/m³) || Submerged volume V (cm³) and liquid density (kg/m³)
= Lực đẩy Archimedes F_A (N) tính được ở mỗi lần đo || Calculated buoyant force F_A (N) for each measurement
# Áp suất chất lỏng theo độ sâu
- Đọc độ sâu h và số chỉ cảm biến áp suất, bấm {Ghi lần đo} || Read the depth h and the pressure sensor, press {Ghi lần đo} || r>=1
- Bấm vào bình, đổi {Độ sâu h} và ghi ở ít nhất 5 độ sâu || Select the vessel, change {Độ sâu h} and record at least 5 depths || p:press.h&r>=5
- Giữ nguyên độ sâu, đổi {Chất lỏng} và đo lại || Keep the depth, change {Chất lỏng} and measure again || p:press.liq
- Vẽ đồ thị áp suất theo độ sâu || Plot pressure against depth
- Đổi kPa ra Pa, cm ra m; từ độ dốc của đồ thị và Δp = ρgΔh tính ρ, so sánh với khối lượng riêng của chất lỏng || Convert kPa to Pa and cm to m; from the slope of the graph and Δp = ρgΔh calculate ρ and compare it with the density of the liquid
= Độ sâu đầu đo h (cm): thước trên bình || Probe depth h (cm): scale on the vessel
= Áp suất p (kPa): số chỉ cảm biến; độ chênh so với áp suất khí quyển p₀ || Pressure p (kPa): sensor reading; difference from atmospheric pressure p₀
= Khối lượng riêng của chất lỏng (kg/m³) ứng với mỗi loạt số đo || Liquid density (kg/m³) for each set of readings
= Khối lượng riêng tính từ độ dốc của đồ thị (kg/m³) || Density calculated from the slope of the graph (kg/m³)
# Độ cao, độ to của âm trên màn dao động kí
- Quan sát sóng của âm thoa 440 Hz, bấm {Ghi lần đo} || Observe the wave of the 440 Hz tuning fork and press {Ghi lần đo} || r>=1
- Đổi {Nguồn âm} sang âm thoa 256 Hz rồi 512 Hz, so sánh số dao động hiện trên màn || Change {Nguồn âm} to the 256 Hz fork, then the 512 Hz fork, and compare the number of oscillations on the screen || p:oscope.src
- Giữ nguyên nguồn âm, đổi {Độ to (biên độ)} và quan sát chiều cao của sóng || Keep the same source, change {Độ to (biên độ)} and watch the height of the wave || p:oscope.A
- Chọn một hình sóng: đọc biên độ (ô), đếm số ô của một hoặc vài dao động để tính thời gian một dao động và tần số || Choose one waveform: read its amplitude (div), count the divisions of one or several oscillations to find the time of one oscillation and the frequency
- Nêu liên hệ giữa độ cao và tần số, giữa độ to và biên độ || State how pitch is related to frequency and loudness to amplitude
= Dạng sóng khi âm cao hơn, khi âm to hơn || The waveform for a higher sound and for a louder sound
= Biên độ (ô) và tần số (Hz) đọc được từ một hình sóng || Amplitude (div) and frequency (Hz) found from one waveform
= Nhận xét về độ cao và tần số, độ to và biên độ || Remarks on pitch and frequency, loudness and amplitude
# Đo tần số âm bằng dao động kí
- Đếm số ô ngang ứng với một chu kì, đọc hệ số thời gian, bấm {Ghi lần đo} || Count the horizontal divisions for one period, note the time base and press {Ghi lần đo} || r>=1
- Đổi {Nguồn âm} và đo với ít nhất 3 âm thoa || Change {Nguồn âm} and measure at least 3 tuning forks || p:oscope.src&r>=3
- Đo lại một nguồn âm ở hệ số thời gian khác, so sánh hai kết quả || Measure one source again with a different time base and compare the two results || p:oscope.tb&r>=4
- Tính chu kì T = số ô × hệ số thời gian, tần số f = 1/T; so sánh với tần số ghi trên âm thoa || Calculate the period T = divisions × time base and the frequency f = 1/T; compare with the frequency marked on the tuning fork
= Số ô ứng với một chu kì và hệ số thời gian (ms/ô): đọc trên dao động kí || Divisions per period and time base (ms/div): read on the oscilloscope
= Chu kì T (ms) và tần số f (Hz) tính được || Calculated period T (ms) and frequency f (Hz)
= Chênh lệch so với tần số ghi trên âm thoa || Difference from the frequency marked on the tuning fork
# Kí hiệu cảnh báo và quy định an toàn trong phòng thực hành
= Ý nghĩa của 8 kí hiệu cảnh báo || Meaning of the 8 warning signs
= Đúng hay Sai với từng câu trong 8 câu nội quy || True or False for each of the 8 lab rules
# Đo chiều dài bằng thước
= Chiều dài ước lượng trước khi đo (cm) || Estimated length before measuring (cm)
= Chiều dài đo được ở mỗi lần và giá trị trung bình (cm): đọc trên thước || Measured length each time and the average (cm): read on the ruler
= Giới hạn đo và độ chia nhỏ nhất của thước đã chọn || Range and smallest division of the ruler chosen
# Đo khối lượng bằng cân
= Khối lượng ước lượng trước khi đo (g) || Estimated mass before measuring (g)
= Khối lượng đo được ở mỗi lần và giá trị trung bình (g): số chỉ cân || Measured mass each time and the average (g): balance reading
= Giới hạn đo và độ chia nhỏ nhất của cân đã chọn || Range and smallest division of the balance chosen
# Đo thời gian bằng đồng hồ bấm giây
= Thời gian ước lượng trước khi đo (s) || Estimated time before measuring (s)
= Số dao động và thời gian đo được t (s): số chỉ đồng hồ bấm giây || Number of oscillations and measured time t (s): stopwatch reading
= Thời gian của một dao động (s): t chia cho số dao động || Time for one oscillation (s): t divided by the number of oscillations
= Giới hạn đo và độ chia nhỏ nhất của đồng hồ đã chọn || Range and smallest division of the timer chosen
# Đo nhiệt độ bằng nhiệt kế
= Nhiệt độ ước lượng trước khi đo (°C) || Estimated temperature before measuring (°C)
= Nhiệt độ đo được ở mỗi lần và giá trị trung bình (°C): đọc trên nhiệt kế || Measured temperature each time and the average (°C): read on the thermometer
= Giới hạn đo và độ chia nhỏ nhất của nhiệt kế đã chọn || Range and smallest division of the thermometer chosen
# Đo lực bằng lực kế lò xo
= Độ lớn lực ước lượng trước khi đo (N) || Estimated force before measuring (N)
= Độ lớn lực đo được ở mỗi lần và giá trị trung bình (N): số chỉ lực kế || Measured force each time and the average (N): force meter reading
= Giới hạn đo và độ chia nhỏ nhất của lực kế đã chọn || Range and smallest division of the force meter chosen
`);
