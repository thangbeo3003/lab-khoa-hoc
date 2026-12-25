"""Phép thử: bảng loại mô ở tools/tim_chung.py (ảnh 2D) trùng LOAI_MO, MO_SO ở san_3d.js (3D) cho mọi mảnh của bốn quả tim.  /usr/bin/python3 dev/tim_loai_mo.test.py"""
import re, sys
from pathlib import Path
G = Path(__file__).resolve().parent.parent
ns = {}; exec(re.sub(r'^(import bpy|from mathutils.*)$', '', (G / 'tools/tim_chung.py').read_text().split('def vat_lieu')[0], flags=re.M), ns)
js = (G / 'src/lessons/s11_tuan_hoan/san_3d.js').read_text(); dm = (G / 'src/lessons/s11_tuan_hoan/duong_mau.js').read_text()
so = {k: (float(a), float(b), float(c)) for k, a, b, c in re.findall(r'(\w+): \{ nham: ([\d.]+), to: ([\d.]+), L: ([\d.]+) \}', js[js.index('const MO_SO'):])}


def jsl(v, i):  # chép tay theo LOAI_MO; đổi LOAI_MO thì đổi ở đây
    assert "id === 'thanh_co' ? 'co' : /mach|^xoang|^hanh_|^than_/" in js, 'LOAI_MO đã đổi, cập nhật phép thử'
    if re.match(r'van|lo_', i): return 'van'
    if i == 'mat_cat' or i.startswith('vach'): return 'cat'
    if v == 'tim_con_trung': return 'con_trung'
    if i == 'thanh_co': return 'co'
    return 'mach' if re.search(r'mach|^xoang|^hanh_|^than_', i) else 'ngan'


blk = dm[dm.index('export const MANH'):]; blk = blk[:blk.index('\n};')]; loi = []; n = 0
for v in ('tim_nguoi', 'tim_con_trung', 'tim_ca', 'tim_ech'):
    j = blk.index(v + ':'); k = blk.find('\n  tim_', j + 5); seg = blk[j:k if k > 0 else len(blk)]
    for i in re.findall(r'(\w+): \{ ten:', seg):
        n += 1
        if i not in ns['MANH']: loi.append('thiếu trong MANH: %s %s' % (v, i)); continue
        a, b = ns['loai_mo'](v, i), jsl(v, i)
        if a != b: loi.append('lệch loại: %s %s py=%s js=%s' % (v, i, a, b))
for k, t in ns['MO_SO'].items():
    if so.get(k) != tuple(map(float, t)): loi.append('lệch số: %s py=%s js=%s' % (k, t, so.get(k)))
print('\n'.join(loi) or 'ĐẠT · %d mảnh, %d loại mô trùng giữa 2D và 3D' % (n, len(so))); sys.exit(1 if loi else 0)
