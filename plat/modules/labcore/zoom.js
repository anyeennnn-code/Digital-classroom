/* ===== Ô Cận cảnh (giai đoạn 5, mục 5.3) – window.LABZOOM =====
   Bấm “Đọc (cận cảnh)” ở khung Thuộc tính của một dụng cụ đo: mở khung phóng to mặt đồng hồ, vạch buret, thang nhiệt kế ngang tầm mắt.
   Có thị sai: kéo mắt lên / xuống (thanh trượt hoặc kéo trên hình) thì kim, mặt khum, đỉnh cột chất lỏng lệch so với vạch chia.
   Khi mắt đặt đúng (ngang vạch, nhìn vuông góc), vị trí kim / mặt khum đúng bằng số chỉ của dụng cụ (MEAS), nên đọc trên ô Cận cảnh lệch không quá ½ ĐCNN.
   Thiết bị khai báo T[t].zoom = {kind:'dial'|'vscale', value(s,o) → {v, lo, hi, div, unit, labels:[...], maj, mid, dir}}.
   Bấm “Ghi nhận cách đọc” ghi vào nhật kí {k:'read', t, ok}; ở KHTN 6–7, đọc đúng tư thế được tính vào bảng kiểm. */
(function(){
const t=x=>I18N.t(x);
let dlg=null, cur=null, eye=0.55, raf=0;
const OK=0.12;
function open(o){ const s=BENCH.S(), tp=BENCH.def(s.subj).T[o.t]; if(!tp||!tp.zoom) return; close(); cur=o; eye=0.55;
  dlg=document.createElement('div'); dlg.className='lrep-scrim lzoom-scrim'; const e=esc;
  dlg.innerHTML='<div class="lrep lzoom" role="dialog" aria-modal="true" aria-labelledby="lzT"><div class="lrep-h"><b id="lzT">'+e(t('Cận cảnh'))+': '+e(t(tp.n))+'</b><button class="btn sm" data-x>'+e(t('Đóng'))+'</button></div>'+
   '<div class="lzoom-body"><canvas class="lzoom-cv" width="640" height="380" aria-label="'+e(t('Mặt dụng cụ phóng to'))+'"></canvas><label class="lzoom-eye"><span>'+e(t('Mắt cao'))+'</span><input type="range" min="-1" max="1" step="0.01" value="'+eye+'" orient="vertical" aria-label="'+e(t('Vị trí mắt'))+'"><span>'+e(t('Mắt thấp'))+'</span></label></div>'+
   '<p class="lzoom-st" aria-live="polite"></p><p class="hint" style="margin:0">'+e(t('Kéo thanh “Vị trí mắt” hoặc kéo lên xuống trên hình. Đặt mắt ngang vạch (nhìn vuông góc) thì kim trùng ảnh của nó trong gương, mặt khum nằm đúng vạch.'))+'</p>'+
   '<div class="row lrep-b"><button class="btn pri" data-ok>'+e(t('Ghi nhận cách đọc'))+'</button></div></div>';
  document.body.appendChild(dlg); const cv=dlg.querySelector('canvas'), rg=dlg.querySelector('input[type=range]');
  rg.addEventListener('input',()=>{ eye=+rg.value; paint(); });
  let dy=null; cv.addEventListener('pointerdown',ev=>{ dy={y:ev.clientY,e:eye}; cv.setPointerCapture(ev.pointerId); }); cv.addEventListener('pointermove',ev=>{ if(!dy) return; eye=Math.max(-1,Math.min(1,dy.e+(ev.clientY-dy.y)/120)); rg.value=eye; paint(); }); cv.addEventListener('pointerup',()=>{ dy=null; });
  dlg.addEventListener('click',ev=>{ if(ev.target===dlg||ev.target.closest('[data-x]')) close(); else if(ev.target.closest('[data-ok]')) record(); });
  dlg.addEventListener('keydown',ev=>{ if(ev.key==='Escape') close(); }); rg.focus(); paint(); loop(); }
function loop(){ if(!dlg) return; raf=requestAnimationFrame(()=>{ paint(); setTimeout(loop,250); }); }
function close(){ if(dlg){ dlg.remove(); dlg=null; cur=null; cancelAnimationFrame(raf); } }
function record(){ const s=BENCH.S(); if(!cur) return; const ok=Math.abs(eye)<=OK; BENCH.jr(s,{k:'read',t:cur.t,ok:ok,l:ok?'Đọc dụng cụ với mắt đặt ngang vạch':'Đọc dụng cụ với mắt đặt lệch (thị sai)'}); toast(t(ok?'Đã ghi: mắt đặt đúng, nhìn vuông góc với vạch chia.':'Đã ghi: mắt đặt lệch nên số đọc bị sai do thị sai.')); close(); BENCH.change(); }
/* số đọc thấy được với vị trí mắt hiện tại (dùng cho kiểm thử và câu trạng thái) */
function apparent(z,ev){ const sh=ev*(z.par||0.8)*z.div; return z.v+(z.dir===-1?-sh:sh); }
function paint(){ if(!dlg||!cur) return; const s=BENCH.S(), tp=BENCH.def(s.subj).T[cur.t], z=tp.zoom.value(s,cur); if(!z){ const g0=dlg.querySelector('canvas').getContext('2d'); g0.fillStyle=ART.dark()?'#1C222B':'#EEF1F4'; g0.fillRect(0,0,640,380); g0.fillStyle=css('--muted'); g0.font='18px '+css('--f-body'); g0.textAlign='center'; g0.fillText(t('Dụng cụ hiện số: đọc trực tiếp số trên màn hình, không có thị sai.'),320,190); return; } const cv=dlg.querySelector('canvas'), g=cv.getContext('2d'), W=cv.width, H=cv.height;
  g.setTransform(1,0,0,1,0,0); g.fillStyle=ART.dark()?'#1C222B':'#EEF1F4'; g.fillRect(0,0,W,H);
  if(tp.zoom.kind==='dial') dial(g,W,H,z); else vscale(g,W,H,z);
  const st=dlg.querySelector('.lzoom-st'), a=Math.abs(eye)<=OK; st.textContent=t(a?'Mắt đang ngang vạch: đọc được đúng số chỉ.':eye<0?'Mắt đang cao hơn vạch: số đọc bị lệch.':'Mắt đang thấp hơn vạch: số đọc bị lệch.'); st.className='lzoom-st '+(a?'good':'bad'); }
/* đồng hồ kim phóng to: kim (đỏ) nằm trên mặt số, ảnh của kim trong dải gương (xám) ở đúng vị trí; mắt lệch thì kim lệch khỏi ảnh */
function dial(g,W,H,z){ const cx=W/2, cy=H*0.86, R=H*0.62, a0=-Math.PI*0.80, a1=-Math.PI*0.20, n=Math.round((z.hi-z.lo)/z.div);
  g.save(); g.translate(cx,cy); g.fillStyle='#FBFAF4'; g.beginPath(); g.arc(0,0,R*1.42,Math.PI,2*Math.PI); g.closePath(); g.fill();
  g.strokeStyle='#22262B'; g.lineWidth=2; g.beginPath(); g.arc(0,0,R,a0,a1); g.stroke();
  const mg=g.createLinearGradient(0,-R*0.95,0,-R*0.75); mg.addColorStop(0,'#CBD2D9'); mg.addColorStop(0.5,'#F8FAFB'); mg.addColorStop(1,'#AEB6BF'); g.strokeStyle=mg; g.lineWidth=R*0.09; g.beginPath(); g.arc(0,0,R*0.86,a0+0.01,a1-0.01); g.stroke();
  for(let i=0;i<=n;i++){ const a=a0+(a1-a0)*i/n, big=i%(z.maj||10)===0, mid=!big&&z.mid&&i%z.mid===0, L=big?R*0.12:mid?R*0.085:R*0.05; g.lineWidth=big?2.2:1.2; g.strokeStyle='#22262B'; g.beginPath(); g.moveTo(Math.cos(a)*R,Math.sin(a)*R); g.lineTo(Math.cos(a)*(R+L),Math.sin(a)*(R+L)); g.stroke(); }
  g.fillStyle='#22262B'; g.font='600 17px '+css('--f-body'); g.textAlign='center'; g.textBaseline='middle'; (z.labels||[]).forEach((txt,i,a)=>{ const ang=a0+(a1-a0)*i/(a.length-1); g.fillText(txt,Math.cos(ang)*R*1.26,Math.sin(ang)*R*1.26); });
  g.font='700 26px '+css('--f-math'); g.fillText(z.unit||'',0,-R*0.42);
  const f=v=>a0+(a1-a0)*Math.max(-0.02,Math.min(1.03,(v-z.lo)/(z.hi-z.lo))), at=f(z.v), aa=f(apparent(z,eye));
  g.strokeStyle='rgba(60,60,60,.45)'; g.lineWidth=2; g.beginPath(); g.moveTo(Math.cos(at)*R*0.8,Math.sin(at)*R*0.8); g.lineTo(Math.cos(at)*R*0.92,Math.sin(at)*R*0.92); g.stroke(); /* ảnh của kim trong gương */
  g.strokeStyle='#B3261E'; g.lineWidth=2.6; g.lineCap='round'; g.beginPath(); g.moveTo(Math.cos(aa)*R*0.1,Math.sin(aa)*R*0.1); g.lineTo(Math.cos(aa)*R*1.03,Math.sin(aa)*R*1.03); g.stroke();
  g.fillStyle='#2A2E33'; g.beginPath(); g.arc(0,0,9,0,7); g.fill(); g.restore(); eyeMark(g,W,H); }
/* thang thẳng đứng phóng to (buret, nhiệt kế, lực kế, ống đong): vạch chia trên thành, mức chất lỏng / con trỏ ở đúng số chỉ; mắt lệch thì mức nhìn thấy lệch */
function vscale(g,W,H,z){ const span=z.span||10, ppd=H/(span+2), cy=H/2, cx=W/2, Y=v=>cy+(z.dir===-1?-(v-z.v):(v-z.v))*ppd/z.div*1; /* dir 1: số tăng xuống dưới (buret) */
  const vis=apparent(z,eye); g.save();
  g.fillStyle='rgba(205,228,245,.35)'; g.fillRect(cx-70,0,140,H); g.strokeStyle='rgba(60,90,120,.8)'; g.lineWidth=3; g.strokeRect(cx-70,-4,140,H+8);
  if(z.fill){ const yl=Y(vis); g.fillStyle=z.fill; g.beginPath(); g.moveTo(cx-68,yl-10); g.quadraticCurveTo(cx,yl+10,cx+68,yl-10); g.lineTo(cx+68,H); g.lineTo(cx-68,H); g.closePath(); g.fill();
    g.strokeStyle=z.edge||'rgba(30,60,100,.9)'; g.lineWidth=3; g.beginPath(); g.moveTo(cx-68,yl-10); g.quadraticCurveTo(cx,yl+10,cx+68,yl-10); g.stroke(); } /* mặt khum lõm: đáy mặt khum (giữa đường cong) ở đúng mức đọc */
  if(z.pointer){ const yp=Y(vis); g.fillStyle='#B3261E'; g.fillRect(cx-60,yp-2,120,4); }
  const lo=z.v-span*z.div, hi=z.v+span*z.div; for(let k=Math.ceil(lo/z.div);k<=Math.floor(hi/z.div);k++){ const v=k*z.div, y=Y(v); if(v<z.lo-1e-9||v>z.hi+1e-9) continue; const idx=Math.round((v-z.lo)/z.div), big=idx%(z.maj||10)===0, mid=!big&&z.mid&&idx%z.mid===0;
    g.strokeStyle='#22262B'; g.lineWidth=big?2.4:1.3; g.beginPath(); g.moveTo(cx-70,y); g.lineTo(cx-70+(big?46:mid?32:20),y); g.stroke(); if(big){ g.fillStyle='#22262B'; g.font='600 18px '+css('--f-body'); g.textAlign='left'; g.textBaseline='middle'; g.fillText(vn(v,z.ldec==null?0:z.ldec),cx-16,y); } }
  g.fillStyle='#5B6575'; g.font='600 15px '+css('--f-body'); g.textAlign='left'; g.fillText(z.unit||'',cx+80,30); g.restore(); eyeMark(g,W,H); }
/* mắt ở bên trái: đường nhìn tới tâm khung */
function eyeMark(g,W,H){ const ex=60, ey=H/2+eye*H*0.38; g.save(); g.strokeStyle='rgba(31,95,209,.85)'; g.setLineDash([7,6]); g.lineWidth=1.6; g.beginPath(); g.moveTo(ex+18,ey); g.lineTo(W/2,H/2); g.stroke(); g.setLineDash([]); g.fillStyle='#fff'; g.strokeStyle='#22262B'; g.lineWidth=1.5; g.beginPath(); g.ellipse(ex,ey,18,10,0,0,7); g.fill(); g.stroke(); g.fillStyle='#2D3A4E'; g.beginPath(); g.arc(ex+4,ey,5,0,7); g.fill(); g.restore(); }
window.LABZOOM={ open:open, close:close, value:(o)=>{ const s=BENCH.S(), tp=BENCH.def(s.subj).T[o.t]; return tp&&tp.zoom?tp.zoom.value(s,o):null; }, apparent:apparent, setEye:v=>{ eye=v; paint(); }, get eye(){ return eye; }, OK:OK };
})();
