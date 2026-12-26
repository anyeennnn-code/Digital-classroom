import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1440,'height':950})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e)))
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(500)
        await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(200)
        await pg.click('#labTabs [data-lt=tu]'); await pg.wait_for_timeout(400); await pg.click('#bdSubj [data-k=ly]'); await pg.wait_for_timeout(300)
        opts=await pg.evaluate("[...document.querySelectorAll('#bdTpl option')].filter(o=>o.value!=='').map(o=>[o.value,o.text])")
        for name in sys.argv[1:]:
            parts=name.split('@'); key=parts[0]; act=parts[1] if len(parts)>1 else ''; w=int(parts[2]) if len(parts)>2 else 600
            v=[o for o in opts if key in o[1]][0][0]
            await pg.select_option('#bdTpl',v); await pg.wait_for_timeout(500)
            if act: await pg.click('#bdOut '+act)
            await pg.wait_for_timeout(w)
            await pg.evaluate("window.scrollTo(0,0)"); el=await pg.query_selector('#bdCv')
            await el.screenshot(path='z_'+v+'.png'); print(v,key)
        print('ERR',errs); await b.close()
asyncio.run(main())
