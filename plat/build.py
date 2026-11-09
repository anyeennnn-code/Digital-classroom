"""Dựng Phòng Học Số từ các module trong plat/modules/<id>/ (mỗi module có module.json).

  python3 build.py                 dist/index.html, dist/toanpad.html (ghép từ modules/toanpad/src/), dist/w.html (bản bọc để kiểm thử), dist/tpcore.js (cho tests/t_core*.js)
  python3 build.py --only ly       thêm dist/m_ly.html: chỉ gồm module ly và các module nó phụ thuộc (để sửa lỗi riêng)
  python3 build.py --only all      dựng m_<id>.html cho mọi module
  python3 build.py --bo calc       thêm dist/bo_calc/index.html (+ toanpad.html): bản không có các module đã nêu (và module cần chúng); bản gốc giữ nguyên
  python3 build.py --iso           thêm dist/w_<id>.html: bản có module <id> bị chèn lỗi cú pháp (cho tests/t_iso.py)
  BREAK=<id> python3 build.py      chèn lỗi vào module <id> ngay trong index.html (chỉ để thử, đừng xuất bản)
"""
import os,sys,json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
MD='modules'

def load_modules():
    mods=[]
    for d in sorted(os.listdir(MD)):
        p=os.path.join(MD,d,'module.json')
        if not os.path.isfile(p): continue
        m=json.load(open(p,encoding='utf-8-sig')); m['dir']=os.path.join(MD,d)
        if m['id']!=d: sys.exit(f'Lỗi: {p} có id "{m["id"]}" khác tên thư mục "{d}".')
        mods.append(m)
    mods.sort(key=lambda m:(m['order'],m['id']))
    ids=[m['id'] for m in mods]; pos={k:i for i,k in enumerate(ids)}; errs=[]
    for m in mods:
        for f in m['files']+([m['html']] if m.get('html') else [])+([m['toanpad']['trang']]+m['toanpad']['nguon'] if m.get('toanpad') else []):
            if not os.path.isfile(os.path.join(m['dir'],f)): errs.append(f'{m["id"]}: thiếu tệp {f}')
        for dep in m['deps']:
            if dep not in pos: errs.append(f'{m["id"]}: phụ thuộc module không tồn tại "{dep}"')
            elif pos[dep]>pos[m['id']]: errs.append(f'{m["id"]}: phụ thuộc "{dep}" nhưng "{dep}" nạp sau (tăng order của {m["id"]})')
    if errs: sys.exit('Lỗi khai báo module:\n  '+'\n  '.join(errs))
    return mods

def closure(mods,ids):
    by={m['id']:m for m in mods}; need=set()
    def add(k):
        if k in need: return
        need.add(k); [add(d) for d in by[k]['deps']]
    for k in ids: add(k)
    return [m for m in mods if m['id'] in need]

def code(m,f):
    # đọc một tệp mã của module; "thay" trong module.json: các cặp [chuỗi cũ, chuỗi mới] đổi khi ghép (tinhtoan đổi tên lớp của ToánPad)
    s=open(os.path.join(m['dir'],f),encoding='utf-8').read()
    for a,b in m.get('thay',[]): s=s.replace(a,b)
    return s

def toanpad(mods):
    # ToánPad: ghép src/trang.html với các tệp .js trong src/ (thứ tự theo module.json) thành một trang
    m=next(x for x in mods if x['id']=='toanpad'); t=m['toanpad']
    js=''.join(open(os.path.join(m['dir'],f),encoding='utf-8').read() for f in t['nguon'])
    return open(os.path.join(m['dir'],t['trang']),encoding='utf-8').read().replace('<!--MA_TOANPAD-->','<script>'+js+'</script>')

def script(m,broken):
    js=''.join('\n/* ---- '+m['id']+'/'+f+' ---- */\n'+code(m,f) for f in m['files'])
    if broken: js+='\n@@ lỗi thử nghiệm @@\n'
    g=repr(m['id']); deps=m['deps']
    # thiếu module nền thì dừng hẳn module này (không chạy nửa chừng), ghi lý do để báo đúng chỗ
    chk=('if(!['+','.join(repr(d) for d in deps)+'].every(d=>window.__MOD[d])){ window.__DEPFAIL['+g+']=['+','.join(repr(d) for d in deps)+'].filter(d=>!window.__MOD[d]).join(", "); throw new Error("Module "+'+g+'+" tạm dừng vì module nền lỗi: "+window.__DEPFAIL['+g+']); }\n') if deps else ''
    return '<script>\n"use strict";\n/* ===== module '+m['id']+' · '+m['name']+' ===== */\n'+chk+js+'\n;window.__MOD['+g+']=1;\n</script>\n'

POST='''<script>
"use strict";
(function(){ const G=%s; window.__MODS=G; const name=k=>(G.find(x=>x[0]===k)||[k,k])[1], bad=G.filter(x=>!window.__MOD[x[0]]);
  if(bad.some(x=>x[0]==='core')){ document.body.insertAdjacentHTML('afterbegin','<div role="alert" style="margin:16px;padding:14px 16px;border-radius:10px;background:#FDECEA;color:#8A1C12;font:15px system-ui">Lõi nền tảng đang gặp lỗi nên Phòng Học Số chưa chạy được. Vui lòng tải lại trang hoặc báo cho người quản trị.</div>'); return; }
  document.querySelectorAll('#side a[data-v]').forEach(a=>{ if(!document.getElementById('v-'+a.dataset.v)) a.hidden=true; });
  const byView={}; bad.forEach(x=>{ if(x[2]) (byView[x[2]]=byView[x[2]]||[]).push(x); });
  Object.keys(byView).forEach(v=>{ const el=document.getElementById('v-'+v); if(!el) return;
    const L=byView[v], broken=L.filter(x=>!window.__DEPFAIL[x[0]]), wait={}, part=v==='thi-nghiem'?'Phần ':'Phân hệ ';
    L.filter(x=>window.__DEPFAIL[x[0]]).forEach(x=>{ const k=window.__DEPFAIL[x[0]]; (wait[k]=wait[k]||[]).push(x[1]); });
    let t=''; if(broken.length) t+=part+broken.map(x=>x[1]).join(', ')+' đang gặp lỗi và tạm thời không dùng được. ';
    Object.keys(wait).forEach(k=>{ t+=part+wait[k].join(', ')+' tạm dừng vì '+k.split(', ').map(name).join(', ')+' đang gặp lỗi. '; });
    const d=document.createElement('p'); d.className='msg bad'; d.setAttribute('role','alert'); d.textContent=t+'Các phân hệ khác vẫn hoạt động bình thường.'; el.insertBefore(d,el.children[1]||null); });
  window.__BAD=bad.map(x=>x[0]); if(bad.length) console.error('Module lỗi:',window.__BAD.join(', '));
  try{ route(); }catch(e){ console.error(e); } })();
</script>
'''

def page(mods,broken=''):
    shell=open('shell.html',encoding='utf-8').read()
    views=''.join(open(os.path.join(m['dir'],m['html']),encoding='utf-8').read() for m in mods if m.get('html'))
    meta=json.dumps([[m['id'],m['name'],m.get('view')] for m in mods],ensure_ascii=False)
    pre='<script>\nwindow.__MOD={}; window.__DEPFAIL={};\n</script>\n'
    return shell.replace('<!--VIEWS-->',views)+pre+''.join(script(m,m['id']==broken) for m in mods)+POST%meta

def wrap(html): return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+html+'</body></html>'

def main():
    mods=load_modules(); args=sys.argv[1:]; os.makedirs('dist',exist_ok=True)
    out=page(mods,os.environ.get('BREAK',''))
    open('dist/index.html','w',encoding='utf-8').write(out)
    open('dist/w.html','w',encoding='utf-8').write(wrap(out))
    open('dist/_all.js','w',encoding='utf-8').write('"use strict";\n'+''.join(code(m,f) for m in mods for f in m['files']))
    open('dist/tpcore.js','w',encoding='utf-8').write(''.join(code(m,f) for m in mods if m['id']=='tinhtoan' for f in m['files']))
    open('dist/modules.json','w',encoding='utf-8').write(json.dumps([{k:m[k] for k in ('id','name','order','view','deps','files','tests')} for m in mods],ensure_ascii=False,indent=1))
    # ToánPad chạy bên trong nền tảng: nhận lệnh từ các phân hệ khác
    tp=toanpad(mods)
    hook="""
window.addEventListener('message',e=>{ const d=e.data; if(!d||typeof d!=='object'||!d.toanpad) return;
  try{ if(d.toanpad==='graph'){ show('graph'); addFunc(String(d.expr)); }
    else if(d.toanpad==='cas'){ show('cas'); const i=$('#casIn'); if(i) i.value=String(d.cmd); runCmd(String(d.cmd)); }
    else if(d.toanpad==='tab'){ show(String(d.tab)); } }catch(err){ console.error(err); } });
"""
    k=tp.rindex('})();'); tp=tp[:k]+hook+tp[k:]
    open('dist/toanpad.html','w',encoding='utf-8').write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0">'+tp+'</body></html>')
    if '--only' in args:
        want=args[args.index('--only')+1]; ids=[m['id'] for m in mods] if want=='all' else want.split(',')
        for k in ids:
            if k not in [m['id'] for m in mods]: sys.exit(f'Không có module "{k}".')
            open(f'dist/m_{k}.html','w',encoding='utf-8').write(wrap(page(closure(mods,[k]))))
    if '--iso' in args:
        open('dist/w_none.html','w',encoding='utf-8').write(wrap(page(mods)))
        for m in mods: open(f'dist/w_{m["id"]}.html','w',encoding='utf-8').write(wrap(page(mods,m['id'])))
    if '--bo' in args:
        bo=args[args.index('--bo')+1].split(',')
        for k in bo:
            if k not in [m['id'] for m in mods]: sys.exit(f'Không có module "{k}".')
        keep=[m for m in mods if m['id'] not in bo]
        while True:  # bỏ luôn module cần đến module đã bỏ
            ids={m['id'] for m in keep}; k2=[m for m in keep if all(d in ids for d in m['deps'])]
            if len(k2)==len(keep): break
            keep=k2
        d='dist/bo_'+'_'.join(bo); os.makedirs(d,exist_ok=True)
        ten={'calc':'không có máy tính'}; nhan=', '.join(ten.get(k,'không có '+k) for k in bo)
        open(d+'/index.html','w',encoding='utf-8').write(page(keep).replace('<title>Phòng Học Số</title>','<title>Phòng Học Số – '+nhan+'</title>',1))
        open(d+'/toanpad.html','w',encoding='utf-8').write(open('dist/toanpad.html',encoding='utf-8').read())
        print('  bỏ:',', '.join(m['id'] for m in mods if m not in keep),'→',d+'/index.html')
    for m in mods: print(f'  {m["id"]:<10} {m["name"]:<40} cần: {", ".join(m["deps"]) or "—"}')
    print(len(out),len(tp))

main()
