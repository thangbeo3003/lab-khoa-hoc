#!/usr/bin/env python3
"""So màu 2D với 3D của bài BIO11-26 theo từng mảnh, đo trên bài đang chạy (đứng yên, chưa có hạt): cắt nhãn và tấm nổi khỏi ảnh (không đổi bố cục, nếu không khuôn tự phóng vật), chụp sân khấu, lấy trung bình màu trên đúng vùng của mảnh (2D: ảnh mặt nạ; 3D: bắn tia).
/usr/bin/python3 tools/than_khop_mau.py <thư mục ra> [--vat he_tiet_nieu,than_cat,nephron,gan_tuy] [--cong 5194] [--can]   (--can: tính lại tools/than_can_mau.json để than_dong_goi.py chỉnh ảnh 2D theo 3D)
Ra: khop_mau.json, k_<vật>_<mode>.png. Lệch = |sáng 2D − sáng 3D| / trung bình hai bên."""
import asyncio
import io
import json
import os
import sys

import numpy as np
from PIL import Image
from playwright.async_api import async_playwright

DAY = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [DAY, os.path.abspath(os.path.join(DAY, '../../tools'))]
from khe_may import giu_khe  # noqa: E402
from than_dien import DIEN  # noqa: E402

lay = lambda t, m: sys.argv[sys.argv.index(t) + 1] if t in sys.argv else m
RA = sys.argv[1]; CONG = lay('--cong', '5194'); CHO = {'he_tiet_nieu': (0, 0), 'than_cat': (1, 2), 'nephron': (2, 0), 'gan_tuy': (4, 0)}; VAT = lay('--vat', ','.join(CHO)).split(',')
LAY = r'''async (mode) => { const san = window.__lab.lesson.san, v = san.noiBo.S.hien[0], { K } = await import('/src/lessons/s11_bai_tiet/khai_san.js'), kq = []; const st = document.createElement('style'); st.textContent = '.vm-san > *:not(canvas) { clip-path:inset(50%) !important; }'; document.head.append(st);
  if (mode === '2d') { const i = new Image(); i.src = new URL(v + '_mat_na.png', K.nha).href; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1000; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const D = g.getImageData(0, 0, 1000, 1000).data, a = san.diem(v, 0, 0), b = san.diem(v, 1, 1), k = b[0] - a[0]; for (let y = 5; y < 1000; y += 9) for (let x = 5; x < 1000; x += 9) { const j = (y * 1000 + x) * 4; if (D[j + 3]) kq.push([a[0] + x / 1000 * k, a[1] + y / 1000 * k, K.MAT_NA[v].manh[D[j]]]); } }
  else { const { tim, THREE: T } = san.noiBo, cam = san.stage.camera, r = san.stage.renderer.domElement.getBoundingClientRect(), L = Object.entries(tim[v].manh).flatMap(([id, ds]) => ds.map((o) => [id, o])).filter(([, o]) => o.visible && !(o.material.transparent && o.material.opacity < 0.08)), ray = new T.Raycaster(), p = new T.Vector2(); for (let y = r.top + 5; y < r.bottom; y += 7) for (let x = r.left + 5; x < r.right; x += 7) { p.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); ray.setFromCamera(p, cam); let g = null; for (const [id, o] of L) { const h = []; T.Mesh.prototype.raycast.call(o, ray, h); for (const z of h) if (!g || z.distance < g[0]) g = [z.distance, id]; } if (g) kq.push([x, y, g[1]]); } }
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); return kq; }'''


async def mot(b, v, mode, kq):
    man, n = CHO[v]; pg = await b.new_page(viewport={'width': 1440, 'height': 900}); await pg.goto(f'http://127.0.0.1:{CONG}/index.html?bai=BIO11-26&mode={mode}&buoc={man + 1}'); await pg.wait_for_function('() => window.__lab && window.__lab.lesson && window.__lab.lesson.san', timeout=60000); await pg.wait_for_timeout(600); await pg.evaluate(DIEN, [man, n, {}]); await pg.wait_for_timeout(1800)
    P = await pg.evaluate(LAY, mode); im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); im.save(f'{RA}/k_{v}_{mode}.png'); a = np.asarray(im).astype(float); d = {}
    for x, y, i in P: d.setdefault(i, []).append(a[min(899, int(y)), min(1439, int(x))])
    kq[(v, mode)] = {i: (np.mean(x, 0), len(x)) for i, x in d.items()}; await pg.close()


async def chinh():
    os.makedirs(RA, exist_ok=True); kq = {}; ra = {}; W = np.array([.299, .587, .114])
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'])
        for v in VAT: await asyncio.gather(mot(b, v, '2d', kq), mot(b, v, '3d', kq))
        await b.close()
    for v in VAT:
        A, B = kq[(v, '2d')], kq[(v, '3d')]; ra[v] = {}
        for i in sorted(set(A) & set(B)):
            (p, n), (q, m) = A[i], B[i]; s, t = p @ W, q @ W; ra[v][i] = {'2d': p.round().tolist(), '3d': q.round().tolist(), 'sang': [round(s, 1), round(t, 1)], 'lech': round(100 * abs(s - t) / ((s + t) / 2), 1), 'he_so': (q / p).round(3).tolist(), 'mau': [n, m]}; print(f"{v:13s} {i:15s} 2D {p.round()} 3D {q.round()} sáng {s:.0f}/{t:.0f} lệch {ra[v][i]['lech']} % ({n}/{m} điểm)")
    if '--can' in sys.argv:  # tìm số mũ g để trung bình (điểm ảnh gốc của mảnh ** g) = màu đo được ở 3D
        KHO = os.path.join(os.path.dirname(os.path.abspath(RA)), 'vat_mau'); TEP = os.path.join(DAY, 'than_can_mau.json'); can = json.load(open(TEP)) if os.path.exists(TEP) else {}
        for v in VAT:
            g = np.asarray(Image.open(f'{KHO}/{v}/anh_2d.png').convert('RGBA')).astype(float) / 255; na = np.asarray(Image.open(os.path.join(DAY, '../assets/models/s11_bai_tiet', v + '_mat_na.png')).convert('RGBA')); can[v] = {}
            for m, i in json.load(open(f'{KHO}/{v}/mat_na.json'))['manh'].items():
                if i not in ra[v] or ra[v][i]['mau'][1] < 12: continue
                P = g[(na[..., 0] == int(m)) & (g[..., 3] > .99)][:, :3]; q = kq[(v, '3d')][i][0] / 255; so = []
                for c in range(3):
                    lo, hi = .35, 2.6
                    for _ in range(30): t = (lo + hi) / 2; lo, hi = (t, hi) if (P[:, c] ** t).mean() > q[c] else (lo, t)
                    so.append(round(t, 3))
                can[v][i] = so
        json.dump(can, open(TEP, 'w'), ensure_ascii=False, indent=1); print('số mũ cân màu →', TEP)
    json.dump(ra, open(f'{RA}/khop_mau.json', 'w'), ensure_ascii=False, indent=1)


_k = giu_khe('khớp màu thận'); asyncio.run(chinh())
