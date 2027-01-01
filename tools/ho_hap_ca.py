"""Cá chép (bài 11-21): thân từ mẫu S30, nắp mang tách riêng mở ra được, bên trong tự dựng khoang mang, bốn cung mang và sợi mang.   bash tools/chay_blender.sh tools/ho_hap_ca.py"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ho_hap_chung as T  # noqa: E402

s = T.dau(); bpy.ops.import_scene.gltf(filepath=str(T.D.SSD / 'kho_sinh_20261222/chuan/S30.glb')); bpy.context.view_layer.update(); goc = max((o for o in s.objects if o.type == 'MESH'), key=lambda o: len(o.data.polygons)); dg = bpy.context.evaluated_depsgraph_get(); eo = goc.evaluated_get(dg)
me = bpy.data.meshes.new_from_object(eo, preserve_all_data_layers=True, depsgraph=dg); me.transform(eo.matrix_world); ca = bpy.data.objects.new('than_ca', me)
for o in list(s.objects): bpy.data.objects.remove(o)
s.collection.objects.link(ca); K = 2.5; ca.data.transform(Matrix.Scale(K, 4)); T.luu_van('ca', ca, 'ca_mau'); T.han(ca, .0002); T.ke('cá', ca)
# nắp mang phía người xem: cung tròn sau mắt; rạch lưới theo đa giác rồi tách
TAM, RN = (-.322, .152), (.056, .079); G = [(TAM[0] + RN[0] * math.cos(a), TAM[1] + RN[1] * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 22, endpoint=False)]
import bmesh  # noqa: E402
bm = bmesh.new(); bm.from_mesh(ca.data)
for (x0, z0), (x1, z1) in zip(G, G[1:] + G[:1]):
    gan = [f for f in bm.faces if f.calc_center_median().y < 0 and abs(f.calc_center_median().x - TAM[0]) < .13 and abs(f.calc_center_median().z - TAM[1]) < .13]; L = {e for f in gan for e in f.edges}; Vv = {v for f in gan for v in f.verts}
    bmesh.ops.bisect_plane(bm, geom=list(Vv) + list(L) + gan, dist=1e-6, plane_co=(x0, 0, z0), plane_no=(z1 - z0, 0, -(x1 - x0)))
bm.to_mesh(ca.data); bm.free()
def trong(x, z): return all((x1 - x0) * (z - z0) - (z1 - z0) * (x - x0) >= -1e-9 for (x0, z0), (x1, z1) in zip(G, G[1:] + G[:1]))
nap = T.ban_sao(ca); T.cat(nap, lambda x, y, z: y < 0 and trong(x, z)); T.cat(ca, lambda x, y, z: not (y < 0 and trong(x, z))); T.ke('nắp', nap)
P = np.array([v.co[:] for v in nap.data.vertices]); A = np.c_[P[:, 0], P[:, 2], P[:, 0] ** 2, P[:, 2] ** 2, P[:, 0] * P[:, 2], np.ones(len(P))]; HS = np.linalg.lstsq(A, P[:, 1], rcond=None)[0]; mat = lambda x, z: float(np.dot([x, z, x * x, z * z, x * z, 1], HS)); print('KQ mặt da', [round(mat(TAM[0] + d, TAM[1]), 3) for d in (-.07, 0, .07)])
# nắp dày: đùn vào trong
bpy.context.view_layer.objects.active = nap; md = nap.modifiers.new('d', 'SOLIDIFY'); md.thickness = .007; md.offset = -1; bpy.ops.object.select_all(action='DESELECT'); nap.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); T.dat_vl(nap, 'nap_mang'); T.dat_vl(ca, 'than_ca')
# ---------- khoang mang: chậu lõm sau miệng cắt, có vành thịt ----------
n, m = 44, 10; V, F = [], []; SAU = .058
for j in range(m + 1):
    t = j / m; k = 1 - .0 * t if j == 0 else math.cos(t * math.pi / 2) ** .55
    for i in range(n): a = 2 * math.pi * i / n; x, z = TAM[0] + RN[0] * k * math.cos(a) * 1.004, TAM[1] + RN[1] * k * math.sin(a) * 1.004; V.append((x, mat(x, z) + .001 + SAU * math.sin(t * math.pi / 2), z))
for j in range(m):
    for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; F.append((a, a + n, b + n, b))
me = bpy.data.meshes.new('k'); me.from_pydata(V, [], F); o = bpy.data.objects.new('k', me); s.collection.objects.link(o); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
if sum(f.normal.y * f.calc_area() for f in bm.faces) > 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
bm.to_mesh(me); bm.free(); T.dat_vl(o, 'khoang_mang')
vanh = [T.ong('_v', [(TAM[0] + RN[0] * .97 * math.cos(a), mat(TAM[0] + RN[0] * math.cos(a), TAM[1] + RN[1] * math.sin(a)) + .010, TAM[1] + RN[1] * .97 * math.sin(a), .0048) for a in np.linspace(0, 2 * math.pi * 49 / 48, 50)], .004, canh=8, mau_=2)]; T.ten_mot(vanh, 'thit_ca')
# ---------- bốn cung mang, mỗi cung một dãy sợi mang hướng ra sau ----------
cung, soi = [], []; D_ = {}
for k in range(4):
    x0 = TAM[0] - .030 + k * .0170; H = .060 - .003 * abs(k - 1); lui = .026 + .0045 * k; f = lambda t: (x0 - .014 * (1 - t * t) + .008, mat(x0, TAM[1]) + lui - .010 * (1 - t * t), TAM[1] + H * t - .004)
    ts = np.linspace(-1, 1, 15); cung.append(T.ong('_c', [(*f(t), .0052 - .0018 * abs(t) ** 3) for t in ts], .005, canh=10, mau_=2)); D_['c%d' % k] = [f(t) for t in ts[::2]]
    N = 40
    for i in range(N):
        t = -0.95 + 1.9 * i / (N - 1); p = f(t); L = (.027 - .009 * t * t) * (1 + .05 * math.sin(i * 2.4)); g = .55 * t
        for l in (0, 1): soi.append(T.ong('_s', [(p[0] + .002, p[1] - .001 + l * .004, p[2], .0021), (p[0] + L * .5, p[1] - .006 + l * .007, p[2] + L * .28 * g, .0020), (p[0] + L * math.cos(g * .5), p[1] - .003 + l * .010, p[2] + L * .8 * g, .0011)], .002, canh=5, mau_=1))
T.ten_mot(cung, 'cung_mang'); T.ten_mot(soi, 'soi_mang'); T.ke('sợi', bpy.data.objects['soi_mang'])
XM = -.5; lo, hi = T.hop([ca]); mieng = min((v.co for v in ca.data.vertices), key=lambda c: c.x); D_['mieng'] = [tuple(mieng)]; D_['khoang'] = [(TAM[0] - .035, mat(*TAM) + .03, TAM[1]), (TAM[0], mat(*TAM) + .012, TAM[1]), (TAM[0] + .045, mat(TAM[0] + .045, TAM[1]) - .004, TAM[1])]
ra = T.xuat('ca', 'S30 (CC BY 4.0) + khoang mang, cung mang, sợi mang tự dựng', .45, giu_uv=True); T.ghi_duong(ra, D_)
