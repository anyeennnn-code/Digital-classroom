/* Cấu trúc phân tử – chế độ Dựng (đợt 2, phiên bản 103). Đăng kí chế độ với ui.js qua PHANTU.addMode;
   trạng thái và bộ vẽ lấy từ đối số x của enter / leave (x.S, x.V, x.info(), x.persist(), x.emit()).
   Việc 1: thanh chế độ Xem · Dựng. Công cụ dựng (thêm nguyên tử, liên kết, xóa…) thêm ở các việc sau của docs/phan-tu/tasks/todo.md. */
(function(){
if(!window.PHANTU||!PHANTU.addMode) return;
const bar=()=>$('#ptBuildBar');
PHANTU.addMode('dung','Dựng',{
  enter(x){ const b=bar(); if(b) b.hidden=!b.children.length; },
  leave(x){ const b=bar(); if(b) b.hidden=true; }
});
})();
