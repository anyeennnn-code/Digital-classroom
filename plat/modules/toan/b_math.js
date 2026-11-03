/* ===== Bàn Toán: thiết bị ngẫu nhiên, biến cố và xác suất ===== */
(function(){
const SUIT=['♥','♦','♣','♠'], SUITN=['cơ','rô','chuồn','bích'], RANK=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const BALL=['#D9482B','#2F6FE4','#1E9E6A'], BALLN=['đỏ','xanh lam','xanh lục'];
const SPC=['#2F6FE4','#D9482B','#1E9E6A','#C77700','#9A4BD6','#0E8FA3','#C2337B','#5B6A82'], SPN=['xanh lam','đỏ','xanh lục','cam','tím','xanh ngọc','hồng','xám'];
const fact=n=>{ let r=1; for(let i=2;i<=n;i++) r*=i; return r; }, C=(n,k)=>k<0||k>n?0:fact(n)/(fact(k)*fact(n-k));
const die=n=>({n:'Xúc xắc '+n+' mặt',kind:'equip',w:80,h:80,faces:n,d:'Xúc xắc cân đối có '+n+' mặt, đánh số từ 1 đến '+n+'.',draw:(c,o,s)=>drawDie(c,o,s,n)});
const T={
 coin:{n:'Đồng xu',kind:'equip',w:80,h:80,d:'Đồng xu cân đối có hai mặt sấp (S) và ngửa (N).',draw(c,o,s){ const v=last(s,o); c.fillStyle=v===1?'#E2B33C':'#C9CED6'; c.strokeStyle='#5A4A1A'; c.lineWidth=2; c.beginPath(); c.arc(0,0,32,0,7); c.fill(); c.stroke(); c.beginPath(); c.arc(0,0,26,0,7); c.stroke(); c.fillStyle='#3A2E10'; c.font='700 22px '+css('--f-display'); c.textAlign='center'; c.textBaseline='middle'; c.fillText(v==null?'S/N':v?'N':'S',0,1); }},
 d4:die(4), d6:die(6), d8:die(8), d12:die(12), d20:die(20),
 spinner:{n:'Vòng quay',kind:'equip',w:130,h:140,d:'Vòng quay chia thành các hình quạt bằng nhau có màu khác nhau.',p:{k:4},props:[{k:'k',l:'Số hình quạt',type:'range',min:2,max:8,step:1,dec:0}],
  draw(c,o,s){ const k=o.p.k; for(let i=0;i<k;i++){ c.fillStyle=SPC[i]; c.beginPath(); c.moveTo(0,0); c.arc(0,0,56,-Math.PI/2+i*2*Math.PI/k,-Math.PI/2+(i+1)*2*Math.PI/k); c.closePath(); c.fill(); } c.strokeStyle=css('--ink'); c.lineWidth=2; c.beginPath(); c.arc(0,0,56,0,7); c.stroke();
   const sp=s&&s.x.spin&&s.x.spin[o.id]; let ang=sp?sp.a:-Math.PI/2; c.save(); c.rotate(ang+Math.PI/2); c.fillStyle=css('--ink'); c.beginPath(); c.moveTo(0,-48); c.lineTo(6,0); c.lineTo(-6,0); c.closePath(); c.fill(); c.restore(); c.fillStyle=css('--surface'); c.beginPath(); c.arc(0,0,7,0,7); c.fill(); c.stroke(); }},
 urn:{n:'Hộp bi',kind:'equip',w:150,h:130,d:'Hộp đựng các viên bi cùng kích thước khác màu; lấy ngẫu nhiên một số viên.',p:{r:3,b:5,g:0,k:2,rep:false},props:[{k:'r',l:'Số bi đỏ',type:'range',min:0,max:10,step:1,dec:0},{k:'b',l:'Số bi xanh lam',type:'range',min:0,max:10,step:1,dec:0},{k:'g',l:'Số bi xanh lục',type:'range',min:0,max:10,step:1,dec:0},{k:'k',l:'Số bi lấy ra',type:'range',min:1,max:4,step:1,dec:0},{k:'rep',l:'Lấy có hoàn lại',type:'bool'}],
  draw(c,o,s){ c.fillStyle='rgba(200,170,120,.35)'; c.strokeStyle='#8B6F47'; c.lineWidth=2; c.beginPath(); c.moveTo(-60,-20); c.lineTo(-52,50); c.lineTo(52,50); c.lineTo(60,-20); c.closePath(); c.fill(); c.stroke(); const cnt=[o.p.r,o.p.b,o.p.g]; let i=0; cnt.forEach((n,col)=>{ for(let j=0;j<n;j++){ const x=-42+(i%8)*12, y=40-Math.floor(i/8)*12; c.fillStyle=BALL[col]; c.beginPath(); c.arc(x,y,5.5,0,7); c.fill(); i++; } });
   const v=last(s,o); if(v){ let x=-((o.p.k-1)*16)/2; v.seq.forEach(col=>{ c.fillStyle=BALL[col]; c.strokeStyle=css('--ink'); c.lineWidth=1; c.beginPath(); c.arc(x,-42,7,0,7); c.fill(); c.stroke(); x+=16; }); } }},
 cards:{n:'Bộ bài 52 lá',kind:'equip',w:90,h:120,d:'Rút ngẫu nhiên một lá từ bộ bài tây 52 lá (4 chất, mỗi chất 13 lá).',draw(c,o,s){ c.fillStyle='#2F4C8F'; c.fillRect(-36,-46,64,88); c.strokeStyle='#1B2A50'; c.strokeRect(-36,-46,64,88); const v=last(s,o); c.fillStyle='#fff'; c.strokeStyle=css('--ink'); c.lineWidth=1.5; c.fillRect(-28,-54,64,88); c.strokeRect(-28,-54,64,88); if(v!=null){ const su=Math.floor(v/13), r=v%13; c.fillStyle=su<2?'#C0392B':'#1B2A3D'; c.font='700 20px '+css('--f-display'); c.textAlign='center'; c.textBaseline='middle'; c.fillText(RANK[r],4,-24); c.font='28px serif'; c.fillText(SUIT[su],4,8); } else { c.fillStyle=css('--muted'); c.font='13px '+css('--f-body'); c.textAlign='center'; c.fillText('Rút lá',4,-10); } }}
};
function drawDie(c,o,s,n){ const v=last(s,o); c.fillStyle='#FFFFFF'; c.strokeStyle=css('--ink'); c.lineWidth=2;
  if(n===6){ c.beginPath(); c.roundRect?c.roundRect(-32,-32,64,64,10):c.rect(-32,-32,64,64); c.fill(); c.stroke(); const P={1:[[0,0]],2:[[-14,-14],[14,14]],3:[[-14,-14],[0,0],[14,14]],4:[[-14,-14],[14,-14],[-14,14],[14,14]],5:[[-14,-14],[14,-14],[0,0],[-14,14],[14,14]],6:[[-14,-14],[14,-14],[-14,0],[14,0],[-14,14],[14,14]]}[v||5]; c.fillStyle=v===1?'#C0392B':v==null?css('--line'):'#1B2A3D'; P.forEach(p=>{ c.beginPath(); c.arc(p[0],p[1],5.5,0,7); c.fill(); }); return; }
  const sides=n===4?3:n===8?4:n===12?5:6, R=36; c.beginPath(); for(let i=0;i<sides;i++){ const a=-Math.PI/2+i*2*Math.PI/sides; i?c.lineTo(R*Math.cos(a),R*Math.sin(a)):c.moveTo(R*Math.cos(a),R*Math.sin(a)); } c.closePath(); c.fillStyle={4:'#FDE8D7',8:'#E3EEFB',12:'#E6F5EC',20:'#F2E6FA'}[n]; c.fill(); c.stroke();
  c.fillStyle='#1B2A3D'; c.font='700 '+(n===4?18:20)+'px '+css('--f-display'); c.textAlign='center'; c.textBaseline='middle'; c.fillText(v==null?'d'+n:String(v),0,n===4?6:2); }
const last=(s,o)=>s&&s.x.last?s.x.last[o.id]:null;
/* ---- phân phối, gieo, điều kiện ---- */
function dist(o){ const t=o.t; if(t==='coin') return [[0,.5],[1,.5]]; if(T[t].faces){ const n=T[t].faces; return Array.from({length:n},(_,i)=>[i+1,1/n]); } if(t==='spinner'){ const k=o.p.k; return Array.from({length:k},(_,i)=>[i,1/k]); } if(t==='cards') return Array.from({length:52},(_,i)=>[i,1/52]);
  if(t==='urn'){ const R=o.p.r,B=o.p.b,G=o.p.g,N=R+B+G,k=o.p.k, out=[]; if(N===0||(!o.p.rep&&k>N)) return null; for(let a=0;a<=k;a++) for(let b=0;a+b<=k;b++){ const g=k-a-b; let p; if(o.p.rep) p=fact(k)/(fact(a)*fact(b)*fact(g))*Math.pow(R/N,a)*Math.pow(B/N,b)*Math.pow(G/N,g); else p=C(R,a)*C(B,b)*C(G,g)/C(N,k); if(p>0) out.push([{c:[a,b,g]},p]); } return out; } return null; }
function sample(o){ const t=o.t; if(t==='coin') return Math.random()<.5?0:1; if(T[t].faces) return 1+Math.floor(Math.random()*T[t].faces); if(t==='spinner') return Math.floor(Math.random()*o.p.k); if(t==='cards') return Math.floor(Math.random()*52);
  if(t==='urn'){ const pool=[]; [o.p.r,o.p.b,o.p.g].forEach((n,col)=>{ for(let i=0;i<n;i++) pool.push(col); }); const seq=[]; for(let i=0;i<o.p.k;i++){ if(!pool.length) break; const j=Math.floor(Math.random()*pool.length); seq.push(pool[j]); if(!o.p.rep) pool.splice(j,1); } const cc=[0,0,0]; seq.forEach(x=>cc[x]++); return {c:cc,seq:seq}; } }
function opts(o){ const t=o.t, A=[['any','bất kì']];
  if(t==='coin') return A.concat([['v0','mặt sấp'],['v1','mặt ngửa']]);
  if(T[t].faces){ const n=T[t].faces, r=A.concat([['even','số chấm chẵn'],['odd','số chấm lẻ'],['prime','số nguyên tố']]); for(let i=1;i<=n;i++) r.push(['v'+i,'ra số '+i]); for(let i=2;i<=n;i++) r.push(['ge'+i,'ra số ≥ '+i]); return r; }
  if(t==='spinner') return A.concat(Array.from({length:o.p.k},(_,i)=>['v'+i,'dừng ở màu '+SPN[i]]));
  if(t==='cards') return A.concat([['s0','lá cơ ♥'],['red','lá màu đỏ (cơ, rô)'],['ace','lá át (A)'],['face','lá J, Q hoặc K'],['s3','lá bích ♠'],['as','át bích']]);
  if(t==='urn'){ const r=A.concat([['r1','có ít nhất 1 bi đỏ'],['r0','không có bi đỏ'],['same','các bi cùng màu'],['diff','các bi khác màu nhau']]); for(let i=1;i<=o.p.k;i++) r.push(['re'+i,'đúng '+i+' bi đỏ']); for(let i=1;i<=o.p.k;i++) r.push(['be'+i,'đúng '+i+' bi xanh lam']); return r; } return A; }
const isP=n=>n>1&&[2,3,5,7,11,13,17,19].indexOf(n)>=0;
function test(o,cnd,v){ if(!cnd||cnd==='any') return true; const t=o.t;
  if(t==='coin'||t==='spinner') return 'v'+v===cnd;
  if(T[t].faces){ if(cnd==='even') return v%2===0; if(cnd==='odd') return v%2===1; if(cnd==='prime') return isP(v); if(cnd.startsWith('ge')) return v>=+cnd.slice(2); return 'v'+v===cnd; }
  if(t==='cards'){ const su=Math.floor(v/13), r=v%13; return cnd==='s0'?su===0:cnd==='red'?su<2:cnd==='ace'?r===0:cnd==='face'?r>=10:cnd==='s3'?su===3:cnd==='as'?su===3&&r===0:true; }
  if(t==='urn'){ const c=v.c, k=c[0]+c[1]+c[2]; return cnd==='r1'?c[0]>=1:cnd==='r0'?c[0]===0:cnd==='same'?c.some(x=>x===k):cnd==='diff'?c.every(x=>x<=1):cnd.startsWith('re')?c[0]===+cnd.slice(2):cnd.startsWith('be')?c[1]===+cnd.slice(2):true; } return true; }
function sumOK(s,ds,vals){ const sm=s.x.sum||{op:'none'}; if(sm.op==='none'||!ds.length) return true; const tot=vals.reduce((a,b)=>a+b,0); return sm.op==='eq'?tot===+sm.v:sm.op==='ge'?tot>=+sm.v:tot<=+sm.v; }
function devices(s){ return s.items.filter(o=>T[o.t]&&T[o.t].sample!==false&&(!o.bench||o.bench==='xs')); }
function event(s,devs,vals){ for(let i=0;i<devs.length;i++) if(!test(devs[i],s.x.cond[devs[i].id],vals[i])) return false; const di=devs.map((o,i)=>T[o.t].faces?i:-1).filter(i=>i>=0); return sumOK(s,di,di.map(i=>vals[i])); }
function theory(s){ const devs=devices(s); if(!devs.length) return null; const D=devs.map(dist); if(D.some(d=>!d)) return {p:NaN}; const size=D.reduce((a,d)=>a*d.length,1);
  if(size<=400000){ let P=0; const vals=new Array(devs.length); const rec=(i,p)=>{ if(i===devs.length){ if(event(s,devs,vals)) P+=p; return; } for(const [v,q] of D[i]){ vals[i]=v; rec(i+1,p*q); } }; rec(0,1); return {p:P,exact:true}; }
  let k=0; const N=100000; for(let t=0;t<N;t++){ const vals=devs.map(sample); if(event(s,devs,vals)) k++; } return {p:k/N,exact:false}; }
function frac(p){ if(!(p>0)||p>=1) return p===0?'0':p>=1?'1':''; let best=null; for(let d=1;d<=5000;d++){ const n=Math.round(p*d); if(n>0&&Math.abs(n/d-p)<1e-10){ best=[n,d]; break; } } return best?best[0]+'/'+best[1]:''; }
function sig(s){ return JSON.stringify(devices(s).map(o=>[o.id,o.t,o.p,s.x.cond[o.id]||'any']))+JSON.stringify(s.x.sum); }
function run(s,N){ const devs=devices(s); if(!devs.length){ toast('Đặt ít nhất một đồng xu, xúc xắc, vòng quay, hộp bi hoặc bộ bài lên bàn.'); return; } if(devs.some(o=>!dist(o))){ toast('Hộp bi chưa hợp lệ: số bi lấy ra lớn hơn số bi trong hộp.'); return; }
  const R=s.x.run; const di=devs.map((o,i)=>T[o.t].faces?i:-1).filter(i=>i>=0); let vals;
  for(let t=0;t<N;t++){ vals=devs.map(sample); R.n++; const ok=event(s,devs,vals); if(ok) R.k++; if(di.length){ const sm=di.reduce((a,i)=>a+vals[i],0); R.sums[sm]=(R.sums[sm]||0)+1; } if(R.n<=60||R.n%Math.ceil(R.n/300)===0) R.hist.push([R.n,R.k/R.n]); if(N<=10) R.recent.unshift({v:devs.map((o,i)=>show(o,vals[i])).join(' · '),ok:ok}); }
  if(R.hist.length&&R.hist[R.hist.length-1][0]!==R.n) R.hist.push([R.n,R.k/R.n]); R.recent=R.recent.slice(0,8);
  devs.forEach((o,i)=>{ s.x.last[o.id]=vals[i]; if(o.t==='spinner'){ const k=o.p.k, target=-Math.PI/2+(vals[i]+0.5)*2*Math.PI/k, cur=(s.x.spin[o.id]||{a:-Math.PI/2}).a; s.x.spin[o.id]={a:cur,to:target+Math.PI*2*(3+Math.floor(Math.random()*2)),from:cur,t:0}; } }); }
function show(o,v){ const t=o.t; if(t==='coin') return v?'N':'S'; if(T[t].faces) return String(v); if(t==='spinner') return SPN[v]; if(t==='cards') return RANK[v%13]+SUIT[Math.floor(v/13)]; if(t==='urn') return v.seq.map(x=>BALLN[x]).join('+'); return '?'; }
function sumDist(s){ const ds=devices(s).filter(o=>T[o.t].faces); if(!ds.length) return null; let d={0:1}; ds.forEach(o=>{ const n=T[o.t].faces, nd={}; Object.keys(d).forEach(a=>{ for(let f=1;f<=n;f++){ const k=+a+f; nd[k]=(nd[k]||0)+d[a]/n; } }); d=nd; }); return d; }
BENCH.reg('toan',{n:'Toán',T:T,
 cats:[{n:'Đồng xu và xúc xắc',items:['coin','d4','d6','d8','d12','d20']},{n:'Vòng quay',items:['spinner']},{n:'Hộp bi và bộ bài',items:['urn','cards']}],
 tip:'Đặt các thiết bị lên bàn, chọn biến cố ở khung bên phải rồi bấm gieo để so sánh tần suất với xác suất lý thuyết.',
 init(s){ s.x.cond=s.x.cond||{}; s.x.sum=s.x.sum||{op:'none',v:7}; s.x.last={}; s.x.spin={}; s.x.run={n:0,k:0,hist:[],sums:{},recent:[]}; s.x.sig=''; },
 sim(s){ if(!s.x.cond) this.init(s); const g=sig(s); if(g!==s.x.sig){ s.x.sig=g; s.x.run={n:0,k:0,hist:[],sums:{},recent:[]}; s.x.th=theory(s); } },
 tick(s,dt){ s.time+=dt; let ch=false; Object.keys(s.x.spin||{}).forEach(id=>{ const sp=s.x.spin[id]; if(sp.to!=null&&sp.t<1){ sp.t=Math.min(1,sp.t+dt/1.4); const e=1-Math.pow(1-sp.t,3); sp.a=sp.from+(sp.to-sp.from)*e; ch=true; } }); return ch; },
 tap(s,o){ run(s,1); return true; },
 panel(s,el,light){ const devs=devices(s), R=s.x.run||{n:0,k:0,hist:[],sums:{},recent:[]}, th=s.x.th;
   if(light){ return; }
   let h='<h3>Biến cố cần tính xác suất</h3>';
   if(!devs.length){ el.innerHTML=h+'<p class="hint">Đặt đồng xu, xúc xắc, vòng quay, hộp bi hoặc bộ bài lên bàn. Mỗi lần thử, mọi thiết bị trên bàn cùng được gieo (quay, rút) một lần.</p>'; return; }
   h+='<div class="view" style="gap:6px">'+devs.map((o,i)=>'<div class="row" style="flex-wrap:nowrap"><span class="lab" style="min-width:92px">'+esc(T[o.t].n.replace('Xúc xắc ','XX '))+(devs.filter(x=>x.t===o.t).length>1?' '+(devs.filter(x=>x.t===o.t).indexOf(o)+1):'')+'</span><select data-cond="'+o.id+'" style="flex:1;min-width:0">'+opts(o).map(q=>'<option value="'+q[0]+'"'+((s.x.cond[o.id]||'any')===q[0]?' selected':'')+'>'+esc(q[1])+'</option>').join('')+'</select></div>').join('');
   if(devs.some(o=>T[o.t].faces)) h+='<div class="row" style="flex-wrap:nowrap"><span class="lab" style="min-width:92px">Tổng số chấm</span><select id="mSumOp"><option value="none">không xét</option><option value="eq">bằng</option><option value="ge">lớn hơn hoặc bằng</option><option value="le">nhỏ hơn hoặc bằng</option></select><input type="number" id="mSumV" class="num" style="width:64px" value="'+(s.x.sum.v)+'"></div>';
   h+='</div><div class="row"><button class="btn pri sm" data-run="1">Thử 1 lần</button><button class="btn sm" data-run="10">10 lần</button><button class="btn sm" data-run="100">100</button><button class="btn sm" data-run="1000">1000</button><button class="btn sm" data-run="10000">10000</button><button class="btn sm" id="mReset">Làm lại</button></div>';
   const pth=th&&isFinite(th.p)?th.p:NaN, fr=frac(pth);
   h+='<div class="kv"><div><span>Số lần thử</span><b>'+R.n+'</b></div><div><span>Biến cố xảy ra</span><b>'+R.k+'</b></div><div><span>Tần suất</span><b>'+(R.n?vn(R.k/R.n,4):'—')+'</b></div><div><span>Xác suất lý thuyết</span><b>'+(isFinite(pth)?(th.exact?'':'≈ ')+vn(pth,4)+(th.exact&&fr?' = '+fr:''):'—')+'</b></div></div>';
   if(R.recent.length) h+='<ul class="blog">'+R.recent.map(r=>'<li class="'+(r.ok?'good':'')+'">'+esc(r.v)+(r.ok?' · biến cố xảy ra':'')+'</li>').join('')+'</ul>';
   h+='<canvas class="chart" id="mConv" style="height:170px" aria-label="Tần suất theo số lần thử"></canvas>';
   const sd=sumDist(s); if(sd) h+='<h3>Phân bố tổng số chấm</h3><canvas class="chart" id="mSum" style="height:170px" aria-label="Phân bố tổng số chấm"></canvas>';
   h+='<p class="hint">Xác suất lý thuyết được tính bằng cách liệt kê toàn bộ kết quả có thể. Số lần thử càng lớn, tần suất càng gần xác suất (luật số lớn).</p>';
   el.innerHTML=h;
   $$('[data-cond]',el).forEach(x=>x.addEventListener('change',()=>{ s.x.cond[x.dataset.cond]=x.value; BENCH.change(); }));
   const so=$('#mSumOp',el); if(so){ so.value=s.x.sum.op; so.addEventListener('change',()=>{ s.x.sum.op=so.value; BENCH.change(); }); $('#mSumV',el).addEventListener('change',e=>{ s.x.sum.v=+e.target.value; BENCH.change(); }); }
   $$('[data-run]',el).forEach(b=>b.addEventListener('click',()=>{ run(s,+b.dataset.run); BENCH.change(true); }));
   $('#mReset',el).addEventListener('click',()=>{ s.x.sig=''; BENCH.change(); });
   drawChart($('#mConv',el),{x0:0,x1:Math.max(10,R.n),y0:0,y1:Math.min(1,Math.max(0.05,(isFinite(pth)?pth:0.5)*2,...R.hist.map(p=>p[1]))),series:[{pts:isFinite(pth)?[[0,pth],[Math.max(10,R.n),pth]]:[],color:css('--c2'),dash:true,w:1.5},{pts:R.hist,color:css('--c1')}],xlab:'số lần thử',ylab:'tần suất'});
   if(sd){ const ks=Object.keys(sd).map(Number).sort((a,b)=>a-b), lo=ks[0], hi=ks[ks.length-1]; drawChart($('#mSum',el),{x0:lo-0.7,x1:hi+0.7,y0:0,xstep:Math.max(1,Math.ceil((hi-lo)/12)),series:[{pts:ks.map(k=>[k,sd[k]]),type:'bar',color:css('--line'),alpha:1,bw:Math.max(4,200/(hi-lo+1)),off:-0.25},{pts:ks.map(k=>[k,R.n?(R.sums[k]||0)/R.n:0]),type:'bar',color:css('--c3'),bw:Math.max(4,200/(hi-lo+1)),off:0.25}],legend:[['Lý thuyết',css('--line')],['Thực nghiệm',css('--c3')]]}); } },
 templates:[
  ['Tổng số chấm khi gieo hai xúc xắc',s=>{ const A=BENCH.addItem; A(s,'d6',380,300); A(s,'d6',520,300); s.x.cond={}; s.x.sum={op:'eq',v:7}; }],
  ['Rút hai viên bi không hoàn lại',s=>{ const A=BENCH.addItem; const u=A(s,'urn',480,320,{r:3,b:5,g:0,k:2,rep:false}); s.x.cond={}; s.x.cond[u.id]='r1'; s.x.sum={op:'none',v:7}; }],
  ['Gieo đồng xu và xúc xắc',s=>{ const A=BENCH.addItem; const c=A(s,'coin',380,300), d=A(s,'d6',540,300); s.x.cond={}; s.x.cond[c.id]='v1'; s.x.cond[d.id]='even'; s.x.sum={op:'none',v:7}; }],
  ['Rút một lá bài',s=>{ const A=BENCH.addItem; const c=A(s,'cards',480,300); s.x.cond={}; s.x.cond[c.id]='face'; s.x.sum={op:'none',v:7}; }],
  ['Vòng quay 4 màu',s=>{ const A=BENCH.addItem; const v=A(s,'spinner',480,300,{k:4}); s.x.cond={}; s.x.cond[v.id]='v0'; s.x.sum={op:'none',v:7}; }]]
});
})();
