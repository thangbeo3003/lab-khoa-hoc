"""Ảnh 2D Ammonia (CHEM11-04) chiếu từ chính cảnh 3D (LOGIC_FINAL_SA_BAN mục 3b, chủ 04/12 "Làm bản thật").

Nhập đúng hai GLB web đang dùng (đã chỉnh màu), trời HDR + nắng như ảnh kiểm của bài, máy quay TRỰC GIAO nhìn chính diện
(nâng nhẹ để thấy ống phía sau và tủ điều khiển). Xuất hai ảnh cùng một máy quay: vỏ tháp đóng / mở, và moc_anh.json (toạ độ ảnh
của kim đồng hồ, van, cửa kính bồn, tầng Fe, tủ điều khiển, đường ống, vùng chạm, neo chip). Mã 2D chỉ đọc mốc, không gõ toạ độ.

Chạy (từ app/):  bash tools/chay_blender.sh tools/render_ammonia_2d.py [--cycles] [--thu]
  --thu: ảnh nhỏ, ít mẫu (xem bố cục nhanh).  Bản gốc PNG + .blend ở SSD blender_nha_may_ammonia/anh_2d_0412/.
"""
import json
import math
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

APP = Path(__file__).resolve().parent.parent
GLB = APP / 'assets/models/h11_ammonia'
OUT = APP / 'assets/flat/h11_ammonia'
SSD = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_nha_may_ammonia/anh_2d_0412')
TROI_HDR = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_boi_canh_lo_cao/nguon_poly_haven/kloofendal_48d_partly_cloudy_puresky_4k.hdr')
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
THU = '--thu' in ARGS
W, H = (1000, 600) if THU else (2000, 1200)  # cùng tỉ lệ 5 : 3 với khung sơ đồ 1000 × 600 của so_do_2d.js
EL = 18  # độ nâng máy quay: đủ thấy mặt bệ, ống tuần hoàn phía sau và tủ điều khiển
VUNG = (0.035, 0.155, 0.965, 0.975)  # khung đặt nhà máy trong ảnh (x0, y0, x1, y1): chừa dải trên cho hàng chip số liệu
MON = ['feed', 'comp', 'tower', 'catbox', 'cool', 'sep', 'loop', 'panel']


def nap():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for t in ('nha_may_ammonia.glb', 'boi_canh_ammonia.glb'):
        bpy.ops.import_scene.gltf(filepath=str(GLB / t))
    for o in bpy.data.objects:
        if o.type == 'EMPTY':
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
    sc.world = w
    sun = bpy.data.lights.new('Nang', 'SUN')
    sun.energy, sun.angle, sun.color = 3.6, math.radians(1.5), (1.0, .953, .875)
    so = bpy.data.objects.new('Nang', sun)
    sc.collection.objects.link(so)
    so.rotation_euler = Vector((-9, 14, -14)).to_track_quat('-Z', 'Y').to_euler()  # cùng hướng nắng kit/troi_ngoai.js (web (x+9, 12, z+14)) đổi sang Blender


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
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100


def con_cua(ten):
    o = bpy.data.objects[ten]
    return [o] + list(o.children_recursive)


def goc_hop(objs):
    pts = []
    for o in objs:
        if o.type == 'MESH':
            pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
    return pts


def dat_may_quay(sc):
    """Máy quay trực giao nhìn về +Y (mặt trước sa bàn ở −Y), nâng EL độ; canh cho mọi món nằm trong VUNG."""
    cd = bpy.data.cameras.new('ChinhDien')
    cam = bpy.data.objects.new('ChinhDien', cd)
    sc.collection.objects.link(cam)
    sc.camera = cam
    cd.type = 'ORTHO'
    cd.sensor_fit = 'HORIZONTAL'
    e = math.radians(EL)
    huong = Vector((0, math.cos(e), -math.sin(e)))  # hướng nhìn
    pts = []
    for m in MON + ['pipes']:
        pts += goc_hop(con_cua('Mon_' + m))
    tam = sum(pts, Vector()) / len(pts)
    cam.rotation_euler = huong.to_track_quat('-Z', 'Y').to_euler()
    R = cam.rotation_euler.to_matrix()
    phai, len_ = R @ Vector((1, 0, 0)), R @ Vector((0, 1, 0))
    us = [(p - tam).dot(phai) for p in pts]
    vs = [(p - tam).dot(len_) for p in pts]
    x0, y0, x1, y1 = VUNG
    rong = max((max(us) - min(us)) / (x1 - x0), (max(vs) - min(vs)) / (y1 - y0) * W / H)
    cd.ortho_scale = rong
    cao = rong * H / W
    cu = (max(us) + min(us)) / 2 - ((x0 + x1) / 2 - .5) * rong  # đặt tâm khung sao cho hộp món rơi đúng VUNG
    cv = (max(vs) + min(vs)) / 2 + ((y0 + y1) / 2 - .5) * cao
    cam.location = tam + phai * cu + len_ * cv - huong * 400
    cd.clip_start, cd.clip_end = 1, 2000
    bpy.context.view_layer.update()
    return cam


def xy(sc, cam, p):
    q = world_to_camera_view(sc, cam, p)
    return [round(W * q.x, 1), round(H * (1 - q.y), 1)]


def hop(sc, cam, objs):
    q = [xy(sc, cam, p) for p in goc_hop(objs)]
    u, v = zip(*q)
    return [min(u), min(v), max(u), max(v)]


def mo_vo(goc):
    """Mở nửa vỏ trước của tháp như web (door.rotation.y = ry0 − 1,95): xoay quanh trục đứng qua bản lề (gốc vật)."""
    d = bpy.data.objects['Tower_VoTruoc']
    o = d.matrix_world.translation.copy()
    d.matrix_world = Matrix.Translation(o) @ Matrix.Rotation(goc, 4, 'Z') @ Matrix.Translation(-o) @ d.matrix_world
    bpy.context.view_layer.update()


def moc(sc, cam):
    A, B = {}, {}
    def tam(ten):
        r = hop(sc, cam, [bpy.data.objects[ten]])
        return [round((r[0] + r[2]) / 2, 1), round((r[1] + r[3]) / 2, 1)], r
    for ten in ('Comp_Dongho', 'Tower_Dongho', 'Loop_Van', 'Feed_Van', 'Comp_Puli'):
        c, r = tam(ten)
        A[ten] = c
        B[ten] = r
    for ten in ('Sep_CuaKinh', 'Panel_MatBang', 'CatBox_DongHat', 'Tower_VoTruoc', 'Tower_TangXucTac1', 'Tower_TangXucTac2', 'Tower_TangXucTac3'):
        B[ten] = hop(sc, cam, [bpy.data.objects[ten]])
    for o in bpy.data.objects:
        if o.type == 'EMPTY' and o.name.startswith('Moc_'):
            A[o.name] = xy(sc, cam, o.matrix_world.translation)
    ong = {}
    for k in 'abcdr':
        ds = sorted([n for n in A if n.startswith(f'Moc_Ong_{k}_')], key=lambda n: int(n.rsplit('_', 1)[1]))
        if ds:
            ong[k] = [A[n] for n in ds]
    vung = {m: hop(sc, cam, con_cua('Mon_' + m)) for m in MON}
    the = {m: [round((v[0] + v[2]) / 2, 1), v[1]] for m, v in vung.items()}  # neo chip: giữa mép trên món
    return {'anchors': A, 'boxes': B, 'pipes': ong, 'regions': vung, 'tags': the}


def run():
    nap()
    sc = bpy.context.scene
    troi_nang(sc)
    may(sc)
    cam = dat_may_quay(sc)
    ra = SSD / ('thu' if THU else 'goc')
    ra.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    tinh = moc(sc, cam)
    sc.render.image_settings.file_format = 'PNG'
    for ten, mo in (('vo_dong', False), ('vo_mo', True)):
        if mo:
            mo_vo(-1.95)
        sc.render.image_settings.file_format = 'PNG'
        sc.render.filepath = str(ra / f'{ten}.png')
        bpy.ops.render.render(write_still=True)
        if not THU:  # bản web: WEBP ghi thẳng từ cùng lượt render
            sc.render.image_settings.file_format, sc.render.image_settings.quality = 'WEBP', 86
            bpy.data.images['Render Result'].save_render(str(OUT / f'{ten}.webp'), scene=sc)
    mo_ = moc(sc, cam)  # vỏ mở: hộp tầng Fe và mép vỏ đo lại sau khi mở
    tinh['boxesMo'] = {k: mo_['boxes'][k] for k in ('Tower_VoTruoc', 'Tower_TangXucTac1', 'Tower_TangXucTac2', 'Tower_TangXucTac3')}
    doc = {'width': W, 'height': H, 'nguon': 'tools/render_ammonia_2d.py · GLB assets/models/h11_ammonia · máy quay trực giao nâng %d°' % EL,
           'images': {'vo_dong': 'vo_dong.webp', 'vo_mo': 'vo_mo.webp'}, **tinh}
    (ra / 'moc_anh.json').write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    if not THU:
        (OUT / 'moc_anh.json').write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        bpy.ops.wm.save_as_mainfile(filepath=str(SSD / 'anh_2d_ammonia.blend'))
    print('RENDER 2D XONG', ra)


if __name__ == '__main__':
    run()
