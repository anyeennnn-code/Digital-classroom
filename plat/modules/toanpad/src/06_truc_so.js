/* ================= TRỤC SỐ ================= */
let nl={a:-7,b:7,items:[],n:0};
function val(t){ try{ const v=toF(ev(parse(String(t)),{})); return isFinite(v)?v:NaN; }catch(e){ return NaN; } }
function setStr(it){
  const parts=it.ivs.map(v=>(isFinite(v.lo)&&v.loC?'[':'(')+(isFinite(v.lo)?fmt(v.lo,3):'−∞')+' ; '+(isFinite(v.hi)?fmt(v.hi,3):'+∞')+(isFinite(v.hi)&&v.hiC?']':')'));
  if(it.pts.length&&it.ivs.length) parts.push('{'+it.pts.map(p=>fmt(p.x,3)).join(' ; ')+'}');
  if(it.ivs.length===1&&!isFinite(it.ivs[0].lo)&&!isFinite(it.ivs[0].hi)) return 'ℝ';
  return parts.join(' ∪ ')||(it.pts.length?'':'∅');
}
function nlAdd(it){ it.color=COL[nl.n++%4]; nl.items.push(it); nlList(); nlDraw(); }

function nlList(){
  const box=$('#nlList'); box.innerHTML='';
  if(!nl.items.length){ box.innerHTML='<span class="hint">Chưa có đối tượng nào.</span>'; return; }
  nl.items.forEach((it,i)=>{
    const r=document.createElement('div'); r.className='item';
    r.innerHTML='<span class="dot" style="background:'+it.color+'"></span><span class="t">'+esc(it.label)+'</span><button class="x" aria-label="Xóa">×</button>';
    r.querySelector('.x').addEventListener('click',()=>{ nl.items.splice(i,1); nlList(); nlDraw(); });
    box.appendChild(r);
  });
}
function nlDraw(){
  const svg=$('#nlSvg'), W=Math.max(280,$('#nlWrap').clientWidth||700), n=nl.items.length, H=96+n*30, y0=H-40, a=nl.a, b=nl.b;
  const X=v=>20+(v-a)/(b-a)*(W-40);
  svg.setAttribute('viewBox','0 0 '+W+' '+H); svg.setAttribute('height',H);
  let h='<line class="ax" x1="6" y1="'+y0+'" x2="'+(W-6)+'" y2="'+y0+'"/><path class="ax" d="M'+(W-14)+' '+(y0-5)+' L'+(W-6)+' '+y0+' L'+(W-14)+' '+(y0+5)+'"/>';
  const raw=(b-a)/Math.max(4,Math.floor(W/70)), p10=Math.pow(10,Math.floor(Math.log10(raw))), step=[1,2,5,10].map(m=>m*p10).find(s=>s>=raw);
  for(let t=Math.ceil(a/step)*step; t<=b+1e-9; t+=step){ const x=X(t); if(x>W-24) break; h+='<line class="tk" x1="'+x+'" y1="'+(y0-5)+'" x2="'+x+'" y2="'+(y0+5)+'"/><text class="tl" x="'+x+'" y="'+(y0+22)+'" text-anchor="middle">'+fmt(t,6)+'</text>'; }
  nl.items.forEach((it,k)=>{
    const y=y0-30-k*30, c=it.color;
    const end=(v,closed)=>{ if(v<a||v>b) return ''; const x=X(v); return '<line class="drop" x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+y0+'"/><circle cx="'+x+'" cy="'+y+'" r="5.5" stroke="'+c+'" stroke-width="2.5" '+(closed?'fill="'+c+'"':'class="hole"')+'/><text class="il" x="'+x+'" y="'+(y-11)+'" text-anchor="middle">'+fmt(v,3)+'</text>'; };
    it.ivs.forEach(v=>{
      const lo=Math.max(v.lo,a), hi=Math.min(v.hi,b); if(lo>hi) return;
      const x1=isFinite(v.lo)&&v.lo>=a?X(v.lo):8, x2=isFinite(v.hi)&&v.hi<=b?X(v.hi):W-8;
      h+='<line x1="'+x1+'" y1="'+y+'" x2="'+x2+'" y2="'+y+'" stroke="'+c+'" stroke-width="3.5" fill="none"/>';
      if(!(isFinite(v.lo)&&v.lo>=a)) h+='<path d="M16 '+(y-5)+' L8 '+y+' L16 '+(y+5)+'" stroke="'+c+'" stroke-width="2.5" fill="none"/>';
      if(!(isFinite(v.hi)&&v.hi<=b)) h+='<path d="M'+(W-16)+' '+(y-5)+' L'+(W-8)+' '+y+' L'+(W-16)+' '+(y+5)+'" stroke="'+c+'" stroke-width="2.5" fill="none"/>';
      if(isFinite(v.lo)) h+=end(v.lo,v.loC); if(isFinite(v.hi)) h+=end(v.hi,v.hiC);
    });
    it.pts.forEach(p=>{ h+=end(p.x,!p.open); });
  });
  svg.innerHTML=h;
}
function nlErr(m){ const e=$('#nlErr'); e.textContent=m||''; e.hidden=!m; }
$('#nlPtAdd').addEventListener('click',()=>{ const v=val($('#nlPt').value); if(!isFinite(v)){ nlErr('Không đọc được giá trị điểm.'); return; } nlErr(''); const open=$('#nlPtK').value==='o'; nlAdd({label:'Điểm '+(open?'rỗng':'đặc')+' x = '+$('#nlPt').value.trim()+(String(v)===$('#nlPt').value.trim()?'':' ≈ '+fmt(v,3)),pts:[{x:v,open:open}],ivs:[]}); });
$('#nlIvAdd').addEventListener('click',()=>{
  const ls=$('#nlLo').value.trim(), hs=$('#nlHi').value.trim(), lo=ls?val(ls):-Infinity, hi=hs?val(hs):Infinity;
  if(isNaN(lo)||isNaN(hi)||!(lo<hi)){ nlErr('Mút trái phải nhỏ hơn mút phải.'); return; } nlErr('');
  const it={pts:[],ivs:[{lo:lo,hi:hi,loC:$('#nlLoK').value==='c',hiC:$('#nlHiK').value==='c'}]}; it.label=setStr(it); nlAdd(it);
});
$('#nlIqAdd').addEventListener('click',()=>{
  try{ const r=solveIneq($('#nlIq').value); const it={pts:r.pts,ivs:r.ivs}; const s=setStr(it)||('{'+r.pts.map(p=>fmt(p.x,3)).join(' ; ')+'}'); it.label=pretty($('#nlIq').value.trim())+'  ⟺  S = '+s; nlErr(''); nlAdd(it); }
  catch(e){ nlErr(/Cần có|biến x|quá nhiều|Chưa nhập/.test(e.message)?e.message:'Không đọc được bất phương trình.'); }
});
function nlZoom(f){ const c=(nl.a+nl.b)/2, h=(nl.b-nl.a)/2*f; if(h<0.01||h>1e6) return; nl.a=c-h; nl.b=c+h; nlDraw(); }
$('#nlZi').addEventListener('click',()=>nlZoom(0.6)); $('#nlZo').addEventListener('click',()=>nlZoom(1/0.6));
$('#nlZr').addEventListener('click',()=>{ nl.a=-7; nl.b=7; nlDraw(); });
(function(){
  const svg=$('#nlSvg'); let d=null;
  svg.addEventListener('pointerdown',e=>{ d=e.clientX; try{ svg.setPointerCapture(e.pointerId); }catch(_){} });
  svg.addEventListener('pointermove',e=>{ if(d===null) return; const W=svg.clientWidth||700, dx=(e.clientX-d)/(W-40)*(nl.b-nl.a); nl.a-=dx; nl.b-=dx; d=e.clientX; nlDraw(); });
  ['pointerup','pointercancel'].forEach(t=>svg.addEventListener(t,()=>{ d=null; }));
  window.addEventListener('resize',()=>{ if(inited.nl) nlDraw(); });
})();
INIT.nl=function(){
  nlAdd({label:'Điểm x = √2 ≈ '+fmt(Math.SQRT2,3),pts:[{x:Math.SQRT2,open:false}],ivs:[]});
  const iv={pts:[],ivs:[{lo:-3,hi:1,loC:true,hiC:false}]}; iv.label=setStr(iv); nlAdd(iv);
  try{ const r=solveIneq('x^2-x-6>=0'); const it={pts:r.pts,ivs:r.ivs}; it.label=pretty('x^2-x-6>=0')+'  ⟺  S = '+setStr(it); nlAdd(it); }catch(e){ console.error(e); nlList(); nlDraw(); }
};

