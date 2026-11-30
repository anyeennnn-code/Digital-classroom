"""Ba cỡ màn hình (1440, 1200, 400 px): Thí nghiệm ảo, Mô phỏng (con lắc đơn), Cấu trúc phân tử, bài Sóng dừng, Hóa học, kho dụng cụ –
không cuộn ngang, không lỗi JavaScript; ảnh chụp u_<cỡ><bước>.png để xem bằng mắt. Chạy trong plat: python3 tests/t_ui3.py"""
import asyncio
from playwright.async_api import async_playwright
from _pwk import check, done, launch, page


async def main():
    async with async_playwright() as p:
        b = await launch(p)
        for W, H, tag in [(1440, 950, 'd'), (1200, 900, 'm'), (400, 860, 'p')]:
            errs = []
            pg = await page(b, W, H, errs=errs)
            sw = []
            await pg.screenshot(path=f'u_{tag}1.png'); sw.append(await pg.evaluate("document.documentElement.scrollWidth-innerWidth"))
            # mô phỏng con lắc đơn: từ phiên bản 79 nằm ở phân hệ Mô phỏng, từ phiên bản 96 chạy trên khung mới
            await pg.evaluate("location.hash='mo-phong'"); await pg.wait_for_timeout(600)
            await pg.click('#mpSubj [data-k=ly]'); await pg.wait_for_timeout(300)
            await pg.evaluate("document.querySelector('#v-mo-phong #mp2Lib [data-id=\"ly.song.con-lac-don\"]').click()"); await pg.wait_for_timeout(800)
            cur = await pg.evaluate("MPS2.cur"); sw.append(await pg.evaluate("document.documentElement.scrollWidth-innerWidth"))
            await pg.screenshot(path=f'u_{tag}2.png')
            await pg.evaluate("location.hash='phan-tu'"); await pg.wait_for_timeout(700)
            sw.append(await pg.evaluate("document.documentElement.scrollWidth-innerWidth")); await pg.screenshot(path=f'u_{tag}5.png')
            await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(600)
            await pg.evaluate("document.querySelector('#bdSubj [data-k=ly]').click()"); await pg.wait_for_timeout(200)
            await pg.evaluate("document.querySelector('#bdBench [data-k=song]').click()"); await pg.wait_for_timeout(200)
            await pg.evaluate("document.querySelector('#bdLib .lgrp.cur [data-lk=tpl]').click()"); await pg.wait_for_timeout(400)
            t = await pg.inner_text('#bdTitle'); sw.append(await pg.evaluate("document.documentElement.scrollWidth-innerWidth"))
            await pg.evaluate("document.querySelector('#bdSubj [data-k=hoa]').click()"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'u_{tag}3.png'); sw.append(await pg.evaluate("document.documentElement.scrollWidth-innerWidth"))
            await pg.evaluate("BENCH.setLeft('cat')"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'u_{tag}4.png'); sw.append(await pg.evaluate("document.documentElement.scrollWidth-innerWidth"))
            await pg.evaluate("BENCH.setLeft('lib')")
            check(f'{W} px: con lắc đơn mở ở Mô phỏng, bài bàn Sóng mở ở Thí nghiệm ảo, không cuộn ngang ở 6 màn, không lỗi JavaScript', cur == 'ly.song.con-lac-don' and len(t) > 3 and max(sw) <= 1 and not errs, [cur, t, sw, errs[:2]])
            await pg.close()
        await b.close()
    done()

asyncio.run(main())
