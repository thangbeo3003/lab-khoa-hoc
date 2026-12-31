#!/usr/bin/env python3
"""Nhãn đường chỉ lúc hình đang động (bài BIO11-26): kéo xoay, cuộn phóng, bấm nhãn, tốn bao nhiêu thời gian mỗi khung hình.
Đạt khi: nhãn trượt không quá 700 px mỗi giây (một khung hình chậm nhất 0,05 giây: không quá 36 px), không nhảy cóc, xoay xong đứng yên thì nhãn không đè nhau, đường chỉ không cắt nhau; bấm nhãn chọn đúng mảnh; khung thường tính nhãn dưới 4 ms, khung phải xếp lại chỗ (hình đang xoay, 4–5 lần mỗi giây) dưới 40 ms.
/usr/bin/python3 tools/than_nhan_dong.py <thư mục ra> [--cong 5194]"""
import asyncio
import os
import sys

from playwright.async_api import async_playwright

DAY = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [DAY, os.path.abspath(os.path.join(DAY, '../../tools'))]
from khe_may import giu_khe  # noqa: E402
from than_dien import DIEN  # noqa: E402

RA = sys.argv[1]; CONG = sys.argv[sys.argv.index('--cong') + 1] if '--cong' in sys.argv else '5194'; loi = []
GHI = '''() => { const c = window.__lab.lesson.san.chi, k0 = c.khung, G = window.__g = { t: [], buoc: 0, ten: '', cu: {} }; let tat = false; const vong = () => { const s = c.so(); s.forEach((n) => { if (n.hien && G.cu[n.id]) { const d = Math.hypot(n.p[0] - G.cu[n.id][0], n.p[1] - G.cu[n.id][1]); if (d > G.buoc) { G.buoc = d; G.ten = n.chu; } } G.cu[n.id] = n.hien ? n.p.slice() : null; }); if (!G.tat) requestAnimationFrame(vong); }; vong();
 G.do = () => { const L = []; for (let i = 0; i < 60; i++) { const a = performance.now(); k0(1 / 60); L.push(performance.now() - a); } L.sort((a, b) => a - b); const M = [], cam = window.__lab.lesson.san.stage.camera; if (cam) for (let i = 0; i < 24; i++) { cam.position.x += 0.01; cam.updateMatrixWorld(); const a = performance.now(); k0(0.25); M.push(performance.now() - a); } M.sort((a, b) => a - b); return [L[30], L[59], M[12] ?? 0].map((x) => +x.toFixed(2)); }; }'''
YEN = '''() => { const s = window.__lab.lesson.san.chi.so().filter((n) => n.hien), de = []; s.forEach((a, i) => s.slice(i + 1).forEach((b) => { if (a.p[0] < b.p[0] + b.w && a.p[0] + a.w > b.p[0] && a.p[1] < b.p[1] + b.h && a.p[1] + a.h > b.p[1]) de.push(a.chu + ' × ' + b.chu); })); return { n: s.length, de, cat: window.__lab.lesson.san.chi.catNhau(), buoc: +window.__g.buoc.toFixed(1), ten: window.__g.ten }; }'''


def ghi(ten, ok, them=''):
    print(('ĐẠT  ' if ok else 'TRƯỢT'), ten, them, flush=True); loi.extend([] if ok else [ten])


async def mot(b, mode, w, h, man, n, ten):
    pg = await b.new_page(viewport={'width': w, 'height': h}); pg.on('pageerror', lambda e: ghi('lỗi trang ' + str(e)[:150], False)); await pg.goto(f'http://127.0.0.1:{CONG}/index.html?bai=BIO11-26&mode={mode}&buoc={man + 1}'); await pg.wait_for_function('() => window.__lab && window.__lab.lesson && window.__lab.lesson.san', timeout=60000); await pg.wait_for_timeout(600); await pg.evaluate(DIEN, [man, n, {}]); await pg.wait_for_timeout(1800); await pg.evaluate(GHI); t0 = f'{mode} {w} {ten}'
    r = await pg.evaluate("() => { const s = document.querySelector('.vm-san').getBoundingClientRect(); return [s.left + s.width * .55, s.top + s.height * .5]; }")
    if mode == '3d':
        for goc, (dx, dy) in enumerate(((150, 0), (-300, 20), (150, -20))):
            await pg.mouse.move(*r); await pg.mouse.down()
            for i in range(20): await pg.mouse.move(r[0] + dx * (i + 1) / 20, r[1] + dy * (i + 1) / 20); await pg.wait_for_timeout(16)
            await pg.mouse.up(); await pg.wait_for_timeout(1300); k = await pg.evaluate(YEN); ghi(f'{t0} xoay lần {goc + 1}: {k["n"]} nhãn, không đè, không cắt', not k['de'] and not k['cat'] and k['n'] > 0 and k['buoc'] <= 36, str(k)); await pg.screenshot(path=f'{RA}/xoay_{mode}_{w}_{man}_{goc}.png')
    await pg.mouse.move(*r)
    for _ in range(4): await pg.mouse.wheel(0, -120); await pg.wait_for_timeout(120)
    await pg.wait_for_timeout(1200); k = await pg.evaluate(YEN); ghi(f'{t0} phóng to: không đè, không cắt', not k['de'] and not k['cat'], str(k)); await pg.screenshot(path=f'{RA}/phong_{mode}_{w}_{man}.png'); d = await pg.evaluate('() => window.__g.do()'); ghi(f'{t0} thời gian nhãn: khung thường (trung vị, lâu nhất), khung xếp lại ms', d[0] < 4 and d[2] < 40, str(d)); await pg.close()


async def bam(b, mode):
    pg = await b.new_page(viewport={'width': 1440, 'height': 900}); await pg.goto(f'http://127.0.0.1:{CONG}/index.html?bai=BIO11-26&mode={mode}&buoc=3'); await pg.wait_for_function('() => window.__lab && window.__lab.lesson && window.__lab.lesson.san', timeout=60000); await pg.wait_for_timeout(600); await pg.evaluate(DIEN, [2, 4, {}]); await pg.wait_for_timeout(1800)
    for chu, id_ in (('Ống góp', 'ong_gop'), ('Nang Bowman', 'nang_bowman')): await pg.locator('.vm-lop .lk-tag', has_text=chu).click(); await pg.wait_for_timeout(500); c = await pg.evaluate('() => window.__lab.lesson.but.S.chon'); ghi(f'{mode} bấm nhãn "{chu}" chọn đúng mảnh', c == id_, str(c))
    await pg.close()


async def chinh():
    os.makedirs(RA, exist_ok=True)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist']); await asyncio.gather(mot(b, '3d', 1440, 900, 2, 0, 'nephron'), mot(b, '3d', 850, 800, 4, 0, 'gan tuỵ')); await asyncio.gather(mot(b, '3d', 1440, 900, 1, 3, 'thận bổ dọc'), mot(b, '2d', 1440, 900, 2, 0, 'nephron')); await asyncio.gather(bam(b, '3d'), bam(b, '2d')); await b.close()
    print('TRƯỢT %d: %s' % (len(loi), loi) if loi else 'ĐẠT HẾT')


_k = giu_khe('nhãn động thận'); asyncio.run(chinh()); sys.exit(1 if loi else 0)
