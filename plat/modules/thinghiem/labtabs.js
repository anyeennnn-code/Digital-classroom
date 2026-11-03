/* ===== Thí nghiệm ảo: bật, tắt vòng lặp khi mở hoặc rời phân hệ ===== */
ONSHOW['thi-nghiem']=()=>{ BENCH.unmount(); BENCH.start(); };
ONHIDE['thi-nghiem']=()=>{ BENCH.stop(); if(window.LAB) window.LAB.hide(); };
