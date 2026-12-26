import asyncio,os
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
P=[('giác kế',['#clM']),('bên kia sông',['#clM2']),('Königsberg',[]),('Dijkstra',['#grEu']),('ngoại lệ',[])]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1440,'height':950})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e)))
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(400)
        await pg.evaluate("location.hash='mo-phong'"); await pg.wait_for_timeout(500)  # bàn Toán ở Mô phỏng từ phiên bản 79
        await pg.click('#mpSubj [data-k=toan]'); await pg.wait_for_timeout(400)
        names=await pg.evaluate("BENCH.def('toan').templates.map(t=>t[0])")
        for k,(sub,steps) in enumerate(P):
            i=[j for j,n in enumerate(names) if sub.lower() in n.lower()][0]
            await pg.evaluate(f'BENCH.loadTpl({i})'); await pg.wait_for_timeout(300)
            for sel in steps: await pg.click('#bdOut '+sel); await pg.wait_for_timeout(9000 if sel=='#grEu' else 200)
            if sub=='ngoại lệ':
                await pg.fill('#tkTxt','5,5 6 7 7 8 9 30'); await pg.click('#tkUse'); await pg.wait_for_timeout(200)
            print('==',names[i]); print('   ',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:500])
            el=await pg.query_selector('#bdCv'); await el.screenshot(path=f'dm_{k}.png')
        # switching to probability bench still works
        await pg.evaluate('BENCH.loadTpl(0)'); await pg.wait_for_timeout(200); await pg.click('#bdOut [data-run="100"]'); await pg.wait_for_timeout(200)
        print('PROB',(await pg.inner_text('#bdOut')).replace('\n',' | ')[-300:])
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
