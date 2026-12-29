/* ===== Mô phỏng viết mới – bộ công cụ vẽ, tính dùng chung cho các tệp sims_*.js (window.MPK) ===== */
(function(){
if(!window.MPS2) return;
const vn=MPS2.vn;
const PI=Math.PI, T=(s,v)=>I18N.t(s,v);
const K={ T:T, PI:PI, D2R:PI/180,
  ink:()=>css('--ink'), mut:()=>css('--muted'), acc:()=>css('--accent'), line:()=>css('--line'), col:i=>css('--c'+i), panel:()=>css('--panel'),
  txt(c,t,x,y,o){ o=o||{}; c.fillStyle=o.c||K.ink(); c.font=(o.w||500)+' '+(o.s||12)+'px '+css('--f-body'); c.textAlign=o.a||'left'; c.textBaseline=o.b||'middle'; c.fillText(t,x,y); },
  /* chữ tự xuống dòng trong bề rộng w (dòng đầu ở y); o.up: khối chữ kết thúc ở y. Trả về y của dòng tiếp theo */
  wtxt(c,t,x,y,w,o){ o=o||{}; const s=o.s||11, L=['']; c.font=(o.w||500)+' '+s+'px '+css('--f-body'); String(t).split(' ').forEach(wd=>{ const i=L.length-1, tt=L[i]?L[i]+' '+wd:wd; if(L[i]&&c.measureText(tt).width>w) L.push(wd); else L[i]=tt; }); let yy=o.up?y-(L.length-1)*s*1.3:y; L.forEach(l=>{ K.txt(c,l,x,yy,o); yy+=s*1.3; }); return yy; },
  arrow(c,x1,y1,x2,y2,col,w,hd){ const L=Math.hypot(x2-x1,y2-y1); if(L<2) return; const a=Math.atan2(y2-y1,x2-x1), h=hd||9; c.strokeStyle=col; c.fillStyle=col; c.lineWidth=w||2; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); c.beginPath(); c.moveTo(x2,y2); c.lineTo(x2-h*Math.cos(a-0.4),y2-h*Math.sin(a-0.4)); c.lineTo(x2-h*Math.cos(a+0.4),y2-h*Math.sin(a+0.4)); c.closePath(); c.fill(); },
  rr(c,x,y,w,h,r){ c.beginPath(); if(c.roundRect) c.roundRect(x,y,w,h,r); else c.rect(x,y,w,h); },
  dot(c,x,y,r,col,stroke){ c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); if(stroke){ c.strokeStyle=stroke; c.lineWidth=1.2; c.stroke(); } },
  seg(c,x1,y1,x2,y2,col,w,dash){ c.strokeStyle=col; c.lineWidth=w||1.5; c.setLineDash(dash||[]); c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); c.setLineDash([]); },
  nice(r){ const p=Math.pow(10,Math.floor(Math.log10(r))), f=r/p; return (f<1.5?1:f<3?2:f<7?5:10)*p; },
  /* hệ trục: b = {x0,x1,y0,y1}; o = {m, xl, yl, eq (cùng tỉ lệ), grid, noTicks} → {X, Y, s} */
  frame(c,W,H,b,o){ o=o||{}; const m=o.m||30; let sx=(W-2*m)/(b.x1-b.x0), sy=(H-2*m)/(b.y1-b.y0); if(o.eq){ sx=sy=Math.min(sx,sy); }
    const ox=(W-sx*(b.x1-b.x0))/2, oy=(H-sy*(b.y1-b.y0))/2, X=x=>ox+(x-b.x0)*sx, Y=y=>H-oy-(y-b.y0)*sy;
    const ax=Math.max(b.y0,Math.min(b.y1,0)), ay=Math.max(b.x0,Math.min(b.x1,0)), sxs=K.nice((b.x1-b.x0)/6), sys=K.nice((b.y1-b.y0)/5), dec=s=>s<1?(s<0.1?2:1):0;
    if(o.grid!==false){ c.strokeStyle=K.line(); c.lineWidth=1; c.globalAlpha=0.6; for(let v=Math.ceil(b.x0/sxs)*sxs;v<=b.x1+1e-9;v+=sxs){ c.beginPath(); c.moveTo(X(v),Y(b.y0)); c.lineTo(X(v),Y(b.y1)); c.stroke(); } for(let v=Math.ceil(b.y0/sys)*sys;v<=b.y1+1e-9;v+=sys){ c.beginPath(); c.moveTo(X(b.x0),Y(v)); c.lineTo(X(b.x1),Y(v)); c.stroke(); } c.globalAlpha=1; }
    K.arrow(c,X(b.x0),Y(ax),X(b.x1)+6,Y(ax),K.ink(),1.2,6); K.arrow(c,X(ay),Y(b.y0),X(ay),Y(b.y1)-6,K.ink(),1.2,6);
    if(!o.noTicks){ for(let v=Math.ceil(b.x0/sxs)*sxs;v<=b.x1+1e-9;v+=sxs){ if(Math.abs(v)<1e-9) continue; K.txt(c,vn(v,dec(sxs)),X(v),Y(ax)+11,{a:'center',s:10,c:K.mut()}); } for(let v=Math.ceil(b.y0/sys)*sys;v<=b.y1+1e-9;v+=sys){ if(Math.abs(v)<1e-9) continue; K.txt(c,vn(v,dec(sys)),X(ay)-4,Y(v),{a:'right',s:10,c:K.mut()}); } K.txt(c,'O',X(ay)-4,Y(ax)+10,{a:'right',s:10,c:K.mut()}); }
    if(o.xl) K.txt(c,o.xl,X(b.x1),Y(ax)-10,{a:'right',s:11,w:600}); if(o.yl) K.txt(c,o.yl,X(ay)+8,Y(b.y1)+4,{s:11,w:600});
    return {X:X,Y:Y,sx:sx,sy:sy}; },
  plot(c,F,f,a,b,o){ o=o||{}; const n=o.n||240; c.strokeStyle=o.c||K.acc(); c.lineWidth=o.w||2.2; c.setLineDash(o.dash||[]); c.beginPath(); let pen=false;
    for(let i=0;i<=n;i++){ const x=a+(b-a)*i/n, y=f(x); if(!isFinite(y)||(o.y0!=null&&(y<o.y0||y>o.y1))){ pen=false; continue; } const px=F.X(x), py=F.Y(y); if(pen) c.lineTo(px,py); else c.moveTo(px,py); pen=true; } c.stroke(); c.setLineDash([]); },
  rng(s){ return ()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; },
  simpson(f,a,b,n){ n=n||400; if(n%2) n++; const h=(b-a)/n; let s=f(a)+f(b); for(let i=1;i<n;i++) s+=(i%2?4:2)*f(a+i*h); return s*h/3; },
  gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ [a,b]=[b,a%b]; } return a; },
  C(n,k){ if(k<0||k>n) return 0; let r=1; for(let i=1;i<=k;i++) r=r*(n-k+i)/i; return r; },
  /* nhãn đặt sau công thức nằm ngoài yêu cầu cần đạt của lớp */
  mr:()=>' <span class="mpb ext">'+esc(T('Mở rộng'))+'</span>',
  /* thẻ mô hình: các dòng chữ / công thức */
  card(lines){ return lines.map(l=>'<p>'+l+'</p>').join(''); },
  bars(c,W,H,vals,labs,o){ o=o||{}; const n=vals.length, mx=o.max||Math.max(1e-9,...vals), top=o.top||30, bh=H-top-30, gap=(W-30)/n, bw=gap*0.66;
    if(o.title) K.txt(c,o.title,12,12,{s:11,c:K.mut()});
    vals.forEach((v,i)=>{ const x=20+i*gap+(gap-bw)/2, h=Math.max(0,v/mx*bh); c.fillStyle=(o.cols&&o.cols[i])||K.col(1); c.globalAlpha=0.88; c.fillRect(x,top+bh-h,bw,h); c.globalAlpha=1; K.txt(c,labs[i],x+bw/2,top+bh+12,{a:'center',s:10}); if(o.fmt) K.txt(c,o.fmt(v),x+bw/2,top+bh-h-8,{a:'center',s:10,c:K.mut()}); }); }
};
window.MPK=K;
})();
