/* ================= DÃY SỐ ================= */
let qB=null, qObj=[];
function seqCalc(){
  const mode=$('#sqMode').value, err=$('#sqErr'); err.hidden=true;
  $('#sqLab').innerHTML=mode==='rec'?'<i>u</i><sub><i>n</i>+1</sub> =':'<i>u<sub>n</sub></i> =';
  $('#sqU1Row').hidden=mode!=='rec';
  $('#sqHint').textContent=mode==='rec'?'Trong công thức, viết u thay cho số hạng uₙ; có thể dùng thêm n. Ví dụ: 0.5u+1, u+2n.':'Viết công thức theo n. Ví dụ: 3n-1, n^2, 1/n, (-1)^n.';
  if(qB){ qObj.forEach(o=>{ try{ qB.removeObject(o); }catch(e){} }); qObj=[]; }
  let u=[];
  try{
    const e=$('#sqExpr').value.trim(); if(!e) throw new Error('Chưa nhập công thức');
    const sa=parse(e,{keep:['u','n']}), vars=Array.from(freeVars(sa));
    if(!vars.every(v=>v==='n'||(mode==='rec'&&v==='u'))) throw new Error(mode==='rec'?'Chỉ dùng u và n trong công thức':'Chỉ dùng biến n trong công thức');
    const f0=compileF(sa,['n','u']), f=(nn,uu)=>f0([nn,uu]), N=Math.max(2,Math.min(50,parseInt($('#sqN').value,10)||10));
    if(mode==='gen') for(let k=1;k<=N;k++) u.push(Number(f(k,0)));
    else{ const u1=val($('#sqU1').value); if(!isFinite(u1)) throw new Error('Chưa nhập u(1)'); u.push(u1); for(let k=1;k<N;k++) u.push(Number(f(k,u[k-1]))); }
  }catch(e){ err.textContent=/Chỉ dùng|Chưa nhập/.test(e.message)?e.message:'Không đọc được công thức.'; err.hidden=false; $('#sqTbl').innerHTML=''; $('#sqKind').innerHTML=''; return; }
  let S=0, h='<table><thead><tr><th><i>n</i></th><th><i>u<sub>n</sub></i></th><th><i>S<sub>n</sub></i></th><th><i>u<sub>n</sub></i> − <i>u</i><sub><i>n</i>−1</sub></th><th><i>u<sub>n</sub></i> : <i>u</i><sub><i>n</i>−1</sub></th></tr></thead><tbody>';
  const df=[], rt=[];
  u.forEach((v,i)=>{ S+=v; const d=i?v-u[i-1]:NaN, r=i&&u[i-1]!==0?v/u[i-1]:NaN; if(i){ df.push(d); rt.push(r); }
    h+='<tr><td>'+(i+1)+'</td><td>'+fmt(v,5)+'</td><td>'+fmt(S,5)+'</td><td>'+fmt(d,5)+'</td><td>'+fmt(r,5)+'</td></tr>'; });
  $('#sqTbl').innerHTML=h+'</tbody></table>';
  const same=a=>a.length&&a.every(x=>isFinite(x)&&Math.abs(x-a[0])<=1e-9*Math.max(1,Math.abs(a[0])));
  const L=[];
  if(!u.every(isFinite)) L.push('<span>Có số hạng không xác định, không nhận dạng được.</span>');
  else{
    if(same(df)) L.push('<span><b>Cấp số cộng</b> với công sai <i>d</i> = '+fmt(df[0],5)+'</span>');
    if(same(rt)) L.push('<span><b>Cấp số nhân</b> với công bội <i>q</i> = '+fmt(rt[0],5)+'</span>');
    if(!L.length) L.push('<span>Không phải cấp số cộng, cũng không phải cấp số nhân (xét trên '+u.length+' số hạng đầu).</span>');
    const inc=df.every(d=>d>0), dec=df.every(d=>d<0);
    L.push('<span>'+(inc?'Dãy tăng':dec?'Dãy giảm':'Dãy không đơn điệu')+' trên '+u.length+' số hạng đầu ;  <i>S</i><sub>'+u.length+'</sub> = '+fmt(S,5)+'</span>');
  }
  $('#sqKind').innerHTML=L.join('');
  if(qB){
    try{
      const fin=u.filter(isFinite), lo=Math.min(0,Math.min.apply(null,fin)), hi=Math.max(0,Math.max.apply(null,fin)), pad=(hi-lo)*0.15||1, N=u.length;
      qB.setBoundingBox([-N*0.08-0.5,hi+pad,N+1,lo-pad],false);
      u.forEach((v,i)=>{ if(isFinite(v)) qObj.push(qB.create('point',[i+1,v],{fixed:true,size:3,color:COL[0],name:'',highlight:false})); });
      for(let i=1;i<u.length;i++) if(isFinite(u[i])&&isFinite(u[i-1])) qObj.push(qB.create('segment',[[i,u[i-1]],[i+1,u[i]]],{strokeColor:COL[0],strokeWidth:1,dash:2,fixed:true,highlight:false}));
    }catch(e){ console.error(e); }
  }
}
[['Mẫu ClassPad','rec','0.5u+1','1'],['Cấp số cộng','gen','3n-1',''],['Cấp số nhân','rec','2u','3'],['uₙ = 1/n','gen','1/n',''],['Đan dấu','gen','(-1)^n*n','']].forEach(x=>{
  const b=document.createElement('button'); b.className='btn key'; b.textContent=x[0];
  b.addEventListener('click',()=>{ $('#sqMode').value=x[1]; $('#sqExpr').value=x[2]; if(x[3]) $('#sqU1').value=x[3]; seqCalc(); });
  $('#sqEx').appendChild(b);
});
['#sqMode','#sqExpr','#sqU1','#sqN'].forEach(s=>$(s).addEventListener('change',seqCalc));
$('#sqExpr').addEventListener('keydown',e=>{ if(e.key==='Enter') seqCalc(); });
INIT.seq=function(){ try{ qB=board('qBoard',[-1,5,11,-1],{}); }catch(e){ console.error(e); } seqCalc(); };

