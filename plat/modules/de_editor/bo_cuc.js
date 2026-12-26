/* ===== Soạn đề trong giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 8.2) =====
   Chỉ chuyển chỗ khối có sẵn, giữ id: tên đề, trạng thái lưu, Kiểm tra đề, Tải PDF, Tải Word lên thanh tiêu đề; bốn nút tệp vào danh sách “Tệp đề”;
   thêm cột trái Cấu trúc đề (đọc từ DE.doc(), không sửa đề). Trang đề và phần xuất PDF, Word không đụng tới. Cờ giao diện mới tắt: không làm gì. */
if(window.GD&&GD.on) (function(){
const V=$('#v-soan-de'), L=window.DE_LOGIC; if(!V||!window.DE) return; const t=s=>I18N.t(s), H=V.querySelector('.vhead'), TB=V.querySelector('.de-tb'), MN=$('#deMain'), PG=$('#dePages'), SC=$('#deScroll');
const D=(k,c)=>{ const e=document.createElement(k); e.className=c; return e; };
V.classList.add('de-dm');
/* đầu trang */
const MID=D('div','gm-mid'), TL=D('div','gc-tools gm-tools'), P=H.querySelector('.gc-tt p')||H.querySelector('p'); MID.append($('#deTitle')); TL.append($('#deCheck'),$('#deExp')); H.append(MID,TL); P.textContent=''; P.append($('#deStatus'));
/* danh sách Tệp đề */
const G=TB.querySelector('.de-grp'), B=D('button','btn de-teb'), POP=D('div','gc-lst de-tep'); B.type='button'; B.setAttribute('aria-haspopup','menu'); B.setAttribute('aria-expanded','false');
B.innerHTML='<span>Tệp đề</span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
POP.hidden=true; POP.setAttribute('role','menu'); G.querySelectorAll('.btn').forEach(x=>{ x.className='gc-op'; x.setAttribute('role','menuitem'); POP.append(x); }); G.prepend(B); V.append(POP);
const dong=tra=>{ if(POP.hidden) return; POP.hidden=true; B.setAttribute('aria-expanded','false'); if(tra) B.focus(); };
B.onclick=e=>{ e.stopPropagation(); if(!POP.hidden) return dong(); const r=B.getBoundingClientRect(); POP.hidden=false; POP.style.left=Math.max(8,Math.min(r.left,innerWidth-POP.offsetWidth-8))+'px'; POP.style.top=r.bottom+6+'px'; B.setAttribute('aria-expanded','true'); POP.firstElementChild.focus(); };
document.addEventListener('click',()=>dong()); addEventListener('resize',e=>{ if(e.isTrusted) dong(); });
POP.addEventListener('keydown',e=>{ const O=[...POP.children], i=O.indexOf(document.activeElement); if(e.key==='Escape'||e.key==='Tab'){ e.preventDefault(); dong(true); } else if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); O[(i+(e.key==='ArrowDown'?1:O.length-1))%O.length].focus(); } });
/* nút mở Cấu trúc đề khi màn hình hẹp */
const CB=D('button','btn de-ctb'); CB.type='button'; CB.textContent='Cấu trúc đề'; CB.setAttribute('aria-expanded','false'); G.append(CB);
/* cột Cấu trúc đề */
const A=D('aside','de-ct'); A.id='deCT'; A.dataset.noi18n=''; MN.prepend(A);
const mo=o=>{ A.classList.toggle('mo',o); CB.setAttribute('aria-expanded',String(o)); }; CB.onclick=e=>{ e.stopPropagation(); mo(!A.classList.contains('mo')); if(A.classList.contains('mo')){ const f=A.querySelector('button'); if(f) f.focus(); } };
document.addEventListener('click',e=>{ if(!A.contains(e.target)) mo(false); }); A.addEventListener('keydown',e=>{ if(e.key==='Escape'&&A.classList.contains('mo')){ mo(false); CB.focus(); } });
const KIEU={ mc:'Trắc nghiệm', tf:'Đúng / Sai', sa:'Trả lời ngắn', essay:'Tự luận' }, chu=c=>L.plain(c||[]).replace(/\$([^$]*)\$/g,(m,x)=>gon(x)).replace(/\s+/g,' ').trim();
/** Công thức viết gọn thành một dòng chữ để đọc trong cột hẹp (chỉ hiển thị, không đụng tới đề). */
const KI={ infty:'∞', int:'∫', sum:'∑', pi:'π', alpha:'α', beta:'β', Delta:'Δ', le:'≤', leq:'≤', ge:'≥', geq:'≥', ne:'≠', neq:'≠', times:'×', cdot:'·', pm:'±', in:'∈', to:'→', rightarrow:'→', Rightarrow:'⇒', Leftrightarrow:'⇔', perp:'⊥', circ:'°', ldots:'…', dots:'…', cup:'∪', cap:'∩', setminus:'\\', mathbb:'' };
const duoi=s=>/^[\d+−-]+$/.test(s)?s.replace(/\d/g,c=>'₀₁₂₃₄₅₆₇₈₉'[c]).replace(/\+/g,'₊').replace(/[−-]/g,'₋'):s;
function gon(x){ let s=x; for(let i=0;i<4;i++) s=s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,(m,a,b)=>(/[+−-]/.test(a)?'('+a+')':a)+'/'+(/[+−\s-]/.test(b.trim())?'('+b+')':b)).replace(/\\sqrt\s*\{([^{}]*)\}/g,'√($1)').replace(/\\(?:text|mathrm|vec|overrightarrow|overline|widehat|mathbb)\s*\{([^{}]*)\}/g,'$1').replace(/\^\{([^{}])\}/g,'^$1').replace(/_\{([^{}]*)\}/g,(m,a)=>duoi(a)).replace(/_(\d)/g,(m,a)=>duoi(a));
  return s.replace(/\\(left|right|,|;|!|quad|displaystyle)/g,'').replace(/\\([A-Za-z]+)/g,(m,k)=>k in KI?KI[k]:k).replace(/\^2/g,'²').replace(/\^3/g,'³').replace(/\^°/g,'°').replace(/[{}]/g,''); }
/** Câu đã đủ đáp án chưa; câu tự luận trả null (không có chấm). */
const du=q=>q.qtype==='mc'?(q.options||[]).some(o=>o.correct===true):q.qtype==='tf'?(q.options||[]).length>0&&q.options.every(o=>o.correct===true||o.correct===false):q.qtype==='sa'?!!String(q.answer||'').trim():null;
let cu='';
function ve(){ const d=DE.doc(); if(!d) return; const so=L.numberQuestions(d.blocks,d.numbering); let h='', k=0, n=0, m=0;
  d.blocks.forEach(b=>{ if(b.kind==='part') h+='<li class="p"><button type="button" data-ct="'+esc(b.id)+'"><span>'+esc(chu(b.title||b.content)||t('Phần'))+'</span></button></li>';
    else if(b.kind==='question'){ const v=du(b), x=v===null?'':t(v?'Đã có đáp án':'Chưa có đáp án'); k++; if(v!==null){ m++; if(v) n++; }
      h+='<li draggable="true" data-ke="'+esc(b.id)+'"><button type="button" title="'+esc(t('Kéo để đổi chỗ, hoặc Alt + ↑ / ↓'))+'" data-ct="'+esc(b.id)+'"><b>'+so.get(b.id)+'</b><span>'+esc(chu(b.stem)||t(KIEU[b.qtype]||'Câu hỏi'))+'</span>'+(x?'<i class="'+(v?'co':'chua')+'" role="img" aria-label="'+esc(x)+'" title="'+esc(x)+'"></i>':'')+'</button></li>'; } });
  A.setAttribute('aria-label',t('Cấu trúc đề'));
  h='<h2>'+esc(t('Cấu trúc đề'))+'</h2>'+(k?'<p>'+k+' '+esc(t('câu'))+(m?' · '+n+' / '+m+' '+esc(t('câu có đáp án')):'')+'</p><ul>'+h+'</ul>':'<p>'+esc(t('Đề chưa có câu nào. Gõ “Câu 1.” trên trang để bắt đầu, hoặc dán đề từ Word.'))+'</p>'+(h?'<ul>'+h+'</ul>':''));
  if(h===cu) return; cu=h; const y=A.scrollTop, a=document.activeElement, f=a&&A.contains(a)?a.dataset.ct:null; A.innerHTML=h; A.scrollTop=y; if(f){ const b=A.querySelector('[data-ct="'+f+'"]'); if(b) b.focus({preventScroll:true}); } }
A.addEventListener('click',e=>{ const b=e.target.closest('[data-ct]'); if(!b) return; const x=PG.querySelector('[data-b="'+b.dataset.ct+'"]'); mo(false); if(!x) return;
  const it=matchMedia('(prefers-reduced-motion:reduce)').matches; SC.scrollTo({ top:SC.scrollTop+x.getBoundingClientRect().top-SC.getBoundingClientRect().top-24, behavior:it?'auto':'smooth' });
  PG.querySelectorAll('.de-nhay').forEach(y=>y.classList.remove('de-nhay')); x.classList.add('de-nhay'); setTimeout(()=>x.classList.remove('de-nhay'),1700); });
/* đổi chỗ câu: kéo thả trong cột, hoặc Alt + ↑ / ↓ trên câu đang chọn; thả lên tiêu đề phần là đặt vào cuối phần trước */
let keo=null; const het=()=>{ A.querySelectorAll('.tren,.duoi,.keo').forEach(x=>x.classList.remove('tren','duoi','keo')); };
const cho=e=>{ const li=e.target.closest&&e.target.closest('.de-ct li'); if(!li) return null; const r=li.getBoundingClientRect(); return {li:li,duoi:e.clientY>r.top+r.height/2,id:li.querySelector('[data-ct]').dataset.ct}; };
A.addEventListener('dragstart',e=>{ const li=e.target.closest('[data-ke]'); if(!li) return; keo=li.dataset.ke; e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/x-de-cau',keo); li.classList.add('keo'); });
A.addEventListener('dragover',e=>{ if(!keo) return; const c=cho(e); e.preventDefault(); A.querySelectorAll('.tren,.duoi').forEach(x=>x.classList.remove('tren','duoi')); if(c&&c.id!==keo) c.li.classList.add(c.duoi?'duoi':'tren'); });
A.addEventListener('drop',e=>{ if(!keo) return; e.preventDefault(); const id=keo, c=cho(e); keo=null; het(); if(!c||c.id===id) return; const B=DE.doc().blocks; let to=c.id; if(c.duoi){ const n=B[B.findIndex(b=>b.id===c.id)+1]; to=n?n.id:null; } if(to===id) return; DE.commit(x=>{ L.moveBefore(x,id,to); },'Chuyển câu'); });
A.addEventListener('dragend',()=>{ keo=null; het(); });
A.addEventListener('keydown',e=>{ const b=e.target.closest('[data-ct]'); if(!b||!e.altKey||(e.key!=='ArrowUp'&&e.key!=='ArrowDown')||!b.closest('[data-ke]')) return; e.preventDefault(); const id=b.dataset.ct, dir=e.key==='ArrowUp'?-1:1; if(L.moveBlock(L.clone(DE.doc()),id,dir)) DE.commit(x=>{ L.moveBlock(x,id,dir); },'Chuyển câu'); setTimeout(()=>{ const n=A.querySelector('[data-ct="'+id+'"]'); if(n) n.focus({preventScroll:false}); },140); });
let tm=0; const sau=()=>{ clearTimeout(tm); tm=setTimeout(()=>{ try{ ve(); }catch(e){ PHS.err('de_editor',e,'cấu trúc đề'); } },120); };
DE.on('de:changed',sau); DE.on('de:opened',sau); I18N.on(sau);
/* bố cục theo bề rộng thật của phân hệ (Bảng ⇄ Đề làm phân hệ hẹp lại) */
new ResizeObserver(()=>requestAnimationFrame(()=>{ const w=V.clientWidth; if(!w) return; const h=V.classList.contains('de-hep'); V.classList.toggle('de-hep',w<1060); V.classList.toggle('de-nho',w<700); if(h!==V.classList.contains('de-hep')) dispatchEvent(new Event('resize')); })).observe(V);
GX.auto('#v-soan-de .de-tb'); HSX.add('#v-soan-de .de-tb');
/* trình soạn đặt giá trị ô chọn bằng mã khi mở đề, hoàn tác: báo cho ô kiểu mới */
const nhan=()=>requestAnimationFrame(()=>{ GX.mark($('#deFont')); GX.mark($('#deNum')); }); DE.on('de:changed',nhan); DE.on('de:opened',nhan);
const s0=ONSHOW['soan-de']; ONSHOW['soan-de']=()=>{ const r=s0(); sau(); return r&&r.then?r.then(x=>{ sau(); nhan(); return x; }):r; };
})();
