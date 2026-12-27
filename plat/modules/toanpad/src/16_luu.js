/* ================= LƯU TRẠNG THÁI CÁC THẺ (phiên bản 132) =================
   Tính toán, Đồ thị, Trục số, Dãy số, Thống kê: tự lưu vào máy (localStorage 'toanpad.<thẻ>', trường v:1), mở lại ToánPad thì giữ nguyên bài đang làm.
   (Hình học, Hình không gian, Tài chính đã tự lưu ở tệp của thẻ.) Trạng thái đúng như lúc mới mở thì không lưu gì.
   Lúc mở thẻ: INIT gốc chạy trước (nội dung mẫu), ghi lại làm mốc cho nút "Đặt lại thẻ này", rồi mới nạp trạng thái đã lưu.
   Dữ liệu đọc lại được kiểm tra kiểu trước khi dùng; đọc lỗi thì giữ nội dung mẫu. */
const TPLUU=(function(){
  const V=1, KEY=t=>'toanpad.'+t, base={}, last={}, tm={};
  const arr=x=>Array.isArray(x)?x:[], str=(x,n)=>String(x==null?'':x).slice(0,n||400), fin=x=>typeof x==='number'&&isFinite(x);
  const ctl=ids=>{ const o={}; ids.forEach(i=>{ const e=$('#'+i); if(e) o[i]=e.type==='checkbox'?e.checked:e.value; }); return o; };
  const setCtl=(o,ids)=>{ if(o&&typeof o==='object') ids.forEach(i=>{ const e=$('#'+i); if(!e||o[i]===undefined) return; if(e.type==='checkbox') e.checked=!!o[i]; else { const old=e.value; e.value=str(o[i],20000); if(e.tagName==='SELECT'&&e.selectedIndex<0) e.value=old; } if(window.GX&&GX.mark) GX.mark(e); }); };
  const NLC=['nlPt','nlPtK','nlLoK','nlLo','nlHi','nlHiK','nlIq'], SQC=['sqWhat','sqAxes','sqNums','sqGrid','sqLabs','sqAuto','sqX0','sqX1','sqY0','sqY1','sqN0','sqN1','sqDig','sqSum','sqDf','sqQt'], STC=['st1Chart','st1Rel','st1HS','st1HW','st1Outl','st2LockX','st2LockY','prX'], STF=['stdForm','sttForm','stcForm'];
  const defCmds=()=>Object.keys(defs.f).filter(k=>!defs.f[k].auto&&defs.f[k].src).map(k=>[k,k+'('+defs.f[k].params.join(';')+'):='+defs.f[k].src]).concat(Object.keys(defs.v).filter(k=>defs.vsrc&&defs.vsrc[k]).map(k=>[k,k+':='+defs.vsrc[k]]));
  const setDeg=on=>{ if(angDeg!==on){ const b=$('[data-ang="'+(on?'deg':'rad')+'"]')||$$('[data-ang]').find(x=>(x.dataset.ang==='deg')===on); if(b) b.click(); } };
  const T={
    cas:{
      get:()=>({in:$('#casIn').value,deg:angDeg,log:casLog.slice(-30).map(x=>[x[0],x[1]]),defs:defCmds()}),
      set:s=>{ const log=arr(s.log).filter(Array.isArray).slice(-30), D=arr(s.defs).filter(Array.isArray), names=new Set(D.map(d=>d[0])); $('#hist').innerHTML=''; casLog.length=0;
        Object.keys(defs.f).forEach(k=>{ if(!defs.f[k].auto) delete defs.f[k]; }); Object.keys(defs.v).forEach(k=>{ delete defs.v[k]; });
        /* định nghĩa có lệnh gán không còn trong 30 lệnh gần nhất: lập lại trước */
        D.filter(d=>!log.some(l=>str(l[0]).replace(/\s|[,;]/g,'')===str(d[1]).replace(/\s|[,;]/g,''))).forEach(d=>runCmd(str(d[1],2000))); $('#hist').innerHTML=''; casLog.length=0;
        log.forEach(l=>{ setDeg(!!l[1]); runCmd(str(l[0],2000)); }); setDeg(!!s.deg);
        Object.keys(defs.f).forEach(k=>{ if(!defs.f[k].auto&&!names.has(k)) delete defs.f[k]; }); Object.keys(defs.v).forEach(k=>{ if(!names.has(k)) delete defs.v[k]; });
        $('#casIn').value=str(s.in,2000); renderDefs(); synHint(); }},
    graph:{
      get:()=>{ const v=pl&&pl.v, r=x=>+x.toPrecision(8), cv=$('#gCv'), P={}; Object.keys(gpar).forEach(k=>{ const p=gpar[k]; P[k]=[p.v,p.min,p.max,p.step]; });
        return {f:funcs.map(f=>({e:f.expr,c:f.ci,h:f.vis===false,w:f.want||null})),v:v?[r(v.x0),r(v.x1),r(v.y0),r(v.y1)]:null,sq:!!(v&&cv.clientWidth&&Math.abs((v.x1-v.x0)*cv.clientHeight/((v.y1-v.y0)*cv.clientWidth)-1)<0.01),g:Object.assign({},gset),p:P}; },
      set:s=>{ const F=arr(s.f).filter(f=>f&&typeof f.e==='string').slice(0,MAXF); Object.keys(gpar).forEach(k=>{ if(gpar[k].timer) clearInterval(gpar[k].timer); delete gpar[k]; }); gpSig='';
        Object.keys(s.p||{}).forEach(k=>{ const p=arr(s.p[k]); if(/^[A-Za-z]\w*$/.test(k)&&p.length===4&&p.every(fin)&&p[1]<p[2]&&p[3]>0) gpar[k]={v:p[0],min:p[1],max:p[2],step:p[3]}; });
        funcs.length=0; F.forEach(f=>funcs.push({expr:str(f.e,2000),ci:fin(f.c)&&f.c>=0&&f.c<8?f.c:undefined,vis:!f.h,want:f.w==='fn'||f.w==='ineq'?f.w:undefined})); an.fi=0;
        const g=s.g||{}; ['grid','axes','nums','pi','trace','spec'].forEach(k=>{ if(typeof g[k]==='boolean'){ gset[k]=g[k]; $('#gs_'+k).checked=g[k]; } }); if(g.ineq){ $('#gs_ineq').value=str(g.ineq); if($('#gs_ineq').selectedIndex>=0) gset.ineq=g.ineq; else $('#gs_ineq').value=gset.ineq; if(window.GX&&GX.mark) GX.mark($('#gs_ineq')); }
        if(pl){ pl.grid=gset.grid; pl.axes=gset.axes; pl.nums=gset.nums; pl.piX=gset.pi; } renderF(); redraw();
        const v=arr(s.v); if(pl&&v.length===4&&v.every(fin)&&v[0]<v[1]&&v[2]<v[3]){ pl.setView(v[0],v[1],v[2],v[3]); if(s.sq&&pl.square){ pl.square(); pl.setView(pl.v.x0,pl.v.x1,pl.v.y0,pl.v.y1); } } if(pl) pl.draw(); }},
    nl:{
      get:()=>({it:nl.items.map(i=>({kind:i.kind,src:i.src,expr:i.expr,fam:i.fam,moved:!!i.moved,color:i.color,pts:i.pts,ivs:i.ivs.map(v=>Object.assign({},v,{lo:isFinite(v.lo)?v.lo:null,hi:isFinite(v.hi)?v.hi:null}))})),n:nl.n,a:nl.a,b:nl.b,pi:nl.pi,snap:nl.snap,c:ctl(NLC)}),
      set:s=>{ nl.sel.clear(); nl.items=arr(s.it).filter(i=>i&&/^(pt|iv|iq)$/.test(i.kind)&&arr(i.pts).every(p=>p&&fin(p.x))&&(i.kind!=='pt'||arr(i.pts).length)).slice(0,60).map(i=>{ const o={kind:i.kind,moved:!!i.moved,color:COL.indexOf(i.color)>=0?i.color:COL[0],pts:arr(i.pts).map(p=>({x:p.x,open:!!p.open,t:p.t?str(p.t,40):null})),
          ivs:arr(i.ivs).filter(Boolean).map(v=>({lo:fin(v.lo)?v.lo:-Infinity,hi:fin(v.hi)?v.hi:Infinity,loC:!!v.loC,hiC:!!v.hiC,loT:v.loT?str(v.loT,40):null,hiT:v.hiT?str(v.hiT,40):null}))}; ['src','expr','fam'].forEach(k=>{ if(i[k]) o[k]=str(i[k],600); }); return o; });
        nl.n=fin(s.n)?s.n:nl.items.length; if(fin(s.a)&&fin(s.b)&&s.a<s.b){ nl.a=s.a; nl.b=s.b; } nl.pi=!!s.pi; nl.snap=!!s.snap; $('#nlScale').value=nl.pi?'pi':$('#nlScale').options[0].value; if(window.GX&&GX.mark) GX.mark($('#nlScale')); $('#nlSnap').checked=nl.snap; $('#nlA').value=vn(+nl.a.toPrecision(4)); $('#nlB').value=vn(+nl.b.toPrecision(4)); setCtl(s.c,NLC); nlErr(''); nlList(); nlDraw(); }},
    seq:{
      get:()=>({l:sq.list.map(q=>({nm:q.nm,t:q.t,e:q.e,i:q.i.slice(0,2),on:!!q.on,st:q.st})),c:ctl(SQC)}),
      set:s=>{ const L=arr(s.l).filter(q=>q&&SQN.indexOf(q.nm)>=0&&SQT.some(t=>t[0]===q.t)).slice(0,3).map(q=>({nm:q.nm,t:q.t,e:str(q.e),i:arr(q.i).map(x=>str(x,60)).concat(['1','1']).slice(0,2),on:q.on!==false,st:q.st==='plot'?'plot':'connect'})); if(L.length) sq.list=L; setCtl(s.c,SQC); sqCards(); seqCalc(); }},
    stat:{
      get:()=>({src:[stSrc.one,stSrc.two],m1:mode1,m2:mode2,r1:rows1,r2:rows2,s1:$('#st1').value,s2:$('#st2').value,reg:Array.from(regSel),c:ctl(STC),tab:(($$('#stTabs [data-sv]').find(b=>b.getAttribute('aria-selected')==='true')||{dataset:{}}).dataset.sv)||'one',
        f:STF.map(id=>{ const B=$('#'+id), o={}; B.querySelectorAll('[data-k]').forEach(e=>{ o[e.dataset.k]=e.value; }); return [B.querySelector('.stsel').value,o]; })}),
      set:s=>{ ['one','two'].forEach((k,i)=>stSource(k,str(arr(s.src)[i],60))); const R=(a,b)=>arr(a).filter(r=>Array.isArray(r)&&r.length===2).slice(0,2000).map(r=>r.map(x=>str(x,60))); setCtl(s.c,STC); regSel=new Set(arr(s.reg).filter(k=>REGS.some(r=>r[0]===k))); regBoxes();
        $('#st1').value=str(s.s1,40000); $('#st2').value=str(s.s2,40000); mode1='list'; mode2='list'; setMode1(s.m1==='list'?'list':'table'); setMode2(s.m2==='list'?'list':'table');
        if(mode1==='table'&&R(s.r1).length){ rows1=R(s.r1); editTable('#st1Tbl',['Giá trị','Tần số'],rows1,stat1); stat1(); } if(mode2==='table'&&R(s.r2).length){ rows2=R(s.r2); editTable('#st2Tbl',['x','y'],rows2,stat2); stat2(); }
        $('#st1Chart').dispatchEvent(new Event('change')); if(s.c&&s.c.st1HS){ setCtl(s.c,['st1HS','st1HW']); stat1(); }
        arr(s.f).forEach((q,i)=>{ const B=$('#'+STF[i]); if(!B||!Array.isArray(q)) return; const e=B.querySelector('.stsel'); if(!Array.from(e.options).some(o=>o.value===q[0])) return; e.value=q[0]; e.dispatchEvent(new Event('change')); if(window.GX&&GX.mark) GX.mark(e);
          B.querySelectorAll('[data-k]').forEach(x=>{ const v=(q[1]||{})[x.dataset.k]; if(v===undefined) return; const old=x.value; x.value=str(v,20000); if(x.tagName==='SELECT'&&x.selectedIndex<0) x.value=old; }); });
        if(/^(one|two|dist|test|ci)$/.test(s.tab)&&$('#stTabs [data-sv="'+s.tab+'"]')) stShow(s.tab); }}
  };
  const snap=t=>JSON.stringify(T[t].get());
  function save(t){ if(!inited[t]||!base[t]) return; let j; try{ j=snap(t); }catch(e){ return; } if(j===last[t]) return; last[t]=j;
    try{ if(j===base[t]) localStorage.removeItem(KEY(t)); else localStorage.setItem(KEY(t),'{"v":'+V+',"s":'+j+'}'); }catch(e){} }
  const later=t=>{ clearTimeout(tm[t]); tm[t]=setTimeout(()=>save(t),500); }, all=()=>Object.keys(T).forEach(save);
  function reset(t){ clearTimeout(tm[t]); try{ T[t].set(JSON.parse(base[t])); }catch(e){ console.error(e); } save(t); }
  Object.keys(T).forEach(t=>{ const f=INIT[t]; if(!f) return;
    INIT[t]=function(){ f(); try{ base[t]=snap(t); }catch(e){ return; } last[t]=base[t]; let d=null; try{ d=JSON.parse(localStorage.getItem(KEY(t))||'null'); }catch(e){}
      if(d&&d.v===V&&d.s) try{ T[t].set(d.s); last[t]=snap(t); }catch(e){ console.error(e); try{ T[t].set(JSON.parse(base[t])); }catch(_){} } };
    const p=$('#pane-'+t); ['input','change','click','keyup','pointerup','wheel'].forEach(ev=>p.addEventListener(ev,()=>later(t),{passive:true}));
    (t==='stat'?$$('#pane-stat .stv'):[p]).forEach(h=>{ const L=h.querySelector('.panel')||h, r=document.createElement('div'); r.className='row tpreset'; r.innerHTML='<button type="button" class="btn" title="Xóa nội dung đã lưu của thẻ này, trở về nội dung lúc mới mở">Đặt lại thẻ này</button>'; L.appendChild(r);
      const b=r.firstChild; let k=0; const off=()=>{ clearTimeout(k); k=0; b.textContent='Đặt lại thẻ này'; };
      b.addEventListener('click',()=>{ if(k){ off(); reset(t); return; } b.textContent='Bấm lần nữa để đặt lại'; k=setTimeout(off,4000); }); b.addEventListener('blur',off); }); });
  /* khung nổi (Hiển thị, Ví dụ, Cài đặt…) nằm ngoài thẻ: lưu cả khi bấm ở đó */
  ['change','click'].forEach(ev=>document.addEventListener(ev,()=>{ const p=$$('.pane').find(x=>!x.hidden), t=p&&p.id.slice(5); if(T[t]) later(t); }));
  addEventListener('pagehide',all); document.addEventListener('visibilitychange',()=>{ if(document.hidden) all(); });
  return {save:all,reset:reset};
})();
window.TPLUU=TPLUU;
