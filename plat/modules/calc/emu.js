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
sel.addEventListener('change',()=>{ store.set('calc.model',sel.value); if(window.CALC_EMU) CALC_EMU.closeFix(); load(); });
info();
if(window.GX){ const lb=$('#v-may-tinh .emubar label'); if(lb) lb.textContent='Model máy tính'; GX.auto('#v-may-tinh .emubar'); } /* giao diện mới */
ONSHOW['may-tinh']=()=>{ try{ load(); }catch(e){ PHS.err('calc',e,'nạp bản giả lập'); } };
/* ---- Gửi sang ToánPad: hỏi cổng xuất dữ liệu của bản giả lập (bridge.js, {bitex:'export'}), đổi bằng EMU_LINK.plan rồi gửi lệnh ToánPad ---- */
const MSG={ port:'Chưa đọc được số liệu từ bản giả lập: cổng xuất dữ liệu của BITEX chưa mở cho địa chỉ của trang này.', empty:'Trên máy chưa có số liệu để gửi: hãy tính, sinh bảng giá trị, nhập số liệu thống kê hoặc hệ số phương trình, bất phương trình trước.',
  mode:'Chế độ đang mở chưa gửi được sang ToánPad. Hãy dùng Tính toán, Bảng giá trị, Thống kê, Phương trình hoặc Bất phương trình.', format:'Bản giả lập trả số liệu ở định dạng chưa đọc được.',
  ok:'Đã gửi sang ToánPad.', expr:'Đã gửi số liệu sang ToánPad; biểu thức có thành phần ToánPad chưa đọc được nên không vẽ lại đường.', noTp:'Chưa có phân hệ ToánPad để nhận số liệu.',
  dim:'Hệ phương trình 4 ẩn không vẽ được. ToánPad vẽ đa thức, hệ 2 ẩn (hai đường thẳng) và hệ 3 ẩn (ba mặt phẳng).',
  unsolved:'Đã gửi đồ thị sang ToánPad. Bấm = trên máy để giải rồi gửi lại thì có thêm điểm nghiệm.',
  eqport:'Bản giả lập hiện tại chưa xuất dữ liệu Phương trình, Bất phương trình. Cần bản cập nhật cổng xuất dữ liệu của BITEX.',
  msg:'Đã gửi sang ToánPad; hệ vô nghiệm hoặc vô số nghiệm nên không có giao điểm.',
  error:'Máy đang báo lỗi nên chưa có kết quả để gửi. Chọn “Cách sửa lỗi thao tác” để xem cách sửa.',
  solve:'Máy đang ở SOLVE hoặc đang nhập giá trị cho CALC: cổng của bản giả lập chưa xuất được phương trình và nghiệm của SOLVE. Hãy giải bằng chế độ Phương trình rồi gửi, hoặc dùng solve(…) trong ToánPad.',
  calc:'Đã gửi biểu thức và giá trị đang hiện trên máy sang ToánPad.',
  home:'Máy đang ở màn hình chọn ứng dụng. Hãy mở Ptính thường, Bảng giá trị, Thống kê, Ptrình hoặc Bất Ptrình, nhập số liệu rồi gửi lại.' };
let seq=0;
function ask(f){ f=f||fr; return new Promise(res=>{ const w=f.contentWindow; if(!w||!f.getAttribute('src')){ res(null); return; } const id='e'+(++seq)+'.'+Date.now();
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
    p.msgs.forEach(m=>{ if(m.toanpad==='stat') m.src='máy tính '+cur().n; });
    if(!deliver(p.msgs)){ toast(I18N.t(MSG.noTp)); return; }
    toast(I18N.t(MSG[p.note]||MSG.ok)); }
  catch(e){ PHS.err('calc',e,'gửi sang ToánPad'); toast(I18N.t(MSG.format)); }
  finally{ b.disabled=false; } }
$('#emuSend').addEventListener('click',send);
/* ---- Cách sửa lỗi thao tác: đọc lỗi qua cổng xuất (data.error), giải thích bằng EMU_FIX, tô sáng phím cần bấm (lệnh highlight) ---- */
const box=$('#emuFix');
function hl(keys,f){ try{ const w=(f||fr).contentWindow; if(w) w.postMessage({ bitex:'highlight', id:'h'+Date.now(), keys:keys||[] },'*'); }catch(e){} }
function closeFix(){ box.hidden=true; box.innerHTML=''; hl([]); }
function showFix(r,keep){
  box.classList.toggle('ok',!r); box.hidden=false;
  if(!r){ box.innerHTML='<div class="fx-h"><h3>'+esc(I18N.t('Máy không báo lỗi'))+'</h3><button type="button" class="btn sm" data-fx="close">'+esc(I18N.t('Đóng'))+'</button></div><p class="fx-note">'+esc(I18N.t('Nút này dùng khi máy hiện thông báo lỗi (Math ERROR, Syntax ERROR…) sau khi bấm =. Hãy bấm nút ngay khi máy đang hiện thông báo lỗi.'))+'</p>'; return; }
  box.innerHTML='<div class="fx-h"><h3><span class="fx-err">'+esc(r.error)+'</span>'+esc(r.title)+'</h3>'
    +(r.keys.length?'<button type="button" class="btn sm" data-fx="again">'+esc(I18N.t('Tô sáng lại phím'))+'</button>':'')+'<button type="button" class="btn sm" data-fx="close">'+esc(I18N.t('Đóng'))+'</button></div>'
    +'<h4>'+esc(I18N.t('Nguyên nhân'))+'</h4><ul>'+r.cause.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul>'
    +'<h4>'+esc(I18N.t('Cách khắc phục'))+'</h4><ol>'+r.steps.map(st=>'<li'+(st.keys&&st.keys.length?' class="fx-key"':'')+'>'+esc(st.text)+'</li>').join('')+'</ol>'
    +(r.keys.length?'<p class="fx-note">'+esc(I18N.t(r.hand?'Phím sáng trên máy đưa bạn tới chỗ cần sửa. Hết phím sáng thì tự làm các bước còn lại: sửa xong mới bấm phím tính.':'Các phím cần bấm được tô sáng lần lượt trên máy: bấm đúng phím đang sáng thì phím kế tiếp sáng lên.'))+'</p>':'');
  if(!keep) hl(r.keys); }
box.addEventListener('click',e=>{ const b=e.target.closest('[data-fx]'); if(!b) return; if(b.dataset.fx==='close') closeFix(); else if(b.dataset.fx==='again'&&box._r) hl(box._r.keys); });
/* ngôn ngữ đang hiện trên máy (fx-880BTG PLUS ghi vào <html lang>); khung khác nguồn thì không đọc được, coi như tiếng Việt – mặc định của máy */
function lcdLang(){ try{ return fr.contentDocument.documentElement.lang==='en'?'en':'vi'; }catch(e){ return 'vi'; } }
const explain=d=>window.EMU_FIX?EMU_FIX.explain(d,{ t:s=>I18N.t(s), lcd:lcdLang() }):{ ok:false, why:'format' };
/* đổi ngôn ngữ trang khi khung đang mở: viết lại lời hướng dẫn, giữ nguyên phím đang sáng */
I18N.on(()=>{ if(box.hidden||!box._d) return; const x=explain(box._d); if(x.ok){ box._r=x; showFix(x,true); } });
async function fix(){ const b=$('#emuFixBtn'); b.disabled=true;
  try{ const r=await ask();
    if(!r){ toast(I18N.t(MSG.port)+' '+I18N.t('Địa chỉ trang')+': '+location.origin); return; }
    if(!r.ok){ toast(I18N.t(MSG.format)); return; }
    const x=explain(r.data); box._d=x.ok?r.data:null;
    if(!x.ok&&x.why==='noerror'){ box._r=null; showFix(null); hl([]); return; }
    if(!x.ok){ toast(I18N.t(MSG.format)); return; }
    box._r=x; showFix(x); }
  catch(e){ PHS.err('calc',e,'cách sửa lỗi'); toast(I18N.t(MSG.format)); }
  finally{ b.disabled=false; } }
$('#emuFixBtn').addEventListener('click',fix);
/* nhiệm vụ máy tính (task.js): CALC_EMU.task(nhiệm vụ, {from, label, host}); ask(khung), hl(phím, khung) dùng được cho khung bên phải (side.js) */
window.CALC_EMU={ send:send, ask:ask, hl:hl, fix:fix, closeFix:closeFix, task:(t,o)=>window.CALC_TASKUI?CALC_TASKUI.task(t,o):false, taskClose:()=>{ if(window.CALC_TASKUI) CALC_TASKUI.close(); }, models:M, current:()=>cur()&&cur().k, select:k=>{ if(M.some(m=>m.k===k)){ sel.value=k; if(window.GX) GX.mark(sel); store.set('calc.model',k); if(window.CALC_EMU) closeFix(); load(); } } };
})();
