/* ===== Soạn đề – đọc HTML của bộ nhớ tạm khi dán từ Word, Google Docs, trang web (từ phiên bản 129) =====
   DE_LOGIC.htmlToLines(html) → {lines, congThuc, hinh}: lines gồm Inline[] (giữ đậm, nghiêng, gạch chân, chỉ số trên / dưới, công thức chép từ Soạn đề) và {table}.
   congThuc, hinh: số công thức Equation và số ảnh có trong đoạn chép mà HTML không mang nội dung lấy được, để báo cho người dùng.
   HTML chỉ được đọc bằng DOMParser (tài liệu trơ: không chạy mã, không tải ảnh) và chỉ lấy chữ, không đưa thẻ nào vào trang. */
(function(){
const L=window.DE_LOGIC, KHOI=/^(P|DIV|LI|UL|OL|H[1-6]|BLOCKQUOTE|SECTION|ARTICLE|HEADER|FOOTER|DL|DT|DD|PRE|FIGURE|FIGCAPTION|TR|TABLE|BODY|CENTER|HR)$/, BO=/^(STYLE|SCRIPT|HEAD|TITLE|META|LINK|BUTTON|SELECT|INPUT|TEXTAREA|SVG|NOSCRIPT|TEMPLATE|OBJECT|IFRAME)$/;
const TREN={0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹','+':'⁺','-':'⁻','−':'⁻','–':'⁻','=':'⁼','(':'⁽',')':'⁾',n:'ⁿ'}, DUOI={0:'₀',1:'₁',2:'₂',3:'₃',4:'₄',5:'₅',6:'₆',7:'₇',8:'₈',9:'₉','+':'₊','-':'₋','−':'₋','=':'₌','(':'₍',')':'₎'};
/** Chỉ số: đổi được hết sang kí tự chỉ số thì dùng kí tự (x², H₂O, Na⁺); không thì thành công thức có kí tự đứng trước làm cơ số (aᵐ → $a^{m}$). */
function chiSo(line,s,tren,fmt){ const map=tren?TREN:DUOI, a=[...s.trim()]; if(!a.length) return; if(a.every(c=>map[c])){ line.push(Object.assign({t:'text',s:a.map(c=>map[c]).join('')},fmt)); return; }
  const tex=(tren?'^':'_')+'{'+s.trim().replace(/−|–/g,'-').replace(/([\\{}$%&#_^~])/g,'')+'}', p=line[line.length-1]; let co='';
  if(p&&p.t==='math'){ p.tex+=tex; return; } if(p&&p.t==='text'){ const m=p.s.match(/[A-Za-z0-9α-ωΑ-Ω]$/); if(m){ co=m[0]; p.s=p.s.slice(0,-1); } } line.push({t:'math',tex:co+tex,display:false}); }
function htmlToLines(html){ const d=new DOMParser().parseFromString(String(html||''),'text/html'), lines=[]; let cur=[], congThuc=0, hinh=0;
  const xong=()=>{ const c=L.trim(cur); if(L.ilen(c)) lines.push(c); cur=[]; };
  const chu=(s,fmt)=>{ s=s.replace(/[\t\n\r\f ]+/g,' ').replace(/\u00A0/g,' ').replace(/[\u200B\uFEFF\u00AD]/g,''); if(!cur.length) s=s.replace(/^ +/,''); else { const p=cur[cur.length-1]; if(p.t==='text'&&/ $/.test(p.s)&&!fmt.nb) s=s.replace(/^ /,''); } if(s) cur.push({t:'text',s:s,b:fmt.b,i:fmt.i,u:fmt.u}); };
  const kieu=(n,f)=>{ const st=n.style||{}, g=Object.assign({},f), t=n.nodeName, w=st.fontWeight; if(t==='B'||t==='STRONG'||t==='TH'||/^H[1-6]$/.test(t)) g.b=true; if(w) g.b=/^(bold|bolder|[6-9]00)$/.test(w); if(t==='I'||t==='EM') g.i=true; if(st.fontStyle) g.i=/italic|oblique/.test(st.fontStyle);
    if(t==='U'||t==='INS'||/underline/.test((st.textDecorationLine||'')+(st.textDecoration||''))) g.u=true; const va=st.verticalAlign; if(t==='SUP'||va==='super') g.cs=1; else if(t==='SUB'||va==='sub') g.cs=-1; else if(va==='baseline') g.cs=0; return g; };
  function bang(tb){ const rows=[...tb.rows].map(r=>[...r.cells]), dau=rows[0]&&rows[0][0]?rows[0][0].textContent:'', n=Math.max(0,...rows.map(r=>r.reduce((a,c)=>a+(c.colSpan||1),0)));
    /* bảng một cột, bảng dàn phương án (A. | B. | C. | D.), bảng kẻ khung cho cả câu: lấy chữ theo dòng */
    if(rows.length<2&&n<2||n<2||/^\s*(\*?[Aa]\s*[.)]|câu\s*\d)/i.test(dau)){ rows.forEach(r=>r.forEach(c=>{ xong(); di(c,{b:false,i:false,u:false,cs:0}); xong(); })); return; }
    const t=L.newTable(Math.min(rows.length,L.TMAXR),Math.min(n,L.TMAXC)); t.cat=rows.length>L.TMAXR||n>L.TMAXC; rows.slice(0,L.TMAXR).forEach((r,i)=>{ let j=0; r.forEach(c=>{ if(j<t.rows[i].length){ const l0=lines.length, c0=cur; cur=[]; di(c,{b:false,i:false,u:false,cs:0}); xong(); const ds=lines.splice(l0).map(x=>x.table?[]:x); cur=c0;
        let o=ds.reduce((a,x,k)=>a.concat(k?[{t:'text',s:' '}]:[],x),[]); if(i===0) o=o.map(x=>x.t==='text'?Object.assign({},x,{b:false}):x); t.rows[i][j].content=L.mathify(L.norm(o)).inl; } j+=c.colSpan||1; }); }); lines.push({table:t}); }
  function di(node,f){ node.childNodes.forEach(n=>{
    if(n.nodeType===8){ if(/msEquation/.test(n.nodeValue)) congThuc+=(n.nodeValue.match(/<m:oMath[ >]/g)||[]).length; return; }
    if(n.nodeType===3){ if(f.cs){ chiSo(cur,n.nodeValue.replace(/\s+/g,' '),f.cs>0,{b:f.b,i:f.i,u:f.u}); return; } chu(n.nodeValue,f); return; }
    if(n.nodeType!==1) return; const t=n.nodeName.toUpperCase(), st=n.style||{}; if(BO.test(t)||st.display==='none'||/mso-hide:\s*all/.test(n.getAttribute('style')||'')||n.classList.contains('de-qbar')||n.classList.contains('de-tbar')) return;
    if(n.dataset&&n.dataset.tex!=null){ cur.push({t:'math',tex:n.dataset.tex,display:n.dataset.d==='1'}); return; }
    if(t==='BR'){ if(/page-break|mso-special/.test(n.getAttribute('style')||'')) return; xong(); return; }
    if(t==='IMG'||t==='V:IMAGEDATA'){ if(t==='IMG'&&!(n.width&&n.width<4)) hinh++; return; }
    if(t==='TABLE'){ xong(); bang(n); return; }
    const k=KHOI.test(t); if(k) xong(); di(n,kieu(n,f)); if(k) xong(); }); }
  di(d.body,{b:false,i:false,u:false,cs:0}); xong(); /* ảnh dự phòng của công thức nằm trong khối <![if !msEquation]> nên không tính là hình */
  return {lines:lines,congThuc:congThuc,hinh:Math.max(0,hinh-congThuc)}; }
Object.assign(L,{ htmlToLines:htmlToLines });
})();
