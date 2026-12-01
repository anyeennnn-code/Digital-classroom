# Thử cô lập: mỗi trang w_<module>.html có đúng một module bị chèn lỗi. Dựng trước bằng: python3 build.py --iso
import asyncio,os,sys,json
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
VIEWS=['notemath','soan-de','mo-phong','phan-tu','thi-nghiem','stem','toan','video','may-tinh','phieu']
MODS=['none']+[m['id'] for m in json.load(open(os.path.join(D,'modules.json'),encoding='utf-8'))]
if len(sys.argv)>1: MODS=sys.argv[1].split(',')
async def main():
    async with async_playwright() as p:
        import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from _pwk import launch   # Chromium của Python lệch bản thì dùng /opt/pw-browsers/chromium
        b=await launch(p)
        for g in MODS:
            pg=await b.new_page(viewport={'width':1280,'height':900}); errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)[:90]))
            await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
            await pg.goto('file://'+D+f'/w_{g}.html'); await pg.wait_for_timeout(500)
            bad=await pg.evaluate("window.__BAD||'(core)'")
            res=[]
            for v in VIEWS:
                await pg.evaluate(f"location.hash='{v}'"); await pg.wait_for_timeout(350)
                info=await pg.evaluate(f"""(()=>{{ const el=document.getElementById('v-{v}'); if(!el) return 'không có'; const m=el.querySelector('.msg.bad[role=alert]'); const n=el.innerText.length; const cv=document.querySelector('#v-{v} canvas, #v-{v} iframe'); return (el.hidden?'ẩn':'hiện')+(m?' BÁO LỖI':'')+' '+n; }})()""")
                res.append(v+':'+info)
            # thử bàn thí nghiệm: số môn còn chọn được
            await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(300)
            subj=await pg.evaluate("[...document.querySelectorAll('#bdSubj button')].map(b=>b.dataset.k).join(',')")
            print('==',g,'| lỗi:',bad,'| môn:',subj); print('  ',' ; '.join(res)); print('   pageerrors:',errs[:4])
            await pg.close()
        await b.close()
asyncio.run(main())
