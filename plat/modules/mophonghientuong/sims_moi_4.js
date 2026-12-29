/* ===== Mô phỏng viết mới, giai đoạn 6 đợt 4 (phiên bản 100) – phần còn thiếu của các lõi trong báo cáo “Phân hệ mô phỏng theo GDPT”:
   truyền nhiệt (dẫn nhiệt, đối lưu, bức xạ – KHTN 8), liên kết ion – cộng hóa trị (KHTN 7, Hóa 10), acid – base – thang pH – sự điện li
   (KHTN 8, Hóa 11), phiên mã – dịch mã (KHTN 9, Sinh 12). Hàm thuần cho kiểm thử: MPS2.KM4 (tests/t_gd6e.js). */
(function(){
if(!window.MPS2||!window.MPK) return;
const vn=MPS2.vn, K=MPK, T=K.T, PI=Math.PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs, exp=Math.exp;
const R=o=>MPS2.reg(o), KM4={};
function wtxt(c,t,x,y,w,o){ o=o||{}; const s=o.s||11; c.font=(o.w||500)+' '+s+'px '+css('--f-body'); const ws=String(t).split(' '); let line='', yy=y; ws.forEach(wd=>{ const tt=line?line+' '+wd:wd; if(c.measureText(tt).width>w&&line){ K.txt(c,line,x,yy,o); line=wd; yy+=s*1.3; } else line=tt; }); if(line){ K.txt(c,line,x,yy,o); yy+=s*1.3; } return yy; }
const heatCol=Tc=>{ const f=Math.max(0,Math.min(1,(Tc-25)/75)); return 'rgb('+Math.round(70+185*f)+','+Math.round(140-80*f)+','+Math.round(230-200*f)+')'; };

/* ================= 1. Dẫn nhiệt ================= */
KM4.erfc=x=>{ const z=abs(x), t=1/(1+0.5*z), y=t*exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277))))))))); return x>=0?y:2-y; };
const MATN={cu:{l:'Đồng',a:1.11e-4,col:'#C8783C'},al:{l:'Nhôm',a:9.7e-5,col:'#ADB5BD'},thep:{l:'Thép',a:1.2e-5,col:'#6C757D'},tt:{l:'Thủy tinh',a:4.8e-7,col:'#A5D8FF'},go:{l:'Gỗ',a:1.0e-7,col:'#A9784A'}};
KM4.Trod=(mat,x,tmin)=>tmin<=0?25:25+75*KM4.erfc(x/(2*sqrt(MATN[mat].a*tmin*60)));   // °C, x (m)
KM4.tmelt=(mat,x)=>Math.pow(x/(2*0.5951),2)/MATN[mat].a/60;   // phút để sáp ở x đạt 55 °C (erfc z = 0,4)
const SAP=[0.05,0.10,0.15,0.20,0.25];
R({ id:'ly.nhiet.dan-nhiet', time:'cont', tscale:1, tunit:'phút',
  q:'Hơ nóng một đầu thanh kim loại có gắn các viên sáp: viên sáp nào rơi trước? Vì sao cán nồi thường làm bằng gỗ hoặc nhựa?',
  levels:[{k:'K8',l:'KHTN 8'}],
  params:[{k:'mat',l:'Vật liệu thanh',opts:Object.keys(MATN).map(k=>[k,MATN[k].l]),def:'cu',reset:true}],
  qty:{t:{l:'Thời gian đun',u:'phút',dec:1},T10:{l:'Nhiệt độ cách đầu nóng 10 cm',u:'°C',dec:1},T20:{l:'Nhiệt độ cách đầu nóng 20 cm',u:'°C',dec:1},n:{l:'Số viên sáp đã chảy (trong 5 viên)',dec:0},t1:{l:'Viên sáp đầu tiên (5 cm) chảy sau',u:'phút',dec:1}},
  show:['T10','T20','n','t1'], rec:{cols:['t','T10','T20','n']},
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t=Math.min(30,st.t+dt); }, done(st){ return st.t>=30; },
    derived(st,p){ return {valid:true,t:st.t,T10:KM4.Trod(p.mat,0.10,st.t),T20:KM4.Trod(p.mat,0.20,st.t),n:SAP.filter(x=>KM4.Trod(p.mat,x,st.t)>=55).length,t1:KM4.tmelt(p.mat,0.05)}; } },
  views:{ secondName:'Các hạt trong thanh (vi mô)',
    macro(c,W,H,st,p,d,ctx){ const x0=60, x1=W-24, y=H*0.42, L=x1-x0, sc=L/0.3;
      for(let i=0;i<5;i++){ const fx=34+i*4, hh=16+8*sin(st.t*40+i); c.fillStyle='rgba(255,146,43,.85)'; c.beginPath(); c.moveTo(fx-6,y+60); c.quadraticCurveTo(fx,y+60-hh*2.2,fx+6,y+60); c.fill(); }
      c.fillStyle=K.mut(); c.fillRect(20,y+60,40,6); K.txt(c,T('Đèn cồn'),40,y+80,{a:'center',s:10,c:K.mut()});
      for(let i=0;i<60;i++){ const xm=(i+0.5)/60*0.3; c.fillStyle=heatCol(KM4.Trod(p.mat,xm,st.t)); c.fillRect(x0+i*L/60,y-8,L/60+0.5,16); }
      c.strokeStyle=MATN[p.mat].col; c.lineWidth=2; c.strokeRect(x0,y-8,L,16);
      SAP.forEach((x,i)=>{ const melted=KM4.Trod(p.mat,x,st.t)>=55, px=x0+x*sc; if(!melted) K.dot(c,px,y+16,7,'#FFF3BF','#E8A33D'); else { const tm=KM4.tmelt(p.mat,x), fall=Math.min(1,(st.t-tm)*2); K.dot(c,px,y+16+fall*(H-y-40),7,'#FFF3BF','#E8A33D'); }
        K.txt(c,vn(x*100,0)+' cm',px,y-18,{a:'center',s:10,c:K.mut()}); });
      K.txt(c,T(MATN[p.mat].l)+' · '+T('đầu nóng giữ 100 °C'),12,16,{s:12,w:700}); K.txt(c,T('{n}/5 viên sáp đã chảy',{n:d.n}),W-12,16,{a:'right',s:12,w:700,c:K.col(2)}); },
    second(c,W,H,st,p,d){ const cols=12, rows=4, gx=(W-30)/cols, gy=(H-50)/rows;
      for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){ const Tc=KM4.Trod(p.mat,(i+0.5)/cols*0.3,st.t), amp=1+5*(Tc-25)/75, x=20+i*gx+gx/2+amp*sin(st.t*60+i*1.7+j), y=36+j*gy+gy/2+amp*cos(st.t*53+i+j*2); K.dot(c,x,y,6,heatCol(Tc)); }
      wtxt(c,T('Hạt ở đầu nóng dao động mạnh, va chạm truyền năng lượng cho hạt bên cạnh'),12,14,W-24,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Dẫn nhiệt: năng lượng nhiệt truyền từ phần nóng sang phần lạnh của vật, qua chuyển động của các hạt')),esc(T('Kim loại dẫn nhiệt tốt; thủy tinh, gỗ, nhựa, không khí dẫn nhiệt kém'))]),
  graph(st,p){ const pts=[]; for(let i=0;i<=60;i++){ const x=i/60*0.3; pts.push([x*100,KM4.Trod(p.mat,x,st.t)]); } return {x0:0,x1:30,y0:20,y1:105,series:[{pts:pts,w:2.2,color:K.col(2)},{pts:[[0,55],[30,55]],dash:true,w:1,color:K.col(5)}],xlab:T('Khoảng cách tới đầu nóng (cm)'),ylab:T('Nhiệt độ (°C)'),legend:[[T('Nhiệt độ dọc thanh'),K.col(2)],[T('Sáp nóng chảy (55 °C)'),K.col(5)]]}; },
  explain(st,p,d,lv,ctx){ const L=[];
    L.push({t:T('Khi một đầu thanh được làm nóng, các hạt ở đó dao động mạnh hơn và truyền năng lượng cho các hạt bên cạnh: nhiệt truyền dần dọc thanh, viên sáp gần ngọn lửa chảy trước.')});
    const M={cu:'Đồng dẫn nhiệt rất tốt: nhiệt lan nhanh, chỉ vài phút các viên sáp lần lượt rơi.',al:'Nhôm dẫn nhiệt tốt gần như đồng: dùng làm nồi, xoong.',thep:'Thép dẫn nhiệt kém hơn đồng, nhôm khoảng 10 lần: sáp chảy chậm hơn nhiều.',tt:'Thủy tinh dẫn nhiệt kém: sau 30 phút các viên sáp vẫn chưa chảy.',go:'Gỗ dẫn nhiệt rất kém nên dùng làm cán nồi, cán xoong để không bỏng tay.'};
    L.push({t:T(M[p.mat])});
    return L; },
  poe:[{q:'Gắn các viên sáp dọc một thanh đồng và một thanh thủy tinh rồi hơ nóng một đầu. Viên sáp trên thanh nào rơi trước?',opts:[['cu','Thanh đồng'],['tt','Thanh thủy tinh'],['bang','Cùng lúc']],ans:'cu',need:1,why:'Đồng là kim loại dẫn nhiệt tốt nên nhiệt truyền dọc thanh nhanh hơn thủy tinh rất nhiều.',mis:'Thủy tinh trong suốt nên nhiệt “đi qua” dễ hơn.'}],
  apply:{t:'Thời gian để viên sáp cách đầu nóng 5 cm chảy (mô hình).',table:{cols:['Vật liệu','Thời gian (phút)'],rows:Object.keys(MATN).map(k=>[MATN[k].l,KM4.tmelt(k,0.05)>60?T('trên 1 giờ'):vn(KM4.tmelt(k,0.05),1)])},
    q:'Vì sao nồi nấu thường làm bằng nhôm còn cán nồi làm bằng gỗ hoặc nhựa?',opts:[['a','Nhôm dẫn nhiệt tốt để thức ăn nóng nhanh; gỗ, nhựa dẫn nhiệt kém để cầm không bỏng tay'],['b','Gỗ nhẹ hơn nhôm'],['c','Nhôm không dẫn nhiệt']],ans:'a',
    why:'Kim loại dẫn nhiệt tốt nên dùng làm thân nồi; vật liệu dẫn nhiệt kém (gỗ, nhựa) dùng làm cán để cách nhiệt.'},
  limits:['Thanh coi như dài vô hạn, không tỏa nhiệt ra không khí; đầu nóng giữ 100 °C','Sáp nóng chảy ở 55 °C','Không tính lớp sáp làm chậm sự truyền nhiệt']
});

/* ================= 2. Đối lưu ================= */
KM4.dl=(vt,P,tmin)=>{ const E=P*tmin*60; if(vt==='duoi'){ const Tm=Math.min(100,25+E/4200); return {Ttr:Tm,Tdu:Tm}; } const Tt=Math.min(100,25+E/(4200*0.25)); return {Ttr:Tt,Tdu:25+Math.min(3,E/4200*0.05)}; };
R({ id:'ly.nhiet.doi-luu', time:'cont', tscale:1, tunit:'phút',
  q:'Vì sao đun nước phải đặt bếp ở dưới đáy nồi? Đun từ trên xuống thì nước có nóng đều không?',
  levels:[{k:'K8',l:'KHTN 8'}],
  params:[{k:'vt',l:'Vị trí nguồn nhiệt',opts:[['duoi','Đun ở đáy nồi'],['tren','Đun ở lớp nước trên cùng']],def:'duoi',reset:true},{k:'P',l:'Công suất bếp',u:'W',min:300,max:2000,step:100,def:1000,dec:0,reset:true}],
  qty:{t:{l:'Thời gian đun',u:'phút',dec:1},Ttr:{l:'Nhiệt độ lớp nước trên',u:'°C',dec:1},Tdu:{l:'Nhiệt độ lớp nước dưới',u:'°C',dec:1},dT:{l:'Chênh lệch trên – dưới',u:'°C',dec:1}},
  show:['Ttr','Tdu','dT'], rec:{cols:['t','Ttr','Tdu']},
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t=Math.min(15,st.t+dt); }, done(st){ return st.t>=15; },
    derived(st,p){ const r=KM4.dl(p.vt,p.P,st.t); return {valid:true,t:st.t,Ttr:r.Ttr,Tdu:r.Tdu,dT:r.Ttr-r.Tdu}; } },
  views:{ secondName:'Dòng đối lưu (vi mô)',
    macro(c,W,H,st,p,d){ const cx=W/2, bw=Math.min(220,W*0.6), bh=H*0.6, y0=H-40, x0=cx-bw/2;
      const g=c.createLinearGradient(0,y0-bh,0,y0); g.addColorStop(0,heatCol(d.Ttr)); g.addColorStop(1,heatCol(d.Tdu)); c.globalAlpha=0.55; c.fillStyle=g; c.fillRect(x0,y0-bh*0.85,bw,bh*0.85); c.globalAlpha=1;
      c.strokeStyle=K.ink(); c.lineWidth=2.5; c.beginPath(); c.moveTo(x0,y0-bh); c.lineTo(x0,y0); c.lineTo(x0+bw,y0); c.lineTo(x0+bw,y0-bh); c.stroke();
      if(p.vt==='duoi'){ for(let i=0;i<6;i++){ const fx=cx-30+i*12, hh=10+6*sin(st.t*30+i); c.fillStyle='rgba(28,126,214,.8)'; c.beginPath(); c.moveTo(fx-5,y0+18); c.quadraticCurveTo(fx,y0+18-hh*2,fx+5,y0+18); c.fill(); } }
      else { c.fillStyle='#E8590C'; c.fillRect(x0+10,y0-bh*0.8,bw-20,6); K.txt(c,T('Dây đốt nóng đặt ở lớp nước trên'),cx,y0-bh*0.8-10,{a:'center',s:10,c:K.mut()}); }
      if(p.vt==='duoi'&&st.t>0){ const r=K.rng(3); for(let i=0;i<24;i++){ const ph=((st.t*0.8+i/24)%1), side=i%2?1:-1, ang=ph*2*PI, x=cx+side*bw*0.25+side*bw*0.18*cos(ang), y=y0-bh*0.43-bh*0.33*sin(ang)*side; K.dot(c,x,y,3,'rgba(255,255,255,.85)','#1C7ED6'); } }
      K.txt(c,'↑ '+vn(d.Ttr,1)+' °C',x0+bw+6,y0-bh*0.7,{s:11,w:700}); K.txt(c,'↓ '+vn(d.Tdu,1)+' °C',x0+bw+6,y0-16,{s:11,w:700}); },
    second(c,W,H,st,p,d){ const r=K.rng(7), N=40; for(let i=0;i<N;i++){ const base=r(), x=12+r()*(W-24); let y=24+base*(H-40);
        if(p.vt==='duoi'&&st.t>0){ y=24+((base+(x<W/2?-1:1)*st.t*0.15)%1+1)%1*(H-40); }
        const top=y<H/2, Tc=p.vt==='duoi'?d.Tdu:(top?d.Ttr:d.Tdu); K.dot(c,x,y,top&&p.vt==='tren'?4:5,heatCol(Tc)); }
      wtxt(c,T(p.vt==='duoi'?'Nước nóng ở đáy nở ra, nhẹ hơn nên đi lên; nước lạnh ở trên nặng hơn chìm xuống: tạo thành dòng đối lưu':'Nước nóng ở trên nhẹ hơn nên nằm yên ở trên: không có dòng đối lưu, lớp dưới hầu như không nóng'),12,14,W-24,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Đối lưu: năng lượng nhiệt truyền nhờ dòng chất lỏng hoặc chất khí chuyển động'))+' · Q = m · c · Δt']),
  graph(st,p){ const a=[], b=[]; for(let t=0;t<=Math.max(0.5,st.t);t+=0.25){ const r=KM4.dl(p.vt,p.P,t); a.push([t,r.Ttr]); b.push([t,r.Tdu]); } return {x0:0,x1:15,y0:20,y1:105,series:[{pts:a,color:K.col(2)},{pts:b,color:K.col(1)}],xlab:T('Thời gian (phút)'),ylab:T('Nhiệt độ (°C)'),legend:[[T('Lớp nước trên'),K.col(2)],[T('Lớp nước dưới'),K.col(1)]]}; },
  explain(st,p,d,lv,ctx){ if(st.t<=0) return [{t:T('Bấm Chạy để bắt đầu đun.')}];
    return p.vt==='duoi'?[{t:T('Nước ở đáy nóng lên, nở ra, khối lượng riêng giảm nên đi lên; nước lạnh ở trên chìm xuống thế chỗ. Dòng đối lưu làm cả nồi nước nóng đều (chênh lệch {d}).',{d:ctx.f('dT',d.dT)})}]
      :[{t:T('Nước nóng nhẹ hơn nên ở lại lớp trên, không tạo dòng đối lưu: lớp trên nóng tới {a} trong khi lớp dưới chỉ khoảng {b}. Vì vậy phải đun từ dưới lên.',{a:ctx.f('Ttr',d.Ttr),b:ctx.f('Tdu',d.Tdu)})},{t:T('Nước dẫn nhiệt kém nên nhiệt gần như không truyền xuống được bằng dẫn nhiệt.')}]; },
  poe:[{q:'Đặt dây đốt nóng ở lớp nước trên cùng của một bình nước. Sau vài phút, nước ở đáy bình thế nào?',opts:[['lanh','Vẫn gần như lạnh'],['nong','Nóng bằng lớp trên'],['soi','Sôi trước']],ans:'lanh',need:1,why:'Nước nóng nhẹ hơn nên không chìm xuống; không có đối lưu, nước lại dẫn nhiệt kém nên đáy bình vẫn lạnh.',mis:'Nhiệt luôn lan đều ra mọi chỗ trong nước.'}],
  apply:{t:'Nhiệt độ hai lớp nước sau 5 phút đun bằng bếp 1 000 W (1 kg nước, mô hình).',table:{cols:['Vị trí nguồn nhiệt','Lớp trên (°C)','Lớp dưới (°C)'],rows:[['Đáy nồi','duoi'],['Lớp nước trên','tren']].map(r=>{ const q=KM4.dl(r[1],1000,5); return [r[0],vn(q.Ttr,1),vn(q.Tdu,1)]; })},
    q:'Vì sao máy điều hòa thường được lắp ở trên cao, còn lò sưởi đặt sát sàn nhà?',opts:[['a','Không khí lạnh nặng chìm xuống, không khí nóng nhẹ bốc lên: đặt như vậy tạo dòng đối lưu làm cả phòng đều nhiệt độ'],['b','Để tiết kiệm dây điện'],['c','Vì lắp như vậy đẹp hơn']],ans:'a',
    why:'Khí lạnh từ điều hòa trên cao chìm xuống, khí ấm từ lò sưởi dưới thấp bốc lên – đều tạo dòng đối lưu khắp phòng.'},
  limits:['1 kg nước, toàn bộ nhiệt của bếp truyền cho nước','Khi đun ở trên, nhiệt chỉ làm nóng 1/4 lượng nước ở lớp trên','Bỏ qua bay hơi và mất nhiệt ra môi trường']
});

/* ================= 3. Bức xạ nhiệt, hiệu ứng nhà kính ================= */
KM4.bx=(mau,kinh,tmin)=>{ const a=mau==='den'?0.95:0.2, h=kinh==='co'?12:25, tau=kinh==='co'?10:5, Teq=30+a*600/h; return {Teq:Teq,T:30+(Teq-30)*(1-exp(-tmin/tau))}; };
R({ id:'ly.nhiet.buc-xa', time:'cont', tscale:1, tunit:'phút',
  q:'Vì sao trong ô tô đóng kín cửa để ngoài nắng rất nóng? Vì sao mùa hè nên mặc áo sáng màu?',
  levels:[{k:'K8',l:'KHTN 8'}],
  params:[{k:'mau',l:'Màu bề mặt hộp',opts:[['den','Đen'],['trang','Trắng']],def:'den',reset:true},{k:'kinh',l:'Nắp kính',opts:[['co','Có nắp kính'],['khong','Không có nắp']],def:'co',reset:true}],
  qty:{t:{l:'Thời gian phơi nắng',u:'phút',dec:1},T:{l:'Nhiệt độ trong hộp',u:'°C',dec:1},Teq:{l:'Nhiệt độ ổn định',u:'°C',dec:1}},
  show:['t','T','Teq'], rec:{cols:['t','T']},
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t=Math.min(60,st.t+dt); }, done(st){ return st.t>=60; },
    derived(st,p){ const r=KM4.bx(p.mau,p.kinh,st.t); return {valid:true,t:st.t,T:r.T,Teq:r.Teq}; } },
  views:{ secondName:'Ánh sáng vào, bức xạ nhiệt ra',
    macro(c,W,H,st,p,d){ K.dot(c,46,40,22,'#FFD43B'); const bx=W*0.3, by=H*0.5, bw=W*0.5, bh=H*0.36;
      for(let i=0;i<4;i++) K.arrow(c,70+i*10,58+i*6,bx+30+i*bw*0.22,by+10,'#F59F00',2,8);
      c.fillStyle=p.mau==='den'?'#343A40':'#F1F3F5'; c.fillRect(bx,by,bw,bh); c.strokeStyle=K.ink(); c.lineWidth=2; c.strokeRect(bx,by,bw,bh);
      if(p.kinh==='co'){ c.fillStyle='rgba(165,216,255,.45)'; c.fillRect(bx-4,by-8,bw+8,8); c.strokeRect(bx-4,by-8,bw+8,8); K.txt(c,T('nắp kính'),bx+bw+8,by-4,{s:10,c:K.mut()}); }
      const tx=bx+bw-24, th=bh-20; c.fillStyle='#fff'; c.fillRect(tx-4,by+10,8,th); const f=Math.min(1,(d.T-20)/80); c.fillStyle='#E03131'; c.fillRect(tx-2,by+10+th*(1-f),4,th*f); K.txt(c,vn(d.T,1)+' °C',tx-10,by+th/2,{a:'right',s:13,w:700,c:p.mau==='den'?'#fff':K.ink()}); },
    second(c,W,H,st,p,d){ const y=H*0.6; c.fillStyle=p.mau==='den'?'#343A40':'#DEE2E6'; c.fillRect(0,y,W,H-y);
      if(p.kinh==='co'){ c.fillStyle='rgba(165,216,255,.5)'; c.fillRect(0,H*0.25,W,6); }
      for(let i=0;i<4;i++){ const x=30+i*W/4.5; K.arrow(c,x,10,x+20,y-4,'#F59F00',2,8); }
      for(let i=0;i<4;i++){ const x=50+i*W/4.5; const up=p.kinh==='co'?H*0.25+10:20; K.arrow(c,x,y-4,x+10,up,'#E03131',1.6,7); if(p.kinh==='co') K.arrow(c,x+10,up,x+20,y-10,'#E03131',1.2,6); }
      wtxt(c,T(p.kinh==='co'?'Ánh sáng Mặt Trời đi qua kính; bức xạ nhiệt (hồng ngoại) do đáy hộp phát ra bị kính giữ lại phần lớn':'Không có kính: bức xạ nhiệt và không khí nóng thoát ra ngoài'),10,H-26,W-20,{s:10,c:p.mau==='den'?'#fff':K.ink()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Bức xạ nhiệt: năng lượng nhiệt truyền bằng các tia nhiệt, cả trong chân không')),esc(T('Vật màu sẫm hấp thụ bức xạ nhiệt tốt; vật màu sáng phản xạ nhiều'))]),
  graph(st,p){ const pts=[[0,30]]; for(let t=0;t<=Math.max(1,st.t);t+=0.5) pts.push([t,KM4.bx(p.mau,p.kinh,t).T]); return {x0:0,x1:60,y0:25,y1:85,series:[{pts:pts,w:2.2,color:K.col(2)}],xlab:T('Thời gian (phút)'),ylab:T('Nhiệt độ trong hộp (°C)')}; },
  explain(st,p,d,lv,ctx){ const L=[];
    L.push({t:p.mau==='den'?T('Mặt đen hấp thụ phần lớn ánh sáng Mặt Trời nên nóng lên nhiều.'):T('Mặt trắng phản xạ phần lớn ánh sáng nên chỉ nóng lên ít – vì vậy mùa hè nên mặc áo sáng màu.')});
    L.push({t:p.kinh==='co'?T('Nắp kính cho ánh sáng đi vào nhưng giữ lại phần lớn bức xạ nhiệt và không khí nóng: nhiệt độ trong hộp lên tới khoảng {T} – đó là hiệu ứng nhà kính (như ô tô đóng kín cửa phơi nắng).',{T:ctx.f('Teq',d.Teq)}):T('Không có nắp: nhiệt thoát ra ngoài dễ nên nhiệt độ ổn định thấp hơn ({T}).',{T:ctx.f('Teq',d.Teq)})});
    L.push({t:T('Khí nhà kính (CO₂, hơi nước, methane) trong khí quyển giữ bức xạ nhiệt của Trái Đất giống tấm kính; lượng khí nhà kính tăng làm Trái Đất ấm lên.')});
    return L; },
  poe:[{q:'Hai hộp sơn đen, một hộp có nắp kính, một hộp không, cùng phơi nắng. Hộp nào nóng hơn?',opts:[['co','Hộp có nắp kính'],['khong','Hộp không có nắp'],['bang','Như nhau']],ans:'co',need:1,why:'Kính cho ánh sáng đi vào nhưng giữ lại bức xạ nhiệt và không khí nóng bên trong (hiệu ứng nhà kính).',mis:'Kính che bớt ánh sáng nên hộp có kính mát hơn.'}],
  apply:{t:'Nhiệt độ ổn định trong hộp phơi nắng (mô hình, trời 30 °C).',table:{cols:['Màu','Nắp kính','Nhiệt độ ổn định (°C)'],rows:[['Đen','Có','den','co'],['Đen','Không','den','khong'],['Trắng','Có','trang','co'],['Trắng','Không','trang','khong']].map(r=>[r[0],r[1],vn(KM4.bx(r[2],r[3],1e9).Teq,1)])},
    q:'Muốn làm hộp sấy khô nông sản bằng năng lượng Mặt Trời, nên làm thế nào?',opts:[['a','Sơn đen bên trong và đậy nắp kính'],['b','Sơn trắng và để hở'],['c','Sơn trắng và đậy kính']],ans:'a',
    why:'Mặt đen hấp thụ nhiều ánh sáng nhất, nắp kính giữ nhiệt lại (hiệu ứng nhà kính) nên hộp nóng nhất.'},
  limits:['Cường độ ánh sáng Mặt Trời 600 W/m², trời 30 °C','Hệ số trao đổi nhiệt của hộp lấy gần đúng (có kính 12, không kính 25 W/(m²·K))','Bỏ qua gió và mây']
});

/* ================= 4. Liên kết ion, liên kết cộng hóa trị ================= */
const ELN={H:2.20,C:2.55,N:3.04,O:3.44,F:3.98,Na:0.93,Mg:1.31,Cl:3.16,K:0.82};
const VAL={H:1,C:4,N:5,O:6,F:7,Na:1,Mg:2,Cl:7,K:1};
const SUB={NaCl:{a:'Na',b:'Cl',kind:'ion',tr:1,mp:801,bp:1465},MgO:{a:'Mg',b:'O',kind:'ion',tr:2,mp:2852,bp:3600},KCl:{a:'K',b:'Cl',kind:'ion',tr:1,mp:770,bp:1420},
  H2:{a:'H',b:'H',kind:'cht',pairs:1,ord:1,bp:-253},Cl2:{a:'Cl',b:'Cl',kind:'cht',pairs:1,ord:1,bp:-34},O2:{a:'O',b:'O',kind:'cht',pairs:2,ord:2,bp:-183},N2:{a:'N',b:'N',kind:'cht',pairs:3,ord:3,bp:-196},
  HCl:{a:'H',b:'Cl',kind:'cht',pairs:1,ord:1,bp:-85},H2O:{a:'O',b:'H',n:2,kind:'cht',pairs:2,ord:1,bp:100,hb:true},NH3:{a:'N',b:'H',n:3,kind:'cht',pairs:3,ord:1,bp:-33,hb:true},CH4:{a:'C',b:'H',n:4,kind:'cht',pairs:4,ord:1,bp:-161}};
const SUBL={NaCl:'NaCl (muối ăn)',MgO:'MgO',KCl:'KCl',H2:'H₂',Cl2:'Cl₂',O2:'O₂',N2:'N₂',HCl:'HCl',H2O:'H₂O',NH3:'NH₃',CH4:'CH₄'};
KM4.lk=k=>{ const s=SUB[k], dEN=abs(ELN[s.a]-ELN[s.b]); const type=dEN>=1.7?'ion':dEN>=0.4?'phancuc':'kpc'; const sig=s.kind==='ion'?0:(s.n||1), pi=s.kind==='ion'?0:(s.ord-1)*(s.n||1); return {dEN:dEN,type:type,sig:sig,pi:pi,pairs:s.pairs||0,tr:s.tr||0,bp:s.bp,hb:!!s.hb}; };
const LKS=['Các nguyên tử riêng rẽ','Electron dịch chuyển hoặc dùng chung','Liên kết hình thành'];
R({ id:'hoa.nt.lien-ket', time:'stage', stages:LKS, tscale:1,
  q:'Vì sao natri và chlorine “dính” chặt với nhau thành muối ăn rắn, còn hai nguyên tử hydrogen kết hợp thành khí H₂?',
  levels:[{k:'K7',l:'KHTN 7'},{k:'H10',l:'Hóa học 10'}],
  params:[{k:'s',l:'Chất',opts:Object.keys(SUB).map(k=>[k,SUBL[k]]),def:'NaCl',reset:true}],
  qty:{dEN:{l:'Hiệu độ âm điện Δχ',dec:2},kind:{l:'Loại liên kết'},pairs:{l:'Số cặp electron dùng chung',dec:0},tr:{l:'Số electron nhường – nhận',dec:0},sp:{l:'Liên kết σ, π'},bp:{l:'Nhiệt độ sôi',u:'°C',dec:0}},
  show:['kind','dEN','pairs','tr','sp','bp'],
  model:Object.assign({ init(){ return {t:0,stage:0,ph:0}; },
    step(st,p,dt){ if(st.stage>=2&&st.ph>=1) return; st.t+=dt; st.ph+=dt/1.6; if(st.ph>=1){ if(st.stage<2){ st.stage++; st.ph=0; } else st.ph=1; } },
    done(st){ return st.stage>=2&&st.ph>=1; } },{ derived(st,p){ const r=KM4.lk(p.s), s=SUB[p.s]; return {valid:true,dEN:r.dEN,kind:r.type==='ion'?'Liên kết ion':r.type==='phancuc'?'Cộng hóa trị có cực':'Cộng hóa trị không cực',pairs:s.kind==='ion'?null:r.pairs,tr:s.kind==='ion'?r.tr:null,sp:s.kind==='ion'?null:r.sig+' σ, '+r.pi+' π',bp:r.bp,r:r}; } }),
  views:{ secondName:'Liên kết và nhiệt độ sôi',
    macro(c,W,H,st,p,d){ const s=SUB[p.s], sg=st.stage, ph=Math.min(1,st.ph), cy=H/2+6, ion=s.kind==='ion';
      const atom=(x,y,el,R0,ne,shift,col,lbl)=>{ c.strokeStyle=K.line(); c.lineWidth=1.2; c.beginPath(); c.arc(x,y,R0,0,2*PI); c.stroke(); K.dot(c,x,y,13,col); K.txt(c,lbl||el,x,y,{a:'center',s:11,w:700,c:'#fff'}); for(let i=0;i<ne;i++){ const a=-PI/2+2*PI*i/Math.max(ne,1)+(shift||0); K.dot(c,x+R0*cos(a),y+R0*sin(a),4,'#1C7ED6'); } };
      if(ion){ const A=s.a, B=s.b, n=s.tr, sep=sg===0?W*0.3:W*0.3-(sg===2?ph*W*0.12:0), xa=W/2-sep/2, xb=W/2+sep/2, mv=sg===0?0:sg===1?ph:1;
        atom(xa,cy,A,40,VAL[A]-Math.round(mv*n),0,'#868E96',sg===2?A+(n>1?n:'')+'⁺':A); atom(xb,cy,B,48,VAL[B],0.3,'#2F9E44',sg===2?B+(n>1?n:'')+'⁻':B);
        if(sg>=1&&mv<1) for(let i=0;i<n;i++){ const x=xa+40+(xb-48-xa-40)*mv, y=cy-10+i*10; K.dot(c,x,y,4.5,'#E03131'); }
        if(sg>=1) for(let i=0;i<Math.round(mv*n);i++){ const a=PI+0.4*(i+1); K.dot(c,xb+48*cos(a),cy+48*sin(a),4.5,'#E03131'); }
        if(sg===2&&ph>0.6) K.txt(c,T('lực hút tĩnh điện'),W/2,cy-62,{a:'center',s:11,w:700,c:K.col(2)}); }
      else if(!s.n){ const A=s.a, B=s.b, sep=W*0.32-(sg>=1?ph*W*0.14:0)-(sg===2?W*0.14:0), xa=W/2-sep/2, xb=W/2+sep/2, Ra=A==='H'?28:44, Rb=B==='H'?28:44;
        atom(xa,cy,A,Ra,VAL[A]-(sg>=1?s.pairs:0),0.5,'#5C7CFA'); atom(xb,cy,B,Rb,VAL[B]-(sg>=1?s.pairs:0),0.5,B==='Cl'?'#2F9E44':'#5C7CFA');
        if(sg>=1){ const mx=(xa+Ra+xb-Rb)/2, shiftE=(ELN[B]-ELN[A])*6; for(let i=0;i<s.pairs;i++){ const y=cy-(s.pairs-1)*7+i*14; K.dot(c,mx-5+shiftE,y,4,'#E03131'); K.dot(c,mx+5+shiftE,y,4,'#E03131'); } } }
      else { const R1=46, n=s.n; atom(W/2,cy,s.a,R1,VAL[s.a]-(sg>=1?n:0),0.2,'#E03131');
        for(let i=0;i<n;i++){ const a=-PI/2+2*PI*i/n+(n===2?0.45:0), dist=R1+40-(sg>=1?ph*14:0)-(sg===2?14:0), hx=W/2+dist*cos(a), hy=cy+dist*sin(a); K.dot(c,hx,hy,10,'#868E96'); K.txt(c,'H',hx,hy,{a:'center',s:10,w:700,c:'#fff'}); if(sg>=1){ const mx=W/2+(R1+4)*cos(a), my=cy+(R1+4)*sin(a); K.dot(c,mx-3*sin(a),my+3*cos(a),3.5,'#E03131'); K.dot(c,mx+3*sin(a),my-3*cos(a),3.5,'#E03131'); } } }
      K.txt(c,T(LKS[sg]),12,16,{s:13,w:700,c:K.col(2)}); K.txt(c,'● '+T('electron hóa trị')+'   ● '+T('electron nhường / dùng chung'),12,H-12,{s:10,c:K.mut()}); },
    second(c,W,H,st,p,d,ctx){ const ks=Object.keys(SUB), mx=3600, mn=-260, sc=v=>(v-mn)/(mx-mn); const bw=(W-30)/ks.length;
      ks.forEach((k,i)=>{ const v=SUB[k].bp, x=20+i*bw, h=(H-60)*sc(v), base=H-30; c.fillStyle=k===p.s?K.col(2):SUB[k].kind==='ion'?'#868E96':'#74C0FC'; c.fillRect(x+2,base-h,bw-4,h); K.txt(c,SUBL[k].split(' ')[0],x+bw/2,base+12,{a:'center',s:9}); });
      wtxt(c,T('Nhiệt độ sôi: chất ion rất cao; chất cộng hóa trị phân tử nhỏ thấp, trừ khi có liên kết hydrogen (H₂O, NH₃)'),10,12,W-20,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Liên kết ion: nguyên tử kim loại nhường electron, phi kim nhận electron, các ion trái dấu hút nhau')),esc(T('Liên kết cộng hóa trị: các nguyên tử dùng chung một hay nhiều cặp electron'))].concat(lv.k==='H10'?['Δχ ≥ 1,7: '+esc(T('ion'))+'; 0,4 ≤ Δχ < 1,7: '+esc(T('cộng hóa trị có cực'))+'; Δχ < 0,4: '+esc(T('không cực')),esc(T('Liên kết đơn: 1 σ; đôi: 1 σ + 1 π; ba: 1 σ + 2 π'))]:[])),
  explain(st,p,d,lv,ctx){ const s=SUB[p.s], r=d.r, L=[];
    if(s.kind==='ion') L.push({t:T('Nguyên tử {a} nhường {n} electron lớp ngoài cùng cho nguyên tử {b}: cả hai đạt lớp vỏ bền như khí hiếm, trở thành ion trái dấu và hút nhau bằng lực hút tĩnh điện (liên kết ion).',{a:s.a,b:s.b,n:s.tr})});
    else L.push({t:T('Các nguyên tử góp chung {n} cặp electron để mỗi nguyên tử đạt lớp vỏ bền như khí hiếm (liên kết cộng hóa trị).',{n:r.pairs})});
    if(lv.k==='H10'){ L.push({t:T('Hiệu độ âm điện Δχ = {d}: {k}.',{d:vn(r.dEN,2),k:T(d.kind).toLowerCase()})}); if(s.kind!=='ion') L.push({t:T('Có {s} liên kết σ và {p} liên kết π: liên kết σ do các AO xen phủ trục, liên kết π do xen phủ bên.',{s:r.sig,p:r.pi})});
      L.push({t:s.kind==='ion'?T('Chất ion tạo mạng tinh thể, lực hút giữa các ion rất mạnh nên nhiệt độ nóng chảy, nhiệt độ sôi rất cao ({b}).',{b:ctx.f('bp',r.bp)}):r.hb?T('Giữa các phân tử có liên kết hydrogen nên nhiệt độ sôi ({b}) cao hơn hẳn các chất cùng cỡ phân tử.',{b:ctx.f('bp',r.bp)}):T('Giữa các phân tử chỉ có tương tác van der Waals yếu nên nhiệt độ sôi thấp ({b}).',{b:ctx.f('bp',r.bp)})}); }
    return L; },
  poe:[{q:'Khi tạo thành NaCl từ natri và chlorine, điều gì xảy ra với electron?',opts:[['nhuong','Na nhường 1 electron cho Cl'],['chung','Na và Cl dùng chung một cặp electron'],['khong','Không có electron nào dịch chuyển']],ans:'nhuong',need:0,why:'Na là kim loại có 1 electron lớp ngoài cùng, dễ nhường; Cl là phi kim có 7 electron lớp ngoài cùng, dễ nhận: tạo ion Na⁺ và Cl⁻ hút nhau.',mis:'Mọi liên kết đều là dùng chung electron.'}],
  apply:{t:'Nhiệt độ sôi của một số chất (°C).',table:{cols:['Chất','Loại liên kết','Nhiệt độ sôi (°C)'],rows:['NaCl','HCl','H2O','CH4','N2'].map(k=>[SUBL[k],KM4.lk(k).type==='ion'?T('ion'):T('cộng hóa trị'),vn(SUB[k].bp,0)])},
    q:'Vì sao nước (H₂O) sôi ở 100 °C còn methane (CH₄) có phân tử cùng cỡ lại sôi ở −161 °C?',opts:[['a','Giữa các phân tử nước có liên kết hydrogen'],['b','Phân tử nước nặng hơn rất nhiều'],['c','Nước là chất ion']],ans:'a',
    why:'Liên kết hydrogen giữa các phân tử H₂O mạnh hơn nhiều tương tác van der Waals giữa các phân tử CH₄ nên cần nhiều năng lượng hơn để tách các phân tử nước.'},
  limits:['Mô hình Bohr chỉ vẽ các electron lớp ngoài cùng','Ranh giới Δχ = 0,4 và 1,7 là quy ước gần đúng','Nhiệt độ sôi theo số liệu tham khảo ở 1 atm']
});

/* ================= 5. Acid, base, thang pH, sự điện li ================= */
const SOL={hcl:{l:'HCl (acid mạnh)',t:'sa'},ch3cooh:{l:'CH₃COOH (giấm, acid yếu)',t:'wa',K:1.75e-5},naoh:{l:'NaOH (base mạnh)',t:'sb'},nh3:{l:'NH₃ (base yếu)',t:'wb',K:1.8e-5},nacl:{l:'NaCl (muối)',t:'salt'},duong:{l:'Đường saccharose',t:'non'},nuoc:{l:'Nước cất',t:'water'}};
const LAM={H:35,OH:19.8,Na:5,Cl:7.6,Ac:4.1,NH4:7.3};
KM4.ab=(k,C)=>{ const s=SOL[k]; let H=1e-7, alpha=null, ions=0, kap=0;
  if(s.t==='sa'){ H=C; alpha=1; kap=C*(LAM.H+LAM.Cl); }
  else if(s.t==='wa'){ const x=(-s.K+sqrt(s.K*s.K+4*s.K*C))/2; H=x; alpha=x/C; kap=x*(LAM.H+LAM.Ac); }
  else if(s.t==='sb'){ H=1e-14/C; alpha=1; kap=C*(LAM.OH+LAM.Na); }
  else if(s.t==='wb'){ const x=(-s.K+sqrt(s.K*s.K+4*s.K*C))/2; H=1e-14/x; alpha=x/C; kap=x*(LAM.OH+LAM.NH4); }
  else if(s.t==='salt'){ alpha=1; kap=C*(LAM.Na+LAM.Cl); }
  else if(s.t==='non'){ alpha=0; }
  return {pH:-Math.log10(H),H:H,alpha:alpha,kap:kap,kind:s.t}; };
const pHcol=pH=>{ const st=[[0,[220,40,40]],[3,[245,120,30]],[5,[245,200,40]],[7,[60,170,60]],[9,[40,140,200]],[11,[60,60,180]],[14,[110,40,150]]]; for(let i=1;i<st.length;i++){ if(pH<=st[i][0]){ const a=st[i-1], b=st[i], f=(pH-a[0])/(b[0]-a[0]); return 'rgb('+a[1].map((v,j)=>Math.round(v+(b[1][j]-v)*f)).join(',')+')'; } } return 'rgb(110,40,150)'; };
R({ id:'hoa.td.acid-base-dien-li', q:'Vì sao giấm có vị chua và làm giấy chỉ thị chuyển đỏ? Vì sao dung dịch giấm dẫn điện yếu hơn dung dịch HCl, còn nước đường không dẫn điện?',
  levels:[{k:'K8',l:'KHTN 8'},{k:'H11',l:'Hóa học 11'}],
  params:[{k:'k',l:'Dung dịch',opts:Object.keys(SOL).map(k=>[k,SOL[k].l]),def:'ch3cooh'},{k:'C',l:'Nồng độ',opts:[[0.001,'0,001 M'],[0.01,'0,01 M'],[0.1,'0,1 M'],[1,'1 M']],def:0.1}],
  qty:{C:{l:'Nồng độ',u:'mol/L',dec:3},pH:{l:'pH',dec:2},H:{l:'[H⁺]',u:'mol/L',dec:6},alpha:{l:'Độ điện li α (mở rộng)',u:'%',dec:2},kap:{l:'Độ dẫn điện (tương đối)',dec:3},loai:{l:'Môi trường'}},
  show:['pH','loai','alpha','kap'], rec:{cols:['C','pH','alpha','kap']},
  model:{ init(){ return {}; }, derived(st,p){ const r=KM4.ab(p.k,p.C); return {valid:true,pH:r.pH,H:r.H,alpha:r.alpha==null?null:r.alpha*100,kap:r.kap,kind:r.kind,loai:r.pH<6.95?'Acid':r.pH>7.05?'Base':'Trung tính'}; } },
  views:{ secondName:'Các hạt trong dung dịch (vi mô)',
    macro(c,W,H,st,p,d,ctx){ const bx=W*0.18, by=H*0.35, bw=W*0.3, bh=H*0.55, glow=Math.min(1,d.kap/1.5);
      c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(bx,by); c.lineTo(bx,by+bh); c.lineTo(bx+bw,by+bh); c.lineTo(bx+bw,by); c.stroke(); c.fillStyle='rgba(116,192,252,.22)'; c.fillRect(bx+2,by+bh*0.2,bw-4,bh*0.8-2);
      c.fillStyle='#495057'; c.fillRect(bx+bw*0.25-4,by-30,8,bh*0.85); c.fillRect(bx+bw*0.75-4,by-30,8,bh*0.85);
      K.seg(c,bx+bw*0.25,by-30,bx+bw*0.25,24,K.ink(),2); K.seg(c,bx+bw*0.75,by-30,bx+bw*0.75,24,K.ink(),2); K.seg(c,bx+bw*0.25,24,bx+bw*0.75,24,K.ink(),2);
      const lx=bx+bw/2; if(glow>0.01){ c.fillStyle='rgba(255,212,59,'+(0.25*glow)+')'; c.beginPath(); c.arc(lx,24,30*glow+6,0,2*PI); c.fill(); } K.dot(c,lx,24,10,glow>0.01?'rgba(255,212,59,'+(0.35+0.65*glow)+')':'#DEE2E6',K.ink());
      K.txt(c,T(glow>0.5?'Đèn sáng':glow>0.02?'Đèn sáng yếu':'Đèn không sáng'),lx,48,{a:'center',s:11,w:700});
      const sx=W*0.62, sw=W*0.32, sy=H*0.3; for(let i=0;i<=14;i++){ c.fillStyle=pHcol(i); c.fillRect(sx+i*sw/15,sy,sw/15+0.5,22); if(i%2===0) K.txt(c,String(i),sx+i*sw/15+sw/30,sy+34,{a:'center',s:10}); }
      const px=sx+Math.max(0,Math.min(14,d.pH))/14*(sw*14/15)+sw/30; K.arrow(c,px,sy-22,px,sy-2,K.ink(),2,7); K.txt(c,'pH '+ctx.f('pH',d.pH),px,sy-30,{a:'center',s:12,w:700});
      c.fillStyle=pHcol(d.pH); K.rr(c,sx+sw*0.35,sy+56,sw*0.3,60,4); c.fill(); K.txt(c,T('Giấy chỉ thị vạn năng'),sx+sw/2,sy+128,{a:'center',s:10,c:K.mut()}); },
    second(c,W,H,st,p,d,ctx){ const s=SOL[p.k], r=K.rng(5), N=30, ch=30, mol=(t,lab,col)=>{ const nho=lab.length<4, R=nho?9:7, x=14+r()*(W-28), y=30+r()*(H-30-ch); K.dot(c,x,y,R,col,'rgba(0,0,0,.35)'); if(nho) K.txt(c,lab,x,y,{a:'center',s:9,w:700,c:'#fff'}); };
      /* N04: màu đậm đọc được trên nền sáng và nền tối; tên hạt dài ghi ở chú giải bên dưới */
      const a=d.alpha==null?0:d.alpha/100; const nI=Math.round(N*Math.max(a,s.t==='wa'||s.t==='wb'?0.08:a)), nM=N-nI;
      const P={sa:[['H⁺','#E03131'],['Cl⁻','#2B8A3E'],null],wa:[['H⁺','#E03131'],['CH₃COO⁻','#C2410C'],['CH₃COOH','#64748B']],sb:[['Na⁺','#4263EB'],['OH⁻','#1C7ED6'],null],wb:[['NH₄⁺','#9C36B5'],['OH⁻','#1C7ED6'],['NH₃','#64748B']],salt:[['Na⁺','#4263EB'],['Cl⁻','#2B8A3E'],null],non:[null,null,['C₁₂H₂₂O₁₁','#64748B']],water:[null,null,['H₂O','#4C7FA8']]}[s.t];
      if(P[0]) for(let i=0;i<nI;i++){ mol(0,...P[i%2]); }
      if(P[2]) for(let i=0;i<(P[0]?nM:N);i++) mol(0,...P[2]);
      let lx=12; P.filter(Boolean).forEach(q=>{ K.dot(c,lx+6,H-13,6,q[1],'rgba(0,0,0,.35)'); K.txt(c,q[0],lx+16,H-13,{s:12,w:700}); lx+=c.measureText(q[0]).width+30; });
      if(ctx&&ctx.lv.gon){ const g=s.t==='sa'||s.t==='wa'?'Acid tạo ra ion H⁺ trong dung dịch':s.t==='sb'||s.t==='wb'?'Base tạo ra ion OH⁻ trong dung dịch':'Không tạo ra ion H⁺ hay OH⁻'; K.txt(c,T(g),12,12,{s:12,w:700}); return; }
      K.txt(c,T(s.t==='wa'||s.t==='wb'?'Chỉ một phần nhỏ phân tử phân li thành ion':s.t==='non'?'Phân tử không phân li: không có ion':s.t==='water'?'Nước phân li rất ít':'Phân li hoàn toàn thành ion'),12,12,{s:11,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Acid tạo ra ion H⁺ trong nước; base tạo ra ion OH⁻'))+' · pH < 7: '+esc(T('acid'))+'; pH = 7: '+esc(T('trung tính'))+'; pH > 7: '+esc(T('base'))].concat(lv.k==='H11'?['pH = −lg[H⁺] = '+ctx.n('pH',d.pH),'α = '+esc(T('số phân tử phân li / tổng số phân tử'))+' = '+ctx.f('alpha',d.alpha)+K.mr()]:[])),
  explain(st,p,d,lv,ctx){ const s=SOL[p.k], L=[];
    L.push({t:d.loai==='Acid'?T('Dung dịch có môi trường acid (pH = {p} < 7): trong nước tạo ra ion H⁺, làm giấy chỉ thị chuyển sang màu đỏ, cam.',{p:ctx.n('pH',d.pH)}):d.loai==='Base'?T('Dung dịch có môi trường base (pH = {p} > 7): trong nước tạo ra ion OH⁻, làm giấy chỉ thị chuyển sang màu xanh.',{p:ctx.n('pH',d.pH)}):T('Dung dịch trung tính (pH = 7): giấy chỉ thị màu xanh lục.')});
    if(lv.k==='H11'){ L.push({t:{sa:T('HCl là chất điện li mạnh: phân li hoàn toàn thành H⁺ và Cl⁻, nhiều ion nên dẫn điện tốt.'),wa:T('CH₃COOH là chất điện li yếu: chỉ khoảng {a} phân tử phân li thành ion nên dẫn điện yếu, pH cao hơn HCl cùng nồng độ.',{a:ctx.f('alpha',d.alpha)}),sb:T('NaOH là chất điện li mạnh, phân li hoàn toàn thành Na⁺ và OH⁻.'),wb:T('NH₃ là base yếu: nhận H⁺ của nước (thuyết Brønsted – Lowry), chỉ khoảng {a} tạo thành ion NH₄⁺ và OH⁻.',{a:ctx.f('alpha',d.alpha)}),salt:T('NaCl là chất điện li mạnh nhưng không tạo H⁺ hay OH⁻: dung dịch trung tính mà vẫn dẫn điện.'),non:T('Saccharose là chất không điện li: tan trong nước nhưng không tạo ion nên không dẫn điện.'),water:T('Nước nguyên chất phân li rất ít ([H⁺] = 10⁻⁷ M) nên hầu như không dẫn điện.')}[s.t]});
      if(s.t==='sa'||s.t==='wa') L.push({t:T('Theo thuyết Brønsted – Lowry, acid là chất cho proton H⁺.')}); }
    else L.push({t:d.kap>0.02?T('Dung dịch có ion nên dẫn điện, đèn sáng.'):T('Dung dịch không có (hoặc gần như không có) ion nên không dẫn điện.')});
    return L; },
  poe:[{q:'Dung dịch HCl 0,1 M và dung dịch CH₃COOH 0,1 M, dung dịch nào làm đèn sáng hơn?',opts:[['hcl','HCl'],['ac','CH₃COOH'],['bang','Như nhau']],ans:'hcl',need:2,why:'HCl phân li hoàn toàn, CH₃COOH chỉ phân li khoảng 1 % nên dung dịch HCl có nhiều ion hơn, dẫn điện tốt hơn.',mis:'Cùng nồng độ thì dẫn điện như nhau.'}],
  apply:{t:'pH của một số dung dịch 0,1 M (mô hình, 25 °C).',table:{cols:['Dung dịch','pH'],rows:['hcl','ch3cooh','nacl','nh3','naoh'].map(k=>[SOL[k].l,vn(KM4.ab(k,0.1).pH,2)])},
    q:'Đất trồng có pH = 4,5. Nhà nông thường bón vôi (CaO, Ca(OH)₂) để làm gì?',opts:[['a','Trung hòa bớt acid, nâng pH của đất lên gần trung tính'],['b','Làm đất chua hơn'],['c','Cung cấp đạm cho cây']],ans:'a',
    why:'Vôi là base, phản ứng với ion H⁺ trong đất chua nên pH tăng lên, phù hợp hơn cho nhiều loại cây.'},
  limits:['Dung dịch loãng ở 25 °C, hoạt độ coi bằng nồng độ','Độ dẫn điện tính theo tổng nồng độ ion nhân độ linh động, đơn vị tương đối','Bỏ qua H⁺ do nước phân li khi dung dịch acid, base không quá loãng']
});

/* ================= 6. Phiên mã và dịch mã ================= */
const AA='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', BS='UCAG';
const AAN={F:'Phe',L:'Leu',S:'Ser',Y:'Tyr',C:'Cys',W:'Trp',P:'Pro',H:'His',Q:'Gln',R:'Arg',I:'Ile',M:'Met',T:'Thr',N:'Asn',K:'Lys',V:'Val',A:'Ala',D:'Asp',E:'Glu',G:'Gly'};
KM4.codon=c3=>AA[BS.indexOf(c3[0])*16+BS.indexOf(c3[1])*4+BS.indexOf(c3[2])];
const GENE='ATGGCTAAAGGCTTTCCGTGGTAA';
const MUT={khong:{l:'Không đột biến'},tn:{l:'Thay thế một cặp nucleotide (không đổi amino acid)'},tt:{l:'Thay thế một cặp nucleotide (đổi một amino acid)'},kt:{l:'Thay thế tạo bộ ba kết thúc'},mat:{l:'Mất một cặp nucleotide'},them:{l:'Thêm một cặp nucleotide'}};
KM4.gene=m=>{ let g=GENE; if(m==='tn') g=g.slice(0,5)+'C'+g.slice(6); if(m==='tt') g=g.slice(0,7)+'G'+g.slice(8); if(m==='kt') g=g.slice(0,6)+'T'+g.slice(7); if(m==='mat') g=g.slice(0,4)+g.slice(5); if(m==='them') g=g.slice(0,4)+'G'+g.slice(4); return g; };
KM4.comp=s=>s.split('').map(b=>({A:'T',T:'A',G:'C',C:'G'})[b]).join('');
KM4.mrna=g=>g.replace(/T/g,'U');
KM4.translate=m=>{ const out=[]; for(let i=0;i+3<=m.length;i+=3){ const a=KM4.codon(m.slice(i,i+3)); if(a==='*') return {aa:out,stop:true}; out.push(AAN[a]); } return {aa:out,stop:false}; };
const PMS=['Gene trên DNA','Phiên mã: tổng hợp mRNA','mRNA rời nhân ra tế bào chất','Dịch mã: ribosome đọc từng bộ ba','Chuỗi polypeptide hoàn chỉnh'], PMD=[1.5,3,1.2,4,1.5];
R({ id:'sinh.dt.phien-ma-dich-ma', time:'stage', stages:PMS, tscale:1,
  q:'Thông tin trên gene được chuyển thành protein như thế nào? Đột biến một cặp nucleotide làm protein thay đổi ra sao?',
  levels:[{k:'K9',l:'KHTN 9',thcs:true},{k:'S12',l:'Sinh học 12'}],
  params:[{k:'m',l:'Gene',opts:Object.keys(MUT).map(k=>[k,MUT[k].l]),def:'khong',reset:true}],
  qty:{nu:{l:'Số cặp nucleotide của đoạn gene',dec:0},cod:{l:'Số bộ ba trên mRNA đã đọc',dec:0},naa:{l:'Số amino acid của chuỗi polypeptide',dec:0},pp:{l:'Chuỗi polypeptide'}},
  show:['nu','cod','naa','pp'],
  model:{ init(){ return {t:0,stage:0,ph:0}; }, step(st,p,dt){ if(st.stage>=4&&st.ph>=1) return; st.t+=dt; st.ph+=dt/PMD[st.stage]; if(st.ph>=1){ if(st.stage<4){ st.stage++; st.ph=0; } else st.ph=1; } }, done(st){ return st.stage>=4&&st.ph>=1; },
    derived(st,p){ const g=KM4.gene(p.m), m=KM4.mrna(g), tr=KM4.translate(m), n=tr.aa.length; let k=st.stage<3?0:st.stage===3?Math.floor(Math.min(1,st.ph)*(n+1)):n+(tr.stop?1:0); k=Math.min(k,n+(tr.stop?1:0)); const shown=tr.aa.slice(0,Math.min(k,n));
      return {valid:true,g:g,m:m,tr:tr,nu:g.length,cod:k,naa:shown.length,pp:shown.length?shown.join('–'):'—',full:tr.aa.join('–')}; } },
  views:{ secondName:'Bộ ba và amino acid',
    macro(c,W,H,st,p,d){ const sg=st.stage, ph=Math.min(1,st.ph), g=d.g, n=g.length, cw=Math.min(22,(W-30)/n), x0=(W-cw*n)/2, BC={A:'#E03131',T:'#F59F00',U:'#F59F00',G:'#2F9E44',C:'#1C7ED6'};
      const strand=(s,y,lab,alpha)=>{ c.globalAlpha=alpha==null?1:alpha; for(let i=0;i<s.length;i++){ c.fillStyle=BC[s[i]]; K.rr(c,x0+i*cw+1,y,cw-2,16,3); c.fill(); K.txt(c,s[i],x0+i*cw+cw/2,y+8,{a:'center',s:10,w:700,c:'#fff'}); } c.globalAlpha=1; K.txt(c,lab,x0-6,y+8,{a:'right',s:10,c:K.mut()}); };
      if(sg<=1){ strand(g,40,T('mạch bổ sung')); strand(KM4.comp(g),62,T('mạch mã gốc'));
        if(sg===1){ const k=Math.floor(ph*n); strand(KM4.mrna(g).slice(0,k),96,'mRNA'); c.fillStyle='rgba(174,62,201,.25)'; K.rr(c,x0+k*cw-14,34,28,82,8); c.fill(); K.txt(c,T('enzyme RNA polymerase'),x0+k*cw,128,{a:'center',s:10,c:'#AE3EC9'}); } }
      else { const y=sg===2?60+ph*30:90; strand(d.m,y,'mRNA'); if(sg===2){ K.txt(c,T('mRNA đi qua lỗ màng nhân ra tế bào chất'),W/2,40,{a:'center',s:11,c:K.mut()}); }
        if(sg>=3){ const k=d.cod, rx=x0+Math.min(k,Math.floor(d.m.length/3))*3*cw; c.fillStyle='rgba(134,142,150,.35)'; K.rr(c,rx-4,y-26,3*cw+8,60,14); c.fill(); K.txt(c,'ribosome',rx+1.5*cw,y+44,{a:'center',s:10,c:K.mut()});
          const aa=d.pp==='—'?[]:d.pp.split('–'); aa.forEach((a,i)=>{ const bx=rx+1.5*cw-(aa.length-1-i)*30, by=y-48; K.dot(c,bx,by,12,K.col(1+(i%5))); K.txt(c,a,bx,by,{a:'center',s:9,w:700,c:'#fff'}); if(i) K.seg(c,bx-18,by,bx-12,by,K.ink(),2); }); } }
      K.txt(c,T(PMS[sg]),12,16,{s:13,w:700,c:K.col(2)}); },
    second(c,W,H,st,p,d){ const m=d.m, rows=Math.ceil(m.length/3); let y=20; K.txt(c,T('Bộ ba (codon)')+' → amino acid',12,y,{s:11,w:700}); y+=20;
      for(let i=0;i<rows&&y<H-10;i++){ const c3=m.slice(i*3,i*3+3); if(c3.length<3) break; const a=KM4.codon(c3); K.txt(c,c3,20,y,{s:12,w:700}); K.txt(c,a==='*'?T('kết thúc'):AAN[a],80,y,{s:12,c:a==='*'?K.col(2):K.ink()}); if(a==='*') break; y+=18; } } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Phiên mã: DNA (mạch mã gốc) → mRNA, theo nguyên tắc bổ sung A – U, T – A, G – C, C – G')),esc(T('Dịch mã: mỗi bộ ba trên mRNA quy định một amino acid; AUG mở đầu, UAA, UAG, UGA kết thúc'))]),
  explain(st,p,d,lv,ctx){ const sg=st.stage, L=[];
    const S=[T('Gene là một đoạn DNA mang thông tin quy định một chuỗi polypeptide; thông tin nằm ở trình tự các nucleotide.'),T('Phiên mã: enzyme RNA polymerase tách hai mạch, dùng mạch mã gốc làm khuôn tổng hợp mRNA theo nguyên tắc bổ sung (A – U, T – A, G – C, C – G).'),T('mRNA mang thông tin di truyền từ nhân ra tế bào chất, tới ribosome.'),T('Dịch mã: ribosome trượt trên mRNA, đọc từng bộ ba; tRNA mang amino acid tương ứng tới, các amino acid nối với nhau thành chuỗi polypeptide.'),T('Gặp bộ ba kết thúc, ribosome tách khỏi mRNA; chuỗi polypeptide gồm {n} amino acid: {s}.',{n:d.tr.aa.length,s:d.full||'—'})];
    L.push({t:S[sg]});
    if(p.m!=='khong'&&!lv.thcs){ L.push({t:{tn:T('Đột biến thay thế làm bộ ba GCT → GCC nhưng vẫn mã hóa Ala (mã di truyền có tính thoái hóa): protein không đổi.'),tt:T('Đột biến thay thế làm bộ ba AAA → AGA: amino acid Lys đổi thành Arg, protein chỉ khác một amino acid.'),kt:T('Đột biến thay thế làm bộ ba AAA → TAA (UAA trên mRNA) thành bộ ba kết thúc: chuỗi polypeptide bị ngắn lại, thường mất chức năng.'),mat:T('Mất một cặp nucleotide làm khung đọc dịch đi từ chỗ đột biến: mọi bộ ba phía sau đều thay đổi (đột biến dịch khung).'),them:T('Thêm một cặp nucleotide làm khung đọc dịch đi từ chỗ đột biến: mọi bộ ba phía sau đều thay đổi (đột biến dịch khung).')}[p.m],warn:p.m!=='tn'}); }
    if(lv.thcs&&p.m!=='khong'&&sg>=4) L.push({t:T('Gene bị đột biến (thay đổi cấu trúc) có thể làm thay đổi protein, từ đó làm thay đổi tính trạng.'),warn:true});
    return L; },
  poe:[{q:'Mất một cặp nucleotide ở đầu gene và thay thế một cặp nucleotide ở cùng vị trí, đột biến nào thường làm protein thay đổi nhiều hơn?',opts:[['mat','Mất một cặp nucleotide'],['thay','Thay thế một cặp nucleotide'],['bang','Như nhau']],ans:'mat',need:0,why:'Mất (hoặc thêm) một cặp làm dịch khung đọc nên mọi bộ ba phía sau đều đổi; thay thế thường chỉ đổi một bộ ba.',mis:'Mọi đột biến một cặp nucleotide đều chỉ đổi một amino acid.'}],
  apply:{t:'Kết quả dịch mã của đoạn gene khi có các dạng đột biến (mô hình).',table:{cols:['Gene','Chuỗi polypeptide'],rows:Object.keys(MUT).map(k=>{ const tr=KM4.translate(KM4.mrna(KM4.gene(k))); return [MUT[k].l,tr.aa.join('–')+(tr.stop?'':' …')]; })},
    q:'Bệnh hồng cầu hình liềm do thay một amino acid (Glu → Val) trong chuỗi hemoglobin. Dạng đột biến gene nào phù hợp nhất?',opts:[['a','Thay thế một cặp nucleotide'],['b','Mất một cặp nucleotide'],['c','Thêm nhiều cặp nucleotide']],ans:'a',
    why:'Chỉ một amino acid thay đổi, các amino acid khác giữ nguyên: đúng với đột biến thay thế một cặp nucleotide (GAG → GTG).'},
  limits:['Đoạn gene ngắn 8 bộ ba, coi như không có intron','Chỉ vẽ một ribosome; bỏ qua tRNA và các giai đoạn hoạt hóa amino acid','Mạch bổ sung viết theo chiều 5′ → 3′']
});

MPS2.KM4=KM4;
MPS2.X=Object.assign(MPS2.X||{},{heatCol,MATN,SAP,pHcol,PMS,SUB,SUBL,VAL,LKS,ELN4:ELN,AAN});
})();
