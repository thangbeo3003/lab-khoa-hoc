"""Hệ tiêu hoá người nguyên vẹn (bài 11-20): dạ dày S07 (nửa nguyên soi gương), gan (tệp dựng của bài thận, gốc S09), tuỵ và túi mật S39, miệng và răng S38, ruột S08; đầu, tuyến nước bọt, thực quản tự dựng.
bash tools/chay_blender.sh tools/tieu_hoa_he.py"""
import math
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
import openvdb
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tieu_hoa_chung as T  # noqa: E402

MAT_DOI = (-.047, -.020, .040)
s = T.dau(); ra = T.KHO / 'vat_mau/he_tieu_hoa'; ra.mkdir(parents=True, exist_ok=True)


def luu_van(o, ten):
    for n in o.data.materials[0].node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.outputs[0].links: n.image.filepath_raw = str(ra / ('%s_%s.png' % (ten, 'mau' if n.outputs[0].links[0].to_socket.name == 'Base Color' else 'noi'))); n.image.file_format = 'PNG'; n.image.save()


def cat(o, giu):
    """giữ các mặt có tâm thoả giu(x, y, z)"""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not giu(*f.calc_center_median())], context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(o.data); bm.free()


def xen(o, co, no):
    """rạch lưới theo một mặt phẳng trước khi cắt: mép cắt thẳng, không răng cưa"""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=co, plane_no=no); bm.to_mesh(o.data); bm.free()


def dat_vl(o, id_): o.name = o.data.name = id_; o.data.materials.clear(); o.data.materials.append(T.vat_lieu(id_)); return o


def ke(t, x): lo, hi = T.hop([x]); print('KQ', t, len(x.data.polygons), [round(v, 3) for v in lo], [round(v, 3) for v in hi])


# ---------- ruột: S08, hệ toạ độ chính (ngang −.41…41, cao 0…1) ----------
ds = T.nap_goc('S08', giu_vl=True); non = next(o for o in ds if o.name.startswith('Tunn')); gia = [o for o in ds if o is not non]; luu_van(non, 'non'); luu_van(gia[0], 'gia')
for o in ds:
    while len(o.data.uv_layers) > 1: o.data.uv_layers.remove(o.data.uv_layers[-1])
gia = T.gop(gia, '_gia'); T.han(gia, .0003); T.han(non, .0003); xen(non, (0, 0, .80), (0, 0, 1)); cat(non, lambda x, y, z: z < .80)
xen(gia, (0, 0, .160), (0, 0, 1)); tt = gia.copy(); tt.data = gia.data.copy(); s.collection.objects.link(tt); la = lambda x, y, z: z < .160 and -.09 < x < .10
cat(tt, la); cat(gia, lambda x, y, z: not la(x, y, z)); dat_vl(non, 'ruot_non'); dat_vl(gia, 'ruot_gia'); dat_vl(tt, 'truc_trang')
# ---------- dạ dày nguyên: nửa sau của S07 + bản soi gương; đoạn đầu ruột non đi theo ----------
d = T.nap_goc('S07', giu_vl=True)[0]; T.han(d, .0004); d.data.transform(Matrix.Rotation(math.radians(-90), 4, 'Z'))
bm = bmesh.new(); bm.from_mesh(d.data); im = next(n.image for n in d.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and n.outputs[0].links[0].to_socket.name == 'Base Color'); a = np.array(im.pixels[:], np.float32).reshape(im.size[1], im.size[0], -1); uv = bm.loops.layers.uv.active


def ngoai(f):
    c = np.mean([a[int(min(.9999, l[uv].uv.y % 1) * a.shape[0]), int(min(.9999, l[uv].uv.x % 1) * a.shape[1])][:3] for l in f.loops], 0); return c[1] > .5 * c[0]


bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().y < .001 or not ngoai(f)], context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(d.data); bm.free()
g = d.copy(); g.data = d.data.copy(); s.collection.objects.link(g); g.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); g.data.flip_normals(); d = T.gop([d, g], '_dd'); T.han(d, .004)
bm = bmesh.new(); bm.from_mesh(d.data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=8); bm.to_mesh(d.data); bm.free()  # vá lỗ do lọc mặt theo màu vân
cat(d, lambda x, y, z: z < .955); bm = bmesh.new(); bm.from_mesh(d.data)
for co, no in (((.045, 0, 0), (1, 0, 0)), ((-.098, 0, 0), (1, 0, 0)), ((0, 0, .175), (0, 0, 1)), ((.045, 0, .70), (1, 0, -1))): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=co, plane_no=no)
bm.to_mesh(d.data); bm.free()
tq = d.copy(); tq.data = d.data.copy(); s.collection.objects.link(tq); lt = lambda x, y, z: z > .60 and x < .045 and x - z < -.655
cat(tq, lt); lr = lambda x, y, z: (x < -.098 and z < .52) or z < .175
tr = d.copy(); tr.data = d.data.copy(); s.collection.objects.link(tr); cat(tr, lr); cat(d, lambda x, y, z: not lt(x, y, z) and not lr(x, y, z))
KD = .56; MD = Matrix.Translation((.10, -.035, .80)) @ Matrix.Scale(KD, 4) @ Matrix.Rotation(math.radians(6), 4, 'Y')
for o in (d, tq, tr): o.data.transform(MD)
dat_vl(d, 'da_day'); dat_vl(tr, 'ruot_non'); ke('da_day', d); ke('ta', tr); ke('tq', tq)
# ---------- gan, túi mật, tuỵ từ bài thận ----------
with bpy.data.libraries.load(str(T.KHO_GAN)) as (vao, r): r.objects = [n for n in vao.objects if n == 'gan']
for o in r.objects: s.collection.objects.link(o); o.matrix_world.identity(); dat_vl(o, o.name.split('.')[0]); ke(o.name, o)
gan = bpy.data.objects['gan']; tuy, mat = T.nap_tuy_mieng('tuy_tang', 'tui_mat'); dat_vl(tuy, 'tuy_tang'); dat_vl(mat, 'tui_mat'); lo, hi = T.hop([gan]); c = (lo + hi) / 2; MG = Matrix.Translation((-.095, .03, 1.225)) @ Matrix.Scale(.72 / (hi.x - lo.x), 4) @ Matrix.Translation(-c)
gan.data.transform(MG); ke('gan', gan)
lo, hi = T.hop([tuy]); c = (lo + hi) / 2; MT = Matrix.Translation((.127, -.03, .895)) @ Matrix.Scale(.40 / (hi.x - lo.x), 4) @ Matrix.Rotation(math.radians(4), 4, 'Y') @ Matrix.Translation(-c); tuy.data.transform(MT); mat.data.transform(Matrix.Translation(MAT_DOI) @ MT); ke('tuy', tuy); ke('mat', mat)  # túi mật đi cùng tuỵ như trong mẫu, ống mật đổ xuống đầu tuỵ
for o in (gan, mat, tuy): T.giam(o, {'gan': 6000, 'tui_mat': 2000, 'tuy_tang': 6600}[o.name])
# đoạn đầu ruột non: nối bằng ống từ cuối đoạn của S07 xuống ruột non
lo, hi = T.hop([tr]); non = T.gop([non, tr], 'ruot_non'); dat_vl(non, 'ruot_non')
# ---------- đầu nghiêng: biên dạng 2D đùn dày, khoét khoang miệng và họng, thấy từ phía trước (hình minh hoạ) ----------
HT = np.array((.0, 0, 1.765)); K = .56  # tâm và cỡ của đầu
MAT = [(-.36, .43), (-.30, .52), (-.10, .60), (.12, .60), (.30, .50), (.38, .30), (.36, .08), (.29, -.08), (.27, -.24), (.29, -.50), (.02, -.50), (-.02, -.33), (-.10, -.29), (-.27, -.29), (-.335, -.22), (-.315, -.135), (-.355, -.105), (-.335, -.06), (-.355, -.02), (-.325, .02), (-.345, .055), (-.435, .07), (-.40, .14), (-.355, .25), (-.375, .34)]


def cong2(P, n=6):
    P = np.array(P, float); m = len(P); r = []
    for i in range(m):
        a, b, c, d_ = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]
        for j in range(n): t = j / n; r.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d_) * t * t + (3 * b - a - 3 * c + d_) * t ** 3))
    return np.array(r)


def sd(P, X, Z):  # khoảng cách có dấu tới đa giác
    d2 = np.full(X.shape, 9.); trong = np.zeros(X.shape, bool)
    for (x0, z0), (x1, z1) in zip(P, np.roll(P, -1, 0)):
        vx, vz = x1 - x0, z1 - z0; t = np.clip(((X - x0) * vx + (Z - z0) * vz) / (vx * vx + vz * vz + 1e-12), 0, 1); d2 = np.minimum(d2, (X - x0 - vx * t) ** 2 + (Z - z0 - vz * t) ** 2); c = (z0 > Z) != (z1 > Z); trong ^= c & (X < (x1 - x0) * (Z - z0) / (z1 - z0 + 1e-12) + x0)
    return np.where(trong, -1, 1) * np.sqrt(d2)


BU = .0125; X, Y, Z = np.meshgrid(np.arange(-.50, .46, BU), np.arange(-.10, .34, BU), np.arange(-.56, .66, BU), indexing='ij'); X2, Z2 = X[:, 0], Z[:, 0]
day = lambda s2, r: (s2[:, None, :] * 1.0)
s_dau = sd(cong2(MAT), X2, Z2); KHOANG = [(-.350, -.085), (-.320, -.060), (-.310, -.015), (-.250, .002), (-.190, .008), (-.090, .012), (-.01, .012), (.07, -.02), (.115, -.09), (.13, -.25), (.135, -.56), (.06, -.56), (.055, -.28), (.02, -.215), (-.06, -.192), (-.20, -.182), (-.280, -.175), (-.312, -.13)]
s_kh = sd(cong2(KHOANG), X2, Z2); tron = lambda s2, y0, r: np.sqrt(np.maximum(s2[:, None, :] + r, 0) ** 2 + np.maximum(Y - y0 + r, 0) ** 2) - r + np.minimum(np.maximum(s2[:, None, :] + r, Y - y0 + r), 0)  # đùn dày y0 về phía sau, mép sau bo tròn r
F = np.maximum(tron(s_dau, .27, .15), -(Y + .0045)); F = np.maximum(F, -np.maximum(tron(s_kh, .215, .05), -Y - .06))


def luoi(F, ten, lam=2):
    g_ = openvdb.FloatGrid(1.0); g_.copyFromArray(np.clip(F, -.05, .05).astype(np.float32)); g_.transform = openvdb.createLinearTransform(BU); v, tri, quad = g_.convertToPolygons(0., 0.); v = (v + np.array([X.min(), Y.min(), Z.min()])) * K + HT; me = bpy.data.meshes.new(ten); me.from_pydata(v.tolist(), [], quad.tolist() + tri.tolist()); me.update(); o = bpy.data.objects.new(ten, me); s.collection.objects.link(o); bm = bmesh.new(); bm.from_mesh(me)
    for _ in range(lam): bmesh.ops.smooth_vert(bm, verts=bm.verts[:], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); return o


dd = sorted(T.tach_roi(luoi(F, 'dau')), key=lambda x: -len(x.data.polygons)); [bpy.data.objects.remove(x) for x in dd[1:]]  # bỏ vụn rời ngoài môi
dat_vl(dd[0], 'dau'); T.giam(bpy.data.objects['dau'], 4800)
# miệng (lợi, lưỡi, vòm miệng) và răng: mẫu S38 bổ dọc, đã khép hàm (tools/vat_mau_tuy_mieng.py)
TL = .45; MM = Matrix.Translation((HT[0] + (-.30 + .49 * TL) * K, 0, HT[2] + (-.055 - .675 * TL) * K)) @ Matrix.Scale(TL * K, 4)
for o, i in zip(T.nap_tuy_mieng('mieng', 'rang'), ('mieng', 'rang')):
    for v in o.data.vertices: v.co.y += .42 * max(0, (v.co.x - .06) / .14) ** 2  # phía họng uốn vào thành sau, không lộ mép cắt đứng
    o.data.transform(MM); dat_vl(o, i); ke(i, o)
T.giam(bpy.data.objects['mieng'], 5000); T.giam(bpy.data.objects['rang'], 3800)
# ba tuyến nước bọt: cụm thuỳ
from mathutils import noise  # noqa: E402
tb = []
for (x, z, rx, rz, y) in ((.17, .06, .062, .095, -.012), (-.03, -.232, .07, .036, -.012), (-.17, -.222, .058, .024, -.012)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1, location=(0, 0, 0)); o = bpy.context.object
    for v in o.data.vertices: q = v.co.normalized(); e = noise.voronoi(q * 2.6 + Vector((x * 9, 0, z * 9)))[0]; h = min(1, (e[1] - e[0]) / .5) ** .6; v.co = q * (.88 + .13 * h)
    o.data.transform(Matrix.Translation((HT[0] + x * K, y * K, HT[2] + z * K)) @ Matrix.Diagonal((rx * K, .036 * K, rz * K, 1))); tb.append(o)
dat_vl(T.gop(tb, 'nuoc_bot'), 'nuoc_bot'); T.giam(bpy.data.objects['nuoc_bot'], 3000)
# thực quản: ống từ họng xuống dạ dày, nối vào đoạn thực quản của mẫu
lo, hi = T.hop([tq]); dinh = max((v.co.copy() for v in tq.data.vertices), key=lambda q: q.z); x1 = np.mean([v.co.x for v in tq.data.vertices if v.co.z > dinh.z - .02]); y1 = np.mean([v.co.y for v in tq.data.vertices if v.co.z > dinh.z - .02]); r1 = (max(v.co.x for v in tq.data.vertices if v.co.z > dinh.z - .02) - min(v.co.x for v in tq.data.vertices if v.co.z > dinh.z - .02)) / 2
x0, z0 = HT[0] + .097 * K, HT[2] - .47 * K; print('KQ nối thực quản', (x0, z0), (x1, y1, dinh.z), r1)
o = T.ong('_tq', [(x0, .02, z0 + .05, .021), (x0, .01, z0 - .015, .023), ((x0 + x1) / 2, y1 * .4, (z0 + dinh.z) / 2, .025), (x1, y1, dinh.z - .012, r1 * .98)], .024, canh=20, mau_=14)
tq = dat_vl(T.gop([tq, o], 'thuc_quan'), 'thuc_quan'); T.giam(bpy.data.objects['ruot_gia'], 10000); T.giam(bpy.data.objects['ruot_non'], 8800); T.giam(bpy.data.objects['da_day'], 3500)
for o in [x for x in s.objects if x.type == 'MESH']: ke('CUỐI ' + o.name, o)
T.xuat('he_tieu_hoa', 'S07, S08, S09, S38, S39 (CC BY 4.0) + đầu, tuyến nước bọt, thực quản tự dựng (minh hoạ)', .9, giu_uv=True)
