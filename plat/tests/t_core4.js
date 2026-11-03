global.window=global; global.document={querySelector:()=>null,querySelectorAll:()=>[]};
require('../modules/tinhtoan/tpcore.js'); const T=window.TPCore;
['sqrt(12)+1/2','sqrt(12)/3','2sqrt(3)+sqrt(27)','sqrt(8)*3/4','(1+sqrt(5))/2'].forEach(s=>{ try{ const v=T.ev(T.parse(s),{}); console.log(s,T.MATH(T.mml(T.valAST(v))).replace(/<[^>]+>/g,' ').replace(/\s+/g,' '),T.toF(v)); }catch(e){ console.log(s,'ERR',e.message); } });
