"""Tim người 4 ngăn (bài 11-23): mẫu kho S01 → hàn đỉnh → loang từ điểm hạt, dừng ở nếp gấp → mảnh có tên.
bash tools/chay_blender.sh tools/tim_nguoi_tach.py [--soi]   (--soi: chỉ ảnh, không xuất)"""
import heapq
import sys
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tim_chung as T  # noqa: E402
import vat_mau_luoi as VL  # noqa: E402

bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=str(T.KHO / 'goc/S01.glb')); s.frame_set(0)
o = bpy.data.objects['Object_30']; dg = bpy.context.evaluated_depsgraph_get()
me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); me.transform(__import__('mathutils').Matrix.Scale(100, 4))  # đơn vị: cm của mẫu
for x in list(s.objects): bpy.data.objects.remove(x)
n = bpy.data.objects.new('tim', me); s.collection.objects.link(n); bpy.context.view_layer.objects.active = n; n.select_set(True)
while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])  # vân của mẫu vá loang, bỏ
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.002)
bpy.ops.mesh.customdata_custom_splitnormals_clear(); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
P = sorted([x for x in s.objects if x.type == 'MESH'], key=lambda x: -len(x.data.vertices))
for x in P[1:]:
    cx = sum(v.co.x for v in x.data.vertices) / len(x.data.vertices); id_ = 'van_ba_la' if cx < 0 else 'van_hai_la'
    x.name = x.data.name = id_; x.data.materials.clear(); x.data.materials.append(T.vat_lieu(id_))
q = P[0]; me = q.data; bv = BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices[:] for p in me.polygons])
F, B = Vector((0, 1, 0)), Vector((0, -1, 0))  # bắn từ trước, từ sau
HAT = [  # (id, hướng, x, z) theo cm
    ('dong_mach_chu', F, -1.5, 13.0), ('dong_mach_chu', F, .4, 15.2), ('dong_mach_chu', F, -.3, 17), ('dong_mach_chu', B, .3, 15), ('dong_mach_chu', B, 1.4, 13.9),
    ('dong_mach_phoi', F, -.2, 11.4), ('dong_mach_phoi', F, 2.8, 14.2), ('dong_mach_phoi', B, 3.3, 13.9), ('dong_mach_phoi', B, -.6, 13.5), ('dong_mach_phoi', F, .4, 13.2),
    ('tinh_mach_chu_tren', F, -3.6, 13.9), ('tinh_mach_chu_tren', B, -3.6, 13), ('tinh_mach_chu_duoi', B, -3.1, 4), ('tinh_mach_chu_duoi', F, -3.3, 2), ('tinh_mach_chu_duoi', B, -2.9, 7),
    ('tam_nhi_phai', F, -3.6, 9.3), ('tam_nhi_phai', F, -4.2, 8.3), ('tam_nhi_phai', B, -4.8, 9.6),
    ('tam_nhi_trai', F, 2.7, 10.6), ('tam_nhi_trai', B, .4, 11), ('tam_nhi_trai', B, 2, 11), ('tam_nhi_trai', B, -1.5, 10.6),
    ('tinh_mach_phoi', B, 4.7, 10.5), ('tinh_mach_phoi', B, -4.6, 9.9), ('tinh_mach_phoi', B, -4.9, 8.6),
    ('tam_that_phai', F, -3.2, 5.6), ('tam_that_phai', F, -1.2, 3.5), ('tam_that_phai', F, -1.0, 5), ('tam_that_trai', F, 1.7, 6), ('tam_that_trai', F, 3.4, 5), ('tam_that_trai', F, 2.9, 4.6),
    ('tam_that_phai', F, -.2, 7), ('tam_that_phai', F, -1.4, 6.5), ('tam_that_phai', F, -.9, 7.6), ('vach_lien_that', F, .9, 4.8),
    ('tam_nhi_trai', F, 1.4, 10.8), ('tam_nhi_trai', F, 1.6, 10), ('tam_nhi_trai', F, 2, 9.4), ('tam_nhi_phai', F, -2.1, 8.2), ('van_dong_mach', F, .7, 8.15), ('van_dong_mach', F, -.95, 8.6), ('van_dong_mach', F, -.6, 8.6),
    ('tinh_mach_phoi', F, -5.5, 9.8), ('tinh_mach_phoi', F, -5.5, 8.3), ('tinh_mach_phoi', B, -5.2, 9.6), ('tinh_mach_phoi', B, -5.2, 8.15), ('tinh_mach_phoi', B, 4.05, 11.7), ('tinh_mach_phoi', B, 4.3, 10.4), ('tinh_mach_phoi', F, 4.5, 10.5),
    ('mat_cat', F, 2.6, 2), ('mat_cat', F, 5.2, 6), ('mat_cat', F, -4, 5), ('mat_cat', F, -.5, 2.4),
    ('thanh_co', B, 2.5, 5), ('thanh_co', B, 0, 4), ('thanh_co', B, -.5, 7), ('thanh_co', B, 4.6, 7),
]
nb = {}; N = [p.normal.copy() for p in me.polygons]; C = [p.center.copy() for p in me.polygons]
for p in me.polygons:
    for e in p.edge_keys: nb.setdefault(e, []).append(p.index)
ke = [[] for _ in me.polygons]
for e, f in nb.items():
    if len(f) == 2:
        a, b = f; g = N[a].angle(N[b], 0); lom = (C[b] - C[a]).dot(N[a]) > 0
        w = (C[a] - C[b]).length * (1 + (60 if lom else 25) * max(0, g - .12) ** 1.3 * 2); ke[a].append((b, w)); ke[b].append((a, w))
D = [1e9] * len(C); L = [None] * len(C); h = []
for id_, d, x, z in HAT:
    f = bv.ray_cast(Vector((x, -30 * d.y, z)), d)[2]
    if f is None: print('KQ hạt trượt', id_, x, z); continue
    print('KQ hạt', id_, x, z, 'y=%.1f' % C[f].y); D[f] = 0; L[f] = id_; h.append((0, f))
heapq.heapify(h)
while h:
    d, a = heapq.heappop(h)
    if d > D[a]: continue
    for b, w in ke[a]:
        if d + w < D[b]: D[b] = d + w; L[b] = L[a]; heapq.heappush(h, (d + w, b))
for _ in range(3):  # làm mượt ranh giới: mặt theo số đông láng giềng
    L = [max(set(k), key=k.count) if (k := [L[b] for b, _ in ke[i]]) and k.count(max(set(k), key=k.count)) >= 2 and max(set(k), key=k.count) != L[i] else L[i] for i in range(len(L))]
L = [x or 'thanh_co' for x in L]
for i, c in enumerate(C):  # mặt cắt phẳng phía trước: xét theo hình, không theo loang
    if N[i].y < -.85 and c.y < -1.85 and (c.z < 9.3 or (c.z < 11.8 and 1 < c.x < 4.6)): L[i] = 'vach_lien_that' if 3.4 < c.z < 9 and -.8 < c.x < 3 else 'mat_cat'
    elif L[i] == 'tinh_mach_phoi' and c.x < 0 and c.y < 3.4: L[i] = 'tam_nhi_phai'  # thành nhĩ phải, không phải tĩnh mạch phổi (nằm sau)
    elif L[i] == 'van_dong_mach' and c.z > 9.05: L[i] = 'dong_mach_phoi'
    elif L[i] in ('vach_lien_that', 'mat_cat', 'thanh_co'):  # không nằm trên mặt cắt: lòng ngăn hay mặt ngoài, xét hướng mặt so với tâm lòng thất
        if c.z > 8.2 and L[i] != 'thanh_co': L[i] = 'tam_nhi_phai' if c.x < 0 else 'tam_nhi_trai'; continue
        ph = c.x < .6 + (6 - c.z) * .4; tam = Vector((-2, -1, 6)) if ph else Vector((3, -1, 6.5))
        L[i] = ('tam_that_phai' if ph else 'tam_that_trai') if L[i] != 'thanh_co' and N[i].dot(tam - c) > 0 else 'thanh_co'
L = VL.don(me, L, giu=('mat_cat', 'vach_lien_that'))  # 26/12: bỏ đảo vụn, làm trơn ranh giới giữa các mảnh (mặt cắt và vách giữ theo hình)
T.tach_theo_nhan(q, L)
ra = T.xuat('tim_nguoi', 'S01 · Beating-heart · jalmer · CC BY 4.0 · bản sửa của "Beating Heart" (Dreamwasabducted, CC BY 4.0, https://skfb.ly/owVVo) · đã đổi: bỏ vân, hàn đỉnh, tách và đặt tên mảnh', .12)
