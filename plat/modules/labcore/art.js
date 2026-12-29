/* ===== Bộ vẽ “Phòng thực hành” dùng chung cho thiết bị Thí nghiệm ảo, STEM (giai đoạn 5, mục 5.1–5.2) – window.ART =====
   Quy chuẩn (docs/thi-nghiem/QUY-CHUAN-HINH-ANH.md): một nguồn sáng từ trên trái, bóng đổ mềm về phía dưới phải; vỏ nhựa đồng hồ xám mờ, góc bo nhỏ;
   thủy tinh trong có vệt phản quang, mép dày; kim loại có dải sáng tối; màn LCD 7 đoạn có bóng mờ của đoạn tắt; đồng hồ kim có cung thang đo, gương chống thị sai, vít chỉnh không.
   Kĩ thuật: phần tĩnh (mặt thang đo, vỏ) vẽ trước vào canvas ẩn theo khóa (ART.cache), phần động (kim, mực chất lỏng, số) vẽ mỗi khung hình.
   Kim có quán tính: góc hiển thị tiến dần tới góc thật (hằng số thời gian 0,12 s); khi kim còn chạy thì xin vẽ lại khung sau (BENCH.redraw). */
(function(){
const LIGHT={dx:4,dy:5}; /* hướng bóng đổ: nguồn sáng ở trên trái */
const dark=()=>document.documentElement.getAttribute('data-theme')==='dark'||(document.documentElement.getAttribute('data-theme')!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);
function rr(c,x,y,w,h,r){ c.beginPath(); if(c.roundRect) c.roundRect(x,y,w,h,r); else c.rect(x,y,w,h); }
/* bóng đổ mềm dưới thiết bị (vẽ trước thân) */
function shadow(c,x,y,w,h,r,lift){ const k=lift?1.8:1; c.save(); c.globalAlpha=dark()?0.45:0.22; c.fillStyle='#000'; c.filter='blur('+(lift?7:4)+'px)'; rr(c,x+LIGHT.dx*k,y+LIGHT.dy*k,w,h,r||6); c.fill(); c.restore(); }
/* vỏ nhựa xám mờ: gradient dọc, viền tối, dải sáng mép trên */
function casing(c,x,y,w,h,r,tone){ const t=tone||'grey', top={grey:'#D9DEE4',dark:'#3A4250',blue:'#2F5D8C',cream:'#EFE9DC',red:'#B33A32'}[t], bot={grey:'#B9C0C9',dark:'#272D37',blue:'#22476E',cream:'#D8CFBC',red:'#8E2A24'}[t];
  const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,top); g.addColorStop(1,bot); c.fillStyle=g; rr(c,x,y,w,h,r||5); c.fill(); c.strokeStyle='rgba(20,28,40,.55)'; c.lineWidth=1.2; c.stroke();
  c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=1; c.beginPath(); c.moveTo(x+(r||5),y+1.2); c.lineTo(x+w-(r||5),y+1.2); c.stroke(); }
/* kim loại có dải sáng tối (theo trục ngang hoặc dọc) */
function metal(c,x,y,w,h,vertical){ const g=vertical?c.createLinearGradient(x,0,x+w,0):c.createLinearGradient(0,y,0,y+h); [[0,'#8C949E'],[0.35,'#E6EAEE'],[0.55,'#B5BCC4'],[1,'#6D757F']].forEach(s=>g.addColorStop(s[0],s[1])); c.fillStyle=g; c.fillRect(x,y,w,h); }
/* thủy tinh: thân trong suốt, mép dày, vệt phản quang bên trái */
function glass(c,path,box){ c.save(); path(); c.fillStyle='rgba(205,228,245,.22)'; c.fill(); c.strokeStyle='rgba(60,90,120,.85)'; c.lineWidth=1.8; c.stroke(); c.clip();
  const g=c.createLinearGradient(box[0],0,box[0]+box[2],0); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(0.12,'rgba(255,255,255,.7)'); g.addColorStop(0.2,'rgba(255,255,255,0)'); g.addColorStop(0.85,'rgba(255,255,255,0)'); g.addColorStop(0.92,'rgba(255,255,255,.35)'); c.fillStyle=g; c.fillRect(box[0],box[1],box[2],box[3]); c.restore(); }
/* chốt cắm (jack chuối): đỏ là cực dương, đen là cực âm / COM */
function post(c,x,y,col){ c.save(); const g=c.createRadialGradient(x-1.5,y-1.5,0.5,x,y,6); g.addColorStop(0,col==='red'?'#F08A80':'#6A6A6A'); g.addColorStop(1,col==='red'?'#A2231A':'#111'); c.fillStyle=g; c.beginPath(); c.arc(x,y,6,0,7); c.fill(); c.fillStyle='#C8CDD3'; c.beginPath(); c.arc(x,y,2.2,0,7); c.fill(); c.restore(); }
/* ---- màn LCD 7 đoạn: đoạn tắt vẫn thấy mờ ---- */
const SEG={'0':'abcdef','1':'bc','2':'abdeg','3':'abcdg','4':'bcfg','5':'acdfg','6':'acdefg','7':'abc','8':'abcdefg','9':'abcdfg','-':'g','−':'g',' ':'','L':'def','O':'abcdef','E':'adefg','r':'eg','H':'bcefg','P':'abefg','C':'adef','o':'cdeg','n':'ceg','u':'cde','t':'defg','F':'aefg'};
function digit(c,x,y,w,h,ch,on,off){ const t=Math.max(1.6,w*0.16), S={a:[[x+t,y],[x+w-t,y]],b:[[x+w,y+t],[x+w,y+h/2-t/2]],c:[[x+w,y+h/2+t/2],[x+w,y+h-t]],d:[[x+t,y+h],[x+w-t,y+h]],e:[[x,y+h/2+t/2],[x,y+h-t]],f:[[x,y+t],[x,y+h/2-t/2]],g:[[x+t,y+h/2],[x+w-t,y+h/2]]};
  const lit=SEG[ch]!=null?SEG[ch]:''; c.lineCap='round'; c.lineWidth=t; Object.keys(S).forEach(k=>{ c.strokeStyle=lit.indexOf(k)>=0?on:off; c.beginPath(); c.moveTo(S[k][0][0],S[k][0][1]); c.lineTo(S[k][1][0],S[k][1][1]); c.stroke(); }); }
/* lcd(c, x, y, w, h, chuỗi, {digits, color, bg, unit}) – chuỗi gồm chữ số, dấu phẩy/chấm, dấu trừ, OL */
function lcd(c,x,y,w,h,text,opt){ opt=opt||{}; const len=String(text).replace(/[.,]/g,'').length, n=Math.max(opt.digits||4,len) /* số dài hơn số ô thì thêm ô, không cắt chữ số đầu */, on=opt.color||'#1D2B1E', off=opt.off||'rgba(29,43,30,.10)', bg=opt.bg||'#B9C9A7';
  c.save(); const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,bg); g.addColorStop(1,shade(bg,-18)); c.fillStyle=g; rr(c,x,y,w,h,3); c.fill(); c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=1; c.stroke();
  const uw=opt.unit?h*0.55:0, pad=h*0.18, cw=(w-2*pad-uw)/n, dh=h-2*pad, dw=cw*0.62; const s=String(text); const chars=[], dots=[];
  for(const ch of s){ if((ch==='.'||ch===',')&&chars.length){ dots[chars.length-1]=1; continue; } chars.push(ch); }
  while(chars.length<n){ chars.unshift(' '); dots.unshift(0); } const st=chars.length-n;
  for(let i=0;i<n;i++){ const ch=chars[st+i], dx=x+pad+i*cw+(cw-dw)/2; digit(c,dx,y+pad,dw,dh,ch,on,off); if(dots[st+i]){ c.fillStyle=on; const px=dx+dw+cw*0.17, py=y+pad+dh, pr=Math.max(1.2,dw*0.11); c.beginPath(); c.arc(px,py,pr,0,7); c.fill(); if(!(window.I18N&&I18N.lang()==='en')){ c.beginPath(); c.moveTo(px+pr,py); c.quadraticCurveTo(px+pr*.9,py+pr*1.9,px-pr*.9,py+pr*2.5); c.lineTo(px-pr*.2,py+pr*.6); c.fill(); } /* dấu phẩy thập phân */ } }
  if(opt.unit){ c.fillStyle=on; c.font='600 '+Math.round(h*0.34)+'px '+css('--f-body'); c.textAlign='left'; c.textBaseline='middle'; c.fillText(opt.unit,x+w-uw-pad*0.3,y+h*0.62); }
  c.restore(); }
function shade(hex,p){ const n=parseInt(hex.slice(1),16), f=v=>Math.max(0,Math.min(255,v+p)); return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')'; }
/* số chỉ của MEAS → chuỗi cho LCD (lcd vẽ dấu thập phân thành dấu phẩy ở tiếng Việt, dấu chấm ở tiếng Anh; OL giữ nguyên) */
const lcdText=t=>String(t==null?'':t).replace(/\s*[^\d.,−\-OL ].*$/,'').replace('−','-').replace(',','.')||'----';
/* ---- bộ đệm phần tĩnh ---- */
const CACHE=new Map();
function cache(c,key,w,h,fn){ const m=c.getTransform(), sc=Math.min(4,Math.max(0.5,Math.round(Math.hypot(m.a,m.b)*4)/4)), k=key+'|'+sc+'|'+(dark()?'d':'l');
  let cv=CACHE.get(k); if(!cv){ cv=document.createElement('canvas'); cv.width=Math.ceil(w*sc); cv.height=Math.ceil(h*sc); const g=cv.getContext('2d'); g.scale(sc,sc); g.translate(w/2,h/2); fn(g); CACHE.set(k,cv); if(CACHE.size>400) CACHE.delete(CACHE.keys().next().value); }
  c.drawImage(cv,-w/2,-h/2,w,h); }
/* ---- mặt bàn thí nghiệm: tấm phủ men (sáng) / phủ epoxy xám than (tối), hạt mịn, lưới 5 cm mờ để canh chỗ đặt, mép trước dày ----
   Mặt bàn sáng giữ chữ, nhãn màu --ink đọc rõ; giao diện tối dùng epoxy xám than. Phần tĩnh vẽ một lần vào canvas ẩn. */
const BENCHTOP=new Map();
function benchTop(c,W,H){ const m=c.getTransform(), sc=Math.min(3,Math.max(0.5,Math.round(Math.hypot(m.a,m.b)*4)/4)), dk=dark(), k=W+'x'+H+'|'+sc+'|'+(dk?'d':'l');
  let cv=BENCHTOP.get(k); if(!cv){ cv=document.createElement('canvas'); cv.width=Math.ceil(W*sc); cv.height=Math.ceil(H*sc); const g=cv.getContext('2d'); g.scale(sc,sc);
    const gr=g.createLinearGradient(0,0,0,H); if(dk){ gr.addColorStop(0,'#252B33'); gr.addColorStop(1,'#1D2229'); } else { gr.addColorStop(0,'#F1F3F4'); gr.addColorStop(1,'#E4E8EB'); } g.fillStyle=gr; g.fillRect(0,0,W,H);
    let x=12345; const rnd=()=>{ x=(x*1103515245+12345)&0x7fffffff; return x/0x7fffffff; }; g.fillStyle=dk?'rgba(255,255,255,.035)':'rgba(0,0,0,.035)'; for(let i=0;i<2600;i++){ g.fillRect(rnd()*W,rnd()*H,1.2,1.2); } /* hạt mịn */
    g.strokeStyle=dk?'rgba(255,255,255,.06)':'rgba(30,50,80,.07)'; g.lineWidth=1; for(let gx=50;gx<W;gx+=50){ g.beginPath(); g.moveTo(gx,0); g.lineTo(gx,H); g.stroke(); } for(let gy=50;gy<H;gy+=50){ g.beginPath(); g.moveTo(0,gy); g.lineTo(W,gy); g.stroke(); }
    const e=g.createLinearGradient(0,H-14,0,H); e.addColorStop(0,'rgba(0,0,0,0)'); e.addColorStop(1,dk?'rgba(0,0,0,.35)':'rgba(40,50,60,.12)'); g.fillStyle=e; g.fillRect(0,H-14,W,14); /* mép trước */
    BENCHTOP.set(k,cv); if(BENCHTOP.size>8) BENCHTOP.delete(BENCHTOP.keys().next().value); }
  c.drawImage(cv,0,0,W,H); }
/* ---- kim có quán tính ---- */
const NEEDLE=new Map(); let rafQ=0;
function needleFrac(o,target,key){ const k=(o.id||'icon')+'|'+(key||''), now=performance.now(); let st=NEEDLE.get(k); if(!st||o.icon){ st={f:target,t:now}; NEEDLE.set(k,st); return target; }
  const dt=Math.min(0.1,(now-st.t)/1000); st.t=now; st.f+=(target-st.f)*(1-Math.exp(-dt/0.12)); if(Math.abs(target-st.f)<0.002) st.f=target; else if(!rafQ&&window.BENCH&&BENCH.redraw) rafQ=requestAnimationFrame(()=>{ rafQ=0; try{ BENCH.redraw(); }catch(e){} }); return st.f; }
/* mặt đồng hồ kim kiểu đồng hồ bảng: cung thang đo, vạch theo ĐCNN, số, gương chống thị sai, vít chỉnh không. Phần tĩnh vào bộ đệm. */
function dialFace(g,o){ const w=o.w, h=o.h, cx=0, cy=o.cy, R=o.R, a0=o.a0, a1=o.a1;
  g.fillStyle='#FBFAF4'; rr(g,-w/2,-h/2,w,h,3); g.fill(); g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=0.8; g.stroke();
  g.strokeStyle='#22262B'; g.lineWidth=0.9; g.beginPath(); g.arc(cx,cy,R,a0,a1); g.stroke();
  /* gương chống thị sai: dải bạc dưới cung số */
  const mg=g.createLinearGradient(0,cy-R+R*0.1,0,cy-R+R*0.2); mg.addColorStop(0,'#D9DEE3'); mg.addColorStop(0.5,'#F7F9FB'); mg.addColorStop(1,'#B7BEC6'); g.strokeStyle=mg; g.lineWidth=R*0.07; g.beginPath(); g.arc(cx,cy,R*0.86,a0+0.02,a1-0.02); g.stroke();
  const n=o.n, maj=o.maj; for(let i=0;i<=n;i++){ const a=a0+(a1-a0)*i/n, big=i%maj===0, mid=!big&&o.mid&&i%o.mid===0, L=big?R*0.13:mid?R*0.09:R*0.055; g.strokeStyle='#22262B'; g.lineWidth=big?1:0.6; g.beginPath(); g.moveTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R); g.lineTo(cx+Math.cos(a)*(R+L),cy+Math.sin(a)*(R+L)); g.stroke(); }
  g.fillStyle='#22262B'; g.font='500 '+(o.fs||6.5)+'px '+css('--f-body'); g.textAlign='center'; g.textBaseline='middle'; (o.labels||[]).forEach((t,i,a)=>{ const ang=a0+(a1-a0)*i/(a.length-1); g.fillText(t,cx+Math.cos(ang)*(R+R*0.27),cy+Math.sin(ang)*(R+R*0.27)); });
  if(o.unit){ g.font='700 '+(o.ufs||11)+'px '+css('--f-math'); g.fillText(o.unit,cx,cy-R*0.42); }
  if(o.sub){ g.font='500 5.5px '+css('--f-body'); g.fillStyle='#555'; g.fillText(o.sub,cx,cy-R*0.22); }
  g.fillStyle='#8B9198'; g.beginPath(); g.arc(cx,h/2-6,3.2,0,7); g.fill(); g.strokeStyle='#3A3F45'; g.lineWidth=0.9; g.beginPath(); g.moveTo(cx-2.2,h/2-6); g.lineTo(cx+2.2,h/2-6); g.stroke(); /* vít chỉnh không */ }
function needle(c,cx,cy,R,a,col){ c.save(); c.strokeStyle=col||'#1B1B1B'; c.lineWidth=1.1; c.lineCap='round'; c.beginPath(); c.moveTo(cx-Math.cos(a)*R*0.12,cy-Math.sin(a)*R*0.12); c.lineTo(cx+Math.cos(a)*R*1.05,cy+Math.sin(a)*R*1.05); c.stroke(); c.fillStyle='#2A2E33'; c.beginPath(); c.arc(cx,cy,R*0.07+1.2,0,7); c.fill(); c.restore(); }
/* ---- âm “cạch” khi đặt thiết bị (tắt được: store 'lab.sound') ---- */
let ac=null;
function click(){ if(store.get('lab.sound',true)===false) return; try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); const t=ac.currentTime, o=ac.createOscillator(), g=ac.createGain(); o.type='square'; o.frequency.setValueAtTime(1800,t); o.frequency.exponentialRampToValueAtTime(600,t+0.03); g.gain.setValueAtTime(0.05,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.05); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t+0.06); }catch(e){} }
/* ---- dây nối rủ theo đường dây xích (catenary gần đúng bằng parabol), đầu jack chuối ---- */
function wirePath(p,q){ const L=Math.hypot(q[0]-p[0],q[1]-p[1]), sag=Math.min(70,10+L*0.16), N=Math.max(8,Math.round(L/14)), pts=[];
  for(let i=0;i<=N;i++){ const u=i/N; pts.push([p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u+sag*4*u*(1-u)]); } return pts; }
window.ART={ benchTop:benchTop, rr:rr, shadow:shadow, casing:casing, metal:metal, glass:glass, post:post, lcd:lcd, lcdText:lcdText, cache:cache, needleFrac:needleFrac, dialFace:dialFace, needle:needle, click:click, wirePath:wirePath, dark:dark, LIGHT:LIGHT };
})();
