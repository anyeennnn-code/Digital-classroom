/* ===== BENCH – bàn thí nghiệm dùng chung cho 4 môn, STEM (phiên bản 109: ghép ba lớp) =====
   LabCore (lab_core.js): trạng thái, thiết bị, mô hình của môn, nhật kí, lưu – không chạm DOM.
   LabView (lab_view.js): vẽ canvas, kéo thả, nối dây.
   LabShell (lab_shell.js): khung trái / phải, thanh bước, nút, gắn bàn vào phân hệ.
   Object BENCH giữ nguyên API cũ để các môn (ly, hoa, sinh, toan, stem), flow.js, report.js… không phải sửa.
   Môn đăng ký: BENCH.reg(k, D) – xem chú thích đầu lab_core.js. */
const BENCH=(function(){
const C=LabCore, V=LabView, U=LabShell;
return {
  /* đăng ký, đọc môn */
  reg:C.reg, def:C.def, get cur(){ return C.cur; }, S:C.S, get ST(){ return C.ST; }, LW:C.LW, LH:C.LH, bbox:C.bbox, byId:id=>C.byId(id),
  /* Mô phỏng báo các mục đã chuyển; chế độ 'mp' (bàn trong Mô phỏng) đã bỏ từ phiên bản 109 */
  mp:C.mp, isMP:C.isMP, get mode(){ return 'tna'; },
  yc:(k,m)=>{ C.yc(k,m); if(k===C.cur) U.updTitle(); }, ycOf:C.ycOf, tenMoi:C.tenMoi,
  /* trạng thái, thao tác */
  addItem:C.addRaw, wire:C.wireRaw, note:C.note, change:C.change, save:()=>C.save(), jr:C.FL,
  done:s=>C.isDone(s), setDone:C.setDone, halted:()=>C.halted, setHalt:U.setHalt,
  /* vẽ */
  redraw:()=>V.draw(), wireGeom:V.wireGeom,
  /* khung */
  start:U.start, stop:U.stop, mount:U.mount, unmount:U.unmount, openMP:U.openTpl, openTpl:U.openTpl, loadTpl:U.loadTpl, refresh:U.refresh, gotoBench:U.gotoBench,
  library:()=>U.library(), setLeft:U.setLeft, setLeftTab:U.setLeft, enterSim:U.enterSim, exitSim:U.exitSim, simK:U.simK, hook:U.hook
};
})();
window.BENCH=BENCH;
