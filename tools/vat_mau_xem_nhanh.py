"""BỘ MÁY VẬT MẪU · xem nhanh hình khối (chưa nướng vân) của một vật: bash tools/chay_blender.sh tools/vat_mau_xem_nhanh.py --bai=<mô-đun khai> <vật>[:u,v,rộng] …
Có :u,v,rộng (theo khung ảnh 2D, 0…1) thì phóng vào chỗ đó. Ảnh ra <lượt chạy>/xem_nhanh/<vật>_<k>.png"""
import importlib
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
A = sys.argv[sys.argv.index('--') + 1:]; T = importlib.import_module(next(a[6:] for a in A if a.startswith('--bai='))); MO = '--mo' in A; ra = T.KHO / 'xem_nhanh'; ra.mkdir(exist_ok=True); AN = {'nua_truoc', 'soi', 'moi'}
for k, a in enumerate(x for x in A if not x.startswith('--')):
    v, _, z = a.partition(':'); s = T.dau(); p = T.KHO / 'vat_mau' / v; bpy.ops.import_scene.gltf(filepath=str(p / (v + ('_mo' if MO else '') + '.glb'))); ds = [o for o in s.objects if o.type == 'MESH' and o.name.split('.')[0] not in AN and o.name.split('.')[0] not in getattr(T, 'AN', {}).get(v, [])]
    for o in s.objects:
        if o.type == 'MESH' and o not in ds: o.hide_render = True
    lo, hi = T.hop(ds); khung = (lo, hi)
    if z: u, w, r = map(float, z.split(',')); c = (lo + hi) / 2; L = max(hi - lo) * 1.12; q = Vector((c.x + (u - .5) * L, c.y, c.z + (.5 - w) * L)); d = Vector((1, 1, 1)) * (r * L / 2 / 1.12); khung = (q - d, q + d)
    s.view_settings.view_transform = 'Standard'; T.anh(ra, '%s_%d' % (v, k), px=560, mau=8, khung=khung); print('KQ ảnh', v, k)
