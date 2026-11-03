global.window=global; global.document={querySelector:()=>null,querySelectorAll:()=>[]};
require('../modules/tinhtoan/tpcore.js'); const T=window.TPCore;
['abs(-3)','gcd(12,18)','lcm(4,6)','12/100','random()','rand()','floor(2.5)','round(2.567,2)'].forEach(s=>{ try{ console.log(s,T.toF(T.ev(T.parse(s),{}))); }catch(e){ console.log(s,'ERR',e.message); } });
