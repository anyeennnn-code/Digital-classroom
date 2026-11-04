/* ===== ToánPad: khung nhúng toanpad.html, nhận lệnh từ các module khác qua toToanPad() ===== */
(function(){
let ready=false; const queue=[];
function load(){ const f=$('#tpFrame'); if(!f) return null; if(!f.getAttribute('src')){ f.addEventListener('load',()=>{ setTimeout(()=>{ ready=true; while(queue.length) f.contentWindow.postMessage(queue.shift(),'*'); },400); }); f.setAttribute('src','toanpad.html'); } return f; }
function send(msg){ location.hash='toan'; const f=load(); if(!f) return; if(ready) f.contentWindow.postMessage(msg,'*'); else queue.push(msg); }
ONSHOW.toan=load;
window.TOANPAD={send:send};
/* ToánPad gửi hình sang NoteMath (nút "Gửi sang NoteMath" trong ToánPad): chèn vào trang NoteMath đang mở, kèm nguồn để mở lại */
window.addEventListener('message',e=>{ const f=$('#tpFrame'), d=e.data;
  if(!f||e.source!==f.contentWindow||!d||d.notemath!=='image') return;
  if(!window.NOTEMATH){ toast('Chưa có phân hệ NoteMath để chèn hình.'); return; }
  window.NOTEMATH.insertImage(String(d.dataURL),{ w:+d.w||0, h:+d.h||0, source:d.source||{ app:'toanpad' } }); });
})();
