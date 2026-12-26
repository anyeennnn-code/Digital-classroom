/* ===== Soạn đề – phím điều hướng và chọn cả đề (từ phiên bản 129) =====
   ↑ ↓ ở dòng đầu / dòng cuối của ô sang ô phía trên / dưới (theo vị trí trên trang, cả ô bảng); ← → ở đầu / cuối ô sang ô liền kề; Delete ở cuối đoạn nối đoạn sau;
   Ctrl+A lần thứ hai chọn cả thân đề: chép (chữ và HTML), cắt, xóa, gõ hoặc dán đè. Mỗi ô là một vùng soạn riêng nên chưa kéo chuột chọn vắt qua nhiều đoạn được. */
(function(){
const L=window.DE_LOGIC, E=DE.editor; if(!E) return; const t=s=>I18N.t(s), P=E.pages, root=E.root; let ca=false;
const cacO=()=>[...P.querySelectorAll('.de-f')];
function dongConTro(el){ const s=getSelection(); if(!s.rangeCount) return null; const r=s.getRangeAt(0).cloneRange(); r.collapse(s.focusNode===r.startContainer&&s.focusOffset===r.startOffset); let q=r.getClientRects()[0]||null;
  if(!q){ const n=r.startContainer, k=n.nodeType===1?n.childNodes[r.startOffset]||n.childNodes[r.startOffset-1]:null; if(k&&k.getBoundingClientRect) q=k.getBoundingClientRect(); } return q&&q.height?q:el.getBoundingClientRect(); }
/** Vùng chữ thật của ô (các dòng), để biết con trỏ ở dòng đầu hay dòng cuối. */
function vung(el){ const r=document.createRange(); r.selectNodeContents(el); const a=[...r.getClientRects()].filter(x=>x.height); if(!a.length) return el.getBoundingClientRect(); return {top:Math.min(...a.map(x=>x.top)),bottom:Math.max(...a.map(x=>x.bottom))}; }
function datTai(el,x,y){ el.focus({preventScroll:true}); let n=null, o=0; if(document.caretPositionFromPoint){ const p=document.caretPositionFromPoint(x,y); if(p){ n=p.offsetNode; o=p.offset; } } else if(document.caretRangeFromPoint){ const r=document.caretRangeFromPoint(x,y); if(r){ n=r.startContainer; o=r.startOffset; } }
  if(n&&el.contains(n)&&!(n.nodeType===1?n:n.parentElement).closest('.m')){ const s=getSelection(), r=document.createRange(); r.setStart(n,o); r.collapse(true); s.removeAllRanges(); s.addRange(r); } else { const q=el.getBoundingClientRect(); E.setCaret(el,x>q.left+q.width/2?Infinity:0); } }
const hien=el=>{ const S=$('#deScroll').getBoundingClientRect(), r=el.getBoundingClientRect(); if(r.top<S.top+30||r.bottom>S.bottom-20) el.scrollIntoView({block:'nearest'}); };
function doc(el,len){ const c=dongConTro(el), v=vung(el); if(!c) return false; const h=Math.max(10,c.height); if(len?c.top>v.top+h*0.7:c.bottom<v.bottom-h*0.7) return false;
  const x=c.left, ks=cacO().filter(o=>o!==el).map(o=>({o:o,r:o.getClientRects().length?o.getBoundingClientRect():null})).filter(k=>k.r&&(len?k.r.bottom<=c.top+h*0.4:k.r.top>=c.bottom-h*0.4)); if(!ks.length) return false;
  /* hàng gần nhất, rồi ô gần nhất theo chiều ngang */
  const m=len?Math.max(...ks.map(k=>k.r.bottom)):Math.min(...ks.map(k=>k.r.top)), hang=ks.filter(k=>Math.abs((len?k.r.bottom:k.r.top)-m)<h*0.6), kc=k=>x<k.r.left?k.r.left-x:x>k.r.right?x-k.r.right:0, d=hang.sort((a,b)=>kc(a)-kc(b))[0].o;
  hien(d); const r=d.getBoundingClientRect(), g=vung(d); datTai(d,Math.max(r.left+1,Math.min(r.right-1,x)),len?g.bottom-h*0.4:g.top+h*0.4); return true; }
function ngang(el,trai){ const a=cacO(), i=a.indexOf(el), d=a[i+(trai?-1:1)]; if(!d) return false; d.focus({preventScroll:true}); E.setCaret(d,trai?Infinity:0); hien(d); return true; }
function xoaCuoi(el){ const b=el.dataset.b, d=DE.doc(), i=d.blocks.findIndex(x=>x.id===b), B=d.blocks[i], N=d.blocks[i+1]; if(el.dataset.f!=='para'||!N) return false; const n=L.ilen(B.content);
  if(N.kind==='paragraph'||(N.kind==='part'&&!n)){ E.xin({b:n?b:N.id,f:'para',off:n?n:0}); DE.commit(x=>{ if(n){ x.blocks[i].content=L.norm(x.blocks[i].content.concat(x.blocks[i+1].content)); x.blocks.splice(i+1,1); } else x.blocks.splice(i,1); },'Nối đoạn'); return true; }
  if(!n&&N.kind==='question'){ E.xin({b:N.id,f:'stem',off:0}); DE.commit(x=>{ x.blocks.splice(i,1); },'Xóa đoạn trống'); return true; } return false; }
/* ---------- chọn cả đề ---------- */
function chon(v){ if(ca===v) return; ca=v; P.classList.toggle('de-ca',v); }
function xoaHet(){ const p=L.para([]); chon(false); E.xin({b:p.id,f:'para',off:0}); DE.commit(x=>{ x.blocks=[p]; },'Xóa cả đề'); }
const x1=x=>x.t==='math'?'<span data-tex="'+esc(x.tex)+'"'+(x.display?' data-d="1"':'')+'>'+esc(L.plain([x]))+'</span>':x.t==='br'?'<br>':['b','i','u'].reduce((s,k)=>x[k]?'<'+k+'>'+s+'</'+k+'>':s,esc(x.s)), ih=c=>(c||[]).map(x1).join('');
function chep(e){ const ls=L.docToLines(DE.doc()); e.clipboardData.setData('text/plain',ls.map(l=>l.table?l.table.rows.map(r=>r.map(c=>L.plain(c.content).replace(/\s+/g,' ')).join('\t')).join('\n'):L.plain(l)).join('\n'));
  e.clipboardData.setData('text/html',ls.map(l=>l.table?'<table border="1">'+l.table.rows.map(r=>'<tr>'+r.map(c=>'<td>'+ih(c.content)+'</td>').join('')+'</tr>').join('')+'</table>':'<p>'+ih(l)+'</p>').join('')); e.preventDefault(); }
root.addEventListener('copy',e=>{ if(ca) chep(e); }); root.addEventListener('cut',e=>{ if(ca){ chep(e); xoaHet(); } });
root.addEventListener('paste',e=>{ if(!ca) return; xoaHet(); const el=P.querySelector('.de-p .de-f'); if(el){ e.preventDefault(); e.stopPropagation(); E.dan(el,e.clipboardData.getData('text/plain'),e.clipboardData.getData('text/html')); } },true);
document.addEventListener('pointerdown',()=>chon(false),true); DE.on('de:changed',()=>chon(false)); DE.on('de:opened',()=>chon(false));
P.addEventListener('compositionstart',()=>{ if(ca) xoaHet(); });
P.addEventListener('keydown',e=>{ const el=e.target; if(e.isComposing||!el.classList||!el.classList.contains('de-f')) return; const s=getSelection(), mod=e.ctrlKey||e.metaKey;
  if(mod&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='a'){ const r=s.rangeCount?s.getRangeAt(0):null, day=!L.ilen(E.readField(el))||(r&&!r.collapsed&&r.cloneContents().textContent.length>=el.textContent.length&&el.contains(r.startContainer)); if(day||ca){ e.preventDefault(); chon(true); } return; }
  if(ca){ if(mod||e.key==='Shift'||e.key==='Alt') return; if(e.key==='Delete'||e.key==='Backspace'){ e.preventDefault(); e.stopImmediatePropagation(); xoaHet(); return; } if(e.key.length===1||e.key==='Enter'){ xoaHet(); if(e.key==='Enter'){ e.preventDefault(); e.stopImmediatePropagation(); } return; } chon(false); }
  if(mod||e.altKey||e.shiftKey) return; if(!s.isCollapsed) return;
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){ if(doc(el,e.key==='ArrowUp')) e.preventDefault(); return; }
  if(e.key==='ArrowLeft'){ if(E.caret(el)===0&&ngang(el,true)) e.preventDefault(); return; }
  if(e.key==='ArrowRight'){ if(E.caret(el)>=L.ilen(E.readField(el))&&ngang(el,false)) e.preventDefault(); return; }
  if(e.key==='Delete'){ if(E.caret(el)>=L.ilen(E.readField(el))&&xoaCuoi(el)) e.preventDefault(); } },true);
E.chonCaDe=chon;
})();
