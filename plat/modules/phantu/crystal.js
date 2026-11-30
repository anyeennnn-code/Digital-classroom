/* Cấu trúc phân tử – tinh thể (đợt 4, phiên bản 107). Hàm thuần, chạy được trong node (window.PT_CRYSTAL).
   Tinh thể NaCl: mạng lập phương tâm diện của Cl⁻ lồng mạng lập phương tâm diện của Na⁺ (lệch a/2), hằng số mạng a = 5,64 Å.
   Quy ước ô gốc: ion Cl⁻ ở 8 đỉnh và 6 tâm mặt, ion Na⁺ ở 12 trung điểm cạnh và tâm ô – đếm 8 × 1/8 + 6 × 1/2 = 4 Cl⁻, 12 × 1/4 + 1 = 4 Na⁺.
   Các ion lấy theo lưới nửa ô (bước a/2): chỉ số i, j, k từ 0 tới 2n; (i + j + k) chẵn là Cl⁻, lẻ là Na⁺.
   Ô gốc: ô thứ nhất khi n = 1, 2; ô ở giữa khi n = 3 (để đếm và bấm ion ở giữa khối). */
(function(){
const D=window.PT_DATA;
const A_NACL=5.64;
const SITES=['corner','edge','face','body'];
/* phần của ion thuộc ô gốc theo vị trí */
const W={corner:1/8,edge:1/4,face:1/2,body:1};

function nacl(n){ n=Math.round(+n||1); if(n<1||n>3) throw new Error('n phải là 1, 2 hoặc 3');
  const a=A_NACL, h=a/2, m=2*n, c0=2*Math.floor((n-1)/2), ions=[];
  for(let i=0;i<=m;i++) for(let j=0;j<=m;j++) for(let k=0;k<=m;k++){
    const cl=(i+j+k)%2===0, ion=cl?D.ION['Cl-']:D.ION['Na+'];
    const u=[i-c0,j-c0,k-c0]; let site=null;
    if(u.every(v=>v>=0&&v<=2)){ const nb=u.filter(v=>v===0||v===2).length; site=['body','face','edge','corner'][nb]; }
    ions.push({el:ion.el,q:ion.q,r:ion.r,x:(i-n)*h,y:(j-n)*h,z:(k-n)*h,g:[i,j,k],site:site}); }
  return {type:'nacl',n:n,a:a,c0:c0,ions:ions}; }

/* đếm ion của ô gốc theo vị trí: {Na:{corner,edge,face,body,total}, Cl:{…}}; corner… là số ion, total là số ion tính theo phần thuộc ô */
function countCell(cell){ const r={}; cell.ions.forEach(o=>{ if(!o.site) return; const e=r[o.el]||(r[o.el]={corner:0,edge:0,face:0,body:0,total:0}); e[o.site]++; e.total+=o.w!=null?o.w:W[o.site]; });
  Object.keys(r).forEach(k=>{ r[k].total=Math.round(r[k].total*1e9)/1e9; }); return r; }

const d2=(p,q)=>(p.x-q.x)*(p.x-q.x)+(p.y-q.y)*(p.y-q.y)+(p.z-q.z)*(p.z-q.z);
/* k ion trái dấu gần ion i nhất (khoảng cách nhỏ nhất, sai số 1 %): [{j, d}] – ion ở biên khối có ít hơn k */
/* tinh thể kim loại (q = 0): láng giềng là mọi nguyên tử gần nhất; k mặc định = số phối trí của mạng */
function neighbors(cell,i,k){ k=k||cell.cn||6; const o=cell.ions[i]; if(!o) return [];
  const c=cell.ions.map((p,j)=>({j:j,d:Math.sqrt(d2(o,p)),q:p.q})).filter(x=>x.j!==i&&(o.q?x.q*o.q<0:true)).sort((x,y)=>x.d-y.d);
  if(!c.length) return []; const dm=c[0].d; return c.filter(x=>x.d<=dm*1.01).slice(0,k).map(x=>({j:x.j,d:x.d})); }
/* ion nằm trong khối (đủ 6 láng giềng trong mô hình): không ở mặt ngoài của khối n × n × n */
const inner=(cell,i)=>cell.ions[i].g?cell.ions[i].g.every(v=>v>0&&v<2*cell.n):neighbors(cell,i).length>=cell.cn;

/* cạnh ô mạng: đoạn dài a giữa các nút góc ô, chia theo từng ô để vẽ đúng độ sâu; ref = cạnh của ô gốc */
function edges(cell){ if(cell.edgeList) return cell.edgeList; const a=cell.a, n=cell.n, out=[], P=(i,j,k)=>[(i-n)*a/2,(j-n)*a/2,(k-n)*a/2], c0=cell.c0;
  const isRef=(p,q)=>[p,q].every(g=>g.every(v=>v>=c0&&v<=c0+2));
  for(let x=0;x<=2*n;x+=2) for(let y=0;y<=2*n;y+=2) for(let z=0;z<=2*n;z+=2){
    [[2,0,0],[0,2,0],[0,0,2]].forEach(d=>{ const q=[x+d[0],y+d[1],z+d[2]]; if(q.some(v=>v>2*n)) return;
      out.push({a:P(x,y,z),b:P(q[0],q[1],q[2]),ref:isRef([x,y,z],q)}); }); }
  return out; }

/* đổi thành phân tử cho bộ vẽ: ion là nguyên tử có điện tích, bán kính ion r, không có liên kết */
function toMol(cell){ return {atoms:cell.ions.map(o=>({el:o.el,x:o.x,y:o.y,z:o.z,q:o.q,r:o.r})),bonds:[]}; }

/* công thức đơn giản nhất theo số ion của ô gốc (NaCl) */
function formula(cell){ if(cell.metal) return cell.el; const c=countCell(cell), na=c.Na?c.Na.total:0, cl=c.Cl?c.Cl.total:0; if(!na||!cl) return '';
  const g=(x,y)=>y?g(y,x%y):x, k=g(Math.round(na),Math.round(cl)); const s=n=>n>1?String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[+d]).join(''):'';
  return 'Na'+s(Math.round(na)/k)+'Cl'+s(Math.round(cl)/k); }

/* ================= Tinh thể kim loại – mẫu tham khảo, mở rộng (Việc 27) =================
   TT32 (dòng 311) không nêu kiểu mạng nên chỉ để tham khảo (ext: true). Một ô mạng; vị trí theo ô đó:
   lập phương tâm khối (α-Fe, a = 2,87 Å): 8 đỉnh × 1/8 + 1 tâm = 2 nguyên tử, số phối trí 8, độ đặc khít 68 %;
   lập phương tâm diện (Cu, a = 3,61 Å): 8 × 1/8 + 6 × 1/2 = 4, số phối trí 12, 74 %;
   lục phương (Mg, a = 3,21 Å, c = 5,21 Å, lăng trụ lục giác): 12 đỉnh × 1/6 + 2 tâm đáy × 1/2 + 3 bên trong = 6, số phối trí 12, 74 %.
   Bán kính vẽ = nửa khoảng cách hai nguyên tử gần nhất (kiểu Đặc: các nguyên tử chạm nhau). */
const METAL={bcc:{n:'Lập phương tâm khối',el:'Fe',a:2.87,cn:8,pf:68,per:2},fcc:{n:'Lập phương tâm diện',el:'Cu',a:3.61,cn:12,pf:74,per:4},
  hcp:{n:'Lục phương',el:'Mg',a:3.21,c:5.21,cn:12,pf:74,per:6}};
function metal(type){ const M0=METAL[type]; if(!M0) throw new Error('Kiểu mạng không hỗ trợ: '+type); const a=M0.a, h=a/2, at=[];
  const put=(x,y,z,site,w)=>at.push({el:M0.el,q:0,x:x,y:y,z:z,site:site,w:w});
  let edgeList=null, r;
  if(type!=='hcp'){
    [-h,h].forEach(x=>[-h,h].forEach(y=>[-h,h].forEach(z=>put(x,y,z,'corner',1/8))));
    if(type==='bcc') put(0,0,0,'body',1);
    else [[h,0,0],[-h,0,0],[0,h,0],[0,-h,0],[0,0,h],[0,0,-h]].forEach(p=>put(p[0],p[1],p[2],'face',1/2));
    r=type==='bcc'?Math.sqrt(3)*a/4:a/(2*Math.SQRT2);
    edgeList=[]; [[-h,-h],[-h,h],[h,-h],[h,h]].forEach(([u,v])=>{ edgeList.push({a:[-h,u,v],b:[h,u,v],ref:true},{a:[u,-h,v],b:[u,h,v],ref:true},{a:[u,v,-h],b:[u,v,h],ref:true}); }); }
  else { const c=M0.c, hz=c/2, hex=[0,1,2,3,4,5].map(k=>[a*Math.cos(k*Math.PI/3),a*Math.sin(k*Math.PI/3)]);
    [-hz,hz].forEach(z=>{ hex.forEach(p=>put(p[0],p[1],z,'corner',1/6)); put(0,0,z,'face',1/2); });
    // ba nguyên tử lớp giữa: ở tâm ba tam giác đều xen kẽ của đáy, độ cao c/2
    [1,3,5].forEach(k=>{ const p=hex[k-1], q=hex[k%6]; put((p[0]+q[0])/3,(p[1]+q[1])/3,0,'body',1); });
    r=a/2; edgeList=[];
    hex.forEach((p,k)=>{ const q=hex[(k+1)%6]; [-hz,hz].forEach(z=>edgeList.push({a:[p[0],p[1],z],b:[q[0],q[1],z],ref:true})); edgeList.push({a:[p[0],p[1],-hz],b:[p[0],p[1],hz],ref:true}); }); }
  at.forEach(o=>{ o.r=r; });
  return {type:type,metal:true,ext:true,el:M0.el,n:1,a:a,c:M0.c||null,cn:M0.cn,pf:M0.pf,per:M0.per,r:r,ions:at,edgeList:edgeList}; }

/* ================= Tệp và nguồn NoteMath (Việc 26) =================
   Giữ v:1. Tệp phức chất có mol (bản cũ mở thành phân tử thường) và complex:{geom, center, ligands};
   tệp tinh thể chỉ có crystal:{type, n, count} (không có mol – bản cũ báo không mở được tệp). */
function crystalFile(st,extra){ return Object.assign({v:1,kind:'phantu',crystal:{type:st.type,n:st.n||1,count:!!st.count}},extra||{}); }
function complexFile(cx,extra){ const r=cxMol(cx), M2=window.PT_MODEL; return M2.toFile(r.mol,Object.assign({complex:cxClone(cx),name:cxFormula(cx)},extra||{})); }
/* đọc trường mới: {crystal:{type, n, count}} | {complex} | null (tệp phân tử thường); sai dữ liệu thì ném lỗi */
function readSpecial(o){ if(!o||o.kind!=='phantu') return null;
  if(o.crystal){ const c=o.crystal, t=c.type;
    if(t==='nacl'){ const n=+c.n; if([1,2,3].indexOf(n)<0) throw new Error('Số ô mạng phải là 1, 2 hoặc 3'); return {crystal:{type:'nacl',n:n,count:!!c.count}}; }
    if(METAL[t]) return {crystal:{type:t,n:1,count:!!c.count}};
    throw new Error('Kiểu tinh thể không hỗ trợ: '+t); }
  if(o.complex){ const c=o.complex; return {complex:complex(c.geom,c.center||{},c.ligands)}; }
  return null; }

/* ================= Phức chất (Việc 23) =================
   Phức: {geom, center:{el, ox}, ligands:[khóa phối tử theo vị trí]}. Vị trí theo hình học:
   tứ diện 4 hướng (±1, ±1, ±1) xen kẽ; vuông phẳng +x, +y, −x, −y; bát diện +x, +y, −x, −y, +z, −z (vị trí i và opp[i] đối diện nhau).
   Phối tử một càng: H₂O, NH₃, Cl⁻, OH⁻ (theo ví dụ của chương trình); nguyên tử cho hướng vào nguyên tử trung tâm, liên kết cho – nhận (d = 1).
   Khoảng cách M – nguyên tử cho = tổng bán kính cộng hóa trị (Cordero 2008), gần đúng giá trị thực nghiệm (Cu–N 2,03 Å, Co–N 1,97 Å). */
const LIG={H2O:{n:'H₂O',f:'H₂O',donor:'O',q:0,poly:true},NH3:{n:'NH₃',f:'NH₃',donor:'N',q:0,poly:true},
  Cl:{n:'Cl⁻',f:'Cl',donor:'Cl',q:-1,poly:false},OH:{n:'OH⁻',f:'OH',donor:'O',q:-1,poly:true}};
/* thứ tự viết phối tử trong công thức theo IUPAC 2005 (Red Book, IR-9.2.3.1, IR-4.4.2.2; giáo viên chọn 30/11/2026):
   theo thứ tự chữ cái của công thức phối tử, không xét điện tích – Cl, H₂O, NH₃, OH */
const LORD=['Cl','H2O','NH3','OH'];
const s3=1/Math.sqrt(3);
const GEO={tetrahedral:{n:'Tứ diện',d:[[s3,s3,s3],[-s3,-s3,s3],[-s3,s3,-s3],[s3,-s3,-s3]],opp:null},
  'square-planar':{n:'Vuông phẳng',d:[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0]],opp:[2,3,0,1]},
  octahedral:{n:'Bát diện',d:[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,1],[0,0,-1]],opp:[2,3,0,1,5,4]}};
function complex(geom,center,ligands){ const g=GEO[geom]; if(!g) throw new Error('Hình học không hỗ trợ: '+geom);
  if(!Array.isArray(ligands)||ligands.length!==g.d.length) throw new Error('Cần '+g.d.length+' phối tử');
  ligands.forEach(l=>{ if(!LIG[l]) throw new Error('Phối tử không hỗ trợ: '+l); });
  return {geom:geom,center:{el:center.el,ox:center.ox},ligands:ligands.slice()}; }
const cxClone=cx=>({geom:cx.geom,center:{el:cx.center.el,ox:cx.center.ox},ligands:cx.ligands.slice()});
function replaceLigand(cx,pos,lig){ if(!LIG[lig]||pos<0||pos>=cx.ligands.length) return null; const o=cxClone(cx); o.ligands[pos]=lig; return o; }
const cxCharge=cx=>cx.center.ox+cx.ligands.reduce((s,l)=>s+LIG[l].q,0);
const SUBD='₀₁₂₃₄₅₆₇₈₉', SUPD='⁰¹²³⁴⁵⁶⁷⁸⁹';
const subN=n=>n>1?String(n).split('').map(c=>SUBD[+c]).join(''):'';
const qStr=q=>q?(Math.abs(q)>1?String(Math.abs(q)).split('').map(c=>SUPD[+c]).join(''):'')+(q>0?'⁺':'⁻'):'';
/* công thức phức: [Cu(H₂O)₂(NH₃)₄]²⁺, [PtCl₂(NH₃)₂], [Cu(NH₃)₃(OH)]⁺ */
function cxFormula(cx){ const c={}; cx.ligands.forEach(l=>{ c[l]=(c[l]||0)+1; });
  const body=LORD.filter(l=>c[l]).map(l=>{ const L=LIG[l]; return (L.poly&&(c[l]>1||l!=='Cl')?'('+L.f+')':L.f)+subN(c[l]); }).join('');
  return '['+cx.center.el+body+']'+qStr(cxCharge(cx)); }
/* đồng phân cis / trans: vuông phẳng MA₂B₂, bát diện MA₄B₂ – hai phối tử “ít” (B) cạnh nhau là cis, đối diện là trans */
function isomer(cx){ const g=GEO[cx.geom], c={}; cx.ligands.forEach(l=>{ c[l]=(c[l]||0)+1; }); const ks=Object.keys(c);
  if(!g.opp) return {type:null,why:'tet'};
  if(ks.length<2) return {type:null,why:'same'};
  const n=cx.ligands.length, ok=ks.length===2&&((n===4&&c[ks[0]]===2)||(n===6&&(c[ks[0]]===2||c[ks[1]]===2)));
  if(!ok) return {type:null,why:'form'};
  const B=n===4?ks[0]:(c[ks[0]]===2?ks[0]:ks[1]), A=ks[0]===B?ks[1]:ks[0], pos=cx.ligands.map((l,i)=>l===B?i:-1).filter(i=>i>=0);
  return {type:g.opp[pos[0]]===pos[1]?'trans':'cis',A:A,B:B,pos:pos,form:n===4?'MA₂B₂':'MA₄B₂'}; }
/* đổi cis ↔ trans: chuyển một phối tử B sang vị trí đối diện (trans) hoặc kề bên (cis) với phối tử B kia */
function flipIsomer(cx){ const r=isomer(cx); if(!r.type) return null; const g=GEO[cx.geom], o=cxClone(cx), p=r.pos[0], q=r.pos[1];
  let t; if(r.type==='cis') t=g.opp[p]; else t=o.ligands.findIndex((l,i)=>l===r.A&&i!==g.opp[p]);
  o.ligands[t]=r.B; o.ligands[q]=r.A; return o; }
/* phân tử cho bộ vẽ: nguyên tử trung tâm mang điện tích bằng số oxi hóa, phối tử anion mang điện tích −1 ở nguyên tử cho;
   map[i] = vị trí phối tử của nguyên tử i (−1: nguyên tử trung tâm) */
function cxMol(cx){ const D2=window.PT_DATA, g=GEO[cx.geom], atoms=[{el:cx.center.el,x:0,y:0,z:0,q:cx.center.ox}], bonds=[], map=[-1];
  const add=(el,p,q,L)=>{ atoms.push({el:el,x:p[0],y:p[1],z:p[2],q:q||0}); map.push(L); return atoms.length-1; };
  const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], nz=v=>{ const l=Math.hypot(v[0],v[1],v[2])||1; return v.map(x=>x/l); };
  cx.ligands.forEach((l,i)=>{ const L=LIG[l], u=g.d[i], d=D2.get(cx.center.el).rc+D2.get(L.donor).rc, P=u.map(x=>x*d);
    const di=add(L.donor,P,L.q,i); bonds.push({a:di,b:0,o:1,d:1});
    const p=nz(cr(u,Math.abs(u[2])<0.9?[0,0,1]:[1,0,0])), q=cr(u,p), H=(ang,phi,bl)=>{ const c=Math.cos(ang), sn=Math.sin(ang);
      const v=[0,1,2].map(k=>u[k]*c+sn*(p[k]*Math.cos(phi)+q[k]*Math.sin(phi))); const hi=add('H',[P[0]+v[0]*bl,P[1]+v[1]*bl,P[2]+v[2]*bl],0,i); bonds.push({a:di,b:hi,o:1,d:0}); };
    // góc giữa liên kết X–H và hướng ra ngoài u: NH₃ 70,5° (tứ diện quanh N), H₂O 52,25° (H–O–H 104,5°), OH⁻ 70°
    if(l==='NH3') [0,1,2].forEach(k=>H(70.53*Math.PI/180,(k*120+30+i*17)*Math.PI/180,1.01));
    else if(l==='H2O') [-1,1].forEach(sg=>H(52.25*Math.PI/180,(i*37)*Math.PI/180+(sg<0?Math.PI:0),0.96));
    else if(l==='OH') H(70*Math.PI/180,(i*37)*Math.PI/180,0.96); });
  return {mol:{atoms:atoms,bonds:bonds},map:map}; }
/* mẫu phức chất (giáo viên chọn mẫu tứ diện [Zn(NH₃)₄]²⁺, [Cu(NH₃)₄]²⁺ vuông phẳng – 30/11/2026) */
const CX_TPL={
  cu_aq:{n:'Phức aqua của đồng(II)',cx:{geom:'octahedral',center:{el:'Cu',ox:2},ligands:['H2O','H2O','H2O','H2O','H2O','H2O']}},
  cu_nh3:{n:'Phức amine của đồng(II)',cx:{geom:'square-planar',center:{el:'Cu',ox:2},ligands:['NH3','NH3','NH3','NH3']}},
  pt:{n:'Phức của platinum(II)',cx:{geom:'square-planar',center:{el:'Pt',ox:2},ligands:['Cl','Cl','NH3','NH3']}},
  co:{n:'Phức của cobalt(III)',cx:{geom:'octahedral',center:{el:'Co',ox:3},ligands:['NH3','NH3','NH3','NH3','Cl','Cl']}},
  zn:{n:'Phức amine của kẽm(II)',cx:{geom:'tetrahedral',center:{el:'Zn',ox:2},ligands:['NH3','NH3','NH3','NH3']}}};

window.PT_CRYSTAL={A_NACL:A_NACL,W:W,SITES:SITES,nacl:nacl,METAL:METAL,metal:metal,crystalFile:crystalFile,complexFile:complexFile,readSpecial:readSpecial,countCell:countCell,neighbors:neighbors,inner:inner,edges:edges,toMol:toMol,formula:formula,
  LIG:LIG,LORD:LORD,GEO:GEO,CX_TPL:CX_TPL,complex:complex,replaceLigand:replaceLigand,charge:cxCharge,cxFormula:cxFormula,isomer:isomer,flipIsomer:flipIsomer,cxMol:cxMol,cxClone:cxClone};
})();
