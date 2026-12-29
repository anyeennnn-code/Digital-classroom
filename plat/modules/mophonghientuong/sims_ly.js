/* ===== Mô phỏng viết mới, đợt 1b – Vật lí (10 mục). Hằng số theo SGK: e = 1,6·10⁻¹⁹ C, mₑ = 9,1·10⁻³¹ kg, k = 9·10⁹ N·m²/C². Ca vàng: tests/t_gd6b.js. */
(function(){
if(!window.MPS2||!window.MPK) return;
const vn=MPS2.vn, K=MPK, T=K.T, PI=Math.PI, D2R=PI/180, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs;
const R=o=>MPS2.reg(o);
const E=(v,d)=>{ if(v===0) return '0'; const e=Math.floor(Math.log10(abs(v))), m=v/Math.pow(10,e); return vn(m,d==null?2:d)+'·10'+String(e).replace('-','⁻').replace(/\d/g,x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[x]); };
const QE=1.6e-19, ME=9.1e-31, KC=9e9, MU0=4*PI*1e-7, KB=1.38e-23;

/* 1. Sóng dừng trên dây */
const sd=p=>{ const lam=p.v/p.f, n=2*p.L/lam, nr=Math.round(n), res=nr>=1&&abs(n-nr)<0.04; return {lam,n,nr,res,f1:p.v/(2*p.L)}; };
R({ id:'ly.song.song-dung', time:'cont', tscale:0.02, q:'Vì sao dây đàn chỉ rung mạnh ở một số tần số nhất định?',
  params:[{k:'L',l:'Chiều dài dây',u:'m',min:0.4,max:2,step:0.05,def:1.2,dec:2},{k:'v',l:'Tốc độ truyền sóng trên dây',u:'m/s',min:4,max:24,step:1,def:12,dec:0},{k:'f',l:'Tần số máy phát',u:'Hz',min:1,max:60,step:0.5,def:15,dec:1}],
  qty:{lam:{l:'Bước sóng λ',u:'m',dec:3},n:{l:'Số bó sóng 2L/λ (mở rộng)',dec:2},f1:{l:'Tần số nhỏ nhất tạo sóng dừng (mở rộng)',u:'Hz',dec:2},nb:{l:'Số nút',dec:0}}, show:['lam','n','f1'], rec:{cols:['f','lam','n']}, sweep:{k:'f',vals:[5,10,15,20,25],l:'Quét f = 5 – 25 Hz'},
  keepState(){},
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t+=dt; }, derived(st,p){ return Object.assign({valid:true},sd(p),{nb:sd(p).res?sd(p).nr+1:null}); } },
  views:{ macro(c,W,H,st,p,d){ const m=40, x0=m, x1=W-m, cy=H/2, A=d.res?H*0.32:H*0.32/(1+40*Math.pow(d.n-d.nr,2)*4), w=2*PI*p.f, k=2*PI/d.lam;
      c.fillStyle=K.panel(); c.fillRect(x0-26,cy-30,20,60); c.fillRect(x1+6,cy-40,16,80); K.txt(c,T('Máy rung'),x0-16,cy+44,{a:'center',s:10,c:K.mut()});
      if(d.res){ c.strokeStyle=K.mut(); c.lineWidth=1; c.setLineDash([3,4]); [1,-1].forEach(sg=>{ c.beginPath(); for(let i=0;i<=200;i++){ const x=p.L*i/200; const y=sg*A*sin(k*x); i?c.lineTo(x0+(x1-x0)*i/200,cy-y):c.moveTo(x0,cy); } c.stroke(); }); c.setLineDash([]); }
      c.strokeStyle=K.acc(); c.lineWidth=2.6; c.beginPath(); for(let i=0;i<=240;i++){ const x=p.L*i/240; const y=d.res?A*sin(k*x)*cos(w*st.t):A*(sin(k*x-w*st.t)+sin(-k*x-w*st.t+2*k*p.L)*0.9)/2*Math.sin(PI*i/240); i?c.lineTo(x0+(x1-x0)*i/240,cy-y):c.moveTo(x0,cy); } c.stroke();
      if(d.res){ for(let j=0;j<=d.nr;j++){ const xx=x0+(x1-x0)*j/d.nr; K.dot(c,xx,cy,4.5,K.col(2)); } for(let j=0;j<d.nr;j++){ K.txt(c,T('bụng'),x0+(x1-x0)*(j+0.5)/d.nr,cy+A+14,{a:'center',s:10,c:K.col(3)}); } K.txt(c,T('Nút (đỏ): luôn đứng yên'),12,16,{s:11,w:700,c:K.col(2)}); }
      else K.txt(c,T('Chưa có sóng dừng: dây rung yếu, không ổn định'),12,16,{s:11,w:700,c:K.mut()});
      K.txt(c,'L = '+vn(p.L,2)+' m',W/2,H-14,{a:'center',s:11,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card(['λ = v / f = '+ctx.f('lam',d.lam),esc(T('Hai đầu cố định'))+': L = n · λ/2 (n = 1, 2, 3…)'+K.mr(),'fₙ = n · v / (2L), f₁ = '+ctx.f('f1',d.f1)+K.mr()]),
  explain(st,p,d,lv,ctx){ return [{ext:1,t:d.res?T('L = {n} · λ/2: sóng tới và sóng phản xạ chồng lên nhau tạo {n} bó sóng, {b} nút đứng yên.',{n:d.nr,b:d.nr+1}):T('2L/λ = {n} không phải số nguyên: sóng tới và sóng phản xạ không khớp nên dây rung yếu. Hãy chỉnh f gần bội của {f}.',{n:ctx.n('n',d.n),f:ctx.f('f1',d.f1)})},{t:T('Khoảng cách giữa hai nút liên tiếp bằng nửa bước sóng.')}]; },
  poe:[{q:'Tăng tần số máy rung lên gấp đôi (vẫn có sóng dừng) thì số bó sóng thay đổi thế nào?',opts:[['x2','Gấp đôi'],['same','Không đổi'],['half','Giảm một nửa']],ans:'x2',need:2,why:'n = 2Lf/v tỉ lệ với f.',mis:'Tần số chỉ làm dây rung nhanh hơn, hình dạng giữ nguyên.'}],
  apply:{t:'Dây đàn ghi-ta dài 0,65 m, sóng truyền trên dây với tốc độ 286 m/s. Bảng dưới là các tần số tạo sóng dừng theo mô hình.',table:{cols:['n','fₙ (Hz)'],rows:[1,2,3,4].map(n=>[n,vn(n*286/1.3,0)])},q:'Bấm phím ở giữa cần đàn (dây dài còn một nửa) thì âm cơ bản thay đổi thế nào?',opts:[['a','Tần số gấp đôi – cao hơn một quãng tám'],['b','Tần số giảm một nửa'],['c','Không đổi']],ans:'a',why:'f₁ = v / (2L): L giảm một nửa thì f₁ gấp đôi.'},
  limits:['Dây không dãn, hai đầu cố định','Bỏ qua ma sát và sự tắt dần'], scale:p=>T('Chuyển động chậm 50 lần để thấy dây rung') });

/* 2. Giao thoa ánh sáng qua hai khe Young */
const lamRGB=l=>{ let r=0,g=0,b=0; if(l<440){ r=(440-l)/60; b=1; } else if(l<490){ g=(l-440)/50; b=1; } else if(l<510){ g=1; b=(510-l)/20; } else if(l<580){ r=(l-510)/70; g=1; } else if(l<645){ r=1; g=(645-l)/65; } else r=1; return [r,g,b].map(x=>Math.round(255*Math.max(0,Math.min(1,x)))); };
R({ id:'ly.song.giao-thoa-young', q:'Khoảng vân giao thoa phụ thuộc vào những đại lượng nào?',
  params:[{k:'lam',l:'Bước sóng ánh sáng λ',u:'nm',min:380,max:760,step:10,def:600,dec:0},{k:'a',l:'Khoảng cách hai khe a',u:'mm',min:0.2,max:2,step:0.1,def:1,dec:1},{k:'D',l:'Khoảng cách từ hai khe tới màn D',u:'m',min:0.5,max:3,step:0.1,def:2,dec:1}],
  qty:{i:{l:'Khoảng vân i',u:'mm',dec:3},x3:{l:'Vị trí vân sáng bậc 3',u:'mm',dec:3}}, show:['i','x3'], rec:{cols:['lam','a','D','i']}, sweep:{k:'D',vals:[0.5,1,1.5,2,2.5,3],l:'Quét D = 0,5 – 3 m'},
  model:{ init(){ return {}; }, derived(st,p){ const i=p.lam*1e-6*p.D/(p.a*1e-3); return {valid:true,i:i,x3:3*i}; } },
  views:{ macro(c,W,H,st,p,d){ const col=lamRGB(p.lam), cy=H/2, sx=W*0.15, scx=W-50, mmpx=(H-40)/12;
      c.fillStyle='rgba('+col.join(',')+',.18)'; c.beginPath(); c.moveTo(sx,cy-p.a*6); c.lineTo(scx,20); c.lineTo(scx,H-20); c.lineTo(sx,cy+p.a*6); c.closePath(); c.fill();
      c.fillStyle=K.ink(); c.fillRect(sx-3,20,6,cy-20-p.a*6-2); c.fillRect(sx-3,cy-p.a*6+2,6,p.a*12-4); c.fillRect(sx-3,cy+p.a*6+2,6,H-20-cy-p.a*6-2);
      K.dot(c,30,cy,6,'rgb('+col.join(',')+')'); K.txt(c,T('Nguồn'),30,cy+18,{a:'center',s:10,c:K.mut()}); K.txt(c,'a',sx-14,cy,{w:700,c:K.col(2)});
      for(let y=20;y<H-20;y++){ const x=(y-cy)/mmpx, I=Math.pow(cos(PI*x/d.i),2); c.fillStyle='rgba('+col.map(v=>Math.round(v*I)).join(',')+',1)'; c.fillRect(scx,y,22,1); }
      K.txt(c,T('Màn'),scx+11,12,{a:'center',s:10,c:K.mut()}); K.txt(c,'D = '+vn(p.D,1)+' m',(sx+scx)/2,H-8,{a:'center',s:11,c:K.mut()});
      K.seg(c,scx-10,cy,scx-10,cy-d.i*mmpx,K.col(2),2); K.txt(c,'i',scx-16,cy-d.i*mmpx/2,{a:'right',w:700,c:K.col(2)}); },
    secondName:'Phân bố cường độ trên màn',
    second(c,W,H,st,p,d){ const F=K.frame(c,W,H,{x0:-6,x1:6,y0:0,y1:1.2},{m:26,xl:'x (mm)',yl:'I',noTicks:false,grid:false}); const col=lamRGB(p.lam); K.plot(c,F,x=>Math.pow(cos(PI*x/d.i),2),-6,6,{c:'rgb('+col.join(',')+')',n:600}); } },
  card:(p,d,lv,ctx)=>K.card(['i = λD / a = '+ctx.f('i',d.i),esc(T('Vân sáng'))+': x = k · i; '+esc(T('vân tối'))+': x = (k + ½) · i']),
  explain(st,p,d,lv,ctx){ return [{t:T('Khoảng vân i = λD/a = {i}: tỉ lệ thuận với bước sóng và khoảng cách tới màn, tỉ lệ nghịch với khoảng cách hai khe.',{i:ctx.f('i',d.i)})},{t:T('Ánh sáng đỏ có bước sóng dài nên khoảng vân rộng hơn ánh sáng tím.')}]; },
  poe:[{q:'Đưa hai khe lại gần nhau hơn (a giảm) thì khoảng vân thay đổi thế nào?',opts:[['up','Rộng ra'],['dn','Hẹp lại'],['same','Không đổi']],ans:'up',need:2,why:'i = λD/a tỉ lệ nghịch với a.',mis:'Hai khe gần nhau thì các vân cũng sít nhau.'}],
  limits:['Ánh sáng đơn sắc, hai khe hẹp như nhau','D rất lớn so với a (góc nhỏ)'] });

/* 3. Giao thoa sóng nước */
R({ id:'ly.song.giao-thoa-song-nuoc', time:'cont', tscale:0.25, q:'Hai nguồn sóng nước dao động giống nhau tạo ra những vân giao thoa như thế nào?',
  params:[{k:'d',l:'Khoảng cách hai nguồn S₁S₂',u:'cm',min:2,max:12,step:0.5,def:8,dec:1},{k:'f',l:'Tần số',u:'Hz',min:5,max:30,step:1,def:10,dec:0},{k:'v',l:'Tốc độ truyền sóng',u:'cm/s',min:10,max:60,step:2,def:30,dec:0}],
  qty:{lam:{l:'Bước sóng λ',u:'cm',dec:2},nmax:{l:'Số cực đại trên S₁S₂ (mở rộng)',dec:0},nmin:{l:'Số cực tiểu trên S₁S₂ (mở rộng)',dec:0}}, show:['lam','nmax','nmin'], rec:{cols:['d','f','lam','nmax']},
  keepState(){},
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t+=dt; }, derived(st,p){ const lam=p.v/p.f; let a=0,b=0; for(let k=-50;k<=50;k++){ if(abs(k*lam)<p.d-1e-9) a++; if(abs((k+0.5)*lam)<p.d-1e-9) b++; } return {valid:true,lam:lam,nmax:a,nmin:b}; } },
  views:{ macro(c,W,H,st,p,d){ const nx=110, ny=70, cw=W/nx, ch=H/ny, sc=Math.min(W,H)/(Math.max(p.d,6)*2.2), cx=W/2, cy=H/2, s1=[cx-p.d/2*sc,cy], s2=[cx+p.d/2*sc,cy], k=2*PI/(d.lam*sc), w=2*PI*p.f;
      for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const x=(i+0.5)*cw, y=(j+0.5)*ch, r1=Math.hypot(x-s1[0],y-s1[1]), r2=Math.hypot(x-s2[0],y-s2[1]); const u=(cos(w*st.t-k*r1)/sqrt(1+r1/40)+cos(w*st.t-k*r2)/sqrt(1+r2/40))/2; const v=Math.round(128+110*u); c.fillStyle='rgb('+Math.round(v*0.55)+','+Math.round(v*0.8)+','+v+')'; c.fillRect(i*cw,j*ch,cw+1,ch+1); }
      [s1,s2].forEach((s,i)=>{ K.dot(c,s[0],s[1],5,'#fff',K.ink()); K.txt(c,'S'+(i+1),s[0],s[1]+16,{a:'center',s:11,w:700,c:'#fff'}); }); },
    secondName:'Biên độ trên đoạn S₁S₂',
    second(c,W,H,st,p,d){ const F=K.frame(c,W,H,{x0:-p.d/2,x1:p.d/2,y0:0,y1:2.3},{m:26,xl:'x (cm)',yl:'A',grid:false}); K.plot(c,F,x=>2*abs(cos(PI*(2*x)/(2*d.lam))),-p.d/2,p.d/2,{n:400}); } },
  card:(p,d,lv,ctx)=>K.card(['λ = v / f = '+ctx.f('lam',d.lam),esc(T('Cực đại'))+': d₂ − d₁ = kλ'+K.mr(),esc(T('Cực tiểu'))+': d₂ − d₁ = (k + ½)λ'+K.mr()]),
  explain(st,p,d,lv,ctx){ return [{ext:1,t:T('Những điểm có hiệu đường đi bằng số nguyên lần bước sóng dao động mạnh nhất (vân sáng sẫm); hiệu đường đi bằng số bán nguyên lần bước sóng gần như đứng yên.')},{ext:1,t:T('Trên đoạn S₁S₂ có {a} cực đại, {b} cực tiểu; hai cực đại liền kề cách nhau λ/2.',{a:d.nmax,b:d.nmin})}]; },
  poe:[{q:'Tăng tần số của hai nguồn thì số vân cực đại giữa hai nguồn thay đổi thế nào?',opts:[['up','Tăng'],['dn','Giảm'],['same','Không đổi']],ans:'up',need:2,why:'λ = v/f giảm nên trên cùng đoạn S₁S₂ có nhiều cực đại hơn.',mis:'Số vân chỉ phụ thuộc khoảng cách hai nguồn.'}],
  limits:['Hai nguồn cùng pha, cùng biên độ','Biên độ giảm dần theo khoảng cách (gần đúng)'], scale:()=>T('Chuyển động chậm 4 lần') });

/* 4. Đường sức điện của hai điện tích */
function efield(p,x,y){ const Q=[[p.q1*1e-6,-p.d/2],[p.q2*1e-6,p.d/2]]; let ex=0,ey=0; Q.forEach(q=>{ const dx=x-q[1], r2=dx*dx+y*y, r=sqrt(r2); if(r<1e-9) return; const e=KC*q[0]/r2; ex+=e*dx/r; ey+=e*y/r; }); return [ex,ey]; }
R({ id:'ly.truong.duong-suc-dien', q:'Đường sức điện của hai điện tích cùng dấu và trái dấu khác nhau thế nào?',
  params:[{k:'q1',l:'Điện tích q₁',u:'μC',min:-5,max:5,step:1,def:2,dec:0},{k:'q2',l:'Điện tích q₂',u:'μC',min:-5,max:5,step:1,def:-2,dec:0},{k:'d',l:'Khoảng cách hai điện tích',u:'m',min:0.1,max:0.5,step:0.05,def:0.2,dec:2},{k:'xm',l:'Vị trí điểm M trên đường nối (từ trung điểm)',u:'m',min:-0.4,max:0.4,step:0.01,def:0,dec:2}],
  qty:{Em:{l:'Cường độ điện trường tại M',u:'V/m',dec:0}}, show:['Em'], rec:{cols:['q1','q2','xm','Em']},
  model:{ init(){ return {}; }, derived(st,p){ if(abs(abs(p.xm)-p.d/2)<0.005) return {valid:false,why:'M trùng vị trí điện tích: cường độ điện trường không xác định.'}; const e=efield(p,p.xm,0); return {valid:true,Em:Math.hypot(e[0],e[1]),ex:e[0]}; } },
  views:{ macro(c,W,H,st,p,d){ const L=Math.max(0.35,p.d)*1.6, sc=Math.min(W/(2*L),H/(1.3*L)), X=x=>W/2+x*sc, Y=y=>H/2-y*sc;
      const Q=[[p.q1,-p.d/2],[p.q2,p.d/2]]; c.lineWidth=1.3;
      Q.forEach(q=>{ if(q[0]===0) return; const n=Math.round(abs(q[0])*4)+4, sg=q[0]>0?1:-1; for(let i=0;i<n;i++){ const a=2*PI*(i+0.5)/n; let x=q[1]+0.012*cos(a), y=0.012*sin(a); c.strokeStyle=K.col(1); c.beginPath(); c.moveTo(X(x),Y(y)); for(let s=0;s<700;s++){ const e=efield(p,x,y), m=Math.hypot(e[0],e[1]); if(!m) break; x+=sg*e[0]/m*0.004; y+=sg*e[1]/m*0.004; c.lineTo(X(x),Y(y)); if(abs(x)>L*1.3||abs(y)>L) break; if(Q.some(o=>o!==q&&Math.hypot(x-o[1],y)<0.01)) break; if(s===220){ const e2=efield(p,x,y),m2=Math.hypot(e2[0],e2[1]); const px=X(x),py=Y(y); c.stroke(); K.arrow(c,px,py,px+sg*e2[0]/m2*6,py-sg*e2[1]/m2*6,K.col(1),1.2,6); c.strokeStyle=K.col(1); c.beginPath(); c.moveTo(px,py); } } c.stroke(); } });
      Q.forEach(q=>{ K.dot(c,X(q[1]),Y(0),12,q[0]>0?'#E03131':q[0]<0?'#1C7ED6':'#868E96'); K.txt(c,q[0]>0?'+':q[0]<0?'−':'0',X(q[1]),Y(0),{a:'center',s:14,w:700,c:'#fff'}); });
      if(d.valid){ K.dot(c,X(p.xm),Y(0),4,K.col(2)); K.txt(c,'M',X(p.xm),Y(0)-12,{a:'center',w:700,c:K.col(2)}); const e=efield(p,p.xm,0), m=Math.hypot(e[0],e[1]); if(m>1) K.arrow(c,X(p.xm),Y(0),X(p.xm)+e[0]/m*40,Y(0)-e[1]/m*40,K.col(2),2.4); } } },
  card:(p,d,lv,ctx)=>K.card(['E = k|q| / r², k = 9·10⁹ N·m²/C²',esc(T('Điện trường tổng hợp'))+': E⃗ = E⃗₁ + E⃗₂','E<sub>M</sub> = '+(d.valid?E(d.Em)+' V/m':'—')]),
  explain(st,p,d,lv,ctx){ const L=[]; if(p.q1*p.q2<0) L.push({t:T('Hai điện tích trái dấu: đường sức đi ra từ điện tích dương, đi vào điện tích âm và nối hai điện tích với nhau.')}); else if(p.q1*p.q2>0) L.push({t:T('Hai điện tích cùng dấu: đường sức đẩy nhau ra xa, giữa hai điện tích có vùng điện trường yếu.')}); if(d.valid&&p.q1===p.q2&&p.xm===0) L.push({t:T('Tại trung điểm của hai điện tích bằng nhau, hai vectơ cường độ điện trường triệt tiêu: E = 0.')}); L.push({t:T('Các đường sức không cắt nhau; nơi đường sức dày điện trường mạnh.')}); return L; },
  poe:[{q:'Hai điện tích +2 μC giống nhau, điện trường tại trung điểm bằng bao nhiêu?',opts:[['0','Bằng 0'],['2','Gấp đôi điện trường của một điện tích'],['1','Bằng điện trường của một điện tích']],ans:'0',need:1,why:'Hai vectơ cùng độ lớn, ngược chiều nên triệt tiêu.',mis:'Hai điện tích thì điện trường cộng lại gấp đôi.'}],
  limits:['Điện tích điểm đặt trong chân không','Chỉ vẽ đường sức trong mặt phẳng chứa hai điện tích'] });

/* 5. Chùm êlectron lệch trong tụ điện */
const tuM=p=>{ const a=QE*p.U/(ME*p.d*1e-2), t=p.L*1e-2/(p.v0*1e6), y=0.5*a*t*t; return {a,t,y:y*100,hit:y*100>p.d/2,vy:a*t}; };
R({ id:'ly.truong.electron-trong-tu', time:'cont', tscale:1e-9, q:'Electron bay vào giữa hai bản tụ điện thì quỹ đạo có dạng gì?',
  params:[{k:'U',l:'Hiệu điện thế giữa hai bản',u:'V',min:0,max:200,step:5,def:60,dec:0},{k:'v0',l:'Vận tốc ban đầu (×10⁶)',u:'m/s',min:10,max:50,step:1,def:20,dec:0},{k:'L',l:'Chiều dài bản tụ',u:'cm',min:2,max:10,step:0.5,def:5,dec:1},{k:'d',l:'Khoảng cách hai bản',u:'cm',min:1,max:4,step:0.5,def:2,dec:1}],
  qty:{y:{l:'Độ lệch khi ra khỏi tụ',u:'cm',dec:3},a:{l:'Gia tốc',u:'m/s²',dec:0},t:{l:'Thời gian bay trong tụ',u:'s',dec:0}}, show:['y'], rec:{cols:['U','v0','y']}, sweep:{k:'U',vals:[20,40,60,80,100],l:'Quét U = 20 – 100 V'},
  model:{ init(){ return {t:0,x:0,y:0,done:false}; }, step(st,p,dt){ if(st.done) return; const m=tuM(p); st.t+=dt; const tt=Math.min(st.t,m.t*1.6); st.x=p.v0*1e6*tt*100; const inside=st.x<=p.L; const tin=Math.min(tt,m.t); st.y=0.5*m.a*tin*tin*100+(tt>m.t?m.vy*(tt-m.t)*100:0); if(st.y>p.d/2&&st.x<=p.L){ st.done=true; st.hit=true; } if(tt>=m.t*1.6) st.done=true; },
    derived(st,p){ const m=tuM(p); return {valid:true,y:m.hit?null:m.y,a:m.a,t:m.t,hit:m.hit}; }, done(st){ return st.done; } },
  views:{ macro(c,W,H,st,p,d){ const m=tuM(p), sx=(W-80)/(p.L*1.6), sy=Math.min(sx*3,(H-60)/(p.d*1.5)), X=x=>40+x*sx, Y=y=>H/2+y*sy;
      c.fillStyle='#E03131'; c.fillRect(X(0),Y(-p.d/2)-6,p.L*sx,6); c.fillStyle='#1C7ED6'; c.fillRect(X(0),Y(p.d/2),p.L*sx,6); K.txt(c,'−',X(0)-12,Y(-p.d/2)-3,{w:700,s:16,c:'#E03131'}); K.txt(c,'+',X(0)-12,Y(p.d/2)+3,{w:700,s:16,c:'#1C7ED6'});
      c.strokeStyle=K.col(5); c.lineWidth=2; c.beginPath(); for(let i=0;i<=100;i++){ const x=st.x*i/100, tt=x/100/(p.v0*1e6), tin=Math.min(tt,m.t), y=0.5*m.a*tin*tin*100+(tt>m.t?m.vy*(tt-m.t)*100:0); i?c.lineTo(X(x),Y(Math.min(y,p.d/2))):c.moveTo(X(0),Y(0)); } c.stroke(); K.dot(c,X(st.x),Y(Math.min(st.y,p.d/2)),5,K.col(5)); K.txt(c,'e⁻',X(st.x)+8,Y(Math.min(st.y,p.d/2))-8,{w:700,c:K.col(5)});
      K.seg(c,X(0),Y(0),X(p.L*1.6),Y(0),K.mut(),1,[4,4]); if(st.hit) K.txt(c,T('Electron đập vào bản dương'),W/2,24,{a:'center',w:700,c:K.col(2)}); } },
  card:(p,d,lv,ctx)=>K.card(['F = eE = eU/d '+esc(T('hướng về bản dương'))+'; a = eU/(md)','x = v₀t; y = ½at² ⇒ '+esc(T('quỹ đạo parabol')),'y = eUL² / (2mdv₀²)']),
  explain(st,p,d,lv,ctx){ return [{t:T('Lực điện không đổi vuông góc với vận tốc ban đầu (như trọng lực trong chuyển động ném ngang) nên quỹ đạo trong tụ là một nhánh parabol.')},{t:d.hit?T('Độ lệch lớn hơn nửa khoảng cách hai bản: electron đập vào bản dương. Giảm U hoặc tăng v₀.'):T('Ra khỏi tụ, electron lệch {y} về phía bản dương rồi chuyển động thẳng.',{y:ctx.f('y',d.y)})}]; },
  poe:[{q:'Tăng hiệu điện thế giữa hai bản gấp đôi thì độ lệch thay đổi thế nào?',opts:[['x2','Gấp đôi'],['x4','Gấp bốn'],['same','Không đổi']],ans:'x2',need:2,why:'y = eUL²/(2mdv₀²) tỉ lệ thuận với U.',mis:'Độ lệch tỉ lệ với bình phương U.'}],
  limits:['Điện trường đều trong tụ, bằng 0 ngoài tụ','Bỏ qua trọng lực của electron (rất nhỏ so với lực điện)'] });

/* 6. Êlectron chuyển động tròn trong từ trường */
/* góc trên màn hình (trục y hướng xuống): B hướng ra ngoài, điện tích âm nên êlectron quay ngược chiều kim đồng hồ, góc giảm dần; vận tốc (sin a, −cos a) */
const gocE=(t,T0)=>-2*PI*t/T0;
const etM=p=>{ const B=p.B*1e-3, r=ME*p.v*1e6/(QE*B), Tp=2*PI*ME/(QE*B); return {r:r*100,T:Tp,f:1/Tp}; };
R({ id:'ly.truong.electron-tu-truong', time:'cont', tscale:1e-8, q:'Electron bay vuông góc với đường sức từ thì chuyển động thế nào?',
  params:[{k:'B',l:'Cảm ứng từ B',u:'mT',min:0.5,max:5,step:0.1,def:1,dec:1},{k:'v',l:'Tốc độ electron (×10⁶)',u:'m/s',min:1,max:20,step:0.5,def:10,dec:1}],
  qty:{r:{l:'Bán kính quỹ đạo',u:'cm',dec:2},T:{l:'Chu kì',u:'s',dec:0}}, show:['r'], rec:{cols:['B','v','r']}, sweep:{k:'B',vals:[0.5,1,2,3,4,5],l:'Quét B = 0,5 – 5 mT'},
  keepState(st){ },
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t+=dt; }, derived(st,p){ return Object.assign({valid:true},etM(p)); } },
  views:{ macro(c,W,H,st,p,d){ const sc=Math.min(W,H)*0.42/Math.max(d.r,6), cx=W/2, cy=H/2+d.r*sc*0.0; 
      for(let i=24;i<W;i+=36) for(let j=24;j<H;j+=36){ K.dot(c,i,j,1.6,K.mut()); c.strokeStyle=K.mut(); c.beginPath(); c.arc(i,j,5,0,7); c.stroke(); } K.txt(c,T('B⃗ hướng ra khỏi mặt phẳng hình'),12,12,{s:11,c:K.mut()});
      const R0=d.r*sc, ang=gocE(st.t,d.T); c.strokeStyle=K.col(5); c.lineWidth=1.6; c.setLineDash([5,4]); c.beginPath(); c.arc(cx,cy,R0,0,7); c.stroke(); c.setLineDash([]);
      const ex=cx+R0*cos(ang), ey=cy+R0*sin(ang); K.dot(c,ex,ey,6,K.col(5)); K.arrow(c,ex,ey,ex+34*sin(ang),ey-34*cos(ang),K.col(1),2); K.arrow(c,ex,ey,ex+(cx-ex)*0.35,ey+(cy-ey)*0.35,K.col(2),2); K.txt(c,'v⃗',ex+38*sin(ang),ey-38*cos(ang),{w:700,c:K.col(1)}); K.txt(c,'F⃗',ex+(cx-ex)*0.4,ey+(cy-ey)*0.4,{w:700,c:K.col(2)}); K.seg(c,cx,cy,cx+R0,cy,K.mut(),1); K.txt(c,'r = '+vn(d.r,2)+' cm',cx+R0/2,cy-10,{a:'center',s:11}); } },
  card:(p,d,lv,ctx)=>K.card(['F = |e|vB ('+esc(T('lực Lorentz'))+') ⊥ v⃗','|e|vB = mv²/r ⇒ r = mv/(|e|B)','T = 2πm/(|e|B) = '+E(d.T)+' s']),
  explain(st,p,d,lv,ctx){ return [{t:T('Lực Lorentz luôn vuông góc với vận tốc nên chỉ đổi hướng chuyển động, không đổi tốc độ: electron chuyển động tròn đều.')},{t:T('Chu kì T = 2πm/(|e|B) không phụ thuộc tốc độ: electron nhanh hơn đi vòng lớn hơn nhưng mất cùng thời gian.')}]; },
  poe:[{q:'Tăng tốc độ electron gấp đôi (giữ B) thì chu kì quay thay đổi thế nào?',opts:[['x2','Gấp đôi'],['half','Giảm một nửa'],['same','Không đổi']],ans:'same',need:2,why:'r tăng gấp đôi, quãng đường gấp đôi, tốc độ gấp đôi: thời gian một vòng không đổi.',mis:'Chạy nhanh hơn thì quay một vòng nhanh hơn.'}],
  limits:['Từ trường đều, vận tốc vuông góc với B','Bỏ qua bức xạ và hiệu ứng tương đối tính'] });

/* 7. Từ phổ nam châm thẳng và ống dây */
R({ id:'ly.truong.tu-pho', q:'Từ phổ của ống dây có dòng điện giống từ phổ của nam châm thẳng ở điểm nào?',
  params:[{k:'t',l:'Vật tạo từ trường',opts:[['nc','Nam châm thẳng'],['od','Ống dây có dòng điện']],def:'od'},{k:'N',l:'Số vòng dây',min:100,max:2000,step:100,def:500,dec:0,hide:p=>p.t==='nc'},{k:'l',l:'Chiều dài ống dây',u:'cm',min:10,max:50,step:5,def:25,dec:0,hide:p=>p.t==='nc'},{k:'I',l:'Cường độ dòng điện',u:'A',min:-3,max:3,step:0.5,def:2,dec:1,hide:p=>p.t==='nc'}],
  qty:{B:{l:'Cảm ứng từ trong lòng ống dây (mở rộng)',u:'mT',dec:3}}, show:['B'], rec:{cols:['N','l','I','B']},
  model:{ init(){ return {}; }, derived(st,p){ if(p.t==='od'&&p.I===0) return {valid:true,B:0}; return {valid:true,B:p.t==='od'?abs(MU0*p.N/(p.l/100)*p.I)*1e3:null}; } },
  views:{ macro(c,W,H,st,p,d){ const cx=W/2, cy=H/2, hl=W*0.16, hw=26, dir=p.t==='nc'?1:Math.sign(p.I)||0, mono=[[cx+hl*dir,1],[cx-hl*dir,-1]];
      const B=(x,y)=>{ let bx=0,by=0; mono.forEach(m=>{ const dx=x-m[0], dy=y-cy, r3=Math.pow(dx*dx+dy*dy,1.5)+1; bx+=m[1]*dx/r3; by+=m[1]*dy/r3; }); return [bx,by]; };
      if(dir){ c.strokeStyle=K.col(1); c.lineWidth=1.2; for(let i=-6;i<=6;i++){ let x=cx+hl*dir+3*dir, y=cy+i*hw/6.5; c.beginPath(); c.moveTo(x,y); for(let s=0;s<900;s++){ const b=B(x,y), m=Math.hypot(b[0],b[1]); x+=b[0]/m*2.2; y+=b[1]/m*2.2; c.lineTo(x,y); if(Math.hypot(x-(cx-hl*dir),y-cy)<6||x<0||x>W||y<0||y>H) break; } c.stroke(); }
        for(let i=-1;i<=1;i+=2){ for(let y=-hw*0.6;y<=hw*0.6;y+=hw*0.6){ } } for(let gx=40;gx<W;gx+=W/6) for(let gy=30;gy<H;gy+=H/4){ if(abs(gy-cy)<hw+8&&abs(gx-cx)<hl+8) continue; const b=B(gx,gy), a=Math.atan2(b[1],b[0]); c.save(); c.translate(gx,gy); c.rotate(a); c.fillStyle='#E03131'; c.beginPath(); c.moveTo(10,0); c.lineTo(0,-3.5); c.lineTo(0,3.5); c.fill(); c.fillStyle='#ADB5BD'; c.beginPath(); c.moveTo(-10,0); c.lineTo(0,-3.5); c.lineTo(0,3.5); c.fill(); c.restore(); } }
      if(p.t==='nc'){ c.fillStyle='#E03131'; c.fillRect(cx,cy-hw,hl,2*hw); c.fillStyle='#1C7ED6'; c.fillRect(cx-hl,cy-hw,hl,2*hw); K.txt(c,'N',cx+hl/2,cy,{a:'center',s:18,w:700,c:'#fff'}); K.txt(c,'S',cx-hl/2,cy,{a:'center',s:18,w:700,c:'#fff'}); }
      else { c.strokeStyle='#B87333'; c.lineWidth=2.2; for(let i=0;i<=14;i++){ const x=cx-hl+2*hl*i/14; c.beginPath(); c.ellipse(x,cy,5,hw,0,0,2*PI); c.stroke(); } if(dir){ K.txt(c,dir>0?'N':'S',cx+hl+14,cy-hw-8,{s:14,w:700,c:dir>0?'#E03131':'#1C7ED6'}); K.txt(c,dir>0?'S':'N',cx-hl-14,cy-hw-8,{s:14,w:700,c:dir>0?'#1C7ED6':'#E03131'}); } else K.txt(c,T('Không có dòng điện: không có từ trường'),cx,cy+hw+24,{a:'center',w:700,c:K.mut()}); } } },
  card:(p,d,lv,ctx)=>K.card(p.t==='od'?['B = 4π·10⁻⁷ · (N/l) · I = '+ctx.f('B',d.B)+K.mr(),esc(T('Quy tắc nắm tay phải: bốn ngón theo chiều dòng điện, ngón cái chỉ chiều đường sức trong lòng ống (cực Bắc)'))]:[esc(T('Đường sức đi ra từ cực Bắc (N), đi vào cực Nam (S)'))]),
  explain(st,p,d,lv,ctx){ return [{ext:p.t==='od',t:p.t==='od'?T('Bên ngoài, từ phổ của ống dây có dòng điện giống từ phổ của nam châm thẳng; trong lòng ống, các đường sức gần như song song (từ trường đều).'):T('Đường sức từ của nam châm thẳng là những đường cong khép kín: bên ngoài nam châm đi ra ở cực Bắc, đi vào ở cực Nam; gần hai cực đường sức dày nhất nên từ trường mạnh nhất.')},{t:p.t==='od'?T('Đổi chiều dòng điện thì hai cực của ống dây đổi chỗ, kim nam châm thử quay ngược lại.'):T('Kim nam châm thử nằm dọc theo đường sức, cực Bắc của kim chỉ theo chiều đường sức.')}]; },
  poe:[{q:'Đổi chiều dòng điện trong ống dây thì từ phổ thay đổi thế nào?',opts:[['same','Hình dạng giữ nguyên, chiều đường sức đổi ngược'],['gone','Từ phổ biến mất'],['shape','Hình dạng đổi hẳn']],ans:'same',need:1,why:'Độ lớn không đổi, chỉ chiều của từ trường đổi nên hai cực đổi chỗ.',mis:'Đổi chiều dòng điện làm mất từ trường.'}],
  limits:['Ống dây dài, vòng dây quấn sít','Hình vẽ đường sức là gần đúng (mô hình hai cực từ)'] });

/* 8. Từ trường của dòng điện thẳng */
R({ id:'ly.truong.tu-truong-dong-thang', graphExt:'Công thức B = 2·10⁻⁷ I / r không có trong yêu cầu cần đạt của Vật lí 12.', q:'Cảm ứng từ quanh dây dẫn thẳng thay đổi thế nào khi ra xa dây?',
  params:[{k:'I',l:'Cường độ dòng điện',u:'A',min:-20,max:20,step:1,def:10,dec:0},{k:'r',l:'Khoảng cách từ điểm M tới dây',u:'cm',min:1,max:20,step:0.5,def:5,dec:1}],
  qty:{B:{l:'Cảm ứng từ tại M (mở rộng)',u:'μT',dec:2}}, show:['B'], rec:{cols:['I','r','B']}, sweep:{k:'r',vals:[2,4,6,8,10,15,20],l:'Quét r = 2 – 20 cm'},
  model:{ init(){ return {}; }, derived(st,p){ return {valid:true,B:2e-7*abs(p.I)/(p.r/100)*1e6}; } },
  views:{ macro(c,W,H,st,p,d){ const cx=W/2, cy=H/2, sc=Math.min(W,H)/2/22; for(let r=3;r<=21;r+=3){ c.strokeStyle=K.col(1); c.globalAlpha=Math.max(0.15,1-r/24); c.lineWidth=1.4; c.beginPath(); c.arc(cx,cy,r*sc,0,7); c.stroke(); c.globalAlpha=1; if(p.I){ const a=-PI/4; const x=cx+r*sc*cos(a), y=cy+r*sc*sin(a); K.arrow(c,x,y,x+(p.I>0?1:-1)*(-sin(a))*8,y+(p.I>0?1:-1)*cos(a)*8,K.col(1),1.4,6); } }
      K.dot(c,cx,cy,9,K.panel(),K.ink()); if(p.I>0) K.dot(c,cx,cy,3,K.ink()); else if(p.I<0){ K.seg(c,cx-5,cy-5,cx+5,cy+5,K.ink(),2); K.seg(c,cx-5,cy+5,cx+5,cy-5,K.ink(),2); }
      K.txt(c,p.I>0?T('Dòng điện hướng ra khỏi mặt phẳng hình'):p.I<0?T('Dòng điện hướng vào mặt phẳng hình'):T('Không có dòng điện'),12,14,{s:11,c:K.mut()});
      const mx=cx+p.r*sc; K.dot(c,mx,cy,4,K.col(2)); K.txt(c,'M',mx+6,cy+12,{w:700,c:K.col(2)}); if(p.I){ const L=Math.min(60,d.B/2+10); K.arrow(c,mx,cy,mx,cy+(p.I>0?-1:1)*L,K.col(2),2.4); } } },
  graph(st,p,recs){ const pts=[]; for(let r=1;r<=20;r+=0.25) pts.push([r,2e-7*abs(p.I)/(r/100)*1e6]); return {x0:0,x1:20,series:[{pts:pts,w:1.6,dash:true}].concat(recs.length?[{type:'dot',pts:recs.map(q=>[q.r,q.B]),color:K.col(2)}]:[]),xlab:'r (cm)',ylab:'B (μT)',legend:[['B = 2·10⁻⁷ I / r',K.col(1)]]}; },
  card:(p,d,lv,ctx)=>K.card(['B = 2·10⁻⁷ · I / r = '+ctx.f('B',d.B)+K.mr(),esc(T('Đường sức là các đường tròn đồng tâm; chiều theo quy tắc nắm tay phải'))]),
  explain(st,p,d,lv,ctx){ return [{ext:1,t:T('B tỉ lệ thuận với I và tỉ lệ nghịch với r: ra xa gấp đôi thì cảm ứng từ còn một nửa.')},{t:T('Đổi chiều dòng điện thì chiều đường sức đổi ngược.')}]; },
  poe:[{q:'Ra xa dây gấp đôi thì cảm ứng từ thay đổi thế nào?',opts:[['half','Còn một nửa'],['quarter','Còn một phần tư'],['same','Không đổi']],ans:'half',need:3,why:'B = 2·10⁻⁷ I / r tỉ lệ nghịch với r (không phải r²).',mis:'Giảm theo bình phương khoảng cách như điện trường của điện tích điểm.'}],
  limits:['Dây dẫn thẳng, dài vô hạn','Môi trường là không khí (μ ≈ 1)'] });

/* 9. Chuyển động Brown */
const brD=p=>KB*p.T/(6*PI*1e-3*p.r*1e-6);
R({ id:'ly.nhiet.brown', time:'cont', tscale:1, q:'Vì sao hạt phấn hoa trong nước chuyển động hỗn loạn không ngừng?',
  params:[{k:'T',l:'Nhiệt độ nước',u:'K',min:280,max:360,step:5,def:300,dec:0},{k:'r',l:'Bán kính hạt',u:'μm',min:0.2,max:2,step:0.1,def:0.5,dec:1}],
  qty:{D:{l:'Hệ số khuếch tán D',u:'μm²/s',dec:3},msd:{l:'Bình phương độ dời trung bình lí thuyết 4Dt',u:'μm²',dec:2},dis:{l:'Độ dời của hạt so với chỗ ban đầu',u:'μm',dec:2}}, show:['D','msd','dis'], rec:{cols:['T','r','D']},
  model:{ init(p,seed){ return {t:0,x:0,y:0,path:[[0,0]],r:K.rng(seed),mol:[]}; }, step(st,p,dt){ const D=brD(p)*1e12, s=sqrt(2*D*dt), g=()=>{ const u=st.r()||1e-9, v=st.r(); return sqrt(-2*Math.log(u))*cos(2*PI*v); }; st.x+=s*g(); st.y+=s*g(); st.t+=dt; const l=st.path[st.path.length-1]; if(Math.hypot(st.x-l[0],st.y-l[1])>0.05){ st.path.push([st.x,st.y]); if(st.path.length>3000) st.path.shift(); } },
    derived(st,p){ const D=brD(p)*1e12; return {valid:true,D:D,msd:4*D*st.t,dis:Math.hypot(st.x,st.y)}; } },
  views:{ macro(c,W,H,st,p,d){ const sc=Math.min(W,H)/(2*Math.max(3,sqrt(4*d.D*Math.max(st.t,10))*2.2)), cx=W/2, cy=H/2; c.strokeStyle=K.col(1); c.lineWidth=1.2; c.beginPath(); st.path.forEach((q,i)=>i?c.lineTo(cx+q[0]*sc,cy+q[1]*sc):c.moveTo(cx,cy)); c.lineTo(cx+st.x*sc,cy+st.y*sc); c.stroke();
      K.dot(c,cx,cy,3,K.mut()); K.dot(c,cx+st.x*sc,cy+st.y*sc,Math.max(5,p.r*7),'#C8963E',K.ink()); K.txt(c,T('Đường đi của hạt (thời gian thực)'),12,14,{s:11,c:K.mut()}); const bar=K.nice(20/sc); K.seg(c,W-20-bar*sc,H-16,W-20,H-16,K.ink(),2); K.txt(c,vn(bar,bar<1?1:0)+' μm',W-20-bar*sc/2,H-28,{a:'center',s:10}); },
    secondName:'Phân tử nước va chạm (vi mô)',
    second(c,W,H,st,p,d){ const cx=W/2, cy=H/2, R0=Math.min(W,H)*0.18*(p.r/1+0.4), r=K.rng(Math.floor(st.t*20)+3), sp=sqrt(p.T/300); K.dot(c,cx,cy,R0,'#C8963E',K.ink());
      for(let i=0;i<70;i++){ const a=r()*2*PI, dd=R0+8+r()*(Math.min(W,H)/2-R0-12), x=cx+dd*cos(a), y=cy+dd*sin(a); K.dot(c,x,y,3,K.col(1)); const va=r()*2*PI; K.seg(c,x,y,x+cos(va)*10*sp,y+sin(va)*10*sp,K.col(1),1); }
      K.txt(c,T('Các phân tử nước chuyển động nhiệt va chạm không đều vào hạt'),12,12,{s:11,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card(['D = k<sub>B</sub>T / (6πηr) = '+ctx.f('D',d.D),'⟨r²⟩ = 4Dt '+esc(T('(trong mặt phẳng)'))]),
  explain(st,p,d,lv,ctx){ return [{t:T('Hạt bị các phân tử nước chuyển động nhiệt hỗn loạn va chạm từ mọi phía; tổng lực va chạm không cân bằng và đổi liên tục nên hạt chuyển động hỗn loạn.')},{t:T('Nhiệt độ cao hơn hoặc hạt nhỏ hơn thì chuyển động Brown mạnh hơn (D lớn hơn).')}]; },
  poe:[{q:'Tăng nhiệt độ nước thì hạt chuyển động thế nào?',opts:[['more','Hỗn loạn mạnh hơn'],['less','Yếu hơn'],['same','Như cũ']],ans:'more',need:2,why:'Phân tử nước chuyển động nhiệt nhanh hơn nên va chạm mạnh hơn: D tỉ lệ với T.',mis:'Hạt tự chuyển động vì nó là vật sống: hạt phấn hoa chết hay hạt bụi cũng chuyển động Brown.'}],
  limits:['Độ nhớt của nước coi là 10⁻³ Pa·s ở mọi nhiệt độ','Chỉ xét chuyển động trong mặt phẳng quan sát'] });

/* 10. Mô hình phân rã phóng xạ */
R({ id:'ly.hn.phan-ra', time:'gen', rate:4, q:'Không biết hạt nhân nào sẽ phân rã, vì sao vẫn tính được chu kì bán rã?',
  params:[{k:'N0',l:'Số hạt nhân ban đầu',opts:[[100,'100'],[400,'400'],[2500,'2 500']],def:400},{k:'Th',l:'Chu kì bán rã',u:'phút',min:1,max:10,step:1,def:4,dec:0},{k:'batch',l:'Mỗi lượt',opts:[[1,'1 phút']],def:1},{k:'tmax',l:'Dừng sau',opts:[[20,'20 phút'],[40,'40 phút']],def:20}],
  qty:{t:{l:'Thời gian',u:'phút',dec:0},N:{l:'Số hạt chưa phân rã',dec:0},Nt:{l:'Theo định luật N₀·2^(−t/T)',dec:1},ratio:{l:'N / N₀',dec:3}}, show:['t','N','Nt','ratio'], rec:{cols:['t','N','Nt']},
  model:{ init(p,seed){ return {n:0,t:0,alive:new Uint8Array(p.N0).fill(1),N:p.N0,hist:[[0,p.N0]],r:K.rng(seed)}; },
    step(st,p){ if(st.t>=p.tmax) return; const q=1-Math.pow(2,-1/p.Th); for(let i=0;i<p.N0;i++) if(st.alive[i]&&st.r()<q){ st.alive[i]=0; st.N--; } st.t++; st.n=st.t; st.hist.push([st.t,st.N]); },
    derived(st,p){ return {valid:true,t:st.t,N:st.N,Nt:p.N0*Math.pow(2,-st.t/p.Th),ratio:st.N/p.N0}; }, done(st,p){ return st.t>=p.tmax; } },
  views:{ macro(c,W,H,st,p){ const n=p.N0, cols=Math.ceil(sqrt(n*W/H)), rows=Math.ceil(n/cols), cw=(W-20)/cols, ch=(H-30)/rows, r=Math.max(1.2,Math.min(cw,ch)*0.36);
      for(let i=0;i<n;i++){ const x=10+(i%cols+0.5)*cw, y=24+(Math.floor(i/cols)+0.5)*ch; K.dot(c,x,y,r,st.alive[i]?K.col(5):K.line()); } K.txt(c,'t = '+st.t+' '+T('phút')+'   N = '+st.N,12,12,{s:12,w:600,c:K.mut()}); },
    secondName:'Đồ thị N theo t',
    second(c,W,H,st,p){ const F=K.frame(c,W,H,{x0:0,x1:p.tmax,y0:0,y1:p.N0*1.05},{m:30,xl:T('phút'),yl:'N'}); K.plot(c,F,t=>p.N0*Math.pow(2,-t/p.Th),0,p.tmax,{c:K.col(2),dash:[6,4],w:1.6}); c.strokeStyle=K.col(1); c.lineWidth=2; c.beginPath(); st.hist.forEach((q,i)=>i?c.lineTo(F.X(q[0]),F.Y(q[1])):c.moveTo(F.X(q[0]),F.Y(q[1]))); c.stroke(); for(let k=1;k*p.Th<=p.tmax;k++){ K.seg(c,F.X(k*p.Th),F.Y(0),F.X(k*p.Th),F.Y(p.N0/Math.pow(2,k)),K.mut(),1,[3,3]); } } },
  card:(p,d,lv,ctx)=>K.card(['N = N₀ · 2<sup>−t/T</sup>',esc(T('Xác suất một hạt nhân phân rã trong mỗi phút'))+': 1 − 2<sup>−1/T</sup> = '+vn(1-Math.pow(2,-1/p.Th),3)]),
  explain(st,p,d,lv,ctx){ return [{t:T('Mỗi hạt nhân phân rã ngẫu nhiên, nhưng với rất nhiều hạt, cứ sau một chu kì bán rã số hạt còn lại giảm khoảng một nửa.')},{t:p.N0<=100?T('Với ít hạt nhân, số liệu lệch nhiều khỏi đường lí thuyết; tăng số hạt để thấy quy luật rõ hơn.'):T('Số hạt lớn nên đường thực nghiệm bám sát đường N₀·2^(−t/T).')}]; },
  poe:[{q:'Sau 2 chu kì bán rã, còn lại khoảng bao nhiêu phần số hạt nhân ban đầu?',opts:[['0','Không còn hạt nào'],['14','Khoảng một phần tư'],['12','Khoảng một nửa']],ans:'14',need:2,why:'Mỗi chu kì còn một nửa: ½ · ½ = ¼.',mis:'Hai lần “mất một nửa” là mất hết.'}],
  limits:['Các hạt nhân phân rã độc lập, xác suất không đổi theo thời gian','Thời gian xét theo từng phút'] });

MPS2.KL={sd,efield,tuM,etM,gocE,brD,QE,ME,KC};
MPS2.X=Object.assign(MPS2.X||{},{lamRGB});
})();
