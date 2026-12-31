#!/usr/bin/env python3
"""BỘ MÁY VẬT MẪU · so màu 2D với 3D theo từng mảnh, tính lại số mũ cân màu cho vat_mau_dong_goi.py.
Số đo lấy từ trang kiểm (dev/vat_mau/kiem.html, KIEM.mau() ở hai chế độ), lưu thành {"2d": {vật: {mảnh: [r,g,b,số điểm]}}, "3d": …}.
/usr/bin/python3 tools/vat_mau_can_mau.py --bai=<mô-đun khai> <tệp số đo.json> [--can]   (không --can: chỉ báo lệch; mã thoát 1 nếu lệch quá 12 %)"""
import json
import math
import sys
from pathlib import Path

G = Path(__file__).resolve().parent; BAI = next(a[6:] for a in sys.argv if a.startswith('--bai=')); D = json.loads(Path(next(a for a in sys.argv[1:] if not a.startswith('--'))).read_text()); TEP = G / (BAI + '_can_mau.json'); cu = json.loads(TEP.read_text()) if TEP.exists() else {}; nang = []; W = (.299, .587, .114)
sang = lambda c: sum(a * b for a, b in zip(W, c))
for v, ms in D['3d'].items():
    dong = []
    for i, b in ms.items():
        a = D['2d'].get(v, {}).get(i)
        if not a or min(a[3], b[3]) < 15: continue
        s2, s3 = sang(a), sang(b); lech = abs(s2 - s3) / ((s2 + s3) / 2); dong.append('%s %.0f %%' % (i, 100 * lech)); nang += [(v, i, lech)] if lech > .12 else []
        # ảnh 2D đã mang số mũ cũ g0: x^g0 = a; cần x^g = b nên g = g0 · ln b / ln a
        g0 = cu.get(v, {}).get(i, (1, 1, 1)); cu.setdefault(v, {})[i] = [round(max(.45, min(2.2, g * math.log(max(4, min(250, q)) / 255) / math.log(max(4, min(250, p)) / 255))), 3) for g, p, q in zip(g0, a, b)]
    print(v, '·', ', '.join(dong))
if '--can' in sys.argv: TEP.write_text(json.dumps(cu, ensure_ascii=False, indent=1)); print('ghi', TEP.name)
print('ĐẠT · mọi mảnh lệch sáng ≤ 12 %' if not nang else 'LỆCH: ' + ', '.join('%s.%s %.0f %%' % (v, i, 100 * x) for v, i, x in nang)); sys.exit(1 if nang else 0)
