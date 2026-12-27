/* ===== Vật lý: bộ giải mạch dùng chung, mạch một chiều mở rộng, mạch xoay chiều ===== */
(function(){
const P=window.PHYS, D=P.D, T=P.T, H=P.H, lbl=P.lbl, leads=P.leads, fI=P.fI, fU=P.fU;
const PI=Math.PI;
/* ---- định tuyến các hàm của bàn Vật lý theo từng bàn ---- */
['sim','panel','bg','over','tick','tap','act','added','moved','placed','dbl'].forEach(m=>{ const old=D[m]; D[m]=function(s){ const h=H[s.bench]; if(h&&h[m]) return h[m].apply(h,arguments); return old?old.apply(D,arguments):(m==='tick'?false:undefined); }; });
{ const oldA=D.actions; D.actions=function(o,s){ const h=H[o.bench]; if(h&&h.actions) return h.actions(o,s); return oldA?oldA(o,s):[]; }; }
{ const base=D.tip; Object.defineProperty(D,'tip',{get(){ const s=BENCH.S(); const h=s&&H[s.bench]; return (h&&h.tip)||base; }}); }
D.clearBench=(s,b)=>{ Object.keys(s.x).forEach(k=>{ if(k.endsWith('_'+b)) delete s.x[k]; }); if(H[b]&&H[b].clear) H[b].clear(s); };
D.benches=[['dien','Mạch một chiều'],['xc','Xoay chiều'],['quang','Quang học']];

/* ---------- số phức và phân tích nút ---------- */
const cx=(a,b)=>[a[0]+b[0],a[1]+b[1]], cs=(a,b)=>[a[0]-b[0],a[1]-b[1]], cm=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]], cd=(a,b)=>{ const d=b[0]*b[0]+b[1]*b[1]; return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]; }, ca=a=>Math.hypot(a[0],a[1]);
function nets(s,bench){ const items=s.items.filter(o=>o.bench===bench&&T[o.t]&&T[o.t].terms), wires=s.wires.filter(w=>w.bench===bench), par={}, key=(id,k)=>id+':'+k, find=x=>{ while(par[x]!==x){ par[x]=par[par[x]]; x=par[x]; } return x; };
  items.forEach(o=>{ T[o.t].terms(o).forEach((_,k)=>{ par[key(o.id,k)]=key(o.id,k); }); });
  wires.forEach(w=>{ const a=key(w.a[0],w.a[1]), b=key(w.b[0],w.b[1]); if(par[a]!==undefined&&par[b]!==undefined) par[find(a)]=find(b); });
  const deg={}; wires.forEach(w=>{ [key(w.a[0],w.a[1]),key(w.b[0],w.b[1])].forEach(k=>{ deg[k]=(deg[k]||0)+1; }); });
  const idx={}; let n=0; Object.keys(par).forEach(k=>{ const r=find(k); if(idx[r]===undefined) idx[r]=n++; });
  return {items:items,n:n,N:(o,k)=>idx[find(key(o.id,k))],open:o=>T[o.t].terms(o).filter((_,k)=>!deg[key(o.id,k)]).length}; }
/* phần tử: {k:'Z',a,b,z} | {k:'V',a(cực âm),b(cực dương),E,r} | {k:'X',p:[a,b],q:[c,d],n} ; nút 0 là nút gốc */
function mna(n,els){ const VS=els.filter(e=>e.k==='V'), XS=els.filter(e=>e.k==='X'), NN=n-1, sz=NN+VS.length*2+XS.length; if(n<1||sz<=0) return null;
  const A=[]; for(let i=0;i<sz;i++){ const r=[]; for(let j=0;j<=sz;j++) r.push([0,0]); A.push(r); }
  const add=(i,j,v)=>{ if(i>=0&&j>=0){ const c=A[i][j]; c[0]+=v[0]; c[1]+=v[1]; } }, nd=x=>x>0?x-1:-1;
  for(let i=0;i<NN;i++) add(i,i,[1e-9,0]);
  els.forEach(e=>{ if(e.k!=='Z') return; const y=cd([1,0],e.z), a=nd(e.a), b=nd(e.b); add(a,a,y); add(b,b,y); add(a,b,[-y[0],-y[1]]); add(b,a,[-y[0],-y[1]]); });
  VS.forEach((e,q)=>{ const kin=NN+q, cur=NN+VS.length+q, g=1/Math.max(1e-4,e.r), ia=nd(e.a), ib=nd(e.b); add(kin,kin,[g+1e-12,0]); add(ib,ib,[g,0]); add(kin,ib,[-g,0]); add(ib,kin,[-g,0]); add(kin,cur,[-1,0]); add(ia,cur,[1,0]); add(cur,kin,[1,0]); add(cur,ia,[-1,0]); A[cur][sz]=[e.E[0],e.E[1]]; });
  XS.forEach((e,q)=>{ const v=NN+VS.length*2+q, p1=nd(e.p[0]), p2=nd(e.p[1]), s1=nd(e.q[0]), s2=nd(e.q[1]), r=e.n; add(p1,v,[1,0]); add(p2,v,[-1,0]); add(s1,v,[-1/r,0]); add(s2,v,[1/r,0]); add(v,s1,[1,0]); add(v,s2,[-1,0]); add(v,p1,[-r,0]); add(v,p2,[r,0]); });
  for(let c=0;c<sz;c++){ let p=c, m=ca(A[c][c]); for(let r=c+1;r<sz;r++){ const v=ca(A[r][c]); if(v>m){ m=v; p=r; } } if(m<1e-300) return null; if(p!==c){ const t=A[p]; A[p]=A[c]; A[c]=t; } const pv=A[c][c];
    for(let r=0;r<sz;r++){ if(r===c) continue; const f=cd(A[r][c],pv); if(f[0]===0&&f[1]===0) continue; for(let k=c;k<=sz;k++){ const t=cm(f,A[c][k]); A[r][k][0]-=t[0]; A[r][k][1]-=t[1]; } } }
  const x=[]; for(let i=0;i<sz;i++) x.push(cd(A[i][sz],A[i][i])); const V=i=>i>0?x[i-1]:[0,0];
  els.forEach(e=>{ if(e.k==='Z'){ e.U=cs(V(e.a),V(e.b)); e.I=cd(e.U,e.z); } });
  VS.forEach((e,q)=>{ e.I=x[NN+VS.length+q]; e.U=cs(V(e.b),V(e.a)); });
  XS.forEach((e,q)=>{ e.Ip=x[NN+VS.length*2+q]; e.Up=cs(V(e.p[0]),V(e.p[1])); e.Us=cs(V(e.q[0]),V(e.q[1])); e.Is=[-e.Ip[0]/e.n,-e.Ip[1]/e.n]; });
  return {V:V}; }
const VF={red:1.8,green:2.2,blue:3,si:0.7};
const rTherm=o=>o.p.R25*Math.exp(3950*(1/(o.p.T+273.15)-1/298.15));
const rLdr=o=>Math.max(80,1e6*Math.pow(o.p.lux,-0.8));
/* dựng phần tử cho một thời điểm; mode: 'dc' | 'ac' (pha) | 'td' (theo thời gian, src(t)) */
function build(s,net,mode,st,w,t){ const els=[], map={};
  const push=(o,e,tag)=>{ e.o=o; e.tag=tag||'main'; els.push(e); (map[o.id]=map[o.id]||[]).push(e); return e; };
  net.items.forEach(o=>{ const a=net.N(o,0), b=net.N(o,1), p=o.p, R=v=>({k:'Z',a:a,b:b,z:[v,0]});
    switch(o.t){
      case 'battery': case 'battery9': case 'dcsrc': push(o,{k:'V',a:a,b:b,E:[p.E,0],r:p.r}); break;
      case 'acsrc': push(o,{k:'V',a:a,b:b,E:mode==='ac'?[p.U,0]:[p.U*Math.SQRT2*Math.sin(w*t),0],r:0.1}); break;
      case 'resistor': push(o,R(p.R)); break; case 'rheo': push(o,R(Math.max(0.1,p.Rmax*p.pos))); break;
      case 'bulb': { const Rh=p.Ud*p.Ud/p.Pd; push(o,R(p.burn?1e10:(mode==='td'?Rh:(st.bR[o.id]||Rh*0.4)))); break; }
      case 'switch': push(o,R(p.on?1e-4:1e11)); break; case 'fuse': push(o,R(p.blown?1e11:0.05)); break;
      case 'ammeter': case 'isens': push(o,R(0.01)); break; case 'voltmeter': case 'vsens': push(o,R(1e7)); break; case 'multimeter': push(o,R(P.isA(o)?0.01:1e7)); break;
      case 'therm': push(o,R(rTherm(o))); break; case 'ldr': push(o,R(rLdr(o))); break;
      case 'cap': push(o,mode==='ac'?{k:'Z',a:a,b:b,z:[1e-6,-1/(w*p.C*1e-6)]}:R(1e12)); break;
      case 'ind': push(o,mode==='ac'?{k:'Z',a:a,b:b,z:[Math.max(0.05,p.r),w*p.L*1e-3]}:R(Math.max(0.05,p.r))); break;
      case 'led': case 'diode': { const vf=VF[o.t==='led'?p.col:'si']; if(p.burn) push(o,R(1e11)); else if(st.dOn[o.id]) push(o,{k:'V',a:b,b:a,E:[vf,0],r:o.t==='led'?15:2,dio:vf}); else push(o,R(1e9)); break; }
      case 'bridge': { const A1=net.N(o,0), A2=net.N(o,1), Pp=net.N(o,2), Nn=net.N(o,3); [[A1,Pp],[A2,Pp],[Nn,A1],[Nn,A2]].forEach((q,i)=>{ const id=o.id+'#'+i; if(st.dOn[id]) push(o,{k:'V',a:q[1],b:q[0],E:[0.7,0],r:2,dio:0.7,did:id},'d'+i); else push(o,{k:'Z',a:q[0],b:q[1],z:[1e9,0],did:id},'d'+i); }); break; }
      case 'xfmr': push(o,{k:'X',p:[net.N(o,0),net.N(o,1)],q:[net.N(o,2),net.N(o,3)],n:p.N2/p.N1}); break;
      case 'scope': push(o,{k:'Z',a:net.N(o,0),b:net.N(o,1),z:[1e7,0]},'c1'); push(o,{k:'Z',a:net.N(o,2),b:net.N(o,3),z:[1e7,0]},'c2'); break; } });
  return {els:els,map:map}; }
/* lặp cho trạng thái điốt, đèn sợi đốt, cầu chì */
function solveAt(s,net,mode,st,w,t,quiet){ let B=null;
  for(let it=0;it<40;it++){ B=build(s,net,mode,st,w,t); const sol=mna(net.n,B.els); if(!sol) return null; let again=false;
    B.els.forEach(e=>{ const o=e.o;
      if((o.t==='led'||o.t==='diode')&&!o.p.burn){ if(e.dio){ const I=-e.I[0]; if(I<0){ st.dOn[o.id]=false; again=true; } else if(o.t==='led'&&I>0.06&&mode==='dc'){ o.p.burn=true; again=true; } } else { const vf=VF[o.t==='led'?o.p.col:'si']; if(e.U[0]>vf+0.005){ st.dOn[o.id]=true; again=true; } } }
      if(e.did){ if(e.dio){ if(-e.I[0]<0){ st.dOn[e.did]=false; again=true; } } else if(e.U[0]>0.705){ st.dOn[e.did]=true; again=true; } }
      if(o.t==='bulb'&&!o.p.burn&&mode!=='td'){ const Rh=o.p.Ud*o.p.Ud/o.p.Pd, Pw=ca(e.U)*ca(e.I), tgt=Rh*(0.1+0.9*Math.pow(Math.min(2,Pw/o.p.Pd),0.45)), cur=st.bR[o.id]||Rh*0.4, nx=0.5*cur+0.5*tgt; if(Math.abs(nx-cur)/cur>0.004){ st.bR[o.id]=nx; again=true; } if(Pw>o.p.Pd*2.2&&mode==='dc'){ o.p.burn=true; again=true; if(!quiet) BENCH.note('Bóng đèn bị đứt dây tóc vì hiệu điện thế quá lớn so với định mức.','bad'); } }
      if(o.t==='fuse'&&!o.p.blown&&ca(e.I)>o.p.Imax){ o.p.blown=true; again=true; if(!quiet) BENCH.note('Cầu chì '+vn(o.p.Imax,1)+' A bị đứt vì dòng điện vượt quá định mức.','bad'); } });
    if(!again) break; }
  return B; }
/* ---------- mạch một chiều ---------- */
function solveDC(s){ const net=nets(s,'dien'), st=s.x.st_dien||(s.x.st_dien={dOn:{},bR:{}}), res={el:{},warn:[]}; s.x.res_dien=res; if(!net.items.length) return;
  const B=solveAt(s,net,'dc',st,0,0); if(!B){ res.warn.push('Không giải được mạch.'); return; }
  net.items.forEach(o=>{ const es=B.map[o.id]||[]; if(!es.length) return; const e=es[0]; let U=e.U[0], I=e.I[0];
    if(e.k==='V'&&!e.dio){ /* nguồn */ } else if(e.dio){ I=-e.I[0]; }
    res.el[o.id]={U:U,I:I,P:Math.abs(U*I),open:net.open(o)}; if(o.p.burn) res.el[o.id].burn=true;
    if(o.t==='cap') Object.assign(res.el[o.id],{Q:o.p.C*1e-6*U,W:0.5*o.p.C*1e-6*U*U}); });
  net.items.forEach(o=>{ const r=res.el[o.id]; if(!r) return;
    if(/battery|dcsrc/.test(o.t)&&Math.abs(r.I)>3) res.warn.push('Đoản mạch: dòng qua nguồn '+fI(Math.abs(r.I))+'. Kiểm tra dây nối thẳng hai cực nguồn hoặc ampe kế mắc song song.');
    if(o.t==='ammeter'&&Math.abs(r.I)>2) res.warn.push('Dòng qua ampe kế quá lớn: ampe kế phải mắc nối tiếp.');
    if(o.t==='multimeter'&&P.isA(o)&&(Math.abs(r.I)>2||Math.abs(r.I)*(P.MMR[o.p.rng]||{k:1}).k>2*(P.MMR[o.p.rng]||{range:[0,1e9]}).range[1])) res.warn.push('Đồng hồ đa năng đang ở chức năng đo dòng điện mà dòng qua rất lớn: khi đo dòng điện phải mắc đồng hồ nối tiếp; muốn đo hiệu điện thế thì vặn núm sang V và cắm dây vào lỗ VΩ.');
    if(o.t==='ammeter'&&r.I<-1e-4) res.warn.push('Ampe kế mắc ngược cực (số chỉ âm). Đổi hai dây ở chốt + và −.');
    if(o.t==='voltmeter'&&r.U<-1e-3) res.warn.push('Vôn kế mắc ngược cực (số chỉ âm).'); }); }
const nm=o=>{ const t=T[o.t]; return o.t==='resistor'?'Điện trở '+(o.p.R>=1000?vn(o.p.R/1000,1)+' kΩ':o.p.R+' Ω'):o.t==='bulb'?'Đèn '+o.p.Ud+' V – '+o.p.Pd+' W':o.t==='cap'?'Tụ '+o.p.C+' µF':o.t==='ind'?'Cuộn cảm '+o.p.L+' mH':t.n; };
/* sổ thí nghiệm của bàn điện (giai đoạn 3): mỗi lần Ghi số đo lấy số chỉ của vôn kế và ampe kế đầu tiên trên bàn (đã làm tròn theo ĐCNN, có nhiễu);
   học sinh tự thêm cột tính (ví dụ R = U/I*1000), tự chọn trục và vùng khớp đường thẳng. Bảng cũ s.x['meas_<bàn>'] được chép sang một lần. */
const cotA=sa=>({u:'mA',dec:sa&&sa.unit!=='A'&&sa.div<0.1?2:1,err:sa?sa.div/2*({A:1000,mA:1,'µA':0.001}[sa.unit]||1):0});
function measCfg(s,bench){ const D=s.items.filter(o=>o.bench===bench), v=D.find(P.isV), A=D.filter(P.isA), a=A[0], sv=v&&P.meterSpec(v), sa=a&&P.meterSpec(a), rows=((s.x['nb_ms_'+bench]||{}).rows)||[], co=k=>rows.some(r=>r[k]!=null);
  /* mạch chỉ có một loại dụng cụ thì sổ chỉ có cột của dụng cụ đó; mạch không có vôn kế mà có hai ampe kế thì ghi I₁, I₂ */
  const hai=!v&&A.length>1||co('I2'), C=[]; if(v||co('U')||!a) C.push({k:'U',l:'U',u:'V',dec:sv&&sv.div<0.01?3:2,err:sv?sv.div/2*(sv.unit==='mV'?0.001:1):0}); if(a||co('I')||!v) C.push(Object.assign({k:'I',l:hai?'I₁':'I'},cotA(sa))); if(hai) C.push(Object.assign({k:'I2',l:'I₂'},cotA(A[1]&&P.meterSpec(A[1])))); const K=C.map(c=>c.k), ui=K.includes('U')&&K.includes('I');
  return {cols:C,level:window.MEAS?MEAS.level('ly',s.x['title_'+bench]):'thpt',repeat:false,x:ui?'I':K[0],y:ui?'U':K[1]||K[0],example:ui?'U/I*1000':K[0]+'/1000',
    hint:'Bấm Ghi số đo sau mỗi lần thay đổi mạch (đổi biến trở, hiệu điện thế nguồn…). Số đo lấy từ dụng cụ đo hiệu điện thế và dụng cụ đo cường độ dòng điện đầu tiên trên bàn (vôn kế, ampe kế, đồng hồ đa năng hoặc cảm biến), đã làm tròn theo độ chia nhỏ nhất và có sai số như dụng cụ thật (sai số dụng cụ bằng nửa độ chia nhỏ nhất).'}; }
function measPanel(s,bench){ const old=s.x['meas_'+bench]; if(old&&old.length&&window.NOTEBOOK){ const d=NOTEBOOK.state(s,'ms_'+bench); if(!d.rows.length) old.forEach(r=>d.rows.push({U:r[0],I:r[1]*1000})); delete s.x['meas_'+bench]; }
  return '<div class="row"><button class="btn sm pri" id="msRec">Ghi số đo</button></div>'+(window.NOTEBOOK?NOTEBOOK.html(s,'ms_'+bench,measCfg(s,bench)):''); }
function measBind(s,bench,el){ const rec=$('#msRec',el); if(!rec) return;
  rec.addEventListener('click',()=>{ const res=s.x['res_'+bench]||{el:{}}, M=s.items.filter(o=>o.bench===bench&&res.el[o.id]), v=M.find(P.isV), A=M.filter(P.isA), L=(v?[['U',v]]:[]).concat(A.slice(0,v?1:2).map((o,i)=>[i?'I2':'I',o])); if(!L.length){ toast('Cần ít nhất một dụng cụ đo hiệu điện thế hoặc cường độ dòng điện đã nối vào mạch.'); return; }
    const raw=o=>{ const r=res.el[o.id]; return bench==='xc'?meterVal(o,r):(P.isA(o)?r.I:r.U); }, R=L.map(([k,o])=>[k,P.meterRead(s,o,raw(o))]);
    if(R.some(x=>x[1].si==null)){ toast('Dụng cụ đo đang hỏng hoặc báo quá thang đo nên không ghi được. Đổi thang đo, thay cầu chì đồng hồ rồi ghi lại.'); return; }
    if(R.some(x=>x[1].over)) toast('Kim dụng cụ đo đang chạm đầu thang: số ghi được không đúng. Nên chọn thang đo lớn hơn.');
    const V={}; R.forEach(([k,r])=>{ V[k]=k==='U'?r.si:r.si*1000; }); NOTEBOOK.add(s,'ms_'+bench,V); BENCH.change(); });
  if(window.NOTEBOOK) NOTEBOOK.bind(el,s,'ms_'+bench,measCfg(s,bench)); }
function circuitTable(s,bench,res,ac){ const items=s.items.filter(o=>o.bench===bench&&res.el[o.id]&&!/switch|scope|bridge/.test(o.t)); if(!items.length) return ''; const td=res.mode==='td';
  return '<div class="tbl"><table class="t"><thead><tr><th>Thiết bị</th><th>U'+(ac?' hiệu dụng':'')+'</th><th>I'+(ac?' hiệu dụng':'')+'</th>'+(td?'<th>U trung bình</th>':'')+'<th>P</th></tr></thead><tbody>'+items.map(o=>{ const e=res.el[o.id], pas=!/ammeter|voltmeter|battery|dcsrc|acsrc/.test(o.t), U=pas?Math.abs(e.U):e.U, I=pas?Math.abs(e.I):e.I;
    return '<tr><td>'+esc(nm(o))+'</td><td>'+(P.isA(o)?'—':o.t==='xfmr'?fU(e.Up)+' / '+fU(e.Us):fU(Math.abs(U)<1e-9?0:U))+'</td><td>'+(P.isV(o)?'≈ 0':o.t==='xfmr'?fI(e.Ip)+' / '+fI(e.Is):fI(I))+'</td>'+(td?'<td>'+(o.t==='ammeter'||o.t==='xfmr'?'—':fU(Math.abs(e.Ua||0)))+'</td>':'')+'<td>'+(/ammeter|voltmeter|xfmr|bridge/.test(o.t)?'—':vn(e.P,3)+' W')+'</td></tr>'; }).join('')+'</tbody></table></div>'; }
/* ---------- linh kiện mới ---------- */
const box=(c,w,txt)=>{ leads(c,w,30); c.fillStyle=css('--surface'); c.strokeStyle=css('--ink'); c.lineWidth=2.2; c.fillRect(-30,-11,60,22); c.strokeRect(-30,-11,60,22); };
Object.assign(T,{
 therm:{n:'Điện trở nhiệt (NTC)',kind:'equip',w:110,h:40,rot:true,d:'Điện trở giảm khi nhiệt độ tăng. Đổi nhiệt độ để thấy dòng điện thay đổi.',p:{R25:10000,T:25},props:[{k:'R25',l:'Điện trở ở 25 °C',type:'select',num:true,o:[[1000,'1 kΩ'],[10000,'10 kΩ']]},{k:'T',l:'Nhiệt độ',type:'range',min:0,max:100,step:1,u:'°C',dec:0}],terms:()=>[[-55,0],[55,0]],
  draw(c,o){ box(c,110); c.strokeStyle=css('--ink'); c.lineWidth=1.6; c.beginPath(); c.moveTo(-34,16); c.lineTo(-18,16); c.lineTo(26,-18); c.stroke(); lbl(c,o,'t°',-30,-24,{s:12,f:css('--f-math')}); if(!o.icon) lbl(c,o,o.p.T+' °C · '+(rTherm(o)>=1000?vn(rTherm(o)/1000,2)+' kΩ':vn(rTherm(o),0)+' Ω'),0,28,{s:11.5,col:css('--muted')}); }},
 ldr:{n:'Quang trở (LDR)',kind:'equip',w:110,h:44,rot:true,d:'Điện trở giảm khi ánh sáng chiếu vào mạnh hơn.',p:{lux:100},props:[{k:'lux',l:'Độ rọi',type:'range',min:1,max:10000,step:1,u:'lux',dec:0}],terms:()=>[[-55,0],[55,0]],
  draw(c,o){ box(c,110); c.strokeStyle='#C77700'; c.lineWidth=1.5; [[-20,-30],[-6,-32]].forEach(p=>{ c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(p[0]+10,p[1]+14); c.stroke(); c.beginPath(); c.moveTo(p[0]+10,p[1]+14); c.lineTo(p[0]+3,p[1]+11); c.lineTo(p[0]+9,p[1]+7); c.closePath(); c.fillStyle='#C77700'; c.fill(); }); if(!o.icon) lbl(c,o,o.p.lux+' lux · '+(rLdr(o)>=1000?vn(rLdr(o)/1000,1)+' kΩ':vn(rLdr(o),0)+' Ω'),0,28,{s:11.5,col:css('--muted')}); }},
 diode:{n:'Diode bán dẫn',kind:'equip',w:100,h:40,rot:true,d:'Chỉ cho dòng điện đi từ anode (trái) sang cathode (phải), ngưỡng mở khoảng 0,7 V.',p:{},terms:()=>[[-50,0],[50,0]],
  draw(c,o){ leads(c,100,14); c.fillStyle=css('--ink'); c.beginPath(); c.moveTo(-14,-13); c.lineTo(12,0); c.lineTo(-14,13); c.closePath(); c.fill(); c.strokeStyle=css('--ink'); c.lineWidth=2.5; c.beginPath(); c.moveTo(13,-13); c.lineTo(13,13); c.stroke(); }},
 cap:{n:'Tụ điện',kind:'equip',w:100,h:44,rot:true,d:'Trong mạch một chiều, tụ ngăn dòng điện khi đã tích điện; điện tích Q = CU. Trong mạch xoay chiều, tụ có dung kháng Z = 1/(ωC).',p:{C:100},props:[{k:'C',l:'Điện dung',type:'select',num:true,o:[[1,'1 µF'],[4.7,'4,7 µF'],[10,'10 µF'],[47,'47 µF'],[100,'100 µF'],[470,'470 µF'],[1000,'1000 µF']]}],terms:()=>[[-50,0],[50,0]],
  draw(c,o){ leads(c,100,7); c.strokeStyle=css('--ink'); c.lineWidth=3; c.beginPath(); c.moveTo(-7,-16); c.lineTo(-7,16); c.moveTo(7,-16); c.lineTo(7,16); c.stroke(); lbl(c,o,o.p.C+' µF',0,-26,{s:12}); }},
 ind:{n:'Cuộn cảm',kind:'equip',w:120,h:40,rot:true,d:'Cuộn dây có độ tự cảm L; cảm kháng Z = ωL.',p:{L:100,r:5},props:[{k:'L',l:'Độ tự cảm',type:'select',num:true,o:[[10,'10 mH'],[50,'50 mH'],[100,'100 mH'],[200,'200 mH'],[500,'500 mH'],[1000,'1 H']]},{k:'r',l:'Điện trở dây',type:'range',min:0,max:50,step:1,u:'Ω',dec:0}],terms:()=>[[-60,0],[60,0]],
  draw(c,o){ leads(c,120,36); c.strokeStyle=css('--ink'); c.lineWidth=2.4; c.beginPath(); for(let i=0;i<4;i++){ c.arc(-27+i*18,0,9,PI,0); } c.stroke(); lbl(c,o,o.p.L+' mH',0,-22,{s:12}); }},
 acsrc:{n:'Nguồn xoay chiều',kind:'equip',w:130,h:80,rot:true,d:'Máy phát điện áp xoay chiều hình sin; điện áp hiệu dụng và tần số điều chỉnh được.',p:{U:6,f:50},props:[{k:'U',l:'Điện áp hiệu dụng',type:'range',min:0,max:24,step:0.5,u:'V',dec:1},{k:'f',l:'Tần số',type:'range',min:10,max:2000,step:5,u:'Hz',dec:0}],terms:()=>[[-65,22],[65,22]],
  draw(c,o){ c.fillStyle='#E6EAF0'; c.strokeStyle='#4A586A'; c.lineWidth=1.5; c.beginPath(); c.roundRect?c.roundRect(-55,-38,110,76,8):c.rect(-55,-38,110,76); c.fill(); c.stroke(); c.fillStyle='#1E2A1C'; c.fillRect(-40,-30,80,30); lbl(c,o,vn(o.p.U,1)+' V ~',0,-21,{col:'#9EF29A',f:css('--f-mono'),s:13,w:600}); lbl(c,o,o.p.f+' Hz',0,-8,{col:'#9EF29A',f:css('--f-mono'),s:11}); c.strokeStyle=css('--ink'); c.lineWidth=2.5; c.beginPath(); c.moveTo(-65,22); c.lineTo(-40,22); c.moveTo(40,22); c.lineTo(65,22); c.stroke(); c.fillStyle='#2A2A2A'; c.beginPath(); c.arc(-30,22,7,0,7); c.arc(30,22,7,0,7); c.fill(); c.strokeStyle='#C0392B'; c.lineWidth=1.6; c.beginPath(); for(let i=0;i<=20;i++){ const x=-10+i, y=22+5*Math.sin(i/20*2*PI); i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke(); }},
 xfmr:{n:'Máy biến áp',kind:'equip',w:150,h:120,d:'Máy biến áp lí tưởng: U₂/U₁ = N₂/N₁. Cuộn sơ cấp bên trái, cuộn thứ cấp bên phải.',p:{N1:200,N2:400},props:[{k:'N1',l:'Số vòng sơ cấp N₁',type:'select',num:true,o:[[100,'100'],[200,'200'],[400,'400'],[800,'800'],[1600,'1600']]},{k:'N2',l:'Số vòng thứ cấp N₂',type:'select',num:true,o:[[50,'50'],[100,'100'],[200,'200'],[400,'400'],[800,'800'],[1600,'1600']]}],terms:()=>[[-75,-40],[-75,40],[75,-40],[75,40]],
  draw(c,o){ c.fillStyle='#8A94A3'; c.fillRect(-40,-50,80,100); c.fillStyle=css('--surface'); c.fillRect(-22,-32,44,64); c.strokeStyle='#B5652E'; c.lineWidth=3; for(let i=0;i<6;i++){ c.beginPath(); c.moveTo(-46,-30+i*12); c.lineTo(-34,-24+i*12); c.stroke(); c.beginPath(); c.moveTo(34,-30+i*12); c.lineTo(46,-24+i*12); c.stroke(); } c.strokeStyle=css('--ink'); c.lineWidth=2.2; c.beginPath(); c.moveTo(-75,-40); c.lineTo(-46,-30); c.moveTo(-75,40); c.lineTo(-46,36); c.moveTo(75,-40); c.lineTo(46,-30); c.moveTo(75,40); c.lineTo(46,36); c.stroke(); lbl(c,o,'N₁ = '+o.p.N1,-52,-62,{s:12}); lbl(c,o,'N₂ = '+o.p.N2,52,-62,{s:12}); }},
 bridge:{n:'Cầu chỉnh lưu',kind:'equip',w:120,h:120,d:'Bốn diode mắc thành cầu: hai chốt bên trái nối với nguồn xoay chiều (~), chốt trên (+) và chốt dưới (−) bên phải nối với tải.',p:{},terms:()=>[[-60,-25],[-60,25],[60,-25],[60,25]],
  draw(c,o){ c.strokeStyle=css('--ink'); c.lineWidth=2; c.beginPath(); c.moveTo(0,-42); c.lineTo(42,0); c.lineTo(0,42); c.lineTo(-42,0); c.closePath(); c.stroke(); const dio=(x,y,a)=>{ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=css('--ink'); c.beginPath(); c.moveTo(-6,-6); c.lineTo(6,0); c.lineTo(-6,6); c.closePath(); c.fill(); c.fillRect(6,-6,2,12); c.restore(); }; dio(-21,-21,-PI/4); dio(21,21,-PI/4); dio(21,-21,PI/4); dio(-21,21,PI/4);
   c.lineWidth=2.2; c.beginPath(); c.moveTo(-60,-25); c.lineTo(-30,-25); c.lineTo(-42,0); c.moveTo(-60,25); c.lineTo(-30,25); c.lineTo(0,42); c.moveTo(60,-25); c.lineTo(30,-25); c.lineTo(42,0); c.moveTo(60,25); c.lineTo(30,25); c.lineTo(0,-42); c.stroke(); lbl(c,o,'~',-52,-38,{s:14}); lbl(c,o,'~',-52,38,{s:14}); lbl(c,o,'+',52,-38,{s:14,col:'#C0392B'}); lbl(c,o,'−',52,38,{s:14}); }},
 scope:{n:'Dao động kí hai kênh',kind:'equip',w:170,h:130,d:'Hiển thị đồ thị điện áp theo thời gian. Kênh 1: hai chốt trái; kênh 2: hai chốt phải (chốt trên là +).',p:{},terms:()=>[[-85,-25],[-85,25],[85,-25],[85,25]],
  draw(c,o){ c.fillStyle='#2A3341'; c.beginPath(); c.roundRect?c.roundRect(-70,-58,140,116,8):c.rect(-70,-58,140,116); c.fill(); c.fillStyle='#0C1A10'; c.fillRect(-60,-48,120,80); c.strokeStyle='rgba(120,200,120,.25)'; c.lineWidth=1; for(let i=1;i<6;i++){ c.beginPath(); c.moveTo(-60+i*20,-48); c.lineTo(-60+i*20,32); c.stroke(); } for(let i=1;i<4;i++){ c.beginPath(); c.moveTo(-60,-48+i*20); c.lineTo(60,-48+i*20); c.stroke(); }
   const w=(BENCH.S()&&BENCH.S().x.wave_xc)||{}, wv=w[o.id]; if(wv&&!o.icon){ [['c1','#9EF29A'],['c2','#F2D14C']].forEach(q=>{ const a=wv[q[0]]; if(!a) return; const mx=Math.max(1e-9,...a.map(Math.abs),...(wv.c1||[]).map(Math.abs),...(wv.c2||[]).map(Math.abs)); c.strokeStyle=q[1]; c.lineWidth=1.6; c.beginPath(); a.forEach((v,i)=>{ const x=-60+i/(a.length-1)*120, y=-8-v/mx*36; i?c.lineTo(x,y):c.moveTo(x,y); }); c.stroke(); }); }
   c.strokeStyle=css('--ink'); c.lineWidth=2.2; c.beginPath(); c.moveTo(-85,-25); c.lineTo(-70,-25); c.moveTo(-85,25); c.lineTo(-70,25); c.moveTo(85,-25); c.lineTo(70,-25); c.moveTo(85,25); c.lineTo(70,25); c.stroke(); lbl(c,o,'K1',-56,44,{s:11,col:'#9EF29A'}); lbl(c,o,'K2',56,44,{s:11,col:'#F2D14C'}); }}
});
/* ampe kế, vôn kế ở bàn xoay chiều đo giá trị hiệu dụng hoặc trung bình */
['ammeter','voltmeter'].forEach(t=>{ T[t].p=Object.assign({mode:'ac'},T[t].p||{}); T[t].props=(T[t].props||[]).concat([{k:'mode',l:'Chế độ đo',type:'select',o:[['ac','Xoay chiều (hiệu dụng)'],['dc','Một chiều (trung bình)']],show:o=>o.bench==='xc'}]); });
/* ---------- mạch xoay chiều ---------- */
function solveAC(s){ const net=nets(s,'xc'), st=s.x.st_xc||(s.x.st_xc={dOn:{},bR:{}}), res={el:{},warn:[],mode:''}, wave={}; s.x.res_xc=res; s.x.wave_xc=wave; if(!net.items.length) return;
  const src=net.items.find(o=>o.t==='acsrc'); const f=src?src.p.f:50, w=2*PI*f; res.f=f; const td=net.items.some(o=>/diode|led|bridge/.test(o.t)); res.mode=td?'td':'ac';
  if(!td){ const B=solveAt(s,net,'ac',st,w,0); if(!B){ res.warn.push('Không giải được mạch.'); return; }
    net.items.forEach(o=>{ const es=B.map[o.id]||[]; if(!es.length) return; const e=es[0];
      if(o.t==='xfmr'){ res.el[o.id]={Up:ca(e.Up),Us:ca(e.Us),Ip:ca(e.Ip),Is:ca(e.Is),U:0,I:0,P:0}; return; }
      if(o.t==='scope'){ const N=120, mk=z=>Array.from({length:N},(_,i)=>{ const t=i/(N-1)*2/f; return ca(z)*Math.SQRT2*Math.sin(w*t+Math.atan2(z[1],z[0])); }); wave[o.id]={c1:mk(es[0].U),c2:es[1]?mk(es[1].U):null,ph1:Math.atan2(es[0].U[1],es[0].U[0]),ph2:es[1]?Math.atan2(es[1].U[1],es[1].U[0]):0,A1:ca(es[0].U),A2:es[1]?ca(es[1].U):0}; res.el[o.id]={U:ca(es[0].U),I:0,P:0}; return; }
      const U=e.U, I=e.k==='V'?e.I:e.I, Pw=e.k==='V'?(U[0]*I[0]+U[1]*I[1]):Math.abs(U[0]*I[0]+U[1]*I[1]); res.el[o.id]={U:ca(U),I:ca(I),P:Pw,phU:Math.atan2(U[1],U[0]),phI:Math.atan2(I[1],I[0])}; });
    if(src&&res.el[src.id]){ const e=res.el[src.id]; res.Z=e.I>1e-9?src.p.U/e.I:Infinity; res.cos=e.I>1e-9?Math.max(-1,Math.min(1,e.P/(e.U*e.I))):NaN; } }
  else { const N=200, acc={}; for(let i=0;i<N;i++){ const t=i/N/f, B=solveAt(s,net,'td',st,w,t,true); if(!B) continue; net.items.forEach(o=>{ const es=B.map[o.id]||[]; if(!es.length) return; const a=acc[o.id]||(acc[o.id]={u:[],i:[],u2:[]}); const e=es[0]; let U=e.U[0], I=e.I[0]; if(e.dio) I=-I; if(o.t==='bridge'){ U=0; I=0; } if(o.t==='xfmr'){ a.u.push(e.Up[0]); a.u2.push(e.Us[0]); a.i.push(e.Ip[0]); return; } a.u.push(U); a.i.push(I); if(o.t==='scope') a.u2.push(es[1]?es[1].U[0]:0); }); }
    const rms=a=>Math.sqrt(a.reduce((x,v)=>x+v*v,0)/Math.max(1,a.length)), avg=a=>a.reduce((x,v)=>x+v,0)/Math.max(1,a.length);
    net.items.forEach(o=>{ const a=acc[o.id]; if(!a) return; if(o.t==='xfmr'){ res.el[o.id]={Up:rms(a.u),Us:rms(a.u2),Ip:rms(a.i),Is:0,U:0,I:0,P:0}; return; }
      const P0=avg(a.u.map((u,i)=>u*a.i[i])); res.el[o.id]={U:rms(a.u),I:rms(a.i),Ua:avg(a.u),Ia:avg(a.i),P:Math.abs(P0)};
      if(o.t==='scope'){ const two=x=>x.concat(x).filter((_,i)=>i%3===0); wave[o.id]={c1:two(a.u),c2:a.u2.some(v=>Math.abs(v)>1e-9)?two(a.u2):null}; } });
    res.warn.push('Mạch có diode nên được tính theo từng thời điểm; tụ điện và cuộn cảm trong mạch này được bỏ qua.'); }
  net.items.forEach(o=>{ const r=res.el[o.id]; if(r&&P.isMeter(o)&&o.p.mode==='dc'&&res.mode==='ac'){ r.Ua=0; r.Ia=0; } }); }
/* số chỉ đồng hồ ở bàn xoay chiều */
const meterVal=(o,r)=>o.p.mode==='dc'?(P.isA(o)?(r.Ia||0):(r.Ua||0)):(P.isA(o)?r.I:r.U); P.meterVal=meterVal;
['ammeter','voltmeter'].forEach(t=>{ const old=T[t].draw; T[t].draw=function(c,o,s){ if(o.bench!=='xc'||o.icon) return old.apply(this,arguments); const r=(BENCH.S().x.res_xc||{el:{}}).el[o.id]; const save=BENCH.S().x.res_xc; leads(c,100,26); c.fillStyle=css('--surface'); c.strokeStyle=css('--ink'); c.lineWidth=2.2; c.beginPath(); c.arc(0,0,26,0,7); c.fill(); c.stroke(); lbl(c,o,t==='ammeter'?'A':'V',0,-3,{s:20,w:700,f:css('--f-math')}); lbl(c,o,o.p.mode==='dc'?'—':'~',0,14,{s:12}); const v=r?meterVal(o,r):null; lbl(c,o,v==null?'—':(t==='ammeter'?fI(v):fU(v)),0,40,{s:13,w:600,f:css('--f-mono'),bg:'#1E2A1C',col:'#9EF29A'}); }; });
function sweep(s){ const net=nets(s,'xc'), src=net.items.find(o=>o.t==='acsrc'); if(!src||net.items.some(o=>/diode|led|bridge/.test(o.t))) return null; const st={dOn:{},bR:{}}, pts=[];
  for(let i=0;i<=80;i++){ const f=10*Math.pow(300,i/80), B=solveAt(s,net,'ac',st,2*PI*f,0,true); if(!B) continue; const e=(B.map[src.id]||[])[0]; if(e) pts.push([f,ca(e.I)*1000]); } return pts; }
/* ---------- đăng ký hai bàn điện ---------- */
H.dien={tip:'Nối dây: kéo từ một chấm tròn (cực) tới cực của thiết bị khác. Bấm vào công tắc để đóng hoặc mở. Mắc vôn kế, ampe kế rồi bấm Ghi số đo để vẽ đồ thị.',
 sim(s){ solveDC(s); },
 panel(s,el){ const r=s.x.res_dien||{el:{},warn:[]}; let h='<h3>Số liệu mạch điện</h3>';
   if(!s.items.some(o=>o.bench==='dien'&&/battery|dcsrc/.test(o.t))) h+='<p class="hint">Mạch chưa có nguồn điện.</p>';
   (r.warn||[]).filter((w,i,a)=>a.indexOf(w)===i).forEach(w=>{ h+='<p class="msg bad">'+esc(w)+'</p>'; });
   const op=s.items.filter(o=>o.bench==='dien'&&r.el[o.id]&&r.el[o.id].open); if(op.length) h+='<p class="hint">Còn '+op.length+' thiết bị chưa nối đủ các cực: '+op.map(o=>T[o.t].n).slice(0,3).join(', ')+'.</p>';
   h+=P.meterTable(s,'dien',r); /* không có dụng cụ thì không có số: chỉ hiện số chỉ của ampe kế, vôn kế */
   s.items.filter(o=>o.bench==='dien'&&o.t==='bulb'&&r.el[o.id]).forEach(o=>{ const Pw=r.el[o.id].P; h+='<p class="hint">Đèn '+o.p.Ud+' V – '+o.p.Pd+' W: '+(o.p.burn?'đã hỏng.':Pw<o.p.Pd*0.05?'không sáng.':Pw<o.p.Pd*0.8?'sáng yếu ('+Math.round(Pw/o.p.Pd*100)+' % công suất định mức).':Pw<=o.p.Pd*1.2?'sáng bình thường.':'sáng quá mức, dễ hỏng.')+'</p>'; });
   s.items.filter(o=>o.bench==='dien'&&o.t==='cap'&&r.el[o.id]).forEach(o=>{ const e=r.el[o.id]; h+=BENCH.done(s)?'<p class="msg">Đáp án – tụ '+o.p.C+' µF: U = '+fU(Math.abs(e.U))+', điện tích Q = CU = '+vn(Math.abs(e.Q)*1e6,1)+' µC, năng lượng W = ½CU² = '+vn(e.W*1000,2)+' mJ.</p>':'<p class="hint">Tụ '+o.p.C+' µF: mắc vôn kế song song với tụ để đo U rồi tự tính điện tích Q = CU, năng lượng W = ½CU². Khi đã tích đủ điện, không có dòng điện qua tụ (ampe kế nối tiếp chỉ 0).</p>'; });
   h+=measPanel(s,'dien');
   if(s.log.length) h+='<h3>Nhật kí</h3><ul class="blog">'+s.log.slice(0,6).map(l=>'<li class="'+l.cls+'">'+esc(l.m)+'</li>').join('')+'</ul>';
   el.innerHTML=h; measBind(s,'dien',el); }};
H.xc={tip:'Mắc nguồn xoay chiều với R, L, C hoặc máy biến áp; dùng dao động kí để xem dạng điện áp. Đổi tần số nguồn để tìm cộng hưởng.',
 sim(s){ solveAC(s); },
 panel(s,el){ const r=s.x.res_xc||{el:{},warn:[]}; let h='<h3>Số liệu mạch xoay chiều</h3>';
   if(!s.items.some(o=>o.bench==='xc'&&o.t==='acsrc')) h+='<p class="hint">Đặt một nguồn xoay chiều lên bàn.</p>';
   (r.warn||[]).forEach(w=>{ h+='<p class="hint">'+esc(w)+'</p>'; });
   h+=P.meterTable(s,'xc',r); /* giai đoạn 3, đợt 2: chỉ số chỉ ampe kế, vôn kế (giá trị hiệu dụng) */
   const L=s.items.filter(o=>o.bench==='xc'&&o.t==='ind'), C=s.items.filter(o=>o.bench==='xc'&&o.t==='cap'), src=s.items.find(o=>o.bench==='xc'&&o.t==='acsrc');
   if(src&&r.mode==='ac'&&isFinite(r.Z)&&BENCH.done(s)){ h+='<p class="msg">Đáp án:</p>'; h+='<div class="kv"><div><span>Tổng trở Z = U/I</span><b>'+vn(r.Z,1)+' Ω</b></div><div><span>Hệ số công suất cos φ</span><b>'+vn(r.cos,3)+'</b></div>'+(L.length===1&&C.length===1?'<div><span>Tần số cộng hưởng f₀ = 1/(2π√(LC))</span><b>'+vn(1/(2*PI*Math.sqrt(L[0].p.L*1e-3*C[0].p.C*1e-6)),1)+' Hz</b></div>':'')+'</div>'; }
   const x=s.items.filter(o=>o.bench==='xc'&&o.t==='xfmr'&&r.el[o.id]); x.forEach(o=>{ const e=r.el[o.id]; if(!BENCH.done(s)){ h+='<p class="hint">Máy biến áp '+o.p.N1+' / '+o.p.N2+' vòng: mắc vôn kế vào cuộn sơ cấp, thứ cấp để đo U₁, U₂ rồi so sánh U₂/U₁ với N₂/N₁.</p>'; return; } h+='<p class="msg">Đáp án – máy biến áp: U₁ = '+fU(e.Up)+', U₂ = '+fU(e.Us)+'; U₂/U₁ = '+vn(e.Up>1e-9?e.Us/e.Up:0,2)+', N₂/N₁ = '+vn(o.p.N2/o.p.N1,2)+'. '+(o.p.N2>o.p.N1?'Máy tăng áp.':o.p.N2<o.p.N1?'Máy hạ áp.':'')+'</p>'; });
   const sc=s.items.find(o=>o.bench==='xc'&&o.t==='scope'), wv=sc&&s.x.wave_xc&&s.x.wave_xc[sc.id];
   if(sc){ h+='<h3>Dao động kí</h3><canvas class="chart" id="xcScope" style="height:190px" aria-label="Màn hình dao động kí"></canvas>'; if(wv&&wv.A1!==undefined&&wv.c2) h+='<p class="hint">Biên độ kênh 1: '+fU(wv.A1*Math.SQRT2)+', kênh 2: '+fU(wv.A2*Math.SQRT2)+'. Kênh 2 '+(Math.abs(wv.ph2-wv.ph1)<0.02?'cùng pha với':'lệch pha '+vn(((wv.ph2-wv.ph1)*180/PI+540)%360-180,1)+'° so với')+' kênh 1.</p>';
    if(wv&&wv.c2&&s.items.some(o=>o.bench==='xc'&&o.t==='bridge')) h+='<p class="hint">Hai kênh ở đây đo độc lập với nhau. Dao động kí thật thường có hai kênh chung mát: không nối đồng thời hai kênh như trên vì sẽ làm chập mạch; hãy đo lần lượt từng điện áp hoặc dùng đầu đo vi sai.</p>'; }
   if(src&&r.mode==='ac') h+='<div class="row"><button class="btn sm" id="xcSweep">Quét tần số 10 Hz – 3 kHz</button></div><canvas class="chart" id="xcSw" style="height:170px" hidden aria-label="Cường độ dòng điện theo tần số"></canvas>';
   if(s.items.some(o=>o.bench==='xc'&&P.isV(o))&&s.items.some(o=>o.bench==='xc'&&P.isA(o))) h+=measPanel(s,'xc');
   el.innerHTML=h;
   if(sc){ const cv=$('#xcScope',el), f=r.f||50, per=2/f*1000; const mk=a=>(a||[]).map((v,i,arr)=>[i/(arr.length-1)*per,v]); drawChart(cv,{x0:0,x1:per,zero:false,series:[{pts:mk(wv&&wv.c1),color:'#3AAE4A'},{pts:mk(wv&&wv.c2),color:'#D9A21C'}],xlab:'t (ms)',ylab:'u (V)',legend:[['Kênh 1','#3AAE4A'],['Kênh 2','#D9A21C']]}); }
   const sw=$('#xcSweep',el); if(sw) sw.addEventListener('click',()=>{ const pts=sweep(s), cv=$('#xcSw',el); if(!pts) return; cv.hidden=false; const lx=pts.map(p=>[Math.log10(p[0]),p[1]]), mx=pts.reduce((a,p)=>p[1]>a[1]?p:a,[0,0]); drawChart(cv,{x0:1,x1:Math.log10(3000),y0:0,series:[{pts:lx,color:css('--c1')}],marks:[{x:Math.log10(mx[0]),y:mx[1],t:'I lớn nhất ở '+vn(mx[0],0)+' Hz',color:css('--c2')}],xlab:'log₁₀ f',ylab:'I (mA)'}); });
   measBind(s,'xc',el); }};
D.cats=D.cats.concat([{n:'Linh kiện điện tử',bench:'dien',items:['diode','therm','ldr','cap']},
 {n:'Nguồn và máy biến áp',bench:'xc',items:['acsrc','xfmr']},{n:'Linh kiện',bench:'xc',items:['resistor','ind','cap','bulb','diode','bridge']},{n:'Dụng cụ đo',bench:'xc',items:['ammeter','voltmeter','scope']},{n:'Đóng ngắt',bench:'xc',items:['switch']}]);
const A=(s,t,x,y,p)=>BENCH.addItem(s,t,x,y,p), W=(s,a,ka,b,kb)=>BENCH.wire(s,a,ka,b,kb);
D.templates=D.templates.concat([
 ['Đo suất điện động và điện trở trong của pin',s=>{ s.bench='dien'; const b=A(s,'battery',260,470,{r:2}), rh=A(s,'rheo',520,150,{Rmax:20,pos:0.5}), am=A(s,'ammeter',780,300), vm=A(s,'voltmeter',260,300), sw=A(s,'switch',560,470,{on:true}); am.rot=90;
   W(s,b,1,sw,0); W(s,sw,1,am,0); W(s,am,1,rh,1); W(s,rh,0,b,0); W(s,vm,0,b,1); W(s,vm,1,b,0); },'dien'],
 ['Đường đặc trưng I – U của đèn sợi đốt',s=>{ s.bench='dien'; const src=A(s,'dcsrc',300,470,{E:2}), am=A(s,'ammeter',300,150), b=A(s,'bulb',640,150), vm=A(s,'voltmeter',640,320); vm.rot=180; s.x.mmode_dien='IU';
   W(s,src,1,b,1); W(s,b,0,am,0); W(s,am,1,src,0); W(s,vm,0,b,1); W(s,vm,1,b,0); },'dien'],
 ['Đường đặc trưng I – U của diode',s=>{ s.bench='dien'; const src=A(s,'dcsrc',300,470,{E:3}), r=A(s,'resistor',260,150,{R:100}), d=A(s,'diode',520,150), am=A(s,'ammeter',780,300), vm=A(s,'voltmeter',520,300); am.rot=90; s.x.mmode_dien='IU';
   W(s,src,1,r,0); W(s,r,1,d,0); W(s,d,1,am,0); W(s,am,1,src,0); W(s,vm,0,d,0); W(s,vm,1,d,1); },'dien'],
 ['Điện trở nhiệt và quang trở trong mạch',s=>{ s.bench='dien'; const src=A(s,'battery9',220,470), th=A(s,'therm',420,150), am=A(s,'ammeter',760,300); am.rot=90; const l=A(s,'ldr',420,300,{lux:200}), am2=A(s,'ammeter',600,300);
   W(s,src,1,th,0); W(s,th,1,am,0); W(s,am,1,src,0); W(s,src,1,l,0); W(s,l,1,am2,0); W(s,am2,1,src,0); },'dien'],
 ['Mạch RLC nối tiếp, cộng hưởng',s=>{ s.bench='xc'; const src=A(s,'acsrc',200,470,{U:6,f:50}), r=A(s,'resistor',220,150,{R:20}), l=A(s,'ind',440,150,{L:200,r:5}), c=A(s,'cap',640,150,{C:47}), am=A(s,'ammeter',820,300), sc=A(s,'scope',560,420); am.rot=90;
   W(s,src,1,am,1); W(s,am,0,c,1); W(s,c,0,l,1); W(s,l,0,r,1); W(s,r,0,src,0); W(s,sc,0,src,1); W(s,sc,1,src,0); W(s,sc,2,r,1); W(s,sc,3,r,0); },'xc'],
 ['Máy biến áp',s=>{ s.bench='xc'; const src=A(s,'acsrc',160,300,{U:12,f:50}), x=A(s,'xfmr',480,300,{N1:400,N2:100}), v1=A(s,'voltmeter',320,140), b=A(s,'bulb',800,300,{Ud:3,Pd:1}), v2=A(s,'voltmeter',660,140); src.rot=90; b.rot=90;
   W(s,src,1,x,0); W(s,src,0,x,1); W(s,v1,0,x,0); W(s,v1,1,x,1); W(s,x,2,b,0); W(s,x,3,b,1); W(s,v2,0,x,2); W(s,v2,1,x,3); },'xc'],
 ['Chỉnh lưu nửa chu kì',s=>{ s.bench='xc'; const src=A(s,'acsrc',200,470,{U:6,f:50}), d=A(s,'diode',300,150), r=A(s,'resistor',600,150,{R:100}), vm=A(s,'voltmeter',600,300), sc=A(s,'scope',840,320); vm.rot=180; vm.p.mode='dc';
   W(s,src,1,d,0); W(s,d,1,r,1); W(s,r,0,src,0); W(s,vm,0,r,1); W(s,vm,1,r,0); W(s,sc,0,r,1); W(s,sc,1,r,0); W(s,sc,2,src,1); W(s,sc,3,src,0); },'xc'],
 ['Chỉnh lưu cả chu kì bằng cầu diode',s=>{ s.bench='xc'; const r=A(s,'resistor',170,190,{R:100}), br=A(s,'bridge',480,190), src=A(s,'acsrc',830,190,{U:6,f:50}), sc=A(s,'scope',480,430); src.rot=90; r.rot=90; br.rot=180; /* kênh 1 quay về tải, kênh 2 quay về nguồn để dây hai kênh không chồng nhau */
   W(s,src,1,br,0); W(s,src,0,br,1); W(s,br,2,r,1); W(s,br,3,r,0); W(s,sc,1,r,0); W(s,sc,0,r,1); W(s,sc,3,src,0); W(s,sc,2,src,1); s.wires.filter(w=>[w.a,w.b].some(e=>(e[0]===br.id&&e[1]===3)||(e[0]===sc.id&&e[1]===1))).forEach(w=>w.col='#1E1F22'); /* dây cực âm của tải màu đen */ },'xc']]);
/* thang đo mặc định của ampe kế (a), vôn kế (v) trong từng bài mạch một chiều: nhỏ nhất mà vẫn lớn hơn giá trị cần đo (giai đoạn 3) */
const RNG={'Hai bóng đèn mắc song song':{a:'3'},'Đèn LED và điện trở bảo vệ':{a:'0.06'},'Đo suất điện động và điện trở trong của pin':{v:'6'},'Đường đặc trưng I – U của đèn sợi đốt':{v:'6'},'Đường đặc trưng I – U của diode':{a:'0.06',v:'6'},'Điện trở nhiệt và quang trở trong mạch':{a:'0.006'}};
D.templates.forEach(t=>{ const r=RNG[t[0]]; if(!r) return; const f=t[1]; t[1]=function(s){ f.apply(this,arguments); s.items.forEach(o=>{ if(o.bench!=='dien') return; if(o.t==='ammeter'&&r.a) o.p.rng=r.a; if(o.t==='voltmeter'&&r.v) o.p.rng=r.v; }); }; });
/* ----- vẽ sát thực tế (V3) ----- */
if(window.V3){ const V=V3, dz=(k,f)=>{ T[k].draw=f; T[k].ownShadow=true; }, K=v=>v>=1000?vn(v/1000,v>=1e4?1:2)+' kΩ':vn(v,0)+' Ω';
dz('therm',(c,o)=>{ V.kit(c,110,38); V.ball(c,0,-1,11,'black'); V.txt(c,'NTC',0,0,{s:7.5,c:'#D8E0E8'}); if(!o.icon) lbl(c,o,o.p.T+' °C · '+K(rTherm(o)),0,31,{s:12.5}); });
dz('ldr',(c,o)=>{ V.kit(c,110,42); V.el(c,0,0,15,15); c.fillStyle=V.lin(c,0,-15,0,15,[[0,'#FBF4DD'],[1,'#C9B98C']]); c.fill(); c.strokeStyle='#7E6E44'; c.lineWidth=1.2; c.stroke(); c.save(); V.el(c,0,0,12,12); c.clip(); c.strokeStyle='#C2402C'; c.lineWidth=2.2; c.beginPath(); for(let i=0;i<8;i++){ const y=-10.5+i*3; c.lineTo(i%2?9:-9,y); c.lineTo(i%2?-9:9,y); } c.stroke(); c.restore(); if(!o.icon) lbl(c,o,o.p.lux+' lux · '+K(rLdr(o)),0,33,{s:12.5}); });
dz('diode',(c,o)=>{ V.kit(c,100,36); V.barH(c,-19,0,38,16,'black',4); c.fillStyle=V.lin(c,0,-8,0,8,V.S4('white')); c.fillRect(9,-8,5,16); c.strokeStyle='#8DA0B2'; c.fillStyle='#8DA0B2'; c.lineWidth=1.2; });
dz('cap',(c,o)=>{ V.kit(c,100,38); V.barH(c,-20,0,40,24,'blue',5); V.barH(c,16,0,4,24,'steel',2); c.fillStyle='rgba(235,243,250,.85)'; c.fillRect(-14,-12,5,24); lbl(c,o,o.p.C+' µF',0,-30,{s:14,w:600}); });
dz('ind',(c,o)=>{ V.kit(c,120,40); V.barH(c,-31,0,62,9,'iron',2); for(let i=0;i<13;i++){ const x=-24+i*4; c.strokeStyle='#6B3013'; c.lineWidth=3.6; c.beginPath(); c.ellipse(x,0,2.6,13,.1,0,Math.PI*2); c.stroke(); c.strokeStyle='#E79C6C'; c.lineWidth=1.6; c.beginPath(); c.ellipse(x,0,2.6,13,.1,Math.PI*.7,Math.PI*1.5); c.stroke(); } lbl(c,o,o.p.L+' mH',0,-31,{s:14,w:600}); });
dz('acsrc',(c,o)=>{ V.ground(c,0,40,64); [-1,1].forEach(k=>V.barH(c,k<0?-65:36,22,29,5,'steel',2)); ART.casing(c,-55,-40,110,80,8,'grey'); ART.lcd(c,-46,-33,60,22,vn(o.p.U,1),{digits:4,unit:'V'}); ART.lcd(c,-46,-9,60,16,String(o.p.f),{digits:4,unit:'Hz'}); V.ball(c,34,-14,12,'black'); V.line(c,[[34,-14],[40,-23]],'#fff',2); ART.post(c,-34,24,'red'); ART.post(c,34,24,'black'); V.txt(c,'~',0,24,{s:20,w:700,c:'#22384F'}); });
dz('xfmr',(c,o)=>{ V.ground(c,0,56,74); [[-75,-40],[-75,40],[75,-40],[75,40]].forEach(p=>V.barH(c,p[0]<0?-75:48,p[1],27,5,'copper',2)); V.box(c,-44,-52,88,104,4,V.lin(c,0,-52,0,52,[[0,'#7F8B97'],[1,'#4B5762']])); c.strokeStyle='rgba(20,30,40,.35)'; c.lineWidth=1; for(let i=0;i<5;i++) c.strokeRect(-41+i*3.6,-49+i*3.6,82-i*7.2,98-i*7.2); V.box(c,-20,-31,40,62,2,V.dk()?'#26333F':'#E6EDF3'); [-32,32].forEach((x,j)=>{ V.box(c,x-19,-36,38,72,4,'#E8EDF1'); const n=j?o.p.N2:o.p.N1, m=Math.max(7,Math.min(22,Math.round(n/30))); for(let i=0;i<m;i++){ const h=64/m; V.box(c,x-17,-32+i*h,34,h*.86,h*.4,V.lin(c,0,-32+i*h,0,-32+(i+.86)*h,V.S4('copper'))); } }); lbl(c,o,'N₁ = '+o.p.N1,-48,-68,{s:13,w:600}); lbl(c,o,'N₂ = '+o.p.N2,48,-68,{s:13,w:600}); });
dz('bridge',(c,o)=>{ V.ground(c,0,42,54); [[-60,-25],[-60,25],[60,-25],[60,25]].forEach(p=>V.barH(c,p[0]<0?-60:34,p[1],26,5,'steel',2)); V.box(c,-42,-42,84,84,7,V.lin(c,-42,-42,42,42,[[0,'#59636E'],[.4,'#2A3138'],[1,'#11151A']])); c.strokeStyle='rgba(225,234,242,.85)'; c.lineWidth=1.4; c.beginPath(); c.moveTo(0,-26); c.lineTo(26,0); c.lineTo(0,26); c.lineTo(-26,0); c.closePath(); c.stroke(); [[-13,-13,-.785],[13,13,-.785],[13,-13,.785],[-13,13,.785]].forEach(q=>{ c.save(); c.translate(q[0],q[1]); c.rotate(q[2]); c.fillStyle='#E1EAF2'; c.beginPath(); c.moveTo(-5,-5); c.lineTo(5,0); c.lineTo(-5,5); c.closePath(); c.fill(); c.fillRect(5,-5,1.6,10); c.restore(); }); lbl(c,o,'~',-52,-39,{s:16,w:700}); lbl(c,o,'~',-52,41,{s:16,w:700}); lbl(c,o,'+',52,-39,{s:16,w:700,col:'#C0342A'}); lbl(c,o,'−',52,41,{s:16,w:700}); });
dz('scope',(c,o)=>{ V.ground(c,0,62,84); [[-85,-25],[-85,25],[85,-25],[85,25]].forEach(p=>V.barH(c,p[0]<0?-85:68,p[1],17,6,'brass',2)); ART.casing(c,-73,-62,146,124,8,'grey'); V.box(c,-65,-54,106,80,4,'#0B1210'); c.strokeStyle='rgba(120,220,150,.22)'; c.lineWidth=1; c.beginPath(); for(let i=1;i<8;i++){ c.moveTo(-65+i*13.25,-54); c.lineTo(-65+i*13.25,26); } for(let i=1;i<6;i++){ c.moveTo(-65,-54+i*13.3); c.lineTo(41,-54+i*13.3); } c.stroke();
  const w=(BENCH.S()&&BENCH.S().x.wave_xc)||{}, wv=w[o.id]; if(wv&&!o.icon){ const mx=Math.max(1e-9,...(wv.c1||[]).map(Math.abs),...(wv.c2||[]).map(Math.abs)); [['c1','#7DF59A'],['c2','#FFD84A']].forEach(q=>{ const a=wv[q[0]]; if(!a) return; c.strokeStyle=q[1]; c.lineWidth=1.9; c.beginPath(); a.forEach((v,i)=>{ const x=-65+i/(a.length-1)*106, y=-14-v/mx*35; i?c.lineTo(x,y):c.moveTo(x,y); }); c.stroke(); }); }
  c.fillStyle=V.lin(c,-65,-54,0,26,[[0,'rgba(255,255,255,.16)'],[.5,'rgba(255,255,255,0)']]); c.fillRect(-65,-54,106,80); [[-42],[-18],[6]].forEach(q=>V.ball(c,57,q[0],8,'black')); [[-56,'K1','#1E7F3B'],[56,'K2','#9A7400']].forEach(q=>V.txt(c,q[1],q[0],44,{s:12,c:q[2],w:700})); [-24,-6,12,30].forEach((x,i)=>V.box(c,x-6,38,12,9,2,i?'#5D6B7A':'#2E8B4A')); }); }
})();
