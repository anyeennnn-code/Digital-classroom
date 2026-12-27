/* Cấu trúc phân tử – phần “chất có thật” của Kiểm tra cấu trúc (hàm thuần, chạy được trong node).
   PT_REAL.verdict(m): so cấu tạo (nguyên tử nặng, số H, điện tích, ai nối với ai; không xét bậc liên kết và đồng phân lập thể) với danh sách PT_CHAT,
   rồi xét các kiểu cấu tạo mà chương trình coi là không bền. Kết quả k: 'co' có thật · 'khong' không bền / không tồn tại · 'chua' chưa kết luận được.
   Chỉ gọi khi PT_MODEL.check đã đạt; danh sách sinh bằng tools/gen_chat_that.py. */
(function(){
const D=window.PT_DATA, M=window.PT_MODEL;
let IDX=null, N=0;
function parse(l){ const p=l.split('|'), at=p[2].split('.').map(s=>{ const r=/^([A-Z][a-z]?)(\d*)([+-]?)$/.exec(s); return {el:r[1],h:+r[2]||0,q:r[3]==='+'?1:r[3]==='-'?-1:0}; }), nb=at.map(()=>[]), cut=new Set(), ex=[];
  (p[3]?p[3].split('.'):[]).forEach(s=>{ if(s[0]==='!') cut.add(+s.slice(1)); else ex.push(s.split('-').map(Number)); });
  for(let i=1;i<at.length;i++) if(!cut.has(i)) ex.push([i-1,i]);
  ex.forEach(([a,b])=>{ nb[a].push(b); nb[b].push(a); }); return {en:p[0],vi:p[1]||p[0],at:at,nb:nb}; }
/* khóa thô: số nguyên tử nặng theo loại (kèm số H, điện tích) */
const lab=a=>a.el+a.h+(a.q>0?'+'+a.q:a.q<0?a.q:'');
const key=g=>g.at.map(lab).sort().join(' ');
function index(){ if(IDX) return IDX; IDX=new Map(); (window.PT_CHAT||'').split('\n').forEach(l=>{ if(!l) return; const g=parse(l), k=key(g); N++; if(IDX.has(k)) IDX.get(k).push(g); else IDX.set(k,[g]); }); return IDX; }
/* rút phân tử về nguyên tử nặng + số H (H₂ giữ nguyên hai nguyên tử H) */
function heavy(m){ const all=m.atoms.every(a=>a.el==='H'), keep=[], map={};
  m.atoms.forEach((a,i)=>{ if(all||a.el!=='H'||a.q||M.nb(m,i).length!==1||m.atoms[M.nb(m,i)[0].j].el==='H'){ map[i]=keep.length; keep.push(i); } });
  const at=keep.map(i=>({el:m.atoms[i].el,q:m.atoms[i].q||0,h:M.nb(m,i).filter(x=>map[x.j]==null).length})), nb=keep.map(i=>M.nb(m,i).filter(x=>map[x.j]!=null).map(x=>map[x.j]));
  return {at:at,nb:nb}; }
function iso(A,B){ const n=A.at.length; if(n!==B.at.length) return false; const la=refine(A), lb=refine(B); if(la.slice().sort().join()!==lb.slice().sort().join()) return false;
  const f=Array(n).fill(-1), used=Array(n).fill(false), ord=[]; const seen=new Set(); for(let s=0;s<n;s++){ if(seen.has(s)) continue; const q=[s]; seen.add(s); while(q.length){ const x=q.shift(); ord.push(x); A.nb[x].forEach(y=>{ if(!seen.has(y)){ seen.add(y); q.push(y); } }); } }
  let step=0; const go=k=>{ if(k===n) return true; if(++step>20000) return false; const i=ord[k]; for(let j=0;j<n;j++){ if(used[j]||la[i]!==lb[j]||A.nb[i].length!==B.nb[j].length) continue; if(!A.nb[i].every(y=>f[y]<0||B.nb[j].indexOf(f[y])>=0)) continue; f[i]=j; used[j]=true; if(go(k+1)) return true; f[i]=-1; used[j]=false; } return false; };
  return go(0); }
/* tô màu đỉnh theo hàng xóm vài vòng: hai nguyên tử khác vai trò có màu khác nhau */
function refine(g){ let c=g.at.map(lab); for(let t=0;t<Math.min(8,g.at.length);t++){ const d=c.map((x,i)=>x+'('+g.nb[i].map(j=>c[j]).sort().join(',')+')'), id={}; let k=0; d.slice().sort().forEach(s=>{ if(id[s]==null) id[s]=k++; }); c=d.map((s,i)=>lab(g.at[i])+'#'+id[s]); } return c; }
function find(m){ const g=heavy(m), L=index().get(key(g)); return L&&L.find(x=>iso(g,x))||null; }

/* phức chất: đối chiếu với các mẫu ở chế độ Tinh thể – phức chất (cùng nguyên tử trung tâm, cùng thành phần, cùng số phối trí) */
function cx(m){ const C=window.PT_CRYSTAL; if(!C) return null; const sg=x=>M.formula(x).text+'|'+x.bonds.filter(b=>b.d).length+'|'+x.bonds.filter(b=>!b.d).length, s=sg(m); const k=Object.keys(C.CX_TPL).find(k=>sg(C.cxMol(C.CX_TPL[k].cx).mol)===s); return k?C.cxFormula(C.CX_TPL[k].cx):null; }
/* ---------- các mảnh rời ---------- */
function part(m,ids){ const map={}; ids.forEach((i,k)=>{ map[i]=k; }); return {atoms:ids.map(i=>Object.assign({},m.atoms[i])),bonds:m.bonds.filter(b=>map[b.a]!=null&&map[b.b]!=null).map(b=>({a:map[b.a],b:map[b.b],o:b.o,d:b.d}))}; }

/* ---------- vòng ---------- */
/* vòng nhỏ nhất chứa liên kết a–b: danh sách nguyên tử, hoặc null */
function ring(m,a,b){ const prev={}; prev[a]=-1; const q=[a]; while(q.length){ const x=q.shift(); for(const y of M.nb(m,x)){ if(x===a&&y.j===b||prev[y.j]!=null) continue; prev[y.j]=x; if(y.j===b){ const r=[b]; let z=x; while(z>=0){ r.push(z); z=prev[z]; } return r; } q.push(y.j); } } return null; }

/* ---------- kiểu cấu tạo không bền: trả {t: câu, p: tham số, i: [nguyên tử cần xem]} ---------- */
function rules(m){ const A=m.atoms, nb=i=>M.nb(m,i), el=i=>A[i].el, L=i=>A[i].el+(i+1), hyd=j=>el(j)==='O'&&!A[j].q&&nb(j).length===2&&nb(j).some(x=>el(x.j)==='H');
  const arom=(a,b)=>{ const r=ring(m,a,b); if(!r||r.length!==6) return false; let d=0; r.forEach((x,k)=>{ const y=r[(k+1)%6], z=nb(x).find(u=>u.j===y); if(z&&z.o===2) d++; }); return d>=2; };
  for(let i=0;i<A.length;i++){ const n=nb(i), e=D.get(el(i));
    if(e.noble&&n.length&&(['Xe','Kr'].indexOf(el(i))<0||n.some(x=>['F','O'].indexOf(el(x.j))<0))) return {t:'{a} là khí hiếm, lớp vỏ electron đã bền nên hầu như không tạo liên kết; mới chỉ biết một số hợp chất của Xe, Kr với F, O.',p:{a:L(i)},i:[i]};
    if((e.kd==='k'||e.kd==='kt')&&['Be','Mg'].indexOf(el(i))<0&&n.some(x=>D.get(el(x.j)).en>=2.5)) return {t:'{a} là kim loại mạnh nên tạo hợp chất ion, không tạo phân tử có liên kết cộng hóa trị như hình vẽ. Hãy vẽ ion kim loại và ion âm tách rời nhau.',p:{a:L(i)},i:[i]};
    if(el(i)==='C'){ const oh=n.filter(x=>x.o===1&&hyd(x.j));
      if(oh.length>=2&&!n.some(x=>x.o===2)) return {t:'{a} mang {n} nhóm −OH. Hợp chất có từ hai nhóm −OH trở lên trên cùng một nguyên tử C thường không bền, dễ tách nước tạo nhóm C=O.',p:{a:L(i),n:oh.length},i:[i].concat(oh.map(x=>x.j))};
      const db=n.find(x=>x.o===2&&el(x.j)==='C'); if(db&&oh.length&&!arom(i,db.j)) return {t:'Nhóm −OH gắn vào {a} của liên kết đôi C=C (dạng enol) thường không bền, chuyển thành aldehyde hoặc ketone.',p:{a:L(i)},i:[i,oh[0].j]};
      if(oh.length===1&&n.some(x=>x.o===2&&el(x.j)==='O')&&n.some(x=>x.o===1&&el(x.j)==='N')) return {t:'{a} vừa có nhóm −NH₂ (hoặc −NH−) vừa có −OH của nhóm C=O (dạng carbamic acid): không bền, phân hủy tạo CO₂ và amine.',p:{a:L(i)},i:[i]};
      if(A[i].q) return {t:'{a} mang điện tích {q}. Ion có điện tích trên nguyên tử C thường chỉ là tiểu phân trung gian, tồn tại rất ngắn trong phản ứng.',p:{a:L(i),q:A[i].q>0?'+1':'−1'},i:[i]}; }
    if(el(i)==='O'&&!A[i].q){ const o=n.filter(x=>el(x.j)==='O'); if(o.length===2) return {t:'Mạch có từ ba nguyên tử O nối đơn liên tiếp (quanh {a}) không bền ở điều kiện thường.',p:{a:L(i)},i:[i].concat(o.map(x=>x.j))}; }
    if(el(i)==='N'&&!A[i].q&&n.every(x=>x.o===1)){ const o=n.filter(x=>el(x.j)==='N'); if(o.length>=2) return {t:'Mạch có từ ba nguyên tử N nối đơn liên tiếp (quanh {a}) không bền, dễ phân hủy tạo N₂.',p:{a:L(i)},i:[i].concat(o.map(x=>x.j))}; }
    if(el(i)==='Si'&&n.some(x=>x.o>1)) return {t:'{a} có liên kết đôi hoặc ba. Silicon hầu như không tạo liên kết bội bền: SiO₂ là tinh thể gồm các liên kết đơn Si–O, không phải phân tử O=Si=O.',p:{a:L(i)},i:[i]}; }
  for(const b of m.bonds){ if(b.d||b.o<2) continue; const r=ring(m,b.a,b.b); if(!r) continue;
    if(b.o===3&&r.length<8) return {t:'Liên kết ba nằm trong vòng {n} cạnh: hai góc 180° không khép được vào vòng nhỏ nên phân tử không bền.',p:{n:r.length},i:[b.a,b.b]};
    const c=[b.a,b.b].find(x=>M.nb(m,x).filter(y=>y.o===2&&r.indexOf(y.j)>=0).length===2); if(c!=null&&r.length<8) return {t:'Hai liên kết đôi liền nhau (C=C=C) nằm trong vòng {n} cạnh: góc 180° không khép được vào vòng nhỏ nên phân tử không bền.',p:{n:r.length},i:[c]}; }
  return null; }

/* ---------- kết luận ---------- */
function verdict(m){ if(!m||!m.atoms.length) return null; const P=M.parts(m);
  if(P.length>1){ const S=P.map(ids=>part(m,ids)), bad=S.map(verdict).find(v=>v&&v.k==='khong');   // check đã bảo đảm các mảnh là ion trái dấu, tổng điện tích bằng 0
    if(bad) return bad; return {k:'co',t:'Hợp chất ion gồm {l}. Trong thực tế các ion xếp thành tinh thể, không có phân tử riêng lẻ.',p:{l:[...new Set(S.map(x=>M.formula(x).text))].join(', ')}}; }
  if(m.atoms.length===1){ const a=m.atoms[0], e=D.get(a.el);
    if(a.q) return {k:'co',t:'{f} là ion đơn nguyên tử, có trong hợp chất ion hoặc trong dung dịch.',p:{f:M.formula(m).text}};
    if(e.noble) return {k:'co',t:'Khí hiếm {f} tồn tại ở dạng nguyên tử riêng lẻ.',p:{f:a.el}};
    return {k:'khong',t:'Nguyên tử {f} riêng lẻ không bền ở điều kiện thường: kim loại ở dạng tinh thể, phi kim ở dạng phân tử.',p:{f:a.el}}; }
  if(m.bonds.some(b=>b.d)){ const f=cx(m); if(f) return {k:'co',t:'Phức chất {f} có trong danh sách mẫu của phân hệ.',p:{f:f}}; }
  if(m.bonds.some(b=>b.d)) return {k:'chua',t:'Đây là phức chất. Danh sách của phân hệ chỉ có vài phức chất mẫu, không có phức này nên chưa kết luận được.',p:{}};
  const f=find(m); if(f) return {k:'co',f:f,t:'Có cấu tạo của {n}.',p:{n:f}};
  const r=rules(m); if(r) return {k:'khong',t:r.t,p:r.p,i:r.i};
  return {k:'chua',t:'Cấu tạo đúng hóa trị nhưng không có trong danh sách {n} chất của phân hệ, nên chưa kết luận được chất này có trong thực tế hay không. Hãy tra cứu thêm.',p:{n:(index(),N)}}; }
window.PT_REAL={verdict:verdict,find:find,rules:rules,get count(){ index(); return N; }};
})();
