"""Não người nhìn từ bên trái (bài 11-05): mẫu S55; tô riêng vùng thị giác, thính giác, vị giác; đường liên hệ mới và tuyến nước bọt tự dựng, minh hoạ.   bash tools/chay_blender.sh tools/cam_ung_nao.py"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cam_ung_chung as T  # noqa: E402

random.seed(4); V = 'nao'; s = T.dau(); ds = {o.name.split('.')[0]: o for o in T.nap_goc('S55')}; xoay = Matrix.Rotation(math.radians(-90), 4, 'Z')  # nhìn từ +x: trán ở bên trái ảnh
for o in ds.values(): o.data.transform(xoay)
dn = T.gop([ds['Object_2'], ds['Object_3']], 'dn'); T.han(dn, .0006); loi_ = T.ban_sao(dn); mr_ = loi_.modifiers.new('lien', 'REMESH'); mr_.mode = 'VOXEL'; mr_.voxel_size = .012; bpy.context.view_layer.objects.active = loi_; bpy.ops.object.modifier_apply(modifier='lien'); T.giam(loi_, 3000); loi_.data.update()
for q_, n_ in [(q_, q_.normal.copy()) for q_ in loi_.data.vertices]: q_.co -= n_ * .009  # lõi nhỏ hơn nằm trong: chỗ rãnh hở của mẫu thấy mô hồng, không thấy lỗ đen
T.giam(dn, 20000); dn = T.gop([dn, loi_], 'dn'); tn = T.gop([ds[k] for k in ('Object_4', 'Object_5', 'Object_6', 'Object_7', 'Object_8')], 'tn'); T.ke('đại não', dn); T.ke('tiểu não', tn); lo, hi = T.hop([dn])
# tiểu não của mẫu gồm nhiều vỏ mỏng lồng nhau: dựng lại khối đặc có rãnh ngang đúng chỗ, đúng cỡ
a, b = T.hop([tn]); bpy.data.objects.remove(tn); B = .0062; c = (a + b) / 2; l2, h2 = (a.x - .03, a.y - .03, a.z - .16), (b.x + .03, b.y + .03, b.z + .05); X, Y, Z = T.o_luoi(l2, h2, B); rx, ry, rz = (b.x - a.x) / 2, (b.y - a.y) / 2, (b.z - a.z) / 2 * .86
u, v, w = (X - c.x) / rx, Y / ry, (Z - c.z - .02) / rz; q = np.sqrt(u ** 2 + v ** 2 + w ** 2); ran = np.abs(np.sin((w + .30 * u ** 2 + .10 * np.sin(v * 5)) * 21)); F = (q - 1) * min(rx, rz) + .010 * (1 - ran) ** 2; T.ten_mot(T.tu_sdf(F, l2, B, 'no_tieu', tam=9000, lam=1), 'no_tieu')
X0 = a.x - .035; TN = [(X0 + .015, 0, c.z + .13, .070), (X0, 0, c.z + .03, .082), (X0 + .012, 0, c.z - .06, .064), (X0 + .035, 0, c.z - .16, .046), (X0 + .055, 0, c.z - .27, .040)]; T.ten_mot(T.ong('no_than', TN, .05, canh=24, mau_=8), 'no_than')
# ba vùng của vỏ não: cắt theo đa giác bầu dục nhìn từ bên, chỉ lấy bán cầu ở gần
print('KQ hộp não', [round(q_, 3) for q_ in (*lo, *hi)])
def vung(id_, cx, cz, rx_, rz_, ng, sau=.0, n=16):
    global dn
    E = [(cx + math.cos(t) * rx_ * math.cos(ng) - math.sin(t) * rz_ * math.sin(ng), cz + math.cos(t) * rx_ * math.sin(ng) + math.sin(t) * rz_ * math.cos(ng)) for t in (2 * math.pi * k / n for k in range(n))]; mp = []
    for p, q_ in zip(E, E[1:] + E[:1]): d = Vector((q_[0] - p[0], 0, q_[1] - p[1])); mp.append(((p[0], 0, p[1]), tuple(Vector((d.z, 0, -d.x)).normalized())))
    import bmesh
    bm = bmesh.new(); bm.from_mesh(dn.data); R = max(rx_, rz_) * 1.3
    for co, no in mp: g = [f for f in bm.faces if f.calc_center_median().y < sau and math.hypot(f.calc_center_median().x - cx, f.calc_center_median().z - cz) < R]; bmesh.ops.bisect_plane(bm, geom=list({v_ for f in g for v_ in f.verts}) + list({e for f in g for e in f.edges}) + g, dist=1e-6, plane_co=co, plane_no=no)
    bm.to_mesh(dn.data); bm.free(); trong = lambda x, y, z: y < sau and all((x - co[0]) * no[0] + (z - co[2]) * no[2] < 1e-5 for co, no in mp); o = T.ban_sao(dn); T.cat(o, trong); T.cat(dn, lambda x, y, z: not trong(x, y, z)); T.dat_vl(o, id_); T.ke(id_, o); return o
W = lambda u_, v_: (lo.x + u_ * (hi.x - lo.x), hi.z - v_ * (hi.z - lo.z))
vung('no_nhin', *W(.905, .60), .100, .165, .12, sau=.03); vung('no_nghe', *W(.545, .625), .115, .044, .16); vung('no_vi', *W(.375, .565), .060, .052, .3); T.dat_vl(dn, 'no_truoc')
bv = BVHTree.FromObject(dn, bpy.context.evaluated_depsgraph_get()); vg = {i: BVHTree.FromObject(bpy.data.objects[i], bpy.context.evaluated_depsgraph_get()) for i in ('no_nhin', 'no_nghe', 'no_vi')}
def mat(x, z, ra=.012): return (x, min([h[0].y for b_ in (bv, *vg.values()) for h in [b_.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))] if h[0]] or [-.1]) - ra, z)
# đường liên hệ mới giữa vùng thính giác và vùng vị giác: ba sợi cong song song
A, C = W(.500, .640), W(.375, .565); LK = []; D = {}
for k, (d1, d2) in enumerate(((.0, .050), (.012, .030), (-.012, .072))): P = [mat(A[0] + (C[0] - A[0]) * t + d1 * .3, A[1] + (C[1] - A[1]) * t + d2 * math.sin(math.pi * t) + d1 * (1 - t), .010) for t in (i / 10 for i in range(11))]; y0 = min(p[1] for p in P); P = [(p[0], y0 * .7 + p[1] * .3, p[2], .0075) for p in P]; LK.append(T.ong('_l', P, .0075, canh=10, mau_=4)); D['lk%d' % k] = [(p[0], p[1] - .012, p[2]) for p in P]
for p in (P[0], P[-1]): bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=.017, location=p[:3]); LK.append(bpy.context.object)
T.ten_mot(LK, 'no_lk')
# tuyến nước bọt: chùm thuỳ nhỏ và ống dẫn ở phía trước, dưới
gx, gz = lo.x + .16, lo.z - .075; TU = []
for k in range(46):
    g, r_ = random.uniform(0, 6.283), random.uniform(0, 1) ** .5; bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=7, radius=random.uniform(.017, .025), location=(gx + math.cos(g) * r_ * .070, -.10 + random.uniform(-.020, .020), gz + math.sin(g) * r_ * .042)); TU.append(bpy.context.object)
TU.append(T.ong('_o', [(gx - .04, -.10, gz, .011), (gx - .11, -.105, gz - .012, .010), (gx - .165, -.105, gz - .050, .0085)], .01, canh=12)); T.ten_mot(TU, 'no_tuyen')
th = (X0, -.09, c.z - .05); D.update({'nghe': [(hi.x + .10, -.36, W(0, .80)[1]), mat(*W(.72, .72)), mat(*W(.60, .64)), mat(*W(.53, .625))], 'an': [(lo.x - .12, -.30, W(0, .80)[1]), mat(*W(.12, .70)), mat(*W(.27, .61)), mat(*W(.365, .565))], 'ra': [mat(*W(.375, .565)), mat(*W(.34, .72)), (gx + .13, -.22, lo.z + .02), (gx + .03, -.14, gz + .01)], 'nb': [(gx - .165, -.115, gz - .050), (gx - .172, -.115, gz - .09), (gx - .172, -.115, gz - .15)]})
ra = T.xuat(V, 'S55 (CC BY 4.0) + tiểu não, thân não, đường liên hệ, tuyến nước bọt tự dựng', .2); T.ghi_duong(ra, D)
