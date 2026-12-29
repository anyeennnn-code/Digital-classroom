/* ===== Vật lí: phông phòng thí nghiệm, giá đỡ cho dụng cụ đặt trên cao, cổng quang điện, lực kế (đề xuất 25/12/2026) ===== */
(function(){
if(!window.V3||!window.PHYS) return;
const V=V3, A=ART, P=window.PHYS, T=P.T, D=P.D, H=P.H, TOP={dien:1,xc:1,tia:1}, old=D.bg;
/* chân đế: [độ lệch x, y mép dưới của thiết bị, nửa bề rộng đế] */
const FT={timer:[0,38,34],thermo:[0,18,28],joule:[0,34,34],gauge:[0,36,30],syringe:[-80,24,30,80],charge:[0,18,24],solenoid:[0,34,40],magnet:[0,12,30]};
D.bg=function(c,s){ const it=s.items.filter(o=>o.bench===s.bench), has=t=>it.some(o=>o.t===t), top=TOP[s.bench]||has('ftable')||has('mruler')||has('signs')||has('rules')||has('plates')||has('egun')||has('wire')||(s.bench==='truong'&&has('charge')); (top?V.top:V.room)(c);
  if(s.bench==='truong'){ const h=H.truong; if(h&&h.bg) h.bg(c,s); }
  if(s.bench==='quang'){ [130,870].forEach(x=>{ V.ground(c,x,502,56); V.barV(c,x,452,14,44,'steel',2); V.box(c,x-40,490,80,12,3,V.lin(c,0,490,0,502,V.S4('iron'))); }); V.barH(c,30,450,940,16,'steel',3); c.fillStyle='#22303C'; for(let x=40;x<=960;x+=10) c.fillRect(x,445,(x-40)%50?.7:1.3,(x-40)%50?4:8); V.line(c,[[20,300],[980,300]],V.dk()?'rgba(220,235,250,.45)':'rgba(40,70,100,.45)',1.2); }
  if(top) return; const low=it.some(o=>o.t==='scale');
  it.forEach(o=>{ const f=FT[o.t]; if(f){ const by=480; f.filter((q,i)=>i===0||i===3).forEach(dx=>{ const y=o.y+f[1]; if(y>by-40) return; if(o.t==='thermo'&&has('block')){ V.ground(c,o.x+62,by+6,34); V.stand(c,o.x+62,o.y-14,by-2,o.x+32,o.x+96,8); V.arm(c,o.x+62,o.x+20,o.y-3,6); return; } V.ground(c,o.x+dx,by+6,f[2]); V.stand(c,o.x+dx,y-6,by-2,o.x+dx-f[2],o.x+dx+f[2],8); }); }
    if(o.t==='sbal'){ const L=o.x>500?1:-1, x=o.x+L*70; V.ground(c,x,506,60); V.stand(c,x,o.y-84,498,x-46,x+46,8); V.arm(c,x,o.x,o.y-62,7); }
    if(o.t==='gate'){ const y=478; V.barV(c,o.x+26,o.y-46,6,y-o.y+46,'steel',2); V.barH(c,o.x+10,o.y-40,22,6,'steel',2); V.box(c,o.x+4,y-4,44,10,3,V.lin(c,0,y-4,0,y+6,V.S4('iron'))); }
    if(o.t==='pulley'){ V.barV(c,o.x-14,o.y+16,7,Math.max(0,470-o.y-16),'steel',2); V.box(c,o.x-40,464,52,10,3,V.lin(c,0,464,0,474,V.S4('iron'))); } }); void low; };
['timer','thermo','joule','gauge','syringe','gate','sbal','magnet','scale'].forEach(k=>{ if(T[k]) T[k].ownShadow=true; });
/* bảng kí hiệu và nội quy: khung treo tường */
['signs','rules'].forEach(k=>{ const t=T[k]; if(!t) return; const f=t.draw, w=t.w/2, h=t.h/2; t.ownShadow=true; t.draw=function(c,o,s){ c.save(); c.shadowColor='rgba(20,40,65,.4)'; c.shadowBlur=14; c.shadowOffsetY=7; V.box(c,-w-9,-h-9,2*w+18,2*h+18,6,V.lin(c,0,-h,0,h,[[0,'#D9AE78'],[1,'#96693A']])); c.restore(); f.call(this,c,o,s); }; });
})();
