#!/usr/bin/env python3
"""Thử thao tác thật (chuột, phím) trên trang Lab khám phá bằng Chrome ẩn, hai cỡ khung cùng lúc.
  /usr/bin/python3 tools/kham_pha_thao_tac.py <thư mục ra> [phần] [--vat hop_so_vi_sai]   → in từng bước ĐẠT / HỎNG, ghi thao_tac_<phần>.json
Phần: chung (bốn chặng, tách, cắt, mắt nhóm, dải, ngăn) · tieu_diem (danh sách bộ phận, máy quay theo kỳ) · vong ("Xem từng kỳ" trọn vòng, giảm chuyển động) · nut (lọc cây, phím, mắt nhóm, bấm và kéo dải kỳ, cụm Xem, đổi cỡ khung) · nhip (hình/giây, chạy một mình).
Bốn phần đầu không phụ thuộc nhau, chạy cùng lúc được.
Vật chạy theo cảnh (hoat_dong.loai = "canh") đi kịch bản riêng ở kham_pha_thao_tac_canh.py: chung · canh · vong · nhip.
"""
import asyncio
import json
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../tools')))
TT = '() => { const m = window.__khamPha, t = m.trangThai; return { u: t.u, chay: t.chay, tiLe: t.tiLe, chang: t.chang, tach: t.tach, cat: t.cat, chon: t.chon, re: t.re, lop: { ...t.lop }, may: m.may.position.toArray(), kc: m.may.position.distanceTo(m.dieuKhien.target), khung: m.soKhung }; }'


async def main():
    doi = sys.argv[1:]
    vat = 'dong_co_xe_may'
    if '--vat' in doi:
        i = doi.index('--vat')
        vat = doi[i + 1]
        del doi[i:i + 2]
    ra, phan = doi[0], (doi[1:] or ['chung'])[0]
    theo_canh = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../assets/models/kham_pha/{vat}/vat.json')))['hoat_dong'].get('loai') == 'canh'
    os.makedirs(ra, exist_ok=True)
    from khe_may import giu_khe
    _khe = giu_khe(f'kham_pha thao tác {phan}')
    from playwright.async_api import async_playwright
    kq = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'])

        async def mot_co(w, h):
            pg = await b.new_page(viewport={'width': w, 'height': h})
            pg.set_default_timeout(6000)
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
            san = await pg.locator('.san canvas').bounding_box()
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
            await pg.click('[data-xem="goc"]')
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
                await pg.click('.tren [data-ngan="phai"]')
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
            if hep:
                await pg.click('.tren [data-ngan="trai"]')
                await cho()
            await pg.click('.tim input')
            await pg.keyboard.type('xu pap')
            n = await pg.locator('.cay [data-manh]:visible').count()
            await pg.keyboard.press('Enter')
            await cho()
            c = await tt()
            ghi('tìm không dấu', n == 4 and 'xu_pap' in c['chon'], f"{n} kết quả, mở {c['chon']}")
            # tách, cắt
            await pg.click('[data-chang="boc_tach"]')
            await cho(1200)
            if hep and await pg.locator('.tren [aria-expanded="true"]').count():
                await pg.click('.tren [aria-expanded="true"]')
                await cho()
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
                await pg.click('.tren [data-ngan="trai"]')
                await cho()
            await pg.click('[data-lop="vo"]')
            await cho(900)
            c = await tt()
            hien = await pg.evaluate('() => window.__khamPha.manh.get("vo_may_phai").luoi.some((l) => l.visible)')
            ghi('tắt lớp Vỏ máy', c['lop']['vo'] is False and not hien)
            await pg.screenshot(path=f'{ra}/lop_{w}.png')
            await pg.click('[data-lop="vo"]')
            if hep:
                await pg.click('.tren [data-ngan="trai"]')
                await cho()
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
            ky = lambda: pg.locator('.moc.dang').inner_text()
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
                    await pg.click('.tren [aria-expanded="true"]')
                await cho(900)
                for ten in ('trai', 'phai'):
                    await pg.click(f'.tren [data-ngan="{ten}"]')
                    await cho(450)
                    bb = await pg.locator(f'#kp-{ten}').bounding_box()
                    s = await pg.locator('.san').bounding_box()
                    await pg.screenshot(path=f'{ra}/ngan_{ten}_{w}.png')
                    de = min(bb['x'] + bb['width'], s['x'] + s['width']) - max(bb['x'], s['x'])
                    ghi('mở ngăn ' + ten + ', không che vật', bb['width'] > 200 and de <= 1, f"ngăn rộng {bb['width']:.0f}, sân {s['width']:.0f}, đè {max(0, de):.0f}")
                    await pg.click(f'.tren [data-ngan="{ten}"]')
                    await cho(300)
            tran = await pg.evaluate('() => document.documentElement.scrollWidth - innerWidth')
            ghi('trang không tràn ngang', tran <= 0, tran)
            ghi('console sạch', not loi, loi[:3] or '')
            kq[w] = ds
            await pg.close()
        TRANG = 'http://127.0.0.1:5183/kham_pha.html?vat=dong_co_xe_may'
        XEM = """() => { const m = window.__khamPha, t = m.trangThai, c = m.canhHien(), s = document.querySelector('.san').getBoundingClientRect(), b = c && m.khungManh(c.manh);
          return { xem: t.xem && { ...t.xem }, u: t.u, chay: t.chay, chang: t.chang, chon: t.chon, tro: t.tro, tay: m.tay, bay: m.dangBay, luot: t.xem?.loai === 'ky' && m.tieuDiem.tai(t.u, { ky: t.xem.ky }).length > 1, tiLe: t.tiLe, cat: t.cat, ky: document.querySelector('.loi strong').textContent,
            canh: c && m.tieuDiem.canh.indexOf(c), kk: c && c.khoanh_khac, may: m.may.position.toArray(), tam: m.dieuKhien.target.toArray(), toan: m.may.position.distanceTo(m.dieuKhien.target),
            trong: b && b.x0 >= 0 && b.y0 >= 0 && b.x1 <= s.width && b.y1 <= s.height, cao: b && (b.y1 - b.y0) / s.height }; }"""

        def dung(w, ds, loi, pg):
            def ghi(ten, dat, them=''):
                ds.append({'buoc': ten, 'dat': bool(dat), 'ghi': str(them)})
                print('ĐẠT ' if dat else 'HỎNG', w, ten, them)
            pg.on('pageerror', lambda e: loi.append('TRANG ' + str(e)[:300]))
            pg.on('console', lambda m: loi.append(m.type + ' ' + m.text[:300]) if m.type in ('error', 'warning') else None)
            return ghi

        async def mo(pg, them=''):
            await pg.goto(TRANG + them)
            await pg.wait_for_function('() => window.__kiemKhamPha && window.__khamPha && !document.querySelector(".nap")', timeout=25000)
        lech = lambda a, b: max(abs(p - q) for p, q in zip(a, b))

        async def tieu_diem(w, h):
            pg = await b.new_page(viewport={'width': w, 'height': h})
            pg.set_default_timeout(6000)
            ds, loi, hep = [], [], w <= 1100
            ghi = dung(w, ds, loi, pg)
            tt = lambda: pg.evaluate(XEM)
            cho = pg.wait_for_timeout
            await mo(pg)

            async def mo_menu():
                if hep and not await pg.locator('.cay').is_visible():
                    await pg.click('.tren [data-ngan="trai"]')
                    await cho(300)
            # ---- danh sách bộ phận
            await mo_menu()
            n = await pg.locator('.cay [data-manh]').count()
            g = await pg.locator('.cay [data-nhom]').count()
            ghi('danh sách đủ mảnh, đủ nhóm', n == 31 and g == 5, f'{n} dòng, {g} nhóm')
            v = await pg.evaluate("() => { const a = document.querySelector('.cay').getBoundingClientRect(), k = document.querySelector('.dai').getBoundingClientRect(), t = document.querySelector('.trai'); return { cay: a.height, kyDay: k.bottom, kyTren: k.top, cayDay: a.bottom, cuon: t.scrollHeight - t.clientHeight, h: innerHeight }; }")
            ghi('danh sách và dải kỳ cùng thấy', v['cay'] > 140 and v['cayDay'] <= v['kyTren'] + 1 and v['kyDay'] <= v['h'] and v['cuon'] <= 1, f"danh sách cao {v['cay']:.0f}")
            for ch in ('tong_quan', 'soi_xuyen', 'boc_tach'):
                await pg.click(f'[data-chang="{ch}"]')
                await mo_menu()
                await pg.evaluate('() => { document.querySelector(".cay").scrollTop = 0; }')
                await pg.locator('.cay [data-manh="xi_lanh"]').hover()
                await cho(250)
                c = await pg.evaluate('() => [window.__khamPha.trangThai.tro, window.__khamPha.manh.get("xi_lanh").tro.every((x) => x.visible)]')
                ghi(f'rê dòng thì mảnh sáng, chặng {ch}', c == ['xi_lanh', True])
            await pg.locator('.cay [data-manh="thanh_truyen"]').hover()
            await pg.click('[data-chang="tong_quan"]')
            await mo_menu()
            await pg.locator('.cay [data-manh="thanh_truyen"]').hover()
            await cho(700)
            await pg.screenshot(path=f'{ra}/re_menu_{w}.png')
            await pg.click('.cay [data-manh="thanh_truyen"]')
            await cho(600)
            c = await tt()
            ghi('bấm dòng ra thẻ', c['chang'] == 'chi_tiet' and c['chon'] == 'thanh_truyen' and 'Thanh truyền' in await pg.locator('.the h2').inner_text())
            ghi('dòng đang xem tô đậm', await pg.locator('.cay [aria-selected="true"]').get_attribute('data-manh') == 'thanh_truyen')
            # bấm mảnh trên hình: danh sách cuộn tới dòng của nó
            await pg.click('[data-chang="tong_quan"]')
            await mo_menu()
            await pg.evaluate('() => { document.querySelector(".cay").scrollTop = 9999; }')
            await cho(900)
            san = await pg.locator('.san canvas').bounding_box()
            p = await pg.evaluate('() => window.__khamPha.chieuMoc("vo_may_phai", [36, -58, -8])')
            await pg.mouse.click(san['x'] + p['x'], san['y'] + p['y'])
            await cho(400)
            await mo_menu()
            await cho(200)
            v = await pg.evaluate("() => { const a = document.querySelector('.cay').getBoundingClientRect(), li = document.querySelector('.cay [aria-selected=\"true\"]'), r = li.getBoundingClientRect(); return [li.dataset.manh, r.top >= a.top + 28 && r.bottom <= a.bottom + 1]; }")
            ghi('bấm mảnh trên hình, danh sách cuộn tới dòng', v == ['vo_may_phai', True], v)
            # bàn phím
            await pg.click('[data-bp="gap"]')
            ghi('Thu gọn', await pg.locator('.cay [data-manh]:visible').count() == 0)
            await pg.keyboard.press('Tab')  # ô tìm
            await pg.keyboard.press('Tab')
            await pg.keyboard.press('ArrowRight')
            await pg.keyboard.press('ArrowDown')
            await pg.keyboard.press('ArrowDown')
            await cho(120)
            c = await tt()
            t1 = await pg.evaluate('() => document.activeElement.dataset.manh')
            await pg.keyboard.press('Enter')
            await cho(300)
            d = await tt()
            ghi('đi bằng phím: mở nhóm, xuống, sáng, Enter', t1 == 'vo_may_trai' and c['tro'] == t1 and d['chon'] == t1, t1)
            if hep:
                ghi('khung hẹp: chỗ đang đứng theo sang thẻ', await pg.evaluate('() => document.activeElement.matches(".the h2")'))
                await pg.click('.tren [data-ngan="phai"]')
            # đồ thị thấy đủ ở Chi tiết (1440 × 900), mọi mảnh
            if not hep:
                v = await pg.evaluate("() => { const o = []; for (const m of window.__khamPha.vat.manh) { window.__khamPha.chon(m.id); const a = document.querySelector('.phai > .nguon').getBoundingClientRect(), b = document.querySelector('.phai').getBoundingClientRect(); if (a.bottom > b.bottom) o.push([m.id, Math.round(a.bottom - b.bottom)]); } return o; }")
                ghi('Chi tiết: đồ thị và dòng nguồn thấy đủ, không cuộn, cả 31 mảnh', not v, v)
            # ---- máy quay theo kỳ
            await pg.click('[data-chang="tong_quan"]')
            await cho(900)
            goc = await tt()
            bb = await pg.locator('.dai').bounding_box()
            TEN = ['Hút', 'Nén', 'Nổ', 'Xả']

            async def toi_noi():  # đang lướt giữa hai cảnh của cùng một kỳ thì đợi lướt xong rồi mới đo khung
                # đợi và đọc trong cùng một khung hình, để u không kịp chạy tiếp giữa hai lần gọi
                return await (await pg.wait_for_function("() => { const o = (" + XEM + ")(); return !o.bay && !o.luot && o; }", timeout=8000)).json_value()

            async def xem_ky(cach, i):
                await cho(1250)
                c = await tt()
                await cho(500)
                d = await toi_noi()
                rong = c['toan'] < goc['toan'] * .75
                ghi(f'{cach} {TEN[i]}: bay tới, thấy trọn, phát chậm', c['xem'] == {'loai': 'ky', 'ky': i} and not c['bay'] and d['trong'] and d['cao'] >= .35 and c['ky'] == TEN[i] and d['u'] != c['u'] and rong and c['chang'] == 'tong_quan',
                    f"cao {d['cao'] * 100:.0f} %, gần {goc['toan'] / c['toan']:.1f} lần, u {c['u']:.0f} → {d['u']:.0f}")
            for i in range(4):
                await pg.mouse.click(bb['x'] + bb['width'] * (i + .5) / 4, bb['y'] + 18)
                await xem_ky('bấm dải', i)
            await pg.click('[data-dk="toi"]')
            await xem_ky('nút tới', 0)
            await pg.click('[data-dk="lui"]')
            await xem_ky('nút lùi', 3)
            await pg.focus('.moc[data-ky="1"]')
            await pg.keyboard.press('Enter')
            await xem_ky('mốc bằng phím Enter', 1)
            a = await tt()
            await pg.click('[data-xem="toan"]')
            await cho(1500)
            c = await tt()
            ghi('nút Toàn cảnh', c['xem'] is None and c['cat'] == 0 and abs(c['tiLe'] - 1 / 60) < 1e-9 and c['toan'] > a['toan'] * 1.3)
            # phát thường qua nhiều kỳ: máy quay không nhảy
            ky, tam = set(), []
            for _ in range(14):
                c = await tt()
                ky.add(c['ky'])
                tam.append(c['tam'])
                await cho(200)
            ghi('phát thường: máy quay không nhảy theo kỳ', len(ky) >= 3 and max(lech(tam[0], x) for x in tam) < .05 and c['xem'] is None, f'qua {len(ky)} kỳ')
            # kéo xoay giữa lúc bay
            x0, y0 = san['x'] + san['width'] * .5, san['y'] + san['height'] * .5
            await pg.mouse.move(x0, y0)
            await pg.evaluate('() => { const m = window.__khamPha; m.datU(200); m.vaoKy(2); }')
            await cho(250)
            await pg.mouse.down()
            await pg.mouse.move(x0 + 12, y0 + 2)
            c = await tt()
            t0 = c['tam']
            await pg.mouse.move(x0 + 90, y0 + 20, steps=6)
            await pg.mouse.up()
            await cho(900)
            d = await tt()
            ghi('kéo xoay giữa lúc bay: dừng theo tay ngay', c['tay'] and not c['bay'] and lech(t0, d['tam']) < 1e-6 and d['tay'])
            ghi('kéo xoay giữa lúc bay: hình vẫn tới đúng kỳ Nổ', 341 <= d['u'] < 541 and d['ky'] == 'Nổ', f"u {d['u']:.0f}")
            ghi('hiện nút Về tiêu điểm', await pg.locator('[data-xem="ve"]').is_visible())
            await pg.click('[data-xem="ve"]')
            await cho(1200)
            c = await toi_noi()
            ghi('Về tiêu điểm', not c['tay'] and c['trong'] and c['xem'] == {'loai': 'ky', 'ky': 2}, f"u {c['u']:.0f}, cảnh {c['canh']}")
            # đoạn lướt từ bugi xuống trục khuỷu: ngắn, pít-tông (mảnh chung của hai cảnh) luôn trong khung, hai đầu thấy trọn
            v = await pg.evaluate("""() => new Promise((ok) => { const m = window.__khamPha, s = document.querySelector('.san').getBoundingClientRect(); m.datU(346); m.phat(true); let t0 = 0, dai = 0, ngoai = 0, n = 0, het = false; const h = performance.now();
              const f = () => { const u = m.trangThai.u, l = m.tieuDiem.tai(u, { ky: 2 }).length > 1, b = m.khungManh(['pit_tong']); n++;
                if (b.x0 < 0 || b.y0 < 0 || b.x1 > s.width || b.y1 > s.height) ngoai++;
                if (l && !t0) t0 = performance.now(); if (!l && t0 && !dai) dai = performance.now() - t0;
                if (dai || performance.now() - h > 8000) ok({ dai, ngoai, n }); else requestAnimationFrame(f); }; f(); })""")
            ghi('Nổ: lướt từ bugi xuống trục khuỷu dưới 1 giây, pít-tông luôn trong khung', 0 < v['dai'] < 1000 and v['ngoai'] == 0, f"{v['dai']:.0f} ms, {v['n']} khung")
            await pg.mouse.move(x0, y0)
            await pg.mouse.wheel(0, 200)
            await cho(200)
            ghi('cuộn phóng cũng giành máy quay', (await tt())['tay'])
            # công tắc máy quay theo kỳ
            await pg.click('[data-xem="theo"]')
            await cho(1000)
            do = await pg.evaluate("""() => new Promise((ok) => { const m = window.__khamPha, o = { ky: new Set(), nhay: 0, trong: 0, n: 0 }; let p = m.may.position.clone(), u0 = m.trangThai.u, di = 0; m.datTocDo(1 / 60);
              const f = () => { const q = m.may.position.clone(), c = m.canhHien(); o.nhay = Math.max(o.nhay, q.distanceTo(p)); p = q; if (c) o.ky.add(c.ky); o.n++; di += (m.trangThai.u - u0 + 720) % 720; u0 = m.trangThai.u; if (di < 760) requestAnimationFrame(f); else ok({ ky: o.ky.size, nhay: o.nhay, n: o.n }); }; f(); })""")
            c = await tt()
            ghi('Máy quay theo kỳ: lướt qua bốn kỳ, không cắt cảnh', c['xem'] == {'loai': 'theo_ky'} and do['ky'] == 4 and do['nhay'] < .6, f"bước lớn nhất {do['nhay']:.2f}, {do['n']} khung")
            await pg.click('[data-toc="0.1"]')
            await cho(300)
            ghi('phát nhanh 1/10: máy quay thôi bám', (await tt())['canh'] is None)
            await pg.click('[data-xem="theo"]')
            await cho(200)
            ghi('tắt công tắc', (await tt())['xem'] is None)
            # kỳ bấm từ Bóc tách: lắp lại rồi soi
            await pg.click('[data-chang="boc_tach"]')
            await cho(700)
            await pg.mouse.click(bb['x'] + bb['width'] * .6, bb['y'] + 18)
            await cho(1800)
            c = await toi_noi()
            ghi('bấm kỳ lúc đang tách: lắp lại rồi vào tiêu điểm', c['chang'] == 'soi_xuyen' and c['trong'] and await pg.evaluate('() => window.__khamPha.trangThai.tach === 0'))
            await pg.keyboard.press('Escape')
            await cho(100)
            ghi('phím Esc về toàn cảnh', (await tt())['xem'] is None)
            ghi('console sạch', not loi, loi[:3] or '')
            kq[w] = ds
            await pg.close()

        async def vong(w, h, tu_chay):
            pg = await b.new_page(viewport={'width': w, 'height': h})
            pg.set_default_timeout(6000)
            ds, loi = [], []
            ghi = dung(w, ds, loi, pg)
            tt = lambda: pg.evaluate(XEM)
            cho = pg.wait_for_timeout
            await mo(pg)
            if not tu_chay:  # bấm Tiếp từng bước, Tự chạy tắt; bước dừng thì phải đứng yên
                await pg.click('[data-xem="tung"]')
                await pg.click('[data-xem="tu_chay"]')
                await cho(1000)
                buoc = []
                for i in range(5):
                    await pg.click('[data-xem="tiep"]')
                    await pg.wait_for_function('() => { const m = window.__khamPha, c = m.canhHien(); return c && !m.dangBay && m.trangThai.u === c.khoanh_khac; }', timeout=9000)
                    await cho(300)
                    c = await tt()
                    await pg.screenshot(path=f'{ra}/vong_{i + 1}_{w}.png')
                    await cho(500)
                    d = await tt()
                    buoc.append((c['ky'], round(c['u'])))
                    if not (c['trong'] and c['cao'] >= .35 and d['u'] == c['u'] and d['xem'] == c['xem']):
                        ghi(f"bước {c['ky']}", False, c)
                ghi('Tiếp qua đủ năm khoảnh khắc, dừng đứng yên', [x[0] for x in buoc] == ['Hút', 'Nén', 'Nổ', 'Nổ', 'Xả'], buoc)
                await pg.click('[data-xem="tiep"]')
                await pg.wait_for_function('() => !window.__khamPha.trangThai.xem', timeout=9000)
                await cho(300)
                ghi('hết vòng về toàn cảnh', await pg.locator('[data-xem="tung"]').is_visible() and await pg.locator('.luot').is_hidden())
                # thoát giữa chừng: bấm trên hình, kéo xoay
                san = await pg.locator('.san canvas').bounding_box()
                x0, y0 = san['x'] + san['width'] * .5, san['y'] + san['height'] * .45
                await pg.click('[data-xem="tung"]')
                await pg.click('[data-xem="tiep"]')
                await cho(1100)
                await pg.mouse.click(x0, y0)
                await cho(300)
                c = await tt()
                ghi('bấm ra ngoài thì thoát', c['xem'] is None and c['chang'] == 'tong_quan')
                await pg.click('[data-xem="tung"]')
                await pg.click('[data-xem="tiep"]')
                await cho(1100)
                await pg.mouse.move(x0, y0)
                await pg.mouse.down()
                await pg.mouse.move(x0 + 80, y0, steps=5)
                await pg.mouse.up()
                c = await tt()
                ghi('kéo xoay thì thoát, ở lại tiêu điểm', c['xem'] == {'loai': 'ky', 'ky': 0} and c['tay'] and await pg.locator('.luot').is_hidden())
                await pg.click('[data-xem="toan"]')
            else:
                await pg.click('[data-xem="tung"]')
                di, t0 = [], asyncio.get_event_loop().time()
                while asyncio.get_event_loop().time() - t0 < 80:
                    c = await tt()
                    k = 'toàn cảnh' if c['canh'] is None else f"{c['ky']} {c['kk']}"
                    if c['xem'] is None:
                        break
                    if not di or di[-1] != k:
                        di.append(k)
                    await cho(150)
                ghi('Tự chạy trọn vòng', di == ['toàn cảnh', 'Hút 100', 'Nén 318', 'Nổ 356', 'Nổ 398', 'Xả 632', 'toàn cảnh'] and c['xem'] is None, f"{asyncio.get_event_loop().time() - t0:.0f} giây: {' → '.join(di)}")
                await cho(1200)
                c = await tt()
                ghi('xong vòng máy vẫn chạy, trả tốc độ và mặt cắt', c['chay'] and c['cat'] == 0 and abs(c['tiLe'] - 1 / 60) < 1e-9)
                # giảm chuyển động: đổi góc tức thì
                ctx = await b.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce')
                p2 = await ctx.new_page()
                dung(w, ds, loi, p2)
                await mo(p2)
                v = await p2.evaluate("""() => new Promise((ok) => { const m = window.__khamPha; m.vaoKy(3); requestAnimationFrame(() => requestAnimationFrame(() => { const a = m.may.position.toArray(), bay = m.dangBay; setTimeout(() => ok([bay, Math.max(...a.map((x, i) => Math.abs(x - m.may.position.toArray()[i])))]), 500); })); })""")
                ghi('giảm chuyển động: đổi góc tức thì', not v[0] and v[1] < 1e-6, v)
                await ctx.close()
            ghi('console sạch', not loi, loi[:3] or '')
            kq[w] = ds
            await pg.close()

        async def nut(w, h):
            """các điều khiển của bố cục bản 2: cây lọc, mắt nhóm, dải kỳ, cụm Xem, ngăn, đổi cỡ khung"""
            pg = await b.new_page(viewport={'width': w, 'height': h})
            pg.set_default_timeout(6000)
            ds, loi, hep = [], [], w <= 1100
            ghi = dung(w, ds, loi, pg)
            tt, cho = (lambda: pg.evaluate(TT)), pg.wait_for_timeout
            xem = lambda: pg.evaluate(XEM)
            await mo(pg)

            async def ngan(ten):
                if hep and not await pg.locator(f'#kp-{ten}').is_visible():
                    await pg.click(f'.tren [data-ngan="{ten}"]')
                    await cho(300)
            # ---- tìm: lọc cây
            await ngan('trai')
            await pg.click('.tim input')
            await pg.keyboard.type('xu pap')
            n = await pg.locator('.cay [data-manh]:visible').count()
            ghi('gõ "xu pap" thì cây lọc còn đúng mảnh khớp', n == 4 and await pg.locator('[data-bp="so"]').inner_text() == '4 / 31', f'{n} dòng')
            chon = lambda: pg.evaluate('() => document.querySelector(".cay .re-phim")?.dataset.manh')
            a = await chon()
            await pg.keyboard.press('ArrowDown')
            c = await chon()
            await pg.keyboard.press('ArrowUp')
            ghi('mũi tên xuống, lên đổi dòng', a and c and a != c and await chon() == a, f'{a} → {c}')
            await pg.keyboard.press('Escape')
            ghi('Esc bỏ lọc', await pg.locator('.cay [data-manh]:visible').count() == 31 and await pg.input_value('.tim input') == '')
            await pg.keyboard.type('zzz')
            ghi('không có thì báo', await pg.locator('.khong-co').is_visible())
            await pg.click('[data-bp="xoa"]')
            ghi('nút xoá chữ', await pg.locator('.cay [data-manh]:visible').count() == 31 and await pg.evaluate('() => document.activeElement.matches(".tim input")'))
            await pg.keyboard.type('bugi')
            await pg.keyboard.press('Enter')
            await cho(500)
            c = await tt()
            ghi('Enter mở đúng mảnh, cây thôi lọc', c['chang'] == 'chi_tiet' and c['chon'] == 'bugi' and await pg.locator('.cay [data-manh]:not([hidden])').count() == 31, c['chon'])
            # ---- Chi tiết: Toàn cảnh về chặng trước; điều khiển không tác dụng thì khoá
            ghi('Chi tiết: Dòng khí khoá, có lí do', await pg.locator('.xem [data-lop]').is_disabled() and await pg.locator('.xem [data-lop]').get_attribute('title') != '')
            await pg.click('[data-chang="soi_xuyen"]')
            await cho(700)
            await ngan('trai')
            await pg.click('.cay [data-manh="xi_lanh"]')
            await cho(700)
            await pg.click('[data-xem="toan"]')
            await cho(700)
            c = await tt()
            ghi('Toàn cảnh từ Chi tiết về chặng trước', c['chang'] == 'soi_xuyen' and await pg.locator('[data-xem="toan"]').is_hidden(), c['chang'])
            # ---- bốn chặng bằng phím
            await pg.focus('[data-chang="boc_tach"]')
            await pg.keyboard.press('Enter')
            await cho(900)
            a = await tt()
            await pg.focus('[data-chang="tong_quan"]')
            await pg.keyboard.press('Space')
            await cho(900)
            c = await tt()
            ghi('đổi chặng bằng Enter, phím cách', a['chang'] == 'boc_tach' and c['chang'] == 'tong_quan' and c['chay'])
            # ---- mắt nhóm
            await ngan('trai')
            hien = lambda: pg.evaluate('() => window.__khamPha.manh.get("co_hut")?.luoi.some((l) => l.visible) ?? window.__khamPha.vat.manh.filter((m) => m.nhom === "hut_xa").some((m) => window.__khamPha.manh.get(m.id).luoi.some((l) => l.visible))')
            await pg.click('[data-lop="hut_xa"]')
            await cho(800)
            mo_nhom = await pg.locator('[data-nhom="hut_xa"]').get_attribute('aria-expanded')
            ghi('bấm mắt: ẩn nhóm, không gập nhóm, chữ xám', not await hien() and mo_nhom == 'true' and await pg.locator('[data-nhom="hut_xa"] .an').count() == 3)
            await pg.focus('[data-lop="hut_xa"]')
            await pg.keyboard.press('Enter')
            await cho(800)
            ghi('mắt bằng phím: hiện lại', await hien() and await pg.locator('[data-nhom="hut_xa"] .an').count() == 0 and await pg.locator('[data-nhom="hut_xa"]').get_attribute('aria-expanded') == 'true')
            if hep:
                await pg.click('.tren [data-ngan="trai"]')
                await cho(300)
            # ---- dải kỳ
            bb = await pg.locator('.dai').bounding_box()
            x, y = bb['x'] + bb['width'] * .3, bb['y'] + 18
            await pg.mouse.move(x, y)
            await pg.mouse.down()
            await pg.mouse.move(x + 4, y)
            await pg.mouse.up()
            await cho(1300)
            c = await xem()
            ghi('nhích dưới 5 px vẫn là bấm: vào gần kỳ Nén', c['xem'] == {'loai': 'ky', 'ky': 1}, c['xem'])
            await pg.click('[data-xem="toan"]')
            await cho(1200)
            a = await xem()
            await pg.mouse.move(x, y)
            await pg.mouse.down()
            await pg.mouse.move(x + 6, y)
            await pg.mouse.move(bb['x'] + bb['width'] * .8, y, steps=6)
            await pg.mouse.up()
            await cho(400)
            c = await xem()
            ghi('kéo từ 5 px là tua: tới 576°, máy quay đứng yên', abs(c['u'] - 576) < 4 and c['xem'] is None and lech(a['may'], c['may']) < .05, f"{c['u']:.0f}°")
            await pg.focus('.moc[data-ky="2"]')
            await pg.keyboard.press('Space')
            await cho(1300)
            c = await xem()
            ghi('mốc bằng phím cách: vào gần kỳ Nổ', c['xem'] == {'loai': 'ky', 'ky': 2} and c['ky'] == 'Nổ')
            await pg.click('[data-xem="toan"]')
            await cho(1200)
            # ---- cụm Xem
            for ten in ('tach', 'cat'):
                o = await pg.locator(f'[data-keo="{ten}"]').bounding_box()
                ym = o['y'] + o['height'] / 2
                await pg.mouse.move(o['x'] + 8, ym)
                await pg.mouse.down()
                await pg.mouse.move(o['x'] + o['width'] / 2, ym, steps=5)
                await pg.mouse.up()
                await cho(300)
                c = await tt()
                so = await pg.locator(f'[data-so="{ten}"]').inner_text()
                await pg.keyboard.press('ArrowRight')
                d = await tt()
                ghi(f'kéo thanh {ten}, chỉnh bằng phím', .4 < c[ten] < .6 and so == f'{round(c[ten] * 100)} %' and abs(d[ten] - c[ten] - .01) < .002, so)
                if ten == 'tach':
                    ghi('đang tách thì Dòng khí khoá', await pg.locator('.xem [data-lop]').is_disabled())
                await pg.keyboard.press('Home')
                await cho(500)
            await pg.click('.xem [data-lop]')
            c = await tt()
            tat = await pg.locator('.xem [data-lop]').get_attribute('aria-checked')
            await pg.click('.xem [data-lop]')
            d = await tt()
            ghi('công tắc Dòng khí', tat == 'false' and sum(v is False for v in c['lop'].values()) == 1 and not any(v is False for v in d['lop'].values()))
            await pg.click('[data-nhan]')
            await cho(400)
            a = await pg.locator('.nhan').is_visible()
            await pg.click('[data-nhan]')
            await cho(400)
            ghi('công tắc Nhãn', not a and await pg.locator('.nhan').is_visible())
            o = await pg.locator('.nhan button >> nth=0').bounding_box()  # máy quay lượn chậm nên nhãn trôi theo: bấm vào toạ độ, như tay người
            await pg.mouse.click(o['x'] + o['width'] / 2, o['y'] + o['height'] / 2)
            await cho(700)
            ghi('bấm nhãn trên hình mở mảnh', (await tt())['chang'] == 'chi_tiet')
            await pg.click('[data-chang="tong_quan"]')
            await cho(700)
            # ---- hai ngăn, bảng Xem nổi
            if hep:
                if await pg.locator('#kp-phai').is_visible():
                    await pg.click('.tren [data-ngan="phai"]')
                    await cho(300)
                await pg.click('.tren [data-ngan="trai"]')
                await cho(300)
                await pg.click('.tren [data-ngan="phai"]')
                await cho(300)
                ghi('mỗi lúc một ngăn', await pg.locator('#kp-phai').is_visible() and not await pg.locator('#kp-trai').is_visible())
                an = not await pg.locator('.xem').is_visible()
                await pg.click('.mo-xem')
                hien_x = await pg.locator('.xem').is_visible()
                await pg.click('[data-nhan]')
                con = await pg.locator('.xem').is_visible()
                await pg.click('[data-nhan]')
                await pg.keyboard.press('Escape')
                ghi('sân khấu hẹp: nút Xem mở bảng, bấm trong không đóng, Esc đóng', an and hien_x and con and not await pg.locator('.xem').is_visible())
                await pg.focus('.tren [data-ngan="phai"]')
                await pg.keyboard.press('Enter')
                await cho(300)
                ghi('đóng ngăn bằng phím', not await pg.locator('#kp-phai').is_visible())
            else:
                do = """() => ['.tren', '.trai', '.san', '.phai', '.duoi', '.dau', '.xem', '.day', '.dai'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [s, r.x, r.y, r.width, r.height].map((v) => (typeof v === 'number' ? Math.round(v) : v)).join(' '); })"""
                a = await pg.evaluate(do)
                await pg.set_viewport_size({'width': 850, 'height': 800})
                await cho(500)
                giua = await pg.evaluate('() => [document.documentElement.scrollWidth <= innerWidth, getComputedStyle(document.querySelector(".trai")).display]')
                await pg.set_viewport_size({'width': w, 'height': h})
                await cho(500)
                c = await pg.evaluate(do)
                ghi('đổi cỡ thật 1440 → 850 → 1440: về đúng chỗ', a == c and giua == [True, 'none'], [p for p in zip(a, c) if p[0] != p[1]] or giua)
            ghi('console sạch', not loi, loi[:3] or '')
            kq[w] = ds
            await pg.close()

        async def nhip(w, h):
            pg = await b.new_page(viewport={'width': w, 'height': h})
            pg.set_default_timeout(6000)
            ds, loi = [], []
            ghi = dung(w, ds, loi, pg)
            await mo(pg)
            await pg.wait_for_timeout(500)
            v = await pg.evaluate("""async () => { const m = window.__khamPha, o = {}; const do_ = (ten, lam, ms) => new Promise((ok) => { let n = 0, max = 0, t0 = performance.now(), tr = t0; lam(); const f = () => { const t = performance.now(); max = Math.max(max, t - tr); tr = t; n++; if (t - t0 < ms) requestAnimationFrame(f); else { o[ten] = [Math.round(n / (t - t0) * 1000), Math.round(max)]; ok(); } }; requestAnimationFrame(f); });
              await do_('lần đầu Soi xuyên', () => m.datChang('soi_xuyen'), 900); await do_('lần đầu Bóc tách', () => m.datChang('boc_tach'), 900); await do_('lần đầu Chi tiết', () => m.datChang('chi_tiet'), 900); await do_('về Tổng quan', () => m.datChang('tong_quan'), 900);
              await do_('bay tới Hút', () => m.vaoKy(0), 850); await do_('Hút có hạt', () => {}, 1200); await do_('bay tới Nổ', () => m.vaoKy(2), 850); await do_('Nổ có hạt', () => {}, 1500); await do_('bay tới Xả', () => m.vaoKy(3), 850); return o; }""")
            for k, (hz, lau) in v.items():
                ghi(k, hz >= 30 and lau < 250, f'{hz} hình/giây, khung chậm nhất {lau} ms')
            kq[w] = ds
            await pg.close()
        if theo_canh:
            import kham_pha_thao_tac_canh
            kq = await kham_pha_thao_tac_canh.chay(b, vat, phan, ra)
        elif phan == 'chung':
            await asyncio.gather(mot_co(1440, 900), mot_co(850, 800))
        elif phan == 'tieu_diem':
            await asyncio.gather(tieu_diem(1440, 900), tieu_diem(850, 800))
        elif phan == 'vong':
            await asyncio.gather(vong(1440, 900, True), vong(850, 800, False))
        elif phan == 'nut':
            await asyncio.gather(nut(1440, 900), nut(850, 800))
        else:
            await nhip(1440, 900)
            await nhip(850, 800)
        await b.close()
    with open(f'{ra}/thao_tac_{phan if vat == "dong_co_xe_may" else vat + "_" + phan}.json', 'w') as f:
        json.dump(kq, f, ensure_ascii=False, indent=1)
    hong = sum(not d['dat'] for v in kq.values() for d in v)
    print('KQ thao tác', vat, phan, {w: f"{sum(d['dat'] for d in v)}/{len(v)}" for w, v in kq.items()})
    sys.exit(1 if hong else 0)

asyncio.run(main())
