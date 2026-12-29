/* ===== Ngôn ngữ giao diện (Tiếng Việt / English) =====
   Khóa là câu tiếng Việt đúng như trên giao diện; mỗi module thêm bản dịch bằng I18N.add({'Câu tiếng Việt':'English'}) (thường ở tệp en.js của module).
   Khi chọn English, mọi nút chữ và thuộc tính placeholder/title/aria-label trùng khóa được đổi ngay, kể cả phần giao diện vẽ ra sau (theo dõi bằng MutationObserver);
   chọn lại Tiếng Việt thì trả về đúng chữ cũ. Chữ chưa có bản dịch giữ nguyên tiếng Việt. Vùng có data-noi18n (ví dụ NoteMath, có bộ dịch riêng) và
   chữ người dùng nhập (input, textarea, contenteditable) không bị đổi. Mã có thể dịch trực tiếp bằng I18N.t('câu').
   I18N.lang() đọc ngôn ngữ hiện tại, I18N.set('en'|'vi') đổi, I18N.on(fn) nghe khi đổi. Lựa chọn lưu ở store 'lang'. */
const I18N=(function(){
  const EN={}, PAT=[], ATTRS=['placeholder','title','aria-label','alt'], orig=new WeakMap(), ln=[];
  let lang=store.get('lang','vi')==='en'?'en':'vi', obs=null, busy=false;
  const key=s=>String(s).replace(/\s+/g,' ').trim();
  function add(d){ Object.keys(d||{}).forEach(k=>{ EN[key(k)]=d[k]; }); if(lang==='en') apply(document.body); }
  /* câu có số liệu thay đổi: I18N.addP([[/^Lần (\d+): (.+)$/, 'Trial $1: $2'], …]) – nhóm $n được dịch tiếp nếu có bản dịch; thay bằng hàm (m, tr) nếu cần
     (hàm trả null thì thử mẫu sau). truoc = true: thử trước các mẫu đã có, dùng cho mẫu cụ thể. Mẫu bắt đầu bằng hai kí tự cố định được xếp theo hai kí tự đó để tra nhanh. */
  const PIX={}, META='\\()[]{}.*+?|^$';
  function addP(list,truoc){ const p=[]; (list||[]).forEach(x=>{ if(!x||!(x[0] instanceof RegExp)) return; const src=x[0].source;
      if(src[0]==='^'&&src.length>2&&META.indexOf(src[1])<0&&META.indexOf(src[2])<0&&!x[0].flags.includes('i')){ const k2=src.slice(1,3); PIX[k2]=PIX[k2]||[]; if(truoc) PIX[k2].unshift(x); else PIX[k2].push(x); } else p.push(x); }); if(truoc) PAT.unshift(...p); else PAT.push(...p);
    if(lang==='en') apply(document.body); }
  function look(k,d){ if(EN[k]!=null) return EN[k]; d=d||0; if(d>12) return null;
    const tr=s=>{ const v=look(key(s),d+1); return v==null?s:v; }, cand=(PIX[k.slice(0,2)]||[]).concat(PAT);
    for(let i=0;i<cand.length;i++){ const m=k.match(cand[i][0]); if(!m) continue; const r=cand[i][1];
      const v=typeof r==='function'?r(m,tr):r.replace(/\$(\d)/g,(x,n)=>{ const g=m[+n]; return g==null?'':tr(g); });
      if(v!=null) return v; }
    if(window.__I18N_MISS) window.__I18N_MISS.add(k); /* kiểm thử tests/t_en_quet.js gom câu chưa có bản dịch */ return null; }
  const VIC=/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  function left(k,v){ if(VIC.test(v==null?k:v)) window.__I18N_LEFT.add(k); } // kiểm thử: câu trên trang vẫn còn tiếng Việt sau khi dịch
  function t(s,vars){ let r=lang==='en'?(look(key(s))??s):s; if(vars) r=String(r).replace(/\{(\w+)\}/g,(m,k)=>vars[k]!=null?vars[k]:m); return r; }
  const skip=el=>{ for(let e=el;e&&e!==document.body;e=e.parentElement){ if(e.nodeType!==1) continue; const tg=e.tagName; if(tg==='SCRIPT'||tg==='STYLE'||tg==='TEXTAREA'||tg==='CODE'||e.isContentEditable||e.hasAttribute('data-noi18n')) return true; } return false; };
  function textNode(n){ const o=orig.get(n); const src=o!==undefined?o:n.nodeValue; const k=key(src); if(!k) return;
    if(lang==='en'){ const v=look(k); if(window.__I18N_LEFT) left(k,v); if(v!=null){ if(o===undefined) orig.set(n,src); const lead=src.match(/^\s*/)[0], tail=src.match(/\s*$/)[0], nv=lead+v+tail; if(n.nodeValue!==nv) n.nodeValue=nv; } }
    else if(o!==undefined){ if(n.nodeValue!==o) n.nodeValue=o; orig.delete(n); } }
  function attrs(el){ let o=orig.get(el); ATTRS.forEach(a=>{ if(!el.hasAttribute(a)) return; const cur=el.getAttribute(a);
      if(o&&o[a]!=null&&lang==='en'&&cur!==look(key(o[a]))) delete o[a]; // mã của trang đã đặt chữ mới (lúc trình theo dõi chưa kịp ghi nhận): lấy chữ mới làm gốc
      const src=o&&o[a]!=null?o[a]:cur;
      if(lang==='en'){ const v=look(key(src)); if(window.__I18N_LEFT) left(key(src),v); if(v!=null){ if(!o){ o={}; orig.set(el,o); } if(o[a]==null) o[a]=src; if(cur!==v) el.setAttribute(a,v); } }
      else if(o&&o[a]!=null){ if(cur!==o[a]) el.setAttribute(a,o[a]); delete o[a]; } }); }
  function apply(root){ if(!root) return; busy=true;
    try{ if(root.nodeType===3){ if(!skip(root.parentElement)) textNode(root); return; }
      if(root.nodeType!==1||skip(root)) return; attrs(root);
      const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{ acceptNode:n=>{ if(n.nodeType===1){ const tg=n.tagName; return (tg==='SCRIPT'||tg==='STYLE'||tg==='TEXTAREA'||n.isContentEditable||n.hasAttribute('data-noi18n'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT; } return NodeFilter.FILTER_ACCEPT; } });
      let n=w.nextNode(); while(n){ if(n.nodeType===3) textNode(n); else attrs(n); n=w.nextNode(); } }
    finally{ if(obs) obs.takeRecords(); busy=false; } }
  function watch(){ if(obs||!window.MutationObserver) return; obs=new MutationObserver(ms=>{ if(busy||lang!=='en') return; ms.forEach(m=>{ if(m.type==='childList') m.addedNodes.forEach(apply); else if(m.type==='characterData'){ orig.delete(m.target); apply(m.target); } else if(m.type==='attributes'){ const o=orig.get(m.target); if(o) delete o[m.attributeName]; apply(m.target); } }); });
    obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS}); }
  function set(l){ l=l==='en'?'en':'vi'; if(l===lang) return; lang=l; store.set('lang',l); document.documentElement.lang=l; apply(document.body); if(l==='en') watch(); ln.forEach(f=>{ try{ f(l); }catch(e){ PHS.err('core',e,'đổi ngôn ngữ'); } }); }
  function start(){ document.documentElement.lang=lang; if(lang==='en'){ apply(document.body); watch(); } }
  return { add:add, addP:addP, t:t, set:set, lang:()=>lang, on:f=>{ ln.push(f); }, start:start, has:s=>look(key(s))!=null, apply:apply };
})();
window.I18N=I18N;
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>I18N.start()); else setTimeout(()=>I18N.start());
/* nút chọn ngôn ngữ trên thanh đầu trang */
(function(){ const box=$('#langSeg'); if(!box) return; seg(box,[['vi','Tiếng Việt'],['en','English']],I18N.lang(),k=>I18N.set(k)); box.setAttribute('data-noi18n','');
  const al=()=>box.setAttribute('aria-label',I18N.t('Ngôn ngữ giao diện')); al();
  I18N.on(l=>{ Array.from(box.querySelectorAll('button')).forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===l))); al(); }); })();
