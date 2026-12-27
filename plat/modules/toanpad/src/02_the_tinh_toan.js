/* ================= THẺ TÍNH TOÁN: LỆNH KÝ HIỆU VÀ GIAO DIỆN ================= */
let lastRaw='';
/* các lệnh đã chạy (để 16_luu.js mở lại): [lệnh, đang tính theo độ]; lệnh chạy quá 1,5 giây thì không ghi */
let casLog=[];
const eqML=(l,r,op)=>MATH(mrow(typeof l==='string'?l:mml(l),mo(op||'='),typeof r==='string'?r:mml(r)));
const txtLine=(t,h)=>'<span class="lbl">'+esc(t)+'</span> '+(h||'');
function toSrc(a){
  switch(a.t){
    case 'n': return a.dec?a.dec:(a.q.d===1n?(a.q.n<0n?'('+a.q.n+')':String(a.q.n)):'('+a.q.n+'/'+a.q.d+')');
    case 'f': return '('+a.v+')';
    case 'v': return a.n;
    case 'neg': return '(-'+toSrc(a.e)+')';
    case 'b': return '('+toSrc(a.l)+a.op+toSrc(a.r)+')';
    case 'c': return a.n+'('+a.a.map(toSrc).join(',')+')';
    case 'r': return toSrc(a.l)+a.op+toSrc(a.r);
    case 'l': return '['+a.a.map(toSrc).join(',')+']';
  }
  throw uerr('Không chuyển được biểu thức.');
}
function plotOf(a){ try{ if(a.t==='r'||a.t==='l'||a.t==='txt'||a.t==='ml') return null; const fv=freeVars(a); if(fv.size!==1||!fv.has('x')) return null; const s=toSrc(a); compile(s); return s; }catch(e){ return null; } }
/* cú pháp, ví dụ hiện trên trang: ngăn đối số bằng ";", số thập phân dùng dấu phẩy */
const synV=s=>GDM?String(s).replace(/,\s*/g,'; '):String(s), exV=s=>GDM?synV(s).replace(/(\d)\.(?=\d)/g,'$1,'):String(s), decS=s=>GDM?decNorm(s):String(s), SEP=GDM?'; ':', ';
let ambNote='';
function emit(o){
  if(ambNote) o.note=(o.note?o.note+' · ':'')+ambNote;
  const div=document.createElement('div'); div.className='entry'+(o.bad?' bad':''); const raw=lastRaw;
  div.innerHTML='<span class="op">'+esc(o.title)+'</span>'+(o.lines||[]).map(l=>'<div class="a">'+l+'</div>').join('')+(o.note?'<div class="n">'+esc(o.note)+'</div>':'');
  const row=document.createElement('div'); row.className='row';
  const ed=document.createElement('button'); ed.className='link'; ed.textContent='Sửa lại lệnh'; ed.title=raw;
  ed.addEventListener('click',()=>{ const i=$('#casIn'); i.value=raw; i.focus(); synHint(); }); row.appendChild(ed);
  if(o.plot){ const b=document.createElement('button'); b.className='link'; b.textContent=o.plotLabel||'Vẽ đồ thị kết quả'; b.addEventListener('click',()=>{ show('graph'); addFunc(o.plot); }); row.appendChild(b); }
  div.appendChild(row); $('#hist').prepend(div);
}
function sameFn(a,b){
  try{ const vs=Array.from(new Set(Array.from(freeVars(a)).concat(Array.from(freeVars(b))))), fa=compileF(a,vs), fb=compileF(b,vs), pts=[0.37,1.283,-0.71,2.19,-1.57,3.3,0.05,-2.6,4.41,0.9]; let ok=0;
    for(let i=0;i<pts.length&&ok<4;i++){ const X=vs.map((_,j)=>pts[(i+j*3)%pts.length]+j*0.113), ya=fa(X), yb=fb(X); if(!isFinite(ya)||!isFinite(yb)) continue; if(Math.abs(ya-yb)>1e-6*Math.max(1,Math.abs(ya))) return false; ok++; }
    return ok>=2; }catch(e){ return false; }
}
const NOSYM=/\b(abs|sign|floor|ceil|mod|min|max|round)\(/; /* thư viện kí hiệu có thể chạy mãi không dừng với các hàm này */
function nerdSym(cmd,orig){ if(NOSYM.test(cmd)) return null; try{ const r=fromNerd(nerdEval(cmd)); if(junkQ(r)) return null; if(!orig||sameFn(orig,r)) return r; }catch(e){} return null; }
const autoVar=(a,pref)=>{ const fv=Array.from(freeVars(a)).sort(); if(pref&&fv.indexOf(pref)>=0) return pref; if(fv.indexOf('x')>=0) return 'x'; return fv[0]||'x'; };
const need=(a,lo,hi,name)=>{ if(a.length<lo||a.length>hi) throw uerr('Sai số lượng đối số. Cú pháp: '+(SYN[name]||name)); };
const varArg=(a,i,dflt)=>{ if(!a[i]) return dflt; if(a[i].t!=='v') throw uerr('Đối số thứ '+(i+1)+' phải là tên biến, ví dụ x.'); return a[i].n; };
const evNum=a=>{ try{ return ev(a,{}); }catch(e){ if(e.free) throw uerr('Biến '+e.free+' chưa có giá trị.'); throw e; } };
/* ----- phân thức ----- */
function fracOf(a){
  const one=Ni(1);
  switch(a.t){
    case 'neg': { const f=fracOf(a.e); return {n:Ng(f.n),d:f.d}; }
    case 'b': {
      if(a.op==='^'){ let k=null; try{ k=ev(a.r,{}); }catch(e){} if(k!==null&&isQ(k)&&qint(k)&&babs(k.n)<=40n){ const f=fracOf(a.l), e=Ni(babs(k.n)); return k.n>=0n?{n:Nb('^',f.n,e),d:Nb('^',f.d,e)}:{n:Nb('^',f.d,e),d:Nb('^',f.n,e)}; } return {n:a,d:one}; }
      const l=fracOf(a.l), r=fracOf(a.r);
      if(a.op==='*') return {n:Nb('*',l.n,r.n),d:Nb('*',l.d,r.d)};
      if(a.op==='/') return {n:Nb('*',l.n,r.d),d:Nb('*',l.d,r.n)};
      return {n:Nb(a.op,Nb('*',l.n,r.d),Nb('*',r.n,l.d)),d:Nb('*',l.d,r.d)}; }
  }
  return {n:a,d:one};
}
function ratSimplify(inl){ /* trả về cây đã rút gọn nếu là phân thức hữu tỉ, ngược lại null */
  const f=fracOf(inl); let pn, pd; try{ pn=polyOf(f.n); pd=polyOf(f.d); }catch(e){ return null; } if(!pn||!pd) return null; if(pd.size===0) throw uerr('Phép chia cho 0.');
  const vs=Array.from(new Set(pvars(pn).concat(pvars(pd))));
  if(vs.length<=1){ const v=vs[0]||'x'; let un=puni(pn,v), ud=puni(pd,v); const g=ugcd(un,ud); if(g.length>1){ un=udivmod(un,g).q; ud=udivmod(ud,g).q; }
    const lead=ud[ud.length-1]; un=un.map(q=>qdiv(q,lead)); ud=ud.map(q=>qdiv(q,lead));
    if(ud.length===1) return uniAST(un,v);
    let L=1n; un.concat(ud).forEach(q=>{ L=L*q.d/bgcd(L,q.d); }); const sc=qm(L); un=un.map(q=>qmul(q,sc)); ud=ud.map(q=>qmul(q,sc));
    let g2=0n; un.concat(ud).forEach(q=>{ g2=bgcd(g2,q.n); }); if(g2>1n){ const s2=qm(1n,g2); un=un.map(q=>qmul(q,s2)); ud=ud.map(q=>qmul(q,s2)); }
    return Nb('/',uniAST(un,v),uniAST(ud,v)); }
  if(pd.size===1&&pd.has('')) return polyAST(pmul(pn,pconst(qdiv(Q1,pd.get('').c))));
  try{ const g=pgcd(pn,pd); if(pdeg(g)>0){ const a=pdivx(pn,g), b=pdivx(pd,g); if(a&&b){ pn=a; pd=b; } } }catch(e){}
  if(pd.size===1&&pd.has('')) return polyAST(pmul(pn,pconst(qdiv(Q1,pd.get('').c))));
  { let L=1n, g=0n; [pn,pd].forEach(p=>p.forEach(t=>{ L=L*t.c.d/bgcd(L,t.c.d); })); [pn,pd].forEach(p=>p.forEach(t=>{ g=bgcd(g,t.c.n*(L/t.c.d)); })); let s=qm(L,g||1n); const ld=polyAST(pd); if(ld.t==='neg'||(ld.t==='b'&&/[-+]/.test(ld.op)&&/^\{"t":"neg"/.test(jkey((function f(u){ return u.t==='b'&&/[-+]/.test(u.op)?f(u.l):u; })(ld))))) s=qneg(s); pn=pscale(pn,s); pd=pscale(pd,s); }
  return Nb('/',polyAST(pn),polyAST(pd));
}
/* tổng các lũy thừa (kể cả số mũ âm): xếp bậc giảm dần, viết x⁻² thành 1/x² */
function laurent(inl){ const f=fracOf(inl); let n=null, d=null; try{ n=polyOf(f.n); d=polyOf(f.d); }catch(e){ return null; } if(!n||!d||d.size!==1||d.has('')) return null; const D=Array.from(d.values())[0], T=[]; n.forEach(t=>{ const e=Object.assign({},t.e); for(const k in D.e){ e[k]=(e[k]||0)-D.e[k]; if(!e[k]) delete e[k]; } T.push({c:qdiv(t.c,D.c),e:e}); });
  const tot=t=>Object.keys(t.e).reduce((s,k)=>s+t.e[k],0), vs=Object.keys(Object.assign({},...T.map(t=>t.e))).sort(); T.sort((a,b)=>tot(b)-tot(a)||vs.reduce((s,k)=>s||(b.e[k]||0)-(a.e[k]||0),0)); let res=null;
  T.forEach(t=>{ const P=sg=>vs.filter(k=>sg*(t.e[k]||0)>0).reduce((r,k)=>{ const m=Math.abs(t.e[k]), z=m===1?Nv(k):Nb('^',Nv(k),Ni(m)); return r?Nb('*',r,z):z; },null), a=P(1), b=P(-1), c=qabs(t.c); let x=a?withCoef(qm(c.n),a):Ni(c.n); const q=b?(c.d===1n?b:Nb('*',Ni(c.d),b)):c.d===1n?null:Ni(c.d); if(q) x=Nb('/',x,q); const neg=t.c.n<0n; res=res?Nb(neg?'-':'+',res,x):neg?Ng(x):x; }); return res; }
function symSimplify(src){
  const inl=inlineDefs(src); if(!freeVars(inl).size){ const s=srdAST(srdOf(inl)); if(s) return s; } let p=null; try{ p=polyOf(inl); }catch(e){ if(e.user&&/chia cho 0/.test(e.message)) throw e; }
  if(p){ const sm=simp(inl); if(sm.t==='b'&&sm.op==='/'&&isNum(sm.r)&&Array.from(p.values()).some(t=>t.c.d!==1n)){ let pt=null; try{ pt=polyOf(sm.l); }catch(e){} if(pt) return Nb('/',polyAST(pt),sm.r); } return polyAST(p); }
  const r=ratSimplify(inl); if(r) return r;
  const own=simp(inl), nd=nerdSym('simplify('+toNerd(inl)+')',inl);
  if(nd&&jkey(nd).length<=jkey(own).length) return nd;
  return own;
}
/* ----- phân tích nhân tử đa thức một biến ----- */
function factorUni(c,v,real,hy){
  const hAST=co=>{ if(!hy) return uniAST(co,v); const m=new Map(), k=co.length-1; co.forEach((q,i)=>{ if(q.n===0n) return; const e={}; if(i) e[v]=i; if(k-i) e[hy]=k-i; m.set(pkey(e),{c:q,e:e}); }); return polyAST(m); };
  const rr=rationalRoots(c); let rest=utrim(rr.rest), cst=Q1; const X=Nv(v), fs=[];
  let L=1n; rest.forEach(q=>{ L=L*q.d/bgcd(L,q.d); }); let ints=rest.map(q=>q.n*(L/q.d)), g=0n; ints.forEach(z=>{ g=bgcd(g,z); }); if(g===0n) g=1n; if(ints[ints.length-1]<0n) g=-g;
  cst=qm(g,L); let Rp=ints.map(z=>qm(z/g));
  const groups=[]; rr.roots.forEach(r=>{ const h=groups.find(z=>qcmp(z.r,r)===0); if(h) h.m++; else groups.push({r:r,m:1}); }); groups.sort((a,b)=>qcmp(a.r,b.r));
  groups.forEach(z=>{ const lin=hAST([qm(-z.r.n),qm(z.r.d)]); cst=qdiv(cst,qpow(qm(z.r.d),BigInt(z.m))); fs.push(z.m===1?lin:Nb('^',lin,Ni(z.m))); });
  let found=groups.length;
  if(Rp.length>1){
    if(real&&!hy&&Rp.length===3){ const qr=quadRoots(Rp[2],Rp[1],Rp[0]); if(qr.roots.length===2&&qr.roots[0].ast.t!=='f'){ cst=qmul(cst,Rp[2]); qr.roots.forEach(r=>fs.push(Nb('-',X,r.ast))); found+=2; Rp=[Q1]; } }
    if(Rp.length>1) fs.push(hAST(Rp));
  }
  let res=null; fs.forEach(f=>{ res=res?Nb('*',res,f):f; });
  if(!res) return {ast:Nn(cst),found:found};
  if(!(cst.n===1n&&cst.d===1n)) res=cst.n===-1n&&cst.d===1n?Ng(res):Nb('*',Nn(cst),res);
  return {ast:res,found:found,restDeg:Rp.length-1,nontrivial:fs.length>1||!(cst.n===1n&&cst.d===1n)||groups.some(z=>z.m>1)};
}
/* ----- nguyên hàm theo bảng cơ bản ----- */
function linOf(u,x){ if(!hasVar(u,x)) return null; try{ const a=simp(dAST(u,x)); if(hasVar(a,x)||isZero(a)) return null; return {a:a,b:simp(substAST(u,{[x]:Ni(0)}))}; }catch(e){ return null; } }
function intAST(a,x){
  const has=u=>hasVar(u,x), X=Nv(x);
  if(!has(a)) return Nb('*',a,X);
  const polyInt=()=>{ let p=null; try{ p=polyOf(a); }catch(e){} const u=p&&puni(p,x); return u?uniAST(uinteg(u),x):null; };
  if(isFlatPoly(a)){ const r=polyInt(); if(r) return r; }
  const r1=intRules(a,x); return r1||polyInt();
}
function intRules(a,x){
  const has=u=>hasVar(u,x), X=Nv(x);
  { const u=a.t==='c'&&a.n==='sqrt'?uniP(a.a[0],x):null; /* √(c − ax²) */ if(u&&u.length===3&&u[1].n===0n&&u[2].n<0n&&u[0].n>0n){ const A=qneg(u[2]), C=u[0]; return Nb('+',Nb('/',Nb('*',X,a),Ni(2)),Nb('*',Nb('/',Nn(C),Nb('*',Ni(2),valAST(sqrtV(A)))),Nc('asin',[simp(Nb('/',Nb('*',valAST(sqrtV(A)),X),valAST(sqrtV(C))))]))); } }
  switch(a.t){
    case 'neg': { const r=intAST(a.e,x); return r&&Ng(r); }
    case 'b': {
      if(a.op==='+'||a.op==='-'){ const l=intAST(a.l,x), r=intAST(a.r,x); return l&&r?Nb(a.op,l,r):null; }
      if(a.op==='*'){ if(!has(a.l)){ const r=intAST(a.r,x); return r&&Nb('*',a.l,r); } if(!has(a.r)){ const l=intAST(a.l,x); return l&&Nb('*',a.r,l); }
        const parts=(P,G)=>{ let pp=null; try{ pp=polyOf(P); }catch(e){} const u=pp&&puni(pp,x); if(!u) return null;
          if(G.t==='c'&&G.n==='ln'&&G.a.length===1&&G.a[0].t==='v'&&G.a[0].n===x){ const Qc=uinteg(u), Rc=Qc.slice(1); return Nb('-',Nb('*',uniAST(Qc,x),G),uniAST(uinteg(Rc.length?Rc:[Q0]),x)); }
          const isExp=G.t==='b'&&G.op==='^'&&G.l.t==='v'&&G.l.n==='e', arg=G.t==='c'&&G.a.length===1&&/^(sin|cos|exp)$/.test(G.n)?G.a[0]:isExp?G.r:null; if(!arg||!linOf(arg,x)) return null;
          let res=null, cur=utrim(u), g=G, sgn=1;
          for(let k=0;k<40;k++){ const Gi=intAST(g,x); if(!Gi) return null; g=simp(Gi); const term=Nb('*',uniAST(cur,x),g); res=res?Nb(sgn>0?'+':'-',res,term):(sgn>0?term:Ng(term)); cur=utrim(uderiv(cur)); if(cur.length===1&&cur[0].n===0n) return res; sgn=-sgn; }
          return null; };
        return parts(a.l,a.r)||parts(a.r,a.l); }
      if(a.op==='/'){
        if(!has(a.r)){ const l=intAST(a.l,x); return l&&Nb('/',l,a.r); }
        { const rp=ratParts(a,x); if(rp&&(rp.ud.length>2||rp.un.length>1)){ const pf=partFrac(rp.un,rp.ud,x); if(pf) return partFracAST(pf,x,true);
            if(rp.ud.length===3&&rp.un.length===1){ const A=rp.ud[2], B=rp.ud[1], C=rp.ud[0], D=qsub(qmul(B,B),qmul(qm(4),qmul(A,C))); if(D.n<0n){ const sq=valAST(sqrtV(qneg(D))), inner0=Nb('/',uniAST([B,qmul(qm(2),A)],x),sq); let inner=inner0; try{ inner=ratSimplify(inner0)||simp(inner0); }catch(e){} return Nb('*',Nb('/',Nn(qmul(qm(2),rp.un[0])),sq),Nc('atan',[inner])); } } } }
        if(!has(a.l)){ const lin=linOf(a.r,x); if(lin) return Nb('*',Nb('/',a.l,lin.a),Nc('ln',[Nc('abs',[a.r])]));
          if(a.r.t==='b'&&a.r.op==='^'&&!has(a.r.r)){ const r=intAST(Nb('^',a.r.l,simp(Ng(a.r.r))),x); return r&&Nb('*',a.l,r); }
          if(a.r.t==='c'&&a.r.n==='sqrt'){ const r=intAST(Nb('^',a.r.a[0],Nn(qm(-1,2))),x); return r&&Nb('*',a.l,r); } }
        return null; }
      if(a.op==='^'){
        if(!has(a.r)){ const lin=linOf(a.l,x), ex=simp(a.r);
          if(a.l.t==='c'&&a.l.a.length===1&&isNum(ex)&&ex.q.n===2n&&ex.q.d===1n){ const l2=linOf(a.l.a[0],x), u=a.l.a[0]; if(l2){ const two=canon(Nb('*',Ni(2),u)), s2=Nb('/',Nc('sin',[two]),Nb('*',Ni(4),l2.a));
            if(a.l.n==='sin') return Nb('-',Nb('/',X,Ni(2)),s2); if(a.l.n==='cos') return Nb('+',Nb('/',X,Ni(2)),s2); if(a.l.n==='tan') return Nb('-',Nb('/',Nc('tan',[u]),l2.a),X); if(a.l.n==='cot') return Nb('-',Ng(Nb('/',Nc('cot',[u]),l2.a)),X); } }
          if(lin){ if(isNum(ex)&&ex.q.n===-1n&&ex.q.d===1n) return Nb('/',Nc('ln',[Nc('abs',[a.l])]),lin.a); const n1=simp(Nb('+',ex,Ni(1))); return Nb('/',Nb('^',a.l,n1),Nb('*',n1,lin.a)); }
          if(a.l.t==='c'&&a.l.a.length===1&&isNum(ex)&&ex.q.n===-2n&&ex.q.d===1n){ const l2=linOf(a.l.a[0],x); if(l2&&a.l.n==='cos') return Nb('/',Nc('tan',a.l.a),l2.a); if(l2&&a.l.n==='sin') return Ng(Nb('/',Nc('cot',a.l.a),l2.a)); }
          return null; }
        if(!has(a.l)){ const lin=linOf(a.r,x); if(lin){ if(a.l.t==='v'&&a.l.n==='e') return Nb('/',a,lin.a); return Nb('/',a,Nb('*',lin.a,Nc('ln',[a.l]))); } }
        return null; }
      return null; }
    case 'c': { const u=a.a[0], lin=u&&a.a.length===1?linOf(u,x):null; if(!lin) return null; const D=r=>Nb('/',r,lin.a);
      switch(a.n){ case 'sin': return Ng(D(Nc('cos',[u]))); case 'cos': return D(Nc('sin',[u])); case 'exp': return D(a); case 'sqrt': return intAST(Nb('^',u,Nn(qm(1,2))),x);
        case 'tan': return Ng(D(Nc('ln',[Nc('abs',[Nc('cos',[u])])]))); case 'cot': return D(Nc('ln',[Nc('abs',[Nc('sin',[u])])])); case 'ln': return D(Nb('-',Nb('*',u,a),u)); }
      return null; }
  }
  return null;
}
function antiderivative(inl,v){
  let F=null; try{ F=intAST(inl,v); if(F){ F=simp(F); const d=simp(dAST(F,v)); if(!sameFn(d,inl)) F=null; } }catch(e){ F=null; }
  if(!F){ const r=nerdSym('integrate('+toNerd(inl)+','+v+')',null); if(r){ try{ if(sameFn(simp(dAST(r,v)),inl)) F=r; }catch(e){} } }
  /* ln u → ln|u| khi u có thể âm (trừ lôgarit có sẵn trong hàm dưới dấu tích phân) */
  if(F){ const own=new Set(); mapA(inl,a=>{ if(a.t==='c'&&a.n==='ln') own.add(jkey(a)); return null; }); const G=mapA(F,a=>{ if(a.t!=='c'||a.n!=='ln'||own.has(jkey(a))||!hasVar(a.a[0],v)||a.a[0].t==='c') return null; const u=uniP(a.a[0],v); if(!u||(u.length%2===1&&!polyRoots(u).roots.length)) return null; return Nc('ln',[Nc('abs',a.a)]); }); if(jkey(G)!==jkey(F)){ try{ if(sameFn(simp(dAST(G,v)),inl)) F=G; }catch(e){} } }
  return F;
}
function isFlatPoly(a){ const mono=u=>u.t==='n'||u.t==='v'||(u.t==='neg'&&mono(u.e))||(u.t==='b'&&(u.op==='*'||u.op==='/')&&mono(u.l)&&mono(u.r))||(u.t==='b'&&u.op==='^'&&u.l.t==='v'&&u.r.t==='n');
  const fl=u=>mono(u)||(u.t==='neg'&&fl(u.e))||(u.t==='b'&&(u.op==='+'||u.op==='-')&&fl(u.l)&&fl(u.r)); let p=null; try{ p=polyOf(a); }catch(e){} return !!p&&fl(a); }
function tidyFrac(a){ if(a.t==='neg') return Ng(tidyFrac(a.e)); if(a.t==='b'&&a.op==='/'){ let p=null; try{ p=polyOf(a.l); }catch(e){} if(p){ const n=polyAST(p); if(n.t==='neg') return Ng(Nb('/',n.e,a.r)); return Nb('/',n,a.r); } } return a; }
function derive(inl,v,n){ let r=inl; for(let i=0;i<n;i++){ let d; try{ d=tidyFrac(simp(dAST(r,v))); }catch(e){ if(!e.user) throw e; const nd=nerdSym('diff('+toNerd(r)+','+v+')',null); if(!nd) throw e; d=nd; } r=d; } if(isFlatPoly(inl)) r=canon(r); return r; }
/* ----- bất phương trình, hệ bất phương trình một ẩn (thuật toán: solveSet trong 02b_giai.js) ----- */
const INEQ=/^(<|>|<=|>=|!=)$/;
function ineqRels(a,out){ out=out||[]; if(a.t!=='r') throw uerr('Cần có dấu <, >, <=, >= hoặc !='); if(a.op==='and'){ ineqRels(a.l,out); ineqRels(a.r,out); } else out.push(a); return out; }
function ineqVar(rels){ const fv=new Set(); rels.forEach(r=>freeVars(r).forEach(x=>fv.add(x))); if(fv.size>1) throw uerr('Bất phương trình chỉ được có một ẩn.'); return Array.from(fv)[0]||'x'; }
const ineqSet=(rels,v)=>solveSet(rels.map(r=>({g:inlineDefs(Nb('-',r.l,r.r)),op:r.op})),v);
/* chuỗi gõ ở Trục số: một bất phương trình, bất phương trình kép 1<x<3 hoặc hệ x>=1; x<5 */
function solveIneq(src){ const s=decS(src), parts=s.split(';').map(t=>t.trim()).filter(Boolean); if(!parts.length) throw uerr('Chưa nhập bất phương trình.'); let rels=[]; parts.forEach(t=>{ rels=ineqRels(parse(t),rels); }); if(!rels.some(r=>INEQ.test(r.op))) throw uerr('Cần có dấu <, >, <=, >= hoặc !='); if(ineqVar(rels)!=='x') throw uerr('Chỉ dùng biến x'); return ineqSet(rels,'x'); }
const endML=a=>mml(a);
function setML(r){ const P=r.per, kp=a=>{ if(!P) return endML(a); const z=isZero(a)?'':endML(a), t=mrow(mi('k'),mml(P)); return z?mrow(z,mo('+'),t):t; };
  if(r.ivs.length===1&&!r.ivs[0].loA&&!r.ivs[0].hiA&&!r.pts.length) return mlSet({ivs:[{lo:null,hi:null}],pts:[]});
  /* ℝ trừ một số điểm: viết ℝ \\ {…} */
  const n=r.ivs.length; if(!P&&n>1&&!r.pts.length&&!r.ivs[0].loA&&!r.ivs[n-1].hiA&&r.ivs.every((z,i)=>!z.loC&&!z.hiC&&(!i||z.lo===r.ivs[i-1].hi))) return mrow('<mi mathvariant="normal">ℝ</mi>',mo('\\'),mo('{'),r.ivs.slice(1).map(z=>endML(z.loA)).join(mo(';')),mo('}'));
  if(P&&n===1&&!r.pts.length&&!r.ivs[0].loC&&!r.ivs[0].hiC&&Math.abs(r.ivs[0].hi-r.ivs[0].lo-r.perF)<1e-7) return mrow('<mi mathvariant="normal">ℝ</mi>',mo('\\'),mo('{'),kp(r.ivs[0].loA),mo('}'),'<mspace width="0.8em"/>',mpar(mrow(mi('k'),mo('∈'),'<mi mathvariant="normal">ℤ</mi>')));
  const S=mlSet({ivs:r.ivs.map(z=>({lo:z.loA?kp(z.loA):null,hi:z.hiA?kp(z.hiA):null,loC:z.loC,hiC:z.hiC})),pts:r.pts.map(z=>kp(z.ast))}); return P&&(n||r.pts.length)?mrow(S,'<mspace width="0.8em"/>',mpar(mrow(mi('k'),mo('∈'),'<mi mathvariant="normal">ℤ</mi>'))):S; }
/* ----- giới hạn ----- */
function limNum(f,a,side){ /* side: 1 phải, -1 trái; a có thể là ±Infinity */
  let vals; if(!isFinite(a)){ const s=a>0?1:-1; vals=[1e2,1e3,1e4,1e5,1e6,1e7,1e8].map(t=>f(s*t)); } else vals=[1e-2,1e-3,1e-4,1e-5,1e-6,1e-7].map(h=>f(a+side*h));
  const n=vals.length, v1=vals[n-3], v2=vals[n-2], v3=vals[n-1];
  if(![v1,v2,v3].every(isFinite)){ if(Math.abs(v2)===Infinity||Math.abs(v3)===Infinity) return {inf:v3>0||v2>0?1:-1}; return {none:true}; }
  const sc=Math.max(1,Math.abs(v3));
  if(Math.abs(v3)<1e-5&&Math.abs(v2)<1e-4&&Math.abs(v3)<=Math.abs(v1)+1e-15) return {v:0};
  if(Math.abs(v3-v2)<1e-5*sc&&Math.abs(v3-v2)<=Math.abs(v2-v1)+1e-12*sc) return {v:v3};
  if(Math.abs(v3)>1e4&&Math.abs(v3)>Math.abs(v2)&&Math.abs(v2)>Math.abs(v1)&&v3*v2>0) return {inf:v3>0?1:-1};
  return {none:true};
}
function limExact(inl,v,aAST,aVal){
  const sub=u=>substAST(u,{[v]:aAST}), evs=u=>{ try{ const z=ev(sub(u),{}); return z; }catch(e){ return null; } }, zero=z=>z!==null&&(isQ(z)?z.n===0n:Math.abs(toF(z))<1e-11);
  if(isFinite(aVal)){
    const d0=evs(inl); if(d0!==null&&!isL(d0)&&isFinite(toF(d0))) return simp(sub(inl));
    if(inl.t==='b'&&inl.op==='/'){ let N=inl.l, D=inl.r; for(let k=0;k<6;k++){ const nv=evs(N), dv=evs(D); if(nv===null||dv===null) return null; if(!zero(dv)){ if(!isFinite(toF(nv))||!isFinite(toF(dv))) return null; return simp(Nb('/',sub(N),sub(D))); } if(!zero(nv)) return null; N=simp(dAST(N,v)); D=simp(dAST(D,v)); } }
    return null;
  }
  if(inl.t==='b'&&inl.op==='/'){ let pn=null, pd=null; try{ pn=polyOf(inl.l); pd=polyOf(inl.r); }catch(e){} if(pn&&pd){ const un=puni(pn,v), ud=puni(pd,v); if(un&&ud){ const a=utrim(un), b=utrim(ud); if(a.length<b.length) return Ni(0); if(a.length===b.length) return Nn(qdiv(a[a.length-1],b[b.length-1])); } } }
  return null;
}
function limitCmd(a,side){
  need(a,2,3,'lim'); const f=a[0], v=a.length===3?varArg(a,1,'x'):autoVar(f), aA=simp(inlineDefs(a[a.length-1])), inl=inlineDefs(f);
  let aVal; try{ aVal=toF(ev(aA,{})); }catch(e){ throw uerr('Điểm lấy giới hạn phải là một số hoặc inf.'); }
  const fn=compileF(inl,[v]), g=x=>{ const y=fn([x]); return typeof y==='number'?y:NaN; };
  const LN=s=>{ const r=limNum(g,aVal,s); return r.none?limNum2(inl,v,aA,aVal,s):r; }, R=!isFinite(aVal)?LN(1):null, rp=R||(side<0?null:LN(1)), lp=R||(side>0?null:LN(-1));
  const toML=isFinite(aVal)?(side>0?msup(mml(aA),mo('+')):side<0?msup(mml(aA),mo('−')):mml(aA)):mrow(mo(aVal>0?'+':'−'),mi('∞'));
  const lhs=mlLim(v,toML,f); let res=null, note='';
  const pick=side>0?rp:side<0?lp:(R||null);
  const one=r=>r.v!==undefined?mlFloat(Number(r.v.toPrecision(7))):r.inf?mrow(mo(r.inf>0?'+':'−'),mi('∞')):null;
  let num=pick; if(!num&&rp&&lp){ if(rp.v!==undefined&&lp.v!==undefined&&Math.abs(rp.v-lp.v)<1e-5*Math.max(1,Math.abs(rp.v))) num={v:(rp.v+lp.v)/2}; else if(rp.inf&&lp.inf&&rp.inf===lp.inf) num={inf:rp.inf}; else if(!rp.none&&!lp.none){ emit({title:'Giới hạn',lines:[MATH(mrow(lhs,mtext(' không tồn tại'))),txtLine('Giới hạn bên trái:',MATH(one(lp)))+' &nbsp; '+txtLine('bên phải:',MATH(one(rp)))],note:'Hai giới hạn một bên khác nhau (ước lượng bằng số).'}); return; } }
  let ex=null; const iS=side&&hasFn(inl,/^abs$/)?unAbs(inl,v,aVal+side*1e-6*Math.max(1,Math.abs(aVal))):R&&hasFn(inl,/^abs$/)?unAbs(inl,v,aVal>0?1e7:-1e7):inl; try{ const s=iS===inl?inl:(ratSimplify(iS)||simp(iS)); ex=hasVar(s,v)?limExact(s,v,aA,aVal):s; }catch(e){ ex=null; }
  if(!ex&&R&&inl.t==='b'&&inl.op==='/'){ const s=aVal>0?1:-1, n=expLead(inl.l,v,s), d=expLead(inl.r,v,s); if(n&&d&&qcmp(n.b,d.b)===0) ex=Nn(qdiv(n.c,d.c)); }
  if(!ex&&!(num&&num.inf)){ const nd=nerdSym('limit('+toNerd(inl)+','+v+','+toNerd(aA)+')',null); if(nd&&!freeVars(nd).has(v)) ex=nd; }
  if(ex&&!isFinite(numOf(ex))) ex=null; if(ex&&num&&num.v===0&&Math.abs(numOf(ex))<1e-14) ex=Ni(0); if(ex&&/"inf"/.test(jkey(ex))) ex=num&&num.v===0?Ni(0):null;
  if(ex&&num&&num.v!==undefined){ let evx=NaN; try{ evx=toF(ev(ex,{})); }catch(e){} if(!(Math.abs(evx-num.v)<1e-4*Math.max(1,Math.abs(num.v)))) ex=null; }
  else if(ex&&num&&num.inf){ let evx=NaN; try{ evx=toF(ev(ex,{})); }catch(e){} if(isFinite(evx)) ex=null; }
  else if(ex&&(!num||num.none)){ if(side!==0||!isFinite(aVal)||(rp&&rp.none&&!lp)||(rp&&lp&&(rp.none||lp.none))&&!isFinite(numOf(substAST(inl,{[v]:aA})))) ex=null; }
  if(ex){ res=eqML(lhs,ex); let dv=NaN; try{ const z=ev(ex,{}); if(!(isQ(z)&&qint(z))) dv=toF(z); }catch(e){} if(isFinite(dv)) note='≈ '+fmt(dv,8); }
  else if(num&&num.v!==undefined){ const q=qfromFloat(num.v,1000); const nice=q&&Math.abs(qnum(q)-num.v)<1e-6; if(num.v===0) res=eqML(lhs,Ni(0)); else res=MATH(mrow(lhs,mo('≈'),nice?mml(Nn(q)):mlFloat(Number(num.v.toPrecision(7))))); note='Giá trị ước lượng bằng phương pháp số.'; }
  else if(num&&num.inf) res=MATH(mrow(lhs,mo('='),mo(num.inf>0?'+':'−'),mi('∞')));
  else { emit({title:'Giới hạn',lines:[MATH(mrow(lhs,mtext(' không tồn tại hoặc chưa xác định được')))]}); return; }
  emit({title:'Giới hạn',lines:[res],note:note});
}
/* ----- tích phân xác định ----- */
function definite(f,v,loA,hiA,title){
  const inl=inlineDefs(f), lo=evNum(loA), hi=evNum(hiA), lf=toF(lo), hf=toF(hi); if(!isFinite(lf)||!isFinite(hf)) throw uerr('Bản này chưa tính tích phân có cận vô cực.');
  const fn=compileF(inl,[v]), g=x=>{ const y=fn([x]); return typeof y==='number'&&isFinite(y)?y:NaN; };
  const A=Math.min(lf,hf), B=Math.max(lf,hf); if(A<B){ const st=study(g,A,B); if(st.va.length||st.dom.length!==1||Math.abs(st.dom[0][0]-A)>1e-9||Math.abs(st.dom[0][1]-B)>1e-9) throw uerr('Hàm số không xác định hoặc không bị chặn trên đoạn lấy tích phân.'); }
  const numV=quadA(g,lf,hf,gapsIn(inl,v,lf,hf)), lhs=mlInt(f,v,mml(loA),mml(hiA)), F=antiderivative(inl,v); let lines, note='';
  if(F){ const diffA=simp(Nb('-',substAST(F,{[v]:simp(inlineDefs(hiA))}),substAST(F,{[v]:simp(inlineDefs(loA))}))); let val=null; try{ val=ev(diffA,{}); }catch(e){}
    if(val!==null&&Math.abs(toF(val)-numV)<1e-4*Math.max(1,Math.abs(numV))){ const sd=srdAST(srdOf(diffA)), exact=isQ(val)||isS(val)?valAST(val):sd||piForm(toF(val))||logSum(diffA)||diffA; lines=[eqML(lhs,exact)]; if(!(isQ(val)&&qint(val))) note='≈ '+fmt(toF(val),8); }
  }
  if(!lines){ lines=[MATH(mrow(lhs,mo('≈'),mlFloat(Number(numV.toPrecision(9)))))]; note='Tính bằng phương pháp số.'; if(!isFinite(numV)) throw uerr('Hàm số không xác định hoặc không bị chặn trên đoạn lấy tích phân.'); }
  emit({title:title||'Tích phân',lines:lines,note:note});
}
/* ----- hiển thị giá trị ----- */
const RESLAB={mean:'<mover><mi>x</mi><mo>¯</mo></mover>',median:msub(mi('M'),mi('e')),mode:msub(mi('M'),mi('o')),variance:msup(mi('s'),mn('2')),stdev:mi('s'),svariance:msup(mover('s'),mn('2')),sstdev:mover('s'),q1:msub(mi('Q'),mn('1')),q3:msub(mi('Q'),mn('3')),range:mi('R'),correlation:mi('r')};
function mover(s){ return '<mover><mi>'+s+'</mi><mo>^</mo></mover>'; }
const MATHFN={sqrt:1,cbrt:1,root:1,exp:1,ln:1,log:1,log10:1,sin:1,cos:1,tan:1,cot:1,asin:1,acos:1,atan:1,acot:1,sinh:1,cosh:1,tanh:1,abs:1,factorial:1,ncr:1,npr:1,gcd:1,lcm:1};
CMDLAB.gcd='ƯCLN'; CMDLAB.lcm='BCNN';
function showValue(ast,v,title,force){
  if(ast.t==='c'&&ast.n==='mode'&&!defs.f.mode&&isL(v)&&!v.length){ emit({title:'Mốt',lines:[txtLine('Không có mốt')],note:'Mọi giá trị có cùng tần số.'}); return; }
  const isEx=x=>isQ(x)||isS(x)||typeof x==='boolean'||(typeof x==='number'&&Number.isInteger(x))||(isL(x)&&x.every(isEx)), va=valAST(v), exact=isEx(v);
  const cmd=ast.t==='c'&&!defs.f[ast.n]&&!MATHFN[ast.n]&&!(ast.a.length===4&&(ast.n==='sum'||ast.n==='product'));
  const regs=cmd?REG.filter(r=>r.name.toLowerCase()===ast.n):[], reg=regs.find(r=>r.syn.replace(/\[.*?\]/g,'').split(',').length===ast.a.length)||regs[0]||null; let lines, note='';
  const hasDec=/\d\.\d|%/.test(decS(lastRaw));
  const decV=x=>isL(x)?Object.assign(x.map(decV),x.vec?{vec:true}:{}):(isQ(x)&&!qint(x)?cleanF(qnum(x)):x);
  let shown=va; if(hasDec&&!(cmd&&/^(tofrac|propfrac)$/.test(ast.n))&&(isL(v)||(isQ(v)&&!qint(v)))){ shown=valAST(decV(v)); }
  if(cmd){ const lab=RESLAB[ast.n]; lines=[MATH(lab?mrow(lab,mo(exact?'=':'≈'),mml(shown)):mml(shown))]; title=force?title:(reg?reg.d.replace(/\s*\(.*$/,''):title); }
  else if(typeof v==='boolean') lines=[MATH(mml(ast))+' &nbsp; '+txtLine(v?'Đúng':'Sai')];
  else lines=[eqML(ast,shown,exact?'=':'≈')];
  if(isQ(v)&&!qint(v)&&(!hasDec||(cmd&&/^(tofrac|propfrac)$/.test(ast.n)))) note='≈ '+fmt(qnum(v),10); else if(isS(v)&&!v.na&&isFinite(v.f)&&v.ast.t!=='ml'&&v.ast.t!=='r') note='≈ '+fmt(v.f,10);
  emit({title:title||'Tính',lines:lines,note:note});
}
function generic(ast){
  if(ast.t==='r'&&freeVars(ast).size){ throw uerr('Để giải phương trình hoặc bất phương trình, hãy dùng lệnh solve, ví dụ: solve('+lastRaw+')'); }
  let v; try{ v=ev(ast,{}); }catch(e){ if(!e.free) throw e;
    const res=symSimplify(ast); emit({title:'Rút gọn',lines:[eqML(ast,res)],plot:plotOf(res)}); return; }
  if(typeof v==='number'&&v!==v) throw uerr('Biểu thức không xác định (trên tập số thực).');
  if(typeof v==='number'&&!/\d\.\d/.test(decS(lastRaw))&&!(ast.t==='c'&&!MATHFN[ast.n])){ const inl=inlineDefs(ast), s=logSum(inl)||srdAST(srdOf(inl)); if(s&&jkey(s)!==jkey(inl)){ const z=numOf(s); if(Math.abs(z-v)<1e-9*Math.max(1,Math.abs(v))){ if(s.t==='n'){ showValue(ast,s.q); return; } emit({title:'Tính',lines:[eqML(ast,s)],note:'≈ '+fmt(v,10)}); return; } } }
  if(typeof v==='number'&&!/\d\.\d/.test(lastRaw)){ let sm=null; try{ sm=simp(inlineDefs(ast)); }catch(e){ sm=null; }
    if(sm&&sm.t==='n'&&Math.abs(qnum(sm.q)-v)<1e-9*Math.max(1,Math.abs(v))){ showValue(ast,sm.q); return; }
    if(sm&&sm.t!=='f'&&!(ast.t==='c'&&!MATHFN[ast.n])&&jkey(sm).length<jkey(inlineDefs(ast)).length){ let z=NaN; try{ z=toF(ev(sm,{})); }catch(e){} if(Math.abs(z-v)<1e-9*Math.max(1,Math.abs(v))){ emit({title:'Tính',lines:[eqML(ast,sm)],note:'≈ '+fmt(v,10)}); return; } } }
  if(typeof v==='number'&&!/\d\.\d/.test(lastRaw)&&ast.t!=='c'){ const inl=inlineDefs(ast), nd=nerdSym('simplify('+toNerd(inl)+')',null);
    if(nd&&nd.t!=='f'&&!(nd.t==='n'&&nd.dec)&&freeVars(nd).size===0){ try{ const z=toF(ev(nd,{})); if(Math.abs(z-v)<1e-9*Math.max(1,Math.abs(v))&&jkey(nd)!==jkey(inl)){ emit({title:'Tính',lines:[eqML(ast,nd)],note:'≈ '+fmt(v,10)}); return; } }catch(e){} } }
  showValue(ast,v);
}
/* ----- các lệnh ký hiệu ----- */
const SPEC={
  simplify:a=>{ need(a,1,1,'simplify'); const r=symSimplify(a[0]); emit({title:'Rút gọn',lines:[eqML(a[0],r)],plot:plotOf(r)}); },
  collect:a=>{ need(a,1,2,'collect'); const r=canon(inlineDefs(a[0])); emit({title:'Thu gọn',lines:[eqML(a[0],r)],plot:plotOf(r)}); },
  expand:a=>{ need(a,1,2,'expand'); const inl=inlineDefs(a[0]); let p=null; try{ p=polyOf(inl); }catch(e){ if(e.user) throw e; } const r=p?polyAST(p):(laurent(inl)||nerdSym('expand('+toNerd(inl)+')',inl)||simp(inl)); emit({title:'Khai triển',lines:[eqML(a[0],r)],plot:plotOf(r)}); },
  combine:a=>{ need(a,1,1,'combine'); const inl=inlineDefs(a[0]), r=ratSimplify(inl)||nerdSym('simplify('+toNerd(inl)+')',inl); if(!r) throw uerr('Chưa quy đồng được biểu thức này.'); emit({title:'Quy đồng mẫu',lines:[eqML(a[0],r)],plot:plotOf(r)}); },
  partfrac:a=>{ need(a,1,2,'partfrac'); const inl=inlineDefs(a[0]), v=varArg(a,1,autoVar(inl)); let r=null; const rp=ratParts(inl,v), pf=rp&&partFrac(rp.un,rp.ud,v); if(pf) r=partFracAST(pf,v,false); if(!r) r=nerdSym('partfrac('+toNerd(inl)+','+v+')',inl); if(!r) throw uerr('Chưa tách được phân thức này. Bản này tự tách khi mẫu có các nghiệm hữu tỉ phân biệt.'); emit({title:'Tách phân thức',lines:[eqML(a[0],r)]}); },
  factor:a=>factorCmd(a,false), rfactor:a=>factorCmd(a,true),
  solve:a=>solveCmd(a),
  root:a=>{ if(a.length===2) return generic(Nc('root',a)); need(a,1,1,'zeros'); solveCmd([a[0].t==='r'?a[0]:Nr('=',a[0],Ni(0))],'Nghiệm'); },
  zeros:a=>{ need(a,1,1,'zeros'); solveCmd([a[0].t==='r'?a[0]:Nr('=',a[0],Ni(0))],'Nghiệm'); },
  intersect:a=>{ need(a,2,2,'intersect'); const v=autoVar(Nb('-',a[0],a[1])), res=solveOne(Nr('=',a[0],a[1]),v); if(!res.roots) throw uerr('Chưa tìm được giao điểm.'); if(res.all) throw uerr('Hai đồ thị trùng nhau.'); if(res.trig) throw uerr('Hai đồ thị có vô số giao điểm. Hãy dùng solve để xem hoành độ các giao điểm.');
    if(!res.roots.length){ emit({title:'Giao điểm',lines:[txtLine('Hai đồ thị không cắt nhau'+(res.numeric?' trong đoạn '+SCANT+'.':'.'))]}); return; }
    const pts=res.roots.map(r=>{ let y; try{ y=(r.exact&&!r.q&&srdAST(srdOf(substAST(inlineDefs(a[0]),{[v]:r.ast}))))||valAST(ev(inlineDefs(a[0]),{[v]:r.q||r.f})); }catch(e){ y=Nf(NaN); } return mpar(mml(r.ast)+mo(';')+mml(y)); });
    emit({title:'Giao điểm',lines:[MATH(pts.join(mo(',')+'<mspace width="0.6em"/>'))],note:res.approx?'Có giá trị gần đúng.':''}); },
  getleft:a=>{ need(a,1,1,'getleft'); if(a[0].t!=='r') throw uerr('Cần một phương trình.'); emit({title:'Vế trái',lines:[MATH(mml(a[0].l))]}); },
  getright:a=>{ need(a,1,1,'getright'); if(a[0].t!=='r') throw uerr('Cần một phương trình.'); emit({title:'Vế phải',lines:[MATH(mml(a[0].r))]}); },
  rewrite:a=>{ need(a,1,1,'rewrite'); if(a[0].t!=='r') throw uerr('Cần một phương trình.'); emit({title:'Chuyển vế',lines:[MATH(mrow(mml(a[0]),mo('⇔'),mml(Nr(a[0].op,canon(inlineDefs(Nb('-',a[0].l,a[0].r))),Ni(0)))))]}); },
  exchange:a=>{ need(a,1,1,'exchange'); if(a[0].t!=='r') throw uerr('Cần một phương trình.'); const fl={'<':'>','>':'<','<=':'>=','>=':'<=','=':'=','!=':'!='}; emit({title:'Đổi vế',lines:[MATH(mml(Nr(fl[a[0].op],a[0].r,a[0].l)))]}); },
  subst:a=>{ if(a.length<3||a.length%2===0) throw uerr('Cú pháp: '+SYN.subst); const m={}; for(let i=1;i<a.length;i+=2) m[varArg(a,i)]=a[i+1]; const sub=substAST(inlineDefs(a[0]),m);
    const cond=Object.keys(m).map(k=>mrow(mi(k),mo('='),mml(m[k]))).join(mo(','));
    const lhs='<msub>'+mrow(mml(a[0]),'<mo fence="true" stretchy="true" lspace="0" rspace="0.1em">|</mo>')+mrow(cond)+'</msub>';
    let v=null; try{ v=ev(sub,{}); }catch(e){ if(!e.free) throw e; }
    if(v===null){ const r=symSimplify(sub); emit({title:'Thay giá trị',lines:[eqML(lhs,r)],plot:plotOf(r)}); return; }
    const exact=isQ(v)||isS(v); emit({title:'Thay giá trị',lines:[eqML(lhs,valAST(v),exact?'=':'≈')],note:isQ(v)&&!qint(v)?'≈ '+fmt(qnum(v),10):isS(v)?'≈ '+fmt(v.f,10):''}); },
  diff:a=>{ need(a,1,3,'diff'); const f=a[0], v=varArg(a,1,autoVar(f)); let n=1; if(a[2]){ n=Number(toI(evNum(a[2]))); if(!(n>=1&&n<=8)) throw uerr('Cấp đạo hàm phải từ 1 đến 8.'); }
    const r=derive(inlineDefs(f),v,n), pr=n<=3?mo(['′','″','‴'][n-1]):mpar(mn(n)), lhs=f.t==='c'&&defs.f[f.n]?mrow(msup(mi(f.n),pr),AF,mpar(f.a.map(mml).join(mo(',')))):mlPrime(f,n); emit({title:n>1?'Đạo hàm cấp '+n:'Đạo hàm',lines:[eqML(lhs,r)],plot:v==='x'?plotOf(r):null,note:angDeg&&/sin|cos|tan|cot/.test(jkey(f))?'Công thức đạo hàm lượng giác áp dụng cho góc tính bằng radian.':''}); },
  impdiff:a=>{ need(a,1,3,'impdiff'); const eq=a[0], F=inlineDefs(eq.t==='r'?Nb('-',eq.l,eq.r):eq), x=varArg(a,1,'x'), y=varArg(a,2,'y'); const Fx=simp(dAST(F,x)), Fy=simp(dAST(F,y)); if(isZero(Fy)) throw uerr('Phương trình không chứa '+y+'.');
    const r=simp(Ng(Nb('/',Fx,Fy))); emit({title:'Đạo hàm của hàm ẩn',lines:[MATH(mml(eq)),eqML(msup(mi(y),mo('′')),r)]}); },
  integral:a=>{ need(a,1,4,'integral'); const f=a[0]; let v, lo=null, hi=null;
    if(a.length===1) v=autoVar(f); else if(a.length===2) v=varArg(a,1); else if(a.length===3){ v=autoVar(f); lo=a[1]; hi=a[2]; } else { v=varArg(a,1); lo=a[2]; hi=a[3]; }
    if(lo){ definite(f,v,lo,hi); return; }
    const inl=inlineDefs(f), F=antiderivative(inl,v); if(!F) throw uerr('Chưa tìm được nguyên hàm dạng sơ cấp của hàm này. Với tích phân có cận, hãy dùng integral(f, x, a, b) hoặc nInt.');
    const Fc=isFlatPoly(inl)?canon(F):F; emit({title:'Nguyên hàm',lines:[MATH(mrow(mlInt(f,v),mo('='),mml(Fc),mo('+'),mi('C')))],plot:v==='x'?plotOf(Fc):null}); },
  integralbetween:a=>{ need(a,4,4,'integralbetween'); const d=Nb('-',a[0],a[1]); definite(d,autoVar(d),a[2],a[3],'Tích phân của hiệu hai hàm'); },
  area:a=>{ need(a,4,4,'area'); const d=inlineDefs(Nb('-',a[0],a[1])), v=autoVar(d), lo=toF(evNum(a[2])), hi=toF(evNum(a[3])); if(!(hi>lo)) throw uerr('Cận trên phải lớn hơn cận dưới.');
    const fn=compileF(d,[v]), g=x=>{ const y=fn([x]); return typeof y==='number'&&isFinite(y)?y:NaN; }; let exact=null;
    try{ const p=polyOf(d), u=p&&puni(p,v), ql=evNum(a[2]), qh=evNum(a[3]); if(u&&isQ(ql)&&isQ(qh)){ const cuts=polyRoots(u).roots.filter(r=>r.f>lo+1e-12&&r.f<hi-1e-12); if(cuts.every(r=>r.q)){ const F=uinteg(u), xs=[ql].concat(cuts.map(r=>r.q),[qh]); let s=Q0; for(let i=1;i<xs.length;i++) s=qadd(s,qabs(qsub(ueval(F,xs[i]),ueval(F,xs[i-1])))); exact=s; } } }catch(e){ exact=null; }
    const numV=quadA(x=>Math.abs(g(x)),lo,hi,gapsIn(d,v,lo,hi).concat(roots(g,lo,hi))); if(!isFinite(numV)) throw uerr('Hàm số không xác định trên đoạn đã cho.');
    const lhs=mrow(mi('S'),mo('='),'<msubsup><mo>∫</mo>'+mrow(mml(a[2]))+mrow(mml(a[3]))+'</msubsup>',mrow('<mo fence="true" lspace="0" rspace="0">|</mo>',mml(d),'<mo fence="true" lspace="0" rspace="0">|</mo>'),'<mspace width="0.17em"/>',mi('d'),mi(v));
    emit({title:'Diện tích hình phẳng',lines:[exact?eqML(lhs,Nn(exact)):MATH(mrow(lhs,mo('≈'),mlFloat(Number(numV.toPrecision(9)))))],note:exact?(qint(exact)?'':'≈ '+fmt(qnum(exact),8)):'Tính bằng phương pháp số.'}); },
  lim:a=>limitCmd(a,0), limabove:a=>limitCmd(a,1), limbelow:a=>limitCmd(a,-1),
  sum:a=>bigCmd(a,'sum'), product:a=>bigCmd(a,'product'),
  taylor:a=>{ need(a,3,4,'taylor'); let f=a[0], v, n, cA;
    if(a[1].t==='v'&&hasVar(f,a[1].n)){ v=a[1].n; n=a[2]; cA=a[3]||Ni(0); } else { v=autoVar(f); cA=a[1]; n=a[2]; }
    const N=Number(toI(evNum(n))); if(!(N>=0&&N<=12)) throw uerr('Bậc phải từ 0 đến 12.'); const cS=simp(inlineDefs(cA)); let g=inlineDefs(f), res=null, fact=1n;
    for(let k=0;k<=N;k++){ if(k) fact*=BigInt(k); let ck; try{ ck=ev(substAST(g,{[v]:cS}),{}); }catch(e){ throw uerr('Không tính được đạo hàm cấp '+k+' tại tâm khai triển.'); } if(!isFinite(toF(ck))) throw uerr('Hàm số không xác định tại tâm khai triển.'); if(typeof ck==='number'){ const qq=qfromFloat(ck,1000); if(qq&&Math.abs(qnum(qq)-ck)<1e-12) ck=qq; }
      const co=vdiv(ck,qm(fact)); if(!(isQ(co)?co.n===0n:Math.abs(toF(co))<1e-14)){ const base=isZero(cS)?Nv(v):Nb('-',Nv(v),cS), pw=k===0?null:k===1?base:Nb('^',base,Ni(k)), neg=toF(co)<0, ac=valAST(isQ(co)?qabs(co):Math.abs(toF(co)));
        const term=pw?(isOne(ac)?pw:isQ(co)?withCoef(qabs(co),pw):Nb('*',ac,pw)):ac; res=res?Nb(neg?'-':'+',res,term):(neg?Ng(term):term); }
      if(k<N) g=simp(dAST(g,v)); }
    res=res||Ni(0); emit({title:'Đa thức Taylor bậc '+N,lines:[MATH(mrow(mml(f),mo('≈'),mml(res)))],plot:v==='x'?plotOf(res):null,note:'Khai triển quanh '+v+' = '+(isZero(cS)?'0':toSrc(cS).replace(/[()]/g,''))+'.'}); },
  tanline:a=>lineAt(a,false),
  normal:a=>{ if(a.length===3&&a[1].t==='v'&&hasVar(a[0],a[1].n)) return lineAt(a,true); const c=Nc('normal',a); showValue(c,evNum(c),'Xác suất P(X ≤ x) của phân phối chuẩn',true); },
  extremum:a=>{ need(a,1,4,'extremum'); if(a[1]&&a[1].t==='v') a=[a[0]].concat(a.slice(2)); const f=inlineDefs(a[0]), v=autoVar(f), lines=[]; let note='';
    let u=null; try{ const p=polyOf(f); u=p&&puni(p,v); }catch(e){}
    if(u&&a.length===1){ const d1=uderiv(u), d2=uderiv(d1); polyRoots(d1).roots.forEach(r=>{ const s2=uevalF(d2,r.f), l=uevalF(d1,r.f-1e-4), rr=uevalF(d1,r.f+1e-4); const kind=l>0&&rr<0?'Cực đại':l<0&&rr>0?'Cực tiểu':null; if(!kind) return; const ye=r.q?Nn(ueval(u,r.q)):r.exact?srdAST(srdOf(substAST(f,{[v]:r.ast}))):null, y=ye||Nf(cleanF(Number(uevalF(u,r.f).toPrecision(9)))); if(!ye) note='Có giá trị gần đúng.'; lines.push(txtLine(kind+':',MATH(mpar(mml(r.ast)+mo(';')+mml(y))))); }); }
    else if(!u&&a.length===1&&ratExt(f,v,lines)){}
    else { const lo=a[1]?toF(evNum(a[1])):-10, hi=a[2]?toF(evNum(a[2])):10, fn=compileF(f,[v]), st=study(x=>{ const y=fn([x]); return typeof y==='number'&&isFinite(y)?y:NaN; },lo,hi);
      const sn=snapPt(f,v,x=>nd1(z=>fn([z]),x)); st.ext.forEach(e=>{ const p=sn(e.x,e.y,7); lines.push(txtLine((e.k==='max'?'Cực đại':'Cực tiểu')+':',MATH(mpar(p[0]+mo(';')+p[1])))); });
      note='Tìm bằng phương pháp số trong đoạn ['+fmt(lo,2)+' ; '+fmt(hi,2)+'].'; }
    if(!lines.length) lines.push(txtLine('Hàm số không có cực trị'+(!note&&a.length===1?'.':' trong đoạn đã xét.')));
    emit({title:'Cực trị',lines:lines,note:note,plot:v==='x'?plotOf(f):null,plotLabel:'Vẽ đồ thị hàm số'}); },
  inflection:a=>{ need(a,1,4,'inflection'); if(a[1]&&a[1].t==='v') a=[a[0]].concat(a.slice(2)); const f=inlineDefs(a[0]), v=autoVar(f), lines=[]; let note=''; let u=null; try{ const p=polyOf(f); u=p&&puni(p,v); }catch(e){}
    if(u&&a.length===1){ const d2=uderiv(uderiv(u)); polyRoots(d2).roots.forEach(r=>{ if(uevalF(d2,r.f-1e-4)*uevalF(d2,r.f+1e-4)>=0) return; const y=r.q?Nn(ueval(u,r.q)):r.exact&&srdAST(srdOf(substAST(f,{[v]:r.ast})))||Nf(cleanF(Number(uevalF(u,r.f).toPrecision(9)))); lines.push(MATH(mpar(mml(r.ast)+mo(';')+mml(y)))); }); }
    else { const lo=a[1]?toF(evNum(a[1])):-10, hi=a[2]?toF(evNum(a[2])):10, fn=compileF(f,[v]), st=study(x=>{ const y=fn([x]); return typeof y==='number'&&isFinite(y)?y:NaN; },lo,hi); const sn=snapPt(f,v,x=>nd2(z=>fn([z]),x)); st.infl.forEach(e=>{ const p=sn(e.x,e.y,6); lines.push(MATH(mpar(p[0]+mo(';')+p[1]))); }); note='Tìm bằng phương pháp số trong đoạn ['+fmt(lo,2)+' ; '+fmt(hi,2)+'].'; }
    emit({title:'Điểm uốn',lines:lines.length?[lines.join(' &nbsp; ')]:[txtLine('Đồ thị không có điểm uốn'+(u&&a.length===1?'.':' trong đoạn đã xét.'))],note:note}); },
  asymptote:a=>{ need(a,1,2,'asymptote'); const f=inlineDefs(a[0]), v=a[1]?varArg(a,1):autoVar(f), VA=vertAsym(f,v), fn=compileF(f,[v]), st=study(x=>{ const y=fn([x]); return typeof y==='number'&&isFinite(y)?y:NaN; },-50,50), lines=[];
    const nice=x=>{ const q=qfromFloat(x,1000); return q&&Math.abs(qnum(q)-x)<1e-6?Nn(q):Nf(Number(x.toPrecision(6))); };
    if(VA) VA.forEach(z=>lines.push(txtLine('Tiệm cận đứng:',MATH(z.per?mrow(mi(v),mo('='),isZero(z.x0)?'':mml(z.x0)+mo('+'),mi('k'),mml(z.per),'<mspace width="0.8em"/>',mpar(mrow(mi('k'),mo('∈'),'<mi mathvariant="normal">ℤ</mi>'))):mrow(mi(v),mo(z.exact?'=':'≈'),mml(z.ast)))))); else st.va.forEach(x=>lines.push(txtLine('Tiệm cận đứng:',MATH(mrow(mi(v),mo('='),mml(nice(x)))))));
    const seen=[]; st.oa.forEach(o=>{ const k=o.m+'|'+o.c; const h=seen.find(z=>z.k===k); if(h) h.both=true; else seen.push({k:k,m:o.m,c:o.c,sg:o.sg}); });
    seen.forEach(o=>{ const rhs=canon(Nb('+',Nb('*',nice(o.m),Nv(v)),nice(o.c))); lines.push(txtLine(o.m===0?'Tiệm cận ngang:':'Tiệm cận xiên:',MATH(mrow(mi('y'),mo('='),mml(rhs)))+(o.both?'':' <span class="lbl">(khi '+v+' → '+(o.sg>0?'+∞':'−∞')+')</span>'))); });
    emit({title:'Tiệm cận',lines:lines.length?lines:[txtLine('Không phát hiện đường tiệm cận nào.')],note:VA?'':'Tìm bằng phương pháp số (tiệm cận đứng trong đoạn [−50 ; 50]).',plot:v==='x'?plotOf(f):null,plotLabel:'Vẽ đồ thị hàm số'}); },
  arclen:a=>{ need(a,4,4,'arclen'); const f=inlineDefs(a[0]), v=varArg(a,1), lo=toF(evNum(a[2])), hi=toF(evNum(a[3])), fn=compileF(f,[v]), g=x=>{ const y=fn([x]); return typeof y==='number'&&isFinite(y)?y:NaN; }, gp=gapsIn(f,v,lo,hi), st=study(g,Math.min(lo,hi),Math.max(lo,hi)), un=unbounded(g,Math.min(lo,hi),Math.max(lo,hi),st)||gp.some(x=>[1,-1].some(s=>{ const y=g(x+s*1e-9); return x+s*1e-9>lo&&x+s*1e-9<hi&&(!isFinite(y)||Math.abs(y)>1e7); })); if(un) throw uerr('Độ dài cung không tồn tại: hàm số gián đoạn (không bị chặn) trên đoạn đã cho.');
    let d1=null; try{ d1=realF(derive(f,v,1),v); }catch(e){} const L=quadA(x=>{ const k=d1?d1(x):nd1(g,x); return Math.sqrt(1+k*k); },lo,hi,gp); if(!isFinite(L)) throw uerr('Hàm số không xác định trên đoạn đã cho.'); const pf=piForm(L);
    emit({title:'Độ dài cung',lines:[MATH(mrow(mi('l'),mo('≈'),mlFloat(Number(L.toPrecision(8)))))],note:'Tính bằng phương pháp số'+(pf?'; giá trị này trùng với '+plainA(pf):'')+'.'}); },
  fmin:a=>extCmd(a,false), fmax:a=>extCmd(a,true),
  division:a=>divCmd(a,'both'),
  div:a=>{ if(a.some(x=>freeVars(x).size)) return divCmd(a,'q'); return generic(Nc('div',a)); },
  mod:a=>{ if(a.some(x=>freeVars(x).size)) return divCmd(a,'r'); return generic(Nc('mod',a)); },
  coefficients:a=>{ need(a,1,2,'coefficients'); const f=inlineDefs(a[0]), v=varArg(a,1,autoVar(f)), u=uniOf(f,v); emit({title:'Hệ số (từ bậc cao xuống thấp)',lines:[MATH(mml(Nl(u.slice().reverse().map(Nn))))]}); },
  degree:a=>{ need(a,1,2,'degree'); const f=inlineDefs(a[0]); let p=null; try{ p=polyOf(f); }catch(e){} if(!p) throw uerr('Biểu thức không phải là đa thức.'); emit({title:'Bậc của đa thức',lines:[MATH(mn(a[1]?uniOf(f,varArg(a,1)).length-1:pdeg(p)))]}); },
  numerator:a=>fracCmd(a,true), denominator:a=>fracCmd(a,false),
  completesquare:a=>{ need(a,1,1,'completesquare'); const f=inlineDefs(a[0]), v=autoVar(f), u=uniOf(f,v); if(u.length!==3) throw uerr('Cần một tam thức bậc hai.');
    const A=u[2], h=qdiv(u[1],qmul(qm(2),A)), k=qsub(u[0],qdiv(qmul(u[1],u[1]),qmul(qm(4),A))), inner=h.n===0n?Nv(v):Nb(h.n<0n?'-':'+',Nv(v),Nn(qabs(h))), sq=Nb('^',inner,Ni(2));
    let t=A.n===1n&&A.d===1n?sq:A.n===-1n&&A.d===1n?Ng(sq):Nb('*',Nn(A),sq); if(k.n!==0n) t=Nb(k.n<0n?'-':'+',t,Nn(qabs(k))); emit({title:'Viết dưới dạng bình phương',lines:[eqML(a[0],t)]}); }
};
/* cực trị của hàm phân thức: nghiệm đúng của tử f′ */
function ratExt(f,v,lines){ const fr=fracOf(f), n=uniP(fr.n,v), d=uniP(fr.d,v); if(!n||!d) return false; const D=uniP(Nb('-',Nb('*',uniAST(uderiv(n),v),uniAST(d,v)),Nb('*',uniAST(n,v),uniAST(uderiv(d),v))),v), fn=realF(f,v), g=x=>uevalF(D,x);
  const R=polyRoots(D).roots, all=R.map(r=>r.f).concat(polyRoots(d).roots.map(r=>r.f)).sort((a,b)=>a-b); R.forEach(r=>{ if(Math.abs(uevalF(d,r.f))<1e-9) return; const i=all.findIndex(x=>Math.abs(x-r.f)<1e-9), l=i?(all[i-1]+r.f)/2:r.f-1, h=i+1<all.length?(all[i+1]+r.f)/2:r.f+1, a=g(l), b=g(h), kind=a>0&&b<0?'Cực đại':a<0&&b>0?'Cực tiểu':null; if(!kind) return;
    const y=(r.exact&&srdAST(srdOf(substAST(f,{[v]:r.ast}))))||Nf(Number(fn(r.f).toPrecision(9))); lines.push(txtLine(kind+':',MATH(mpar(mml(r.exact?r.ast:Nf(Number(r.f.toPrecision(9))))+mo(';')+mml(y))))); }); return true; }
/* làm gọn tọa độ tìm bằng số: về 0, phân số đơn giản hoặc bội của π khi thế lại đúng */
function snapPt(f,v,d){ const fn=realF(f,v), trig=!angDeg&&hasFn(f,/^(sin|cos|tan|cot)$/); return (x,y,k)=>{ const ok=t=>Math.abs(t-x)<2e-5*Math.max(1,Math.abs(x))&&isFinite(fn(t))&&Math.abs(d(t))<1e-6*Math.max(1,Math.abs(y)); let a=null, t=x; if(ok(0)){ a=Ni(0); t=0; } else { const q=qfromFloat(Number(x.toPrecision(5)),60); if(q&&ok(qnum(q))){ a=Nn(q); t=qnum(q); } else if(trig){ const p=qfromFloat(Number((x/Math.PI).toPrecision(5)),24); if(p&&ok(qnum(p)*Math.PI)){ a=simp(Nb('*',Nn(p),Nv('pi'))); t=qnum(p)*Math.PI; } } }
    let Y=null; if(a){ try{ const z=ev(substAST(f,{[v]:a}),{}); Y=isQ(z)||isS(z)?valAST(z):null; }catch(e){} } const yv=a?fn(t):y, yy=Math.abs(yv)<1e-9*Math.max(1,Math.abs(x))?0:yv; return [a?mml(a):mlFloat(Number(x.toPrecision(k))),Y?mml(Y):mlFloat(Number(yy.toPrecision(k)))]; }; }
/* tiệm cận đứng trên cả ℝ; null: chưa xác định đủ, dùng cách dò số */
function vertAsym(f,v){ let S=null; try{ S=singPts(f,v); }catch(e){ return null; } if(S.some(s=>!s.z.exact)) return null; const fn=realF(f,v), big=x=>[1,-1].some(s=>{ const h=Math.max(1,Math.abs(x)), w=[1e-3,1e-5,1e-7].map(t=>Math.abs(fn(x+s*t*h))); return w.every(z=>z===z)&&w[2]>w[1]&&w[1]>w[0]&&w[2]-w[1]>0.5*(w[1]-w[0]); }), out=[];
  S.forEach(s=>{ s.z.roots.forEach(r=>{ if(!out.some(o=>Math.abs(o.f-r.f)<1e-9)&&big(r.f)) out.push({f:r.f,ast:r.exact?r.ast:Nf(Number(r.f.toPrecision(8))),exact:r.exact}); }); (s.z.fam||[]).forEach(q=>{ if(!out.some(o=>o.per&&Math.abs(o.f-q.f)<1e-9)&&big(q.f)) out.push({f:q.f,x0:q.x0,per:q.per,exact:true}); }); }); return out.sort((a,b)=>a.f-b.f); }
function uniOf(f,v){ let p=null; try{ p=polyOf(f); }catch(e){} const u=p&&puni(p,v); if(!u) throw uerr('Biểu thức phải là đa thức một biến '+v+'.'); return utrim(u); }
function factorCmd(a,real){
  need(a,1,2,real?'rfactor':'factor'); const src=a[0], inl=inlineDefs(src);
  if(freeVars(inl).size===0){ const v=evNum(inl); if(isQ(v)&&qint(v)){ if(babs(v.n)<2n) throw uerr('Số này không phân tích được ra thừa số nguyên tố.'); emit({title:'Phân tích ra thừa số nguyên tố',lines:[eqML(src,factAST(v.n))]}); return; } throw uerr('Cần một số nguyên hoặc một đa thức.'); }
  let p=null; try{ p=polyOf(inl); }catch(e){ if(e.user) throw e; }
  let res=null, note='';
  if(p){ const vs=pvars(p);
    if(vs.length===1){ const fu=factorUni(puni(p,vs[0]),vs[0],real); res=fu.ast; if(fu.restDeg>=4||(fu.restDeg===3)){ const nd=nerdSym('factor('+toNerd(inl)+')',inl); if(nd&&jkey(nd)!==jkey(inl)) res=nd; } if(!fu.nontrivial&&res===fu.ast) note=real?'Đa thức không có nghiệm thực dạng căn bậc hai nên giữ nguyên.':'Đa thức không phân tích được với hệ số hữu tỉ. Thử rFactor để phân tích đến nghiệm chứa căn.'; }
    else { res=factorMulti(p)||nerdSym('factor('+toNerd(inl)+')',inl); if(!res){ res=polyAST(p); note='Chưa phân tích được đa thức nhiều biến này.'; } } }
  else { res=nerdSym('factor('+toNerd(inl)+')',inl); if(!res) throw uerr('Chưa phân tích được biểu thức này.'); }
  emit({title:'Phân tích thành nhân tử',lines:[eqML(src,res)],note:note,plot:plotOf(inl),plotLabel:'Vẽ đồ thị đa thức'});
}
function factorMulti(p){
  const vs=pvars(p), minE={}; vs.forEach(v=>{ minE[v]=Infinity; }); p.forEach(t=>{ vs.forEach(v=>{ minE[v]=Math.min(minE[v],t.e[v]||0); }); });
  let L=1n, g=0n; p.forEach(t=>{ L=L*t.c.d/bgcd(L,t.c.d); }); p.forEach(t=>{ g=bgcd(g,t.c.n*(L/t.c.d)); }); let content=qm(g||1n,L);
  const q=new Map(); p.forEach(t=>{ const e={}; for(const k in t.e){ const d=t.e[k]-minE[k]; if(d) e[k]=d; } q.set(pkey(e),{c:qdiv(t.c,content),e:e}); });
  const fs=[]; vs.forEach(v=>{ if(minE[v]>0) fs.push(minE[v]===1?Nv(v):Nb('^',Nv(v),Ni(minE[v]))); });
  const qv=pvars(q); let inner=null, deep=false;
  if(qv.length===1){ const fu=factorUni(puni(q,qv[0]),qv[0],false); inner=fu.ast; deep=fu.nontrivial; }
  else if(qv.length===2){ const d=pdeg(q); let homo=true; q.forEach(t=>{ let sm=0; for(const k in t.e) sm+=t.e[k]; if(sm!==d) homo=false; });
    if(homo){ const c=[]; for(let i=0;i<=d;i++) c.push(Q0); q.forEach(t=>{ c[t.e[qv[0]]||0]=t.c; }); const fu=factorUni(c,qv[0],false,qv[1]); inner=fu.ast; deep=fu.nontrivial; } }
  if(!inner){ if(q.size===1&&q.has('')) inner=null; else inner=polyAST(q); }
  if(inner&&inner.t==='n'){ content=qmul(content,inner.q); inner=null; } if(inner) fs.push(inner);
  let res=null; fs.forEach(f=>{ res=res?Nb('*',res,f):f; }); if(!res) return null;
  const nontrivial=deep||fs.length>1||!(content.n===1n&&content.d===1n);
  if(!(content.n===1n&&content.d===1n)) res=content.n===-1n&&content.d===1n?Ng(res):Nb('*',Nn(content),res);
  return nontrivial?res:null;
}
function partFrac(un,ud,v){ /* phân thức với mẫu có các nghiệm hữu tỉ phân biệt */
  const dm=udivmod(un,ud), rr=rationalRoots(ud); if(utrim(rr.rest).length!==1||!rr.roots.length) return null; const seen=new Set(); for(const r of rr.roots){ const k=r.n+'/'+r.d; if(seen.has(k)) return null; seen.add(k); }
  const dd=uderiv(ud), terms=rr.roots.slice().sort((a,b)=>qcmp(a,b)).map(r=>({r:r,A:qdiv(ueval(dm.r,r),ueval(dd,r))})).filter(t=>t.A.n!==0n);
  return {poly:dm.q,terms:terms};
}
function partFracAST(pf,v,integ){
  let res=null; const put=(neg,term)=>{ res=res?Nb(neg?'-':'+',res,term):(neg?Ng(term):term); };
  const pc=integ?uinteg(pf.poly):pf.poly; if(!(pc.length===1&&pc[0].n===0n)){ const pa=uniAST(utrim(pc),v); res=pa; }
  pf.terms.forEach(t=>{ const lin=uniAST([qm(-t.r.n),qm(t.r.d)],v), c=integ?t.A:qmul(t.A,qm(t.r.d)), ac=qabs(c);
    const term=integ?withCoef(ac,Nc('ln',[Nc('abs',[lin])])):Nb('/',Ni(ac.n),ac.d===1n?lin:Nb('*',Ni(ac.d),lin)); put(c.n<0n,term); });
  return res||Ni(0);
}
function ratParts(inl,v){ const f=fracOf(inl); let pn=null, pd=null; try{ pn=polyOf(f.n); pd=polyOf(f.d); }catch(e){ return null; } if(!pn||!pd) return null; const un=puni(pn,v), ud=puni(pd,v); if(!un||!ud||utrim(ud).length<2) return null; return {un:utrim(un),ud:utrim(ud)}; }
function fracCmd(a,top){ need(a,1,1,top?'numerator':'denominator'); const inl=inlineDefs(a[0]); let res;
  if(freeVars(inl).size===0){ const v=evNum(inl); const q=isQ(v)?v:toQ(v); res=Nn(qm(top?q.n:q.d)); }
  else { const r=ratSimplify(inl); if(r) res=r.t==='b'&&r.op==='/'?(top?r.l:r.r):(top?r:Ni(1)); else { const f=fracOf(inl); res=simp(top?f.n:f.d); } }
  emit({title:top?'Tử thức':'Mẫu thức',lines:[MATH(mml(res))]}); }
function divCmd(a,mode){ need(a,2,3,'division'); const f=inlineDefs(a[0]), g=inlineDefs(a[1]), v=varArg(a,2,autoVar(Nb('+',f,g))), u=uniOf(f,v), w=uniOf(g,v), r=udivmod(u,w), qA=uniAST(r.q,v), rA=uniAST(r.r,v), zero=r.r.length===1&&r.r[0].n===0n;
  if(mode==='q'){ emit({title:'Thương của phép chia đa thức',lines:[MATH(mml(qA))]}); return; } if(mode==='r'){ emit({title:'Dư của phép chia đa thức',lines:[MATH(mml(rA))]}); return; }
  const prod=Nb('*',a[1],qA); emit({title:'Chia đa thức',lines:[MATH(mrow(mml(a[0]),mo('='),mpar(mml(a[1])),IT,mpar(mml(qA)),zero?'':mo('+')+mml(rA))),txtLine('Thương:',MATH(mml(qA)))+' &nbsp; '+txtLine('Dư:',MATH(mml(rA)))]}); }
function bigCmd(a,kind){
  if(a.length!==4) return generic(Nc(kind,a)); const k=varArg(a,1), lhs=mlBig(kind==='sum'?'∑':'∏',k,mml(a[2]),mml(a[3]),a[0]); let v=null;
  try{ v=ev(Nc(kind,a),{}); }catch(e){ if(!e.free&&!/nguyên/.test(e.message)) throw e; }
  if(v!==null){ emit({title:kind==='sum'?'Tổng':'Tích',lines:[eqML(lhs,valAST(v),isQ(v)?'=':'≈')],note:isQ(v)&&!qint(v)?'≈ '+fmt(qnum(v),10):''}); return; }
  if(kind==='sum'){ let r=null; try{ r=sumForm(a[0],k,a[2],a[3]); }catch(e){ r=null; } if(r&&r.div) throw uerr('Tổng vô hạn này không hữu hạn (chuỗi phân kì).'); if(r){ let w=NaN; try{ w=toF(ev(r.ast,{})); }catch(e){} emit({title:'Tổng',lines:[eqML(lhs,r.ast)],note:r.geo?'Cấp số nhân lùi vô hạn: số hạng đầu '+plainA(Nn(r.geo.a))+', công bội '+plainA(Nn(r.geo.r))+'.':''}); return; }
    if(a[3].t==='v'&&a[3].n==='inf') throw uerr('Tổng vô hạn: bản này chỉ tính được cấp số nhân lùi vô hạn.'); }
  const nd=nerdSym(kind+'('+toNerd(inlineDefs(a[0]))+','+k+','+toNerd(inlineDefs(a[2]))+','+toNerd(inlineDefs(a[3]))+')',null); if(!nd||nd.t==='c'&&nd.n===kind) throw uerr('Chưa tính được '+(kind==='sum'?'tổng':'tích')+' này: cận phải là số nguyên cụ thể.');
  emit({title:kind==='sum'?'Tổng':'Tích',lines:[eqML(lhs,nd)],note:'Kết quả dạng ký hiệu, chưa được kiểm chứng bằng số.'});
}
function lineAt(a,isNormal){
  let f=a[0], v, x0;
  if(a.length===3){ v=varArg(a,1); x0=a[2]; } else if(a.length===2){ if(freeVars(a[0]).size===0&&freeVars(a[1]).size){ f=a[1]; x0=a[0]; } else x0=a[1]; v=autoVar(f); } else throw uerr('Cú pháp: '+SYN[isNormal?'normal':'tanline']);
  const inl=inlineDefs(f), xs=simp(inlineDefs(x0)), d=derive(inl,v,1); let k, y0, xv;
  try{ xv=ev(xs,{}); y0=ev(inl,{[v]:xv}); k=ev(d,{[v]:xv}); }catch(e){ throw uerr('Không tính được giá trị của hàm số hoặc đạo hàm tại điểm này.'); }
  if(!isFinite(toF(y0))||!isFinite(toF(k))) throw uerr('Hàm số hoặc đạo hàm không xác định tại điểm này.');
  const X=Nv(v), title=isNormal?'Phương trình pháp tuyến':'Phương trình tiếp tuyến'; let rhs;
  if(isNormal){ if(isQ(k)?k.n===0n:Math.abs(toF(k))<1e-12){ emit({title:title,lines:[eqML(mi(v),xs)],note:'Tiếp tuyến nằm ngang nên pháp tuyến là đường thẳng đứng.'}); return; } k=vdiv(QM1,k); }
  if(isQ(k)&&isQ(y0)&&isQ(xv)) rhs=canon(Nb('+',Nb('*',Nn(k),Nb('-',X,Nn(xv))),Nn(y0)));
  else { const kk=cleanF(Number(toF(k).toPrecision(9))), bb=cleanF(Number((toF(y0)-toF(k)*toF(xv)).toPrecision(9))); rhs=simp(Nb('+',Nb('*',valAST(kk),X),valAST(bb))); }
  emit({title:title,lines:[eqML(mi('y'),rhs)],note:'Tại '+v+' = '+fmt(toF(xv),6)+': hệ số góc '+(isNormal?'của pháp tuyến ':'')+'k = '+fmt(toF(k),6)+'.',plot:v==='x'?plotOf(rhs):null,plotLabel:'Vẽ đường thẳng này'});
}
function extCmd(a,isMax){ need(a,1,4,isMax?'fmax':'fmin'); const v=ev(Nc(isMax?'fmax':'fmin',a),{}); const hasR=a.length>=4;
  emit({title:isMax?'Giá trị lớn nhất':'Giá trị nhỏ nhất',lines:[MATH(mrow(mi(isMax?'max':'min'),mo('≈'),mlFloat(toF(v[1])),mtext(' tại '),mi(a[1]&&a[1].t==='v'?a[1].n:'x'),mo('≈'),mlFloat(toF(v[0]))))],note:'Tìm bằng phương pháp số trên đoạn '+(hasR?'đã cho.':'[−10 ; 10].')}); }
/* ----- giải phương trình ----- */
function solveOne(eq,v){ /* trả về {roots:[{ast,f,q?}], approx, all, none, D} */
  const g=inlineDefs(Nb('-',eq.l,eq.r)); let p=null; try{ p=polyOf(g); }catch(e){ if(e.user&&/chia cho 0/.test(e.message)) throw e; }
  if(p){ const u=puni(p,v);
    if(u){ const c=utrim(u); if(c.length===1) return c[0].n===0n?{all:true,roots:[]}:{roots:[]}; const pr=polyRoots(c); const out={roots:pr.roots,approx:pr.approx,deg:c.length-1}; if(c.length===3) out.DA=Nn(qsub(qmul(c[1],c[1]),qmul(qm(4),qmul(c[2],c[0])))); return out; }
    /* phương trình chứa tham số: bậc nhất theo ẩn */
    let A=new Map(), B=new Map(), lin=true; p.forEach(t=>{ const d=t.e[v]||0; if(d>1){ lin=false; return; } const e=Object.assign({},t.e); delete e[v]; const tgt=d?A:B, key=pkey(e), cur=tgt.get(key); tgt.set(key,{c:cur?qadd(cur.c,t.c):t.c,e:e}); });
    let A2=new Map(), B2=new Map(), C2=new Map(), quad=true; p.forEach(t=>{ const d=t.e[v]||0; if(d>2){ quad=false; return; } const e=Object.assign({},t.e); delete e[v]; const tgt=d===2?A2:d===1?B2:C2, key=pkey(e), cur=tgt.get(key); tgt.set(key,{c:cur?qadd(cur.c,t.c):t.c,e:e}); });
    if(quad&&A2.size){ const D=padd(pmul(B2,B2),pmul(pconst(qm(4)),pmul(A2,C2)),true); let S=null; const dv=pvars(D);
      if(!dv.length){ const dq=(D.get('')||{c:Q0}).c; if(dq.n<0n) return {roots:[],DA:Nn(dq)}; S=valAST(sqrtV(dq)); }
      else if(dv.length===1){ const du=puni(D,dv[0]), rr=rationalRoots(du), rest=utrim(rr.rest), cnt={}; rr.roots.forEach(r=>{ const k=r.n+'/'+r.d; cnt[k]=cnt[k]||{r:r,m:0}; cnt[k].m++; }); const cr=rest.length===1&&rest[0].n>0n?qroot(rest[0],2n):null;
        if(cr&&Object.keys(cnt).every(k=>cnt[k].m%2===0)){ let sp=[cr]; Object.keys(cnt).forEach(k=>{ for(let i=0;i<cnt[k].m/2;i++){ const nx=[Q0].concat(sp); sp.forEach((q,j)=>{ nx[j]=qsub(nx[j],qmul(q,cnt[k].r)); }); sp=nx; } }); S=uniAST(sp,dv[0]); } }
      if(!S) S=Nc('sqrt',[polyAST(D)]);
      const mkR=sg=>{ const raw=Nb('/',Nb(sg>0?'+':'-',Ng(polyAST(B2)),S),Nb('*',Ni(2),polyAST(A2))); let r=null; try{ r=ratSimplify(raw); }catch(e){} return r||simp(raw); };
      const r1=mkR(-1), r2=mkR(1), rs=jkey(r1)===jkey(r2)?[r1]:[r1,r2];
      return {roots:rs.map(r=>({ast:r,f:NaN})),literal:true,cond:pvars(A2).length?polyAST(A2):null,DA:polyAST(D)}; }
    if(lin&&A.size){ const r=ratSimplify(Nb('/',Ng(polyAST(B)),polyAST(A)))||simp(Nb('/',Ng(polyAST(B)),polyAST(A))); return {roots:[{ast:r,f:NaN}],literal:true,cond:polyAST(A)}; }
  }
  const tg=trigGeneral(eq,v); if(tg) return tg.none?{roots:[]}:{roots:[],trig:tg.sols};
  const fv=freeVars(g); fv.delete(v);
  if(fv.size){ let arr=null; try{ arr=[].concat(nerdamer.solveEquations(toNerd(eq.l)+'='+toNerd(eq.r),v)).map(s=>fromNerd(s.toString())); }catch(e){} if(!arr||!arr.length) return {roots:null}; return {roots:arr.map(r=>({ast:r,f:NaN})),literal:true,unchecked:true}; }
  const z=zerosOf(g,v); if(z.all) return {all:true,roots:[]}; if(z.fam) return {roots:[],trig:z.fam};
  if(z.exact) return {roots:z.roots,approx:z.approx,range:false}; let R=z.roots;
  if(!NOSYM.test(toNerd(g))&&R.some(r=>r.num)&&!z.periodic){ let ex=[]; try{ ex=[].concat(nerdamer.solveEquations(toNerd(inlineDefs(eq.l))+'='+toNerd(inlineDefs(eq.r)),v)).map(s=>{ const r=fromNerd(s.toString()); return {ast:r,f:toF(ev(r,{}))}; }).filter(r=>isFinite(r.f)&&!junkQ(r.ast)&&jkey(r.ast).length<160&&isRootOf(g,v,r)); }catch(e){ ex=[]; } R=R.map(r=>r.num&&ex.find(q=>Math.abs(q.f-r.f)<1e-9*Math.max(1,Math.abs(r.f)))||r); }
  return {roots:R,approx:R.some(r=>r.num),numeric:true,periodic:z.periodic};
}
function trigGeneral(eq,v){
  let c=eq.l, k=eq.r; const isT=z=>z.t==='c'&&/^(sin|cos|tan|cot)$/.test(z.n)&&z.a.length===1; if(!isT(c)){ c=eq.r; k=eq.l; } if(!isT(c)||hasVar(k,v)) return null;
  const lin=linOf(inlineDefs(c.a[0]),v); if(!lin) return null; let m; try{ m=toF(ev(k,{})); }catch(e){ return null; } if(!isFinite(m)) return null;
  if((c.n==='sin'||c.n==='cos')&&Math.abs(m)>1) return {none:true};
  const half=angDeg?Ni(180):Nv('pi'), full=angDeg?Ni(360):Nb('*',Ni(2),Nv('pi')), inv=c.n==='sin'?'asin':c.n==='cos'?'acos':'atan'; let alpha;
  if(c.n==='cot'&&Math.abs(m)<1e-14) alpha=simp(Nb('/',half,Ni(2)));
  else { const mm=c.n==='cot'?1/m:m, ex=exactArc(inv,mm); alpha=ex!==undefined?valAST(ex):Nc(inv,[c.n==='cot'?simp(Nb('/',Ni(1),k)):simp(k)]); }
  const mk=(A,P)=>({x0:simp(Nb('/',Nb('-',A,lin.b),lin.a)),per:simp(Nb('/',P,lin.a))}), sols=[];
  if(c.n==='sin'){ sols.push(mk(alpha,full)); if(Math.abs(Math.abs(m)-1)>1e-14) sols.push(mk(simp(Nb('-',half,alpha)),full)); }
  else if(c.n==='cos'){ sols.push(mk(alpha,full)); if(Math.abs(Math.abs(m)-1)>1e-14) sols.push(mk(simp(Ng(alpha)),full)); }
  else sols.push(mk(alpha,half));
  return {sols:sols};
}
function solveCmd(a,title){
  const flatA=[]; a.forEach(x=>{ if(x.t==='l') x.a.forEach(y=>flatA.push(y)); else flatA.push(x); });
  if(!flatA.length) throw uerr('Cú pháp: '+SYN.solve);
  const rels=flatA.filter(x=>x.t==='r'), others=flatA.filter(x=>x.t!=='r');
  if(rels.length&&rels.some(r=>r.op==='and'||INEQ.test(r.op))){ let L=[]; rels.forEach(r=>{ L=ineqRels(r,L); }); const v=ineqVar(L), r=ineqSet(L,v), S=setML(r), one=rels.length===1, hd=one?mml(rels[0]):mlCases(rels.map(mml),'{');
    emit({title:one?'Giải bất phương trình':'Giải hệ bất phương trình',lines:[MATH(mrow(hd,mo('⇔'),mi(v),mo('∈'),S)),txtLine('Tập nghiệm:',MATH(mrow(mi('S'),mo('='),S)))],note:r.limited?'Các đầu mút tìm bằng phương pháp số trong đoạn '+SCANT+'.':r.ivs.some(z=>[z.loA,z.hiA].some(a=>a&&a.t==='f'))||r.pts.some(z=>z.ast.t==='f')?'Có giá trị gần đúng.':''}); return; }
  const vars=others.filter(x=>x.t==='v').map(x=>x.n), exprs=others.filter(x=>x.t!=='v');
  let eqs=rels.slice(); if(!eqs.length){ if(exprs.length) eqs=exprs.map(e=>Nr('=',e,Ni(0))); else if(others.length){ eqs=[Nr('=',others[0],Ni(0))]; vars.shift(); } }
  if(eqs.some(e=>e.op!=='=')) throw uerr('Chỉ giải được phương trình (dấu =) hoặc bất phương trình một ẩn.');
  if(eqs.length>1){ solveSystem(eqs,vars); return; }
  const eq=eqs[0], v=vars[0]||autoVar(Nb('-',eq.l,eq.r)), res=solveOne(eq,v), lines=[]; let note='';
  if(res.all){ emit({title:title||'Giải phương trình',lines:[MATH(mml(eq)),txtLine('Phương trình nghiệm đúng với mọi '+v+'.')]}); return; }
  if(res.roots===null) throw uerr('Chưa giải được phương trình này.');
  if(res.trig){ const dg=angDeg?mo('°'):'', rows=res.trig.map(z=>mrow(mi(v),mo(z.num?'≈':'='),isZero(z.x0)?'':mml(z.x0)+dg+mo('+'),mi('k'),mml(z.per),dg));
    emit({title:title||'Giải phương trình',lines:[MATH(mrow(mml(eq),mo('⇔'),rows.length===1?rows[0]:mlCases(rows,'['),'<mspace width="0.8em"/>',mpar(mrow(mi('k'),mo('∈'),'<mi mathvariant="normal">ℤ</mi>'))))],note:(angDeg?'Các góc tính bằng độ.':'')+(res.trig.some(z=>z.num)?(angDeg?' ':'')+'Có giá trị gần đúng.':'')}); return; }
  if(res.DA) lines.push(MATH(mrow(mi('Δ'),mo('='),mml(res.DA))));
  if(!res.roots.length){ lines.unshift(MATH(mml(eq))); lines.push(txtLine(res.numeric?'Không tìm thấy nghiệm thực trong đoạn '+(res.periodic?'[−10 ; 10]':SCANT)+'.':'Phương trình vô nghiệm (trên tập số thực).')+' '+MATH(mrow(mi('S'),mo('='),mo('∅')))); emit({title:title||'Giải phương trình',lines:lines,plot:v==='x'?plotOf(inlineDefs(Nb('-',eq.l,eq.r))):null,plotLabel:'Vẽ đồ thị để kiểm tra'}); return; }
  const shown=res.roots.slice(0,12), rel=r=>mrow(mi(v),mo(r.num||r.exact===false?'≈':'='),mml(r.ast));
  const alt=shown.length===1?rel(shown[0]):mlCases(shown.map(rel),'[');
  lines.unshift(MATH(mrow(mml(eq),mo('⇔'),alt)));
  if(!res.literal) lines.push(txtLine('Tập nghiệm:',MATH(mrow(mi('S'),mo(res.approx?'≈':'='),mo('{'),shown.map(r=>mml(r.ast)).join(mo(';')),mo('}')))));
  const dec=shown.filter(r=>!r.num&&r.exact!==false&&!(r.q&&qint(r.q))&&isFinite(r.f)); if(dec.length) note='≈ '+dec.map(r=>fmt(r.f,6)).join(' ; ');
  if(res.literal&&res.cond) note='Với điều kiện '+toSrc(res.cond).replace(/[()]/g,'')+' ≠ 0.';
  if(res.unchecked) note='Kết quả dạng ký hiệu, chưa được kiểm chứng bằng số.';
  if(res.numeric) note=(note?note+' ':'')+(res.periodic?'Chỉ liệt kê nghiệm gần đúng trong đoạn [−10 ; 10]; phương trình lượng giác có thể còn vô số nghiệm khác.':'Đã dò nghiệm trong đoạn '+SCANT+'.');
  if(res.roots.length>12) note=(note?note+' ':'')+'Chỉ hiển thị 12 nghiệm đầu trong '+res.roots.length+' nghiệm tìm được.';
  if(res.approx&&!res.numeric) note=(note?note+' ':'')+'Nghiệm có dấu ≈ là giá trị gần đúng.';
  emit({title:title||'Giải phương trình',lines:lines,note:note,plot:v==='x'?plotOf(inlineDefs(Nb('-',eq.l,eq.r))):null,plotLabel:'Vẽ đồ thị để xem nghiệm'});
}
function solveSystem(eqs,vars){
  const ps=eqs.map(e=>{ let p=null; try{ p=polyOf(inlineDefs(Nb('-',e.l,e.r))); }catch(er){} return p; }), sysML=mlCases(eqs.map(mml),'{');
  if(ps.every(p=>p&&pdeg(p)<=1)){ const vs=vars.length?vars:Array.from(new Set([].concat.apply([],ps.map(pvars)))).sort();
    const M=ps.map(p=>vs.map(v=>(p.get(v)||{c:Q0}).c).concat([qneg((p.get('')||{c:Q0}).c)])), R=rrefQ(M);
    if(R.piv.indexOf(vs.length)>=0){ emit({title:'Giải hệ phương trình',lines:[MATH(sysML),txtLine('Hệ phương trình vô nghiệm.')]}); return; }
    if(R.rank<vs.length){ emit({title:'Giải hệ phương trình',lines:[MATH(sysML),txtLine('Hệ phương trình có vô số nghiệm.')]}); return; }
    const sol=vs.map((v,i)=>R.A[i][vs.length]);
    emit({title:'Giải hệ phương trình',lines:[MATH(mrow(sysML,mo('⇔'),mlCases(vs.map((v,i)=>mrow(mi(v),mo('='),mml(Nn(sol[i])))),'{'))),txtLine('Nghiệm:',MATH(mrow(mpar(vs.map(mi).join(mo(';'))),mo('='),mpar(sol.map(q=>mml(Nn(q))).join(mo(';'))))))]}); return; }
  { const vs=vars.length===2?vars:Array.from(new Set([].concat.apply([],ps.map(p=>p?pvars(p):['?'])))).sort(); if(ps.length===2&&ps.every(p=>p)&&vs.length===2){ let r=null; try{ r=solveSys2(ps,vs); }catch(e){ r=null; }
    if(r&&r.inf){ emit({title:'Giải hệ phương trình',lines:[MATH(sysML),txtLine('Hệ phương trình có vô số nghiệm.')]}); return; }
    if(r&&!r.sol.length){ emit({title:'Giải hệ phương trình',lines:[MATH(sysML),txtLine('Hệ phương trình vô nghiệm (trên tập số thực).')]}); return; }
    if(r){ const S=r.sol.sort((a,b)=>a[0].f-b[0].f||a[1].f-b[1].f), e=r.exact?'=':'≈'; emit({title:'Giải hệ phương trình',lines:[MATH(mrow(sysML,mo('⇔'),S.length===1?mrow(mpar(vs.map(mi).join(mo(';'))),mo(e),mpar(S[0].map(z=>mml(z.ast)).join(mo(';')))):mlCases(S.map(s=>mrow(mpar(vs.map(mi).join(mo(';'))),mo(e),mpar(s.map(z=>mml(z.ast)).join(mo(';'))))),'['))),txtLine('Hệ có '+S.length+' nghiệm.')],note:r.exact?'':'Có giá trị gần đúng.'}); return; } } }
  let pairs=null; try{ pairs=[].concat(nerdamer.solveEquations(eqs.map(e=>toNerd(inlineDefs(e.l))+'='+toNerd(inlineDefs(e.r))))).map(p=>[String(p[0]),fromNerd(String(p[1]))]); }catch(e){ pairs=null; }
  if(!pairs||!pairs.length) throw uerr('Chưa giải được hệ này. Bản này tự giải chính xác hệ phương trình bậc nhất; hệ phi tuyến cần thư viện ký hiệu.');
  let ok=true; try{ const env={}; pairs.forEach(p=>{ env[p[0]]=ev(p[1],{}); }); ok=eqs.every(e=>Math.abs(toF(ev(e.l,env))-toF(ev(e.r,env)))<1e-6); }catch(e){ ok=false; }
  emit({title:'Giải hệ phương trình',lines:[MATH(sysML),txtLine('Một nghiệm:',MATH(mlCases(pairs.map(p=>mrow(mi(p[0]),mo(ok?'=':'≈'),mml(p[1]))),'{')))],note:ok?'Hệ phi tuyến: chỉ đưa ra một nghiệm tìm được, hệ có thể còn nghiệm khác.':'Kết quả chưa kiểm chứng được bằng số.'});
}
/* ----- điều phối ----- */
const SYN={};
REG.forEach(r=>{ const k=r.name.toLowerCase(); if(/[^a-z0-9]/.test(k)) return; SYN[k]=SYN[k]?SYN[k]+'   hoặc   '+synV(r.syn):synV(r.syn); });
const RESERVED=()=>Object.keys(CONSTV);
function runCmd(raw){ const t0=performance.now(), s=String(raw).trim(), g=angDeg; try{ runCmd0(raw); }finally{ if(s&&performance.now()-t0<1500){ casLog.push([s,g]); if(casLog.length>60) casLog.splice(0,30); } } }
function runCmd0(raw){
  const t=String(raw).trim(); if(!t) return; lastRaw=t; let m; const nt=decNorm(t); ambNote=GDM&&decAmb&&!/^nerd/.test(t)&&/(^|[^A-Za-z0-9_.])\d+,\d/.test(nt.replace(/\b(C|A|nCr|nPr)\s*\([^()]*\)/gi,''))?'Dấu phẩy trong ngoặc đang được hiểu là dấu ngăn cách. Nếu là số thập phân, hãy ngăn các số bằng dấu chấm phẩy, ví dụ [1,5; 2].':'';
  try{
    if((m=t.match(/^([A-Za-z][A-Za-z0-9]*)\s*\(\s*([A-Za-z](?:\s*[,;]\s*[A-Za-z])*)\s*\)\s*:=\s*(.+)$/))){
      const nm=m[1]; if(FNAMES.has(nm.toLowerCase())||CANON[nm.toLowerCase()]) throw uerr('Tên "'+nm+'" đã là tên lệnh hoặc hàm có sẵn. Hãy chọn tên khác.');
      const params=m[2].split(/[,;]/).map(x=>x.trim()); delete defs.f[nm]; const body=parse(m[3]); if(body.t==='r'||body.t==='l') throw uerr('Vế phải phải là một biểu thức.');
      defs.f[nm]={params:params,body:body,src:m[3].trim()}; renderDefs();
      emit({title:'Định nghĩa hàm',lines:[MATH(mrow(mi(nm),AF,mpar(params.map(mi).join(mo(','))),mo('='),mml(body)))],note:'Đã lưu. Dùng được trong các lệnh sau, ví dụ '+nm+'(2) hoặc diff('+nm+'(x)'+SEP+'x).',plot:params.length===1&&params[0]==='x'?plotOf(inlineDefs(body)):null,plotLabel:'Vẽ đồ thị hàm này'}); return; }
    if((m=t.match(/^([A-Za-z][A-Za-z0-9_]*)\s*:=\s*(.+)$/))){
      const nm=m[1]; if(FNAMES.has(nm.toLowerCase())||CANON[nm.toLowerCase()]||nm in CONSTV) throw uerr('Tên "'+nm+'" đã được dùng sẵn. Hãy chọn tên khác.');
      delete defs.v[nm]; let v; try{ v=ev(parse(m[2]),{}); }catch(e){ if(e.free) throw uerr('Vế phải còn chứa biến '+e.free+'. Để đặt tên một hàm số, hãy viết '+nm+'('+e.free+') := ...'); throw e; }
      defs.v[nm]=v; defs.vsrc=defs.vsrc||{}; defs.vsrc[nm]=m[2].trim(); renderDefs(); emit({title:'Gán giá trị',lines:[eqML(mlId(nm),valAST(v))],note:/^[xyzt]$/.test(nm)?'Đã lưu. Từ đây '+nm+' trong biểu thức được thay bằng giá trị này; bấm × ở mục Đã định nghĩa để bỏ gán.':'Đã lưu.'}); return; }
    let ast;
    if((m=t.match(/^(.*)\|\s*([A-Za-z][A-Za-z0-9]*\s*=[^|]+)$/))&&!/\|\s*$/.test(m[1])){ const conds=parse('['+decS(m[2])+']').a, args=[parse(m[1])]; conds.forEach(c=>{ if(c.t!=='r'||c.op!=='='||c.l.t!=='v') throw uerr('Sau dấu | cần dạng biến = giá trị.'); args.push(c.l,c.r); }); ast=Nc('subst',args); }
    else ast=parse(t);
    const kp=keepVars(ast); if(kp){ freeKeep={}; kp.forEach(n=>{ freeKeep[n]=1; }); ambNote=(ambNote?ambNote+' · ':'')+'Biến '+kp.map(n=>n+' đang được gán '+n+' = '+plainA(valAST(defs.v[n]))).join(', ')+'; trong lệnh này '+kp.join(', ')+' vẫn là biến.'; }
    if(ast.t==='c'&&SPEC[ast.n]&&!defs.f[ast.n]) SPEC[ast.n](ast.a); else generic(ast);
  }catch(err){
    emit({title:'Lỗi',bad:true,lines:[esc(err&&err.user?err.message:err&&err.free?'Biến '+err.free+' chưa có giá trị.':'Không thực hiện được lệnh này. Kiểm tra lại cú pháp trong Danh mục lệnh.')]});
    if(!(err&&(err.user||err.free))) console.error(err);
  }finally{ freeKeep=null; }
}
/* biến của lệnh (ẩn của solve, biến của diff, integral, lim…) đang được gán giá trị: giữ là biến trong lệnh đó */
const KEEPCMD=/^(solve|zeros|root|intersect|diff|impdiff|integral|integralbetween|area|lim|limabove|limbelow|taylor|tanline|normal|extremum|inflection|asymptote|arclen|fmin|fmax|sum|product|seq|nint|nderiv|nsolve|factor|rfactor|expand|collect|partfrac|coefficients|degree|division|completesquare)$/;
function keepVars(ast){ if(ast.t!=='c'||!KEEPCMD.test(ast.n)||defs.f[ast.n]) return null; const S=new Set(); mapA(ast,a=>{ if(a.t==='v'&&defs.v[a.n]!==undefined) S.add(a.n); return null; }); if(!S.size) return null; const ex=ast.a.slice(1).filter(a=>a.t==='v'&&S.has(a.n)).map(a=>a.n); if(ex.length) return Array.from(new Set(ex)); if(/^(sum|product|seq|factor)$/.test(ast.n)||freeVars(ast).size) return null; return [S.has('x')?'x':Array.from(S)[0]]; }
function renderDefs(){
  const box=$('#defs'); box.innerHTML='';
  const row=(h,del)=>{ const r=document.createElement('div'); r.className='item'; r.innerHTML='<span class="t">'+h+'</span><button class="x" aria-label="Xóa định nghĩa">×</button>'; r.querySelector('.x').addEventListener('click',()=>{ del(); renderDefs(); }); box.appendChild(r); };
  Object.keys(defs.f).forEach(k=>{ if(defs.f[k].auto) return; row(MATH(mrow(mi(k),AF,mpar(defs.f[k].params.map(mi).join(mo(','))),mo('='),mml(defs.f[k].body))),()=>{ delete defs.f[k]; }); });
  Object.keys(defs.v).forEach(k=>{ let h; try{ h=MATH(mrow(mlId(k),mo('='),mml(valAST(defs.v[k])))); }catch(e){ h=esc(k); } row(h,()=>{ delete defs.v[k]; }); });
  if(!box.children.length) box.innerHTML='<span class="hint">Chưa có. Gõ f(x):=x^2+1 hoặc a:=5 để định nghĩa.</span>';
}
/* ----- gợi ý lệnh ----- */
const ACL=REG.filter(r=>!/[^A-Za-z0-9]/.test(r.name)).map(r=>[r.name,synV(r.syn),r.d]);
let acItems=[], acIdx=-1, acDrop=false;
function acToken(){ const i=$('#casIn'), pos=i.selectionStart==null?i.value.length:i.selectionStart, m=i.value.slice(0,pos).match(/[A-Za-z][A-Za-z0-9]*$/); return m?{w:m[0],start:pos-m[0].length,end:pos}:null; }
function acHide(){ acItems=[]; acIdx=-1; acDrop=false; const b=$('#casAc'); b.hidden=true; b.innerHTML=''; $('#casChips').innerHTML=''; }
function acPaint(){ $$('#casAc button').forEach((b,k)=>{ b.setAttribute('aria-selected',String(k===acIdx)); if(k===acIdx&&b.scrollIntoView) b.scrollIntoView({block:'nearest'}); }); }
function acUpdate(kb){
  const t=acToken(); if(!t){ acHide(); return; }
  const w=t.w.toLowerCase(), all=ACL.concat(Object.keys(defs.f).filter(k=>!defs.f[k].auto).map(k=>[k,k+'('+defs.f[k].params.join(SEP)+')','Hàm bạn đã định nghĩa']));
  acItems=all.filter(c=>c[0].toLowerCase().indexOf(w)===0).slice(0,40); acIdx=-1;
  const box=$('#casAc'); if(!acItems.length){ acHide(); return; }
  if(kb){ acDrop=false; box.hidden=true; box.innerHTML=''; const seen=new Set(); $('#casChips').innerHTML=acItems.map((c,k)=>{ if(seen.has(c[0])) return ''; seen.add(c[0]); return '<button type="button" data-k="'+k+'" title="'+esc(c[1]+': '+c[2])+'">'+esc(c[0])+'(</button>'; }).join(''); return; }
  acDrop=true; $('#casChips').innerHTML='';
  box.innerHTML=acItems.map((c,k)=>'<button type="button" role="option" data-k="'+k+'" aria-selected="false"><code><b>'+esc(c[1].slice(0,t.w.length))+'</b>'+esc(c[1].slice(t.w.length))+'</code><span>'+esc(c[2])+'</span></button>').join('');
  box.hidden=false;
}
function acPick(k){
  const c=acItems[k], t=acToken(), i=$('#casIn'); if(!c||!t) return;
  const after=i.value.slice(t.end), ins=c[0]+(after[0]==='('?'':'(');
  i.value=i.value.slice(0,t.start)+ins+after; const pos=t.start+c[0].length+1; i.focus(); i.setSelectionRange(pos,pos); acHide(); synHint();
}
function synHint(){
  const i=$('#casIn'), pos=i.selectionStart==null?i.value.length:i.selectionStart, str=i.value.slice(0,pos); let d=0, name='';
  for(let k=str.length-1;k>=0;k--){ if(str[k]===')') d++; else if(str[k]==='('){ if(d>0) d--; else { const m=str.slice(0,k).match(/[A-Za-z][A-Za-z0-9]*$/); if(m){ name=m[0]; break; } } } }
  const fn=defs.f[name], key=name?fnName(name):null;
  $('#casSyn').textContent=fn?name+'('+fn.params.join(SEP)+') := '+(fn.src||''):key&&SYN[key]?'Cú pháp: '+SYN[key]:'';
}
/* Bàn phím: mỗi phím là [nhãn, chuỗi chèn, lớp, chú thích] */
const K=(lab,ins,cls,tip)=>({lab:lab,ins:ins===undefined?lab:ins,cls:cls||'',tip:tip||''});
const KB=[
 {name:'123',sec:[{cols:6,keys:[
   K('7'),K('8'),K('9'),K('÷','/','o','Chia'),K('('),K(')'),
   K('4'),K('5'),K('6'),K('×','*','o','Nhân'),K('xʸ','^','o','Lũy thừa'),K('x²','^2','o','Bình phương'),
   K('1'),K('2'),K('3'),K('−','-','o','Trừ'),K('√','sqrt(','o','Căn bậc hai'),K('π','pi','','Số pi'),
   K('0'),GDM?K(',',',','','Dấu thập phân'):K('.','.','','Dấu thập phân'),GDM?K(';','; ','','Ngăn cách đối số'):K(',',',','','Ngăn cách đối số'),K('+','+','o','Cộng'),K('=','=','o'),K('x','x','l')]}]},
 {name:'Hàm',sec:[{cols:6,keys:[
   K('sin','sin(','w'),K('cos','cos(','w'),K('tan','tan(','w'),K('sin⁻¹','asin(','w','arcsin'),K('cos⁻¹','acos(','w','arccos'),K('tan⁻¹','atan(','w','arctan'),
   K('ln','ln(','w','Lôgarit tự nhiên'),K('log','log(','w','Lôgarit thập phân'),K('eˣ','e^(','','Hàm mũ cơ số e'),K('10ˣ','10^(','','Lũy thừa của 10'),K('|x|','abs(','','Giá trị tuyệt đối'),K('n!','!','','Giai thừa'),
   K('x²','^2'),K('x³','^3'),K('x⁻¹','^(-1)','','Nghịch đảo'),K('√','sqrt(','','Căn bậc hai'),K('ⁿ√','^(1/','','Căn bậc n: gõ tiếp n rồi đóng ngoặc'),K('e','e','l','Số e'),
   K('nCr','nCr(','w','Số tổ hợp'),K('nPr','nPr(','w','Số chỉnh hợp'),K('gcd','gcd(','w','Ước chung lớn nhất'),K('lcm','lcm(','w','Bội chung nhỏ nhất'),K('mod','mod(','w','Số dư'),K('∞','inf','','Vô cực')]}]},
 {name:'abc',sec:[{cols:6,keys:'abcdefghijklmnopqrstuvwxyz'.split('').map(c=>K(c,c,'l')).concat([K('('),K(')'),GDM?K(';','; '):K(','),K(':=',':=','w','Định nghĩa')])}]},
 {name:'Lệnh',sec:[
   {cols:3,keys:['solve','factor','expand','simplify','subst','approx','diff','integral','lim','sum','product'].map(c=>K(c,c+'(','w')).concat([K(':=',':=','w','Định nghĩa hàm hoặc gán giá trị')])},
   {cols:6,keys:[K('<','<','o'),K('>','>','o'),K('≤','<=','o'),K('≥','>=','o'),K('=','=','o'),GDM?K(';','; '):K(',',','),K('{'),K('}'),K('('),K(')'),K('∞','inf','','Vô cực'),K('x','x','l')]}]}
];
let kbTab=0;
function kbIns(text){
  const i=$('#casIn'), a=i.selectionStart==null?i.value.length:i.selectionStart, z=i.selectionEnd==null?a:i.selectionEnd;
  i.value=i.value.slice(0,a)+text+i.value.slice(z); const pos=a+text.length; i.focus(); i.setSelectionRange(pos,pos); acUpdate(true); synHint();
}
function kbAct(act){
  const i=$('#casIn'); let a=i.selectionStart==null?i.value.length:i.selectionStart, z=i.selectionEnd==null?a:i.selectionEnd;
  if(act==='exe'){ acHide(); runCmd(i.value); return; }
  if(act==='clear'){ i.value=''; a=0; }
  if(act==='bs'){ if(a===z&&a>0) a--; i.value=i.value.slice(0,a)+i.value.slice(z); }
  if(act==='left') a=Math.max(0,a-1);
  if(act==='right') a=Math.min(i.value.length,z+1);
  i.focus(); i.setSelectionRange(a,a); acUpdate(true); synHint();
}
function kbRender(){
  const box=$('#keys'); box.innerHTML='';
  const tabs=document.createElement('div'); tabs.className='kbtabs'; tabs.setAttribute('role','tablist'); tabs.setAttribute('aria-label','Nhóm phím');
  KB.forEach((t,k)=>{ const b=document.createElement('button'); b.type='button'; b.textContent=t.name; b.setAttribute('role','tab'); b.setAttribute('aria-selected',String(k===kbTab)); b.addEventListener('click',()=>{ kbTab=k; kbRender(); }); tabs.appendChild(b); });
  box.appendChild(tabs);
  KB[kbTab].sec.forEach(sc=>{
    const g=document.createElement('div'); g.className='kbgrid'; g.style.gridTemplateColumns='repeat('+sc.cols+',minmax(0,1fr))';
    sc.keys.forEach(k=>{ const b=document.createElement('button'); b.type='button'; b.textContent=k.lab; if(k.cls) b.className=k.cls; if(k.tip){ b.title=k.tip; b.setAttribute('aria-label',k.tip); } b.addEventListener('click',()=>kbIns(k.ins)); g.appendChild(b); });
    box.appendChild(g);
  });
  const g=document.createElement('div'); g.className='kbgrid'; g.style.gridTemplateColumns='repeat(4,minmax(0,1fr)) minmax(0,2fr)';
  [['Xóa hết','clear','act'],['←','left','act','Sang trái'],['→','right','act','Sang phải'],['⌫','bs','act','Xóa lùi'],['Thực hiện','exe','exe']].forEach(k=>{
    const b=document.createElement('button'); b.type='button'; b.textContent=k[0]; b.className=k[2]; if(k[3]){ b.title=k[3]; b.setAttribute('aria-label',k[3]); } b.addEventListener('click',()=>kbAct(k[1])); g.appendChild(b); });
  box.appendChild(g);
}
$('#keys').addEventListener('pointerdown',e=>{ if(e.target.closest&&e.target.closest('button')) e.preventDefault(); });
kbRender();
$('#casChips').addEventListener('pointerdown',e=>{ const b=e.target.closest?e.target.closest('button'):null; if(b){ e.preventDefault(); acPick(+b.dataset.k); } });
/* ----- danh mục, đơn vị góc, sự kiện ----- */
function renderCatalog(q){
  const box=$('#catalog'); box.innerHTML=''; q=(q||'').trim().toLowerCase();
  const rowsOf=list=>{ const c=document.createElement('div'); c.className='cat';
    list.forEach(r=>{ const d=document.createElement('div'); d.innerHTML='<code>'+esc(synV(r.syn))+'</code><span class="d">'+esc(r.d)+'</span>';
      const b=document.createElement('button'); b.className='btn key'; b.textContent='Thử'; const ex=exV(r.ex); b.title=ex; b.addEventListener('click',()=>{ $('#casIn').value=ex; synHint(); runCmd(ex); });
      c.appendChild(d); c.appendChild(b); }); return c; };
  if(q){ const hits=REG.filter(r=>(r.name+' '+r.syn+' '+r.d+' '+r.al+' '+r.g).toLowerCase().indexOf(q)>=0); if(!hits.length){ box.innerHTML='<span class="hint">Không có lệnh nào khớp với "'+esc(q)+'".</span>'; return; } box.appendChild(rowsOf(hits)); return; }
  const groups=[]; REG.forEach(r=>{ let g=groups.find(z=>z.g===r.g); if(!g){ g={g:r.g,l:[]}; groups.push(g); } g.l.push(r); });
  groups.forEach((g,i)=>{ const det=document.createElement('details'); det.className='catg'; if(!i) det.open=true; const h=document.createElement('summary'); h.textContent=g.g+' ('+g.l.length+')'; det.appendChild(h); det.appendChild(rowsOf(g.l)); box.appendChild(det); });
}
$('#catN').textContent=String(new Set(REG.map(r=>r.name.toLowerCase())).size);
$('#catQ').addEventListener('input',e=>renderCatalog(e.target.value));
renderCatalog('');
$$('[data-ang]').forEach(b=>b.addEventListener('click',()=>{ angDeg=b.dataset.ang==='deg'; $$('[data-ang]').forEach(x=>x.setAttribute('aria-selected',String(x===b))); if(inited.graph){ try{ redraw(); }catch(e){} } }));
$('#casIn').addEventListener('input',()=>{ acUpdate(); synHint(); });
$('#casIn').addEventListener('click',()=>{ synHint(); });
$('#casIn').addEventListener('keyup',e=>{ if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='Home'||e.key==='End'){ acUpdate(); synHint(); } });
$('#casIn').addEventListener('keydown',e=>{
  const open=acDrop&&acItems.length>0;
  if(open&&(e.key==='ArrowDown'||e.key==='ArrowUp')){ e.preventDefault(); const n=acItems.length; acIdx=e.key==='ArrowDown'?(acIdx+1)%n:(acIdx<=0?n-1:acIdx-1); acPaint(); return; }
  if(open&&e.key==='Tab'){ e.preventDefault(); acPick(acIdx<0?0:acIdx); return; }
  if(open&&e.key==='Escape'){ acHide(); return; }
  if(e.key==='Enter'){ if(open&&acIdx>=0){ e.preventDefault(); acPick(acIdx); return; } acHide(); runCmd($('#casIn').value); }
});
$('#casIn').addEventListener('blur',()=>{ setTimeout(acHide,180); });
$('#casAc').addEventListener('pointerdown',e=>{ const b=e.target.closest?e.target.closest('button'):null; if(b){ e.preventDefault(); acPick(+b.dataset.k); } });
$('#casGo').addEventListener('click',()=>{ acHide(); runCmd($('#casIn').value); });
$('#casClear').addEventListener('click',()=>{ $('#hist').innerHTML=''; casLog.length=0; });
INIT.cas=function(){
  renderDefs(); synHint();
  runCmd('integral(x^2, x, 0, 3)');
  runCmd('diff(x^2*sin(x), x)');
  runCmd('factor(x^3-6x^2+11x-6)');
  runCmd('solve(2x^2+3x-4=0, x)');
};

