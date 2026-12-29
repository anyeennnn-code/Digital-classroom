/* ===== Mô phỏng viết mới, giai đoạn 6 đợt 2 (phiên bản 97) – Vật lí, Hóa học: mô phỏng lõi xoắn ốc THCS – THPT (đặc tả mục 4.2).
   Chất khí và áp suất, sự chuyển thể, sóng âm, chuyển hóa năng lượng, định luật Ohm, tốc độ phản ứng, bảo toàn khối lượng.
   Hàm thuần cho kiểm thử: MPS2.KM (tests/t_gd6c.js). */
(function(){
if(!window.MPS2||!window.MPK) return;
const vn=MPS2.vn, K=MPK, T=K.T, PI=Math.PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs, exp=Math.exp;
const R=o=>MPS2.reg(o);
const KM={};

/* ================= 1. Chất khí và áp suất ================= */
const RG=8.314;
const GAS={N2:{l:'Nitơ (N₂)',M:0.028},He:{l:'Helium (He)',M:0.004},CO2:{l:'Carbon dioxide (CO₂)',M:0.044}};
KM.gasP=(n,Tk,V)=>n*RG*Tk/V;                    // kPa khi V tính bằng lít
KM.vrms=(Tk,M)=>sqrt(3*RG*Tk/M);                // m/s
function gasParts(p,seed){ const r=K.rng(seed||7), N=Math.max(6,Math.min(80,Math.round(p.n*400))), L=[]; for(let i=0;i<N;i++){ const a=2*PI*r(), u=sqrt(-2*Math.log(1-r()*0.999))*0.75; L.push({x:0.05+0.9*r(),y:0.05+0.9*r(),ux:u*cos(a),uy:u*sin(a)}); } return L; }
const gasF=p=>0.35*sqrt(p.T/300*0.028/GAS[p.g].M);
R({ id:'ly.nhiet.khi-ap-suat', time:'cont', tscale:1,
  q:'Vì sao quả bóng bay căng phồng lại xẹp bớt khi để trong tủ lạnh?',
  levels:[{k:'K8',l:'KHTN 8',thcs:true},{k:'VL12',l:'Vật lí 12'}],
  params:[{k:'V',l:'Thể tích bình',u:'L',min:1,max:4,step:0.1,def:2.5,dec:1},{k:'T',l:'Nhiệt độ',u:'K',min:200,max:500,step:5,def:300,dec:0},
    {k:'n',l:'Lượng khí',u:'mol',min:0.05,max:0.2,step:0.01,def:0.1,dec:2},{k:'g',l:'Chất khí',opts:Object.keys(GAS).map(k=>[k,GAS[k].l]),def:'N2'}],
  qty:{V:{l:'Thể tích',u:'L',dec:1},T:{l:'Nhiệt độ',u:'K',dec:0},n:{l:'Lượng khí',u:'mol',dec:2},p:{l:'Áp suất p',u:'kPa',dec:1},vr:{l:'Tốc độ căn quân phương của phân tử',u:'m/s',dec:0},pV:{l:'Tích pV',u:'J',dec:1},hit:{l:'Số va chạm lên pít-tông mỗi giây (mô hình)',dec:0}},
  show:['p','vr','pV','hit'], rec:{cols:['V','T','n','p','pV']}, sweep:{k:'V',vals:[1,1.5,2,2.5,3,3.5,4],l:'Quét thể tích 1 – 4 L (giữ T, n)'},
  keepState(st,p,k){ if(k==='n'||k==='g') st.pt=gasParts(p,st.seed+st.pt.length); st.hl=[]; },
  model:{ init(p,seed){ return {t:0,seed:seed||7,pt:gasParts(p,seed),hl:[]}; },
    step(st,p,dt){ const f=gasF(p), w=p.V/4; st.t+=dt; st.pt.forEach(q=>{ q.x+=q.ux*f*dt/w; q.y+=q.uy*f*dt; if(q.x<0){ q.x=-q.x; q.ux=-q.ux; } if(q.x>1){ q.x=2-q.x; q.ux=-q.ux; st.hl.push(st.t); } if(q.y<0){ q.y=-q.y; q.uy=-q.uy; } if(q.y>1){ q.y=2-q.y; q.uy=-q.uy; } }); while(st.hl.length&&st.hl[0]<st.t-2) st.hl.shift(); },
    derived(st,p){ const P=KM.gasP(p.n,p.T,p.V); return {valid:true,p:P,vr:KM.vrms(p.T,GAS[p.g].M),pV:P*p.V,hit:st.t>0.5?st.hl.length/Math.min(2,st.t):null}; } },
  views:{ secondName:'Phân bố tốc độ phân tử (mở rộng)',
    macro(c,W,H,st,p,d,ctx){ const x0=26, y0=34, BH=H-70, BW=(W-90)*p.V/4; const hot=(p.T-200)/300;
      c.fillStyle='rgba('+Math.round(90+150*hot)+',140,'+Math.round(230-170*hot)+',.10)'; c.fillRect(x0,y0,BW,BH);
      c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(x0+BW,y0); c.lineTo(x0,y0); c.lineTo(x0,y0+BH); c.lineTo(x0+BW,y0+BH); c.stroke();
      c.fillStyle=K.panel(); c.fillRect(x0+BW,y0-4,10,BH+8); c.strokeRect(x0+BW,y0-4,10,BH+8); c.fillRect(x0+BW+10,y0+BH/2-4,W-x0-BW-20,8); c.strokeRect(x0+BW+10,y0+BH/2-4,W-x0-BW-20,8);
      st.pt.forEach(q=>K.dot(c,x0+5+q.x*(BW-10),y0+5+q.y*(BH-10),4,K.col(1)));
      K.txt(c,T('Bình kín có pít-tông'),x0,16,{s:11,c:K.mut()}); K.txt(c,ctx.f('T',p.T)+' · '+ctx.f('V',p.V),W-12,16,{a:'right',s:11,w:600});
      if(!ctx.lv.thcs) K.txt(c,'p = '+ctx.f('p',d.p),W-12,H-14,{a:'right',s:13,w:700,c:K.col(2)}); },
    second(c,W,H,st,p,d,ctx){ const f=gasF(p), nb=10, mx=3, cnt=new Array(nb).fill(0); st.pt.forEach(q=>{ const v=Math.hypot(q.ux,q.uy)*f/0.35; const i=Math.min(nb-1,Math.floor(v/mx*nb)); cnt[i]++; });
      K.bars(c,W,H,cnt,cnt.map((_,i)=>vn((i+0.5)*mx/nb,1)),{title:T('Số phân tử theo tốc độ (đơn vị tương đối)'),max:Math.max(4,...cnt)}); } },
  card:(p,d,lv,ctx)=>K.card(['pV = nRT ('+esc(T('R = 8,31 J/(mol·K)'))+')','p = ⅓ · μ · m · v²<sub>tb</sub> ('+esc(T('μ: số phân tử trong một đơn vị thể tích'))+')','v<sub>rms</sub> = √(3RT / M) = '+ctx.f('vr',d.vr)]),
  graph(st,p,recs){ const iso=[]; for(let V=1;V<=4.001;V+=0.05) iso.push([V,KM.gasP(p.n,p.T,V)]); const pts=recs.filter(r=>r.V!=null&&r.p!=null).map(r=>[r.V,r.p]);
    return {x0:1,x1:4,y0:0,y1:Math.max(KM.gasP(p.n,p.T,1),...pts.map(q=>q[1]))*1.08,series:[{pts:iso,w:2},{pts:pts,type:'dot',r:4,color:K.col(2)}],xlab:T('Thể tích V (L)'),ylab:T('Áp suất p (kPa)'),legend:[[T('Đường đẳng nhiệt ở nhiệt độ đang chọn'),K.col(1)],[T('Các lần ghi'),K.col(2)]]}; },
  explain(st,p,d,lv,ctx){ if(lv.thcs) return [{t:T('Các phân tử khí luôn chuyển động hỗn loạn không ngừng.')},{t:p.T>=330?T('Khi chất khí được làm nóng, các phân tử chuyển động nhanh hơn.'):p.T<=260?T('Khi chất khí bị làm lạnh, các phân tử chuyển động chậm hơn.'):T('Tăng nhiệt độ thì các phân tử chuyển động nhanh hơn, giảm nhiệt độ thì chậm hơn.')}];
    const L=[{t:T('Các phân tử khí chuyển động hỗn loạn không ngừng và va chạm vào thành bình; mỗi va chạm đẩy thành bình một chút, rất nhiều va chạm tạo thành áp suất của chất khí.')}];
    if(p.T>=330) L.push({t:T('Nhiệt độ cao: phân tử chuyển động nhanh, va chạm vào thành bình nhiều hơn và mạnh hơn nên áp suất lớn.')}); else if(p.T<=260) L.push({t:T('Nhiệt độ thấp: phân tử chuyển động chậm, va chạm ít và yếu nên áp suất giảm – vì vậy bóng bay để trong tủ lạnh bị xẹp bớt.')}); else L.push({t:T('Ở nhiệt độ phòng, phân tử nitơ chuyển động với tốc độ cỡ vài trăm mét mỗi giây.')});
    if(p.V<=1.8) L.push({t:T('Thể tích nhỏ: các phân tử ở gần nhau hơn, mỗi giây có nhiều va chạm hơn lên một đơn vị diện tích thành bình nên áp suất lớn.')});
    L.push({t:T('Giữ nhiệt độ không đổi, áp suất tỉ lệ nghịch với thể tích (định luật Boyle): pV = {pv} không đổi.',{pv:ctx.f('pV',d.pV)})});
    if(p.g!=='N2') L.push({t:T(p.g==='He'?'Phân tử helium nhẹ nên chuyển động nhanh hơn nitơ ở cùng nhiệt độ, nhưng áp suất chỉ phụ thuộc số mol, nhiệt độ và thể tích.':'Phân tử CO₂ nặng nên chuyển động chậm hơn nitơ ở cùng nhiệt độ, nhưng áp suất chỉ phụ thuộc số mol, nhiệt độ và thể tích.')});
    return L; },
  poe:[{q:'Đưa một quả bóng bay đã bơm căng vào tủ lạnh. Sau một lúc quả bóng thế nào?',opts:[['nho','Nhỏ lại'],['to','To ra'],['same','Không đổi']],ans:'nho',need:2,why:'Nhiệt độ giảm làm phân tử khí chuyển động chậm, va chạm lên vỏ bóng yếu và ít hơn nên áp suất bên trong giảm, vỏ bóng co lại.',mis:'Không khí lạnh “co lại” vì các phân tử nhỏ đi: thực ra kích thước phân tử không đổi, chỉ tốc độ chuyển động giảm.'}],
  apply:{t:'Lốp xe được bơm tới 200 kPa lúc sáng sớm (27 °C). Bảng dưới là áp suất khí trong lốp theo mô hình (thể tích lốp coi như không đổi) khi lốp nóng lên.',table:{cols:['Nhiệt độ khí trong lốp (°C)','Áp suất (kPa)'],rows:[27,37,47,57,67].map(t=>[t,vn(200*(t+273)/300,1)])},
    q:'Vì sao không nên bơm lốp quá căng trước khi đi xa vào trưa nắng?',opts:[['a','Khí trong lốp nóng lên, áp suất tăng thêm, lốp dễ nổ'],['b','Lốp nóng làm lượng khí trong lốp tăng'],['c','Lốp nóng làm áp suất giảm, xe dễ trượt']],ans:'a',
    why:'Thể tích lốp gần như không đổi nên áp suất tỉ lệ với nhiệt độ tuyệt đối: từ 27 °C lên 67 °C áp suất tăng khoảng 13 %, từ 200 kPa lên khoảng 227 kPa.'},
  limits:['Khí lí tưởng: bỏ qua kích thước phân tử và lực tương tác giữa các phân tử','Vẽ trong mặt phẳng, số phân tử trên hình rất ít so với thực tế (cỡ 10²² phân tử)','Số va chạm mỗi giây chỉ là đếm trên mô hình, dùng để so sánh']
});

/* ================= 2. Sự chuyển thể của nước ================= */
const WAT={ci:2100,cw:4200,lf:334000,lv:2.26e6};
/* nhiệt độ, pha theo nhiệt lượng Q (J) đã cung cấp cho m kg nước đá ở T0 °C (T0 ≤ 0) */
KM.heat=(m,T0,Q)=>{ const q1=WAT.ci*m*(0-T0), q2=q1+WAT.lf*m, q3=q2+WAT.cw*m*100, q4=q3+WAT.lv*m;
  if(Q<=q1) return {T:T0+Q/(WAT.ci*m),ph:'r',fr:0,mark:[q1,q2,q3,q4]};
  if(Q<=q2) return {T:0,ph:'nc',fr:(Q-q1)/(WAT.lf*m),mark:[q1,q2,q3,q4]};
  if(Q<=q3) return {T:(Q-q2)/(WAT.cw*m),ph:'l',fr:1,mark:[q1,q2,q3,q4]};
  if(Q<q4) return {T:100,ph:'s',fr:(Q-q3)/(WAT.lv*m),mark:[q1,q2,q3,q4]};
  return {T:100,ph:'k',fr:1,mark:[q1,q2,q3,q4]}; };
/* kí hiệu thế năng, động năng có chỉ số dưới, theo ngôn ngữ đang chọn */
const wS=k=>T(k).replace(/^W(.+)$/,'W<sub>$1</sub>');
/* phần rắn, lỏng, khí (0 – 1) để vẽ; d.fr của số đo tính bằng % */
KM.phan=d=>{ const f=(d.fr||0)/100; return {ran:d.ph==='r'?1:d.ph==='nc'?1-f:0, long:d.ph==='l'?1:d.ph==='nc'?f:d.ph==='s'?1-f:0, khi:d.ph==='k'?1:d.ph==='s'?f:0}; };
const PHN={r:'Thể rắn (nước đá đang nóng lên)',nc:'Đang nóng chảy',l:'Thể lỏng (nước đang nóng lên)',s:'Đang sôi',k:'Đã hóa hơi hết'};
R({ id:'ly.nhiet.chuyen-the', time:'cont', tscale:20,
  q:'Khi nước đá đang tan, ta vẫn tiếp tục đun nóng mà sao nhiệt độ không tăng?',
  levels:[{k:'K6',l:'KHTN 6',thcs:true},{k:'VL12',l:'Vật lí 12'}],
  params:[{k:'m',l:'Khối lượng nước đá',u:'kg',min:0.05,max:0.5,step:0.05,def:0.1,dec:2,reset:true},{k:'P',l:'Công suất bếp',u:'W',min:200,max:2000,step:100,def:500,dec:0},{k:'T0',l:'Nhiệt độ ban đầu của nước đá',u:'°C',min:-30,max:0,step:5,def:-20,dec:0,reset:true}],
  qty:{t:{l:'Thời gian đun',u:'s',dec:0},Tc:{l:'Nhiệt độ',u:'°C',dec:1},Q:{l:'Nhiệt lượng đã cung cấp',u:'kJ',dec:1},fr:{l:'Phần đã chuyển thể',u:'%',dec:0},m:{l:'Khối lượng',u:'kg',dec:2},P:{l:'Công suất bếp',u:'W',dec:0},tm:{l:'Thời gian nóng chảy',u:'s',dec:0},ts:{l:'Thời gian sôi đến khi hóa hơi hết',u:'s',dec:0}},
  show:['t','Tc','Q','fr'], rec:{cols:['t','Q','Tc']},
  keepState(){ },
  model:{ init(p){ return {t:0,Q:0,hist:[[0,p.T0]]}; },
    step(st,p,dt){ const h=KM.heat(p.m,p.T0,st.Q); if(h.ph==='k') return; st.t+=dt; st.Q+=p.P*dt; const h2=KM.heat(p.m,p.T0,st.Q), H=st.hist; if(st.Q/1000-H[H.length-1][0]>=0.2) H.push([st.Q/1000,h2.T]); },
    derived(st,p){ const h=KM.heat(p.m,p.T0,st.Q); return {valid:true,t:st.t,Tc:h.T,Q:st.Q/1000,fr:h.ph==='nc'||h.ph==='s'?h.fr*100:h.ph==='k'?100:0,ph:h.ph,tm:WAT.lf*p.m/p.P,ts:WAT.lv*p.m/p.P,mark:h.mark}; },
    done(st,p){ return KM.heat(p.m,p.T0,st.Q).ph==='k'; } },
  views:{ secondName:'Sắp xếp phân tử (vi mô)',
    macro(c,W,H,st,p,d,ctx){ const Z=KM.phan(d), cx=W*0.42, by=H-40, bw=Math.min(170,W*0.38), bh=Math.min(130,H*0.5);
      const fl=Math.min(1,p.P/2000); for(let i=0;i<5;i++){ const x=cx-30+i*15, hh=10+fl*18*(0.7+0.3*sin(st.t*9+i)); c.fillStyle='rgba(28,126,214,.75)'; c.beginPath(); c.moveTo(x-5,by+28); c.quadraticCurveTo(x,by+28-hh*2,x+5,by+28); c.fill(); }
      c.fillStyle=K.mut(); c.fillRect(cx-bw/2-12,by+26,bw+24,6);
      c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(cx-bw/2,by-bh); c.lineTo(cx-bw/2,by); c.lineTo(cx+bw/2,by); c.lineTo(cx+bw/2,by-bh); c.stroke();
      const wh=bh*0.55*Z.long; if(wh>0){ c.fillStyle='rgba(116,192,252,.45)'; c.fillRect(cx-bw/2+2,by-wh,bw-4,wh-2); }
      const ice=Z.ran, r=K.rng(3); for(let i=0;i<Math.round(9*ice);i++){ const x=cx-bw/2+14+r()*(bw-40), y=by-12-r()*Math.max(10,wh-20), s=14+r()*8; c.fillStyle='rgba(235,245,255,.95)'; c.strokeStyle='#74C0FC'; c.lineWidth=1.2; K.rr(c,x,y-s,s,s,3); c.fill(); c.stroke(); }
      if(d.ph==='s'||(d.ph==='l'&&d.Tc>85)) for(let i=0;i<14;i++){ const x=cx-bw/2+10+((i*37+st.t*60)%(bw-20)), y=by-((st.t*80+i*23)%Math.max(10,wh)); K.dot(c,x,y,2.5,'rgba(255,255,255,.9)','#74C0FC'); }
      if(d.ph==='s'||d.ph==='k') for(let i=0;i<6;i++){ c.strokeStyle='rgba(134,142,150,.5)'; c.lineWidth=3; c.beginPath(); const x=cx-40+i*16, y=by-bh-6; c.moveTo(x,y); c.bezierCurveTo(x+10*sin(st.t*3+i),y-20,x-10,y-40,x+6*sin(st.t*2+i),y-60); c.stroke(); }
      const tx=W*0.8, ty=26, th=H-80, tl=(d.Tc+30)/140; c.strokeStyle=K.ink(); c.lineWidth=1.5; K.rr(c,tx-6,ty,12,th,6); c.stroke(); c.fillStyle='#E03131'; c.fillRect(tx-3,ty+th*(1-tl),6,th*tl); K.dot(c,tx,ty+th+8,9,'#E03131');
      [-20,0,50,100].forEach(v=>{ const y=ty+th*(1-(v+30)/140); K.seg(c,tx+7,y,tx+14,y,K.mut(),1); K.txt(c,vn(v,0)+' °C',tx+17,y,{s:10,c:K.mut()}); });
      K.txt(c,T(PHN[d.ph]),12,16,{s:13,w:700,c:K.col(2)}); if(!ctx.lv.thcs) K.txt(c,ctx.f('Tc',d.Tc),tx,ty-12,{a:'center',s:12,w:700}); },
    second(c,W,H,st,p,d){ const Z=KM.phan(d), N=36, r=K.rng(5), cols=6, cw=Math.min(28,(W-40)/cols), x0=W/2-cw*cols/2, y0=H/2-cw*3+10, gas=Z.khi, liq=Z.long, sol=Z.ran, tt=st.t*6;
      for(let i=0;i<N;i++){ const gx=x0+(i%cols)*cw+cw/2, gy=y0+Math.floor(i/cols)*cw+cw/2, u=i/N; let x=gx, y=gy;
        if(u<sol){ x+=2*sin(tt+i); y+=2*cos(tt*1.3+i); } else if(u<sol+liq){ x+=(r()-0.5)*cw*1.2+5*sin(tt*0.4+i); y+=(r()-0.5)*cw*0.6+H*0.12; } else { x=14+r()*(W-28)+20*sin(tt*0.2+i); y=26+r()*(H*0.35)+10*cos(tt*0.3+i); }
        K.dot(c,x,y,6,u<sol?'#4DABF7':u<sol+liq?'#1C7ED6':'#ADB5BD'); }
      K.wtxt(c,T('Rắn: dao động quanh vị trí cố định · Lỏng: trượt lên nhau · Khí: chuyển động tự do'),12,12,W-24,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card(['Q = m · c · Δt ('+esc(T('nóng lên'))+'); c<sub>'+esc(T('đá'))+'</sub> = 2100, c<sub>'+esc(T('nước'))+'</sub> = 4200 J/(kg·K)','Q = λ · m ('+esc(T('nóng chảy'))+', λ = 3,34 · 10⁵ J/kg); Q = L · m ('+esc(T('hóa hơi'))+', L = 2,26 · 10⁶ J/kg)',esc(T('Thời gian nóng chảy'))+' = λm / P = '+ctx.f('tm',d.tm)]),
  graph(st,p){ const mk=KM.heat(p.m,p.T0,0).mark; return {x0:0,x1:mk[3]/1000*1.03,y0:p.T0-10,y1:115,series:[{pts:st.hist,w:2.4}],xlab:T('Nhiệt lượng cung cấp Q (kJ)'),ylab:T('Nhiệt độ (°C)'),vlines:[{x:mk[0]/1000,t:T('bắt đầu nóng chảy')},{x:mk[2]/1000,t:T('bắt đầu sôi')}]}; },
  explain(st,p,d,lv,ctx){ const L=[];
    if(d.ph==='r') L.push({t:T('Nước đá nhận nhiệt nên nhiệt độ tăng dần; các phân tử dao động mạnh hơn quanh vị trí cố định.')});
    if(d.ph==='nc') L.push({t:T('Nước đá đang nóng chảy ở 0 °C: nhiệt nhận vào dùng để phá vỡ liên kết giữa các phân tử (tăng thế năng), không làm tăng tốc độ phân tử nên nhiệt độ giữ nguyên tới khi tan hết.')});
    if(d.ph==='l') L.push({t:T('Nước đá đã tan hết, nước lỏng nóng lên: phân tử chuyển động nhanh hơn, nhiệt độ tăng đều theo nhiệt lượng.')});
    if(d.ph==='s') L.push({t:T('Nước đang sôi ở 100 °C (áp suất 1 atm): bọt hơi tạo ra trong lòng chất lỏng, nhiệt nhận vào dùng để phân tử thoát hẳn khỏi chất lỏng nên nhiệt độ không đổi.')});
    if(d.ph==='k') L.push({t:T('Toàn bộ nước đã hóa hơi. Đoạn nằm ngang lúc sôi dài nhất vì nhiệt hóa hơi riêng lớn gấp gần 7 lần nhiệt nóng chảy riêng.')});
    if(!lv.thcs) L.push({t:T('Với bếp {P}: nóng chảy hết mất {a}, sôi đến cạn mất {b}.',{P:ctx.f('P',p.P),a:ctx.f('tm',d.tm),b:ctx.f('ts',d.ts)})});
    return L; },
  poe:[{q:'Nước đá đang tan trong cốc, ta tiếp tục đun nóng. Nhiệt độ của hỗn hợp nước – nước đá thế nào?',opts:[['up','Tăng dần'],['same','Không đổi (0 °C) tới khi tan hết'],['down','Giảm']],ans:'same',need:2,why:'Trong lúc nóng chảy, nhiệt nhận vào dùng để phá vỡ liên kết giữa các phân tử nên nhiệt độ giữ ở 0 °C.',mis:'Cứ đun là nhiệt độ phải tăng.'}],
  apply:{t:'So sánh nhiệt lượng 50 g nước đá ở 0 °C và 50 g nước ở 0 °C hấp thụ được khi nóng lên tới 10 °C (tính theo mô hình).',table:{cols:['Chất','Nóng chảy (kJ)','Nóng lên 0 → 10 °C (kJ)','Tổng (kJ)'],rows:[['Nước đá 0 °C',vn(16.7,1),vn(2.1,1),vn(18.8,1)],['Nước 0 °C','0',vn(2.1,1),vn(2.1,1)]]},
    q:'Vì sao bỏ đá viên vào nước ngọt làm lạnh tốt hơn đổ thêm cùng khối lượng nước 0 °C?',opts:[['a','Nước đá cần thêm nhiệt để nóng chảy nên hấp thụ nhiều nhiệt hơn gần 9 lần'],['b','Nước đá có nhiệt độ thấp hơn nước 0 °C'],['c','Nước đá nặng hơn nước']],ans:'a',
    why:'Cùng ở 0 °C, nhưng muốn tan, nước đá phải nhận thêm λm = 334 000 × 0,05 ≈ 16,7 kJ, nên tổng nhiệt lấy từ nước ngọt gấp khoảng 9 lần.'},
  limits:['Bỏ qua nhiệt mất ra môi trường và nhiệt làm nóng cốc','Áp suất 1 atm; nước đá và nước nhận nhiệt đều','Thời gian thực tế dài hơn vì bếp không truyền hết nhiệt cho nước']
});

/* ================= 3. Sóng âm ================= */
const MED={kk:{l:'Không khí (20 °C)',v:343},nuoc:{l:'Nước',v:1480},thep:{l:'Thép',v:5100}};
KM.lam=(v,f)=>v/f; KM.kind=f=>f<20?'ha':f>20000?'sieu':'nghe';
KM.dB=A=>20*Math.log10(A/0.01)+20;   // mức to tương đối (mô hình): A = 1 → 60 dB, A = 0,1 → 40 dB
const FOPT=[[10,'10 Hz'],[50,'50 Hz'],[100,'100 Hz'],[262,'262 Hz (nốt Đô)'],[440,'440 Hz (nốt La)'],[1000,'1 000 Hz'],[5000,'5 000 Hz'],[20000,'20 000 Hz'],[40000,'40 000 Hz']];
R({ id:'ly.song.song-am', time:'cont', tscale:1,
  q:'Vì sao tiếng sáo nghe cao (thanh) còn tiếng trống nghe trầm? Âm to hay nhỏ do đâu?',
  levels:[{k:'K7',l:'KHTN 7',thcs:true},{k:'VL11',l:'Vật lí 11'}],
  params:[{k:'f',l:'Tần số',opts:FOPT,def:440},{k:'A',l:'Biên độ (tương đối)',min:0.1,max:1,step:0.05,def:0.5,dec:2},{k:'md',l:'Môi trường truyền âm',opts:Object.keys(MED).map(k=>[k,MED[k].l]),def:'kk'}],
  qty:{f:{l:'Tần số',u:'Hz',dec:0},Tp:{l:'Chu kì',u:'ms',dec:3},v:{l:'Tốc độ truyền âm',u:'m/s',dec:0},lam:{l:'Bước sóng λ',u:'m',dec:3},A:{l:'Biên độ (tương đối)',dec:2},L:{l:'Mức to (mô hình)',u:'dB',dec:0}},
  show:['f','Tp','v','lam','L'], rec:{cols:['f','v','lam','A','L']}, sweep:{k:'f',vals:[100,262,440,1000,5000],l:'Quét tần số 100 – 5 000 Hz'},
  keepState(){ },
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t+=dt; },
    derived(st,p){ const v=MED[p.md].v; return {valid:true,v:v,lam:KM.lam(v,p.f),Tp:1000/p.f,L:KM.dB(p.A),kind:KM.kind(p.f)}; } },
  views:{ secondName:'Đồ thị dao động (máy hiện sóng)',
    macro(c,W,H,st,p,d,ctx){ const sx=46, cy=H/2, ph=st.t*2*PI*0.6, kpx=2*PI/Math.max(22,Math.min(160,40*Math.log10(4000/p.f+1)+18));
      c.fillStyle=K.ink(); K.rr(c,8,cy-34,22,68,4); c.fill(); c.beginPath(); c.moveTo(30,cy-16); c.lineTo(sx-4+4*p.A*sin(ph),cy-34); c.lineTo(sx-4+4*p.A*sin(ph),cy+34); c.lineTo(30,cy+16); c.fill();
      const r=K.rng(9), rows=13; for(let j=0;j<rows;j++) for(let i=0;i<70;i++){ const x0=sx+(i/70)*(W-sx-12), y=cy-H*0.36+j*(H*0.72)/(rows-1)+(r()-0.5)*4; const dx=10*p.A*sin(kpx*(x0-sx)-ph); K.dot(c,x0+dx,y,1.6,d.kind==='nghe'?K.col(1):K.mut()); }
      K.txt(c,T(d.kind==='ha'?'Hạ âm: tai người không nghe được':d.kind==='sieu'?'Siêu âm: tai người không nghe được':'Âm nghe được'),12,14,{s:12,w:700,c:d.kind==='nghe'?K.col(3):K.col(2)});
      K.txt(c,T('Chỗ các lớp không khí dày (nén) và thưa (giãn) nối tiếp nhau truyền đi'),12,H-10,{s:10,c:K.mut()});
      if(!ctx.lv.thcs) K.txt(c,'λ = '+ctx.f('lam',d.lam),W-12,14,{a:'right',s:12,w:700}); },
    second(c,W,H,st,p,d){ const F=K.frame(c,W,H,{x0:0,x1:3,y0:-1.15,y1:1.15},{m:30,xl:T('t (số chu kì)'),yl:T('li độ'),noTicks:false});
      K.plot(c,F,x=>p.A*sin(2*PI*x),0,3,{n:300,c:K.col(1),w:2.2}); K.seg(c,F.X(0.25),F.Y(p.A),F.X(0.25),F.Y(0),K.col(2),1.5,[4,3]); K.txt(c,'A',F.X(0.25)+5,F.Y(p.A/2),{s:12,w:700,c:K.col(2)});
      K.arrow(c,F.X(1.25),F.Y(1.05),F.X(2.25),F.Y(1.05),K.col(5),1.4,6); K.txt(c,'T',F.X(1.75),F.Y(1.05)-9,{a:'center',s:12,w:700,c:K.col(5)}); } },
  card:(p,d,lv,ctx)=>K.card(['f = 1 / T; '+esc(T('đơn vị tần số là héc (Hz)')),'v = λ · f ⇒ λ = v / f = '+ctx.f('lam',d.lam),esc(T('Tai người nghe được âm có tần số từ 20 Hz đến 20 000 Hz'))]),
  graph(st,p,recs){ const pts=recs.filter(r=>r.f!=null&&r.lam!=null).map(r=>[r.f,r.lam]); if(!pts.length) return null; return {series:[{pts:pts,type:'dot',r:4}],xlab:T('Tần số f (Hz)'),ylab:T('Bước sóng λ (m)')}; },
  explain(st,p,d,lv,ctx){ const L=[];
    L.push({t:d.kind==='ha'?T('Tần số {f} nhỏ hơn 20 Hz: đó là hạ âm, tai người không nghe được (voi, động đất phát ra hạ âm).',{f:ctx.f('f',p.f)}):d.kind==='sieu'?T('Tần số {f} lớn hơn 20 000 Hz: đó là siêu âm, tai người không nghe được (dơi, cá heo dùng siêu âm).',{f:ctx.f('f',p.f)}):p.f>=1000?T('Tần số {f} lớn: nguồn âm dao động nhanh, âm phát ra cao (thanh), như tiếng sáo, tiếng chim hót.',{f:ctx.f('f',p.f)}):p.f<=100?T('Tần số {f} nhỏ: nguồn âm dao động chậm, âm phát ra thấp (trầm), như tiếng trống, tiếng còi tàu.',{f:ctx.f('f',p.f)}):T('Tần số {f}: âm ở khoảng giọng nói, tiếng hát. Tần số càng lớn âm càng cao (thanh), tần số càng nhỏ âm càng thấp (trầm).',{f:ctx.f('f',p.f)})});
    L.push({t:p.A>=0.6?T('Biên độ lớn: nguồn âm dao động mạnh nên âm to.'):p.A<=0.3?T('Biên độ nhỏ: nguồn âm dao động yếu nên âm nhỏ.'):T('Biên độ vừa phải: âm to vừa. Độ to phụ thuộc biên độ, không phụ thuộc tần số.')});
    if(!lv.thcs) L.push({t:T('Trong {m} âm truyền với tốc độ {v}, nên bước sóng λ = v / f = {l}.',{m:lc(T(MED[p.md].l)),v:ctx.f('v',d.v),l:ctx.f('lam',d.lam)})});
    if(p.md!=='kk') L.push({t:T('Âm truyền trong chất lỏng, chất rắn nhanh hơn trong chất khí; tần số do nguồn quyết định nên không đổi, chỉ bước sóng thay đổi.')});
    return L; },
  poe:[{q:'Gảy dây đàn mạnh hơn (giữ nguyên dây, cùng vị trí bấm) thì âm phát ra thế nào?',opts:[['to','To hơn, độ cao không đổi'],['cao','Cao hơn'],['ca','Vừa to hơn vừa cao hơn']],ans:'to',need:2,why:'Gảy mạnh làm dây dao động với biên độ lớn hơn nên âm to hơn; tần số dao động của dây không đổi nên độ cao không đổi.',mis:'Âm to hơn thì cũng cao hơn: thực ra độ to do biên độ, độ cao do tần số.'}],
  apply:{t:'Bảng dưới ghi khoảng tần số mà một số loài nghe được.',table:{cols:['Loài','Nghe được từ (Hz)','đến (Hz)'],rows:[['Người','20','20 000'],['Chó','67','45 000'],['Dơi','2 000','110 000'],['Voi','16','12 000']]},
    q:'Còi “siêu âm” dùng để huấn luyện chó phát âm 30 000 Hz. Vì sao người đứng cạnh không nghe thấy mà chó nghe được?',opts:[['a','30 000 Hz là siêu âm, vượt giới hạn nghe của người nhưng nằm trong khoảng chó nghe được'],['b','Âm còi quá nhỏ'],['c','Âm này không truyền được trong không khí']],ans:'a',
    why:'Người chỉ nghe được âm từ 20 Hz đến 20 000 Hz; chó nghe được tới khoảng 45 000 Hz.'},
  limits:['Sóng âm vẽ trong mặt phẳng, chỉ một tần số (âm đơn)','Hình chuyển động được làm chậm rất nhiều để mắt theo dõi được','Mức to (dB) là thang tương đối của mô hình']
});

/* ================= 4. Chuyển hóa động năng – thế năng, ma sát ================= */
const G9=9.8, TL=4;
KM.track=(h,x)=>h*(x/TL)*(x/TL);
/* điểm giữa: độ dốc lấy ở vị trí giữa bước, sai số cơ năng dưới 0,01 J (trước đây lấy ở đầu bước nên cơ năng tăng dần tới 0,3 %) */
function nlStep(st,p,dt){ const h=p.h, x1=st.x+st.v*cos(Math.atan(2*h*st.x/(TL*TL)))*dt/2, th=Math.atan(2*h*x1/(TL*TL)), cs=cos(th), sn=sin(th);
  let a=-G9*sn; if(p.mu>0){ if(abs(st.v)>1e-4) a-=p.mu*G9*cs*Math.sign(st.v); else if(abs(G9*sn)<=p.mu*G9*cs){ st.v=0; st.rest=true; return; } else a-=p.mu*G9*cs*Math.sign(-sn); }
  const v0=st.v; st.v+=a*dt; if(p.mu>0&&v0!==0&&Math.sign(st.v)!==Math.sign(v0)) st.v=0; st.x+=(v0+st.v)/2*cs*dt; if(st.x<-TL){ st.x=-TL; st.v=0; } if(st.x>TL){ st.x=TL; st.v=0; }
  st.Q+=p.mu*p.m*G9*cs*abs((v0+st.v)/2)*dt; st.t+=dt; }
R({ id:'ly.co.nang-luong', time:'cont', tscale:1,
  q:'Thả viên bi từ mép một máng cong. Bi lên được tới đâu ở phía bên kia, và năng lượng biến đổi ra sao?',
  levels:[{k:'K6',l:'KHTN 6',thcs:true},{k:'K9',l:'KHTN 9'},{k:'VL10',l:'Vật lí 10'}],
  params:[{k:'h',l:'Độ cao thả vật',u:'m',min:0.5,max:3,step:0.1,def:2,dec:1,reset:true},{k:'m',l:'Khối lượng vật',u:'kg',min:0.5,max:5,step:0.5,def:1,dec:1,reset:true},{k:'mu',l:'Hệ số ma sát',min:0,max:0.2,step:0.01,def:0,dec:2,reset:true}],
  qty:{t:{l:'Thời gian',u:'s',dec:2},hh:{l:'Độ cao',u:'m',dec:2},v:{l:'Tốc độ',u:'m/s',dec:2},Wt:{l:'Thế năng',u:'J',dec:2},Wd:{l:'Động năng',u:'J',dec:2},W:{l:'Cơ năng',u:'J',dec:2},Q:{l:'Nhiệt tỏa ra do ma sát',u:'J',dec:2},E:{l:'Tổng cơ năng và nhiệt',u:'J',dec:2},vmax:{l:'Tốc độ ở đáy (không ma sát)',u:'m/s',dec:2}},
  show:['hh','v','Wt','Wd','W','Q'], rec:{cols:['t','hh','v','Wt','Wd','W','Q']},
  model:{ init(p){ return {t:0,x:-TL,v:0,Q:0,rest:false,hist:[[0,p.m*G9*p.h,0,0]]}; },
    step(st,p,dt){ if(st.rest||st.t>=60) return; const n=Math.max(1,Math.ceil(dt/0.002)); for(let i=0;i<n;i++) nlStep(st,p,dt/n); const H=st.hist, hh=KM.track(p.h,st.x), Wd=0.5*p.m*st.v*st.v; if(st.t-H[H.length-1][0]>=0.05){ H.push([st.t,p.m*G9*hh,Wd,st.Q]); if(H.length>1200) H.shift(); } },
    derived(st,p){ const hh=KM.track(p.h,st.x), Wt=p.m*G9*hh, Wd=0.5*p.m*st.v*st.v; return {valid:true,t:st.t,hh:hh,v:abs(st.v),Wt:Wt,Wd:Wd,W:Wt+Wd,Q:st.Q,E:Wt+Wd+st.Q,vmax:sqrt(2*G9*p.h)}; },
    done(st){ return st.rest||st.t>=60; } },
  views:{ secondName:'Biểu đồ năng lượng',
    macro(c,W,H,st,p,d,ctx){ const F=K.frame(c,W,H,{x0:-TL-0.3,x1:TL+0.3,y0:-0.2,y1:3.3},{m:24,grid:false,noTicks:true});
      c.fillStyle=p.mu>0?'rgba(173,140,100,.35)':'rgba(116,192,252,.25)'; c.beginPath(); c.moveTo(F.X(-TL),F.Y(-0.2)); for(let i=0;i<=120;i++){ const x=-TL+2*TL*i/120; c.lineTo(F.X(x),F.Y(KM.track(p.h,x))); } c.lineTo(F.X(TL),F.Y(-0.2)); c.fill();
      K.plot(c,F,x=>KM.track(p.h,x),-TL,TL,{c:K.ink(),w:2.5});
      K.seg(c,F.X(-TL),F.Y(p.h),F.X(TL),F.Y(p.h),K.mut(),1,[5,4]); K.txt(c,T('độ cao ban đầu'),F.X(TL)-4,F.Y(p.h)-9,{a:'right',s:10,c:K.mut()});
      const hh=KM.track(p.h,st.x), sl=2*p.h*st.x/(TL*TL), nx=-sl/sqrt(1+sl*sl), ny=1/sqrt(1+sl*sl), rr=10; K.dot(c,F.X(st.x)+nx*rr,F.Y(hh)-ny*rr,rr,'#E8590C',K.ink());
      if(!ctx.lv.thcs) K.txt(c,'v = '+ctx.f('v',d.v)+' · h = '+ctx.f('hh',d.hh),12,16,{s:12,w:700}); else K.txt(c,T(d.v<0.05&&d.hh>0.05?'Vật dừng lại ở điểm cao':'Vật đang chuyển động'),12,16,{s:12,w:700}); },
    second(c,W,H,st,p,d,ctx){ const E0=p.m*G9*p.h, cols=[K.col(1),K.col(3),K.col(2)], labs=[T('Thế năng'),T('Động năng'),T('Nhiệt (ma sát)')], vals=[d.Wt,d.Wd,d.Q];
      K.bars(c,W,H,vals,labs,{max:E0,cols:cols,fmt:ctx.lv.thcs?null:v=>vn(v,1)+' J',title:T('Năng lượng ban đầu = 100 % chiều cao cột')}); } },
  card:(p,d,lv,ctx)=>K.card([wS('Wt')+' = m · g · h; '+wS('Wđ')+' = ½ · m · v²','W = '+wS('Wt')+' + '+wS('Wđ')+' = '+ctx.f('W',d.W),esc(T('Không ma sát: W không đổi. Có ma sát: W giảm, phần giảm bằng nhiệt tỏa ra Q'))]),
  graph(st){ const H=st.hist; return {x0:0,x1:Math.max(3,H[H.length-1][0]),series:[{pts:H.map(q=>[q[0],q[1]]),color:K.col(1)},{pts:H.map(q=>[q[0],q[2]]),color:K.col(3)},{pts:H.map(q=>[q[0],q[3]]),color:K.col(2)},{pts:H.map(q=>[q[0],q[1]+q[2]]),color:K.ink(),dash:true,w:1.5}],xlab:T('Thời gian t (s)'),ylab:T('Năng lượng (J)'),legend:[[T('Thế năng'),K.col(1)],[T('Động năng'),K.col(3)],[T('Nhiệt'),K.col(2)],[T('Cơ năng'),K.ink()]]}; },
  explain(st,p,d,lv,ctx){ const L=[]; const down=st.v*st.x<0;
    L.push({t:d.hh<0.02?T('Ở đáy máng thế năng nhỏ nhất, động năng lớn nhất: vật chạy nhanh nhất.'):down?T('Vật đang đi xuống: thế năng giảm dần, chuyển hóa thành động năng nên vật chạy nhanh dần.'):abs(st.v)<0.05?T('Vật dừng tức thời ở điểm cao: động năng bằng 0, năng lượng nằm ở dạng thế năng.'):T('Vật đang đi lên: động năng giảm dần, chuyển hóa ngược lại thành thế năng.')});
    L.push({t:p.mu===0?T('Không có ma sát: cơ năng được bảo toàn nên vật luôn lên tới đúng độ cao ban đầu ở phía bên kia.'):T('Có ma sát: một phần cơ năng chuyển thành nhiệt (năng lượng hao phí) nên mỗi lần vật lên thấp hơn trước, cuối cùng dừng ở đáy; tổng cơ năng và nhiệt vẫn không đổi.')});
    if(!lv.thcs) L.push({t:T('Năng lượng ban đầu mgh = {E}; nếu không ma sát, tốc độ ở đáy v = √(2gh) = {v}.',{E:ctx.f('W',p.m*G9*p.h),v:ctx.f('vmax',d.vmax)})});
    return L; },
  poe:[{q:'Máng không có ma sát. Thả viên bi từ độ cao h ở một bên, bi lên tới độ cao nào ở bên kia?',opts:[['thap','Thấp hơn h'],['bang','Đúng bằng h'],['cao','Cao hơn h']],ans:'bang',need:2,why:'Không có ma sát, cơ năng được bảo toàn; ở điểm cao nhất bên kia động năng bằng 0 nên thế năng bằng thế năng ban đầu, tức là cùng độ cao h.',mis:'Bi nặng hơn sẽ lên cao hơn: thực ra độ cao đạt được không phụ thuộc khối lượng.'}],
  apply:{t:'Một tàu lượn (bỏ qua ma sát) bắt đầu từ đỉnh dốc. Bảng dưới là tốc độ ở chân dốc theo độ cao đỉnh, tính theo mô hình.',table:{cols:['Độ cao đỉnh (m)','Tốc độ ở chân dốc (m/s)','(km/h)'],rows:[5,10,20,40].map(h=>[h,vn(sqrt(2*G9*h),1),vn(sqrt(2*G9*h)*3.6,0)])},
    q:'Vì sao đỉnh dốc đầu tiên của tàu lượn luôn là đỉnh cao nhất?',opts:[['a','Cơ năng không thể tăng thêm: tàu không thể vượt đỉnh cao hơn độ cao ban đầu (thực tế còn mất năng lượng do ma sát)'],['b','Để tàu chạy chậm lại'],['c','Đỉnh đầu tiên cần nhiều động năng nhất']],ans:'a',
    why:'Tàu chỉ có năng lượng nhận được khi kéo lên đỉnh đầu; muốn lên tới một đỉnh, thế năng ở đó không được lớn hơn cơ năng ban đầu, trong khi ma sát làm cơ năng giảm dần.'},
  limits:['Vật coi là chất điểm trượt trên máng; bỏ qua sự lăn và sức cản không khí','Ma sát tính với áp lực bằng thành phần trọng lực vuông góc máng (bỏ qua phần do chuyển động cong)','g = 9,8 m/s²']
});

/* ================= 5. Định luật Ohm, điện trở của dây dẫn ================= */
const MAT={cu:{l:'Đồng',rho:1.7e-8,n:8.5e28,col:'#C8783C'},al:{l:'Nhôm',rho:2.8e-8,n:1.81e29,col:'#ADB5BD'},nicr:{l:'Nichrome',rho:1.1e-6,n:9e28,col:'#868E96'}};
KM.vd=(mat,I,S)=>I/(MAT[mat].n*1.602e-19*S*1e-6)*1000;   // tốc độ trôi (mm/s), I = Snve
KM.Rw=(mat,l,S)=>MAT[mat].rho*l/(S*1e-6);    // S tính bằng mm²
R({ id:'ly.dien.dinh-luat-ohm', time:'cont', tscale:1,
  q:'Vì sao dây đốt nóng của bàn là làm bằng nichrome mà dây điện trong nhà lại làm bằng đồng?',
  levels:[{k:'K8',l:'KHTN 8',thcs:true},{k:'K9',l:'KHTN 9'},{k:'VL11',l:'Vật lí 11'}],
  params:[{k:'U',l:'Hiệu điện thế',u:'V',min:0,max:12,step:0.5,def:6,dec:1},{k:'mat',l:'Vật liệu dây',opts:Object.keys(MAT).map(k=>[k,MAT[k].l]),def:'nicr'},{k:'l',l:'Chiều dài dây',u:'m',min:0.5,max:5,step:0.5,def:1,dec:1},{k:'S',l:'Tiết diện dây',u:'mm²',min:0.1,max:1,step:0.1,def:0.5,dec:1}],
  qty:{U:{l:'Hiệu điện thế U',u:'V',dec:1},Rw:{l:'Điện trở R',u:'Ω',dec:3},I:{l:'Cường độ dòng điện I',u:'A',dec:2},P:{l:'Công suất tỏa nhiệt P',u:'W',dec:1},vd:{l:'Tốc độ trôi của electron',u:'mm/s',dec:3},l:{l:'Chiều dài',u:'m',dec:1},S:{l:'Tiết diện',u:'mm²',dec:1}},
  show:['U','Rw','I','P','vd'], rec:{cols:['U','l','S','Rw','I']}, sweep:{k:'U',vals:[0,2,4,6,8,10,12],l:'Quét hiệu điện thế 0 – 12 V'},
  keepState(){ },
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t+=dt; },
    derived(st,p){ const Rw=KM.Rw(p.mat,p.l,p.S), I=p.U/Rw; return {valid:true,Rw:Rw,I:I,P:p.U*I,vd:KM.vd(p.mat,I,p.S),hot:I>20}; } },
  views:{ secondName:'Electron tự do trong dây (vi mô)',
    macro(c,W,H,st,p,d,ctx){ const y=H*0.52, x0=40, x1=W-40, th=6+p.S*12, glow=Math.min(1,d.P/80);
      c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(x0,y); c.lineTo(x0,30); c.lineTo(W/2-20,30); c.moveTo(W/2+20,30); c.lineTo(x1,30); c.lineTo(x1,y); c.stroke();
      c.lineWidth=3; K.seg(c,W/2-20,18,W/2-20,42,K.ink(),3); K.seg(c,W/2+20,22,W/2+20,38,K.ink(),5); K.txt(c,'+',W/2-32,14,{s:13,w:700,c:'#E03131'}); K.txt(c,'−',W/2+26,14,{s:13,w:700}); K.txt(c,ctx.f('U',p.U),W/2,54,{a:'center',s:11,w:600});
      const wl=(x1-x0)*Math.min(1,0.35+p.l/8); const wx=(x0+x1)/2-wl/2; K.seg(c,x0,y,wx,y,K.ink(),2); K.seg(c,wx+wl,y,x1,y,K.ink(),2);
      c.fillStyle=MAT[p.mat].col; K.rr(c,wx,y-th/2,wl,th,th/2); c.fill(); if(glow>0.05){ c.fillStyle='rgba(255,90,40,'+(0.7*glow)+')'; K.rr(c,wx,y-th/2,wl,th,th/2); c.fill(); }
      K.txt(c,T(MAT[p.mat].l)+' · '+ctx.f('l',p.l)+' · '+ctx.f('S',p.S),(x0+x1)/2,y+th/2+16,{a:'center',s:11,c:K.mut()});
      c.fillStyle=K.panel(); K.rr(c,W/2-52,H-46,104,30,6); c.fill(); c.strokeStyle=K.line(); c.stroke(); K.txt(c,'I = '+ctx.f('I',d.I),W/2,H-31,{a:'center',s:13,w:700,c:K.col(1)});
      if(d.hot) K.txt(c,T('Dòng điện rất lớn: dây nóng đỏ, nguồn có thể hỏng'),W/2,y-th/2-14,{a:'center',s:11,w:700,c:K.col(2)}); },
    second(c,W,H,st,p,d){ const rows=4, cols=11, gx=(W-30)/cols, y0=W<430?58:36, gy=(H-y0-14)/rows, r=K.rng(4), vd=Math.min(60,d.I*12/p.S)*0.6, sh=(st.t*vd)%gx;
      for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){ const x=20+i*gx+gx/2, y=y0+j*gy+gy/2; K.dot(c,x+1.5*sin(st.t*20+i+j),y+1.5*cos(st.t*17+i*j),8,'rgba(173,181,189,.7)'); K.txt(c,'+',x,y,{a:'center',s:10,w:700,c:K.ink()}); }
      for(let i=0;i<30;i++){ const bx=r()*(W-30), by=y0-4+r()*(H-y0-12), x=20+((bx-sh+(W-30)*4+3*sin(st.t*13+i))%(W-30)); K.dot(c,x,by+2*cos(st.t*11+i),3.2,K.col(1)); }
      K.wtxt(c,T('Ion dương ở nút mạng dao động; electron tự do trôi ngược chiều dòng điện, va chạm với ion nên bị cản trở'),12,12,W-24,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card(['I = U / R; I = S · n · v · e','R = ρ · l / S; ρ<sub>'+esc(T(MAT[p.mat].l).toLowerCase())+'</sub> = '+vn(MAT[p.mat].rho*1e8,1)+' · 10⁻⁸ Ω·m','R = '+ctx.f('Rw',d.Rw)+'; P = U · I = '+ctx.f('P',d.P)]),
  graph(st,p,recs){ const Rw=KM.Rw(p.mat,p.l,p.S), mx=12/Rw, pts=recs.filter(r=>r.U!=null&&r.I!=null).map(r=>[r.U,r.I]); return {x0:0,x1:12,y0:0,y1:Math.max(mx,...pts.map(q=>q[1]),0.1)*1.05,series:[{pts:[[0,0],[12,mx]],w:2},{pts:pts,type:'dot',r:4,color:K.col(2)}],xlab:T('Hiệu điện thế U (V)'),ylab:T('Cường độ dòng điện I (A)'),legend:[[T('Đường đặc trưng I – U'),K.col(1)],[T('Các lần ghi'),K.col(2)]]}; },
  explain(st,p,d,lv,ctx){ const L=[];
    if(lv.thcs) return [{t:p.U===0?T('Chưa có hiệu điện thế: các electron tự do trong dây kim loại chuyển động hỗn loạn, chưa có dòng điện.'):T('Có hiệu điện thế: các electron tự do dịch chuyển có hướng dọc theo dây – đó là dòng điện.')},{t:T('Dòng điện là dòng chuyển dời có hướng của các hạt mang điện; trong kim loại, hạt mang điện là electron tự do.')}];
    L.push({t:p.U===0?T('Chưa có hiệu điện thế: electron tự do chuyển động hỗn loạn, không có dòng điện.'):T('Cường độ dòng điện tỉ lệ thuận với hiệu điện thế (định luật Ohm): I = U / R = {I}. Đường đặc trưng I – U là đường thẳng qua gốc tọa độ.',{I:ctx.f('I',d.I)})});
    L.push({t:T('Điện trở R = {R} tỉ lệ thuận với chiều dài, tỉ lệ nghịch với tiết diện dây và phụ thuộc vật liệu: electron va chạm với các ion của mạng tinh thể kim loại nên bị cản trở.',{R:ctx.f('Rw',d.Rw)})});
    L.push({t:T({cu:'Đồng có điện trở suất rất nhỏ nên dây đồng dẫn điện tốt, ít tỏa nhiệt: dùng làm dây dẫn điện.',al:'Nhôm có điện trở suất nhỏ, nhẹ và rẻ: dùng làm dây tải điện đường dài.',nicr:'Nichrome có điện trở suất lớn gấp khoảng 65 lần đồng nên dây nichrome tỏa nhiều nhiệt: dùng làm dây đốt nóng của bàn là, bếp điện.'}[p.mat])});
    if(lv.k==='VL11'&&p.U>0) L.push({t:T('Từ I = Snve: tốc độ trôi của electron chỉ khoảng {v} – rất chậm; đèn vẫn sáng ngay khi đóng mạch vì điện trường lan truyền dọc dây gần như tức thời, mọi electron trong dây cùng bắt đầu dịch chuyển.',{v:ctx.f('vd',d.vd)})});
    return L; },
  poe:[{q:'Tăng hiệu điện thế giữa hai đầu dây dẫn lên gấp đôi thì cường độ dòng điện qua dây thế nào?',opts:[['x2','Tăng gấp đôi'],['same','Không đổi'],['x05','Giảm một nửa']],ans:'x2',need:2,why:'Điện trở của dây không đổi nên I = U / R tăng gấp đôi khi U tăng gấp đôi.',mis:'Hiệu điện thế lớn làm điện trở tăng theo nên dòng điện không đổi.'}],
  apply:{t:'Bảng dưới là điện trở của dây dài 10 m, tiết diện 1,5 mm² làm bằng các vật liệu khác nhau (tính theo mô hình).',table:{cols:['Vật liệu','Điện trở suất (Ω·m)','Điện trở dây (Ω)'],rows:Object.keys(MAT).map(k=>[MAT[k].l,vn(MAT[k].rho*1e8,1)+' · 10⁻⁸',vn(MAT[k].rho*10/1.5e-6,3)])},
    q:'Muốn dây điện trong nhà ít nóng và ít hao phí điện năng, nên chọn dây thế nào?',opts:[['a','Dây đồng, tiết diện đủ lớn'],['b','Dây nichrome thật mảnh'],['c','Dây càng dài càng tốt']],ans:'a',
    why:'Điện trở nhỏ thì nhiệt tỏa ra trên dây nhỏ: chọn vật liệu có điện trở suất nhỏ (đồng) và tiết diện lớn.'},
  limits:['Nhiệt độ dây coi như không đổi (thực tế điện trở kim loại tăng khi nóng lên)','Nguồn lí tưởng, bỏ qua điện trở dây nối','Electron vẽ trôi đã phóng đại; tốc độ trôi thật cỡ vài phần mười milimét mỗi giây','Mật độ electron tự do của nichrome lấy gần đúng 9 · 10²⁸ m⁻³']
});

/* ================= 6. Tốc độ phản ứng ================= */
const RX={ caco3:{l:'CaCO₃ (đá vôi) + dung dịch HCl',gas:'CO₂',Ea:45000,k298:Math.LN2/60},
  h2o2:{l:'Phân hủy dung dịch H₂O₂',gas:'O₂',Ea:75000,k298:1e-5} };
KM.kRx=(p)=>{ const r=RX[p.rx], Tk=p.T+273; let Ea=r.Ea, k=r.k298; if(p.rx==='h2o2'&&p.xt==='mno2'){ k*=exp(17000/(RG*298)); Ea-=17000; } if(p.rx==='caco3'&&p.dg==='bot') k*=6; return k*exp(-Ea/RG*(1/Tk-1/298)); };
KM.gasV=(C0,k,t)=>C0*(1-exp(-k*t))/2*0.05*24790;   // mL khí ở 25 °C, 50 mL dung dịch
R({ id:'hoa.ts.toc-do-phan-ung', time:'cont', tscale:10,
  q:'Làm thế nào để phản ứng xảy ra nhanh hơn? Vì sao thức ăn để trong tủ lạnh lâu hỏng?',
  levels:[{k:'K8',l:'KHTN 8',thcs:true},{k:'H10',l:'Hóa học 10'},{k:'CD101',l:'Chuyên đề Hóa học 10.1'}],
  params:[{k:'rx',l:'Phản ứng',opts:Object.keys(RX).map(k=>[k,RX[k].l]),def:'caco3'},{k:'C',l:'Nồng độ dung dịch',u:'mol/L',min:0.2,max:2,step:0.1,def:1,dec:1},{k:'T',l:'Nhiệt độ',u:'°C',min:10,max:60,step:5,def:25,dec:0},
    {k:'dg',l:'Dạng đá vôi',opts:[['vien','Viên'],['bot','Bột (cùng khối lượng)']],def:'vien',hide:p=>p.rx!=='caco3'},{k:'xt',l:'Chất xúc tác',opts:[['khong','Không'],['mno2','Có MnO₂']],def:'khong',hide:p=>p.rx!=='h2o2'}],
  qty:{t:{l:'Thời gian',u:'s',dec:0},Vg:{l:'Thể tích khí thu được',u:'mL',dec:1},v0:{l:'Tốc độ thoát khí ban đầu',u:'mL/s',dec:3},th:{l:'Thời gian phản ứng được một nửa',u:'s',dec:0},C:{l:'Nồng độ',u:'mol/L',dec:1},T:{l:'Nhiệt độ',u:'°C',dec:0},kr:{l:'So với 25 °C cùng điều kiện',u:'lần',dec:2},gam:{l:'Hệ số nhiệt độ Van’t Hoff γ',dec:2},vtb:{l:'Tốc độ trung bình từ lúc đầu',u:'mL/s',dec:3}},
  show:['t','Vg','vtb','v0','gam'], rec:{cols:['C','T','v0','th','gam']}, sweep:{k:'T',vals:[15,25,35,45,55],l:'Quét nhiệt độ 15 – 55 °C'},
  model:{ init(p){ return {t:0,hist:[[0,0]]}; }, step(st,p,dt){ st.t=Math.min(600,st.t+dt); const H=st.hist; if(st.t-H[H.length-1][0]>=2) H.push([st.t,KM.gasV(p.C,KM.kRx(p),st.t)]); },
    derived(st,p){ const k=KM.kRx(p), q=Object.assign({},p,{T:25}); return {valid:true,t:st.t,k:k,Vg:KM.gasV(p.C,k,st.t),v0:p.C*k*0.05/2*24790,th:Math.LN2/k,kr:k/KM.kRx(q),gam:KM.kRx(Object.assign({},p,{T:p.T+10}))/k,vtb:st.t>0?KM.gasV(p.C,k,st.t)/st.t:null,Vmax:KM.gasV(p.C,k,1e9)}; },
    done(st){ return st.t>=600; } },
  views:{ secondName:'Mô hình hạt (dùng để giải thích)',
    macro(c,W,H,st,p,d,ctx){ const fx=W*0.26, fy=H-30, fw=Math.min(70,W*0.14); c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(fx-12,46); c.lineTo(fx-12,86); c.lineTo(fx-fw,fy); c.lineTo(fx+fw,fy); c.lineTo(fx+12,86); c.lineTo(fx+12,46); c.stroke();
      c.fillStyle='rgba(116,192,252,'+(0.15+0.15*p.C)+')'; c.beginPath(); c.moveTo(fx-fw*0.75,fy-40); c.lineTo(fx-fw,fy-1); c.lineTo(fx+fw,fy-1); c.lineTo(fx+fw*0.75,fy-40); c.fill();
      const frac=1-exp(-d.k*st.t), r=K.rng(2);
      if(p.rx==='caco3'){ const left=1-frac*0.25; if(p.dg==='bot'){ for(let i=0;i<Math.round(60*left);i++) K.dot(c,fx-fw*0.8+r()*fw*1.6,fy-3-r()*5,1.8,'#E9ECEF',K.mut()); } else { for(let i=0;i<3;i++){ c.fillStyle='#E9ECEF'; c.strokeStyle=K.mut(); K.rr(c,fx-30+i*20,fy-14*left-2,16*left,14*left,3); c.fill(); c.stroke(); } } }
      else if(p.xt==='mno2') for(let i=0;i<20;i++) K.dot(c,fx-fw*0.7+r()*fw*1.4,fy-3-r()*4,2,'#343A40');
      const rate=d.k*exp(-d.k*st.t); for(let i=0;i<Math.min(40,Math.round(rate*p.C*900));i++){ const x=fx-fw*0.6+((i*29)%Math.round(fw*1.2)), y=fy-((st.t*25+i*13)%Math.max(30,(fy-60))); K.dot(c,x,y,2.4,'rgba(255,255,255,.9)','#74C0FC'); }
      K.seg(c,fx,46,fx,30,K.ink(),2); K.seg(c,fx,30,W*0.6,30,K.ink(),2); const sx=W*0.6, sh=H-90, vmx=Math.max(50,KM.gasV(2,1,1e9)); c.strokeStyle=K.ink(); c.strokeRect(sx,40,46,sh); const fl=Math.min(1,d.Vg/vmx); c.fillStyle='rgba(173,181,189,.5)'; c.fillRect(sx+1,40,44,sh*fl);
      for(let i=0;i<=5;i++){ const y=40+sh*i/5; K.seg(c,sx+46,y,sx+52,y,K.mut(),1); K.txt(c,vn(vmx*i/5,0),sx+55,y,{s:9,c:K.mut()}); } K.txt(c,T('Ống đong úp ngược thu khí')+' '+RX[p.rx].gas+' (mL)',sx-10,24,{s:10,c:K.mut()});
      if(!ctx.lv.thcs) K.txt(c,'V = '+ctx.f('Vg',d.Vg),sx+23,H-24,{a:'center',s:12,w:700}); },
    second(c,W,H,st,p,d){ const r=K.rng(8), N=Math.round(10+p.C*22), sp=sqrt((p.T+273)/298), tt=st.t*0.6, Ea=p.rx==='h2o2'&&p.xt==='mno2'?0.5:p.rx==='h2o2'?0.85:0.7, hot=exp(-Ea*6*(298/(p.T+273)));
      for(let i=0;i<N;i++){ const x=14+((r()*(W-28)+tt*40*sp*(r()-0.5)+W*10)%(W-28)), y=26+((r()*(H-40)+tt*30*sp*(r()-0.5)+H*10)%(H-40)), eff=r()<hot*4; K.dot(c,x,y,6,eff?'#F59F00':K.col(1)); if(eff){ c.strokeStyle='#F59F00'; c.lineWidth=1.5; c.beginPath(); c.arc(x,y,10,0,7); c.stroke(); } }
      K.txt(c,T('Hạt màu cam: hạt có đủ năng lượng để phản ứng'),12,12,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Tốc độ trung bình'))+' = '+esc(T('lượng chất thay đổi / thời gian'))+' = '+ctx.f('vtb',d.vtb)].concat(lv.k==='K8'?[]:['γ = v<sub>(t + 10)</sub> / v<sub>t</sub> = '+ctx.f('gam',d.gam)+' ('+esc(T('hệ số nhiệt độ Van’t Hoff'))+')'],lv.k==='CD101'?['k = A · e<sup>−Ea / RT</sup> ('+esc(T('phương trình Arrhenius'))+')']:[])),
  graph(st,p,recs){ const H=st.hist; return {x0:0,x1:600,y0:0,y1:Math.max(10,d0(p))*1.05,series:[{pts:H,w:2.2}],xlab:T('Thời gian t (s)'),ylab:T('Thể tích khí (mL)')}; },
  explain(st,p,d,lv,ctx){ const L=[], th=lv.thcs;
    if(th) L.push({t:T('Nồng độ dung dịch càng lớn, nhiệt độ càng cao, chất rắn càng được chia nhỏ thì phản ứng xảy ra càng nhanh: khí thoát ra nhanh hơn.')});
    else L.push({t:p.C>=1.5?T('Nồng độ lớn: trong cùng thể tích có nhiều hạt hơn nên số va chạm mỗi giây nhiều hơn, phản ứng nhanh hơn.'):p.C<=0.5?T('Nồng độ nhỏ: ít hạt trong cùng thể tích, ít va chạm nên phản ứng chậm.'):T('Tăng nồng độ dung dịch thì số va chạm giữa các hạt tăng nên phản ứng nhanh hơn.')});
    if(th) L.push({t:p.T>25?T('Nhiệt độ cao hơn: phản ứng nhanh hơn so với ở 25 °C.'):p.T<25?T('Nhiệt độ thấp hơn: phản ứng chậm lại – vì vậy thực phẩm để trong tủ lạnh lâu hỏng.'):T('Ở 25 °C. Đun nóng thì phản ứng nhanh hơn, làm lạnh thì chậm lại.')});
    else L.push({t:p.T===25?T('Nhiệt độ 25 °C: đây là mốc so sánh. Hệ số nhiệt độ Van’t Hoff γ = {g}: cứ tăng 10 °C thì tốc độ tăng khoảng {g} lần.',{g:ctx.f('gam',d.gam)}):T('Nhiệt độ {t}: tốc độ gấp {k} lần ở 25 °C. Hệ số nhiệt độ Van’t Hoff γ = {g}: cứ tăng 10 °C thì tốc độ tăng khoảng {g} lần.',{t:ctx.f('T',p.T),k:ctx.n('kr',d.kr),g:ctx.f('gam',d.gam)})});
    if(lv.k==='CD101') L.push({t:T('Năng lượng hoạt hóa là năng lượng tối thiểu để phản ứng xảy ra; tăng nhiệt độ làm tăng mạnh số hạt có đủ năng lượng này nên k tăng theo hàm mũ (phương trình Arrhenius).')});
    if(p.rx==='caco3') L.push({t:p.dg==='bot'?T('Đá vôi dạng bột có diện tích bề mặt tiếp xúc lớn hơn nhiều so với dạng viên nên phản ứng nhanh hơn (khoảng 6 lần trong mô hình).'):T('Đá vôi dạng viên: chỉ phần bề mặt viên đá tiếp xúc với acid. Nghiền thành bột thì diện tích tiếp xúc tăng, phản ứng nhanh hơn.')});
    else L.push({t:p.xt==='mno2'?(lv.k==='CD101'?T('MnO₂ là chất xúc tác: làm giảm năng lượng hoạt hóa nên phản ứng nhanh hơn khoảng 1 000 lần; sau phản ứng MnO₂ vẫn còn nguyên.'):T('MnO₂ là chất xúc tác: làm phản ứng nhanh hơn khoảng 1 000 lần và sau phản ứng vẫn còn nguyên.')):T('Không có xúc tác, H₂O₂ phân hủy rất chậm (gần như không thấy bọt khí). Thêm MnO₂ để thấy tác dụng của chất xúc tác.')});
    return L; },
  poe:[{q:'Dùng đá vôi dạng bột thay cho dạng viên (cùng khối lượng, cùng dung dịch HCl). Khí CO₂ thoát ra thế nào?',opts:[['nhanh','Nhanh hơn'],['cham','Chậm hơn'],['nhu','Như nhau']],ans:'nhanh',need:2,why:'Dạng bột có diện tích bề mặt tiếp xúc với acid lớn hơn nên phản ứng nhanh hơn; tổng lượng khí như nhau nếu acid hết trước.',mis:'Cùng khối lượng đá vôi thì tốc độ như nhau.'}],
  apply:{t:'Tốc độ hỏng của thực phẩm (phản ứng có năng lượng hoạt hóa khoảng 50 kJ/mol) theo mô hình, so với ở 30 °C.',table:{cols:['Nhiệt độ (°C)','Tốc độ so với 30 °C'],rows:[30,20,10,4,-18].map(t=>[t,vn(exp(-50000/RG*(1/(t+273)-1/303)),3)])},
    q:'Theo bảng, thực phẩm để ngăn mát tủ lạnh (4 °C) hỏng chậm hơn khoảng bao nhiêu lần so với để ngoài trời 30 °C?',opts:[['a','Khoảng 6,5 lần'],['b','Khoảng 2 lần'],['c','Khoảng 100 lần']],ans:'a',
    why:'Ở 4 °C tốc độ chỉ bằng khoảng 0,155 lần ở 30 °C, tức là chậm hơn khoảng 6,5 lần.'},
  limits:['Đá vôi coi là dư; khí đo ở 25 °C, 1 bar (24,79 L/mol)','Phản ứng coi là bậc một theo nồng độ dung dịch; hằng số tốc độ chọn để thấy rõ trong vài phút','Bỏ qua khí tan trong nước và nhiệt tỏa ra làm nóng dung dịch','Hình các hạt va chạm là mô hình dùng để giải thích, không phải nội dung yêu cầu cần đạt']
});
function d0(p){ return KM.gasV(p.C,1,1e9); }

/* ================= 7. Định luật bảo toàn khối lượng ================= */
const BT={ ba:{l:'BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl',x:'BaCl₂',mx:208.2,gas:0,pre:'Dung dịch BaCl₂ và dung dịch Na₂SO₄',el:['Ba','Cl','Na','S','O']},
  ca:{l:'CaCO₃ + 2HCl → CaCl₂ + CO₂↑ + H₂O',x:'CaCO₃',mx:100.09,gas:-44.01,pre:'Đá vôi và dung dịch HCl (dư)',el:['Ca','C','O','H','Cl']},
  mg:{l:'2Mg + O₂ → 2MgO',x:'Mg',mx:24.31,gas:16.0,pre:'Dải magnesium đốt trong không khí',el:['Mg','O']} };
/* khối lượng (g) trên cân theo tiến độ ξ (0 – 1); bình kín: không đổi */
KM.btMass=(rx,x,kin,xi)=>{ const B=BT[rx], base=rx==='mg'?30+x:rx==='ba'?80+100+x*(1+142.04/208.2):80+60+x; return kin?base:base+xi*x/B.mx*B.gas; };
KM.btProd=(rx,x)=>rx==='ba'?x/208.2*233.39:rx==='ca'?x/100.09*44.01:x/24.31*40.30;
const ATOMS={ba:[['Ba',1],['Cl',2],['Na',2],['S',1],['O',4]],ca:[['Ca',1],['C',1],['O',3],['H',2],['Cl',2]],mg:[['Mg',2],['O',2]]};
R({ id:'hoa.pu.bao-toan-khoi-luong', time:'cont', tscale:1,
  q:'Đốt một dải magnesium trên đĩa cân thì số chỉ của cân tăng hay giảm? Khối lượng có “mất đi” trong phản ứng không?',
  levels:[{k:'K8',l:'KHTN 8'}],
  params:[{k:'rx',l:'Phản ứng',opts:Object.keys(BT).map(k=>[k,BT[k].l]),def:'ca',reset:true},{k:'b',l:'Bình chứa',opts:[['ho','Để hở'],['kin','Bình kín (có bóng thu khí)']],def:'ho',reset:true},{k:'x',l:'Khối lượng chất đem phản ứng',u:'g',min:0.5,max:5,step:0.5,def:2,dec:1,reset:true}],
  qty:{m0:{l:'Số chỉ của cân lúc đầu',u:'g',dec:2},m:{l:'Số chỉ của cân lúc này',u:'g',dec:2},dm:{l:'Thay đổi số chỉ',u:'g',dec:2},xi:{l:'Mức độ phản ứng',u:'%',dec:0},pr:{l:'Khối lượng sản phẩm đáng chú ý',u:'g',dec:3}},
  show:['m0','m','dm','xi'], rec:{cols:['x','m0','m','dm']},
  model:{ init(){ return {t:0,xi:0}; }, step(st,p,dt){ st.t+=dt; st.xi=Math.min(1,st.xi+dt/4); }, done(st){ return st.xi>=1; },
    derived(st,p){ const kin=p.b==='kin', m0=KM.btMass(p.rx,p.x,kin,0), m=KM.btMass(p.rx,p.x,kin,st.xi); return {valid:true,m0:m0,m:m,dm:m-m0,xi:st.xi*100,pr:KM.btProd(p.rx,p.x)*st.xi}; } },
  views:{ secondName:'Đếm nguyên tử trước và sau phản ứng',
    macro(c,W,H,st,p,d,ctx){ const cx=W/2, by=H-34; c.fillStyle=K.mut(); K.rr(c,cx-110,by,220,16,4); c.fill(); c.fillStyle=K.panel(); K.rr(c,cx-70,by+20,140,26,5); c.fill(); c.strokeStyle=K.line(); c.stroke();
      K.txt(c,vn(d.m,2)+' g',cx,by+33,{a:'center',s:15,w:700,c:K.col(3)});
      const kin=p.b==='kin', xi=st.xi;
      if(p.rx==='mg'){ c.fillStyle='#CED4DA'; c.beginPath(); c.ellipse(cx,by-8,60,12,0,0,7); c.fill(); c.strokeStyle=K.ink(); c.stroke(); const L=80*(1-xi); c.fillStyle='#ADB5BD'; c.fillRect(cx-40,by-14,L,4); c.fillStyle='#F8F9FA'; c.fillRect(cx-40+L,by-15,80-L,6);
        if(xi>0&&xi<1){ const fx=cx-40+L, rs=K.rng(Math.floor(st.t*12)+1); for(let i=0;i<10;i++) K.dot(c,fx+(rs()-0.5)*14,by-20-rs()*16,2.5+rs()*3,'rgba(255,255,255,.95)','#FFD43B'); }
        if(kin){ c.strokeStyle=K.ink(); c.lineWidth=1.5; c.beginPath(); c.ellipse(cx,by-70,80,70,0,PI,2*PI); c.stroke(); K.seg(c,cx-80,by-70,cx-80,by-6,K.ink(),1.5); K.seg(c,cx+80,by-70,cx+80,by-6,K.ink(),1.5); } }
      else { const bw=70, bh=90, bx=cx-bw/2, top=by-bh; c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(bx,top); c.lineTo(bx,by); c.lineTo(bx+bw,by); c.lineTo(bx+bw,top); c.stroke();
        c.fillStyle=p.rx==='ba'?'rgba(116,192,252,'+(0.3+0.2*xi)+')':'rgba(116,192,252,.3)'; c.fillRect(bx+2,top+30,bw-4,bh-32);
        if(p.rx==='ba') for(let i=0;i<Math.round(40*xi);i++) K.dot(c,bx+6+((i*13)%(bw-12)),by-4-((i*7)%Math.max(4,22*xi)),2,'#F8F9FA',K.mut());
        if(p.rx==='ca'){ const s=16*(1-0.85*xi); c.fillStyle='#E9ECEF'; c.strokeStyle=K.mut(); K.rr(c,cx-s/2,by-s-2,s,s,3); c.fill(); c.stroke(); if(xi<1) for(let i=0;i<12;i++){ const y=by-10-((st.t*50+i*11)%(bh-30)); K.dot(c,cx-14+((i*7)%28),y,2.2,'rgba(255,255,255,.9)','#74C0FC'); }
          if(kin){ const bs=10+30*xi; c.fillStyle='rgba(250,82,82,.55)'; c.beginPath(); c.ellipse(cx,top-bs*0.9,bs*0.8,bs,0,0,7); c.fill(); c.strokeStyle=K.ink(); c.stroke(); }
          else if(xi>0&&xi<1) for(let i=0;i<6;i++){ c.strokeStyle='rgba(134,142,150,.5)'; c.lineWidth=2; c.beginPath(); const x=cx-15+i*6; c.moveTo(x,top); c.bezierCurveTo(x+8*sin(st.t*4+i),top-15,x-8,top-30,x,top-45); c.stroke(); } }
        if(kin&&p.rx==='ba'){ c.fillStyle=K.ink(); c.fillRect(bx-4,top-6,bw+8,6); } }
      K.txt(c,T(BT[p.rx].pre)+' · '+T(kin?'bình kín':'để hở'),12,16,{s:11,c:K.mut()}); K.txt(c,BT[p.rx].l,12,34,{s:12,w:700}); },
    second(c,W,H,st,p){ const A=ATOMS[p.rx], cw=(W-30)/A.length, xi=st.xi; K.wtxt(c,T('Số nguyên tử mỗi nguyên tố (theo phương trình)'),12,12,W-24,{s:11,c:K.mut()});
      A.forEach((a,i)=>{ const x=20+i*cw+cw/2; K.txt(c,a[0],x,34,{a:'center',s:13,w:700}); K.txt(c,T('trước')+': '+a[1],x,56,{a:'center',s:11}); K.txt(c,T('sau')+': '+a[1],x,74,{a:'center',s:11,c:K.col(3)});
        for(let j=0;j<a[1];j++) K.dot(c,x-12+(j%4)*8,96+Math.floor(j/4)*9+4*xi*(j%2),3.5,K.col(1+i%5)); });
      K.wtxt(c,T('Liên kết giữa các nguyên tử thay đổi, số nguyên tử mỗi nguyên tố giữ nguyên'),12,H-12,W-24,{s:10,c:K.mut(),up:true}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Tổng khối lượng các chất phản ứng = tổng khối lượng các sản phẩm')),p.rx==='ca'?'m<sub>CaCO₃</sub> + m<sub>HCl</sub> = m<sub>CaCl₂</sub> + m<sub>CO₂</sub> + m<sub>H₂O</sub>':p.rx==='mg'?'m<sub>Mg</sub> + m<sub>O₂</sub> = m<sub>MgO</sub>':'m<sub>BaCl₂</sub> + m<sub>Na₂SO₄</sub> = m<sub>BaSO₄</sub> + m<sub>NaCl</sub>']),
  explain(st,p,d,lv,ctx){ const L=[], kin=p.b==='kin';
    if(st.xi<=0) return [{t:T('Chưa cho các chất phản ứng: số chỉ của cân là tổng khối lượng các chất ban đầu (kể cả dụng cụ). Bấm Chạy để phản ứng xảy ra.')},{t:T('Trong phản ứng hóa học chỉ có liên kết giữa các nguyên tử thay đổi; số nguyên tử của mỗi nguyên tố giữ nguyên nên tổng khối lượng các chất được bảo toàn.')}];
    if(p.rx==='ba') L.push({t:T('Kết tủa trắng BaSO₄ tạo thành nhưng không có chất khí thoát ra hay đi vào, nên dù để hở hay đậy kín số chỉ của cân vẫn không đổi.')});
    if(p.rx==='ca') L.push({t:kin?T('Bình kín: khí CO₂ sinh ra bị giữ lại trong bóng nên số chỉ của cân không đổi – khối lượng được bảo toàn.'):T('Để hở: khí CO₂ ({g}) bay ra ngoài nên số chỉ của cân giảm, nhưng khối lượng không mất đi – nó nằm trong khí đã thoát ra.',{g:ctx.f('pr',d.pr)})});
    if(p.rx==='mg') L.push({t:kin?T('Trong bình kín chứa không khí, oxygen phản ứng với magnesium đã có sẵn trong bình nên số chỉ của cân không đổi.'):T('Đốt ngoài không khí: magnesium kết hợp với oxygen của không khí tạo MgO, nên khối lượng chất rắn tăng thêm đúng bằng khối lượng oxygen đã phản ứng ({g}).',{g:ctx.f('dm',d.dm)})});
    L.push({t:T('Trong phản ứng hóa học chỉ có liên kết giữa các nguyên tử thay đổi; số nguyên tử của mỗi nguyên tố giữ nguyên nên tổng khối lượng các chất được bảo toàn.')});
    return L; },
  poe:[{q:'Đốt cháy hoàn toàn một dải magnesium đặt trên đĩa cân để hở. Số chỉ của cân sau phản ứng thế nào?',opts:[['tang','Tăng'],['giam','Giảm'],['same','Không đổi']],ans:'tang',need:1,why:'Magnesium kết hợp với oxygen trong không khí tạo thành magnesium oxide; khối lượng MgO bằng khối lượng Mg cộng khối lượng oxygen đã phản ứng nên số chỉ tăng.',mis:'Đốt cháy làm chất “cháy mất” nên khối lượng giảm.'}],
  apply:{t:'Đốt 2,4 g magnesium ngoài không khí, thu được 4,0 g magnesium oxide.',table:{cols:['Chất','Khối lượng (g)'],rows:[['Mg','2,4'],['O₂','?'],['MgO','4,0']]},
    q:'Khối lượng oxygen đã phản ứng là bao nhiêu?',opts:[['a','1,6 g'],['b','6,4 g'],['c','4,0 g']],ans:'a',
    why:'Theo định luật bảo toàn khối lượng: m(O₂) = m(MgO) − m(Mg) = 4,0 − 2,4 = 1,6 g.'},
  limits:['Khối lượng cốc, dung dịch, chén nung là giá trị chọn sẵn','Bỏ qua lượng nước bay hơi và lực đẩy của không khí lên bóng thu khí','Phản ứng coi là xảy ra hoàn toàn trong 4 giây']
});

MPS2.KM=KM;
MPS2.X=Object.assign(MPS2.X||{},{PHN,TL,MAT,RX,BT});
})();
