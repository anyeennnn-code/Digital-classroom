/* ===== Soạn đề – kho dữ liệu ExamDoc (window.DE) =====
   Mọi thay đổi đi qua DE.commit(fn, label): fn sửa bản sao; fn ném lỗi hoặc đề vi phạm quy tắc bất biến → đề giữ nguyên.
   Hoàn tác/làm lại 200 bước; các lần gõ cùng một ô liền nhau trong 1 giây gộp thành một bước (opts.merge = khóa ô).
   Lưu nháp tự động vào IndexedDB (cơ sở dữ liệu phs-soande, lùi về localStorage phs.soande.*) 1,5 giây sau lần sửa cuối. */
(function(){
const L=window.DE_LOGIC, MAXU=200;
let doc=L.newDoc(), undoS=[], redoS=[], last=null, saveT=0, sel=null, dirty=false;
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
function swap(from,to,label){ if(!from.length) return false; to.push(JSON.stringify(doc)); doc=JSON.parse(from.pop()); last=null; emit('de:changed',{label:label,history:true}); scheduleSave(); return true; }
const undo=()=>swap(undoS,redoS,'undo'), redo=()=>swap(redoS,undoS,'redo');

/* ---------- lưu trữ ---------- */
const DBN='phs-soande', ST='docs'; let dbp=null;
function db(){ if(dbp) return dbp; dbp=new Promise((res,rej)=>{ try{ const r=indexedDB.open(DBN,1); r.onupgradeneeded=()=>r.result.createObjectStore(ST,{keyPath:'id'}); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }catch(e){ rej(e); } }).catch(()=>null); return dbp; }
const lsKey=id=>'phs.soande.doc.'+id;
async function put(d){ const x=L.gcAssets(L.clone(d)), h=await db();
  if(h) return new Promise(res=>{ const t=h.transaction(ST,'readwrite'); t.objectStore(ST).put(x); t.oncomplete=()=>res(true); t.onerror=()=>res(false); });
  try{ localStorage.setItem(lsKey(x.id),JSON.stringify(x)); const ix=store.get('soande.index',[]).filter(i=>i!==x.id); ix.unshift(x.id); store.set('soande.index',ix); return true; }catch(e){ return false; } }
async function getStored(id){ const h=await db(); if(h) return new Promise(res=>{ const r=h.transaction(ST).objectStore(ST).get(id); r.onsuccess=()=>res(r.result||null); r.onerror=()=>res(null); });
  try{ return JSON.parse(localStorage.getItem(lsKey(id))||'null'); }catch(e){ return null; } }
/* Bản dự phòng khi rời trang: lưu IndexedDB là bất đồng bộ nên tải lại / đóng thẻ ngay sau khi gõ (trước lúc tự lưu 1,5 giây)
   thì mất chữ vừa gõ. Khi rời trang hoặc ẩn thẻ mà còn thay đổi chưa lưu, ghi đồng bộ một bản vào localStorage (phs.soande.pending);
   lúc đọc đề, bản dự phòng mới hơn bản đã lưu thì dùng bản dự phòng (rồi lưu lại vào IndexedDB). */
const PEND='phs.soande.pending';
function pending(){ try{ const p=JSON.parse(localStorage.getItem(PEND)||'null'); return p&&p.id&&p.doc?p:null; }catch(e){ return null; } }
function clearPending(d){ const p=pending(); if(p&&p.id===d.id&&(p.at||0)<=((d.meta&&d.meta.updated)||0)) try{ localStorage.removeItem(PEND); }catch(e){} }
function flushSync(){ if(!dirty) return false; try{ localStorage.setItem(PEND,JSON.stringify({id:doc.id,at:(doc.meta&&doc.meta.updated)||Date.now(),doc:L.gcAssets(L.clone(doc))}));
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
async function saveNow(){ clearTimeout(saveT); const snap=doc, ok=await put(snap); if(ok){ if(doc===snap) dirty=false; clearPending(snap); } store.set('soande.last',Object.assign({},store.get('soande.last',{}),{id:doc.id})); emit('de:saved',{ok:ok}); return ok; }
/** Mở đề (đối tượng ExamDoc, kể cả bản cũ: tự nâng cấp). */
function open(d,opts){ if(dirty){ const old=doc; put(old).then(ok=>{ if(ok) clearPending(old); }); } doc=L.upgrade(d); undoS=[]; redoS=[]; last=null; dirty=false; clearTimeout(saveT); emit('de:opened',{id:doc.id}); emit('de:changed',{label:'open'}); if(!(opts&&opts.nosave)) scheduleSave(); return doc; }
async function openId(id){ const r=await getStored(id), d=await get(id); if(!d) return null; return open(d,{nosave:d===r}); /* lấy từ bản dự phòng thì lưu lại ngay */ }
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

window.DE={ L:L, doc:()=>doc, commit:commit, undo:undo, redo:redo, canUndo:()=>undoS.length>0, canRedo:()=>redoS.length>0, on:on, emit:emit,
  numbering:()=>L.numberQuestions(doc.blocks,doc.numbering), validate:()=>L.validate(doc),
  registerExporter:(id,o)=>{ exporters[id]=o; emit('de:exporters',{id:id}); }, exporters:()=>exporters,
  open:open, openId:openId, flushSync:flushSync, isDirty:()=>dirty, newDoc:newDoc, list:list, remove:del, saveNow:saveNow, getStored:get, putStored:put,
  saveBlob:saveBlob, sel:()=>sel, setSel:setSel, math:math };
})();
