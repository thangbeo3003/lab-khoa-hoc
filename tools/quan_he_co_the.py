"""Thân người mở khoang ngực bụng (bài 11-50): vỏ S51 (quét mô hình giải phẫu), phổi và khí quản S03, tim S02, gan, dạ dày, ruột (tệp dựng của bài 11-20), thận S04; mạch máu và cơ đùi tự dựng.
Thận dời sang hai bên cho dễ thấy. Hình đích: "hit" (phổi nở), "dap" (tim co).   bash tools/chay_blender.sh tools/quan_he_co_the.py"""
import math
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import quan_he_chung as T  # noqa: E402

V = 'co_the'; s = T.dau(); M = Matrix


def vai(o):  # mẫu quét rỗ lỗ ở vai và hông: vuốt mịn riêng mặt da ngoài, giữ khoang ngực bụng
    b = bmesh.new(); b.from_mesh(o.data); L = [v for v in b.verts if (abs(v.co.x) > .150 or v.co.z < .13 or v.co.y > .02) and not v.is_boundary]
    for _ in range(45): bmesh.ops.smooth_vert(b, verts=L, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    b.to_mesh(o.data); b.free()


# ---------- vỏ thân: xoay cho khoang bụng nhìn thẳng ra trước, bỏ phần dưới háng ----------
da = T.nap_goc('S51', giu_vl=True)[0]; T.luu_van(V, da, 'da_mau'); T.han(da, .0002); da.data.transform(M.Rotation(math.radians(-14), 4, 'Z')); CO = .694  # cổ và khí quản cắt cùng một mặt phẳng, dưới sụn thanh quản: mép gọn
T.xen(da, ((0, 0, .118), (0, 0, 1)), ((0, 0, CO), (0, 0, 1))); T.cat(da, lambda x, y, z: .118 < z < CO); vai(da); T.dat_vl(da, 'da'); lo, hi = T.hop([da]); T.ke('da', da)
from mathutils.bvhtree import BVHTree  # noqa: E402
da.data.calc_loop_triangles(); bvh = BVHTree.FromPolygons([v.co for v in da.data.vertices], [p.vertices for p in da.data.polygons])
sau = lambda x, z: (lambda h: h.y if h else 9)(bvh.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))[0])
for z in (.6, .5, .4, .3, .2, .12): print('KQ khoang z', z, [round(sau(x / 100, z) * 1000) for x in range(-18, 19, 3)])


def day(o, k, tam, xoay=None, den=None):
    """đặt hộp của lưới o: phóng k, tâm hộp về điểm den"""
    lo_, hi_ = T.hop([o]); c = tam or (lo_ + hi_) / 2; o.data.transform(M.Translation(Vector(den)) @ (xoay or M.Identity(4)) @ M.Scale(k, 4) @ M.Translation(-Vector(c))); return o


# ---------- phổi, khí quản ----------
ds = T.nap_goc('S03', giu_vl=True); kq = next(o for o in ds if 'part01' in o.name); ph = next(o for o in ds if o is not kq); T.luu_van(V, kq, 'kq_mau'); T.luu_van(V, ph, 'phoi_mau')
for o in (kq, ph): T.han(o, .0003)
lo_, hi_ = T.hop([ph]); print('KQ phổi gốc', lo_, hi_, T.hop([kq])); KP = .262 / (hi_.x - lo_.x); TP = (lo_ + hi_) / 2; DP = Vector((.004, -.062, .545))
for o in (kq, ph): day(o, KP, TP, None, DP)
T.dat_vl(ph, 'phoi'); T.dat_vl(kq, 'khi_quan'); T.ke('khí quản đủ', kq); T.xen(kq, ((0, 0, CO + .006), (0, 0, 1))); T.cat(kq, lambda x, y, z: z < CO + .006); q_ = np.array([p.co[:] for p in kq.data.vertices]); q_ = q_[(q_[:, 2] > .63) & (q_[:, 2] < .67)]; xc = float(np.median(q_[:, 0])); rk = float(np.percentile(np.abs(q_[:, 0] - xc), 90)) * 1.12; print('KQ tim ong', xc, rk); T.cat(kq, lambda x, y, z: z < .642 or abs(x - xc) < rk)  # bỏ mảnh tuyến giáp dính bên ống
b = bmesh.new(); b.from_mesh(ph.data); L_ = [v for v in b.verts if -.075 < v.co.x < -.005 and .50 < v.co.z < .60]
for _ in range(40): bmesh.ops.smooth_vert(b, verts=L_, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
b.to_mesh(ph.data); b.free()  # khe thuỳ phổi của mẫu có bậc vuông; T.ke('phổi', ph); T.ke('khí quản', kq)
# ---------- tim ----------
ti = T.nap_goc('S02', giu_vl=True); ti = T.gop(ti, 'tim') if len(ti) > 1 else ti[0]; T.luu_van(V, ti, 'tim_mau'); T.han(ti, .0003); day(ti, .172, None, None, (.014, -.100, .525)); lo_, hi_ = T.hop([ti]); T.cat(ti, lambda x, y, z: not ((x - lo_.x) / (hi_.x - lo_.x) < .35 and (z - lo_.z) / (hi_.z - lo_.z) > .80)); T.dat_vl(ti, 'tim'); T.ke('tim', ti)
# ---------- gan, dạ dày, ruột ----------
with bpy.data.libraries.load(T.TH + '/he_tieu_hoa/he_tieu_hoa.blend') as (vao, r): r.objects = [n for n in vao.objects if n in ('gan', 'da_day', 'ruot_non', 'ruot_gia')]
O = {o.name.split('.')[0]: o for o in r.objects}
for o in O.values(): s.collection.objects.link(o)
for o in O.values(): day(o, .47, Vector((.0, -.02, .38)), None, (.002, -.082, .317))  # một phép đặt chung: dạ dày vẫn liền ruột non
dd = O['da_day']; uv = dd.data.uv_layers.active.data; gan_ = min(dd.data.loops, key=lambda l: (dd.data.vertices[l.vertex_index].co - Vector((.026, -.084, .404))).length); mau_ = uv[gan_.index].uv.copy(); goc_ = dd.data.vertices[gan_.vertex_index].co.copy(); print('KQ tâm vị', goc_)
tq = T.ong('_tq', [(goc_.x + .008, goc_.y, goc_.z - .006, .0080), (goc_.x - .004, goc_.y + .004, goc_.z + .012, .0075), (.010, -.052, .47, .0070), (.004, -.040, .56, .0070)], .007, canh=14, mau_=6)  # đoạn thực quản nối vào dạ dày, che mép hở của mẫu
while tq.data.uv_layers: tq.data.uv_layers.remove(tq.data.uv_layers[0])
lop = tq.data.uv_layers.new(name=dd.data.uv_layers.active.name)
for q in lop.data: q.uv = mau_
O['da_day'] = T.gop([dd, tq], 'da_day')
for i, o in O.items(): T.dat_vl(o, i); T.ke(i, o)
# ---------- thận ----------
th = [x for o in T.nap_goc('S04') for x in T.tach_roi(o)]; th = sorted(th, key=lambda x: -len(x.data.polygons)); giu = th[:2]
for x in th[2:]: bpy.data.objects.remove(x)
for x in giu: lo_, hi_ = T.hop([x]); d = 1 if lo_.x + hi_.x > 0 else -1; day(x, .118, None, None, (.113 * d + .002, -.084, .322))
than = T.ten_mot(giu, 'than'); T.han(than, .0002); T.ke('thận', than)
# ---------- cơ đùi: bó cơ hình thoi, hai chân ----------
B = .0042; lo2, hi2 = (-.19, -.16, -.29), (.19, .12, .15); X, Y, Z = T.o_luoi(lo2, hi2, B); F = np.full(X.shape, 9., np.float32); CD = []
def bo(P, r):  # một bó cơ: phình giữa, thon hai đầu
    n = 9; P = [np.array(p, float) for p in P]; q = []
    for i in range(n): t = i / (n - 1); a = P[0] * (1 - t) ** 2 + P[1] * 2 * t * (1 - t) + P[2] * t * t; q.append((*a, r * (.30 + .70 * math.sin(math.pi * min(1, max(0, t * .92 + .04))) ** .8)))
    return q
for d in (1, -1):
    g = np.full(X.shape, 9., np.float32); c = .088
    for P, r in (([(c * d, -.070, .150), ((c + .002) * d, -.128, 0), (c * d, -.082, -.27)], .031), ([((c + .046) * d, -.045, .120), ((c + .070) * d, -.085, -.03), ((c + .022) * d, -.070, -.26)], .034), ([((c - .030) * d, -.050, .060), ((c - .052) * d, -.095, -.09), ((c - .020) * d, -.072, -.275)], .030), ([((c - .036) * d, -.030, .110), ((c - .062) * d, -.050, .02), ((c - .026) * d, -.030, -.20)], .034), ([(c * d, .010, .120), (c * d, .040, -.05), (c * d, .0, -.26)], .062)):
        g = T.noi_muot(g, T.bau_sdf(bo(P, r), r, X, Y, Z), .0045)
    F = np.minimum(F, g)
F = F + .0011 * np.sin(np.arctan2(Y + .03, np.abs(X) - .088) * 34 + Z * 9)  # rãnh thớ cơ mảnh dọc bó
F = np.maximum.reduce([F, -.215 - Z, Z - .134, .012 - np.abs(X)]); co = T.ten_mot(T.tu_sdf(F, lo2, B, 'co_dui', lam=1, tam=8200), 'co_dui'); T.ke('cơ', co)
bc = BVHTree.FromPolygons([v.co for v in co.data.vertices], [p.vertices for p in co.data.polygons]); mat = lambda x, z, k=.004: (lambda h: (h.y if h else -.09) - k)(bc.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))[0])
# ---------- mạch máu: đỏ = giàu O₂, xanh = nghèo O₂ ----------
R = {}; YS = -.052
def dui(x0, d, lech):  # nhánh xuống đùi, bò trên mặt cơ
    xs = [(.050, .098), (.074, .040), (.086, -.03), (.090, -.10), (.088, -.15)]; return [((x + lech) * d, min(mat((x + lech) * d, z), -.100 if z > .09 else 9), z) for x, z in xs] + [((.084 + lech) * d, mat((.084 + lech) * d, -.17) + .020, -.178)]  # đầu mạch lặn vào cơ, không cụt phẳng
AO = [(.034, -.075, .585), (.040, -.045, .570), (.030, -.036, .50), (.020, -.040, .42), (.016, YS, .34), (.014, YS, .26), (.012, YS, .17), (.010, -.060, .130)]
CV = [(-.030, -.078, .575), (-.036, -.050, .555), (-.030, -.036, .50), (-.022, -.040, .42), (-.018, YS, .34), (-.016, YS, .26), (-.014, YS, .17), (-.012, -.060, .130)]
R['chu'] = AO; R['tinh'] = CV
for t, d in (('p', 1), ('t', -1)): R['dui_do_' + t] = [AO[-1], *dui(.012, d, 0)]; R['dui_xanh_' + t] = [CV[-1], *dui(-.012, d, .016)]; R['than_do_' + t] = [(.015, YS, .302), (.05 * d, -.050, .300), (.098 * d, -.080, .330)]; R['than_xanh_' + t] = [(-.017, YS, .284), (.05 * d, -.052, .280), (.098 * d, -.082, .314)]
# hai mạch của ruột đi sau ruột già, lặn vào giữa ruột non
R['ruot_do'] = [(.014, YS, .275), (.020, -.064, .262), (.026, -.082, .245), (.022, -.094, .220)]; R['gan_xanh'] = [(-.020, -.094, .222), (-.030, -.076, .258), (-.036, -.064, .310), (-.036, -.070, .412)]; R['gan_ra'] = [(-.036, -.098, .395), (-.032, -.070, .440), (-.031, -.045, .47)]
R['phoi_do_p'] = [(.080, -.100, .560), (.066, -.118, .560), (.034, -.095, .556)]; R['phoi_do_t'] = [(-.078, -.100, .560), (-.060, -.112, .556), (-.022, -.080, .550)]; R['phoi_xanh_p'] = [(.040, -.105, .580), (.066, -.120, .585), (.080, -.100, .585)]; R['phoi_xanh_t'] = [(-.004, -.080, .582), (-.050, -.110, .585), (-.078, -.100, .585)]
to = lambda k: .0098 if k in ('chu', 'tinh') else .0062 if 'dui' in k else .0050
on = {'do': [], 'xanh': []}
for k, P in R.items(): on['do' if k == 'chu' or '_do' in k else 'xanh'].append(T.ong('_m', [(*p, to(k) * (1 if i < len(P) - 2 or 'dui' not in k else .7)) for i, p in enumerate(P)], .006, canh=12, mau_=5))
T.giam(T.ten_mot(on['do'], 'mau_giau'), 4200); T.giam(T.ten_mot(on['xanh'], 'mau_ngheo'), 4200)
for i, n in (('da', 15500), ('phoi', 6500), ('khi_quan', 2200), ('tim', 6500), ('gan', 2200), ('da_day', 1700), ('ruot_non', 4600), ('ruot_gia', 4200), ('than', 2600)): T.giam(bpy.data.objects[i], n)


def hinh_dich(k, c):
    for id_, ten in (('phoi', 'hit'), ('tim', 'dap')):
        o = bpy.data.objects[id_]; n = len(o.data.vertices); P = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', P); P = P.reshape(-1, 3); G = P / k + np.array(c); lo_, hi_ = G.min(0), G.max(0); q = (G - lo_) / (hi_ - lo_)
        if id_ == 'phoi': t = np.array([DP.x, DP.y, hi_[2]]); w = 1 - q[:, 2]; d = np.stack([(G[:, 0] - t[0]) * .11 * w, -.012 * w * (1 - q[:, 1]), -.026 * w], 1)
        else: t = np.array([.014, -.100, hi_[2] - .05]); w = np.clip(1.25 - 1.5 * q[:, 2], 0, 1)[:, None]; d = -(G - t) * np.array([.17, .15, .10]) * w
        o.shape_key_add(name='Basis'); kb = o.shape_key_add(name=ten); kb.data.foreach_set('co', (P + d * k).astype(np.float32).ravel()); kb.value = 0


ra = T.xuat(V, 'S51, S03, S02, S07, S08, S09, S04 (CC BY 4.0) + mạch máu, cơ đùi tự dựng', 1.1, giu_uv=True, sau=hinh_dich); T.ghi_duong(ra, R)
