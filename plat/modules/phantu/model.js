/* Cấu trúc phân tử – mô hình phân tử (hàm thuần, chạy được trong node).
   Phân tử: {atoms:[{el,x,y,z,q}], bonds:[{a,b,o,d}]} – tọa độ Å, q điện tích hình thức, o bậc liên kết 1–3,
   d = 1 là liên kết cho – nhận (phức chất; nguyên tử a cho cặp electron). */
(function(){
const D=window.PT_DATA;
/* độ âm điện (Pauling) để xếp thứ tự công thức vô cơ */
const EN={H:2.20,Li:0.98,Be:1.57,B:2.04,C:2.55,N:3.04,O:3.44,F:3.98,Na:0.93,Mg:1.31,Al:1.61,Si:1.90,P:2.19,S:2.58,Cl:3.16,K:0.82,Ca:1.00,
  Cr:1.66,Mn:1.55,Fe:1.83,Co:1.88,Ni:1.91,Cu:1.90,Zn:1.65,Br:2.96,I:2.66,Ag:1.93,Sn:1.96,Xe:2.60,Pt:2.28,Au:2.54,Hg:2.00,Pb:2.33,Ba:0.89,Cs:0.79,Sr:0.95,Rb:0.82,Se:2.55,As:2.18,Ge:2.01,Ga:1.81};
const SUBD='₀₁₂₃₄₅₆₇₈₉', SUPD='⁰¹²³⁴⁵⁶⁷⁸⁹';
const sub=n=>String(n).split('').map(c=>SUBD[+c]).join('');
const sup=n=>String(n).split('').map(c=>SUPD[+c]).join('');

const make=()=>({atoms:[],bonds:[]});
const clone=m=>({atoms:m.atoms.map(a=>({el:a.el,x:a.x,y:a.y,z:a.z,q:a.q||0})),bonds:m.bonds.map(b=>({a:b.a,b:b.b,o:b.o||1,d:b.d?1:0}))});
function fromLib(o){ return {atoms:o.a.map(r=>({el:r[0],x:+r[1],y:+r[2],z:+r[3],q:r[4]||0})),bonds:o.b.map(r=>({a:r[0],b:r[1],o:r[2]||1,d:r[3]?1:0}))}; }
function addAtom(m,el,p,q){ m.atoms.push({el:el,x:p[0],y:p[1],z:p[2],q:q||0}); return m.atoms.length-1; }
function removeAtoms(m,idx){ const del=new Set(idx), map=[]; let k=0; m.atoms.forEach((a,i)=>{ map[i]=del.has(i)?-1:k++; });
  m.atoms=m.atoms.filter((a,i)=>!del.has(i)); m.bonds=m.bonds.filter(b=>map[b.a]>=0&&map[b.b]>=0).map(b=>({a:map[b.a],b:map[b.b],o:b.o,d:b.d})); return map; }
const bondIndex=(m,a,b)=>m.bonds.findIndex(x=>(x.a===a&&x.b===b)||(x.a===b&&x.b===a));
function setBond(m,a,b,o,d){ if(a===b) return -1; const k=bondIndex(m,a,b);
  if(!o){ if(k>=0) m.bonds.splice(k,1); return -1; }
  if(k>=0){ m.bonds[k].o=o; if(d!=null) m.bonds[k].d=d?1:0; return k; }
  m.bonds.push({a:a,b:b,o:o,d:d?1:0}); return m.bonds.length-1; }
/* chỉ số các nguyên tử idx kèm các H chỉ nối với chúng (xóa nguyên tử kèm H) */
function withH(m,idx){ const s=new Set(idx); idx.forEach(i=>nb(m,i).forEach(x=>{ const a=m.atoms[x.j]; if(a&&a.el==='H'&&nb(m,x.j).length===1) s.add(x.j); })); return [...s].sort((a,b)=>a-b); }
/* đổi bậc liên kết theo vòng 1 → 2 → 3 → 1 (liên kết cho – nhận thành liên kết thường) */
function cycleBond(m,k){ const b=m.bonds[k]; if(!b) return 0; b.o=b.o>=3?1:b.o+1; b.d=0; return b.o; }
function nb(m,i){ const r=[]; m.bonds.forEach((b,k)=>{ if(b.a===i) r.push({j:b.b,o:b.o,d:b.d,donor:b.d?true:false,k:k}); else if(b.b===i) r.push({j:b.a,o:b.o,d:b.d,donor:false,k:k}); }); return r; }
/* tổng bậc liên kết cộng hóa trị thường (không tính liên kết cho – nhận) */
const used=(m,i)=>nb(m,i).reduce((s,x)=>s+(x.d?0:x.o),0);

/* hóa trị cần đạt của nguyên tử i (null: không xét – kim loại chuyển tiếp, khí hiếm, ion kim loại không liên kết) */
function valOptions(m,i){ const a=m.atoms[i], e=D.get(a.el), q=a.q||0;
  if(e.tm||e.noble) return null;
  if(e.metal&&!nb(m,i).some(x=>!x.d)) return null;
  if(e.metal) return e.val.map(x=>x-(e.ve===4?Math.abs(q):q)).filter(x=>x>=0).sort((x,y)=>x-y);
  if(a.el==='H') return [q?0:1];
  // phi kim: nguyên tử mang điện tích q có số electron hóa trị ve − q; chu kì 2 tối đa 4 cặp electron liên kết (octet), từ chu kì 3 thêm 2 liên kết mỗi bậc
  const w=e.ve-q, base=w<=0||w>=8?0:w<=4?w:8-w, v=[base];
  if(e.Z>10&&w>=5&&w<8) for(let x=base+2;x<=w;x+=2) v.push(x);
  return v; }
function valenceTarget(m,i){ const v=valOptions(m,i); if(!v||!v.length) return null; const s=used(m,i);
  for(const x of v) if(x>=s) return x; return v[v.length-1]; }
function missingH(m,i){ const a=m.atoms[i], e=D.get(a.el); if(e.metal) return 0; const t=valenceTarget(m,i); return t==null?0:Math.max(0,t-used(m,i)); }
/* các phần liên thông: danh sách chỉ số nguyên tử của từng phần */
function parts(m){ const seen=new Set(), r=[], adj=m.atoms.map(()=>[]); m.bonds.forEach(b=>{ adj[b.a].push(b.b); adj[b.b].push(b.a); });
  m.atoms.forEach((_,i)=>{ if(seen.has(i)) return; const st=[i], g=[]; seen.add(i); while(st.length){ const x=st.pop(); g.push(x); adj[x].forEach(y=>{ if(!seen.has(y)){ seen.add(y); st.push(y); } }); } r.push(g.sort((a,b)=>a-b)); }); return r; }
const partQ=(m,g)=>g.reduce((s,i)=>s+(m.atoms[i].q||0),0);
/* nhiều phần rời nhau chỉ hợp lệ khi là hợp chất ion: mỗi phần mang điện tích, tổng bằng 0 */
const ionic=(m,P)=>P.length>1&&P.every(g=>partQ(m,g)!==0)&&charge(m)===0;
/* điện tích hình thức không gặp: kim loại phải theo số oxi hóa thường gặp; phi kim đang liên kết tối đa ±1 (từ chu kì 3 tới ±2), H đang liên kết không mang điện;
   phi kim đứng riêng chỉ là anion đủ octet hoặc H⁺ */
function badCharge(m,i){ const a=m.atoms[i], q=a.q||0; if(!q) return false; const e=D.get(a.el), n=nb(m,i).length; if(e.noble) return true;
  if(e.metal) return n?false:!(e.ox&&e.ox.length?e.ox:e.val).some(x=>x===q);
  if(a.el==='H') return n>0||Math.abs(q)>1; if(!n&&Math.abs(q)>1) return q!==e.ve-8;
  if(e.Z>10) return Math.abs(q)>2; if(Math.abs(q)>1) return true; return a.el==='F'; }
/* Kiểm tra cấu trúc: nguyên tử thiếu / thừa hóa trị, điện tích không gặp, các phần rời nhau */
function check(m){ const issues=[]; const P=parts(m); if(P.length>1&&!ionic(m,P)) issues.push({i:-1,kind:'roi',have:P.length,want:1,parts:P});
  m.atoms.forEach((a,i)=>{ if(badCharge(m,i)){ issues.push({i:i,kind:'dientich',have:a.q,want:0}); return; } const v=valOptions(m,i); if(!v||!v.length) return; const s=used(m,i), max=v[v.length-1];
    if(s>max) issues.push({i:i,kind:'thua',have:s,want:max});
    else { const t=v.find(x=>x>=s); if(t>s) issues.push({i:i,kind:'thieu',have:s,want:t}); } });
  return {ok:!issues.length, issues:issues}; }

/* Câu giải thích cho kết quả check (Việc 7). Nhãn nguyên tử như khung thông tin: kí hiệu + số thứ tự (C1, O3…).
   lang 'en' | 'vi'; tên nguyên tố tiếng Anh: 13 tên Việt theo TT32 đổi sang tên IUPAC tiếng Anh. */
const ROMAN=['0','I','II','III','IV','V','VI','VII','VIII'];
const EN_NAME={'nitơ':'nitrogen','natri':'sodium','nhôm':'aluminium','lưu huỳnh':'sulfur','kali':'potassium','sắt':'iron','đồng':'copper','kẽm':'zinc','bạc':'silver','thiếc':'tin','vàng':'gold','thủy ngân':'mercury','chì':'lead'};
/* tên hiển thị: tiếng Việt kèm thuật ngữ tiếng Anh với 13 nguyên tố giữ tên quen dùng – “nitơ (nitrogen)” */
const elLabel=(s,lang)=>{ const n=D.get(s).n; return lang==='en'?(EN_NAME[n]||n):n+(EN_NAME[n]?' ('+EN_NAME[n]+')':''); };
function checkMessages(m,r,lang){ const en=lang==='en'; r=r||check(m);
  if(r.ok) return [en?'Valid structure: every atom has its usual valence.':'Cấu trúc hợp lệ: mọi nguyên tử đều đủ hóa trị.'];
  return r.issues.map(x=>{ if(x.kind==='roi'){ const f=formulaParts(m).text; return en?'The drawing has '+x.have+' separate parts ('+f+'), so it is not one molecule. Drag from one atom to another to join them, or delete the extra part.'
      :'Hình có '+x.have+' phần tách rời nhau ('+f+') nên chưa phải một phân tử. Hãy kéo từ nguyên tử này sang nguyên tử kia để nối lại, hoặc xóa phần thừa.'; }
    const a=m.atoms[x.i], e=D.get(a.el), nm=en?(EN_NAME[e.n]||e.n):e.n, lab=a.el+(x.i+1), q=a.q||0;
    const qs=q?(en?', charge ':', điện tích ')+(q>0?'+':'−')+Math.abs(q):'', v=ROMAN[x.want]||String(x.want), n=x.have, d=Math.abs(x.want-x.have);
    if(x.kind==='dientich') return en
      ? lab+' ('+nm+') carries a charge of '+(q>0?'+':'−')+Math.abs(q)+', which '+nm+' does not have in real '+(nb(m,x.i).length?'molecules and polyatomic ions':'ions')+'. Change the charge.'
      : lab+' ('+nm+') đang mang điện tích '+(q>0?'+':'−')+Math.abs(q)+'. '+(nb(m,x.i).length?'Trong phân tử và ion đa nguyên tử, ':'Ion đơn nguyên tử của ')+nm+' không có điện tích này. Hãy chỉnh lại điện tích.';
    if(x.kind==='thua') return en
      ? lab+' ('+nm+qs+') forms '+n+' bond'+(n===1?'':'s')+' (a double bond counts 2, a triple bond 3), more than its valence of '+v+'. Remove a bond or lower a bond order.'
      : lab+' ('+nm+qs+') đang tạo '+n+' liên kết (liên kết đôi tính là 2, liên kết ba tính là 3), nhiều hơn hóa trị '+v+' của '+nm+'. Hãy bỏ bớt liên kết hoặc giảm bậc liên kết.';
    return en
      ? lab+' ('+nm+qs+') forms only '+n+' bond'+(n===1?'':'s')+'; valence '+v+' needs '+x.want+', so '+d+' more '+(d===1?'is':'are')+' missing. Add hydrogen atoms or raise a bond order.'
      : lab+' ('+nm+qs+') mới tạo '+n+' liên kết; hóa trị '+v+' cần '+x.want+' liên kết nên còn thiếu '+d+'. Hãy thêm nguyên tử H hoặc tăng bậc liên kết.'; }); }

function counts(m){ const c={}; m.atoms.forEach(a=>{ c[a.el]=(c[a.el]||0)+1; }); return c; }
const charge=m=>m.atoms.reduce((s,a)=>s+(a.q||0),0);
const mass=m=>m.atoms.reduce((s,a)=>s+D.get(a.el).m,0);
/* công thức phân tử: có C thì theo Hill (C, H, rồi theo bảng chữ cái); vô cơ xếp theo độ âm điện tăng dần,
   riêng H đứng sau nguyên tố nhóm 13–15 (BH₃, CH₄, NH₃, PH₃, SiH₄) */
function order(c){ const ks=Object.keys(c);
  if(c.C){ return ['C'].concat(c.H?['H']:[], ks.filter(k=>k!=='C'&&k!=='H').sort()); }
  const g15=ks.some(k=>['B','Al','Si','N','P','As','Sb','Ge'].indexOf(k)>=0);
  return ks.sort((x,y)=>{ let ex=EN[x]==null?2.2:EN[x], ey=EN[y]==null?2.2:EN[y]; if(g15){ if(x==='H') ex=9; if(y==='H') ey=9; } return ex-ey||(x<y?-1:1); }); }
function formula(m){ const c=counts(m), ks=order(c), q=charge(m);
  let t=ks.map(k=>k+(c[k]>1?sub(c[k]):'')).join(''), p=ks.map(k=>k+(c[k]>1?c[k]:'')).join('');
  if(q){ const s=(Math.abs(q)>1?Math.abs(q):'')+(q>0?'+':'-'); t+=(Math.abs(q)>1?sup(Math.abs(q)):'')+(q>0?'⁺':'⁻'); p+=s; }
  return {text:t, plain:p}; }

/* nhiều phần rời nhau thì ghi công thức từng phần: CH₄ + H₂O; hợp chất ion cũng ghi từng ion */
function formulaParts(m){ const P=parts(m); if(P.length<2) return formula(m); const c={}, ks=[]; P.forEach(g=>{ const f=formula({atoms:g.map(i=>m.atoms[i])}); if(!c[f.text]){ c[f.text]={n:0,p:f.plain}; ks.push(f.text); } c[f.text].n++; });
  const j=(k,t)=>(c[k].n>1?c[k].n+' ':'')+t; return {text:ks.map(k=>j(k,k)).join(' + '),plain:ks.map(k=>j(k,c[k].p)).join('+')}; }

/* tệp lưu: {v:1, kind:'phantu', mol:{atoms:[[el,x,y,z,q]], bonds:[[a,b,o,d]]}, …} */
const r3=x=>Math.round(x*1000)/1000;
function toFile(m,extra){ return Object.assign({v:1,kind:'phantu',mol:{atoms:m.atoms.map(a=>[a.el,r3(a.x),r3(a.y),r3(a.z),a.q||0]),bonds:m.bonds.map(b=>[b.a,b.b,b.o,b.d?1:0])}},extra||{}); }
function fromFile(o){ if(!o||o.kind!=='phantu'||!o.mol||!Array.isArray(o.mol.atoms)||!Array.isArray(o.mol.bonds)) throw new Error('Tệp không phải phân tử của Cấu trúc phân tử');
  const m={atoms:o.mol.atoms.map(r=>{ if(!D.E[r[0]]) throw new Error('Nguyên tố không có trong bảng: '+r[0]); if(![1,2,3].every(k=>Number.isFinite(+r[k])&&r[k]!==null&&r[k]!=='')) throw new Error('Tọa độ nguyên tử không phải là số'); return {el:r[0],x:+r[1],y:+r[2],z:+r[3],q:Math.max(-8,Math.min(8,Math.round(+r[4]||0)))}; }),
    bonds:o.mol.bonds.map(r=>({a:r[0]|0,b:r[1]|0,o:Math.max(1,Math.min(3,r[2]|0||1)),d:r[3]?1:0}))};
  const n=m.atoms.length; if(!n) throw new Error('Tệp không có nguyên tử nào'); if(m.bonds.some(b=>b.a<0||b.b<0||b.a>=n||b.b>=n||b.a===b.b)) throw new Error('Liên kết trỏ tới nguyên tử không có');
  return m; }

/* hoàn tác / làm lại: lưu ảnh chụp JSON */
function History(limit){ this.u=[]; this.r=[]; this.limit=limit||100; }
History.prototype.push=function(m){ this.u.push(JSON.stringify(m)); if(this.u.length>this.limit) this.u.shift(); this.r=[]; };
History.prototype.undo=function(cur){ if(!this.u.length) return null; this.r.push(JSON.stringify(cur)); return JSON.parse(this.u.pop()); };
History.prototype.redo=function(cur){ if(!this.r.length) return null; this.u.push(JSON.stringify(cur)); return JSON.parse(this.r.pop()); };
History.prototype.clear=function(){ this.u=[]; this.r=[]; };

window.PT_MODEL={make,clone,fromLib,addAtom,removeAtoms,bondIndex,setBond,cycleBond,withH,nb,used,valOptions,valenceTarget,missingH,parts,formulaParts,check,checkMessages,elLabel,elName:(s,lang)=>{ const n=D.get(s).n; return lang==='en'?(EN_NAME[n]||n):n; },counts,charge,mass,formula,toFile,fromFile,History,sub,sup};
})();
