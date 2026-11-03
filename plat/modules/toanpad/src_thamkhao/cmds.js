/* ================= HÀM VÀ LỆNH ================= */
const REG=[]; /* {g,name,syn,d,ex,al} */
function R(g,name,syn,d,ex,al){ REG.push({g:g,name:name,syn:syn,d:d,ex:ex,al:al||''}); const k=name.toLowerCase(); FNAMES.add(k); CMDLAB[k]=name; (al||'').split(',').forEach(a=>{ a=a.trim(); if(a){ CANON[a.toLowerCase()]=k; } }); }
const rad=x=>angDeg?x*Math.PI/180:x, unrad=x=>angDeg?x*180/Math.PI:x;
/* ----- số học BigInt ----- */
function modpow(b,e,m){ let r=1n; b%=m; if(b<0n) b+=m; while(e>0n){ if(e&1n) r=r*b%m; b=b*b%m; e>>=1n; } return r; }
function isPrimeB(n){ if(n<2n) return false; const sp=[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]; for(const p of sp){ if(n===p) return true; if(n%p===0n) return false; }
  let d=n-1n, s=0; while(d%2n===0n){ d/=2n; s++; }
  for(const a of sp){ let x=modpow(a,d,n); if(x===1n||x===n-1n) continue; let comp=true; for(let i=1;i<s;i++){ x=x*x%n; if(x===n-1n){ comp=false; break; } } if(comp) return false; } return true; }
function factorB(n){ const out=[]; n=babs(n); if(n<2n) return out; const add=(p,c)=>{ const h=out.find(z=>z[0]===p); if(h) h[1]+=c; else out.push([p,c]); };
  for(let p=2n;p*p<=n&&p<1000000n;p+=(p===2n?1n:2n)){ let c=0; while(n%p===0n){ n/=p; c++; } if(c) add(p,c); }
  const rec=m=>{ if(m===1n) return; if(isPrimeB(m)){ add(m,1); return; } let x=2n,y=2n,d=1n,c=1n; const f=v=>(v*v+c)%m; for(let it=0;it<200000&&d===1n;it++){ x=f(x); y=f(f(y)); d=bgcd(babs(x-y),m); if(d===m){ c++; x=2n; y=2n; d=1n; } }
    if(d===1n||d===m) throw uerr('Số quá lớn, chưa phân tích được.'); rec(d); rec(m/d); };
  rec(n); out.sort((a,b)=>a[0]<b[0]?-1:1); return out; }
function factAST(n){ const f=factorB(n); let r=null; f.forEach(z=>{ const t=z[1]===1?Ni(z[0]):Nb('^',Ni(z[0]),Ni(z[1])); r=r?Nb('*',r,t):t; }); return n<0n?Ng(r||Ni(1)):(r||Ni(n)); }
function factBig(n){ if(n<0n) throw uerr('Giai thừa chỉ tính cho số tự nhiên.'); if(n>3000n) throw uerr('Số quá lớn để tính giai thừa.'); let r=1n; for(let i=2n;i<=n;i++) r*=i; return r; }
function ncrB(n,k){ if(k<0n||k>n) return 0n; if(k>n-k) k=n-k; let r=1n; for(let i=1n;i<=k;i++) r=r*(n-k+i)/i; return r; }
/* ----- trợ giúp ----- */
const flat=a=>a.length===1&&isL(a[0])?a[0]:a;
const allQ=l=>l.every(isQ);
const qsum=l=>l.reduce((s,x)=>qadd(s,x),Q0);
const fsum=l=>l.reduce((s,x)=>s+toF(x),0);
const sortV=l=>l.slice().sort((a,b)=>toF(a)-toF(b));
function medianV(s){ const n=s.length; if(!n) throw uerr('Danh sách rỗng.'); return n%2?s[(n-1)/2]:vdiv(vadd(s[n/2-1],s[n/2]),qm(2)); }
function needList(v,min){ if(!isL(v)) throw uerr('Chỗ này cần một danh sách, ví dụ [1, 2, 3].'); if(v.length<(min||1)) throw uerr('Danh sách chưa đủ phần tử.'); return v; }
function varP(l,sample){ l=needList(l,sample?2:1); const n=l.length; if(allQ(l)){ const m=qdiv(qsum(l),qm(n)); return qdiv(l.reduce((s,x)=>{ const d=qsub(x,m); return qadd(s,qmul(d,d)); },Q0),qm(sample?n-1:n)); } const f=l.map(toF), m=f.reduce((a,b)=>a+b,0)/n; return f.reduce((s,x)=>s+(x-m)*(x-m),0)/(sample?n-1:n); }
const sqrtV=v=>{ if(isQ(v)){ if(v.n<0n) return NaN; const r=qroot(v,2n); if(r) return r; const s=surdOf(v); if(s) return s; } return Math.sqrt(toF(v)); };
function needMat(m){ if(!isMat(m)) throw uerr('Chỗ này cần một ma trận, ví dụ [[1, 2], [3, 4]].'); return m.map(r=>r.map(toQ)); }
function rrefQ(M,stopAtRef){ const A=M.map(r=>r.slice()), rows=A.length, cols=A[0].length; let rk=0, det=Q1; const piv=[];
  for(let c=0;c<cols&&rk<rows;c++){ let p=-1; for(let r=rk;r<rows;r++) if(A[r][c].n!==0n){ p=r; break; } if(p<0) continue; if(p!==rk){ const t=A[p]; A[p]=A[rk]; A[rk]=t; det=qneg(det); }
    const pv=A[rk][c]; det=qmul(det,pv); A[rk]=A[rk].map(x=>qdiv(x,pv));
    for(let r=0;r<rows;r++){ if(r===rk||(stopAtRef&&r<rk)) continue; const f=A[r][c]; if(f.n!==0n) A[r]=A[r].map((x,j)=>qsub(x,qmul(f,A[rk][j]))); }
    piv.push(c); rk++; }
  return {A:A,rank:rk,det:rk===rows&&rows===cols?det:Q0,piv:piv}; }
function matInv(m){ const M=needMat(m), n=M.length; if(n!==M[0].length) throw uerr('Chỉ ma trận vuông mới có nghịch đảo.'); const aug=M.map((r,i)=>r.concat(r.map((_,j)=>i===j?Q1:Q0))), res=rrefQ(aug); for(let i=0;i<n;i++) if(res.piv[i]!==i) throw uerr('Ma trận không khả nghịch (định thức bằng 0).'); return res.A.map(r=>r.slice(n)); }
const vecOf=v=>{ if(!isL(v)||!v.length||v.some(isL)) throw uerr('Chỗ này cần một vectơ hoặc điểm, ví dụ (1, 2, 3).'); return v; };
function dotV(u,w){ u=vecOf(u); w=vecOf(w); if(u.length!==w.length) throw uerr('Hai vectơ không cùng số chiều.'); return u.reduce((s,x,i)=>vadd(s,vmul(x,w[i])),Q0); }
const asVec=l=>{ l.vec=true; return l; };
const phi=z=>{ if(z<-9) return 0; if(z>9) return 1; const g=t=>Math.exp(-t*t/2)/Math.sqrt(2*Math.PI); return 0.5+(z>=0?1:-1)*simpson(g,0,Math.abs(z)); };
const invPhi=p=>{ if(!(p>0&&p<1)) throw uerr('Xác suất phải nằm giữa 0 và 1.'); let lo=-10,hi=10; for(let i=0;i<80;i++){ const m=(lo+hi)/2; if(phi(m)<p) lo=m; else hi=m; } return (lo+hi)/2; };
function binomPdf(k,n,p){ k=toI(k); n=toI(n); if(k<0n||k>n) return Q0; const c=qm(ncrB(n,k)); if(isQ(p)) return qmul(c,qmul(qpow(p,k),qpow(qsub(Q1,p),n-k))); const f=toF(p); return qnum(c)*Math.pow(f,Number(k))*Math.pow(1-f,Number(n-k)); }
function rangeSum(lo,hi,f){ let a=toI(lo), b=toI(hi), s=Q0; if(b-a>100000n) throw uerr('Khoảng quá rộng.'); for(let k=a;k<=b;k++) s=vadd(s,f(qm(k))); return s; }
const poisPdf=(k,lam)=>{ k=Number(toI(k)); const l=toF(lam); if(k<0) return 0; let r=Math.exp(-l); for(let i=1;i<=k;i++) r*=l/i; return r; };
function hyperPdf(x,n,M,N){ x=toI(x); n=toI(n); M=toI(M); N=toI(N); return qdiv(qm(ncrB(M,x)*ncrB(N-M,n-x)),qm(ncrB(N,n))); }
function fitPoly(xs,ys,deg){ xs=needList(xs,2).map(toQ); ys=needList(ys,2).map(toQ); if(xs.length!==ys.length) throw uerr('Hai danh sách phải cùng độ dài.'); const d=Number(toI(deg)); if(d<1||d>6||xs.length<=d) throw uerr('Bậc không phù hợp với số điểm dữ liệu.');
  const A=[]; for(let i=0;i<=d;i++){ const row=[]; for(let j=0;j<=d;j++) row.push(xs.reduce((s,x)=>qadd(s,qpow(x,BigInt(i+j))),Q0)); row.push(xs.reduce((s,x,k)=>qadd(s,qmul(qpow(x,BigInt(i)),ys[k])),Q0)); A.push(row); }
  const res=rrefQ(A); if(res.rank<=d) throw uerr('Dữ liệu không đủ để xác định đa thức.'); return res.A.map(r=>r[d+1]); }
function linFit(X,Y){ const n=X.length, mx=X.reduce((a,b)=>a+b,0)/n, my=Y.reduce((a,b)=>a+b,0)/n; let sxx=0,sxy=0; X.forEach((x,i)=>{ sxx+=(x-mx)*(x-mx); sxy+=(x-mx)*(Y[i]-my); }); if(!sxx) throw uerr('Các giá trị x phải khác nhau.'); const a=sxy/sxx; return [a,my-a*mx]; }
const eqAST=(l,r)=>Nr('=',l,r);
const symV=(ast,f)=>({ast:ast,f:f});
/* ----- hàm số thực (dùng cho đồ thị) ----- */
Object.assign(FNF,{
  sin:x=>Math.sin(rad(x)), cos:x=>Math.cos(rad(x)), tan:x=>Math.tan(rad(x)), cot:x=>1/Math.tan(rad(x)),
  asin:x=>unrad(Math.asin(x)), acos:x=>unrad(Math.acos(x)), atan:x=>unrad(Math.atan(x)),
  sinh:Math.sinh, cosh:Math.cosh, tanh:Math.tanh, ln:Math.log, exp:Math.exp, sqrt:Math.sqrt, cbrt:Math.cbrt, abs:Math.abs,
  log:(a,b)=>b===undefined?Math.log10(a):Math.log(b)/Math.log(a), log10:Math.log10, log2:Math.log2,
  root:(x,n)=>x<0&&n%2===1?-Math.pow(-x,1/n):Math.pow(x,1/n),
  sign:Math.sign, floor:Math.floor, ceil:Math.ceil, round:(x,n)=>{ const p=Math.pow(10,n||0); return Math.round(x*p)/p; }, int:Math.trunc, frac:x=>x-Math.trunc(x),
  min:function(){ return Math.min.apply(null,arguments); }, max:function(){ return Math.max.apply(null,arguments); }, mod:(a,b)=>a-b*Math.floor(a/b),
  factorial:x=>{ if(x<0||!Number.isInteger(x)) return NaN; let r=1; for(let i=2;i<=x;i++) r*=i; return r; }
});
/* ----- hàm tính đúng ----- */
const f1=fn=>a=>{ if(a.length!==1) throw uerr('Hàm này nhận đúng một đối số.'); if(isL(a[0])) return a[0].map(x=>f1(fn)([x])); return fn(toF(a[0])); };
['sinh','cosh','tanh','ln','exp','cbrt','log10','log2'].forEach(k=>{ FNI[k]=f1(FNF[k]); });
/* giá trị lượng giác đặc biệt, tính đúng */
function exactTrig(name,x){
  const r=x/Math.PI, t=Math.round(r*12); if(Math.abs(r*12-t)>1e-9||Math.abs(t)>1e6||(t%2!==0&&t%3!==0)) return undefined;
  const sinK=kk=>{ kk=((kk%24)+24)%24; let sg=1; if(kk>12){ kk=24-kk; sg=-1; } if(kk>6) kk=12-kk; return [sg,kk]; };
  const sv=(sg,kk)=>{ if(kk===0) return Q0; if(kk===2) return qm(sg,2); if(kk===6) return qm(sg); const m=kk===3?2n:3n; return {ast:surdAST(Q0,qm(sg,2),m),f:sg*Math.sqrt(Number(m))/2}; };
  if(name==='sin'){ const z=sinK(t); return sv(z[0],z[1]); }
  if(name==='cos'){ const z=sinK(t+6); return sv(z[0],z[1]); }
  const k=((t%12)+12)%12, kk=name==='tan'?k:((6-k)%12+12)%12, r3=sg=>({ast:surdAST(Q0,qm(sg),3n),f:sg*Math.sqrt(3)}), r33=sg=>({ast:surdAST(Q0,qm(sg,3),3n),f:sg*Math.sqrt(3)/3});
  return kk===0?Q0:kk===2?r33(1):kk===3?Q1:kk===4?r3(1):kk===6?NaN:kk===8?r3(-1):kk===9?QM1:r33(-1);
}
function exactArc(name,v){
  const tab=[[0,0],[0.5,2],[Math.SQRT2/2,3],[Math.sqrt(3)/2,4],[1,6]]; let k=null;
  if(name==='atan'){ const tt=[[0,0],[Math.sqrt(3)/3,2],[1,3],[Math.sqrt(3),4]]; const h=tt.find(z=>Math.abs(Math.abs(v)-z[0])<1e-12); if(!h) return undefined; k=(v<0?-1:1)*h[1]; }
  else { const h=tab.find(z=>Math.abs(Math.abs(v)-z[0])<1e-12); if(!h) return undefined; k=(v<0?-1:1)*h[1]; if(name==='acos') k=6-k; }
  if(angDeg) return qm(k*15); if(k===0) return Q0; const q=qm(k,12), an=babs(q.n), top=an===1n?Nv('pi'):Nb('*',Ni(an),Nv('pi')), ast=q.d===1n?top:Nb('/',top,Ni(q.d));
  return {ast:q.n<0n?Ng(ast):ast,f:k*Math.PI/12};
}
['sin','cos','tan','cot'].forEach(k=>{ FNI[k]=a=>{ if(a.length!==1) throw uerr('Hàm này nhận đúng một đối số.'); if(isL(a[0])) return a[0].map(x=>FNI[k]([x])); const x=rad(toF(a[0])), e=exactTrig(k,x); return e!==undefined?e:FNF[k](toF(a[0])); }; });
['asin','acos','atan'].forEach(k=>{ FNI[k]=a=>{ if(a.length!==1) throw uerr('Hàm này nhận đúng một đối số.'); if(isL(a[0])) return a[0].map(x=>FNI[k]([x])); const e=exactArc(k,toF(a[0])); return e!==undefined?e:FNF[k](toF(a[0])); }; });
Object.assign(FNI,{
  sqrt:a=>isL(a[0])?a[0].map(sqrtV):sqrtV(a[0]),
  log:a=>{ if(a.length===2){ if(isQ(a[0])&&isQ(a[1])&&qint(a[0])&&a[0].n>1n&&a[1].n>0n){ let k=0n, v=a[1]; const b=a[0]; while(qcmp(v,Q1)>0&&k<400n){ v=qdiv(v,b); k++; } while(qcmp(v,Q1)<0&&k>-400n){ v=qmul(v,b); k--; } if(v.n===1n&&v.d===1n) return qm(k); } return Math.log(toF(a[1]))/Math.log(toF(a[0])); } if(isQ(a[0])&&a[0].n>0n){ let k=0n, v=a[0]; const b=qm(10); while(qcmp(v,Q1)>0&&k<400n){ v=qdiv(v,b); k++; } while(qcmp(v,Q1)<0&&k>-400n){ v=qmul(v,b); k--; } if(v.n===1n&&v.d===1n) return qm(k); } return Math.log10(toF(a[0])); },
  root:a=>{ if(isQ(a[0])&&isQ(a[1])&&qint(a[1])&&a[1].n>0n){ const r=qroot(a[0],a[1].n); if(r) return r; } return FNF.root(toF(a[0]),toF(a[1])); },
  abs:a=>isL(a[0])?a[0].map(x=>FNI.abs([x])):isQ(a[0])?qabs(a[0]):Math.abs(toF(a[0])),
  sign:a=>qm(Math.sign(toF(a[0]))),
  floor:a=>isQ(a[0])?qm(a[0].n>=0n||qint(a[0])?a[0].n/a[0].d:a[0].n/a[0].d-1n):Math.floor(toF(a[0])),
  ceil:a=>isQ(a[0])?qneg(FNI.floor([qneg(a[0])])):Math.ceil(toF(a[0])),
  int:a=>isQ(a[0])?qm(a[0].n/a[0].d):Math.trunc(toF(a[0])),
  frac:a=>isQ(a[0])?qsub(a[0],qm(a[0].n/a[0].d)):toF(a[0])-Math.trunc(toF(a[0])),
  round:a=>{ const n=a.length>1?Number(toI(a[1])):0; if(isL(a[0])) return a[0].map(x=>FNI.round([x,qm(n)])); if(isQ(a[0])&&n>=0&&n<=30){ const p=10n**BigInt(n), x=a[0], t=x.n*p*2n+x.d*(x.n<0n?-1n:1n), q=qm(t/(2n*x.d),p); return n===0?q:qnum(q); } return FNF.round(toF(a[0]),n); },
  sround:a=>{ const x=toF(a[0]), n=a.length>1?Number(toI(a[1])):10; return Number(x.toPrecision(Math.max(1,Math.min(15,n)))); },
  factorial:a=>qm(factBig(toI(a[0]))),
  ncr:a=>{ const n=toI(a[0]), k=toI(a[1]); if(n<0n||k<0n) throw uerr('Tổ hợp chỉ tính cho số tự nhiên.'); if(n>100000n) throw uerr('Số quá lớn.'); return qm(ncrB(n,k)); },
  npr:a=>{ const n=toI(a[0]), k=toI(a[1]); if(n<0n||k<0n||k>n) return Q0; if(n>3000n) throw uerr('Số quá lớn.'); let r=1n; for(let i=0n;i<k;i++) r*=n-i; return qm(r); },
  gcd:a=>{ const l=flat(a).map(toI); if(!l.length) throw uerr('Cần ít nhất một số.'); return qm(l.reduce((g,x)=>bgcd(g,x),0n)); },
  lcm:a=>{ const l=flat(a).map(toI); return qm(l.reduce((m,x)=>x===0n?0n:babs(m*x)/bgcd(m,x),1n)); },
  mod:a=>{ if(isQ(a[0])&&isQ(a[1])){ if(a[1].n===0n) throw uerr('Phép chia cho 0.'); const q=FNI.floor([qdiv(a[0],a[1])]); return qsub(a[0],qmul(q,a[1])); } return FNF.mod(toF(a[0]),toF(a[1])); },
  div:a=>FNI.floor([vdiv(a[0],a[1])]),
  modexp:a=>qm(modpow(toI(a[0]),toI(a[1]),toI(a[2]))),
  extendedgcd:a=>{ let x0=1n,y0=0n,x1=0n,y1=1n, r0=toI(a[0]), r1=toI(a[1]); while(r1!==0n){ const q=r0/r1; [r0,r1]=[r1,r0-q*r1]; [x0,x1]=[x1,x0-q*x1]; [y0,y1]=[y1,y0-q*y1]; } if(r0<0n){ r0=-r0; x0=-x0; y0=-y0; } return [qm(r0),qm(x0),qm(y0)]; },
  isprime:a=>isL(a[0])?a[0].map(x=>isPrimeB(toI(x))):isPrimeB(toI(a[0])),
  nextprime:a=>{ let n=toI(FNI.floor([a[0]]))+1n; if(n<2n) n=2n; while(!isPrimeB(n)) n++; return qm(n); },
  prevprime:a=>{ let n=toI(FNI.ceil([a[0]]))-1n; while(n>=2n&&!isPrimeB(n)) n--; if(n<2n) throw uerr('Không có số nguyên tố nào nhỏ hơn.'); return qm(n); },
  primefactors:a=>{ const n=toI(a[0]); if(babs(n)<2n) return qm(n); const r=symV(factAST(n),qnum(qm(n))); r.na=true; return r; },
  factors:a=>factorB(toI(a[0])).map(z=>[qm(z[0]),qm(z[1])]),
  divisors:a=>{ const d=divisorsBig(toI(a[0]),20000); if(!d) throw uerr('Số có quá nhiều ước hoặc quá lớn.'); return d.map(x=>qm(x)); },
  divisorcount:a=>qm(factorB(toI(a[0])).reduce((s,z)=>s*(z[1]+1),1)),
  divisorssum:a=>{ const d=divisorsBig(toI(a[0]),20000); if(!d) throw uerr('Số quá lớn.'); return qm(d.reduce((s,x)=>s+x,0n)); },
  tofrac:a=>{ if(isL(a[0])) return a[0].map(x=>FNI.tofrac([x])); if(isQ(a[0])) return a[0]; const q=qfromFloat(toF(a[0]),1e7); if(!q) throw uerr('Không đổi được số này thành phân số đơn giản.'); return q; },
  propfrac:a=>{ const q=toQ(FNI.tofrac([a[0]])); if(qint(q)||babs(q.n)<q.d) return q; const ip=babs(q.n)/q.d, fr=qm(babs(q.n)%q.d,q.d); return symV({t:'ml',h:mrow(q.n<0n?mo('−'):'',mn(ip.toString()),mfrac(mn(fr.n.toString()),mn(fr.d.toString()))),p:2.5},qnum(q)); },
  todec:a=>toF(a[0]),
  todeg:a=>toF(a[0])*180/Math.PI, torad:a=>toF(a[0])*Math.PI/180,
  dms:a=>vadd(vadd(toQ(a[0]),qdiv(toQ(a[1]||Q0),qm(60))),qdiv(toQ(a[2]||Q0),qm(3600))),
  todms:a=>{ const x=toF(a[0]), s=x<0?-1:1; let t=Math.abs(x), d=Math.floor(t+1e-12); t=(t-d)*60; let m=Math.floor(t+1e-9); let sec=Number(((t-m)*60).toFixed(2)); if(sec>=60){ sec=0; m++; } if(m>=60){ m=0; d++; } return symV({t:'ml',h:mrow(s<0?mo('−'):'',mn(d),mo('°'),mn(m),mo('′'),mn(String(sec).replace('.',',')),mo('″'))},x); },
  min:a=>sortV(flat(a))[0], max:a=>{ const s=sortV(flat(a)); if(!s.length) throw uerr('Danh sách rỗng.'); return s[s.length-1]; },
  mean:a=>{ const l=needList(flat(a)); return allQ(l)?qdiv(qsum(l),qm(l.length)):fsum(l)/l.length; },
  median:a=>medianV(sortV(needList(flat(a)))),
  mode:a=>{ const l=needList(flat(a)), c=new Map(); l.forEach(x=>{ const k=String(toF(x)); c.set(k,(c.get(k)||{v:x,n:0})); c.get(k).n++; }); const mx=Math.max.apply(null,Array.from(c.values()).map(z=>z.n)); const r=Array.from(c.values()).filter(z=>z.n===mx).map(z=>z.v); return r.length===1?r[0]:sortV(r); },
  variance:a=>varP(flat(a),false), svariance:a=>varP(flat(a),true),
  stdev:a=>sqrtV(varP(flat(a),false)), sstdev:a=>sqrtV(varP(flat(a),true)),
  range:a=>{ const s=sortV(needList(flat(a))); return vadd(s[s.length-1],s[0],true); },
  q1:a=>{ const s=sortV(needList(flat(a),2)); return medianV(s.slice(0,Math.floor(s.length/2))); },
  q3:a=>{ const s=sortV(needList(flat(a),2)); return medianV(s.slice(s.length-Math.floor(s.length/2))); },
  percentile:a=>{ const s=sortV(needList(a[0])), p=toF(a[1]); if(!(p>=0&&p<=100)) throw uerr('Phần trăm phải từ 0 đến 100.'); const pos=p/100*(s.length-1), i=Math.floor(pos), fr=pos-i; return i+1<s.length?toF(s[i])+(toF(s[i+1])-toF(s[i]))*fr:s[i]; },
  covariance:a=>{ const X=needList(a[0]).map(toF), Y=needList(a[1]).map(toF); if(X.length!==Y.length) throw uerr('Hai danh sách phải cùng độ dài.'); const n=X.length, mx=X.reduce((p,c)=>p+c,0)/n, my=Y.reduce((p,c)=>p+c,0)/n; return X.reduce((s,x,i)=>s+(x-mx)*(Y[i]-my),0)/n; },
  correlation:a=>{ const c=FNI.covariance(a); return c/Math.sqrt(toF(varP(a[0],false))*toF(varP(a[1],false))); },
  fitline:a=>{ const X=needList(a[0],2).map(toF), Y=needList(a[1],2).map(toF); if(X.length!==Y.length) throw uerr('Hai danh sách phải cùng độ dài.'); const r=linFit(X,Y); return symV(eqAST(Nv('y'),canon(Nb('+',Nb('*',valAST(r[0]),Nv('x')),valAST(r[1])))),r[0]); },
  fitpoly:a=>{ const c=fitPoly(a[0],a[1],a[2]); return symV(eqAST(Nv('y'),uniAST(c,'x')),qnum(c[c.length-1])); },
  fitexp:a=>{ const X=needList(a[0],2).map(toF), Y=needList(a[1],2).map(toF); if(Y.some(y=>y<=0)) throw uerr('Các giá trị y phải dương.'); const r=linFit(X,Y.map(Math.log)); return symV(eqAST(Nv('y'),Nb('*',valAST(Math.exp(r[1])),Nb('^',Nv('e'),Nb('*',valAST(r[0]),Nv('x'))))),r[0]); },
  fitlog:a=>{ const X=needList(a[0],2).map(toF), Y=needList(a[1],2).map(toF); if(X.some(x=>x<=0)) throw uerr('Các giá trị x phải dương.'); const r=linFit(X.map(Math.log),Y); return symV(eqAST(Nv('y'),simp(Nb('+',valAST(r[1]),Nb('*',valAST(r[0]),Nc('ln',[Nv('x')]))))),r[0]); },
  fitpow:a=>{ const X=needList(a[0],2).map(toF), Y=needList(a[1],2).map(toF); if(X.some(x=>x<=0)||Y.some(y=>y<=0)) throw uerr('Các giá trị x, y phải dương.'); const r=linFit(X.map(Math.log),Y.map(Math.log)); return symV(eqAST(Nv('y'),Nb('*',valAST(Math.exp(r[1])),Nb('^',Nv('x'),valAST(r[0])))),r[0]); },
  sort:a=>sortV(needList(flat(a))), sortd:a=>sortV(needList(flat(a))).reverse(), reverse:a=>needList(a[0]).slice().reverse(),
  dim:a=>{ const v=needList(a[0]); return isMat(v)?[qm(v.length),qm(v[0].length)]:qm(v.length); },
  cuml:a=>{ let s=Q0; return needList(a[0]).map(x=>{ s=vadd(s,x); return s; }); },
  deltalist:a=>{ const l=needList(a[0],2); return l.slice(1).map((x,i)=>vadd(x,l[i],true)); },
  percent:a=>{ const l=needList(a[0]), t=l.reduce((s,x)=>vadd(s,x),Q0); return l.map(x=>vmul(vdiv(x,t),qm(100))); },
  augment:a=>{ const x=needList(a[0]), y=needList(a[1]); if(isMat(x)&&isMat(y)){ if(x.length!==y.length) throw uerr('Hai ma trận phải cùng số hàng.'); return x.map((r,i)=>r.concat(y[i])); } return x.concat(y); },
  sublist:a=>{ const l=needList(a[0]), s=a[1]?Number(toI(a[1])):1, e=a[2]?Number(toI(a[2])):l.length; return l.slice(s-1,e); },
  first:a=>{ const l=needList(a[0]); return a[1]?l.slice(0,Number(toI(a[1]))):l[0]; },
  last:a=>{ const l=needList(a[0]); return a[1]?l.slice(-Number(toI(a[1]))):l[l.length-1]; },
  element:a=>{ let v=needList(a[0]); for(let i=1;i<a.length;i++){ const k=Number(toI(a[i])); if(!isL(v)||k<1||k>v.length) throw uerr('Chỉ số nằm ngoài danh sách.'); v=v[k-1]; } return v; },
  unique:a=>{ const seen=new Set(); return needList(a[0]).filter(x=>{ const k=String(toF(x)); if(seen.has(k)) return false; seen.add(k); return true; }); },
  rotate:a=>{ const l=needList(a[0]), n=l.length, k=((a[1]?Number(toI(a[1])):-1)%n+n)%n; return l.slice(n-k).concat(l.slice(0,n-k)); },
  fill:a=>{ const n=Number(toI(a[1])); if(n<1||n>1000) throw uerr('Số phần tử không hợp lệ.'); if(a[2]){ const c=Number(toI(a[2])); return Array.from({length:n},()=>Array.from({length:c},()=>a[0])); } return Array.from({length:n},()=>a[0]); },
  listtomat:a=>{ const ls=a.map(x=>needList(x)); if(ls.some(l=>l.length!==ls[0].length)) throw uerr('Các danh sách phải cùng độ dài.'); return ls[0].map((_,i)=>ls.map(l=>l[i])); },
  mattolist:a=>{ const m=needMat(a[0]), c=Number(toI(a[1])); if(c<1||c>m[0].length) throw uerr('Số cột không hợp lệ.'); return m.map(r=>r[c-1]); },
  polyeval:a=>{ const c=needList(a[0]).map(toQ).reverse(); if(a.length<2) return symV(uniAST(c,'x'),0); return isQ(a[1])?ueval(c,a[1]):uevalF(c,toF(a[1])); },
  rand:a=>Math.random(),
  randint:a=>{ const lo=toI(a[0]), hi=toI(a[1]); if(hi<lo) throw uerr('Cận trên phải không nhỏ hơn cận dưới.'); return qm(lo+BigInt(Math.floor(Math.random()*Number(hi-lo+1n)))); },
  randlist:a=>{ const n=Number(toI(a[0])); if(n<1||n>1000) throw uerr('Số phần tử không hợp lệ.'); return Array.from({length:n},()=>a.length>=3?FNI.randint([a[1],a[2]]):Math.random()); },
  randnorm:a=>{ const u=Math.random()||1e-12, v=Math.random(); return toF(a[0]||Q0)+toF(a[1]||Q1)*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); },
  shuffle:a=>{ const l=needList(a[0]).slice(); for(let i=l.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [l[i],l[j]]=[l[j],l[i]]; } return l; },
  randomelement:a=>{ const l=needList(a[0]); return l[Math.floor(Math.random()*l.length)]; },
  det:a=>{ const M=needMat(a[0]); if(M.length!==M[0].length) throw uerr('Định thức chỉ tính cho ma trận vuông.'); return rrefQ(M).det; },
  inv:a=>matInv(a[0]),
  trn:a=>{ const M=needList(a[0]); if(!isMat(M)) return M.map(x=>[x]); return M[0].map((_,j)=>M.map(r=>r[j])); },
  rref:a=>rrefQ(needMat(a[0])).A, ref:a=>rrefQ(needMat(a[0]),true).A, rank:a=>qm(rrefQ(needMat(a[0])).rank),
  ident:a=>{ const n=Number(toI(a[0])); if(n<1||n>12) throw uerr('Cỡ ma trận phải từ 1 đến 12.'); return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?Q1:Q0)); },
  rowdim:a=>qm(needMat(a[0]).length), coldim:a=>qm(needMat(a[0])[0].length),
  diag:a=>{ const M=needMat(a[0]); return M.slice(0,Math.min(M.length,M[0].length)).map((r,i)=>r[i]); },
  trace:a=>{ const M=needMat(a[0]); return qsum(M.slice(0,Math.min(M.length,M[0].length)).map((r,i)=>r[i])); },
  submat:a=>{ const M=needMat(a[0]), r1=a[1]?Number(toI(a[1])):1, c1=a[2]?Number(toI(a[2])):1, r2=a[3]?Number(toI(a[3])):M.length, c2=a[4]?Number(toI(a[4])):M[0].length; const r=M.slice(r1-1,r2).map(x=>x.slice(c1-1,c2)); if(!r.length||!r[0].length) throw uerr('Vùng trích nằm ngoài ma trận.'); return r; },
  swap:a=>{ const M=needMat(a[0]), i=Number(toI(a[1]))-1, j=Number(toI(a[2]))-1; if(!M[i]||!M[j]) throw uerr('Số hàng không hợp lệ.'); const t=M[i]; M[i]=M[j]; M[j]=t; return M; },
  mrow:a=>{ const M=needMat(a[1]), i=Number(toI(a[2]))-1; if(!M[i]) throw uerr('Số hàng không hợp lệ.'); M[i]=M[i].map(x=>qmul(toQ(a[0]),x)); return M; },
  mrowadd:a=>{ const M=needMat(a[1]), i=Number(toI(a[2]))-1, j=Number(toI(a[3]))-1; if(!M[i]||!M[j]) throw uerr('Số hàng không hợp lệ.'); M[j]=M[j].map((x,k)=>qadd(x,qmul(toQ(a[0]),M[i][k]))); return M; },
  rowadd:a=>{ const M=needMat(a[0]), i=Number(toI(a[1]))-1, j=Number(toI(a[2]))-1; if(!M[i]||!M[j]) throw uerr('Số hàng không hợp lệ.'); M[j]=M[j].map((x,k)=>qadd(x,M[i][k])); return M; },
  dot:a=>dotV(a[0],a[1]),
  cross:a=>{ const u=vecOf(a[0]), w=vecOf(a[1]); if(u.length!==3||w.length!==3) throw uerr('Tích có hướng chỉ tính cho vectơ ba chiều.'); const m=(p,q)=>vmul(p,q), s=(p,q)=>vadd(p,q,true); return asVec([s(m(u[1],w[2]),m(u[2],w[1])),s(m(u[2],w[0]),m(u[0],w[2])),s(m(u[0],w[1]),m(u[1],w[0]))]); },
  norm:a=>{ const v=needList(a[0]); return sqrtV(isMat(v)?v.reduce((s,r)=>vadd(s,dotV(r,r)),Q0):dotV(v,v)); },
  unitv:a=>{ const v=vecOf(a[0]), n=toF(sqrtV(dotV(v,v))); if(!n) throw uerr('Vectơ không có vectơ đơn vị.'); const dd=dotV(v,v), r=isQ(dd)?qroot(dd,2n):null; return asVec(v.map(x=>r?vdiv(x,r):toF(x)/n)); },
  angle:a=>{ const u=vecOf(a[0]), w=vecOf(a[1]), d=Math.max(-1,Math.min(1,toF(dotV(u,w))/Math.sqrt(toF(dotV(u,u))*toF(dotV(w,w))))), e=exactArc('acos',d); return e!==undefined?e:unrad(Math.acos(d)); },
  perpvector:a=>{ const v=vecOf(a[0]); if(v.length!==2) throw uerr('Chỉ áp dụng cho vectơ hai chiều.'); return asVec([vmul(QM1,v[1]),v[0]]); },
  topol:a=>{ const v=vecOf(a[0]); if(v.length!==2) throw uerr('Cần vectơ hai chiều.'); return asVec([sqrtV(dotV(v,v)),unrad(Math.atan2(toF(v[1]),toF(v[0])))]); },
  torect:a=>{ const v=vecOf(a[0]); if(v.length!==2) throw uerr('Cần cặp (r, góc).'); const r=toF(v[0]), t=rad(toF(v[1])); return asVec([r*Math.cos(t),r*Math.sin(t)]); },
  distance:a=>{ const d=vadd(vecOf(a[0]),vecOf(a[1]),true); return sqrtV(dotV(d,d)); },
  midpoint:a=>asVec(vdiv(vadd(vecOf(a[0]),vecOf(a[1])),qm(2))),
  line:a=>{ const A=vecOf(a[0]).map(toQ), B=vecOf(a[1]).map(toQ); if(A.length!==2||B.length!==2) throw uerr('Cần hai điểm trong mặt phẳng, ví dụ line((1, 2), (3, 5)).'); let ca=qsub(B[1],A[1]), cb=qsub(A[0],B[0]), cc=qneg(qadd(qmul(ca,A[0]),qmul(cb,A[1]))); if(ca.n===0n&&cb.n===0n) throw uerr('Hai điểm trùng nhau.');
    const L=[ca,cb,cc].reduce((l,q)=>l*q.d/bgcd(l,q.d),1n); let ia=[ca,cb,cc].map(q=>q.n*(L/q.d)); const g=ia.reduce((x,y)=>bgcd(x,y),0n)||1n; ia=ia.map(x=>x/g); if(ia[0]<0n||(ia[0]===0n&&ia[1]<0n)) ia=ia.map(x=>-x);
    const m=new Map(); if(ia[0]) m.set('x',{c:qm(ia[0]),e:{x:1}}); if(ia[1]) m.set('y',{c:qm(ia[1]),e:{y:1}}); if(ia[2]) m.set('',{c:qm(ia[2]),e:{}}); return symV(eqAST(polyAST(m),Ni(0)),0); },
  normpdf:a=>{ const s=toF(a[1]||Q1), m=toF(a[2]||Q0), z=(toF(a[0])-m)/s; return Math.exp(-z*z/2)/(s*Math.sqrt(2*Math.PI)); },
  normcdf:a=>{ const s=toF(a[2]||Q1), m=toF(a[3]||Q0); return phi((toF(a[1])-m)/s)-phi((toF(a[0])-m)/s); },
  invnormcdf:a=>toF(a[2]||Q0)+toF(a[1]||Q1)*invPhi(toF(a[0])),
  normal:a=>phi((toF(a[2])-toF(a[0]))/toF(a[1])),
  inversenormal:a=>toF(a[0])+toF(a[1])*invPhi(toF(a[2])),
  binomialpdf:a=>binomPdf(a[0],a[1],a[2]),
  binomialcdf:a=>rangeSum(a[0],a[1],k=>binomPdf(k,a[2],a[3])),
  binomialdist:a=>a[3]===true||(a[3]!==undefined&&a[3]!==false&&toF(a[3])!==0)?rangeSum(Q0,a[2],k=>binomPdf(k,a[0],a[1])):binomPdf(a[2],a[0],a[1]),
  poissonpdf:a=>poisPdf(a[0],a[1]), poissoncdf:a=>rangeSum(a[0],a[1],k=>poisPdf(k,a[2])),
  poisson:a=>a[2]===true?rangeSum(Q0,a[1],k=>poisPdf(k,a[0])):poisPdf(a[1],a[0]),
  geopdf:a=>{ const k=toI(a[0]); if(k<1n) return Q0; return isQ(a[1])?qmul(a[1],qpow(qsub(Q1,a[1]),k-1n)):toF(a[1])*Math.pow(1-toF(a[1]),Number(k)-1); },
  geocdf:a=>rangeSum(a[0],a[1],k=>FNI.geopdf([k,a[2]])),
  hypergeopdf:a=>hyperPdf(a[0],a[1],a[2],a[3]), hypergeocdf:a=>rangeSum(a[0],a[1],k=>hyperPdf(k,a[2],a[3],a[4])),
  exponential:a=>{ const x=toF(a[1]); return x<0?0:1-Math.exp(-toF(a[0])*x); },
  judge:a=>!!a[0]
});
/* ----- hàm có biến chạy ----- */
function bindVar(a,i){ if(!a[i]||a[i].t!=='v') throw uerr('Đối số thứ '+(i+1)+' phải là tên biến.'); return a[i].n; }
function numFn(body,v,env){ const fv=freeVars(body); fv.delete(v); const names=[v], vals=[0]; fv.forEach(n=>{ if(!Object.prototype.hasOwnProperty.call(env,n)){ const e=new Error('Biến '+n+' chưa có giá trị.'); e.free=n; throw e; } names.push(n); vals.push(toF(env[n])); }); const f=compileF(body,names); return x=>{ vals[0]=x; const y=f(vals); return typeof y==='number'&&isFinite(y)?y:NaN; }; }
Object.assign(LAZY,{
  sum:(a,env)=>{ if(a.length!==4) return ev({t:'c',n:'sumlist',a:a},env); const k=bindVar(a,1), lo=toI(ev(a[2],env)), hi=toI(ev(a[3],env)); if(hi-lo>200000n) throw uerr('Số số hạng quá lớn.'); let s=Q0; const e2=Object.assign({},env); for(let i=lo;i<=hi;i++){ e2[k]=qm(i); s=vadd(s,ev(a[0],e2)); } return s; },
  product:(a,env)=>{ if(a.length!==4) return ev({t:'c',n:'prodlist',a:a},env); const k=bindVar(a,1), lo=toI(ev(a[2],env)), hi=toI(ev(a[3],env)); if(hi-lo>20000n) throw uerr('Số thừa số quá lớn.'); let s=Q1; const e2=Object.assign({},env); for(let i=lo;i<=hi;i++){ e2[k]=qm(i); s=vmul(s,ev(a[0],e2)); } return s; },
  seq:(a,env)=>{ if(a.length<4) throw uerr('Cú pháp: seq(biểu thức, biến, đầu, cuối[, bước])'); const k=bindVar(a,1), lo=ev(a[2],env), hi=ev(a[3],env), st=a[4]?ev(a[4],env):Q1; if(toF(st)<=0) throw uerr('Bước phải dương.'); const out=[], e2=Object.assign({},env); let x=lo; for(let n=0;toF(x)<=toF(hi)+1e-12;n++){ if(n>5000) throw uerr('Danh sách quá dài.'); e2[k]=x; out.push(ev(a[0],e2)); x=vadd(x,st); } return out; },
  nint:(a,env)=>{ if(a.length!==4) throw uerr('Cú pháp: nInt(f, biến, a, b)'); const f=numFn(a[0],bindVar(a,1),env), lo=toF(ev(a[2],env)), hi=toF(ev(a[3],env)), r=simpson(f,lo,hi); if(!isFinite(r)) throw uerr('Hàm số không xác định trên đoạn lấy tích phân.'); return cleanF(r); },
  nderiv:(a,env)=>{ if(a.length!==3) throw uerr('Cú pháp: nDeriv(f, biến, giá trị)'); const f=numFn(a[0],bindVar(a,1),env); return cleanF(Number(nd1(f,toF(ev(a[2],env))).toPrecision(8))); },
  nsolve:(a,env)=>{ const eq=a[0], g=eq.t==='r'?Nb('-',eq.l,eq.r):eq, v=a[1]?bindVar(a,1):'x', f=numFn(g,v,env);
    if(a[2]){ let x=toF(ev(a[2],env)); for(let i=0;i<80;i++){ const y=f(x), d=nd1(f,x); if(!isFinite(y)||!isFinite(d)||d===0) break; const nx=x-y/d; if(Math.abs(nx-x)<1e-13*Math.max(1,Math.abs(x))){ x=nx; break; } x=nx; } if(!(Math.abs(f(x))<1e-7)) throw uerr('Không hội tụ từ giá trị ban đầu này.'); return cleanF(x); }
    const r=roots(f,-50,50); if(!r.length) throw uerr('Không tìm thấy nghiệm trong đoạn [−50 ; 50].'); return r.length===1?cleanF(r[0]):r.map(cleanF); },
  fmin:(a,env)=>extremeNum(a,env,false), fmax:(a,env)=>extremeNum(a,env,true),
  subst:(a,env)=>{ if(a.length<3||a.length%2===0) throw uerr('Cú pháp: subst(biểu thức, biến, giá trị)'); const e2=Object.assign({},env); for(let i=1;i<a.length;i+=2) e2[bindVar(a,i)]=ev(a[i+1],env); return ev(a[0],e2); },
  approx:(a,env)=>{ const v=ev(a[0],env); const fz=x=>isL(x)?x.map(fz):cleanF(toF(x)); return fz(v); },
  piecewise:(a,env)=>{ for(let i=0;i+1<a.length;i+=2){ if(ev(a[i+1],env)===true) return ev(a[i],env); } if(a.length%2) return ev(a[a.length-1],env); return NaN; }
});
FNI.sumlist=a=>{ const l=needList(flat(a)); return l.reduce((s,x)=>vadd(s,x),Q0); };
FNI.prodlist=a=>{ const l=needList(flat(a)); return l.reduce((s,x)=>vmul(s,x),Q1); };
function extremeNum(a,env,isMax){ const v=a[1]?bindVar(a,1):'x', f=numFn(a[0],v,env), lo=a[2]?toF(ev(a[2],env)):-10, hi=a[3]?toF(ev(a[3],env)):10; if(!(hi>lo)) throw uerr('Khoảng tìm kiếm không hợp lệ.');
  const st=study(f,lo,hi), p=isMax?st.hi:st.lo; if(!p) throw uerr('Hàm số không bị chặn trên khoảng này nên không có giá trị '+(isMax?'lớn nhất.':'nhỏ nhất.')); return asVec([cleanF(Number(p.x.toPrecision(9))),cleanF(Number(p.y.toPrecision(9)))]); }
['sumlist','prodlist'].forEach(k=>FNAMES.add(k));

/* ----- danh mục lệnh ----- */
const G1='Đại số', G2='Phương trình', G3='Giải tích', G4='Số học', G5='Hàm số sơ cấp', G6='Thống kê', G7='Xác suất', G8='Danh sách', G9='Ma trận', G10='Vectơ và tọa độ', G11='Định nghĩa';
R(G1,'simplify','simplify(biểu thức)','Rút gọn','simplify((x^2-1)/(x-1))','Simplify');
R(G1,'expand','expand(biểu thức)','Khai triển','expand((x+2)^3)','Expand');
R(G1,'factor','factor(biểu thức)','Phân tích thành nhân tử (với số nguyên: ra thừa số nguyên tố)','factor(x^3-6x^2+11x-6)','Factor,IFactor');
R(G1,'rFactor','rFactor(đa thức)','Phân tích đến nghiệm thực, kể cả nghiệm chứa căn','rFactor(x^2-2x-1)');
R(G1,'collect','collect(biểu thức)','Thu gọn và sắp xếp đa thức theo lũy thừa giảm dần','collect(3x+x^2-x+5)','Polynomial');
R(G1,'combine','combine(biểu thức)','Quy đồng mẫu thành một phân thức','combine(1/x+1/(x+1))','CommonDenominator');
R(G1,'partfrac','partfrac(phân thức)','Tách thành các phân thức đơn giản','partfrac(1/(x^2-1))','PartialFractions');
R(G1,'division','division(đa thức chia, đa thức bị chia)','Chia đa thức: thương và dư','division(x^3-2x+1, x-2)','Division');
R(G1,'completeSquare','completeSquare(tam thức)','Viết tam thức bậc hai dưới dạng bình phương','completeSquare(x^2-6x+2)','CompleteSquare');
R(G1,'coefficients','coefficients(đa thức)','Danh sách hệ số, từ bậc cao xuống thấp','coefficients(2x^3-x+5)','Coefficients');
R(G1,'degree','degree(đa thức)','Bậc của đa thức','degree(2x^3-x+5)','Degree');
R(G1,'numerator','numerator(phân thức)','Tử thức','numerator((x+1)/(x-2))','Numerator');
R(G1,'denominator','denominator(phân thức)','Mẫu thức','denominator((x+1)/(x-2))','Denominator');
R(G1,'subst','subst(biểu thức, biến, giá trị)','Thay giá trị vào biểu thức','subst(x^2+1, x, 3)','Substitute');
R(G1,'approx','approx(biểu thức)','Giá trị gần đúng dạng thập phân','approx(sqrt(2)+pi)','Numeric,todec');
R(G1,'toFrac','toFrac(số)','Đổi số thập phân thành phân số','toFrac(0.375)','Rationalize,FractionText');
R(G1,'propFrac','propFrac(phân số)','Đổi phân số thành hỗn số','propFrac(17/5)','MixedNumber');
R(G2,'solve','solve(phương trình, biến)','Giải phương trình (đa thức: nghiệm chính xác)','solve(2x^2+3x-4=0, x)','Solve,Solutions,SolveCubic,SolveQuartic');
R(G2,'solve','solve(pt1, pt2, ...)','Giải hệ phương trình','solve(x+y=5, x-y=1)');
R(G2,'solve','solve(bất phương trình)','Giải bất phương trình','solve(x^2-5x+6<=0)');
R(G2,'nSolve','nSolve(phương trình, biến[, giá trị đầu])','Giải gần đúng bằng phương pháp số','nSolve(cos(x)=x, x)','NSolve,NSolutions');
R(G2,'zeros','zeros(biểu thức)','Nghiệm của biểu thức (giao với trục hoành)','zeros(x^3-3x+1)','RootList,roots');
R(G2,'intersect','intersect(f, g)','Giao điểm của hai đồ thị','intersect(x^2, x+2)','Intersect');
R(G2,'getLeft','getLeft(phương trình)','Vế trái','getLeft(2x+1=5)','LeftSide');
R(G2,'getRight','getRight(phương trình)','Vế phải','getRight(2x+1=5)','RightSide');
R(G2,'rewrite','rewrite(phương trình)','Chuyển tất cả sang vế trái','rewrite(x^2=3x-2)');
R(G2,'exchange','exchange(phương trình)','Đổi chỗ hai vế','exchange(3=x+1)');
R(G3,'diff','diff(f, biến[, cấp])','Đạo hàm, đạo hàm cấp cao','diff(x^2*sin(x), x)','Derivative');
R(G3,'impDiff','impDiff(phương trình, x, y)','Đạo hàm của hàm ẩn y theo x','impDiff(x^2+y^2=25, x, y)','ImplicitDerivative');
R(G3,'integral','integral(f, biến)','Nguyên hàm','integral(3x^2+cos(x), x)','Integral,integrate,IntegralSymbolic');
R(G3,'integral','integral(f, biến, a, b)','Tích phân từ a đến b','integral(x^2, x, 0, 3)');
R(G3,'nInt','nInt(f, biến, a, b)','Tích phân tính bằng phương pháp số','nInt(e^(-x^2), x, 0, 1)','NIntegral');
R(G3,'integralBetween','integralBetween(f, g, a, b)','Tích phân của f − g từ a đến b','integralBetween(x+2, x^2, -1, 2)','IntegralBetween');
R(G3,'area','area(f, g, a, b)','Diện tích hình phẳng giữa hai đồ thị','area(x^2, x+2, -1, 2)');
R(G3,'lim','lim(f, biến, a)','Giới hạn khi biến tiến tới a (inf là vô cực)','lim(sin(x)/x, x, 0)','limit,Limit');
R(G3,'limAbove','limAbove(f, biến, a)','Giới hạn bên phải','limAbove(1/x, x, 0)','LimitAbove');
R(G3,'limBelow','limBelow(f, biến, a)','Giới hạn bên trái','limBelow(1/x, x, 0)','LimitBelow');
R(G3,'sum','sum(f, k, a, b)','Tổng với k chạy từ a đến b','sum(k^2, k, 1, 10)','Sum');
R(G3,'product','product(f, k, a, b)','Tích với k chạy từ a đến b','product(k, k, 1, 5)','Product,prod');
R(G3,'taylor','taylor(f, biến, bậc[, tâm])','Đa thức Taylor','taylor(e^x, x, 4)','TaylorPolynomial');
R(G3,'tanLine','tanLine(f, biến, x₀)','Phương trình tiếp tuyến tại x₀','tanLine(x^2, x, 1)','Tangent');
R(G3,'normal','normal(f, biến, x₀)','Phương trình pháp tuyến tại x₀','normal(x^2, x, 1)');
R(G3,'nDeriv','nDeriv(f, biến, giá trị)','Đạo hàm tại một điểm, tính bằng số','nDeriv(sin(x), x, 0)');
R(G3,'fMin','fMin(f, biến, a, b)','Điểm có giá trị nhỏ nhất trên đoạn [a ; b]','fMin(x^2-4x+1, x, 0, 5)');
R(G3,'fMax','fMax(f, biến, a, b)','Điểm có giá trị lớn nhất trên đoạn [a ; b]','fMax(-x^2+2x, x, -3, 3)');
R(G3,'extremum','extremum(f)','Các điểm cực trị','extremum(x^3-3x+1)','Extremum');
R(G3,'inflection','inflection(f)','Các điểm uốn','inflection(x^3-3x^2+2)','InflectionPoint');
R(G3,'asymptote','asymptote(f)','Các đường tiệm cận','asymptote((x^2-3x+3)/(x-1))','Asymptote');
R(G3,'arcLen','arcLen(f, biến, a, b)','Độ dài cung đồ thị','arcLen(x^2, x, 0, 1)');
R(G4,'nCr','nCr(n, k)','Số tổ hợp chập k của n','nCr(10, 3)','BinomialCoefficient');
R(G4,'nPr','nPr(n, k)','Số chỉnh hợp chập k của n','nPr(10, 3)');
R(G4,'factorial','n!','Giai thừa','5!','fact');
R(G4,'gcd','gcd(a, b, ...)','Ước chung lớn nhất','gcd(12, 18, 30)','GCD,iGcd');
R(G4,'lcm','lcm(a, b, ...)','Bội chung nhỏ nhất','lcm(4, 6, 10)','LCM,iLcm');
R(G4,'mod','mod(a, b)','Số dư của a chia b','mod(17, 5)','Mod,iMod');
R(G4,'div','div(a, b)','Thương nguyên của a chia b','div(17, 5)','Div');
R(G4,'isPrime','isPrime(n)','Kiểm tra số nguyên tố','isPrime(97)','IsPrime');
R(G4,'nextPrime','nextPrime(n)','Số nguyên tố kế tiếp sau n','nextPrime(100)','NextPrime');
R(G4,'prevPrime','prevPrime(n)','Số nguyên tố liền trước n','prevPrime(100)','PreviousPrime');
R(G4,'primeFactors','primeFactors(n)','Phân tích ra thừa số nguyên tố','primeFactors(360)','PrimeFactors');
R(G4,'divisors','divisors(n)','Danh sách các ước dương','divisors(36)','DivisorsList');
R(G4,'divisorCount','divisorCount(n)','Số ước dương','divisorCount(36)');
R(G4,'divisorsSum','divisorsSum(n)','Tổng các ước dương','divisorsSum(36)','DivisorsSum');
R(G4,'extendedGcd','extendedGcd(a, b)','Ước chung lớn nhất d và hai số x, y sao cho ax + by = d','extendedGcd(240, 46)','ExtendedGCD');
R(G4,'modExp','modExp(a, b, m)','Số dư của a^b chia m','modExp(2, 100, 7)','ModularExponent');
R(G4,'round','round(x[, số chữ số thập phân])','Làm tròn','round(3.14159, 2)','Round,fRound');
R(G4,'sRound','sRound(x, số chữ số có nghĩa)','Làm tròn theo chữ số có nghĩa','sRound(12345.678, 3)');
R(G4,'floor','floor(x)','Phần nguyên (làm tròn xuống)','floor(-2.5)','Floor,intg');
R(G4,'ceil','ceil(x)','Làm tròn lên','ceil(2.1)','Ceil,ceiling');
R(G4,'int','int(x)','Bỏ phần thập phân','int(-2.7)','iPart');
R(G4,'frac','frac(x)','Phần thập phân','frac(3.75)','fPart');
R(G4,'sign','sign(x)','Dấu của số: −1, 0 hoặc 1','sign(-5)','sgn,signum');
R(G4,'abs','abs(x)','Giá trị tuyệt đối','abs(-3.5)','Abs');
R(G4,'toDMS','toDMS(góc)','Đổi độ thập phân sang độ, phút, giây','toDMS(12.505)');
R(G4,'dms','dms(độ, phút, giây)','Đổi độ, phút, giây sang độ thập phân','dms(12, 30, 18)');
R(G4,'toDeg','toDeg(radian)','Đổi radian sang độ','toDeg(pi/3)');
R(G4,'toRad','toRad(độ)','Đổi độ sang radian','toRad(60)');
R(G4,'judge','judge(mệnh đề)','Kiểm tra đúng sai','judge(2^10>1000)');
R(G5,'piecewise','piecewise(giá trị 1, điều kiện 1, ..., giá trị còn lại)','Hàm cho bởi nhiều công thức','piecewise(1, 2>3, 5)');
R(G5,'sqrt','sqrt(x)','Căn bậc hai','sqrt(72)');
R(G5,'cbrt','cbrt(x)','Căn bậc ba','cbrt(27)');
R(G5,'root','root(x, n)','Căn bậc n của x','root(32, 5)','nthroot');
R(G5,'exp','exp(x)','Hàm mũ cơ số e','exp(1)');
R(G5,'ln','ln(x)','Lôgarit tự nhiên','ln(e^2)');
R(G5,'log','log(x)','Lôgarit thập phân','log(1000)','log10');
R(G5,'log','log(a, b)','Lôgarit cơ số a của b','log(2, 32)');
R(G5,'sin','sin(x)','Hàm sin','sin(pi/6)');
R(G5,'cos','cos(x)','Hàm côsin','cos(pi/3)');
R(G5,'tan','tan(x)','Hàm tang','tan(pi/4)','tg');
R(G5,'cot','cot(x)','Hàm côtang','cot(pi/4)','cotg');
R(G5,'asin','asin(x)','Hàm arcsin','asin(0.5)','arcsin');
R(G5,'acos','acos(x)','Hàm arccos','acos(0.5)','arccos');
R(G5,'atan','atan(x)','Hàm arctan','atan(1)','arctan');
R(G5,'sinh','sinh(x)','Hàm sin hypebolic','sinh(1)');
R(G5,'cosh','cosh(x)','Hàm côsin hypebolic','cosh(1)');
R(G5,'tanh','tanh(x)','Hàm tang hypebolic','tanh(1)');
R(G6,'mean','mean(danh sách)','Số trung bình','mean([7, 8, 6.5, 9, 5])','Mean');
R(G6,'median','median(danh sách)','Trung vị','median([7, 8, 6.5, 9, 5])','Median');
R(G6,'mode','mode(danh sách)','Mốt','mode([7, 8, 7, 9, 5])','Mode');
R(G6,'variance','variance(danh sách)','Phương sai (chia cho n, như sách giáo khoa)','variance([2, 4, 4, 4, 5, 5, 7, 9])','Variance');
R(G6,'stdev','stdev(danh sách)','Độ lệch chuẩn (chia cho n)','stdev([2, 4, 4, 4, 5, 5, 7, 9])','SD');
R(G6,'sVariance','sVariance(danh sách)','Phương sai mẫu hiệu chỉnh (chia cho n − 1)','sVariance([2, 4, 4, 4, 5, 5, 7, 9])','SampleVariance');
R(G6,'sStdev','sStdev(danh sách)','Độ lệch chuẩn mẫu hiệu chỉnh (chia cho n − 1)','sStdev([2, 4, 4, 4, 5, 5, 7, 9])','SampleSD,stdDev');
R(G6,'q1','q1(danh sách)','Tứ phân vị thứ nhất','q1([1, 3, 4, 6, 8, 9, 12])','Q1');
R(G6,'q3','q3(danh sách)','Tứ phân vị thứ ba','q3([1, 3, 4, 6, 8, 9, 12])','Q3');
R(G6,'percentile','percentile(danh sách, p)','Phân vị thứ p (p từ 0 đến 100)','percentile([1, 3, 4, 6, 8, 9, 12], 90)');
R(G6,'range','range(danh sách)','Khoảng biến thiên','range([7, 8, 6.5, 9, 5])');
R(G6,'covariance','covariance(danh sách x, danh sách y)','Hiệp phương sai','covariance([1,2,3,4], [2,4,5,8])','Covariance');
R(G6,'correlation','correlation(danh sách x, danh sách y)','Hệ số tương quan','correlation([1,2,3,4], [2,4,5,8])','CorrelationCoefficient');
R(G6,'fitLine','fitLine(danh sách x, danh sách y)','Đường hồi quy tuyến tính','fitLine([1,2,3,4], [2,4,5,8])','FitLine');
R(G6,'fitPoly','fitPoly(danh sách x, danh sách y, bậc)','Hồi quy đa thức','fitPoly([0,1,2,3], [1,2,5,10], 2)','FitPoly');
R(G6,'fitExp','fitExp(danh sách x, danh sách y)','Hồi quy mũ','fitExp([0,1,2,3], [1,2.7,7.4,20])','FitExp');
R(G6,'fitLog','fitLog(danh sách x, danh sách y)','Hồi quy lôgarit','fitLog([1,2,3,4], [0,0.7,1.1,1.4])','FitLog');
R(G6,'fitPow','fitPow(danh sách x, danh sách y)','Hồi quy lũy thừa','fitPow([1,2,3,4], [1,4,9,16])','FitPow');
R(G7,'binomialPDf','binomialPDf(k, n, p)','Xác suất đúng k lần thành công trong n phép thử','binomialPDf(3, 10, 1/2)');
R(G7,'binomialCDf','binomialCDf(từ, đến, n, p)','Xác suất số lần thành công nằm trong khoảng','binomialCDf(0, 3, 10, 1/2)');
R(G7,'binomialDist','binomialDist(n, p, k, tích lũy)','Phân phối nhị thức theo cú pháp GeoGebra (tích lũy: 1 hoặc 0)','binomialDist(10, 1/2, 3, 0)','BinomialDist');
R(G7,'normPDf','normPDf(x[, σ, μ])','Mật độ phân phối chuẩn','normPDf(0)');
R(G7,'normCDf','normCDf(từ, đến[, σ, μ])','Xác suất phân phối chuẩn nằm trong khoảng','normCDf(-1, 1)');
R(G7,'invNormCDf','invNormCDf(xác suất[, σ, μ])','Giá trị x có xác suất bên trái bằng số đã cho','invNormCDf(0.975)');
R(G7,'normal','normal(μ, σ, x)','Xác suất P(X ≤ x) của phân phối chuẩn (cú pháp GeoGebra)','normal(0, 1, 1.96)','Normal');
R(G7,'inverseNormal','inverseNormal(μ, σ, p)','Phân vị của phân phối chuẩn','inverseNormal(0, 1, 0.975)','InverseNormal');
R(G7,'poissonPDf','poissonPDf(k, λ)','Xác suất Poisson','poissonPDf(2, 3)');
R(G7,'poissonCDf','poissonCDf(từ, đến, λ)','Xác suất Poisson trong khoảng','poissonCDf(0, 2, 3)');
R(G7,'geoPDf','geoPDf(k, p)','Xác suất thành công lần đầu ở phép thử thứ k','geoPDf(3, 1/6)');
R(G7,'geoCDf','geoCDf(từ, đến, p)','Xác suất hình học trong khoảng','geoCDf(1, 3, 1/6)');
R(G7,'hypergeoPDf','hypergeoPDf(k, n, M, N)','Xác suất siêu bội: k phần tử tốt khi lấy n từ N (có M tốt)','hypergeoPDf(2, 5, 10, 30)');
R(G7,'hypergeoCDf','hypergeoCDf(từ, đến, n, M, N)','Xác suất siêu bội trong khoảng','hypergeoCDf(0, 2, 5, 10, 30)');
R(G7,'exponential','exponential(λ, x)','Xác suất P(X ≤ x) của phân phối mũ','exponential(2, 1)','Exponential');
R(G7,'randInt','randInt(a, b)','Số nguyên ngẫu nhiên từ a đến b','randInt(1, 6)','RandomBetween');
R(G7,'rand','rand()','Số ngẫu nhiên trong khoảng (0 ; 1)','rand()','RandomUniform,random');
R(G7,'randList','randList(n, a, b)','Danh sách n số nguyên ngẫu nhiên','randList(5, 1, 6)');
R(G7,'randNorm','randNorm(μ, σ)','Số ngẫu nhiên theo phân phối chuẩn','randNorm(0, 1)','RandomNormal');
R(G7,'shuffle','shuffle(danh sách)','Xáo trộn danh sách','shuffle([1, 2, 3, 4, 5])','Shuffle');
R(G7,'randomElement','randomElement(danh sách)','Chọn ngẫu nhiên một phần tử','randomElement([2, 3, 5, 7])','RandomElement');
R(G8,'seq','seq(biểu thức, biến, đầu, cuối[, bước])','Tạo danh sách theo công thức','seq(k^2, k, 1, 6)','Sequence');
R(G8,'sum','sum(danh sách)','Tổng các phần tử','sum([1, 2, 3, 4])');
R(G8,'product','product(danh sách)','Tích các phần tử','product([1, 2, 3, 4])');
R(G8,'min','min(danh sách)','Giá trị nhỏ nhất','min([7, 8, 6.5, 9, 5])','Min');
R(G8,'max','max(danh sách)','Giá trị lớn nhất','max([7, 8, 6.5, 9, 5])','Max');
R(G8,'sort','sort(danh sách)','Sắp xếp tăng dần','sort([7, 8, 6.5, 9, 5])','Sort,sortA');
R(G8,'sortD','sortD(danh sách)','Sắp xếp giảm dần','sortD([7, 8, 6.5, 9, 5])');
R(G8,'reverse','reverse(danh sách)','Đảo ngược thứ tự','reverse([1, 2, 3])','Reverse');
R(G8,'dim','dim(danh sách hoặc ma trận)','Số phần tử, hoặc số hàng và số cột','dim([1, 2, 3, 4])','Length,Dimension');
R(G8,'cuml','cuml(danh sách)','Tổng tích lũy','cuml([1, 2, 3, 4])');
R(G8,'deltaList','deltaList(danh sách)','Hiệu của các phần tử liền nhau','deltaList([1, 4, 9, 16])');
R(G8,'percent','percent(danh sách)','Tỉ lệ phần trăm của từng phần tử','percent([1, 2, 3, 4])');
R(G8,'augment','augment(danh sách 1, danh sách 2)','Nối hai danh sách (hoặc ghép hai ma trận)','augment([1, 2], [3, 4])','Join');
R(G8,'subList','subList(danh sách, đầu, cuối)','Trích một đoạn','subList([5, 6, 7, 8, 9], 2, 4)','Take');
R(G8,'first','first(danh sách[, n])','Phần tử đầu, hoặc n phần tử đầu','first([5, 6, 7, 8], 2)','First');
R(G8,'last','last(danh sách[, n])','Phần tử cuối, hoặc n phần tử cuối','last([5, 6, 7, 8], 2)','Last');
R(G8,'element','element(danh sách, vị trí)','Lấy phần tử theo vị trí','element([5, 6, 7, 8], 3)','Element');
R(G8,'unique','unique(danh sách)','Bỏ các phần tử trùng','unique([1, 2, 2, 3, 3, 3])','Unique');
R(G8,'rotate','rotate(danh sách[, số bước])','Xoay vòng các phần tử','rotate([1, 2, 3, 4], 1)');
R(G8,'fill','fill(giá trị, số phần tử)','Danh sách gồm một giá trị lặp lại','fill(0, 5)');
R(G8,'polyEval','polyEval(danh sách hệ số[, x])','Đa thức từ danh sách hệ số','polyEval([1, -3, 2])');
R(G9,'det','det(ma trận)','Định thức','det([[1, 2], [3, 4]])','Determinant');
R(G9,'inv','inv(ma trận)','Ma trận nghịch đảo','inv([[1, 2], [3, 4]])','Invert,inverse');
R(G9,'trn','trn(ma trận)','Ma trận chuyển vị','trn([[1, 2, 3], [4, 5, 6]])','Transpose');
R(G9,'rref','rref(ma trận)','Dạng bậc thang rút gọn','rref([[1, 2, 5], [3, 4, 6]])','ReducedRowEchelonForm');
R(G9,'ref','ref(ma trận)','Dạng bậc thang','ref([[1, 2, 5], [3, 4, 6]])');
R(G9,'rank','rank(ma trận)','Hạng của ma trận','rank([[1, 2], [2, 4]])','MatrixRank');
R(G9,'ident','ident(n)','Ma trận đơn vị cấp n','ident(3)','Identity');
R(G9,'diag','diag(ma trận)','Các phần tử trên đường chéo chính','diag([[1, 2], [3, 4]])');
R(G9,'trace','trace(ma trận)','Vết của ma trận','trace([[1, 2], [3, 4]])');
R(G9,'rowDim','rowDim(ma trận)','Số hàng','rowDim([[1, 2, 3], [4, 5, 6]])');
R(G9,'colDim','colDim(ma trận)','Số cột','colDim([[1, 2, 3], [4, 5, 6]])');
R(G9,'subMat','subMat(ma trận, hàng đầu, cột đầu, hàng cuối, cột cuối)','Trích ma trận con','subMat([[1,2,3],[4,5,6],[7,8,9]], 1, 1, 2, 2)');
R(G9,'swap','swap(ma trận, hàng i, hàng j)','Đổi chỗ hai hàng','swap([[1, 2], [3, 4]], 1, 2)');
R(G9,'mRow','mRow(k, ma trận, hàng i)','Nhân hàng i với k','mRow(2, [[1, 2], [3, 4]], 1)');
R(G9,'mRowAdd','mRowAdd(k, ma trận, hàng i, hàng j)','Cộng k lần hàng i vào hàng j','mRowAdd(-3, [[1, 2], [3, 4]], 1, 2)');
R(G9,'rowAdd','rowAdd(ma trận, hàng i, hàng j)','Cộng hàng i vào hàng j','rowAdd([[1, 2], [3, 4]], 1, 2)');
R(G9,'listToMat','listToMat(danh sách 1, danh sách 2, ...)','Ghép các danh sách thành các cột của ma trận','listToMat([1, 2], [3, 4])');
R(G9,'matToList','matToList(ma trận, cột)','Lấy một cột thành danh sách','matToList([[1, 2], [3, 4]], 2)');
R(G10,'dot','dot(u, v)','Tích vô hướng','dot((1, 2, 3), (4, -5, 6))','Dot,dotP');
R(G10,'cross','cross(u, v)','Tích có hướng','cross((1, 2, 3), (4, -5, 6))','Cross,crossP');
R(G10,'norm','norm(u)','Độ dài vectơ (hoặc chuẩn của ma trận)','norm((1, 2, 2))');
R(G10,'unitV','unitV(u)','Vectơ đơn vị cùng hướng','unitV((3, 4))','UnitVector');
R(G10,'angle','angle(u, v)','Góc giữa hai vectơ','angle((1, 0), (1, 1))','Angle');
R(G10,'perpVector','perpVector(u)','Vectơ vuông góc (trong mặt phẳng)','perpVector((3, 4))','PerpendicularVector');
R(G10,'distance','distance(A, B)','Khoảng cách giữa hai điểm','distance((1, 2), (4, 6))','Distance');
R(G10,'midpoint','midpoint(A, B)','Trung điểm','midpoint((1, 2), (4, 6))','Midpoint');
R(G10,'line','line(A, B)','Phương trình đường thẳng qua hai điểm','line((1, 2), (3, 5))','Line');
R(G10,'toPol','toPol((x, y))','Đổi sang tọa độ cực (r ; góc)','toPol((1, 1))','ToPolar');
R(G10,'toRect','toRect((r, góc))','Đổi tọa độ cực sang tọa độ vuông góc','toRect((2, pi/2))','ToPoint');
R(G11,'f(x):=','f(x) := biểu thức','Đặt tên hàm số, sau đó dùng f(2), diff(f(x), x)','f(x):=x^2+1');
R(G11,'a:=','a := giá trị','Gán giá trị cho một tên','a:=5');
['svariance:sVariance','sstdev:sStdev'].forEach(z=>{ const p=z.split(':'); CMDLAB[p[0]]=p[1]; });
CANON['sumlist']='sumlist'; CANON['prodlist']='prodlist';
