"""Gan, túi mật, tuỵ, tá tràng (bài 11-26): mẫu S09 + S10, thêm mạch máu nối tuỵ với gan (minh hoạ).
bash tools/chay_blender.sh tools/than_gan_tuy.py"""
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent))
import than_chung as T  # noqa: E402


def the(x): a, b = T.hop([x]); return b - a


def ke(t, x): lo, hi = T.hop([x]); print('KQ', t, len(x.data.polygons), [round(v, 3) for v in lo], [round(v, 3) for v in hi])


s = T.dau(); g = []
for o in T.nap_goc('S09'): T.han(o); g += T.tach_roi(o)
for x in g: x.data.materials.clear(); x.data.transform(Matrix.Rotation(math.radians(-90), 4, 'Z')); ke('S09', x)
gan = max(g, key=lambda x: the(x).length); con = [x for x in g if x is not gan]; mat = max((x for x in con if T.hop([x])[0].z < .3 and the(x).z < .5), key=lambda x: the(x).x * the(x).y * the(x).z); gan.name = gan.data.name = 'gan'; mat.name = mat.data.name = 'tui_mat'
for x in con:
    if x is not mat: bpy.data.objects.remove(x)  # bỏ tĩnh mạch chủ dưới và hai gốc mạch cụt của mẫu
for x in (gan, mat): x.data.transform(Matrix.Translation((0, 0, .2)) @ Matrix.Rotation(math.radians(-22), 4, 'X') @ Matrix.Translation((0, 0, -.2)))  # ngửa nhẹ để thấy túi mật ở mặt dưới
t = []
for o in T.nap_goc('S10'): T.han(o); t += T.tach_roi(o)
for x in t: ke('S10', x)
t = sorted(t, key=lambda x: -len(x.data.polygons)); lo0, hi0 = T.hop(t); tr = min(t[:2], key=lambda x: T.hop([x])[0].x); tu = next(x for x in t[:2] if x is not tr); tr.name = tr.data.name = 'ta_trang'; tu.name = tu.data.name = 'tuy_tang'
tu = T.gop([tu, *t[2:]], 'tuy_tang')  # ống tuỵ đi liền với tuỵ
MV = 350  # cắt trước chỗ thắt môn vị: cắt ngay chỗ thắt thì mép xoè, xù
k = (hi0.x - lo0.x) / 802; bm = bmesh.new(); bm.from_mesh(tr.data)  # bỏ đoạn dạ dày: bên phải môn vị, phía trên (đo trên ảnh soi/S10_truoc.png)
for co, no in (((lo0.x + (MV - 49) * k, 0, 0), (1, 0, 0)), ((0, 0, hi0.z - (385 - 106) * k), (0, 0, 1))): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
bo = [f for f in bm.faces if f.calc_center_median().x > lo0.x + (MV - 49) * k and f.calc_center_median().z > hi0.z - (385 - 106) * k]; bmesh.ops.delete(bm, geom=bo, context='FACES'); bm.to_mesh(tr.data); bm.free()
M = Matrix.Translation((.10, .02, -.40)) @ Matrix.Scale(.72, 4) @ Matrix.Translation((-(lo0.x + hi0.x) / 2, -(lo0.y + hi0.y) / 2, -lo0.z))
for x in (tr, tu): x.data.materials.clear(); x.data.transform(M)
for x, n in ((gan, 16000), (mat, 3000), (tr, 13000), (tu, 14000)): x.data.materials.append(T.vat_lieu(x.name)); T.giam(x, n); ke(x.name, x)
# tuỵ, túi mật: thay bằng mẫu S39 (thấy ống tuỵ, có ống mật; không có đường ghép), đặt đúng chỗ tuỵ cũ của S10
lo, hi = T.hop([tu]); bpy.data.objects.remove(tu); bpy.data.objects.remove(mat); tu, mat = T.nap_tuy_mieng('tuy_tang', 'tui_mat'); l2, h2 = T.hop([tu]); M = Matrix.Translation((lo + hi) / 2) @ Matrix.Scale((hi.x - lo.x) / (h2.x - l2.x), 4) @ Matrix.Translation(-(l2 + h2) / 2); tu.data.transform(M); mat.data.transform(Matrix.Translation((0, 0, .03)) @ M)
for x, i in ((tu, 'tuy_tang'), (mat, 'tui_mat')): x.name = x.data.name = i; x.data.materials.clear(); x.data.materials.append(T.vat_lieu(i)); ke(i, x)
T.giam(tu, 15000)
lo, hi = T.hop([tu]); xt = lo.x + (hi.x - lo.x) * .42; zt = hi.z  # đi từ sau thân tuỵ lên mặt dưới của gan
m1 = T.ong('_a', [(xt + .16, .06, zt - .13, .020), (xt + .05, .05, zt - .07, .024), (xt - .01, .02, zt + .02, .027), (xt - .03, 0, zt + .14, .027), (xt - .05, 0, zt + .26, .026)], .026, canh=18, mau_=10); m2 = T.ong('_b', [(xt + .02, .07, zt - .20, .018), (xt + .01, .05, zt - .10, .020), (xt - .005, .025, zt, .022)], .02, canh=16)
m = T.gop([m1, m2], 'mach_noi'); m.data.materials.clear(); m.data.materials.append(T.vat_lieu('mach_noi'))
T.xuat('gan_tuy', 'S09 · Human liver and gallbladder · ElliotSS · CC BY 4.0 · https://sketchfab.com/3d-models/6c4e9bd0d49f4828b804259330c0c6c4 | S10 · Human Pancreas Cross section · arloopa · CC BY 4.0 · https://sketchfab.com/3d-models/f7b30e11b5df445fbdfe0e262e777c85 (chỉ lấy tá tràng) | S39 · Pancreas · CAPTAAINRO · CC BY 4.0 · https://sketchfab.com/3d-models/393c64c5d3644a5ea9a598354ce6e749 (tuỵ, túi mật) · đã đổi: xoay, ghép ba mẫu, bỏ tĩnh mạch chủ và đoạn dạ dày, thêm mạch máu nối tuỵ với gan (minh hoạ)', .30, bien=(0.9477879883697624, (-9.417533874511719e-06, 0.10038378089666367, -0.40004244446754456)), giu_uv=('tuy_tang',))
