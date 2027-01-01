"""Thuỷ tức bổ dọc và con mồi (bài 11-20): tự dựng, hình minh hoạ theo sách (miệng, tua, túi tiêu hoá, tế bào thành túi).
bash tools/chay_blender.sh tools/tieu_hoa_thuy_tuc.py"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tieu_hoa_chung as T  # noqa: E402

s = T.dau(); B = .0075; lo, hi = (-.24, -.05, -.02), (.24, .24, .80); X, Y, Z = T.o_luoi(lo, hi, B); go = .006 * np.sin(Z * 42 + X * 13) + .004 * np.sin(X * 47 + Y * 39)
TR = [(0, 0, .055, .085), (.012, 0, .14, .098), (.016, 0, .28, .142), (.006, 0, .44, .165), (0, 0, .58, .150), (0, 0, .655, .115), (0, 0, .715, .058)]
than = T.noi_muot(T.bau_sdf(TR, .1, X, Y, Z), np.maximum(np.sqrt(X ** 2 + Y ** 2) - .125, np.abs(Z - .012) - .022), .03) + go * .5  # đế bám ở dưới
giua = T.bau_sdf([(*p[:3], p[3] - .036) for p in TR[1:]], .1, X, Y, Z); TRONG = [(.012, 0, .185, .030), (.016, 0, .28, .068), (.006, 0, .44, .088), (0, 0, .58, .074), (0, 0, .655, .040), (0, 0, .70, .038), (0, 0, .80, .044)]
o_te = .010 * np.sin(Z * 95) * np.sin(np.arctan2(Y, X) * 9); tui = T.bau_sdf(TRONG, .05, X, Y, Z) + o_te
mieng = Z > .672; vo_n = np.maximum.reduce([than, -(giua - .003), -tui, np.where(mieng, .01, -1)]); vo_t = np.maximum.reduce([giua + .003, -tui, np.where(mieng, .01, -1)]); mg = np.maximum.reduce([than, -tui, .674 - Z])
T.ten_mot(T.tu_sdf(vo_n, lo, B, 'lop_ngoai', cat_y=0, tam=11000), 'lop_ngoai'); T.ten_mot(T.tu_sdf(vo_t, lo, B, 'lop_trong', cat_y=0, tam=11000), 'lop_trong'); T.ten_mot(T.tu_sdf(mg, lo, B, 'mieng_tt', cat_y=0, tam=3000), 'mieng_tt')
# sáu tua toả quanh miệng, có nốt tế bào gai
tua = []
for i, (a, dai, cong) in enumerate(((180, .34, .20), (0, .36, .16), (140, .30, .26), (40, .30, .27), (108, .24, .30), (74, .24, .29))):
    r = math.radians(a); P = []
    for k in range(9): t = k / 8; q = .095 + dai * t; P.append((math.cos(r) * q + .02 * math.sin(t * 5 + i), max(.0, math.sin(r) * q * .55 + .03), .655 + cong * math.sin(t * 2.2) * .9 - (.13 * t * t if i < 2 else 0), .024 * (1 - .68 * t) + .0025 * math.sin(k * 2.4)))
    o = T.ong('_t%d' % i, P, .02, canh=14, mau_=10); tua.append(o)
    for v in o.data.vertices: v.co += v.normal * .0022 * max(0, math.sin(v.co.x * 170) * math.sin(v.co.z * 170 + v.co.y * 90))
T.ten_mot(tua, 'tua'); T.giam(bpy.data.objects['tua'], 9000)
# con mồi: giáp xác nhỏ (rận nước), đang bị tua giữ
ds = []
bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=1); o = bpy.context.object; o.data.transform(Matrix.Diagonal((.040, .024, .052, 1))); ds.append(o)
bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=.022, location=(-.026, 0, .046)); ds.append(bpy.context.object)
bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=.007, location=(-.037, -.014, .052)); ds.append(bpy.context.object)
for d in ((-.075, .095), (-.090, .065)): ds.append(T.ong('_r', [(-.020, -.008, .040, .005), (d[0] * .6, -.012, d[1] * .8, .004), (d[0], -.014, d[1], .002)], .004, canh=8, mau_=5)); ds.append(T.ong('_r', [(d[0] * .6, -.012, d[1] * .8, .003), (d[0] * .95, -.016, d[1] * .72, .0015)], .003, canh=6, mau_=4))
for i in range(4): ds.append(T.ong('_c', [(-.022 + i * .004, -.012, -.004 - i * .012, .004), (-.050 + i * .005, -.016, -.014 - i * .013, .002)], .003, canh=6, mau_=4))
ds.append(T.ong('_d', [(.016, 0, -.044, .006), (.026, 0, -.078, .0015)], .004, canh=8, mau_=4)); moi = T.ten_mot(ds, 'moi'); moi.data.transform(Matrix.Translation((-.285, -.045, .80)) @ Matrix.Rotation(math.radians(-24), 4, 'Y') @ Matrix.Scale(1.15, 4)); T.giam(moi, 3500)
T.xuat('thuy_tuc', 'Dựng bằng tools/tieu_hoa_thuy_tuc.py · hình minh hoạ', .01, an=('moi',))
