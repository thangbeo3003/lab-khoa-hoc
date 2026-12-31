#!/usr/bin/env python3
"""BỘ MÁY VẬT MẪU · ghép ảnh thành tấm xem.
/usr/bin/python3 tools/vat_mau_ghep.py --bai=<mô-đun khai> bang <vật> …                      bảng ảnh khối thô có nhãn → <lượt chạy>/KHOI_THO_<vật>.jpg
/usr/bin/python3 tools/vat_mau_ghep.py --bai=<mô-đun khai> man <thư mục ảnh> <tên tấm> <cột> [tên ảnh,tên ảnh…]  ghép các ảnh màn (tên tệp = nhãn) thành một tấm"""
import importlib
import json
import sys
import types
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent)); sys.modules.setdefault('bpy', types.ModuleType('bpy')); sys.modules.setdefault('mathutils', types.SimpleNamespace(Vector=None, Matrix=None))
KHO = importlib.import_module(next(a[6:] for a in sys.argv if a.startswith('--bai='))).KHO; sys.argv = [a for a in sys.argv if not a.startswith('--bai=')]; CHU = lambda n: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', n)
if sys.argv[1] == 'bang':
    for vat in sys.argv[2:]:
        d = KHO / 'bang' / vat; b = json.loads((d / 'bang.json').read_text()); o = []; TEN = {'truoc': 'Chính diện', 'cheo_trai': 'Chéo trái', 'cheo_phai': 'Chéo phải', 'sau': 'Phía sau', 'dong_kin': 'Lúc đóng kín'}
        for k, ds in b['huong'].items():
            im = Image.open(d / (k + '.png')).convert('RGB').resize((600, 600)); g = ImageDraw.Draw(im); dat = []
            if k in ('truoc', 'cheo_phai'):
                for i, (u, v) in sorted(ds.items(), key=lambda x: x[1][1]):
                    t = b['manh'][i]; w = g.textlength(t, font=CHU(17)) + 12; x, y = u * 600, v * 600; tx = min(max(6, x + (26 if u > .5 else -26 - w)), 594 - w); ty = y - 12
                    while any(abs(ty - q[1]) < 25 and tx < q[0] + q[2] and q[0] < tx + w for q in dat): ty += 5
                    dat.append((tx, ty, w)); g.line((x, y, tx + (0 if u > .5 else w), ty + 12), fill='#1b1a3a', width=2); g.ellipse((x - 4, y - 4, x + 4, y + 4), fill='#fff', outline='#1b1a3a'); g.rounded_rectangle((tx, ty, tx + w, ty + 24), 6, fill='#fff', outline='#1b1a3a'); g.text((tx + 6, ty + 2), t, fill='#1b1a3a', font=CHU(17))
            o.append((TEN[k], im))
        for i, t in b['manh'].items(): o.append(('%s  (%s)' % (t, i), Image.open(d / ('m_%s.png' % i)).convert('RGB').resize((600, 600))))
        cot = 5; to = Image.new('RGB', (cot * 612 + 12, -(-len(o) // cot) * 648 + 12), '#e9e9f0'); g = ImageDraw.Draw(to)
        for k, (t, im) in enumerate(o): x, y = 12 + k % cot * 612, 12 + k // cot * 648; g.text((x + 4, y + 4), t, fill='#111', font=CHU(24)); to.paste(im, (x, y + 34))
        to.save(KHO / ('KHOI_THO_%s.jpg' % vat), quality=88); print('KQ', vat, to.size)
else:
    d, ten, cot = Path(sys.argv[2]), sys.argv[3], int(sys.argv[4]); fs = [d / (x + '.png') for x in sys.argv[5].split(',')] if len(sys.argv) > 5 else sorted(d.glob('*.png')); w0, h0 = Image.open(fs[0]).size; w = 1200 if w0 >= 1200 else w0; h = round(h0 * w / w0); to = Image.new('RGB', (cot * (w + 16) + 16, -(-len(fs) // cot) * (h + 56) + 16), '#ffffff'); g = ImageDraw.Draw(to)
    for k, f in enumerate(fs): x, y = 16 + k % cot * (w + 16), 10 + k // cot * (h + 56); g.text((x, y + 6), f.stem.replace('_', ' '), fill='#111', font=CHU(30)); to.paste(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 46))
    to.save(KHO / (ten + '.jpg'), quality=87); print('KQ', ten, to.size, len(fs), 'ô')
