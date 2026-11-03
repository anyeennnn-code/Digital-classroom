global.window=global; global.document={querySelector:()=>null,querySelectorAll:()=>[]};
require('../modules/tinhtoan/tpcore.js'); const T=window.TPCore;
const show=s=>{ try{ const v=T.ev(T.parse(s),{}); console.log(s,'=>',T.MATH(T.mml(T.valAST(v))).replace(/<[^>]+>/g,' ').replace(/\s+/g,' '),'|',T.toF(v)); }catch(e){ console.log(s,'ERR',e.message); } };
T.setDeg(true); ['sin(30)','asin(0.5)','arcsin(1/2)','root(27,3)','27^(1/3)','log(100)','log(2,8)','e^(2)','10^(3)','5!','nCr(5,2)','2^(-1)','sqrt(2)*sqrt(3)','1.5*10^(3)','-3^2','(-3)^2','3/4+0.25','det([[1,2],[3,4]])','pi','cos(60)','tan(45)'].forEach(show);
const f=T.compileF(T.parse('x^2+1'),['x']); console.log('f(2)=',f([2]));
