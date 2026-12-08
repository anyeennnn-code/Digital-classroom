/* ================= TIẾNG ANH =================
   Đổi chữ trên giao diện ToánPad sang tiếng Anh theo ngôn ngữ của BITEX EduHub (trang chính gửi { toanpad:'lang' },
   hoặc đọc localStorage phs.lang). Khóa là câu tiếng Việt đúng như trên giao diện (cả chữ, placeholder, title, aria-label);
   chữ chưa có bản dịch giữ tiếng Việt. Khi mở ToánPad riêng có nút chọn ngôn ngữ trên thanh thẻ. Từ điển: 12_tu_dien_en.js (EN câu nguyên văn, ENP mẫu có số, ENF cụm từ). */
const EN={}, ENP=[];
function enAdd(d){ Object.assign(EN,d); }
let tpLang='vi', enObs=null;
const ORIG=new WeakMap(), TRV=new WeakMap(), ATTRS=['placeholder','title','aria-label'];
function enText(s){ const t=s.trim(); if(!t) return null; let r=EN[t];
  if(r==null) for(const p of ENP){ const m=t.match(p[0]); if(m){ r=typeof p[1]==='function'?p[1](m):t.replace(p[0],p[1]); if(r!=null) break; } }
  return r==null?null:s.replace(t,r); }
function enNode(n){
  if(n.nodeType===3){ const p=n.parentNode; if(!p||p.nodeName==='SCRIPT'||p.nodeName==='STYLE'||p.nodeName==='TEXTAREA') return;
    if(TRV.has(n)&&TRV.get(n)!==n.nodeValue){ ORIG.delete(n); TRV.delete(n); }
    const orig=ORIG.has(n)?ORIG.get(n):n.nodeValue;
    if(tpLang==='en'){ const r=enText(orig); if(r!=null){ ORIG.set(n,orig); TRV.set(n,r); if(n.nodeValue!==r) n.nodeValue=r; } }
    else if(ORIG.has(n)){ n.nodeValue=orig; ORIG.delete(n); TRV.delete(n); }
    return; }
  if(n.nodeType!==1||n.nodeName==='SCRIPT'||n.nodeName==='STYLE'||n.hasAttribute('data-noen')) return;
  ATTRS.forEach(a=>{ if(!n.hasAttribute(a)) return; const k='data-vi-'+a.replace('aria-',''), cur=n.getAttribute(a), saved=n.getAttribute(k);
    const orig=saved!=null&&n._enA&&n._enA[a]===cur?saved:cur;
    if(tpLang==='en'){ const r=enText(orig); if(r!=null){ n.setAttribute(k,orig); n._enA=n._enA||{}; n._enA[a]=r; if(cur!==r) n.setAttribute(a,r); } }
    else if(saved!=null){ n.setAttribute(a,saved); n.removeAttribute(k); if(n._enA) delete n._enA[a]; } });
  for(let c=n.firstChild;c;c=c.nextSibling) enNode(c);
}
function enApply(){ document.documentElement.lang=tpLang==='en'?'en':'vi'; enNode(document.body);
  if(tpLang==='en'&&!enObs){ enObs=new MutationObserver(ms=>{ ms.forEach(m=>{ if(m.type==='characterData') enNode(m.target); else if(m.type==='attributes') enNode(m.target); else m.addedNodes.forEach(enNode); }); });
    enObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS}); }
  if(tpLang!=='en'&&enObs){ enObs.disconnect(); enObs=null; }
  const b=$('#tpLang'); if(b){ b.textContent=tpLang==='en'?'Tiếng Việt':'English'; b.setAttribute('data-noen',''); } }
function setTpLang(l){ l=l==='en'?'en':'vi'; if(l===tpLang) return; tpLang=l; enApply(); }
window.TPLang=setTpLang;
const T=s=>tpLang==='en'&&EN[s]!=null?EN[s]:s;
window.addEventListener('message',e=>{ if(!fromHost(e)) return; const d=e.data; if(d&&d.toanpad==='lang') setTpLang(d.lang); if(d&&d.toanpad==='theme') setTpTheme(d.theme); });
/* giao diện sáng/tối theo BITEX EduHub (store 'theme' = localStorage phs.theme; trang chính gửi { toanpad:'theme' }) */
function setTpTheme(v){ const r=document.documentElement; if(v==='light'||v==='dark') r.dataset.theme=v; else r.removeAttribute('data-theme'); }
try{ const v=JSON.parse(localStorage.getItem('phs.theme')||'null'); if(v) setTpTheme(v); }catch(e){}
