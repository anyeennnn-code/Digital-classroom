import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1440,'height':950})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e))); pg.on('console',lambda m: errs.append(m.text[:300]))
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(500)
        await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(200)
        await pg.click('#labTabs [data-lt=tu]'); await pg.wait_for_timeout(400); await pg.click('#bdSubj [data-k=ly]'); await pg.wait_for_timeout(300)
        opts=await pg.evaluate("[...document.querySelectorAll('#bdTpl option')].filter(o=>o.value!=='').map(o=>[o.value,o.text])")
        v=[o for o in opts if sys.argv[1] in o[1]][0][0]
        await pg.select_option('#bdTpl',v); await pg.wait_for_timeout(500)
        for js in sys.argv[2:]:
            if js.startswith('wait'): await pg.wait_for_timeout(int(js[4:])); continue
            print(js[:60],'=>',await pg.evaluate(js))
        print('ERR',errs[:8]); await b.close()
asyncio.run(main())
