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
function countCell(cell){ const r={}; cell.ions.forEach(o=>{ if(!o.site) return; const e=r[o.el]||(r[o.el]={corner:0,edge:0,face:0,body:0,total:0}); e[o.site]++; e.total+=W[o.site]; });
  Object.keys(r).forEach(k=>{ r[k].total=Math.round(r[k].total*1e9)/1e9; }); return r; }

const d2=(p,q)=>(p.x-q.x)*(p.x-q.x)+(p.y-q.y)*(p.y-q.y)+(p.z-q.z)*(p.z-q.z);
/* k ion trái dấu gần ion i nhất (khoảng cách nhỏ nhất, sai số 1 %): [{j, d}] – ion ở biên khối có ít hơn k */
function neighbors(cell,i,k){ k=k||6; const o=cell.ions[i]; if(!o) return [];
  const c=cell.ions.map((p,j)=>({j:j,d:Math.sqrt(d2(o,p)),q:p.q})).filter(x=>x.j!==i&&x.q*o.q<0).sort((x,y)=>x.d-y.d);
  if(!c.length) return []; const dm=c[0].d; return c.filter(x=>x.d<=dm*1.01).slice(0,k).map(x=>({j:x.j,d:x.d})); }
/* ion nằm trong khối (đủ 6 láng giềng trong mô hình): không ở mặt ngoài của khối n × n × n */
const inner=(cell,i)=>cell.ions[i].g.every(v=>v>0&&v<2*cell.n);

/* cạnh ô mạng: đoạn dài a giữa các nút góc ô, chia theo từng ô để vẽ đúng độ sâu; ref = cạnh của ô gốc */
function edges(cell){ const a=cell.a, n=cell.n, out=[], P=(i,j,k)=>[(i-n)*a/2,(j-n)*a/2,(k-n)*a/2], c0=cell.c0;
  const isRef=(p,q)=>[p,q].every(g=>g.every(v=>v>=c0&&v<=c0+2));
  for(let x=0;x<=2*n;x+=2) for(let y=0;y<=2*n;y+=2) for(let z=0;z<=2*n;z+=2){
    [[2,0,0],[0,2,0],[0,0,2]].forEach(d=>{ const q=[x+d[0],y+d[1],z+d[2]]; if(q.some(v=>v>2*n)) return;
      out.push({a:P(x,y,z),b:P(q[0],q[1],q[2]),ref:isRef([x,y,z],q)}); }); }
  return out; }

/* đổi thành phân tử cho bộ vẽ: ion là nguyên tử có điện tích, bán kính ion r, không có liên kết */
function toMol(cell){ return {atoms:cell.ions.map(o=>({el:o.el,x:o.x,y:o.y,z:o.z,q:o.q,r:o.r})),bonds:[]}; }

/* công thức đơn giản nhất theo số ion của ô gốc (NaCl) */
function formula(cell){ const c=countCell(cell), na=c.Na?c.Na.total:0, cl=c.Cl?c.Cl.total:0; if(!na||!cl) return '';
  const g=(x,y)=>y?g(y,x%y):x, k=g(Math.round(na),Math.round(cl)); const s=n=>n>1?String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[+d]).join(''):'';
  return 'Na'+s(Math.round(na)/k)+'Cl'+s(Math.round(cl)/k); }

window.PT_CRYSTAL={A_NACL:A_NACL,W:W,SITES:SITES,nacl:nacl,countCell:countCell,neighbors:neighbors,inner:inner,edges:edges,toMol:toMol,formula:formula};
})();
