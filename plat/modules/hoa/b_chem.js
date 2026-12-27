/* ===== Bàn Hóa học: dụng cụ, hóa chất, phản ứng và hiện tượng ===== */
(function(){
/* chất: f công thức hiển thị, st trạng thái (aq dung dịch, s rắn, g khí), col màu, M khối lượng mol */
const SP={
 HCl:{f:'HCl',st:'aq',M:36.5}, H2SO4:{f:'H₂SO₄',st:'aq',M:98}, HNO3:{f:'HNO₃',st:'aq',M:63}, AcOH:{f:'CH₃COOH',st:'aq',M:60},
 NaOH:{f:'NaOH',st:'aq',M:40}, KOH:{f:'KOH',st:'aq',M:56}, CaOH2:{f:'Ca(OH)₂',st:'aq',M:74},
 NaCl:{f:'NaCl',st:'aq',M:58.5}, KCl:{f:'KCl',st:'aq',M:74.5}, CuSO4:{f:'CuSO₄',st:'aq',M:160,col:'#3D8BD9'}, CuCl2:{f:'CuCl₂',st:'aq',M:135,col:'#3FA7A0'}, CuNO32:{f:'Cu(NO₃)₂',st:'aq',M:188,col:'#3D8BD9'},
 FeCl3:{f:'FeCl₃',st:'aq',M:162.5,col:'#C9892B'}, FeCl2:{f:'FeCl₂',st:'aq',M:127,col:'#A9CF8F'}, FeSO4:{f:'FeSO₄',st:'aq',M:152,col:'#A9CF8F'}, AgNO3:{f:'AgNO₃',st:'aq',M:170}, BaCl2:{f:'BaCl₂',st:'aq',M:208},
 Na2CO3:{f:'Na₂CO₃',st:'aq',M:106}, NaHCO3:{f:'NaHCO₃',st:'aq',M:84}, Na2SO4:{f:'Na₂SO₄',st:'aq',M:142}, K2SO4:{f:'K₂SO₄',st:'aq',M:174}, CaCl2:{f:'CaCl₂',st:'aq',M:111}, NH4Cl:{f:'NH₄Cl',st:'aq',M:53.5},
 NaNO3:{f:'NaNO₃',st:'aq',M:85}, KNO3:{f:'KNO₃',st:'aq',M:101}, AcONa:{f:'CH₃COONa',st:'aq',M:82}, ZnCl2:{f:'ZnCl₂',st:'aq',M:136}, ZnSO4:{f:'ZnSO₄',st:'aq',M:161}, MgCl2:{f:'MgCl₂',st:'aq',M:95}, MgSO4:{f:'MgSO₄',st:'aq',M:120},
 K2MnO4:{f:'K₂MnO₄',st:'s',M:197,col:'#2E6B4A'}, KMnO4:{f:'KMnO₄',st:'s',M:158,col:'#6A1B7A',aqcol:'#8E2C9A'}, I2:{f:'I₂',st:'aq',M:254,col:'#B5651D'}, starch:{f:'hồ tinh bột',st:'aq',M:0},
 Zn:{f:'Zn',st:'s',M:65,col:'#9AA3AD'}, Fe:{f:'Fe',st:'s',M:56,col:'#6B6F75'}, Mg:{f:'Mg',st:'s',M:24,col:'#C9CED6'}, Cu:{f:'Cu',st:'s',M:64,col:'#B5652E'}, Na:{f:'Na',st:'s',M:23,col:'#D9D4C7'}, Ag:{f:'Ag',st:'s',M:108,col:'#C8CCD2'},
 CaCO3:{f:'CaCO₃',st:'s',M:100,col:'#F2F0EA'}, CaO:{f:'CaO',st:'s',M:56,col:'#EEEDE6'}, CuO:{f:'CuO',st:'s',M:80,col:'#1E1E1E'}, Fe2O3:{f:'Fe₂O₃',st:'s',M:160,col:'#8B2E16'}, MnO2:{f:'MnO₂',st:'s',M:87,col:'#2B2B2B'},
 CuOH2:{f:'Cu(OH)₂',st:'s',M:98,col:'#4FA3E0'}, FeOH3:{f:'Fe(OH)₃',st:'s',M:107,col:'#A0461C'}, AgCl:{f:'AgCl',st:'s',M:143.5,col:'#F7F7F2'}, BaSO4:{f:'BaSO₄',st:'s',M:233,col:'#FBFBF8'}, BaCO3:{f:'BaCO₃',st:'s',M:197,col:'#F5F5F0'},
 quy:{f:'quỳ tím',st:'aq',M:0}, pp:{f:'phenolphthalein',st:'aq',M:0}
};
const G={H2:'H₂',CO2:'CO₂',O2:'O₂',NH3:'NH₃',NO:'NO'};
/* phản ứng: r chất tham gia, p sản phẩm, g khí thoát ra, w nước tham gia, heat cần đun, dry cần khô (không có nước) */
const RX=[
 [{HCl:1,NaOH:1},{NaCl:1},null,'Phản ứng trung hòa, dung dịch nóng lên nhẹ.','HCl + NaOH → NaCl + H₂O'],
 [{HCl:1,KOH:1},{KCl:1},null,'Phản ứng trung hòa.','HCl + KOH → KCl + H₂O'],
 [{H2SO4:1,NaOH:2},{Na2SO4:1},null,'Phản ứng trung hòa.','H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O'],
 [{H2SO4:1,KOH:2},{K2SO4:1},null,'Phản ứng trung hòa.','H₂SO₄ + 2KOH → K₂SO₄ + 2H₂O'],
 [{HNO3:1,NaOH:1},{NaNO3:1},null,'Phản ứng trung hòa.','HNO₃ + NaOH → NaNO₃ + H₂O'],
 [{HCl:2,CaOH2:1},{CaCl2:1},null,'Phản ứng trung hòa.','2HCl + Ca(OH)₂ → CaCl₂ + 2H₂O'],
 [{AcOH:1,NaOH:1},{AcONa:1},null,'Phản ứng trung hòa acid yếu.','CH₃COOH + NaOH → CH₃COONa + H₂O'],
 [{HCl:2,Zn:1},{ZnCl2:1},{H2:1},'Kẽm tan dần, sủi bọt khí không màu.','Zn + 2HCl → ZnCl₂ + H₂↑'],
 [{HCl:2,Fe:1},{FeCl2:1},{H2:1},'Sắt tan dần, sủi bọt khí không màu, dung dịch có màu lục nhạt.','Fe + 2HCl → FeCl₂ + H₂↑'],
 [{HCl:2,Mg:1},{MgCl2:1},{H2:1},'Magnesium tan nhanh, sủi bọt khí mạnh, ống nghiệm nóng lên.','Mg + 2HCl → MgCl₂ + H₂↑'],
 [{H2SO4:1,Zn:1},{ZnSO4:1},{H2:1},'Kẽm tan dần, sủi bọt khí không màu.','Zn + H₂SO₄ → ZnSO₄ + H₂↑'],
 [{H2SO4:1,Fe:1},{FeSO4:1},{H2:1},'Sắt tan dần, sủi bọt khí, dung dịch màu lục nhạt.','Fe + H₂SO₄ → FeSO₄ + H₂↑'],
 [{H2SO4:1,Mg:1},{MgSO4:1},{H2:1},'Magnesium tan nhanh, sủi bọt khí mạnh.','Mg + H₂SO₄ → MgSO₄ + H₂↑'],
 [{HCl:2,CaCO3:1},{CaCl2:1},{CO2:1},'Đá vôi tan dần, sủi bọt khí không màu.','CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑'],
 [{HCl:2,Na2CO3:1},{NaCl:2},{CO2:1},'Sủi bọt khí không màu.','Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑'],
 [{HCl:1,NaHCO3:1},{NaCl:1},{CO2:1},'Sủi bọt khí không màu.','NaHCO₃ + HCl → NaCl + H₂O + CO₂↑'],
 [{AcOH:1,NaHCO3:1},{AcONa:1},{CO2:1},'Sủi bọt khí mạnh (giấm và muối nở).','CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑'],
 [{H2SO4:1,Na2CO3:1},{Na2SO4:1},{CO2:1},'Sủi bọt khí không màu.','Na₂CO₃ + H₂SO₄ → Na₂SO₄ + H₂O + CO₂↑'],
 [{CuSO4:1,NaOH:2},{CuOH2:1,Na2SO4:1},null,'Xuất hiện kết tủa xanh lam.','CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄'],
 [{CuSO4:1,KOH:2},{CuOH2:1,K2SO4:1},null,'Xuất hiện kết tủa xanh lam.','CuSO₄ + 2KOH → Cu(OH)₂↓ + K₂SO₄'],
 [{FeCl3:1,NaOH:3},{FeOH3:1,NaCl:3},null,'Xuất hiện kết tủa nâu đỏ.','FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl'],
 [{AgNO3:1,NaCl:1},{AgCl:1,NaNO3:1},null,'Xuất hiện kết tủa trắng.','AgNO₃ + NaCl → AgCl↓ + NaNO₃'],
 [{AgNO3:1,HCl:1},{AgCl:1,HNO3:1},null,'Xuất hiện kết tủa trắng.','AgNO₃ + HCl → AgCl↓ + HNO₃'],
 [{AgNO3:1,KCl:1},{AgCl:1,KNO3:1},null,'Xuất hiện kết tủa trắng.','AgNO₃ + KCl → AgCl↓ + KNO₃'],
 [{BaCl2:1,H2SO4:1},{BaSO4:1,HCl:2},null,'Xuất hiện kết tủa trắng, không tan trong acid.','BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl'],
 [{BaCl2:1,Na2SO4:1},{BaSO4:1,NaCl:2},null,'Xuất hiện kết tủa trắng.','BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl'],
 [{BaCl2:1,CuSO4:1},{BaSO4:1,CuCl2:1},null,'Xuất hiện kết tủa trắng.','BaCl₂ + CuSO₄ → BaSO₄↓ + CuCl₂'],
 [{Fe:1,CuSO4:1},{FeSO4:1,Cu:1},null,'Có lớp kim loại màu đỏ bám trên đinh sắt, màu xanh của dung dịch nhạt dần.','Fe + CuSO₄ → FeSO₄ + Cu'],
 [{Zn:1,CuSO4:1},{ZnSO4:1,Cu:1},null,'Có kim loại màu đỏ bám trên viên kẽm, màu xanh nhạt dần.','Zn + CuSO₄ → ZnSO₄ + Cu'],
 [{Mg:1,CuSO4:1},{MgSO4:1,Cu:1},null,'Có kim loại màu đỏ bám trên magnesium, màu xanh nhạt dần.','Mg + CuSO₄ → MgSO₄ + Cu'],
 [{Cu:1,AgNO3:2},{CuNO32:1,Ag:2},null,'Có lớp kim loại màu xám bạc bám trên dây đồng, dung dịch chuyển dần sang màu xanh.','Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag'],
 [{Cu:3,HNO3:8},{CuNO32:3},{NO:2},'Đồng tan, dung dịch có màu xanh, khí không màu hóa nâu đỏ ngoài không khí.','3Cu + 8HNO₃ → 3Cu(NO₃)₂ + 2NO↑ + 4H₂O'],
 [{Na2CO3:1,CaCl2:1},{CaCO3:1,NaCl:2},null,'Xuất hiện kết tủa trắng.','Na₂CO₃ + CaCl₂ → CaCO₃↓ + 2NaCl'],
 [{Na2CO3:1,BaCl2:1},{BaCO3:1,NaCl:2},null,'Xuất hiện kết tủa trắng.','Na₂CO₃ + BaCl₂ → BaCO₃↓ + 2NaCl'],
 [{CaOH2:1,Na2CO3:1},{CaCO3:1,NaOH:2},null,'Xuất hiện kết tủa trắng.','Ca(OH)₂ + Na₂CO₃ → CaCO₃↓ + 2NaOH'],
 [{Na:2},{NaOH:2},{H2:1},'Mẩu natri chạy trên mặt nước, nóng chảy thành giọt tròn, có khí thoát ra.','2Na + 2H₂O → 2NaOH + H₂↑',{w:1}],
 [{CaO:1},{CaOH2:1},null,'Vôi sống tan, tỏa nhiều nhiệt.','CaO + H₂O → Ca(OH)₂',{w:1}],
 [{CuOH2:1},{CuO:1},null,'Kết tủa xanh lam chuyển dần thành chất rắn màu đen.','Cu(OH)₂ →(t°) CuO + H₂O',{heat:1}],
 [{FeOH3:2},{Fe2O3:1},null,'Kết tủa nâu đỏ chuyển thành chất rắn đỏ nâu.','2Fe(OH)₃ →(t°) Fe₂O₃ + 3H₂O',{heat:1}],
 [{NH4Cl:1,NaOH:1},{NaCl:1},{NH3:1},'Có khí mùi khai thoát ra.','NH₄Cl + NaOH →(t°) NaCl + NH₃↑ + H₂O',{heat:1}],
 [{KMnO4:2},{K2MnO4:1,MnO2:1},{O2:1},'Chất rắn tím đen chuyển dần sang màu đen, có khí thoát ra.','2KMnO₄ →(t°) K₂MnO₄ + MnO₂ + O₂↑',{heat:1,dry:1}],
 [{NaHCO3:2},{Na2CO3:1},{CO2:1},'Có hơi nước đọng ở miệng ống nghiệm và khí thoát ra.','2NaHCO₃ →(t°) Na₂CO₃ + H₂O + CO₂↑',{heat:1,dry:1}]
];
const NORX=[[['Cu','HCl'],'Đồng không tác dụng với dung dịch HCl loãng (Cu đứng sau H trong dãy hoạt động hóa học).'],[['Cu','H2SO4'],'Đồng không tác dụng với dung dịch H₂SO₄ loãng.'],[['Cu','FeSO4'],'Đồng không đẩy được sắt ra khỏi muối.'],[['Ag','HCl'],'Bạc không tác dụng với HCl.'],[['NaCl','KNO3'],'Không có phản ứng: không tạo kết tủa, chất khí hay nước.']];
/* hóa chất trong danh mục: lượng mỗi lần thêm */
const R=(f,n,d,add,vol,o)=>Object.assign({n:n,kind:'subst',w:30,h:60,d:d,add:add,vol:vol||0,lab:f,draw:(c,ob)=>bottle(c,ob,f)},o||{});
function bottle(c,o,key){ const tp=T[o.t], solid=!tp.vol; c.fillStyle=solid?'#E9E3D6':'rgba(170,205,235,.55)'; c.strokeStyle=css('--ink'); c.lineWidth=1.6; if(solid){ c.beginPath(); c.roundRect?c.roundRect(-14,-18,28,40,4):c.rect(-14,-18,28,40); c.fill(); c.stroke(); c.fillStyle='#8B6F47'; c.fillRect(-15,-24,30,8); }
  else { c.beginPath(); c.moveTo(-6,-26); c.lineTo(-6,-16); c.lineTo(-14,-6); c.lineTo(-14,24); c.lineTo(14,24); c.lineTo(14,-6); c.lineTo(6,-16); c.lineTo(6,-26); c.closePath(); c.fill(); c.stroke(); const col=tp.col; if(col){ c.fillStyle=col; c.globalAlpha=.75; c.fillRect(-13,2,26,21); c.globalAlpha=1; } c.fillStyle='#7A5230'; c.fillRect(-7,-30,14,6); }
  c.fillStyle='#fff'; c.fillRect(-12,-4,24,13); c.fillStyle='#1B2A3D'; c.font='600 '+(key.length>6?6.5:key.length>4?8:9)+'px '+css('--f-body'); c.textAlign='center'; c.textBaseline='middle'; c.fillText(key,0,3); }
const T={
 beaker:{n:'Cốc thủy tinh 100 mL',kind:'equip',w:120,h:140,cap:100,accepts:(t)=>!!T[t].add||T[t].tool,d:'Đựng dung dịch, quan sát phản ứng.',draw:(c,o,s)=>vessel(c,o,s,'beaker')},
 tube:{n:'Ống nghiệm',kind:'equip',w:46,h:170,cap:20,accepts:(t)=>!!T[t].add||T[t].tool,d:'Dùng cho lượng nhỏ hóa chất; đun nóng được trên đèn cồn.',draw:(c,o,s)=>vessel(c,o,s,'tube')},
 flask:{n:'Bình tam giác 100 mL',kind:'equip',w:120,h:150,cap:100,accepts:(t)=>!!T[t].add||T[t].tool,d:'Thường dùng khi chuẩn độ hoặc lắc dung dịch.',draw:(c,o,s)=>vessel(c,o,s,'flask')},
 lamp:{n:'Đèn cồn',kind:'equip',w:70,h:70,d:'Đặt ngay dưới cốc hoặc ống nghiệm để đun nóng. Khi đun cốc phải có lưới tản nhiệt. Bấm vào đèn để thắp hoặc tắt.',p:{lit:true},props:[{k:'lit',l:'Đang cháy',type:'bool'}],
  draw(c,o,s){ c.fillStyle='rgba(180,210,235,.6)'; c.strokeStyle=css('--ink'); c.lineWidth=1.6; c.beginPath(); c.ellipse(0,18,30,16,0,0,7); c.fill(); c.stroke(); c.fillStyle='#ccc'; c.fillRect(-6,-8,12,12); c.strokeRect(-6,-8,12,12);
   if(o.p.lit){ const t=(s&&s.time)||0, fl=1+0.12*Math.sin(t*14); const g=c.createRadialGradient(0,-22,2,0,-22,20*fl); g.addColorStop(0,'rgba(255,240,180,.95)'); g.addColorStop(.5,'rgba(255,160,40,.8)'); g.addColorStop(1,'rgba(255,120,20,0)'); c.fillStyle=g; c.beginPath(); c.ellipse(0,-22,10*fl,22*fl,0,0,7); c.fill(); } }},
 rack:{n:'Giá ống nghiệm',kind:'equip',w:200,h:60,d:'Giá đặt ống nghiệm.',draw(c){ c.fillStyle='#C8A277'; c.strokeStyle='#7A5A36'; c.lineWidth=1.5; c.fillRect(-100,-10,200,14); c.strokeRect(-100,-10,200,14); c.fillRect(-96,4,10,26); c.fillRect(86,4,10,26); for(let i=-3;i<=3;i++){ c.fillStyle='#7A5A36'; c.beginPath(); c.arc(i*26,-3,6,0,7); c.fill(); } }},
 HCl:R('HCl','Dung dịch HCl 1M','Hydrochloric acid loãng.',{HCl:2},2), H2SO4:R('H₂SO₄','Dung dịch H₂SO₄ 1M','Sulfuric acid loãng.',{H2SO4:2},2), HNO3:R('HNO₃','Dung dịch HNO₃ 1M','Nitric acid loãng.',{HNO3:2},2), AcOH:R('CH₃COOH','Giấm ăn (CH₃COOH 1M)','Acid yếu.',{AcOH:2},2),
 NaOH:R('NaOH','Dung dịch NaOH 1M','Base mạnh (kiềm).',{NaOH:2},2), KOH:R('KOH','Dung dịch KOH 1M','Base mạnh.',{KOH:2},2), CaOH2:R('Ca(OH)₂','Nước vôi trong','Dung dịch Ca(OH)₂ loãng.',{CaOH2:0.2},4),
 NaCl:R('NaCl','Dung dịch NaCl 1M','Muối ăn.',{NaCl:2},2), CuSO4:R('CuSO₄','Dung dịch CuSO₄ 0,5M','Dung dịch màu xanh lam.',{CuSO4:1},2,{col:'#3D8BD9'}), FeCl3:R('FeCl₃','Dung dịch FeCl₃ 0,5M','Dung dịch màu vàng nâu.',{FeCl3:1},2,{col:'#C9892B'}),
 AgNO3:R('AgNO₃','Dung dịch AgNO₃ 0,1M','Thuốc thử nhận biết ion chloride.',{AgNO3:0.2},2), BaCl2:R('BaCl₂','Dung dịch BaCl₂ 0,5M','Thuốc thử nhận biết ion sulfate.',{BaCl2:1},2), Na2CO3:R('Na₂CO₃','Dung dịch Na₂CO₃ 1M','Soda.',{Na2CO3:2},2),
 NaHCO3:R('NaHCO₃','Dung dịch NaHCO₃ 1M','Muối nở (baking soda).',{NaHCO3:2},2), NaHCO3s:R('NaHCO₃','NaHCO₃ rắn','Bột muối nở, dùng để nhiệt phân.',{NaHCO3:4},0), Na2SO4:R('Na₂SO₄','Dung dịch Na₂SO₄ 0,5M','Muối sulfate.',{Na2SO4:1},2), CaCl2:R('CaCl₂','Dung dịch CaCl₂ 0,5M','Muối calcium.',{CaCl2:1},2), NH4Cl:R('NH₄Cl','Dung dịch NH₄Cl 1M','Muối ammonium.',{NH4Cl:2},2),
 KMnO4:R('KMnO₄','Thuốc tím KMnO₄ rắn','Tinh thể tím đen; đun nóng giải phóng khí oxygen.',{KMnO4:3},0),
 Zn:R('Zn','Viên kẽm','Kim loại kẽm.',{Zn:3},0), Fe:R('Fe','Đinh sắt','Kim loại sắt.',{Fe:4},0), Mg:R('Mg','Dải magnesium','Kim loại magnesium.',{Mg:4},0), Cu:R('Cu','Dây đồng','Kim loại đồng.',{Cu:3},0), Na:R('Na','Mẩu natri','Kim loại kiềm, phản ứng mạnh với nước. Trong thực tế phải dùng mẩu rất nhỏ.',{Na:2},0),
 CaCO3:R('CaCO₃','Đá vôi','Calcium carbonate.',{CaCO3:4},0), CaO:R('CaO','Vôi sống','Calcium oxide.',{CaO:4},0), starch:R('tinh bột','Hồ tinh bột','Nhận biết iodine.',{starch:1},2), I2:R('I₂','Dung dịch iodine','Nhận biết tinh bột.',{I2:0.1},1,{col:'#B5651D'}),
 quy:R('quỳ','Quỳ tím','Chất chỉ thị: acid làm quỳ hóa đỏ, base làm quỳ hóa xanh.',{quy:0.001},0), pp:R('pp','Phenolphthalein','Chất chỉ thị: không màu trong acid và môi trường trung tính, hồng trong kiềm.',{pp:0.001},0.5),
 water:R('H₂O','Nước cất','Thêm 5 mL nước.',{},5),
 splint:{n:'Que đóm đang cháy',kind:'subst',tool:true,w:70,h:20,d:'Đưa vào miệng dụng cụ có khí vừa thoát ra để thử khí.',draw(c){ c.fillStyle='#C8A277'; c.fillRect(-30,-3,52,6); const g=c.createRadialGradient(26,0,1,26,0,10); g.addColorStop(0,'#FFE38A'); g.addColorStop(1,'rgba(255,120,20,0)'); c.fillStyle=g; c.beginPath(); c.arc(26,0,10,0,7); c.fill(); }},
 ember:{n:'Que đóm còn tàn đỏ',kind:'subst',tool:true,w:70,h:20,d:'Que đóm vừa tắt lửa, đầu que còn đỏ. Đưa vào dụng cụ chứa khí để thử khí oxygen.',draw(c){ c.fillStyle='#C8A277'; c.fillRect(-30,-3,48,6); c.fillStyle='#3B2A20'; c.fillRect(14,-3,8,6); const g=c.createRadialGradient(24,0,.5,24,0,6); g.addColorStop(0,'#FFB45A'); g.addColorStop(.5,'#E5401A'); g.addColorStop(1,'rgba(229,64,26,0)'); c.fillStyle=g; c.beginPath(); c.arc(24,0,6,0,7); c.fill(); }},
 litmus:{n:'Giấy quỳ tím ẩm',kind:'subst',tool:true,w:60,h:20,d:'Đưa lên miệng dụng cụ để thử khí có tính acid hay base.',draw(c){ c.fillStyle='#8A4FA8'; c.fillRect(-26,-6,52,12); }}
};
const isWet=o=>(o.c.__vol||0)>0.01;
function pH(o){ const c=o.c, v=c.__vol||0; if(v<=0.01) return null; const C=k=>(c[k]||0)/v;
  const acid=C('HCl')+2*C('H2SO4')+C('HNO3')+2*C('H2SO4d')+C('HNO3d'), base=C('NaOH')+C('KOH')+2*C('CaOH2')+C('LiOH'), net=acid-base;
  if(net>1e-6) return -Math.log10(net); if(net<-1e-6) return 14+Math.log10(-net);
  if(C('AcOH')>1e-6){ if(C('AcONa')>1e-6) return 4.76+Math.log10(C('AcONa')/C('AcOH')); return 0.5*(4.76-Math.log10(C('AcOH'))); }
  if(C('Na2CO3')>1e-6) return 11.4; if(C('AcONa')>1e-6) return 8.8; if(C('NaHCO3')>1e-6) return 8.3;
  for(const k in c){ if(SP[k]&&SP[k].ph!=null&&C(k)>1e-6) return SP[k].ph; } if(C('FeCl3')>1e-6) return 2.6; if(C('CuSO4')+C('CuCl2')+C('CuNO32')>1e-6) return 4.2; if(C('NH4Cl')>1e-6) return 5.1; if(C('ZnCl2')+C('ZnSO4')+C('FeCl2')+C('FeSO4')>1e-6) return 5.5; return 7; }
function color(o){ const c=o.c, v=c.__vol||0; if(v<=0.01) return null; const p=pH(o);
  if(c.starch>0&&c.I2>0) return ['#2B2D7A',.85,'xanh tím'];
  if(c.pp>0&&p>=8.3) return ['#E0218A',Math.min(.85,.3+(p-8.3)*.3),'hồng'];
  if(c.quy>0&&c.Cl2>0) return ['rgba(230,230,210,1)',.3,'mất màu (chlorine ẩm tẩy màu)']; if(c.quy>0) return p<5?['#D93A3A',.7,'đỏ']:p>8?['#3A62D9',.7,'xanh']:['#8A4FA8',.6,'tím'];
  let best=null, bw=0; Object.keys(c).forEach(k=>{ const sp=SP[k]; if(!sp||sp.st!=='aq'||!sp.col) return; const w=c[k]/v; if(w>bw){ bw=w; best=sp; } });
  if(c.KMnO4>0&&isWet(o)) return ['#8E2C9A',.8,'tím'];
  if(best) return [best.col,Math.min(.8,.25+bw*1.5),best.cn||{'#3D8BD9':'xanh lam','#C9892B':'vàng nâu','#A9CF8F':'lục nhạt','#3FA7A0':'xanh lục','#B5651D':'vàng nâu'}[best.col]||'có màu'];
  return ['rgba(170,205,235,1)',.35,'không màu']; }
function heated(s,o){ const a=(window.V3?o.rot||0:0)*Math.PI/180, h=T[o.t].h/2, ex=o.x-Math.sin(a)*h, ey=o.y+Math.cos(a)*h+Math.abs(Math.sin(a))*17; /* đáy dụng cụ, kể cả khi đặt nghiêng */ return s.items.some(l=>l.t==='lamp'&&l.p.lit&&l.bench===o.bench&&Math.abs(l.x-ex)<50&&(l.y-35)-ey<=75&&(l.y-35)-ey>-30); }
function react(s,o,heat){ const c=o.c, fx=s.x.fx[o.id]||(s.x.fx[o.id]={}); let any=false, guard=0;
  for(let again=true;again&&guard<40;guard++){ again=false;
    for(const rx of RX){ const [r,p,g,obs,eq,opt]=rx, op=opt||{}; if(op.heat&&!heat) continue; if(op.w&&!isWet(o)) continue; if(op.dry&&isWet(o)) continue; if(op.if&&!op.if(o)) continue;
      let ext=Infinity; for(const k in r){ ext=Math.min(ext,(c[k]||0)/r[k]); } if(!(ext>1e-7)) continue;
      for(const k in r){ c[k]-=ext*r[k]; if(c[k]<1e-9) delete c[k]; } for(const k in p){ c[k]=(c[k]||0)+ext*p[k]; }
      if(g) for(const k in g){ const n=ext*g[k]; if(k==='CO2'&&c.CaOH2>1e-7){ const e2=Math.min(n,c.CaOH2); c.CaOH2-=e2; c.CaCO3=(c.CaCO3||0)+e2; if(c.CaOH2<1e-9) delete c.CaOH2; BENCH.note('Khí CO₂ làm nước vôi trong vẩn đục: CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O','warm'); } fx.bub=Math.max(fx.bub||0,4); fx.gas=k; s.x.gas[o.id]={g:k,t:s.time}; }
      if(/kết tủa/.test(obs)) fx.ppt=2; if(/nóng|nhiệt/.test(obs)) fx.hot=4; if(r.Na) fx.na=4;
      BENCH.note(obs+'|'+eq,'good'); any=true; again=true; } }
  if(!any){ const ks=Object.keys(c).filter(k=>SP[k]); NORX.forEach(n=>{ if(n[0].every(k=>ks.indexOf(k)>=0)&&(!n[2]||n[2](o))&&!(o.c.__nr||[]).includes(n[0].join())){ (o.c.__nr=o.c.__nr||[]).push(n[0].join()); BENCH.note(n[1],''); } }); }
  if(c.starch>0&&c.I2>0&&!fx.si){ fx.si=1; BENCH.note('Dung dịch chuyển màu xanh tím: iodine nhận biết tinh bột.|tinh bột + I₂ → hợp chất màu xanh tím','good'); }
  return any; }
/* ---- vẽ dụng cụ chứa ---- */
/* giai đoạn 5, đợt 3: viền thủy tinh trong (mép dày, vệt phản quang, miệng loe, mỏ rót của cốc) – theo docs/thi-nghiem/QUY-CHUAN-HINH-ANH.md */
function glassOutline(c,kind,w,h,shape){ const dk=ART.dark(); c.save(); shape(); c.fillStyle=dk?'rgba(190,215,240,.08)':'rgba(205,228,245,.18)'; c.fill(); c.strokeStyle=dk?'rgba(190,215,240,.85)':'rgba(55,85,115,.9)'; c.lineWidth=1.8; c.lineJoin='round'; c.stroke();
  c.strokeStyle=dk?'rgba(190,215,240,.35)':'rgba(55,85,115,.35)'; c.lineWidth=4; c.beginPath(); /* mép miệng dày */
  const mx=kind==='beaker'?w/2-4:kind==='tube'?w/2-6:kind==='rflask'?11:14; c.moveTo(-mx-2,-h/2); c.lineTo(mx+2,-h/2); c.stroke();
  if(kind==='beaker'){ c.strokeStyle=dk?'rgba(190,215,240,.85)':'rgba(55,85,115,.9)'; c.lineWidth=1.8; c.beginPath(); c.moveTo(-w/2+4,-h/2); c.quadraticCurveTo(-w/2-2,-h/2-2,-w/2-4,-h/2-6); c.stroke(); } /* mỏ rót */
  c.strokeStyle='rgba(255,255,255,'+(dk?.25:.75)+')'; c.lineWidth=3; c.lineCap='round'; c.beginPath(); const hx=kind==='tube'?-w/2+11:kind==='rflask'?-w/2+18:-w/2+15; c.moveTo(hx,-h/2+16); c.lineTo(kind==='flask'?-w/2+22:hx+2,h/2-(kind==='tube'?30:34)); c.stroke();
  c.lineWidth=1.5; c.beginPath(); c.moveTo(hx+5,-h/2+18); c.lineTo(hx+6,-h/2+40); c.stroke(); c.restore(); }
function vessel(c,o,s,kind){ if(window.CHEM&&CHEM.v3) return CHEM.v3(c,o,s,kind); const tp=T[o.t], w=tp.w, h=tp.h, v=(o.c&&o.c.__vol)||0, col=o.c?color(o):null, fx=(s&&s.x.fx&&s.x.fx[o.id])||{}, t=(s&&s.time)||0;
  const shape=()=>{ c.beginPath(); if(kind==='beaker'){ c.moveTo(-w/2+4,-h/2); c.lineTo(-w/2+8,h/2-6); c.quadraticCurveTo(-w/2+8,h/2,-w/2+14,h/2); c.lineTo(w/2-14,h/2); c.quadraticCurveTo(w/2-8,h/2,w/2-8,h/2-6); c.lineTo(w/2-4,-h/2); }
    else if(kind==='tube'){ c.moveTo(-w/2+6,-h/2); c.lineTo(-w/2+6,h/2-w/2+6); c.arc(0,h/2-w/2+6,w/2-6,Math.PI,0,true); c.lineTo(w/2-6,-h/2); }
    else if(kind==='rflask'){ const R=w/2-6, cy=h/2-R-4, a0=Math.asin(11/R); c.moveTo(-11,-h/2); c.lineTo(-11,cy-R*Math.cos(a0)); c.arc(0,cy,R,-Math.PI/2-a0,-Math.PI/2+a0,true); c.lineTo(11,-h/2); }
    else { c.moveTo(-14,-h/2); c.lineTo(-14,-h/2+40); c.lineTo(-w/2+4,h/2-4); c.lineTo(w/2-4,h/2-4); c.lineTo(14,-h/2+40); c.lineTo(14,-h/2); } };
  const innerTop=-h/2+10, innerBot=h/2-(kind==='tube'?6:6), lvl=innerBot-(innerBot-innerTop)*Math.min(1,v/tp.cap);
  c.save(); shape(); c.closePath(); c.clip();
  if(v>0.01&&col){ c.fillStyle=col[0]; c.globalAlpha=col[1]; c.fillRect(-w/2,lvl,w,h); c.globalAlpha=1; if(window.ART){ /* mặt khum lõm: mép bám thành dụng cụ cao hơn đáy mặt khum */ c.fillStyle=col[0]; c.globalAlpha=col[1]*0.85; c.beginPath(); c.moveTo(-w/2,lvl-3); c.quadraticCurveTo(0,lvl+3,w/2,lvl-3); c.lineTo(w/2,lvl+1); c.lineTo(-w/2,lvl+1); c.fill(); c.globalAlpha=1; c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=1; c.beginPath(); c.moveTo(-w/2,lvl-3); c.quadraticCurveTo(0,lvl+3,w/2,lvl-3); c.stroke(); } else { c.strokeStyle='rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(-w/2,lvl); c.lineTo(w/2,lvl); c.stroke(); } }
  if(o.c){ let y=innerBot; const solids=Object.keys(o.c).filter(k=>SP[k]&&SP[k].st==='s'&&o.c[k]>1e-6); let seed=o.id.charCodeAt(0);
    solids.forEach(k=>{ const n=Math.min(40,4+Math.round(o.c[k]*5)), sp=SP[k]; c.fillStyle=sp.col; const metal=['Zn','Fe','Mg','Cu','Na','Ag'].indexOf(k)>=0, rw=kind==='tube'?w/2-10:w/2-14;
      if(k==='Na'&&isWet(o)){ const nx=Math.sin(t*3)*rw*0.6; c.fillRect(nx-5,lvl-6,10,8); return; }
      if(k==='soapS'){ c.globalAlpha=.95; c.fillRect(-w/2,lvl-2,w,10); c.globalAlpha=1; return; }
      if(metal){ if(k==='Fe'){ c.save(); c.translate(0,y-12); c.rotate(-0.5); c.fillRect(-4,-30,8,58); c.fillRect(-9,-32,18,6); c.restore(); if(o.c.Cu){ c.fillStyle=SP.Cu.col; c.globalAlpha=.8; c.save(); c.translate(0,y-12); c.rotate(-0.5); c.fillRect(-5,-8,10,36); c.restore(); c.globalAlpha=1; } }
        else { for(let i=0;i<Math.min(6,1+Math.round(o.c[k])) ;i++){ seed=(seed*9301+49297)%233280; const px=(seed/233280-0.5)*rw*1.6; c.beginPath(); c.ellipse(px,y-5,7,4.5,0,0,7); c.fill(); } } }
      else { const ph=Math.min(26,4+o.c[k]*3); c.globalAlpha=.9; for(let i=0;i<n;i++){ seed=(seed*9301+49297)%233280; const px=(seed/233280-0.5)*rw*1.9; seed=(seed*9301+49297)%233280; c.beginPath(); c.arc(px,y-(seed/233280)*ph,2.6,0,7); c.fill(); } c.globalAlpha=1; y-=ph*0.6; } }); }
  if(fx.bub>0&&v>0.01){ c.strokeStyle='rgba(255,255,255,.9)'; c.lineWidth=1.2; for(let i=0;i<14;i++){ const ph=(t*1.6+i*0.37)%1, bx=Math.sin(i*12.9)*(kind==='tube'?w/2-12:w/2-18), by=innerBot-8-(innerBot-8-lvl)*ph; c.beginPath(); c.arc(bx+Math.sin(t*5+i)*2,by,2+(i%3),0,7); c.stroke(); } }
  c.restore();
  if(fx.gas==='NO'&&fx.bub>0){ c.fillStyle='rgba(160,70,20,'+Math.min(.5,fx.bub*.12)+')'; c.beginPath(); c.ellipse(0,-h/2-14,w/2,14,0,0,7); c.fill(); }
  if(fx.hot>0||(s&&o.bench&&heated(s,o))){ c.strokeStyle='rgba(255,140,40,.6)'; c.lineWidth=1.5; for(let i=-1;i<=1;i++){ c.beginPath(); for(let k=0;k<6;k++){ const yy=-h/2-6-k*5; c.lineTo(i*12+Math.sin(t*6+k+i)*3,yy); } c.stroke(); } }
  if(window.ART){ glassOutline(c,kind,w,h,shape); } else { shape(); c.strokeStyle=css('--ink'); c.lineWidth=2; c.stroke(); c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=3; c.beginPath(); c.moveTo(kind==='tube'?-w/2+11:-w/2+14,-h/2+16); c.lineTo(kind==='tube'?-w/2+11:-w/2+18,h/2-26); c.stroke(); }
  if(window.ART&&kind==='beaker'&&!o.icon){ /* cốc 100 mL: vạch chia nhỏ nhất 10 mL (TT39 Hóa học III.1.4), số mỗi 20 mL */ const gc=ART.dark()?'rgba(255,255,255,.9)':'rgba(40,52,66,.85)'; c.strokeStyle=gc; c.fillStyle=gc; c.lineWidth=1.1; c.font='600 8px '+css('--f-body'); c.textAlign='right'; for(let i=1;i<10;i++){ const yy=innerBot-(innerBot-innerTop)*i/10; c.beginPath(); c.moveTo(w/2-16-(i%2?0:6),yy); c.lineTo(w/2-10,yy); c.stroke(); if(i%2===0) c.fillText(String(i*10),w/2-24,yy+3); } }
  else if(!window.ART&&kind!=='tube'&&!o.icon){ c.strokeStyle=css('--muted'); c.lineWidth=1; for(let i=1;i<5;i++){ const yy=innerBot-(innerBot-innerTop)*i/5; c.beginPath(); c.moveTo(w/2-26,yy); c.lineTo(w/2-16,yy); c.stroke(); c.fillStyle=css('--muted'); c.font='9px '+css('--f-body'); c.textAlign='right'; c.fillText(String(i*20),w/2-28,yy+3); } }
  if(!o.icon&&s){ c.fillStyle=css('--muted'); c.font='12px '+css('--f-body'); c.textAlign='center'; c.fillText(v>0.01?vn(v,1)+' mL':(Object.keys(o.c||{}).some(k=>SP[k])?'chất rắn':'trống'),0,h/2+16); } }
/* ---------- đăng ký ---------- */
window.CHEM={vessel:vessel,bottle:bottle,SP:SP,RX:RX,NORX:NORX,T:T,G:G,R:R,pH:pH,color:color,heated:heated,react:react};
BENCH.reg('hoa',{n:'Hóa học',T:T,
 cats:[{n:'Dụng cụ chứa',items:['beaker','tube','flask']},{n:'Dụng cụ đun và giá đỡ',items:['lamp','rack']},{n:'Acid',items:['HCl','H2SO4','HNO3','AcOH']},{n:'Base',items:['NaOH','KOH','CaOH2']},
       {n:'Muối',items:['NaCl','CuSO4','FeCl3','AgNO3','BaCl2','Na2CO3','NaHCO3','NaHCO3s','Na2SO4','CaCl2','NH4Cl','KMnO4']},{n:'Kim loại',items:['Zn','Fe','Mg','Cu','Na']},{n:'Oxide và chất khác',items:['CaCO3','CaO','starch','I2','water']},
       {n:'Chất chỉ thị',items:['quy','pp']},{n:'Dụng cụ thử khí',items:['splint','ember','litmus']}],
 tip:'Kéo hóa chất (khung nét đứt) thả vào cốc hoặc ống nghiệm. Đặt ống nghiệm ngay trên đèn cồn để đun.',
 noTarget:t=>'Hãy thả '+lc(T[t].n)+' vào cốc, ống nghiệm hoặc bình tam giác trên bàn.',
 init(s){ s.x.fx=s.x.fx||{}; s.x.gas=s.x.gas||{}; },
 drop(s,t,o){ const tp=T[t]; s.x.fx=s.x.fx||{}; s.x.gas=s.x.gas||{};
   if(tp.tool){ const g=s.x.gas[o.id], recent=g&&s.time-g.t<40;
     if(t==='splint') return !recent?'Que đóm vẫn cháy bình thường: chưa có khí đặc biệt thoát ra.':{O2:'Que đóm bùng cháy mạnh: khí thoát ra là O₂, khí duy trì sự cháy.',H2:'Có tiếng nổ nhỏ lách tách: khí H₂ cháy trong không khí.',CO2:'Que đóm tắt: khí CO₂ không duy trì sự cháy.',NH3:'Que đóm tắt.',NO:'Que đóm tắt; khí hóa nâu ngoài không khí.',SO2:'Que đóm tắt; khí có mùi hắc.',C2H4:'Khí cháy với ngọn lửa sáng.',C2H2:'Khí cháy với ngọn lửa sáng, nhiều muội than.'}[g.g]||'Que đóm tắt.';
     if(t==='ember') return !recent?'Que đóm chỉ còn tàn đỏ, không bùng cháy: chưa có khí oxygen.':g.g==='O2'?'Que đóm bùng cháy trở lại: khí thu được là O₂, khí duy trì sự cháy.':'Que đóm không bùng cháy: khí này không phải O₂.';
     return !recent?'Giấy quỳ ẩm không đổi màu.':g.g==='SO2'?'Giấy quỳ ẩm hóa đỏ: SO₂ là oxide acid.':g.g==='CH3NH2'?'Giấy quỳ ẩm hóa xanh: methylamine có tính base.':g.g==='NH3'?'Giấy quỳ ẩm hóa xanh: khí NH₃ có tính base.':g.g==='CO2'?'Giấy quỳ ẩm chuyển hồng nhạt: CO₂ tan trong nước tạo acid yếu.':'Giấy quỳ ẩm không đổi màu.'; }
   /* lượng mỗi lần thả: 1 giọt (0,05 mL, chỉ với chất lỏng), lượng chuẩn của chất (×1) hoặc ×5; nhật kí ghi số thứ tự lần thêm vào từng dụng cụ */
   const md=o.p&&o.p.mult, drop1=md==='g'&&tp.vol>0, mult=drop1?0.05/tp.vol:(+md||1), cap=T[o.t].cap, v=(o.c.__vol||0)+tp.vol*mult; if(v>cap+1e-9){ toast('Dụng cụ đã đầy. Hãy đổ bớt hoặc dùng dụng cụ lớn hơn.'); return null; }
   const sq=(o.c.__seq||0)+1; o.c.__seq=sq; o.c.__vol=v; for(const k in tp.add) o.c[k]=(o.c[k]||0)+tp.add[k]*mult; BENCH.note('Lần '+sq+': thêm '+lc(tp.n)+(tp.vol?' ('+(drop1?'1 giọt, 0,05 mL':vn(tp.vol*mult,1)+' mL')+')':'')+' vào '+lc(T[o.t].n)+'.');
   react(s,o,heated(s,o)); return null; },
 sim(s){ s.x.fx=s.x.fx||{}; s.x.gas=s.x.gas||{}; },
 tick(s,dt){ s.time+=dt; let ch=false; if(s.items.some(o=>o.t==='lamp'&&o.p.lit)) ch=true; Object.keys(s.x.fx||{}).forEach(id=>{ const f=s.x.fx[id]; ['bub','hot','ppt','na'].forEach(k=>{ if(f[k]>0){ f[k]=Math.max(0,f[k]-dt); ch=true; } }); });
   s._h=(s._h||0)+dt; if(s._h>0.6){ s._h=0; s.items.forEach(o=>{ if(o.c&&T[o.t].accepts&&heated(s,o)){ if(react(s,o,true)) ch=true; } }); } return ch; },
 tap(s,o){ if(o.t==='lamp'){ o.p.lit=!o.p.lit; BENCH.note('Đèn cồn '+(o.p.lit?'được thắp.':'đã tắt.')); return true; } return false; },
 added(s,o){ if(T[o.t].accepts) o.p.mult=1; },
 actions(o){ const md=o.p.mult||1; return T[o.t].accepts?[['empty','Đổ bỏ, rửa sạch'],['mg',md==='g'?'Mỗi lần 1 giọt ✓':'Mỗi lần 1 giọt'],['m1',md===1?'Lượng chuẩn ×1 ✓':'Lượng chuẩn ×1'],['m5',md===5?'×5 ✓':'×5']]:o.t==='lamp'?[['lit',o.p.lit?'Tắt đèn':'Thắp đèn']]:[]; },
 act(s,o,a){ if(a==='empty'){ o.c={}; if(s.x.fx) delete s.x.fx[o.id]; if(s.x.gas) delete s.x.gas[o.id]; BENCH.note(T[o.t].n+' đã được rửa sạch.'); } if(a==='mg') o.p.mult='g'; if(a==='m1') o.p.mult=1; if(a==='m5') o.p.mult=5; if(a==='lit') o.p.lit=!o.p.lit; },
 bg(c){ c.fillStyle=css('--panel'); c.fillRect(0,470,1000,130); c.strokeStyle=css('--line'); c.beginPath(); c.moveTo(0,470); c.lineTo(1000,470); c.stroke(); },
 panel(s,el,light){ const o=BENCH.byId(s.sel), sel=o&&T[o.t].accepts&&o.bench===s.bench?o:s.items.find(x=>T[x.t].accepts&&x.bench===s.bench); let h='';
   if(sel){ const c=sel.c, v=c.__vol||0, ks=Object.keys(c).filter(k=>SP[k]&&c[k]>1e-7), p=pH(sel), col=color(sel);
     h+='<h3>'+esc(T[sel.t].n)+(sel!==o?' <span class="hint">(dụng cụ đầu tiên)</span>':'')+'</h3>';
     h+='<div class="kv"><div><span>Thể tích</span><b>'+vn(v,1)+' mL</b></div><div><span>pH ước tính</span><b>'+(p==null?'—':vn(p,1))+'</b></div><div><span>Màu</span><b>'+(col?col[2]:'—')+'</b></div><div><span>Nhiệt độ</span><b>'+(heated(s,sel)?'đang đun':'thường')+'</b></div></div>';
     h+=ks.length?'<div class="tbl"><table class="t"><thead><tr><th>Chất</th><th>Trạng thái</th><th>Số mol</th></tr></thead><tbody>'+ks.filter(k=>SP[k].M||k==='starch').map(k=>'<tr><td class="eqn">'+SP[k].f+'</td><td>'+(SP[k].st==='s'?((SP[k].ppt||['CuOH2','FeOH3','AgCl','BaSO4','BaCO3','CaCO3'].indexOf(k)>=0)&&v>0?'kết tủa':'rắn'):'dung dịch')+'</td><td>'+(k==='starch'?'—':vn(c[k],2)+' mmol')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="hint">Chưa có hóa chất.</p>'; }
   else h+='<h3>Hiện tượng</h3><p class="hint">Đặt một cốc thủy tinh hoặc ống nghiệm lên bàn rồi thả hóa chất vào.</p>';
   if(s.log.length) h+='<h3>Nhật kí thí nghiệm</h3><ul class="blog">'+s.log.slice(0,10).map(l=>{ const [a,b]=l.m.split('|'); return '<li class="'+l.cls+'">'+esc(a)+(b?'<br><span class="eqn">'+esc(b)+'</span>':'')+'</li>'; }).join('')+'</ul>';
   h+='<p class="hint">Mô phỏng định tính để học sinh quan sát hiện tượng; lượng chất và pH là giá trị ước tính.</p>'; el.innerHTML=h; },
 templates:[
  ['Kẽm tác dụng với acid, thử khí bằng que đóm',s=>{ const A=BENCH.addItem; A(s,'rack',300,470); const t1=A(s,'tube',260,360); t1.p.mult=1; t1.c.__vol=4; t1.c.HCl=4; A(s,'tube',340,360).p.mult=1; A(s,'beaker',620,390).p.mult=1; }],
  ['Nhận biết acid, base bằng chất chỉ thị',s=>{ const A=BENCH.addItem; A(s,'rack',500,470); [['HCl',{HCl:2}],['NaOH',{NaOH:2}],['NaCl',{NaCl:2}]].forEach((q,i)=>{ const o=A(s,'tube',420+i*80,360); o.p.mult=1; o.c.__vol=2; Object.assign(o.c,q[1]); }); }],
  ['Kết tủa Cu(OH)₂ rồi đun nóng',s=>{ const A=BENCH.addItem; const o=A(s,'tube',420,330); o.p.mult=1; o.c.__vol=2; o.c.CuSO4=1; A(s,'lamp',700,520); }],
  ['Đinh sắt trong dung dịch CuSO₄',s=>{ const A=BENCH.addItem; const o=A(s,'beaker',420,390); o.p.mult=1; o.c.__vol=10; o.c.CuSO4=5; }],
  ['Nhiệt phân thuốc tím (điều chế oxygen)',s=>{ const A=BENCH.addItem; if(!window.V3){ const o=A(s,'tube',500,350); o.p.mult=1; o.c.KMnO4=3; A(s,'lamp',500,520).p.lit=false; return; } const o=A(s,'tube',372,378); o.rot=97; o.p.mult=1; o.c.KMnO4=3; A(s,'lamp',300,478).p.lit=false; if(BENCH.def('hoa').T.gascol) A(s,'gascol',740,412); }]]
});
})();
