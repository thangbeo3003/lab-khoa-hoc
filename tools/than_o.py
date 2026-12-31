#!/usr/bin/env python3
"""Chụp nhanh vài trạng thái của bài BIO11-26 mà không phải đi cả bài: điền sẵn việc đã làm rồi mở thẳng màn. Chrome ẩn.
/usr/bin/python3 tools/than_o.py <thư mục ra> --o 3:it,1:cat [--co 3d:1440x900] [--js "<biểu thức đo thêm>"] [--ten ghep] [--cot 2] [--cong 5194]
Ô: <màn>:<tên> với tên khai ở bảng O. Ra: <ten>.jpg ghép các ô, in kết quả __kiemKhung và nhãn đè."""
import asyncio
import json
import os
import sys

from PIL import Image
from playwright.async_api import async_playwright

DAY = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [DAY, os.path.abspath(os.path.join(DAY, '../../tools'))]
from khe_may import giu_khe  # noqa: E402
from than_dien import DIEN  # noqa: E402

lay = lambda t, m: sys.argv[sys.argv.index(t) + 1] if t in sys.argv else m
RA = sys.argv[1]; CO = lay('--co', '3d:1440x900').split(','); CONG = lay('--cong', '5194'); JS = lay('--js', ''); TEN = lay('--ten', 'ghep'); COT = int(lay('--cot', '2'))
# ô: (màn, số việc đã xong, {mức đang chọn}, chờ ms)
O = {'0:dau': (0, 0, {}, 600), '0:chay': (0, 2, {}, 2500), '1:he': (1, 0, {}, 600), '1:dong': (1, 1, {}, 600), '1:cat': (1, 2, {}, 900), '1:nep': (1, 4, {}, 900), '2:chay': (2, 1, {}, 900), '2:loc': (2, 1, {'chang': 'loc'}, 1800), '2:tai': (2, 1, {'chang': 'tai'}, 1800), '2:gop': (2, 1, {'chang': 'gop'}, 1800), '2:xong': (2, 4, {}, 900),
     '3:dau': (3, 0, {}, 900), '3:it': (3, 1, {'muc': 'it'}, 1500), '3:nhieu': (3, 1, {'muc': 'nhieu'}, 1500), '4:dau': (4, 0, {}, 900), '4:an': (4, 1, {'ca': 'an'}, 1800), '4:doi': (4, 1, {'ca': 'doi'}, 1800), '5:glu': (5, 0, {}, 900), '5:nuoc': (5, 1, {}, 900), '5:tat': (5, 3, {'tat': 'dieu_khien'}, 1500), '6:phieu': (6, 0, {}, 600), '6:soi': (6, 3, {}, 5000), '7:dau': (7, 0, {}, 900), '7:xong': (7, 1, {}, 900)}
CHON = lay('--o', ','.join(O)).split(',')


async def mot(b, co, o, kq):
    mode, wh = co.split(':'); w, h = map(int, wh.split('x')); man, n, ht, cho = O[o]; pg = await b.new_page(viewport={'width': w, 'height': h}); loi = []
    pg.on('pageerror', lambda e: loi.append(str(e)[:200])); pg.on('console', lambda m: loi.append(m.text[:200]) if m.type == 'error' else None)
    await pg.goto(f'http://127.0.0.1:{CONG}/index.html?bai=BIO11-26&mode={mode}&buoc={man + 1}'); await pg.wait_for_function('() => window.__lab && window.__lab.lesson && window.__lab.lesson.san', timeout=60000); await pg.wait_for_timeout(700); await pg.evaluate(DIEN, [man, n, ht]); await pg.wait_for_timeout(cho + 900)
    f = f"{RA}/o_{mode}_{w}_{o.replace(':', '_')}.png"; await pg.screenshot(path=f); k = await pg.evaluate('() => window.__kiemKhung?.()'); kq[(co, o)] = (f, k and k['dat'], loi, await pg.evaluate(JS) if JS else None); await pg.close()


async def chinh():
    os.makedirs(RA, exist_ok=True); kq = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist']); viec = [(c, o) for c in CO for o in CHON]
        for i in range(0, len(viec), 4): await asyncio.gather(*[mot(b, c, o, kq) for c, o in viec[i:i + 4]])
        await b.close()
    ds = [(c, o) for c in CO for o in CHON]; im = [Image.open(kq[d][0]).convert('RGB') for d in ds]; W = min(i.width for i in im); H = max(int(i.height * W / i.width) for i in im); hang = -(-len(im) // COT); to = Image.new('RGB', (W * COT + 12 * (COT - 1), (H + 12) * hang), '#888')
    for j, i in enumerate(im): to.paste(i.resize((W, int(i.height * W / i.width))), ((j % COT) * (W + 12), (j // COT) * (H + 12)))
    if to.width > 2400: to = to.resize((2400, int(to.height * 2400 / to.width)), Image.LANCZOS)
    to.save(f'{RA}/{TEN}.jpg', quality=88)
    for d in ds: print('KQ', *d, 'khung', kq[d][1], 'lỗi', kq[d][2], '' if kq[d][3] is None else json.dumps(kq[d][3], ensure_ascii=False))


_k = giu_khe('chụp ô thận'); asyncio.run(chinh())
