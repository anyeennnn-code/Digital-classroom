/* ===== NoteMath: bộ nạp mã =====
   Mã NoteMath viết theo từng tệp (core/*.js ở đây, phân hệ con ở modules/nm_<id>/). Mỗi tệp gọi
   NM.def('đường dẫn', function(__req, __exp){ … }) để khai báo; __req('core/ui') lấy phần một tệp khác mở ra.
   Mỗi phân hệ con là một module Phòng Học Số riêng (nm_notebook, nm_pen…), cuối tệp gọi NM.add('<id>').
   Phân hệ con nào lỗi (không gọi được NM.add) thì NoteMath báo "Khởi tạo lỗi" cho đúng phân hệ đó. */
window.NM=(function(){
  const defs={}, cache={}, added=[];
  function def(id,fn){ defs[id]=fn; delete cache[id]; }
  function req(id){
    if(cache[id]) return cache[id];
    if(!defs[id]) throw new Error('NoteMath: chưa có tệp "'+id+'" (phân hệ chứa nó chưa tải được).');
    const exp={}; cache[id]=exp; defs[id](req,exp); return exp; }
  function add(id){ if(added.indexOf(id)<0) added.push(id); }
  return { def:def, req:req, add:add, added:added, has:id=>!!defs[id] };
})();
