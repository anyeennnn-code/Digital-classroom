"""Thí nghiệm ảo: mở lần lượt mọi bài mẫu của Vật lý, Hóa học, Sinh học (bấm ở thư viện bài, đúng như người dùng),
mỗi bài phải có tiêu đề đúng, khung kết quả có nội dung, bàn có thiết bị; không có lỗi JavaScript, sổ lỗi PHS trống.
Toán đã chuyển sang Mô phỏng (phiên bản 79). Chạy trong plat: python3 tests/t_bench.py [ly,hoa,sinh]"""
import asyncio, sys
from playwright.async_api import async_playwright
from _pwk import check, done, launch, page


async def main():
    errs = []
    async with async_playwright() as p:
        b = await launch(p)
        pg = await page(b, errs=errs)
        subj = sys.argv[1] if len(sys.argv) > 1 else 'ly,hoa,sinh'
        for sj in subj.split(','):
            await pg.click(f'#bdSubj [data-k={sj}]')
            await pg.wait_for_timeout(300)
            bad = []
            n = 0
            for bk in await pg.evaluate("Array.from(document.querySelectorAll('#bdBench button')).map(x=>x.dataset.k)"):
                await pg.click(f'#bdBench [data-k="{bk}"]')
                await pg.wait_for_timeout(150)
                names = await pg.evaluate("Array.from(document.querySelectorAll('#bdLib .lgrp.cur [data-lk=tpl]')).map(x=>[x.dataset.li,x.firstChild.textContent])")
                for li, name in names:
                    await pg.evaluate("i=>document.querySelector('#bdLib [data-lk=tpl][data-li=\"'+i+'\"]').click()", li)
                    await pg.wait_for_timeout(120)
                    o = await pg.evaluate("()=>({t:document.querySelector('#bdTitle').textContent, out:document.querySelector('#bdOut').innerText.trim().length, n:BENCH.S().items.filter(x=>x.bench===BENCH.S().bench).length, cur:document.querySelector('#bdLib [aria-current=true]')&&document.querySelector('#bdLib [aria-current=true]').firstChild.textContent})")
                    n += 1
                    if o['t'] != name or o['out'] < 10 or o['n'] < 1 or o['cur'] != name:
                        bad.append(f'{bk}/{name}: {o}')
            check(f'{sj}: mở {n} bài mẫu – tiêu đề đúng, mục đang mở được tô, khung kết quả có nội dung, bàn có thiết bị', n > 10 and not bad, ' | '.join(bad[:3]))
        logged = await pg.evaluate("['labcore','ly','hoa','sinh'].map(m=>PHS.errors(m).length).reduce((a,b)=>a+b,0)")
        check('Sổ lỗi PHS của labcore, ly, hoa, sinh trống', logged == 0, logged)
        check('Không có lỗi JavaScript', not errs, errs[:3])
        await b.close()
    done()

asyncio.run(main())
