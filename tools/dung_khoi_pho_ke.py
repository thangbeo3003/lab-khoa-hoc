"""Khối thô CHEM10-08. Từ app/: bash tools/chay_blender.sh tools/dung_khoi_pho_ke.py [thư_mục_ra]"""
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dung_nha_may_ammonia as kit

DEFAULT = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_khoi_pho_ke/khoi_tho_0312')
# Toạ độ theo may_3d.js: X ngang, Y cao trên bàn, +Z về người học, đơn vị mét.
kit.MAU.update({
    'men': (.75, .79, .78, 1), 'vo': (.39, .47, .50, 1),
    'dem': (.14, .18, .20, 1), 'bang': (.10, .17, .20, 1),
    'tay': (.72, .45, .20, 1), 'kinh_mau': (.55, .72, .72, 1),
    'phong': (.88, .89, .87, 1), 'cua_so': (.82, .88, .92, 1),
    'ban': (.48, .54, .54, 1), 'tu': (.70, .74, .71, 1),
    'chum_1': (.39, .84, .75, 1), 'chum_2': (.99, .71, .35, 1),
})


def hop(ten, x, y, z, w, h, d, vai, mon=None, bo=.008):
    ob = kit.hop(ten, x, y, z, w, h, d, vai, mon)
    # Bevel tính theo mét sau khi áp kích thước lên mesh.
    ob.data.transform(Matrix.Diagonal(Vector((*ob.scale, 1))))
    ob.scale = (1, 1, 1)
    bevel = ob.modifiers.new('Mép', 'BEVEL')
    bevel.width = min(bo, min(w, h, d) / 3)
    bevel.segments = 3
    ob.modifiers.new('Pháp tuyến', 'WEIGHTED_NORMAL')
    return ob


def chu(noi_dung, x, y, z, co, vai='dem', nam=False):
    bpy.ops.object.text_add(location=kit.bl(x, y, z))
    ob = bpy.context.object
    ob.name = 'Chu_' + noi_dung
    ob.data.body = noi_dung
    ob.data.size = co
    ob.data.align_x = 'CENTER'
    ob.data.align_y = 'CENTER'
    font_path = Path('/System/Library/Fonts/Supplemental/Arial.ttf')
    if font_path.exists():
        ob.data.font = bpy.data.fonts.load(str(font_path), check_existing=True)
    if not nam:
        ob.rotation_euler.x = math.pi / 2
    return kit.dat(ob, vai)


def phong():
    hop('San', 0, -.92, 0, 8, .08, 7, 'phong')
    hop('TuongSau', 0, 1, -1.78, 8, 3.76, .10, 'phong')
    hop('KhungSo', -.28, 1.1, -1.69, 2.9, 1.22, .10, 'tu')
    hop('CuaSo', -.28, 1.1, -1.63, 2.84, 1.16, .028, 'cua_so')
    for x in (-.77, .21):
        hop('DoCua', x, 1.1, -1.60, .027, 1.18, .035, 'men')
    hop('BeCua', -.28, .49, -1.60, 3.0, .034, .20, 'men')
    hop('MatBan', 0, -.031, 0, 2.94, .062, 1.08, 'ban')
    for x in (-1.13, 1.13):
        hop('ChanTu', x, -.848, -.02, .49, .064, .79, 'dem')
        hop('TuMay', x, -.439, 0, .54, .754, .88, 'tu')
        for y in (-.21, -.46, -.69):
            hop('NganKeo', x, y, .45, .51, .217, .026, 'men')
            hop('TayKeo', x, y+.065, .48, .19, .014, .035, 'vo')
    kit.nguoi('Moc170', -1.83, -.08)
    for ob in bpy.context.scene.objects:
        if ob.name.startswith('Moc170'):
            ob.location.z -= .88


def gia_mau():
    hop('GiaMau', -1.07, .04, .31, .57, .08, .21, 'vo')
    for x, mau in zip((-1.27, -1.07, -.87), ('Cl', 'Cu', 'Mg')):
        kit.tru('Lo_' + mau, x, .164, .31, .053, .17, 'kinh_mau')
        kit.tru('Co_' + mau, x, .258, .31, .030, .026, 'kinh_mau')
        kit.tru('Nap_' + mau, x, .282, .31, .041, .028, 'dem')
        hop('Nhan_' + mau, x, .16, .36, .089, .061, .006, 'men')
        chu(mau, x, .16, .365, .044)


def duong_ion(i, t):
    # Cùng phép chiếu trên mặt cắt như ionPosition(i,t) và point() trong may_3d.js.
    r = .24 + i * .075
    a = math.pi * t
    return (-.412 + (.16 + r*math.sin(a))*1.15, .646 - (.04 + r*(1-math.cos(a)))*.57, .234)


def buong():
    hop('NocBuong', -.04, .685, .214, .77, .022, .135, 'vo', 'buong')
    for x in (-.42, .34):
        hop('SuonBuong', x, .397, .213, .012, .56, .13, 'vo', 'buong')
    hop('LungBuong', -.04, .391, .177, .77, .57, .04, 'bang', 'buong')
    sx, sy, sz = duong_ion(0, 0)
    for k in range(3):
        hop('DienCucNguon', sx-.088+k*.032, sy, sz-.01, .014, .052, .044, 'men', 'buong')
    hop('KheNguon', sx-.004, sy, sz, .011, .028, .022, 'tay', 'buong')
    kit.tru('CucTu', -.125, .445, .202, .085, .008, 'vo', 'buong', truc='z')
    for i in range(3):
        x, y, z = duong_ion(i, 1)
        hop('BanThu_' + str(i), x-.016, y, z, .032, .025, .032, 'tay', 'buong')
    # Hai đường tĩnh chỉ để duyệt khả năng đọc mặt cắt của mẫu Cl.
    for i in range(2):
        data = bpy.data.curves.new('NetMinhHoaCl', 'CURVE')
        data.dimensions = '3D'
        data.bevel_depth = .0038
        spline = data.splines.new('POLY')
        spline.points.add(48)
        for k, pt in enumerate(spline.points):
            pt.co = (*kit.bl(*duong_ion(i, k/48)), 1)
        ob = bpy.data.objects.new('DuongCl' + str(i), data)
        bpy.context.collection.objects.link(ob)
        kit.dat(ob, 'chum_' + str(i+1))

    pivot = bpy.data.objects.new('BanLeNap', None)
    bpy.context.collection.objects.link(pivot)
    pivot.location = kit.bl(-.04, .685, .278)
    nap = hop('NapBuong', -.04, .40, .277, .77, .57, .030, 'vo', 'buong', .014)
    tay = hop('TayMo', -.04, .157, .309, .20, .025, .042, 'tay', 'buong')
    nhan = chu('BUỒNG PHÂN TÍCH', -.04, .42, .294, .055, 'men')
    bpy.context.view_layer.update()
    for ob in (nap, tay, nhan):
        ob.parent = pivot
        ob.matrix_parent_inverse = pivot.matrix_world.inverted()
    return pivot


def may():
    for x in (-.66, .66):
        for z in (-.20, .20):
            kit.tru('ChanMay', x, .018, z, .045, .036, 'dem')
    hop('KhungMay', 0, .35, -.048, 1.54, .63, .42, 'vo', bo=.035)
    hop('DeMay', 0, .062, .007, 1.54, .055, .53, 'dem', bo=.018)
    hop('Nguon', -.599, .392, .206, .342, .616, .136, 'men', 'nap', .022)
    hop('HocNap', -.60, .421, .275, .243, .235, .022, 'dem', 'nap')
    for ten, r, z, vai in [('Bich', .079, .303, 'vo'), ('DauNoi', .052, .328, 'men'), ('CuaNap', .027, .35, 'dem')]:
        kit.tru(ten, -.60, .421, z, r, .03, vai, 'nap', truc='z')
    chu('CỬA MẪU', -.60, .218, .277, .043)
    hop('Detector', .557, .392, .209, .426, .616, .132, 'men', 'detector', .022)
    hop('VienPho', .557, .49, .284, .364, .235, .026, 'dem', 'detector')
    hop('MatPho', .557, .49, .300, .340, .210, .007, 'bang', 'detector')
    chu('CHỜ ĐO', .557, .49, .305, .054, 'men')
    chu('DETECTOR', .54, .322, .278, .042)
    kit.tru('NutDo', .637, .217, .281, .032, .031, 'tay', 'detector', truc='z')
    hop('ChanManHinh', 1.065, .010, -.12, .32, .020, .195, 'vo')
    hop('TruManHinh', 1.065, .16, -.14, .049, .28, .041, 'vo')
    hop('ManHinhPhu', 1.065, .412, -.14, .49, .30, .032, 'vo')
    hop('MatManHinhPhu', 1.065, .412, -.121, .458, .264, .008, 'bang')
    chu('CHỜ ĐO', 1.065, .412, -.115, .040, 'men')
    hop('BanPhim', 1.065, .011, .123, .338, .022, .13, 'vo')
    return buong()


def dung(ra):
    ra.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system = 'METRIC'
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.view_settings.exposure = .70
    sh = sc.display.shading
    sh.light, sh.color_type = 'STUDIO', 'OBJECT'
    sh.show_cavity, sh.cavity_type = True, 'WORLD'
    sh.show_shadows, sh.shadow_intensity = True, .25
    sc.display.matcap_ssao_distance = .05
    sc.world = bpy.data.worlds.new('Fond')
    sc.world.color = (.82, .84, .83)
    phong()
    gia_mau()
    nap = may()
    # Thước 1 m cạnh bàn, chỉ bật cho hình chiếu bằng.
    thuoc = [hop('Thuoc1m', 0, -.878, .74, 1, .004, .018, 'dem'),
             chu('1 m', 0, -.872, .815, .095, nam=True)]
    for x in (-.5, 0, .5):
        thuoc.append(hop('VachThuoc', x, -.876, .74, .012, .006, .068, 'dem'))
    front = kit.may_quay('VaoBai', (-.035, .32, .08), 14, -4, 5.95, ong_kinh_doc=24)
    top = kit.may_quay('MatBang', (-.20, 0, .04), 89.99, 0, 5.2, truc_giao=4.22)
    side = kit.may_quay('SoiBuong', (-.045, .42, .14), 8, -12, 3.82, ong_kinh_doc=23)
    for cam in (front, top, side):
        cam.data.clip_start = .02

    for obj in thuoc:
        obj.hide_render = True
    kit.chup(front, ra / 'vao_bai.png', 808, 692)
    e14 = kit.do_e14(front)
    for obj in thuoc:
        obj.hide_render = False
    kit.chup(top, ra / 'tu_tren.png', 1240, 900)
    for obj in thuoc:
        obj.hide_render = True
    nap.rotation_euler.x = math.radians(-104.4)
    kit.chup(side, ra / 'xien_mo_buong.png', 1280, 720)

    nap.rotation_euler.x = 0
    sc.camera = front
    sc.render.resolution_x, sc.render.resolution_y = 808, 692
    bpy.context.view_layer.update()
    so_do = {'khung_vao_px': [808, 692], 'e14_vao_bai': e14, 'don_vi': 'm',
             'cum_tinh_e14': ['nap', 'buong', 'detector'], 'kich_thuoc_cum_m': kit.so_do_m()}
    (ra / 'so_do.json').write_text(json.dumps(so_do, ensure_ascii=False, indent=2))
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(ra / 'khoi_pho_ke_tho.blend'), compress=True)
    print(json.dumps(so_do, ensure_ascii=False))


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    dung(Path(args[0]).resolve() if args else DEFAULT)
