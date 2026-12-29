/* ===== Thí nghiệm ảo: 4 môn, 8 mô phỏng ===== */
(function(){
const SUBJ=[['ly','Vật lý'],['hoa','Hóa học'],['sinh','Sinh học'],['toan','Toán']];
const SIMS=[];
let curS=store.get('lab.s','ly'), curK=null, active=null;
const G_OPT='<option value="9.8">Trái Đất (9,8 m/s²)</option><option value="1.62">Mặt Trăng (1,62 m/s²)</option><option value="3.71">Sao Hỏa (3,71 m/s²)</option>';
function slider(id,lab,min,max,step,val,unit){ return '<label for="'+id+'">'+lab+'</label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output id="'+id+'o" for="'+id+'"></output>'; }
function bindSl(root,ids,fmtf,onch){ ids.forEach(id=>{ const el=$('#'+id,root), o=$('#'+id+'o',root); const up=()=>{ o.textContent=fmtf[id]?fmtf[id](+el.value):vn(+el.value); }; up(); el.addEventListener('input',()=>{ up(); onch(id,+el.value); }); }); }
const sv=(root,id)=>+$('#'+id,root).value;
function kv(items){ return items.map(it=>'<div><span>'+it[0]+'</span><b id="'+it[1]+'">—</b></div>').join(''); }
const rk4=(f,y,t,h)=>{ const k1=f(t,y), k2=f(t+h/2,y.map((v,i)=>v+h/2*k1[i])), k3=f(t+h/2,y.map((v,i)=>v+h/2*k2[i])), k4=f(t+h,y.map((v,i)=>v+h*k3[i])); return y.map((v,i)=>v+h/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i])); };

/* ============ VẬT LÝ 1: CON LẮC ĐƠN ============ */
SIMS.push({k:'pend',s:'ly',n:'Con lắc đơn',d:'Đo chu kì dao động, kiểm chứng công thức T = 2π√(l/g) và suy ra gia tốc trọng trường.',
build(root){ const S={L:1,a0:20,g:9.8,b:0,t:0,y:[0,0],run:false,hist:[],cross:[],rows:[],last:null};
  root.innerHTML='<div class="grid2"><div class="card"><h3>Điều chỉnh</h3><div class="ctl">'+slider('pL','Chiều dài l',0.2,2,0.05,1)+slider('pA','Góc lệch α₀',5,60,1,20)+slider('pB','Lực cản',0,0.5,0.01,0)+'</div>'
   +'<div class="row"><label class="lab" for="pG">Nơi làm thí nghiệm</label><select id="pG">'+G_OPT+'</select></div>'
   +'<div class="row"><button class="btn pri" id="pRun">Thả con lắc</button><button class="btn" id="pReset">Đặt lại</button></div>'
   +'<div class="row"><button class="btn" id="pRec">Ghi kết quả</button><button class="btn" id="pTP">Vẽ T theo l trong ToánPad</button></div><p class="hint">Thả con lắc, chờ vài dao động để chu kì đo ổn định rồi bấm Ghi kết quả. Đổi chiều dài và ghi thêm để vẽ đồ thị T² theo l. Với góc lệch lớn, chu kì thực dài hơn một chút so với công thức gần đúng.</p></div>'
   +'<div class="card"><canvas class="stage" id="pCv" style="height:300px" aria-label="Con lắc đơn"></canvas><div class="kv">'+kv([['Thời gian t','pkT'],['Góc lệch α','pkA'],['Chu kì đo được','pkM'],['Chu kì lý thuyết 2π√(l/g)','pkL']])+'</div><canvas class="chart" id="pCh" style="height:170px" aria-label="Đồ thị góc lệch theo thời gian"></canvas></div></div>'
   +'<div class="card"><h3>Bảng kết quả đo</h3><div class="grid2 wide"><div class="tbl"><table class="t"><thead><tr><th>Lần</th><th>l (m)</th><th>T đo (s)</th><th>T² (s²)</th><th>T lý thuyết (s)</th></tr></thead><tbody id="pTb"></tbody></table><p class="hint" id="pG2"></p></div><canvas class="chart" id="pCh2" aria-label="Đồ thị T bình phương theo l"></canvas></div></div>';
  const reset=()=>{ S.t=0; S.y=[S.a0*Math.PI/180,0]; S.hist=[]; S.cross=[]; S.run=false; $('#pRun',root).textContent='Thả con lắc'; draw(); };
  bindSl(root,['pL','pA','pB'],{pL:v=>vn(v)+' m',pA:v=>v+'°',pB:v=>vn(v)},(id,v)=>{ if(id==='pL') S.L=v; if(id==='pA') S.a0=v; if(id==='pB') S.b=v; reset(); });
  $('#pG',root).addEventListener('change',e=>{ S.g=+e.target.value; reset(); });
  $('#pRun',root).addEventListener('click',()=>{ S.run=!S.run; $('#pRun',root).textContent=S.run?'Tạm dừng':'Tiếp tục'; });
  $('#pReset',root).addEventListener('click',reset);
  const Tm=()=>{ const c=S.cross; if(c.length<3) return NaN; const n=Math.min(c.length-1,10); return 2*(c[c.length-1]-c[c.length-1-n])/n; };
  $('#pRec',root).addEventListener('click',()=>{ const T=Tm(); if(!isFinite(T)){ toast('Chưa đo được chu kì. Hãy thả con lắc và chờ ít nhất hai dao động.'); return; } S.rows.push([S.L,T,2*Math.PI*Math.sqrt(S.L/S.g)]); table(); });
  $('#pTP',root).hidden=!PHS_FLAGS.mophong_toanpad; $('#pTP',root).addEventListener('click',()=>toToanPad({toanpad:'graph',expr:'2*pi*sqrt(x/'+S.g+') | 0<x<3'}));
  function table(){ $('#pTb',root).innerHTML=S.rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+vn(r[0])+'</td><td>'+vn(r[1],3)+'</td><td>'+vn(r[1]*r[1],3)+'</td><td>'+vn(r[2],3)+'</td></tr>').join('')||'<tr><td colspan="5" class="hint">Chưa có lần đo nào.</td></tr>';
    const pts=S.rows.map(r=>[r[0],r[1]*r[1]]); let note='', line=[];
    if(pts.length>=2){ const n=pts.length, sx=pts.reduce((a,p)=>a+p[0],0), sy=pts.reduce((a,p)=>a+p[1],0), sxx=pts.reduce((a,p)=>a+p[0]*p[0],0), sxy=pts.reduce((a,p)=>a+p[0]*p[1],0), k=(n*sxy-sx*sy)/(n*sxx-sx*sx), b=(sy-k*sx)/n; line=[[0,b],[2.1,b+k*2.1]]; note='Đường thẳng khớp nhất: T² ≈ '+vn(k,3)+'·l '+(b<0?'− ':'+ ')+vn(Math.abs(b),3)+'. Suy ra g ≈ 4π²/'+vn(k,3)+' = '+vn(4*Math.PI*Math.PI/k,2)+' m/s².'; }
    else note='Cần ít nhất 2 lần đo với chiều dài khác nhau để ước lượng g.';
    $('#pG2',root).textContent=note; drawChart($('#pCh2',root),{x0:0,x1:2.1,y0:0,series:[{pts:line,color:css('--c2'),w:1.5,dash:true},{pts:pts,type:'dot',color:css('--c1'),r:4.5}],xlab:'l (m)',ylab:'T² (s²)'}); }
  function draw(){ const f=fitCanvas($('#pCv',root),300), c=f.c, W=f.W, H=f.H; c.clearRect(0,0,W,H); const px=W/2, py=30, sc=(H-60)/2.1, th=S.y[0], bx=px+S.L*sc*Math.sin(th), by=py+S.L*sc*Math.cos(th);
    c.strokeStyle=css('--muted'); c.lineWidth=1; for(let x=px-70;x<px+70;x+=9){ c.beginPath(); c.moveTo(x,py-10); c.lineTo(x+8,py-2); c.stroke(); } c.strokeStyle=css('--ink'); c.lineWidth=2; c.beginPath(); c.moveTo(px-75,py); c.lineTo(px+75,py); c.stroke();
    c.setLineDash([4,5]); c.strokeStyle=css('--line'); c.beginPath(); c.moveTo(px,py); c.lineTo(px,py+S.L*sc+20); c.stroke(); c.setLineDash([]);
    if(Math.abs(th)>0.02){ c.strokeStyle=css('--c5'); c.lineWidth=1.5; c.beginPath(); c.arc(px,py,46,Math.PI/2,Math.PI/2-th,th>0); c.stroke(); c.fillStyle=css('--c5'); c.font='13px '+css('--f-math'); c.fillText('α',px+(th>0?8:-18),py+64); }
    c.strokeStyle=css('--ink'); c.lineWidth=1.6; c.beginPath(); c.moveTo(px,py); c.lineTo(bx,by); c.stroke();
    const gr=c.createRadialGradient(bx-4,by-4,2,bx,by,15); gr.addColorStop(0,'#fff'); gr.addColorStop(1,css('--accent')); c.fillStyle=gr; c.beginPath(); c.arc(bx,by,14,0,7); c.fill();
    c.fillStyle=css('--muted'); c.font='13px '+css('--f-body'); c.fillText('l = '+vn(S.L)+' m',px+10,py+S.L*sc/2);
    $('#pkT',root).textContent=vn(S.t,2)+' s'; $('#pkA',root).textContent=vn(th*180/Math.PI,1)+'°'; const T=Tm(); $('#pkM',root).textContent=isFinite(T)?vn(T,3)+' s':'đang đo…'; $('#pkL',root).textContent=vn(2*Math.PI*Math.sqrt(S.L/S.g),3)+' s';
    const h=S.hist, t1=Math.max(10,S.t); drawChart($('#pCh',root),{x0:t1-10,x1:t1,y0:-S.a0*1.15,y1:S.a0*1.15,series:[{pts:h,color:css('--c1')}],xlab:'t (s)',ylab:'α (°)'}); }
  this.lp=loop(dt=>{ if(S.run){ const n=20, hh=dt/n, f=(t,y)=>[y[1],-S.g/S.L*Math.sin(y[0])-S.b*y[1]]; for(let i=0;i<n;i++){ const prev=S.y[0]; S.y=rk4(f,S.y,S.t,hh); S.t+=hh; if((prev<0)!==(S.y[0]<0)) S.cross.push(S.t-hh*S.y[0]/(S.y[0]-prev)); } S.hist.push([S.t,S.y[0]*180/Math.PI]); while(S.hist.length&&S.hist[0][0]<S.t-10.5) S.hist.shift(); } draw(); });
  reset(); table(); },
start(){ this.lp.start(); }, stop(){ this.lp.stop(); }});

/* ============ VẬT LÝ 2: NÉM XIÊN ============ */
SIMS.push({k:'proj',s:'ly',n:'Chuyển động ném xiên',d:'Thay đổi vận tốc ban đầu, góc ném và độ cao; so sánh quỹ đạo, tầm xa và độ cao cực đại.',
build(root){ const S={v:20,a:45,h:0,g:9.8,fly:null,traces:[]}, COLS=['--c1','--c2','--c3','--c4','--c5'];
  root.innerHTML='<div class="grid2"><div class="card"><h3>Điều chỉnh</h3><div class="ctl">'+slider('jV','Vận tốc v₀',5,40,0.5,20)+slider('jA','Góc ném α',5,85,1,45)+slider('jH','Độ cao h₀',0,20,0.5,0)+'</div>'
   +'<div class="row"><label class="lab" for="jG">Nơi ném</label><select id="jG">'+G_OPT+'</select></div>'
   +'<div class="row"><button class="btn pri" id="jGo">Ném</button><button class="btn" id="jStop" hidden>Dừng</button><button class="btn" id="jClr">Xóa các quỹ đạo</button></div><div class="row"><button class="btn" id="jTP">Gửi phương trình quỹ đạo sang ToánPad</button></div>'
   +'<p class="hint">Phương trình quỹ đạo: y = h₀ + x·tan α − g·x² / (2v₀²cos²α). Khi h₀ = 0, góc 45° cho tầm xa lớn nhất.</p></div>'
   +'<div class="card"><canvas class="stage" id="jCv" style="height:320px" aria-label="Quỹ đạo ném xiên"></canvas><div class="kv">'+kv([['Tầm xa L','jkL'],['Độ cao cực đại H','jkH'],['Thời gian bay','jkT'],['Vận tốc chạm đất','jkV']])+'</div></div></div>'
   +'<div class="card"><h3>Các lần ném</h3><div class="tbl"><table class="t"><thead><tr><th>Lần</th><th>v₀ (m/s)</th><th>α</th><th>h₀ (m)</th><th>L (m)</th><th>H (m)</th><th>t (s)</th></tr></thead><tbody id="jTb"></tbody></table></div></div>';
  const calc=()=>{ const a=S.a*Math.PI/180, vx=S.v*Math.cos(a), vy=S.v*Math.sin(a), T=(vy+Math.sqrt(vy*vy+2*S.g*S.h))/S.g; return {a:a,vx:vx,vy:vy,T:T,L:vx*T,H:S.h+vy*vy/(2*S.g),vf:Math.sqrt(vx*vx+Math.pow(vy-S.g*T,2))}; };
  const path=(p,g,h,tmax)=>{ const r=[]; const n=120; for(let i=0;i<=n;i++){ const t=tmax*i/n; r.push([p.vx*t,h+p.vy*t-g*t*t/2]); } return r; };
  function info(){ const p=calc(); $('#jkL',root).textContent=vn(p.L)+' m'; $('#jkH',root).textContent=vn(p.H)+' m'; $('#jkT',root).textContent=vn(p.T)+' s'; $('#jkV',root).textContent=vn(p.vf)+' m/s'; }
  function table(){ $('#jTb',root).innerHTML=S.traces.map((r,i)=>'<tr><td><span class="tag" style="background:transparent;color:'+css(COLS[i%5])+'">● '+(i+1)+'</span></td><td>'+vn(r.v,1)+'</td><td>'+r.a+'°</td><td>'+vn(r.h,1)+'</td><td>'+vn(r.L)+'</td><td>'+vn(r.H)+'</td><td>'+vn(r.T)+'</td></tr>').join('')||'<tr><td colspan="7" class="hint">Bấm Ném để thực hiện lần ném đầu tiên.</td></tr>'; }
  function draw(){ const f=fitCanvas($('#jCv',root),320), c=f.c, W=f.W, H=f.H; c.clearRect(0,0,W,H); const p=calc();
    let mx=p.L, my=p.H; S.traces.forEach(t=>{ mx=Math.max(mx,t.L); my=Math.max(my,t.H); }); mx=Math.max(mx,10)*1.08; my=Math.max(my,5)*1.15;
    const sc=Math.min((W-50)/mx,(H-50)/my), X=x=>36+x*sc, Y=y=>H-26-y*sc;
    c.strokeStyle=css('--line'); c.fillStyle=css('--muted'); c.font='11.5px '+css('--f-body'); c.lineWidth=1; const st=nice(mx/8);
    for(let x=0;x<=mx;x+=st){ c.beginPath(); c.moveTo(X(x),Y(0)); c.lineTo(X(x),Y(my)); c.stroke(); c.textAlign='center'; c.fillText(vn(x,0),X(x),H-10); }
    for(let y=st;y<=my;y+=st){ c.beginPath(); c.moveTo(X(0),Y(y)); c.lineTo(X(mx),Y(y)); c.stroke(); c.textAlign='right'; c.fillText(vn(y,0),X(0)-5,Y(y)+4); }
    c.fillStyle=css('--good'); c.globalAlpha=.25; c.fillRect(0,Y(0),W,H-Y(0)); c.globalAlpha=1;
    if(S.h>0){ c.fillStyle=css('--panel'); c.fillRect(X(0)-14,Y(S.h),14,Y(0)-Y(S.h)); c.strokeStyle=css('--muted'); c.strokeRect(X(0)-14,Y(S.h),14,Y(0)-Y(S.h)); }
    S.traces.forEach((t,i)=>{ c.strokeStyle=css(COLS[i%5]); c.lineWidth=2; c.beginPath(); t.pts.forEach((q,j)=>{ if(j) c.lineTo(X(q[0]),Y(q[1])); else c.moveTo(X(q[0]),Y(q[1])); }); c.stroke(); });
    c.setLineDash([5,5]); c.strokeStyle=css('--muted'); c.lineWidth=1.2; c.beginPath(); path(p,S.g,S.h,p.T).forEach((q,j)=>{ if(j) c.lineTo(X(q[0]),Y(q[1])); else c.moveTo(X(q[0]),Y(q[1])); }); c.stroke(); c.setLineDash([]);
    c.save(); c.translate(X(0),Y(S.h)); c.rotate(-p.a); c.fillStyle=css('--ink'); c.fillRect(0,-5,30,10); c.restore();
    if(S.fly){ const q=S.fly, x=q.p.vx*q.t, y=S.h+q.p.vy*q.t-S.g*q.t*q.t/2; c.fillStyle=css('--c2'); c.beginPath(); c.arc(X(x),Y(y),7,0,7); c.fill();
      const vy=q.p.vy-S.g*q.t; c.strokeStyle=css('--c2'); c.lineWidth=1.5; c.beginPath(); c.moveTo(X(x),Y(y)); c.lineTo(X(x)+q.p.vx*1.6,Y(y)-vy*1.6); c.stroke(); }
    c.fillStyle=css('--muted'); c.textAlign='left'; c.fillText('x (m)',W-40,Y(0)-6); c.fillText('y (m)',X(0)+6,14); }
  bindSl(root,['jV','jA','jH'],{jV:v=>vn(v,1)+' m/s',jA:v=>v+'°',jH:v=>vn(v,1)+' m'},(id,v)=>{ if(id==='jV') S.v=v; if(id==='jA') S.a=v; if(id==='jH') S.h=v; info(); draw(); });
  $('#jG',root).addEventListener('change',e=>{ S.g=+e.target.value; info(); draw(); });
  $('#jGo',root).addEventListener('click',()=>{ S.fly={p:calc(),t:0}; S.pause=false; const b=$('#jStop',root); b.hidden=false; b.textContent=I18N.t('Dừng'); });
  $('#jStop',root).addEventListener('click',e=>{ S.pause=!S.pause; e.currentTarget.textContent=I18N.t(S.pause?'Tiếp tục':'Dừng'); });
  $('#jClr',root).addEventListener('click',()=>{ S.traces=[]; table(); draw(); });
  $('#jTP',root).hidden=!PHS_FLAGS.mophong_toanpad; $('#jTP',root).addEventListener('click',()=>{ const p=calc(), k=S.g/(2*S.v*S.v*Math.cos(p.a)**2), r=v=>String(+v.toFixed(5)); const tn=Math.tan(p.a); let e=(S.h?r(S.h)+' + ':'')+(Math.abs(tn-1)<1e-9?'x':r(tn)+'*x')+' - '+r(k)+'*x^2'; toToanPad({toanpad:'graph',expr:e+' | 0<x<'+r(p.L)}); });
  this.lp=loop(dt=>{ if(S.fly&&!S.pause){ const q=S.fly; q.t+=dt*Math.max(1,q.p.T/3); if(q.t>=q.p.T){ $('#jStop',root).hidden=true; S.traces.push({v:S.v,a:S.a,h:S.h,L:q.p.L,H:q.p.H,T:q.p.T,pts:path(q.p,S.g,S.h,q.p.T)}); if(S.traces.length>5) S.traces.shift(); S.fly=null; table(); } } draw(); });
  info(); table(); draw(); },
start(){ this.lp.start(); }, stop(){ this.lp.stop(); }});

/* ============ HÓA HỌC 1: CHUẨN ĐỘ ============ */
SIMS.push({k:'titr',s:'hoa',n:'Chuẩn độ acid – base',d:'Nhỏ dung dịch NaOH vào acid, quan sát màu chất chỉ thị và đường cong pH quanh điểm tương đương.',
build(root){ const S={acid:'HCl',Ca:0.1,Va:20,Cb:0.1,ind:'pp',Vb:0,pts:[[0,0]],auto:false,drops:[]};
  const IND={pp:{n:'Phenolphthalein',r:[8.2,10],c:[[250,250,255,.15],[224,33,138,.75]]},mo:{n:'Methyl da cam',r:[3.1,4.4],c:[[215,48,31,.8],[242,178,27,.75]]},bt:{n:'Bromothymol xanh',r:[6,7.6],c:[[232,200,30,.75],[47,100,201,.75]]}};
  root.innerHTML='<div class="grid2"><div class="card"><h3>Chuẩn bị</h3>'
   +'<div class="row"><label class="lab" for="tA">Acid trong bình</label><select id="tA"><option value="HCl">HCl (acid mạnh)</option><option value="AcOH">CH₃COOH (acid yếu, Kₐ = 1,8·10⁻⁵)</option></select></div>'
   +'<div class="ctl">'+slider('tCa','Nồng độ acid',0.01,0.2,0.01,0.1)+slider('tVa','Thể tích acid',10,50,1,20)+slider('tCb','Nồng độ NaOH',0.01,0.2,0.01,0.1)+'</div>'
   +'<div class="row"><label class="lab" for="tI">Chất chỉ thị</label><select id="tI"><option value="pp">Phenolphthalein (8,2 – 10)</option><option value="mo">Methyl da cam (3,1 – 4,4)</option><option value="bt">Bromothymol xanh (6,0 – 7,6)</option></select></div>'
   +'<h3>Nhỏ NaOH</h3><div class="row"><button class="btn" data-dv="0.05">1 giọt</button><button class="btn" data-dv="0.5">+0,5 mL</button><button class="btn" data-dv="1">+1 mL</button><button class="btn" data-dv="5">+5 mL</button></div>'
   +'<div class="row"><button class="btn pri" id="tAuto">Nhỏ tự động</button><button class="btn" id="tRe">Làm lại</button></div></div>'
   +'<div class="card"><div class="grid2 wide" style="grid-template-columns:minmax(0,200px) minmax(0,1fr)"><canvas class="stage" id="tCv" style="height:330px" aria-label="Burette và bình tam giác"></canvas><div class="view" style="gap:10px"><div class="kv">'+kv([['V NaOH đã nhỏ','tkV'],['pH','tkP'],['Điểm tương đương','tkE'],['Màu dung dịch','tkC']])+'</div><canvas class="chart" id="tCh" style="height:230px" aria-label="Đường cong chuẩn độ"></canvas></div></div><p class="hint" id="tNote"></p></div></div>';
  function pH(Vb){ const Vt=S.Va+Vb, CA=S.Ca*S.Va/Vt, CN=S.Cb*Vb/Vt, Ka=S.acid==='HCl'?1e8:1.8e-5, Kw=1e-14; let lo=-14, hi=1;
    for(let i=0;i<80;i++){ const m=(lo+hi)/2, h=Math.pow(10,m), f=CN+h-Kw/h-CA*Ka/(Ka+h); if(f>0) hi=m; else lo=m; } return -(lo+hi)/2; }
  const Ve=()=>S.Ca*S.Va/S.Cb;
  function color(p){ const I=IND[S.ind], t=Math.max(0,Math.min(1,(p-I.r[0])/(I.r[1]-I.r[0]))), a=I.c[0], b=I.c[1]; const m=a.map((v,i)=>v+(b[i]-v)*t); return 'rgba('+Math.round(m[0])+','+Math.round(m[1])+','+Math.round(m[2])+','+m[3].toFixed(2)+')'; }
  function cname(p){ const I=IND[S.ind], t=(p-I.r[0])/(I.r[1]-I.r[0]); const nm={pp:['không màu','hồng nhạt','hồng'],mo:['đỏ','da cam','vàng'],bt:['vàng','xanh lục','xanh lam']}[S.ind]; return t<0.05?nm[0]:t<0.95?nm[1]:nm[2]; }
  function add(dv){ const vmax=Math.max(50,Ve()*2); if(S.Vb>=vmax){ S.auto=false; $('#tAuto',root).textContent='Nhỏ tự động'; return; } S.Vb=Math.min(vmax,+(S.Vb+dv).toFixed(3)); S.pts.push([S.Vb,pH(S.Vb)]); S.drops.push(0); upd(); }
  function upd(){ const p=pH(S.Vb); $('#tkV',root).textContent=vn(S.Vb,2)+' mL'; $('#tkP',root).textContent=vn(p,2); $('#tkE',root).textContent=vn(Ve(),1)+' mL'; $('#tkC',root).textContent=cname(p);
    const pe=pH(Ve()), I=IND[S.ind]; $('#tNote',root).textContent='Tại điểm tương đương pH ≈ '+vn(pe,2)+'. '+I.n+' đổi màu trong khoảng pH '+vn(I.r[0],1)+' – '+vn(I.r[1],1)+(pe>=I.r[0]-0.6&&pe<=I.r[1]+0.6?': phù hợp với phép chuẩn độ này.':(S.acid==='AcOH'&&S.ind==='mo'?': đổi màu quá sớm, không phù hợp khi chuẩn độ acid yếu.':': vẫn dùng được nhờ bước nhảy pH lớn quanh điểm tương đương.'));
    const xm=Math.max(50,Ve()*2), th=[]; for(let i=0;i<=200;i++){ const v=xm*i/200; th.push([v,pH(v)]); }
    drawChart($('#tCh',root),{x0:0,x1:xm,y0:0,y1:14,series:[{pts:th,color:css('--line'),w:1.5},{pts:S.pts.map(q=>[q[0],q[1]===0?pH(q[0]):q[1]]),color:css('--c4'),w:2.2}],vlines:[{x:Ve(),t:'V tương đương'}],marks:[{x:S.Vb,y:p,color:css('--c2')}],xlab:'V NaOH (mL)',ylab:'pH'}); }
  function draw(){ const f=fitCanvas($('#tCv',root),330), c=f.c, W=f.W, H=f.H; c.clearRect(0,0,W,H); const cx=W/2, vmax=Math.max(50,Ve()*2);
    c.strokeStyle=css('--ink'); c.lineWidth=1.5; c.fillStyle=css('--panel'); c.fillRect(cx-9,12,18,170); c.strokeRect(cx-9,12,18,170);
    const lv=(1-S.Vb/vmax)*164; c.fillStyle='rgba(120,160,220,.35)'; c.fillRect(cx-8,180-lv,16,lv);
    c.fillStyle=css('--muted'); c.font='10px '+css('--f-body'); c.textAlign='left'; for(let i=0;i<=5;i++){ const y=16+i*33; c.beginPath(); c.moveTo(cx+9,y); c.lineTo(cx+15,y); c.stroke(); c.fillText(String(Math.round(vmax*i/5)),cx+18,y+3); }
    c.beginPath(); c.moveTo(cx-4,182); c.lineTo(cx+4,182); c.lineTo(cx+2,200); c.lineTo(cx-2,200); c.closePath(); c.fillStyle=css('--ink'); c.fill(); c.fillText('NaOH',cx-40,24);
    S.drops=S.drops.filter(d=>d<1); S.drops.forEach(d=>{ c.fillStyle='rgba(120,160,220,.9)'; c.beginPath(); c.arc(cx,206+d*60,3,0,7); c.fill(); });
    const fy=320, nk=245; c.beginPath(); c.moveTo(cx-12,nk); c.lineTo(cx-12,nk+18); c.lineTo(cx-56,fy); c.lineTo(cx+56,fy); c.lineTo(cx+12,nk+18); c.lineTo(cx+12,nk); c.closePath();
    c.save(); c.clip(); const lvl=fy-30-Math.min(25,S.Vb*0.3); c.fillStyle=color(pH(S.Vb)); c.fillRect(0,lvl,W,H); c.restore(); c.strokeStyle=css('--ink'); c.stroke();
    c.fillStyle=css('--muted'); c.textAlign='center'; c.fillText((S.acid==='HCl'?'HCl':'CH₃COOH')+' '+vn(S.Va,0)+' mL',cx,fy+12); }
  bindSl(root,['tCa','tVa','tCb'],{tCa:v=>vn(v,2)+' M',tVa:v=>v+' mL',tCb:v=>vn(v,2)+' M'},(id,v)=>{ if(id==='tCa') S.Ca=v; if(id==='tVa') S.Va=v; if(id==='tCb') S.Cb=v; reset(); });
  const reset=()=>{ S.Vb=0; S.pts=[[0,pH(0)]]; S.auto=false; $('#tAuto',root).textContent='Nhỏ tự động'; upd(); draw(); };
  $('#tA',root).addEventListener('change',e=>{ S.acid=e.target.value; reset(); });
  $('#tI',root).addEventListener('change',e=>{ S.ind=e.target.value; upd(); draw(); });
  $$('[data-dv]',root).forEach(b=>b.addEventListener('click',()=>add(+b.dataset.dv)));
  $('#tAuto',root).addEventListener('click',()=>{ S.auto=!S.auto; $('#tAuto',root).textContent=S.auto?'Dừng nhỏ':'Nhỏ tự động'; });
  $('#tRe',root).addEventListener('click',reset);
  let acc=0; this.lp=loop(dt=>{ S.drops=S.drops.map(d=>d+dt*2.5); if(S.auto){ acc+=dt; if(acc>0.12){ acc=0; const near=Math.abs(S.Vb-Ve())<2; add(near?0.1:0.5); } } draw(); });
  reset(); },
start(){ this.lp.start(); }, stop(){ this.lp.stop(); }});

/* ============ HÓA HỌC 2: CÂN BẰNG PHƯƠNG TRÌNH ============ */
SIMS.push({k:'bal',s:'hoa',n:'Cân bằng phương trình hóa học',d:'Gõ phương trình chưa cân bằng; hệ số được tìm bằng phương pháp đại số và kiểm tra bảo toàn nguyên tố, bảo toàn khối lượng.',
build(root){ const MASS={H:1,He:4,Li:7,Be:9,B:11,C:12,N:14,O:16,F:19,Ne:20,Na:23,Mg:24,Al:27,Si:28,P:31,S:32,Cl:35.5,Ar:40,K:39,Ca:40,Cr:52,Mn:55,Fe:56,Co:59,Ni:59,Cu:64,Zn:65,Br:80,Ag:108,Sn:119,I:127,Ba:137,Au:197,Hg:201,Pb:207};
  const EX=['Fe + O2 -> Fe3O4','Al + H2SO4 -> Al2(SO4)3 + H2','C3H8 + O2 -> CO2 + H2O','KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O','Cu + HNO3 -> Cu(NO3)2 + NO + H2O','FeS2 + O2 -> Fe2O3 + SO2'];
  root.innerHTML='<div class="card"><h3>Phương trình cần cân bằng</h3><div class="row"><input type="text" id="bIn" class="num" style="flex:1;font-family:var(--f-mono)" value="'+EX[1]+'" aria-label="Phương trình hóa học" autocomplete="off" spellcheck="false"><button class="btn pri" id="bGo">Cân bằng</button></div>'
   +'<div class="row"><span class="lab">Ví dụ:</span>'+EX.map(e=>'<button class="btn sm" data-ex="'+esc(e)+'">'+esc(e.split(' ->')[0])+' → …</button>').join('')+'</div><p class="hint">Dùng dấu + giữa các chất, -> hoặc = giữa hai vế. Viết chỉ số liền sau nguyên tố, nhóm nguyên tử đặt trong ngoặc như Ca(OH)2.</p></div>'
   +'<div class="card" id="bOut"></div>';
  function parseF(s){ let i=0; function group(){ const m={}; while(i<s.length){ const ch=s[i]; if(ch==='('||ch==='['){ i++; const g=group(); if(s[i]!==')'&&s[i]!==']') throw new Error('Thiếu dấu đóng ngoặc trong '+s); i++; const k=num(); for(const e in g) m[e]=(m[e]||0)+g[e]*k; } else if(ch===')'||ch===']') return m; else if(/[A-Z]/.test(ch)){ let e=ch; i++; while(i<s.length&&/[a-z]/.test(s[i])) e+=s[i++]; if(!(e in MASS)) throw new Error('Không nhận ra nguyên tố "'+e+'" trong '+s+'.'); const k=num(); m[e]=(m[e]||0)+k; } else throw new Error('Ký tự "'+ch+'" không hợp lệ trong '+s+'.'); } return m; }
    function num(){ let d=''; while(i<s.length&&/[0-9]/.test(s[i])) d+=s[i++]; return d?+d:1; } const r=group(); if(i<s.length) throw new Error('Thừa dấu đóng ngoặc trong '+s); return r; }
  const gcd=(a,b)=>{ a=a<0n?-a:a; b=b<0n?-b:b; while(b){ [a,b]=[b,a%b]; } return a; };
  const fr=(n,d)=>{ if(d<0n){ n=-n; d=-d; } const g=gcd(n,d)||1n; return [n/g,d/g]; };
  function nullspace(M,nc){ const A=M.map(r=>r.map(v=>[BigInt(v),1n])), piv=[]; let r=0;
    for(let c=0;c<nc&&r<A.length;c++){ let p=-1; for(let i=r;i<A.length;i++) if(A[i][c][0]!==0n){ p=i; break; } if(p<0) continue; [A[r],A[p]]=[A[p],A[r]]; const pv=A[r][c]; A[r]=A[r].map(x=>fr(x[0]*pv[1],x[1]*pv[0]));
      for(let i=0;i<A.length;i++){ if(i===r||A[i][c][0]===0n) continue; const f=A[i][c]; A[i]=A[i].map((x,j)=>{ const y=A[r][j]; return fr(x[0]*f[1]*y[1]-f[0]*y[0]*x[1],x[1]*f[1]*y[1]); }); } piv.push(c); r++; }
    const free=[]; for(let c=0;c<nc;c++) if(piv.indexOf(c)<0) free.push(c); if(free.length!==1) return {free:free.length};
    const fc=free[0], v=new Array(nc).fill([0n,1n]); v[fc]=[1n,1n]; piv.forEach((c,i)=>{ v[c]=[-A[i][fc][0],A[i][fc][1]]; });
    let L=1n; v.forEach(x=>{ L=L/gcd(L,x[1])*x[1]; }); let ints=v.map(x=>x[0]*(L/x[1])); let g=0n; ints.forEach(x=>{ g=gcd(g,x); }); ints=ints.map(x=>x/g); if(ints[0]<0n) ints=ints.map(x=>-x); return {v:ints}; }
  const sub=f=>esc(f).replace(/(\d+)/g,'<sub>$1</sub>');
  function go(){ const out=$('#bOut',root), src=$('#bIn',root).value.trim(); try{
      const sides=src.split(/\s*(?:->|→|=|⟶)\s*/); if(sides.length!==2) throw new Error('Cần đúng một dấu -> (hoặc =) ngăn cách hai vế.');
      const L=sides[0].split(/\s+\+\s+|\+/).map(s=>s.trim().replace(/^\d+(?=[A-Z(])/,'')).filter(Boolean), R=sides[1].split(/\s+\+\s+|\+/).map(s=>s.trim().replace(/^\d+(?=[A-Z(])/,'')).filter(Boolean);
      if(!L.length||!R.length) throw new Error('Mỗi vế cần ít nhất một chất.');
      const sp=L.concat(R), F=sp.map(parseF), els=[]; F.forEach(m=>Object.keys(m).forEach(e=>{ if(els.indexOf(e)<0) els.push(e); }));
      const M=els.map(e=>sp.map((s,j)=>(F[j][e]||0)*(j<L.length?1:-1))); const ns=nullspace(M,sp.length);
      if(!ns.v) throw new Error(ns.free===0?'Phương trình không thể cân bằng: có nguyên tố chỉ xuất hiện ở một vế, hoặc chất bị viết sai.':'Phương trình có nhiều cách cân bằng độc lập (thường là hai phản ứng gộp lại). Hãy tách thành từng phản ứng riêng.');
      if(ns.v.some(x=>x<=0n)) throw new Error('Không tìm được bộ hệ số dương. Kiểm tra lại chất ở hai vế.');
      const k=ns.v.map(Number), term=(s,i)=>(k[i]===1?'':'<b style="color:var(--accent)">'+k[i]+'</b>')+sub(s), mm=F.map(m=>Object.keys(m).reduce((a,e)=>a+MASS[e]*m[e],0));
      const mL=L.reduce((a,s,i)=>a+k[i]*mm[i],0), mR=R.reduce((a,s,i)=>a+k[i+L.length]*mm[i+L.length],0);
      out.innerHTML='<h3>Phương trình đã cân bằng</h3><div style="font-family:var(--f-math);font-size:clamp(18px,2.6vw,26px);line-height:1.5">'+L.map((s,i)=>term(s,i)).join(' + ')+' → '+R.map((s,i)=>term(s,i+L.length)).join(' + ')+'</div>'
        +'<div class="grid2 wide"><div class="tbl"><table class="t"><thead><tr><th>Nguyên tố</th><th>Vế trái</th><th>Vế phải</th><th></th></tr></thead><tbody>'+els.map(e=>{ const a=L.reduce((s,x,i)=>s+k[i]*(F[i][e]||0),0), b=R.reduce((s,x,i)=>s+k[i+L.length]*(F[i+L.length][e]||0),0); return '<tr><td>'+e+'</td><td>'+a+'</td><td>'+b+'</td><td><span class="tag good">bằng nhau</span></td></tr>'; }).join('')+'</tbody></table></div>'
        +'<div class="tbl"><table class="t"><thead><tr><th>Chất</th><th>M (g/mol)</th><th>Hệ số</th><th>Khối lượng (g)</th></tr></thead><tbody>'+sp.map((s,i)=>'<tr><td class="math">'+sub(s)+'</td><td>'+vn(mm[i],1)+'</td><td>'+k[i]+'</td><td>'+vn(k[i]*mm[i],1)+'</td></tr>').join('')+'</tbody></table><p class="hint">Tổng khối lượng: vế trái '+vn(mL,1)+' g, vế phải '+vn(mR,1)+' g. Khối lượng được bảo toàn.</p></div></div>';
    }catch(e){ out.innerHTML='<p class="msg bad">'+esc(e.message)+'</p>'; } }
  $('#bGo',root).addEventListener('click',go); $('#bIn',root).addEventListener('keydown',e=>{ if(e.key==='Enter') go(); });
  $$('[data-ex]',root).forEach(b=>b.addEventListener('click',()=>{ $('#bIn',root).value=b.dataset.ex; go(); }));
  go(); }});

/* ============ SINH HỌC 1: DI TRUYỀN MENĐEN ============ */
SIMS.push({k:'mend',s:'sinh',n:'Phép lai Menđen',d:'Chọn kiểu gene của bố mẹ, lập khung Punnett, so sánh tỉ lệ lý thuyết với kết quả mô phỏng nhiều cá thể con.',
build(root){ const S={two:false,p1:['Aa','Bb'],p2:['Aa','Bb'],sim:null};
  const GS=['AA','Aa','aa'], GSB=['BB','Bb','bb'];
  root.innerHTML='<div class="grid2"><div class="card"><h3>Thế hệ P</h3><div class="seg" id="mMode"></div><p class="hint">Tính trạng ở đậu Hà Lan: A (hạt vàng) trội hoàn toàn so với a (hạt xanh); B (vỏ trơn) trội hoàn toàn so với b (vỏ nhăn).</p>'
   +'<div class="row"><span class="lab" style="min-width:52px">Bố</span><select id="mA1" aria-label="Kiểu gene bố, cặp A">'+GS.map(g=>'<option>'+g+'</option>').join('')+'</select><select id="mB1" aria-label="Kiểu gene bố, cặp B">'+GSB.map(g=>'<option>'+g+'</option>').join('')+'</select></div>'
   +'<div class="row"><span class="lab" style="min-width:52px">Mẹ</span><select id="mA2" aria-label="Kiểu gene mẹ, cặp A">'+GS.map(g=>'<option>'+g+'</option>').join('')+'</select><select id="mB2" aria-label="Kiểu gene mẹ, cặp B">'+GSB.map(g=>'<option>'+g+'</option>').join('')+'</select></div>'
   +'<h3>Mô phỏng thế hệ con</h3><div class="row"><button class="btn" data-n="100">100 cá thể</button><button class="btn" data-n="1000">1000 cá thể</button><button class="btn" data-n="10000">10000 cá thể</button></div><div id="mChi" class="hint"></div></div>'
   +'<div class="card"><h3 id="mTitle">Khung Punnett</h3><div class="tbl" id="mPun"></div><div class="kv" id="mRat"></div><canvas class="chart" id="mCh" aria-label="So sánh tỉ lệ kiểu hình"></canvas></div></div>';
  seg($('#mMode',root),[['1','Lai một cặp tính trạng'],['2','Lai hai cặp tính trạng']],'1',k=>{ S.two=k==='2'; S.sim=null; ui(); });
  ['mA1','mA2','mB1','mB2'].forEach(id=>{ const el=$('#'+id,root); el.value=id[1]==='A'?'Aa':'Bb'; el.addEventListener('change',()=>{ S.sim=null; ui(); }); });
  const gam=g=>{ const a=[g[0],g[1]]; return a; };
  function gametes(gA,gB){ const A=gam(gA); if(!S.two) return A.map(x=>[x,.5]); const B=gam(gB), r=[]; A.forEach(a=>B.forEach(b=>r.push([a+b,.25]))); return r; }
  const norm=g=>g.split('').sort((x,y)=>x.toLowerCase()===y.toLowerCase()?(x<y?-1:1):(x.toLowerCase()<y.toLowerCase()?-1:1)).join('');
  function zyg(a,b){ if(!S.two) return norm(a+b); return norm(a[0]+b[0])+norm(a[1]+b[1]); }
  function pheno(g){ const y=/A/.test(g), s=/B/.test(g); return S.two?(y?'vàng':'xanh')+', '+(s?'trơn':'nhăn'):(y?'vàng':'xanh'); }
  const pea=g=>{ const y=/A/.test(g), s=!S.two||/B/.test(g); return '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="'+(s?'M11 2a9 9 0 1 0 .01 0z':'M11 2c3 2 7 1 8 5s-1 5 0 8-4 5-8 5-6-2-7-5 1-4 0-7 4-6 7-6z')+'" fill="'+(y?'#E9C11F':'#7BB33B')+'" stroke="rgba(0,0,0,.35)"/></svg>'; };
  const PH=()=>S.two?['vàng, trơn','vàng, nhăn','xanh, trơn','xanh, nhăn']:['vàng','xanh'];
  function ui(){ $('#mB1',root).hidden=$('#mB2',root).hidden=!S.two; const p1=[$('#mA1',root).value,$('#mB1',root).value], p2=[$('#mA2',root).value,$('#mB2',root).value];
    const g1=gametes(p1[0],p1[1]), g2=gametes(p2[0],p2[1]); const geno={}, ph={};
    let h='<table class="t" style="width:auto"><thead><tr><th>♀ \\ ♂</th>'+g1.map(g=>'<th style="text-transform:none">'+g[0]+'</th>').join('')+'</tr></thead><tbody>';
    g2.forEach(b=>{ h+='<tr><th style="text-transform:none">'+b[0]+'</th>'; g1.forEach(a=>{ const z=zyg(a[0],b[0]), p=a[1]*b[1]; geno[z]=(geno[z]||0)+p; const f=pheno(z); ph[f]=(ph[f]||0)+p; h+='<td><div class="row" style="gap:4px;flex-wrap:nowrap">'+pea(z)+'<span style="font-family:var(--f-math)">'+z+'</span></div></td>'; }); h+='</tr>'; });
    $('#mPun',root).innerHTML=h+'</tbody></table>'; $('#mTitle',root).textContent='P: '+(S.two?p1.join(''):p1[0])+' × '+(S.two?p2.join(''):p2[0]);
    const frac=p=>String(Math.round(p*(S.two?16:4)));
    $('#mRat',root).innerHTML='<div><span>Tỉ lệ kiểu gene</span><b style="font-size:14.5px">'+Object.keys(geno).sort().map(z=>frac(geno[z])+' '+z).join(' : ')+'</b></div><div><span>Tỉ lệ kiểu hình</span><b style="font-size:14.5px">'+PH().filter(f=>ph[f]).map(f=>frac(ph[f])+' '+f).join(' : ')+'</b></div>';
    S.exp=PH().map(f=>ph[f]||0); chart(); }
  function chart(){ const cats=PH(), ex=S.exp, ser=[{pts:ex.map((v,i)=>[i,v*100]),type:'bar',color:css('--line'),bw:28,off:-0.55,alpha:1}];
    if(S.sim){ const n=S.sim.n; ser.push({pts:S.sim.c.map((v,i)=>[i,v/n*100]),type:'bar',color:css('--c3'),bw:28,off:0.55}); }
    drawChart($('#mCh',root),{x0:-0.6,x1:cats.length-0.4,y0:0,series:ser,cats:cats,ylab:'%',legend:S.sim?[['Lý thuyết',css('--line')],['Mô phỏng '+S.sim.n+' cá thể',css('--c3')]]:[['Lý thuyết',css('--line')]]});
    if(S.sim){ let chi=0; ex.forEach((p,i)=>{ if(p>0){ const E=p*S.sim.n; chi+=Math.pow(S.sim.c[i]-E,2)/E; } }); const df=ex.filter(p=>p>0).length-1, crit=[0,3.84,5.99,7.81][df]||0;
      $('#mChi',root).innerHTML='Kết quả: '+PH().map((f,i)=>f+' '+S.sim.c[i]).join('; ')+'.<br>Kiểm định χ² = '+vn(chi,2)+(df>0?' (bậc tự do '+df+', ngưỡng 5%: '+vn(crit,2)+'): '+(chi<crit?'phù hợp với tỉ lệ lý thuyết.':'lệch đáng kể so với lý thuyết.'):''); } else $('#mChi',root).textContent=''; }
  $$('[data-n]',root).forEach(b=>b.addEventListener('click',()=>{ const n=+b.dataset.n, p1=[$('#mA1',root).value,$('#mB1',root).value], p2=[$('#mA2',root).value,$('#mB2',root).value], c=PH().map(()=>0);
    const pick=g=>g[Math.random()<.5?0:1]; for(let i=0;i<n;i++){ let z=norm(pick(p1[0])+pick(p2[0])); if(S.two) z+=norm(pick(p1[1])+pick(p2[1])); c[PH().indexOf(pheno(z))]++; } S.sim={n:n,c:c}; chart(); }));
  ui(); }});

/* ============ SINH HỌC 2: TĂNG TRƯỞNG QUẦN THỂ ============ */
SIMS.push({k:'pop',s:'sinh',n:'Tăng trưởng quần thể',d:'So sánh tăng trưởng theo tiềm năng sinh học (hàm mũ) với tăng trưởng trong môi trường có giới hạn (logistic), và quan hệ con mồi – vật ăn thịt.',
build(root){ const S={m:'one'};
  root.innerHTML='<div class="seg" id="qMode"></div><div class="grid2"><div class="card" id="qCtl"></div><div class="card"><canvas class="chart" id="qCh" style="height:300px" aria-label="Đồ thị số lượng cá thể"></canvas><div class="kv" id="qKv"></div><p class="hint" id="qEq"></p></div></div>';
  seg($('#qMode',root),[['one','Một loài: hàm mũ và logistic'],['lv','Con mồi – vật ăn thịt']],'one',k=>{ S.m=k; ctl(); });
  function ctl(){ const c=$('#qCtl',root);
    if(S.m==='one'){ c.innerHTML='<h3>Thông số</h3><div class="ctl">'+slider('qN0','Số cá thể ban đầu N₀',2,200,1,10)+slider('qR','Tốc độ tăng r',0.05,1.5,0.01,0.5)+slider('qK','Sức chứa môi trường K',100,2000,10,1000)+slider('qT','Thời gian quan sát',5,60,1,25)+'</div><p class="hint">Hàm mũ: N(t) = N₀·eʳᵗ. Logistic: N(t) = K / (1 + ((K − N₀)/N₀)·e⁻ʳᵗ).</p>';
      bindSl(c,['qN0','qR','qK','qT'],{qR:v=>vn(v,2)},()=>draw()); }
    else { c.innerHTML='<h3>Thông số (Lotka – Volterra)</h3><div class="ctl">'+slider('lX','Con mồi ban đầu (thỏ)',10,200,1,80)+slider('lY','Vật ăn thịt ban đầu (cáo)',2,60,1,10)+slider('lA','Tốc độ sinh của thỏ',0.2,1.5,0.01,0.8)+slider('lB','Tỉ lệ bị săn',0.005,0.06,0.001,0.02)+slider('lD','Hiệu suất chuyển hóa',0.002,0.03,0.001,0.01)+slider('lG','Tỉ lệ chết của cáo',0.1,1.2,0.01,0.5)+'</div>';
      bindSl(c,['lX','lY','lA','lB','lD','lG'],{lA:v=>vn(v,2),lB:v=>vn(v,3),lD:v=>vn(v,3),lG:v=>vn(v,2)},()=>draw()); }
    draw(); }
  function draw(){ const c=$('#qCtl',root);
    if(S.m==='one'){ const N0=sv(c,'qN0'), r=sv(c,'qR'), K=sv(c,'qK'), T=sv(c,'qT'), ex=[], lg=[]; for(let i=0;i<=300;i++){ const t=T*i/300; ex.push([t,N0*Math.exp(r*t)]); lg.push([t,K/(1+(K-N0)/N0*Math.exp(-r*t))]); }
      const ts=Math.log((K-N0)/N0)/r; drawChart($('#qCh',root),{x0:0,x1:T,y0:0,y1:K*1.6,series:[{pts:ex,color:css('--c2')},{pts:lg,color:css('--c3'),w:2.5},{pts:[[0,K],[T,K]],color:css('--muted'),w:1,dash:true}],vlines:ts>0&&ts<T?[{x:ts,t:'N = K/2'}]:[],xlab:'t',ylab:'N',legend:[['Hàm mũ (J)',css('--c2')],['Logistic (S)',css('--c3')]]});
      $('#qKv',root).innerHTML=kv([['N('+T+') theo hàm mũ','q1'],['N('+T+') theo logistic','q2'],['Tăng nhanh nhất tại','q3']]); $('#q1',root).textContent=vn(N0*Math.exp(r*T),0); $('#q2',root).textContent=vn(lg[300][1],0); $('#q3',root).textContent=ts>0?'t ≈ '+vn(ts,1):'—';
      $('#qEq',root).textContent='Đường cong logistic có dạng chữ S: tăng nhanh nhất khi N = K/2 rồi chậm dần và tiến tới sức chứa K. Đường hàm mũ có dạng chữ J, chỉ đúng khi nguồn sống không giới hạn.'; }
    else { const a=sv(c,'lA'), b=sv(c,'lB'), d=sv(c,'lD'), g=sv(c,'lG'); let y=[sv(c,'lX'),sv(c,'lY')], t=0; const X=[[0,y[0]]], Yp=[[0,y[1]]], T=60, h=0.02, f=(t,u)=>[a*u[0]-b*u[0]*u[1],d*u[0]*u[1]-g*u[1]];
      while(t<T){ y=rk4(f,y,t,h); t+=h; if(Math.round(t/h)%10===0){ X.push([t,y[0]]); Yp.push([t,y[1]]); } }
      drawChart($('#qCh',root),{x0:0,x1:T,y0:0,series:[{pts:X,color:css('--c5')},{pts:Yp,color:css('--c4')}],xlab:'t',ylab:'số cá thể',legend:[['Thỏ',css('--c5')],['Cáo',css('--c4')]]});
      $('#qKv',root).innerHTML=kv([['Điểm cân bằng: thỏ','q1'],['Điểm cân bằng: cáo','q2'],['Thỏ nhiều nhất','q3']]); $('#q1',root).textContent=vn(g/d,0); $('#q2',root).textContent=vn(a/b,0); $('#q3',root).textContent=vn(Math.max.apply(null,X.map(p=>p[1])),0);
      $('#qEq',root).textContent='dx/dt = αx − βxy, dy/dt = δxy − γy. Số lượng hai loài dao động lệch pha: khi thỏ nhiều, cáo tăng theo; cáo nhiều thì thỏ giảm, kéo theo cáo giảm.'; } }
  ctl(); this.redraw=draw; },
start(){ this.redraw&&this.redraw(); }});

/* ============ TOÁN 1: XÁC SUẤT THỰC NGHIỆM ============ */
SIMS.push({k:'prob',s:'toan',n:'Xác suất thực nghiệm',d:'Gieo đồng xu, xúc xắc nhiều lần; quan sát tần suất tiến dần về xác suất lý thuyết (luật số lớn).',
build(root){ const E={coin:{n:'Đồng xu',o:['Sấp','Ngửa'],p:[.5,.5],ev:0,evn:'mặt sấp'},die:{n:'Một xúc xắc',o:['1','2','3','4','5','6'],p:Array(6).fill(1/6),ev:5,evn:'mặt 6 chấm'},two:{n:'Tổng hai xúc xắc',o:['2','3','4','5','6','7','8','9','10','11','12'],p:[1,2,3,4,5,6,5,4,3,2,1].map(v=>v/36),ev:5,evn:'tổng bằng 7'}};
  const S={e:'die',c:[],n:0,hist:[],last:null};
  root.innerHTML='<div class="grid2"><div class="card"><h3>Phép thử</h3><div class="seg" id="xE"></div><div class="row"><button class="btn pri" data-k="1">Gieo 1 lần</button><button class="btn" data-k="10">10 lần</button><button class="btn" data-k="100">100 lần</button><button class="btn" data-k="1000">1000 lần</button><button class="btn" id="xRe">Làm lại</button></div><canvas class="stage" id="xCv" style="height:150px" aria-label="Kết quả lần gieo gần nhất"></canvas><div class="kv">'+kv([['Số lần gieo','xkN'],['Biến cố theo dõi','xkE'],['Tần suất','xkF'],['Xác suất lý thuyết','xkP']])+'</div></div>'
   +'<div class="card"><h3>Tần suất từng kết quả</h3><canvas class="chart" id="xCh1" aria-label="Biểu đồ tần suất"></canvas><h3>Tần suất của biến cố theo số lần gieo</h3><canvas class="chart" id="xCh2" aria-label="Đồ thị hội tụ"></canvas></div></div>';
  seg($('#xE',root),Object.keys(E).map(k=>[k,E[k].n]),S.e,k=>{ S.e=k; re(); });
  const re=()=>{ S.c=E[S.e].o.map(()=>0); S.n=0; S.hist=[]; S.last=null; draw(); };
  function roll(){ const e=E[S.e]; if(S.e==='coin'){ const i=Math.random()<.5?0:1; S.last=[i]; return i; } if(S.e==='die'){ const i=Math.floor(Math.random()*6); S.last=[i+1]; return i; } const a=1+Math.floor(Math.random()*6), b=1+Math.floor(Math.random()*6); S.last=[a,b]; return a+b-2; }
  function go(k){ const e=E[S.e]; let hit=S.n?S.hist[S.hist.length-1][1]*S.n:0; for(let i=0;i<k;i++){ const r=roll(); S.c[r]++; S.n++; if(r===e.ev) hit++; if(S.n<=50||S.n%Math.ceil(S.n/200)===0) S.hist.push([S.n,hit/S.n]); } if(S.hist.length&&S.hist[S.hist.length-1][0]!==S.n) S.hist.push([S.n,hit/S.n]); draw(); }
  function dice(c,x,y,s,v){ c.fillStyle=css('--surface'); c.strokeStyle=css('--ink'); c.lineWidth=2; c.beginPath(); c.roundRect?c.roundRect(x,y,s,s,10):c.rect(x,y,s,s); c.fill(); c.stroke(); const P={1:[[.5,.5]],2:[[.25,.25],[.75,.75]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.25,.25],[.75,.25],[.25,.75],[.75,.75]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.25,.25],[.75,.25],[.25,.5],[.75,.5],[.25,.75],[.75,.75]]}[v]; c.fillStyle=v===1?css('--c2'):css('--ink'); P.forEach(p=>{ c.beginPath(); c.arc(x+p[0]*s,y+p[1]*s,s*.08,0,7); c.fill(); }); }
  function draw(){ const e=E[S.e], f=fitCanvas($('#xCv',root),150), c=f.c, W=f.W, H=f.H; c.clearRect(0,0,W,H);
    if(!S.last){ c.fillStyle=css('--muted'); c.font='14px '+css('--f-body'); c.textAlign='center'; c.fillText('Bấm Gieo để bắt đầu',W/2,H/2); }
    else if(S.e==='coin'){ c.fillStyle=S.last[0]?'#E2B33C':'#C9CED6'; c.strokeStyle=css('--ink'); c.lineWidth=2; c.beginPath(); c.arc(W/2,H/2,52,0,7); c.fill(); c.stroke(); c.fillStyle='#1B2A3D'; c.font='600 18px '+css('--f-display'); c.textAlign='center'; c.textBaseline='middle'; c.fillText(e.o[S.last[0]].toUpperCase(),W/2,H/2); c.textBaseline='alphabetic'; }
    else { const s=96, gap=24, tot=S.last.length*s+(S.last.length-1)*gap; S.last.forEach((v,i)=>dice(c,W/2-tot/2+i*(s+gap),(H-s)/2,s,v)); }
    $('#xkN',root).textContent=S.n; $('#xkE',root).textContent=e.evn; const fr=S.n?S.c[e.ev]/S.n:NaN; $('#xkF',root).textContent=S.n?vn(fr,4):'—'; $('#xkP',root).textContent=vn(e.p[e.ev],4);
    drawChart($('#xCh1',root),{x0:-0.6,x1:e.o.length-0.4,y0:0,y1:Math.max.apply(null,e.p.concat(S.c.map(v=>S.n?v/S.n:0)))*1.25,series:[{pts:e.p.map((p,i)=>[i,p]),type:'bar',color:css('--line'),alpha:1,off:-0.25,bw:Math.min(26,220/e.o.length)},{pts:S.c.map((v,i)=>[i,S.n?v/S.n:0]),type:'bar',color:css('--c1'),off:0.25,bw:Math.min(26,220/e.o.length)}],cats:e.o,legend:[['Lý thuyết',css('--line')],['Thực nghiệm',css('--c1')]]});
    drawChart($('#xCh2',root),{x0:0,x1:Math.max(10,S.n),y0:0,y1:Math.min(1,e.p[e.ev]*3),series:[{pts:[[0,e.p[e.ev]],[Math.max(10,S.n),e.p[e.ev]]],color:css('--c2'),dash:true,w:1.5},{pts:S.hist,color:css('--c1')}],xlab:'số lần gieo',ylab:'tần suất'}); }
  $$('[data-k]',root).forEach(b=>b.addEventListener('click',()=>go(+b.dataset.k))); $('#xRe',root).addEventListener('click',re);
  re(); this.redraw=draw; },
start(){ this.redraw&&this.redraw(); }});

/* ============ TOÁN 2: ƯỚC LƯỢNG π ============ */
SIMS.push({k:'pi',s:'toan',n:'Ước lượng số π (Monte Carlo)',d:'Gieo ngẫu nhiên các điểm vào hình vuông; tỉ lệ điểm rơi trong phần tư hình tròn xấp xỉ π/4.',
build(root){ const S={n:0,k:0,pts:[],hist:[],auto:false};
  root.innerHTML='<div class="grid2"><div class="card"><h3>Gieo điểm</h3><div class="row"><button class="btn" data-m="100">+100 điểm</button><button class="btn" data-m="1000">+1000</button><button class="btn" data-m="10000">+10000</button></div><div class="row"><button class="btn pri" id="mcA">Gieo liên tục</button><button class="btn" id="mcR">Làm lại</button></div>'
   +'<div class="kv">'+kv([['Số điểm n','mkN'],['Trong phần tư hình tròn k','mkK'],['π ≈ 4k/n','mkP'],['Sai lệch so với π','mkE']])+'</div><p class="hint">Diện tích phần tư hình tròn bán kính 1 là π/4, diện tích hình vuông là 1, nên xác suất một điểm rơi vào phần tư hình tròn bằng π/4.</p></div>'
   +'<div class="card"><div class="grid2 wide"><canvas class="stage" id="mcCv" style="aspect-ratio:1/1;max-width:340px" aria-label="Hình vuông và phần tư hình tròn"></canvas><canvas class="chart" id="mcCh" style="height:300px" aria-label="Ước lượng π theo số điểm"></canvas></div></div></div>';
  function add(m){ for(let i=0;i<m;i++){ const x=Math.random(), y=Math.random(), ins=x*x+y*y<=1; S.n++; if(ins) S.k++; if(S.pts.length<6000) S.pts.push([x,y,ins]); else S.pts[S.n%6000]=[x,y,ins]; if(S.n<=100||S.n%Math.ceil(S.n/250)===0) S.hist.push([S.n,4*S.k/S.n]); } draw(); }
  function draw(){ const cv=$('#mcCv',root), r=cv.getBoundingClientRect(), f=fitCanvas(cv,r.width), c=f.c, W=f.W, H=f.H, p=12, s=Math.min(W,H)-2*p; c.clearRect(0,0,W,H);
    c.strokeStyle=css('--ink'); c.lineWidth=1.5; c.strokeRect(p,p,s,s); c.beginPath(); c.arc(p,p+s,s,-Math.PI/2,0); c.stroke();
    const ci=css('--c1'), co=css('--c2'); S.pts.forEach(q=>{ c.fillStyle=q[2]?ci:co; c.fillRect(p+q[0]*s-1,p+(1-q[1])*s-1,2,2); });
    $('#mkN',root).textContent=S.n; $('#mkK',root).textContent=S.k; const est=S.n?4*S.k/S.n:NaN; $('#mkP',root).textContent=S.n?vn(est,5):'—'; $('#mkE',root).textContent=S.n?vn(Math.abs(est-Math.PI),5):'—';
    drawChart($('#mcCh',root),{x0:0,x1:Math.max(100,S.n),y0:2.6,y1:3.7,zero:false,series:[{pts:[[0,Math.PI],[Math.max(100,S.n),Math.PI]],color:css('--c3'),dash:true,w:1.5},{pts:S.hist,color:css('--c1')}],xlab:'số điểm',ylab:'π ước lượng'}); }
  $$('[data-m]',root).forEach(b=>b.addEventListener('click',()=>add(+b.dataset.m)));
  $('#mcA',root).addEventListener('click',()=>{ S.auto=!S.auto; $('#mcA',root).textContent=S.auto?'Dừng':'Gieo liên tục'; });
  $('#mcR',root).addEventListener('click',()=>{ Object.assign(S,{n:0,k:0,pts:[],hist:[]}); draw(); });
  this.lp=loop(()=>{ if(S.auto) add(150); }); draw(); this.redraw=draw; },
start(){ this.lp.start(); this.redraw(); }, stop(){ this.lp.stop(); }});

/* ----- API: mô phỏng hoàn chỉnh được mở từ thư viện "Bài thí nghiệm" ----- */
function show(k,host){ if(active&&active.stop) active.stop(); const sim=SIMS.find(x=>x.k===k); if(!sim) return null; $$(':scope>[data-sb]',host).forEach(el=>{ el.hidden=el.dataset.sb!==k; });
  let el=$(':scope>[data-sb="'+k+'"]',host); if(!el){ el=document.createElement('div'); el.dataset.sb=k; el.className='view'; host.appendChild(el); sim.build.call(sim,el); }
  active=sim; if(sim.start) sim.start(); return sim; }
function hide(){ if(active&&active.stop) active.stop(); active=null; }
window.LAB={SIMS:SIMS,show:show,hide:hide};
})();
