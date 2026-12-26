/* Khoảng chỉnh theo danh mục thiết bị (An Yênnn quyết định 25/12/2026, SPEC-GIAO-DIEN-MOI mục 6.5: M1, M2, M4). Chạy khi mở bài đã lưu và sau mỗi lần chỉnh:
   vật sắt, đồng chỉ 50 cm³ (lực kế 5 N); dây đun tối đa 75 W (oát kế); máy phát âm tần tối đa 1000 Hz. */
(function(){
const D=BENCH.def('ly');
D.fix=s=>s.items.forEach(o=>{ const p=o.p||{}; if(o.t==='arch'&&p.mat!=='al'&&p.V>50) p.V=50; if(o.t==='heater'&&p.P>75) p.P=75; if((o.t==='audio'||o.t==='oscope')&&p.f>1000) p.f=1000; });
})();
