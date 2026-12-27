/* ================= TRỤC SỐ =================
   Điểm đặc, điểm rỗng, khoảng, đoạn, nửa khoảng, tia; giải bất phương trình rồi biểu diễn tập nghiệm.
   Kéo điểm, đầu mút hoặc cả đoạn; chọn, xóa nhiều; bắt điểm vào vạch chia; thang thập phân hoặc theo π; khoảng hiển thị; lăn chuột để phóng to. */
let nl={a:-7,b:7,items:[],n:0,pi:false,snap:false,sel:new Set(),step:1};
function val(t){ try{ const v=toF(ev(parse(decS(String(t))),{})); return isFinite(v)?v:NaN; }catch(e){ return NaN; } }
const vnNum=v=>String(+v.toPrecision(6)).replace('.',',').replace('-','−');
const gcdI=(a,b)=>{ a=Math.abs(a); b=Math.abs(b); while(b){ const t=a%b; a=b; b=t; } return a; };
/* viết một số dưới dạng bội của π (−3π/2, π/4…) nếu được */
function piStr(v){ const k=v/Math.PI; for(let d=1;d<=12;d++){ let n=Math.round(k*d); if(Math.abs(k*d-n)<1e-9){ if(!n) return '0'; let q=d; const g=gcdI(n,q); n/=g; q/=g; return (n<0?'−':'')+(Math.abs(n)===1?'':Math.abs(n))+'π'+(q>1?'/'+q:''); } } return null; }
const nlFmt=v=>(nl.pi&&piStr(v))||fmt(v,3);
/* chữ của đầu mút, điểm: dạng đúng (√2, −7/2) khi có, sau khi kéo chuột thì là số thập phân */
const nlT=(v,t)=>nl.pi&&piStr(v)?piStr(v):t||nlFmt(v);
function nlExact(s,v){ try{ let a=simp(parse(decS(String(s)))); if(/^-?[\d.,\s]+$/.test(String(s).trim())) return null; const q=srdOf(a); if(q) a=srdAST(q)||a; const t=plainA(a); return t.length<=14&&t!==nlFmt(v)?t:null; }catch(e){ return null; } }
const astT=(a,v)=>{ if(!a) return null; try{ const t=plainA(a); return t.length<=14&&t!==nlFmt(v)&&!/≈/.test(t)?t:null; }catch(e){ return null; } };
/* kết quả solveIneq → mục trên trục: họ tuần hoàn thành các khoảng cụ thể trong [−50; 50], nhãn ghi theo k */
function nlItemOf(src,r){ const e=expandPer(r), it={kind:'iq',src:src,pts:e.pts.map(p=>({x:p.x,open:!!p.open,t:astT(p.ast,p.x)})),ivs:e.ivs.map(z=>({lo:z.lo,hi:z.hi,loC:z.loC,hiC:z.hiC,loT:astT(z.loA,z.lo),hiT:astT(z.hiA,z.hi)}))};
  if(r.per){ const P=plainA(r.per), k=/^\d/.test(P)||/^π/.test(P)?'k'+P:'k·('+P+')', w=a=>isZero(a)?k:plainA(a)+' + '+k; it.fam=r.ivs.map(z=>(z.loC?'[':'(')+w(z.loA)+' ; '+w(z.hiA)+(z.hiC?']':')')).concat(r.pts.length?['{'+r.pts.map(p=>w(p.ast)).join(' ; ')+'}']:[]).join(' ∪ ')+' (k ∈ ℤ)'; if(!r.ivs.length&&!r.pts.length) it.fam=''; }
  return it; }
function setStr(it){
  { const n=it.ivs.length; if(n>1&&!it.pts.length&&!isFinite(it.ivs[0].lo)&&!isFinite(it.ivs[n-1].hi)&&it.ivs.every((v,i)=>!v.loC&&!v.hiC&&(!i||v.lo===it.ivs[i-1].hi))) return 'ℝ \\ {'+it.ivs.slice(1).map(v=>nlT(v.lo,v.loT)).join(' ; ')+'}'; }
  const parts=it.ivs.map(v=>(isFinite(v.lo)&&v.loC?'[':'(')+(isFinite(v.lo)?nlT(v.lo,v.loT):'−∞')+' ; '+(isFinite(v.hi)?nlT(v.hi,v.hiT):'+∞')+(isFinite(v.hi)&&v.hiC?']':')'));
  if(it.pts.length&&it.ivs.length) parts.push('{'+it.pts.map(p=>nlT(p.x,p.t)).join(' ; ')+'}');
  if(it.ivs.length===1&&!isFinite(it.ivs[0].lo)&&!isFinite(it.ivs[0].hi)) return 'ℝ';
  return parts.join(' ∪ ')||(it.pts.length?'':'∅');
}
function nlLabel(it){
  if(it.kind==='pt'){ const p=it.pts[0], ex=it.moved?'':p.t||'', v=nlFmt(p.x); return 'Điểm '+(p.open?'rỗng':'đặc')+' x = '+(ex&&ex!==v?ex+' ≈ '+fmt(p.x,3):v); }
  if(it.kind==='iq'&&!it.moved){ const s=it.fam||setStr(it)||('{'+it.pts.map(p=>nlT(p.x,p.t)).join(' ; ')+'}'); return pretty(it.src)+'  ⟺  S = '+s; }
  return setStr(it)||(it.pts.length?'{'+it.pts.map(p=>nlT(p.x,p.t)).join(' ; ')+'}':'∅');
}
function nlAdd(it){ it.color=COL[nl.n++%4]; nl.items.push(it); nlList(); nlDraw(); }

function nlList(){
  const box=$('#nlList'); box.innerHTML='';
  if(!nl.items.length){ box.innerHTML='<span class="hint">Chưa có đối tượng nào.</span>'; }
  nl.items.forEach((it,i)=>{
    const r=document.createElement('div'); r.className='item'+(nl.sel.has(it)?' on':'');
    r.innerHTML='<input type="checkbox" aria-label="Chọn"'+(nl.sel.has(it)?' checked':'')+'><span class="dot" style="background:'+it.color+'"></span><span class="t">'+esc(nlLabel(it))+'</span><button class="x" aria-label="Xóa" title="Xóa">×</button>';
    r.querySelector('.x').addEventListener('click',e=>{ e.stopPropagation(); nl.sel.delete(it); nl.items.splice(i,1); nlList(); nlDraw(); });
    r.querySelector('input').addEventListener('click',e=>{ e.stopPropagation(); if(e.target.checked) nl.sel.add(it); else nl.sel.delete(it); nlList(); nlDraw(); });
    r.addEventListener('click',()=>{ const on=nl.sel.has(it)&&nl.sel.size===1; nl.sel.clear(); if(!on) nl.sel.add(it); nlList(); nlDraw(); });
    box.appendChild(r);
  });
  $('#nlDelSel').disabled=!nl.sel.size;
}
/* vạch chia: bước 1, 2, 5 × 10^k (thập phân) hoặc π/12 … kπ (theo π) */
function nlTicks(W){
  const a=nl.a, b=nl.b, raw=(b-a)/Math.max(4,Math.floor(W/70));
  if(nl.pi){ const C=[1/12,1/6,1/4,1/3,1/2,1,2,5,10,20,50,100].map(k=>k*Math.PI); return C.find(s=>s>=raw)||C[C.length-1]; }
  const p10=Math.pow(10,Math.floor(Math.log10(raw))); return [1,2,5,10].map(m=>m*p10).find(s=>s>=raw);
}
function nlDraw(){
  const svg=$('#nlSvg'), W=Math.max(280,$('#nlWrap').clientWidth||700), n=nl.items.length, H=96+n*30, y0=H-40, a=nl.a, b=nl.b;
  const X=v=>20+(v-a)/(b-a)*(W-40);
  nl.W=W; svg.setAttribute('viewBox','0 0 '+W+' '+H); svg.setAttribute('height',H);
  let h='<line class="ax" x1="6" y1="'+y0+'" x2="'+(W-6)+'" y2="'+y0+'"/><path class="ax" d="M'+(W-14)+' '+(y0-5)+' L'+(W-6)+' '+y0+' L'+(W-14)+' '+(y0+5)+'"/>', hit='';
  const step=nlTicks(W); nl.step=step;
  for(let k=Math.ceil(a/step); k*step<=b+1e-9; k++){ const t=k*step, x=X(t); if(x>W-24) break; const zero=Math.abs(t)<1e-12;
    h+='<line class="tk'+(zero?' mj':'')+'" x1="'+x+'" y1="'+(y0-(zero?7:5))+'" x2="'+x+'" y2="'+(y0+(zero?7:5))+'"/><text class="tl" x="'+x+'" y="'+(y0+22)+'" text-anchor="middle">'+(nl.pi?piStr(t)||fmt(t,3):fmt(t,6))+'</text>'; }
  nl.items.forEach((it,k)=>{
    const y=y0-30-k*30, c=it.color, sel=nl.sel.has(it)?' nsel':'';
    const end=(v,closed,w,t)=>{ if(v<a||v>b) return ''; const x=X(v); hit+='<circle class="nhit" data-k="'+k+'" data-w="'+w+'" cx="'+x+'" cy="'+y+'" r="13"/>'; return '<line class="drop" x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+y0+'"/><circle class="'+(closed?'':'hole')+sel+'" cx="'+x+'" cy="'+y+'" r="5.5" stroke="'+c+'" stroke-width="2.5" '+(closed?'fill="'+c+'"':'')+'/><text class="il" x="'+x+'" y="'+(y-11)+'" text-anchor="middle">'+esc(nlT(v,t))+'</text>'; };
    it.ivs.forEach((v,j)=>{
      const lo=Math.max(v.lo,a), hi=Math.min(v.hi,b); if(lo>hi) return;
      const x1=isFinite(v.lo)&&v.lo>=a?X(v.lo):8, x2=isFinite(v.hi)&&v.hi<=b?X(v.hi):W-8;
      h+='<line class="'+sel.trim()+'" x1="'+x1+'" y1="'+y+'" x2="'+x2+'" y2="'+y+'" stroke="'+c+'" stroke-width="'+(sel?5:3.5)+'" fill="none"/>';
      hit+='<line class="bhit" data-k="'+k+'" data-w="iv'+j+'" x1="'+x1+'" y1="'+y+'" x2="'+x2+'" y2="'+y+'"/>';
      if(!(isFinite(v.lo)&&v.lo>=a)) h+='<path d="M16 '+(y-5)+' L8 '+y+' L16 '+(y+5)+'" stroke="'+c+'" stroke-width="2.5" fill="none"/>';
      if(!(isFinite(v.hi)&&v.hi<=b)) h+='<path d="M'+(W-16)+' '+(y-5)+' L'+(W-8)+' '+y+' L'+(W-16)+' '+(y+5)+'" stroke="'+c+'" stroke-width="2.5" fill="none"/>';
      if(isFinite(v.lo)) h+=end(v.lo,v.loC,'lo'+j,v.loT); if(isFinite(v.hi)) h+=end(v.hi,v.hiC,'hi'+j,v.hiT);
    });
    it.pts.forEach((p,j)=>{ h+=end(p.x,!p.open,'p'+j,p.t); });
  });
  svg.innerHTML=h+hit;
  $('#nlA').value=vnNum(nl.a); $('#nlB').value=vnNum(nl.b);
}
function nlErr(m){ const e=$('#nlErr'); e.textContent=m||''; e.hidden=!m; }
$('#nlPtAdd').addEventListener('click',()=>{ const s=$('#nlPt').value.trim(), v=val(s); if(!isFinite(v)){ nlErr('Không đọc được giá trị điểm.'); return; } nlErr(''); const open=$('#nlPtK').value==='o'; nlAdd({kind:'pt',expr:s,pts:[{x:v,open:open,t:nlExact(s,v)}],ivs:[]}); });
$('#nlIvAdd').addEventListener('click',()=>{
  const ls=$('#nlLo').value.trim(), hs=$('#nlHi').value.trim(), lo=ls?val(ls):-Infinity, hi=hs?val(hs):Infinity;
  const lc=$('#nlLoK').value==='c', hc=$('#nlHiK').value==='c';
  if(isNaN(lo)||isNaN(hi)){ nlErr('Không đọc được giá trị đầu mút.'); return; }
  if(lo===hi&&lc&&hc){ nlErr(''); nlAdd({kind:'iv',pts:[{x:lo,open:false,t:nlExact(ls,lo)}],ivs:[]}); return; } // đoạn [2; 2] là tập {2}
  if(!(lo<hi)){ nlErr(lo===hi?'Hai mút bằng nhau thì phải lấy cả hai mút: [a ; a].':'Mút trái phải nhỏ hơn mút phải.'); return; } nlErr('');
  nlAdd({kind:'iv',pts:[],ivs:[{lo:lo,hi:hi,loC:lc,hiC:hc,loT:ls?nlExact(ls,lo):null,hiT:hs?nlExact(hs,hi):null}]});
});
$('#nlIqAdd').addEventListener('click',()=>{
  try{ const src=$('#nlIq').value.trim(), r=solveIneq(src); nlErr(''); nlAdd(nlItemOf(src,r)); }
  catch(e){ nlErr(e&&e.user&&e.message?e.message:'Không đọc được bất phương trình.'); }
});
function nlZoom(f,cx){ const c=cx==null?(nl.a+nl.b)/2:cx, lo=c-(c-nl.a)*f, hi=c+(nl.b-c)*f; if(hi-lo<0.02||hi-lo>2e6) return; nl.a=lo; nl.b=hi; nlDraw(); }
function nlFit(){ const v=[]; nl.items.forEach(it=>{ it.pts.forEach(p=>v.push(p.x)); it.ivs.forEach(q=>{ if(isFinite(q.lo)) v.push(q.lo); if(isFinite(q.hi)) v.push(q.hi); }); });
  if(!v.length){ nl.a=-7; nl.b=7; nlDraw(); return; } let lo=Math.min.apply(null,v), hi=Math.max.apply(null,v); const pad=Math.max(1,(hi-lo)*0.15); nl.a=lo-pad; nl.b=hi+pad; nlDraw(); }
function nlDelSel(){ if(!nl.sel.size) return; nl.items=nl.items.filter(it=>!nl.sel.has(it)); nl.sel.clear(); nlList(); nlDraw(); }
$('#nlZi').addEventListener('click',()=>nlZoom(0.6)); $('#nlZo').addEventListener('click',()=>nlZoom(1/0.6));
$('#nlZr').addEventListener('click',()=>{ nl.a=nl.pi?-2*Math.PI:-7; nl.b=nl.pi?2*Math.PI:7; nlDraw(); });
$('#nlFit').addEventListener('click',nlFit);
$('#nlDelSel').addEventListener('click',nlDelSel);
$('#nlDelAll').addEventListener('click',()=>{ nl.items=[]; nl.sel.clear(); nlList(); nlDraw(); });
$('#nlRange').addEventListener('click',()=>{ const a=val($('#nlA').value.replace(/−/g,'-').replace(/(\d),(\d)/g,'$1.$2')), b=val($('#nlB').value.replace(/−/g,'-').replace(/(\d),(\d)/g,'$1.$2')); if(!(a<b)){ nlErr('Khoảng hiển thị: số đầu phải nhỏ hơn số sau.'); return; } nlErr(''); nl.a=a; nl.b=b; nlDraw(); });
$('#nlScale').addEventListener('change',e=>{ nl.pi=e.target.value==='pi'; if(nl.pi&&nl.b-nl.a<20){ nl.a=-2*Math.PI-0.5; nl.b=2*Math.PI+0.5; } nlList(); nlDraw(); });
$('#nlSnap').addEventListener('change',e=>{ nl.snap=e.target.checked; });
(function(){
  const svg=$('#nlSvg'); let d=null;
  const per=()=>(nl.b-nl.a)/((nl.W||svg.clientWidth||700)-40)*((nl.W||700)/(svg.clientWidth||nl.W||700));
  const snapV=v=>nl.snap?Math.round(v/nl.step)*nl.step:v;
  svg.addEventListener('pointerdown',e=>{ const t=e.target.dataset||{}; d={x0:e.clientX,x:e.clientX,k:t.k,w:t.w,moved:false};
    if(t.k!==undefined){ const it=nl.items[+t.k]; d.it=it; d.orig=JSON.parse(JSON.stringify({pts:it.pts,ivs:it.ivs.map(v=>({lo:isFinite(v.lo)?v.lo:null,hi:isFinite(v.hi)?v.hi:null}))})); }
    try{ svg.setPointerCapture(e.pointerId); }catch(_){} });
  svg.addEventListener('pointermove',e=>{ if(!d) return; if(Math.abs(e.clientX-d.x0)>3) d.moved=true; const dv=(e.clientX-d.x0)*per();
    if(!d.it){ const s=(e.clientX-d.x)*per(); nl.a-=s; nl.b-=s; d.x=e.clientX; nlDraw(); return; }
    if(!d.moved) return; const it=d.it, w=d.w, j=+w.replace(/\D/g,''), o=d.orig;
    if(w[0]==='p') it.pts[j].x=snapV(o.pts[j].x+dv);
    else { const v=it.ivs[j], q=o.ivs[j];
      if(w.startsWith('lo')){ const x=snapV(q.lo+dv); if(x<v.hi) v.lo=x; }
      else if(w.startsWith('hi')){ const x=snapV(q.hi+dv); if(x>v.lo) v.hi=x; }
      else { const base=q.lo!=null?q.lo:q.hi, sh=snapV(base+dv)-base; if(q.lo!=null) v.lo=q.lo+sh; if(q.hi!=null) v.hi=q.hi+sh; } }
    it.moved=true; it.pts.forEach(p=>{ p.t=null; }); it.ivs.forEach(v=>{ v.loT=v.hiT=null; }); nlDraw(); });
  const up=e=>{ if(!d) return; const k=d.k, mv=d.moved; d=null;
    if(mv){ nlList(); return; }
    if(k===undefined){ if(nl.sel.size){ nl.sel.clear(); nlList(); nlDraw(); } return; }
    const it=nl.items[+k]; if(e&&e.shiftKey){ if(nl.sel.has(it)) nl.sel.delete(it); else nl.sel.add(it); } else { const on=nl.sel.has(it)&&nl.sel.size===1; nl.sel.clear(); if(!on) nl.sel.add(it); }
    nlList(); nlDraw(); svg.focus(); };
  svg.addEventListener('pointerup',up); svg.addEventListener('pointercancel',()=>{ d=null; });
  svg.addEventListener('wheel',e=>{ e.preventDefault(); const r=svg.getBoundingClientRect(), x=(e.clientX-r.left)*(nl.W/r.width), c=nl.a+(x-20)/(nl.W-40)*(nl.b-nl.a); nlZoom(e.deltaY<0?0.85:1/0.85,c); },{passive:false});
  svg.addEventListener('keydown',e=>{ if((e.key==='Delete'||e.key==='Backspace')&&nl.sel.size){ e.preventDefault(); nlDelSel(); } });
  window.addEventListener('resize',()=>{ if(inited.nl) nlDraw(); });
})();
INIT.nl=function(){
  nlAdd({kind:'pt',expr:'sqrt(2)',pts:[{x:Math.SQRT2,open:false,t:'√2'}],ivs:[]});
  nlAdd({kind:'iv',pts:[],ivs:[{lo:-3,hi:1,loC:true,hiC:false}]});
  try{ const r=solveIneq('x^2-x-6>=0'); nlAdd(nlItemOf('x^2-x-6>=0',r)); }catch(e){ console.error(e); nlList(); nlDraw(); }
};
