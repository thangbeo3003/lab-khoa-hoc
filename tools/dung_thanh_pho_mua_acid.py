"""Dựng sa bàn Mưa acid (CHEM11-16) bằng Blender — theo đúng cách CHEM12-38 và Ammonia (LOGIC_FINAL_SA_BAN.md mục 3, 7). 03/12/2026.

Giữ mặt bằng của bản mã (lessons/h11_mua_acid/canh_3d.js, khu_pho.js): đế 14 × 8,4 đơn vị = 112 × 67,2 m; ống khói (−4,15; −0,88),
tháp xử lí (−1,82; 0,12), trạm hứng (3,15; 0,74), đường z 2,2–3,3, bia đá (5,27; 1,02) đơn vị. Dựng THEO MÉT; quy đổi 1 đơn vị = 8 m ở đúng
một chỗ: xuat_quy_doi() (mỗi món là nút Mon_<món> ở AT/8, tỉ lệ 1/8; bối cảnh là nút Goc_BoiCanh tỉ lệ 1/8). Người 1,7 m làm mốc.

Chạy (từ app/):
  bash tools/chay_blender.sh tools/dung_thanh_pho_mua_acid.py [<thư mục ra>]                       khối thô: kho_tho.blend + 3 ảnh + so_do.json
  bash tools/chay_blender.sh tools/dung_thanh_pho_mua_acid.py --chi-tiet [<thư mục ra>] [--ra-app assets/models/h11_mua_acid]
        dựng chi tiết, ảnh Workbench (màu, có ảnh vân), .blend, xuất thanh_pho_mua_acid.glb + boi_canh_mua_acid_goc.glb,
        rồi gọi tools/chinh_mau_glb.py --bai 11-16 ra bản bối cảnh dùng ở web.
  bash tools/chay_blender.sh tools/dung_thanh_pho_mua_acid.py --anh [<thư mục có 2 GLB>] [<thư mục ra>]   ảnh EEVEE có trời HDR, nắng, bóng
Thư mục ra mặc định ở SSD /Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_mua_acid/.
Mô-đun: mua_acid_thiet_bi.py (thiết bị + phần tách có tên), mua_acid_canh.py (bối cảnh); dùng lại ammonia_kit.py, ammonia_chi_tiet.py, ammonia_canh.py
và dung_boi_canh_lo_cao.py (12-38). Chú thích chèn giữa dòng nhiều lệnh dùng /* */.
"""

import json
import math
import subprocess
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import ammonia_chi_tiet as ACT  # noqa: E402
import ammonia_kit as K  # noqa: E402
import dung_nha_may_ammonia as kt  # noqa: E402
import mua_acid_canh as CANH  # noqa: E402
import mua_acid_thiet_bi as TB  # noqa: E402

APP = HERE.parent
SSD = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_mua_acid')
THU_VIEN = APP / 'assets/models/chung/chat_lieu'
NGUON = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_boi_canh_lo_cao/nguon_poly_haven')
M_MOI_DV = 8.0


def tu_bai(*v):
    """Toạ độ của bài (đơn vị sa bàn, canh_3d.js) → mét. Chỉ dùng để ghi chỗ đặt món; mọi số đo khác viết thẳng bằng mét."""
    return tuple(x * M_MOI_DV for x in v)


AT = {'nha_may': tu_bai(-4.15, 0, -.88), 'thap': tu_bai(-1.82, 0, .12), 'tram': tu_bai(3.15, 0, .74), 'bia_da': tu_bai(5.27, 0, 1.02),
      'xe': (0., 0., 0.), 'moc': (0., 0., 0.)}
MON_CO_TEN = ['nha_may', 'thap', 'tram', 'xe']  # món có thẻ tên trên web (đo E14)
TEN_BAT_BUOC = ['Stack_Mieng', 'Scrub_Van', 'Scrub_Than', 'Gauge_Pheu', 'Gauge_ManHinh', 'Xe_1', 'Xe_2', 'Xe_3',
                'Moc_Stack_Mieng', 'Moc_Xe_1_OngXa', 'Moc_VungMay', 'Moc_VungMua', 'Moc_Scrub_Van', 'Moc_Gauge_Pheu', 'Moc_Gauge_ManHinh',
                'Moc_Ten_NhaMay', 'Moc_Ten_Thap', 'Moc_Ten_Tram', 'Moc_Ten_GiaoThong']
CANH_BAT_BUOC = ['Terrain', 'San', 'Road', 'Ho_Nuoc', 'NhaPho', 'TreesNear']
# vùng mây, vùng mưa của bản mã (canh_3d.js): hai đám mây ở (2,95; 4,23; −1,58), (2,54; 4,49; −0,64); mưa x 0,97–5,27, z −1,63–1,39, rơi từ 3,93 xuống 0,17 đv
VUNG = {'Moc_VungMay': (tu_bai(2.745, 4.36, -1.11), {'rong_m': 45.6, 'cao_m': 14.6, 'sau_m': 15.0}),
        'Moc_VungMua': (tu_bai(3.12, 2.05, -.12), {'rong_m': 34.4, 'sau_m': 24.2, 'dinh_y_m': 31.4, 'day_y_m': 1.4})}


def dung_moc(m):
    for ten, (p, _) in VUNG.items():
        m.moc.append((ten, p))


DUNG = {'nha_may': TB.nha_may, 'thap': TB.thap, 'tram': TB.tram, 'bia_da': TB.bia_da, 'xe': TB.xe, 'moc': dung_moc}


# ---------------------------------------------------------------- máy quay (đúng hướng nhìn khung vào bài của web: sa_ban_3d.js VIEW)
def tao_may_quay(k=1.0):
    def mq(ten, dich, el, az, xa, **kw):
        if 'truc_giao' in kw:
            kw['truc_giao'] *= k
        o = kt.may_quay(ten, tuple(v * k for v in dich), el, az, xa * k, **kw)
        o.data.clip_start, o.data.clip_end = .5 * k, 3000 * k
        return o
    vao_bai = mq('VaoBai', (0., 11.2, 2.4), 34, 6, 262)
    tu_tren = mq('TuTren', (0., 0., 0.), 89.9, 0, 300, truc_giao=128)
    xien = mq('Xien', (-2., 9., 4.), 13, -32, 150, ong_kinh_doc=37)
    return vao_bai, tu_tren, xien


KHO = {'vao_bai': (808, 709), 'tu_tren': (1240, 900), 'xien': (1280, 720)}


def chup_bo(ra, tien_to, may):
    for ten, cam in zip(('vao_bai', 'tu_tren', 'xien'), may):
        w, h = KHO[ten]
        kt.chup(cam, ra / f'{tien_to}_{ten}.png', w, h)


# ---------------------------------------------------------------- khối thô (Dừng 1, GUIDE_SA_BAN 3a bước 3)
def main_kho_tho(ra):
    ra.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    kt.MAU['nuoc'] = (.62, .75, .82, 1)
    kt.MAU['nha'] = (.86, .84, .80, 1)
    sc = bpy.context.scene
    ACT.thiet_lap_workbench(sc, 'OBJECT')
    sc.display.shading.show_object_outline = True
    H, T = kt.hop, kt.tru
    # ① nhà máy: lò đốt, ống khói gạch 30,4 m, bãi than, ống dẫn khói
    H('Lo', -47., 6.2, -12.5, 16., 12.4, 13., 'dung_yen', 'nha_may')
    T('OngKhoi', -33.2, 15.2, -7.04, 1.9, 30.4, 'dung_yen', 'nha_may')
    T('Stack_Mieng', -33.2, 30.4, -7.04, 1.4, .3, 'web', 'nha_may')
    H('BaiThan', -47., 1.2, 5., 14., 2.4, 10., 'dung_yen', 'nha_may')
    kt.ong('OngKhoiThap', [(-39., 7.2, -9.), (-37.4, 7.2, -9.), (-37.4, 7.2, .96), (-18.8, 7.2, .96)], 'dung_yen', r=.9)
    kt.ong('OngKhoiCao', [(-14.56, 17.4, .96), (-14.56, 19., .96), (-14.56, 19., -7.04), (-31.2, 19., -7.04)], 'dung_yen', r=.9)
    # ② tháp hấp thụ SO₂ Ø6,6 m cao 17,4 m, sàn 15 m, van cấp sữa đá vôi (cam = phần web)
    T('Scrub_Than', -14.56, 8.7, .96, 3.3, 17.4, 'dung_yen', 'thap')
    T('San', -14.56, 15.0, .96, 4.6, .2, 'vang', 'thap')
    H('Thang', -12.1, 7.7, 3.2, .6, 15., .6, 'vang', 'thap')
    T('BonDaVoi', -8.56, 1.95, 4.56, 1.2, 3.9, 'dung_yen', 'thap')
    T('Scrub_Van', -12.76, 2.05, 5.56, .42, .1, 'web', 'thap')
    # ③ trạm hứng mưa: nhà trạm 2,8 × 2,5 × 2,1 m, phễu Ø0,62 m cao 2,1 m, mặt hiển thị
    H('Tram', 24.2, 1.45, 5.32, 2.8, 2.5, 2.1, 'dung_yen', 'tram')
    T('Gauge_Pheu', 26.55, 1.9, 6.47, .31, .36, 'web', 'tram')
    H('Gauge_ManHinh', 24.75, 1.75, 6.42, 1.1, .7, .05, 'web', 'tram')
    # ④ bia đá vôi 3,95 m
    H('BiaDa', 42.16, 1.98, 8.16, 1.5, 3.95, .45, 'dung_yen', 'bia_da')
    # ⑤ xe: ô tô 4,6 × 1,8 × 1,45 m, xe tải nhỏ 5 × 1,9 × 2 m, xe máy (cam = xe web điều khiển)
    for ten, (x, z), (L, W, Hh) in (('Xe_1', (-19.6, 23.76), (4.6, 1.8, 1.45)), ('Xe_2', (5.76, 20.0), (4.0, 1.75, 1.48)), ('Xe_3', (35.6, 23.76), (5.0, 1.9, 1.96))):
        H(ten, x, Hh / 2, z, L, Hh, W, 'web', 'xe')
    for dx in (6.4, -5.6, -8.6):
        H('XeMay', 5.76 + dx, .85, 20., 1.9, 1.7, .6, 'web', 'xe')
    # bối cảnh: đất, sân nhà máy, đường, hồ, nhà phố, cây, người 1,7 m
    bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 0, -.05))
    kt.dat(bpy.context.object, 'co').name = 'Dat'
    H('San', -29.8, .01, -4., 50.8, .02, 36.4, 'be_tong')
    H('Duong', 0, .02, 22., 160., .02, 8.5, 'duong')
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=1, depth=.05, location=kt.bl(23., .04, -4.8))
    o = bpy.context.object
    o.scale = (18.5, 9.4, 1)
    kt.dat(o, 'nuoc').name = 'Ho'
    x = -58.
    i = 0
    while x < 58.:
        w = (4.5, 5., 6., 4., 5.5)[i % 5]
        hh = (10.2, 13.5, 7.0, 16.8, 10.2)[i % 5]
        H(f'Nha{i}', x + w / 2, hh / 2, -33.4, w - .1, hh, 14., 'nha')
        x += w
        i += 1
    for cx, cz, hh in CANH.CAY['TreesNear']:
        T('Cay_than', cx, hh * .2, cz, .25, hh * .4, 'cay', n=8)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=hh * .32, location=kt.bl(cx, hh * .62, cz))
        kt.dat(bpy.context.object, 'cay').name = 'Cay_tan'
    for j, (px, pz, _, _) in enumerate(CANH.NGUOI):
        kt.nguoi(f'Nguoi{j}', px, pz)
    may = tao_may_quay()
    chup_bo(ra, 'kho_tho', may)
    ket = {'e14_vao_bai': kt.do_e14(may[0]), 'kich_thuoc_m': kt.so_do_m(), 'mon_co_the_ten': sorted({bpy.data.objects[n]['mon'] for n in kt.THIET_BI})}
    (ra / 'kho_tho_so_do.json').write_text(json.dumps(ket, ensure_ascii=False, indent=1), encoding='utf-8')
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(ra / 'kho_tho.blend'), compress=True)
    print('KHỐI THÔ XONG', json.dumps(ket['e14_vao_bai']))


# ---------------------------------------------------------------- chi tiết
def dung_tat_ca():
    mons, empties = {}, {}
    for ten, at in AT.items():
        m = K.Mon(ten, at)
        DUNG[ten](m)
        mons[ten] = m
    for ten, m in mons.items():
        e = bpy.data.objects.new('Mon_' + ten, None)
        e.empty_display_type = 'PLAIN_AXES'
        e.empty_display_size = 1.0
        bpy.context.scene.collection.objects.link(e)
        e.location = K.bl(*m.at)
        for k_, v in m.prop.items():
            e[k_] = v
        empties[ten] = e
        for khoi in m.khoi.values():
            K.tao_mesh(khoi, e, THU_VIEN)
        for ten_moc, p in m.moc:
            ob = K.moc_empty(ten_moc, e, p)
            for k_, v in VUNG.get(ten_moc, (None, {}))[1].items():
                ob[k_] = v
    return mons, empties


def kich_thuoc(empties):
    bpy.context.view_layer.update()
    ra = {}
    for ten, e in empties.items():
        objs = [o for o in e.children_recursive if o.type == 'MESH']
        if not objs:
            continue
        lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
        for o in objs:
            for c in o.bound_box:
                p = o.matrix_world @ Vector(c)
                lo = Vector((min(lo.x, p.x), min(lo.y, p.y), min(lo.z, p.z)))
                hi = Vector((max(hi.x, p.x), max(hi.y, p.y), max(hi.z, p.z)))
        ra[ten] = {'rong_m': round(hi.x - lo.x, 1), 'sau_m': round(hi.y - lo.y, 1), 'cao_m': round(hi.z - lo.z, 1)}
    for ten in ('Xe_1', 'Xe_2', 'Xe_3', 'Stack_Mieng', 'Scrub_Than', 'Gauge_Pheu', 'Gauge_ManHinh'):
        o = bpy.data.objects[ten]
        d = o.dimensions
        ra['phan · ' + ten] = {'rong_m': round(d.x, 2), 'sau_m': round(d.y, 2), 'cao_m': round(d.z, 2)}
    return ra


def do_e14(cam, empties):
    sc = bpy.context.scene
    us, vs = [], []
    for ten in MON_CO_TEN:
        for o in empties[ten].children_recursive:
            if o.type != 'MESH':
                continue
            for c in o.bound_box:
                p = world_to_camera_view(sc, cam, o.matrix_world @ Vector(c))
                us.append(p.x)
                vs.append(p.y)
    u0, u1, v0, v1 = max(0, min(us)), min(1, max(us)), max(0, min(vs)), min(1, max(vs))
    return {'ngangPc': round((u1 - u0) * 100), 'caoPc': round((v1 - v0) * 100)}


def main_chi_tiet(args):
    i = args.index('--chi-tiet')
    ra = Path(args[i + 1]).resolve() if len(args) > i + 1 and not args[i + 1].startswith('--') else SSD / 'chi_tiet_0312'
    ra_app = (APP / args[args.index('--ra-app') + 1]).resolve() if '--ra-app' in args else None
    ra.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system, sc.unit_settings.scale_length = 'METRIC', 1.0
    mons, empties = dung_tat_ca()
    objs_than = list(bpy.data.objects)
    CANH.dung_canh(NGUON)
    canh_tv = K.gan_thu_vien_canh(THU_VIEN)  # sân, mép sân, bó vỉa bê tông; rào, cột đèn thép trần (thư viện chung, 03/12)
    objs_canh = [o for o in bpy.data.objects if o not in objs_than]
    goc_canh = bpy.data.objects.new('Goc_BoiCanh', None)
    bpy.context.scene.collection.objects.link(goc_canh)
    for o in objs_canh:
        if o.parent is None:
            o.parent = goc_canh
    bpy.context.view_layer.update()
    thieu = [t for t in TEN_BAT_BUOC + CANH_BAT_BUOC if t not in bpy.data.objects]
    if thieu:
        raise RuntimeError('Thiếu phần có tên: ' + ', '.join(thieu))

    may = tao_may_quay()
    ACT.thiet_lap_workbench(sc, 'MATERIAL')
    chup_bo(ra, 'wb_mau', may)
    ACT.thiet_lap_workbench(sc, 'TEXTURE')
    chup_bo(ra, 'wb_chat_lieu', may)
    e14 = do_e14(may[0], empties)
    kt_thuoc = kich_thuoc(empties)
    tam_giac = {'than': ACT.doc_tam_giac([o for o in objs_than if o.type == 'MESH']), 'canh': ACT.doc_tam_giac([o for o in objs_canh if o.type == 'MESH']),
                'theo_mon': {t: ACT.doc_tam_giac([c for c in e.children_recursive if c.type == 'MESH']) for t, e in empties.items()}}
    so = {'e14_vao_bai': e14, 'kich_thuoc_m': kt_thuoc, 'tam_giac': tam_giac, 'phan_co_ten': TEN_BAT_BUOC, 'blender': bpy.app.version_string}
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(ra / 'thanh_pho_mua_acid.blend'), compress=True)

    for o in may:
        bpy.data.objects.remove(o, do_unlink=True)
    ACT.xuat_quy_doi(empties, goc_canh)
    bpy.context.view_layer.update()
    kw = dict(export_animations=False, export_extras=True, export_cameras=False, export_lights=False, use_selection=True, export_image_quality=85)
    ACT.chon([o for o in objs_than if o.name in bpy.data.objects])
    ACT.goi_gltf(ra / 'thanh_pho_mua_acid.glb', **kw)
    so['vat_lieu_vai_da_va'] = ACT.va_vat_lieu_than(ra / 'thanh_pho_mua_acid.glb')
    ACT.chon(objs_canh + [goc_canh])
    ACT.goi_gltf(ra / 'boi_canh_mua_acid_goc.glb', export_gpu_instances=True, export_vertex_color='ACTIVE', **kw)
    ACT.va_vat_lieu_canh(ra / 'boi_canh_mua_acid_goc.glb')
    so['thu_vien_chat_lieu'] = {'canh_luoi_gan': canh_tv, 'soat_anh': ACT.SOAT_THU_VIEN}
    so['dung_luong_mb'] = {t: round((ra / t).stat().st_size / 1e6, 2) for t in ('thanh_pho_mua_acid.glb', 'boi_canh_mua_acid_goc.glb')}
    if ra_app:  # bản dùng ở web: thân giữ nguyên, bối cảnh qua bước chỉnh màu vai nền (GUIDE_SA_BAN 3a.6, quy tắc '11-16')
        ra_app.mkdir(parents=True, exist_ok=True)
        (ra_app / 'thanh_pho_mua_acid.glb').write_bytes((ra / 'thanh_pho_mua_acid.glb').read_bytes())
        r = subprocess.run(['/usr/bin/python3', str(HERE / 'chinh_mau_glb.py'), str(ra / 'boi_canh_mua_acid_goc.glb'), str(ra_app / 'boi_canh_mua_acid.glb'), '--bai', '11-16'],
                           capture_output=True, text=True)
        so['chinh_mau'] = (r.stdout + r.stderr).strip().splitlines()[-6:]
        if r.returncode:
            raise RuntimeError('chinh_mau_glb.py lỗi: ' + r.stderr)
        (ra / 'boi_canh_mua_acid.glb').write_bytes((ra_app / 'boi_canh_mua_acid.glb').read_bytes())
        so['dung_luong_app_mb'] = {t.name: round(t.stat().st_size / 1e6, 2) for t in ra_app.glob('*.glb')}
    (ra / 'so_do_chi_tiet.json').write_text(json.dumps(so, ensure_ascii=False, indent=1), encoding='utf-8')
    print('CHI TIẾT XONG', json.dumps({'e14': e14, 'tam_giac': tam_giac, 'mb': so['dung_luong_mb']}, ensure_ascii=False))


# ---------------------------------------------------------------- ảnh có ánh sáng từ đúng hai GLB web dùng
def main_anh(args):
    i = args.index('--anh')
    rest = [a for a in args[i + 1:] if not a.startswith('--')]
    vao = Path(rest[0]).resolve() if rest else APP / 'assets/models/h11_mua_acid'
    ra = Path(rest[1]).resolve() if len(rest) > 1 else SSD / 'anh_0312'
    ra.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for t in ('thanh_pho_mua_acid.glb', 'boi_canh_mua_acid.glb'):
        bpy.ops.import_scene.gltf(filepath=str(vao / t))
    sc = bpy.context.scene
    may = tao_may_quay(1 / M_MOI_DV)
    if '--cycles' in args:
        sc.render.engine = 'CYCLES'
        sc.cycles.device, sc.cycles.samples, sc.cycles.use_denoising = 'CPU', 48, True
        eng = 'CYCLES'
    else:
        eng = ACT.chon_eevee(sc)
        for ten, gt in (('taa_render_samples', 32), ('use_shadows', True), ('shadow_ray_count', 2), ('use_raytracing', False)):
            if hasattr(sc.eevee, ten):
                setattr(sc.eevee, ten, gt)
    w = bpy.data.worlds.new('Troi')
    w.use_nodes = True
    nt = w.node_tree
    env = nt.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(str(ACT.TROI_HDR), check_existing=True)
    nt.links.new(env.outputs['Color'], nt.nodes['Background'].inputs['Color'])
    nt.nodes['Background'].inputs['Strength'].default_value = .8
    sc.world = w
    sun = bpy.data.lights.new('Nang', 'SUN')
    sun.energy, sun.angle, sun.color = 3.6, math.radians(1.5), (1.0, .953, .875)
    so = bpy.data.objects.new('Nang', sun)
    sc.collection.objects.link(so)
    # cùng hướng nắng của kit/troi_ngoai.js: mặt trời ở (x + 9, 12, z + 14) so với tâm khu
    so.rotation_euler = Vector(K.bl(-9, -12, -14)).to_track_quat('-Z', 'Y').to_euler()
    vt = [v.identifier for v in sc.view_settings.bl_rna.properties['view_transform'].enum_items]
    sc.view_settings.view_transform = 'AgX' if 'AgX' in vt else 'Filmic'
    sc.render.image_settings.file_format = 'PNG'
    for o in bpy.data.objects:
        if o.type == 'EMPTY':
            o.hide_render = True
    chup_bo(ra, 'anh_sang', may)
    print('ẢNH ÁNH SÁNG XONG', eng)


GAN = {  # ảnh cận soát chi tiết: (đích mét thế giới, az, el, xa mét, ống kính dọc)
    'thap': ((-14.56, 8., .96), -18, 16, 46, 30), 'van': ((-12.76, 1.6, 5.56), 12, 22, 9, 30), 'nha_may': ((-42., 9., -6.), 22, 14, 70, 30),
    'ong_khoi': ((-33.2, 22., -7.04), -12, 8, 34, 30), 'tram': ((25.2, 1.4, 5.92), -18, 20, 13, 30), 'xe': ((3.0, 1., 20.), 14, 16, 26, 30),
    'xe_1': ((-19.6, .8, 23.76), 30, 16, 9, 30), 'bia_da': ((42.16, 2., 8.16), -20, 14, 13, 30), 'ho': ((23., 1., -4.), 0, 38, 70, 30),
    'nha_pho': ((0., 7., -27.), 0, 12, 55, 30),
}


def main_gan(args):
    """--gan [<tệp.blend>] [<thư mục ra>]: ảnh cận Workbench có ảnh vân của từng món (soát chi tiết bằng mắt)."""
    i = args.index('--gan')
    rest = [a for a in args[i + 1:] if not a.startswith('--')]
    blend = Path(rest[0]).resolve() if rest else SSD / 'chi_tiet_0312/thanh_pho_mua_acid.blend'
    ra = Path(rest[1]).resolve() if len(rest) > 1 else SSD / 'chi_tiet_0312/gan'
    ra.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.open_mainfile(filepath=str(blend))
    sc = bpy.context.scene
    ACT.thiet_lap_workbench(sc, 'TEXTURE')
    for ten, (dich, az, el, xa, fov) in GAN.items():
        cam = kt.may_quay('c_' + ten, dich, el, az, xa, ong_kinh_doc=fov)
        kt.chup(cam, ra / f'gan_{ten}.png', 800, 600)
    print('GAN XONG')


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    if '--gan' in args:
        main_gan(args)
    elif '--chi-tiet' in args:
        main_chi_tiet(args)
    elif '--anh' in args:
        main_anh(args)
    else:
        main_kho_tho(Path(args[0]).resolve() if args else SSD / 'kho_tho_0312')
