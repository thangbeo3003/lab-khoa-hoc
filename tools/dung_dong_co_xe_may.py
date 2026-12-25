"""Dựng động cơ xe máy 4 kỳ một xi-lanh cho Lab khám phá 3D (25/12/2026).

Chạy từ app/:  bash tools/chay_blender.sh tools/dung_dong_co_xe_may.py [--khong-ao | --chi-kiem]
Số đo lấy từ assets/models/kham_pha/dong_co_xe_may/vat.json (thong_so), cùng tệp mà web đọc, nên hình và công thức không lệch nhau.
Ra SSD blender_kham_pha/dong_co_xe_may/: tho.glb, dong_co_xe_may.blend, do.json. Nén sang app bằng tools/nen_glb.py.

Khung vật (mm): gốc ở tâm trục khuỷu, Y dọc trục xi-lanh (lên nắp máy), X dọc trục khuỷu (+X: phía bugi), Z hướng cổ hút.
Tư thế trong GLB: góc trục khuỷu 0° (pít-tông ở điểm chết trên), hai xu-páp đóng.
"""
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kham_pha_khoi import (GOC, TAU, L, Mx, Mz, bao, bezier, bu_long, chu_nhat, giao, gop, ho, hop, lang, ong, tao_doi_tuong, thu, tien, tru, tru_tron, va_glb)  # noqa: E402

THAM = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RA = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_kham_pha/dong_co_xe_may')
RA.mkdir(parents=True, exist_ok=True)
VAT = json.loads((GOC / 'assets/models/kham_pha/dong_co_xe_may/vat.json').read_text(encoding='utf-8'))
K = VAT['thong_so']
TI_LE = 1 / VAT['don_vi_mm']

bpy.ops.wm.read_factory_settings(use_empty=True)

# ------------------------------------------------------------------ số dẫn xuất (cùng công thức với hoat_dong.js)
r, Lt, R = K['hanh_trinh'] / 2, K['dai_thanh_truyen'], K['duong_kinh'] / 2
MAT = r + Lt + K['chot_den_dinh_pit_tong'] + K['khe_dinh']  # mặt trên xi-lanh
Hv = K['vom_buong_dot']
Rs = (R * R + Hv * Hv) / (2 * Hv)
C = np.array([0, MAT + Hv - Rs, 0])  # tâm vòm buồng đốt
CAM = np.array([0, K['truc_cam_y'], 0])
D_, CLX, DLX = K['dau_than_xu_pap'], K['chan_lo_xo'], K['dau_lo_xo']
CM = K['co_mo']


class Van:
    def __init__(s, ten, x_vau):
        k = K['xu_pap_' + ten]
        s.ten, s.rv, s.f, s.x = ten, k['ban_kinh'], math.radians(k['nghieng_do']), x_vau
        s.sg = 1 if s.f > 0 else -1
        s.mo, s.dong = k['mo_do'], k['dong_do']
        s.M = Mx(s.f)  # cục bộ (Y dọc thân) → khung vật
        s.d = s.M @ np.array([0, 1., 0])
        s.Df = math.sqrt(Rs * Rs - s.rv ** 2)
        s.P = np.array([0, CM['truc_y'], CM['truc_z'] * s.sg])
        g = math.radians(CM['goc_con_lan_do'])
        s.Q = CAM + (K['cam_ban_kinh_co_so'] + CM['con_lan']) * np.array([0, math.cos(g), s.sg * math.sin(g)])
        s.T = C + s.d * (D_ + CM['dau_an'])
        v = s.T - s.P
        s.rho = np.linalg.norm(v)
        s.w0 = math.atan2(v[2], v[1]) - math.atan2(s.d[2], s.d[1])
        s.w0 = (s.w0 + math.pi) % TAU - math.pi

    def nang(s, u):
        x = ((u - s.mo) % 720) / (s.dong - s.mo)
        return K['nang_xu_pap'] * math.sin(math.pi * x) ** 2 if 0 < x < 1 else 0.

    def goc(s, n):
        """Góc cò mổ (quanh X) khi xu-páp nâng n mm."""
        c = (D_ - n + CM['dau_an'] - np.dot(s.P - C, s.d)) / s.rho
        return math.copysign(math.acos(max(-1, min(1, c))), s.w0) - s.w0

    def vau(s, so=60):
        """Biên dạng vấu cam (y, z) quanh tâm trục cam ở góc 0: bao trong của quỹ đạo con lăn cò mổ."""
        P = []
        N = 720
        for i in range(N):
            u = i * 720 / N
            q = s.P + Mx(s.goc(s.nang(u))) @ (s.Q - s.P) - CAM
            P.append((Mx(math.radians(u / 2)) @ q)[1:])  # cam quay −u/2, đổi vào hệ của cam
        P = np.array(P)
        t = np.roll(P, -1, 0) - np.roll(P, 1, 0)
        n = np.stack([-t[:, 1], t[:, 0]], 1) / np.linalg.norm(t, axis=1, keepdims=True)
        n *= -np.sign((n * P).sum(1))[:, None]
        B = P + n * CM['con_lan']
        # lấy mẫu dày ở sườn và đỉnh vấu, thưa ở nền tròn
        rr = np.hypot(B[:, 0], B[:, 1])
        w = np.where(rr > K['cam_ban_kinh_co_so'] + .02, 1., .35)
        c = np.cumsum(w) / w.sum()
        return B[np.unique(np.searchsorted(c, np.linspace(0, 1, so, endpoint=False) + 1e-6))]


HUT, XA = Van('hut', 7), Van('xa', -7)

MANH = {}  # id → (khối cục bộ, tâm, M, uv, thêm)


def manh(ten, khoi, tam=(0, 0, 0), M=np.eye(3), uv='hop', cuc_bo=False, **kw):
    """khoi: toạ độ khung vật (cuc_bo=False) hoặc toạ độ cục bộ của mảnh."""
    tam, M = np.asarray(tam, float), np.asarray(M)
    if not cuc_bo:
        khoi = L((khoi.V - tam) @ M, khoi.F, khoi.vl)
    h = ho(khoi)
    if h:
        print('CANH BAO', ten, 'hở', h, 'cạnh')
    MANH[ten] = (khoi, tam, M, uv, kw)


def tx(rr, a, b, vai='nhom_vo', y=0, z=0, n=40, vat=0.):
    return tru_tron(rr, a, b, vai, 'x', n, vat, (0, y, z))


def ty(rr, a, b, vai='nhom_vo', x=0, z=0, n=32, vat=0.):
    return tru_tron(rr, a, b, vai, 'y', n, vat, (x, 0, z))


def oc_x(rr, cao, vai, x, y, z, lo=0., huong=1):
    k = bu_long(rr, cao, vai, lo).quay(Mz(-math.pi / 2 * huong))
    return k.doi(x, y, z)


# ================================================================== TRUYỀN ĐỘNG
def ren(dau, cuoi, rr, buoc=2.2, sau=.75):
    """Biên dạng ren (vòng khía) dọc trục từ dau tới cuoi, vát đầu trục."""
    h, n = (1 if cuoi > dau else -1), int(abs(cuoi - dau) // buoc) - 1
    p = [(rr - sau, dau)]
    for i in range(n):
        p += [(rr, dau + h * buoc * (i + .45)), (rr - sau, dau + h * buoc * (i + 1))]
    return p + [(rr - .15, dau + h * buoc * (n + .4)), (rr - .15, cuoi - h * .9), (rr - 1.05, cuoi)]


THEN = {'phai': (43.6, 51.6, 11.9, 4.), 'trai': (-75., -63.5, 11.2, 3.)}  # then: từ x, tới x, đỉnh cách tâm trục, bề rộng


def ranh_then(ben, a, b):
    """Khối khoét rãnh then trong lỗ bánh răng, bánh đà (hở hơn then 0,15 mm)."""
    _, _, cao, w = THEN[ben]
    return lang(np.array([(0, -w / 2 - .15), (cao + .15, -w / 2 - .15), (cao + .15, w / 2 + .15), (0, w / 2 + .15)]), a, b, 'thep_dia')


def truc_khuyu():
    """Trục khuỷu ghép ba khối: hai má dạng đĩa, phía đối diện chốt khuỷu dày hơn làm đối trọng; chốt ép; cổ trục tới ổ bi, đĩa xích, bánh đà."""
    RM = 47.                                     # vành má khuỷu; khoang vỏ máy 51
    cung_ = lambda rr, a0, a1, n: [(rr * math.cos(a), rr * math.sin(a)) for a in np.radians(np.linspace(a0, a1, n))]
    # đường bao má: vành tròn quanh tâm trục, hai vai vát phẳng chụm về tai ôm chốt khuỷu
    tai = [(r + 18 * math.cos(a), 18 * math.sin(a)) for a in np.radians(np.linspace(-62, 62, 11))]
    ma = np.array(tai + cung_(RM, 71, 289, 34))
    # đối trọng: hình quạt đầy tới gần cổ trục, dày hơn phần má mang chốt
    nang = np.array(cung_(RM, 97, 263, 26) + cung_(22.5, 252, 108, 10))
    khoi = []
    for s in (1, -1):
        d = lambda a, b: sorted((a * s, b * s))
        m = lang(ma, *d(8.2, 17.6), 'thep_ren', 'x', 1.3, 2)
        m = hop(m, lang(nang, *d(9.6, 22.6), 'thep_ren', 'x', 1.2, 1), tru_tron(19.5, *d(12, 20.4), 'thep_ren', 'x', 40, .9))
        # rãnh tròn quanh đầu chốt ép; hai lỗ khoan cân bằng ở đối trọng
        lo = [tien([(12.1, a), (14.2, a), (14.2, b), (12.1, b)], 'thep_sang', 'x', 28, True).doi(y=r) for a, b in [d(16.4, 19)]]
        lo += [tru_tron(4.2, *d(17.4, 26), 'thep_sang', 'x', 14, 0, (0, 37.5 * math.cos(g), 37.5 * math.sin(g))) for g in np.radians((152, 208))]
        khoi.append(tru(m, *lo))
    phai = tien([(12.5, 13), (15, 13), (15, 23.4), (14.4, 24), (12.5, 24), (12.5, 39), (11.9, 39.6), (10, 39.9), (10, 53.6), (9.6, 54), (6, 54.2)] + ren(55, 66.4, 6), 'thep_sang', 'x', 30)
    trai = tien([(12.5, -13), (15, -13), (15, -23.4), (14.4, -24), (12.5, -24), (12.5, -38.6), (11.9, -39.2), (10, -39.4), (10, -60), (8, -78), (6, -78.6)] + ren(-79.5, -97.4, 6), 'thep_sang', 'x', 30)
    chot = tru(tx(12, -18.1, 18.1, 'thep_sang', y=r, n=36, vat=.6), tx(5, -30, -13, 'thep_ren', y=r, n=16), tx(5, 13, 30, 'thep_ren', y=r, n=16))
    then = []
    for a, b, cao, w in THEN.values():  # then lắp trong rãnh, nửa trên nhô khỏi trục
        then.append(lang(chu_nhat(4, cao, -w / 2, w / 2, .5, 1), a, b, 'dong', 'x', .5))
    manh('truc_khuyu', hop(hop(khoi[0], phai), hop(khoi[1], trai), chot, *then), uv=('tru', 'x'))


def thanh_truyen():
    to = tien([(18.3, -7), (19, -6.3), (19, 6.3), (18.3, 7)], 'thep_ren', 'x', 44)
    nho = tien([(9.9, -7), (10.5, -6.4), (10.5, 6.4), (9.9, 7)], 'thep_ren', 'x', 32).doi(y=Lt)
    than = lang(np.array([(8, -10.5), (30, -8.6), (94, -6.6), (94, 6.6), (30, 8.6), (8, 10.5)]), -5, 5, 'thep_ren', 'x', .9, 2)
    k = hop(to, than, nho)
    ho_i = bao([(27, 0, 5.2), (82, 0, 3.4)], 24)
    k = tru(k, tx(13.5, -9, 9, 'thep_sang'), tx(6.5, -9, 9, 'dong', y=Lt, n=28), lang(ho_i, 2.4, 9, 'thep_ren'), lang(ho_i, -9, -2.4, 'thep_ren'))
    vong = tien([(12.05, -6.8), (13.5, -6.8), (13.5, 6.8), (12.05, 6.8)], 'dong', 'x', 44, vong=True)
    manh('thanh_truyen', gop(k, vong), (0, r, 0), cuc_bo=True)


def pit_tong():
    T = K['chot_den_dinh_pit_tong']
    p = [(0, T), (23.7, T), (24.6, T - .9)]
    for a, b in ((22.2, 21), (18.2, 17), (13.6, 11.4)):
        p += [(24.6, a), (22.4, a), (22.4, b), (24.6, b)]
    p += [(24.9, 9), (24.9, -19), (24.3, -20), (22.6, -20), (22.2, -16), (21.6, 7), (19.5, 15.5), (13, 19.6), (0, 20.4)]
    k = tien(p, 'nhom_tien', 'y', 52)
    for s in (1, -1):
        a, b = sorted((8.4 * s, 23 * s))
        k = hop(k, giao(lang(bao([(0, 0, 10.6), (16, 0, 8)], 40), a, b, 'nhom_tien', 'x', .6), ty(23.4, -30, 24.5, 'nhom_tien', n=52)))
    k = tru(k, tx(6.5, -30, 30, 'nhom_tien', n=32))
    for s in (1, -1):  # khoét hai bên váy cho nhẹ
        a, b = sorted((18.5 * s, 30 * s))
        k = tru(k, lang(bao([(-28, 0, 13), (-24, 0, 13)], 40), a, b, 'nhom_tien', 'x'))
    manh('pit_tong', k, (0, r + Lt, 0), uv=('tru', 'y'), cuc_bo=True)
    ds = []
    for i, (a, b) in enumerate(((22.1, 21.1), (18.1, 17.1), (13.5, 11.5))):
        g = math.radians(40 + 120 * i)
        ds.append(tien([(22.7, b), (24.8, b), (24.96, b + .15), (24.96, a - .15), (24.8, a), (22.7, a)], 'thep_sang' if i < 2 else 'thep_dia', 'y', 48, True, g + .02, g + TAU - .02))
    manh('xec_mang', gop(*ds), (0, r + Lt, 0), uv=('tru', 'y'), cuc_bo=True)
    manh('chot_pit_tong', tien([(4, -20.4), (6, -20.4), (6.45, -19.9), (6.45, 19.9), (6, 20.4), (4, 20.4)], 'thep_sang', 'x', 28, True), (0, r + Lt, 0), uv=('tru', 'x'), cuc_bo=True)


def o_bi(ten, a):
    b = a + 14
    trong = tien([(12.52, a), (15, a), (15, a + 4), (14.3, a + 7), (15, b - 4), (15, b), (12.52, b)], 'thep_sang', 'x', 30, True)
    ngoai = tien([(18, a), (20.5, a), (20.98, a + .6), (20.98, b - .6), (20.5, b), (18, b), (18, b - 4), (18.7, a + 7), (18, a + 4)], 'thep_sang', 'x', 30, True)
    bi = []
    for i in range(9):
        t = TAU * i / 9
        q = tien([(3.1 * math.sin(math.pi * k / 6), -3.1 * math.cos(math.pi * k / 6)) for k in range(1, 6)], 'thep_sang', 'y', 8)
        bi.append(q.doi(a + 7, 16.5 * math.cos(t), 16.5 * math.sin(t)))
    manh(ten, gop(trong, ngoai, *bi), (a + 7, 0, 0), uv=('tru', 'x'))


def banh_da():
    p = [(45, -60), (49, -60), (50, -61), (50, -84.5), (48.5, -86), (18, -86), (16, -88), (7.96, -88), (7.96, -78.2), (10.05, -60.4), (10.05, -58.4), (15, -58.4), (16, -60), (16, -79), (17.5, -80.5), (43.5, -80.5), (45, -79)]
    k = tien(p, 'thep_dia', 'x', 54, True)
    khoet = []
    for i in range(3):
        g = np.linspace(-.62, .62, 8) + TAU * i / 3 + .5
        P = np.array([(37 * math.cos(a), 37 * math.sin(a)) for a in g] + [(26 * math.cos(a), 26 * math.sin(a)) for a in g[::-1]])
        khoet.append(lang(P, -95, -76, 'thep_dia'))
    dau = lang(np.array([(48.6, -.8), (52, -.8), (52, .8), (48.6, .8)]), -90, -74, 'thep_dia')
    k = tru(k, *khoet, dau, ranh_then('trai', -92, -58))
    nc = []
    for i in range(4):
        g = np.linspace(-.62, .62, 9) + TAU * i / 4 + .3
        P = np.array([(44.9 * math.cos(a), 44.9 * math.sin(a)) for a in g] + [(39.5 * math.cos(a), 39.5 * math.sin(a)) for a in g[::-1]])
        nc.append(lang(P, -79, -62, 'nam_cham', 'x', .7))
    manh('banh_da', gop(k, *nc, oc_x(10.5, 6, 'kem', -88, 0, 0, 6.05, -1)), (-73, 0, 0), uv=('tru', 'x'))


def banh_rang():
    P, z, m = [], 18, 2.
    for i in range(z):
        g = TAU * i / z
        for rr, t in ((15.6, -.115), (18, -.088), (20, -.044), (20, .044), (18, .088), (15.6, .115)):
            P.append((rr * math.cos(g + t), rr * math.sin(g + t)))
    k = lang(np.array(P), 43, 53, 'thep_dia', 'x', .5)
    k = tru(k, tx(10.05, 40, 60, 'thep_dia'), ranh_then('phai', 40, 60), tien([(10.8, 52), (13.6, 52), (13.6, 56), (10.8, 56)], 'thep_dia', 'x', 40, True))
    v = tien([(6.05, 54.1), (13, 54.1), (13, 55.9), (6.05, 55.9)], 'thep_dia', 'x', 32, True)
    manh('banh_rang_so_cap', gop(k, v, oc_x(8.5, 5, 'kem', 55.9, 0, 0, 6.05)), (48, 0, 0), uv=('tru', 'x'))


# ================================================================== PHỐI KHÍ
X = K['xich']
BUOC = X['buoc']
R1, R2 = (BUOC / (2 * math.sin(math.pi / X[k])) for k in ('rang_truc_khuyu', 'rang_cam'))
A1, A2 = (BUOC * X[k] / TAU for k in ('rang_truc_khuyu', 'rang_cam'))
PSI = math.asin((R2 - R1) / CAM[1])
L_CAM, L_TH, L_KH = A2 * (math.pi + 2 * PSI), math.sqrt(CAM[1] ** 2 - (R2 - R1) ** 2), A1 * (math.pi - 2 * PSI)
DAI = BUOC * X['so_mat']


def diem_xich(s):
    """Điểm trên đường xích (y, z) ở quãng s: qua đỉnh đĩa cam → nhánh −Z → đĩa trục khuỷu → nhánh +Z."""
    s %= DAI
    at = math.pi / 2 + PSI
    cung = lambda c, rr, a: np.array([c + rr * math.cos(a), rr * math.sin(a)])
    if s < L_CAM:
        return cung(CAM[1], R2, at - s / A2)
    s -= L_CAM
    if s < L_TH:
        return cung(CAM[1], R2, -at) * (1 - s / L_TH) + cung(0, R1, -at) * (s / L_TH)
    s -= L_TH
    if s < L_KH:
        return cung(0, R1, -at - s / A1)
    s -= L_KH
    return cung(0, R1, at) * (1 - s / L_TH) + cung(CAM[1], R2, at) * (s / L_TH)


def dia_xich(z, Rp, pha):
    P = []
    for i in range(z):
        g = pha + TAU * i / z
        o = Rp * np.array([math.cos(g), math.sin(g)])
        vao, t = -o / Rp, np.array([-math.sin(g), math.cos(g)])
        for k in np.radians((-78, -28, 28, 78)):
            P.append(o + 1.78 * (math.cos(k) * vao + math.sin(k) * t))
        gi = g + math.pi / z
        c = (Rp + 1.75) * np.array([math.cos(gi), math.sin(gi)])
        tt = np.array([-math.sin(gi), math.cos(gi)])
        P += [c - .75 * tt, c + .75 * tt]
    return np.array(P)


def phoi_khi():
    x = X['x']
    at = math.pi / 2 + PSI
    # đĩa trục khuỷu: rãnh khớp với chốt xích ở góc 0
    i0 = math.ceil((L_CAM + L_TH) / BUOC)
    pha1 = -at - (i0 * BUOC - L_CAM - L_TH) / A1
    d1 = hop(lang(dia_xich(X['rang_truc_khuyu'], R1, pha1), x - 1.45, x + 1.45, 'thep_dia', 'x', .3), tx(11.9, x + 1, x + 4, 'thep_dia', vat=.4), tx(11.9, x - 5.5, x - 1, 'thep_dia', vat=.4))
    manh('dia_xich_truc_khuyu', tru(d1, tx(10.05, x - 9, x + 9, 'thep_dia')), (x, 0, 0), uv=('tru', 'x'))
    d2 = lang(dia_xich(X['rang_cam'], R2, at), x - 1.45, x + 1.45, 'thep_dia', 'x', .3)
    lo = [tx(4.6, x - 9, x + 9, 'thep_dia', 18.2 * math.cos(TAU * i / 5), 18.2 * math.sin(TAU * i / 5), 20) for i in range(5)]
    d2 = tru(d2, tx(5.05, x - 9, x + 9, 'thep_dia'), *lo)
    bl = [oc_x(3.6, 2.6, 'kem', x - 1.45, 9.2 * s, 0, 0, -1) for s in (1, -1)]
    manh('dia_xich_cam', gop(d2, *bl).doi(*CAM), (x, CAM[1], 0), uv=('tru', 'x'))
    # xích: từng mắt một, đỉnh nhớ số mắt ở UV thứ hai để web cho chạy
    V, so = [], []
    for i in range(X['so_mat']):
        trong = i % 2 == 0
        c = bao([(0, 0, 2.75), (BUOC, 0, 2.75)], 6)
        a = 1.95 if trong else 2.85
        ds = [lang(c, a, a + .75, 'thep_xich'), lang(c, -a - .75, -a, 'thep_xich')]
        for y in (0, BUOC):
            if trong:
                ds.append(tx(1.66, -1.95, 1.95, 'thep_xich', y=y, n=5))
            else:
                ds.append(tx(1.05, -4.2, 4.2, 'thep_xich', y=y, n=4))
        m = gop(*ds)
        p, q = diem_xich(i * BUOC), diem_xich((i + 1) * BUOC)
        m = m.quay(Mx(math.atan2(q[1] - p[1], q[0] - p[0]))).doi(x, p[0], p[1])
        V.append(m)
        so += [(i + .5) / X['so_mat']] * len(m.V)
    manh('xich_cam', gop(*V), (x, 0, 0), uv1=so)
    # trục cam
    truc = tien([(6.4, 26), (8, 25), (8, 14.6), (6.8, 14), (6.8, -14), (8, -14.6), (8, -38), (13.5, -38.4), (13.5, -42.5), (5, -42.5), (5, -46.4), (4.4, -47)], 'thep_sang', 'x', 32)
    for v in (HUT, XA):
        truc = hop(truc, lang(v.vau(), v.x - 3.5, v.x + 3.5, 'thep_ren', 'x', .35))
    manh('truc_cam', truc, CAM, uv=('tru', 'x'), cuc_bo=True)
    for v in (HUT, XA):
        s = v.sg
        # xu-páp: gốc ở tâm mặt nấm, Y dọc thân
        d = v.Df
        vai = 'thep_sang' if v is HUT else 'thep_ren'
        nam = [(0, 0), (v.rv, 0), (v.rv, 1.1), (v.rv - 2.2, 3.3), (v.rv - 4.4, 4.9), (v.rv - 6.4, 7.6), (3.1, 11.5), (2.5, 16), (2.5, D_ - d - .5), (2, D_ - d)]
        than = tien(nam, vai, 'y', 28)
        dia = tien([(2.55, DLX - d - 2), (6.4, DLX - d - 2), (6.4, DLX - d), (9.3, DLX - d), (9.3, DLX - d + 2.4), (6.6, DLX - d + 3.6), (4.6, DLX - d + 3.6), (4.6, DLX - d + 2.4), (2.55, DLX - d + 2.4)], 'thep_dia', 'y', 22, True)
        mong = tien([(2.55, DLX - d + 2.4), (4.5, DLX - d + 2.4), (3.6, DLX - d + 5), (2.55, DLX - d + 5)], 'dong', 'y', 14, True)
        manh('xu_pap_' + v.ten, gop(than, dia, mong), C + v.d * d, v.M, ('tru', 'y'), True)
        # lò xo: hai đầu khép vòng, gốc ở mặt tì dưới
        cao, w, vong = DLX - CLX, 1.35, 6.
        t = np.linspace(0, 1, 91)
        h = np.clip((t * vong - .8) / (vong - 1.6), 0, 1)
        y = w + (cao - 2 * w) * h
        lx = ong(np.stack([8.1 * np.cos(TAU * vong * t), y, 8.1 * np.sin(TAU * vong * t)], 1), w, 'thep_lo_xo', n=6)
        manh('lo_xo_' + v.ten, lx, C + v.d * CLX, v.M, 'hop', True)
        # cò mổ: gốc ở tâm trục cò mổ
        q, tt = v.Q - v.P, v.T - v.P
        moay = tien([(7.4, -12.8), (8, -12.2), (8, 12.2), (7.4, 12.8)], 'thep_ren', 'x', 32)
        a_cam = lang(bao([(q[1], q[2], CM['con_lan']), (2, 0, 6)], 40), v.x - 3.4, v.x + 3.4, 'thep_ren', 'x', .4)
        a_van = lang(bao([(tt[1], tt[2], CM['dau_an']), (1.2, 0, 5.8)], 40), -4.6, 4.6, 'thep_ren', 'x', .8, 2)
        k = tru(hop(moay, a_cam, a_van), tx(5.05, -20, 20, 'thep_ren', n=28))
        vit = tru_tron(2.4, 0, 10.5, 'kem', 'y', 14, .4)
        ocv = bu_long(4.6, 2.8, 'kem', 0, False).doi(y=4.7)
        k = gop(k, gop(vit, ocv).quay(v.M).doi(*tt))
        manh('co_mo_' + v.ten, k, v.P, uv='hop', cuc_bo=True)
    manh('truc_co_mo', gop(*[tru_tron(5, -25.4, 25.4, 'thep_sang', 'x', 24, .6, v.P) for v in (HUT, XA)]), (0, CM['truc_y'], 0), uv=('tru', 'x'))


# ================================================================== VỎ
GU = [(x, z) for x in (21, -21) for z in (27, -27)]
Y_NAP, Y_DAY, Y_CHIA, Y_DINH = 66., 186., 198., 243.  # đế xi-lanh · đáy khoang cam · mặt lắp nắp chụp · đỉnh nắp chụp
VO = [(0, 0, 57), (57, 36, 8), (57, -36, 8), (-20, -45, 25), (-62, 8, 24)]  # hình bao vỏ (y, z, r)


def xi_lanh():
    v = 'nhom_xl'
    k = lang(chu_nhat(-55, 40, -41, 41, 12), Y_NAP, Y_NAP + 8, v, 'y', 1, 2)
    k = hop(k, lang(chu_nhat(-55, 40, -42, 42, 12), MAT - 7, MAT, v, 'y', 1, 2, vat_a=1), ty(34, Y_NAP + 1, MAT - 1, v, n=40), lang(chu_nhat(-55, -28, -34.5, 34.5, 5), Y_NAP + 1, MAT - 1, v, 'y'))
    for x, z in GU:
        k = hop(k, ty(7, Y_NAP + 1, MAT - 1, v, x, z, 16))
    for i in range(8):
        y = 80.47 + i * 8.35
        k = hop(k, lang(chu_nhat(-59, 46, -49, 49, 14), y - 1.25, y + 1.25, v, 'y', .7))
    cat = [ty(28, 40, 170, v, n=48), lang(chu_nhat(-51, -37, -31, 31, 5), 40, 170, v, 'y')] + [ty(4.3, 40, 170, v, x, z, 12) for x, z in GU]
    k = tru(k, *cat)
    lot = tien([(R, 54), (28, 54), (28, MAT), (R, MAT)], 'gang', 'y', 64, True)
    manh('xi_lanh', gop(k, lot), (0, MAT, 0))


def oval(y, z0, z1, vai, vat=.8):
    return lang(bao([(0, y, 16), (20, y, 6.5), (-20, y, 6.5)], 32), min(z0, z1), max(z0, z1), vai, 'z', vat)


CONG = {}
for v_ in (HUT, XA):
    s_ = v_.sg
    p_ = [C + v_.d * (v_.Df + 5), C + v_.d * (v_.Df + 13), np.array([0, 169., 32 * s_]), np.array([0, 170., 54 * s_])]
    CONG[v_.ten] = bezier(*p_, n=10)


def nap_may():
    v = 'nhom_xl'
    k = lang(chu_nhat(-55, 37, -41, 41, 12), MAT, 184, v, 'y', 1, 2)
    k = hop(k, lang(chu_nhat(-56, 33, -53.5, 53.5, 9), 181, Y_CHIA, v, 'y', 1.2, 2))
    for i in range(3):
        y = MAT + 5.6 + i * 7.6
        k = hop(k, lang(chu_nhat(-59, 45, -49, 49, 14), y - 1.25, y + 1.25, v, 'y', .7))
    for w in (HUT, XA):
        k = hop(k, tru_tron(14.5, 30 * w.sg if w.sg > 0 else -52, 52 if w.sg > 0 else -30, v, 'z', 36, 0, (0, 170, 0)), oval(170, 49 * w.sg, 54 * w.sg, v))
    # buồng đốt
    g = np.linspace(0, math.asin(R / Rs), 8)
    vom = [(Rs * math.sin(a), C[1] + Rs * math.cos(a)) for a in g] + [(R, MAT - 3), (0, MAT - 3)]
    cat = [tien(vom, v, 'y', 44)]
    for w in (HUT, XA):
        d = w.Df
        nghi = lambda o: o.quay(w.M).doi(*C)
        cat.append(nghi(tien([(w.rv + .5, d - 5), (w.rv + .5, d + .7), (w.rv - 2.1, d + 3.3), (w.rv - 2.7, d + 5), (w.rv - 2.7, d + 9)], 'thep_dia', 'y', 28)))
        cat.append(ong(np.concatenate([CONG[w.ten], [[0, 170, 60. * w.sg]]]), np.linspace(w.rv - 2.8, 10 if w is HUT else 9.4, 11), v, n=20))
        cat.append(nghi(ty(5, d + 8, CLX + 8, v, n=20)))
        cat.append(nghi(ty(11.4, CLX - 1, CLX + 40, v, n=24)))
    f = -math.radians(K['bugi']['nghieng_do'])
    bg = lambda o: o.quay(Mz(f)).doi(*C)
    cat += [bg(ty(5.1, 20, 60, v, n=24)), bg(ty(11, 48, 130, v, n=32))]
    cat += [lang(chu_nhat(-29, 28.5, -49, 49, 6), Y_DAY, 210, v, 'y'), lang(chu_nhat(-51.5, 28.5, -49, 49, 6), 190, 210, v, 'y'), lang(chu_nhat(-51, -37, -34, 34, 5), 140, 195, v, 'y')]
    cat += [ty(4.3, 140, 195, v, x, z, 12) for x, z in GU]
    k = tru(k, *cat)
    them = []
    for w in (HUT, XA):  # ống dẫn hướng đồng, vòng đệm lò xo
        o = gop(tien([(2.56, 44), (5, 44), (5, 61.5), (4.2, 63), (2.56, 63)], 'dong', 'y', 24, True), tien([(5.1, CLX - 1), (11, CLX - 1), (11, CLX), (5.1, CLX)], 'thep_dia', 'y', 32, True))
        them.append(o.quay(w.M).doi(*C))
    manh('nap_may', gop(k, *them), (0, MAT, 0))


def nap_chup():
    v = 'son_nap'
    k = lang(chu_nhat(-56, 33, -53.5, 53.5, 9), Y_CHIA, Y_CHIA + 5, v, 'y', 1.2, 2, vat_a=0)
    k = hop(k, lang(chu_nhat(-55, 32, -52.5, 52.5, 11, 6), Y_CHIA + 1, Y_DINH, v, 'y', 8, 4, vat_a=0))
    for i in range(5):
        z = -24 + 12 * i
        k = hop(k, lang(chu_nhat(-40, 17, z - 1.8, z + 1.8, 1.7), Y_DINH - 2, Y_DINH + 1.8, v, 'y', .8, 2, vat_a=0))
    vit = [(-48, 45), (-48, -45), (25, 45), (25, -45)]
    k = tru(k, lang(chu_nhat(-51.5, 28.5, -49, 49, 8, 5), Y_CHIA - 3, Y_DINH - 3.4, v, 'y', 6, 2, vat_a=0))
    for x, z in vit:
        k = hop(k, giao(ty(7, Y_CHIA, Y_CHIA + 26, v, x, z, 16, .8), lang(chu_nhat(-55, 32, -52.4, 52.4, 8), Y_CHIA, 240, v, 'y')))
    bl = [bu_long(5, 4, 'kem').doi(x, Y_DINH - 1.4, z) for x, z in [(0, 41), (0, -41), (-34, 41), (-34, -41)]]
    k = hop(k, *[ty(8.4, Y_DINH - 3.2, Y_DINH - 1.4, v, x, z, 22, .5) for x, z in [(0, 41), (0, -41), (-34, 41), (-34, -41)]])
    thong = gop(tien([(2.6, 0), (6, 0), (6, 3), (4.4, 4), (4.4, 11), (5.3, 12), (4.4, 15), (2.6, 15)], 'thep_dia', 'x', 14, True).doi(32, 222, 20))
    manh('nap_chup', gop(k, *bl, thong), (0, Y_CHIA, 0))


def gia_truc_cam():
    v = 'nhom_vo'
    P = np.array([(Y_DAY, -16.5), (Y_DAY, 16.5), (197, 16.5), (207, 25.5), (232, 25.5), (235, 22.5), (235, 11), (229, 7), (229, -7), (235, -11), (235, -22.5), (232, -25.5), (207, -25.5), (197, -16.5)])
    ds = []
    for a, b in ((15, 23), (-23, -15)):
        ds.append(lang(P, a, b, v, 'x', 1, 2))
    k = hop(lang(chu_nhat(-22, 22, -7, 7, 2), Y_DAY, 189.4, v, 'y', .6), *ds)
    k = tru(k, tx(8.06, -40, 40, 'nhom_tien', y=CAM[1], n=32), *[tx(5.05, -40, 40, 'nhom_tien', w.P[1], w.P[2], 24) for w in (HUT, XA)])
    manh('gia_truc_cam', k, (0, Y_DAY, 0))


def gu_dong():
    ds = []
    for x, z in GU:
        ds.append(ty(3.9, 48, 197.5, 'kem', x, z, 14, .6))
        ds.append(bu_long(6.4, 6, 'kem', 3.92).doi(x, Y_DAY + .02, z))
    manh('gu_dong', gop(*ds), (0, 120, 0))


def vo_may():
    v = 'nhom_vo'
    H = bao(VO, 48)
    # khoét chung hai nửa
    trong = [tx(51, -23.5, 23.5, v, n=48), lang(bao([(-20, -44, 17), (-20, -16, 17)], 36), -23.5, 23.5, v), ty(28.7, 38, 80, v, n=64)]
    trong += [ty(4.1, 46, 80, v, x, z, 12) for x, z in GU]
    # điểm bắt bu lông quanh chu vi (trừ miệng lắp xi-lanh)
    N = thu(H, -1.5)
    q = np.cumsum(np.r_[0, np.linalg.norm(np.diff(np.r_[N, N[:1]], axis=0), axis=1)])
    doan_tai = [((-88, 24, 10.5), (-50, 12, 17)), ((-72, -54, 10.5), (-34, -40, 17))]
    tai = [bao(d, 40) for d in doan_tai]

    def vuong(p):
        """Bu lông tại p có lún vào tai treo hoặc bu lông xả dầu không."""
        for a, b in doan_tai:
            a, b = np.array(a), np.array(b)
            k = np.clip(np.dot(p - a[:2], (b - a)[:2]) / np.dot((b - a)[:2], (b - a)[:2]), 0, 1)
            if np.linalg.norm(p - (a + (b - a) * k)[:2]) < (a + (b - a) * k)[2] + 7.5:
                return True
        return np.linalg.norm(p - np.array([-20, -70])) < 18
    diem = []
    for t in np.linspace(0, 1, 13, endpoint=False):
        for lech in (0, .012, -.012, .024, -.024, .036, -.036):  # dời dọc mép tới chỗ thoáng gần nhất
            s_ = (t + lech) % 1 * q[-1]
            i = min(np.searchsorted(q, s_), len(N) - 1)
            p = N[i - 1] + (N[i] - N[i - 1]) * (s_ - q[i - 1]) / max(q[i] - q[i - 1], 1e-9) if i else N[0]
            if p[0] < 44 and not vuong(p) and all(np.linalg.norm(p - d) > 17 for d in diem):
                diem.append(p)
                break
    print('KQ bu lông vỏ máy', len(diem))
    lo_tai = [(-88, 24), (-72, -54)]
    # khoang hộp số, khoang dầu: vỏ đúc chỉ dày 5-6 mm, chừa vành quanh khối khuỷu, ụ bu lông, tai treo, miệng lắp xi-lanh
    rong = lang(thu(H, 5.5), -27, 27, v)
    rong = tru(rong, tx(55, -40, 40, v, n=48), lang(chu_nhat(38, 120, -80, 80, 2), -40, 40, v), lang(bao([(-20, -44, 21), (-20, -16, 21)], 36), -40, 40, v),
               *[tx(11.5, -40, 40, v, a, b, 24) for a, b in lo_tai], *[tx(8.4, -40, 40, v, p[0], p[1], 14) for p in diem])
    for s, ten in ((1, 'vo_may_phai'), (-1, 'vo_may_trai')):
        def kx(P, a, b, vat=0., doan=1, vai=v):
            """Lăng trụ từ mặt ghép (a) ra ngoài (b), chỉ bo mép ngoài; lật cho nửa trái."""
            o = lang(P, a, b, vai, 'x', vat, doan, vat_a=0)
            return o if s > 0 else o.lat('x')
        tt = lambda o: o if s > 0 else o.lat('x')
        day = 34 if s > 0 else 38
        k = hop(kx(H, 0, day, 4, 3), kx(thu(H, -4), 0, 6, 1, 2))
        mieng = lang(chu_nhat(-55, 40, -44, 44, 12), 48, Y_NAP, v, 'y', 1, 2)
        k = hop(k, giao(mieng, lang(chu_nhat(20, 90, -60, 60, 1), *((0, 60) if s > 0 else (-60, 0)), v)))
        for p in diem:
            k = hop(k, tt(tx(6.6, 0, 22, v, p[0], p[1], 14, .8)) if s > 0 else tt(tx(6.6, 0, 26, v, p[0], p[1], 14, .8)))
        for t in tai:
            k = hop(k, kx(t, 0, 15, 1.5, 2))
        cat = list(trong) + [rong]
        them = []
        if s > 0:
            k = hop(k, tx(31, 20, 41, v, n=48, vat=1.5))
            for i in range(9):  # gân toả từ ổ bi
                g = TAU * i / 9 + .2
                e = np.array([math.cos(g), math.sin(g)])
                t = np.array([-e[1], e[0]])
                dai = 53 if e[0] > -.2 or e[1] < 0 else 60
                k = hop(k, giao(lang(np.array([e * 26 + t * 2.4, e * dai + t * 1.5, e * dai - t * 1.5, e * 26 - t * 2.4]), 30, 38.5, v, 'x', .8, 1, 0), lang(thu(H, 5), 0, 60, v)))
            k = hop(k, tx(10.5, 20, 40, v, -52, -34, 28, .8))
            cat += [tx(21, 23, 38.2, 'nhom_tien', n=48), tx(16.5, 20, 60, 'nhom_tien', n=40)]
            nap = gop(tx(9.4, 40, 42, 'nhua_den', -52, -34, 28, .4), lang(chu_nhat(-61, -43, -36.6, -31.4, 2.5), 41.5, 50, 'nhua_den', 'x', 1, 2, 0))
            them += [nap, bu_long(8, 6, 'kem').quay(Mx(-math.pi / 2)).doi(13, -20, -70.2)]
            them += [oc_x(5.2, 4.4, 'kem', 22, p[0], p[1]) for p in diem]
        else:
            hop_x = bao([(0, 0, 32), (58, 37, 7), (58, -37, 7)], 56)
            k = hop(k, kx(hop_x, 20, 51.2, 1, 2))
            cat += [tx(21, -38.2, -23, 'nhom_tien', n=48), tx(13.4, -60, -20, 'nhom_tien', n=36), lang(bao([(0, 0, 23.5), (80, 30, 3), (80, -30, 3)], 40), -52, -38.6, v)]
            cat += [lang(chu_nhat(-100, 51.8, -90, 90, 1), -60, -51.2, v)]
        for p in lo_tai:
            cat.append(tx(5, -40, 40, 'thep_dia', p[0], p[1], 24))
        k = tru(k, *cat)
        manh(ten, gop(k, *them), (0, 0, 0))
    # nắp khoang xích
    P = bao([(0, 0, 32), (44.5, 37, 7), (44.5, -37, 7)], 56)
    k = lang(P, -55.2, -51.2, v, 'x', 0, 1, vat_a=1.2)
    k = hop(k, tx(17, -57.4, -52, v, n=40, vat=.8))
    k = tru(k, tx(13, -70, -40, v, n=36))
    ph = tien([(10.3, -57), (13, -57), (13, -51.6), (10.3, -51.6)], 'nhua_den', 'x', 36, True)
    vv = [(44.5, 37), (44.5, -37), (6, 27.5), (6, -27.5), (-26.5, 0)]
    manh('nap_khoang_xich', gop(k, ph, *[oc_x(3.9, 1.6, 'kem', -55.2, a, b, 0, -1) for a, b in vv]), (-53, 0, 0))


# ================================================================== HÚT, XẢ, ĐÁNH LỬA
def cung(tam, rr, a0, a1, n=10):
    return [(0, tam[0] + rr * math.cos(a), tam[1] + rr * math.sin(a)) for a in np.linspace(a0, a1, n)]


def co_hut():
    v = 'nhom_xl'
    tam = [(0, 170, 54.2), (0, 170, 62)] + cung((142, 70), 28, 0, math.pi / 2, 9) + [(0, 134, 98), (0, 126, 98)]
    k = hop(ong(tam, 12.8, v, n=22), oval(170, 54.2, 59.5, v))
    # họng ga dọc trục Y ở z = 98
    hong = tien([(17.5, 130), (18.5, 129), (18.5, 124), (15.5, 122.5), (15.5, 96), (18.5, 94.5), (18.5, 90), (16.5, 88.5), (16.5, 82), (18.2, 79.5), (18.2, 77.5), (17.4, 76.5)], v, 'y', 32).doi(z=98)
    truc = tx(6.4, -21, 21, v, 110, 98, 24, .8)
    phun = tru_tron(7, 0, 19, v, 'y', 24, .8).quay(Mx(math.radians(62))).doi(0, 138, 104)
    k = hop(k, hong, truc, phun)
    ruot = [(0, 170, 40)] + tam[1:]
    k = tru(k, ong(ruot + [(0, 110, 98), (0, 90, 98)], 10, v, n=16), tien([(10, 92), (11, 84), (14, 78), (17, 74)], v, 'y', 32).doi(z=98))
    them = [bu_long(4.6, 3.6, 'kem').quay(Mx(math.pi / 2)).doi(x, 170, 59.5) for x in (20, -20)]
    # cánh bướm mở gần hết, trục, cần kéo ga
    buom = tien([(9.6, -.6), (9.6, .6)], 'dong', 'y', 32).quay(Mx(math.radians(68))).doi(0, 110, 98)
    them += [buom, tx(2.6, -29, 29, 'thep_sang', 110, 98, 14, .4)]
    g = np.radians(np.linspace(-120, 70, 22))
    quat = np.array([(110 + 13.5 * math.cos(a), 98 + 13.5 * math.sin(a)) for a in g] + [(112, 98 + 4), (106, 98 + 3)])
    them += [lang(quat, 23.5, 27, 'thep_dia', 'x', .5), oc_x(4.4, 2.6, 'kem', 27, 110, 98)]
    voi = gop(tru_tron(5.2, 19, 36, 'nhua_den', 'y', 20, .8), tru_tron(3.2, 36, 41, 'thep_dia', 'y', 16, .5), lang(chu_nhat(-4, 4, 2, 12, 1.5), 24, 32, 'nhua_den', 'y', .8)).quay(Mx(math.radians(62))).doi(0, 138, 104)
    manh('co_hut', gop(k, *them, voi), (0, 170, 54))


def ong_xa():
    tam = [(0, 170, -54.2), (0, 170, -60), (0, 170, -66)] + cung((134, -66), 36, 0, -math.pi / 2, 10)[1:]
    tam += [(0, y, -102 - 6 * ((134 - y) / 150) ** 2) for y in np.linspace(126, -16, 7)]
    tam = np.array(tam, float)
    o = ong(tam, 13, 'thep_nhiet', 11.3, n=26)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(tam, axis=0), axis=1))]
    # màu ram của thép theo nhiệt: gần nắp máy xám nâu → xanh → tím → đồng → vàng rơm → thép sáng
    moc = np.array([0, 26, 48, 72, 96, 124, 160, 240])
    mau = np.array([(.50, .47, .46), (.47, .50, .58), (.45, .48, .62), (.55, .46, .54), (.66, .52, .45), (.75, .66, .53), (.74, .71, .66), (.72, .73, .74)]) ** 2.0
    gan = np.argmin(((o.V[:, None, :] - tam[None]) ** 2).sum(-1), 1)
    m = np.stack([np.interp(s[gan], moc, mau[:, c]) for c in range(3)], 1)
    bich = tru(oval(170, -59, -54.2, 'thep_dia'), tru_tron(11.3, -70, -40, 'thep_dia', 'z', 36, 0, (0, 170, 0)))
    khoi = [o, bich] + [bu_long(4.6, 4, 'dong').quay(Mx(-math.pi / 2)).doi(x, 170, -59) for x in (20, -20)]
    k = gop(*khoi)
    manh('ong_xa', k, (0, 170, -54), mau_dinh=np.concatenate([m, np.ones((len(k.V) - len(m), 3))]))


def bugi():
    f = -math.radians(K['bugi']['nghieng_do'])
    lo = 31.
    p = lambda ds: [(a, b - lo) for a, b in ds]
    ren = [(4.2, 30.6)]
    for i in range(8):
        ren += [(4.35, 31.3 + i * 2), (5, 32.3 + i * 2)]
    ren += [(4.4, 47.4), (7.4, 47.5), (7.4, 49)]
    than = tien(p(ren), 'kem', 'y', 16)
    luc = bu_long(8.8, 8, 'kem', 0, False).doi(y=49 - lo)
    co = tien(p([(6.8, 57), (6.8, 59.6), (5.6, 60.6)]), 'kem', 'y', 28)
    su = tien(p([(5.3, 60.4), (5.3, 63), (4.7, 64)] + [(q, h) for i in range(4) for q, h in ((4.6, 65.9 + i * 4), (5.3, 66.9 + i * 4), (5.3, 67.7 + i * 4))] + [(4.3, 84), (4, 90), (3.4, 91)]), 'su', 'y', 22)
    mu = tien(p([(2.6, 91), (2.6, 92.4), (1.7, 93), (1.7, 95), (2.7, 96), (2.7, 99), (2, 100)]), 'dong', 'y', 20)
    su_duoi = tien(p([(1.2, 28.8), (2.4, 29.2), (3, 30.6)]), 'su', 'y', 16)
    cuc = tien(p([(.9, 27.7), (.9, 28.9)]), 'thep_den', 'y', 12)
    mass = ong(np.array([(-4.4, 30.7 - lo, 0), (-4.5, 28 - lo, 0), (-4.1, 26.9 - lo, 0), (-2.6, 26.5 - lo, 0), (.6, 26.5 - lo, 0)]), .55, 'thep_den', n=6)
    d = Mz(f) @ np.array([0, 1., 0])
    manh('bugi', gop(than, luc, co, su, mu, su_duoi, cuc, mass), C + d * lo, Mz(f), ('tru', 'y'), True)


# ================================================================== kiểm va chạm theo góc trục khuỷu
def tu_the(ten, u):
    """Ma trận (R, t) thêm vào tư thế nghỉ của mảnh ở góc u (khung vật, quay quanh gốc mảnh)."""
    a = math.radians(u)
    beta = math.asin(r * math.sin(a) / Lt)
    yp = r * math.cos(a) + Lt * math.cos(beta) - r - Lt
    quay = {'truc_khuyu': -a, 'banh_da': -a, 'banh_rang_so_cap': -a, 'dia_xich_truc_khuyu': -a, 'truc_cam': -a / 2, 'dia_xich_cam': -a / 2, 'thanh_truyen': beta}
    dich = np.zeros(3)
    M = Mx(quay[ten]) if ten in quay else np.eye(3)
    if ten == 'thanh_truyen':
        dich = np.array([0, r * math.cos(a) - r, -r * math.sin(a)])
    elif ten in ('pit_tong', 'xec_mang', 'chot_pit_tong'):
        dich = np.array([0, yp, 0])
    for w in (HUT, XA):
        if ten == 'xu_pap_' + w.ten:
            dich = -w.d * w.nang(u)
        elif ten == 'co_mo_' + w.ten:
            M = Mx(w.goc(w.nang(u)))
    return M, dich


CAP = [('pit_tong', 'xu_pap_hut'), ('pit_tong', 'xu_pap_xa'), ('pit_tong', 'nap_may'), ('pit_tong', 'bugi'), ('xu_pap_hut', 'xu_pap_xa'), ('xu_pap_hut', 'bugi'), ('xu_pap_xa', 'bugi'),
       ('thanh_truyen', 'xi_lanh'), ('thanh_truyen', 'pit_tong'), ('thanh_truyen', 'vo_may_phai'), ('thanh_truyen', 'vo_may_trai'), ('truc_khuyu', 'pit_tong'), ('truc_khuyu', 'xi_lanh'),
       ('truc_khuyu', 'vo_may_phai'), ('truc_khuyu', 'vo_may_trai'), ('truc_khuyu', 'nap_khoang_xich'), ('banh_da', 'nap_khoang_xich'), ('banh_rang_so_cap', 'vo_may_phai'), ('truc_cam', 'nap_may'),
       ('truc_cam', 'lo_xo_hut'), ('truc_cam', 'lo_xo_xa'), ('truc_cam', 'xu_pap_hut'), ('truc_cam', 'xu_pap_xa'), ('truc_cam', 'gu_dong'), ('co_mo_hut', 'co_mo_xa'), ('co_mo_hut', 'nap_chup'), ('co_mo_xa', 'nap_chup'),
       ('co_mo_hut', 'gia_truc_cam'), ('co_mo_xa', 'gia_truc_cam'), ('co_mo_hut', 'gu_dong'), ('co_mo_xa', 'gu_dong'), ('dia_xich_cam', 'nap_may'), ('dia_xich_cam', 'nap_chup'), ('xich_cam', 'nap_may'), ('xich_cam', 'nap_chup'),
       ('xich_cam', 'xi_lanh'), ('xich_cam', 'vo_may_trai'), ('xich_cam', 'nap_khoang_xich'), ('gia_truc_cam', 'nap_chup'), ('gia_truc_cam', 'gu_dong'), ('gia_truc_cam', 'xu_pap_hut'), ('gia_truc_cam', 'lo_xo_hut'), ('bugi', 'nap_chup'),
       ('gu_dong', 'nap_chup'), ('gu_dong', 'co_mo_hut'), ('co_hut', 'xi_lanh'), ('co_hut', 'vo_may_phai'), ('ong_xa', 'vo_may_phai'), ('ong_xa', 'vo_may_trai'), ('lo_xo_hut', 'gu_dong'), ('lo_xo_xa', 'gu_dong'), ('xu_pap_hut', 'gu_dong'),
       ('truc_co_mo', 'nap_chup'), ('truc_co_mo', 'xu_pap_hut'), ('truc_co_mo', 'xu_pap_xa'), ('truc_khuyu', 'gu_dong'), ('truc_khuyu', 'thanh_truyen'), ('truc_khuyu', 'chot_pit_tong')]


def kiem_va_cham(buoc=20):
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    loi, dong = {}, {'truc_khuyu', 'banh_da', 'banh_rang_so_cap', 'dia_xich_truc_khuyu', 'truc_cam', 'dia_xich_cam', 'thanh_truyen', 'pit_tong', 'xec_mang', 'chot_pit_tong', 'xu_pap_hut', 'xu_pap_xa', 'co_mo_hut', 'co_mo_xa'}
    kho, tg = {}, {}

    def cay(ten, u):
        if ten not in dong:
            u = 0
        if (ten, u) not in kho:
            k, tam, M, _, _ = MANH[ten]
            Mq, d = tu_the(ten, u)
            V = (k.V @ M.T) @ Mq.T + tam + d
            if ten not in tg:  # đa giác lõm: chia tam giác bằng Blender, không chia kiểu quạt
                me = bpy.data.meshes.new('kiem')
                me.from_pydata(k.V.tolist(), [], k.F)
                me.calc_loop_triangles()
                tg[ten] = [tuple(t.vertices) for t in me.loop_triangles]
            kho[(ten, u)] = BVHTree.FromPolygons([Vector(p) for p in V], tg[ten])
        return kho[(ten, u)]
    for u in range(0, 720, buoc):
        for a, b in CAP:
            if u and a not in dong and b not in dong:
                continue
            n = cay(a, u).overlap(cay(b, u))
            if n:
                loi.setdefault(f'{a} × {b}', []).append((u, len(n)))
    for k, ds in loi.items():
        print('KIEM VA CHAM', k, ds[:6], '…' if len(ds) > 6 else '')
    print('KIEM', len(CAP), 'cặp ×', 720 // buoc, 'góc:', 'không cặp nào xuyên nhau' if not loi else f'{len(loi)} cặp xuyên nhau')
    return loi


# ================================================================== ánh sáng hốc (AO) nướng riêng từng mảnh
def nuong_ao(obs, co=2048, mau=24):
    """Mỗi mảnh tự che bóng chính nó (đúng cả khi lắp lẫn khi tách rời). UV thứ hai, một tấm chung."""
    sc = bpy.context.scene
    ds = [o for o in obs if o.name != 'xich_cam']
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in ds:
        lay = o.data.uv_layers.new(name='AO')
        o.data.uv_layers.active = lay
        o.select_set(True)
    bpy.context.view_layer.objects.active = ds[0]
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0, area_weight=0)
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=.0012)
    bpy.ops.object.mode_set(mode='OBJECT')
    anh = bpy.data.images.new('ao', co, co, alpha=False)
    anh.colorspace_settings.name = 'Non-Color'
    nut = []
    for m in {s.material for o in ds for s in o.material_slots}:
        t = m.node_tree.nodes.new('ShaderNodeTexImage')
        t.image = anh
        uv = m.node_tree.nodes.new('ShaderNodeUVMap')
        uv.uv_map = 'AO'
        m.node_tree.links.new(uv.outputs[0], t.inputs[0])
        m.node_tree.nodes.active = t
        t.select = True
        nut.append((m, t))
    goc = {o: o.matrix_world.copy() for o in obs}
    for i, o in enumerate(obs):
        o.location.x += 40 * (i + 1)
    sc.render.engine = 'CYCLES'
    sc.cycles.samples, sc.cycles.device = mau, 'CPU'
    sc.world = sc.world or bpy.data.worlds.new('W')
    sc.world.light_settings.distance = .28
    sc.render.bake.margin = 5
    bpy.ops.object.bake(type='AO', uv_layer='AO')
    for o, M in goc.items():
        o.matrix_world = M
    px = np.empty(co * co * 4, np.float32)
    anh.pixels.foreach_get(px)
    px = px.reshape(co, co, 4)
    g = px[..., 0]
    g = (g[0::2, 0::2] + g[1::2, 0::2] + g[0::2, 1::2] + g[1::2, 1::2]) / 4  # 2048 → 1024: khử nhiễu mẫu
    nho = bpy.data.images.new('ao_1024', co // 2, co // 2, alpha=False)
    nho.colorspace_settings.name = 'Non-Color'
    q = np.ones((co // 2, co // 2, 4), np.float32)
    q[..., :3] = g[..., None]
    nho.pixels.foreach_set(q.ravel())
    nho.filepath_raw, nho.file_format = str(RA / 'ao_1024.png'), 'PNG'
    nho.save()
    # ngõ ra riêng của glTF cho bản đồ che sáng
    nhom = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    nhom.interface.new_socket('Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    for m, t in nut:
        t.image = nho
        gn = m.node_tree.nodes.new('ShaderNodeGroup')
        gn.node_tree = nhom
        m.node_tree.links.new(t.outputs[0], gn.inputs[0])
    for o in ds:
        o.data.uv_layers.active_index = 0
    print('KQ AO', round(float(g.mean()), 3))


# ================================================================== chạy
for f in (truc_khuyu, thanh_truyen, pit_tong, lambda: o_bi('o_bi_phai', 24), lambda: o_bi('o_bi_trai', -38), banh_da, banh_rang, phoi_khi, xi_lanh, nap_may, nap_chup, gia_truc_cam, gu_dong, vo_may, co_hut, ong_xa, bugi):
    f()
print('KQ hình', len(MANH), 'mảnh ·', sum(len(f) - 2 for k in MANH.values() for f in k[0].F), 'tam giác')
khai = {m['id'] for m in VAT['manh']}
assert khai == set(MANH), (khai - set(MANH), set(MANH) - khai)
if '--chi-kiem' in THAM:  # chạy riêng, song song với bước xuất
    sys.exit(1 if kiem_va_cham(10) else 0)
for m in list(bpy.data.materials):
    bpy.data.materials.remove(m)
obs = [tao_doi_tuong(t, k, tam, M, TI_LE, uv, **kw) for t, (k, tam, M, uv, kw) in MANH.items()]
if '--khong-ao' not in THAM:
    nuong_ao(obs)
bpy.ops.wm.save_as_mainfile(filepath=str(RA / 'dong_co_xe_may.blend'))
bpy.ops.export_scene.gltf(filepath=str(RA / 'tho.glb'), export_format='GLB', export_yup=True, export_apply=True, export_extras=False, export_animations=False,
                          export_vertex_color='ACTIVE', export_image_format='AUTO', export_tangents=False)
do = va_glb(RA / 'tho.glb')
(RA / 'do.json').write_text(json.dumps(do, ensure_ascii=False, indent=1), encoding='utf-8')
print('KQ GLB', {k: v for k, v in do.items() if k != 'theo_manh'})
print('KQ theo mảnh', do['theo_manh'])
