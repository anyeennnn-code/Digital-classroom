/* ===== ToánPad: khung nhúng toanpad.html, nhận lệnh từ các module khác qua toToanPad() ===== */
(function(){
let ready=false; const queue=[];
const lang=()=>window.I18N&&I18N.lang?I18N.lang():'vi';
function load(){ const f=$('#tpFrame'); if(!f) return null; if(!f.getAttribute('src')){ f.addEventListener('load',()=>{ f.contentWindow.postMessage({ toanpad:'lang', lang:lang() },'*'); if(window.THEME) f.contentWindow.postMessage({ toanpad:'theme', theme:THEME.get() },'*'); setTimeout(()=>{ ready=true; while(queue.length) f.contentWindow.postMessage(queue.shift(),'*'); },400); }); f.setAttribute('src',TPSRC); } return f; }
function send(msg){ location.hash='toan'; const f=load(); if(!f) return; if(ready) f.contentWindow.postMessage(msg,'*'); else queue.push(msg); }
/* Khung ToánPad vừa đúng phần còn lại của màn hình: trang ngoài không cuộn, thanh thẻ của ToánPad luôn ở đầu, chỉ nội dung bên trong cuộn */
function fitFrame(){ const v=$('#v-toan'), f=$('#tpFrame'); if(!v||v.hidden||!f) return;
  const se=document.scrollingElement||document.documentElement; se.scrollTop=0;
  const top=f.getBoundingClientRect().top; let h=Math.max(380,Math.floor(innerHeight-top-(PHS_FLAGS.giao_dien_moi?0:14))); f.style.height=h+'px';
  const over=se.scrollHeight-innerHeight; if(over>0){ h=Math.max(380,h-over-1); f.style.height=h+'px'; } }
ONSHOW.toan=()=>{ load(); requestAnimationFrame(fitFrame); setTimeout(fitFrame,250); };
window.addEventListener('resize',()=>fitFrame());
/* ToánPad đổi ngôn ngữ theo trang chính */
if(window.I18N&&I18N.on) I18N.on(l=>{ const f=$('#tpFrame'); if(f&&f.contentWindow&&f.getAttribute('src')) f.contentWindow.postMessage({ toanpad:'lang', lang:l },'*'); });
window.TOANPAD={send:send};
/* ToánPad nhờ trang chính lưu tệp (nút "Tải hình PNG / SVG"): trên claude.ai dùng khả năng downloads của trang, nơi khác tải bình thường */
const ascii=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^\x20-\x7e]/g,'').replace(/[\\/:*?"<>|]+/g,'_').trim()||'ToanPad';
function saveFile(blob,name){ name=ascii(name);
  cap('downloads').then(dl=>{
    if(dl) return dl.save({ filename:name, data:blob }).catch(er=>{ if(!er||er.code!=='declined') toast(er&&er.code==='rate_limited'?'Đang có một hộp thoại lưu tệp, hãy thử lại sau giây lát.':'Không lưu được tệp: '+((er&&er.message)||er)); });
    const u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); }); }
window.addEventListener('message',e=>{ const d=e.data, f=[...document.querySelectorAll('#tpFrame,iframe[data-toanpad]')].find(x=>x.contentWindow===e.source);   // cả khung ToánPad mở bên cạnh NoteMath
  if(!f||!d) return;
  if(d.toanpad==='download'&&d.blob instanceof Blob){ saveFile(d.blob,d.name||'ToanPad.png'); return; }
  /* ToánPad gửi hình sang NoteMath (nút "Gửi sang NoteMath" trong ToánPad): chèn vào trang NoteMath đang mở, kèm nguồn để mở lại */
  if(d.notemath!=='image') return;
  if(!window.NOTEMATH){ toast('Chưa có phân hệ NoteMath để chèn hình.'); return; }
  window.NOTEMATH.insertImage(String(d.dataURL),{ w:+d.w||0, h:+d.h||0, source:d.source||{ app:'toanpad' } }); });
})();
