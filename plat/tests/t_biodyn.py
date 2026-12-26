import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
# (template name substring, list of (selector, wait ms))
P=[('thành phần hóa học',[('[data-bc=p]',0),('[data-bc=b]',0),('[data-bc=s]',0),('[data-bc=l]',0)],),
 ('Sinh trưởng của quần thể',[('#cuGo',9000)]),
 ('Đếm khuẩn lạc',[('[data-pe]',300)]),
 ('kháng sinh',[('[data-pe]',300)]),
 ('sữa chua',[('#feGo',6000)]),
 ('thoát hơi nước',[('#poGo',3000),('#poRec',100)]),
 ('sắc kí',[('#chGo',8000)]),
 ('tinh bột ở lá',[('#lsNext',100),('#lsNext',100),('#lsNext',100),('#lsNext',100)]),
 ('hạt nảy mầm',[('#sjGo',5000),('#sjSp',100)]),
 ('Thủy canh',[('#hyGo',9000)]),
 ('Hướng sáng',[('#trGo',5000)]),
 ('huyết áp',[('#bpGo',100),('#bpGo',100)]),
 ('tim ếch',[('[data-ht=adr]',3000)]),
 ('dung tích sống',[('[data-sp=n]',100),('[data-sp=in]',3000)]),
 ('Tách chiết DNA',[('#dnNext',100),('#dnNext',100),('#dnNext',100),('#dnNext',100)]),
 ('Morgan',[('#flGo',200)]),('giới tính',[('#flGo',200)]),('phả hệ',[('#peAns',200)]),
 ('Hardy',[('#hwGo',300)]),
 ('Shannon',[('#fqGo',300)]),
 ('thả – bắt lại',[('#pdA',100),('#pdB',100)]),
 ('bể thủy sinh',[('#tkGo',9000)]),
 ('bướm',[('#moGo',300)])]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1440,'height':950})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e)))
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(400)
        await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(300)
        await pg.click('#bdSubj [data-k=sinh]'); await pg.wait_for_timeout(300)
        names=await pg.evaluate("BENCH.def('sinh').templates.map(t=>t[0])")
        for k,(sub,steps) in enumerate(P):
            i=[j for j,n in enumerate(names) if sub.lower() in n.lower()][0]
            await pg.evaluate(f'BENCH.loadTpl({i})'); await pg.wait_for_timeout(300)
            for sel,w in steps:
                for el in (await pg.query_selector_all('#bdOut '+sel))[:1]: await el.click()
                await pg.wait_for_timeout(w+150)
            print('==',names[i]); print('   ',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:420])
            await pg.screenshot(path=f'd_bio_{k}.png',clip={'x':0,'y':0,'width':1440,'height':950})
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
