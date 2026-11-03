/* ===== Giả lập máy tính: các phép còn thiếu, chuyển từ NoteMath (repo noteMath cũ, modules/calculator/logic.js) =====
   SOLVE (tìm nghiệm phương trình một ẩn bất kỳ), nghiệm phức của đa thức (bậc 3, 4), thống kê mẫu ghép nhóm, hồi quy tuyến tính.
   Hàm thuần, không đụng giao diện; mở ra ngoài là window.CALC_LOGIC (calc.js và tests/t_calc2.js dùng). */
(function(){
const Cx={ add:(a,b)=>({re:a.re+b.re,im:a.im+b.im}), sub:(a,b)=>({re:a.re-b.re,im:a.im-b.im}),
  mul:(a,b)=>({re:a.re*b.re-a.im*b.im,im:a.re*b.im+a.im*b.re}),
  div:(a,b)=>{ const d=b.re*b.re+b.im*b.im; return {re:(a.re*b.re+a.im*b.im)/d,im:(a.im*b.re-a.re*b.im)/d}; } };
const clean=x=>{ const r=Math.round(x); return Math.abs(x-r)<1e-9?r:+x.toPrecision(12); };
const cleanC=z=>({ re:Math.abs(z.re)<1e-10?0:clean(z.re), im:Math.abs(z.im)<1e-10?0:clean(z.im) });
/* nghiệm (cả phức) của đa thức, hệ số từ bậc cao đến bậc 0 */
function polyRoots(coeffs){
  let c=coeffs.map(Number); while(c.length&&Math.abs(c[0])<1e-15) c.shift();
  if(c.length<2) throw new Error('Hệ số bậc cao nhất phải khác 0.');
  const n=c.length-1;
  if(n===1) return [{re:clean(-c[1]/c[0]),im:0}];
  if(n===2){ const [a,b,cc]=c, D=b*b-4*a*cc;
    if(D>=0){ const s=Math.sqrt(D), q=-0.5*(b+Math.sign(b||1)*s), r1=q/a, r2=q!==0?cc/q:-b/a-r1; return [r1,r2].sort((x,y)=>y-x).map(re=>cleanC({re:re,im:0})); }
    const re=-b/(2*a), im=Math.sqrt(-D)/(2*Math.abs(a)); return [cleanC({re:re,im:im}),cleanC({re:re,im:-im})]; }
  const a0=c[0]; c=c.map(v=>v/a0);   // Durand–Kerner
  const P=z=>c.reduce((acc,k)=>Cx.add(Cx.mul(acc,z),{re:k,im:0}),{re:0,im:0});
  let R=Array.from({length:n},(_,k)=>{ let z={re:1,im:0}; for(let i=0;i<k;i++) z=Cx.mul(z,{re:0.4,im:0.9}); return z; });
  for(let it=0;it<1000;it++){ let delta=0;
    R=R.map((zi,i)=>{ let den={re:1,im:0}; R.forEach((zj,j)=>{ if(i!==j) den=Cx.mul(den,Cx.sub(zi,zj)); }); const nz=Cx.sub(zi,Cx.div(P(zi),den)); delta=Math.max(delta,Math.hypot(nz.re-zi.re,nz.im-zi.im)); return nz; });
    if(delta<1e-14) break; }
  return R.map(cleanC).sort((x,y)=>(Math.abs(x.im)>1e-9)-(Math.abs(y.im)>1e-9)||y.re-x.re);
}
/* SOLVE: f là hàm một biến (đã gộp vế: f(x) = vế trái − vế phải); Newton từ giá trị đoán, không hội tụ thì quét tìm đổi dấu */
function solve(f,guess){
  guess=+guess||0; const ok=x=>isFinite(x)&&Math.abs(f(x))<1e-9*Math.max(1,Math.abs(x));
  let x=guess;
  for(let i=0;i<100;i++){ const fx=f(x); if(!isFinite(fx)||Math.abs(fx)<1e-14) break; const h=1e-7*Math.max(1,Math.abs(x)), d=(f(x+h)-f(x-h))/(2*h); if(!isFinite(d)||d===0) break; const nx=x-fx/d; if(!isFinite(nx)) break; if(Math.abs(nx-x)<1e-13*Math.max(1,Math.abs(x))){ x=nx; break; } x=nx; }
  if(ok(x)) return {x:clean(x),residual:f(x)};
  for(let r=1;r<=1e4;r*=10){ const step=r/200;
    for(let a=guess-r;a<guess+r;a+=step){ const fa=f(a), fb=f(a+step); if(!isFinite(fa)||!isFinite(fb)) continue; if(fa===0) return {x:clean(a),residual:0};
      if(fa*fb<0){ let lo=a, hi=a+step; for(let k=0;k<200;k++){ const m=(lo+hi)/2; if(f(lo)*f(m)<=0) hi=m; else lo=m; } const root=(lo+hi)/2; if(Math.abs(f(root))<1e-6) return {x:clean(root),residual:f(root)}; } } }
  throw new Error('Không tìm được nghiệm gần giá trị đoán này (Can\'t Solve). Hãy thử giá trị đoán khác.');
}
/* mẫu ghép nhóm: classes = [{a, b, f}], các nhóm [a; b) */
function statsGrouped(classes){
  if(!classes.length) throw new Error('Chưa có nhóm số liệu.');
  const n=classes.reduce((s,c)=>s+c.f,0); if(!n) throw new Error('Tổng tần số bằng 0.');
  const mids=classes.map(c=>(c.a+c.b)/2), mean=classes.reduce((s,c,i)=>s+c.f*mids[i],0)/n, varP=classes.reduce((s,c,i)=>s+c.f*(mids[i]-mean)**2,0)/n;
  const quantile=p=>{ const target=p*n; let cum=0; for(const c of classes){ if(cum+c.f>=target&&c.f>0) return c.a+((target-cum)/c.f)*(c.b-c.a); cum+=c.f; } return classes[classes.length-1].b; };
  let k=0; classes.forEach((c,i)=>{ if(c.f>classes[k].f) k=i; });
  const fk=classes[k].f, fp=classes[k-1]?classes[k-1].f:0, fn=classes[k+1]?classes[k+1].f:0, den=(fk-fp)+(fk-fn);
  const mode=classes[k].a+(den?((fk-fp)/den)*(classes[k].b-classes[k].a):0);
  return {n:n,mean:mean,varP:varP,stdP:Math.sqrt(varP),median:quantile(0.5),q1:quantile(0.25),q3:quantile(0.75),mode:mode,modeClass:k};
}
/* hồi quy tuyến tính y = a·x + b, hệ số tương quan r */
function linearRegression(xs,ys){
  const n=xs.length; if(n<2||ys.length!==n) throw new Error('Cần ít nhất 2 cặp (x ; y), số giá trị x và y phải bằng nhau.');
  const mx=xs.reduce((s,v)=>s+v,0)/n, my=ys.reduce((s,v)=>s+v,0)/n; let sxy=0,sxx=0,syy=0;
  for(let i=0;i<n;i++){ sxy+=(xs[i]-mx)*(ys[i]-my); sxx+=(xs[i]-mx)**2; syy+=(ys[i]-my)**2; }
  if(!sxx) throw new Error('Các giá trị x phải khác nhau.');
  const a=sxy/sxx, b=my-a*mx, r=syy?sxy/Math.sqrt(sxx*syy):1; return {a:a,b:b,r:r,r2:r*r,n:n};
}
window.CALC_LOGIC={polyRoots:polyRoots,solve:solve,statsGrouped:statsGrouped,linearRegression:linearRegression};
})();
