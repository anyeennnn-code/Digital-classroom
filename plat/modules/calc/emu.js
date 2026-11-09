/* ===== Giả lập máy tính: chọn model, nạp bản giả lập trong khung riêng =====
   Chỉ nạp khung khi mở phân hệ (hoặc khung bên cạnh của NoteMath) lần đầu; đổi model thì nạp lại.
   Model chọn lưu ở store 'calc.model'. */
(function(){
const M=window.EMU_MODELS||[], sel=$('#emuModel'), fr=$('#emuFrame');
const cur=()=>M.find(m=>m.k===sel.value)||M[0];
sel.innerHTML=M.map(m=>'<option value="'+esc(m.k)+'">'+esc(m.n)+'</option>').join('');
const saved=store.get('calc.model',''); if(M.some(m=>m.k===saved)) sel.value=saved;
function info(){ const m=cur(); $('#emuInfo').hidden=!m; $('#emuSrc').textContent=m?m.nguon:''; }
function load(){ const m=cur(); $('#emuNone').hidden=!!m; fr.hidden=!m; if(!m) return;
  if(fr.dataset.k===m.k) return; fr.dataset.k=m.k; fr.title=m.n; fr.src=m.src; info(); }
sel.addEventListener('change',()=>{ store.set('calc.model',sel.value); load(); });
info();
ONSHOW['may-tinh']=()=>{ try{ load(); }catch(e){ PHS.err('calc',e,'nạp bản giả lập'); } };
window.CALC_EMU={ models:M, current:()=>cur()&&cur().k, select:k=>{ if(M.some(m=>m.k===k)){ sel.value=k; store.set('calc.model',k); load(); } } };
})();
