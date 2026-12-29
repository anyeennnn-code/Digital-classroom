/* ===== Mô phỏng tách theo lớp (docs/mo-phong/SPEC-TACH-LOP.md, từ 28/12/2026) =====
   Cờ PHS_FLAGS.mophong_tach_lop tắt (mặc định): tệp này không làm gì, phân hệ như trước.
   Bật: mỗi bài trong MP_TACH (tach_noi_dung.js) thành nhiều bài con, mỗi bài một lớp, dựng từ bài gốc bằng MPS2.con nên mô hình tính chỉ có một bản;
   thêm môn KHTN với bốn chủ đề, sáu bài chỉ thuộc KHTN chuyển sang; thẻ trong một chủ đề xếp theo lớp tăng dần.
   KHAC[mã bài con]: phần khác bài gốc. lv: [khóa mức của bài gốc, định tính?, thuộc tính thêm cho hàm vẽ (bi: vẽ viên bi thay xe)]; bo: thông số khóa lại (ẩn, luôn lấy giá trị ghi ở đây);
   params: sửa thông số có sẵn; them: thông số mới; các trường khác (show, rec, card, graph, explain, apply, views, model, data…) thay trường cùng tên, null là bỏ.
   Bài con có goc: mã bài gốc, lvk: khóa mức dùng để mở bài đã lưu trước khi tách (mp.js, hàm dung). */
(function(){
if(!window.PHS_FLAGS||!PHS_FLAGS.mophong_tach_lop||!window.MPS2||!window.MPK||!window.MP_CAT||!window.MP_TACH) return;
const vn=MPS2.vn, K=MPK, T=K.T, REG=MPS2.REG, C=MP_CAT;

/* ---- Bài 68. Sự chuyển thể ---- */
const KHAC={
'ly.nhiet.chuyen-the-k6':{ lv:['K6',1], bo:{T0:-20}, card:null, graph:null, apply:null, data:null, views:{second:null},
  explain(st,p,d){ const L={
    r:['Nước đá ở thể rắn đang nóng lên, nhiệt độ tăng dần tới 0 °C.'],
    nc:['Nước đá đang nóng chảy: chuyển từ thể rắn sang thể lỏng. Trong suốt lúc nóng chảy, nhiệt độ giữ ở 0 °C.','Quá trình ngược lại, nước lỏng chuyển thành nước đá khi bị làm lạnh, gọi là đông đặc.'],
    l:['Nước đá đã tan hết. Nước ở thể lỏng nóng dần lên, nhiệt độ tăng dần tới 100 °C.','Nước bay hơi ở mặt thoáng ngay cả khi chưa sôi; nước càng nóng thì bay hơi càng nhanh.'],
    s:['Nước đang sôi ở 100 °C: nước chuyển sang thể khí (hơi nước) cả trong lòng và trên mặt thoáng, nên thấy nhiều bọt khí. Trong suốt lúc sôi, nhiệt độ không đổi.'],
    k:['Toàn bộ nước đã chuyển sang thể khí. Hơi nước gặp vật lạnh thì trở lại thể lỏng, gọi là ngưng tụ.']}[d.ph]||[]; return L.map(t=>({t:T(t)})); },
  limits:['Đun ở áp suất khí quyển bình thường nên nước sôi ở 100 °C','Bỏ qua nhiệt truyền ra không khí và làm nóng cốc','Thời gian thực tế dài hơn vì bếp không truyền hết nhiệt cho nước'] },
'ly.nhiet.chuyen-the':{ lv:['VL12'] },

/* ---- Bài 70. Năng lượng ---- */
'ly.co.nang-luong-k6':{ lv:['K6',1,{bi:1}], rep0:{second:true}, bo:{m:1}, card:null, graph:null, apply:null, data:null,
  params:{ mu:{l:'Ma sát',opts:[[0,'Không có ma sát'],[0.05,'Có ma sát']],def:0.05,doc:v=>+v>0?0.05:0} },
  explain(st,p,d){ const xuong=st.v*st.x<0, L=[];
    L.push(d.hh<0.02?'Ở đáy máng, viên bi chạy nhanh nhất: năng lượng chủ yếu ở dạng động năng.':d.v<0.05?'Viên bi dừng tức thời ở điểm cao: năng lượng chủ yếu ở dạng thế năng.':xuong?'Viên bi đang đi xuống và nhanh dần: thế năng chuyển dần thành động năng.':'Viên bi đang đi lên và chậm dần: động năng chuyển dần thành thế năng.');
    if(st.rest) L[0]='Viên bi đã dừng ở đáy máng: toàn bộ năng lượng ban đầu đã chuyển thành nhiệt.';
    L.push(p.mu>0?'Có ma sát: một phần năng lượng chuyển thành nhiệt ở chỗ tiếp xúc giữa viên bi và máng. Phần này là năng lượng hao phí, nên viên bi lên thấp dần rồi dừng lại.':'Không có ma sát: không có năng lượng hao phí nên viên bi lên đúng độ cao ban đầu. Trong thực tế, năng lượng hao phí luôn xuất hiện.');
    return L.map(t=>({t:T(t)})); },
  limits:['Coi viên bi là một vật nhỏ trượt trên máng, bỏ qua sức cản không khí','Chiều cao cột so với năng lượng ban đầu của viên bi'] },
'ly.co.nang-luong-k9':{ lv:['K9',0,{bi:1}],
  explain(st,p,d,lv,ctx){ return this.goc0.explain(st,p,d,{thcs:true},ctx).concat([{t:T('Lúc này động năng {a}, thế năng {b}, cơ năng W = {c}.',{a:ctx.f('Wd',d.Wd),b:ctx.f('Wt',d.Wt),c:ctx.f('W',d.W)})}]); } },
'ly.co.nang-luong':{ lv:['VL10'], apply:null, qty:{h:{l:'Độ cao thả vật',u:'m',dec:1}},
  show:['hh','v','Wt','Wd','W','Q','vmax'], rec:{cols:['h','t','hh','v','Wt','Wd','W','Q','vmax']},
  /* quét độ cao: mỗi lần thả ghi trạng thái lúc vật tới đáy máng lần đầu */
  sweep:{k:'h',vals:[0.5,1,1.5,2,2.5,3],l:'Quét độ cao thả'}, model:{sweepDone:st=>st.x>=0||st.rest||st.t>=60},
  data:{x:'h',y:'vmax',reg:'pow',fn:()=>'sqrt(19.6*x)',ask:'Số mũ b của y = a·x^b gần bằng bao nhiêu? So với công thức v = √(2gh), hệ số a ứng với đại lượng nào?'} },

/* ---- Bài 33. Hai xúc xắc ---- */
'toan.xs.hai-xuc-xac-l8':{ lv:['T8'], card:(p,d,lv,ctx)=>K.card([esc(T('Xác suất thực nghiệm'))+' = k / n','n: '+esc(T('số lần gieo'))+'; k: '+esc(T('số lần có tổng bằng {s}',{s:p.s})),esc(T('Xác suất của biến cố'))+' = '+cach(p.s)+'/36 = '+ctx.f('p',cach(p.s)/36)]),
  apply:null, graph:null, rep0:{second:true}, qty:{p:{l:'Xác suất của biến cố',dec:3},n:{l:'Số lần gieo',dec:0},dd:{l:'Chênh lệch',dec:3}},
  views:{secondName:'Đồ thị theo số lần gieo',second:doThi},
  explain(st,p,d,lv,ctx){ const v={n:d.n,f:ctx.n('f',d.f),p:ctx.n('p',d.p),d:ctx.n('dd',d.dd),s:p.s};
    return [{t:d.n<30?T('Mới gieo {n} lần: xác suất thực nghiệm còn thay đổi nhiều, chưa thể kết luận.',v):T('Sau {n} lần gieo, xác suất thực nghiệm của biến cố “tổng bằng {s}” là {f}; xác suất của biến cố là {p}; chênh lệch {d}.',v)},
      {t:T('Đường xác suất thực nghiệm lên xuống mạnh lúc đầu, rồi càng gieo nhiều lần càng sát đường nét đứt là xác suất của biến cố.')}]; },
  limits:['Hai xúc xắc cân đối và đồng chất','36 kết quả có cùng khả năng xảy ra'] },
'toan.xs.hai-xuc-xac-l9':{ lv:['T9'], bo:{batch:10,nmax:1000}, time:'none', apply:null, graph:null,
  model:{ init:()=>({t:0}), step(){}, done:()=>true, derived:(st,p)=>({valid:true,w:cach(p.s),om:36,ps:phanSo(cach(p.s)),p:cach(p.s)/36}) },
  qty:{s:{l:'Tổng số chấm',dec:0},w:{l:'Số kết quả thuận lợi',dec:0},om:{l:'Số kết quả có thể',dec:0},ps:{l:'Xác suất của biến cố'}},
  show:['w','om','ps'], rec:{cols:['s','w','om','ps']},
  views:{macro:bang36,second:null},
  card:p=>K.card([esc(T('Không gian mẫu Ω gồm 36 kết quả (a; b), a và b là số chấm của xúc xắc thứ nhất, thứ hai.')),esc(T('Xác suất'))+' = '+esc(T('số kết quả thuận lợi'))+' / '+esc(T('số kết quả có thể'))+' = '+phanSo(cach(p.s))]),
  explain(st,p){ return [{t:T('Các kết quả thuận lợi cho biến cố “tổng bằng {s}”: {l}.',{s:p.s,l:cap(p.s).map(q=>'('+q.join('; ')+')').join(', ')})},{t:T('Có {w} kết quả thuận lợi trong 36 kết quả có thể nên xác suất của biến cố là {p}.',{w:cach(p.s),p:phanSo(cach(p.s))})}]; },
  limits:['Hai xúc xắc cân đối và đồng chất','36 kết quả có cùng khả năng xảy ra'] },
'toan.xs.hai-xuc-xac':{ lv:['L'], rep0:{second:true}, params:{s:{reset:true},batch:{reset:true},nmax:{reset:true}}, keepState(){},
  them:[{k:'bd',l:'Cách biểu diễn không gian mẫu',opts:[['cay','Sơ đồ hình cây'],['bang','Bảng 36 kết quả']],def:'cay',cu:'bang'}],
  views:{secondName:'Không gian mẫu',second(c,W,H,st,p,d,ctx){ (p.bd==='bang'?REG['toan.xs.hai-xuc-xac'].goc0.views.second:cay)(c,W,H,st,p,d,ctx); }} }
};
const cach=s=>6-Math.abs(s-7), cap=s=>[1,2,3,4,5,6].filter(a=>s-a>=1&&s-a<=6).map(a=>[a,s-a]);
const phanSo=w=>{ const g=K.gcd(w,36); return w+'/36'+(g>1?' = '+w/g+'/'+36/g:''); };
const nen=(c,W,H)=>{ c.fillStyle=css('--surface'); c.fillRect(0,0,W,H); };
/* bảng 36 kết quả: hàng là xúc xắc thứ nhất, cột là xúc xắc thứ hai, tô các ô có tổng đang xét */
function bang36(c,W,H,st,p){ nen(c,W,H); const s=Math.max(12,Math.min(16,W/46)), l=s*2.6, t=s*4.2, cw=(W-l-12)/6, ch=(H-t-10)/6;
  K.txt(c,T('Hàng: xúc xắc thứ nhất · Cột: xúc xắc thứ hai'),12,s*1.1,{s:s*.95,w:600,c:K.mut()});
  for(let j=1;j<=6;j++) K.txt(c,String(j),l+cw*(j-.5),t-s*.9,{a:'center',s:s*1.05,w:700});
  for(let i=1;i<=6;i++){ K.txt(c,String(i),l*.5,t+ch*(i-.5),{a:'center',s:s*1.05,w:700}); for(let j=1;j<=6;j++){ const h=i+j===p.s, x=l+cw*(j-1)+2, y=t+ch*(i-1)+2; K.rr(c,x,y,cw-4,ch-4,6); c.fillStyle=h?'#1E8E4E':K.panel(); c.fill(); c.strokeStyle=h?'#14663A':K.line(); c.lineWidth=h?2:1; c.stroke(); K.txt(c,'('+i+'; '+j+')',x+(cw-4)/2,y+(ch-4)/2,{a:'center',s:s,w:h?700:500,c:h?'#fff':K.ink()}); } } }
/* sơ đồ hình cây hai lần gieo: 6 nhánh rồi mỗi nhánh 6 nhánh; nhánh có tổng đang xét tô xanh, ghi (a; b) */
function cay(c,W,H,st,p){ nen(c,W,H); const s=Math.max(12,Math.min(14,W/30)), t=s*3.4, b=H-s*2.2, x0=16, x1=W*.36, x2=W-s*4.6, dy=(b-t)/35, Y=(i,j)=>t+((i-1)*6+j-1)*dy, M=i=>(Y(i,1)+Y(i,6))/2, y0=(t+b)/2, X='#1E8E4E';
  K.txt(c,T('Xúc xắc 1'),x1,s*1.4,{a:'center',s:s,w:700}); K.txt(c,T('Xúc xắc 2'),x2,s*1.4,{a:'center',s:s,w:700});
  for(let i=1;i<=6;i++){ const co=p.s-i>=1&&p.s-i<=6; K.seg(c,x0,y0,x1,M(i),co?X:K.mut(),co?2.2:1.1); for(let j=1;j<=6;j++) if(i+j!==p.s) K.seg(c,x1,M(i),x2,Y(i,j),K.line(),1.1); if(co) K.seg(c,x1,M(i),x2,Y(i,p.s-i),X,2.4); }
  K.txt(c,'1/6',(x0+x1)/2-s*.8,(y0+M(1))/2-s*.9,{a:'center',s:s,w:600,c:K.mut()}); K.dot(c,x0,y0,4,K.ink());
  for(let i=1;i<=6;i++){ const co=p.s-i>=1&&p.s-i<=6; K.dot(c,x1,M(i),s*.85,co?X:K.panel(),co?'#14663A':K.mut()); K.txt(c,String(i),x1,M(i),{a:'center',s:s,w:700,c:co?'#fff':K.ink()}); for(let j=1;j<=6;j++) K.dot(c,x2,Y(i,j),i+j===p.s?4:2,i+j===p.s?X:K.mut()); if(co) K.txt(c,'('+i+'; '+(p.s-i)+')',x2+8,Y(i,p.s-i),{s:s,w:700,c:K.ink()}); }
  K.txt(c,T('{w} nhánh, mỗi nhánh 1/36: P = {p}',{w:cach(p.s),p:phanSo(cach(p.s))}),W/2,H-s,{a:'center',s:s,w:700}); }
/* đồ thị xác suất thực nghiệm theo số lần gieo, nét đứt là xác suất của biến cố */
function doThi(c,W,H,st,p){ nen(c,W,H); const s=12, P=cach(p.s)/36, h=st.hist, n=Math.max(10,st.n), y1=Math.min(1,Math.max(P*2,.3)), l=44, r=W-14, t=46, b=H-40, X=v=>l+(r-l)*v/n, Y=v=>b-(b-t)*Math.min(v,y1)/y1, q=K.nice(y1/4), m=K.nice(n/4);
  for(let v=0;v<=y1+1e-9;v+=q){ K.seg(c,l,Y(v),r,Y(v),K.line(),1); K.txt(c,vn(v,q<.1?2:1),l-6,Y(v),{a:'right',s:s,c:K.mut()}); }
  for(let v=m;v<=n+1e-9;v+=m) K.txt(c,vn(v,0),X(v),b+13,{a:'center',s:s,c:K.mut()});
  K.seg(c,l,t,l,b,K.ink(),1.3); K.seg(c,l,b,r,b,K.ink(),1.3); K.txt(c,T('Số lần gieo'),(l+r)/2,H-10,{a:'center',s:s,w:600});
  K.seg(c,l,Y(P),r,Y(P),K.col(2),1.8,[6,5]);
  c.save(); c.beginPath(); c.rect(l,t-2,r-l,b-t+4); c.clip(); c.strokeStyle=K.col(1); c.lineWidth=2.2; c.lineJoin='round'; c.beginPath(); h.forEach((v,i)=>i?c.lineTo(X(v[0]),Y(v[1])):c.moveTo(X(v[0]),Y(v[1]))); c.stroke(); c.restore();
  K.seg(c,12,14,30,14,K.col(1),2.4); K.txt(c,T('Xác suất thực nghiệm'),36,14,{s:s,w:600}); K.seg(c,12,32,30,32,K.col(2),1.8,[6,5]); K.txt(c,T('Xác suất của biến cố'),36,32,{s:s,w:600}); }

/* ---- dựng bài con, đổi danh mục ---- */
const NHOM=[['chat','Chất và sự biến đổi của chất'],['vs','Vật sống'],['nl','Năng lượng và sự biến đổi'],['td','Trái Đất và bầu trời']];
C.groups=Object.assign({khtn:NHOM},C.groups); Object.assign(KHAC,window.MP_KHAC); /* đợt 2: tach_lop_2.js */
const CHUYEN={'ly.truong.tu-pho':'nl','hoa.cc.can-bang-phuong-trinh':'chat','hoa.pu.bao-toan-khoi-luong':'chat','ly.nhiet.dan-nhiet':'nl','ly.nhiet.doi-luu':'nl','ly.nhiet.buc-xa':'nl'};
C.items.forEach(it=>{ if(CHUYEN[it.id]){ it.s0=it.s; it.s='khtn'; it.g=CHUYEN[it.id]; } }); /* s0: môn trước khi có KHTN, dùng cho bài đã lưu, hình chụp và Thí nghiệm ảo */
Object.keys(MP_TACH).forEach(goc=>{ const g=REG[goc], i=C.items.findIndex(x=>x.id===goc), it=C.items[i], yc=MP_YC[goc]; if(!g||!it) return;
  const B=MP_TACH[goc].map(n=>{ const id=goc+n.d, k=KHAC[id], o=n.poe;
    MPS2.con(g,Object.assign({},k,{ id:id, q:n.q, levels:[Object.assign({k:k.lv[0],l:n.lop,thcs:!!k.lv[1]},k.lv[2])],
      poe:[{q:o.q,opts:o.o.map((t,j)=>['abcd'[j],t]),ans:'abcd'[o.a],why:o.why,mis:o.mis,need:o.need}] }));
    MP_YC[id]={lop:n.lop,c:n.lop+' – '+yc.c.split(' – ').pop(),k:yc.k.filter(x=>x[0]===n.lop).map(x=>['',x[1]]),gan:yc.gan};
    return Object.assign({},it,{id:id,s:n.mon,s0:it.s0||it.s,g:n.cd,ten:n.ten,lop:n.lop,goc:goc,lvk:k.lv[0]},n.d?{t:'new',n:n.ten,cu:it.ten||it.n}:{}); });
  C.items.splice(i,1,...B); });
const lopDau=it=>+((String(it.lop||'').match(/\b(1[0-2]|[6-9])\b/)||[99])[0]);
C.items.map((it,i)=>[it,i]).sort((a,b)=>lopDau(a[0])-lopDau(b[0])||a[1]-b[1]).forEach((x,i)=>{ C.items[i]=x[0]; });
})();
