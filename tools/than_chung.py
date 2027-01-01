"""BẢN KHAI của bài thận 11-26 cho các công cụ Vật mẫu (tools/vat_mau_*.py --bai=than_chung) + phần dùng chung của các tập lệnh than_*.py: bảng mảnh, vật liệu, xuất GLB, ảnh, mặt nạ.
Bài này không có nhịp: không khai MOC, hinh_the. Có nửa vỏ úp lên mở như bìa sách: khai MO_NAP."""
import json
import struct
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

SSD = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc'); KHO_GOC = SSD / 'kho_sinh_20261222'
KHO = SSD / '_tk_runs/20261231_0946_lam_dep_11_26'  # lượt làm đẹp 31/12 (lượt chạy thử trước: 20261231_0012_bai_11_26_than, giữ nguyên); mọi tệp trung gian nằm ở KHO/vat_mau/<vật>/, không ghi vào kho gốc
THU_MUC_APP, TEN_SAO_LUU, VAT = 's11_bai_tiet', 'than_11-26', ['he_tiet_nieu', 'than_cat', 'nephron', 'gan_tuy']
TEP_MAT_NA = 'src/lessons/s11_bai_tiet/mat_na.js'
CO_VAN = ['he_tiet_nieu', 'than_cat', 'nephron', 'gan_tuy']  # vật đã nướng vân mô (31/12: đủ bốn vật)
TAM_TIA = (.02, .52)  # tâm bể thận (ngang, cao) của than_cat: sọc phần tuỷ dồn về đây
MO_NAP = {'vat': 'than_cat', 'manh': 'nua_truoc', 'goc': 118, 'truc': 'z'}  # nắp: mảnh, góc mở tối đa (độ), trục đứng ở mép trái của mảnh; trùng K.nap của web
TI_LE = {'he_tiet_nieu': 2.3}  # quả thận ở vật này nhỏ hơn ở than_cat 2,3 lần (cả vật = 1): vân mô mịn theo cho cùng cỡ thật
MAT_CAT = {'nephron': -.0211}  # mặt cắt mở ống nằm ở y này: vân nướng tô riêng mép cắt của thành ống
AO_RIENG = {'than_cat': ['nua_truoc', 'soi']}  # mảnh che tạm: nướng bóng khuất riêng, nếu không mặt cắt bị tối và in vết sỏi
DO, XANH, VANG = (.74, .13, .12), (.17, .28, .62), (.80, .60, .27)
MANH = {  # id: (tên hiện, loại mô, màu nền hiển thị)
    'than_phai': ('Thận phải', 'vo_than', (.60, .20, .17)), 'than_trai': ('Thận trái', 'vo_than', (.60, .20, .17)),
    'dong_mach': ('Động mạch', 'mach_do', DO), 'tinh_mach': ('Tĩnh mạch', 'mach_xanh', XANH),
    'nieu_quan_phai': ('Niệu quản phải', 'co_tron', (.80, .52, .42)), 'nieu_quan_trai': ('Niệu quản trái', 'co_tron', (.80, .52, .42)), 'bang_quang': ('Bàng quang', 'bong', (.74, .42, .35)),
    'nua_truoc': ('Nửa thận phía trước', 'vo_than', (.60, .20, .17)), 'mat_ngoai': ('Mặt ngoài quả thận', 'vo_than', (.56, .18, .15)), 'phan_vo': ('Phần vỏ', 'vo', (.80, .42, .32)), 'phan_tuy': ('Phần tuỷ', 'tuy', (.62, .16, .17)),
    'be_than': ('Bể thận', 'be', (.93, .80, .56)), 'nieu_quan': ('Niệu quản', 'be', VANG), 'soi': ('Sỏi thận', 'soi', (.42, .33, .20)),
    'dm_den': ('Tiểu động mạch đến', 'mao_do', DO), 'dm_di': ('Tiểu động mạch đi', 'mao_do', (.70, .22, .30)), 'quan_cau': ('Quản cầu', 'mao_do', (.82, .20, .18)),
    'nang_bowman': ('Nang Bowman', 'nang', (.62, .36, .25)), 'ong_than': ('Ống thận', 'ong', (.62, .31, .27)), 'ong_gop': ('Ống góp', 'gop', (.64, .45, .20)), 'mao_mach': ('Mao mạch quanh ống thận', 'mao_xanh', (.36, .20, .50)),
    'gan': ('Gan', 'gan', (.50, .17, .13)), 'tui_mat': ('Túi mật', 'mat', (.36, .50, .24)), 'tuy_tang': ('Tuỵ', 'tuy_tang', (.80, .52, .33)), 'ta_trang': ('Tá tràng', 'ruot', (.72, .36, .31)), 'mach_noi': ('Mạch máu nối tuỵ với gan', 'mach_xanh', (.40, .24, .56)),
}
# loại mô → nhám, mức tô màu chức năng, độ sáng chuẩn của nền. PHẢI trùng MO_SO của khai_san.js (dev/vat_mau_loai_mo.test.py than_chung …)
MO_SO = {'vo_than': (.38, 0, .16), 'vo': (.44, 0, .26), 'tuy': (.55, 0, .14), 'be': (.30, 0, .55), 'mach_do': (.30, .85, .36), 'mach_xanh': (.30, .85, .36), 'soi': (.55, 0, .40), 'bong': (.34, 0, .30), 'co_tron': (.36, 0, .30), 'mao_do': (.32, .85, .36), 'mao_xanh': (.32, .85, .36), 'nang': (.36, 0, .30), 'ong': (.38, 0, .26), 'gop': (.40, 0, .30), 'gan': (.27, 0, .06), 'mat': (.24, 0, .10), 'tuy_tang': (.40, 0, .32), 'ruot': (.32, 0, .24)}
# chất liệu nướng: loại mô → (kiểu ở vat_mau_chat_lieu.py, màu chính, màu phụ, vệt sáng, nhám, nổi)
MO = {
    'vo_than': ('vo_than', '#6b2f22', '#4a1c14', '#875041', .34, .16), 'vo': ('hat_min', '#b5644d', '#96483a', '#cf8468', .42, .20), 'tuy': ('tia', '#8a2a2a', '#641a1e', '#9f4038', .55, .08),
    'be': ('mach', '#e6c79c', '#cfa06f', '#f7e7cd', .30, .28), 'mach_do': ('mach', '#d6a093', '#b97468', '#ecc9bd', .30, .26), 'mach_xanh': ('mach', '#b9b3c4', '#948ca6', '#d8d4e0', .30, .26), 'soi': ('hat_min', '#6b5432', '#3f301b', '#a88d58', .55, .60),
    'co_tron': ('co_tron', '#b9796a', '#8f5148', '#dba896', .36, .30), 'bong': ('co_tron', '#b57466', '#874a43', '#d9a493', .34, .34),
    'mao_do': ('noi_mo', '#d6a093', '#a86558', '#ecc9bd', .32, .24), 'mao_xanh': ('noi_mo', '#b9b3c4', '#857c98', '#d8d4e0', .32, .24),
    'ong': ('te_bao', '#a35d54', '#74373a', '#d39584', .38, .26, 74, .40), 'gop': ('te_bao', '#a67a3e', '#734d22', '#c09a5e', .40, .20, 88, .26), 'nang': ('te_bao', '#a56d4e', '#70422d', '#d3a37d', .36, .26, 40),
    'gan': ('gan', '#50291e', '#361911', '#724732', .27, .12), 'mat': ('bao', '#5a6428', '#3a441a', '#7f8a45', .24, .10), 'tuy_tang': ('goc', '#ffffff', '#8c3438', '#7a1f28', .34, .24), 'ruot': ('ruot', '#bd6f64', '#8c4042', '#e2a698', .32, .26),
}


TM = KHO_GOC / 'vat_mau/tuy_mieng'; VAN_GOC = {'gan_tuy': {'tuy_tang': (str(TM / 'tuy_mau.png'), None, .95, 1.1)}}  # tuỵ giữ vân màu của mẫu S39: thân màu thịt, ống tuỵ vàng nhạt


def loai_mo(vat, id_): return MANH[id_][1]


def trong_khi_chay(vat, id_):  # mạch trong mờ khi hạt chạy; trùng K.trongKhiChay
    return vat == 'nephron' and id_ in ('dm_den', 'dm_di', 'quan_cau', 'mao_mach') or vat == 'gan_tuy' and id_ in ('mach_noi', 'gan') or vat == 'he_tiet_nieu' and id_ in ('nieu_quan_phai', 'nieu_quan_trai', 'bang_quang')


def dau():
    bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene


def vat_lieu(id_):
    m = bpy.data.materials.get(id_) or bpy.data.materials.new(id_); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); c = [v ** 2.2 for v in MANH[id_][2]]
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = MO_SO[MANH[id_][1]][0]; b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .2; m.diffuse_color = (*c, 1); return m


def hop(ds):  # đo từ đỉnh thật: bound_box của Blender chưa cập nhật ngay sau khi đổi lưới
    import numpy as np
    P = []
    for o in ds: a = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', a); M = np.array(o.matrix_world); P.append(a.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3])
    P = np.concatenate(P); return Vector(P.min(0).tolist()), Vector(P.max(0).tolist())


def nap_goc(ma):
    """nạp một mẫu của kho, bỏ cây nút, gộp hết thành một lưới đã áp phép dời (chỉ đọc kho)"""
    s = bpy.context.scene; cu = set(s.objects); bpy.ops.import_scene.gltf(filepath=str(KHO_GOC / 'chuan' / (ma + '.glb'))); moi = [o for o in s.objects if o not in cu]; ds = [o for o in moi if o.type == 'MESH']
    for o in ds: mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
    for o in moi:
        if o.type != 'MESH': bpy.data.objects.remove(o)
    for o in ds: o.data.transform(o.matrix_world); o.matrix_world.identity(); o.data.materials.clear() if False else None
    return ds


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
    if id_ in MANH: o.data.materials.append(vat_lieu(id_))
    return o


def nap_tuy_mieng(*ids):
    """mảnh sạch dùng chung, dựng bằng tools/vat_mau_tuy_mieng.py"""
    with bpy.data.libraries.load(str(TM / 'tuy_mieng.blend')) as (vao, r): r.objects = [n for n in vao.objects if n in ids]
    ra = {}
    for o in r.objects: bpy.context.scene.collection.objects.link(o); ra[o.name.split('.')[0]] = o
    return [ra[i] for i in ids]


def xuat(vat, nguon, dai_that_m, an=(), bien=None, giu_uv=()):
    """chuẩn hoá: cạnh dài nhất = 1, giữa theo ngang, đáy ở z = 0; xuất GLB; đo lại từ tệp. an: mảnh ẩn (không tính vào hộp chuẩn hoá). bien = (k, (cx, cy, đáy)): giữ đúng phép dời của lần dựng trước, để đường chảy và điểm neo không xê dịch"""
    s = bpy.context.scene; ds = [o for o in s.objects if o.type == 'MESH']; lo, hi = hop([o for o in ds if o.name not in an]); k = 1 / max(hi - lo); c = (lo + hi) / 2
    if bien: k, c, lo = bien[0], Vector(bien[1]), Vector(bien[1])
    for o in ds:
        o.data.transform(o.matrix_world); o.matrix_world.identity(); o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation(-Vector((c.x, c.y, lo.z))))
        for p in o.data.polygons: p.use_smooth = True
        while o.data.uv_layers and o.name not in giu_uv: o.data.uv_layers.remove(o.data.uv_layers[0])
        for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
        if not o.data.materials or not o.data.materials[0]: o.data.materials.append(vat_lieu(o.name))
    bpy.context.view_layer.update(); ra = KHO / 'vat_mau' / vat; ra.mkdir(parents=True, exist_ok=True); glb = ra / (vat + '.glb'); bpy.ops.wm.save_as_mainfile(filepath=str(ra / (vat + '.blend')))
    bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_animations=False, export_yup=True); d = glb.read_bytes(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n])
    nut = {x['name']: sum(j['accessors'][p['indices']]['count'] // 3 for p in j['meshes'][x['mesh']]['primitives']) for x in j['nodes'] if 'mesh' in x}; la = sorted(set(nut) - set(MANH))
    (ra / 'vat_mau.json').write_text(json.dumps({'vat': vat, 'bien': {'k': k, 'c': [c.x, c.y, lo.z]}, 'dai_that_m': dai_that_m, 'nguon': nguon, 'manh': [{'id': i, 'ten': MANH[i][0], 'loai': MANH[i][1], 'tam_giac': t} for i, t in sorted(nut.items()) if i in MANH]}, ensure_ascii=False, indent=1), encoding='utf-8')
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
