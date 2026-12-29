/* ===== Thí nghiệm STEM: dự án có các bước, mô phỏng thiết kế, bảng đo và câu hỏi ===== */
(function(){
const P=[];
/* ---- Xuất Kế hoạch bài dạy ra tệp Word (.doc dạng HTML: Word mở, sửa và lưu lại thành .docx được) ---- */
function khDoc(pj,kh){ const H=store.get('stem.khbd.hdr',{}), e=esc, dots='……………………………', li=a=>a.map(x=>'<p class="b">- '+e(x)+'</p>').join('');
  const STEPN=['Giao nhiệm vụ học tập','Thực hiện nhiệm vụ','Báo cáo, thảo luận','Kết luận, nhận định'], HDN=['Xác định vấn đề/nhiệm vụ học tập/Mở đầu','Hình thành kiến thức mới/giải quyết vấn đề/thực thi nhiệm vụ đặt ra từ Hoạt động 1','Luyện tập','Vận dụng'];
  const extra=['','<p class="b"><i>Các bước thực hiện của dự án:</i></p>'+pj.steps.map((s,i)=>'<p class="b">Bước '+(i+1)+'. <b>'+e(s[0])+'</b>'+e(s[1])+'</p>').join('')+'<p class="b"><i>Mô phỏng thiết kế: BITEX EduHub – Thí nghiệm STEM – Dự án mẫu “'+e(pj.n)+'”.</i></p>',
    '<p class="b"><i>Bảng số liệu:</i></p><table class="g" border="1" cellspacing="0" cellpadding="4"><tr>'+pj.cols.map(c=>'<th>'+c+'</th>').join('')+'</tr>'+[0,1,2,3].map(()=>'<tr>'+pj.cols.map(()=>'<td>&nbsp;</td>').join('')+'</tr>').join('')+'</table><p class="b"><i>Câu hỏi đánh giá:</i></p>'+pj.qs.map((q,i)=>'<p class="b">Câu '+(i+1)+'. '+e(q)+'</p>').join(''),''];
  const body='<table class="h"><tr><td><b>Trường: '+e(H.truong||dots)+'</b><br><b>Tổ: '+e(H.to||dots)+'</b></td><td>Họ và tên giáo viên:<br>'+e(H.gv||dots)+'</td></tr></table>'
   +'<p class="c"><b>TÊN BÀI DẠY: '+e(pj.n.toUpperCase())+'</b></p><p class="c">Môn học/Hoạt động giáo dục: '+e(kh.mon)+'; lớp: '+e(kh.lop)+'</p><p class="c">Thời gian thực hiện: '+e(kh.tiet)+'</p>'
   +'<p><b>I. Mục tiêu</b></p><p class="b">'+e(String(pj.goal).replace(/<[^>]+>/g,''))+'</p><p><b>1. Về kiến thức:</b></p>'+li(kh.kt)+'<p><b>2. Về năng lực:</b></p><p class="b"><i>Năng lực chung:</i></p>'+li(kh.nlc)+'<p class="b"><i>Năng lực đặc thù:</i></p>'+li(kh.nld)+'<p><b>3. Về phẩm chất:</b></p>'+li(kh.pc)
   +'<p><b>II. Thiết bị dạy học và học liệu</b></p><p><b>1. Giáo viên:</b></p>'+li(kh.gv)+'<p><b>2. Học sinh (mỗi nhóm):</b></p>'+li(pj.mat.concat(kh.hs))
   +'<p><b>III. Tiến trình dạy học</b></p>'+kh.hd.map((h,i)=>'<p><b>'+(i+1)+'. Hoạt động '+(i+1)+': '+e(HDN[i])+'</b>'+(h.ten?' <i>('+e(h.ten)+')</i>':'')+'</p>'
     +'<p class="b"><b>a) Mục tiêu:</b> '+e(h.mt)+'</p><p class="b"><b>b) Nội dung:</b> '+e(h.nd)+'</p>'+extra[i]+'<p class="b"><b>c) Sản phẩm:</b> '+e(h.sp)+'</p><p class="b"><b>d) Tổ chức thực hiện:</b></p>'
     +'<table class="g" border="1" cellspacing="0" cellpadding="4">'+h.tc.map((x,j)=>'<tr><td style="width:32%"><b>Bước '+(j+1)+'. '+e(STEPN[j])+'</b></td><td>'+e(x)+'</td></tr>').join('')+'</table>').join('');
  const html='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>'+e(pj.n)+'</title>'
   +'<style>@page{size:21cm 29.7cm;margin:2cm 1.5cm 2cm 3cm}body{font-family:"Times New Roman",serif;font-size:13pt;line-height:1.3}p{margin:0 0 4pt}p.c{text-align:center}p.b{text-align:justify}table{border-collapse:collapse;width:100%}table.h td{vertical-align:top;width:50%;padding:2pt}table.g td,table.g th{border:1px solid #000;padding:3pt 5pt;vertical-align:top;font-size:12pt}</style></head><body>'+body+'</body></html>';
  const name='KHBD-'+String(pj.n).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.doc', blob=new Blob(['﻿'+html],{type:'application/msword'});
  cap('downloads').then(dl=>{ if(dl) return dl.save({filename:name,data:blob}).then(()=>toast(I18N.t('Đã tạo')+' '+name)).catch(er=>{ if(!er||er.code!=='declined') toast(I18N.t('Không lưu được tệp: ')+((er&&er.message)||er)); });
    const u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); toast(I18N.t('Đã tạo')+' '+name); }); }
/* ---- khung dùng chung cho một dự án ---- */
function frame(pj,root){
  const done=store.get('stem.done.'+pj.k,[]);
  const kh=(window.STEM_KHBD||{})[pj.k]||null, H=store.get('stem.khbd.hdr',{}), li=a=>'<ul class="khl">'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
  const STEPN=['Giao nhiệm vụ học tập','Thực hiện nhiệm vụ','Báo cáo, thảo luận','Kết luận, nhận định'], HDN=['Mở đầu','Hình thành kiến thức mới / Giải quyết vấn đề','Luyện tập','Vận dụng'];
  const steps='<h4>Các bước thực hiện</h4><ol class="steps">'+pj.steps.map((s,i)=>'<li><label><input type="checkbox" data-st="'+i+'"'+(done.indexOf(i)>=0?' checked':'')+'><span><b>'+esc(s[0])+'</b>'+esc(s[1])+'</span></label></li>').join('')+'</ol><div class="prog"><i id="'+pj.k+'Prog"></i></div><p class="hint" id="'+pj.k+'ProgT"></p>';
  const sim='<div class="khsim"><div class="row" style="justify-content:space-between"><h4>Mô phỏng thiết kế</h4><span class="tag warm">Chạy thử trước khi làm thật</span></div><div data-sim></div></div>';
  const tblH='<div class="row" style="justify-content:space-between"><h4>Bảng số liệu đo</h4><div class="row"><button class="btn sm" data-add>+ Thêm dòng</button><button class="btn sm" data-sample>Điền số liệu mẫu</button><button class="btn sm" data-clr>Xóa bảng</button></div></div>'
   +'<div class="grid2 wide"><div class="tbl"><table class="t edit"><thead><tr>'+pj.cols.map(c=>'<th>'+c+'</th>').join('')+'<th>Dự đoán</th><th></th></tr></thead><tbody data-tb></tbody></table><p class="hint" data-tbn></p></div><canvas class="chart" data-ch style="height:240px" aria-label="So sánh số đo với dự đoán"></canvas></div>';
  const qs='<h4>Câu hỏi đánh giá</h4><ol class="qs">'+pj.qs.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ol><label class="lab" for="'+pj.k+'Ref">Ghi chép của nhóm (lưu trên máy này)</label><textarea id="'+pj.k+'Ref" rows="3" placeholder="Kết quả đo khác dự đoán ở đâu, vì sao, lần sau nhóm sẽ thay đổi gì…"></textarea>';
  const extra=['','<div class="grid2 khwork"><div>'+steps+'</div>'+sim+'</div>',tblH+qs,''];
  const act=(h,i)=>'<section class="card khhd" data-hd="'+(i+1)+'"><h3>'+(i+1)+'. Hoạt động '+(i+1)+': '+esc(HDN[i])+(h.ten?' – '+esc(h.ten):'')+'</h3>'
   +'<dl class="khabc"><dt>a) Mục tiêu</dt><dd>'+esc(h.mt)+'</dd><dt>b) Nội dung</dt><dd>'+esc(h.nd)+'</dd><dt>c) Sản phẩm</dt><dd>'+esc(h.sp)+'</dd><dt>d) Tổ chức thực hiện</dt><dd><table class="t khtc"><tbody>'+h.tc.map((x,j)=>'<tr><th scope="row">'+esc(STEPN[j])+'</th><td>'+esc(x)+'</td></tr>').join('')+'</tbody></table></dd></dl>'
   +(extra[i]?'<div class="khembed">'+extra[i]+'</div>':'')+'</section>';
  root.innerHTML=kh?(
    '<div class="card khhead"><div class="khtop"><div><label>Trường: <input type="text" data-h="truong" value="'+esc(H.truong||'')+'" placeholder="…………"></label><label>Tổ: <input type="text" data-h="to" value="'+esc(H.to||'')+'" placeholder="…………"></label></div><div><label>Họ và tên giáo viên: <input type="text" data-h="gv" value="'+esc(H.gv||'')+'" placeholder="…………"></label></div></div>'
    +'<p class="khname">TÊN BÀI DẠY: '+esc(pj.n.toUpperCase())+'</p><p class="khsub">Môn học/Hoạt động giáo dục: '+esc(kh.mon)+'; lớp: '+esc(kh.lop)+'</p><p class="khsub">Thời gian thực hiện: '+esc(kh.tiet)+'</p>'
    +'<div class="row khbar"><div class="row">'+pj.tags.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div><button type="button" class="btn sm pri" data-khdoc>Tải KHBD (Word)</button></div><p class="hint">Trình bày theo Phụ lục IV – Khung kế hoạch bài dạy, Công văn 5512/BGDĐT-GDTrH. Phần mô phỏng, các bước và bảng số liệu dùng được ngay trong giờ học.</p></div>'
    +'<section class="card khsec"><h3>I. Mục tiêu</h3><p class="khgoal">'+pj.goal+'</p><h4>1. Về kiến thức</h4>'+li(kh.kt)+'<h4>2. Về năng lực</h4><p class="khsm">Năng lực chung</p>'+li(kh.nlc)+'<p class="khsm">Năng lực đặc thù</p>'+li(kh.nld)+'<h4>3. Về phẩm chất</h4>'+li(kh.pc)+'</section>'
    +'<section class="card khsec"><h3>II. Thiết bị dạy học và học liệu</h3><h4>1. Giáo viên</h4>'+li(kh.gv)+'<h4>2. Học sinh (mỗi nhóm)</h4>'+li(pj.mat.concat(kh.hs))+'</section>'
    +'<h3 class="khiii">III. Tiến trình dạy học</h3>'+kh.hd.map(act).join(''))
   :('<div class="card stemhead"><h2>'+esc(pj.n)+'</h2><p class="hint">'+esc(pj.meta)+'</p><p>'+pj.goal+'</p><h3>Vật liệu</h3><ul class="mat">'+pj.mat.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul></div><div class="card"><div class="grid2"><div>'+steps+'</div>'+sim+'</div></div><div class="card">'+tblH+'</div><div class="card">'+qs+'</div>');
  $$('[data-h]',root).forEach(inp=>inp.addEventListener('input',()=>{ const h=store.get('stem.khbd.hdr',{}); h[inp.dataset.h]=inp.value; store.set('stem.khbd.hdr',h); $$('#stemBody [data-h="'+inp.dataset.h+'"]').forEach(o=>{ if(o!==inp) o.value=inp.value; }); }));
  const kd=$('[data-khdoc]',root); if(kd) kd.addEventListener('click',()=>khDoc(pj,kh));
  const prog=()=>{ const n=$$('[data-st]:checked',root).length; $('#'+pj.k+'Prog',root).style.width=(n/pj.steps.length*100)+'%'; $('#'+pj.k+'ProgT',root).textContent='Đã xong '+n+'/'+pj.steps.length+' bước.'; };
  $$('[data-st]',root).forEach(b=>b.addEventListener('change',()=>{ store.set('stem.done.'+pj.k,$$('[data-st]:checked',root).map(x=>+x.dataset.st)); prog(); })); prog();
  const ref=$('#'+pj.k+'Ref',root); ref.value=store.get('stem.ref.'+pj.k,''); ref.addEventListener('input',()=>store.set('stem.ref.'+pj.k,ref.value));
  let rows=store.get('stem.rows.'+pj.k,[]);
  const save=()=>store.set('stem.rows.'+pj.k,rows);
  function table(){ const tb=$('[data-tb]',root); tb.innerHTML=rows.map((r,i)=>'<tr>'+pj.cols.map((c,j)=>'<td><input type="text" inputmode="decimal" class="cell" data-r="'+i+'" data-c="'+j+'" value="'+esc(r[j]==null?'':String(r[j]).replace('.',','))+'" aria-label="'+esc(c.replace(/<[^>]+>/g,''))+', dòng '+(i+1)+'"></td>').join('')+'<td class="pred">'+vn(pj.predict(r.map(numIn)),pj.pd||1)+'</td><td><button class="btn sm" data-del="'+i+'" aria-label="Xóa dòng '+(i+1)+'">×</button></td></tr>').join('')||'<tr><td colspan="'+(pj.cols.length+2)+'" class="hint">Chưa có số liệu. Bấm Thêm dòng sau mỗi lần đo, hoặc Điền số liệu mẫu để xem cách bảng hoạt động.</td></tr>';
    $('[data-tbn]',root).textContent=pj.note(rows.map(r=>r.map(numIn))); pj.chart($('[data-ch]',root),rows.map(r=>r.map(numIn))); }
  root.addEventListener('change',e=>{ const c=e.target.closest('.cell'); if(!c) return; rows[+c.dataset.r][+c.dataset.c]=c.value; save(); table(); });
  root.addEventListener('click',e=>{ const d=e.target.closest('[data-del]'); if(d){ rows.splice(+d.dataset.del,1); save(); table(); return; }
    if(e.target.closest('[data-add]')){ rows.push(pj.newRow()); save(); table(); const ins=$$('[data-tb] input',root); if(ins.length) ins[ins.length-pj.cols.length].focus(); }
    if(e.target.closest('[data-sample]')){ rows=pj.sample.map(r=>r.slice()); save(); table(); toast('Đã điền số liệu mẫu để minh họa. Thay bằng số đo của nhóm khi làm thật.'); }
    if(e.target.closest('[data-clr]')){ rows=[]; save(); table(); } });
  pj.build($('[data-sim]',root),()=>table()); table();
}

/* ---- Dự án 1: hộp giấy ---- */
P.push({k:'box',n:'Hộp giấy không nắp có thể tích lớn nhất',meta:'Toán 12 · Ứng dụng đạo hàm · 2 tiết',tags:['Toán','Công nghệ'],
 goal:'Từ một tấm bìa hình chữ nhật, cắt bỏ bốn hình vuông bằng nhau ở bốn góc rồi gấp thành hộp không nắp. Tìm cạnh hình vuông cắt bỏ để hộp chứa được nhiều nhất, rồi kiểm chứng bằng cách đong gạo.',
 steps:[['Đo tấm bìa. ','Ghi chiều dài a và chiều rộng b (cm).'],['Lập hàm thể tích. ','V(x) = x(a − 2x)(b − 2x) với 0 < x < b/2.'],['Tìm x tối ưu. ','Giải V′(x) = 0, chọn nghiệm thuộc khoảng xác định; đối chiếu với mô phỏng.'],['Làm 3 – 4 hộp. ','Mỗi hộp một giá trị x, trong đó có x tối ưu.'],['Đong thể tích. ','Đổ đầy gạo rồi đong bằng cốc chia vạch, ghi vào bảng.'],['So sánh, kết luận. ','Hộp nào chứa nhiều nhất? Sai lệch do đâu?']],
 mat:['Bìa cứng A3 (42 × 29,7 cm) hoặc bìa carton','Thước kẻ, bút chì, kéo, băng dính','Gạo và cốc đong có vạch chia (mL)'],
 cols:['x (cm)','V đo (cm³)'],pd:0,sample:[['2','1880'],['4','2960'],['5,6','3150'],['7','2880'],['9','2450']],newRow:()=>['',''],
 qs:['Vì sao x phải nhỏ hơn b/2?','Khi a = b (tấm bìa vuông cạnh a), x tối ưu bằng bao nhiêu phần a?','Nếu hộp có nắp thì bài toán thay đổi thế nào?'],
 S:{a:42,b:29.7,x:5},
 V(x){ const s=this.S; return x*(s.a-2*x)*(s.b-2*x); }, xopt(){ const a=this.S.a, b=this.S.b; return ((a+b)-Math.sqrt(a*a-a*b+b*b))/6; },
 predict(r){ return isFinite(r[0])?this.V(r[0]):NaN; },
 note(rows){ const ok=rows.filter(r=>isFinite(r[0])&&isFinite(r[1])); if(!ok.length) return 'Cột Dự đoán tính theo V(x) với kích thước bìa đang đặt trong mô phỏng.'; const best=ok.reduce((m,r)=>r[1]>m[1]?r:m); return 'Hộp đo được nhiều nhất: x = '+vn(best[0],1)+' cm, '+vn(best[1],0)+' cm³. Lý thuyết: x ≈ '+vn(this.xopt(),2)+' cm cho V lớn nhất ≈ '+vn(this.V(this.xopt()),0)+' cm³.'; },
 chart(cv,rows){ const s=this.S, m=s.b/2, pts=[]; for(let i=0;i<=120;i++){ const x=m*i/120; pts.push([x,this.V(x)]); } drawChart(cv,{x0:0,x1:m,y0:0,series:[{pts:pts,color:css('--c1')},{pts:rows.filter(r=>isFinite(r[0])&&isFinite(r[1])).map(r=>[r[0],r[1]]),type:'dot',color:css('--c2'),r:5}],xlab:'x (cm)',ylab:'V (cm³)',legend:[['V(x) lý thuyết',css('--c1')],['Số đo',css('--c2')]]}); },
 build(el,refresh){ const pj=this, S=this.S;
  el.innerHTML='<div class="ctl"><label for="bxA">Chiều dài a</label><input type="range" id="bxA" min="20" max="60" step="0.1" value="42"><output id="bxAo"></output><label for="bxB">Chiều rộng b</label><input type="range" id="bxB" min="15" max="45" step="0.1" value="29.7"><output id="bxBo"></output><label for="bxX">Cạnh cắt x</label><input type="range" id="bxX" min="0.2" max="14" step="0.1" value="5"><output id="bxXo"></output></div>'
   +'<canvas class="stage" id="bxCv" style="height:230px" aria-label="Tấm bìa và hộp sau khi gấp"></canvas><div class="kv"><div><span>Thể tích V(x)</span><b id="bxV"></b></div><div><span>x tối ưu (V′ = 0)</span><b id="bxO"></b></div><div><span>V lớn nhất</span><b id="bxM"></b></div></div>'
   +'<div class="row"><button class="btn sm" id="bxOpt">Đặt x tối ưu</button>'+(window.PHS_FLAGS&&PHS_FLAGS.stem_toanpad===false?'':'<button class="btn sm" id="bxTP">Khảo sát V(x) trong ToánPad</button>')+'</div>';   /* cờ stem_toanpad (phiên bản 111) */
  const upd=()=>{ S.a=+$('#bxA',el).value; S.b=+$('#bxB',el).value; if(S.b>S.a){ S.b=S.a; $('#bxB',el).value=S.a; } const xm=S.b/2-0.1; $('#bxX',el).max=xm; S.x=Math.min(+$('#bxX',el).value,xm);
    $('#bxAo',el).textContent=vn(S.a,1)+' cm'; $('#bxBo',el).textContent=vn(S.b,1)+' cm'; $('#bxXo',el).textContent=vn(S.x,1)+' cm'; $('#bxV',el).textContent=vn(pj.V(S.x),0)+' cm³'; $('#bxO',el).textContent=vn(pj.xopt(),2)+' cm'; $('#bxM',el).textContent=vn(pj.V(pj.xopt()),0)+' cm³'; draw(); refresh(); };
  function draw(){ const f=fitCanvas($('#bxCv',el),230), c=f.c, W=f.W, H=f.H; c.clearRect(0,0,W,H); const half=W/2-12, sc=Math.min((half-20)/S.a,(H-30)/S.b), ox=14, oy=(H-S.b*sc)/2, x=S.x*sc;
    c.fillStyle=css('--accent-soft'); c.fillRect(ox,oy,S.a*sc,S.b*sc); c.strokeStyle=css('--accent'); c.lineWidth=1.5; c.strokeRect(ox,oy,S.a*sc,S.b*sc);
    c.fillStyle=css('--bg'); [[0,0],[S.a*sc-x,0],[0,S.b*sc-x],[S.a*sc-x,S.b*sc-x]].forEach(q=>{ c.fillRect(ox+q[0],oy+q[1],x,x); c.setLineDash([4,3]); c.strokeStyle=css('--bad'); c.strokeRect(ox+q[0],oy+q[1],x,x); c.setLineDash([]); });
    c.strokeStyle=css('--accent'); c.setLineDash([3,3]); c.strokeRect(ox+x,oy+x,S.a*sc-2*x,S.b*sc-2*x); c.setLineDash([]);
    c.fillStyle=css('--muted'); c.font='12px '+css('--f-body'); c.fillText('x',ox+x/2-3,oy+x/2+4);
    const L=S.a-2*S.x, Wd=S.b-2*S.x, Hh=S.x, k=Math.min((half-20)/(L*0.87+Wd*0.87),(H-30)/(Hh+(L+Wd)*0.5)), bx=W/2+18+Wd*0.87*k, by=H-14;
    const P3=(u,v,w)=>[bx+(u-v)*0.87*k,by-(u+v)*0.5*k-w*k];
    const face=(pts,fill)=>{ c.beginPath(); pts.forEach((p,i)=>{ const q=P3(p[0],p[1],p[2]); if(i) c.lineTo(q[0],q[1]); else c.moveTo(q[0],q[1]); }); c.closePath(); c.fillStyle=fill; c.fill(); c.strokeStyle=css('--accent'); c.lineWidth=1.3; c.stroke(); };
    face([[0,Wd,0],[L,Wd,0],[L,Wd,Hh],[0,Wd,Hh]],css('--panel')); face([[L,0,0],[L,Wd,0],[L,Wd,Hh],[L,0,Hh]],css('--panel'));
    face([[0,0,0],[L,0,0],[L,0,Hh],[0,0,Hh]],css('--accent-soft')); face([[0,0,0],[0,Wd,0],[0,Wd,Hh],[0,0,Hh]],css('--accent-soft'));
    c.fillStyle=css('--muted'); c.fillText(vn(L,1)+' × '+vn(Wd,1)+' × '+vn(Hh,1)+' cm',W/2+20,16); }
  ['bxA','bxB','bxX'].forEach(id=>$('#'+id,el).addEventListener('input',upd));
  $('#bxOpt',el).addEventListener('click',()=>{ $('#bxX',el).value=pj.xopt().toFixed(1); upd(); });
  if($('#bxTP',el)) $('#bxTP',el).addEventListener('click',()=>toToanPad({toanpad:'graph',expr:'x*('+S.a+'-2x)*('+S.b+'-2x) | 0<x<'+(S.b/2)}));
  upd(); this.redraw=draw; }});

/* ---- Dự án 2: tên lửa nước ---- */
P.push({k:'rocket',n:'Tên lửa nước',meta:'Vật lý 10 · Động lượng, chuyển động ném · 3 tiết',tags:['Vật lý','Kĩ thuật'],
 goal:'Chế tạo tên lửa từ chai nhựa 1,5 L, bơm khí nén để phóng. Tìm lượng nước và góc phóng cho tầm xa lớn nhất; so sánh tầm xa đo được với dự đoán của mô hình.',
 steps:[['Chế tạo thân. ','Gắn mũi, cánh ổn định vào chai; kiểm tra chai không nứt.'],['Làm bệ phóng. ','Nút cao su có van xe đạp, bệ đặt được góc 30° – 60°.'],['Chạy mô phỏng. ','Chọn áp suất an toàn, tìm lượng nước cho tầm xa lớn nhất.'],['Phóng thử. ','Phóng ở sân rộng, mỗi cấu hình 3 lần, đo tầm xa bằng thước dây.'],['Ghi và so sánh. ','Nhập số đo, so với dự đoán.'],['Cải tiến. ','Đổi lượng nước hoặc cánh, phóng lại.']],
 mat:['Chai nhựa có ga 1,5 L, bìa nhựa làm cánh, băng dính','Nút cao su, van xe đạp, bơm có đồng hồ áp suất','Thước dây 50 m, kính bảo hộ'],
 cols:['Áp suất (bar)','Nước (%)','Góc (°)','Tầm xa đo (m)'],pd:1,sample:[['3','20','45','21,5'],['3','33','45','26,0'],['3','50','45','24,1'],['4','33','45','33,8'],['4','33','60','29,0']],newRow:()=>['3','33','45',''],
 qs:['Vì sao chai rỗng (không nước) bay rất yếu dù bơm cùng áp suất?','Lực cản không khí làm tầm xa thực tế lớn hơn hay nhỏ hơn dự đoán?','Tên lửa chuyển động nhờ định luật nào?'],
 S:{p:3,w:33,a:45},
 model(p,w,a){ const V=1.5e-3, Pabs=(p+1)*1e5, Va=(1-w/100)*V, W=Pabs*Va*Math.log(V/Va)-1e5*(V-Va), m=0.1+w/100*V*1000*0.3, v=Math.sqrt(Math.max(0,2*0.3*W/m)), r=a*Math.PI/180; return {v:v,L:v*v*Math.sin(2*r)/9.8,H:Math.pow(v*Math.sin(r),2)/19.6}; },
 predict(r){ return [0,1,2].every(i=>isFinite(r[i]))?this.model(r[0],r[1],r[2]).L:NaN; },
 note(rows){ const ok=rows.filter(r=>r.every(isFinite)); if(!ok.length) return 'Dự đoán dùng mô hình đơn giản hóa: khí giãn nở đẳng nhiệt, hiệu suất 30 %, bỏ qua lực cản không khí.'; const e=ok.map(r=>(r[3]-this.predict(r))/this.predict(r)*100), me=e.reduce((a,b)=>a+b,0)/e.length; return 'Trung bình, số đo '+(me<0?'thấp':'cao')+' hơn dự đoán '+vn(Math.abs(me),0)+' %. Mô hình bỏ qua lực cản không khí và rò khí.'; },
 chart(cv,rows){ const ok=rows.filter(r=>r.every(isFinite)), mx=Math.max(10,...ok.map(r=>Math.max(r[3],this.predict(r))))*1.1;
   drawChart(cv,{x0:0,x1:mx,y0:0,y1:mx,series:[{pts:[[0,0],[mx,mx]],color:css('--line'),w:1.5,dash:true},{pts:ok.map(r=>[this.predict(r),r[3]]),type:'dot',color:css('--c2'),r:5}],xlab:'dự đoán (m)',ylab:'đo được (m)'}); },
 build(el,refresh){ const pj=this, S=this.S;
  el.innerHTML='<div class="ctl"><label for="rkP">Áp suất bơm</label><input type="range" id="rkP" min="1" max="6" step="0.5" value="3"><output id="rkPo"></output><label for="rkW">Lượng nước</label><input type="range" id="rkW" min="0" max="90" step="1" value="33"><output id="rkWo"></output><label for="rkA">Góc phóng</label><input type="range" id="rkA" min="20" max="75" step="1" value="45"><output id="rkAo"></output></div>'
   +'<canvas class="stage" id="rkCv" style="height:190px" aria-label="Quỹ đạo tên lửa"></canvas><div class="kv"><div><span>Vận tốc rời bệ</span><b id="rkV"></b></div><div><span>Tầm xa dự đoán</span><b id="rkL"></b></div><div><span>Lượng nước tốt nhất</span><b id="rkB"></b></div></div><canvas class="chart" id="rkCh" style="height:150px" aria-label="Tầm xa theo lượng nước"></canvas><p class="hint">Chỉ bơm tới áp suất ghi trên bình (chai có ga thường chịu được khoảng 6 bar). Luôn đeo kính và đứng sau bệ phóng.</p>';
  const upd=()=>{ S.p=+$('#rkP',el).value; S.w=+$('#rkW',el).value; S.a=+$('#rkA',el).value; $('#rkPo',el).textContent=vn(S.p,1)+' bar'; $('#rkWo',el).textContent=S.w+' %'; $('#rkAo',el).textContent=S.a+'°';
    const m=pj.model(S.p,S.w,S.a); $('#rkV',el).textContent=vn(m.v,1)+' m/s'; $('#rkL',el).textContent=vn(m.L,1)+' m';
    const curve=[]; let best=[0,0]; for(let w=0;w<=90;w++){ const L=pj.model(S.p,w,S.a).L; curve.push([w,L]); if(L>best[1]) best=[w,L]; } $('#rkB',el).textContent='≈ '+best[0]+' %';
    drawChart($('#rkCh',el),{x0:0,x1:90,y0:0,series:[{pts:curve,color:css('--c1')}],marks:[{x:S.w,y:m.L,color:css('--c2')}],vlines:[{x:best[0],t:'tốt nhất'}],xlab:'nước (%)',ylab:'tầm xa (m)'});
    const f=fitCanvas($('#rkCv',el),190), c=f.c, W=f.W, H=f.H; c.clearRect(0,0,W,H); const Lmax=Math.max(10,pj.model(6,best[0],45).L), sc=(W-30)/Lmax, r=S.a*Math.PI/180, X=x=>16+x*sc, Y=y=>H-20-y*sc;
    c.fillStyle=css('--good'); c.globalAlpha=.22; c.fillRect(0,H-20,W,20); c.globalAlpha=1; c.strokeStyle=css('--c2'); c.lineWidth=2; c.beginPath(); for(let i=0;i<=80;i++){ const x=m.L*i/80, y=x*Math.tan(r)-9.8*x*x/(2*m.v*m.v*Math.cos(r)**2); if(i) c.lineTo(X(x),Y(y)); else c.moveTo(X(x),Y(y)); } c.stroke();
    c.fillStyle=css('--muted'); c.font='11.5px '+css('--f-body'); for(let x=0;x<=Lmax;x+=10){ c.fillText(x+' m',X(x)-8,H-5); }
    c.save(); c.translate(X(0),Y(0)); c.rotate(-r); c.fillStyle=css('--accent'); c.fillRect(0,-6,26,12); c.beginPath(); c.moveTo(26,-6); c.lineTo(34,0); c.lineTo(26,6); c.fill(); c.restore(); refresh(); };
  ['rkP','rkW','rkA'].forEach(id=>$('#'+id,el).addEventListener('input',upd)); upd(); this.redraw=upd; }});

/* ---- Dự án 3: pin trái cây ---- */
P.push({k:'fruit',n:'Pin trái cây thắp sáng đèn LED',meta:'Hóa học 12 · Pin điện hóa; Vật lý 11 · Nguồn điện · 2 tiết',tags:['Hóa học','Vật lý'],
 goal:'Ghép các quả chanh (hoặc cam, khoai tây) cắm điện cực kẽm và đồng thành bộ nguồn. Tìm số quả và cách ghép nối tiếp, song song để đèn LED đỏ sáng rõ.',
 steps:[['Chuẩn bị điện cực. ','Đinh mạ kẽm và đồng xu (hoặc dây đồng), lau sạch.'],['Đo một quả. ','Cắm hai điện cực cách nhau 2 – 3 cm, đo hiệu điện thế bằng đồng hồ vạn năng.'],['Ghép nối tiếp. ','Nối kẽm quả này với đồng quả kia, đo U với 2, 3, 4 quả.'],['Thử LED. ','Nối LED đúng cực (chân dài vào cực đồng). Ghi nhận đèn sáng hay không.'],['Ghép song song. ','Ghép thêm dãy song song nếu LED còn mờ.'],['Giải thích. ','Viết các nửa phản ứng ở hai điện cực.']],
 mat:['4 – 6 quả chanh, đinh mạ kẽm, đồng xu hoặc dây đồng','Dây điện có kẹp cá sấu, đèn LED đỏ','Đồng hồ vạn năng'],
 cols:['Số quả nối tiếp','U đo (V)'],pd:2,sample:[['1','0,92'],['2','1,81'],['3','2,70'],['4','3,55']],newRow:()=>['',''],
 qs:['Điện cực nào là cực âm? Vì sao?','Vì sao 3 quả nối tiếp đủ hiệu điện thế mà LED vẫn mờ?','Ghép song song giúp gì cho dòng điện?'],
 F:{chanh:['Chanh',0.95,1500],cam:['Cam',0.9,2500],khoai:['Khoai tây',0.8,4000]}, E:{zncu:['Kẽm – Đồng',1],fecu:['Sắt – Đồng',0.55],znfe:['Kẽm – Sắt',0.45]},
 S:{f:'chanh',e:'zncu',n:3,m:1},
 calc(){ const S=this.S, f=this.F[S.f], E=f[1]*this.E[S.e][1], Et=E*S.n, rt=f[2]*S.n/S.m, I=Math.max(0,(Et-1.8)/rt); return {E:E,Et:Et,rt:rt,I:I,b:Math.min(1,I/0.002)}; },
 predict(r){ const S=this.S, E=this.F[S.f][1]*this.E[S.e][1]; return isFinite(r[0])?E*r[0]:NaN; },
 note(rows){ return 'Cột Dự đoán = số quả × suất điện động một quả ('+vn(this.F[this.S.f][1]*this.E[this.S.e][1],2)+' V với lựa chọn hiện tại).'; },
 chart(cv,rows){ const ok=rows.filter(r=>r.every(isFinite)), E=this.F[this.S.f][1]*this.E[this.S.e][1]; drawChart(cv,{x0:0,x1:6.5,y0:0,y1:Math.max(6*E,...ok.map(r=>r[1]))*1.1,xstep:1,series:[{pts:[[0,0],[6.5,6.5*E]],color:css('--c1'),dash:true,w:1.5},{pts:[[0,1.8],[6.5,1.8]],color:css('--c5'),w:1},{pts:ok,type:'dot',color:css('--c2'),r:5}],xlab:'số quả',ylab:'U (V)',legend:[['Dự đoán',css('--c1')],['Ngưỡng LED đỏ 1,8 V',css('--c5')]]}); },
 build(el,refresh){ const pj=this, S=this.S;
  el.innerHTML='<div class="row"><label class="lab" for="fuF">Loại quả</label><select id="fuF">'+Object.keys(pj.F).map(k=>'<option value="'+k+'">'+pj.F[k][0]+'</option>').join('')+'</select><label class="lab" for="fuE">Điện cực</label><select id="fuE">'+Object.keys(pj.E).map(k=>'<option value="'+k+'">'+pj.E[k][0]+'</option>').join('')+'</select></div>'
   +'<div class="ctl"><label for="fuN">Nối tiếp</label><input type="range" id="fuN" min="1" max="6" step="1" value="3"><output id="fuNo"></output><label for="fuM">Song song</label><input type="range" id="fuM" min="1" max="3" step="1" value="1"><output id="fuMo"></output></div>'
   +'<canvas class="stage" id="fuCv" style="height:200px" aria-label="Mạch pin trái cây"></canvas><div class="kv"><div><span>Suất điện động bộ nguồn</span><b id="fuU"></b></div><div><span>Điện trở trong</span><b id="fuR"></b></div><div><span>Dòng qua LED</span><b id="fuI"></b></div><div><span>Đèn LED</span><b id="fuL"></b></div></div>';
  const upd=()=>{ S.f=$('#fuF',el).value; S.e=$('#fuE',el).value; S.n=+$('#fuN',el).value; S.m=+$('#fuM',el).value; $('#fuNo',el).textContent=S.n+' quả'; $('#fuMo',el).textContent=S.m+' dãy'; const r=pj.calc();
    $('#fuU',el).textContent=vn(r.Et,2)+' V'; $('#fuR',el).textContent=vn(r.rt/1000,2)+' kΩ'; $('#fuI',el).textContent=vn(r.I*1000,2)+' mA'; $('#fuL',el).textContent=r.I<=0?'tắt':r.b<0.25?'sáng rất mờ':r.b<0.6?'sáng mờ':'sáng rõ';
    const f=fitCanvas($('#fuCv',el),200), c=f.c, W=f.W, H=f.H; c.clearRect(0,0,W,H); const col={chanh:'#E8D23A',cam:'#EE9A2C',khoai:'#B8875A'}[S.f], cw=Math.min(58,(W-120)/S.n), rh=Math.min(54,(H-40)/S.m);
    c.lineWidth=2; for(let j=0;j<S.m;j++) for(let i=0;i<S.n;i++){ const x=20+i*cw+cw/2, y=24+j*rh+rh/2; c.fillStyle=col; c.beginPath(); c.ellipse(x,y,cw*0.38,rh*0.34,0,0,7); c.fill(); c.strokeStyle='rgba(0,0,0,.25)'; c.stroke();
      c.fillStyle='#9AA3AD'; c.fillRect(x-cw*0.2,y-rh*0.42,3,rh*0.2); c.fillStyle='#C27A3A'; c.fillRect(x+cw*0.15,y-rh*0.42,3,rh*0.2); if(i<S.n-1){ c.strokeStyle=css('--ink'); c.lineWidth=1.3; c.beginPath(); c.moveTo(x+cw*0.16,y-rh*0.42); c.quadraticCurveTo(x+cw*0.5,y-rh*0.62,x+cw*0.8,y-rh*0.42); c.stroke(); } }
    const lx=W-60, ly=H/2; c.strokeStyle=css('--ink'); c.lineWidth=1.5; c.beginPath(); c.moveTo(20+cw*0.3,24); c.lineTo(20+cw*0.3,10); c.lineTo(lx,10); c.lineTo(lx,ly-16); c.moveTo(20+(S.n-1)*cw+cw*0.65,24+(S.m-1)*rh+rh*0.08); c.lineTo(20+(S.n-1)*cw+cw*0.65,H-8); c.lineTo(lx,H-8); c.lineTo(lx,ly+16); c.stroke();
    if(r.b>0){ const g=c.createRadialGradient(lx,ly,2,lx,ly,40*r.b+6); g.addColorStop(0,'rgba(255,60,40,'+(0.25+0.6*r.b)+')'); g.addColorStop(1,'rgba(255,60,40,0)'); c.fillStyle=g; c.beginPath(); c.arc(lx,ly,46,0,7); c.fill(); }
    c.fillStyle=r.b>0?'rgb(255,'+Math.round(90-60*r.b)+','+Math.round(70-50*r.b)+')':'#8a3b33'; c.beginPath(); c.arc(lx,ly-4,10,Math.PI,0); c.lineTo(lx+10,ly+10); c.lineTo(lx-10,ly+10); c.closePath(); c.fill(); c.fillStyle=css('--muted'); c.font='12px '+css('--f-body'); c.fillText('LED',lx+16,ly+4); refresh(); };
  ['fuF','fuE','fuN','fuM'].forEach(id=>$('#'+id,el).addEventListener('input',upd)); upd(); this.redraw=upd; }});

let cur=store.get('stem.cur','box'); const built={};
/* giao diện mới (danh_muc.js): mở mục là ba thẻ dự án, bấm thẻ mới hiện kế hoạch bài dạy */
let xem=false;
function show(){ if(window.STEM_DM){ $('#stemPick').hidden=true; $('#stemBody').hidden=!xem; STEM_DM.theDA(P,!xem); if(!xem) return; } $('#stemPick').innerHTML=P.map(p=>'<button type="button" class="simb" data-pj="'+p.k+'" aria-pressed="'+(p.k===cur)+'"><b>'+esc(p.n)+'</b><span>'+esc(p.meta)+'</span></button>').join('');
  $$('#stemBody>[data-pb]').forEach(el=>{ el.hidden=el.dataset.pb!==cur; }); if(!built[cur]){ const el=document.createElement('div'); el.className='view'; el.dataset.pb=cur; $('#stemBody').appendChild(el); built[cur]=true; frame(P.find(p=>p.k===cur),el); } else { const pj=P.find(p=>p.k===cur); pj.redraw&&pj.redraw(); } }
$('#stemPick').addEventListener('click',e=>{ const b=e.target.closest('[data-pj]'); if(!b) return; cur=b.dataset.pj; store.set('stem.cur',cur); show(); });
window.STEMPROJ={ show:show, ten:()=>P.find(p=>p.k===cur).n, mo(k){ cur=k; store.set('stem.cur',cur); xem=true; show(); STEM_DM.duAn(true); }, dong(){ xem=false; show(); STEM_DM.duAn(false); }, veDS(){ xem=false; } };
})();
