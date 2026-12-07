"""Cảnh ngoài trời của nhà máy ammonia (CHEM11-04): sân bê tông thu gọn, đường nội bộ, rào, nhà kho, cây, xe bồn, người, cỏ và đồi xa.

Dựng theo MÉT (web: x phải, y lên, z về phía người xem), gốc (0,0,0) = tâm sa bàn, mặt sân y = 0. Quy đổi sang đơn vị sa bàn (1 đơn vị = 8 m)
chỉ xảy ra ở xuat_quy_doi() của dung_nha_may_ammonia.py. Tái dùng hàm dựng của bài 12-38 (tools/dung_boi_canh_lo_cao.py): vật liệu, cây Poly Haven.
Nguồn Poly Haven lấy từ SSD (đã có sẵn), không tải gì từ mạng. Sân, mép sân (bê tông), rào, cột đèn (thép trần): ảnh vân thư viện chung,
gắn sau khi dựng bằng ammonia_kit.gan_thu_vien_canh() (03/12). Nhựa đường, sỏi, tôn: màu phẳng (chưa có bộ vân).
Chú thích chèn giữa dòng nhiều lệnh dùng /* */.
"""

import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector, noise

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dung_boi_canh_lo_cao as bc  # noqa: E402

# sân (mét): x0, x1, z0, z1 — thu từ 112 × 35 m xuống 90 × 36,5 m vừa cụm thiết bị và đường nội bộ (nhà kho dời ra sau rào)
SAN = (-40., 50., -18.5, 18.0)
DUONG = (22., 29.2)  # dải đường nội bộ phía trước (z)
RAO_Z = -18.
CAY_NEN = {  # [x, z, cao mét]: hàng cây sau rào và hai hông (bảng cây cũ của bài, đổi mét)
    'TreesNear': [(-48., -22.5, 7.8), (-30., -30.5, 8.4), (-16., -31.5, 7.2), (0., -31., 9.0), (14., -31.8, 7.8), (-50., -9., 7.6), (-51., 6., 6.8),
                  (59., -10., 8.0), (60., 6., 7.4), (-26.5, -31.8, 7.0)],
    'TreesDistant': [(-72., -46., 10.0), (-48., -54., 9.2), (-18., -58., 10.5), (20., -56., 9.6), (54., -50., 10.0), (80., -40., 9.0),
                     (-80., -20., 8.8), (84., -12., 9.4)],
}
HOP_KT = [(-32.8, -7.2), (-18.4, -4.0), (-6.0, -8.0), (10.0, -1.6), (20.8, -8.0), (30.8, -4.8)]  # hộp kĩ thuật trong khu
NGUOI = [(-21.2, 12.0, .6), (7.6, 11.6, -.4), (36.4, 12.4, 2.6), (-1.6, 3.6, 1.2), (28.8, 4.8, -2.0)]  # mốc thước 1,7 m
COT_DEN = [(-37.6, 20.8), (7.0, 20.8), (47.0, 20.8)]
BUI = [(-45., -20.5), (-24., -23.), (-5., -22.5), (22., -23.), (-48., 2.0), (-47., 17.5), (50., 4.0), (49., -9.), (36., 17.5)]


def lam_mat(ten, hex_, nham=.9, kim=0.):
    m = bc.material(ten, hex_.lstrip('#'), nham)
    m.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value = kim
    return m


def hop(ten, mat, x, y, z, w, h, d, ry=0.):
    """Hộp có tâm (x,y,z) (toạ độ web), quay quanh trục đứng ry."""
    hw, hh, hd = w / 2, h / 2, d / 2
    c, s = math.cos(ry), math.sin(ry)
    pts = []
    for sy in (-1, 1):
        for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            px, pz = sx * hw, sz * hd
            pts.append((x + px * c + pz * s, y + sy * hh, z - px * s + pz * c))
    F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return bc.mesh(ten, pts, F, mat)


def gop(ten, objs):
    return bc.join(ten, objs) if len(objs) > 1 else objs[0]


# ---------------------------------------------------------------- địa hình: cỏ gần phẳng, đồi xa
R_PHANG = 105.  # bán kính (mét) vùng đất phẳng quanh tâm khu; ngoài vòng này đất dâng thành đồi
XA = [128., 140., 155., 172., 192., 215., 240., 270., 305., 345., 390., 440., 500., 570., 650., 720.]


def cao_do(x, z):
    """Độ cao đất (mét) so với mặt sân. Phẳng trong vòng R_PHANG quanh khu; ngoài đó dâng thành ĐỒI XA (Lead 03/12: khung xiên chưa thấy đồi):
    phía sau và hai hông cao 30–70 m ở cách 200–450 m (thành nền chân trời như 12-38), phía trước chỉ gò thấp ~10 m để không chắn đường, xe.
    Số đo: bai_tu_dat (cảnh minh hoạ, không theo bản đồ nơi nào)."""
    r = math.hypot((x - 5.) * .9, z)
    if r <= R_PHANG:
        return 0.
    sau = bc.soft((40. - z) / 170.)  # 0 ở phía trước, 1 ở phía sau
    cao = 16. + 58. * sau
    n = noise.noise(Vector((x * .0046 + 3.1, z * .0046 + 9.7, 1.3))) * .55 + noise.noise(Vector((x * .012 + 11, z * .012 + 4, 7))) * .25 + .62
    return bc.soft((r - R_PHANG) / 190.) * max(.18, n) * cao


def dat_co(nguon, thu_vien=None):
    xs = sorted(set([i * 8. for i in range(-15, 16)] + [x * s for s in (-1, 1) for x in XA]))
    zs = sorted(set([i * 8. for i in range(-12, 13)] + [z * s for s in (-1, 1) for z in XA]))
    pts, uv, colors, F = [], [], [], []
    cay = [(x, z) for g in CAY_NEN.values() for x, z, _ in g]
    for z in zs:
        for x in xs:
            h = cao_do(x, z)
            pts.append((x, h - .1, z))
            uv.append(((x + .17 * z) / 26.4, (z - .17 * x) / 26.4))
            belt = max(0., 1 - min(math.hypot(x - tx, z - tz) for tx, tz in cay) / 14.)
            field = bc.unit(.77 + bc.variety(x / 8., z / 8., .055) * .32 + bc.variety(x / 8., z / 8., .15) * .13)
            xa = bc.soft((math.hypot(x, z) - 120.) / 420.) * .42  # xa thì nhạt dần về màu nền, thay cho sương (DEFINE_SA_BAN 14.5)
            c = (field * (.94 - .23 * belt), field * (1 - .12 * belt), field * (.89 - .13 * belt))
            colors.append(tuple(v * (1 - xa) + .88 * xa for v in c))
    n = len(xs)
    for r in range(len(zs) - 1):
        for c in range(len(xs) - 1):
            k = r * n + c
            F.append((k, k + n, k + n + 1, k + 1))
    mat = bc.material('Cỏ và đất vùng đồng bằng', 'ffffff', vertex_color=True)
    bc.image_texture(mat, nguon / 'co_mat.jpg', 'Base Color')
    bc.image_texture(mat, nguon / 'co_normal.jpg', 'Normal', strength=.29)
    return bc.mesh('Terrain', pts, F, mat, smooth=True, colors=colors, uv=uv)


# ---------------------------------------------------------------- sân, đường, rào
def dung_san():
    x0, x1, z0, z1 = SAN
    be_tong = bc.material('Sân bê tông ấm', 'ffffff', .93, vertex_color=True)
    xs = [x0 + (x1 - x0) * i / 24 for i in range(25)]
    zs = [z0 + (z1 - z0) * i / 12 for i in range(13)]
    pts, col, F = [], [], []
    for z in zs:
        for x in xs:
            tone = 1 + bc.variety(x / 8., z / 8., .68) * .05 + bc.variety(x / 8., z / 8., .19) * .06
            pts.append((x, 0., z))
            col.append(tuple(bc.unit(v * tone) for v in bc.linear('e2dfd8')))
    n = len(xs)
    for r in range(len(zs) - 1):
        for c in range(len(xs) - 1):
            k = r * n + c
            F.append((k, k + n, k + n + 1, k + 1))
    bc.mesh('San', pts, F, be_tong, colors=col)
    # thành sân: mép bê tông cao 0,2 m, không có đế nổi
    mep = lam_mat('Mép sân', 'cfccc3', .93)
    P = [(x0, 0, z0), (x1, 0, z0), (x1, 0, z1), (x0, 0, z1)]
    for i in range(4):
        a, b = P[i], P[(i + 1) % 4]
        bc.mesh(f'MepSan{i}', [(a[0], 0, a[2]), (b[0], 0, b[2]), (b[0], -.25, b[2]), (a[0], -.25, a[2])], [(0, 1, 2, 3)], mep)
    # khe co giãn mỗi 8 m: hai dải tối mảnh
    khe = lam_mat('Khe co giãn', '9d998f', .95)
    parts = []
    xg = x0 + 6.
    while xg < x1:
        parts.append(bc.mesh('k', [(xg, .005, z0), (xg + .07, .005, z0), (xg + .07, .005, z1), (xg, .005, z1)], [(0, 1, 2, 3)], khe))
        xg += 8.
    zg = z0 + 6.
    while zg < z1:
        parts.append(bc.mesh('k', [(x0, .005, zg), (x0, .005, zg + .07), (x1, .005, zg + .07), (x1, .005, zg)], [(0, 1, 2, 3)], khe))
        zg += 8.
    gop('KheSan', parts)


def dung_duong():
    nhua = bc.material('Nhựa đường khô', 'ffffff', .91, vertex_color=True)
    soi = lam_mat('Lề đường sỏi', 'b3a483', .96)
    vach = lam_mat('Vạch đường cũ', 'ded7b4', .9)
    z0, z1 = DUONG
    xs = [-150. + i * 6. for i in range(51)]
    pts, col, F = [], [], []
    for x in xs:
        for z in (z0, z1):
            pts.append((x, .02, z))
            col.append(tuple(bc.unit(v * (1 + .16 * bc.variety(x / 8., z / 8., .64))) for v in bc.linear('9a9da1')))
    for i in range(len(xs) - 1):
        F.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    bc.mesh('Road', pts, F, nhua, colors=col)
    bc.mesh('RoadShoulder', [(-150., .01, z0 - 1.6), (150., .01, z0 - 1.6), (150., .01, z1 + 1.6), (-150., .01, z1 + 1.6)], [(0, 3, 2, 1)], soi)
    parts = []
    for zz, w in ((z0 + .5, .16), (z1 - .5, .16)):
        parts.append(bc.mesh('v', [(-150., .03, zz), (-150., .03, zz + w), (150., .03, zz + w), (150., .03, zz)], [(0, 1, 2, 3)], vach))
    xg = -150.
    while xg < 150.:
        parts.append(bc.mesh('v', [(xg, .03, (z0 + z1) / 2 - .08), (xg, .03, (z0 + z1) / 2 + .08), (xg + 3.2, .03, (z0 + z1) / 2 + .08), (xg + 3.2, .03, (z0 + z1) / 2 - .08)], [(0, 1, 2, 3)], vach))
        xg += 6.
    gop('RoadMarks', parts)
    # dải sỏi giữa sân và đường
    bc.mesh('LeSan', [(SAN[0], .01, SAN[3]), (SAN[1], .01, SAN[3]), (SAN[1], .01, z0 - 1.6), (SAN[0], .01, z0 - 1.6)], [(0, 1, 2, 3)], soi)


def dung_rao():
    """Rào lưới thép: cột 2,4 m một cột, hai thanh ngang, nan đứng, một cổng."""
    tole = lam_mat('Thép mạ rào', '8a9096', .55, .5)
    x0, x1 = SAN[0] + 1.5, SAN[1] - 1.5
    parts = []
    x = x0
    while x <= x1 + .01:
        parts.append(hop('cot', tole, x, 1.0, RAO_Z, .1, 2.0, .1))
        x += 2.4
    for y in (.45, 1.75):
        parts.append(hop('thanh', tole, (x0 + x1) / 2, y, RAO_Z, x1 - x0, .06, .06))
    x = x0 + .15
    while x < x1:
        parts.append(hop('nan', tole, x, 1.1, RAO_Z, .02, 1.3, .02))
        x += .32
    gop('Rao', parts)


# ---------------------------------------------------------------- nhà kho, xe bồn, người, cột đèn
def dung_kho():
    tuong = lam_mat('Tôn nhà kho', 'c9ccc9', .6, .3)
    mai = lam_mat('Mái nhà kho', '9a9fa3', .55, .3)
    cua = lam_mat('Cửa cuốn', 'a9744f', .7)
    x, z, w, d, h = 35., -26., 24., 10.4, 8.
    parts = [hop('t', tuong, x, h / 2, z, w, h, d)]
    # mái đầu hồi nhẹ
    pts = [(x - w / 2 - .4, h, z - d / 2 - .4), (x + w / 2 + .4, h, z - d / 2 - .4), (x + w / 2 + .4, h, z + d / 2 + .4), (x - w / 2 - .4, h, z + d / 2 + .4),
           (x - w / 2 - .4, h + 1.4, z), (x + w / 2 + .4, h + 1.4, z)]
    parts.append(bc.mesh('mai', pts, [(0, 1, 5, 4), (3, 4, 5, 2), (0, 4, 3), (1, 2, 5)], mai))
    gop('Kho', parts)
    ca = [hop('cuaK', cua, x, 2.25, z + d / 2 + .08, 4., 4.5, .16)]
    for i in range(6):
        ca.append(hop('khe', cua, x, .5 + i * .7, z + d / 2 + .17, 4.0, .04, .03))
    for i in range(6):
        ca.append(hop('cs', mai, x - 9. + i * 3.4, 5.5, z + d / 2 + .06, 1.6, .9, .1))
    gop('Kho_Cua', ca)


def dung_xe_bon():
    trang = lam_mat('Thân bồn xe', 'dcdedd', .5, .3)
    buong = lam_mat('Cabin xe', '5f7686', .6, .1)
    den = lam_mat('Gầm xe', '3d4247', .7, .3)
    lop = lam_mat('Lốp xe', '24272a', .9)
    cx, cz = 32.8, 26.2  # xe đậu trên đường, mũi quay về +x
    parts = [hop('gam', den, cx - 1.6, .8, cz, 9.2, .45, 1.9)]
    # bồn trụ hai đầu bầu (trục x), dài 8,5 m, Ø2,4 m
    V, F = [], []
    n, L, r = 28, 8.2, 1.2
    prof = [(0., -L / 2 - .55)] + [(r * math.sin(math.pi / 2 * i / 6), -L / 2 - .55 * math.cos(math.pi / 2 * i / 6)) for i in range(1, 7)] + [(r, L / 2)] + \
           [(r * math.cos(math.pi / 2 * i / 6), L / 2 + .55 * math.sin(math.pi / 2 * i / 6)) for i in range(1, 7)] + [(0., L / 2 + .55)]
    for i, (rr, xx) in enumerate(prof):
        for j in range(n):
            a = math.tau * j / n
            V.append((cx - 1.6 + xx, 2.55 + rr * math.cos(a), cz + rr * math.sin(a)))
    for i in range(len(prof) - 1):
        for j in range(n):
            j2 = (j + 1) % n
            F.append((i * n + j, (i + 1) * n + j, (i + 1) * n + j2, i * n + j2))
    parts.append(bc.mesh('bon', V, F, trang, smooth=True))
    parts.append(hop('cab', buong, cx + 4.1, 2.2, cz, 2.2, 2.4, 2.4))
    parts.append(hop('kinh', den, cx + 5.22, 2.6, cz, .05, 1.0, 2.0))
    parts.append(hop('thang', den, cx - 5.8, 2.0, cz + 1.25, .08, 2.2, .08))
    parts.append(hop('nap', den, cx - 1.6, 3.85, cz, 1.0, .12, 1.0))
    xs = (cx + 4.2, cx + 1.6, cx - .6, cx - 4.8, cx - 6.0)
    for xx in xs:
        for sg in (-1, 1):
            V2, F2 = [], []
            for j in range(18):
                a = math.tau * j / 18
                for dzz in (-.18, .18):
                    V2.append((xx + .5 * math.cos(a), .55 + .5 * math.sin(a), cz + sg * .95 + dzz))
            for j in range(18):
                j2 = (j + 1) % 18
                F2.append((2 * j, 2 * j2, 2 * j2 + 1, 2 * j + 1))
            F2.append(tuple(2 * j for j in range(18)))
            F2.append(tuple(2 * j + 1 for j in reversed(range(18))))
            parts.append(bc.mesh('banh', V2, F2, lop))
    gop('XeBon', parts)


def dung_nguoi():
    quan = lam_mat('Quần', '3a4a5c', .9)
    ao = lam_mat('Áo phản quang', 'e8793a', .8)
    da = lam_mat('Da', 'c89a7a', .8)
    mu = lam_mat('Mũ bảo hộ', 'f1efe8', .6)
    parts = []
    for i, (x, z, ry) in enumerate(NGUOI):
        P = [hop('chan', quan, x - .11, .43, z, .17, .86, .22, ry), hop('chan', quan, x + .11, .43, z, .17, .86, .22, ry),
             hop('than', ao, x, 1.15, z, .46, .58, .26, ry), hop('tay', ao, x - .3, 1.12, z, .1, .56, .12, ry), hop('tay', ao, x + .3, 1.12, z, .1, .56, .12, ry),
             hop('co', da, x, 1.5, z, .1, .08, .1, ry), hop('dau', da, x, 1.62, z, .17, .2, .19, ry), hop('mu', mu, x, 1.74, z, .22, .1, .24, ry)]
        parts.extend(P)
    gop('Nguoi', parts)


def dung_cot_den_hop():
    thep = lam_mat('Thép cột đèn', '8a9096', .5, .6)
    den = lam_mat('Đèn', 'efe8cc', .4)
    sk = lam_mat('Hộp kĩ thuật', 'a6aaad', .7, .2)
    p = []
    for x, z in COT_DEN:
        p += [hop('cot', thep, x, 4.5, z, .22, 9.0, .22), hop('can', thep, x, 8.8, z - 1.0, .1, .1, 2.2), hop('den', den, x, 8.7, z - 1.9, .5, .15, .3)]
    gop('CotDen', p)
    gop('HopKT', [hop('hop', sk, x, .5, z, 1.4, 1.0, 1.1) for x, z in HOP_KT])
    bu = lam_mat('Bụi cây', '85967a', .95)  # màu phẳng (không ảnh vân) nên hạ bão hoà ngay ở đây theo mức D tán lá (× 0,75 từ #7f9670)
    pb = []
    for x, z in BUI:
        pb.append(hop('b', bu, x, .5, z, 1.8, 1.0, 1.6, random.Random(int(x * z)).uniform(0, 3)))
    gop('Bui', pb)


def dung_cay(nguon, rng_seed=1238):
    models = [bc.tree_parts(nguon, n) for n in ('tree_small_02', 'jacaranda_tree')]
    rng = random.Random(rng_seed)
    for group, cay in CAY_NEN.items():
        parent = bpy.data.objects.new(group, None)
        bpy.context.collection.objects.link(parent)
        for i, (x, z, m) in enumerate(cay):
            ang = rng.uniform(0, math.tau)
            mod = models[0 if i % 3 == 0 else 1]
            for proto in mod:
                part = bpy.data.objects.new(proto.name, proto.data)
                bpy.context.collection.objects.link(part)
                part.parent = parent
                part.location = (x, -z, cao_do(x, z) - .2)
                part.rotation_euler.z = ang
                part.scale = (m, m, m)
    for mod in models:
        for ob in mod:
            bpy.data.objects.remove(ob, do_unlink=True)


def dung_canh(nguon):
    dat_co(nguon)
    dung_san()
    dung_duong()
    dung_rao()
    dung_kho()
    dung_xe_bon()
    dung_nguoi()
    dung_cot_den_hop()
    dung_cay(nguon)
