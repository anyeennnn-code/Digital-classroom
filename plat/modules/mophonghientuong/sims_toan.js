/* ===== Mô phỏng viết mới, đợt 1b – Toán (33 mục) theo hợp đồng của shell.js; dùng bộ công cụ window.MPK (kit.js).
   Mục tĩnh (time 'none') không có thanh thời gian: kéo thanh trượt thì hình, số đo đổi ngay.
   Yêu cầu cần đạt, nhãn lớp lấy từ danh mục có sẵn (toan/yc.js, mophong/yc.js) qua shell. Ca vàng: tests/t_gd6b.js. */
(function(){
if(!window.MPS2||!window.MPK) return;
const vn=MPS2.vn, K=MPK, T=K.T, PI=Math.PI, D2R=PI/180, sin=Math.sin, cos=Math.cos, tan=Math.tan, sqrt=Math.sqrt, abs=Math.abs;
const R=o=>MPS2.reg(Object.assign({toan:true},o));
const sub=(t,n)=>t; // giữ chỗ cho chỉ số trong câu
const N=(v,d)=>vn(v,d==null?2:d);
const B=[[1,'1 lần'],[10,'10 lần'],[100,'100 lần']], NM=[[100,'100 lần'],[1000,'1 000 lần'],[10000,'10 000 lần']];

/* ---------- khung chung cho phép thử ngẫu nhiên lặp lại ---------- */
function EXP(o){ return R({ id:o.id, time:'gen', rate:8, q:o.q,
  params:o.params.concat([{k:'batch',l:'Số lần mỗi lượt',opts:B,def:10},{k:'nmax',l:'Dừng sau',opts:NM,def:1000}]),
  qty:Object.assign({n:{l:'Số lần thử',dec:0},k:{l:'Số lần biến cố xảy ra',dec:0},f:{l:'Xác suất thực nghiệm k/n',dec:3},p:{l:'Xác suất lí thuyết',dec:3},dd:{l:'Chênh lệch |k/n − P|',dec:3}},o.qty||{}),
  show:o.show||['n','k','f','p'], rec:{cols:o.cols||o.show||['n','k','f','p','dd']},
  /* o.dk(kết quả, p): lần thử có thỏa điều kiện không; với xác suất có điều kiện, m đếm các lần thỏa và tần suất là k/m */
  model:{ init(p,seed){ return {n:0,k:0,m:0,last:null,cnt:{},hist:[],pts:[],r:K.rng(seed)}; },
    step(st,p){ if(st.n>=p.nmax||o.P(p)==null) return; const out=o.draw(st.r,p); st.n++; st.last=out; const key=o.key(out); st.cnt[key]=(st.cnt[key]||0)+1; if(!o.dk||o.dk(out,p)) st.m++; if(o.hit(out,p)) st.k++; if(o.keep){ (st.pts=st.pts||[]).push(out); if(st.pts.length>3000) st.pts.shift(); }
      if(st.n<=200||st.n%Math.ceil(st.n/200)===0){ if(st.m) st.hist.push([st.n,st.k/st.m]); if(st.hist.length>800) st.hist.splice(0,st.hist.length-800); } },
    derived(st,p){ const P=o.P(p); if(P==null) return {valid:false,why:o.why||'Trạng thái chưa hợp lệ nên chưa có kết quả.'}; if(!st.n) return {valid:false,why:'Chưa thử lần nào: bấm Chạy hoặc Thêm một lượt.'}; if(!st.m) return {valid:false,why:'Chưa có lần nào thỏa điều kiện: thử thêm vài lượt.'}; const f=st.k/st.m; return {valid:true,n:st.n,m:st.m,k:st.k,f:f,p:P,dd:abs(f-P),est:4*f}; },
    done(st,p){ return st.n>=p.nmax||o.P(p)==null; } },
  views:{ secondName:o.secondName||'Bảng tần số', macro:o.macro, second:o.second },
  card:(p,d,lv,ctx)=>K.card(o.card(p,d,ctx).concat(o.dk&&p.e==='r2|r1'?[]:[esc(T('Xác suất thực nghiệm'))+' = k / n; '+esc(T('khi n càng lớn, k/n càng gần P (luật số lớn).'))])),
  graph(st,p){ const P=o.P(p), h=st.hist; if(!h.length||P==null) return null; return {x0:0,x1:Math.max(10,st.n),y0:0,y1:Math.min(1,Math.max(P*2,0.3)),series:[{pts:h},{pts:[[0,P],[Math.max(10,st.n),P]],dash:true,color:K.col(2),w:1.4}],xlab:T('Số lần thử n'),ylab:T(o.dk&&p.e==='r2|r1'?'Tần suất k/m':'Tần suất k/n'),legend:[[T('Tần suất'),K.col(1)],[T('Xác suất P'),K.col(2)]]}; },
  explain(st,p,d,lv,ctx){ const L=[]; L.push({t:d.n<30?T('Mới {n} lần thử: tần suất còn dao động mạnh, chưa thể kết luận.',{n:d.n}):T('Sau {n} lần thử, tần suất {f} dao động quanh xác suất {p}; chênh lệch {d}.',{n:d.n,f:ctx.n('f',d.f),p:ctx.n('p',d.p),d:ctx.n('dd',d.dd)})}); return L.concat(o.extra?o.extra(st,p,d,ctx):[]); },
  poe:o.poe, apply:o.apply, limits:o.limits }); }
const die=(c,cx,cy,v,sz)=>{ sz=sz||64; c.fillStyle='#FFFFFF'; c.strokeStyle='#22262B'; c.lineWidth=2; K.rr(c,cx-sz/2,cy-sz/2,sz,sz,sz*0.16); c.fill(); c.stroke(); const P=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]][v||0]; c.fillStyle='#1B1D20'; P.forEach(q=>K.dot(c,cx+q[0]*sz*0.27,cy+q[1]*sz*0.27,sz*0.085,'#1B1D20')); if(!v) K.txt(c,'?',cx,cy,{a:'center',s:sz*0.4,w:700,c:'#1B1D20'}); };
const coin=(c,cx,cy,v)=>{ const g=c.createRadialGradient(cx-12,cy-12,4,cx,cy,44); g.addColorStop(0,'#F7E39A'); g.addColorStop(1,'#B8902A'); c.fillStyle=g; c.beginPath(); c.arc(cx,cy,40,0,7); c.fill(); K.txt(c,v==null?'?':T(v===0?'Sấp':'Ngửa'),cx,cy,{a:'center',s:15,w:700,c:'#4A3608'}); };
const grid=(c,W,H,rows,cols,cnt,hit,rl,cl,title)=>{ const top=30, left=44, cw=(W-left-12)/cols.length, ch=(H-top-12)/rows.length; let mx=1; rows.forEach((r,i)=>cols.forEach((q,j)=>{ mx=Math.max(mx,cnt(i,j)); }));
  K.txt(c,title,12,12,{s:11,c:K.mut()});
  cols.forEach((q,j)=>K.txt(c,cl(j),left+cw*(j+0.5),top-8,{a:'center',s:10,w:600}));
  rows.forEach((r,i)=>{ K.txt(c,rl(i),left-6,top+ch*(i+0.5),{a:'right',s:10,w:600}); cols.forEach((q,j)=>{ const v=cnt(i,j), x=left+cw*j, y=top+ch*i; c.fillStyle=hit(i,j)?K.col(3):K.col(1); c.globalAlpha=0.12+0.7*v/mx; c.fillRect(x+1,y+1,cw-2,ch-2); c.globalAlpha=1; if(hit(i,j)){ c.strokeStyle=K.col(3); c.lineWidth=1.5; c.strokeRect(x+1.5,y+1.5,cw-3,ch-3); } K.txt(c,String(v),x+cw/2,y+ch/2,{a:'center',s:Math.min(11,ch*0.45),c:K.ink()}); }); }); };

/* 1. Tổng số chấm khi gieo hai xúc xắc */
const ways=s=>6-abs(s-7);
EXP({ id:'toan.xs.hai-xuc-xac', q:'Gieo hai con xúc xắc, tổng số chấm nào hay xuất hiện nhất?',
  params:[{k:'s',l:'Biến cố: tổng số chấm bằng',min:2,max:12,step:1,def:7,dec:0}],
  draw:r=>[1+Math.floor(r()*6),1+Math.floor(r()*6)], key:o=>o[0]+'-'+o[1], hit:(o,p)=>o[0]+o[1]===p.s, P:p=>ways(p.s)/36,
  macro(c,W,H,st,p){ const o=st.last; die(c,W/2-46,H/2-8,o&&o[0],70); die(c,W/2+46,H/2-8,o&&o[1],70); if(o){ const h=o[0]+o[1]===p.s; K.txt(c,T('Tổng')+' = '+(o[0]+o[1]),W/2,H/2+52,{a:'center',s:14,w:700}); K.txt(c,T(h?'Biến cố xảy ra':'Biến cố không xảy ra'),W/2,H-16,{a:'center',s:12,w:700,c:h?K.col(3):K.col(2)}); } K.txt(c,'n = '+st.n+'   k = '+st.k,12,16,{s:12,w:600,c:K.mut()}); },
  secondName:'Bảng 36 kết quả',
  second(c,W,H,st,p){ grid(c,W,H,[1,2,3,4,5,6],[1,2,3,4,5,6],(i,j)=>st.cnt[(i+1)+'-'+(j+1)]||0,(i,j)=>i+j+2===p.s,i=>String(i+1),j=>String(j+1),T('Số lần xuất hiện mỗi cặp (xúc xắc 1 × xúc xắc 2)')); },
  card:(p,d,ctx)=>['Ω = 36 '+esc(T('kết quả đồng khả năng')),'P(S = '+p.s+') = '+ways(p.s)+'/36 = '+ctx.f('p',ways(p.s)/36)],
  extra:(st,p)=>p.s===7?[{t:T('Tổng 7 có 6 cách (1+6, 2+5, 3+4, 4+3, 5+2, 6+1) – nhiều nhất trong 36 kết quả.')}]:[{t:T('Tổng {s} có {w} cách trong 36 kết quả; tổng 7 có nhiều cách nhất (6 cách).',{s:p.s,w:ways(p.s)})}],
  poe:[{q:'Tổng số chấm nào có xác suất lớn nhất?',opts:[['2','2'],['7','7'],['12','12'],['eq','Mọi tổng như nhau']],ans:'7',need:1,why:'Tổng 7 có 6 cách trong 36 kết quả, nhiều nhất.',mis:'Mọi tổng đều có cùng khả năng: thực ra các tổng có số cách khác nhau (2 và 12 chỉ có 1 cách).'}],
  apply:{t:'Trò chơi: gieo hai xúc xắc, người chơi được chọn một tổng để đặt cược.',table:{cols:['Tổng','Số cách','Xác suất'],rows:[2,3,4,5,6,7,8,9,10,11,12].map(s=>[s,ways(s),vn(ways(s)/36,3)])},q:'Nên chọn tổng nào?',opts:[['a','7'],['b','12'],['c','Tổng nào cũng như nhau']],ans:'a',why:'Tổng 7 có xác suất 6/36 = 1/6, lớn nhất.'},
  limits:['Hai xúc xắc cân đối, độc lập','Mỗi kết quả (a; b) đồng khả năng'] });

/* 2. Rút hai viên bi không hoàn lại */
const biP=(p,e)=>{ const r=p.r, b=p.b, n=r+b; if(n<2) return null; const all=n*(n-1); return e==='rr'?r*(r-1)/all:e==='same'?(r*(r-1)+b*(b-1))/all:e==='one'?2*r*b/all:e==='r2|r1'?(r<1?null:(r-1)/(n-1)):null; };
EXP({ id:'toan.xs.rut-bi', q:'Rút lần lượt hai viên bi không hoàn lại, xác suất viên thứ hai màu đỏ có phụ thuộc viên thứ nhất không?',
  dk:(o,p)=>p.e!=='r2|r1'||o[0]==='r', cols:['n','m','k','f','p','dd'], show:['n','m','k','f','p'], qty:{m:{l:'Số lần viên thứ nhất đỏ (m)',dec:0,hide:p=>p.e!=='r2|r1'},f:{l:'Xác suất thực nghiệm (có điều kiện: k/m)',dec:3}},
  params:[{k:'r',l:'Số bi đỏ',min:1,max:8,step:1,def:3,dec:0},{k:'b',l:'Số bi xanh',min:1,max:8,step:1,def:2,dec:0},
    {k:'e',l:'Biến cố',opts:[['rr','Cả hai viên đều đỏ'],['same','Hai viên cùng màu'],['one','Đúng một viên đỏ'],['r2|r1','Viên thứ hai đỏ, biết viên thứ nhất đỏ']],def:'rr'}],
  draw:(r,p)=>{ const n=p.r+p.b, a=Math.floor(r()*n), bb=Math.floor(r()*(n-1)); const b2=bb>=a?bb+1:bb; return [a<p.r?'r':'b', b2<p.r?'r':'b']; },
  key:o=>o.join(''), hit:(o,p)=>p.e==='rr'?o[0]==='r'&&o[1]==='r':p.e==='same'?o[0]===o[1]:p.e==='one'?o[0]!==o[1]:o[0]==='r'&&o[1]==='r',
  P:p=>biP(p,p.e),
  macro(c,W,H,st,p){ const n=p.r+p.b, o=st.last; c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(W/2-90,40); c.lineTo(W/2-80,H-60); c.lineTo(W/2+80,H-60); c.lineTo(W/2+90,40); c.stroke();
    for(let i=0;i<n-(o?2:0);i++){ const x=W/2-60+(i%6)*24, y=H-80-Math.floor(i/6)*24; K.dot(c,x,y,10,i<p.r-(o?o.filter(v=>v==='r').length:0)?'#D6336C':'#1C7ED6','#22262B'); }
    if(o){ K.txt(c,T('Lần rút'),W/2+110,40,{s:11,c:K.mut()}); o.forEach((v,i)=>{ K.dot(c,W/2+130+i*30,64,11,v==='r'?'#D6336C':'#1C7ED6','#22262B'); K.txt(c,String(i+1),W/2+130+i*30,86,{a:'center',s:10,c:K.mut()}); }); }
    K.txt(c,'n = '+st.n+'   k = '+st.k,12,16,{s:12,w:600,c:K.mut()}); },
  secondName:'Sơ đồ cây',
  second(c,W,H,st,p){ const n=p.r+p.b, x0=30, x1=W/2, x2=W-60, y=H/2, br=[['r',p.r/n],['b',p.b/n]]; K.txt(c,T('Sơ đồ cây (xác suất trên mỗi nhánh)'),12,12,{s:11,c:K.mut()});
    br.forEach((q,i)=>{ const yy=y+(i?1:-1)*H/4; K.seg(c,x0,y,x1-14,yy,K.ink(),1.4); K.txt(c,(q[0]==='r'?p.r:p.b)+'/'+n,(x0+x1)/2,(y+yy)/2-8,{a:'center',s:11,c:K.mut()}); K.dot(c,x1,yy,10,q[0]==='r'?'#D6336C':'#1C7ED6');
      const rr=p.r-(q[0]==='r'?1:0), bb=p.b-(q[0]==='b'?1:0); [['r',rr],['b',bb]].forEach((w,j)=>{ const y2=yy+(j?1:-1)*H/9; K.seg(c,x1+12,yy,x2-12,y2,K.ink(),1.2); K.txt(c,w[1]+'/'+(n-1),(x1+x2)/2,(yy+y2)/2-8,{a:'center',s:10,c:K.mut()}); K.dot(c,x2,y2,9,w[0]==='r'?'#D6336C':'#1C7ED6'); const cnt=st.cnt[q[0]+w[0]]||0; K.txt(c,String(cnt),x2+16,y2,{s:10,c:K.mut()}); }); }); },
  card:(p,d,ctx)=>{ const n=p.r+p.b; return ['n = '+n+'; '+esc(T('rút không hoàn lại nên lần hai còn'))+' '+(n-1)+' '+esc(T('viên')),'P(A ∩ B) = P(A)·P(B | A)','P(B | A) = '+(p.r-1)+'/'+(n-1)].concat(p.e==='r2|r1'?[esc(T('Chỉ xét m lần viên thứ nhất đỏ: xác suất thực nghiệm có điều kiện = k / m.'))]:[]); },
  extra:(st,p)=>[{t:T('Rút không hoàn lại: sau khi rút một viên đỏ, trong hộp còn {r} viên đỏ trên {n} viên nên xác suất lần hai đổi theo kết quả lần một.',{r:p.r-1,n:p.r+p.b-1})}],
  poe:[{q:'Hộp có 3 bi đỏ, 2 bi xanh. Biết viên thứ nhất đỏ, xác suất viên thứ hai đỏ là bao nhiêu?',opts:[['35','3/5'],['24','2/4'],['310','3/10']],ans:'24',need:1,why:'Sau khi rút một viên đỏ, còn 2 đỏ trong 4 viên: P = 2/4.',mis:'Lần rút sau vẫn là 3/5: điều này chỉ đúng khi rút có hoàn lại.'}],
  limits:['Các viên bi giống nhau về kích thước, rút ngẫu nhiên','Rút lần lượt, không hoàn lại'] });

/* 3. Gieo đồng xu và xúc xắc */
const CDEV={'s6':{l:'Đồng xu sấp và xúc xắc 6 chấm',h:o=>o[0]===0&&o[1]===6},'sev':{l:'Đồng xu sấp và xúc xắc chẵn',h:o=>o[0]===0&&o[1]%2===0},'nlt3':{l:'Đồng xu ngửa và xúc xắc nhỏ hơn 3',h:o=>o[0]===1&&o[1]<3},'sor6':{l:'Đồng xu sấp hoặc xúc xắc 6 chấm',h:o=>o[0]===0||o[1]===6}};
const cdP=e=>{ let k=0; for(let a=0;a<2;a++) for(let b=1;b<=6;b++) if(CDEV[e].h([a,b])) k++; return k/12; };
EXP({ id:'toan.xs.dong-xu-xuc-xac', q:'Gieo đồng thời một đồng xu và một con xúc xắc thì có bao nhiêu kết quả có thể xảy ra?',
  params:[{k:'e',l:'Biến cố',opts:Object.keys(CDEV).map(k=>[k,CDEV[k].l]),def:'sev'}],
  draw:r=>[Math.floor(r()*2),1+Math.floor(r()*6)], key:o=>o.join('-'), hit:(o,p)=>CDEV[p.e].h(o), P:p=>cdP(p.e),
  macro(c,W,H,st,p){ const o=st.last; coin(c,W/2-60,H/2-10,o&&o[0]); die(c,W/2+60,H/2-10,o&&o[1],72); if(o){ const h=CDEV[p.e].h(o); K.txt(c,T(h?'Biến cố xảy ra':'Biến cố không xảy ra'),W/2,H-18,{a:'center',s:12,w:700,c:h?K.col(3):K.col(2)}); } K.txt(c,'n = '+st.n+'   k = '+st.k,12,16,{s:12,w:600,c:K.mut()}); },
  secondName:'Bảng 12 kết quả',
  second(c,W,H,st,p){ grid(c,W,H,[0,1],[1,2,3,4,5,6],(i,j)=>st.cnt[i+'-'+(j+1)]||0,(i,j)=>CDEV[p.e].h([i,j+1]),i=>T(i?'Ngửa':'Sấp'),j=>String(j+1),T('Số lần xuất hiện mỗi kết quả')); },
  card:(p,d,ctx)=>['Ω = 2 × 6 = 12 '+esc(T('kết quả đồng khả năng')),'P = '+Math.round(cdP(p.e)*12)+'/12 = '+ctx.f('p',cdP(p.e))],
  poe:[{q:'Gieo đồng xu và xúc xắc, có bao nhiêu kết quả có thể xảy ra?',opts:[['8','8'],['12','12'],['36','36']],ans:'12',need:1,why:'Mỗi mặt đồng xu đi với 6 mặt xúc xắc: 2 × 6 = 12 kết quả.',mis:'Cộng số mặt (2 + 6 = 8): phải nhân vì mỗi kết quả là một cặp.'}],
  limits:['Đồng xu, xúc xắc cân đối','Hai phép thử độc lập'] });

/* 4. Rút một lá bài */
const CARD={co:{l:'Lá chất cơ',h:o=>Math.floor(o/13)===0},k:{l:'Quân K',h:o=>o%13===12},red:{l:'Lá màu đỏ (cơ, rô)',h:o=>Math.floor(o/13)<2},face:{l:'Lá J, Q hoặc K',h:o=>o%13>=10},kco:{l:'Quân K hoặc chất cơ',h:o=>o%13===12||Math.floor(o/13)===0},ace:{l:'Quân A màu đen',h:o=>o%13===0&&Math.floor(o/13)>=2}};
const cardP=e=>{ let k=0; for(let i=0;i<52;i++) if(CARD[e].h(i)) k++; return k/52; };
const SUIT=['♥','♦','♣','♠'], RANK=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
EXP({ id:'toan.xs.la-bai', q:'Rút một lá từ bộ bài 52 lá, biến cố nào dễ xảy ra hơn: ra quân K hay ra lá chất cơ?',
  params:[{k:'e',l:'Biến cố',opts:Object.keys(CARD).map(k=>[k,CARD[k].l]),def:'co'}],
  draw:r=>Math.floor(r()*52), key:o=>String(o), hit:(o,p)=>CARD[p.e].h(o), P:p=>cardP(p.e),
  macro(c,W,H,st,p){ const o=st.last, cx=W/2, cy=H/2-6; c.fillStyle='#FFFFFF'; c.strokeStyle='#22262B'; c.lineWidth=1.6; K.rr(c,cx-40,cy-56,80,112,8); c.fill(); c.stroke();
    if(o!=null){ const rc=Math.floor(o/13)<2?'#C92A2A':'#1B1D20'; K.txt(c,RANK[o%13],cx-32,cy-42,{s:16,w:700,c:rc}); K.txt(c,SUIT[Math.floor(o/13)],cx,cy+4,{a:'center',s:38,c:rc}); const h=CARD[p.e].h(o); K.txt(c,T(h?'Biến cố xảy ra':'Biến cố không xảy ra'),cx,H-16,{a:'center',s:12,w:700,c:h?K.col(3):K.col(2)}); } else K.txt(c,'?',cx,cy,{a:'center',s:28,w:700,c:'#1B1D20'});
    K.txt(c,'n = '+st.n+'   k = '+st.k,12,16,{s:12,w:600,c:K.mut()}); },
  secondName:'Bảng 52 lá',
  second(c,W,H,st,p){ grid(c,W,H,[0,1,2,3],RANK,(i,j)=>st.cnt[String(i*13+j)]||0,(i,j)=>CARD[p.e].h(i*13+j),i=>SUIT[i],j=>RANK[j],T('Số lần rút được mỗi lá')); },
  card:(p,d,ctx)=>['Ω = 52','P = '+Math.round(cardP(p.e)*52)+'/52 = '+ctx.f('p',cardP(p.e))],
  poe:[{q:'Biến cố nào có xác suất lớn hơn: “ra quân K” hay “ra lá chất cơ”?',opts:[['k','Quân K'],['co','Chất cơ'],['eq','Bằng nhau']],ans:'co',need:1,why:'Chất cơ có 13 lá, quân K có 4 lá: 13/52 > 4/52.',mis:'Quân K “hiếm” nên khó ra hơn mọi lá khác: mỗi lá có cùng xác suất 1/52, chỉ khác số lá thuận lợi.'}],
  limits:['Bộ bài đủ 52 lá, xáo đều','Rút xong trả lại và xáo lại trước lần sau'] });

/* 5. Vòng quay 4 màu (cung có thể khác nhau) */
const VCOL=['#E03131','#2F9E44','#1971C2','#F08C00'], VNAME=['Đỏ','Lục','Lam','Cam'];
const vAng=p=>{ const a=[p.a1,p.a2,p.a3]; const s=a[0]+a[1]+a[2]; return s>=360?null:a.concat([360-s]); };
EXP({ id:'toan.xs.vong-quay', q:'Vòng quay có các ô màu to nhỏ khác nhau thì xác suất kim dừng ở mỗi màu tính thế nào?',
  params:[{k:'a1',l:'Góc ô đỏ',u:'°',min:10,max:180,step:10,def:90,dec:0},{k:'a2',l:'Góc ô lục',u:'°',min:10,max:180,step:10,def:90,dec:0},{k:'a3',l:'Góc ô lam',u:'°',min:10,max:180,step:10,def:90,dec:0},
    {k:'e',l:'Biến cố',opts:[[0,'Kim dừng ở ô đỏ'],[1,'Kim dừng ở ô lục'],[2,'Kim dừng ở ô lam'],[3,'Kim dừng ở ô cam']],def:0}],
  why:'Tổng ba góc đỏ, lục, lam phải nhỏ hơn 360°.',
  draw:(r,p)=>{ const A=vAng(p), x=r()*360; let s=0; for(let i=0;i<4;i++){ s+=A[i]; if(x<s) return [i,x]; } return [3,x]; },
  key:o=>String(o[0]), hit:(o,p)=>o[0]===+p.e, P:p=>{ const A=vAng(p); return A?A[+p.e]/360:null; },
  macro(c,W,H,st,p){ const A=vAng(p)||[90,90,90,90], cx=W/2, cy=H/2+4, r=Math.min(W,H)/2-30; let s=-PI/2; A.forEach((a,i)=>{ c.fillStyle=VCOL[i]; c.beginPath(); c.moveTo(cx,cy); c.arc(cx,cy,r,s,s+a*D2R); c.closePath(); c.fill(); s+=a*D2R; });
    const ang=st.last?st.last[1]*D2R-PI/2:-PI/2; K.arrow(c,cx,cy,cx+(r-12)*cos(ang),cy+(r-12)*sin(ang),'#111',3); K.dot(c,cx,cy,6,'#111'); K.txt(c,'n = '+st.n+'   k = '+st.k,12,16,{s:12,w:600,c:K.mut()}); },
  second(c,W,H,st,p){ K.bars(c,W,H,[0,1,2,3].map(i=>st.cnt[String(i)]||0),VNAME.map(x=>T(x)),{cols:VCOL,title:T('Số lần kim dừng ở mỗi màu'),fmt:v=>String(v)}); },
  card:(p,d,ctx)=>{ const A=vAng(p)||[]; return ['P = '+esc(T('góc ô'))+' / 360°','P = '+(A[+p.e]||0)+'° / 360° = '+ctx.f('p',(A[+p.e]||0)/360)]; },
  poe:[{q:'Ô đỏ 180°, ô lục, lam, cam mỗi ô 60°. Xác suất ra màu đỏ là bao nhiêu?',opts:[['14','1/4'],['12','1/2'],['13','1/3']],ans:'12',need:1,why:'Xác suất tỉ lệ với góc ô: 180° / 360° = 1/2.',mis:'Có 4 màu nên mỗi màu 1/4: chỉ đúng khi các ô bằng nhau.'}],
  limits:['Kim dừng ngẫu nhiên, mọi vị trí trên vòng tròn đồng khả năng','Bỏ qua trường hợp kim dừng đúng vạch phân cách'] });

/* ---------- Thống kê ---------- */
const sortN=a=>a.slice().sort((x,y)=>x-y);
function medOf(a){ const s=sortN(a), n=s.length; return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2; }
function quart(a){ const s=sortN(a), n=s.length, lo=s.slice(0,Math.floor(n/2)), hi=s.slice(Math.ceil(n/2)); return {min:s[0],q1:medOf(lo),me:medOf(s),q3:medOf(hi),max:s[n-1],n:n,mean:s.reduce((x,y)=>x+y,0)/n}; }
const sdOf=a=>{ const m=a.reduce((x,y)=>x+y,0)/a.length; return sqrt(a.reduce((x,y)=>x+(y-m)*(y-m),0)/a.length); };
function boxDraw(c,W,H,rows,lo,hi,unit){ const m=40, X=v=>m+(v-lo)/(hi-lo)*(W-2*m), bh=Math.min(40,(H-60)/rows.length-16);
  c.strokeStyle=K.ink(); c.lineWidth=1.2; c.beginPath(); c.moveTo(m,H-26); c.lineTo(W-m,H-26); c.stroke(); const st=K.nice((hi-lo)/6); for(let v=Math.ceil(lo/st)*st;v<=hi+1e-9;v+=st){ c.beginPath(); c.moveTo(X(v),H-26); c.lineTo(X(v),H-21); c.stroke(); K.txt(c,vn(v,st<1?1:0),X(v),H-12,{a:'center',s:10,c:K.mut()}); }
  rows.forEach((r,i)=>{ const q=r.q, y=34+i*(bh+30), col=K.col(i+1); K.txt(c,r.l,m-34,y+bh/2,{s:11,w:600}); c.strokeStyle=col; c.lineWidth=2; c.beginPath(); c.moveTo(X(q.min),y+bh/2); c.lineTo(X(q.q1),y+bh/2); c.moveTo(X(q.q3),y+bh/2); c.lineTo(X(q.max),y+bh/2); c.moveTo(X(q.min),y+6); c.lineTo(X(q.min),y+bh-6); c.moveTo(X(q.max),y+6); c.lineTo(X(q.max),y+bh-6); c.stroke();
    c.globalAlpha=0.18; c.fillStyle=col; c.fillRect(X(q.q1),y,X(q.q3)-X(q.q1),bh); c.globalAlpha=1; c.strokeRect(X(q.q1),y,X(q.q3)-X(q.q1),bh); c.lineWidth=3; c.beginPath(); c.moveTo(X(q.me),y); c.lineTo(X(q.me),y+bh); c.stroke();
    (r.out||[]).forEach(v=>K.dot(c,X(v),y+bh/2,4,'#fff',col)); }); }

/* 6. Số đặc trưng và biểu đồ hộp, so sánh hai lớp */
const CLS={A:[5,6,6,7,7,7,8,8,8,8,9,9,10],B:[3,4,5,6,7,7,8,8,9,9,10,10,10],C:[6,6,7,7,7,7,7,8,8,8,8,8,9]};
R({ id:'toan.tk.bieu-do-hop', q:'Hai lớp có điểm trung bình gần bằng nhau, lớp nào học đều hơn?',
  params:[{k:'x',l:'Lớp thứ nhất',opts:[['A','Lớp 10A'],['B','Lớp 10B'],['C','Lớp 10C']],def:'A'},{k:'y',l:'Lớp thứ hai',opts:[['A','Lớp 10A'],['B','Lớp 10B'],['C','Lớp 10C']],def:'B'},{k:'d',l:'Cộng thêm điểm cho lớp thứ hai',min:-2,max:2,step:0.5,def:0,dec:1}],
  qty:{me1:{l:'Trung vị lớp thứ nhất',dec:1},iqr1:{l:'Khoảng tứ phân vị lớp thứ nhất',dec:1},me2:{l:'Trung vị lớp thứ hai',dec:1},iqr2:{l:'Khoảng tứ phân vị lớp thứ hai',dec:1},m1:{l:'Điểm trung bình lớp thứ nhất',dec:2},m2:{l:'Điểm trung bình lớp thứ hai',dec:2}},
  show:['m1','me1','iqr1','m2','me2','iqr2'],
  model:{ init(){ return {}; }, derived(st,p){ const a=CLS[p.x], b=CLS[p.y].map(v=>v+p.d), qa=quart(a), qb=quart(b); return {valid:true,qa:qa,qb:qb,me1:qa.me,me2:qb.me,iqr1:qa.q3-qa.q1,iqr2:qb.q3-qb.q1,m1:qa.mean,m2:qb.mean}; } },
  views:{ macro(c,W,H,st,p,d){ boxDraw(c,W,H,[{l:p.x,q:d.qa},{l:p.y,q:d.qb}],0,12); }, secondName:'Số liệu',
    second(c,W,H,st,p){ [[p.x,CLS[p.x]],[p.y,CLS[p.y].map(v=>v+p.d)]].forEach((r,i)=>{ K.txt(c,T('Lớp')+' 10'+r[0]+':',12,24+i*H/2,{s:11,w:700}); const s=sortN(r[1]); s.forEach((v,j)=>K.txt(c,vn(v,1),14+(j%7)*((W-20)/7),46+i*H/2+Math.floor(j/7)*18,{s:11,c:K.mut()})); }); } },
  card:(p,d,lv,ctx)=>K.card(['Q₂ = Me; Q₁, Q₃ '+esc(T('là trung vị nửa dưới, nửa trên (không tính Me khi n lẻ)')),'Δ<sub>Q</sub> = Q₃ − Q₁','10'+p.x+': '+[d.qa.min,d.qa.q1,d.qa.me,d.qa.q3,d.qa.max].map(v=>vn(v,1)).join(' · '),'10'+p.y+': '+[d.qb.min,d.qb.q1,d.qb.me,d.qb.q3,d.qb.max].map(v=>vn(v,1)).join(' · ')]),
  explain(st,p,d,lv,ctx){ const L=[{t:T('Hộp càng hẹp (khoảng tứ phân vị nhỏ) thì một nửa số học sinh ở giữa có điểm càng sát nhau – lớp học càng đều.')}]; if(abs(d.iqr1-d.iqr2)>0.01) L.push({t:T('Lớp {a} có khoảng tứ phân vị nhỏ hơn nên học đều hơn.',{a:'10'+(d.iqr1<d.iqr2?p.x:p.y)})}); if(p.d) L.push({t:T('Cộng cùng một số vào mọi điểm làm hộp dời sang ngang, độ rộng hộp không đổi.')}); return L; },
  poe:[{q:'Cộng thêm 1 điểm cho mọi học sinh lớp thứ hai thì khoảng tứ phân vị của lớp đó thay đổi thế nào?',opts:[['up','Tăng 1'],['same','Không đổi'],['dn','Giảm']],ans:'same',need:2,why:'Q₁ và Q₃ cùng tăng 1 nên hiệu Q₃ − Q₁ không đổi.',mis:'Mọi số đặc trưng đều tăng 1: chỉ các số đo vị trí tăng, số đo độ phân tán giữ nguyên.'}],
  limits:['Điểm số là số liệu mẫu đã cho, mỗi lớp 13 học sinh','Tứ phân vị tính theo cách của SGK Toán 10'] });

/* 7. Mẫu số liệu ghép nhóm, histogram */
const GN={chieu_cao:{l:'Chiều cao học sinh (cm)',a:150,h:5,f:[3,7,12,10,6,2]},thoi_gian:{l:'Thời gian tự học mỗi ngày (phút)',a:0,h:20,f:[4,9,15,8,4]},can_nang:{l:'Cân nặng (kg)',a:40,h:5,f:[2,6,11,13,5,3]}};
function gnStat(g){ const n=g.f.reduce((x,y)=>x+y,0), mids=g.f.map((v,i)=>g.a+g.h*(i+0.5)), mean=g.f.reduce((s,v,i)=>s+v*mids[i],0)/n;
  let cf=0, im=0; for(let i=0;i<g.f.length;i++){ if(cf+g.f[i]>=n/2){ im=i; break; } cf+=g.f[i]; } const me=g.a+im*g.h+(n/2-cf)/g.f[im]*g.h;
  let k=0; g.f.forEach((v,i)=>{ if(v>g.f[k]) k=i; }); const f0=k?g.f[k-1]:0, f2=k<g.f.length-1?g.f[k+1]:0, mo=g.a+k*g.h+(g.f[k]-f0)/((g.f[k]-f0)+(g.f[k]-f2))*g.h; return {n,mean,me,mo,mids}; }
R({ id:'toan.tk.ghep-nhom', q:'Khi chỉ biết số liệu theo nhóm, ước lượng số trung bình, trung vị, mốt như thế nào?',
  params:[{k:'g',l:'Mẫu số liệu',opts:Object.keys(GN).map(k=>[k,GN[k].l]),def:'chieu_cao'},{k:'add',l:'Thêm số học sinh vào nhóm cao nhất',min:0,max:10,step:1,def:0,dec:0}],
  qty:{n:{l:'Cỡ mẫu n',dec:0},mean:{l:'Số trung bình',dec:2},me:{l:'Trung vị',dec:2},mo:{l:'Mốt',dec:2}}, show:['n','mean','me','mo'],
  model:{ init(){ return {}; }, derived(st,p){ const g0=GN[p.g], g={a:g0.a,h:g0.h,f:g0.f.slice()}; g.f[g.f.length-1]+=p.add; return Object.assign({valid:true,g:g},gnStat(g)); } },
  views:{ macro(c,W,H,st,p,d){ const g=d.g, mx=Math.max(...g.f), F=K.frame(c,W,H,{x0:g.a-g.h*0.3,x1:g.a+g.h*(g.f.length+0.3),y0:0,y1:mx*1.2},{m:34,grid:false,xl:'',yl:'n'});
      g.f.forEach((v,i)=>{ c.fillStyle=K.col(1); c.globalAlpha=0.35; c.fillRect(F.X(g.a+i*g.h),F.Y(v),F.X(g.a+(i+1)*g.h)-F.X(g.a+i*g.h),F.Y(0)-F.Y(v)); c.globalAlpha=1; c.strokeStyle=K.col(1); c.strokeRect(F.X(g.a+i*g.h),F.Y(v),F.X(g.a+(i+1)*g.h)-F.X(g.a+i*g.h),F.Y(0)-F.Y(v)); K.txt(c,String(v),F.X(g.a+(i+0.5)*g.h),F.Y(v)-8,{a:'center',s:10}); });
      [['x̄',d.mean,K.col(2)],['Me',d.me,K.col(3)],['Mo',d.mo,K.col(5)]].forEach((q,i)=>{ K.seg(c,F.X(q[1]),F.Y(0),F.X(q[1]),F.Y(mx*1.12),q[2],2,[5,3]); K.txt(c,q[0],F.X(q[1])+3,F.Y(mx*1.15)+i*12,{s:11,w:700,c:q[2]}); }); },
    secondName:'Bảng tần số ghép nhóm',
    second(c,W,H,st,p,d){ const g=d.g; let cf=0; K.txt(c,T('Nhóm'),14,18,{s:11,w:700}); K.txt(c,T('Tần số'),W*0.45,18,{s:11,w:700}); K.txt(c,T('Tần số tích lũy'),W*0.7,18,{s:11,w:700});
      g.f.forEach((v,i)=>{ cf+=v; const y=40+i*20; K.txt(c,'['+vn(g.a+i*g.h,0)+'; '+vn(g.a+(i+1)*g.h,0)+')',14,y,{s:11}); K.txt(c,String(v),W*0.45,y,{s:11}); K.txt(c,String(cf),W*0.7,y,{s:11}); }); } },
  card:(p,d,lv,ctx)=>K.card(['x̄ = Σ nᵢcᵢ / n ('+esc(T('cᵢ là giá trị đại diện – trung điểm nhóm'))+')','Me = uₘ + (n/2 − C) / nₘ · h','Mo = uₘ + (nₘ − nₘ₋₁) / ((nₘ − nₘ₋₁) + (nₘ − nₘ₊₁)) · h']),
  explain(st,p,d,lv,ctx){ return [{t:T('Số trung bình {m}, trung vị {e}, mốt {o} chỉ là giá trị ước lượng vì không biết từng số liệu trong nhóm.',{m:ctx.n('mean',d.mean),e:ctx.n('me',d.me),o:ctx.n('mo',d.mo)})}].concat(p.add?[{t:T('Thêm học sinh vào nhóm cao nhất kéo số trung bình lên nhiều hơn trung vị: số trung bình chịu ảnh hưởng của giá trị lớn.')}]:[]); },
  poe:[{q:'Thêm nhiều học sinh vào nhóm cao nhất, đại lượng nào tăng nhiều hơn?',opts:[['m','Số trung bình'],['e','Trung vị'],['eq','Tăng như nhau']],ans:'m',need:2,why:'Số trung bình dùng mọi giá trị nên bị kéo mạnh về phía nhóm lớn; trung vị chỉ phụ thuộc vị trí giữa.',mis:'Trung vị và số trung bình luôn thay đổi như nhau.'}],
  limits:['Giá trị trong mỗi nhóm coi như phân bố đều','Các nhóm cùng độ dài h'] });

/* 8. Biểu đồ đoạn thẳng: nhiệt độ theo tháng */
const TEMP={hn:{l:'Hà Nội',v:[16.4,17.0,20.2,23.7,27.3,28.8,28.9,28.2,27.2,24.6,21.4,18.2]},hcm:{l:'TP Hồ Chí Minh',v:[25.8,26.7,27.9,28.9,28.3,27.5,27.1,27.1,26.8,26.7,26.4,25.7]},dl:{l:'Đà Lạt',v:[16.0,17.0,18.3,19.2,19.7,19.5,19.1,19.0,18.8,18.4,17.6,16.5]}};
const tStat=v=>{ let mx=0,mn=0,up=1; v.forEach((x,i)=>{ if(x>v[mx]) mx=i; if(x<v[mn]) mn=i; if(i&&x-v[i-1]>v[up]-v[up-1]) up=i; }); return {mx,mn,up,range:v[mx]-v[mn],avg:v.reduce((a,b)=>a+b,0)/12}; };
R({ id:'toan.tk.bieu-do-doan-thang', q:'Nhìn biểu đồ đoạn thẳng, tháng nào nóng nhất và nhiệt độ tăng nhanh nhất vào lúc nào?',
  params:[{k:'c',l:'Thành phố',opts:Object.keys(TEMP).map(k=>[k,TEMP[k].l]),def:'hn'},{k:'c2',l:'So sánh với',opts:[['none','Không so sánh']].concat(Object.keys(TEMP).map(k=>[k,TEMP[k].l])),def:'none'}],
  qty:{tmax:{l:'Nhiệt độ cao nhất',u:'°C',dec:1},tmin:{l:'Nhiệt độ thấp nhất',u:'°C',dec:1},range:{l:'Biên độ nhiệt năm',u:'°C',dec:1},avg:{l:'Nhiệt độ trung bình năm',u:'°C',dec:1},mmax:{l:'Tháng nóng nhất',dec:0},mup:{l:'Tháng tăng nhiều nhất so với tháng trước',dec:0}},
  show:['tmax','mmax','tmin','range','avg','mup'],
  model:{ init(){ return {}; }, derived(st,p){ const v=TEMP[p.c].v, s=tStat(v); return {valid:true,v:v,tmax:v[s.mx],tmin:v[s.mn],range:s.range,avg:s.avg,mmax:s.mx+1,mup:s.up+1}; } },
  views:{ macro(c,W,H,st,p,d){ const F=K.frame(c,W,H,{x0:0,x1:13,y0:10,y1:32},{m:34,xl:T('Tháng'),yl:'°C'}); const line=(v,col)=>{ c.strokeStyle=col; c.lineWidth=2.2; c.beginPath(); v.forEach((t,i)=>i?c.lineTo(F.X(i+1),F.Y(t)):c.moveTo(F.X(i+1),F.Y(t))); c.stroke(); v.forEach((t,i)=>K.dot(c,F.X(i+1),F.Y(t),3.5,col)); };
      line(d.v,K.col(2)); if(p.c2!=='none'&&p.c2!==p.c) line(TEMP[p.c2].v,K.col(1)); K.txt(c,TEMP[p.c].l,W-120,20,{s:11,w:700,c:K.col(2)}); if(p.c2!=='none'&&p.c2!==p.c) K.txt(c,TEMP[p.c2].l,W-120,36,{s:11,w:700,c:K.col(1)}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Mỗi điểm là một cặp (tháng; nhiệt độ); nối liên tiếp các điểm bằng đoạn thẳng.')),esc(T('Đoạn dốc lên nhiều nhất cho biết nhiệt độ tăng nhanh nhất.'))]),
  explain(st,p,d,lv,ctx){ return [{t:T('{c}: nóng nhất tháng {m} ({t}), lạnh nhất {n}; biên độ nhiệt năm {r}.',{c:TEMP[p.c].l,m:d.mmax,t:ctx.f('tmax',d.tmax),n:ctx.f('tmin',d.tmin),r:ctx.f('range',d.range)})},{t:T('Đoạn thẳng dốc nhất kết thúc ở tháng {u}: nhiệt độ tăng nhiều nhất so với tháng trước.',{u:d.mup})}].concat(p.c2!=='none'&&p.c2!==p.c?(()=>{ const v2=TEMP[p.c2].v, s2=tStat(v2); return [{t:T('{c}: nóng nhất tháng {m} ({t}), lạnh nhất {n}; biên độ nhiệt năm {r}.',{c:TEMP[p.c2].l,m:s2.mx+1,t:ctx.f('tmax',v2[s2.mx]),n:ctx.f('tmin',v2[s2.mn]),r:ctx.f('range',s2.range)})},{t:s2.range<d.range?T('{c2} có biên độ nhiệt năm nhỏ hơn {c}: đường biểu diễn phẳng hơn, nhiệt độ ít thay đổi giữa các tháng.',{c:TEMP[p.c].l,c2:TEMP[p.c2].l}):T('{c2} có biên độ nhiệt năm lớn hơn {c}: đường biểu diễn lên xuống rõ hơn.',{c:TEMP[p.c].l,c2:TEMP[p.c2].l})}]; })():[]); },
  poe:[{q:'Thành phố nào có biên độ nhiệt năm lớn nhất?',opts:[['hn','Hà Nội'],['hcm','TP Hồ Chí Minh'],['dl','Đà Lạt']],ans:'hn',need:1,why:'Hà Nội có mùa đông lạnh: chênh lệch giữa tháng nóng nhất và lạnh nhất khoảng 12,5 °C.',mis:'Thành phố nóng nhất có biên độ nhiệt lớn nhất: TP Hồ Chí Minh nóng quanh năm nên biên độ nhỏ.'}],
  limits:['Số liệu là nhiệt độ trung bình tháng, làm tròn đến 0,1 °C (giá trị tham khảo nhiều năm)'] });

/* 9. Phát hiện giá trị ngoại lệ (số liệu tự nhập) */
const parseNums=s=>String(s).split(/[;\s]+/).map(x=>x.replace(',','.').replace('−','-')).filter(x=>x!=='').map(Number);
R({ id:'toan.tk.ngoai-le', q:'Một giá trị “khác thường” trong mẫu số liệu có phải là giá trị ngoại lệ không?',
  params:[{k:'s',l:'Mẫu số liệu (ngăn bằng dấu chấm phẩy hoặc dấu cách)',text:true,def:'12; 15; 14; 13; 16; 15; 14; 13; 15; 35',hint:'Ví dụ: 12; 15; 14; 13; 16; 15; 35'}],
  qty:{n:{l:'Cỡ mẫu n',dec:0},q1:{l:'Q₁',dec:2},q3:{l:'Q₃',dec:2},iqr:{l:'Khoảng tứ phân vị',dec:2},lo:{l:'Cận dưới Q₁ − 1,5ΔQ',dec:2},hi:{l:'Cận trên Q₃ + 1,5ΔQ',dec:2},no:{l:'Số giá trị ngoại lệ',dec:0}},
  show:['n','q1','q3','iqr','lo','hi','no'],
  model:{ init(){ return {}; }, derived(st,p){ const a=parseNums(p.s); if(a.some(x=>!isFinite(x))) return {valid:false,why:'Có giá trị không phải là số. Hãy nhập các số ngăn bằng dấu chấm phẩy.'}; if(a.length<4) return {valid:false,why:'Cần ít nhất 4 số liệu.'};
    const q=quart(a), iqr=q.q3-q.q1, lo=q.q1-1.5*iqr, hi=q.q3+1.5*iqr, out=a.filter(x=>x<lo||x>hi); return {valid:true,a:a,q:q,n:a.length,q1:q.q1,q3:q.q3,iqr:iqr,lo:lo,hi:hi,out:out,no:out.length}; } },
  views:{ macro(c,W,H,st,p,d){ if(!d.valid) return; const lo=Math.min(d.q.min,d.lo), hi=Math.max(d.q.max,d.hi), pad=(hi-lo)*0.08||1; const inn=d.a.filter(x=>x>=d.lo&&x<=d.hi);
      boxDraw(c,W,H*0.6,[{l:'',q:{min:Math.min(...inn),q1:d.q1,me:d.q.me,q3:d.q3,max:Math.max(...inn)},out:d.out}],lo-pad,hi+pad);
      const m=40, X=v=>m+(v-lo+pad)/(hi-lo+2*pad)*(W-2*m); [['Q₁ − 1,5ΔQ',d.lo],['Q₃ + 1,5ΔQ',d.hi]].forEach(q=>{ K.seg(c,X(q[1]),20,X(q[1]),H*0.6-30,K.col(2),1.5,[5,4]); K.txt(c,q[0],X(q[1]),H*0.6+4,{a:'center',s:10,c:K.col(2)}); });
      d.a.forEach((v,i)=>K.dot(c,X(v),H*0.78+(i%3)*10,4,(v<d.lo||v>d.hi)?K.col(2):K.col(1))); K.txt(c,T('Từng giá trị (đỏ: ngoại lệ)'),12,H-12,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card(['Δ<sub>Q</sub> = Q₃ − Q₁',esc(T('x là giá trị ngoại lệ nếu'))+' x < Q₁ − 1,5Δ<sub>Q</sub> '+esc(T('hoặc'))+' x > Q₃ + 1,5Δ<sub>Q</sub>']),
  explain(st,p,d,lv,ctx){ return [{t:d.no?T('Giá trị ngoại lệ: {v}. Nên kiểm tra lại xem có ghi nhầm không trước khi loại bỏ.',{v:d.out.map(x=>vn(x,2).replace(/,00$/,'')).join('; ')}):T('Không có giá trị nào nằm ngoài khoảng [{a}; {b}] nên mẫu không có giá trị ngoại lệ.',{a:ctx.n('lo',d.lo),b:ctx.n('hi',d.hi)})}]; },
  poe:[{q:'Mẫu 12; 15; 14; 13; 16; 15; 14; 13; 15; 35 có giá trị ngoại lệ không?',opts:[['y','Có, giá trị 35'],['n','Không có'],['y2','Có, giá trị 12']],ans:'y',need:1,why:'Q₁ = 13, Q₃ = 15, cận trên 15 + 1,5 · 2 = 18 < 35.',mis:'Giá trị lớn nhất luôn là ngoại lệ: chỉ khi nó vượt quá Q₃ + 1,5ΔQ.'}],
  limits:['Quy tắc 1,5 lần khoảng tứ phân vị theo SGK Toán 10','Tứ phân vị tính theo cách của SGK Toán 10'] });

/* 10. Số liệu định tính: biểu đồ quạt tròn */
R({ id:'toan.tk.quat-tron', q:'Biểu đồ quạt tròn biểu diễn tỉ lệ các phần như thế nào?',
  params:[{k:'a',l:'Bóng đá',min:0,max:40,step:1,def:18,dec:0},{k:'b',l:'Cầu lông',min:0,max:40,step:1,def:10,dec:0},{k:'c',l:'Bơi lội',min:0,max:40,step:1,def:8,dec:0},{k:'e',l:'Cờ vua',min:0,max:40,step:1,def:4,dec:0}],
  qty:{n:{l:'Tổng số học sinh',dec:0},pa:{l:'Tỉ lệ Bóng đá',u:'%',dec:1},ga:{l:'Góc ở tâm Bóng đá',u:'°',dec:1},pb:{l:'Tỉ lệ Cầu lông',u:'%',dec:1},pc:{l:'Tỉ lệ Bơi lội',u:'%',dec:1},pe:{l:'Tỉ lệ Cờ vua',u:'%',dec:1}},
  show:['n','pa','ga','pb','pc','pe'],
  model:{ init(){ return {}; }, derived(st,p){ const v=[p.a,p.b,p.c,p.e], n=v.reduce((x,y)=>x+y,0); if(!n) return {valid:false,why:'Cần ít nhất một học sinh.'}; return {valid:true,v:v,n:n,pa:p.a/n*100,pb:p.b/n*100,pc:p.c/n*100,pe:p.e/n*100,ga:p.a/n*360}; } },
  views:{ macro(c,W,H,st,p,d){ if(!d.valid) return; const L=['Bóng đá','Cầu lông','Bơi lội','Cờ vua'], cx=Math.min(W*0.38,W-130-Math.min(W*0.3,H/2-20)), cy=H/2, r=Math.min(W*0.32,H/2-20); let s=-PI/2;
      d.v.forEach((v,i)=>{ const a=v/d.n*2*PI; c.fillStyle=K.col(i+1); c.beginPath(); c.moveTo(cx,cy); c.arc(cx,cy,r,s,s+a); c.closePath(); c.fill(); c.strokeStyle=css('--surface'); c.lineWidth=2; c.stroke(); if(v){ const m=s+a/2; K.txt(c,vn(v/d.n*100,1)+' %',cx+r*0.62*cos(m),cy+r*0.62*sin(m),{a:'center',s:11,w:700,c:'#fff'}); } s+=a; });
      const lx=Math.min(cx+r+18,W-110); L.forEach((l,i)=>{ c.fillStyle=K.col(i+1); c.fillRect(lx,30+i*22,12,12); K.txt(c,T(l)+' ('+d.v[i]+')',lx+18,36+i*22,{s:11}); }); },
    secondName:'Biểu đồ cột',
    second(c,W,H,st,p,d){ if(!d.valid) return; K.bars(c,W,H,d.v,['Bóng đá','Cầu lông','Bơi lội','Cờ vua'].map(x=>T(x)),{cols:[1,2,3,4].map(i=>K.col(i)),title:T('Số học sinh chọn mỗi môn'),fmt:v=>String(v)}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Tỉ lệ phần trăm'))+' = '+esc(T('số lượng'))+' / n · 100 %',esc(T('Góc ở tâm'))+' = '+esc(T('tỉ lệ'))+' · 360°']),
  explain(st,p,d,lv,ctx){ return [{t:T('Bóng đá chiếm {p}, ứng với hình quạt có góc ở tâm {g}. Tổng các tỉ lệ luôn bằng 100 %, tổng các góc bằng 360°.',{p:ctx.f('pa',d.pa),g:ctx.f('ga',d.ga)})}]; },
  poe:[{q:'Tăng số học sinh chọn Bóng đá thì góc của hình quạt Cầu lông thay đổi thế nào?',opts:[['up','Tăng'],['dn','Giảm'],['same','Không đổi']],ans:'dn',need:2,why:'Tổng số học sinh tăng nên tỉ lệ (và góc) của Cầu lông giảm dù số học sinh Cầu lông không đổi.',mis:'Số học sinh Cầu lông không đổi nên hình quạt không đổi: hình quạt biểu diễn tỉ lệ, không phải số lượng.'}],
  limits:['Mỗi học sinh chỉ chọn một môn'] });

/* ---------- Hình học, đo lường ---------- */
/* 11. Khối lăng trụ, chóp và hình khai triển */
const S3=sqrt(3);
function solidM(p){ const a=p.a, b=p.b, h=p.h; let Sd, V, Sxq, d=null;
  if(p.t==='hhcn'){ Sd=a*b; V=a*b*h; Sxq=2*(a+b)*h; }
  else if(p.t==='lt3'){ Sd=S3/4*a*a; V=Sd*h; Sxq=3*a*h; }
  else if(p.t==='chop4'){ Sd=a*a; d=sqrt(h*h+a*a/4); V=Sd*h/3; Sxq=2*a*d; }
  else { Sd=S3/4*a*a; const r=a/(2*S3); d=sqrt(h*h+r*r); V=Sd*h/3; Sxq=1.5*a*d; }
  return {Sd,V,Sxq,Stp:Sxq+(p.t.startsWith('chop')?Sd:2*Sd),d}; }
function solidV(p){ const a=p.a, b=p.b, h=p.h; if(p.t==='hhcn') return {v:[[0,0,0],[a,0,0],[a,b,0],[0,b,0],[0,0,h],[a,0,h],[a,b,h],[0,b,h]],e:[[0,1],[1,2],[2,3,1],[3,0,1],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7,1]]};
  if(p.t==='lt3') return {v:[[0,0,0],[a,0,0],[a/2,a*S3/2,0],[0,0,h],[a,0,h],[a/2,a*S3/2,h]],e:[[0,1],[1,2,1],[2,0,1],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5,1]]};
  if(p.t==='chop4') return {v:[[0,0,0],[a,0,0],[a,a,0],[0,a,0],[a/2,a/2,h]],e:[[0,1],[1,2],[2,3,1],[3,0,1],[0,4],[1,4],[2,4],[3,4,1]]};
  return {v:[[0,0,0],[a,0,0],[a/2,a*S3/2,0],[a/2,a*S3/6,h]],e:[[0,1],[1,2,1],[2,0,1],[0,3],[1,3],[2,3]]}; }
const SNAME={hhcn:'Hình hộp chữ nhật',lt3:'Lăng trụ tam giác đều',chop4:'Chóp tứ giác đều',chop3:'Chóp tam giác đều'};
R({ id:'toan.hh.lang-tru-chop', q:'Thể tích hình chóp bằng bao nhiêu phần thể tích hình lăng trụ cùng đáy, cùng chiều cao?',
  params:[{k:'t',l:'Hình',opts:Object.keys(SNAME).map(k=>[k,SNAME[k]]),def:'chop4'},{k:'a',l:'Cạnh đáy a',u:'cm',min:2,max:10,step:0.5,def:6,dec:1},{k:'b',l:'Cạnh đáy thứ hai b (hình hộp)',u:'cm',min:2,max:10,step:0.5,def:4,dec:1,hide:p=>p.t!=='hhcn'},{k:'h',l:'Chiều cao h',u:'cm',min:2,max:12,step:0.5,def:4,dec:1}],
  qty:{Sd:{l:'Diện tích đáy',u:'cm²',dec:2},V:{l:'Thể tích',u:'cm³',dec:2},Sxq:{l:'Diện tích xung quanh',u:'cm²',dec:2},Stp:{l:'Diện tích toàn phần',u:'cm²',dec:2},d:{l:'Trung đoạn',u:'cm',dec:2}},
  show:['Sd','V','Sxq','Stp'], rec:{cols:['a','h','V','Sxq']},
  model:{ init(){ return {}; }, derived(st,p){ return Object.assign({valid:true},solidM(p)); } },
  views:{ macro(c,W,H,st,p){ const g=solidV(p), mx=Math.max(p.a,p.b,p.h), s=Math.min(W,H)/(mx*1.9), P=q=>[W/2-mx*s*0.55+(q[0]+q[1]*0.5)*s, H-30-(q[2]+q[1]*0.4)*s];
      g.e.forEach(e=>{ const A=P(g.v[e[0]]), Bq=P(g.v[e[1]]); K.seg(c,A[0],A[1],Bq[0],Bq[1],e[2]?K.mut():K.ink(),e[2]?1.2:2,e[2]?[5,4]:[]); }); g.v.forEach(q=>{ const A=P(q); K.dot(c,A[0],A[1],2.5,K.ink()); }); K.txt(c,T(SNAME[p.t]),12,16,{s:12,w:700}); },
    secondName:'Hình khai triển',
    second(c,W,H,st,p,d){ const a=p.a, b=p.b, h=p.h, poly=(pts,col)=>{ c.beginPath(); pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])); c.closePath(); c.fillStyle=col; c.globalAlpha=0.25; c.fill(); c.globalAlpha=1; c.strokeStyle=K.ink(); c.lineWidth=1.3; c.stroke(); };
      let ext; if(p.t==='hhcn') ext=[2*(a+b),b*2+h]; else if(p.t==='lt3') ext=[3*a,h+a*S3]; else if(p.t==='chop4') ext=[a+2*d.d,a+2*d.d]; else ext=[a*3,a*S3/2+2*d.d];
      const s=Math.min((W-30)/ext[0],(H-30)/ext[1]), ox=(W-ext[0]*s)/2, oy=(H-ext[1]*s)/2, Q=(x,y)=>[ox+x*s,oy+y*s];
      if(p.t==='hhcn'){ let x=0; [a,b,a,b].forEach((w,i)=>{ poly([Q(x,b),Q(x+w,b),Q(x+w,b+h),Q(x,b+h)],K.col(1)); x+=w; }); poly([Q(0,0),Q(a,0),Q(a,b),Q(0,b)],K.col(3)); poly([Q(0,b+h),Q(a,b+h),Q(a,2*b+h),Q(0,2*b+h)],K.col(3)); }
      else if(p.t==='lt3'){ const t=a*S3/2; for(let i=0;i<3;i++) poly([Q(i*a,t/2),Q(i*a+a,t/2),Q(i*a+a,t/2+h),Q(i*a,t/2+h)],K.col(1)); poly([Q(0,t/2),Q(a,t/2),Q(a/2,t/2-t/2)],K.col(3)); poly([Q(0,t/2+h),Q(a,t/2+h),Q(a/2,t/2+h+t/2)],K.col(3)); }
      else if(p.t==='chop4'){ const D=d.d, o=D; poly([Q(o,o),Q(o+a,o),Q(o+a,o+a),Q(o,o+a)],K.col(3)); poly([Q(o,o),Q(o+a,o),Q(o+a/2,0)],K.col(1)); poly([Q(o+a,o),Q(o+a,o+a),Q(o+a+D,o+a/2)],K.col(1)); poly([Q(o,o+a),Q(o+a,o+a),Q(o+a/2,o+a+D)],K.col(1)); poly([Q(o,o),Q(o,o+a),Q(0,o+a/2)],K.col(1)); }
      else { const D=d.d, y0=D; poly([Q(a,y0),Q(2*a,y0),Q(1.5*a,y0+a*S3/2)],K.col(3)); poly([Q(a,y0),Q(2*a,y0),Q(1.5*a,y0-D)],K.col(1)); const L=(A,Bq)=>{ const mx=(A[0]+Bq[0])/2, my=(A[1]+Bq[1])/2, dx=Bq[0]-A[0], dy=Bq[1]-A[1], l=Math.hypot(dx,dy); return [mx+dy/l*D,my-dx/l*D]; }; [[[2*a,y0],[1.5*a,y0+a*S3/2]],[[1.5*a,y0+a*S3/2],[a,y0]]].forEach(e=>{ poly([Q(e[0][0],e[0][1]),Q(e[1][0],e[1][1]),Q.apply(null,L(e[0],e[1]))],K.col(1)); }); } } },
  card:(p,d,lv,ctx)=>K.card(p.t.startsWith('chop')?['V = ⅓ · S<sub>'+esc(T('đáy'))+'</sub> · h = '+ctx.f('V',d.V),'S<sub>xq</sub> = ½ · '+esc(T('chu vi đáy'))+' · '+esc(T('trung đoạn'))+' = '+ctx.f('Sxq',d.Sxq)]:['V = S<sub>'+esc(T('đáy'))+'</sub> · h = '+ctx.f('V',d.V),'S<sub>xq</sub> = '+esc(T('chu vi đáy'))+' · h = '+ctx.f('Sxq',d.Sxq)]),
  explain(st,p,d,lv,ctx){ const L=[{t:T('Diện tích toàn phần bằng tổng diện tích các mặt trên hình khai triển: {s}.',{s:ctx.f('Stp',d.Stp)})}]; if(p.t.startsWith('chop')){ const pr=d.Sd*p.h; L.push({t:T('Lăng trụ cùng đáy, cùng chiều cao có thể tích {v}; hình chóp chỉ bằng một phần ba.',{v:ctx.f('V',pr)})}); } return L; },
  poe:[{q:'Thể tích hình chóp tứ giác đều so với hình hộp cùng đáy, cùng chiều cao?',opts:[['12','Bằng một nửa'],['13','Bằng một phần ba'],['eq','Bằng nhau']],ans:'13',need:1,why:'V<sub>chóp</sub> = ⅓ S<sub>đáy</sub> h; hình hộp V = S<sub>đáy</sub> h.'.replace(/<[^>]+>/g,''),mis:'Hình chóp bằng một nửa hình hộp: thực tế cần ba hình chóp như vậy mới đầy hình hộp.'}],
  limits:['Hình đều: các cạnh đáy bằng nhau (trừ hình hộp chữ nhật)','Chân đường cao hình chóp đều trùng tâm đáy'] });

/* 12. Hình trụ, hình nón, hình cầu */
const RND={tru:'Hình trụ',non:'Hình nón',cau:'Hình cầu'};
function rndM(p){ const r=p.r, h=p.h; if(p.t==='tru') return {V:PI*r*r*h,Sxq:2*PI*r*h,Stp:2*PI*r*h+2*PI*r*r,l:null}; if(p.t==='non'){ const l=sqrt(r*r+h*h); return {V:PI*r*r*h/3,Sxq:PI*r*l,Stp:PI*r*l+PI*r*r,l:l}; } return {V:4/3*PI*r*r*r,Sxq:4*PI*r*r,Stp:4*PI*r*r,l:null}; }
R({ id:'toan.hh.tru-non-cau', q:'Hình trụ, hình nón và hình cầu cùng bán kính, chiều cao bằng đường kính thì thể tích liên hệ thế nào?',
  params:[{k:'t',l:'Hình',opts:Object.keys(RND).map(k=>[k,RND[k]]),def:'non'},{k:'r',l:'Bán kính r',u:'cm',min:1,max:8,step:0.5,def:3,dec:1},{k:'h',l:'Chiều cao h',u:'cm',min:1,max:16,step:0.5,def:6,dec:1,hide:p=>p.t==='cau'}],
  qty:{V:{l:'Thể tích',u:'cm³',dec:2},Sxq:{l:'Diện tích xung quanh (mặt cầu)',u:'cm²',dec:2},Stp:{l:'Diện tích toàn phần',u:'cm²',dec:2},l:{l:'Đường sinh',u:'cm',dec:2}},
  show:['V','Sxq','Stp'], rec:{cols:['r','h','V','Stp']},
  model:{ init(){ return {}; }, derived(st,p){ return Object.assign({valid:true},rndM(p)); } },
  views:{ macro(c,W,H,st,p){ const r=p.r, h=p.t==='cau'?2*r:p.h, s=Math.min((W-60)/(2*r),(H-50)/(h+r*0.6)), cx=W/2, by=H-24-r*0.3*s, ry=r*0.3*s, rx=r*s;
      c.strokeStyle=K.ink(); c.lineWidth=2; c.fillStyle=K.col(1); 
      if(p.t==='cau'){ const cy=by-r*s; c.globalAlpha=0.15; c.beginPath(); c.arc(cx,cy,rx,0,7); c.fill(); c.globalAlpha=1; c.beginPath(); c.arc(cx,cy,rx,0,7); c.stroke(); c.beginPath(); c.ellipse(cx,cy,rx,ry,0,0,PI); c.stroke(); c.setLineDash([5,4]); c.beginPath(); c.ellipse(cx,cy,rx,ry,0,PI,2*PI); c.stroke(); c.setLineDash([]); K.seg(c,cx,cy,cx+rx,cy,K.col(2),1.5); K.txt(c,'r',cx+rx/2,cy-8,{a:'center',c:K.col(2),w:700}); return; }
      const ty=by-h*s; c.globalAlpha=0.15; c.beginPath(); if(p.t==='tru'){ c.rect(cx-rx,ty,2*rx,by-ty); } else { c.moveTo(cx,ty); c.lineTo(cx-rx,by); c.lineTo(cx+rx,by); } c.fill(); c.globalAlpha=1;
      c.beginPath(); c.ellipse(cx,by,rx,ry,0,0,PI); c.stroke(); c.setLineDash([5,4]); c.beginPath(); c.ellipse(cx,by,rx,ry,0,PI,2*PI); c.stroke(); c.setLineDash([]);
      if(p.t==='tru'){ c.beginPath(); c.ellipse(cx,ty,rx,ry,0,0,2*PI); c.stroke(); K.seg(c,cx-rx,ty,cx-rx,by,K.ink(),2); K.seg(c,cx+rx,ty,cx+rx,by,K.ink(),2); } else { K.seg(c,cx,ty,cx-rx,by,K.ink(),2); K.seg(c,cx,ty,cx+rx,by,K.ink(),2); }
      K.seg(c,cx,by,cx+rx,by,K.col(2),1.5,[4,3]); K.txt(c,'r',cx+rx/2,by-8,{a:'center',c:K.col(2),w:700}); K.seg(c,cx,ty,cx,by,K.col(3),1.5,[4,3]); K.txt(c,'h',cx+6,(ty+by)/2,{c:K.col(3),w:700}); },
    secondName:'So sánh thể tích (h = 2r)',
    second(c,W,H,st,p){ const r=p.r, v=[PI*r*r*2*r/3,4/3*PI*r*r*r,PI*r*r*2*r]; K.bars(c,W,H,v,[T('Nón'),T('Cầu'),T('Trụ')],{cols:[K.col(1),K.col(3),K.col(5)],title:T('Cùng bán kính r, chiều cao 2r: tỉ lệ 1 : 2 : 3'),fmt:x=>vn(x,1)}); } },
  card:(p,d,lv,ctx)=>K.card(p.t==='tru'?['V = πr²h','S<sub>xq</sub> = 2πrh','S<sub>tp</sub> = 2πrh + 2πr²']:p.t==='non'?['V = ⅓πr²h','l = √(r² + h²) = '+ctx.f('l',d.l),'S<sub>xq</sub> = πrl']:['V = 4/3 · πr³','S = 4πr²']),
  explain(st,p,d,lv,ctx){ return [{t:T('Với cùng bán kính r và chiều cao bằng 2r, thể tích hình nón, hình cầu, hình trụ tỉ lệ 1 : 2 : 3 (phát hiện của Archimedes).')},{t:T('Tăng bán kính gấp đôi thì thể tích tăng {k} lần vì r có mặt ở bậc hai (trụ, nón) hoặc bậc ba (cầu).',{k:p.t==='cau'?8:4})}]; },
  poe:[{q:'Hình cầu bán kính r và hình trụ bán kính r, cao 2r: thể tích cầu bằng bao nhiêu phần thể tích trụ?',opts:[['12','1/2'],['23','2/3'],['34','3/4']],ans:'23',need:1,why:'4/3 πr³ : 2πr³ = 2/3.',mis:'Hình cầu “vừa khít” hình trụ nên thể tích gần bằng nhau.'}],
  limits:['Hình trụ, hình nón tròn xoay đứng','Kích thước tính theo cm'] });

/* 13. Đo chiều cao cây bằng giác kế */
R({ id:'toan.hh.giac-ke-cay', q:'Không trèo lên cây, làm sao đo được chiều cao của cây?',
  params:[{k:'d',l:'Khoảng cách từ chỗ đứng tới gốc cây',u:'m',min:3,max:30,step:0.5,def:10,dec:1},{k:'a',l:'Góc nâng đọc trên giác kế',u:'°',min:10,max:70,step:1,def:35,dec:0},{k:'h0',l:'Chiều cao từ mắt tới mặt đất',u:'m',min:1.2,max:1.8,step:0.05,def:1.5,dec:2}],
  qty:{Hc:{l:'Phần cây trên tầm mắt d·tan α',u:'m',dec:2},H:{l:'Chiều cao cây',u:'m',dec:2}}, show:['Hc','H'], rec:{cols:['d','a','H']},
  model:{ init(){ return {}; }, derived(st,p){ const Hc=p.d*tan(p.a*D2R); return {valid:true,Hc:Hc,H:Hc+p.h0}; } },
  views:{ macro(c,W,H,st,p,d){ const s=Math.min((W-70)/(p.d+3),(H-50)/(d.H+1)), g=H-24, X=x=>40+x*s, Y=y=>g-y*s, tx=X(p.d);
      K.seg(c,10,g,W-10,g,K.ink(),1.5); c.fillStyle='#8B5A2B'; c.fillRect(tx-5,Y(d.H*0.75),10,g-Y(d.H*0.75)); c.fillStyle='#2F9E44'; c.beginPath(); c.arc(tx,Y(d.H*0.78),Math.min(60,d.H*0.28*s),0,7); c.fill(); K.dot(c,tx,Y(d.H),3,K.col(2));
      K.seg(c,X(0),g,X(0),Y(p.h0),K.ink(),3); K.dot(c,X(0),Y(p.h0)-4,6,K.ink()); K.seg(c,X(0),Y(p.h0),tx,Y(p.h0),K.mut(),1.2,[5,4]); K.seg(c,X(0),Y(p.h0),tx,Y(d.H),K.col(2),1.8);
      c.strokeStyle=K.col(2); c.beginPath(); c.arc(X(0),Y(p.h0),34,-p.a*D2R,0); c.stroke(); K.txt(c,'α = '+p.a+'°',X(0)+40,Y(p.h0)-12,{s:11,c:K.col(2),w:700});
      K.txt(c,'d = '+vn(p.d,1)+' m',(X(0)+tx)/2,g+12,{a:'center',s:11}); K.txt(c,'H = '+vn(d.H,2)+' m',tx+12,Y(d.H/2),{s:12,w:700}); } },
  card:(p,d,lv,ctx)=>K.card(['tan α = H′ / d ⇒ H′ = d · tan α = '+ctx.f('Hc',d.Hc),'H = H′ + h₀ = '+ctx.f('H',d.H)]),
  explain(st,p,d,lv,ctx){ return [{t:T('Tam giác vuông tạo bởi tầm mắt, ngọn cây và thân cây cho tan α = H′ / d; cộng thêm chiều cao tầm mắt h₀ để được chiều cao cây.')},{t:T('Nếu quên cộng h₀ thì kết quả thiếu {h}.',{h:vn(p.h0,2)+' m'})}]; },
  poe:[{q:'Đứng xa gấp đôi thì góc nâng đọc được thay đổi thế nào?',opts:[['half','Giảm đúng một nửa'],['less','Giảm, nhưng không đúng một nửa'],['same','Không đổi']],ans:'less',need:2,why:'tan α tỉ lệ nghịch với d, nhưng góc α không tỉ lệ với tan α.',mis:'Góc tỉ lệ nghịch với khoảng cách.'}],
  limits:['Mặt đất nằm ngang, cây mọc thẳng đứng','Bỏ qua sai số đọc góc của giác kế'] });

/* 14. Đo chiều cao tòa nhà bên kia sông */
function toaM(p){ const ta=tan(p.al*D2R), tb=tan(p.be*D2R); if(p.be<=p.al) return null; const x=p.a*ta/(tb-ta); return {x:x,Hc:x*tb,H:x*tb+p.h0}; }
R({ id:'toan.hh.giac-ke-toa-nha', q:'Tòa nhà ở bên kia sông, không đến được chân tòa nhà thì đo chiều cao bằng cách nào?',
  params:[{k:'a',l:'Khoảng cách AB giữa hai chỗ đứng',u:'m',min:10,max:100,step:1,def:40,dec:0},{k:'al',l:'Góc nâng tại A (xa hơn)',u:'°',min:10,max:60,step:1,def:30,dec:0},{k:'be',l:'Góc nâng tại B (gần hơn)',u:'°',min:15,max:80,step:1,def:45,dec:0},{k:'h0',l:'Chiều cao giác kế',u:'m',min:1,max:1.8,step:0.05,def:1.5,dec:2}],
  why:'Góc tại B phải lớn hơn góc tại A.',
  qty:{x:{l:'Khoảng cách từ B tới tòa nhà',u:'m',dec:2},H:{l:'Chiều cao tòa nhà',u:'m',dec:2}}, show:['x','H'], rec:{cols:['a','al','be','H']},
  model:{ init(){ return {}; }, derived(st,p){ const m=toaM(p); return m?Object.assign({valid:true},m):{valid:false,why:'Góc nâng tại B (gần hơn) phải lớn hơn góc nâng tại A.'}; } },
  views:{ macro(c,W,H,st,p,d){ if(!d.valid) return; const tot=p.a+d.x, s=Math.min((W-50)/(tot*1.1),(H-50)/(d.H*1.15)), g=H-24, X=x=>20+x*s, Y=y=>g-y*s, bx=X(tot);
      K.seg(c,10,g,W-10,g,K.ink(),1.5); c.fillStyle='rgba(30,120,220,.18)'; c.fillRect(X(p.a+d.x*0.25),g-4,(d.x*0.6)*s,8); K.txt(c,T('Sông'),X(p.a+d.x*0.55),g+12,{a:'center',s:10,c:K.col(1)});
      c.fillStyle=K.panel(); c.fillRect(bx,Y(d.H),Math.min(50,W-bx-8),g-Y(d.H)); c.strokeStyle=K.ink(); c.strokeRect(bx,Y(d.H),Math.min(50,W-bx-8),g-Y(d.H));
      [[0,'A',p.al,K.col(2)],[p.a,'B',p.be,K.col(3)]].forEach(q=>{ const px=X(q[0]), py=Y(p.h0); K.seg(c,px,g,px,py,K.ink(),2); K.seg(c,px,py,bx,Y(d.H),q[3],1.6); c.strokeStyle=q[3]; c.beginPath(); c.arc(px,py,26,-q[2]*D2R,0); c.stroke(); K.txt(c,q[1]+' ('+q[2]+'°)',px,g+12,{a:'center',s:11,w:700,c:q[3]}); });
      K.seg(c,X(0),Y(p.h0),bx,Y(p.h0),K.mut(),1,[4,4]); K.txt(c,'H = '+vn(d.H,1)+' m',bx-6,Y(d.H)-10,{a:'right',s:12,w:700}); } },
  card:(p,d,lv,ctx)=>K.card(['H′ = x · tan β = (a + x) · tan α','x = a · tan α / (tan β − tan α)','H = H′ + h₀']),
  explain(st,p,d,lv,ctx){ return [{t:T('Hai tam giác vuông chung cạnh H′ cho hai phương trình; khử H′ tìm được khoảng cách x = {x} rồi H = {H}.',{x:ctx.f('x',d.x),H:ctx.f('H',d.H)})},{t:T('Hai góc càng gần nhau thì hiệu tan β − tan α càng nhỏ, một sai số nhỏ khi đọc góc làm kết quả sai nhiều.')}]; },
  poe:[{q:'Nếu chỉ đo một góc tại B thì có tính được chiều cao không?',opts:[['n','Không, vì chưa biết khoảng cách tới tòa nhà'],['y','Có, chỉ cần góc']],ans:'n',need:1,why:'Một góc chỉ cho tỉ số H′ / x; cần đo thêm ở điểm thứ hai để tìm x.',mis:'Chỉ cần góc là đủ.'}],
  limits:['A, B và chân tòa nhà thẳng hàng trên mặt đất nằm ngang','Bỏ qua sai số đo góc, đo khoảng cách'] });

/* 15. Giải tam giác */
function triM(p){ const A=p.A*D2R, a=sqrt(p.b*p.b+p.c*p.c-2*p.b*p.c*cos(A)), B=Math.acos(Math.max(-1,Math.min(1,(a*a+p.c*p.c-p.b*p.b)/(2*a*p.c))))/D2R; return {a:a,B:B,C:180-p.A-B,S:0.5*p.b*p.c*sin(A),Rc:a/(2*sin(A))}; }
R({ id:'toan.hh.giai-tam-giac', q:'Biết hai cạnh và góc xen giữa, tính được những yếu tố nào còn lại của tam giác?',
  params:[{k:'b',l:'Cạnh b = CA',u:'cm',min:2,max:12,step:0.5,def:6,dec:1},{k:'c',l:'Cạnh c = AB',u:'cm',min:2,max:12,step:0.5,def:8,dec:1},{k:'A',l:'Góc A',u:'°',min:10,max:170,step:1,def:60,dec:0}],
  qty:{a:{l:'Cạnh a = BC',u:'cm',dec:2},B:{l:'Góc B',u:'°',dec:1},C:{l:'Góc C',u:'°',dec:1},S:{l:'Diện tích',u:'cm²',dec:2},Rc:{l:'Bán kính đường tròn ngoại tiếp',u:'cm',dec:2}},
  show:['a','B','C','S','Rc'], rec:{cols:['b','c','A','a','S']},
  model:{ init(){ return {}; }, derived(st,p){ return Object.assign({valid:true},triM(p)); } },
  views:{ macro(c,W,H,st,p,d){ const A=[0,0], Bp=[p.c,0], C=[p.b*cos(p.A*D2R),p.b*sin(p.A*D2R)], xs=[A[0],Bp[0],C[0]], ys=[0,C[1]], x0=Math.min(...xs), x1=Math.max(...xs), s=Math.min((W-80)/(x1-x0),(H-60)/Math.max(1,C[1])), P=q=>[40+(q[0]-x0)*s,H-30-q[1]*s];
      const a=P(A), b=P(Bp), cc=P(C); c.fillStyle=K.col(1); c.globalAlpha=0.12; c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]); c.lineTo(cc[0],cc[1]); c.closePath(); c.fill(); c.globalAlpha=1; c.strokeStyle=K.ink(); c.lineWidth=2; c.stroke();
      K.txt(c,'A',a[0]-12,a[1]+4,{w:700}); K.txt(c,'B',b[0]+6,b[1]+4,{w:700}); K.txt(c,'C',cc[0],cc[1]-12,{a:'center',w:700});
      K.txt(c,'c = '+vn(p.c,1),(a[0]+b[0])/2,a[1]+14,{a:'center',s:11,c:K.col(1)}); K.txt(c,'b = '+vn(p.b,1),(a[0]+cc[0])/2-30,(a[1]+cc[1])/2,{s:11,c:K.col(1)}); K.txt(c,'a = '+vn(d.a,2),(b[0]+cc[0])/2+8,(b[1]+cc[1])/2,{s:11,w:700,c:K.col(2)});
      c.strokeStyle=K.col(3); c.beginPath(); c.arc(a[0],a[1],26,-p.A*D2R,0); c.stroke(); K.txt(c,p.A+'°',a[0]+30,a[1]-12,{s:11,c:K.col(3)}); } },
  card:(p,d,lv,ctx)=>K.card(['a² = b² + c² − 2bc·cos A ⇒ a = '+ctx.f('a',d.a),'a / sin A = b / sin B = c / sin C = 2R','S = ½ · bc · sin A = '+ctx.f('S',d.S)]),
  explain(st,p,d,lv,ctx){ const L=[{t:T('Định lí côsin cho cạnh a từ hai cạnh và góc xen giữa; sau đó định lí sin (hoặc côsin) cho các góc còn lại.')}]; if(p.A===90) L.push({t:T('Khi A = 90°, cos A = 0 nên định lí côsin trở thành định lí Pythagore.')}); else if(p.A>90) L.push({t:T('A là góc tù nên cos A < 0: cạnh a dài hơn cạnh huyền của tam giác vuông cùng b, c.')}); return L; },
  poe:[{q:'Giữ b, c, tăng góc A từ 60° lên 120° thì cạnh a thay đổi thế nào?',opts:[['up','Dài ra'],['dn','Ngắn lại'],['same','Không đổi']],ans:'up',need:2,why:'a² = b² + c² − 2bc cos A; cos A giảm nên a² tăng.',mis:'Cạnh a không phụ thuộc góc A.'}],
  limits:['Đơn vị độ dài cm, góc tính bằng độ'] });

/* 16. Tổng hai vectơ, tích vô hướng */
function vecM(p){ const u=[p.u*cos(p.au*D2R),p.u*sin(p.au*D2R)], v=[p.v*cos(p.av*D2R),p.v*sin(p.av*D2R)], s=[u[0]+v[0],u[1]+v[1]], dot=u[0]*v[0]+u[1]*v[1]; let ang=abs(p.av-p.au)%360; if(ang>180) ang=360-ang; return {u,v,s,sum:Math.hypot(s[0],s[1]),dot:dot,ang:ang}; }
R({ id:'toan.hh.vecto', q:'Độ dài của tổng hai vectơ có bằng tổng hai độ dài không?',
  params:[{k:'u',l:'Độ dài vectơ u',min:1,max:6,step:0.5,def:4,dec:1},{k:'au',l:'Góc của u với Ox',u:'°',min:0,max:360,step:5,def:20,dec:0},{k:'v',l:'Độ dài vectơ v',min:1,max:6,step:0.5,def:3,dec:1},{k:'av',l:'Góc của v với Ox',u:'°',min:0,max:360,step:5,def:80,dec:0}],
  qty:{sum:{l:'|u + v|',dec:2},dot:{l:'Tích vô hướng u · v',dec:2},ang:{l:'Góc giữa u và v',u:'°',dec:0}}, show:['sum','dot','ang'], rec:{cols:['ang','sum','dot']},
  model:{ init(){ return {}; }, derived(st,p){ return Object.assign({valid:true},vecM(p)); } },
  views:{ macro(c,W,H,st,p,d){ const F=K.frame(c,W,H,{x0:-9,x1:9,y0:-7,y1:7},{eq:true,m:20}), O=[F.X(0),F.Y(0)];
      K.seg(c,F.X(d.u[0]),F.Y(d.u[1]),F.X(d.s[0]),F.Y(d.s[1]),K.mut(),1.2,[5,4]); K.seg(c,F.X(d.v[0]),F.Y(d.v[1]),F.X(d.s[0]),F.Y(d.s[1]),K.mut(),1.2,[5,4]);
      K.arrow(c,O[0],O[1],F.X(d.u[0]),F.Y(d.u[1]),K.col(1),2.5); K.arrow(c,O[0],O[1],F.X(d.v[0]),F.Y(d.v[1]),K.col(3),2.5); K.arrow(c,O[0],O[1],F.X(d.s[0]),F.Y(d.s[1]),K.col(2),3);
      K.txt(c,'u',F.X(d.u[0])+6,F.Y(d.u[1]),{w:700,c:K.col(1)}); K.txt(c,'v',F.X(d.v[0])+6,F.Y(d.v[1]),{w:700,c:K.col(3)}); K.txt(c,'u + v',F.X(d.s[0])+6,F.Y(d.s[1])-6,{w:700,c:K.col(2)}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Quy tắc hình bình hành'))+': u + v','|u + v|² = |u|² + |v|² + 2|u||v|cos(u, v)','u · v = |u|·|v|·cos(u, v) = '+ctx.f('dot',d.dot)]),
  explain(st,p,d,lv,ctx){ const L=[{t:T('|u + v| = {s}, còn |u| + |v| = {t}: chỉ bằng nhau khi hai vectơ cùng hướng.',{s:ctx.n('sum',d.sum),t:vn(p.u+p.v,1)})}]; if(abs(d.ang-90)<0.5) L.push({t:T('Hai vectơ vuông góc nên tích vô hướng bằng 0.')}); else L.push({t:T(d.dot>0?'Góc giữa hai vectơ nhọn nên tích vô hướng dương.':'Góc giữa hai vectơ tù nên tích vô hướng âm.')}); return L; },
  poe:[{q:'Khi nào |u + v| = |u| + |v|?',opts:[['same','Khi u, v cùng hướng'],['perp','Khi u ⊥ v'],['all','Luôn luôn']],ans:'same',need:2,why:'Theo bất đẳng thức tam giác, dấu bằng chỉ xảy ra khi hai vectơ cùng hướng.',mis:'Độ dài của tổng luôn bằng tổng độ dài.'}],
  limits:['Vectơ trong mặt phẳng tọa độ Oxy, gốc đặt tại O'] });

/* 17. Elip, hypebol, parabol */
function conM(p){ if(p.t==='elip'){ const a=Math.max(p.a,p.b), b=Math.min(p.a,p.b), c=sqrt(a*a-b*b); return {a,b,c,e:c/a,F1:[-c,0],F2:[c,0]}; } if(p.t==='hyp'){ const c=sqrt(p.a*p.a+p.b*p.b); return {a:p.a,b:p.b,c:c,e:c/p.a,F1:[-c,0],F2:[c,0]}; } return {a:null,b:null,c:p.p/2,e:1,F1:[p.p/2,0],F2:null,dx:-p.p/2}; }
function conPt(p,m,t){ if(p.t==='elip') return [m.a*cos(t),m.b*sin(t)]; if(p.t==='hyp'){ const u=Math.sin(t)*1.6; return [m.a*Math.cosh(u)*(cos(t)<0?-1:1),m.b*Math.sinh(u)]; } const y=Math.sin(t)*3*sqrt(p.p); return [y*y/(2*p.p),y]; }
R({ id:'toan.hh.conic', time:'cont', tscale:1, q:'Điểm M chạy trên elip thì tổng khoảng cách tới hai tiêu điểm có thay đổi không?',
  params:[{k:'t',l:'Đường',opts:[['elip','Elip x²/a² + y²/b² = 1'],['hyp','Hypebol x²/a² − y²/b² = 1'],['par','Parabol y² = 2px']],def:'elip'},{k:'a',l:'a',min:1,max:6,step:0.5,def:5,dec:1,hide:p=>p.t==='par'},{k:'b',l:'b',min:1,max:6,step:0.5,def:3,dec:1,hide:p=>p.t==='par'},{k:'p',l:'Tham số tiêu p',min:0.5,max:6,step:0.5,def:2,dec:1,hide:p=>p.t!=='par'}],
  qty:{c:{l:'c (tiêu cự 2c)',dec:3},e:{l:'Tâm sai e',dec:3},d1:{l:'MF₁',dec:2},d2:{l:'MF₂ (hoặc khoảng cách tới đường chuẩn)',dec:2},k:{l:'Đại lượng không đổi',dec:2}}, show:['c','e','d1','d2','k'], rec:{cols:['d1','d2','k']},
  keepState(st){ },
  model:{ init(){ return {t:0,th:0.6}; }, step(st,p,dt){ st.t+=dt; st.th+=dt*0.8; },
    derived(st,p){ if(p.t==='elip'&&p.a===p.b) return {valid:false,why:'a = b thì elip là đường tròn (c = 0). Hãy chọn a ≠ b.'}; const m=conM(p), M=conPt(p,m,st.th); const d1=Math.hypot(M[0]-m.F1[0],M[1]-m.F1[1]); let d2,k;
      if(p.t==='par'){ d2=M[0]-m.dx; k=d1-d2; } else { d2=Math.hypot(M[0]-m.F2[0],M[1]-m.F2[1]); k=p.t==='elip'?d1+d2:abs(d1-d2); } return Object.assign({valid:true,M:M,d1:d1,d2:d2,k:k},m); } },
  views:{ macro(c,W,H,st,p,d){ if(!d.valid) return; const L=p.t==='par'?Math.max(6,p.p*3):Math.max(d.a,d.b)*1.6+1, F=K.frame(c,W,H,{x0:-L,x1:L,y0:-L*0.7,y1:L*0.7},{eq:true,m:16});
      if(p.t==='elip'){ c.strokeStyle=K.acc(); c.lineWidth=2.2; c.beginPath(); for(let i=0;i<=200;i++){ const t=2*PI*i/200; i?c.lineTo(F.X(d.a*cos(t)),F.Y(d.b*sin(t))):c.moveTo(F.X(d.a),F.Y(0)); } c.stroke(); }
      if(p.t==='hyp'){ [1,-1].forEach(sg=>{ c.strokeStyle=K.acc(); c.lineWidth=2.2; c.beginPath(); for(let i=0;i<=120;i++){ const u=-2.2+4.4*i/120; const x=sg*d.a*Math.cosh(u), y=d.b*Math.sinh(u); i?c.lineTo(F.X(x),F.Y(y)):c.moveTo(F.X(x),F.Y(y)); } c.stroke(); }); K.seg(c,F.X(-L),F.Y(-L*d.b/d.a),F.X(L),F.Y(L*d.b/d.a),K.mut(),1,[4,4]); K.seg(c,F.X(-L),F.Y(L*d.b/d.a),F.X(L),F.Y(-L*d.b/d.a),K.mut(),1,[4,4]); }
      if(p.t==='par'){ c.strokeStyle=K.acc(); c.lineWidth=2.2; c.beginPath(); for(let i=0;i<=160;i++){ const y=-L*0.7+1.4*L*i/160; const x=y*y/(2*p.p); i?c.lineTo(F.X(x),F.Y(y)):c.moveTo(F.X(x),F.Y(y)); } c.stroke(); K.seg(c,F.X(d.dx),F.Y(-L),F.X(d.dx),F.Y(L),K.col(5),1.5,[6,4]); K.txt(c,'Δ',F.X(d.dx)+4,F.Y(L*0.6),{c:K.col(5),w:700}); K.seg(c,F.X(d.M[0]),F.Y(d.M[1]),F.X(d.dx),F.Y(d.M[1]),K.col(3),1.6); }
      [d.F1,d.F2].forEach((f,i)=>{ if(!f) return; K.dot(c,F.X(f[0]),F.Y(f[1]),4.5,K.col(2)); K.txt(c,'F'+(p.t==='par'?'':(i+1)),F.X(f[0])+4,F.Y(f[1])+12,{s:11,w:700,c:K.col(2)}); K.seg(c,F.X(f[0]),F.Y(f[1]),F.X(d.M[0]),F.Y(d.M[1]),i?K.col(3):K.col(2),1.6); });
      K.dot(c,F.X(d.M[0]),F.Y(d.M[1]),5.5,K.ink()); K.txt(c,'M',F.X(d.M[0])+7,F.Y(d.M[1])-8,{w:700}); } },
  card:(p,d,lv,ctx)=>K.card(p.t==='elip'?['c² = a² − b²','MF₁ + MF₂ = 2a','e = c / a < 1']:p.t==='hyp'?['c² = a² + b²','|MF₁ − MF₂| = 2a','e = c / a > 1']:['F(p/2; 0), Δ: x = −p/2','MF = d(M, Δ)','e = 1']),
  explain(st,p,d,lv,ctx){ return [{t:p.t==='elip'?T('M chạy trên elip nhưng MF₁ + MF₂ luôn bằng {k} = 2a.',{k:ctx.n('k',d.k)}):p.t==='hyp'?T('M chạy trên hypebol nhưng |MF₁ − MF₂| luôn bằng {k} = 2a.',{k:ctx.n('k',d.k)}):T('M cách đều tiêu điểm F và đường chuẩn Δ: MF = d(M, Δ) = {d}.',{d:ctx.n('d1',d.d1)})}]; },
  poe:[{q:'M chạy trên elip, tổng MF₁ + MF₂ thay đổi thế nào?',opts:[['vary','Thay đổi theo vị trí M'],['const','Luôn bằng 2a'],['max','Lớn nhất ở đỉnh trên']],ans:'const',need:3,why:'Elip là tập hợp các điểm có tổng khoảng cách tới hai tiêu điểm không đổi bằng 2a.',mis:'Tổng thay đổi vì từng khoảng cách thay đổi: một khoảng cách tăng thì khoảng cách kia giảm đúng bằng.'}],
  limits:['Đường cong ở vị trí chính tắc, tiêu điểm trên Ox'] });

/* 18. Phép quay, phép vị tự */
const TRI=[[2,1],[5,1],[3,4]];
const xf=(q,p)=>{ let x=q[0], y=q[1]; if(p.t!=='vt'){ const a=p.phi*D2R; [x,y]=[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]; } if(p.t!=='q'){ x*=p.k; y*=p.k; } return [x,y]; };
const triA=P=>abs((P[1][0]-P[0][0])*(P[2][1]-P[0][1])-(P[2][0]-P[0][0])*(P[1][1]-P[0][1]))/2;
R({ id:'toan.hh.phep-quay-vi-tu', q:'Phép quay và phép vị tự giữ nguyên hay thay đổi hình dạng, kích thước của hình?',
  params:[{k:'t',l:'Phép biến hình',opts:[['q','Phép quay tâm O'],['vt','Phép vị tự tâm O'],['qv','Quay rồi vị tự']],def:'q'},{k:'phi',l:'Góc quay φ',u:'°',min:-180,max:180,step:5,def:90,dec:0,hide:p=>p.t==='vt'},{k:'k',l:'Tỉ số vị tự k',min:-3,max:3,step:0.25,def:2,dec:2,hide:p=>p.t==='q'}],
  qty:{xa:{l:'Hoành độ A′',dec:2},ya:{l:'Tung độ A′',dec:2},lr:{l:'Tỉ số độ dài A′B′ / AB',dec:2},sr:{l:'Tỉ số diện tích',dec:2}}, show:['xa','ya','lr','sr'], rec:{cols:['phi','k','lr','sr']},
  model:{ init(){ return {}; }, derived(st,p){ if(p.t!=='q'&&p.k===0) return {valid:false,why:'Tỉ số vị tự phải khác 0.'}; const P=TRI.map(q=>xf(q,p)), lr=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])/3; return {valid:true,P:P,xa:P[0][0],ya:P[0][1],lr:lr,sr:triA(P)/triA(TRI)}; } },
  views:{ macro(c,W,H,st,p,d){ if(!d.valid) return; const all=TRI.concat(d.P), L=Math.max(6,...all.map(q=>Math.max(abs(q[0]),abs(q[1]))))*1.15, F=K.frame(c,W,H,{x0:-L,x1:L,y0:-L,y1:L},{eq:true,m:16});
      const tri=(P,col,lab)=>{ c.beginPath(); P.forEach((q,i)=>i?c.lineTo(F.X(q[0]),F.Y(q[1])):c.moveTo(F.X(q[0]),F.Y(q[1]))); c.closePath(); c.fillStyle=col; c.globalAlpha=0.18; c.fill(); c.globalAlpha=1; c.strokeStyle=col; c.lineWidth=2; c.stroke(); P.forEach((q,i)=>K.txt(c,'ABC'[i]+lab,F.X(q[0])+5,F.Y(q[1])-8,{s:11,w:700,c:col})); };
      tri(TRI,K.col(1),''); tri(d.P,K.col(2),'′'); K.seg(c,F.X(0),F.Y(0),F.X(TRI[0][0]),F.Y(TRI[0][1]),K.mut(),1,[4,4]); K.seg(c,F.X(0),F.Y(0),F.X(d.P[0][0]),F.Y(d.P[0][1]),K.mut(),1,[4,4]); } },
  card:(p,d,lv,ctx)=>K.card(['Q(O, φ): x′ = x cos φ − y sin φ; y′ = x sin φ + y cos φ','V(O, k): OM′ = k · OM','A′B′ = |k| · AB; S′ = k² · S']),
  explain(st,p,d,lv,ctx){ const L=[]; if(p.t==='q') L.push({t:T('Phép quay bảo toàn khoảng cách: tam giác ảnh bằng tam giác ban đầu.')}); else L.push({t:T('Phép vị tự tỉ số k nhân mọi độ dài với |k| = {a} và diện tích với k² = {b}; hình dạng (các góc) giữ nguyên.',{a:vn(abs(p.k),2),b:vn(p.k*p.k,2)})}); if(p.t!=='q'&&p.k<0) L.push({t:T('k âm: ảnh nằm ở phía bên kia tâm O (như quay thêm 180°).')}); return L; },
  poe:[{q:'Vị tự tỉ số k = 2 thì diện tích tam giác tăng mấy lần?',opts:[['2','2 lần'],['4','4 lần'],['8','8 lần']],ans:'4',need:2,why:'Mỗi cạnh gấp 2 nên diện tích gấp 2² = 4 lần.',mis:'Diện tích tăng đúng k lần.'}],
  limits:['Tâm biến hình là gốc tọa độ O','Tam giác ban đầu A(2; 1), B(5; 1), C(3; 4)'] });

/* ---------- Hàm số, giải tích ---------- */
/* 19. Hàm số bậc hai và parabol */
R({ id:'toan.ds.ham-bac-hai', q:'Các hệ số a, b, c ảnh hưởng thế nào đến hình dạng và vị trí của parabol?',
  params:[{k:'a',l:'Hệ số a',min:-3,max:3,step:0.25,def:1,dec:2},{k:'b',l:'Hệ số b',min:-6,max:6,step:0.5,def:-2,dec:1},{k:'c',l:'Hệ số c',min:-6,max:6,step:0.5,def:-3,dec:1}],
  qty:{xv:{l:'Hoành độ đỉnh',dec:2},yv:{l:'Tung độ đỉnh',dec:2},D:{l:'Biệt thức Δ',dec:2},x1:{l:'Nghiệm x₁',dec:3},x2:{l:'Nghiệm x₂',dec:3}}, show:['xv','yv','D','x1','x2'], rec:{cols:['a','b','c','xv','yv','D']},
  model:{ init(){ return {}; }, derived(st,p){ if(p.a===0) return {valid:false,why:'a = 0 thì hàm số không phải bậc hai (đồ thị là đường thẳng).'}; const xv=-p.b/(2*p.a), D=p.b*p.b-4*p.a*p.c, yv=-D/(4*p.a); let x1=null,x2=null; if(D>=0){ const r=sqrt(D); x1=(-p.b-r)/(2*p.a); x2=(-p.b+r)/(2*p.a); if(x1>x2) [x1,x2]=[x2,x1]; } return {valid:true,xv,yv,D,x1,x2}; } },
  views:{ macro(c,W,H,st,p,d){ if(!d.valid) return; const F=K.frame(c,W,H,{x0:-8,x1:8,y0:-8,y1:8},{m:16,xl:'x',yl:'y'}); K.seg(c,F.X(d.xv),F.Y(-8),F.X(d.xv),F.Y(8),K.mut(),1.2,[5,4]); K.plot(c,F,x=>p.a*x*x+p.b*x+p.c,-8,8,{y0:-9,y1:9});
      K.dot(c,F.X(d.xv),F.Y(d.yv),5,K.col(2)); K.txt(c,'I',F.X(d.xv)+6,F.Y(d.yv)+(p.a>0?12:-12),{w:700,c:K.col(2)}); if(d.x1!=null) [d.x1,d.x2].forEach(x=>K.dot(c,F.X(x),F.Y(0),4.5,K.col(3))); K.dot(c,F.X(0),F.Y(p.c),4,K.col(5)); } },
  card:(p,d,lv,ctx)=>K.card(['y = ax² + bx + c','I(−b/2a; −Δ/4a) = ('+ctx.n('xv',d.xv)+'; '+ctx.n('yv',d.yv)+')','Δ = b² − 4ac = '+ctx.n('D',d.D)]),
  explain(st,p,d,lv,ctx){ const L=[{t:T(p.a>0?'a > 0: parabol quay bề lõm lên trên, đỉnh là điểm thấp nhất.':'a < 0: parabol quay bề lõm xuống dưới, đỉnh là điểm cao nhất.')},{t:T('c là tung độ giao điểm với trục Oy; trục đối xứng x = {x}.',{x:ctx.n('xv',d.xv)})}];
    L.push({t:d.D>0?T('Δ > 0: parabol cắt Ox tại hai điểm.'):d.D===0?T('Δ = 0: parabol tiếp xúc với Ox tại đỉnh.'):T('Δ < 0: parabol không cắt Ox.')}); return L; },
  poe:[{q:'Giữ a, c, tăng b thì đỉnh parabol di chuyển thế nào?',opts:[['v','Chỉ lên xuống'],['h','Dịch chuyển, cả hoành độ lẫn tung độ đều đổi'],['n','Không đổi']],ans:'h',need:2,why:'x = −b/2a đổi theo b, và tung độ đỉnh cũng đổi: đỉnh chạy trên một parabol khác.',mis:'b chỉ làm parabol dịch lên xuống như c.'}],
  limits:['Khung nhìn −8 ≤ x, y ≤ 8'] });

/* 20. Hàm số mũ và lôgarit */
R({ id:'toan.ds.mu-logarit', q:'Đồ thị y = aˣ và y = logₐx liên hệ với nhau như thế nào?',
  params:[{k:'a',l:'Cơ số a',min:0.2,max:4,step:0.1,def:2,dec:1},{k:'x0',l:'Hoành độ điểm M',min:-3,max:3,step:0.1,def:1,dec:1}],
  qty:{y0:{l:'aˣ tại x₀',dec:3},l0:{l:'logₐ(aˣ⁰)',dec:3}}, show:['y0','l0'], rec:{cols:['a','x0','y0']},
  model:{ init(){ return {}; }, derived(st,p){ if(abs(p.a-1)<1e-9) return {valid:false,why:'Cơ số a phải dương và khác 1.'}; const y0=Math.pow(p.a,p.x0); return {valid:true,y0:y0,l0:Math.log(y0)/Math.log(p.a)}; } },
  views:{ macro(c,W,H,st,p,d){ if(!d.valid) return; const F=K.frame(c,W,H,{x0:-4,x1:6,y0:-4,y1:6},{eq:true,m:14,xl:'x',yl:'y'}); K.plot(c,F,x=>x,-4,6,{c:K.mut(),w:1,dash:[5,4]});
      K.plot(c,F,x=>Math.pow(p.a,x),-4,6,{y0:-5,y1:7,c:K.col(1)}); K.plot(c,F,x=>Math.log(x)/Math.log(p.a),0.001,6,{y0:-5,y1:7,c:K.col(3),n:400});
      const M=[p.x0,d.y0], N=[d.y0,p.x0]; if(abs(d.y0)<7){ K.dot(c,F.X(M[0]),F.Y(M[1]),5,K.col(1)); K.dot(c,F.X(N[0]),F.Y(N[1]),5,K.col(3)); K.seg(c,F.X(M[0]),F.Y(M[1]),F.X(N[0]),F.Y(N[1]),K.col(2),1.2,[3,3]); K.txt(c,'M',F.X(M[0])+6,F.Y(M[1])-8,{w:700,c:K.col(1)}); K.txt(c,'M′',F.X(N[0])+6,F.Y(N[1])+10,{w:700,c:K.col(3)}); }
      K.txt(c,'y = aˣ',F.X(-3.6),F.Y(5.4),{c:K.col(1),w:700}); K.txt(c,'y = logₐx',F.X(3.4),F.Y(-3.3),{c:K.col(3),w:700}); K.txt(c,'y = x',F.X(4.6),F.Y(5.4),{c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card(['y = aˣ ⇔ x = logₐy (a > 0, a ≠ 1)',esc(T('Hai đồ thị đối xứng qua đường thẳng y = x'))]),
  explain(st,p,d,lv,ctx){ return [{t:T(p.a>1?'a > 1: cả hai hàm số đồng biến.':'0 < a < 1: cả hai hàm số nghịch biến.')},{t:T('M(x₀; aˣ⁰) trên đồ thị hàm mũ thì M′(aˣ⁰; x₀) trên đồ thị hàm lôgarit: hai điểm đối xứng qua y = x.')},{t:T('Đồ thị y = aˣ luôn qua (0; 1), đồ thị y = logₐx luôn qua (1; 0).')}]; },
  poe:[{q:'Đồ thị y = 2ˣ và y = log₂x đối xứng nhau qua đường nào?',opts:[['ox','Trục Ox'],['yx','Đường thẳng y = x'],['oy','Trục Oy']],ans:'yx',need:1,why:'Hai hàm số là hàm ngược của nhau, đổi vai trò x và y.',mis:'Đối xứng qua trục Oy: đó là đồ thị y = 2ˣ và y = (1/2)ˣ.'}],
  limits:['Cơ số a > 0, a ≠ 1'] });

/* 21. Cực trị của hàm số bậc ba */
R({ id:'toan.ds.cuc-tri-bac-ba', q:'Khi nào hàm số bậc ba có hai điểm cực trị, khi nào không có?',
  params:[{k:'a',l:'Hệ số a',min:-2,max:2,step:0.25,def:1,dec:2},{k:'b',l:'Hệ số b',min:-6,max:6,step:0.5,def:-3,dec:1},{k:'c',l:'Hệ số c',min:-6,max:6,step:0.5,def:0,dec:1},{k:'d',l:'Hệ số d',min:-6,max:6,step:0.5,def:2,dec:1}],
  qty:{Dp:{l:'Δ′ của y′',dec:2},xcd:{l:'x cực đại',dec:3},ycd:{l:'y cực đại',dec:3},xct:{l:'x cực tiểu',dec:3},yct:{l:'y cực tiểu',dec:3}}, show:['Dp','xcd','ycd','xct','yct'], rec:{cols:['a','b','c','Dp']},
  model:{ init(){ return {}; }, derived(st,p){ if(p.a===0) return {valid:false,why:'a = 0 thì hàm số không phải bậc ba.'}; const f=x=>((p.a*x+p.b)*x+p.c)*x+p.d, Dp=p.b*p.b-3*p.a*p.c; let r={valid:true,Dp:Dp,xcd:null,ycd:null,xct:null,yct:null,f:f};
    if(Dp>0){ const s=sqrt(Dp), u=(-p.b-s)/(3*p.a), v=(-p.b+s)/(3*p.a), lo=Math.min(u,v), hi=Math.max(u,v); const [xcd,xct]=p.a>0?[lo,hi]:[hi,lo]; Object.assign(r,{xcd,xct,ycd:f(xcd),yct:f(xct)}); } return r; } },
  views:{ macro(c,W,H,st,p,d){ if(!d.valid) return; const F=K.frame(c,W,H,{x0:-5,x1:5,y0:-8,y1:8},{m:16,xl:'x',yl:'y'}); K.plot(c,F,d.f,-5,5,{y0:-9,y1:9});
      if(d.xcd!=null){ K.dot(c,F.X(d.xcd),F.Y(d.ycd),5,K.col(2)); K.txt(c,'CĐ',F.X(d.xcd)+6,F.Y(d.ycd)-10,{s:11,w:700,c:K.col(2)}); K.dot(c,F.X(d.xct),F.Y(d.yct),5,K.col(3)); K.txt(c,'CT',F.X(d.xct)+6,F.Y(d.yct)+12,{s:11,w:700,c:K.col(3)}); } },
    secondName:'Đồ thị y′',
    second(c,W,H,st,p,d){ if(!d.valid) return; const F=K.frame(c,W,H,{x0:-5,x1:5,y0:-10,y1:10},{m:16,xl:'x',yl:'y′'}); K.plot(c,F,x=>3*p.a*x*x+2*p.b*x+p.c,-5,5,{y0:-11,y1:11,c:K.col(5)}); if(d.xcd!=null) [d.xcd,d.xct].forEach(x=>K.dot(c,F.X(x),F.Y(0),4.5,K.col(2))); } },
  card:(p,d,lv,ctx)=>K.card(['y′ = 3ax² + 2bx + c','Δ′ = b² − 3ac = '+ctx.n('Dp',d.Dp),esc(T('Hai cực trị ⇔ y′ = 0 có hai nghiệm phân biệt ⇔ Δ′ > 0'))]),
  explain(st,p,d,lv,ctx){ return [{t:d.Dp>0?T('Δ′ > 0: y′ đổi dấu hai lần nên hàm số có một cực đại và một cực tiểu.'):T('Δ′ ≤ 0: y′ không đổi dấu nên hàm số luôn đồng biến hoặc luôn nghịch biến, không có cực trị.')},{t:T('Hệ số d chỉ dịch đồ thị lên xuống, không làm đổi hoành độ các điểm cực trị.')}]; },
  poe:[{q:'Đổi hệ số d thì hoành độ điểm cực trị thay đổi thế nào?',opts:[['y','Thay đổi'],['n','Không đổi']],ans:'n',need:2,why:'y′ = 3ax² + 2bx + c không chứa d.',mis:'Mọi hệ số đều ảnh hưởng tới vị trí cực trị.'}],
  limits:['Khung nhìn −5 ≤ x ≤ 5, −8 ≤ y ≤ 8'] });

/* 22. Đường tròn lượng giác và đồ thị sin */
R({ id:'toan.ds.duong-tron-luong-giac', time:'cont', tscale:1, q:'Điểm chạy trên đường tròn lượng giác vẽ nên đồ thị hàm số y = sin x như thế nào?',
  params:[{k:'x',l:'Góc lượng giác x',u:'°',min:-360,max:720,step:5,def:30,dec:0},{k:'w',l:'Tốc độ quay',u:'°/s',min:15,max:180,step:15,def:60,dec:0}],
  qty:{deg:{l:'Số đo góc',u:'°',dec:0},rad:{l:'Số đo theo radian',dec:3},s:{l:'sin x',dec:3},co:{l:'cos x',dec:3}}, show:['deg','rad','s','co'], rec:{cols:['deg','s','co']},
  keepState(st,p,k){ if(k==='x') st.x=p.x; },
  model:{ init(p){ return {t:0,x:p.x}; }, step(st,p,dt){ st.t+=dt; st.x+=p.w*dt; if(st.x>720) st.x-=1080; },
    derived(st){ const r=st.x*D2R; return {valid:true,deg:st.x,rad:r,s:sin(r),co:cos(r)}; } },
  views:{ macro(c,W,H,st,p,d){ const R0=Math.min(H/2-24,W*0.18), cx=R0+24, cy=H/2, X0=cx+R0+30, sx=(W-X0-12)/(3*PI);
      c.strokeStyle=K.ink(); c.lineWidth=1.4; c.beginPath(); c.arc(cx,cy,R0,0,7); c.stroke(); K.seg(c,cx-R0-10,cy,cx+R0+10,cy,K.mut(),1); K.seg(c,cx,cy-R0-10,cx,cy+R0+10,K.mut(),1);
      const px=cx+R0*cos(d.rad), py=cy-R0*sin(d.rad); K.seg(c,cx,cy,px,py,K.ink(),1.5); K.seg(c,px,py,px,cy,K.col(2),2.5); K.seg(c,cx,cy,px,cy,K.col(1),2.5); K.dot(c,px,py,5,K.col(2));
      c.strokeStyle=K.col(3); c.beginPath(); c.arc(cx,cy,18,0,-d.rad,d.rad>0); c.stroke();
      K.seg(c,X0,cy,W-8,cy,K.ink(),1.2); for(let k=1;k<=3;k++){ K.txt(c,k+'π',X0+k*PI*sx,cy+12,{a:'center',s:10,c:K.mut()}); }
      c.strokeStyle=K.mut(); c.lineWidth=1.2; c.setLineDash([4,3]); c.beginPath(); for(let i=0;i<=200;i++){ const x=3*PI*i/200; i?c.lineTo(X0+x*sx,cy-R0*sin(x)):c.moveTo(X0,cy); } c.stroke(); c.setLineDash([]);
      const xr=((d.rad%(3*PI))+3*PI)%(3*PI); c.strokeStyle=K.col(2); c.lineWidth=2.4; c.beginPath(); for(let i=0;i<=120;i++){ const x=xr*i/120; i?c.lineTo(X0+x*sx,cy-R0*sin(x)):c.moveTo(X0,cy); } c.stroke();
      K.seg(c,px,py,X0+xr*sx,py,K.col(2),1,[3,3]); K.dot(c,X0+xr*sx,py,4.5,K.col(2)); K.txt(c,'sin',px+6,(py+cy)/2,{s:11,w:700,c:K.col(2)}); K.txt(c,'cos',(cx+px)/2,cy+12,{a:'center',s:11,w:700,c:K.col(1)}); } },
  card:(p,d,lv,ctx)=>K.card(['M(cos x; sin x)','sin x = '+ctx.n('s',d.s)+'; cos x = '+ctx.n('co',d.co),'sin(x + 2π) = sin x '+esc(T('(chu kì 2π)'))]),
  explain(st,p,d,lv,ctx){ return [{t:T('Tung độ của điểm M trên đường tròn đơn vị là sin x, hoành độ là cos x; vẽ tung độ theo góc x được đồ thị hình sin.')},{t:T('Sau mỗi vòng (360° = 2π) điểm M trở lại chỗ cũ nên hàm số sin tuần hoàn chu kì 2π.')}]; },
  poe:[{q:'sin 390° bằng bao nhiêu?',opts:[['a','sin 30° = 0,5'],['b','sin 390° > 1'],['c','−0,5']],ans:'a',need:1,why:'390° = 360° + 30°: điểm M trùng với điểm của góc 30°.',mis:'Góc lớn hơn thì sin lớn hơn: sin tuần hoàn và luôn nằm trong [−1; 1].'}],
  limits:['Đường tròn đơn vị, chiều dương ngược chiều kim đồng hồ'] });

/* 23. Cấp số nhân và tổng lùi vô hạn */
R({ id:'toan.ds.cap-so-nhan', q:'Cộng mãi các số hạng của một cấp số nhân, tổng có thể là một số hữu hạn không?',
  params:[{k:'u1',l:'Số hạng đầu u₁',min:-4,max:8,step:0.5,def:4,dec:1},{k:'q',l:'Công bội q',min:-1.5,max:1.5,step:0.05,def:0.5,dec:2},{k:'n',l:'Số số hạng n',min:1,max:30,step:1,def:6,dec:0}],
  qty:{un:{l:'Số hạng thứ n',dec:4},Sn:{l:'Tổng n số hạng đầu Sₙ',dec:4},S:{l:'Tổng lùi vô hạn S',dec:4}}, show:['un','Sn','S'], rec:{cols:['q','n','Sn']},
  model:{ init(){ return {}; }, derived(st,p){ const un=p.u1*Math.pow(p.q,p.n-1), Sn=p.q===1?p.u1*p.n:p.u1*(1-Math.pow(p.q,p.n))/(1-p.q); return {valid:true,un,Sn,S:abs(p.q)<1?p.u1/(1-p.q):null}; } },
  views:{ macro(c,W,H,st,p,d){ const N=30, vals=[]; let s=0; for(let k=1;k<=N;k++){ s+=p.u1*Math.pow(p.q,k-1); vals.push(s); } const mx=Math.max(1,...vals.map(abs).filter(isFinite).slice(0,Math.max(p.n,10)))*1.15; const F=K.frame(c,W,H,{x0:0,x1:N+1,y0:-mx,y1:mx},{m:20,xl:'n',yl:'Sₙ'});
      if(d.S!=null){ K.seg(c,F.X(0),F.Y(d.S),F.X(N+1),F.Y(d.S),K.col(2),1.5,[6,4]); K.txt(c,'S = '+vn(d.S,3),F.X(N)-4,F.Y(d.S)-10,{a:'right',s:11,w:700,c:K.col(2)}); }
      vals.forEach((v,i)=>{ if(abs(v)>mx) return; K.dot(c,F.X(i+1),F.Y(v),i<p.n?4:2.5,i<p.n?K.col(1):K.mut()); }); },
    secondName:'Cắt hình vuông',
    second(c,W,H,st,p){ const s=Math.min(W,H)-40, x0=(W-s)/2, y0=20; c.strokeStyle=K.ink(); c.strokeRect(x0,y0,s,s); let x=x0, y=y0, w=s, h=s, ar=0.5; for(let k=0;k<Math.min(p.n,12);k++){ c.fillStyle=K.col(1+(k%4)); c.globalAlpha=0.55; if(k%2===0){ c.fillRect(x,y,w*ar,h); x+=w*ar; w*=1-ar; } else { c.fillRect(x,y,w,h*ar); y+=h*ar; h*=1-ar; } c.globalAlpha=1; } K.txt(c,T('½ + ¼ + ⅛ + … tiến tới cả hình vuông (S = 1)'),W/2,H-8,{a:'center',s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card(['uₙ = u₁ · qⁿ⁻¹','Sₙ = u₁(1 − qⁿ) / (1 − q)','|q| < 1: S = u₁ / (1 − q)'+(d.S!=null?' = '+ctx.n('S',d.S):'')]),
  explain(st,p,d,lv,ctx){ const s={s:ctx.n('S',d.S)}; return [{t:p.u1===0?T('u₁ = 0 nên mọi số hạng và mọi tổng đều bằng 0.'):p.q===0?T('q = 0: từ số hạng thứ hai trở đi đều bằng 0 nên Sₙ = u₁ với mọi n.'):abs(p.q)<1?T(p.q<0?'−1 < q < 0: các số hạng đổi dấu liên tiếp nên Sₙ dao động quanh S = {s}, lúc lớn hơn, lúc nhỏ hơn, và ngày càng gần S.':p.u1>0?'0 < q < 1 nên qⁿ → 0: các tổng Sₙ tăng dần tới S = {s} nhưng không vượt qua.':'0 < q < 1 nên qⁿ → 0: các tổng Sₙ giảm dần tới S = {s} nhưng không xuống thấp hơn.',s):T('|q| ≥ 1: các số hạng không nhỏ dần về 0 nên tổng không tiến tới một số hữu hạn.')}]; },
  poe:[{q:'Tổng 1 + ½ + ¼ + ⅛ + … (vô hạn số hạng) bằng bao nhiêu?',opts:[['inf','Lớn vô cùng'],['2','2'],['15','1,5']],ans:'2',need:2,why:'S = u₁ / (1 − q) = 1 / (1 − ½) = 2.',mis:'Cộng vô hạn số dương thì tổng phải lớn vô cùng: các số hạng nhỏ dần đủ nhanh nên tổng hữu hạn.'}],
  limits:['Tổng lùi vô hạn chỉ xét khi |q| < 1'] });

/* 24. Cát tuyến và tiếp tuyến: đạo hàm */
const FNS={sq:{l:'y = x²',f:x=>x*x,d:x=>2*x},cu:{l:'y = x³ − 2x',f:x=>x*x*x-2*x,d:x=>3*x*x-2},sn:{l:'y = sin x',f:Math.sin,d:Math.cos},ex:{l:'y = eˣ',f:Math.exp,d:Math.exp},sr:{l:'y = √x',f:x=>x>=0?sqrt(x):NaN,d:x=>0.5/sqrt(x)}};
R({ id:'toan.ds.cat-tuyen-tiep-tuyen', q:'Khi điểm thứ hai tiến dần đến điểm thứ nhất, cát tuyến trở thành đường gì?',
  params:[{k:'f',l:'Hàm số',opts:Object.keys(FNS).map(k=>[k,FNS[k].l]),def:'sq'},{k:'x0',l:'Hoành độ điểm M',min:-2,max:2,step:0.1,def:1,dec:1},{k:'h',l:'Số gia h',min:-2,max:2,step:0.05,def:1,dec:2}],
  qty:{ks:{l:'Hệ số góc cát tuyến Δy/Δx',dec:4},kt:{l:'Đạo hàm f′(x₀)',dec:4},err:{l:'Chênh lệch',dec:4}}, show:['ks','kt','err'], rec:{cols:['h','ks','kt']}, sweep:{k:'h',vals:[1,0.5,0.25,0.1,0.05],l:'Quét h = 1 → 0,05'},
  model:{ init(){ return {}; }, derived(st,p){ const F=FNS[p.f]; if(p.h===0) return {valid:false,why:'h phải khác 0: cần hai điểm phân biệt để vẽ cát tuyến.'}; if(p.f==='sr'&&(p.x0<=0||p.x0+p.h<0)) return {valid:false,why:'Hàm √x chỉ xác định khi x ≥ 0 (và cần x₀ > 0 để có đạo hàm).'}; const ks=(F.f(p.x0+p.h)-F.f(p.x0))/p.h, kt=F.d(p.x0); return {valid:true,ks,kt,err:abs(ks-kt)}; } },
  views:{ macro(c,W,H,st,p,d){ const F0=FNS[p.f], Fr=K.frame(c,W,H,{x0:-3,x1:3.5,y0:-3,y1:6},{m:16,xl:'x',yl:'y'}); K.plot(c,Fr,F0.f,-3,3.5,{y0:-4,y1:7,n:300}); if(!d.valid) return;
      const y0=F0.f(p.x0), y1=F0.f(p.x0+p.h); K.plot(c,Fr,x=>y0+d.ks*(x-p.x0),-3,3.5,{c:K.col(2),w:1.6,y0:-4,y1:7}); K.plot(c,Fr,x=>y0+d.kt*(x-p.x0),-3,3.5,{c:K.col(3),w:1.6,dash:[6,4],y0:-4,y1:7});
      K.dot(c,Fr.X(p.x0),Fr.Y(y0),5,K.ink()); K.dot(c,Fr.X(p.x0+p.h),Fr.Y(y1),5,K.col(2)); K.txt(c,'M',Fr.X(p.x0)-14,Fr.Y(y0)-8,{w:700}); K.txt(c,'N',Fr.X(p.x0+p.h)+6,Fr.Y(y1)-8,{w:700,c:K.col(2)});
      K.txt(c,T('Cát tuyến MN'),12,16,{s:11,w:700,c:K.col(2)}); K.txt(c,T('Tiếp tuyến tại M'),12,32,{s:11,w:700,c:K.col(3)}); } },
  graph(st,p,recs){ if(!recs.length) return null; const kt=FNS[p.f].d(p.x0); return {x0:0,x1:2,series:[{type:'dot',pts:recs.map(r=>[abs(r.h),r.ks]),color:K.col(2)},{pts:[[0,kt],[2,kt]],dash:true,color:K.col(3)}],xlab:T('|h|'),ylab:T('Hệ số góc'),legend:[[T('Cát tuyến'),K.col(2)],["f′(x₀)",K.col(3)]]}; },
  card:(p,d,lv,ctx)=>K.card(['k<sub>MN</sub> = [f(x₀ + h) − f(x₀)] / h = '+ctx.n('ks',d.ks),'f′(x₀) = lim<sub>h→0</sub> [f(x₀ + h) − f(x₀)] / h = '+ctx.n('kt',d.kt)]),
  explain(st,p,d,lv,ctx){ return [{t:T('Khi h → 0, điểm N chạy về M và cát tuyến MN quay dần về tiếp tuyến tại M; hệ số góc cát tuyến tiến tới f′(x₀) = {k}.',{k:ctx.n('kt',d.kt)})}]; },
  poe:[{q:'h càng nhỏ thì hệ số góc cát tuyến thay đổi thế nào?',opts:[['near','Tiến gần tới đạo hàm f′(x₀)'],['zero','Tiến tới 0'],['inf','Lớn vô cùng']],ans:'near',need:3,why:'Đạo hàm là giới hạn của tỉ số Δy/Δx khi h → 0.',mis:'Δy và Δx cùng về 0 nên tỉ số về 0: tỉ số của hai đại lượng cùng nhỏ dần có thể tiến tới một số khác 0.'}],
  limits:['Hàm số có đạo hàm tại x₀'] });

/* 25. Tổng Riemann và tích phân */
const RFN={sq:{l:'y = x²',f:x=>x*x,F:x=>x*x*x/3},lin:{l:'y = x + 1',f:x=>x+1,F:x=>x*x/2+x},sn:{l:'y = sin x',f:Math.sin,F:x=>-Math.cos(x)},sr:{l:'y = √x',f:x=>sqrt(Math.max(0,x)),F:x=>2/3*Math.pow(Math.max(0,x),1.5)}};
function riem(p){ const F=RFN[p.f], h=(p.b-p.a)/p.n; let s=0; for(let i=0;i<p.n;i++){ const x=p.a+h*(p.r==='l'?i:p.r==='r'?i+1:i+0.5); s+=F.f(x)*h; } return {S:s,I:F.F(p.b)-F.F(p.a)}; }
R({ id:'toan.ds.tong-riemann', q:'Chia càng nhỏ, tổng diện tích các hình chữ nhật có tiến tới diện tích hình thang cong không?',
  params:[{k:'f',l:'Hàm số',opts:Object.keys(RFN).map(k=>[k,RFN[k].l]),def:'sq'},{k:'a',l:'Cận dưới a',min:0,max:2,step:0.5,def:0,dec:1},{k:'b',l:'Cận trên b',min:1,max:3,step:0.5,def:2,dec:1},{k:'n',l:'Số hình chữ nhật n',min:1,max:100,step:1,def:6,dec:0},{k:'r',l:'Chiều cao lấy tại',opts:[['l','Đầu mút trái'],['r','Đầu mút phải'],['m','Trung điểm']],def:'l'}],
  qty:{S:{l:'Tổng Riemann',dec:4},I:{l:'Tích phân (diện tích đúng)',dec:4},err:{l:'Sai số',dec:4}}, show:['S','I','err'], rec:{cols:['n','S','I','err']}, sweep:{k:'n',vals:[4,8,16,32,64],l:'Quét n = 4 → 64'},
  model:{ init(){ return {}; }, derived(st,p){ if(p.b<=p.a) return {valid:false,why:'Cận trên b phải lớn hơn cận dưới a.'}; const r=riem(p); return {valid:true,S:r.S,I:r.I,err:abs(r.S-r.I)}; } },
  views:{ macro(c,W,H,st,p,d){ if(!d.valid) return; const F0=RFN[p.f], ym=Math.max(1,...Array.from({length:41},(_,i)=>F0.f(-0.2+3.4*i/40)).filter(isFinite))*1.1, Fr=K.frame(c,W,H,{x0:-0.3,x1:3.3,y0:-0.4,y1:ym},{m:16,xl:'x',yl:'y'}), h=(p.b-p.a)/p.n;
      for(let i=0;i<p.n;i++){ const x0=p.a+h*i, xs=p.a+h*(p.r==='l'?i:p.r==='r'?i+1:i+0.5), y=F0.f(xs); c.fillStyle=K.col(1); c.globalAlpha=0.28; c.fillRect(Fr.X(x0),Math.min(Fr.Y(y),Fr.Y(0)),Fr.X(x0+h)-Fr.X(x0),abs(Fr.Y(0)-Fr.Y(y))); c.globalAlpha=1; if(p.n<=40){ c.strokeStyle=K.col(1); c.lineWidth=1; c.strokeRect(Fr.X(x0),Math.min(Fr.Y(y),Fr.Y(0)),Fr.X(x0+h)-Fr.X(x0),abs(Fr.Y(0)-Fr.Y(y))); } }
      K.plot(c,Fr,F0.f,-0.2,3.2,{c:K.col(2)}); } },
  graph(st,p,recs){ if(!recs.length) return null; const I=riem(p).I; return {x0:0,x1:Math.max(10,...recs.map(r=>r.n)),series:[{type:'dot',pts:recs.map(r=>[r.n,r.S]),color:K.col(1)},{pts:[[0,I],[Math.max(10,...recs.map(r=>r.n)),I]],dash:true,color:K.col(2)}],xlab:'n',ylab:T('Tổng Riemann'),legend:[[T('Tổng Riemann'),K.col(1)],[T('Tích phân'),K.col(2)]]}; },
  card:(p,d,lv,ctx)=>K.card(['Sₙ = Σ f(ξᵢ) · Δx, Δx = (b − a) / n','∫ₐᵇ f(x) dx = F(b) − F(a) = '+ctx.n('I',d.I)]),
  explain(st,p,d,lv,ctx){ return [{t:T('Với n = {n}, tổng các hình chữ nhật là {s}, sai số so với tích phân {e}. Tăng n thì sai số nhỏ dần.',{n:p.n,s:ctx.n('S',d.S),e:ctx.n('err',d.err)})}].concat(p.r==='m'?[{t:T('Lấy chiều cao tại trung điểm thường cho sai số nhỏ hơn nhiều so với lấy tại đầu mút.')}]:[]); },
  poe:[{q:'Tăng n từ 4 lên 64 thì tổng Riemann thay đổi thế nào?',opts:[['near','Tiến gần tới tích phân'],['grow','Tăng mãi'],['same','Không đổi']],ans:'near',need:3,why:'Tích phân là giới hạn của tổng Riemann khi n → ∞.',mis:'Nhiều hình chữ nhật hơn thì tổng diện tích lớn hơn: mỗi hình hẹp lại nên tổng tiến tới một giá trị xác định.'}],
  limits:['Hàm số liên tục trên [a; b]','Các đoạn chia bằng nhau'] });

/* ---------- Tài chính, tối ưu, đồ thị ---------- */
/* 26. Lãi đơn và lãi kép */
function laiM(p){ const r=p.r/100, simple=p.P*(1+r*p.n), m=p.m==='nam'?1:p.m==='quy'?4:12, comp=p.P*Math.pow(1+r/m,m*p.n); return {simple,comp,diff:comp-simple}; }
R({ id:'toan.tc.lai-don-lai-kep', q:'Gửi cùng số tiền, cùng lãi suất, gửi lãi kép hơn lãi đơn bao nhiêu sau nhiều năm?',
  params:[{k:'P',l:'Số tiền gửi',u:'triệu đồng',min:10,max:500,step:10,def:100,dec:0},{k:'r',l:'Lãi suất năm',u:'%',min:1,max:12,step:0.5,def:6,dec:1},{k:'n',l:'Số năm',min:1,max:30,step:1,def:10,dec:0},{k:'m',l:'Kì hạn nhập lãi (lãi kép)',opts:[['nam','Mỗi năm'],['quy','Mỗi quý'],['thang','Mỗi tháng']],def:'nam'}],
  qty:{simple:{l:'Lãi đơn: tổng tiền',u:'triệu đồng',dec:2},comp:{l:'Lãi kép: tổng tiền',u:'triệu đồng',dec:2},diff:{l:'Chênh lệch',u:'triệu đồng',dec:2}}, show:['simple','comp','diff'], rec:{cols:['r','n','simple','comp']},
  model:{ init(){ return {}; }, derived(st,p){ return Object.assign({valid:true},laiM(p)); } },
  views:{ macro(c,W,H,st,p,d){ const N=p.n, top=laiM(Object.assign({},p,{n:N})).comp*1.1, F=K.frame(c,W,H,{x0:0,x1:N+0.5,y0:0,y1:top},{m:34,xl:T('năm'),yl:T('triệu đồng')}), bw=Math.max(2,(F.X(1)-F.X(0))*0.35);
      for(let k=0;k<=N;k++){ const q=laiM(Object.assign({},p,{n:k})); c.fillStyle=K.col(1); c.fillRect(F.X(k)-bw,F.Y(q.simple),bw,F.Y(0)-F.Y(q.simple)); c.fillStyle=K.col(2); c.fillRect(F.X(k),F.Y(q.comp),bw,F.Y(0)-F.Y(q.comp)); }
      c.fillStyle=K.col(1); c.fillRect(W-130,14,10,10); K.txt(c,T('Lãi đơn'),W-115,19,{s:11}); c.fillStyle=K.col(2); c.fillRect(W-130,30,10,10); K.txt(c,T('Lãi kép'),W-115,35,{s:11}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Lãi đơn'))+': A = P(1 + nr)',esc(T('Lãi kép'))+': A = P(1 + r/m)<sup>mn</sup>']),
  explain(st,p,d,lv,ctx){ return [{t:T('Lãi đơn chỉ tính lãi trên tiền gốc nên tiền tăng theo cấp số cộng; lãi kép tính cả lãi trên lãi nên tăng theo cấp số nhân.')},{t:T('Sau {n} năm, lãi kép nhiều hơn lãi đơn {d}.',{n:p.n,d:ctx.f('diff',d.diff)})}]; },
  poe:[{q:'Gửi 100 triệu, lãi 6 %/năm trong 10 năm: lãi kép hơn lãi đơn khoảng bao nhiêu?',opts:[['0','Bằng nhau'],['19','Khoảng 19 triệu'],['60','Khoảng 60 triệu']],ans:'19',need:1,why:'Lãi đơn: 160 triệu; lãi kép: 100 · 1,06¹⁰ ≈ 179,08 triệu.',mis:'Hai cách tính bằng nhau vì cùng lãi suất.'}],
  apply:{t:'Bà An gửi 200 triệu đồng, lãi suất 6 %/năm. Bảng dưới là số tiền theo mô hình lãi kép, nhập lãi mỗi năm.',table:{cols:['Năm','Tổng tiền (triệu đồng)'],rows:[1,5,10,12,15].map(n=>[n,vn(200*Math.pow(1.06,n),2)])},q:'Sau khoảng bao nhiêu năm số tiền tăng gấp đôi?',opts:[['a','Khoảng 12 năm'],['b','Khoảng 17 năm (100 / 6)'],['c','Khoảng 6 năm']],ans:'a',why:'1,06¹² ≈ 2,01: lãi kép làm tiền gấp đôi sau khoảng 12 năm, nhanh hơn lãi đơn (≈ 16,7 năm).'},
  limits:['Lãi suất không đổi trong suốt thời gian gửi','Không rút tiền giữa chừng'] });

/* 27. Vay mua nhà trả góp */
function gopM(p){ const r=p.r/100/12, n=p.n*12, M=r?p.P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1):p.P/n; return {M,tot:M*n,int:M*n-p.P}; }
R({ id:'toan.tc.tra-gop', q:'Vay mua nhà trả góp đều hằng tháng, mỗi tháng phải trả bao nhiêu và tổng tiền lãi là bao nhiêu?',
  params:[{k:'P',l:'Số tiền vay',u:'triệu đồng',min:100,max:3000,step:50,def:1000,dec:0},{k:'r',l:'Lãi suất năm',u:'%',min:4,max:15,step:0.5,def:9,dec:1},{k:'n',l:'Thời hạn vay',u:'năm',min:1,max:30,step:1,def:15,dec:0}],
  qty:{M:{l:'Tiền trả mỗi tháng',u:'triệu đồng',dec:3},tot:{l:'Tổng tiền phải trả',u:'triệu đồng',dec:1},int:{l:'Tổng tiền lãi',u:'triệu đồng',dec:1}}, show:['M','tot','int'], rec:{cols:['n','M','int']}, sweep:{k:'n',vals:[5,10,15,20,25],l:'Quét thời hạn 5 – 25 năm'},
  model:{ init(){ return {}; }, derived(st,p){ return Object.assign({valid:true},gopM(p)); } },
  views:{ macro(c,W,H,st,p,d){ const r=p.r/100/12, n=p.n*12; let bal=p.P; const pts=[[0,bal]], ip=[], pp=[]; for(let k=1;k<=n;k++){ const it=bal*r; bal-=d.M-it; if(k%Math.max(1,Math.round(n/60))===0||k===n){ pts.push([k/12,Math.max(0,bal)]); ip.push([k/12,it]); pp.push([k/12,d.M-it]); } }
      const F=K.frame(c,W,H,{x0:0,x1:p.n,y0:0,y1:p.P*1.08},{m:36,xl:T('năm'),yl:T('dư nợ')}); c.strokeStyle=K.col(2); c.lineWidth=2.2; c.beginPath(); pts.forEach((q,i)=>i?c.lineTo(F.X(q[0]),F.Y(q[1])):c.moveTo(F.X(q[0]),F.Y(q[1]))); c.stroke(); K.txt(c,T('Dư nợ còn lại'),F.X(p.n*0.05),F.Y(p.P)-10,{s:11,w:700,c:K.col(2)}); },
    secondName:'Gốc và lãi trong mỗi kì',
    second(c,W,H,st,p,d){ const r=p.r/100/12, n=p.n*12; let bal=p.P; const ip=[], pp=[]; for(let k=1;k<=n;k++){ const it=bal*r; bal-=d.M-it; ip.push(it); pp.push(d.M-it); } const F=K.frame(c,W,H,{x0:0,x1:n,y0:0,y1:d.M*1.15},{m:34,xl:T('tháng'),yl:T('triệu')});
      c.strokeStyle=K.col(5); c.lineWidth=2; c.beginPath(); ip.forEach((v,i)=>i?c.lineTo(F.X(i+1),F.Y(v)):c.moveTo(F.X(1),F.Y(v))); c.stroke(); c.strokeStyle=K.col(1); c.beginPath(); pp.forEach((v,i)=>i?c.lineTo(F.X(i+1),F.Y(v)):c.moveTo(F.X(1),F.Y(v))); c.stroke();
      K.txt(c,T('Tiền lãi'),F.X(2),F.Y(ip[0])-10,{s:11,w:700,c:K.col(5)}); K.txt(c,T('Tiền gốc'),F.X(n*0.7),F.Y(pp[Math.floor(n*0.7)])-10,{s:11,w:700,c:K.col(1)}); } },
  card:(p,d,lv,ctx)=>K.card(['M = P · r(1 + r)ⁿ / [(1 + r)ⁿ − 1]','r = '+esc(T('lãi suất tháng'))+' = '+vn(p.r/12,3)+' %; n = '+p.n*12+' '+esc(T('tháng'))]),
  explain(st,p,d,lv,ctx){ return [{t:T('Mỗi tháng trả {m}; tổng tiền lãi {i} sau {n} năm.',{m:ctx.f('M',d.M),i:ctx.f('int',d.int),n:p.n})},{t:T('Những tháng đầu phần lớn số tiền trả là lãi vì dư nợ còn lớn; càng về sau phần trả gốc càng nhiều.')}]; },
  poe:[{q:'Kéo dài thời hạn vay từ 10 lên 20 năm thì tổng tiền lãi thay đổi thế nào?',opts:[['dn','Giảm vì mỗi tháng trả ít hơn'],['up','Tăng, gần gấp đôi hoặc hơn'],['same','Không đổi']],ans:'up',need:2,why:'Tiền trả mỗi tháng giảm nhưng phải trả lâu hơn, dư nợ giảm chậm nên tổng lãi tăng mạnh.',mis:'Trả mỗi tháng ít hơn thì tốn ít tiền hơn.'}],
  limits:['Lãi suất cố định, tính trên dư nợ còn lại mỗi tháng','Trả đều cuối mỗi tháng'] });

/* 28. Bài toán sản xuất (quy hoạch tuyến tính) */
const QH={ cons:[[2,1,10],[1,3,15]], verts(){ return [[0,0],[5,0],[3,4],[0,5]]; } }; // 2x + y ≤ 10 (giờ máy), x + 3y ≤ 15 (giờ công)
R({ id:'toan.tc.quy-hoach-tuyen-tinh', q:'Sản xuất hai loại sản phẩm với giới hạn giờ máy và giờ công, chọn số lượng nào cho lợi nhuận lớn nhất?',
  params:[{k:'a',l:'Lợi nhuận mỗi sản phẩm loại I',u:'triệu đồng',min:1,max:10,step:0.5,def:3,dec:1},{k:'b',l:'Lợi nhuận mỗi sản phẩm loại II',u:'triệu đồng',min:1,max:10,step:0.5,def:4,dec:1},{k:'x',l:'Thử số sản phẩm loại I',min:0,max:6,step:0.5,def:2,dec:1},{k:'y',l:'Thử số sản phẩm loại II',min:0,max:6,step:0.5,def:2,dec:1}],
  qty:{L:{l:'Lợi nhuận phương án thử',u:'triệu đồng',dec:2},xo:{l:'x tối ưu',dec:2},yo:{l:'y tối ưu',dec:2},Lo:{l:'Lợi nhuận lớn nhất',u:'triệu đồng',dec:2}}, show:['L','xo','yo','Lo'], rec:{cols:['a','b','xo','yo','Lo']},
  model:{ init(){ return {}; }, derived(st,p){ const ok=QH.cons.every(q=>q[0]*p.x+q[1]*p.y<=q[2]+1e-9); let best=null; QH.verts().forEach(v=>{ const L=p.a*v[0]+p.b*v[1]; if(!best||L>best[2]+1e-9) best=[v[0],v[1],L]; }); return {valid:true,ok:ok,L:ok?p.a*p.x+p.b*p.y:null,xo:best[0],yo:best[1],Lo:best[2]}; } },
  views:{ macro(c,W,H,st,p,d){ const F=K.frame(c,W,H,{x0:-0.5,x1:8,y0:-0.5,y1:8},{eq:true,m:20,xl:'x',yl:'y'}), V=QH.verts(); c.fillStyle=K.col(3); c.globalAlpha=0.2; c.beginPath(); V.forEach((v,i)=>i?c.lineTo(F.X(v[0]),F.Y(v[1])):c.moveTo(F.X(v[0]),F.Y(v[1]))); c.closePath(); c.fill(); c.globalAlpha=1;
      K.plot(c,F,x=>10-2*x,-0.5,8,{c:K.col(1),w:1.6,y0:-1,y1:9}); K.plot(c,F,x=>(15-x)/3,-0.5,8,{c:K.col(5),w:1.6,y0:-1,y1:9}); K.txt(c,'2x + y = 10',F.X(5.2),F.Y(1.2),{s:10,c:K.col(1)}); K.txt(c,'x + 3y = 15',F.X(5.5),F.Y(3.4),{s:10,c:K.col(5)});
      K.plot(c,F,x=>(d.Lo-p.a*x)/p.b,-0.5,8,{c:K.col(2),w:1.4,dash:[6,4],y0:-1,y1:9}); V.forEach(v=>K.dot(c,F.X(v[0]),F.Y(v[1]),4,K.ink())); K.dot(c,F.X(d.xo),F.Y(d.yo),7,K.col(2)); K.dot(c,F.X(p.x),F.Y(p.y),5,d.ok?K.col(1):K.col(2),K.ink()); } },
  card:(p,d,lv,ctx)=>K.card(['L = '+vn(p.a,1)+'x + '+vn(p.b,1)+'y → max','2x + y ≤ 10 ('+esc(T('giờ máy'))+'); x + 3y ≤ 15 ('+esc(T('giờ công'))+'); x, y ≥ 0',esc(T('Giá trị lớn nhất đạt tại một đỉnh của miền nghiệm'))]),
  explain(st,p,d,lv,ctx){ return [{t:d.ok?T('Phương án thử ({x}; {y}) thỏa các ràng buộc, lợi nhuận {L}.',{x:vn(p.x,1),y:vn(p.y,1),L:ctx.f('L',d.L)}):T('Phương án thử nằm ngoài miền nghiệm: vượt quá số giờ máy hoặc giờ công cho phép.')},{t:T('Lợi nhuận lớn nhất {L} tại đỉnh ({x}; {y}); đổi tỉ lệ lợi nhuận hai loại thì đỉnh tối ưu có thể đổi.',{L:ctx.f('Lo',d.Lo),x:vn(d.xo,0),y:vn(d.yo,0)})}]; },
  poe:[{q:'Lợi nhuận lớn nhất thường đạt ở đâu trong miền nghiệm?',opts:[['in','Ở giữa miền nghiệm'],['v','Tại một đỉnh của miền nghiệm'],['any','Bất kì điểm nào']],ans:'v',need:2,why:'Đường mức L = const dịch song song; điểm cuối cùng còn chạm miền nghiệm là một đỉnh.',mis:'Phương án “cân đối” ở giữa miền là tốt nhất.'}],
  limits:['Hai ràng buộc: giờ máy 2x + y ≤ 10, giờ công x + 3y ≤ 15','Số sản phẩm coi như liên tục'] });

/* 29. Khẩu phần ăn chi phí thấp nhất */
const KP={ verts:[[0,8],[2,4],[6,0]] }; // đạm: 2x + y ≥ 8 ; chất béo: x + y ≥ 6? dùng: 2x + y ≥ 8, x + 1.5y ≥ 6 ⇒ đỉnh (0,8), (3,2)... tính lại bên dưới
function kpV(){ // ràng buộc: 2x + y ≥ 8 (đạm), x + 2y ≥ 6 (vitamin), x, y ≥ 0
  return [[0,8],[10/3,4/3],[6,0]]; }
R({ id:'toan.tc.khau-phan', q:'Phối hợp hai loại thực phẩm thế nào để đủ chất mà chi phí thấp nhất?',
  params:[{k:'ca',l:'Giá 1 phần thực phẩm A',u:'nghìn đồng',min:5,max:40,step:1,def:20,dec:0},{k:'cb',l:'Giá 1 phần thực phẩm B',u:'nghìn đồng',min:5,max:40,step:1,def:15,dec:0}],
  qty:{xo:{l:'Số phần A',dec:2},yo:{l:'Số phần B',dec:2},Co:{l:'Chi phí thấp nhất',u:'nghìn đồng',dec:1}}, show:['xo','yo','Co'], rec:{cols:['ca','cb','xo','yo','Co']},
  model:{ init(){ return {}; }, derived(st,p){ let b=null; kpV().forEach(v=>{ const C=p.ca*v[0]+p.cb*v[1]; if(!b||C<b[2]-1e-9) b=[v[0],v[1],C]; }); return {valid:true,xo:b[0],yo:b[1],Co:b[2]}; } },
  views:{ macro(c,W,H,st,p,d){ const F=K.frame(c,W,H,{x0:-0.5,x1:9,y0:-0.5,y1:9},{eq:true,m:20,xl:'A',yl:'B'}); c.fillStyle=K.col(3); c.globalAlpha=0.18; c.beginPath(); c.moveTo(F.X(0),F.Y(9)); c.lineTo(F.X(0),F.Y(8)); c.lineTo(F.X(10/3),F.Y(4/3)); c.lineTo(F.X(6),F.Y(0)); c.lineTo(F.X(9),F.Y(0)); c.lineTo(F.X(9),F.Y(9)); c.closePath(); c.fill(); c.globalAlpha=1;
      K.plot(c,F,x=>8-2*x,-0.5,9,{c:K.col(1),w:1.6,y0:-1,y1:10}); K.plot(c,F,x=>(6-x)/2,-0.5,9,{c:K.col(5),w:1.6,y0:-1,y1:10}); K.txt(c,T('Đạm: 2x + y ≥ 8'),F.X(4.3),F.Y(6.5),{s:10,c:K.col(1)}); K.txt(c,T('Vitamin: x + 2y ≥ 6'),F.X(5),F.Y(1.8),{s:10,c:K.col(5)});
      K.plot(c,F,x=>(d.Co-p.ca*x)/p.cb,-0.5,9,{c:K.col(2),w:1.4,dash:[6,4],y0:-1,y1:10}); kpV().forEach(v=>K.dot(c,F.X(v[0]),F.Y(v[1]),4,K.ink())); K.dot(c,F.X(d.xo),F.Y(d.yo),7,K.col(2)); } },
  card:(p,d,lv,ctx)=>K.card(['C = '+p.ca+'x + '+p.cb+'y → min','2x + y ≥ 8; x + 2y ≥ 6; x, y ≥ 0',esc(T('Miền nghiệm không bị chặn phía trên; giá trị nhỏ nhất đạt tại một đỉnh'))]),
  explain(st,p,d,lv,ctx){ return [{t:T('Chi phí thấp nhất {C} khi dùng {x} phần A và {y} phần B.',{C:ctx.f('Co',d.Co),x:ctx.n('xo',d.xo),y:ctx.n('yo',d.yo)})},{t:T('Khi một loại thực phẩm đắt lên nhiều, phương án tối ưu chuyển sang đỉnh dùng ít loại đó hơn.')}]; },
  poe:[{q:'Thực phẩm A tăng giá lên 40 nghìn đồng, phương án tối ưu thay đổi thế nào?',opts:[['moreB','Dùng nhiều B hơn, ít A hơn'],['same','Không đổi'],['moreA','Dùng nhiều A hơn']],ans:'moreB',need:2,why:'Đường mức chi phí dốc hơn nên chạm miền nghiệm tại đỉnh (0; 8) – chỉ dùng B.',mis:'Phương án tối ưu không phụ thuộc giá.'}],
  limits:['Một phần A: 2 đơn vị đạm, 1 đơn vị vitamin; một phần B: 1 đơn vị đạm, 2 đơn vị vitamin','Cần ít nhất 8 đơn vị đạm, 6 đơn vị vitamin'] });

/* 30. Hộp không nắp có thể tích lớn nhất */
R({ id:'toan.tc.hop-khong-nap', q:'Cắt bốn góc của tấm bìa hình vuông để gấp hộp không nắp, cắt bao nhiêu thì hộp chứa được nhiều nhất?',
  params:[{k:'a',l:'Cạnh tấm bìa a',u:'cm',min:12,max:60,step:6,def:30,dec:0},{k:'x',l:'Cạnh hình vuông cắt ở góc x',u:'cm',min:0.5,max:14.5,step:0.5,def:3,dec:1}],
  qty:{V:{l:'Thể tích hộp',u:'cm³',dec:1},xo:{l:'x cho thể tích lớn nhất',u:'cm',dec:2},Vo:{l:'Thể tích lớn nhất',u:'cm³',dec:1}}, show:['V','xo','Vo'], rec:{cols:['x','V']}, sweep:{k:'x',vals:[1,3,5,7,9,11,13],l:'Quét x'},
  model:{ init(){ return {}; }, derived(st,p){ if(2*p.x>=p.a) return {valid:false,why:'x phải nhỏ hơn nửa cạnh tấm bìa.'}; const V=p.x*Math.pow(p.a-2*p.x,2); return {valid:true,V:V,xo:p.a/6,Vo:2*Math.pow(p.a,3)/27}; } },
  views:{ macro(c,W,H,st,p,d){ const s=Math.min(W*0.45,H-40)/p.a, ox=20, oy=(H-p.a*s)/2, x=p.x*s; c.fillStyle='#E9D8B4'; c.fillRect(ox,oy,p.a*s,p.a*s); c.strokeStyle=K.ink(); c.strokeRect(ox,oy,p.a*s,p.a*s);
      [[0,0],[1,0],[0,1],[1,1]].forEach(q=>{ c.fillStyle=css('--surface'); c.fillRect(ox+q[0]*(p.a*s-x),oy+q[1]*(p.a*s-x),x,x); c.strokeStyle=K.col(2); c.setLineDash([4,3]); c.strokeRect(ox+q[0]*(p.a*s-x),oy+q[1]*(p.a*s-x),x,x); c.setLineDash([]); });
      K.txt(c,'x',ox+x/2,oy-8,{a:'center',c:K.col(2),w:700});
      if(d.valid){ const b=p.a-2*p.x, bx=W*0.7, by=H-40, k=Math.min(W*0.25/(b*1.3),(H-80)/(p.x+b*0.5)), w=b*k, h=p.x*k, dd=b*k*0.45; c.fillStyle='#D7C08F'; c.strokeStyle=K.ink(); c.beginPath(); c.moveTo(bx-w/2,by); c.lineTo(bx+w/2,by); c.lineTo(bx+w/2+dd*0.6,by-dd*0.5); c.lineTo(bx-w/2+dd*0.6,by-dd*0.5); c.closePath(); c.fill(); c.stroke();
        c.fillStyle='#E9D8B4'; c.beginPath(); c.moveTo(bx-w/2,by); c.lineTo(bx+w/2,by); c.lineTo(bx+w/2,by-h); c.lineTo(bx-w/2,by-h); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(bx+w/2,by); c.lineTo(bx+w/2+dd*0.6,by-dd*0.5); c.lineTo(bx+w/2+dd*0.6,by-dd*0.5-h); c.lineTo(bx+w/2,by-h); c.closePath(); c.fill(); c.stroke();
        K.txt(c,'V = '+vn(d.V,0)+' cm³',bx,24,{a:'center',s:12,w:700}); } } },
  graph(st,p,recs){ const pts=[]; for(let x=0;x<=p.a/2;x+=p.a/200) pts.push([x,x*Math.pow(p.a-2*x,2)]); return {x0:0,x1:p.a/2,series:[{pts:pts,w:1.6}].concat(recs.length?[{type:'dot',pts:recs.map(r=>[r.x,r.V]),color:K.col(2)}]:[]),xlab:'x (cm)',ylab:'V (cm³)',legend:[['V(x) = x(a − 2x)²',K.col(1)]]}; },
  card:(p,d,lv,ctx)=>K.card(['V(x) = x(a − 2x)², 0 < x < a/2','V′(x) = (a − 2x)(a − 6x) = 0 ⇒ x = a/6','V<sub>max</sub> = 2a³/27 = '+ctx.f('Vo',d.Vo)]),
  explain(st,p,d,lv,ctx){ return [{t:T('Cắt ít thì hộp thấp, cắt nhiều thì đáy nhỏ: thể tích lớn nhất khi x = a/6 = {x}.',{x:ctx.f('xo',d.xo)})}]; },
  poe:[{q:'Tấm bìa cạnh 30 cm, cắt góc x bằng bao nhiêu để thể tích lớn nhất?',opts:[['5','5 cm'],['75','7,5 cm'],['10','10 cm']],ans:'5',need:3,why:'V′ = 0 tại x = a/6 = 5 cm, V<sub>max</sub> = 2000 cm³.'.replace(/<[^>]+>/g,''),mis:'Cắt một phần tư cạnh (7,5 cm) cho hộp cân đối nhất.'}],
  limits:['Bỏ qua độ dày của bìa','Tấm bìa hình vuông'] });

/* 31. Bảy cây cầu Königsberg, vẽ một nét */
const GRAPHS={ kb:{l:'Bảy cây cầu Königsberg',v:[[0.15,0.5],[0.5,0.15],[0.5,0.85],[0.85,0.5]],e:[[0,1],[0,1],[0,2],[0,2],[0,3],[1,3],[2,3]],n:['A','B','C','D']},
  env:{l:'Phong bì có nắp',v:[[0.2,0.85],[0.8,0.85],[0.8,0.45],[0.2,0.45],[0.5,0.12]],e:[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3],[3,4],[2,4]],n:['A','B','C','D','E']},
  sq:{l:'Hình vuông có hai đường chéo',v:[[0.2,0.2],[0.8,0.2],[0.8,0.8],[0.2,0.8]],e:[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3]],n:['A','B','C','D']},
  kb8:{l:'Königsberg thêm một cầu B – C',v:[[0.15,0.5],[0.5,0.15],[0.5,0.85],[0.85,0.5]],e:[[0,1],[0,1],[0,2],[0,2],[0,3],[1,3],[2,3],[1,2]],n:['A','B','C','D']},
  star:{l:'Ngôi sao năm cánh',v:[0,1,2,3,4].map(i=>[0.5+0.38*Math.cos(-PI/2+i*2*PI/5),0.5+0.38*Math.sin(-PI/2+i*2*PI/5)]),e:[[0,2],[2,4],[4,1],[1,3],[3,0]],n:['A','B','C','D','E']} };
const degOf=g=>{ const d=g.v.map(()=>0); g.e.forEach(e=>{ d[e[0]]++; d[e[1]]++; }); return d; };
R({ id:'toan.tc.konigsberg', q:'Có thể đi qua mỗi cây cầu đúng một lần (vẽ hình bằng một nét) không?',
  params:[{k:'g',l:'Đồ thị',opts:Object.keys(GRAPHS).map(k=>[k,GRAPHS[k].l]),def:'kb'}],
  qty:{nv:{l:'Số đỉnh',dec:0},ne:{l:'Số cạnh',dec:0},odd:{l:'Số đỉnh bậc lẻ',dec:0}}, show:['nv','ne','odd'],
  model:{ init(){ return {}; }, derived(st,p){ const g=GRAPHS[p.g], d=degOf(g), odd=d.filter(x=>x%2).length; return {valid:true,deg:d,nv:g.v.length,ne:g.e.length,odd:odd,euler:odd===0?'cycle':odd===2?'path':'none'}; } },
  views:{ macro(c,W,H,st,p,d){ const g=GRAPHS[p.g], P=q=>[24+q[0]*(W-48),18+q[1]*(H-36)], cnt={};
      g.e.forEach(e=>{ const k=Math.min(e[0],e[1])+'-'+Math.max(e[0],e[1]); const i=cnt[k]=(cnt[k]||0)+1; const A=P(g.v[e[0]]), Bq=P(g.v[e[1]]), mx=(A[0]+Bq[0])/2, my=(A[1]+Bq[1])/2, dx=Bq[0]-A[0], dy=Bq[1]-A[1], L=Math.hypot(dx,dy), off=(i-1)*(i%2?1:-1)*0+((i===2)?28:(i===3)?-28:0); c.strokeStyle=K.ink(); c.lineWidth=2.2; c.beginPath(); c.moveTo(A[0],A[1]); c.quadraticCurveTo(mx-dy/L*off,my+dx/L*off,Bq[0],Bq[1]); c.stroke(); });
      g.v.forEach((q,i)=>{ const A=P(q), odd=d.deg[i]%2; K.dot(c,A[0],A[1],14,odd?K.col(2):K.col(3)); K.txt(c,g.n[i],A[0],A[1],{a:'center',s:12,w:700,c:'#fff'}); K.txt(c,T('bậc')+' '+d.deg[i],A[0],A[1]+24,{a:'center',s:10,c:K.mut()}); }); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Bậc của đỉnh = số cạnh đi ra từ đỉnh đó')),esc(T('Đồ thị liên thông vẽ được bằng một nét ⇔ có 0 hoặc 2 đỉnh bậc lẻ (Euler)'))]),
  explain(st,p,d,lv,ctx){ return [{ext:d.euler==='cycle',t:d.euler==='cycle'?T('Mọi đỉnh đều bậc chẵn: vẽ được một nét, bắt đầu ở đỉnh nào cũng được và quay về chỗ cũ.'):d.euler==='path'?T('Có đúng 2 đỉnh bậc lẻ: vẽ được một nét, phải bắt đầu ở một đỉnh bậc lẻ và kết thúc ở đỉnh bậc lẻ còn lại.'):T('Có {n} đỉnh bậc lẻ (nhiều hơn 2): không thể vẽ bằng một nét.',{n:d.odd})},{t:T('Mỗi lần đi qua một đỉnh dùng hai cạnh (vào và ra) nên đỉnh ở giữa đường đi phải có bậc chẵn.')}]; },
  poe:[{q:'Có đi được qua 7 cây cầu Königsberg, mỗi cầu đúng một lần không?',opts:[['y','Có'],['n','Không'],['dep','Tùy chỗ xuất phát']],ans:'n',need:0,why:'Cả bốn vùng đất đều có bậc lẻ (3, 3, 3, 5) nên không có đường đi Euler.',mis:'Thử đủ nhiều cách thì sẽ tìm được.'}],
  limits:['Mỗi vùng đất là một đỉnh, mỗi cây cầu là một cạnh','Đồ thị liên thông'] });

/* 32. Đường đi ngắn nhất (Dijkstra) */
const DG={ n:['A','B','C','D','E','F'], v:[[0.08,0.5],[0.35,0.15],[0.35,0.85],[0.65,0.15],[0.65,0.85],[0.92,0.5]], e:[[0,1,4],[0,2,2],[1,2,1],[1,3,5],[2,4,9],[2,3,8],[3,4,2],[3,5,6],[4,5,3]] };
function dijk(src,steps){ const n=DG.n.length, d=Array(n).fill(Infinity), done=Array(n).fill(false), prev=Array(n).fill(-1); d[src]=0; let k=0;
  while(k<steps){ let u=-1; for(let i=0;i<n;i++) if(!done[i]&&d[i]<Infinity&&(u<0||d[i]<d[u])) u=i; if(u<0) break; done[u]=true; DG.e.forEach(e=>{ const v=e[0]===u?e[1]:e[1]===u?e[0]:-1; if(v>=0&&!done[v]&&d[u]+e[2]<d[v]){ d[v]=d[u]+e[2]; prev[v]=u; } }); k++; }
  return {d,done,prev,k}; }
R({ id:'toan.tc.dijkstra', time:'gen', rate:1, q:'Tìm đường đi ngắn nhất từ A đến F bằng cách nào mà không phải thử mọi đường?',
  params:[{k:'s',l:'Đỉnh xuất phát',opts:DG.n.map((x,i)=>[i,x]),def:0},{k:'t',l:'Đỉnh đích',opts:DG.n.map((x,i)=>[i,x]),def:5},{k:'batch',l:'Số bước mỗi lượt',opts:[[1,'1 bước']],def:1}],
  qty:{n:{l:'Số đỉnh đã chốt',dec:0},dt:{l:'Độ dài đường đi ngắn nhất tới đích',dec:0}}, show:['n','dt'],
  model:{ init(){ return {n:0}; }, step(st,p){ if(st.n<DG.n.length) st.n++; },
    derived(st,p){ const r=dijk(+p.s,st.n), full=dijk(+p.s,99); return {valid:true,r:r,n:st.n,dt:r.done[+p.t]?r.d[+p.t]:null,best:full.d[+p.t],path:(()=>{ const P=[]; let u=+p.t; while(u>=0){ P.unshift(u); u=full.prev[u]; } return P; })()}; },
    done(st){ return st.n>=DG.n.length; } },
  views:{ macro(c,W,H,st,p,d){ const P=q=>[20+q[0]*(W-40),20+q[1]*(H-40)], fin=st.n>=DG.n.length, onP=(a,b)=>{ const i=d.path.indexOf(a); return fin&&i>=0&&(d.path[i+1]===b||d.path[i-1]===b); };
      DG.e.forEach(e=>{ const A=P(DG.v[e[0]]), Bq=P(DG.v[e[1]]); K.seg(c,A[0],A[1],Bq[0],Bq[1],onP(e[0],e[1])?K.col(2):K.mut(),onP(e[0],e[1])?4:1.6); K.txt(c,String(e[2]),(A[0]+Bq[0])/2+6,(A[1]+Bq[1])/2-6,{s:12,w:700}); });
      DG.v.forEach((q,i)=>{ const A=P(q), dn=d.r.done[i]; K.dot(c,A[0],A[1],16,dn?K.col(3):K.panel(),K.ink()); K.txt(c,DG.n[i],A[0],A[1],{a:'center',s:13,w:700,c:dn?'#fff':K.ink()}); const dv=d.r.d[i]; K.txt(c,dv===Infinity?'∞':String(dv),A[0],A[1]-26,{a:'center',s:11,w:700,c:K.col(2)}); }); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Mỗi bước: chốt đỉnh chưa chốt có nhãn nhỏ nhất, rồi cập nhật nhãn các đỉnh kề: d(v) = min(d(v), d(u) + w(u, v))'))+K.mr()]),
  explain(st,p,d,lv,ctx){ const L=[{ext:1,t:T('Đã chốt {n} đỉnh (tô xanh). Nhãn đỏ là độ dài đường đi ngắn nhất tìm được tới lúc này.',{n:d.n})}]; if(st.n>=DG.n.length) L.push({t:T('Đường đi ngắn nhất: {p}, độ dài {l}.',{p:d.path.map(i=>DG.n[i]).join(' → '),l:d.best})}); return L; },
  poe:[{q:'Đường ngắn nhất từ A đến F có độ dài bao nhiêu?',opts:[['12','12'],['13','13'],['15','15']],ans:'13',need:0,why:'A → C → B → D → E → F: 2 + 1 + 5 + 2 + 3 = 13.',mis:'Đường qua ít cạnh nhất là ngắn nhất: A → B → D → F qua 3 cạnh nhưng dài 4 + 5 + 6 = 15.'}],
  limits:['Độ dài các cạnh dương','Đồ thị vô hướng 6 đỉnh, 9 cạnh'] });

/* 33. Ước lượng số π (Monte Carlo) */
EXP({ id:'toan.xs.uoc-luong-pi', q:'Rắc ngẫu nhiên các điểm vào hình vuông, có ước lượng được số π không?',
  params:[], keep:true, show:['n','k','f','est'], qty:{f:{l:'Tỉ lệ điểm trong hình tròn k/n',dec:4},p:{l:'π/4',dec:4},est:{l:'Ước lượng π ≈ 4k/n',dec:4}},
  draw:r=>[r()*2-1,r()*2-1], key:o=>o[0]*o[0]+o[1]*o[1]<=1?'in':'out', hit:o=>o[0]*o[0]+o[1]*o[1]<=1, P:()=>PI/4,
  macro(c,W,H,st,p){ const s=Math.min(W,H)-40, ox=(W-s)/2, oy=20; c.strokeStyle=K.ink(); c.strokeRect(ox,oy,s,s); c.beginPath(); c.arc(ox+s/2,oy+s/2,s/2,0,7); c.stroke();
    st.pts.forEach(q=>{ c.fillStyle=q[0]*q[0]+q[1]*q[1]<=1?K.col(3):K.col(2); c.fillRect(ox+(q[0]+1)/2*s-1,oy+(q[1]+1)/2*s-1,2.2,2.2); });
    K.txt(c,'n = '+st.n+'   k = '+st.k+'   π ≈ '+(st.n?vn(4*st.k/st.n,4):'—'),12,12,{s:12,w:600,c:K.mut()}); },
  secondName:'Ước lượng π theo n',
  second(c,W,H,st){ const h=st.hist; if(!h.length) return; const n=st.n, F=K.frame(c,W,H,{x0:0,x1:Math.max(10,n),y0:2.6,y1:3.7},{m:30,xl:'n',yl:'π'}); K.seg(c,F.X(0),F.Y(PI),F.X(Math.max(10,n)),F.Y(PI),K.col(2),1.4,[6,4]); c.strokeStyle=K.col(1); c.lineWidth=2; c.beginPath(); h.forEach((q,i)=>{ const y=Math.max(2.6,Math.min(3.7,4*q[1])); i?c.lineTo(F.X(q[0]),F.Y(y)):c.moveTo(F.X(q[0]),F.Y(y)); }); c.stroke(); },
  card:(p,d,ctx)=>['P('+esc(T('điểm rơi trong hình tròn'))+') = '+esc(T('diện tích hình tròn'))+' / '+esc(T('diện tích hình vuông'))+' = πr² / (2r)² = π/4','π ≈ 4 · k / n'],
  extra:(st,p,d)=>[{t:T('Ước lượng hiện tại π ≈ {e} (sai lệch {x} so với 3,1416).',{e:vn(4*d.f,4),x:vn(abs(4*d.f-PI),4)})}],
  poe:[{q:'Tỉ lệ số điểm rơi trong hình tròn tiến tới số nào?',opts:[['pi4','π/4 ≈ 0,785'],['half','0,5'],['pi','π']],ans:'pi4',need:1,why:'Tỉ lệ bằng tỉ số diện tích hình tròn và hình vuông: π/4.',mis:'Một nửa số điểm rơi trong hình tròn.'}],
  limits:['Điểm rơi ngẫu nhiên, phân bố đều trong hình vuông','Số ngẫu nhiên của máy tính có hạt giống cố định khi mở lại cấu hình'] });

MPS2.KT={quart,medOf,gnStat,tStat,parseNums,solidM,rndM,toaM,triM,vecM,conM,laiM,gopM,riem,dijk,degOf,GRAPHS,ways,biP,cdP,cardP,ways};
MPS2.X=Object.assign(MPS2.X||{},{CDEV,CARD,vAng,VCOL,CLS,TEMP,GN,SNAME,solidV,TRI,FNS,RFN,laiM,QH,GRAPHS,DG});
})();
