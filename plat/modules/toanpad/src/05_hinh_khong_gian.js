/* ================= HÌNH KHÔNG GIAN ================= */
const SOL={
  box:{dims:[['a','AB',4],['b','AD',3],['c','AA′',2.5]],names:['A','B','C','D','A′','B′','C′','D′'],
    build:d=>({V:[[0,0,0],[d.a,0,0],[d.a,d.b,0],[0,d.b,0],[0,0,d.c],[d.a,0,d.c],[d.a,d.b,d.c],[0,d.b,d.c]],F:[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]})},
  pyr:{dims:[['a','Cạnh đáy',4],['h','Chiều cao',4]],names:['A','B','C','D','S'],
    build:d=>({V:[[-d.a/2,-d.a/2,0],[d.a/2,-d.a/2,0],[d.a/2,d.a/2,0],[-d.a/2,d.a/2,0],[0,0,d.h]],F:[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]]})},
  prism:{dims:[['a','Cạnh đáy',4],['h','Chiều cao',4]],names:['A','B','C','A′','B′','C′'],
    build:d=>{const k=d.a*Math.sqrt(3)/2;return {V:[[0,0,0],[d.a,0,0],[d.a/2,k,0],[0,0,d.h],[d.a,0,d.h],[d.a/2,k,d.h]],F:[[0,1,2],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]]};}},
  tet:{dims:[['a','Cạnh',4]],names:['A','B','C','D'],
    build:d=>({V:[[0,0,0],[d.a,0,0],[d.a/2,d.a*Math.sqrt(3)/2,0],[d.a/2,d.a*Math.sqrt(3)/6,d.a*Math.sqrt(2/3)]],F:[[0,1,2],[0,1,3],[1,2,3],[2,0,3]]})},
  free:{dims:[],names:[],build:()=>({V:[],F:[]})}
};
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(a[0],a[1],a[2])};
const YAW0=-2.0, PITCH0=0.3;
let so={kind:'box',d:{},yaw:YAW0,pitch:PITCH0,sel:[],m:null,tool:'measure',up:[],us:[],uf:[],uid:0,c:[0,0,0],k:40};
const SNEED={measure:2,seg:2,mid:2,plane:3};
const SHINT={seg:'Bấm lần lượt hai điểm trên hình để nối. Gõ tên nhiều điểm (ABCD) sẽ nối thành đường gấp khúc AB, BC, CD.',poly:'Bấm lần lượt các đỉnh theo thứ tự, rồi bấm Hoàn tất hoặc bấm lại đỉnh đầu tiên.',plane:'Bấm ba điểm không thẳng hàng để dựng mặt phẳng đi qua chúng.',pyr:'Bấm đỉnh chóp trước, sau đó bấm lần lượt các đỉnh đáy, rồi bấm Hoàn tất. Khi gõ tên: S.ABCD.',mid:'Bấm hai điểm để dựng trung điểm.',measure:'Bấm hai điểm để đo khoảng cách giữa chúng.'};
const c3=p=>'('+fmt(p[0],2)+' ; '+fmt(p[1],2)+' ; '+fmt(p[2],2)+')';
function areaVec(V,f){ let s=[0,0,0]; for(let i=0;i<f.length;i++){ const c=V3.cross(V[f[i]],V[f[(i+1)%f.length]]); s[0]+=c[0]/2;s[1]+=c[1]/2;s[2]+=c[2]/2; } return s; }
function solidModel(){
  const def=SOL[so.kind], m=def.build(so.d), V=m.V, n=V.length;
  const c=n?[0,1,2].map(k=>V.reduce((a,v)=>a+v[k],0)/n):[0,0,0];
  let vol=0,area=0;
  const F=m.F.map(f=>{ let g=f.slice(); let av=areaVec(V,g); const t=V3.dot(av,V3.sub(V[g[0]],c)); if(t<0){ g.reverse(); } vol+=Math.abs(t)/3; area+=V3.len(av); return g; });
  const E=new Map(); F.forEach((f,fi)=>{ for(let i=0;i<f.length;i++){ const a=f[i],b=f[(i+1)%f.length],k=Math.min(a,b)+'-'+Math.max(a,b); if(!E.has(k)) E.set(k,{a:a,b:b,f:[]}); E.get(k).f.push(fi); } });
  so.m={V:V,F:F,E:Array.from(E.values()),c:c,vol:vol,area:area,names:def.names};
}
function solidPts(){
  const m=so.m, out=[], map={};
  m.V.forEach((v,i)=>{ const o={id:'v'+i,name:m.names[i],p:v,user:false}; out.push(o); map[o.id]=o; });
  so.up.forEach(u=>{ let p=u.p; if(u.t==='mid'){ const a=map[u.a], b=map[u.b]; if(!a||!b) return; p=[(a.p[0]+b.p[0])/2,(a.p[1]+b.p[1])/2,(a.p[2]+b.p[2])/2]; }
    const o={id:u.id,name:u.name,p:p,user:true,u:u}; out.push(o); map[o.id]=o; });
  out.map=map; return out;
}
function solidName(){
  const used=new Set(so.m.names.concat(so.up.map(u=>u.name)));
  const pool=(so.kind==='free'?'ABCDEFGHIJKLMNPQRSTUV':'MNPQIJKEFGHRTUVLXYZ').split('');
  for(let r=0;r<5;r++) for(const ch of pool){ const nm=ch+(r?'₁₂₃₄'[r-1]:''); if(!used.has(nm)) return nm; }
  return 'P'+so.uid;
}
function rot(p){
  const c=so.c, x=p[0]-c[0], y=p[1]-c[1], z=p[2]-c[2], cy=Math.cos(so.yaw), sy=Math.sin(so.yaw), cp=Math.cos(so.pitch), sp=Math.sin(so.pitch);
  const x1=x*cy-y*sy, y1=x*sy+y*cy;
  return [x1, y1*cp-z*sp, y1*sp+z*cp];
}
function solidDraw(){
  const m=so.m; if(!m) return;
  const pts=solidPts(), axes=$('#solidAxes').checked, f1=v=>v.toFixed(1);
  let hiC=[1,1,1], loC=[0,0,0];
  pts.forEach(o=>{ for(let k=0;k<3;k++){ hiC[k]=Math.max(hiC[k],o.p[k]); loC[k]=Math.min(loC[k],o.p[k]); } });
  const L=Math.max(3,Math.ceil(Math.max(hiC[0],hiC[1],hiC[2])+1)), ex=[0,1,2].map(k=>{ const e=[0,0,0]; e[k]=1; return e; });
  const mul=(e,t)=>[e[0]*t,e[1]*t,e[2]*t];
  so.c=m.V.length?m.c:[L/4,L/4,L/4];
  let rad=1; pts.forEach(o=>{ rad=Math.max(rad,V3.len(V3.sub(o.p,so.c))); });
  if(axes){ ex.forEach((e,k)=>{ rad=Math.max(rad,V3.len(V3.sub(mul(e,L+0.5),so.c)),V3.len(V3.sub(mul(e,Math.floor(loC[k])),so.c))); }); rad=Math.max(rad,V3.len(so.c)); }
  so.k=190/rad;
  const pr=p=>{ const r=rot(p); return [300+r[0]*so.k,225-r[2]*so.k]; };
  const seg=(a,b,c)=>'<line class="'+c+'" x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'"/>';
  let h='';
  if(axes){
    const O=pr([0,0,0]);
    ex.forEach((e,k)=>{
      const tip=pr(mul(e,L)), lo=Math.floor(loC[k]);
      if(lo<0) h+=seg(pr(mul(e,lo)),O,'axn');
      h+=seg(O,tip,'axl');
      const dx=tip[0]-O[0], dy=tip[1]-O[1], d=Math.hypot(dx,dy);
      if(d>8){ const ux=dx/d, uy=dy/d; h+='<path class="axt" d="M'+f1(tip[0])+' '+f1(tip[1])+' L'+f1(tip[0]-ux*11-uy*4)+' '+f1(tip[1]-uy*11+ux*4)+' L'+f1(tip[0]-ux*11+uy*4)+' '+f1(tip[1]-uy*11-ux*4)+' Z"/>';
        h+='<text class="axx" x="'+f1(tip[0]+ux*14)+'" y="'+f1(tip[1]+uy*14+5)+'" text-anchor="middle">'+'xyz'[k]+'</text>'; }
      if(L<=16) for(let t=1;t<L;t++){ const q=pr(mul(e,t)); h+='<circle class="axt" cx="'+f1(q[0])+'" cy="'+f1(q[1])+'" r="1.8"/>'; }
    });
    if(!pts.some(o=>V3.len(o.p)<1e-9)) h+='<text class="axx" x="'+f1(O[0]-10)+'" y="'+f1(O[1]+16)+'" text-anchor="middle">O</text>';
  }
  const P={}; pts.forEach(o=>{ P[o.id]=pr(o.p); });
  const R=m.V.map(rot), VP=m.V.map((v,i)=>P['v'+i]);
  const vis=m.F.map(f=>{ const nrm=V3.cross(V3.sub(R[f[1]],R[f[0]]),V3.sub(R[f[2]],R[f[0]])); return nrm[1]<-1e-9; });
  const showH=$('#solidHidden').checked, fill=$('#solidFill').checked;
  if(showH) m.E.forEach(e=>{ if(!e.f.some(i=>vis[i])) h+=seg(VP[e.a],VP[e.b],'eh'); });
  if(fill) m.F.forEach((f,i)=>{ if(vis[i]) h+='<polygon class="face" points="'+f.map(v=>f1(VP[v][0])+','+f1(VP[v][1])).join(' ')+'"/>'; });
  so.uf.forEach(f=>{ if(!f.ids.every(i=>P[i])) return; const poly=(ids,c)=>'<polygon class="'+c+'" points="'+ids.map(i=>f1(P[i][0])+','+f1(P[i][1])).join(' ')+'"/>';
    if(f.type==='plane'){ const q=planePatch(f.ids.map(i=>pts.map[i].p)); if(q) h+='<polygon class="uplane" points="'+q.map(pr).map(z=>f1(z[0])+','+f1(z[1])).join(' ')+'"/>'; }
    else if(f.type==='pyr'){ h+=poly(f.ids.slice(1),'uface'); f.ids.slice(1).forEach(i=>{ h+=seg(P[f.ids[0]],P[i],'us'); }); }
    else h+=poly(f.ids,'uface'); });
  m.E.forEach(e=>{ if(e.f.some(i=>vis[i])) h+=seg(VP[e.a],VP[e.b],'e'); });
  so.us.forEach(u=>{ if(P[u.a]&&P[u.b]) h+=seg(P[u.a],P[u.b],'us'); });
  if(so.tool==='measure'&&so.sel.length===2&&P[so.sel[0]]&&P[so.sel[1]]) h+=seg(P[so.sel[0]],P[so.sel[1]],'dl');
  const C2=pr(so.c);
  pts.forEach(o=>{
    const p=P[o.id], dx=p[0]-C2[0], dy=p[1]-C2[1], d=Math.hypot(dx,dy), ox=d>1?dx/d*17:12, oy=d>1?dy/d*17:-12;
    h+='<circle class="v'+(o.user?' up':'')+(so.sel.indexOf(o.id)>=0?' sel':'')+'" cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="4.5"/>';
    h+='<text'+(o.user?' class="upt"':'')+' x="'+f1(p[0]+ox)+'" y="'+f1(p[1]+oy+5)+'" text-anchor="middle">'+esc(o.name)+'</text>';
  });
  pts.forEach(o=>{ const p=P[o.id]; h+='<circle class="hit" data-i="'+o.id+'" cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="15"/>'; });
  if(!pts.length) h+='<text x="300" y="420" text-anchor="middle" style="font-weight:400">Thêm điểm theo tọa độ ở bảng bên để bắt đầu vẽ.</text>';
  $('#solidSvg').innerHTML=h;
}
function solidInfo(){
  const m=so.m, pts=solidPts(), M=pts.map, nm=i=>esc(M[i].name), dist=(a,b)=>V3.len(V3.sub(M[a].p,M[b].p));
  $('#solidRes').innerHTML=m.V.length?'<span>Thể tích <i>V</i> = <b>'+fmt(m.vol,3)+'</b> ;  diện tích toàn phần <i>S</i><sub>tp</sub> = <b>'+fmt(m.area,3)+'</b></span><span>Số đỉnh: '+m.V.length+' ;  số cạnh: '+m.E.length+' ;  số mặt: '+m.F.length+'</span>'
    :'<span class="hint">Chưa có khối nào. Thêm điểm theo tọa độ rồi dùng công cụ để nối đoạn thẳng, dựng trung điểm và mặt.</span>';
  $$('[data-st]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.st===so.tool)));
  $('#solidHint').textContent=SHINT[so.tool];
  const s=so.sel.filter(i=>M[i]), d=$('#solidDist');
  if(so.tool==='measure'&&s.length===2) d.innerHTML='<span><b>'+nm(s[0])+nm(s[1])+'</b> = '+fmt(dist(s[0],s[1]),3)+'</span><span>'+nm(s[0])+c3(M[s[0]].p)+' ;  '+nm(s[1])+c3(M[s[1]].p)+'</span>';
  else if(s.length) d.innerHTML='<span>Đã chọn: <b>'+s.map(nm).join(', ')+'</b>. '+(SNEED[so.tool]?'Còn '+(SNEED[so.tool]-s.length)+' điểm nữa.':'Bấm tiếp các điểm khác, xong thì bấm Hoàn tất.')+'</span>';
  else d.innerHTML='';
  $('#solidDone').hidden=!((so.tool==='poly'&&s.length>=3)||(so.tool==='pyr'&&s.length>=4));
  const box=$('#solidList'); box.innerHTML='';
  const row=(color,text,del)=>{ const r=document.createElement('div'); r.className='item'; r.innerHTML='<span class="dot" style="background:'+color+'"></span><span class="t">'+text+'</span><button class="x" aria-label="Xóa">×</button>'; r.querySelector('.x').addEventListener('click',()=>{ del(); solidInfo(); solidDraw(); }); box.appendChild(r); };
  so.up.forEach(u=>{ const o=M[u.id]; if(!o) return; row(COL[1],'Điểm <b>'+esc(u.name)+'</b>'+c3(o.p)+(u.t==='mid'?', trung điểm '+nm(u.a)+nm(u.b):''),()=>solidDel(u.id)); });
  so.us.forEach(u=>{ if(M[u.a]&&M[u.b]) row(COL[1],'Đoạn <b>'+nm(u.a)+nm(u.b)+'</b> = '+fmt(dist(u.a,u.b),3),()=>{ so.us.splice(so.us.indexOf(u),1); }); });
  so.uf.forEach(f=>{ if(!f.ids.every(i=>M[i])) return; const ps=f.ids.map(i=>M[i].p), del=()=>{ so.uf.splice(so.uf.indexOf(f),1); }, idx=q=>q.map((_,i)=>i);
    if(f.type==='plane'){ const n=V3.cross(V3.sub(ps[1],ps[0]),V3.sub(ps[2],ps[0])); row(COL[3],'Mặt phẳng <b>('+f.ids.map(nm).join('')+')</b>: '+eqStr(n,-V3.dot(n,ps[0])),del); }
    else if(f.type==='pyr'){ const base=ps.slice(1), av=areaVec(base,idx(base)), S=V3.len(av), hgt=S?Math.abs(V3.dot(av,V3.sub(ps[0],base[0])))/S:0; row(COL[2],'Hình chóp <b>'+nm(f.ids[0])+'.'+f.ids.slice(1).map(nm).join('')+'</b>: <i>V</i> = '+fmt(S*hgt/3,3)+' ;  <i>S</i><sub>đáy</sub> = '+fmt(S,3)+' ;  <i>h</i> = '+fmt(hgt,3),del); }
    else { let per=0; ps.forEach((q,i)=>{ per+=V3.len(V3.sub(q,ps[(i+1)%ps.length])); }); row(COL[2],(ps.length===3?'Tam giác':ps.length===4?'Tứ giác':'Đa giác')+' <b>'+f.ids.map(nm).join('')+'</b>: diện tích = '+fmt(V3.len(areaVec(ps,idx(ps))),3)+' ;  chu vi = '+fmt(per,3),del); }
  });
  if(!box.children.length) box.innerHTML='<span class="hint">Chưa vẽ thêm đối tượng nào.</span>';
}
function solidDel(id){
  const gone=new Set([id]); let ch=true;
  while(ch){ ch=false; so.up.forEach(u=>{ if(!gone.has(u.id)&&u.t==='mid'&&(gone.has(u.a)||gone.has(u.b))){ gone.add(u.id); ch=true; } }); }
  so.up=so.up.filter(u=>!gone.has(u.id)); so.us=so.us.filter(s=>!gone.has(s.a)&&!gone.has(s.b)); so.uf=so.uf.filter(f=>!f.ids.some(i=>gone.has(i))); so.sel=so.sel.filter(i=>!gone.has(i));
}
function planePatch(ps){
  const u0=V3.sub(ps[1],ps[0]), n=V3.cross(u0,V3.sub(ps[2],ps[0])); if(V3.len(n)<1e-9) return null;
  const nu=V3.len(u0), u=[u0[0]/nu,u0[1]/nu,u0[2]/nu], v0=V3.cross(n,u), nv=V3.len(v0), v=[v0[0]/nv,v0[1]/nv,v0[2]/nv];
  const g=[0,1,2].map(k=>(ps[0][k]+ps[1][k]+ps[2][k])/3), r=Math.max.apply(null,ps.map(q=>V3.len(V3.sub(q,g))))*1.5+0.6;
  return [[1,1],[-1,1],[-1,-1],[1,-1]].map(c=>[0,1,2].map(k=>g[k]+c[0]*r*u[k]+c[1]*r*v[k]));
}
function eqStr(n,d){
  const nz=n.map(Math.abs).filter(v=>v>1e-9); if(!nz.length) return 'không xác định';
  const m=Math.min.apply(null,nz); let c=n.map(v=>v/m).concat([d/m]); if(c.find(v=>Math.abs(v)>1e-9)<0) c=c.map(v=>-v);
  let s=''; ['x','y','z',''].forEach((t,i)=>{ const v=+c[i].toFixed(3); if(!v) return; const a=Math.abs(v), body=(t&&a===1?'':fmt(a,3))+t; s+=s?(v<0?' − ':' + ')+body:(v<0?'−':'')+body; });
  return s.replace(/([xyz])/g,'<i>$1</i>')+' = 0';
}
function solidApply(tool,ids){
  const u=ids.filter((x,i)=>ids.indexOf(x)===i), M=solidPts().map;
  if(tool==='measure'){ if(u.length!==2) return 'Cần đúng hai điểm khác nhau.'; so.sel=u; return ''; }
  if(tool==='seg'){ if(u.length<2) return 'Cần ít nhất hai điểm khác nhau.'; for(let i=0;i+1<ids.length;i++){ const a=ids[i],b=ids[i+1]; if(a!==b&&!so.us.some(x=>(x.a===a&&x.b===b)||(x.a===b&&x.b===a))) so.us.push({a:a,b:b}); } return ''; }
  if(tool==='mid'){ if(u.length!==2) return 'Cần đúng hai điểm khác nhau.'; so.up.push({id:'u'+(++so.uid),name:solidName(),t:'mid',a:u[0],b:u[1]}); return ''; }
  if(tool==='poly'){ if(u.length<3) return 'Cần ít nhất ba điểm khác nhau.'; so.uf.push({type:'poly',ids:u}); return ''; }
  if(tool==='plane'){ if(u.length!==3) return 'Mặt phẳng cần đúng ba điểm.'; const q=u.map(i=>M[i].p); if(V3.len(V3.cross(V3.sub(q[1],q[0]),V3.sub(q[2],q[0])))<1e-9) return 'Ba điểm thẳng hàng nên không xác định được mặt phẳng.'; so.uf.push({type:'plane',ids:u}); return ''; }
  if(tool==='pyr'){ if(u.length<4) return 'Hình chóp cần một đỉnh và ít nhất ba điểm đáy.'; so.uf.push({type:'pyr',ids:u}); return ''; }
  return '';
}
function solidMsg(e){ const el=$('#solidErr'); el.textContent=e||''; el.hidden=!e; }
function solidFinish(){ const e=solidApply(so.tool,so.sel.slice()); if(so.tool!=='measure'||e) so.sel=[]; solidMsg(e); }
function solidPick(id){
  const t=so.tool, s=so.sel; solidMsg('');
  if(t==='poly'&&s.length>=3&&id===s[0]){ solidFinish(); return; }
  if(t==='pyr'&&s.length>=4&&id===s[1]){ solidFinish(); return; }
  const k=s.indexOf(id); if(k>=0){ s.splice(k,1); return; }
  if(t==='measure'&&s.length===2) so.sel=[];
  so.sel.push(id);
  if(SNEED[t]&&t!=='measure'&&so.sel.length===SNEED[t]) solidFinish();
}
function solidParse(txt){
  const list=[]; solidPts().forEach(o=>list.push(o)); list.sort((a,b)=>b.name.length-a.name.length);
  const t=txt.toUpperCase().replace(/['’`]/g,'′').replace(/[\s,;.\-()]/g,''), ids=[]; let pos=0;
  if(!t) return {err:'Hãy gõ tên các điểm, ví dụ ABC.'};
  while(pos<t.length){ const o=list.find(x=>t.startsWith(x.name.toUpperCase(),pos)); if(!o) return {err:'Không có điểm nào tên "'+t[pos]+'". Hãy thêm điểm đó trước.'}; ids.push(o.id); pos+=o.name.length; }
  return {ids:ids};
}
function solidSet(kind){
  so.kind=kind; so.sel=[]; so.d={}; so.up=[]; so.us=[]; so.uf=[]; if(kind==='free') so.tool='seg';
  $$('[data-solid]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.solid===kind)));
  const box=$('#solidDims'); box.innerHTML='';
  SOL[kind].dims.forEach(dm=>{
    so.d[dm[0]]=dm[2];
    const l=document.createElement('label'); l.className='lab'; l.htmlFor='sd_'+dm[0]; l.textContent=dm[1]+' =';
    const i=document.createElement('input'); i.type='number'; i.className='num'; i.id='sd_'+dm[0]; i.value=dm[2]; i.min='0.1'; i.step='0.5';
    i.addEventListener('input',()=>{ const v=parseFloat(i.value); if(v>0){ so.d[dm[0]]=v; solidModel(); solidInfo(); solidDraw(); } });
    box.appendChild(l); box.appendChild(i);
  });
  solidModel(); solidInfo(); solidDraw();
}
(function(){
  const svg=$('#solidSvg'); let drag=null;
  svg.addEventListener('pointerdown',e=>{ drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,hit:e.target&&e.target.dataset?e.target.dataset.i:undefined}; try{ svg.setPointerCapture(e.pointerId); }catch(_){} });
  svg.addEventListener('pointermove',e=>{ if(!drag) return; so.yaw+=(e.clientX-drag.x)*0.01; so.pitch=Math.max(-1.5,Math.min(1.5,so.pitch+(e.clientY-drag.y)*0.01)); drag.x=e.clientX; drag.y=e.clientY; solidDraw(); });
  svg.addEventListener('pointerup',e=>{ if(!drag) return; const moved=Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>6, hit=drag.hit; drag=null;
    if(!moved&&hit!==undefined){ solidPick(hit); solidInfo(); solidDraw(); } });
  svg.addEventListener('pointercancel',()=>{ drag=null; });
})();
$$('[data-solid]').forEach(b=>b.addEventListener('click',()=>solidSet(b.dataset.solid)));
$$('[data-st]').forEach(b=>b.addEventListener('click',()=>{ so.tool=b.dataset.st; so.sel=[]; solidMsg(''); solidInfo(); solidDraw(); }));
['#solidHidden','#solidFill','#solidAxes'].forEach(s=>$(s).addEventListener('change',solidDraw));
$('#solidDone').addEventListener('click',()=>{ solidFinish(); solidInfo(); solidDraw(); });
function solidGo(){ const r=solidParse($('#solidNames').value); if(r.err){ solidMsg(r.err); return; } so.sel=[]; const e=solidApply(so.tool,r.ids); solidMsg(e); if(!e) $('#solidNames').value=''; solidInfo(); solidDraw(); }
$('#solidGo').addEventListener('click',solidGo);
$('#solidNames').addEventListener('keydown',e=>{ if(e.key==='Enter') solidGo(); });
$('#solidReset').addEventListener('click',()=>{ so.yaw=YAW0; so.pitch=PITCH0; solidDraw(); });
$('#solidClear').addEventListener('click',()=>{ so.up=[]; so.us=[]; so.uf=[]; so.sel=[]; solidInfo(); solidDraw(); });
$('#spAdd').addEventListener('click',()=>{
  const p=['#spx','#spy','#spz'].map(s=>parseFloat($(s).value.replace(',','.'))), er=$('#spErr');
  if(!p.every(v=>isFinite(v)&&Math.abs(v)<=1000)){ er.textContent='Nhập đủ ba tọa độ x, y, z bằng số.'; er.hidden=false; return; }
  er.hidden=true; so.up.push({id:'u'+(++so.uid),name:solidName(),t:'xyz',p:p}); solidInfo(); solidDraw();
});
INIT.solid=function(){
  solidSet('box');
  so.up.push({id:'u'+(++so.uid),name:'M',t:'mid',a:'v5',b:'v6'},{id:'u'+(++so.uid),name:'N',t:'mid',a:'v6',b:'v7'});
  so.us.push({a:'v0',b:'v6'}); so.uf.push({type:'poly',ids:['v2','u1','u2']}); so.tool='seg';
  solidInfo(); solidDraw();
};

