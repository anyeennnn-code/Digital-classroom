/* ===== Soạn đề – trình soạn (F-A1, F-A2, F-A3, F-A5, F-A6) =====
   Mỗi ô sửa được là một phần tử contenteditable (class de-f, data-b = id khối, data-f = ô: para | stem | opt:i | sol | h:left | h:right).
   Gõ chữ: đọc lại ô thành Inline[] và DE.commit(…, {merge}) (không vẽ lại cả đề, chỉ đo lại cột phương án và chia lại trang).
   Thay đổi cấu trúc (thành câu hỏi, tách phương án, Enter, Backspace, dán…): commit rồi vẽ lại, đặt lại con trỏ theo (khối, ô, vị trí). */
(function(){
const L=window.DE_LOGIC, root=$('#v-soan-de'); if(!root) return;
const pagesEl=$('#dePages'), scroll=$('#deScroll'), side=$('#deSide'), main=$('#deMain'), status=$('#deStatus');
let started=false, focusReq=null, lightT=0, building=false, sidePane=null;
const openSol=new Set(), ONHIDE_T=[];
const t=s=>I18N.t(s);

/* ---------- DOM ↔ Inline[] ---------- */
const isMath=n=>n.nodeType===1&&n.classList&&n.classList.contains('m');
function readField(el){ const out=[];
  (function walk(node,fmt){ node.childNodes.forEach(c=>{
    if(c.nodeType===3){ const s=c.nodeValue.replace(/ /g,' ').replace(/[​﻿]/g,''); if(s) out.push(Object.assign({t:'text',s:s},fmt)); return; }
    if(c.nodeType!==1) return;
    if(isMath(c)){ out.push({t:'math',tex:c.dataset.tex||'',display:c.dataset.d==='1'}); return; }
    if(c.nodeName==='BR'){ if(c.nextSibling||c.parentNode!==el) out.push({t:'br'}); return; }
    const f=Object.assign({},fmt), n=c.nodeName, st=c.style||{};
    if(n==='B'||n==='STRONG'||/^(bold|[6-9]00)$/.test(st.fontWeight||'')) f.b=true;
    if(n==='I'||n==='EM'||st.fontStyle==='italic') f.i=true;
    if(n==='U'||/underline/.test(st.textDecoration||'')) f.u=true;
    if((n==='DIV'||n==='P')&&out.length&&out[out.length-1].t!=='br') out.push({t:'br'});
    walk(c,f); }); })(el,{b:false,i:false,u:false});
  while(out.length&&out[out.length-1].t==='br') out.pop(); return L.norm(out); }
/** Vị trí con trỏ trong ô (chữ tính từng ký tự, công thức, xuống dòng tính 1). */
function offsetIn(el,node,off){ let n=0, done=false;
  (function walk(x){ if(done) return;
    if(x===node&&x.nodeType===3){ n+=off; done=true; return; }
    if(x.nodeType===3){ n+=x.nodeValue.length; return; }
    if(x!==el&&isMath(x)){ if(x===node||x.contains(node)){ n+=1; done=true; return; } n+=1; return; }
    if(x.nodeName==='BR'){ n+=1; return; }
    if(x===node){ for(let i=0;i<off&&i<x.childNodes.length&&!done;i++) walk(x.childNodes[i]); done=true; return; }
    for(const c of x.childNodes){ walk(c); if(done) return; } })(el); return n; }
function caret(el){ const s=getSelection(); if(!s.rangeCount||!el.contains(s.focusNode)) return L.ilen(readField(el)); return offsetIn(el,s.focusNode,s.focusOffset); }
function setCaret(el,n){ const s=getSelection(), r=document.createRange(); let left=n, placed=false;
  (function walk(x){ if(placed) return;
    for(const c of [...x.childNodes]){ if(placed) return;
      if(c.nodeType===3){ if(left<=c.nodeValue.length){ r.setStart(c,left); placed=true; return; } left-=c.nodeValue.length; }
      else if(isMath(c)||c.nodeName==='BR'){ if(left===0){ r.setStartBefore(c); placed=true; return; } left-=1; if(left===0){ r.setStartAfter(c); placed=true; return; } }
      else walk(c); } })(el);
  if(!placed){ r.selectNodeContents(el); r.collapse(false); } else r.collapse(true); s.removeAllRanges(); s.addRange(r); }
const fieldEl=(b,f)=>pagesEl.querySelector('.de-f[data-b="'+b+'"][data-f="'+f+'"]');
function focusField(b,f,off){ if(f==='ans'||f==='code'){ const i=pagesEl.querySelector((f==='ans'?'.de-ansin':'.de-codein')+'[data-b="'+b+'"]'); if(!i) return false; i.focus({preventScroll:true}); const o=off==null?i.value.length:Math.min(off,i.value.length); try{ i.setSelectionRange(o,o); }catch(e){} return true; }
  const el=fieldEl(b,f); if(!el) return false; el.focus({preventScroll:true}); setCaret(el,off==null?Infinity:off); const r=el.getBoundingClientRect(), sr=scroll.getBoundingClientRect(); if(r.top<sr.top+20||r.bottom>sr.bottom-20) el.scrollIntoView({block:'center'}); return true; }

/* ---------- đọc/ghi mô hình ---------- */
const blkIdx=(d,id)=>d.blocks.findIndex(b=>b.id===id), blk=(d,id)=>d.blocks.find(b=>b.id===id);
function solToBlocks(inl){ const ps=[[]]; inl.forEach(x=>{ if(x.t==='br') ps.push([]); else ps[ps.length-1].push(x); }); return ps.filter(p=>p.length).map(p=>L.para(p)); }
function setField(d,b,f,content){
  if(b==='_header'){ const k=f.slice(2), lines=[[]]; content.forEach(x=>{ if(x.t==='br') lines.push([]); else lines[lines.length-1].push(x); }); d.header[k]=lines.map(l=>L.plain(l)).filter((s,i,a)=>s||i<a.length-1); return; }
  if(f.indexOf('tc:')===0){ const c=cellOf(f), T=L.findTable(d,c.tid); if(!T) throw new Error('Không thấy bảng '+c.tid); T.table.rows[c.r][c.c].content=content; return; }
  const B=blk(d,b); if(!B) throw new Error('Không thấy khối '+b);
  if(f==='para') B.content=content; else if(f==='stem') B.stem=content; else if(f==='sol') B.solution=solToBlocks(content).concat((B.solution||[]).filter(x=>x.kind==='figure'));
  else if(f.indexOf('opt:')===0) B.options[+f.slice(4)].content=content; }
/** "tc:<id bảng>:<hàng>:<cột>" → {tid, r, c} */
const cellOf=f=>{ const p=String(f).split(':'); return {tid:p[1],r:+p[2],c:+p[3]}; };
const cellF=(tid,r,c)=>'tc:'+tid+':'+r+':'+c;
const getContent=(B,f)=>f==='para'?B.content:f==='stem'?B.stem:f.indexOf('opt:')===0?B.options[+f.slice(4)].content:[];

/* ---------- vẽ ---------- */
function curPos(){ const a=document.activeElement; if(!a||!pagesEl.contains(a)||!a.classList) return null; if(a.classList.contains('de-f')) return {b:a.dataset.b,f:a.dataset.f,off:caret(a)};
  if(a.tagName==='INPUT'&&a.dataset.b) return {b:a.dataset.b,f:a.classList.contains('de-codein')?'code':'ans',off:a.selectionStart,inp:1}; return null; }
function rerender(){ const keep=focusReq||curPos(); focusReq=null; const sTop=scroll.scrollTop; let pages=null;
  try{ pages=DE.layout.buildSync(DE.doc(),{mode:'edit',openSol:openSol},pagesEl); }catch(e){ PHS.err('de_editor',e,'vẽ đề'); }
  fit(); toolbar(); scroll.scrollTop=sTop; if(keep) focusField(keep.b,keep.f,keep.off); markActive(); warnAnswers(); if(sidePane==='check') showCheck();
  if(pages&&pages.pending&&pages.pending.length) Promise.all(pages.pending).then(lightSoon); }
/** Sau khi gõ: vẽ công thức mới chèn, đo lại cột phương án câu đang sửa, chia lại trang (giữ nguyên con trỏ). */
function light(){ lightT=0; if(building) return; const a=document.activeElement, s=getSelection(), rng=s.rangeCount?[s.anchorNode,s.anchorOffset,s.focusNode,s.focusOffset]:null;
  pagesEl.querySelectorAll('.m:empty').forEach(m=>DE.math.render(m).then(()=>{ DE.layout.layoutOptions(m.closest('.de-q')||pagesEl); }));
  const q=a&&a.closest&&a.closest('.de-q'); if(q) DE.layout.layoutOptions(q);
  const els=[...pagesEl.querySelectorAll('.de-body > .de-blk')]; pagesEl.innerHTML=''; DE.layout.paginate(pagesEl,els,DE.doc());
  if(a&&pagesEl.contains(a)){ const isIn=a.tagName==='INPUT', ss=isIn?[a.selectionStart,a.selectionEnd]:null; a.focus({preventScroll:true}); if(isIn){ try{ a.setSelectionRange(ss[0],ss[1]); }catch(e){} } else if(rng) try{ s.setBaseAndExtent(rng[0],rng[1],rng[2],rng[3]); }catch(e){} }
  warnAnswers(); toolbar(); }
const lightSoon=()=>{ if(!lightT) lightT=requestAnimationFrame(light); };
function fit(){ const w=scroll.clientWidth-20, z=Math.min(1,Math.max(0.3,w/DE.layout.PW)); pagesEl.style.zoom=z<0.999?String(z):''; }
function warnAnswers(){ pagesEl.querySelectorAll('.de-ansin').forEach(i=>{ const w=i.parentNode.querySelector('.de-warn'); if(w) w.textContent=L.answerTooLong(i.value)?t('Đáp số dài quá 4 ký tự (tính cả dấu − và dấu ,)'):''; }); }
let lastCell=null;
function markActive(){ const a=document.activeElement, q=a&&a.closest?a.closest('.de-q'):null; pagesEl.querySelectorAll('.de-q.act').forEach(x=>{ if(x!==q) x.classList.remove('act'); }); if(q){ q.classList.add('act'); placeBar(q); }
  const w=a&&a.closest?a.closest('.de-tw'):null; pagesEl.querySelectorAll('.de-tw.act').forEach(x=>{ if(x!==w) x.classList.remove('act'); });
  if(w){ w.classList.add('act'); placeTBar(w); if(a.classList.contains('de-tc')){ lastCell=a; const al=(a.parentNode.style.textAlign||'center'); w.querySelectorAll('[data-tb^="al:"]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tb==='al:'+al))); } } }
/** Thanh của câu đặt ra ngoài lề phải trang nếu còn chỗ (không che câu phía trên); hẹp thì nằm trên câu. */
function placeBar(q){ const bar=q.querySelector('.de-qbar'), pg=q.closest('.de-page'); if(!bar||!pg) return; bar.style.left=''; bar.style.right=''; bar.style.top=''; bar.classList.add('out');
  const z=+pagesEl.style.zoom||1, pr=pg.getBoundingClientRect(), qr=q.getBoundingClientRect(), sr=scroll.getBoundingClientRect(), bw=bar.offsetWidth*z;
  if(pr.right+12*z+bw>sr.right-8) bar.classList.remove('out'); else { bar.style.left=((pr.right-qr.left)/z+12)+'px'; bar.style.right='auto'; bar.style.top='0px'; } }
/** Thanh của bảng: ở lề trái ngoài trang, ngang đầu bảng, nếu đủ chỗ (không che chữ, không đè thanh của câu ở lề phải); hẹp thì nằm ngay dưới bảng. */
function placeTBar(w){ const bar=w.querySelector('.de-tbar'), pg=w.closest('.de-page'); if(!bar||!pg) return; bar.style.left=''; bar.style.top=''; bar.classList.remove('phai'); bar.classList.add('out');
  const z=+pagesEl.style.zoom||1, pr=pg.getBoundingClientRect(), wr=w.getBoundingClientRect(), sr=scroll.getBoundingClientRect(), bw=bar.offsetWidth*z;
  if(pr.left-12*z-bw<sr.left+8){
    // giao diện mới có cột Cấu trúc đề nên lề trái hẹp: dùng lề phải, dưới thanh của câu nếu bảng nằm trong câu
    if(window.GD&&GD.on){ bar.classList.add('phai'); if(pr.right+(12+bar.offsetWidth)*z<=sr.right-8){ const q=w.closest('.de-q.act'), qb=q&&q.querySelector('.de-qbar.out'); bar.style.left=((pr.right-wr.left)/z+12)+'px'; bar.style.top=(qb?Math.max(0,(qb.getBoundingClientRect().bottom-wr.top)/z+8):0)+'px'; return; } bar.classList.remove('phai'); }
    bar.classList.remove('out'); return; }
  bar.style.left=((pr.left-wr.left)/z-12-bar.offsetWidth)+'px'; bar.style.top='0px'; }
function toolbar(){ const d=DE.doc(); $('#deUndo').disabled=!DE.canUndo(); $('#deRedo').disabled=!DE.canRedo(); const ti=$('#deTitle'); if(document.activeElement!==ti) ti.value=d.title||'';
  $('#deFont').value=String(d.page.fontSize_pt||12); $('#deNum').value=d.numbering.restartEachPart===false?'all':'part'; }

/* ---------- nhận dạng khi gõ (F-A1, F-A2, F-A4) ---------- */
function onInput(el){ const b=el.dataset.b, f=el.dataset.f; let content=readField(el); const off=caret(el);
  if(!DE.commit(d=>setField(d,b,f,content),'Gõ chữ',{merge:b+'|'+f,silent:true})) return;
  const mf=L.mathify(content);
  if(mf.changed){ focusReq={b:b,f:f,off:mf.caretAfter}; DE.commit(d=>setField(d,b,f,mf.inl),'Gõ công thức'); return; }
  if(b==='_header') return lightSoon();
  const d=DE.doc(), i=blkIdx(d,b), B=d.blocks[i];
  if(f.indexOf('opt:')===0&&B&&(B.qtype==='mc'||B.qtype==='tf')){ const k=+f.slice(4), letters=B.qtype==='tf'?'abcd':'ABCD', pre=letters[k]+(B.qtype==='tf'?') ':'. '), txt=pre+L.plain(content,'\uFFFC');
    const parts=L.splitOptionLine(txt,B.qtype); if(parts&&parts.length>1){
      const segs=parts.map(p=>[letters.indexOf(p.letter),L.trim(L.splitInl(L.splitInl(content,p.to-pre.length)[0],Math.max(0,p.from-pre.length))[1])]).filter(g=>g[0]>=k), lastS=segs[segs.length-1];
      focusReq={b:b,f:'opt:'+lastS[0],off:L.ilen(lastS[1])};
      DE.commit(x=>{ const q=blk(x,b); segs.forEach(g=>{ q.options[g[0]].content=g[1]; }); },'Tách phương án'); return; } }
  if(f==='para'&&B&&B.kind==='paragraph'){ const txt=L.plain(content,'￼'), prev=d.blocks[i-1];
    const qs=L.detectQuestionStart(txt);
    if(qs.matched){ const rest=L.splitInl(content,qs.cut)[1], q=L.question('essay',rest); focusReq={b:q.id,f:'stem',off:Math.max(0,off-qs.cut)};
      DE.commit(x=>{ x.blocks.splice(blkIdx(x,b),1,q); },'Thành câu hỏi'); return; }
    if(L.detectPartStart(txt).matched){ focusReq={b:b,f:'para',off:off}; DE.commit(x=>{ blk(x,b).kind='part'; delete blk(x,b).align; },'Thành tiêu đề phần'); return; }
    if(prev&&prev.kind==='question'){ const os=L.detectOptionStart(txt);
      if(os&&((os.kind==='mc'&&(os.letter==='A'||prev.qtype==='mc'))||(os.kind==='tf'&&(os.letter==='a'||prev.qtype==='tf')))){
        const parts=L.splitOptionLine(txt,os.kind)||[{letter:os.letter,from:os.cut,to:txt.length}], letters=os.kind==='tf'?'abcd':'ABCD';
        const segs=parts.map(p=>[letters.indexOf(p.letter),L.trim(L.splitInl(L.splitInl(content,p.to)[0],p.from)[1])]), lastS=segs[segs.length-1];
        focusReq={b:prev.id,f:'opt:'+lastS[0],off:L.ilen(lastS[1])};
        DE.commit(x=>{ const q=blk(x,prev.id); if(q.qtype!==os.kind) L.setQtype(q,os.kind); segs.forEach(g=>{ q.options[g[0]].content=g[1]; }); x.blocks.splice(blkIdx(x,b),1); },'Tách phương án'); return; }
      const an=L.detectAnswerLine(txt);
      if(an&&!(prev.options||[]).length&&/\s$/.test(txt)){ focusReq=null; DE.commit(x=>{ const q=blk(x,prev.id); L.setQtype(q,'sa'); q.answer=an.rest.trim(); x.blocks.splice(blkIdx(x,b),1); },'Thành câu trả lời ngắn');
        const fa=()=>{ const inp=pagesEl.querySelector('.de-ansin[data-b="'+prev.id+'"]'); if(inp&&document.activeElement!==inp){ inp.focus(); inp.setSelectionRange(inp.value.length,inp.value.length); } }; fa(); requestAnimationFrame(fa); return; } } }
  lightSoon(); }
/* ---------- Enter, Backspace ---------- */
function newParaAfter(id,content,align){ const p=L.para(content||[],align); DE.commit(x=>{ x.blocks.splice(blkIdx(x,id)+1,0,p); },'Đoạn mới'); return p; }
function onEnter(el){ const b=el.dataset.b, f=el.dataset.f, off=caret(el), content=readField(el), [left,right]=L.splitInl(content,off), d=DE.doc(), B=blk(d,b);
  if(b==='_header'||f==='sol'||f.indexOf('tc:')===0){ document.execCommand('insertLineBreak'); return; }
  if(f==='para'){ const p=L.para(right,B.kind==='paragraph'?B.align:'left'); focusReq={b:p.id,f:'para',off:0}; DE.commit(x=>{ setField(x,b,f,left); x.blocks.splice(blkIdx(x,b)+1,0,p); },'Xuống dòng'); return; }
  if(f==='stem'){ if((B.options||[]).length&&!right.length){ focusField(b,'opt:0'); return; }
    const p=L.para(right); focusReq={b:p.id,f:'para',off:0}; DE.commit(x=>{ setField(x,b,f,left); x.blocks.splice(blkIdx(x,b)+1,0,p); },'Xuống dòng'); return; }
  if(f.indexOf('opt:')===0){ const i=+f.slice(4); if(i<3){ focusField(b,'opt:'+(i+1)); return; } const p=L.para([]); focusReq={b:p.id,f:'para',off:0}; DE.commit(x=>{ x.blocks.splice(blkIdx(x,b)+1,0,p); },'Ra khỏi câu'); } }
/** Câu hỏi → đoạn văn: giữ chữ của đề bài; phương án, đáp số, lời giải thành các đoạn sau để không mất chữ. */
function questionToParas(q){ const out=[L.para(q.stem)]; (q.options||[]).forEach((o,i)=>{ if(L.plain(o.content).trim()) out.push(L.para([{t:'text',s:(q.qtype==='tf'?'abcd'[i]+') ':'ABCD'[i]+'. ')}].concat(o.content))); });
  if(q.qtype==='sa'&&q.answer) out.push(L.para(L.txt('Đáp án: '+q.answer))); (q.solution||[]).forEach(p=>out.push(L.para(p.content))); return out; }
function onBackspaceStart(el){ const b=el.dataset.b, f=el.dataset.f, d=DE.doc(), i=blkIdx(d,b), B=d.blocks[i];
  if(f.indexOf('tc:')===0) return true;
  if(b==='_header'||f==='sol') return false;
  if(f==='stem'){ const ps=questionToParas(B); focusReq={b:ps[0].id,f:'para',off:0}; DE.commit(x=>{ x.blocks.splice(blkIdx(x,b),1,...ps); },'Bỏ nhãn câu'); return true; }
  if(f.indexOf('opt:')===0){ const k=+f.slice(4); focusField(b,k?'opt:'+(k-1):'stem'); return true; }
  if(f==='para'){ if(B.kind==='part'){ focusReq={b:b,f:'para',off:0}; DE.commit(x=>{ blk(x,b).kind='paragraph'; blk(x,b).align='left'; },'Bỏ tiêu đề phần'); return true; }
    const prev=d.blocks[i-1]; if(!prev) return true;
    if(prev.kind==='paragraph'||prev.kind==='part'){ const n=L.ilen(prev.content); focusReq={b:prev.id,f:'para',off:n}; DE.commit(x=>{ const p=blk(x,prev.id); p.content=L.norm(p.content.concat(blk(x,b).content)); x.blocks.splice(blkIdx(x,b),1); },'Nối đoạn'); return true; }
    if(prev.kind==='question'){ const lastF=(prev.options||[]).length?'opt:3':'stem';
      if(!L.ilen(B.content)){ focusReq={b:prev.id,f:lastF,off:L.ilen(getContent(prev,lastF))}; DE.commit(x=>{ x.blocks.splice(blkIdx(x,b),1); },'Xóa đoạn trống'); return true; }
      focusField(prev.id,lastF); return true; } }
  return false; }
/* ---------- dán ---------- */
function onPaste(el,e){ const text=(e.clipboardData||window.clipboardData).getData('text/plain'); if(!text) return; e.preventDefault();
  if(L.isTSV(text)) return pasteTable(el,text);
  if(el.dataset.f.indexOf('tc:')===0){ document.execCommand('insertText',false,text.replace(/\s+/g,' ').trim()); return; }
  if(!/\n/.test(text.trim())){ document.execCommand('insertText',false,text.replace(/\s+/g,' ')); return; }
  const bs=L.parsePasted(text); if(!bs.length) return; const b=el.dataset.b, d=DE.doc(), B=blk(d,b);
  const replace=B&&B.kind==='paragraph'&&!L.ilen(readField(el)), lastB=bs[bs.length-1];
  focusReq={b:lastB.id,f:lastB.kind==='question'?((lastB.options||[]).length?'opt:3':'stem'):'para'};
  DE.commit(x=>{ const at=b==='_header'?0:blkIdx(x,b); if(replace) x.blocks.splice(at,1,...bs); else x.blocks.splice(at+1,0,...bs); },'Dán đề');
  toast(t('Đã nhận dạng')+' '+bs.filter(x=>x.kind==='question').length+' '+t('câu hỏi')+'.'); }

/* ---------- bảng số liệu (F-T1 … F-T4) ---------- */
/** Dán vùng ô từ Excel / Word: trong ô thì điền từ ô đó, ngoài bảng thì thành bảng mới. */
function pasteTable(el,text){ const b=el.dataset.b, f=el.dataset.f;
  if(f.indexOf('tc:')===0){ const c=cellOf(f), grid=L.parseTSV(text); let last=null;
    DE.commit(x=>{ const T=L.findTable(x,c.tid); last=L.fillTable(T.table,c.r,c.c,grid); },'Dán vào bảng'); if(last) focusField(b,cellF(c.tid,last.r,last.c)); return; }
  const tb=L.tableFromTSV(text); if(!tb) return;
  focusReq={b:null,f:cellF(tb.id,0,0),off:0};
  DE.commit(x=>{ const w=L.insertTable(x,b==='_header'?{blockId:x.blocks[0]&&x.blocks[0].id}:{blockId:b},tb); focusReq.b=w.blockId; },'Dán bảng');
  toast(t('Đã dán bảng')+' '+tb.rows.length+' × '+tb.rows[0].length+'.'); }
/** Chèn bảng r × c ở chỗ con trỏ (F-T1). */
function insertTable(r,c){ const t=L.newTable(r,c); const s=DE.sel();
  focusReq={b:null,f:cellF(t.id,0,0),off:0};
  DE.commit(x=>{ const B=s&&s.blockId&&blk(x,s.blockId); const w=L.insertTable(x,B?{blockId:B.id}:null,t); focusReq.b=w.blockId; },'Chèn bảng'); return t; }
/** Thao tác của thanh bảng trên ô đang chọn. */
function tableAct(act,el){ const b=el.dataset.b, c=cellOf(el.dataset.f), d=DE.doc(), T=L.findTable(d,c.tid); if(!T) return;
  const go=(r,cc)=>{ focusReq={b:b,f:cellF(c.tid,r,cc),off:0}; };
  const R=T.table.rows.length, C=T.table.rows[0].length;
  if(act==='rowAbove'){ if(R>=L.TMAXR) return toast(t('Bảng đã đủ')+' '+L.TMAXR+' '+t('hàng.')); go(c.r,c.c); DE.commit(x=>L.addRow(L.findTable(x,c.tid).table,c.r),'Thêm hàng'); return; }
  if(act==='rowBelow'){ if(R>=L.TMAXR) return toast(t('Bảng đã đủ')+' '+L.TMAXR+' '+t('hàng.')); go(c.r+1,c.c); DE.commit(x=>L.addRow(L.findTable(x,c.tid).table,c.r+1),'Thêm hàng'); return; }
  if(act==='colLeft'||act==='colRight'){ if(C>=L.TMAXC) return toast(t('Bảng đã đủ')+' '+L.TMAXC+' '+t('cột.')); const at=act==='colLeft'?c.c:c.c+1; go(c.r,at); DE.commit(x=>L.addCol(L.findTable(x,c.tid).table,at),'Thêm cột'); return; }
  if(act==='delRow'){ if(R<2) return toast(t('Bảng chỉ còn một hàng: bấm Xóa bảng này để bỏ cả bảng.')); go(Math.min(c.r,R-2),c.c); DE.commit(x=>L.delRow(L.findTable(x,c.tid).table,c.r),'Xóa hàng'); return; }
  if(act==='delCol'){ if(C<2) return toast(t('Bảng chỉ còn một cột: bấm Xóa bảng này để bỏ cả bảng.')); go(c.r,Math.min(c.c,C-2)); DE.commit(x=>L.delCol(L.findTable(x,c.tid).table,c.c),'Xóa cột'); return; }
  if(act==='header'){ go(c.r,c.c); DE.commit(x=>{ const tb=L.findTable(x,c.tid).table; tb.header=tb.header===false; },'Hàng tiêu đề'); return; }
  if(act==='border'){ go(c.r,c.c); DE.commit(x=>{ const tb=L.findTable(x,c.tid).table; tb.border=tb.border===false; },'Viền bảng'); return; }
  if(act.indexOf('al:')===0){ go(c.r,c.c); DE.commit(x=>{ L.findTable(x,c.tid).table.align[c.c]=act.slice(3); },'Căn cột'); return; }
  if(act==='delTable'){ const inQ=T.kind==='q', nb=!inQ&&(d.blocks[T.index+1]||d.blocks[T.index-1]);
    focusReq=inQ?{b:b,f:'stem',off:Infinity}:nb&&(nb.kind==='paragraph'||nb.kind==='part')?{b:nb.id,f:'para',off:0}:nb&&nb.kind==='question'?{b:nb.id,f:'stem',off:0}:null;
    DE.commit(x=>{ L.removeTable(x,c.tid); if(!x.blocks.length) x.blocks.push(L.para([])); },'Xóa bảng'); } }
/** Tab / Shift+Tab giữa các ô; Tab ở ô cuối thêm hàng. */
function tabCell(el,back){ const b=el.dataset.b, c=cellOf(el.dataset.f), T=L.findTable(DE.doc(),c.tid); if(!T) return; const R=T.table.rows.length, C=T.table.rows[0].length;
  let i=c.r*C+c.c+(back?-1:1); if(i<0) return;
  if(i>=R*C){ if(R>=L.TMAXR) return; focusReq={b:b,f:cellF(c.tid,R,0),off:0}; DE.commit(x=>L.addRow(L.findTable(x,c.tid).table,R),'Thêm hàng'); return; }
  focusField(b,cellF(c.tid,Math.floor(i/C),i%C),back?Infinity:0); }

/* ---------- sự kiện trên trang đề ---------- */
pagesEl.addEventListener('input',e=>{ const el=e.target;
  if(el.classList.contains('de-f')) return onInput(el);
  if(el.classList.contains('de-ansin')){ const b=el.dataset.b; DE.commit(x=>{ blk(x,b).answer=el.value; },'Đáp số',{merge:b+'|ans',silent:true}); warnAnswers(); return; }
  if(el.classList.contains('de-codein')){ DE.commit(x=>{ x.header.code=el.value; },'Mã đề',{merge:'code',silent:true}); } });
pagesEl.addEventListener('keydown',e=>{ const el=e.target; if(!el.classList||!el.classList.contains('de-f')) return;
  if(e.key==='Tab'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&el.dataset.f.indexOf('tc:')===0){ e.preventDefault(); tabCell(el,e.shiftKey); return; }
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){ e.preventDefault(); onEnter(el); return; }
  if(e.key==='Enter'&&e.shiftKey){ e.preventDefault(); document.execCommand('insertLineBreak'); return; }
  if(e.key==='Backspace'&&!e.isComposing){ const s=getSelection(); if(s.isCollapsed&&caret(el)===0){ if(onBackspaceStart(el)) e.preventDefault(); } } });
pagesEl.addEventListener('paste',e=>{ const el=e.target.closest&&e.target.closest('.de-f'); if(el) onPaste(el,e); });
pagesEl.addEventListener('focusin',e=>{ const el=e.target; markActive(); if(started&&el.classList&&el.classList.contains('de-f')&&el.dataset.b!=='_header') DE.setSel({blockId:el.dataset.b,field:el.dataset.f}); });
pagesEl.addEventListener('focusout',()=>setTimeout(markActive,0));
pagesEl.addEventListener('mousedown',e=>{ if(e.target.closest('[data-ol],[data-tf],[data-lay],[data-sol],[data-tb]')) e.preventDefault(); });
pagesEl.addEventListener('click',e=>{ const tb=e.target.closest('[data-tb]');
  if(tb){ const w=tb.closest('.de-tw'), a=document.activeElement; let el=a&&w.contains(a)&&a.classList.contains('de-f')?a:null;
    if(!el&&lastCell&&lastCell.closest('.de-tw')===w) el=lastCell; if(!el) el=w.querySelector('.de-tc.de-f'); if(el) tableAct(tb.dataset.tb,el); return; }
  const ol=e.target.closest('[data-ol]'), tf=e.target.closest('[data-tf]'), lay=e.target.closest('[data-lay]'), so=e.target.closest('[data-sol]'), m=e.target.closest('.m');
  const qid=x=>x.closest('.de-q').dataset.b, keep=curPos();
  if(ol&&ol.closest('.de-q').dataset.qt==='mc'){ const id=qid(ol), i=+ol.dataset.ol; focusReq=keep; DE.commit(x=>{ const q=blk(x,id), was=q.options[i].correct===true; q.options.forEach((o,j)=>{ o.correct=was?null:j===i; }); },'Chọn đáp án'); return; }
  if(tf){ const id=qid(tf), i=+tf.dataset.tf; focusReq=keep; DE.commit(x=>{ const o=blk(x,id).options[i]; o.correct=o.correct===null?true:o.correct===true?false:null; },'Chọn Đúng/Sai'); return; }
  if(lay){ const id=qid(lay), v=lay.dataset.lay; focusReq=keep; DE.commit(x=>{ blk(x,id).optionLayout=v==='auto'?'auto':+v; },'Xếp phương án'); return; }
  if(so){ const id=so.dataset.sol, d=DE.doc(), B=blk(d,id); if(openSol.has(id)&&!(B.solution||[]).length) openSol.delete(id); else openSol.add(id); focusReq={b:id,f:'sol',off:Infinity}; rerender(); return; }
  if(m&&DE.math.edit){ e.preventDefault(); DE.math.edit(m); } });
pagesEl.addEventListener('change',e=>{ const s=e.target.closest('[data-qt-sel]'); if(!s) return; const id=s.dataset.qtSel; focusReq={b:id,f:'stem',off:Infinity}; DE.commit(x=>{ L.setQtype(blk(x,id),s.value); },'Đổi loại câu'); });
pagesEl.addEventListener('keydown',e=>{ const ol=e.target.closest&&e.target.closest('[data-ol]'); if(ol&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); ol.click(); } });
root.addEventListener('beforeinput',e=>{ if(e.inputType==='historyUndo'){ e.preventDefault(); DE.undo(); } else if(e.inputType==='historyRedo'){ e.preventDefault(); DE.redo(); } });
root.addEventListener('keydown',e=>{ if(!(e.ctrlKey||e.metaKey)||e.altKey) return; const k=e.key.toLowerCase(); if(e.target.closest&&e.target.closest('.de-pop input,.de-pop textarea,#deTitle')) return;
  if(k==='z'&&!e.shiftKey){ e.preventDefault(); DE.undo(); } else if(k==='y'||(k==='z'&&e.shiftKey)){ e.preventDefault(); DE.redo(); } else if(k==='s'){ e.preventDefault(); DE.saveNow(); } });

/* ---------- thanh công cụ ---------- */
$('#deUndo').addEventListener('click',()=>DE.undo()); $('#deRedo').addEventListener('click',()=>DE.redo());
root.querySelectorAll('[data-cmd]').forEach(b=>{ b.addEventListener('mousedown',e=>e.preventDefault()); b.addEventListener('click',()=>{ document.execCommand(b.dataset.cmd); const a=document.activeElement; if(a&&a.classList.contains('de-f')) onInput(a); }); });
root.querySelectorAll('[data-align]').forEach(b=>{ b.addEventListener('mousedown',e=>e.preventDefault()); b.addEventListener('click',()=>{ const s=DE.sel(), d=DE.doc(), B=s&&blk(d,s.blockId); if(!B||B.kind!=='paragraph'){ toast(t('Đặt con trỏ vào một đoạn văn để căn lề.')); return; } focusReq=curPos(); DE.commit(x=>{ blk(x,B.id).align=b.dataset.align; },'Căn lề'); }); });
/* Nút Chèn bảng: khung chọn số hàng × số cột. */
(function(){ const btn=$('#deTable'); if(!btn) return; let pop=null;
  const close=()=>{ if(pop){ pop.remove(); pop=null; btn.setAttribute('aria-expanded','false'); } };
  btn.addEventListener('mousedown',e=>e.preventDefault());
  btn.addEventListener('click',()=>{ if(pop) return close(); pop=document.createElement('div'); pop.className='de-pop de-tpick'; pop.setAttribute('role','dialog'); pop.setAttribute('aria-label',t('Chèn bảng'));
    const GR=8, GC=10; let cells='';
    for(let i=1;i<=GR;i++) for(let j=1;j<=GC;j++) cells+='<button type="button" tabindex="-1" data-r="'+i+'" data-c="'+j+'" aria-label="'+i+' × '+j+'"></button>';
    pop.innerHTML='<div class="de-tp-h"><b>'+esc(t('Chèn bảng'))+'</b> <span class="de-tp-n">3 × 4</span></div><div class="de-tp-g" style="grid-template-columns:repeat('+GC+',minmax(0,22px))">'+cells+'</div>'
      +'<div class="de-tp-f"><label>'+esc(t('Số hàng'))+' <input type="number" id="deTpR" min="1" max="'+L.TMAXR+'" value="3"></label><label>'+esc(t('Số cột'))+' <input type="number" id="deTpC" min="1" max="'+L.TMAXC+'" value="4"></label><button type="button" class="btn pri" id="deTpOk">'+esc(t('Chèn'))+'</button></div>'
      +'<p class="hint">'+esc(t('Dán vùng ô chép từ Excel, Word vào đề cũng thành bảng.'))+'</p>';
    root.appendChild(pop); const r=btn.getBoundingClientRect(); pop.style.width='min(330px,calc(100vw - 24px))'; pop.style.top=(r.bottom+6)+'px'; pop.style.left=Math.max(12,Math.min(r.left,innerWidth-pop.offsetWidth-12))+'px'; btn.setAttribute('aria-expanded','true');
    const R=pop.querySelector('#deTpR'), C=pop.querySelector('#deTpC'), n=pop.querySelector('.de-tp-n');
    const paint=(rr,cc)=>{ n.textContent=rr+' × '+cc; pop.querySelectorAll('.de-tp-g button').forEach(x=>x.classList.toggle('on',+x.dataset.r<=rr&&+x.dataset.c<=cc)); };
    paint(3,4);
    const go=(rr,cc)=>{ close(); insertTable(rr,cc); };
    pop.addEventListener('mousedown',e=>{ if(e.target.closest('.de-tp-g')) e.preventDefault(); });
    pop.querySelector('.de-tp-g').addEventListener('mouseover',e=>{ const x=e.target.closest('[data-r]'); if(x){ R.value=x.dataset.r; C.value=x.dataset.c; paint(+x.dataset.r,+x.dataset.c); } });
    pop.querySelector('.de-tp-g').addEventListener('click',e=>{ const x=e.target.closest('[data-r]'); if(x) go(+x.dataset.r,+x.dataset.c); });
    const val=()=>[Math.max(1,Math.min(L.TMAXR,+R.value||1)),Math.max(1,Math.min(L.TMAXC,+C.value||1))];
    [R,C].forEach(i=>{ i.addEventListener('input',()=>{ const v=val(); paint(v[0],v[1]); }); i.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); go(...val()); } }); });
    pop.querySelector('#deTpOk').addEventListener('click',()=>go(...val()));
    pop.addEventListener('keydown',e=>{ if(e.key==='Escape'){ close(); btn.focus(); } });
    setTimeout(()=>R.focus({preventScroll:true}),0); });
  document.addEventListener('mousedown',e=>{ if(pop&&!pop.contains(e.target)&&e.target!==btn&&!btn.contains(e.target)) close(); });
  ONHIDE_T.push(close); })();
$('#deTitle').addEventListener('input',e=>DE.commit(x=>{ x.title=e.target.value; },'Tên đề',{merge:'title',silent:true}));
$('#deFont').addEventListener('change',e=>DE.commit(x=>{ x.page.fontSize_pt=+e.target.value; },'Cỡ chữ'));
$('#deNum').addEventListener('change',e=>DE.commit(x=>{ x.numbering.restartEachPart=e.target.value==='part'; },'Cách đánh số'));
$('#deNew').addEventListener('click',()=>{ openSol.clear(); DE.newDoc(); toast(t('Đã tạo đề mới.')); });
$('#deSaveF').addEventListener('click',()=>{ const d=L.gcAssets(L.clone(DE.doc())); DE.saveBlob(new Blob([JSON.stringify(d,null,1)],{type:'application/json'}),L.slug(d.title)+(window.claude?'.phsde.json':'.phsde')); });
$('#deOpenF').addEventListener('click',()=>$('#deFile').click());
$('#deFile').addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return; try{ const d=JSON.parse(await f.text()); openSol.clear(); DE.open(d); toast(t('Đã mở')+' “'+DE.doc().title+'”.'); }catch(er){ toast(t('Không mở được tệp: ')+er.message); } });
$('#deMine').addEventListener('click',()=>sidePane==='mine'?closeSide():showMine());
$('#deCheck').addEventListener('click',()=>sidePane==='check'?closeSide():showCheck());
function renderExporters(){ const box=$('#deExp'), ex=DE.exporters(); box.innerHTML=''; Object.keys(ex).forEach(k=>{ const b=document.createElement('button'); b.type='button'; b.className='btn pri'; b.textContent=t(ex[k].label); b.addEventListener('click',()=>{ try{ ex[k].run(); }catch(er){ PHS.err(k,er,'xuất đề'); toast(t('Xuất đề gặp lỗi.')); } }); box.appendChild(b); }); }
DE.on('de:exporters',renderExporters);

/* ---------- bảng bên: Kiểm tra đề, Đề của tôi ---------- */
function openSide(kind,html){ sidePane=kind; side.hidden=false; main.classList.add('side'); side.innerHTML=html; fit(); }
function closeSide(){ sidePane=null; side.hidden=true; main.classList.remove('side'); fit(); }
function showCheck(){ const d=DE.doc(), iss=L.checkExam(d), parts=d.blocks.some(b=>b.kind==='part');
  openSide('check','<h3>'+esc(t('Kiểm tra đề'))+'<button type="button" class="btn sm" data-close>'+esc(t('Đóng'))+'</button></h3>'+
    (iss.length?'<p class="hint">'+esc(t('Bấm một dòng để tới câu đó.'))+'</p><ul>'+iss.map(x=>'<li><button type="button" class="row-b" data-go="'+x.id+'"><b>'+esc(t('Câu'))+' '+x.k+(parts&&x.part?' ('+esc(t('Phần'))+' '+x.part+')':'')+'</b>: '+esc(t(x.msg))+'</button></li>').join('')+'</ul>'
      :'<p class="msg good">'+esc(t('Đề đủ đáp án, không có phương án trống.'))+'</p>')+
    '<p class="hint">'+d.blocks.filter(b=>b.kind==='question').length+' '+esc(t('câu hỏi'))+'.</p>'); }
async function showMine(){ const all=await DE.list(), cur=DE.doc().id;
  openSide('mine','<h3>'+esc(t('Đề của tôi'))+'<button type="button" class="btn sm" data-close>'+esc(t('Đóng'))+'</button></h3>'+(all.length?'<ul class="de-mine">'+all.map(x=>'<li class="'+(x.id===cur?'cur':'')+'" data-id="'+x.id+'"><b>'+esc(x.title||t('Đề chưa đặt tên'))+'</b><span class="hint">'+x.questions+' '+esc(t('câu'))+' · '+new Date(x.updated).toLocaleString(I18N.lang()==='en'?'en-GB':'vi-VN')+'</span><div class="row"><button class="btn" type="button" data-m="open">'+esc(t('Mở'))+'</button><button class="btn" type="button" data-m="ren">'+esc(t('Đổi tên'))+'</button><button class="btn" type="button" data-m="dup">'+esc(t('Nhân bản'))+'</button><button class="btn" type="button" data-m="del">'+esc(t('Xóa'))+'</button></div></li>').join('')+'</ul>':'<p class="hint">'+esc(t('Chưa có đề nào.'))+'</p>')); }
side.addEventListener('click',async e=>{ if(e.target.closest('[data-close]')) return closeSide();
  const go=e.target.closest('[data-go]'); if(go){ focusField(go.dataset.go,'stem'); markActive(); return; }
  const m=e.target.closest('[data-m]'); if(!m) return; const li=m.closest('li'), id=li.dataset.id;
  if(m.dataset.m==='open'){ await DE.saveNow(); openSol.clear(); await DE.openId(id); showMine(); }
  if(m.dataset.m==='dup'){ const d=await DE.getStored(id); if(!d) return; d.id=L.uid('ex'); d.title=(d.title||'')+' ('+t('bản sao')+')'; d.meta.updated=Date.now(); await DE.putStored(d); showMine(); }
  if(m.dataset.m==='del'){ if(m.dataset.sure!=='1'){ m.dataset.sure='1'; m.textContent=t('Bấm lần nữa để xóa'); return; } if(id===DE.doc().id){ toast(t('Không xóa được đề đang mở.')); return; } await DE.remove(id); showMine(); }
  if(m.dataset.m==='ren'){ const b=li.querySelector('b'); const inp=document.createElement('input'); inp.type='text'; inp.value=b.textContent; inp.setAttribute('aria-label',t('Tên đề')); b.replaceWith(inp); inp.focus(); inp.select();
    const done=async()=>{ const v=inp.value.trim(); if(!v) return showMine(); if(id===DE.doc().id) DE.commit(x=>{ x.title=v; },'Đổi tên'); else { const d=await DE.getStored(id); if(d){ d.title=v; await DE.putStored(d); } } await DE.saveNow(); showMine(); };
    inp.addEventListener('keydown',ev=>{ if(ev.key==='Enter'){ ev.preventDefault(); done(); } if(ev.key==='Escape') showMine(); }); inp.addEventListener('blur',done,{once:true}); } });

/* ---------- vòng đời ---------- */
DE.on('de:changed',p=>{ status.textContent=t('Đang lưu…'); if(p.silent){ lightSoon(); return; } rerender(); });
DE.on('de:opened',()=>{ openSol.clear(); });
DE.on('de:saved',p=>{ status.textContent=p.ok?t('Đã lưu')+' '+new Date().toLocaleTimeString(I18N.lang()==='en'?'en-GB':'vi-VN',{hour:'2-digit',minute:'2-digit'}):t('Chưa lưu được vào máy'); });
DE.on('math:ready',()=>rerender());
window.addEventListener('resize',()=>{ if(!root.hidden) fit(); });
async function start(){ if(started){ fit(); return; } started=true; const last=store.get('soande.last',null); let d=null;
  if(last&&last.id) d=await DE.openId(last.id);
  if(!d){ const all=await DE.list(); if(all.length){ d=await DE.openId(all[0].id); if(last&&last.id!==all[0].id) last.blockId=null; } }
  if(!d){ DE.newDoc(); } if(last&&d&&last.blockId) focusReq={b:last.blockId,f:last.field||'stem',off:last.offset}; else focusReq=null;
  renderExporters(); rerender(); }
/* F-A6: ghi nhớ chỗ con trỏ để lần sau mở lại đúng chỗ. */
let posT=0; document.addEventListener('selectionchange',()=>{ if(!started||root.hidden) return; clearTimeout(posT); posT=setTimeout(()=>{ const p=curPos(); if(p&&p.b!=='_header'&&!p.inp) store.set('soande.last',{id:DE.doc().id,blockId:p.b,field:p.f,offset:p.off}); },250); });
ONSHOW['soan-de']=()=>start();
ONHIDE['soan-de']=()=>{ ONHIDE_T.forEach(f=>f()); if(started) DE.saveNow(); };
window.addEventListener('pagehide',()=>{ if(started) DE.saveNow(); });

/* Chỗ nối cho de_math (bảng ký hiệu, sửa công thức) và kiểm thử. */
DE.editor={ insertTable:insertTable, rerender:rerender, focusField:focusField, readField:readField, caret:caret, setCaret:setCaret, onInput:onInput, root:root, pages:pagesEl,
  /** Sửa công thức đang có (span.m) thành tex mới; tex rỗng thì xóa. */
  updateMath(span,tex){ const el=span.closest('.de-f'); if(!el) return; if(!tex) span.remove(); else { span.dataset.tex=tex; span.innerHTML=''; } const b=el.dataset.b, f=el.dataset.f, c=readField(el);
    focusReq={b:b,f:f,off:null}; DE.commit(x=>setField(x,b,f,c),'Sửa công thức'); },
  /** Chèn công thức tại con trỏ (ô đang sửa gần nhất); trả về span vừa chèn. */
  insertMath(tex,display){ let el=document.activeElement; if(!(el&&el.classList&&el.classList.contains('de-f'))){ const s=DE.sel(); el=s&&fieldEl(s.blockId,s.field); if(el){ el.focus(); setCaret(el,Infinity); } }
    if(!el){ toast(t('Đặt con trỏ vào đề trước khi chèn công thức.')); return null; }
    const id='m'+Date.now().toString(36); document.execCommand('insertHTML',false,'<span class="m'+(display?' disp':'')+'" contenteditable="false" data-tex="'+esc(tex)+'"'+(display?' data-d="1"':'')+' id="'+id+'"></span>​');
    const sp=document.getElementById(id); if(sp) sp.removeAttribute('id'); onInput(el); return sp; } };
})();
