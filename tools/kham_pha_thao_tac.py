#!/usr/bin/env python3
"""Thử thao tác thật (chuột, phím) trên trang Lab khám phá bằng Chrome ẩn, hai cỡ khung cùng lúc.
  /usr/bin/python3 tools/kham_pha_thao_tac.py <thư mục ra>      → in từng bước ĐẠT / HỎNG, ghi thao_tac.json
"""
import asyncio
import json
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../tools')))
TT = '() => { const m = window.__khamPha, t = m.trangThai; return { u: t.u, chay: t.chay, tiLe: t.tiLe, chang: t.chang, tach: t.tach, cat: t.cat, chon: t.chon, re: t.re, lop: { ...t.lop }, may: m.may.position.toArray(), kc: m.may.position.distanceTo(m.dieuKhien.target), khung: m.soKhung }; }'


async def main():
    ra = sys.argv[1]
    os.makedirs(ra, exist_ok=True)
    from khe_may import giu_khe
    _khe = giu_khe('kham_pha thao tác')
    from playwright.async_api import async_playwright
    kq = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'])

        async def mot_co(w, h):
            pg = await b.new_page(viewport={'width': w, 'height': h})
            loi, ds = [], []
            pg.on('pageerror', lambda e: loi.append('TRANG ' + str(e)[:300]))
            pg.on('console', lambda m: loi.append(m.type + ' ' + m.text[:300]) if m.type in ('error', 'warning') else None)
            tt = lambda: pg.evaluate(TT)

            def ghi(ten, dat, them=''):
                ds.append({'buoc': ten, 'dat': bool(dat), 'ghi': str(them)})
                print('ĐẠT ' if dat else 'HỎNG', w, ten, them)

            async def cho(ms=350):
                await pg.wait_for_timeout(ms)
            hep = w <= 1100
            await pg.goto('http://127.0.0.1:5183/kham_pha.html?vat=dong_co_xe_may')
            await pg.wait_for_function('() => window.__kiemKhamPha && !document.querySelector(".nap")', timeout=25000)
            a = await tt()
            await cho(1000)
            c = await tt()
            ghi('mở trang là chạy', c['chay'] and c['u'] != a['u'], f"{c['khung'] - a['khung']} khung hình/giây")
            san = await pg.locator('.kp-san canvas').bounding_box()
            x0, y0 = san['x'] + san['width'] / 2, san['y'] + san['height'] / 2

            async def keo(dx, dy):
                await pg.mouse.move(x0, y0)
                await pg.mouse.down()
                for i in range(1, 9):
                    await pg.mouse.move(x0 + dx * i / 8, y0 + dy * i / 8)
                await pg.mouse.up()
                await cho(500)
            a = await tt()
            await keo(160, 40)
            c = await tt()
            ghi('kéo là xoay, không nhảy chặng', c['chang'] == 'tong_quan' and sum(abs(p - q) for p, q in zip(a['may'], c['may'])) > .5)
            a = c
            await pg.mouse.move(x0, y0)
            await pg.mouse.wheel(0, -400)
            await cho(500)
            c = await tt()
            ghi('cuộn là phóng', c['kc'] < a['kc'] * .97, f"{a['kc']:.2f} → {c['kc']:.2f}")
            await pg.click('.ve-goc')
            await cho(900)
            c = await tt()
            ghi('về góc nhìn đầu', c['kc'] > a['kc'] * .95)
            # bốn chặng
            for ch in ('soi_xuyen', 'boc_tach', 'chi_tiet', 'tong_quan'):
                await pg.click(f'[data-chang="{ch}"]')
                await cho(1300)
                c = await tt()
                ghi('chặng ' + ch, c['chang'] == ch and (ch != 'boc_tach' or c['tach'] > .4) and (ch != 'tong_quan' or c['tach'] < .01), f"tách {c['tach']:.2f}, chọn {c['chon']}")
            # bấm mảnh trên hình: điểm mốc của vỏ máy phải
            if hep and await pg.evaluate('() => !!document.querySelector("[data-ngan]:not(button)")'):
                await pg.click('[data-ngan="phai"].nut-ngan')
                await cho()
            p = await pg.evaluate('() => window.__khamPha.chieuMoc("vo_may_phai", [36, -58, -8])')
            await pg.mouse.move(san['x'] + p['x'], san['y'] + p['y'])
            await cho(200)
            c = await tt()
            ghi('rê chuột hiện tên', c['re'] == 'vo_may_phai' and await pg.locator('.re').is_visible(), await pg.locator('.re').text_content())
            await pg.mouse.click(san['x'] + p['x'], san['y'] + p['y'])
            await cho(700)
            c = await tt()
            ghi('bấm mảnh mở thẻ', c['chon'] == 'vo_may_phai' and await pg.locator('.the h2').text_content() == 'Vỏ máy phải')
            await pg.click('[data-noi="o_bi_phai"]')
            await cho()
            c = await tt()
            ghi('"Nối với" nhảy mảnh', c['chon'] == 'o_bi_phai' and await pg.locator('.the h2').text_content() == 'Ổ bi phải')
            await pg.click('.tim input')
            await pg.keyboard.type('xu pap')
            n = await pg.locator('.tim [data-id]').count()
            await pg.keyboard.press('ArrowDown')
            await pg.keyboard.press('Enter')
            await cho()
            c = await tt()
            ghi('tìm không dấu', n == 4 and 'xu_pap' in c['chon'], f"{n} kết quả, mở {c['chon']}")
            # tách, cắt
            await pg.click('[data-chang="boc_tach"]')
            await cho(1200)
            for ten in ('tach', 'cat'):
                bb = await pg.locator(f'[data-keo="{ten}"]').bounding_box()
                await pg.mouse.move(bb['x'] + 9, bb['y'] + bb['height'] / 2)
                await pg.mouse.click(bb['x'] + bb['width'] - 3, bb['y'] + bb['height'] / 2)
                await cho()
                c = await tt()
                ghi('thanh ' + ten, c[ten] > .95, c[ten])
            a = c
            await keo(-120, 0)
            c = await tt()
            ghi('xoay được khi đã tách, đã cắt', c['tach'] > .95 and sum(abs(p - q) for p, q in zip(a['may'], c['may'])) > .5)
            # lớp
            if hep:
                await pg.click('.nut-lop')
            await pg.click('[data-lop="vo"]')
            await cho(900)
            c = await tt()
            hien = await pg.evaluate('() => window.__khamPha.manh.get("vo_may_phai").luoi.some((l) => l.visible)')
            ghi('tắt lớp Vỏ máy', c['lop']['vo'] is False and not hien)
            await pg.screenshot(path=f'{ra}/lop_{w}.png')
            await pg.click('[data-lop="vo"]')
            if hep:
                await pg.click('.nut-lop')
            # dải 720°
            bb = await pg.locator('.dai').bounding_box()
            y = bb['y'] + 20
            await pg.mouse.move(bb['x'] + bb['width'] * .1, y)
            await pg.mouse.down()
            await pg.mouse.move(bb['x'] + bb['width'] * .4, y, steps=4)
            await pg.mouse.move(bb['x'] + bb['width'] * .625, y, steps=4)
            await pg.mouse.up()
            c = await tt()
            ghi('kéo dải 720°', abs(c['u'] - 450) < 3 and not c['chay'], f"{c['u']:.1f}°")
            await pg.keyboard.press('ArrowRight')
            d = await tt()
            ghi('phím mũi tên trên dải', abs(d['u'] - c['u'] - 5) < .01)
            ky = lambda: pg.locator('.dai-ky .dang').inner_text()
            await pg.click('[data-dk="toi"]')
            await cho(150)
            k1 = await ky()
            await pg.click('[data-dk="lui"]')
            await cho(150)
            k2 = await ky()
            ghi('tới, lùi một kỳ', 'Xả' in k1 and 'Nổ' in k2, (k1 + ' / ' + k2).replace('\n', ' '))
            for t, muc in (('0.1', .1), ('0.016666666666666666', 1 / 60)):
                await pg.click(f'[data-toc="{t}"]')
                r = await pg.evaluate('() => new Promise((ok) => { const m = window.__khamPha, u0 = m.trangThai.u, t0 = performance.now(); setTimeout(() => ok(((m.trangThai.u - u0 + 720) % 720) / ((performance.now() - t0) / 1000)), 700); })')
                c = await tt()
                ghi(f'chậm 1/{round(1 / muc)}', c['chay'] and abs(c['tiLe'] - muc) < 1e-6, f'{r:.0f}° mỗi giây' + (' (vượt 720° trong lúc đo)' if muc > .05 else ''))
            await pg.click('[data-dk="phat"]')
            c = await tt()
            await pg.evaluate('() => document.activeElement.blur()')
            await pg.keyboard.press('Space')
            d = await tt()
            ghi('nút dừng, phím cách', not c['chay'] and d['chay'])
            if hep:
                await pg.click('[data-chang="tong_quan"]')
                if await pg.evaluate('() => !!document.querySelector("[data-ngan]:not(button)")'):
                    await pg.click('.nut-ngan[aria-expanded="true"]')
                await cho(900)
                for ten in ('trai', 'phai'):
                    await pg.click(f'.nut-ngan[data-ngan="{ten}"]')
                    await cho(450)
                    bb = await pg.locator(f'.kp-{ten}').bounding_box()
                    s = await pg.locator('.kp-san').bounding_box()
                    await pg.screenshot(path=f'{ra}/ngan_{ten}_{w}.png')
                    de = min(bb['x'] + bb['width'], s['x'] + s['width']) - max(bb['x'], s['x'])
                    ghi('mở ngăn ' + ten + ', không che vật', bb['width'] > 200 and de <= 1, f"ngăn rộng {bb['width']:.0f}, sân {s['width']:.0f}, đè {max(0, de):.0f}")
                    await pg.click(f'.nut-ngan[data-ngan="{ten}"]')
                    await cho(300)
            tran = await pg.evaluate('() => document.documentElement.scrollWidth - innerWidth')
            ghi('trang không tràn ngang', tran <= 0, tran)
            ghi('console sạch', not loi, loi[:3] or '')
            kq[w] = ds
            await pg.close()
        await asyncio.gather(mot_co(1440, 900), mot_co(850, 800))
        await b.close()
    with open(f'{ra}/thao_tac.json', 'w') as f:
        json.dump(kq, f, ensure_ascii=False, indent=1)
    hong = sum(not d['dat'] for v in kq.values() for d in v)
    print('KQ thao tác', {w: f"{sum(d['dat'] for d in v)}/{len(v)}" for w, v in kq.items()})
    sys.exit(1 if hong else 0)

asyncio.run(main())
