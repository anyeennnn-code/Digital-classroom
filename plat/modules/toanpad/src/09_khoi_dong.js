/* ---------- Khởi động ---------- */
const map={'tinh-toan':'cas','do-thi':'graph','hinh-hoc':'geo','hinh-khong-gian':'solid','truc-so':'nl','day-so':'seq','thong-ke':'stat'};
show(map[(location.hash||'').slice(1)]||'cas');

/* ---------- Gửi hình đang xem sang NoteMath (chỉ khi ToánPad chạy trong Phòng Học Số) ----------
   Chụp bảng vẽ của thẻ đang mở (canvas, hoặc SVG của JSXGraph) thành ảnh PNG, kèm "nguồn" để NoteMath mở lại đúng thẻ, đúng hàm số. */
function tpSnapshot(){
  const pane=$$('.pane').find(p=>!p.hidden); if(!pane) return Promise.reject(new Error('Chưa mở thẻ nào'));
  const tab=pane.id.replace('pane-','');
  const src={ app:'toanpad', tab:tab };
  if(tab==='graph') src.exprs=$$('#flist input[type=text]').map(i=>i.value.trim()).filter(Boolean);
  const vis=el=>{ const r=el.getBoundingClientRect(); return r.width>80&&r.height>60; };
  const cv=Array.from(pane.querySelectorAll('canvas')).filter(vis).sort((a,b)=>b.width*b.height-a.width*a.height)[0];
  if(cv){ const r=cv.getBoundingClientRect(); return Promise.resolve({ dataURL:cv.toDataURL('image/png'), w:r.width, h:r.height, source:src }); }
  const svg=Array.from(pane.querySelectorAll('svg')).filter(vis).sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
  if(!svg) return Promise.reject(new Error('Thẻ này chưa có hình để gửi'));
  const r=svg.getBoundingClientRect(), xml=new XMLSerializer().serializeToString(svg);
  return new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=Math.round(r.width*2); c.height=Math.round(r.height*2); const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(im,0,0,c.width,c.height); try{ res({ dataURL:c.toDataURL('image/png'), w:r.width, h:r.height, source:src }); }catch(e){ rej(e); } };
    im.onerror=()=>rej(new Error('Không chụp được hình')); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml.includes('xmlns=')?xml:xml.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"')); });
}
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
