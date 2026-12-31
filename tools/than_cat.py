"""Thận bổ dọc (bài 11-26): mẫu kho S05 là một lưới liền → xoay mặt cắt về phía người xem → gán nhãn từng mặt → tách mảnh có tên → thêm nửa trước (soi gương nửa sau) và viên sỏi.
bash tools/chay_blender.sh tools/than_cat.py --soi   : chỉ xoay, chụp mặt cắt và bản đồ độ sâu để vạch vùng
bash tools/chay_blender.sh tools/than_cat.py         : dựng đủ, xuất GLB"""
import math
import sys
from collections import Counter
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import than_chung as T  # noqa: E402
import vat_mau_luoi as VL  # noqa: E402

A = sys.argv[sys.argv.index('--') + 1:]; SOI = '--soi' in A; s = T.dau(); o = T.gop(T.nap_goc('S05'), 'than'); T.han(o); me = o.data
# mặt cắt: hướng pháp tuyến có nhiều diện tích nhất trên một mặt phẳng
N = np.array([p.normal[:] for p in me.polygons]); C = np.array([p.center[:] for p in me.polygons]); S = np.array([p.area for p in me.polygons]); tot = (0, None)
for _ in range(3):
    if tot[1] is None:
        G = np.array([(math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b)) for a in np.linspace(-1.5, 1.5, 61) for b in np.linspace(-.5, .5, 21)])
    else:
        n = tot[1]; G = np.array([n + np.array(d) for d in np.random.default_rng(1).normal(0, .03, (800, 3))]); G /= np.linalg.norm(G, axis=1)[:, None]
    for g in G:
        ok = N @ g > .985; h = (C @ g)[ok]
        if not ok.any(): continue
        H, e = np.histogram(h, 60, weights=S[ok]); k = H.argmax()
        if H[k] > tot[0]: tot = (H[k], g, (e[k] + e[k + 1]) / 2)
n = Vector(tot[1]); print('KQ mặt cắt: pháp tuyến', [round(x, 3) for x in n], 'diện tích', round(tot[0], 4))
o.data.transform(n.rotation_difference(Vector((0, -1, 0))).to_matrix().to_4x4())
# đứng thẳng: trục dài của phần thận (không tính niệu quản) nghiêng nhẹ như ảnh giải phẫu
P = np.array([v.co[:] for v in me.vertices]); y0 = np.median(P[:, 1]); N = np.array([p.normal[:] for p in me.polygons]); C = np.array([p.center[:] for p in me.polygons]); f = N[:, 1] < -.985; H, e = np.histogram(C[f][:, 1], 80, weights=S[f]); mp = e[H.argmax()] + (e[1] - e[0]) / 2
o.data.transform(Matrix.Translation((0, -mp, 0))); lo, hi = T.hop([o]); c = (lo + hi) / 2; o.data.transform(Matrix.Translation((-c.x, 0, -lo.z))); me.update(); lo, hi = T.hop([o]); print('KQ hộp sau xoay', [round(x, 3) for x in lo], [round(x, 3) for x in hi])
if SOI:
    ra = T.KHO / 'soi'; ra.mkdir(parents=True, exist_ok=True); me.materials.clear(); m = bpy.data.materials.new('sau'); m.use_nodes = True; q = m.node_tree.nodes; q.clear(); lk = m.node_tree.links.new
    g = q.new('ShaderNodeNewGeometry'); x = q.new('ShaderNodeSeparateXYZ'); r = q.new('ShaderNodeValToRGB'); mr = q.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.05; mr.inputs[2].default_value = .08; e = q.new('ShaderNodeEmission'); u = q.new('ShaderNodeOutputMaterial')
    for i, (p, cc) in enumerate(((0, (1, 0, 0, 1)), (.36, (1, .8, 0, 1)), (.385, (.9, .9, .9, 1)), (.42, (.2, .6, 1, 1)), (1, (0, 0, .3, 1)))):
        el = r.color_ramp.elements[i] if i < 2 else r.color_ramp.elements.new(p); el.position = p; el.color = cc
    lk(g.outputs['Position'], x.inputs[0]); lk(x.outputs[1], mr.inputs[0]); lk(mr.outputs[0], r.inputs[0]); lk(r.outputs[0], e.inputs[0]); lk(e.outputs[0], u.inputs[0]); me.materials.append(m)
    T.anh(ra, 'S05_sau_do', px=1400, mau=4, cong=1.0); me.materials.clear(); me.materials.append(T.vat_lieu('phan_vo')); T.anh(ra, 'S05_mat_cat', px=1400, mau=16, cong=1.0)
    sys.exit(0)

# ---------- gán nhãn từng mặt theo ảnh mặt cắt 1400 × 1400 (điểm ảnh của soi/S05_mat_cat.png) ----------
PX = lambda x, z: np.stack([x / 1.01 * 1400 + 700, (.505 - z) / 1.01 * 1400 + 700], -1)
XZ = lambda q: ((q[0] - 700) / 1400 * 1.01, .505 - (q[1] - 700) / 1400 * 1.01)
THAP = [  # bảy tháp thận nhìn thấy trên mặt cắt
    [(572, 150), (610, 118), (660, 105), (710, 120), (735, 160), (748, 215), (735, 258), (700, 250), (670, 238), (655, 250), (620, 245), (585, 230), (560, 195)],
    [(754, 160), (772, 122), (820, 108), (870, 112), (905, 140), (912, 190), (895, 232), (850, 250), (800, 250), (795, 235), (775, 235), (766, 205)],
    [(440, 245), (490, 230), (535, 238), (575, 283), (588, 328), (560, 335), (568, 365), (600, 392), (610, 415), (560, 438), (500, 450), (440, 440), (400, 420), (382, 370), (392, 300)],
    [(360, 505), (420, 500), (480, 510), (522, 526), (512, 560), (535, 578), (500, 602), (455, 630), (400, 645), (365, 625), (350, 580)],
    [(560, 640), (592, 652), (575, 690), (550, 722), (530, 775), (500, 808), (455, 820), (425, 795), (412, 745), (425, 700), (480, 672)],
    [(600, 730), (655, 735), (700, 730), (722, 775), (742, 830), (748, 880), (700, 905), (640, 915), (585, 905), (552, 880), (532, 835), (555, 780), (585, 738)],
    [(700, 640), (735, 635), (748, 690), (775, 698), (800, 672), (818, 690), (824, 745), (832, 790), (800, 838), (765, 843), (748, 805), (725, 745), (697, 700)]]
BE = [(650, 232), (700, 250), (740, 262), (770, 238), (806, 230), (806, 257), (780, 272), (775, 400), (800, 450), (850, 470), (960, 510), (1010, 600), (1000, 660), (940, 630), (860, 582), (800, 602), (760, 620), (787, 665), (772, 687), (740, 652), (700, 630), (697, 732), (653, 732), (655, 640), (620, 630), (600, 652), (562, 647), (590, 600), (560, 572), (510, 562), (510, 528), (545, 526), (600, 540), (640, 470), (600, 420), (556, 350), (558, 327), (582, 327), (640, 380), (700, 390), (715, 340), (690, 280)]


def min_(P, lap=2):  # góc của đường vạch bo tròn (Chaikin)
    for _ in range(lap): P = [q for a, b in zip(P, P[1:] + P[:1]) for q in ((a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75))]
    return P


def trong(P, q):  # điểm ảnh q (n, 2) nằm trong đa giác P
    x, y = q.T; ra = np.zeros(len(q), bool)
    for (x0, y0_), (x1, y1) in zip(P, P[1:] + P[:1]):
        k = (y0_ > y) != (y1 > y); ra ^= k & (x < (x1 - x0) * (y - y0_) / ((y1 - y0_) or 1e-9) + x0)
    return ra


C = np.array([p.center[:] for p in me.polygons]); N = np.array([p.normal[:] for p in me.polygons]); Q = PX(C[:, 0], C[:, 2]); Y = C[:, 1]
trong_thap = np.any([trong(min_(P), Q) for P in THAP], axis=0); trong_be = trong(BE, Q)
# mặt trước: nhìn thấy từ phía người xem (bắn tia ra trước không vướng vỏ sau)
VIEN = [(300, 480), (305, 400), (330, 330), (375, 255), (440, 185), (520, 120), (610, 72), (700, 46), (790, 45), (870, 60), (935, 100), (978, 160), (995, 225), (990, 285), (965, 350), (935, 405), (912, 452), (905, 480), (870, 545), (850, 590), (848, 640), (862, 710), (866, 770), (850, 830), (820, 875), (770, 920), (700, 962), (620, 973), (545, 965), (470, 930), (420, 870), (370, 780), (335, 700), (310, 600)]
trong_vien = trong(min_(VIEN), Q); mat_truoc = (Y < .012) & trong_vien & (N[:, 1] < .35) | trong_be & (N[:, 1] < .25)
L = np.full(len(C), '', object)
L[mat_truoc] = 'phan_vo'; L[mat_truoc & trong_be & ((Y > .0016) | (Q[:, 0] > 880))] = 'be_than'; L[mat_truoc & trong_thap & (Y < .004)] = 'phan_tuy'
mach = (Y < -.0019) & ~trong_thap & (Q[:, 1] < 1000) & ((Q[:, 0] < 880) | (Q[:, 1] < 512) & (Q[:, 0] < 975)) & trong([(300, 60), (985, 60), (985, 515), (880, 512), (850, 980), (300, 980)], Q); L[mach] = 'mach'
L[(Q[:, 0] > 908) & (Q[:, 0] < 975) & (Q[:, 1] > 445) & (Q[:, 1] < 488) & (Y < .006)] = 'mach'  # gốc mạch nhô ra khỏi rốn thận, cả mặt sau
nq = (Q[:, 1] > 575) & (Q[:, 0] > 925) & ~((Q[:, 1] < 640) & trong_be & (Q[:, 0] < 985)); L[nq] = 'nieu_quan'
sau_be = ~mat_truoc & ~nq & (L != 'mach') & trong([(858, 478), (950, 505), (990, 580), (985, 640), (925, 632), (856, 588)], Q); L[sau_be] = 'be_than'
khoi = trong([(735, 668), (812, 668), (814, 835), (735, 835)], Q) & (Y > -.0085) & (L == 'mach'); L[khoi] = 'phan_tuy'  # mép tháp dưới bên phải gồ cao, không phải mạch
# hai cây mạch: trong mẫu S05 mỗi cây là MỘT VỎ LƯỚI LIỀN riêng (31/12 đếm: 14.439 và 12.603 mặt), xuyên vào mặt cắt chứ không dính nhau.
# Nên mỗi vỏ giữ một màu từ thân ở rốn thận ra tới ngọn, không loang, không điểm hạt đặt tay. Vỏ nằm phía trước ở rốn thận = tĩnh mạch, phía sau = động mạch.
VL_ke = VL.ke_mat(me); cum = np.full(len(C), -1); VO = []
for i in range(len(C)):
    if cum[i] >= 0: continue
    cum[i] = len(VO); hang = [i]; mat = []
    while hang:
        a = hang.pop(); mat.append(a)
        for b in VL_ke[a]:
            if cum[b] < 0: cum[b] = cum[i]; hang.append(b)
    VO.append(np.array(mat))
VO.sort(key=len, reverse=True); than_ = lambda m, x: m[(np.abs(Q[m][:, 0] - x) < 14) & (np.abs(Q[m][:, 1] - 475) < 50)]  # khúc thân mạch gần rốn thận
cay = sorted(((m, float(np.mean([Y[than_(m, x)].min() for x in (800, 850, 900)]))) for m in VO[1:3]), key=lambda x: x[1]); print('KQ thân mạch ở rốn thận:', [('%d mặt' % len(m), 'mặt trước y = %.4f' % y, 'đầu cụt ở hàng ảnh %.0f' % Q[than_(m, 945)][:, 1].mean()) for m, y in cay])
CAY = {'tinh_mach': cay[0][0], 'dong_mach': cay[1][0]}; vo_chinh = np.zeros(len(C), bool); vo_chinh[VO[0]] = True
k = vo_chinh & (L == 'mach'); L[k] = np.where(trong_be[k], 'be_than', np.where(trong_thap[k], 'phan_tuy', 'phan_vo'))  # mặt cắt nằm dưới mạch trả về mô của nó
for id_, m in CAY.items(): L[m] = id_
for m in VO[3:]:  # vụn: đầu mạch bị đứt khỏi cây ở bước hàn đỉnh → nhập vào cây có mặt gần nhất
    if len(m) < 6: L[m] = ''; continue
    d = {id_: float(np.sqrt(((C[m][:, None] - C[c][None]) ** 2).sum(-1)).min()) for id_, c in CAY.items()}; L[m] = min(d, key=d.get); print('KQ đoạn đứt %d mặt ở ảnh (%.0f, %.0f) → %s · cách %s' % (len(m), *Q[m].mean(0), L[m[0]], {k_: round(v_, 4) for k_, v_ in d.items()}))
if '--mach' in A:
    import than_soi_mach as SM  # noqa: E402
    SM.chup(me, o, list(L), T.KHO / 'soi_mach' / ('cu' if '--cu' in A else 'moi'), XZ); sys.exit(0)
L = VL.muot_nhan(list(L), VL_ke, 3); L, dao = VL.bo_dao(me, L, VL_ke, .003, giu=('', 'tinh_mach', 'dong_mach')); VL.muot_ranh(me, L, 8); print('KQ nhãn', Counter(L), 'đảo', dao)
P_ = T.tach_theo_nhan(o, L)
for v in P_['phan_vo'].data.vertices: v.co.y = max(-.0025, min(.0025, v.co.y))  # mặt cắt phần vỏ phẳng hẳn, bỏ vết lõm chỗ dính tuyến trên thận
# niệu quản của mẫu rất dài: cắt ngắn, bịt đầu
z_cat = XZ((0, 1075))[1]; q = P_['nieu_quan']; bm = bmesh.new(); bm.from_mesh(q.data); r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z_cat), plane_no=(0, 0, -1), clear_outer=True); bmesh.ops.holes_fill(bm, edges=[e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]); bm.to_mesh(q.data); bm.free()
# mặt ngoài: vòm bầu dục dựng từ chính viền mặt cắt (thay mặt sau của mẫu, chỗ đó dính tuyến trên thận); nửa trước = soi gương
V = np.array([XZ(p) for p in min_(VIEN, 2)]); tam = np.array(XZ((585, 505))); SAU = .150


def vom(id_, dau_, y0=0., co=1.):
    vs, fs, R = [], [], 13; m = len(V)
    for i in range(R):
        a = i / (R - 1) * math.pi / 2; k = math.cos(a) ** .86 if i < R - 1 else 0
        for p in V: x, z = tam + (p - tam) * k * co; vs.append((x, dau_ * (y0 + SAU * math.sin(a)), z))
    for i in range(R - 1):
        for j in range(m):
            k = (j + 1) % m; f = (i * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j); fs.append(f if dau_ > 0 else f[::-1])
    g = bpy.data.meshes.new(id_); g.from_pydata(vs, [], fs); g.update(); x = bpy.data.objects.new(id_, g); s.collection.objects.link(x); g.materials.append(T.vat_lieu(id_)); T.han(x, .0002)
    b = bmesh.new(); b.from_mesh(g); bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); b.to_mesh(g); b.free(); return x


g = bpy.data.meshes.new('lot'); bm = bmesh.new(); vv = [bm.verts.new((tam[0] + (p[0] - tam[0]) * .985, .05, tam[1] + (p[1] - tam[1]) * .985)) for p in V]; bmesh.ops.triangle_fill(bm, edges=[bm.edges.new((a, b)) for a, b in zip(vv, vv[1:] + vv[:1])], use_beauty=True); bm.to_mesh(g); bm.free()
x = bpy.data.objects.new('lot', g); s.collection.objects.link(x); x = T.gop([bpy.data.objects['phan_vo'], x], 'phan_vo'); x.data.materials.clear(); x.data.materials.append(T.vat_lieu('phan_vo'))  # lớp lót sau mặt cắt: khe nhỏ giữa các mảnh không nhìn xuyên ra nền
vom('mat_ngoai', 1); nt = vom('nua_truoc', -1, .013, 1.012)
g = bpy.data.meshes.new('nap_cat'); bm = bmesh.new(); vv = [bm.verts.new((tam[0] + (p[0] - tam[0]) * 1.012, -.013, tam[1] + (p[1] - tam[1]) * 1.012)) for p in V]; bmesh.ops.triangle_fill(bm, edges=[bm.edges.new((a, b)) for a, b in zip(vv, vv[1:] + vv[:1])], use_beauty=True); bm.to_mesh(g); bm.free()
x = bpy.data.objects.new('nap_cat', g); s.collection.objects.link(x); T.gop([nt, x], 'nua_truoc')
# sỏi (ẩn, chỉ màn 6): một viên chặn cổ niệu quản, một viên nhỏ trong bể thận
rg = np.random.default_rng(4)
for k, (q, r, y) in enumerate((((972, 598), .021, -.004), ((690, 545), .011, .004))):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=(*[XZ(q)[0], y, XZ(q)[1]],)); x = bpy.context.view_layer.objects.active; x.name = 'soi_%d' % k
    for v in x.data.vertices: v.co *= 1 + .10 * math.sin(v.co.x / r * 5 + k) * math.cos(v.co.z / r * 4) + rg.uniform(-.05, .05)
    x.data.transform(x.matrix_world); x.matrix_world.identity()
T.gop([x for x in s.objects if x.name.startswith('soi_')], 'soi')
for id_, tran in (('phan_vo', 9000), ('phan_tuy', 9000), ('be_than', 6000), ('nieu_quan', 2200), ('tinh_mach', 13500), ('dong_mach', 11500)): T.giam(bpy.data.objects[id_], tran)
ra = T.xuat('than_cat', 'S05 · Kidney Cross-section · thunderpig · CC BY 4.0 · https://sketchfab.com/3d-models/b59cc02d4e964af7a2c1fcb0001919d8 · đã đổi: xoay, bỏ tuyến trên thận, cắt ngắn niệu quản, dựng lại mặt ngoài, tách và đặt tên mảnh, thêm nửa trước và sỏi', .12, an=('nua_truoc',))
