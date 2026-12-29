/* ===== Mô phỏng tách theo lớp, đợt 2: mười lăm bài Vật lí, Hóa học, Sinh học (docs/mo-phong/SPEC-TACH-LOP.md mục 5) =====
   Chỉ khai báo phần khác bài gốc vào MP_KHAC; tach_lop.js (nạp sau) dựng bài con. Cách ghi từng trường xem đầu tệp tach_lop.js.
   lv[2].gon: 1 – hàm vẽ của bài gốc bỏ những chữ, dụng cụ không thuộc lớp đó. */
(function(){
if(!window.PHS_FLAGS||!PHS_FLAGS.mophong_tach_lop||!PHS_FLAGS.giao_dien_moi||!window.MPS2||!window.MPK||!window.MP_TACH) return;
const vn=MPS2.vn, K=MPK, T=K.T, REG=MPS2.REG, X=MPS2.X, PI=Math.PI, {sin,cos,abs,min,max,floor,round,exp}=Math;
const goc=id=>{ const r=REG[id]; return r.goc0||r; }, noi=L=>L.map(t=>({t:T(t)}));
const nen=(c,W,H)=>{ c.fillStyle=css('--surface'); c.fillRect(0,0,W,H); };
/* thanh trượt đổi thành mức: giá trị đã lưu quy về mức gần nhất */
const muc=O=>v=>O.reduce((a,b)=>abs(b[0]-v)<abs(a-v)?b[0]:a,O[0][0]);
const mucP=(l,O,def)=>({l:l,opts:O,def:def,doc:muc(O)});

/* ---- Bài 72. Sơ đồ năng lượng hoạt hóa: đường không có và có chất xúc tác, chiều cao đỉnh theo Ea ---- */
const EA=p=>X.RX[p.rx].Ea/1000-(p.rx==='h2o2'&&p.xt==='mno2'?17:0);
function soDoEa(c,W,H,st,p){ nen(c,W,H); const s=max(12,min(14,W/34)), l=s*2.4, r=W-14, b=H-s*2.4, t=s*3.6, cao=(b-t)*.52, y0=b-(b-t)*.32, yP=b-(b-t)*.10, x1=l+(r-l)*.18, x2=l+(r-l)*.70, xm=(x1+x2)/2, h=E=>E/75*cao;
  K.arrow(c,l,b,l,t-s*1.6,K.ink(),1.4,7); K.arrow(c,l,b,r,b,K.ink(),1.4,7); K.txt(c,T('Năng lượng'),l+8,t-s*1.6,{s:s,w:600}); K.txt(c,T('Tiến trình phản ứng'),r,b+s*1.2,{a:'right',s:s,w:600});
  const duong=(E,col,w,dash)=>{ const yt=y0-h(E); c.strokeStyle=col; c.lineWidth=w; c.setLineDash(dash||[]); c.beginPath(); c.moveTo(l+4,y0); c.lineTo(x1,y0); for(let i=0;i<=60;i++){ const u=i/60, z=sin(PI*u), k=z*z*(3-2*z), day=u<.5?y0:yP; c.lineTo(x1+(x2-x1)*u,day+(yt-day)*k); } c.lineTo(r-10,yP); c.stroke(); c.setLineDash([]); };
  const hai=p.rx==='h2o2', co=hai&&p.xt==='mno2', D='#C2410C', X1='#1E8E4E';
  if(hai&&co) duong(75,K.mut(),1.8,[6,5]); duong(EA(p),co?X1:D,2.8); if(hai&&!co) duong(58,K.mut(),1.6,[2,5]);
  /* nhãn Eₐ đặt trên đỉnh hoặc dưới vạch chất phản ứng để không đè đường cong */
  const mui=(x,E,col,nh,duoi)=>{ const yt=y0-h(E); K.seg(c,x-26,y0,x+26,y0,K.mut(),1,[3,3]); K.arrow(c,x,y0,x,yt+2,col,2,8); K.txt(c,nh,xm,duoi?y0+s*2.6:yt-s,{a:'center',s:s,w:700,c:col}); };
  if(co){ mui(xm-14,75,K.mut(),'Eₐ = 75 kJ/mol'); mui(xm+14,58,X1,'Eₐ = 58 kJ/mol',1); } else mui(xm,EA(p),D,'Eₐ = '+vn(EA(p),0)+' kJ/mol');
  K.txt(c,T('Chất phản ứng'),l+6,y0+s*1.1,{s:s,w:600}); K.txt(c,T('Sản phẩm'),r-8,yP-s*.9,{a:'right',s:s,w:600});
  if(hai){ const x=r-8; K.txt(c,T('Không có xúc tác'),x,t,{a:'right',s:s,w:co?500:700,c:co?K.mut():D}); K.txt(c,T('Có MnO₂'),x,t+s*1.5,{a:'right',s:s,w:co?700:500,c:co?X1:K.mut()}); } }

/* ---- Bài 71, KHTN 8. Electron tự do: U = 0 chỉ chuyển động hỗn loạn, U > 0 thêm phần dịch chuyển có hướng ---- */
function electronTuDo(c,W,H,st,p,d){ nen(c,W,H); const s=max(12,min(14,W/34)), x0=12, w=W-24, y0=s*4.2, h=H-y0-s*3.4, r=K.rng(4), co=p.U>0, tr=co?6+p.U*2.4:0;
  c.fillStyle=K.panel(); K.rr(c,x0,y0,w,h,10); c.fill(); c.strokeStyle='#B87333'; c.lineWidth=2.4; c.stroke();
  c.save(); K.rr(c,x0,y0,w,h,10); c.clip(); const n=max(6,round(w/46)), m=max(3,round(h/46)); for(let j=0;j<m;j++) for(let i=0;i<n;i++){ const x=x0+w*(i+.5)/n, y=y0+h*(j+.5)/m; K.dot(c,x,y,8.5,'rgba(217,119,60,.45)','rgba(150,80,40,.7)'); K.txt(c,'+',x,y,{a:'center',s:12,w:700}); }
  for(let i=0;i<26;i++){ const bx=r()*w, by=r()*(h-16)+8, a=r()*6.28, b=r()*6.28, k=.8+r()*.9, t=st.t*2.2*k; let x=bx+22*sin(t+a)+13*sin(t*2.3+b)-tr*st.t; x=((x%w)+w)%w; const y=y0+min(h-6,max(6,by+18*cos(t*1.13+b)+10*sin(t*2.7+a))); K.dot(c,x0+x,y,4.6,'#1C7ED6','#0B4A8A'); if(co) K.arrow(c,x0+x-6,y,x0+x-17,y,'#1C7ED6',1.5,5); } c.restore();
  K.wtxt(c,T(co?'Electron tự do dịch chuyển có hướng: có dòng điện':'Electron tự do chuyển động hỗn loạn: chưa có dòng điện'),x0,s*1.3,w,{s:s,w:700,c:co?'#1E8E4E':K.col(2)});
  const y=H-s*1.9; K.dot(c,x0+8,y,5,'#1C7ED6'); K.txt(c,T('electron tự do'),x0+18,y,{s:s,w:600}); const xi=W*.5; K.dot(c,xi,y,6.5,'rgba(217,119,60,.45)','rgba(150,80,40,.7)'); K.txt(c,'+',xi,y,{a:'center',s:11,w:700}); K.txt(c,T('ion dương'),xi+12,y,{s:s,w:600}); }

/* ---- Bài 69, KHTN 7. Màn hình dao động kí: trục ngang là thời gian thật để đọc được tần số ---- */
const CUA={10:.4,50:.1,100:.04,262:.02,440:.01,1000:.004,5000:.001,20000:.0002,40000:.0001}, sg=v=>vn(v,max(0,Math.ceil(-Math.log10(v)-1e-9)));
function daoDongKi(c,W,H,st,p){ nen(c,W,H); const s=max(12,min(14,W/34)), l=12, r=W-12, t=s*3.4, b=H-s*3, w=r-l, h=b-t, tm=CUA[p.f], n=p.f*tm, ym=(t+b)/2, k=h*.42;
  c.fillStyle='#0F2A22'; K.rr(c,l,t,w,h,8); c.fill(); for(let i=1;i<10;i++) K.seg(c,l+w*i/10,t+2,l+w*i/10,b-2,'rgba(140,220,180,.22)',1); for(let i=1;i<8;i++) K.seg(c,l+2,t+h*i/8,r-2,t+h*i/8,'rgba(140,220,180,'+(i===4?.55:.22)+')',i===4?1.4:1);
  c.strokeStyle='#7CF0A8'; c.lineWidth=2.4; c.lineJoin='round'; c.beginPath(); const N=max(300,round(w)); for(let i=0;i<=N;i++) c.lineTo(l+w*i/N,ym-k*p.A*sin(2*PI*n*i/N)); c.stroke();
  const xa=l+w*(.25/n); K.arrow(c,xa,ym,xa,ym-k*p.A,'#FFD166',2,7); K.txt(c,T('biên độ'),xa+6,max(t+s,ym-k*p.A-s*.8),{s:s,w:700,c:'#FFD166'});
  K.txt(c,T('Màn hình dao động kí'),l,s*1.3,{s:s,w:700}); K.arrow(c,W/2-s*5,b+s*1.2,l,b+s*1.2,K.mut(),1.3,6); K.arrow(c,W/2+s*5,b+s*1.2,r,b+s*1.2,K.mut(),1.3,6); K.txt(c,sg(tm)+' s',W/2,b+s*1.2,{a:'center',s:s,w:700}); }

/* ---- Bài 76. Bảng so sánh nguyên phân – giảm phân; s10: thêm các dòng về sắp xếp, tiếp hợp ---- */
const soSanh=s10=>function(c,W,H,st,p){ nen(c,W,H); const n2=X.GLO[p.loai].n2, n=n2/2, R=[['Số lần phân bào','1','2'],['Số lần NST nhân đôi','1','1']].concat(s10?[['Tiếp hợp, trao đổi chéo','Không có','Có, ở kì đầu I'],['NST kép ở kì giữa','Xếp một hàng','Kì giữa I hai hàng, kì giữa II một hàng']]:[],[['Số tế bào con','2','4'],['Số NST mỗi tế bào con','2n = '+n2,'n = '+n]],[['Ý nghĩa','Cơ thể lớn lên, sinh sản vô tính','Tạo giao tử cho sinh sản hữu tính']]);
  const x=[8,8+(W-16)*.32,8+(W-16)*.64,W-8], pad=6, dong=(t,w,s,b)=>{ c.font=(b||500)+' '+s+'px '+css('--f-body'); let k=1, l=''; t.split(' ').forEach(z=>{ const q=l?l+' '+z:z; if(l&&c.measureText(q).width>w){ k++; l=z; } else l=q; }); return k; };
  const rows=[['','Nguyên phân','Giảm phân']].concat(R).map(r=>r.map(v=>v?T(v):'')); let s=14, hs; for(;s>=9;s-=.5){ hs=rows.map((r,i)=>max(...r.map((v,j)=>dong(v,x[j+1]-x[j]-2*pad,s,i&&j?500:700)))*s*1.3+s*.9); if(hs.reduce((a,b)=>a+b)<=H-12) break; }
  const du=max(0,(H-12-hs.reduce((a,b)=>a+b))/rows.length); let y=6; rows.forEach((r,i)=>{ const h=hs[i]+min(du,s*1.2); r.forEach((v,j)=>{ const w=x[j+1]-x[j]; c.fillStyle=i===0||j===0?K.panel():css('--surface'); c.fillRect(x[j],y,w,h); c.strokeStyle=K.line(); c.lineWidth=1; c.strokeRect(x[j],y,w,h); if(!v) return; const b=i&&j?500:700, k=dong(v,w-2*pad,s,b); K.wtxt(c,v,x[j]+pad,y+h/2-(k-1)*s*.65,w-2*pad,{s:s,w:b,c:!i?K.col(j===1?1:2):K.ink()}); }); y+=h; }); };

/* ---- Bài 78, KHTN 9. Tháo xoắn, ghép nucleotide từng bước: một lần tái bản dài 10 bước, tách dần 8 cặp từ trái sang ---- */
const TB=10, DOAN='ATGCCGTA', BU={A:'T',T:'A',G:'C',C:'G'}, BC={A:'#D9382B',T:'#C27C0E',G:'#2F9E44',C:'#2A74C4'};
function thaoXoan(c,W,H,st,p){ nen(c,W,H); const s=max(12,min(14,W/34)), xong=st.n>=p.kmax, b=xong?TB:st.b, cw=min(52,(W-28)/8), x0=(W-cw*8)/2, o=min(cw*.72,H*.085), ym=H*.54, mo=min(H*.21,o*3.1);
  K.wtxt(c,T(b<=0?'DNA ban đầu: hai mạch liên kết theo A – T, G – C':b<8.6?'Hai mạch tách nhau, nucleotide tự do ghép vào từng mạch: A với T, G với C':'Hai phân tử DNA con giống nhau và giống phân tử DNA ban đầu'),12,s*1.3,W-24,{s:s,w:700});
  const o1=(x,y,t,moi,len)=>{ K.rr(c,x+2,y,cw-4,o,5); c.fillStyle=BC[t]; c.fill(); if(moi){ c.strokeStyle='#1C7ED6'; c.lineWidth=2.6; c.stroke(); } K.txt(c,t,x+cw/2,y+o/2+.5,{a:'center',s:min(16,o*.72),w:700,c:'#fff'}); K.rr(c,x-.5,len>0?y-6:y+o+1,cw+1,5,2.5); c.fillStyle=moi?'#1C7ED6':'#C92A2A'; c.fill(); };
  for(let i=0;i<8;i++){ const t=DOAN[i], u=BU[t], x=x0+i*cw, g=max(0,min(1,b-i)), gh=max(0,min(1,b-i-1)), k=g*g*(3-2*g), yA=ym-o-1-mo*k, yB=ym+1+mo*k;
    o1(x,yA,t,false,1); o1(x,yB,u,false,-1); if(gh>0){ c.globalAlpha=min(1,gh*1.6); const z=(1-gh)*o*1.1; o1(x,yA+o+2+z,u,true,-1); o1(x,yB-o-2-z,t,true,1); c.globalAlpha=1; } }
  if(b>0&&b<8.6){ const r=K.rng(7); for(let i=0;i<6;i++){ const t='ATGC'[i%4], x=x0+cw*(min(7.2,b+.6)+r()*.9), y=ym-mo+r()*2*mo; if(x>W-14||abs(y-ym)<o*1.2) continue; K.dot(c,x,y,s*.62,BC[t],'#1C7ED6'); K.txt(c,t,x,y+.5,{a:'center',s:s*.8,w:700,c:'#fff'}); } }
  const y=H-s*1.1; [['#C92A2A','mạch khuôn',12],['#1C7ED6','mạch mới',W*.5]].forEach(q=>{ K.rr(c,q[2],y-3,16,6,3); c.fillStyle=q[0]; c.fill(); K.txt(c,T(q[1]),q[2]+21,y,{s:s,w:600}); }); }

/* ---- Bài 83, KHTN 7. Đồ thị s – t của lần đang chạy và ba lần ghi gần nhất (tính lại từ tốc độ, thời gian phản ứng đã ghi) ---- */
const xeS=(v0,tr,t)=>{ const r=MPS2.KM3.stop(v0,tr,.7), z=max(0,min(t,r.ts)-tr); return r.v*min(t,tr)+r.v*z-r.a*z*z/2; };
function doThiST(st,p,recs){ const hep=innerWidth<560, ts=(v,tr)=>MPS2.KM3.stop(v,tr,.7).ts+.5, L=[]; recs.slice().reverse().forEach(r=>{ if(r.v0!=null&&L.length<3&&!L.some(q=>q.v0===r.v0&&q.tr===r.tr)) L.push(r); });
  const x1=max(2,ts(p.v0,p.tr),...L.map(r=>ts(r.v0,r.tr))), C=[2,3,5], S=L.map((r,i)=>{ const P=[]; for(let k=0;k<=80;k++){ const t=ts(r.v0,r.tr)*k/80; P.push([t,xeS(r.v0,r.tr,t)]); } return {pts:P,w:2,color:K.col(C[i])}; });
  return {x0:0,x1:x1,y0:0,y1:max(10,xeS(p.v0,p.tr,99),...L.map(r=>xeS(r.v0,r.tr,99)))*1.28,series:S.concat([{pts:st.hist.map(q=>[q[0],q[1]]),w:2.8,color:K.col(1)}]),xlab:T('Thời gian t (s)'),ylab:T('Quãng đường s (m)'),vlines:[{x:p.tr,t:hep?'':T('bắt đầu phanh')}],legend:[[hep?p.v0+' km/h':T('Đang chạy: {v} km/h',{v:p.v0}),K.col(1)]].concat(L.map((r,i)=>[hep?r.v0+' km/h':T('Đã ghi: {v} km/h',{v:r.v0}),K.col(C[i])]))}; }

/* ---- thêm CO₂ cho bài liên kết (chương trình KHTN 7 có nêu) ---- */
X.SUB.CO2={a:'C',b:'O',n:2,kind:'cht',pairs:4,ord:2,bp:-78}; X.SUBL.CO2='CO₂';
const chat=L=>L.map(k=>[k,X.SUBL[k]]);

const AS=[[0,'Tối hoàn toàn'],[200,'Yếu'],[600,'Vừa'],[1200,'Mạnh']], ASN=[[0,'Tối hoàn toàn'],[200,'Yếu'],[800,'Vừa'],[1500,'Mạnh']];
/* chuyển động của hạt, sóng âm vẽ chậm hơn thật: không ghi “Thời gian như thực tế” */
const CHAM={dongho:'Đã làm chậm để dễ quan sát'};
const THCS={card:null,graph:null,apply:null,data:null};

window.MP_KHAC=Object.assign(window.MP_KHAC||{},{
/* ===== Vật lí ===== */
'ly.nhiet.khi-ap-suat-k8':{ ...CHAM, lv:['K8',1,{gon:1}], bo:{V:2.5,n:.1,g:'N2'}, ...THCS, views:{second:null},
  params:{T:mucP('Nhiệt độ',[[223,'−50 °C'],[273,'0 °C'],[300,'27 °C'],[373,'100 °C'],[473,'200 °C']],300)},
  explain:(st,p)=>noi(['Các phân tử khí luôn chuyển động hỗn loạn không ngừng.',p.T>=330?'Khi được làm nóng, các phân tử khí chuyển động nhanh hơn và nội năng của khí tăng.':p.T<=280?'Khi bị làm lạnh, các phân tử khí chuyển động chậm hơn và nội năng của khí giảm.':'Đổi nhiệt độ để so sánh: làm nóng thì các phân tử chuyển động nhanh hơn, làm lạnh thì chậm hơn.']),
  limits:['Vẽ trong mặt phẳng, số phân tử trên hình rất ít so với thực tế','Bình kín, thể tích không đổi'] },
'ly.nhiet.khi-ap-suat':{ ...CHAM, lv:['VL12'] },

'ly.song.song-am-k7':{ ...CHAM, lv:['K7',1], bo:{md:'kk'}, card:null, graph:null, data:null, rep0:{second:true}, views:{secondName:'Đồ thị dao động (máy hiện sóng)',second:daoDongKi},
  explain(st,p,d,lv,ctx){ const tm=CUA[p.f]; return this.goc0.explain(st,p,d,{thcs:true},ctx).concat([{t:T('Đọc trên đồ thị: trong {t} s có {n} dao động nên tần số là {n} : {t} = {f}. Đường biểu diễn càng cao thì biên độ càng lớn, âm càng to.',{t:sg(tm),n:vn(p.f*tm,p.f===262?2:p.f===440?1:0),f:ctx.f('f',p.f)})}]); },
  limits:['Sóng âm vẽ trong mặt phẳng, chỉ một tần số (âm đơn)','Hình chuyển động được làm chậm rất nhiều để mắt theo dõi được','Khoảng thời gian trên màn hình dao động kí thay đổi theo tần số để luôn thấy vài dao động'] },
'ly.song.song-am':{ ...CHAM, lv:['VL11'], apply:null },

'ly.dien.dinh-luat-ohm-k8':{ ...CHAM, lv:['K8',1,{gon:1}], bo:{mat:'nicr',l:1,S:.5}, params:{U:{def:0}}, ...THCS, rep0:{macro:false,second:true}, views:{secondName:'Electron tự do trong dây',second:electronTuDo},
  explain:(st,p)=>noi([p.U>0?'Có nguồn điện: ngoài chuyển động hỗn loạn, các electron tự do còn dịch chuyển có hướng dọc theo dây. Đó là dòng điện.':'Chưa nối nguồn điện (hiệu điện thế bằng 0): các electron tự do trong dây kim loại chuyển động hỗn loạn, chưa có dòng điện.','Dòng điện là dòng chuyển dời có hướng của các hạt mang điện; trong kim loại, hạt mang điện là electron tự do.']),
  limits:['Hình phóng to rất nhiều lần, chỉ vẽ một số ít electron và ion','Chuyển động của electron vẽ để dễ quan sát, không đúng tốc độ thật'] },
'ly.dien.dinh-luat-ohm-k9':{ lv:['K9'], show:['U','Rw','I','P'], views:{second:null},
  card:(p,d,lv,ctx)=>K.card(['I = U / R = '+ctx.f('I',d.I),'R = ρ · l / S = '+ctx.f('Rw',d.Rw)+'; ρ<sub>'+esc(T(X.MAT[p.mat].l).toLowerCase())+'</sub> = '+vn(X.MAT[p.mat].rho*1e8,1)+' · 10⁻⁸ Ω·m','P = U · I = '+ctx.f('P',d.P)]),
  explain(st,p,d,lv,ctx){ const L=this.goc0.explain(st,p,d,{k:'K9'},ctx); if(p.U===0) L[0]={t:T('Chưa có hiệu điện thế nên không có dòng điện qua dây.')};
    L[1]={t:T('Điện trở R = {R} tỉ lệ thuận với chiều dài, tỉ lệ nghịch với tiết diện dây và phụ thuộc vật liệu làm dây.',{R:ctx.f('Rw',d.Rw)})}; return L; },
  limits:['Nhiệt độ dây coi như không đổi (thực tế điện trở kim loại tăng khi nóng lên)','Nguồn lí tưởng, bỏ qua điện trở dây nối'] },
'ly.dien.dinh-luat-ohm':{ ...CHAM, lv:['VL11'], apply:null, rep0:{second:true}, show:['vd','I','U','Rw','P'], rec:{cols:['U','l','S','Rw','I','vd']}, qty:{vd:{l:'Tốc độ dịch chuyển của electron',u:'mm/s',dec:3}},
  card:(p,d,lv,ctx)=>K.card(['I = S · n · v · e ⇒ v = I / (S · n · e) = '+ctx.f('vd',d.vd),'R = U / I = '+ctx.f('Rw',d.Rw)+'; R = ρ · l / S']),
  explain(st,p,d,lv,ctx){ return this.goc0.explain(st,p,d,{k:'K9'},ctx).concat(p.U>0?[{t:T('Từ I = Snve: tốc độ dịch chuyển của electron chỉ khoảng {v}, rất chậm. Đèn vẫn sáng ngay khi đóng mạch vì điện trường lan truyền dọc dây gần như tức thời, mọi electron trong dây cùng bắt đầu dịch chuyển.',{v:ctx.f('vd',d.vd)})}]:[]); } },

'ly.truong.cam-ung-dien-tu-k9':{ lv:['K9',1,{gon:1}], bo:{N:400,Bm:.3}, params:{f:{l:'Tốc độ quay',u:'vòng/s'}}, ...THCS, views:{second:null},
  explain(st,p,d,lv,ctx){ const L=this.goc0.explain(st,p,d,{thcs:true},ctx); if(p.mode==='vao'||p.mode==='ra') L[L.length-1]={t:T('Nam châm chuyển động càng nhanh thì số đường sức từ qua cuộn dây biến thiên càng nhanh, kim điện kế lệch càng nhiều.')}; return L; },
  limits:['Đường sức từ vẽ theo mô hình nam châm nhỏ, chỉ vẽ các đường trong mặt phẳng hình','Thời gian chạy chậm 4 lần để dễ quan sát'] },
'ly.truong.cam-ung-dien-tu':{ lv:['VL12'], rec:{cols:['N','v','t','Phi','e']} },

'ly.co.toc-do-phanh-k7':{ lv:['K7'], qty:{v0:{l:'Tốc độ ban đầu',u:'km/h',dec:0},tr:{l:'Thời gian phản ứng',u:'s',dec:1}}, bo:{mat:'kho'}, graph:doThiST, sweep:{k:'v0',vals:[30,60],l:'Ghi hai xe: 30 km/h và 60 km/h'}, data:{x:'v0',y:'d',reg:null,creg:false,fn:()=>null},
  card:(p,d,lv,ctx)=>K.card([esc(T('Tốc độ'))+' v = s / t; 1 m/s = 3,6 km/h',esc(T('Quãng đường dừng xe'))+' = '+esc(T('Quãng đường phản ứng').toLowerCase())+' + '+esc(T('Quãng đường phanh').toLowerCase())+' = '+ctx.f('dpu',d.dpu)+' + '+ctx.f('dph',d.dph)+' = '+ctx.f('d',d.d)]),
  explain(st,p,d,lv,ctx){ const g=this.goc0.explain(st,p,d,{k:'K7'},ctx); return [g[0],g[2],
    {t:T('Tìm tốc độ từ đồ thị: trong {t} s đầu xe đi được {s} nên tốc độ là {s} : {t} s = {v} m/s, tức {k} km/h.',{t:vn(p.tr,1),s:ctx.f('dpu',d.dpu),v:vn(p.v0/3.6,1),k:vn(p.v0,0)})},
    {t:T('Xe chạy càng nhanh thì đường biểu diễn càng dốc, quãng đường phản ứng và quãng đường phanh càng dài. Ghi vài lần với tốc độ khác nhau để so sánh các đường trên cùng một đồ thị.')}].concat(g.slice(3)); },
  limits:['Đường khô, thẳng, nằm ngang; bỏ qua sức cản không khí','Tốc độ giảm đều trong lúc phanh'] },
'ly.co.toc-do-phanh':{ lv:['VL10'], qty:{v0:{l:'Tốc độ ban đầu',u:'km/h',dec:0},tr:{l:'Thời gian phản ứng',u:'s',dec:1}}, apply:null, show:['v','s','dpu','dph','d','a'], rec:{cols:['v0','tr','dpu','dph','d','a']} },

'ly.tv.trang-nhat-nguyet-thuc-k6':{ lv:['K6',1], bo:{inc:5.1,node:90}, params:{a0:{l:'Tuổi Trăng'}}, ...THCS, rep0:{second:true},
  /* không xét nhật thực, nguyệt thực, thủy triều; 0,54 là biên độ để hình Trái Đất không phình */
  model:{ derived:(st,p)=>Object.assign(goc('ly.tv.trang-nhat-nguyet-thuc').model.derived(st,p),{ecl:null,tide:.54}) },
  explain:(st,p,d)=>[{t:T('{n}: hình bên là Mặt Trăng lúc này nhìn từ Trái Đất.',{n:T(d.pn)})}].concat(noi(['Mặt Trời là thiên thể tự phát sáng. Mặt Trăng không tự phát sáng mà phản xạ ánh sáng Mặt Trời; các hành tinh và sao chổi cũng vậy.','Luôn có một nửa Mặt Trăng được chiếu sáng. Mặt Trăng quay quanh Trái Đất nên phần được chiếu sáng mà ta nhìn thấy thay đổi: khi tròn, khi khuyết.','Chạy mô phỏng và theo dõi thời gian từ lần Trăng tròn này tới lần Trăng tròn tiếp theo: khoảng 29,5 ngày.'])),
  limits:['Quỹ đạo tròn, nhìn từ phía trên, không theo tỉ lệ khoảng cách và kích thước'] },
'ly.tv.trang-nhat-nguyet-thuc':{ lv:['CD102'] },

/* ===== Hóa học ===== */
'hoa.ts.toc-do-phan-ung-k8':{ lv:['K8',1], ...THCS, views:{second:null}, limits:['Lượng đá vôi coi là dư','Thời gian phản ứng chọn để thấy rõ trong vài phút','Bỏ qua khí tan trong nước và nhiệt tỏa ra làm nóng dung dịch'] },
'hoa.ts.toc-do-phan-ung-h10':{ lv:['H10'] },
'hoa.ts.toc-do-phan-ung':{ lv:['CD101'], bo:{C:1,dg:'vien'}, params:{rx:{def:'h2o2'}}, apply:null, rep0:{second:true}, views:{secondName:'Sơ đồ năng lượng',second:soDoEa},
  model:{ derived(st,p){ const d=goc('hoa.ts.toc-do-phan-ung').model.derived(st,p); d.Ea=EA(p); d.k3=d.k*1000; return d; } },
  qty:{Ea:{l:'Năng lượng hoạt hóa Eₐ',u:'kJ/mol',dec:0},k3:{l:'Hằng số tốc độ k (10⁻³ s⁻¹)',dec:4},kr:{l:'k so với ở 25 °C',u:'lần',dec:2}},
  show:['Ea','k3','kr','gam'], rec:{cols:['Ea','T','k3','kr']},
  card:(p,d,lv,ctx)=>K.card(['k = A · e<sup>−Eₐ / (RT)</sup> ('+esc(T('phương trình Arrhenius'))+')','Eₐ = '+ctx.f('Ea',d.Ea)+'; T = '+vn(p.T,0)+' + 273 = '+vn(p.T+273,0)+' K; R = 8,314 J/(mol·K)','ln(k₂ / k₁) = (Eₐ / R) · (1/T₁ − 1/T₂)']),
  graph(st,p,recs){ const P=[], f=t=>MPS2.KM.kRx(Object.assign({},p,{T:t}))*1000, E=EA(p), R=recs.filter(r=>r.Ea===E&&r.k3!=null).map(r=>[r.T,r.k3]); for(let t=10;t<=60;t++) P.push([t,f(t)]);
    return {x0:10,x1:60,y0:0,y1:f(60)*1.06,series:[{pts:P,w:2.2},{pts:R,type:'dot',r:4,color:K.col(2)}],xlab:T('Nhiệt độ (°C)'),ylab:T('k (10⁻³ s⁻¹)'),marks:[{x:p.T,y:f(p.T),t:T('hiện tại'),color:K.col(3)}]}; },
  data:{x:'T',y:'k3',reg:'exp',pos:true,fn:()=>null,ask:'Giữ nguyên phản ứng và chất xúc tác khi ghi. Từ hệ số b của y = a·e^(bx), hằng số tốc độ k tăng bao nhiêu lần khi nhiệt độ tăng 10 °C (e^(10b))?'},
  explain:(st,p,d,lv,ctx)=>[{t:T('Năng lượng hoạt hóa là năng lượng tối thiểu mà các hạt cần có để va chạm gây ra phản ứng. Ở phản ứng này Eₐ = {e}.',{e:ctx.f('Ea',d.Ea)})},
    {t:p.T===25?T('Nhiệt độ 25 °C là mốc so sánh. Tăng nhiệt độ thì số hạt có đủ năng lượng hoạt hóa tăng mạnh nên k tăng theo phương trình Arrhenius.'):T('Ở {t}, k gấp {k} lần ở 25 °C: nhiệt độ càng cao, số hạt có đủ năng lượng hoạt hóa càng nhiều nên k càng lớn.',{t:ctx.f('T',p.T),k:ctx.n('kr',d.kr)})}]
    .concat(p.rx==='h2o2'?[{t:T(p.xt==='mno2'?'MnO₂ mở đường phản ứng có năng lượng hoạt hóa thấp hơn (58 thay vì 75 kJ/mol) nên k lớn gấp khoảng 1 000 lần; sau phản ứng MnO₂ còn nguyên.':'Chưa có xúc tác, năng lượng hoạt hóa lớn nên H₂O₂ phân hủy rất chậm. Chọn MnO₂ để so sánh hai đường trên sơ đồ năng lượng.')}]:[{t:T('Phản ứng này không dùng chất xúc tác. Chọn phản ứng phân hủy H₂O₂ để xem vai trò của MnO₂.')}]),
  limits:['Năng lượng hoạt hóa, hằng số tốc độ là số liệu của mô hình, chọn để thấy rõ trong vài phút','Khóa nồng độ dung dịch 1 mol/L, đá vôi dạng viên','Sơ đồ năng lượng vẽ đúng tỉ lệ các giá trị Eₐ, phần năng lượng tỏa ra chỉ vẽ tượng trưng'] },

'hoa.nt.lien-ket-k7':{ lv:['K7'], views:{second:null}, show:['kind','pairs','tr'], apply:null, data:null,
  params:{s:{opts:chat(['NaCl','MgO','H2','Cl2','N2','NH3','H2O','CO2']),doc:v=>({KCl:'NaCl',O2:'N2',HCl:'H2',CH4:'CO2'})[v]||v}},
  model:{ derived(st,p){ const d=goc('hoa.nt.lien-ket').model.derived(st,p); d.kind=X.SUB[p.s].kind==='ion'?'Liên kết ion':'Liên kết cộng hóa trị'; return d; } },
  limits:['Mô hình chỉ vẽ các electron lớp ngoài cùng'] },
'hoa.nt.lien-ket':{ lv:['H10'], params:{s:{opts:chat(Object.keys(X.SUB))}}, limits:['Mô hình Bohr chỉ vẽ các electron lớp ngoài cùng','Ranh giới Δχ = 0,4 và 1,7 là quy ước gần đúng','Nhiệt độ sôi theo số liệu tham khảo ở 1 atm; CO₂ không sôi mà thăng hoa ở −78 °C'] },

'hoa.td.acid-base-dien-li-k8':{ lv:['K8',0,{gon:1}], show:['pH','loai'], rec:{cols:['C','pH']}, data:null, views:{secondName:'Các hạt trong dung dịch'},
  params:{k:{opts:[['hcl','HCl'],['ch3cooh','CH₃COOH (giấm)'],['naoh','NaOH'],['nh3','NH₃'],['nacl','NaCl (muối ăn)'],['duong','Đường saccharose'],['nuoc','Nước cất']],def:'hcl'}},
  explain(st,p,d,lv,ctx){ const g=this.goc0.explain(st,p,d,{k:'K8'},ctx); return [g[0],{t:T(d.loai==='Acid'?'Acid tạo ra ion H⁺ trong nước. Dung dịch càng loãng thì càng ít ion H⁺, pH tăng dần về 7.':d.loai==='Base'?'Base tạo ra ion OH⁻ trong nước. Dung dịch càng loãng thì càng ít ion OH⁻, pH giảm dần về 7.':'Chất này không tạo ra ion H⁺ hay OH⁻ nên dung dịch không có tính acid, không có tính base.')}]; },
  limits:['Dung dịch loãng ở 25 °C','Số hạt trên hình rất ít so với thực tế'] },
'hoa.td.acid-base-dien-li':{ lv:['H11'], apply:null },

/* ===== Sinh học ===== */
'sinh.tb.nguyen-phan-k9':{ lv:['K9',0,{gon:1}], bo:{col:'0'}, params:{loai:{opts:[['mh','Mô hình (2n = 4)'],['ruoi','Ruồi giấm (2n = 8)']],doc:v=>v==='mh'?v:'ruoi'}}, ...THCS, views:{second:null}, show:['cells','nst'], rec:{cols:['cells','nst']}, qty:{nst:{l:'Số NST trong mỗi nhân',dec:0}},
  explain(st,p){ const n=X.GLO[p.loai].n2; return [T('Kì trung gian: tế bào lớn lên, các NST ở dạng sợi mảnh và nhân đôi, mỗi NST thành một NST kép.'),T('Kì đầu: các NST kép co ngắn, dày lên; màng nhân biến mất, thoi phân bào hình thành.'),T('Kì giữa: {n} NST kép xếp thành một hàng ở giữa tế bào.',{n:n}),T('Kì sau: mỗi NST kép tách thành hai NST đơn, đi về hai cực của tế bào.'),T('Kì cuối: màng nhân hình thành ở hai cực, mỗi nhân có {n} NST.',{n:n}),T('Tế bào chất phân chia: từ một tế bào có {n} NST tạo ra hai tế bào con, mỗi tế bào có {n} NST giống hệt tế bào ban đầu.',{n:n})].slice(st.stage,st.stage+1).map(t=>({t:t})).concat(noi(['Nguyên phân là hình thức phân chia tế bào tạo ra hai tế bào con có bộ NST giống nhau và giống tế bào ban đầu.'])); },
  limits:['Thời gian các kì đã được rút ngắn','NST vẽ dạng que, mỗi cặp một màu'] },
'sinh.tb.nguyen-phan':{ lv:['S10'] },
'sinh.tb.giam-phan-k9':{ lv:['K9'], bo:{co:'0',sx:1,nd:'khong'}, params:{loai:{opts:[['mh','Mô hình (2n = 4)'],['ruoi','Ruồi giấm (2n = 8)']],def:'ruoi',doc:v=>v==='mh'?v:'ruoi'}}, ...THCS, rep0:{second:true}, views:{secondName:'So sánh với nguyên phân',second:soSanh(false)}, show:['cells','nst'], rec:{cols:['cells','nst']},
  explain(st,p){ const m=X.GLO[p.loai].n2, n=m/2; return [T('Kì trung gian: NST nhân đôi một lần, mỗi NST thành một NST kép.'),T('Kì đầu I: hai NST kép trong mỗi cặp tương đồng bắt cặp với nhau.'),T('Kì giữa I: {n} cặp NST kép xếp thành hai hàng ở giữa tế bào.',{n:n}),T('Kì sau I: hai NST kép trong mỗi cặp tách nhau, đi về hai cực.'),T('Kì cuối I: hết lần phân bào thứ nhất có hai tế bào, mỗi tế bào có {n} NST kép.',{n:n}),T('Kì đầu II: bắt đầu lần phân bào thứ hai, NST không nhân đôi nữa.'),T('Kì giữa II: các NST kép xếp thành một hàng ở giữa mỗi tế bào.'),T('Kì sau II: mỗi NST kép tách thành hai NST đơn, đi về hai cực.'),T('Kì cuối II: từ một tế bào có 2n = {m} tạo ra bốn tế bào con, mỗi tế bào có n = {n} NST.',{m:m,n:n})].slice(st.stage,st.stage+1).map(t=>({t:t})).concat(noi(['Giảm phân tạo giao tử có một nửa số NST; khi thụ tinh, bộ NST của loài được khôi phục. Nguyên phân giúp hợp tử lớn lên thành cơ thể.'])); },
  limits:['Thời gian các kì đã được rút ngắn','NST vẽ dạng que, mỗi cặp một màu'] },
'sinh.tb.giam-phan-s10':{ lv:['S10'], bo:{sx:1,nd:'khong'}, apply:null, rep0:{second:true}, views:{secondName:'So sánh với nguyên phân',second:soSanh(true)}, show:['cells','nst','tt'], rec:{cols:['cells','nst','tt']},
  card:()=>K.card([esc(T('Giảm phân I: các cặp NST kép tương đồng tách nhau → 2 tế bào n NST kép')),esc(T('Giảm phân II: chromatid chị em tách nhau → 4 tế bào n NST đơn'))]),
  explain(st,p,d,lv,ctx){ return this.goc0.explain(st,p,d,{k:'S10'},ctx).slice(0,1).concat(st.stage===8?noi(['Thụ tinh kết hợp hai giao tử n thành hợp tử 2n; hợp tử nguyên phân để phát triển thành cơ thể. Ba quá trình này là cơ sở của sinh sản hữu tính.']):[]); },
  limits:['Thời gian các kì đã được rút ngắn','Trao đổi chéo vẽ ở một đoạn của mỗi cặp'] },
'sinh.tb.giam-phan':{ lv:['S12'], rep0:{second:true} },

'sinh.tdc.quang-hop-k7':{ lv:['K7',1,{gon:1}], graph:null, apply:null, data:null, views:{second:null},
  params:{I:mucP('Cường độ ánh sáng',AS,600),C:mucP('Nồng độ CO₂',[[.02,'Thấp'],[.04,'Vừa'],[.1,'Cao']],.04),Tc:mucP('Nhiệt độ',[[10,'Thấp'],[25,'Vừa'],[42,'Cao']],25)},
  card:()=>K.card([esc(T('Nước + carbon dioxide → glucose + oxygen (cần ánh sáng, diệp lục)'))]),
  explain(st,p,d){ const L=[]; L.push(p.I===0?'Không có ánh sáng: cây không quang hợp nên không tạo ra khí oxygen, ống nghiệm không có bọt khí mới.':'Cây dùng năng lượng ánh sáng để biến nước và carbon dioxide thành glucose và oxygen. Bọt khí thoát ra là khí oxygen.');
    if(p.I===200) L.push('Ánh sáng yếu nên quang hợp yếu, ít bọt khí.'); if(p.I>0&&p.C<.03) L.push('Thiếu carbon dioxide nên quang hợp yếu.'); if(p.I>0&&p.C>.08&&p.Tc===25) L.push('Đủ carbon dioxide: quang hợp mạnh hơn.'); if(p.I>0&&p.Tc!==25) L.push(p.Tc>30?'Nhiệt độ quá cao làm quang hợp giảm hoặc ngừng.':'Nhiệt độ thấp làm quang hợp yếu.');
    L.push('Các yếu tố chủ yếu ảnh hưởng đến quang hợp: ánh sáng, nồng độ carbon dioxide, nhiệt độ, nước.'); return noi(L); },
  limits:['Số bọt khí tỉ lệ với lượng oxygen thoát ra; bỏ qua oxygen tan trong nước','Ba mức thấp, vừa, cao dùng để so sánh, không phải số đo thật'] },
'sinh.tdc.quang-hop':{ lv:['S11'] },

'sinh.dt.tai-ban-dna-k9':{ lv:['K9',0,{gon:1}], bo:{mode:'bbt',N:3000,A:20}, params:{kmax:{l:'Số lần tái bản',max:4,doc:v=>min(4,+v)}}, graph:null, graphExt:null, apply:null, data:null, time:'cont', tscale:2, stepDt:1, tunit:'bước', show:['n','mol'], rec:{cols:['n','mol']}, qty:{n:{l:'Số lần đã tái bản',dec:0}}, rep0:{second:true},
  views:{secondName:'Tháo xoắn và ghép nucleotide',second:thaoXoan},
  /* t: số bước đã qua; b: bước trong lần tái bản đang diễn ra; n: số lần tái bản đã xong */
  model:{ init:()=>({t:0,n:0,b:0}), step(st,p,dt){ if(st.n>=p.kmax) return; st.t=min(p.kmax*TB,st.t+dt); st.n=floor(st.t/TB+1e-6); st.b=max(0,st.t-st.n*TB); }, done:(st,p)=>st.n>=p.kmax },
  card:()=>K.card([esc(T('Nguyên tắc bổ sung: A liên kết T, G liên kết C')),esc(T('Sau k lần tái bản'))+': 2<sup>k</sup> '+esc(T('phân tử'))]),
  explain(st,p,d){ const xong=st.n>=p.kmax, L=[xong?'Mỗi phân tử DNA con giống phân tử DNA ban đầu.':st.b<=0?'Phân tử DNA gồm hai mạch xoắn, các nucleotide của hai mạch liên kết theo nguyên tắc bổ sung: A với T, G với C.':st.b<1?'Tháo xoắn: hai mạch đơn của DNA bắt đầu tách nhau.':st.b<8.6?'Hai mạch đơn tách nhau dần; các nucleotide tự do trong môi trường tế bào kết hợp với từng mạch theo nguyên tắc bổ sung: A với T, G với C.':'Kết thúc một lần tái bản: từ một phân tử DNA tạo ra hai phân tử giống nhau.'];
    return noi(L).concat(st.n?[{t:T('Sau {n} lần tái bản, từ một phân tử DNA ban đầu có {m} phân tử DNA.',{n:st.n,m:d.mol})}]:[]); },
  limits:['Chỉ vẽ một đoạn 8 cặp nucleotide của một phân tử','Quá trình thật cần nhiều loại enzyme và diễn ra ở nhiều chỗ trên phân tử DNA'] },
'sinh.dt.tai-ban-dna':{ lv:['S12'] },

'sinh.tdc.trao-doi-nuoc-k7':{ lv:['K7',1,{gon:1}], bo:{rh:60,Tc:28}, params:{L:mucP('Cường độ ánh sáng',ASN,800)}, graph:null, data:null, rep0:{second:true}, views:{secondName:'Khí khổng'},
  card:()=>K.card([esc(T('Con đường của nước: đất → lông hút → mạch gỗ của rễ, thân → lá → khí khổng → không khí'))]),
  explain(st,p){ const L=['Rễ hút nước và muối khoáng từ đất qua lông hút; nước đi theo mạch gỗ của rễ, thân lên lá rồi thoát ra ngoài qua khí khổng dưới dạng hơi nước.'];
    L.push(p.L===0?'Trong tối khí khổng đóng, cây thoát rất ít hơi nước.':p.dat==='kho'?'Đất khô, cây thiếu nước: khí khổng khép bớt để giảm thoát hơi nước, lá có thể héo.':p.dat==='hk'?'Đất hơi khô: khí khổng khép bớt một phần nên nước thoát ra ít hơn khi đất ẩm.':'Có ánh sáng và đủ nước: khí khổng mở, hơi nước thoát ra ngoài.');
    if(p.L>0&&p.dat!=='kho'&&+p.gio>0) L.push('Gió mang hơi nước ra khỏi bề mặt lá nên thoát hơi nước nhanh hơn.');
    L.push('Thoát hơi nước giúp kéo nước từ rễ lên lá và làm mát lá; khí khổng mở còn để carbon dioxide đi vào lá.'); return noi(L); },
  limits:['Nhiệt độ 28 °C và độ ẩm không khí 60 % giữ không đổi','Một lá đại diện cho cả cây'] },
'sinh.tdc.trao-doi-nuoc':{ lv:['S11'], apply:null },

'sinh.dt.phien-ma-dich-ma-k9':{ lv:['K9'], params:{m:{opts:[['khong','Gene bình thường'],['tt','Gene đột biến']],doc:v=>v==='khong'?v:'tt'}}, apply:null, data:null, show:['naa','pp'], rec:{cols:['naa','pp']},
  explain(st,p,d,lv,ctx){ return this.goc0.explain(st,Object.assign({},p,{m:'khong'}),d,{thcs:true},ctx).concat(p.m==='khong'?[]:[{t:T('Đột biến gene là những biến đổi trong cấu trúc của gene. Ở gene này một cặp nucleotide đã đổi thành cặp khác.')}].concat(st.stage>=4?[{t:T('So với gene bình thường, một amino acid trong chuỗi đã đổi (Lys thành Arg). Protein thay đổi có thể làm tính trạng thay đổi.'),warn:true}]:[])); },
  limits:['Đoạn gene ngắn 8 bộ ba','Chỉ vẽ một ribosome','Mỗi amino acid ghi bằng tên viết tắt ba chữ cái'] },
'sinh.dt.phien-ma-dich-ma':{ lv:['S12'] }
});
})();
