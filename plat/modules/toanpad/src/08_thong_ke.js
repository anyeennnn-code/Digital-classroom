/* ================= THỐNG KÊ ================= */
const num=t=>parseFloat(String(t).replace(',','.'));
const vn=v=>String(v).replace('.',',');
function median(s){ const n=s.length; return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):NaN; }
let mode1='table', mode2='table', rows1=[], rows2=[];
function parse1(){ return $('#st1').value.split(/[\s;]+/).filter(Boolean).map(num).filter(isFinite); }
function parse2(){ return $('#st2').value.split(/\n+/).map(l=>l.trim().split(/\s*;\s*|\s+/).map(num)).filter(p=>p.length>=2&&isFinite(p[0])&&isFinite(p[1])).map(p=>[p[0],p[1]]); }
function data1(){
  if(mode1==='list') return parse1();
  const xs=[]; rows1.forEach(r=>{ const x=num(r[0]), k=Math.round(num(r[1])); if(isFinite(x)&&k>0) for(let j=0;j<Math.min(k,5000);j++) xs.push(x); }); return xs;
}
function data2(){ return mode2==='list'?parse2():rows2.map(r=>[num(r[0]),num(r[1])]).filter(p=>isFinite(p[0])&&isFinite(p[1])); }
function editTable(sel,heads,rows,onchg){
  const t=$(sel);
  function draw(){
    t.innerHTML='<thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'<th></th></tr></thead><tbody>'+rows.map((r,i)=>'<tr>'+r.map((c,j)=>'<td><input type="text" inputmode="decimal" data-r="'+i+'" data-c="'+j+'" value="'+esc(c)+'" aria-label="'+heads[j]+', dòng '+(i+1)+'"></td>').join('')+'<td class="del"><button class="x" data-del="'+i+'" aria-label="Xóa dòng '+(i+1)+'">×</button></td></tr>').join('')+'</tbody>';
  }
  if(!t.dataset.bound){
    t.dataset.bound='1';
    t.addEventListener('input',e=>{ const d=e.target.dataset; if(d&&d.r!==undefined){ t._rows[+d.r][+d.c]=e.target.value; t._chg(); } });
    t.addEventListener('click',e=>{ const d=e.target.dataset; if(d&&d.del!==undefined){ t._rows.splice(+d.del,1); t._draw(); t._chg(); } });
  }
  t._rows=rows; t._chg=onchg; t._draw=draw; draw();
}
function setMode1(m){
  if(m==='table'){ const c=new Map(); parse1().sort((a,b)=>a-b).forEach(x=>c.set(x,(c.get(x)||0)+1)); rows1=Array.from(c).map(e=>[vn(e[0]),String(e[1])]); if(!rows1.length) rows1=[['','1']]; editTable('#st1Tbl',['Giá trị','Tần số'],rows1,stat1); }
  else if(mode1==='table') $('#st1').value=data1().map(vn).join(' ');
  mode1=m; $('#st1Box').hidden=m!=='table'; $('#st1').hidden=m!=='list';
  $$('[data-m1]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m1===m))); stat1();
}
function setMode2(m){
  if(m==='table'){ rows2=parse2().map(p=>[vn(p[0]),vn(p[1])]); if(!rows2.length) rows2=[['','']]; editTable('#st2Tbl',['x','y'],rows2,stat2); }
  else if(mode2==='table') $('#st2').value=data2().map(p=>vn(p[0])+'; '+vn(p[1])).join('\n');
  mode2=m; $('#st2Box').hidden=m!=='table'; $('#st2').hidden=m!=='list';
  $$('[data-m2]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m2===m))); stat2();
}
function stat1(){
  const xs=data1(), n=xs.length;
  if(!n){ $('#st1Out').innerHTML='<span class="hint">Chưa có số liệu.</span>'; $('#bars').innerHTML=''; $('#barlab').innerHTML=''; return; }
  const s=xs.slice().sort((a,b)=>a-b), mean=xs.reduce((a,b)=>a+b,0)/n, v=xs.reduce((a,b)=>a+(b-mean)*(b-mean),0)/n;
  const h=Math.floor(n/2), q1=median(s.slice(0,h)), q3=median(s.slice(n-h));
  const cnt=new Map(); s.forEach(x=>cnt.set(x,(cnt.get(x)||0)+1));
  const mx=Math.max.apply(null,Array.from(cnt.values())), mode=Array.from(cnt).filter(e=>e[1]===mx).map(e=>fmt(e[0],2)).join(' ; ');
  const items=[['Cỡ mẫu <i>n</i>',String(n)],['Số trung bình <i>x̄</i>',fmt(mean,3)],['Trung vị <i>M<sub>e</sub></i>',fmt(median(s),3)],['Mốt <i>M<sub>o</sub></i>',mode],['Phương sai <i>s</i>²',fmt(v,3)],['Độ lệch chuẩn <i>s</i>',fmt(Math.sqrt(v),3)],
    ['Giá trị nhỏ nhất',fmt(s[0],2)],['Giá trị lớn nhất',fmt(s[n-1],2)],['Tứ phân vị <i>Q</i><sub>1</sub>',fmt(q1,3)],['Tứ phân vị <i>Q</i><sub>3</sub>',fmt(q3,3)],['Khoảng biến thiên <i>R</i>',fmt(s[n-1]-s[0],2)],['Khoảng tứ phân vị <i>Δ<sub>Q</sub></i>',fmt(q3-q1,3)]];
  $('#st1Out').innerHTML=items.map(i=>'<div><span>'+i[0]+'</span><b>'+i[1]+'</b></div>').join('');
  let groups;
  if(cnt.size<=14) groups=Array.from(cnt).map(e=>[fmt(e[0],2),e[1]]);
  else{ const k=8,w=(s[n-1]-s[0])/k||1; groups=[]; for(let i=0;i<k;i++) groups.push([fmt(s[0]+i*w,1),0]); s.forEach(x=>{ groups[Math.min(k-1,Math.floor((x-s[0])/w))][1]++; }); }
  const gm=Math.max.apply(null,groups.map(g=>g[1]))||1;
  $('#bars').innerHTML=groups.map(g=>'<div class="bar" style="height:'+(g[1]/gm*100)+'%" title="'+g[0]+': '+g[1]+'"><i>'+g[1]+'</i></div>').join('');
  $('#barlab').innerHTML=groups.map(g=>'<span>'+g[0]+'</span>').join('');
}
let sB=null, sObj=[], reg=null;
function stat2(){
  const pts=data2();
  const n=pts.length, out=$('#st2Out'); reg=null;
  if(sB){ sObj.forEach(o=>{ try{ sB.removeObject(o); }catch(e){} }); sObj=[]; }
  if(n<2){ out.innerHTML='<span class="hint">Cần ít nhất hai cặp số liệu.</span>'; predict(); return; }
  const mx=pts.reduce((a,p)=>a+p[0],0)/n, my=pts.reduce((a,p)=>a+p[1],0)/n;
  let sxx=0,sxy=0,syy=0; pts.forEach(p=>{ sxx+=(p[0]-mx)*(p[0]-mx); sxy+=(p[0]-mx)*(p[1]-my); syy+=(p[1]-my)*(p[1]-my); });
  if(!sxx){ out.innerHTML='<span class="hint">Các giá trị x phải khác nhau.</span>'; predict(); return; }
  const a=sxy/sxx, b=my-a*mx, r=syy?sxy/Math.sqrt(sxx*syy):NaN; reg={a:a,b:b};
  out.innerHTML='<span>Đường hồi quy: <b><i>y</i> = '+fmt(a,4)+'<i>x</i> '+(b<0?'− '+fmt(-b,4):'+ '+fmt(b,4))+'</b></span><span>Hệ số tương quan <i>r</i> = <b>'+fmt(r,4)+'</b> ;  <i>r</i>² = '+fmt(r*r,4)+' ;  <i>n</i> = '+n+'</span>';
  if(sB){
    try{
      const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]), x0=Math.min.apply(null,X),x1=Math.max.apply(null,X),y0=Math.min.apply(null,Y),y1=Math.max.apply(null,Y);
      const dx=(x1-x0)*.25||1, dy=(y1-y0)*.25||1;
      sB.setBoundingBox([Math.min(x0-dx,-dx*.4),y1+dy,x1+dx,Math.min(y0-dy,-dy*.4)],false);
      sObj.push(sB.create('functiongraph',[x=>a*x+b],{strokeColor:COL[1],strokeWidth:2,highlight:false}));
      pts.forEach(p=>sObj.push(sB.create('point',p.slice(0,2),{fixed:true,size:3,color:COL[0],name:'',highlight:false})));
    }catch(e){ console.error(e); }
  }
  predict();
}
function predict(){ const x=parseFloat($('#prX').value); $('#prY').innerHTML=(reg&&isFinite(x))?'<i>y</i> ≈ '+fmt(reg.a*x+reg.b,3):''; }
$('#st1').addEventListener('input',stat1); $('#st2').addEventListener('input',stat2); $('#prX').addEventListener('input',predict);
$$('[data-m1]').forEach(b=>b.addEventListener('click',()=>setMode1(b.dataset.m1)));
$$('[data-m2]').forEach(b=>b.addEventListener('click',()=>setMode2(b.dataset.m2)));
$('#st1Add').addEventListener('click',()=>{ rows1.push(['','1']); $('#st1Tbl')._draw(); });
$('#st2Add').addEventListener('click',()=>{ rows2.push(['','']); $('#st2Tbl')._draw(); });
INIT.stat=function(){ try{ sB=board('sBoard',[-1,10,11,-1],{}); }catch(e){ console.error(e); } setMode1('table'); setMode2('table'); };

