#!/usr/bin/env python3
"""Nhãn có thoáng đè lên tấm nổi (câu hỏi, bảng số, thanh kéo…) lúc màn đang đổi không (bài BIO11-26). Bấm nút thật ở màn 4, 5; đo từng khung hình.
Đạt khi: không lần nào nhãn nằm trên tấm nổi quá 0,2 giây liền.
--cham N: làm chậm máy N lần (lúc máy yếu nhãn trượt lâu hơn). --nhan-chi <tệp>: thử với một bản nhan_chi.js khác. Đầu mỗi trang tự đặt một nhãn lên bảng số để chắc phép đo bắt được.
/usr/bin/python3 tools/than_nhan_thoang.py [--cham 6] [--cong 5194]"""
import asyncio
import os
import sys

from playwright.async_api import async_playwright

DAY = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [DAY, os.path.abspath(os.path.join(DAY, '../../tools'))]
from khe_may import giu_khe  # noqa: E402
from than_dien import DIEN  # noqa: E402

CONG = sys.argv[sys.argv.index('--cong') + 1] if '--cong' in sys.argv else '5194'; CHAM = int(sys.argv[sys.argv.index('--cham') + 1]) if '--cham' in sys.argv else 1; BAN = open(sys.argv[sys.argv.index('--nhan-chi') + 1], encoding='utf-8').read() if '--nhan-chi' in sys.argv else None; loi = []
THU = "() => { const e = document.createElement('button'), b = document.querySelector('.bt-tam').getBoundingClientRect(); e.className = 'lk-tag'; e.id = 'thu'; e.dataset.tag = 'thu'; e.textContent = 'thử'; e.style.cssText = `position:fixed;left:${b.left + 20}px;top:${b.top + 20}px;transform:none`; document.querySelector('.vm-lop').append(e); }"
GHI = '''() => { const G = window.__t = { khung: 0, dai: 0, ten: '', cu: {} }; const vong = (t) => { G.khung++; const T = [...document.querySelectorAll('.vm-hoi, .bt-tam, .bt-cho, .vm-dai, .vm-ve')].filter((e) => { const c = getComputedStyle(e); return e.offsetWidth && c.visibility !== 'hidden' && +c.opacity > 0.05; }).map((e) => [e.className, e.getBoundingClientRect()]);
 document.querySelectorAll('.vm-lop .lk-tag').forEach((e) => { const k = e.dataset.tag, a = e.getBoundingClientRect(), x = e.style.visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.05 && T.find(([, b]) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3); if (!x) { delete G.cu[k]; return; } G.cu[k] ??= t; if (t - G.cu[k] > G.dai) { G.dai = t - G.cu[k]; G.ten = e.textContent + ' × ' + x[0]; } }); requestAnimationFrame(vong); }; requestAnimationFrame(vong); }'''


async def mot(b, mode, w, h, man, nut):
    pg = await b.new_page(viewport={'width': w, 'height': h})
    if BAN: await pg.route('**/nhan_chi.js*', lambda r: r.fulfill(body=BAN, content_type='text/javascript'))
    await pg.goto(f'http://127.0.0.1:{CONG}/index.html?bai=BIO11-26&mode={mode}&buoc={man + 1}'); await pg.wait_for_function('() => window.__lab && window.__lab.lesson && window.__lab.lesson.san', timeout=60000); await pg.evaluate(DIEN, [man, 0, {}]); await pg.wait_for_timeout(1500); await pg.evaluate(GHI)
    if CHAM > 1: c = await pg.context.new_cdp_session(pg); await c.send('Emulation.setCPUThrottlingRate', {'rate': CHAM})
    for n in nut: await pg.locator('.mx-run-opts button', has_text=n).first.click(); await pg.wait_for_timeout(5500)
    k0 = await pg.evaluate('() => __t.dai'); await pg.evaluate(THU); await pg.wait_for_timeout(700); bat = await pg.evaluate('() => __t.dai') > max(300, k0)
    k = await pg.evaluate('() => ({ khung: __t.khung, ten: __t.ten })'); k.update(dai=round(k0), bat_duoc=bat); ok = k0 <= 200 and bat and k['khung'] > 60; print('ĐẠT  ' if ok else 'TRƯỢT', mode, w, 'màn', man + 1, k, flush=True); loi.extend([] if ok else [(mode, w, man)]); await pg.close()


async def chinh():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'])
        for man, nut in ((4, ['Vừa ăn cơm', 'Nhịn đói lâu']), (3, ['Uống ít', 'Uống nhiều'])): await asyncio.gather(*[mot(b, m, w, h, man, nut) for m, w, h in (('2d', 850, 800), ('3d', 850, 800), ('2d', 1440, 900))])
        await b.close()
    print('TRƯỢT', loi) if loi else print('ĐẠT HẾT')


_k = giu_khe('nhãn thoáng đè thận'); asyncio.run(chinh()); sys.exit(1 if loi else 0)
