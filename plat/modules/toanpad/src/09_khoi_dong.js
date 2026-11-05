/* ---------- Khởi động ---------- */
const map={'tinh-toan':'cas','do-thi':'graph','hinh-hoc':'geo','hinh-khong-gian':'solid','truc-so':'nl','day-so':'seq','thong-ke':'stat'};
show(map[(location.hash||'').slice(1)]||'cas');

/* ---------- Chụp hình: canvas, SVG (nhúng sẵn màu, nét, cỡ chữ đang hiển thị), chữ HTML của JSXGraph ---------- */
const DLP=['fill','fill-opacity','stroke','stroke-width','stroke-dasharray','stroke-opacity','stroke-linecap','stroke-linejoin','opacity','font-family','font-size','font-style','font-weight','text-anchor','dominant-baseline','visibility','display'];
const tok=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const paperC=()=>tok('--paper')||'#ffffff';
function svgClone(svg){
  const r=svg.getBoundingClientRect(), cl=svg.cloneNode(true), a=[svg].concat(Array.from(svg.querySelectorAll('*'))), b=[cl].concat(Array.from(cl.querySelectorAll('*'))), drop=[];
  a.forEach((el,i)=>{ const c=el.getAttribute('class')||''; if(/(^|\s)(hit|ohit|fhit)(\s|$)/.test(c)){ drop.push(b[i]); return; } const cs=getComputedStyle(el); b[i].setAttribute('style',DLP.map(p=>p+':'+cs.getPropertyValue(p)).join(';')); b[i].removeAttribute('class'); });
  drop.forEach(el=>el.remove());
  const vb=svg.viewBox&&svg.viewBox.baseVal&&svg.viewBox.baseVal.width?svg.viewBox.baseVal:{x:0,y:0,width:r.width,height:r.height};
  if(!svg.getAttribute('viewBox')) cl.setAttribute('viewBox','0 0 '+r.width+' '+r.height);
  cl.setAttribute('xmlns','http://www.w3.org/2000/svg'); cl.setAttribute('width',Math.round(r.width)); cl.setAttribute('height',Math.round(r.height));
  const NS='http://www.w3.org/2000/svg', bg=document.createElementNS(NS,'rect');
  bg.setAttribute('x',vb.x); bg.setAttribute('y',vb.y); bg.setAttribute('width',vb.width); bg.setAttribute('height',vb.height); bg.setAttribute('fill',paperC()); cl.insertBefore(bg,cl.firstChild);
  // JSXGraph vẽ chữ (số trên trục, tên điểm) bằng thẻ HTML đè lên SVG: chép thành <text>
  const host=svg.parentElement, kx=vb.width/r.width, ky=vb.height/r.height;
  if(host) Array.from(host.querySelectorAll('.JXGtext')).forEach(d=>{ const q=d.getBoundingClientRect(), cs=getComputedStyle(d); if(!q.width||cs.display==='none'||cs.visibility==='hidden'||!d.textContent.trim()) return;
    const fs=parseFloat(cs.fontSize)||12, t=document.createElementNS(NS,'text'); t.setAttribute('x',vb.x+(q.left-r.left)*kx); t.setAttribute('y',vb.y+(q.top-r.top+fs*0.95)*ky);
    t.setAttribute('style','fill:'+cs.color+';font-family:'+cs.fontFamily+';font-size:'+fs*ky+'px;font-style:'+cs.fontStyle+';font-weight:'+cs.fontWeight); t.textContent=d.textContent; cl.appendChild(t); });
  return {xml:new XMLSerializer().serializeToString(cl),w:r.width,h:r.height};
}
function svgCanvas(svg,scale){ const s=svgClone(svg); return new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=Math.round(s.w*scale); c.height=Math.round(s.h*scale); c.getContext('2d').drawImage(im,0,0,c.width,c.height); res({canvas:c,w:s.w,h:s.h}); }; im.onerror=()=>rej(new Error('Không chụp được hình')); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.xml); }); }
function flatCanvas(cv){ const c=document.createElement('canvas'); c.width=cv.width; c.height=cv.height; const g=c.getContext('2d'); g.fillStyle=paperC(); g.fillRect(0,0,c.width,c.height); g.drawImage(cv,0,0); return c; }
/* Biểu đồ tần số ở thẻ Thống kê là các khối HTML: vẽ lại lên canvas */
function barsCanvas(){
  const bars=$$('#bars .bar'); if(!bars.length) return null;
  const G=bars.map(b=>{ const t=b.getAttribute('title')||'', k=t.lastIndexOf(': '); return [t.slice(0,k),+t.slice(k+2)||0]; }), mx=Math.max.apply(null,G.map(g=>g[1]))||1;
  const W=720,H=380,L=56,R=16,T=44,B=46,sc=2,c=document.createElement('canvas'); c.width=W*sc; c.height=H*sc; const g=c.getContext('2d'); g.scale(sc,sc);
  g.fillStyle=paperC(); g.fillRect(0,0,W,H); g.fillStyle=tok('--ink'); g.font='600 16px system-ui,sans-serif'; g.textAlign='center'; g.fillText('Biểu đồ tần số',W/2,24);
  const pw=W-L-R, ph=H-T-B, bw=pw/G.length; g.strokeStyle=tok('--line'); g.lineWidth=1; g.fillStyle=tok('--muted'); g.font='12px system-ui,sans-serif'; g.textAlign='right';
  const step=Math.max(1,Math.ceil(mx/6)); for(let v=0;v<=mx;v+=step){ const y=T+ph-ph*v/mx; g.beginPath(); g.moveTo(L,y); g.lineTo(W-R,y); g.stroke(); g.fillText(String(v),L-8,y+4); }
  G.forEach((q,i)=>{ const h=ph*q[1]/mx, x=L+i*bw+bw*0.12, w=bw*0.76; g.fillStyle=tok('--s1')||'#2F6FE4'; g.fillRect(x,T+ph-h,w,h); g.fillStyle=tok('--ink'); g.textAlign='center'; g.fillText(String(q[1]),x+w/2,T+ph-h-6); g.fillStyle=tok('--muted'); g.fillText(q[0],x+w/2,T+ph+18); });
  g.save(); g.translate(16,T+ph/2); g.rotate(-Math.PI/2); g.textAlign='center'; g.fillText('Tần số',0,0); g.restore();
  return c;
}

/* ---------- Gửi hình đang xem sang NoteMath (chỉ khi ToánPad chạy trong Phòng Học Số) ----------
   Chụp bảng vẽ của thẻ đang mở (canvas, hoặc SVG) thành ảnh PNG, kèm "nguồn" để NoteMath mở lại đúng thẻ, đúng hàm số. */
function tpSnapshot(){
  const pane=$$('.pane').find(p=>!p.hidden); if(!pane) return Promise.reject(new Error('Chưa mở thẻ nào'));
  const tab=pane.id.replace('pane-','');
  const src={ app:'toanpad', tab:tab };
  if(tab==='graph') src.exprs=$$('#flist input[type=text]').map(i=>i.value.trim()).filter(Boolean);
  const vis=el=>{ const r=el.getBoundingClientRect(); return r.width>80&&r.height>60; };
  const cv=Array.from(pane.querySelectorAll('canvas')).filter(vis).sort((a,b)=>b.width*b.height-a.width*a.height)[0];
  if(cv){ const r=cv.getBoundingClientRect(); return Promise.resolve({ dataURL:flatCanvas(cv).toDataURL('image/png'), w:r.width, h:r.height, source:src }); }
  const svg=Array.from(pane.querySelectorAll('svg')).filter(vis).sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
  if(!svg) return Promise.reject(new Error('Thẻ này chưa có hình để gửi'));
  return svgCanvas(svg,2).then(o=>({ dataURL:o.canvas.toDataURL('image/png'), w:o.w, h:o.h, source:src }));
}

/* ---------- Tải hình xuống (PNG; SVG cho hình vẽ bằng SVG) ----------
   Trong Phòng Học Số: gửi tệp sang trang chính để lưu (trên claude.ai trang chính hỏi người dùng cho phép lưu). */
function saveBlob(blob,name){
  if(window.parent!==window){ window.parent.postMessage({ toanpad:'download', name:name, blob:blob },'*'); return; }
  if(window.claude&&window.claude.use){ window.claude.use('downloads').then(d=>d&&d.save({ filename:name, data:blob })).catch(()=>{}); return; }
  const a=document.createElement('a'), u=URL.createObjectURL(blob); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000);
}
const DLT=[
  { tab:'graph', at:'#gCv', name:'Do thi ham so', get:()=>$('#gCv') },
  { tab:'geo', at:'#geoCv', name:'Hinh hoc', get:()=>$('#geoCv') },
  { tab:'solid', at:'#solidSvg', name:'Hinh khong gian', get:()=>$('#solidSvg'), svg:true },
  { tab:'nl', at:'#nlSvg', name:'Truc so', get:()=>$('#nlSvg'), svg:true },
  { tab:'seq', at:'#qBoard', name:'Day so', get:()=>$('#qBoard svg'), svg:true },
  { tab:'stat', at:'#barlab', name:'Bieu do tan so', get:()=>barsCanvas(), own:true },
  { tab:'stat', at:'#sBoard', name:'Hoi quy tuyen tinh', get:()=>$('#sBoard svg'), svg:true }
];
function doDownload(t,fmt,msg){
  const el=t.get(); const say=(s,bad)=>{ msg.textContent=s; msg.style.color=bad?'var(--bad,#c0392b)':''; clearTimeout(msg._t); msg._t=setTimeout(()=>{ msg.textContent=''; },3000); };
  if(!el){ say('Chưa có hình để tải.',true); return; }
  const stamp=new Date().toISOString().slice(0,10), base='ToanPad - '+t.name+' '+stamp;
  if(fmt==='svg'){ const s=svgClone(el); saveBlob(new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n'+s.xml],{type:'image/svg+xml'}),base+'.svg'); say('Đã tạo tệp SVG.'); return; }
  const done=c=>c.toBlob(b=>{ if(!b){ say('Không tạo được ảnh.',true); return; } saveBlob(b,base+'.png'); say('Đã tạo ảnh PNG.'); },'image/png');
  if(t.svg) svgCanvas(el,2).then(o=>done(o.canvas)).catch(e=>say(e.message,true));
  else done(t.own?el:flatCanvas(el));
}
DLT.forEach(t=>{
  const anchor=$(t.at); if(!anchor) return; const after=t.at==='#barlab'?anchor:(anchor.closest('.sheet')||anchor);
  const row=document.createElement('div'); row.className='dlrow';
  row.innerHTML='<button type="button" class="btn" data-dlf="png" title="Tải hình về máy dạng ảnh PNG">Tải hình PNG</button>'+(t.svg?'<button type="button" class="btn" data-dlf="svg" title="Tải hình về máy dạng SVG (phóng to không vỡ nét)">Tải SVG</button>':'')+'<span class="hint" aria-live="polite"></span>';
  const msg=row.querySelector('.hint');
  row.addEventListener('click',e=>{ const b=e.target.closest('[data-dlf]'); if(b) try{ doDownload(t,b.dataset.dlf,msg); }catch(er){ msg.textContent=er.message; } });
  after.parentNode.insertBefore(row,after.nextSibling);
});
window.TPDownload=(tab,fmt)=>{ const t=DLT.find(x=>x.tab===tab); if(t) doDownload(t,fmt||'png',document.createElement('span')); };

if(window.parent!==window){
  const nav=$('nav.tabs');
  if(nav){
    const b=document.createElement('button'); b.type='button'; b.className='tp-send-nm'; b.id='tpSendNM';
    b.textContent='Gửi sang NoteMath'; b.title='Chèn hình đang xem vào trang NoteMath đang mở';
    b.style.cssText='margin-left:auto;border:1px solid currentColor;border-radius:8px;background:none;color:inherit;font:inherit;font-size:13px;padding:4px 10px;cursor:pointer;white-space:nowrap';
    b.addEventListener('click',()=>{ tpSnapshot().then(r=>{ window.parent.postMessage(Object.assign({ notemath:'image' },r),'*'); b.textContent='Đã gửi'; setTimeout(()=>{ b.textContent='Gửi sang NoteMath'; },1500); })
      .catch(e=>{ b.textContent=e.message; setTimeout(()=>{ b.textContent='Gửi sang NoteMath'; },2500); }); });
    nav.appendChild(b);
  }
  window.TPSnapshot=tpSnapshot;
}
})();
