global.window=global; global.document={querySelector:()=>null,querySelectorAll:()=>[]};
require('../modules/tinhtoan/tpcore.js'); const T=window.TPCore;
const show=s=>{ try{ const v=T.ev(T.parse(s),{}); console.log(s,'=>',T.MATH(T.mml(T.valAST(v))).replace(/<[^>]+>/g,' ').replace(/\s+/g,' '),'|',T.toF(v)); }catch(e){ console.log(s,'ERR',e.message); } };
['1/3+1/4','sqrt(8)','sin(pi/6)','2^10','nCr(5,2)','ln(e^2)','3!','mean({1,2,3,4})'].forEach(show);
T.defs.v.A=T.ev(T.parse('5'),{}); show('A*2'); T.defs.v.Ans=T.ev(T.parse('7'),{}); show('Ans+1'); show('2Ans');
console.log(Object.keys(T).join(','), T.polyRoots);
const q=x=>T.ev(T.parse(String(x)),{});
console.log(JSON.stringify(T.polyRoots([q(6),q(-5),q(1)]),(k,v)=>typeof v==='bigint'?String(v):v));
show('rref([[1,1,3],[1,-1,1]])'); show('det([[1,2],[3,4]])'); show('linsolve'); 
