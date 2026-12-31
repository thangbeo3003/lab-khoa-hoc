#!/usr/bin/env python3
"""Phép thử nhãn và cỡ hình của bài BIO11-26: mở từng màn, chờ đứng yên rồi đo ĐỘC LẬP với bộ xếp nhãn.
Đo: phần nhãn nằm trên vật (2D: ảnh mặt nạ; 3D: bắn tia lưới 9 × 3 qua mỗi nhãn), nhãn đè nhau, đè tấm nổi, đường chỉ cắt nhau, điểm neo có nằm trên đúng mảnh, nhãn cần cho màn có bị mất, cao và rộng của vật (điểm ảnh).
/usr/bin/python3 tools/than_nhan.py <thư mục ra> --co 3d:1440x900 [--o 3:it,…] [--cong 5194] [--chi-co]   (--chi-co: chỉ đo cỡ vật, chạy được cả bản cũ)
Ra: nhan_<mode>_<rộng>.json + ảnh từng ô. Mã thoát 1 nếu có lỗi."""
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright

DAY = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [DAY, os.path.abspath(os.path.join(DAY, '../../tools'))]
from khe_may import giu_khe  # noqa: E402
from than_dien import DIEN  # noqa: E402

lay = lambda t, m: sys.argv[sys.argv.index(t) + 1] if t in sys.argv else m
RA = sys.argv[1]; MODE, WH = lay('--co', '3d:1440x900').split(':'); RONG, CAO = map(int, WH.split('x')); CONG = lay('--cong', '5194'); CHI_CO = '--chi-co' in sys.argv
O = {'0:dau': (0, 0, {}, 500), '0:chay': (0, 2, {}, 900), '1:he': (1, 0, {}, 500), '1:dong': (1, 1, {}, 500), '1:cat': (1, 2, {}, 900), '1:cham': (1, 3, {}, 900), '1:nep': (1, 4, {}, 900), '1:het': (1, 5, {}, 900), '2:dau': (2, 0, {}, 500), '2:chay': (2, 1, {}, 900), '2:loc': (2, 1, {'chang': 'loc'}, 1400), '2:tai': (2, 1, {'chang': 'tai'}, 1400), '2:tiet': (2, 1, {'chang': 'tiet'}, 1400), '2:gop': (2, 1, {'chang': 'gop'}, 1400), '2:xong': (2, 4, {}, 900),
     '3:dau': (3, 0, {}, 900), '3:it': (3, 1, {'muc': 'it'}, 900), '4:dau': (4, 0, {}, 900), '4:an': (4, 1, {'ca': 'an'}, 900), '4:doi': (4, 1, {'ca': 'doi'}, 900), '5:glu': (5, 0, {}, 900), '5:nuoc': (5, 1, {}, 900), '5:tat': (5, 3, {'tat': 'dieu_khien'}, 900), '6:phieu': (6, 0, {}, 500), '6:soi': (6, 3, {}, 900), '7:dau': (7, 0, {}, 500)}
CHON = lay('--o', ','.join(O)).split(',')
DO = r'''async ([mode, chiCo]) => {
  const san = window.__lab.lesson.san, host = document.querySelector('.vm-san'), s = host.getBoundingClientRect(), { K } = await import('/src/lessons/s11_bai_tiet/khai_san.js'), v = san.noiBo.S.hien[0], coMang = (id) => (Array.isArray(id) ? id : [id]);
  const TAM = [...host.querySelectorAll('[data-ne], .mx-chip, .lk-modes, .lk-zm, .vm-dai, .vm-hoi, .vm-ve, .lk-reset, .bt-cho')].filter((e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map((e) => [e.className, e.getBoundingClientRect()]);
  let trung = null, hop = [1e9, 1e9, -1e9, -1e9];
  if (mode === '2d') { const i = new Image(); i.src = new URL(v + '_mat_na.png', K.nha).href; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1000; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const D = g.getImageData(0, 0, 1000, 1000).data, a = san.diem(v, 0, 0), b = san.diem(v, 1, 1), k = b[0] - a[0];
    trung = (x, y) => { const u = Math.floor((x - a[0]) / k * 1000), w = Math.floor((y - a[1]) / k * 1000), j = (w * 1000 + u) * 4; return u >= 0 && w >= 0 && u < 1000 && w < 1000 && D[j + 3] ? K.MAT_NA[v].manh[D[j]] : null; };
    for (let w = 0; w < 1000; w += 4) for (let u = 0; u < 1000; u += 4) if (D[(w * 1000 + u) * 4 + 3]) { const x = a[0] + u / 1000 * k, y = a[1] + w / 1000 * k; hop = [Math.min(hop[0], x), Math.min(hop[1], y), Math.max(hop[2], x), Math.max(hop[3], y)]; } }
  else { const { tim, THREE: T } = san.noiBo, cam = san.stage.camera, r = san.stage.renderer.domElement.getBoundingClientRect(), L = Object.entries(tim[v].manh).flatMap(([id, ds]) => ds.map((o) => [id, o])).filter(([, o]) => o.visible && !(o.material.transparent && o.material.opacity < 0.08)), ray = new T.Raycaster(), p = new T.Vector2(), q = new T.Vector3();
    trung = (x, y, het) => { p.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); ray.setFromCamera(p, cam); const kq = []; L.forEach(([id, o]) => { const h = []; T.Mesh.prototype.raycast.call(o, ray, h); h.forEach((z) => kq.push([z.distance, id])); }); kq.sort((a, b) => a[0] - b[0]); return kq.length ? (het ? kq.map((z) => z[1]) : kq[0][1]) : null; };
    L.forEach(([, o]) => { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += 7) { q.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).project(cam); const x = r.left + (q.x + 1) / 2 * r.width, y = r.top + (1 - q.y) / 2 * r.height; hop = [Math.min(hop[0], x), Math.min(hop[1], y), Math.max(hop[2], x), Math.max(hop[3], y)]; } }); }
  const vat = { rong: Math.round(hop[2] - hop[0]), cao: Math.round(hop[3] - hop[1]), hop: [hop[0] - s.left, hop[1] - s.top, hop[2] - s.left, hop[3] - s.top].map(Math.round), san: [Math.round(s.width), Math.round(s.height)] }; if (chiCo) return { v, vat };
  const so = san.chi.so(), loi = [], hien = so.filter((n) => n.hien), kB = s.width / host.clientWidth, R = hien.map((n) => { const e = host.querySelector(`.vm-lop [data-tag="${n.id}"]`); return e.getBoundingClientRect(); }), de = [];
  hien.forEach((n, i) => { const b = R[i]; let t = 0, tong = 0; for (let y = 0; y < 3; y++) for (let x = 0; x < 9; x++) { tong++; if (trung(b.left + 2 + (b.width - 4) * x / 8, b.top + 2 + (b.height - 4) * y / 2)) t++; } de.push(Math.round(100 * t / tong)); if (t) loi.push(`"${n.chu}" đè vật ${Math.round(100 * t / tong)} %`);
    R.forEach((c, j) => { if (j > i && b.left < c.right && b.right > c.left && b.top < c.bottom && b.bottom > c.top) loi.push(`"${n.chu}" đè nhãn "${hien[j].chu}"`); }); TAM.forEach(([ten, c]) => { if (b.left < c.right && b.right > c.left && b.top < c.bottom && b.bottom > c.top) loi.push(`"${n.chu}" đè tấm ${ten}`); }); if (b.left < s.left || b.right > s.right || b.top < s.top || b.bottom > s.bottom) loi.push(`"${n.chu}" ra ngoài`);
    const id = n.id.split('|')[1], x = s.left + n.neo[0] * kB, y = s.top + n.neo[1] * kB; if (id in K.MANH[v] && id !== 'nua_truoc' && id !== 'soi') { const t2 = [0, 2, -2].flatMap((d) => [0, 2, -2].map((f) => trung(x + d, y + f, true))).flatMap(coMang); if (!t2.includes(id)) loi.push(`neo "${n.chu}" không trên mảnh (${t2[0]})`); } if (!n.yen) loi.push(`"${n.chu}" chưa yên`); });
  so.filter((n) => !n.hien && !n.phu).forEach((n) => loi.push(`mất nhãn cần: "${n.chu}"`)); san.chi.catNhau().forEach((c) => loi.push('đường chỉ cắt nhau: ' + c));
  const tr = TAM.filter(([, c]) => c.left < hop[2] && c.right > hop[0] && c.top < hop[3] && c.bottom > hop[1]).map(([t]) => t);
  return { v, vat, hien: hien.map((n, i) => [n.chu, de[i]]), an: so.filter((n) => !n.hien).map((n) => n.chu), loi, tamTrenHop: tr, dai: hien.map((n) => Math.round(Math.hypot(n.dau[0] - n.neo[0], n.dau[1] - n.neo[1]))) }; }'''


async def nhom(b, ds, kq):
    pg = await b.new_page(viewport={'width': RONG, 'height': CAO}); loi = []; pg.on('pageerror', lambda e: loi.append(str(e)[:200])); pg.on('console', lambda m: loi.append(m.text[:200]) if m.type == 'error' else None)
    for o in ds:
        man, n, ht, cho = O[o]; await pg.goto(f'http://127.0.0.1:{CONG}/index.html?bai=BIO11-26&mode={MODE}&buoc={man + 1}'); await pg.wait_for_function('() => window.__lab && window.__lab.lesson && window.__lab.lesson.san', timeout=60000); await pg.wait_for_timeout(600)
        await pg.evaluate(DIEN, [man, n, ht]); await pg.wait_for_timeout(cho + 1400); await pg.screenshot(path=f"{RA}/n_{MODE}_{RONG}_{o.replace(':', '_')}.png"); kq[o] = await pg.evaluate(DO, [MODE, CHI_CO]); kq[o]['console'] = loi[:]; loi.clear()
    await pg.close()


async def chinh():
    os.makedirs(RA, exist_ok=True); kq = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist']); await asyncio.gather(*[nhom(b, CHON[i::3], kq) for i in range(3) if CHON[i::3]]); await b.close()
    json.dump({o: kq[o] for o in CHON}, open(f'{RA}/nhan_{MODE}_{RONG}.json', 'w'), ensure_ascii=False, indent=1); hong = 0
    for o in CHON:
        r = kq[o]; L = r.get('loi', []) + ['console: ' + x for x in r['console']]; hong += len(L); print(f"{MODE} {RONG} {o:8s} vật {r['vat']['rong']}×{r['vat']['cao']} / sân {r['vat']['san']}", '' if CHI_CO else f"nhãn {len(r['hien'])} ẩn {r['an']} chỉ {r['dai']} {'· '.join(L) or 'đạt'}")
    if not CHI_CO: T = [x for o in CHON for _, x in kq[o]['hien']]; print(f"TỔNG {MODE} {RONG}: {len(CHON)} trạng thái, {len(T)} nhãn, đè vật trung bình {sum(T) / max(1, len(T)):.1f} %, nhiều nhất {max(T or [0])} %, lỗi {hong}")
    return hong


_k = giu_khe('đo nhãn thận'); sys.exit(1 if asyncio.run(chinh()) else 0)
