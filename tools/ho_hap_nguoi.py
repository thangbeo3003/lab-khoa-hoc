"""Hệ hô hấp người (bài 11-21): khí quản, hai phổi S03; cơ hoành S45; nửa sau lồng ngực S12; cây phế quản, phế nang tự dựng trong phổi trái cắt mở.
Có hình đích "hit" (hít vào): lồng ngực nở, cơ hoành hạ, phổi dãn.   bash tools/chay_blender.sh tools/ho_hap_nguoi.py"""
import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ho_hap_chung as T  # noqa: E402

s = T.dau(); random.seed(7); V = 'he_ho_hap'
ds = T.nap_goc('S03', giu_vl=True); kq = next(o for o in ds if 'part01' in o.name); ph = next(o for o in ds if o is not kq); T.luu_van(V, kq, 'kq_mau'); T.luu_van(V, ph, 'phoi_mau')
T.han(kq, .0003); T.han(ph, .0003); T.xen(kq, ((0, 0, .60), (0, 0, 1)), ((0, 0, .815), (0, 0, 1))); tq = T.ban_sao(kq); T.cat(tq, lambda x, y, z: .60 < z < .815); hg = T.ban_sao(kq); T.cat(hg, lambda x, y, z: z >= .815); T.cat(kq, lambda x, y, z: z <= .60)  # trên thanh quản là họng, không phải khí quản

# nhánh nhỏ và đầu mút của mẫu bên trái (người xem nhìn: bên phải) thay bằng cây phế quản tự dựng
T.xen(kq, ((.132, 0, 0), (1, 0, 0))); T.cat(kq, lambda x, y, z: x < .132); T.dat_vl(kq, 'khi_quan'); T.dat_vl(tq, 'thanh_quan'); T.dat_vl(hg, 'hong')
trai = T.ban_sao(ph); T.cat(ph, lambda x, y, z: x < 0); T.cat(trai, lambda x, y, z: x > 0); T.dat_vl(ph, 'phoi_phai'); T.ke('phổi trái', trai); T.ke('khí quản', kq)
lo, hi = T.hop([trai]); YC = lo.y + (hi.y - lo.y) * .48
# cắt phổi trái: bỏ phần trước, bịt mặt cắt thành mảnh riêng, khoét lõm nhẹ cho cây phế quản nằm vào
bm = bmesh.new(); bm.from_mesh(trai.data); r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, YC, 0), plane_no=(0, -1, 0), clear_outer=True); E = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
vien = {}
for e in E: vien.setdefault(e.verts[0], []).append(e.verts[1]); vien.setdefault(e.verts[1], []).append(e.verts[0])
vong = []; con = set(vien)
while con:
    a = con.pop(); L = [a]
    while True:
        n = next((x for x in vien[L[-1]] if x in con), None)
        if n is None: break
        con.discard(n); L.append(n)
    vong.append([(v.co.x, v.co.z) for v in L])
vong.sort(key=len, reverse=True); DG = np.array(vong[0]); print('KQ vòng mặt cắt', [len(v) for v in vong]); bm.to_mesh(trai.data); bm.free(); T.dat_vl(trai, 'phoi_trai')


def trong(P, x, z):
    c = False
    for (x0, z0), (x1, z1) in zip(P, np.roll(P, -1, 0)):
        if (z0 > z) != (z1 > z) and x < (x1 - x0) * (z - z0) / (z1 - z0) + x0: c = not c
    return c


def cach(P, x, z):
    a = P; b = np.roll(P, -1, 0); d = b - a; q = np.array([x, z]); t = np.clip(((q - a) * d).sum(1) / ((d * d).sum(1) + 1e-12), 0, 1); return float(np.linalg.norm(a + d * t[:, None] - q, axis=1).min())


# mặt cắt: lưới ô mịn trong đường viền, lõm dần vào giữa
B = .0085; X = np.arange(DG[:, 0].min(), DG[:, 0].max(), B); Z = np.arange(DG[:, 1].min(), DG[:, 1].max(), B); bm = bmesh.new(); vs = {}
for i, x in enumerate(X):
    for j, z in enumerate(Z):
        if trong(DG, x, z) and cach(DG, x, z) > B * .55: vs[i, j] = (x, z)
from mathutils.geometry import delaunay_2d_cdt  # noqa: E402
P2 = [Vector(p) for p in DG] + [Vector(p) for p in vs.values()]; n = len(DG); q = delaunay_2d_cdt(P2, [(i, (i + 1) % n) for i in range(n)], [], 1, 1e-6)
V3 = [(p.x, YC + .030 * min(1, cach(DG, p.x, p.y) / .035) ** .7 if cach(DG, p.x, p.y) > 1e-4 else YC, p.y) for p in q[0]]; me = bpy.data.meshes.new('mo'); me.from_pydata(V3, [], [f[::-1] for f in q[2]]); o = bpy.data.objects.new('mo', me); s.collection.objects.link(o); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
if sum(f.normal.y for f in bm.faces) > 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
bm.to_mesh(me); bm.free(); T.dat_vl(o, 'mo_phoi')
# ---------- cây phế quản: mọc dần về các điểm rải trong mặt cắt ----------
YT = YC + .008; GOC = [(.150, None, .43)]; dau = max((v.co for v in kq.data.vertices if .10 < v.co.x < .1325 and v.co.z < .5), key=lambda c: c.x); lat = [v.co for v in kq.data.vertices if v.co.x > dau.x - .012 and v.co.z < .5]; g0 = np.mean([[c.x, c.y, c.z] for c in lat], 0); print('KQ đầu phế quản', g0, 'YC', YC)
dich = []
for _ in range(60000):
    if len(dich) >= 130: break
    x, z = random.uniform(DG[:, 0].min(), DG[:, 0].max()), random.uniform(DG[:, 1].min(), DG[:, 1].max())
    if trong(DG, x, z) and cach(DG, x, z) > .026 and all(math.dist((x, z), d) > .024 for d in dich): dich.append((x, z))
D_ = .012; nut = [(g0[0] - .008, g0[2])]; cha = [-1]; con_ = np.array(dich); vao = (max(g0[0] + .03, DG[:, 0].min() + .05), g0[2] - .02)
while nut[-1][0] < vao[0]: nut.append((nut[-1][0] + D_, nut[-1][1] - D_ * .4)); cha.append(len(nut) - 2)
for _ in range(260):
    if not len(con_): break
    N = np.array(nut); d = np.linalg.norm(con_[:, None] - N[None], axis=2); g = d.argmin(1); them = {}
    for k, i in enumerate(g):
        if d[k, i] < .30: v = con_[k] - N[i]; them.setdefault(i, []).append(v / np.linalg.norm(v))
    for i, vv in them.items():
        h = np.sum(vv, 0); l = np.linalg.norm(h)
        if l < 1e-3: continue
        moi = N[i] + h / l * D_; 
        if min(math.dist(moi, x) for x in nut) > D_ * .8: nut.append(tuple(moi)); cha.append(i)
    N = np.array(nut); con_ = con_[np.linalg.norm(con_[:, None] - N[None], axis=2).min(1) > .014] if len(con_) else con_
conl = {}
for i, c in enumerate(cha): conl.setdefault(c, []).append(i)
nang = [0] * len(nut)
for i in range(len(nut) - 1, -1, -1):
    nang[i] = max(nang[i], 1) if i not in conl else sum(nang[j] for j in conl[i])
ban = lambda i: .0052 + .0205 * (nang[i] / nang[0]) ** .5
pt3 = lambda i: (nut[i][0], g0[1] + (YT - g0[1]) * min(1, max(0, (nut[i][0] - nut[0][0]) / .07)), nut[i][1]); ons = []; mut = []
def di(i, L):  # gom chuỗi không rẽ thành một ống
    while True:
        k = conl.get(i, [])
        if not k: mut.append(i); break
        k = sorted(k, key=lambda j: -nang[j])
        for j in k[1:]: di(j, [i, j])
        i = k[0]; L.append(i)
    if len(L) > 1: ons.append(L)
di(0, [0]); print('KQ nhánh', len(ons), 'mút', len(mut), 'nút', len(nut))
def lam_ong(L):
    P = [pt3(i) for i in L]; R = [ban(L[1]) if k == 0 else ban(i) for k, i in enumerate(L)]; giu = [0, *range(1, len(P) - 1, 2), len(P) - 1]; return T.ong('_n', [(*P[k], R[k]) for k in giu], .01, canh=12 if len(L) > 14 else 8, mau_=2)
cay = [lam_ong(L) for L in ons]; o = T.ten_mot(cay, 'phe_quan'); T.giam(o, 9000)
bi = []
for i in mut:
    p = pt3(i)
    for k in range(4):
        a = k * math.pi / 2 + random.random(); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.0082 * random.uniform(.85, 1.15), location=(p[0] + math.cos(a) * .0085, p[1] - .002, p[2] + math.sin(a) * .0085)); bi.append(bpy.context.object)
T.ten_mot(bi, 'pn_nho')
# ---------- cơ hoành, lồng ngực ----------
ch = T.nap_goc('S45')[0]; ch.shape_key_clear() if ch.data.shape_keys else None; T.han(ch, .0004); KH = .70; ch.data.transform(Matrix.Translation((0, .0, -.318)) @ Matrix.Diagonal((KH, KH * .86, KH * .72, 1))); T.xen(ch, ((0, 0, -.27), (0, 0, 1))); T.cat(ch, lambda x, y, z: z > -.27); T.dat_vl(ch, 'co_hoanh'); T.giam(ch, 5200); T.ke('cơ hoành', ch)
x_ = T.nap_goc('S12')[0]; T.han(x_, .00005); L = T.tach_roi(x_); giu = []
for o in L:
    lo_, hi_ = T.hop([o]); c = (lo_ + hi_) / 2
    if abs(c.x) < .078 and lo_.z > .60 and hi_.z < .84 and max(abs(lo_.x), abs(hi_.x)) < .086: giu.append(o)
    else: bpy.data.objects.remove(o)
su = T.gop(giu, 'suon'); lo_, hi_ = T.hop([su]); T.ke('sườn gốc', su); KS = .36 / max(hi_.x, -lo_.x); ym = (lo_.y + hi_.y) / 2
su.data.transform(Matrix.Translation((0, .04, .30)) @ Matrix.Scale(KS, 4) @ Matrix.Translation((0, -ym, -(lo_.z + hi_.z) / 2))); T.xen(su, ((0, .05, 0), (0, 1, 0))); T.cat(su, lambda x, y, z: y > .05); bm = bmesh.new(); bm.from_mesh(su.data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bm.to_mesh(su.data); bm.free(); T.dat_vl(su, 'suon'); T.giam(su, 9000); T.ke('sườn', su)
T.giam(bpy.data.objects['phoi_phai'], 7000); T.giam(trai, 5000); T.giam(kq, 5500); T.giam(hg, 2500); T.giam(tq, 6000); T.giam(bpy.data.objects['mo_phoi'], 5000)


def hinh_dich(k, c):
    """hít vào: bề ngang và bề dày nở, đáy phổi hạ, vòm cơ hoành hạ và phẳng bớt; xương sườn nâng lên, ra ngoài"""
    for o in [x for x in s.objects if x.type == 'MESH']:
        n = len(o.data.vertices); P = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', P); G = P.reshape(-1, 3) / k + np.array(c); x, y, z = G.T; w = np.clip((.62 - z) / .22, 0, 1); w = w * w * (3 - 2 * w); d = np.zeros_like(G)
        if o.name == 'suon': w2 = np.clip((.75 - z) / .3, 0, 1); d[:, 0] = x * .085 * w2; d[:, 2] = .022 * w2; d[:, 1] = -(y - .05) * .05
        elif o.name == 'co_hoanh': d[:, 0] = x * .08; d[:, 2] = -.062 - .16 * np.clip(z + .20, 0, 1)
        else: d[:, 0] = x * .085 * w; d[:, 1] = y * .05 * w; d[:, 2] = -.105 * np.clip((.42 - z) / .42, 0, 1.2) * w
        o.shape_key_add(name='Basis'); kb = o.shape_key_add(name='hit'); kb.data.foreach_set('co', (P.reshape(-1, 3) + d * k).astype(np.float32).ravel()); kb.value = 0


ra = T.xuat(V, 'S03, S12, S45 (CC BY 4.0) + cây phế quản, phế nang, mặt cắt phổi tự dựng', .55, giu_uv=True, sau=hinh_dich)
def len_goc(i):
    L = [i]
    while cha[L[-1]] >= 0: L.append(cha[L[-1]])
    return L[::-1]
xa = sorted(mut, key=lambda i: -math.dist(nut[i], nut[0])); chon = []
for i in xa:
    if all(math.dist(nut[i], nut[j]) > .10 for j in chon): chon.append(i)
    if len(chon) == 7: break
T.ghi_duong(ra, {'n%d' % k: [pt3(j) for j in (lambda L: [*L[::3], L[-1]] if (len(L) - 1) % 3 else L[::3])(len_goc(i))] for k, i in enumerate(chon)})
