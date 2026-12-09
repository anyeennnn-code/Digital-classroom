/* ===== Video – nguồn thư viện ngoài claude.ai (bản web) =====
   window.VIDEO_STORE: chọn theo PHS_CONFIG.video.backend. Hiện có 'supabase' (chỉ đọc, bảng videos, khóa publishable + RLS);
   sau này thêm 'api' (máy chủ công ty) mà không sửa video.js. Trên claude.ai (có window.claude) video.js dùng db / assets như cũ.
   Kế hoạch: docs/trien-khai-web/KE-HOACH.md mục 5. */
(function(){
const cfg=()=>{ const c=window.PHS_CONFIG&&window.PHS_CONFIG.video; return c&&typeof c==='object'?c:null; };
const https=s=>{ try{ return new URL(s).protocol==='https:'; }catch(e){ return false; } };
// Hàng của bảng → mục của thư viện (tên cột trang dùng: desc, at)
function row(r){ return { id:String(r.id), title:String(r.title||''), subject:String(r.subject||''), grade:String(r.grade||''), desc:String(r.descr||''),
  url:String(r.url||''), assetId:'', at:Date.parse(r.created_at)||0 }; }
const supabase={
  canEdit:false, canUpload:false,
  async list(){ const c=cfg(), ctl=window.AbortController?new AbortController():null, tm=ctl?setTimeout(()=>ctl.abort(),10000):0;
    try{ const r=await fetch(String(c.url).replace(/\/+$/,'')+'/rest/v1/videos?select=id,title,subject,grade,descr,url,created_at&order=created_at.desc&limit=500',
        { headers:{ apikey:c.key, Accept:'application/json' }, credentials:'omit', signal:ctl?ctl.signal:undefined });
      if(!r.ok) throw new Error('HTTP '+r.status);
      const a=await r.json(); return (Array.isArray(a)?a:[]).map(row).filter(it=>it.title&&https(it.url)); }
    finally{ clearTimeout(tm); } } };
window.VIDEO_STORE={ get(){ if(window.claude) return null; const c=cfg(); return c&&c.backend==='supabase'&&c.url&&c.key?supabase:null; }, _row:row };
})();
