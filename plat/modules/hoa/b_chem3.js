/* ===== Hóa học: bổ sung theo Chương trình GDPT 2018 – nước cứng và cách làm mềm (Hóa học 12), tính chất của amoniac (Hóa học 11) ===== */
(function(){
const C=window.CHEM, SP=C.SP, RX=C.RX, T=C.T, R=C.R;
const rx=(r,p,g,obs,eq,o)=>[r,p,g,obs,eq,o];
Object.assign(SP,{
 CaHCO32:{f:'Ca(HCO₃)₂',st:'aq',M:162}, MgHCO32:{f:'Mg(HCO₃)₂',st:'aq',M:146},
 Soap:{f:'C₁₇H₃₅COONa (xà phòng)',st:'aq',M:306}, scum:{f:'váng muối calcium, magnesium của acid béo',st:'s',M:0,col:'#EFEBDD',ppt:1},
 MgCO3:{f:'MgCO₃',st:'s',M:84,col:'#F4F2EA',ppt:1}
});
RX.push(
 rx({CaHCO32:1},{CaCO3:1},{CO2:1},'Đun sôi: xuất hiện kết tủa trắng (cặn), có bọt khí thoát ra; ion Ca²⁺ bị loại khỏi nước, độ cứng tạm thời mất đi.','Ca(HCO₃)₂ →(t°) CaCO₃↓ + CO₂↑ + H₂O',{heat:1}),
 rx({MgHCO32:1},{MgCO3:1},{CO2:1},'Đun sôi: xuất hiện kết tủa trắng, có bọt khí.','Mg(HCO₃)₂ →(t°) MgCO₃↓ + CO₂↑ + H₂O',{heat:1}),
 rx({CaHCO32:1,Na2CO3:1},{CaCO3:1,NaHCO3:2},null,'Xuất hiện kết tủa trắng: ion Ca²⁺ kết tủa dưới dạng CaCO₃, nước trở nên mềm.','Ca(HCO₃)₂ + Na₂CO₃ → CaCO₃↓ + 2NaHCO₃'),
 rx({MgHCO32:1,Na2CO3:1},{MgCO3:1,NaHCO3:2},null,'Xuất hiện kết tủa trắng: ion Mg²⁺ kết tủa dưới dạng MgCO₃.','Mg(HCO₃)₂ + Na₂CO₃ → MgCO₃↓ + 2NaHCO₃'),
 rx({MgSO4:1,Na2CO3:1},{MgCO3:1,Na2SO4:1},null,'Xuất hiện kết tủa trắng: ion Mg²⁺ kết tủa dưới dạng MgCO₃.','MgSO₄ + Na₂CO₃ → MgCO₃↓ + Na₂SO₄'),
 rx({CaHCO32:1,CaOH2:1},{CaCO3:2},null,'Xuất hiện kết tủa trắng: dùng lượng nước vôi vừa đủ làm mềm nước cứng tạm thời.','Ca(HCO₃)₂ + Ca(OH)₂ → 2CaCO₃↓ + 2H₂O'),
 rx({Soap:2,CaHCO32:1},{scum:1,NaHCO3:2},null,'Xuất hiện váng trắng, xà phòng ít bọt: nước cứng làm giảm tác dụng giặt rửa của xà phòng.','2C₁₇H₃₅COONa + Ca(HCO₃)₂ → (C₁₇H₃₅COO)₂Ca↓ + 2NaHCO₃'),
 rx({Soap:2,CaCl2:1},{scum:1,NaCl:2},null,'Xuất hiện váng trắng, xà phòng ít bọt (nước cứng vĩnh cửu chứa Ca²⁺, Cl⁻).','2C₁₇H₃₅COONa + CaCl₂ → (C₁₇H₃₅COO)₂Ca↓ + 2NaCl'),
 rx({Soap:2,MgSO4:1},{scum:1,Na2SO4:1},null,'Xuất hiện váng trắng, xà phòng ít bọt.','2C₁₇H₃₅COONa + MgSO₄ → (C₁₇H₃₅COO)₂Mg↓ + Na₂SO₄'),
 rx({NH3:1,HCl:1},{NH4Cl:1},null,'Phản ứng trung hòa: ammonia có tính base, kết hợp với acid tạo muối ammonium (ở thể khí tạo “khói trắng” NH₄Cl).','NH₃ + HCl → NH₄Cl'),
 rx({NH3:2,H2SO4:1},{NH4SO4:1},null,'Phản ứng trung hòa tạo muối ammonium sulfate (một loại phân đạm).','2NH₃ + H₂SO₄ → (NH₄)₂SO₄'),
 rx({NH3:3,AlCl3:1},{AlOH3:1,NH4Cl:3},null,'Xuất hiện kết tủa keo trắng, không tan trong NH₃ dư.','AlCl₃ + 3NH₃ + 3H₂O → Al(OH)₃↓ + 3NH₄Cl')
);
if(!SP.NH4SO4) SP.NH4SO4={f:'(NH₄)₂SO₄',st:'aq',M:132};
if(!SP.AlCl3) SP.AlCl3={f:'AlCl₃',st:'aq',M:133.5};
if(!SP.AlOH3) SP.AlOH3={f:'Al(OH)₃',st:'s',M:78,col:'#F6F6F2',ppt:1};
Object.assign(T,{
 hardT:R('nước cứng','Nước cứng tạm thời','Nước chứa các ion Ca²⁺, Mg²⁺ và HCO₃⁻ (như nước giếng khoan vùng núi đá vôi).',{CaHCO32:0.4,MgHCO32:0.1},10),
 hardP:R('nước cứng','Nước cứng vĩnh cửu','Nước chứa các ion Ca²⁺, Mg²⁺ cùng Cl⁻, SO₄²⁻; đun sôi không làm mềm được.',{CaCl2:0.4,MgSO4:0.1},10),
 soap:R('xà phòng','Dung dịch xà phòng','Sodium stearate tan trong nước, tạo bọt khi lắc với nước mềm.',{Soap:1},2),
 AlCl3:R('AlCl₃','Dung dịch AlCl₃ 0,5M','Muối aluminium chloride.',{AlCl3:1},2)
});
const D=BENCH.def('hoa');
D.cats.push({n:'Nước cứng',bench:'pu',items:['hardT','hardP','soap','Na2CO3','CaOH2','water']});
D.cats.forEach(c=>{ if(c.n==='Muối'&&c.items.indexOf('AlCl3')<0) c.items.push('AlCl3'); });
const A=(s,t,x,y,p)=>BENCH.addItem(s,t,x,y,p);
const vessel=(s,t,x,y,c)=>{ const o=A(s,t,x,y); o.p.mult=1; Object.assign(o.c,c); return o; };
D.templates.push(
 ['Nước cứng và cách làm mềm nước cứng',s=>{ s.bench='pu'; vessel(s,'beaker',250,390,{__vol:20,CaHCO32:0.4,MgHCO32:0.1}); vessel(s,'beaker',470,390,{__vol:20,CaHCO32:0.4,MgHCO32:0.1}); vessel(s,'beaker',690,390,{__vol:20,CaCl2:0.4,MgSO4:0.1}); A(s,'lamp',470,540); },'pu'],
 ['Tính chất của ammonia',s=>{ s.bench='pu'; A(s,'rack',260,470); vessel(s,'tube',220,360,{__vol:3,NH4Cl:2}); vessel(s,'tube',300,360,{__vol:3,NH3:2}); vessel(s,'beaker',560,390,{__vol:10,NH3:4}); A(s,'lamp',220,540); },'pu']
);
})();
