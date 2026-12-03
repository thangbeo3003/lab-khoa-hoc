"""Bối cảnh sa bàn Mưa acid (CHEM11-16): thành phố cạnh khu công nghiệp (DEFINE_SA_BAN 10.6) — dựng theo MÉT trong Blender (03/12/2026).

Mặt bằng giữ của lessons/h11_mua_acid/canh_3d.js + khu_pho.js (1 đơn vị = 8 m): khu nhà máy bên trái (sân bê tông), công viên có hồ bên phải,
đường hai làn phía trước (z 17,8–26,2 m), dãy nhà phố phía sau (mặt tiền z −26,4 m), cây, đèn, ghế, người làm mốc; ngoài khu là phố xa và đồi xa.
Dùng lại hàm của Ammonia (tools/ammonia_canh.py: cỏ + đồi, sân bê tông, cây Poly Haven, hộp) và của 12-38 (tools/dung_boi_canh_lo_cao.py: vật liệu, lưới).
Toạ độ web: x phải, y lên, z về phía người xem; gốc = tâm sa bàn, mặt đất y = 0. Quy đổi sang đơn vị sa bàn chỉ ở xuat_quy_doi() của tập lệnh chính.
Màu nền phẳng theo bảng DEFINE_SA_BAN 14.5 (bão hoà ≤ 0,30). Nguồn Poly Haven lấy từ SSD, không tải gì từ mạng.
Chú thích chèn giữa dòng nhiều lệnh dùng /* */.
"""

import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ammonia_canh as AC  # noqa: E402
import dung_boi_canh_lo_cao as bc  # noqa: E402

# --- mặt bằng (mét). Bài: đường z 2,22–3,28 đv; sân nhà máy x −6,9…−0,55, z −2,77…1,78 đv; mặt tiền nhà phố z −3,30 đv
DUONG = (17.76, 26.24)
HE_TREN, HE_DUOI = (15.6, 17.76), (26.24, 27.9)  # vỉa hè hai bên đường
SAN_NHA_MAY = (-55.2, -4.4, -22.2, 14.2)
Z_MAT_TIEN = -26.4
HO_GOC, HO_TI = (21.92, -4.4), 8.0  # hồ: đường bezier của khu_pho.js (đơn vị) × 8, gốc (2,74; −0,55) đv
CAY = {  # (x, z, cao mét): cây khu_pho.js đổi mét + cây xa
    'TreesNear': [(-50.9, -23.0, 7.4), (-26.7, -23.0, 6.8), (-6.5, -23.0, 8.0), (11.7, -20.6, 7.6), (37.0, -21.0, 8.4),
                  (48.0, -13.0, 9.0), (46.6, 3.8, 8.8), (5.0, -12.4, 8.0), (49.2, 13.5, 6.4), (14.5, 12.6, 6.6), (55.0, -2.0, 7.4)],
    'TreesDistant': [(-72., -42., 9.6), (-38., -46., 9.0), (-4., -44., 10.2), (30., -45., 9.4), (66., -41., 9.8), (84., -6., 9.0),
                     (-82., 2., 8.8), (78., 34., 8.4), (-76., 36., 8.6), (-64., -14., 8.0)],
}
NGUOI = [(-16.5, 7.4, .6, 'Áo xám'), (29.5, 6.2, -.4, 'Áo be'), (-8.0, 16.4, 1.57, 'Áo be'), (38.0, 16.6, -1.57, 'Áo xám'),
         (16.0, 9.6, .3, 'Áo xám'), (34.0, 9.6, 2.2, 'Áo be'), (2.0, 27.0, 1.57, 'Áo xám')]
COT_DEN = [(-37.2, 15.8), (6.4, 15.8), (44.0, 15.8), (-12.0, 27.4), (26.0, 27.4)]
GHE = [(31.5, 8.6, 0.), (46.0, -8.0, 1.2), (9.0, 7.6, .2)]
BUI = [(43.0, .96, 1.6), (43.4, -1.9, 1.3), (52., 9., 1.4), (2.0, 10.0, 1.2), (-1.5, -15.0, 1.3), (20.0, 12.5, 1.1)]


def mat(ten, hex_, nham=.9, kim=0.):
    return AC.lam_mat(ten, hex_, nham, kim)


def hop(ten, m, x, y, z, w, h, d, ry=0.):
    return AC.hop(ten, m, x, y, z, w, h, d, ry)


def phang(ten, m, pts, y=.02):
    """Tấm phẳng nằm ngang theo đa giác (x, z)."""
    return bc.mesh(ten, [(x, y, z) for x, z in pts], [tuple(range(len(pts)))[::-1]], m)


def bezier(p0, c1, c2, p1, n=12):
    out = []
    for i in range(n):
        t = i / n
        a, b, c, d = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3
        out.append((a * p0[0] + b * c1[0] + c * c2[0] + d * p1[0], a * p0[1] + b * c1[1] + c * c2[1] + d * p1[1]))
    return out


def bo_ho(scale=1.0):
    """Đường bờ hồ: đúng năm đoạn bezier của khu_pho.js (đơn vị shape), đổi ra mét (x, z) thế giới."""
    seg = [((-1.95, 0), (-2.12, .58), (-1.15, 1.15), (-.15, 1.08)), ((-.15, 1.08), (.75, .98), (1.30, 1.25), (1.96, .59)),
           ((1.96, .59), (2.43, -.02), (1.91, -.74), (1.08, -.91)), ((1.08, -.91), (.36, -1.10), (-.46, -.78), (-1.24, -.90)),
           ((-1.24, -.90), (-1.82, -.86), (-2.16, -.48), (-1.95, 0))]
    pts = []
    for s in seg:
        pts += bezier(*s)
    gx, gz = HO_GOC
    return [(gx + x * scale * HO_TI, gz - y * scale * HO_TI) for x, y in pts]


# ---------------------------------------------------------------- mặt đất: cỏ + đồi xa (hàm của Ammonia, đổi tham số cho thành phố)
def dat(nguon):
    AC.R_PHANG = 175.  # trong vòng 175 m quanh khu là đất phẳng (thành phố); ngoài đó dâng thành đồi xa
    AC.CAY_NEN = CAY
    return AC.dat_co(nguon)


# ---------------------------------------------------------------- đường, vỉa hè, vạch kẻ, vạch qua đường
def duong():
    nhua = bc.material('Nhựa đường khô', 'ffffff', .91, vertex_color=True)
    vach = mat('Vạch đường', 'ded9c4', .9)
    he = mat('Gạch vỉa hè', 'cbc6bb', .92)
    bo = mat('Bó vỉa', 'b3b0a8', .9)
    z0, z1 = DUONG
    xs = [-160. + i * 8. for i in range(41)]
    pts, col, F = [], [], []
    for x in xs:
        for z in (z0, z1):
            pts.append((x, .02, z))
            col.append(tuple(bc.unit(v * (1 + .14 * bc.variety(x / 8., z / 8., .64))) for v in bc.linear('9a9da1')))
    for i in range(len(xs) - 1):
        F.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    bc.mesh('Road', pts, F, nhua, colors=col)
    parts = []
    zc = (z0 + z1) / 2
    for zz in (z0 + .35, z1 - .5):  # vạch mép liền
        parts.append(phang('v', vach, [(-160., zz), (160., zz), (160., zz + .15), (-160., zz + .15)], .035))
    x = -160.
    while x < 160.:  # vạch tim đứt
        if not -4.5 < x < 3.5:
            parts.append(phang('v', vach, [(x, zc - .07), (x + 3., zc - .07), (x + 3., zc + .07), (x, zc + .07)], .035))
        x += 6.
    for i in range(14):  # vạch qua đường ở x ≈ 0 (bài: dải trắng ở x −0,04 đv)
        zz = z0 + .4 + i * .58
        parts.append(phang('v', vach, [(-2.4, zz), (2.4, zz), (2.4, zz + .32), (-2.4, zz + .32)], .036))
    AC.gop('RoadMarks', parts)
    p2 = []
    for a, b in (HE_TREN, HE_DUOI):
        p2.append(hop('he', he, 0, .09, (a + b) / 2, 320., .18, b - a))
    p2.append(hop('bo', bo, 0, .1, HE_TREN[1] - .1, 320., .2, .2))
    p2.append(hop('bo', bo, 0, .1, HE_DUOI[0] + .1, 320., .2, .2))
    AC.gop('ViaHe', p2)
    # vỉa hè trước dãy nhà phố phía sau
    AC.gop('VeHeSau', [hop('he', he, 0, .06, Z_MAT_TIEN + 1.4, 320., .12, 2.8)])


# ---------------------------------------------------------------- hồ, lối đi công viên
def ho():
    nuoc = mat('Mặt nước hồ', '9fbfd0', .12, .0)
    da = mat('Bờ đá hồ', 'b5ab98', .92)
    trong = bo_ho(1.0)
    ngoai = bo_ho(1.075)
    phang('Ho_Nuoc', nuoc, trong, .05)
    # bờ đá: dải giữa hai đường bờ, cao 0,25 m
    n = len(trong)
    V, F = [], []
    for (xi, zi), (xo, zo) in zip(trong, ngoai):
        V += [(xi, .22, zi), (xo, .22, zo), (xo, -.05, zo), (xi, -.05, zi)]
    for i in range(n):
        a, b = 4 * i, 4 * ((i + 1) % n)
        F += [(a, b, b + 1, a + 1), (a + 1, b + 1, b + 2, a + 2), (a + 3, b + 3, b, a)]
    bc.mesh('Ho_Bo', V, F, da)
    # cầu gỗ nhỏ ra hồ cạnh trạm hứng
    go = mat('Ván gỗ', 'a38a6c', .85)
    AC.gop('CauGo', [hop('van', go, 27.5, .32, 1.0, 2.0, .12, 5.0)] + [hop('coc', go, 27.5 + sx * .85, .1, 1.0 + sz * 2.0, .18, .6, .18) for sx in (-1, 1) for sz in (-1, 0, 1)])


def loi_di():
    cat = mat('Lối đi lát đá', 'd2c8b4', .93)
    # bài: đường cong (−0,45; 1,47) → (6,89; 0,92), rộng 0,31 đv
    c = bezier((-3.6, 11.76), (10.4, 5.92), (29.1, 11.52), (55.1, 7.36), 24) + [(55.1, 7.36)]
    V, F = [], []
    for i, (x, z) in enumerate(c):
        a = c[min(i + 1, len(c) - 1)]
        b = c[max(i - 1, 0)]
        dx, dz = a[0] - b[0], a[1] - b[1]
        L = math.hypot(dx, dz) or 1
        nx, nz = -dz / L * 1.25, dx / L * 1.25
        V += [(x + nx, .03, z + nz), (x - nx, .03, z - nz)]
    for i in range(len(c) - 1):
        F.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    bc.mesh('LoiDi', V, F, cat)


# ---------------------------------------------------------------- hàng rào khu nhà máy
def rao():
    tole = mat('Thép mạ rào', '8a9096', .55, .5)
    x0, x1, zt, zs = SAN_NHA_MAY[0] + .3, SAN_NHA_MAY[1] - .4, SAN_NHA_MAY[3] - .3, SAN_NHA_MAY[2] + .4
    canh = [((x0, zs), (x1, zs)), ((x1, zs), (x1, zt)), ((x0, zs), (x0, zt)), ((x0, zt), (-32.5, zt)), ((-25.5, zt), (x1, zt))]  # cổng rộng 7 m phía trước
    parts = []
    for (ax, az), (bx, bz) in canh:
        L = math.hypot(bx - ax, bz - az)
        ry = -math.atan2(bz - az, bx - ax)
        cx, cz = (ax + bx) / 2, (az + bz) / 2
        n = max(1, int(L / 2.4))
        for i in range(n + 1):
            t = i / n
            parts.append(hop('cot', tole, ax + (bx - ax) * t, 1.0, az + (bz - az) * t, .1, 2.0, .1))
        for y in (.3, 1.9):
            parts.append(hop('thanh', tole, cx, y, cz, L, .06, .06, ry))
        k = .4
        while k < L:
            t = k / L
            parts.append(hop('nan', tole, ax + (bx - ax) * t, 1.1, az + (bz - az) * t, .025, 1.6, .025))
            k += .4
    for sx in (-1, 1):  # trụ cổng
        parts.append(hop('tru', tole, -29. + sx * 3.6, 1.3, zt, .4, 2.6, .4))
    AC.gop('Rao', parts)


# ---------------------------------------------------------------- dãy nhà phố (nhà ống 4–6 m, 3–5 tầng) phía sau
SON_NHA = ['d9cbb5', 'cfd3cc', 'd6bcaa', 'bfcac3', 'e0d6c4', 'c9c2b8', 'd4c6ae', 'c6ccd0']


def nha_pho(rng_seed=1116):
    rng = random.Random(rng_seed)
    son = [mat(f'Tường nhà {i}', c, .92) for i, c in enumerate(SON_NHA)]
    kinh = mat('Kính cửa sổ', '627580', .2, .2)
    khung = mat('Khung cửa', 'a7aaa4', .7, .2)
    cuon = mat('Cửa cuốn', '9a9b97', .6, .4)
    lan = mat('Lan can ban công', '7d8285', .6, .4)
    ngoi = mat('Mái ngói', 'a88b7c', .9)
    bon = mat('Bồn nước', 'd0d4d6', .35, .6)
    bien = mat('Biển hiệu', 'e6e2d6', .7)
    parts = []
    x = -60.
    zf = Z_MAT_TIEN
    while x < 60.:
        w = rng.choice((4.0, 4.5, 5.0, 5.5, 6.0))
        tang = rng.choice((3, 3, 4, 4, 5))
        h = 3.6 + (tang - 1) * 3.3
        d = rng.uniform(12., 16.)
        cx = x + w / 2
        m = son[rng.randrange(len(son))]
        parts.append(hop('than', m, cx, h / 2, zf - d / 2, w - .08, h, d))
        # tầng trệt: cửa cuốn + biển hiệu
        parts.append(hop('cuon', cuon, cx, 1.45, zf + .02, w - 1.0, 2.7, .06))
        parts.append(hop('bien', bien, cx, 3.05, zf + .12, w - .6, .55, .2))
        for t in range(1, tang):
            y = 3.6 + (t - 1) * 3.3
            parts.append(hop('san', m, cx, y, zf + .55, w - .1, .16, 1.1))  # sàn ban công
            if rng.random() < .7:
                parts.append(hop('lan', lan, cx, y + .55, zf + 1.06, w - .3, .9, .05))
            parts.append(hop('kinh', kinh, cx, y + 1.55, zf + .03, w * .62, 1.9, .05))
            parts.append(hop('khung', khung, cx, y + 1.55, zf + .06, .06, 1.9, .05))
        # mái: bằng có tường chắn + bồn nước inox, hoặc mái ngói dốc trước
        if rng.random() < .6:
            parts.append(hop('chan', m, cx, h + .5, zf - .1, w - .08, 1.0, .2))
            parts.append(hop('bon', bon, cx + rng.uniform(-1, 1), h + .9, zf - 3.0, 1.0, 1.1, 1.0))
            parts.append(hop('chan', m, cx, h + .3, zf - d / 2, w - .08, .6, d - .2))
        else:
            V = [(cx - w / 2, h, zf + .3), (cx + w / 2, h, zf + .3), (cx + w / 2, h + 2.2, zf - 4.), (cx - w / 2, h + 2.2, zf - 4.)]
            parts.append(bc.mesh('ngoi', V, [(0, 1, 2, 3)], ngoi))
            parts.append(hop('chan', m, cx, h + 1.1, zf - 4.5 - (d - 4.5) / 2, w - .08, 2.2, d - 4.5))
        x += w
    AC.gop('NhaPho', parts)


# ---------------------------------------------------------------- phố xa và hai bên (khối nhà đơn giản, nhạt dần — nền xa, không chạm)
def pho_xa(rng_seed=1617):
    rng = random.Random(rng_seed)
    tones = [mat(f'Nhà xa {i}', c, .95) for i, c in enumerate(('dcd8cf', 'd3d5d2', 'd8cfc4', 'ccd1d2', 'e2ddd2'))]
    cua = mat('Cửa sổ nhà xa', 'a9b1b5', .5, .1)
    parts = []
    for z in range(-52, -160, -22):  # thưa: hàng cách 22 m, khối cách 4–12 m, thấp 6–14 m (nền xa không tranh chỗ với khu của bài)
        x = -200.
        while x < 200.:
            w = rng.uniform(8., 16.)
            dd = rng.uniform(8., 12.)
            h = rng.uniform(6., 14.) + (5. if rng.random() < .1 else 0.)
            if rng.random() < .7:
                zz = z + rng.uniform(-2, 2)
                parts.append(hop('n', tones[rng.randrange(5)], x + w / 2, h / 2, zz, w - 1.5, h, dd))
                for y in np.arange(2.4, h - 1., 3.3):  # dải cửa sổ mặt trước: một khối nhà đọc ra là nhà nhiều tầng
                    parts.append(hop('c', cua, x + w / 2, y, zz + dd / 2 + .03, w - 3., 1.1, .06))
            x += w + rng.uniform(4., 12.)
    for sx in (-1, 1):  # hai bên khu, sau rào và qua công viên
        for z in range(-40, 40, 18):
            for k in range(2):
                x = sx * (66. + k * 16. + rng.uniform(-2, 2))
                if abs(z - 22.) < 9.:
                    continue  # chừa đường
                h = rng.uniform(7., 16.)
                parts.append(hop('n', tones[rng.randrange(5)], x, h / 2, z, rng.uniform(9, 13), h, rng.uniform(8, 11)))
    AC.gop('PhoXa', parts)


# ---------------------------------------------------------------- đèn đường, ghế, bụi cây, người
def tien_ich():
    thep = mat('Thép cột đèn', '8a9096', .5, .6)
    den = mat('Đèn', 'efe8cc', .4)
    p = []
    for x, z in COT_DEN:
        hu = 1 if z < 20 else -1  # tay đèn vươn ra phía lòng đường
        p += [hop('cot', thep, x, 4.5, z, .2, 9.0, .2), hop('can', thep, x, 8.8, z + hu * 1.0, .1, .1, 2.2), hop('den', den, x, 8.7, z + hu * 1.9, .5, .15, .3)]
    AC.gop('CotDen', p)
    go = mat('Ghế gỗ', 'a38a6c', .85)
    st = mat('Chân ghế', '5a5f63', .6, .5)
    g = []
    for x, z, ry in GHE:
        c, s = math.cos(ry), math.sin(ry)
        g += [hop('mat', go, x, .45, z, 1.8, .06, .45, ry), hop('tua', go, x + s * -.22, .75, z + c * -.22, 1.8, .4, .05, ry)]
        for sx in (-1, 1):
            g.append(hop('chan', st, x + c * sx * .75, .22, z - s * sx * .75, .06, .45, .45, ry))
    AC.gop('Ghe', g)
    bu = mat('Bụi cây', '85967a', .95)  # màu phẳng đã hạ bão hoà như tán lá mức D (× 0,75 từ #7f9670), cùng màu bụi của Ammonia
    bui = []
    for x, z, h in BUI:  # bụi tròn: hai khối cầu ghép (icosphere), không dùng hộp
        r = random.Random(int(x * 10 + z))
        for dx, dz, k in ((0, 0, 1.), (r.uniform(-.8, .8), r.uniform(-.6, .6), .75)):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=(x + dx, -(z + dz), h * .42 * k))
            o = bpy.context.object
            o.scale = (1.05 * k, .9 * k, h * .55 * k)
            o.data.materials.append(bu)
            bui.append(o)
    AC.gop('Bui', bui)
    quan = mat('Quần', '3a4a5c', .9)
    da = mat('Da', 'c89a7a', .8)
    ao = {'Áo xám': mat('Áo xám', '6f7f8a', .85), 'Áo be': mat('Áo be', 'c9b79a', .85)}
    n = []
    for x, z, ry, a in NGUOI:
        n += [hop('chan', quan, x - .11 * math.cos(ry), .43, z + .11 * math.sin(ry), .17, .86, .22, ry), hop('chan', quan, x + .11 * math.cos(ry), .43, z - .11 * math.sin(ry), .17, .86, .22, ry),
              hop('than', ao[a], x, 1.15, z, .46, .58, .26, ry), hop('dau', da, x, 1.6, z, .19, .22, .2, ry)]
    AC.gop('Nguoi', n)


def cay(nguon):
    AC.CAY_NEN = CAY
    AC.dung_cay(nguon, rng_seed=1116)


def dung_canh(nguon):
    dat(nguon)
    AC.SAN = SAN_NHA_MAY
    AC.dung_san()  # tạo 'San', 'KheSan', mép sân
    duong()
    ho()
    loi_di()
    rao()
    nha_pho()
    pho_xa()
    tien_ich()
    cay(nguon)
