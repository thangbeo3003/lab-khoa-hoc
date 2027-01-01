"""Ba kiểu hệ thần kinh (bài 11-05): thuỷ tức (dạng lưới), châu chấu S42 (chuỗi hạch), người S50 nhìn từ sau (dạng ống). Hệ thần kinh vẽ nổi lên trước cho dễ thấy.   bash tools/chay_blender.sh tools/cam_ung_ba_dang.py"""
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

random.seed(9); V = 'ba_dang'; s = T.dau(); D = {}; viec = []; dg = lambda: bpy.context.evaluated_depsgraph_get()
def tren(bv, x, z, ra=.006): h = bv.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0))); return (x, (h[0].y if h[0] else 0) - ra, z) if h[0] else None
def cau(p, r, seg=16): bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=int(seg * .65), radius=r, location=p); return bpy.context.object
def quay(E, d, goc, a):
    E, d = Vector((E[0], 0, E[1])), Vector((d[0], 0, d[1])).normalized()
    def f(p): w = T.em(((p - E).dot(d) + a) / (2 * a)); g = math.radians(goc) * w; x, z = p.x - E.x, p.z - E.z; return Vector((E.x + x * math.cos(g) - z * math.sin(g), p.y, E.z + x * math.sin(g) + z * math.cos(g)))
    return f


# ---------- 1. Thuỷ tức ----------
HX, HZ, HK = -.42, .47, .52; B = .0075; lo, hi = (-.24, -.24, -.02), (.24, .24, .80); X, Y, Z = T.o_luoi(lo, hi, B); go = .006 * np.sin(Z * 42 + X * 13) + .004 * np.sin(X * 47 + Y * 39)
TR = [(0, 0, .055, .085), (.012, 0, .14, .098), (.016, 0, .28, .142), (.006, 0, .44, .165), (0, 0, .58, .150), (0, 0, .655, .115), (0, 0, .715, .058)]; than = T.noi_muot(T.bau_sdf(TR, .1, X, Y, Z), np.maximum(np.sqrt(X ** 2 + Y ** 2) - .125, np.abs(Z - .012) - .022), .03) + go * .5; than = np.maximum(than, -T.bau_sdf([(0, 0, .69, .026), (0, 0, .80, .034)], .03, X, Y, Z)); L = [T.tu_sdf(than, lo, B, 'th', tam=9000)]; TUA = []
for i, (a, dai, cong) in enumerate(((180, .34, .20), (0, .36, .16), (140, .30, .26), (40, .30, .27), (108, .24, .30), (74, .24, .29))):
    r = math.radians(a); P = []
    for k in range(9): t = k / 8; q = .080 + (dai + .015) * t; P.append((math.cos(r) * q + .02 * math.sin(t * 5 + i), math.sin(r) * q * .55 * (1 if i < 4 else -1) * (t > 0), .655 + cong * math.sin(t * 2.2) * .9 - (.13 * t * t if i < 2 else 0), .024 * (1 - .68 * t) + .0025 * math.sin(k * 2.4)))
    TUA.append(P); o = T.ong('_t%d' % i, P, .02, canh=14, mau_=10); L.append(o)
    for v in o.data.vertices: v.co += v.normal * .0022 * max(0, math.sin(v.co.x * 170) * math.sin(v.co.z * 170 + v.co.y * 90))
tt = T.ten_mot(L, 'tt_than'); T.giam(tt, 9000); bv = BVHTree.FromObject(tt, dg()); N, G = {}, []
for j in range(8):  # lưới neuron trên mặt trước thân
    z = .10 + j * .080; w = np.interp(z, [p[2] for p in TR], [p[3] for p in TR]); n = 4 if j in (0, 7) else 5
    for i in range(n):
        x = .010 + (i - (n - 1) / 2 + (.25 if j % 2 else -.25)) * 2 * w * .86 / n + random.uniform(-.008, .008); q = tren(bv, x, z + random.uniform(-.014, .014), .0045)
        if q: N[(j, i)] = q
C = []
for (j, i), p in N.items():
    for k, q in N.items():
        if k > (j, i) and abs(k[0] - j) <= 1 and (Vector(p) - Vector(q)).length < .110: C.append(((j, i), k))
for a, b in C: p, q = Vector(N[a]), Vector(N[b]); m = (p + q) / 2; t_ = tren(bv, m.x, m.z, .0045); G.append(T.ong('_l', [(*p, .0036), (*(t_ or m), .0032), (*q, .0036)], .003, canh=6, mau_=2))
for p in N.values(): G.append(cau(p, .0095, 10))
top = [k for k in N if k[0] == 7]
for i, P in enumerate(TUA):  # dây chạy ra tua, sát mặt trước của tua
    Q = [(p[0], p[1] - p[3] - .003, p[2], .0034) for p in P]; a = min(top, key=lambda k: abs(N[k][0] - P[0][0] * .6)); G.append(T.ong('_l', [(*N[a], .0036), *Q[:-1]], .003, canh=6, mau_=3))
    for q in Q[2:-1:3]: G.append(cau(q[:3], .0072, 8))
luoi = T.ten_mot(G, 'tt_luoi'); T.giam(luoi, 6000); H = Matrix.Translation((HX, 0, HZ)) @ Matrix.Scale(HK, 4); dH = lambda p: (HX + p[0] * HK, p[1] * HK, HZ + p[2] * HK)
def gan_tua(p):  # tua gần nhất: (khoảng cách tới mặt tua, t dọc tua, điểm trên trục tua, gốc tua)
    tot = (9, 0, None, None)
    for P in TUA:
        for i in range(len(P) - 1):
            a, b = Vector(P[i][:3]), Vector(P[i + 1][:3]); u = min(1, max(0, (p - a).dot(b - a) / (b - a).length_squared)); q = a + (b - a) * u; d = (p - q).length - (P[i][3] + (P[i + 1][3] - P[i][3]) * u)
            if d < tot[0]: tot = (d, (i + u) / (len(P) - 1), q, Vector(P[0][:3]))
    return tot
def co_tt(p):  # cả mình co ngắn và phình ra, tua rụt ngắn lại quanh gốc của nó, giữ nguyên bề dày
    q = Vector(((p.x - HX) / HK, p.y / HK, (p.z - HZ) / HK)); than_ = lambda v: Vector((v.x * (1 + .20 * T.em(v.z / .1)), v.y * (1 + .20 * T.em(v.z / .1)), v.z * .62)); r = than_(q); d, t, truc, goc_ = gan_tua(q)
    w = (1 - T.em((d - .012) / .02)) * T.em(t / .14)
    if w > 0: r = r.lerp(than_(goc_) + (truc - goc_) * .46 + (q - truc) * 1.1, w)
    return Vector((HX + r.x * HK, r.y * HK, HZ + r.z * HK))
for o in (tt, luoi): o.data.transform(H); viec.append((o, 'co', co_tt))
cham = min((k for k in N if k[0] in (3, 4)), key=lambda k: N[k][0]); ke_ = {k: [b if a == k else a for a, b in C if k in (a, b)] for k in N}; dau, cha = [cham], {cham: None}  # điểm bị chạm: mép trái giữa thân
for k in dau:
    for q in ke_[k]:
        if q not in cha: cha[q] = k; dau.append(q)
la = [k for k in cha if k not in cha.values()]; print('KQ nút lưới', len(N), 'cạnh', len(C), 'ngọn', len(la))
for n, k in enumerate(sorted(la, key=lambda k: -abs(k[0] - cham[0]))[:9]):
    P = [k]
    while cha[P[-1]]: P.append(cha[P[-1]])
    P = [N[q] for q in reversed(P)]
    if k[0] == 7: P += [(q[0], q[1] - q[3] - .003, q[2]) for q in min(TUA, key=lambda q: abs(q[0][0] * .6 - N[k][0]))[1:7]]
    if len(P) > 2: D['tt%d' % n] = [(lambda q: (q[0], q[1] - .010, q[2]))(dH(p)) for p in P]
# ---------- 2. Châu chấu ----------
CX, CZ, CK = -.36, .02, .70; f = str(T.D.SSD / '_tk_runs/20261231_bai_11_21_ho_hap/vat_mau/chau_chau/chau_chau.blend')
with bpy.data.libraries.load(f) as (vao, r): r.objects = [n for n in vao.objects if n in ('dau_cc', 'than_cc', 'canh')]
cc = {}
for o in r.objects: s.collection.objects.link(o); cc[o.name.split('.')[0]] = o; o.data.uv_layers[0].name = 'UVMap'
E = lambda u, v: ((u / 1000 - .5) * 1.12, zg + (.5 - v / 1000) * 1.12); a, b = T.hop(list(cc.values())); zg = (a.z + b.z) / 2; th = cc['than_cc']; kh, ng = E(376, 494), E(420, 612); d = Vector((ng[0] - kh[0], 0, ng[1] - kh[1])).normalized(); T.xen(th, ((kh[0], 0, kh[1]), tuple(d))); lay = lambda x, y, z: (x - kh[0]) * d.x + (z - kh[1]) * d.z > 0 and kh[0] - .02 < x < ng[0] + .022 and z > ng[1] - .02 and y < 0
ch = T.ban_sao(th); T.cat(ch, lay); T.cat(th, lambda x, y, z: not lay(x, y, z)); T.dat_vl(ch, 'cc_chan'); T.dat_vl(th, 'cc_than'); T.dat_vl(cc['dau_cc'], 'cc_dau'); T.dat_vl(cc['canh'], 'cc_canh'); DC = [th, ch, cc['dau_cc'], cc['canh']]; [T.giam(o, n) for o, n in zip(DC, (8000, 900, 2600, 3000))]; [T.ke(o.name, o) for o in DC]; tat = T.ban_sao(th); q = [T.ban_sao(o) for o in DC[1:]]; tat = T.gop([tat, *q], '_tat'); bv = BVHTree.FromObject(tat, dg()); m = lambda u, v, ra=.012: tren(bv, *E(u, v), ra) or (*[E(u, v)[0]], -.08, E(u, v)[1])
HACH = [(112, 372, .021), (152, 432, .014), (212, 430, .016), (282, 446, .016), (350, 466, .015), (430, 486, .012), (505, 484, .012), (575, 470, .013)]; G = []; P = [m(u, v) for u, v, _ in HACH]; ym = [min(p[1], -.03) for p in P]; P = [(p[0], y, p[2]) for p, y in zip(P, ym)]
G.append(T.ong('_c', [(*p, .0062) for p in P], .006, canh=10, mau_=5)); G += [cau(p, r_, 14) for p, (_, _, r_) in zip(P, HACH)]
NH = [P[3]] + [m(u, v, .008) for u, v in ((318, 458), (350, 476), (376, 496), (390, 530), (405, 572), (417, 602))]; G.append(T.ong('_c', [(*p, .0045) for p in NH], .004, canh=8, mau_=4))
for i, (u, v) in ((2, (238, 462)), (1, (170, 484)), (4, (420, 420)), (5, (440, 450)), (6, (520, 452)), (0, (90, 340))): G.append(T.ong('_c', [(*P[i], .0040), (*m(u, v, .008), .0024)], .003, canh=8, mau_=3))
bpy.data.objects.remove(tat); chuoi = T.ten_mot(G, 'cc_chuoi'); H = Matrix.Translation((CX, 0, CZ)) @ Matrix.Scale(CK, 4); dC = lambda p: (CX + p[0] * CK, p[1] * CK - .010, CZ + p[2] * CK); KH = dC((kh[0], 0, kh[1]))
for o in (*DC, chuoi): o.data.transform(H)
def gan_day(p, Q=[H @ Vector(q) for q in NH]):  # chỉ đoạn dây chạy dọc cái chân bị chạm mới xoay theo chân, chuỗi hạch ở bụng đứng yên
    return min((p - (a + (b - a) * min(1, max(0, (p - a).dot(b - a) / (b - a).length_squared)))).length for a, b in zip(Q[2:], Q[3:])) < .0062
gc = quay((KH[0], KH[2]), (d.x, d.z), -52, .004); viec += [(ch, 'co', gc), (chuoi, 'co', lambda p: gc(p) if gan_day(p) else p)]
for o, ten, f in viec:  # phép thử: hình đích không được kéo rách lưới (cạnh dài ra quá nhiều là có mảng lòi ra)
    Vt = [v.co.copy() for v in o.data.vertices]; W = [Vector(f(p.copy())) for p in Vt]; dai_ = max((W[e.vertices[0]] - W[e.vertices[1]]).length - (Vt[e.vertices[0]] - Vt[e.vertices[1]]).length for e in o.data.edges); print('KQ kéo', o.name, ten, round(dai_, 4), 'ĐẠT' if dai_ < .02 else 'RÁCH')
D['cc_ve'] = [dC(p) for p in reversed(NH)]; D['cc_ra'] = [dC(p) for p in NH[:5]]; D['cc_len'] = [dC(p) for p in reversed(P[:4])]
# ---------- 3. Người, nhìn từ sau ----------
NX, NK = .40, .955; ds = T.nap_goc('S50'); o = T.gop(ds, 'ng') if len(ds) > 1 else ds[0]; T.han(o, .0003); o.data.transform(Matrix.Rotation(math.pi, 4, 'Z')); T.giam(o, 9000)
for k in o.modifiers: o.modifiers.remove(k)
ng_ = T.dat_vl(o, 'ng_da'); bv = BVHTree.FromObject(ng_, dg()); m = lambda x, z, ra=.005: tren(bv, x, z, ra) or (x, -.02, z); G = []; TS = [m(0, z) for z in (.875, .85, .82, .78, .74, .70, .66, .62, .58, .545, .515)]; G.append(T.ong('_t', [(*p, .0082) for p in TS], .008, canh=12, mau_=4)); TAY = {}
for d_ in (-1, 1):
    Pt = [m(0, .815), m(d_ * .045, .822), m(d_ * .095, .806), m(d_ * .140, .765), m(d_ * .180, .715), m(d_ * .224, .664), m(d_ * .238, .605), m(d_ * .248, .548), m(d_ * .268, .490), m(d_ * .275, .455)]; TAY[d_] = Pt; G.append(T.ong('_t', [(*p, .0052 - .0002 * i) for i, p in enumerate(Pt)], .004, canh=10, mau_=4))
    Pc = [m(0, .535), m(d_ * .030, .510), m(d_ * .052, .470), m(d_ * .064, .400), m(d_ * .074, .320), m(d_ * .080, .270), m(d_ * .086, .200), m(d_ * .094, .120), m(d_ * .100, .060)]; G.append(T.ong('_t', [(*p, .0058 - .0003 * i) for i, p in enumerate(Pc)], .004, canh=10, mau_=4))
    for z in (.76, .72, .68, .64, .60): G.append(T.ong('_t', [(*m(0, z), .0032), (*m(d_ * .035, z - .006), .0028), (*m(d_ * .075, z - .024), .0018)], .003, canh=8, mau_=3))
    for a_, b_ in (((.268, .490), (.292, .452)), ((.268, .490), (.258, .448))): G.append(T.ong('_t', [(*m(d_ * a_[0], a_[1]), .0028), (*m(d_ * b_[0], b_[1]), .0018)], .002, canh=8, mau_=2))
day = T.ten_mot(G, 'ng_day'); b_ = {q.name.split('.')[0]: q for q in T.nap_goc('S55')}; nao = T.gop([b_['Object_2'], b_['Object_3']], 'nao'); [bpy.data.objects.remove(b_[k]) for k in ('Object_4', 'Object_5', 'Object_6', 'Object_7', 'Object_8') if k in b_]; T.han(nao, .0006); T.giam(nao, 4500); lo_, hi_ = T.hop([nao]); yd = m(0, .945)[1]; c = (lo_ + hi_) / 2; k = .108 / (hi_.x - lo_.x); nao.data.transform(Matrix.Translation((0, yd + .030, .945)) @ Matrix.Scale(k, 4) @ Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Translation(-c)); T.dat_vl(nao, 'ng_nao')
H = Matrix.Translation((NX, 0, 0)) @ Matrix.Scale(NK, 4); dN = lambda p: (NX + p[0] * NK, p[1] * NK - .010, p[2] * NK)
for o in (ng_, day, nao): o.data.transform(H)
KN = (NX - .224 * NK, .664 * NK); gn = quay(KN, (-.055, -.21), -72, .030); benT = lambda p: gn(p) if p.x < NX - .150 * NK and p.z < .74 * NK and p.z > .38 * NK else p; viec += [(ng_, 'co', benT), (day, 'co', benT)]
Tt = TAY[-1]; D['ng_ve'] = [dN(p) for p in reversed(Tt)]; D['ng_ra'] = [dN(p) for p in Tt[:8]]; D['ng_len'] = [dN(TS[2]), dN(TS[1]), dN(TS[0]), dN((0, yd - .02, .93))]
# ---------- que chạm: ba que thuỷ tinh, đầu tròn; hình đích "cham" đưa que tới sát ----------
Q = []; DI = []
for toi, tu in ((dH(N[cham]), (-.085, -.03, .040)), (dC(NH[-1]), (.055, -.03, -.055)), (dN(Tt[-1]), (-.060, -.03, -.050))):
    toi = Vector(toi); tu = Vector(tu).normalized(); a = toi + tu * .048; o = T.gop([T.ong('_q', [(*a, .0052), (*(a + tu * .10), .0058)], .005, canh=12, mau_=2), cau(a, .0088, 14)], '_q'); Q.append(o); DI.append((len(o.data.vertices), -tu * .038))
que = T.ten_mot(Q, 'que'); dv = [d_ for n, d_ in DI for _ in range(n)]
def sau(k, c):
    T.dich_theo(viec)(k, c); que.shape_key_add(name='Basis', from_mix=False); b = que.shape_key_add(name='cham', from_mix=False); b.value = 0
    for v, q, d_ in zip(que.data.vertices, b.data, dv): q.co = v.co + d_ * k
ra = T.xuat(V, 'S42, S50, S55 (CC BY 4.0) + thuỷ tức, hệ thần kinh, que chạm tự dựng', 1, giu_uv=True, sau=sau); T.ghi_duong(ra, D)
