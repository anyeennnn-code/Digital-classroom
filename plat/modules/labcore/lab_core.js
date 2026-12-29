/* ===== LabCore – lớp lõi của bàn thí nghiệm (phiên bản 109, mục 1.2 kế hoạch tách hai phân hệ) =====
   Giữ trạng thái bàn của từng môn, danh mục thiết bị, mô hình của môn (D.sim, D.tick, D.drop…), dây nối, nhật kí, lưu / mở bài.
   KHÔNG chạm DOM: báo cho lớp trên qua sự kiện on('change' | 'toast' | 'sound', fn). Lớp vẽ – kéo thả là LabView (lab_view.js),
   khung trái / phải, thanh bước là LabShell (lab_shell.js); BENCH (builder.js) ghép ba lớp, giữ nguyên API cũ cho các môn.
   Môn đăng ký: reg(k, D), D = { n, benches:[[k,tên]], cats:[{n, bench, items}], T:{t:{n, kind:'equip'|'subst', w, h, d, p, props, draw(c,o,S), terms?(o), accepts?, rot?}},
   drop?(S,t,target), sim(S), panel(S,el), tick?(S,dt), bg?(c,S), over?(c,S), actions?(o,S), templates:[[tên, fn(S), bàn, cấp]] }. */
const LabCore=(function(){
const LW=1000, LH=600, DEF={}, ST={}, YC={}, FAULT={}, EV={};
let cur=null, MPS=null, HALT=false;
/* ---- sự kiện cho lớp trên ---- */
const on=(e,f)=>{ (EV[e]=EV[e]||[]).push(f); };
function emit(e){ const a=[].slice.call(arguments,1); (EV[e]||[]).forEach(f=>{ try{ f.apply(null,a); }catch(x){ PHS.err('labcore',x,'sự kiện '+e); } }); }
const say=m=>emit('toast',m);
/* ---- Mô phỏng (module mophonghientuong) đăng ký các mục đã chuyển: MPS = {môn: '*' | {tpl:[tên mẫu], sim:[khóa LAB]}}; Thí nghiệm ảo, STEM bỏ các mục đó ---- */
function isMP(k,e){ const m=MPS&&MPS[k]; if(!m) return false; if(m==='*') return true; return e.k==='sim'?(m.sim||[]).indexOf(e.id)>=0:(m.tpl||[]).indexOf(e.n)>=0; }
const keep=e=>!isMP(cur,e);
const SK='bench.', SAVED='bench.saved';
/* ---- Kết thúc và xem đáp án: cờ s.x['done_'+bàn]; môn đọc BENCH.done() trước khi hiện đáp án, giá trị tham khảo ---- */
function finKey(s){ return 'done_'+((s&&DEF[s.subj]&&DEF[s.subj].benches)?s.bench:''); }
function canFinish(){ return !!cur&&cur!=='stem'; }
function isDone(s){ s=s||S(); return !!(s&&canFinish()&&s.x&&s.x[finKey(s)]); }
/* nhật kí thao tác, luật an toàn, câu hỏi chặn mốc (flow.js); không có LABFLOW thì bỏ qua */
const FL=(s,ev)=>{ if(window.LABFLOW) try{ LABFLOW.ev(s,ev); }catch(e){ PHS.err('labcore',e,'nhật kí'); } };
const PRE=(s,ev)=>{ if(!window.LABFLOW) return ''; try{ return LABFLOW.pre(s,ev)||''; }catch(e){ PHS.err('labcore',e,'luật an toàn'); return ''; } };
function locked(){ if(window.LABFLOW&&LABFLOW.blocked(S())) return true; if(!isDone()) return false; say(I18N.t('Bài đã kết thúc nên không sửa được số liệu. Bấm “Mở khóa để làm tiếp” nếu cần đo thêm.')); return true; }
function setDone(v){ const s=S(); if(!s||!canFinish()) return; if(v){ FL(s,{k:'done'}); s.x[finKey(s)]=Date.now(); HALT=false; note('Đã kết thúc bài: số liệu khóa lại, đáp án và giá trị tham khảo hiện ở khung kết quả.','good'); } else { delete s.x[finKey(s)]; note('Đã mở khóa bài để làm tiếp.'); } s.sel=null; s.selW=null; change(); }
const uid=()=>Math.random().toString(36).slice(2,9);
function S(){ return ST[cur]; }
/* ---- cô lập lỗi theo môn: hàm của một môn lỗi thì chỉ phần đó của môn ấy tạm dừng ---- */
const SUBJN={ly:'Vật lý',hoa:'Hóa học',sinh:'Sinh học',toan:'Toán',stem:'STEM'};
function fault(k,m,e){ PHS.err(k,e,'bàn · '+m); const f=FAULT[k]=FAULT[k]||{}; if(f[m]) return; f[m]=1; say('Bàn '+(SUBJN[k]||(DEF[k]&&DEF[k].n)||k)+' vừa gặp lỗi nên đã tạm dừng phần bị lỗi. Các môn và phân hệ khác vẫn dùng bình thường.'); }
function run(m){ const d=DEF[cur], f=d&&d[m]; if(typeof f!=='function') return; try{ return f.apply(d,[].slice.call(arguments,1)); }catch(e){ fault(cur,m,e); } }
function acc(t,o,s){ const tp=T(o.t); if(!tp||!tp.accepts) return false; try{ return tp.accepts(t,o,s); }catch(e){ fault(cur,'accepts',e); return false; } }
function fresh(k){ const d=DEF[k]; return {subj:k,bench:d.benches?d.benches[0][0]:'',items:[],wires:[],sel:null,selW:null,log:[],time:0,x:{}}; }
function T(t){ return DEF[cur].T[t]; }
/* bài đổi tên ngày 27/12/2026 (danh pháp Chương trình 2018): tên cũ → tên mới. Bài đã lưu, hình chụp NoteMath và liên kết giữ tên cũ vẫn mở được */
const TEN_CU={stem:{"Hộp cách âm: định luật khối lượng, giảm 30 dB": "Hộp cách âm: định luật khối lượng, giảm 35 dB"},ly:{"Đường đặc trưng I – U của điốt": "Đường đặc trưng I – U của diode", "Chỉnh lưu cả chu kì bằng cầu điốt": "Chỉnh lưu cả chu kì bằng cầu diode", "Quy tắc momen lực (đòn bẩy cân bằng)": "Quy tắc moment lực (đòn bẩy cân bằng)"},hoa:{"Kẽm tác dụng với axit, thử khí bằng que đóm": "Kẽm tác dụng với acid, thử khí bằng que đóm", "Nhận biết axit, bazơ bằng chất chỉ thị": "Nhận biết acid, base bằng chất chỉ thị", "Nhiệt phân thuốc tím (điều chế oxi)": "Nhiệt phân thuốc tím (điều chế oxygen)", "Etilen, axetilen làm mất màu nước brom và thuốc tím": "Ethylene, acetylene làm mất màu nước bromine và thuốc tím", "Glixerol tác dụng với Cu(OH)₂": "Glycerol tác dụng với Cu(OH)₂", "Phản ứng tráng bạc của anđehit, glucozơ": "Phản ứng tráng bạc của aldehyde, glucose", "Phản ứng iodoform của axeton": "Phản ứng iodoform của acetone", "Điều chế etyl axetat": "Điều chế ethyl acetate", "Phenol tác dụng với nước brom và NaOH": "Phenol tác dụng với nước bromine và NaOH", "Glucozơ và saccarozơ với Cu(OH)₂": "Glucose và saccharose với Cu(OH)₂", "Tính bazơ của metylamin, phản ứng của anilin": "Tính base của methylamine, phản ứng của aniline", "Chiết iot bằng hexan": "Chiết iodine bằng hexane", "Chuẩn độ axit yếu CH₃COOH": "Chuẩn độ acid yếu CH₃COOH (mở rộng)", "Tính chất của amoniac": "Tính chất của ammonia"}};
const tenMoi=(k,n)=>(TEN_CU[k]&&TEN_CU[k][n])||n;
const TEN_GOC={}; Object.values(TEN_CU).forEach(m=>Object.keys(m).forEach(a=>{ TEN_GOC[m[a]]=a; }));
function doiTen(k,x){ Object.keys(x||{}).forEach(i=>{ if(/^(tpl|title)_/.test(i)) x[i]=tenMoi(k,x[i]); }); return x; }
const tkey=s=>'title_'+(DEF[cur].benches?s.bench:'');
/* ---- hình học trên bàn (tọa độ logic 1000 × 600) ---- */
function bbox(o){ const tp=T(o.t), r=o.rot%180!==0; const w=r?tp.h:tp.w, h=r?tp.w:tp.h; return {x0:o.x-w/2,y0:o.y-h/2,x1:o.x+w/2,y1:o.y+h/2}; }
function itemAt(x,y,filter){ const s=S(); for(let i=s.items.length-1;i>=0;i--){ const o=s.items[i]; if(o.bench!==s.bench) continue; if(filter&&!filter(o)) continue; const b=bbox(o); if(x>=b.x0-4&&x<=b.x1+4&&y>=b.y0-4&&y<=b.y1+4) return o; } return null; }
function terms(o){ const tp=T(o.t); if(!tp.terms) return []; return tp.terms(o).map(p=>{ const a=o.rot*Math.PI/180, dx=p[0], dy=p[1]; return [o.x+dx*Math.cos(a)-dy*Math.sin(a),o.y+dx*Math.sin(a)+dy*Math.cos(a)]; }); }
function termAt(x,y){ const s=S(); for(const o of s.items){ if(o.bench!==s.bench) continue; const ts=terms(o); for(let k=0;k<ts.length;k++) if(Math.hypot(ts[k][0]-x,ts[k][1]-y)<14) return [o.id,k]; } return null; }
const byId=id=>S().items.find(o=>o.id===id);
/* dây cố định: đoạn thẳng hoặc gấp khúc vuông góc như sơ đồ mạch (giáo viên chọn 22/11/2026) */
function wirePts(w){ const a=byId(w.a[0]), b=byId(w.b[0]); if(!a||!b) return null; const p=terms(a)[w.a[1]], q=terms(b)[w.b[1]]; if(!p||!q) return null; const mx=(p[0]+q[0])/2; return Math.abs(p[1]-q[1])<2||Math.abs(p[0]-q[0])<2?[p,q]:[p,[mx,p[1]],[mx,q[1]],q]; }
/* màu dây: đen nếu một đầu nối cực âm của nguồn hoặc chốt (−) của đồng hồ, còn lại đỏ */
function wireCol(w){ if(w.col) return w.col; const neg=e=>{ const o=byId(e[0]); return !!o&&((/battery|dcsrc|acsrc/.test(o.t)&&e[1]===0)||(/ammeter|voltmeter|multimeter|vsens|isens/.test(o.t)&&e[1]===1)); }; return neg(w.a)||neg(w.b)?'#1E1F22':'#C0392B'; }
function segDist(x,y,a,b){ const dx=b[0]-a[0], dy=b[1]-a[1], n=dx*dx+dy*dy, t=n?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/n)):0; return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy); }
function wireAt(x,y){ const s=S(); return s.wires.find(w=>{ if(w.bench!==s.bench) return false; const P=wirePts(w); if(!P) return false; for(let i=1;i<P.length;i++) if(segDist(x,y,P[i-1],P[i])<7) return true; return false; })||null; }
/* ---- thao tác: thêm, thả hóa chất, nối dây, dời, xoay, xóa ---- */
function addItem(t,x,y){ const s=S(), tp=T(t); const o={id:uid(),t:t,x:x,y:y,rot:0,bench:s.bench,p:JSON.parse(JSON.stringify(tp.p||{})),c:tp.accepts?{}:undefined};
  const b=bbox(o); o.x=Math.max(b.x1-b.x0>LW?LW/2:(b.x1-b.x0)/2+6,Math.min(LW-(b.x1-b.x0)/2-6,o.x)); o.y=Math.max((b.y1-b.y0)/2+6,Math.min(LH-(b.y1-b.y0)/2-6,o.y));
  s.items.push(o); s.sel=o.id; s.selW=null; run('added',s,o); FL(s,{k:'add',t:t,id:o.id}); emit('sound'); change(); return o; }
function freeSpot(){ const s=S(), n=s.items.filter(o=>o.bench===s.bench).length; return [160+(n%5)*170+Math.random()*10,150+Math.floor(n/5)%3*170]; }
function drop(t,x,y,clicked){ if(locked()) return; const s=S(), d=DEF[cur], tp=T(t);
  if(tp.kind==='subst'){ let target=x==null?null:itemAt(x,y,o=>acc(t,o,s));
    if(!target&&clicked){ const sel=byId(s.sel); if(sel&&acc(t,sel,s)) target=sel; else { const cs=s.items.filter(o=>o.bench===s.bench&&acc(t,o,s)); if(cs.length===1) target=cs[0]; } }
    if(!target){ say((d.noTarget&&run('noTarget',t))||'Hãy thả '+lc(tp.n)+' vào một dụng cụ chứa trên bàn.'); return; }
    const warn=run('safety',s,{k:'drop',t:t,target:target}); if(warn) note(warn,'bad'); /* móc luật an toàn của môn (trả về câu cảnh báo) */
    const ev={k:'drop',t:t,target:target,tt:target.t,id:target.id}; PRE(s,ev); /* luật an toàn: hậu quả có thể làm hỏng dụng cụ (ev.stop) */
    if(ev.stop){ s.sel=target.id; change(); return; }
    const msg=run('drop',s,t,target); s.sel=target.id; if(msg) note(msg); FL(s,{k:'drop',t:t,tt:target.t,id:target.id}); change(); return; }
  if(x==null){ const p=freeSpot(); x=p[0]; y=p[1]; } addItem(t,x,y); }
/* nối dây giữa hai cực [id, số cực]; trả về false nếu trùng dây đã có */
function connect(from,to){ const s=S(); const dup=s.wires.some(w=>(w.a+''===from+''&&w.b+''===to+'')||(w.b+''===from+''&&w.a+''===to+'')); if(dup) return false; s.wires.push({id:uid(),a:from,b:to,bench:s.bench}); FL(s,{k:'wire'}); return true; }
/* dời thiết bị khi đang kéo (chưa lưu, chưa ghi nhật kí): giữ trong bàn, thiết bị chỉ trượt ngang (axis) thì giữ y */
function move(o,nx,ny){ if(T(o.t).axis) ny=o.y; o.x=Math.max(10,Math.min(LW-10,nx)); o.y=Math.max(10,Math.min(LH-10,ny)); run('moved',S(),o); run('sim',S()); }
function rotate(o){ if(!o||locked()) return false; o.rot=(o.rot+90)%360; change(); return true; }
function del(){ if(locked()) return; const s=S(); if(s.selW){ PRE(s,{k:'delwire'}); s.wires=s.wires.filter(w=>w.id!==s.selW); s.selW=null; FL(s,{k:'delwire'}); change(); return; } const o=byId(s.sel); if(!o) return; PRE(s,{k:'del',t:o.t,id:o.id}); FL(s,{k:'del',t:o.t,id:o.id}); s.items=s.items.filter(x=>x!==o); s.wires=s.wires.filter(w=>w.a[0]!==o.id&&w.b[0]!==o.id); s.sel=null; change(); }
/* nút thao tác của thiết bị (D.act) */
function act(o,a,l){ const s=S(); if(!DEF[cur].act||!o) return; const ev={k:'act',id:o.id,t:o.t,a:a,l:l}; PRE(s,ev); if(!ev.stop) run('act',s,o,a); FL(s,ev); change(); }
/* đổi thông số của thiết bị: ghi nhật kí; heavy=false (thanh trượt) thì chỉ tính lại, lớp trên tự vẽ và hẹn lưu */
function setProp(o,pr,v,vs){ const s=S(); o.p[pr.k]=v; const ev={k:'prop',id:o.id,t:o.t,key:pr.k,l:pr.l,v:v,vs:vs}; PRE(s,ev); FL(s,ev); }
function note(m,cls){ const s=S(); s.log.unshift({m:m,t:s.time,cls:cls||''}); if(s.log.length>60) s.log.pop(); }
function change(noSave){ const s=S(); run('fix',s); run('sim',s); emit('change',!!noSave); if(!noSave) save(); }
function save(){ const s=S(); store.set(SK+cur,{bench:s.bench,items:s.items,wires:s.wires,x:s.x}); }
/* ---- chọn môn, bàn, mẫu, bài đã lưu ---- */
/* bài đã lưu có thể chứa thiết bị mà môn không còn (hoặc phần đó đang lỗi): bỏ đi để không làm hỏng cả bàn */
function known(k,s){ doiTen(k,s.x); const TT=DEF[k].T||{}; s.items=s.items.filter(o=>o&&TT[o.t]); if(DEF[k].fix) try{ DEF[k].fix(s); }catch(e){} return s; } /* D.fix(s): đưa thông số của bài đã lưu về khoảng hiện nay */
/* đặt môn đang dùng; lần đầu nạp trạng thái đã lưu hoặc mẫu đầu tiên; trả về bàn hợp lệ của môn */
function select(k){ cur=k; HALT=false; if(!ST[k]){ ST[k]=fresh(k); const sv=store.get(SK+k,null);
    try{ if(sv&&Array.isArray(sv.items)){ Object.assign(ST[k],{bench:sv.bench||ST[k].bench,items:sv.items,wires:sv.wires||[],x:sv.x||{}}); } else { const t0=(DEF[k].templates||[]).find(t=>keep({k:'tpl',n:t[0]})); if(t0){ if(t0[2]) ST[k].bench=t0[2]; t0[1](ST[k]); ST[k].x['title_'+(t0[2]||'')]=t0[0]; } } known(k,ST[k]); if(DEF[k].init) DEF[k].init(ST[k]); }
    catch(e){ fault(k,'init',e); ST[k]=fresh(k); run('init',ST[k]); } }
  const s=S(), BL=benchList(); if(BL&&!BL.some(b=>b[0]===s.bench)){ s.bench=BL[0][0]; s.sel=null; s.selW=null; } return s; }
function setBench(b){ const s=S(); if(!s) return; s.bench=b; s.sel=null; s.selW=null; }
/* lắp mẫu thứ i của môn đang dùng; trả về mẫu */
function applyTpl(i){ const tpl=DEF[cur].templates[+i]; let s; HALT=false;
  if(tpl[2]){ s=S(); s.items=s.items.filter(o=>o.bench!==tpl[2]); s.wires=s.wires.filter(w=>w.bench!==tpl[2]); s.bench=tpl[2]; s.sel=null; s.selW=null; s.log=[]; run('clearBench',s,tpl[2]); }
  else { s=fresh(cur); ST[cur]=s; }
  delete s.x[finKey(s)]; FAULT[cur]={}; try{ tpl[1](s); }catch(e){ fault(cur,'mẫu “'+tpl[0]+'”',e); } s.x['title_'+(tpl[2]||'')]=tpl[0]; s.x['tpl_'+(tpl[2]||'')]=tpl[0]; run('init',s); return tpl; }
function clearBench(){ HALT=false; const s=S(); s.items=s.items.filter(o=>o.bench!==s.bench); s.wires=s.wires.filter(w=>w.bench!==s.bench); s.sel=null; s.log=[]; if(DEF[cur].clearBench) run('clearBench',s,s.bench); else s.x={}; delete s.x[tkey(s)]; delete s.x[finKey(s)]; FAULT[cur]={}; run('init',s); change(); }
const savedList=()=>store.get(SAVED,[]);
/* tối đa MAXS bài cho mọi môn. Đủ chỗ mới lưu, không tự bỏ bài cũ: trả về 'day' (đã đủ bài) hoặc 'loi' (trình duyệt không ghi được), lưu được thì true. de: số thứ tự bài bị ghi đè */
/* D.giuBan (STEM): bài đã lưu chỉ gồm bàn của nhóm đó; mở ra thì giữ bàn của các nhóm còn lại. xBan: các khóa '<tên>_<bàn>' của s.x thuộc bàn b (dung=true) hoặc thuộc phần còn lại */
function xBan(k,x,b,dung){ const O={}; Object.keys(x||{}).forEach(i=>{ const cua=(DEF[k].benches.find(a=>i.endsWith('_'+a[0]))||[b])[0]; if((cua===b)===dung) O[i]=x[i]; }); return O; }
const MAXS=40, ghiS=all=>{ store.set(SAVED,all); return JSON.stringify(savedList())===JSON.stringify(all); };
function saveAs(nm,de){ const s=S(), all=savedList(); if(de!=null) all.splice(de,1); if(all.length>=MAXS) return 'day';
  const rieng=DEF[cur].giuBan, B=o=>!rieng||o.bench===s.bench; all.unshift({n:nm,subj:cur,at:Date.now(),d:{bench:s.bench,items:s.items.filter(B),wires:s.wires.filter(B),x:rieng?xBan(cur,s.x,s.bench,true):s.x}}); if(!ghiS(all)) return 'loi'; s.x[tkey(s)]=nm; return true; }
function delSaved(i){ const all=savedList(); if(!all[+i]) return false; all.splice(+i,1); return ghiS(all); }
function renSaved(i,nm){ const all=savedList(); if(!all[+i]) return false; all[+i].n=nm; return ghiS(all); }
/* mở bài đã lưu thứ i (dựng trạng thái của môn trong bài); trả về bài, lớp trên gọi select(môn) để hiện */
function loadSaved(i){ const it=savedList()[+i]; if(!it) return null; const s=fresh(it.subj); Object.assign(s,JSON.parse(JSON.stringify(it.d))); known(it.subj,s);
  if(DEF[it.subj].giuBan){ if(cur!==it.subj) select(it.subj); const c=ST[it.subj], b=s.bench, K=o=>o.bench!==b, G=o=>o.bench===b; s.items=c.items.filter(K).concat(s.items.filter(G)); s.wires=c.wires.filter(K).concat(s.wires.filter(G)); s.x=Object.assign(xBan(it.subj,c.x,b,false),xBan(it.subj,s.x,b,true)); }
  ST[it.subj]=s; s.x['title_'+(DEF[it.subj].benches?s.bench:'')]=tenMoi(it.subj,it.n); run('init',s); return it; }
const title=()=>{ const s=S(); return s?s.x[tkey(s)]||null:null; };
/* ---- thư viện bài: mẫu lắp trên bàn + mô phỏng hoàn chỉnh (module mophong) ---- */
const SIMB={pend:'song',proj:'co',titr:'td',bal:'pu',mend:'dt',pop:'st',prob:'xs',pi:'xs'};
function allEntries(){ const d=DEF[cur], E=[]; (d.templates||[]).forEach((t,i)=>E.push({k:'tpl',i:i,n:t[0],g:t[2]||'',sub:'Lắp trên bàn'}));
  ((window.LAB&&window.LAB.SIMS)||[]).filter(x=>x.s===cur).forEach(x=>E.push({k:'sim',id:x.k,n:x.n,g:d.benches?(SIMB[x.k]||d.benches[0][0]):'__sim',sub:'Mô phỏng hoàn chỉnh',d:x.d}));
  return E; }
const libEntries=()=>allEntries().filter(keep);
/* bàn còn ít nhất một bài (vd. bàn Nguyên tử, phân tử đã chuyển hẳn sang Mô phỏng thì ẩn) */
function benchList(){ const d=DEF[cur]; if(!d.benches||!MPS||!MPS[cur]) return d.benches; const E=libEntries(), L=d.benches.filter(b=>E.some(e=>e.g===b[0])); return L.length?L:d.benches; }
/* ---- quá trình theo thời gian: tick của môn, Dừng / Tiếp tục ---- */
function tick(dt){ const s=S(); if(!s||(FAULT[cur]&&FAULT[cur].tick)) return 'skip'; if(HALT||isDone()) return 'halt'; return run('tick',s,dt)?'ran':'idle'; }
function halt(v){ HALT=!!v; if(HALT) note(I18N.t('Đã dừng: số liệu giữ nguyên tại thời điểm dừng. Bấm Tiếp tục để chạy tiếp.')); }
const subjects=()=>[['ly','Vật lý'],['hoa','Hóa học'],['sinh','Sinh học'],['toan','Toán']].filter(x=>DEF[x[0]]&&!(MPS&&MPS[x[0]]==='*'));
/* thêm thiết bị, nối dây khi dựng mẫu (không chạy mô hình, không ghi nhật kí) */
function addRaw(s,t,x,y,p){ const tp=DEF[s.subj].T[t]; const o={id:uid(),t:t,x:x,y:y,rot:0,bench:s.bench,p:Object.assign(JSON.parse(JSON.stringify(tp.p||{})),p||{}),c:tp.accepts?{}:undefined}; s.items.push(o); return o; }
function wireRaw(s,a,ka,b,kb){ s.wires.push({id:uid(),a:[a.id,ka],b:[b.id,kb],bench:s.bench}); }
return { LW:LW, LH:LH, on:on, reg:(k,d)=>{ DEF[k]=d; }, def:k=>DEF[k], get cur(){ return cur; }, S:S, get ST(){ return ST; }, T:T, tkey:tkey, title:title,
  mp:m=>{ MPS=m||null; }, isMP:isMP, keep:keep, yc:(k,m)=>{ YC[k]=Object.assign(YC[k]||{},m); }, ycOf:(k,t)=>(YC[k]||{})[t]||null,
  tenMoi:tenMoi, tenGoc:n=>TEN_GOC[n]||n, isDone:isDone, canFinish:canFinish, finKey:finKey, setDone:setDone, locked:locked, FL:FL, PRE:PRE, run:run, fault:fault,
  bbox:bbox, itemAt:itemAt, terms:terms, termAt:termAt, byId:byId, wirePts:wirePts, wireCol:wireCol, wireAt:wireAt,
  addItem:addItem, drop:drop, connect:connect, move:move, rotate:rotate, del:del, act:act, setProp:setProp, note:note, change:change, save:save,
  select:select, setBench:setBench, applyTpl:applyTpl, clearBench:clearBench, savedList:savedList, saveAs:saveAs, delSaved:delSaved, renSaved:renSaved, MAXS:MAXS, loadSaved:loadSaved,
  libEntries:libEntries, benchList:benchList, subjects:subjects, tick:tick, halt:halt, get halted(){ return HALT; }, addRaw:addRaw, wireRaw:wireRaw };
})();
window.LabCore=LabCore;
