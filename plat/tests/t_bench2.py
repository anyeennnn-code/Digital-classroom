"""Bàn thí nghiệm bằng chuột, đúng như người dùng (ba lớp LabCore / LabView / LabShell, phiên bản 109):
Vật lý – xóa bàn, kéo 5 thiết bị từ kho dụng cụ vào bàn, nối 5 dây bằng cách kéo giữa hai cực, bấm công tắc, chọn điện trở và đổi giá trị,
phím R xoay, Delete xóa; Hóa học – thả ống nghiệm, HCl, Zn (phản ứng có khí), thả hóa chất ra chỗ trống thì báo; Kết thúc và xem đáp án khóa
kéo thả; Lưu và mở lại bài; 400 px không cuộn ngang. Chạy trong plat: python3 tests/t_bench2.py"""
import asyncio
from playwright.async_api import async_playwright
from _pwk import check, done, launch, page


async def main():
    errs = []
    async with async_playwright() as p:
        b = await launch(p)
        pg = await page(b, errs=errs)

        async def L(x, y):
            bb = await pg.locator('#bdCv').bounding_box()
            return bb['x'] + x / 1000 * bb['width'], bb['y'] + y / 600 * bb['height']

        async def drag_cat(t, x, y):
            el = pg.locator(f'#bdCat .bitem[data-t="{t}"]')
            await el.scroll_into_view_if_needed()
            bb = await el.bounding_box()
            await pg.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
            await pg.mouse.down()
            tx, ty = await L(x, y)
            await pg.mouse.move(tx, ty, steps=12)
            await pg.mouse.up()
            await pg.wait_for_timeout(150)

        async def drag_l(x0, y0, x1, y1):
            a = await L(x0, y0); c = await L(x1, y1)
            await pg.locator('#bdCv').scroll_into_view_if_needed()
            a = await L(x0, y0); c = await L(x1, y1)
            await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(*c, steps=10); await pg.mouse.up()
            await pg.wait_for_timeout(120)

        async def click_l(x, y):
            await pg.locator('#bdCv').scroll_into_view_if_needed()
            a = await L(x, y)
            await pg.mouse.click(*a)
            await pg.wait_for_timeout(150)

        # ---- Vật lý: lắp mạch từ đầu ----
        await pg.click('#bdSubj [data-k=ly]'); await pg.wait_for_timeout(200)
        await pg.click('#bdBench [data-k=dien]'); await pg.wait_for_timeout(200)
        await pg.click('#bdClear'); await pg.click('#bdClear'); await pg.wait_for_timeout(200)
        check('Xóa bàn (bấm hai lần): bàn trống', await pg.evaluate("BENCH.S().items.filter(o=>o.bench===BENCH.S().bench).length") == 0)
        await pg.click('#bdLeft [data-k=cat]'); await pg.wait_for_timeout(150)
        for t, x, y in [('battery9', 200, 450), ('resistor', 300, 150), ('bulb', 600, 150), ('ammeter', 800, 300), ('switch', 500, 450)]:
            await drag_cat(t, x, y)
        items = await pg.evaluate("BENCH.S().items.filter(o=>o.bench==='dien').map(o=>o.t)")
        check('Kéo 5 thiết bị từ kho dụng cụ vào bàn', sorted(items) == sorted(['battery9', 'resistor', 'bulb', 'ammeter', 'switch']), items)
        T = await pg.evaluate("Object.fromEntries(BENCH.S().items.filter(o=>o.bench==='dien').map(o=>[o.t,LabCore.terms(o)]))")
        for a, ka, c, kc in [('battery9', 1, 'resistor', 0), ('resistor', 1, 'bulb', 0), ('bulb', 1, 'ammeter', 0), ('ammeter', 1, 'switch', 1), ('switch', 0, 'battery9', 0)]:
            await drag_l(*T[a][ka], *T[c][kc])
        check('Kéo dây giữa các cực: 5 dây', await pg.evaluate("BENCH.S().wires.filter(w=>w.bench==='dien').length") == 5)
        on0 = await pg.evaluate("BENCH.S().items.find(o=>o.t==='switch').p.on")
        sw = await pg.evaluate("(()=>{ const o=BENCH.S().items.find(o=>o.t==='switch'); return [o.x,o.y]; })()")
        await click_l(*sw)
        on1 = await pg.evaluate("BENCH.S().items.find(o=>o.t==='switch').p.on")
        check('Bấm công tắc trên bàn: đổi đóng / mở', on1 != on0, [on0, on1])
        if not on1:
            await click_l(*sw)
        out = await pg.inner_text('#bdOut')
        rs = await pg.evaluate("(()=>{ const o=BENCH.S().items.find(o=>o.t==='resistor'); return [o.x,o.y]; })()")
        await click_l(*rs)
        check('Chọn điện trở: khung thuộc tính có ô chọn R', await pg.locator('#bp_R').count() == 1)
        await pg.select_option('#bp_R', '5'); await pg.wait_for_timeout(200)
        check('Đổi R = 5 Ω: thiết bị đổi giá trị, số chỉ ampe kế đổi', await pg.evaluate("BENCH.S().items.find(o=>o.t==='resistor').p.R") == 5 and await pg.inner_text('#bdOut') != out)
        await pg.locator('#bdCv').focus()
        await pg.keyboard.press('r'); await pg.wait_for_timeout(100)
        check('Phím R xoay điện trở đang chọn 90°', await pg.evaluate("BENCH.S().items.find(o=>o.t==='resistor').rot") == 90)
        await pg.keyboard.press('Delete'); await pg.wait_for_timeout(100)
        check('Phím Delete xóa thiết bị đang chọn và dây nối với nó', await pg.evaluate("[BENCH.S().items.some(o=>o.t==='resistor'), BENCH.S().wires.filter(w=>w.bench==='dien').length]") == [False, 3])
        await pg.fill('#bdName', 'Mạch thử ba lớp'); await pg.click('#bdSave'); await pg.wait_for_timeout(150)
        await pg.click('#bdLeft [data-k=lib]'); await pg.wait_for_timeout(150)
        check('Lưu bài: có trong nhóm Thí nghiệm đã lưu, tiêu đề đổi theo tên', await pg.locator('#bdLib [data-lk=saved]', has_text='Mạch thử ba lớp').count() == 1 and await pg.inner_text('#bdTitle') == 'Mạch thử ba lớp')
        await pg.evaluate("document.querySelector('#bdLib [data-lk=tpl]').click()"); await pg.wait_for_timeout(200)
        await pg.evaluate("Array.from(document.querySelectorAll('#bdLib [data-lk=saved]')).find(x=>x.firstChild.textContent==='Mạch thử ba lớp').click()"); await pg.wait_for_timeout(200)
        check('Mở lại bài đã lưu: đúng 4 thiết bị, 3 dây', await pg.evaluate("[BENCH.S().items.filter(o=>o.bench==='dien').length, BENCH.S().wires.filter(w=>w.bench==='dien').length]") == [4, 3])
        # Kết thúc: khóa kéo thả
        await pg.click('#bdDone'); await pg.wait_for_timeout(150)
        bl = await pg.evaluate("(()=>{ const o=BENCH.S().items.find(o=>o.t==='bulb'); return [o.x,o.y]; })()")
        await drag_l(bl[0], bl[1], bl[0] + 150, bl[1] + 100)
        check('Đã kết thúc: kéo thiết bị không dời được, nút đổi thành Mở khóa', await pg.evaluate("(()=>{ const o=BENCH.S().items.find(o=>o.t==='bulb'); return [Math.round(o.x),Math.round(o.y)]; })()") == [round(bl[0]), round(bl[1])] and 'Mở khóa' in await pg.inner_text('#bdDone'))
        await pg.click('#bdDone'); await pg.wait_for_timeout(100)

        # ---- Hóa học ----
        await pg.click('#bdSubj [data-k=hoa]'); await pg.wait_for_timeout(200)
        await pg.click('#bdClear'); await pg.click('#bdClear'); await pg.wait_for_timeout(200)
        await pg.click('#bdLeft [data-k=cat]'); await pg.wait_for_timeout(150)
        await drag_cat('tube', 300, 330); await drag_cat('HCl', 300, 330); await drag_cat('Zn', 300, 330); await pg.wait_for_timeout(300)
        c = await pg.evaluate("Object.keys(BENCH.S().items.find(o=>o.t==='tube').c||{})")
        log = await pg.inner_text('#bdOut')
        check('Thả HCl, Zn vào ống nghiệm: ống nghiệm chứa chất, nhật kí ghi phản ứng có khí H₂', len(c) >= 2 and 'H₂' in log, [c, log[:200]])
        await drag_cat('NaOH', 900, 80); await pg.wait_for_timeout(150)
        check('Thả hóa chất ra chỗ trống: báo cần thả vào dụng cụ chứa', 'Hãy thả' in await pg.inner_text('#toast'), await pg.inner_text('#toast'))

        await pg.set_viewport_size({'width': 400, 'height': 860}); await pg.wait_for_timeout(300)
        check('400 px: không cuộn ngang', await pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        check('Không có lỗi JavaScript', not errs, errs[:3])
        await b.close()
    done()

asyncio.run(main())
