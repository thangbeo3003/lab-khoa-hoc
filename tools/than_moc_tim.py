#!/usr/bin/env python3
"""Mốc ảnh bài tim 11-23 trước và sau khi sửa khuôn Vật mẫu (dùng dev/vat_mau/so_moc.js). Chrome ẩn của Playwright, hồ sơ riêng trên SSD để giữ mốc giữa hai lần chạy.
/usr/bin/python3 tools/than_moc_tim.py luu|so <thư mục ra> [--cong 5194]"""
import json
import os
import sys

DAY = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.abspath(os.path.join(DAY, '../../tools')))
from khe_may import giu_khe  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

che, ra = sys.argv[1], sys.argv[2]; cong = sys.argv[sys.argv.index('--cong') + 1] if '--cong' in sys.argv else '5194'
assert che in ('luu', 'so'); os.makedirs(ra, exist_ok=True); _k = giu_khe('mốc tim')
with sync_playwright() as pw:
    b = pw.chromium.launch_persistent_context(ra + '/ho_so_chrome', channel='chrome', headless=True, viewport={'width': 1440, 'height': 900}, args=['--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'])
    kq = {}; hong = 0
    for mode in ('3d', '2d'):
        pg = b.new_page(); loi = []
        pg.on('pageerror', lambda e: loi.append('TRANG ' + str(e)[:300])); pg.on('console', lambda m: loi.append(m.type + ' ' + m.text[:300]) if m.type == 'error' else None)
        pg.goto('http://127.0.0.1:%s/index.html?bai=BIO11-23&mode=%s' % (cong, mode)); pg.wait_for_function('() => window.__lab && window.__lab.lesson && window.__lab.lesson.san', timeout=60000); pg.wait_for_timeout(2500)
        pg.screenshot(path='%s/tim_%s_%s.png' % (ra, mode, che))
        pg.evaluate("async () => { await import('/dev/vat_mau/so_moc.js'); }"); k = pg.evaluate('(c) => window.__mocVatMau(c)', che); k['console'] = loi; kq[mode] = k
        for t, v in k['kq'].items():
            sai = isinstance(v, str) or (che == 'so' and v['max'] > 0); hong += sai; print('KQ', mode, t, json.dumps(v, ensure_ascii=False), 'LỆCH' if sai else '')
        print('KQ', mode, 'console', loi); pg.close()
    b.close()
json.dump(kq, open('%s/moc_tim_%s.json' % (ra, che), 'w'), ensure_ascii=False, indent=1); print('KQ tổng: %d trạng thái lệch hoặc lỗi' % hong)
