/* ===== Hóa học: mở rộng phản ứng và các bàn theo mạch kiến thức GDPT 2018 ===== */
(function(){
const C=window.CHEM, SP=C.SP, RX=C.RX, NORX=C.NORX, T=C.T, R=C.R; const PI=Math.PI;
/* ---------- chất mới ---------- */
Object.assign(SP,{
 NaF:{f:'NaF',st:'aq',M:42}, NaBr:{f:'NaBr',st:'aq',M:103}, NaI:{f:'NaI',st:'aq',M:150},
 Cl2:{f:'Cl₂',st:'aq',M:71,col:'#D8E87A',cn:'vàng lục nhạt'}, Br2:{f:'Br₂',st:'aq',M:160,col:'#E07B1A',cn:'vàng cam'},
 AgBr:{f:'AgBr',st:'s',M:188,col:'#EFE6A0',ppt:1}, AgI:{f:'AgI',st:'s',M:235,col:'#E5C832',ppt:1},
 S:{f:'S',st:'s',M:32,col:'#F2D43A'}, FeS:{f:'FeS',st:'s',M:88,col:'#2A2A2A'}, H2SO4d:{f:'H₂SO₄ đặc',st:'aq',M:98},
 Sug:{f:'C₁₂H₂₂O₁₁',st:'s',M:342,col:'#FAFAF5'}, Cc:{f:'C (than)',st:'s',M:12,col:'#151515'},
 NH3:{f:'NH₃',st:'aq',M:17,ph:11.1}, CuNH34:{f:'[Cu(NH₃)₄]²⁺',st:'aq',M:0,col:'#1F3FA8',cn:'xanh lam thẫm'}, KSCN:{f:'KSCN',st:'aq',M:97},
 FeSCN:{f:'[Fe(SCN)]²⁺',st:'aq',M:0,col:'#8B0A0A',cn:'đỏ máu'}, CaSO4:{f:'CaSO₄',st:'s',M:136,col:'#F3F3EE',ppt:1},
 Li:{f:'Li',st:'s',M:7,col:'#C9C6BE'}, K:{f:'K',st:'s',M:39,col:'#D3CFC2'}, LiOH:{f:'LiOH',st:'aq',M:24},
 mud:{f:'đất sét lơ lửng',st:'s',M:0,col:'#9C7A52'}, alum:{f:'KAl(SO₄)₂',st:'aq',M:474}, floc:{f:'bông cặn Al(OH)₃',st:'s',M:0,col:'#A78A62',ppt:1},
 Hex:{f:'C₆H₁₄',st:'aq',M:86}, C2H4:{f:'C₂H₄',st:'aq',M:28}, C2H2:{f:'C₂H₂',st:'aq',M:26}, KMnO4d:{f:'KMnO₄',st:'aq',M:158,col:'#8E2C9A',cn:'tím'},
 C2H4Br2:{f:'C₂H₄Br₂',st:'aq',M:188}, C2H2Br4:{f:'C₂H₂Br₄',st:'aq',M:346}, C6H13Br:{f:'C₆H₁₃Br',st:'aq',M:165}, Glycol:{f:'C₂H₄(OH)₂',st:'aq',M:62},
 Tol:{f:'[Ag(NH₃)₂]OH',st:'aq',M:0}, Ag2C2:{f:'Ag₂C₂',st:'s',M:240,col:'#EDE3B0',ppt:1},
 EtOH:{f:'C₂H₅OH',st:'aq',M:46}, EtONa:{f:'C₂H₅ONa',st:'aq',M:68}, Gly:{f:'C₃H₅(OH)₃',st:'aq',M:92}, CuGly:{f:'phức đồng(II) glixerat',st:'aq',M:0,col:'#1E4FB0',cn:'xanh lam đậm'},
 CH3CHO:{f:'CH₃CHO',st:'aq',M:44}, Cu2O:{f:'Cu₂O',st:'s',M:144,col:'#B5422A',ppt:1}, Ace:{f:'CH₃COCH₃',st:'aq',M:58}, CHI3:{f:'CHI₃',st:'s',M:394,col:'#F0D24A',ppt:1},
 AcOEt:{f:'CH₃COOC₂H₅',st:'aq',M:88}, AcO2Mg:{f:'(CH₃COO)₂Mg',st:'aq',M:142},
 Phenol:{f:'C₆H₅OH',st:'aq',M:94,ph:5.5,col:'#EDEDE6',cn:'vẩn đục'}, PhONa:{f:'C₆H₅ONa',st:'aq',M:116}, TBP:{f:'C₆H₂Br₃OH',st:'s',M:331,col:'#F6F6F0',ppt:1},
 fat:{f:'chất béo',st:'aq',M:884,col:'#F2E3A0',cn:'vàng nhạt, tách lớp'}, soap:{f:'xà phòng',st:'aq',M:306},
 Glu:{f:'C₆H₁₂O₆',st:'aq',M:180}, Sac:{f:'C₁₂H₂₂O₁₁',st:'aq',M:342}, CuGlu:{f:'phức đồng(II) với glucozơ',st:'aq',M:0,col:'#2050B8',cn:'xanh lam'}, CuSac:{f:'phức đồng(II) với saccarozơ',st:'aq',M:0,col:'#2050B8',cn:'xanh lam'},
 cell:{f:'xenlulozơ',st:'s',M:0,col:'#FBFBF6'}, Svay:{f:'[Cu(NH₃)₄](OH)₂',st:'aq',M:0,col:'#1F3FA8',cn:'xanh lam thẫm'}, celSv:{f:'xenlulozơ tan',st:'aq',M:0},
 MeNH2:{f:'CH₃NH₂',st:'aq',M:31,ph:11.8}, MeNH3Cl:{f:'CH₃NH₃Cl',st:'aq',M:67.5}, CuMe:{f:'phức đồng(II) metylamin',st:'aq',M:0,col:'#1F3FA8',cn:'xanh lam thẫm'},
 Anil:{f:'C₆H₅NH₂',st:'aq',M:93}, TBA:{f:'C₆H₂Br₃NH₂',st:'s',M:330,col:'#F7F7F2',ppt:1},
 egg:{f:'protein (lòng trắng trứng)',st:'aq',M:0}, coag:{f:'protein đông tụ',st:'s',M:0,col:'#F4F1E6',ppt:1}, xp:{f:'sản phẩm màu vàng',st:'s',M:0,col:'#E8C531',ppt:1}, biuret:{f:'phức biuret',st:'aq',M:0,col:'#7B3FA0',cn:'tím'}
});
Object.assign(C.G,{SO2:'SO₂'});
const rx=(r,p,g,obs,eq,o)=>[r,p,g,obs,eq,o];
/* phản ứng ưu tiên chạy trước (đặt đầu danh sách) */
RX.unshift(
 rx({EtOH:2,Na:2},{EtONa:2},{H2:1},'Mẩu natri tan dần, sủi bọt khí êm hơn so với khi cho vào nước.','2C₂H₅OH + 2Na → 2C₂H₅ONa + H₂↑'),
 rx({egg:1,HNO3:1},{xp:1},null,'Xuất hiện kết tủa màu vàng (phản ứng màu của protein với HNO₃).','protein + HNO₃ → sản phẩm màu vàng'),
 rx({Fe:1,S:1},{FeS:1},null,'Hỗn hợp nóng đỏ rực, tạo chất rắn màu đen: lưu huỳnh thể hiện tính oxi hóa.','Fe + S →(t°) FeS',{heat:1,dry:1}),
 rx({AcOH:1,EtOH:1,H2SO4d:1e-4},{AcOEt:1,H2SO4d:1e-4},null,'Có lớp chất lỏng nhẹ nổi trên mặt, mùi thơm của etyl axetat.','CH₃COOH + C₂H₅OH ⇌(H₂SO₄ đặc, t°) CH₃COOC₂H₅ + H₂O',{heat:1}),
 rx({starch:1,H2SO4:1e-4},{Glu:2,H2SO4:1e-4},null,'Tinh bột bị thủy phân thành glucozơ khi đun nóng với axit loãng.','(C₆H₁₀O₅)ₙ + nH₂O →(H⁺, t°) nC₆H₁₂O₆',{heat:1})
);
RX.push(
 rx({Cl2:1,NaBr:2},{NaCl:2,Br2:1},null,'Dung dịch chuyển sang màu vàng cam: clo đẩy brom ra khỏi muối.','Cl₂ + 2NaBr → 2NaCl + Br₂'),
 rx({Cl2:1,NaI:2},{NaCl:2,I2:1},null,'Dung dịch chuyển màu vàng nâu: clo đẩy iot ra khỏi muối.','Cl₂ + 2NaI → 2NaCl + I₂'),
 rx({Br2:1,NaI:2},{NaBr:2,I2:1},null,'Dung dịch chuyển màu vàng nâu: brom đẩy iot (tính oxi hóa Br₂ > I₂).','Br₂ + 2NaI → 2NaBr + I₂'),
 rx({AgNO3:1,NaBr:1},{AgBr:1,NaNO3:1},null,'Xuất hiện kết tủa màu vàng nhạt.','AgNO₃ + NaBr → AgBr↓ + NaNO₃'),
 rx({AgNO3:1,NaI:1},{AgI:1,NaNO3:1},null,'Xuất hiện kết tủa màu vàng.','AgNO₃ + NaI → AgI↓ + NaNO₃'),
 rx({S:1},{},{SO2:1},'Lưu huỳnh nóng chảy rồi cháy với ngọn lửa màu xanh nhạt, có khí mùi hắc: lưu huỳnh thể hiện tính khử.','S + O₂ →(t°) SO₂',{heat:1,dry:1}),
 rx({Sug:1,H2SO4d:2},{Cc:12,H2SO4d:2},{SO2:0.2},'Đường chuyển vàng rồi đen, khối than xốp trào lên, có khí mùi hắc: H₂SO₄ đặc háo nước.','C₁₂H₂₂O₁₁ →(H₂SO₄ đặc) 12C + 11H₂O'),
 rx({Cu:1,H2SO4d:2},{CuSO4:1},{SO2:1},'Đồng tan dần, dung dịch chuyển màu xanh, có khí mùi hắc thoát ra.','Cu + 2H₂SO₄(đặc) →(t°) CuSO₄ + SO₂↑ + 2H₂O',{heat:1}),
 rx({CuSO4:1,NH3:2},{CuOH2:1},null,'Xuất hiện kết tủa xanh lam.','CuSO₄ + 2NH₃ + 2H₂O → Cu(OH)₂↓ + (NH₄)₂SO₄'),
 rx({CuOH2:1,NH3:4},{CuNH34:1},null,'Kết tủa tan, tạo dung dịch màu xanh lam thẫm (phức chất [Cu(NH₃)₄]²⁺).','Cu(OH)₂ + 4NH₃ → [Cu(NH₃)₄](OH)₂'),
 rx({FeCl3:1,NH3:3},{FeOH3:1,NH4Cl:3},null,'Xuất hiện kết tủa nâu đỏ.','FeCl₃ + 3NH₃ + 3H₂O → Fe(OH)₃↓ + 3NH₄Cl'),
 rx({FeCl3:1,KSCN:1},{FeSCN:1,KCl:1},null,'Dung dịch chuyển màu đỏ máu: nhận biết ion Fe³⁺.','Fe³⁺ + SCN⁻ → [Fe(SCN)]²⁺'),
 rx({CaCl2:1,CuSO4:1},{CaSO4:1,CuCl2:1},null,'Dung dịch chỉ vẩn đục nhẹ: CaSO₄ ít tan, khác với BaSO₄ kết tủa trắng nhiều.','CaCl₂ + CuSO₄ → CaSO₄ + CuCl₂'),
 rx({Li:2},{LiOH:2},{H2:1},'Liti phản ứng êm, sủi bọt khí chậm.','2Li + 2H₂O → 2LiOH + H₂↑',{w:1}),
 rx({K:2},{KOH:2},{H2:1},'Kali phản ứng mãnh liệt, khí thoát ra bốc cháy với ngọn lửa màu tím.','2K + 2H₂O → 2KOH + H₂↑',{w:1}),
 rx({mud:1,alum:0.3},{floc:1},null,'Các hạt đất sét kết lại thành bông cặn, lắng xuống đáy; nước trong dần (phèn làm trong nước).','Al³⁺ + 3H₂O ⇌ Al(OH)₃ (keo) + 3H⁺'),
 /* hữu cơ */
 rx({C2H4:1,Br2:1},{C2H4Br2:1},null,'Nước brom mất màu: etilen tham gia phản ứng cộng.','CH₂=CH₂ + Br₂ → CH₂Br–CH₂Br'),
 rx({C2H4:3,KMnO4d:2},{MnO2:2,Glycol:3},null,'Thuốc tím mất màu, xuất hiện kết tủa nâu đen MnO₂.','3C₂H₄ + 2KMnO₄ + 4H₂O → 3C₂H₄(OH)₂ + 2MnO₂↓ + 2KOH'),
 rx({C2H2:1,Br2:2},{C2H2Br4:1},null,'Nước brom mất màu: axetilen cộng brom.','HC≡CH + 2Br₂ → CHBr₂–CHBr₂'),
 rx({C2H2:1,Tol:2},{Ag2C2:1},null,'Xuất hiện kết tủa màu vàng nhạt (phản ứng của ank-1-in với AgNO₃/NH₃).','HC≡CH + 2[Ag(NH₃)₂]OH → AgC≡CAg↓ + 4NH₃ + 2H₂O'),
 rx({C2H2:3,KMnO4d:8},{MnO2:8},null,'Thuốc tím mất màu, có kết tủa nâu đen.','3C₂H₂ + 8KMnO₄ → 3K₂C₂O₄ + 8MnO₂↓ + 2KOH + 2H₂O'),
 rx({Hex:1,Br2:1},{C6H13Br:1},null,'Khi đun nóng (hoặc chiếu sáng), màu nước brom nhạt dần: hexan tham gia phản ứng thế.','C₆H₁₄ + Br₂ →(as, t°) C₆H₁₃Br + HBr',{heat:1}),
 rx({Gly:2,CuOH2:1},{CuGly:1},null,'Kết tủa xanh lam tan, tạo dung dịch xanh lam đậm (phản ứng đặc trưng của ancol đa chức có nhóm OH kề nhau).','2C₃H₅(OH)₃ + Cu(OH)₂ → [C₃H₅(OH)₂O]₂Cu + 2H₂O'),
 rx({CH3CHO:1,Tol:2},{Ag:2},null,'Thành ống nghiệm phủ một lớp bạc sáng như gương (phản ứng tráng bạc).','CH₃CHO + 2[Ag(NH₃)₂]OH →(t°) CH₃COONH₄ + 2Ag↓ + 3NH₃ + H₂O',{heat:1}),
 rx({CH3CHO:1,CuOH2:2,NaOH:1},{Cu2O:1,AcONa:1},null,'Kết tủa xanh chuyển thành kết tủa đỏ gạch Cu₂O.','CH₃CHO + 2Cu(OH)₂ + NaOH →(t°) CH₃COONa + Cu₂O↓ + 3H₂O',{heat:1}),
 rx({Ace:1,I2:3,NaOH:4},{CHI3:1,AcONa:1,NaI:3},null,'Xuất hiện kết tủa màu vàng, mùi đặc trưng: phản ứng iodoform nhận biết nhóm CH₃CO–.','CH₃COCH₃ + 3I₂ + 4NaOH → CHI₃↓ + CH₃COONa + 3NaI + 3H₂O'),
 rx({AcOH:2,Mg:1},{AcO2Mg:1},{H2:1},'Magie tan dần, sủi bọt khí: axit axetic thể hiện tính axit.','2CH₃COOH + Mg → (CH₃COO)₂Mg + H₂↑'),
 rx({Phenol:1,Br2:3},{TBP:1},null,'Nước brom mất màu, xuất hiện kết tủa trắng 2,4,6-tribromphenol.','C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr'),
 rx({Phenol:1,NaOH:1},{PhONa:1},null,'Dung dịch phenol vẩn đục trở nên trong suốt: phenol có tính axit yếu.','C₆H₅OH + NaOH → C₆H₅ONa + H₂O'),
 rx({fat:1,NaOH:3},{soap:3,Gly:1},null,'Hỗn hợp dần đồng nhất; để nguội, thêm NaCl bão hòa thấy lớp xà phòng nổi lên (phản ứng xà phòng hóa).','(RCOO)₃C₃H₅ + 3NaOH →(t°) 3RCOONa + C₃H₅(OH)₃',{heat:1}),
 rx({Glu:2,CuOH2:1},{CuGlu:1},null,'Kết tủa tan, dung dịch có màu xanh lam: glucozơ có nhiều nhóm OH kề nhau.','2C₆H₁₂O₆ + Cu(OH)₂ → (C₆H₁₁O₆)₂Cu + 2H₂O'),
 rx({Glu:1,Tol:2},{Ag:2},null,'Có lớp bạc sáng bám trên thành ống nghiệm: glucozơ có nhóm –CHO.','C₆H₁₂O₆ + 2[Ag(NH₃)₂]OH →(t°) muối amoni gluconat + 2Ag↓',{heat:1}),
 rx({Glu:1,Br2:1},{},null,'Nước brom mất màu: glucozơ bị oxi hóa.','C₆H₁₂O₆ + Br₂ + H₂O → C₆H₁₂O₇ + 2HBr'),
 rx({Sac:2,CuOH2:1},{CuSac:1},null,'Kết tủa tan, dung dịch có màu xanh lam.','2C₁₂H₂₂O₁₁ + Cu(OH)₂ → (C₁₂H₂₁O₁₁)₂Cu + 2H₂O'),
 rx({cell:1,Svay:1},{celSv:1},null,'Bông tan dần trong nước Svayde, tạo dung dịch nhớt.','xenlulozơ tan trong [Cu(NH₃)₄](OH)₂'),
 rx({MeNH2:1,HCl:1},{MeNH3Cl:1},null,'Phản ứng trung hòa, không có hiện tượng đặc biệt.','CH₃NH₂ + HCl → CH₃NH₃Cl'),
 rx({MeNH2:3,FeCl3:1},{FeOH3:1,MeNH3Cl:3},null,'Xuất hiện kết tủa nâu đỏ Fe(OH)₃: metylamin có tính bazơ.','3CH₃NH₂ + FeCl₃ + 3H₂O → Fe(OH)₃↓ + 3CH₃NH₃Cl'),
 rx({MeNH2:4,CuOH2:1},{CuMe:1},null,'Kết tủa tan, tạo dung dịch xanh lam thẫm (phức chất của đồng với metylamin).','Cu(OH)₂ + 4CH₃NH₂ → [Cu(CH₃NH₂)₄](OH)₂'),
 rx({Anil:1,Br2:3},{TBA:1},null,'Xuất hiện kết tủa trắng 2,4,6-tribromanilin.','C₆H₅NH₂ + 3Br₂ → C₆H₂Br₃NH₂↓ + 3HBr'),
 rx({egg:1,CuOH2:0.5},{biuret:1},null,'Dung dịch xuất hiện màu tím đặc trưng (phản ứng màu biuret của protein).','protein + Cu(OH)₂ → phức chất màu tím'),
 rx({egg:1,HCl:1},{coag:1},null,'Lòng trắng trứng đông tụ khi gặp axit.','protein →(H⁺) protein đông tụ'),
 rx({egg:1,CuSO4:0.5},{coag:1},null,'Lòng trắng trứng đông tụ khi gặp muối kim loại nặng.','protein →(Cu²⁺) protein đông tụ'),
 rx({egg:1},{coag:1},null,'Lòng trắng trứng đông tụ thành khối trắng khi đun nóng.','protein →(t°) protein đông tụ',{heat:1})
);
NORX.push([['AgNO3','NaF'],'Không có kết tủa: AgF tan tốt trong nước.'],[['Br2','NaCl'],'Không phản ứng: brom không đẩy được clo ra khỏi muối.'],[['I2','NaBr'],'Không phản ứng: iot không đẩy được brom.'],
 [['Hex','KMnO4d'],'Thuốc tím không mất màu: hexan không phản ứng với KMnO₄.'],[['Hex','Br2'],'Ở nhiệt độ thường nước brom không mất màu: cần chiếu sáng hoặc đun nóng.'],[['Sac','Tol'],'Không có kết tủa bạc: saccarozơ không có nhóm –CHO.']);
/* ---------- hóa chất trong danh mục ---------- */
Object.assign(T,{
 NaF:R('NaF','Dung dịch NaF 0,5M','Muối florua.',{NaF:1},2), NaBr:R('NaBr','Dung dịch NaBr 0,5M','Muối bromua.',{NaBr:1},2), NaI:R('NaI','Dung dịch NaI 0,5M','Muối iotua.',{NaI:1},2),
 Cl2w:R('Cl₂','Nước clo','Dung dịch Cl₂ trong nước, màu vàng lục nhạt, có tính tẩy màu. Thao tác trong tủ hút.',{Cl2:0.5},2,{col:'#D8E87A'}), Br2w:R('Br₂','Nước brom','Dung dịch Br₂ loãng màu vàng cam.',{Br2:0.3},2,{col:'#E07B1A'}),
 Sp:R('S','Bột lưu huỳnh','Chất rắn màu vàng.',{S:3},0), H2SO4d:R('H₂SO₄đ','H₂SO₄ đặc','Axit sunfuric đặc 98 %: háo nước, oxi hóa mạnh, gây bỏng nặng.',{H2SO4d:3},1),
 Sug:R('đường','Đường saccarozơ (rắn)','Đường kính trắng.',{Sug:2},0), NH3:R('NH₃','Dung dịch NH₃ 1M','Dung dịch amoniac.',{NH3:2},2), KSCN:R('KSCN','Dung dịch KSCN','Thuốc thử nhận biết ion Fe³⁺.',{KSCN:0.5},1),
 Li:R('Li','Mẩu liti','Kim loại kiềm nhẹ nhất.',{Li:2},0), Kk:R('K','Mẩu kali','Kim loại kiềm hoạt động rất mạnh.',{K:2},0),
 mud:R('nước đục','Nước đục (phù sa)','Nước có các hạt đất sét lơ lửng.',{mud:2},10,{col:'#B8A07A'}), alum:R('phèn','Dung dịch phèn chua','KAl(SO₄)₂·12H₂O, dùng làm trong nước.',{alum:1},1),
 Hex:R('C₆H₁₄','Hexan','Hiđrocacbon no, lỏng, không tan trong nước.',{Hex:2},2), C2H4:R('C₂H₄','Khí etilen (sục vào)','Sục khí etilen điều chế từ etanol và H₂SO₄ đặc.',{C2H4:1},0), C2H2:R('C₂H₂','Khí axetilen (sục vào)','Sục khí axetilen điều chế từ CaC₂ và nước.',{C2H2:1},0),
 KMnO4d:R('KMnO₄','Dung dịch thuốc tím loãng','Dung dịch KMnO₄ màu tím.',{KMnO4d:0.1},2,{col:'#8E2C9A'}), Tol:R('Tollens','Thuốc thử Tollens','Dung dịch AgNO₃ trong NH₃ (phức [Ag(NH₃)₂]OH).',{Tol:0.5},2),
 EtOH:R('C₂H₅OH','Etanol','Ancol etylic khan.',{EtOH:4},2), Gly:R('glixerol','Glixerol','Ancol ba chức, lỏng sánh.',{Gly:3},1), CH3CHO:R('CH₃CHO','Dung dịch anđehit axetic','Anđehit đơn giản.',{CH3CHO:1},1),
 Ace:R('axeton','Axeton','Xeton đơn giản nhất, có nhóm CH₃CO–.',{Ace:2},1), Phenol:R('phenol','Dung dịch phenol','Phenol ít tan trong nước lạnh nên vẩn đục. Độc, ăn da.',{Phenol:0.5},2,{col:'#EDEDE6'}),
 fat:R('dầu ăn','Dầu ăn (chất béo)','Trieste của glixerol với axit béo.',{fat:1},2,{col:'#F2E3A0'}), Glu:R('glucozơ','Dung dịch glucozơ','Đường nho.',{Glu:1},2), Sac:R('saccarozơ','Dung dịch saccarozơ','Đường mía.',{Sac:1},2),
 cotton:R('bông','Bông (xenlulozơ)','Sợi bông gần như xenlulozơ nguyên chất.',{cell:1},0), Svay:R('Svayde','Nước Svayde','Dung dịch [Cu(NH₃)₄](OH)₂ hòa tan xenlulozơ.',{Svay:1},2,{col:'#1F3FA8'}),
 MeNH2:R('CH₃NH₂','Dung dịch metylamin','Amin bậc một, mùi khai.',{MeNH2:2},2), Anil:R('anilin','Anilin','Amin thơm, gần như không làm đổi màu quỳ.',{Anil:0.5},1), egg:R('trứng','Dung dịch lòng trắng trứng','Chứa protein anbumin.',{egg:1},2)
});
/* ========== chia bàn ========== */
const {D,H,orig}=BENCHIFY('hoa','pu','Phản ứng vô cơ');
D.benches.push(['hc','Hữu cơ, tách chất'],['td','Chuẩn độ, pH'],['ts','Tốc độ, cân bằng, nhiệt'],['dh','Pin điện, điện phân'],['nt','Nguyên tử, phân tử']);
D.cats.forEach(c=>{ if(c.n==='Muối') c.items.push('NaF','NaBr','NaI','KSCN','alum'); if(c.n==='Kim loại') c.items.push('Li','Kk'); if(c.n==='Oxit và chất khác') c.items.push('Sp','Sug','mud','Cl2w','Br2w'); if(c.n==='Axit') c.items.push('H2SO4d'); if(c.n==='Bazơ') c.items.push('NH3'); });
const vessels=['beaker','tube','flask'];
D.cats.push({n:'Thử màu ngọn lửa',bench:'pu',items:['flame']},
 {n:'Dụng cụ chứa',bench:'hc',items:vessels.slice()},{n:'Đun, tách và tinh chế',bench:'hc',items:['lamp','rack','distill','sepf']},
 {n:'Hiđrocacbon',bench:'hc',items:['Hex','C2H4','C2H2','Br2w','KMnO4d']},{n:'Ancol, phenol, anđehit, axit',bench:'hc',items:['EtOH','Gly','Phenol','CH3CHO','Ace','AcOH','H2SO4d','Tol']},
 {n:'Este, chất béo, cacbohiđrat',bench:'hc',items:['fat','Glu','Sac','starch','I2','cotton','Svay']},{n:'Amin, protein',bench:'hc',items:['MeNH2','Anil','egg']},
 {n:'Thuốc thử chung',bench:'hc',items:['NaOH','CuSO4','HCl','HNO3','FeCl3','Na','Mg','Na2CO3','NaCl','quy','pp','water']},{n:'Dụng cụ thử khí',bench:'hc',items:['splint','litmus']},
 {n:'Chuẩn độ',bench:'td',items:['burette','tflask','phmeter']},{n:'Đo pH',bench:'td',items:['phcup']},
 {n:'Tốc độ phản ứng',bench:'ts',items:['rateapp']},{n:'Cân bằng hóa học',bench:'ts',items:['eqtube']},{n:'Năng lượng hóa học',bench:'ts',items:['calor2']},
 {n:'Pin điện',bench:'dh',items:['gcell','fruit']},{n:'Điện phân, ăn mòn',bench:'dh',items:['elec','corr']},
 {n:'Cấu tạo nguyên tử',bench:'nt',items:['atom','ptable']},{n:'Liên kết, phân tử',bench:'nt',items:['mol3d','nacl']});
const its=(s,b,t)=>s.items.filter(o=>o.bench===b&&(!t||o.t===t)), one=(s,b,t)=>s.items.find(o=>o.bench===b&&o.t===t);
const txt=(c,t,x,y,o)=>{ o=o||{}; c.fillStyle=o.c||css('--ink'); c.font=(o.w||400)+' '+(o.s||12)+'px '+css(o.f||'--f-body'); c.textAlign=o.a||'center'; c.textBaseline=o.b||'alphabetic'; c.fillText(t,x,y); c.textBaseline='alphabetic'; };
const beakerShape=(c,x,y,w,h)=>{ c.beginPath(); c.moveTo(x-w/2,y-h/2); c.lineTo(x-w/2+3,y+h/2); c.lineTo(x+w/2-3,y+h/2); c.lineTo(x+w/2,y-h/2); };
function lcd(c,x,y,w,t,sz){ c.fillStyle='#2A3341'; c.fillRect(x-w/2-4,y-14,w+8,26); c.fillStyle='#0C1A10'; c.fillRect(x-w/2,y-10,w,18); txt(c,t,x,y+4,{c:'#9EF29A',w:600,s:sz||12,f:'--f-mono'}); }
const hexA=(h,a)=>{ const n=parseInt(h.slice(1),16); return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'; };
/* ---------- thử màu ngọn lửa (bàn vô cơ) ---------- */
const FLAME={LiCl:['LiCl','Li⁺','#C8102E','đỏ tía'],NaCl:['NaCl','Na⁺','#FFB000','vàng'],KCl:['KCl','K⁺','#9B5FC0','tím'],CaCl2:['CaCl₂','Ca²⁺','#E2552D','đỏ cam'],SrCl2:['SrCl₂','Sr²⁺','#E0201B','đỏ son'],BaCl2:['BaCl₂','Ba²⁺','#9ACD32','lục vàng'],CuCl2:['CuCl₂','Cu²⁺','#2EB872','xanh lục']};
T.flame={n:'Đèn khí và dây platin',kind:'equip',w:120,h:180,d:'Nhúng dây platin vào dung dịch muối rồi hơ trên ngọn lửa không màu để nhận biết ion kim loại qua màu ngọn lửa.',p:{salt:'NaCl'},props:[{k:'salt',l:'Dung dịch muối trên dây',type:'select',o:Object.keys(FLAME).map(k=>[k,FLAME[k][0]])}],
 draw(c,o,s){ const f=FLAME[o.p.salt], t=(s&&s.time)||0, fl=1+0.08*Math.sin(t*12); c.fillStyle='#4A586A'; c.fillRect(-10,10,20,60); c.fillRect(-30,68,60,10); const g=c.createRadialGradient(0,-25,2,0,-25,34*fl); g.addColorStop(0,'rgba(255,255,255,.9)'); g.addColorStop(.35,hexA(f[2],.85)); g.addColorStop(1,hexA(f[2],0)); c.fillStyle=g; c.beginPath(); c.ellipse(0,-22,16*fl,40*fl,0,0,7); c.fill();
  c.strokeStyle='#B8C2D0'; c.lineWidth=2; c.beginPath(); c.moveTo(55,-70); c.lineTo(4,-30); c.stroke(); c.beginPath(); c.arc(4,-30,3,0,7); c.stroke(); if(!o.icon) txt(c,f[0]+': '+f[3],0,96,{s:12,w:600}); }};
H.pu={tap(s,o){ if(o.t==='flame'){ const f=FLAME[o.p.salt]; BENCH.note('Ngọn lửa có màu '+f[3]+': nhận biết ion '+f[1]+'.','good'); return true; } return orig.tap?orig.tap.call(D,s,o):false; },
 tick(s,dt){ const a=orig.tick.call(D,s,dt); return a||its(s,'pu','flame').length>0; }};
/* ---------- bàn hữu cơ: chưng cất, chiết ---------- */
T.distill={n:'Bộ chưng cất thường',kind:'equip',w:430,h:300,d:'Bình cầu có nhiệt kế ở cổ, ống sinh hàn và bình hứng. Bật đun để tách chất lỏng có nhiệt độ sôi khác nhau.',p:{mix:'eth'},props:[{k:'mix',l:'Hỗn hợp trong bình cầu',type:'select',o:[['eth','Rượu 40° (50 mL)'],['oil','Vỏ bưởi + nước (lôi cuốn hơi nước)']]}],
 draw(c,o,s){ const q=(s&&s.x.dist_hc)||{}, Tp=q.Th||25; c.strokeStyle=css('--ink'); c.lineWidth=1.6; c.fillStyle='rgba(180,210,235,.35)'; c.beginPath(); c.arc(-140,40,50,0,7); c.fill(); c.stroke();
  c.fillStyle=o.p.mix==='oil'?'rgba(240,210,120,.6)':'rgba(170,205,235,.7)'; c.beginPath(); c.arc(-140,40,48,0.15*PI,0.85*PI); c.closePath(); c.fill(); c.fillRect(-150,-60,20,70); c.strokeRect(-150,-60,20,70); c.fillStyle='#C0392B'; c.fillRect(-142,-110,4,90);
  c.strokeStyle=css('--ink'); c.beginPath(); c.moveTo(-130,-40); c.lineTo(60,30); c.stroke(); c.save(); c.translate(-30,0); c.rotate(0.35); c.fillStyle='rgba(120,180,230,.25)'; c.fillRect(-80,-12,170,24); c.strokeRect(-80,-12,170,24); c.restore();
  c.fillStyle='rgba(180,210,235,.35)'; beakerShape(c,110,80,70,90); c.fill(); c.stroke(); const vh=Math.min(80,(q.V||0)*1.6); c.fillStyle=o.p.mix==='oil'?'rgba(240,235,215,.9)':'rgba(170,205,235,.8)'; c.fillRect(77,125-vh,66,vh);
  if(q.on){ const g=c.createRadialGradient(-140,110,2,-140,110,20); g.addColorStop(0,'rgba(255,240,180,.95)'); g.addColorStop(1,'rgba(255,120,20,0)'); c.fillStyle=g; c.beginPath(); c.ellipse(-140,110,10,20,0,0,7); c.fill(); }
  if(q.boil){ c.fillStyle='#fff'; const t=(s&&s.time)||0; for(let i=0;i<8;i++){ c.beginPath(); c.arc(-170+((i*13+t*40)%60),60-((i*17+t*30)%30),2.5,0,7); c.fill(); } if(q.drip){ c.fillStyle='rgba(120,170,230,.9)'; c.beginPath(); c.arc(62,40+((t*60)%20),3,0,7); c.fill(); } }
  if(!o.icon){ lcd(c,-140,-125,70,vn(Tp,1)+' °C'); txt(c,'Đã hứng: '+vn(q.V||0,1)+' mL',110,145,{s:12}); } }};
T.sepf={n:'Phễu chiết',kind:'equip',w:150,h:300,d:'Phễu chiết có khóa: lắc để chất tan phân bố giữa hai dung môi không trộn lẫn, để yên cho tách lớp rồi mở khóa chiết lớp dưới.',p:{sys:'iod'},props:[{k:'sys',l:'Hệ chất',type:'select',o:[['iod','Nước iot + hexan'],['oil','Dầu ăn + nước'],['ess','Nước chưng cất vỏ bưởi (có tinh dầu)']]}],
 draw(c,o,s){ const q=(s&&s.x.sep_hc&&s.x.sep_hc[o.id])||{st:'new',out:0}, sysd=SEPS[o.p.sys]; c.save(); c.beginPath(); c.moveTo(-50,-110); c.lineTo(50,-110); c.lineTo(8,40); c.lineTo(8,70); c.lineTo(-8,70); c.lineTo(-8,40); c.closePath(); c.clip();
  const topY=-90, mid=-20+q.out*60; if(q.st==='mix'){ c.fillStyle=sysd.mix; c.fillRect(-60,topY,120,160); } else { c.fillStyle=q.st==='new'?sysd.top0:sysd.top; c.fillRect(-60,topY,120,mid-topY); c.fillStyle=q.st==='new'?sysd.bot0:sysd.bot; c.fillRect(-60,mid,120,Math.max(0,70-mid-q.out*20)); }
  c.restore(); c.strokeStyle=css('--ink'); c.lineWidth=1.6; c.beginPath(); c.moveTo(-50,-110); c.lineTo(50,-110); c.lineTo(8,40); c.lineTo(8,70); c.moveTo(-8,70); c.lineTo(-8,40); c.lineTo(-50,-110); c.stroke(); c.fillStyle='#4A586A'; c.fillRect(-14,48,28,8); c.fillRect(-4,-124,8,14);
  c.fillStyle='rgba(180,210,235,.35)'; beakerShape(c,0,120,60,50); c.fill(); c.stroke(); if(q.out>0){ c.fillStyle=sysd.bot; c.fillRect(-27,144-q.out*30,54,q.out*30); } if(!o.icon) txt(c,q.st==='mix'?'đang lắc':q.st==='new'?'chưa lắc':'đã tách lớp',0,-130,{s:11,c:css('--muted')}); }};
const SEPS={iod:{top0:'rgba(245,245,240,.9)',bot0:'rgba(181,101,29,.55)',mix:'rgba(170,90,120,.5)',top:'rgba(140,60,150,.75)',bot:'rgba(230,220,200,.55)',msg:'Iot tan trong hexan tốt hơn trong nước nên chuyển sang lớp hexan (lớp trên, màu tím); lớp nước bên dưới nhạt màu. Mở khóa để lấy lớp nước ra, giữ lại dung dịch iot trong hexan.'},
 oil:{top0:'rgba(242,227,160,.85)',bot0:'rgba(170,205,235,.6)',mix:'rgba(230,225,190,.8)',top:'rgba(242,227,160,.85)',bot:'rgba(170,205,235,.6)',msg:'Dầu ăn không tan trong nước và nhẹ hơn nước nên nổi thành lớp trên. Mở khóa để chiết lớp nước ở dưới.'},
 ess:{top0:'rgba(240,235,215,.9)',bot0:'rgba(240,235,215,.9)',mix:'rgba(240,235,215,.9)',top:'rgba(240,210,110,.85)',bot:'rgba(200,220,235,.6)',msg:'Để yên, tinh dầu bưởi nhẹ hơn nước tách thành lớp mỏng phía trên. Chiết bỏ lớp nước để thu tinh dầu.'}};
function distStep(s,dt){ const o=one(s,'hc','distill'); if(!o) return false; const q=s.x.dist_hc||(s.x.dist_hc={Th:25,Tp:25,Ve:20,Vw:30,V:0,VeOut:0,pts:[],on:false,mix:o.p.mix}); if(q.mix!==o.p.mix){ Object.assign(q,{Th:25,Tp:25,Ve:o.p.mix==='oil'?0.6:20,Vw:o.p.mix==='oil'?49.4:30,V:0,VeOut:0,pts:[],on:false,mix:o.p.mix}); }
  if(!q.on){ q.Th+= (25-q.Th)*dt*0.1; q.boil=false; q.drip=false; return false; } const sp=4*dt, x=q.Ve/Math.max(1e-6,q.Ve+q.Vw);
  const bp=o.p.mix==='oil'?99.2:100-22*Math.pow(x,0.6); if(q.Tp<bp){ q.Tp=Math.min(bp,q.Tp+sp*2.2); q.Th+=(Math.max(25,q.Tp-25)-q.Th)*0.02*sp; q.boil=false; q.drip=false; return true; }
  q.boil=true; const y=o.p.mix==='oil'?0.012:x<0.02?x*8:Math.min(0.89,0.5+0.9*x), headT=o.p.mix==='oil'?98.8:78.3+21.7*Math.pow(1-y,1.6); q.Th+=(headT-q.Th)*Math.min(1,0.5*sp); if(q.Th>headT-1.5){ q.drip=true; const r=0.6*sp, de=Math.min(q.Ve,y*r); q.Ve-=de; q.Vw=Math.max(0,q.Vw-(r-de)); q.V+=r; q.VeOut+=de; q.Tp=bp;
   if(!q.pts.length||q.V-q.pts[q.pts.length-1][0]>0.4) q.pts.push([q.V,q.Th]); if(q.Vw<=0.5){ q.on=false; } } return true; }
H.hc={tip:'Thả hóa chất (khung nét đứt) vào ống nghiệm hoặc cốc; đặt ống nghiệm trên đèn cồn để đun. Bộ chưng cất và phễu chiết điều khiển ở khung bên phải.',
 tick(s,dt){ const a=orig.tick.call(D,s,dt); const b=distStep(s,dt); return a||b||!!one(s,'hc','distill'); },
 panel(s,el,light){ const dO=one(s,'hc','distill'), sp=its(s,'hc','sepf');
  if(light){ if(dO&&$('#dsT',el)){ const q=s.x.dist_hc||{}; $('#dsT',el).textContent=vn(q.Th||25,1)+' °C'; $('#dsV',el).textContent=vn(q.V||0,1)+' mL'; $('#dsE',el).textContent=q.V>0.01?vn(q.VeOut/q.V*100,0)+' %':'—'; const cv=$('#dsCh',el); if(cv&&(s._dk=(s._dk||0)+1)%10===0) dsChart(s,cv); } return; }
  if(s.items.some(o=>o.bench==='hc'&&T[o.t].accepts)) orig.panel.call(D,s,el,false); else el.innerHTML=''; let h='';
  if(dO){ const q=s.x.dist_hc||{}; h+='<h3>Chưng cất</h3><div class="row"><button class="btn pri sm" id="dsOn">'+(q.on?'Tắt đèn đun':'Bật đèn đun')+'</button><button class="btn sm" id="dsRst">Thay hỗn hợp mới</button></div><div class="kv"><div><span>Nhiệt độ hơi ở cổ bình</span><b id="dsT">'+vn(q.Th||25,1)+' °C</b></div><div><span>Thể tích đã hứng</span><b id="dsV">'+vn(q.V||0,1)+' mL</b></div><div><span>Hàm lượng etanol trong phần cất</span><b id="dsE">'+(q.V>0.01?vn(q.VeOut/q.V*100,0)+' %':'—')+'</b></div></div><canvas class="chart" id="dsCh" style="height:150px" aria-label="Nhiệt độ hơi theo thể tích phần cất"></canvas><p class="hint">'+(dO.p.mix==='eth'?'Etanol sôi ở 78,3 °C, nước sôi ở 100 °C. Phần cất đầu giàu etanol; khi nhiệt độ ở cổ bình tăng nhanh lên gần 100 °C là etanol đã gần hết.':'Hơi nước kéo theo tinh dầu (lôi cuốn hơi nước) ở dưới 100 °C; phần cất có tinh dầu nổi thành lớp mỏng, dùng phễu chiết để tách.')+'</p>'; }
  sp.forEach(o=>{ const q=(s.x.sep_hc||{})[o.id]||{st:'new',out:0}; h+='<h3>Phễu chiết</h3><div class="row"><button class="btn sm" data-sp="mix" data-id="'+o.id+'">Lắc đều</button><button class="btn sm" data-sp="set" data-id="'+o.id+'">Để yên</button><button class="btn sm" data-sp="out" data-id="'+o.id+'"'+(q.st==='sep'?'':' disabled')+'>Mở khóa chiết lớp dưới</button></div><p class="hint">'+(q.st==='sep'?SEPS[o.p.sys].msg:q.st==='mix'?'Hai chất lỏng đang trộn lẫn tạm thời; để yên cho tách lớp.':'Lắc phễu để chất tan phân bố giữa hai dung môi.')+'</p>'; });
  if(h) el.insertAdjacentHTML('afterbegin',h);
  const b=$('#dsOn',el); if(b){ b.onclick=()=>{ const q=s.x.dist_hc||(distStep(s,0),s.x.dist_hc); q.on=!q.on; BENCH.change(true); }; $('#dsRst',el).onclick=()=>{ delete s.x.dist_hc; distStep(s,0); BENCH.change(true); }; const cv=$('#dsCh',el); if(cv) dsChart(s,cv); }
  $$('[data-sp]',el).forEach(x=>x.onclick=()=>{ const m=(s.x.sep_hc=s.x.sep_hc||{}), q=m[x.dataset.id]||(m[x.dataset.id]={st:'new',out:0}), a=x.dataset.sp; if(a==='mix') q.st='mix'; if(a==='set'&&q.st!=='new') q.st='sep'; if(a==='set'&&q.st==='new') q.st='new'; if(a==='out') q.out=1; BENCH.change(true); }); }};
function dsChart(s,cv){ const q=s.x.dist_hc; if(!q) return; drawChart(cv,{x0:0,x1:Math.max(10,q.V*1.1),y0:60,y1:105,series:[{pts:q.pts,color:css('--c1')}],xlab:'V phần cất (mL)',ylab:'T (°C)'}); }
/* ========== CHUẨN ĐỘ, pH ========== */
const TIT={NaOH:['NaOH',-1],HCl:['HCl',1],KMnO4:['KMnO₄',0]}, ANA={HCl:'HCl',AcOH:'CH₃COOH',NaOH:'NaOH',Fe2:'FeSO₄ (trong H₂SO₄)'};
function titState(s){ const b=one(s,'td','burette'), f=one(s,'td','tflask'); if(!b||!f) return null; const q=s.x.ti_td||(s.x.ti_td={V:0,pts:[],auto:false}); let Ca=f.p.Ca==='x'?(s.x.hid_td||(s.x.hid_td=+(0.06+(window.MEAS?MEAS.rng('hid|'+(s.x.tpl_td||s.x.title_td||''))():Math.random())*0.1).toFixed(3))):+f.p.Ca;
  /* giai đoạn 4: ẩn số theo mã máy (mỗi máy một nồng độ). Quy trình buret (s.x.bu_td): chưa tráng buret bằng dung dịch chuẩn thì nước còn đọng làm loãng dung dịch chuẩn khoảng 3 %;
     chưa đuổi bọt khí ở đầu buret thì 0,3 mL bọt khí bị tính vào số chỉ buret. Cả hai làm thể tích đọc được lớn hơn thật, nồng độ tính ra lớn hơn. */
  const bu=s.x.bu_td||{}; return {b:b,f:f,q:q,Ca:Ca,cf:bu.rinse?1:0.97,bub:bu.fill?0:0.3}; }
function titPH(st,V){ const {b,f,Ca}=st, Cb=+b.p.C*(st.cf||1); V=Math.max(0,V-(st.bub||0)); const Va=+f.p.Va, Vt=(Va+V)/1000, na=Ca*Va/1000, nb=Cb*V/1000;
  if(f.p.an==='HCl'&&b.p.tit==='NaOH'){ const d=(na-nb)/Vt; return d>1e-7?-Math.log10(d):d<-1e-7?14+Math.log10(-d):7; }
  if(f.p.an==='NaOH'&&b.p.tit==='HCl'){ const d=(nb-na)/Vt; return d>1e-7?-Math.log10(d):d<-1e-7?14+Math.log10(-d):7; }
  if(f.p.an==='AcOH'&&b.p.tit==='NaOH'){ const Ka=1.8e-5; if(nb<1e-12){ const c=na/Vt; return -Math.log10((-Ka+Math.sqrt(Ka*Ka+4*Ka*c))/2); } if(nb<na-1e-9) return 4.74+Math.log10(nb/(na-nb)); if(Math.abs(nb-na)<1e-9){ const c=na/Vt, Kb=1e-14/Ka; return 14+Math.log10(Math.sqrt(Kb*c)); } return 14+Math.log10((nb-na)/Vt); }
  return null; }
function titEq(st){ const {b,f,Ca}=st, Cb=b.p.C*(st.cf||1); return (f.p.an==='Fe2'?Ca*f.p.Va/(5*Cb):Ca*f.p.Va/Cb)+(st.bub||0); }
function indColor(ind,p){ if(ind==='pp'){ if(p<8.2) return null; return ['#E0218A',Math.min(.75,0.15+(p-8.2)*0.35),'hồng']; } if(ind==='mo'){ return p<3.1?['#D9342B',.65,'đỏ']:p<4.4?['#F08A24',.6,'da cam']:['#F2C230',.55,'vàng']; } return null; }
function flaskColor(st){ const {b,f,q}=st; if(f.p.an==='Fe2'){ const ve=titEq(st); return q.V>ve+0.02?['#C2187F',Math.min(.6,0.15+(q.V-ve)*0.6),'hồng tím']:['#E8DFA8',.35,'vàng rất nhạt']; } const p=titPH(st,q.V); return p==null?null:indColor(f.p.ind,p); }
Object.assign(T,{
 burette:{n:'Buret 50 mL trên giá',kind:'equip',w:90,h:420,d:'Chứa dung dịch chuẩn đã biết nồng độ. Mở khóa ở khung bên phải để nhỏ dung dịch xuống bình tam giác.',p:{tit:'NaOH',C:0.1},props:[{k:'tit',l:'Dung dịch chuẩn',type:'select',o:[['NaOH','NaOH'],['HCl','HCl'],['KMnO4','KMnO₄']]},{k:'C',l:'Nồng độ',type:'select',num:true,o:[[0.02,'0,02 M'],[0.05,'0,05 M'],[0.1,'0,1 M'],[0.2,'0,2 M']]}],
  draw(c,o,s){ const q=(s&&s.x.ti_td)||{V:0}; c.fillStyle='#4A586A'; c.fillRect(-40,200,80,10); c.fillRect(-36,-200,6,400); c.fillRect(-36,-150,40,6); c.fillStyle='rgba(190,215,240,.35)'; c.strokeStyle=css('--ink'); c.lineWidth=1.2; c.fillRect(-8,-190,16,300); c.strokeRect(-8,-190,16,300);
   const lv=-180+Math.min(50,q.V)*5.8; c.fillStyle=o.p.tit==='KMnO4'?'rgba(142,44,154,.75)':'rgba(170,205,235,.8)'; c.fillRect(-7,lv,14,110-lv); c.fillStyle=css('--muted'); for(let i=0;i<=50;i+=5){ c.fillRect(8,-180+i*5.8,i%10?3:6,1); if(i%10===0&&!o.icon) txt(c,String(i),22,-176+i*5.8,{s:8,c:css('--muted')}); }
   c.fillStyle='#4A586A'; c.fillRect(-12,110,24,8); c.beginPath(); c.moveTo(-3,118); c.lineTo(3,118); c.lineTo(1,140); c.lineTo(-1,140); c.fill(); if(q.auto){ c.fillStyle=o.p.tit==='KMnO4'?'#8E2C9A':'#7FB3E0'; c.beginPath(); c.arc(0,148+((s.time*80)%14),2.5,0,7); c.fill(); } }},
 tflask:{n:'Bình tam giác chứa dung dịch cần chuẩn độ',kind:'equip',w:120,h:140,d:'Đặt ngay dưới buret. Chọn chất, thể tích lấy bằng pipet và chất chỉ thị.',p:{an:'HCl',Ca:'x',Va:10,ind:'pp'},props:[{k:'an',l:'Dung dịch cần xác định',type:'select',o:Object.keys(ANA).map(k=>[k,ANA[k]])},{k:'Ca',l:'Nồng độ',type:'select',o:[['x','Chưa biết (cần xác định)'],['0.05','0,05 M'],['0.1','0,1 M']]},{k:'Va',l:'Thể tích lấy',type:'select',num:true,o:[[10,'10 mL'],[20,'20 mL'],[25,'25 mL']]},{k:'ind',l:'Chất chỉ thị',type:'select',o:[['pp','Phenolphtalein'],['mo','Metyl da cam'],['none','Không dùng']]}],
  draw(c,o,s){ const st=s&&titState(s), col=st?flaskColor(st):null, v=st?(+o.p.Va+st.q.V):+o.p.Va; c.save(); c.beginPath(); c.moveTo(-14,-60); c.lineTo(-14,-25); c.lineTo(-55,60); c.lineTo(55,60); c.lineTo(14,-25); c.lineTo(14,-60); c.closePath(); c.clip(); const lv=58-Math.min(80,v*0.9); c.fillStyle='rgba(170,205,235,.55)'; c.fillRect(-60,lv,120,80); if(col){ c.fillStyle=col[0]; c.globalAlpha=col[1]; c.fillRect(-60,lv,120,80); c.globalAlpha=1; } c.restore();
   c.strokeStyle=css('--ink'); c.lineWidth=1.8; c.beginPath(); c.moveTo(-14,-60); c.lineTo(-14,-25); c.lineTo(-55,60); c.lineTo(55,60); c.lineTo(14,-25); c.lineTo(14,-60); c.stroke(); if(!o.icon) txt(c,ANA[o.p.an],0,80,{s:11,c:css('--muted')}); }},
 phmeter:{n:'Máy đo pH cầm tay',kind:'equip',w:80,h:150,d:'Nhúng đầu đo vào dung dịch trong bình tam giác hoặc cốc mẫu đặt gần nhất để đọc pH.',p:{},
  draw(c,o,s){ c.fillStyle='#2F3B4C'; c.fillRect(-30,-70,60,80); c.strokeStyle='#5B6A82'; c.lineWidth=3; c.beginPath(); c.moveTo(0,10); c.lineTo(0,70); c.stroke(); let v=null; if(s&&!o.icon){ const t=nearPH(s,o); v=t?t.p:null; } c.fillStyle='#0C1A10'; c.fillRect(-24,-60,48,26); txt(c,v==null?'--.-':vn(v,2),0,-41,{c:'#9EF29A',w:600,s:13,f:'--f-mono'}); txt(c,'pH',0,-15,{c:'#AEB9C8',s:10}); }},
 phcup:{n:'Cốc mẫu dung dịch đời sống',kind:'equip',w:80,h:90,d:'Một cốc nhỏ chứa dung dịch thường gặp. Nhỏ chất chỉ thị vạn năng (màu hiện trên cốc) hoặc dùng máy đo pH.',p:{sm:'chanh'},props:[],
  draw(c,o){ const m=SAMP[o.p.sm], col=univ(m[1]); c.fillStyle=col; c.globalAlpha=.75; c.fillRect(-28,-10,56,40); c.globalAlpha=1; c.strokeStyle=css('--ink'); c.lineWidth=1.6; beakerShape(c,0,5,60,60); c.stroke(); if(!o.icon) txt(c,m[0],0,52,{s:11}); }}
});
const SAMP={dd:['Dịch vị dạ dày',1.5],chanh:['Nước chanh',2.2],giam:['Giấm ăn',2.9],ga:['Nước ngọt có ga',3.3],mua:['Nước mưa axit',4.3],phen:['Nước đất phèn',4.0],cafe:['Cà phê',5.0],sua:['Sữa tươi',6.6],cat:['Nước cất',7.0],mau:['Máu',7.4],bien:['Nước biển',8.1],soda:['Dung dịch baking soda',8.3],xp:['Nước xà phòng',10.0],voi:['Nước vôi trong',12.4]};
T.phcup.props=[{k:'sm',l:'Mẫu',type:'select',o:Object.keys(SAMP).map(k=>[k,SAMP[k][0]])}];
function univ(p){ const st=[[1,'#D7263D'],[3,'#F46036'],[5,'#F9C80E'],[7,'#7BC043'],[9,'#2E86AB'],[11,'#3D348B'],[13,'#5B2A86']]; for(let i=1;i<st.length;i++) if(p<=st[i][0]) return st[i-1][1]; return st[st.length-1][1]; }
function nearPH(s,m){ let best=null; s.items.filter(o=>o.bench==='td'&&(o.t==='tflask'||o.t==='phcup')).forEach(o=>{ const d=Math.hypot(o.x-m.x,o.y-(m.y+70)); if(d<200&&(!best||d<best.d)){ let p; if(o.t==='phcup') p=SAMP[o.p.sm][1]; else { const st=titState(s); p=st?titPH(st,st.q.V):(o.p.an==='Fe2'?1.2:o.p.an==='NaOH'?13:o.p.an==='AcOH'?2.9:1); if(p==null) p=1.2; } best={d:d,p:p,o:o}; } }); return best; }
/* buret, máy đo pH là dụng cụ đo (giai đoạn 3): buret đọc tới 0,05 mL, máy đo pH 0,01; có nhiễu mỗi lần đọc. Điểm cuối ghi vào sổ thí nghiệm. */
const BUR={range:[0,50],unit:'mL',div:0.05,dec:2,noise:0.02,overrange:'pin',name:'Buret'}, PHM={range:[0,14],unit:'',div:0.01,dec:2,noise:0.02,overrange:'pin',name:'Máy đo pH'};
function burRead(s,st){ return window.MEAS?MEAS.read(BUR,st.q.V,{s:s,key:'bur',kind:'buret'}):{v:st.q.V,text:vn(st.q.V,2)+' mL'}; }
function phRead(s,p,i){ if(!window.MEAS) return {v:p,text:vn(p,2)}; return MEAS.read(PHM,p,{s:s,key:'ph'+(i==null?'':'|'+i),kind:'phmeter'}); }
function tiCfg(s,st){ const fe=st.f.p.an==='Fe2'; return {cols:[{k:'V',l:'V '+TIT[st.b.p.tit][0],u:'mL',dec:2,err:0.05}],level:window.MEAS?MEAS.level('hoa',s.x.title_td):'lap',example:(fe?'5*':'')+String(st.b.p.C)+'*V/'+st.f.p.Va,
  hint:'Mỗi lần chuẩn độ: nạp lại buret (Làm lại), nhỏ tới điểm cuối (chỉ thị vừa đổi màu) rồi bấm Ghi số chỉ buret. Làm ít nhất 3 lần; thêm cột tính để tự tính nồng độ.'}; }
H.td={own:true,tip:'Đặt buret, bình tam giác (ngay dưới buret) và máy đo pH (đầu đo ở trong bình). Nhỏ dung dịch chuẩn bằng các nút ở khung bên phải.',
 tick(s,dt){ s.time=(s.time||0)+dt; const st=titState(s); if(st&&st.q.auto){ titAdd(s,st,0.6*dt); return true; } /* nhỏ đều 0,6 mL/s; trước đây chậm lại gần điểm tương đương nên lộ đáp án */ return its(s,'td','phcup').length>0&&false; },
 panel(s,el,light){ const st=titState(s);
  if(light){ if(st&&$('#tiV',el)){ $('#tiV',el).textContent=burRead(s,st).text; const p=titPH(st,st.q.V); $('#tiP',el).textContent=one(s,'td','phmeter')&&p!=null?phRead(s,p).text:'—'; const col=flaskColor(st); $('#tiC',el).textContent=col?col[2]:'không màu'; const cv=$('#tiCh',el); if(cv&&(s._tk=(s._tk||0)+1)%6===0) tiChart(s,st,cv); } return; }
  let h=''; if(st){ const p=titPH(st,st.q.V), col=flaskColor(st), pm=one(s,'td','phmeter'), fe=st.f.p.an==='Fe2';
   const bad=(fe&&st.b.p.tit!=='KMnO4')||(!fe&&st.b.p.tit==='KMnO4')||(st.f.p.an==='NaOH'&&st.b.p.tit!=='HCl')||((st.f.p.an==='HCl'||st.f.p.an==='AcOH')&&st.b.p.tit!=='NaOH');
   h+='<h3>Chuẩn độ</h3>'+(bad?'<p class="msg bad">Dung dịch chuẩn không phù hợp với chất cần xác định. Chọn NaOH để chuẩn độ axit, HCl để chuẩn độ bazơ, KMnO₄ để chuẩn độ Fe²⁺.</p>':'')+'<div class="kv"><div><span>Số chỉ buret ('+TIT[st.b.p.tit][0]+' đã nhỏ)</span><b id="tiV">'+burRead(s,st).text+'</b></div><div><span>pH (máy đo)</span><b id="tiP">'+(pm&&p!=null?phRead(s,p).text:'—')+'</b></div><div><span>Màu dung dịch trong bình</span><b id="tiC">'+(col?col[2]:'không màu')+'</b></div></div>'+
    '<div class="row"><button class="btn sm" data-ti="1">+1 mL</button><button class="btn sm" data-ti="0.1">+0,1 mL</button><button class="btn sm" data-ti="0.05">+1 giọt</button><button class="btn pri sm" id="tiAuto">'+(st.q.auto?'Khóa buret':'Mở khóa nhỏ liên tục')+'</button><button class="btn sm" id="tiRst">Làm lại</button></div><div class="row"><button class="btn sm" id="tiEnd">Ghi số chỉ buret ở điểm cuối</button></div>'+(p!=null?'<canvas class="chart" id="tiCh" style="height:170px" aria-label="Đường cong chuẩn độ"></canvas>':'');
   if(window.NOTEBOOK){ const old=s.x.end_td; if(old&&old.length){ const d=NOTEBOOK.state(s,'ti_td'); if(!d.rows.length) old.forEach(r=>d.rows.push({V:r[0]})); delete s.x.end_td; } h+=NOTEBOOK.html(s,'ti_td',tiCfg(s,st)); }
   h+='<p class="hint">'+(fe?'5Fe²⁺ + MnO₄⁻ + 8H⁺ → 5Fe³⁺ + Mn²⁺ + 4H₂O, nên C(Fe²⁺) = 5·C(KMnO₄)·V/V(Fe²⁺).':'Tại điểm tương đương n(axit) = n(bazơ): C = C<sub>chuẩn</sub>·V<sub>chuẩn</sub>/V<sub>mẫu</sub>.')+'</p>';
   if(st.f.p.Ca==='x'&&BENCH.done(s)){ const R=window.NOTEBOOK?NOTEBOOK.rows(s,'ti_td',tiCfg(s,st)).map(r=>r.V).filter(v=>typeof v==='number'):[];
     if(R.length){ const avg=R.reduce((a,b)=>a+b,0)/R.length, C=(fe?5:1)*st.b.p.C*avg/st.f.p.Va; h+='<p class="msg">Đáp án: nồng độ thật '+vn(st.Ca,4)+' M. Từ thể tích trung bình đã ghi ('+vn(avg,2)+' mL) tính được '+vn(C,4)+' M, lệch '+vn(Math.abs(C-st.Ca)/st.Ca*100,1)+' %.</p>'; }
     else h+='<p class="msg">Đáp án: nồng độ thật '+vn(st.Ca,4)+' M. Chưa ghi điểm cuối chuẩn độ nào để so sánh.</p>'; }
   h+='<p class="hint">'+(fe?'Không cần chất chỉ thị: giọt KMnO₄ dư đầu tiên làm dung dịch có màu hồng bền.':st.f.p.an==='AcOH'?'Axit yếu: điểm tương đương có pH > 7 nên dùng phenolphtalein, không dùng metyl da cam.':'Gần điểm tương đương pH thay đổi đột ngột (bước nhảy pH), nên phải nhỏ từng giọt và lắc đều.')+'</p>'; }
  its(s,'td','phcup').forEach((o,i)=>{ if(i===0) h+='<h3>pH của các mẫu</h3><div class="tbl"><table class="t"><thead><tr><th>Mẫu</th><th>pH</th><th>Môi trường</th></tr></thead><tbody>'; const p=SAMP[o.p.sm][1]; h+='<tr><td>'+SAMP[o.p.sm][0]+'</td><td>'+(one(s,'td','phmeter')?phRead(s,p,'c'+i).text:'cần máy đo')+'</td><td>'+(p<6.5?'axit':p>7.5?'bazơ':'gần trung tính')+'</td></tr>'; if(i===its(s,'td','phcup').length-1) h+='</tbody></table></div><p class="hint">Màu trên cốc là màu của chất chỉ thị vạn năng: đỏ (axit mạnh) → vàng → xanh lục (trung tính) → xanh lam → tím (bazơ mạnh).</p>'; });
  if(!h) h='<h3>Chuẩn độ, pH</h3><p class="hint">Đặt buret và bình tam giác để chuẩn độ, hoặc các cốc mẫu và máy đo pH để đo pH.</p>';
  el.innerHTML=h; if(!st) return;
  $$('[data-ti]',el).forEach(b=>b.onclick=()=>{ titAdd(s,st,+b.dataset.ti); BENCH.change(true); });
  $('#tiAuto',el).onclick=()=>{ st.q.auto=!st.q.auto; BENCH.change(true); }; $('#tiRst',el).onclick=()=>{ s.x.ti_td={V:0,pts:[],auto:false}; BENCH.change(true); };
  $('#tiEnd',el).onclick=()=>{ const r=burRead(s,st); if(window.NOTEBOOK) NOTEBOOK.add(s,'ti_td',{V:r.v}); BENCH.note('Ghi số chỉ buret: '+r.text+'.'); BENCH.change(); };
  if(window.NOTEBOOK) NOTEBOOK.bind(el,s,'ti_td',tiCfg(s,st));
  const cv=$('#tiCh',el); if(cv) tiChart(s,st,cv); }};
function titAdd(s,st,dv){ const q=st.q, c0=flaskColor(st), n0=c0?c0[2]:'không màu'; q.V=Math.min(50,+(q.V+dv).toFixed(3)); const p=titPH(st,q.V); if(p!=null&&one(s,'td','phmeter')){ const r=phRead(s,p,q.pts.length); q.pts.push([window.MEAS?MEAS.round(q.V,0.05):q.V,r.v]); } const c1=flaskColor(st), n1=c1?c1[2]:'không màu'; if(n1!==n0) BENCH.note('Dung dịch trong bình chuyển từ '+n0+' sang '+n1+' ở V = '+vn(q.V,2)+' mL.','good'); if(q.V>=50) q.auto=false; }
/* đường cong chuẩn độ: trước khi kết thúc chỉ có các điểm đã đo (khung trục theo số liệu, không theo điểm tương đương ẩn);
   sau khi bấm Kết thúc và xem đáp án mới vẽ đường lí thuyết và vạch V tương đương */
function tiChart(s,st,cv){ const q=st.q, done=BENCH.done(s), mx=q.pts.reduce((a,p)=>Math.max(a,p[0]),0), ser=[], o={y0:0,y1:14,xlab:'V (mL)',ylab:'pH'};
  let x1=Math.max(10,Math.ceil((mx*1.15+1)/5)*5);
  if(done){ const ve=titEq(st); x1=Math.max(x1,Math.ceil(ve*2/5)*5); const th=[]; for(let v=0;v<=x1;v+=x1/200){ const p=titPH(st,v); if(p!=null) th.push([v,p]); } ser.push({pts:th,color:css('--line'),w:1.2,dash:true}); o.vlines=[{x:ve,t:'V tương đương'}]; }
  ser.push({pts:q.pts,type:'dot',color:css('--c1'),r:3}); drawChart(cv,Object.assign(o,{x0:0,x1:Math.min(50,x1),series:ser})); }
/* ========== TỐC ĐỘ, CÂN BẰNG, NHIỆT ========== */
const RSYS={caco3:['CaCO₃ + HCl','CO₂'],zn:['Zn + HCl','H₂'],h2o2:['H₂O₂ phân hủy','O₂']};
function rateK(o){ const p=o.p; let k={caco3:0.012,zn:0.006,h2o2:0.0006}[p.sys]; if(p.sys!=='h2o2') k*=p.C; else k*=p.C/1; k*=Math.pow(2,(p.T-25)/10); if(p.sys!=='h2o2'&&p.form==='bot') k*=5; if(p.sys==='h2o2'&&p.cat) k*=60; return k; }
Object.assign(T,{
 rateapp:{n:'Bình phản ứng nối xi lanh đo khí',kind:'equip',w:360,h:220,d:'Đo thể tích khí sinh ra theo thời gian để so sánh tốc độ phản ứng khi thay đổi nồng độ, nhiệt độ, diện tích bề mặt, chất xúc tác.',p:{sys:'caco3',C:1,T:25,form:'cuc',cat:false},props:[{k:'sys',l:'Phản ứng',type:'select',o:Object.keys(RSYS).map(k=>[k,RSYS[k][0]])},{k:'C',l:'Nồng độ dung dịch',type:'select',num:true,o:[[0.5,'0,5 M'],[1,'1 M'],[2,'2 M']]},{k:'T',l:'Nhiệt độ',type:'range',min:15,max:65,step:5,u:'°C',dec:0},{k:'form',l:'Chất rắn',type:'select',o:[['cuc','Dạng cục (viên)'],['bot','Dạng bột']],show:o=>o.p.sys!=='h2o2'},{k:'cat',l:'Thêm xúc tác MnO₂',type:'bool',show:o=>o.p.sys==='h2o2'}],
  draw(c,o,s){ const q=(s&&s.x.rt_ts)||{V:0,on:false}, V=Math.min(100,q.V||0), t=(s&&s.time)||0; c.strokeStyle=css('--ink'); c.lineWidth=1.6; c.fillStyle='rgba(180,210,235,.35)'; c.beginPath(); c.moveTo(-150,-30); c.lineTo(-150,-10); c.lineTo(-180,70); c.lineTo(-80,70); c.lineTo(-110,-10); c.lineTo(-110,-30); c.closePath(); c.fill(); c.stroke();
   c.fillStyle='rgba(170,205,235,.7)'; c.fillRect(-172,35,85,33); if(q.on&&q.V<q.Vm-0.5){ c.fillStyle='#fff'; for(let i=0;i<10;i++){ c.beginPath(); c.arc(-165+((i*17+t*30)%70),65-((i*11+t*40)%30),2,0,7); c.fill(); } }
   c.fillStyle=o.p.form==='bot'&&o.p.sys!=='h2o2'?'#EEE':'#DDD'; if(o.p.sys!=='h2o2'){ if(o.p.form==='bot'){ for(let i=0;i<20;i++){ c.beginPath(); c.arc(-165+i*3.6,66,1.6,0,7); c.fill(); } } else { c.beginPath(); c.arc(-140,62,7,0,7); c.fill(); c.beginPath(); c.arc(-122,64,6,0,7); c.fill(); } } else if(o.p.cat){ c.fillStyle='#222'; for(let i=0;i<14;i++){ c.beginPath(); c.arc(-160+i*5,67,1.6,0,7); c.fill(); } }
   c.beginPath(); c.moveTo(-130,-30); c.lineTo(-130,-60); c.lineTo(-20,-60); c.stroke(); c.fillStyle='rgba(190,215,240,.4)'; c.fillRect(-20,-75,200,30); c.strokeRect(-20,-75,200,30); const px=-20+V*1.8; c.fillStyle='#5B6A82'; c.fillRect(px,-74,6,28); c.fillRect(px+6,-62,190-px,4);
   c.fillStyle=css('--muted'); for(let i=0;i<=100;i+=10){ c.fillRect(-20+i*1.8,-45,1,i%50?4:7); if(i%50===0&&!o.icon) txt(c,String(i),-20+i*1.8,-30,{s:9,c:css('--muted')}); } if(!o.icon){ lcd(c,120,10,80,vn(q.t||0,0)+' s'); txt(c,vn(V,1)+' mL '+RSYS[o.p.sys][1],80,55,{s:12,w:600}); } }},
 eqtube:{n:'Ống nghiệm cân bằng trong cốc điều nhiệt',kind:'equip',w:200,h:200,d:'Ống nghiệm kín chứa hệ cân bằng, nhúng trong cốc nước có nhiệt độ điều chỉnh được.',p:{sys:'NO2',T:25},props:[{k:'sys',l:'Hệ cân bằng',type:'select',o:[['NO2','2NO₂ (nâu) ⇌ N₂O₄ (không màu)'],['AcONa','CH₃COONa + phenolphtalein']]},{k:'T',l:'Nhiệt độ nước',type:'range',min:0,max:90,step:5,u:'°C',dec:0}],
  draw(c,o){ const e=eqCalc(o), wc=o.p.T<10?'rgba(200,225,250,.7)':o.p.T>60?'rgba(250,200,170,.55)':'rgba(170,205,235,.45)'; c.fillStyle=wc; c.strokeStyle=css('--ink'); c.lineWidth=1.6; beakerShape(c,0,30,150,120); c.fill(); c.stroke(); if(o.p.T<10){ c.fillStyle='rgba(255,255,255,.8)'; for(let i=0;i<5;i++) c.fillRect(-55+i*24,0+(i%2)*20,16,14); }
   c.fillStyle=e.col; c.fillRect(-12,-70,24,120); c.strokeRect(-12,-70,24,120); c.fillStyle='#7A5230'; c.fillRect(-14,-80,28,12); if(!o.icon) txt(c,o.p.T+' °C',0,108,{s:12,w:600}); }},
 calor2:{n:'Cốc giữ nhiệt (nhiệt lượng kế đơn giản)',kind:'equip',w:220,h:220,d:'Cốc xốp có nắp và nhiệt kế. Chọn quá trình rồi bấm Trộn để theo dõi nhiệt độ.',p:{proc:'neut'},props:[{k:'proc',l:'Quá trình',type:'select',o:[['neut','25 mL HCl 1M + 25 mL NaOH 1M'],['nh4no3','Hòa tan 5 g NH₄NO₃ vào 50 mL nước'],['naoh','Hòa tan 2 g NaOH rắn vào 50 mL nước'],['cao','Cho 2,8 g CaO vào 50 mL nước']]}],
  draw(c,o,s){ const q=(s&&s.x.cal_ts)||{T:25}; c.fillStyle='#F2EEE6'; c.strokeStyle=css('--ink'); c.lineWidth=1.6; c.beginPath(); c.moveTo(-60,-50); c.lineTo(-50,80); c.lineTo(50,80); c.lineTo(60,-50); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#D9D2C4'; c.fillRect(-66,-62,132,12); c.fillStyle='#C0392B'; c.fillRect(20,-110,5,150); c.fillStyle='#EEE'; c.fillRect(19,-110,7,60); if(!o.icon) lcd(c,-30,-90,70,vn(q.T,1)+' °C'); }}
});
function eqCalc(o){ const Tk=o.p.T+273.15; if(o.p.sys==='NO2'){ const K=170*Math.exp(57200/8.314*(1/Tk-1/298.15)), C0=0.04; const a=(-1+Math.sqrt(1+8*K*C0))/(4*K), b=(C0-a)/2, f=a/C0; return {a:a,b:b,f:f,col:'rgba(150,70,25,'+(0.1+f*0.85)+')',K:K}; }
  const p=8.88+0.013*(o.p.T-25); return {p:p,col:p<8.2?'rgba(240,240,240,.6)':'rgba(224,33,138,'+Math.min(.8,0.1+(p-8.2)*0.55)+')'}; }
const CPROC={neut:{dH:-57.3,n:0.025,m:50,lbl:'H⁺ + OH⁻ → H₂O'},nh4no3:{dH:25.7,n:5/80,m:55,lbl:'NH₄NO₃(s) → NH₄⁺(aq) + NO₃⁻(aq)'},naoh:{dH:-44.5,n:0.05,m:52,lbl:'NaOH(s) → Na⁺(aq) + OH⁻(aq)'},cao:{dH:-65.2,n:0.05,m:52.8,lbl:'CaO(s) + H₂O(l) → Ca(OH)₂'}};
H.ts={own:true,tip:'Chọn bình phản ứng rồi đổi nồng độ, nhiệt độ, dạng chất rắn hoặc chất xúc tác; bấm Bắt đầu và lưu đường cong để so sánh.',
 tick(s,dt){ s.time=(s.time||0)+dt; let ch=false; const ra=one(s,'ts','rateapp'), q=s.x.rt_ts; if(ra&&q&&q.on){ q.t+=dt*4; q.V=q.Vm*(1-Math.exp(-q.k*q.t)); if(!q.pts.length||q.t-q.pts[q.pts.length-1][0]>=2) q.pts.push([q.t,q.V]); if(q.t>300||q.V>q.Vm-0.2){ q.on=false; BENCH.change(true); } ch=true; }
   const cl=one(s,'ts','calor2'), cq=s.x.cal_ts; if(cl&&cq&&cq.on){ cq.t+=dt*3; const P=CPROC[cq.proc], dT=-P.dH*1000*P.n/(P.m*4.18); cq.T=25+dT*(1-Math.exp(-cq.t/6))*Math.exp(-cq.t/900); if(!cq.pts.length||cq.t-cq.pts[cq.pts.length-1][0]>=1) cq.pts.push([cq.t,cq.T]); cq.ext=dT>0?Math.max(cq.ext,cq.T):Math.min(cq.ext,cq.T); if(cq.t>120) cq.on=false; ch=true; } return ch||!!(ra&&q&&q.on); },
 panel(s,el,light){ const ra=one(s,'ts','rateapp'), eqs=its(s,'ts','eqtube'), cl=one(s,'ts','calor2');
  if(light){ const q=s.x.rt_ts; if(q&&$('#rtV',el)){ $('#rtV',el).textContent=vn(q.V,1)+' mL'; $('#rtT',el).textContent=vn(q.t,0)+' s'; } const cq=s.x.cal_ts; if(cq&&$('#clT',el)) $('#clT',el).textContent=vn(cq.T,2)+' °C'; if((s._rk=(s._rk||0)+1)%8===0){ const a=$('#rtCh',el); if(a) rtChart(s,a); const b=$('#clCh',el); if(b) clChart(s,b); } return; }
  let h=''; if(ra){ const q=s.x.rt_ts||{V:0,t:0}; h+='<h3>Tốc độ phản ứng: '+RSYS[ra.p.sys][0]+'</h3><div class="row"><button class="btn pri sm" id="rtGo">Bắt đầu đo</button><button class="btn sm" id="rtSave"'+(q.pts&&q.pts.length>2?'':' disabled')+'>Lưu đường cong</button><button class="btn sm" id="rtClr">Xóa các đường đã lưu</button></div><div class="kv"><div><span>Thời gian</span><b id="rtT">'+vn(q.t||0,0)+' s</b></div><div><span>Thể tích khí</span><b id="rtV">'+vn(q.V||0,1)+' mL</b></div></div><canvas class="chart" id="rtCh" style="height:180px" aria-label="Thể tích khí theo thời gian"></canvas>';
   const R0=s.x.runs_ts||[]; if(R0.length) h+='<div class="tbl"><table class="t"><thead><tr><th>Đường</th><th>Điều kiện</th><th>Tốc độ trung bình 20 s đầu (mL/s)</th></tr></thead><tbody>'+R0.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.lbl)+'</td><td>'+vn(r.v20,2)+'</td></tr>').join('')+'</tbody></table></div>';
   h+='<p class="hint">Tăng nồng độ, nhiệt độ (hệ số Van’t Hoff γ ≈ 2: tăng 10 °C tốc độ tăng khoảng 2 lần), diện tích bề mặt hoặc thêm chất xúc tác đều làm tăng tốc độ phản ứng; lượng khí cuối cùng không đổi nếu lượng chất ban đầu như nhau.</p>'; }
  eqs.forEach(o=>{ const e=eqCalc(o); if(o.p.sys==='NO2') h+='<h3>Cân bằng 2NO₂ ⇌ N₂O₄ (ΔH = −57 kJ)</h3><div class="kv"><div><span>Hằng số cân bằng K<sub>C</sub> ở '+o.p.T+' °C</span><b>'+vn(e.K,1)+'</b></div><div><span>[NO₂] (màu nâu)</span><b>'+vn(e.a,4)+' M</b></div><div><span>[N₂O₄] (không màu)</span><b>'+vn(e.b,4)+' M</b></div></div><p class="hint">Chiều thuận tỏa nhiệt. Khi tăng nhiệt độ, cân bằng chuyển dịch theo chiều thu nhiệt (chiều nghịch, tạo thêm NO₂) nên màu nâu đậm hơn; ngâm vào nước đá thì màu nhạt đi (nguyên lí Le Chatelier).</p>';
   else h+='<h3>Thủy phân CH₃COONa</h3><div class="kv"><div><span>pH ở '+o.p.T+' °C</span><b>'+vn(e.p,2)+'</b></div></div><p class="hint">CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ là quá trình thu nhiệt: khi đun nóng, cân bằng chuyển dịch theo chiều thuận, [OH⁻] tăng nên màu hồng của phenolphtalein đậm hơn.</p>'; });
  if(cl){ const cq=s.x.cal_ts||{T:25,pts:[]}, P=CPROC[cl.p.proc]; h+='<h3>Năng lượng hóa học</h3><div class="row"><button class="btn pri sm" id="clGo">Trộn và bắt đầu đo</button></div><div class="kv"><div><span>Nhiệt độ</span><b id="clT">'+vn(cq.T,2)+' °C</b></div><div><span>Quá trình</span><b>'+P.lbl+'</b></div></div><canvas class="chart" id="clCh" style="height:150px" aria-label="Nhiệt độ theo thời gian"></canvas>';
   if(cq.pts&&cq.pts.length>20&&!cq.on){ const dT=cq.ext-25, q=P.m*4.18*dT, dH=-q/P.n/1000; h+='<p>ΔT ≈ '+vn(dT,2)+' °C; Q = m·c·ΔT = '+vn(q,0)+' J; ΔH ≈ −Q/n = <b>'+vn(dH,1)+' kJ/mol</b> ('+(dH<0?'tỏa nhiệt':'thu nhiệt')+(BENCH.done(s)?'; giá trị tham khảo '+vn(P.dH,1)+' kJ/mol, lệch '+vn(Math.abs((dH-P.dH)/P.dH)*100,0)+' %':'')+').</p>'; } }
  if(!h) h='<h3>Tốc độ, cân bằng, nhiệt</h3><p class="hint">Mở mẫu gợi ý hoặc đặt bình phản ứng đo khí, ống cân bằng, cốc giữ nhiệt lên bàn.</p>';
  el.innerHTML=h; const on=(id,f)=>{ const b=$('#'+id,el); if(b) b.onclick=f; };
  on('rtGo',()=>{ s.x.rt_ts={on:true,t:0,V:0,pts:[[0,0]],k:rateK(ra),Vm:ra.p.sys==='h2o2'?60:Math.min(95,48*ra.p.C+12),lbl:RSYS[ra.p.sys][0]+', '+vn(ra.p.C,1)+' M, '+ra.p.T+' °C'+(ra.p.sys!=='h2o2'?(ra.p.form==='bot'?', bột':', cục'):(ra.p.cat?', có MnO₂':', không xúc tác'))}; BENCH.change(true); });
  on('rtSave',()=>{ const q=s.x.rt_ts; const p20=q.pts.find(p=>p[0]>=20)||q.pts[q.pts.length-1]; (s.x.runs_ts=s.x.runs_ts||[]).push({lbl:q.lbl,pts:q.pts.slice(),v20:p20[1]/Math.max(1,p20[0])}); BENCH.change(); }); on('rtClr',()=>{ s.x.runs_ts=[]; BENCH.change(); });
  on('clGo',()=>{ s.x.cal_ts={on:true,t:0,T:25,pts:[[0,25]],proc:cl.p.proc,ext:25}; BENCH.change(true); });
  const a=$('#rtCh',el); if(a) rtChart(s,a); const b=$('#clCh',el); if(b) clChart(s,b); }};
function rtChart(s,cv){ const runs=(s.x.runs_ts||[]), q=s.x.rt_ts, cols=[css('--c2'),css('--c3'),css('--c4')||'#888',css('--muted')]; const ser=runs.map((r,i)=>({pts:r.pts,color:cols[i%4],w:1.6})); if(q&&q.pts) ser.push({pts:q.pts,color:css('--c1'),w:2.4}); drawChart(cv,{x0:0,x1:Math.max(60,...ser.map(x=>x.pts.length?x.pts[x.pts.length-1][0]:0)),y0:0,y1:100,series:ser,xlab:'t (s)',ylab:'V khí (mL)'}); }
function clChart(s,cv){ const q=s.x.cal_ts; if(!q) return; const lo=Math.min(...q.pts.map(p=>p[1])), hi=Math.max(...q.pts.map(p=>p[1])); drawChart(cv,{x0:0,x1:Math.max(60,q.t),y0:Math.floor(lo-2),y1:Math.ceil(hi+2),series:[{pts:q.pts,color:css('--c1')}],xlab:'t (s)',ylab:'T (°C)'}); }
/* ========== PIN ĐIỆN, ĐIỆN PHÂN ========== */
const E0={Mg:[-2.37,'Mg²⁺/Mg','#C9CED6'],Al:[-1.66,'Al³⁺/Al','#D4D8DD'],Zn:[-0.76,'Zn²⁺/Zn','#9AA3AD'],Fe:[-0.44,'Fe²⁺/Fe','#6B6F75'],Ni:[-0.26,'Ni²⁺/Ni','#A7A9A0'],Pb:[-0.13,'Pb²⁺/Pb','#5E6670'],Cu:[0.34,'Cu²⁺/Cu','#B5652E'],Ag:[0.80,'Ag⁺/Ag','#C8CCD2']};
const metalOpt=Object.keys(E0).map(k=>[k,k+' (E° = '+vn(E0[k][0],2)+' V)']);
const FRUIT={chanh:['Quả chanh',0.85],cam:['Quả cam',0.8],khoai:['Củ khoai tây',0.7],muoi:['Cốc nước muối',0.75]};
const ELEC={CuSO4:['Dung dịch CuSO₄, điện cực than chì',{k:'Cu',a:'O₂'}],CuSO4Cu:['Dung dịch CuSO₄, anot bằng đồng (tinh chế đồng)',{k:'Cu',a:'Cu tan'}],NaCl:['Dung dịch NaCl, không màng ngăn (nước Javel)',{k:'H₂',a:'Cl₂ → NaClO'}],NaClm:['Dung dịch NaCl, có màng ngăn',{k:'H₂ + NaOH',a:'Cl₂'}],H2SO4:['Dung dịch H₂SO₄ loãng (điện phân nước)',{k:'H₂',a:'O₂'}]};
Object.assign(T,{
 gcell:{n:'Pin điện hóa (pin Galvani)',kind:'equip',w:420,h:260,d:'Hai điện cực kim loại nhúng trong dung dịch muối của chúng, nối bằng cầu muối và vôn kế.',p:{a:'Zn',b:'Cu',bridge:true},props:[{k:'a',l:'Điện cực bên trái',type:'select',o:metalOpt},{k:'b',l:'Điện cực bên phải',type:'select',o:metalOpt},{k:'bridge',l:'Có cầu muối',type:'bool'}],
  draw(c,o,s){ const E=gcE(o), t=(s&&s.time)||0; [[-110,o.p.a],[110,o.p.b]].forEach(q=>{ c.fillStyle=q[1]==='Cu'?'rgba(61,139,217,.35)':'rgba(170,205,235,.4)'; c.strokeStyle=css('--ink'); c.lineWidth=1.6; beakerShape(c,q[0],50,130,120); c.fill(); c.stroke(); c.fillStyle=E0[q[1]][2]; c.fillRect(q[0]-8,-50,16,130); c.strokeRect(q[0]-8,-50,16,130); if(!o.icon) txt(c,q[1],q[0],125,{s:12,w:600}); });
   if(o.p.bridge){ c.strokeStyle='#C9B98A'; c.lineWidth=12; c.beginPath(); c.moveTo(-60,60); c.lineTo(-60,-10); c.lineTo(60,-10); c.lineTo(60,60); c.stroke(); } c.strokeStyle='#C0392B'; c.lineWidth=2; c.beginPath(); c.moveTo(-110,-50); c.lineTo(-110,-100); c.lineTo(-30,-100); c.moveTo(30,-100); c.lineTo(110,-100); c.lineTo(110,-50); c.stroke(); c.fillStyle=css('--surface'); c.strokeStyle=css('--ink'); c.beginPath(); c.arc(0,-100,26,0,7); c.fill(); c.stroke(); txt(c,'V',0,-108,{s:12,w:700}); txt(c,vn(Math.abs(E),2),0,-88,{s:11,f:'--f-mono'});
   if(Math.abs(E)>0.01&&!o.icon){ const dir=E>0?1:-1; c.fillStyle='#2F6FE4'; for(let i=0;i<4;i++){ const u=((t*0.5+i/4)%1), x=-110+u*220; c.beginPath(); c.arc(dir>0?x:-x,-100,3,0,7); c.fill(); } } }},
 fruit:{n:'Pin trái cây',kind:'equip',w:360,h:200,d:'Cắm hai thanh kim loại khác nhau vào quả chanh (hoặc khoai tây, nước muối); có thể mắc nối tiếp nhiều quả để thắp sáng đèn LED.',p:{fr:'chanh',pair:'CuZn',n:1},props:[{k:'fr',l:'Chất điện li',type:'select',o:Object.keys(FRUIT).map(k=>[k,FRUIT[k][0]])},{k:'pair',l:'Cặp điện cực',type:'select',o:[['CuZn','Đồng – Kẽm'],['CuFe','Đồng – Sắt'],['FeZn','Sắt – Kẽm'],['CuCu','Đồng – Đồng']]},{k:'n',l:'Số quả mắc nối tiếp',type:'range',min:1,max:4,step:1,dec:0}],
  draw(c,o){ const V=fruitV(o), led=V>=1.8; for(let i=0;i<o.p.n;i++){ const x=-130+i*70; c.fillStyle=o.p.fr==='chanh'?'#E7D53A':o.p.fr==='cam'?'#F08A24':o.p.fr==='khoai'?'#C9A26B':'rgba(170,205,235,.6)'; c.beginPath(); c.ellipse(x,40,30,24,0,0,7); c.fill(); c.strokeStyle=css('--ink'); c.lineWidth=1.2; c.stroke(); c.fillStyle='#B5652E'; c.fillRect(x-14,0,5,34); c.fillStyle=o.p.pair==='CuZn'||o.p.pair==='FeZn'?'#9AA3AD':o.p.pair==='CuFe'?'#6B6F75':'#B5652E'; c.fillRect(x+9,0,5,34); }
   c.fillStyle=led?'#FF4444':'#7A2A2A'; c.beginPath(); c.arc(150,-40,12,0,7); c.fill(); if(led){ c.fillStyle='rgba(255,80,80,.3)'; c.beginPath(); c.arc(150,-40,26,0,7); c.fill(); } if(!o.icon){ lcd(c,140,20,70,vn(V,2)+' V'); } }},
 elec:{n:'Bình điện phân',kind:'equip',w:300,h:260,d:'Bình chứa dung dịch điện li, hai điện cực nối nguồn một chiều. Điều chỉnh cường độ dòng điện, bật nguồn ở khung bên phải.',p:{el:'CuSO4',I:1},props:[{k:'el',l:'Hệ điện phân',type:'select',o:Object.keys(ELEC).map(k=>[k,ELEC[k][0]])},{k:'I',l:'Cường độ dòng điện',type:'range',min:0.2,max:3,step:0.1,u:'A',dec:1}],
  draw(c,o,s){ const q=(s&&s.x.el_dh)||{t:0,on:false}, t=(s&&s.time)||0, f=Math.min(1,q.t/7200); let col='rgba(170,205,235,.45)'; if(o.p.el.indexOf('CuSO4')===0) col='rgba(61,139,217,'+(o.p.el==='CuSO4'?0.55*(1-f*0.85)+0.08:0.5)+')'; c.fillStyle=col; c.strokeStyle=css('--ink'); c.lineWidth=1.6; beakerShape(c,0,40,220,150); c.fill(); c.stroke();
   if(o.p.el==='NaClm'){ c.strokeStyle='#9AA3AD'; c.setLineDash([4,3]); c.beginPath(); c.moveTo(0,-30); c.lineTo(0,110); c.stroke(); c.setLineDash([]); }
   [[-60,'−','#3A3A3A'],[60,'+','#3A3A3A']].forEach((e,i)=>{ c.fillStyle=(i===1&&o.p.el==='CuSO4Cu')?'#B5652E':'#3A3A3A'; c.fillRect(e[0]-7,-60,14,150); if(i===0&&o.p.el.indexOf('CuSO4')===0&&q.t>0){ c.fillStyle='#B5652E'; c.fillRect(e[0]-9,-20,18,110); } txt(c,e[1],e[0],-70,{s:16,w:700}); });
   c.fillStyle='#2F3B4C'; c.fillRect(-40,-120,80,30); txt(c,q.on?vn(o.p.I,1)+' A':'TẮT',0,-100,{c:'#9EF29A',s:12,f:'--f-mono'}); c.strokeStyle='#C0392B'; c.lineWidth=2; c.beginPath(); c.moveTo(-60,-60); c.lineTo(-60,-105); c.lineTo(-40,-105); c.moveTo(40,-105); c.lineTo(60,-105); c.lineTo(60,-60); c.stroke();
   if(q.on){ c.fillStyle='rgba(255,255,255,.9)'; const gasK=!(o.p.el.indexOf('CuSO4')===0), gasA=o.p.el!=='CuSO4Cu'; for(let i=0;i<8;i++){ const yy=100-((t*50+i*14)%120); if(gasK){ c.beginPath(); c.arc(-60+(i%3-1)*8,yy,2.4,0,7); c.fill(); } if(gasA){ c.beginPath(); c.arc(60+(i%3-1)*8,yy,2.4,0,7); c.fill(); } } } }},
 corr:{n:'Bộ thí nghiệm ăn mòn kim loại',kind:'equip',w:440,h:220,d:'Bốn cốc nước muối: đinh sắt; đinh sắt quấn dây đồng; đinh sắt nối với kẽm; đinh sắt ngâm trong dầu. Theo dõi theo số ngày.',p:{},
  draw(c,o,s){ const d=(s&&s.x.cor_dh)?s.x.cor_dh.d:0; const C=[['Fe',1],['Fe + Cu',3],['Fe + Zn',0],['Fe trong dầu',0.03]]; C.forEach((k,i)=>{ const x=-165+i*110, r=Math.min(1,d*k[1]/14); c.fillStyle=i===3?'rgba(242,227,160,.6)':'rgba(170,205,235,.4)'; c.strokeStyle=css('--ink'); c.lineWidth=1.4; beakerShape(c,x,40,80,110); c.fill(); c.stroke();
   c.fillStyle='#6B6F75'; c.fillRect(x-4,-40,8,120); if(r>0){ c.fillStyle='rgba(160,70,28,'+(0.2+r*0.7)+')'; c.fillRect(x-6,-20+40*(1-r),12,100*r); for(let j=0;j<r*12;j++){ c.beginPath(); c.arc(x+(j%5-2)*6,90-j*1.5,2,0,7); c.fill(); } }
   if(i===1){ c.strokeStyle='#B5652E'; c.lineWidth=2; for(let j=0;j<5;j++){ c.beginPath(); c.moveTo(x-6,-10+j*12); c.lineTo(x+6,-4+j*12); c.stroke(); } } if(i===2){ c.fillStyle='#9AA3AD'; c.fillRect(x+10,0,10,60*(1-Math.min(0.6,d/40))); }
   if(!o.icon) txt(c,k[0],x,110,{s:11}); }); if(!o.icon) txt(c,'Ngày thứ '+vn(d,0),0,-80,{s:13,w:600}); }}
});
function gcE(o){ return o.p.bridge?E0[o.p.b][0]-E0[o.p.a][0]:0; }
function fruitV(o){ const m={CuZn:1.1,CuFe:0.78,FeZn:0.32,CuCu:0}[o.p.pair]; return m*FRUIT[o.p.fr][1]*o.p.n; }
H.dh={own:true,tip:'Chọn thiết bị để đổi kim loại, dung dịch, cường độ dòng điện; bật nguồn hoặc tua thời gian ở khung bên phải.',
 tick(s,dt){ s.time=(s.time||0)+dt; let ch=its(s,'dh','gcell').length>0; const q=s.x.el_dh; if(q&&q.on&&one(s,'dh','elec')){ q.t+=dt*120; ch=true; } const cr=s.x.cor_dh; if(cr&&cr.run){ cr.d=Math.min(30,cr.d+dt*1.5); if(cr.d>=30) cr.run=false; ch=true; } return ch; },
 panel(s,el,light){ const el2=one(s,'dh','elec');
  if(light){ const q=s.x.el_dh; if(q&&el2&&$('#elOut',el)) $('#elOut',el).innerHTML=elOut(el2,q); return; }
  let h=''; its(s,'dh','gcell').forEach(o=>{ const E=gcE(o), an=E>=0?o.p.a:o.p.b, ca=E>=0?o.p.b:o.p.a; h+='<h3>Pin điện hóa</h3>'+(o.p.bridge?'<div class="kv"><div><span>Sức điện động E<sub>pin</sub> = E°<sub>catot</sub> − E°<sub>anot</sub></span><b>'+vn(Math.abs(E),2)+' V</b></div><div><span>Anot (cực âm, bị oxi hóa)</span><b>'+an+' → '+E0[an][1].split('/')[0]+' + '+(an==='Ag'?'':an==='Al'?'3':'2')+'e</b></div><div><span>Catot (cực dương)</span><b>'+E0[ca][1]+'</b></div></div><p class="hint">Sơ đồ pin: (−) '+an+' | '+E0[an][1].split('/')[0]+' || '+E0[ca][1].split('/')[0]+' | '+ca+' (+). Electron đi từ anot sang catot ở mạch ngoài.'+(o.p.a===o.p.b?' Hai điện cực giống nhau nên không có suất điện động.':'')+'</p>':'<p class="msg bad">Không có cầu muối: mạch hở, vôn kế chỉ 0.</p>'); });
  its(s,'dh','fruit').forEach(o=>{ const V=fruitV(o); h+='<h3>Pin trái cây</h3><div class="kv"><div><span>Hiệu điện thế</span><b>'+vn(V,2)+' V</b></div><div><span>Đèn LED (cần khoảng 1,8 V)</span><b>'+(V>=1.8?'sáng':'không sáng')+'</b></div></div><p class="hint">Dịch chanh (axit xitric) là chất điện li; kẽm bị oxi hóa ở cực âm, H⁺ nhận electron ở cực đồng. Hai điện cực cùng kim loại không tạo ra dòng điện. Mắc nối tiếp nhiều quả để tăng hiệu điện thế.</p>'; });
  if(el2){ const q=s.x.el_dh||{t:0,on:false}; h+='<h3>Điện phân</h3><div class="row"><button class="btn pri sm" id="elOn">'+(q.on?'Tắt nguồn':'Bật nguồn')+'</button><button class="btn sm" id="elRst">Thay dung dịch mới</button></div><div id="elOut">'+elOut(el2,q)+'</div>'; }
  if(one(s,'dh','corr')){ const cr=s.x.cor_dh||{d:0}; h+='<h3>Ăn mòn kim loại</h3><div class="row"><button class="btn pri sm" id="crGo">'+(cr.run?'Tạm dừng':'Theo dõi theo ngày')+'</button><button class="btn sm" id="crRst">Làm lại</button></div><p class="hint">Sắt quấn dây đồng gỉ nhanh nhất: Fe (cực âm) bị ăn mòn điện hóa vì Cu có thế điện cực lớn hơn. Sắt nối với kẽm hầu như không gỉ: kẽm hoạt động mạnh hơn bị ăn mòn thay (bảo vệ bằng phương pháp điện hóa, kẽm là vật hi sinh). Dầu ngăn sắt tiếp xúc với nước và oxi.</p>'; }
  if(!h) h='<h3>Pin điện, điện phân</h3><p class="hint">Đặt pin điện hóa, pin trái cây, bình điện phân hoặc bộ ăn mòn lên bàn.</p>';
  el.innerHTML=h; const on=(id,f)=>{ const b=$('#'+id,el); if(b) b.onclick=f; };
  on('elOn',()=>{ const q=s.x.el_dh||(s.x.el_dh={t:0,on:false}); q.on=!q.on; BENCH.change(true); }); on('elRst',()=>{ s.x.el_dh={t:0,on:false}; BENCH.change(true); });
  on('crGo',()=>{ const cr=s.x.cor_dh||(s.x.cor_dh={d:0,run:false}); cr.run=!cr.run; BENCH.change(true); }); on('crRst',()=>{ s.x.cor_dh={d:0,run:false}; BENCH.change(true); }); }};
function elOut(o,q){ const F=96485, n=o.p.I*q.t/F, sys=ELEC[o.p.el][1]; let r='<div class="kv"><div><span>Thời gian điện phân</span><b>'+vn(q.t/60,1)+' phút</b></div><div><span>Điện lượng q = I·t</span><b>'+vn(o.p.I*q.t,0)+' C</b></div><div><span>Số mol electron n = q/F</span><b>'+vn(n*1000,2)+' mmol</b></div>';
  if(o.p.el.indexOf('CuSO4')===0) r+='<div><span>Catot: Cu²⁺ + 2e → Cu</span><b>'+vn(n/2*64,3)+' g Cu</b></div><div><span>Anot</span><b>'+(o.p.el==='CuSO4'?'2H₂O → O₂ + 4H⁺ + 4e: '+vn(n/4*24.79*1000,1)+' mL O₂':'Cu → Cu²⁺ + 2e: tan '+vn(n/2*64,3)+' g Cu')+'</b></div>';
  else if(o.p.el==='H2SO4') r+='<div><span>Catot: 2H⁺ + 2e → H₂</span><b>'+vn(n/2*24.79*1000,1)+' mL</b></div><div><span>Anot: 2H₂O → O₂ + 4H⁺ + 4e</span><b>'+vn(n/4*24.79*1000,1)+' mL</b></div>';
  else r+='<div><span>Catot: 2H₂O + 2e → H₂ + 2OH⁻</span><b>'+vn(n/2*24.79*1000,1)+' mL H₂</b></div><div><span>Anot: 2Cl⁻ → Cl₂ + 2e</span><b>'+(o.p.el==='NaCl'?'Cl₂ phản ứng ngay với NaOH: '+vn(n/2*1000,2)+' mmol NaClO':vn(n/2*24.79*1000,1)+' mL Cl₂')+'</b></div>';
  r+='</div><p class="hint">'+(o.p.el==='CuSO4'?'Màu xanh của dung dịch nhạt dần vì Cu²⁺ bị khử thành Cu bám trên catot.':o.p.el==='CuSO4Cu'?'Anot đồng tan ra, catot dày lên, nồng độ CuSO₄ không đổi: nguyên tắc tinh chế đồng và mạ điện.':o.p.el==='NaCl'?'Không có màng ngăn, Cl₂ sinh ra phản ứng với NaOH: Cl₂ + 2NaOH → NaCl + NaClO + H₂O, tạo nước Javel tẩy màu.':o.p.el==='NaClm'?'Có màng ngăn: thu được NaOH, H₂ và Cl₂ riêng (công nghiệp clo – kiềm).':'Thể tích H₂ gấp đôi thể tích O₂.')+' Định luật Faraday: m = A·I·t/(n·F).</p>'; return r; }
/* ========== NGUYÊN TỬ, PHÂN TỬ ========== */
const EL=[null,['H','Hiđro',1,31,2.20,1312],['He','Heli',4,28,null,2372],['Li','Liti',7,128,0.98,520],['Be','Beri',9,96,1.57,900],['B','Bo',11,84,2.04,801],['C','Cacbon',12,76,2.55,1086],['N','Nitơ',14,71,3.04,1402],['O','Oxi',16,66,3.44,1314],['F','Flo',19,57,3.98,1681],['Ne','Neon',20,58,null,2081],
 ['Na','Natri',23,166,0.93,496],['Mg','Magie',24,141,1.31,738],['Al','Nhôm',27,121,1.61,578],['Si','Silic',28,111,1.90,787],['P','Photpho',31,107,2.19,1012],['S','Lưu huỳnh',32,105,2.58,1000],['Cl','Clo',35,102,3.16,1251],['Ar','Agon',40,106,null,1521],['K','Kali',39,203,0.82,419],['Ca','Canxi',40,176,1.00,590]];
const SUB=[['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2]];
function config(Z){ let r=Z, out=[]; for(const sb of SUB){ if(r<=0) break; const k=Math.min(r,sb[1]); out.push([sb[0],k]); r-=k; } return out; }
const supN=n=>String(n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('');
function shells(Z){ const s=[]; let r=Z; [2,8,8,2].forEach(m=>{ if(r>0){ s.push(Math.min(r,m)); r-=m; } }); return s; }
function grpPer(Z){ const p=Z<=2?1:Z<=10?2:Z<=18?3:4; const pos={1:1,2:18,3:1,4:2,11:1,12:2,19:1,20:2}; let g=pos[Z]; if(!g){ g=Z<=10?Z-10+18:Z-18+18; } return [g,p]; }
const MOL={CH4:{n:'CH₄',a:[['C',0,0,0],['H',.63,.63,.63],['H',-.63,-.63,.63],['H',-.63,.63,-.63],['H',.63,-.63,-.63]],b:[[0,1],[0,2],[0,3],[0,4]],sh:'Tứ diện',ang:'109,5°',hy:'sp³',pol:'Không phân cực'},
 NH3:{n:'NH₃',a:[['N',0,.2,0],['H',.9,-.15,0],['H',-.45,-.15,.78],['H',-.45,-.15,-.78]],b:[[0,1],[0,2],[0,3]],sh:'Chóp tam giác (một cặp electron không liên kết)',ang:'107°',hy:'sp³',pol:'Phân cực'},
 H2O:{n:'H₂O',a:[['O',0,.15,0],['H',.76,-.45,0],['H',-.76,-.45,0]],b:[[0,1],[0,2]],sh:'Chữ V (gấp khúc)',ang:'104,5°',hy:'sp³',pol:'Phân cực'},
 CO2:{n:'CO₂',a:[['C',0,0,0],['O',1.16,0,0],['O',-1.16,0,0]],b:[[0,1,2],[0,2,2]],sh:'Đường thẳng',ang:'180°',hy:'sp',pol:'Không phân cực'},
 BF3:{n:'BF₃',a:[['B',0,0,0],['F',1.3,0,0],['F',-.65,1.13,0],['F',-.65,-1.13,0]],b:[[0,1],[0,2],[0,3]],sh:'Tam giác phẳng',ang:'120°',hy:'sp²',pol:'Không phân cực'},
 C2H4:{n:'C₂H₄',a:[['C',.67,0,0],['C',-.67,0,0],['H',1.23,.92,0],['H',1.23,-.92,0],['H',-1.23,.92,0],['H',-1.23,-.92,0]],b:[[0,1,2],[0,2],[0,3],[1,4],[1,5]],sh:'Phẳng (mỗi C tam giác phẳng)',ang:'≈ 120°',hy:'sp²',pol:'Không phân cực'},
 C2H2:{n:'C₂H₂',a:[['C',.6,0,0],['C',-.6,0,0],['H',1.66,0,0],['H',-1.66,0,0]],b:[[0,1,3],[0,2],[1,3]],sh:'Đường thẳng',ang:'180°',hy:'sp',pol:'Không phân cực'},
 HCl:{n:'HCl',a:[['Cl',-.3,0,0],['H',1,0,0]],b:[[0,1]],sh:'Đường thẳng',ang:'—',hy:'—',pol:'Phân cực'},
 SO2:{n:'SO₂',a:[['S',0,.2,0],['O',1.24,-.5,0],['O',-1.24,-.5,0]],b:[[0,1,2],[0,2]],sh:'Chữ V',ang:'≈ 119°',hy:'sp²',pol:'Phân cực'}};
const ACOL={H:['#F4F4F4',9],C:['#333',14],N:['#3050F8',14],O:['#E33',14],F:['#90E050',13],Cl:['#1FB01F',16],B:['#FFB5B5',13],S:['#E8C531',16]};
function proj(p,a,b){ const [x,y,z]=p, x1=x*Math.cos(a)+z*Math.sin(a), z1=-x*Math.sin(a)+z*Math.cos(a), y1=y*Math.cos(b)-z1*Math.sin(b), z2=y*Math.sin(b)+z1*Math.cos(b); return [x1,y1,z2]; }
const PROPS={r:['Bán kính nguyên tử (pm)',3,'pm'],en:['Độ âm điện (Pauling)',4,''],ie:['Năng lượng ion hóa thứ nhất (kJ/mol)',5,'kJ/mol']};
Object.assign(T,{
 atom:{n:'Mô hình nguyên tử',kind:'equip',w:280,h:280,d:'Mô hình Rutherford – Bohr với các lớp electron; cấu hình electron theo lớp, phân lớp và ô orbital hiện ở khung bên phải.',p:{Z:11},props:[{k:'Z',l:'Số hiệu nguyên tử Z',type:'range',min:1,max:20,step:1,dec:0}],
  draw(c,o,s){ const Z=o.p.Z, e=EL[Z], sh=shells(Z), t=(s&&s.time)||0; c.fillStyle='#D64545'; c.beginPath(); c.arc(0,0,16,0,7); c.fill(); txt(c,e[0],0,5,{c:'#fff',w:700,s:13}); sh.forEach((n,i)=>{ const R=34+i*28; c.strokeStyle=css('--line'); c.lineWidth=1; c.beginPath(); c.arc(0,0,R,0,7); c.stroke(); for(let k=0;k<n;k++){ const a=2*PI*k/n+t*(0.6-i*0.12); c.fillStyle='#2F6FE4'; c.beginPath(); c.arc(R*Math.cos(a),R*Math.sin(a),4,0,7); c.fill(); } }); if(!o.icon) txt(c,e[1]+' (Z = '+Z+')',0,135,{s:12,w:600}); }},
 ptable:{n:'Bảng tuần hoàn (20 nguyên tố đầu)',kind:'equip',w:620,h:250,d:'Tô màu theo một tính chất để quan sát xu hướng biến đổi trong chu kì và trong nhóm.',p:{prop:'r'},props:[{k:'prop',l:'Tính chất',type:'select',o:Object.keys(PROPS).map(k=>[k,PROPS[k][0]])}],
  draw(c,o){ const P=PROPS[o.p.prop], vals=EL.slice(1).map(e=>e[P[1]]).filter(v=>v!=null), lo=Math.min(...vals), hi=Math.max(...vals), cw=33, ch=48;
   for(let Z=1;Z<=20;Z++){ const [g,p]=grpPer(Z), x=-300+(g-1)*cw, y=-110+(p-1)*ch+(p>1?0:0), v=EL[Z][P[1]]; const u=v==null?null:(v-lo)/(hi-lo); c.fillStyle=u==null?css('--line'):'hsl('+(220-u*200)+',70%,'+(78-u*25)+'%)'; c.fillRect(x,y,cw-3,ch-3); c.strokeStyle=css('--ink'); c.lineWidth=.6; c.strokeRect(x,y,cw-3,ch-3); if(!o.icon){ txt(c,EL[Z][0],x+15,y+20,{s:12,w:700,c:'#1B2A3D'}); txt(c,v==null?'—':String(v),x+15,y+36,{s:8.5,c:'#1B2A3D'}); } } if(!o.icon) txt(c,P[0],0,95,{s:12,w:600}); }},
 mol3d:{n:'Mô hình phân tử 3D',kind:'equip',w:300,h:280,d:'Mô hình quả cầu – que của phân tử, tự quay để quan sát hình học (thuyết VSEPR).',p:{m:'CH4'},props:[{k:'m',l:'Phân tử',type:'select',o:Object.keys(MOL).map(k=>[k,MOL[k].n])}],
  draw(c,o,s){ const M=MOL[o.p.m], a=((s&&s.time)||0)*0.7, b=0.35, k=62, P=M.a.map(q=>proj([q[1],q[2],q[3]],a,b)); M.b.forEach(bd=>{ const p1=P[bd[0]], p2=P[bd[1]], n=bd[2]||1; for(let i=0;i<n;i++){ const off=(i-(n-1)/2)*5; c.strokeStyle='#8A94A3'; c.lineWidth=4; c.beginPath(); c.moveTo(p1[0]*k+off,p1[1]*k+off); c.lineTo(p2[0]*k+off,p2[1]*k+off); c.stroke(); } });
   P.map((p,i)=>[p,i]).sort((x,y)=>x[0][2]-y[0][2]).forEach(([p,i])=>{ const at=ACOL[M.a[i][0]], r=at[1]*(1+p[2]*0.08); const g=c.createRadialGradient(p[0]*k-r*0.3,p[1]*k-r*0.3,1,p[0]*k,p[1]*k,r); g.addColorStop(0,'#fff'); g.addColorStop(1,at[0]); c.fillStyle=g; c.beginPath(); c.arc(p[0]*k,p[1]*k,r,0,7); c.fill(); c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=1; c.stroke(); }); if(!o.icon) txt(c,M.n+' — '+M.sh,0,128,{s:12,w:600}); }},
 nacl:{n:'Mô hình tinh thể NaCl',kind:'equip',w:280,h:280,d:'Mạng tinh thể lập phương: mỗi ion Na⁺ được bao quanh bởi 6 ion Cl⁻ và ngược lại.',p:{},
  draw(c,o,s){ const a=((s&&s.time)||0)*0.5, k=40, pts=[]; for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(let l=-1;l<=1;l++){ pts.push([proj([i,j,l],a,0.45),(i+j+l+3)%2]); } c.strokeStyle='rgba(140,148,163,.6)'; c.lineWidth=1.2; pts.forEach((p,x)=>pts.forEach((q,y)=>{ if(y>x){ const d=Math.hypot(p[0][0]-q[0][0],p[0][1]-q[0][1],p[0][2]-q[0][2]); if(Math.abs(d-1)<0.01){ c.beginPath(); c.moveTo(p[0][0]*k,p[0][1]*k); c.lineTo(q[0][0]*k,q[0][1]*k); c.stroke(); } } }));
   pts.sort((x,y)=>x[0][2]-y[0][2]).forEach(p=>{ const na=p[1]===0, r=na?8:13; c.fillStyle=na?'#8E5BD0':'#3FB34F'; c.beginPath(); c.arc(p[0][0]*k,p[0][1]*k,r,0,7); c.fill(); }); if(!o.icon) txt(c,'Na⁺ (tím) · Cl⁻ (xanh)',0,120,{s:11}); }}
});
H.nt={own:true,tip:'Chọn mô hình để đổi nguyên tố, phân tử hoặc tính chất; thông tin chi tiết ở khung bên phải.',
 tick(s,dt){ s.time=(s.time||0)+dt; return s.items.some(o=>o.bench==='nt'&&/atom|mol3d|nacl/.test(o.t)); },
 panel(s,el,light){ if(light) return; let h='';
  its(s,'nt','atom').forEach(o=>{ const Z=o.p.Z, e=EL[Z], cf=config(Z), [g,p]=grpPer(Z), last=cf[cf.length-1], out=shells(Z).slice(-1)[0];
   h+='<h3>'+e[1]+' ('+e[0]+')</h3><div class="kv"><div><span>Số proton = số electron</span><b>'+Z+'</b></div><div><span>Số neutron (đồng vị phổ biến)</span><b>'+(e[2]-Z)+'</b></div><div><span>Số khối A</span><b>'+e[2]+'</b></div><div><span>Electron theo lớp</span><b>'+shells(Z).join(', ')+'</b></div></div><p>Cấu hình electron: <b class="eqn">'+cf.map(q=>q[0]+supN(q[1])).join(' ')+'</b></p>';
   h+='<div style="display:flex;flex-wrap:wrap;gap:8px">'+cf.map(q=>{ const n=q[0][1]==='s'?1:3; let boxes=''; for(let i=0;i<n;i++){ const up=q[1]>i?1:0, dn=q[1]>i+n?1:0; boxes+='<span style="display:inline-block;width:22px;height:22px;border:1px solid var(--ink);text-align:center;line-height:22px;font-size:13px">'+(up?'↑':'')+(dn?'↓':'')+'</span>'; } return '<span style="display:inline-flex;flex-direction:column;align-items:center;gap:2px"><span style="display:flex">'+boxes+'</span><small>'+q[0]+'</small></span>'; }).join('')+'</div>';
   h+='<p class="hint">Vị trí: ô '+Z+', chu kì '+p+', nhóm '+(g<=2?(g===1?'IA':'IIA'):g===18?'VIIIA':['IIIA','IVA','VA','VIA','VIIA'][g-13])+'. Nguyên tố '+(last[0][1]==='s'?'s':'p')+'; lớp ngoài cùng có '+out+' electron nên là '+(g===18||Z===2?'khí hiếm':out<=3&&Z!==1&&Z!==5?'kim loại':'phi kim')+'.</p>'; });
  its(s,'nt','mol3d').forEach(o=>{ const M=MOL[o.p.m]; h+='<h3>Phân tử '+M.n+'</h3><div class="kv"><div><span>Hình học</span><b>'+M.sh+'</b></div><div><span>Góc liên kết</span><b>'+M.ang+'</b></div><div><span>Lai hóa nguyên tử trung tâm</span><b>'+M.hy+'</b></div><div><span>Phân tử</span><b>'+M.pol+'</b></div></div>'; });
  if(one(s,'nt','nacl')) h+='<h3>Tinh thể NaCl</h3><p class="hint">Liên kết ion: Na nhường 1 electron thành Na⁺, Cl nhận 1 electron thành Cl⁻ (cùng đạt cấu hình bền như khí hiếm). Các ion sắp xếp xen kẽ trong mạng lập phương; mỗi ion có số phối trí 6. Lực hút tĩnh điện mạnh nên NaCl rắn, nóng chảy ở 801 °C.</p>';
  its(s,'nt','ptable').forEach(o=>{ const P=PROPS[o.p.prop]; h+='<h3>Xu hướng: '+P[0]+'</h3><p class="hint">'+(o.p.prop==='r'?'Trong một chu kì, bán kính giảm dần từ trái sang phải (điện tích hạt nhân tăng, số lớp không đổi); trong một nhóm A, bán kính tăng dần từ trên xuống (số lớp electron tăng).':o.p.prop==='en'?'Độ âm điện tăng dần trong chu kì và giảm dần trong nhóm A; F có độ âm điện lớn nhất. Tính phi kim biến đổi cùng chiều với độ âm điện.':'Năng lượng ion hóa thứ nhất nhìn chung tăng trong chu kì và giảm trong nhóm A; kim loại kiềm dễ nhường electron nhất, khí hiếm khó nhất.')+'</p>'; });
  if(!h) h='<h3>Nguyên tử, phân tử</h3><p class="hint">Đặt mô hình nguyên tử, bảng tuần hoàn, mô hình phân tử 3D hoặc tinh thể NaCl lên bàn.</p>';
  el.innerHTML=h; }};
/* ---------- mẫu gợi ý ---------- */
const A=(s,t,x,y,p)=>{ const o=BENCH.addItem(s,t,x,y,p); if(T[t].accepts){ o.p.mult=1; o.c=o.c||{}; } return o; };
const tube=(s,x,y,c)=>{ const o=A(s,'tube',x,y); Object.assign(o.c,c); return o; };
D.templates.push(
 ['Tính oxi hóa của các halogen',s=>{ s.bench='pu'; A(s,'rack',500,470); tube(s,420,360,{__vol:2,NaBr:1}); tube(s,500,360,{__vol:2,NaI:1}); tube(s,580,360,{__vol:2,NaCl:1}); },'pu'],
 ['Phân biệt ion F⁻, Cl⁻, Br⁻, I⁻ bằng AgNO₃',s=>{ s.bench='pu'; A(s,'rack',500,470); [['NaF'],['NaCl'],['NaBr'],['NaI']].forEach((k,i)=>{ const o=tube(s,390+i*75,360,{__vol:2}); o.c[k[0]]=1; }); },'pu'],
 ['Tính háo nước của H₂SO₄ đặc với đường',s=>{ s.bench='pu'; const b=A(s,'beaker',450,390); b.c.Sug=2; },'pu'],
 ['Phức chất của Cu²⁺ với NH₃; nhận biết Fe³⁺',s=>{ s.bench='pu'; A(s,'rack',500,470); tube(s,440,360,{__vol:2,CuSO4:1}); tube(s,560,360,{__vol:2,FeCl3:0.5}); },'pu'],
 ['Kim loại kiềm tác dụng với nước',s=>{ s.bench='pu'; [0,1,2].forEach(i=>{ const b=A(s,'beaker',250+i*230,390); b.c.__vol=40; b.c.pp=0.001; }); },'pu'],
 ['Nhận biết ion kim loại qua màu ngọn lửa',s=>{ s.bench='pu'; A(s,'flame',230,330,{salt:'LiCl'}); A(s,'flame',430,330,{salt:'NaCl'}); A(s,'flame',630,330,{salt:'KCl'}); A(s,'flame',830,330,{salt:'BaCl2'}); },'pu'],
 ['Lưu huỳnh tác dụng với sắt khi đun nóng',s=>{ s.bench='pu'; const t=tube(s,500,330,{Fe:2,S:2}); A(s,'lamp',500,520).p.lit=false; },'pu'],
 ['Xử lí nước đục bằng phèn chua',s=>{ s.bench='pu'; const b=A(s,'beaker',380,390); b.c.__vol=40; b.c.mud=8; const b2=A(s,'beaker',620,390); b2.c.__vol=40; b2.c.mud=8; },'pu'],
 ['Etilen, axetilen làm mất màu nước brom và thuốc tím',s=>{ s.bench='hc'; A(s,'rack',500,470); tube(s,400,360,{__vol:2,Br2:0.3}); tube(s,470,360,{__vol:2,KMnO4d:0.1}); tube(s,540,360,{__vol:2,Br2:0.3,Hex:2}); tube(s,610,360,{__vol:2,Tol:0.5}); },'hc'],
 ['Glixerol tác dụng với Cu(OH)₂',s=>{ s.bench='hc'; A(s,'rack',500,470); tube(s,440,360,{__vol:4,CuOH2:1,Na2SO4:1,NaOH:1}); tube(s,560,360,{__vol:4,CuOH2:1,Na2SO4:1,NaOH:1}); },'hc'],
 ['Phản ứng tráng bạc của anđehit, glucozơ',s=>{ s.bench='hc'; tube(s,420,330,{__vol:2,Tol:0.5}); tube(s,560,330,{__vol:2,Tol:0.5}); A(s,'lamp',420,520).p.lit=false; },'hc'],
 ['Phản ứng iodoform của axeton',s=>{ s.bench='hc'; tube(s,480,340,{__vol:4,Ace:2,NaOH:4}); },'hc'],
 ['Điều chế etyl axetat',s=>{ s.bench='hc'; tube(s,500,330,{__vol:4,AcOH:2,EtOH:2}); A(s,'lamp',500,520).p.lit=false; },'hc'],
 ['Phenol tác dụng với nước brom và NaOH',s=>{ s.bench='hc'; A(s,'rack',500,470); tube(s,440,360,{__vol:2,Phenol:0.5}); tube(s,560,360,{__vol:2,Phenol:0.5}); },'hc'],
 ['Xà phòng hóa chất béo',s=>{ s.bench='hc'; const b=A(s,'beaker',500,390); b.c.__vol=6; b.c.fat=1; b.c.NaOH=6; A(s,'lamp',500,525).p.lit=false; },'hc'],
 ['Glucozơ và saccarozơ với Cu(OH)₂',s=>{ s.bench='hc'; A(s,'rack',500,470); tube(s,440,360,{__vol:4,CuOH2:1,Na2SO4:1,NaOH:1}); tube(s,560,360,{__vol:4,CuOH2:1,Na2SO4:1,NaOH:1}); },'hc'],
 ['Protein: phản ứng biuret, đông tụ, màu với HNO₃',s=>{ s.bench='hc'; A(s,'rack',500,470); [0,1,2].forEach(i=>tube(s,420+i*80,360,{__vol:2,egg:1})); A(s,'lamp',800,520).p.lit=false; },'hc'],
 ['Tính bazơ của metylamin, phản ứng của anilin',s=>{ s.bench='hc'; A(s,'rack',500,470); tube(s,440,360,{__vol:2,MeNH2:2}); tube(s,560,360,{__vol:2,Anil:0.5}); },'hc'],
 ['Chưng cất rượu 40°',s=>{ s.bench='hc'; A(s,'distill',480,300,{mix:'eth'}); },'hc'],
 ['Chiết iot bằng hexan',s=>{ s.bench='hc'; A(s,'sepf',350,290,{sys:'iod'}); A(s,'sepf',650,290,{sys:'oil'}); },'hc'],
 ['Chuẩn độ dung dịch NaOH bằng dung dịch HCl',s=>{ s.bench='td'; A(s,'burette',420,250,{tit:'HCl',C:0.1}); A(s,'tflask',420,470,{an:'NaOH',Ca:'x',Va:10,ind:'pp'}); A(s,'phmeter',560,420); },'td'],
 ['Chuẩn độ dung dịch HCl bằng NaOH (mở rộng)',s=>{ s.bench='td'; A(s,'burette',420,250,{tit:'NaOH',C:0.1}); A(s,'tflask',420,470,{an:'HCl',Ca:'x',Va:10,ind:'pp'}); A(s,'phmeter',560,420); },'td'],
 ['Chuẩn độ axit yếu CH₃COOH',s=>{ s.bench='td'; A(s,'burette',420,250,{tit:'NaOH',C:0.1}); A(s,'tflask',420,470,{an:'AcOH',Ca:'0.1',Va:10,ind:'pp'}); A(s,'phmeter',560,420); },'td'],
 ['Xác định hàm lượng Fe²⁺ bằng thuốc tím',s=>{ s.bench='td'; A(s,'burette',420,250,{tit:'KMnO4',C:0.02}); A(s,'tflask',420,470,{an:'Fe2',Ca:'x',Va:10,ind:'none'}); },'td'],
 ['Đo pH các dung dịch trong đời sống',s=>{ s.bench='td'; ['dd','chanh','giam','sua','cat','bien','xp','voi'].forEach((k,i)=>A(s,'phcup',120+i*110,430,{sm:k})); A(s,'phmeter',500,220); },'td'],
 ['Yếu tố ảnh hưởng đến tốc độ phản ứng',s=>{ s.bench='ts'; A(s,'rateapp',480,300,{sys:'caco3',C:1,T:25,form:'cuc'}); },'ts'],
 ['Chất xúc tác MnO₂ phân hủy H₂O₂',s=>{ s.bench='ts'; A(s,'rateapp',480,300,{sys:'h2o2',C:1,T:25,cat:false}); },'ts'],
 ['Cân bằng 2NO₂ ⇌ N₂O₄ và thủy phân CH₃COONa',s=>{ s.bench='ts'; A(s,'eqtube',220,320,{sys:'NO2',T:0}); A(s,'eqtube',500,320,{sys:'NO2',T:80}); A(s,'eqtube',780,320,{sys:'AcONa',T:25}); },'ts'],
 ['Nhiệt của phản ứng trung hòa, sự hòa tan',s=>{ s.bench='ts'; A(s,'calor2',480,320,{proc:'neut'}); },'ts'],
 ['Pin điện hóa Zn – Cu',s=>{ s.bench='dh'; A(s,'gcell',480,320,{a:'Zn',b:'Cu',bridge:true}); },'dh'],
 ['Pin chanh thắp sáng đèn LED',s=>{ s.bench='dh'; A(s,'fruit',480,320,{fr:'chanh',pair:'CuZn',n:2}); },'dh'],
 ['Điện phân dung dịch CuSO₄ và NaCl',s=>{ s.bench='dh'; A(s,'elec',480,320,{el:'CuSO4',I:1}); },'dh'],
 ['Ăn mòn điện hóa và bảo vệ sắt',s=>{ s.bench='dh'; A(s,'corr',500,320); },'dh'],
 ['Cấu hình electron 20 nguyên tố đầu',s=>{ s.bench='nt'; A(s,'atom',480,300,{Z:11}); },'nt'],
 ['Hình học phân tử theo VSEPR',s=>{ s.bench='nt'; A(s,'mol3d',300,300,{m:'CH4'}); A(s,'mol3d',680,300,{m:'H2O'}); },'nt'],
 ['Tinh thể ion NaCl',s=>{ s.bench='nt'; A(s,'nacl',480,300); },'nt'],
 ['Xu hướng biến đổi trong bảng tuần hoàn',s=>{ s.bench='nt'; A(s,'ptable',500,300,{prop:'r'}); },'nt']);
C.tit={state:titState,bur:burRead,ph:phRead,pH:titPH,one:one,near:nearPH};
})();
