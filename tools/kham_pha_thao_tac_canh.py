"""Thử thao tác thật cho vật chạy theo cảnh (hoat_dong.loai = "canh"). Gọi qua kham_pha_thao_tac.py <thư mục ra> <phần> --vat <mã vật>.
Mọi tên mảnh, tên cảnh, tham số đọc từ vat.json, không gắn cứng vật nào.
Phần: chung (bốn chặng, danh sách bộ phận, tách, thanh kéo tham số) · canh (từng mốc trên dải, đổi tham số giữa cảnh, giành máy quay) · vong ("Xem từng …" trọn vòng; 850 bấm tay) · nhip (hình/giây).
"""
import asyncio
import json
import os

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
TT = """() => { const m = window.__khamPha, t = m.trangThai, s = m.song; return { u: t.u, chay: t.chay, tiLe: t.tiLe, chang: t.chang, tach: t.tach, cat: t.cat, chon: t.chon, re: t.re, tro: t.tro, tham: { ...t.tham }, lop: { ...t.lop },
  xem: t.xem && { ...t.xem }, bay: m.dangBay, tay: m.tay, doi: m.dangChuyen, so: s.so, may: m.may.position.toArray(), kc: m.may.position.distanceTo(m.dieuKhien.target), khung: m.soKhung,
  loi: document.querySelector('.loi strong').textContent, moc: document.querySelector('.moc.dang')?.textContent, ct: [...document.querySelectorAll('.chu-thich.hien span')].filter((e) => e.style.display !== 'none').map((e) => e.textContent) }; }"""
khac = lambda a, b: sum(abs(p - q) for p, q in zip(a, b))


async def chay(b, vat_id, phan, ra):
    vat = json.load(open(f'{GOC}/assets/models/kham_pha/{vat_id}/vat.json'))
    canh, tham = vat['hoat_dong']['giai_doan'], vat['tham_so']
    keo_ds = [t for t in tham if t['kieu'] == 'keo']
    trang = f'http://127.0.0.1:5183/kham_pha.html?vat={vat_id}'
    kq = {}

    async def khung(w, h, lam):
        pg = await b.new_page(viewport={'width': w, 'height': h})
        pg.set_default_timeout(6000)
        loi, ds = [], []
        pg.on('pageerror', lambda e: loi.append('TRANG ' + str(e)[:300]))
        pg.on('console', lambda m: loi.append(m.type + ' ' + m.text[:300]) if m.type in ('error', 'warning') else None)

        def ghi(ten, dat, them=''):
            ds.append({'buoc': ten, 'dat': bool(dat), 'ghi': str(them)})
            print('ĐẠT ' if dat else 'HỎNG', w, ten, them)
        await pg.goto(trang)
        await pg.wait_for_function('() => window.__kiemKhamPha && window.__khamPha && !document.querySelector(".nap")', timeout=25000)
        try:
            await lam(pg, w, ghi, lambda: pg.evaluate(TT), pg.wait_for_timeout)
        except Exception as e:  # noqa: BLE001
            ghi('chạy hết kịch bản', False, repr(e)[:300])
        ghi('console sạch', not loi, loi[:3] or '')
        kq[w] = ds
        await pg.close()

    async def keo_xoay(pg, dx, dy, buoc=8):
        s = await pg.locator('.san canvas').bounding_box()
        x, y = s['x'] + s['width'] / 2, s['y'] + s['height'] / 2
        await pg.mouse.move(x, y)
        await pg.mouse.down()
        for i in range(1, buoc + 1):
            await pg.mouse.move(x + dx * i / buoc, y + dy * i / buoc)
        await pg.mouse.up()

    async def dat_keo(pg, bo_chon, phan_tram):
        o = await pg.locator(bo_chon).bounding_box()
        await pg.mouse.click(o['x'] + 9 + (o['width'] - 18) * phan_tram, o['y'] + o['height'] - 8)

    async def chung(pg, w, ghi, tt, cho):
        hep = w <= 1100
        a = await tt()
        await cho(1000)
        c = await tt()
        ghi('mở trang là chạy', c['chay'] and c['u'] > a['u'], f"{c['khung'] - a['khung']} khung hình/giây")
        a = await tt()
        await keo_xoay(pg, 160, 40)
        await cho(500)
        c = await tt()
        ghi('kéo là xoay, không nhảy chặng', c['chang'] == 'tong_quan' and khac(a['may'], c['may']) > .5)
        await pg.mouse.wheel(0, -400)
        await cho(500)
        d = await tt()
        ghi('cuộn là phóng', d['kc'] < c['kc'] * .97, f"{c['kc']:.2f} → {d['kc']:.2f}")
        await pg.click('[data-xem="goc"]')
        await cho(900)
        for ch in ('soi_xuyen', 'boc_tach', 'chi_tiet', 'tong_quan'):
            await pg.click(f'[data-chang="{ch}"]')
            await cho(1300)
            c = await tt()
            ghi('chặng ' + ch, c['chang'] == ch and (ch != 'boc_tach' or c['tach'] > .4) and (ch != 'tong_quan' or c['tach'] < .01) and c['chay'], f"tách {c['tach']:.2f}, chọn {c['chon']}")
        # danh sách bộ phận: rê, bấm, ẩn nhóm, tìm
        async def mo_menu():
            if hep and not await pg.locator('#kp-trai').is_visible():
                await pg.click('.tren [data-ngan="trai"]')
                await cho(300)
        await mo_menu()
        m1 = vat['manh'][3]
        await pg.hover(f'[data-manh="{m1["id"]}"]')
        await cho(250)
        c = await tt()
        ghi('rê dòng: mảnh sáng trên hình', c['tro'] == m1['id'], m1['ten'])
        await pg.click(f'[data-manh="{m1["id"]}"]')
        await cho(900)
        c = await tt()
        ghi('bấm dòng: mở thẻ đúng', c['chon'] == m1['id'] and await pg.locator('.the h2').text_content() == m1['ten'], c['chon'])
        nut = m1['noi_voi'][0]
        await pg.click(f'[data-noi="{nut}"]')
        await cho(500)
        c = await tt()
        ghi('"Nối với" nhảy mảnh', c['chon'] == nut)
        await mo_menu()
        nh = vat['lop'][1]
        await pg.click(f'[data-lop="{nh["id"]}"]')
        await cho(900)
        dau = next(m['id'] for m in vat['manh'] if m['nhom'] == nh['id'])
        c = await tt()
        hien = await pg.evaluate(f'() => {{ const M = window.__khamPha.manh.get("{dau}"); return M.luoi.some((l) => l.visible) || M.doSoi > 0.01; }}')
        ghi('ẩn nhóm ' + nh['ten'], c['lop'][nh['id']] is False and not hien)
        await pg.click(f'[data-lop="{nh["id"]}"]')
        await pg.click('.tim input')
        await pg.keyboard.type('ong truot')
        n = await pg.locator('.cay [data-manh]:visible').count()
        dung = sum('ống trượt' in m['ten'].lower() for m in vat['manh'])
        await pg.keyboard.press('Enter')
        await cho(400)
        c = await tt()
        ghi('tìm không dấu', n == dung > 0 and c['chang'] == 'chi_tiet', f"{n} kết quả, mở {c['chon']}")
        # tách 0 → 100 → 0
        await pg.click('[data-chang="boc_tach"]')
        await cho(1200)
        if hep and await pg.locator('.tren [aria-expanded="true"]').count():
            await pg.click('.tren [aria-expanded="true"]')
            await cho(300)
        for v in (0, 1, 0):
            await dat_keo(pg, '[data-keo="tach"]', v)
            await cho(400)
            c = await tt()
            ghi(f'tách rời {v * 100} %', abs(c['tach'] - v) < .03 and c['chay'], f"{c['tach']:.2f}")
        await dat_keo(pg, '[data-keo="cat"]', 1)
        await cho(400)
        ghi('mặt cắt 100 %', (await tt())['cat'] > .95)
        # tham số kéo: đổi số đo, chữ, đồ thị
        await pg.click('[data-chang="soi_xuyen"]')
        await cho(900)
        for t in keo_ds:
            doc = lambda: pg.evaluate("""() => ({ so: [...document.querySelectorAll('[data-song] dd')].map((e) => e.textContent).join('|'), dt: document.querySelector('.dt svg').innerHTML.length + [...document.querySelectorAll('.dt rect')].map((r) => r.getAttribute('width')).join() })""")
            a, chu0 = await doc(), await pg.locator(f'[data-tham-so="{t["id"]}"]').text_content()
            await dat_keo(pg, f'[data-tham="{t["id"]}"]', 1)
            await cho(350)
            c, d = await tt(), await doc()
            chu = await pg.locator(f'[data-tham-so="{t["id"]}"]').text_content()
            ghi(f'thanh {t["ten"]}: số đo đổi theo', c['tham'][t['id']] == t['den'] and a['so'] != d['so'] and chu != chu0, f'{chu0} → {chu}')
            await pg.keyboard.press('ArrowLeft')
            ghi(f'thanh {t["ten"]}: phím mũi tên', (await tt())['tham'][t['id']] == t['den'] - t['buoc'])
            await pg.evaluate(f'() => window.__khamPha.datTham("{t["id"]}", {t["mac_dinh"]})')
        for t in vat['hoat_dong']['toc_do']:
            await pg.click(f'[data-toc="{t["ti_le"]}"]')
            c = await tt()
            ghi('chậm ' + t['ten'], c['chay'] and abs(c['tiLe'] - t['ti_le']) < 1e-9)
        await pg.click('[data-dk="phat"]')
        c = await tt()
        await cho(200)
        d = await tt()
        await pg.evaluate('() => document.activeElement.blur()')
        await pg.keyboard.press('Space')
        ghi('nút dừng, phím cách', not c['chay'] and d['u'] == c['u'] and (await tt())['chay'])
        await pg.screenshot(path=f'{ra}/{vat_id}_chung_{w}.png')

    async def canh_(pg, w, ghi, tt, cho):
        for i, g in enumerate(canh):
            await pg.click(f'.moc[data-ky="{i}"]')
            await cho(80)
            giua = await tt()
            await cho(3200)
            c = await tt()
            dat = all(c['tham'][k] == v for k, v in g['dat'].items())
            ghi('cảnh ' + g['ten'], giua['bay'] and dat and not c['doi'] and not c['bay'] and c['loi'] == g['ten'] == c['moc'] and len(c['ct']) >= 1, f"{c['tham']} · {' / '.join(c['ct'])}")
            await pg.screenshot(path=f'{ra}/{vat_id}_canh_{g["id"]}_{w}.png')
        # đổi tham số kéo khi đang ở cảnh cuối: số đo và chú thích đổi, máy quay đứng yên
        t = keo_ds[-1]
        a = await tt()
        await dat_keo(pg, f'[data-tham="{t["id"]}"]', 1)
        await cho(500)
        c = await tt()
        ghi(f'đổi {t["ten"]} ngay trong cảnh', c['tham'][t['id']] == t['den'] and c['ct'] != a['ct'] and khac(a['may'], c['may']) < 1e-6 and c['xem'] == a['xem'], ' / '.join(c['ct']))
        await dat_keo(pg, f'[data-tham="{t["id"]}"]', .5)
        await cho(500)
        c = await tt()
        ghi(f'{t["ten"]} về giữa', abs(c['tham'][t['id']]) < 1e-9, ' / '.join(c['ct']))
        # bấm nhanh hai mốc liền: không kẹt, không nhảy
        await pg.click('.moc[data-ky="1"]')
        await cho(3000)
        await pg.evaluate("""() => { const m = window.__khamPha, w = window.__nhay = { max: 0, cu: null }; const f = () => { if (!window.__nhay) return; const x = []; for (const M of m.manh.values()) x.push(...M.khop.quaternion.toArray(), ...M.khop.position.toArray()); if (w.cu) { let d = 0; for (let i = 0; i < x.length; i += 7) { const c = Math.abs(x[i] * w.cu[i] + x[i + 1] * w.cu[i + 1] + x[i + 2] * w.cu[i + 2] + x[i + 3] * w.cu[i + 3]); d = Math.max(d, 2 * Math.acos(Math.min(1, c)) * 57.3); } w.max = Math.max(w.max, d); } w.cu = x; requestAnimationFrame(f); }; f(); }""")
        for i in (2, 5, 6, 3):
            await pg.click(f'.moc[data-ky="{i}"]')
            await cho(700)
        await cho(2600)
        c = await tt()
        nhay = await pg.evaluate('() => { const v = window.__nhay.max; window.__nhay = null; return v; }')
        ghi('đổi mốc liên tiếp giữa chừng: tới đúng mốc cuối, trục không giật', c['loi'] == canh[3]['ten'] and not c['doi'] and nhay < 25, f'góc nhảy lớn nhất {nhay:.1f}° mỗi khung')
        # giành máy quay giữa lúc bay
        await pg.click('.moc[data-ky="7"]' if len(canh) > 7 else '.moc[data-ky="0"]')
        await cho(120)
        bay = (await tt())['bay']
        await keo_xoay(pg, 60, 12, 3)
        a = await tt()
        await cho(1200)  # hết đà xoay của tay (OrbitControls giảm dần) rồi mới đo máy có tự bay tiếp không
        d = await tt()
        await cho(1800)
        c = await tt()
        g = canh[7 if len(canh) > 7 else 0]
        ghi('kéo xoay giữa lúc máy quay bay: máy dừng, tham số vẫn tới nơi', bay and a['tay'] and not d['bay'] and khac(d['may'], c['may']) < .02 and all(c['tham'][k] == v for k, v in g['dat'].items()), f"lệch {khac(d['may'], c['may']):.4f}")
        ghi('hiện nút Về tiêu điểm', await pg.locator('[data-xem="ve"]').is_visible())
        await pg.click('[data-xem="ve"]')
        await cho(1100)
        ghi('Về tiêu điểm trả máy quay', not (await tt())['tay'])
        await pg.keyboard.press('Escape')
        await cho(900)
        c = await tt()
        ghi('Esc về toàn cảnh, giữ tham số đã đặt', c['xem'] is None and c['cat'] < .05 and all(c['tham'][k] == v for k, v in g['dat'].items()))
        await pg.click('[data-dk="toi"]')
        await cho(200)
        c1 = (await tt())['loi']
        await pg.click('[data-dk="lui"]')
        await cho(200)
        c2 = (await tt())['loi']
        ghi('nút tới, lùi đi theo dải', c1 == canh[(canh.index(g) + 1) % len(canh)]['ten'] and c2 == g['ten'], f'{c1} / {c2}')

    async def vong(pg, w, ghi, tt, cho):
        tu_chay = w > 1100
        dau = (await tt())['tham']
        ds = [g['ten'] for g in canh if not g['tieu_diem'].get('bo_qua_luot')]
        await pg.click('[data-xem="tung"]')
        if not tu_chay:
            await pg.click('[data-xem="tu_chay"]')
        thay, t0 = [], asyncio.get_event_loop().time()
        await pg.evaluate("""() => { const w = window.__di = []; const f = () => { const m = window.__khamPha; if (!window.__di) return; const x = m.trangThai.xem, c = m.canhHien(), t = x ? (c ? document.querySelector('.loi strong').textContent : 'toàn cảnh') : 'xong'; if (w.at(-1)?.[0] !== t) w.push([t, Math.round(performance.now())]); if (x || w.length < 3) requestAnimationFrame(f); }; f(); }""")
        while asyncio.get_event_loop().time() - t0 < 75:
            if not (await tt())['xem']:
                break
            if not tu_chay:
                await cho(1300)
                await pg.click('[data-xem="tiep"]')
            await cho(250)
        c = await tt()
        thay = await pg.evaluate('() => window.__di')
        ten = [t[0] for t in thay]
        ghi('đi hết dãy, về toàn cảnh', ten == ['toàn cảnh', *ds, 'toàn cảnh', 'xong'] or ten == ['toàn cảnh', *ds, 'xong'], ' → '.join(ten))
        if tu_chay:
            ghi('mỗi cảnh dừng đủ lâu', all(4500 < q[1] - p[1] < 8000 for p, q in zip(thay[1:-2], thay[2:-1])), [round((q[1] - p[1]) / 1000, 1) for p, q in zip(thay, thay[1:])])
        await cho(1500)
        c = await tt()
        ghi('trả tham số và tốc độ như trước lượt xem', c['tham'] == dau and c['xem'] is None and c['chay'], c['tham'])
        # thoát giữa chừng bằng nút ×, và giành máy quay giữa lượt
        await pg.click('[data-xem="tung"]')
        await pg.click('[data-xem="tiep"]')
        await cho(1500)
        await pg.click('[data-xem="thoat"]')
        await cho(1200)
        ghi('nút Thoát', (await tt())['xem'] is None)
        await pg.click('[data-xem="tung"]')
        await pg.click('[data-xem="tiep"]')
        await cho(1500)
        await keo_xoay(pg, 80, 10)
        await cho(300)
        c = await tt()
        ghi('kéo xoay giữa lượt: dừng lượt, ở lại cảnh', c['xem'] and c['xem']['loai'] == 'ky' and c['tay'])

    async def nhip(pg, w, ghi, tt, cho):
        await cho(500)
        v = await pg.evaluate("""async () => { const m = window.__khamPha, o = {}; const do_ = (ten, lam, ms) => new Promise((ok) => { let n = 0, max = 0, t0 = performance.now(), tr = t0; lam(); const f = () => { const t = performance.now(); max = Math.max(max, t - tr); tr = t; n++; if (t - t0 < ms) requestAnimationFrame(f); else { o[ten] = [Math.round(n / (t - t0) * 1000), Math.round(max)]; ok(); } }; requestAnimationFrame(f); });
          for (const c of ['soi_xuyen', 'boc_tach', 'chi_tiet', 'tong_quan']) await do_('chặng ' + c, () => m.datChang(c), 900);
          for (const [i, g] of m.vat.hoat_dong.giai_doan.entries()) await do_('cảnh ' + g.ten, () => m.vaoKy(i), 1100); return o; }""")
        for k, (hz, lau) in v.items():
            ghi(k, hz >= 30 and lau < 250, f'{hz} hình/giây, khung chậm nhất {lau} ms')

    lam = {'chung': chung, 'canh': canh_, 'vong': vong, 'nhip': nhip}[phan]
    if phan == 'nhip':  # đo nhịp thì chạy lần lượt
        for c in ((1440, 900), (850, 800)):
            await khung(*c, lam)
    else:
        await asyncio.gather(khung(1440, 900, lam), khung(850, 800, lam))
    return kq
