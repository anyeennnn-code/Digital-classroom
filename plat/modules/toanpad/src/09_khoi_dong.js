/* ---------- Khởi động ---------- */
const map={'tinh-toan':'cas','do-thi':'graph','hinh-hoc':'geo','hinh-khong-gian':'solid','truc-so':'nl','day-so':'seq','thong-ke':'stat','tai-chinh':'fin'};
show(map[(location.hash||'').slice(1)]||'cas');
/* ----- Thanh cuộn ngang (hàng thẻ, hàng chủ đề…): khi không đủ chỗ hiện hết thì có thanh cuộn mỏng như thanh công cụ NoteMath,
   mép bên còn nội dung mờ dần, giữ chuột kéo qua trái / phải, lăn chuột dọc thì cuộn ngang, thẻ đang chọn luôn trong tầm nhìn.
   HSX.add('bộ chọn CSS') đăng ký; HSX.refresh() cập nhật (tự gọi khi đổi cỡ, bấm, đổi trang). CSS lớp .hsx đi kèm. ----- */
const HSX=(function(){ const sels=[]; let drag=null, noClick=0;
  const all=()=>sels.length?[...document.querySelectorAll(sels.join(','))]:[];
  const hit=t=>t&&t.closest&&sels.length?t.closest(sels.join(',')):null;
  function upd(el){ const max=el.scrollWidth-el.clientWidth, more=max>2; el.classList.toggle('hsx-more',more);
    el.style.setProperty('--fl',more&&el.scrollLeft>2?'28px':'0px'); el.style.setProperty('--fr',more&&el.scrollLeft<max-2?'28px':'0px'); }
  function reveal(el){ if(el.scrollWidth<=el.clientWidth+2) return; const a=el.querySelector('[aria-selected="true"],[aria-pressed="true"],.active,.on'); if(!a) return;
    const r=a.getBoundingClientRect(), e=el.getBoundingClientRect(); if(!e.width) return;
    if(r.left<e.left+28) el.scrollLeft-=e.left+28-r.left; else { const g=GDM&&el.classList.contains('tabs')&&innerWidth<=1060?70:28; /* giao diện mới: chừa chỗ nút Gửi sang NoteMath */ if(r.right>e.right-g) el.scrollLeft+=r.right-(e.right-g); } }
  function refresh(){ all().forEach(el=>{ el.classList.add('hsx'); if(!el.__hsx&&window.ResizeObserver){ el.__hsx=new ResizeObserver(()=>{ upd(el); reveal(el); upd(el); }); el.__hsx.observe(el); } reveal(el); upd(el); }); }
  document.addEventListener('scroll',e=>{ const el=e.target&&e.target.nodeType===1?hit(e.target):null; if(el===e.target) upd(el); },true);
  document.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'||e.button!==0) return; const el=hit(e.target); if(!el||el.scrollWidth<=el.clientWidth+2) return; drag={el:el,x:e.clientX,sl:el.scrollLeft,id:e.pointerId,moved:false}; });
  document.addEventListener('pointermove',e=>{ if(!drag||e.pointerId!==drag.id) return; const dx=e.clientX-drag.x;
    if(!drag.moved&&Math.abs(dx)>5){ drag.moved=true; drag.el.classList.add('hsx-drag'); try{ drag.el.setPointerCapture(e.pointerId); }catch(_){} }
    if(drag.moved){ drag.el.scrollLeft=drag.sl-dx; e.preventDefault(); } });
  const end=e=>{ if(!drag||e.pointerId!==drag.id) return; if(drag.moved){ noClick=Date.now(); drag.el.classList.remove('hsx-drag'); try{ drag.el.releasePointerCapture(e.pointerId); }catch(_){} } drag=null; };
  document.addEventListener('pointerup',end); document.addEventListener('pointercancel',end);
  /* kéo xong thì không tính là bấm vào thẻ */
  document.addEventListener('click',e=>{ if(Date.now()-noClick<300&&hit(e.target)){ e.preventDefault(); e.stopPropagation(); noClick=0; return; } if(hit(e.target)) setTimeout(refresh,30); },true);
  document.addEventListener('wheel',e=>{ const el=hit(e.target); if(!el||Math.abs(e.deltaY)<=Math.abs(e.deltaX)) return; const max=el.scrollWidth-el.clientWidth; if(max<=2) return;
    const b=el.scrollLeft; el.scrollLeft=Math.max(0,Math.min(max,b+e.deltaY)); if(el.scrollLeft!==b) e.preventDefault(); },{passive:false});
  window.addEventListener('resize',()=>refresh()); window.addEventListener('hashchange',()=>setTimeout(refresh,50));
  return { add:s=>{ if(sels.indexOf(s)<0) sels.push(s); refresh(); }, refresh:refresh, upd:upd };
})();
window.HSX=HSX;
HSX.add('.tabs,.chips,.seg');

/* ---------- Chụp hình: canvas, SVG (nhúng sẵn màu, nét, cỡ chữ đang hiển thị), chữ HTML của JSXGraph ---------- */
const DLP=['fill','fill-opacity','stroke','stroke-width','stroke-dasharray','stroke-opacity','stroke-linecap','stroke-linejoin','opacity','font-family','font-size','font-style','font-weight','text-anchor','dominant-baseline','visibility','display'];
const tok=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const paperC=()=>tok('--paper')||'#ffffff';
function svgClone(svg,withBg){ if(svg&&svg.id==='solidSvg'&&typeof solidFull3==='function') solidFull3(); /* xuất hình luôn đủ mật độ (R3.2) */
  const r=svg.getBoundingClientRect(), cl=svg.cloneNode(true), a=[svg].concat(Array.from(svg.querySelectorAll('*'))), b=[cl].concat(Array.from(cl.querySelectorAll('*'))), drop=[];
  a.forEach((el,i)=>{ const c=el.getAttribute('class')||''; if(/(^|\s)(hit|ohit|fhit)(\s|$)/.test(c)){ drop.push(b[i]); return; } const cs=getComputedStyle(el); b[i].setAttribute('style',DLP.map(p=>p+':'+cs.getPropertyValue(p)).join(';')); b[i].removeAttribute('class'); });
  drop.forEach(el=>el.remove());
  const vb=svg.viewBox&&svg.viewBox.baseVal&&svg.viewBox.baseVal.width?svg.viewBox.baseVal:{x:0,y:0,width:r.width,height:r.height};
  if(!svg.getAttribute('viewBox')) cl.setAttribute('viewBox','0 0 '+r.width+' '+r.height);
  cl.setAttribute('xmlns','http://www.w3.org/2000/svg'); cl.setAttribute('width',Math.round(r.width)); cl.setAttribute('height',Math.round(r.height));
  const NS='http://www.w3.org/2000/svg', bg=document.createElementNS(NS,'rect');
  bg.setAttribute('x',vb.x); bg.setAttribute('y',vb.y); bg.setAttribute('width',vb.width); bg.setAttribute('height',vb.height); bg.setAttribute('fill',paperC()); if(withBg!==false) cl.insertBefore(bg,cl.firstChild);
  // JSXGraph vẽ chữ (số trên trục, tên điểm) bằng thẻ HTML đè lên SVG: chép thành <text>
  const host=svg.parentElement, kx=vb.width/r.width, ky=vb.height/r.height;
  if(host) Array.from(host.querySelectorAll('.JXGtext')).forEach(d=>{ const q=d.getBoundingClientRect(), cs=getComputedStyle(d); if(!q.width||cs.display==='none'||cs.visibility==='hidden'||!d.textContent.trim()) return;
    const fs=parseFloat(cs.fontSize)||12, t=document.createElementNS(NS,'text'); t.setAttribute('x',vb.x+(q.left-r.left)*kx); t.setAttribute('y',vb.y+(q.top-r.top+fs*0.95)*ky);
    t.setAttribute('style','fill:'+cs.color+';font-family:'+cs.fontFamily+';font-size:'+fs*ky+'px;font-style:'+cs.fontStyle+';font-weight:'+cs.fontWeight); t.textContent=d.textContent; cl.appendChild(t); });
  return {xml:new XMLSerializer().serializeToString(cl),w:r.width,h:r.height};
}
function svgCanvas(svg,scale,bg){ const s=svgClone(svg,bg); return new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=Math.round(s.w*scale); c.height=Math.round(s.h*scale); c.getContext('2d').drawImage(im,0,0,c.width,c.height); res({canvas:c,w:s.w,h:s.h}); }; im.onerror=()=>rej(new Error('Không chụp được hình')); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.xml); }); }
function flatCanvas(cv,bg){ const c=document.createElement('canvas'); c.width=cv.width; c.height=cv.height; const g=c.getContext('2d');
  if(bg!==false){ g.fillStyle=paperC(); g.fillRect(0,0,c.width,c.height); g.drawImage(cv,0,0); return c; }
  g.drawImage(cv,0,0); keyOut(g,c.width,c.height); return c; }
/* Ảnh không nền: bảng vẽ nào tự tô màu giấy (Đồ thị) thì bỏ các điểm ảnh đúng màu giấy cho trong suốt */
function keyOut(g,w,h){ const t=document.createElement('canvas').getContext('2d'); t.fillStyle=paperC(); t.fillRect(0,0,1,1); const p=t.getImageData(0,0,1,1).data;
  const im=g.getImageData(0,0,w,h), d=im.data; for(let i=0;i<d.length;i+=4) if(d[i+3]>0&&Math.abs(d[i]-p[0])<3&&Math.abs(d[i+1]-p[1])<3&&Math.abs(d[i+2]-p[2])<3) d[i+3]=0; g.putImageData(im,0,0); }
/* Hỏi nền của ảnh trước khi tải hoặc gửi sang NoteMath: có nền (màu giấy) hoặc không nền (trong suốt) */
function askBg(btn,cb){ const old=document.querySelector('.tp-bgask'); if(old){ old.remove(); if(old._for===btn) return; }
  const m=document.createElement('div'); m.className='tp-bgask'; m._for=btn; m.setAttribute('role','dialog'); m.setAttribute('aria-label',tr('Chọn nền của ảnh'));
  m.innerHTML='<p>'+tr('Chọn nền của ảnh')+'</p><button type="button" class="btn" data-bg="1">'+tr('Có nền')+'</button><button type="button" class="btn" data-bg="0">'+tr('Không nền (trong suốt)')+'</button>';
  document.body.appendChild(m); const r=btn.getBoundingClientRect();
  m.style.top=Math.min(r.bottom+6,innerHeight-m.offsetHeight-8)+'px'; m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';
  const close=()=>{ m.remove(); document.removeEventListener('pointerdown',out,true); document.removeEventListener('keydown',esc,true); };
  const out=e=>{ if(!m.contains(e.target)&&e.target!==btn) close(); }, esc=e=>{ if(e.key==='Escape'){ e.preventDefault(); close(); btn.focus(); } };
  m.addEventListener('click',e=>{ const b=e.target.closest('[data-bg]'); if(!b) return; close(); cb(b.dataset.bg==='1'); });
  setTimeout(()=>{ document.addEventListener('pointerdown',out,true); document.addEventListener('keydown',esc,true); },0); m.querySelector('button').focus(); }
const tr=s=>(typeof tpLang!=='undefined'&&tpLang==='en'&&typeof EN!=='undefined'&&EN[s])?EN[s]:s;
/* ---------- Gửi hình đang xem sang NoteMath (chỉ khi ToánPad chạy trong BITEX EduHub) ----------
   Chụp bảng vẽ của thẻ đang mở (canvas, hoặc SVG) thành ảnh PNG, kèm "nguồn" để NoteMath mở lại đúng thẻ, đúng hàm số. */
function tpSnapshot(bg){
  const pane=$$('.pane').find(p=>!p.hidden); if(!pane) return Promise.reject(new Error('Chưa mở thẻ nào'));
  const tab=pane.id.replace('pane-','');
  const src={ app:'toanpad', tab:tab };
  if(tab==='graph') src.exprs=$$('#flist input[type=text]').map(i=>i.value.trim()).filter(Boolean);
  const vis=el=>{ const r=el.getBoundingClientRect(); return r.width>80&&r.height>60; };
  const cv=Array.from(pane.querySelectorAll('canvas')).filter(vis).sort((a,b)=>b.width*b.height-a.width*a.height)[0];
  if(cv){ const r=cv.getBoundingClientRect(); return Promise.resolve({ dataURL:flatCanvas(cv,bg).toDataURL('image/png'), w:r.width, h:r.height, source:src }); }
  const svg=Array.from(pane.querySelectorAll('svg')).filter(vis).sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
  if(!svg) return Promise.reject(new Error('Thẻ này chưa có hình để gửi'));
  return svgCanvas(svg,2,bg).then(o=>({ dataURL:o.canvas.toDataURL('image/png'), w:o.w, h:o.h, source:src }));
}

/* ---------- Tải hình xuống (PNG; SVG cho hình vẽ bằng SVG) ----------
   Trong BITEX EduHub: gửi tệp sang trang chính để lưu (trên claude.ai trang chính hỏi người dùng cho phép lưu). */
function saveBlob(blob,name){
  if(window.parent!==window){ window.parent.postMessage({ toanpad:'download', name:name, blob:blob },'*'); return; }
  if(window.claude&&window.claude.use){ window.claude.use('downloads').then(d=>d&&d.save({ filename:name, data:blob })).catch(()=>{}); return; }
  const a=document.createElement('a'), u=URL.createObjectURL(blob); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000);
}
const DLT=[
  { tab:'graph', at:'#gCv', name:'Do thi ham so', get:()=>$('#gCv') },
  { tab:'geo', at:'#geoCv', name:'Hinh hoc', get:()=>$('#geoCv') },
  { tab:'solid', at:'#solidSvg', name:'Hinh khong gian', get:()=>$('#solidSvg'), svg:true },
  { tab:'solid', at:'#solidNet', name:'Hinh khai trien', get:()=>$('#solidNet'), svg:true },
  { tab:'nl', at:'#nlSvg', name:'Truc so', get:()=>$('#nlSvg'), svg:true },
  { tab:'seq', at:'#sqSvg', name:'Day so', get:()=>$('#sqSvg'), svg:true },
  { tab:'stat', at:'#st1Svg', name:'Bieu do thong ke', get:()=>$('#st1Svg'), svg:true },
  { tab:'stat', at:'#st2Svg', name:'Hoi quy', get:()=>$('#st2Svg'), svg:true },
  { tab:'stat', at:'#stdSvg', name:'Phan phoi xac suat', get:()=>$('#stdSvg'), svg:true },
  { tab:'stat', at:'#sttSvg', name:'Kiem dinh', get:()=>$('#sttSvg'), svg:true },
  { tab:'stat', at:'#stcSvg', name:'Khoang tin cay', get:()=>$('#stcSvg'), svg:true },
  { tab:'fin', at:'#finSvg', name:'Tai chinh', get:()=>$('#finSvg'), svg:true }
];
function doDownload(t,fmt,msg,bg){
  const el=t.get(); const say=(s,bad)=>{ msg.textContent=s; msg.style.color=bad?'var(--bad,#c0392b)':''; clearTimeout(msg._t); msg._t=setTimeout(()=>{ msg.textContent=''; },3000); };
  if(!el){ say('Chưa có hình để tải.',true); return; }
  const stamp=new Date().toISOString().slice(0,10), base='ToanPad - '+t.name+' '+stamp;
  if(fmt==='svg'){ const s=svgClone(el,bg); saveBlob(new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n'+s.xml],{type:'image/svg+xml'}),base+'.svg'); say('Đã tạo tệp SVG.'); return; }
  const done=c=>c.toBlob(b=>{ if(!b){ say('Không tạo được ảnh.',true); return; } saveBlob(b,base+'.png'); say('Đã tạo ảnh PNG.'); },'image/png');
  if(t.svg) svgCanvas(el,2,bg).then(o=>done(o.canvas)).catch(e=>say(e.message,true));
  else done(flatCanvas(el,bg));
}
DLT.forEach(t=>{
  const anchor=$(t.at); if(!anchor) return; const after=anchor.closest('.sheet')||anchor;
  const row=document.createElement('div'); row.className='dlrow';
  row.innerHTML='<button type="button" class="btn" data-dlf="png" title="Tải hình về máy dạng ảnh PNG">Tải hình PNG</button>'+(t.svg?'<button type="button" class="btn" data-dlf="svg" title="Tải hình về máy dạng SVG (phóng to không vỡ nét)">Tải SVG</button>':'')+'<span class="hint" aria-live="polite"></span>';
  const msg=row.querySelector('.hint');
  row.addEventListener('click',e=>{ const b=e.target.closest('[data-dlf]'); if(b) askBg(b,bg=>{ try{ doDownload(t,b.dataset.dlf,msg,bg); }catch(er){ msg.textContent=er.message; } }); });
  after.parentNode.insertBefore(row,after.nextSibling);
});
window.TPDownload=(tab,fmt,bg)=>{ const t=DLT.find(x=>x.tab===tab); if(t) doDownload(t,fmt||'png',document.createElement('span'),bg); };

/* ---------- Ngôn ngữ: theo BITEX EduHub (phs.lang, tin nhắn của trang chính); mở riêng thì có nút chọn ---------- */
try{ const l=JSON.parse(localStorage.getItem('phs.lang')||'"vi"'); if(l==='en') setTpLang('en'); }catch(e){}
if(window.parent===window){ const nav=$('nav.tabs'); if(nav){ const b=document.createElement('button'); b.type='button'; b.id='tpLang'; b.setAttribute('data-noen','');
  b.style.cssText='margin-left:auto;border:1px solid currentColor;border-radius:8px;background:none;color:inherit;font:inherit;font-size:13px;padding:4px 10px;cursor:pointer;white-space:nowrap';
  b.textContent=tpLang==='en'?'Tiếng Việt':'English'; b.title='Đổi ngôn ngữ / Change language';
  b.addEventListener('click',()=>{ const l=tpLang==='en'?'vi':'en'; setTpLang(l); try{ localStorage.setItem('phs.lang',JSON.stringify(l)); }catch(e){} }); nav.appendChild(b); } }
if(window.parent!==window){
  document.documentElement.classList.add('embed');
  const nav=$('nav.tabs');
  if(nav){
    const b=document.createElement('button'); b.type='button'; b.className='tp-send-nm'; b.id='tpSendNM';
    b.textContent='Gửi sang NoteMath'; b.title='Chèn hình đang xem vào trang NoteMath đang mở';
    b.style.cssText='margin-left:auto;border:1px solid currentColor;border-radius:8px;background:none;color:inherit;font:inherit;font-size:13px;padding:4px 10px;cursor:pointer;white-space:nowrap';
    b.addEventListener('click',()=>askBg(b,bg=>{ tpSnapshot(bg).then(r=>{ window.parent.postMessage(Object.assign({ notemath:'image' },r),'*'); b.textContent='Đã gửi'; setTimeout(()=>{ b.textContent='Gửi sang NoteMath'; },1500); })
      .catch(e=>{ b.textContent=e.message; setTimeout(()=>{ b.textContent='Gửi sang NoteMath'; },2500); }); }));
    nav.appendChild(b);
  }
  window.TPSnapshot=tpSnapshot;
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('pre')));
}
})();
