#!/usr/bin/env python3
"""Phép thử thêm của bài BIO11-26: (1) làm dở rồi đổi 2D ↔ 3D bằng nút, tải lại trang, Đặt lại; (2) khung hình ở 640, 850, 1024, 1440 cho cả tám màn; (4) ngăn Mở rộng "Ngoài sách" đóng sẵn, mở ra kéo được; (3) xoay thật thì hiện nút Về góc chuẩn, chỉ bấm thì không.
/usr/bin/python3 tools/than_kiem_them.py <thư mục ra> [doi|khung3d|khung2d|mr] [--cong 5194]"""
import asyncio
import os
import sys

from playwright.async_api import async_playwright

DAY = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [DAY, os.path.abspath(os.path.join(DAY, '../../tools'))]
from khe_may import giu_khe  # noqa: E402
from than_dien import DIEN  # noqa: E402

RA = sys.argv[1]; PHAN = [a for a in sys.argv[2:] if a in ('doi', 'khung3d', 'khung2d', 'mr')] or ['doi', 'khung3d', 'khung2d', 'mr']; CONG = sys.argv[sys.argv.index('--cong') + 1] if '--cong' in sys.argv else '5194'
SANG = '() => window.__lab && window.__lab.lesson && window.__lab.lesson.san && window.__lab.lesson.but'
TT = "() => { const L = window.__lab.lesson, B = L.but; return { i: B.i, vat: B.S.vat, loai: L.san.loai, viec: B.viecDang()?.id || null, tl: JSON.stringify(B.T(B.i)) }; }"
HOP = '''async () => { const { K } = await import('/src/lessons/s11_bai_tiet/khai_san.js'), L = window.__lab.lesson, B = L.but, v = B.S.vat, q = K.khung2d(v, { ...L.san.noiBo.S, vung: null, soi: false }), s = document.querySelector('.lk-stage').getBoundingClientRect(), P = [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].map(([a, b]) => L.san.diem(v, q.u + a * q.w, q.v + b * q.h, 0)); return { k: window.__kiemKhung(), tran: document.documentElement.scrollWidth - innerWidth, hop: [Math.min(...P.map((p) => p[0])) - s.left, Math.min(...P.map((p) => p[1])) - s.top, s.right - Math.max(...P.map((p) => p[0])), s.bottom - Math.max(...P.map((p) => p[1]))].map(Math.round) }; }'''
dat = []; loi = []


def ghi(ten, ok, them=''): dat.append(ok); print('KQ', 'ĐẠT  ' if ok else 'TRƯỢT', ten, them, flush=True)


async def mo(b, mode, w, h, buoc=None):
    c = await b.new_context(viewport={'width': w, 'height': h}); pg = await c.new_page(); pg.on('pageerror', lambda e: loi.append(str(e)[:200])); pg.on('console', lambda m: loi.append(m.text[:200]) if m.type == 'error' else None)
    await pg.goto(f'http://127.0.0.1:{CONG}/index.html?bai=BIO11-26&mode={mode}' + (f'&buoc={buoc + 1}' if buoc else '')); await pg.wait_for_function(SANG, timeout=60000); await pg.wait_for_timeout(1200); return pg


async def doi(b):
    pg = await mo(b, '3d', 1440, 900, 3); await pg.evaluate(DIEN, [3, 0, {}]); await pg.wait_for_timeout(500)
    await pg.goto(f'http://127.0.0.1:{CONG}/index.html?bai=BIO11-26&mode=3d'); await pg.wait_for_function(SANG, timeout=60000); await pg.wait_for_timeout(1500); await pg.locator('.mx-run-opts button', has_text='Uống ít').click(); await pg.wait_for_timeout(9500); a = await pg.evaluate(TT)
    await pg.locator('button:visible', has_text='2D').first.click(); await pg.wait_for_timeout(1500); await pg.wait_for_function(SANG, timeout=60000); await pg.wait_for_timeout(2000); c = await pg.evaluate(TT); ghi('đổi 3D → 2D giữa bài: giữ màn, việc, câu trả lời', c['loai'] == '2d' and (a['i'], a['viec'], a['tl']) == (c['i'], c['viec'], c['tl']), str(c)[:160]); await pg.screenshot(path=RA + '/doi_2d.png')
    await pg.locator('button:visible', has_text='3D').first.click(); await pg.wait_for_timeout(1500); await pg.wait_for_function(SANG, timeout=60000); await pg.wait_for_timeout(2000); c = await pg.evaluate(TT); ghi('đổi 2D → 3D giữa bài', c['loai'] == '3d' and a['tl'] == c['tl'] and a['i'] == c['i'])
    await pg.reload(); await pg.wait_for_function(SANG, timeout=60000); await pg.wait_for_timeout(2000); c = await pg.evaluate(TT); ghi('tải lại trang: đúng màn, đúng việc', (a['i'], a['viec'], a['tl'], a['vat']) == (c['i'], c['viec'], c['tl'], c['vat'])); await pg.screenshot(path=RA + '/tai_lai.png')
    await pg.locator('button:visible', has_text='Số liệu').first.click(); await pg.wait_for_timeout(400); t = await pg.inner_text('.mx-pane-data'); ghi('tab Số liệu có dòng "Uống ít"', 'Uống ít' in t, t.replace('\n', ' ')[:120]); await pg.screenshot(path=RA + '/so_lieu.png')
    await pg.locator('button:visible', has_text='Tham số').first.click(); await pg.wait_for_timeout(400); de = await pg.evaluate("() => { const a = document.querySelector('.lk-zm-hint'), c = document.querySelector('.mx-chip'), p = a.getBoundingClientRect(), q = c.getBoundingClientRect(); return getComputedStyle(a).visibility !== 'hidden' && p.width > 0 && p.left < q.right && p.top < q.bottom && p.bottom > q.top; }"); ghi('tab Tham số: tên phần không đè dòng nhắc', not de); await pg.screenshot(path=RA + '/tham_so.png')
    await pg.locator('.mx-icon[aria-label="Đặt lại màn này"]').click(); await pg.wait_for_timeout(900); c = await pg.evaluate(TT); r = await pg.evaluate('() => window.__lab.lesson.mix.knob.rows().filter((r) => r.step === 3).length'); ghi('Đặt lại màn: về việc đầu, xoá dòng số liệu', c['viec'] == 'muc' and r == 0)
    cn = pg.locator('.lk-reset'); r = await pg.evaluate("() => { const s = document.querySelector('.lk-stage').getBoundingClientRect(); return [s.left + s.width * .6, s.top + s.height * .9]; }"); await pg.mouse.click(*r); await pg.wait_for_timeout(700); ghi('chỉ bấm vào nền: không hiện "Về góc chuẩn"', not await cn.is_visible())
    await pg.mouse.move(*r); await pg.mouse.down(); await pg.mouse.move(r[0] + 120, r[1] - 20, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(400); ghi('kéo xoay: hiện "Về góc chuẩn"', await cn.is_visible()); await cn.click(); await pg.wait_for_timeout(1500); ghi('bấm về góc chuẩn: nút ẩn lại', not await cn.is_visible())


async def mr(b):
    for mode in ('3d', '2d'):
        pg = await mo(b, mode, 1440, 900, 2); await pg.evaluate(DIEN, [2, 4, {}]); await pg.wait_for_timeout(1500); d = pg.locator('details.vm-mr'); dong = await d.get_attribute('open') is None; nhan = await d.locator('summary').inner_text()
        await d.locator('summary').click(); await pg.wait_for_timeout(300); r =d.locator('input[type=range]'); t = []
        for k in ('0', '2'): await r.evaluate("(e, k) => { e.value = k; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }", k); await pg.wait_for_timeout(900); t.append(await d.locator('.vm-the').inner_text())
        ghi(mode + ' ngăn Mở rộng: đóng sẵn, nhãn Ngoài sách, thấp thì ít, cao thì nhiều', dong and 'ngoài sách' in nhan.lower() and 'ít đi' in t[0] and 'nhiều lên' in t[1], str(t)[:200]); await d.scroll_into_view_if_needed(); await pg.screenshot(path=f'{RA}/mo_rong_{mode}.png')


async def khung(b, mode):
    async def mot(w, h):
        pg = await mo(b, mode, w, h); xau = []
        for i, n in ((0, 1), (1, 0), (1, 2), (1, 4), (2, 0), (3, 0), (4, 0), (5, 0), (5, 1), (6, 0), (7, 0)):
            await pg.evaluate(DIEN, [i, n, {}]); await pg.wait_for_timeout(1400); q = await pg.evaluate(HOP)
            if not q['k']['dat'] or q['tran'] > 1 or min(q['hop']) < -2: xau.append((i, n, q['k']['dat'], q['tran'], q['hop']))
        ghi(f'{mode} {w}×{h}: 11 trạng thái nằm trọn sân khấu', not xau, str(xau)[:300])
    await asyncio.gather(*[mot(*x) for x in ((640, 800), (850, 800), (1024, 768), (1440, 900))])


async def chinh():
    os.makedirs(RA, exist_ok=True)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist']); await asyncio.gather(*[doi(b) if p == 'doi' else mr(b) if p == 'mr' else khung(b, p[5:]) for p in PHAN]); await b.close()
    ghi('lỗi console', not loi, str(loi[:3])); print('KQ tổng', sum(dat), '/', len(dat))


_k = giu_khe('kiểm thêm thận'); asyncio.run(chinh())
