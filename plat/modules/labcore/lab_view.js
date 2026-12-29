/* ===== LabView – lớp vẽ của bàn thí nghiệm (phiên bản 109): vẽ mặt bàn, dây, thiết bị trên canvas #bdCv; kéo thả, nối dây, chạm thiết bị.
   Chỉ đọc / đổi trạng thái qua LabCore. Khi lựa chọn đổi mà không cần lưu, gọi h.select() để LabShell vẽ lại khung thuộc tính, kết quả. ---- */
const LabView=(function(){
const C=LabCore, LW=C.LW, LH=C.LH;
let cv=null, K=1, drag=null, wiring=null, hover=null, H={};
function draw(){ if(!cv||!C.cur) return; const f=fitCanvas(cv), c=f.c; K=f.W/LW; const s=C.S(), d=C.def(C.cur); c.save(); c.clearRect(0,0,f.W,f.H); c.scale(K,K);
  c.fillStyle=css('--surface'); c.fillRect(0,0,LW,LH); if(d.bg) C.run('bg',c,s); else if(window.ART&&ART.benchTop) ART.benchTop(c,LW,LH); else { c.strokeStyle=css('--line'); c.globalAlpha=.5; c.lineWidth=1; for(let x=0;x<=LW;x+=50){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,LH); c.stroke(); } for(let y=0;y<=LH;y+=50){ c.beginPath(); c.moveTo(0,y); c.lineTo(LW,y); c.stroke(); } c.globalAlpha=1; }
  s.wires.filter(w=>w.bench===s.bench).forEach(w=>{ const P=C.wirePts(w); if(!P) return; c.lineJoin='round'; c.lineCap='round'; if(w.id===s.selW){ c.strokeStyle=css('--accent'); c.globalAlpha=.3; c.lineWidth=10; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke(); c.globalAlpha=1; }
    const col=C.wireCol(w); c.strokeStyle=window.ART&&ART.dark()?'rgba(255,255,255,.28)':'rgba(0,0,0,.35)'; c.lineWidth=4.6; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0]+1,p[1]+1.5):c.moveTo(p[0]+1,p[1]+1.5)); c.stroke(); c.strokeStyle=col; c.lineWidth=3.2; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke();
    if(window.ART){ c.strokeStyle='rgba(255,255,255,.28)'; c.lineWidth=1; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0]-0.6,p[1]-0.9):c.moveTo(p[0]-0.6,p[1]-0.9)); c.stroke(); [P[0],P[P.length-1]].forEach(e=>{ c.fillStyle=col; c.beginPath(); c.arc(e[0],e[1],4.2,0,7); c.fill(); c.fillStyle='rgba(255,255,255,.35)'; c.beginPath(); c.arc(e[0]-1.2,e[1]-1.2,1.4,0,7); c.fill(); }); } });
  if(wiring){ c.strokeStyle=css('--accent'); c.setLineDash([6,5]); c.lineWidth=2.5; c.beginPath(); c.moveTo(wiring.p[0],wiring.p[1]); c.lineTo(wiring.m[0],wiring.m[1]); c.stroke(); c.setLineDash([]); }
  s.items.filter(o=>o.bench===s.bench).forEach(o=>{ const tp=C.T(o.t), lift=!!(drag&&drag.moved&&drag.o===o);
    if(window.ART&&tp.kind==='equip'&&tp.shadow!==false&&!tp.ownShadow){ const b=C.bbox(o), k=lift?1.7:1, gw=Math.min(160,(b.x1-b.x0)*0.42), gx=(b.x0+b.x1)/2+ART.LIGHT.dx*k, gy=b.y1-3+ART.LIGHT.dy*k*0.6; c.save(); c.translate(gx,gy); c.scale(1,0.12); const g=c.createRadialGradient(0,0,0,0,0,gw); g.addColorStop(0,'rgba(0,0,0,'+(lift?.12:.16)+')'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,0,gw,0,7); c.fill(); c.restore(); }
    c.save(); c.translate(o.x,o.y-(lift?3:0)); c.rotate(o.rot*Math.PI/180); try{ tp.draw(c,o,s); }catch(e){ console.error(e); } c.restore();
    if(o.id===s.sel&&!!window.V3){ const b=C.bbox(o); c.save(); c.strokeStyle='#1C74C8'; c.globalAlpha=.25; c.lineWidth=9; c.beginPath(); c.roundRect(b.x0-9,b.y0-9,b.x1-b.x0+18,b.y1-b.y0+18,14); c.stroke(); c.globalAlpha=1; c.lineWidth=2.5; c.stroke(); c.restore(); } else if(o.id===s.sel){ const b=C.bbox(o); c.strokeStyle=css('--accent'); c.setLineDash([5,4]); c.lineWidth=1.5; c.strokeRect(b.x0-6,b.y0-6,b.x1-b.x0+12,b.y1-b.y0+12); c.setLineDash([]); }
    C.terms(o).forEach((p,k)=>{ const hot=hover&&hover[0]===o.id&&hover[1]===k; if(wiring&&!hot&&Math.hypot(p[0]-wiring.m[0],p[1]-wiring.m[1])<45){ c.fillStyle='rgba(255,196,0,.35)'; c.beginPath(); c.arc(p[0],p[1],11,0,7); c.fill(); } /* cực sáng lên khi kéo dây lại gần */ c.fillStyle=hot?css('--accent'):css('--surface'); c.strokeStyle=css('--ink'); c.lineWidth=1.5; c.beginPath(); c.arc(p[0],p[1],hot?7:5,0,7); c.fill(); c.stroke(); }); });
  s.items.filter(o=>o.bench===s.bench&&C.T(o.t).drawFront).forEach(o=>{ c.save(); c.translate(o.x,o.y); c.save(); try{ C.T(o.t).drawFront(c,o,s); }catch(e){ console.error(e); } c.restore(); c.restore(); });
  C.run('over',c,s);
  if(!s.items.some(o=>o.bench===s.bench)){ c.fillStyle=css('--muted'); c.font='20px '+css('--f-body'); c.textAlign='center'; c.fillText('Bàn thí nghiệm đang trống',LW/2,LH/2-14); c.font='15px '+css('--f-body'); c.fillText(''+(!!window.V3?'Kéo thiết bị từ cột trái thả vào đây, hoặc bấm vào thiết bị.':'Kéo thiết bị từ danh mục bên trái thả vào đây, hoặc bấm tên thiết bị. Có thể mở một mẫu gợi ý để bắt đầu.')+'',LW/2,LH/2+16); }
  c.restore(); }
/* tọa độ logic của sự kiện chuột / ngón tay; inside: điểm (clientX, clientY) có nằm trên bàn không */
function lpos(e){ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*LW,(e.clientY-r.top)/r.height*LH]; }
function inside(x,y){ if(!cv) return false; const r=cv.getBoundingClientRect(); return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom; }
const sel=()=>{ if(H.select) H.select(); else draw(); };
function bind(canvas,h){ cv=canvas; H=h||{};
  cv.addEventListener('pointerdown',e=>{ const s=C.S(), p=lpos(e); cv.setPointerCapture(e.pointerId);
    const tm=C.termAt(p[0],p[1]); if(tm&&!C.isDone()){ const o=C.byId(tm[0]); C.PRE(s,{k:'touch',t:o.t,id:o.id}); wiring={from:tm,p:C.terms(o)[tm[1]],m:p}; return; }
    const o=C.itemAt(p[0],p[1]); if(o){ s.sel=o.id; s.selW=null; drag={o:o,dx:p[0]-o.x,dy:p[1]-o.y,moved:false,x0:p[0],y0:p[1]}; sel(); return; }
    const w=C.wireAt(p[0],p[1]); s.sel=null; s.selW=w?w.id:null; sel(); });
  cv.addEventListener('pointermove',e=>{ const p=lpos(e);
    if(wiring){ wiring.m=p; hover=C.termAt(p[0],p[1]); draw(); return; }
    if(drag){ if(!drag.moved&&Math.hypot(p[0]-drag.x0,p[1]-drag.y0)<4) return; if(C.isDone()){ drag=null; C.locked(); return; } if(!drag.moved) C.PRE(C.S(),{k:'touch',t:drag.o.t,id:drag.o.id}); drag.moved=true; C.move(drag.o,p[0]-drag.dx,p[1]-drag.dy); draw(); if(H.light) H.light(); return; }
    const h=C.termAt(p[0],p[1]); if((h&&(!hover||h[0]!==hover[0]||h[1]!==hover[1]))||(!h&&hover)){ hover=h; draw(); } cv.style.cursor=h?'crosshair':C.itemAt(p[0],p[1])?'move':'default'; });
  cv.addEventListener('pointerup',e=>{ const s=C.S(), p=lpos(e);
    if(wiring){ const tm=C.termAt(p[0],p[1]); if(tm&&!(tm[0]===wiring.from[0]&&tm[1]===wiring.from[1])) C.connect(wiring.from,tm); else if(!tm) toast('Kéo dây từ một cực tới cực của thiết bị khác.'); wiring=null; hover=null; C.change(); return; }
    if(drag){ const o=drag.o, moved=drag.moved; drag=null; if(moved){ C.run('placed',s,o); C.FL(s,{k:'move',t:o.t,id:o.id}); if(window.ART) ART.click(); C.change(); } else if(!C.isDone()){ if(C.run('tap',s,o,p[0]-o.x,p[1]-o.y)){ C.FL(s,{k:'act',id:o.id,t:o.t,a:'tap',l:'Bấm vào '+lc(C.T(o.t).n)}); C.change(); } } } });
  cv.addEventListener('dblclick',e=>{ const p=lpos(e), o=C.itemAt(p[0],p[1]); if(o&&C.def(C.cur).dbl){ C.run('dbl',C.S(),o); C.change(); } });
  if(typeof ResizeObserver!=='undefined') new ResizeObserver(()=>draw()).observe(cv); }
/* hình nhỏ của thiết bị cho kho dụng cụ, bóng kéo thả */
function icon(t){ const tp=C.T(t), c=document.createElement('canvas'), sz=44, d=window.devicePixelRatio||1; c.width=sz*d; c.height=sz*d; c.style.width=c.style.height=sz+'px'; const g=c.getContext('2d'); g.scale(d,d); const k=Math.min((sz-6)/tp.w,(sz-6)/tp.h,1); g.translate(sz/2,sz/2); g.scale(k,k); try{ tp.draw(g,{id:'icon',t:t,x:0,y:0,rot:0,p:JSON.parse(JSON.stringify(tp.p||{})),c:tp.accepts?{}:undefined,icon:true},C.S()); }catch(e){} return c; }
function wireGeom(){ const s=C.S(); return s.wires.filter(w=>w.bench===s.bench).map(C.wirePts).filter(Boolean); }
return { draw:draw, bind:bind, lpos:lpos, inside:inside, icon:icon, wireGeom:wireGeom, get cv(){ return cv; } };
})();
window.LabView=LabView;
