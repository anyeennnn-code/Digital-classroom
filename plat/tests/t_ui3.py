import asyncio,os
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for W,H,tag in [(1440,950,'d'),(1200,900,'m'),(400,860,'p')]:
            pg=await b.new_page(viewport={'width':W,'height':H})
            errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e))); pg.on('console',lambda m: errs.append('C:'+m.text[:200]) if m.type=='error' and 'net::' not in m.text else None)
            await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
            await pg.goto('file://'+D+'/w.html'); await pg.wait_for_timeout(500)
            await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f'u_{tag}1.png')
            sw=await pg.evaluate("document.documentElement.scrollWidth")
            # mô phỏng con lắc đơn: từ phiên bản 79 nằm ở phân hệ Mô phỏng
            await pg.evaluate("location.hash='mo-phong'"); await pg.wait_for_timeout(600)
            await pg.click('#mpSubj [data-k=ly]'); await pg.wait_for_timeout(300)
            await pg.click('#v-mo-phong #bdLib [data-id="ly.song.con-lac-don"]'); await pg.wait_for_timeout(800)
            sw=max(sw,await pg.evaluate("document.documentElement.scrollWidth"))
            await pg.screenshot(path=f'u_{tag}2.png')
            await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(600)
            await pg.click('#bdBench [data-k=song]'); await pg.wait_for_timeout(200)
            await pg.click('#bdLib .lgrp.cur [data-lk=tpl]'); await pg.wait_for_timeout(400)
            t=await pg.inner_text('#bdTitle')
            await pg.click('#bdSubj [data-k=hoa]'); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'u_{tag}3.png')
            await pg.click('#bdLeft [data-k=cat]'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'u_{tag}4.png')
            await pg.click('#bdLeft [data-k=lib]'); await pg.wait_for_timeout(200)
            print(tag,'scrollW',sw,'title',t,errs[:5]); await pg.close()
        await b.close()
asyncio.run(main())
