# Kiểm thử trên điện thoại (rộng 400 px): nút menu mở/đóng danh sách phân hệ, bàn thí nghiệm của Thí nghiệm ảo và Xưởng STEM
# không làm trang cuộn ngang (hàng chủ đề #bdBench tự cuộn bên trong), khung STEM chỉ hiện đồ thị khi đã bấm Bắt đầu ghi.
# Chạy trong plat sau python3 build.py:  python3 tests/t_mob.py   (in "OK n/n"; mob_*.png là ảnh chụp để xem)
import asyncio,os
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
res=[]
def check(name,ok,detail=''):
    res.append(bool(ok)); print(('✔ ' if ok else '✘ ')+name+('' if ok or not detail else ' — '+str(detail)))
async def main():
    async with async_playwright() as p:
        import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from _pwk import launch   # Chromium của Python lệch bản thì dùng /opt/pw-browsers/chromium
        b=await launch(p); pg=await b.new_page(viewport={'width':400,'height':800})
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(600)
        # menu
        check('Nút menu hiện ở 400 px', await pg.is_visible('#menuBtn'))
        check('Danh sách phân hệ ẩn khi chưa mở menu', not await pg.is_visible('#side a[data-v=stem]'))
        await pg.click('#menuBtn'); await pg.wait_for_timeout(150)
        check('Bấm menu: danh sách phân hệ hiện ra', await pg.is_visible('#side a[data-v=thi-nghiem]'))
        await pg.click('#side a[data-v=thi-nghiem]'); await pg.wait_for_timeout(700)
        check('Chọn phân hệ: chuyển trang và đóng menu', (await pg.evaluate('location.hash'))=='#thi-nghiem' and not await pg.is_visible('#side a[data-v=stem]'))
        # Thí nghiệm ảo
        await pg.click('#bdSubj [data-k=ly]'); await pg.wait_for_timeout(400)
        w=await pg.evaluate("[document.documentElement.scrollWidth, document.querySelector('#bdBench').scrollWidth, document.querySelector('#bdBench').clientWidth]")
        check('Thí nghiệm ảo: trang không cuộn ngang', w[0]<=400, w)
        check('Thí nghiệm ảo: hàng chủ đề nằm trên một dòng, tự cuộn bên trong', w[1]>w[2] and (await pg.evaluate("document.querySelector('#bdBench').getBoundingClientRect().height"))<60, w)
        el=await pg.query_selector('#bdWrap'); await el.screenshot(path='mob_thinghiem.png')
        # Xưởng STEM
        await pg.evaluate("location.hash='stem'"); await pg.wait_for_timeout(900)
        sw=await pg.evaluate('document.documentElement.scrollWidth')
        check('STEM: trang không cuộn ngang', sw<=400, sw)
        n0=await pg.locator('#bdOut canvas.chart').count()
        check('STEM: chưa ghi số liệu thì không có khung đồ thị trống', n0==0, n0)
        if await pg.locator('#kpGo').count():
            await pg.click('#kpGo'); await pg.wait_for_timeout(1500)
            check('STEM: bấm Bắt đầu ghi thì hiện đồ thị', (await pg.locator('#bdOut canvas.chart').count())>0)
        el=await pg.query_selector('#v-stem'); await el.screenshot(path='mob_stem.png')
        # Esc đóng menu
        await pg.click('#menuBtn'); await pg.wait_for_timeout(100); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100)
        check('Phím Esc đóng menu', not await pg.is_visible('#side a[data-v=stem]'))
        check('Không có lỗi JavaScript', not errs, errs)
        await b.close()
    print('OK %d/%d'%(sum(res),len(res)))
asyncio.run(main())
