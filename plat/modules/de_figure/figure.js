/* ===== Soạn đề – hình vẽ vào đề (giai đoạn B của docs/soan-de/DAC-TA.md: F-B1 … F-B5) =====
   F-B1 Chế độ soạn song song "Bảng ⇄ Đề": bảng (NoteMath hoặc ToánPad) bên trái, đề bên phải, thanh kéo chỉnh tỉ lệ.
        Không di chuyển phần tử nào (iframe ToánPad không bị tạo lại): khung trang <main> thành lưới 3 cột, phân hệ bảng được hiện lại.
        Hẹp hơn 900 px: hai thẻ Bảng / Đề; đang kéo hình mà trỏ vào thẻ Đề thì tự chuyển thẻ.
   F-B2 Kéo từ NoteMath: tay nắm "⤴ Kéo vào đề" cạnh khung chọn; kéo bằng sự kiện pointer (chuột, bút, ngón tay), ảnh mờ ≤ 160 px đi theo;
        vạch chèn màu nhấn; chỗ chèn tính bằng hàm thuần DE_LOGIC.resolveDrop.
   F-B3 Kéo / gửi từ ToánPad: ToánPad giữ con trỏ trong khung của nó và báo toạ độ lên đây ({de:'drag-start'|'drag-move'|'drag-end'}),
        hoặc nút "Gửi vào đề" ({de:'insert'}) chèn dưới đề bài của câu đang có con trỏ (không có thì cuối đề).
   F-B4 Bấm hình: khung chọn 4 tay nắm (giữ tỉ lệ), thanh Trái / Giữa / Phải, 25 – 100 %, Mở lại để sửa, Ngắt liên kết, Xóa; Delete xóa, ← → căn lề;
        kéo hình đang chọn để chuyển sang chỗ khác (cùng quy tắc thả).
   F-B5 Hình liên kết: NoteMath đổi đối tượng gốc → vẽ lại sau 500 ms; ToánPad gửi {de:'scene-changed'}. Cập nhật tự động không tạo bước hoàn tác.
        Đối tượng gốc bị xóa → giữ ảnh cuối, nhãn "Hình không còn liên kết". */
(function(){
const L=window.DE_LOGIC, root=$('#v-soan-de'); if(!root) return;
const t=s=>I18N.t(s), pagesEl=$('#dePages'), scroll=$('#deScroll'), MAIN=document.getElementById('main'), NARROW=900;
const BOARD={ notemath:'v-notemath', toan:'v-toan' };
let split=null, tab='exam', selFig=null, drag=null, divider=null, tabsEl=null, grabEl=null, grabT=0, nmOff=null;
const conf=()=>Object.assign({ on:false, board:'notemath', ratio:50 },store.get('soande.split',{}));
const saveConf=p=>store.set('soande.split',Object.assign(conf(),p));
const narrow=()=>innerWidth<=NARROW;
const textW=()=>{ const d=DE.doc(), m=(d.page&&d.page.margin_mm)||[20,20,20,20]; return DE.layout.PW-(m[1]+m[3])*DE.layout.MM; };
const tpFrame=()=>document.getElementById('tpFrame');

/* ================= F-B1: chế độ soạn song song ================= */
function boardEl(b){ return document.getElementById(BOARD[b||split]); }
function applyLayout(){ if(!split) return; MAIN.style.setProperty('--de-l',conf().ratio+'%'); MAIN.classList.toggle('de-narrow',narrow()); MAIN.dataset.deTab=tab;
  if(tabsEl) tabsEl.querySelectorAll('[data-dt]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.dt===tab)));
  if(split==='notemath'&&window.NOTEMATH&&NOTEMATH.app) requestAnimationFrame(()=>{ try{ NOTEMATH.app.canvas.resize(); NOTEMATH.app.canvas.invalidate(); }catch(e){} });
  if(split==='toan'&&ONSHOW.toan) try{ ONSHOW.toan(); }catch(e){}
  if(DE.editor) requestAnimationFrame(()=>{ try{ window.dispatchEvent(new Event('resize')); }catch(e){} placeSel(); }); }
function postTp(m){ const f=tpFrame(); if(f&&f.contentWindow) try{ f.contentWindow.postMessage(m,'*'); }catch(e){} }
/** chờ ToánPad trong khung sẵn sàng (có TPDE) rồi gọi fn */
function tpReady(fn,tries){ tries=tries||0; const f=tpFrame(); let ok=false; try{ ok=!!(f&&f.getAttribute('src')&&f.contentWindow&&f.contentWindow.TPDE); }catch(e){ ok=!!(f&&f.getAttribute('src')&&tries>8); }
  if(ok) return fn(); if(tries>60) return; setTimeout(()=>tpReady(fn,tries+1),150); }
function enable(board){ board=BOARD[board]?board:'notemath'; if(split&&split!==board) disable(true);
  split=board; saveConf({ on:true, board:board }); const el=boardEl(); if(!el) return;
  MAIN.classList.add('de-split'); MAIN.dataset.board=board; el.hidden=false; el.classList.add('de-board');
  if(!divider){ divider=document.createElement('div'); divider.id='deDivider'; divider.setAttribute('role','separator'); divider.setAttribute('aria-orientation','vertical'); divider.setAttribute('aria-label',t('Kéo để chỉnh tỉ lệ bảng và đề')); divider.tabIndex=0; wireDivider(divider); }
  MAIN.appendChild(divider);
  if(!tabsEl){ tabsEl=document.createElement('div'); tabsEl.id='deSplitTabs'; tabsEl.className='seg'; tabsEl.setAttribute('role','tablist');
    tabsEl.innerHTML='<button type="button" role="tab" data-dt="board">'+esc(t('Bảng'))+'</button><button type="button" role="tab" data-dt="exam">'+esc(t('Đề'))+'</button>';
    tabsEl.addEventListener('click',e=>{ const b=e.target.closest('[data-dt]'); if(b){ tab=b.dataset.dt; applyLayout(); } }); }
  MAIN.insertBefore(tabsEl,MAIN.firstChild);
  if(board==='notemath'&&window.NOTEMATH) NOTEMATH.start().then(()=>{ applyLayout(); watchNoteMath(); });
  if(board==='toan'){ if(ONSHOW.toan) try{ ONSHOW.toan(); }catch(e){} tpReady(()=>postTp({ toanpad:'deMode', on:true })); }
  paintSplitUI(); applyLayout(); grabLoop(); }
function disable(keepConf){ const el=split&&boardEl(); if(split==='toan') postTp({ toanpad:'deMode', on:false });
  if(el){ el.classList.remove('de-board'); el.hidden=curView!==BOARD[split].slice(2); }
  split=null; if(!keepConf) saveConf({ on:false }); MAIN.classList.remove('de-split','de-narrow'); delete MAIN.dataset.board; delete MAIN.dataset.deTab;
  if(divider) divider.remove(); if(tabsEl) tabsEl.remove(); hideGrab(); paintSplitUI();
  if(DE.editor) requestAnimationFrame(()=>window.dispatchEvent(new Event('resize'))); }
function wireDivider(d){ let on=false;
  d.addEventListener('pointerdown',e=>{ on=true; try{ d.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); });
  d.addEventListener('pointermove',e=>{ if(!on) return; const r=MAIN.getBoundingClientRect(), pct=Math.round(Math.max(20,Math.min(80,(e.clientX-r.left)/r.width*100))); saveConf({ ratio:pct }); MAIN.style.setProperty('--de-l',pct+'%'); });
  const up=()=>{ if(!on) return; on=false; applyLayout(); }; d.addEventListener('pointerup',up); d.addEventListener('pointercancel',up);
  d.addEventListener('keydown',e=>{ if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight') return; e.preventDefault(); saveConf({ ratio:Math.max(20,Math.min(80,conf().ratio+(e.key==='ArrowLeft'?-5:5))) }); applyLayout(); }); }
/* nút trên thanh công cụ của Soạn đề */
const tools=$('#deTools'); let splitBtn=null, boardSeg=null;
if(tools){ splitBtn=document.createElement('button'); splitBtn.type='button'; splitBtn.className='btn'; splitBtn.id='deSplit'; splitBtn.setAttribute('aria-pressed','false'); splitBtn.title=t('Soạn song song: bảng vẽ bên trái, đề bên phải; kéo hình từ bảng thả vào đề');
  splitBtn.textContent=t('Bảng ⇄ Đề'); splitBtn.addEventListener('click',()=>split?disable():enable(conf().board)); tools.appendChild(splitBtn);
  boardSeg=document.createElement('span'); boardSeg.className='de-grp'; boardSeg.id='deBoard'; boardSeg.hidden=true;
  boardSeg.innerHTML='<button type="button" class="btn" data-board="notemath">NoteMath</button><button type="button" class="btn" data-board="toan">ToánPad</button>';
  boardSeg.addEventListener('click',e=>{ const b=e.target.closest('[data-board]'); if(b) enable(b.dataset.board); }); tools.appendChild(boardSeg); }
function paintSplitUI(){ if(splitBtn) splitBtn.setAttribute('aria-pressed',String(!!split)); if(boardSeg){ boardSeg.hidden=!split; boardSeg.querySelectorAll('[data-board]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.board===split))); } }
/* chỉ khi cửa sổ thật sự đổi cỡ: applyLayout tự phát sự kiện resize giả cho trình soạn đề, nghe cả sự kiện giả thì thành vòng lặp mỗi khung hình (NoteMath bị xóa bảng vẽ liên tục – phiên bản 123) */
window.addEventListener('resize',e=>{ if(split&&e.isTrusted) applyLayout(); });

/* ================= bố cục đề cho hàm thả (resolveDrop) ================= */
function examLayout(){ const d=DE.doc(), idx=new Map(d.blocks.map((b,i)=>[b.id,i]));
  const pages=[...pagesEl.querySelectorAll('.de-page')].map(p=>{ const r=p.getBoundingClientRect(); return { left:r.left, top:r.top, right:r.right, bottom:r.bottom }; });
  const questions=[...pagesEl.querySelectorAll('.de-q[data-b]')].map(q=>{ const r=q.getBoundingClientRect(), s=q.querySelector('.de-sol'), sr=s&&s.getBoundingClientRect(); return { qid:q.dataset.b, top:r.top, bottom:r.bottom, sol:sr?{ top:sr.top, bottom:sr.bottom }:null }; });
  const blks=[...pagesEl.querySelectorAll('.de-body > .de-blk[data-b]')].filter(e=>idx.has(e.dataset.b)), gaps=[];
  blks.forEach((e,i)=>{ const r=e.getBoundingClientRect(), at=idx.get(e.dataset.b); if(i===0) gaps.push({ at:at, y:r.top });
    const nx=blks[i+1]; if(nx){ const r2=nx.getBoundingClientRect(); gaps.push({ at:idx.get(nx.dataset.b), y:r2.top<r.bottom?r.bottom:(r.bottom+r2.top)/2 }); } else gaps.push({ at:d.blocks.length, y:r.bottom }); });
  return { pages:pages, questions:questions, gaps:gaps }; }
/** toạ độ y của vạch chèn và khoảng ngang của nó */
function barFor(target){ if(!target) return null; const body=pagesEl.querySelector('.de-body'), br=body?body.getBoundingClientRect():null;
  if(target.where==='q'||target.where==='sol'){ const q=pagesEl.querySelector('.de-q[data-b="'+target.qid+'"]'); if(!q) return null; const bb=q.closest('.de-body').getBoundingClientRect();
    let y; if(target.where==='sol'){ y=q.querySelector('.de-sol').getBoundingClientRect().bottom; } else { const fs=[...q.children].filter(c=>c.classList.contains('de-fig')); const last=fs.length?fs[fs.length-1]:q.querySelector('.de-qs'); y=last.getBoundingClientRect().bottom; }
    return { y:y, left:bb.left, right:bb.right }; }
  const g=examLayout().gaps.find(x=>x.at===target.at); if(!g) return null; const near=[...pagesEl.querySelectorAll('.de-body')].map(b=>b.getBoundingClientRect()).find(r=>g.y>=r.top-30&&g.y<=r.bottom+30)||br; return near?{ y:g.y, left:near.left, right:near.right }:null; }

/* ================= kéo thả chung (F-B2, F-B3, chuyển hình F-B4) ================= */
let ghostEl=null, barEl=null;
function ghost(png){ if(!ghostEl){ ghostEl=document.createElement('img'); ghostEl.className='de-ghost'; ghostEl.alt=''; document.body.appendChild(ghostEl); } ghostEl.src=png; ghostEl.hidden=false; }
function bar(b){ if(!barEl){ barEl=document.createElement('div'); barEl.className='de-dropbar'; document.body.appendChild(barEl); } if(!b){ barEl.hidden=true; return; } barEl.hidden=false; barEl.style.left=b.left+'px'; barEl.style.top=(b.y-2)+'px'; barEl.style.width=(b.right-b.left)+'px'; }
/** payload: FigurePayload; opts.move = id hình đang chuyển chỗ; opts.from = khung gửi (ToánPad) để báo liên kết */
function startDrag(payload,x,y,opts){ drag=Object.assign({ payload:payload, target:null },opts||{}); ghost(payload.png); document.body.classList.add('de-dragging'); moveDrag(x,y); }
function moveDrag(x,y){ if(!drag) return; ghostEl.style.left=(x+12)+'px'; ghostEl.style.top=(y+12)+'px';
  if(split&&narrow()&&tab!=='exam'&&tabsEl){ const r=tabsEl.querySelector('[data-dt="exam"]').getBoundingClientRect(); if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){ tab='exam'; applyLayout(); } }
  const lay=(!split||!narrow()||tab==='exam')?examLayout():{ pages:[] };
  drag.target=L.resolveDrop(lay,{ x:x, y:y }); bar(barFor(drag.target)); }
function endDrag(x,y,cancel){ if(!drag) return; if(!cancel) moveDrag(x,y); const d=drag; drag=null; if(ghostEl) ghostEl.hidden=true; bar(null); document.body.classList.remove('de-dragging');
  if(cancel||!d.target) return null; return d.move?moveFigure(d.move,d.target):insert(d.payload,d.target,d.from); }
function insert(payload,target,fromFrame){ let id=null; const fig=L.figureFrom(payload,textW());
  if(!DE.commit(x=>{ id=L.insertFigure(x,target,fig,payload.png); },'Chèn hình')) { toast(t('Chưa chèn được hình.')); return null; }
  select(id); if(fromFrame&&payload.source&&payload.source.app==='toanpad'&&payload.source.link!=='snapshot') try{ fromFrame.postMessage({ toanpad:'deLink', figureId:id },'*'); }catch(e){}
  return id; }
/** Ảnh dán, thả hoặc chọn từ máy → Hình của đề. at: chỗ thả {x, y}; không có thì vào câu đang có con trỏ, không thì sau khối đang sửa. Ảnh lớn thu còn ≤ 2000 px. */
async function addImages(files,at){ const s=DE.sel(), d0=DE.doc(), B=s&&d0.blocks.find(b=>b.id===s.blockId); let tg=at?L.resolveDrop(examLayout(),at):null; if(!tg) tg=B&&B.kind==='question'?{where:s.field==='sol'?'sol':'q',qid:B.id}:{where:'block',at:B?d0.blocks.indexOf(B)+1:d0.blocks.length};
  let n=0; for(const f of [...files].filter(f=>/^image\//.test(f.type))){ let r=null; try{ r=await docAnh(f); }catch(e){} if(!r){ toast(t('Không đọc được ảnh')+(f.name?' “'+f.name+'”':'')+'.'); continue; } if(insert({png:r.url,natural:{w:r.w*2,h:r.h*2},source:{app:'anh',link:'snapshot',ref:{name:f.name||''}}},tg)) n++; if(tg.where==='block') tg.at++; }
  if(n) toast(t('Đã chèn hình vào đề.')); return n; }
function docAnh(f){ return new Promise((res,rej)=>{ const u=URL.createObjectURL(f), im=new Image(); im.onerror=()=>{ URL.revokeObjectURL(u); rej(new Error('ảnh')); };
    im.onload=()=>{ const w0=im.naturalWidth||600, h0=im.naturalHeight||400, k=Math.min(1,2000/Math.max(w0,h0)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w0*k)); c.height=Math.max(1,Math.round(h0*k)); const g=c.getContext('2d'), anhChup=f.type==='image/jpeg'; if(anhChup){ g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); } g.drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u);
      let r=c.toDataURL(anhChup?'image/jpeg':'image/png',0.9); /* ảnh chụp lưu dạng PNG quá nặng: đổi sang JPEG nền trắng */ if(!anhChup&&r.length>1.5e6){ const c2=document.createElement('canvas'); c2.width=c.width; c2.height=c.height; const g2=c2.getContext('2d'); g2.fillStyle='#fff'; g2.fillRect(0,0,c.width,c.height); g2.drawImage(c,0,0); const j=c2.toDataURL('image/jpeg',0.88); if(j.length<r.length*0.6) r=j; } res({url:r,w:c.width,h:c.height}); }; im.src=u; }); }
/* nút Chèn ảnh trên thanh công cụ */
(function(){ const tb=$('#deTable'); if(!tb) return; const b=document.createElement('button'), i=document.createElement('input'); b.type='button'; b.className='btn ic'; b.id='deImg'; b.title=t('Chèn ảnh từ máy (dán, thả ảnh vào đề cũng được)'); b.setAttribute('aria-label',t('Chèn ảnh')); b.innerHTML='<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13" rx="1.5"/><circle cx="7" cy="8" r="1.4"/><path d="M3 14.5l4.5-4 3 2.5 3-3.5 4 4.5"/></svg>';
  i.type='file'; i.accept='image/*'; i.multiple=true; i.hidden=true; i.id='deImgF'; b.addEventListener('mousedown',e=>e.preventDefault()); b.addEventListener('click',()=>i.click()); i.addEventListener('change',()=>{ const f=[...i.files]; i.value=''; if(f.length) addImages(f); }); tb.after(b,i); })();
function moveFigure(id,target){ let ok=false; DE.commit(x=>{ const f=L.removeFigure(x,id); if(!f) throw new Error('Không thấy hình'); const png=null; L.insertFigure(x,target,f,png); ok=true; },'Chuyển hình'); if(ok) select(id); return ok?id:null; }

/* ================= F-B2: tay nắm kéo từ NoteMath ================= */
function grabLoop(){ clearInterval(grabT); if(split!=='notemath') return hideGrab(); grabT=setInterval(placeGrab,120); }
function hideGrab(){ clearInterval(grabT); if(grabEl) grabEl.hidden=true; }
function placeGrab(){ if(split!=='notemath'||!window.NOTEMATH||!NOTEMATH.figure||drag) return; const s=NOTEMATH.figure.selection(), el=boardEl();
  const vis=s&&el&&!el.hidden&&(!narrow()||tab==='board')&&s.rect.width>0;
  if(!grabEl){ grabEl=document.createElement('button'); grabEl.type='button'; grabEl.id='deGrab'; grabEl.className='btn pri sm'; grabEl.textContent=t('⤴ Kéo vào đề'); grabEl.title=t('Giữ và kéo các đối tượng đang chọn thả vào đề'); grabEl.hidden=true; document.body.appendChild(grabEl); wireGrab(); }
  if(!vis){ grabEl.hidden=true; return; } grabEl.hidden=false; const r=s.rect, w=grabEl.offsetWidth||110;
  grabEl.style.left=Math.max(4,Math.min(innerWidth-w-4,r.left+r.width-w))+'px'; grabEl.style.top=Math.max(4,r.top-grabEl.offsetHeight-8)+'px'; grabEl._ref=s.ref; }
function wireGrab(){ let pid=null;
  grabEl.addEventListener('pointerdown',e=>{ const ref=grabEl._ref; if(!ref) return; const r=NOTEMATH.figure.render(ref); if(!r) return; e.preventDefault(); pid=e.pointerId; try{ grabEl.setPointerCapture(pid); }catch(_){}
    startDrag({ png:r.png, svg:null, natural:r.natural, source:{ app:'notemath', link:'live', ref:ref } },e.clientX,e.clientY); });
  grabEl.addEventListener('pointermove',e=>{ if(drag&&e.pointerId===pid) moveDrag(e.clientX,e.clientY); });
  grabEl.addEventListener('pointerup',e=>{ if(e.pointerId!==pid) return; pid=null; endDrag(e.clientX,e.clientY); });
  grabEl.addEventListener('pointercancel',e=>{ if(e.pointerId!==pid) return; pid=null; endDrag(0,0,true); }); }

/* ================= F-B3: tin nhắn từ ToánPad ================= */
function frameOf(src){ return [...document.querySelectorAll('#tpFrame,iframe[data-toanpad]')].find(f=>f.contentWindow===src)||null; }
const waits={};
window.addEventListener('message',e=>{ const d=e.data; if(!d||typeof d!=='object'||!d.de) return; const f=frameOf(e.source); if(!f) return; const r=f.getBoundingClientRect();
  if(d.de==='insert'&&d.payload){ const s=DE.sel(), doc=DE.doc(), q=s&&doc.blocks.find(b=>b.id===s.blockId&&b.kind==='question'); insert(d.payload,q?{ where:'q', qid:q.id }:{ where:'block', at:doc.blocks.length },e.source); toast(t('Đã chèn hình vào đề.')); return; }
  if(d.de==='drag-start'&&d.payload){ startDrag(d.payload,r.left+(+d.x||0),r.top+(+d.y||0),{ from:e.source }); return; }
  if(d.de==='drag-move'){ moveDrag(r.left+d.x,r.top+d.y); return; }
  if(d.de==='drag-end'){ endDrag(r.left+d.x,r.top+d.y); return; }
  if(d.de==='drag-cancel'){ endDrag(0,0,true); return; }
  if(d.de==='scene-changed'&&d.figureId&&d.payload){ liveUpdate(d.figureId,d.payload.png,d.payload.natural,d.payload.source&&d.payload.source.ref); return; }
  if((d.de==='scene'||d.de==='scene-set')&&d.reqId&&waits[d.reqId]){ waits[d.reqId](d); delete waits[d.reqId]; } });

/* ================= F-B4: chọn hình, chỉnh cỡ, căn lề ================= */
let selEl=null, sbar=null;
function figEl(id){ return pagesEl.querySelector('[data-fig="'+id+'"]'); }
function select(id){ selFig=id; placeSel(); const el=id&&figEl(id); if(el){ el.tabIndex=0; el.focus({ preventScroll:true }); const r=el.getBoundingClientRect(), sr=scroll.getBoundingClientRect(); if(r.top<sr.top||r.bottom>sr.bottom) el.scrollIntoView({ block:'center' }); } }
function deselect(){ selFig=null; placeSel(); }
function ensureSelUI(){ if(selEl) return; selEl=document.createElement('div'); selEl.className='de-figsel'; selEl.innerHTML=['nw','ne','sw','se'].map(k=>'<span class="de-fh" data-h="'+k+'"></span>').join(''); root.appendChild(selEl);
  sbar=document.createElement('div'); sbar.className='de-figbar'; sbar.setAttribute('role','toolbar'); sbar.setAttribute('aria-label',t('Chỉnh hình'));
  sbar.innerHTML='<button type="button" data-fa="left">'+esc(t('Trái'))+'</button><button type="button" data-fa="center">'+esc(t('Giữa'))+'</button><button type="button" data-fa="right">'+esc(t('Phải'))+'</button><span class="de-sep"></span>'+
    [25,50,75,100].map(v=>'<button type="button" data-fw="'+v+'">'+v+'%</button>').join('')+'<span class="de-sep"></span><button type="button" data-fx="open">'+esc(t('Mở lại để sửa'))+'</button><button type="button" data-fx="unlink">'+esc(t('Ngắt liên kết'))+'</button><button type="button" data-fx="del">'+esc(t('Xóa'))+'</button>';
  root.appendChild(sbar);
  sbar.addEventListener('mousedown',e=>e.preventDefault());
  sbar.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||!selFig) return; const id=selFig;
    if(b.dataset.fa) setFig(id,{ align:b.dataset.fa },'Căn lề hình');
    else if(b.dataset.fw) setFig(id,{ width:+b.dataset.fw/100 },'Cỡ hình');
    else if(b.dataset.fx==='del') delFig(id);
    else if(b.dataset.fx==='unlink') DE.commit(x=>{ const r=L.findFigure(x,id); if(r){ r.fig.source=r.fig.source||{}; r.fig.source.link='snapshot'; } },'Ngắt liên kết');
    else if(b.dataset.fx==='open') reopen(id); });
  selEl.addEventListener('pointerdown',e=>{ const hd=e.target.closest('[data-h]'); if(!hd||!selFig) return; e.preventDefault(); e.stopPropagation(); resizeStart(hd.dataset.h,e); }); }
function placeSel(){ ensureSelUI(); const el=selFig&&figEl(selFig), box=el&&el.querySelector('.de-figbox');
  if(!box||root.hidden||(split&&narrow()&&tab!=='exam')){ selEl.hidden=true; sbar.hidden=true; pagesEl.querySelectorAll('.de-fig.sel').forEach(x=>x.classList.remove('sel')); return; }
  pagesEl.querySelectorAll('.de-fig.sel').forEach(x=>{ if(x!==el) x.classList.remove('sel'); }); el.classList.add('sel');
  const r=box.getBoundingClientRect(); selEl.hidden=false; Object.assign(selEl.style,{ left:r.left+'px', top:r.top+'px', width:r.width+'px', height:r.height+'px' });
  const f=L.findFigure(DE.doc(),selFig), fg=f&&f.fig; sbar.hidden=false;
  sbar.querySelectorAll('[data-fa]').forEach(b=>b.setAttribute('aria-pressed',String(fg&&(fg.align||'center')===b.dataset.fa)));
  sbar.querySelectorAll('[data-fw]').forEach(b=>b.setAttribute('aria-pressed',String(fg&&Math.round((fg.width||0)*100)===+b.dataset.fw)));
  const live=fg&&fg.source&&fg.source.link!=='snapshot'; sbar.querySelector('[data-fx=unlink]').hidden=!live; sbar.querySelector('[data-fx=open]').hidden=!!(fg&&fg.source&&fg.source.app==='anh');
  const bw=sbar.offsetWidth, bh=sbar.offsetHeight; let top=r.top-bh-8; if(top<8) top=r.bottom+8; sbar.style.left=Math.max(8,Math.min(innerWidth-bw-8,r.left+r.width/2-bw/2))+'px'; sbar.style.top=top+'px'; }
function setFig(id,patch,label){ DE.commit(x=>{ const r=L.findFigure(x,id); if(!r) throw new Error('Không thấy hình'); if(patch.width!=null) patch.width=L.clampWidth(patch.width); Object.assign(r.fig,patch); },label); select(id); }
function delFig(id){ DE.commit(x=>{ if(!L.removeFigure(x,id)) throw new Error('Không thấy hình'); },'Xóa hình'); deselect(); }
let rs=null;
function resizeStart(h,e){ const el=figEl(selFig), box=el.querySelector('.de-figbox'), body=el.closest('.de-body')||el, br=box.getBoundingClientRect(), bw=body.getBoundingClientRect().width, f=L.findFigure(DE.doc(),selFig);
  rs={ id:selFig, h:h, br:br, bw:bw, align:(f&&f.fig.align)||'center', box:box, w:(f&&f.fig.width)||0.5, pid:e.pointerId }; try{ selEl.setPointerCapture(e.pointerId); }catch(_){} }
selPointer();
function selPointer(){ ensureSelUI();
  selEl.addEventListener('pointermove',e=>{ if(!rs||e.pointerId!==rs.pid) return; const B=rs.br; let px;
    if(rs.align==='center') px=Math.abs(e.clientX-(B.left+B.width/2))*2; else if(rs.h.indexOf('e')>=0) px=e.clientX-B.left; else px=B.right-e.clientX;
    rs.w=L.clampWidth(px/rs.bw); rs.box.style.width=Math.round(rs.w*100)+'%'; placeSel(); });
  const up=e=>{ if(!rs||e.pointerId!==rs.pid) return; const r=rs; rs=null; setFig(r.id,{ width:r.w },'Đổi cỡ hình'); };
  selEl.addEventListener('pointerup',up); selEl.addEventListener('pointercancel',up); }
/* bấm hình để chọn; kéo hình đang chọn để chuyển chỗ */
let press=null;
pagesEl.addEventListener('pointerdown',e=>{ const f=e.target.closest('.de-fig[data-fig]'); if(!f||!f.querySelector('img')) return; e.preventDefault(); const id=f.dataset.fig;
  if(selFig!==id){ select(id); return; } press={ id:id, x:e.clientX, y:e.clientY, pid:e.pointerId, el:f }; try{ f.setPointerCapture(e.pointerId); }catch(_){} });
pagesEl.addEventListener('pointermove',e=>{ if(!press||e.pointerId!==press.pid) return;
  if(!drag&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>6){ const r=L.findFigure(DE.doc(),press.id); if(!r) return; const png=DE.doc().assets[r.fig.assetId]; startDrag({ png:png, natural:r.fig.natural, source:r.fig.source },e.clientX,e.clientY,{ move:press.id }); }
  else if(drag) moveDrag(e.clientX,e.clientY); });
pagesEl.addEventListener('pointerup',e=>{ if(!press||e.pointerId!==press.pid) return; press=null; if(drag) endDrag(e.clientX,e.clientY); });
pagesEl.addEventListener('pointercancel',()=>{ press=null; if(drag) endDrag(0,0,true); });
document.addEventListener('pointerdown',e=>{ if(!selFig) return; if(e.target.closest('.de-fig[data-fig],.de-figsel,.de-figbar')) return; deselect(); },true);
pagesEl.addEventListener('keydown',e=>{ const f=e.target.closest&&e.target.closest('.de-fig[data-fig]'); if(!f||f.dataset.fig!==selFig) return;
  if(e.key==='Delete'||e.key==='Backspace'){ e.preventDefault(); delFig(selFig); }
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){ e.preventDefault(); const ord=['left','center','right'], r=L.findFigure(DE.doc(),selFig), i=ord.indexOf((r&&r.fig.align)||'center'), n=Math.max(0,Math.min(2,i+(e.key==='ArrowLeft'?-1:1))); if(n!==i) setFig(selFig,{ align:ord[n] },'Căn lề hình'); } });
scroll.addEventListener('scroll',()=>{ if(selFig) placeSel(); },{ passive:true });
window.addEventListener('resize',()=>{ if(selFig) placeSel(); });
DE.on('de:changed',()=>requestAnimationFrame(()=>{ if(selFig&&!L.findFigure(DE.doc(),selFig)) selFig=null; pagesEl.querySelectorAll('.de-fig[data-fig]').forEach(x=>{ if(x.querySelector('img')) x.tabIndex=-1; }); placeSel(); }));
DE.on('de:opened',()=>{ selFig=null; });

/* ================= F-B5: hình liên kết ================= */
/** cập nhật ảnh của hình (giữ width, align); không tạo bước hoàn tác */
function liveUpdate(id,png,natural,ref){ const r=L.findFigure(DE.doc(),id); if(!r||!png) return false; const f=r.fig; if(!f.source||f.source.link==='snapshot') return false;
  if(DE.doc().assets[f.assetId]===png&&!f.source.lost) return false;
  const patch=x=>{ const q=L.findFigure(x,id); if(!q) return; const fg=q.fig; let a=fg.assetId; if(!a||!x.assets[a]){ a=L.uid('as'); fg.assetId=a; } x.assets=x.assets||{}; x.assets[a]=png; if(natural) fg.natural={ w:+natural.w||0, h:+natural.h||0 }; if(ref&&fg.source&&fg.source.app==='toanpad') fg.source.ref=JSON.parse(JSON.stringify(ref)); delete fg.source.lost; };
  return DE.commit(x=>patch(x),'Hình liên kết tự cập nhật',{ noUndo:true, patch:patch }); }
function markLost(id){ const patch=x=>{ const q=L.findFigure(x,id); if(q&&q.fig.source) q.fig.source.lost=true; }; DE.commit(x=>patch(x),'Hình không còn liên kết',{ noUndo:true, patch:patch }); }
let nmT=0;
function watchNoteMath(){ if(nmOff||!window.NOTEMATH||!NOTEMATH.figure) return; nmOff=NOTEMATH.figure.onChange(()=>{ clearTimeout(nmT); nmT=setTimeout(syncNoteMath,500); }); }
function syncNoteMath(){ if(!window.NOTEMATH||!NOTEMATH.figure) return; L.allFigures(DE.doc()).forEach(f=>{ if(!f.source||f.source.app!=='notemath'||f.source.link==='snapshot') return;
  const st=NOTEMATH.figure.status(f.source.ref); if(st==='ok'){ const r=NOTEMATH.figure.render(f.source.ref); if(r) liveUpdate(f.id,r.png,r.natural); } else if(st==='missing'&&!f.source.lost) markLost(f.id); }); }
function reopen(id){ const r=L.findFigure(DE.doc(),id); if(!r) return; const f=r.fig, src=f.source||{};
  if(src.app==='toanpad'){ enable('toan'); tpReady(()=>{ postTp({ toanpad:'setScene', state:src.ref&&src.ref.state, figureId:src.link==='snapshot'?null:id, reqId:'r'+Date.now() }); }); return; }
  if(src.app==='notemath'){ enable('notemath'); if(!window.NOTEMATH){ toast(t('Chưa có phân hệ NoteMath.')); return; }
    NOTEMATH.figure.reveal(src.ref).then(ok=>{ if(ok) return; const st=NOTEMATH.figure.status(src.ref); if(st==='missing'){ if(!src.lost) markLost(id); toast(t('Đối tượng gốc của hình đã bị xóa: hình giữ ảnh cuối cùng.')); }
      else toast(t('Sổ NoteMath chứa hình đang không mở. Mở sổ đó trong NoteMath rồi bấm lại.')); }); return; }
  toast(t('Hình này không có nguồn để mở lại.')); }

/* ================= vòng đời ================= */
const prevShow=ONSHOW['soan-de'], prevHide=ONHIDE['soan-de'];
ONSHOW['soan-de']=()=>{ const r=prevShow&&prevShow(); const c=conf(); if(c.on) enable(c.board); if(window.NOTEMATH&&NOTEMATH.app) watchNoteMath(); return r; };
ONHIDE['soan-de']=()=>{ if(split){ const keep=split; disable(true); saveConf({ on:true, board:keep }); } deselect(); if(prevHide) prevHide(); };
DE.figure={ enable:enable, disable:disable, get split(){ return split; }, select:select, get selected(){ return selFig; }, examLayout:examLayout, startDrag:startDrag, moveDrag:moveDrag, endDrag:endDrag, insert:insert, addImages:addImages, liveUpdate:liveUpdate, syncNoteMath:syncNoteMath, reopen:reopen };
})();
