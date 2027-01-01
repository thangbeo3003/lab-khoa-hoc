"""Bồ câu mổ một bên (bài 11-21): thân và nội tạng S47; phổi, túi khí trước và sau, khí quản tự dựng. Hình đích "hit": túi khí phồng.   bash tools/chay_blender.sh tools/ho_hap_chim.py"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ho_hap_chung as T  # noqa: E402

s = T.dau(); ds = T.nap_goc('S47', giu_vl=True); than = next(o for o in ds if 'Object_4' in o.name); nt = next(o for o in ds if 'Object_5' in o.name)
for o in ds:
    if o not in (than, nt): bpy.data.objects.remove(o)
T.luu_van('chim', than, 'chim_mau'); T.luu_van('chim', nt, 'noi_tang_mau')
for o in (than, nt): o.data.transform(Matrix.Rotation(math.radians(90), 4, 'Z')); T.han(o, .0002)  # phía mổ (−X) quay ra trước (−Y); đầu về bên phải
T.dat_vl(than, 'than_chim'); T.dat_vl(nt, 'noi_tang'); T.ke('thân', than); T.ke('nội tạng', nt)
from mathutils import Vector  # noqa: E402
from mathutils.bvhtree import BVHTree  # noqa: E402
bvh = BVHTree.FromObject(nt, bpy.context.evaluated_depsgraph_get())
def mat(x, z): h = bvh.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0))); return h[0].y if h[0] else None
print('KQ mặt nội tạng', {(x, z): (round(mat(x, z), 3) if mat(x, z) else None) for x in (-.2, -.1, 0, .1, .2, .26) for z in (.35, .45, .55, .65, .72)})
B = .0062; lo, hi = (-.36, -.34, .20), (.38, .02, .92); X, Y, Z = T.o_luoi(lo, hi, B); YM = -.180; uon = .004 * np.sin(X * 37 + Z * 23) + .003 * np.sin(Y * 41 - X * 19)
def goc_(cx, cz, a, b, d, nghieng, y=YM):  # khối bầu dục nghiêng theo thân chim
    c_, s_ = math.cos(nghieng), math.sin(nghieng); u = (X - cx) * c_ + (Z - cz) * s_; w = -(X - cx) * s_ + (Z - cz) * c_; return (np.sqrt((u / a) ** 2 + (w / b) ** 2 + ((Y - y) / d) ** 2) - 1) * min(a, b, d) * 1.2
phoi = goc_(.135, .600, .092, .046, .044, .80) + uon; T.ten_mot(T.tu_sdf(phoi, lo, B, 'phoi_chim', tam=5000), 'phoi_chim')
truoc = T.noi_muot(T.noi_muot(goc_(.268, .640, .044, .060, .042, .15), goc_(.290, .545, .046, .062, .042, .1), .03), goc_(.225, .575, .040, .036, .036, .6), .03) + uon; T.ten_mot(T.tu_sdf(truoc, lo, B, 'tui_truoc', tam=5000), 'tui_truoc')
sau_ = T.noi_muot(T.noi_muot(goc_(.075, .440, .080, .054, .046, .75), goc_(-.015, .345, .095, .050, .044, .62), .035), goc_(.140, .350, .085, .052, .044, .2), .03) + uon; T.ten_mot(T.tu_sdf(sau_, lo, B, 'tui_sau', tam=6500), 'tui_sau')
Yk = YM - .040; KQ = [(.415, -.01, .852), (.33, -.02, .868), (.262, -.10, .835), (.240, -.150, .785), (.236, -.185, .735), (.222, Yk, .690), (.190, Yk, .655), (.165, Yk, .630)]; NS = [(.165, Yk, .630), (.140, Yk - .012, .580), (.110, Yk - .012, .520), (.080, Yk - .006, .460)]; NT = [(.222, Yk, .690), (.245, Yk - .006, .675), (.265, Yk - .002, .650)]
P = KQ[2:]; g = []; T.ten_mot([T.ong('_k', [(*p, max(.0100, .0165 - .001 * i)) for i, p in enumerate([*P, *NS[1:-1], (.092, Yk - .004, .485), (.075, YM, .445)])], .016, canh=16, mau_=6), T.ong('_k', [(*p, .0090) for p in [*NT[:-1], (.262, Yk + .004, .658), (.268, YM, .632)]], .01, canh=12, mau_=5)], 'kq_chim')  # hai đầu ống cắm sâu vào túi khí
def dich(k, c):
    for o in [x for x in s.objects if x.type == 'MESH']:
        if not o.name.startswith('tui'): continue
        n = len(o.data.vertices); Q = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', Q); Q = Q.reshape(-1, 3); t = Q.mean(0); o.shape_key_add(name='Basis'); kb = o.shape_key_add(name='hit'); kb.data.foreach_set('co', (t + (Q - t) * np.array([1.12, 1.45, 1.12], np.float32)).astype(np.float32).ravel()); kb.value = 0
ra = T.xuat('chim', 'S47 (CC BY 4.0) + phổi, túi khí, khí quản tự dựng', .33, giu_uv=True, sau=dich); T.ghi_duong(ra, dict(kq=KQ, sau=NS, truoc=NT, tui_sau=[(.075, YM - .05, .440), (-.015, YM - .05, .345), (.140, YM - .05, .350)], tui_truoc=[(.268, YM - .05, .640), (.290, YM - .05, .545)], phoi=[(.080, YM - .05, .545), (.135, YM - .05, .600), (.190, YM - .045, .660)]))
