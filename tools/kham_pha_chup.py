#!/usr/bin/env python3
"""Chụp và tự kiểm trang Lab khám phá bằng Chrome ẩn (Playwright). Không mở cửa sổ, không đụng Chrome của chủ. Cần app chạy ở 127.0.0.1:5183.

  /usr/bin/python3 tools/kham_pha_chup.py <thư mục ra> [--o tong_quan,soi_no] [--co 1440x900,850x800] [--khong-kiem] [--ten kiem] [--vat hop_so_vi_sai]
  /usr/bin/python3 tools/kham_pha_chup.py <thư mục ra> --mau       chụp trang thật và tệp mẫu cùng trạng thái, ghép cạnh nhau
  /usr/bin/python3 tools/kham_pha_chup.py <thư mục ra> --ghep      chỉ ghép ảnh đã có thành một tấm mỗi cỡ (KHAM_PHA_LUOT_3_<rộng>.jpg, KHAM_PHA_HOP_SO_<rộng>.jpg)
Ra: <ô>_<rộng>.png, <ten>.json. Các cỡ khung chụp cùng lúc; muốn nhanh thì chia --o thành hai lệnh chạy cùng lúc rồi --ghep.
"""
import argparse
import asyncio
import json
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../tools')))
TRANG = 'http://127.0.0.1:5183/kham_pha.html?vat='
SAN_SANG = '() => window.__kiemKhamPha && window.__khamPha && !document.querySelector(".nap")'
NGAN = 'ngan:'
# ô: tên, tham số địa chỉ, việc bấm thêm (bộ chọn CSS, hoặc ngan:<bên> cho khung hẹp)
O = {
    'tong_quan': ('Tổng quan', 'u=60', []),
    'td_no': ('Tổng quan, vào gần kỳ Nổ', 'ky=no&u=398', []),
    'soi': ('Soi xuyên', 'chang=soi_xuyen&u=100', []),
    'tach_100': ('Bóc tách 100 %', 'chang=boc_tach&u=60&tach=100', []),
    'pit_tong': ('Chi tiết: pít-tông', 'chang=chi_tiet&chon=pit_tong&u=398', []),
    'truc_khuyu': ('Chi tiết: trục khuỷu', 'chang=chi_tiet&chon=truc_khuyu&u=235', []),
    'nhom_an': ('Đang ẩn nhóm Vỏ máy', 'u=60', [NGAN + 'trai', '[data-lop="vo"]']),
    'tung_ky': ('"Xem từng kỳ" đang chạy', 'u=60', ['[data-xem="tung"]', '[data-xem="tiep"]', '[data-xem="tiep"]']),
    # chỉ ở khung có ngăn
    'ngan_trai': ('Mở ngăn Bộ phận', 'u=60', [NGAN + 'trai']),
    'ngan_phai': ('Mở ngăn Thông tin', 'u=60', [NGAN + 'phai']),
    # ô phụ để soi lúc làm
    'td_no_lua': ('Nổ: lúc đánh lửa', 'ky=no&u=356', []), 'td_hut': ('Tiêu điểm Hút', 'ky=hut&u=100', []), 'td_nen': ('Tiêu điểm Nén', 'ky=nen&u=318', []), 'td_xa': ('Tiêu điểm Xả', 'ky=xa&u=632', []),
    'bang_xem': ('Bảng Xem đang mở', 'u=60', ['.mo-xem']), 'tim': ('Đang tìm', 'u=60', [NGAN + 'trai', 'gõ:xu pap']),
}
# mỗi vật một bộ ô; thêm vật thì thêm một dòng ở BO
O_HOP_SO = {
    'tong_quan': ('Tổng quan', 'so=1&u=40', []),
    'soi_1': ('Soi xuyên ở số 1', 'chang=soi_xuyen&so=1&u=40', []),
    'soi_5': ('Soi xuyên ở số 5', 'chang=soi_xuyen&so=5&u=40', []),
    'so_lui': ('Số lùi', 'ky=lui&u=40', []),
    'vao_cua': ('Vào cua (bộ vi sai)', 'ky=cua&u=40', []),
    'tach_100': ('Bóc tách 100 %', 'chang=boc_tach&so=1&tach=100&u=40', []),
    'ong_truot': ('Chi tiết: ống trượt đồng tốc', 'chang=chi_tiet&chon=ong_truot_12&so=1&u=40', []),
    've_tinh': ('Chi tiết: bánh răng vệ tinh', 'chang=chi_tiet&chon=ve_tinh_1&so=2&lai=-70&u=40', []),
    'td_1': ('Vào gần số 1', 'ky=so_1&u=40', []), 'td_2': ('Vào gần số 2', 'ky=so_2&u=40', []), 'td_3': ('Vào gần số 3', 'ky=so_3&u=40', []), 'td_4': ('Vào gần số 4', 'ky=so_4&u=40', []), 'td_5': ('Vào gần số 5', 'ky=so_5&u=40', []), 'td_0': ('Số 0', 'ky=mo&u=40', []),
    'thang': ('Bộ vi sai khi đi thẳng', 'ky=cua&lai=0&u=40', []), 'soi_lui': ('Soi xuyên ở số lùi', 'chang=soi_xuyen&so=R&u=40', []),
    'tung_so': ('"Xem từng số" đang chạy', 'u=40', ['[data-xem="tung"]', '[data-xem="tiep"]', '[data-xem="tiep"]']),
    'ngan_trai': ('Mở ngăn Bộ phận', 'u=40', [NGAN + 'trai']), 'ngan_phai': ('Mở ngăn Thông tin', 'u=40', [NGAN + 'phai']),
}
BO = {'dong_co_xe_may': (O, 'KHAM_PHA_LUOT_3', True), 'hop_so_vi_sai': (O_HOP_SO, 'KHAM_PHA_HOP_SO', False)}  # bộ ô, tên ảnh ghép, có ghép thêm ảnh mở ngăn không
CHINH = list(O)[:8]
VAT, GHEP, CO_NGAN = 'dong_co_xe_may', 'KHAM_PHA_LUOT_3', True
CO = '1440x900,1024x768,850x800,640x800'
cac_o = lambda w: CHINH + (['ngan_trai', 'ngan_phai'] if w <= 850 and CO_NGAN else [])


async def lam(pg, viec):
    for v in viec:
        if v.startswith(NGAN):
            if pg.viewport_size['width'] <= 1100:
                await pg.click(f'.tren [data-ngan="{v[len(NGAN):]}"]')
        elif v.startswith('gõ:'):
            await pg.click('.tim input')
            await pg.keyboard.type(v[3:])
        else:
            await pg.click(v)
        await pg.wait_for_timeout(120)


def ghep(ra, cac_co=CO):
    from PIL import Image, ImageDraw, ImageFont
    chu = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 30)
    for co in cac_co.split(','):
        w, h = (int(v) for v in co.split('x'))
        ds, cot, rw = cac_o(w), 2 if w >= 1000 else 5 if CO_NGAN else 4, 1200 if w >= 1440 else w
        rh, hang = round(h * rw / w), -(-len(ds) // cot)
        to = Image.new('RGB', (cot * (rw + 20) + 20, hang * (rh + 66) + 20), '#ffffff')
        d = ImageDraw.Draw(to)
        for i, o in enumerate(ds):
            x, y = 20 + i % cot * (rw + 20), 14 + i // cot * (rh + 66)
            d.text((x, y), f'{i + 1}. {O[o][0]}', fill='#090a2b', font=chu)
            to.paste(Image.open(f'{ra}/{o}_{w}.png').convert('RGB').resize((rw, rh), Image.LANCZOS), (x, y + 44))
        to.save(f'{ra}/{GHEP}_{w}.jpg', quality=88)
        print('KQ ghép', f'{GHEP}_{w}.jpg', to.size)


async def so_mau(b, ra):
    """trang thật và tệp mẫu ở 1440 × 900, cùng trạng thái: Chi tiết, pít-tông, kỳ Nổ, nhóm Hút xả đang ẩn"""
    from PIL import Image, ImageDraw, ImageFont
    pg = await b.new_page(viewport={'width': 1440, 'height': 900})
    await pg.goto(TRANG + VAT + '&u=406')
    await pg.wait_for_function(SAN_SANG, timeout=15000)
    await lam(pg, ['[data-chang="soi_xuyen"]', '[data-lop="hut_xa"]', '[data-manh="pit_tong"]', '[data-nhom="hut_xa"] .nhom span', '[data-nhom="phoi_khi"] .nhom span', '[data-nhom="danh_lua"] .nhom span'])
    await pg.evaluate('() => { document.querySelector(".cay").scrollTop = 0; document.activeElement.blur(); window.__khamPha.datCat(1); window.__khamPha.phat(true); window.__khamPha.toiDich(); }')
    await pg.mouse.move(1200, 20)
    await pg.wait_for_timeout(100)
    await pg.screenshot(path=f'{ra}/so_mau_that.png')
    p2 = await b.new_page(viewport={'width': 1440, 'height': 1000})
    await p2.goto('file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '../../KHAM_PHA_3D/MAU_BO_CUC_NUT.html')))
    await p2.wait_for_timeout(300)
    await p2.locator('.kp').screenshot(path=f'{ra}/so_mau_mau.png')
    to = Image.new('RGB', (2 * 1440 + 60, 980), '#ffffff')
    d = ImageDraw.Draw(to)
    chu = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 30)
    for i, (t, f) in enumerate((('Tệp mẫu', 'so_mau_mau'), ('Trang thật', 'so_mau_that'))):
        d.text((20 + i * 1460, 14), t, fill='#090a2b', font=chu)
        to.paste(Image.open(f'{ra}/{f}.png').convert('RGB'), (20 + i * 1460, 60))
    to.save(f'{ra}/SO_VOI_MAU_1440.jpg', quality=90)
    print('KQ so mẫu', to.size)


async def main():
    global O, VAT, GHEP, CO_NGAN, CHINH
    p = argparse.ArgumentParser()
    p.add_argument('ra'), p.add_argument('--o', default=''), p.add_argument('--co', default=CO), p.add_argument('--ten', default='kiem')
    p.add_argument('--vat', default=VAT, choices=list(BO))
    p.add_argument('--ghep', action='store_true'), p.add_argument('--mau', action='store_true'), p.add_argument('--khong-kiem', action='store_true')
    a = p.parse_args()
    VAT, (O, GHEP, CO_NGAN) = a.vat, BO[a.vat]
    CHINH = list(O)[:8]
    os.makedirs(a.ra, exist_ok=True)
    if a.ghep:
        ghep(a.ra, a.co)
        return
    from khe_may import giu_khe
    _khe = giu_khe('kham_pha chụp')
    from playwright.async_api import async_playwright
    kq = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'])
        if a.mau:
            await so_mau(b, a.ra)
            await b.close()
            return

        async def mot_co(co):
            w, h = (int(v) for v in co.split('x'))
            pg = await b.new_page(viewport={'width': w, 'height': h})
            loi = []
            pg.on('pageerror', lambda e: loi.append('TRANG ' + str(e)[:300]))
            pg.on('console', lambda m: loi.append(m.type + ' ' + m.text[:300]) if m.type in ('error', 'warning') else None)
            for i, o in enumerate(a.o.split(',') if a.o else cac_o(w)):
                if o.startswith('ngan_') and w > 1100:
                    continue
                loi.clear()
                await pg.goto(f'{TRANG}{VAT}&{O[o][1]}')
                try:
                    await pg.wait_for_function(SAN_SANG, timeout=15000)
                except Exception:
                    print('CẦN SỬA', o, w, 'không mở được', loi[:4])
                    kq[f'{o}_{w}'] = {'loi': ['không mở được'], 'console': list(loi)}
                    continue
                await lam(pg, O[o][2])
                await pg.evaluate('() => window.__khamPha.toiDich()')
                await pg.wait_for_timeout(450)
                await pg.screenshot(path=f'{a.ra}/{o}_{w}.png')
                if a.khong_kiem:
                    print('CHỤP', o, w, loi[:3] or '')
                    continue
                # đổi cỡ khung (G8) không phụ thuộc trạng thái đang mở: chạy ở ô đầu của mỗi cỡ
                k = await pg.evaluate(f'() => window.__kiemKhamPha({{ chiTiet: true, doiCo: {json.dumps(i == 0)} }})')
                kq[f'{o}_{w}'] = {**k, 'console': list(loi)}
                g = k['ghi']
                print('ĐẠT' if not k['loi'] and not loi else 'CẦN SỬA', o, w, f"dòng {g['dongThay']}, tiêu điểm {list(g['tieuDiem'].values())}", '; '.join(k['loi'][:8]), loi[:3] or '')
            await pg.close()
        await asyncio.gather(*[mot_co(c) for c in a.co.split(',')])
        await b.close()
    if kq:
        with open(f'{a.ra}/{a.ten}.json', 'w') as f:
            json.dump(kq, f, ensure_ascii=False, indent=1)
        hong = [k for k, v in kq.items() if v['loi'] or v['console']]
        print(f'KQ kiểm {len(kq) - len(hong)}/{len(kq)} ô đạt', hong or '')
        sys.exit(1 if hong else 0)

asyncio.run(main())
