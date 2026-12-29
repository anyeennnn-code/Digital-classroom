/* ===== Thí nghiệm STEM: Hoàn tác, Làm lại (docs/stem/SPEC-TU-LAP.md mục 5.4) =====
   Mỗi nhóm bàn giữ 50 bước gần nhất trong lần mở trang. Một bước = trạng thái thiết bị, dây nối, thông số (gồm luật điều khiển) của nhóm đó sau một thao tác;
   không gồm kết quả chạy. Mở bài khác hoặc dọn bàn thì bắt đầu lại từ đầu. Chỉ có ở giao diện mới.
   window.STEM_HT: lui(), toi() · nhom(hàm) gộp mọi thay đổi trong hàm thành một bước · ghi() ghi ngay thay đổi đang chờ. */
if(window.DANH_MUC&&window.STEMX) window.STEM_HT=(function(){
const C=LabCore, MAX=50, K={}; let gop=false, hen=0;
const NUT=['id','t','x','y','rot','bench','p','c'], tren=(L,b)=>L.filter(o=>o.bench===b);
const chup=s=>JSON.stringify({i:tren(s.items,s.bench).map(o=>NUT.reduce((a,k)=>{ if(o[k]!==undefined) a[k]=o[k]; return a; },{})),w:tren(s.wires,s.bench)});
function ghi(){ clearTimeout(hen); hen=0; const s=C.S(); if(gop||C.cur!=='stem'||!s) return ve(); const m=chup(s), h=K[s.bench];
  if(!h) K[s.bench]={u:[],r:[],nay:m}; else if(h.nay!==m){ h.u.push(h.nay); if(h.u.length>MAX) h.u.shift(); h.r=[]; h.nay=m; } ve(); }
function nhom(f){ ghi(); gop=true; try{ return f(); } finally{ gop=false; ghi(); } }
function di(a,b){ ghi(); const s=C.S(), h=s&&K[s.bench]; if(C.cur!=='stem'||!h||!h[a].length) return false; h[b].push(h.nay); h.nay=h[a].pop(); const g=JSON.parse(h.nay), k=s.bench;
  s.items=s.items.filter(o=>o.bench!==k).concat(g.i); s.wires=s.wires.filter(w=>w.bench!==k).concat(g.w); s.selW=null; if(!g.i.some(o=>o.id===s.sel)) s.sel=null;
  Object.keys(s.x).forEach(i=>{ const v=s.x[i]; if(i.endsWith('_'+k)&&v&&v.on===true) v.on=false; }); /* đang chạy thì dừng, kết quả cũ xử lí như khi đổi thông số */
  C.change(); return true; }
/* mở bài: quên các bước cũ, lần báo 'change' ngay sau đó là mốc đầu. Thử thay đổi mở lại bài gốc thì vẫn giữ (gop) */
['applyTpl','loadSaved'].forEach(n=>{ const f=C[n]; C[n]=function(){ const r=f.apply(C,arguments); if(!gop&&C.cur==='stem') delete K[C.S().bench]; return r; }; });
{ const f=C.clearBench; C.clearBench=function(){ const r=f.apply(C,arguments), s=C.S(); if(C.cur==='stem'&&s){ K[s.bench]={u:[],r:[],nay:chup(s)}; ve(); } return r; }; }
C.on('change',ghi);
/* thanh trượt: một lần kéo là một bước (ghi khi thả tay), phím mũi tên thì đợi ngừng bấm */
$('#bdProps').addEventListener('input',()=>{ clearTimeout(hen); hen=setTimeout(ghi,600); }); $('#bdProps').addEventListener('change',()=>{ clearTimeout(hen); hen=setTimeout(ghi,0); });
/* ---- hai nút, phím tắt ---- */
const svg=d=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const nut=(id,ten,phim,d,f)=>{ const b=document.createElement('button'); b.type='button'; b.className='btn sm stht'; b.id=id; b.hidden=true; b.title=ten; b.setAttribute('aria-keyshortcuts',phim); b.innerHTML=svg(d)+'<span>'+ten+'</span>'; b.addEventListener('click',f); return b; };
const lui=()=>di('u','r'), toi=()=>di('r','u'), L=nut('stLui','Hoàn tác','Control+Z','M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',lui), T=nut('stToi','Làm lại','Control+Y','M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',toi);
$('#bdName').parentNode.prepend(L,T);
const tai=()=>C.cur==='stem'&&!!$('#bdWrap').closest('#v-stem');
function ve(){ const h=tai()&&K[C.S().bench]; L.hidden=T.hidden=!tai(); [[L,'u'],[T,'r']].forEach(([b,k])=>{ const d=!h||!h[k].length; if(b.disabled!==d) b.disabled=d; }); }
new MutationObserver(ve).observe($('#labHome'),{childList:true}); addEventListener('hashchange',()=>setTimeout(ve,80));
document.addEventListener('keydown',e=>{ if(!(e.ctrlKey||e.metaKey)||e.altKey||curView!=='stem'||!tai()||$('#v-stem').classList.contains('dm-chon')||document.querySelector('.lrep-scrim')) return; const k=e.key.toLowerCase(); if(k!=='z'&&k!=='y') return;
  const g=e.target; if(g&&(g.isContentEditable||/^(TEXTAREA|SELECT)$/.test(g.tagName)||(g.tagName==='INPUT'&&!/^(range|checkbox|radio)$/.test(g.type)))) return; /* đang gõ chữ: phím tắt thuộc về ô chữ */
  e.preventDefault(); (k==='y'||e.shiftKey?toi:lui)(); });
return { lui:lui, toi:toi, nhom:nhom, ghi:ghi, so:()=>{ const h=K[C.S().bench]; return h?[h.u.length,h.r.length]:[0,0]; } };
})();
