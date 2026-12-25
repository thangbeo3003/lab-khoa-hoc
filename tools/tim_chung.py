"""Dùng chung cho bốn quả tim bài 11-23: bảng mảnh, vật liệu, xuất GLB + chỉ mục, ảnh xem thử. Chạy trong Blender."""
import json
import struct
from pathlib import Path

import bpy
from mathutils import Vector

KHO = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/kho_sinh_20261222')
# id: (tên hiện, nhóm, màu nền). Màu nền theo bên tim để đọc được khi chưa có dòng máu; web tô lại theo model.
CO, PHAI, TRAI, PHA, VAN, CAT = (.62, .20, .17), (.20, .33, .62), (.74, .13, .12), (.45, .16, .42), (.93, .84, .66), (.86, .47, .42)
MANH = {
    'thanh_co': ('Thành cơ tâm thất', 'co', CO), 'mat_cat': ('Mặt cắt cơ tim', 'co', CAT), 'vach_lien_that': ('Vách liên thất', 'vach', (.97, .72, .36)),
    'vach_lien_nhi': ('Vách liên nhĩ', 'vach', (.97, .72, .36)),
    'tam_nhi_phai': ('Tâm nhĩ phải', 'ngan', PHAI), 'tam_that_phai': ('Tâm thất phải', 'ngan', (.27, .40, .68)),
    'tam_nhi_trai': ('Tâm nhĩ trái', 'ngan', TRAI), 'tam_that_trai': ('Tâm thất trái', 'ngan', (.80, .20, .17)),
    'dong_mach_chu': ('Động mạch chủ', 'mach', (.80, .10, .10)), 'dong_mach_phoi': ('Động mạch phổi', 'mach', (.16, .29, .66)),
    'tinh_mach_chu_tren': ('Tĩnh mạch chủ trên', 'mach', (.14, .24, .52)), 'tinh_mach_chu_duoi': ('Tĩnh mạch chủ dưới', 'mach', (.14, .24, .52)),
    'tinh_mach_phoi': ('Tĩnh mạch phổi', 'mach', (.86, .24, .20)),
    'van_ba_la': ('Van ba lá', 'van', VAN), 'van_hai_la': ('Van hai lá', 'van', VAN), 'van_dong_mach': ('Van động mạch', 'van', VAN), 'van_nhi_that': ('Van nhĩ thất', 'van', VAN),
    'tam_nhi': ('Tâm nhĩ', 'ngan', PHAI), 'tam_that': ('Tâm thất', 'ngan', (.27, .40, .68)), 'xoang_tinh_mach': ('Xoang tĩnh mạch', 'mach', (.14, .24, .52)),
    'hanh_dong_mach': ('Hành động mạch', 'mach', (.20, .34, .70)), 'dong_mach_bung': ('Động mạch bụng', 'mach', (.16, .29, .66)),
    'tam_that_chung': ('Tâm thất', 'ngan', PHA), 'than_dong_mach': ('Thân động mạch', 'mach', (.52, .16, .40)),
    'ong_tim': ('Ống tim', 'ngan', (.55, .62, .36)), 'dong_mach_dau': ('Động mạch', 'mach', (.62, .68, .40)), 'lo_tim': ('Lỗ tim', 'van', VAN),
}

RIENG = {}  # ghi đè tên, màu theo từng quả tim: {id: (tên, màu)}
# Loại mô của từng mảnh và số chất liệu: nhám, mức tô màu chức năng lên nền mô, độ sáng chuẩn của nền. PHẢI trùng LOAI_MO, MO_SO trong src/lessons/s11_tuan_hoan/san_3d.js.
MO_SO = {'co': (.44, 0, .10), 'cat': (.5, 0, .22), 'ngan': (.3, .8, .11), 'mach': (.36, .82, .36), 'van': (.3, 0, .7), 'con_trung': (.4, 0, .5)}


def loai_mo(vat, id_):
    if id_.startswith(('van', 'lo_')): return 'van'
    if id_ == 'mat_cat' or id_.startswith('vach'): return 'cat'
    if vat == 'tim_con_trung': return 'con_trung'
    return MANH[id_][1] if MANH[id_][1] in ('ngan', 'mach') else 'co'



def vat_lieu(id_):
    m = bpy.data.materials.get(id_) or bpy.data.materials.new(id_)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    c = [v ** 2.2 for v in (RIENG[id_][1] if id_ in RIENG else MANH[id_][2])]
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .42
    m.diffuse_color = (*c, 1); m.use_backface_culling = False
    return m


def hop(ds):
    P = [o.matrix_world @ Vector(c) for o in ds for c in o.bound_box]
    return Vector([min(p[i] for p in P) for i in range(3)]), Vector([max(p[i] for p in P) for i in range(3)])


def tach_theo_nhan(o, nhan):
    """nhan: id cho từng mặt → mỗi id một vật riêng, tên = id."""
    ids = sorted(set(nhan)); me = o.data; me.materials.clear()
    for i in ids: me.materials.append(vat_lieu(i))
    chi = {i: k for k, i in enumerate(ids)}
    me.polygons.foreach_set('material_index', [chi[n] for n in nhan]); me.update()
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='MATERIAL'); bpy.ops.object.mode_set(mode='OBJECT')
    for x in bpy.context.selected_objects:
        id_ = x.material_slots[x.data.polygons[0].material_index].material.name if len(x.material_slots) > 1 else x.material_slots[0].material.name
        x.name = x.data.name = id_


def xuat(vat, nguon, dai_that_m):
    s = bpy.context.scene; ds = [o for o in s.objects if o.type == 'MESH']
    lo, hi = hop(ds); k = 1 / max(hi - lo); c = (lo + hi) / 2
    for o in ds:
        o.data.transform(o.matrix_world); o.matrix_world.identity()
        o.data.transform(__import__('mathutils').Matrix.Scale(k, 4) @ __import__('mathutils').Matrix.Translation(-Vector((c.x, c.y, lo.z))))
        for p in o.data.polygons: p.use_smooth = True
    bpy.context.view_layer.update()
    ra = KHO / 'vat_mau' / vat; ra.mkdir(parents=True, exist_ok=True); glb = ra / (vat + '.glb')
    bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_animations=False, export_yup=True)
    d = glb.read_bytes(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n])
    nut = {x['name'] for x in j['nodes'] if 'mesh' in x}; tam = sum(j['accessors'][p['indices']]['count'] // 3 for m in j['meshes'] for p in m['primitives'])
    la = sorted(nut - set(MANH))
    cm = {'vat': vat, 'bien': {'k': k, 'c': [c.x, c.y, lo.z]}, 'dai_that_m': dai_that_m, 'nguon': nguon, 'manh': [{'id': o.name, 'ten': RIENG[o.name][0] if o.name in RIENG else MANH[o.name][0], 'nhom': MANH[o.name][1], 'tam': [round(v, 4) for v in sum((Vector(q) for q in o.bound_box), Vector()) / 8]} for o in ds if o.name in MANH]}
    (ra / 'vat_mau.json').write_text(json.dumps(cm, ensure_ascii=False, indent=1), encoding='utf-8')
    print('KIEM %s · %d mảnh %s · tên lạ %s · %d tam giác · %.2f MB → %s' % (vat, len(nut), sorted(nut), la, tam, len(d) / 1048576, 'TRƯỢT' if la or len(nut) != len(ds) else 'ĐẠT'))
    return ra


def anh(ra, ten, huong=(0, -1, 0), cong=1.12, px=1000, mau=24):
    """Ảnh Cycles nhẹ: một đèn chính, một đèn viền, nền xám nhạt."""
    s = bpy.context.scene; ds = [o for o in s.objects if o.type == 'MESH']; lo, hi = hop(ds); c = (lo + hi) / 2; d = Vector(huong).normalized()
    cam = bpy.data.objects.get('may_quay')
    if not cam:
        cam = bpy.data.objects.new('may_quay', bpy.data.cameras.new('may_quay')); s.collection.objects.link(cam)
        for i, (p, e, r) in enumerate((((-1.6, -2.4, 2.4), 95, 1.6), ((2.4, -1.4, .8), 30, 2), ((.6, 2.4, 2.2), 70, 1.2))):
            L = bpy.data.lights.new('d%d' % i, 'AREA'); L.energy = e; L.size = r; lo_ = bpy.data.objects.new('d%d' % i, L); s.collection.objects.link(lo_)
            lo_.location = c + Vector(p); lo_.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
        w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.80, .83, .88, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
    s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(hi - lo) * cong; cam.data.clip_start = .01
    cam.location = c + d * 4; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    s.render.engine = 'CYCLES'; s.cycles.samples = mau; s.cycles.use_denoising = True; s.cycles.max_bounces = 4; s.view_settings.view_transform = 'Standard'
    try:
        p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
        for x in p.devices: x.use = True
        s.cycles.device = 'GPU'
    except Exception as e: print('GPU', e)
    s.render.resolution_x = s.render.resolution_y = px; s.render.filepath = str(ra / ('%s.png' % ten)); bpy.ops.render.render(write_still=True)
