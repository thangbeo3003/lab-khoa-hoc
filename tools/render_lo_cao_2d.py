"""Ảnh 2D Nhiệt luyện (CHEM12-38) chiếu từ chính cảnh 3D (LOGIC_FINAL_SA_BAN mục 3b, chủ 04/12 "Làm 12-38 luôn").

Cảnh 3D của bài là thân lò + bối cảnh Blender cộng các món dựng bằng mã (lò gió nóng, bồn H₂, băng tải, bãi liệu, toa...).
Nên làm hai bước, cả hai chạy lại được:
  1. Mở http://127.0.0.1:5183/xuat_canh_2d.html : trang dựng ĐÚNG cảnh 3D bằng chính hàm của bài, đặt tên Mon_<món>, ghi mốc
     Moc_* rồi xuất GLB về SSD compare_look/canh_lo_cao_2d.jpg (đuôi của máy chủ thử, nội dung là GLB).
  2. Từ app/:  bash tools/chay_blender.sh tools/render_lo_cao_2d.py [--thu] [--cycles]
     Nhập GLB đó, trời HDR + nắng như ảnh kiểm của bài, máy quay TRỰC GIAO chính diện nâng EL độ, render vỏ lò đóng / mở
     (cùng máy quay) và moc_anh.json (vùng chạm, neo thẻ, đường chấm khí, các hàng mặt cắt lò). Mã 2D chỉ đọc mốc.
Bản gốc PNG + .blend ở SSD blender_lo_cao_2d/.
"""
import json
import math
import shutil
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

APP = Path(__file__).resolve().parent.parent
OUT = APP / 'assets/flat/h12_nhiet_luyen'
SSD = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_lo_cao_2d')
NGUON = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/compare_look/canh_lo_cao_2d.jpg')
TROI_HDR = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_boi_canh_lo_cao/nguon_poly_haven/kloofendal_48d_partly_cloudy_puresky_4k.hdr')
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
THU = '--thu' in ARGS
W, H = (1000, 600) if THU else (2000, 1200)  # tỉ lệ 5 : 3 như khung sơ đồ 1000 × 600 của so_do_2d.js
LE = (0.4, 0.3)  # lề render thêm mỗi bên (phần của W, H): sân khấu rộng hay cao hơn 5 : 3 vẫn có cảnh thật tới mép, không kéo dãn mép ảnh (chủ gửi ảnh dải sọc 04/12)
LX, LY = round(W * LE[0]), round(H * LE[1])  # lề theo điểm ảnh; mốc trong moc_anh.json vẫn tính trong khung W × H
WF, HF = W + 2 * LX, H + 2 * LY  # cỡ ảnh render gồm lề
EL = 14  # độ nâng máy quay: thấy mặt sân, bãi liệu hàng trước và chân lò gió nóng phía sau
VUNG = (0.03, 0.12, 0.97, 0.965)  # khung đặt các món trong ảnh: chừa dải trên cho hàng chip
MON = ['quang', 'than', 'cuo', 'cao', 'cau', 'lo', 'bonh2', 'gio', 'bui', 'nhaduc', 'toa']
XA = 9  # tầm nhìn sau món xa nhất (đơn vị sa bàn, 8 m): còn dải cây và đồi gần, phía sau là trời
AN_LUON = ('ChargeFace',)  # mặt liệu là phần sống (đổi theo oxide, trôi khi chạy): mã vẽ


def nap():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    SSD.mkdir(parents=True, exist_ok=True)
    glb = SSD / 'canh_lo_cao_2d.glb'
    shutil.copyfile(NGUON, glb)
    bpy.ops.import_scene.gltf(filepath=str(glb))
    for o in bpy.data.objects:
        if o.type == 'EMPTY':
            o.hide_render = True
    for ten in AN_LUON:
        for o in bpy.data.objects:
            if o.name.startswith(ten):
                for x in [o] + list(o.children_recursive):
                    x.hide_render = True
    bpy.context.view_layer.update()


def troi_nang(sc):
    w = bpy.data.worlds.new('Troi')
    w.use_nodes = True
    nt = w.node_tree
    env = nt.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(str(TROI_HDR), check_existing=True)
    nt.links.new(env.outputs['Color'], nt.nodes['Background'].inputs['Color'])
    nt.nodes['Background'].inputs['Strength'].default_value = .8
    # Máy quay trực giao: mọi tia cùng một hướng (chúc EL độ) nên trời nhìn thấy chỉ là MỘT điểm dưới chân trời của HDR (xám sẫm).
    # Ánh sáng vẫn lấy từ HDR; riêng tia của máy quay thấy dải trời theo chiều cao khung (xanh nhạt trên, sáng gần chân trời).
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = .45, (.80, .85, .88, 1)
    ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = 1.0, (.42, .58, .78, 1)
    nen = nt.nodes.new('ShaderNodeBackground')
    nen.inputs['Strength'].default_value = 1.0
    lp = nt.nodes.new('ShaderNodeLightPath')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tc.outputs['Window'], sep.inputs[0])
    nt.links.new(sep.outputs['Y'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], nen.inputs['Color'])
    nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac'])
    nt.links.new(nt.nodes['Background'].outputs[0], mix.inputs[1])
    nt.links.new(nen.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes['World Output'].inputs['Surface'])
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
        if o.type == 'MESH' and not o.hide_render:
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
    huong = Vector((0, math.cos(e), -math.sin(e)))
    pts = []
    for m in MON:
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
    cu = (max(us) + min(us)) / 2 - ((x0 + x1) / 2 - .5) * rong
    cv = (max(vs) + min(vs)) / 2 + ((y0 + y1) / 2 - .5) * cao
    cam.location = tam + phai * cu + len_ * cv - huong * 400
    cd.ortho_scale = rong * WF / W  # mở rộng khung nhìn ra lề, tâm giữ nguyên nên khung W × H ở giữa không đổi
    xa = max((p - cam.location).dot(huong) for p in pts) + XA  # cắt đồi xa: ảnh trực giao không thu nhỏ vật ở xa nên đồi sẽ phủ kín trời
    cd.clip_start, cd.clip_end = 1, xa
    bpy.context.view_layer.update()
    return cam


def xy(sc, cam, p):
    q = world_to_camera_view(sc, cam, p)
    return [round(WF * q.x - LX, 1), round(HF * (1 - q.y) - LY, 1)]


def hop(sc, cam, objs):
    q = [xy(sc, cam, p) for p in goc_hop(objs)]
    u, v = zip(*q)
    return [min(u), min(v), max(u), max(v)]


def an(ten, an_=True):
    for x in con_cua(ten):
        x.hide_render = an_
    bpy.context.view_layer.update()


def moc(sc, cam):
    A = {o.name: xy(sc, cam, o.matrix_world.translation) for o in bpy.data.objects if o.type == 'EMPTY' and o.name.startswith('Moc_')}
    ong = {}
    for k in ('gio', 'h2'):
        ds = sorted([n for n in A if n.startswith(f'Moc_Ong_{k}_')], key=lambda n: int(n.rsplit('_', 1)[1]))
        ong[k] = [A.pop(n) for n in ds]
    hang = []  # mặt cắt lò: [y, x trái, x phải] theo từng mức từ dưới lên (mép trong, lùi như matCat của 3D)
    i = 0
    while f'Moc_Cat_{i}_T' in A:
        t, p = A.pop(f'Moc_Cat_{i}_T'), A.pop(f'Moc_Cat_{i}_P')
        hang.append([round((t[1] + p[1]) / 2, 1), t[0], p[0]])
        i += 1
    vung = {m: hop(sc, cam, con_cua('Mon_' + m)) for m in MON}
    vung['lo'] = hop(sc, cam, con_cua('Lo_VoSau'))  # vùng chạm của lò là thân lò, không gồm máng tháo gang
    muc3d = {o.name[8:]: round(o.matrix_world.translation.z, 4) for o in bpy.data.objects if o.name.startswith('Moc_Muc_')}  # độ cao 3D (đơn vị bàn) của các mức: mã 2D đổi độ cao của dấu chạy 3D sang ảnh
    return {'anchors': A, 'pipes': ong, 'cat': hang[::-1], 'regions': vung, 'muc3d': muc3d}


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
    for ten, mo in (('lo_dong', False), ('lo_mo', True)):
        an('Lo_VoTruoc', mo)  # 3D lúc mở hẳn: nửa vỏ trước đã kéo ra và mờ hết
        an('Lo_MatCat', not mo)  # 3D lúc đóng: mặt cắt ẩn
        for t in AN_LUON:
            for o in bpy.data.objects:
                if o.name.startswith(t):
                    o.hide_render = True
        sc.render.image_settings.file_format = 'PNG'
        sc.render.filepath = str(ra / f'{ten}.png')
        bpy.ops.render.render(write_still=True)
        if not THU:
            sc.render.image_settings.file_format, sc.render.image_settings.quality = 'WEBP', 86
            bpy.data.images['Render Result'].save_render(str(OUT / f'{ten}.webp'), scene=sc)
    doc = {'width': W, 'height': H, 'le': [LX, LY], 'anh': [WF, HF],
           'nguon': 'xuat_canh_2d.html (cảnh 3D của bài) + tools/render_lo_cao_2d.py · máy quay trực giao nâng %d°' % EL,
           'images': {'lo_dong': 'lo_dong.webp', 'lo_mo': 'lo_mo.webp'}, **tinh}
    txt = json.dumps(doc, ensure_ascii=False, indent=1) + '\n'
    (ra / 'moc_anh.json').write_text(txt, encoding='utf-8')
    if not THU:
        (OUT / 'moc_anh.json').write_text(txt, encoding='utf-8')
        bpy.ops.wm.save_as_mainfile(filepath=str(SSD / 'anh_2d_lo_cao.blend'))
    print('RENDER 2D XONG', ra)


if __name__ == '__main__':
    run()
