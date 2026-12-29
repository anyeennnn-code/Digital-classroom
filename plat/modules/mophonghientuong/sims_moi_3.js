/* ===== Mô phỏng viết mới, giai đoạn 6 đợt 3 (phiên bản 99) – 5 lõi còn thiếu so với báo cáo “Phân hệ mô phỏng theo GDPT”:
   điện hóa (pin Galvani, điện phân, ăn mòn – Hóa 12), cảm ứng điện từ (KHTN 9, VL 12), tốc độ và khoảng cách phanh (KHTN 7, VL 10),
   Mặt Trăng – nhật thực – nguyệt thực – thủy triều (KHTN 6, CĐ VL 10.2), trao đổi nước ở thực vật (KHTN 7, Sinh 11).
   Hàm thuần cho kiểm thử: MPS2.KM3 (tests/t_gd6d.js). */
(function(){
if(!window.MPS2||!window.MPK) return;
const vn=MPS2.vn, K=MPK, T=K.T, PI=Math.PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs, exp=Math.exp;
const R=o=>MPS2.reg(o), KM3={}, F=96485, VM=24.79;
function wtxt(c,t,x,y,w,o){ o=o||{}; const s=o.s||11; c.font=(o.w||500)+' '+s+'px '+css('--f-body'); const ws=String(t).split(' '); let line='', yy=y; ws.forEach(wd=>{ const tt=line?line+' '+wd:wd; if(c.measureText(tt).width>w&&line){ K.txt(c,line,x,yy,o); line=wd; yy+=s*1.3; } else line=tt; }); if(line){ K.txt(c,line,x,yy,o); yy+=s*1.3; } return yy; }

/* ================= 1. Pin Galvani ================= */
const MET={Mg:{l:'Magnesium (Mg)',E:-2.37,n:2,M:24.31,ion:'Mg²⁺',col:'#CED4DA'},Al:{l:'Nhôm (Al)',E:-1.66,n:3,M:26.98,ion:'Al³⁺',col:'#DEE2E6'},Zn:{l:'Kẽm (Zn)',E:-0.76,n:2,M:65.38,ion:'Zn²⁺',col:'#ADB5BD'},
  Fe:{l:'Sắt (Fe)',E:-0.44,n:2,M:55.85,ion:'Fe²⁺',col:'#868E96'},Pb:{l:'Chì (Pb)',E:-0.13,n:2,M:207.2,ion:'Pb²⁺',col:'#6C757D'},Cu:{l:'Đồng (Cu)',E:0.34,n:2,M:63.55,ion:'Cu²⁺',col:'#C8783C'},Ag:{l:'Bạc (Ag)',E:0.80,n:1,M:107.87,ion:'Ag⁺',col:'#E9ECEF'}};
const RIN=5;
KM3.pin=(a,b,cau,Rn)=>{ if(a===b||!cau) return {E:a===b?0:abs(MET[a].E-MET[b].E),I:0,an:MET[a].E<=MET[b].E?a:b,ca:MET[a].E<=MET[b].E?b:a}; const an=MET[a].E<MET[b].E?a:b, ca=an===a?b:a, E=MET[ca].E-MET[an].E; return {E:E,I:E/(Rn+RIN),an:an,ca:ca}; };
KM3.dm=(met,I,tmin)=>MET[met].M*I*tmin*60/(MET[met].n*F);   // g
R({ id:'hoa.dh.pin-galvani', time:'cont', tscale:1, tunit:'phút',
  q:'Vì sao cắm hai thanh kim loại khác nhau vào dung dịch rồi nối dây thì đèn sáng? Kim loại nào bị mòn đi?',
  levels:[{k:'H12',l:'Hóa học 12'}],
  params:[{k:'a',l:'Điện cực trái',opts:Object.keys(MET).map(k=>[k,MET[k].l]),def:'Zn',reset:true},{k:'b',l:'Điện cực phải',opts:Object.keys(MET).map(k=>[k,MET[k].l]),def:'Cu',reset:true},
    {k:'cau',l:'Cầu muối',opts:[['1','Có'],['0','Không (bỏ cầu muối)']],def:'1'},{k:'Rn',l:'Điện trở mạch ngoài',u:'Ω',min:1,max:100,step:1,def:10,dec:0}],
  qty:{t:{l:'Thời gian',u:'phút',dec:1},E:{l:'Sức điện động của pin',u:'V',dec:2},I:{l:'Cường độ dòng điện',u:'mA',dec:1},dA:{l:'Khối lượng điện cực âm giảm',u:'g',dec:4},dC:{l:'Khối lượng điện cực dương tăng',u:'g',dec:4}},
  show:['E','I','dA','dC'], rec:{cols:['E','I']},
  keepState(){ },
  model:{ init(){ return {t:0,q:0}; }, step(st,p,dt){ if(st.t>=60) return; const r=KM3.pin(p.a,p.b,p.cau==='1',p.Rn); st.t=Math.min(60,st.t+dt); st.q+=r.I*dt; },
    derived(st,p){ const r=KM3.pin(p.a,p.b,p.cau==='1',p.Rn), Q=st.q*60; return {valid:true,t:st.t,E:r.E,I:r.I*1000,an:r.an,ca:r.ca,dA:r.I>0||st.q>0?MET[r.an].M*Q/(MET[r.an].n*F):0,dC:r.I>0||st.q>0?MET[r.ca].M*Q/(MET[r.ca].n*F):0}; },
    done(st){ return st.t>=60; } },
  views:{ secondName:'Bề mặt điện cực (vi mô)',
    macro(c,W,H,st,p,d,ctx){ const bw=Math.min(130,W*0.3), bh=H*0.42, y0=H-24, xL=W*0.25, xR=W*0.75, on=d.I>0;
      [[xL,p.a],[xR,p.b]].forEach(q=>{ c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(q[0]-bw/2,y0-bh); c.lineTo(q[0]-bw/2,y0); c.lineTo(q[0]+bw/2,y0); c.lineTo(q[0]+bw/2,y0-bh); c.stroke();
        c.fillStyle=q[1]==='Cu'?'rgba(28,126,214,.30)':'rgba(116,192,252,.18)'; c.fillRect(q[0]-bw/2+2,y0-bh*0.75,bw-4,bh*0.75-2);
        const thin=q[1]===d.an&&on?Math.max(0.45,1-st.t/140):1, thick=q[1]===d.ca&&on?1+st.t/90:1; c.fillStyle=MET[q[1]].col; c.strokeStyle=K.ink(); c.lineWidth=1; K.rr(c,q[0]-7*thin*thick,y0-bh-30,14*thin*thick,bh+10,2); c.fill(); c.stroke();
        K.txt(c,q[1]+' / '+MET[q[1]].ion,q[0],y0+12,{a:'center',s:11,w:700}); });
      if(p.cau==='1'){ c.strokeStyle='#F08C00'; c.lineWidth=12; c.globalAlpha=0.45; c.beginPath(); c.moveTo(xL+bw*0.25,y0-bh*0.4); c.lineTo(xL+bw*0.25,y0-bh-14); c.lineTo(xR-bw*0.25,y0-bh-14); c.lineTo(xR-bw*0.25,y0-bh*0.4); c.stroke(); c.globalAlpha=1; K.txt(c,T('Cầu muối KNO₃'),W/2,y0-bh-28,{a:'center',s:10,c:K.mut()}); }
      const wy=26; c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(xL,y0-bh-30); c.lineTo(xL,wy); c.lineTo(xR,wy); c.lineTo(xR,y0-bh-30); c.stroke();
      c.fillStyle=K.panel(); K.rr(c,W/2-46,wy-14,92,28,6); c.fill(); c.strokeStyle=K.line(); c.stroke(); K.txt(c,ctx.f('I',d.I),W/2,wy,{a:'center',s:12,w:700,c:K.col(1)});
      if(on){ const dir=d.an===p.a?1:-1, L=(xR-xL), n=8; for(let i=0;i<n;i++){ const f=((st.t*0.8+i/n)%1), x=dir>0?xL+f*L:xR-f*L; if(abs(x-W/2)>50) K.dot(c,x,wy,3,'#1C7ED6'); } K.arrow(c,W/2+(dir>0?54:-54),wy-12,W/2+(dir>0?90:-90),wy-12,'#1C7ED6',1.5,6); K.txt(c,'e⁻',W/2+(dir>0?100:-100),wy-12,{a:'center',s:11,w:700,c:'#1C7ED6'}); }
      if(d.E>0){ K.txt(c,'(−)',d.an===p.a?xL-24:xR+24,y0-bh-20,{a:'center',s:12,w:700}); K.txt(c,'(+)',d.ca===p.a?xL-24:xR+24,y0-bh-20,{a:'center',s:12,w:700,c:'#E03131'}); } },
    second(c,W,H,st,p,d){ if(!(d.E>0)){ wtxt(c,T('Hai điện cực giống nhau: không có chênh lệch thế điện cực nên không có dòng điện.'),12,24,W-24,{s:12}); return; }
      const A=MET[d.an], C=MET[d.ca], mid=W/2; K.seg(c,mid,10,mid,H-10,K.line(),1,[4,4]);
      K.txt(c,T('Cực âm (anode)'),mid/2,16,{a:'center',s:11,w:700}); K.txt(c,T('Cực dương (cathode)'),mid*1.5,16,{a:'center',s:11,w:700,c:'#E03131'});
      c.fillStyle=A.col; c.fillRect(mid/2-14,30,28,H-50); c.fillStyle=C.col; c.fillRect(mid*1.5-14,30,28,H-50);
      const ph=(st.t*1.5)%1; for(let i=0;i<4;i++){ const y=48+i*(H-80)/4; K.dot(c,mid/2+18+ph*40,y,6,'#4DABF7'); K.txt(c,A.ion,mid/2+18+ph*40,y-11,{a:'center',s:9}); K.dot(c,mid*1.5+58-ph*40,y,6,'#F59F00'); K.txt(c,C.ion,mid*1.5+58-ph*40,y-11,{a:'center',s:9}); }
      wtxt(c,d.an+' → '+A.ion+' + '+A.n+'e',8,H-26,mid-12,{s:11,w:700}); wtxt(c,C.ion+' + '+C.n+'e → '+d.ca,mid+8,H-26,mid-12,{s:11,w:700,c:'#E03131'}); } },
  card:(p,d,lv,ctx)=>K.card(['E<sub>pin</sub> = E°<sub>cực dương</sub> − E°<sub>cực âm</sub> = '+ctx.f('E',d.E),'Δm = M · I · t / (n · F); F = 96 485 C/mol']),
  explain(st,p,d,lv,ctx){ if(p.a===p.b) return [{t:T('Hai điện cực cùng một kim loại: thế điện cực bằng nhau nên sức điện động bằng 0, không có dòng điện.')}];
    const A=MET[d.an], C=MET[d.ca], L=[{t:T('Kim loại có thế điện cực chuẩn nhỏ hơn ({a}, E° = {ea} V) là cực âm: bị oxi hóa {a} → {ia} + {n}e, nên thanh {a} mòn dần.',{a:d.an,ea:vn(A.E,2),ia:A.ion,n:A.n})},
      {t:T('Electron đi qua dây dẫn sang cực dương ({c}); tại đó ion {ic} nhận electron thành kim loại bám lên điện cực. Sức điện động E = {E}.',{c:d.ca,ic:C.ion,E:ctx.f('E',d.E)})}];
    L.push({t:p.cau==='1'?T('Cầu muối cho các ion di chuyển giữa hai cốc, giữ cho mỗi dung dịch trung hòa điện nên dòng điện chạy liên tục.'):T('Không có cầu muối: mạch hở, ion không di chuyển được giữa hai cốc nên không có dòng điện dù hai kim loại khác nhau.'),warn:p.cau!=='1'});
    return L; },
  poe:[{q:'Pin Zn – Cu đang cho dòng điện. Nhấc cầu muối ra thì kim của ampe kế thế nào?',opts:[['0','Chỉ về số 0'],['up','Lệch nhiều hơn'],['same','Không đổi']],ans:'0',need:1,why:'Không có cầu muối thì mạch không khép kín (ion không di chuyển được giữa hai dung dịch) nên dòng điện bằng 0.',mis:'Dòng điện chỉ do electron chạy trong dây nên không cần cầu muối.'}],
  apply:{t:'Thế điện cực chuẩn của một số cặp oxi hóa – khử (V).',table:{cols:['Cặp','E° (V)'],rows:Object.keys(MET).map(k=>[MET[k].ion+'/'+k,vn(MET[k].E,2)])},
    q:'Trong các pin ghép từ hai kim loại trong bảng, pin nào có sức điện động lớn nhất?',opts:[['a','Mg – Ag (3,17 V)'],['b','Zn – Cu (1,10 V)'],['c','Fe – Cu (0,78 V)']],ans:'a',
    why:'Sức điện động bằng hiệu thế điện cực chuẩn: hai kim loại cách xa nhau nhất trong dãy (Mg và Ag) cho E = 0,80 − (−2,37) = 3,17 V.'},
  limits:['Dung dịch ở điều kiện chuẩn (1 M, 25 °C) suốt quá trình','Điện trở trong của pin lấy 5 Ω','Bỏ qua phản ứng phụ (ví dụ Mg, Al với nước)']
});

/* ================= 2. Điện phân dung dịch ================= */
KM3.dp=(dd,I,tmin)=>{ const ne=I*tmin*60/F; if(dd==='cuso4'){ const nCu=Math.min(ne/2,0.1), nH2=Math.max(0,(ne-0.2)/2); return {ne:ne,mCu:nCu*63.55,VC:nH2*VM*1000,VA:ne/4*VM*1000,khi:'O₂',khiC:nH2>0?'H₂':'',ion:Math.max(0,0.1-nCu)/0.2}; }
  const nCl=Math.min(ne/2,0.1), nO2=Math.max(0,(ne-0.2)/4); return {ne:ne,mCu:0,VC:ne/2*VM*1000,VA:(nCl+nO2)*VM*1000,nCl:nCl,nO2:nO2,khi:nO2>0?'Cl₂, O₂':'Cl₂',khiC:'H₂',ion:Math.max(0,0.2-2*nCl)/0.2,nOH:Math.min(ne,0.2)}; };
R({ id:'hoa.dh.dien-phan', time:'cont', tscale:1, tunit:'phút',
  q:'Cho dòng điện một chiều qua dung dịch CuSO₄ hay NaCl, ở mỗi điện cực sinh ra chất gì và bao nhiêu?',
  levels:[{k:'H12',l:'Hóa học 12'}],
  params:[{k:'dd',l:'Dung dịch điện phân',opts:[['cuso4','CuSO₄ 0,5 M, 200 mL (điện cực trơ)'],['nacl','NaCl 1 M, 200 mL (có màng ngăn)']],def:'cuso4',reset:true},{k:'I',l:'Cường độ dòng điện',u:'A',min:0.5,max:5,step:0.5,def:2,dec:1}],
  qty:{t:{l:'Thời gian',u:'phút',dec:1},ne:{l:'Số mol electron trao đổi',u:'mol',dec:4},mCu:{l:'Khối lượng Cu bám ở cực âm',u:'g',dec:3},VC:{l:'Khí ở cực âm (25 °C)',u:'mL',dec:0},VA:{l:'Khí ở cực dương (25 °C)',u:'mL',dec:0}},
  show:['ne','mCu','VC','VA'], rec:{cols:['t','I','ne','mCu','VA']},
  keepState(){ },
  model:{ init(){ return {t:0,q:0}; }, step(st,p,dt){ if(st.t>=60) return; st.t=Math.min(60,st.t+dt); st.q+=p.I*dt; },
    derived(st,p){ const r=KM3.dp(p.dd,st.q/Math.max(st.t,1e-9),st.t); return Object.assign({valid:true,t:st.t},r); }, done(st){ return st.t>=60; } },
  views:{ secondName:'Ion di chuyển về hai điện cực (vi mô)',
    macro(c,W,H,st,p,d){ const bw=Math.min(240,W*0.6), bh=H*0.55, x0=W/2-bw/2, y0=H-20, cu=p.dd==='cuso4';
      c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(x0,y0-bh); c.lineTo(x0,y0); c.lineTo(x0+bw,y0); c.lineTo(x0+bw,y0-bh); c.stroke();
      c.fillStyle=cu?'rgba(28,126,214,'+(0.08+0.32*d.ion)+')':'rgba(116,192,252,.18)'; c.fillRect(x0+2,y0-bh*0.8,bw-4,bh*0.8-2);
      if(!cu){ K.seg(c,W/2,y0-bh*0.8,W/2,y0-2,K.mut(),2,[3,3]); if(d.nOH>0){ c.fillStyle='rgba(230,73,128,'+Math.min(0.5,d.nOH*3)+')'; c.fillRect(x0+2,y0-bh*0.8,bw/2-4,bh*0.8-2); } K.txt(c,T('màng ngăn'),W/2,y0-bh*0.8-8,{a:'center',s:9,c:K.mut()}); }
      const xc=x0+bw*0.22, xa=x0+bw*0.78; c.fillStyle='#495057'; c.fillRect(xc-6,y0-bh-24,12,bh); c.fillRect(xa-6,y0-bh-24,12,bh);
      if(cu&&d.mCu>0){ c.fillStyle='#C8783C'; c.fillRect(xc-6-Math.min(4,d.mCu),y0-bh*0.8,12+2*Math.min(4,d.mCu),bh*0.8-26); }
      const rr=K.rng(Math.floor(st.t*20)+3); const bub=(x,n,col)=>{ for(let i=0;i<n;i++) K.dot(c,x+(rr()-0.5)*16,y0-30-rr()*bh*0.6,2.4,'rgba(255,255,255,.9)',col); };
      if(st.t>0&&st.t<60){ bub(xa,8,p.dd==='nacl'?'#94D82D':'#74C0FC'); if(d.VC>0) bub(xc,8,'#74C0FC'); }
      c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(xc,y0-bh-24); c.lineTo(xc,24); c.lineTo(xa,24); c.lineTo(xa,y0-bh-24); c.stroke();
      c.fillStyle=K.panel(); K.rr(c,W/2-40,10,80,28,6); c.fill(); c.strokeStyle=K.line(); c.stroke(); K.txt(c,vn(p.I,1)+' A',W/2,24,{a:'center',s:12,w:700});
      K.txt(c,'(−) '+T('cực âm'),xc+8,y0-bh-34,{a:'right',s:11,w:700}); K.txt(c,'(+) '+T('cực dương'),xa-8,y0-bh-34,{s:11,w:700,c:'#E03131'}); },
    second(c,W,H,st,p,d){ const cu=p.dd==='cuso4', r=K.rng(4), ph=(st.t*0.6)%1;
      K.seg(c,14,20,14,H-10,'#495057',6); K.seg(c,W-14,20,W-14,H-10,'#495057',6); K.txt(c,'(−)',24,12,{s:11,w:700}); K.txt(c,'(+)',W-24,12,{a:'right',s:11,w:700,c:'#E03131'});
      for(let i=0;i<10;i++){ const y=30+r()*(H-50), x0=40+r()*(W-80); const xc=x0-(x0-20)*ph*0.8, xa=x0+(W-20-x0)*ph*0.8;
        if(i<5){ K.dot(c,xc,y,7,cu?'#1C7ED6':'#868E96'); K.txt(c,cu?'Cu²⁺':'Na⁺',xc,y,{a:'center',s:7,w:700,c:'#fff'}); }
        else { K.dot(c,xa,y,7,cu?'#F59F00':'#94D82D'); K.txt(c,cu?'SO₄²⁻':'Cl⁻',xa,y,{a:'center',s:7,w:700,c:'#111'}); } }
      wtxt(c,T('Ion dương đi về cực âm, ion âm đi về cực dương'),24,H-26,W-48,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card(['n<sub>e</sub> = I · t / F; m = M · I · t / (n · F)',p.dd==='cuso4'?'(−) Cu²⁺ + 2e → Cu · (+) 2H₂O → O₂ + 4H⁺ + 4e':'(−) 2H₂O + 2e → H₂ + 2OH⁻ · (+) 2Cl⁻ → Cl₂ + 2e']),
  explain(st,p,d,lv,ctx){ if(st.t<=0) return [{t:T('Bấm Chạy để cho dòng điện một chiều đi qua dung dịch.')}]; const L=[];
    if(p.dd==='cuso4'){ L.push({t:T('Ở cực âm, ion Cu²⁺ nhận electron thành đồng bám lên điện cực ({m}); màu xanh của dung dịch nhạt dần.',{m:ctx.f('mCu',d.mCu)})}); L.push({t:T('Ở cực dương (trơ), nước bị oxi hóa giải phóng khí O₂ ({v}); dung dịch có thêm ion H⁺ nên tính acid tăng.',{v:ctx.f('VA',d.VA)})}); if(d.VC>0) L.push({t:T('Cu²⁺ đã hết: ở cực âm nước bị khử, bắt đầu có khí H₂.'),warn:true}); }
    else { L.push({t:T('Ở cực dương, ion Cl⁻ nhường electron thành khí Cl₂ màu vàng lục; ở cực âm, nước bị khử giải phóng khí H₂ ({v}) và tạo ion OH⁻ (phenolphthalein hóa hồng).',{v:ctx.f('VC',d.VC)})}); L.push({t:T('Màng ngăn giữ Cl₂ không tác dụng với NaOH, nên thu được dung dịch NaOH – cách sản xuất xút trong công nghiệp.')}); if(d.nO2>0) L.push({t:T('Cl⁻ đã hết: ở cực dương nước bị oxi hóa, có thêm khí O₂.'),warn:true}); }
    L.push({t:T('Lượng chất sinh ra tỉ lệ với điện lượng I · t (định luật Faraday): {n} electron đã trao đổi.',{n:ctx.f('ne',d.ne)})});
    return L; },
  poe:[{q:'Điện phân dung dịch CuSO₄ bằng điện cực trơ. Chất gì bám lên cực âm?',opts:[['cu','Đồng (Cu)'],['s','Lưu huỳnh (S)'],['h2','Khí H₂']],ans:'cu',need:1,why:'Ion Cu²⁺ đi về cực âm và nhận electron: Cu²⁺ + 2e → Cu.',mis:'Ion SO₄²⁻ bị khử ở cực âm.'}],
  apply:{t:'Mạ đồng một vật bằng dòng điện 2 A (theo định luật Faraday).',table:{cols:['Thời gian (phút)','Khối lượng Cu (g)'],rows:[10,20,30,60].map(m=>[m,vn(63.55*2*m*60/(2*F),3)])},
    q:'Muốn lớp đồng dày gấp đôi trong cùng thời gian, cần làm gì?',opts:[['a','Tăng cường độ dòng điện lên gấp đôi'],['b','Tăng nồng độ CuSO₄ lên gấp đôi'],['c','Dùng điện cực to gấp đôi']],ans:'a',
    why:'Khối lượng kim loại bám vào tỉ lệ với điện lượng I · t; tăng I gấp đôi thì khối lượng đồng gấp đôi.'},
  limits:['Hiệu suất dòng điện 100 %, khí đo ở 25 °C, 1 bar (24,79 L/mol)','Bỏ qua khí tan trong nước','Điện cực trơ (than chì, platin)']
});

/* ================= 3. Ăn mòn điện hóa, bảo vệ sắt ================= */
const ENV={kk:{l:'Không khí khô',r:0},nuoc:{l:'Nước cất',r:1},muoi:{l:'Nước muối 3,5 % (như nước biển)',r:4}};
const GHEP={khong:{l:'Đinh sắt riêng',fe:1,zn:0},cu:{l:'Đinh sắt quấn dây đồng',fe:3,zn:0},zn:{l:'Đinh sắt gắn miếng kẽm',fe:0,zn:1.5},son:{l:'Đinh sắt sơn phủ',fe:0.05,zn:0}};
KM3.ram=(env,gh,days)=>{ const b=2*ENV[env].r; return {fe:b*GHEP[gh].fe*days,zn:b*GHEP[gh].zn*days}; };   // mg (mô hình)
R({ id:'hoa.dh.an-mon', time:'cont', tscale:1, tunit:'ngày',
  q:'Vì sao đinh sắt để gần biển gỉ nhanh hơn? Gắn miếng kẽm vào vỏ tàu để làm gì?',
  levels:[{k:'H12',l:'Hóa học 12'}],
  params:[{k:'env',l:'Môi trường',opts:Object.keys(ENV).map(k=>[k,ENV[k].l]),def:'muoi',reset:true},{k:'gh',l:'Cách xử lí đinh sắt',opts:Object.keys(GHEP).map(k=>[k,GHEP[k].l]),def:'khong',reset:true}],
  qty:{t:{l:'Thời gian',u:'ngày',dec:1},fe:{l:'Lượng sắt bị ăn mòn (mô hình)',u:'mg',dec:1},zn:{l:'Lượng kẽm bị ăn mòn (mô hình)',u:'mg',dec:1}},
  show:['t','fe','zn'], rec:{cols:['t','fe','zn']},
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t=Math.min(30,st.t+dt); }, done(st){ return st.t>=30; },
    derived(st,p){ return Object.assign({valid:true,t:st.t},KM3.ram(p.env,p.gh,st.t)); } },
  views:{ secondName:'Pin điện hóa trên bề mặt sắt (vi mô)',
    macro(c,W,H,st,p,d){ const cx=W/2, y0=H-20, tw=70, th=H*0.7; c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(cx-tw/2,y0-th); c.lineTo(cx-tw/2,y0-20); c.quadraticCurveTo(cx-tw/2,y0,cx,y0); c.quadraticCurveTo(cx+tw/2,y0,cx+tw/2,y0-20); c.lineTo(cx+tw/2,y0-th); c.stroke();
      if(p.env!=='kk'){ c.fillStyle=p.env==='muoi'?'rgba(116,192,252,.35)':'rgba(116,192,252,.2)'; c.fillRect(cx-tw/2+2,y0-th*0.65,tw-4,th*0.65-4); }
      const nx=cx-6, ny0=y0-th-10, nh=th*0.85; c.fillStyle=p.gh==='son'?'#2F9E44':'#868E96'; c.fillRect(nx,ny0,12,nh); c.fillRect(nx-8,ny0-6,28,6);
      const rust=Math.min(1,d.fe/300), r=K.rng(7); for(let i=0;i<Math.round(60*rust);i++) K.dot(c,nx+r()*12,ny0+nh*0.3+r()*nh*0.7,2+r()*2,'rgba(166,78,33,'+(0.5+0.5*r())+')');
      if(p.gh==='cu'){ c.strokeStyle='#C8783C'; c.lineWidth=2.5; for(let i=0;i<8;i++){ const y=ny0+nh*0.45+i*7; c.beginPath(); c.moveTo(nx-3,y); c.lineTo(nx+15,y+4); c.stroke(); } }
      if(p.gh==='zn'){ const zl=Math.max(0.3,1-d.zn/400); c.fillStyle='#ADB5BD'; c.fillRect(nx+12,ny0+nh*0.55,16*zl,26); c.strokeStyle=K.ink(); c.strokeRect(nx+12,ny0+nh*0.55,16*zl,26); K.txt(c,'Zn',nx+20,ny0+nh*0.55+13,{a:'center',s:9,w:700}); }
      K.txt(c,T(ENV[p.env].l),12,16,{s:12,w:700}); K.txt(c,T(GHEP[p.gh].l),12,34,{s:11,c:K.mut()}); },
    second(c,W,H,st,p,d){ if(p.env==='kk'){ wtxt(c,T('Không khí khô: không có dung dịch chất điện li nên không hình thành pin điện hóa, sắt hầu như không gỉ.'),12,24,W-24,{s:12}); return; }
      const an=p.gh==='zn'?'Zn':'Fe', ca=p.gh==='cu'?'Cu':p.gh==='zn'?'Fe':'Fe (C)'; c.fillStyle=an==='Zn'?'#ADB5BD':'#868E96'; c.fillRect(20,40,W/2-30,24); c.fillStyle=p.gh==='cu'?'#C8783C':'#868E96'; c.fillRect(W/2+10,40,W/2-30,24);
      K.txt(c,T('Cực âm')+': '+an,W/4,30,{a:'center',s:11,w:700}); K.txt(c,T('Cực dương')+': '+ca,W*0.75,30,{a:'center',s:11,w:700,c:'#E03131'});
      if(p.gh==='son'){ wtxt(c,T('Lớp sơn ngăn sắt tiếp xúc với dung dịch và oxygen nên không hình thành pin điện hóa.'),12,90,W-24,{s:12}); return; }
      const ph=(st.t*0.8)%1; for(let i=0;i<5;i++) K.dot(c,30+(W-60)*((ph+i/5)%1),52,3,'#1C7ED6'); K.arrow(c,W/2-30,80,W/2+30,80,'#1C7ED6',1.5,6); K.txt(c,'e⁻',W/2,92,{a:'center',s:11,w:700,c:'#1C7ED6'});
      wtxt(c,an+' → '+(an==='Zn'?'Zn²⁺':'Fe²⁺')+' + 2e',12,H-40,W/2-20,{s:11,w:700}); wtxt(c,'O₂ + 2H₂O + 4e → 4OH⁻',W/2+6,H-40,W/2-14,{s:11,w:700,c:'#E03131'}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Ăn mòn điện hóa cần: hai điện cực khác nhau, tiếp xúc với nhau và cùng tiếp xúc dung dịch chất điện li')),esc(T('Kim loại hoạt động mạnh hơn là cực âm và bị ăn mòn'))]),
  explain(st,p,d,lv,ctx){ const L=[];
    if(p.env==='kk') L.push({t:T('Không khí khô: không có dung dịch chất điện li, sắt hầu như không bị ăn mòn.')});
    else if(p.gh==='khong') L.push({t:p.env==='muoi'?T('Trong nước muối, sắt và tạp chất (carbon) tạo vô số pin nhỏ; nước muối dẫn điện tốt nên sắt bị ăn mòn nhanh gấp khoảng 4 lần trong nước cất – vì vậy đồ sắt gần biển gỉ nhanh.'):T('Trong nước, sắt và tạp chất tạo các pin điện hóa nhỏ nên sắt bị ăn mòn dần.')});
    if(p.env!=='kk'&&p.gh==='cu') L.push({t:T('Sắt tiếp xúc với đồng trong dung dịch tạo pin điện hóa Fe – Cu: sắt (hoạt động mạnh hơn) là cực âm, bị ăn mòn nhanh hơn nhiều so với sắt riêng.')});
    if(p.env!=='kk'&&p.gh==='zn') L.push({t:T('Kẽm hoạt động mạnh hơn sắt nên kẽm là cực âm, bị ăn mòn thay cho sắt; sắt được bảo vệ (phương pháp điện hóa – gắn kẽm vào vỏ tàu biển).')});
    if(p.env!=='kk'&&p.gh==='son') L.push({t:T('Sơn phủ cách li sắt với môi trường (phương pháp bảo vệ bề mặt) nên sắt gần như không bị ăn mòn.')});
    return L; },
  poe:[{q:'Đinh sắt quấn dây đồng và đinh sắt riêng cùng ngâm trong nước muối. Đinh nào gỉ nhanh hơn?',opts:[['cu','Đinh quấn dây đồng'],['fe','Đinh sắt riêng'],['bang','Như nhau']],ans:'cu',need:1,why:'Fe và Cu tiếp xúc nhau trong dung dịch chất điện li tạo pin điện hóa, sắt là cực âm nên bị ăn mòn nhanh hơn.',mis:'Đồng bọc ngoài bảo vệ sắt nên sắt gỉ chậm hơn.'}],
  apply:{t:'Lượng sắt bị ăn mòn sau 30 ngày trong nước muối (mô hình, mg).',table:{cols:['Cách xử lí','Sắt bị ăn mòn (mg)','Kẽm bị ăn mòn (mg)'],rows:Object.keys(GHEP).map(k=>{ const r=KM3.ram('muoi',k,30); return [GHEP[k].l,vn(r.fe,0),vn(r.zn,0)]; })},
    q:'Vì sao người ta gắn các khối kẽm vào phần vỏ tàu ngâm dưới nước biển?',opts:[['a','Kẽm bị ăn mòn thay cho vỏ tàu bằng thép'],['b','Kẽm làm tàu nặng hơn, chạy êm hơn'],['c','Kẽm làm nước biển bớt mặn']],ans:'a',
    why:'Kẽm hoạt động mạnh hơn sắt nên là cực âm của pin Zn – Fe, bị oxi hóa thay cho sắt; các khối kẽm được thay định kì.'},
  limits:['Tốc độ ăn mòn là số liệu tương đối của mô hình, chỉ dùng để so sánh','Bỏ qua nhiệt độ, độ pH và lượng oxygen hòa tan']
});

/* ================= 4. Cảm ứng điện từ ================= */
const CU={A:4e-4,x0:0.02,Rc:50};
const MODE={vao:{l:'Đưa nam châm lại gần, vào trong cuộn dây'},ra:{l:'Rút nam châm ra xa cuộn dây'},dd:{l:'Cho nam châm chuyển động qua lại'},yen:{l:'Để nam châm đứng yên trong cuộn dây'},quay:{l:'Quay nam châm trước cuộn dây (máy phát xoay chiều)'}};
KM3.Bx=(Bm,x)=>Bm/Math.pow(1+(x/CU.x0)*(x/CU.x0),1.5);
KM3.flux=(N,Bm,x)=>N*CU.A*KM3.Bx(Bm,x);
function cuPos(p,t){ const v=p.v; if(p.mode==='vao') return Math.max(0,0.15-v*t); if(p.mode==='ra') return Math.min(0.15,v*t); if(p.mode==='dd') return 0.06+0.06*cos(v/0.06*t); return 0; }
function cuFlux(p,t){ if(p.mode==='quay') return p.N*CU.A*KM3.Bx(p.Bm,CU.x0)*cos(2*PI*p.f*t); return KM3.flux(p.N,p.Bm,cuPos(p,t)); }
KM3.emf=(p,t)=>{ const h=1e-4; return -(cuFlux(p,t+h)-cuFlux(p,t-h))/(2*h); };
KM3.emax=p=>p.N*CU.A*KM3.Bx(p.Bm,CU.x0)*2*PI*p.f;
KM3.ipk=p=>{ if(p.mode==='yen') return 0; let m=0; for(let i=0;i<=400;i++){ m=Math.max(m,abs(KM3.emf(p,4*i/400))); } return m/CU.Rc*1000; };
R({ id:'ly.truong.cam-ung-dien-tu', time:'cont', tscale:0.25,
  q:'Vì sao đưa nam châm vào cuộn dây thì kim điện kế lệch một phía, rút ra thì lệch phía ngược lại?',
  levels:[{k:'K9',l:'KHTN 9',thcs:true},{k:'VL12',l:'Vật lí 12'}],
  params:[{k:'mode',l:'Thao tác',opts:Object.keys(MODE).map(k=>[k,MODE[k].l]),def:'vao',reset:true},{k:'v',l:'Tốc độ nam châm',u:'m/s',min:0.1,max:1,step:0.05,def:0.3,dec:2,reset:true,hide:p=>p.mode==='quay'||p.mode==='yen'},
    {k:'f',l:'Tần số quay',u:'Hz',min:0.5,max:5,step:0.5,def:2,dec:1,reset:true,hide:p=>p.mode!=='quay'},{k:'N',l:'Số vòng dây',min:100,max:1000,step:50,def:400,dec:0},{k:'Bm',l:'Nam châm',opts:[[0.1,'Yếu (0,1 T)'],[0.3,'Mạnh (0,3 T)']],def:0.3}],
  qty:{t:{l:'Thời gian',u:'s',dec:2},Phi:{l:'Từ thông qua cuộn dây',u:'mWb',dec:3},e:{l:'Suất điện động cảm ứng',u:'V',dec:3},I:{l:'Dòng điện cảm ứng (qua điện kế 50 Ω)',u:'mA',dec:2},emax:{l:'Suất điện động cực đại (máy phát)',u:'V',dec:3}},
  show:['Phi','e','I'], rec:{cols:['N','v','e']},
  keepState(st,p){ st.hist=[]; st.t=0; },
  model:{ init(p){ return {t:0,hist:[]}; }, step(st,p,dt){ if(st.t>=4) return; st.t+=dt; const H=st.hist; if(!H.length||st.t-H[H.length-1][0]>=0.01){ H.push([st.t,cuFlux(p,st.t)*1000,KM3.emf(p,st.t)]); if(H.length>500) H.shift(); } },
    derived(st,p){ const e=p.mode==='yen'||st.t<=0?0:KM3.emf(p,st.t); return {valid:true,t:st.t,x:cuPos(p,st.t),Phi:cuFlux(p,st.t)*1000,e:e,I:e/CU.Rc*1000,emax:p.mode==='quay'?KM3.emax(p):null}; },
    done(st){ return st.t>=4; } },
  views:{ secondName:'Đồ thị từ thông theo thời gian',
    macro(c,W,H,st,p,d,ctx){ const cy=H*0.42, cx=W*0.62, cl=W*0.22, ch=56, sc=(W*0.5)/0.15;
      c.strokeStyle='#C8783C'; c.lineWidth=2.4; for(let i=0;i<=14;i++){ const x=cx-cl/2+cl*i/14; c.beginPath(); c.ellipse(x,cy,6,ch/2,0,0,2*PI); c.stroke(); }
      let mx, ang=0; if(p.mode==='quay'){ mx=cx-cl/2-60; ang=2*PI*p.f*st.t; } else mx=cx-d.x*sc;
      c.save(); c.translate(mx,cy); c.rotate(ang); c.fillStyle='#E03131'; c.fillRect(0,-12,40,24); c.fillStyle='#1C7ED6'; c.fillRect(-40,-12,40,24); K.txt(c,'N',20,0,{a:'center',s:12,w:700,c:'#fff'}); K.txt(c,'S',-20,0,{a:'center',s:12,w:700,c:'#fff'}); c.restore();
      const gx=cx, gy=H-46, R0=34; c.strokeStyle=K.ink(); c.lineWidth=1.6; K.seg(c,cx-cl/2,cy+ch/2,cx-cl/2,gy,K.ink(),1.6); K.seg(c,cx+cl/2,cy+ch/2,cx+cl/2,gy,K.ink(),1.6); K.seg(c,cx-cl/2,gy,gx-R0,gy,K.ink(),1.6); K.seg(c,gx+R0,gy,cx+cl/2,gy,K.ink(),1.6);
      c.fillStyle=K.panel(); c.beginPath(); c.arc(gx,gy,R0,PI,2*PI); c.fill(); c.stroke(); K.txt(c,'G',gx,gy-8,{a:'center',s:10,w:700,c:K.mut()});
      const fr=Math.max(-1,Math.min(1,d.I/Math.max(0.5,KM3.ipk(p)))), a=-PI/2+fr*1.1; K.seg(c,gx,gy,gx+R0*0.9*cos(a),gy+R0*0.9*sin(a),'#E03131',2);
      if(!ctx.lv.thcs) K.txt(c,'e = '+ctx.f('e',d.e),W-12,16,{a:'right',s:12,w:700}); K.txt(c,T(MODE[p.mode].l),12,16,{s:11,c:K.mut()}); },
    second(c,W,H,st,p){ const Hh=st.hist; if(Hh.length<2){ K.txt(c,T('Bấm Chạy để vẽ đồ thị.'),12,20,{s:12}); return; } const t1=Math.max(1,Hh[Hh.length-1][0]), mx=Math.max(1e-6,...Hh.map(q=>abs(q[1])));
      const Fq=K.frame(c,W,H,{x0:0,x1:t1,y0:-mx*1.1,y1:mx*1.1},{m:28,xl:'t (s)',yl:'Φ (mWb)'}); c.strokeStyle=K.col(1); c.lineWidth=2; c.beginPath(); Hh.forEach((q,i)=>i?c.lineTo(Fq.X(q[0]),Fq.Y(q[1])):c.moveTo(Fq.X(q[0]),Fq.Y(q[1]))); c.stroke(); } },
  graph(st){ const Hh=st.hist; if(Hh.length<2) return null; return {x0:0,x1:Math.max(1,Hh[Hh.length-1][0]),series:[{pts:Hh.map(q=>[q[0],q[2]]),color:K.col(2),w:2}],xlab:T('Thời gian t (s)'),ylab:T('Suất điện động e (V)')}; },
  card:(p,d,lv,ctx)=>K.card(['Φ = N · B · S','e = −ΔΦ / Δt ('+esc(T('định luật Faraday; dấu “−”: định luật Lenz'))+')'].concat(p.mode==='quay'?['E<sub>0</sub> = N · B · S · ω = '+ctx.f('emax',d.emax)]:[])),
  explain(st,p,d,lv,ctx){ const L=[], th=lv.thcs;
    if(p.mode==='yen') L.push({t:T('Nam châm đứng yên: số đường sức từ xuyên qua cuộn dây không đổi nên không có dòng điện cảm ứng, dù từ trường rất mạnh.')});
    else if(st.t<=0) L.push({t:T('Bấm Chạy để nam châm chuyển động.')});
    else if(p.mode==='vao') L.push({t:th?T('Nam châm lại gần: số đường sức từ xuyên qua cuộn dây tăng nên trong cuộn dây xuất hiện dòng điện cảm ứng, kim điện kế lệch.'):T('Nam châm lại gần: từ thông tăng, dòng cảm ứng sinh ra từ trường ngược chiều để chống lại sự tăng đó (định luật Lenz), e = {e}.',{e:ctx.f('e',d.e)})});
    else if(p.mode==='ra') L.push({t:th?T('Nam châm ra xa: số đường sức từ xuyên qua cuộn dây giảm, dòng điện cảm ứng đổi chiều nên kim lệch phía ngược lại.'):T('Nam châm ra xa: từ thông giảm, dòng cảm ứng đổi chiều để chống lại sự giảm (định luật Lenz), e = {e}.',{e:ctx.f('e',d.e)})});
    else if(p.mode==='dd') L.push({t:T('Nam châm chuyển động qua lại: số đường sức từ qua cuộn dây lúc tăng lúc giảm nên dòng cảm ứng liên tục đổi chiều.')});
    else L.push({t:th?T('Quay nam châm: số đường sức từ qua cuộn dây biến thiên tuần hoàn, dòng cảm ứng luân phiên đổi chiều – đó là dòng điện xoay chiều, nguyên tắc của máy phát điện.'):T('Quay nam châm: Φ = Φ₀cos ωt nên e = E₀ sin ωt với E₀ = NBSω = {E}; tần số dòng điện bằng tần số quay.',{E:ctx.f('emax',d.emax)})});
    if(p.mode==='vao'||p.mode==='ra') L.push({t:T('Nam châm chuyển động càng nhanh, số vòng dây càng nhiều thì dòng điện cảm ứng càng lớn.')});
    return L; },
  poe:[{q:'Để yên một nam châm rất mạnh trong lòng cuộn dây nối với điện kế. Kim điện kế thế nào?',opts:[['0','Đứng yên ở số 0'],['lech','Lệch và đứng yên ở một phía'],['dd','Dao động qua lại']],ans:'0',need:1,why:'Dòng điện cảm ứng chỉ xuất hiện khi số đường sức từ (từ thông) qua cuộn dây biến thiên; nam châm đứng yên thì từ thông không đổi.',mis:'Từ trường mạnh trong cuộn dây là đủ tạo ra dòng điện.'}],
  apply:{t:'Máy phát điện xoay chiều: suất điện động cực đại theo số vòng dây và tần số quay (mô hình, nam châm mạnh).',table:{cols:['Số vòng dây','Tần số quay (Hz)','E₀ (V)'],rows:[[200,2],[400,2],[400,4],[800,4]].map(r=>[r[0],r[1],vn(KM3.emax({N:r[0],Bm:0.3,f:r[1]}),3)])},
    q:'Muốn suất điện động của máy phát tăng gấp 4 lần, có thể làm thế nào?',opts:[['a','Tăng gấp đôi số vòng dây và gấp đôi tốc độ quay'],['b','Dùng dây đồng to hơn'],['c','Quay ngược chiều']],ans:'a',
    why:'E₀ = NBSω tỉ lệ với số vòng dây N và tốc độ góc ω: tăng cả hai gấp đôi thì E₀ tăng gấp 4.'},
  limits:['Cảm ứng từ trên trục nam châm tính theo mô hình lưỡng cực, cuộn dây tiết diện 4 cm²','Bỏ qua độ tự cảm của cuộn dây; điện kế có điện trở 50 Ω','Thời gian chạy chậm 4 lần để dễ quan sát']
});

/* ================= 5. Tốc độ và khoảng cách phanh ================= */
const ROAD={kho:{l:'Khô',mu:0.7},uot:{l:'Ướt',mu:0.4},tron:{l:'Trơn (có cát, bùn)',mu:0.25}};
KM3.stop=(vk,tr,mu)=>{ const v=vk/3.6, a=mu*9.8; return {v:v,a:a,dpu:v*tr,dph:v*v/(2*a),d:v*tr+v*v/(2*a),ts:tr+v/a}; };
function carAt(p,t){ const r=KM3.stop(p.v0,p.tr,ROAD[p.mat].mu); if(t<=p.tr) return {s:r.v*t,v:r.v}; const tb=Math.min(t-p.tr,r.v/r.a); return {s:r.dpu+r.v*tb-0.5*r.a*tb*tb,v:Math.max(0,r.v-r.a*tb)}; }
R({ id:'ly.co.toc-do-phanh', time:'cont', tscale:1,
  q:'Xe chạy nhanh gấp đôi thì quãng đường từ lúc thấy vật cản tới lúc dừng hẳn dài thêm bao nhiêu?',
  levels:[{k:'K7',l:'KHTN 7'},{k:'VL10',l:'Vật lí 10'}],
  params:[{k:'v0',l:'Tốc độ ban đầu',u:'km/h',min:20,max:120,step:5,def:60,dec:0,reset:true},{k:'tr',l:'Thời gian phản ứng của người lái',u:'s',min:0.5,max:2.5,step:0.1,def:1,dec:1,reset:true},
    {k:'mat',l:'Mặt đường',opts:Object.keys(ROAD).map(k=>[k,ROAD[k].l]),def:'kho',reset:true},{k:'D',l:'Khoảng cách tới vật cản',u:'m',min:20,max:120,step:5,def:40,dec:0}],
  qty:{t:{l:'Thời gian',u:'s',dec:2},v:{l:'Tốc độ',u:'km/h',dec:1},s:{l:'Quãng đường đã đi',u:'m',dec:1},dpu:{l:'Quãng đường phản ứng',u:'m',dec:1},dph:{l:'Quãng đường phanh',u:'m',dec:1},d:{l:'Quãng đường dừng xe',u:'m',dec:1},a:{l:'Độ lớn gia tốc khi phanh',u:'m/s²',dec:2}},
  show:['v','s','dpu','dph','d'], rec:{cols:['v0','tr','dpu','dph','d']}, sweep:{k:'v0',vals:[30,45,60,75,90,105,120],l:'Quét tốc độ 30 – 120 km/h'},
  keepState(){ },
  model:{ init(p){ return {t:0,hist:[[0,0,p.v0/3.6]]}; }, step(st,p,dt){ const r=KM3.stop(p.v0,p.tr,ROAD[p.mat].mu); if(st.t>=r.ts+0.5) return; st.t+=dt; const q=carAt(p,st.t), H=st.hist; if(st.t-H[H.length-1][0]>=0.05) H.push([st.t,q.s,q.v]); },
    derived(st,p){ const r=KM3.stop(p.v0,p.tr,ROAD[p.mat].mu), q=carAt(p,st.t); return {valid:true,t:st.t,v:q.v*3.6,s:q.s,dpu:r.dpu,dph:r.dph,d:r.d,a:r.a,ts:r.ts,hit:r.d>p.D}; },
    done(st,p){ const r=KM3.stop(p.v0,p.tr,ROAD[p.mat].mu); return st.t>=r.ts+0.5; } },
  views:{ secondName:'Đồng hồ tốc độ',
    macro(c,W,H,st,p,d,ctx){ const y=H*0.58, x0=24, sc=(W-60)/Math.max(p.D+10,d.d+10);
      c.fillStyle=p.mat==='uot'?'#5C7080':p.mat==='tron'?'#7A6A55':'#495057'; c.fillRect(0,y-30,W,60); for(let x=0;x<W;x+=40){ c.fillStyle='#F8F9FA'; c.fillRect(x+(0),y-2,22,4); }
      c.fillStyle='rgba(250,176,5,.55)'; c.fillRect(x0,y+34,d.dpu*sc,8); c.fillStyle='rgba(224,49,49,.55)'; c.fillRect(x0+d.dpu*sc,y+34,d.dph*sc,8);
      K.txt(c,T('phản ứng')+' '+ctx.f('dpu',d.dpu),x0,y+54,{s:10,c:K.mut()}); K.txt(c,T('phanh')+' '+ctx.f('dph',d.dph),x0+d.dpu*sc+4,y+68,{s:10,c:K.mut()});
      const ox=x0+p.D*sc; c.fillStyle='#F59F00'; c.beginPath(); c.moveTo(ox,y-26); c.lineTo(ox+10,y-6); c.lineTo(ox-10,y-6); c.fill(); K.txt(c,T('vật cản'),ox,y-34,{a:'center',s:10,w:700});
      const cx=x0+d.s*sc; c.fillStyle='#1C7ED6'; K.rr(c,cx-34,y-22,34,18,4); c.fill(); c.fillStyle='rgba(255,255,255,.7)'; c.fillRect(cx-14,y-20,10,6); K.dot(c,cx-27,y-4,4,'#212529'); K.dot(c,cx-7,y-4,4,'#212529');
      if(st.t>0&&st.t<p.tr) K.txt(c,T('Người lái đang phản ứng – xe chưa giảm tốc'),12,16,{s:12,w:700,c:K.col(5)}); else if(d.v>0.05&&st.t>0) K.txt(c,T('Đang phanh'),12,16,{s:12,w:700,c:K.col(2)});
      else if(st.t>0) K.txt(c,T(d.hit?'Xe dừng sau vật cản – va chạm!':'Xe dừng trước vật cản'),12,16,{s:12,w:700,c:d.hit?K.col(2):K.col(3)}); },
    second(c,W,H,st,p,d){ const cx=W/2, cy=H*0.62, R0=Math.min(W,H)*0.42; c.strokeStyle=K.line(); c.lineWidth=8; c.beginPath(); c.arc(cx,cy,R0,PI*0.8,PI*2.2); c.stroke();
      for(let v=0;v<=140;v+=20){ const a=PI*0.8+PI*1.4*v/140; K.seg(c,cx+(R0-12)*cos(a),cy+(R0-12)*sin(a),cx+R0*cos(a),cy+R0*sin(a),K.ink(),2); K.txt(c,String(v),cx+(R0-26)*cos(a),cy+(R0-26)*sin(a),{a:'center',s:10}); }
      const a=PI*0.8+PI*1.4*Math.min(140,d.v)/140; K.seg(c,cx,cy,cx+(R0-18)*cos(a),cy+(R0-18)*sin(a),'#E03131',3); K.dot(c,cx,cy,5,K.ink()); K.txt(c,vn(d.v,0)+' km/h',cx,cy+24,{a:'center',s:14,w:700}); } },
  graph(st,p,recs,lv){ const Hh=st.hist, t1=Math.max(2,KM3.stop(p.v0,p.tr,ROAD[p.mat].mu).ts+0.5);
    if(lv&&lv.k==='VL10') return {x0:0,x1:t1,y0:0,series:[{pts:Hh.map(q=>[q[0],q[2]]),w:2.2,color:K.col(2)}],xlab:T('Thời gian t (s)'),ylab:T('Vận tốc v (m/s)'),vlines:[{x:p.tr,t:T('bắt đầu phanh')}]};
    return {x0:0,x1:t1,y0:0,series:[{pts:Hh.map(q=>[q[0],q[1]]),w:2.2}],xlab:T('Thời gian t (s)'),ylab:T('Quãng đường s (m)'),vlines:[{x:p.tr,t:T('bắt đầu phanh')}]}; },
  card:(p,d,lv,ctx)=>K.card([esc(T('Tốc độ'))+' v = s / t; 1 m/s = 3,6 km/h',esc(T('Quãng đường dừng xe'))+' = v · t<sub>'+esc(T('pư'))+'</sub> + v² / (2a) = '+ctx.f('d',d.d)].concat(lv.k==='VL10'?['a = μ · g = '+ctx.f('a',d.a)+'; '+esc(T('độ dốc của đồ thị v – t là gia tốc, diện tích dưới đồ thị là độ dịch chuyển'))]:[])),
  explain(st,p,d,lv,ctx){ const L=[];
    L.push({t:T('Trong thời gian phản ứng ({tr}) xe vẫn chạy đều nên đi thêm {a}; sau đó phanh thêm {b} mới dừng: tổng cộng {d}.',{tr:vn(p.tr,1)+' s',a:ctx.f('dpu',d.dpu),b:ctx.f('dph',d.dph),d:ctx.f('d',d.d)})});
    L.push({t:T('Quãng đường phản ứng tỉ lệ với tốc độ, còn quãng đường phanh tỉ lệ với bình phương tốc độ: chạy nhanh gấp đôi thì quãng đường phanh dài gấp bốn.')});
    if(lv.k==='K7') L.push({t:T('Trên đồ thị quãng đường – thời gian, đoạn thẳng nghiêng đều ứng với lúc xe chạy đều (tốc độ không đổi); đoạn cong dần nằm ngang là lúc xe phanh, tốc độ giảm.')});
    else L.push({t:T('Trên đồ thị vận tốc – thời gian: đoạn nằm ngang là chuyển động đều, đoạn đi xuống có độ dốc bằng gia tốc a = −{a}; diện tích dưới đồ thị bằng quãng đường dừng xe.',{a:ctx.f('a',d.a)})});
    if(p.mat!=='kho') L.push({t:T('Mặt đường ướt hoặc trơn làm lực ma sát nhỏ, gia tốc phanh nhỏ nên quãng đường phanh dài hơn nhiều.')});
    if(st.t>0&&d.v<0.05) L.push({t:d.hit?T('Quãng đường dừng xe lớn hơn khoảng cách tới vật cản: xe đâm vào vật cản. Cần giảm tốc độ, giữ khoảng cách an toàn và tập trung khi lái xe.'):T('Xe dừng kịp trước vật cản.'),warn:d.hit});
    return L; },
  poe:[{q:'Xe đang chạy 30 km/h thì quãng đường phanh là 5 m. Nếu chạy 60 km/h (cùng mặt đường) thì quãng đường phanh khoảng bao nhiêu?',opts:[['10','10 m'],['20','20 m'],['15','15 m']],ans:'20',need:2,why:'Quãng đường phanh v²/(2a) tỉ lệ với bình phương tốc độ: tốc độ gấp đôi thì quãng đường phanh gấp 4, khoảng 20 m.',mis:'Tốc độ gấp đôi thì quãng đường phanh cũng chỉ gấp đôi.'}],
  apply:{t:'Quãng đường dừng xe trên đường khô, thời gian phản ứng 1 s (tính theo mô hình).',table:{cols:['Tốc độ (km/h)','Phản ứng (m)','Phanh (m)','Dừng xe (m)'],rows:[30,50,60,80,100].map(v=>{ const r=KM3.stop(v,1,0.7); return [v,vn(r.dpu,1),vn(r.dph,1),vn(r.d,1)]; })},
    q:'Vì sao không được dùng điện thoại khi lái xe?',opts:[['a','Thời gian phản ứng tăng nên quãng đường phản ứng và quãng đường dừng xe dài hơn'],['b','Điện thoại làm xe chạy nhanh hơn'],['c','Điện thoại làm phanh kém đi']],ans:'a',
    why:'Mất tập trung làm thời gian phản ứng tăng (ví dụ từ 1 s lên 2 s): ở 60 km/h xe đi thêm gần 17 m trước khi bắt đầu phanh.'},
  limits:['Gia tốc phanh không đổi, bằng μg (bánh xe không bị bó cứng, bỏ qua sức cản không khí)','Hệ số ma sát lấy theo giá trị điển hình của từng mặt đường','Đường thẳng, nằm ngang']
});

/* ================= 6. Tuần Trăng, nhật thực, nguyệt thực, thủy triều ================= */
const SYN=29.53;
KM3.phase=age=>{ const th=((age/SYN)%1+1)%1*360; return {th:th,k:(1-cos(th*PI/180))/2}; };
const PNAME=['Trăng mới (không trăng)','Trăng lưỡi liềm đầu tháng','Trăng thượng huyền','Trăng khuyết đầu tháng','Trăng tròn','Trăng khuyết cuối tháng','Trăng hạ huyền','Trăng lưỡi liềm cuối tháng'];
KM3.pname=th=>PNAME[Math.floor(((th+22.5)%360)/45)];
KM3.beta=(lamM,inc,node)=>Math.asin(sin(inc*PI/180)*sin((lamM-node)*PI/180))*180/PI;
KM3.ecl=(th,beta)=>{ const dn=Math.min(th,360-th), df=abs(th-180); if(dn<7&&abs(beta)<1.5) return 'nhat'; if(df<7&&abs(beta)<1.0) return 'nguyet'; return ''; };
KM3.tide=th=>1+0.46*cos(2*th*PI/180);
function moonState(p,t){ const age=p.a0+t, ph=KM3.phase(age), lamS=360*t/365.25, lamM=lamS+ph.th, b=KM3.beta(lamM,p.inc,p.node); return {age:((age%SYN)+SYN)%SYN,th:ph.th,k:ph.k,lamS:lamS,b:b,ecl:KM3.ecl(ph.th,b),tide:KM3.tide(ph.th)}; }
R({ id:'ly.tv.trang-nhat-nguyet-thuc', time:'cont', tscale:2, tunit:'ngày',
  q:'Vì sao Mặt Trăng thay đổi hình dạng trong tháng? Vì sao không phải tháng nào cũng có nhật thực, nguyệt thực?',
  levels:[{k:'K6',l:'KHTN 6',thcs:true},{k:'CD102',l:'Chuyên đề Vật lí 10.2'}],
  params:[{k:'a0',l:'Tuổi Trăng lúc bắt đầu',u:'ngày',min:0,max:29,step:1,def:0,dec:0,reset:true},{k:'inc',l:'Góc nghiêng quỹ đạo Mặt Trăng',u:'°',min:0,max:10,step:0.1,def:5.1,dec:1,reset:true},{k:'node',l:'Vị trí giao điểm quỹ đạo (nút)',u:'°',min:0,max:360,step:5,def:90,dec:0,reset:true}],
  qty:{t:{l:'Thời gian',u:'ngày',dec:1},age:{l:'Tuổi Trăng',u:'ngày',dec:1},k:{l:'Phần đĩa Trăng được chiếu sáng',u:'%',dec:0},b:{l:'Độ lệch của Mặt Trăng khỏi mặt phẳng quỹ đạo Trái Đất',u:'°',dec:2},tide:{l:'Biên độ thủy triều so với trung bình',u:'lần',dec:2}},
  show:['age','k','b','tide'], rec:{cols:['t','age','k','b']},
  model:{ init(){ return {t:0,ev:[]}; }, step(st,p,dt){ if(st.t>=365) return; st.t+=dt; const m=moonState(p,st.t); if(m.ecl){ const L=st.ev[st.ev.length-1]; if(!L||L.k!==m.ecl||st.t-L.t>3) st.ev.push({k:m.ecl,t:st.t}); } }, done(st){ return st.t>=365; },
    derived(st,p){ const m=moonState(p,st.t); return Object.assign({valid:true,t:st.t,pn:KM3.pname(m.th),nN:st.ev.filter(e=>e.k==='nhat').length,nG:st.ev.filter(e=>e.k==='nguyet').length},m,{k:m.k*100}); } },
  views:{ secondName:'Mặt Trăng nhìn từ Trái Đất',
    macro(c,W,H,st,p,d,ctx){ const cx=W*0.58, cy=H/2, Ro=Math.min(W*0.32,H*0.4), sa=-d.lamS*PI/180;
      c.fillStyle='rgba(255,212,59,.18)'; c.fillRect(0,0,W*0.08,H); K.txt(c,T('Ánh sáng Mặt Trời'),6,14,{s:10,c:K.mut()}); K.txt(c,T('Nhìn từ phía cực Bắc'),W-12,H-14,{a:'right',s:10,c:K.mut()}); for(let i=0;i<5;i++) K.arrow(c,8,30+i*(H-50)/4,W*0.08+14,30+i*(H-50)/4,'#F59F00',1.4,6);
      c.strokeStyle=K.line(); c.setLineDash([4,4]); c.beginPath(); c.arc(cx,cy,Ro,0,2*PI); c.stroke(); c.setLineDash([]);
      const MX=cx+Ro*cos(PI-d.th*PI/180), MY=cy+Ro*sin(PI-d.th*PI/180), rot=Math.atan2(MY-cy,MX-cx), tb=0.25*(d.tide-0.54);
      c.fillStyle='rgba(116,192,252,.35)'; c.beginPath(); c.ellipse(cx,cy,22*(1+tb),22*(1-tb*0.5),rot,0,2*PI); c.fill();
      K.dot(c,cx,cy,18,'#1C7ED6'); c.fillStyle='rgba(0,0,0,.45)'; c.beginPath(); c.arc(cx,cy,18,-PI/2,PI/2); c.fill(); K.txt(c,T('Trái Đất'),cx,cy+32,{a:'center',s:10,w:700});
      K.dot(c,MX,MY,10,'#DEE2E6',K.ink()); c.fillStyle='rgba(0,0,0,.55)'; c.beginPath(); c.arc(MX,MY,10,-PI/2,PI/2); c.fill();
      if(d.ecl==='nhat'){ c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=6; c.beginPath(); c.moveTo(MX,MY); c.lineTo(cx-18,cy); c.stroke(); K.txt(c,T('NHẬT THỰC'),12,H-14,{s:13,w:700,c:K.col(2)}); }
      if(d.ecl==='nguyet'){ K.txt(c,T('NGUYỆT THỰC'),12,H-14,{s:13,w:700,c:K.col(2)}); c.fillStyle='rgba(166,78,33,.6)'; c.beginPath(); c.arc(MX,MY,10,0,2*PI); c.fill(); }
      K.txt(c,T(d.pn),W-12,16,{a:'right',s:12,w:700}); if(!ctx.lv.thcs) K.txt(c,T('Độ lệch')+' β = '+ctx.f('b',d.b),W-12,34,{a:'right',s:11,c:K.mut()}); },
    second(c,W,H,st,p,d){ const cx=W/2, cy=H/2-6, R0=Math.min(W,H)*0.32; c.fillStyle='#0B1020'; c.fillRect(0,0,W,H);
      c.fillStyle='#343A40'; c.beginPath(); c.arc(cx,cy,R0,0,2*PI); c.fill(); const th=d.th*PI/180, e=cos(th);
      c.save(); if(d.th>180){ c.translate(2*cx,0); c.scale(-1,1); } c.fillStyle=d.ecl==='nguyet'?'#A64E21':'#F1F3F5';
      c.beginPath(); c.arc(cx,cy,R0,-PI/2,PI/2,false); c.ellipse(cx,cy,Math.max(0.01,R0*abs(e)),R0,0,PI/2,-PI/2,e>0); c.closePath(); c.fill(); c.restore();
      K.txt(c,T(d.pn),cx,H-14,{a:'center',s:12,w:700,c:'#F1F3F5'}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Chu kì tuần Trăng khoảng 29,5 ngày'))+'; '+esc(T('phần được chiếu sáng'))+' k = (1 − cos θ) / 2 = '+ctx.f('k',d.k)].concat(lv.k==='CD102'?[esc(T('Nhật thực: Trăng mới gần giao điểm quỹ đạo; nguyệt thực: Trăng tròn gần giao điểm quỹ đạo')),esc(T('Thủy triều: hai chỗ phình nước hướng về và ngược phía Mặt Trăng; triều cường lúc Trăng mới, Trăng tròn'))]:[])),
  explain(st,p,d,lv,ctx){ const L=[], th=lv.thcs;
    L.push({t:T('{n}: Mặt Trăng không tự phát sáng, ta chỉ thấy phần được Mặt Trời chiếu sáng hướng về Trái Đất (khoảng {k}). Mặt Trăng quay quanh Trái Đất mất khoảng 29,5 ngày nên hình dạng nhìn thấy lặp lại theo tháng.',{n:T(d.pn),k:ctx.f('k',d.k)})});
    if(th) L.push({t:T('Trái Đất tự quay quanh trục từ tây sang đông nên ta thấy Mặt Trời, Mặt Trăng mọc ở phía đông, lặn ở phía tây mỗi ngày.')});
    else { if(d.ecl==='nhat') L.push({t:T('Trăng mới nằm đúng giữa Mặt Trời và Trái Đất, gần giao điểm của hai quỹ đạo: bóng Mặt Trăng rơi xuống Trái Đất – nhật thực.'),warn:true});
      else if(d.ecl==='nguyet') L.push({t:T('Trăng tròn đi vào bóng của Trái Đất (Mặt Trời, Trái Đất, Mặt Trăng thẳng hàng): nguyệt thực, Mặt Trăng có màu đỏ đồng.'),warn:true});
      else L.push({t:T('Quỹ đạo Mặt Trăng nghiêng {i} so với quỹ đạo Trái Đất nên lúc Trăng mới, Trăng tròn thường lệch lên trên hoặc xuống dưới (β = {b}) – không xảy ra nhật thực, nguyệt thực.',{i:vn(p.inc,1)+'°',b:ctx.f('b',d.b)})});
      L.push({t:T('Sau {t} ngày đã có {a} lần nhật thực và {b} lần nguyệt thực (mô hình). Biên độ thủy triều hiện bằng {c} lần trung bình: lớn nhất (triều cường) lúc Trăng mới, Trăng tròn; nhỏ nhất (triều kém) lúc thượng huyền, hạ huyền.',{t:vn(d.t,1),a:d.nN,b:d.nG,c:ctx.n('tide',d.tide)})}); }
    return L; },
  poe:[{q:'Mỗi tháng đều có Trăng mới. Vì sao không phải tháng nào cũng có nhật thực?',opts:[['a','Quỹ đạo Mặt Trăng nghiêng so với quỹ đạo Trái Đất'],['b','Mặt Trăng quá nhỏ'],['c','Mây che khuất']],ans:'a',need:3,why:'Quỹ đạo Mặt Trăng nghiêng khoảng 5° nên thường đi phía trên hoặc phía dưới đường nối Mặt Trời – Trái Đất; chỉ khi Trăng mới xảy ra gần giao điểm quỹ đạo mới có nhật thực.',mis:'Cứ Trăng mới là có nhật thực.'}],
  apply:{t:'Biên độ thủy triều so với trung bình theo pha Mặt Trăng (mô hình).',table:{cols:['Pha Mặt Trăng','Biên độ triều (lần)'],rows:[[0,'Trăng mới'],[90,'Thượng huyền'],[180,'Trăng tròn'],[270,'Hạ huyền']].map(r=>[r[1],vn(KM3.tide(r[0]),2)])},
    q:'Ngư dân thường thấy nước lên cao nhất (triều cường) vào những ngày nào âm lịch?',opts:[['a','Khoảng mùng 1 và rằm (ngày 15)'],['b','Khoảng mùng 8 và 23'],['c','Ngày nào cũng như nhau']],ans:'a',
    why:'Mùng 1 (Trăng mới) và rằm (Trăng tròn) Mặt Trời, Trái Đất, Mặt Trăng gần thẳng hàng, lực hấp dẫn của Mặt Trời cộng thêm vào lực của Mặt Trăng nên triều cường.'},
  limits:['Quỹ đạo tròn, nhìn từ phía trên, không theo tỉ lệ khoảng cách và kích thước','Không tính chuyển động lùi của giao điểm quỹ đạo (khoảng 18,6 năm một vòng)','Điều kiện xảy ra nhật thực, nguyệt thực lấy gần đúng']
});

/* ================= 7. Trao đổi nước ở thực vật ================= */
KM3.es=Tc=>0.6108*exp(17.27*Tc/(Tc+237.3));
const WIND={0:{l:'Lặng gió',f:1},1:{l:'Gió nhẹ',f:1.3},2:{l:'Gió mạnh',f:1.6}};
const SOIL={am:{l:'Đất ẩm',f:1},hk:{l:'Đất hơi khô',f:0.6},kho:{l:'Đất khô',f:0.15}};
KM3.tx=(L,rh,Tc,gio,dat)=>{ const vpd=KM3.es(Tc)*(1-rh/100), op=L/(L+200)*SOIL[dat].f, gs=0.02+0.38*op, E=gs*vpd/101.3*1000*WIND[gio].f; return {vpd:vpd,op:op*100,gs:gs,E:E,W:E*64.8,gut:L===0&&rh>=90&&dat==='am'}; };
R({ id:'sinh.tdc.trao-doi-nuoc', time:'cont', tscale:0.5, tunit:'giờ',
  q:'Nước từ đất lên tới lá trên ngọn cây cao bằng cách nào? Vì sao cây thoát hơi nước mạnh vào trưa nắng?',
  levels:[{k:'K7',l:'KHTN 7',thcs:true},{k:'S11',l:'Sinh học 11'}],
  params:[{k:'L',l:'Cường độ ánh sáng',u:'µmol/(m²·s)',min:0,max:1500,step:50,def:800,dec:0},{k:'rh',l:'Độ ẩm không khí',u:'%',min:30,max:100,step:5,def:60,dec:0},{k:'Tc',l:'Nhiệt độ không khí',u:'°C',min:10,max:40,step:1,def:28,dec:0},
    {k:'gio',l:'Gió',opts:Object.keys(WIND).map(k=>[+k,WIND[k].l]),def:0},{k:'dat',l:'Độ ẩm của đất',opts:Object.keys(SOIL).map(k=>[k,SOIL[k].l]),def:'am'}],
  qty:{vpd:{l:'Độ thiếu hụt hơi nước của không khí (mở rộng)',u:'kPa',dec:2},op:{l:'Độ mở khí khổng',u:'%',dec:0},E:{l:'Cường độ thoát hơi nước',u:'mmol/(m²·s)',dec:2},W:{l:'Lượng nước thoát mỗi giờ',u:'g/m² lá',dec:0},Wt:{l:'Tổng lượng nước đã thoát',u:'g/m² lá',dec:0}},
  show:['op','E','W','Wt'], rec:{cols:['L','rh','Tc','op','E']}, sweep:{k:'rh',vals:[40,50,60,70,80,90],l:'Quét độ ẩm không khí 40 – 90 %'},
  keepState(st){ },
  model:{ init(){ return {t:0,Wt:0}; }, step(st,p,dt){ st.t+=dt; st.Wt+=KM3.tx(p.L,p.rh,p.Tc,p.gio,p.dat).W*dt; },
    derived(st,p){ return Object.assign({valid:true,t:st.t,Wt:st.Wt},KM3.tx(p.L,p.rh,p.Tc,p.gio,p.dat)); } },
  views:{ secondName:'Khí khổng (vi mô)',
    macro(c,W,H,st,p,d,ctx){ const gx=W*0.45, gy=H-34, top=34; c.fillStyle=p.dat==='am'?'#8C6A4B':p.dat==='hk'?'#A98760':'#C9A97A'; c.fillRect(0,gy,W,H-gy);
      c.strokeStyle='#2F9E44'; c.lineWidth=8; c.beginPath(); c.moveTo(gx,gy); c.lineTo(gx,top+20); c.stroke(); c.lineWidth=2; for(let i=0;i<6;i++){ const a=-0.6+i*0.24; c.beginPath(); c.moveTo(gx,gy+6); c.lineTo(gx+60*sin(a),gy+20+i*2); c.stroke(); }
      const wilt=p.dat==='kho'?0.35:0; [[top+30,-1],[top+50,1],[top+80,-1],[top+105,1]].forEach(q=>{ c.fillStyle='#40C057'; c.save(); c.translate(gx,q[0]); c.rotate(q[1]*(0.35+wilt)); c.beginPath(); c.ellipse(q[1]*30,0,30,11,0,0,2*PI); c.fill(); c.restore(); });
      const sp=d.E/6; for(let i=0;i<10;i++){ const y=gy-((st.t*120*sp+i*(gy-top)/10)%(gy-top-10)); K.dot(c,gx,y,2.6,'#1C7ED6'); }
      const nv=Math.round(Math.min(18,d.E*2.5)), r=K.rng(Math.floor(st.t*8)+1); for(let i=0;i<nv;i++){ const x=gx+(r()-0.5)*90, y=top+20-r()*28; c.fillStyle='rgba(116,192,252,'+(0.3+0.4*r())+')'; c.beginPath(); c.arc(x,y,3,0,2*PI); c.fill(); }
      if(d.gut) for(let i=0;i<4;i++) K.dot(c,gx+(i%2?58:-58),top+28+i*24,3.5,'#4DABF7','#1C7ED6');
      const sun=p.L/1500; K.dot(c,W-34,30,14,'rgba(255,212,59,'+(0.25+0.75*sun)+')'); K.txt(c,ctx.f('E',d.E),12,16,{s:12,w:700}); if(d.gut) K.txt(c,T('Ứ giọt ở mép lá (áp suất rễ)'),12,34,{s:11,w:700,c:K.col(1)}); },
    second(c,W,H,st,p,d){ const cx=W/2, cy=H/2, Lh=Math.min(H*0.38,70), gap=4+16*d.op/100;
      [[-1],[1]].forEach(s=>{ c.fillStyle='#69DB7C'; c.strokeStyle='#2B8A3E'; c.lineWidth=2; c.beginPath(); c.ellipse(cx+s[0]*(gap/2+14),cy,14+3*d.op/100,Lh,0,0,2*PI); c.fill(); c.stroke(); for(let i=0;i<4;i++) K.dot(c,cx+s[0]*(gap/2+14),cy-Lh*0.6+i*Lh*0.4,3,'#2B8A3E'); });
      c.fillStyle='#212529'; c.beginPath(); c.ellipse(cx,cy,gap/2,Lh*0.75,0,0,2*PI); c.fill();
      K.txt(c,T(d.op>50?'Khí khổng mở rộng':d.op>10?'Khí khổng hé mở':'Khí khổng gần như đóng'),cx,H-12,{a:'center',s:12,w:700});
      wtxt(c,T('Tế bào hạt đậu no nước thì khí khổng mở, mất nước thì khí khổng đóng'),10,14,W-20,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Con đường của nước: đất → lông hút → mạch gỗ của rễ, thân → lá → khí khổng → không khí')),esc(T('Ba động lực: lực hút của lá (thoát hơi nước), lực đẩy của rễ (áp suất rễ), lực liên kết giữa các phân tử nước và với thành mạch gỗ'))]),
  graph(st,p,recs){ const pts=[]; for(let L=0;L<=1500;L+=50) pts.push([L,KM3.tx(L,p.rh,p.Tc,p.gio,p.dat).E]); return {x0:0,x1:1500,y0:0,series:[{pts:pts,w:2},{pts:recs.filter(r=>r.L!=null).map(r=>[r.L,r.E]),type:'dot',r:4,color:K.col(2)}],xlab:T('Cường độ ánh sáng (µmol/(m²·s))'),ylab:T('Thoát hơi nước (mmol/(m²·s))'),marks:[{x:p.L,y:KM3.tx(p.L,p.rh,p.Tc,p.gio,p.dat).E,t:T('hiện tại'),color:K.col(3)}]}; },
  explain(st,p,d,lv,ctx){ const L=[], th=lv.thcs;
    L.push({t:T('Rễ hút nước từ đất qua lông hút; nước đi theo mạch gỗ của rễ, thân lên lá rồi thoát ra ngoài qua khí khổng dưới dạng hơi nước.')});
    if(!th) L.push({t:T('Thoát hơi nước ở lá tạo lực hút kéo cột nước lên (động lực chính); áp suất rễ đẩy nước từ dưới lên; lực liên kết giữa các phân tử nước và với thành mạch gỗ giữ cho cột nước liên tục.')});
    L.push({t:p.L===0?T('Trong tối khí khổng đóng, cây thoát hơi nước rất ít (chủ yếu qua lớp cutin).'):p.dat==='kho'?T('Đất khô: cây thiếu nước, tế bào hạt đậu mất nước nên khí khổng đóng bớt để giữ nước; cây thoát hơi nước ít và có thể héo.'):T('Có ánh sáng, khí khổng mở {o}: nước thoát ra {w} mỗi giờ.',{o:ctx.f('op',d.op),w:ctx.f('W',d.W)})});
    if(p.L>0&&p.dat!=='kho'){ if(p.rh>=85) L.push({t:T('Không khí ẩm: chênh lệch hơi nước giữa lá và không khí nhỏ nên thoát hơi nước chậm.')}); else if(p.Tc>=32) L.push({t:T('Trời nóng, không khí khô: thoát hơi nước mạnh – vì vậy cần tưới đủ nước cho cây vào mùa nắng.')}); if(+p.gio>0) L.push({t:T('Gió mang hơi nước ra khỏi bề mặt lá nên thoát hơi nước nhanh hơn.')}); }
    if(d.gut) L.push({ext:1,t:T('Ban đêm, đất ẩm, không khí bão hòa hơi nước: khí khổng đóng nhưng áp suất rễ vẫn đẩy nước lên, nước ứ thành giọt ở mép lá (hiện tượng ứ giọt) – bằng chứng của lực đẩy của rễ.')});
    return L; },
  poe:[{q:'Cùng một cây, khi độ ẩm không khí tăng từ 50 % lên 90 % (các điều kiện khác giữ nguyên) thì thoát hơi nước thế nào?',opts:[['giam','Giảm mạnh'],['tang','Tăng'],['same','Không đổi']],ans:'giam',need:2,why:'Không khí càng ẩm thì chênh lệch nồng độ hơi nước giữa trong lá và không khí càng nhỏ nên hơi nước thoát ra càng chậm.',mis:'Không khí ẩm làm lá ướt nên cây thoát nhiều nước hơn.'}],
  apply:{t:'Lượng nước một lá thoát ra mỗi giờ (g/m² lá) ở 28 °C, đất ẩm, lặng gió (mô hình).',table:{cols:['Thời điểm','Ánh sáng','Độ ẩm (%)','Nước thoát (g/m²·giờ)'],rows:[['Sáng sớm',200,85],['Trưa',1500,50],['Chiều',600,65],['Đêm',0,90]].map(r=>[r[0],r[1],r[2],vn(KM3.tx(r[1],r[2],28,0,'am').W,0)])},
    q:'Vì sao không nên tưới cây vào lúc trưa nắng gắt mà nên tưới vào sáng sớm hoặc chiều mát?',opts:[['a','Buổi trưa nước bay hơi nhanh, cây thoát hơi nước mạnh; tưới lúc mát để rễ kịp hút nước, ít hao hụt'],['b','Buổi trưa cây không hút được nước'],['c','Buổi trưa khí khổng đóng hoàn toàn']],ans:'a',
    why:'Trưa nắng nhiệt độ cao, không khí khô nên nước tưới bay hơi nhanh; tưới vào lúc mát nước thấm xuống đất, rễ hút được nhiều hơn để bù lượng nước thoát ra trong ngày.'},
  limits:['Thoát hơi nước tính theo độ mở khí khổng và độ thiếu hụt hơi nước của không khí, số liệu tương đối','Bỏ qua sức cản của lớp không khí sát lá','Một lá đại diện cho cả cây']
});

MPS2.KM3=KM3;
MPS2.X=Object.assign(MPS2.X||{},{MODE,MET,ENV,GHEP});
})();
