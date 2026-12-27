/* ===== Hóa học: vẽ lại thiết bị đợt 3 (giai đoạn 5 – kế hoạch mục 5.4) =====
   Ống nghiệm, cốc, bình tam giác vẽ lại ngay trong vessel() của b_chem.js (thủy tinh trong, mặt khum, vạch cốc 10 mL).
   Tệp này: đèn cồn (TT39 Hóa học III.1.20: thủy tinh không bọt, nắp thủy tinh, nút xỏ bấc bằng sứ) có lửa động hai vùng;
   giá ống nghiệm gỗ có vân; lọ hóa chất có nhãn và hình cảnh báo GHS; bình cầu đáy tròn 250 mL (TT39 III.1.12: Φ84 mm, cao 130 mm);
   kẹp gỗ; phễu lọc thủy tinh cuống ngắn có giấy lọc (TT39 III.1.17), lọc được hỗn hợp từ dụng cụ bên cạnh sang dụng cụ đặt dưới phễu;
   tủ hút (TT39 Hóa học, thiết bị dùng chung mục 3) – thao tác với nước clo, nước brom, HNO₃ đặc ngoài tủ hút đang chạy bị ghi vi phạm an toàn. */
(function(){
if(!window.ART||!window.CHEM) return;
const D=BENCH.def('hoa'), T=D.T, C=window.CHEM, A=ART, PI=Math.PI;
const dk=()=>A.dark();
const glassStroke=()=>dk()?'rgba(190,215,240,.85)':'rgba(55,85,115,.9)';

/* ---------- đèn cồn: thân thủy tinh, cồn có mặt khum, nút sứ, bấc, lửa động (vùng trong xanh, vùng ngoài vàng cam) ---------- */
if(T.lamp){ T.lamp.spec='Đèn cồn thủy tinh, nắp kín, nút xỏ bấc bằng sứ';
  T.lamp.draw=function(c,o,s){ const t=(s&&s.time)||0;
    A.glass(c,()=>{ c.beginPath(); c.moveTo(-9,-4); c.quadraticCurveTo(-30,0,-30,18); c.quadraticCurveTo(-30,32,-18,33); c.lineTo(18,33); c.quadraticCurveTo(30,32,30,18); c.quadraticCurveTo(30,0,9,-4); c.closePath(); },[-30,-4,60,37]);
    c.save(); c.beginPath(); c.moveTo(-28,14); c.quadraticCurveTo(-29,32,-18,32); c.lineTo(18,32); c.quadraticCurveTo(29,32,28,14); c.closePath(); c.clip(); c.fillStyle='rgba(150,190,230,.45)'; c.fillRect(-30,12,60,22); c.restore(); /* cồn */
    c.fillStyle='#ECE7DD'; A.rr(c,-8,-11,16,9,2); c.fill(); c.strokeStyle='#9C9488'; c.lineWidth=0.8; c.stroke(); /* nút sứ */
    c.strokeStyle='#E8DFC8'; c.lineWidth=3; c.beginPath(); c.moveTo(0,-11); c.lineTo(0,-16); c.stroke(); /* bấc */
    if(o.p&&o.p.lit&&!o.icon){ const f=1+0.10*Math.sin(t*13)+0.05*Math.sin(t*31), sway=Math.sin(t*7)*1.6;
      const g=c.createRadialGradient(sway*0.5,-30,1,0,-28,24*f); g.addColorStop(0,'rgba(255,245,200,.95)'); g.addColorStop(.45,'rgba(255,170,50,.85)'); g.addColorStop(1,'rgba(255,110,20,0)');
      c.fillStyle=g; c.beginPath(); c.moveTo(-8,-16); c.quadraticCurveTo(-11*f,-34,sway,-50*f); c.quadraticCurveTo(11*f,-34,8,-16); c.closePath(); c.fill();
      c.fillStyle='rgba(80,140,255,.55)'; c.beginPath(); c.moveTo(-4,-16); c.quadraticCurveTo(-5,-24,sway*0.4,-29*f); c.quadraticCurveTo(5,-24,4,-16); c.closePath(); c.fill(); }
    else if(o.p&&!o.p.lit&&!o.icon){ A.glass(c,()=>{ c.beginPath(); c.moveTo(-10,-10); c.lineTo(-10,-22); c.quadraticCurveTo(0,-30,10,-22); c.lineTo(10,-10); c.closePath(); },[-10,-30,20,20]); } /* nắp thủy tinh khi tắt */ }; }

/* ---------- giá ống nghiệm gỗ có vân, lỗ cắm ---------- */
const wood=(c,x,y,w,h)=>{ const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'#D9B48A'); g.addColorStop(1,'#B98D5E'); c.fillStyle=g; A.rr(c,x,y,w,h,2); c.fill(); c.strokeStyle='rgba(110,70,35,.35)'; c.lineWidth=0.7; for(let i=1;i<4;i++){ c.beginPath(); c.moveTo(x+2,y+h*i/4); c.bezierCurveTo(x+w*0.3,y+h*i/4-1.5,x+w*0.6,y+h*i/4+1.5,x+w-2,y+h*i/4); c.stroke(); } c.strokeStyle='#7A5A36'; c.lineWidth=1; A.rr(c,x,y,w,h,2); c.stroke(); };
if(T.rack){ T.rack.spec='Giá gỗ hai tầng, 5 lỗ Φ19 mm và 5 cọc cắm';
  T.rack.draw=function(c){ wood(c,-96,4,10,26); wood(c,86,4,10,26); wood(c,-100,-10,200,14); for(let i=-3;i<=3;i++){ c.fillStyle='#5E4326'; c.beginPath(); c.ellipse(i*26,-3,7,4,0,0,7); c.fill(); } wood(c,-100,22,200,8); }; }

/* ---------- lọ hóa chất có nhãn, hình cảnh báo GHS (thoi viền đỏ) ---------- */
const GHS={ ac:['HNO3d','HCl','H2SO4','HNO3','H2SO4d','NaOH','KOH','CaO','AgNO3','KOH'], ox:['KMnO4','KMnO4d','HNO3','HNO3d','AgNO3'], fl:['EtOH','Hex','Ace','Na','C2H4','C2H2','CH3CHO','MeNH2'], tx:['BaCl2','Br2w','Cl2w','Phenol','Anil','MeNH2'], ha:['CuSO4','FeCl3','NH4Cl','I2','KSCN','NaF','CH3CHO','alum'] };
const GHSN={ac:'Ăn mòn',ox:'Chất oxi hóa',fl:'Dễ cháy',tx:'Độc',ha:'Gây hại'};
const ghsOf=k=>Object.keys(GHS).filter(g=>GHS[g].indexOf(k)>=0).slice(0,2);
function diamond(c,x,y,r,g){ c.save(); c.translate(x,y); c.fillStyle='#fff'; c.strokeStyle='#D0021B'; c.lineWidth=Math.max(0.8,r*0.22); c.beginPath(); c.moveTo(0,-r); c.lineTo(r,0); c.lineTo(0,r); c.lineTo(-r,0); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#111'; c.strokeStyle='#111'; const k=r/6;
  if(g==='fl'||g==='ox'){ if(g==='ox'){ c.beginPath(); c.arc(0,k*1.6,k*1.6,0,7); c.lineWidth=k*0.6; c.stroke(); } c.beginPath(); c.moveTo(-k*1.6,k*(g==='ox'?0.6:2.2)); c.quadraticCurveTo(-k*2,-k*1.2,0,-k*3); c.quadraticCurveTo(k*0.2,-k,k*1.2,-k*1.6); c.quadraticCurveTo(k*2.2,0,k*1.6,k*(g==='ox'?0.6:2.2)); c.closePath(); c.fill(); }
  else if(g==='ac'){ c.fillRect(-k*2.6,k*1.2,k*5.2,k*1.1); c.beginPath(); c.arc(-k*1.2,-k*0.6,k*0.9,0,7); c.arc(k*1.3,-k*1.4,k*0.9,0,7); c.fill(); }
  else if(g==='tx'){ c.beginPath(); c.arc(0,-k*0.8,k*1.7,0,7); c.fill(); c.fillRect(-k*1,k*0.6,k*2,k*1.1); c.lineWidth=k*0.7; c.beginPath(); c.moveTo(-k*2.5,k*1.3); c.lineTo(k*2.5,k*2.8); c.moveTo(k*2.5,k*1.3); c.lineTo(-k*2.5,k*2.8); c.stroke(); }
  else { c.fillRect(-k*0.55,-k*3,k*1.1,k*3.8); c.beginPath(); c.arc(0,k*2.2,k*0.7,0,7); c.fill(); }
  c.restore(); }
function bottle2(c,o,key){ const tp=T[o.t], solid=!tp.vol, amber=['KMnO4','AgNO3','I2','KMnO4d','H2O2','HNO3d'].indexOf(o.t)>=0;
  if(solid){ A.glass(c,()=>{ A.rr(c,-14,-18,28,42,5); },[-14,-18,28,42]); const fill=tp.col||((C.SP[Object.keys(tp.add||{})[0]]||{}).col)||'#E9E3D6'; c.save(); A.rr(c,-13,-4,26,27,4); c.clip(); c.fillStyle=fill; c.globalAlpha=.75; c.fillRect(-14,2,28,24); c.restore(); c.globalAlpha=1; c.fillStyle='#3E4A5A'; A.rr(c,-15,-25,30,8,2); c.fill(); }
  else { const body=()=>{ c.beginPath(); c.moveTo(-5,-22); c.lineTo(-5,-15); c.quadraticCurveTo(-14,-11,-14,-4); c.lineTo(-14,22); c.quadraticCurveTo(-14,25,-11,25); c.lineTo(11,25); c.quadraticCurveTo(14,25,14,22); c.lineTo(14,-4); c.quadraticCurveTo(14,-11,5,-15); c.lineTo(5,-22); c.closePath(); };
    c.save(); body(); c.fillStyle=amber?'rgba(150,85,20,.55)':'rgba(205,228,245,.22)'; c.fill(); c.clip(); if(tp.col){ c.fillStyle=tp.col; c.globalAlpha=.7; c.fillRect(-14,0,28,26); } else { c.fillStyle='rgba(170,205,235,.4)'; c.fillRect(-14,0,28,26); } c.restore(); c.globalAlpha=1;
    body(); c.strokeStyle=glassStroke(); c.lineWidth=1.4; c.stroke(); c.fillStyle='#2F3B4C'; A.rr(c,-6,-31,12,10,2); c.fill(); c.fillStyle='#55657A'; c.fillRect(-4,-35,8,5); }
  c.fillStyle='#FBFAF6'; c.fillRect(-12,-3,24,15); c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=0.6; c.strokeRect(-12,-3,24,15);
  c.fillStyle='#1B2A3D'; c.font='700 '+(key.length>6?5.5:key.length>4?6.8:7.6)+'px '+css('--f-body'); c.textAlign='center'; c.textBaseline='middle'; c.fillText(key,0,2);
  const gs=ghsOf(o.t); gs.forEach((g,i)=>diamond(c,-6+i*12-(gs.length===1?-6:0),15.5,4.6,g)); }
Object.keys(T).forEach(k=>{ const tp=T[k]; if(tp.kind==='subst'&&!tp.tool&&tp.add&&tp.lab){ tp.draw=function(c,o){ bottle2(c,o,tp.lab); };
  const gs=ghsOf(k); if(gs.length){ const EN={ac:'Corrosive',ox:'Oxidizer',fl:'Flammable',tx:'Toxic',ha:'Harmful'}; tp.spec='Cảnh báo: '+gs.map(g=>GHSN[g]).join(', '); const m={}; m[tp.spec]='Hazard: '+gs.map(g=>EN[g]).join(', '); I18N.add(m); } } });

/* ---------- bình cầu đáy tròn 250 mL ---------- */
const VA=(t)=>!!T[t].add||T[t].tool;
T.rflask={n:'Bình cầu không nhánh đáy tròn 250 mL',kind:'equip',w:110,h:160,cap:250,accepts:VA,spec:'Φ84 mm, cao 130 mm, cổ dài 65 mm',d:'Đựng hóa chất khi đun nóng; đặt trên đèn cồn có lưới tản nhiệt.',draw:(c,o,s)=>C.vessel(c,o,s,'rflask')};
/* ---------- kẹp gỗ ---------- */
T.holder={n:'Kẹp ống nghiệm bằng gỗ',kind:'equip',w:130,h:30,spec:'Bằng gỗ hoặc kim loại, kẹp được ống nghiệm Φ16 – 24 mm',d:'Kẹp ống nghiệm khi đun: kẹp ở khoảng 1/3 chiều dài ống tính từ miệng, cầm vào cán, không để ngón tay lên chỗ bấm.',
  draw(c){ wood(c,-60,-4,80,8); c.fillStyle='#8E8E8E'; A.rr(c,18,-7,12,14,2); c.fill(); c.strokeStyle='#5A5A5A'; c.lineWidth=1.2; c.beginPath(); c.moveTo(24,-6); c.quadraticCurveTo(46,-14,62,-6); c.moveTo(24,6); c.quadraticCurveTo(46,14,62,6); c.stroke(); c.fillStyle='#C9A170'; c.beginPath(); c.moveTo(30,-5); c.lineTo(62,-9); c.lineTo(62,-3); c.lineTo(30,-1); c.closePath(); c.fill(); c.beginPath(); c.moveTo(30,5); c.lineTo(62,9); c.lineTo(62,3); c.lineTo(30,1); c.closePath(); c.fill(); }};
/* ---------- phễu lọc + giấy lọc ---------- */
T.funnel={n:'Phễu lọc thủy tinh cuống ngắn và giấy lọc',kind:'equip',w:100,h:130,spec:'Φ80 mm, dài 90 mm; giấy lọc Φ110 mm, Φ120 mm',d:'Đặt phễu ngay trên một cốc hoặc bình hứng. Bấm “Lọc hỗn hợp” để rót hỗn hợp ở dụng cụ gần nhất qua giấy lọc: chất rắn không tan nằm lại trên giấy lọc, dung dịch chảy xuống dụng cụ hứng.',
  draw(c,o){ const res=Object.keys(o.c||{}).filter(k=>C.SP[k]&&C.SP[k].st==='s'&&o.c[k]>1e-6);
    A.glass(c,()=>{ c.beginPath(); c.moveTo(-42,-50); c.lineTo(42,-50); c.lineTo(5,8); c.lineTo(5,60); c.lineTo(-5,60); c.lineTo(-5,8); c.closePath(); },[-42,-50,84,110]);
    c.fillStyle='rgba(250,250,245,.92)'; c.beginPath(); c.moveTo(-36,-46); c.lineTo(36,-46); c.lineTo(0,4); c.closePath(); c.fill(); c.strokeStyle='rgba(0,0,0,.18)'; c.lineWidth=0.8; c.beginPath(); c.moveTo(0,-46); c.lineTo(0,4); c.stroke(); /* giấy lọc gấp tư */
    if(res.length){ c.fillStyle=C.SP[res[0]].col; c.globalAlpha=.85; c.beginPath(); c.moveTo(-14,-16); c.lineTo(14,-16); c.lineTo(0,2); c.closePath(); c.fill(); c.globalAlpha=1; }
    if(!o.icon&&res.length){ c.fillStyle=css('--muted'); c.font='11px '+css('--f-body'); c.textAlign='center'; c.fillText(I18N.t('Chất rắn trên giấy lọc'),0,78); } }};
/* ---------- tủ hút ---------- */
T.hood={n:'Tủ hút khí độc',kind:'equip',w:360,h:300,shadow:false,p:{on:true},props:[{k:'on',l:'Bật quạt hút',type:'bool'}],spec:'Có quạt hút, lọc than hoạt tính; cửa kính kéo',d:'Đặt dụng cụ vào trong tủ hút (khung kính) và bật quạt trước khi làm thí nghiệm có khí độc: nước chlorine, nước bromine, nitric acid tác dụng với kim loại.',
  draw(c,o,s){ const t=(s&&s.time)||0, on=o.p&&o.p.on; c.save(); c.fillStyle=dk()?'rgba(40,48,58,.55)':'rgba(220,226,232,.45)'; c.fillRect(-180,-150,360,300); c.strokeStyle=dk()?'#9AA6B4':'#5E6A78'; c.lineWidth=6; c.strokeRect(-177,-147,354,294);
    c.fillStyle=dk()?'#39424E':'#C9D0D8'; c.fillRect(-180,-150,360,34); c.fillStyle=on?'#3DBE5A':'#7B8590'; c.beginPath(); c.arc(150,-133,6,0,7); c.fill();
    c.fillStyle=dk()?'#E6ECF2':'#1F2A36'; c.font='600 12px '+css('--f-body'); c.textAlign='left'; c.textBaseline='middle'; if(!o.icon) c.fillText(I18N.t(on?'Tủ hút – quạt đang chạy':'Tủ hút – quạt tắt'),-168,-133);
    c.strokeStyle='rgba(170,200,230,.6)'; c.lineWidth=1; c.strokeRect(-170,-108,340,120); /* cửa kính */
    if(on&&!o.icon){ c.strokeStyle='rgba(120,150,180,.45)'; c.lineWidth=1.2; for(let i=0;i<5;i++){ const ph=(t*0.8+i/5)%1, x=-120+i*60; c.beginPath(); c.moveTo(x,60-ph*150); c.quadraticCurveTo(x+8,40-ph*150,x,20-ph*150); c.stroke(); } } c.restore(); }};
D.cats.push({n:'Lọc, tủ hút và dụng cụ phụ',bench:'pu',items:['rflask','funnel','holder','hood']},{n:'Lọc, tủ hút và dụng cụ phụ',bench:'hc',items:['rflask','funnel','holder','hood']});

/* ---------- thao tác lọc ---------- */
const isVessel=o=>o&&T[o.t]&&T[o.t].accepts&&T[o.t].cap;
function filterAct(s,f){ const its=s.items.filter(o=>o.bench===f.bench&&o!==f&&isVessel(o)), recv=its.filter(o=>Math.abs(o.x-f.x)<55&&o.y>f.y+30&&o.y<f.y+220).sort((a,b)=>a.y-b.y)[0];
  if(!recv){ BENCH.note(I18N.t('Đặt một cốc hoặc bình hứng ngay dưới phễu trước khi lọc.'),'bad'); return; }
  const src=its.filter(o=>o!==recv&&o.c&&((o.c.__vol||0)>0.01||Object.keys(o.c).some(k=>C.SP[k]))).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0];
  if(!src||Math.hypot(src.x-f.x,src.y-f.y)>320){ BENCH.note(I18N.t('Không có hỗn hợp nào ở gần phễu để lọc. Đặt dụng cụ chứa hỗn hợp cạnh phễu.'),'bad'); return; }
  f.c=f.c||{}; let solid=0; Object.keys(src.c).forEach(k=>{ const v=src.c[k]; if(typeof v!=='number') return; if(C.SP[k]&&C.SP[k].st==='s'){ f.c[k]=(f.c[k]||0)+v; solid++; } else { recv.c[k]=(recv.c[k]||0)+v; } delete src.c[k]; });
  BENCH.note(I18N.t(solid?'Đã lọc: chất rắn không tan nằm lại trên giấy lọc, nước lọc chảy xuống dụng cụ hứng.':'Đã lọc: hỗn hợp không có chất rắn không tan, toàn bộ chảy qua giấy lọc.'),'good'); }
const a0=D.actions, x0=D.act;
D.actions=function(o,s){ const a=a0?a0.apply(this,arguments)||[]:[]; return o.t==='funnel'?[['filter','Lọc hỗn hợp'],['clean','Thay giấy lọc mới']].concat(a.filter(x=>x[0]==='del')):a; };
D.act=function(s,o,a){ if(o.t==='funnel'){ if(a==='filter'){ filterAct(s,o); return true; } if(a==='clean'){ o.c={}; return true; } } return x0?x0.apply(this,arguments):undefined; };

/* ---------- luật an toàn: khí độc ngoài tủ hút ---------- */
const TOXIC=['Cl2w','Br2w','HNO3'];
const inHood=(s,o)=>s.items.some(h=>h.t==='hood'&&h.bench===o.bench&&h.p&&h.p.on&&Math.abs(o.x-h.x)<170&&o.y>h.y-110&&o.y<h.y+150);
if(window.LABFLOW) LABFLOW.rules('hoa',[{id:'hood',l:'Làm thí nghiệm có khí độc ngoài tủ hút',key:ev=>ev.target?ev.target.id:'',
  test:(s,ev)=>ev.k==='drop'&&TOXIC.indexOf(ev.t)>=0&&ev.target&&(ev.t!=='HNO3'||['Cu','Fe','Zn','Mg'].some(k=>(ev.target.c||{})[k]>0))&&s.items.some(h=>h.t==='hood'&&h.bench===ev.target.bench)&&!inHood(s,ev.target),
  m:'Bạn làm thí nghiệm sinh khí độc ở ngoài tủ hút đang chạy.',why:'Chlorine, bromine, khí NO₂ (từ HNO₃ tác dụng với kim loại) độc, gây tổn thương đường hô hấp. Đặt dụng cụ vào trong tủ hút và bật quạt hút trước khi cho hóa chất.'}]);
})();
