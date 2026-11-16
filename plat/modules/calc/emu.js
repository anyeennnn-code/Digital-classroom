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
/* ---- Gửi sang ToánPad: hỏi cổng xuất dữ liệu của bản giả lập (bridge.js, {bitex:'export'}), đổi bằng EMU_LINK.plan rồi gửi lệnh ToánPad ---- */
const MSG={ port:'Chưa đọc được số liệu từ bản giả lập: cổng xuất dữ liệu của BITEX chưa mở cho địa chỉ của trang này.', empty:'Trên máy chưa có số liệu để gửi: hãy tính, sinh bảng giá trị, nhập số liệu thống kê hoặc hệ số phương trình, bất phương trình trước.',
  mode:'Chế độ đang mở chưa gửi được sang ToánPad. Hãy dùng Tính toán, Bảng giá trị, Thống kê, Phương trình hoặc Bất phương trình.', format:'Bản giả lập trả số liệu ở định dạng chưa đọc được.',
  ok:'Đã gửi sang ToánPad.', expr:'Đã gửi số liệu sang ToánPad; biểu thức có thành phần ToánPad chưa đọc được nên không vẽ lại đường.', noTp:'Chưa có phân hệ ToánPad để nhận số liệu.',
  dim:'Hệ phương trình 4 ẩn không vẽ được. ToánPad vẽ đa thức, hệ 2 ẩn (hai đường thẳng) và hệ 3 ẩn (ba mặt phẳng).',
  unsolved:'Đã gửi đồ thị sang ToánPad. Bấm = trên máy để giải rồi gửi lại thì có thêm điểm nghiệm.',
  eqport:'Bản giả lập hiện tại chưa xuất dữ liệu Phương trình, Bất phương trình. Cần bản cập nhật cổng xuất dữ liệu của BITEX.',
  msg:'Đã gửi sang ToánPad; hệ vô nghiệm hoặc vô số nghiệm nên không có giao điểm.' };
let seq=0;
function ask(){ return new Promise(res=>{ const w=fr.contentWindow; if(!w||!fr.getAttribute('src')){ res(null); return; } const id='e'+(++seq)+'.'+Date.now();
  const on=e=>{ const d=e.data; if(e.source!==w||!d||d.bitex!=='export'||d.id!==id) return; clearTimeout(t); removeEventListener('message',on); res(d); };
  const t=setTimeout(()=>{ removeEventListener('message',on); res(null); },1500);
  addEventListener('message',on); try{ w.postMessage({ bitex:'export', id:id },'*'); }catch(e){ clearTimeout(t); removeEventListener('message',on); res(null); } }); }
/* trong khung bên cạnh của NoteMath: đổi khung sang ToánPad và gửi vào khung đó; ngoài ra mở phân hệ ToánPad */
function deliver(msgs){
  const dock=window.NOTEMATH&&NOTEMATH.dock&&fr.closest('#nmDockCalc');
  if(dock){ NOTEMATH.dock.show('toan'); const f=document.getElementById('nmTpFrame'); if(!f) return false;
    const post=()=>setTimeout(()=>msgs.forEach(m=>f.contentWindow.postMessage(m,'*')),120);
    let doc=null; try{ doc=f.contentDocument; }catch(e){}
    if(f.getAttribute('src')&&doc&&doc.readyState==='complete'&&doc.getElementById('t-graph')) post(); else f.addEventListener('load',post,{once:true}); return true; }
  if(!window.TOANPAD){ return false; } msgs.forEach(m=>TOANPAD.send(m)); return true; }
async function send(){ const b=$('#emuSend'); b.disabled=true;
  try{ const r=await ask();
    if(!r){ toast(I18N.t(MSG.port)+' '+I18N.t('Địa chỉ trang')+': '+location.origin); return; } /* bridge.js chỉ trả lời origin khai báo lúc đóng gói (BITEX_EXPORT_ORIGINS, tools/emu_sync.py) */
    if(!r.ok){ toast(I18N.t(MSG.format)); return; }
    const p=window.EMU_LINK?EMU_LINK.plan(r.data):{ ok:false, why:'format' };
    if(!p.ok){ toast(I18N.t(MSG[p.why]||MSG.format)); return; }
    if(!deliver(p.msgs)){ toast(I18N.t(MSG.noTp)); return; }
    toast(I18N.t(MSG[p.note]||MSG.ok)); }
  catch(e){ PHS.err('calc',e,'gửi sang ToánPad'); toast(I18N.t(MSG.format)); }
  finally{ b.disabled=false; } }
$('#emuSend').addEventListener('click',send);
window.CALC_EMU={ send:send, ask:ask,  models:M, current:()=>cur()&&cur().k, select:k=>{ if(M.some(m=>m.k===k)){ sel.value=k; store.set('calc.model',k); load(); } } };
})();
