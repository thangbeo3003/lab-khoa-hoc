"""Tai cắt mở (bài 11-05): vành tai, ống tai, xương lấy từ mẫu S54; màng nhĩ, chuỗi xương tai, ốc tai, ống bán khuyên, dây thần kinh tự dựng, vẽ to hơn thật.   bash tools/chay_blender.sh tools/cam_ung_tai.py"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cam_ung_chung as T  # noqa: E402
import quan_he_chung as Q  # noqa: E402

V = 'tai'; s = T.dau(); ds = T.nap_goc('S54', giu_vl=True); Q.luu_van(V, ds[0], 'tai_mau'); o = T.gop(ds, 'a') if len(ds) > 1 else ds[0]; o.data.uv_layers[0].name = 'UVMap'
T.han(o, .0004); p = T.tach_roi(o); p.sort(key=lambda x: -len(x.data.polygons)); print('KQ phần rời', [len(x.data.polygons) for x in p[:8]]); o = p[0]
for x in p[1:]: bpy.data.objects.remove(x)
T.giam(o, 26000)
# mẫu có vài gai mảnh dính ở mép vành tai và đuôi xương: làm mượt riêng chỗ đó cho gai co lại
import bmesh
bm = bmesh.new(); bm.from_mesh(o.data); GAI = [(.060, .395, .040), (.066, .460, .034), (.078, .525, .034), (.862, .742, .034), (.795, .723, .030)]
for u, v, r in GAI:
    x, z = (u - .5) * 1.12, .345 + (.5 - v) * 1.12; vs = [k for k in bm.verts if math.hypot(k.co.x - x, k.co.z - z) < r]; print('KQ gai', len(vs))
    for _ in range(60): bmesh.ops.smooth_vert(bm, verts=vs, factor=.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
bm.to_mesh(o.data); bm.free(); P2 = lambda u, v: ((u - .5) * 1.12, .345 + (.5 - v) * 1.12)
# rạch giữa phần mềm và phần xương: qua ranh mỡ vàng và xương
a, b = P2(.478, .30), P2(.462, .62); n = Vector((b[1] - a[1], 0, a[0] - b[0])).normalized(); n = n if n.x > 0 else -n; T.xen(o, ((a[0], 0, a[1]), tuple(n))); c = T.ban_sao(o); f = lambda x, z: (x - a[0]) * n.x + (z - a[1]) * n.z
T.cat(o, lambda x, y, z: f(x, z) <= 0); T.cat(c, lambda x, y, z: f(x, z) > 0); T.dat_vl(o, 'ta_vanh'); T.dat_vl(c, 'ta_xuong')
dg = bpy.context.evaluated_depsgraph_get(); bv = BVHTree.FromObject(c, dg)


def mat(u, v, lui=0.):
    x, z = P2(u, v); h = bv.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0))); return Vector((x, (h[0].y if h[0] else 0) + lui, z))


print('KQ mặt', [round(mat(u, v).y, 3) for u, v in ((.60, .42), (.62, .47), (.66, .50), (.70, .40), (.80, .50), (.88, .55), (.52, .48))])
YX = min(mat(.72, .42).y, mat(.80, .50).y)
# màng nhĩ: đĩa mỏng hơi lõm, chắn cuối ống tai
C = mat(.588, .478); C.y = YX - .020; bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=18, radius=1); d = bpy.context.object; d.data.transform(Matrix.Translation(C) @ Matrix.Rotation(math.radians(50), 4, 'Z') @ Matrix.Rotation(math.radians(-10), 4, 'Y') @ Matrix.Diagonal((.0085, .052, .054, 1))); T.ten_mot(d, 'ta_nhi')
# chuỗi xương tai: búa, đe, bàn đạp nối nhau từ màng nhĩ tới cửa sổ bầu dục
Y = YX - .020; q = lambda u, v, dy=0.: (*[P2(u, v)[0]], Y + dy, P2(u, v)[1]); X = []
X += [T.ong('_b', [(*q(.594, .492), 0.0081), (*q(.606, .468), 0.0115), (*q(.620, .440), 0.0142), (*q(.632, .424), 0.0223)], .01, canh=14), T.ong('_d', [(*q(.638, .424), 0.0209), (*q(.656, .430), 0.0169), (*q(.670, .452), 0.0108), (*q(.676, .474), 0.0088)], .01, canh=14)]
for (u, v), r_ in (((.632, .422), .0245), ((.638, .423), .0225), ((.594, .492), .0082), ((.676, .474), .0095)): bpy.ops.mesh.primitive_uv_sphere_add(segments=22, ring_count=14, radius=r_, location=q(u, v)); X.append(bpy.context.object)
X += [T.ong('_c', [(*q(.676, .474), 0.0084), (*q(.692, .468), 0.0057), (*q(.712, .474), 0.0054)], .004, canh=10), T.ong('_c', [(*q(.676, .474), 0.0084), (*q(.692, .486), 0.0057), (*q(.712, .482), 0.0054)], .004, canh=10)]
bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=10, radius=1); d = bpy.context.object; d.data.transform(Matrix.Translation(q(.714, .478)) @ Matrix.Diagonal((.0055, .014, .019, 1))); X.append(d); T.ten_mot(X, 'ta_xt')
# ốc tai: ống xoắn hai vòng rưỡi, nhỏ dần về đỉnh; phần gốc nối tiền đình
cx, cz = P2(.822, .505); OC = [(*q(.722, .480), .026), (*q(.744, .476), .030), (*q(.762, .452), .029)]
for i in range(46):
    t = i / 45; g = math.radians(128 - 860 * t); r = .076 * (1 - t) ** .85 + .004; OC.append((cx + math.cos(g) * r, Y - .012 - .050 * t, cz + math.sin(g) * r, .0265 * (1 - .66 * t)))
oc = T.ong('_o', OC, .02, canh=20, mau_=4); T.giam(oc, 9000); T.ten_mot(oc, 'ta_oc')
# ba ống bán khuyên: ba vòng ở ba mặt phẳng vuông góc nhau, có chân phình
G = Vector(q(.742, .452)); BK = .0026; lo_ = (G.x - .125, G.y - .075, G.z - .055); hi_ = (G.x + .115, G.y + .075, G.z + .150); X3, Y3, Z3 = T.o_luoi(lo_, hi_, BK); F = (np.sqrt(((X3 - G.x) / .036) ** 2 + ((Y3 - G.y) / .030) ** 2 + ((Z3 - G.z) / .030) ** 2) - 1) * .030
for tr, u1, u2, R in ((Vector((-.020, 0, .062)), Vector((1, -.25, .25)), Vector((-.15, .1, 1)), .052), (Vector((.040, .0, .050)), Vector((.55, -.8, .2)), Vector((0, .1, 1)), .047), (Vector((-.046, -.004, .018)), Vector((1, -.2, .1)), Vector((.1, -.8, .55)), .044)):
    u1 = u1.normalized(); u2 = (u2 - u1 * u2.dot(u1)).normalized(); P = [(*(G + tr + u1 * math.cos(2 * math.pi * k / 36) * R + u2 * math.sin(2 * math.pi * k / 36) * R), .0105 + .008 * math.exp(-((k % 36 - 27) / 2.4) ** 2)) for k in range(37)]; F = T.noi_muot(F, T.bau_sdf(P, .01, X3, Y3, Z3), .008)
T.ten_mot(T.tu_sdf(F, lo_, BK, 'ta_bk', tam=8000), 'ta_bk')  # khối liền: không còn mối nối ở chỗ khép vòng
# dây thần kinh: từ ốc tai (thính giác) nhập với nhánh tiền đình, ra bên phải
N = [[(cx + .030, Y - .02, cz + .056, .012), (*q(.872, .420, -.012), .015), (*q(.925, .392, -.008), .019), (*q(1.0, .360, -.006), .021)], [(*q(.762, .438, -.02), .009), (*q(.812, .392, -.018), .010), (*q(.870, .378, -.012), .012), (*q(.925, .372, -.006), .013)]]
T.ten_mot([T.ong('_n', P, .015, canh=16, mau_=8) for P in N], 'ta_day')
D = {'am': [q(-.02, .42, -.03), q(.14, .43, -.02), q(.30, .46, .0), q(.42, .49, .0), q(.52, .485, .0), q(.585, .478, -.004)], 'xuong': [q(.594, .492, -.014), q(.620, .440, -.018), q(.640, .423, -.022), q(.668, .448, -.014), q(.690, .478, -.012), q(.716, .478, -.012)], 'oc': [(p[0], p[1] - p[3] - .006, p[2]) for p in OC[::3]], 'day': [(p[0], p[1] - p[3] - .004, p[2]) for p in N[0]]}
ra = T.xuat(V, 'S54 (CC BY 4.0) + màng nhĩ, xương tai, tai trong, dây thần kinh tự dựng', .06, giu_uv=True); T.ghi_duong(ra, D)
