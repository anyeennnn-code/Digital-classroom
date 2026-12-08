/* ===== Góp ý – hàm thuần (docs/gop-y/SPEC-GOP-Y.md). Không chạm DOM, chạy được trong Node (tests/t_gopy.mjs).
   window.GOPY_LOGIC = { VIEWS, ROLES, GRADES, GRADES_GV, GRADES_HS, TYPES, MAX_ITEMS, MAX_BODY, MAX_BATCHES, uuid, isEmptyItem, prepare, validate, body,
                         canTry, backoffMs, capBatches, pendingItems, queueOnly, gradesOf, inviteDue, inviteAfterShow, viewOf } ===== */
(function(){
const VIEWS=['notemath','soan-de','mo-phong','phan-tu','thi-nghiem','stem','toan','video','may-tinh','khac'];
/* khối: học sinh chọn lớp 6–12 hoặc Khác; giáo viên chọn cấp đang dạy THCS / THPT (giáo viên quyết định 08/12/2026) */
const ROLES=['gv','hs'], GRADES_HS=['6','7','8','9','10','11','12','khac'], GRADES_GV=['thcs','thpt'], GRADES=GRADES_HS.concat(GRADES_GV), TYPES=['loi','de-xuat','noi-dung','khen'];
const gradesOf=role=>role==='gv'?GRADES_GV:role==='hs'?GRADES_HS:GRADES;
const MAX_ITEMS=VIEWS.length, MAX_BODY=1000, MAX_BATCHES=50;
const INVITE_FIRST=3, INVITE_STEP=3, INVITE_REMIND=2;

/* UUID v4: crypto.randomUUID khi có, không thì crypto.getRandomValues */
function uuid(cr){ cr=cr||(typeof crypto!=='undefined'?crypto:null);
  if(cr&&typeof cr.randomUUID==='function') try{ return cr.randomUUID(); }catch(e){}
  const b=new Uint8Array(16); if(cr&&cr.getRandomValues) cr.getRandomValues(b); else for(let i=0;i<16;i++) b[i]=Math.floor(Math.random()*256);
  b[6]=(b[6]&15)|64; b[8]=(b[8]&63)|128; const h=Array.from(b,x=>(x+256).toString(16).slice(1)).join('');
  return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20); }

/* phân hệ của mục 1 khi mở hộp: phân hệ đang mở, không có trong danh sách thì 'khac' (Phiếu học tập không có trong danh sách) */
const viewOf=v=>VIEWS.indexOf(v)>=0?v:'khac';
const clean=s=>String(s==null?'':s).trim();
/* mục hoàn toàn trống: chưa chọn sao, loại, chưa viết gì (không xét ô Phân hệ) */
const isEmptyItem=it=>!it||(!it.stars&&!it.type&&!clean(it.text));

/* bỏ các mục trống ở cuối phiếu (giữ ít nhất 1 mục) */
function prepare(items){ const L=(items||[]).slice(); while(L.length>1&&isEmptyItem(L[L.length-1])) L.pop(); return L; }

/* kiểm tra phiếu trước khi gửi. Trả { ok, items (đã bỏ mục cuối trống), errors:[{f:'role'|'grade'|'view'|'stars'|'type'|'text', i}] } */
function validate(role,grade,items){ const L=prepare(items), E=[];
  if(ROLES.indexOf(role)<0) E.push({f:'role'}); if(gradesOf(role).indexOf(String(grade))<0) E.push({f:'grade'});
  const seen={};
  L.forEach((it,i)=>{ it=it||{};
    if(VIEWS.indexOf(it.view)<0||seen[it.view]) E.push({f:'view',i:i}); else seen[it.view]=1;
    if(!(it.stars>=1&&it.stars<=5&&Math.round(it.stars)===it.stars)) E.push({f:'stars',i:i});
    if(TYPES.indexOf(it.type)<0) E.push({f:'type',i:i});
    if(clean(it.text).length>MAX_BODY) E.push({f:'text',i:i}); });
  if(!L.length) E.push({f:'view',i:0});
  if(L.length>MAX_ITEMS) E.push({f:'items'});
  return {ok:!E.length, items:L, errors:E}; }

/* dựng phiếu đóng băng (một lần): mã phiếu và mã từng mục cố định, gửi lại luôn dùng cùng mã */
function freeze(o){ return { batch_id:o.uuid(), role:o.role, grade:String(o.grade), lang:o.lang==='en'?'en':'vi', app_version:String(o.app_version||'').slice(0,40),
  items:o.items.map(it=>({id:o.uuid(), view:it.view, stars:it.stars, type:it.type, body:clean(it.text).normalize('NFC').slice(0,MAX_BODY)})),
  state:'queued', tries:0, lastTry:0, until:0, at:o.now }; }

/* thân yêu cầu POST /api/feedback (Spec 1 mục 7) */
function body(b,device,website){ return { batch_id:b.batch_id, role:b.role, grade:b.grade, lang:b.lang, app_version:b.app_version, device:device, website:website||'',
  items:b.items.map(it=>({id:it.id, view:it.view, stars:it.stars, type:it.type, body:it.body})) }; }

/* lùi thời gian khi gửi bù: min(2^tries, 60) phút */
const backoffMs=tries=>Math.min(Math.pow(2,tries||0),60)*60000;
function canTry(b,now,force){ if(!b||b.state!=='queued') return false; if(b.until&&now<b.until) return false; if(force) return true;
  if(!b.tries) return true; return now>=(b.lastTry||0)+backoffMs(b.tries); }

/* máy người dùng không lưu góp ý đã gửi (giáo viên quyết định 08/12/2026): chỉ giữ phiếu đang chờ gửi; dùng cả khi đọc dữ liệu cũ */
const queueOnly=L=>(Array.isArray(L)?L:[]).filter(b=>b&&b.state==='queued'&&Array.isArray(b.items));
/* giữ tối đa 50 phiếu: bỏ phiếu cũ nhất đã gửi / không hợp lệ trước; phiếu đang chờ không bị bỏ */
function capBatches(L,max){ max=max||MAX_BATCHES; L=(L||[]).slice().sort((a,b)=>(a.at||0)-(b.at||0));
  while(L.length>max){ const k=L.findIndex(b=>b.state!=='queued'); if(k<0) break; L.splice(k,1); } return L; }
const pendingItems=L=>(L||[]).filter(b=>b.state==='queued').reduce((s,b)=>s+b.items.length,0);

/* lời mời góp ý chủ động (Spec 1 mục 5.9): lần mở thứ 3; mỗi lần hiện coi như “Để sau” (hỏi lại sau 3 lần mở, tối đa 2 lần nhắc);
   Góp ý ngay / đã gửi thành công → 'done'; Không hỏi lại → 'never' */
function inviteDue(ask,opens){ if(ask==='done'||ask==='never') return false;
  if(!ask||typeof ask!=='object') return opens>=INVITE_FIRST;
  return ask.left>0&&opens>=ask.next; }
function inviteAfterShow(ask,opens){ const left=(!ask||typeof ask!=='object')?INVITE_REMIND:ask.left-1; return {next:opens+INVITE_STEP, left:Math.max(0,left)}; }

const L={VIEWS,ROLES,GRADES,GRADES_GV,GRADES_HS,TYPES,gradesOf,queueOnly,MAX_ITEMS,MAX_BODY,MAX_BATCHES,uuid,viewOf,isEmptyItem,prepare,validate,freeze,body,backoffMs,canTry,capBatches,pendingItems,inviteDue,inviteAfterShow};
(typeof window!=='undefined'?window:globalThis).GOPY_LOGIC=L;
})();
