"""Châu chấu (bài 11-21): mẫu quét S42; lỗ thở đặt thêm dọc sườn cho dễ thấy (minh hoạ).   bash tools/chay_blender.sh tools/ho_hap_chau_chau.py"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ho_hap_chung as T  # noqa: E402

s = T.dau(); ds = T.nap_goc('S42', giu_vl=True); T.luu_van('chau_chau', ds[0], 'cc_mau')
for o in ds:
    while len(o.data.uv_layers) > 1: o.data.uv_layers.remove(o.data.uv_layers[-1])
    o.data.uv_layers[0].name = 'UVMap'; print('KQ', o.name, len(o.data.polygons), o.data.materials[0].name)
c = T.gop(ds, 'cc') if len(ds) > 1 else ds[0]; c.data.transform(Matrix.Rotation(math.radians(-90), 4, 'Z')); T.han(c, .0002); T.ke('châu chấu', c)
lo, hi = T.hop([c]); print('KQ đầu ở', 'trái' if sum(v.co.x < -.4 for v in c.data.vertices) > sum(v.co.x > .4 for v in c.data.vertices) else 'phải')

# mẫu gốc thủng ở mút cánh: phủ một miếng sát mặt cánh, lấy vân của chỗ cánh lành bên cạnh
def va_canh(CX=.440, CZ=.438, RX=.031, RZ=.046, LUI=.10):
    dg = bpy.context.evaluated_depsgraph_get(); bv = BVHTree.FromObject(c, dg); me = c.data; uv = me.uv_layers[0].data; me.calc_loop_triangles()
    ray = lambda x, z: bv.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0))); Q = [(x, z, ray(x, z)[0]) for x in np.linspace(CX - .09, CX + .03, 16) for z in np.linspace(CZ - .05, CZ + .05, 14)]; Q = [(x, z, h.y) for x, z, h in Q if h]; md = np.median([q[2] for q in Q]); Q = np.array([q for q in Q if abs(q[2] - md) < .015]); B_ = lambda x, z: np.array([x * 0 + 1, x - CX, z - CZ, (x - CX) ** 2, (z - CZ) ** 2, (x - CX) * (z - CZ)]); K = np.linalg.lstsq(B_(Q[:, 0], Q[:, 1]).T, Q[:, 2], rcond=None)[0]  # mặt cong bậc hai theo cánh
    V, F, U = [], [], []; n, m = 28, 8
    for j in range(m + 1):
        for i in range(n):
            a = 2 * math.pi * i / n; x, z = CX + RX * j / m * math.cos(a), CZ + RZ * j / m * math.sin(a); V.append((x, float(K @ B_(x, z)) - .0022 + .0050 * (j / m) ** 4, z)); h = ray(x - LUI, z)
            f = me.polygons[h[2]]; P = [me.vertices[k].co for k in f.vertices]; w = [1 / ((h[0] - p).length + 1e-5) for p in P]; U.append(tuple(sum(w_ * uv[l].uv[k] for w_, l in zip(w, f.loop_indices)) / sum(w) for k in (0, 1)))
    for j in range(m):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; F.append((a, a + n, b + n, b))  # mặt quay ra ngoài (−y); ngược lại thì nướng ra màu tối
    mm = bpy.data.meshes.new('va'); mm.from_pydata(V, [], F); o = bpy.data.objects.new('va', mm); s.collection.objects.link(o); L = mm.uv_layers.new(name=me.uv_layers[0].name)
    for l in mm.loops: L.data[l.index].uv = U[l.vertex_index]
    for f in mm.polygons: f.use_smooth = True
    mm.materials.append(me.materials[0]); return o


T.giam(c, 30000); c = T.gop([c, va_canh()], 'cc'); T.xen(c, ((-.315, 0, 0), (1, 0, 0)), ((0, 0, .375), (0, 0, 1)), ((-.13, 0, 0), (1, 0, 0)))
a, b = T.ban_sao(c), T.ban_sao(c); T.cat(a, lambda x, y, z: x < -.315); T.cat(b, lambda x, y, z: x > -.13 and z > .375); T.cat(c, lambda x, y, z: x >= -.315 and not (x > -.13 and z > .375)); T.dat_vl(a, 'dau_cc'); T.dat_vl(b, 'canh'); T.dat_vl(c, 'than_cc')
bvh = BVHTree.FromObject(c, bpy.context.evaluated_depsgraph_get()); L = []; D_ = {'lo': []}
for u_, v_ in ((.29, .43), (.335, .437), (.40, .482), (.445, .485), (.49, .485), (.535, .480), (.578, .468)):
    x, z = (u_ - .5) * 1.12, .2575 + (.5 - v_) * 1.12; h = bvh.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))
    if h[0] is None: continue
    p, n = h[0], h[1]; q = n.to_track_quat('Z', 'Y').to_matrix().to_4x4(); bpy.ops.mesh.primitive_torus_add(major_radius=.0085, minor_radius=.0034, major_segments=18, minor_segments=8); t = bpy.context.object; bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=.0075); u = bpy.context.object; u.data.transform(Matrix.Diagonal((1, 1, .35, 1)))
    for o in (t, u): o.data.transform(Matrix.Translation(p + n * .001) @ q @ Matrix.Diagonal((.8, 1.25, 1, 1)))
    L += [t, u]; D_['lo'].append(tuple(p))
T.ten_mot(L, 'lo_tho')
# hệ ống khí bên trong (hiện khi khí chạy, thân mờ đi): hai ống dọc nối các lỗ thở, nhánh nhỏ dần toả vào thân
TH = [(q_[0], q_[1] + .040, q_[2] + .008) for q_ in D_['lo']]; g = [T.ong('_o', [(TH[0][0] - .05, TH[0][1], TH[0][2] + .01, .006), *[(*q_, .0085) for q_ in TH], (TH[-1][0] + .06, TH[-1][1], TH[-1][2] - .01, .005)], .008, canh=12, mau_=4)]
for i, (l, t) in enumerate(zip(D_['lo'], TH)):
    g.append(T.ong('_o', [(*l, .0065), ((l[0] + t[0]) / 2, (l[1] + t[1]) / 2, l[2] + .004, .0068), (*t, .0072)], .006, canh=10, mau_=3)); D_['v%d' % i] = [(l[0], l[1] - .05, l[2] + .004), l, t]
    for j, (dx, dz) in enumerate(((.016, .052), (-.014, .048), (.020, -.016), (-.012, -.018))):
        a_ = (t[0] + dx * .5, t[1] + .004, t[2] + dz * .5); b_ = (t[0] + dx, t[1] - .004, t[2] + dz); g.append(T.ong('_o', [(*t, .0058), (*a_, .0042), (*b_, .0026)], .004, canh=8, mau_=3)); D_['r%d_%d' % (i, j)] = [t, a_, b_]
        for k in (-1, 1): g.append(T.ong('_o', [(*a_, .0030), (a_[0] + k * .011, a_[1] - .002, a_[2] + dz * .30, .0020), (a_[0] + k * .017, a_[1] - .004, a_[2] + dz * .52, .0013)], .002, canh=6, mau_=2))
T.ten_mot(g, 'ong_than')
ra = T.xuat('chau_chau', 'S42 (CC BY 4.0) + lỗ thở tự dựng', .05, giu_uv=True); T.ghi_duong(ra, D_)
