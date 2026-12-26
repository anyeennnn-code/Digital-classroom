/* ===== KHO: kho Thiết bị / Hóa chất của giao diện mới và khóa lắp ráp (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 6.1 – 6.2, TP13) =====
   Chỉ có khi cờ giao_dien_moi bật; phân hệ muốn dùng thì gọi KHO.bat(phân hệ, {khoa: có khóa lắp ráp}). danh_muc.js gọi giúp.
   Thẻ lật được: mặt sau có tên, mục đích (KHO.mucDich, tệp muc_dich.js của từng môn), thông số kỹ thuật (T[t].spec, T[t].props), cách dùng.
   Bài dựng sẵn: chỉ đo, chỉnh thông số, thả hóa chất; không thêm, bớt thiết bị, không đổi dây – trạng thái ở s.x['khoa_<bàn>'], s.x['tu_<bàn>'].
   Bài đã lưu trước đây không có hai khóa đó: tên trùng bài mẫu là bài dựng sẵn, còn lại là tự lắp.
   Khóa làm bằng cách bọc các hàm drop, connect, del… của LabCore, mô hình của môn không đổi. Hình có bề dày là hình vẽ có sẵn xếp nhiều lớp. */
if(window.GD&&GD.on&&window.GX&&window.THE) window.KHO=(function(){
const C=LabCore, PH={}, MD={}, IN=()=>!!PH[curView], INFO='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M12 11v6M12 7h0"/></svg>';
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const t_=s=>I18N.t(s);
/* ---- chế độ của bàn đang mở ---- */
const isTpl=n=>(C.def(C.cur).templates||[]).some(t=>t[0]===n);
function lock(){ const s=C.S(); if(!s||!C.canFinish()||(PH[curView]&&!PH[curView].khoa)) return false; const v=s.x['khoa_'+s.bench]; return v===undefined?!!C.title()&&isTpl(C.title()):!!v; }
const self=()=>{ const s=C.S(); return !!s&&!lock()&&(!!s.x['tu_'+s.bench]||!C.title()); };
function setLock(v,tu){ const s=C.S(); s.x['khoa_'+s.bench]=v?1:0; if(tu) s.x['tu_'+s.bench]=1; else delete s.x['tu_'+s.bench]; }
const NO='Bài dựng sẵn chỉ đo và chỉnh thông số. Bấm “Lắp thêm thiết bị” nếu muốn thay đổi bộ thí nghiệm.';
const o0={}; ['drop','connect','del','termAt','wireAt','applyTpl','clearBench','move','PRE'].forEach(k=>o0[k]=C[k]);
C.drop=(t,x,y,c)=>{ if(lock()&&C.T(t).kind!=='subst'){ if(!c){ toast(t_(NO)); return; } const s=C.S(), L=s.items.filter(o=>o.bench===s.bench&&o.t===t); if(!L.length) return; s.sel=L[(L.findIndex(o=>o.id===s.sel)+1)%L.length].id; s.selW=null; C.change(true); return; } return o0.drop(t,x,y,c); };
C.connect=(a,b)=>lock()?false:o0.connect(a,b); C.termAt=(x,y)=>lock()?null:o0.termAt(x,y); C.wireAt=(x,y)=>lock()?null:o0.wireAt(x,y);
C.del=()=>{ if(lock()){ if(C.S().sel) toast(t_(NO)); return; } return o0.del(); };
/* bài dựng sẵn: thiết bị đã mắc trong mạch đứng yên, bấm vào chỉ để chọn nên không tính là chạm dây có điện */
const fixed=o=>lock()&&!!o&&C.S().wires.some(w=>w.a[0]===o.id||w.b[0]===o.id);
C.move=(o,x,y)=>{ if(!fixed(o)) o0.move(o,x,y); }; C.PRE=(s,e)=>e.k==='touch'&&fixed(C.byId(e.id))?'':o0.PRE(s,e);
C.applyTpl=i=>{ const r=o0.applyTpl(i); if(C.canFinish()){ setLock(true); if(window.DANH_MUC) DANH_MUC.moBai(); } return r; };
C.clearBench=()=>{ o0.clearBench(); if(C.canFinish()&&IN()){ setLock(false,true); C.save(); } };
/* ---- hình có bề dày ---- */
function draw(g,o,W,H){ const tp=C.T(o.t); g.save(); const k=Math.min((W-6)/tp.w,(H-6)/tp.h,1.5); g.translate(W/2,H/2); g.scale(k,k); try{ tp.draw(g,o,C.S()); }catch(e){} g.restore(); }
function solid(o,W,H,n){ if(C.T(o.t).accepts) n=Math.min(n,3); const d=Math.min(2,window.devicePixelRatio||1), mk=()=>{ const c=document.createElement('canvas'); c.width=W*d; c.height=H*d; return c; }, a=mk(), g=a.getContext('2d'); g.scale(d,d); draw(g,o,W,H);
  const s=mk(), q=s.getContext('2d'); q.save(); q.scale(d,d); q.fillText=q.strokeText=()=>{}; draw(q,o,W,H); q.restore(); q.setTransform(1,0,0,1,0,0); /* lớp bề dày không vẽ chữ để nhãn khỏi nhòe */ q.globalCompositeOperation='source-atop'; q.fillStyle=C.T(o.t).accepts?'rgba(150,190,222,.75)':'rgba(24,52,84,.62)'; q.fillRect(0,0,s.width,s.height);
  const w=document.createElement('span'); w.className='g3'; w.style.cssText='width:'+W+'px;height:'+H+'px'; const b=document.createElement('span'); b.className='g3o'; w.appendChild(b);
  for(let i=n;i>0;i--){ const c=mk(); c.getContext('2d').drawImage(s,0,0); c.style.transform='translateZ('+(-i*1.5)+'px)'; b.appendChild(c); } a.style.transform='translateZ(0)'; b.appendChild(a); return w; }
const spare=t=>{ const tp=C.T(t); return {id:'icon',t:t,x:0,y:0,rot:0,p:JSON.parse(JSON.stringify(tp.p||{})),c:tp.accepts?{}:undefined,icon:true}; };
function tilt(w,e){ if(calm()) return; const r=w.getBoundingClientRect(); w.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*80+'deg'); w.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*50+'deg'); }
const rest=w=>{ w.style.removeProperty('--rx'); w.style.removeProperty('--ry'); };
/* ---- mặt sau ---- */
function specs(tp){ const L=[]; if(tp.spec) L.push(tp.spec); (tp.props||[]).forEach(p=>{ const u=p.u?' '+p.u:'', f=v=>String(v).replace('.',',').replace('-','−'); if(p.type==='range') L.push(t_(p.l)+': '+f(p.min)+' – '+f(p.max)+u); else if(p.type==='select'){ const O=p.o.map(x=>t_(x[1])); L.push(t_(p.l)+': '+(O.length>6?O.length+' '+t_('lựa chọn')+' ('+O.slice(0,3).join('; ')+'; …)':O.join('; '))); } }); return L; }
function back(t,btn){ const tp=C.T(t), md=(MD[C.cur]||{})[t], ch=tp.kind==='subst', L=specs(tp);
  return '<h4>'+esc(tp.n)+'</h4><dl><dt>'+(ch?'Đặc điểm':'Mục đích')+'</dt><dd>'+esc(md||tp.d||'')+'</dd>'+(ch&&!L.length?'':'<dt>'+(ch?'An toàn':'Thông số kỹ thuật')+'</dt><dd>'+(L.length?'<ul>'+L.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'Không có thông số điều chỉnh.')+'</dd>')+(md&&tp.d?'<dt>Cách dùng</dt><dd>'+esc(tp.d)+'</dd>':'')+'</dl><div class="gk-r">'+btn+'</div>'; }
function flip(el,swap){ if(calm()||!el.animate){ swap(); return; } const a=el.animate([{transform:'perspective(900px) rotateY(0)'},{transform:'perspective(900px) rotateY(90deg)'}],{duration:170,easing:'ease-in'}); a.onfinish=()=>{ swap(); el.animate([{transform:'perspective(900px) rotateY(-90deg)'},{transform:'perspective(900px) rotateY(0)'}],{duration:240,easing:'ease-out'}); }; }
/* ---- danh mục: k = 'eq' thiết bị, 'hc' hóa chất ---- */
let kind='eq', none=false; const io='IntersectionObserver' in window?new IntersectionObserver(E=>E.forEach(e=>{ if(e.isIntersecting){ io.unobserve(e.target); fillPic(e.target); } }),{rootMargin:'160px'}):null;
function fillPic(b){ if(b.querySelector('.g3')||!C.T(b.dataset.t)) return; const p=b.querySelector('.gk-p'); p.appendChild(solid(spare(b.dataset.t),92,72,C.T(b.dataset.t).kind==='subst'?4:7)); }
function card(t,n){ const tp=C.T(t), d=document.createElement('div'); d.className='gk'; d.dataset.t=t; d.innerHTML='<div class="gk-f"><button type="button" class="bitem'+(tp.kind==='subst'?' subst':'')+'" data-t="'+t+'"><span class="gk-p"></span><span class="gk-n">'+esc(tp.n)+'</span>'+(n>1?'<small class="gk-c">× '+n+'</small>':'')+'</button><button type="button" class="gk-i" aria-label="'+esc(t_('Thông tin'))+': '+esc(t_(tp.n))+'" title="Xem mặt sau: thông tin">'+INFO+'<span class="gk-v">Thông tin</span></button></div><div class="gk-b" hidden></div>'; const b=d.querySelector('.bitem'); if(io) io.observe(b); else fillPic(b); return d; }
function list(){ const s=C.S(), d=C.def(C.cur), q=($('#bdQ').value||'').trim().toLowerCase(), G=[], lk=lock(), want=t=>(C.T(t).kind==='subst')===(kind==='hc'), ok=t=>(!window.LABFLOW||LABFLOW.allowed(s,t))&&(!q||(C.T(t).n+' '+(C.T(t).d||'')).toLowerCase().includes(q));
  if(lk&&kind==='eq'){ const N={}; s.items.filter(o=>o.bench===s.bench).forEach(o=>{ N[o.t]=(N[o.t]||0)+1; }); G.push({n:'Thiết bị trong bài',items:Object.keys(N).filter(ok),N:N}); }
  else if(!(lk&&!s.items.some(o=>o.bench===s.bench&&C.T(o.t).accepts))) d.cats.filter(c=>!c.bench||c.bench===s.bench).forEach(c=>G.push({n:c.n,items:c.items.filter(t=>want(t)&&ok(t))}));
  return {G:G.filter(g=>g.items.length),q:q}; }
function render(box){ if(!IN()) return false; box.innerHTML=''; if(none){ box.innerHTML='<p class="gk-0">Chọn môn và chủ đề ở phía trên để mở kho thiết bị.</p>'; return true; }
  const r=list(); if(!r.G.length){ box.innerHTML='<p class="gk-0">'+(r.q?'Không tìm thấy. Hãy đổi từ khóa.':kind==='hc'?'Không có hóa chất':'Không có thiết bị')+'</p>'; return true; }
  r.G.forEach(c=>{ const key='bench.closed.'+C.cur+'.'+c.n, g=document.createElement('details'); g.className='bcat'; g.open=!store.get(key,false); g.addEventListener('toggle',()=>store.set(key,!g.open)); g.innerHTML='<summary>'+esc(c.n)+'<span>'+c.items.length+'</span></summary>'; const l=document.createElement('div'); l.className='bitems'; c.items.forEach(t=>l.appendChild(card(t,c.N&&c.N[t]))); g.appendChild(l); box.appendChild(g); }); return true; }
const box=$('#bdCat');
box.addEventListener('click',e=>{ const g=e.target.closest('.gk'); if(!g) return; const B=g.querySelector('.gk-b'), F=g.querySelector('.gk-f');
  if(e.target.closest('.gk-i')){ box.querySelectorAll('.gk.on').forEach(x=>{ if(x!==g) turn(x,false,true); }); turn(g,true); } else if(e.target.closest('[data-kb]')) turn(g,false); else if(e.target.closest('[data-ka]')) C.drop(g.dataset.t,null,null,true); });
function turn(g,v,now){ const B=g.querySelector('.gk-b'), F=g.querySelector('.gk-f'), go=()=>{ if(v) B.innerHTML=back(g.dataset.t,'<button type="button" class="btn sm" data-kb>Quay lại</button>'+(lock()&&C.T(g.dataset.t).kind!=='subst'?'<button type="button" class="btn sm pri" data-ka>Chọn trên bàn</button>':'<button type="button" class="btn sm pri" data-ka>'+(C.T(g.dataset.t).kind==='subst'?'Cho vào dụng cụ':'Đặt lên bàn')+'</button>')); g.classList.toggle('on',v); B.hidden=!v; F.hidden=v; if(!now){ const f=v?B.querySelector('[data-kb]'):F.querySelector('.gk-i'); f.focus({preventScroll:true}); if(v) g.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'}); } }; if(now) go(); else flip(g,go); }
box.addEventListener('pointermove',e=>{ const b=e.target.closest('.bitem'), w=b&&b.querySelector('.g3'); if(w) tilt(w,e); });
box.addEventListener('pointerout',e=>{ const b=e.target.closest('.bitem'); if(b&&!b.contains(e.relatedTarget)){ const w=b.querySelector('.g3'); if(w) rest(w); } });
/* ---- thiết bị đang chọn: hình xoay được bằng cách kéo, nút lật xem mặt sau ---- */
const P=$('#bdProps'), V3={}; let info=null;
function head(){ if(!IN()||P.querySelector('.gp')) return; const s=C.S(), o=s&&C.byId(s.sel), h=P.querySelector(':scope>h3'); if(!o||s.selW||!h) return; const tp=C.T(o.t), hint=P.querySelector(':scope>.hint'); if(hint) hint.remove();
  const d=document.createElement('div'); d.className='gp'; const st=document.createElement('div'); st.className='gp-s'; st.tabIndex=0; st.setAttribute('role','img'); st.setAttribute('aria-label',t_('Kéo để xoay hình')+': '+t_(tp.n)); st.title='Kéo để xoay hình';
  const w=solid(Object.assign({},o,{x:0,y:0,rot:0}),118,92,9), a=V3[o.id]=V3[o.id]||{x:10,y:-26}, put=()=>{ w.style.setProperty('--rx',a.x+'deg'); w.style.setProperty('--ry',a.y+'deg'); }; put(); st.appendChild(w); const r=document.createElement('div'); r.className='gp-t'; r.appendChild(h); r.insertAdjacentHTML('beforeend','<button type="button" class="btn sm" data-keep data-gi>'+INFO+'<span>Thông tin</span></button>'); d.append(st,r); P.prepend(d);
  let p=null; st.addEventListener('pointerdown',e=>{ p=[e.clientX,e.clientY,a.x,a.y]; st.setPointerCapture(e.pointerId); w.classList.add('hold'); }); st.addEventListener('pointermove',e=>{ if(!p) return; a.y=p[3]+(e.clientX-p[0])*.9; a.x=Math.max(-75,Math.min(75,p[2]-(e.clientY-p[1])*.7)); put(); }); const end=()=>{ p=null; w.classList.remove('hold'); }; st.addEventListener('pointerup',end); st.addEventListener('pointercancel',end);
  st.addEventListener('keydown',e=>{ const k={ArrowLeft:[0,-12],ArrowRight:[0,12],ArrowUp:[12,0],ArrowDown:[-12,0]}[e.key]; if(!k) return; e.preventDefault(); a.x=Math.max(-75,Math.min(75,a.x+k[0])); a.y+=k[1]; put(); });
  if(info===o.id) side(true,true); else info=null; }
function side(v,now){ const s=C.S(), o=C.byId(s.sel); if(!o) return; const go=()=>{ let b=P.querySelector('.gp-b'); info=v?o.id:null; if(v&&!b){ b=document.createElement('div'); b.className='gk-b gp-b'; b.innerHTML=back(o.t,'<button type="button" class="btn sm" data-keep data-gb>Quay lại</button>'); P.appendChild(b); } else if(!v&&b) b.remove(); P.classList.toggle('lat',v); if(!now){ const f=P.querySelector(v?'[data-gb]':'[data-gi]'); if(f) f.focus({preventScroll:true}); } }; if(now) go(); else flip(P,go); }
P.addEventListener('click',e=>{ if(e.target.closest('[data-gi]')) side(true); else if(e.target.closest('[data-gb]')) side(false); });
let rt=0; P.addEventListener('input',()=>{ clearTimeout(rt); rt=setTimeout(()=>{ const s=C.S(), o=C.byId(s.sel), w=P.querySelector('.gp .g3'); if(!o||!w) return; const n=solid(Object.assign({},o,{x:0,y:0,rot:0}),118,92,9); w.replaceChildren(...n.children); },90); });
new MutationObserver(()=>{ P.classList.toggle('lat',!!P.querySelector('.gp-b')); head(); }).observe(P,{childList:true});
return { bat:(v,o)=>{ PH[v]=o||{}; }, mucDich:(m,o)=>{ MD[m]=Object.assign(MD[m]||{},o); }, coMucDich:(m,t)=>!!(MD[m]||{})[t], render:render, lock:lock, self:self, setLock:setLock, set kind(k){ kind=k; }, get kind(){ return kind; }, set none(v){ none=v; }, get none(){ return none; }, turn:t=>{ const g=box.querySelector('.gk[data-t="'+t+'"]'); if(g) turn(g,true); return g; }, side:side, latNgay:(g,v)=>turn(g,v,true) };
})();
