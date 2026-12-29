/* ===== Khung nền tảng: tiện ích chung, điều hướng, biểu đồ, kết nối ToánPad ===== */
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));   /* thoát cả nháy đơn: an toàn cả khi thuộc tính viết bằng nháy đơn */
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function vn(v,d){ if(typeof v!=='number'||!isFinite(v)) return '—'; let r=+v.toFixed(d==null?2:d); if(Object.is(r,-0)) r=0; return String(r).replace('.',',').replace('-','−'); }
const lc=s=>{ s=String(s); const w=s.split(/\s/)[0], r=w.slice(1); return w&&w[0]!==w[0].toLowerCase()&&r===r.toLowerCase()&&!/[0-9₀-₉]/.test(w)?s.charAt(0).toLowerCase()+s.slice(1):s; };
const numIn=s=>{ const v=parseFloat(String(s).replace(',','.').replace('−','-')); return isFinite(v)?v:NaN; };
const store={ get(k,d){ try{ const v=localStorage.getItem('phs.'+k); return v==null?d:JSON.parse(v); }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem('phs.'+k,JSON.stringify(v)); }catch(e){} } };
const cap=name=>(window.claude&&window.claude.use)?window.claude.use(name).catch(()=>null):Promise.resolve(null);

/* ----- sổ lỗi theo module: mỗi module ghi lỗi riêng, lỗi của module này không dừng module khác.
   PHS.err(module, lỗi, nơi xảy ra) ghi lỗi; PHS.guard(module, hàm, nơi) bọc một hàm; PHS.status() in bảng tình trạng (gõ trong Console). ----- */
const PHS=(function(){ const E={}, seen={};
  function err(mod,e,where){ const k=mod+'|'+(where||''); seen[k]=(seen[k]||0)+1; const L=E[mod]=E[mod]||[]; L.push({at:Date.now(),where:where||'',msg:String(e&&e.message||e)}); if(L.length>50) L.shift();
    if(seen[k]<=3) console.error('[module '+mod+(where?' · '+where:'')+']',e); }
  function guard(mod,fn,where){ return function(){ try{ return fn.apply(this,arguments); }catch(e){ err(mod,e,where); } }; }
  function status(){ const M=window.__MODS||[], rows=M.map(m=>({module:m[0],ten:m[1],phan_he:m[2]||'',tai:window.__MOD&&window.__MOD[m[0]]?'đã tải':(window.__DEPFAIL&&window.__DEPFAIL[m[0]]?'chờ '+window.__DEPFAIL[m[0]]:'LỖI'),loi_luc_chay:(E[m[0]]||[]).length}));
    Object.keys(E).filter(k=>!M.some(m=>m[0]===k)).forEach(k=>rows.push({module:k,ten:'',phan_he:'',tai:'',loi_luc_chay:E[k].length})); if(console.table) console.table(rows); return rows; }
  return {err:err,guard:guard,status:status,errors:m=>m?(E[m]||[]):E}; })();

/* ----- điều hướng theo #hash ----- */
/* cờ liên kết sang ToánPad, Giả lập máy tính (phiên bản 111, docs/lien-ket/SPEC.md F1): tắt cờ thì không có nút, chữ, khung, tin nhắn nào của liên kết đó.
   giao_dien_moi (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 9.3): giao diện mới, mặc định tắt; bật thì <html> có lớp gdm và khung ToánPad nạp TPSRC có #gdm.
   mophong_tach_lop (docs/mo-phong/SPEC-TACH-LOP.md mục 8): Mô phỏng tách bài theo lớp, 132 bài, bật mặc định từ phiên bản 141; có sự cố thì đổi thành false ở dòng dưới, trang trở lại 91 bài.
   Đặt window.PHS_FLAGS trước khi trang nạp để ghi đè từng cờ. */
const PHS_FLAGS=window.PHS_FLAGS=Object.assign({mophong_casio:true,mophong_toanpad:true,thinghiem_casio:true,thinghiem_toanpad:true,stem_toanpad:true,mophong_tach_lop:true},window.PHS_FLAGS||{});
const TPSRC='toanpad.html'+(PHS_FLAGS.giao_dien_moi?'#gdm':'');
const VIEWS=['notemath','soan-de','mo-phong','phan-tu','thi-nghiem','stem','toan','video','may-tinh','phieu'], ONSHOW={}, ONHIDE={};
let curView='';
function route(){ let h=(location.hash||'').slice(1).split('/')[0]; /* phần sau dấu / do phân hệ tự đọc, vd. #mo-phong/<id mục> */ if(VIEWS.indexOf(h)<0||!$('#v-'+h)) h=VIEWS[0];
  if(h===curView) return; if(curView&&ONHIDE[curView]) try{ ONHIDE[curView](); }catch(e){ PHS.err(curView,e,'rời phân hệ'); }
  curView=h; VIEWS.forEach(v=>{ const el=$('#v-'+v); if(el) el.hidden=v!==h; });
  $$('#side a').forEach(a=>{ if(a.dataset.v===h) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  if(ONSHOW[h]) try{ const r=ONSHOW[h](); if(r&&r.catch) r.catch(e=>PHS.err(h,e,'mở phân hệ')); }catch(e){ PHS.err(h,e,'mở phân hệ'); }
  try{ backBtn(h); }catch(e){ PHS.err('core',e,'nút quay lại'); }
  window.scrollTo(0,0); if(typeof SHELL!=='undefined') SHELL.menu(false); }
window.addEventListener('hashchange',route);

/* ----- nút “Quay lại” sau khi một phân hệ gửi số liệu sang ToánPad / Giả lập máy tính (docs/lien-ket/SPEC.md F2).
   PHS.back.set(hash, nhãn, chỉ hiện ở các phân hệ này?) trước khi chuyển trang; đầu phân hệ đích có nút “← Quay lại: nhãn”, bấm thì về rồi xóa. ----- */
const BACK_TO=['toan','may-tinh'];
PHS.back=(function(){ let cur=store.get('back',null);
  return { set(hash,label,o){ cur={hash:String(hash),label:String(label||'')}; if(o) cur.o=o; store.set('back',cur); if(curView&&(o||BACK_TO).indexOf(curView)>=0) backBtn(curView); },
    get:()=>cur, clear(){ cur=null; store.set('back',null); $$('.vhead .phs-back').forEach(b=>b.remove()); } }; })();
function backBtn(view){ $$('.vhead .phs-back').forEach(b=>b.remove()); const b=PHS.back.get(); if(!b||(b.o||BACK_TO).indexOf(view)<0||b.hash.split('/')[0]===view) return;
  const hd=$('#v-'+view+' .vhead'); if(!hd) return; const T=s=>window.I18N?I18N.t(s):s;
  const btn=document.createElement('button'); btn.type='button'; btn.className='btn phs-back'; btn.textContent='← '+T('Quay lại')+': '+T(b.label);
  btn.title=T('Quay lại bài đang làm'); btn.onclick=()=>{ const to=b.hash; PHS.back.clear(); location.hash=to; }; hd.appendChild(btn); }

/* ----- giao diện sáng/tối dùng chung: THEME.get() 'system'|'light'|'dark', THEME.set(v), THEME.on(fn). Lưu ở store 'theme'.
   'system' bỏ data-theme (theo hệ thống hoặc claude.ai). Khung ToánPad nhận { toanpad:'theme' }. ----- */
const THEME=(function(){ const ln=[], OK=['system','light','dark']; let cur=store.get('theme','system'); if(OK.indexOf(cur)<0) cur='system';
  function apply(){ const r=document.documentElement; if(cur==='system') r.removeAttribute('data-theme'); else r.dataset.theme=cur;
    const f=document.getElementById('tpFrame'); if(f&&f.contentWindow&&f.getAttribute('src')) try{ f.contentWindow.postMessage({ toanpad:'theme', theme:cur },'*'); }catch(e){} }
  function set(v){ if(OK.indexOf(v)<0) v='system'; if(v===cur) return; cur=v; store.set('theme',v); apply(); ln.forEach(f=>{ try{ f(v); }catch(e){ PHS.err('core',e,'đổi giao diện'); } }); }
  apply(); return { get:()=>cur, set:set, on:f=>{ ln.push(f); }, apply:apply }; })();
window.THEME=THEME;

/* ----- khung trang: nút menu trên điện thoại, nút chọn giao diện, biểu tượng ở đầu mỗi phân hệ ----- */
const SHELL=(function(){ const rail=$('#rail'), btn=$('#menuBtn');
  function menu(open){ if(!rail||!btn) return; if(open==null) open=!rail.classList.contains('open'); rail.classList.toggle('open',open); btn.setAttribute('aria-expanded',String(open)); }
  if(btn) btn.addEventListener('click',e=>{ e.stopPropagation(); menu(); });
  document.addEventListener('click',e=>{ if(rail&&rail.classList.contains('open')&&!rail.contains(e.target)) menu(false); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&rail&&rail.classList.contains('open')){ menu(false); if(btn) btn.focus(); } });
  /* hộp Cài đặt (ngôn ngữ, giao diện) ở chân thanh phân hệ hẹp */
  const setBtn=$('#setBtn'), rpop=$('#rpop');
  function setPop(open){ if(!rail||!setBtn) return; if(open==null) open=!rail.classList.contains('setopen'); rail.classList.toggle('setopen',open); setBtn.setAttribute('aria-expanded',String(open)); }
  if(setBtn) setBtn.addEventListener('click',e=>{ e.stopPropagation(); setPop(); });
  document.addEventListener('click',e=>{ if(rail&&rail.classList.contains('setopen')&&!(rpop&&rpop.contains(e.target))) setPop(false); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&rail&&rail.classList.contains('setopen')){ setPop(false); setBtn.focus(); } });
  function icons(){ $$('#side a[data-v]').forEach(a=>{ const sec=$('#v-'+a.dataset.v), hd=sec&&$('.vhead',sec), ic=$('.ic svg',a); if(!hd||!ic||$('.vic',hd)) return;
    const s=document.createElement('span'); s.className='vic'; s.setAttribute('aria-hidden','true'); s.style.setProperty('--mc',a.style.getPropertyValue('--mc')); s.appendChild(ic.cloneNode(true)); hd.insertBefore(s,hd.firstChild); }); }
  function start(){ const tb=$('#themeSeg'); if(tb&&!tb.childElementCount){ seg(tb,[['system','Tự động'],['light','Sáng'],['dark','Tối']],THEME.get(),k=>THEME.set(k));
      THEME.on(v=>$$('button',tb).forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===v)))); }
    icons(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
  return { menu:menu, start:start, settings:setPop }; })();
window.SHELL=SHELL;

/* ----- phân đoạn (seg) dùng chung ----- */
function seg(box,items,cur,onPick){ box.setAttribute('role','tablist'); box.innerHTML=items.map(it=>'<button type="button" role="tab" data-k="'+it[0]+'" aria-selected="'+(it[0]===cur)+'">'+esc(it[1])+'</button>').join('');
  box.onclick=e=>{ const b=e.target.closest('[data-k]'); if(!b) return; $$('button',box).forEach(x=>x.setAttribute('aria-selected',String(x===b))); onPick(b.dataset.k); }; }

/* ----- canvas sắc nét theo mật độ điểm ảnh ----- */
function fitCanvas(cv,h){ const r=cv.getBoundingClientRect(), d=window.devicePixelRatio||1, W=Math.max(10,r.width), H=h||r.height||W*0.6; if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){ cv.width=Math.round(W*d); cv.height=Math.round(H*d); } const c=cv.getContext('2d'); c.setTransform(d,0,0,d,0,0); return {c:dichCv(c),W:W,H:H}; }
function nice(raw){ const p=Math.pow(10,Math.floor(Math.log10(raw))), m=raw/p; return (m<=1?1:m<=2?2:m<=5?5:10)*p; }
/* drawChart: series = [{pts:[[x,y]], color, type:'line'|'dot'|'bar', w, dash}] */
/* giao diện mới, English: chữ vẽ trên canvas qua bộ dịch (chữ không có bản dịch thì giữ nguyên) */
function dichCv(c){ if(!PHS_FLAGS.giao_dien_moi||c.__dich||!window.I18N) return c; c.__dich=true; const P=CanvasRenderingContext2D.prototype; ['fillText','strokeText','measureText'].forEach(k=>{ c[k]=function(s){ const a=[].slice.call(arguments); if(I18N.lang()==='en') a[0]=I18N.t(String(s)); return P[k].apply(c,a); }; }); return c; }
function drawChart(cv,o){ const f=fitCanvas(cv), c=f.c, W=f.W, H=f.H, ink=css('--ink'), mut=css('--muted'), ln=css('--line'), so=o.vn||vn; /* o.vn: cách viết số riêng của phân hệ */
  c.clearRect(0,0,W,H); const L=o.ylab?62:46, R=12, T=12, B=o.xlab&&!o.cats?50:34; let {x0,x1,y0,y1}=o;
  if(y0===undefined||y1===undefined){ let lo=1e300, hi=-1e300; o.series.forEach(s=>s.pts.forEach(p=>{ if(isFinite(p[1])){ lo=Math.min(lo,p[1]); hi=Math.max(hi,p[1]); } })); if(lo>hi){ lo=0; hi=1; } if(o.zero!==false){ lo=Math.min(lo,0); } if(hi-lo<1e-9){ hi+=1; lo-=o.zero===false?1:0; } const pad=(hi-lo)*(o.legend?0.16:0.08); y0=y0===undefined?lo-(o.zero!==false&&lo===0?0:pad):y0; y1=y1===undefined?hi+pad:y1; }
  const X=x=>L+(x-x0)/(x1-x0)*(W-L-R), Y=y=>H-B-(y-y0)/(y1-y0)*(H-T-B);
  c.font='12px '+css('--f-body'); c.lineWidth=1; c.strokeStyle=ln; c.fillStyle=mut;
  const sy=nice((y1-y0)/5), sx=o.xstep||nice((x1-x0)/Math.max(3,Math.floor((W-L)/70)));
  c.textAlign='right'; c.textBaseline='middle';
  for(let v=Math.ceil(y0/sy)*sy; v<=y1+1e-9; v+=sy){ const yy=Math.round(Y(v))+.5; c.beginPath(); c.moveTo(L,yy); c.lineTo(W-R,yy); c.stroke(); c.fillText(so(+v.toPrecision(10),4),L-6,yy); }
  c.textAlign='center'; c.textBaseline='top';
  if(!o.cats) for(let v=Math.ceil(x0/sx)*sx; v<=x1+1e-9; v+=sx){ const xx=X(v); c.fillText(so(+v.toPrecision(10),4),xx,H-B+6); }
  else o.cats.forEach((t,i)=>c.fillText(t,X(i),H-B+6));
  c.strokeStyle=ink; c.lineWidth=1.3; c.beginPath(); c.moveTo(L,T); c.lineTo(L,H-B); c.lineTo(W-R,H-B); c.stroke();
  c.font='500 12.5px '+css('--f-body'); c.fillStyle=ink;
  if(o.xlab){ c.textAlign='center'; c.textBaseline='bottom'; c.fillText(o.xlab,L+(W-L-R)/2,H-4); }
  if(o.ylab){ c.save(); c.translate(14,T+(H-T-B)/2); c.rotate(-Math.PI/2); c.textAlign='center'; c.textBaseline='middle'; c.fillText(o.ylab,0,0); c.restore(); }
  c.font='12px '+css('--f-body');
  c.save(); c.beginPath(); c.rect(L,T-2,W-L-R,H-T-B+4); c.clip();
  o.series.forEach((s,si)=>{ const col=s.color||css('--c'+(si%6+1)); c.strokeStyle=col; c.fillStyle=col; c.lineWidth=s.w||2; c.setLineDash(s.dash?[6,4]:[]);
    if(s.type==='bar'){ const bw=s.bw||(W-L-R)/(x1-x0)*0.6; s.pts.forEach(p=>{ const xx=X(p[0])+(s.off||0)*bw, yy=Y(p[1]); c.globalAlpha=s.alpha||.85; c.fillRect(xx-bw/2,yy,bw,Y(Math.max(y0,0))-yy); c.globalAlpha=1; }); }
    else if(s.type==='dot'){ s.pts.forEach(p=>{ c.beginPath(); c.arc(X(p[0]),Y(p[1]),s.r||3.5,0,7); c.fill(); }); }
    else { c.beginPath(); let pen=false; s.pts.forEach(p=>{ if(!isFinite(p[1])){ pen=false; return; } if(pen) c.lineTo(X(p[0]),Y(p[1])); else c.moveTo(X(p[0]),Y(p[1])); pen=true; }); c.stroke(); }
    c.setLineDash([]); });
  (o.marks||[]).forEach(m=>{ c.fillStyle=m.color||ink; c.beginPath(); c.arc(X(m.x),Y(m.y),4.5,0,7); c.fill(); if(m.t){ c.font='12px '+css('--f-body'); c.textAlign='left'; c.textBaseline='bottom'; c.fillText(m.t,X(m.x)+7,Y(m.y)-4); } });
  (o.vlines||[]).forEach(m=>{ c.strokeStyle=m.color||mut; c.setLineDash([4,4]); c.lineWidth=1.2; c.beginPath(); c.moveTo(X(m.x),T); c.lineTo(X(m.x),H-B); c.stroke(); c.setLineDash([]); if(m.t){ c.fillStyle=m.color||mut; c.textAlign='left'; c.textBaseline='top'; c.fillText(m.t,X(m.x)+5,T+2); } });
  c.restore();
  if(o.legend){ c.font='12px '+css('--f-body'); const tw=o.legend.reduce((a,g)=>a+c.measureText(g[0]).width+38,0); let lx=Math.max(tw>W-R-L-60?L+6:L+60,W-R-tw); c.textAlign='left'; c.textBaseline='middle'; o.legend.forEach(g=>{ c.fillStyle=g[1]; c.fillRect(lx,T+5,14,3); c.fillStyle=ink; c.fillText(g[0],lx+19,T+6); lx+=c.measureText(g[0]).width+38; }); }
  return {X:X,Y:Y}; }
/* vòng lặp hoạt hình chỉ chạy khi phân hệ đang mở; lỗi trong một khung hình được ghi lại, lỗi 3 lần liền thì dừng riêng vòng lặp đó */
function loop(fn,mod){ let id=0, last=0, on=false, bad=0; const step=t=>{ if(!on) return; const dt=last?Math.min(0.05,(t-last)/1000):0; last=t;
    try{ fn(dt); bad=0; }catch(e){ PHS.err(mod||curView||'vòng lặp',e,'vòng lặp hoạt hình'); if(++bad>=3){ on=false; return; } } id=requestAnimationFrame(step); };
  return { start(){ if(on) return; on=true; last=0; bad=0; id=requestAnimationFrame(step); }, stop(){ on=false; cancelAnimationFrame(id); }, get on(){ return on; } }; }

/* ----- gửi lệnh sang ToánPad: module toanpad đăng ký window.TOANPAD; thiếu module đó thì chỉ báo, không lỗi ----- */
function toToanPad(msg){ if(window.TOANPAD) window.TOANPAD.send(msg); else toast('Phân hệ ToánPad đang tạm dừng nên chưa gửi được.'); }
/* toast nhỏ */
function toast(t){ let el=$('#toast'); if(!el){ el=document.createElement('div'); el.id='toast'; el.setAttribute('role','status'); el.style.cssText='pointer-events:none;position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:9px 16px;border-radius:10px;font-size:14px;z-index:50;box-shadow:var(--shadow);transition:opacity .25s;max-width:calc(100% - 32px)'; document.body.appendChild(el); } el.textContent=t; el.style.opacity='1'; clearTimeout(el._t); el._t=setTimeout(()=>{ el.style.opacity='0'; },2600); }
/* ----- Thanh cuộn ngang (hàng thẻ, hàng chủ đề…): khi không đủ chỗ hiện hết thì có thanh cuộn mỏng như thanh công cụ NoteMath,
   mép bên còn nội dung mờ dần, giữ chuột kéo qua trái / phải, lăn chuột dọc thì cuộn ngang, thẻ đang chọn luôn trong tầm nhìn.
   HSX.add('bộ chọn CSS') đăng ký; HSX.refresh() cập nhật (tự gọi khi đổi cỡ, bấm, đổi trang). CSS lớp .hsx đi kèm. ----- */
const HSX=(function(){ const sels=[]; let drag=null, noClick=0;
  const all=()=>sels.length?[...document.querySelectorAll(sels.join(','))]:[];
  const hit=t=>t&&t.closest&&sels.length?t.closest(sels.join(',')):null;
  function upd(el){ const max=el.scrollWidth-el.clientWidth, more=max>2; el.classList.toggle('hsx-more',more);
    el.style.setProperty('--fl',more&&el.scrollLeft>2?'28px':'0px'); el.style.setProperty('--fr',more&&el.scrollLeft<max-2?'28px':'0px'); }
  function reveal(el){ if(el.scrollWidth<=el.clientWidth+2) return; const a=el.querySelector('[aria-selected="true"],[aria-pressed="true"],.active,.on'); if(!a) return;
    const r=a.getBoundingClientRect(), e=el.getBoundingClientRect(); if(!e.width) return;
    if(r.left<e.left+28) el.scrollLeft-=e.left+28-r.left; else if(r.right>e.right-28) el.scrollLeft+=r.right-(e.right-28); }
  function refresh(){ all().forEach(el=>{ el.classList.add('hsx'); if(!el.__hsx&&window.ResizeObserver){ el.__hsx=new ResizeObserver(()=>{ upd(el); reveal(el); upd(el); }); el.__hsx.observe(el); } reveal(el); upd(el); }); }
  document.addEventListener('scroll',e=>{ const el=e.target&&e.target.nodeType===1?hit(e.target):null; if(el===e.target) upd(el); },true);
  document.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'||e.button!==0||(e.target.closest&&e.target.closest('input,select,textarea'))) return; /* thanh kéo, ô nhập tự dùng thao tác kéo */ const el=hit(e.target); if(!el||el.scrollWidth<=el.clientWidth+2) return; drag={el:el,x:e.clientX,sl:el.scrollLeft,id:e.pointerId,moved:false}; });
  document.addEventListener('pointermove',e=>{ if(!drag||e.pointerId!==drag.id) return; const dx=e.clientX-drag.x;
    if(!drag.moved&&Math.abs(dx)>5){ drag.moved=true; drag.el.classList.add('hsx-drag'); try{ drag.el.setPointerCapture(e.pointerId); }catch(_){} }
    if(drag.moved){ drag.el.scrollLeft=drag.sl-dx; e.preventDefault(); } });
  const end=e=>{ if(!drag||e.pointerId!==drag.id) return; if(drag.moved){ noClick=Date.now(); drag.el.classList.remove('hsx-drag'); try{ drag.el.releasePointerCapture(e.pointerId); }catch(_){} } drag=null; };
  document.addEventListener('pointerup',end); document.addEventListener('pointercancel',end);
  /* kéo xong thì không tính là bấm vào thẻ */
  document.addEventListener('click',e=>{ if(Date.now()-noClick<300&&hit(e.target)){ e.preventDefault(); e.stopPropagation(); noClick=0; return; } if(hit(e.target)) setTimeout(refresh,30); },true);
  document.addEventListener('wheel',e=>{ const el=hit(e.target); if(!el||Math.abs(e.deltaY)<=Math.abs(e.deltaX)) return; const max=el.scrollWidth-el.clientWidth; if(max<=2) return;
    const b=el.scrollLeft; el.scrollLeft=Math.max(0,Math.min(max,b+e.deltaY)); if(el.scrollLeft!==b) e.preventDefault(); },{passive:false});
  window.addEventListener('resize',()=>refresh()); window.addEventListener('hashchange',()=>setTimeout(refresh,50));
  return { add:s=>{ if(sels.indexOf(s)<0) sels.push(s); refresh(); }, refresh:refresh, upd:upd };
})();
window.HSX=HSX;
