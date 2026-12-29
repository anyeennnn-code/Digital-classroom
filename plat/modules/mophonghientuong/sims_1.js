/* ===== Mô phỏng viết mới, đợt 1a: 4 mục đầu theo hợp đồng của shell.js =====
   ly.co.nem-xien (thời gian liên tục, nghiệm giải tích) · ly.song.con-lac-don (liên tục, tích phân RK4, chu kì đúng theo tích phân elliptic)
   · hoa.ts.can-bang-no2 (liên tục, động học thuận – nghịch tiến tới cân bằng, Kc theo van ’t Hoff) · toan.xs.xac-suat-thuc-nghiem (theo số lần lặp, số ngẫu nhiên có hạt giống).
   Mỗi mục có ca vàng tính tay trong tests/t_gd6.js. */
(function(){
if(!window.MPS2) return;
const vn=MPS2.vn;
const PI=Math.PI, D2R=PI/180, T=(s,v)=>I18N.t(s,v), sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt;
const ink=()=>css('--ink'), mut=()=>css('--muted'), acc=()=>css('--accent');
const txt=(c,t,x,y,o)=>{ o=o||{}; c.fillStyle=o.c||ink(); c.font=(o.w||500)+' '+(o.s||12)+'px '+css('--f-body'); c.textAlign=o.a||'left'; c.textBaseline=o.b||'middle'; c.fillText(t,x,y); };
const arrow=(c,x1,y1,x2,y2,col,w)=>{ const L=Math.hypot(x2-x1,y2-y1); if(L<2) return; const a=Math.atan2(y2-y1,x2-x1); c.strokeStyle=col; c.fillStyle=col; c.lineWidth=w||2; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); c.beginPath(); c.moveTo(x2,y2); c.lineTo(x2-9*cos(a-0.4),y2-9*sin(a-0.4)); c.lineTo(x2-9*cos(a+0.4),y2-9*sin(a+0.4)); c.closePath(); c.fill(); };

/* ================= 1. Chuyển động ném ================= */
const proj={
  time(p){ const vy=p.v0*sin(p.a*D2R); return (vy+sqrt(vy*vy+2*p.g*p.h))/p.g; },
  R(p){ return p.v0*cos(p.a*D2R)*proj.time(p); },
  H(p){ const vy=p.v0*sin(p.a*D2R); return p.h+(vy>0?vy*vy/(2*p.g):0); },
  pos(p,t){ return [p.v0*cos(p.a*D2R)*t, p.h+p.v0*sin(p.a*D2R)*t-0.5*p.g*t*t]; } };
const projApply=[25,30,35,40,42,45,50].map(a=>[a, vn(proj.R({v0:13,a:a,h:2,g:9.8}),2)]);
MPS2.reg({ id:'ly.co.nem-xien', time:'cont', tscale:1,
  q:'Ném một vật với cùng vận tốc, chếch lên góc bao nhiêu thì vật bay xa nhất?',
  levels:[{k:'VL10',l:'Vật lí 10'}],
  params:[{k:'v0',l:'Vận tốc ban đầu',u:'m/s',min:5,max:30,step:1,def:15,dec:0},{k:'a',l:'Góc ném',u:'°',min:0,max:90,step:1,def:45,dec:0},{k:'h',l:'Độ cao ban đầu',u:'m',min:0,max:20,step:0.5,def:0,dec:1},{k:'g',l:'Nơi ném',opts:[[9.8,'Trái Đất (g = 9,8 m/s²)'],[1.6,'Mặt Trăng (g = 1,6 m/s²)']],def:9.8}],
  qty:{v0:{l:'Vận tốc ban đầu',u:'m/s',dec:0},a:{l:'Góc ném',u:'°',dec:0},h:{l:'Độ cao ban đầu',u:'m',dec:1},g:{l:'Gia tốc rơi tự do',u:'m/s²',dec:1},R:{l:'Tầm xa',u:'m',dec:2},H:{l:'Độ cao cực đại',u:'m',dec:2},Tf:{l:'Thời gian bay',u:'s',dec:2},x:{l:'Hoành độ',u:'m',dec:2},y:{l:'Độ cao',u:'m',dec:2}},
  show:['R','H','Tf'], rec:{cols:['a','v0','h','R','H','Tf']}, sweep:{k:'a',vals:[15,30,45,60,75],l:'Quét góc ném 15° – 75°'},
  model:{ init(p){ return {t:0,x:0,y:p.h,done:false}; },
    step(st,p,dt){ if(st.done) return; const Tf=proj.time(p); st.t=Math.min(Tf,st.t+dt); const q=proj.pos(p,st.t); st.x=q[0]; st.y=Math.max(0,q[1]); if(st.t>=Tf-1e-12){ st.done=true; st.y=0; } },
    derived(st,p){ if(p.v0<=0) return {valid:false,why:'Vận tốc ban đầu phải lớn hơn 0.'}; return {valid:true,R:proj.R(p),H:proj.H(p),Tf:proj.time(p),x:st.x,y:st.y,vx:p.v0*cos(p.a*D2R),vy:p.v0*sin(p.a*D2R)-p.g*st.t}; },
    done(st){ return st.done; } },
  views:{ secondName:'Phân tích chuyển động',
    macro(c,W,H,st,p,d,ctx){ const R=Math.max(d.R*1.08,8), Hm=Math.max(d.H*1.25,4), m=34, s=Math.min((W-2*m)/R,(H-2*m)/Hm), X=x=>m+x*s, Y=y=>H-m-y*s;
      c.strokeStyle=ink(); c.lineWidth=1.4; c.beginPath(); c.moveTo(m-10,Y(0)); c.lineTo(W-8,Y(0)); c.stroke();
      const st5=Math.pow(10,Math.floor(Math.log10(R/4))), stp=R/st5>8?st5*2:st5; for(let v=0;v<=R;v+=stp){ c.beginPath(); c.moveTo(X(v),Y(0)); c.lineTo(X(v),Y(0)+5); c.stroke(); txt(c,vn(v,stp<1?1:0),X(v),Y(0)+15,{a:'center',s:10,c:mut()}); } txt(c,'m',W-14,Y(0)+15,{s:10,c:mut()});
      if(p.h>0){ c.fillStyle=css('--panel'); c.fillRect(m-24,Y(p.h),24,Y(0)-Y(p.h)); c.strokeStyle=mut(); c.strokeRect(m-24,Y(p.h),24,Y(0)-Y(p.h)); }
      if(ctx.sym){ c.setLineDash([5,4]); c.strokeStyle=mut(); c.lineWidth=1.2; c.beginPath(); for(let i=0;i<=60;i++){ const q=proj.pos(p,d.Tf*i/60); i?c.lineTo(X(q[0]),Y(Math.max(0,q[1]))):c.moveTo(X(q[0]),Y(q[1])); } c.stroke(); c.setLineDash([]); }
      c.strokeStyle=acc(); c.lineWidth=2.2; c.beginPath(); for(let i=0;i<=80;i++){ const tt=st.t*i/80, q=proj.pos(p,tt); i?c.lineTo(X(q[0]),Y(Math.max(0,q[1]))):c.moveTo(X(q[0]),Y(q[1])); } c.stroke();
      const bx=X(st.x), by=Y(st.y); c.fillStyle=css('--c2')||'#D2492F'; c.beginPath(); c.arc(bx,by,7,0,7); c.fill();
      if(ctx.sym&&!st.done){ const k=Math.min(3.2,60/Math.max(1,p.v0)); arrow(c,bx,by,bx+d.vx*k,by,css('--c1'),2); arrow(c,bx,by,bx,by-d.vy*k,css('--c3'),2); txt(c,'v',bx+d.vx*k+6,by,{s:11,w:700,c:css('--c1')}); txt(c,'y',bx+4,by-d.vy*k-6,{s:10,c:css('--c3')}); }
      if(st.done) txt(c,T('Tầm xa')+' R = '+ctx.f('R',d.R),X(d.R),Y(0)-14,{a:'right',w:700}); },
    second(c,W,H,st,p,d){ const n=12, top=26, m=30, R=Math.max(d.R,1e-6), Hm=Math.max(d.H,1e-6);
      txt(c,T('Hình chiếu trên phương ngang (cách đều)'),m,12,{s:11,c:mut()}); txt(c,T('Hình chiếu trên phương thẳng đứng'),m,H-10,{s:11,c:mut()});
      c.strokeStyle=css('--line'); c.beginPath(); c.moveTo(m,top+10); c.lineTo(W-10,top+10); c.moveTo(m,top+28); c.lineTo(m,H-24); c.stroke();
      for(let i=0;i<=n;i++){ const tt=d.Tf*i/n; if(tt>st.t+1e-9) break; const q=proj.pos(p,tt); const xx=m+q[0]/R*(W-m-20), yy=H-28-(Math.max(0,q[1])/Hm)*(H-top-60);
        c.fillStyle=css('--c1'); c.beginPath(); c.arc(xx,top+10,4,0,7); c.fill(); c.fillStyle=css('--c3'); c.beginPath(); c.arc(m,yy,4,0,7); c.fill(); c.globalAlpha=0.25; c.fillStyle=ink(); c.beginPath(); c.arc(xx,yy,3,0,7); c.fill(); c.globalAlpha=1; } } },
  card(p,d,lv,ctx){ return '<p><b>'+esc(T('Phương ngang'))+':</b> x = v₀cos α · t (a<sub>x</sub> = 0)</p><p><b>'+esc(T('Phương thẳng đứng'))+':</b> y = h + v₀sin α · t − ½gt² (a<sub>y</sub> = −g)</p>'
    +'<p>'+esc(T('Giữ cố định'))+': g = '+ctx.f('g',p.g)+'; '+esc(T('bỏ qua sức cản không khí'))+'.</p>'+(d.valid?'<p>R = '+ctx.f('R',d.R)+'; H = '+ctx.f('H',d.H)+'; t = '+ctx.f('Tf',d.Tf)+'</p>':''); },
  graph(st,p,recs){ const cur=[]; for(let a=0;a<=90;a+=2) cur.push([a,proj.R(Object.assign({},p,{a:a}))]); const R=recs.filter(r=>r.v0===p.v0&&r.h===p.h); return {x0:0,x1:90,series:[{pts:cur,dash:true,w:1.6}].concat(R.length?[{type:'dot',pts:R.map(r=>[r.a,r.R]),color:css('--c2')}]:[]),xlab:T('Góc ném α (°)'),ylab:T('Tầm xa R (m)'),legend:[[T('Theo mô hình (cùng v₀, h)'),css('--c1')]].concat(R.length?[[T('Các lần ghi'),css('--c2')]]:[])}; },
  explain(st,p,d,lv,ctx){ const L=[]; L.push({t:T('Theo phương ngang không có lực tác dụng nên vận tốc vₓ = {v} không đổi: các hình chiếu trên mặt đất cách đều nhau.',{v:ctx.f('v0',d.vx).replace(/ m\/s$/,'')+' m/s'})});
    L.push({t:T('Theo phương thẳng đứng, trọng lực gây gia tốc g = {g} hướng xuống: vật lên chậm dần rồi rơi nhanh dần.',{g:ctx.f('g',p.g)})});
    if(p.a===90) L.push({t:T('Ném thẳng đứng: thành phần vận tốc ngang bằng 0 nên tầm xa bằng 0.')});
    else if(p.h===0&&p.a===45) L.push({t:T('Ném từ mặt đất, góc 45° cho tầm xa lớn nhất với cùng vận tốc ban đầu.')});
    else if(p.h===0&&p.a>0) L.push({t:T('Ném từ mặt đất, hai góc phụ nhau {a}° và {b}° cho cùng tầm xa; góc lớn hơn bay cao và lâu hơn.',{a:p.a,b:90-p.a})});
    if(p.h>0&&p.a>0) L.push({t:T('Khi điểm ném cao hơn mặt đất, góc cho tầm xa lớn nhất nhỏ hơn 45°.')});
    return L; },
  poe:[{q:'Với cùng vận tốc ban đầu, ném từ mặt đất, góc ném nào cho tầm xa lớn nhất?',opts:[['30','30°'],['45','45°'],['60','60°'],['big','Góc càng lớn càng xa']],ans:'45',need:3,
    why:'Tầm xa R = v₀² sin 2α / g lớn nhất khi sin 2α = 1, tức α = 45°.',mis:'Ném càng dốc thì càng xa: góc lớn làm vật bay cao nhưng thành phần vận tốc ngang nhỏ nên rơi gần.'}],
  apply:{t:'Vận động viên đẩy tạ từ độ cao khoảng 2 m với vận tốc 13 m/s. Bảng dưới là tầm xa tính theo mô hình ở các góc khác nhau.',table:{cols:['Góc ném (°)','Tầm xa (m)'],rows:projApply},
    q:'Vì sao vận động viên đẩy tạ ở góc khoảng 40° chứ không phải 45°?',opts:[['a','Vì điểm ném cao hơn mặt đất nên góc cho tầm xa lớn nhất nhỏ hơn 45°'],['b','Vì góc 45° làm quả tạ bay chậm hơn'],['c','Vì khối lượng quả tạ làm thay đổi góc tốt nhất']],ans:'a',
    why:'Điểm ném cao hơn điểm rơi nên vật bay lâu hơn; giảm góc một chút làm tăng thành phần vận tốc ngang nên tầm xa lớn hơn. Khối lượng không có trong công thức của mô hình.'},
  limits:['Sức cản của không khí','Kích thước và sự quay của vật (coi là chất điểm)','Độ cong của Trái Đất; g coi là không đổi'] });

/* ================= 2. Con lắc đơn ================= */
function ellK(k){ let a=1, b=sqrt(1-k*k); for(let i=0;i<20;i++){ const an=(a+b)/2; b=sqrt(a*b); a=an; } return PI/(2*a); }
const pend={ T0:p=>2*PI*sqrt(p.l/p.g), Tex:p=>4*sqrt(p.l/p.g)*ellK(sin(p.a0*D2R/2)) };
const acc2=(th,p)=>-(p.g/p.l)*sin(th);
const pendApply=[0.990,0.994,1.000,1.006].map(l=>[vn(l,3),vn(pend.Tex({l:l,g:9.787,a0:3}),4)]);
MPS2.reg({ id:'ly.song.con-lac-don', time:'cont', tscale:1,
  q:'Quả nặng to hơn có làm con lắc đung đưa nhanh hơn không?',
  levels:[{k:'VL11',l:'Vật lí 11 (mở rộng)'}],
  params:[{k:'l',l:'Chiều dài dây',u:'m',min:0.2,max:2,step:0.05,def:1,dec:2},{k:'a0',l:'Biên độ góc',u:'°',min:2,max:60,step:1,def:10,dec:0},{k:'m',l:'Khối lượng quả nặng',u:'kg',min:0.05,max:0.5,step:0.05,def:0.1,dec:2},{k:'g',l:'Nơi đặt con lắc',opts:[[9.8,'Trái Đất (g = 9,8 m/s²)'],[1.62,'Mặt Trăng (g = 1,62 m/s²)']],def:9.8}],
  qty:{l:{l:'Chiều dài dây',u:'m',dec:2},a0:{l:'Biên độ góc',u:'°',dec:0},m:{l:'Khối lượng',u:'kg',dec:2},g:{l:'Gia tốc rơi tự do',u:'m/s²',dec:2},T:{l:'Chu kì',u:'s',dec:3},T0:{l:'Chu kì khi dao động nhỏ',u:'s',dec:3},vmax:{l:'Tốc độ cực đại',u:'m/s',dec:2},W:{l:'Cơ năng',u:'J',dec:3},Tm:{l:'Chu kì đếm trên mô hình',u:'s',dec:3}},
  show:['T','T0','vmax','W'], rec:{cols:['l','a0','m','T']}, sweep:{k:'l',vals:[0.25,0.5,1,1.5,2],l:'Quét chiều dài 0,25 – 2 m'},
  model:{ init(p){ return {t:0,th:p.a0*D2R,w:0,cross:[],Tm:null,trail:[]}; },
    step(st,p,dt){ const f=(th,w)=>[w,acc2(th,p)]; const k1=f(st.th,st.w), k2=f(st.th+k1[0]*dt/2,st.w+k1[1]*dt/2), k3=f(st.th+k2[0]*dt/2,st.w+k2[1]*dt/2), k4=f(st.th+k3[0]*dt,st.w+k3[1]*dt);
      const th0=st.th; st.th+=dt/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]); st.w+=dt/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1]); st.t+=dt;
      if(th0>0&&st.th<=0){ const tc=st.t-dt*st.th/(st.th-th0); st.cross.push(tc); if(st.cross.length>=2) st.Tm=st.cross[st.cross.length-1]-st.cross[st.cross.length-2]; if(st.cross.length>6) st.cross.shift(); } },
    derived(st,p){ if(p.l<=0||p.g<=0) return {valid:false,why:'Chiều dài dây phải lớn hơn 0.'}; const h=p.l*(1-cos(p.a0*D2R)); return {valid:true,T:pend.Tex(p),T0:pend.T0(p),Tm:st.Tm,W:p.m*p.g*h,vmax:sqrt(2*p.g*h),Wt:p.m*p.g*p.l*(1-cos(st.th)),Wd:0.5*p.m*Math.pow(p.l*st.w,2)}; },
    sweepDone(st){ return st.Tm!=null; } },
  views:{ secondName:'Năng lượng',
    macro(c,W,H,st,p,d,ctx){ const ox=W/2, oy=24, L=(H-70)*p.l/2, bx=ox+L*sin(st.th), by=oy+L*cos(st.th);
      c.fillStyle=css('--panel'); c.fillRect(ox-60,oy-10,120,10); c.strokeStyle=mut(); c.strokeRect(ox-60,oy-10,120,10);
      if(ctx.sym){ c.setLineDash([4,4]); c.strokeStyle=mut(); c.beginPath(); c.moveTo(ox,oy); c.lineTo(ox,oy+L+20); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(ox,oy,40,PI/2,PI/2-st.th,st.th>0); c.stroke(); txt(c,'θ',ox+(st.th>0?10:-18),oy+52,{c:mut()}); }
      c.strokeStyle=ink(); c.lineWidth=1.4; c.beginPath(); c.moveTo(ox,oy); c.lineTo(bx,by); c.stroke();
      const r=8+p.m*28, g=c.createRadialGradient(bx-r*0.3,by-r*0.3,1,bx,by,r); g.addColorStop(0,'#E6EAEE'); g.addColorStop(1,'#5A6068'); c.fillStyle=g; c.beginPath(); c.arc(bx,by,r,0,7); c.fill();
      if(ctx.sym){ arrow(c,bx,by,bx,by+40,css('--c2'),2); txt(c,'P = mg',bx+6,by+40,{s:11,c:css('--c2')}); }
      txt(c,'l = '+ctx.f('l',p.l),12,H-14,{s:12,c:mut()}); },
    second(c,W,H,st,p,d,ctx){ const B=[[T('Wđ'),d.Wd,css('--c1')],[T('Wt'),d.Wt,css('--c3')],['W',d.W,css('--c5')]], top=24, bh=H-64, bw=Math.min(60,(W-60)/4);
      txt(c,T('Động năng, thế năng, cơ năng'),12,12,{s:11,c:mut()});
      B.forEach((b,i)=>{ const x=30+i*(bw+24), h=d.W>0?b[1]/d.W*bh:0; c.fillStyle=css('--panel'); c.fillRect(x,top,bw,bh); c.fillStyle=b[2]; c.fillRect(x,top+bh-h,bw,h); txt(c,b[0],x+bw/2,top+bh+14,{a:'center',w:700}); }); } },
  card(p,d,lv,ctx){ return '<p>θ″ = −(g/l)·sin θ</p><p>'+esc(T('Dao động nhỏ'))+': T₀ = 2π√(l/g) = '+ctx.f('T0',d.T0)+'</p><p>'+esc(T('Biên độ bất kì'))+': T = 4√(l/g)·K(sin(θ₀/2)) = '+ctx.f('T',d.T)+'</p><p>'+esc(T('Giữ cố định'))+': g = '+ctx.f('g',p.g)+'; '+esc(T('không có ma sát nên cơ năng không đổi'))+'.</p>'; },
  graph(st,p,recs){ const cur=[]; for(let l=0.1;l<=2.001;l+=0.05) cur.push([l,pend.T0(Object.assign({},p,{l:l}))]); return {x0:0,x1:2,series:[{pts:cur,dash:true,w:1.6}].concat(recs.length?[{type:'dot',pts:recs.map(r=>[r.l,r.T]),color:css('--c2')}]:[]),xlab:T('Chiều dài dây l (m)'),ylab:T('Chu kì T (s)'),legend:[[T('T₀ = 2π√(l/g)'),css('--c1')]].concat(recs.length?[[T('Các lần ghi'),css('--c2')]]:[])}; },
  explain(st,p,d,lv,ctx){ const L=[]; L.push({t:T('Chu kì T = {T}. Với dao động nhỏ, T ≈ 2π√(l/g) = {T0}: chu kì phụ thuộc chiều dài dây và g, không phụ thuộc khối lượng quả nặng.',{T:ctx.f('T',d.T),T0:ctx.f('T0',d.T0)})});
    const ms={}; ctx.recs.forEach(r=>{ const k=r.l+'|'+r.a0; (ms[k]=ms[k]||new Set()).add(r.m); }); if(Object.values(ms).some(s=>s.size>1)) L.push({t:T('Các lần ghi cùng chiều dài, cùng biên độ nhưng khác khối lượng cho cùng một chu kì.')});
    if(p.a0>15) L.push({warn:1,t:T('Biên độ {a}° khá lớn: chu kì thật dài hơn công thức dao động nhỏ khoảng {pct} %.',{a:p.a0,pct:vn((d.T/d.T0-1)*100,1)})});
    L.push({t:T('Ở vị trí thấp nhất thế năng nhỏ nhất, động năng lớn nhất (tốc độ {v}); tổng cơ năng {W} không đổi vì bỏ qua ma sát.',{v:ctx.f('vmax',d.vmax),W:ctx.f('W',d.W)})});
    return L; },
  poe:[{q:'Tăng khối lượng quả nặng gấp đôi (giữ nguyên chiều dài dây) thì chu kì dao động thay đổi thế nào?',opts:[['up','Tăng'],['down','Giảm'],['same','Không đổi']],ans:'same',need:2,
    why:'Chu kì T = 2π√(l/g) không chứa khối lượng: trọng lực và quán tính cùng tỉ lệ với m.',mis:'Vật nặng dao động nhanh hơn: vật nặng hơn chịu trọng lực lớn hơn nhưng cũng cần lực lớn hơn để tăng tốc, hai tác dụng bù nhau.'}],
  apply:{t:'Một đồng hồ quả lắc chạy đúng khi thanh treo dài 1,000 m. Bảng dưới là chu kì tính theo mô hình (g = 9,787 m/s²) khi thanh treo dài ra hoặc ngắn lại.',table:{cols:['Chiều dài (m)','Chu kì (s)'],rows:pendApply},
    q:'Mùa hè thanh treo dãn nở nên đồng hồ chạy chậm. Phải chỉnh thế nào?',opts:[['a','Rút ngắn thanh treo để giảm chu kì'],['b','Kéo dài thanh treo'],['c','Thay quả lắc nặng hơn']],ans:'a',
    why:'Thanh treo dãn làm l tăng nên chu kì tăng, đồng hồ chậm; rút ngắn l để chu kì trở lại như cũ. Khối lượng quả lắc không ảnh hưởng tới chu kì.'},
  limits:['Ma sát ở điểm treo và sức cản không khí','Khối lượng và độ giãn của dây','Kích thước quả nặng (coi là chất điểm)'] });

/* ================= 3. Cân bằng 2NO₂ ⇌ N₂O₄ ================= */
const NO={ K298:164, DH:-57.2e3, R:8.314, kf:40,
  Kc(T){ return NO.K298*Math.exp((-NO.DH/NO.R)*(1/T-1/298)); },
  eq(Ctot,K){ const b=4*K*Ctot+1, x=(b-sqrt(b*b-16*K*K*Ctot*Ctot))/(8*K); return {a:Ctot-2*x,b:x}; } };
const noApply=[273,298,323,348,373].map(Tk=>{ const e=NO.eq(0.05,NO.Kc(Tk)); return [Tk, vn(e.a/(e.a+e.b)*100,1)]; });
/* thủy phân sodium acetate: CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻, K = Kw / Ka. pKw theo nhiệt độ là số liệu tra bảng (0 – 100 °C), pKa của acetic acid gần như không đổi: 4,76 */
const PKW=[[273,14.94],[283,14.53],[298,14.00],[313,13.53],[333,13.02],[353,12.60],[373,12.26]];
const AC={ pKw(T){ for(let i=1;i<PKW.length;i++) if(T<=PKW[i][0]){ const a=PKW[i-1], b=PKW[i]; return a[1]+(b[1]-a[1])*(T-a[0])/(b[0]-a[0]); } return PKW[PKW.length-1][1]; },
  K(T){ return Math.pow(10,4.76-AC.pKw(T)); }, x(C,T){ const K=AC.K(T); return (-K+sqrt(K*K+4*K*C))/2; } };
const mauPP=oh=>Math.max(0.05,Math.min(0.92,0.12+0.4*Math.log10(Math.max(1e-9,oh)/1e-6)));   // độ đậm màu hồng theo [OH⁻]
MPS2.K1={AC:AC,mauPP:mauPP};
MPS2.reg({ id:'hoa.ts.can-bang-no2', time:'cont', tscale:1,
  q:'Vì sao bình khí NO₂ nâu đậm hơn khi ngâm nước nóng và nhạt đi khi ngâm nước đá?',
  levels:[{k:'H11',l:'Hóa học 11'}],
  q2:p=>p.he==='ac'&&'Vì sao dung dịch CH₃COONa có phenolphthalein hồng đậm hơn khi ngâm nước nóng?',
  params:[{k:'he',l:'Phản ứng',opts:[['no2','2NO₂ ⇌ N₂O₄'],['ac','Thủy phân sodium acetate (CH₃COONa)']],def:'no2',cu:'no2',reset:true},{k:'T',l:'Nhiệt độ',u:'K',min:273,max:373,step:1,def:298,dec:0},{k:'C',l:'Nồng độ NO₂ ban đầu',u:'mol/L',min:0.02,max:0.1,step:0.005,def:0.05,dec:3,reset:true,hide:p=>p.he==='ac'},{k:'Vf',l:'Thể tích so với ban đầu',min:0.5,max:1,step:0.05,def:1,dec:2,hide:p=>p.he==='ac'},{k:'Cm',l:'Nồng độ CH₃COONa',u:'mol/L',min:0.05,max:0.5,step:0.05,def:0.1,dec:2,reset:true,hide:p=>p.he!=='ac'}],
  qty:{T:{l:'Nhiệt độ',u:'K',dec:0},C:{l:'Nồng độ NO₂ ban đầu',u:'mol/L',dec:3},Vf:{hide:p=>p.he==='ac',l:'Thể tích so với ban đầu',dec:2},a:{hide:p=>p.he==='ac',l:'[NO₂]',u:'mol/L',dec:4},b:{hide:p=>p.he==='ac',l:'[N₂O₄]',u:'mol/L',dec:4},Kc:{hide:p=>p.he==='ac',l:'Hằng số cân bằng Kc',dec:1},Q:{hide:p=>p.he==='ac',l:'Thương số phản ứng Q',dec:1},pa:{hide:p=>p.he==='ac',l:'Tỉ lệ số mol NO₂',u:'%',dec:1},Cm:{hide:p=>p.he!=='ac',l:'Nồng độ CH₃COONa',u:'mol/L',dec:2},oh:{hide:p=>p.he!=='ac',l:'[OH⁻]',u:'µmol/L',dec:1},hp:{hide:p=>p.he!=='ac',l:'Tỉ lệ ion CH₃COO⁻ bị thủy phân',u:'%',dec:4},Kh:{hide:p=>p.he!=='ac',l:'Hằng số cân bằng K (×10⁻¹⁰)',dec:1}},
  show:['a','b','Q','Kc','oh','hp','Kh'], rec:{cols:['T','Vf','a','b','Kc','pa','Cm','oh','hp','Kh'],bo:'he'}, sweep:{k:'T',vals:[273,298,323,348,373],l:'Quét nhiệt độ 273 – 373 K'},
  keepState(st,p,k){ if(p.he==='ac'){ st.eq=false; return; } if(k==='Vf'){ const r=(st.Vf||1)/p.Vf; st.a*=r; st.b*=r; st.Vf=p.Vf; } st.eq=false; },
  model:{ init(p){ if(p.he==='ac'){ const x=AC.x(p.Cm,298); return {t:0,x:x,hist:[[0,x]],eq:false}; } const e=NO.eq(p.C,NO.K298); return {t:0,a:e.a/p.Vf,b:e.b/p.Vf,Vf:p.Vf,hist:[[0,e.a/p.Vf,e.b/p.Vf]],eq:false}; },
    step(st,p,dt){ if(p.he==='ac'){ const xe=AC.x(p.Cm,p.T); st.x+=(xe-st.x)*Math.min(1,2*dt); st.t+=dt; st.eq=Math.abs(xe-st.x)<0.002*xe; const g=st.hist; if(st.t-g[g.length-1][0]>=0.05){ g.push([st.t,st.x]); if(g.length>600) g.shift(); } return; } const K=NO.Kc(p.T), r=NO.kf*st.a*st.a-NO.kf/K*st.b; st.b+=r*dt; st.a-=2*r*dt; st.t+=dt; st.eq=Math.abs(r)<1e-7; const h=st.hist; if(st.t-h[h.length-1][0]>=0.05){ h.push([st.t,st.a,st.b]); if(h.length>600) h.shift(); } },
    derived(st,p){ if(p.he==='ac'){ const x=st.x; return {valid:true,oh:x*1e6,oh25:AC.x(p.Cm,298)*1e6,hp:x/p.Cm*100,Kh:AC.K(p.T)*1e10,Cm:p.Cm,Qh:x*x/(p.Cm-x)*1e10}; } const K=NO.Kc(p.T); if(st.a<=0) return {valid:false,why:'Nồng độ phải dương.'}; return {valid:true,a:st.a,b:st.b,Kc:K,Q:st.b/(st.a*st.a),pa:st.a/(st.a+st.b)*100,eq:NO.eq(st.a+2*st.b,K)}; },
    done(st){ return st.eq&&st.t>0.3; } },
  views:{ secondName:'Mức hạt (vi mô)',
    macro(c,W,H,st,p,d,ctx){ if(p.he==='ac'){ [[W*0.28,d.oh25,T('Ống so sánh')+' · 25 °C'],[W*0.7,d.oh,ctx.f('T',p.T)]].forEach(q=>{ c.fillStyle='rgba(214,51,132,'+mauPP(q[1]*1e-6)+')'; c.fillRect(q[0]-18,H*0.35,36,H*0.42); c.strokeStyle=ink(); c.lineWidth=1.6; c.strokeRect(q[0]-18,H*0.16,36,H*0.61); txt(c,q[2],q[0],H-18,{a:'center',s:12}); }); txt(c,T('Dung dịch CH₃COONa có phenolphthalein'),12,14,{s:11,c:mut()}); return; }
      const cx=W/2, cy=H/2+6, hot=(p.T-273)/100, bath=c.createLinearGradient(0,cy,0,H); bath.addColorStop(0,'rgba('+Math.round(80+170*hot)+','+Math.round(150-60*hot)+','+Math.round(230-200*hot)+',.28)'); bath.addColorStop(1,'rgba('+Math.round(80+170*hot)+','+Math.round(150-60*hot)+','+Math.round(230-200*hot)+',.45)');
      c.fillStyle=bath; c.fillRect(30,cy-10,W-60,H-cy-14); txt(c,T(hot>0.5?'Nước nóng':hot<0.25?'Nước đá':'Nước')+' · '+ctx.f('T',p.T),40,H-24,{s:11,c:mut()});
      const L=(W-120)*p.Vf, x0=cx-(W-120)/2; c.fillStyle='rgba(150,60,20,'+Math.min(0.92,d.a/0.05*0.85)+')'; c.fillRect(x0,cy-32,L,64);
      c.strokeStyle=css('--ink'); c.lineWidth=1.6; c.strokeRect(x0,cy-34,W-120,68); c.fillStyle=css('--panel'); c.fillRect(x0+L,cy-30,8,60); c.fillRect(x0+L+8,cy-4,(W-120)-L+28,8); c.strokeRect(x0+L,cy-30,8,60);
      txt(c,T('Xi lanh kín chứa NO₂ và N₂O₄'),x0,cy-48,{s:11,c:mut()}); },
    second(c,W,H,st,p,d,ctx){ if(p.he==='ac'){ const N=40, n=Math.min(N,Math.round(N*st.x/p.Cm*1500)), r=MPK.rng(7), t=st.t; txt(c,'CH₃COO⁻: '+(N-n)+'   CH₃COOH: '+n+'   OH⁻: '+n,12,12,{s:11,c:mut()}); txt(c,T('Số hạt CH₃COOH, OH⁻ vẽ tăng 1 500 lần so với thực tế'),12,H-10,{s:10.5,c:mut()});
        const put=(k,lab,col,R)=>{ for(let i=0;i<k;i++){ const x=20+r()*(W-40)+Math.sin(t*2+i)*2, y=36+r()*(H-66)+Math.cos(t*2+i)*2; MPK.dot(c,x,y,R,col); MPK.txt(c,lab,x,y,{a:'center',s:9,w:700,c:'#fff'}); } }; put(N-n,'Ac⁻','#5C7CFA',10); put(n,'HAc','#868E96',10); put(n,'OH⁻','#D6336C',10); return; }
      const N=80, tot=st.a+2*st.b, nA=Math.round(N*st.a/tot), nB=Math.round((N-nA)/2), r=(seed=>()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; })(7), t=st.t;
      txt(c,'NO₂: '+nA+'   N₂O₄: '+nB,12,12,{s:11,c:mut()}); const bw=(W-24)*p.Vf;
      c.strokeStyle=css('--line'); c.strokeRect(12,24,bw,H-36);
      for(let i=0;i<nA+nB;i++){ const x=12+8+r()*(bw-16), y=32+r()*(H-52), jx=Math.sin(t*3+i)*3, jy=Math.cos(t*2.6+i*1.7)*3;
        if(i<nA){ c.fillStyle='#A0461E'; c.beginPath(); c.arc(x+jx,y+jy,5,0,7); c.fill(); }
        else { c.fillStyle='#C9CED6'; c.strokeStyle='#7D858F'; c.beginPath(); c.arc(x+jx-4,y+jy,4.5,0,7); c.arc(x+jx+4,y+jy,4.5,0,7); c.fill(); c.stroke(); } } } },
  card(p,d,lv,ctx){ if(p.he==='ac') return '<p>CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ ('+esc(T('chiều thuận thu nhiệt'))+')</p><p>K = [CH₃COOH][OH⁻] / [CH₃COO⁻] = '+ctx.n('Kh',d.Kh)+' · 10⁻¹⁰ '+esc(T('ở'))+' '+ctx.f('T',p.T)+'</p><p>[OH⁻] = '+ctx.f('oh',d.oh)+'</p><p>HAc: CH₃COOH; Ac⁻: CH₃COO⁻</p>';
    return '<p>2NO₂ ('+esc(T('nâu đỏ'))+') ⇌ N₂O₄ ('+esc(T('không màu'))+'), ΔH = −57,2 kJ/mol</p><p>Kc = [N₂O₄] / [NO₂]² = '+ctx.f('Kc',d.Kc)+' '+esc(T('ở'))+' '+ctx.f('T',p.T)+'</p><p>Q = '+ctx.f('Q',d.Q)+' → '+esc(T(Math.abs(d.Q-d.Kc)/d.Kc<0.02?'Q ≈ Kc: cân bằng':d.Q<d.Kc?'Q < Kc: chiều thuận':'Q > Kc: chiều nghịch'))+'</p><p>'+esc(T('Kc chỉ phụ thuộc nhiệt độ (phương trình van ’t Hoff).'))+'</p>'; },
  graph(st,p){ const h=st.hist; if(p.he==='ac') return {x0:0,x1:Math.max(2,h[h.length-1][0]),y0:0,series:[{pts:h.map(q=>[q[0],q[1]*1e6]),color:'#D6336C'}],xlab:T('Thời gian t (s)'),ylab:'[OH⁻] (µmol/L)',legend:[['[OH⁻]','#D6336C']]}; return {x0:0,x1:Math.max(2,h[h.length-1][0]),series:[{pts:h.map(q=>[q[0],q[1]]),color:'#A0461E'},{pts:h.map(q=>[q[0],q[2]]),color:css('--c1')}],xlab:T('Thời gian t (s)'),ylab:T('Nồng độ (mol/L)'),legend:[['[NO₂]','#A0461E'],['[N₂O₄]',css('--c1')]]}; },
  explain(st,p,d,lv,ctx){ if(p.he==='ac'){ const r=d.Qh/d.Kh; return [{t:T('Ion CH₃COO⁻ nhận H⁺ của nước tạo ra OH⁻ nên dung dịch có môi trường base, làm phenolphthalein có màu hồng.')},{t:r<0.98?T('Đang nóng lên: phản ứng thuận mạnh hơn, [OH⁻] tăng nên màu hồng đậm dần.'):r>1.02?T('Đang nguội đi: phản ứng nghịch mạnh hơn, [OH⁻] giảm nên màu hồng nhạt dần.'):p.T>300?T('Phản ứng thủy phân thu nhiệt: đun nóng, cân bằng chuyển dịch theo chiều thuận nên [OH⁻] lớn hơn, màu hồng đậm hơn ống ở 25 °C.'):p.T<296?T('Làm lạnh, cân bằng chuyển dịch theo chiều nghịch (tỏa nhiệt) nên [OH⁻] nhỏ hơn, màu hồng nhạt hơn ống ở 25 °C.'):T('Ở 25 °C chỉ một phần rất nhỏ ion CH₃COO⁻ bị thủy phân ({h}) nên màu hồng nhạt.',{h:ctx.f('hp',d.hp)})}]; }
    const L=[], rel=Math.abs(d.Q-d.Kc)/d.Kc;
    if(rel<0.02) L.push({t:T('Hệ đã cân bằng: Q ≈ Kc = {K}; tốc độ phản ứng thuận bằng tốc độ phản ứng nghịch nên màu không đổi nữa.',{K:ctx.f('Kc',d.Kc)})});
    else if(d.Q<d.Kc) L.push({t:T('Q = {Q} nhỏ hơn Kc = {K}: phản ứng thuận (tạo N₂O₄) đang mạnh hơn nên màu nâu nhạt dần.',{Q:ctx.f('Q',d.Q),K:ctx.f('Kc',d.Kc)})});
    else L.push({t:T('Q = {Q} lớn hơn Kc = {K}: phản ứng nghịch mạnh hơn, NO₂ sinh ra thêm nên màu nâu đậm dần.',{Q:ctx.f('Q',d.Q),K:ctx.f('Kc',d.Kc)})});
    if(p.T>298) L.push({t:T('Nhiệt độ cao hơn 298 K: cân bằng chuyển dịch theo chiều thu nhiệt (chiều nghịch) nên NO₂ nhiều hơn, khí nâu đậm hơn.')});
    if(p.T<298) L.push({t:T('Nhiệt độ thấp hơn 298 K: cân bằng chuyển dịch theo chiều tỏa nhiệt (tạo N₂O₄) nên khí nâu nhạt hơn.')});
    if(p.Vf<1) L.push({t:T('Nén thể tích: lúc đầu màu đậm lên vì nồng độ tăng, sau đó cân bằng chuyển dịch về phía ít phân tử khí hơn (N₂O₄) nên màu nhạt bớt.')});
    return L; },
  poe:[{q:'Ngâm bình chứa NO₂ vào nước đá thì màu nâu của khí trong bình thay đổi thế nào?',opts:[['dark','Đậm hơn'],['light','Nhạt hơn'],['same','Không đổi']],ans:'light',need:2,
    why:'Phản ứng 2NO₂ → N₂O₄ tỏa nhiệt; hạ nhiệt độ làm cân bằng chuyển dịch theo chiều tỏa nhiệt (tạo N₂O₄ không màu) nên màu nâu nhạt đi.',mis:'Lạnh làm phản ứng dừng nên màu giữ nguyên: thực ra cả hai chiều đều chậm lại nhưng cân bằng mới nghiêng về N₂O₄.'},
    {khi:p=>p.he==='ac',q:'Đun nóng dung dịch CH₃COONa có phenolphthalein thì màu hồng thay đổi thế nào?',opts:[['dark','Đậm hơn'],['light','Nhạt hơn'],['same','Không đổi']],ans:'dark',need:2,why:'Phản ứng thủy phân thu nhiệt nên khi đun nóng cân bằng chuyển dịch theo chiều thuận, tạo thêm OH⁻.',mis:'Đun nóng chỉ làm phản ứng nhanh hơn nên màu giữ nguyên: nhiệt độ còn làm thay đổi vị trí cân bằng.'}],
  apply:{t:'Khí thải chứa NO₂ màu nâu. Bảng dưới là tỉ lệ số mol NO₂ ở cân bằng theo mô hình (tổng nồng độ 0,05 mol/L) ở các nhiệt độ.',table:{cols:['Nhiệt độ (K)','NO₂ (%)'],rows:noApply},
    q:'Vì sao lớp khí nâu thấy rõ hơn vào trưa nắng nóng?',opts:[['a','Nhiệt độ cao làm cân bằng chuyển về phía NO₂ màu nâu'],['b','Ánh nắng làm NO₂ đổi màu'],['c','Buổi trưa nhiều xe hơn nên Kc tăng']],ans:'a',
    why:'Kc chỉ phụ thuộc nhiệt độ; khi nóng, cân bằng dịch theo chiều thu nhiệt nên tỉ lệ NO₂ tăng, khí nâu đậm hơn. Mô hình chưa tính phản ứng quang hóa.'},
  limits:['Khí coi là lí tưởng; bỏ qua các phản ứng khác của NO₂','Hằng số tốc độ chọn để cân bằng đạt trong vài giây (thực tế nhanh hơn nhiều)','ΔH coi là không đổi trong khoảng 273 – 373 K','Thủy phân: màu hồng vẽ theo nồng độ OH⁻; không ghi pH vì tích số ion của nước cũng thay đổi theo nhiệt độ'] });

/* ================= 4. Xác suất thực nghiệm ================= */
const EV={ 'coin-s':{tool:'coin',n:2,hit:o=>o===0}, 'die-6':{tool:'die',n:6,hit:o=>o===5}, 'die-ch':{tool:'die',n:6,hit:o=>o%2===1}, 'die-lt3':{tool:'die',n:6,hit:o=>o<2},
  'spin-r':{tool:'spin',n:4,hit:o=>o===0}, 'card-co':{tool:'card',n:52,hit:o=>Math.floor(o/13)===0}, 'card-k':{tool:'card',n:52,hit:o=>o%13===12} };
const pOf=e=>{ const E=EV[e]; let k=0; for(let i=0;i<E.n;i++) if(E.hit(i)) k++; return k/E.n; };
const rng=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const spinApply=[[1,40,12],[2,120,28],[3,300,77],[4,1000,248]].map(r=>[r[0],r[1],r[2],vn(r[2]/r[1]*100,1)]);
MPS2.reg({ id:'toan.xs.xac-suat-thuc-nghiem', time:'gen', toan:true, rate:8,
  q:'Gieo bao nhiêu lần thì tần suất xuất hiện một mặt ổn định quanh xác suất của nó?',
  levels:[{k:'T6',l:'Toán 6, 8, 9'}],
  params:[{k:'ev',l:'Phép thử và biến cố',opts:[['coin-s','Gieo đồng xu: mặt sấp'],['die-6','Gieo xúc xắc: mặt 6 chấm'],['die-ch','Gieo xúc xắc: số chấm chẵn'],['die-lt3','Gieo xúc xắc: số chấm nhỏ hơn 3'],['spin-r','Vòng quay 4 màu bằng nhau: màu đỏ'],['card-co','Rút một lá bài: chất cơ'],['card-k','Rút một lá bài: quân K']],def:'die-6'},
    {k:'batch',l:'Số lần mỗi lượt',opts:[[1,'1 lần'],[10,'10 lần'],[100,'100 lần']],def:10},{k:'nmax',l:'Dừng sau',opts:[[100,'100 lần'],[1000,'1 000 lần'],[10000,'10 000 lần']],def:1000}],
  qty:{n:{l:'Số lần thử',dec:0},k:{l:'Số lần biến cố xảy ra',dec:0},f:{l:'Xác suất thực nghiệm k/n',dec:3},p:{l:'Xác suất lí thuyết',dec:3},dd:{l:'Chênh lệch |k/n − P|',dec:3}},
  show:['n','k','f','p'], rec:{cols:['n','k','f','p','dd']},
  model:{ init(p,seed){ return {n:0,k:0,last:null,cnt:new Array(EV[p.ev].n).fill(0),hist:[],streak:0,r:rng(seed)}; },
    step(st,p){ if(st.n>=p.nmax) return; const E=EV[p.ev], o=Math.floor(st.r()*E.n); st.n++; st.cnt[o]++; st.last=o; if(E.hit(o)){ st.k++; st.streak=st.streak>0?st.streak+1:1; } else st.streak=st.streak<0?st.streak-1:-1;
      if(st.n<=200||st.n%Math.ceil(st.n/200)===0) { st.hist.push([st.n,st.k/st.n]); if(st.hist.length>800) st.hist.splice(0,st.hist.length-800); } },
    derived(st,p){ const P=pOf(p.ev); if(!st.n) return {valid:false,why:'Chưa thử lần nào: bấm Chạy hoặc Thêm một lượt.'}; const f=st.k/st.n; return {valid:true,n:st.n,k:st.k,f:f,p:P,dd:Math.abs(f-P)}; },
    done(st,p){ return st.n>=p.nmax; } },
  views:{ secondName:'Bảng tần số',
    macro(c,W,H,st,p,d,ctx){ const E=EV[p.ev], o=st.last, cx=W/2, cy=H/2-6, hit=o!=null&&E.hit(o), col=hit?css('--c3'):css('--c2');
      if(E.tool==='coin'){ const g=c.createRadialGradient(cx-14,cy-14,4,cx,cy,52); g.addColorStop(0,'#F7E39A'); g.addColorStop(1,'#B8902A'); c.fillStyle=g; c.beginPath(); c.arc(cx,cy,50,0,7); c.fill(); txt(c,o==null?'?':T(o===0?'Sấp':'Ngửa'),cx,cy,{a:'center',s:18,w:700,c:'#4A3608'}); }
      else if(E.tool==='die'){ c.fillStyle='#FFFFFF'; c.strokeStyle=ink(); c.lineWidth=2; A_rr(c,cx-46,cy-46,92,92,14); c.fill(); c.stroke(); const P=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]][o==null?0:o+1]; c.fillStyle='#1B1D20'; P.forEach(q=>{ c.beginPath(); c.arc(cx+q[0]*24,cy+q[1]*24,8,0,7); c.fill(); }); if(o==null) txt(c,'?',cx,cy,{a:'center',s:28,w:700}); }
      else if(E.tool==='spin'){ const C=['#E03131','#2F9E44','#1971C2','#F08C00']; for(let i=0;i<4;i++){ c.fillStyle=C[i]; c.beginPath(); c.moveTo(cx,cy); c.arc(cx,cy,56,i*PI/2-PI/2,(i+1)*PI/2-PI/2); c.closePath(); c.fill(); } const a=o==null?-PI/2:o*PI/2-PI/4-PI/2+((st.n*0.37)%1-0.5)*0.9; arrow(c,cx,cy,cx+46*cos(a),cy+46*sin(a),ink(),3); c.fillStyle=ink(); c.beginPath(); c.arc(cx,cy,5,0,7); c.fill(); }
      else { c.fillStyle='#FFFFFF'; c.strokeStyle=ink(); c.lineWidth=1.6; A_rr(c,cx-36,cy-50,72,100,8); c.fill(); c.stroke(); if(o!=null){ const S=['♥','♦','♣','♠'][Math.floor(o/13)], R=['A','2','3','4','5','6','7','8','9','10','J','Q','K'][o%13], rc=Math.floor(o/13)<2?'#C92A2A':'#1B1D20'; txt(c,R,cx-28,cy-36,{s:16,w:700,c:rc}); txt(c,S,cx,cy+4,{a:'center',s:34,c:rc}); } else txt(c,'?',cx,cy,{a:'center',s:28,w:700}); }
      if(o!=null) txt(c,T(hit?'Biến cố xảy ra':'Biến cố không xảy ra'),cx,H-18,{a:'center',s:12,w:700,c:col});
      txt(c,'n = '+st.n+'   k = '+st.k,12,16,{s:12,w:600,c:mut()}); },
    second(c,W,H,st,p){ const E=EV[p.ev], groups=E.tool==='card'?[0,1,2,3].map(s=>st.cnt.slice(s*13,s*13+13).reduce((a,b)=>a+b,0)):st.cnt, lab=E.tool==='coin'?[T('Sấp'),T('Ngửa')]:E.tool==='die'?['1','2','3','4','5','6']:E.tool==='spin'?[T('Đỏ'),T('Lục'),T('Lam'),T('Cam')]:['♥','♦','♣','♠'];
      const mx=Math.max(1,...groups), n=groups.length, bw=(W-40)/n*0.7, top=40, bh=H-78; txt(c,T('Số lần xuất hiện mỗi kết quả'),12,12,{s:11,c:mut()});
      groups.forEach((v,i)=>{ const x=24+i*(W-40)/n, h=v/mx*bh, hit=E.tool==='card'?(p.ev==='card-co'?i===0:false):E.hit(i); c.fillStyle=hit?css('--c3'):css('--c1'); c.globalAlpha=0.85; c.fillRect(x,top+bh-h,bw,h); c.globalAlpha=1; txt(c,lab[i],x+bw/2,top+bh+12,{a:'center',s:11}); txt(c,String(v),x+bw/2,top+bh-h-8,{a:'center',s:10,c:mut()}); }); } },
  card(p,d,lv,ctx){ const E=EV[p.ev], P=pOf(p.ev), k=Math.round(P*E.n); return '<p>'+esc(T('Xác suất thực nghiệm'))+' = '+esc(T('số lần biến cố xảy ra'))+' / '+esc(T('tổng số lần thử'))+' = k / n</p><p>'+esc(T('Xác suất của biến cố (các kết quả đồng khả năng)'))+': P = '+k+'/'+E.n+' = '+ctx.f('p',P)+'</p><p>'+esc(T('Khi n càng lớn, k/n càng gần P (luật số lớn).'))+'</p>'; },
  graph(st,p){ const P=pOf(p.ev), h=st.hist; if(!h.length) return null; return {x0:0,x1:Math.max(10,st.n),y0:0,y1:Math.min(1,Math.max(P*2.2,0.3)),series:[{pts:h},{pts:[[0,P],[Math.max(10,st.n),P]],dash:true,color:css('--c2'),w:1.4}],xlab:T('Số lần thử n'),ylab:T('Tần suất k/n'),legend:[[T('Tần suất'),css('--c1')],[T('Xác suất P'),css('--c2')]]}; },
  explain(st,p,d,lv,ctx){ const L=[];
    if(d.n<30) L.push({t:T('Mới {n} lần thử: tần suất còn dao động mạnh, chưa thể kết luận.',{n:d.n})});
    else L.push({t:T('Sau {n} lần thử, tần suất {f} dao động quanh xác suất {p}; chênh lệch {d}.',{n:d.n,f:ctx.n('f',d.f),p:ctx.n('p',d.p),d:ctx.n('dd',d.dd)})});
    if(d.n>=1000) L.push({t:T('Số lần thử càng lớn, chênh lệch càng nhỏ dần (luật số lớn), nhưng không phải lúc nào cũng bằng 0.')});
    if(st.streak>=4||st.streak<=-8) L.push({warn:1,t:T('Một chuỗi kết quả giống nhau liên tiếp không làm thay đổi xác suất của lần sau: mỗi lần thử độc lập với các lần trước.')});
    return L; },
  poe:[{q:'Gieo xúc xắc 600 lần, số lần ra mặt 6 chấm gần với số nào nhất?',opts:[['50','50'],['100','100'],['300','300']],ans:'100',need:1,
    why:'600 × 1/6 = 100; số lần thực tế dao động quanh 100.',mis:'Sau nhiều lần không ra mặt 6 thì lần sau dễ ra hơn (“đến lượt”): mỗi lần gieo độc lập, xác suất luôn là 1/6.'}],
  apply:{t:'Một cửa hàng làm vòng quay 4 màu bằng nhau, trúng thưởng khi ra màu đỏ. Bảng dưới là kết quả của 4 ngày.',table:{cols:['Ngày','Số lượt quay','Số lần ra đỏ','Tần suất (%)'],rows:spinApply},
    q:'Chủ cửa hàng nói: “Ngày đầu tỉ lệ trúng 30 % nên vòng quay bị lệch.” Nhận xét này có đúng không?',opts:[['a','Chưa đủ cơ sở: 40 lượt quá ít, các ngày sau tần suất tiến gần 25 %'],['b','Đúng, vì 30 % khác 25 %'],['c','Đúng, vì ngày cuối vẫn khác 25 %']],ans:'a',
    why:'Với số lần thử nhỏ, tần suất dao động mạnh; khi lên 1 000 lượt, tần suất 24,8 % rất gần xác suất 1/4. Muốn kết luận vòng quay lệch cần rất nhiều lượt.'},
  limits:['Đồng xu, xúc xắc, vòng quay cân đối: các kết quả đồng khả năng','Các lần thử độc lập với nhau','Bộ bài đủ 52 lá; rút xong trả lại và xáo đều'] });
function A_rr(c,x,y,w,h,r){ c.beginPath(); if(c.roundRect) c.roundRect(x,y,w,h,r); else c.rect(x,y,w,h); }
MPS2.K={proj:proj, pend:pend, ellK:ellK, NO:NO, pOf:pOf, rng:rng};
MPS2.X=Object.assign(MPS2.X||{},{EV});
})();
