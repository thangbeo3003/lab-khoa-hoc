"""Dựng nhà máy ammonia của CHEM11-04 bằng Blender — theo đúng cách CHEM12-38 (LOGIC_FINAL_SA_BAN.md mục 3).

Chủ 03/12: "m làm bài nhiệt luyện-hiểu logic rồi-màu sắc-vật liệu-tính chất-cách n dựng bằng blender… việc của m là
sang bên bài khác làm-ví dụ bài ammonia thôi" → "Dựng luôn".

Bước này: KHỐI THÔ (GUIDE_SA_BAN 3a bước 3) để chủ duyệt ở Dừng 1. Chưa vật liệu.
  - Giữ đúng chỗ đặt các món của bài (AT trong lessons/h11_ammonia/sa_ban.js): khung máy quay, thẻ tên, núm kéo bám vào đó.
  - Dựng THEO MÉT trong Blender (LOGIC_FINAL_SA_BAN mục 3). Quy đổi đúng MỘT chỗ: toạ độ của bài (đơn vị sa bàn) → mét ở hàm tu_bai();
    lúc xuất GLB thì gốc cảnh nhân 1/8 (ghi trong NGUON.md). Người 1,7 m, xe bồn, cửa kho làm mốc.
  - Ba màu đất sét: XÁM = đứng yên, dựng chi tiết trong Blender · CAM = phần tách riêng do web điều khiển · ĐỎ = mốc thước.
  - Ba máy quay: khung vào bài (đúng hướng nhìn của bài), từ trên, xiên. Đo E14 (thiết bị chiếm khung) ngay trên khối thô.

Chạy (từ app/):
  bash tools/chay_blender.sh tools/dung_nha_may_ammonia.py <thư mục ra>              (khối thô: kho_tho.blend + 3 ảnh + so_do.json)
  bash tools/chay_blender.sh tools/dung_nha_may_ammonia.py --chi-tiet <thư mục ra> [--ra-app <assets/models/h11_ammonia>]

CHẾ ĐỘ --chi-tiet (03/12/2026, sau khi chủ duyệt khối thô: "Duyệt, dựng chi tiết"): dựng thiết bị và cảnh chi tiết, cùng cách CHEM12-38.
  Mô-đun: ammonia_kit.py (lưới numpy, vật liệu theo vai, UV mét) · ammonia_thiet_bi.py (tám món + phần tách riêng có tên) · ammonia_ong.py (ống đúng ROUTES)
  · ammonia_canh.py (sân thu gọn, rào, kho, cây Poly Haven, đồi xa). Quy đổi mét → đơn vị sa bàn nằm ở đúng hai chỗ: tu_bai() (vị trí món vào mét)
  và xuat_quy_doi() (lúc xuất GLB: gốc mỗi món nhận vị trí AT của bài và tỉ lệ 1/8). Ra: nha_may_ammonia.glb, boi_canh_ammonia.glb (thô, trước chỉnh màu),
  nha_may_ammonia.blend, ba ảnh Workbench + ba ảnh có chất liệu, so_do_chi_tiet.json.
"""

import json
import math
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

M_MOI_DV = 8.0  # 1 đơn vị sa bàn = 8 m (SA_BAN 10.2)


def tu_bai(*v):
    """CHỖ QUY ĐỔI DUY NHẤT: toạ độ của bài (đơn vị sa bàn) → mét. Mọi kích thước khác trong tệp này viết thẳng bằng mét."""
    return tuple(x * M_MOI_DV for x in v)


# Chỗ đặt các món — AT của bài (lessons/h11_ammonia/sa_ban.js), KHÔNG đổi vì khung máy quay, thẻ tên, núm kéo bám vào đây. Đổi sang mét (x, z).
AT = {k: tu_bai(*v) for k, v in {'feed': (-3.45, .05), 'comp': (-1.9, .55), 'tower': (0, -.05), 'catbox': (-.95, 1.15), 'cool': (1.7, .55),
                                  'sep': (3.25, .05), 'loop': (1.0, -1.2), 'panel': (2.9, -1.6)}.items()}

MAU = {'dung_yen': (.80, .80, .78, 1), 'web': (.96, .60, .18, 1), 'moc': (.86, .26, .22, 1),
       'ong_cong_nghe': (.23, .48, 1, 1), 'ong_tuan_hoan': (.88, .48, .16, 1), 'vang': (.84, .64, .16, 1),
       'co': (.63, .69, .55, 1), 'be_tong': (.87, .86, .83, 1), 'duong': (.46, .47, .48, 1), 'cay': (.50, .59, .44, 1)}

THIET_BI = set()  # tên đối tượng thuộc các món có thẻ tên (để đo E14)


def bl(x, y, z):
    """Toạ độ web (Y lên, +Z về phía người xem) → Blender (Z lên)."""
    return (x, -z, y)


def dat(obj, vai, mon=None):
    obj.color = MAU[vai]
    obj['vai'] = vai
    if mon:
        obj['mon'] = mon
        THIET_BI.add(obj.name)
    return obj


def hop(ten, x, y, z, w, h, d, vai, mon=None):
    """Hộp đặt theo toạ độ web: (x, y, z) là TÂM; w theo x, h theo y, d theo z."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=bl(x, y, z))
    o = bpy.context.object
    o.name, o.scale = ten, (w, d, h)
    return dat(o, vai, mon)


def tru(ten, x, y, z, r, h, vai, mon=None, truc='y', n=32):
    """Trụ: tâm (x, y, z); trục 'y' đứng, 'x' nằm ngang theo x, 'z' nằm ngang theo z."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=h, location=bl(x, y, z))
    o = bpy.context.object
    o.name = ten
    if truc == 'x':
        o.rotation_euler = (0, math.pi / 2, 0)
    elif truc == 'z':
        o.rotation_euler = (math.pi / 2, 0, 0)
    return dat(o, vai, mon)


def ong(ten, diem, vai, r=.34):
    """Ống chạy vuông góc qua các điểm (toạ độ web)."""
    for i in range(1, len(diem)):
        a, b = Vector(bl(*diem[i - 1])), Vector(bl(*diem[i]))
        L = (b - a).length
        if L < 1e-4:
            continue
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=r, depth=L, location=(a + b) / 2)
        o = bpy.context.object
        o.name = f'{ten}_{i}'
        o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
        dat(o, vai)


def nguoi(ten, x, z):
    """Người cao 1,7 m làm mốc thước."""
    h = 1.7
    tru(ten + '_than', x, h * .42, z, .22, h * .84, 'moc', n=12)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.17, location=bl(x, h - .17, z))
    o = bpy.context.object
    o.name = ten + '_dau'
    dat(o, 'moc')


def san_thao_tac(ten, x, z, r_than, y, rong=1.3):
    """Sàn thao tác rộng 1,3 m, lan can cao 1,1 m quanh nửa sau thân thiết bị (vàng an toàn)."""
    tru(ten, x, y, z - r_than * .3, r_than + rong, .16, 'vang', n=24)
    tru(ten + '_lancan', x, y + 1.1, z - r_than * .3, r_than + rong, .1, 'vang', n=24)


def thang(ten, x, z, y0, y1):
    hop(ten, x, (y0 + y1) / 2, z, .48, y1 - y0, .12, 'vang')


# ---------------------------------------------------------------- các món (mọi số đo bằng MÉT)
def dung_feed():
    """① Hai bồn chứa khí nguyên liệu N₂, H₂. Bài cũ là bình khí cầm tay phóng to cao 15,6 m (sai thước, define đã ghi).
    Khối thô: bồn đứng Ø 3 m × 11 m trên bốn chân 1,3 m, cùng chỗ; dải đầu bồn theo màu quy ước (N₂ đen, H₂ đỏ) để lại cho bước vật liệu."""
    X, Z = AT['feed']
    for dx, ten in ((-3.6, 'N2'), (3.6, 'H2')):
        r, chan, than = 1.5, 1.3, 11
        for cx, cz in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
            hop(f'Feed_{ten}_chan', X + dx + cx, chan / 2, Z + cz, .2, chan, .2, 'dung_yen', 'feed')
        tru(f'Feed_{ten}_than', X + dx, chan + than / 2, Z, r, than, 'dung_yen', 'feed')
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=bl(X + dx, chan + than, Z))
        o = bpy.context.object
        o.name, o.scale = f'Feed_{ten}_chom', (1, 1, .55)
        dat(o, 'dung_yen', 'feed')
    tru('Feed_ong_gop', X, 3.4, Z + 5.3, .22, 8.8, 'dung_yen', 'feed', truc='x', n=12)
    tru('Feed_Van', X, 3.4, Z + 6.0, .56, .16, 'web', 'feed', truc='z', n=20)  # vô lăng van: web quay khi mở/đóng


def dung_comp():
    """② Máy nén: bệ 10,8 × 6,4 m, động cơ, khối nén, đầu nén; kim đồng hồ áp suất và puli là phần web."""
    X, Z = AT['comp']
    hop('Comp_be', X, .4, Z, 10.8, .8, 6.4, 'dung_yen', 'comp')
    tru('Comp_dong_co', X - 2.9, 3.0, Z, 1.9, 4.4, 'dung_yen', 'comp', truc='x')
    hop('Comp_khoi_nen', X + 2.4, 3.0, Z, 4.2, 4.5, 4.5, 'dung_yen', 'comp')
    tru('Comp_dau_nen', X + 2.4, 6.4, Z, 1.3, 2.7, 'dung_yen', 'comp')
    tru('Comp_Dongho', X + 2.4, 9.3, Z + .5, .8, .24, 'web', 'comp', truc='z')  # mặt đồng hồ + kim: web kéo
    tru('Comp_Puli', X - .2, 3.0, Z + 2.4, 1.0, .3, 'web', 'comp', truc='z')


def dung_tower():
    """③ Tháp tổng hợp Ø 5,1 m cao 24 m thân (29 m cả đế, chóp) — sát tháp thật. Nửa vỏ trước mở như cánh cửa (web), ba tầng xúc tác (web đổi sáng, ẩn khi rút)."""
    X, Z = AT['tower']
    r, y0, h = 2.56, 1.76, 24
    tru('Tower_de', X, y0 / 2, Z, 4.5, y0, 'dung_yen', 'tower')
    tru('Tower_VoSau', X, y0 + h / 2, Z - .16, r, h, 'dung_yen', 'tower')
    hop('Tower_VoTruoc', X, y0 + h / 2, Z + r * .62, r * 2, h, r * .55, 'web', 'tower')  # nửa vỏ mở được
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=bl(X, y0 + h, Z))
    o = bpy.context.object
    o.name, o.scale = 'Tower_chom', (1, 1, .6)
    dat(o, 'dung_yen', 'tower')
    tru('Tower_ong_dinh', X, y0 + h + 2.9, Z, .56, 2.4, 'dung_yen', 'tower', n=14)
    for i, y in enumerate((5.0, 11.8, 18.7)):
        tru(f'Tower_TangXucTac{i + 1}', X, y0 + y, Z, r - .4, 4, 'web', 'tower')  # chỉ thấy khi mở vỏ
    san_thao_tac('Tower_san1', X, Z, r, y0 + 12)
    san_thao_tac('Tower_san2', X, Z, r, y0 + 22)
    thang('Tower_thang', X - 1.6, Z - r - .56, y0 - 1.6, y0 + 22)
    tru('Tower_Dongho', X + r + 1.9, y0 + 18, Z + 1.0, .8, .24, 'web', 'tower', truc='z')


def dung_catbox():
    """Thùng hạt xúc tác Fe 3,2 × 2,4 × 1,6 m cạnh tháp."""
    X, Z = AT['catbox']
    hop('CatBox_thung', X, .8, Z, 3.2, 1.6, 2.4, 'dung_yen', 'catbox')
    hop('CatBox_DongHat', X, 2.1, Z, 2.4, .8, 1.6, 'web', 'catbox')  # đống hạt Fe: web ẩn khi đặt vào tháp


def dung_cool():
    """④ Thiết bị làm lạnh ngưng tụ: ống chùm nằm ngang Ø 4,6 m dài 12 m trên hai bệ; lớp sương khi bật là web."""
    X, Z = AT['cool']
    for dx in (-2.9, 2.9):
        hop('Cool_be', X + dx, 1.36, Z, .64, 2.72, 2.4, 'dung_yen', 'cool')
    tru('Cool_than', X, 5.2, Z, 2.3, 12, 'dung_yen', 'cool', truc='x')
    for dx in (-2.24, 2.24):
        tru('Cool_ong_nuoc', X + dx, 8.7, Z, .18, 2.7, 'dung_yen', 'cool', n=10)


def dung_sep():
    """⑤ Bồn tách và chứa NH₃ lỏng Ø 6,7 m, thân 12,8 m, có cửa kính đọc mực (web vẽ mực trong khung kính)."""
    X, Z = AT['sep']
    r = 3.36
    for cx, cz in ((-2, -2), (2, -2), (-2, 2), (2, 2)):
        hop('Sep_chan', X + cx, .96, Z + cz, .32, 1.92, .32, 'dung_yen', 'sep')
    tru('Sep_than', X, 1.92 + 12.8 / 2, Z, r, 12.8, 'dung_yen', 'sep')
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=bl(X, 14.7, Z))
    o = bpy.context.object
    o.name, o.scale = 'Sep_chom', (1, 1, .45)
    dat(o, 'dung_yen', 'sep')
    hop('Sep_CuaKinh', X + 1.0, 6.4, Z + r + .08, .72, 6.1, .16, 'web', 'sep')
    san_thao_tac('Sep_san', X, Z, r, 12.8)
    thang('Sep_thang', X - r - .48, Z - 1.0, 0, 12.8)


def dung_loop():
    """Trạm van tuần hoàn: bệ 4 × 2,9 m, bơm, vô lăng van (web vặn)."""
    X, Z = AT['loop']
    hop('Loop_be', X, .64, Z, 4, 1.28, 2.9, 'dung_yen', 'loop')
    tru('Loop_bom', X, 2.9, Z, 1.36, 2.4, 'dung_yen', 'loop', truc='z')
    tru('Loop_Van', X + 3.4, 3.5, Z, .72, .16, 'web', 'loop', truc='x', n=20)


def dung_panel():
    """Tủ điều khiển. Bài cũ là hộp 5 m × 6 m (tủ to bằng nhà). Khối thô: trạm điều khiển ngoài trời 4 × 3 × 3 m, mặt bảng nghiêng
    quay về phía người xem; nút chạy và thanh tiến độ là web. Vùng chạm vô hình có thể rộng hơn (SA_BAN 10.2)."""
    X, Z = AT['panel']
    w, h, d = 4, 3, 3
    hop('Panel_tram', X, h / 2, Z, w, h, d, 'dung_yen', 'panel')
    hop('Panel_MatBang', X, h * .6, Z + d / 2 + .08, w * .85, h * .5, .16, 'web', 'panel')


def dung_ong():
    """Tuyến ống chép từ ROUTES của bài (toạ độ bàn, đã trừ đế) rồi quy đổi một lần sang mét. Chấm khí chạy theo đường này là web."""
    PL = .3
    def V(x, y, z):
        return tu_bai(x, y - PL, z)
    ong('Ong_a', [V(-2.9, .72, .66), V(-2.75, .72, .66), V(-2.75, .72, .55), V(-2.58, .72, .55)], 'ong_cong_nghe')
    ong('Ong_b', [V(-1.6, 1.3, .55), V(-1.6, 1.3, -.05), V(-1.6, 3.98, -.05), V(0, 3.98, -.05), V(0, 3.84, -.05)], 'ong_cong_nghe')
    ong('Ong_c', [V(.32, .62, -.05), V(.8, .62, -.05), V(.8, .62, .55), V(.8, .78, .55), V(.95, .78, .55)], 'ong_cong_nghe')
    ong('Ong_d', [V(2.45, .78, .55), V(2.75, .78, .55), V(2.75, .78, .05), V(2.99, .78, .05)], 'ong_cong_nghe')
    ong('Ong_r', [V(3.25, 2.25, .05), V(3.25, 2.45, .05), V(3.25, 2.45, -1.2), V(3.25, .72, -1.2), V(-1.9, .72, -1.2), V(-1.9, .72, .15)], 'ong_tuan_hoan')


def dung_canh():
    """Mặt đất liền (không đế nổi), sân bê tông của khu, đường nội bộ, kho, rào, cây, xe bồn, người — đúng chỗ bối cảnh của bài."""
    bpy.ops.mesh.primitive_plane_add(size=480, location=(0, 0, -.03))
    dat(bpy.context.object, 'co').name = 'MatDat'
    hop('San', 0, -.016, 3.6, 112, .03, 35.2, 'be_tong')
    hop('Duong', 0, -.008, 25.6, 128, .03, 7.2, 'duong')
    kx, kz = tu_bai(4.75, -2.5)
    hop('Kho', kx, 4, kz, 24, 8, 10.4, 'dung_yen')
    hop('Kho_Cua', kx, 2.25, kz + 5.28, 4, 4.5, .16, 'moc')  # cửa kho 4 × 4,5 m
    rx, rz = tu_bai(0, -3.2)
    hop('Rao', rx, .8, rz, 107, 1.6, .08, 'dung_yen')
    for x, z, hh in ((-6.1, -2.75, 8), (-3.7, -2.7, 7.2), (-.8, -2.75, 8.4), (.9, -2.8, 6.8), (-6.3, -.9, 7.6), (-6.2, 2.0, 6.8), (6.3, -.4, 8)):
        cx, cz = tu_bai(x, z)
        tru('Cay_than', cx, hh * .2, cz, .25, hh * .4, 'cay', n=8)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=hh * .32, location=bl(cx, hh * .62, cz))
        dat(bpy.context.object, 'cay').name = 'Cay_tan'
    # xe bồn chở NH₃ lỏng: 2,5 m rộng × 3,8 m cao × 12 m dài — mốc thước
    xx, xz = tu_bai(4.1, 3.38)
    hop('XeBon', xx, 1.9, xz, 12, 3.8, 2.5, 'moc')
    for i, (x, z) in enumerate(((-2.65, 1.5), (.95, 1.45), (4.55, 1.55), (-.2, .45), (3.6, .6))):
        nguoi(f'Nguoi{i + 1}', *tu_bai(x, z))


# ---------------------------------------------------------------- máy quay, ảnh, đo
def may_quay(ten, dich, el, az, xa, *, ong_kinh_doc=22, truc_giao=None):
    """Máy quay theo cách của bài (kit/labset.js fitView): az, el độ; dich là toạ độ web."""
    cam = bpy.data.cameras.new(ten)
    o = bpy.data.objects.new(ten, cam)
    bpy.context.scene.collection.objects.link(o)
    a, e = math.radians(az), math.radians(el)
    t = Vector(bl(*dich))
    o.location = t + Vector(bl(math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))) * xa
    o.rotation_euler = (t - o.location).to_track_quat('-Z', 'Y').to_euler()
    cam.clip_start, cam.clip_end = .5, 2000
    if truc_giao:
        cam.type, cam.ortho_scale = 'ORTHO', truc_giao
    else:
        cam.sensor_fit, cam.angle_y = 'VERTICAL', math.radians(ong_kinh_doc)
    return o


def chup(cam, duong, w, h):
    sc = bpy.context.scene
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.filepath = str(duong)
    bpy.ops.render.render(write_still=True)


def do_e14(cam):
    """E14 ngay trên khối thô: hộp bao các món có thẻ tên chiếu lên khung máy quay (phần trăm bề ngang, bề cao)."""
    sc = bpy.context.scene
    us, vs = [], []
    for o in bpy.data.objects:
        if o.name not in THIET_BI:
            continue
        for c in o.bound_box:
            p = world_to_camera_view(sc, cam, o.matrix_world @ Vector(c))
            us.append(p.x)
            vs.append(p.y)
    u0, u1, v0, v1 = max(0, min(us)), min(1, max(us)), max(0, min(vs)), min(1, max(vs))
    return {'ngangPc': round((u1 - u0) * 100), 'caoPc': round((v1 - v0) * 100)}


def so_do_m():
    """Bảng kích thước của từng món, bằng mét (cảnh dựng theo mét)."""
    ra = {}
    for o in bpy.data.objects:
        mon = o.get('mon')
        if not mon:
            continue
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        xs, ys, zs = [p.x for p in bb], [p.y for p in bb], [p.z for p in bb]
        m = ra.setdefault(mon, [1e9, -1e9, 1e9, -1e9, 1e9, -1e9])
        m[0], m[1] = min(m[0], *xs), max(m[1], *xs)
        m[2], m[3] = min(m[2], *ys), max(m[3], *ys)
        m[4], m[5] = min(m[4], *zs), max(m[5], *zs)
    return {k: {'rong_m': round(v[1] - v[0], 1), 'sau_m': round(v[3] - v[2], 1), 'cao_m': round(v[5] - v[4], 1)} for k, v in ra.items()}


def main_kho_tho(ra):
    ra.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_WORKBENCH'
    sh = sc.display.shading
    sh.light, sh.color_type = 'STUDIO', 'OBJECT'
    sh.show_shadows, sh.show_cavity, sh.show_object_outline = True, True, True
    sh.shadow_intensity = .35
    sc.display.light_direction = (.45, -.35, .82)
    sc.world = bpy.data.worlds.new('Nen')
    sc.world.color = (.82, .87, .93)
    sc.render.film_transparent = False
    sc.render.image_settings.file_format = 'PNG'

    for f in (dung_feed, dung_comp, dung_tower, dung_catbox, dung_cool, dung_sep, dung_loop, dung_panel, dung_ong, dung_canh):
        f()

    # Khung vào bài: đúng hướng nhìn của bài (giao_an.js view: target [0, 1.6, 0], el 30°, az −10°, ống kính dọc 22°), khung sân khấu 808 × 709 ở 1440
    vao_bai = may_quay('VaoBai', tu_bai(0, 1.3, .2), 30, -10, 180)
    tu_tren = may_quay('TuTren', tu_bai(0, 0, .4), 89.9, 0, 240, truc_giao=124)
    xien = may_quay('Xien', tu_bai(.4, 1.0, 0), 16, -38, 120)

    chup(vao_bai, ra / 'kho_tho_vao_bai.png', 808, 709)
    chup(tu_tren, ra / 'kho_tho_tu_tren.png', 1240, 900)
    chup(xien, ra / 'kho_tho_xien.png', 1280, 720)

    ket = {'e14_vao_bai': do_e14(vao_bai), 'kich_thuoc_m': so_do_m(), 'mon_co_the_ten': sorted({bpy.data.objects[n]['mon'] for n in THIET_BI})}
    (ra / 'kho_tho_so_do.json').write_text(json.dumps(ket, ensure_ascii=False, indent=1), encoding='utf-8')
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(ra / 'kho_tho.blend'), compress=True)
    print('KHỐI THÔ XONG', json.dumps(ket['e14_vao_bai']))


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    if '--chi-tiet' in args:
        from ammonia_chi_tiet import main_chi_tiet
        main_chi_tiet(args)
    elif '--gan' in args:
        from ammonia_chi_tiet import main_gan
        main_gan(args)
    elif '--anh' in args:
        from ammonia_chi_tiet import main_anh
        main_anh(args)
    else:
        main_kho_tho(Path(args[0]).resolve())
