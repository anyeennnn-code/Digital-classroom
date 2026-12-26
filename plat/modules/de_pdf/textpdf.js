/* ===== Soạn đề – PDF chữ thật (F-C4) =====
   Dựng PDF từ chính các trang in mà DE.layout.build đã dàn (cùng hàm với bản ảnh F-A7, nên bố cục giống hệt):
   - chữ: phông nhúng "PHS Serif" (fonts.js, bản cắt gọn của Liberation Serif – cùng số đo chữ với Times New Roman),
     mỗi từ đặt đúng vị trí trình duyệt đã dàn (Range.getClientRects), co giãn ngang (Tz) cho khớp bề rộng; có ToUnicode
     nên chọn, chép, tìm được chữ (cả tiếng Việt); kí hiệu mà phông này không có (∈ ⊥ ∥ △ ℝ ⇌ ⁺ ℃…) lấy từ phông "PHS Symbol"
     (bản cắt gọn của STIX Two Math); kí tự cả hai phông đều không có thì ném lỗi nêu rõ kí tự, bên gọi lùi về PDF ảnh nên không mất chữ;
   - công thức: SVG của MathJax đổi thành đường vectơ PDF (path, rect, text); hình nào không đổi được thì chèn ảnh của riêng công thức đó;
   - hình (img): ảnh JPEG đặt đúng khung; viền, nền, gạch dưới, vòng đáp án (box-shadow) vẽ bằng nét vectơ.
   Phần thuần (parseTTF, pathOps, parseTransform, mul) mở ở window.DE_TEXTPDF để kiểm thử trong node.
   DE_TEXTPDF.make(pages) → Promise<{blob, stats}>; lỗi thì bên gọi (pdf.js) lùi về PDF ảnh. */
(function(G){
const T=G.DE_TEXTPDF=G.DE_TEXTPDF||{};
/* ---------- đọc phông TrueType ---------- */
function parseTTF(bytes){ const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength), tb={}, n=dv.getUint16(4);
  for(let i=0;i<n;i++){ const p=12+16*i, tag=String.fromCharCode(bytes[p],bytes[p+1],bytes[p+2],bytes[p+3]); tb[tag]={off:dv.getUint32(p+8),len:dv.getUint32(p+12)}; }
  const need=k=>{ if(!tb[k]) throw new Error('Phông thiếu bảng '+k); return tb[k].off; };
  const head=need('head'), hhea=need('hhea'), maxp=need('maxp'), hmtx=need('hmtx'), cmap=need('cmap');
  const upem=dv.getUint16(head+18), bbox=[dv.getInt16(head+36),dv.getInt16(head+38),dv.getInt16(head+40),dv.getInt16(head+42)];
  const asc=dv.getInt16(hhea+4), desc=dv.getInt16(hhea+6), nHM=dv.getUint16(hhea+34), numGlyphs=dv.getUint16(maxp+4);
  let cap=Math.round(asc*0.75), italic=0;
  if(tb['OS/2']&&dv.getUint16(tb['OS/2'].off)>=2) cap=dv.getInt16(tb['OS/2'].off+88);
  if(tb.post) italic=dv.getInt32(tb.post.off+4)/65536;
  const adv=g=>dv.getUint16(hmtx+4*Math.min(g,nHM-1));
  // cmap: ưu tiên (3,10) dạng 12, rồi (3,1) dạng 4
  const nSub=dv.getUint16(cmap+2); let f12=null, f4=null;
  for(let i=0;i<nSub;i++){ const pid=dv.getUint16(cmap+4+8*i), eid=dv.getUint16(cmap+6+8*i), o=cmap+dv.getUint32(cmap+8+8*i), fmt=dv.getUint16(o);
    if(pid===3&&eid===10&&fmt===12) f12=o; else if(pid===3&&eid===1&&fmt===4) f4=o; else if(pid===0&&fmt===12&&!f12) f12=o; else if(pid===0&&fmt===4&&!f4) f4=o; }
  const map=new Map();
  if(f12){ const ng=dv.getUint32(f12+12); for(let i=0;i<ng;i++){ const p=f12+16+12*i, s=dv.getUint32(p), e=dv.getUint32(p+4), g=dv.getUint32(p+8); for(let c=s;c<=e;c++) map.set(c,g+c-s); } }
  else if(f4){ const sx2=dv.getUint16(f4+6), seg=sx2/2, endO=f4+14, startO=endO+sx2+2, deltaO=startO+sx2, roO=deltaO+sx2;
    for(let i=0;i<seg;i++){ const e=dv.getUint16(endO+2*i), s=dv.getUint16(startO+2*i), d=dv.getInt16(deltaO+2*i), ro=dv.getUint16(roO+2*i);
      for(let c=s;c<=e&&c!==0xFFFF;c++){ let g; if(!ro) g=(c+d)&0xFFFF; else { const gp=roO+2*i+ro+2*(c-s); g=dv.getUint16(gp); if(g) g=(g+d)&0xFFFF; } if(g) map.set(c,g); } } }
  else throw new Error('Phông không có bảng mã Unicode');
  return { bytes:bytes, upem:upem, bbox:bbox, asc:asc, desc:desc, cap:cap, italic:italic, numGlyphs:numGlyphs, gid:c=>map.get(c)||0, adv:adv, has:c=>map.has(c) }; }
/* ---------- ma trận [a,b,c,d,e,f]: x' = a x + c y + e, y' = b x + d y + f ---------- */
const ID=[1,0,0,1,0,0];
/** áp A trước rồi B */
function mul(A,B){ return [A[0]*B[0]+A[1]*B[2], A[0]*B[1]+A[1]*B[3], A[2]*B[0]+A[3]*B[2], A[2]*B[1]+A[3]*B[3], A[4]*B[0]+A[5]*B[2]+B[4], A[4]*B[1]+A[5]*B[3]+B[5]]; }
/** thuộc tính transform của SVG → ma trận (áp từ phải sang trái như SVG) */
function parseTransform(s){ let M=ID.slice(); const re=/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g; let m; const list=[];
  while((m=re.exec(String(s||'')))){ const v=m[2].split(/[\s,]+/).filter(Boolean).map(Number); let X;
    if(m[1]==='matrix') X=v.slice(0,6); else if(m[1]==='translate') X=[1,0,0,1,v[0]||0,v[1]||0]; else if(m[1]==='scale') X=[v[0],0,0,v.length>1?v[1]:v[0],0,0];
    else if(m[1]==='rotate'){ const a=(v[0]||0)*Math.PI/180, c=Math.cos(a), s2=Math.sin(a); X=[c,s2,-s2,c,0,0]; if(v.length>2) X=mul(mul([1,0,0,1,-v[1],-v[2]],X),[1,0,0,1,v[1],v[2]]); }
    else if(m[1]==='skewX') X=[1,0,Math.tan(v[0]*Math.PI/180),1,0,0]; else X=[1,Math.tan(v[0]*Math.PI/180),0,1,0,0];
    list.push(X); }
  for(let i=list.length-1;i>=0;i--) M=mul(M,list[i]); return M; }
const nf=v=>{ const r=Math.round(v*1000)/1000; return (Object.is(r,-0)?0:r).toString(); };
/** đường SVG (thuộc tính d) → lệnh vẽ PDF (m l c h); cung (A) chưa hỗ trợ → ném lỗi */
function pathOps(d){ const tk=String(d||'').match(/[MmLlHhVvCcSsQqTtZzAa]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g)||[]; let i=0, cmd='', x=0, y=0, sx=0, sy=0, cx=0, cy=0, qx=0, qy=0, prev=''; const out=[];
  const num=()=>{ const v=parseFloat(tk[i++]); if(!isFinite(v)) throw new Error('đường SVG hỏng'); return v; };
  const isNum=()=>i<tk.length&&!/^[A-Za-z]$/.test(tk[i]);
  const C3=(x1,y1,x2,y2,x3,y3)=>{ out.push(nf(x1)+' '+nf(y1)+' '+nf(x2)+' '+nf(y2)+' '+nf(x3)+' '+nf(y3)+' c'); };
  while(i<tk.length){ if(/^[A-Za-z]$/.test(tk[i])) cmd=tk[i++]; else if(!cmd) throw new Error('đường SVG hỏng');
    const rel=cmd===cmd.toLowerCase(), C=cmd.toUpperCase();
    if(C==='Z'){ out.push('h'); x=sx; y=sy; prev='Z'; continue; }
    if(C==='A') throw new Error('cung tròn trong SVG');
    if(C==='M'){ let first=true; do { let nx=num(), ny=num(); if(rel){ nx+=x; ny+=y; } x=nx; y=ny; if(first){ sx=x; sy=y; out.push(nf(x)+' '+nf(y)+' m'); first=false; } else out.push(nf(x)+' '+nf(y)+' l'); } while(isNum()); prev='L'; continue; }
    do { if(C==='L'){ let nx=num(), ny=num(); if(rel){ nx+=x; ny+=y; } x=nx; y=ny; out.push(nf(x)+' '+nf(y)+' l'); }
      else if(C==='H'){ let nx=num(); if(rel) nx+=x; x=nx; out.push(nf(x)+' '+nf(y)+' l'); }
      else if(C==='V'){ let ny=num(); if(rel) ny+=y; y=ny; out.push(nf(x)+' '+nf(y)+' l'); }
      else if(C==='C'){ let a=num(),b=num(),c=num(),e=num(),f=num(),g=num(); if(rel){ a+=x; b+=y; c+=x; e+=y; f+=x; g+=y; } C3(a,b,c,e,f,g); cx=c; cy=e; x=f; y=g; }
      else if(C==='S'){ let c=num(),e=num(),f=num(),g=num(); if(rel){ c+=x; e+=y; f+=x; g+=y; } const a=/[CS]/.test(prev)?2*x-cx:x, b=/[CS]/.test(prev)?2*y-cy:y; C3(a,b,c,e,f,g); cx=c; cy=e; x=f; y=g; }
      else if(C==='Q'||C==='T'){ let a, b; if(C==='Q'){ a=num(); b=num(); if(rel){ a+=x; b+=y; } } else { a=/[QT]/.test(prev)?2*x-qx:x; b=/[QT]/.test(prev)?2*y-qy:y; }
        let f=num(), g=num(); if(rel){ f+=x; g+=y; } C3(x+2/3*(a-x),y+2/3*(b-y),f+2/3*(a-f),g+2/3*(b-g),f,g); qx=a; qy=b; x=f; y=g; }
      prev=C; } while(isNum());
  }
  return out.join('\n'); }
Object.assign(T,{parseTTF:parseTTF,parseTransform:parseTransform,pathOps:pathOps,mul:mul});
if(typeof document==='undefined') return;

/* ---------- phần chạy trên trình duyệt ---------- */
const enc=new TextEncoder();
let FONTS=null;
function fonts(){ if(FONTS) return FONTS; const F=G.DE_PDF_FONTS; if(!F) throw new Error('Thiếu phông nhúng (fonts.js).'); FONTS={};
  ['r','b','i','bi','s'].forEach(k=>{ const s=atob(F[k]), b=new Uint8Array(s.length); for(let i=0;i<s.length;i++) b[i]=s.charCodeAt(i); FONTS[k]=parseTTF(b); FONTS[k].key=k; }); return FONTS; }
async function deflate(u8){ if(typeof CompressionStream==='undefined') return null; const cs=new CompressionStream('deflate'), w=cs.writable.getWriter(); w.write(u8); w.close();
  return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }
const hex4=n=>n.toString(16).padStart(4,'0');
const rgbOf=s=>{ const m=/rgba?\(([^)]+)\)/.exec(s||''); if(!m) return null; const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(Number); if(v.length>3&&v[3]===0) return null; return v.slice(0,3).map(x=>x/255); };
const col=(c,op)=>c.map(nf).join(' ')+' '+op;

async function make(pages,opts){ opts=opts||{}; const F=fonts(), used={r:new Map(),b:new Map(),i:new Map(),bi:new Map(),s:new Map()}, images=[], streams=[], stats={words:0,math:0,mathRaster:0,images:0,missing:0};
  const PW=595.28, lost=new Set(), SF=F.s, coKi=(fo,cp)=>!!fo.gid(cp), VO=/[\s\u200B-\u200F\u2060-\u2064\uFEFF\uFE00-\uFE0F]/;
  for(const page of pages){ const P=page.getBoundingClientRect(), k=PW/P.width, H=P.height*k, nTo=+page.dataset.to||1, HT=H/nTo, outs=Array.from({length:nTo},()=>[]);
    /* trang ghép nhiều tờ A4 (đoạn văn dài, DE.layout): mỗi tờ một trang PDF; lệnh vẽ của phần tử nằm vắt qua hai tờ ghi vào cả hai */
    let tg=[0]; const out={push:s=>tg.forEach(i=>outs[i].push(s))}, vao=(a,b)=>{ if(nTo>1){ const f=y=>Math.max(0,Math.min(nTo-1,Math.floor((y-P.top)*k/HT))); tg=[]; for(let i=f(a);i<=f(b);i++) tg.push(i); } }, giua=r=>vao((r.top+r.bottom)/2,(r.top+r.bottom)/2);
    const X=px=>nf((px-P.left)*k), Y=py=>nf(H-(py-P.top)*k);
    const PG=[k,0,0,-k,-P.left*k,H+P.top*k]; // điểm màn hình → điểm PDF
    /* nền, viền, vòng đáp án */
    const strokeRR=(x,y,w,h,r,lw,c)=>{ r=Math.min(r,w/2,h/2); const K=0.5523*r; out.push('q '+col(c,'RG')+' '+nf(lw*k)+' w '+rrPath(x,y,w,h,r,K)+' S Q'); };
    const rrPath=(x,y,w,h,r,K)=>{ if(r<=0.01) return X(x)+' '+Y(y+h)+' '+nf(w*k)+' '+nf(h*k)+' re';
      const p=(a,b)=>X(a)+' '+Y(b); return p(x+r,y)+' m '+p(x+w-r,y)+' l '+p(x+w-r+K,y)+' '+p(x+w,y+r-K)+' '+p(x+w,y+r)+' c '+p(x+w,y+h-r)+' l '+p(x+w,y+h-r+K)+' '+p(x+w-r+K,y+h)+' '+p(x+w-r,y+h)+' c '+p(x+r,y+h)+' l '+p(x+r-K,y+h)+' '+p(x,y+h-r+K)+' '+p(x,y+h-r)+' c '+p(x,y+r)+' l '+p(x,y+r-K)+' '+p(x+r-K,y)+' '+p(x+r,y)+' c h'; };
    page.querySelectorAll('*').forEach(el=>{ if(el.closest('svg')) return; const cs=getComputedStyle(el); if(cs.display==='none'||cs.visibility==='hidden') return;
      const r=el.getBoundingClientRect(); if(!r.width||!r.height) return; vao(r.top,r.bottom); const rad=parseFloat(cs.borderTopLeftRadius)||0;
      const bg=rgbOf(cs.backgroundColor); if(bg&&!(bg[0]===1&&bg[1]===1&&bg[2]===1)&&el!==page) out.push('q '+col(bg,'rg')+' '+rrPath(r.left,r.top,r.width,r.height,rad,0.5523*Math.min(rad,r.width/2,r.height/2))+' f Q');
      const sides=['Top','Right','Bottom','Left'].map(s=>({w:parseFloat(cs['border'+s+'Width'])||0,c:rgbOf(cs['border'+s+'Color']),st:cs['border'+s+'Style']}));
      const all=sides.every(s=>s.w>0&&s.c&&s.st!=='none'&&s.w===sides[0].w);
      if(all&&rad>0.5) strokeRR(r.left+sides[0].w/2,r.top+sides[0].w/2,r.width-sides[0].w,r.height-sides[0].w,rad,sides[0].w,sides[0].c);
      else sides.forEach((s,i)=>{ if(!(s.w>0&&s.c&&s.st!=='none'&&s.st!=='hidden')) return; const h=s.w/2; let a,b;
        if(i===0){ a=[r.left,r.top+h]; b=[r.right,r.top+h]; } else if(i===1){ a=[r.right-h,r.top]; b=[r.right-h,r.bottom]; } else if(i===2){ a=[r.left,r.bottom-h]; b=[r.right,r.bottom-h]; } else { a=[r.left+h,r.top]; b=[r.left+h,r.bottom]; }
        out.push('q '+col(s.c,'RG')+' '+nf(s.w*k)+' w '+(s.st==='dashed'?'['+nf(3*s.w*k)+'] 0 d ':s.st==='dotted'?'['+nf(s.w*k)+'] 0 d ':'')+X(a[0])+' '+Y(a[1])+' m '+X(b[0])+' '+Y(b[1])+' l S Q'); });
      const bs=cs.boxShadow; if(bs&&bs!=='none'){ const m=/(rgba?\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px/.exec(bs); if(m&&+m[4]===0&&+m[5]>0){ const sp=+m[5], c=rgbOf(m[1]); if(c) strokeRR(r.left+(+m[2])-sp/2,r.top+(+m[3])-sp/2,r.width+sp,r.height+sp,rad+sp/2,sp,c); } } });
    /* hình */
    for(const im of page.querySelectorAll('img')){ const r=im.getBoundingClientRect(); if(!r.width||!r.height||!im.complete||!im.naturalWidth) continue; giua(r);
      const sc=Math.min(2,2400/Math.max(r.width,r.height)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(r.width*sc*1.5)); c.height=Math.max(1,Math.round(r.height*sc*1.5)); const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(im,0,0,c.width,c.height);
      const id=images.length; images.push({w:c.width,h:c.height,bytes:b64bytes(c.toDataURL('image/jpeg',0.92))}); stats.images++;
      out.push('q '+nf(r.width*k)+' 0 0 '+nf(r.height*k)+' '+X(r.left)+' '+nf(H-(r.bottom-P.top)*k)+' cm /Im'+id+' Do Q'); }
    /* công thức (SVG của MathJax) */
    for(const svg of page.querySelectorAll('svg')){ if(svg.parentNode.closest('svg')) continue; const r=svg.getBoundingClientRect(); if(!r.width||!r.height) continue; giua(r); stats.math++;
      try{ const vb=(svg.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number); const sx=vb.length===4&&vb[2]?r.width/vb[2]:1, sy=vb.length===4&&vb[3]?r.height/vb[3]:1;
        const M0=mul([sx,0,0,sy,r.left-(vb[0]||0)*sx,r.top-(vb[1]||0)*sy],PG), ops=[], seq=[]; drawSvg(svg,M0,ops,F,used,seq);
        /* co giãn chữ ẩn cho vừa tới ký tự kế tiếp cùng dòng để chép ra liền chữ */
        seq.forEach((o,i)=>{ if(!o.inv) return; const nx=seq[i+1], em=1000*Math.abs(o.m[0]); o.tz=100; if(nx){ const nxX=nx.inv?nx.m[4]:nx.x, nxY=nx.inv?nx.m[5]:nx.y, w=o.adv*o.m[0]; if(Math.abs(nxY-o.m[5])<0.3*em&&nxX>o.m[4]&&nxX-o.m[4]<2*em&&w>0) o.tz=Math.max(20,Math.min(300,(nxX-o.m[4])/w*100)); } });
        out.push(ops.map(o=>typeof o==='string'?o:'q BT 3 Tr /Fr 1000 Tf '+nf(o.tz)+' Tz '+o.m.map(nf).join(' ')+' Tm <'+o.gids.map(hex4).join('')+'> Tj ET Q').join('\n')); }
      catch(e){ stats.mathRaster++; const png=await svgPng(svg,r); if(png){ const id=images.length; images.push(png); out.push('q '+nf(r.width*k)+' 0 0 '+nf(r.height*k)+' '+X(r.left)+' '+nf(H-(r.bottom-P.top)*k)+' cm /Im'+id+' Do Q'); } } }
    /* chữ */
    const tw=document.createTreeWalker(page,NodeFilter.SHOW_TEXT,{acceptNode:n=>{ const p=n.parentElement; if(!p||p.closest('svg,mjx-assistive-mml,style,script,title')) return NodeFilter.FILTER_REJECT; return /\S/.test(n.data)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT; }});
    const rg=document.createRange(); let tn;
    while((tn=tw.nextNode())){ const el=tn.parentElement, cs=getComputedStyle(el); if(cs.visibility==='hidden'||cs.display==='none') continue;
      const bold=(parseInt(cs.fontWeight,10)||400)>=600, ital=/italic|oblique/.test(cs.fontStyle), fk=bold&&ital?'bi':bold?'b':ital?'i':'r', fo=F[fk], sizePx=parseFloat(cs.fontSize)||16, c=rgbOf(cs.color)||[0,0,0];
      let under=false; for(let e=el;e&&e!==page;e=e.parentElement){ const d=getComputedStyle(e).textDecorationLine||''; if(/underline/.test(d)){ under=true; break; } if(/^(block|list-item|table-cell|grid|flex)$/.test(getComputedStyle(e).display)) break; }
      const re=/\S+/g; let m; const s=tn.data;
      while((m=re.exec(s))){ const word=m[0], st=m.index, sp=s.slice(st+word.length).match(/^\s+/), rest=sp?' ':'';
        rg.setStart(tn,st); rg.setEnd(tn,st+word.length); const rects=[...rg.getClientRects()].filter(x=>x.width>0);
        if(!rects.length) continue; stats.words++;
        /* từ có kí hiệu ngoài phông chữ: tách thành các đoạn theo phông, mỗi đoạn đặt đúng chỗ trình duyệt đã dàn */
        const ki=[]; for(let j=0;j<word.length;){ const cp=word.codePointAt(j), ch=String.fromCodePoint(cp), f=VO.test(ch)?null:coKi(fo,cp)?fk:coKi(SF,cp)?'s':'?'; if(f==='?') lost.add(ch); ki.push([j,ch,f]); j+=ch.length; }
        const box=(a,b)=>{ rg.setStart(tn,st+a); rg.setEnd(tn,st+b); return rg.getClientRects()[0]; };
        let parts; const thuan=ki.every(x=>x[2]===fk||x[2]===null);
        if(rects.length===1&&thuan) parts=[[word+rest,rects[0],fk]];
        else if(rects.length===1){ const ds=[]; ki.forEach(x=>{ const c=ds[ds.length-1], f=x[2]||(c?c[2]:fk); if(c&&c[2]===f) c[1]+=x[1]; else ds.push([x[0],x[1],f]); }); parts=ds.map((x,n)=>[x[1]+(n===ds.length-1?rest:''),box(x[0],x[0]+x[1].length),x[2]]).filter(x=>x[1]); }
        else parts=ki.map(x=>[x[1],box(x[0],x[0]+x[1].length),x[2]||fk]).filter(x=>x[1]);
        for(const [txt,rr,pk] of parts){ if(pk==='?') continue; const pf=F[pk], cps=[...txt].filter(ch=>pf.gid(ch.codePointAt(0))), gids=cps.map(ch=>{ const g=pf.gid(ch.codePointAt(0)); if(!used[pk].has(g)) used[pk].set(g,ch); return g; }); if(!gids.length) continue; giua(rr);
          const core=txt.replace(/\s+$/,''), nat=[...core].reduce((a,ch)=>{ const g=pf.gid(ch.codePointAt(0)); return a+(g?pf.adv(g):0); },0)*sizePx/pf.upem;
          const tz=nat>0?Math.max(pk==='s'?50:70,Math.min(pk==='s'?200:130,rr.width/nat*100)):100, aR=Math.round(fo.asc*sizePx/fo.upem), dR=Math.round(-fo.desc*sizePx/fo.upem), base=Math.abs(rr.height-aR-dR)<0.6?rr.top+aR:rr.top+rr.height*fo.asc/(fo.asc-fo.desc) /* Chrome làm tròn ascent/descent ra px */, szPt=sizePx*k;
          out.push('BT 0 Tr /F'+pk+' '+nf(szPt)+' Tf '+nf(tz)+' Tz '+col(c,'rg')+' 1 0 0 1 '+X(rr.left)+' '+Y(base)+' Tm <'+gids.map(hex4).join('')+'> Tj ET');
          if(under) out.push('q '+col(c,'RG')+' '+nf(sizePx*0.06*k)+' w '+X(rr.left)+' '+Y(base+sizePx*0.12)+' m '+X(rr.left+rr.width)+' '+Y(base+sizePx*0.12)+' l S Q'); } } }
    outs.forEach((o,i)=>streams.push({w:PW,h:HT,ops:nTo>1?'q 1 0 0 1 0 '+nf(-(H-(i+1)*HT))+' cm\n'+o.join('\n')+'\nQ':o.join('\n')})); }
  stats.missing=lost.size; if(lost.size){ const e=new Error('kí tự không có trong phông: '+[...lost].join(' ')); e.lost=[...lost]; throw e; }
  return {blob:await writePdf(streams,images,used,F),stats:stats}; }
function b64bytes(u){ const s=atob(u.split(',')[1]), b=new Uint8Array(s.length); for(let i=0;i<s.length;i++) b[i]=s.charCodeAt(i); return b; }
function svgPng(svg,r){ return new Promise(res=>{ const c=svg.cloneNode(true); c.setAttribute('width',Math.ceil(r.width*3)); c.setAttribute('height',Math.ceil(r.height*3)); c.setAttribute('color','#000');
  const im=new Image(); im.onload=()=>{ const cv=document.createElement('canvas'); cv.width=Math.ceil(r.width*3); cv.height=Math.ceil(r.height*3); const g=cv.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,cv.width,cv.height); g.drawImage(im,0,0,cv.width,cv.height); res({w:cv.width,h:cv.height,bytes:b64bytes(cv.toDataURL('image/jpeg',0.95))}); };
  im.onerror=()=>res(null); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c)); }); }
/** duyệt SVG của MathJax: g / svg lồng / path / rect / line / text / use, cộng dồn transform */
function drawSvg(node,M,ops,F,used,seq){ for(const el of node.children){ const tag=el.tagName.toLowerCase(); if(tag==='defs'||tag==='title'||tag==='desc'||tag==='style'||tag==='metadata') continue;
    if(el.getAttribute('visibility')==='hidden'||el.getAttribute('display')==='none') continue;
    let m=el.hasAttribute('transform')?mul(parseTransform(el.getAttribute('transform')),M):M; const cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden') continue;
    const fill=cs.fill&&cs.fill!=='none'?rgbOf(cs.fill):null, cm=a=>a.map(nf).join(' ')+' cm';
    if(tag==='g'||tag==='a'){ drawSvg(el,m,ops,F,used,seq); continue; }
    if(tag==='svg'){ const x=+el.getAttribute('x')||0, y=+el.getAttribute('y')||0, vb=(el.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number); let N=[1,0,0,1,x,y];
      if(vb.length===4&&vb[2]&&vb[3]){ const w=parseFloat(el.getAttribute('width'))||vb[2], h=parseFloat(el.getAttribute('height'))||vb[3]; N=mul([w/vb[2],0,0,h/vb[3],-vb[0]*w/vb[2],-vb[1]*h/vb[3]],N); }
      drawSvg(el,mul(N,m),ops,F,used,seq); continue; }
    if(tag==='use'){ const href=el.getAttribute('href')||el.getAttribute('xlink:href')||''; const ref=href[0]==='#'?el.ownerDocument.getElementById(href.slice(1)):null; if(!ref) continue;
      const u=mul([1,0,0,1,+el.getAttribute('x')||0,+el.getAttribute('y')||0],m); const wrap={children:[ref]}; drawSvg(wrap,u,ops,F,used,seq); continue; }
    if(tag==='path'){ if(!fill) continue; const p=pathOps(el.getAttribute('d')); if(p) ops.push('q '+cm(m)+' '+col(fill,'rg')+'\n'+p+'\nf Q');
      /* chữ ẩn (Tr 3) đúng chỗ từng ký tự của công thức để chọn, chép, tìm được; data-c là mã ký tự MathJax ghi trên nét chữ */
      const dc=el.getAttribute('data-c'); if(dc){ const ch=plainMath(parseInt(dc,16)), fo=F.r; if(ch){ const gids=[...ch].map(c=>fo.gid(c.codePointAt(0))); if(gids.every(Boolean)){ gids.forEach((g,i)=>{ if(!used.r.has(g)) used.r.set(g,[...ch][i]); }); const o={inv:true,m:m,gids:gids,adv:gids.reduce((a,g)=>a+fo.adv(g),0)*1000/fo.upem}; ops.push(o); if(seq) seq.push(o); } } }
      continue; }
    if(tag==='rect'){ if(!fill) continue; const x=+el.getAttribute('x')||0, y=+el.getAttribute('y')||0, w=parseFloat(el.getAttribute('width'))||0, h=parseFloat(el.getAttribute('height'))||0; if(w&&h) ops.push('q '+cm(m)+' '+col(fill,'rg')+' '+nf(x)+' '+nf(y)+' '+nf(w)+' '+nf(h)+' re f Q'); continue; }
    if(tag==='line'){ const sc=rgbOf(cs.stroke); const sw=parseFloat(el.getAttribute('stroke-width')||cs.strokeWidth)||0; if(!sc||!sw) continue; ops.push('q '+cm(m)+' '+col(sc,'RG')+' '+nf(sw)+' w '+nf(+el.getAttribute('x1')||0)+' '+nf(+el.getAttribute('y1')||0)+' m '+nf(+el.getAttribute('x2')||0)+' '+nf(+el.getAttribute('y2')||0)+' l S Q'); continue; }
    if(tag==='text'){ const s=el.textContent; if(!s.trim()) continue; const bold=/bold|[6-9]00/.test(el.getAttribute('font-weight')||cs.fontWeight), ital=/italic/.test(el.getAttribute('font-style')||''), fk=bold&&ital?'bi':bold?'b':ital?'i':'r', fo=F[fk];
      const size=parseFloat(el.getAttribute('font-size'))||parseFloat(cs.fontSize)||16, x=+el.getAttribute('x')||0, y=+el.getAttribute('y')||0;
      if([...s].some(ch=>/\S/.test(ch)&&!fo.gid(ch.codePointAt(0)))) throw new Error('kí tự ngoài phông trong công thức');
      const gids=[...s].map(ch=>{ const g=fo.gid(ch.codePointAt(0)); if(g&&!used[fk].has(g)) used[fk].set(g,ch); return g; });
      const Tm=mul([1,0,0,-1,x,y],m); if(seq) seq.push({x:Tm[4],y:Tm[5]}); ops.push('BT 0 Tr 100 Tz /F'+fk+' '+nf(size)+' Tf '+(fill?col(fill,'rg'):'0 0 0 rg')+' '+Tm.map(nf).join(' ')+' Tm <'+gids.map(hex4).join('')+'> Tj ET'); continue; }
    if(tag==='foreignobject'||tag==='image'||tag==='circle'||tag==='ellipse'||tag==='polygon'||tag==='polyline') throw new Error('SVG có '+tag);
    drawSvg(el,m,ops,F,used,seq); } }
/** chữ toán (Mathematical Alphanumeric Symbols) → chữ thường để tìm "f(x)" ra; ký tự khác giữ nguyên */
function plainMath(cp){ if(!isFinite(cp)||cp<0x20) return ''; if(cp===0x210E) return 'h'; const DS={0x211D:'R',0x2115:'N',0x2124:'Z',0x211A:'Q',0x2102:'C',0x2119:'P'}; if(DS[cp]) return DS[cp];
  const R=[[0x1D400,'A'],[0x1D41A,'a'],[0x1D434,'A'],[0x1D44E,'a'],[0x1D468,'A'],[0x1D482,'a'],[0x1D49C,'A'],[0x1D4B6,'a'],[0x1D4D0,'A'],[0x1D4EA,'a'],[0x1D504,'A'],[0x1D51E,'a'],[0x1D538,'A'],[0x1D552,'a'],[0x1D56C,'A'],[0x1D586,'a'],[0x1D5A0,'A'],[0x1D5BA,'a'],[0x1D5D4,'A'],[0x1D5EE,'a'],[0x1D608,'A'],[0x1D622,'a'],[0x1D63C,'A'],[0x1D656,'a'],[0x1D670,'A'],[0x1D68A,'a']];
  for(const [b,c] of R) if(cp>=b&&cp<b+26) return String.fromCharCode(c.charCodeAt(0)+cp-b);
  if(cp>=0x1D7CE&&cp<=0x1D7FF) return String.fromCharCode(48+(cp-0x1D7CE)%10);
  if(cp>=0x1D6A8&&cp<=0x1D7C9){ const g='ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡϴΣΤΥΦΧΨΩ∇αβγδεζηθικλμνξοπρςστυφχψω∂ϵϑϰϕϱϖ'; return g[(cp-0x1D6A8)%58]||''; }
  if(cp===0x2061||cp===0x2062||cp===0x2063) return '';
  return String.fromCodePoint(cp); }
T.plainMath=plainMath;
/* ---------- ghi tệp PDF ---------- */
async function writePdf(pages,images,used,F){ const objs=[]; const add=v=>{ objs.push(v); return objs.length; };
  const stream=async(dict,u8,compress)=>{ let data=u8, filt=''; if(compress!==false){ const z=await deflate(u8); if(z&&z.length<u8.length){ data=z; filt=' /Filter /FlateDecode'; } } return add({dict:'<< '+dict+filt+' /Length '+data.length+' >>',data:data}); };
  const catalog=add(null), pagesId=add(null), fontRefs={};
  for(const k of Object.keys(used)){ if(!used[k].size) continue; const f=F[k], gids=[...used[k].keys()].sort((a,b)=>a-b), sc=1000/f.upem, name=k==='s'?'PHSSymbol-Regular':'PHSSerif-'+({r:'Regular',b:'Bold',i:'Italic',bi:'BoldItalic'})[k];
    const ff=await stream('/Length1 '+f.bytes.length,f.bytes);
    const fd=add({dict:'<< /Type /FontDescriptor /FontName /'+name+' /Flags '+(k==='i'||k==='bi'?98:34)+' /FontBBox ['+f.bbox.map(v=>Math.round(v*sc)).join(' ')+'] /ItalicAngle '+nf(f.italic)+' /Ascent '+Math.round(f.asc*sc)+' /Descent '+Math.round(f.desc*sc)+' /CapHeight '+Math.round(f.cap*sc)+' /StemV '+(k==='b'||k==='bi'?140:80)+' /FontFile2 '+ff+' 0 R >>'});
    const W=gids.map(g=>g+' ['+Math.round(f.adv(g)*sc)+']').join(' ');
    const cid=add({dict:'<< /Type /Font /Subtype /CIDFontType2 /BaseFont /'+name+' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor '+fd+' 0 R /CIDToGIDMap /Identity /DW 1000 /W ['+W+'] >>'});
    const u16=s=>[...s].map(ch=>{ const cp=ch.codePointAt(0); if(cp<0x10000) return hex4(cp); const v=cp-0x10000; return hex4(0xD800+(v>>10))+hex4(0xDC00+(v&0x3FF)); }).join('');
    let cmap='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
    for(let i=0;i<gids.length;i+=100){ const ch=gids.slice(i,i+100); cmap+=ch.length+' beginbfchar\n'+ch.map(g=>'<'+hex4(g)+'> <'+u16(used[k].get(g))+'>').join('\n')+'\nendbfchar\n'; }
    cmap+='endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';
    const tu=await stream('',enc.encode(cmap));
    fontRefs[k]=add({dict:'<< /Type /Font /Subtype /Type0 /BaseFont /'+name+' /Encoding /Identity-H /DescendantFonts ['+cid+' 0 R] /ToUnicode '+tu+' 0 R >>'}); }
  const imgRefs=[]; for(const im of images) imgRefs.push(await stream('/Type /XObject /Subtype /Image /Width '+im.w+' /Height '+im.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',im.bytes,false));
  const res='<< /Font << '+Object.keys(fontRefs).map(k=>'/F'+k+' '+fontRefs[k]+' 0 R').join(' ')+' >> /XObject << '+imgRefs.map((r,i)=>'/Im'+i+' '+r+' 0 R').join(' ')+' >> /ProcSet [/PDF /Text /ImageC] >>';
  const resId=add({dict:res}), kids=[];
  for(const pg of pages){ const c=await stream('',enc.encode(pg.ops)); kids.push(add({dict:'<< /Type /Page /Parent '+pagesId+' 0 R /MediaBox [0 0 '+nf(pg.w)+' '+nf(pg.h)+'] /Resources '+resId+' 0 R /Contents '+c+' 0 R >>'})); }
  objs[catalog-1]={dict:'<< /Type /Catalog /Pages '+pagesId+' 0 R >>'}; objs[pagesId-1]={dict:'<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.map(i=>i+' 0 R').join(' ')+'] >>'};
  const parts=[], offs=[]; let len=0; const push=b=>{ const u=typeof b==='string'?enc.encode(b):b; parts.push(u); len+=u.length; };
  push('%PDF-1.5\n%\xE2\xE3\xCF\xD3\n');
  objs.forEach((o,i)=>{ offs[i+1]=len; push((i+1)+' 0 obj\n'+o.dict); if(o.data){ push('\nstream\n'); push(o.data); push('\nendstream'); } push('\nendobj\n'); });
  const x=len; push('xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'); for(let i=1;i<=objs.length;i++) push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
  push('trailer\n<< /Size '+(objs.length+1)+' /Root '+catalog+' 0 R >>\nstartxref\n'+x+'\n%%EOF');
  return new Blob(parts,{type:'application/pdf'}); }
T.make=make; T.fonts=fonts;
})(typeof window!=='undefined'?window:globalThis);
