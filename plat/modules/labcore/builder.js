/* ===== Tự xây dựng thí nghiệm: khung chung cho 4 môn =====
   Mỗi môn đăng ký một "bàn" qua BENCH.reg(key, def):
   def = { n, benches:[[k,tên]], cats:[{n, bench, items:[t,...]}], T:{t:{n, kind:'equip'|'subst', w, h, d(mô tả), p:{mặc định}, props:[...], draw(c,o,S), terms?(o), accepts?, rot?}},
           drop?(S,t,target) , sim(S), panel(S,el), tick?(S,dt), bg?(c,S), over?(c,S), actions?(o,S), templates:[[tên, fn(S)]] } */
const BENCH=(function(){
const LW=1000, LH=600, DEF={}, STA={tna:{},mp:{}};
let ST=STA.tna;
/* ---- Mô phỏng (module mophonghientuong) dùng lại bàn này ở chế độ 'mp'. MPS = {môn: '*' | {tpl:[tên mẫu], sim:[khóa LAB]}}:
   chế độ 'tna' (Thí nghiệm ảo, STEM) bỏ các mục đó, chế độ 'mp' chỉ hiện các mục đó. Mỗi chế độ giữ trạng thái bàn và bài đã lưu riêng. ---- */
let MODE='tna', MPS=null; const HOOK={};
function isMP(k,e){ const m=MPS&&MPS[k]; if(!m) return false; if(m==='*') return true; return e.k==='sim'?(m.sim||[]).indexOf(e.id)>=0:(m.tpl||[]).indexOf(e.n)>=0; }
function keep(e){ return MODE==='mp'?isMP(cur,e):!isMP(cur,e); }
const SK=()=>MODE==='mp'?'bench.mp.':'bench.', SAVED=()=>MODE==='mp'?'mophong.saved':'bench.saved';
/* ---- Kết thúc và xem đáp án (giai đoạn 2 kế hoạch tách hai phân hệ). Mỗi bàn của Thí nghiệm ảo có cờ s.x['done_'+bàn].
   Nguyên tắc: không có dụng cụ thì không có số; chưa kết thúc thì không có đáp án (giá trị tham khảo, đường lí thuyết, nồng độ ẩn) – môn đọc BENCH.done().
   Sau khi kết thúc, bàn khóa lại: không thêm, kéo, nối dây, xóa, chỉnh thiết bị, không chạy tiếp quá trình; nút đổi thành Mở khóa để làm tiếp (giữ số liệu). ---- */
function finKey(s){ return 'done_'+((s&&DEF[s.subj]&&DEF[s.subj].benches)?s.bench:''); }
function canFinish(){ return MODE==='tna'&&!!cur&&cur!=='stem'; }
function isDone(s){ s=s||S(); return !!(s&&canFinish()&&s.x&&s.x[finKey(s)]); }
/* giai đoạn 4: nhật kí thao tác, luật an toàn, câu hỏi chặn mốc (thinghiem/flow.js); không có LABFLOW thì bỏ qua */
const FL=(s,ev)=>{ if(window.LABFLOW) try{ LABFLOW.ev(s,ev); }catch(e){ PHS.err('labcore',e,'nhật kí'); } };
const PRE=(s,ev)=>{ if(!window.LABFLOW) return ''; try{ return LABFLOW.pre(s,ev)||''; }catch(e){ PHS.err('labcore',e,'luật an toàn'); return ''; } };
function locked(){ if(window.LABFLOW&&LABFLOW.blocked(S())) return true; if(!isDone()) return false; toast(I18N.t('Bài đã kết thúc nên không sửa được số liệu. Bấm “Mở khóa để làm tiếp” nếu cần đo thêm.')); return true; }
function lockUI(){ const d=isDone(); ['#bdProps','#bdOut'].forEach(sel=>{ const el=$(sel); if(!el) return; el.classList.toggle('bdlocked',d); if(d) el.querySelectorAll('button,input,select,textarea').forEach(x=>{ if(!x.closest('[data-keep]')) x.disabled=true; }); });
  const b=$('#bdDone'); if(b){ b.hidden=!canFinish(); const want=d?'Mở khóa để làm tiếp':'Kết thúc và xem đáp án'; if(b.dataset.vi!==want){ b.dataset.vi=want; b.textContent=want; } b.classList.toggle('pri',!d); b.setAttribute('aria-pressed',String(d)); }
  const n=$('#bdDoneNote'); if(n) n.hidden=!d; }
function setDone(v){ const s=S(); if(!s||!canFinish()) return; if(v){ FL(s,{k:'done'}); s.x[finKey(s)]=Date.now(); HALT=false; note('Đã kết thúc bài: số liệu khóa lại, đáp án và giá trị tham khảo hiện ở khung kết quả.','good'); } else { delete s.x[finKey(s)]; note('Đã mở khóa bài để làm tiếp.'); } s.sel=null; s.selW=null; change(); }
let cur=null, cv=null, ctx=null, K=1, lp=null, drag=null, wiring=null, hover=null;
const uid=()=>Math.random().toString(36).slice(2,9);
function S(){ return ST[cur]; }
/* ---- cô lập lỗi theo môn: hàm của một môn lỗi thì chỉ phần đó của môn ấy tạm dừng, các môn khác chạy bình thường ---- */
const SUBJN={ly:'Vật lý',hoa:'Hóa học',sinh:'Sinh học',toan:'Toán',stem:'STEM'}, FAULT={};
function fault(k,m,e){ PHS.err(k,e,'bàn · '+m); const f=FAULT[k]=FAULT[k]||{}; if(f[m]) return; f[m]=1; toast('Bàn '+(SUBJN[k]||(DEF[k]&&DEF[k].n)||k)+' vừa gặp lỗi nên đã tạm dừng phần bị lỗi. Các môn và phân hệ khác vẫn dùng bình thường.'); }
function run(m){ const d=DEF[cur], f=d&&d[m]; if(typeof f!=='function') return; try{ return f.apply(d,[].slice.call(arguments,1)); }catch(e){ fault(cur,m,e); } }
function acc(t,o,s){ const tp=T(o.t); if(!tp||!tp.accepts) return false; try{ return tp.accepts(t,o,s); }catch(e){ fault(cur,'accepts',e); return false; } }
function fresh(k){ const d=DEF[k]; return {subj:k,bench:d.benches?d.benches[0][0]:'',items:[],wires:[],sel:null,selW:null,log:[],time:0,x:{}}; }
function T(t){ return DEF[cur].T[t]; }
function bbox(o){ const tp=T(o.t), r=o.rot%180!==0; const w=r?tp.h:tp.w, h=r?tp.w:tp.h; return {x0:o.x-w/2,y0:o.y-h/2,x1:o.x+w/2,y1:o.y+h/2}; }
function itemAt(x,y,filter){ const s=S(); for(let i=s.items.length-1;i>=0;i--){ const o=s.items[i]; if(o.bench!==s.bench) continue; if(filter&&!filter(o)) continue; const b=bbox(o); if(x>=b.x0-4&&x<=b.x1+4&&y>=b.y0-4&&y<=b.y1+4) return o; } return null; }
function terms(o){ const tp=T(o.t); if(!tp.terms) return []; return tp.terms(o).map(p=>{ const a=o.rot*Math.PI/180, dx=p[0], dy=p[1]; return [o.x+dx*Math.cos(a)-dy*Math.sin(a),o.y+dx*Math.sin(a)+dy*Math.cos(a)]; }); }
function termAt(x,y){ const s=S(); for(const o of s.items){ if(o.bench!==s.bench) continue; const ts=terms(o); for(let k=0;k<ts.length;k++) if(Math.hypot(ts[k][0]-x,ts[k][1]-y)<14) return [o.id,k]; } return null; }
const byId=id=>S().items.find(o=>o.id===id);
function wirePts(w){ const a=byId(w.a[0]), b=byId(w.b[0]); if(!a||!b) return null; const p=terms(a)[w.a[1]], q=terms(b)[w.b[1]]; if(!p||!q) return null; /* dây cố định: đoạn thẳng hoặc gấp khúc vuông góc như sơ đồ mạch (giáo viên chọn 22/11/2026, thay dây rủ của phiên bản 85) */ const mx=(p[0]+q[0])/2; return Math.abs(p[1]-q[1])<2||Math.abs(p[0]-q[0])<2?[p,q]:[p,[mx,p[1]],[mx,q[1]],q]; }
/* màu dây: đen nếu một đầu nối cực âm của nguồn hoặc chốt (−) của đồng hồ, còn lại đỏ (quy ước phòng thực hành) */
function wireCol(w){ if(w.col) return w.col; const neg=e=>{ const o=byId(e[0]); return !!o&&((/battery|dcsrc|acsrc/.test(o.t)&&e[1]===0)||(/ammeter|voltmeter|multimeter|vsens|isens/.test(o.t)&&e[1]===1)); }; return neg(w.a)||neg(w.b)?'#1E1F22':'#C0392B'; }
function segDist(x,y,a,b){ const dx=b[0]-a[0], dy=b[1]-a[1], n=dx*dx+dy*dy, t=n?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/n)):0; return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy); }
function wireAt(x,y){ const s=S(); return s.wires.find(w=>{ if(w.bench!==s.bench) return false; const P=wirePts(w); if(!P) return false; for(let i=1;i<P.length;i++) if(segDist(x,y,P[i-1],P[i])<7) return true; return false; })||null; }
/* ---- thêm, xóa, mô phỏng ---- */
function addItem(t,x,y){ const s=S(), tp=T(t); const o={id:uid(),t:t,x:x,y:y,rot:0,bench:s.bench,p:JSON.parse(JSON.stringify(tp.p||{})),c:tp.accepts?{}:undefined};
  const b=bbox(o); o.x=Math.max(b.x1-b.x0>LW?LW/2:(b.x1-b.x0)/2+6,Math.min(LW-(b.x1-b.x0)/2-6,o.x)); o.y=Math.max((b.y1-b.y0)/2+6,Math.min(LH-(b.y1-b.y0)/2-6,o.y));
  s.items.push(o); s.sel=o.id; s.selW=null; run('added',s,o); FL(s,{k:'add',t:t,id:o.id}); if(window.ART) ART.click(); change(); return o; }
function freeSpot(t){ const s=S(), tp=T(t), n=s.items.filter(o=>o.bench===s.bench).length; return [160+(n%5)*170+Math.random()*10,150+Math.floor(n/5)%3*170]; }
function drop(t,x,y,clicked){ if(locked()) return; const s=S(), d=DEF[cur], tp=T(t);
  if(tp.kind==='subst'){ let target=x==null?null:itemAt(x,y,o=>acc(t,o,s));
    if(!target&&clicked){ const sel=byId(s.sel); if(sel&&acc(t,sel,s)) target=sel; else { const cs=s.items.filter(o=>o.bench===s.bench&&acc(t,o,s)); if(cs.length===1) target=cs[0]; } }
    if(!target){ toast((d.noTarget&&run('noTarget',t))||'Hãy thả '+lc(tp.n)+' vào một dụng cụ chứa trên bàn.'); return; }
    const warn=run('safety',s,{k:'drop',t:t,target:target}); if(warn) note(warn,'bad'); /* móc luật an toàn của môn (trả về câu cảnh báo) */
    const ev={k:'drop',t:t,target:target,tt:target.t,id:target.id}; PRE(s,ev); /* luật an toàn giai đoạn 4: hậu quả có thể làm hỏng dụng cụ (ev.stop) */
    if(ev.stop){ s.sel=target.id; change(); return; }
    const msg=run('drop',s,t,target); s.sel=target.id; if(msg) note(msg); FL(s,{k:'drop',t:t,tt:target.t,id:target.id}); change(); return; }
  if(x==null){ const p=freeSpot(t); x=p[0]; y=p[1]; } addItem(t,x,y); }
function del(){ if(locked()) return; const s=S(); if(s.selW){ PRE(s,{k:'delwire'}); s.wires=s.wires.filter(w=>w.id!==s.selW); s.selW=null; FL(s,{k:'delwire'}); change(); return; } const o=byId(s.sel); if(!o) return; PRE(s,{k:'del',t:o.t,id:o.id}); FL(s,{k:'del',t:o.t,id:o.id}); s.items=s.items.filter(x=>x!==o); s.wires=s.wires.filter(w=>w.a[0]!==o.id&&w.b[0]!==o.id); s.sel=null; change(); }
function note(m,cls){ const s=S(); s.log.unshift({m:m,t:s.time,cls:cls||''}); if(s.log.length>60) s.log.pop(); }
function change(noSave){ const s=S(); run('sim',s); props(); panel(); draw(); if(window.LABFLOW) try{ LABFLOW.render(); }catch(e){ PHS.err('labcore',e,'thanh Quy trình'); } if(!noSave) save(); }
function save(){ const s=S(); store.set(SK()+cur,{bench:s.bench,items:s.items,wires:s.wires,x:s.x}); }
/* ---- vẽ ---- */
function draw(){ if(!cv||!cur) return; const f=fitCanvas(cv), c=f.c; K=f.W/LW; const s=S(), d=DEF[cur]; c.save(); c.clearRect(0,0,f.W,f.H); c.scale(K,K);
  c.fillStyle=css('--surface'); c.fillRect(0,0,LW,LH); if(d.bg) run('bg',c,s); else if(window.ART&&ART.benchTop) ART.benchTop(c,LW,LH); else { c.strokeStyle=css('--line'); c.globalAlpha=.5; c.lineWidth=1; for(let x=0;x<=LW;x+=50){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,LH); c.stroke(); } for(let y=0;y<=LH;y+=50){ c.beginPath(); c.moveTo(0,y); c.lineTo(LW,y); c.stroke(); } c.globalAlpha=1; }
  s.wires.filter(w=>w.bench===s.bench).forEach(w=>{ const P=wirePts(w); if(!P) return; c.lineJoin='round'; c.lineCap='round'; if(w.id===s.selW){ c.strokeStyle=css('--accent'); c.globalAlpha=.3; c.lineWidth=10; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke(); c.globalAlpha=1; }
    const col=wireCol(w); c.strokeStyle=window.ART&&ART.dark()?'rgba(255,255,255,.28)':'rgba(0,0,0,.35)'; c.lineWidth=4.6; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0]+1,p[1]+1.5):c.moveTo(p[0]+1,p[1]+1.5)); c.stroke(); c.strokeStyle=col; c.lineWidth=3.2; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke();
    if(window.ART){ c.strokeStyle='rgba(255,255,255,.28)'; c.lineWidth=1; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0]-0.6,p[1]-0.9):c.moveTo(p[0]-0.6,p[1]-0.9)); c.stroke(); [P[0],P[P.length-1]].forEach(e=>{ c.fillStyle=col; c.beginPath(); c.arc(e[0],e[1],4.2,0,7); c.fill(); c.fillStyle='rgba(255,255,255,.35)'; c.beginPath(); c.arc(e[0]-1.2,e[1]-1.2,1.4,0,7); c.fill(); }); } });
  if(wiring){ c.strokeStyle=css('--accent'); c.setLineDash([6,5]); c.lineWidth=2.5; c.beginPath(); c.moveTo(wiring.p[0],wiring.p[1]); c.lineTo(wiring.m[0],wiring.m[1]); c.stroke(); c.setLineDash([]); }
  s.items.filter(o=>o.bench===s.bench).forEach(o=>{ const tp=T(o.t), lift=!!(drag&&drag.moved&&drag.o===o);
    if(window.ART&&tp.kind==='equip'&&tp.shadow!==false&&!tp.ownShadow){ const b=bbox(o), k=lift?1.7:1, gw=Math.min(160,(b.x1-b.x0)*0.42), gx=(b.x0+b.x1)/2+ART.LIGHT.dx*k, gy=b.y1-3+ART.LIGHT.dy*k*0.6; c.save(); c.translate(gx,gy); c.scale(1,0.12); const g=c.createRadialGradient(0,0,0,0,0,gw); g.addColorStop(0,'rgba(0,0,0,'+(lift?.12:.16)+')'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,0,gw,0,7); c.fill(); c.restore(); }
    c.save(); c.translate(o.x,o.y-(lift?3:0)); c.rotate(o.rot*Math.PI/180); try{ tp.draw(c,o,s); }catch(e){ console.error(e); } c.restore();
    if(o.id===s.sel){ const b=bbox(o); c.strokeStyle=css('--accent'); c.setLineDash([5,4]); c.lineWidth=1.5; c.strokeRect(b.x0-6,b.y0-6,b.x1-b.x0+12,b.y1-b.y0+12); c.setLineDash([]); }
    terms(o).forEach((p,k)=>{ const hot=hover&&hover[0]===o.id&&hover[1]===k; if(wiring&&!hot&&Math.hypot(p[0]-wiring.m[0],p[1]-wiring.m[1])<45){ c.fillStyle='rgba(255,196,0,.35)'; c.beginPath(); c.arc(p[0],p[1],11,0,7); c.fill(); } /* cực sáng lên khi kéo dây lại gần */ c.fillStyle=hot?css('--accent'):css('--surface'); c.strokeStyle=css('--ink'); c.lineWidth=1.5; c.beginPath(); c.arc(p[0],p[1],hot?7:5,0,7); c.fill(); c.stroke(); }); });
  run('over',c,s);
  if(!s.items.some(o=>o.bench===s.bench)){ c.fillStyle=css('--muted'); c.font='20px '+css('--f-body'); c.textAlign='center'; c.fillText('Bàn thí nghiệm đang trống',LW/2,LH/2-14); c.font='15px '+css('--f-body'); c.fillText('Kéo thiết bị từ danh mục bên trái thả vào đây, hoặc bấm tên thiết bị. Có thể mở một mẫu gợi ý để bắt đầu.',LW/2,LH/2+16); }
  c.restore(); }
/* ---- tương tác trên bàn ---- */
function lpos(e){ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*LW,(e.clientY-r.top)/r.height*LH]; }
function bindCanvas(){ cv.addEventListener('pointerdown',e=>{ const s=S(), p=lpos(e); cv.setPointerCapture(e.pointerId);
    const tm=termAt(p[0],p[1]); if(tm&&!isDone()){ const o=byId(tm[0]); PRE(s,{k:'touch',t:o.t,id:o.id}); wiring={from:tm,p:terms(o)[tm[1]],m:p}; return; }
    const o=itemAt(p[0],p[1]); if(o){ s.sel=o.id; s.selW=null; drag={o:o,dx:p[0]-o.x,dy:p[1]-o.y,moved:false,x0:p[0],y0:p[1]}; props(); panel(); draw(); return; }
    const w=wireAt(p[0],p[1]); s.sel=null; s.selW=w?w.id:null; props(); panel(); draw(); });
  cv.addEventListener('pointermove',e=>{ const p=lpos(e);
    if(wiring){ wiring.m=p; hover=termAt(p[0],p[1]); draw(); return; }
    if(drag){ if(!drag.moved&&Math.hypot(p[0]-drag.x0,p[1]-drag.y0)<4) return; if(isDone()){ drag=null; locked(); return; } if(!drag.moved) PRE(S(),{k:'touch',t:drag.o.t,id:drag.o.id}); drag.moved=true; const o=drag.o, d=DEF[cur]; let nx=p[0]-drag.dx, ny=p[1]-drag.dy; if(T(o.t).axis) ny=o.y; o.x=Math.max(10,Math.min(LW-10,nx)); o.y=Math.max(10,Math.min(LH-10,ny)); run('moved',S(),o); run('sim',S()); draw(); panel(true); return; }
    const h=termAt(p[0],p[1]); if((h&&(!hover||h[0]!==hover[0]||h[1]!==hover[1]))||(!h&&hover)){ hover=h; draw(); } cv.style.cursor=h?'crosshair':itemAt(p[0],p[1])?'move':'default'; });
  cv.addEventListener('pointerup',e=>{ const s=S(), p=lpos(e);
    if(wiring){ const tm=termAt(p[0],p[1]); if(tm&&!(tm[0]===wiring.from[0]&&tm[1]===wiring.from[1])){ const dup=s.wires.some(w=>(w.a+''===wiring.from+''&&w.b+''===tm+'')||(w.b+''===wiring.from+''&&w.a+''===tm+'')); if(!dup){ s.wires.push({id:uid(),a:wiring.from,b:tm,bench:s.bench}); FL(s,{k:'wire'}); } } else if(!tm) toast('Kéo dây từ một cực tới cực của thiết bị khác.'); wiring=null; hover=null; change(); return; }
    if(drag){ const o=drag.o, moved=drag.moved; drag=null; if(moved){ run('placed',s,o); if(window.ART) ART.click(); change(); } else if(!isDone()){ if(run('tap',s,o,p[0]-o.x,p[1]-o.y)) change(); } } });
  cv.addEventListener('dblclick',e=>{ const p=lpos(e), o=itemAt(p[0],p[1]); if(o&&DEF[cur].dbl){ run('dbl',S(),o); change(); } });
  document.addEventListener('keydown',e=>{ if((curView!=='thi-nghiem'&&curView!=='stem'&&curView!=='mo-phong')||!cur||$('#bdWrap').hidden) return; const tg=e.target; if(tg&&/INPUT|TEXTAREA|SELECT/.test(tg.tagName)) return; if(e.key==='Delete'||e.key==='Backspace'){ e.preventDefault(); del(); } if(e.key==='r'||e.key==='R'){ const o=byId(S().sel); if(o&&T(o.t).rot&&!locked()){ o.rot=(o.rot+90)%360; change(); } } }); }
/* ---- danh mục thiết bị ---- */
function icon(t){ const tp=T(t), c=document.createElement('canvas'), sz=44, d=window.devicePixelRatio||1; c.width=sz*d; c.height=sz*d; c.style.width=c.style.height=sz+'px'; const g=c.getContext('2d'); g.scale(d,d); const k=Math.min((sz-6)/tp.w,(sz-6)/tp.h,1); g.translate(sz/2,sz/2); g.scale(k,k); try{ tp.draw(g,{t:t,x:0,y:0,rot:0,p:JSON.parse(JSON.stringify(tp.p||{})),c:tp.accepts?{}:undefined,icon:true},S()); }catch(e){} return c; }
function catalog(){ const s=S(), d=DEF[cur], box=$('#bdCat'), q=($('#bdQ').value||'').trim().toLowerCase(); box.innerHTML='';
  d.cats.filter(ct=>!ct.bench||ct.bench===s.bench).forEach(ct=>{ const items=ct.items.filter(t=>(!window.LABFLOW||LABFLOW.allowed(s,t))&&(!q||T(t).n.toLowerCase().indexOf(q)>=0||(T(t).d||'').toLowerCase().indexOf(q)>=0)); if(!items.length) return;
    const g=document.createElement('details'); g.className='bcat'; g.open=!store.get('bench.closed.'+cur+'.'+ct.n,false); g.addEventListener('toggle',()=>store.set('bench.closed.'+cur+'.'+ct.n,!g.open));
    g.innerHTML='<summary>'+esc(ct.n)+'<span>'+items.length+'</span></summary>'; const list=document.createElement('div'); list.className='bitems';
    items.forEach(t=>{ const tp=T(t), b=document.createElement('button'); b.type='button'; b.className='bitem'+(tp.kind==='subst'?' subst':''); b.dataset.t=t; b.title=(tp.d||tp.n)+(tp.kind==='subst'?' (thả vào dụng cụ chứa)':''); b.appendChild(icon(t)); const sp=document.createElement('span'); sp.textContent=tp.n; b.appendChild(sp); if(tp.spec){ const sm=document.createElement('small'); sm.className='bspec'; sm.textContent=tp.spec; b.appendChild(sm); b.title+=' – '+tp.spec; } /* giai đoạn 5, mục 5.5: một dòng thông số GHĐ / ĐCNN */ list.appendChild(b); });
    g.appendChild(list); box.appendChild(g); }); }
function bindCatalog(){ const box=$('#bdCat'); let pd=null, ghost=null;
  box.addEventListener('pointerdown',e=>{ const b=e.target.closest('.bitem'); if(!b) return; pd={t:b.dataset.t,x:e.clientX,y:e.clientY,b:b}; });
  window.addEventListener('pointermove',e=>{ if(!pd) return; if(!ghost&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>8){ ghost=document.createElement('div'); ghost.className='bghost'; ghost.appendChild(icon(pd.t)); const sp=document.createElement('span'); sp.textContent=T(pd.t).n; ghost.appendChild(sp); document.body.appendChild(ghost); }
    if(ghost){ e.preventDefault(); ghost.style.left=e.clientX+'px'; ghost.style.top=e.clientY+'px'; const r=cv.getBoundingClientRect(), on=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom; ghost.classList.toggle('ok',on); } },{passive:false});
  window.addEventListener('pointerup',e=>{ if(!pd) return; const t=pd.t; if(ghost){ ghost.remove(); ghost=null; const r=cv.getBoundingClientRect(); if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){ const p=lpos(e); drop(t,p[0],p[1],false); } }
    else if(Math.hypot(e.clientX-pd.x,e.clientY-pd.y)<=8) drop(t,null,null,true); pd=null; });
  box.addEventListener('keydown',e=>{ const b=e.target.closest('.bitem'); if(b&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); drop(b.dataset.t,null,null,true); } });
  $('#bdQ').addEventListener('input',catalog); }
/* ---- bảng thuộc tính ---- */
function props(){ const s=S(), box=$('#bdProps'), o=byId(s.sel);
  if(s.selW){ box.innerHTML='<h3>Dây nối</h3><p class="hint">Dây dẫn lý tưởng, điện trở bằng 0.</p><div class="row"><button class="btn sm" data-act="del">Xóa dây</button></div>'; return; }
  if(!o){ box.innerHTML='<h3>Thiết bị đang chọn</h3><p class="hint">Bấm vào một thiết bị trên bàn để xem và chỉnh thông số. '+(DEF[cur].tip||'')+'</p>'; return; }
  const tp=T(o.t); let h='<h3>'+esc(tp.n)+'</h3>'+(tp.d?'<p class="hint">'+esc(tp.d)+'</p>':'');
  (tp.props||[]).forEach(pr=>{ if(pr.show&&!pr.show(o)) return; const v=o.p[pr.k], id='bp_'+pr.k;
    if(pr.type==='range') h+='<div class="ctl"><label for="'+id+'">'+esc(pr.l)+'</label><input type="range" id="'+id+'" data-pk="'+pr.k+'" min="'+pr.min+'" max="'+pr.max+'" step="'+pr.step+'" value="'+v+'"><output>'+vn(+v,pr.dec==null?2:pr.dec)+(pr.u?' '+pr.u:'')+'</output></div>';
    else if(pr.type==='select') h+='<div class="row"><label class="lab" for="'+id+'">'+esc(pr.l)+'</label><select id="'+id+'" data-pk="'+pr.k+'">'+pr.o.map(x=>'<option value="'+esc(x[0])+'"'+(String(x[0])===String(v)?' selected':'')+'>'+esc(x[1])+'</option>').join('')+'</select></div>';
    else if(pr.type==='bool') h+='<label class="row lab" style="gap:6px"><input type="checkbox" id="'+id+'" data-pk="'+pr.k+'"'+(v?' checked':'')+'> '+esc(pr.l)+'</label>'; });
  const acts=(tp.zoom&&window.LABZOOM?[['zoom','Đọc (cận cảnh)']]:[]).concat(tp.blueprint&&window.BLUEPRINT?[['plan','Bản vẽ kĩ thuật']]:[]).concat(run('actions',o,s)||[]).concat(tp.rot?[['rot','Xoay 90°']]:[]).concat([['del','Xóa khỏi bàn']]);
  h+='<div class="row">'+acts.map(a=>'<button class="btn sm'+(a[0]==='zoom'?' pri':'')+'" data-act="'+a[0]+'"'+(a[0]==='zoom'||a[0]==='plan'?' data-keep':'')+'>'+esc(a[1])+'</button>').join('')+'</div>'; box.innerHTML=h;
  $$('[data-pk]',box).forEach(el=>el.addEventListener(el.type==='range'?'input':'change',()=>{ const pr=tp.props.find(x=>x.k===el.dataset.pk); o.p[pr.k]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:(isFinite(+el.value)&&pr.num?+el.value:el.value); { const ov=pr.o&&pr.o.find(x=>String(x[0])===String(o.p[pr.k])), vs=el.type==='checkbox'?I18N.t(el.checked?'bật':'tắt'):ov?I18N.t(ov[1]):vn(+o.p[pr.k],pr.dec==null?2:pr.dec)+(pr.u?' '+pr.u:''); const ev={k:'prop',id:o.id,t:o.t,key:pr.k,l:pr.l,v:o.p[pr.k],vs:vs}; PRE(s,ev); FL(s,ev); } if(el.type==='range') el.nextElementSibling.textContent=vn(+el.value,pr.dec==null?2:pr.dec)+(pr.u?' '+pr.u:''); if(el.type!=='range') change(); else { run('sim',s); draw(); panel(true); clearTimeout(props.t); props.t=setTimeout(save,300); } })); }
function bindProps(){ $('#bdProps').addEventListener('click',e=>{ const b=e.target.closest('[data-act]'); if(b&&b.dataset.act==='zoom'){ const o=byId(S().sel); if(o&&window.LABZOOM) LABZOOM.open(o); return; } if(b&&b.dataset.act==='plan'){ const o=byId(S().sel); if(o&&window.BLUEPRINT) BLUEPRINT.open(o); return; } /* đọc dụng cụ vẫn được khi bài đã kết thúc */ if(!b||locked()) return; const s=S(), o=byId(s.sel), a=b.dataset.act; if(a==='del'){ del(); return; } if(a==='rot'&&o){ o.rot=(o.rot+90)%360; change(); return; } if(DEF[cur].act&&o){ const ev={k:'act',id:o.id,t:o.t,a:a,l:b.textContent.trim()}; PRE(s,ev); if(!ev.stop) run('act',s,o,a); FL(s,ev); change(); } }); }
function panel(light){ const s=S(), el=$('#bdOut'); run('panel',s,el,light); if(!light) lockUI(); }
/* ---- chọn môn, bàn, mẫu, lưu ---- */
/* bài đã lưu có thể chứa thiết bị mà môn không còn (hoặc phần đó đang lỗi): bỏ đi để không làm hỏng cả bàn */
function known(k,s){ const TT=DEF[k].T||{}; s.items=s.items.filter(o=>o&&TT[o.t]); return s; }
function open(k){ cur=k; HALT=false; if(!ST[k]){ ST[k]=fresh(k); const sv=store.get(SK()+k,null);
    try{ if(sv&&Array.isArray(sv.items)){ Object.assign(ST[k],{bench:sv.bench||ST[k].bench,items:sv.items,wires:sv.wires||[],x:sv.x||{}}); } else { const t0=(DEF[k].templates||[]).find(t=>keep({k:'tpl',n:t[0]})); if(t0){ if(t0[2]) ST[k].bench=t0[2]; t0[1](ST[k]); ST[k].x['title_'+(t0[2]||'')]=t0[0]; } } known(k,ST[k]); if(DEF[k].init) DEF[k].init(ST[k]); }
    catch(e){ fault(k,'init',e); ST[k]=fresh(k); run('init',ST[k]); } }
  const d=DEF[k], s=S(), BL=benchList(); if(BL&&!BL.some(b=>b[0]===s.bench)){ s.bench=BL[0][0]; s.sel=null; s.selW=null; } $('#bdBench').hidden=!d.benches; if(d.benches) seg($('#bdBench'),BL,s.bench,b=>{ s.bench=b; s.sel=null; s.selW=null; exitSim(); catalog(); library(); updTitle(); change(); });
  library(); updTitle();
  $('#bdOut').innerHTML=''; catalog(); change(true); }
function loadTpl(i){ const tpl=DEF[cur].templates[+i]; let s; HALT=false;
  if(tpl[2]){ s=S(); s.items=s.items.filter(o=>o.bench!==tpl[2]); s.wires=s.wires.filter(w=>w.bench!==tpl[2]); s.bench=tpl[2]; s.sel=null; s.selW=null; s.log=[]; run('clearBench',s,tpl[2]); }
  else { s=fresh(cur); ST[cur]=s; }
  delete s.x[finKey(s)]; FAULT[cur]={}; try{ tpl[1](s); }catch(e){ fault(cur,'mẫu “'+tpl[0]+'”',e); } s.x['title_'+(tpl[2]||'')]=tpl[0]; s.x['tpl_'+(tpl[2]||'')]=tpl[0]; run('init',s); exitSim(); open(cur); toast(I18N.lang()==='en'?'Opened “'+I18N.t(tpl[0])+'”.':'Đã mở “'+tpl[0]+'”.'); toMain('#bdMain'); }
function toMain(sel){ try{ if(matchMedia('(max-width:760px)').matches) $(sel).scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){} }
/* ---- thư viện "Bài thí nghiệm": mẫu lắp trên bàn + mô phỏng hoàn chỉnh + bài đã lưu ---- */
const SIMB={pend:'song',proj:'co',titr:'td',bal:'pu',mend:'dt',pop:'st',prob:'xs',pi:'xs'};
let simK=null, leftTab=store.get('bench.left','lib');
function allEntries(){ const d=DEF[cur], E=[]; (d.templates||[]).forEach((t,i)=>E.push({k:'tpl',i:i,n:t[0],g:t[2]||'',sub:'Lắp trên bàn'}));
  ((window.LAB&&window.LAB.SIMS)||[]).filter(x=>x.s===cur).forEach(x=>E.push({k:'sim',id:x.k,n:x.n,g:d.benches?(SIMB[x.k]||d.benches[0][0]):'__sim',sub:'Mô phỏng hoàn chỉnh',d:x.d}));
  return E; }
function libEntries(){ return allEntries().filter(keep); }
/* bàn còn ít nhất một bài ở chế độ hiện tại (vd. bàn Nguyên tử, phân tử chuyển hẳn sang Mô phỏng) */
function benchList(){ const d=DEF[cur]; if(!d.benches||!MPS||!MPS[cur]) return d.benches; const E=libEntries(), L=d.benches.filter(b=>E.some(e=>e.g===b[0])); return L.length?L:d.benches; }
function library(){ const box=$('#bdLib'); if(!box||!cur) return; if(MODE==='mp'&&HOOK.lib){ try{ HOOK.lib(box,($('#bdQ').value||'').trim().toLowerCase(),{cur:cur,simK:simK,title:S()&&S().x['title_'+(DEF[cur].benches?S().bench:'')]}); }catch(e){ PHS.err('mophonghientuong',e,'danh mục'); } return; } const d=DEF[cur], s=S(), q=leftTab==='lib'?($('#bdQ').value||'').trim().toLowerCase():'', E=libEntries().filter(e=>!q||e.n.toLowerCase().indexOf(q)>=0||(e.d||'').toLowerCase().indexOf(q)>=0);
  const curTitle=s.x['title_'+(d.benches?s.bench:'')];
  const item=e=>{ const act=e.k==='sim'?simK===e.id:(!simK&&e.n===curTitle&&(!d.benches||e.k==='saved'||e.g===s.bench)); return '<button type="button" class="litem k-'+(e.k==='sim'?'sim':e.k==='saved'?'saved':'bench')+'" data-lk="'+e.k+'" data-li="'+(e.k==='sim'?e.id:e.i)+'" aria-current="'+act+'"'+(e.d?' title="'+esc(e.d)+'"':'')+'>'+esc(e.n)+'<small>'+esc(e.sub)+'</small></button>'; };
  const groups=d.benches?d.benches.map(b=>[b[0],b[1]]):[['','Lắp trên bàn thí nghiệm'],['__sim','Mô phỏng hoàn chỉnh']];
  const saved=store.get(SAVED(),[]).map((it,i)=>({k:'saved',i:i,n:it.n,subj:it.subj,sub:'Đã lưu'+(d.benches&&it.d&&it.d.bench?' · '+((d.benches.find(b=>b[0]===it.d.bench)||[0,''])[1]):'')})).filter(e=>e.subj===cur&&(!q||e.n.toLowerCase().indexOf(q)>=0));
  let h=''; if(saved.length) h+='<details class="lgrp" open><summary>Thí nghiệm đã lưu<span>'+saved.length+'</span></summary><div class="llist">'+saved.map(item).join('')+'</div></details>';
  groups.forEach(g=>{ const L=E.filter(e=>e.g===g[0]); if(!L.length) return; const isCur=d.benches?g[0]===s.bench:false, op=q?true:d.benches?isCur:true; h+='<details class="lgrp'+(isCur?' cur':'')+'"'+(op?' open':'')+'><summary>'+esc(g[1])+'<span>'+L.length+'</span></summary><div class="llist">'+L.map(item).join('')+'</div></details>'; });
  if(!E.length&&!saved.length) h+='<p class="lnote">Không tìm thấy bài nào khớp.</p>';
  h+='<p class="lnote">Muốn tự lắp thí nghiệm? Mở tab <button type="button" data-golib="cat">Thiết bị</button> rồi kéo thiết bị vào bàn.</p>';
  box.innerHTML=h; if(HOOK.libDecor) try{ HOOK.libDecor(box,cur); }catch(e){ PHS.err('labcore',e,'trang trí thư viện'); } }
function setLeft(k){ leftTab=k; store.set('bench.left',k); $$('#bdLeft button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===k))); if(MODE==='mp'){ $('#bdLib').hidden=false; $('#bdCat').hidden=true; library(); return; } $('#bdLib').hidden=k!=='lib'; $('#bdCat').hidden=k!=='cat'; $('#bdQ').placeholder=k==='lib'?'Tìm bài thí nghiệm…':cur==='hoa'?'Tìm thiết bị, hóa chất…':'Tìm thiết bị…'; $('#bdQ').value=''; if(k==='cat'){ exitSim(); catalog(); } else library(); }
/* mô phỏng hoàn chỉnh thuộc module mophong (window.LAB); thiếu module đó thì thư viện chỉ còn bài lắp trên bàn */
function enterSim(k){ const sim=window.LAB&&window.LAB.SIMS.find(x=>x.k===k); if(!sim) return; simK=k; store.set(SK()+'simk.'+cur,k); if(lp) lp.stop(); $('#bdMain').hidden=true; $('#bdSide').hidden=true; $('#bdSim').hidden=false; $('#bdSimTitle').textContent=sim.n; $('#bdSimDesc').textContent=sim.d; ycShow($('#bdSimYC'),(window.LAB_YC||{})[k]); LAB.show(k,$('#simHost')); library(); toMain('#bdSim'); }
function exitSim(){ if(!simK) return; simK=null; store.set(SK()+'simk.'+cur,null); if(window.LAB) window.LAB.hide(); $('#bdMain').hidden=false; $('#bdSide').hidden=false; $('#bdSim').hidden=true; if(lp) lp.start(); requestAnimationFrame(()=>draw()); library(); }
/* ---- Mục tiêu và yêu cầu cần đạt (Chương trình GDPT 2018) của bài đang mở. Môn khai báo bằng BENCH.yc(môn, {tên bài: {m, c, y}}):
   m: thí nghiệm đo gì / quan sát gì; c: môn, lớp, chủ đề; y: các yêu cầu cần đạt. Mô phỏng hoàn chỉnh lấy ở window.LAB_YC[khóa]. ---- */
const YC={};
function ycShow(el,e){ if(!el) return; if(!e){ el.hidden=true; el.innerHTML=''; return; } const open=store.get('bench.ycopen',true);
  el.hidden=false; el.innerHTML='<div class="byc-m"><span class="byc-k">'+esc(I18N.t('Mục tiêu'))+'</span><span>'+esc(e.m)+'</span></div>'
   +'<details class="byc-d"'+(open?' open':'')+'><summary><span class="byc-k">'+esc(I18N.t('Yêu cầu cần đạt'))+'</span><span class="byc-c">'+esc(e.c)+' · '+esc(I18N.t('Chương trình GDPT 2018'))+'</span></summary><ul>'+(e.y||[]).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>';
  el.querySelector('details').addEventListener('toggle',ev=>store.set('bench.ycopen',ev.target.open)); }
/* ---- Dừng / Tiếp tục: hiện khi bàn đang có quá trình chạy theo thời gian (đo, đun, chuẩn độ, ủ, đếm…); bàn nào đã có nút Dừng riêng thì không hiện thêm ---- */
let HALT=false, lastRun=0, stopT=0;
const START_RE=/^(Bắt đầu|Thả|Chạy|Mở khóa nhỏ liên tục|Bật|Quét|Đếm trong|Trộn và bắt đầu|Theo dõi|Cấy|Kéo ra|Nhúng vào dung môi|Mô phỏng|Huấn luyện|Ủ ở|Start|Release|Run|Turn on|Sweep|Count for|Mix and start|Follow|Incubate)/;
function ownStop(){ return [...document.querySelectorAll('#bdProps button,#bdOut button')].some(b=>b.offsetParent&&/^(Dừng|Stop)/.test(b.textContent.trim())); }
function stopUI(){ const now=performance.now(); if(now-stopT<200) return; stopT=now; const b=$('#bdStop'); if(!b) return;
  const show=HALT||(now-lastRun<700&&!ownStop()); b.hidden=!show; if(!show) return;
  const want=HALT?I18N.t('Tiếp tục'):I18N.t('Dừng'); if(b.textContent!==want) b.textContent=want; b.classList.toggle('pri',HALT); b.setAttribute('aria-pressed',String(HALT)); $('#bdHalted').hidden=!HALT; }
function setHalt(v){ HALT=!!v; stopT=0; stopUI(); if(!HALT) lastRun=performance.now(); if(HALT) note(I18N.t('Đã dừng: số liệu giữ nguyên tại thời điểm dừng. Bấm Tiếp tục để chạy tiếp.')); }
function updTitle(){ const s=S(), d=DEF[cur]; if(!s) return; const t=s.x['title_'+(d.benches?s.bench:'')]; $('#bdTitle').textContent=t||'Thí nghiệm tự lắp'; ycShow($('#bdYC'),t&&(YC[cur]||{})[t]); if(HOOK.title) try{ HOOK.title(cur,t||null); }catch(e){ PHS.err('labcore',e,'tiêu đề bài'); } $('#bdKind').textContent=MODE==='mp'?I18N.t('Mô phỏng'):d.benches?'Bàn '+lc((d.benches.find(b=>b[0]===s.bench)||[0,''])[1]):'Bàn thí nghiệm'; }
function bindTop(){
  seg($('#bdLeft'),[['lib','Bài thí nghiệm'],['cat','Thiết bị']],leftTab,setLeft);
  $('#bdLib').addEventListener('click',e=>{ const g=e.target.closest('[data-golib]'); if(g){ setLeft(g.dataset.golib); return; } const b=e.target.closest('[data-lk]'); if(!b) return; const k=b.dataset.lk, i=b.dataset.li;
    if(k==='mp'){ openMP(b.dataset.s,b.dataset.t,b.dataset.n); return; } if(k==='tpl') loadTpl(i); else if(k==='sim') enterSim(i); else { const it=store.get(SAVED(),[])[+i]; if(!it) return; const s=fresh(it.subj); Object.assign(s,JSON.parse(JSON.stringify(it.d))); known(it.subj,s); ST[it.subj]=s; s.x['title_'+(DEF[it.subj].benches?s.bench:'')]=it.n; run('init',s); exitSim(); open(it.subj); $('#bdName').value=it.n; } });
  $('#bdBack').addEventListener('click',exitSim);
  $('#bdStop').addEventListener('click',()=>setHalt(!HALT));
  $('#bdDone').addEventListener('click',()=>setDone(!isDone()));
  ['#bdProps','#bdOut'].forEach(sel=>$(sel).addEventListener('click',e=>{ const b=e.target.closest('button'); if(HALT&&b&&START_RE.test(b.textContent.trim())) setHalt(false);
    if(b&&sel==='#bdOut'&&!b.disabled&&!b.closest('.nb,[data-keep]')) FL(S(),{k:'btn',id:b.id||'',l:b.textContent.trim().slice(0,80)}); /* nhật kí: nút thao tác trong khung kết quả */ },true));
  $('#bdQ').addEventListener('input',()=>{ if(leftTab==='lib') library(); });
  $('#bdClear').addEventListener('click',e=>{ const b=e.currentTarget; if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Bấm lần nữa để xóa'; setTimeout(()=>{ b.dataset.sure=''; b.textContent='Xóa bàn'; },2500); return; } b.dataset.sure=''; b.textContent='Xóa bàn'; HALT=false; const s=S(); s.items=s.items.filter(o=>o.bench!==s.bench); s.wires=s.wires.filter(w=>w.bench!==s.bench); s.sel=null; s.log=[]; if(DEF[cur].clearBench) run('clearBench',s,s.bench); else s.x={}; delete s.x['title_'+(DEF[cur].benches?s.bench:'')]; delete s.x[finKey(s)]; FAULT[cur]={}; run('init',s); change(); library(); updTitle(); });
  $('#bdSave').addEventListener('click',()=>{ const nm=$('#bdName').value.trim(); if(!nm){ toast('Đặt tên cho thí nghiệm trước khi lưu.'); $('#bdName').focus(); return; } const s=S(), all=store.get(SAVED(),[]); all.unshift({n:nm,subj:cur,at:Date.now(),d:{bench:s.bench,items:s.items,wires:s.wires,x:s.x}}); store.set(SAVED(),all.slice(0,40)); s.x['title_'+(DEF[cur].benches?s.bench:'')]=nm; library(); updTitle(); toast('Đã lưu “'+nm+'”.'); });
}
let started=false;
const subjects=()=>[['ly','Vật lý'],['hoa','Hóa học'],['sinh','Sinh học'],['toan','Toán']].filter(x=>DEF[x[0]]&&!(MPS&&MPS[x[0]]==='*'));
/* không còn môn nào (các module môn lỗi): chỉ báo ở Thí nghiệm ảo, giữ nguyên giao diện bàn để STEM vẫn gắn vào được */
function noSubj(){ const w=$('#bdWrap'); w.hidden=true; $('#bdBench').hidden=true; if(!$('#bdNone')) w.insertAdjacentHTML('beforebegin','<p class="msg bad" id="bdNone" role="alert">Các bàn thí nghiệm Vật lý, Hóa học, Sinh học, Toán đang gặp lỗi và tạm thời không dùng được. Thí nghiệm STEM và các phân hệ khác vẫn hoạt động bình thường.</p>'); }
function start(){ const none=!subjects().length;
  if(!started){ started=true; cv=$('#bdCv'); bindCanvas(); bindCatalog(); bindProps(); bindTop();
    lp=loop(dt=>{ const s=S(); if(!s||(FAULT[cur]&&FAULT[cur].tick)) return; if(HALT||isDone()){ stopUI(); return; } if(run('tick',s,dt)) { lastRun=performance.now(); draw(); panel(true); } stopUI(); },'labcore'); if(typeof ResizeObserver!=='undefined') new ResizeObserver(()=>draw()).observe(cv);
    if(!none){ const SUBJ=subjects(); if(!SUBJ.some(x=>x[0]===store.get('bench.subj','ly'))) store.set('bench.subj',SUBJ[0][0]); if($('#bdSubj')) seg($('#bdSubj'),SUBJ,store.get('bench.subj','ly'),k=>{ store.set('bench.subj',k); exitSim(); open(k); });
      open(store.get('bench.subj','ly')); setLeft(leftTab); const sk=store.get(SK()+'simk.'+cur,null); if(sk&&window.LAB&&keep({k:'sim',id:sk})){ enterSim(sk); return; } } }
  else if(cur) change(true); /* khung kết quả có thể đã dựng lúc phân hệ ẩn: dựng lại theo kích thước thật */
  if(none&&curView==='thi-nghiem'){ noSubj(); return; }
  if(simK&&window.LAB){ window.LAB.show(simK,$('#simHost')); } else lp.start(); }
function stop(){ if(lp) lp.stop(); }
/* chỗ gắn mặc định khi không phân hệ nào giữ bàn: Thí nghiệm ảo (#tnaHost) nếu có, không thì ô ẩn #labHome của lõi */
const home=()=>$('#tnaHost')||$('#labHome');
/* đổi chế độ: mô phỏng hoàn chỉnh đang mở được nhớ lại theo chế độ cũ, rồi dùng bộ trạng thái của chế độ mới */
function setMode(m){ m=m==='mp'?'mp':'tna'; if(m===MODE) return false; if(simK){ const kp=simK, kc=cur; exitSim(); store.set(SK()+'simk.'+kc,kp); } MODE=m; ST=STA[m];
  const lib=$('#bdLib'), cat=$('#bdCat'), q=$('#bdQ'); if(lib&&cat&&q){ lib.hidden=m!=='mp'&&leftTab!=='lib'; cat.hidden=m==='mp'||leftTab!=='cat'; q.value=''; q.placeholder=m==='mp'?'Tìm mô phỏng…':leftTab==='lib'?'Tìm bài thí nghiệm…':'Tìm thiết bị…'; }
  return true; }
function mount(host,k,m){ const b=$('#bdBench'), w=$('#bdWrap'); if(b.parentNode!==host){ host.appendChild(b); host.appendChild(w); } w.hidden=false; const ch=setMode(m); if(!started) start(); if(simK){ const kp=simK, kc=cur; exitSim(); store.set(SK()+'simk.'+kc,kp); } if(cur!==k||ch) open(k); else { catalog(); library(); updTitle(); change(true); } lp.start(); requestAnimationFrame(()=>draw()); }
function unmount(){ const h=home(); if(!h) return; const b=$('#bdBench'), w=$('#bdWrap'); if(b.parentNode!==h){ h.appendChild(b); h.appendChild(w); } const ch=setMode('tna');
  if(cur==='stem'||ch){ const L=subjects(), j=store.get('bench.subj','ly'), k=L.some(x=>x[0]===j)?j:L.length?L[0][0]:null; if(!k) return; open(k); if(ch){ const sk=store.get('bench.simk.'+k,null); if(sk&&window.LAB&&keep({k:'sim',id:sk})) enterSim(sk); } } }
/* Mô phỏng: mở một mục theo môn, loại ('tpl' mẫu trên bàn | 'sim' mô phỏng hoàn chỉnh) và tên mẫu hoặc khóa LAB */
function openMP(k,t,n){ if(!DEF[k]) return false; if(t==='sim'){ if(!window.LAB||!window.LAB.SIMS.some(x=>x.k===n)) return false; if(cur!==k){ exitSim(); open(k); } enterSim(n); return true; }
  const i=(DEF[k].templates||[]).findIndex(x=>x[0]===n); if(i<0) return false; if(cur!==k){ exitSim(); open(k); } loadTpl(i); return true; }
function refresh(){ if(!cur) return; catalog(); library(); updTitle(); change(true); }
function gotoBench(b){ const s=S(); if(!s) return; s.bench=b; s.sel=null; s.selW=null; open(cur); }
return {wireGeom:()=>{ const s=S(); return s.wires.filter(w=>w.bench===s.bench).map(wirePts).filter(Boolean); }, yc:(k,m)=>{ YC[k]=Object.assign(YC[k]||{},m); if(k===cur) updTitle(); }, ycOf:(k,t)=>(YC[k]||{})[t]||null, halted:()=>HALT, setHalt:setHalt, done:s=>isDone(s), setDone:setDone, def:k=>DEF[k], mount:mount, unmount:unmount, openMP:openMP, mp:m=>{ MPS=m||null; }, isMP:isMP, hook:(n,f)=>{ HOOK[n]=f; }, get mode(){ return MODE; }, simK:()=>simK, library:()=>library(), refresh:refresh, gotoBench:gotoBench, setLeftTab:k=>setLeft(k), loadTpl:loadTpl, enterSim:enterSim, exitSim:exitSim, setLeft:setLeft, reg:(k,d)=>{ DEF[k]=d; }, start:start, stop:stop, note:note, change:change, save:()=>save(), jr:FL, redraw:()=>draw(), addItem:(s,t,x,y,p)=>{ const tp=DEF[s.subj].T[t]; const o={id:uid(),t:t,x:x,y:y,rot:0,bench:s.bench,p:Object.assign(JSON.parse(JSON.stringify(tp.p||{})),p||{}),c:tp.accepts?{}:undefined}; s.items.push(o); return o; },
  wire:(s,a,ka,b,kb)=>{ s.wires.push({id:uid(),a:[a.id,ka],b:[b.id,kb],bench:s.bench}); }, byId:id=>S().items.find(o=>o.id===id), bbox:bbox, LW:LW, LH:LH, get cur(){ return cur; }, S:S, get ST(){ return ST; }};
})();
if(window.HSX) HSX.add('#bdBench');
