"""Cung phản xạ rụt tay (bài 11-05): cánh tay lấy từ mẫu S52, cơ, xương, cây gai, lát cắt tuỷ sống và các neuron tự dựng. Tuỷ sống vẽ to hơn thật.   bash tools/chay_blender.sh tools/cam_ung_cung.py"""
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

random.seed(7); V = 'cung'; s = T.dau(); ds = T.nap_goc('S52'); o = T.gop(ds, 'a') if len(ds) > 1 else ds[0]; T.han(o, .0003)
import bmesh
bm = bmesh.new(); bm.from_mesh(o.data); r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(.094, 0, 0), plane_no=(1, 0, 0), clear_inner=True); bm.to_mesh(o.data); bm.free(); p = T.tach_roi(o); p.sort(key=lambda x: -x.data.vertices[0].co.z if len(x.data.polygons) > 3000 else 9); o = p[0]
for x in p[1:]: bpy.data.objects.remove(x)
bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); print('KQ mép hở', sum(e.is_boundary for e in bm.edges)); bm.to_mesh(o.data); bm.free()
K = 2.1
for v in o.data.vertices: c = v.co; v.co = (c.y * K, (.135 - c.x) * K, (c.z - .42) * K)
E = Vector((.084, 0, .475))


def gap(goc, d, a=.065):
    """gập quanh khuỷu E: phần trước khuỷu theo hướng d quay góc goc (độ), chuyển êm trong đoạn 2a"""
    d = Vector((d[0], 0, d[1])).normalized()
    def f(p):
        t = (p - E).dot(d); w = T.em((t + a) / (2 * a)); g = math.radians(goc) * w; x, z = p.x - E.x, p.z - E.z; return Vector((E.x + x * math.cos(g) - z * math.sin(g), p.y, E.z + x * math.sin(g) + z * math.cos(g)))
    return f


f0 = gap(-46, (-.17, -.475))
for v in o.data.vertices: v.co = f0(v.co)
T.ke('tay', o); d1 = (math.cos(math.radians(-156)), math.sin(math.radians(-156))); co_ = gap(-40, d1)
def co(p):  # chỉ phần quanh khuỷu và cẳng tay gập; vai đứng yên
    k = T.em((.64 - p.z) / .10); q = co_(p); return Vector(p) + (q - Vector(p)) * k
# cánh tay → trường khoảng cách → vỏ da có ô cửa ở bắp tay
import openvdb
B = .0046; a, b = T.hop([o]); lo, hi = tuple(a - Vector((.04,) * 3)), tuple(b + Vector((.04,) * 3)); X, Y, Z = T.o_luoi(lo, hi, B); me = o.data; me.calc_loop_triangles(); P = np.array([v.co[:] for v in me.vertices], np.float32) - np.array(lo, np.float32); tri = np.array([t.vertices[:] for t in me.loop_triangles], np.uint32); g = openvdb.FloatGrid.createLevelSetFromPolygons(P, triangles=tri, transform=openvdb.createLinearTransform(B), halfWidth=6.0); F = np.empty(X.shape, np.float32); g.copyToArray(F); bpy.data.objects.remove(o)
def truc(z):  # tâm và nửa bề rộng của bắp tay ở độ cao z
    k = int((z - lo[2]) / B); I = np.argwhere(F[:, :, k] < 0); q = I.min(0), I.max(0); return [(lo[i] + (q[0][i] + q[1][i]) / 2 * B, (q[1][i] - q[0][i]) / 2 * B) for i in (0, 1)]
for z in (.52, .58, .64, .70, .76): print('KQ trục', z, [[round(float(v), 3) for v in t] for t in truc(z)])
TR = {z: truc(z) for z in (.56, .62, .68, .74, .79)}; tam = lambda z: (np.interp(z, list(TR), [t[0][0] for t in TR.values()]), np.interp(z, list(TR), [t[1][0] for t in TR.values()]), np.interp(z, list(TR), [t[0][1] for t in TR.values()]))
zs = [.56, .62, .68, .74, .785]; cua = T.bau_sdf([(float(tam(z)[0]), 0, z, float(tam(z)[2]) * k) for z, k in zip(zs, (.42, .70, .78, .72, .40))], .04, X, Y * 0, Z); vo = np.maximum(F, -(F + .0125)); vo = np.maximum(vo, -np.maximum(cua, Y - np.interp(Z, list(TR), [t[1][0] for t in TR.values()]).astype(np.float32)))
da = T.ten_mot(T.tu_sdf(vo, lo, B, 'tay_da', tam=19000), 'tay_da')
cx, cy, _ = tam(.67); W = float(tam(.67)[2]); BC = [(float(tam(.82)[0]) - .004, float(cy) - .004, .815, .012), (float(tam(.77)[0]) - .012, float(cy) - .010, .765, W * .42), (float(tam(.70)[0]) - W * .22, float(cy) - .016, .695, W * .62), (float(tam(.64)[0]) - W * .20, float(cy) - .016, .635, W * .62), (float(tam(.58)[0]) - W * .10, float(cy) - .010, .570, W * .40), (E.x - .016, float(cy) - .004, .505, .013), (E.x - .055, float(cy), .462, .010)]
F2 = T.bau_sdf(BC, .02, X, Y, Z) + .0035 * np.sin((X + Y * .7) * 260); F2 = np.maximum(F2, F + .0135); cobap = T.ten_mot(T.tu_sdf(F2, lo, B, 'tay_co', tam=7000), 'tay_co')
xg = T.ten_mot(T.ong('tay_xuong', [(float(tam(z)[0]) + W * (.44 if z < .75 else .24), float(cy) + .012, z, r_) for z, r_ in ((.80, .0150), (.76, .0145), (.68, .0130), (.60, .0140), (.53, .020))], .014, canh=18), 'tay_xuong')
bv = BVHTree.FromObject(da, bpy.context.evaluated_depsgraph_get()); ngon = min(da.data.vertices, key=lambda v: v.co.x).co.copy(); print('KQ ngón', [round(q, 3) for q in ngon])
def tren(x, z, ra=.007): h = bv.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0))); return (x, (h[0].y if h[0] else -.05) - ra, z)
# cây có gai: khối tròn có múi, gai dài chạm đầu ngón tay
GX, GZ, R = ngon.x - .015, ngon.z - .165, .098; GY = float(ngon.y); L = []; bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=36, radius=1); q = bpy.context.object
for v in q.data.vertices: g_ = math.atan2(v.co.y, v.co.x); k = 1 - .085 * (1 - abs(math.cos(g_ * 6))) ** .8 * math.hypot(v.co.x, v.co.y); v.co = (GX + v.co.x * R * k, GY + v.co.y * R * k, GZ + v.co.z * R * 1.18 * k)
L.append(q); GAI = []
for i in range(12):
    g_ = math.pi * i / 6
    for t in (-.5, -.18, .14, .46, .78, 1.1):
        n = Vector((math.cos(g_) * math.cos(t), math.sin(g_) * math.cos(t), math.sin(t) * 1.1)); goc_ = Vector((GX, GY, GZ)) + Vector((n.x * R, n.y * R, n.z * R * 1.05)) * .97
        for d_ in ((0, 0), (.5, .3), (-.5, .3)): h_ = (n + Vector((-n.y * d_[0], n.x * d_[0], d_[1]))).normalized(); GAI.append((goc_, goc_ + h_ * .030, .0016))
GAI.append((Vector((GX + .012, GY, GZ + R * 1.10)), Vector((ngon.x + .008, GY, ngon.z - .004)), .0030)); L.append(T.soi_tru(GAI, '_g')); T.ten_mot(L, 'gai')
# lát cắt ngang tuỷ sống: chất trắng ngoài, chất xám hình cánh bướm; phía lưng ở trên
CX, CZ = .575, .50; A1, A2 = .235, .190; B2 = .0052; l2, h2 = (CX - .27, -.034, CZ - .23), (CX + .27, .135, CZ + .23); X, Y, Z = T.o_luoi(l2, h2, B2); u, w = X - CX, Z - CZ; q = (np.sqrt((u / A1) ** 2 + (w / A2) ** 2) - 1) * A2; q = np.maximum(q, -(np.sqrt(u ** 2 + np.minimum(w + .075, 0) ** 2) - .0085)); q = np.maximum(q, -(np.sqrt(u ** 2 + np.maximum(w - .150, 0) ** 2 + np.minimum(w - .150, 0) ** 2) - .010))
au = np.abs(u); xam = np.full(X.shape, 9., np.float32)
for P_ in ([(0, 0, .004, .020), (.055, 0, .004, .028)], [(.055, 0, .0, .034), (.082, 0, .055, .024), (.112, 0, .112, .015), (.122, 0, .140, .020)], [(.055, 0, .0, .034), (.082, 0, -.052, .046), (.092, 0, -.080, .042)]): xam = T.noi_muot(xam, T.bau_sdf(P_, .02, au, Y * 0, w), .018)
xam = xam + .002 * np.sin(u * 90 + w * 60); trang = np.maximum(np.maximum(q, -(xam - .002)), np.maximum(-.006 - Y, Y - .115)); T.ten_mot(T.tu_sdf(trang, l2, B2, 'tuy_trang', tam=9000), 'tuy_trang'); T.ten_mot(T.tu_sdf(np.maximum(np.maximum(xam, q + .012), np.maximum(-.012 - Y, Y - .110)), l2, B2, 'tuy_xam', tam=6000), 'tuy_xam')
yT = -.024; DS, VS = (CX - .108, CZ + .100), (CX - .092, CZ - .070)
# dây cảm giác: từ đầu ngón tay, dọc cẳng tay, bắp tay, qua hạch gai, vào sừng sau
va = lambda t, d=0.: (ngon.x + (E.x - .012 - ngon.x) * t, ngon.z + (E.z + .010 - ngon.z) * t + d); CG = [tren(ngon.x + .010, ngon.z + .002)] + [tren(*va(t, .012 * math.sin(math.pi * t))) for t in (.10, .22, .36, .50, .64, .78, .90)] + [tren(E.x + .030, .505), tren(E.x + .038, .56), tren(E.x + .036, .62), tren(E.x + .038, .68), tren(E.x + .046, .735)]
for i in range(1, len(CG) - 1): CG[i] = (CG[i][0], min(CG[i][1], (CG[i - 1][1] + CG[i + 1][1]) / 2), CG[i][2])
CG += [(.170, -.060, .775), (.235, -.050, .780), (.300, -.040, .750), (.352, -.034, .705), (.400, -.030, .655), (.440, yT, .620), (DS[0], yT, DS[1])]; day = [T.ong('_c', [(*p_, .0085) for p_ in CG], .0085, canh=12, mau_=5)]
for dx, dz in ((-.018, .022), (.004, .026), (.022, .008)): day.append(T.ong('_c', [(*CG[1], .0050), tren(CG[0][0] + dx, CG[0][2] + dz * .4)], .0035, canh=8, mau_=3))
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=.0145, location=CG[-1]); day.append(bpy.context.object); day = T.ten_mot(day, 'day_cg')
bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=22, radius=1); h = bpy.context.object; h.data.transform(Matrix.Translation((.352, -.030, .705)) @ Matrix.Rotation(math.radians(46), 4, 'Y') @ Matrix.Diagonal((.050, .028, .030, 1))); T.ten_mot(h, 'hach')
# neuron trung gian, neuron vận động, đường lên não
def sao(c, r_, nh, dai, xuat=0.):
    L = []; bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=r_, location=c); L.append(bpy.context.object)
    for i in range(nh): g_ = 2 * math.pi * i / nh + xuat; L.append(T.ong('_n', [(*c, r_ * .75), (c[0] + math.cos(g_) * dai * .55, c[1], c[2] + math.sin(g_) * dai * .55, r_ * .34), (c[0] + math.cos(g_ + .2) * dai, c[1], c[2] + math.sin(g_ + .2) * dai, r_ * .16)], .004, canh=8, mau_=3))
    return L


TG = (CX - .060, yT - .004, CZ + .022); A = [(DS[0] + .018, yT - .004, DS[1] - .020), (TG[0] + .002, yT - .004, TG[2] + .034), TG]; C = [TG, (TG[0] - .004, yT - .004, TG[2] - .032), (VS[0] + .018, yT - .004, VS[1] + .028)]; bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=.0110, location=C[-1]); T.ten_mot([bpy.context.object, *sao(TG, .0155, 5, .036, .5), T.ong('_t', [(*p_, .0058) for p_ in A], .005, canh=10), T.ong('_t', [(*p_, .0058) for p_ in C], .005, canh=10)], 'nr_tg')
VD = [(VS[0], yT, VS[1]), (.430, yT, .375), (.375, -.030, .352), (.320, -.036, .385), (.285, -.044, .470), (.262, -.052, .580), (.236, -.058, .672), (.196, -.066, .712), (.150, -.072, .700), tren(float(tam(.665)[0]) + .012, .672, .004)]; VD[-1] = (VD[-1][0], float(cy) - .016 - W * .62 - .006, VD[-1][2]); vd = [T.ong('_v', [(*p_, .0085) for p_ in VD], .0085, canh=12, mau_=5), *sao(VD[0], .0190, 6, .040, .2)]
for dx, dz in ((-.016, .030), (-.024, .002), (-.014, -.032)): vd.append(T.ong('_v', [(*VD[-1], .0060), (VD[-1][0] + dx, VD[-1][1] + .002, VD[-1][2] + dz, .0040)], .004, canh=8, mau_=3))
T.ten_mot(vd, 'day_vd')
LEN = [(DS[0] + .016, yT - .006, DS[1] + .010), (CX - .040, yT - .008, CZ + .072), (CX + .060, yT - .008, CZ + .030), (CX + .150, yT - .008, CZ + .060), (CX + .180, yT - .010, CZ + .160), (CX + .180, yT - .010, CZ + .300), (CX + .180, yT - .010, CZ + .400)]; T.ten_mot([T.ong('_l', [(*p_, .0072) for p_ in LEN], .007, canh=12, mau_=5), T.ong('_l', [(*LEN[-1], .0190), (LEN[-1][0], LEN[-1][1], LEN[-1][2] + .042, .0012)], .01, canh=14, mau_=2)], 'day_len')
D = {'cg': [(p_[0], p_[1] - .012, p_[2]) for p_ in CG], 'tg': [(p_[0], p_[1] - .012, p_[2]) for p_ in A + C[1:]], 'vd': [(p_[0], p_[1] - .012, p_[2]) for p_ in VD], 'len': [(p_[0], p_[1] - .010, p_[2]) for p_ in LEN]}
phinh = lambda p_: Vector((p_.x, p_.y, p_.z)) + Vector((p_.x - float(tam(.69)[0]), p_.y - float(cy), 0)) * .22 * math.exp(-((p_.z - .69) / .075) ** 2)
viec = [(da, 'co', co), (day, 'co', lambda p_: co(p_) if p_.x < .14 else p_), (cobap, 'co', lambda p_: co(phinh(p_)))]
ra = T.xuat(V, 'S52 (CC BY 4.0) + cơ, xương, cây gai, tuỷ sống, neuron tự dựng', .9, sau=T.dich_theo(viec)); T.ghi_duong(ra, D)
