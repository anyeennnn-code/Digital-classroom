/* ===== Video, bài mẫu: bài giảng hình động tự chạy + thư viện video ===== */
(function(){
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, lerp=(a,b,t)=>a+(b-a)*t, cl=t=>Math.max(0,Math.min(1,t));
function txt(c,s,x,y,o){ o=o||{}; c.font=(o.it?'italic ':'')+(o.w||400)+' '+(o.size||16)+'px '+(o.f||css('--f-math')); c.fillStyle=o.col||css('--ink'); c.textAlign=o.al||'center'; c.textBaseline='middle'; c.globalAlpha=o.a==null?1:o.a; c.fillText(s,x,y); c.globalAlpha=1; }
function axes(c,X,Y,x0,x1,y0,y1){ c.strokeStyle=css('--line'); c.lineWidth=1; for(let x=Math.ceil(x0);x<=x1;x++){ c.beginPath(); c.moveTo(X(x),Y(y0)); c.lineTo(X(x),Y(y1)); c.stroke(); } for(let y=Math.ceil(y0);y<=y1;y++){ c.beginPath(); c.moveTo(X(x0),Y(y)); c.lineTo(X(x1),Y(y)); c.stroke(); }
  c.strokeStyle=css('--ink'); c.lineWidth=1.4; c.beginPath(); c.moveTo(X(x0),Y(0)); c.lineTo(X(x1),Y(0)); c.moveTo(X(0),Y(y0)); c.lineTo(X(0),Y(y1)); c.stroke(); txt(c,'x',X(x1)-8,Y(0)-12,{it:1,size:15}); txt(c,'y',X(0)+12,Y(y1)+10,{it:1,size:15}); txt(c,'O',X(0)-10,Y(0)+12,{it:1,size:14}); }

/* ---- Bài 1: Định lí Pythagore ---- */
const L1=(()=>{ const a=3,b=4,s=7;
  const A1=[[[0,0],[a,0],[0,b]],[[s,0],[s,a],[a,0]],[[s,s],[b,s],[s,a]],[[0,s],[0,b],[b,s]]];
  const A2=[[[s,0],[s,a],[a,0]],[[a,a],[a,0],[s,a]],[[0,s],[0,a],[a,s]],[[a,a],[a,s],[0,a]]];
  const COLS=['--c1','--c3','--c4','--c5'];
  function scene(c,W,H,arr,t,hl){ const sz=Math.min(W*0.5,H-70), ox=(W-sz)/2-W*0.12, oy=(H-sz)/2+6, k=sz/s, P=p=>[ox+p[0]*k,oy+sz-p[1]*k];
    c.fillStyle=css('--bg'); c.fillRect(ox,oy,sz,sz);
    if(hl==='c'){ c.fillStyle=css('--warm'); c.beginPath(); [[a,0],[s,a],[b,s],[0,b]].forEach((p,i)=>{ const q=P(p); if(i) c.lineTo(q[0],q[1]); else c.moveTo(q[0],q[1]); }); c.closePath(); c.fill(); const m=P([s/2,s/2]); txt(c,'c²',m[0],m[1],{size:30,w:600,col:css('--warm-ink')}); }
    if(hl==='ab'){ c.fillStyle=css('--warm'); let q=P([0,a]); c.fillRect(q[0],q[1],a*k,a*k); q=P([a,s]); c.fillRect(q[0],q[1],b*k,b*k); let m=P([a/2,a/2]); txt(c,'a²',m[0],m[1],{size:26,w:600,col:css('--warm-ink')}); m=P([a+b/2,a+b/2]); txt(c,'b²',m[0],m[1],{size:30,w:600,col:css('--warm-ink')}); }
    arr.forEach((tri,i)=>{ c.beginPath(); tri.forEach((p,j)=>{ const q=P(p); if(j) c.lineTo(q[0],q[1]); else c.moveTo(q[0],q[1]); }); c.closePath(); c.fillStyle=css(COLS[i]); c.globalAlpha=.8; c.fill(); c.globalAlpha=1; c.strokeStyle=css('--surface'); c.lineWidth=2; c.stroke(); });
    c.strokeStyle=css('--ink'); c.lineWidth=2; c.strokeRect(ox,oy,sz,sz); txt(c,'a + b',ox+sz/2,oy+sz+18,{it:1,size:15,col:css('--muted')}); return {ox:ox,oy:oy,sz:sz}; }
  const mix=(A,B,t)=>A.map((tri,i)=>tri.map((p,j)=>[lerp(p[0],B[i][j][0],t),lerp(p[1],B[i][j][1],t)]));
  return {t:'Định lí Pythagore: chứng minh bằng ghép hình',g:'Toán 8',steps:[
   {cap:'Cho tam giác vuông có hai cạnh góc vuông <i>a</i>, <i>b</i> và cạnh huyền <i>c</i>.',d:4,draw(c,W,H,t){ const k=Math.min(W,H)/9, ox=W/2-2*k, oy=H/2+1.6*k, e=ease(cl(t*1.5)); c.beginPath(); c.moveTo(ox,oy); c.lineTo(ox+4*k*e,oy); c.lineTo(ox,oy-3*k*e); c.closePath(); c.fillStyle=css('--c1'); c.globalAlpha=.8; c.fill(); c.globalAlpha=1; c.strokeStyle=css('--ink'); c.lineWidth=2; c.stroke(); c.strokeRect(ox,oy-14,14,14);
      txt(c,'b',ox+2*k,oy+18,{it:1,size:20,a:cl(t*3-1)}); txt(c,'a',ox-16,oy-1.5*k,{it:1,size:20,a:cl(t*3-1)}); txt(c,'c',ox+2.2*k,oy-1.8*k,{it:1,size:20,a:cl(t*3-1.5)}); }},
   {cap:'Xếp bốn tam giác bằng nhau vào một hình vuông cạnh <i>a</i> + <i>b</i>.',d:4.5,draw(c,W,H,t){ const e=ease(cl(t*1.3)), off=A1.map((tri,i)=>tri.map(p=>[p[0]+(1-e)*[-3,3,3,-3][i],p[1]+(1-e)*[-3,-3,3,3][i]])); scene(c,W,H,off,t); }},
   {cap:'Phần còn trống ở giữa là một hình vuông cạnh <i>c</i>, có diện tích <i>c</i>².',d:4,draw(c,W,H,t){ const g=scene(c,W,H,A1,t,'c'); txt(c,'S trống = c²',g.ox+g.sz+W*0.14,H/2,{size:22,it:1,a:cl(t*2)}); }},
   {cap:'Giữ nguyên hình vuông lớn, sắp xếp lại bốn tam giác.',d:4.5,draw(c,W,H,t){ scene(c,W,H,mix(A1,A2,ease(cl(t*1.25))),t); }},
   {cap:'Phần còn trống bây giờ là hai hình vuông, diện tích <i>a</i>² và <i>b</i>².',d:4,draw(c,W,H,t){ const g=scene(c,W,H,A2,t,'ab'); txt(c,'S trống = a² + b²',g.ox+g.sz+W*0.15,H/2,{size:22,it:1,a:cl(t*2)}); }},
   {cap:'Diện tích phần trống không đổi, nên <b><i>a</i>² + <i>b</i>² = <i>c</i>²</b>. Với <i>a</i> = 3, <i>b</i> = 4 thì <i>c</i> = 5.',d:5,draw(c,W,H,t){ txt(c,'a² + b² = c²',W/2,H/2-14,{size:44,it:1,w:600,a:cl(t*2)}); txt(c,'3² + 4² = 9 + 16 = 25 = 5²',W/2,H/2+40,{size:22,col:css('--muted'),a:cl(t*2-0.6)}); }}]}; })();

/* ---- Bài 2: Phương trình bậc hai ---- */
const L2={t:'Giải phương trình bậc hai bằng công thức nghiệm',g:'Toán 9',steps:[
  {cap:'Giải phương trình 2<i>x</i>² − 5<i>x</i> + 2 = 0.',d:3.5,draw(c,W,H,t){ txt(c,'2x² − 5x + 2 = 0',W/2,H/2,{size:40,it:1,a:cl(t*2)}); }},
  {cap:'Xác định các hệ số: <i>a</i> = 2, <i>b</i> = −5, <i>c</i> = 2.',d:4,draw(c,W,H,t){ txt(c,'2x² − 5x + 2 = 0',W/2,H/2-50,{size:30,it:1}); ['a = 2','b = −5','c = 2'].forEach((s,i)=>txt(c,s,W/2+(i-1)*W*0.22,H/2+30,{size:26,it:1,col:css(['--c1','--c2','--c3'][i]),a:cl(t*3-i*0.6)})); }},
  {cap:'Tính biệt thức: Δ = <i>b</i>² − 4<i>ac</i> = (−5)² − 4·2·2 = 25 − 16 = 9.',d:5,draw(c,W,H,t){ txt(c,'Δ = b² − 4ac',W/2,H/2-50,{size:30,it:1,a:cl(t*3)}); txt(c,'= (−5)² − 4·2·2 = 25 − 16 = 9',W/2,H/2,{size:26,a:cl(t*3-1)}); txt(c,'Δ > 0: phương trình có hai nghiệm phân biệt',W/2,H/2+52,{size:19,f:css('--f-body'),col:css('--good'),a:cl(t*3-2)}); }},
  {cap:'Áp dụng công thức nghiệm <i>x</i> = (−<i>b</i> ± √Δ) / 2<i>a</i>.',d:5,draw(c,W,H,t){ txt(c,'x₁ = (5 + 3) / 4 = 2',W/2,H/2-28,{size:30,it:1,a:cl(t*2)}); txt(c,'x₂ = (5 − 3) / 4 = 1/2',W/2,H/2+28,{size:30,it:1,a:cl(t*2-0.8)}); }},
  {cap:'Kiểm tra bằng đồ thị: parabol <i>y</i> = 2<i>x</i>² − 5<i>x</i> + 2 cắt trục hoành tại <i>x</i> = 1/2 và <i>x</i> = 2.',d:6,draw(c,W,H,t){ const x0=-1,x1=3.5,y0=-1.5,y1=4.5, k=Math.min((W-40)/(x1-x0),(H-30)/(y1-y0)), ox=W/2-(x0+x1)/2*k, oy=H/2+(y0+y1)/2*k, X=x=>ox+x*k, Y=y=>oy-y*k; axes(c,X,Y,x0,x1,y0,y1);
    c.strokeStyle=css('--c1'); c.lineWidth=2.5; c.beginPath(); const xe=lerp(x0,x1,ease(cl(t*1.4))); for(let x=x0;x<=xe;x+=0.02){ const y=2*x*x-5*x+2; if(x===x0) c.moveTo(X(x),Y(y)); else c.lineTo(X(x),Y(y)); } c.stroke();
    if(t>0.7){ [[0.5,'1/2'],[2,'2']].forEach(r=>{ c.fillStyle=css('--c2'); c.beginPath(); c.arc(X(r[0]),Y(0),6,0,7); c.fill(); txt(c,r[1],X(r[0]),Y(0)+20,{size:16,col:css('--c2')}); }); } }},
  {cap:'Kết luận: tập nghiệm <i>S</i> = {1/2 ; 2}.',d:4,draw(c,W,H,t){ txt(c,'S = { 1/2 ; 2 }',W/2,H/2,{size:42,it:1,w:600,a:cl(t*2)}); }}]};

/* ---- Bài 3: Khảo sát hàm số bậc ba ---- */
const L3={t:'Khảo sát và vẽ đồ thị hàm số y = x³ − 3x + 1',g:'Toán 12',steps:[
  {cap:'Tập xác định: D = ℝ.',d:3,draw(c,W,H,t){ txt(c,'y = x³ − 3x + 1',W/2,H/2-30,{size:36,it:1}); txt(c,'D = ℝ',W/2,H/2+30,{size:28,it:1,a:cl(t*2)}); }},
  {cap:'Đạo hàm: <i>y</i>′ = 3<i>x</i>² − 3; <i>y</i>′ = 0 ⇔ <i>x</i> = −1 hoặc <i>x</i> = 1.',d:4.5,draw(c,W,H,t){ txt(c,"y′ = 3x² − 3",W/2,H/2-30,{size:32,it:1,a:cl(t*2)}); txt(c,"y′ = 0  ⇔  x = −1  hoặc  x = 1",W/2,H/2+28,{size:26,it:1,a:cl(t*2-0.8)}); }},
  {cap:'Bảng biến thiên: hàm số đồng biến trên (−∞ ; −1) và (1 ; +∞), nghịch biến trên (−1 ; 1).',d:6,draw(c,W,H,t){ const w=Math.min(W-40,560), x=(W-w)/2, y=H/2-80, rh=[34,34,96]; c.strokeStyle=css('--ink'); c.lineWidth=1.3; c.strokeRect(x,y,w,rh[0]+rh[1]+rh[2]); c.beginPath(); c.moveTo(x,y+rh[0]); c.lineTo(x+w,y+rh[0]); c.moveTo(x,y+rh[0]+rh[1]); c.lineTo(x+w,y+rh[0]+rh[1]); c.moveTo(x+60,y); c.lineTo(x+60,y+rh[0]+rh[1]+rh[2]); c.stroke();
    const cx=i=>x+60+(w-60)*(0.08+i*0.28); txt(c,'x',x+30,y+17,{it:1}); txt(c,"y′",x+30,y+51,{it:1}); txt(c,'y',x+30,y+68+48,{it:1});
    ['−∞','−1','1','+∞'].forEach((s,i)=>txt(c,s,cx(i),y+17,{a:cl(t*4)})); [['+',0.5],['0',1],['−',1.5],['0',2],['+',2.5]].forEach(q=>txt(c,q[0],x+60+(w-60)*(0.08+q[1]*0.28),y+51,{a:cl(t*4-1),col:q[0]==='+'?css('--good'):q[0]==='−'?css('--bad'):css('--ink')}));
    const a2=cl(t*3-1.4); if(a2>0){ const yy=v=>y+68+(v===3?12:v===-1?84:48); c.globalAlpha=a2; txt(c,'3',cx(1),yy(3)); txt(c,'−1',cx(2),yy(-1)); txt(c,'−∞',cx(0),y+68+84); txt(c,'+∞',cx(3),y+68+12); c.strokeStyle=css('--accent'); c.lineWidth=1.6; [[cx(0)+14,y+68+78,cx(1)-12,yy(3)+8],[cx(1)+12,yy(3)+8,cx(2)-14,yy(-1)-8],[cx(2)+14,yy(-1)-8,cx(3)-14,y+68+18]].forEach(l=>{ c.beginPath(); c.moveTo(l[0],l[1]); c.lineTo(l[2],l[3]); c.stroke(); const ang=Math.atan2(l[3]-l[1],l[2]-l[0]); c.beginPath(); c.moveTo(l[2],l[3]); c.lineTo(l[2]-8*Math.cos(ang-0.4),l[3]-8*Math.sin(ang-0.4)); c.lineTo(l[2]-8*Math.cos(ang+0.4),l[3]-8*Math.sin(ang+0.4)); c.fillStyle=css('--accent'); c.fill(); }); c.globalAlpha=1; } }},
  {cap:'Cực đại tại <i>x</i> = −1, <i>y</i><sub>CĐ</sub> = 3; cực tiểu tại <i>x</i> = 1, <i>y</i><sub>CT</sub> = −1. Vẽ đồ thị qua các điểm đó.',d:7,draw(c,W,H,t){ const x0=-2.6,x1=2.6,y0=-2.5,y1=4.5, k=Math.min((W-40)/(x1-x0),(H-30)/(y1-y0)), ox=W/2, oy=H/2+(y0+y1)/2*k, X=x=>ox+x*k, Y=y=>oy-y*k; axes(c,X,Y,x0,x1,y0,y1);
    const f=x=>x*x*x-3*x+1; [[-1,3,'CĐ (−1 ; 3)'],[1,-1,'CT (1 ; −1)'],[0,1,'(0 ; 1)']].forEach((p,i)=>{ if(t>i*0.12){ c.fillStyle=css('--c2'); c.beginPath(); c.arc(X(p[0]),Y(p[1]),5.5,0,7); c.fill(); txt(c,p[2],X(p[0])+(p[0]<0?-8:8),Y(p[1])+(p[1]>1?-16:18),{size:14,al:p[0]<0?'right':'left',col:css('--c2'),f:css('--f-body')}); } });
    c.strokeStyle=css('--c1'); c.lineWidth=2.5; c.beginPath(); const xe=lerp(-2.25,2.25,ease(cl((t-0.35)*1.7))); for(let x=-2.25;x<=xe;x+=0.02){ if(x===-2.25) c.moveTo(X(x),Y(f(x))); else c.lineTo(X(x),Y(f(x))); } c.stroke(); }}]};

const LESSONS=[L1,L2,L3];
const P={li:0,si:0,t:0,play:false,speed:1};
/* giao diện mới: chưa bấm Phát thì hiện trọn cảnh của bước đang chọn, không để khung trống */
const HIEN=!!(window.GD&&GD.on);
/** Cho bố cục mới: danh sách bài, mở bài (dừng ở cảnh đầu), vẽ hình thẻ. */
window.VIDEO_BAI={ ds:LESSONS.map(L=>({ t:L.t, g:L.g, n:L.steps.length, s:Math.round(L.steps.reduce((a,x)=>a+x.d,0)) })), mo(i){ P.play=false; setLesson(i); playBtn(); }, dung(){ P.play=false; playBtn(); },
  hinh(cv,i,k){ const W=640,H=360,r=Math.min(2,window.devicePixelRatio||1); cv.width=W*r; cv.height=H*r; const c=dichCv(cv.getContext('2d')); c.setTransform(r,0,0,r,0,0); c.fillStyle=css('--surface'); c.fillRect(0,0,W,H); LESSONS[i].steps[k].draw(c,W,H,1); } };
function stepDur(s){ return s.d; }
function render(){ const L=LESSONS[P.li], s=L.steps[P.si], cv=$('#lsCv'), f=fitCanvas(cv), c=f.c; c.clearRect(0,0,f.W,f.H); c.fillStyle=css('--surface'); c.fillRect(0,0,f.W,f.H); try{ s.draw(c,f.W,f.H,HIEN&&!P.play&&P.t===0?1:cl(P.t/stepDur(s))); }catch(e){ console.error(e); }
  $('#lsCap').innerHTML=s.cap; $('#lsStep').textContent='Bước '+(P.si+1)+'/'+L.steps.length;
  $$('#lsBar i').forEach((el,i)=>{ el.firstChild.style.width=(i<P.si?100:i>P.si?0:cl(P.t/stepDur(s))*100)+'%'; }); }
function setLesson(i){ P.li=i; P.si=0; P.t=0; const L=LESSONS[i]; $('#lsTitle').textContent=L.t; $('#lsGrade').textContent=L.g; $('#lsBar').innerHTML=L.steps.map((s,k)=>'<i role="button" tabindex="0" data-st="'+k+'" aria-label="Đến bước '+(k+1)+'"><b></b></i>').join('');
  $$('#lsList [data-l]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.l===i))); render(); }
function playBtn(){ $('#lsPlay').textContent=P.play?'Tạm dừng':(P.si===LESSONS[P.li].steps.length-1&&P.t>=stepDur(LESSONS[P.li].steps[P.si])?'Xem lại':'Phát'); }
const lp=loop(dt=>{ if(!P.play) return; const L=LESSONS[P.li]; P.t+=dt*P.speed; if(P.t>=stepDur(L.steps[P.si])){ if(P.si<L.steps.length-1){ P.si++; P.t=0; } else { P.t=stepDur(L.steps[P.si]); P.play=false; playBtn(); } } render(); });
$('#lsList').innerHTML=LESSONS.map((L,i)=>'<button type="button" class="simb" data-l="'+i+'"><b>'+esc(L.t)+'</b><span>'+L.g+' · '+L.steps.length+' bước · khoảng '+Math.round(L.steps.reduce((a,s)=>a+s.d,0))+' giây</span></button>').join('');
$('#lsList').addEventListener('click',e=>{ const b=e.target.closest('[data-l]'); if(b){ setLesson(+b.dataset.l); P.play=true; playBtn(); } });
$('#lsPlay').addEventListener('click',()=>{ const L=LESSONS[P.li]; if(!P.play&&P.si===L.steps.length-1&&P.t>=stepDur(L.steps[P.si])){ P.si=0; P.t=0; } P.play=!P.play; playBtn(); });
$('#lsPrev').addEventListener('click',()=>{ if(P.t>0.6||P.si===0) P.t=0; else { P.si--; P.t=0; } render(); });
$('#lsNext').addEventListener('click',()=>{ const L=LESSONS[P.li]; if(P.si<L.steps.length-1){ P.si++; P.t=0; } else P.t=stepDur(L.steps[P.si]); render(); playBtn(); });
$('#lsBar').addEventListener('click',e=>{ const b=e.target.closest('[data-st]'); if(b){ P.si=+b.dataset.st; P.t=0; render(); } });
$('#lsBar').addEventListener('keydown',e=>{ const b=e.target.closest('[data-st]'); if(b&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); P.si=+b.dataset.st; P.t=0; render(); } });
$('#lsSpeed').addEventListener('change',e=>{ P.speed=+e.target.value; });

/* ---- Thư viện video ---- */
const V={db:null,assets:null,canEdit:false,items:[],local:false,edit:null};
const SUB=['Toán','Vật lý','Hóa học','Sinh học','STEM'];
function isUrl(s){ try{ const u=new URL(s); return u.protocol==='https:'||u.protocol==='http:'; }catch(e){ return false; } }
const MAXB=20*1024*1024, VTYPE={mp4:'video/mp4',m4v:'video/mp4',webm:'video/webm'};
/* loại tệp: nền tảng chỉ nhận video MP4, WebM (tối đa 20 MB); đoán theo đuôi khi trình duyệt không cho biết loại */
function vType(f){ const ext=(f.name.split('.').pop()||'').toLowerCase(); if(f.type==='video/mp4'||f.type==='video/webm') return f.type; return VTYPE[ext]||''; }
const ERRV={too_large:'Tệp lớn hơn 20 MB. Hãy nén video (độ phân giải 720p) hoặc tải lên YouTube rồi dán liên kết.',unsupported_type:'Chỉ nhận video MP4 hoặc WebM. Tệp .mov, .avi, .mkv cần chuyển sang MP4 trước.',quota_or_state:'Kho lưu trữ của trang đã đầy. Xóa bớt video cũ rồi thử lại.',rate_limited:'Tải lên quá nhanh. Đợi một lát rồi thử lại.',not_granted:'Tài khoản này chưa được quyền tải tệp lên trang. Hãy dùng liên kết.',capability_disabled:'Chế độ xem hiện tại chưa cho tải tệp lên. Hãy dùng liên kết.',capability_removed:'Chế độ xem hiện tại chưa cho tải tệp lên. Hãy dùng liên kết.',upstream_auth:'Phiên đăng nhập đã hết. Tải lại trang rồi thử lại.',store_unavailable:'Máy chủ lưu trữ đang bận. Thử lại sau ít phút.'};
function errText(e){ return (e&&ERRV[e.code])||(e&&e.code&&e.code!=='upstream_error'?'mã lỗi '+e.code:'')||(e&&e.message)||'lỗi không rõ'; }
async function up(file){ try{ return await V.assets.upload(file,{type:vType(file)}); }catch(e){ if(e&&e.code==='store_unavailable'){ await new Promise(r=>setTimeout(r,1500)); return V.assets.upload(file,{type:vType(file)}); } throw e; } }
const vsrc=it=>it.assetId?'/_blob/'+it.assetId:'';
function libRender(){ const box=$('#vdList'), f=$('#vdF').value; const items=V.items.filter(it=>!f||it.subject===f);
  if(!items.length){ box.innerHTML='<div class="empty">'+(V.items.length?'Chưa có video cho môn này.':'Thư viện chưa có video nào.'+(V.canEdit?(HIEN?' Bấm “Thêm video” để gắn liên kết YouTube hoặc tải tệp video lên.':' Dùng ô "Thêm video" để gắn liên kết YouTube hoặc tải tệp video lên.'):' Giáo viên quản lý trang sẽ thêm video bài giảng tại đây.'))+'</div>'; return; }
  box.innerHTML=items.map(it=>{ const src=vsrc(it);
    let host=''; try{ host=it.url?new URL(it.url).hostname.replace(/^www\./,''):''; }catch(e){}
    return '<article class="vcard'+(V.edit===it.id?' editing':'')+'">'+(src?'<video controls preload="metadata" src="'+esc(src)+'"></video>':'<a class="vthumb" href="'+esc(it.url)+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="var(--accent)"/><path d="M10 8l6 4-6 4z" fill="var(--accent-ink)"/></svg><span>Mở trên '+esc(host||'trang gốc')+'</span></a>')
      +'<div class="vbody"><div class="row" style="gap:6px"><span class="tag">'+esc(it.subject||'')+'</span>'+(it.grade?'<span class="tag warm">Lớp '+esc(it.grade)+'</span>':'')+'</div><b>'+esc(it.title)+'</b>'+(it.desc?'<p class="hint">'+esc(it.desc)+'</p>':'')
      +(V.canEdit?'<div class="row"><button class="btn sm" data-vedit="'+esc(it.id)+'">Sửa</button><button class="btn sm" data-vdel="'+esc(it.id)+'">Xóa</button></div>':'')+'</div></article>'; }).join(''); }
function formReset(){ V.edit=null; ['vaT','vaU','vaG','vaD'].forEach(id=>{ $('#'+id).value=''; }); $('#vaFile').value=''; $('#vaSum').textContent='Thêm video'; $('#vaGo').textContent='Thêm vào thư viện'; $('#vaCancel').hidden=true; $('#vaCur').hidden=true; libRender(); }
function editStart(id){ const it=V.items.find(x=>x.id===id); if(!it) return; V.edit=id;
  $('#vaT').value=it.title||''; $('#vaS').value=it.subject||SUB[0]; $('#vaG').value=it.grade||''; $('#vaD').value=it.desc||''; $('#vaU').value=it.url||''; $('#vaFile').value='';
  $('#vaSum').textContent='Sửa video: '+(it.title||''); $('#vaGo').textContent='Lưu thay đổi'; $('#vaCancel').hidden=false;
  const cur=$('#vaCur'); cur.hidden=!it.assetId; cur.textContent=it.assetId?'Video hiện tại là tệp đã tải lên. Chọn tệp khác để thay, hoặc dán liên kết để dùng liên kết thay cho tệp; để trống cả hai thì giữ nguyên video.':'';
  $('#vaMsg').textContent=''; $('#vaMsg').className='msg'; const box=$('#vaBox'); box.hidden=false; box.open=true; libRender(); box.scrollIntoView({block:'nearest',behavior:'smooth'}); $('#vaT').focus(); }
async function libAdd(){ const title=$('#vaT').value.trim(), url=$('#vaU').value.trim(), file=$('#vaFile').files[0], msg=$('#vaMsg'), old=V.edit?V.items.find(x=>x.id===V.edit):null;
  const bad=t=>{ msg.textContent=t; msg.className='msg bad'; };
  if(!title) return bad('Nhập tên bài giảng.');
  if(url&&!isUrl(url)) return bad('Liên kết phải bắt đầu bằng https://.');
  if(!file&&!url&&!(old&&old.assetId)) return bad('Dán một liên kết bắt đầu bằng https:// hoặc chọn tệp video.');
  if(file){ if(!V.assets&&!V.local) return bad('Trang này chưa cho phép tải tệp lên ở chế độ xem hiện tại. Hãy dùng liên kết.');
    if(!vType(file)) return bad(ERRV.unsupported_type); if(file.size>MAXB) return bad(ERRV.too_large+' (tệp đang chọn: '+vn(file.size/1048576,1)+' MB)');
    if(V.local) return bad('Ở chế độ ngoại tuyến không lưu được tệp video. Hãy dùng liên kết, hoặc mở trang trên claude.ai để tải tệp lên.'); }
  const doc={title:title,subject:$('#vaS').value,grade:$('#vaG').value.trim(),desc:$('#vaD').value.trim(),url:file?'':url,assetId:'',at:old?old.at:Date.now()};
  if(!file&&!url&&old) doc.assetId=old.assetId||'';
  $('#vaGo').disabled=true; msg.className='msg'; msg.textContent=file?'Đang tải video lên ('+vn(file.size/1048576,1)+' MB)…':'Đang lưu…';
  let fresh=null;
  try{ if(file){ fresh=await up(file); doc.assetId=fresh.id; }
    if(V.db){ if(old) await V.db.collection('videos').doc(old.id).set(doc); else await V.db.collection('videos').add(doc); }
    else { if(old) Object.assign(old,doc); else { doc.id='l'+Date.now(); V.items.unshift(doc); } store.set('videos',V.items); }
    // tệp cũ không còn dòng nào trỏ tới (đã thay bằng tệp khác hoặc bằng liên kết) thì xóa khỏi kho
    if(old&&old.assetId&&old.assetId!==doc.assetId&&V.assets) V.assets.delete(old.assetId).catch(()=>{});
    formReset(); msg.className='msg good'; msg.textContent=(old?'Đã lưu “':'Đã thêm “')+title+'”.';
  }catch(e){ if(fresh&&V.assets) V.assets.delete(fresh.id).catch(()=>{}); bad((old?'Chưa lưu được: ':'Chưa thêm được: ')+errText(e)); }
  $('#vaGo').disabled=false; }
$('#vaGo').addEventListener('click',libAdd); $('#vdF').addEventListener('change',libRender); $('#vaCancel').addEventListener('click',()=>{ formReset(); $('#vaMsg').textContent=''; });
$('#vaFile').addEventListener('change',()=>{ const f=$('#vaFile').files[0], msg=$('#vaMsg'); if(!f){ msg.textContent=''; return; }
  if(!vType(f)){ msg.className='msg bad'; msg.textContent=ERRV.unsupported_type; } else if(f.size>MAXB){ msg.className='msg bad'; msg.textContent=ERRV.too_large+' (tệp đang chọn: '+vn(f.size/1048576,1)+' MB)'; } else { msg.className='msg'; msg.textContent='Đã chọn '+f.name+' ('+vn(f.size/1048576,1)+' MB).'; } });
$('#vdList').addEventListener('click',async e=>{ const ed=e.target.closest('[data-vedit]'); if(ed){ editStart(ed.dataset.vedit); return; }
  const b=e.target.closest('[data-vdel]'); if(!b) return; const id=b.dataset.vdel, it=V.items.find(x=>x.id===id);
  if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Bấm lần nữa để xóa'; setTimeout(()=>{ b.dataset.sure=''; b.textContent='Xóa'; },3000); return; }
  if(V.edit===id) formReset();
  if(V.db){ try{ await V.db.collection('videos').doc(id).delete(); if(it&&it.assetId&&V.assets) V.assets.delete(it.assetId).catch(()=>{}); }catch(err){ toast('Chưa xóa được video.'); } } else { V.items=V.items.filter(x=>x.id!==id); store.set('videos',V.items); libRender(); } });
$('#vdF').innerHTML='<option value="">Tất cả các môn</option>'+SUB.map(s=>'<option>'+s+'</option>').join(''); $('#vaS').innerHTML=SUB.map(s=>'<option>'+s+'</option>').join('');
let libInit=false;
async function libStart(){ if(libInit) return; libInit=true; libRender();
  // Bản web: thư viện chung trên Supabase, chỉ xem (An Yênnn quản lý trong bảng điều khiển)
  const ext=window.VIDEO_STORE&&VIDEO_STORE.get();
  if(ext){ V.canEdit=false; $('#vaBox').hidden=true; $('#vaFileRow').hidden=true; $('#vdMode').textContent='Đang tải thư viện…';
    try{ V.items=await ext.list(); $('#vdMode').textContent=''; }catch(e){ $('#vdMode').textContent='Chưa tải được thư viện video. Thử lại sau.'; }
    libRender(); return; }
  const [db,user,assets]=await Promise.all([cap('db'),cap('user'),cap('assets')]); V.assets=assets;
  if(db){ V.db=db; V.canEdit=user?await user.canEdit().catch(()=>false):false; $('#vaBox').hidden=!V.canEdit; $('#vdMode').textContent='';
    let tm=setTimeout(()=>{ $('#vdMode').textContent='Chưa tải được thư viện. Kiểm tra kết nối rồi mở lại trang.'; },10000);
    db.collection('videos').orderBy('at','desc').onSnapshot(s=>{ clearTimeout(tm); V.items=s.docs.map(d=>Object.assign({id:d.id},d.data())); libRender(); },()=>{ clearTimeout(tm); $('#vdMode').textContent='Không đọc được thư viện video.'; });
  } else { V.local=true; V.canEdit=true; V.items=store.get('videos',[]); $('#vaBox').hidden=false; $('#vdMode').textContent='Chế độ ngoại tuyến: video thêm ở đây chỉ lưu trên máy này.'; libRender(); }
  $('#vaFileRow').hidden=!V.assets; }

ONSHOW.video=()=>{ if(!$('#lsBar').children.length) setLesson(0); lp.start(); render(); libStart(); };
ONHIDE.video=()=>{ lp.stop(); P.play=false; playBtn(); };
})();
