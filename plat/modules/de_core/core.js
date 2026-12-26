/* ===== Soạn đề – kho dữ liệu ExamDoc (window.DE) =====
   Mọi thay đổi đi qua DE.commit(fn, label): fn sửa bản sao; fn ném lỗi hoặc đề vi phạm quy tắc bất biến → đề giữ nguyên.
   Hoàn tác/làm lại 200 bước; các lần gõ cùng một ô liền nhau trong 1 giây gộp thành một bước (opts.merge = khóa ô).
   Lưu nháp tự động vào IndexedDB (cơ sở dữ liệu phs-soande, lùi về localStorage phs.soande.*) 1,5 giây sau lần sửa cuối. */
(function(){
const L=window.DE_LOGIC, MAXU=200;
let doc=L.newDoc(), undoS=[], redoS=[], last=null, saveT=0, sel=null, dirty=false, base=0;
const upd=d=>(d&&d.meta&&d.meta.updated)||0;
const ev={}, exporters={};
function on(e,f){ (ev[e]=ev[e]||[]).push(f); }
function emit(e,p){ (ev[e]||[]).forEach(f=>{ try{ f(p); }catch(er){ PHS.err('de_core',er,'sự kiện '+e); } }); }
function commit(fn,label,opts){ opts=opts||{}; const before=JSON.stringify(doc); let d=JSON.parse(before);
  try{ const r=fn(d); if(r&&r.format) d=r; }catch(er){ PHS.err('de_core',er,'sửa đề · '+(label||'')); return false; }
  const errs=L.validate(d); if(errs.length){ PHS.err('de_core',new Error(errs.join('; ')),'sửa đề · '+(label||'')); return false; }
  const now=Date.now(), merge=opts.merge&&last&&last.key===opts.merge&&now-last.t<1000;
  /* opts.noUndo: cập nhật tự động (hình liên kết, F-B5) không tạo bước hoàn tác riêng và không xóa lịch sử làm lại */
  if(opts.noUndo){ d.meta.updated=now; doc=d; [undoS,redoS].forEach(S=>S.forEach((j,i)=>{ try{ const o=JSON.parse(j); if(opts.patch) opts.patch(o); S[i]=JSON.stringify(o); }catch(e){} })); emit('de:changed',{label:label||'',silent:!!opts.silent,auto:true}); scheduleSave(); return true; }
  if(!merge){ undoS.push(before); if(undoS.length>MAXU) undoS.shift(); }
  redoS=[]; last=opts.merge?{key:opts.merge,t:now}:null;
  d.meta.updated=now; doc=d; emit('de:changed',{label:label||'',silent:!!opts.silent,merge:!!merge}); scheduleSave(); return true; }
function swap(from,to,label){ if(!from.length) return false; to.push(JSON.stringify(doc)); doc=JSON.parse(from.pop()); doc.meta.updated=Date.now(); last=null; /* mốc mới: bản sau hoàn tác là bản mới nhất khi so với bản trên máy, thẻ khác */ emit('de:changed',{label:label,history:true}); scheduleSave(); return true; }
const undo=()=>swap(undoS,redoS,'undo'), redo=()=>swap(redoS,undoS,'redo');

/* ---------- lưu trữ ---------- */
const DBN='phs-soande', ST='docs'; let dbp=null;
function db(){ if(dbp) return dbp; dbp=new Promise((res,rej)=>{ try{ const r=indexedDB.open(DBN,1); r.onupgradeneeded=()=>r.result.createObjectStore(ST,{keyPath:'id'}); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }catch(e){ rej(e); } }).catch(()=>null); return dbp; }
const lsKey=id=>'phs.soande.doc.'+id;
/** Lưu đề. moc (mốc sửa của bản mà đề này được mở ra từ đó): bản trên máy mới hơn mốc nghĩa là thẻ khác vừa lưu → không ghi đè, trả 'xungdot'.
   Đọc và ghi trong cùng một giao dịch nên hai thẻ lưu cùng lúc vẫn so đúng. */
async function put(d,moc){ const x=L.gcAssets(L.clone(d)), h=await db(), lech=r=>moc!=null&&r&&upd(r)>moc&&upd(r)!==upd(x);
  if(h) return new Promise(res=>{ let kq=true; const t=h.transaction(ST,'readwrite'), s=t.objectStore(ST), g=s.get(x.id); g.onsuccess=()=>{ if(lech(g.result)) kq='xungdot'; else s.put(x); }; t.oncomplete=()=>res(kq); t.onerror=()=>res(false); t.onabort=()=>res(false); });
  try{ if(lech(JSON.parse(localStorage.getItem(lsKey(x.id))||'null'))) return 'xungdot'; localStorage.setItem(lsKey(x.id),JSON.stringify(x)); const ix=store.get('soande.index',[]).filter(i=>i!==x.id); ix.unshift(x.id); store.set('soande.index',ix); return true; }catch(e){ return false; } }
async function getStored(id){ const h=await db(); if(h) return new Promise(res=>{ const r=h.transaction(ST).objectStore(ST).get(id); r.onsuccess=()=>res(r.result||null); r.onerror=()=>res(null); });
  try{ return JSON.parse(localStorage.getItem(lsKey(id))||'null'); }catch(e){ return null; } }
/* Bản dự phòng khi rời trang: lưu IndexedDB là bất đồng bộ nên tải lại / đóng thẻ ngay sau khi gõ (trước lúc tự lưu 1,5 giây)
   thì mất chữ vừa gõ. Khi rời trang hoặc ẩn thẻ mà còn thay đổi chưa lưu, ghi đồng bộ một bản vào localStorage (phs.soande.pending);
   lúc đọc đề, bản dự phòng mới hơn bản đã lưu thì dùng bản dự phòng (rồi lưu lại vào IndexedDB). */
const PEND='phs.soande.pending';
function pending(){ try{ const p=JSON.parse(localStorage.getItem(PEND)||'null'); return p&&p.id&&p.doc?p:null; }catch(e){ return null; } }
function clearPending(d){ const p=pending(); if(p&&p.id===d.id&&(p.at||0)<=((d.meta&&d.meta.updated)||0)) try{ localStorage.removeItem(PEND); }catch(e){} }
function flushSync(){ if(!dirty) return false; try{ localStorage.setItem(PEND,JSON.stringify({id:doc.id,at:upd(doc)||Date.now(),base:base,doc:L.gcAssets(L.clone(doc))}));
    const l=store.get('soande.last',{})||{}; if(l.id!==doc.id) store.set('soande.last',{id:doc.id}); return true; }catch(e){ return false; } }
const newer=(p,r)=>p&&(!r||(p.at||0)>((r.meta&&r.meta.updated)||0));
async function get(id){ const r=await getStored(id), p=pending(); if(p&&p.id===id&&newer(p,r)){ try{ return L.upgrade(p.doc); }catch(e){} } return r; }
async function list(){ const h=await db(); let all;
  if(h) all=await new Promise(res=>{ const r=h.transaction(ST).objectStore(ST).getAll(); r.onsuccess=()=>res(r.result||[]); r.onerror=()=>res([]); });
  else all=store.get('soande.index',[]).map(id=>{ try{ return JSON.parse(localStorage.getItem(lsKey(id))||'null'); }catch(e){ return null; } }).filter(Boolean);
  const p=pending(); if(p){ const i=all.findIndex(d=>d.id===p.id); if(i<0) all.push(p.doc); else if(newer(p,all[i])) all[i]=p.doc; }
  return all.map(d=>({id:d.id,title:d.title,updated:(d.meta&&d.meta.updated)||0,questions:(d.blocks||[]).filter(b=>b.kind==='question').length})).sort((a,b)=>b.updated-a.updated); }
async function del(id){ const h=await db(); if(h) return new Promise(res=>{ const t=h.transaction(ST,'readwrite'); t.objectStore(ST).delete(id); t.oncomplete=()=>res(true); t.onerror=()=>res(false); });
  try{ localStorage.removeItem(lsKey(id)); store.set('soande.index',store.get('soande.index',[]).filter(i=>i!==id)); }catch(e){} return true; }
function scheduleSave(){ dirty=true; clearTimeout(saveT); saveT=setTimeout(saveNow,1500); }
let dangLuu=null;
/** Lưu đề đang mở; các lần gọi chồng nhau chạy lần lượt để mốc so sánh luôn đúng. */
function saveNow(){ clearTimeout(saveT); return dangLuu=(dangLuu||Promise.resolve()).then(luu1,luu1); }
async function luu1(){ const snap=doc; let ok=await put(snap,base);
  if(ok==='xungdot'){ if(doc.id!==snap.id) return false; tachBan(); ok=await put(doc,null); base=upd(doc); dirty=false; try{ localStorage.removeItem(PEND); }catch(e){} noi('luu',doc.id); emit('de:saved',{ok:ok}); emit('de:xungdot',{title:doc.title}); return ok; }
  if(ok){ if(doc.id===snap.id) base=Math.max(base,upd(snap)); if(doc===snap) dirty=false; clearPending(snap); noi('luu',snap.id); } store.set('soande.last',Object.assign({},store.get('soande.last',{}),{id:doc.id})); emit('de:saved',{ok:ok}); return ok; }
/** Thẻ khác đã lưu bản mới hơn: phần đang sửa ở thẻ này thành một đề riêng (đổi mã đề, thêm chữ vào tên), giữ lịch sử hoàn tác. */
function tachBan(){ const id=L.uid('ex'), duoi=' ('+I18N.t('bản sửa ở thẻ khác')+')', f=x=>{ x.id=id; if(x.title.indexOf(duoi)<0) x.title+=duoi; }; commit(f,'Tách bản',{noUndo:true,patch:f}); clearTimeout(saveT); }
/* Các thẻ báo cho nhau khi mở, lưu đề: thẻ không có thay đổi tự nạp bản mới; thẻ mở sau được báo là đề đang mở ở nơi khác. */
const ME=Math.random().toString(36).slice(2); let bc=null; try{ bc=new BroadcastChannel('phs-soande'); }catch(e){}
function noi(k,id){ if(bc) try{ bc.postMessage({k:k,id:id,tu:ME}); }catch(e){} }
if(bc) bc.onmessage=async e=>{ const m=e.data||{}; if(m.tu===ME||m.id!==doc.id) return;
  if(m.k==='mo'){ noi('co',doc.id); emit('de:thekhac',{}); } else if(m.k==='co') emit('de:thekhac',{});
  else if(m.k==='luu'&&!dirty){ const r=await getStored(m.id); if(r&&r.id===doc.id&&!dirty&&upd(r)>upd(doc)){ open(r,{nosave:true,nhe:true}); emit('de:capnhat',{}); } } };
/** Mở đề (đối tượng ExamDoc, kể cả bản cũ: tự nâng cấp). opts.moc: mốc của bản đang có trên máy (mặc định là mốc của chính đề). */
function open(d,opts){ opts=opts||{}; if(dirty){ const old=doc; put(old,base).then(ok=>{ if(ok===true) clearPending(old); else if(ok==='xungdot'){ const c=L.clone(old); c.id=L.uid('ex'); c.title+=' ('+I18N.t('bản sửa ở thẻ khác')+')'; put(c,null).then(()=>{ clearPending(old); emit('de:xungdot',{title:c.title}); }); } }); } doc=L.upgrade(d); base=opts.moc!=null?opts.moc:upd(doc); undoS=[]; redoS=[]; last=null; dirty=false; clearTimeout(saveT); emit('de:opened',{id:doc.id,nhe:!!opts.nhe}); emit('de:changed',{label:'open'}); if(!opts.nosave) scheduleSave(); if(!opts.nhe) noi('mo',doc.id); return doc; }
async function openId(id){ const r=await getStored(id), p=pending(), duPhong=!!(p&&p.id===id&&newer(p,r)); let d=r; if(duPhong) try{ d=L.upgrade(p.doc); }catch(e){} if(!d) return null;
  return open(d,{nosave:d===r, moc:d===r?null:p.base!=null?p.base:upd(r)}); /* lấy từ bản dự phòng thì lưu lại ngay, so với mốc lúc ghi bản dự phòng */ }
window.addEventListener('pagehide',flushSync); window.addEventListener('beforeunload',flushSync);
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&dirty){ flushSync(); saveNow(); } });
function newDoc(title){ return open(L.newDoc(title)); }
function setSel(s){ sel=s; if(s) store.set('soande.last',{id:doc.id,blockId:s.blockId,field:s.field,offset:s.offset||0}); emit('de:selection',s); }

/** Lưu tệp: trên claude.ai qua khả năng downloads của trang, nơi khác tải bình thường. */
function saveBlob(blob,name){ return cap('downloads').then(dl=>{
  if(dl) return dl.save({filename:name,data:blob}).then(()=>true).catch(er=>{ if(!er||er.code!=='declined') toast(I18N.t('Không lưu được tệp: ')+((er&&er.message)||er)); return false; });
  const u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); return true; }); }

/* Công thức: de_math thay hàm này bằng MathJax. Mặc định hiện mã LaTeX dạng chữ đơn cách. */
const math={ render(el){ el.classList.add('m-raw'); el.textContent=el.dataset.tex; return Promise.resolve(); }, ready:false };

/* Hộp thoại: giữ bàn phím trong hộp (Tab xoay vòng), Esc luôn đóng, đóng xong con trỏ về nút đã bấm. Trả về hàm đóng. */
function modal(el,onClose){ const tra=document.activeElement; let mo=true;
  const cac=()=>[...el.querySelectorAll('button,input,select,textarea,a[href],[tabindex="0"]')].filter(x=>!x.disabled&&x.offsetParent!==null&&!(x.type==='radio'&&!x.checked&&x.name&&el.querySelector('input[name="'+x.name+'"]:checked')));
  const key=e=>{ if(!el.isConnected) return dong(); if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); dong(); return; }
    if(e.key!=='Tab') return; const a=cac(); if(!a.length) return; const i=a.indexOf(document.activeElement); if(i<0||(!e.shiftKey&&i===a.length-1)||(e.shiftKey&&i===0)){ e.preventDefault(); a[e.shiftKey?a.length-1:0].focus(); } };
  const dong=()=>{ if(!mo) return; mo=false; document.removeEventListener('keydown',key,true); el.remove(); if(onClose) onClose(); if(tra&&tra.isConnected) tra.focus({preventScroll:true}); };
  document.addEventListener('keydown',key,true); return dong; }
/** Đề có công thức thì cần MathJax: chờ tải tối đa 8 giây; false khi vẫn chưa có. */
async function mathReady(){ let co=false; JSON.stringify(doc.blocks,(k,v)=>{ if(v&&v.t==='math') co=true; return v; }); if(!co||!math.load) return true; if(math.isReady&&math.isReady()) return true;
  await Promise.race([math.load().catch(()=>null),new Promise(r=>setTimeout(r,8000))]); return !!(math.isReady&&math.isReady()); }
const MATH_CHUA='Chưa tải được bộ vẽ công thức nên công thức sẽ là mã LaTeX. Kiểm tra mạng rồi bấm Thử lại, hoặc bấm Vẫn tải.';

window.DE={ L:L, modal:modal, mathReady:mathReady, MATH_CHUA:MATH_CHUA, base:()=>base, doc:()=>doc, commit:commit, undo:undo, redo:redo, canUndo:()=>undoS.length>0, canRedo:()=>redoS.length>0, on:on, emit:emit,
  numbering:()=>L.numberQuestions(doc.blocks,doc.numbering), validate:()=>L.validate(doc),
  registerExporter:(id,o)=>{ exporters[id]=o; emit('de:exporters',{id:id}); }, exporters:()=>exporters,
  open:open, openId:openId, flushSync:flushSync, isDirty:()=>dirty, newDoc:newDoc, list:list, remove:del, saveNow:saveNow, getStored:get, putStored:d=>put(d,null).then(ok=>{ if(ok===true) noi('luu',d.id); return ok; }), /* đổi tên từ Đề của tôi: thẻ khác đang mở đề nạp lại */
  saveBlob:saveBlob, sel:()=>sel, setSel:setSel, math:math };
})();
