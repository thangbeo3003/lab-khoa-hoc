"""Chế độ --chi-tiet của dung_nha_may_ammonia.py: dựng nhà máy ammonia chi tiết trong Blender, ảnh kiểm, xuất hai GLB.

Chạy (từ app/):  bash tools/chay_blender.sh tools/dung_nha_may_ammonia.py --chi-tiet <thư mục ra SSD> [--ra-app <thư mục assets/models/h11_ammonia>]
Chụp ảnh có chất liệu từ tệp .blend đã lưu:  ... dung_nha_may_ammonia.py --chup <tệp.blend> <thư mục ra>
Chú thích chèn giữa dòng nhiều lệnh dùng /* */.
"""

import json
import math
import struct
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import ammonia_canh as CANH  # noqa: E402
import ammonia_kit as K  # noqa: E402
import ammonia_ong as ONG  # noqa: E402
import ammonia_thiet_bi as TB  # noqa: E402
import dung_nha_may_ammonia as kt  # noqa: E402

APP = HERE.parent
THU_VIEN = APP / 'assets/models/chung/chat_lieu'
NGUON = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_boi_canh_lo_cao/nguon_poly_haven')
MON_THIET_BI = ['feed', 'comp', 'tower', 'catbox', 'cool', 'sep', 'loop', 'panel']
DUNG = {'feed': TB.feed, 'comp': TB.comp, 'tower': TB.tower, 'catbox': TB.catbox, 'cool': TB.cool, 'sep': TB.sep, 'loop': TB.loop, 'panel': TB.panel}
TEN_BAT_BUOC = ['Feed_Van', 'Comp_Dongho', 'Comp_Puli', 'Tower_VoTruoc', 'Tower_VoSau', 'Tower_LongVo', 'Tower_TangXucTac1', 'Tower_TangXucTac2', 'Tower_TangXucTac3',
                'Tower_Dongho', 'CatBox_DongHat', 'Sep_CuaKinh', 'Loop_Van', 'Panel_MatBang']


def ve_bai(*v):
    """Nghịch đảo của kt.tu_bai(): mét → đơn vị sa bàn. Cùng hệ số kt.M_MOI_DV, chỉ gọi ở xuat_quy_doi()."""
    return tuple(x / kt.M_MOI_DV for x in v)


def dung_tat_ca():
    """Dựng thiết bị từng món, ống, rồi tạo đối tượng Blender. Trả về ({tên món: Mon}, {tên món: Empty}, bảng ống mét)."""
    mons = {}
    for ten in MON_THIET_BI:
        x, z = kt.AT[ten]
        m = K.Mon(ten, (x, 0., z))
        DUNG[ten](m)
        mons[ten] = m
    mp = K.Mon('pipes', (0., 0., 0.))
    R = ONG.dung_ong(mp, kt.tu_bai)
    mons['pipes'] = mp
    empties = {}
    for ten, m in mons.items():
        e = bpy.data.objects.new('Mon_' + ten, None)
        e.empty_display_type = 'PLAIN_AXES'
        e.empty_display_size = 1.0
        bpy.context.scene.collection.objects.link(e)
        e.location = K.bl(*m.at)  # mét; xuat_quy_doi() đổi sang đơn vị sa bàn khi xuất
        for k_, v in m.prop.items():
            e[k_] = v
        empties[ten] = e
        for khoi in m.khoi.values():
            K.tao_mesh(khoi, e, THU_VIEN)
        for ten_moc, p in m.moc:
            K.moc_empty(ten_moc, e, p)
    return mons, empties, R


def doc_tam_giac(objs):
    n = 0
    for o in objs:
        if o.type == 'MESH':
            n += sum(len(p.vertices) - 2 for p in o.data.polygons)
    return n


def kich_thuoc_mon(empties):
    bpy.context.view_layer.update()
    ra = {}
    for ten, e in empties.items():
        if ten == 'pipes':
            continue
        lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
        for o in e.children:
            if o.type != 'MESH':
                continue
            for c in o.bound_box:
                p = o.matrix_world @ Vector(c)
                lo = Vector((min(lo.x, p.x), min(lo.y, p.y), min(lo.z, p.z)))
                hi = Vector((max(hi.x, p.x), max(hi.y, p.y), max(hi.z, p.z)))
        ra[ten] = {'rong_m': round(hi.x - lo.x, 1), 'sau_m': round(hi.y - lo.y, 1), 'cao_m': round(hi.z - lo.z, 1)}
    return ra


def do_e14_mon(cam, empties):
    sc = bpy.context.scene
    us, vs = [], []
    for ten, e in empties.items():
        if ten == 'pipes':
            continue
        for o in e.children:
            if o.type != 'MESH':
                continue
            for c in o.bound_box:
                p = world_to_camera_view(sc, cam, o.matrix_world @ Vector(c))
                us.append(p.x)
                vs.append(p.y)
    u0, u1, v0, v1 = max(0, min(us)), min(1, max(us)), max(0, min(vs)), min(1, max(vs))
    return {'ngangPc': round((u1 - u0) * 100), 'caoPc': round((v1 - v0) * 100)}


def thiet_lap_workbench(sc, kieu):
    sc.render.engine = 'BLENDER_WORKBENCH'
    sh = sc.display.shading
    sh.light, sh.color_type = 'STUDIO', kieu
    sh.show_shadows, sh.show_cavity, sh.show_object_outline = True, True, kieu == 'MATERIAL'
    sh.shadow_intensity = .35
    sh.cavity_type = 'WORLD'
    sc.display.light_direction = (.45, -.35, .82)
    sc.render.film_transparent = False
    sc.render.image_settings.file_format = 'PNG'
    if not sc.world:
        sc.world = bpy.data.worlds.new('Nen')
    sc.world.color = (.78, .86, .95)


def tao_may_quay(k=1.0):
    """Ba khung soát. k: hệ số đổi mét → đơn vị của cảnh (1 = cảnh .blend theo mét; 1/8 = cảnh nhập từ GLB theo đơn vị sa bàn).
    Vào bài: đúng hướng nhìn của bài (giao_an.js view: el 30°, az −10°, ống kính 22°). Xiên: cùng kiểu khung ngoài trời của 12-38
    (lesson.js 12-38: el 13°, ống kính 37°) nên mép trên khung vượt chân trời, thấy trời và đồi xa."""
    def mq(ten, dich, el, az, xa, **kw):
        if 'truc_giao' in kw:
            kw['truc_giao'] *= k
        o = kt.may_quay(ten, tuple(v * k for v in dich), el, az, xa * k, **kw)
        o.data.clip_start, o.data.clip_end = .5 * k, 3000 * k
        return o
    vao_bai = mq('VaoBai', kt.tu_bai(0, 1.3, .2), 30, -10, 180)
    tu_tren = mq('TuTren', kt.tu_bai(0, 0, .4), 89.9, 0, 240, truc_giao=124)
    xien = mq('Xien', kt.tu_bai(.4, 1.0, 0), 13, -38, 105, ong_kinh_doc=37)
    return vao_bai, tu_tren, xien


KHO = {'vao_bai': (808, 709), 'tu_tren': (1240, 900), 'xien': (1280, 720)}


def chup_bo(ra, tien_to, may):
    for ten, cam in zip(('vao_bai', 'tu_tren', 'xien'), may):
        w, h = KHO[ten]
        kt.chup(cam, ra / f'{tien_to}_{ten}.png', w, h)


# ---------------------------------------------------------------- xuất GLB
def goi_gltf(duong, **kw):
    """Gọi bộ xuất glTF; tham số nào bản Blender không biết thì bỏ và thử lại."""
    for _ in range(8):
        try:
            return bpy.ops.export_scene.gltf(filepath=str(duong), export_format='GLB', **kw)
        except TypeError as e:
            ten = str(e).split('keyword "')[1].split('"')[0] if 'keyword "' in str(e) else None
            if not ten or ten not in kw:
                raise
            print('bỏ tham số xuất không có ở bản này:', ten)
            kw.pop(ten)
    raise RuntimeError('xuất glTF lỗi')


def chon(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)


def doc_glb(duong):
    b = Path(duong).read_bytes()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    o = 20 + n
    nb = struct.unpack('<I', b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + nb]


def ghi_glb(duong, j, binb):
    js = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    while len(js) % 4:
        js += b' '
    binb = bytes(binb) + b'\0' * (-len(binb) % 4)
    tong = 12 + 8 + len(js) + 8 + len(binb)
    with open(duong, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, tong))
        f.write(struct.pack('<I4s', len(js), b'JSON') + js)
        f.write(struct.pack('<I4s', len(binb), b'BIN\0') + binb)


def va_thu_vien_glb(j, binb):
    """Vật liệu dùng bộ CC0 của thư viện (extras.bo do K.gan_ban_do ghi): đặt hệ số nhám = nhám vai / nhám TB của ảnh (≤ 1), kim loại = của vai,
    độ mạnh pháp tuyến, và tỉ lệ lặp vân KHR_texture_transform (UV là mét / TILE_M; ảnh tileable nên bỏ dịch gốc). Soát ảnh trong GLB đúng là tệp
    thư viện (DEFINE_CHAT_LIEU 2c luật 2): trả danh sách ảnh và có trùng byte với tệp không."""
    tv = K.thu_vien_json(THU_VIEN)
    soat = {}
    dung_tt = False
    for m in j.get('materials', []):
        ex = m.get('extras') or {}
        bo = ex.get('bo')
        if bo not in K.BO_CC0:
            continue
        pb = m.setdefault('pbrMetallicRoughness', {})
        pb['roughnessFactor'] = round(min(1.0, float(ex['nham']) / tv['nham_tb']), 4)
        pb['metallicFactor'] = round(float(ex['kimLoai']), 4)
        if 'mauBu' in ex:
            pb['baseColorFactor'] = [float(c) for c in ex['mauBu']] + [1.0]
        s = float(ex.get('lapVan', 1.0))
        tis = [pb.get('baseColorTexture'), pb.get('metallicRoughnessTexture'), m.get('normalTexture')]
        if m.get('normalTexture'):
            m['normalTexture']['scale'] = float(ex.get('phapManh', 1.0))
        for ti in tis:
            if ti is None:
                continue
            ti.setdefault('extensions', {})['KHR_texture_transform'] = {'scale': [s, s]}
            dung_tt = True
        for k, ti in zip(('van', 'nham', 'phap'), tis):
            if ti is None:
                soat[f'{bo}_{k}'] = 'THIẾU trong GLB'
                continue
            im = j['images'][j['textures'][ti['index']]['source']]
            v = j['bufferViews'][im['bufferView']]
            o = v.get('byteOffset', 0)
            soat[f'{bo}_{k}'] = 'trùng byte tệp thư viện' if bytes(binb[o:o + v['byteLength']]) == (THU_VIEN / tv[bo][k]).read_bytes() else 'KHÁC tệp thư viện (bộ xuất mã hoá lại)'
    if dung_tt:
        for key in ('extensionsUsed',):
            j[key] = sorted(set(j.get(key, [])) | {'KHR_texture_transform'})
    return soat


def va_vat_lieu_than(duong):
    """Sau khi xuất: đặt hệ số màu của vật liệu vai (bộ xuất có thể bỏ màu khi nhân với ảnh vân) và ghi vai, ảnh vân vào extras.
    Bộ CC0 (03/12): màu nhân hệ số bù sáng (≤ 1) để màu trung bình của bề mặt đúng màu vai; nhám, kim loại, pháp tuyến, tỉ lệ lặp ở va_thu_vien_glb()."""
    j, binb = doc_glb(duong)
    n = 0
    for m in j.get('materials', []):
        ten = m.get('name', '')
        ex = m.setdefault('extras', {})
        if ten.startswith('Vai · '):
            vai = ten.split(' · ', 1)[1].split('.')[0]
            hexa = K.VAI[vai][0]
            pb = m.setdefault('pbrMetallicRoughness', {})
            bu = float(ex.get('buSang', 1.0))
            pb['baseColorFactor'] = [min(1.0, c * bu) for c in K.tuyen(hexa)] + [1.0]
            ten_vai = K.VAI_GOC.get(vai, vai)
            if ten_vai in K.VAI_BANG or ten_vai == 'gach':  # vai của bảng chung kit/chat_lieu.js BANG (+ gạch chịu lửa của thư viện): web đếm ở __kiemChatLieu (E18)
                ex['vai'] = ten_vai
                ex['anhVan'] = ex.get('anhVan')  # K.gan_ban_do đã ghi đúng tệp của bộ; vai không vân: None
                if ten_vai != vai:
                    ex['mauVai'] = vai
                n += 1
            else:  # lòng tháp, hạt Fe, mặt số, kính trong, tôn kho: màu riêng của món, không phải vai thân máy
                ex.pop('vai', None)
                ex.pop('anhVan', None)
                ex['chucNang'] = vai
        elif ten.startswith('Chức năng · '):
            ex.pop('vai', None)
            ex['chucNang'] = ten.split(' · ', 1)[1].split('.')[0]
    SOAT_THU_VIEN[Path(duong).name] = va_thu_vien_glb(j, binb)
    ghi_glb(duong, j, binb)
    return n


SOAT_THU_VIEN = {}  # {tệp GLB: {ảnh: trùng byte tệp thư viện hay không}} ghi vào so_do_chi_tiet.json


def va_vat_lieu_canh(duong):
    """Bối cảnh: chỉ bước va_thu_vien_glb (vật liệu bối cảnh không có vai thân thiết bị)."""
    j, binb = doc_glb(duong)
    SOAT_THU_VIEN[Path(duong).name] = va_thu_vien_glb(j, binb)
    ghi_glb(duong, j, binb)


def xuat_quy_doi(empties, goc_canh):
    """CHỖ QUY ĐỔI Ở LÚC XUẤT: mỗi món nhận vị trí AT của bài (đơn vị sa bàn) và tỉ lệ 1/8; con của nó vẫn ở toạ độ mét cục bộ.
    Cảnh nhận tỉ lệ 1/8 ở gốc. Gọi sau khi đã lưu .blend (tệp .blend giữ nguyên mét)."""
    k = 1 / kt.M_MOI_DV
    for ten, e in empties.items():
        x, y, z = e.location.x, e.location.y, e.location.z  # Blender: (x, −z web, y web), mét
        e.location = ve_bai(x, y, z)
        e.scale = (k, k, k)
    goc_canh.scale = (k, k, k)


def main_chi_tiet(args):
    ra = Path(args[args.index('--chi-tiet') + 1]).resolve()
    ra_app = Path(args[args.index('--ra-app') + 1]).resolve() if '--ra-app' in args else None
    ra.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system, sc.unit_settings.scale_length = 'METRIC', 1.0
    mons, empties, R = dung_tat_ca()
    objs_than = [o for o in bpy.data.objects]
    CANH.dung_canh(NGUON)
    canh_tv = K.gan_thu_vien_canh(THU_VIEN)  # sân, mép sân bê tông; rào, cột đèn thép trần (thư viện chung, 03/12)
    objs_canh = [o for o in bpy.data.objects if o not in objs_than]
    goc_canh = bpy.data.objects.new('Goc_BoiCanh', None)
    bpy.context.scene.collection.objects.link(goc_canh)
    for o in objs_canh:
        if o.parent is None:
            o.parent = goc_canh
    bpy.context.view_layer.update()

    thieu = [t for t in TEN_BAT_BUOC if t not in bpy.data.objects]
    if thieu:
        raise RuntimeError('Thiếu phần có tên: ' + ', '.join(thieu))

    # ảnh Workbench (màu phẳng theo vật liệu) và Workbench có ảnh vân
    may = tao_may_quay()
    thiet_lap_workbench(sc, 'MATERIAL')
    chup_bo(ra, 'wb_mau', may)
    thiet_lap_workbench(sc, 'TEXTURE')
    chup_bo(ra, 'wb_chat_lieu', may)
    kt_thuoc = kich_thuoc_mon(empties)
    e14 = do_e14_mon(may[0], empties)

    tam_giac = {'than': doc_tam_giac([o for o in objs_than if o.type == 'MESH']), 'canh': doc_tam_giac([o for o in objs_canh if o.type == 'MESH']),
                'theo_mon': {t: doc_tam_giac([c for c in e.children if c.type == 'MESH']) for t, e in empties.items()}}
    so = {'e14_vao_bai': e14, 'kich_thuoc_m': kt_thuoc, 'tam_giac': tam_giac, 'tuyen_ong_m': {k_: [list(p) for p in v] for k_, v in R.items()},
          'phan_co_ten': TEN_BAT_BUOC}
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(ra / 'nha_may_ammonia.blend'), compress=True)

    for o in may:
        bpy.data.objects.remove(o, do_unlink=True)
    xuat_quy_doi(empties, goc_canh)
    bpy.context.view_layer.update()
    kw = dict(export_animations=False, export_extras=True, export_cameras=False, export_lights=False, use_selection=True, export_image_quality=85)
    chon([o for o in objs_than if o.name in bpy.data.objects])
    goi_gltf(ra / 'nha_may_ammonia.glb', **kw)
    so['vat_lieu_vai_da_va'] = va_vat_lieu_than(ra / 'nha_may_ammonia.glb')
    chon(objs_canh + [goc_canh])
    # bối cảnh xuất BẢN GỐC (chưa chỉnh màu); bước sau: /usr/bin/python3 tools/chinh_mau_glb.py boi_canh_ammonia_goc.glb boi_canh_ammonia.glb --bai 11-04
    goi_gltf(ra / 'boi_canh_ammonia_goc.glb', export_gpu_instances=True, export_vertex_color='ACTIVE', **kw)
    va_vat_lieu_canh(ra / 'boi_canh_ammonia_goc.glb')
    so['thu_vien_chat_lieu'] = {'canh_luoi_gan': canh_tv, 'soat_anh': SOAT_THU_VIEN}
    so['dung_luong_mb'] = {t: round((ra / t).stat().st_size / 1e6, 2) for t in ('nha_may_ammonia.glb', 'boi_canh_ammonia_goc.glb')}
    (ra / 'so_do_chi_tiet.json').write_text(json.dumps(so, ensure_ascii=False, indent=1), encoding='utf-8')
    if ra_app:  # chỉ thân thiết bị (không qua bước chỉnh màu); bối cảnh chép sau khi chỉnh màu
        ra_app.mkdir(parents=True, exist_ok=True)
        (ra_app / 'nha_may_ammonia.glb').write_bytes((ra / 'nha_may_ammonia.glb').read_bytes())
    print('CHI TIẾT XONG', json.dumps({'e14': e14, 'tam_giac': tam_giac, 'mb': so['dung_luong_mb']}))


TROI_HDR = NGUON / 'kloofendal_48d_partly_cloudy_puresky_4k.hdr'  # cùng ảnh gốc với trời 360° của web (assets/models/chung/troi_kloofendal.webp)


def chon_eevee(sc):
    for ten in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try:
            sc.render.engine = ten
            return ten
        except TypeError:
            continue
    raise RuntimeError('bản Blender này không có EEVEE')


def main_anh(args):
    """--anh <thư mục có nha_may_ammonia.glb + boi_canh_ammonia.glb ĐÃ chỉnh màu> <thư mục ra> [--cycles]
    Ảnh CÓ ÁNH SÁNG từ đúng hai GLB web dùng (nhập lại vào cảnh trống): trời HDR cùng nguồn ảnh trời của web, nắng một nguồn theo góc
    kit/troi_ngoai.js (mặt trời ở (x + 9, 12, z + 14) so với tâm khu), bóng đổ. Mặc định EEVEE; --cycles dùng Cycles CPU nếu EEVEE không chạy nền.
    Đo lại E14 trên GLB (hộp bao các món có thẻ tên ở khung vào bài)."""
    i = args.index('--anh')
    vao, ra = Path(args[i + 1]).resolve(), Path(args[i + 2]).resolve()
    ra.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for t in ('nha_may_ammonia.glb', 'boi_canh_ammonia.glb'):
        bpy.ops.import_scene.gltf(filepath=str(vao / t))
    sc = bpy.context.scene
    k = 1 / kt.M_MOI_DV
    may = tao_may_quay(k)
    if '--cycles' in args:
        sc.render.engine = 'CYCLES'
        sc.cycles.device, sc.cycles.samples, sc.cycles.use_denoising = 'CPU', 48, True
        eng = 'CYCLES'
    else:
        eng = chon_eevee(sc)
        ee = sc.eevee
        for ten, gt in (('taa_render_samples', 32), ('use_shadows', True), ('shadow_ray_count', 2), ('use_raytracing', False)):
            if hasattr(ee, ten):
                setattr(ee, ten, gt)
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
    so.rotation_euler = Vector(K.bl(-9, -12, -14)).to_track_quat('-Z', 'Y').to_euler()
    vt = [v.identifier for v in sc.view_settings.bl_rna.properties['view_transform'].enum_items]
    sc.view_settings.view_transform = 'AgX' if 'AgX' in vt else 'Filmic'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.film_transparent = False
    for o in bpy.data.objects:  # GLB nhập vào: Empty mốc to bằng đơn vị cũ, ẩn khỏi ảnh
        if o.type == 'EMPTY':
            o.hide_render = True
    chup_bo(ra, 'anh_sang', may)
    # E14 trên GLB: lưới con của các Mon_* trừ ống
    bpy.context.view_layer.update()
    us, vs = [], []
    for o in bpy.data.objects:
        if o.type != 'MESH':
            continue
        p = o.parent
        while p is not None and not p.name.startswith('Mon_'):
            p = p.parent
        if p is None or p.name.startswith('Mon_pipes'):
            continue
        for c in o.bound_box:
            q = world_to_camera_view(sc, may[0], o.matrix_world @ Vector(c))
            us.append(q.x)
            vs.append(q.y)
    e14 = {'ngangPc': round((min(1, max(us)) - max(0, min(us))) * 100), 'caoPc': round((min(1, max(vs)) - max(0, min(vs))) * 100)}
    (ra / 'anh_sang_e14.json').write_text(json.dumps({'may': eng, 'e14_vao_bai_glb': e14}, ensure_ascii=False), encoding='utf-8')
    print('ẢNH ÁNH SÁNG XONG', eng, json.dumps(e14))


def mo_cua_thap():
    """Soát cửa tháp: xoay Tower_VoTruoc −1,95 rad quanh bản lề (đúng như web), tầng Fe tô cam phát sáng giả."""
    d = bpy.data.objects['Tower_VoTruoc']
    d.rotation_euler.z = -1.95
    for i in (1, 2, 3):
        for mat in bpy.data.objects[f'Tower_TangXucTac{i}'].data.materials:
            mat.diffuse_color = (1.0, .35, .08, 1)


GAN = {  # ảnh cận để soát chi tiết từng món: (món, đích mét web cục bộ của món, az, el, xa mét, ống kính dọc độ)
    'feed': ('feed', (0, 6, 3), -25, 22, 48, 30), 'comp': ('comp', (0, 4.5, 0), -22, 24, 42, 30), 'tower_duoi': ('tower', (0, 9, 0), -20, 14, 70, 30),
    'tower_tren': ('tower', (0, 22, 0), -15, 12, 52, 30), 'cool': ('cool', (0, 4.5, 0), -20, 24, 40, 30), 'sep': ('sep', (0, 8, 0), -20, 15, 56, 30),
    'loop': ('loop', (1.5, 2.5, 1), -25, 25, 24, 30), 'panel': ('panel', (0, 2, 1), -20, 18, 16, 30), 'catbox': ('catbox', (0, .8, 0), -25, 28, 11, 30),
    'ong_b': ('pipes', (-7, 19, -.4), -35, 8, 46, 34), 'ong_b_dinh': ('pipes', (-3, 27.5, -.4), 25, 12, 16, 34),
    'ong_r': ('pipes', (24, 10, -6), 35, 10, 34, 34),
}


def main_gan(args):
    """Ảnh cận Workbench có ảnh vân của từng món (soát chi tiết bằng mắt). Dùng: --gan <tệp.blend> <thư mục ra>"""
    blend = Path(args[args.index('--gan') + 1]).resolve()
    ra = Path(args[args.index('--gan') + 2]).resolve()
    bpy.ops.wm.open_mainfile(filepath=str(blend))
    sc = bpy.context.scene
    thiet_lap_workbench(sc, 'TEXTURE')
    GAN['thap_mo'] = ('tower', (0, 14, 0), -8, 10, 60, 30)
    mo_cua_thap()
    for ten, (mon, dich, az, el, xa, fov) in GAN.items():
        e = bpy.data.objects['Mon_' + mon]
        gx, gz = kt.AT.get(mon, (0, 0)) if mon != 'pipes' else (0, 0)
        cam = kt.may_quay('c_' + ten, (gx + dich[0], dich[1], gz + dich[2]), el, az, xa, ong_kinh_doc=fov)
        kt.chup(cam, ra / f'gan_{ten}.png', 800, 600)
    print('GAN XONG')
