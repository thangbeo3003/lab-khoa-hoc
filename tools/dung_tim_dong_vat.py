"""Tim cá (2 ngăn), tim ếch (3 ngăn), ống tim côn trùng cho bài 11-23: dựng bằng trường khoảng cách.
Mỗi bộ phận = chuỗi bầu tròn nối nhau (x, y, z, bán kính ngoài) + độ dày thành. Vỏ = hợp mượt phần ngoài − hợp phần lòng − nửa trước mặt phẳng cắt.
Trục: x ngang, y sâu (âm = phía người xem), z lên. bash tools/chay_blender.sh tools/dung_tim_dong_vat.py ca|ech|con_trung"""
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
import openvdb

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tim_chung as T  # noqa: E402

VAT = {
    # Cá, nhìn từ bên trái, đầu ở bên trái: xoang tĩnh mạch → nhĩ (lưng) → thất (bụng, thành dày) → hành động mạch → động mạch bụng (tới mang)
    'ca': dict(ten='tim_ca', dai=.02, cat=-.12, bo=[
        ('xoang_tinh_mach', .16, [(5.6, .1, 1.0, .50), (4.3, .05, 1.1, .62), (3.5, 0, 1.25, .85)]),
        ('tam_nhi', .18, [(2.3, 0, 1.55, 1.25), (1.0, 0, 1.75, 1.55), (-.2, 0, 1.6, 1.15)]),
        ('tam_that', .62, [(1.2, 0, -1.15, 1.35), (.1, 0, -1.35, 1.75), (-.9, 0, -1.2, 1.35)]),
        ('hanh_dong_mach', .30, [(-2.5, 0, -.75, .95), (-3.2, 0, -.6, .92), (-3.9, 0, -.45, .66)]),
        ('dong_mach_bung', .16, [(-4.4, 0, -.38, .48), (-5.4, 0, -.2, .44), (-6.6, 0, 0, .42)])],
        ong=[((2.8, 0, 1.4), (3.7, 0, 1.25), .34), ((.55, 0, 1.0), (.35, 0, -.9), .42), ((-.6, 0, -1.2), (-2.6, 0, -.75), .36), ((-3.6, 0, -.5), (-4.6, 0, -.35), .30)],
        van=[('van_nhi_that', (.47, 0, .12), (0, 0, -1), .42), ('van_dong_mach', (-1.98, 0, -.93), (-1, 0, .22), .36), ('van_nhi_that', (3.22, 0, 1.32), (-1, 0, .15), .34)]),
    # Ếch, nhìn từ mặt bụng: bên trái hình là bên phải của ếch. Thân động mạch đi lên giữa hai nhĩ, sát bên phải vách liên nhĩ.
    'ech': dict(ten='tim_ech', dai=.012, cat=-.55, bo=[
        ('tam_nhi_phai', .16, [(-1.9, -.25, 1.7, 1.2), (-1.0, .1, 1.75, 1.3), (-.6, .3, 1.75, 1.2)]),
        ('tam_nhi_trai', .16, [(1.75, -.25, 1.7, 1.1), (1.1, .1, 1.75, 1.2), (.6, .3, 1.75, 1.2)]),
        ('tam_that_chung', .55, [(-.95, -.2, -.7, 1.35), (.95, -.2, -.7, 1.35), (0, -.2, -1.7, 1.45), (0, -.3, -2.9, .75)]),
        ('than_dong_mach', .13, [(-.42, -.55, .1, .44), (-.36, -.55, 1.4, .44), (-.30, -.55, 2.7, .44), (-.2, -.55, 3.7, .46)]),
        ('dong_mach_chu', .12, [(-.2, -.5, 3.8, .42), (.8, -.15, 4.7, .36), (1.9, .2, 5.0, .33), (3.0, .5, 4.7, .31)]),
        ('dong_mach_chu', .12, [(-.2, -.5, 3.8, .42), (-1.2, -.15, 4.7, .36), (-2.3, .2, 5.0, .33), (-3.4, .5, 4.7, .31)]),
        ('dong_mach_phoi', .15, [(.35, -.35, 4.1, .36), (1.6, .3, 3.9, .34), (2.9, .8, 3.5, .33)]),
        ('dong_mach_phoi', .15, [(-.75, -.35, 4.1, .36), (-2.0, .3, 3.9, .34), (-3.3, .8, 3.5, .33)]),
        ('tinh_mach_chu_tren', .15, [(-3.9, 1.1, 2.7, .36), (-2.8, .9, 2.1, .40), (-1.9, .5, 1.8, .5)]),
        ('tinh_mach_chu_duoi', .15, [(-2.3, 1.7, -3.6, .42), (-2.1, 1.7, -1.6, .44), (-1.8, 1.0, 1.2, .52)]),
        ('tinh_mach_phoi', .15, [(3.8, 1.0, 2.6, .34), (2.9, .8, 2.1, .36), (1.9, .4, 1.8, .4)])],
        ong=[((-1.45, -.55, 1.3), (-1.0, -.55, -.7), .40), ((1.45, -.55, 1.3), (1.0, -.55, -.7), .40), ((-.42, -.55, -.7), (-.40, -.55, .8), .30),
             ((-2.4, .7, 1.95), (-1.6, .2, 1.75), .28), ((-1.8, 1.1, .8), (-1.6, .3, 1.5), .34), ((2.3, .55, 1.92), (1.5, .1, 1.75), .22)],
        van=[('van_nhi_that', (-1.22, -.55, .38), (.28, 0, -1), .42), ('van_nhi_that', (1.22, -.55, .38), (-.28, 0, -1), .42), ('van_dong_mach', (-.42, -.55, .42), (0, 0, 1), .30)],
        vach=('vach_lien_nhi', .34, .25, (.0, 3.1)), chen='than_dong_mach',
        rieng={'dong_mach_chu': ('Động mạch chủ', T.PHA), 'dong_mach_phoi': ('Động mạch phổi – da', (.36, .24, .58)), 'tinh_mach_chu_tren': ('Tĩnh mạch chủ trước', (.14, .24, .52)), 'tinh_mach_chu_duoi': ('Tĩnh mạch chủ sau', (.14, .24, .52))}),
    # Côn trùng, nhìn từ bên: ống tim ở lưng, đầu ở bên trái, các buồng nối tiếp, lỗ tim hai bên, động mạch hở ở phía đầu
    'con_trung': dict(ten='tim_con_trung', dai=.03, cat=-.05, bo=[
        ('ong_tim', .17, [(x, 0, .12 * np.cos(x * .5), r) for i in range(6) for x, r in ((-3.2 + i * 1.7 - .55, .62), (-3.2 + i * 1.7, .92), (-3.2 + i * 1.7 + .55, .72))]),
        ('dong_mach_dau', .14, [(-4.4, 0, 0, .52), (-5.6, 0, -.05, .44), (-7.0, 0, -.25, .42), (-8.0, 0, -.6, .46)])],
        ong=[((-3.4, 0, 0), (-5.2, 0, 0), .34)] + [((-3.2 + i * 1.7, 0, 0), (-3.2 + i * 1.7 + 1.7, 0, 0), .40) for i in range(5)],
        van=[], lo=[(-3.2 + i * 1.7 + .1, .9, .12) for i in range(6)]),
}
K = VAT[sys.argv[sys.argv.index('--') + 1]]
T.RIENG.update(K.get('rieng', {}))
BUOC = {'ech': .096, 'ca': .075}.get(sys.argv[-1], .08)


def bau(P, X, Y, Z, bot=0.):
    """chuỗi nón tròn: khoảng cách tới đoạn thẳng trừ bán kính nội suy"""
    d = np.full(X.shape, 1e3, np.float32)
    for a, b in zip(P, P[1:]):
        ax, ay, az, ar = a; bx, by, bz, br = b; vx, vy, vz = bx - ax, by - ay, bz - az; L2 = vx * vx + vy * vy + vz * vz
        t = np.clip(((X - ax) * vx + (Y - ay) * vy + (Z - az) * vz) / L2, 0, 1); r = ar + (br - ar) * t - bot
        d = np.minimum(d, np.sqrt((X - ax - vx * t) ** 2 + (Y - ay - vy * t) ** 2 + (Z - az - vz * t) ** 2) - r)
    return d


def hop_muot(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)


Q = np.array([p for _, _, P in K['bo'] for p in P]); lo = (Q[:, :3] - Q[:, 3:]).min(0) - .4; hi = (Q[:, :3] + Q[:, 3:]).max(0) + .4
X, Y, Z = np.meshgrid(*[np.arange(lo[i], hi[i], BUOC, dtype=np.float32) for i in range(3)], indexing='ij')
ngoai = [bau(P, X, Y, Z) for _, _, P in K['bo']]
trong = []
for i, (id_, day, P) in enumerate(K['bo']):
    f = bau(P, X, Y, Z, day)
    a, b = P[0], P[-1]  # đầu mạch tự do: lòng ống thông ra ngoài
    trong.append(f)
G = ngoai[0]
for f in ngoai[1:]: G = hop_muot(G, f, .22)
for a, b, r in K['ong']: G = hop_muot(G, bau([(*a, r + .16), (*b, r + .16)], X, Y, Z), .12)  # cổ nối luôn có thành, không hở
if 'vach' in K:  # 26/12: khe giữa đáy nhĩ trái và thất ở sát vách là khoảng HỞ bên ngoài (không thuộc bộ phận nào), nhìn trên mặt cắt như một cái hốc: đắp kín bằng khối cơ bo tròn
    G = hop_muot(G, np.maximum(np.maximum(np.abs(X - .5) - .45, np.abs(Z - .42) - .56), np.abs(Y + .2) - .5), .2)
H = trong[0]
for f in trong[1:]: H = np.minimum(H, f)
if 'chen' in K:  # mạch đi xuyên giữa hai nhĩ: chiếm chỗ lòng nhĩ, giữ lòng của chính nó
    k = [b[0] for b in K['bo']].index(K['chen']); H = np.minimum(np.maximum(H, -ngoai[k]), trong[k])
if 'vach' in K:  # vách liên nhĩ: tấm mỏng ở x = c, chỉ trong khoảng z
    _, day, c, (z0, z1) = K['vach']; tam = np.maximum(np.abs(X - c) - day / 2, np.maximum(z0 - Z, Z - z1)); H = np.maximum(H, -tam)
    H = np.maximum(H, -np.maximum(np.abs(X - .5) - .45, np.abs(Z - .42) - .56))  # chân vách liền với thành thất, không để khe (26/12: nâng trần khối lấp, còn sót một khe ngang)
for a, b, r in K['ong']: H = hop_muot(H, bau([(*a, r), (*b, r)], X, Y, Z), .10)
dem = {}  # đầu mạch tự do = điểm đầu/cuối chuỗi nằm ngoài mọi bộ phận khác
for i, (id_, day, P) in enumerate(K['bo']):
    for a, b in ((P[0], P[1]), (P[-1], P[-2])):
        v = np.array(a[:3]) - np.array(b[:3]); v /= np.linalg.norm(v); e = np.array(a[:3])
        kin = any(j != i and bau(Pj, *[np.array([c]) for c in e])[0] < .45 for j, (_, _, Pj) in enumerate(K['bo']))
        if kin or a[3] > .7: continue
        m = (X - e[0]) * v[0] + (Y - e[1]) * v[1] + (Z - e[2]) * v[2]; gan = (np.sqrt((X - e[0]) ** 2 + (Y - e[1]) ** 2 + (Z - e[2]) ** 2) < a[3] * 1.8)
        G = np.where(gan, np.maximum(G, m), G); H = np.where(gan & (m > -a[3]), np.minimum(H, bau([(*(e - v * a[3]), a[3] - day), (*(e + v), a[3] - day)], X, Y, Z)), H)
for x, y, r in K.get('lo', []): H = np.minimum(H, bau([(x, .3, .1, r), (x, 1.6, .1, r)], X, Y, Z))
V = np.maximum(G, -H)
g = openvdb.FloatGrid(1.0); g.copyFromArray(np.clip(V, -.3, .3).astype(np.float32)); g.transform = openvdb.createLinearTransform(BUOC)
v, tri, quad = g.convertToPolygons(0.0, 0.0); v = v + lo
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
me = bpy.data.meshes.new('tim'); me.from_pydata(v.tolist(), [], quad.tolist() + tri.tolist()); me.update()
o = bpy.data.objects.new('tim', me); s.collection.objects.link(o); bpy.context.view_layer.objects.active = o
c = np.array([p.center[:] for p in me.polygons]); n = np.array([p.normal[:] for p in me.polygons]); X1, Y1, Z1 = c.T
Dn = np.stack([bau(P, X1, Y1, Z1) for _, _, P in K['bo']]); Dt = np.stack([bau(P, X1, Y1, Z1, d) for _, d, P in K['bo']])
ho = np.minimum.reduce([bau([(*a, r), (*b, r)], X1, Y1, Z1) for a, b, r in K['ong']])
la_trong = np.minimum(np.abs(Dt).min(0), np.abs(ho)) < np.abs(Dn).min(0)
ids = [b[0] for b in K['bo']]; nhan = [ids[k] for k in np.where(la_trong, Dt.argmin(0), Dn.argmin(0))]
that = {'tam_that', 'tam_that_chung'}
for i in range(len(nhan)):
    if nhan[i] in that and not la_trong[i]: nhan[i] = 'thanh_co'
    if 'chen' in K and Dt[ids.index(K['chen']), i] < .07 and c[i][2] > .35: nhan[i] = K['chen']
    if 'vach' in K and abs(c[i][0] - K['vach'][2]) < K['vach'][1] / 2 + .05 and K['vach'][3][0] < c[i][2] < K['vach'][3][1] and G[tuple(np.clip(((c[i] - lo) / BUOC).round().astype(int), 0, np.array(G.shape) - 1))] < -.12: nhan[i] = 'vach_lien_nhi'
ID = sorted(set(nhan) | {'mat_cat'} | ({'vach_lien_nhi'} if 'vach' in K else set())); me.materials.clear()
for i in ID: me.materials.append(T.vat_lieu(i))
me.polygons.foreach_set('material_index', [ID.index(x) for x in nhan])
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.smooth_vert(bm, verts=bm.verts[:], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, K['cat'], 0), plane_no=(0, -1, 0), clear_outer=True)  # bỏ nửa phía người xem
bien = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
nap = [f for f in bmesh.ops.triangle_fill(bm, edges=bien, use_beauty=True, use_dissolve=False, normal=(0, -1, 0))['geom'] if isinstance(f, bmesh.types.BMFace)]
for f in nap: f.material_index = ID.index('mat_cat')
if 'vach' in K:
    _, day, cx, (z0, z1) = K['vach']
    for co, no in (((cx - day / 2, 0, 0), (1, 0, 0)), ((cx + day / 2, 0, 0), (1, 0, 0)), ((0, 0, z0 + .35), (0, 0, 1)), ((0, 0, z1 - .35), (0, 0, 1))): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    for f in bm.faces:
        m = f.calc_center_median()
        if abs(m.y - K['cat']) < .002 and abs(m.x - cx) < day / 2 and z0 + .35 < m.z < z1 - .35: f.material_index = ID.index('vach_lien_nhi')
print('KQ nắp mặt cắt', len(nap), 'cạnh biên', len(bien)); bm.to_mesh(me); bm.free(); me.update()
T.tach_theo_nhan(o, [ID[p.material_index] for p in me.polygons])
for k, (id_, p, d, r) in enumerate(K['van']):  # van: hai lá mỏng cong theo chiều máu, nửa sau mặt cắt
    d = np.array(d, float); d /= np.linalg.norm(d); u = np.cross(d, (0, 1, 0)); u /= np.linalg.norm(u); vs, fs = [], []
    for sg in (1, -1):
        b0 = len(vs); nu, nw = 9, 13
        for i in range(nu):
            t = i / (nu - 1)
            for j in range(nw):  # 26/12: mỗi lá chỉ ôm một cung phía sau mặt cắt, giữa hai lá hở khe cho máu qua (bản cũ ôm kín nửa vòng nên nhìn như khối nêm đặc)
                a = np.pi * (.5 + .30 * j / (nw - 1)); rr = r * (1.04 - .80 * t ** 1.4); w = np.array(p) + u * sg * np.sin(a) * rr + np.array((0, 1, 0)) * (-np.cos(a) * r * (1 - .25 * t)) + d * t * r * 1.05
                vs.append((w[0], max(w[1], K['cat'] + .01), w[2]))
        for i in range(nu - 1):
            for j in range(nw - 1): fs.append((b0 + i * nw + j, b0 + i * nw + j + 1, b0 + (i + 1) * nw + j + 1, b0 + (i + 1) * nw + j))
    m = bpy.data.meshes.new(id_); m.from_pydata(vs, [], fs); m.update(); q = bpy.data.objects.new('_v%d' % k, m); s.collection.objects.link(q)
    md = q.modifiers.new('d', 'SOLIDIFY'); md.thickness = .07; q.data.materials.append(T.vat_lieu(id_)); q['id'] = id_
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
for q in [x for x in s.objects if 'id' in x]: q.data = bpy.data.meshes.new_from_object(q.evaluated_get(dg)); q.modifiers.clear()
for id_ in {x['id'] for x in s.objects if 'id' in x}:
    ds = [x for x in s.objects if x.get('id') == id_]; bpy.ops.object.select_all(action='DESELECT')
    for x in ds: x.select_set(True)
    bpy.context.view_layer.objects.active = ds[0]; ds[0].name = id_
    if len(ds) > 1: bpy.ops.object.join()
    ds[0].data.name = id_
ra = T.xuat(K['ten'], 'Dựng bằng tập lệnh dung_tim_dong_vat.py · hình minh hoạ, tỉ lệ không đo từ mẫu thật', K['dai'])
