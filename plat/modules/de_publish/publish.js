/* ===== Soạn đề – Phát cho học sinh (F-E1, F-E2) =====
   Nút "Phát cho học sinh" (cạnh Tải PDF, Tải Word). Đề thiếu đáp án ở câu được chấm → không cho phát, mở Kiểm tra đề.
   Trên claude.ai (quyền db, người sửa được trang): ảnh tải lên qua quyền assets, phiếu ghi vào bộ sưu tập `sheets`
   (chỉ giáo viên ghi được; học sinh thấy phiếu trong Phiếu học tập). Ngoài claude.ai: phiếu thêm vào Phiếu học tập trên máy này
   (window.SHEET.add). Đề đã phát lưu dấu ở doc.meta.published {sheetId, at, sig, assets}; sửa đề sau khi phát thì hiện
   "Cập nhật phiếu đã phát?". Bài đã nộp nằm ở `submissions`, không bị đổi khi cập nhật phiếu. */
(function(){
const P=window.DE_PUBLISH, t=s=>I18N.t(s), root=$('#v-soan-de');
const capP=name=>(window.claude&&window.claude.use)?window.claude.use(name).catch(()=>null):Promise.resolve(null);
/** dấu nội dung phiếu (bỏ thời điểm) để biết đề có đổi so với lần phát */
function sig(sh){ const s=JSON.stringify(Object.assign({},sh,{src:null,id:null})); let h=5381; for(let i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return (h>>>0).toString(36)+'.'+s.length; }
const dataBlob=u=>{ const [h,b]=u.split(','), bin=atob(b), a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return new Blob([a],{type:(/data:([^;]+)/.exec(h)||[])[1]||'image/png'}); };
/** Phát (hoặc cập nhật) phiếu. opts: {fresh: phát thành phiếu mới, min, g}. Trả về {sheet, mode, warn}. */
async function publish(opts){ opts=opts||{}; const d=DE.doc(), c=P.check(d);
  if(c.missing.length) throw Object.assign(new Error(t('Đề còn câu chưa có đáp án.')),{code:'missing',missing:c.missing});
  if(!c.total) throw Object.assign(new Error(t('Đề chưa có câu nào chấm được (trắc nghiệm, đúng – sai, trả lời ngắn).')),{code:'empty'});
  const [db,user,assets]=await Promise.all([capP('db'),capP('user'),capP('assets')]);
  let mode='local', warn='';
  if(db){ let can=false; try{ can=user?await user.canEdit():false; }catch(e){} if(!can) throw Object.assign(new Error(t('Chỉ giáo viên (người sửa được trang này) mới phát được phiếu.')),{code:'not_editor'}); mode='db'; }
  else if(!window.SHEET||!window.SHEET.add) throw Object.assign(new Error(t('Phân hệ Phiếu học tập đang không dùng được.')),{code:'no_sheet'});
  const prev=(d.meta&&d.meta.published)||null, id=(!opts.fresh&&prev&&prev.sheetId)||('de-'+d.id+(opts.fresh&&prev?'-'+Date.now().toString(36):''));
  const map=Object.assign({},(prev&&prev.assets)||{}), urls={};
  if(mode==='db'){ const need=P.neededAssets(d);
    for(const a of need){ if(map[a]&&map[a].url){ urls[a]=map[a].url; continue; } if(!assets){ warn=t('Không tải được hình lên (cần quyền tải tệp của người sửa trang); phiếu không có hình.'); break; }
      try{ const r=await assets.upload(dataBlob(d.assets[a]),{type:'image/png'}); map[a]={id:r.id,url:r.url}; urls[a]=r.url; }catch(e){ warn=t('Có hình chưa tải lên được; phiếu thiếu hình đó.'); } } }
  const sh=P.examToSheet(d,{id:id,urls:urls,inline:mode==='local',min:opts.min,g:opts.g});
  const size=JSON.stringify(sh).length; if(size>240000) throw Object.assign(new Error(t('Phiếu quá lớn để lưu (giới hạn 256 KB).')),{code:'too_large'});
  if(mode==='db') await db.collection('sheets').doc(id).set(Object.assign({at:Date.now()},JSON.parse(JSON.stringify(sh))));
  else window.SHEET.add(sh);
  const mark={sheetId:id,at:Date.now(),sig:sig(P.examToSheet(d,{id:id,urls:urls,inline:mode==='local',min:sh.min,g:sh.g})),assets:map,mode:mode,min:sh.min,g:sh.g};
  DE.commit(x=>{ x.meta.published=mark; },t('Phát đề'),{noUndo:true,patch:o=>{ if(o.id===d.id){ o.meta=o.meta||{}; o.meta.published=mark; } }});
  note(); return {sheet:sh,mode:mode,warn:warn,essays:c.essays}; }
/** Đề đã phát và nội dung phiếu nay khác lần phát? */
function changedSincePublish(){ const d=DE.doc(), m=d&&d.meta&&d.meta.published; if(!m) return false;
  const urls={}; Object.keys(m.assets||{}).forEach(k=>{ urls[k]=m.assets[k].url; });
  return sig(P.examToSheet(d,{id:m.sheetId,urls:urls,inline:m.mode==='local',min:m.min,g:m.g}))!==m.sig; }
/* ---------- dải nhắc "Cập nhật phiếu đã phát?" ---------- */
let bar=null, nT=0;
function note(){ if(!bar){ bar=document.createElement('div'); bar.id='dePubNote'; bar.className='de-pubnote'; bar.setAttribute('role','status'); bar.hidden=true;
    bar.innerHTML='<span>'+esc(t('Đề này đã phát cho học sinh và vừa được sửa. Cập nhật phiếu đã phát?'))+'</span><button type="button" class="btn sm pri" data-pb="up">'+esc(t('Cập nhật phiếu'))+'</button><button type="button" class="btn sm" data-pb="no">'+esc(t('Để sau'))+'</button>';
    const tb=$('.de-tb',root)||$('#deMain',root); tb.parentNode.insertBefore(bar,tb.nextSibling);
    bar.addEventListener('click',async e=>{ const b=e.target.closest('[data-pb]'); if(!b) return; if(b.dataset.pb==='no'){ bar.hidden=true; bar.dataset.skip=DE.doc().meta.updated; return; }
      b.disabled=true; try{ const r=await publish({}); toast(t('Đã cập nhật phiếu')+' “'+r.sheet.t+'”. '+t('Bài đã nộp giữ nguyên.')); }catch(er){ if(er.code==='missing') dialog(); else toast(er.message); } b.disabled=false; }); }
  const d=DE.doc(); bar.hidden=!(d&&d.meta&&d.meta.published&&changedSincePublish())||(bar.dataset.skip&&+bar.dataset.skip===d.meta.updated); }
DE.on('de:changed',()=>{ clearTimeout(nT); nT=setTimeout(()=>{ try{ note(); }catch(e){ PHS.err('de_publish',e,'nhắc cập nhật'); } },600); });
DE.on('de:opened',()=>{ if(bar){ bar.hidden=true; delete bar.dataset.skip; } setTimeout(()=>{ try{ note(); }catch(e){} },300); });
/* ---------- hộp thoại ---------- */
function dialog(){ const d=DE.doc(), c=P.check(d), prev=d.meta&&d.meta.published;
  const m=document.createElement('div'); m.className='de-modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-label',t('Phát cho học sinh'));
  let body;
  if(c.missing.length){ body='<p class="msg bad">'+esc(t('Chưa phát được: các câu sau chưa có đáp án nên phiếu không chấm được.'))+'</p><ul class="de-pbmiss">'+c.missing.map(x=>'<li>'+esc((x.partTitle?x.partTitle+', ':'')+t('Câu')+' '+x.k)+': '+esc(t(x.msg))+'</li>').join('')+'</ul><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-a="x">'+esc(t('Đóng'))+'</button><button type="button" class="btn pri" data-a="chk">'+esc(t('Mở Kiểm tra đề'))+'</button></div>'; }
  else { const g=(prev&&prev.g)||[(d.meta&&d.meta.subject)||'',(d.meta&&d.meta.grade)||''].join(' ').trim(), min=(prev&&prev.min)||P.minutesOf(d);
    body='<p class="hint">'+esc(t('Phiếu gồm'))+' '+c.total+' '+esc(t('câu chấm tự động; công thức và hình hiện trên phiếu. Đáp án chỉ hiện cho học sinh sau khi nộp bài.'))+'</p>'
      +(c.essays?'<p class="msg de-pbwarn">'+c.essays+' '+esc(t('câu tự luận sẽ không có trong phiếu online.'))+'</p>':'')
      +(prev?'<p class="msg">'+esc(t('Đề này đã phát lúc'))+' '+new Date(prev.at).toLocaleString(I18N.lang()==='en'?'en-GB':'vi-VN')+'.</p><label><input type="radio" name="dePbM" value="up" checked> '+esc(t('Cập nhật phiếu đã phát (bài đã nộp giữ nguyên)'))+'</label><label><input type="radio" name="dePbM" value="new"> '+esc(t('Phát thành phiếu mới'))+'</label>':'')
      +'<div class="row"><label class="lab" for="dePbMin">'+esc(t('Thời gian làm bài (phút)'))+'</label><input type="number" id="dePbMin" min="5" max="300" step="5" value="'+min+'" style="width:90px"></div>'
      +'<div class="row"><label class="lab" for="dePbG">'+esc(t('Lớp, môn'))+'</label><input type="text" id="dePbG" value="'+esc(g)+'" style="flex:1"></div>'
      +'<p class="hint" id="dePbMsg" aria-live="polite"></p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-a="x">'+esc(t('Hủy'))+'</button><button type="button" class="btn pri" data-a="go">'+esc(t('Phát cho học sinh'))+'</button></div>'; }
  m.innerHTML='<div><h3>'+esc(t('Phát cho học sinh'))+'</h3>'+body+'</div>'; root.appendChild(m);
  const close=()=>m.remove();
  m.addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });
  m.addEventListener('click',async e=>{ if(e.target===m) return close(); const a=e.target.closest('[data-a]'); if(!a) return;
    if(a.dataset.a==='x') return close();
    if(a.dataset.a==='chk'){ close(); const b=$('#deCheck'); if(b) b.click(); return; }
    if(a.dataset.a==='go'){ const msg=$('#dePbMsg',m), fresh=!!m.querySelector('input[name=dePbM][value=new]:checked'); a.disabled=true; msg.className='hint'; msg.textContent=t('Đang phát đề…');
      try{ const r=await publish({fresh:fresh,min:+$('#dePbMin',m).value||45,g:$('#dePbG',m).value.trim()});
        m.querySelector('div').innerHTML='<h3>'+esc(t('Đã phát'))+'</h3><p class="msg good">'+esc(t('Phiếu')+' “'+r.sheet.t+'” '+(r.mode==='db'?t('đã có trong Phiếu học tập cho cả lớp.'):t('đã thêm vào Phiếu học tập trên máy này.')))+'</p>'+(r.warn?'<p class="msg de-pbwarn">'+esc(r.warn)+'</p>':'')+'<div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-a="x">'+esc(t('Đóng'))+'</button><button type="button" class="btn pri" data-a="see">'+esc(t('Xem phiếu'))+'</button></div>';
        m.dataset.sheet=r.sheet.id; }
      catch(er){ if(er.code!=='missing') PHS.err('de_publish',er,'phát đề'); msg.className='msg bad'; msg.textContent=er.message; a.disabled=false; } }
    if(a.dataset.a==='see'){ const id=m.dataset.sheet; close(); store.set('sheet.cur',id); location.hash='#phieu'; setTimeout(()=>{ if(window.SHEET&&window.SHEET.open) window.SHEET.open(id); },300); } });
  setTimeout(()=>{ const b=m.querySelector('[data-a=go],[data-a=chk]'); b&&b.focus(); },0); }
DE.publish={publish:publish,dialog:dialog,changedSincePublish:changedSincePublish,sig:sig};
DE.registerExporter('publish',{label:'Phát cho học sinh',run:dialog});
})();
