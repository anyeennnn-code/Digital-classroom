"""Tạo bản web (Vercel) từ dist/ đã dựng: python3 build.py && python3 dich_web.py

  Kết quả ở dist_vercel/ (không đụng tới dist/ – bản claude.ai giữ nguyên từng byte).
  - index.html: thêm khung tài liệu HTML, window.PHS_CONFIG (giá trị công khai trong dich/vercel.json),
    dải thông báo "Bản web thử nghiệm" (hiện một lần).
  - toanpad.html, emu/… (theo dist/kem.json): chép; thẻ meta bitex-export-origins của bản giả lập
    đổi thành origin của bản web (cổng xuất dữ liệu BITEX chỉ trả lời các origin này).
  - rieng-tu.html: chính sách quyền riêng tư.
  Origin lấy từ dich/vercel.json (mục "origins") cộng biến môi trường Vercel đặt lúc dựng:
  VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL, VERCEL_URL. Kế hoạch: docs/trien-khai-web/KE-HOACH.md.

python3 dich_web.py --dich congty → dist_congty/ cho máy chủ công ty (cấu hình dich/congty.json, không đọc biến Vercel):
  không có dải thông báo thử nghiệm và nhãn "Bản minh họa", trang quyền riêng tư theo đơn vị vận hành.
  Thường không gọi trực tiếp mà qua tools/dong_goi_congty.py.
"""
import os, sys, json, re, shutil, html
os.chdir(os.path.dirname(os.path.abspath(__file__)))
DICH = sys.argv[sys.argv.index('--dich') + 1] if '--dich' in sys.argv else 'vercel'
if DICH not in ('vercel', 'congty'): sys.exit('--dich nhận vercel hoặc congty')
CONGTY = DICH == 'congty'
SRC, OUT = 'dist', 'dist_' + DICH

cfg = json.load(open('dich/%s.json' % DICH, encoding='utf-8'))
if not os.path.isfile(os.path.join(SRC, 'index.html')): sys.exit('Chưa có dist/index.html: chạy python3 build.py trước.')

origins = list(cfg.get('origins', []))
for k in () if CONGTY else ('VERCEL_PROJECT_PRODUCTION_URL', 'VERCEL_BRANCH_URL', 'VERCEL_URL'):
    v = os.environ.get(k, '').strip()
    if v: origins.append(v if v.startswith('https://') else 'https://' + v)
origins = sorted(set(o.rstrip('/') for o in origins))
for o in origins:
    if not re.fullmatch(r'https://[a-z0-9.-]+', o): sys.exit('Origin không hợp lệ: ' + o)

shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)

# ---- index.html ----
conf = {k: cfg[k] for k in ('target', 'version', 'feedback', 'video', 'frameAncestors') if k in cfg}
conf_js = json.dumps(conf, ensure_ascii=False).replace('</', '<\\/')
NOTICE = r"""<script>/* Dải thông báo bản web (chỉ bản Vercel, hiện một lần; store phs.web.notice) */
(function(){ var K='phs.web.notice'; try{ if(localStorage.getItem(K)) return; }catch(e){ return; }
  function show(){ if(window.PHS_FRAMED) return; var en=false; try{ en=JSON.parse(localStorage.getItem('phs.lang')||'""')==='en'; }catch(e){}
    var d=document.createElement('div'); d.id='webNotice'; d.setAttribute('role','status');
    var moi=document.documentElement.classList.contains('gdm'); d.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;max-width:min(640px,calc(100vw - 24px));box-sizing:border-box;display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:10px;background:'+(moi?'#063A6E':'#0F2A4C')+';color:#fff;font:14px/1.45 '+(moi?'"IBM Plex Sans",':'"Plus Jakarta Sans",')+'system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25)'+(moi?';border:1px solid rgba(255,255,255,.35);border-radius:22px':'');
    var t=document.createElement('span'); t.style.flex='1';
    t.textContent=en?'Trial web version: your notes, exams and saved work are stored on this device only and are separate from the claude.ai version. Download files to keep them.':'Bản web thử nghiệm: sổ, đề, bài đã lưu chỉ nằm trên máy này và tách riêng với bản trên claude.ai. Hãy tải tệp về để giữ.';
    var b=document.createElement('button'); b.type='button'; b.textContent=en?'Got it':'Đã hiểu';
    b.style.cssText='flex:none;border:0;border-radius:8px;padding:8px 14px;background:#fff;color:#0F2A4C;font:600 14px inherit;cursor:pointer'+(moi?';min-height:44px;border-radius:999px;padding:8px 18px;font-size:14px;font-weight:600;color:#063A6E':'');
    b.onclick=function(){ try{ localStorage.setItem(K,'1'); }catch(e){} d.remove(); };
    d.appendChild(t); d.appendChild(b); document.body.appendChild(d); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',show); else show(); })();
</script>"""
body = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
def thay(t, a, b):
    if t.count(a) != 1: sys.exit('Cần đúng một chỗ, thấy %d: %s' % (t.count(a), a[:80]))
    return t.replace(a, b)
if CONGTY:
    NOTICE = ''
    body = thay(body, '<span class="pill">Bản minh họa</span>', '')
page = ('<!doctype html><html lang="vi"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<script>window.PHS_CONFIG=' + conf_js + ';</script></head><body>'
        + body + NOTICE + '</body></html>')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page)

# ---- toanpad.html, tệp kèm ----
shutil.copy2(os.path.join(SRC, 'toanpad.html'), os.path.join(OUT, 'toanpad.html'))
kem = json.load(open(os.path.join(SRC, 'kem.json'), encoding='utf-8'))
META = re.compile(r'(<meta\s+name="bitex-export-origins"\s+content=")[^"]*(")')
changed = 0
for rel in kem:
    s, d = os.path.join(SRC, rel), os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(d), exist_ok=True)
    if rel.endswith('/index.html') and rel.startswith('emu/'):
        t = open(s, encoding='utf-8').read()
        t2, n = META.subn(lambda m: m.group(1) + html.escape(' '.join(origins), quote=True) + m.group(2), t)
        if n != 1: sys.exit('Không thấy thẻ meta bitex-export-origins trong ' + rel)
        open(d, 'w', encoding='utf-8').write(t2); changed += 1
    else:
        shutil.copy2(s, d)
json.dump(kem, open(os.path.join(OUT, 'kem.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---- rieng-tu.html ----
# giao diện mới bật mặc định (shell.html) thì trang quyền riêng tư dùng phông, màu mới
MOI = 'Object.assign({giao_dien_moi:true}' in body
def mau_moi(t):
    if not MOI: return t
    for a, b in (('<style>', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@112,700&family=IBM+Plex+Sans:wght@400;600;700&display=swap">\n<style>'),
        ('body{margin:0;background:#F5F7FA;color:#1B2433;font:16px/1.6 "Plus Jakarta Sans"', 'body{margin:0;min-height:100vh;background:linear-gradient(155deg,#7FB2DF 0%,#A9CDEC 45%,#6FA6D8 100%) fixed;color:#13232D;font:16px/1.6 "IBM Plex Sans"'),
        ('main{max-width:760px;margin:0 auto;padding:32px 20px 48px}', 'main{max-width:760px;margin:0 auto;padding:32px clamp(20px,4vw,40px) 48px;background:#F3F8FD;box-sizing:border-box}'),
        ('h1{font-size:26px;margin:0 0 4px;color:#0F2A4C}', 'h1{font:700 28px/1.2 Archivo,"IBM Plex Sans",sans-serif;text-transform:uppercase;margin:0 0 4px;color:#06335F}'),
        ('margin:28px 0 6px;color:#0F2A4C}', 'margin:28px 0 6px;color:#06335F}'), ('.sub{color:#5B6575', '.sub{color:#3A5163'), ('a{color:#1A63D6}', 'a{color:#0B5CA8}'), ('#D9DEE7', '#B9CEE0'),
        ('body{background:#0E1420;color:#E6EBF2}', 'body{background:linear-gradient(155deg,#0A2C4D 0%,#0B1C2B 50%,#0C3A66 100%) fixed;color:#E9F0F3} main{background:#142636}'),
        ('h1,h2{color:#BFD3F2}', 'h1,h2{color:#F1F7FC}'), ('.sub{color:#9AA6B8}', '.sub{color:#AFC3D4}'), ('a{color:#7DB0FF}', 'a{color:#A8D6F5}'), ('#2A3446', '#2C475E')):
        t = thay(t, a, b)
    return t
if not CONGTY: open(os.path.join(OUT, 'rieng-tu.html'), 'w', encoding='utf-8').write(mau_moi(open('dich/rieng-tu.html', encoding='utf-8').read()))
else:
    e = lambda k, trong: html.escape(cfg.get(k) or trong)
    dv, lh, ng = e('don_vi', '[ĐƠN VỊ VẬN HÀNH]'), e('lien_he', '[ĐẦU MỐI LIÊN HỆ]'), e('ngay_rieng_tu', '[NGÀY]')
    if cfg['gop_y'] == 'supabase': noi, noi_en = 'Supabase (máy chủ ở Singapore)', 'Supabase (Singapore)'
    elif cfg['gop_y'] == 'congty': noi, noi_en = 'máy chủ của ' + dv, 'the servers of ' + dv
    else: sys.exit('gop_y nhận supabase hoặc congty')
    t = mau_moi(open('dich/rieng-tu.html', encoding='utf-8').read())
    for a, b in (
        ('BITEX EduHub (bản web)</title>', 'BITEX EduHub</title>'),
        ('BITEX EduHub – bản web thử nghiệm. Cập nhật ngày 09/12/2026.', 'BITEX EduHub. Cập nhật ngày ' + ng + '.'),
        ('Bản web này do An Yênnn vận hành với tư cách cá nhân. Mọi câu hỏi, yêu cầu về dữ liệu xin gửi qua nút <b>Góp ý</b> trên trang.', 'Trang do ' + dv + ' vận hành. Mọi câu hỏi, yêu cầu về dữ liệu xin gửi tới: ' + lh + '.'),
        ('<li>Không lưu địa chỉ IP, không lưu chuỗi nhận dạng trình duyệt đầy đủ.</li>', '<li>Không lưu địa chỉ IP hay chuỗi nhận dạng trình duyệt đầy đủ cùng góp ý. Nhật ký truy cập của máy chủ web có địa chỉ IP, dùng để vận hành, bảo mật và được giữ tối đa 14 ngày.</li>'),
        ('Dữ liệu ở bản web tách riêng với bản trên claude.ai; xóa', 'Xóa'),
        ('Nơi lưu: Supabase (máy chủ ở Singapore).', 'Nơi lưu: ' + noi + '.'),
        ('BITEX EduHub – trial web version. Updated 9 December 2026.', 'BITEX EduHub. Updated ' + ng + '.'),
        ('This web version is run by An Yênnn as an individual. Please send questions or data requests through the <b>Feedback</b> button.', 'This site is run by ' + dv + '. Please send questions or data requests to: ' + lh + '.'),
        ('No IP addresses or full user-agent strings are stored.', 'No IP addresses or full user-agent strings are stored with feedback. Web server access logs contain IP addresses, are used for operations and security, and are kept for at most 14 days.'),
        ('They are separate from the claude.ai version; clearing', 'Clearing'),
        ('Stored with Supabase (Singapore);', 'Stored on ' + noi_en + ';'),
    ): t = thay(t, a, b)
    open(os.path.join(OUT, 'rieng-tu.html'), 'w', encoding='utf-8').write(t)

print('%s/: %d tệp kèm, %d bản giả lập, origin: %s' % (OUT, len(kem), changed, ', '.join(origins) or '(chưa có)'))
