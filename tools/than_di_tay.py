#!/usr/bin/env python3
"""Đi hết bài BIO11-26 bằng nút thật và chuột thật (Chrome ẩn của Playwright), chụp từng việc, tự kiểm khung, nhãn đè, lỗi console.
/usr/bin/python3 tools/than_di_tay.py <thư mục ra> [--co 3d:1440x900,3d:850x800,2d:1440x900,2d:850x800] [--sai] [--den 7] [--cong 5194]
--chia: bốn đoạn màn chạy cùng lúc. --sai: ở mỗi câu hỏi bấm hết các đáp án sai trước. Ảnh: <chế độ>_<rộng>_<màn>_<việc>.png. Kết quả: di_tay.json."""
import asyncio
import json
import os
import sys

import numpy as np
from PIL import Image
from playwright.async_api import async_playwright

DAY = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.abspath(os.path.join(DAY, '../../tools')))
from khe_may import giu_khe  # noqa: E402
sys.path.insert(0, DAY)
from than_dien import DIEN  # noqa: E402


def lay(ten, md):
    return sys.argv[sys.argv.index(ten) + 1] if ten in sys.argv else md


RA = sys.argv[1]; CONG = lay('--cong', '5194'); CO = lay('--co', '3d:1440x900,3d:850x800,2d:1440x900,2d:850x800').split(','); SAI = '--sai' in sys.argv; DEN = int(lay('--den', '7'))
CHIA = [(0, 1), (2, 3), (4, 5), (6, 7)] if '--chia' in sys.argv else [(int(lay('--tu', '0')), DEN)]  # --chia: bốn đoạn chạy cùng lúc, mỗi đoạn mở thẳng bằng ?buoc=N (nhanh); không có thì đi liền một mạch
A = DAY + '/../assets/models/s11_bai_tiet/'


def diem_manh():
    """mỗi mảnh: vài điểm nằm sâu trong vùng của nó ở ảnh mặt nạ (u, v)"""
    bang = json.loads(open(DAY + '/../src/lessons/s11_bai_tiet/mat_na.js', encoding='utf-8').read().split('MAT_NA = ')[1].rstrip().rstrip(';')); kq = {}
    for v, b in bang.items():
        a = np.asarray(Image.open(A + v + '_mat_na.png').convert('RGBA').resize((250, 250), Image.NEAREST)); r = np.where(a[..., 3] > 0, a[..., 0], 0); kq[v] = {}
        for m, id_ in b['manh'].items():
            k = r == int(m); sau = np.zeros(k.shape, int)
            while k.any():
                sau += k; k = k & np.roll(k, 1, 0) & np.roll(k, -1, 0) & np.roll(k, 1, 1) & np.roll(k, -1, 1)
            ds = []
            for _ in range(6):
                y, x = np.unravel_index(sau.argmax(), sau.shape)
                if sau[y, x] == 0:
                    break
                ds.append([(x + .5) / 250, (y + .5) / 250]); sau[max(0, y - 22):y + 22, max(0, x - 22):x + 22] = 0
            kq[v][id_] = ds
    return kq


DIEM = diem_manh()
KIEM = '''() => { const L = window.__lab.lesson, s = document.querySelector('.lk-canvas, canvas').parentElement.getBoundingClientRect(), hien = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
 const ds = [...document.querySelectorAll('.lk-tag, .vm-hoi, .bt-tam, .bt-cho, .vm-dai, .vm-ve, .lk-reset, .mx-chip')].filter(hien).map((e) => [e.className.split(' ')[0] + ':' + e.textContent.trim().slice(0, 24), e.getBoundingClientRect()]), de = [], ra = [];
 ds.forEach(([a, p], i) => { if (p.left < s.left - 1 || p.right > s.right + 1 || p.top < s.top - 1 || p.bottom > s.bottom + 1) ra.push(a); ds.slice(i + 1).forEach(([b, q]) => { if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 3 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 3) de.push(a + ' × ' + b); }); });
 const k = window.__kiemKhung?.(); return { khung: k?.dat, chiTiet: k?.dat ? null : k, de, ra, tran: document.documentElement.scrollWidth > innerWidth + 1, hat: L.san.loai }; }'''
TT = '''() => { const L = window.__lab.lesson, B = L.but, v = B.viecDang(); return { i: B.i, ban: !!B.S.prog || L.san.dangBay() || B.S.doi > 0, vat: B.S.vat, xong: L.isDone(B.i), v: v && { id: v.id, kieu: v.kieu || 'chon', chon: v.chon, bam: v.bam, manh: v.manh, hoi: v.hoi, cac: v.cac, them: v.them, dem: v.dem, n: B.ds(v.id).length, ds: B.ds(v.id), duDoan: v.duDoan } }; }'''


async def mot(pw_b, co, kq, TU=0, DEN=7):
    mode, wh = co.split(':'); w, hh = (int(x) for x in wh.split('x')); ten = f'{mode}_{w}'; R = kq[f'{ten} màn {TU}–{DEN}'] = {'loi': [], 'man': {}, 'sai': 0}
    ctx = await pw_b.new_context(viewport={'width': w, 'height': hh}); pg = await ctx.new_page()
    pg.on('pageerror', lambda e: R['loi'].append('TRANG ' + str(e)[:300])); pg.on('console', lambda m: R['loi'].append(m.type + ' ' + m.text[:300]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
    await pg.goto(f'http://127.0.0.1:{CONG}/index.html?bai=BIO11-26&mode={mode}' + (f'&buoc={TU + 1}' if TU else '')); await pg.wait_for_function('() => window.__lab && window.__lab.lesson && window.__lab.lesson.san', timeout=60000); await pg.wait_for_timeout(1200)
    if TU:
        await pg.evaluate(DIEN, [TU, 0, {}]); await pg.wait_for_timeout(600)

    async def chup(t):
        k = await pg.evaluate(KIEM); R['man'][t] = k; await pg.screenshot(path=f'{RA}/{ten}_{t}.png')

    async def yen():
        for _ in range(200):
            s = await pg.evaluate(TT)
            if not s['ban']:
                await pg.wait_for_timeout(350); return await pg.evaluate(TT)
            await pg.wait_for_timeout(150)
        raise RuntimeError('chờ quá lâu')

    async def nut(chu):
        b = pg.locator('.mx-run-opts button', has_text=chu).first
        if not await b.is_visible():
            raise RuntimeError('không thấy lựa chọn ' + chu)
        await b.click(timeout=4000); await pg.wait_for_timeout(250)

    async def bam(vat, id_, thu=None):
        truoc = await pg.evaluate(TT)
        if id_ in ('vung_duoi_doi', 'tuyen_yen'):
            await pg.click(f'[data-nao="{id_}"]', timeout=4000); await pg.wait_for_timeout(300); return True
        for u, v in DIEM[vat][id_]:
            p = await pg.evaluate('([v, u, w]) => window.__lab.lesson.san.diem(v, u, w)', [vat, u, v]); await pg.mouse.move(*p); await pg.mouse.click(*p); await pg.wait_for_timeout(300); s = await pg.evaluate(TT)
            if thu:
                return True
            if s['v'] is None or s['v']['id'] != truoc['v']['id'] or s['v']['n'] != truoc['v']['n'] or s['ban']:
                return True
        return False
    try:
        for buoc in range(90):
            s = await yen(); v = s['v']
            if v is None:
                await pg.wait_for_timeout(500); await chup(f"{s['i']}_xong"); print('KQ', ten, 'xong màn', s['i'], flush=True)
                if s['i'] >= DEN:
                    R['het'] = DEN < 7
                    if DEN == 7:
                        for _ in range(3):
                            t = await pg.inner_text('.mx-run-main'); await pg.click('.mx-run-main'); await pg.wait_for_timeout(400)
                            if 'Tổng kết' in t:
                                break
                        await chup('8_tong_ket'); R['het'] = await pg.locator('.mx-sum').is_visible()
                    break
                cu = s['i']
                for _ in range(4):
                    await pg.click('.mx-run-main', timeout=4000); await pg.wait_for_timeout(500); d = pg.locator('.mx-sum .mx-btn')
                    if await d.is_visible():
                        await d.click()
                    if (await pg.evaluate(TT))['i'] != cu:
                        break
                else:
                    raise RuntimeError('không sang được màn sau')
                await pg.wait_for_timeout(500); continue
            k = v['kieu']; t = f"{s['i']}_{v['id']}"
            if t + '_truoc' not in R['man'] and k in ('tim', 'vao', 'mo', 'cham'):
                await chup(t + '_truoc')
            if k in ('chon', 'nhieu'):
                if SAI and not v['duDoan'] and t not in R['man']:
                    for c in v['chon']:
                        if not c[1]:
                            await nut(c[0]); R['sai'] += 1
                    await chup(t + '_sai')
                for j, c in enumerate(v['chon']):
                    if c[1] and j not in v['ds']:
                        await nut(c[0]); break
            elif k == 'vao':
                if v['bam']:
                    if SAI:
                        await bam(s['vat'], 'than_trai', 1); await chup(t + '_khac')
                    assert await bam(s['vat'], v['bam'][0]), 'bấm không trúng ' + v['bam'][0]
                else:
                    await pg.click('.mx-run-main')
                await pg.wait_for_timeout(700); await chup(t + '_giua1'); await pg.wait_for_timeout(700); await chup(t + '_giua2')
            elif k == 'mo':
                b = await pg.locator('.vm-dai input').bounding_box(); y = b['y'] + b['height'] / 2; await pg.mouse.move(b['x'] + 9, y); await pg.mouse.down(); await pg.mouse.move(b['x'] + b['width'] * .5, y, steps=8); await pg.wait_for_timeout(900); await chup(t + '_giua'); await pg.mouse.move(b['x'] + b['width'] - 4, y, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(1400)
            elif k == 'cham':
                for m in v['manh']:
                    if m not in v['ds']:
                        assert await bam(s['vat'], m), 'bấm không trúng ' + m
                        await pg.wait_for_timeout(1100); await chup(t + '_' + m); x = pg.locator('.vm-ve')
                        if await x.is_visible():
                            await x.click(); await pg.wait_for_timeout(1000)
                        break
            elif k == 'tim':
                dap = v['hoi'][v['n']][1]; dap = dap if isinstance(dap, str) else dap[0]
                if SAI and v['n'] == 0:
                    kh = next(x for x in DIEM[s['vat']] if x != dap and x != 'mach_noi'); await bam(s['vat'], kh, 1); await chup(t + '_sai'); R['sai'] += 1
                assert await bam(s['vat'], dap), 'bấm không trúng ' + dap
                await chup(f"{t}_{v['n'] + 1}")
            elif k == 'chay':
                await pg.click('.mx-run-main'); await pg.wait_for_timeout(3600); await chup(t)
            elif k == 'muc':
                c = next(c for c in v['cac'] + (v['them'] or []) if c[0] not in v['ds']); await nut(c[1]); await pg.wait_for_timeout(3000); await yen(); await chup(f'{t}_{c[0]}')
                if v['id'] == 'tat':
                    pass
        else:
            raise RuntimeError('quá số lượt')
    except Exception as e:  # noqa: BLE001
        R['hong'] = str(e)[:300]; await pg.screenshot(path=f'{RA}/{ten}_{TU}_HONG.png')
    R['trang_thai'] = await pg.evaluate(TT); await ctx.close()


async def chinh():
    os.makedirs(RA, exist_ok=True); kq = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist']); await asyncio.gather(*[mot(b, c, kq, *d) for c in CO for d in CHIA]); await b.close()
    json.dump(kq, open(RA + '/di_tay.json', 'w'), ensure_ascii=False, indent=1)
    for t, R in kq.items():
        print('KQ', t, 'hết bài' if R.get('het') else 'CHƯA HẾT ' + str(R.get('hong')), '· sai đã thử', R['sai'], '· lỗi console', len(R['loi']), R['loi'][:3])
        for m, k in R['man'].items():
            x = [n for n, c in (('khung', k['khung'] is False), ('đè ' + '; '.join(k['de']), k['de']), ('ra ngoài ' + '; '.join(k['ra']), k['ra']), ('tràn ngang', k['tran'])) if c]
            if x:
                print('  ', m, x)


_k = giu_khe('đi tay thận'); asyncio.run(chinh())
