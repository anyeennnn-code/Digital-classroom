/* ===== Mô phỏng tách theo lớp, đợt 3: mười hai bài Toán, hai bài Sinh học (docs/mo-phong/SPEC-TACH-LOP.md mục 5) =====
   Chỉ khai báo phần khác bài gốc vào MP_KHAC; tach_lop.js (nạp sau) dựng bài con. Cách ghi từng trường xem đầu tệp tach_lop.js.
   Hình dùng bộ vẽ MPS2.VE của ve_mp.js (sân khấu cao 400 đơn vị); bảng, sơ đồ vẽ thẳng trên khung với cỡ chữ ít nhất 12. */
(function(){
if(!window.PHS_FLAGS||!PHS_FLAGS.mophong_tach_lop||!PHS_FLAGS.giao_dien_moi||!window.MPS2||!window.MPK||!window.MP_TACH) return;
const vn=MPS2.vn, K=MPK, T=K.T, REG=MPS2.REG, X=MPS2.X, V=MPS2.VE, PI=Math.PI, D2R=PI/180, {sin,cos,abs,min,max,floor,round,sqrt,pow}=Math;
const goc=id=>{ const r=REG[id]; return r.goc0||r; }, noi=L=>L.map(t=>({t:T(t)})), G=e=>({toanpad:'graph',expr:e}), so=v=>String(+(+v).toPrecision(12));
const nen=(c,W,H)=>{ c.fillStyle=css('--surface'); c.fillRect(0,0,W,H); }, co=(W,k)=>max(12,min(14,W/(k||34)));
const XANH='#1E8E4E', XDAM='#14663A';
/* ---- Toán 8: đồ thị xác suất thực nghiệm theo số lần thử, nét đứt là xác suất P của biến cố (dùng cả ở tach_lop.js) ---- */
K.doThiXS=(c,W,H,st,P,truc)=>{ nen(c,W,H); const s=12, h=st.hist, n=max(10,st.n), y1=min(1,max(P*2,.3)), l=44, r=W-14, t=46, b=H-40, x=v=>l+(r-l)*v/n, Y=v=>b-(b-t)*min(v,y1)/y1, q=K.nice(y1/4), m=K.nice(n/4);
  for(let v=0;v<=y1+1e-9;v+=q){ K.seg(c,l,Y(v),r,Y(v),K.line(),1); K.txt(c,vn(v,q<.1?2:1),l-6,Y(v),{a:'right',s:s,c:K.mut()}); }
  for(let v=m;v<=n+1e-9;v+=m) K.txt(c,vn(v,0),x(v),b+13,{a:'center',s:s,c:K.mut()});
  K.seg(c,l,t,l,b,K.ink(),1.3); K.seg(c,l,b,r,b,K.ink(),1.3); K.txt(c,T(truc||'Số lần gieo'),(l+r)/2,H-10,{a:'center',s:s,w:600});
  K.seg(c,l,Y(P),r,Y(P),K.col(2),1.8,[6,5]);
  c.save(); c.beginPath(); c.rect(l,t-2,r-l,b-t+4); c.clip(); c.strokeStyle=K.col(1); c.lineWidth=2.2; c.lineJoin='round'; c.beginPath(); h.forEach((v,i)=>i?c.lineTo(x(v[0]),Y(v[1])):c.moveTo(x(v[0]),Y(v[1]))); c.stroke(); c.restore();
  K.seg(c,12,14,30,14,K.col(1),2.4); K.txt(c,T('Xác suất thực nghiệm'),36,14,{s:s,w:600}); K.seg(c,12,32,30,32,K.col(2),1.8,[6,5]); K.txt(c,T('Xác suất của biến cố'),36,32,{s:s,w:600}); };
if(!V) return; /* giao diện cũ không có bộ vẽ V3: mười bốn bài đợt 3 giữ nguyên bài gốc, không tách */
/* phân số chưa rút gọn, kèm dạng rút gọn nếu có */
const phanSo=(a,b)=>{ const g=K.gcd(a,b)||1; return a+'/'+b+(a&&g>1?' = '+(b/g===1?a/g:a/g+'/'+b/g):''); };
/* bài tính một lần, không chạy theo thời gian */
const TINH=f=>({init:()=>({t:0}),step(){},done:()=>true,derived:f});

/* ---- Bảng kiểm đếm dùng chung cho ba bài Toán 6: R = [[nhãn, số lần, đang đếm?, màu?]] ---- */
function kiemDem(c,W,H,R,n){ nen(c,W,H); const s=co(W), t=s*2.6, dh=min(s*3.4,(H-t-8)/R.length), x1=W*.27, x2=W*.66, x3=W*.77, x4=W-10;
  K.txt(c,T('Kết quả'),12,s*1.3,{s:s,w:700}); K.txt(c,T('Kiểm đếm'),x1,s*1.3,{s:s,w:700}); K.txt(c,T('Số lần'),x3,s*1.3,{a:'center',s:s,w:700}); K.txt(c,'k/n',x4,s*1.3,{a:'right',s:s,w:700}); K.seg(c,8,t-s*.3,W-8,t-s*.3,K.ink(),1.4);
  R.forEach((r,i)=>{ const y=t+dh*i, m=y+dh/2; if(r[2]){ c.fillStyle='rgba(30,142,78,.16)'; c.fillRect(8,y+1,W-16,dh-2); } if(r[3]) K.dot(c,18,m,s*.45,r[3],K.line()); K.txt(c,r[0],r[3]?18+s:12,m,{s:s,w:r[2]?700:600}); K.txt(c,String(r[1]),x3,m,{a:'center',s:s,w:700}); K.txt(c,n?r[1]+'/'+n:'–',x4,m,{a:'right',s:s,w:r[2]?700:600}); K.seg(c,8,y+dh,W-8,y+dh,K.line(),1);
    const nh=Math.ceil(r[1]/5), g=min(s*2,(x2-x1)/max(1,nh)), u=g*.17, h=min(dh*.3,s*.75); for(let j=0;j<r[1];j++){ const q=floor(j/5), k=j%5, x=x1+q*g+3; if(k<4) K.seg(c,x+k*u,m-h,x+k*u,m+h,K.ink(),1.7); else K.seg(c,x-u*.7,m+h*.7,x+u*3.7,m-h*.7,K.ink(),1.7); } }); }
const LUOT=[[1,'1 lần'],[10,'10 lần']], TOI=[[20,'20 lần'],[50,'50 lần'],[100,'100 lần']];
const HAN6=(l1,l2)=>({batch:{l:l1||'Số lần mỗi lượt',opts:LUOT,def:10},nmax:{l:l2||'Dừng sau',opts:TOI,def:100}});
const QTY6={n:{l:'Tổng số lần (n)',dec:0},k:{l:'Số lần của kết quả đang đếm (k)',dec:0},ps:{l:'Xác suất thực nghiệm k/n'}};
const THE6=()=>K.card([esc(T('Xác suất thực nghiệm'))+' = '+esc(T('số lần của kết quả đang đếm'))+' / '+esc(T('tổng số lần'))+' = k / n']);
const NOI6=(ten,st,d)=>[{t:T('Trong {n} lần, {t} có {k} lần. Xác suất thực nghiệm là {p}.',{n:d.n,t:T(ten),k:d.k,p:d.ps})},{t:T(d.n<30?'Làm lại từ đầu thì số lần đếm được có thể khác, vì kết quả từng lần là ngẫu nhiên.':'Các số ở cột kiểm đếm cộng lại bằng tổng số lần.')}];
const CHUA='Chưa có lần nào: bấm Chạy hoặc Thêm một lượt.';
/* phép thử có số(p) kết quả cùng khả năng, đếm kết quả thứ gan(p) */
const demModel=(num,gan)=>({ init:(p,seed)=>({n:0,k:0,last:null,cnt:new Array(num(p)).fill(0),hist:[],r:K.rng(seed)}), step(st,p){ if(st.n>=p.nmax) return; const o=floor(st.r()*num(p)); st.n++; st.cnt[o]++; st.last=o; st.k=st.cnt[gan(p)]; },
  derived(st){ return st.n?{valid:true,n:st.n,k:st.k,ps:phanSo(st.k,st.n)}:{valid:false,why:CHUA}; }, done:(st,p)=>st.n>=p.nmax });
const nk=(c,st)=>V.plate(c,24+66*V.fk(),30*max(1,V.fk()*.8),0,'n = '+st.n+'   k = '+st.k);

const NOI8=(d,ctx)=>[{t:d.n<30?T('Mới thử {n} lần: xác suất thực nghiệm còn thay đổi nhiều, chưa thể kết luận.',{n:d.n}):T('Sau {n} lần thử, xác suất thực nghiệm là {f}; xác suất của biến cố là {p}; chênh lệch {d}.',{n:d.n,f:ctx.n('f',d.f),p:ctx.n('p',d.p),d:ctx.n('dd',d.dd)})},{t:T('Số lần thử càng lớn, xác suất thực nghiệm càng gần xác suất của biến cố.')}];
const QTY8={f:{l:'Xác suất thực nghiệm k/n',dec:3},p:{l:'Xác suất của biến cố',dec:3},dd:{l:'Chênh lệch',dec:3}};
/* đồ thị của bài gốc, chữ theo Toán 8 */
const dt8=id=>(st,p)=>{ const g=goc(id).graph(st,p); return g&&Object.assign(g,{xlab:T('Số lần thử'),ylab:T('Xác suất thực nghiệm'),legend:[[T('Thực nghiệm'),K.col(1)],[T('Xác suất của biến cố'),K.col(2)]]}); };

/* ---- ô kết quả: xanh là thuận lợi ---- */
const o1=(c,x,y,w,h,t,on,s,mau)=>{ K.rr(c,x,y,w,h,6); c.fillStyle=on?XANH:K.panel(); c.fill(); c.strokeStyle=on?XDAM:K.line(); c.lineWidth=on?2:1; c.stroke(); K.txt(c,t,x+w/2,y+h/2,{a:'center',s:s,w:on?700:500,c:on?'#fff':mau||K.ink()}); };

/* ---- Bài 34, Toán 11. Sơ đồ hình cây rút hai viên bi ---- */
const biLa=p=>{ const n=p.r+p.b; return [['r','r',p.r,p.r-1],['r','b',p.r,p.b],['b','r',p.b,p.r],['b','b',p.b,p.b-1]].map(q=>({a:q[0],b:q[1],m:q[2],k:q[3],t:q[2]*q[3],n:n})); };
const biCo=(e,q)=>e==='rr'?q.a==='r'&&q.b==='r':e==='same'?q.a===q.b:q.a!==q.b;
function cayBi(c,W,H,st,p){ nen(c,W,H); const s=co(W,36), n=p.r+p.b, mau=q=>q==='r'?'#D92D20':'#1C6FC4', t=s*3.2, b=H-s*3, x0=14, x1=W*.31, x2=W*.60, yo=(t+b)/2, L=biLa(p), Y=i=>t+(b-t)*(i+.5)/4, y1=[(Y(0)+Y(1))/2,(Y(2)+Y(3))/2];
  K.txt(c,T('Viên thứ nhất'),x1,s*1.3,{a:'center',s:s,w:700}); K.txt(c,T('Viên thứ hai'),x2,s*1.3,{a:'center',s:s,w:700});
  const nhan=(xa,ya,xb,yb,z,on)=>{ const x=(xa+xb)/2, y=(ya+yb)/2; c.font='700 '+s+'px '+css('--f-body'); const w=c.measureText(z).width+8; c.fillStyle=css('--surface'); c.fillRect(x-w/2,y-s*.7,w,s*1.4); K.txt(c,z,x,y,{a:'center',s:s,w:700,c:on?K.col(3):K.mut()}); };
  [0,1].forEach(i=>{ const on=L.slice(i*2,i*2+2).some(q=>biCo(p.e,q)&&q.t>0); K.seg(c,x0,yo,x1,y1[i],on?XANH:K.mut(),on?2.6:1.3); nhan(x0,yo,x1,y1[i],(i?p.b:p.r)+'/'+n,on); });
  L.forEach((q,i)=>{ const on=biCo(p.e,q)&&q.t>0, f=floor(i/2); K.seg(c,x1,y1[f],x2,Y(i),on?XANH:K.mut(),on?2.6:1.3,q.k?[]:[4,4]); nhan(x1,y1[f],x2,Y(i),q.k+'/'+(n-1),on); });
  K.dot(c,x0,yo,4,K.ink()); [0,1].forEach(i=>K.dot(c,x1,y1[i],s*.8,mau(i?'b':'r'),'#fff')); L.forEach((q,i)=>{ const on=biCo(p.e,q); K.dot(c,x2,Y(i),s*.8,mau(q.b),'#fff'); K.txt(c,phanSo(q.t,n*(n-1)).split(' = ')[0],x2+s*1.4,Y(i)-s*.7,{s:s,w:on?700:600,c:on?K.col(3):K.ink()}); K.txt(c,T(q.a==='r'?(q.b==='r'?'đỏ, đỏ':'đỏ, xanh'):(q.b==='r'?'xanh, đỏ':'xanh, xanh')),x2+s*1.4,Y(i)+s*.7,{s:s,c:K.mut()}); });
  const C=L.filter(q=>biCo(p.e,q)); K.txt(c,'P = '+(C.length>1?C.map(q=>q.t+'/'+n*(n-1)).join(' + ')+' = ':'')+phanSo(C.reduce((a,q)=>a+q.t,0),n*(n-1)),W/2,H-s*1.1,{a:'center',s:s+1,w:700}); }

/* ---- Bài 35, Toán 9. Bảng 12 kết quả ---- */
function bang12(c,W,H,st,p){ nen(c,W,H); const s=co(W), l=s*4.6, t=s*5, cw=(W-l-8)/6, ch=min((H-t-10)/2,W*.2); K.txt(c,T('Hàng: đồng xu (S: sấp, N: ngửa) · Cột: xúc xắc'),10,s*1.3,{s:min(s,W/30)<12?12:s*.95,w:600,c:K.mut()});
  for(let j=1;j<=6;j++) K.txt(c,String(j),l+cw*(j-.5),t-s,{a:'center',s:s*1.1,w:700});
  [0,1].forEach(i=>{ K.txt(c,T(i?'Ngửa':'Sấp'),l-8,t+ch*(i+.5),{a:'right',s:s*1.05,w:700}); for(let j=1;j<=6;j++) o1(c,l+cw*(j-1)+2,t+ch*i+2,cw-4,ch-4,'('+(i?'N':'S')+'; '+j+')',X.CDEV[p.e].h([i,j]),s); }); }
const dem12=e=>{ const L=[]; for(let i=0;i<2;i++) for(let j=1;j<=6;j++) if(X.CDEV[e].h([i,j])) L.push('('+(i?'N':'S')+'; '+j+')'); return L; };

/* ---- Bài 65, Toán 9. Liệt kê các trường hợp ---- */
const demEV=ev=>{ const E=X.EV[ev]; let k=0; for(let i=0;i<E.n;i++) if(E.hit(i)) k++; return [k,E.n]; };
function lietKe(c,W,H,st,p){ nen(c,W,H); const E=X.EV[p.ev], s=co(W), t=s*3, q=demEV(p.ev), R=E.tool==='card'?4:E.n>4?2:E.n>2?2:1, C=E.n/R, la=E.tool==='card'?W/13.6:W, cw=(W-16)/C, ch=min((H-t-s*2.4)/R,s*5);
  K.txt(c,T('Các trường hợp có thể; ô xanh là trường hợp thuận lợi'),8,s*1.3,{s:s*.95<12?12:s*.95,w:600,c:K.mut()});
  for(let i=0;i<E.n;i++){ const r=floor(i/C), k=i%C, nh=E.tool==='coin'?T(i?'Ngửa':'Sấp'):E.tool==='die'?String(i+1):E.tool==='spin'?T(['Đỏ','Lục','Lam','Cam'][i]):['A','2','3','4','5','6','7','8','9','10','J','Q','K'][k]; const x=8+cw*k, y=t+ch*r, on=E.hit(i);
    if(E.tool==='card'){ K.rr(c,x+1,y+2,cw-2,ch-4,4); c.fillStyle=on?XANH:K.panel(); c.fill(); c.strokeStyle=on?XDAM:K.line(); c.lineWidth=on?2:1; c.stroke(); const m=on?'#fff':r<2?(css('--ink')&&K.col(2)):K.ink(); K.txt(c,nh,x+cw/2,y+ch*.32,{a:'center',s:12,w:700,c:m}); K.txt(c,['♥','♦','♣','♠'][r],x+cw/2,y+ch*.70,{a:'center',s:12,c:m}); } else o1(c,x+3,y+3,cw-6,ch-6,nh,on,s*1.15); }
  K.txt(c,T('{w} trường hợp thuận lợi trong {n} trường hợp có thể',{w:q[0],n:q[1]}),W/2,min(H-s,t+ch*R+s*1.3),{a:'center',s:s,w:700}); }

/* ---- Bài 37, Toán 6. Độ rộng ô đỏ; ba ô còn lại chia đều phần còn lại ---- */
const vqP=p=>{ const a=(360-p.a1)/3; return Object.assign({},p,{a2:a,a3:a}); };

/* ---- Bài 39. Bảng, biểu đồ tần số tương đối ---- */
const pt=(v,n)=>v/n*100, nhom=(g,i)=>'['+vn(g.a+i*g.h,0)+'; '+vn(g.a+(i+1)*g.h,0)+')';
const bieuDo=V.ve(V.brd,(c,w,st,p,d)=>{ const g=d.g, n=g.f.length, mx=max(...g.f.map(v=>pt(v,d.n))), F=V.ax(c,[70,48,w-40,326],{x0:0,x1:n,y0:0,y1:mx*1.18},{ticks:false,O:false,grid:false}), s=K.nice(mx/4), Y=F.Y, x=F.X;
  for(let v=s;v<=mx*1.15;v+=s){ K.seg(c,x(0),Y(v),x(n),Y(v),'rgba(110,140,170,.35)',1); V.hl(c,vn(v,s<1?1:0),x(0)-8,Y(v),{a:'right',s:12,w:600}); }
  if(p.bd==='cot') g.f.forEach((v,i)=>{ const a=x(i), b=x(i+1), y=Y(pt(v,d.n)); c.fillStyle='rgba(62,130,204,.55)'; c.fillRect(a,y,b-a,Y(0)-y); c.strokeStyle=V.dk()?'#A9CDF0':'#1D5C9E'; c.lineWidth=2; c.strokeRect(a,y,b-a,Y(0)-y); V.hl(c,vn(pt(v,d.n),1),(a+b)/2,y-13,{a:'center',s:13}); });
  else { const P=g.f.map((v,i)=>[x(i+.5),Y(pt(v,d.n))]); V.line(c,P,'#D9682A',3.4); P.forEach((q,i)=>{ V.mk(c,q[0],q[1],'brass','',0,0,6); V.hl(c,vn(pt(g.f[i],d.n),1),q[0],q[1]-18,{a:'center',s:13}); }); }
  F.axes(); for(let i=0;i<=n;i++) if(p.bd==='cot') V.hl(c,vn(g.a+i*g.h,0),x(i),Y(0)+15,{a:'center',s:12.5,w:600}); else if(i<n) V.hl(c,vn(g.a+(i+.5)*g.h,g.h%2?1:0),x(i+.5),Y(0)+15,{a:'center',s:12.5,w:600});
  V.hl(c,T('Tần số tương đối (%)'),24,36,{s:13}); V.cap(c,T(X.GN[p.g].l)+(p.bd==='cot'?'':' – '+T('giá trị đại diện của nhóm')),w/2,Y(0)+36,{s:13}); });
function bangTS(c,W,H,st,p,d){ nen(c,W,H); const g=d.g, s=co(W), m=g.f.length, t=s*3.6, dh=min(s*2.4,(H-t-6)/(m+1)), x2=W*.54, x3=W-12;
  K.txt(c,T('Nhóm'),12,s*1.7,{s:s,w:700}); K.txt(c,T('Tần số'),x2,s*1.7,{a:'right',s:s,w:700}); K.txt(c,T('Tần số tương đối'),x3,s*1.7,{a:'right',s:s,w:700}); K.seg(c,8,t-s*.6,W-8,t-s*.6,K.ink(),1.4);
  for(let i=0;i<=m;i++){ const y=t+dh*(i+.4), W1=i===m?700:500; if(i===m) K.seg(c,8,y-dh/2,W-8,y-dh/2,K.ink(),1.2); K.txt(c,i<m?nhom(g,i):T('Tổng'),12,y,{s:s,w:W1}); K.txt(c,String(i<m?g.f[i]:d.n),x2,y,{a:'right',s:s,w:W1}); K.txt(c,(i<m?vn(pt(g.f[i],d.n),1):'100')+' %',x3,y,{a:'right',s:s,w:i<m?700:700}); } }
/* tứ phân vị của mẫu số liệu ghép nhóm: phân vị mức q */
const tuPV=(g,n,q)=>{ let C=0; for(let i=0;i<g.f.length;i++){ if(C+g.f[i]>=n*q-1e-9) return g.a+i*g.h+(n*q-C)/g.f[i]*g.h; C+=g.f[i]; } };

/* ---- Bài 43. Khối đa diện: mặt nhìn thấy, cạnh khuất tính theo hướng nhìn nên đúng cả khi đỉnh chóp lệch ---- */
const NHIN=[-.46,1,-.36];
function khoi(c,t,v,ox,by,s){ const F=V.FACE[t], P=q=>[ox+(q[0]+q[1]*.46)*s,by-(q[2]+q[1]*.36)*s], tam=[0,1,2].map(k=>v.reduce((a,q)=>a+q[k],0)/v.length), E={};
  const M=F.map((f,i)=>{ const A=v[f[0]], B=v[f[1]], C=v[f[2]], u=[0,1,2].map(k=>B[k]-A[k]), w=[0,1,2].map(k=>C[k]-A[k]); let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]; if(n.reduce((a,x,k)=>a+x*(tam[k]-A[k]),0)>0) n=n.map(x=>-x); const thay=n.reduce((a,x,k)=>a+x*NHIN[k],0)<-1e-9; f.forEach((a,j)=>{ const b=f[(j+1)%f.length], k=min(a,b)+'-'+max(a,b); E[k]=E[k]||thay; }); return {f:f,thay:thay,day:i===0}; });
  M.sort((a,b)=>a.thay-b.thay).forEach((m,i)=>{ const Q=m.f.map(k=>P(v[k])), x=Q.map(q=>q[0]), y=Q.map(q=>q[1]), col=m.day?'#E0A94E':['#5E9BDA','#3E82CC','#7DB3E8'][i%3]; V.poly(c,Q,V.lin(c,min(...x),min(...y),max(...x),max(...y),[[0,V.rgba(V.mix(col,45),.46)],[1,V.rgba(col,.52)]])); });
  Object.keys(E).forEach(k=>{ const [a,b]=k.split('-').map(i=>P(v[i])); if(E[k]) V.line(c,[a,b],V.lab(),2.8); else V.dsh(c,[a,b],V.lab(),1.6); }); return P; }
/* bao của các khối trên hình: [trái, phải, dưới, trên] theo đơn vị đo */
const bao=v=>{ const x=v.map(q=>q[0]+q[1]*.46), y=v.map(q=>q[2]+q[1]*.36); return [min(...x),max(...x),min(...y),max(...y)]; };
const cm=v=>vn(v,1);
const lechV=p=>{ const g=X.solidV(p), v=g.v.map(q=>q.slice()); if(p.t.startsWith('chop')) v[v.length-1][0]+=+p.lech||0; return v; };
const TL={lt3:'Hình lăng trụ đứng đáy tam giác đều',hhcn:'Hình lăng trụ đứng đáy hình chữ nhật'}, TC={chop4:'Hình chóp tứ giác đều',chop3:'Hình chóp tam giác đều'}, T11={chop4:'Hình chóp đáy hình vuông',chop3:'Hình chóp đáy tam giác đều',lt3:'Hình lăng trụ đáy tam giác đều',hhcn:'Hình hộp chữ nhật'}, opt=o=>Object.keys(o).map(k=>[k,o[k]]);
const hinhSo=V.ve(V.room,(c,w,st,p,d)=>{ const v1=X.solidV(p).v, t2=p.t==='chop4'?'hhcn':'lt3', v2=X.solidV({t:t2,a:p.a,b:p.a,h:p.h}).v, B=bao(v2), rong=B[1]-B[0], s=min((w-90)/2/rong,236/(B[3]-B[2])), by=322+B[2]*s, xa=w*.25-(B[0]+B[1])/2*s, xb=w*.75-(B[0]+B[1])/2*s, hb=dkC();
  V.ground(c,w*.25,332,rong*s*.5); V.ground(c,w*.75,332,rong*s*.5); const P=khoi(c,p.t,v1,xa,by,s); khoi(c,t2,v2,xb,by,s);
  const S=P(v1[v1.length-1]), O=P([p.a/2,p.t==='chop4'?p.a/2:p.a*sqrt(3)/6,0]), M=P([p.a/2,0,0]); V.dsh(c,[S,O],'#D92D20',2.2); V.line(c,[S,M],V.PU(),2.6); V.ball(c,O[0],O[1],3.6,'red'); V.hl(c,'h',O[0]+8,(S[1]+O[1])/2+6,{c:K.col(2),h:hb}); V.hl(c,'d',(S[0]+M[0])/2-8,(S[1]+M[1])/2+10,{a:'right',c:V.PU(),h:hb});
  V.cap(c,T('Hình chóp đều'),w*.25,28,{s:14,w:700}); V.cap(c,'V = '+vn(d.V,1)+' cm³',w*.25,28+20*V.fk(),{s:14,w:700,c:K.col(2)}); V.cap(c,T('Lăng trụ cùng đáy, cùng h'),w*.75,28,{s:14,w:700}); V.cap(c,'V = '+vn(d.Vl,1)+' cm³',w*.75,28+20*V.fk(),{s:14,w:700,c:K.col(2)});
  V.cap(c,'a = '+cm(p.a)+' cm; h = '+cm(p.h)+' cm; '+T('trung đoạn')+' d = '+vn(d.d,2)+' cm',w/2,372,{s:13.5}); });
const dkC=()=>V.dk()?'#22303E':'#EAF1F6';
const hinhLech=V.ve(V.room,(c,w,st,p,d)=>{ const v=lechV(p), ch=p.t.startsWith('chop'), S=v[v.length-1], yb=p.t==='chop4'?p.a/2:p.a*sqrt(3)/6, H0=ch?[S[0],S[1],0]:null, B=bao(ch?v.concat([H0]):v), s=min((w-200)/(B[1]-B[0]),262/(B[3]-B[2])), by=334+B[2]*s, ox=w/2-(B[0]+B[1])/2*s, hb=dkC();
  V.ground(c,w/2,342,(B[1]-B[0])*s*.55); const P=khoi(c,p.t,v,ox,by,s);
  if(ch){ const a=P(S), h=P(H0), O=P([p.a/2,yb,0]); if(p.lech) V.dsh(c,[O,h],K.mut(),1.6,[3,4]); V.dsh(c,[a,h],'#D92D20',2.6); const q=9; V.line(c,[[h[0]-q,h[1]],[h[0]-q,h[1]-q],[h[0],h[1]-q]],'#D92D20',1.6); V.ball(c,h[0],h[1],4.5,'red'); V.ball(c,a[0],a[1],4.5,'steel'); V.hl(c,'S',a[0],a[1]-14,{a:'center',s:16,h:hb}); V.hl(c,'H',h[0]+10,h[1]+13,{s:16,c:K.col(2),h:hb}); V.hl(c,'h = '+cm(p.h),h[0]+9,(a[1]+h[1])/2,{c:K.col(2),h:hb}); }
  else { const a=P(v[p.t==='hhcn'?6:4]), h=P(v[p.t==='hhcn'?2:1]); V.line(c,[a,h],'#D92D20',3); V.hl(c,'h = '+cm(p.h),h[0]+10,(a[1]+h[1])/2,{c:K.col(2),h:hb}); }
  const A=P(v[0]), B1=P(v[1]); V.hl(c,'a = '+cm(p.a),(A[0]+B1[0])/2,A[1]+16,{a:'center',h:hb}); if(p.t==='hhcn'){ const C=P(v[2]); V.hl(c,'b = '+cm(p.b),(B1[0]+C[0])/2+9,(B1[1]+C[1])/2+10,{h:hb}); } V.ttl(c,T(T11[p.t])); V.rt(c,w,'V = '+vn(d.V,1)+' cm³'); });

/* ---- Bài 50. Hình đồng dạng phối cảnh; đa giác đều quay quanh tâm ---- */
const viTu=V.ve(V.brd,(c,w,st,p,d)=>{ const TR=X.TRI, k=p.k, m=max(1,k), F=V.ax(c,[36,40,w-46,360],{x0:-.5*m,x1:5.6*m,y0:-.3*m,y1:4.5*m},{eq:true}), P=q=>[F.X(q[0]),F.Y(q[1])], O=P([0,0]), A2=TR.map(q=>[q[0]*k,q[1]*k]);
  TR.forEach(q=>V.dsh(c,[O,P([q[0]*m*1.08,q[1]*m*1.08])],K.mut(),1.6)); V.mica(c,TR.map(P),V.B1,.45); V.mica(c,A2.map(P),V.R1,.40);
  const lb=(Q,s,col,dx,dy)=>Q.forEach((q,i)=>{ const z=P(q); V.hl(c,'ABC'[i]+s,z[0]+[-6,13,0][i]+dx,z[1]+[17,12,-15][i]+dy,{a:'center',s:15,c:col}); }); if(k!==1) lb(TR,'',K.col(1),0,0); lb(A2,'′',K.col(2),k===1?6:0,0); V.ball(c,O[0],O[1],7,'brass'); V.hl(c,'O',O[0]-9,O[1]+15,{a:'right',s:16}); V.hl(c,'A′B′ / AB = '+vn(k,2),34,46,{s:15}); });
const GOC=p=>{ const u=360/p.n, m=round(p.phi/u), g=abs(p.phi-m*u)<.51&&u%1?m*u:p.phi; return {g:g,m:m,tr:abs(g-m*u)<1e-9}; };
const daGiac=V.ve(V.brd,(c,w,st,p,d)=>{ const O=[w/2,190], R=126, D=a=>Array.from({length:p.n},(_,i)=>{ const t=PI/2+i*2*PI/p.n+a*D2R; return [O[0]+R*cos(t),O[1]-R*sin(t)]; }), A=D(0), B=D(d.g), F='ABCDEFGH';
  V.mica(c,A,V.B1,.40); V.mica(c,B,V.R1,.34); V.dsh(c,[O,A[0]],K.col(1),2); V.dsh(c,[O,B[0]],K.col(2),2); if(d.g>0){ c.strokeStyle=V.O1; c.lineWidth=3; c.beginPath(); c.arc(O[0],O[1],44,-PI/2,-PI/2-d.g*D2R,true); c.stroke(); }
  A.forEach((q,i)=>V.hl(c,F[i],O[0]+(q[0]-O[0])*1.13,O[1]+(q[1]-O[1])*1.13,{a:'center',s:15,c:K.col(1)})); B.forEach((q,i)=>V.hl(c,F[i]+'′',O[0]+(q[0]-O[0])*.84,O[1]+(q[1]-O[1])*.84,{a:'center',s:14,c:K.col(2)})); V.ball(c,O[0],O[1],6,'brass'); V.hl(c,'O',O[0]+9,O[1]+13,{s:15});
  V.plate(c,w/2,376-10*max(0,V.fk()-1),0,T(d.tr?'Hình sau khi quay trùng với hình ban đầu':'Hình sau khi quay chưa trùng với hình ban đầu')); });

/* ---- Bài 58, 59. Hai chồng xu theo năm: f(k) → [xám, vàng] ---- */
const haiChong=(l1,l2,f)=>V.ve(V.room,(c,w,st,p,d)=>{ const N=p.n, q=Array.from({length:N+1},(_,k)=>f(p,k)), tp=max(...q.map(z=>max(z[0],z[1])))*1.08, a=74, b=w-20, yb=322, gw=(b-a)/(N+1), cw=min(30,gw*.42), Y=v=>yb-v/tp*250, s=K.nice(tp/5); V.ground(c,(a+b)/2,yb+7,(b-a)*.5);
  for(let v=0;v<=tp;v+=s){ V.dsh(c,[[a-6,Y(v)],[b,Y(v)]],'rgba(110,140,170,.35)',1,[3,4]); V.tx(c,vn(v,0),a-11,Y(v),{a:'right',s:12,w:600}); }
  q.forEach((z,k)=>{ const x=a+gw*(k+.5); V.coins(c,x-cw-1,Y(z[0]),cw,yb,false); V.coins(c,x+1,Y(z[1]),cw,yb,true); if(N<=12||k%5===0) V.tx(c,String(k),x,yb+20,{a:'center',s:13,w:700}); });
  V.tx(c,T('triệu đồng'),14,24,{s:13,w:700}); V.cap(c,T('năm'),w/2,360,{s:13}); [[T(l1),false,.32],[T(l2),true,.64]].forEach(z=>{ const x=w*z[2]; V.coins(c,x,16,20,32,z[1]); V.tx(c,z[0],x+27,24,{s:13.5,w:700}); }); });
const thuc=(p,k)=>{ const A=X.laiM(Object.assign({},p,{n:k})).comp; return [A/pow(1+p.lp/100,k),A]; };
const gui=(p,k)=>{ const i=p.r/1200, m=12*k; return [p.P*m,i?p.P*(pow(1+i,m)-1)/i:p.P*m]; };
/* từng khoản gửi, xếp từ khoản cuối: u₁ = M, công bội q = 1 + r */
function khoanGui(c,W,H,st,p){ nen(c,W,H); const s=co(W), N=p.n*12, q=1+p.r/1200, u=k=>p.P*pow(q,k-1), l=s*4, r=W-12, t=s*5.4, b=H-s*3.6, mx=u(N)*1.12, x=k=>l+(r-l)*(k-1)/N, Y=v=>b-(b-t)*v/mx, bw=max(1,(r-l)/N), z=K.nice(mx/4);
  K.txt(c,T('Giá trị từng khoản gửi khi kết thúc'),10,s*1.3,{s:s,w:700}); K.txt(c,'u₁ = '+vn(p.P,1)+';  uₖ₊₁ = uₖ · '+vn(q,5),10,s*2.9,{s:s,w:600,c:K.col(2)});
  for(let v=0;v<=mx;v+=z){ K.seg(c,l,Y(v),r,Y(v),K.line(),1); K.txt(c,vn(v,z<1?1:0),l-6,Y(v),{a:'right',s:12,c:K.mut()}); } for(let k=1;k<=N;k++){ c.fillStyle=k===1||k===N?'#D9682A':K.col(1); c.globalAlpha=.8; c.fillRect(x(k),Y(u(k)),max(1,bw*.86),b-Y(u(k))); } c.globalAlpha=1;
  K.seg(c,l,b,r,b,K.ink(),1.3); K.txt(c,'u₁',l,b+s,{s:s,w:700}); K.txt(c,'u'+String(N).replace(/\d/g,m=>'₀₁₂₃₄₅₆₇₈₉'[m])+' = '+vn(u(N),2),r,b+s,{a:'right',s:s,w:700}); K.txt(c,T('Thứ tự khoản gửi, tính từ khoản cuối (triệu đồng)'),(l+r)/2,H-s*.9,{a:'center',s:12,w:600}); }

/* ---- Bài 60, 61. Miền nghiệm trên bảng: o = {x1, y1, xl, yl, V: đa giác, dd: các đỉnh, L: [[hàm, màu, chữ, màu chữ]], muc: đường mức, trong: chữ trong miền [chữ, x, y]} ---- */
const mien=(c,w,o)=>{ const f=V.fk(), F=V.ax(c,[56,30,w-44,356-max(0,f-1)*26],{x0:0,x1:o.x1,y0:0,y1:o.y1},{xl:T(o.xl),yl:T(o.yl),tx:o.x1<=10?1:0,ty:o.y1<=10?1:0});
  F.clip(()=>V.poly(c,o.V.map(q=>[F.X(q[0]),F.Y(q[1])]),'rgba(30,142,90,.24)',null)); F.axes(); o.L.forEach(q=>V.pen(c,F,q[0],0,o.x1,q[1],{w:3.4})); if(o.muc) V.pen(c,F,o.muc,0,o.x1,V.O1,{w:3,dash:[9,5]});
  o.dd.forEach(q=>V.mk(c,F.X(q[0]),F.Y(q[1]),'steel','',0,0,6)); o.L.forEach((q,i)=>V.hl(c,T(q[2])+q[4],w-34,40+i*20*f,{a:'right',s:13.5,c:q[3]})); if(o.trong) V.hl(c,T(o.trong[0]),F.X(o.trong[1]),F.Y(o.trong[2]),{a:'center',s:16,c:K.col(3)}); return F; };
/* đỉnh miền nghiệm của 2x + y ≤ M, x + 3y ≤ N, x ≥ 0, y ≥ 0 */
const dinhQH=(M,N)=>{ const x=(3*M-N)/5, y=(2*N-M)/5, L=[[0,0],[min(M/2,N),0]]; if(x>1e-9&&y>1e-9) L.push([x,y]); L.push([0,min(M,N/3)]); return L; };
const DAM='Đạm', hinhQH10=V.ve(V.brd,(c,w,st,p,d)=>{ const D=dinhQH(10,15), F=mien(c,w,{x1:8,y1:7,xl:'loại I',yl:'loại II',V:D,dd:D,L:[[x=>10-2*x,V.B1,'Giờ máy',K.col(1),': 2x + y ≤ 10'],[x=>(15-x)/3,V.V1,'Giờ công',V.PU(),': x + 3y ≤ 15']],trong:['Miền nghiệm',1.7,3.4]}); D.forEach((q,i)=>V.hl(c,'OABC'[i],F.X(q[0])+(i?10:8),F.Y(q[1])-13,{s:15})); V.mk(c,F.X(p.x),F.Y(p.y),d.ok?'blue':'red','('+vn(p.x,1)+'; '+vn(p.y,1)+')',12,-2,9); });
function bangF(c,W,H,st,p,d){ nen(c,W,H); const s=co(W), D=dinhQH(10,15), F=D.map(q=>p.a*q[0]+p.b*q[1]), mx=max(...F), t=s*4.2, dh=min(s*3,(H-t-s*2.4)/4), x2=W*.40, x3=W-14; K.txt(c,'F = '+vn(p.a,1)+'x + '+vn(p.b,1)+'y',12,s*1.3,{s:s+1,w:700,c:K.col(2)}); K.txt(c,T('Đỉnh'),12,s*3.1,{s:s,w:700}); K.txt(c,T('Giá trị F (triệu đồng)'),x3,s*3.1,{a:'right',s:s,w:700});
  D.forEach((q,i)=>{ const y=t+dh*i, on=abs(F[i]-mx)<1e-9; if(on){ K.rr(c,6,y,W-12,dh-3,6); c.fillStyle=XANH; c.fill(); } const m=on?'#fff':K.ink(), o={s:s,w:on?700:600,c:m}; K.txt(c,'OABC'[i]+' ('+q.map(z=>vn(z,1)).join('; ')+')',14,y+dh/2-1,o); K.txt(c,vn(p.a,1)+' · '+vn(q[0],1)+' + '+vn(p.b,1)+' · '+vn(q[1],1)+' = '+vn(F[i],1),x3-4,y+dh/2-1,Object.assign({a:'right'},o)); if(!on) K.seg(c,8,y+dh-2,W-8,y+dh-2,K.line(),1); });
  K.txt(c,T('Ô xanh: giá trị lớn nhất'),W/2,H-s,{a:'center',s:s,w:600,c:K.mut()}); }
const hinhQH=V.ve(V.brd,(c,w,st,p,d)=>{ const D=dinhQH(p.gm,p.gc), F=mien(c,w,{x1:Math.ceil(max(4,D[1][0]*1.6)),y1:Math.ceil(max(4,D[D.length-1][1]*1.45)),xl:'loại I',yl:'loại II',V:D,dd:D,L:[[x=>p.gm-2*x,V.B1,'Giờ máy',K.col(1),': 2x + y ≤ '+p.gm],[x=>(p.gc-x)/3,V.V1,'Giờ công',V.PU(),': x + 3y ≤ '+p.gc]],muc:x=>(d.Lo-p.a*x)/p.b}); V.flag(c,F.X(d.xo),F.Y(d.yo),vn(d.Lo,1)+' '+T('triệu đồng')); });
const hinhKP=V.ve(V.brd,(c,w,st,p,d)=>{ const F=mien(c,w,{x1:9,y1:9,xl:'Số phần A',yl:'Số phần B',V:[[0,9],[0,8],[10/3,4/3],[6,0],[9,0],[9,9]],dd:[],L:[[x=>8-2*x,V.B1,DAM,K.col(1),': 2x + y ≥ 8'],[x=>(6-x)/2,V.V1,'Vitamin',V.PU(),': x + 2y ≥ 6']],trong:['Đủ chất',5.6,4.6]}); V.mk(c,F.X(p.xa),F.Y(p.yb),d.du?'blue':'red','('+vn(p.xa,1)+'; '+vn(p.yb,1)+')',12,-2,9); });

/* ---- Bài 26, Sinh học 12. NST mang gene phân li trong giảm phân, tổ hợp khi thụ tinh ---- */
const MAU={A:'#C2341F',a:'#2A74C4',B:'#C2341F',b:'#2A74C4'};
function nst(c,x,y,h,g,kep,s,nh){ const w=h*.20, cot=X0=>{ K.rr(c,X0-w/2,y-h/2,w,h,w/2); c.fillStyle=MAU[g]; c.fill(); }; if(kep){ cot(x-w*.62); cot(x+w*.62); K.dot(c,x,y,w*.62,'#33424F'); } else cot(x); if(nh!==0) K.txt(c,g,x,y+h/2+s*.75,{a:'center',s:s,w:700,c:K.col(/[AB]/.test(g)?2:1)}); }
function nstGen(c,W,H,st,p){ nen(c,W,H); const P=X.CROSS[p.k].P, hai=P[0].length===4, s=12, m=MPS2.KS.mendel(p.k), g=P[0], ho=hai?[[['A','B'],['a','b']],[['A','b'],['a','B']]]:[[['A'],['a']]], n=ho.length, y0=s*1.2, h=max(12,min(34,H*.1-9.6)), r1=h*1.05+s;
  K.txt(c,T('Giảm phân ở cơ thể {g}',{g:g}),10,y0,{s:13,w:700}); const yA=y0+s*1.2+r1, yB=yA+r1*2+s*1.7, yC=H-r1*.80-s*.4, oval=(x,y,rx,ry,on)=>{ c.beginPath(); c.ellipse(x,y,rx,ry,0,0,7); c.fillStyle=on?'rgba(30,142,78,.16)':K.panel(); c.fill(); c.strokeStyle=on?XANH:K.mut(); c.lineWidth=on?2.2:1.3; c.stroke(); };
  const i1=floor(st.n/7)%m.g1.length, i2=floor(st.n/3)%m.g2.length, chon=m.g1[i1], doi=[...m.g2[i2]], bo=(x,y,L,kep)=>L.forEach((q,i)=>nst(c,x+(i-(L.length-1)/2)*h*(kep?1.15:.75),y-s*.45,q.toLowerCase()==='a'?h:h*.68,q,kep,s));
  ho.forEach((o,i)=>{ const cx=W*(i+.5)/n, rx=min(W/n*.46,h*2.7); oval(cx,yA,rx,r1); K.seg(c,cx,yA-r1+3,cx,yA+r1-3,K.mut(),1,[3,3]); [-1,1].forEach((e,j)=>bo(cx+e*rx*.48,yA,o[j],1)); o.forEach((q,j)=>{ const x=W*(i*2+j+.5)/(n*2), ten=q.join(''); K.arrow(c,cx+(j?1:-1)*rx*.4,yA+r1+1,x,yB-r1*.86-3,K.mut(),1.3,6); oval(x,yB,min(W/n/4.4,h*1.5),r1*.86,ten===chon); bo(x,yB,q); K.txt(c,n>1?'1/4':'1/2',x,yB+r1*.86+s*.8,{a:'center',s:s,w:700}); }); });
  if(n>1){ K.txt(c,T('hoặc'),W/2,yA-r1+4,{a:'center',s:s,w:700}); }
  /* thụ tinh: hai giao tử (ô xanh là giao tử của cơ thể trên) → hợp tử */
  const z=[...chon].map((q,i)=>[q,doi[i]].sort()), rong=hai?2:1, rz=min(W*.17,h*(.75*rong+.75)), rg=min(W*.115,h*(.38*rong+.45)), ry=r1*.80, xz=W-rz-6, x2=(8+rg*2+xz-rz)/2-4, yD=min(yC,yB+r1*.86+s*4.4+ry);
  const hz=T('Hợp tử')+' '+z.map(q=>q.join('')).join(''), hep=H<300; if(!hep){ K.txt(c,T('Thụ tinh'),8,yD-ry-s*1.1,{s:s,w:700}); K.txt(c,hz,W-6,yD-ry-s*1.1,{a:'right',s:s,w:700}); }
  const xa=8+rg, xb=x2; oval(xa,yD,rg,ry,1); bo(xa,yD,[...chon]); oval(xb,yD,rg,ry); bo(xb,yD,[...doi]); K.txt(c,'×',(xa+xb)/2,yD,{a:'center',s:15,w:700}); if(hep){ K.txt(c,T('Thụ tinh'),(xa+xb)/2,yD-s*1.2,{a:'center',s:s,w:700}); K.txt(c,hz,(xb+rg+xz-rz)/2,yD-s,{a:'center',s:s,w:700}); } K.arrow(c,xb+rg+3,yD,xz-rz-3,yD,K.ink(),1.6,6); oval(xz,yD,rz,ry); bo(xz,yD,[].concat(...z)); }

window.MP_KHAC=Object.assign(window.MP_KHAC||{},{
/* ---- 26 ---- */
'sinh.dt.lai-mendel-k9':{ lv:['K9'] },
'sinh.dt.lai-mendel':{ lv:['L'], bo:{batch:10,nmax:1000}, rep0:{second:true}, views:{secondName:'NST mang gene trong giảm phân và thụ tinh',second:nstGen},
  card:p=>K.card([esc(T('Allele nằm trên NST: các NST của cặp tương đồng phân li ở giảm phân nên các allele cũng phân li về các giao tử'))].concat(X.CROSS[p.k].P[0].length===4?[esc(T('Hai cặp gene nằm trên hai cặp NST khác nhau: các cặp NST phân li độc lập, tổ hợp tự do'))]:[],[esc(T('Thụ tinh kết hợp ngẫu nhiên giao tử đực và giao tử cái, khôi phục bộ NST lưỡng bội'))])),
  explain(st,p,d,lv,ctx){ const hai=X.CROSS[p.k].P[0].length===4; return [{t:T(hai?'Ở kì giữa giảm phân I, hai cặp NST sắp xếp theo hai cách có khả năng như nhau. Vì vậy cơ thể AaBb tạo bốn loại giao tử AB, ab, Ab, aB, mỗi loại 1/4.':'Ở giảm phân I, hai NST của cặp tương đồng mang A và a đi về hai tế bào con. Vì vậy cơ thể Aa tạo hai loại giao tử A và a, mỗi loại 1/2.')},goc('sinh.dt.lai-mendel').explain(st,p,d,lv,ctx)[0],{t:T('Hợp tử nguyên phân nhiều lần nên mọi tế bào sinh dưỡng của cây con mang cùng kiểu gene với hợp tử.')}]; } },

/* ---- 29 ---- */
'sinh.st.buom-bach-duong-k9':{ lv:['K9'], bo:{s:30,batch:1,nmax:30}, card:()=>K.card([esc(T('Chọn lọc tự nhiên: cá thể mang đặc điểm phù hợp với môi trường sống sót và sinh sản nhiều hơn nên đặc điểm đó ngày càng phổ biến')),esc(T('Bướm có màu giống màu thân cây thì khó bị chim phát hiện'))]) },
'sinh.st.buom-bach-duong':{ lv:['L'], params:{s:{l:'Áp lực chọn lọc (tỉ lệ bướm dễ thấy bị chim ăn)'}}, them:[{k:'s2',sau:'s',l:'Vẽ chồng áp lực chọn lọc',opts:[[0,'Không vẽ'],[10,'10 %'],[30,'30 %'],[60,'60 %']],def:10,cu:0}],
  graph(st,p){ const R=goc('sinh.st.buom-bach-duong').model, duong=s=>{ const q=Object.assign({},p,{s:s}), L=[]; for(let n=0;n<=p.nmax;n++) L.push([n,R.derived({n:n},q).q]); return L; }, A=duong(p.s), co2=p.s2>0&&p.s2!==p.s, c1=K.col(2), c2=K.col(1), cham=(L,c)=>({type:'dot',pts:L.filter(q=>q[0]<=st.n),color:c}); const S=[{pts:A,dash:true,w:1.4,color:c1},cham(A,c1)], L=[[T('Áp lực')+' '+p.s+' %',c1]]; if(co2){ const B=duong(p.s2); S.push({pts:B,dash:true,w:1.4,color:c2},cham(B,c2)); L.push([T('Áp lực')+' '+p.s2+' %',c2]); }
    return {x0:0,x1:p.nmax,y0:0,y1:112,series:S,xlab:T('Thế hệ'),ylab:T('Bướm đen (%)'),legend:L}; },
  explain(st,p,d,lv,ctx){ const L=goc('sinh.st.buom-bach-duong').explain(st,p,d,lv,ctx); if(p.s2>0&&p.s2!==p.s){ const q=goc('sinh.st.buom-bach-duong').model.derived(st,Object.assign({},p,{s:p.s2})).q; L.push({t:T('Ở thế hệ {n}: áp lực chọn lọc {a} % cho tỉ lệ bướm đen {x}, áp lực {b} % cho {y}. Áp lực chọn lọc càng mạnh, tỉ lệ kiểu hình thay đổi càng nhanh.',{n:d.n,a:p.s,b:p.s2,x:ctx.f('q',d.q),y:ctx.f('q',q)})}); } L.push({t:T('Đặc điểm thích nghi chỉ hợp lí tương đối: màu đen có lợi trên thân cây ám bồ hóng nhưng bất lợi trên thân cây sạch.')}); return L; } },

/* ---- 34 ---- */
'toan.xs.rut-bi-l11':{ lv:['T11'], bo:{batch:10,nmax:1000}, time:'none', graph:null, apply:null, params:{e:{opts:[['rr','Cả hai viên đều đỏ'],['same','Hai viên cùng màu'],['one','Đúng một viên đỏ']],def:'rr'}},
  model:TINH((st,p)=>{ const n=p.r+p.b, w=biLa(p).filter(q=>biCo(p.e,q)).reduce((a,q)=>a+q.t,0); return {valid:true,ps:phanSo(w,n*(n-1)),p:w/(n*(n-1))}; }),
  qty:{ps:{l:'Xác suất của biến cố'},p:{l:'Viết dưới dạng số thập phân',dec:3}}, show:['ps','p'], rec:{cols:['r','b','ps','p']}, views:{macro:cayBi,second:null},
  card:p=>K.card([esc(T('Số trên mỗi nhánh là xác suất của lần rút đó; lần hai chỉ còn {n} viên',{n:p.r+p.b-1})),esc(T('Xác suất của một kết quả bằng tích các số trên đường đi tới kết quả đó')),esc(T('Biến cố gồm nhiều kết quả không xảy ra cùng lúc: cộng các xác suất (công thức cộng)'))]),
  explain(st,p){ const n=p.r+p.b, L=biLa(p).filter(q=>biCo(p.e,q)), M=n*(n-1), O=L.map(q=>({t:T('Đường đi “{t}”: {a} · {b} = {c}.',{t:T(q.a==='r'?(q.b==='r'?'đỏ, đỏ':'đỏ, xanh'):(q.b==='r'?'xanh, đỏ':'xanh, xanh')),a:q.m+'/'+n,b:q.k+'/'+(n-1),c:phanSo(q.t,M)})})); if(L.length>1) O.push({t:T('Hai kết quả này không thể xảy ra cùng lúc nên cộng hai xác suất: {p}.',{p:L.map(q=>q.t+'/'+M).join(' + ')+' = '+phanSo(L.reduce((a,q)=>a+q.t,0),M)})}); return O; } },
'toan.xs.rut-bi':{ lv:['L'], rep0:{second:true}, params:{e:{def:'r2|r1'}} },

/* ---- 35 ---- */
'toan.xs.dong-xu-xuc-xac-l6':{ lv:['T6b'], graph:null, apply:null, rep0:{second:true}, qty:QTY6, show:['n','k','ps'], rec:{cols:['n','k','ps']}, card:THE6,
  params:Object.assign({e:{l:'Vật gieo và mặt cần đếm',opts:[['cs','Đồng xu: đếm mặt sấp'],['cn','Đồng xu: đếm mặt ngửa']].concat([1,2,3,4,5,6].map(i=>['x'+i,'Xúc xắc: đếm mặt '+i+' chấm'])),def:'cs'}},HAN6()),
  model:demModel(p=>p.e[0]==='c'?2:6,p=>p.e[0]==='c'?(p.e==='cs'?0:1):p.e[1]-1),
  views:{macro:V.ve(V.felt,(c,w,st,p)=>{ if(p.e[0]==='c') V.money(c,w/2,190,st.last,96); else V.dice(c,w/2,184,st.last==null?0:st.last+1,150); nk(c,st); }),secondName:'Bảng kiểm đếm',second(c,W,H,st,p){ const x=p.e[0]==='x'; kiemDem(c,W,H,st.cnt.map((v,i)=>[x?T('{n} chấm',{n:i+1}):T(i?'Ngửa':'Sấp'),v,x?p.e[1]-1===i:(p.e==='cs')===(i===0)]),st.n); }},
  explain:(st,p,d)=>NOI6(p.e==='cs'?'mặt sấp':p.e==='cn'?'mặt ngửa':'mặt '+p.e[1]+' chấm',st,d), limits:['Đồng xu, xúc xắc cân đối','Mỗi lần gieo không phụ thuộc các lần trước'] },
'toan.xs.dong-xu-xuc-xac-l8':{ lv:['T8'], params:{e:{def:'s6'}}, graph:null, apply:null, rep0:{second:true}, qty:QTY8, views:{secondName:'Đồ thị theo số lần gieo',second:(c,W,H,st,p)=>K.doThiXS(c,W,H,st,dem12(p.e).length/12)},
  card(p,d,lv,ctx){ const w=dem12(p.e).length; return K.card([esc(T('Xác suất thực nghiệm'))+' = k / n',esc(T('Xác suất của biến cố'))+' = '+phanSo(w,12)+' = '+ctx.f('p',w/12)]); }, explain:(st,p,d,lv,ctx)=>NOI8(d,ctx) },
'toan.xs.dong-xu-xuc-xac':{ lv:['L'], bo:{batch:10,nmax:1000}, time:'none', graph:null, apply:null, model:TINH((st,p)=>{ const w=dem12(p.e).length; return {valid:true,w:w,om:12,ps:phanSo(w,12)}; }),
  qty:{w:{l:'Số kết quả thuận lợi',dec:0},om:{l:'Số kết quả có thể',dec:0},ps:{l:'Xác suất của biến cố'}}, show:['w','om','ps'], rec:{cols:['w','om','ps']}, views:{macro:bang12,second:null},
  card:p=>K.card([esc(T('Không gian mẫu Ω gồm 12 kết quả: mỗi mặt đồng xu đi với một mặt xúc xắc.')),esc(T('Xác suất'))+' = '+esc(T('số kết quả thuận lợi'))+' / '+esc(T('số kết quả có thể'))+' = '+phanSo(dem12(p.e).length,12)]),
  explain(st,p){ const L=dem12(p.e); return [{t:T('Các kết quả thuận lợi: {l}.',{l:L.join(', ')})},{t:T('Có {w} kết quả thuận lợi trong 12 kết quả có thể nên xác suất của biến cố là {p}.',{w:L.length,p:phanSo(L.length,12)})}]; }, limits:['Đồng xu, xúc xắc cân đối và đồng chất','12 kết quả có cùng khả năng xảy ra'] },

/* ---- 37 ---- */
'toan.xs.vong-quay-l6':{ lv:['T6b'], bo:{a2:90,a3:90}, graph:null, apply:null, rep0:{second:true}, qty:QTY6, show:['n','k','ps'], rec:{cols:['n','k','ps']}, card:THE6,
  params:Object.assign({a1:{l:'Độ rộng ô đỏ',opts:[[45,'Hẹp'],[90,'Vừa, bằng các ô khác'],[180,'Rộng, nửa vòng quay']],def:90,doc:v=>[45,90,180].reduce((a,b)=>abs(b-v)<abs(a-v)?b:a)},e:{l:'Màu cần đếm',opts:[[0,'Màu đỏ'],[1,'Màu lục'],[2,'Màu lam'],[3,'Màu cam']]}},HAN6(),{nmax:{l:'Dừng sau',opts:TOI,def:50}}),
  model:{ step:(st,p)=>goc('toan.xs.vong-quay').model.step(st,vqP(p)), derived:st=>st.n?{valid:true,n:st.n,k:st.k,ps:phanSo(st.k,st.n)}:{valid:false,why:CHUA}, done:(st,p)=>st.n>=p.nmax },
  views:{macro:V.ve(V.top,(c,w,st,p)=>{ V.wheel(c,w/2,204,164,X.vAng(vqP(p)),X.VCOL,st.last?st.last[1]*D2R-PI/2:-PI/2); nk(c,st); }),secondName:'Bảng kiểm đếm',second:(c,W,H,st,p)=>kiemDem(c,W,H,['Đỏ','Lục','Lam','Cam'].map((t,i)=>[T(t),st.cnt[i]||0,+p.e===i,X.VCOL[i]]),st.n)},
  explain(st,p,d){ const L=NOI6(['màu đỏ','màu lục','màu lam','màu cam'][+p.e],st,d); if(d.n>=50) L[1]={t:T(p.a1===90?'Bốn ô rộng bằng nhau nên số lần ra mỗi màu gần nhau, nhưng ít khi bằng đúng nhau.':p.a1>90?'Ô đỏ rộng hơn các ô khác nên kim dừng ở màu đỏ nhiều lần hơn.':'Ô đỏ hẹp hơn các ô khác nên kim dừng ở màu đỏ ít lần hơn.')}; return L; },
  limits:['Kim dừng ở vị trí bất kì trên vòng quay','Mỗi lần quay không phụ thuộc các lần trước'] },
'toan.xs.vong-quay':{ lv:['L'], graph:dt8('toan.xs.vong-quay'), params:{a1:{def:120},a2:{def:60}}, qty:QTY8, explain:(st,p,d,lv,ctx)=>NOI8(d,ctx).concat([{t:T('Xác suất kim dừng ở một ô bằng tỉ số giữa góc của ô đó và 360°: {a}/360 = {p}.',{a:X.vAng(p)[+p.e],p:ctx.n('p',d.p)})}]),
  card(p,d,lv,ctx){ const A=X.vAng(p); return K.card([esc(T('Xác suất của biến cố'))+' = '+esc(T('góc của ô'))+' / 360°'+(A?' = '+A[+p.e]+'/360 = '+ctx.f('p',A[+p.e]/360):''),esc(T('Xác suất thực nghiệm'))+' = k / n']); } },

/* ---- 65 ---- */
'toan.xs.xac-suat-thuc-nghiem-l6':{ lv:['T6b'], graph:null, apply:null, rep0:{second:true}, qty:QTY6, show:['n','k','ps'], rec:{cols:['n','k','ps']}, card:THE6,
  params:Object.assign({ev:{l:'Trò chơi và kết quả cần đếm',opts:[['coin-s','Gieo đồng xu: đếm mặt sấp'],['die-6','Gieo xúc xắc: đếm mặt 6 chấm'],['spin-r','Vòng quay bốn màu bằng nhau: đếm màu đỏ']],def:'die-6',doc:v=>({'coin-s':1,'die-6':1,'spin-r':1})[v]?v:'die-6'}},HAN6()), model:demModel(p=>X.EV[p.ev].n,p=>p.ev==='die-6'?5:0),
  views:{macro:V.ve((c,w,h,p)=>(p.ev==='spin-r'?V.top:V.felt)(c,w,h),(c,w,st,p)=>{ const o=st.last; if(p.ev==='coin-s') V.money(c,w/2,190,o,96); else if(p.ev==='die-6') V.dice(c,w/2,184,o==null?0:o+1,150); else V.wheel(c,w/2,204,160,[90,90,90,90],X.VCOL,o==null?-PI/2:o*PI/2-PI/4+((st.n*.37)%1-.5)*.9); nk(c,st); }),
    secondName:'Bảng kiểm đếm',second:(c,W,H,st,p)=>kiemDem(c,W,H,st.cnt.map((v,i)=>p.ev==='coin-s'?[T(i?'Ngửa':'Sấp'),v,!i]:p.ev==='die-6'?[T('{n} chấm',{n:i+1}),v,i===5]:[T(['Đỏ','Lục','Lam','Cam'][i]),v,!i,X.VCOL[i]]),st.n)},
  explain(st,p,d){ return NOI6({'coin-s':'mặt sấp','die-6':'mặt 6 chấm','spin-r':'màu đỏ'}[p.ev],st,d).concat([{t:T({'coin-s':'Mô hình xác suất của trò chơi gieo đồng xu gồm hai khả năng: mặt sấp, mặt ngửa.','die-6':'Mô hình xác suất của trò chơi gieo xúc xắc gồm sáu khả năng: từ 1 chấm đến 6 chấm.','spin-r':'Mô hình xác suất của vòng quay này gồm bốn khả năng: đỏ, lục, lam, cam.'}[p.ev])}]); }, limits:['Đồng xu, xúc xắc, vòng quay cân đối','Mỗi lần thử không phụ thuộc các lần trước'] },
'toan.xs.xac-suat-thuc-nghiem-l8':{ lv:['T8'], graph:dt8('toan.xs.xac-suat-thuc-nghiem'), qty:QTY8, explain:(st,p,d,lv,ctx)=>NOI8(d,ctx).concat(goc('toan.xs.xac-suat-thuc-nghiem').explain(st,p,d,lv,ctx).filter(x=>x.warn)),
  card(p,d,lv,ctx){ const q=demEV(p.ev); return K.card([esc(T('Xác suất thực nghiệm'))+' = k / n',esc(T('Xác suất của biến cố'))+' = '+phanSo(q[0],q[1])+' = '+ctx.f('p',q[0]/q[1])]); } },
'toan.xs.xac-suat-thuc-nghiem':{ lv:['T6'], apply:null, graph:null, rep0:{second:true}, views:{secondName:'Các trường hợp',second:lietKe},
  model:{derived(st,p){ const q=demEV(p.ev), f=st.n?st.k/st.n:null; return {valid:true,w:q[0],om:q[1],ps:phanSo(q[0],q[1]),p:q[0]/q[1],n:st.n,k:st.k,f:f,dd:f==null?null:abs(f-q[0]/q[1])}; }},
  qty:{w:{l:'Số trường hợp thuận lợi',dec:0},om:{l:'Số trường hợp có thể',dec:0},ps:{l:'Xác suất của biến cố'},p:{l:'Xác suất (số thập phân)',dec:3}}, show:['w','om','ps','p','n','f'], rec:{cols:['w','om','ps','p','n','f']},
  card:p=>K.card([esc(T('Các trường hợp có cùng khả năng xảy ra')),esc(T('Xác suất'))+' = '+esc(T('số trường hợp thuận lợi'))+' / '+esc(T('số trường hợp có thể'))+' = '+phanSo(...demEV(p.ev))]),
  explain(st,p,d,lv,ctx){ return [{t:T('Có {w} trường hợp thuận lợi trong {n} trường hợp có thể nên xác suất của biến cố là {p}. Kết quả này tìm được mà không cần thử.',{w:d.w,n:d.om,p:d.ps})},{t:d.n?T('Thử {n} lần được xác suất thực nghiệm {f}, so với xác suất {p}.',{n:d.n,f:ctx.n('f',d.f),p:ctx.n('p',d.p)}):T('Bấm Chạy để so với xác suất thực nghiệm.')}]; } },

/* ---- 39 ---- */
'toan.tk.ghep-nhom-l9':{ lv:['T9'], rep0:{second:true}, params:{add:{def:0}}, them:[{k:'bd',l:'Dạng biểu đồ',opts:[['cot','Biểu đồ cột'],['doan','Biểu đồ đoạn thẳng']],def:'cot'}],
  model:{derived(st,p){ const d=goc('toan.tk.ghep-nhom').model.derived(st,p), f=d.g.f; return {valid:true,g:d.g,n:d.n,f1:pt(f[0],d.n),fc:pt(f[f.length-1],d.n)}; }}, qty:{f1:{l:'Tần số tương đối của nhóm đầu',u:'%',dec:1},fc:{l:'Tần số tương đối của nhóm cao nhất',u:'%',dec:1}}, show:['n','f1','fc'], rec:{cols:['add','n','f1','fc']}, views:{macro:bieuDo,secondName:'Bảng tần số tương đối ghép nhóm',second:bangTS},
  card:()=>K.card([esc(T('Tần số của nhóm'))+': '+esc(T('số giá trị thuộc nhóm')),esc(T('Tần số tương đối của nhóm'))+' = '+esc(T('tần số của nhóm'))+' / n · 100 %']),
  explain(st,p,d,lv,ctx){ const g=d.g; return [{t:T('Mỗi giá trị được xếp vào đúng một nhóm: nhóm {a} gồm các giá trị từ {b} đến dưới {c}.',{a:nhom(g,0),b:vn(g.a,0),c:vn(g.a+g.h,0)})},{t:T('Nhóm đầu có {f} giá trị trong {n} giá trị nên tần số tương đối là {t}. Tổng các tần số tương đối bằng 100 %.',{f:g.f[0],n:d.n,t:ctx.f('f1',d.f1)})}].concat(p.add?[{t:T('Thêm {k} học sinh vào nhóm cao nhất: tần số các nhóm còn lại giữ nguyên nhưng cỡ mẫu tăng nên tần số tương đối của chúng giảm.',{k:p.add})}]:[]); }, limits:['Các nhóm có độ dài bằng nhau','Nhóm [a; b) lấy đầu mút a, không lấy đầu mút b'] },
'toan.tk.ghep-nhom':{ lv:['L'], model:{derived(st,p){ const d=goc('toan.tk.ghep-nhom').model.derived(st,p); return Object.assign(d,{q1:tuPV(d.g,d.n,.25),q3:tuPV(d.g,d.n,.75)}); }}, qty:{q1:{l:'Tứ phân vị thứ nhất Q₁',dec:2},me:{l:'Trung vị (Q₂)',dec:2},q3:{l:'Tứ phân vị thứ ba Q₃',dec:2}}, show:['n','mean','q1','me','q3','mo'], rec:{cols:['n','mean','q1','me','q3','mo']},
  card(p,d,lv,ctx){ return goc('toan.tk.ghep-nhom').card(p,d,lv,ctx)+K.card(['Q₁ = uₚ + (n/4 − C) / nₚ · h;  Q₃ = u<sub>j</sub> + (3n/4 − C) / n<sub>j</sub> · h']); },
  explain(st,p,d,lv,ctx){ return goc('toan.tk.ghep-nhom').explain(st,p,d,lv,ctx).concat([{t:T('Tứ phân vị Q₁ = {a}, Q₂ = {b}, Q₃ = {c}: khoảng một nửa số liệu nằm giữa Q₁ và Q₃.',{a:ctx.n('q1',d.q1),b:ctx.n('me',d.me),c:ctx.n('q3',d.q3)})}]); } },

/* ---- 43 ---- */
'toan.hh.lang-tru-chop-l7':{ lv:['T7',0,{ten:TL}], rep0:{second:true}, params:{t:{l:'Đáy của lăng trụ đứng',opts:[['lt3','Tam giác đều'],['hhcn','Tứ giác (hình chữ nhật)']],def:'lt3'},b:{l:'Cạnh đáy thứ hai b'}}, show:['Sd','Sxq','V'], rec:{cols:['a','h','Sxq','V']},
  explain(st,p,d,lv,ctx){ const t=p.t==='lt3', cv=t?3*p.a:2*(p.a+p.b); return [{t:T(t?'Hai mặt đáy là hai tam giác bằng nhau nằm trong hai mặt phẳng song song; ba mặt bên là hình chữ nhật.':'Hai mặt đáy là hai hình chữ nhật bằng nhau nằm trong hai mặt phẳng song song; bốn mặt bên là hình chữ nhật.')},{t:T('Trải phẳng, các mặt bên ghép thành một hình chữ nhật có một cạnh bằng chu vi đáy {c} cm, cạnh kia bằng chiều cao {h} cm: diện tích xung quanh {s}.',{c:cm(cv),h:cm(p.h),s:ctx.f('Sxq',d.Sxq)})},{t:T('Thể tích bằng diện tích đáy nhân chiều cao: {v}.',{v:ctx.f('V',d.V)})}]; }, limits:['Cạnh bên vuông góc với mặt đáy','Đáy tam giác là tam giác đều, đáy tứ giác là hình chữ nhật'] },
'toan.hh.lang-tru-chop-l8':{ lv:['T8',0,{ten:TC}], rep0:{second:true}, params:{t:{l:'Hình chóp đều',opts:[['chop4','Hình chóp tứ giác đều'],['chop3','Hình chóp tam giác đều']]}}, bo:{b:4}, model:{derived(st,p){ const d=goc('toan.hh.lang-tru-chop').model.derived(st,p); d.Vl=d.Sd*p.h; return d; }}, qty:{Vl:{l:'Thể tích lăng trụ cùng đáy, cùng chiều cao',u:'cm³',dec:2}}, show:['Sd','d','Sxq','V','Vl'], rec:{cols:['a','h','Sxq','V','Vl']}, views:{macro:hinhSo},
  explain(st,p,d,lv,ctx){ return [{t:T(p.t==='chop4'?'Đáy là hình vuông; bốn mặt bên là các tam giác cân bằng nhau có chung đỉnh.':'Đáy là tam giác đều; ba mặt bên là các tam giác cân bằng nhau có chung đỉnh.')},{t:T('Trung đoạn d là đường cao của mặt bên kẻ từ đỉnh hình chóp: {d}. Diện tích xung quanh bằng nửa chu vi đáy nhân trung đoạn: {s}.',{d:ctx.f('d',d.d),s:ctx.f('Sxq',d.Sxq)})},{t:T('Lăng trụ cùng đáy, cùng chiều cao có thể tích {v}; hình chóp chỉ bằng một phần ba.',{v:ctx.f('Vl',d.Vl)})}]; }, limits:['Hình chóp đều: đáy là đa giác đều, các cạnh bên bằng nhau','Chân đường cao trùng tâm của đáy'] },
'toan.hh.lang-tru-chop':{ lv:['L'], params:{t:{opts:opt(T11)}}, them:[{k:'lech',l:'Độ lệch của đỉnh so với tâm đáy',u:'cm',min:0,max:8,step:.5,def:3,cu:0,dec:1,hide:p=>!p.t.startsWith('chop')}], tpKhi:p=>!p.t.startsWith('chop')||!p.lech,
  model:{derived(st,p){ const d=goc('toan.hh.lang-tru-chop').model.derived(st,p); return {valid:true,Sd:d.Sd,V:d.V,hh:p.h}; }}, qty:{hh:{l:'Chiều cao h',u:'cm',dec:1}}, show:['Sd','hh','V'], rec:{cols:['lech','Sd','hh','V']}, views:{macro:hinhLech,second:null},
  card(p,d,lv,ctx){ const c=p.t.startsWith('chop'); return K.card([(c?'V = ⅓ · S<sub>':'V = S<sub>')+esc(T('đáy'))+'</sub> · h = '+ctx.f('V',d.V),esc(T(c?'h là độ dài đường cao SH, H là hình chiếu vuông góc của đỉnh S trên mặt phẳng đáy':'h là khoảng cách giữa hai mặt đáy'))]); },
  explain(st,p,d,lv,ctx){ if(!p.t.startsWith('chop')) return [{t:T('Thể tích bằng diện tích đáy {s} nhân chiều cao {h}: {v}.',{s:ctx.f('Sd',d.Sd),h:ctx.f('hh',d.hh),v:ctx.f('V',d.V)})}]; return [{t:p.lech?T('Đỉnh S lệch {l} cm so với tâm đáy, chạy song song với mặt đáy nên đường cao SH vẫn dài {h}. Chân đường cao H có thể nằm ngoài đáy.',{l:cm(p.lech),h:ctx.f('hh',d.hh)}):T('Đỉnh S nằm ngay trên tâm đáy: hình chóp đều, chân đường cao H trùng tâm đáy.')},{t:T('Diện tích đáy {s} và chiều cao {h} không đổi nên thể tích vẫn là {v}.',{s:ctx.f('Sd',d.Sd),h:ctx.f('hh',d.hh),v:ctx.f('V',d.V)})}]; }, limits:['Đáy là hình vuông, tam giác đều hoặc hình chữ nhật','Đỉnh hình chóp chỉ dịch song song với cạnh đáy a'] },

/* ---- 49 ---- */
'toan.hh.conic-l10':{ lv:['T10'], show:['c','d1','d2','k'], card:p=>K.card(p.t==='elip'?['x²/a² + y²/b² = 1, a > b > 0','c² = a² − b²; F₁(−c; 0), F₂(c; 0)','MF₁ + MF₂ = 2a']:p.t==='hyp'?['x²/a² − y²/b² = 1, a > 0, b > 0','c² = a² + b²; F₁(−c; 0), F₂(c; 0)','|MF₁ − MF₂| = 2a']:['y² = 2px, p > 0','F(p/2; 0), Δ: x = −p/2','MF = d(M, Δ)']) },
'toan.hh.conic':{ lv:['L'], model:{derived(st,p){ const d=goc('toan.hh.conic').model.derived(st,p); if(d.valid) d.dc=p.t==='par'?p.p/2:d.a/d.e; return d; }}, qty:{dc:{l:'Khoảng cách từ O tới đường chuẩn',dec:2}}, show:['c','e','dc','d1','d2','k'],
  card:p=>K.card(p.t==='elip'?['e = c/a < 1','Δ₁: x = −a/e; Δ₂: x = a/e','MF₁ = a + ex; MF₂ = a − ex']:p.t==='hyp'?['e = c/a > 1','Δ₁: x = −a/e; Δ₂: x = a/e','MF₁ = |a + ex|; MF₂ = |a − ex|']:['e = 1','F(p/2; 0), Δ: x = −p/2','MF = x + p/2']),
  explain(st,p,d,lv,ctx){ const L=goc('toan.hh.conic').explain(st,p,d,lv,ctx); if(p.t!=='par') L.push({t:T('Khoảng cách từ M tới đường chuẩn Δ₁ là {k}; tỉ số MF₁ / d(M, Δ₁) = {r}, đúng bằng tâm sai e ở mọi vị trí của M.',{k:vn(abs(d.M[0]+d.dc),2),r:vn(d.d1/abs(d.M[0]+d.dc),3)})},{t:T(p.t==='elip'?'Tâm sai càng gần 1 thì elip càng dẹt, càng gần 0 thì elip càng tròn.':'Tâm sai của hypebol càng lớn thì hai nhánh mở càng rộng.')}); return L; } },

/* ---- 50 ---- */
'toan.hh.phep-quay-vi-tu-l8':{ lv:['T8'], bo:{t:'vt',phi:90}, params:{k:{l:'Tỉ số k',min:.5,max:3,step:.25,def:2,doc:v=>max(.5,min(3,abs(v)))}}, model:{derived:(st,p)=>({valid:true,oa:p.k,lr:p.k})}, qty:{oa:{l:'Tỉ số OA′ / OA',dec:2},lr:{l:'Tỉ số độ dài A′B′ / AB',dec:2}}, show:['oa','lr'], rec:{cols:['k','oa','lr']}, views:{macro:viTu,second:null},
  card:p=>K.card(['OA′/OA = OB′/OB = OC′/OC = k = '+vn(p.k,2),'A′B′/AB = B′C′/BC = C′A′/CA = k']),
  explain(st,p){ return [{t:T('Các đường thẳng nối hai đỉnh tương ứng cùng đi qua điểm O: hai tam giác đồng dạng phối cảnh, O là tâm phối cảnh.')},{t:p.k===1?T('k = 1: hai hình trùng nhau.'):T('Mỗi cạnh của tam giác A′B′C′ bằng {k} lần cạnh tương ứng của tam giác ABC; các góc giữ nguyên.',{k:vn(p.k,2)})}]; }, limits:['Tỉ số k dương: hai hình nằm cùng phía đối với O'] },
'toan.hh.phep-quay-vi-tu-l9':{ lv:['T9'], bo:{t:'q',k:2}, params:{phi:{l:'Góc quay (ngược chiều kim đồng hồ)',min:0,max:360,step:1,def:30,dec:0,doc:v=>v<0?v+360:v}}, them:[{k:'n',l:'Đa giác đều',opts:[[3,'Tam giác đều'],[4,'Hình vuông'],[5,'Ngũ giác đều'],[6,'Lục giác đều'],[7,'Đa giác đều 7 cạnh'],[8,'Đa giác đều 8 cạnh']],def:4}],
  model:{derived(st,p){ const g=GOC(p); return {valid:true,g:g.g,m:g.m,tr:g.tr,nc:p.n,tb:g.tr?'Có':'Không'}; }}, qty:{nc:{l:'Số cạnh',dec:0},g:{l:'Góc quay',u:'°',dec:2},tb:{l:'Trùng với hình ban đầu'}}, show:['g','tb'], rec:{cols:['nc','g','tb']}, views:{macro:daGiac,second:null},
  card:()=>K.card([esc(T('Phép quay tâm O giữ nguyên khoảng cách từ mỗi điểm tới O')),esc(T('Đa giác đều n cạnh trùng với chính nó khi góc quay là bội của'))+' 360° / n']),
  explain(st,p,d,lv,ctx){ const L=[]; if(d.tr) L.push({t:T(d.m%p.n===0?'Quay {g} thì mỗi đỉnh trở về chỗ cũ.':'Quay {g}: đỉnh A tới đúng vị trí của một đỉnh khác nên cả hình trùng với hình ban đầu.',{g:ctx.f('g',d.g)})},{t:T('{g} = {m} · 360° / {n}.',{g:ctx.f('g',d.g),m:d.m,n:p.n})}); else L.push({t:T('Quay {g}: các đỉnh không rơi vào vị trí của các đỉnh ban đầu nên hai hình chưa trùng nhau. Hãy tăng dần góc quay.',{g:ctx.f('g',d.g)})}); if(p.n===7&&d.tr&&d.m%7) L.push({t:T('Góc này không phải số nguyên độ nên trang lấy đúng giá trị {m} · 360° / 7.',{m:d.m})}); return L; }, limits:['Tâm quay là tâm của đa giác đều','Các góc quay từ 0° đến 360°, ngược chiều kim đồng hồ'] },
'toan.hh.phep-quay-vi-tu':{ lv:['L'] },

/* ---- 58 ---- */
'toan.tc.lai-don-lai-kep-l11':{ lv:['T11'] },
'toan.tc.lai-don-lai-kep':{ lv:['L'], apply:null, them:[{k:'lp',l:'Lạm phát mỗi năm',u:'%',min:0,max:10,step:.5,def:4,cu:0,dec:1}], params:{m:{l:'Kì hạn nhập lãi'}}, model:{derived(st,p){ const A=X.laiM(p).comp, R=A/pow(1+p.lp/100,p.n); return {valid:true,comp:A,thuc:R,sm:(pow(R/p.P,1/p.n)-1)*100}; }},
  qty:{comp:{l:'Số tiền danh nghĩa',u:'triệu đồng',dec:2},thuc:{l:'Giá trị thực',u:'triệu đồng',dec:2},sm:{l:'Sức mua thay đổi mỗi năm',u:'%',dec:2}}, show:['comp','thuc','sm'], rec:{cols:['r','lp','n','comp','thuc','sm']}, views:{macro:haiChong('Giá trị thực','Số tiền danh nghĩa',thuc)},
  card:(p,d,lv,ctx)=>K.card([esc(T('Danh nghĩa'))+': A = P(1 + r/m)<sup>mn</sup> = '+ctx.f('comp',d.comp),esc(T('Giá trị thực'))+' = A / (1 + '+esc(T('lạm phát'))+')ⁿ = '+ctx.f('thuc',d.thuc)]),
  explain(st,p,d,lv,ctx){ return [{t:T('Sau {n} năm, số tiền nhận được là {a}, nhưng giá cả cũng tăng nên chỉ mua được lượng hàng như {b} hiện nay.',{n:p.n,a:ctx.f('comp',d.comp),b:ctx.f('thuc',d.thuc)})},{t:d.sm>.005?T('Lãi suất cao hơn lạm phát: sức mua tăng khoảng {s} mỗi năm, không phải {r} %.',{s:ctx.f('sm',d.sm),r:vn(p.r,1)}):d.sm<-.005?T('Lạm phát cao hơn lãi suất: tiền gửi tăng về con số nhưng sức mua giảm khoảng {s} mỗi năm.',{s:ctx.f('sm',-d.sm)}):T('Lạm phát bằng lãi suất: sức mua của tiền gửi không đổi.')}]; }, limits:['Lãi suất, lạm phát không đổi trong suốt thời gian gửi','Không rút tiền giữa chừng'],
  toanpad(p){ const m=p.m==='nam'?1:p.m==='quy'?4:12, a=so(p.P)+'*(1+'+so(p.r/100/m)+')^('+m+'*x)', k=' | 0<x<'+p.n; return [G(a+k),G(a+'/(1+'+so(p.lp/100)+')^x'+k)]; },
  casio(p){ const m=p.m==='nam'?1:p.m==='quy'?4:12, t=v=>so(v).replace('.',','); return {kind:'table',title:'Giá trị thực của tiền gửi',f:t(p.P)+'(1 + '+t(p.r/100/m)+')^('+m+'X) ÷ '+t(1+p.lp/100)+'^X',fn:x=>thuc(p,x)[0],start:0,end:p.n,step:1,ask:'So với số tiền gửi ban đầu, giá trị thực tăng hay giảm? Vì sao?'}; } },

/* ---- 59 ---- */
'toan.tc.tra-gop-l11':{ lv:['T11'], rep0:{second:true}, params:{P:{l:'Số tiền gửi mỗi tháng',min:.5,max:20,step:.5,def:2,dec:1},r:{min:1,max:12,def:6},n:{l:'Số năm gửi',def:10}}, model:{derived(st,p){ const q=gui(p,p.n); return {valid:true,tot:q[1],go:q[0],int:q[1]-q[0]}; }}, qty:{tot:{l:'Tổng số tiền nhận được',u:'triệu đồng',dec:1},go:{l:'Tiền đã gửi',u:'triệu đồng',dec:1},int:{l:'Phần lãi',u:'triệu đồng',dec:1}}, show:['tot','go','int'], rec:{cols:['P','r','n','go','int','tot']}, sweep:{k:'n',vals:[5,10,15,20,25],l:'Quét số năm 5 – 25'},
  views:{macro:haiChong('Tiền đã gửi','Tổng số tiền',gui),secondName:'Từng khoản gửi',second:khoanGui},
  card:(p,d,lv,ctx)=>K.card([esc(T('Khoản gửi cuối cùng chưa có lãi: u₁ = M; mỗi khoản gửi sớm hơn một tháng được nhân thêm công bội q = 1 + lãi suất tháng')),'S<sub>n</sub> = u₁(qⁿ − 1) / (q − 1)','q = '+vn(1+p.r/1200,5)+'; n = '+p.n*12+'; S = '+ctx.f('tot',d.tot)]),
  explain(st,p,d,lv,ctx){ return [{t:T('Gửi {m} triệu đồng cuối mỗi tháng trong {k} tháng: tiền đã gửi {g}, nhận được {t}, trong đó phần lãi {i}.',{m:vn(p.P,1),k:p.n*12,g:ctx.f('go',d.go),t:ctx.f('tot',d.tot),i:ctx.f('int',d.int)})},{t:T('Khoản gửi tháng đầu tiên sinh lãi lâu nhất nên có giá trị lớn nhất khi kết thúc. Các khoản xếp theo thứ tự tạo thành một cấp số nhân, tổng tiền là tổng các số hạng của cấp số nhân đó.')}]; }, limits:['Gửi cuối mỗi tháng, lãi nhập gốc hằng tháng','Lãi suất không đổi, không rút tiền giữa chừng'],
  toanpad(p){ const i=p.r/1200; return [G(so(p.P)+'*((1+'+so(i)+')^(12*x)-1)/'+so(i)+' | 0<x<30'),G(so(p.P*12)+'*x | 0<x<30')]; } },
'toan.tc.tra-gop':{ lv:['L'] },

/* ---- 60 ---- */
'toan.tc.quy-hoach-tuyen-tinh-l10':{ lv:['T10'], rep0:{second:true}, params:{x:{def:2},y:{def:2}}, model:{derived(st,p){ const m=2*p.x+p.y, n=p.x+3*p.y, ok=m<=10+1e-9&&n<=15+1e-9; return {valid:true,ok:ok,gm:m,gc:n,L:ok?p.a*p.x+p.b*p.y:null,tb:ok?'Có':'Không'}; }}, qty:{gm:{l:'Giờ máy cần dùng (có 10 giờ)',u:'giờ',dec:1},gc:{l:'Giờ công cần dùng (có 15 giờ)',u:'giờ',dec:1},tb:{l:'Phương án làm được'}}, show:['gm','gc','tb','L'], rec:{cols:['x','y','gm','gc','L']}, views:{macro:hinhQH10,secondName:'Giá trị F tại các đỉnh',second:bangF},
  card:p=>K.card(['2x + y ≤ 10 ('+esc(T('giờ máy'))+'); x + 3y ≤ 15 ('+esc(T('giờ công'))+'); x ≥ 0; y ≥ 0','F = '+vn(p.a,1)+'x + '+vn(p.b,1)+'y ('+esc(T('lợi nhuận'))+')']),
  explain(st,p,d,lv,ctx){ const v={x:vn(p.x,1),y:vn(p.y,1),m:vn(d.gm,1),c:vn(d.gc,1)}; return [{t:d.ok?T('Phương án ({x}; {y}) cần {m} giờ máy, {c} giờ công: không vượt giới hạn nên thuộc miền nghiệm.',v):d.gm>10&&d.gc>15?T('Phương án ({x}; {y}) cần {m} giờ máy, {c} giờ công: vượt cả giờ máy và giờ công.',v):d.gm>10?T('Phương án ({x}; {y}) cần {m} giờ máy, vượt 10 giờ máy đang có.',v):T('Phương án ({x}; {y}) cần {c} giờ công, vượt 15 giờ công đang có.',v)},{t:T('Miền nghiệm là miền tứ giác OABC. Biểu thức F đạt giá trị lớn nhất tại một trong các đỉnh nên chỉ cần tính F tại bốn đỉnh.')}]; }, limits:['Mỗi sản phẩm loại I cần 2 giờ máy, 1 giờ công; loại II cần 1 giờ máy, 3 giờ công','Số sản phẩm coi như liên tục'] },
'toan.tc.quy-hoach-tuyen-tinh':{ lv:['L'], bo:{x:2,y:2}, them:[{k:'gm',l:'Số giờ máy có',u:'giờ',min:4,max:20,step:1,def:10,cu:10,dec:0},{k:'gc',l:'Số giờ công có',u:'giờ',min:6,max:30,step:1,def:15,cu:15,dec:0}], model:{derived(st,p){ let b=null, L=[]; dinhQH(p.gm,p.gc).forEach(q=>{ const v=p.a*q[0]+p.b*q[1]; if(!b||v>b[2]+1e-9){ b=[q[0],q[1],v]; L=[q]; } else if(abs(v-b[2])<1e-9) L.push(q); }); return {valid:true,ok:true,xo:b[0],yo:b[1],Lo:b[2],cung:L}; }}, show:['xo','yo','Lo'], rec:{cols:['a','b','gm','gc','xo','yo','Lo']}, views:{macro:hinhQH},
  card:p=>K.card(['L = '+vn(p.a,1)+'x + '+vn(p.b,1)+'y → max','2x + y ≤ '+p.gm+' ('+esc(T('giờ máy'))+'); x + 3y ≤ '+p.gc+' ('+esc(T('giờ công'))+'); x, y ≥ 0',esc(T('Giá trị lớn nhất đạt tại một đỉnh của miền nghiệm'))]),
  explain(st,p,d,lv,ctx){ const q=z=>'('+vn(z[0],1)+'; '+vn(z[1],1)+')'; return [{t:d.cung.length>1?T('Đường mức song song với cạnh nối {a} và {b}: mọi điểm trên cạnh này đều cho lợi nhuận lớn nhất {L}.',{a:q(d.cung[0]),b:q(d.cung[1]),L:ctx.f('Lo',d.Lo)}):T('Trượt đường mức L (nét đứt) ra xa gốc O: điểm cuối cùng còn chạm miền nghiệm là đỉnh {a}, lợi nhuận lớn nhất {L}.',{a:q([d.xo,d.yo]),L:ctx.f('Lo',d.Lo)})},{t:T('Đổi lợi nhuận mỗi loại thì độ dốc của đường mức đổi; đổi số giờ máy, giờ công thì miền nghiệm đổi. Cả hai đều có thể làm đỉnh tối ưu chuyển chỗ.')}]; }, limits:['Mỗi sản phẩm loại I cần 2 giờ máy, 1 giờ công; loại II cần 1 giờ máy, 3 giờ công','Số sản phẩm coi như liên tục'],
  toanpad:p=>[G('2*x+y<='+p.gm),G('x+3*y<='+p.gc),G('x>=0'),G('y>=0')] },

/* ---- 61 ---- */
'toan.tc.khau-phan-l10':{ lv:['T10'], bo:{ca:20,cb:15}, them:[{k:'xa',l:'Thử số phần thực phẩm A',min:0,max:8,step:.5,def:2,dec:1},{k:'yb',l:'Thử số phần thực phẩm B',min:0,max:8,step:.5,def:3,dec:1}], model:{derived(st,p){ const a=2*p.xa+p.yb, b=p.xa+2*p.yb; return {valid:true,dam:a,vit:b,du:a>=8-1e-9&&b>=6-1e-9,tb:a>=8&&b>=6?'Có':'Không'}; }}, qty:{dam:{l:'Lượng đạm (cần ít nhất 8)',u:'đơn vị',dec:1},vit:{l:'Lượng vitamin (cần ít nhất 6)',u:'đơn vị',dec:1},tb:{l:'Đủ chất'}}, show:['dam','vit','tb'], rec:{cols:['xa','yb','dam','vit','tb']}, views:{macro:hinhKP,second:null},
  card:()=>K.card([esc(T('Gọi x, y là số phần thực phẩm A, B')),'2x + y ≥ 8 ('+esc(T('đạm'))+'); x + 2y ≥ 6 ('+esc(T('vitamin'))+'); x ≥ 0; y ≥ 0']),
  explain(st,p,d){ const v={x:vn(p.xa,1),y:vn(p.yb,1),d:vn(d.dam,1),v:vn(d.vit,1)}; return [{t:d.du?T('{x} phần A và {y} phần B có {d} đơn vị đạm, {v} đơn vị vitamin: đủ chất, điểm thử thuộc miền nghiệm.',v):d.dam<8&&d.vit<6?T('{x} phần A và {y} phần B có {d} đơn vị đạm, {v} đơn vị vitamin: thiếu cả đạm và vitamin.',v):d.dam<8?T('{x} phần A và {y} phần B có {d} đơn vị đạm: thiếu đạm, dù vitamin đủ.',v):T('{x} phần A và {y} phần B có {v} đơn vị vitamin: thiếu vitamin, dù đạm đủ.',v)},{t:T('Miền nghiệm không bị chặn: thêm thực phẩm thì vẫn đủ chất.')}]; } },
'toan.tc.khau-phan':{ lv:['L'] }
});
})();
