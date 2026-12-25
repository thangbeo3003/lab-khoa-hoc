"""Quả tim người nguyên vẹn (mặt ngoài) cho bài 11-23: mẫu kho S02, đưa về cùng khung với tim cắt mở (cao 1, tâm x-y, đáy z = 0), giữ UV và vân của mẫu.
Thêm MẠCH VÀNH NỔI thành khối thật: các ống mảnh bò trên mặt tâm thất từ rãnh nhĩ thất xuống mỏm tim, chia nhánh hai cấp (động mạch đỏ sẫm, tĩnh mạch tím sẫm).
Đường mạch là minh hoạ (sinh bằng tập lệnh, hạt giống cố định), không đo từ mẫu thật.
bash tools/chay_blender.sh tools/tim_ngoai.py   → SSD vat_mau/tim_nguoi/tim_nguoi_ngoai.glb, ngoai_mau.png, ngoai_noi.png, xem_ngoai.png"""
import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tim_chung as T  # noqa: E402

ra = T.KHO / 'vat_mau/tim_nguoi'
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(T.KHO / 'goc/S02.glb')); s = bpy.context.scene
ds = [o for o in s.objects if o.type == 'MESH']
for o in ds: o.data.transform(o.matrix_world); o.parent = None; o.matrix_world.identity()
for x in [x for x in s.objects if x.type != 'MESH']: bpy.data.objects.remove(x)
bpy.ops.object.select_all(action='DESELECT')
for o in ds: o.select_set(True)
bpy.context.view_layer.objects.active = ds[0]
if len(ds) > 1: bpy.ops.object.join()
o = bpy.context.view_layer.objects.active; o.name = o.data.name = 'ngoai'
lo, hi = T.hop([o]); k = 1 / (hi.z - lo.z); c = (lo + hi) / 2
o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation(-Vector((c.x, c.y, lo.z))))
while len(o.data.uv_layers) > 1: o.data.uv_layers.remove(o.data.uv_layers[-1])
for p in o.data.polygons: p.use_smooth = True
for im in bpy.data.images:
    ten = {'Image_0': 'ngoai_mau', 'Image_2': 'ngoai_noi'}.get(im.name)
    if ten: im.filepath_raw = str(ra / (ten + '.png')); im.file_format = 'PNG'; im.save()

# ---------- mạch vành nổi ----------
random.seed(23); BUOC = .011; TAM = Vector((0, 0, .5))
bm = bmesh.new(); bm.from_mesh(o.data); bvh = BVHTree.FromBMesh(bm)


def bam(p):
    q, n, _, _ = bvh.find_nearest(p)
    return q, (n if n.dot(q - Vector((0, 0, q.z))) >= 0 else -n)


def di(p, d, dai, r0, cap, kq):
    """Một nhánh bò trên mặt tim: giữ hướng, lệch ngẫu nhiên nhẹ, hơi xuôi về mỏm tim; bán kính thon dần; thỉnh thoảng tách nhánh con."""
    pts = []; n_buoc = max(4, int(dai / BUOC))
    for i in range(n_buoc):
        q, n = bam(p); t = i / (n_buoc - 1); r = r0 * (1 - .74 * t)
        if q.z > .66 or q.z < .025: break  # không leo lên cuống mạch lớn, dừng ở mỏm
        pts.append((q + n * r * .3, r))
        d = d - n * d.dot(n); xuong = Vector((0, 0, -1)); xuong = xuong - n * xuong.dot(n)
        d = d.normalized() + xuong.normalized() * (.10 if cap == 0 else .03) + Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))) * .20
        d = (d - n * d.dot(n)).normalized()
        if cap < 2 and i > 4 and i < n_buoc - 6 and random.random() < (.13 if cap == 0 else .09):
            di(q, Quaternion(n, random.choice((-1, 1)) * random.uniform(.55, 1.05)) @ d, dai * (1 - t) * random.uniform(.5, .8), r * .64, cap + 1, kq)
        p = q + d * BUOC
    if len(pts) > 4: kq.append(pts)


nhom = {'mach_dong': [], 'mach_tinh': []}; N = 12
for i in range(N):
    goc = 2 * math.pi * (i + random.uniform(-.25, .25)) / N; huong = Vector((math.cos(goc), math.sin(goc), 0))
    q, n, _, _ = bvh.ray_cast(Vector((0, 0, .57 + random.uniform(-.03, .03))) + huong * 2, -huong)
    if q is None: continue
    ten = 'mach_dong' if i % 2 == 0 else 'mach_tinh'
    di(q, Vector((random.uniform(-.5, .5), random.uniform(-.5, .5), -1)), random.uniform(.50, .72), random.uniform(.0085, .0115) * (1 if ten == 'mach_dong' else 1.12), 0, nhom[ten])
bm.free()
MAU = {'mach_dong': (.30, .025, .045), 'mach_tinh': (.085, .035, .16)}; mach = []
for ten, cac in nhom.items():
    cu = bpy.data.curves.new(ten, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 1; cu.use_fill_caps = True
    for pts in cac:
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for j, (q, r) in enumerate(pts): sp.points[j].co = (*q, 1); sp.points[j].radius = r
    ob = bpy.data.objects.new(ten, cu); s.collection.objects.link(ob); bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.convert(target='MESH'); ob = bpy.context.view_layer.objects.active; ob.name = ob.data.name = ten
    for p in ob.data.polygons: p.use_smooth = True
    m = bpy.data.materials.new(ten); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*MAU[ten], 1); b.inputs['Roughness'].default_value = .28; b.inputs['Coat Weight'].default_value = .8; b.inputs['Coat Roughness'].default_value = .12
    ob.data.materials.append(m); mach.append(ob)
    print('KQ %s · %d nhánh · %d mặt' % (ten, len(cac), len(ob.data.polygons)))

# ---------- ảnh xem thử: nền tối như sân khấu ----------
m = o.data.materials[0]; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
for kk in ('Roughness', 'Metallic'):
    for l in list(b.inputs[kk].links): m.node_tree.links.remove(l)
b.inputs['Roughness'].default_value = .32; b.inputs['Metallic'].default_value = 0; b.inputs['Coat Weight'].default_value = .6; b.inputs['Coat Roughness'].default_value = .15
T.anh(ra, 'xem_ngoai', (0, -1, 0), px=64, mau=1)
s.world.node_tree.nodes['Background'].inputs[0].default_value = (.012, .006, .008, 1); s.world.node_tree.nodes['Background'].inputs[1].default_value = 1
s.view_settings.exposure = .8; s.render.resolution_x = s.render.resolution_y = 900; s.cycles.samples = 40; bpy.ops.render.render(write_still=True)
cam = s.camera; d = Vector((.75, -.6, .15)).normalized(); cam.location = Vector((0, 0, .5)) + d * 4; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = str(ra / 'xem_ngoai_ben.png'); bpy.ops.render.render(write_still=True)

m2 = bpy.data.materials.new('ngoai'); o.data.materials.clear(); o.data.materials.append(m2)
glb = ra / 'tim_nguoi_ngoai.glb'
bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_animations=False, export_yup=True, export_texcoords=True, export_materials='PLACEHOLDER')
print('KQ ngoài · %d mặt tim + %d mặt mạch · %.2f MB' % (len(o.data.polygons), sum(len(x.data.polygons) for x in mach), glb.stat().st_size / 1048576))
