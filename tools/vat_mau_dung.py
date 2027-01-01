"""BỘ MÁY VẬT MẪU · hàm dựng hình dùng chung (tách từ than_chung.py, bài thận): nạp mẫu kho, hàn, tách, giảm lưới, ống, xuất GLB chuẩn hoá, ảnh Cycles.
Bản khai của bài gọi: import vat_mau_dung as D; from vat_mau_dung import *; D.dat(sys.modules[__name__]). Bản khai phải có KHO, MANH {id: (tên, loại mô, màu)}, MO_SO."""
import json
import struct
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

SSD = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc'); KHO_GOC = SSD / 'kho_sinh_20261222'; K = None


def dat(khai):
    global K; K = khai


def dau():
    bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene


def vat_lieu(id_):
    m = bpy.data.materials.get(id_) or bpy.data.materials.new(id_); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); c = [v ** 2.2 for v in K.MANH[id_][2]]
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = K.MO_SO[K.MANH[id_][1]][0]; b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .2; m.diffuse_color = (*c, 1); return m


def hop(ds):  # đo từ đỉnh thật: bound_box của Blender chưa cập nhật ngay sau khi đổi lưới
    import numpy as np
    P = []
    for o in ds: a = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', a); M = np.array(o.matrix_world); P.append(a.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3])
    P = np.concatenate(P); return Vector(P.min(0).tolist()), Vector(P.max(0).tolist())


def nap_goc(ma, giu_vl=False):
    """nạp một mẫu của kho, bỏ cây nút, gộp hết thành một lưới đã áp phép dời (chỉ đọc kho)"""
    s = bpy.context.scene; cu = set(s.objects); bpy.ops.import_scene.gltf(filepath=str(KHO_GOC / 'chuan' / (ma + '.glb'))); moi = [o for o in s.objects if o not in cu]; ds = [o for o in moi if o.type == 'MESH']
    for o in ds: mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
    for o in moi:
        if o.type != 'MESH': bpy.data.objects.remove(o)
    for o in ds: o.data.transform(o.matrix_world); o.matrix_world.identity(); None if giu_vl else o.data.materials.clear()
    return ds


def nap_tuy_mieng(*ids):
    """mảnh sạch dùng chung, dựng bằng tools/vat_mau_tuy_mieng.py: tuy_tang, tui_mat (S39), mieng, rang (S38)"""
    with bpy.data.libraries.load(str(KHO_GOC / 'vat_mau/tuy_mieng/tuy_mieng.blend')) as (vao, r): r.objects = [n for n in vao.objects if n in ids]
    ra = {}
    for o in r.objects: bpy.context.scene.collection.objects.link(o); ra[o.name.split('.')[0]] = o
    return [ra[i] for i in ids]


def chon(ds):
    bpy.ops.object.select_all(action='DESELECT')
    for o in ds: o.select_set(True)
    bpy.context.view_layer.objects.active = ds[0]


def gop(ds, id_):
    chon(ds)
    if len(ds) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = o.data.name = id_; return o


def han(o, nguong=.0005):
    chon([o]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=nguong); bpy.ops.object.mode_set(mode='OBJECT')
    if o.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()


def tach_roi(o):
    chon([o]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT'); return list(bpy.context.selected_objects)


def tach_theo_nhan(o, nhan):
    """nhan: id cho từng mặt ('' = bỏ) → mỗi id một vật riêng, tên = id"""
    ids = sorted(set(nhan)); me = o.data; me.materials.clear()
    for i in ids: me.materials.append(vat_lieu(i) if i else bpy.data.materials.new('_bo'))
    me.polygons.foreach_set('material_index', [ids.index(n) for n in nhan]); me.update(); chon([o])
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='MATERIAL'); bpy.ops.object.mode_set(mode='OBJECT'); ra = {}
    for x in list(bpy.context.selected_objects):
        id_ = x.material_slots[x.data.polygons[0].material_index if len(x.material_slots) > 1 else 0].material.name if len(x.data.polygons) else '_bo'
        if id_.startswith('_bo'): bpy.data.objects.remove(x); continue
        x.data.materials.clear(); x.data.materials.append(vat_lieu(id_)); x.name = x.data.name = id_; ra[id_] = x
    return ra


def giam(o, so_tam):
    o.data.calc_loop_triangles(); n = len(o.data.loop_triangles)
    if n <= so_tam: return
    chon([o]); m = o.modifiers.new('g', 'DECIMATE'); m.ratio = so_tam / n; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='g')


def ong(id_, P, r, canh=14, dau_kin=True, mau_=6):
    """ống tròn đặc chạy qua các điểm P [(x, y, z[, bán kính])], cong mượt"""
    c = bpy.data.curves.new(id_, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = max(1, canh // 4 - 1); c.resolution_u = mau_; c.use_fill_caps = dau_kin; s = c.splines.new('BEZIER'); s.bezier_points.add(len(P) - 1)
    for b, p in zip(s.bezier_points, P): b.co = p[:3]; b.radius = p[3] if len(p) > 3 else r; b.handle_left_type = b.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(id_, c); bpy.context.scene.collection.objects.link(o); chon([o]); bpy.ops.object.convert(target='MESH'); o = bpy.context.view_layer.objects.active; o.data.materials.clear(); o.name = o.data.name = id_
    if id_ in K.MANH: o.data.materials.append(vat_lieu(id_))
    return o


def xuat(vat, nguon, dai_that_m, an=(), bien=None, giu_uv=False, sau=None):
    """chuẩn hoá: cạnh dài nhất = 1, giữa theo ngang, đáy ở z = 0; xuất GLB; đo lại từ tệp. an: mảnh ẩn (không tính vào hộp chuẩn hoá). bien = (k, (cx, cy, đáy)): giữ đúng phép dời của lần dựng trước, để đường chảy và điểm neo không xê dịch"""
    s = bpy.context.scene; ds = [o for o in s.objects if o.type == 'MESH']; lo, hi = hop([o for o in ds if o.name not in an]); k = 1 / max(hi - lo); c = (lo + hi) / 2
    if bien: k, c, lo = bien[0], Vector(bien[1]), Vector(bien[1])
    for o in ds:
        o.data.transform(o.matrix_world); o.matrix_world.identity(); o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation(-Vector((c.x, c.y, lo.z))))
        for p in o.data.polygons: p.use_smooth = True
        while o.data.uv_layers and not giu_uv: o.data.uv_layers.remove(o.data.uv_layers[0])
        for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
        if not o.data.materials or not o.data.materials[0]: o.data.materials.append(vat_lieu(o.name))
    if sau: sau(k, (c.x, c.y, lo.z))  # việc làm sau khi chuẩn hoá: thêm hình đích (hình đích không theo phép dời của lưới)
    bpy.context.view_layer.update(); ra = K.KHO / 'vat_mau' / vat; ra.mkdir(parents=True, exist_ok=True); glb = ra / (vat + '.glb'); bpy.ops.wm.save_as_mainfile(filepath=str(ra / (vat + '.blend')))
    bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_animations=False, export_yup=True); d = glb.read_bytes(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n])
    nut = {x['name']: sum(j['accessors'][p['indices']]['count'] // 3 for p in j['meshes'][x['mesh']]['primitives']) for x in j['nodes'] if 'mesh' in x}; la = sorted(set(nut) - set(K.MANH))
    (ra / 'vat_mau.json').write_text(json.dumps({'vat': vat, 'bien': {'k': k, 'c': [c.x, c.y, lo.z]}, 'dai_that_m': dai_that_m, 'nguon': nguon, 'manh': [{'id': i, 'ten': K.MANH[i][0], 'loai': K.MANH[i][1], 'tam_giac': t} for i, t in sorted(nut.items()) if i in K.MANH]}, ensure_ascii=False, indent=1), encoding='utf-8')
    print('KIEM %s · %d mảnh %s · tên lạ %s · %d tam giác · %.2f MB → %s' % (vat, len(nut), nut, la, sum(nut.values()), len(d) / 1048576, 'TRƯỢT' if la or sum(nut.values()) > 60000 else 'ĐẠT'), flush=True); return ra


def anh(ra, ten, huong=(0, -1, 0), cong=1.12, px=1000, mau=24, khung=None):
    """Ảnh Cycles nhẹ, cùng bộ đèn và khung với bài tim (tools/tim_chung.py). Khung lấy theo mọi lưới đang hiện, hoặc theo khung = (lo, hi)."""
    s = bpy.context.scene; ds = [o for o in s.objects if o.type == 'MESH' and not o.get('khong_khung')]; lo, hi = khung or hop(ds); c = (lo + hi) / 2; d = Vector(huong).normalized(); cam = bpy.data.objects.get('may_quay')
    if not cam:
        cam = bpy.data.objects.new('may_quay', bpy.data.cameras.new('may_quay')); s.collection.objects.link(cam)
        for i, (p, e, r) in enumerate((((-1.6, -2.4, 2.4), 95, 1.6), ((2.4, -1.4, .8), 30, 2), ((.6, 2.4, 2.2), 70, 1.2))):
            L = bpy.data.lights.new('d%d' % i, 'AREA'); L.energy = e; L.size = r; lo_ = bpy.data.objects.new('d%d' % i, L); s.collection.objects.link(lo_); lo_.location = c + Vector(p); lo_.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
        w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.80, .83, .88, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
    s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(hi - lo) * cong; cam.data.clip_start = .01; cam.location = c + d * 4; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    s.render.engine = 'CYCLES'; s.cycles.samples = mau; s.cycles.use_denoising = True; s.cycles.max_bounces = 4; s.view_settings.view_transform = 'Standard'
    try:
        p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
        for x in p.devices: x.use = True
        s.cycles.device = 'GPU'
    except Exception as e: print('GPU', e)
    s.render.resolution_x = s.render.resolution_y = px; s.render.filepath = str(ra / ('%s.png' % ten)); bpy.ops.render.render(write_still=True)


# ---------- hình từ trường khoảng cách (âm = bên trong), cho vật tự dựng ----------
def o_luoi(lo, hi, buoc):
    """lưới điểm lấy mẫu → (X, Y, Z)"""
    import numpy as np
    return np.meshgrid(*[np.arange(a, b, buoc, dtype=np.float32) for a, b in zip(lo, hi)], indexing='ij')


def bau_sdf(P, r, X, Y, Z):
    """ống tròn qua các điểm P [(x, y, z[, bán kính])]: bán kính đổi đều giữa hai điểm"""
    import numpy as np
    d = np.full(X.shape, 9., np.float32); P = [(*p[:3], p[3] if len(p) > 3 else r) for p in P]
    for a, b in zip(P, P[1:]):
        v = np.array(b[:3]) - np.array(a[:3]); t = np.clip(((X - a[0]) * v[0] + (Y - a[1]) * v[1] + (Z - a[2]) * v[2]) / max(1e-9, v @ v), 0, 1); d = np.minimum(d, np.sqrt((X - a[0] - v[0] * t) ** 2 + (Y - a[1] - v[1] * t) ** 2 + (Z - a[2] - v[2] * t) ** 2) - (a[3] + (b[3] - a[3]) * t))
    return d


def noi_muot(a, b, k):
    import numpy as np
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)


def tu_sdf(F, lo, buoc, ten, lam=2, cat_y=None, tam=None):
    """trường khoảng cách → lưới, làm mượt; cat_y: cắt phẳng bỏ phần y < cat_y, bịt mặt cắt; tam: giảm còn chừng ấy tam giác"""
    import bmesh
    import numpy as np
    import openvdb
    g = openvdb.FloatGrid(1.0); g.copyFromArray(np.clip(F, -buoc * 4, buoc * 4).astype(np.float32)); g.transform = openvdb.createLinearTransform(buoc); v, tri, quad = g.convertToPolygons(0., 0.); v = v + np.array(lo); me = bpy.data.meshes.new(ten); me.from_pydata(v.tolist(), [], quad.tolist() + tri.tolist()); me.update(); o = bpy.data.objects.new(ten, me); bpy.context.scene.collection.objects.link(o); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for _ in range(lam): bmesh.ops.smooth_vert(bm, verts=bm.verts[:], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    if cat_y is not None:
        r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, cat_y, 0), plane_no=(0, -1, 0), clear_outer=True); bmesh.ops.triangle_fill(bm, edges=[e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)], use_beauty=True, use_dissolve=False, normal=(0, -1, 0))
    bm.to_mesh(me); bm.free(); me.update()
    if tam: giam(o, tam)
    return o


def ten_mot(ds, id_):
    """gộp các lưới thành một mảnh có tên, đặt vật liệu hiển thị"""
    o = gop(ds if isinstance(ds, list) else [ds], id_); o.data.materials.clear(); o.data.materials.append(vat_lieu(id_)); return o


def soi_tru(ds, ten, canh=5):
    """nhiều sợi trụ nhỏ [(gốc, ngọn, bán kính)] trong một lưới: lông, vi nhung mao, tua"""
    import math
    vs, fs = [], []
    for a, b, r in ds:
        a, b = Vector(a), Vector(b); d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); n = len(vs)
        for q, k in ((a, 1), (b, .8)): vs += [tuple(q + (u * math.cos(2 * math.pi * i / canh) + w * math.sin(2 * math.pi * i / canh)) * r * k) for i in range(canh)]
        vs.append(tuple(b + d * r * .8)); fs += [(n + i, n + (i + 1) % canh, n + canh + (i + 1) % canh, n + canh + i) for i in range(canh)] + [(n + canh + i, n + canh + (i + 1) % canh, n + 2 * canh) for i in range(canh)]
    me = bpy.data.meshes.new(ten); me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new(ten, me); bpy.context.scene.collection.objects.link(o); return o
