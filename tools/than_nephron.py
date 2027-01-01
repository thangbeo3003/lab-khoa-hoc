"""Nephron (bài 11-26), dựng hoàn toàn bằng tập lệnh: hình minh hoạ, ống uốn được giản lược.
Nang Bowman, ống thận, ống góp = trường khoảng cách, bổ đôi theo mặt phẳng y = 0 để thấy lòng ống. Mạch = ống kín. Các đường tâm ghi ra duong.json: web lấy đúng đường này cho hạt chảy.
bash tools/chay_blender.sh tools/than_nephron.py"""
import json
import math
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
import openvdb
from mathutils import Vector, noise

sys.path.insert(0, str(Path(__file__).resolve().parent))
import than_chung as T  # noqa: E402

CAU = (.24, 0, .74); R_NANG, DAY, R_ONG, R_GOP = .143, .015, .042, .050; BUOC = .0068
ONG = [(.355, 0, .74), (.42, 0, .775), (.45, 0, .86), (.51, 0, .905), (.568, 0, .86), (.555, 0, .76), (.47, 0, .69), (.415, 0, .60), (.41, 0, .45), (.41, 0, .20), (.43, 0, .105), (.485, 0, .07), (.54, 0, .105), (.56, 0, .20), (.56, 0, .45), (.60, 0, .57), (.69, 0, .635), (.685, 0, .75), (.71, 0, .85), (.765, 0, .865), (.79, 0, .79), (.82, 0, .69), (.88, 0, .655), (.94, 0, .645)]
GOP = [(.94, 0, .90), (.94, 0, .645), (.94, 0, .30), (.94, 0, 0)]
DEN = [(-.02, 0, .665), (.05, 0, .675), (.11, 0, .70), (.165, 0, .725)]
DI = [(.185, 0, .785), (.150, 0, .85), (.155, 0, .92), (.215, 0, .975), (.33, 0, .985), (.43, 0, .985)]
MAO = [[(.43, 0, .985), (.52, 0, .985), (.615, 0, .945), (.638, 0, .85), (.625, .02, .76), (.575, .075, .68), (.505, .06, .61), (.485, .0, .53), (.485, 0, .36), (.485, .01, .19), (.485, .075, .09), (.50, .04, .01), (.56, 0, .005), (.615, 0, .06), (.628, 0, .20), (.628, 0, .44), (.68, 0, .545), (.77, 0, .585), (.835, .055, .635), (.862, .06, .72), (.862, 0, .81), (.866, 0, .91), (.90, 0, .975), (.96, 0, .985), (1.04, 0, .985)],
       [(.43, 0, .985), (.405, .02, .94), (.375, .075, .82), (.365, .06, .70), (.342, 0, .58), (.340, 0, .40), (.340, 0, .16), (.375, 0, .04), (.44, 0, -.005), (.50, .04, .01)],
       [(.615, 0, .06), (.68, 0, .012), (.78, 0, .010), (.850, 0, .06), (.866, 0, .20), (.866, 0, .42), (.860, .02, .56), (.835, .055, .635)]]


def cong(P, n=10):
    """đường cong mượt đi qua các điểm (Catmull–Rom)"""
    P = [np.array(p, float) for p in P]; Q = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; ra = []
    for a, b, c, d in zip(Q, Q[1:], Q[2:], Q[3:]):
        for i in range(n):
            t = i / n; ra.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(ra + [P[-1]])


def bau(P, r, X, Y, Z):
    d = np.full(X.shape, 9., np.float32)
    for a, b in zip(P, P[1:]):
        v = b - a; L = v @ v; t = np.clip(((X - a[0]) * v[0] + (Y - a[1]) * v[1] + (Z - a[2]) * v[2]) / L, 0, 1); d = np.minimum(d, np.sqrt((X - a[0] - v[0] * t) ** 2 + (Y - a[1] - v[1] * t) ** 2 + (Z - a[2] - v[2] * t) ** 2))
    return d - r


def muot(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)


def cau(r, X, Y, Z): return np.sqrt((X - CAU[0]) ** 2 + (Y - CAU[1]) ** 2 + (Z - CAU[2]) ** 2) - r


def mot(ds, id_):
    o = T.gop(ds, id_); o.data.materials.clear(); o.data.materials.append(T.vat_lieu(id_)); return o


co, cg, cd, ci = cong(ONG, 5), cong(GOP, 2), cong(DEN), cong(DI); lo = np.array([.05, -.16, -.03]); hi = np.array([1.03, .17, .97]); X, Y, Z = np.meshgrid(*[np.arange(lo[i], hi[i], BUOC, dtype=np.float32) for i in range(3)], indexing='ij')
G = np.maximum(muot(muot(cau(R_NANG, X, Y, Z), bau(co, R_ONG, X, Y, Z), .02), bau(cg, R_GOP, X, Y, Z), .012), -Z)
H = muot(muot(cau(R_NANG - DAY, X, Y, Z), bau(co, R_ONG - DAY, X, Y, Z), .012), bau(cg, R_GOP - DAY, X, Y, Z), .008); H = np.minimum(H, bau(np.array([(.94, 0, .02), (.94, 0, -.3)]), R_GOP - DAY, X, Y, Z))
H = np.minimum(H, np.minimum(bau(cd[-14:], .030, X, Y, Z), bau(ci[:14], .026, X, Y, Z)))  # hai lỗ ở cực mạch cho tiểu động mạch đi qua thành nang
g = openvdb.FloatGrid(1.0); g.copyFromArray(np.clip(np.maximum(G, -H), -.03, .03).astype(np.float32)); g.transform = openvdb.createLinearTransform(BUOC); v, tri, quad = g.convertToPolygons(0., 0.); v = v + lo
s = T.dau(); me = bpy.data.meshes.new('o'); me.from_pydata(v.tolist(), [], quad.tolist() + tri.tolist()); me.update(); o = bpy.data.objects.new('o', me); s.collection.objects.link(o)
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.smooth_vert(bm, verts=bm.verts[:], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, -.004, 0), plane_no=(0, -1, 0), clear_outer=True); bmesh.ops.triangle_fill(bm, edges=[e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)], use_beauty=True, use_dissolve=False, normal=(0, -1, 0))
X1, X2 = .376, .888  # chỗ nang nối ống thận, ống thận nối ống góp: xẻ bằng mặt phẳng trước khi tách, tách theo ô lưới thì mép rách răng cưa
for x_, z0, z1 in ((X1, .60, .88), (X2, -1, 2)):
    fs = [f for f in bm.faces if z0 < f.calc_center_median().z < z1 and abs(f.calc_center_median().x - x_) < .03]; bmesh.ops.bisect_plane(bm, geom=list({v for f in fs for v in f.verts}) + list({e for f in fs for e in f.edges}) + fs, plane_co=(x_, 0, 0), plane_no=(1, 0, 0))
bm.to_mesh(me); bm.free(); me.update()
c = np.array([p.center[:] for p in me.polygons]); D = np.stack([cau(R_NANG, *c.T), bau(co, R_ONG, *c.T), bau(cg, R_GOP, *c.T)]); T.tach_theo_nhan(o, ['nang_bowman' if x < X1 and d < .03 else 'ong_gop' if x > X2 else 'ong_than' for x, d in zip(c[:, 0], D[0])])
for i, n in (('nang_bowman', 7000), ('ong_than', 15500), ('ong_gop', 5500)): T.giam(bpy.data.objects[i], n)
T.ong('dm_den', [(*p, .026) for p in DEN], .026, canh=18, mau_=8); T.ong('dm_di', [(*p, .020) for p in DI], .02, canh=16, mau_=8)
# lá trong của nang Bowman: vỏ mỏng ôm sát búi mạch, mở phía trước cùng mặt cắt; mặt lồi lõm theo từng búi. Giữa hai lá là khoang nang, nơi dịch lọc rơi vào
CUC = Vector((-.62, 0, .12)).normalized()  # hướng cực mạch: hai tiểu động mạch đi vào ở phía này
R_BUI = .096


def la_trong(r0, day, vong=26, mui=64):
    vs, fs = [], []; gon = lambda d: 1 + .030 * noise.noise(d * 5.2) + .016 * noise.noise(d * 12)
    for lop in (0, 1):
        for i in range(vong + 1):
            a = math.pi / 2 * i / vong
            for j in range(mui): b = 2 * math.pi * j / mui; d = Vector((math.cos(a) * math.cos(b), math.sin(a), math.cos(a) * math.sin(b))); g_ = d.angle(CUC); d = (CUC * math.cos(.42) + (d - CUC * d.dot(CUC)).normalized() * math.sin(.42)) if abs(g_ - .42) < .055 else d; q = (r0 * gon(d) + day * lop) * d; vs.append((CAU[0] + q.x, -.004 + q.y, CAU[2] + q.z))
    n = (vong + 1) * mui; ho = lambda i, j: Vector((math.cos(math.pi / 2 * i / vong) * math.cos(2 * math.pi * j / mui), math.sin(math.pi / 2 * i / vong), math.cos(math.pi / 2 * i / vong) * math.sin(2 * math.pi * j / mui))).angle(CUC) < .42
    for i in range(vong):
        for j in range(mui):
            k = (j + 1) % mui; f = (i * mui + j, i * mui + k, (i + 1) * mui + k, (i + 1) * mui + j)
            if ho(i + .5, j + .5): continue  # chừa cửa cho hai tiểu động mạch
            fs += [f[::-1], tuple(x + n for x in f)]
            if i == 0: fs.append((j, k, k + n, j + n))
            for di, dj, c in ((0, -1, (f[0], f[3])), (0, 1, (f[2], f[1])), (1, 0, (f[3], f[2]))):
                if i + di < vong and ho(i + di + .5, j + dj + .5): fs.append((c[0], c[1], c[1] + n, c[0] + n))
    g_ = bpy.data.meshes.new('_la'); g_.from_pydata(vs, [], fs); g_.update(); x = bpy.data.objects.new('_la', g_); s.collection.objects.link(x); bm = bmesh.new(); bm.from_mesh(g_); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(g_); bm.free(); return x


mot([bpy.data.objects['nang_bowman'], la_trong(.1035, .0085)], 'nang_bowman')


def bui():
    """búi mao mạch thật: từ cực mạch toả ra nhiều quai; mỗi quai đi ra sát mặt búi, uốn xoắn quanh hướng của nó rồi quay về cực"""
    ds = []; goc = Vector(CAU) + CUC * (R_BUI * .74); so = 17
    for i in range(so):
        z = 1 - 2 * (i + .5) / so; b = i * 2.39996; d = Vector((math.sqrt(1 - z * z) * math.cos(b), math.sqrt(1 - z * z) * math.sin(b), z))
        if d.angle(CUC) < .55: continue
        u = d.cross(Vector((.31, .52, .79))).normalized(); w = d.cross(u); P = []; vong = 2.2 + .5 * (i % 3); pha = i * 1.7
        for t in [k / 30 for k in range(31)]:
            xa = math.sin(math.pi * t) ** .55; q = goc.lerp(Vector(CAU) + d * R_BUI * .66, min(1, xa * 1.04)); a = 2 * math.pi * vong * t + pha; r_ = R_BUI * (.30 + .10 * math.sin(3 * a + i)) * xa ** 1.3
            q = q + u * (r_ * math.cos(a)) + w * (r_ * math.sin(a)) + d * (R_BUI * .20 * math.sin(2 * math.pi * 3.1 * t + i) * xa); v_ = q - Vector(CAU); q = Vector(CAU) + v_ * min(1, R_BUI / max(1e-6, v_.length)); P.append((*q, .0088 + .0014 * math.sin(5 * t * math.pi + i)))
        ds.append(T.ong('_b%d' % i, P, .009, canh=8, mau_=3))
    return ds


mot([*bui(), T.ong('_n1', [(.145, 0, .716, .022), (.165, 0, .725, .0225), (.19, -.01, .735, .019), (.205, -.01, .745, .013)], .02, canh=12), T.ong('_n2', [(.183, 0, .790, .0165), (.187, 0, .782, .0172), (.205, -.01, .765, .016), (.212, -.01, .757, .012)], .02, canh=12)], 'quan_cau')
mot([T.ong('_m%d' % i, [(*p, .0165) for p in P], .0165, canh=12, mau_=5) for i, P in enumerate(MAO)], 'mao_mach')
for i, n in (('mao_mach', 9000), ('quan_cau', 19000)): T.giam(bpy.data.objects[i], n)
ra = T.xuat('nephron', 'Dựng bằng tập lệnh tools/than_nephron.py · hình minh hoạ, ống uốn được giản lược', .0001, bien=(0.9402941894187805, (0.5082514882087708, 0.018465504050254822, -0.0227724127471447))); b = json.loads((ra / 'vat_mau.json').read_text())['bien']


def doi(P): return [[round((p[0] - b['c'][0]) * b['k'], 4), round((p[2] - b['c'][2]) * b['k'], 4), round(-(p[1] - b['c'][1]) * b['k'], 4)] for p in P]  # toạ độ của web: x, cao, ra trước


(ra / 'duong.json').write_text(json.dumps(dict(den=doi(cong(DEN, 3)), di=doi(cong(DI, 3)), mao0=doi(cong(MAO[0], 3)), mao1=doi(cong(MAO[1], 3)), mao2=doi(cong(MAO[2], 3)), ong=doi(cong(ONG, 3)), gop=doi(cong(GOP[1:], 3)), cau=doi([CAU])[0], k=b['k']))); print('KQ đường tâm đã ghi')
