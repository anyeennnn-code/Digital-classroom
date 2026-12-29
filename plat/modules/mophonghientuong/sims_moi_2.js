/* ===== Mô phỏng viết mới, giai đoạn 6 đợt 2 (phiên bản 97) – Sinh học: thẩm thấu, nguyên phân, giảm phân, quang hợp, tái bản DNA.
   Nguyên phân, giảm phân dùng kiểu thời gian theo giai đoạn có tên (time:'stage'). Hàm thuần cho kiểm thử: MPS2.KM2 (tests/t_gd6c.js). */
(function(){
if(!window.MPS2||!window.MPK) return;
const vn=MPS2.vn, K=MPK, T=K.T, PI=Math.PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs, exp=Math.exp;
const R=o=>MPS2.reg(o);
const KM2={};
/* chữ tự xuống dòng trong bề rộng w; trả về y của dòng tiếp theo */
function wtxt(c,t,x,y,w,o){ o=o||{}; const s=o.s||11; c.font=(o.w||500)+' '+s+'px '+css('--f-body'); const words=String(t).split(' '); let line='', yy=y; words.forEach(wd=>{ const tt=line?line+' '+wd:wd; if(c.measureText(tt).width>w&&line){ K.txt(c,line,x,yy,o); line=wd; yy+=s*1.3; } else line=tt; }); if(line){ K.txt(c,line,x,yy,o); yy+=s*1.3; } return yy; }

/* ================= 1. Thẩm thấu ================= */
KM2.osm=pct=>pct*10/58.44*2;      // nồng độ thẩm thấu (osmol/L) của dung dịch NaCl pct %
const CELL={hc:{l:'Hồng cầu người',cin:KM2.osm(0.9),ns:0.4,wall:false},tv:{l:'Tế bào biểu bì lá thài lài tía',cin:0.5,ns:0.3,wall:true}};
/* thể tích tế bào (so với ban đầu) ở trạng thái cân bằng; hồng cầu vỡ khi quá 1,6 lần; tế bào thực vật bị thành tế bào giữ ở 1,05 */
KM2.osEq=(cell,pct)=>{ const C=CELL[cell], co=KM2.osm(pct), free=co<=0?Infinity:C.ns+(1-C.ns)*C.cin/co;
  if(C.wall) return {V:Math.min(1.05,free),lys:false,plas:free<1,turg:free>=1.05};
  return {V:Math.min(1.6,free),lys:free>1.6,plas:false,turg:false}; };
const osKind=(cell,pct)=>{ const co=KM2.osm(pct), ci=CELL[cell].cin; return abs(co-ci)/ci<0.05?'dang':co>ci?'uu':'nhuoc'; };
const OSK={dang:'Đẳng trương',uu:'Ưu trương',nhuoc:'Nhược trương'};
R({ id:'sinh.tb.tham-thau', time:'cont', tscale:0.5,
  q:'Vì sao hồng cầu cho vào nước cất thì vỡ, còn rau muống ngâm nước muối mặn lại héo?',
  levels:[{k:'S10',l:'Sinh học 10'}],
  params:[{k:'cell',l:'Loại tế bào',opts:Object.keys(CELL).map(k=>[k,CELL[k].l]),def:'hc',reset:true},{k:'pct',l:'Nồng độ NaCl của môi trường',u:'%',min:0,max:3,step:0.1,def:0.9,dec:1}],
  qty:{pct:{l:'Nồng độ NaCl',u:'%',dec:1},co:{l:'Nồng độ thẩm thấu ngoài tế bào',u:'osmol/L',dec:3},ci:{l:'Nồng độ thẩm thấu trong tế bào',u:'osmol/L',dec:3},V:{l:'Thể tích tế bào so với ban đầu',u:'%',dec:0},Veq:{l:'Thể tích khi cân bằng',u:'%',dec:0}},
  show:['co','ci','V'], rec:{cols:['pct','co','Veq']}, sweep:{k:'pct',vals:[0,0.3,0.6,0.9,1.5,2,3],l:'Quét nồng độ NaCl 0 – 3 %'},
  keepState(st){ st.done=false; st.lys=st.lys||false; },
  model:{ init(p){ return {t:0,Vw:1,lys:false,hist:[[0,100]]}; },
    step(st,p,dt){ if(st.lys) return; const C=CELL[p.cell], co=KM2.osm(p.pct); let dV=0.8*(C.cin/st.Vw-co)*dt; let Vt=C.ns+(1-C.ns)*(st.Vw+dV);
      if(C.wall&&Vt>1.05){ dV=Math.max(0,((1.05-C.ns)/(1-C.ns))-st.Vw); } st.Vw=Math.max(0.05,st.Vw+dV); st.t+=dt; Vt=C.ns+(1-C.ns)*st.Vw; if(!C.wall&&Vt>1.6) st.lys=true;
      const H=st.hist; if(st.t-H[H.length-1][0]>=0.1){ H.push([st.t,Vt*100]); if(H.length>800) H.shift(); } st.dv=abs(dV)/Math.max(dt,1e-9); },
    derived(st,p){ const C=CELL[p.cell], Vt=C.ns+(1-C.ns)*st.Vw, e=KM2.osEq(p.cell,p.pct); return {valid:true,co:KM2.osm(p.pct),ci:C.cin/st.Vw,V:st.lys?null:Vt*100,Veq:e.lys?null:e.V*100,lys:st.lys,kind:osKind(p.cell,p.pct),eq:e,plas:C.wall&&Vt<1}; },
    done(st){ return st.lys||(st.t>1&&(st.dv||1)<2e-4); }, sweepDone(st){ return st.lys||(st.t>1&&(st.dv||1)<2e-4)||st.t>40; } },
  views:{ secondName:'Màng tế bào nhìn gần (vi mô)',
    macro(c,W,H,st,p,d){ const cx=W/2, cy=H/2+6, s=Math.min(W,H)*0.3, V=st.lys?1.6:(CELL[p.cell].ns+(1-CELL[p.cell].ns)*st.Vw), k=sqrt(V);
      c.fillStyle='rgba(116,192,252,'+(0.06+0.06*p.pct)+')'; c.fillRect(0,0,W,H);
      if(p.cell==='hc'){ if(st.lys){ c.strokeStyle='rgba(224,49,49,.35)'; c.setLineDash([4,4]); c.lineWidth=2; c.beginPath(); c.ellipse(cx,cy,s*1.2,s*0.9,0,0,7); c.stroke(); c.setLineDash([]); const r=K.rng(3); for(let i=0;i<90;i++) K.dot(c,cx+(r()-0.5)*s*3,cy+(r()-0.5)*s*2.2,2,'rgba(224,49,49,.5)'); K.txt(c,T('Hồng cầu đã vỡ (tan máu)'),cx,cy+s*1.15,{a:'center',s:12,w:700,c:K.col(2)}); }
        else { const crn=V<0.9, n=crn?22:60; c.fillStyle='#E03131'; c.beginPath(); for(let i=0;i<=n;i++){ const a=2*PI*i/n, rr=s*k*(crn&&i%2?0.86:1); c.lineTo(cx+rr*cos(a),cy+rr*0.8*sin(a)); } c.fill(); c.fillStyle='rgba(255,255,255,'+(V>1.25?0.05:0.22)+')'; c.beginPath(); c.ellipse(cx,cy,s*k*0.45,s*k*0.33,0,0,7); c.fill(); } }
      else { const bw=s*2.4, bh=s*1.6; c.strokeStyle='#5C940D'; c.lineWidth=6; c.strokeRect(cx-bw/2,cy-bh/2,bw,bh); const f=Math.min(1,V), pw=(bw-12)*Math.pow(f,0.8), ph=(bh-12)*Math.pow(f,0.8);
        c.fillStyle='rgba(174,62,201,.45)'; K.rr(c,cx-pw/2,cy-ph/2,pw,ph,d.plas?ph/2.5:6); c.fill(); c.strokeStyle='#82C91E'; c.lineWidth=2; c.stroke(); const r=K.rng(5); for(let i=0;i<10;i++) K.dot(c,cx-pw/2+6+r()*(pw-12),cy-ph/2+5+r()*(ph-10),3.5,'#37B24D');
        if(d.plas) K.txt(c,T('Co nguyên sinh: khối nguyên sinh chất tách khỏi thành tế bào'),cx,cy+bh/2+16,{a:'center',s:11,w:700,c:K.col(2)}); else if(V>=1.04) K.txt(c,T('Tế bào trương nước, thành tế bào giữ cho không vỡ'),cx,cy+bh/2+16,{a:'center',s:11,w:700,c:K.col(3)}); }
      K.txt(c,T(OSK[d.kind])+' · NaCl '+vn(p.pct,1)+' %',12,16,{s:12,w:700}); },
    second(c,W,H,st,p,d){ const my=H/2, r=K.rng(Math.floor(st.t*4)+2), ci=CELL[p.cell].cin/st.Vw, co=KM2.osm(p.pct);
      c.fillStyle='rgba(255,212,59,.35)'; c.fillRect(0,my-6,W,12); for(let x=6;x<W;x+=14){ K.dot(c,x,my-6,4,'#F59F00'); K.dot(c,x,my+6,4,'#F59F00'); }
      K.txt(c,T('Ngoài tế bào'),10,14,{s:11,w:700,c:K.mut()}); K.txt(c,T('Trong tế bào'),10,my+22,{s:11,w:700,c:K.mut()});
      for(let i=0;i<Math.round(co*40);i++) K.dot(c,10+r()*(W-20),24+r()*(my-40),4,'#868E96'); for(let i=0;i<Math.round(ci*40);i++) K.dot(c,10+r()*(W-20),my+30+r()*(H-my-70),4,'#AE3EC9');
      const net=CELL[p.cell].cin/st.Vw-co; for(let i=0;i<18;i++) K.dot(c,10+r()*(W-20),i<9?24+r()*(my-40):my+30+r()*(H-my-70),2.2,'#4DABF7');
      if(!st.lys&&abs(net)>0.01){ const dn=net>0; K.arrow(c,W-40,dn?my-30:my+30,W-40,dn?my+30:my-30,'#1C7ED6',3,10); K.txt(c,T(dn?'Nước đi vào tế bào':'Nước đi ra khỏi tế bào'),W-52,dn?my+40:my-40,{a:'right',s:11,w:700,c:'#1C7ED6'}); }
      wtxt(c,T('Chấm xám: ion Na⁺, Cl⁻ · chấm tím: chất tan trong tế bào · chấm xanh: nước'),10,H-26,W-20,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Thẩm thấu: nước đi qua màng từ nơi có nồng độ chất tan thấp sang nơi có nồng độ chất tan cao'))+' ('+esc(T('vận chuyển thụ động, không tốn năng lượng'))+')',esc(T('Nồng độ thẩm thấu của dung dịch NaCl'))+' ≈ 2 · C<sub>NaCl</sub> = '+ctx.f('co',d.co)]),
  graph(st){ return {x0:0,x1:Math.max(5,st.t),y0:40,y1:170,series:[{pts:st.hist,w:2.2}],xlab:T('Thời gian (s)'),ylab:T('Thể tích tế bào (%)')}; },
  explain(st,p,d,lv,ctx){ const L=[], C=CELL[p.cell];
    L.push({t:d.kind==='dang'?T('Môi trường đẳng trương: nồng độ chất tan hai bên màng bằng nhau, nước vào và ra như nhau nên tế bào giữ nguyên hình dạng.'):d.kind==='uu'?T('Môi trường ưu trương (nồng độ chất tan ngoài cao hơn trong tế bào): nước thẩm thấu ra khỏi tế bào nên tế bào mất nước, co lại.'):T('Môi trường nhược trương (nồng độ chất tan ngoài thấp hơn): nước thẩm thấu vào tế bào nên tế bào trương lên.')});
    if(p.cell==='hc') L.push({t:d.lys?T('Hồng cầu không có thành tế bào: nước vào quá nhiều làm màng căng tới mức vỡ (tan máu). Vì vậy không được truyền nước cất vào máu.'):d.kind==='uu'?T('Hồng cầu mất nước, nhăn nheo lại.'):T('Dung dịch NaCl 0,9 % (nước muối sinh lí) đẳng trương với máu nên dùng để truyền dịch, rửa vết thương.')});
    else L.push({t:d.plas?T('Tế bào thực vật mất nước: khối nguyên sinh chất co lại, tách khỏi thành tế bào (co nguyên sinh). Cho lại vào nước cất thì tế bào hút nước trở lại (phản co nguyên sinh). Rau ngâm nước muối mặn bị héo vì thế.'):T('Tế bào thực vật có thành cellulose vững chắc nên trong nước cất chỉ trương lên, không bị vỡ – nhờ vậy cây đứng vững, lá tươi.')});
    L.push({t:T('Màng cho nước đi qua nhưng ngăn ion Na⁺, Cl⁻: nước luôn thẩm thấu từ nơi ít chất tan sang nơi nhiều chất tan.')});
    return L; },
  poe:[{q:'Cho hồng cầu vào nước cất. Sau một lúc hồng cầu sẽ thế nào?',opts:[['vo','Trương lên rồi vỡ'],['nhan','Nhăn lại'],['same','Không đổi']],ans:'vo',need:1,why:'Nước cất nhược trương so với hồng cầu nên nước đi vào tế bào; hồng cầu không có thành tế bào nên trương lên tới khi vỡ.',mis:'Nước cất không có chất tan nên không tác động gì tới tế bào.'}],
  apply:{t:'Muối dưa cải: rau được ngâm trong nước muối. Bảng dưới là thể tích khối nguyên sinh chất của tế bào lá (theo mô hình) ở các nồng độ muối.',table:{cols:['NaCl (%)','Thể tích khối nguyên sinh chất (%)'],rows:[0,1,2,3,5].map(x=>[vn(x,0),vn(KM2.osEq('tv',x).V*100,0)])},
    q:'Vì sao rau cải ngâm nước muối đặc thì héo và ra nước?',opts:[['a','Nước muối ưu trương, nước trong tế bào thẩm thấu ra ngoài, tế bào bị co nguyên sinh'],['b','Muối đi vào tế bào làm tế bào vỡ'],['c','Muối làm rau bị nấu chín']],ans:'a',
    why:'Môi trường ưu trương làm tế bào rau mất nước nên lá mềm, héo; nước thoát ra hòa vào nước muối.'},
  limits:['Coi màng chỉ cho nước đi qua (bán thấm lí tưởng)','Hồng cầu vỡ khi thể tích vượt 1,6 lần ban đầu; thành tế bào thực vật giới hạn thể tích ở 1,05 lần','Nồng độ thẩm thấu tính gần đúng, coi NaCl phân li hoàn toàn']
});

/* ================= Hình vẽ nhiễm sắc thể dùng chung cho nguyên phân, giảm phân ================= */
const PAIRC=['#E03131','#1C7ED6','#2F9E44','#F59F00','#AE3EC9','#0B7285','#C2255C','#5C940D'];
function chrom(c,x,y,len,col,kep,ang,col2,cx){ c.save(); c.translate(x,y); c.rotate(ang||0); if(MPS2.litCell){ c.scale(MPS2.litCell,MPS2.litCell); } c.lineCap='round'; const w=Math.max(2.2,len*0.2);
  const rod=(dx,cc,cc2)=>{ if(MPS2.rod){ MPS2.rod(c,dx,len,w,cc,cc2); return; } c.strokeStyle=cc; c.lineWidth=w; c.beginPath(); c.moveTo(dx,-len/2); c.lineTo(dx,len/2); c.stroke(); if(cc2){ c.strokeStyle=cc2; c.beginPath(); c.moveTo(dx,len*0.15); c.lineTo(dx,len/2); c.stroke(); } };
  if(kep){ rod(-w*0.55,col,null); rod(w*0.55,col,cx?col2:null); } else rod(0,col,col2||null);
  K.dot(c,0,-len*0.05,w*0.55,K.ink()); c.restore(); }
const shade=(hex,dark)=>{ const n=parseInt(hex.slice(1),16), r=n>>16, g=n>>8&255, b=n&255, f=dark?0.62:1; return 'rgb('+Math.round(r*f+(dark?0:(255-r)*0.25))+','+Math.round(g*f+(dark?0:(255-g)*0.25))+','+Math.round(b*f+(dark?0:(255-b)*0.25))+')'; };
const chrLen=(i,pairs,base)=>base*(1-0.55*i/Math.max(1,pairs-1));

/* ================= 2. Nguyên phân ================= */
const NPS=['Kì trung gian','Kì đầu','Kì giữa','Kì sau','Kì cuối','Phân chia tế bào chất'], NPD=[3,1.6,1.2,1.2,1.6,1.2];
const LOAI={mh:{l:'Mô hình (2n = 4)',n2:4},ruoi:{l:'Ruồi giấm (2n = 8)',n2:8},hanh:{l:'Hành tây (2n = 16)',n2:16},nguoi:{l:'Người (2n = 46)',n2:46}};
/* số lượng trong một tế bào (hoặc một nhân ở kì cuối) theo kì; col = có colchicine */
KM2.np=(n2,stage,ph,col)=>{ const S=n2*(col?2:1);
  if(stage===0) return ph<0.4?{nst:n2,kep:false,cro:0,td:n2,cells:1,dna:2}:{nst:n2,kep:true,cro:2*n2,td:n2,cells:1,dna:4};
  if(stage<=2) return {nst:n2,kep:true,cro:2*n2,td:n2,cells:1,dna:4};
  if(stage===3) return {nst:2*n2,kep:false,cro:0,td:2*n2,cells:1,dna:4};
  if(stage===4) return {nst:col?2*n2:n2,kep:false,cro:0,td:col?2*n2:n2,cells:1,nuc:col?1:2,dna:col?4:2};
  return {nst:col?2*n2:n2,kep:false,cro:0,td:col?2*n2:n2,cells:col?1:2,dna:col?4:2}; };
function stageModel(durs){ return { init(){ return {t:0,stage:0,ph:0}; },
  step(st,p,dt){ if(st.stage>=durs.length-1&&st.ph>=1) return; st.t+=dt; st.ph+=dt/durs[st.stage]; if(st.ph>=1){ if(st.stage<durs.length-1){ st.stage++; st.ph=0; } else st.ph=1; } },
  done(st){ return st.stage>=durs.length-1&&st.ph>=1; } }; }
const npM=stageModel(NPD);
R({ id:'sinh.tb.nguyen-phan', time:'stage', stages:NPS, tscale:1,
  q:'Từ một tế bào, nguyên phân tạo ra hai tế bào con có bộ nhiễm sắc thể giống hệt tế bào mẹ bằng cách nào?',
  levels:[{k:'K9',l:'KHTN 9',thcs:true},{k:'S10',l:'Sinh học 10'}],
  params:[{k:'loai',l:'Loài',opts:Object.keys(LOAI).map(k=>[k,LOAI[k].l]),def:'ruoi',reset:true},{k:'col',l:'Xử lí colchicine, phá hủy thoi phân bào (mở rộng)',opts:[['0','Không'],['1','Có']],def:'0',reset:true}],
  qty:{nst:{l:'Số NST (trong một nhân)',dec:0},tt:{l:'Trạng thái NST'},cro:{l:'Số chromatid',dec:0},td:{l:'Số tâm động',dec:0},cells:{l:'Số tế bào',dec:0},dna:{l:'Hàm lượng DNA trong nhân (đơn vị C)',dec:0}},
  show:['nst','tt','cro','td','cells'], rec:{cols:['nst','cro','td','cells'],row(st,p,d){ return {}; }},
  model:Object.assign({},npM,{ derived(st,p){ const q=KM2.np(LOAI[p.loai].n2,st.stage,st.ph,p.col==='1'); return Object.assign({valid:true,tt:q.kep?'Kép':'Đơn',stg:NPS[st.stage]},q); } }),
  views:{ secondName:'Một nhiễm sắc thể nhìn gần',
    macro(c,W,H,st,p,d){ const n2=LOAI[p.loai].n2, pairs=n2/2, col=p.col==='1', sg=st.stage, ph=Math.min(1,st.ph), cx=W/2, cy=H/2+8, Rx=Math.min(W*0.42,H*0.62), Ry=Math.min(H*0.4,Rx*0.72), base=Math.max(7,Math.min(34,(Ry*1.6)/Math.sqrt(n2)*1.2));
      K.txt(c,T(NPS[sg]),12,16,{s:13,w:700,c:K.col(2)});
      const two=sg===5&&!col, split=sg===4&&!col?ph*0.18:0;
      const cellPath=(x,y,rx,ry,pinch)=>{ c.beginPath(); for(let i=0;i<=72;i++){ const a=2*PI*i/72, pp=1-pinch*Math.pow(abs(sin(a)),6); c.lineTo(x+rx*cos(a),y+ry*sin(a)*pp); } };
      c.fillStyle=MPS2.cellFill?MPS2.cellFill(c,cx,cy,Rx):'rgba(255,236,200,.55)'; c.strokeStyle=K.ink(); c.lineWidth=2;
      if(two){ const off=Rx*0.52*(0.9+0.1*ph); [-1,1].forEach(s=>{ c.beginPath(); c.ellipse(cx+s*off,cy,Rx*0.48,Ry*0.85,0,0,7); c.fill(); c.stroke(); }); }
      else { cellPath(cx,cy,Rx,Ry,sg===4&&!col?ph*0.55:0); c.fill(); c.stroke(); }
      const poles=sg>=1&&sg<=4&&!col, pd=sg===1?ph:1, px=Rx*0.85*pd; if(poles){ [-1,1].forEach(s=>{ K.dot(c,cx+s*px,cy,4,K.ink()); for(let a=0;a<8;a++){ const an=a*PI/4; K.seg(c,cx+s*px,cy,cx+s*px+8*cos(an),cy+8*sin(an),K.mut(),1); } }); }
      const nucl=(x,y,r,al)=>{ c.strokeStyle='rgba(134,142,150,'+al+')'; c.lineWidth=1.5; c.setLineDash([5,3]); c.beginPath(); c.arc(x,y,r,0,7); c.stroke(); c.setLineDash([]); };
      const rr=K.rng(13); const list=[]; for(let i=0;i<pairs;i++) for(let h=0;h<2;h++) list.push({i:i,h:h,len:chrLen(i,pairs,base),col:shade(PAIRC[i%8],h===1)});
      if(sg===0){ nucl(cx,cy,Ry*0.7,1); for(let i=0;i<n2*3;i++){ const a=rr()*2*PI, r=rr()*Ry*0.6; c.strokeStyle=list[i%n2].col; c.lineWidth=1.2; c.beginPath(); c.moveTo(cx+r*cos(a),cy+r*sin(a)); c.quadraticCurveTo(cx+r*cos(a)+8,cy+r*sin(a)-6,cx+r*cos(a)+14*(rr()-0.5),cy+r*sin(a)+10*(rr()-0.5)); c.stroke(); } K.dot(c,cx+Ry*0.18,cy-Ry*0.1,Ry*0.12,'rgba(134,142,150,.5)'); return; }
      if(sg===1) nucl(cx,cy,Ry*0.75,1-ph);
      if((sg===2||sg===3)&&poles){ c.strokeStyle='rgba(134,142,150,.5)'; c.lineWidth=0.8; list.forEach((o,k)=>{ const y=cy-Ry*0.75+Ry*1.5*(k+0.5)/n2; [-1,1].forEach(s=>{ c.beginPath(); c.moveTo(cx+s*px,cy); c.lineTo(cx+(sg===3?s*ph*Rx*0.7:0),y); c.stroke(); }); }); }
      list.forEach((o,k)=>{ const ys=cy-Ry*0.75+Ry*1.5*(k+0.5)/n2, sc=n2>16?0.75:1;
        if(sg===1){ const a=rr()*2*PI, r=sqrt(rr())*Ry*0.6; chrom(c,cx+r*cos(a)*(1+0.2*ph),cy+r*sin(a),o.len*(0.6+0.4*ph)*sc,o.col,true,rr()*PI); }
        else if(sg===2) chrom(c,cx,ys,o.len*sc,o.col,true,PI/2);
        else if(sg===3){ const dx=col?ph*12:ph*Rx*0.7; [-1,1].forEach(s=>chrom(c,cx+s*dx,ys,o.len*sc,o.col,false,col?PI/2:s*(PI/2-0.6*ph))); }
        else { const cs=two?[-1,1]:col?[0]:[-1,1]; cs.forEach(s=>{ const bx=two?cx+s*Rx*0.52:col?cx:cx+s*Rx*(0.7-split*0.3), y=cy-Ry*0.55+Ry*1.1*(k+0.5)/n2; if(col) [-1,1].forEach(q=>chrom(c,bx+q*6,y,o.len*sc*0.85,o.col,false,PI/2)); else chrom(c,bx+(rr()-0.5)*6,y,o.len*sc*0.85,o.col,false,PI/2+(rr()-0.5)*0.6); }); } });
      if(sg>=4){ if(two) [-1,1].forEach(s=>nucl(cx+s*Rx*0.52,cy,Ry*0.62,Math.min(1,ph+0.3))); else if(col) nucl(cx,cy,Ry*0.8,ph); else [-1,1].forEach(s=>nucl(cx+s*Rx*0.62,cy,Ry*0.6,ph)); }
      if(col&&sg>=2) K.txt(c,T('Colchicine: không có thoi phân bào, NST không đi về hai cực'),12,H-12,{s:11,w:700,c:K.col(2)}); },
    second(c,W,H,st,p,d){ const cx=W/2, cy=H/2+4, L=Math.min(H*0.55,120), kep=d.kep; chrom(c,cx,cy,L,PAIRC[0],kep,0,null);
      K.txt(c,T(kep?'2 chromatid chị em':'NST đơn (1 chromatid)'),cx,cy-L/2-14,{a:'center',s:11,w:600});
      K.arrow(c,cx+44,cy+L*0.32,cx+8,cy-L*0.02,K.mut(),1.4,6); K.txt(c,T('Tâm động'),cx+46,cy+L*0.32+8,{s:11});
      } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Kì trung gian: DNA nhân đôi, NST đơn → NST kép (2 chromatid)')),esc(T('Kì sau: tâm động tách, 2 chromatid thành 2 NST đơn đi về hai cực')),esc(T('Kết quả: 1 tế bào 2n → 2 tế bào con 2n giống hệt tế bào mẹ'))]),
  graph(st,p){ const pts=[]; let x=0; for(let s=0;s<NPS.length;s++){ const a=KM2.np(LOAI[p.loai].n2,s,0,p.col==='1'), b=KM2.np(LOAI[p.loai].n2,s,0.99,p.col==='1'); pts.push([x,a.dna]); if(s===0){ pts.push([x+0.4,a.dna]); pts.push([x+0.4,b.dna]); } pts.push([x+1,b.dna]); x++; }
    return {x0:0,x1:NPS.length,y0:0,y1:5,series:[{pts:pts,w:2.2}],xlab:T('Các kì (1 – 6)'),ylab:T('DNA trong nhân (C)'),vlines:[{x:st.stage+Math.min(1,st.ph),t:T('đang ở đây'),color:K.col(2)}]}; },
  explain(st,p,d,lv,ctx){ const n2=LOAI[p.loai].n2, col=p.col==='1', sg=st.stage, L=[];
    const S={0:T(st.ph<0.4?'Kì trung gian: tế bào lớn lên, NST ở dạng sợi mảnh trong nhân; DNA chuẩn bị nhân đôi.':'Kì trung gian: DNA đã nhân đôi, mỗi NST thành NST kép gồm 2 chromatid dính nhau ở tâm động ({n} NST kép).',{n:n2}),
      1:T('Kì đầu: NST kép co xoắn lại, màng nhân và nhân con biến mất, thoi phân bào hình thành.'),
      2:col?T('Kì giữa: colchicine đã phá hủy thoi phân bào nên NST kép không xếp được trên mặt phẳng xích đạo.'):T('Kì giữa: {n} NST kép co xoắn cực đại, xếp thành một hàng trên mặt phẳng xích đạo của thoi phân bào – lúc dễ quan sát NST nhất.',{n:n2}),
      3:col?T('Kì sau: tâm động vẫn tách, {m} NST đơn nằm lại trong tế bào vì không có thoi phân bào kéo đi.',{m:2*n2}):T('Kì sau: mỗi tâm động tách đôi, 2 chromatid thành 2 NST đơn, thoi phân bào kéo về hai cực ({m} NST đơn trong tế bào).',{m:2*n2}),
      4:col?T('Kì cuối: màng nhân hình thành bao lấy cả {m} NST đơn – một nhân có bộ NST tăng gấp đôi.',{m:2*n2}):T('Kì cuối: NST dãn xoắn, màng nhân hình thành ở hai cực; mỗi nhân có {n} NST đơn.',{n:n2}),
      5:col?T('Tế bào chất không phân chia: tạo ra 1 tế bào có {m} NST (4n) – thể tứ bội.',{m:2*n2}):T('Tế bào chất phân chia: từ 1 tế bào mẹ tạo ra 2 tế bào con, mỗi tế bào có {n} NST giống hệt tế bào mẹ.',{n:n2})};
    L.push({t:S[sg]});
    if(sg===5&&!col) L.push({t:T('Nguyên phân giúp cơ thể đa bào lớn lên, thay thế tế bào già, tái sinh mô; bộ NST được giữ ổn định qua các thế hệ tế bào.')});
    return L; },
  poe:[{q:'Tế bào ruồi giấm có 2n = 8. Sau nguyên phân, mỗi tế bào con có bao nhiêu NST?',opts:[['4','4'],['8','8'],['16','16']],ans:'8',need:0,why:'Nguyên phân tạo 2 tế bào con có bộ NST giống hệt tế bào mẹ: 2n = 8.',mis:'Chia đôi tế bào thì số NST cũng chia đôi (4): thực ra DNA đã nhân đôi ở kì trung gian.'}],
  apply:{t:'Dưa hấu không hạt được tạo ra nhờ cây tứ bội. Người ta xử lí đỉnh sinh trưởng bằng colchicine.',table:{cols:['Tế bào','Số NST (dưa hấu 2n = 22)'],rows:[['Tế bào bình thường','22'],['Tế bào sau khi xử lí colchicine','44'],['Giao tử của cây tứ bội','22']]},
    q:'Colchicine làm số NST tăng gấp đôi bằng cách nào?',opts:[['a','Phá hủy thoi phân bào nên NST đã nhân đôi không chia về hai tế bào con'],['b','Làm DNA nhân đôi hai lần'],['c','Làm hai tế bào hợp lại']],ans:'a',
    why:'NST vẫn nhân đôi và tách ở tâm động nhưng không có thoi phân bào kéo về hai cực, tế bào không phân chia nên chứa 4n NST.'},
  limits:['Thời gian các kì đã được rút ngắn; thực tế kì trung gian chiếm khoảng 90 % chu kì tế bào','NST vẽ dạng que, màu theo cặp tương đồng (đậm, nhạt: nguồn gốc từ bố, mẹ)','Bộ 2n = 46 vẽ thu nhỏ']
});

/* ================= 3. Giảm phân ================= */
const GPS=['Kì trung gian','Kì đầu I','Kì giữa I','Kì sau I','Kì cuối I','Kì đầu II','Kì giữa II','Kì sau II','Kì cuối II'], GPD=[2,1.8,1.2,1.2,1.2,1,1,1.2,1.4];
/* số NST mỗi tế bào; nd: 'khong' | 'I' (một cặp không phân li ở giảm phân I) | 'II' (một NST kép không phân li ở giảm phân II, ở một tế bào) */
KM2.gp=(n2,stage,nd)=>{ const n=n2/2;
  if(stage<=2) return {cells:1,nst:[n2],kep:true};
  if(stage===3) return {cells:1,nst:[n2],kep:true};
  if(stage<=6) return {cells:2,nst:nd==='I'?[n+1,n-1]:[n,n],kep:true};
  if(stage===7) return {cells:2,nst:nd==='I'?[2*(n+1),2*(n-1)]:[2*n,2*n],kep:false};
  return {cells:4,nst:nd==='I'?[n+1,n+1,n-1,n-1]:nd==='II'?[n+1,n-1,n,n]:[n,n,n,n],kep:false}; };
KM2.combos=n=>Math.pow(2,n);
const GLO={mh:{l:'Mô hình (2n = 4)',n2:4},ruoi:{l:'Ruồi giấm (2n = 8)',n2:8},nguoi:{l:'Người (2n = 46)',n2:46}};
function gpOrient(n,sx){ const o=[]; for(let i=0;i<n;i++) o.push(i===0?0:((sx-1)>>(i-1))&1); return o; }
R({ id:'sinh.tb.giam-phan', time:'stage', stages:GPS, tscale:1,
  q:'Vì sao con cái sinh ra từ cùng bố mẹ lại không giống hệt nhau? Giảm phân tạo ra giao tử như thế nào?',
  levels:[{k:'K9',l:'KHTN 9',thcs:true},{k:'S10',l:'Sinh học 10'},{k:'S12',l:'Sinh học 12'}],
  params:[{k:'loai',l:'Loài',opts:Object.keys(GLO).map(k=>[k,GLO[k].l]),def:'mh',reset:true},{k:'co',l:'Trao đổi chéo ở kì đầu I',opts:[['0','Không'],['1','Có']],def:'1',reset:true},
    {k:'sx',l:'Cách sắp xếp các cặp NST ở kì giữa I (số thứ tự)',min:1,max:8,step:1,def:1,dec:0,reset:true},{k:'nd',l:'Rối loạn phân li',opts:[['khong','Không'],['I','Một cặp NST không phân li ở giảm phân I'],['II','Một NST kép không phân li ở giảm phân II']],def:'khong',reset:true}],
  qty:{cells:{l:'Số tế bào',dec:0},nst:{l:'Số NST mỗi tế bào'},tt:{l:'Trạng thái NST'},combo:{l:'Số loại giao tử có thể (không trao đổi chéo)',dec:0}},
  show:['cells','nst','tt','combo'],
  model:Object.assign({},stageModel(GPD),{ derived(st,p){ const n2=GLO[p.loai].n2, q=KM2.gp(n2,st.stage,p.nd); return {valid:true,cells:q.cells,nst:q.nst.join(', '),nstA:q.nst,tt:q.kep?'Kép':'Đơn',kep:q.kep,combo:KM2.combos(n2/2),stg:GPS[st.stage]}; } }),
  views:{ secondName:'Các giao tử tạo thành',
    macro(c,W,H,st,p,d){ const n2=GLO[p.loai].n2, n=n2/2, sg=st.stage, ph=Math.min(1,st.ph), co=p.co==='1', big=n2>8, base=big?Math.max(6,H/28):Math.min(36,H/6.5), or=gpOrient(n,p.sx), nd=p.nd;
      const chrs=[]; for(let i=0;i<n;i++) for(let h=0;h<2;h++) chrs.push({i:i,h:h,col:shade(PAIRC[i%8],h===1),oc:shade(PAIRC[i%8],h===0),len:chrLen(i,Math.max(n,2),base)});
      const ell=(x,y,rx,ry)=>{ c.fillStyle=MPS2.cellFill?MPS2.cellFill(c,x,y,rx):'rgba(255,236,200,.55)'; c.strokeStyle=K.ink(); c.lineWidth=MPS2.cellFill?2.4:2; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,7); c.fill(); c.stroke(); };
      const cx=W/2, cy=H/2+6;
      // nhóm NST đi về mỗi tế bào sau giảm phân I: tế bào trái nhận h = or[i] của cặp i (cặp 0 rối loạn khi nd = I)
      const side=(o)=>{ if(nd==='I'&&o.i===0) return 0; return o.h===or[o.i]?0:1; };
      if(sg<=3){ const Rx=Math.min(W*0.42,H*0.9), Ry=Math.min(H*0.42,Rx*0.7); ell(cx,cy,Rx,Ry*(sg===3?1-0.15*ph:1));
        chrs.forEach((o,k)=>{ const yi=cy-Ry*0.7+Ry*1.4*(o.i+0.5)/n; let x, y=yi, ang=0;
          if(sg===0){ const r=K.rng(k+3); x=cx+(r()-0.5)*Rx; y=cy+(r()-0.5)*Ry*1.2; chrom(c,x,y,o.len*(0.5+0.5*ph),o.col,ph>0.4,r()*PI); return; }
          if(sg===1){ x=cx+(o.h?1:-1)*((MPS2.litCell?20:10)+(1-ph)*30); ang=PI/2*0; }
          if(sg===2){ x=cx+(side(o)?1:-1)*(MPS2.litCell?20:10); }
          if(sg===3){ x=cx+(side(o)?1:-1)*((MPS2.litCell?20:10)+ph*Rx*0.6); }
          chrom(c,x,y,o.len,o.col,true,0,co&&sg>=1?o.oc:null,co); });
        if(sg===1&&co&&ph>0.5) K.txt(c,T('Trao đổi đoạn giữa hai chromatid khác nguồn của cặp tương đồng'),12,H-12,{s:11,w:700,c:K.col(2)}); }
      else if(sg<=7){ const Rx=Math.min(W*0.22,H*0.7), Ry=Math.min(H*0.4,Rx*0.9); [0,1].forEach(sd=>{ const x0=cx+(sd?1:-1)*W*0.24; ell(x0,cy,Rx,Ry); const mine=chrs.filter(o=>side(o)===sd);
          mine.forEach((o,k)=>{ const y=cy-Ry*0.7+Ry*1.4*(k+0.5)/Math.max(mine.length,1);
            if(sg<=6) chrom(c,x0+(sg===6?0:(k%2?8:-8)),y,o.len*0.9,o.col,true,0,co?o.oc:null,co);
            else { const stuck=nd==='II'&&sd===1&&o.i===0, dx=stuck?0:ph*Rx*0.6; [-1,1].forEach(s=>chrom(c,x0+s*dx+(stuck?s*4:0),y,o.len*0.9,o.col,false,0,s>0&&co?o.oc:null)); } }); }); }
      else { const Rx=Math.min(W*0.11,H*0.4), Ry=Math.min(H*0.3,Rx*1.4), q=KM2.gp(n2,8,nd); [0,1,2,3].forEach(g=>{ const sd=g<2?0:1, half=g%2, x0=W*(0.13+0.25*g); ell(x0,cy,Rx,Ry); const mine=chrs.filter(o=>side(o)===sd);
          let L2=mine.map(o=>({o:o,k:half})); if(nd==='II'&&sd===1&&g===2) L2=L2.concat(mine.filter(o=>o.i===0).map(o=>({o:o,k:1}))); if(nd==='II'&&sd===1&&g===3) L2=L2.filter(x=>x.o.i!==0);
          L2.forEach((x,k)=>{ const y=cy-Ry*0.7+Ry*1.4*(k+0.5)/Math.max(L2.length,1); chrom(c,x0,y,x.o.len*0.8,x.o.col,false,0,x.k&&co?x.o.oc:null); });
          K.txt(c,'n = '+q.nst[g],x0,cy+Ry+14,{a:'center',s:11,w:700,c:q.nst[g]!==n?K.col(2):K.ink()}); }); }
      K.txt(c,T(GPS[sg]),12,16,{s:13,w:700,c:K.col(2)}); },
    second(c,W,H,st,p,d){ const n=GLO[p.loai].n2/2; if(st.stage<8){ let y=wtxt(c,T('Giao tử tạo ra ở cuối giảm phân II.'),12,20,W-24,{s:12}); y=wtxt(c,T('Số cách tổ hợp các NST khác nguồn vào giao tử: 2ⁿ = {c}',{c:vn(KM2.combos(n),0)}),12,y+6,W-24,{s:12,w:700}); wtxt(c,T('Thêm trao đổi chéo, số loại giao tử còn nhiều hơn nữa.'),12,y+6,W-24,{s:11,c:K.mut()}); return; }
      const q=KM2.gp(GLO[p.loai].n2,8,p.nd), bw=(W-34)/2, bh=(H-34)/2; q.nst.forEach((v,i)=>{ const x=12+(i%2)*(bw+10), y=12+Math.floor(i/2)*(bh+10); c.fillStyle=K.panel(); K.rr(c,x,y,bw,bh,8); c.fill(); c.strokeStyle=v!==n?K.col(2):K.line(); c.lineWidth=1.5; c.stroke(); K.txt(c,T('Giao tử {i}',{i:i+1}),x+8,y+16,{s:11,w:700}); K.txt(c,'n = '+v,x+8,y+36,{s:13,w:700,c:v!==n?K.col(2):K.ink()}); wtxt(c,T(v>n?'thừa 1 NST':v<n?'thiếu 1 NST':'bình thường'),x+8,y+56,bw-14,{s:11,c:K.mut()}); }); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Giảm phân I: các cặp NST kép tương đồng tách nhau → 2 tế bào n NST kép')),esc(T('Giảm phân II: chromatid chị em tách nhau → 4 tế bào n NST đơn')),esc(T('Phân li độc lập của các cặp NST: 2ⁿ cách tổ hợp; trao đổi chéo tạo thêm biến dị tổ hợp'))]),
  explain(st,p,d,lv,ctx){ const n2=GLO[p.loai].n2, n=n2/2, sg=st.stage, co=p.co==='1', L=[];
    const S=[T('Kì trung gian: DNA nhân đôi, mỗi NST thành NST kép.'),
      co?T('Kì đầu I: các NST kép tương đồng bắt cặp (tiếp hợp) và có thể trao đổi đoạn chromatid cho nhau (trao đổi chéo).'):T('Kì đầu I: các NST kép tương đồng bắt cặp với nhau theo từng cặp (tiếp hợp).'),
      T('Kì giữa I: {n} cặp NST kép tương đồng xếp thành hai hàng trên mặt phẳng xích đạo; mỗi cặp có thể quay về cực nào là ngẫu nhiên.',{n:n}),
      p.nd==='I'?T('Kì sau I: một cặp NST kép tương đồng không phân li, cùng đi về một cực.'):T('Kì sau I: mỗi NST kép trong cặp tương đồng đi về một cực (NST vẫn ở trạng thái kép).'),
      p.nd==='I'?T('Kì cuối I: hai tế bào con có số NST kép khác nhau: {a} và {b}.',{a:n+1,b:n-1}):T('Kì cuối I: tạo 2 tế bào con, mỗi tế bào có {n} NST kép – số NST đã giảm đi một nửa.',{n:n}),
      T('Kì đầu II: NST kép co xoắn lại, thoi phân bào mới hình thành; không có nhân đôi DNA trước giảm phân II.'),
      T('Kì giữa II: các NST kép xếp thành một hàng trên mặt phẳng xích đạo ở mỗi tế bào.'),
      p.nd==='II'?T('Kì sau II: ở một tế bào, hai chromatid của một NST không tách nhau.'):T('Kì sau II: tâm động tách, hai chromatid chị em thành hai NST đơn đi về hai cực.'),
      p.nd!=='khong'?T('Kì cuối II: tạo 4 giao tử, có giao tử thừa hoặc thiếu một NST (n + 1, n − 1); thụ tinh với giao tử bình thường sẽ tạo thể ba hoặc thể một.'):T('Kì cuối II: từ 1 tế bào 2n = {m} tạo ra 4 tế bào con, mỗi tế bào có n = {n} NST đơn.',{m:n2,n:n})];
    L.push({t:S[sg]});
    if(sg>=2) L.push({t:T('Có 2ⁿ = {c} cách tổ hợp các NST khác nguồn gốc vào giao tử; cùng với trao đổi chéo và thụ tinh, đó là lí do con cái không giống hệt nhau.',{c:vn(KM2.combos(n),0)})});
    return L; },
  poe:[{q:'Một tế bào có 2n = 8 giảm phân bình thường. Kết quả tạo ra',opts:[['a','2 tế bào, mỗi tế bào 2n = 8'],['b','4 tế bào, mỗi tế bào n = 4'],['c','4 tế bào, mỗi tế bào 2n = 8']],ans:'b',need:0,why:'Giảm phân gồm hai lần phân bào liên tiếp nhưng DNA chỉ nhân đôi một lần: 1 tế bào 2n → 4 tế bào n.',mis:'Giảm phân giống nguyên phân nhưng tạo 4 tế bào: thực ra số NST mỗi tế bào con giảm một nửa.'}],
  apply:{t:'Ở người 2n = 46. Bảng dưới là số cách tổ hợp NST khác nguồn vào giao tử (chưa tính trao đổi chéo).',table:{cols:['Loài','n','Số tổ hợp 2ⁿ'],rows:[['Ruồi giấm','4','16'],['Đậu Hà Lan','7','128'],['Người','23',vn(Math.pow(2,23),0)]]},
    q:'Hai anh em ruột (không sinh đôi cùng trứng) nhận bộ NST giống hệt nhau từ mẹ với khả năng thế nào?',opts:[['a','Rất nhỏ, khoảng 1 phần 8,4 triệu (chưa tính trao đổi chéo)'],['b','Một nửa'],['c','Chắc chắn giống nhau']],ans:'a',
    why:'Mỗi trứng là một trong 2²³ ≈ 8,4 triệu tổ hợp; trao đổi chéo còn làm số khả năng lớn hơn nhiều.'},
  limits:['Thời gian các kì đã được rút ngắn','Trao đổi chéo vẽ ở một đoạn của mỗi cặp','Phương án sắp xếp ở kì giữa I lấy theo số thứ tự, thực tế là ngẫu nhiên']
});

/* ================= 4. Quang hợp và các yếu tố ảnh hưởng ================= */
KM2.qh=(I,C,Tc)=>{ const Pm=30*exp(-Math.pow((Tc-30)/11,2)), sC=C/(C+0.03), sI=I/(I+350), P=Pm*sC*sI, Rd=2*Math.pow(2,(Tc-25)/10), Pc=Pm*sC;
  return {P:P,Rd:Rd,Pn:P-Rd,sI:sI,sC:sC,sT:Pm/30,Ic:Pc>Rd?350*Rd/(Pc-Rd):null}; };
KM2.bub=Pn=>Math.max(0,Pn)*2;
R({ id:'sinh.tdc.quang-hop', time:'cont', tscale:1, tunit:'phút',
  q:'Cành rong đuôi chó trong ống nghiệm nhả bọt khí. Làm thế nào để cây nhả nhiều bọt khí hơn?',
  levels:[{k:'K7',l:'KHTN 7',thcs:true},{k:'S11',l:'Sinh học 11'}],
  params:[{k:'I',l:'Cường độ ánh sáng',u:'µmol/(m²·s)',min:0,max:1500,step:50,def:600,dec:0},{k:'C',l:'Nồng độ CO₂',u:'%',min:0.01,max:0.12,step:0.01,def:0.04,dec:2},{k:'Tc',l:'Nhiệt độ',u:'°C',min:5,max:45,step:1,def:25,dec:0}],
  qty:{I:{l:'Cường độ ánh sáng',u:'µmol/(m²·s)',dec:0},C:{l:'Nồng độ CO₂',u:'%',dec:2},Tc:{l:'Nhiệt độ',u:'°C',dec:0},Pn:{l:'Cường độ quang hợp thực',u:'µmol O₂/(m²·s)',dec:1},bub:{l:'Số bọt khí mỗi phút',dec:0},Ic:{l:'Điểm bù ánh sáng (mở rộng)',u:'µmol/(m²·s)',dec:0},nb:{l:'Tổng số bọt khí đã đếm',dec:0}},
  show:['Pn','bub','Ic','nb'], rec:{cols:['I','C','Tc','Pn','bub']}, sweep:{k:'I',vals:[0,100,200,400,600,800,1200,1500],l:'Quét cường độ ánh sáng 0 – 1 500'},
  keepState(st){ st.nb=0; st.t=0; },
  model:{ init(){ return {t:0,nb:0}; }, step(st,p,dt){ st.t+=dt; st.nb+=KM2.bub(KM2.qh(p.I,p.C,p.Tc).Pn)*dt; },
    derived(st,p){ const q=KM2.qh(p.I,p.C,p.Tc); const lim=q.Pn<=0?'ho':[['I',q.sI],['C',q.sC],['T',q.sT]].sort((a,b)=>a[1]-b[1])[0][0]; return {valid:true,Pn:q.Pn,bub:KM2.bub(q.Pn),Ic:q.Ic,nb:Math.floor(st.nb),lim:lim,q:q}; } },
  views:{ secondName:'Yếu tố giới hạn (mở rộng)',
    macro(c,W,H,st,p,d,ctx){ const lx=40, ly=H/2-10, tx=W*0.55, top=30, th=H-70, lt=p.I/1500;
      c.fillStyle='rgba(255,212,59,'+(0.08+0.5*lt)+')'; c.beginPath(); c.moveTo(lx+20,ly-14); c.lineTo(tx-30,top); c.lineTo(tx-30,top+th); c.lineTo(lx+20,ly+14); c.fill();
      c.fillStyle=K.ink(); K.rr(c,lx-18,ly-18,30,36,6); c.fill(); K.dot(c,lx+16,ly,12,lt>0?'rgba(255,212,59,'+(0.4+0.6*lt)+')':'#868E96',K.ink());
      c.strokeStyle=K.ink(); c.lineWidth=2; c.beginPath(); c.moveTo(tx-28,top); c.lineTo(tx-28,top+th-20); c.arc(tx,top+th-20,28,PI,0,true); c.lineTo(tx+28,top); c.stroke(); c.fillStyle='rgba(116,192,252,.25)'; c.fillRect(tx-27,top+12,54,th-32);
      c.strokeStyle='#2F9E44'; c.lineWidth=2.5; c.beginPath(); c.moveTo(tx,top+th-24); c.lineTo(tx-2,top+40); c.stroke(); for(let i=0;i<14;i++){ const y=top+48+i*(th-80)/14; [-1,1].forEach(s=>{ c.beginPath(); c.moveTo(tx-1,y); c.quadraticCurveTo(tx+s*12,y-4,tx+s*18,y+4); c.stroke(); }); }
      const rate=d.bub/60*6; for(let i=0;i<Math.min(30,Math.round(rate*6));i++){ const y=top+40-((st.t*60*0.9+i*17)%Math.max(20,th-60)); if(y>top+12) K.dot(c,tx+((i*7)%9)-4,y+th-70,2.6,'rgba(255,255,255,.95)','#74C0FC'); }
      K.txt(c,T('Đèn'),lx-3,ly+32,{a:'center',s:10,c:K.mut()}); K.txt(c,T('Rong đuôi chó trong nước'),tx,H-10,{a:'center',s:10,c:K.mut()});
      K.txt(c,ctx.lv.thcs?T(d.bub>30?'Nhiều bọt khí':d.bub>5?'Ít bọt khí':'Gần như không có bọt khí'):T('{n} bọt khí mỗi phút',{n:vn(d.bub,0)}),W-12,16,{a:'right',s:13,w:700,c:K.col(3)});
      K.txt(c,ctx.f('Tc',p.Tc)+' · CO₂ '+ctx.f('C',p.C),W-12,36,{a:'right',s:11,c:K.mut()}); },
    second(c,W,H,st,p,d){ const q=d.q; K.bars(c,W,H,[q.sI*100,q.sC*100,q.sT*100],[T('Ánh sáng'),T('CO₂'),T('Nhiệt độ')],{max:100,cols:[d.lim==='I'?K.col(2):K.col(1),d.lim==='C'?K.col(2):K.col(1),d.lim==='T'?K.col(2):K.col(1)],fmt:v=>vn(v,0)+' %',title:T('Cột đỏ: yếu tố giới hạn')}); } },
  card:(p,d,lv,ctx)=>K.card(['6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ ('+esc(T('ánh sáng, diệp lục'))+')',esc(T('Quang hợp thực = quang hợp toàn phần − hô hấp')),esc(T('Điểm bù ánh sáng: quang hợp bằng hô hấp'))+' = '+ctx.f('Ic',d.Ic)+K.mr()]),
  graph(st,p,recs){ const cur=[]; for(let I=0;I<=1500;I+=25) cur.push([I,KM2.qh(I,p.C,p.Tc).Pn]); const pts=recs.filter(r=>r.I!=null&&r.Pn!=null).map(r=>[r.I,r.Pn]);
    return {x0:0,x1:1500,y0:-6,y1:32,series:[{pts:cur,w:2},{pts:pts,type:'dot',r:4,color:K.col(2)}],xlab:T('Cường độ ánh sáng (µmol/(m²·s))'),ylab:T('Quang hợp thực'),marks:[{x:p.I,y:KM2.qh(p.I,p.C,p.Tc).Pn,t:T('hiện tại'),color:K.col(3)}]}; },
  explain(st,p,d,lv,ctx){ const L=[], q=d.q;
    if(q.Pn<=0) L.push({ext:p.I!==0,t:p.I===0?T('Không có ánh sáng: cây không quang hợp, chỉ hô hấp (lấy O₂, thải CO₂) nên không có bọt khí.'):T('Ánh sáng yếu, dưới điểm bù ánh sáng ({c}): lượng O₂ quang hợp tạo ra chưa đủ cho hô hấp nên không thải O₂ ra ngoài.',{c:ctx.f('Ic',d.Ic)})});
    else L.push({t:T('Bọt khí là khí O₂ do quang hợp tạo ra. Quang hợp thực {P}, khoảng {b} bọt khí mỗi phút.',{P:ctx.f('Pn',d.Pn),b:vn(d.bub,0)})});
    if(d.lim==='I') L.push({ext:1,t:T('Yếu tố giới hạn lúc này là ánh sáng: tăng cường độ ánh sáng (đưa đèn lại gần) thì quang hợp tăng.')});
    if(d.lim==='C') L.push({ext:1,t:T('Ánh sáng đã khá mạnh; yếu tố giới hạn lúc này là nồng độ CO₂: tăng ánh sáng thêm hầu như không tăng quang hợp, phải tăng CO₂ (ví dụ thêm NaHCO₃ vào nước).')});
    if(d.lim==='T') L.push({t:p.Tc>30?T('Nhiệt độ {t} quá cao: enzyme quang hợp hoạt động kém, hô hấp lại tăng nên quang hợp thực giảm.',{t:ctx.f('Tc',p.Tc)}):T('Nhiệt độ {t} thấp: enzyme hoạt động chậm nên quang hợp bị hạn chế; nhiệt độ thích hợp khoảng 25 – 35 °C.',{t:ctx.f('Tc',p.Tc)})});
    return L; },
  poe:[{q:'Đưa đèn lại gần dần để tăng cường độ ánh sáng mãi. Số bọt khí mỗi phút sẽ',opts:[['up','Tăng mãi'],['sat','Tăng rồi gần như không tăng nữa'],['down','Giảm']],ans:'sat',need:3,why:'Khi ánh sáng đã đủ mạnh, quang hợp bị giới hạn bởi nồng độ CO₂ và nhiệt độ nên gần như không tăng nữa (điểm bão hòa ánh sáng).',mis:'Càng nhiều ánh sáng cây càng quang hợp mạnh không giới hạn.'}],
  apply:{t:'Nhà kính trồng rau: bảng dưới là quang hợp thực (theo mô hình, ánh sáng 1 200, 25 °C) khi bổ sung khí CO₂.',table:{cols:['CO₂ (%)','Quang hợp thực'],rows:[0.04,0.06,0.08,0.1].map(x=>[vn(x,2),vn(KM2.qh(1200,x,25).Pn,1)])},
    q:'Vì sao người ta bổ sung CO₂ trong nhà kính vào những ngày nắng?',opts:[['a','Ánh sáng đủ mạnh nên CO₂ trở thành yếu tố giới hạn; thêm CO₂ thì quang hợp tăng, cây lớn nhanh'],['b','CO₂ làm nhà kính mát hơn'],['c','CO₂ thay thế được ánh sáng']],ans:'a',
    why:'Khi ánh sáng không còn là yếu tố giới hạn, tăng CO₂ từ 0,04 % lên 0,08 % làm quang hợp thực tăng khoảng 30 % theo mô hình.'},
  limits:['Đường cong quang hợp là mô hình gần đúng, số liệu tương đối','Số bọt khí tỉ lệ với lượng O₂ thải ra; bỏ qua O₂ tan trong nước','Nhiệt độ thích hợp coi là 30 °C cho cây trong mô hình']
});

/* ================= 5. Tái bản DNA ================= */
KM2.dna=(N,A,n)=>{ const m=Math.pow(2,n), f=m-1; return {mol:m,nt:N*f,A:Math.round(N*A/100*f),G:Math.round(N*(50-A)/100*f),newStr:2*m-2,oldMol:n===0?1:2}; };
/* tỉ lệ phân tử nặng (¹⁵N¹⁵N), lai, nhẹ (¹⁴N¹⁴N) sau n lần nhân đôi trong môi trường ¹⁴N */
KM2.bands=(mode,n)=>{ const m=Math.pow(2,n); if(n===0) return [1,0,0]; if(mode==='bbt') return [0,2/m,(m-2)/m]; return [1/m,0,(m-1)/m]; };
R({ id:'sinh.dt.tai-ban-dna', graphExt:'Tên gọi “bán bảo toàn” và thí nghiệm li tâm với ¹⁵N không có trong yêu cầu cần đạt.', time:'gen', rate:0.8,
  q:'Từ một phân tử DNA, tế bào tạo ra hai phân tử DNA giống hệt nhau như thế nào?',
  levels:[{k:'K9',l:'KHTN 9',thcs:true},{k:'S12',l:'Sinh học 12'}],
  params:[{k:'mode',l:'Cách tái bản (mở rộng)',opts:[['bbt','Bán bảo toàn (thực tế)'],['bt','Bảo toàn (giả thuyết để so sánh)']],def:'bbt',reset:true},{k:'kmax',l:'Số lần nhân đôi',min:1,max:5,step:1,def:3,dec:0,reset:true},
    {k:'N',l:'Số nucleotide của gene',min:1200,max:6000,step:300,def:3000,dec:0,reset:true},{k:'A',l:'Tỉ lệ nucleotide loại A',u:'%',min:10,max:40,step:1,def:20,dec:0,reset:true}],
  qty:{n:{l:'Số lần đã nhân đôi',dec:0},mol:{l:'Số phân tử DNA',dec:0},oldMol:{l:'Số phân tử còn chứa mạch cũ',dec:0},newStr:{l:'Số mạch mới tổng hợp',dec:0},nt:{l:'Nucleotide môi trường cung cấp',dec:0},A:{l:'Nucleotide loại A cung cấp',dec:0},G:{l:'Nucleotide loại G cung cấp',dec:0}},
  show:['n','mol','oldMol','newStr','nt','A','G'], rec:{cols:['n','mol','oldMol','nt']},
  model:{ init(){ return {n:0}; }, step(st,p){ if(st.n<p.kmax) st.n++; }, done(st,p){ return st.n>=p.kmax; },
    derived(st,p){ const q=KM2.dna(p.N,p.A,st.n); return Object.assign({valid:true,n:st.n,bd:KM2.bands(p.mode,st.n)},q); } },
  views:{ secondName:'Li tâm phân biệt DNA nặng, lai, nhẹ (mở rộng)',
    macro(c,W,H,st,p,d,ctx){ const m=d.mol, cols=m<=4?m:m<=8?4:8, rows=Math.ceil(m/cols), cw=(W-30)/cols, rh=Math.min(56,(H-50)/rows), L=Math.min(cw*0.8,110), OLD='#C92A2A', NEW='#1C7ED6';
      const strands=[]; // mỗi phân tử: [mạch 1, mạch 2] (true = mạch cũ ¹⁵N)
      if(p.mode==='bbt'){ for(let i=0;i<m;i++) strands.push([i===0&&st.n>0?true:st.n===0,i===m-1&&st.n>0?true:st.n===0]); if(st.n>0){ strands[0]=[true,false]; strands[m-1]=[false,true]; } }
      else for(let i=0;i<m;i++) strands.push(i===0?[true,true]:[false,false]);
      strands.forEach((s,i)=>{ const x=15+(i%cols)*cw+(cw-L)/2, y=34+Math.floor(i/cols)*rh+rh/2; for(let j=0;j<=12;j++){ const xx=x+L*j/12; K.seg(c,xx,y-6,xx,y+6,K.line(),1); }
        K.seg(c,x,y-7,x+L,y-7,s[0]?OLD:NEW,3.5); K.seg(c,x,y+7,x+L,y+7,s[1]?OLD:NEW,3.5); });
      wtxt(c,T('Mạch đỏ: mạch cũ (¹⁵N) · mạch xanh: mạch mới (¹⁴N)'),12,H-24,W-24,{s:11,c:K.mut()}); K.txt(c,T('Lần nhân đôi thứ {n}',{n:st.n}),12,14,{s:12,w:700}); },
    second(c,W,H,st,p,d){ const n=st.n, cw=Math.min(70,(W-30)/(n+1)); for(let g=0;g<=n;g++){ const b=KM2.bands(p.mode,g), x=20+g*cw+cw/2, top=30, h=H-70; c.strokeStyle=K.ink(); c.lineWidth=1.5; c.beginPath(); c.moveTo(x-12,top); c.lineTo(x-12,top+h-10); c.quadraticCurveTo(x,top+h+6,x+12,top+h-10); c.lineTo(x+12,top); c.stroke();
        [[0,0.78],[1,0.6],[2,0.42]].forEach(q=>{ const v=b[q[0]]; if(v>0){ c.fillStyle='rgba(28,126,214,'+(0.25+0.75*v)+')'; c.fillRect(x-11,top+h*q[1]-3,22,6); } }); K.txt(c,T('Lần {g}',{g:g}),x,top+h+18,{a:'center',s:10}); }
      wtxt(c,T('Vạch dưới: nặng · giữa: lai · trên: nhẹ'),12,14,W-24,{s:10,c:K.mut()}); } },
  card:(p,d,lv,ctx)=>K.card([esc(T('Nguyên tắc bổ sung: A liên kết T, G liên kết C'))+' · '+esc(T('Nguyên tắc bán bảo toàn: mỗi DNA con có một mạch cũ, một mạch mới'))+K.mr(),esc(T('Sau k lần nhân đôi'))+': 2<sup>k</sup> '+esc(T('phân tử'))+'; '+esc(T('nucleotide cung cấp'))+' = N · (2<sup>k</sup> − 1)']),
  graph(st,p){ const pts=[[],[],[]]; for(let g=0;g<=Math.max(st.n,1);g++){ const b=KM2.bands(p.mode,g); b.forEach((v,i)=>pts[i].push([g,v*100])); } return {x0:0,x1:Math.max(st.n,1),y0:0,y1:100,series:[{pts:pts[0],color:'#C92A2A'},{pts:pts[1],color:K.col(5)},{pts:pts[2],color:'#1C7ED6'}],xlab:T('Số lần nhân đôi'),ylab:T('Tỉ lệ phân tử (%)'),legend:[[T('Nặng ¹⁵N¹⁵N'),'#C92A2A'],[T('Lai ¹⁵N¹⁴N'),K.col(5)],[T('Nhẹ ¹⁴N¹⁴N'),'#1C7ED6']]}; },
  explain(st,p,d,lv,ctx){ const L=[], n=st.n;
    if(n===0) L.push({ext:1,t:T('Phân tử DNA ban đầu có cả hai mạch chứa ¹⁵N (đỏ). Bấm Thêm một lượt để DNA nhân đôi trong môi trường chỉ có ¹⁴N.')});
    else if(p.mode==='bbt') L.push({t:T('Hai mạch DNA tách nhau; mỗi mạch làm khuôn tổng hợp mạch mới theo nguyên tắc bổ sung (A – T, G – C). Sau {n} lần: {m} phân tử, chỉ {o} phân tử còn giữ một mạch cũ.',{n:n,m:d.mol,o:d.oldMol})});
    else L.push({t:T('Giả thuyết bảo toàn: phân tử cũ giữ nguyên cả hai mạch, phân tử mới gồm hai mạch mới. Khi li tâm sẽ không bao giờ có vạch lai – trái với kết quả thí nghiệm của Meselson và Stahl.')});
    if(n>=1&&p.mode==='bbt') L.push({ext:1,t:n===1?T('Sau 1 lần, cả 2 phân tử đều “lai” (một mạch ¹⁵N, một mạch ¹⁴N): ống li tâm chỉ có vạch giữa – bằng chứng cho tái bản bán bảo toàn.'):T('Từ lần thứ 2, xuất hiện vạch nhẹ và ngày càng đậm, vạch lai luôn chỉ gồm 2 phân tử.')});
    if(!lv.thcs&&n>=1) L.push({t:T('Môi trường cung cấp N · (2ⁿ − 1) = {nt} nucleotide, trong đó A = T = {a}, G = C = {g}.',{nt:vn(d.nt,0),a:vn(d.A,0),g:vn(d.G,0)})});
    return L; },
  poe:[{q:'DNA chứa ¹⁵N nhân đôi một lần trong môi trường chỉ có ¹⁴N. Hai phân tử DNA con thế nào?',opts:[['lai','Cả hai đều lai (một mạch ¹⁵N, một mạch ¹⁴N)'],['tach','Một phân tử nặng, một phân tử nhẹ'],['nhe','Cả hai đều nhẹ']],ans:'lai',need:1,why:'Tái bản bán bảo toàn: mỗi phân tử con giữ một mạch của phân tử mẹ và một mạch mới tổng hợp.',mis:'Phân tử mẹ giữ nguyên, phân tử con hoàn toàn mới (giả thuyết bảo toàn).'}],
  apply:{t:'Kĩ thuật PCR nhân bản một đoạn DNA trong ống nghiệm: mỗi chu kì số đoạn DNA tăng gấp đôi.',table:{cols:['Số chu kì','Số bản sao từ 1 đoạn DNA'],rows:[10,20,30].map(k=>[k,vn(Math.pow(2,k),0)])},
    q:'Sau 30 chu kì PCR, từ 1 đoạn DNA ban đầu thu được khoảng bao nhiêu bản sao?',opts:[['a','Khoảng 1 tỉ (2³⁰)'],['b','60'],['c','900']],ans:'a',
    why:'Mỗi chu kì nhân đôi một lần nên sau k chu kì có 2ᵏ bản sao: 2³⁰ ≈ 1,07 tỉ.'},
  limits:['Mỗi lượt là một lần nhân đôi hoàn chỉnh; không vẽ chạc tái bản, đoạn Okazaki','Môi trường chỉ có ¹⁴N, không có đột biến','Số phân tử vẽ tối đa 32']
});

MPS2.KM2=KM2;
MPS2.X=Object.assign(MPS2.X||{},{CELL,OSK,GLO});
})();
