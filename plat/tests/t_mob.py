import asyncio,os
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':400,'height':800})
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w.html'); await pg.wait_for_timeout(500)
        await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(200)
        await pg.click('#labTabs [data-lt=tu]'); await pg.wait_for_timeout(400); await pg.click('#bdSubj [data-k=ly]'); await pg.wait_for_timeout(300)
        el=await pg.query_selector('#bdBench'); await el.scroll_into_view_if_needed(); 
        print(await pg.evaluate("[document.documentElement.scrollWidth, document.querySelector('#bdBench').scrollWidth, document.querySelector('#bdBench').clientWidth]"))
        await el.screenshot(path='mob.png'); await b.close()
asyncio.run(main())
