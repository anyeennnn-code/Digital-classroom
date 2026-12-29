/* ===== Giao diện mới: điều khiển dùng chung (TP4 danh sách chọn, TP5 nhóm nút, TP6 thanh trượt có nút − / +, TP7 công tắc) =====
   Ô gốc (select, input) vẫn còn trong trang, chỉ ẩn đi: nút mới đổi giá trị ô gốc rồi phát sự kiện, nên mã của phân hệ không phải sửa.
   GX.run(vùng) đổi mọi ô trong vùng; GX.auto('bộ chọn') tự đổi cả ô được vẽ ra sau; GX.undo(vùng) trả ô gốc về như cũ.
   Đặt data-gx-goc cho ô hoặc vùng muốn giữ ô gốc. Cờ giao diện mới tắt thì không làm gì. */
if(GD.on) window.GX=(function(){
const DN='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const on=()=>GD.on, AU=[];
const fire=(el,t)=>el.dispatchEvent(new Event(t,{bubbles:true}));
/* nhãn cho trình đọc màn hình: dịch từng phần vì câu ghép không có trong từ điển */
const T=x=>typeof I18N!=='undefined'?I18N.t(x):x;
const nameOf=el=>{ const l=(el.id&&document.querySelector('label[for="'+el.id+'"]'))||el.closest('label'); return el.getAttribute('aria-label')||(l?[...l.childNodes].filter(n=>n!==el&&!(n.contains&&n.contains(el))).map(n=>n.textContent).join(' ').trim():'')||el.title||(typeof I18N!=='undefined'?I18N.t('Lựa chọn'):'Lựa chọn'); };
const cur=el=>{ const o=el.options[el.selectedIndex]; return o?o.textContent:''; };
/* ---- danh sách chọn ---- */
let pop=null, who=null;
function shut(back){ if(!pop) return; pop.remove(); pop=null; const b=who&&who.nextElementSibling; if(b) b.setAttribute('aria-expanded','false'); if(back&&b&&b.isConnected) b.focus(); who=null; }
function open(el){ const was=who===el; shut(); if(was) return; const b=el.nextElementSibling, r=b.getBoundingClientRect(); who=el; b.setAttribute('aria-expanded','true');
  pop=document.createElement('div'); pop.className='gc-lst gx-pop'; pop.setAttribute('role','listbox'); pop.setAttribute('aria-label',T(nameOf(el)));
  pop.innerHTML=[...el.options].map((o,i)=>'<button type="button" class="gc-op" role="option" data-i="'+i+'" aria-selected="'+(i===el.selectedIndex)+'"'+(o.disabled?' disabled':'')+'>'+(o.dataset.c?'<span><em class="gx-tag" style="background:'+o.dataset.c+'">'+esc(o.textContent)+'</em></span>':'<span>'+esc(o.textContent)+'</span>')+'</button>').join('');
  (el.closest('dialog')||document.body).appendChild(pop); const w=Math.max(r.width,220), h=Math.min(pop.scrollHeight+4,360), dn=innerHeight-r.bottom-12, up=dn<Math.min(h,200)&&r.top>dn;
  pop.style.cssText='position:fixed;right:auto;min-width:0;width:'+w+'px;left:'+Math.max(8,Math.min(r.left,innerWidth-w-8))+'px;max-height:'+Math.max(120,Math.min(360,up?r.top-14:dn))+'px;'+(up?'top:auto;bottom:'+(innerHeight-r.top+6)+'px':'top:'+(r.bottom+6)+'px');
  const s=pop.querySelector('[aria-selected=true]')||pop.querySelector('.gc-op'); if(s){ s.focus({preventScroll:true}); s.scrollIntoView({block:'nearest'}); }
  pop.addEventListener('click',e=>{ const o=e.target.closest('[data-i]'); if(o) set(el,+o.dataset.i); });
  pop.addEventListener('keydown',e=>{ if(e.key==='Escape'||e.key==='Tab'){ e.preventDefault(); shut(true); return; } const d={ArrowDown:1,ArrowUp:-1}[e.key]; if(!d) return; e.preventDefault(); const O=[...pop.querySelectorAll('.gc-op:not(:disabled)')], i=O.indexOf(document.activeElement); O[(i+d+O.length)%O.length].focus(); }); }
function set(el,i){ const id=el.id, ok=el.isConnected; shut(true); if(!ok) return; el.selectedIndex=i; fire(el,'input'); fire(el,'change'); if(el.isConnected) mark(el); else if(id){ const n=document.getElementById(id), b=n&&n.nextElementSibling; if(b&&b.focus) setTimeout(()=>{ const x=document.getElementById(id); (x&&x.nextElementSibling||b).focus(); },0); } }
/* lựa chọn có data-c (môn học) thì ô chọn tô theo màu đó */
const tint=(el,b)=>{ const o=el.options[el.selectedIndex], c=o&&o.dataset.c; b.classList.toggle('gx-c',!!c); b.style.setProperty('--c',c||'transparent'); };
function mark(el){ const b=el.nextElementSibling; if(!b) return; if(b.classList.contains('gx-g')) [...b.children].forEach((x,i)=>x.setAttribute('aria-checked',String(i===el.selectedIndex))); else if(b.classList.contains('gx-s')){ b.firstChild.textContent=cur(el); b.setAttribute('aria-label',T(nameOf(el))+': '+T(cur(el))); b.disabled=el.disabled; tint(el,b); } }
function sel(el){ el.dataset.gx='1'; el.classList.add('gx-n'); el.tabIndex=-1; el.setAttribute('aria-hidden','true'); const O=[...el.options], n=O.reduce((a,o)=>a+o.textContent.length,0), pr=!!el.closest('#bdProps,.gx-hep');
  const few=pr?O.length<=4&&n<=26:O.length<=3&&n<=16, moi=O[0]&&O[0].value===''&&/^(Chọn|Choose)/.test(O[0].textContent); let b; /* mục đầu là lời nhắc “Chọn…” thì luôn dùng danh sách */
  if(few&&!moi&&O.length>1){ b=document.createElement('div'); b.className='gx-g'; b.setAttribute('role','radiogroup'); b.setAttribute('aria-label',T(nameOf(el))); b.innerHTML=O.map((o,i)=>'<button type="button" role="radio" data-i="'+i+'" aria-checked="'+(i===el.selectedIndex)+'"'+(el.disabled?' disabled':'')+'>'+esc(o.textContent)+'</button>').join(''); b.addEventListener('click',e=>{ const x=e.target.closest('[data-i]'); if(x){ e.preventDefault(); set(el,+x.dataset.i); } }); b.addEventListener('keydown',e=>{ const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]; if(!d||el.disabled) return; e.preventDefault(); const n=O.length, i=(el.selectedIndex+d+n)%n; set(el,i); const y=el.nextElementSibling; if(y&&y.children[i]) y.children[i].focus(); }); }
  else { b=document.createElement('button'); b.type='button'; b.className='gx-s'; b.disabled=el.disabled; b.setAttribute('aria-haspopup','listbox'); b.setAttribute('aria-expanded','false'); b.innerHTML='<span>'+esc(cur(el))+'</span>'+DN; const lb=nameOf(el); b.setAttribute('aria-label',T(lb)+': '+T(cur(el))); b.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); open(el); }); tint(el,b); }
  el.after(b); el.addEventListener('focus',()=>{ const f=b.matches('button')?b:b.querySelector('[aria-checked=true]')||b.firstChild; if(f) f.focus(); }); el.addEventListener('change',()=>mark(el)); }
/* ---- thanh trượt ---- */
const fill=el=>{ const a=+el.min||0, z=el.max===''?100:+el.max; el.style.setProperty('--f',(z>a?(el.value-a)/(z-a)*100:0)+'%'); };
function range(el){ el.dataset.gx='1'; if(el.offsetHeight>el.offsetWidth) return; /* thanh dọc của ô cận cảnh giữ nguyên */ el.classList.add('gx-r'); fill(el); el.addEventListener('input',()=>fill(el)); if(!el.closest('#bdProps .ctl,.gx-hep .ctl')) return;
  const mk=(t,d,l)=>{ const b=document.createElement('button'); b.type='button'; b.className='gx-b'; b.textContent=t; b.disabled=el.disabled; b.setAttribute('aria-label',T(l)+' '+T(nameOf(el))); b.dataset.keep2='1'; b.onclick=e=>{ e.preventDefault(); const v=el.value; d>0?el.stepUp():el.stepDown(); if(el.value!==v) fire(el,'input'); }; return b; };
  el.before(mk('−',-1,'Giảm')); (el.nextElementSibling||el).after(mk('+',1,'Tăng')); /* giữ <output> ngay sau thanh trượt: labcore ghi số vào nextElementSibling */ }
const goc=el=>!el.closest('[data-gx-goc]');
function run(root){ if(!on()) return; const T=q=>[...root.querySelectorAll(q)].filter(goc); T('select:not([data-gx]):not([multiple])').forEach(sel); T('input[type=range]:not([data-gx])').forEach(range); if(who&&!who.isConnected) shut(); }
/* rời phân hệ: trả ô gốc về như cũ vì Thí nghiệm STEM dùng chung bàn */
function undo(root){ shut(); root.querySelectorAll('.gx-s,.gx-g,.gx-b').forEach(x=>x.remove()); root.querySelectorAll('[data-gx]').forEach(x=>{ delete x.dataset.gx; x.classList.remove('gx-n','gx-r'); x.removeAttribute('aria-hidden'); x.tabIndex=0; }); }
document.addEventListener('pointerdown',e=>{ if(pop&&!e.target.closest('.gx-pop')&&!(who&&who.nextElementSibling&&who.nextElementSibling.contains(e.target))) shut(); });
document.addEventListener('scroll',e=>{ if(pop&&!(e.target.closest&&e.target.closest('.gx-pop'))) shut(); },true); addEventListener('resize',()=>shut());
new MutationObserver(m=>{ if(AU.length&&m.some(x=>x.addedNodes.length)) quet(); }).observe(document.body,{subtree:true,childList:true});
function quet(){ AU.forEach(q=>document.querySelectorAll(q).forEach(run)); }
function auto(q){ if(!on()||AU.includes(q)) return; AU.push(q); quet(); }
return {run:run,undo:undo,auto:auto,mark:el=>{ if(el&&el.dataset.gx) mark(el); }}; /* mark: mã tự đổi giá trị ô chọn thì gọi để nút mới ghi lại cho đúng */
})();
