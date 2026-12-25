#!/usr/bin/env python3
"""Chụp và tự kiểm trang Lab khám phá bằng Chrome ẩn (Playwright). Không mở cửa sổ, không đụng Chrome của chủ. Cần app chạy ở 127.0.0.1:5183.

  /usr/bin/python3 tools/kham_pha_chup.py <thư mục ra> [--o tong_quan,soi_no] [--co 1440x900,850x800] [--ghep] [--ti 1]
Ra: <ô>_<rộng>.png, kiem.json; --ghep thêm KHAM_PHA_LUOT_2.jpg (1440) và KHAM_PHA_LUOT_2_850.jpg. Hai cỡ khung chụp cùng lúc.
"""
import argparse
import asyncio
import json
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../tools')))
O = {
    'tong_quan': ('Tổng quan, danh sách bộ phận', 'u=60'),
    'td_hut': ('Tiêu điểm Hút', 'ky=hut&u=100'),
    'td_nen': ('Tiêu điểm Nén', 'ky=nen&u=318'),
    'td_no_lua': ('Nổ: lúc đánh lửa', 'ky=no&u=356'),
    'td_no_luc': ('Nổ: lúc truyền lực', 'ky=no&u=398'),
    'td_xa': ('Tiêu điểm Xả', 'ky=xa&u=632'),
    'truc_khuyu': ('Chi tiết: trục khuỷu', 'chang=chi_tiet&chon=truc_khuyu&u=235'),
    'pit_tong': ('Chi tiết: pít-tông', 'chang=chi_tiet&chon=pit_tong&u=60'),
    # ô phụ để soi lúc làm
    'soi_no': ('Soi xuyên, kỳ Nổ', 'chang=soi_xuyen&u=392'),
    'soi_cat': ('Soi xuyên có mặt cắt', 'chang=soi_xuyen&u=100&cat=100'),
    'tach_50': ('Bóc tách 50 %', 'chang=boc_tach&u=60&tach=50'),
    'tach_100': ('Bóc tách 100 %', 'chang=boc_tach&u=60&tach=100'),
    'truc_cam': ('Chi tiết: trục cam', 'chang=chi_tiet&chon=truc_cam&u=60'),
    'cat_dac': ('Mặt cắt đặc', 'chang=boc_tach&u=100&tach=0&cat=100'),
    'soi_hut': ('Soi hút', 'chang=soi_xuyen&u=95'), 'soi_nen': ('Soi nén', 'chang=soi_xuyen&u=348'), 'soi_xa': ('Soi xả', 'chang=soi_xuyen&u=620'),
}
CHINH = list(O)[:8]
KHUNG_850 = {'tong_quan': 'trai'}  # ngăn mở sẵn ở khung hẹp để thấy danh sách


async def main():
    p = argparse.ArgumentParser()
    p.add_argument('ra'), p.add_argument('--o', default=','.join(CHINH)), p.add_argument('--co', default='1440x900,850x800')
    p.add_argument('--ghep', action='store_true'), p.add_argument('--ti', type=float, default=1), p.add_argument('--js', default=''), p.add_argument('--khong-kiem', action='store_true')
    a = p.parse_args()
    os.makedirs(a.ra, exist_ok=True)
    from khe_may import giu_khe
    _khe = giu_khe('kham_pha chụp')
    from playwright.async_api import async_playwright
    kq = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'])

        async def mot_co(co):
            w, h = (int(v) for v in co.split('x'))
            pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=a.ti)
            loi = []
            pg.on('pageerror', lambda e: loi.append('TRANG ' + str(e)[:300]))
            pg.on('console', lambda m: loi.append(m.type + ' ' + m.text[:300]) if m.type in ('error', 'warning') else None)
            for o in a.o.split(','):
                loi.clear()
                await pg.goto(f'http://127.0.0.1:5183/kham_pha.html?vat=dong_co_xe_may&{O[o][1]}')
                try:
                    await pg.wait_for_function('() => window.__kiemKhamPha && !document.querySelector(".nap")', timeout=25000)
                except Exception:
                    print('CẦN SỬA', o, w, 'không mở được', loi[:4])
                    await pg.screenshot(path=f'{a.ra}/{o}_{w}.png')
                    continue
                if a.js:
                    print(o, w, json.dumps(await pg.evaluate(a.js), ensure_ascii=False)[:1500])
                if w <= 1100 and o in KHUNG_850:
                    await pg.click(f'.nut-ngan[data-ngan="{KHUNG_850[o]}"]')
                    await pg.wait_for_timeout(200)
                await pg.evaluate('() => window.__khamPha.toiDich()')
                await pg.wait_for_timeout(200)
                await pg.screenshot(path=f'{a.ra}/{o}_{w}.png')
                if a.khong_kiem:
                    print('CHỤP', o, w, loi[:3] or '')
                    continue
                k = await pg.evaluate('() => window.__kiemKhamPha({ chiTiet: true })')
                kq[f'{o}_{w}'] = {**k, 'console': list(loi)}
                print('ĐẠT' if not k['loi'] and not loi else 'CẦN SỬA', o, w, json.dumps(k['ghi'], ensure_ascii=False), '; '.join(k['loi'][:12]), loi[:3] or '')
            await pg.close()
        await asyncio.gather(*[mot_co(c) for c in a.co.split(',')])
        await b.close()
    with open(f'{a.ra}/kiem.json', 'w') as f:
        json.dump(kq, f, ensure_ascii=False, indent=1)
    if a.ghep:
        from PIL import Image, ImageDraw, ImageFont
        chu = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 30)
        for co, ten, cot in (('1440x900', 'KHAM_PHA_LUOT_2.jpg', 2), ('850x800', 'KHAM_PHA_LUOT_2_850.jpg', 3)):
            w, h = (int(v) for v in co.split('x'))
            rw = 1200 if cot == 2 else 850
            rh = round(h * rw / w)
            hang = -(-len(CHINH) // cot)
            to = Image.new('RGB', (cot * (rw + 20) + 20, hang * (rh + 66) + 20), '#ffffff')
            d = ImageDraw.Draw(to)
            for i, o in enumerate(CHINH):
                x, y = 20 + i % cot * (rw + 20), 14 + i // cot * (rh + 66)
                d.text((x, y), f'{i + 1}. {O[o][0]}', fill='#090a2b', font=chu)
                to.paste(Image.open(f'{a.ra}/{o}_{w}.png').convert('RGB').resize((rw, rh), Image.LANCZOS), (x, y + 44))
            to.save(f'{a.ra}/{ten}', quality=88)
            print('KQ ghép', ten, to.size)

asyncio.run(main())
