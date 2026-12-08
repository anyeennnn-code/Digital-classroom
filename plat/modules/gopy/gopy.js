/* ===== Góp ý và đánh giá (docs/gop-y/SPEC-GOP-Y.md): nút Góp ý ở chân thanh phân hệ, hộp một phiếu nhiều phân hệ (phương án A),
   thẻ Góp ý của tôi, hàng đợi ngoại tuyến, lời mời góp ý chủ động sau 3 lần mở trang.
   Cấu hình: window.PHS_CONFIG.feedback = {endpoint, enabled, privacyUrl, inviteDelayMs}. Không có cấu hình mà trang mở từ file:// hoặc trên claude.ai
   thì coi là chưa thiết lập nơi nhận: góp ý chỉ lưu trên máy. window.GOPY = {open(view?), flush(force?), pending(), close()} ===== */
(function(){
const G=window.GOPY_LOGIC;
/* chữ của module: bản dịch riêng window.GOPY_EN (en.js) trước, không có thì I18N chung; hộp, nút, lời mời đều data-noi18n nên không bị dịch hai lần */
const T=(s,v)=>{ let r=s; if(window.I18N&&I18N.lang()==='en'){ const L=window.GOPY_EN||{}; r=L[s]!=null?L[s]:I18N.t(s); }
  return v?String(r).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):r; };
const NAMES={notemath:'NoteMath','soan-de':'Soạn đề','mo-phong':'Mô phỏng','phan-tu':'Cấu trúc phân tử','thi-nghiem':'Thí nghiệm ảo',stem:'Thí nghiệm STEM',toan:'ToánPad',video:'Video, bài mẫu','may-tinh':'Giả lập máy tính',khac:'Chung / Khác'};
const ROLE_L={gv:'Giáo viên',hs:'Học sinh'};
const TYPE_L={loi:'Báo lỗi','de-xuat':'Đề xuất tính năng','noi-dung':'Nội dung chưa đúng',khen:'Khen ngợi'};
const STAR_L=['','Rất chưa hài lòng','Chưa hài lòng','Bình thường','Hài lòng','Rất hài lòng'];
const HINT={loi:'Bạn đã làm gì, điều gì xảy ra, bạn mong đợi điều gì?','noi-dung':'Chỗ nào chưa đúng (bài, mục, câu) và nên sửa thế nào?','de-xuat':'Bạn muốn có thêm gì, dùng vào việc gì?',khen:'Điều gì bạn thấy hữu ích?','':'Không ghi họ tên, số điện thoại hay thông tin cá nhân.'};
const MSG={role:'Vui lòng chọn đối tượng.',grade:'Vui lòng chọn khối lớp.',view:'Vui lòng chọn phân hệ.',stars:'Vui lòng chọn mức hài lòng.',type:'Vui lòng chọn loại góp ý.',text:'Nhận xét không được dài quá 1000 ký tự.'};
const ICON='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M12 7.6l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/></svg>';

/* ----- cấu hình, lưu trữ ----- */
function conf(){ const c=window.PHS_CONFIG&&window.PHS_CONFIG.feedback; return c&&typeof c==='object'?c:null; }
function target(){ const c=conf(); if(c&&c.enabled===false) return null;
  if(!c&&(location.protocol==='file:'||window.claude)) return null;
  return { endpoint:(c&&c.endpoint)||'/api/feedback', privacy:(c&&c.privacyUrl)||'' }; }
const appVersion=()=>String((window.PHS_CONFIG&&window.PHS_CONFIG.version)||window.PHS_VERSION||'');
const lsOK=(function(){ try{ localStorage.setItem('phs.fb.__t','1'); localStorage.removeItem('phs.fb.__t'); return true; }catch(e){ return false; } })();
const S={ role:store.get('fb.role',''), grade:store.get('fb.grade',''), draft:store.get('fb.draft',null), batches:store.get('fb.batches',[]),
  device:store.get('fb.device','') };
if(!Array.isArray(S.batches)) S.batches=[];
if(!S.device){ S.device=G.uuid(); store.set('fb.device',S.device); }
if(S.draft&&!(S.draft.items&&S.draft.items.length)) S.draft=null;
const saveDraft=()=>store.set('fb.draft',S.draft), saveBatches=()=>store.set('fb.batches',S.batches);
function addBatch(b){ S.batches.push(b); S.batches=G.capBatches(S.batches); saveBatches(); }
function newItem(view){ return {view:view||'', stars:0, type:'', text:''}; }
function ensureDraft(view){ if(!S.draft) S.draft={items:[newItem(G.viewOf(view||curView))], open:0}; if(!(S.draft.open>=0&&S.draft.open<S.draft.items.length)) S.draft.open=0; }

/* ----- trạng thái giao diện ----- */
let closeTk=0, dlg=null, btn=null, tab='send', errs=[], sending=false, lockUntil=0, lockTimer=0, status={t:'',k:''}, confirmClear=false, flushing=false;
const errOf=(f,i)=>errs.find(e=>e.f===f&&(i==null||e.i===i));
const clearErr=(f,i)=>{ errs=errs.filter(e=>!(e.f===f&&(i==null||e.i===i))); };

/* ----- nút ở chân thanh phân hệ ----- */
function mountButton(){ const foot=$('#rail .rfoot'); if(!foot||$('#fbBtn')) return;
  btn=document.createElement('button'); btn.type='button'; btn.className='rset fb-btn'; btn.id='fbBtn'; btn.setAttribute('data-noi18n','');
  btn.setAttribute('aria-haspopup','dialog'); btn.setAttribute('aria-controls','fbDlg');
  btn.innerHTML=ICON+'<span class="fb-bt"></span><span class="fb-new" aria-hidden="true" hidden></span><span class="fb-dot" hidden></span>';
  btn.addEventListener('click',PHS.guard('gopy',()=>{ if(window.SHELL&&SHELL.menu) try{ SHELL.menu(false); }catch(e){} open(); },'mở hộp góp ý'));
  foot.insertBefore(btn,foot.querySelector('#setBtn')||null); paintButton(); }
function paintButton(){ if(!btn) return; $('.fb-bt',btn).textContent=T('Góp ý'); const n=G.pendingItems(S.batches), dot=$('.fb-dot',btn);
  dot.hidden=!n; btn.title=n?T('Còn {n} góp ý chưa gửi',{n:n}):T('Góp ý, đánh giá BITEX EduHub');
  /* nhãn “Mới” + viền sáng 2 lần: đến khi người dùng mở hộp góp ý lần đầu (store fb.seen) */
  const nw=!seen()&&!n, nb=$('.fb-new',btn); nb.textContent=T('Mới'); nb.hidden=!nw; btn.classList.toggle('is-new',nw); }
function seen(){ try{ return !!store.get('fb.seen',0); }catch(e){ return true; } }

/* ----- hộp góp ý ----- */
function radios(name,list,cur,label,fk,extra){ const any=list.some(x=>x[0]===cur);
  return '<div class="fb-chips" role="radiogroup" aria-labelledby="'+label+'"'+(extra||'')+'>'+list.map((x,j)=>{ const on=x[0]===cur;
    return '<button type="button" role="radio" class="fb-chip" aria-checked="'+on+'" tabindex="'+(on||(!any&&j===0)?0:-1)+'" data-'+name+'="'+esc(x[0])+'" data-fk="'+fk+'-'+esc(x[0])+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'; }
const errLine=(e,id)=>e?'<p class="fb-err" id="'+id+'">'+esc(T(MSG[e.f]))+'</p>':'';
const starStr=n=>n?'★'.repeat(n)+'☆'.repeat(5-n):'';

function itemOpen(it,i){ const used=S.draft.items.filter((x,j)=>j!==i).map(x=>x.view), opts=G.VIEWS.filter(v=>used.indexOf(v)<0);
  const eV=errOf('view',i), eS=errOf('stars',i), eT=errOf('type',i), eX=errOf('text',i), id='fbI'+i;
  let h='<section class="fb-item open" data-i="'+i+'"><div class="fb-ih"><b>'+esc(T('Mục {n}',{n:i+1}))+'</b>';
  if(S.draft.items.length>1) h+='<button type="button" class="fb-x" data-del="'+i+'" aria-label="'+esc(T('Xóa mục {name}',{name:it.view?T(NAMES[it.view]):(i+1)}))+'">✕</button>';
  h+='</div><label class="fb-lab" for="'+id+'v">'+esc(T('Phân hệ'))+' <span class="fb-req" aria-hidden="true">*</span></label>'
    +'<select id="'+id+'v" class="fb-view" data-fk="view-'+i+'"'+(eV?' aria-invalid="true" aria-describedby="'+id+'ve"':'')+'>'
    +(it.view?'':'<option value="">'+esc(T('Chọn phân hệ'))+'</option>')+opts.map(v=>'<option value="'+v+'"'+(v===it.view?' selected':'')+'>'+esc(T(NAMES[v]))+'</option>').join('')+'</select>'+errLine(eV,id+'ve')
    +'<div class="fb-lab" id="'+id+'sl">'+esc(T('Mức hài lòng'))+' <span class="fb-req" aria-hidden="true">*</span></div>'
    +'<div class="fb-stars" role="radiogroup" aria-labelledby="'+id+'sl"'+(eS?' aria-invalid="true" aria-describedby="'+id+'se"':'')+'>';
  for(let k=1;k<=5;k++) h+='<button type="button" role="radio" class="fb-star'+(k<=it.stars?' on':'')+'" aria-checked="'+(k===it.stars)+'" tabindex="'+((k===it.stars)||(!it.stars&&k===1)?0:-1)+'" data-star="'+k+'" data-fk="star-'+i+'-'+k+'" aria-label="'+esc(k+' – '+T(STAR_L[k]))+'"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg></button>';
  h+='<span class="fb-cap" aria-hidden="true">'+esc(it.stars?T(STAR_L[it.stars]):'')+'</span></div>'+errLine(eS,id+'se')
    +'<div class="fb-lab" id="'+id+'tl">'+esc(T('Loại góp ý'))+' <span class="fb-req" aria-hidden="true">*</span></div>'
    +radios('type',G.TYPES.map(k=>[k,T(TYPE_L[k])]),it.type,id+'tl','type-'+i,eT?' aria-invalid="true" aria-describedby="'+id+'te"':'')+errLine(eT,id+'te')
    +'<label class="fb-lab" for="'+id+'x">'+esc(T('Nhận xét (không bắt buộc)'))+'</label>'
    +'<textarea id="'+id+'x" class="fb-text" rows="3" maxlength="'+G.MAX_BODY+'" data-fk="text-'+i+'" placeholder="'+esc(T(HINT[it.type||'']))+'"'+(eX?' aria-invalid="true"':'')+'>'+esc(it.text||'')+'</textarea>'
    +'<div class="fb-count'+((it.text||'').length>=950?' warn':'')+'" aria-live="off">'+(it.text||'').length+'/'+G.MAX_BODY+'</div>'+errLine(eX,id+'xe')+'</section>';
  return h; }
function itemCol(it,i){ const bad=!it.view||!it.stars||!it.type, txt=(it.text||'').trim(), name=it.view?T(NAMES[it.view]):T('Chưa chọn phân hệ');
  return '<div class="fb-item col" data-i="'+i+'"><button type="button" class="fb-sum" data-edit="'+i+'" data-fk="edit-'+i+'">'
    +'<b>'+esc(name)+'</b>'+(it.stars?'<span class="fb-st" aria-label="'+esc(T('{n} sao',{n:it.stars}))+'">'+starStr(it.stars)+'</span>':'')
    +(it.type?'<span>'+esc(T(TYPE_L[it.type]))+'</span>':'')+(txt?'<span class="fb-tx">'+esc(txt.slice(0,40))+(txt.length>40?'…':'')+'</span>':'')
    +(bad&&!G.isEmptyItem(it)||errs.some(e=>e.i===i)?'<span class="fb-bad">'+esc(T('Chưa xong'))+'</span>':'')+'</button>'
    +'<button type="button" class="btn sm" data-edit="'+i+'">'+esc(T('Sửa'))+'</button>'
    +(S.draft.items.length>1?'<button type="button" class="fb-x" data-del="'+i+'" aria-label="'+esc(T('Xóa mục {name}',{name:name}))+'">✕</button>':'')+'</div>'; }

function sendTab(){ ensureDraft(); const eR=errOf('role'), eG=errOf('grade'), n=S.draft.items.length;
  let h='<div class="fb-common"><div class="fb-lab" id="fbRoleL">'+esc(T('Bạn là'))+' <span class="fb-req" aria-hidden="true">*</span></div>'
    +radios('role',[['gv',T('Giáo viên')],['hs',T('Học sinh')]],S.role,'fbRoleL','role',eR?' aria-invalid="true" aria-describedby="fbRoleE"':'')+errLine(eR,'fbRoleE')
    +'<label class="fb-lab" for="fbGrade">'+esc(T(S.role==='gv'?'Khối đang dạy':'Khối lớp'))+' <span class="fb-req" aria-hidden="true">*</span></label>'
    +'<select id="fbGrade" data-fk="grade"'+(eG?' aria-invalid="true" aria-describedby="fbGradeE"':'')+'><option value="">'+esc(T('Chọn khối'))+'</option>'
    +G.GRADES.map(g=>'<option value="'+g+'"'+(g===S.grade?' selected':'')+'>'+esc(g==='khac'?T('Khác'):T('Lớp {n}',{n:g}))+'</option>').join('')+'</select>'+errLine(eG,'fbGradeE')+'</div>';
  h+='<div class="fb-items">'+S.draft.items.map((it,i)=>i===S.draft.open?itemOpen(it,i):itemCol(it,i)).join('')+'</div>';
  h+=n<G.MAX_ITEMS?'<button type="button" class="btn fb-add" data-fk="add">+ '+esc(T('Thêm phân hệ'))+'</button>':'<p class="fb-note">'+esc(T('Phiếu đã có đủ các phân hệ.'))+'</p>';
  return h; }

const fmt=t=>{ const d=new Date(t), p=x=>String(x).padStart(2,'0'); return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes()); };
function mineTab(){ const L=S.batches.slice().sort((a,b)=>(b.at||0)-(a.at||0)), q=G.pendingItems(S.batches);
  if(!lsOK) return '<p class="fb-note">'+esc(T('Trình duyệt này không cho lưu dữ liệu nên không có lịch sử góp ý trên máy.'))+'</p>';
  if(!L.length) return '<p class="fb-note">'+esc(T('Chưa có góp ý nào được gửi từ máy này.'))+'</p>';
  const ST={sent:['Đã gửi','good'],queued:['Đang chờ gửi','warn'],rejected:['Không hợp lệ','bad']};
  let h='<div class="fb-mine-bar">'+(q?'<button type="button" class="btn sm pri" id="fbRetry">'+esc(T('Gửi lại ngay'))+'</button>':'')
    +'<button type="button" class="btn sm" id="fbClear">'+esc(T('Xóa lịch sử trên máy này'))+'</button></div>';
  if(confirmClear) h+='<div class="fb-confirm" role="alert"><p>'+esc(q?T('Xóa toàn bộ lịch sử góp ý trên máy này? {n} góp ý đang chờ gửi cũng sẽ bị bỏ.',{n:q}):T('Xóa toàn bộ lịch sử góp ý trên máy này?'))+'</p>'
    +'<button type="button" class="btn sm bad" id="fbClearYes">'+esc(T('Xóa'))+'</button> <button type="button" class="btn sm" id="fbClearNo">'+esc(T('Hủy'))+'</button></div>';
  h+='<ul class="fb-mine">'+L.map(b=>{ const s=ST[b.state]||ST.queued;
    return '<li><div class="fb-mh"><span>'+esc(fmt(b.at||0))+'</span><span class="fb-tag '+s[1]+'">'+esc(T(s[0]))+'</span></div><ul>'
      +b.items.map(it=>'<li><b>'+esc(T(NAMES[it.view]||it.view))+'</b> <span class="fb-st" aria-label="'+esc(T('{n} sao',{n:it.stars}))+'">'+starStr(it.stars)+'</span> · '+esc(T(TYPE_L[it.type]||it.type))
        +(it.body?'<div class="fb-tx">'+esc(it.body.slice(0,80))+(it.body.length>80?'…':'')+'</div>':'')+'</li>').join('')+'</ul></li>'; }).join('')+'</ul>';
  return h; }

function render(){ if(!dlg||!dlg.open) return; const fk=document.activeElement&&dlg.contains(document.activeElement)?document.activeElement.getAttribute('data-fk'):null;
  $('#fbTitle').textContent=T('Góp ý cho BITEX EduHub'); $('#fbSub').textContent=T('Ý kiến của bạn giúp chúng tôi sửa lỗi và cải thiện nội dung.');
  $('#fbClose').setAttribute('aria-label',T('Đóng'));
  const tabs=$('#fbTabs'); tabs.innerHTML='<button type="button" role="tab" id="fbTabSend" aria-selected="'+(tab==='send')+'" aria-controls="fbBody" data-tab="send" tabindex="'+(tab==='send'?0:-1)+'">'+esc(T('Gửi góp ý'))+'</button>'
    +'<button type="button" role="tab" id="fbTabMine" aria-selected="'+(tab==='mine')+'" aria-controls="fbBody" data-tab="mine" tabindex="'+(tab==='mine'?0:-1)+'">'+esc(T('Góp ý của tôi ({n})',{n:S.batches.length}))+'</button>';
  const body=$('#fbBody'); body.setAttribute('aria-labelledby',tab==='send'?'fbTabSend':'fbTabMine'); body.innerHTML=tab==='send'?sendTab():mineTab();
  footer(); if(fk){ const el=dlg.querySelector('[data-fk="'+fk+'"]'); if(el) el.focus({preventScroll:true}); } }
function footer(){ const f=$('#fbFoot'); if(!f) return; const n=S.draft?G.prepare(S.draft.items).length:1, left=Math.ceil((lockUntil-Date.now())/1000), tg=target();
  f.hidden=tab!=='send';
  const sb=$('#fbSend'); sb.disabled=sending||left>0; sb.textContent=sending?T('Đang gửi…'):left>0?T('Chờ {s} giây',{s:left}):n>1?T('Gửi {n} góp ý',{n:n}):T('Gửi góp ý');
  $('#fbCancel').textContent=T('Đóng');
  const pv=$('#fbPriv'); pv.innerHTML=esc(T('Góp ý ẩn danh: không thu tên, email hay địa chỉ IP.'))+(tg&&tg.privacy?' <a href="'+esc(tg.privacy)+'" target="_blank" rel="noopener">'+esc(T('Xem chi tiết'))+'</a>':'');
  const st=$('#fbStatus'); st.textContent=status.t?T(status.t,status.v):''; st.className='fb-status'+(status.k?' '+status.k:''); }
function say(t,k,v){ status={t:t,k:k||'',v:v}; footer(); }

function focusFirst(){ const el=dlg.querySelector('[aria-invalid="true"] [tabindex="0"], select[aria-invalid="true"], textarea[aria-invalid="true"]'); if(el){ el.focus(); return; }
  if(S.role&&S.grade){ const s=dlg.querySelector('.fb-item.open .fb-star[tabindex="0"]'); if(s){ s.focus(); return; } }
  const r=dlg.querySelector('#fbBody [role="radiogroup"] [tabindex="0"]'); if(r) r.focus(); }

function open(view){ if(!dlg) return; hideInvite(); if(!seen()){ try{ store.set('fb.seen',1); }catch(e){} paintButton(); } ensureDraft(view); tab='send'; errs=[]; confirmClear=false; status={t:'',k:''};
  if(!dlg.open){ try{ dlg.showModal(); }catch(e){ dlg.setAttribute('open',''); } }
  render(); focusFirst(); flush(false); }
function close(){ if(dlg&&dlg.open) dlg.close(); }

/* ----- thao tác trong hộp ----- */
function setOpen(i){ S.draft.open=i; saveDraft(); render(); const el=dlg.querySelector('.fb-item.open .fb-view'); if(el) el.focus(); }
function onClick(e){ const t=e.target; closeTk++;
  if(t===dlg){ close(); return; } // bấm nền mờ
  const b=t.closest('button'); if(!b||!dlg.contains(b)) return; const it=S.draft&&S.draft.items[S.draft.open];
  if(b.dataset.tab){ tab=b.dataset.tab; confirmClear=false; render(); const x=dlg.querySelector('[data-tab="'+tab+'"]'); if(x) x.focus(); return; }
  if(b.dataset.role){ S.role=b.dataset.role; store.set('fb.role',S.role); clearErr('role'); render(); return; }
  if(b.dataset.star&&it){ it.stars=+b.dataset.star; clearErr('stars',S.draft.open); saveDraft(); render(); return; }
  if(b.dataset.type&&it){ it.type=b.dataset.type; clearErr('type',S.draft.open); saveDraft(); render(); return; }
  if(b.dataset.edit!=null){ setOpen(+b.dataset.edit); return; }
  if(b.dataset.del!=null){ const i=+b.dataset.del; if(S.draft.items.length<2) return; S.draft.items.splice(i,1);
    errs=errs.filter(x=>x.i!==i).map(x=>x.i>i?Object.assign({},x,{i:x.i-1}):x);
    if(S.draft.open>=S.draft.items.length||S.draft.open>i) S.draft.open=Math.max(0,S.draft.open-1); else if(S.draft.open===i) S.draft.open=Math.min(i,S.draft.items.length-1);
    saveDraft(); render(); const nx=dlg.querySelector('.fb-add')||dlg.querySelector('.fb-item.open select'); if(nx) nx.focus(); return; }
  if(b.classList.contains('fb-add')){ if(S.draft.items.length>=G.MAX_ITEMS) return; S.draft.items.push(newItem('')); setOpen(S.draft.items.length-1); return; }
  if(b.id==='fbClose'||b.id==='fbCancel'){ close(); return; }
  if(b.id==='fbSend'){ submit(); return; }
  if(b.id==='fbRetry'){ flush(true); return; }
  if(b.id==='fbClear'){ confirmClear=true; render(); const y=$('#fbClearNo'); if(y) y.focus(); return; }
  if(b.id==='fbClearNo'){ confirmClear=false; render(); return; }
  if(b.id==='fbClearYes'){ S.batches=[]; saveBatches(); confirmClear=false; paintButton(); render(); return; } }
function onChange(e){ const t=e.target;
  if(t.id==='fbGrade'){ S.grade=t.value; store.set('fb.grade',S.grade); clearErr('grade'); render(); return; }
  if(t.classList.contains('fb-view')){ S.draft.items[S.draft.open].view=t.value; clearErr('view',S.draft.open); saveDraft(); render(); } }
function onInput(e){ const t=e.target; closeTk++; if(!t.classList.contains('fb-text')) return; const it=S.draft.items[S.draft.open]; it.text=t.value; saveDraft();
  const c=t.parentNode.querySelector('.fb-count'); if(c){ c.textContent=t.value.length+'/'+G.MAX_BODY; c.classList.toggle('warn',t.value.length>=950); }
  if(errOf('text',S.draft.open)&&t.value.trim().length<=G.MAX_BODY){ clearErr('text',S.draft.open); t.removeAttribute('aria-invalid'); const x=t.parentNode.querySelector('#fbI'+S.draft.open+'xe'); if(x) x.remove(); }
  footer(); }
/* bàn phím trong nhóm nút chọn: ← → ↑ ↓ đổi lựa chọn */
function onKey(e){ const g=e.target.closest&&e.target.closest('[role="radiogroup"],[role="tablist"]'); if(!g) return; const k=e.key;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].indexOf(k)<0) return; const L=$$('button',g), i=L.indexOf(e.target); if(i<0) return; e.preventDefault();
  const j=k==='Home'?0:k==='End'?L.length-1:(i+((k==='ArrowRight'||k==='ArrowDown')?1:-1)+L.length)%L.length; L[j].click(); const x=dlg.querySelector('[data-fk="'+L[j].getAttribute('data-fk')+'"]')||dlg.querySelector('[data-tab="'+L[j].dataset.tab+'"]'); if(x) x.focus(); }
/* rê chuột lên sao: xem trước */
function preview(box,k){ const it=S.draft&&S.draft.items[S.draft.open]; if(!it) return; const show=k||it.stars;
  $$('.fb-star',box).forEach(b=>b.classList.toggle('on',+b.dataset.star<=show)); const c=$('.fb-cap',box); if(c) c.textContent=show?T(STAR_L[show]):''; }
function onHover(e){ const box=e.target.closest&&e.target.closest('.fb-stars'); if(!box) return; const s=e.target.closest('.fb-star'); preview(box,s?+s.dataset.star:0); }
function onOut(e){ const box=e.target.closest&&e.target.closest('.fb-stars'); if(!box||(e.relatedTarget&&box.contains(e.relatedTarget))) return; preview(box,0); }

/* ----- gửi ----- */
function mapFields(fields){ const E=[]; (fields||[]).forEach(f=>{ const m=String(f).match(/^items\[(\d+)\]\.(\w+)$/);
    if(m){ const k={view:'view',stars:'stars',type:'type',body:'text'}[m[2]]; if(k) E.push({f:k,i:+m[1]}); } else if(f==='role'||f==='grade') E.push({f:f}); }); return E; }
async function post(b,tg){ const ctl=typeof AbortController!=='undefined'?new AbortController():null, tm=setTimeout(()=>{ if(ctl) ctl.abort(); },10000);
  try{ const res=await fetch(tg.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify(G.body(b,S.device,b.website)),signal:ctl?ctl.signal:undefined});
    let j=null; try{ j=await res.json(); }catch(e){}
    if(res.status===201||(res.ok&&j&&j.ok)) return {ok:true};
    if(res.status===400||res.status===413) return {kind:'invalid',fields:j&&j.fields};
    if(res.status===429){ const s=+(j&&j.retry_after)||+res.headers.get('Retry-After')||60; return {kind:'rate',scope:(j&&j.scope)||'device',s:Math.max(1,Math.ceil(s))}; }
    PHS.err('gopy','Máy chủ góp ý trả mã '+res.status,'gửi góp ý'); return {kind:'server',status:res.status}; }
  catch(e){ return {kind:'net'}; } finally{ clearTimeout(tm); } }
function lock(){ lockUntil=Date.now()+30000; clearInterval(lockTimer); lockTimer=setInterval(()=>{ if(Date.now()>=lockUntil) clearInterval(lockTimer); footer(); },1000); }
function rateMsg(r){ return r.scope==='day'?['Hôm nay đã có nhiều góp ý từ máy này. Vui lòng gửi tiếp vào ngày mai.']:['Bạn vừa gửi góp ý. Vui lòng thử lại sau {s} giây.',{s:r.s}]; }
async function submit(){ if(sending||Date.now()<lockUntil) return; ensureDraft();
  const v=G.validate(S.role,S.grade,S.draft.items); S.draft.items=v.items; if(S.draft.open>=v.items.length) S.draft.open=v.items.length-1;
  if(!v.ok){ errs=v.errors; const f=errs.find(e=>e.i!=null); if(f) S.draft.open=f.i; saveDraft(); status={t:'',k:''}; render(); focusFirst(); return; }
  const b=G.freeze({uuid:G.uuid, role:S.role, grade:S.grade, lang:window.I18N?I18N.lang():'vi', app_version:appVersion(), items:v.items, now:Date.now()});
  b.website=($('#fbHp')||{}).value||''; const tg=target(); errs=[];
  if(!tg){ addBatch(b); S.draft=null; store.set('fb.draft',null); paintButton(); render(); say('Nơi nhận góp ý chưa được thiết lập. Góp ý đã lưu trên máy này.','warn'); return; }
  sending=true; say('',''); const r=await post(b,tg); sending=false;
  if(r.ok){ b.state='sent'; addBatch(b); S.draft=null; store.set('fb.draft',null); store.set('fb.ask','done'); lock(); paintButton(); render();
    say('Đã gửi {n} góp ý. Cảm ơn bạn!','good',{n:b.items.length}); const tk=++closeTk; setTimeout(()=>{ if(tk===closeTk) close(); },1500); return; }
  if(r.kind==='invalid'){ errs=mapFields(r.fields); const f=errs.find(e=>e.i!=null); if(f) S.draft.open=f.i; render(); say('Một số thông tin chưa hợp lệ, vui lòng kiểm tra lại.','bad'); focusFirst(); return; }
  if(r.kind==='rate'){ const m=rateMsg(r); render(); say(m[0],'bad',m[1]); return; }
  if(r.kind==='server'){ b.tries=1; b.lastTry=Date.now(); }
  addBatch(b); S.draft=null; store.set('fb.draft',null); paintButton(); render();
  say('Chưa gửi được (mất mạng hoặc máy chủ bận). Góp ý đã lưu trên máy này và sẽ tự gửi khi có mạng.','warn'); }

/* gửi bù các phiếu đang chờ, lần lượt; dừng khi gặp 429, lỗi mạng, lỗi máy chủ */
async function flush(force){ const tg=target(); if(!tg||flushing) return 0; flushing=true; let n=0;
  try{ const Q=S.batches.filter(b=>b.state==='queued').sort((a,b)=>(a.at||0)-(b.at||0));
    for(const b of Q){ if(!G.canTry(b,Date.now(),force)) continue; const r=await post(b,tg);
      if(r.ok){ b.state='sent'; n+=b.items.length; store.set('fb.ask','done'); saveBatches(); continue; }
      if(r.kind==='invalid'){ b.state='rejected'; saveBatches(); continue; }
      if(r.kind==='rate') b.until=Date.now()+r.s*1000; else if(r.kind==='server'){ b.tries=(b.tries||0)+1; b.lastTry=Date.now(); } else b.lastTry=Date.now();
      saveBatches(); if(force&&dlg&&dlg.open){ if(r.kind==='rate'){ const m=rateMsg(r); say(m[0],'bad',m[1]); } else say('Chưa gửi được (mất mạng hoặc máy chủ bận). Góp ý đã lưu trên máy này và sẽ tự gửi khi có mạng.','warn'); }
      break; } }
  catch(e){ PHS.err('gopy',e,'gửi bù'); }
  finally{ flushing=false; }
  paintButton();
  if(n){ if(dlg&&dlg.open){ render(); say('Đã gửi {n} góp ý đang chờ.','good',{n:n}); } else toast(T('Đã gửi {n} góp ý đang chờ.',{n:n})); }
  else if(dlg&&dlg.open&&tab==='mine') render();
  return n; }

/* ----- lời mời góp ý chủ động (Spec 1 mục 5.9) ----- */
let inv=null, opens=0, invShown=false;
function hideInvite(){ if(inv){ inv.remove(); inv=null; } }
function busy(){ return !!(document.querySelector('dialog[open]')||(window.TOUR&&TOUR.active)||$('#rail.open')||$('#rail.setopen')); }
function showInvite(){ if(invShown||!btn) return; if(busy()){ setTimeout(PHS.guard('gopy',showInvite,'lời mời'),5000); return; }
  const ask=store.get('fb.ask',null); if(!G.inviteDue(ask,opens)) return; invShown=true; store.set('fb.ask',G.inviteAfterShow(ask,opens));
  inv=document.createElement('div'); inv.className='fb-inv'; inv.id='fbInvite'; inv.setAttribute('role','dialog'); inv.setAttribute('aria-modal','false');
  inv.setAttribute('aria-labelledby','fbInvT'); inv.setAttribute('aria-live','polite'); inv.setAttribute('data-noi18n','');
  inv.innerHTML='<p id="fbInvT"></p><div class="fb-inv-row"><button type="button" class="btn sm pri" data-a="now"></button><button type="button" class="btn sm" data-a="later"></button>'
    +'<button type="button" class="btn sm fb-never" data-a="never"></button></div><button type="button" class="fb-x fb-inv-x" data-a="later">✕</button>';
  paintInvite(); document.body.appendChild(inv); placeInvite();
  inv.addEventListener('click',PHS.guard('gopy',e=>{ const b=e.target.closest('[data-a]'); if(!b) return; const a=b.dataset.a;
    if(a==='now'){ store.set('fb.ask','done'); hideInvite(); open(curView); } else if(a==='never'){ store.set('fb.ask','never'); hideInvite(); } else hideInvite(); },'lời mời'));
  inv.addEventListener('keydown',e=>{ if(e.key==='Escape'){ e.stopPropagation(); hideInvite(); } }); }
function paintInvite(){ if(!inv) return; $('#fbInvT',inv).textContent=T('Bạn thấy BITEX EduHub thế nào? Hãy dành 30 giây góp ý để chúng tôi làm tốt hơn.');
  const b=$$('[data-a]',inv); b[0].textContent=T('Góp ý ngay'); b[1].textContent=T('Để sau'); b[2].textContent=T('Không hỏi lại'); b[3].setAttribute('aria-label',T('Để sau')); }
function placeInvite(){ if(!inv||!btn) return; const r=btn.getBoundingClientRect(), side=r.width>0&&r.height>0&&innerWidth>900;
  inv.classList.toggle('strip',!side);
  if(side){ inv.style.left=Math.round(r.right+12)+'px'; inv.style.bottom=Math.max(12,Math.round(innerHeight-r.bottom))+'px'; } else { inv.style.left=''; inv.style.bottom=''; } }
function startInvite(){ if(!lsOK) return; opens=(+store.get('fb.opens',0)||0)+1; store.set('fb.opens',opens);
  if(!target()) return;
  if(navigator.webdriver){ try{ if(localStorage.getItem('phs.fb.test')!=='1') return; }catch(e){ return; } }
  if(!G.inviteDue(store.get('fb.ask',null),opens)) return;
  const c=conf(), d=c&&c.inviteDelayMs>=0?+c.inviteDelayMs:20000; setTimeout(PHS.guard('gopy',showInvite,'lời mời'),d); }

/* ----- ẩn nút góp ý riêng của bản giả lập BITEX (spec mục 8.2, Q2) -----
   Biểu mẫu Netlify của bản giả lập không gửi được khi chạy trong trang; góp ý dồn về nút chung.
   Chỉ chèn CSS vào tài liệu của khung emu/<model>/ (cùng nguồn), không sửa tệp của BITEX.
   fx-580VN X: #feedback-open; fx-880BTG PLUS: nút data-panel="feedback-panel" trong menu Tiện ích. */
const EMU_FB_CSS='#feedback-open,[data-panel="feedback-panel"],#feedback-dialog,#feedback-panel{display:none!important}';
function hideEmuFb(f){ if(!f||f.tagName!=='IFRAME') return; const src=f.getAttribute('src')||''; if(!/(^|\/)emu\//.test(src)) return;
  let d=null; try{ d=f.contentDocument; }catch(e){ return; } if(!d||!d.head||d.getElementById('phsNoFb')) return;
  const st=d.createElement('style'); st.id='phsNoFb'; st.textContent=EMU_FB_CSS; d.head.appendChild(st); }
function watchEmu(){ document.addEventListener('load',e=>{ try{ hideEmuFb(e.target); }catch(err){ PHS.err('gopy',err,'ẩn góp ý bản giả lập'); } },true);
  $$('iframe').forEach(f=>{ try{ hideEmuFb(f); }catch(e){} }); }

/* ----- khởi động ----- */
function start(){ dlg=$('#fbDlg'); mountButton(); watchEmu(); if(!dlg) return;
  dlg.addEventListener('click',PHS.guard('gopy',onClick,'hộp góp ý')); dlg.addEventListener('change',PHS.guard('gopy',onChange,'hộp góp ý'));
  dlg.addEventListener('input',PHS.guard('gopy',onInput,'hộp góp ý')); dlg.addEventListener('keydown',PHS.guard('gopy',onKey,'hộp góp ý'));
  dlg.addEventListener('mouseover',PHS.guard('gopy',onHover,'hộp góp ý')); dlg.addEventListener('mouseout',PHS.guard('gopy',onOut,'hộp góp ý'));
  /* phím gõ trong hộp không đến phím tắt của phân hệ đang mở (NoteMath, Cấu trúc phân tử, Giả lập máy tính) */
  dlg.addEventListener('keydown',e=>{ if(e.key!=='Escape'&&e.key!=='Tab') e.stopPropagation(); });
  dlg.addEventListener('close',()=>{ status={t:'',k:''}; errs=[]; if(btn&&btn.offsetParent) btn.focus(); });
  if(window.I18N) I18N.on(PHS.guard('gopy',()=>{ paintButton(); render(); paintInvite(); },'đổi ngôn ngữ'));
  addEventListener('online',()=>flush(false)); addEventListener('resize',placeInvite);
  setTimeout(()=>flush(false),3000); startInvite(); }
PHS.guard('gopy',()=>{ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start(); },'khởi động')();
window.GOPY={ open:v=>open(v), close:close, flush:f=>flush(!!f), pending:()=>G.pendingItems(S.batches) };
})();
