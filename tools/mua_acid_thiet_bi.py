"""Thiết bị của sa bàn Mưa acid (CHEM11-16), dựng chi tiết theo MÉT trong khung cục bộ của từng món (03/12/2026).

Cùng cách bài Ammonia (tools/ammonia_kit.py, ammonia_thiet_bi.py): mỗi hàm nhận một Mon có gốc ở chỗ đặt AT của bài (giữ mặt bằng của
lessons/h11_mua_acid/canh_3d.js), dựng thân tĩnh vào m.chinh và phần web điều khiển vào khối riêng có tên:
  Stack_Mieng (miệng ống khói, chỗ phát khói) · Scrub_Than (vỏ tháp hấp thụ SO₂) · Scrub_Van (vô lăng van cấp sữa đá vôi, web xoay + đổi màu)
  Gauge_Pheu (phễu hứng mưa) · Gauge_ManHinh (mặt hiển thị pH, web vẽ số) · Xe_1, Xe_2, Xe_3 (xe 2 ẩn hiện theo mức giao thông).
Toạ độ web cục bộ: x sang phải, y lên, z về phía người xem; ammonia_kit đổi sang trục Blender ở lúc tạo lưới.
Kích thước: loại số bai_tu_dat (Lead đặt theo cỡ thường gặp; người 1,7 m làm mốc), xem assets/models/h11_mua_acid/NGUON.md.
Chú thích chèn giữa dòng nhiều lệnh dùng /* */.
"""

import math

import numpy as np

import ammonia_kit as K
from ammonia_kit import M_ry, M_truc, TAU, Khoi, san_cung, tay_van
from ammonia_thiet_bi import bau_van, thang_goc, vong_bu_long

# Vai riêng của bài này (không thuộc bảng chung kit/chat_lieu.js BANG nên không tính vào E18; ghi chucNang trong GLB).
# Gạch ống khói (gach, gachToi = gờ sẫm) dùng bộ gạch chịu lửa của thư viện chung (ammonia_kit.BO_VAI, 03/12) và ghi vai 'gach' để E18 đếm.
# Đá vôi, than chưa có bộ vân trong thư viện chung: màu phẳng (ghi trong NGUON.md). Bão hoà giữ ≤ 0,40 để không tranh màu chức năng.
K.VAI.update({
    'gach': ('#a27868', .88, 0, False), 'gachToi': ('#7e5d52', .9, 0, False),
    'than': ('#3c3e40', .95, 0, False), 'daVoi': ('#d6cdbb', .9, 0, False), 'daVoiToi': ('#a99f8c', .92, 0, False),
    'sonThap': ('#646c72', .55, .3, True),  # sơn riêng của vỏ tháp hấp thụ: xám thép sẫm hơn sonToi một nấc (E15, xem thap())
    'nhom': ('#c8ccd0', .32, .75, False), 'manHinh': ('#1c272d', .3, 0, False), 'lop': ('#26292b', .9, 0, False),
    'xeTrang': ('#e2e4e3', .32, .35, False), 'xeBac': ('#a6abb0', .32, .55, False), 'xeXanh': ('#4f6579', .32, .4, False),
    'xeDo': ('#8e5a52', .35, .35, False), 'kinhXe': ('#2c3a44', .1, .3, False), 'denXe': ('#efeee6', .3, 0, False), 'denHau': ('#a8483f', .4, 0, False),
    'quan': ('#3a4a5c', .9, 0, False), 'aoXam': ('#6f7f8a', .85, 0, False), 'aoBe': ('#c9b79a', .85, 0, False), 'da': ('#c89a7a', .8, 0, False), 'mu': ('#dcd8cc', .5, 0, False),
})


# ---------------------------------------------------------------- hình dùng chung của bài
def hop_xoay(k, vai, A, B, w, h, up=(0., 1., 0.)):
    """Thanh hộp tiết diện w × h chạy từ A tới B (dầm chéo, giằng, băng tải nghiêng)."""
    A, B = np.array(A, float), np.array(B, float)
    d = B - A
    L = float(np.linalg.norm(d))
    if L < 1e-6:
        return
    d /= L
    s = np.cross(d, np.array(up, float))
    if np.linalg.norm(s) < 1e-6:
        s = np.cross(d, np.array([1., 0, 0]))
    s /= np.linalg.norm(s)
    u = np.cross(s, d)
    V = []
    for p in (A, B):
        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            V.append(p + s * a * w / 2 + u * b * h / 2)
    F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    k.them(vai, np.array(V), F, None, (0, 0, 0), mem=False)


def lang_tru(k, vai, pts, z0, z1, M=None, t=(0, 0, 0)):
    """Lăng trụ: đa giác (x, y) đùn theo z từ z0 tới z1 (thân xe, mái hồi, ô kính)."""
    n = len(pts)
    V = [(x, y, z0) for x, y in pts] + [(x, y, z1) for x, y in pts]
    F = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        F.append((i, j, n + j, n + i))
    k.them(vai, np.array(V, float), F, M, t, mem=False)


def ong_gap(k, vai, pts, r, rb=None, n=18, bich=True, vai_bich='toi', buoc_bich=6.0):
    """Ống tròn chạy vuông góc qua các điểm, mỗi chỗ gấp là một CÚT cong ghép 4 đoạn (bán kính uốn rb), mặt bích hai đầu và dọc đường."""
    rb = rb or r * 1.5
    P = [np.array(p, float) for p in pts]
    doan = []  # (đầu, cuối) các đoạn thẳng sau khi chừa chỗ cho cút
    dau = P[0]
    for i in range(1, len(P) - 1):
        d1 = (P[i] - P[i - 1]) / np.linalg.norm(P[i] - P[i - 1])
        d2 = (P[i + 1] - P[i]) / np.linalg.norm(P[i + 1] - P[i])
        A, B = P[i] - d1 * rb, P[i] + d2 * rb
        doan.append((dau, A))
        C = A + d2 * rb  # tâm cung
        cung = [C - d2 * rb * math.cos(t) + d1 * rb * math.sin(t) for t in np.linspace(0, math.pi / 2, 5)]
        for a, b in zip(cung[:-1], cung[1:]):
            k.doan(vai, a, b, r, n)
            k.cau(vai, *b, r * 1.0, n=n)
        dau = B
    doan.append((dau, P[-1]))
    for a, b in doan:
        k.doan(vai, a, b, r, n)
        if bich:
            L = float(np.linalg.norm(b - a))
            d = (b - a) / max(L, 1e-9)
            ax = 'x' if abs(d[0]) > .7 else ('y' if abs(d[1]) > .7 else 'z')
            so = max(1, int(L // buoc_bich))
            for j in range(so + 1):
                c = a + d * (L * j / so)
                k.bich(vai_bich, *c, r * 1.12, .12, ax, nbu=12, rbu=.05, n=n + 4)


def nguoi_dung(k, x, z, ry=0., ao='aoXam'):
    """Người cao 1,7 m (mốc thước): chân, thân, tay, đầu."""
    def hop(vai, dx, y, dz, w, h, d):
        c, s = math.cos(ry), math.sin(ry)
        k.hop(vai, x + dx * c + dz * s, y, z - dx * s + dz * c, w, h, d, ry=ry)
    hop('quan', -.11, .43, 0, .17, .86, .22)
    hop('quan', .11, .43, 0, .17, .86, .22)
    hop(ao, 0, 1.15, 0, .46, .58, .26)
    hop(ao, -.3, 1.12, 0, .1, .56, .12)
    hop(ao, .3, 1.12, 0, .1, .56, .12)
    k.cau('da', x, 1.6, z, .12, n=10)


# ---------------------------------------------------------------- ① nhà máy: lò đốt, ống khói gạch, bãi than, ống dẫn khói
# Gốc món = tâm ống khói (bài: −4,15; −0,88 đơn vị = −33,2; −7,04 m). Các điểm thế giới đổi sang cục bộ bằng hàm W().
GOC_NHA_MAY = (-33.2, -7.04)
GOC_THAP = (-14.56, .96)
Z_ONG_THAP = .96  # ống dẫn khói thấp chạy ở z thế giới = tâm tháp
Y_ONG_THAP, Y_ONG_CAO = 7.2, 19.0  # cao độ ống khói vào tháp (bài: 0,9 đv) và ống từ đỉnh tháp sang ống khói (bài: 2,3 đv → nâng 19 m cho qua đỉnh tháp)
R_ONG_KHOI = .9  # ống dẫn khói Ø1,8 m
H_KHOI = 30.4  # ống khói cao 30,4 m (bài: 3,8 đv)


def r_khoi(y):
    """Bán kính ngoài thân ống khói gạch ở cao độ y (thót từ 2,4 m ở chân xuống 1,3 m ở đỉnh)."""
    return 2.4 - 1.1 * max(0., min(1., (y - .6) / (29.9 - .6)))


def nha_may(m):
    k = m.chinh
    gx, gz = GOC_NHA_MAY

    def W(x, y, z):
        return (x - gx, y, z - gz)

    # --- ống khói gạch cao 30,4 m: đế bê tông bát giác, thân thót, gờ đầu, đai thép, sàn và thang có lồng
    k.tru('betong', 0, .3, 0, 3.4, .6, 'y', n=8)
    prof = [(0, .6), (2.4, .6), (r_khoi(29.9), 29.9), (1.05, 29.9), (1.05, 27.0), (0, 27.0)]
    k.quay('gach', prof, 0, 0, 0, n=40)
    k.quay('gachToi', [(r_khoi(28.4) - .02, 28.4), (r_khoi(28.4) + .22, 28.6), (r_khoi(29.6) + .22, 29.6), (r_khoi(29.9) - .02, 29.9)], 0, 0, 0, n=40, kin=True)
    k.quay('gachToi', [(2.42, .6), (2.5, .6), (2.47, 1.6), (2.39, 1.6)], 0, 0, 0, n=40, kin=True)  # gờ chân
    for y in np.arange(3.6, 27.5, 3.6):  # đai thép giữ thân gạch
        k.vong('toi', 0, y, 0, r_khoi(y) + .03, .07, 'y', n=40, m=4)
    k.tru('do', r_khoi(29.9) + .02, H_KHOI + .15, 0, .14, .3, 'y', n=10)  # đèn báo hàng không trên vành miệng
    # sàn đo khí thải (CEMS) ở 24 m quanh thân, lan can vàng
    san_cung(k, 0, 24.0, 0, r_khoi(24.0), 1.1, 0, TAU, n=36)
    # thang có lồng chạy theo mặt thân thót (nghiêng theo thân), phía trước bên phải
    a = math.radians(55)
    ca, sa = math.cos(a), math.sin(a)
    tx, tz = -sa, ca  # hướng ngang của thang (tiếp tuyến)
    for y0, y1 in ((1.6, 24.0),):
        A0, A1 = r_khoi(y0) + .25, r_khoi(y1) + .25
        for s in (-1, 1):
            k.doan('vang', (A0 * ca + s * .25 * tx, y0, A0 * sa + s * .25 * tz), (A1 * ca + s * .25 * tx, y1, A1 * sa + s * .25 * tz), .035, 6)
        for y in np.arange(y0 + .3, y1, .3):
            R = r_khoi(y) + .25
            k.doan('vang', (R * ca - .25 * tx, y, R * sa - .25 * tz), (R * ca + .25 * tx, y, R * sa + .25 * tz), .018, 5)
        for y in np.arange(y0 + 2.4, y1, .9):  # lồng: vòng cung quanh thang
            R = r_khoi(y) + .25
            cx, cz = (R + .32) * ca, (R + .32) * sa
            k.vong('vang', cx, y, cz, .4, .018, 'y', n=14, a0=a - 2.2, a1=a + 2.2, m=4)
    # miệng ống khói: vành thép, lòng muội đen (khối riêng Stack_Mieng, gốc ở tâm miệng — web phát khói từ đây)
    rt = r_khoi(29.9)
    mk = m.them_khoi('Stack_Mieng', pivot=(0, H_KHOI, 0), dong=True)
    mk.quay('toi', [(1.0, 29.9), (rt + .1, 29.9), (rt + .1, H_KHOI), (1.0, H_KHOI)], 0, 0, 0, n=40, kin=True)
    mk.tru('longVo', 0, 28.0, 0, 1.04, .05, 'y', n=32)
    m.moc.append(('Moc_Stack_Mieng', (0, H_KHOI, 0)))
    # cửa nhận khói ở 19 m (ống từ đỉnh tháp xử lí sang)
    k.tru('toi', r_khoi(Y_ONG_CAO) + .2, Y_ONG_CAO, 0, R_ONG_KHOI + .08, .6, 'x', n=20)
    k.bich('toi', r_khoi(Y_ONG_CAO) + .55, Y_ONG_CAO, 0, R_ONG_KHOI * 1.15, .12, 'x', nbu=12, rbu=.05)

    # --- lò đốt (nhà lò hơi): tường tôn sơn trên chân bê tông, dải cửa kính, cửa cuốn, mái tôn hai dốc, mái thông gió
    x0, x1, z0, z1, hh, hr = -55., -39., -19., -6., 11.0, 13.4  # thế giới, mét
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    lx, _, lz = W(cx, 0, cz)
    w, d = x1 - x0, z1 - z0
    k.hop('betong', lx, .6, lz, w + .3, 1.2, d + .3)
    k.hop('son2', lx, (1.2 + hh) / 2, lz, w, hh - 1.2, d)
    zf = lz + d / 2  # mặt trước (cục bộ)
    for i in range(5):  # trụ thép mặt trước
        k.hop('toi', lx - w / 2 + i * w / 4, hh / 2, zf + .12, .4, hh, .25)
    for i in range(4):  # dải cửa kính 7–9 m giữa các trụ
        xc = lx - w / 2 + (i + .5) * w / 4
        k.hop('kinhToi', xc, 8.1, zf + .04, w / 4 - .7, 1.8, .06)
        k.hop('toi', xc, 7.15, zf + .12, w / 4 - .5, .1, .2)
        for j in (-1, 0, 1):
            k.hop('toi', xc + j * (w / 4 - .7) / 3, 8.1, zf + .08, .06, 1.8, .06)
    xd = lx + 3.0  # cửa cuốn 4,5 × 5 m
    k.hop('sonToi', xd, 2.5 + .3, zf + .06, 4.5, 5.0, .1)
    for j in range(16):
        k.hop('toi', xd, .6 + j * .31, zf + .12, 4.5, .03, .03)
    k.hop('toi', xd, 5.5, zf + .25, 5.0, .5, .5)  # hộp cuốn
    k.hop('sonToi', lx - 4.5, 1.25, zf + .06, 1.0, 2.1, .08)  # cửa đi
    k.hop('toi', lx - 4.5, 2.55, zf + .5, 1.6, .08, 1.0)
    for sx in (-1, 1):  # ống thoát nước mái
        k.tru('toi', lx + sx * (w / 2 - .3), hh / 2, zf + .25, .09, hh, 'y', n=8)
    # mái hai dốc, sống mái theo x; hai đầu hồi
    o = .6
    for side in (1, -1):
        zb = lz + side * (d / 2 + o)
        # tấm mái: hộp mỏng nghiêng từ sống xuống mái hiên
        L = math.hypot(d / 2 + o, hr - hh + .15)
        ang = math.atan2(hr - hh + .15, d / 2 + o)
        V, F = K.hop_hinh(w + 2 * o, .14, L)
        Mx = K.M_rx(side * ang)
        k.them('sonToi', V, F, Mx, (lx, (hr + hh - .15) / 2, (lz + zb) / 2), mem=False)
        for i in range(int((w + 2 * o) / 1.0)):  # gân tôn
            V2, F2 = K.hop_hinh(.05, .06, L)
            k.them('toi', V2, F2, Mx, (lx - w / 2 - o + .5 + i * 1.0, (hr + hh - .15) / 2 + .09, (lz + zb) / 2), mem=False)
    for sx in (-1, 1):  # đầu hồi tam giác: lăng trụ mỏng (khối kín để pháp tuyến đúng chiều)
        lang_tru(k, 'son2', [(-d / 2, hh), (d / 2, hh), (0, hr - .1)], -.1, .1, M_ry(math.pi / 2), (lx + sx * (w / 2 - .1), 0, lz))
    k.hop('sonToi', lx, hr + .55, lz, w * .6, .9, 1.6)  # mái thông gió trên sống
    k.hop('toi', lx, hr + 1.05, lz, w * .6 + .4, .1, 2.2)

    # --- bãi than (nhiên liệu chứa sulfur) và băng tải lên lò
    bx, _, bz = W(-47., 0, 5.)
    k.hop('betong', bx, .1, bz, 14., .2, 10.)
    for sx, sz, ww, dd in ((-1, 0, .5, 10.), (1, 0, .5, 10.), (0, -1, 14., .5)):  # tường chắn ba phía cao 1,8 m
        k.hop('betong', bx + sx * 6.75, 1.0, bz + sz * 4.75, ww, 1.8, dd)
    V, F = K.lathe([(0, 3.3), (1.6, 3.1), (3.4, 2.1), (4.9, .9), (5.8, .2)], 28)
    V = V * np.array([1., 1., .7])
    k.them('than', V, F, None, (bx + .4, .2, bz + .5), mem=True)
    # phễu nhận than + băng tải có mái che chạy lên hộp chuyển tải trên tường trước lò
    hx, hz = bx, bz - 3.2
    k.quay('sonToi', [(.5, 1.2), (1.4, 2.6), (1.4, 3.2)], hx, 0, hz, n=4, a0=math.pi / 4, a1=math.pi / 4 + TAU)
    for sx in (-1, 1):
        for sz in (-1, 1):
            k.hop('toi', hx + sx * .9, .7, hz + sz * .9, .2, 1.4, .2)
    A, B = np.array([hx, 3.1, hz]), np.array([hx, hh + .2, zf + 1.6])
    hop_xoay(k, 'sonToi', A + [0, .6, 0], B + [0, .6, 0], 1.8, 1.4)
    hop_xoay(k, 'toi', A, B, 1.9, .2)
    for t in (.35, .7):  # chân đỡ băng tải
        P = A + (B - A) * t
        k.hop('toi', P[0], P[1] / 2, P[2], .3, P[1], .3)
        k.hop('betong', P[0], .2, P[2], .8, .4, .8)
    k.hop('son2', hx, hh + .9, zf + .9, 3.0, 2.8, 2.6)  # hộp chuyển tải
    k.hop('sonToi', hx, hh + 2.4, zf + .9, 3.3, .15, 2.9)

    # --- ống dẫn khói Ø1,8 m: từ hông lò sang cửa vào tháp xử lí (7,2 m), có cút cong, mặt bích và khung đỡ
    xa = -37.4  # chân đứng của ống chạy dọc z, giữa tường lò và ống khói
    pts = [W(x1, Y_ONG_THAP, -9.), W(xa, Y_ONG_THAP, -9.), W(xa, Y_ONG_THAP, Z_ONG_THAP), W(GOC_THAP[0] - 4.25, Y_ONG_THAP, Z_ONG_THAP)]
    ong_gap(k, 'sonToi', pts, R_ONG_KHOI)
    k.hop('toi', *W(x1 + .15, Y_ONG_THAP, -9.), .3, 2.4, 2.4)  # cổ ra trên tường lò
    for x, z in ((xa, -4.0), (xa, -.6), (-30., Z_ONG_THAP), (-25.5, Z_ONG_THAP), (-21.0, Z_ONG_THAP)):  # khung cổng đỡ ống
        px, _, pz = W(x, 0, z)
        doc = abs(x - xa) < .01  # ống chạy dọc z thì khung quay ngang x
        for s in (-1, 1):
            ox, oz = (s * 1.3, 0) if doc else (0, s * 1.3)
            k.hop('toi', px + ox, (Y_ONG_THAP - R_ONG_KHOI) / 2, pz + oz, .3, Y_ONG_THAP - R_ONG_KHOI, .3)
            k.hop('betong', px + ox, .25, pz + oz, .8, .5, .8)
        k.hop('toi', px, Y_ONG_THAP - R_ONG_KHOI - .15, pz, 3.0 if doc else .4, .3, .4 if doc else 3.0)
    # ống từ đỉnh tháp lên 19 m, chạy về sau tới hàng ống khói rồi sang cửa nhận
    top = 17.4
    pts2 = [W(GOC_THAP[0], top, GOC_THAP[1]), W(GOC_THAP[0], Y_ONG_CAO, GOC_THAP[1]), W(GOC_THAP[0], Y_ONG_CAO, gz), (r_khoi(Y_ONG_CAO) + .6, Y_ONG_CAO, 0)]
    ong_gap(k, 'sonToi', pts2, R_ONG_KHOI, buoc_bich=5.0)
    # hai giá đỡ dạng tháp lưới chân 2,4 m dưới ống cao
    for x in (-23.5, GOC_THAP[0]):
        px, _, pz = W(x, 0, gz)
        yt = Y_ONG_CAO - R_ONG_KHOI - .1
        for sx in (-1, 1):
            for sz in (-1, 1):
                k.hop('toi', px + sx * 1.2, yt / 2, pz + sz * 1.2, .28, yt, .28)
                k.hop('betong', px + sx * 1.2, .25, pz + sz * 1.2, .8, .5, .8)
        for y in np.arange(0, yt - 1, 4.5):  # giằng chéo bốn mặt
            y2 = min(y + 4.5, yt)
            for s in (-1, 1):
                hop_xoay(k, 'toi', (px - 1.2, y, pz + s * 1.2), (px + 1.2, y2, pz + s * 1.2), .12, .12)
                hop_xoay(k, 'toi', (px + s * 1.2, y, pz - 1.2), (px + s * 1.2, y2, pz + 1.2), .12, .12)
            k.hop('toi', px, y2, pz, 2.7, .16, 2.7)
    m.moc.append(('Moc_Ten_NhaMay', W(-44., hr + 1.3, -6.)))


# ---------------------------------------------------------------- ② tháp hấp thụ SO₂ (khử lưu huỳnh bằng sữa đá vôi)
def thap(m):
    k = m.chinh
    R, y_de, y_than, y_non = 3.3, 2.0, 15.0, 16.4
    k.tru('betong', 0, .25, 0, R + .9, .5, 'y', n=32)
    k.quay('toi', [(R, .5), (R, y_de), (R - .1, y_de), (R - .1, .5)], 0, 0, 0, n=40, kin=True)  # váy đỡ
    k.hop('toi', 0, 1.2, R - .05, 1.0, 1.4, .2)  # cửa thăm váy
    vong_bu_long(k, 'thep', 0, .5, 0, R + .45, 16, .05)
    # vỏ tháp (khối riêng Scrub_Than): thân trụ, đáy, nón đỉnh, cổ ra. Sơn xám thép sẫm (sonThap #646c72, có ảnh vân thép sơn), không trắng:
    # đo E15 ngày 03/12 vỏ trắng chỉ chênh 0,09–0,11 với nền kề (mốc ≥ 0,15) và lệch tông 0,2 với nhà máy (mốc ≤ 0,15); sonToi 0,06–0,08; #6e767c 0,14–0,16.
    vt = m.them_khoi('Scrub_Than', pivot=(0, 0, 0), dong=True)
    vt.quay('sonThap', [(0, y_de), (R, y_de), (R, y_than), (1.0, y_non), (.95, y_non), (.95, 17.4), (0, 17.4)], 0, 0, 0, n=48)
    k.bich('toi', 0, 17.4, 0, 1.12, .14, 'y', nbu=16, rbu=.05)
    for y in np.arange(y_de + 1.3, y_than, 2.6):  # vành tăng cứng
        k.vong('son2', 0, y, 0, R + .04, .07, 'y', n=48, m=4)
    # cửa khói vào ở 7,2 m (phía nhà máy, −x), hai cửa người chui, ba tầng phun
    k.tru('sonToi', -R - .45, Y_ONG_THAP, 0, R_ONG_KHOI + .05, 1.0, 'x', n=24)
    k.bich('toi', -R - .95, Y_ONG_THAP, 0, R_ONG_KHOI * 1.15, .12, 'x', nbu=12, rbu=.05)
    for y, a in ((3.6, math.radians(100)), (12.2, math.radians(80))):
        x, z = R * math.cos(a), R * math.sin(a)
        M = M_ry(-a) @ M_truc('x')
        k.them('son2', *K.lathe([(0, 0), (.55, 0), (.55, .35), (0, .35)], 20), M, (x, y, z))
        k.them('toi', *K.lathe([(0, .35), (.68, .35), (.68, .47), (0, .47)], 20), M, (x, y, z))
    # bơm tuần hoàn sữa đá vôi phía +x, ống đứng lên hai tầng phun
    for i, (pz, yv) in enumerate(((-1.6, 10.0), (.4, 11.6))):
        px = R + 2.2
        k.hop('betong', px, .2, pz, 1.6, .4, 1.1)
        k.quay('luc', [(0, -.3), (.42, -.3), (.42, .3), (0, .3)], px - .2, .95, pz, n=20, M=M_truc('x'))
        k.tru('xanh', px + .45, .95, pz, .3, .7, 'x', n=16)
        ong_gap(k, 'thep', [(px - .2, .95, pz), (R + .7, .95, pz), (R + .7, yv, pz), (R * math.cos(math.asin(pz / R)) - .05, yv, pz)], .14, rb=.35, n=12, buoc_bich=4.0)
        k.hop('toi', R + .35, yv - 2.0, pz, .7, .1, .1)
    # sàn thao tác đỉnh tháp (15 m, vòng kín) và sàn nghỉ 7,8 m (cung trước), thang có lồng phía trước bên phải
    a_thang = math.radians(42)
    san_cung(k, 0, y_than, 0, R, 1.3, 0, TAU, n=44)
    san_cung(k, 0, 7.8, 0, R, 1.2, a_thang - .55, a_thang + .55, n=12)
    thang_goc(k, 0, 0, R, a_thang, .5, y_than + .1)
    # bồn sữa đá vôi (CaCO₃ nghiền trong nước) cạnh tháp, ống cấp qua VAN có vô lăng vào đáy tháp
    tx, tz, tr = 6.0, 3.6, 1.2
    k.hop('betong', tx, .15, tz, 3.0, .3, 3.0)
    k.quay('son2', [(0, .3), (tr, .3), (tr, 3.6), (0, 3.9)], tx, 0, tz, n=32)
    for s in (-1, 1):
        k.hop('toi', tx + s * .6, 4.1, tz, .1, .5, .1)
    k.tru('xanh', tx, 4.4, tz, .3, .6, 'y', n=14)  # động cơ cánh khuấy
    xv, yv, zv = 1.8, .8, 4.6
    ong_gap(k, 'ong_phu_tro', [(tx - tr, yv, tz), (4.2, yv, tz), (4.2, yv, zv), (xv + .45, yv, zv)], .13, rb=.35, n=12, bich=False)
    ong_gap(k, 'ong_phu_tro', [(xv - .45, yv, zv), (.4, yv, zv), (.4, 2.6, zv), (.4, 2.6, R - .05)], .13, rb=.35, n=12, bich=False)
    for x in (3.0, .9):
        k.hop('toi', x, (yv - .13) / 2, zv, .14, yv - .13, .14)
    bau_van(k, xv, yv, zv, 'x', r=.3)
    vz = m.them_khoi('Scrub_Van', pivot=(xv, yv + 1.25, zv), dong=True)
    tay_van(vz, xv, yv + 1.25, zv, .42, 'do', .04, 4)
    m.moc.append(('Moc_Scrub_Van', (xv, yv + 1.25, zv)))
    m.prop.update(van_R_m=.42)
    m.moc.append(('Moc_Ten_Thap', (0, 17.8, 0)))


# ---------------------------------------------------------------- ③ trạm quan trắc nước mưa cạnh hồ
def tram(m):
    k = m.chinh
    k.hop('betong', 0, .1, 0, 5.4, .2, 4.4)
    # lan can thấp quanh sân trạm, chừa lối vào phía trước
    P = [(-2.6, -2.1), (2.6, -2.1), (2.6, 2.1), (.6, 2.1), (-.6, 2.1), (-2.6, 2.1)]
    for (ax, az), (bx, bz) in ((P[0], P[1]), (P[1], P[2]), (P[2], P[3]), (P[4], P[5]), (P[5], P[0])):
        L = math.hypot(bx - ax, bz - az)
        for i in range(int(L / 1.3) + 1):
            t = i / max(1, int(L / 1.3))
            k.tru('thep', ax + (bx - ax) * t, .7, az + (bz - az) * t, .03, 1.0, 'y', n=6, mem=False)
        for y in (.65, 1.15):
            k.doan('thep', (ax, y, az), (bx, y, bz), .025, 6)
    # nhà trạm 2,8 × 2,5 × 2,1 m: mái đua, cửa, máy lạnh, ăng ten, tấm pin mặt trời
    cx, cz = -1.0, -.6
    k.hop('son', cx, 1.45, cz, 2.8, 2.5, 2.1)
    k.hop('toi', cx, 2.78, cz, 3.1, .16, 2.4)
    k.hop('sonToi', cx - .85, 1.25, cz + 1.07, .85, 2.0, .06)
    k.hop('thep', cx - .55, 1.25, cz + 1.12, .05, .2, .05)
    k.hop('son2', cx - 1.55, 1.1, cz, .3, .6, .8)
    for i in range(5):
        k.hop('toi', cx - 1.71, .88 + i * .1, cz, .02, .04, .7)
    k.tru('thep', cx + .9, 3.8, cz - .7, .03, 2.0, 'y', n=6)
    hop_xoay(k, 'kinhToi', (cx - .3, 2.95, cz - .2), (cx - .3, 3.35, cz - .9), 1.4, .05)
    # mặt hiển thị pH trên tường trước: khung + mặt (khối riêng Gauge_ManHinh, web vẽ số)
    sx, sy, sz = cx + .55, 1.75, cz + 1.05
    k.hop('toi', sx, sy, sz + .03, 1.25, .85, .06)
    mh = m.them_khoi('Gauge_ManHinh', pivot=(sx, sy, sz + .07), dong=False, uv=None)
    ww, hh2 = 1.1, .7
    V = np.array([(-ww / 2, -hh2 / 2, 0), (ww / 2, -hh2 / 2, 0), (ww / 2, hh2 / 2, 0), (-ww / 2, hh2 / 2, 0)])
    mh.them('manHinh', V, [(0, 1, 2, 3)], None, (sx, sy, sz + .07), mem=False)
    mh.uv = lambda me, VV: np.array([.0, 0., 1., 0., 1., 1., 0., 1.])
    mh.prop.update(man_rong_m=ww, man_cao_m=hh2)
    m.moc.append(('Moc_Gauge_ManHinh', (sx, sy, sz + .08)))
    # chân thu mẫu: tấm đế, cột, hộp chứa chai mẫu, phễu hứng (khối riêng Gauge_Pheu, gốc ở tâm miệng phễu)
    px, pz = 1.35, .55
    k.hop('toi', px, .24, pz, .6, .08, .6)
    k.tru('thep', px, .8, pz, .05, 1.1, 'y', n=10)
    k.hop('son2', px, 1.3, pz, .5, .5, .5)
    k.hop('toi', px, 1.57, pz, .56, .05, .56)
    ym = 2.08
    ph = m.them_khoi('Gauge_Pheu', pivot=(px, ym, pz), dong=True)
    ph.quay('nhom', [(.045, 1.6), (.06, 1.6), (.06, 1.7), (.31, ym - .02), (.33, ym), (.30, ym), (.05, 1.72), (.045, 1.72)], px, 0, pz, n=32, kin=True)
    ph.vong('nhom', px, ym, pz, .315, .015, 'y', n=32, m=4)
    m.moc.append(('Moc_Gauge_Pheu', (px, ym, pz)))
    ong_gap(k, 'toi', [(px - .25, 1.15, pz), (cx + 1.4 + .05, 1.15, pz)], .025, bich=False, n=6)  # ống mẫu vào nhà trạm
    m.moc.append(('Moc_Ten_Tram', (px, ym + .2, pz)))


# ---------------------------------------------------------------- ④ bia đá vôi trong công viên (vật bị mưa acid bào mòn)
def bia_da(m):
    k = m.chinh
    k.hop('daVoi', 0, .2, 0, 4.4, .4, 3.0)
    k.hop('daVoi', 0, .55, 0, 3.4, .3, 2.2)
    k.hop('daVoi', 0, 2.1, 0, 1.5, 2.8, .45)
    lang_tru(k, 'daVoi', [(-.95, 3.5), (.95, 3.5), (.95, 3.66), (0, 3.95), (-.95, 3.66)], -.33, .33)
    k.hop('daVoiToi', 0, 2.25, .23, 1.1, 1.6, .02)
    for i in range(5):
        k.hop('daVoi', 0, 2.75 - i * .28, .245, .8, .05, .01)


# ---------------------------------------------------------------- ⑤ xe trên đường (ô tô, xe máy có người lái)
def o_to(kieu, son):
    """Một xe đặt ở gốc, mũi xe theo +x, bánh chạm y = 0. kieu: 'sedan' | 'hatch' | 'van'. Trả Khoi tạm và điểm ống xả."""
    t = Khoi('tmp')
    if kieu == 'van':
        Lh, W2 = 2.5, .95
        lang_tru(t, son, [(-Lh, .32), (Lh, .32), (Lh + .05, .72), (2.35, 1.02), (1.42, 1.02), (1.42, 1.96), (-Lh, 1.96)], -W2, W2)
        lang_tru(t, 'kinhXe', [(1.42, 1.02), (2.35, 1.02), (1.52, 1.9), (1.42, 1.9)], -W2 + .04, W2 - .04)
        for s in (-1, 1):
            t.hop('kinhXe', -.4, 1.5, s * (W2 + .005), 3.2, .5, .02)
        wx, rw = (1.75, -1.75), .34
    else:
        Lh, W2 = (2.3, .89) if kieu == 'sedan' else (2.0, .87)
        sau = -Lh + (.05 if kieu == 'hatch' else .0)
        lang_tru(t, son, [(-Lh, .3), (Lh - .02, .3), (Lh + .02, .62), (Lh - .12, .8), (Lh - 1.25, .9), (-Lh + .55, .93), (-Lh + .02, .86), (-Lh - .04, .62)], -W2, W2)
        if kieu == 'sedan':
            kinh = [(-1.62, .9), (1.02, .9), (.38, 1.38), (-1.0, 1.4), (-1.5, 1.02)]
            mai = [(-1.0, 1.36), (.38, 1.36), (.34, 1.43), (-.96, 1.44)]
        else:
            kinh = [(sau + .05, .9), (.82, .9), (.18, 1.42), (sau + .12, 1.44)]
            mai = [(sau + .1, 1.4), (.2, 1.4), (.16, 1.47), (sau + .12, 1.48)]
        lang_tru(t, 'kinhXe', kinh, -W2 + .14, W2 - .14)
        lang_tru(t, son, mai, -W2 + .16, W2 - .16)
        for s in (-1, 1):
            t.hop(son, -.3, 1.14, s * (W2 - .145), .12, .48, .02)
            t.hop(son, .9, .95, s * (W2 + .04), .14, .1, .1)  # gương chiếu hậu bám mép thân
        wx, rw = (Lh - .9, -Lh + .85), .32
    for x in wx:
        for s in (-1, 1):
            t.tru('lop', x, rw, s * (W2 - .11), rw, .22, 'z', n=18)
            t.tru('thep', x, rw, s * (W2 - .0), rw * .6, .02, 'z', n=12)
    for s in (-1, 1):
        t.hop('denXe', Lh + .01, .7, s * (W2 - .3), .06, .12, .34)
        t.hop('denHau', -Lh - .02, .74, s * (W2 - .3), .05, .12, .3)
    t.hop('toi', Lh + .04, .42, 0, .08, .16, W2 * 1.9)
    t.hop('toi', -Lh - .04, .42, 0, .08, .16, W2 * 1.9)
    t.hop('toi', Lh + .03, .58, 0, .04, .14, .8)
    t.tru('thep', -Lh - .02, .3, W2 - .4, .04, .2, 'x', n=8)
    return t, (-Lh - .12, .3, W2 - .4)


def xe_may(ao):
    """Xe máy 1,9 m có người lái (đội mũ bảo hiểm), mũi theo +x."""
    t = Khoi('tmp')
    for x in (.65, -.65):
        t.tru('lop', x, .29, 0, .29, .1, 'z', n=16)
        t.tru('thep', x, .29, 0, .14, .11, 'z', n=10)
    t.hop('xeBac', 0, .55, 0, 1.0, .35, .3)
    t.hop('toi', -.2, .79, 0, .72, .1, .28)
    t.doan('thep', (.62, .3, 0), (.45, .98, 0), .03, 6)
    t.tru('toi', .45, 1.0, 0, .02, .7, 'z', n=6)
    t.cau('denXe', .55, .9, 0, .07, n=8)
    t.hop('quan', -.12, .62, 0, .45, .16, .36)
    t.hop('quan', .12, .45, .14, .12, .4, .1)
    t.hop('quan', .12, .45, -.14, .12, .4, .1)
    hop_xoay(t, ao, (-.2, .85, 0), (-.05, 1.42, 0), .38, .28)
    t.doan(ao, (-.04, 1.32, .18), (.42, 1.0, .3), .045, 6)
    t.doan(ao, (-.04, 1.32, -.18), (.42, 1.0, -.3), .045, 6)
    t.cau('da', -.02, 1.55, 0, .11, n=10)
    t.cau('mu', -.03, 1.6, 0, .145, n=12, sy=.85)
    return t


# Chỗ đặt xe (bài: −2,45; 2,97 · 0,72; 2,50 · 4,45; 2,97 đơn vị). Gốc món xe = gốc sa bàn.
XE = {'Xe_1': ((-19.6, 23.76), 0., 'sedan', 'xeXanh'), 'Xe_2': ((5.76, 20.0), math.pi, 'hatch', 'xeTrang'), 'Xe_3': ((35.6, 23.76), 0., 'van', 'xeBac')}


def xe(m):
    for ten, ((x, z), ry, kieu, son) in XE.items():
        kh = m.them_khoi(ten, pivot=(x, 0, z), dong=True)
        car, ong_xa = o_to(kieu, son)
        kh.nap(car, M_ry(ry), (x, 0, z))
        p = M_ry(ry) @ np.array(ong_xa)
        m.moc.append((f'Moc_{ten}_OngXa', (x + p[0], p[1], z + p[2])))
        if ten == 'Xe_2':  # cụm xe 2 có thêm ba xe máy: mức giao thông thấp thì cả cụm ẩn
            for (dx, dz), ao in (((6.4, -.8), 'aoXam'), ((-5.6, .7), 'aoBe'), ((-8.6, -.5), 'aoXam')):
                kh.nap(xe_may(ao), M_ry(math.pi), (x + dx, 0, z + dz))
    m.moc.append(('Moc_Ten_GiaoThong', (-19.6, 1.6, 23.76)))
