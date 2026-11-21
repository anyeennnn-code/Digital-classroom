/* ===== Báo cáo thí nghiệm của Thí nghiệm ảo (giai đoạn 4, mục 4.5) – window.LABREPORT =====
   Mục: mục đích, cơ sở lí thuyết, dụng cụ, sơ đồ bố trí (chụp từ bàn), các bước (lấy từ nhật kí thao tác), bảng số liệu, đồ thị, xử lí số liệu,
   kết luận, nguồn sai số / độ lặp lại theo cấp học, bảng kiểm quy trình (tự động + học sinh tự đánh dấu), kết quả tự chấm sau khi kết thúc.
   Xuất: Chụp vào NoteMath (ảnh của cả báo cáo) và Tải báo cáo (.html, mở bằng trình duyệt, in ra PDF được).
   Phần học sinh gõ lưu trong trạng thái bàn s.x['rp_<bàn>'] (cùng bài đã lưu, tối đa 40 bài); không gửi lên máy chủ. */
(function(){
const t=x=>I18N.t(x), SUBJ={ly:'Vật lý',hoa:'Hóa học',sinh:'Sinh học',toan:'Toán'};
const LV={k6:'Nhận xét về thao tác đo',k79:'Nhận xét kết quả các lần đo',thpt:'Sai số và nguồn sai số',lap:'Độ lặp lại của kết quả'};
const LVH={k6:'Thao tác nào có thể làm số đo sai? Bạn đã khắc phục thế nào?',k79:'So sánh các lần đo với giá trị trung bình. Lần đo nào lệch nhiều, vì sao?',thpt:'Tính giá trị trung bình ± sai số. Nêu các nguồn sai số ngẫu nhiên và hệ thống.',lap:'Các lần làm lại cho kết quả gần nhau đến đâu? Điều gì làm kết quả khác nhau?'};
function K(s,k){ return LABFLOW.key(s,k); }
function rp(s){ const k=K(s,'rp'); return s.x[k]||(s.x[k]={}); }
function title(s){ return s.x[K(s,'title')]||t('Thí nghiệm tự lắp'); }
function tkey(s){ return s.x[K(s,'tpl')]||s.x[K(s,'title')]||''; }
function white(cv){ const c=document.createElement('canvas'); c.width=cv.width; c.height=cv.height; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(cv,0,0); return c.toDataURL('image/png'); }
function tools(s){ const d=BENCH.def(s.subj), m={}; s.items.filter(o=>o.bench===s.bench).forEach(o=>{ const n=t((d.T[o.t]||{}).n||o.t); m[n]=(m[n]||0)+1; }); return Object.keys(m).map(n=>n+(m[n]>1?' (×'+m[n]+')':'')); }
function steps(s){ const out=[]; LABFLOW.journal(s).forEach(e=>{ const x=LABFLOW.say(s,e); if(x&&out[out.length-1]!==x) out.push(x); }); return out.slice(-80); }
function tables(){ return Array.from(document.querySelectorAll('#bdOut table')).map(tb=>{ const c=tb.cloneNode(true); c.querySelectorAll('button,input,select,textarea').forEach(x=>{ const v=x.value&&x.tagName!=='BUTTON'?x.value:''; x.replaceWith(document.createTextNode(v)); }); c.removeAttribute('id'); c.removeAttribute('class'); return c.outerHTML; }); }
function charts(){ return Array.from(document.querySelectorAll('#bdOut canvas')).filter(c=>c.width>80&&c.height>60&&c.offsetParent!==null).map(white); }
/* dữ liệu của báo cáo: dùng chung cho hộp thoại, tệp tải về và ảnh chụp */
function collect(s){ const k=tkey(s), y=BENCH.ycOf(s.subj,k)||{}, lv=window.MEAS?MEAS.level(s.subj,k):'k79', r=rp(s), done=BENCH.done(s), g=LABFLOW.grade(s);
  return { title:title(s), subj:t(SUBJ[s.subj]||s.subj), c:y.c||'', aim:r.aim!=null?r.aim:(y.m?t('Đo / quan sát')+': '+y.m:''), yccd:y.y||[], theory:r.theory||'', tools:tools(s),
    pic:$('#bdCv')?white($('#bdCv')):'', steps:steps(s), plan:s.x[K(s,'pa')]||'', tables:tables(), charts:charts(), proc:r.proc||'', concl:r.concl||'', err:r.err||'', lv:lv,
    sys:done&&window.MEAS?MEAS.sysInfo(s):'', check:LABFLOW.checklist(s), ck:r.ck||{}, grade:done&&g?LABFLOW.gradeText(g):'', done:done,
    who:store.get('lab.student',''), cls:store.get('lab.class',''), at:new Date().toLocaleDateString(I18N.lang()==='en'?'en-GB':'vi-VN') }; }
const ST={ok:'Đã làm đúng',order:'Sai thứ tự',miss:'Chưa làm',vio:'Vi phạm',self:'Học sinh tự đánh giá',tech:'Đọc sai tư thế'};
const CSS='.rp{font:14px/1.5 "Be Vietnam Pro",Arial,sans-serif;color:#1B2433;background:#fff;padding:24px 28px;width:760px;box-sizing:border-box}.rp h1{font-size:21px;margin:0 0 4px}.rp .m{color:#5B6575;font-size:12.5px;margin:0 0 14px}.rp h2{font-size:15px;margin:16px 0 6px;padding-bottom:3px;border-bottom:2px solid #2B9348;color:#1F6E35}.rp p{margin:4px 0}.rp ul,.rp ol{margin:4px 0;padding-left:22px}.rp img{max-width:100%;border:1px solid #D5DBE3;border-radius:6px;display:block;margin:6px 0}.rp table{border-collapse:collapse;margin:6px 0;font-size:12.5px}.rp th,.rp td{border:1px solid #C8D0DA;padding:3px 7px;text-align:left}.rp th{background:#EEF3F7}.rp .e{color:#8A93A0;font-style:italic}.rp .ok{color:#1F7A3A}.rp .bad{color:#B42318}.rp .box{white-space:pre-wrap}';
function body(d){ const e=esc, P=(v,ph)=>v?'<p class="box">'+e(v)+'</p>':'<p class="e">'+e(t(ph||'(chưa viết)'))+'</p>', H=x=>'<h2>'+e(t(x))+'</h2>';
  let h='<div class="rp"><h1>'+e(t('Báo cáo thí nghiệm'))+': '+e(t(d.title))+'</h1><p class="m">'+e(d.subj)+(d.c?' · '+e(d.c):'')+' · '+e(t('Học sinh'))+': '+e(d.who||'……')+(d.cls?' · '+e(t('Lớp'))+' '+e(d.cls):'')+' · '+e(d.at)+'</p>';
  h+=H('1. Mục đích')+P(d.aim)+(d.yccd.length?'<ul>'+d.yccd.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>':'');
  h+=H('2. Cơ sở lí thuyết')+P(d.theory);
  h+=H('3. Dụng cụ')+(d.tools.length?'<ul>'+d.tools.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>':P(''));
  h+=H('4. Sơ đồ bố trí thí nghiệm')+(d.pic?'<img alt="'+e(t('Sơ đồ bố trí thí nghiệm'))+'" src="'+d.pic+'">':P(''));
  h+=H('5. Các bước tiến hành')+(d.plan?'<p><b>'+e(t('Phương án tự thiết kế'))+':</b></p><p class="box">'+e(d.plan)+'</p><p><b>'+e(t('Các thao tác đã làm (nhật kí)'))+':</b></p>':'')+(d.steps.length?'<ol>'+d.steps.map(x=>'<li>'+e(x)+'</li>').join('')+'</ol>':P('','(chưa có thao tác nào)'));
  h+=H('6. Bảng số liệu')+(d.tables.length?d.tables.join(''):P('','(chưa có bảng số liệu)'));
  h+=H('7. Đồ thị')+(d.charts.length?d.charts.map(u=>'<img alt="'+e(t('Đồ thị'))+'" src="'+u+'">').join(''):P('','(không có đồ thị)'));
  h+=H('8. Xử lí số liệu')+P(d.proc);
  h+=H('9. Kết luận')+P(d.concl)+(d.grade?'<p><b>'+e(t('Tự chấm'))+':</b> '+e(d.grade)+'</p>':'');
  h+=H('10. '+LV[d.lv])+P(d.err)+(d.sys?'<p>'+e(d.sys)+'</p>':'');
  h+=H('11. Bảng kiểm quy trình')+(d.check.length?'<table><tr><th>'+e(t('Nội dung'))+'</th><th>'+e(t('Ghi nhận của bàn'))+'</th><th>'+e(t('Tự đánh dấu'))+'</th></tr>'+d.check.map((r,i)=>'<tr><td>'+e(t(r.l))+'</td><td class="'+(r.state==='ok'?'ok':r.state==='self'?'':'bad')+'">'+e(t(ST[r.state]))+'</td><td>'+(d.ck[i]?'☑':'☐')+'</td></tr>').join('')+'</table>':P('','(bài này chưa có các bước chuẩn)'));
  return h+'</div>'; }
function fileHtml(d){ return '<!doctype html><html lang="'+(I18N.lang()==='en'?'en':'vi')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(t('Báo cáo thí nghiệm'))+' – '+esc(t(d.title))+'</title><style>body{margin:0;background:#EEF1F5}'+CSS+'.rp{margin:16px auto;box-shadow:0 1px 4px rgba(0,0,0,.12)}@media print{body{background:#fff}.rp{box-shadow:none;margin:0}}</style></head><body>'+body(d)+'</body></html>'; }
const slug=x=>String(x).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'thi-nghiem';
function download(s){ const d=collect(s), name='bao-cao-'+slug(d.title)+'.html', blob=new Blob([fileHtml(d)],{type:'text/html'});
  window.__labReport={name:name,html:fileHtml(d)};
  const fallback=()=>{ const u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); toast(t('Đã tạo')+' '+name); };
  return cap('downloads').then(dl=>{ if(dl) return dl.save({filename:name,data:blob}).then(()=>toast(t('Đã tạo')+' '+name)).catch(er=>{ if(!er||er.code!=='declined') toast(t('Không lưu được tệp: ')+((er&&er.message)||er)); }); fallback(); }).catch(fallback); }
/* chụp cả báo cáo thành ảnh (SVG foreignObject) rồi chèn vào NoteMath */
function toImage(d){ return new Promise((ok,no)=>{ const W=760, tmp=document.createElement('div'); tmp.style.cssText='position:fixed;left:-9999px;top:0;width:'+W+'px'; tmp.innerHTML='<style>'+CSS+'</style>'+body(d); document.body.appendChild(tmp);
  const imgs=Array.from(tmp.querySelectorAll('img')); Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{ i.onload=i.onerror=r; }))).then(()=>{ const H=Math.ceil(tmp.querySelector('.rp').getBoundingClientRect().height); const xml=new XMLSerializer().serializeToString(tmp.querySelector('.rp')); tmp.remove();
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml"><style>'+CSS+'</style>'+xml+'</div></foreignObject></svg>';
    const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'), k=2; c.width=W*k; c.height=H*k; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.scale(k,k); g.drawImage(im,0,0); try{ ok({url:c.toDataURL('image/png'),w:W,h:H}); }catch(e){ no(e); } }; im.onerror=no; im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg); }); }); }
function toNoteMath(s){ if(!window.NOTEMATH){ toast(t('Trang này không có NoteMath.')); return Promise.resolve(); } const d=collect(s);
  return toImage(d).then(r=>{ const w=560; window.NOTEMATH.insertImage(r.url,{w:w,h:Math.round(r.h*w/r.w),source:{app:'lab',subj:s.subj,title:d.title},caption:t('Báo cáo thí nghiệm')+': '+t(d.title)}); }).catch(e=>{ PHS.err('thinghiem',e,'chụp báo cáo'); toast(t('Không chụp được báo cáo. Hãy tải báo cáo về máy.')); }); }
/* ---------- hộp thoại ---------- */
let dlg=null, sT=0;
function open(){ const s=BENCH.S(); if(!s||!LABFLOW.active(s)) return; close(); const d=collect(s), r=rp(s), e=esc;
  dlg=document.createElement('div'); dlg.className='lrep-scrim'; dlg.innerHTML='<div class="lrep" role="dialog" aria-modal="true" aria-labelledby="lrepT"><div class="lrep-h"><b id="lrepT">'+e(t('Báo cáo thí nghiệm'))+'</b><button class="btn sm" data-x>'+e(t('Đóng'))+'</button></div>'+
   '<p class="hint lrep-note">'+e(t('Bài lưu trên trình duyệt này. Xóa dữ liệu trình duyệt sẽ mất bài; hãy tải báo cáo về hoặc chụp vào NoteMath.'))+'</p>'+
   '<div class="lrep-f"><label>'+e(t('Học sinh'))+'<input data-st="lab.student" value="'+e(d.who)+'"></label><label>'+e(t('Lớp'))+'<input data-st="lab.class" value="'+e(d.cls)+'"></label></div>'+
   '<label class="lrep-t">'+e(t('1. Mục đích'))+'<textarea data-rp="aim" rows="2">'+e(d.aim)+'</textarea></label>'+
   '<label class="lrep-t">'+e(t('2. Cơ sở lí thuyết'))+'<textarea data-rp="theory" rows="3" placeholder="'+e(t('Công thức, định luật dùng trong bài'))+'">'+e(r.theory||'')+'</textarea></label>'+
   '<label class="lrep-t">'+e(t('8. Xử lí số liệu'))+'<textarea data-rp="proc" rows="3" placeholder="'+e(t('Các phép tính từ bảng số liệu'))+'">'+e(r.proc||'')+'</textarea></label>'+
   '<label class="lrep-t">'+e(t('9. Kết luận'))+'<textarea data-rp="concl" rows="2">'+e(r.concl||'')+'</textarea></label>'+
   '<label class="lrep-t">'+e(t('10. '+LV[d.lv]))+'<textarea data-rp="err" rows="2" placeholder="'+e(t(LVH[d.lv]))+'">'+e(r.err||'')+'</textarea></label>'+
   (d.check.length?'<div class="lrep-ck"><b>'+e(t('11. Bảng kiểm quy trình'))+'</b><table class="t"><thead><tr><th>'+e(t('Nội dung'))+'</th><th>'+e(t('Ghi nhận của bàn'))+'</th><th>'+e(t('Tự đánh dấu'))+'</th></tr></thead><tbody>'+d.check.map((x,i)=>'<tr><td>'+e(t(x.l))+'</td><td class="'+(x.state==='ok'?'good':x.state==='self'?'':'bad')+'">'+e(t(ST[x.state]))+'</td><td><input type="checkbox" data-ck="'+i+'"'+(d.ck[i]?' checked':'')+' aria-label="'+e(t('Tự đánh dấu'))+'"></td></tr>').join('')+'</tbody></table></div>':'')+
   '<details class="lrep-pv"><summary>'+e(t('Xem trước báo cáo'))+'</summary><div class="lrep-doc"></div></details>'+
   '<div class="row lrep-b">'+(window.NOTEMATH?'<button class="btn go" data-nm>'+e(t('Chụp vào NoteMath'))+'</button>':'')+'<button class="btn pri" data-dl>'+e(t('Tải báo cáo (.html)'))+'</button></div></div>';
  document.body.appendChild(dlg); const pv=dlg.querySelector('.lrep-pv'), doc=dlg.querySelector('.lrep-doc');
  const preview=()=>{ if(pv.open) doc.innerHTML='<style>'+CSS+'</style>'+body(collect(s)); };
  pv.addEventListener('toggle',preview);
  dlg.addEventListener('click',ev=>{ if(ev.target===dlg||ev.target.closest('[data-x]')){ close(); return; } if(ev.target.closest('[data-dl]')) download(s); if(ev.target.closest('[data-nm]')){ toNoteMath(s); close(); } });
  dlg.addEventListener('input',ev=>{ const el=ev.target; if(el.dataset.rp){ rp(s)[el.dataset.rp]=el.value; } else if(el.dataset.st){ store.set(el.dataset.st,el.value); } else if(el.dataset.ck!=null){ const r2=rp(s); r2.ck=r2.ck||{}; r2.ck[el.dataset.ck]=el.checked; } else return; clearTimeout(sT); sT=setTimeout(()=>{ BENCH.save(); preview(); },400); });
  dlg.addEventListener('keydown',ev=>{ if(ev.key==='Escape') close(); });
  const f=dlg.querySelector('textarea[data-rp="theory"]'); if(f) f.focus(); }
function close(){ if(dlg){ dlg.remove(); dlg=null; BENCH.save(); } }
let btn=null;
function sync(){ if(!btn){ const ref=$('#bdName'); if(!ref) return; btn=document.createElement('button'); btn.className='btn sm'; btn.id='bdReport'; btn.type='button'; btn.textContent='Báo cáo'; btn.title='Viết, chụp vào NoteMath hoặc tải về báo cáo thí nghiệm'; btn.addEventListener('click',PHS.guard('thinghiem',open,'báo cáo')); ref.insertAdjacentElement('beforebegin',btn); }
  const s=BENCH.S(); btn.hidden=!(s&&LABFLOW.active(s)); }
const r0=LABFLOW.render; LABFLOW.render=function(){ r0.apply(this,arguments); sync(); };
window.LABREPORT={ open:open, close:close, collect:collect, html:d=>fileHtml(d||collect(BENCH.S())), body:body, download:()=>download(BENCH.S()), toNoteMath:()=>toNoteMath(BENCH.S()), toImage:toImage };
})();
