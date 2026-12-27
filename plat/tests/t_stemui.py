import asyncio,os
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for name,vw in [('d',1440),('p',400)]:
            pg=await b.new_page(viewport={'width':vw,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e)))
            await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
            await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(300)
            await pg.evaluate("localStorage.setItem('phs.stem.tab',JSON.stringify('cat'));localStorage.setItem('phs.stem.lv',JSON.stringify('thcs'))")
            await pg.evaluate("location.hash='stem'"); await pg.wait_for_timeout(500)
            print(name,'đã bỏ TT86, Dự án mẫu',await pg.evaluate("!document.querySelector('#stemTab,#stemCat,#stemProj')"))
            await pg.click('#stemLv [data-k=thpt]'); await pg.wait_for_timeout(300)
            await pg.evaluate("BENCH.gotoBench('iot');BENCH.setLeft('cat')"); await pg.wait_for_timeout(500)
            print(name,'bench',await pg.evaluate("BENCH.S().bench+' '+BENCH.cur"),'cats',await pg.evaluate("[...document.querySelectorAll('#bdCat summary')].map(x=>x.textContent).join(' | ')"))
            await pg.screenshot(path=f'ui_shop_{name}.png',full_page=False)
            sw=await pg.evaluate("document.documentElement.scrollWidth"); print(name,'scrollW',sw)
            # switch to lab and back
            await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(500)
            print(name,'lab cur',await pg.evaluate("BENCH.cur"),'wrap in lab',await pg.evaluate("!!document.querySelector('#v-thi-nghiem #bdWrap')"))
            await pg.evaluate("location.hash='stem'"); await pg.wait_for_timeout(500)
            print(name,'stem cur',await pg.evaluate("BENCH.cur"),'wrap in stem',await pg.evaluate("!!document.querySelector('#stemShop #bdWrap')"))
            print(name,'ERR',errs[:5]); await pg.close()
        await b.close()
asyncio.run(main())
