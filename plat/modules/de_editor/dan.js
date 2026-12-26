/* ===== Soạn đề – dán (F-A1; viết lại ở phiên bản 129) =====
   Dán theo ô đang có con trỏ (DE_LOGIC.pasteLines): Lời giải, đầu đề nhận mọi dòng; đề bài, phương án nối tiếp vào câu; vùng đang chọn được thay.
   Có HTML (Word, Google Docs, trang web) thì đọc định dạng qua DE_LOGIC.htmlToLines; ảnh dán, thả thành Hình của đề (DE.figure.addImages).
   Trình duyệt không bao giờ tự chèn nội dung dán vào trang: thứ không nhận được thì báo. */
(function(){
const L=window.DE_LOGIC, E=DE.editor; if(!E) return; const t=s=>I18N.t(s), pagesEl=E.pages;
const CO_DANG=/<(b|strong|i|em|u|sup|sub|table|h[1-6])[\s>]|data-tex|vertical-align:\s*(super|sub)|font-weight:\s*(bold|[6-9]00)|font-style:\s*italic|text-decoration[^;"]*underline|msEquation/i;
const anhCua=dt=>[...((dt&&dt.files)||[])].filter(f=>/^image\//.test(f.type));
function onPaste(el,e){ const dt=e.clipboardData||window.clipboardData, text=dt.getData('text/plain')||'', html=dt.getData('text/html')||'', anh=anhCua(dt); e.preventDefault();
  if(!text.trim()&&!/<img|data-tex/i.test(html)||(!text.trim()&&anh.length)){ if(anh.length){ if(DE.figure&&DE.figure.addImages) DE.figure.addImages(anh); else toast(t('Bản này chưa nhận ảnh dán.')); } else if(!text) toast(t('Bộ nhớ tạm không có chữ hoặc ảnh dán được vào đề.')); if(!text) return; }
  dan(el,text,html); }
function dan(el,text,html){ const b=el.dataset.b, f=el.dataset.f, oBang=f.indexOf('tc:')===0; if(L.isTSV(text)||(oBang&&/\t/.test(text)&&/\n/.test(text.trim()))) return E.pasteTable(el,text);
  let H=null; if(html&&CO_DANG.test(html)){ try{ H=L.htmlToLines(html); }catch(er){ PHS.err('de_editor',er,'đọc chữ dán'); H=null; }
    /* HTML mất chữ so với chữ thuần thì dùng chữ thuần */
    if(H){ const n=s=>s.replace(/[\s$]+/g,'').length, a=H.lines.reduce((k,l)=>k+(l.table?l.table.rows.reduce((x,r)=>x+r.reduce((y,c)=>y+n(L.plain(c.content)),0),0):n(L.plain(l))),0); if(!H.lines.length||a<n(text)*0.8) H=Object.assign(H,{lines:null}); } }
  if(H&&(H.congThuc||H.hinh)) setTimeout(()=>toast((H.congThuc?H.congThuc+' '+t('công thức Equation'):'')+(H.congThuc&&H.hinh?', ':'')+(H.hinh?H.hinh+' '+t('hình'):'')+' '+t('trong đoạn chép không lấy được qua bộ nhớ tạm: gõ lại công thức bằng $…$, dán riêng từng hình.')),60);
  const lines=(H&&H.lines)||L.lineArr(text), dinhDang=H&&H.lines&&H.lines.some(l=>l.table||l.some(x=>x.t!=='text'||x.b||x.i||x.u)); let cat=false; lines.forEach(l=>{ if(l&&l.table&&'cat' in l.table){ cat=cat||l.table.cat; delete l.table.cat; } }); if(cat) toast(t('Bảng chỉ nhận tối đa 30 hàng, 12 cột; phần dư đã bỏ.'));
  const coChu=lines.filter(l=>l&&(l.table||L.plain(L.lineInl(l)).trim()));
  if(!coChu.length) return;
  const mot=coChu.length===1&&!coChu[0].table, chuThuong=mot&&!dinhDang&&(oBang||f==='sol'||b==='_header'||!L.hasStructure(coChu[0]));
  /* một dòng chữ thường: chèn như gõ (gộp bước hoàn tác, nhận dạng khi gõ vẫn chạy) */
  if(chuThuong||(oBang&&!dinhDang)){ document.execCommand('insertText',false,text.replace(/\s+/g,oBang?' ':' ').replace(oBang?/^\s+|\s+$/g:/[\r\n]+$/g,'')); return; }
  E.xoaChon(el); const c=E.readField(el), [left,right]=L.splitInl(c,E.caret(el));
  if(oBang||(mot&&!L.hasStructure(coChu[0])&&!(f==='para'&&!L.ilen(c)&&L.startsInQuestion(coChu)))){ const them=coChu.reduce((a,l,i)=>a.concat(i?L.txt(' '):[],l.table?L.txt(l.table.rows.map(r=>r.map(x=>L.plain(x.content)).join(' ')).join(' ')):L.lineInl(l)),[]), all=L.norm(left.concat(them,right)); E.xin({b:b,f:f,off:L.ilen(left)+L.ilen(L.norm(them))}); DE.commit(x=>E.setField(x,b,f,all),'Dán chữ'); return; }
  const truoc=soCau(DE.doc()); let r=null; E.xin({b:b,f:f,off:L.ilen(left)});
  DE.commit(x=>{ r=L.pasteLines(x,b,f,left,right,coChu); E.xin(r); },'Dán đề'); const them=soCau(DE.doc())-truoc; if(them>0) toast(t('Đã nhận dạng')+' '+them+' '+t('câu hỏi')+'.'); }
const soCau=d=>d.blocks.filter(x=>x.kind==='question').length;
L.lineArr=s=>String(s||'').replace(/\r\n?/g,'\n').split('\n');
pagesEl.addEventListener('paste',e=>{ const el=e.target.closest&&e.target.closest('.de-f'); if(el) onPaste(el,e); });
/* thả tệp ảnh vào trang đề; thả thứ khác thì không để trình duyệt tự chèn */
const SC=$('#deScroll');
SC.addEventListener('dragover',e=>{ if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files')){ e.preventDefault(); e.dataTransfer.dropEffect='copy'; } });
SC.addEventListener('drop',e=>{ const a=anhCua(e.dataTransfer), co=e.dataTransfer&&[...e.dataTransfer.types].includes('Files'); if(co) e.preventDefault(); else { if(e.target.closest&&e.target.closest('.de-f')) e.preventDefault(); return; }
  if(a.length&&DE.figure&&DE.figure.addImages) DE.figure.addImages(a,{x:e.clientX,y:e.clientY}); else toast(t('Chỉ thả được tệp ảnh vào đề.')); });
E.dan=dan;
})();
