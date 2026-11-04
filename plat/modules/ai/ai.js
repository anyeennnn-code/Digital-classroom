/* ===== AI hướng dẫn, kiểm tra lỗi (dùng khả năng hỏi Claude của trang) ===== */
(function(){
const A={sample:null,ready:false,imgOK:false,mode:'check',chat:[],busy:false,ctrl:null,img:null};
const BASE='Bạn là trợ giảng Toán, Vật lý, Hóa học, Sinh học cho học sinh Việt Nam theo chương trình GDPT 2018. Viết tiếng Việt, xưng "thầy/cô" hoặc trung tính, gọi học sinh là "em". '
 +'Trình bày ký hiệu theo sách giáo khoa Việt Nam: dấu phẩy thập phân (2,5), dấu chấm phẩy trong tọa độ và khoảng (A(1 ; 2), (0 ; 3)), tập nghiệm S = {…}, Δ, √, ², ³, π, ≤, ≥, ≠. '
 +'Không dùng LaTeX hay ký hiệu $; chỉ dùng văn bản thường và ký tự Unicode. Câu ngắn, rõ ràng.';
function md(s){ let h=esc(s); h=h.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|\n)#{1,4}\s*(.+)/g,'$1<b>$2</b>'); const lines=h.split('\n'); let out='', inL=false;
  lines.forEach(l=>{ const m=l.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)/); if(m){ if(!inL){ out+='<ul>'; inL=true; } out+='<li>'+m[1]+'</li>'; } else { if(inL){ out+='</ul>'; inL=false; } out+=l.trim()?'<p>'+l+'</p>':''; } }); if(inL) out+='</ul>'; return out; }
function errText(e){ const c=e&&e.code; return c==='not_granted'?'Trang chưa được phép dùng AI. Hãy cho phép khi trình duyệt hỏi, hoặc mở lại trang.':c==='rate_limited'?'AI đang nhận quá nhiều yêu cầu. Em đợi khoảng một phút rồi thử lại.':c==='prompt_too_large'?'Nội dung quá dài. Hãy rút gọn đề bài hoặc lời giải.':c==='image_rejected'||c==='images_unavailable'?'Không đọc được ảnh này. Hãy chụp rõ hơn hoặc gõ lời giải.':c==='cancelled'?'Đã dừng.':c==='refused'?'AI từ chối trả lời yêu cầu này.':'AI chưa trả lời được ('+(e&&e.message?e.message:'lỗi không rõ')+'). Em thử lại sau.'; }
function busy(on){ A.busy=on; $$('#v-ai [data-ai-go]').forEach(b=>{ b.disabled=on; }); $('#aiStop').hidden=!on; }
/* ----- kiểm tra lời giải ----- */
async function check(){ const de=$('#aiDe').value.trim(), giai=$('#aiGiai').value.trim(), out=$('#aiOut');
  if(!de){ out.innerHTML='<p class="msg bad">Nhập đề bài trước.</p>'; return; } if(!giai&&!A.img){ out.innerHTML='<p class="msg bad">Nhập lời giải của em hoặc tải ảnh bài làm lên.</p>'; return; }
  if(!A.sample){ out.innerHTML=offline(); return; }
  const showAns=$('#aiAns').checked, subj=$('#aiSubj').value;
  const prompt=BASE+'\n\nNhiệm vụ: kiểm tra lời giải của học sinh, chỉ ra chính xác bước sai đầu tiên và vì sao sai. '+(showAns?'Được phép đưa ra đáp số đúng.':'KHÔNG đưa ra đáp số cuối cùng và không giải hộ; chỉ gợi ý để em tự sửa.')
   +'\nMôn: '+subj+'\nĐề bài:\n'+de+'\n\nLời giải của học sinh'+(A.img?' (có kèm ảnh bài làm)':'')+':\n'+(giai||'(xem ảnh)')
   +'\n\nTrả về đúng một đối tượng JSON, không kèm chữ nào khác, theo mẫu:\n{"ket_luan":"dung"|"sai"|"chua_xong","tom_tat":"một câu nhận xét chung","cac_buoc":[{"noi_dung":"trích bước của học sinh","danh_gia":"dung"|"sai"|"luu_y","nhan_xet":"vì sao"}],"loi_chinh":"lỗi quan trọng nhất, rỗng nếu không có","goi_y":"gợi ý bước tiếp theo để em tự sửa","dap_so":"đáp số đúng nếu được phép, ngược lại để rỗng"}';
  out.innerHTML='<p class="hint">AI đang đọc lời giải…</p>'; busy(true); A.ctrl=new AbortController();
  try{ const opt={modelTier:'default',signal:A.ctrl.signal}; if(A.img) opt.images=[A.img]; const r=await A.sample.json(prompt,opt); renderCheck(r,showAns); }
  catch(e){ out.innerHTML='<p class="msg bad">'+esc(errText(e))+'</p>'; }
  busy(false); }
function renderCheck(r,showAns){ const V={dung:['good','Lời giải đúng'],sai:['bad','Có bước sai'],chua_xong:['warm','Chưa hoàn chỉnh']}[r&&r.ket_luan]||['warm','Đã kiểm tra'];
  const ST={dung:['good','✓','Đúng'],sai:['bad','✗','Sai'],luu_y:['warm','!','Lưu ý']};
  let h='<div class="row"><span class="tag '+V[0]+'">'+V[1]+'</span><span>'+esc(r.tom_tat||'')+'</span></div>';
  if(Array.isArray(r.cac_buoc)&&r.cac_buoc.length) h+='<ol class="aisteps">'+r.cac_buoc.map(b=>{ const s=ST[b.danh_gia]||ST.luu_y; return '<li class="'+s[0]+'"><span class="mk" aria-label="'+s[2]+'">'+s[1]+'</span><div><div class="sc">'+esc(b.noi_dung||'')+'</div>'+(b.nhan_xet?'<div class="hint">'+esc(b.nhan_xet)+'</div>':'')+'</div></li>'; }).join('')+'</ol>';
  if(r.loi_chinh) h+='<div class="callout bad"><b>Lỗi chính</b><p>'+esc(r.loi_chinh)+'</p></div>';
  if(r.goi_y) h+='<div class="callout"><b>Gợi ý để em tự sửa</b><p>'+esc(r.goi_y)+'</p></div>';
  if(showAns&&r.dap_so) h+='<div class="callout good"><b>Đáp số</b><p>'+esc(r.dap_so)+'</p></div>';
  h+='<div class="row"><button class="btn" id="aiFollow">Hỏi tiếp về bài này</button></div>';
  $('#aiOut').innerHTML=h; $('#aiFollow').addEventListener('click',()=>{ A.chat=[{role:'user',content:'Đề bài: '+$('#aiDe').value.trim()+'\nLời giải của em: '+$('#aiGiai').value.trim()},{role:'assistant',content:'Nhận xét: '+(r.tom_tat||'')+(r.loi_chinh?' Lỗi chính: '+r.loi_chinh:'')+(r.goi_y?' Gợi ý: '+r.goi_y:'')}]; setMode('hint'); renderChat(); $('#aiMsg').focus(); }); }
function offline(){ return '<div class="callout"><b>AI chưa sẵn sàng ở cửa sổ này</b><p>Tính năng này dùng AI của Claude và chỉ chạy khi trang được mở trên claude.ai bởi người đã đăng nhập. Các phân hệ khác vẫn dùng bình thường.</p></div>'; }
/* ----- gợi ý từng bước và hỏi đáp ----- */
function renderChat(){ const box=$('#aiChat'); box.innerHTML=A.chat.length?A.chat.map(m=>'<div class="bub '+(m.role==='user'?'me':'ai')+'">'+(m.role==='user'?esc(m.content).replace(/\n/g,'<br>'):md(m.content))+'</div>').join(''):'<div class="empty">'+(A.mode==='hint'?'Gõ đề bài em đang làm. AI sẽ gợi ý từng bước nhỏ và hỏi lại để em tự nghĩ, không giải hộ ngay.':'Hỏi bất kỳ điều gì về Toán, Lý, Hóa, Sinh: khái niệm, công thức, cách làm một dạng bài…')+'</div>'; box.scrollTop=box.scrollHeight; }
async function send(){ const inp=$('#aiMsg'), t=inp.value.trim(); if(!t||A.busy) return; if(!A.sample){ $('#aiChat').innerHTML=offline(); return; }
  A.chat.push({role:'user',content:t}); inp.value=''; A.chat.push({role:'assistant',content:''}); renderChat(); busy(true); A.ctrl=new AbortController();
  const sys=A.mode==='hint'?BASE+'\n\nCách hướng dẫn: không giải hộ. Mỗi lượt chỉ đưa MỘT gợi ý nhỏ (1–3 câu) rồi đặt một câu hỏi để học sinh tự làm bước tiếp theo. Nếu học sinh làm sai, chỉ ra chỗ sai và vì sao. Chỉ nói đáp số khi học sinh đã tự làm ra hoặc xin xem đáp án sau ít nhất ba lượt.':BASE+'\n\nTrả lời ngắn gọn, có ví dụ khi cần.';
  const msgs=A.chat.slice(0,-1).map((m,i)=>i===0?{role:m.role,content:sys+'\n\n---\n'+m.content}:m);
  try{ const r=await A.sample(msgs,{modelTier:'default',cache:false,signal:A.ctrl.signal,onText:u=>{ A.chat[A.chat.length-1].content=u.text; const last=$('#aiChat .bub.ai:last-child'); if(last) last.innerHTML=md(u.text); $('#aiChat').scrollTop=1e9; }}); A.chat[A.chat.length-1].content=r.text; }
  catch(e){ A.chat[A.chat.length-1].content=(e&&e.text?e.text+'\n\n':'')+'('+errText(e)+')'; }
  busy(false); renderChat(); }
function setMode(m){ A.mode=m; $$('#aiMode button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===m))); $('#aiCheck').hidden=m!=='check'; $('#aiTalk').hidden=m==='check'; if(m!=='check'&&!(A.chat.length&&m==='hint'&&A.chat[0].content.startsWith('Đề bài'))) {} renderChat();
  $('#aiTalkT').textContent=m==='hint'?'Gợi ý từng bước':'Hỏi đáp'; $('#aiMsg').placeholder=m==='hint'?'Gõ đề bài hoặc bước em vừa làm…':'Ví dụ: Vì sao chu kì con lắc không phụ thuộc khối lượng?'; }
seg($('#aiMode'),[['check','Kiểm tra lời giải'],['hint','Gợi ý từng bước'],['ask','Hỏi đáp']],'check',k=>{ if(k!==A.mode){ if(!(k==='hint'&&A.mode==='check')) A.chat=[]; } setMode(k); });
$('#aiGo').addEventListener('click',check); $('#aiSend').addEventListener('click',send);
$('#aiMsg').addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); send(); } });
$('#aiStop').addEventListener('click',()=>{ if(A.ctrl) A.ctrl.abort(); });
$('#aiNew').addEventListener('click',()=>{ A.chat=[]; renderChat(); });
$('#aiImg').addEventListener('change',e=>{ const f=e.target.files[0]; A.img=f||null; $('#aiImgN').textContent=f?'Đã chọn: '+f.name:''; });
$('#aiEx').addEventListener('click',()=>{ $('#aiSubj').value='Toán'; $('#aiDe').value='Giải phương trình x² − 5x + 6 = 0.'; $('#aiGiai').value='Δ = b² − 4ac = 25 − 24 = 1\nx₁ = (5 + 1)/2 = 3\nx₂ = (5 − 1)/2 = 1\nVậy S = {1 ; 3}'; $('#aiOut').innerHTML='<p class="hint">Đây là bài làm mẫu có một bước sai. Bấm Kiểm tra để xem AI chỉ ra lỗi.</p>'; });
let started=false;
ONSHOW.ai=async()=>{ if(started) return; started=true; renderChat(); const s=await cap('sample'); A.sample=s; A.ready=true;
  if(s){ try{ const L=await s.limits(); A.imgOK=!!L.images; }catch(e){ A.imgOK=false; } $('#aiImgRow').hidden=!A.imgOK; $('#aiState').innerHTML='<span class="tag good">AI sẵn sàng</span>'; }
  else $('#aiState').innerHTML='<span class="tag warm">AI chỉ chạy trên claude.ai</span>'; };
/* các phân hệ khác gọi vào đây */
window.AI={
  /* ảnh bài làm (Blob, vd. trang NoteMath) → kiểm tra lời giải; opt.de: đề bài / ghi chú */
  checkImage(blob,opt){ location.hash='ai'; setTimeout(()=>{ $('#aiMode [data-k="check"]').click(); A.img=blob; $('#aiImgN').textContent='Đã nhận ảnh trang NoteMath'; $('#aiDe').value=(opt&&opt.de)||''; $('#aiGiai').value='';
    if(!A.imgOK&&A.sample) $('#aiOut').innerHTML='<p class="msg bad">AI ở trang này chưa xem được ảnh. Hãy gõ lời giải vào ô bên trái.</p>'; else check(); },300); },
  explain(de,giai){ location.hash='ai'; setTimeout(()=>{ $('#aiMode [data-k="check"]').click(); $('#aiDe').value=de; $('#aiGiai').value=giai; $('#aiAns').checked=true; check(); },300); } };
$('#aiEx').click();
})();
