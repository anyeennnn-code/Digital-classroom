/* Mở lõi tính toán của ToánPad (toanpad/src/01_loi_tinh_toan.js) ra ngoài thành window.TPCore cho Giả lập máy tính. Tệp này đóng hàm (function(){ mở ở đầu tệp lõi. */
window.TPCore={parse:parse,ev:ev,toF:toF,valAST:valAST,ML:ML,mml:mml,MATH:MATH,mlFloat:mlFloat,isQ:isQ,qnum:qnum,defs:defs,polyOf:polyOf,puni:puni,polyRoots:polyRoots,compileF:compileF,fmt:fmt,
  setDeg:function(v){ angDeg=!!v; }, getDeg:function(){ return angDeg; }, FNI:FNI, REG:typeof REG!=='undefined'?REG:null};
})();
