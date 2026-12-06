"""Ảnh 2D Mưa acid (CHEM11-16) chiếu từ chính cảnh 3D (LOGIC_FINAL_SA_BAN mục 3b, chủ 05/12 chọn làm 11-16 theo 3b).

Nhập đúng hai GLB web đang dùng (assets/models/h11_mua_acid), trời HDR + nắng như 11-04 và 12-38, máy quay TRỰC GIAO chính diện
nâng EL độ. Xuất hai ảnh cùng một máy quay: giao thông thấp (ẩn Xe_2) và giao thông cao (hiện Xe_2, đúng như 3D đổi xe2.visible),
và moc_anh.json: vùng chạm Mon_*, neo thẻ Moc_Ten_*, miệng ống khói, ống xả xe, vùng mây, khối mưa, van, phễu, màn pH.
Ảnh có lề cảnh thật mỗi bên (3b.7); mốc tính trong khung chính W × H. Mã 2D chỉ đọc mốc, vẽ phần sống (khói, mây ngả màu, mưa, van, pH).

Chạy (từ app/):  bash tools/chay_blender.sh tools/render_mua_acid_2d.py [--thu] [--cycles]
Bản gốc PNG + .blend ở SSD blender_mua_acid_2d/.
"""
import json
import math
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

APP = Path(__file__).resolve().parent.parent
GLB = APP / 'assets/models/h11_mua_acid'
OUT = APP / 'assets/flat/h11_mua_acid'
SSD = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_mua_acid_2d')
TROI_HDR = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_boi_canh_lo_cao/nguon_poly_haven/kloofendal_48d_partly_cloudy_puresky_4k.hdr')
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
THU = '--thu' in ARGS
W, H = (1000, 600) if THU else (2000, 1200)  # tỉ lệ 5 : 3 như khung sơ đồ 1000 × 600 của so_do_2d.js
LE = (0.4, 0.3)  # lề cảnh thật mỗi bên (LOGIC_FINAL_SA_BAN 3b.7)
LX, LY = round(W * LE[0]), round(H * LE[1])
WF, HF = W + 2 * LX, H + 2 * LY
EL = 22  # độ nâng: thấy mặt đường, sân trạm hứng và miệng ống khói, mây vẫn nằm trong khung
VUNG = (0.03, 0.05, 0.97, 0.97)  # khung đặt món + mây + khối mưa trong ảnh chính
MON = ['nha_may', 'thap', 'tram', 'xe', 'bia_da']
XA = 8  # tầm nhìn sau món xa nhất (đơn vị 8 m): còn cây, phố gần; đồi xa cắt để không phủ kín trời
KM = 1 / 8
AN_2D = ('PhoXa',)  # khối phố xa: 3D thấy nhỏ dần theo phối cảnh và mờ sương; ảnh trực giao không thu nhỏ vật xa nên khối hộp xếp thành tường che nền
TROI_MAY = (0.52, 0.68, 0.93)  # trời máy quay nhìn thấy (trực giao chỉ nhìn một hướng, xuống dưới chân trời của HDR là màu đất sẫm): một màu sáng gần ANH_SANG.troi


def nap():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for t in ('thanh_pho_mua_acid.glb', 'boi_canh_mua_acid.glb'):
        bpy.ops.import_scene.gltf(filepath=str(GLB / t))
    for o in bpy.data.objects:
        if o.type == 'EMPTY' or o.name.startswith(AN_2D):
            o.hide_render = True
    bpy.context.view_layer.update()


def troi_nang(sc):
    w = bpy.data.worlds.new('Troi')
    w.use_nodes = True
    nt = w.node_tree
    env = nt.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(str(TROI_HDR), check_existing=True)
    nt.links.new(env.outputs['Color'], nt.nodes['Background'].inputs['Color'])
    nt.nodes['Background'].inputs['Strength'].default_value = .8
    mau = nt.nodes.new('ShaderNodeBackground')
    mau.inputs['Color'].default_value = (*TROI_MAY, 1)
    lp, mx = nt.nodes.new('ShaderNodeLightPath'), nt.nodes.new('ShaderNodeMixShader')
    ra = nt.nodes['World Output']
    nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0])
    nt.links.new(nt.nodes['Background'].outputs[0], mx.inputs[1])
    nt.links.new(mau.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], ra.inputs['Surface'])  # ánh sáng từ HDR, máy quay thấy màu trời sáng
    sc.world = w
    sun = bpy.data.lights.new('Nang', 'SUN')
    sun.energy, sun.angle, sun.color = 3.6, math.radians(1.5), (1.0, .953, .875)
    so = bpy.data.objects.new('Nang', sun)
    sc.collection.objects.link(so)
    so.rotation_euler = Vector((-9, 14, -14)).to_track_quat('-Z', 'Y').to_euler()  # cùng hướng nắng kit/troi_ngoai.js


def may(sc):
    if '--cycles' in ARGS:
        sc.render.engine = 'CYCLES'
        sc.cycles.device, sc.cycles.samples, sc.cycles.use_denoising = 'CPU', (16 if THU else 64), True
    else:
        for ten in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
            try:
                sc.render.engine = ten
                break
            except TypeError:
                continue
        ee = sc.eevee
        for ten, gt in (('taa_render_samples', 16 if THU else 64), ('use_shadows', True), ('shadow_ray_count', 2), ('use_raytracing', False)):
            if hasattr(ee, ten):
                setattr(ee, ten, gt)
    vt = [v.identifier for v in sc.view_settings.bl_rna.properties['view_transform'].enum_items]
    sc.view_settings.view_transform = 'AgX' if 'AgX' in vt else 'Filmic'
    sc.render.film_transparent = False
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = WF, HF, 100


def con_cua(ten):
    o = bpy.data.objects[ten]
    return [o] + list(o.children_recursive)


def goc_hop(objs):
    pts = []
    for o in objs:
        if o.type == 'MESH':
            pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
    return pts


def vung_song():
    """Mây và khối mưa của 3D (sa_ban_3d.js) đổi sang toạ độ Blender (web z = −y Blender), để khung ôm cả bằng chứng."""
    m = bpy.data.objects['Moc_VungMay'].matrix_world.translation
    r = bpy.data.objects['Moc_VungMua']
    c = r.matrix_world.translation
    rong, sau, dinh, day = r.get('rong_m', 34.4) * KM, r.get('sau_m', 24.2) * KM, r.get('dinh_y_m', 31.4) * KM, r.get('day_y_m', 1.4) * KM
    mua = [Vector((c.x + sx * rong / 2, c.y + sy * sau / 2, z)) for sx in (-1, 1) for sy in (-1, 1) for z in (day, dinh)]
    return m, mua


def dat_may_quay(sc):
    """Máy quay trực giao nhìn về +Y (mặt trước sa bàn ở −Y), nâng EL độ; canh cho món, mây, khối mưa nằm trong VUNG."""
    cd = bpy.data.cameras.new('ChinhDien')
    cam = bpy.data.objects.new('ChinhDien', cd)
    sc.collection.objects.link(cam)
    sc.camera = cam
    cd.type = 'ORTHO'
    cd.sensor_fit = 'HORIZONTAL'
    e = math.radians(EL)
    huong = Vector((0, math.cos(e), -math.sin(e)))
    pts = []
    for m in MON:
        pts += goc_hop(con_cua('Mon_' + m))
    may_, mua = vung_song()
    cam.rotation_euler = huong.to_track_quat('-Z', 'Y').to_euler()
    R = cam.rotation_euler.to_matrix()
    phai, len_ = R @ Vector((1, 0, 0)), R @ Vector((0, 1, 0))
    song = mua + [may_ + phai * sx * 2.9 + len_ * sy * 1.0 for sx in (-1, 1) for sy in (-1, 1)]  # mây: hai tấm 5,7 × 1,8 đơn vị quay mặt về máy quay
    tam = sum(pts, Vector()) / len(pts)
    us = [(p - tam).dot(phai) for p in pts + song]
    vs = [(p - tam).dot(len_) for p in pts + song]
    x0, y0, x1, y1 = VUNG
    rong = max((max(us) - min(us)) / (x1 - x0), (max(vs) - min(vs)) / (y1 - y0) * W / H)
    cao = rong * H / W
    cu = (max(us) + min(us)) / 2 - ((x0 + x1) / 2 - .5) * rong
    cv = (max(vs) + min(vs)) / 2 + ((y0 + y1) / 2 - .5) * cao
    cam.location = tam + phai * cu + len_ * cv - huong * 400
    cd.ortho_scale = rong * WF / W  # mở rộng ra lề, tâm giữ nguyên nên khung W × H ở giữa không đổi
    xa = max((p - cam.location).dot(huong) for p in pts) + XA
    cd.clip_start, cd.clip_end = 1, xa
    bpy.context.view_layer.update()
    return cam, rong, phai, len_


def xy(sc, cam, p):
    q = world_to_camera_view(sc, cam, p)
    return [round(WF * q.x - LX, 1), round(HF * (1 - q.y) - LY, 1)]


def hop(sc, cam, objs):
    q = [xy(sc, cam, p) for p in goc_hop(objs)]
    u, v = zip(*q)
    return [min(u), min(v), max(u), max(v)]


def moc(sc, cam, rong, phai, len_):
    A = {o.name: xy(sc, cam, o.matrix_world.translation) for o in bpy.data.objects if o.type == 'EMPTY' and o.name.startswith('Moc_')}
    may_, mua = vung_song()
    A['Moc_KhoiDen'] = xy(sc, cam, may_ + Vector((0.155, -0.41, 0.14)))  # điểm khói tụ vào mây (sa_ban_3d.js end = may + (0,155; 0,14; 0,41) web)
    q = [xy(sc, cam, p) for p in mua]
    u, v = zip(*q)
    vung = {m: hop(sc, cam, con_cua('Mon_' + m)) for m in MON}
    hopP = {t: hop(sc, cam, [bpy.data.objects[t]]) for t in ('Xe_1', 'Xe_2', 'Xe_3', 'Scrub_Van', 'Gauge_ManHinh', 'Gauge_Pheu', 'Stack_Mieng')}
    return {'anchors': A, 'regions': vung, 'boxes': hopP,
            'mua': {'tren': [[min(u), min(v)], [max(u), min(v)]], 'hop': [min(u), min(v), max(u), max(v)],
                    'dinh': [xy(sc, cam, p) for p in mua if p.z > 1], 'day': [xy(sc, cam, p) for p in mua if p.z < 1]},
            'donVi': round(W / rong, 3)}  # điểm ảnh của khung chính trên một đơn vị sa bàn (8 m): mây, khói vẽ theo cỡ 3D


def run():
    nap()
    sc = bpy.context.scene
    troi_nang(sc)
    may(sc)
    cam, rong, phai, len_ = dat_may_quay(sc)
    ra = SSD / ('thu' if THU else 'goc')
    ra.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    tinh = moc(sc, cam, rong, phai, len_)
    xe2 = con_cua('Xe_2')
    for ten, hien in (('canh_it_xe', False), ('canh_nhieu_xe', True)):
        for o in xe2:
            o.hide_render = not hien
        sc.render.image_settings.file_format = 'PNG'
        sc.render.filepath = str(ra / f'{ten}.png')
        bpy.ops.render.render(write_still=True)
        if not THU:
            sc.render.image_settings.file_format, sc.render.image_settings.quality = 'WEBP', 86
            bpy.data.images['Render Result'].save_render(str(OUT / f'{ten}.webp'), scene=sc)
    doc = {'width': W, 'height': H, 'le': [LX, LY], 'anh': [WF, HF],
           'nguon': 'tools/render_mua_acid_2d.py · GLB assets/models/h11_mua_acid · máy quay trực giao nâng %d°' % EL,
           'images': {'it': 'canh_it_xe.webp', 'nhieu': 'canh_nhieu_xe.webp'}, **tinh}
    txt = json.dumps(doc, ensure_ascii=False, indent=1) + '\n'
    (ra / 'moc_anh.json').write_text(txt, encoding='utf-8')
    if not THU:
        (OUT / 'moc_anh.json').write_text(txt, encoding='utf-8')
        bpy.ops.wm.save_as_mainfile(filepath=str(SSD / 'anh_2d_mua_acid.blend'))
    print('RENDER 2D XONG', ra)


if __name__ == '__main__':
    run()
