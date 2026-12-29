"""Tiện ích chung cho kiểm thử Python (t_bench.py, t_bench2.py, t_ui.py, t_ui3.py): mở Chromium, trang dist/cu.html (giao diện cũ, cần build.py --moi), ghi kết quả.
Bản Playwright của Python có thể khác bản trình duyệt đã cài: không mở được thì dùng /opt/pw-browsers/chromium (hoặc biến CHROMIUM)."""
import os, sys
D = os.path.abspath('dist')
URL = 'file://' + D + '/cu.html'
RES = []


def check(name, ok, detail=''):
    RES.append(bool(ok))
    print(('✔ ' if ok else '✘ ') + name + ('' if ok or not detail else ' — ' + str(detail)[:400]), flush=True)


def done():
    n = sum(RES)
    print(f'\n{n}/{len(RES)} kiểm tra đạt')
    sys.exit(0 if n == len(RES) else 1)


async def launch(p):
    try:
        return await p.chromium.launch()
    except Exception:
        return await p.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/opt/pw-browsers/chromium'))


async def page(b, w=1440, h=950, hash='thi-nghiem', errs=None, init=None):
    pg = await b.new_page(viewport={'width': w, 'height': h})
    if errs is not None:
        pg.on('pageerror', lambda e: errs.append('PE:' + str(e)[:300]))
    await pg.add_init_script("try{ localStorage.setItem('phs.tour.seen', JSON.stringify({all:1})); }catch(e){}")
    if init:
        await pg.add_init_script(init)
    await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file', 'data', 'blob')) else r.abort())
    await pg.goto(URL + '#' + hash)
    await pg.wait_for_timeout(1200)
    return pg
