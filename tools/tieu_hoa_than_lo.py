"""Một mảnh thành cơ thể bọt biển (ngành Thân lỗ, bài 11-20): tự dựng, hình minh hoạ theo sách (tế bào cổ áo có roi, tế bào amip). Roi đập bằng hai hình đích.
bash tools/chay_blender.sh tools/tieu_hoa_than_lo.py"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tieu_hoa_chung as T  # noqa: E402

s = T.dau(); random.seed(3); B = .008; LO = -.30  # lỗ nước vào ở x = LO
lo, hi = (-.56, -.06, -.02), (.56, .34, .36); X, Y, Z = T.o_luoi(lo, hi, B); son = .010 * np.sin(X * 17 + Y * 9) + .006 * np.sin(X * 41 - Y * 23)
lo_nuoc = T.bau_sdf([(LO, .0, -.1, .060), (LO, .0, .12, .046), (LO, .0, .40, .062)], .05, X, Y, Z); hop = np.maximum.reduce([np.abs(X) - .52, Y - .30])
nen = np.maximum.reduce([hop, .085 + son * .6 - Z, Z - .262 - son, -lo_nuoc + .016]); T.ten_mot(T.tu_sdf(nen, lo, B, 'chat_nen', cat_y=0, tam=6000), 'chat_nen')
o_ = .012 * np.abs(np.sin(X * 19 + .6)) * np.abs(np.cos(Y * 17)); bi = np.maximum.reduce([hop - .008, .045 - o_ + son * .6 - Z, Z - .082 - son * .6, -lo_nuoc]); bi = np.minimum(bi, np.maximum.reduce([lo_nuoc - .014, -lo_nuoc, .05 - Z, Z - .262 - son]))
T.ten_mot(T.tu_sdf(bi, lo, B, 'bi_mo', cat_y=0, tam=6500), 'bi_mo')
# tế bào cổ áo: thân tròn, cổ áo = vành sợi mảnh, roi mọc giữa cổ
VI = [(x, y) for y in (.045, .165, .27) for x in np.arange(-.46, .5, .118) + (.055 if y == .165 else 0) if abs(x - LO) > .075 or y > .2]; than, vanh, ROI = [], [], []
for x, y in VI:
    if x > .51: continue
    z0 = .262 + .010 * math.sin(x * 17 + y * 9) + .040; bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=1, location=(0, 0, 0)); o = bpy.context.object
    for v in o.data.vertices: q = v.co.copy(); k = 1 + .10 * noise.noise(q * 2 + Vector((x * 9, y * 9, 0))); v.co = Vector((q.x * .050 * k, q.y * .046 * k, q.z * .062 * k)); v.co.x *= 1 - .28 * max(0, q.z); v.co.y *= 1 - .28 * max(0, q.z)
    o.data.transform(Matrix.Translation((x, y, z0))); than.append(o); n = 18 if y < .1 else 12; c = z0 + .046
    vanh += [((x + math.cos(2 * math.pi * i / n) * .024, y + math.sin(2 * math.pi * i / n) * .024, c), (x + math.cos(2 * math.pi * i / n) * .041, y + math.sin(2 * math.pi * i / n) * .041, c + .092), .0032) for i in range(n)]; ROI.append((x, y, c))
for q in than: T.giam(q, 300)
T.ten_mot([*than, T.soi_tru(vanh, '_v', 5)], 'co_ao')
roi = [T.ong('_roi', [(x, y, c + .205 * k / 7, .0062 * (1 - .5 * k / 7)) for k in range(8)], .006, canh=6, mau_=2) for x, y, c in ROI]; T.ten_mot(roi, 'roi')
# tế bào amip trong lớp giữa, nằm ngay mặt cắt
AM = [(-.12, .165, .055), (.17, .175, .060), (.40, .165, .050)]; ds = []
for i, (x, z, r) in enumerate(AM):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=(0, 0, 0)); o = bpy.context.object
    for v in o.data.vertices:
        d = v.co.normalized(); e = sum(max(0, d.dot(Vector((math.cos(a), 0, math.sin(a))))) ** 7 * m for a, m in ((.4 + i, .85), (2.3 + i * .7, 1.0), (3.9 - i * .4, .8), (5.3 + i * .3, .65))); v.co = d * r * (.72 + .62 * e + .09 * noise.noise(d * 3 + Vector((i, 0, 0)))); v.co.y *= .5
    o.data.transform(Matrix.Translation((x, .002, z))); ds.append(o)
T.ten_mot(ds, 'amip')


def dich(k, c):
    o = bpy.data.objects['roi']; P = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', P); P = P.reshape(-1, 3); G = P / k + np.array(c); R = np.array(ROI); j = np.argmin(((G[:, None, :2] - R[None, :, :2]) ** 2).sum(-1), 1); h = np.clip((G[:, 2] - R[j, 2]) / .205, 0, 1); pha = 6.6 * h - j * 1.3; o.shape_key_add(name='Basis')
    for ten, f in (('roi_a', np.sin(pha)), ('roi_b', -np.cos(pha))): kb = o.shape_key_add(name=ten); kb.slider_min = -1; Q = P.copy(); Q[:, 0] += f * h ** .7 * .030 * k; kb.data.foreach_set('co', Q.astype(np.float32).ravel()); kb.value = 0


ra = T.xuat('than_lo', 'Dựng bằng tools/tieu_hoa_than_lo.py · hình minh hoạ', .0002, sau=dich); T.ghi_duong(ra, dict(roi=ROI, amip=[(x, 0, z) for x, z, _ in AM], lo=[(LO, 0, -.02), (LO, 0, .30)]))
