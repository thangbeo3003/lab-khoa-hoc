"""Vật mẫu môn Sinh: mẫu đã chuẩn hoá trong kho → GLB tách mảnh CÓ TÊN + chỉ mục vat_mau.json + ảnh 2D chính diện + mốc ảnh.
22/12/2026 · quy trình ở DEFINE_HUONG_3D_SINH.md mục 3a, kho ở KHO_TAI_SAN_SINH.md.

Chạy (từ app/):  bash tools/chay_blender.sh tools/vat_mau_tu_kho.py tools/vat_mau/<vật>.json [thư mục ra]
Tệp khai <vật>.json: {"ma": "S09", "vat": "gan", "manh": [{"tu": "liver", "id": "gan", "ten": "Gan", "nhom": "tieu_hoa", "chuc_nang": "…"}, …]}
  "nhin" (tuỳ chọn): "x", "-x", "y", "-y" = hướng máy quay nhìn của ảnh 2D chính diện.
  "tu": đoạn chữ có trong tên mảnh gốc (xem chuan/Sxx.json); nhiều mảnh gốc cùng "id" thì gộp làm một.
Dừng với mã lỗi nếu còn mảnh gốc chưa khai, hoặc mảnh khai không tìm thấy: không xuất tệp thiếu tên.
"""
import json
import struct
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

KHO = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/kho_sinh_20261222')
a = sys.argv[sys.argv.index('--') + 1:]
khai = json.loads(Path(a[0]).read_text(encoding='utf-8'))
ra = Path(a[1]) if len(a) > 1 else KHO / 'vat_mau' / khai['vat']
ra.mkdir(parents=True, exist_ok=True)
nguon = {x['ma']: x for x in json.loads((KHO / 'danh_muc.json').read_text(encoding='utf-8'))}[khai['ma']]

bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=str(KHO / 'chuan' / (khai['ma'] + '.glb')))
luoi = [o for o in s.objects if o.type == 'MESH']
nhom, chua_khai = {}, []
for o in luoi:
    m = next((k for k in khai['manh'] if k['tu'] in o.name), None)
    (nhom.setdefault(m['id'], []) if m else chua_khai).append(o)
thieu = [k['id'] for k in khai['manh'] if k['id'] not in nhom]
if chua_khai or thieu:
    print('LOI mảnh gốc chưa khai:', [o.name for o in chua_khai], '· mảnh khai không tìm thấy:', thieu)
    sys.exit(1)
for o in luoi:  # bỏ cây nút cũ, giữ vị trí thế giới
    mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
for id_, ds in nhom.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in ds: o.select_set(True)
    bpy.context.view_layer.objects.active = ds[0]
    if len(ds) > 1: bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')  # tâm mảnh = tâm hộp: hướng "tách rời" tính từ đây
    ds[0].name = id_; ds[0].data.name = id_
for o in list(s.objects):
    if o.type != 'MESH': bpy.data.objects.remove(o)
manh = {o.name: o for o in s.objects}
glb = ra / (khai['vat'] + '.glb')
bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88, export_animations=False, export_yup=True)

P = [o.matrix_world @ Vector(c) for o in manh.values() for c in o.bound_box]
lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)])
c = (lo + hi) / 2; R = (hi - lo).length / 2
cam = bpy.data.objects.new('may_quay', bpy.data.cameras.new('may_quay')); s.collection.objects.link(cam); s.camera = cam
kt = hi - lo
nhin = {'x': Vector((1, 0, 0)), '-x': Vector((-1, 0, 0)), 'y': Vector((0, 1, 0)), '-y': Vector((0, -1, 0))}[khai.get('nhin') or ('-x' if kt.x < kt.y else 'y')]  # hướng nhìn: mặc định dọc theo chiều mỏng hơn để thấy mặt rộng; mặt trước hay sau thì khai "nhin"
cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(kt.z, kt.y if abs(nhin.x) else kt.x) * 1.12; cam.location = c - nhin * R * 4; cam.rotation_euler = nhin.to_track_quat('-Z', 'Y').to_euler()
s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.show_cavity = True; s.view_settings.view_transform = 'Standard'
s.display.shading.color_type = 'TEXTURE' if any(i.size[0] for i in bpy.data.images) else 'MATERIAL'
s.render.resolution_x = 1200; s.render.resolution_y = 1200; s.render.film_transparent = True
s.render.filepath = str(ra / (khai['vat'] + '_2d.png')); bpy.ops.render.render(write_still=True)
bpy.context.view_layer.update()
moc = {}
for id_, o in manh.items():
    v = world_to_camera_view(s, cam, o.matrix_world.translation)
    moc[id_] = [round(v.x, 4), round(1 - v.y, 4)]  # gốc ảnh ở góc trên trái, 0–1
(ra / 'moc_anh.json').write_text(json.dumps({'anh': khai['vat'] + '_2d.png', 'moc': moc}, ensure_ascii=False, indent=1), encoding='utf-8')

ghi_cong = '%s · %s · %s · %s' % (nguon['ten'], nguon['tac_gia'], nguon['giay_phep'], nguon['url'])
if nguon.get('ghi_cong_them'): ghi_cong += ' · ' + nguon['ghi_cong_them']
chi_muc = {'vat': khai['vat'], 'ma_kho': khai['ma'], 'dai_that_m': nguon['dai_that_m'], 'nguon': ghi_cong, 'da_doi': 'chuẩn hoá tỉ lệ, giảm lưới, gộp và đặt tên mảnh',
           'manh': [{'id': k['id'], 'ten': k['ten'], 'nhom': k['nhom'], 'chuc_nang': k.get('chuc_nang', ''), 'tam': [round(v, 4) for v in manh[k['id']].matrix_world.translation]} for k in khai['manh']]}
(ra / 'vat_mau.json').write_text(json.dumps(chi_muc, ensure_ascii=False, indent=1), encoding='utf-8')

d = glb.read_bytes(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n])  # đọc lại tệp vừa xuất, không tin bộ nhớ
nut = {x['name'] for x in j['nodes'] if 'mesh' in x}; ids = {k['id'] for k in khai['manh']}
tam = sum(len(o.data.loop_triangles) or (o.data.calc_loop_triangles() or len(o.data.loop_triangles)) for o in manh.values())
thieu_ten = [k['id'] for k in khai['manh'] if not k.get('ten') or not k.get('nhom')]
dat = nut == ids and not thieu_ten
print('KIEM %s · mảnh GLB %d · mảnh chỉ mục %d · chỉ có ở GLB %s · chỉ có ở chỉ mục %s · thiếu tên/nhóm %s · %d tam giác · %.2f MB → %s'
      % (khai['vat'], len(nut), len(ids), sorted(nut - ids), sorted(ids - nut), thieu_ten, tam, len(d) / 1048576, 'ĐẠT' if dat else 'TRƯỢT'))
sys.exit(0 if dat else 1)
