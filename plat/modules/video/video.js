/* ===== Video bài giảng: thư viện video ===== */
(function(){
/* ---- Thư viện video ---- */
const V={db:null,assets:null,canEdit:false,items:[],local:false,edit:null};
const SUB=['Toán','Vật lý','Hóa học','Sinh học','STEM'];
function isUrl(s){ try{ const u=new URL(s); return u.protocol==='https:'||u.protocol==='http:'; }catch(e){ return false; } }
const MAXB=20*1024*1024, VTYPE={mp4:'video/mp4',m4v:'video/mp4',webm:'video/webm'};
/* loại tệp: nền tảng chỉ nhận video MP4, WebM (tối đa 20 MB); đoán theo đuôi khi trình duyệt không cho biết loại */
function vType(f){ const ext=(f.name.split('.').pop()||'').toLowerCase(); if(f.type==='video/mp4'||f.type==='video/webm') return f.type; return VTYPE[ext]||''; }
const ERRV={too_large:'Tệp lớn hơn 20 MB. Hãy nén video (độ phân giải 720p) hoặc tải lên YouTube rồi dán liên kết.',unsupported_type:'Chỉ nhận video MP4 hoặc WebM. Tệp .mov, .avi, .mkv cần chuyển sang MP4 trước.',quota_or_state:'Kho lưu trữ của trang đã đầy. Xóa bớt video cũ rồi thử lại.',rate_limited:'Tải lên quá nhanh. Đợi một lát rồi thử lại.',not_granted:'Tài khoản này chưa được quyền tải tệp lên trang. Hãy dùng liên kết.',capability_disabled:'Chế độ xem hiện tại chưa cho tải tệp lên. Hãy dùng liên kết.',capability_removed:'Chế độ xem hiện tại chưa cho tải tệp lên. Hãy dùng liên kết.',upstream_auth:'Phiên đăng nhập đã hết. Tải lại trang rồi thử lại.',store_unavailable:'Máy chủ lưu trữ đang bận. Thử lại sau ít phút.'};
function errText(e){ return (e&&ERRV[e.code])||(e&&e.code&&e.code!=='upstream_error'?'mã lỗi '+e.code:'')||(e&&e.message)||'lỗi không rõ'; }
async function up(file){ try{ return await V.assets.upload(file,{type:vType(file)}); }catch(e){ if(e&&e.code==='store_unavailable'){ await new Promise(r=>setTimeout(r,1500)); return V.assets.upload(file,{type:vType(file)}); } throw e; } }
const vsrc=it=>it.assetId?'/_blob/'+it.assetId:'';
function libRender(){ const box=$('#vdList'), f=$('#vdF').value; const items=V.items.filter(it=>!f||it.subject===f);
  if(!items.length){ box.innerHTML='<div class="empty">'+(V.items.length?'Chưa có video cho môn này.':'Thư viện chưa có video nào.'+(V.canEdit?(window.GD&&GD.on?' Bấm “Thêm video” để gắn liên kết YouTube hoặc tải tệp video lên.':' Dùng ô "Thêm video" để gắn liên kết YouTube hoặc tải tệp video lên.'):' Giáo viên quản lý trang sẽ thêm video bài giảng tại đây.'))+'</div>'; return; }
  box.innerHTML=items.map(it=>{ const src=vsrc(it);
    let host=''; try{ host=it.url?new URL(it.url).hostname.replace(/^www\./,''):''; }catch(e){}
    return '<article class="vcard'+(V.edit===it.id?' editing':'')+'">'+(src?'<video controls preload="metadata" src="'+esc(src)+'"></video>':'<a class="vthumb" href="'+esc(it.url)+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="var(--accent)"/><path d="M10 8l6 4-6 4z" fill="var(--accent-ink)"/></svg><span>Mở trên '+esc(host||'trang gốc')+'</span></a>')
      +'<div class="vbody"><div class="row" style="gap:6px"><span class="tag">'+esc(it.subject||'')+'</span>'+(it.grade?'<span class="tag warm">Lớp '+esc(String(it.grade).replace(/^\s*lớp\s+/i,''))+'</span>':'')+'</div><b>'+esc(it.title)+'</b>'+(it.desc?'<p class="hint">'+esc(it.desc)+'</p>':'')
      +(V.canEdit?'<div class="row"><button class="btn sm" data-vedit="'+esc(it.id)+'">Sửa</button><button class="btn sm" data-vdel="'+esc(it.id)+'">Xóa</button></div>':'')+'</div></article>'; }).join(''); }
function formReset(){ V.edit=null; ['vaT','vaU','vaG','vaD'].forEach(id=>{ $('#'+id).value=''; }); $('#vaFile').value=''; $('#vaSum').textContent='Thêm video'; $('#vaGo').textContent='Thêm vào thư viện'; $('#vaCancel').hidden=true; $('#vaCur').hidden=true; libRender(); }
function editStart(id){ const it=V.items.find(x=>x.id===id); if(!it) return; V.edit=id;
  $('#vaT').value=it.title||''; $('#vaS').value=it.subject||SUB[0]; $('#vaG').value=it.grade||''; $('#vaD').value=it.desc||''; $('#vaU').value=it.url||''; $('#vaFile').value='';
  $('#vaSum').textContent='Sửa video: '+(it.title||''); $('#vaGo').textContent='Lưu thay đổi'; $('#vaCancel').hidden=false;
  const cur=$('#vaCur'); cur.hidden=!it.assetId; cur.textContent=it.assetId?'Video hiện tại là tệp đã tải lên. Chọn tệp khác để thay, hoặc dán liên kết để dùng liên kết thay cho tệp; để trống cả hai thì giữ nguyên video.':'';
  $('#vaMsg').textContent=''; $('#vaMsg').className='msg'; const box=$('#vaBox'); box.hidden=false; box.open=true; libRender(); box.scrollIntoView({block:'nearest',behavior:'smooth'}); $('#vaT').focus(); }
async function libAdd(){ const title=$('#vaT').value.trim(), url=$('#vaU').value.trim(), file=$('#vaFile').files[0], msg=$('#vaMsg'), old=V.edit?V.items.find(x=>x.id===V.edit):null;
  const bad=t=>{ msg.textContent=t; msg.className='msg bad'; };
  if(!title) return bad('Nhập tên bài giảng.');
  if(url&&!isUrl(url)) return bad('Liên kết phải bắt đầu bằng https://.');
  if(!file&&!url&&!(old&&old.assetId)) return bad('Dán một liên kết bắt đầu bằng https:// hoặc chọn tệp video.');
  if(file){ if(!V.assets&&!V.local) return bad('Trang này chưa cho phép tải tệp lên ở chế độ xem hiện tại. Hãy dùng liên kết.');
    if(!vType(file)) return bad(ERRV.unsupported_type); if(file.size>MAXB) return bad(ERRV.too_large+' (tệp đang chọn: '+vn(file.size/1048576,1)+' MB)');
    if(V.local) return bad('Ở chế độ ngoại tuyến không lưu được tệp video. Hãy dùng liên kết, hoặc mở trang trên claude.ai để tải tệp lên.'); }
  const doc={title:title,subject:$('#vaS').value,grade:$('#vaG').value.trim(),desc:$('#vaD').value.trim(),url:file?'':url,assetId:'',at:old?old.at:Date.now()};
  if(!file&&!url&&old) doc.assetId=old.assetId||'';
  $('#vaGo').disabled=true; msg.className='msg'; msg.textContent=file?'Đang tải video lên ('+vn(file.size/1048576,1)+' MB)…':'Đang lưu…';
  let fresh=null;
  try{ if(file){ fresh=await up(file); doc.assetId=fresh.id; }
    if(V.db){ if(old) await V.db.collection('videos').doc(old.id).set(doc); else await V.db.collection('videos').add(doc); }
    else { if(old) Object.assign(old,doc); else { doc.id='l'+Date.now(); V.items.unshift(doc); } store.set('videos',V.items); }
    // tệp cũ không còn dòng nào trỏ tới (đã thay bằng tệp khác hoặc bằng liên kết) thì xóa khỏi kho
    if(old&&old.assetId&&old.assetId!==doc.assetId&&V.assets) V.assets.delete(old.assetId).catch(()=>{});
    formReset(); msg.className='msg good'; msg.textContent=(old?'Đã lưu “':'Đã thêm “')+title+'”.';
  }catch(e){ if(fresh&&V.assets) V.assets.delete(fresh.id).catch(()=>{}); bad((old?'Chưa lưu được: ':'Chưa thêm được: ')+errText(e)); }
  $('#vaGo').disabled=false; }
$('#vaGo').addEventListener('click',libAdd); $('#vdF').addEventListener('change',libRender); $('#vaCancel').addEventListener('click',()=>{ formReset(); $('#vaMsg').textContent=''; });
$('#vaFile').addEventListener('change',()=>{ const f=$('#vaFile').files[0], msg=$('#vaMsg'); if(!f){ msg.textContent=''; return; }
  if(!vType(f)){ msg.className='msg bad'; msg.textContent=ERRV.unsupported_type; } else if(f.size>MAXB){ msg.className='msg bad'; msg.textContent=ERRV.too_large+' (tệp đang chọn: '+vn(f.size/1048576,1)+' MB)'; } else { msg.className='msg'; msg.textContent='Đã chọn '+f.name+' ('+vn(f.size/1048576,1)+' MB).'; } });
$('#vdList').addEventListener('click',async e=>{ const ed=e.target.closest('[data-vedit]'); if(ed){ editStart(ed.dataset.vedit); return; }
  const b=e.target.closest('[data-vdel]'); if(!b) return; const id=b.dataset.vdel, it=V.items.find(x=>x.id===id);
  if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Bấm lần nữa để xóa'; setTimeout(()=>{ b.dataset.sure=''; b.textContent='Xóa'; },3000); return; }
  if(V.edit===id) formReset();
  if(V.db){ try{ await V.db.collection('videos').doc(id).delete(); if(it&&it.assetId&&V.assets) V.assets.delete(it.assetId).catch(()=>{}); }catch(err){ toast('Chưa xóa được video.'); } } else { V.items=V.items.filter(x=>x.id!==id); store.set('videos',V.items); libRender(); } });
$('#vdF').innerHTML='<option value="">Tất cả các môn</option>'+SUB.map(s=>'<option>'+s+'</option>').join(''); $('#vaS').innerHTML=SUB.map(s=>'<option>'+s+'</option>').join('');
let libInit=false;
async function libStart(){ if(libInit) return; libInit=true; libRender();
  // Bản web: thư viện chung trên Supabase, chỉ xem (An Yênnn quản lý trong bảng điều khiển)
  const ext=window.VIDEO_STORE&&VIDEO_STORE.get();
  if(ext){ V.canEdit=false; $('#vaBox').hidden=true; $('#vaFileRow').hidden=true; $('#vdMode').textContent='Đang tải thư viện…';
    try{ V.items=await ext.list(); $('#vdMode').textContent=''; }catch(e){ $('#vdMode').textContent='Chưa tải được thư viện video. Thử lại sau.'; }
    libRender(); return; }
  const [db,user,assets]=await Promise.all([cap('db'),cap('user'),cap('assets')]); V.assets=assets;
  if(db){ V.db=db; V.canEdit=user?await user.canEdit().catch(()=>false):false; $('#vaBox').hidden=!V.canEdit; $('#vdMode').textContent='';
    let tm=setTimeout(()=>{ $('#vdMode').textContent='Chưa tải được thư viện. Kiểm tra kết nối rồi mở lại trang.'; },10000);
    db.collection('videos').orderBy('at','desc').onSnapshot(s=>{ clearTimeout(tm); V.items=s.docs.map(d=>Object.assign({id:d.id},d.data())); libRender(); },()=>{ clearTimeout(tm); $('#vdMode').textContent='Không đọc được thư viện video.'; });
  } else { V.local=true; V.canEdit=true; V.items=store.get('videos',[]); $('#vaBox').hidden=false; $('#vdMode').textContent='Chế độ ngoại tuyến: video thêm ở đây chỉ lưu trên máy này.'; libRender(); }
  $('#vaFileRow').hidden=!V.assets; }

ONSHOW.video=libStart;
})();
