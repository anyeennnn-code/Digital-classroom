/* ===== Mô phỏng viết mới, đợt 1b – Sinh học (13 mục). Ca vàng: tests/t_gd6b.js. */
(function(){
if(!window.MPS2||!window.MPK) return;
const vn=MPS2.vn, K=MPK, T=K.T, PI=Math.PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs, exp=Math.exp;
const R=o=>MPS2.reg(o);

/* 1. Sinh trưởng của quần thể vi khuẩn (nuôi cấy không liên tục) */
function bac(p,t){ const r=Math.LN2/(p.g/60), N0=p.N0, Kc=Math.pow(10,p.lk), L=p.lag; if(t<=L) return N0; const td=p.td; const tl=Math.min(t,td); let N=Kc/(1+(Kc/N0-1)*exp(-r*(tl-L))); if(t>td) N*=exp(-0.35*(t-td)); return N; }
const phase=(p,t)=>{ const N=bac(p,t), Kc=Math.pow(10,p.lk); return t<=p.lag?'Pha tiềm phát':t>p.td?'Pha suy vong':N<0.9*Kc?'Pha lũy thừa':'Pha cân bằng'; };
R({ id:'sinh.vs.sinh-truong-vi-khuan', time:'cont', tscale:0.5, tunit:'giờ', q:'Trong bình nuôi cấy kín, quần thể vi khuẩn có tăng mãi không?',
  params:[{k:'g',l:'Thời gian thế hệ g',u:'phút',min:20,max:120,step:5,def:30,dec:0},{k:'lag',l:'Thời gian pha tiềm phát',u:'giờ',min:0,max:4,step:0.5,def:1,dec:1},{k:'N0',l:'Số tế bào ban đầu',opts:[[100,'10²'],[1000,'10³'],[10000,'10⁴']],def:1000},{k:'lk',l:'Mức tối đa môi trường nuôi được (lg N)',min:6,max:10,step:0.5,def:9,dec:1},{k:'td',l:'Thời điểm chất dinh dưỡng cạn kiệt',u:'giờ',min:10,max:30,step:1,def:20,dec:0}],
  qty:{t:{l:'Thời gian',u:'giờ',dec:1},N:{l:'Số tế bào',dec:0},lgN:{l:'lg N',dec:2},n:{l:'Số thế hệ đã qua (pha lũy thừa)',dec:1}}, show:['t','lgN','n'], rec:{cols:['t','lgN']},
  model:{ init(p){ return {t:0,hist:[[0,Math.log10(p.N0)]]}; }, step(st,p,dt){ st.t=Math.min(30,st.t+dt); const h=st.hist; if(st.t-h[h.length-1][0]>=0.1) h.push([st.t,Math.log10(bac(p,st.t))]); },
    derived(st,p){ const N=bac(p,st.t); return {valid:true,t:st.t,N:N,lgN:Math.log10(N),n:Math.log2(N/p.N0),ph:phase(p,st.t)}; }, done(st){ return st.t>=30; } },
  views:{ macro(c,W,H,st,p,d){ const cx=W/2, cy=H/2+8, R0=Math.min(W,H)/2-26; c.fillStyle='rgba(240,220,150,.35)'; c.beginPath(); c.arc(cx,cy,R0,0,7); c.fill(); c.strokeStyle=K.ink(); c.lineWidth=1.5; c.stroke();
      const n=Math.min(500,Math.round(Math.pow(d.N/Math.pow(10,p.lk),0.6)*500)+3), r=K.rng(11); for(let i=0;i<n;i++){ const a=r()*2*PI, rr=R0*sqrt(r())*0.95; const dead=d.ph==='Pha suy vong'&&r()<Math.min(0.8,(st.t-p.td)*0.12); c.fillStyle=dead?'#ADB5BD':'#2F9E44'; c.save(); c.translate(cx+rr*cos(a),cy+rr*sin(a)); c.rotate(a*3); c.fillRect(-3,-1.3,6,2.6); c.restore(); }
      K.txt(c,T(d.ph),12,16,{s:13,w:700,c:K.col(2)}); } },
  graph(st,p){ return {x0:0,x1:30,y0:Math.log10(p.N0)-0.5,y1:p.lk+0.5,series:[{pts:st.hist,w:2.2}],xlab:T('Thời gian (giờ)'),ylab:'lg N'}; },
  card:(p,d,lv,ctx)=>K.card(['N = N₀ · 2ⁿ, n = t / g '+esc(T('(pha lũy thừa)')),esc(T('Nuôi cấy không liên tục: tiềm phát → lũy thừa → cân bằng → suy vong'))]),
  explain(st,p,d,lv,ctx){ const L={ 'Pha tiềm phát':T('Vi khuẩn thích nghi với môi trường, tổng hợp enzyme; số lượng gần như chưa tăng.'),'Pha lũy thừa':T('Vi khuẩn phân chia mạnh, cứ {g} phút số lượng tăng gấp đôi.',{g:p.g}),'Pha cân bằng':T('Chất dinh dưỡng giảm, chất độc tích lũy: số tế bào sinh ra bằng số tế bào chết.'),'Pha suy vong':T('Chất dinh dưỡng cạn kiệt: số tế bào chết nhiều hơn số tế bào sinh ra.') }; return [{t:L[d.ph]}]; },
  poe:[{q:'Trong bình nuôi cấy không bổ sung dinh dưỡng, số vi khuẩn về lâu dài sẽ thế nào?',opts:[['up','Tăng mãi'],['dn','Tăng rồi ổn định, sau đó giảm'],['same','Không đổi']],ans:'dn',need:2,why:'Dinh dưỡng có hạn và chất thải tích lũy nên quần thể qua pha cân bằng rồi suy vong.',mis:'Vi khuẩn sinh sản nhanh nên số lượng tăng không giới hạn.'}],
  limits:['Nuôi cấy không liên tục (không bổ sung chất dinh dưỡng, không lấy bớt sản phẩm)','Đường cong là mô hình gần đúng'] });

/* 2. Bộ NST người và đột biến số lượng */
const KAR={nam:{l:'Nam bình thường',sex:'XY',extra:null,n:46},nu:{l:'Nữ bình thường',sex:'XX',extra:null,n:46},down:{l:'Hội chứng Down (3 NST số 21)',sex:'XY',extra:21,n:47},patau:{l:'Hội chứng Patau (3 NST số 13)',sex:'XX',extra:13,n:47},edw:{l:'Hội chứng Edwards (3 NST số 18)',sex:'XX',extra:18,n:47},turner:{l:'Hội chứng Turner (XO)',sex:'X',extra:null,n:45},kline:{l:'Hội chứng Klinefelter (XXY)',sex:'XXY',extra:null,n:47}};
/* mỗi bộ NST: biểu hiện (f), cơ chế hình thành (m), lưu ý quan niệm sai (w) */
const KARI={
 nam:{f:'Bộ NST gồm 22 cặp NST thường và cặp NST giới tính XY; NST Y nhỏ, mang gene quy định giới tính nam.',m:'Hợp tử XY tạo thành khi trứng (mang X) thụ tinh với tinh trùng mang Y; mỗi cặp NST có một chiếc từ mẹ, một chiếc từ bố.'},
 nu:{f:'Bộ NST gồm 22 cặp NST thường và cặp NST giới tính XX gồm hai chiếc giống nhau.',m:'Hợp tử XX tạo thành khi trứng (mang X) thụ tinh với tinh trùng mang X; giới tính do tinh trùng của bố quyết định.'},
 down:{f:'Biểu hiện: cổ ngắn, gáy rộng và dẹt, mắt một mí xếch, lưỡi dày, ngón tay ngắn, chậm phát triển trí tuệ; thường vô sinh. Là hội chứng thể ba hay gặp nhất ở người.',m:'Cặp NST số 21 không phân li trong giảm phân (thường ở mẹ) tạo giao tử mang 2 NST 21; giao tử này thụ tinh với giao tử bình thường cho hợp tử có 3 NST 21. Nguy cơ tăng rõ khi mẹ sinh con sau 35 tuổi.'},
 patau:{f:'Biểu hiện: đầu nhỏ, sứt môi, hở hàm ếch, tai thấp và biến dạng, thừa ngón, dị tật tim và não; phần lớn trẻ chết sớm trong năm đầu.',m:'Cặp NST số 13 không phân li trong giảm phân tạo giao tử mang 2 NST 13; thụ tinh với giao tử bình thường cho hợp tử có 3 NST 13.'},
 edw:{f:'Biểu hiện: đầu nhỏ và dài, tai thấp, hàm bé, các ngón tay co gập chồng lên nhau, dị tật tim; phần lớn trẻ chết sớm.',m:'Cặp NST số 18 không phân li trong giảm phân tạo giao tử mang 2 NST 18; thụ tinh với giao tử bình thường cho hợp tử có 3 NST 18.'},
 turner:{f:'Người nữ chỉ có một NST X (XO): thấp, cổ ngắn, có màng da ở cổ, tuyến vú và buồng trứng không phát triển, thường không có kinh nguyệt, vô sinh.',m:'Cặp NST giới tính không phân li tạo giao tử không mang NST giới tính (O); giao tử này thụ tinh với giao tử mang X cho hợp tử XO (2n − 1 = 45).',w:'Đây là thể một ở cặp NST giới tính, không phải thể ba: tổng số NST là 45.'},
 kline:{f:'Người nam có thêm một NST X (XXY): thân cao, chân tay dài, tinh hoàn nhỏ, có thể phát triển tuyến vú, thường vô sinh, một số trường hợp chậm phát triển trí tuệ.',m:'Cặp NST giới tính không phân li ở mẹ (trứng XX thụ tinh với tinh trùng Y) hoặc ở bố (trứng X thụ tinh với tinh trùng XY) cho hợp tử XXY (2n + 1 = 47).',w:'Vẫn là nam vì có NST Y: giới tính nam do NST Y quyết định, không do số NST X.'}};
R({ id:'sinh.dt.bo-nst', q:'Thừa hoặc thiếu một nhiễm sắc thể gây ra những hội chứng nào ở người?',
  params:[{k:'k',l:'Bộ nhiễm sắc thể',opts:Object.keys(KAR).map(k=>[k,KAR[k].l]),def:'down'}],
  qty:{n:{l:'Tổng số NST',dec:0}}, show:['n'],
  model:{ init(){ return {}; }, derived(st,p){ const k=KAR[p.k]; return {valid:true,n:k.n,kind:k.n===46?'Bình thường':k.n>46?'Thể ba (2n + 1)':'Thể một (2n − 1)'}; } },
  views:{ macro(c,W,H,st,p,d){ const k=KAR[p.k], cols=8, cw=(W-20)/cols, ch=(H-30)/3; K.txt(c,T(k.l)+' – 2n = '+k.n,12,12,{s:12,w:700});
      for(let i=1;i<=23;i++){ const x=10+((i-1)%cols)*cw+cw/2, y=28+Math.floor((i-1)/cols)*ch, h=Math.max(12,(ch-22)*(1.05-i/30)); let chs=i<23?(i===k.extra?3:2):k.sex.length; const lab=i<23?String(i):k.sex;
        for(let j=0;j<chs;j++){ const xx=x-(chs-1)*5+j*10, isY=i===23&&k.sex[j]==='Y', hh=isY?h*0.45:h; c.fillStyle=(i===k.extra&&j===2)||(i===23&&(k.n!==46))?K.col(2):K.col(1); K.rr(c,xx-3.5,y+4,7,hh,3.5); c.fill(); c.fillStyle='#fff'; c.fillRect(xx-3.5,y+4+hh*0.35,7,2); }
        K.txt(c,lab,x,y+h+14,{a:'center',s:10,w:600,c:i===k.extra||(i===23&&k.n!==46)?K.col(2):K.mut()}); } } },
  card:(p,d,lv,ctx)=>K.card(['2n = 46: 22 '+esc(T('cặp NST thường'))+' + 1 '+esc(T('cặp NST giới tính')),esc(T('Thể ba'))+' 2n + 1 = 47; '+esc(T('thể một'))+' 2n − 1 = 45',esc(T('Nguyên nhân: một cặp NST không phân li trong giảm phân'))]),
  explain(st,p,d,lv,ctx){ const k=KAR[p.k], I=KARI[p.k]; return [{t:T('{l}: {n} nhiễm sắc thể – {d}.',{l:T(k.l),n:k.n,d:T(d.kind)})},{t:T(I.f)},{t:T(I.m)}].concat(I.w?[{t:T(I.w),warn:true}]:[]); },
  poe:[{q:'Người mắc hội chứng Down có bao nhiêu nhiễm sắc thể trong tế bào sinh dưỡng?',opts:[['45','45'],['46','46'],['47','47']],ans:'47',need:0,why:'Có 3 NST số 21: 2n + 1 = 47.',mis:'Down là đột biến gene nên số NST vẫn 46.'}],
  limits:['Vẽ bộ NST dạng sơ đồ, chưa đúng hình dạng và kích thước từng NST'] });

/* 3. Liên kết gen, hoán vị gen (Morgan) */
const morP=f=>({AB:(1-f)/2,ab:(1-f)/2,Ab:f/2,aB:f/2});
R({ id:'sinh.dt.morgan', time:'gen', rate:8, q:'Lai phân tích ruồi giấm dị hợp hai cặp gene, vì sao xuất hiện kiểu hình mới với tỉ lệ nhỏ?',
  params:[{k:'f',l:'Tần số hoán vị gene f (mở rộng)',u:'%',min:0,max:50,step:1,def:17,dec:0},{k:'batch',l:'Số con mỗi lượt',opts:[[10,'10 con'],[100,'100 con']],def:10},{k:'nmax',l:'Dừng sau',opts:[[200,'200 con'],[1000,'1 000 con'],[5000,'5 000 con']],def:1000}],
  qty:{n:{l:'Số con lai',dec:0},pr:{l:'Tỉ lệ kiểu hình mới (thực nghiệm)',u:'%',dec:1},ft:{l:'Tần số hoán vị đặt (mở rộng)',u:'%',dec:0}}, show:['n','pr','ft'], rec:{cols:['f','n','pr']},
  model:{ init(p,seed){ return {n:0,c:{AB:0,ab:0,Ab:0,aB:0},r:K.rng(seed)}; }, step(st,p){ if(st.n>=p.nmax) return; const P=morP(p.f/100), u=st.r(); let s=0, g='AB'; for(const k of ['AB','ab','Ab','aB']){ s+=P[k]; if(u<s){ g=k; break; } } st.c[g]++; st.n++; },
    derived(st,p){ if(!st.n) return {valid:false,why:'Chưa có con lai: bấm Chạy hoặc Thêm một lượt.'}; return {valid:true,n:st.n,pr:(st.c.Ab+st.c.aB)/st.n*100,ft:p.f}; }, done(st,p){ return st.n>=p.nmax; } },
  views:{ macro(c,W,H,st,p){ const cx=W/2; K.txt(c,'P: '+'AB/ab × ab/ab',cx,18,{a:'center',s:13,w:700});
      const chrom=(x,y,top,bot)=>{ [0,1].forEach(j=>{ c.fillStyle=K.col(j?5:1); K.rr(c,x+j*18,y,10,70,5); c.fill(); const g=j?bot:top; K.txt(c,g[0],x+j*18+5,y+18,{a:'center',s:11,w:700,c:'#fff'}); K.txt(c,g[1],x+j*18+5,y+52,{a:'center',s:11,w:700,c:'#fff'}); }); };
      chrom(cx-120,40,'AB','ab'); K.txt(c,T('Con cái F₁ (dị hợp đều)'),cx-110,124,{a:'center',s:10,c:K.mut()});
      if(p.f>0){ c.strokeStyle=K.col(2); c.lineWidth=2; c.beginPath(); c.moveTo(cx-110,75); c.bezierCurveTo(cx-100,70,cx-95,80,cx-90,75); c.stroke(); K.txt(c,T('Trao đổi chéo'),cx-60,76,{s:10,c:K.col(2)}); }
      const P=morP(p.f/100); ['AB','ab','Ab','aB'].forEach((g,i)=>{ const x=W*0.55+i*(W*0.11), y=60; c.fillStyle=i<2?K.col(1):K.col(2); K.rr(c,x,y,12,58,6); c.fill(); K.txt(c,g[0],x+6,y+14,{a:'center',s:11,w:700,c:'#fff'}); K.txt(c,g[1],x+6,y+44,{a:'center',s:11,w:700,c:'#fff'}); K.txt(c,vn(P[g]*100,1)+' %',x+6,y+74,{a:'center',s:10}); });
      K.txt(c,T('Giao tử của F₁ (xanh: liên kết, đỏ: hoán vị)'),W*0.55,30,{s:10,c:K.mut()}); },
    secondName:'Kiểu hình đời con',
    second(c,W,H,st){ const L=[['AB','Thân xám, cánh dài'],['ab','Thân đen, cánh cụt'],['Ab','Thân xám, cánh cụt'],['aB','Thân đen, cánh dài']]; K.bars(c,W,H,L.map(q=>st.c[q[0]]),L.map(q=>q[0]),{cols:[K.col(1),K.col(1),K.col(2),K.col(2)],title:T('Số con theo kiểu hình (xanh: giống bố mẹ, đỏ: kiểu hình mới)'),fmt:v=>String(v)}); } },
  card:(p,d,lv,ctx)=>K.card(['f = '+esc(T('tỉ lệ giao tử hoán vị'))+' = (Ab + aB) / '+esc(T('tổng'))+K.mr(),esc(T('Lai phân tích'))+': '+esc(T('tỉ lệ kiểu hình đời con = tỉ lệ giao tử của F₁')),esc(T('f ≤ 50 %; 1 % hoán vị ≈ 1 cM trên bản đồ di truyền'))+K.mr()]),
  explain(st,p,d,lv,ctx){ return [{t:p.f===0?T('Liên kết hoàn toàn: đời con chỉ có hai kiểu hình giống bố mẹ, tỉ lệ 1 : 1.'):T('Trao đổi chéo giữa hai NST tương đồng ở kì đầu giảm phân I tạo giao tử hoán vị Ab, aB với tỉ lệ f/2 mỗi loại; đời con có {p} kiểu hình mới.',{p:ctx.f('pr',d.pr)})},{ext:1,t:T('Hai gene càng xa nhau trên NST, tần số hoán vị càng lớn.')}]; },
  poe:[{q:'Tần số hoán vị 17 %. Tỉ lệ con thân xám, cánh cụt (Ab/ab) khoảng bao nhiêu?',opts:[['17','17 %'],['85','8,5 %'],['25','25 %']],ans:'85',need:1,why:'Giao tử Ab chiếm f/2 = 8,5 %.',mis:'Mỗi kiểu hình mới chiếm đủ f = 17 %.'}],
  limits:['Hoán vị chỉ xảy ra ở con cái (như ruồi giấm)','Các giao tử thụ tinh như nhau'] });

/* 4. Di truyền liên kết với giới tính */
const MOM={AA:['A','A'],Aa:['A','a'],aa:['a','a']}, DAD={A:'A',a:'a'};
function xlink(m,d){ const g=MOM[m], f=DAD[d], o={dn:0,dc:0,da:0,sn:0,sa:0}; g.forEach(x=>{ const dau=[x,f].sort().join(''); if(dau==='AA') o.dn+=0.25; else if(dau==='Aa') o.dc+=0.25; else o.da+=0.25; if(x==='A') o.sn+=0.25; else o.sa+=0.25; }); return o; }
R({ id:'sinh.dt.lien-ket-gioi-tinh', q:'Vì sao bệnh máu khó đông gặp ở nam nhiều hơn ở nữ?',
  params:[{k:'m',l:'Kiểu gene người mẹ',opts:[['AA','XᴬXᴬ (bình thường)'],['Aa','XᴬXᵃ (mang gene bệnh)'],['aa','XᵃXᵃ (bị bệnh)']],def:'Aa'},{k:'d',l:'Kiểu gene người bố',opts:[['A','XᴬY (bình thường)'],['a','XᵃY (bị bệnh)']],def:'A'}],
  qty:{pd:{l:'Con gái bị bệnh (trong số con gái)',u:'%',dec:0},ps:{l:'Con trai bị bệnh (trong số con trai)',u:'%',dec:0},pc:{l:'Con gái mang gene bệnh',u:'%',dec:0}}, show:['ps','pd','pc'], rec:{cols:['pd','ps']},
  model:{ init(){ return {}; }, derived(st,p){ const o=xlink(p.m,p.d); return {valid:true,o:o,pd:o.da/0.5*100,ps:o.sa/0.5*100,pc:o.dc/0.5*100}; } },
  views:{ macro(c,W,H,st,p,d){ const g=MOM[p.m], f=p.d, x0=W/2-110, y0=40, cw=110, ch=(H-80)/2; const X=s=>s==='A'?'Xᴬ':'Xᵃ';
      K.txt(c,'♀ '+X(g[0])+X(g[1])+'  ×  ♂ '+X(f)+'Y',W/2,16,{a:'center',s:14,w:700});
      [X(f),'Y'].forEach((s,j)=>K.txt(c,s,x0-24,y0+ch*(j+0.5),{a:'center',s:13,w:700,c:K.col(5)})); g.forEach((s,i)=>K.txt(c,X(s),x0+cw*(i+0.5),y0-8,{a:'center',s:13,w:700,c:K.col(2)}));
      g.forEach((s,i)=>[f,'Y'].forEach((t,j)=>{ const x=x0+cw*i, y=y0+ch*j, son=t==='Y', aff=son?s==='a':(s==='a'&&t==='a'), car=!son&&!aff&&(s==='a'||t==='a'); c.fillStyle=aff?'rgba(224,49,49,.22)':car?'rgba(245,159,0,.2)':'rgba(47,158,68,.15)'; c.fillRect(x,y,cw,ch); c.strokeStyle=K.ink(); c.strokeRect(x,y,cw,ch);
        K.txt(c,son?X(s)+'Y':[X(s),X(t)].sort().join(''),x+cw/2,y+ch/2-10,{a:'center',s:14,w:700}); K.txt(c,T(son?(aff?'Con trai bị bệnh':'Con trai bình thường'):(aff?'Con gái bị bệnh':car?'Con gái mang gene bệnh':'Con gái bình thường')),x+cw/2,y+ch/2+12,{a:'center',s:10,c:K.mut()}); })); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Gene nằm trên NST X, không có allele trên Y'))+': X<sup>a</sup>Y '+esc(T('đã biểu hiện bệnh')),esc(T('Con trai nhận X từ mẹ, con gái nhận một X từ mẹ và một X từ bố'))]),
  explain(st,p,d,lv,ctx){ return [{t:T('Nam chỉ có một NST X nên chỉ cần một allele lặn đã bị bệnh; nữ cần hai allele lặn mới bị bệnh nên nam mắc nhiều hơn.')},{t:T('Con trai bị bệnh {s}; con gái bị bệnh {d}, mang gene bệnh {c}.',{s:ctx.f('ps',d.ps),d:ctx.f('pd',d.pd),c:ctx.f('pc',d.pc)})}]; },
  poe:[{q:'Mẹ XᴬXᵃ, bố XᴬY: xác suất con trai của họ bị máu khó đông là bao nhiêu?',opts:[['0','0 %'],['25','25 %'],['50','50 %']],ans:'50',need:0,why:'Con trai nhận Xᵃ hoặc Xᴬ của mẹ với xác suất bằng nhau: 50 % con trai bị bệnh.',mis:'Bố bình thường thì không con nào bị bệnh: gene bệnh của con trai đến từ mẹ.'}],
  limits:['Một gene có hai allele, allele gây bệnh lặn nằm trên X','Mỗi kiểu tổ hợp giao tử có xác suất như nhau'] });

/* 5. Phân tích phả hệ */
const PED={ lan:{l:'Bệnh bạch tạng (gene lặn trên NST thường)',mode:'Gene lặn trên NST thường',P:[[0,0,0],[1,0,0],[0,0,1],[1,0,1]],gen:[[0,1],[2,3]],aff:[3],car:[0,1],q:'Người con bình thường (số 3) mang gene bệnh với xác suất',ans:2/3},
  troi:{l:'Bệnh tật dính ngón (gene trội trên NST thường)',mode:'Gene trội trên NST thường',aff:[0,2],car:[],q:'Con của người bệnh (dị hợp) với người bình thường bị bệnh với xác suất',ans:1/2},
  xlan:{l:'Bệnh máu khó đông (gene lặn trên X)',mode:'Gene lặn trên NST X',aff:[3],car:[0],q:'Con trai tiếp theo của cặp bố mẹ này bị bệnh với xác suất',ans:1/2} };
const PEDN={lan:[['♀',0],['♂',0],['♀',0],['♂',1]],troi:[['♀',1],['♂',0],['♂',1],['♀',0]],xlan:[['♀',0],['♂',0],['♀',0],['♂',1]]};
R({ id:'sinh.dt.pha-he', q:'Nhìn sơ đồ phả hệ, làm sao biết bệnh do gene trội hay gene lặn, trên NST thường hay NST giới tính?',
  params:[{k:'k',l:'Phả hệ',opts:Object.keys(PED).map(k=>[k,PED[k].l]),def:'lan'}],
  qty:{pr:{l:'Xác suất cần tìm',dec:3}}, show:['pr'],
  model:{ init(){ return {}; }, derived(st,p){ return {valid:true,pr:PED[p.k].ans,mode:PED[p.k].mode}; } },
  views:{ macro(c,W,H,st,p,d){ const P=PEDN[p.k], pos=[[W*0.35,H*0.3],[W*0.65,H*0.3],[W*0.35,H*0.72],[W*0.65,H*0.72]], s=22;
      K.seg(c,pos[0][0]+s,pos[0][1],pos[1][0]-s,pos[1][1],K.ink(),2); K.seg(c,W/2,pos[0][1],W/2,H*0.5,K.ink(),2); K.seg(c,pos[2][0],H*0.5,pos[3][0],H*0.5,K.ink(),2); K.seg(c,pos[2][0],H*0.5,pos[2][0],pos[2][1]-s,K.ink(),2); K.seg(c,pos[3][0],H*0.5,pos[3][0],pos[3][1]-s,K.ink(),2);
      P.forEach((q,i)=>{ const [x,y]=pos[i], fill=q[1]?K.ink():css('--surface'); c.fillStyle=fill; c.strokeStyle=K.ink(); c.lineWidth=2; if(q[0]==='♂'){ c.fillRect(x-s,y-s,2*s,2*s); c.strokeRect(x-s,y-s,2*s,2*s); } else { c.beginPath(); c.arc(x,y,s,0,7); c.fill(); c.stroke(); } K.txt(c,String(i+1),x+s+8,y-s,{s:11,c:K.mut()}); });
      K.txt(c,T('■ ● tô đen: bị bệnh'),12,H-12,{s:10,c:K.mut()}); K.txt(c,'I',14,pos[0][1],{s:13,w:700}); K.txt(c,'II',14,pos[2][1],{s:13,w:700}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Bố mẹ bình thường sinh con bệnh ⇒ gene lặn')),esc(T('Bố mẹ bệnh sinh con bình thường ⇒ gene trội')),esc(T('Gene lặn trên X: bệnh chủ yếu ở nam, con trai bệnh nhận gene từ mẹ'))]),
  explain(st,p,d,lv,ctx){ const k=PED[p.k], L=[]; if(p.k==='lan') L.push({t:T('Bố mẹ (1, 2) bình thường nhưng con (4) bị bệnh nên bệnh do gene lặn; bố mẹ đều dị hợp Aa. Người con 3 bình thường có kiểu gene AA hoặc Aa với tỉ lệ 1 : 2, nên mang gene bệnh với xác suất 2/3.')}); else if(p.k==='troi') L.push({t:T('Mẹ bị bệnh sinh con gái bình thường: bệnh không thể do gene lặn ở mẹ truyền hết cho con, đây là gene trội. Người bệnh dị hợp Aa × aa cho 1/2 con bị bệnh.')}); else L.push({t:T('Chỉ con trai bị bệnh, bố mẹ bình thường: mẹ mang gene XᴬXᵃ. Mỗi con trai nhận Xᵃ của mẹ với xác suất 1/2.')}); L.push({t:T('Kết luận: {m}. {q} {p}.',{m:T(k.mode),q:T(k.q),p:ctx.n('pr',d.pr)})}); return L; },
  poe:[{q:'Bố mẹ đều bình thường sinh một con bị bệnh. Bệnh do gene gì quy định?',opts:[['lan','Gene lặn'],['troi','Gene trội'],['kxd','Không xác định được']],ans:'lan',need:0,why:'Bố mẹ mang allele bệnh nhưng không biểu hiện: allele gây bệnh là allele lặn.',mis:'Con bị bệnh mà bố mẹ bình thường thì bệnh không di truyền.'}],
  limits:['Bệnh do một gene có hai allele quy định, không có đột biến mới','Phả hệ ngắn, chỉ hai thế hệ'] });

/* 6. Định luật Hardy – Weinberg, tự thụ phấn */
function hwGen(p0,mode,n){ let AA=p0*p0, Aa=2*p0*(1-p0), aa=(1-p0)*(1-p0); if(mode==='tu'){ AA=p0; Aa=0; aa=1-p0; }
  if(mode==='tu') { /* quần thể ban đầu toàn dị hợp theo tỉ lệ tự chọn */ }
  return {AA,Aa,aa}; }
function hwRun(p,n){ let s; if(p.mode==='hw'){ s={AA:p.p*p.p,Aa:2*p.p*(1-p.p),aa:Math.pow(1-p.p,2)}; } else { s={AA:p.d0,Aa:p.h0,aa:Math.max(0,1-p.d0-p.h0)}; for(let i=0;i<n;i++){ s={AA:s.AA+s.Aa/4,Aa:s.Aa/2,aa:s.aa+s.Aa/4}; } } return s; }
R({ id:'sinh.dt.hardy-weinberg', time:'gen', rate:2, q:'Qua nhiều thế hệ, thành phần kiểu gene của quần thể giao phối ngẫu nhiên và quần thể tự thụ phấn thay đổi thế nào?',
  params:[{k:'mode',l:'Kiểu quần thể',opts:[['hw','Giao phối ngẫu nhiên (Hardy – Weinberg)'],['tu','Tự thụ phấn']],def:'tu'},{k:'p',l:'Tần số allele A (p)',min:0.05,max:0.95,step:0.05,def:0.6,dec:2,hide:p=>p.mode!=='hw'},{k:'d0',l:'Tỉ lệ AA ban đầu',min:0,max:1,step:0.05,def:0,dec:2,hide:p=>p.mode!=='tu'},{k:'h0',l:'Tỉ lệ Aa ban đầu',min:0,max:1,step:0.05,def:1,dec:2,hide:p=>p.mode!=='tu'},{k:'batch',l:'Mỗi lượt',opts:[[1,'1 thế hệ']],def:1},{k:'nmax',l:'Dừng sau',opts:[[10,'10 thế hệ']],def:10}],
  qty:{n:{l:'Thế hệ',dec:0},AA:{l:'Tỉ lệ AA',dec:4},Aa:{l:'Tỉ lệ Aa',dec:4},aa:{l:'Tỉ lệ aa',dec:4},pA:{l:'Tần số allele A',dec:4}}, show:['n','AA','Aa','aa','pA'], rec:{cols:['n','AA','Aa','aa']},
  model:{ init(){ return {n:0,hist:[]}; }, step(st,p){ if(st.n<p.nmax) st.n++; },
    derived(st,p){ if(p.mode==='tu'&&p.d0+p.h0>1+1e-9) return {valid:false,why:'Tổng tỉ lệ AA và Aa ban đầu không được vượt quá 1.'}; const s=hwRun(p,st.n); return {valid:true,n:st.n,AA:s.AA,Aa:s.Aa,aa:s.aa,pA:s.AA+s.Aa/2}; }, done(st,p){ return st.n>=p.nmax; } },
  views:{ macro(c,W,H,st,p,d){ if(!d.valid) return; const N=100, cols=20, cw=(W-20)/cols, ch=(H-40)/5, r=K.rng(3); const nAA=Math.round(d.AA*N), nAa=Math.round(d.Aa*N); const arr=[]; for(let i=0;i<N;i++) arr.push(i<nAA?'AA':i<nAA+nAa?'Aa':'aa'); for(let i=N-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
      arr.forEach((g,i)=>{ const x=10+(i%cols+0.5)*cw, y=30+(Math.floor(i/cols)+0.5)*ch; K.dot(c,x,y,Math.min(cw,ch)*0.38,g==='AA'?'#C92A2A':g==='Aa'?'#F783AC':'#F8F9FA',K.ink()); });
      K.txt(c,T('Thế hệ')+' '+d.n+': AA (đỏ) · Aa (hồng) · aa (trắng)',12,14,{s:11,w:600,c:K.mut()}); } },
  graph(st,p){ const pts={AA:[],Aa:[],aa:[]}; for(let n=0;n<=p.nmax;n++){ const s=hwRun(p,n); ['AA','Aa','aa'].forEach(k=>pts[k].push([n,s[k]])); } return {x0:0,x1:p.nmax,y0:0,y1:1,series:[{pts:pts.AA,color:'#C92A2A'},{pts:pts.Aa,color:'#F783AC'},{pts:pts.aa,color:K.mut()}],xlab:T('Thế hệ'),ylab:T('Tỉ lệ'),legend:[['AA','#C92A2A'],['Aa','#F783AC'],['aa',K.mut()]]}; },
  card:(p,d,lv,ctx)=>K.card(p.mode==='hw'?['p²AA + 2pqAa + q²aa = 1','p + q = 1',esc(T('Cấu trúc di truyền không đổi qua các thế hệ'))]:[esc(T('Mỗi thế hệ tự thụ, tỉ lệ Aa giảm một nửa')),'Aa<sub>n</sub> = Aa₀ · (½)ⁿ',esc(T('Tần số allele không đổi'))]),
  explain(st,p,d,lv,ctx){ return p.mode==='hw'?[{t:T('Giao phối ngẫu nhiên: quần thể đạt cân bằng ngay sau một thế hệ và giữ nguyên tỉ lệ p² : 2pq : q².')}]:[{t:T('Tự thụ phấn làm tăng dần đồng hợp, giảm dần dị hợp; sau {n} thế hệ Aa còn {h}.',{n:d.n,h:ctx.n('Aa',d.Aa)})},{t:T('Tần số allele A vẫn là {p}: tự thụ phấn không đổi tần số allele, chỉ đổi thành phần kiểu gene.',{p:ctx.n('pA',d.pA)})}]; },
  poe:[{q:'Quần thể 100 % Aa tự thụ phấn 3 thế hệ, tỉ lệ Aa còn lại là bao nhiêu?',opts:[['12','1/2'],['18','1/8'],['0','0']],ans:'18',need:1,why:'Mỗi thế hệ Aa giảm một nửa: (½)³ = 1/8.',mis:'Tự thụ phấn làm mất allele a.'}],
  limits:['Quần thể lớn, không có đột biến, chọn lọc, di – nhập gene','Mọi cá thể có sức sống, khả năng sinh sản như nhau'] });

/* 7. Lai Mendel */
const CROSS={ mono:{l:'Aa × Aa (một cặp tính trạng)',P:['Aa','Aa']}, test:{l:'Aa × aa (lai phân tích)',P:['Aa','aa']}, di:{l:'AaBb × AaBb (hai cặp tính trạng)',P:['AaBb','AaBb']}, dtest:{l:'AaBb × aabb (lai phân tích)',P:['AaBb','aabb']} };
const gam=g=>g.length===2?[g[0],g[1]]:[g[0]+g[2],g[0]+g[3],g[1]+g[2],g[1]+g[3]];
const phen=z=>z.length===2?(z.includes('A')?'Vàng':'Xanh'):(z.match(/A/)?'Vàng':'Xanh')+', '+(z.match(/B/)?'trơn':'nhăn');
function mendel(k){ const P=CROSS[k].P, g1=gam(P[0]), g2=gam(P[1]), cnt={}; let n=0; g1.forEach(a=>g2.forEach(b=>{ const z=a.length===1?[a,b].sort().join(''):[a[0],b[0]].sort().join('')+[a[1],b[1]].sort().join(''); const ph=phen(z); cnt[ph]=(cnt[ph]||0)+1; n++; })); const ks=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x]); return {g1,g2,ks,cnt,n}; }
R({ id:'sinh.dt.lai-mendel', time:'gen', rate:8, q:'Lai hai cây đậu Hà Lan dị hợp, đời con phân li kiểu hình theo tỉ lệ nào?',
  params:[{k:'k',l:'Phép lai',opts:Object.keys(CROSS).map(k=>[k,CROSS[k].l]),def:'mono'},{k:'batch',l:'Số hạt mỗi lượt',opts:[[10,'10 hạt'],[100,'100 hạt']],def:10},{k:'nmax',l:'Dừng sau',opts:[[100,'100 hạt'],[1000,'1 000 hạt'],[5000,'5 000 hạt']],def:1000}],
  qty:{n:{l:'Số hạt F₁',dec:0},r1:{l:'Tỉ lệ kiểu hình trội (thực nghiệm)',u:'%',dec:1},t1:{l:'Tỉ lệ kiểu hình trội (lí thuyết)',u:'%',dec:1}}, show:['n','r1','t1'], rec:{cols:['n','r1','t1']},
  model:{ init(p,seed){ return {n:0,c:{},r:K.rng(seed)}; }, step(st,p){ if(st.n>=p.nmax) return; const m=mendel(p.k), g1=m.g1[Math.floor(st.r()*m.g1.length)], g2=m.g2[Math.floor(st.r()*m.g2.length)]; const z=g1.length===1?[g1,g2].sort().join(''):[g1[0],g2[0]].sort().join('')+[g1[1],g2[1]].sort().join(''); const ph=phen(z); st.c[ph]=(st.c[ph]||0)+1; st.n++; },
    derived(st,p){ const m=mendel(p.k), top=m.ks[0]; if(!st.n) return {valid:false,why:'Chưa có hạt: bấm Chạy hoặc Thêm một lượt.'}; return {valid:true,n:st.n,r1:(st.c[top]||0)/st.n*100,t1:m.cnt[top]/m.n*100,m:m}; }, done(st,p){ return st.n>=p.nmax; } },
  views:{ macro(c,W,H,st,p){ const m=mendel(p.k), g1=m.g1, g2=m.g2, cw=Math.min(70,(W-80)/g1.length), ch=Math.min(46,(H-60)/g2.length), x0=(W-cw*g1.length)/2+10, y0=40; K.txt(c,'P: '+CROSS[p.k].P.join(' × '),W/2,16,{a:'center',s:13,w:700});
      g1.forEach((a,i)=>K.txt(c,a,x0+cw*(i+0.5),y0-8,{a:'center',s:12,w:700,c:K.col(2)})); g2.forEach((b,j)=>K.txt(c,b,x0-16,y0+ch*(j+0.5),{a:'center',s:12,w:700,c:K.col(5)}));
      g1.forEach((a,i)=>g2.forEach((b,j)=>{ const z=a.length===1?[a,b].sort().join(''):[a[0],b[0]].sort().join('')+[a[1],b[1]].sort().join(''), ph=phen(z), col=ph.startsWith('Vàng')?'#F2C94C':'#69DB7C'; c.fillStyle=col; c.globalAlpha=ph.includes('nhăn')?0.45:0.8; c.fillRect(x0+cw*i,y0+ch*j,cw,ch); c.globalAlpha=1; c.strokeStyle=K.ink(); c.strokeRect(x0+cw*i,y0+ch*j,cw,ch); K.txt(c,z,x0+cw*(i+0.5),y0+ch*(j+0.5),{a:'center',s:11,w:600,c:'#1B1D20'}); })); },
    secondName:'Kiểu hình F₁',
    second(c,W,H,st,p){ const m=mendel(p.k); K.bars(c,W,H,m.ks.map(k=>st.c[k]||0),m.ks.map(k=>T(k)),{cols:m.ks.map(k=>k.startsWith('Vàng')?'#F2C94C':'#69DB7C'),title:T('Số hạt theo kiểu hình – lí thuyết')+' '+m.ks.map(k=>m.cnt[k]).join(' : '),fmt:v=>String(v)}); } },
  card:(p,d,lv,ctx)=>{ const m=mendel(p.k); return K.card([esc(T('Giao tử mang một allele của mỗi gene, kết hợp ngẫu nhiên khi thụ tinh')),esc(T('Tỉ lệ kiểu hình lí thuyết'))+': '+m.ks.map(k=>m.cnt[k]).join(' : ')+' ('+m.ks.map(k=>esc(T(k))).join(' : ')+')']); },
  explain(st,p,d,lv,ctx){ const m=d.m; return [{t:T('Lí thuyết: {r}. Thực nghiệm với {n} hạt: kiểu hình trội {e} (lí thuyết {t}).',{r:m.ks.map(k=>m.cnt[k]).join(' : '),n:d.n,e:ctx.f('r1',d.r1),t:ctx.f('t1',d.t1)})},{t:T('Số hạt càng nhiều, tỉ lệ thực nghiệm càng gần tỉ lệ lí thuyết – như Mendel đã đếm hàng nghìn hạt.')}]; },
  poe:[{q:'Lai AaBb × AaBb (hai gene phân li độc lập), tỉ lệ kiểu hình đời con là?',opts:[['31','3 : 1'],['9331','9 : 3 : 3 : 1'],['121','1 : 2 : 1']],ans:'9331',need:1,why:'(3 : 1) × (3 : 1) = 9 : 3 : 3 : 1.',mis:'Hai cặp gene vẫn cho 3 : 1.'}],
  limits:['Trội hoàn toàn; các gene phân li độc lập','Giao tử, hợp tử có sức sống như nhau'] });

/* 8. Thiết kế bể thủy sinh */
function tank(p,t){ const day=(t%24)<p.L; const prod=day?p.pl*0.9:0, cons=p.fish*0.35+p.pl*0.12+0.2; return {prod,cons}; }
const tankBal=p=>p.pl*0.9*p.L/24-(p.fish*0.35+p.pl*0.12+0.2);
R({ id:'sinh.st.be-thuy-sinh', time:'cont', tscale:4, tunit:'giờ', q:'Thả bao nhiêu cá, trồng bao nhiêu cây thủy sinh để bể cân bằng, không cần sục khí?',
  params:[{k:'fish',l:'Số cá',min:0,max:12,step:1,def:6,dec:0},{k:'pl',l:'Số khóm cây thủy sinh',min:0,max:12,step:1,def:4,dec:0},{k:'L',l:'Số giờ chiếu sáng mỗi ngày',u:'giờ',min:0,max:16,step:1,def:10,dec:0}],
  qty:{O2:{l:'Nồng độ oxygen hòa tan',u:'mg/L',dec:2},bal:{l:'Cân bằng oxygen trung bình mỗi giờ',u:'mg/L',dec:3},day:{l:'Ngày',dec:1}}, show:['O2','bal','day'], rec:{cols:['fish','pl','L','bal']},
  model:{ init(){ return {t:0,O2:7,hist:[[0,7]]}; }, step(st,p,dt){ const q=tank(p,st.t), sat=8.5; st.O2+=((q.prod-q.cons)*0.1+(sat-st.O2)*0.02)*dt; st.O2=Math.max(0,Math.min(12,st.O2)); st.t+=dt; if(st.t-st.hist[st.hist.length-1][0]>=0.5){ st.hist.push([st.t,st.O2]); if(st.hist.length>600) st.hist.shift(); } },
    derived(st,p){ return {valid:true,O2:st.O2,bal:tankBal(p),day:st.t/24}; }, done(st){ return st.t>=24*7; } },
  views:{ macro(c,W,H,st,p,d){ const day=(st.t%24)<p.L; c.fillStyle=day?'rgba(255,230,120,.35)':'rgba(30,40,80,.25)'; c.fillRect(0,0,W,26); K.txt(c,day?T('Ban ngày – cây quang hợp'):T('Ban đêm – chỉ hô hấp'),12,13,{s:11,w:700});
      const x0=24, y0=36, w=W-48, h=H-50; c.fillStyle='rgba(116,192,252,'+(0.15+0.3*Math.min(1,d.O2/8))+')'; c.fillRect(x0,y0,w,h); c.strokeStyle=K.ink(); c.lineWidth=2; c.strokeRect(x0,y0,w,h); c.fillStyle='#C8A97E'; c.fillRect(x0,y0+h-14,w,14);
      const r=K.rng(5); for(let i=0;i<p.pl;i++){ const x=x0+20+r()*(w-40); c.strokeStyle='#2F9E44'; c.lineWidth=3; for(let j=-1;j<=1;j++){ c.beginPath(); c.moveTo(x,y0+h-14); c.quadraticCurveTo(x+j*14+sin(st.t+i)*4,y0+h*0.5,x+j*8,y0+h*0.3+r()*20); c.stroke(); } if(day) for(let b=0;b<2;b++) K.dot(c,x+b*6,y0+h*0.3-((st.t*30+i*20+b*15)%(h*0.3)),2.5,'rgba(255,255,255,.8)'); }
      for(let i=0;i<p.fish;i++){ const fx=x0+30+((r()*w+st.t*25*(i%2?1:-1))%(w-60)+w-60)%(w-60), fy=y0+30+r()*(h-70); c.fillStyle=d.O2<3?'#868E96':'#F76707'; c.beginPath(); c.ellipse(fx,fy,10,5,0,0,7); c.fill(); c.beginPath(); c.moveTo(fx-9,fy); c.lineTo(fx-16,fy-5); c.lineTo(fx-16,fy+5); c.fill(); }
      if(d.O2<3) K.txt(c,T('Thiếu oxygen: cá ngoi lên mặt nước'),W/2,y0+16,{a:'center',w:700,c:K.col(2)}); } },
  graph(st){ return {x0:0,x1:Math.max(48,st.t),y0:0,y1:10,series:[{pts:st.hist,w:2},{pts:[[0,3],[Math.max(48,st.t),3]],dash:true,color:K.col(2),w:1.2}],xlab:T('Thời gian (giờ)'),ylab:'O₂ (mg/L)',legend:[[T('Oxygen hòa tan'),K.col(1)],[T('Ngưỡng nguy hiểm cho cá'),K.col(2)]]}; },
  card:(p,d,lv,ctx)=>K.card([esc(T('Ban ngày: cây quang hợp tạo O₂; mọi sinh vật hô hấp tiêu thụ O₂ cả ngày lẫn đêm')),esc(T('Cân bằng trung bình mỗi giờ'))+' = '+ctx.f('bal',d.bal)]),
  explain(st,p,d,lv,ctx){ return [{t:d.bal>=0?T('Lượng oxygen cây tạo ra trong ngày đủ bù lượng oxygen cá và cây tiêu thụ: bể có thể tự cân bằng.'):T('Oxygen tạo ra không đủ cho cá: cần thêm cây, tăng thời gian chiếu sáng hoặc giảm số cá.')},{t:T('Ban đêm cây cũng hô hấp lấy oxygen nên nồng độ oxygen thấp nhất vào cuối đêm.')}]; },
  poe:[{q:'Thả quá nhiều cá vào bể ít cây, sau vài ngày oxygen trong nước thay đổi thế nào?',opts:[['dn','Giảm dần, cá có thể chết'],['same','Không đổi vì nước hòa tan oxygen từ không khí'],['up','Tăng']],ans:'dn',need:2,why:'Oxygen tiêu thụ vượt lượng oxygen do cây quang hợp và khuếch tán từ không khí.',mis:'Nước luôn tự có đủ oxygen.'}],
  limits:['Mô hình đơn giản: tốc độ quang hợp, hô hấp không đổi theo nhiệt độ','Bỏ qua phân hủy chất thải của vi sinh vật'] });

/* 9. Tháp sinh thái và hiệu suất sinh thái */
R({ id:'sinh.st.thap-sinh-thai', q:'Vì sao chuỗi thức ăn thường không quá 4 – 5 bậc dinh dưỡng?',
  params:[{k:'E1',l:'Năng lượng sinh vật sản xuất',u:'kJ',min:100000,max:2000000,step:100000,def:1000000,dec:0},{k:'e',l:'Hiệu suất sinh thái',u:'%',min:5,max:20,step:1,def:10,dec:0},{k:'n',l:'Số bậc dinh dưỡng',min:3,max:6,step:1,def:4,dec:0}],
  qty:{E2:{l:'Bậc 2 (sinh vật tiêu thụ bậc 1)',u:'kJ',dec:0},E3:{l:'Bậc 3',u:'kJ',dec:0},Etop:{l:'Bậc cao nhất',u:'kJ',dec:1}}, show:['E2','E3','Etop'], rec:{cols:['e','n','Etop']},
  model:{ init(){ return {}; }, derived(st,p){ const e=p.e/100, E=[]; for(let i=0;i<p.n;i++) E.push(p.E1*Math.pow(e,i)); return {valid:true,E:E,E2:E[1],E3:E[2],Etop:E[p.n-1]}; } },
  views:{ macro(c,W,H,st,p,d){ const L=['Sinh vật sản xuất','Sinh vật tiêu thụ bậc 1','Sinh vật tiêu thụ bậc 2','Sinh vật tiêu thụ bậc 3','Sinh vật tiêu thụ bậc 4','Sinh vật tiêu thụ bậc 5'], cols=['#2F9E44','#94D82D','#FAB005','#F76707','#E03131','#AE3EC9'], bh=(H-20)/p.n, mx=Math.log10(p.E1)+0.5;
      d.E.forEach((v,i)=>{ const w=Math.max(8,(W-200)*(Math.log10(v)+0.5)/mx), y=H-10-bh*(i+1); c.fillStyle=cols[i]; c.fillRect((W-150)/2-w/2,y+2,w,bh-4); K.txt(c,T(L[i]),(W-150)/2+w/2+8,y+bh/2-6,{s:10,w:600}); K.txt(c,vn(v,v<10?1:0)+' kJ',(W-150)/2+w/2+8,y+bh/2+8,{s:10,c:K.mut()}); }); K.txt(c,T('Chiều rộng theo thang lôgarit'),12,12,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card(['H = E<sub>n+1</sub> / E<sub>n</sub> · 100 %',esc(T('Phần năng lượng mất đi: hô hấp, tỏa nhiệt, chất thải, phần không được sử dụng'))]),
  explain(st,p,d,lv,ctx){ return [{t:T('Mỗi bậc chỉ nhận khoảng {e} % năng lượng của bậc trước; bậc thứ {n} chỉ còn {E}.',{e:p.e,n:p.n,E:ctx.f('Etop',d.Etop)})},{t:T('Năng lượng còn lại ở bậc cao quá ít, không đủ nuôi thêm bậc nữa nên chuỗi thức ăn thường ngắn.')}]; },
  poe:[{q:'Hiệu suất sinh thái 10 %. Từ 1 000 000 kJ ở sinh vật sản xuất, bậc dinh dưỡng thứ 4 nhận khoảng bao nhiêu?',opts:[['1e5','100 000 kJ'],['1e3','1 000 kJ'],['1e2','100 kJ']],ans:'1e3',need:0,why:'1 000 000 × 0,1³ = 1 000 kJ.',mis:'Mỗi bậc giảm 10 kJ.'}],
  limits:['Hiệu suất sinh thái coi như bằng nhau giữa các bậc'] });

/* 10. Chọn lọc tự nhiên ở bướm bạch dương */
function moth(p,n){ let q=p.q0/100; const wd=p.env==='onh'?1:1-p.s/100, wl=p.env==='onh'?1-p.s/100:1; for(let i=0;i<n;i++){ const den=q*wd+(1-q)*wl; q=q*wd/den; } return q; }
R({ id:'sinh.st.buom-bach-duong', time:'gen', rate:3, q:'Vì sao ở vùng công nghiệp, bướm bạch dương màu đen dần chiếm ưu thế?',
  params:[{k:'env',l:'Môi trường',opts:[['onh','Thân cây ám bồ hóng (ô nhiễm)'],['sach','Thân cây sạch, có địa y']],def:'onh'},{k:'q0',l:'Tỉ lệ bướm đen ban đầu',u:'%',min:1,max:99,step:1,def:2,dec:0},{k:'s',l:'Áp lực chọn lọc, chim ăn bướm dễ thấy (mở rộng)',u:'%',min:5,max:60,step:5,def:30,dec:0},{k:'batch',l:'Mỗi lượt',opts:[[1,'1 thế hệ'],[5,'5 thế hệ']],def:1},{k:'nmax',l:'Dừng sau',opts:[[30,'30 thế hệ'],[60,'60 thế hệ']],def:30}],
  qty:{n:{l:'Thế hệ',dec:0},q:{l:'Tỉ lệ bướm đen',u:'%',dec:1}}, show:['n','q'], rec:{cols:['n','q']},
  model:{ init(){ return {n:0}; }, step(st,p){ if(st.n<p.nmax) st.n++; }, derived(st,p){ return {valid:true,n:st.n,q:moth(p,st.n)*100}; }, done(st,p){ return st.n>=p.nmax; } },
  views:{ macro(c,W,H,st,p,d){ const dark=p.env==='onh'; c.fillStyle=dark?'#3B3B3B':'#D8D3C4'; c.fillRect(W*0.3,0,W*0.4,H); if(!dark){ const r0=K.rng(9); for(let i=0;i<40;i++){ c.fillStyle='rgba(120,140,110,.35)'; c.beginPath(); c.arc(W*0.3+r0()*W*0.4,r0()*H,6+r0()*10,0,7); c.fill(); } }
      const N=30, r=K.rng(2+st.n), nd=Math.round(N*d.q/100); for(let i=0;i<N;i++){ const x=W*0.32+r()*W*0.36, y=10+r()*(H-20), blk=i<nd; c.fillStyle=blk?'#1B1D20':'#EDE7D9'; c.strokeStyle=blk?'#000':'#8A8270'; c.lineWidth=0.8; c.beginPath(); c.ellipse(x-6,y,7,4,-0.4,0,7); c.ellipse(x+6,y,7,4,0.4,0,7); c.fill(); c.stroke(); }
      K.txt(c,T('Thế hệ')+' '+d.n,12,16,{s:12,w:700}); K.txt(c,T('Bướm đen')+': '+vn(d.q,1)+' %',12,34,{s:12}); } },
  graph(st,p){ const pts=[]; for(let n=0;n<=p.nmax;n++) pts.push([n,moth(p,n)*100]); return {x0:0,x1:p.nmax,y0:0,y1:100,series:[{pts:pts,dash:true,w:1.4},{type:'dot',pts:pts.filter(q=>q[0]<=st.n),color:K.col(2)}],xlab:T('Thế hệ'),ylab:T('Bướm đen (%)')}; },
  card:(p,d,lv,ctx)=>K.card(['q<sub>n+1</sub> = q · w<sub>'+esc(T('đen'))+'</sub> / (q · w<sub>'+esc(T('đen'))+'</sub> + p · w<sub>'+esc(T('trắng'))+'</sub>)'+K.mr(),esc(T('Kiểu hình dễ bị chim phát hiện có giá trị thích nghi thấp hơn'))]),
  explain(st,p,d,lv,ctx){ return [{t:p.env==='onh'?T('Thân cây bị ám đen: bướm trắng dễ bị chim phát hiện và ăn, bướm đen sống sót và sinh sản nhiều hơn nên tỉ lệ bướm đen tăng.'):T('Thân cây sạch, sáng màu: bướm đen dễ bị phát hiện nên tỉ lệ bướm đen giảm.')},{t:T('Môi trường không tạo ra đột biến màu đen; chọn lọc tự nhiên chỉ giữ lại kiểu hình có sẵn phù hợp với môi trường.')}]; },
  poe:[{q:'Khi khói bụi công nghiệp giảm, thân cây sạch trở lại, tỉ lệ bướm đen sẽ thế nào?',opts:[['dn','Giảm dần'],['same','Giữ nguyên'],['up','Tiếp tục tăng']],ans:'dn',need:2,why:'Áp lực chọn lọc đảo chiều: bướm đen dễ bị chim ăn trên thân cây sáng màu.',mis:'Bướm “tự đổi màu” để thích nghi: đột biến xuất hiện ngẫu nhiên, chọn lọc chỉ sàng lọc.'}],
  limits:['Màu thân do một gene quy định, chỉ xét chọn lọc do chim ăn bướm','Quần thể lớn, không có di – nhập gene'] });

/* 11. Tăng trưởng quần thể */
const popN=(p,t)=>p.m==='exp'?p.N0*exp(p.r*t):p.K/(1+(p.K/p.N0-1)*exp(-p.r*t));
R({ id:'sinh.st.tang-truong-quan-the', time:'cont', tscale:1, tunit:'năm', q:'Quần thể tăng trưởng thế nào khi nguồn sống không giới hạn và khi có giới hạn?',
  params:[{k:'m',l:'Điều kiện môi trường',opts:[['exp','Không giới hạn (hàm mũ)'],['log','Có giới hạn (đường cong chữ S)']],def:'log'},{k:'N0',l:'Kích thước ban đầu N₀',min:10,max:200,step:10,def:20,dec:0},{k:'r',l:'Tốc độ tăng trưởng r',u:'/năm',min:0.1,max:1,step:0.05,def:0.5,dec:2},{k:'K',l:'Sức chứa của môi trường K',min:200,max:2000,step:100,def:1000,dec:0,hide:p=>p.m==='exp'}],
  qty:{t:{l:'Thời gian',u:'năm',dec:1},N:{l:'Kích thước quần thể',dec:0},dN:{l:'Tốc độ tăng dN/dt',u:'/năm',dec:1}}, show:['t','N','dN'], rec:{cols:['t','N']},
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t=Math.min(30,st.t+dt); }, derived(st,p){ const N=popN(p,st.t); return {valid:true,t:st.t,N:N,dN:p.m==='exp'?p.r*N:p.r*N*(1-N/p.K)}; }, done(st){ return st.t>=30; } },
  views:{ macro(c,W,H,st,p,d){ const top=p.m==='exp'?Math.max(popN(p,Math.min(30,st.t+2)),p.N0*2):p.K*1.15, F=K.frame(c,W,H,{x0:0,x1:30,y0:0,y1:top},{m:36,xl:T('năm'),yl:'N'}); if(p.m==='log'){ K.seg(c,F.X(0),F.Y(p.K),F.X(30),F.Y(p.K),K.col(2),1.4,[6,4]); K.txt(c,'K',F.X(29),F.Y(p.K)-10,{w:700,c:K.col(2)}); K.seg(c,F.X(0),F.Y(p.K/2),F.X(30),F.Y(p.K/2),K.mut(),1,[3,4]); }
      K.plot(c,F,t=>popN(p,t),0,st.t,{y0:0,y1:top}); K.dot(c,F.X(st.t),F.Y(Math.min(top,d.N)),5,K.col(2)); } },
  card:(p,d,lv,ctx)=>K.card(p.m==='exp'?['N = N₀ · e<sup>rt</sup>','dN/dt = rN']:['dN/dt = rN(1 − N/K)','N = K / [1 + (K/N₀ − 1)e<sup>−rt</sup>]']),
  explain(st,p,d,lv,ctx){ return p.m==='exp'?[{t:T('Nguồn sống không giới hạn: quần thể tăng theo hàm mũ (đường cong chữ J), càng đông càng tăng nhanh.')}]:[{t:T('Nguồn sống có giới hạn: lúc đầu tăng nhanh, tăng nhanh nhất khi N = K/2 = {h}, rồi chậm dần và ổn định quanh sức chứa K.',{h:vn(p.K/2,0)})}]; },
  poe:[{q:'Quần thể tăng nhanh nhất (dN/dt lớn nhất) khi kích thước bằng bao nhiêu?',opts:[['K','Bằng K'],['K2','Bằng K/2'],['N0','Lúc mới bắt đầu']],ans:'K2',need:3,why:'dN/dt = rN(1 − N/K) lớn nhất khi N = K/2.',mis:'Quần thể đông nhất thì tăng nhanh nhất.'}],
  limits:['r, K không đổi theo thời gian','Bỏ qua di cư, nhập cư'] });

/* 12. Lọc máu và tái hấp thu ở đơn vị thận */
const GFR=125, TM=225;
const ADHV={thap:{l:'Thấp (uống nhiều nước)',v:8},bt:{l:'Bình thường',v:1},cao:{l:'Cao (thiếu nước)',v:0.5}};
function than(p){ const load=p.G*GFR/100, exc=Math.max(0,load-TM), reab=load-exc, urine=ADHV[p.adh].v+exc/40; return {load,reab,exc,urine}; }
R({ id:'sinh.bt.don-vi-than', graphExt:'Lọc, tái hấp thu glucose và ngưỡng thận sâu hơn yêu cầu cần đạt của Sinh học 11.', q:'Vì sao người bị tiểu đường có glucose trong nước tiểu, còn người bình thường thì không?',
  params:[{k:'G',l:'Nồng độ glucose trong máu',u:'mg/dL',min:60,max:400,step:10,def:100,dec:0},{k:'adh',l:'Lượng hormone ADH (mở rộng)',opts:Object.keys(ADHV).map(k=>[k,ADHV[k].l]),def:'bt'}],
  qty:{load:{l:'Glucose lọc qua cầu thận (mở rộng)',u:'mg/phút',dec:0},reab:{l:'Glucose được tái hấp thu (mở rộng)',u:'mg/phút',dec:0},exc:{l:'Glucose thải theo nước tiểu (mở rộng)',u:'mg/phút',dec:0},urine:{l:'Lượng nước tiểu',u:'mL/phút',dec:1}}, show:['load','reab','exc','urine'], rec:{cols:['G','load','exc']}, sweep:{k:'G',vals:[100,150,200,250,300,350],l:'Quét glucose máu 100 – 350 mg/dL'},
  model:{ init(){ return {}; }, derived(st,p){ return Object.assign({valid:true},than(p)); } },
  views:{ macro(c,W,H,st,p,d){ const cx=W*0.22, cy=H*0.3; c.strokeStyle='#E03131'; c.lineWidth=3; c.beginPath(); c.arc(cx,cy,26,0,7); c.stroke(); c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.arc(cx,cy,34,0.3,2*PI-0.3); c.stroke(); K.txt(c,T('Cầu thận'),cx,cy-46,{a:'center',s:10,c:K.mut()});
      c.strokeStyle=K.ink(); c.lineWidth=10; c.globalAlpha=0.25; c.beginPath(); c.moveTo(cx+34,cy); c.bezierCurveTo(W*0.5,cy-40,W*0.55,cy+60,W*0.45,H*0.65); c.lineTo(W*0.45,H*0.78); c.bezierCurveTo(W*0.5,H*0.95,W*0.75,H*0.9,W*0.78,H*0.55); c.lineTo(W*0.78,H-10); c.stroke(); c.globalAlpha=1;
      const dots=(n,col,pts)=>{ for(let i=0;i<n;i++){ const t=(i+0.5)/n, q=pts(t); K.dot(c,q[0],q[1],3.2,col); } };
      dots(Math.round(d.load/25),'#F59F00',t=>[cx+34+t*(W*0.42-cx-34),cy-10*sin(t*PI)]); dots(Math.round(d.reab/25),'#2F9E44',t=>[W*0.45+18,H*0.35+t*H*0.4]); dots(Math.round(d.exc/25),'#E03131',t=>[W*0.78,H*0.6+t*(H*0.35)]);
      K.txt(c,T('Lọc'),W*0.33,cy-26,{s:11,w:700,c:'#F59F00'}); K.txt(c,T('Tái hấp thu về máu'),W*0.45+28,H*0.5,{s:11,w:700,c:'#2F9E44'}); K.txt(c,T('Nước tiểu'),W*0.78+10,H-16,{s:11,w:700,c:'#E03131'}); } },
  graph(st,p,recs){ const pts=[], ex=[]; for(let G=60;G<=400;G+=10){ const q=than({G:G,adh:p.adh}); pts.push([G,q.reab]); ex.push([G,q.exc]); } return {x0:60,x1:400,series:[{pts:pts,color:K.col(3)},{pts:ex,color:K.col(2)}],xlab:T('Glucose máu (mg/dL)'),ylab:T('mg/phút'),legend:[[T('Tái hấp thu'),K.col(3)],[T('Thải theo nước tiểu'),K.col(2)]]}; },
  card:(p,d,lv,ctx)=>K.card([esc(T('Glucose lọc'))+' = '+esc(T('nồng độ máu'))+' × GFR (125 '+esc(T('mL/phút'))+')'+K.mr(),esc(T('Tái hấp thu tối đa'))+' T<sub>m</sub> = 225 '+esc(T('mg/phút'))+' ⇒ '+esc(T('ngưỡng thận'))+' 180 mg/dL'+K.mr(),esc(T('ADH tăng tái hấp thu nước ở ống góp'))+K.mr()]),
  explain(st,p,d,lv,ctx){ return [{ext:1,t:d.exc>0?T('Glucose máu {g} mg/dL vượt ngưỡng thận 180 mg/dL: ống thận không tái hấp thu hết, {e} glucose ra nước tiểu và kéo theo nước (tiểu nhiều).',{g:p.G,e:ctx.f('exc',d.exc)}):T('Toàn bộ glucose được lọc ({l}) đều được tái hấp thu ở ống lượn gần nên nước tiểu không có glucose.',{l:ctx.f('load',d.load)})},{ext:1,t:T({thap:'ADH thấp (uống nhiều nước): ống góp ít thấm nước, nước ít được tái hấp thu nên nước tiểu nhiều và loãng ({u}).',bt:'ADH bình thường: ống góp tái hấp thu nước vừa đủ, nước tiểu khoảng {u}.',cao:'ADH cao (cơ thể thiếu nước): ống góp tăng tái hấp thu nước trả về máu nên nước tiểu ít và đặc ({u}).'}[p.adh],{u:ctx.f('urine',d.urine)})}]; },
  poe:[{q:'Glucose máu tăng từ 100 lên 150 mg/dL, glucose trong nước tiểu thế nào?',opts:[['0','Vẫn không có'],['some','Có một ít'],['double','Tăng gấp rưỡi']],ans:'0',need:2,why:'150 mg/dL vẫn dưới ngưỡng thận 180 mg/dL: ống thận tái hấp thu hết.',mis:'Glucose trong nước tiểu tăng tỉ lệ với glucose máu.'}],
  limits:['Mức lọc cầu thận không đổi 125 mL/phút','Ngưỡng thận coi là 180 mg/dL (giá trị tham khảo)'] });

/* 13. Đáp ứng miễn dịch, tiêm vaccine và tiêm nhắc */
function abResp(t,t0,peak,lag,tp){ const x=t-t0; if(x<=lag) return 0; const s=x-lag; return peak*(s/tp)*exp(1-s/tp); }
function titer(p,t){ let a=abResp(t,0,1,7,7); if(p.b>0) a+=abResp(t,p.b,10,2,5); if(p.inf) a+=abResp(t,90,p.b>0?14:4,2,5); return a; }
R({ id:'sinh.md.dap-ung-mien-dich', time:'cont', tscale:3, tunit:'ngày', q:'Vì sao tiêm nhắc lại vaccine giúp cơ thể bảo vệ tốt hơn?',
  params:[{k:'b',l:'Ngày tiêm nhắc (0: không tiêm nhắc)',min:0,max:60,step:5,def:30,dec:0},{k:'inf',l:'Nhiễm mầm bệnh ngày 90',opts:[[1,'Có'],[0,'Không']],def:1}],
  qty:{t:{l:'Ngày',dec:0},A:{l:'Lượng kháng thể (đơn vị tương đối)',dec:2},Amax1:{l:'Đỉnh đáp ứng sơ cấp (mở rộng)',dec:2},Amax2:{l:'Đỉnh sau tiêm nhắc (mở rộng)',dec:2}}, show:['t','A','Amax1','Amax2'], rec:{cols:['b','Amax1','Amax2']},
  model:{ init(){ return {t:0}; }, step(st,p,dt){ st.t=Math.min(120,st.t+dt); },
    derived(st,p){ let m1=0, m2=0; for(let t=0;t<=120;t+=0.25){ const a=titer(p,t); if(p.b<=0||t<p.b) m1=Math.max(m1,a); else if(t<90&&t<=st.t) m2=Math.max(m2,a); } const cho=p.b>0&&st.t<=p.b; /* N14: chưa tới ngày tiêm nhắc thì chưa có đỉnh thứ hai */ return {valid:true,t:st.t,A:titer(p,st.t),Amax1:m1,Amax2:p.b>0?(cho?'chưa tiêm nhắc':m2):null}; }, done(st){ return st.t>=120; } },
  views:{ macro(c,W,H,st,p,d){ const F=K.frame(c,W,H,{x0:0,x1:120,y0:0,y1:(p.b>0?16:6)},{m:34,xl:T('ngày'),yl:T('kháng thể')}); K.plot(c,F,t=>titer(p,t),0,st.t,{n:400}); const ev=[[0,'Tiêm mũi 1']].concat(p.b>0?[[p.b,'Tiêm nhắc']]:[],p.inf?[[90,'Nhiễm bệnh']]:[]); ev.forEach(e=>{ K.seg(c,F.X(e[0]),F.Y(0),F.X(e[0]),F.Y(p.b>0?15:5.5),K.col(2),1,[4,4]); K.txt(c,T(e[1]),F.X(e[0])+4,F.Y(p.b>0?15:5.5),{s:10,c:K.col(2)}); }); K.dot(c,F.X(st.t),F.Y(d.A),5,K.col(2)); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Sơ cấp: chậm (khoảng 1 – 2 tuần), lượng kháng thể ít'))+'; '+esc(T('thứ cấp: nhanh, mạnh nhờ tế bào nhớ'))+K.mr(),esc(T('Vaccine chứa kháng nguyên đã làm yếu hoặc bất hoạt, kích thích tạo tế bào nhớ mà không gây bệnh'))]),
  explain(st,p,d,lv,ctx){ return [{ext:1,t:p.b>0&&st.t<=p.b?T('Sau mũi 1, lượng kháng thể tăng chậm rồi giảm (đáp ứng sơ cấp). Chạy tiếp qua ngày {n} để xem đáp ứng sau tiêm nhắc.',{n:p.b}):p.b>0&&st.t<p.b+7?T('Vừa tiêm nhắc: tế bào nhớ nhận ra kháng nguyên, lượng kháng thể đang tăng nhanh.'):p.b>0?T('Lần tiêm nhắc gặp tế bào nhớ nên đáp ứng nhanh hơn và mạnh gấp khoảng {k} lần đáp ứng sơ cấp.',{k:vn(d.Amax2/d.Amax1,0)}):T('Không tiêm nhắc: chỉ có đáp ứng sơ cấp, lượng kháng thể thấp và giảm dần.')}].concat(p.inf?[{t:T('Khi nhiễm mầm bệnh ngày 90, tế bào nhớ giúp tạo kháng thể nhanh trước khi mầm bệnh kịp gây bệnh.')}]:[]); },
  poe:[{q:'So với lần tiêm đầu, sau tiêm nhắc lượng kháng thể thế nào?',opts:[['same','Như lần đầu'],['more','Xuất hiện nhanh hơn và nhiều hơn'],['less','Ít hơn vì cơ thể đã quen']],ans:'more',need:2,why:'Tế bào B nhớ, T nhớ tạo đáp ứng thứ cấp nhanh và mạnh.',mis:'Kháng thể lần đầu còn tồn tại mãi nên không cần tiêm nhắc.'}],
  limits:['Đường cong kháng thể là mô hình định tính, đơn vị tương đối','Thời gian tiềm ẩn, đỉnh đáp ứng lấy giá trị điển hình'] });

MPS2.KS={bac,morP,xlink,hwRun,mendel,tankBal,moth,popN,than,titer,PED,KAR};
MPS2.X=Object.assign(MPS2.X||{},{KAR,phen,CROSS,PEDN,MOM});
})();
