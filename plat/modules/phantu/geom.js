/* Cấu trúc phân tử – hình học (hàm thuần, chạy được trong node): vectơ, miền electron theo VSEPR (AXₙEₘ), lai hóa,
   hướng cặp electron không liên kết, hướng đặt nguyên tử mới, tự thêm H, “Làm đẹp theo VSEPR”, số đo, cis/trans. */
(function(){
const D=window.PT_DATA, M=window.PT_MODEL;
/* ---------- vectơ ---------- */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.sqrt(dot(a,a)), unit=a=>{ const l=len(a)||1; return [a[0]/l,a[1]/l,a[2]/l]; };
const P=a=>[a.x,a.y,a.z], setP=(a,p)=>{ a.x=p[0]; a.y=p[1]; a.z=p[2]; };
const DEG=180/Math.PI;
function perp(u){ const t=Math.abs(u[0])<0.9?[1,0,0]:[0,1,0]; return unit(cross(u,t)); }
function rotAxis(v,k,ang){ const c=Math.cos(ang), s=Math.sin(ang); return add(add(mul(v,c),mul(cross(k,v),s)),mul(k,dot(k,v)*(1-c))); }
/* hệ trực chuẩn từ u (trục chính) và v (hướng phụ) */
function frame(u,v){ const e1=unit(u); let w=sub(v||[0,0,0],mul(e1,dot(v||[0,0,0],e1))); if(len(w)<1e-6) w=perp(e1); const e2=unit(w); return [e1,e2,cross(e1,e2)]; }
const inF=(F,v)=>[dot(v,F[0]),dot(v,F[1]),dot(v,F[2])], outF=(F,c)=>add(add(mul(F[0],c[0]),mul(F[1],c[1])),mul(F[2],c[2]));

/* ---------- hướng lí tưởng theo số miền electron; cặp không liên kết lấp từ cuối danh sách (xích đạo của lưỡng chóp, hai đỉnh đối nhau của bát diện) ---------- */
const s3=Math.sqrt(3)/2, TETA=Math.acos(-1/3);
const TEMPL={
  1:[[1,0,0]],
  2:[[1,0,0],[-1,0,0]],
  3:[[1,0,0],[-0.5,s3,0],[-0.5,-s3,0]],
  4:[[0,0,1],[Math.sin(TETA),0,Math.cos(TETA)],[Math.sin(TETA)*Math.cos(2*Math.PI/3),Math.sin(TETA)*Math.sin(2*Math.PI/3),Math.cos(TETA)],[Math.sin(TETA)*Math.cos(4*Math.PI/3),Math.sin(TETA)*Math.sin(4*Math.PI/3),Math.cos(TETA)]],
  5:[[0,0,1],[0,0,-1],[1,0,0],[-0.5,s3,0],[-0.5,-s3,0]],
  6:[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,1],[0,0,-1]]
};
/* ---------- miền electron ---------- */
function domains(m,i){ const a=m.atoms[i], e=D.get(a.el), n=M.nb(m,i), X=n.length;
  if(e.tm) return {X:X,E:0,n:X,tm:true,axe:'AX'+X};
  if(a.el==='H') return {X:X,E:0,n:X,axe:'AX'+X};
  let usedE=0; n.forEach(x=>{ usedE+=x.d?(x.donor?2:0):x.o; });
  const nonb=e.ve-(a.q||0)-usedE, E=Math.max(0,Math.floor(nonb/2));
  return {X:X,E:E,n:X+E,odd:nonb>0&&nonb%2===1,axe:'AX'+X+(E?'E'+E:'')}; }
const SHAPE={'2,0':'Đường thẳng','3,0':'Tam giác phẳng','2,1':'Gấp khúc (chữ V)','4,0':'Tứ diện','3,1':'Chóp tam giác','2,2':'Gấp khúc (chữ V)','1,3':'Đường thẳng',
  '5,0':'Lưỡng chóp tam giác','4,1':'Bập bênh','3,2':'Chữ T','2,3':'Đường thẳng','6,0':'Bát diện','5,1':'Chóp vuông','4,2':'Vuông phẳng','1,1':'Đường thẳng','1,2':'Đường thẳng','1,0':'Đường thẳng'};
const shape=(X,E)=>X<1?'':(SHAPE[X+','+E]||'');
const HYB={2:'sp',3:'sp²',4:'sp³',5:'sp³d',6:'sp³d²'};
const hyb=d=>d.tm||d.X<2&&d.E===0?'':(HYB[d.n]||'');
/* góc liên kết: giá trị lí tưởng và giá trị tham khảo theo SGK (H₂O 104,5°, NH₃ 107°, SO₂ ≈ 119°) */
const ANG={'2,0':[180],'3,0':[120],'2,1':[119,'< 120°'],'4,0':[109.5],'3,1':[107],'2,2':[104.5],'5,0':[90,'90° và 120°'],'4,1':[90,'≈ 90° và ≈ 120°'],
  '3,2':[90,'≈ 90°'],'2,3':[180],'6,0':[90],'5,1':[90,'≈ 90°'],'4,2':[90]};
function refAngle(X,E){ const r=ANG[X+','+E]; return r?{v:r[0],t:r[1]||null}:null; }
/* góc tham khảo theo từng chất (L11): chỉ ghi khi mọi nguyên tử quanh i giống nhau, không nối tiếp đi đâu và có số liệu – H₂O 104,5°, H₂S 92,1°…;
   nguyên tử trung tâm không có cặp electron không liên kết thì đối xứng nên góc bằng góc lí tưởng. Chất khác: null (khung thông tin chỉ ghi góc lí tưởng, góc đo) */
const REF={'O:HH':104.5,'S:HH':92.1,'Se:HH':90.6,'N:HHH':107,'P:HHH':93.5,'As:HHH':91.8,'O:FF':103.1,'O:ClCl':110.9,'S:ClCl':103,'N:FFF':102.3,'P:FFF':97.8,'P:ClClCl':100.3,'As:ClClCl':98.7,'S:OO':119,'O:OO':116.8};
function refFor(m,i){ const a=m.atoms[i], d=domains(m,i); if(d.tm||d.X<2) return null; const n=M.nb(m,i), e0=m.atoms[n[0].j].el;
  if(n.some(x=>m.atoms[x.j].el!==e0||M.nb(m,x.j).length!==1)) return null; if(!d.E) return refAngle(d.X,0);
  const v=!(a.q||n.some(x=>m.atoms[x.j].q&&a.el!=='O'))&&REF[a.el+':'+e0.repeat(d.X)]; if(v) return {v:v,t:null}; return d.n===6&&d.E===2?refAngle(d.X,d.E):null; }
/* góc dùng khi Làm đẹp cho nguyên tử có cặp electron không liên kết: theo nguyên tố và số H quanh nó */
function tidyAngle(m,i,d){ const r=refFor(m,i); if(r) return r.v; const k=d.X+','+d.E, el=m.atoms[i].el, h=M.nb(m,i).filter(x=>m.atoms[x.j].el==='H').length;
  if(k==='2,2') return el==='O'?[111.5,108.5,104.5][h]:[99,96.5,92.1][h]; if(k==='3,1') return el==='N'?(h===3?107:110):(h===3?93.5:99); return null; }
/* Chế độ VSEPR (đợt 3, Việc 13): thông tin của nguyên tử i nếu là nguyên tử trung tâm.
   Hình học electron theo số miền n (kể cả cặp electron không liên kết); góc lí tưởng theo hình học electron; góc tham khảo theo SGK;
   góc đo: mọi góc X–A–X trên mô hình. Dạng 5, 6 miền (lai hóa sp³d, sp³d²) ngoài chuyên đề 10.1 → ext. */
const EGEOM={2:'Đường thẳng',3:'Tam giác phẳng',4:'Tứ diện',5:'Lưỡng chóp tam giác',6:'Bát diện'};
const IDEAL={2:{v:180},3:{v:120},4:{v:109.5},5:{v:90,t:'90° và 120°'},6:{v:90}};
function vseprInfo(m,i){ const a=m.atoms[i]; if(!a) return null; const e=D.get(a.el), d=domains(m,i);
  if(d.tm) return {central:false,why:'tm',X:d.X};
  if(d.X<2) return {central:false,why:'terminal',X:d.X};
  const n=M.nb(m,i).map(x=>x.j), angs=[];
  for(let p=0;p<n.length;p++) for(let q=p+1;q<n.length;q++) angs.push(angle(m,n[p],i,n[q]));
  const mn=Math.min.apply(null,angs), mx=Math.max.apply(null,angs), avg=angs.reduce((s,v)=>s+v,0)/angs.length;
  return {central:true,X:d.X,E:d.E,n:d.n,axe:d.axe,odd:!!d.odd,eGeom:EGEOM[d.n]||'',shape:shape(d.X,d.E),hyb:hyb(d),
    ideal:IDEAL[d.n]||null,ref:refFor(m,i),measured:{min:mn,max:mx,avg:avg,n:angs.length,list:angs},ext:d.n>=5,el:a.el,ve:e.ve}; }

/* ---------- căn mẫu hướng theo các liên kết đang có ---------- */
function align(T,B,ref){ const k=B.length; if(!k) return {R:T.slice(),free:T.map(()=>true)};
  let best=null, bestS=-1e9;
  for(let p=0;p<T.length;p++){
    const qs=k>=2?T.map((_,q)=>q).filter(q=>q!==p):(T.length>1?[(p+1)%T.length]:[-1]);
    for(const q of qs){
      // một liên kết: hướng mẫu thứ hai rơi vào nửa mặt phẳng chứa ref (so le / zíc zắc, đồng phẳng quanh liên kết đôi)
      const Ft=frame(T[p],q>=0?T[q]:perp(T[p])), Fb=frame(B[0],k>=2?B[1]:(ref||perp(B[0])));
      const R=T.map(t=>outF(Fb,inF(Ft,t)));
      // ghép liên kết với hướng mẫu gần nhất (tham lam)
      const free=R.map(()=>true); let sc=0;
      B.forEach(b=>{ let bi=-1, bd=-2; R.forEach((r,ri)=>{ if(free[ri]){ const d=dot(r,b); if(d>bd){ bd=d; bi=ri; } } }); if(bi>=0){ free[bi]=false; sc+=bd; } });
      if(sc>bestS+1e-9){ bestS=sc; best={R:R,free:free}; }
    } }
  return best; }
function bondDirs(m,i){ const c=P(m.atoms[i]); return M.nb(m,i).map(x=>unit(sub(P(m.atoms[x.j]),c))); }
/* hướng tham chiếu cho nguyên tử chỉ có một liên kết: tránh nhánh của nguyên tử bên cạnh (dạng zíc zắc / so le) */
function twistRef(m,i){ const n=M.nb(m,i); if(n.length!==1) return null; const j=n[0].j, c=P(m.atoms[j]); const o=M.nb(m,j).filter(x=>x.j!==i);
  if(!o.length) return null; const u=unit(sub(c,P(m.atoms[i]))), w=unit(sub(P(m.atoms[o[0].j]),c)); const pp=sub(w,mul(u,dot(w,u))); return len(pp)<1e-6?null:mul(unit(pp),-1); }
/* hướng các cặp electron không liên kết của nguyên tử i */
function lonePairDirs(m,i){ const d=domains(m,i); if(d.tm||!d.E||d.n>6) return []; const B=bondDirs(m,i);
  if(!B.length){ return TEMPL[d.n].slice(0,d.E); }
  const al=align(TEMPL[d.n],B,twistRef(m,i)); if(!al) return []; return al.R.filter((r,ri)=>al.free[ri]).slice(0,d.E); }
/* số miền khi nguyên tử đã đủ hóa trị (dùng khi đặt nguyên tử mới) */
function fullDomains(m,i){ const a=m.atoms[i], e=D.get(a.el); const n=M.nb(m,i), X=n.length;
  if(e.tm||e.metal) return Math.min(6,Math.max(X+1,2));
  const t=M.valenceTarget(m,i), us=M.used(m,i), miss=t==null?1:Math.max(1,t-us);
  const Xf=X+miss, Ef=Math.max(0,Math.floor((e.ve-(a.q||0)-(t==null?us+1:Math.max(t,us+1)))/2));
  return Math.max(2,Math.min(6,Xf+Ef)); }
/* hướng đặt nguyên tử mới nối vào i */
function freeDir(m,i,prefer){ const B=bondDirs(m,i); if(!B.length) return unit(prefer||[1,0,0]);
  const n=Math.max(B.length+1,fullDomains(m,i)); const T=TEMPL[Math.min(6,n)]||TEMPL[6];
  const al=align(T,B,twistRef(m,i)); if(!al) return perp(B[0]);
  const cand=al.R.filter((r,ri)=>al.free[ri]); if(!cand.length) return mul(unit(B.reduce((s,b)=>add(s,b),[0,0,0])),-1);
  if(prefer){ const pu=unit(prefer); cand.sort((x,y)=>dot(y,pu)-dot(x,pu)); }
  return cand[0]; }
/* độ dài liên kết: tổng bán kính cộng hóa trị, rút ngắn theo bậc */
function bondLen(e1,e2,o){ const r=D.get(e1).rc+D.get(e2).rc; return r*(o===3?0.78:o===2?0.87:1); }
/* thêm nguyên tử el nối vào i (prefer: hướng ưu tiên, chọn trong các hướng VSEPR còn trống) */
function attach(m,i,el,o,prefer){ const a=m.atoms[i], dir=freeDir(m,i,prefer), L=bondLen(a.el,el,o||1); const j=M.addAtom(m,el,add(P(a),mul(dir,L))); M.setBond(m,i,j,o||1); return j; }
/* tự thêm H cho mọi nguyên tử (hoặc danh sách idx) còn thiếu hóa trị */
function addHydrogens(m,idx){ const list=idx||m.atoms.map((_,i)=>i), added=[];
  list.forEach(i=>{ if(m.atoms[i].el==='H') return; let k=M.missingH(m,i); while(k-->0) added.push(attach(m,i,'H',1)); });
  return added; }
function removeHydrogens(m,idx){ const set=new Set(idx||m.atoms.map((_,i)=>i)), del=[];
  m.atoms.forEach((a,i)=>{ if(a.el==='H'){ const n=M.nb(m,i); if(n.length===1&&set.has(n[0].j)&&m.atoms[n[0].j].el!=='H') del.push(i); } });
  return M.removeAtoms(m,del); }

/* Tự thêm / bỏ H chỉ trên các nguyên tử nặng trong idx (chế độ Dựng, sau mỗi thao tác): số H cần = hóa trị thường gặp nhỏ nhất
   đủ chứa các liên kết với nguyên tử nặng − các liên kết đó. Không đụng tọa độ nguyên tử nặng; kim loại, khí hiếm bỏ qua.
   opt.toward[i]: hướng ưu tiên bỏ H (H gần hướng đó nhất bị bỏ trước); opt.tidy: có thay đổi thì đặt lại H theo VSEPR (relax, giữ nguyên tử nặng).
   Trả {added:[chỉ số H mới], removed:số H bỏ, map:[chỉ số cũ → mới, -1 nếu bị bỏ]}. */
function fixHydrogens(m,idx,opt){ opt=opt||{}; const want=[], seen=new Set(), del=[], add=[];
  (idx||[]).forEach(i=>{ if(i>=0&&i<m.atoms.length&&m.atoms[i].el!=='H'&&!seen.has(i)){ seen.add(i); want.push(i); } });
  want.forEach(i=>{ const e=D.get(m.atoms[i].el); if(e.metal||e.noble) return; const ops=M.valOptions(m,i); if(!ops||!ops.length) return;
    const n=M.nb(m,i), hs=n.filter(x=>m.atoms[x.j].el==='H'&&M.nb(m,x.j).length===1).map(x=>x.j);
    const heavy=n.reduce((s,x)=>s+(x.d||hs.indexOf(x.j)>=0?0:x.o),0), t=ops.find(v=>v>=heavy), need=t==null?0:t-heavy;
    if(hs.length>need){ const tw=opt.toward&&opt.toward[i], c=P(m.atoms[i]); const list=hs.slice();
      if(tw){ const u=unit(tw), d=j=>dot(unit(sub(P(m.atoms[j]),c)),u); list.sort((a,b)=>d(b)-d(a)); } else list.reverse();
      list.slice(0,hs.length-need).forEach(j=>del.push(j)); }
    else if(hs.length<need) add.push([i,need-hs.length]); });
  const map=del.length?M.removeAtoms(m,del):m.atoms.map((_,i)=>i), added=[];
  add.forEach(([i,k])=>{ const ni=map[i]; while(k-->0) added.push(attach(m,ni,'H',1)); });
  if(opt.tidy&&(added.length||del.length)){ const fixed=[]; m.atoms.forEach((a,i)=>{ if(a.el!=='H') fixed.push(i); }); relax(m,{fixed:fixed,iters:opt.iters||160}); }
  return {added:added,removed:del.length,map:map}; }

/* Gắn nhanh nhóm (Việc 9) vào nguyên tử i: nếu i có H đầu mạch thì nhóm thay H đó (đúng hướng H cũ), không thì đặt theo hướng VSEPR còn trống.
   Nhóm: CH3, OH, NH2, COOH (C(=O)OH), C6H5 (vòng benzene, liên kết đôi – đơn xen kẽ, phẳng). Trả {first: nguyên tử nối với i, atoms:[chỉ số mới]}. */
const GROUPS=['CH3','OH','NH2','COOH','C6H5'];
function attachGroup(m,i,gid){ if(GROUPS.indexOf(gid)<0||!m.atoms[i]) return null; const A=m.atoms[i], c=P(A);
  const hs=M.nb(m,i).filter(x=>m.atoms[x.j].el==='H'&&M.nb(m,x.j).length===1).map(x=>x.j);
  let dir; if(hs.length){ const h=hs[hs.length-1]; dir=unit(sub(P(m.atoms[h]),c)); const mp=M.removeAtoms(m,[h]); i=mp[i]; } else dir=freeDir(m,i);
  const n0=m.atoms.length, first=gid==='OH'?'O':gid==='NH2'?'N':'C';
  const f=M.addAtom(m,first,add(c,mul(dir,bondLen(m.atoms[i].el,first,1)))); M.setBond(m,i,f,1);
  if(gid==='C6H5'){ const R=1.39, ctr=add(P(m.atoms[f]),mul(dir,R)), pv=perp(dir), ids=[f];
    for(let k=1;k<6;k++){ const t=k*Math.PI/3; ids.push(M.addAtom(m,'C',add(ctr,add(mul(dir,-R*Math.cos(t)),mul(pv,R*Math.sin(t)))))); }
    for(let k=0;k<6;k++) M.setBond(m,ids[k],ids[(k+1)%6],k%2?1:2);
    for(let k=1;k<6;k++){ const p=P(m.atoms[ids[k]]); const hp=add(p,mul(unit(sub(p,ctr)),bondLen('C','H',1))); M.setBond(m,ids[k],M.addAtom(m,'H',hp),1); } }
  else if(gid==='COOH'){ attach(m,f,'O',2); const o=attach(m,f,'O',1); attach(m,o,'H',1); }
  else { let k=gid==='CH3'?3:gid==='NH2'?2:1; while(k-->0) attach(m,f,'H',1); }
  const atoms=[]; for(let j=n0;j<m.atoms.length;j++) atoms.push(j); return {first:f,atom:i,atoms:atoms}; }

/* ---------- số đo ---------- */
const dist=(m,i,j)=>len(sub(P(m.atoms[i]),P(m.atoms[j])));
function angleV(u,v){ const c=dot(u,v)/((len(u)*len(v))||1); return Math.acos(Math.max(-1,Math.min(1,c)))*DEG; }
const angle=(m,i,j,k)=>angleV(sub(P(m.atoms[i]),P(m.atoms[j])),sub(P(m.atoms[k]),P(m.atoms[j])));
function dihedralP(p0,p1,p2,p3){ const b0=sub(p0,p1), b1=unit(sub(p2,p1)), b2=sub(p3,p2);
  const v=sub(b0,mul(b1,dot(b0,b1))), w=sub(b2,mul(b1,dot(b2,b1))); const x=dot(v,w), y=dot(cross(b1,v),w); return Math.atan2(y,x)*DEG; }
const dihedral=(m,i,j,k,l)=>dihedralP(P(m.atoms[i]),P(m.atoms[j]),P(m.atoms[k]),P(m.atoms[l]));

/* ---------- Làm đẹp theo VSEPR: lò xo độ dài liên kết, góc (khoảng cách 1–3), phẳng quanh liên kết đôi (1–4), đẩy nhau ---------- */
function targetAngle(m,c,a,b,cur){ const d=domains(m,c);
  if(d.tm||d.n===5||d.n===6){ const set=d.tm?(d.X===4?(cur<140&&cur>100?[109.5]:[90,180]):[90,120,180]):(d.n===5?[90,120,180]:[90,180]);
    let best=set[0]; set.forEach(s=>{ if(Math.abs(s-cur)<Math.abs(best-cur)) best=s; }); return best; }
  const ta=tidyAngle(m,c,d); if(ta) return ta; const r=refAngle(d.X,d.E); if(r) return r.v; return {2:180,3:120,4:109.5}[d.n]||109.5; }
function relax(m,opt){ opt=opt||{}; const N=m.atoms.length; if(N<2) return m; const it=opt.iters||300, fixed=new Set(opt.fixed||[]);
  const X=m.atoms.map(P);
  // tách nguyên tử trùng chỗ (tất định)
  for(let i=0;i<N;i++) for(let j=i+1;j<N;j++) if(len(sub(X[i],X[j]))<1e-3){ X[j]=add(X[j],[0.11*((j*7)%5-2),0.13*((j*3)%5-2),0.17]); }
  const near=new Set(), key=(i,j)=>i<j?i+'_'+j:j+'_'+i, S=[];
  // liên kết cho nhận của phức giữ độ dài đang có (bảng độ dài của phức ở crystal.js), chỉ tính lại khi độ dài đó vô lí (L09)
  const Lb=m.bonds.map(b=>{ const L=bondLen(m.atoms[b.a].el,m.atoms[b.b].el,b.d?1:b.o); if(!b.d) return L; const cur=len(sub(X[b.a],X[b.b])); return cur>L*0.75&&cur<L*1.35?cur:L; });
  // vòng nhỏ (L08): trong vòng 3 cạnh góc do ba độ dài quyết định, vòng 4 cạnh góc 90°; góc ngoài vòng mở rộng hơn
  const inSmall=(c,a,b)=>M.bondIndex(m,a,b)>=0?3:M.nb(m,a).some(x=>x.j!==c&&M.bondIndex(m,x.j,b)>=0)?4:0;
  m.bonds.forEach((b,k)=>{ S.push({i:b.a,j:b.b,L:Lb[k],w:1}); near.add(key(b.a,b.b)); });
  // hai nguyên tử đều giữ cố định (Tự thêm H chỉ đặt lại H) thì dùng khoảng cách thật, không dùng độ dài chuẩn
  const Lof=(i,j)=>{ if(fixed.has(i)&&fixed.has(j)) return len(sub(X[i],X[j])); const k=M.bondIndex(m,i,j); return k>=0?Lb[k]:1.5; };
  const angSpr=[];
  m.atoms.forEach((_,c)=>{ const n=M.nb(m,c).map(x=>x.j); for(let p=0;p<n.length;p++) for(let q=p+1;q<n.length;q++){ angSpr.push([n[p],c,n[q]]); near.add(key(n[p],n[q])); } });
  const sml=m.atoms.map(()=>0); angSpr.forEach(s=>{ s.rg=inSmall(s[1],s[0],s[2]); if(s.rg&&(!sml[s[1]]||s.rg<sml[s[1]])) sml[s[1]]=s.rg; });
  // đỉnh chung của nhiều vòng nhỏ (P₄, cubane): để độ dài và lực đẩy quyết định
  angSpr.forEach(s=>{ const c=s[1], k=sml[c]; if(!k) return; const d=domains(m,c); if(s.rg===3) s.skip=true; else if(s.rg===4) s.fx=90;
    else if(d.n===3&&d.X===3) s.fx=k===3?150:135; else { const hh=m.atoms[s[0]].el==='H'&&m.atoms[s[2]].el==='H', inR=angSpr.some(t=>t[1]===c&&t.rg&&(t[0]===s[0]||t[2]===s[0]||t[0]===s[2]||t[2]===s[2])); s.fx=k===3?(inR?118:115):(inR?116:109); } });
  const tors=[];
  m.bonds.forEach(b=>{ if(b.o!==2||sml[b.a]&&sml[b.b]) return; M.nb(m,b.a).filter(x=>x.j!==b.b).forEach(x=>M.nb(m,b.b).filter(y=>y.j!==b.a).forEach(y=>{ tors.push([x.j,b.a,b.b,y.j]); near.add(key(x.j,y.j)); })); });
  for(let t=0;t<it;t++){
    const F=X.map(()=>[0,0,0]);
    const spring=(i,j,L,w)=>{ const d=sub(X[i],X[j]), l=len(d)||1e-6, f=w*(l-L)/l; F[i]=sub(F[i],mul(d,f)); F[j]=add(F[j],mul(d,f)); };
    S.forEach(s=>spring(s.i,s.j,s.L,s.w));
    if(t%10===0) angSpr.forEach(s=>{ s.th=s.fx||targetAngle(m,s[1],s[0],s[2],angleV(sub(X[s[0]],X[s[1]]),sub(X[s[2]],X[s[1]]))); });
    angSpr.forEach(s=>{ if(s.skip) return; const a=Lof(s[0],s[1]), b=Lof(s[2],s[1]), th=(s.th||109.5)/DEG; let L=Math.sqrt(a*a+b*b-2*a*b*Math.cos(th));
      spring(s[0],s[2],L,0.6);
      // góc 180°: lò xo 1–3 gần như hết tác dụng khi gần thẳng hàng, nên kéo thẳng mỗi đầu về điểm đối xứng qua tâm
      if((s.th||0)>=179){ const C=X[s[1]]; [[s[0],s[2],a],[s[2],s[0],b]].forEach(([i,j,Li])=>{ const tg=add(C,mul(unit(sub(C,X[j])),Li)); F[i]=add(F[i],mul(sub(tg,X[i]),0.5)); }); } });
    tors.forEach(s=>{ const ph=dihedralP(X[s[0]],X[s[1]],X[s[2]],X[s[3]]), cis=Math.abs(ph)<90;
      const L1=Lof(s[0],s[1]), L=Lof(s[1],s[2]), L2=Lof(s[3],s[2]), c60=0.5, s60=s3;
      const c=[-L1*c60,L1*s60], d=[L+L2*c60,(cis?1:-1)*L2*s60]; spring(s[0],s[3],Math.hypot(d[0]-c[0],d[1]-c[1]),0.35); });
    if(t%5===0||N<60){ for(let i=0;i<N;i++) for(let j=i+1;j<N;j++){ if(near.has(key(i,j))) continue; const d=sub(X[i],X[j]), l=len(d), Rm=0.72*(D.get(m.atoms[i].el).rv+D.get(m.atoms[j].el).rv);
      if(l<Rm){ const f=0.25*(l-Rm)/(l||1e-6); F[i]=sub(F[i],mul(d,f)); F[j]=add(F[j],mul(d,f)); } } }
    const step=t<it*0.7?0.25:0.12;
    for(let i=0;i<N;i++){ if(fixed.has(i)) continue; let dv=mul(F[i],step); const l=len(dv); if(l>0.2) dv=mul(dv,0.2/l); X[i]=add(X[i],dv); }
  }
  m.atoms.forEach((a,i)=>setP(a,X[i])); return m; }

/* ---------- cis / trans quanh liên kết đôi ---------- */
function sig(m,j,parent,depth){ if(depth<=0) return m.atoms[j].el; const ch=M.nb(m,j).filter(x=>x.j!==parent).map(x=>x.o+sig(m,x.j,j,depth-1)).sort(); return m.atoms[j].el+(ch.length?'('+ch.join(',')+')':''); }
const ZNUM=s=>D.get(s).Z;
/* nhóm "lớn hơn" ở mỗi đầu: nhiều nguyên tử hơn, rồi Z lớn hơn */
function bigger(m,j,parent){ let n=0; const seen=new Set([parent]); const st=[j]; while(st.length){ const x=st.pop(); if(seen.has(x)) continue; seen.add(x); n++; M.nb(m,x).forEach(y=>{ if(!seen.has(y.j)) st.push(y.j); }); } return n*200+ZNUM(m.atoms[j].el); }
function inRing(m,a,b){ // có đường đi từ a tới b không qua liên kết a–b?
  const seen=new Set([a]), st=M.nb(m,a).filter(x=>x.j!==b).map(x=>x.j); while(st.length){ const x=st.pop(); if(x===b) return true; if(seen.has(x)) continue; seen.add(x); M.nb(m,x).forEach(y=>{ if(!seen.has(y.j)) st.push(y.j); }); } return false; }
function cisTrans(m,k){ const b=m.bonds[k]; if(!b||b.o!==2) return {ok:false,why:'not-double'};
  const A=M.nb(m,b.a).filter(x=>x.j!==b.b), B=M.nb(m,b.b).filter(x=>x.j!==b.a);
  if(A.length!==2||B.length!==2) return {ok:false,why:'not-2'};
  const sa=A.map(x=>sig(m,x.j,b.a,6)), sb=B.map(x=>sig(m,x.j,b.b,6));
  if(sa[0]===sa[1]) return {ok:false,why:'same',side:b.a,same:A.map(x=>x.j)};
  if(sb[0]===sb[1]) return {ok:false,why:'same',side:b.b,same:B.map(x=>x.j)};
  const ra=bigger(m,A[0].j,b.a)>=bigger(m,A[1].j,b.a)?A[0].j:A[1].j, rb=bigger(m,B[0].j,b.b)>=bigger(m,B[1].j,b.b)?B[0].j:B[1].j;
  const ph=dihedral(m,ra,b.a,b.b,rb); return {ok:true,type:Math.abs(ph)<90?'cis':'trans',ref:[ra,rb],phi:ph,ring:inRing(m,b.a,b.b)}; }
/* đổi cis ↔ trans: quay nửa phân tử phía b.b 180° quanh trục liên kết đôi */
function flipCisTrans(m,k){ const b=m.bonds[k]; if(!b||b.o!==2) return false; if(inRing(m,b.a,b.b)) return false;
  const side=new Set(), st=[b.b]; while(st.length){ const x=st.pop(); if(side.has(x)) continue; side.add(x); M.nb(m,x).forEach(y=>{ if(y.j!==b.a&&!side.has(y.j)) st.push(y.j); }); }
  const o=P(m.atoms[b.a]), ax=unit(sub(P(m.atoms[b.b]),o));
  side.forEach(i=>{ setP(m.atoms[i],add(o,rotAxis(sub(P(m.atoms[i]),o),ax,Math.PI))); }); return true; }

/* ---------- σ / π (đợt 3, Việc 14): liên kết đơn 1σ; đôi 1σ + 1π; ba 1σ + 2π; liên kết cho – nhận 1σ ---------- */
function sigmaPi(m){ let sg=0, pi=0; const bonds=m.bonds.map((b,k)=>{ const o=b.d?1:(b.o||1); sg+=1; pi+=o-1; return {k:k,s:1,p:o-1}; }); return {sigma:sg,pi:pi,bonds:bonds}; }

/* ---------- nhóm thế quanh liên kết đôi (đợt 3, Việc 15) ---------- */
/* công thức của nhóm thế bắt đầu ở nguyên tử j, không đi ngược qua parent (vd. −CH₃, −C₂H₅, −Cl, −H) */
function fragFormula(m,j,parent){ const seen=new Set([parent]), st=[j], c={}; while(st.length){ const x=st.pop(); if(seen.has(x)) continue; seen.add(x); const el=m.atoms[x].el; c[el]=(c[el]||0)+1;
    M.nb(m,x).forEach(y=>{ if(!seen.has(y.j)) st.push(y.j); }); }
  const ks=Object.keys(c).sort((x,y)=>x==='C'?-1:y==='C'?1:x==='H'?-1:y==='H'?1:(x<y?-1:1));
  return ks.map(k=>k+(c[k]>1?M.sub(c[k]):'')).join(''); }
/* chi tiết cis/trans của liên kết k: nhóm a, b trên nguyên tử thứ nhất, c, d trên nguyên tử thứ hai; kết luận hoặc lí do */
function ctDetail(m,k){ const b=m.bonds[k]; if(!b) return null; const A=m.atoms[b.a], B=m.atoms[b.b];
  const r=cisTrans(m,k), sideA=M.nb(m,b.a).filter(x=>x.j!==b.b).map(x=>({j:x.j,f:fragFormula(m,x.j,b.a)})), sideB=M.nb(m,b.b).filter(x=>x.j!==b.a).map(x=>({j:x.j,f:fragFormula(m,x.j,b.b)}));
  const cc=A.el==='C'&&B.el==='C'&&b.o===2;
  const out={k:k,a:b.a,b:b.b,cc:cc,o:b.o,sideA:sideA,sideB:sideB,ok:!!r.ok,why:r.why||null,type:r.ok?r.type:null,ring:b.o===2&&inRing(m,b.a,b.b),phi:r.phi};
  if(r.why==='same') out.sameAt=r.side;
  return out; }
/* các liên kết C=C ngoài vòng có đồng phân hình học: [{k, type}] – dùng để ghi nhãn cis / trans trên hình */
function ctLabels(m){ const r=[]; m.bonds.forEach((b,k)=>{ if(b.o!==2||m.atoms[b.a].el!=='C'||m.atoms[b.b].el!=='C') return; const c=cisTrans(m,k); if(c.ok&&!c.ring) r.push({k:k,type:c.type}); }); return r; }

/* đẩy hai mảnh chứa a và b ra xa nhau (L18, sau khi xóa liên kết a–b): mảnh nhỏ hơn dời theo hướng a → b tới khi hai nguyên tử gần nhất của hai mảnh cách nhau ≥ gap; còn nối bằng đường khác thì thôi */
function separate(m,a,b,gap){ const reach=i=>{ const s=new Set([i]), st=[i]; while(st.length) M.nb(m,st.pop()).forEach(x=>{ if(!s.has(x.j)){ s.add(x.j); st.push(x.j); } }); return s; };
  let A=reach(a), B=reach(b); if(A.has(b)) return false; let u=sub(P(m.atoms[b]),P(m.atoms[a])); u=len(u)>1e-6?unit(u):[1,0,0]; if(B.size>A.size){ const t=A; A=B; B=t; u=mul(u,-1); }
  const dmin=()=>{ let d=1e9; A.forEach(i=>B.forEach(j=>{ d=Math.min(d,len(sub(P(m.atoms[i]),P(m.atoms[j])))); })); return d; };
  for(let k=0;k<80&&dmin()<gap;k++) B.forEach(j=>setP(m.atoms[j],add(P(m.atoms[j]),mul(u,0.2)))); return true; }
/* nguyên tử i còn chỗ để gắn thêm một liên kết đơn (có H thay được hoặc chưa hết hóa trị) – L17 */
function hasRoom(m,i){ const a=m.atoms[i]; if(!a) return false; const n=M.nb(m,i), ops=M.valOptions(m,i); if(a.el==='H') return !n.length&&!!ops&&ops[0]>0;
  if(n.some(x=>m.atoms[x.j].el==='H'&&M.nb(m,x.j).length===1)) return true; if(D.get(a.el).tm) return n.length<6; return !!ops&&ops.length>0&&M.used(m,i)<Math.max.apply(null,ops); }

/* tâm hình học và bán kính bao */
function bounds(m){ if(!m.atoms.length) return {c:[0,0,0],r:1}; const c=mul(m.atoms.reduce((s,a)=>add(s,P(a)),[0,0,0]),1/m.atoms.length);
  let r=0; m.atoms.forEach(a=>{ r=Math.max(r,len(sub(P(a),c))+D.get(a.el).rv*0.6); }); return {c:c,r:Math.max(r,1.2)}; }

window.PT_GEOM={sub,add,mul,dot,cross,len,unit,rotAxis,perp,P,TEMPL,domains,shape,hyb,refAngle,refFor,separate,hasRoom,vseprInfo,EGEOM,lonePairDirs,freeDir,bondLen,attach,addHydrogens,removeHydrogens,fixHydrogens,attachGroup,GROUPS,
  dist,angle,dihedral,relax,cisTrans,flipCisTrans,inRing,bounds,sigmaPi,fragFormula,ctDetail,ctLabels};
})();
