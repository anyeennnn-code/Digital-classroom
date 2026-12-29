/* ===== Mô phỏng viết mới, đợt 1b – Hóa học (6 mục). Ca vàng: tests/t_gd6b.js. */
(function(){
if(!window.MPS2||!window.MPK) return;
const vn=MPS2.vn, K=MPK, T=K.T, PI=Math.PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs;
const R=o=>MPS2.reg(o);
const SUP=s=>String(s).replace(/\d/g,x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[x]);

/* 1. Cấu hình electron 20 nguyên tố đầu */
const EL=['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca'];
const ELN=['Hydrogen','Helium','Lithium','Beryllium','Boron','Carbon','Nitơ','Oxygen','Fluorine','Neon','Natri','Magnesium','Nhôm','Silicon','Phosphorus','Lưu huỳnh','Chlorine','Argon','Kali','Calcium'];
const ORB=[['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2]];
function econf(Z){ let r=Z; const parts=[]; ORB.forEach(o=>{ if(r<=0) return; const n=Math.min(r,o[1]); parts.push([o[0],n]); r-=n; }); const shells=[0,0,0,0]; parts.forEach(q=>shells[+q[0][0]-1]+=q[1]); const per=shells.filter(x=>x>0).length, last=shells[per-1];
  const lastSub=parts[parts.length-1][0], grpA=lastSub.endsWith('s')?(Z===2?8:parts[parts.length-1][1]):2+parts[parts.length-1][1];
  const kind=Z===2||grpA===8?'khí hiếm':grpA<=3&&Z!==1&&Z!==5?'kim loại':'phi kim'; return {parts,shells,per,grp:grpA,val:last,txt:parts.map(q=>q[0]+SUP(q[1])).join(' '),kind,block:lastSub.slice(-1)}; }
const ROMA=['','I','II','III','IV','V','VI','VII','VIII'];
R({ id:'hoa.nt.cau-hinh-electron', q:'Từ cấu hình electron, làm sao biết vị trí của nguyên tố trong bảng tuần hoàn?',
  params:[{k:'Z',l:'Số hiệu nguyên tử Z',min:1,max:20,step:1,def:11,dec:0}],
  qty:{per:{l:'Chu kì',dec:0},grp:{l:'Nhóm (A)',dec:0},val:{l:'Số electron lớp ngoài cùng',dec:0}}, show:['per','grp','val'], rec:{cols:['Z','per','grp','val']},
  model:{ init(){ return {}; }, derived(st,p){ return Object.assign({valid:true},econf(p.Z)); } },
  views:{ macro(c,W,H,st,p,d){ const cx=W/2, cy=H/2+6, R0=Math.min(W,H)/2-24, n=d.per; K.dot(c,cx,cy,16,'#E8590C'); K.txt(c,'+'+p.Z,cx,cy,{a:'center',s:12,w:700,c:'#fff'});
      for(let s=0;s<n;s++){ const r=28+(R0-28)*(s+1)/n; c.strokeStyle=K.mut(); c.lineWidth=1.2; c.beginPath(); c.arc(cx,cy,r,0,7); c.stroke(); const k=d.shells[s]; for(let i=0;i<k;i++){ const a=-PI/2+2*PI*i/k; K.dot(c,cx+r*cos(a),cy+r*sin(a),5,s===n-1?K.col(2):K.col(1)); } }
      K.txt(c,EL[p.Z-1]+' – '+T(ELN[p.Z-1]),12,16,{s:14,w:700}); K.txt(c,d.txt,12,36,{s:13,w:600,c:K.col(1)}); K.txt(c,T('Lớp electron')+': '+d.shells.filter(x=>x).join(', '),12,H-14,{s:11,c:K.mut()}); },
    secondName:'Ô orbital',
    second(c,W,H,st,p,d){ const bw=22, x0=20; let y=H-30; ORB.forEach((o,j)=>{ const n=o[1]/2, q=d.parts.find(z=>z[0]===o[0]); const e=q?q[1]:0; K.txt(c,o[0],x0,y,{s:12,w:700}); for(let i=0;i<n;i++){ const x=x0+30+i*(bw+4)+(o[0].endsWith('p')?60:0); c.strokeStyle=K.ink(); c.lineWidth=1.2; c.strokeRect(x,y-bw/2,bw,bw); const up=i<e, dn=e>n&&i<e-n; if(up) K.arrow(c,x+7,y+8,x+7,y-8,K.col(1),1.6,5); if(dn) K.arrow(c,x+15,y-8,x+15,y+8,K.col(2),1.6,5); } y-=(H-50)/6; }); K.txt(c,T('Quy tắc Hund và nguyên lí Pauli'),12,12,{s:11,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Thứ tự mức năng lượng'))+': 1s 2s 2p 3s 3p 4s 3d…',esc(T('Số lớp electron = số thứ tự chu kì')),esc(T('Nguyên tố s, p: số electron lớp ngoài cùng = số thứ tự nhóm A'))]),
  explain(st,p,d,lv,ctx){ return [{t:T('{e}: {c}. Có {n} lớp electron nên thuộc chu kì {n}; {v} electron lớp ngoài cùng, nguyên tố {b} nên thuộc nhóm {g}A.',{e:EL[p.Z-1],c:d.txt,n:d.per,v:d.val,b:d.block,g:ROMA[d.grp]})},{t:T('Loại nguyên tố: {k}.',{k:T(d.kind)})}].concat(p.Z===19||p.Z===20?[{t:T('Sau 3p là 4s (mức năng lượng 4s thấp hơn 3d) nên K, Ca có electron ở lớp thứ tư.')}]:[]); },
  poe:[{q:'Nguyên tố có Z = 17 thuộc chu kì và nhóm nào?',opts:[['a','Chu kì 3, nhóm VIIA'],['b','Chu kì 7, nhóm IIIA'],['c','Chu kì 3, nhóm VA']],ans:'a',need:0,why:'1s² 2s² 2p⁶ 3s² 3p⁵: 3 lớp, 7 electron lớp ngoài cùng.',mis:'Số hiệu nguyên tử cho biết số nhóm.'}],
  limits:['Chỉ xét 20 nguyên tố đầu (chưa có phân lớp d)','Mô hình lớp electron dạng vòng tròn chỉ để minh họa số electron'] });

/* 2. Hình học phân tử theo VSEPR */
const VS={ BeCl2:{f:'BeCl₂',a:'Be',x:2,e:0,ang:180,g:'Đường thẳng'}, CO2:{f:'CO₂',a:'C',x:2,e:0,ang:180,g:'Đường thẳng'}, BF3:{f:'BF₃',a:'B',x:3,e:0,ang:120,g:'Tam giác phẳng'}, SO2:{f:'SO₂',a:'S',x:2,e:1,ang:119,g:'Gấp khúc (chữ V)'}, CH4:{f:'CH₄',a:'C',x:4,e:0,ang:109.5,g:'Tứ diện'}, NH3:{f:'NH₃',a:'N',x:3,e:1,ang:107,g:'Chóp tam giác'}, H2O:{f:'H₂O',a:'O',x:2,e:2,ang:104.5,g:'Gấp khúc (chữ V)'} };
const vsDirs=(x,e)=>{ const n=x+e; if(n===2) return [[1,0,0],[-1,0,0]]; if(n===3) return [0,1,2].map(i=>[cos(2*PI*i/3),sin(2*PI*i/3),0]); const t=Math.acos(-1/3); return [[0,0,1],[sin(t),0,cos(t)],[sin(t)*cos(2*PI/3),sin(t)*sin(2*PI/3),cos(t)],[sin(t)*cos(4*PI/3),sin(t)*sin(4*PI/3),cos(t)]]; };
R({ id:'hoa.nt.vsepr', time:'cont', tscale:1, q:'Vì sao phân tử H₂O có dạng gấp khúc còn CO₂ thẳng hàng?',
  params:[{k:'m',l:'Phân tử',opts:Object.keys(VS).map(k=>[k,VS[k].f]),def:'H2O'}],
  qty:{x:{l:'Số nguyên tử liên kết với nguyên tử trung tâm',dec:0},e:{l:'Số cặp electron không liên kết',dec:0},ang:{l:'Góc liên kết',u:'°',dec:1}}, show:['x','e','ang'], rec:{cols:['x','e','ang']},
  keepState(){},
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t+=dt; }, derived(st,p){ const m=VS[p.m]; return {valid:true,x:m.x,e:m.e,ang:m.ang,g:m.g}; } },
  views:{ macro(c,W,H,st,p,d){ const m=VS[p.m], dirs=vsDirs(m.x,m.e), a=st.t*0.6, cx=W/2, cy=H/2, L=Math.min(W,H)*0.3, P=v=>{ const x=v[0]*cos(a)+v[1]*sin(a), y=-v[0]*sin(a)+v[1]*cos(a), z=v[2]; return [cx+x*L, cy-(z*0.9+y*0.35)*L, y]; };
      const items=dirs.map((v,i)=>({i,p:P(v),lp:i>=m.x})).sort((u,v)=>u.p[2]-v.p[2]); const center=()=>{ K.dot(c,cx,cy,20,'#E8590C',K.ink()); K.txt(c,m.a,cx,cy,{a:'center',s:13,w:700,c:'#fff'}); };
      let drawnC=false; items.forEach(it=>{ if(!drawnC&&it.p[2]>0){ center(); drawnC=true; } if(it.lp){ c.fillStyle='rgba(120,90,220,.22)'; c.beginPath(); c.ellipse((cx+it.p[0])/2,(cy+it.p[1])/2,L*0.28,L*0.16,Math.atan2(it.p[1]-cy,it.p[0]-cx),0,2*PI); c.fill(); K.dot(c,(cx*0.4+it.p[0]*0.6)-4,(cy*0.4+it.p[1]*0.6),3,'#6E56CF'); K.dot(c,(cx*0.4+it.p[0]*0.6)+4,(cy*0.4+it.p[1]*0.6),3,'#6E56CF'); } else { K.seg(c,cx,cy,it.p[0],it.p[1],K.ink(),4); K.dot(c,it.p[0],it.p[1],14,'#4DABF7',K.ink()); K.txt(c,m.f.replace(/[₀-₉]/g,'').replace(m.a,'').slice(0,2)||'X',it.p[0],it.p[1],{a:'center',s:10,w:700,c:'#fff'}); } });
      if(!drawnC) center(); K.txt(c,T(m.g)+' – '+vn(m.ang,1)+'°',12,16,{s:13,w:700}); } },
  card:(p,d,lv,ctx)=>{ const m=VS[p.m]; return K.card(['AX<sub>'+m.x+'</sub>E<sub>'+m.e+'</sub>: '+esc(T(m.g)),esc(T('Các cặp electron hóa trị đẩy nhau để xa nhau nhất')),esc(T('Cặp electron không liên kết đẩy mạnh hơn cặp liên kết nên góc liên kết bị ép nhỏ lại'))]); },
  explain(st,p,d,lv,ctx){ const m=VS[p.m]; return [{t:T('{f} có {x} nguyên tử liên kết và {e} cặp electron không liên kết quanh {a}: dạng {g}, góc liên kết {g2}°.',{f:m.f,x:m.x,e:m.e,a:m.a,g:lc(T(m.g)),g2:vn(m.ang,1)})}].concat(m.e?[{t:T('Cặp electron không liên kết chiếm chỗ nhưng không nhìn thấy trong hình dạng phân tử, làm phân tử gấp khúc hoặc chóp.')}]:[]); },
  poe:[{q:'Góc liên kết trong H₂O so với CH₄ (109,5°) thế nào?',opts:[['lt','Nhỏ hơn'],['eq','Bằng'],['gt','Lớn hơn']],ans:'lt',need:0,why:'Hai cặp electron không liên kết của O đẩy mạnh hơn, ép góc H–O–H còn 104,5°.',mis:'H₂O có 2 liên kết nên thẳng hàng 180° như CO₂.'}],
  limits:['Góc liên kết là giá trị thực nghiệm tham khảo','Hình 3D vẽ đơn giản, không theo tỉ lệ kích thước nguyên tử'],
  /* mở đúng phân tử ở chế độ VSEPR của phân hệ Cấu trúc phân tử (đợt 3, Việc 18); 7 khóa của VS trùng khóa thư viện PT_LIB */
  link:{l:'Mở trong Cấu trúc phân tử',when:()=>!!(window.PHANTU&&PHANTU.open),go:p=>PHANTU.open({k:p.m,mode:'vsepr'})} });

/* 3. Tinh thể ion NaCl */
const CRY={NaCl:{f:'NaCl',a:564,M:58.44,c:'Na⁺',an:'Cl⁻'},KCl:{f:'KCl',a:629,M:74.55,c:'K⁺',an:'Cl⁻'},MgO:{f:'MgO',a:421,M:40.30,c:'Mg²⁺',an:'O²⁻'}};
const NA=6.022e23, rho=k=>4*CRY[k].M/(NA*Math.pow(CRY[k].a*1e-10,3));
R({ id:'hoa.nt.tinh-the-nacl', time:'cont', tscale:1,
  /* R6 của docs/ve-3d/SPEC.md: chỉ NaCl có mô hình trong Cấu trúc phân tử (KCl, MgO không) */
  link:{l:'Mở trong Cấu trúc phân tử',ok:()=>!!(window.PHANTU&&PHANTU.open),when:p=>!!(window.PHANTU&&PHANTU.open)&&p.k==='NaCl',go:()=>PHANTU.open({crystal:{type:'nacl',n:2,count:false},title:'NaCl'})}, q:'Trong tinh thể muối ăn, mỗi ion Na⁺ được bao quanh bởi bao nhiêu ion Cl⁻?',
  params:[{k:'k',l:'Chất',opts:Object.keys(CRY).map(k=>[k,CRY[k].f]),def:'NaCl'},{k:'cnt',l:'Cách đếm ion trong ô mạng',opts:[['all','Hiện cả ô'],['corner','Tô ion ở đỉnh (×⅛)'],['face','Tô ion ở tâm mặt (×½)']],def:'all'}],
  qty:{a:{l:'Hằng số mạng a',u:'pm',dec:0},n:{l:'Số đơn vị công thức trong một ô mạng',dec:0},cn:{l:'Số phối trí',dec:0},rho:{l:'Khối lượng riêng',u:'g/cm³',dec:2}}, show:['a','n','cn','rho'], rec:{cols:['a','rho']},
  keepState(){},
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t+=dt; }, derived(st,p){ return {valid:true,a:CRY[p.k].a,n:4,cn:6,rho:rho(p.k)}; } },
  views:{ macro(c,W,H,st,p,d){ const a=st.t*0.4, L=Math.min(W,H)*0.26, cx=W/2, cy=H/2, P=(x,y,z)=>{ const X=x*cos(a)-y*sin(a), Y=x*sin(a)+y*cos(a); return [cx+X*L, cy-(z*0.9+Y*0.3)*L, Y]; }, pts=[];
      for(let i=0;i<=2;i++) for(let j=0;j<=2;j++) for(let k=0;k<=2;k++){ const an=(i+j+k)%2===0, nb=[i,j,k].filter(v=>v===0||v===2).length; pts.push({q:P(i-1,j-1,k-1),an,corner:nb===3,face:nb===1}); }
      [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]].forEach((u,i,A)=>{ const v=A[(i+1)%4]; [[-1],[1]].forEach(z=>{ const p1=P(u[0],u[1],z[0]), p2=P(v[0],v[1],z[0]); K.seg(c,p1[0],p1[1],p2[0],p2[1],K.mut(),1); }); const p1=P(u[0],u[1],-1), p2=P(u[0],u[1],1); K.seg(c,p1[0],p1[1],p2[0],p2[1],K.mut(),1); });
      pts.sort((u,v)=>u.q[2]-v.q[2]).forEach(o=>{ const hl=(p.cnt==='corner'&&o.corner&&o.an)||(p.cnt==='face'&&o.face&&o.an); const dim=p.cnt!=='all'&&!hl; c.globalAlpha=dim?0.25:1; K.dot(c,o.q[0],o.q[1],o.an?13:8,o.an?'#2F9E44':'#868E96',K.ink()); c.globalAlpha=1; });
      K.txt(c,CRY[p.k].an+' '+T('(xanh lớn)')+', '+CRY[p.k].c+' '+T('(xám nhỏ)'),12,14,{s:11,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Ion âm ở đỉnh'))+': 8 × ⅛ = 1; '+esc(T('ở tâm mặt'))+': 6 × ½ = 3 ⇒ 4','D = 4M / (N<sub>A</sub> · a³) = '+ctx.f('rho',d.rho)]),
  explain(st,p,d,lv,ctx){ const C=CRY[p.k], CX={NaCl:'Tinh thể NaCl: ion Na⁺ và Cl⁻ đều mang điện tích 1, cạnh ô mạng 564 pm; nhiệt độ nóng chảy khoảng 801 °C.',KCl:'Tinh thể KCl: ion K⁺ lớn hơn Na⁺ nên cạnh ô mạng dài hơn (629 pm), các ion xa nhau hơn, lực hút yếu hơn NaCl; nhiệt độ nóng chảy khoảng 770 °C.',MgO:'Tinh thể MgO: ion Mg²⁺ và O²⁻ mang điện tích 2, nhỏ hơn nên ở gần nhau (cạnh ô 421 pm); lực hút tĩnh điện mạnh hơn nhiều nên nhiệt độ nóng chảy rất cao, khoảng 2 852 °C.'}, CN={all:'Ion ở đỉnh ô mạng thuộc 8 ô, ở tâm mặt thuộc 2 ô, ở giữa cạnh thuộc 4 ô nên mỗi ô có 4 ion âm và 4 ion dương.',corner:'8 ion ở đỉnh, mỗi ion chỉ có ⅛ nằm trong ô: 8 × ⅛ = 1 ion.',face:'6 ion ở tâm mặt, mỗi ion chỉ có ½ nằm trong ô: 6 × ½ = 3 ion; cộng 1 ion từ các đỉnh được 4 ion âm mỗi ô.'}; return [{t:T(CX[p.k])},{t:T('Mỗi ion {c} được bao quanh bởi 6 ion {a} ở gần nhất (số phối trí 6): lực hút tĩnh điện giữa các ion trái dấu giữ chặt mạng tinh thể.',{c:C.c,a:C.an})},{t:T(CN[p.cnt])}]; },
  poe:[{q:'Mỗi ion Na⁺ trong tinh thể NaCl có bao nhiêu ion Cl⁻ gần nhất?',opts:[['4','4'],['6','6'],['8','8']],ans:'6',need:0,why:'Trên, dưới, trước, sau, trái, phải: 6 ion Cl⁻.',mis:'NaCl có tỉ lệ 1 : 1 nên mỗi Na⁺ chỉ liên kết với một Cl⁻: không có phân tử NaCl riêng lẻ trong tinh thể.'}],
  limits:['Hằng số mạng là giá trị tham khảo ở nhiệt độ phòng','Ion coi như quả cầu cứng'] });

/* 4. Xu hướng biến đổi trong bảng tuần hoàn */
const RAD=[53,31,167,112,87,67,56,48,42,38,190,145,118,111,98,88,79,71,243,194], EN=[2.20,null,0.98,1.57,2.04,2.55,3.04,3.44,3.98,null,0.93,1.31,1.61,1.90,2.19,2.58,3.16,null,0.82,1.00], IE=[1312,2372,520,900,801,1086,1402,1314,1681,2081,496,738,578,786,1012,1000,1251,1521,419,590];
const PROP={r:{l:'Bán kính nguyên tử',u:'pm',v:RAD,dec:0},en:{l:'Độ âm điện (Pauling)',u:'',v:EN,dec:2},ie:{l:'Năng lượng ion hóa thứ nhất (mở rộng)',u:'kJ/mol',v:IE,dec:0}};
R({ id:'hoa.nt.bang-tuan-hoan', q:'Đi từ trái sang phải trong một chu kì, bán kính nguyên tử và độ âm điện thay đổi thế nào?',
  params:[{k:'pr',l:'Tính chất',opts:Object.keys(PROP).map(k=>[k,PROP[k].l]),def:'r'},{k:'Z',l:'Chọn nguyên tố Z',min:1,max:20,step:1,def:11,dec:0}],
  qty:{v:{l:'Giá trị của nguyên tố đang chọn',dec:2},per:{l:'Chu kì',dec:0}}, show:['v','per'], rec:{cols:['Z','v']},
  model:{ init(){ return {}; }, derived(st,p){ const P=PROP[p.pr], v=P.v[p.Z-1]; return {valid:true,v:v,per:p.Z<=2?1:p.Z<=10?2:p.Z<=18?3:4}; } },
  views:{ macro(c,W,H,st,p,d){ const P=PROP[p.pr], vals=P.v, mx=Math.max(...vals.filter(x=>x!=null))*1.1, F=K.frame(c,W,H,{x0:0,x1:21,y0:0,y1:mx},{m:32,xl:'Z',yl:P.u||''}), bw=(F.X(1)-F.X(0))*0.7;
      [[2.5,'1'],[10.5,'2'],[18.5,'3']].forEach(q=>K.seg(c,F.X(+q[0]),F.Y(0),F.X(+q[0]),F.Y(mx),K.mut(),1,[3,3]));
      vals.forEach((v,i)=>{ if(v==null){ K.txt(c,'—',F.X(i+1),F.Y(0)-8,{a:'center',s:10,c:K.mut()}); return; } c.fillStyle=i+1===p.Z?K.col(2):K.col(1); c.globalAlpha=i+1===p.Z?1:0.65; c.fillRect(F.X(i+1)-bw/2,F.Y(v),bw,F.Y(0)-F.Y(v)); c.globalAlpha=1; K.txt(c,EL[i],F.X(i+1),F.Y(v)-8,{a:'center',s:9,c:K.mut()}); });
      K.txt(c,T(P.l),12,14,{s:12,w:700}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Trong một chu kì (trái → phải): điện tích hạt nhân tăng, số lớp electron không đổi ⇒ bán kính giảm, độ âm điện và năng lượng ion hóa tăng')),esc(T('Trong một nhóm A (trên → dưới): số lớp electron tăng ⇒ bán kính tăng, độ âm điện giảm'))]),
  explain(st,p,d,lv,ctx){ const P=PROP[p.pr]; return [{t:T('{e}: {l} = {v}.',{e:EL[p.Z-1],l:T(P.l).toLowerCase(),v:d.v==null?T('không xác định (khí hiếm)'):vn(d.v,P.dec)+(P.u?' '+P.u:'')})},{t:p.pr==='r'?T('Bán kính tăng vọt ở đầu mỗi chu kì (Li, Na, K) vì có thêm một lớp electron.'):p.pr==='en'?T('Fluorine có độ âm điện lớn nhất; khí hiếm không xét độ âm điện.'):T('Năng lượng ion hóa lớn nhất ở khí hiếm (He, Ne, Ar) và nhỏ nhất ở kim loại kiềm.')}]; },
  poe:[{q:'Trong chu kì 3, từ Na đến Cl bán kính nguyên tử thay đổi thế nào?',opts:[['dn','Giảm dần'],['up','Tăng dần'],['same','Không đổi']],ans:'dn',need:0,why:'Cùng 3 lớp electron nhưng điện tích hạt nhân tăng, hút electron mạnh hơn.',mis:'Nhiều electron hơn nên nguyên tử to hơn.'}],
  limits:['Số liệu tham khảo (bán kính tính toán, độ âm điện Pauling, năng lượng ion hóa thứ nhất)'] });

/* 5. Chuẩn độ acid – base. ch: 'ab' HCl trên burette, NaOH trong bình (thí nghiệm nêu trong chương trình, mặc định); 'ba' chiều ngược lại (bài lưu trước 28/12/2026) */
const AB=p=>p.ch==='ab', veq=p=>AB(p)?p.Cb*p.Va/p.Ca:p.Ca*p.Va/p.Cb;
function phOf(p,V){ const na=p.Ca*(AB(p)?V:p.Va)/1000, nb=p.Cb*(AB(p)?p.Va:V)/1000, Vt=(p.Va+V)/1000; if(na>nb+1e-12) return -Math.log10((na-nb)/Vt); if(nb>na+1e-12) return 14+Math.log10((nb-na)/Vt); return 7; }
const IND={pp:{l:'Phenolphthalein',a:8.2,b:10,c0:[255,255,255,0],c1:[214,51,132,0.85]},mo:{l:'Methyl da cam',a:3.1,b:4.4,c0:[224,49,49,0.8],c1:[245,159,0,0.8]},bb:{l:'Bromthymol xanh',a:6,b:7.6,c0:[245,200,40,0.8],c1:[28,126,214,0.8]}};
const indCol=(k,ph)=>{ const I=IND[k], t=Math.max(0,Math.min(1,(ph-I.a)/(I.b-I.a))); return I.c0.map((v,i)=>v+(I.c1[i]-v)*t); };
R({ id:'hoa.td.chuan-do-ph', time:'cont', tscale:1, q:'Vì sao gần điểm tương đương chỉ một giọt dung dịch từ burette cũng làm dung dịch trong bình đổi màu?',
  params:[{k:'ch',l:'Cách chuẩn độ',opts:[['ab','HCl trên burette, NaOH trong bình'],['ba','NaOH trên burette, HCl trong bình']],def:'ab',cu:'ba',reset:true},{k:'Ca',l:'Nồng độ HCl',u:'mol/L',min:0.05,max:0.2,step:0.01,def:0.1,dec:2},{k:'Va',l:'Thể tích dung dịch trong bình',u:'mL',min:10,max:25,step:1,def:20,dec:0},{k:'Cb',l:'Nồng độ NaOH',u:'mol/L',min:0.05,max:0.2,step:0.01,def:0.1,dec:2},{k:'ind',l:'Chất chỉ thị',opts:Object.keys(IND).map(k=>[k,IND[k].l]),def:'pp'},{k:'rate',l:'Tốc độ nhỏ',u:'mL/s',min:0.1,max:2,step:0.1,def:1,dec:1}],
  qty:{V:{l:'Thể tích đã nhỏ từ burette',u:'mL',dec:2},pH:{l:'pH',dec:2},Veq:{l:'Thể tích tại điểm tương đương',u:'mL',dec:2}}, show:['V','pH','Veq'], rec:{cols:['V','pH'],bo:'ch'},
  model:{ init(p){ return {t:0,V:0,hist:[[0,phOf(p,0)]]}; }, step(st,p,dt){ const Veq=veq(p), near=abs(st.V-Veq)<1.5?0.15:1; st.V=Math.min(2*Veq+5,st.V+p.rate*near*dt); st.t+=dt; const h=st.hist; if(st.V-h[h.length-1][0]>=0.02) h.push([st.V,phOf(p,st.V)]); },
    derived(st,p){ return {valid:true,V:st.V,pH:phOf(p,st.V),Veq:veq(p)}; }, done(st,p){ return st.V>=2*veq(p)+5-1e-9; } },
  views:{ macro(c,W,H,st,p,d){ const bx=W*0.3, top=16, bh=H*0.48, col=indCol(p.ind,d.pH);
      c.strokeStyle=K.ink(); c.lineWidth=1.5; c.strokeRect(bx-8,top,16,bh); const lvl=Math.min(1,st.V/Math.max(25,d.Veq*1.6)); c.fillStyle='rgba(120,170,230,.35)'; c.fillRect(bx-7,top+bh*lvl,14,bh*(1-lvl)); for(let i=0;i<=10;i++) K.seg(c,bx+8,top+bh*i/10,bx+14,top+bh*i/10,K.mut(),1); K.txt(c,T(AB(p)?'Burette HCl':'Burette NaOH'),bx+18,top+8,{s:10,c:K.mut()});
      K.seg(c,bx,top+bh,bx,top+bh+16,K.ink(),2); if(st.V>0) K.dot(c,bx,top+bh+24+((st.t*60)%14),2.6,'rgba(120,170,230,.9)');
      const fx=bx, fy=H-20, fw=Math.min(90,W*0.22); c.beginPath(); c.moveTo(fx-10,top+bh+38); c.lineTo(fx-10,top+bh+56); c.lineTo(fx-fw,fy); c.lineTo(fx+fw,fy); c.lineTo(fx+10,top+bh+56); c.lineTo(fx+10,top+bh+38); c.strokeStyle=K.ink(); c.stroke();
      c.fillStyle='rgba('+col.slice(0,3).map(Math.round).join(',')+','+Math.max(0.12,col[3])+')'; c.beginPath(); c.moveTo(fx-fw*0.7,fy-(fy-top-bh-56)*0.45); c.lineTo(fx-fw,fy); c.lineTo(fx+fw,fy); c.lineTo(fx+fw*0.7,fy-(fy-top-bh-56)*0.45); c.closePath(); c.fill();
      K.txt(c,'pH = '+vn(d.pH,2),W*0.62,H*0.3,{s:20,w:700}); K.txt(c,'V = '+vn(st.V,2)+' mL',W*0.62,H*0.3+26,{s:14,c:K.mut()}); K.txt(c,T(IND[p.ind].l)+': '+vn(IND[p.ind].a,1)+' – '+vn(IND[p.ind].b,1),W*0.62,H*0.3+50,{s:11,c:K.mut()}); },
    secondName:'Mức ion (vi mô)',
    second(c,W,H,st,p,d){ const na=p.Ca*(AB(p)?st.V:p.Va), nb=p.Cb*(AB(p)?p.Va:st.V), n0=AB(p)?nb:na, N=40, h=Math.round(N*Math.max(0,na-nb)/n0), oh=Math.round(N*Math.max(0,nb-na)/n0), w=Math.round(N*Math.min(na,nb)/n0), r=K.rng(5); K.txt(c,'H⁺: '+h+'   OH⁻: '+oh+'   H₂O '+T('mới tạo')+': '+w,12,12,{s:11,c:K.mut()});
      const put=(n,col,lab)=>{ for(let i=0;i<n;i++){ const x=14+r()*(W-28), y=30+r()*(H-44); K.dot(c,x,y,7,col); K.txt(c,lab,x,y,{a:'center',s:8,w:700,c:'#fff'}); } }; put(h,'#E03131','H⁺'); put(oh,'#1C7ED6','OH⁻'); put(Math.min(w,30),'#ADB5BD','H₂O'); } },
  graph(st,p){ const Veq=veq(p); const th=[]; for(let v=0;v<=2*Veq+5;v+=0.1) th.push([v,phOf(p,v)]); return {x0:0,x1:2*Veq+5,y0:0,y1:14,series:[{pts:st.hist,w:2.2}].concat([{pts:[[0,IND[p.ind].a],[2*Veq+5,IND[p.ind].a]],dash:true,color:K.col(5),w:1},{pts:[[0,IND[p.ind].b],[2*Veq+5,IND[p.ind].b]],dash:true,color:K.col(5),w:1}]),xlab:AB(p)?'V HCl (mL)':'V NaOH (mL)',ylab:'pH',legend:[[T('Đường cong pH (mở rộng)'),K.col(1)],[T('Khoảng đổi màu chỉ thị'),K.col(5)]]}; },
  graphExt:'Đường cong chuẩn độ không có trong chương trình Hóa học 11; chương trình yêu cầu nêu nguyên tắc xác định nồng độ bằng phương pháp chuẩn độ.',
  card:(p,d,lv,ctx)=>K.card(['H⁺ + OH⁻ → H₂O','V<sub>'+esc(T('tđ'))+'</sub> = '+(AB(p)?'C<sub>NaOH</sub> · V<sub>NaOH</sub> / C<sub>HCl</sub>':'C<sub>HCl</sub> · V<sub>HCl</sub> / C<sub>NaOH</sub>')+' = '+ctx.f('Veq',d.Veq),'pH = −lg[H⁺]; '+esc(T('dư base'))+': pH = 14 + lg[OH⁻]']),
  explain(st,p,d,lv,ctx){ const L=[], ab=AB(p); if(d.V<d.Veq-0.05) L.push({t:T(ab?'Trong bình còn dư NaOH: pH cao, giảm chậm.':'Còn dư acid: pH thấp, tăng chậm.')}); else if(d.V>d.Veq+0.05) L.push({t:T(ab?'Đã dư HCl: pH thấp.':'Đã dư NaOH: pH cao.')}); else L.push({ext:1,t:T(ab?'Gần điểm tương đương: lượng OH⁻ còn lại rất ít nên một giọt HCl làm pH giảm đột ngột (bước nhảy pH).':'Gần điểm tương đương: lượng H⁺ còn lại rất ít nên một giọt NaOH làm pH nhảy vọt (bước nhảy pH).')}); const IX=ab?{pp:'Phenolphthalein hồng đậm khi pH trên 10, nhạt dần trong khoảng 10 – 8,2, không màu khi pH dưới 8,2: dung dịch mất màu hồng sát điểm tương đương.',mo:'Methyl da cam vàng cam khi pH trên 4,4, đỏ khi pH dưới 3,1: dung dịch chuyển sang đỏ ngay sau điểm tương đương.',bb:'Bromthymol xanh có màu xanh lam khi pH trên 7,6, vàng khi pH dưới 6,0: khoảng đổi màu chứa pH 7 nên đổi màu đúng ở điểm tương đương.'}:{pp:'Phenolphthalein không màu khi pH dưới 8,2, hồng nhạt dần trong khoảng 8,2 – 10, hồng đậm khi pH trên 10: dung dịch hóa hồng ngay sau điểm tương đương.',mo:'Methyl da cam đỏ khi pH dưới 3,1, vàng cam khi pH trên 4,4: dung dịch đổi màu ngay trước điểm tương đương, vẫn nằm trong bước nhảy pH.',bb:'Bromthymol xanh vàng khi pH dưới 6,0, xanh lam khi pH trên 7,6: khoảng đổi màu chứa pH 7 nên đổi màu đúng ở điểm tương đương.'}; L.push({t:T(IX[p.ind])}); L.push({ext:1,t:T('Chất chỉ thị phù hợp khi khoảng đổi màu nằm trong bước nhảy pH (khoảng 4 – 10 với acid mạnh – base mạnh).')}); return L; },
  poe:[{q:'Chuẩn độ 20 mL NaOH 0,1 M bằng HCl 0,1 M, pH ở điểm tương đương bằng bao nhiêu?',opts:[['7','7'],['1','1'],['13','13']],ans:'7',need:2,why:'Base mạnh vừa đủ phản ứng với acid mạnh: dung dịch NaCl trung tính, pH = 7.',mis:'pH giảm đều theo thể tích HCl nhỏ vào.'},
    {khi:p=>!AB(p),q:'Chuẩn độ 20 mL HCl 0,1 M bằng NaOH 0,1 M, pH ở điểm tương đương bằng bao nhiêu?',opts:[['7','7'],['1','1'],['13','13']],ans:'7',need:2,why:'Acid mạnh vừa đủ phản ứng với base mạnh: dung dịch NaCl trung tính, pH = 7.',mis:'pH tăng đều theo thể tích NaOH nhỏ vào.'}],
  limits:['Acid mạnh, base mạnh, ở 25 °C','Bỏ qua sự phân li của nước khi còn dư acid hoặc base','Đồ thị đường cong pH là nội dung mở rộng'] });

/* 6. Cân bằng phương trình hóa học */
function formula(f){ const r={}; const re=/([A-Z][a-z]?)(\d*)/g; let m; while((m=re.exec(f))) r[m[1]]=(r[m[1]]||0)+(+m[2]||1); return r; }
const EQS={ h2o:{l:'H₂ + O₂ → H₂O',L:['H2','O2'],R:['H2O'],ans:[2,1,2]}, al:{l:'Al + O₂ → Al₂O₃',L:['Al','O2'],R:['Al2O3'],ans:[4,3,2]}, fe:{l:'Fe + Cl₂ → FeCl₃',L:['Fe','Cl2'],R:['FeCl3'],ans:[2,3,2]}, ch4:{l:'CH₄ + O₂ → CO₂ + H₂O',L:['CH4','O2'],R:['CO2','H2O'],ans:[1,2,1,2]}, c3h8:{l:'C₃H₈ + O₂ → CO₂ + H₂O',L:['C3H8','O2'],R:['CO2','H2O'],ans:[1,5,3,4]}, kmno4:{l:'KMnO₄ → K₂MnO₄ + MnO₂ + O₂',L:['KMnO4'],R:['K2MnO4','MnO2','O2'],ans:[2,1,1,1]}, fe2o3:{l:'Fe₂O₃ + CO → Fe + CO₂',L:['Fe2O3','CO'],R:['Fe','CO2'],ans:[1,3,2,3]} };
const sub=f=>f.replace(/\d/g,x=>'₀₁₂₃₄₅₆₇₈₉'[x]);
function balance(e,co){ const sp=e.L.concat(e.R), at={}; sp.forEach((f,i)=>{ const F=formula(f); Object.keys(F).forEach(k=>{ at[k]=at[k]||[0,0]; at[k][i<e.L.length?0:1]+=F[k]*co[i]; }); }); return at; }
R({ id:'hoa.cc.can-bang-phuong-trinh', q:'Chọn hệ số thế nào để số nguyên tử mỗi nguyên tố ở hai vế bằng nhau?',
  params:[{k:'e',l:'Phương trình',opts:Object.keys(EQS).map(k=>[k,EQS[k].l]),def:'ch4'},{k:'c1',l:'Hệ số chất thứ nhất',min:1,max:9,step:1,def:1,dec:0},{k:'c2',l:'Hệ số chất thứ hai',min:1,max:9,step:1,def:1,dec:0},{k:'c3',l:'Hệ số chất thứ ba',min:1,max:9,step:1,def:1,dec:0},{k:'c4',l:'Hệ số chất thứ tư',min:1,max:9,step:1,def:1,dec:0,hide:p=>EQS[p.e].L.length+EQS[p.e].R.length<4}],
  qty:{ok:{l:'Số nguyên tố đã cân bằng',dec:0},tot:{l:'Tổng số nguyên tố',dec:0}}, show:['ok','tot'],
  model:{ init(){ return {}; }, derived(st,p){ const e=EQS[p.e], n=e.L.length+e.R.length, co=[p.c1,p.c2,p.c3,p.c4].slice(0,n), at=balance(e,co), ks=Object.keys(at), ok=ks.filter(k=>at[k][0]===at[k][1]).length; let g=co.reduce((a,b)=>K.gcd(a,b)); return {valid:true,at:at,co:co,ok:ok,tot:ks.length,bal:ok===ks.length,min:g===1}; } },
  views:{ macro(c,W,H,st,p,d){ const e=EQS[p.e], sp=e.L.concat(e.R); let s=''; sp.forEach((f,i)=>{ if(i===e.L.length) s+='  →  '; else if(i) s+='  +  '; s+=(d.co[i]>1?d.co[i]:'')+sub(f); }); K.txt(c,s,W/2,30,{a:'center',s:18,w:700,c:d.bal?K.col(3):K.ink()});
      const ks=Object.keys(d.at), bw=Math.min(60,(W-40)/ks.length/2.4), base=H-34, mx=Math.max(...ks.map(k=>Math.max(...d.at[k])),1);
      ks.forEach((k,i)=>{ const x=30+i*(W-40)/ks.length, v=d.at[k], ok=v[0]===v[1]; [0,1].forEach(j=>{ const h=v[j]/mx*(H-100); c.fillStyle=j?K.col(5):K.col(1); c.globalAlpha=0.8; c.fillRect(x+j*(bw+4),base-h,bw,h); c.globalAlpha=1; K.txt(c,String(v[j]),x+j*(bw+4)+bw/2,base-h-8,{a:'center',s:11,w:700}); }); K.txt(c,k+(ok?' ✓':' ✗'),x+bw,base+14,{a:'center',s:12,w:700,c:ok?K.col(3):K.col(2)}); });
      K.txt(c,T('Cột trái: vế trái · cột phải: vế phải'),12,H-8,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Định luật bảo toàn khối lượng: số nguyên tử mỗi nguyên tố ở hai vế bằng nhau')),esc(T('Chỉ được đổi hệ số, không được đổi chỉ số trong công thức'))]),
  explain(st,p,d,lv,ctx){ const ks=Object.keys(d.at).filter(k=>d.at[k][0]!==d.at[k][1]); return [{t:d.bal?(d.min?T('Phương trình đã cân bằng với các hệ số tối giản.'):T('Đã cân bằng nhưng các hệ số còn chia hết cho một số chung: hãy rút gọn.')):T('Chưa cân bằng: {k}. Cân bằng nguyên tố xuất hiện ít chất nhất trước, oxygen và hydrogen sau cùng.',{k:ks.map(k=>k+' ('+d.at[k][0]+' ≠ '+d.at[k][1]+')').join(', ')})}]; },
  poe:[{q:'Cân bằng CH₄ + O₂ → CO₂ + H₂O, hệ số của O₂ là bao nhiêu?',opts:[['1','1'],['2','2'],['4','4']],ans:'2',need:0,why:'CH₄ + 2O₂ → CO₂ + 2H₂O: vế phải có 2 + 2 = 4 nguyên tử O.',mis:'Đổi H₂O thành H₂O₂ cho đủ oxygen: không được đổi chỉ số trong công thức.'}],
  limits:['Chỉ đổi hệ số, công thức các chất giữ nguyên'] });

MPS2.KH={econf,VS,CRY,rho,PROP,phOf,formula,balance,EQS};
MPS2.X=Object.assign(MPS2.X||{},{indCol,IND,EL,ELN,sub,PROP,VS,CRY,vsDirs});
})();
