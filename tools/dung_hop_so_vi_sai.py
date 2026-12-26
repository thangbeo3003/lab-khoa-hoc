"""Dựng hệ thống truyền lực ô tô cầu sau (li hợp, hộp số 5 số tiến 1 số lùi, các đăng, cầu sau có vi sai) cho Lab khám phá 3D (26/12/2026).

Chạy từ app/:  bash tools/chay_blender.sh tools/dung_hop_so_vi_sai.py [--khong-ao | --chi-kiem]
Số răng, khoảng cách trục, vị trí dọc trục đọc từ assets/models/kham_pha/hop_so_vi_sai/vat.json (thong_so), cùng tệp mà web đọc.
Ra SSD blender_kham_pha/hop_so_vi_sai/: tho.glb, hop_so_vi_sai.blend, do.json; rồi tự nén vào app.

Khung vật (mm): X dọc trục (−X về phía động cơ, đầu xe), Y lên, Z sang bên trái xe. Gốc ở tâm trục sơ cấp, mặt trước vỏ li hợp ở x = −66.
Tư thế trong GLB: mọi góc 0°, ba ống trượt ở giữa (số 0). Bánh răng đặt đúng pha ăn khớp ở tư thế này.
"""
import json
import math
import subprocess
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kham_pha_banh_rang import banh_con, banh_tru, pha_an_khop, then_hoa, vanh_rang  # noqa: E402
from kham_pha_khoi import (GOC, TAU, L, Mx, My, Mz, bao, bu_long, chu_nhat, giao, gop, ho, hop, lang, ong, tao_doi_tuong, thu, tien, tru, tru_tron, va_glb)  # noqa: E402

_tien, _tru_tron, _bao = tien, tru_tron, bao
tho = lambda n: n if n < 22 else max(20, round(n * .7 / 2) * 2)     # thưa mặt tròn cho vừa trần tam giác


def tien(prof, vai, truc='y', n=48, *a, **k):
    return _tien(prof, vai, truc, tho(n), *a, **k)


def tru_tron(rr, a, b, vai, truc='y', n=32, *c, **k):
    return _tru_tron(rr, a, b, vai, truc, tho(n), *c, **k)


def bao(ds, n=40):
    return _bao(ds, tho(n))


THAM = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RA = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_kham_pha/hop_so_vi_sai')
RA.mkdir(parents=True, exist_ok=True)
NHA = GOC / 'assets/models/kham_pha/hop_so_vi_sai'
VAT = json.loads((NHA / 'vat.json').read_text(encoding='utf-8'))
K = VAT['thong_so']
R_, XB = K['rang'], K['x']
bpy.ops.wm.read_factory_settings(use_empty=True)

A = K['khoang_cach_truc']
M_ = K['mo_dun']
NG = K['nghieng_do']
TG = np.array([0, -A, 0.])                     # tâm trục trung gian
z_l, z_t, z_c = R_['so_lui']                   # lùi · trung gian lùi · trên trục trung gian
d1, d2 = M_ * (z_l + z_t) / 2, M_ * (z_c + z_t) / 2
yl = (d2 * d2 - d1 * d1 - A * A) / (2 * A)
LT = np.array([0, yl, math.sqrt(d1 * d1 - yl * yl)])   # tâm bánh răng trung gian số lùi
CAU = np.array(K['tam_cau'], float)
Z1, Z2 = R_['truyen_luc_chinh']
ZB, ZV = R_['vi_sai']['ban_truc'], R_['vi_sai']['ve_tinh']
SAU, TRUOC = 1, -1
HT = K['hanh_trinh_ong_truot']
BO = {'34': XB['dong_toc_34'], '12': XB['dong_toc_12'], '5r': XB['dong_toc_5r']}
Z_THANH = {'12': -K['can_so']['khe'], '34': 0., '5r': K['can_so']['khe']}
Y_THANH = 60.

MANH = {}


def manh(ten, khoi, tam=(0, 0, 0), uv='hop', **kw):
    tam = np.asarray(tam, float)
    khoi = L(khoi.V - tam, khoi.F, khoi.vl)
    if ho(khoi):
        print('CANH BAO', ten, 'hở', ho(khoi), 'cạnh')
    MANH[ten] = (khoi, tam, np.eye(3), uv, kw)


def tx(rr, a, b, vai='nhom_vo', y=0, z=0, n=40, vat=0.):
    return tru_tron(rr, a, b, vai, 'x', n, vat, (0, y, z))


def tz(rr, a, b, vai='cau_son', x=0, y=0, n=40, vat=0.):
    return tru_tron(rr, a, b, vai, 'z', n, vat, (x, y, 0))


def oc_x(rr, cao, x, y, z, huong=1, vai='kem'):
    return bu_long(rr, cao, vai, 0, False).quay(Mz(-math.pi / 2 * huong)).doi(x, y, z)


def vanh_x(p, vai, n=40):
    return tien(p, vai, 'x', n, True)


def cung(rr, a0, a1, n=14):
    return [(rr * math.cos(a), rr * math.sin(a)) for a in np.linspace(a0, a1, n)]


# ================================================================== LI HỢP
def li_hop():
    k = vanh_x([(8, -62), (86, -62), (88, -60), (88, -44.6), (87.4, -44), (50, -44), (48, -50), (26, -50), (25, -53), (8, -53)], 'gang', 64)
    rang = vanh_rang(50, 3.75, -61, -52, 87, vai_mat='thep_dia')
    k = gop(k, rang, *[oc_x(4.6, 3.4, -53, 17 * math.cos(g), 17 * math.sin(g), vai='thep_den') for g in np.arange(6) * TAU / 6])
    manh('banh_da', k, (-53, 0, 0), ('tru', 'x'))

    # đĩa ma sát: hai mặt bố có rãnh thoát bụi, đĩa thép mỏng, moay ơ then hoa, sáu lò xo giảm giật
    kh = []
    ranh = [lang(np.array([(50, -1), (84, -1), (84, 1), (50, 1)]) @ np.array([[math.cos(g), math.sin(g)], [-math.sin(g), math.cos(g)]]), -45, -42.9, 'bo_ma_sat') for g in np.arange(10) * TAU / 10]
    bo = vanh_x([(53, -43.8), (80, -43.8), (80, -40.6), (53, -40.6)], 'bo_ma_sat', 60)
    bo = tru(bo, *ranh)
    kh += [bo, L(bo.V * [-1, 1, 1] + [-80, 0, 0], [f[::-1] for f in bo.F], bo.vl)]
    kh.append(vanh_x([(18, -40.7), (78, -40.7), (78, -39.3), (18, -39.3)], 'thep_dia', 60))
    kh.append(vanh_x([(17, -44), (36, -43.4), (37, -42.4), (37, -37.6), (36, -36.6), (17, -36)], 'thep_ren', 40))
    kh.append(gop(vanh_x([(12.6, -48), (18, -48), (18, -31), (12.6, -31)], 'thep_dia', 30), then_hoa(16, 12.9, 11.4, -47.8, -31.2, 13.6, True, TAU / 32)))
    for i in range(6):
        g = TAU * i / 6
        c, s = math.cos(g), math.sin(g)
        t = np.linspace(-9, 9, 21)
        q = t / 18 * TAU * 4
        p = np.stack([-40 + 3.4 * np.cos(q), 28 * c - t * s + 3.4 * np.sin(q) * c, 28 * s + t * c + 3.4 * np.sin(q) * s], 1)
        kh.append(ong(p, 1.0, 'thep_lo_xo', n=5))
    manh('dia_ma_sat', gop(*kh), (-40, 0, 0), ('tru', 'x'))

    k = vanh_x([(50, -35.9), (82, -35.9), (82.5, -35.2), (82.5, -28), (80, -26.5), (66, -26.5), (65, -24.2), (61, -24.2), (60, -26.5), (50, -26.5)], 'gang', 60)
    manh('dia_ep', k, (-31, 0, 0), ('tru', 'x'))

    vo = vanh_x([(83.6, -43.9), (92, -43.9), (92, -41.4), (87, -41.4), (86.2, -40.4), (86.2, -14.5), (84.4, -12.4), (52, -11.4), (52, -13.6), (82.6, -14.8), (83.6, -16)], 'thep_dia', 60)
    cua = [lang(np.array(cung(100, g - .2, g + .2, 5) + cung(80, g + .2, g - .2, 5)), -36, -20, 'thep_dia') for g in np.arange(6) * TAU / 6 + TAU / 12]
    vo = tru(vo, *cua)
    # lò xo màng: vành ngoài tì lên đĩa ép, 16 nan chụm về ổ bi tì
    nan = []
    for i in range(16):
        g = TAU * i / 16
        w = np.array(cung(62, g - .15, g + .15, 5) + cung(19, g + .12, g - .12, 4))
        o = lang(w, -1, 1, 'thep_lo_xo')
        rr = np.hypot(o.V[:, 1], o.V[:, 2])
        o.V[:, 0] += np.interp(rr, [19, 44, 62], [-14.4, -17.4, -19])
        nan.append(o)
    mang = vanh_x([(60, -20), (76, -22.4), (76, -20.4), (60, -18)], 'thep_lo_xo', 60)
    oc = [oc_x(4.4, 3.4, -41.4, 89.2 * math.cos(g), 89.2 * math.sin(g), vai='kem') for g in np.arange(6) * TAU / 6]
    dinh = [tx(2.6, -19, -11, 'thep_sang', 55 * math.cos(g), 55 * math.sin(g), 10) for g in (np.arange(8) + .5) * TAU / 8]
    manh('nap_li_hop', gop(vo, mang, *nan, *oc, *dinh), (-28, 0, 0), ('tru', 'x'))

    k = gop(vanh_x([(13.6, -4), (17, -4), (17, 8), (13.6, 8)], 'thep_dia', 32), vanh_x([(15.5, -10.4), (23, -10.4), (24, -9), (24, -3), (17.5, -3), (15.5, -5)], 'thep_sang', 36),
            vanh_x([(17, -2.4), (26, -2.4), (27, -1.4), (27, 5), (25, 5), (25, 0), (17, 0)], 'thep_ren', 36))
    tai = [lang(chu_nhat(24, 34, -5, 5, 1.5), -1.8, 3, 'thep_ren', 'x', .6).quay(Mx(g)) for g in (0, math.pi)]
    manh('o_bi_ti', gop(k, *tai), (0, 0, 0), ('tru', 'x'))


# ================================================================== VỎ HỘP SỐ
def hinh_vo(d=0.):
    """Đường bao vỏ (y, z) nhìn dọc trục; d: dời vào trong."""
    P = bao([(0, 0, 62), (-A, 0, 57), (LT[1], LT[2], 36), (70, 28, 8), (70, -28, 8)], 48)
    return thu(P, d) if d else P


def vo():
    v = 'nhom_vo'
    # vỏ bao li hợp: chuông tròn phía trước, thu về mặt lắp hộp số
    p = [(104, -66), (116, -66), (116, -58), (111, -57), (110, -20), (96, 12), (86, 24), (60, 30), (30, 30), (30, 24), (58, 24), (81, 17.6), (90.6, 8), (104, -22)]
    k = vanh_x(p, v, 64)
    H = hinh_vo()
    tam_ = lang(H, 24, 35.8, v, 'x', 1.2, 1)
    tam_ = giao(tam_, tx(140, 20, 40, v, n=20))
    tam_ = tru(tam_, lang(hinh_vo(9), 20, 30, v))
    k = hop(k, tam_)
    gan = []
    for i in range(10):
        g = TAU * i / 10 + .31
        e, t = np.array([math.cos(g), math.sin(g)]), np.array([-math.sin(g), math.cos(g)])
        gan.append(lang(np.array([e * 84 + t * 2.4, e * 114 + t * 2, e * 114 - t * 2, e * 84 - t * 2.4]), -58, 8, v))
    gan = [giao(g, vanh_x([(100, -58), (114.4, -58), (114.4, -20), (100, 12), (88, 12)], v, 48)) for g in gan]
    k = hop(k, *gan, tx(20, 26, 35.8, v))
    ong_dan = vanh_x([(11.8, 2), (13.3, 2), (13.3, 30), (17, 34), (17, 35.6), (11.8, 35.6)], 'thep_sang', 32)
    k = tru(k, tx(14.4, 0, 40, v))
    tai = [tru_tron(8, -66, -57, v, 'x', 20, .8, (0, 113 * math.cos(g), 113 * math.sin(g))) for g in np.arange(6) * TAU / 6 + .52]
    k = hop(k, *tai)
    k = tru(k, *[tx(4, -70, -50, v, 113 * math.cos(g), 113 * math.sin(g), 14) for g in np.arange(6) * TAU / 6 + .52], tx(104, -90, -56, v, n=64))
    manh('vo_li_hop', gop(k, ong_dan), (-15, 0, 0))

    # vỏ hộp số
    x0, x1 = 36., 306.
    k = lang(H, x0, x1, v, 'x', 1.2, 1)
    k = hop(k, lang(hinh_vo(-5), x0, x0 + 8, v, 'x', 1, 1), lang(hinh_vo(-5), x1 - 8, x1, v, 'x', 1, 1))
    for x in (100, 172, 244):   # gân vòng
        k = hop(k, lang(hinh_vo(-2.6), x - 2, x + 2, v, 'x', .8, 1))
    trong = lang(hinh_vo(6), 50, 298, v, 'x', 3, 2)
    # mở miệng trên ngay cùng lúc: khoang kín hoàn toàn sẽ bị bộ lưới coi là khối đặc bên trong
    k = tru(k, hop(trong, lang(np.array([(60, -26.5), (200, -26.5), (200, 26.5), (60, 26.5)]), 62, 276, v)))
    for z in (-14, 0, 14):
        k = hop(k, tx(7.4, 40, 60, v, Y_THANH, z, 20), tx(7.4, 278, 304, v, Y_THANH, z, 20))
    for yy, rr in ((0, 36), (-A, 30)):   # ụ ổ bi
        k = hop(k, giao(tx(rr, 45, 57, v, yy, n=48), lang(H, 0, 400, v)), giao(tx(rr, 294.4, 302, v, yy, n=48), lang(H, 0, 400, v)))
    # tai đỡ trục bánh răng trung gian số lùi, đúc liền thành bên trái
    u = LT[1:] / np.linalg.norm(LT[1:])
    xa = LT[1:] + np.array([.12, 1.]) * 30
    tai = giao(lang(bao([(LT[1], LT[2], 11), (xa[0], xa[1], 9)], 30), 240.4, 248, v, 'x', .6), lang(hinh_vo(2), 200, 300, v))
    k = hop(k, tai)
    k = tru(k, tx(7.15, 238, 252, v, LT[1], LT[2], 24))
    cat = [gop(tien([(17, 20), (17, 41.6), (32.1, 41.6), (32.1, 80)], v, 'x', 48), tx(26.1, 41.3, 79, v, -A, n=40)), gop(tx(32.1, 280, 320, v, n=48), tx(26.1, 279, 321, v, -A, n=40))]
    cat += [tx(4.75, 20, 320, v, Y_THANH, z, 18) for z in (-14, 0, 14)]
    cat.append(lang(np.array([(78, -90), (200, -90), (200, 90), (78, 90)]), 0, 400, v))
    k = tru(k, *cat)
    them = [oc_x(5, 4, x1 - 8, *p, -1) for p in vong_oc()]
    xa_dau = bu_long(8, 5, 'kem').quay(Mx(math.pi)).doi(180, -A - 56.6, 0)
    manh('vo_hop_so', gop(k, *them, xa_dau), (172, 0, 0))

    # nắp trên: hộp nông, cổ đỡ cần số
    k = lang(chu_nhat(37, 305, -39, 39, 6), 78.2, 84.5, v, 'y', 1, 1)
    k = hop(k, lang(chu_nhat(42, 300, -34, 34, 8), 80, 95, v, 'y', 5, 3))
    kx = K['can_so']['truc_xoay']
    k = hop(k, tien([(26, 90), (24, 97), (17.5, 103), (16.5, 119), (15, 120.4)], v, 'y', 36).doi(x=kx[0]))
    k = tru(k, lang(chu_nhat(48, 294, -27, 27, 5), 70, 90, v, 'y', 3, 2), tien([(22, 86), (20, 95), (11, 102.5), (9, 106), (9, 114), (14, 125)], v, 'y', 36).doi(x=kx[0]))
    gan = [lang(chu_nhat(x - 1.8, x + 1.8, -28, 28, 1), 93, 97, v, 'y', .8) for x in (70, 105, 140, 215, 250, 280)]
    oc = [bu_long(4.6, 3.6, 'kem', 0, False).doi(x, 84.5, z) for x in (48, 110, 235, 296) for z in (-36, 36)]
    manh('nap_hop_so', gop(hop(k, *gan), *oc), (172, 80, 0))

    # đuôi hộp số
    k = lang(hinh_vo(-5), x1 + .2, x1 + 9, v, 'x', 1.2, 1, 0)
    k = tru(k, lang(np.array([(78, -90), (200, -90), (200, 90), (78, 90)]), 0, 400, v))
    k = hop(k, tien([(44, 310), (40, 322), (28, 346), (25, 350), (25, 362)], v, 'x', 44))
    k = hop(k, *[giao(lang(np.array([(0, -2), (54, -2), (54, 2), (0, 2)]), 312, 352, v).quay(Mx(g)), tien([(54, 312), (25, 352)], v, 'x', 32)) for g in np.arange(6) * TAU / 6])
    k = tru(k, tx(32.1, 300, 312.4, v, n=48), tx(26.1, 300, 312.4, v, -A, n=40), tien([(28, 312), (24, 332), (18, 352), (18, 356), (15, 356), (15, 370)], v, 'x', 36), *[tx(5, 300, 313, v, Y_THANH, z, 16) for z in (-14, 0, 14)])
    phot = vanh_x([(14.6, 356.4), (18, 356.4), (18, 362.6), (14.6, 362.6)], 'nhua_den', 36)
    manh('duoi_hop_so', gop(k, phot, *[oc_x(5, 4, x1 + 9, *p) for p in vong_oc()]), (330, 0, 0))


def vong_oc():
    """Vị trí (y, z) các bu lông vành lắp, rải đều quanh đường bao, chừa phần nắp trên."""
    N = hinh_vo(1.5)
    q = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[N, N[:1]], axis=0), axis=1))]
    out = []
    for t in np.linspace(0, 1, 11, endpoint=False) + .03:
        s_ = t % 1 * q[-1]
        i = int(np.searchsorted(q, s_))
        a, b = N[i - 1], N[i % len(N)]
        p = a + (b - a) * (s_ - q[i - 1]) / max(q[i] - q[i - 1], 1e-9)
        if p[0] < 68:
            out.append(tuple(p))
    return out


# ================================================================== TRỤC VÀ BÁNH RĂNG
PHA_TG = {'vao': 0., 'so_3': .05, 'so_2': .1, 'so_1': .15, 'so_lui': 0., 'so_5': .07}


def vau(x0, x1, con, co=24.5):
    """Vành răng vấu để ống trượt khoá, và mặt côn cho vành đồng tốc. x0→x1: chiều từ bánh răng ra phía ống trượt."""
    a, b = sorted((x0, x1))
    s = 1 if x1 > x0 else -1
    a, b = (a + .3, b) if s > 0 else (a, b - .3)     # hở mặt đầu bánh răng đối diện
    return [then_hoa(30, 28, 30.6, a, b, 21, vai='thep_dia'), vanh_x([(con, x0 - s * 3), (co, x0 - s * 3), (co, x0 + s * .3), (24.5, x0 + s * .3), (24.5, x1 - s * .5), (23.4, x1), (21.6, x1 + s * 4.4), (con, x1 + s * 4.4)], 'thep_sang', 36)]


def truc_rang():
    # trục sơ cấp: then hoa trong đĩa ma sát, cổ ổ bi, bánh răng liền trục
    x0, x1 = XB['vao']
    zv, zg = R_['vao']
    truc = tien([(6.8, -59), (7.4, -58), (7.4, -50), (10.6, -49), (10.6, 28), (11.2, 29), (11.2, 38), (14.9, 39.4), (14.9, 57), (18, 58), (22, 60.2), (22, 77.8), (22, 81), (9.6, 81), (9.6, 64), (0, 62)], 'thep_sang', 'x', 40)
    then = then_hoa(16, 10.2, 12.3, -49, -26, 8, ty_le=.42, vai='thep_sang')
    k = gop(truc, then, vanh_rang(zv, M_, x0, x1, 21, pha_an_khop(0, PHA_TG['vao'], zg, zv), NG, -1, lat=2), *vau(78, 84, 9.6, 23.1))
    manh('truc_so_cap', k, (69, 0, 0), ('tru', 'x'))

    # trục trung gian: sáu bánh răng liền khối
    t = tien([(9, 42.4), (9.9, 43.4), (9.9, 56.2), (13, 57.4), (13, 293.5), (12, 296.8), (9.9, 297.4), (9.9, 311), (9, 312)], 'thep_sang', 'x', 32)
    ds = [t]
    for ten, mo in (('vao', 2.7), ('so_3', 2.7), ('so_2', 2.7), ('so_1', 2.7), ('so_lui', 2.7), ('so_5', 2 * A / sum(R_['so_5']))):
        z = R_[ten][2] if ten == 'so_lui' else R_[ten][1]
        a, b = XB[ten]
        if ten == 'so_5':
            a, b = a + 1, b - 1
        ds.append(banh_tru(z, mo, a, b, 12.8, PHA_TG[ten], 0 if ten == 'so_lui' else NG, 1, moay=19, lom=3.4, n=28, lat=2))
    manh('truc_trung_gian', gop(*[o.doi(y=-A) for o in ds]), (172, -A, 0), ('tru', 'x'))

    # trục thứ cấp: đầu trước gối trong trục sơ cấp, thân, then hoa đầu sau
    t = tien([(8, 65), (9.1, 66), (9.1, 88.8), (13.6, 89), (14.4, 89.8), (14.4, 297), (14.6, 298), (14.6, 313), (14.4, 314), (14.4, 363), (11.4, 364)], 'thep_sang', 'x', 36)
    t2 = then_hoa(18, 10.4, 12, 363, 379, 8, ty_le=.42, vai='thep_sang')
    manh('truc_thu_cap', gop(t, t2, tien([(10.2, 362), (10.2, 379.6), (9.4, 380.4)], 'thep_sang', 'x', 24)), (175, 0, 0), ('tru', 'x'))

    # bánh răng quay trơn trên trục thứ cấp
    def quay_tron(ten, so, mo, phia, nghieng=True, pha=None, moay=25):
        z = R_[so][0]
        a, b = XB[so]
        g = pha if pha is not None else pha_an_khop(0, PHA_TG[so], R_[so][1], z)
        x0 = a if phia < 0 else b
        k = gop(banh_tru(z, mo, a, b, 14.9, g, NG if nghieng else 0, -1, moay=moay, lom=3, n=30, lat=2), *vau(x0, x0 + phia * 6, 14.9, min(24.5, mo * z / 2 - 1.2 * mo - .6)))
        manh(ten, k, ((a + b) / 2, 0, 0), ('tru', 'x'))
    quay_tron('br_so_1', 'so_1', M_, -1)
    quay_tron('br_so_2', 'so_2', M_, 1)
    quay_tron('br_so_3', 'so_3', M_, -1)
    quay_tron('br_so_5', 'so_5', 2 * A / sum(R_['so_5']), -1)
    # số lùi: trung gian → bánh răng trung gian → bánh răng số lùi (răng thẳng)
    g1 = math.atan2(LT[2], LT[1] + A)
    p_t = pha_an_khop(g1, PHA_TG['so_lui'], z_c, z_t)
    g2 = math.atan2(-LT[2], -LT[1])
    quay_tron('br_so_lui', 'so_lui', M_, 1, False, pha_an_khop(g2, p_t, z_t, z_l))
    a, b = XB['so_lui']
    k = gop(banh_tru(z_t, M_, a, b, 6.9, p_t, moay=11.5, lom=3.2), tien([(6.2, 212), (7, 213), (7, 249), (6.2, 250)], 'thep_sang', 'x', 26),
            vanh_x([(6.9, 215), (10.5, 215), (10.5, 217.6), (6.9, 217.6)], 'thep_dia', 26))
    manh('br_lui_trung_gian', gop(*[k.doi(y=LT[1], z=LT[2])]), ((a + b) / 2, LT[1], LT[2]), ('tru', 'x'))

    # ổ bi
    def o_bi(r0, r1, a, b, y=0.):
        g, w = (r0 + r1) / 2, r1 - r0
        t1, t2 = r0 + w * .3, r1 - w * .3
        rb = w * .27
        ds = [vanh_x([(r0, a), (t1, a), (t1, a + 4), (t1 - 1, (a + b) / 2), (t1, b - 4), (t1, b), (r0, b)], 'thep_sang', 36),
              vanh_x([(t2, a), (r1 - .6, a), (r1, a + .6), (r1, b - .6), (r1 - .6, b), (t2, b), (t2, b - 4), (t2 + 1, (a + b) / 2), (t2, a + 4)], 'thep_sang', 40)]
        for i in range(9):
            t = TAU * i / 9
            q = tien([(rb * math.sin(math.pi * k / 5), -rb * math.cos(math.pi * k / 5)) for k in range(1, 5)], 'thep_sang', 'y', 8)
            ds.append(q.doi((a + b) / 2, g * math.cos(t), g * math.sin(t)))
        return gop(*ds).doi(y=y)
    manh('o_bi_truoc', gop(o_bi(15.2, 31.7, 42.2, 56), o_bi(10.1, 25.7, 42.2, 56, -A)), (49, 0, 0), ('tru', 'x'))
    manh('o_bi_sau', gop(o_bi(14.9, 31.7, 298.4, 312.2), o_bi(10.1, 25.7, 298.4, 312.2, -A)), (305, 0, 0), ('tru', 'x'))


# ================================================================== SANG SỐ
def sang_so():
    for k_, x in BO.items():
        moay = [then_hoa(30, 28, 30.6, x - 6, x + 6, 26, vai='thep_dia'), vanh_x([(14.5, x - 7), (19, x - 7), (19.6, x - 3), (26, x - 3), (26, x - 6), (27, x - 6), (27, x + 6), (26, x + 6), (26, x + 3), (19.6, x + 3), (19, x + 7), (14.5, x + 7)], 'thep_dia', 36)]
        for s in (1, -1):    # vành đồng tốc
            moay += [vanh_x([(24.1, x + s * 12.6), (27.4, x + s * 12.6), (27.4, x + s * 6.6), (22.6, x + s * 6.6), (22.6, x + s * 7.4)], 'dong_thau', 36),
                     then_hoa(30, 27.2, 30.6, *sorted((x + s * 9.2, x + s * 11.4)), 25.4, vai='dong_thau')]
        manh(f'dong_toc_{k_}', gop(*moay), (x, 0, 0), ('tru', 'x'))

        trong = then_hoa(30, 31, 28.3, x - 9.5, x + 9.5, 33.4, True, TAU / 60, vai='dong_thau', vat=1.6)
        ngoai = vanh_x([(32.8, x - 9.5), (37.2, x - 9.5), (38, x - 8.7), (38, x - 4.1), (37.5, x - 3.6), (34.2, x - 3.6), (34.2, x + 3.6), (37.5, x + 3.6), (38, x + 4.1), (38, x + 8.7), (37.2, x + 9.5), (32.8, x + 9.5)], 'dong_thau', 48)
        manh(f'ong_truot_{k_}', gop(trong, ngoai), (x, 0, 0), ('tru', 'x'))

        z = Z_THANH[k_]
        P = np.array(cung(44.5, -1.75, 1.75, 30) + cung(34.6, 1.75, -1.75, 30))
        c = lang(P, x - 3.1, x + 3.1, 'gang', 'x', .5)
        co = lang(np.array([(42, z * .75 - 8), (42, z * .75 + 8), (58, z + 5.5), (58, z - 5.5)]), x - 2.6, x + 2.6, 'gang', 'x', .6)
        c = hop(c, co, tx(7.6, x - 11, x + 11, 'gang', Y_THANH, z, 24, .8))
        xk = K['can_so']['truc_xoay'][0]
        ham = lang(chu_nhat(xk - 11, xk + 11, z - 5.2, z + 5.2, 1), Y_THANH + 2, 76.5, 'thep_dia', 'y', .6)
        ham = tru(ham, lang(chu_nhat(xk - 4.9, xk + 4.9, z - 9, z + 9, .5), 65.8, 90, 'thep_dia', 'y'))
        manh(f'cang_gat_{k_}', gop(tru(c, tx(4.3, 0, 400, 'gang', Y_THANH, z, 20)), hop(tx(4.5, 46, 296, 'thep_sang', Y_THANH, z, 20, .5), ham)), (x, 0, 0))
    kx = np.array(K['can_so']['truc_xoay'], float)
    d = K['can_so']['tay_don']
    cau = lambda rr, y: tien([(rr * math.sin(math.pi * i / 10), y - rr * math.cos(math.pi * i / 10)) for i in range(1, 10)], 'thep_sang', 'y', 24)
    k = gop(cau(4.3, -d), tien([(3, -d + 2), (4, -d + 14), (4.6, -4)], 'thep_ren', 'y', 18), cau(8.7, 0), ong(np.array([(0, 6, 0), (0, 26, 0), (4, 48, 0), (13, 84, 0)]), [5.2, 4.8, 4.4, 4], 'thep_sang', n=18))
    num = tien([(5, 0), (6.6, 1), (8.5, 10), (12.6, 20), (13, 27), (10.5, 34), (5, 37)], 'nhua_den', 'y', 28).quay(Mz(-.24)).doi(12, 80, 0)
    manh('can_so', gop(k, num).doi(*kx), kx)


# ================================================================== CÁC ĐĂNG
def cac_dang():
    def nang(x, huong, truc, r_co, dau, bore=None):
        """Nạng: hai tai ôm chốt chữ thập tại x; huong: phía thân (±1); truc: 'y' | 'z' là trục chốt; dau: x đầu mút moay ơ."""
        P = bao([(x, 0, 9.5), (x + huong * 14, 0, 11)], 28)
        k = lang(P, 14.6, 21.4, 'thep_ren', 'z', .8)
        k = hop(k, lang(P, -21.4, -14.6, 'thep_ren', 'z', .8), lang(chu_nhat(*sorted((x + huong * 15, x + huong * 23)), -11, 11, 2), -21.4, 21.4, 'thep_ren', 'z', 1), tx(r_co, *sorted((x + huong * 16, dau)), 'thep_ren', n=32, vat=.8))
        k = tru(k, tz(5.6, -30, 30, 'thep_ren', x, n=24))
        if bore:
            k = tru(k, tx(bore, *sorted((x + huong * 14.8, dau + huong)), 'thep_ren', n=30))
        return k if truc == 'z' else k.quay(Mx(-math.pi / 2))

    def chu_thap(x):
        k = hop(tz(5.4, -21.6, 21.6, 'thep_sang', x, n=14, vat=.6), tz(5.4, -21.6, 21.6, 'thep_sang', 0, n=14, vat=.6).quay(Mx(math.pi / 2)).doi(x=x), tien([(8, -8), (8, 8)], 'thep_sang', 'x', 20).doi(x=x))
        mu = [tz(6.6, *sorted((s * 20.8, s * 23.4)), 'thep_dia', x, n=14, vat=.5) for s in (1, -1)]
        return gop(k, *mu, *[o.doi(x=-x).quay(Mx(math.pi / 2)).doi(x=x) for o in mu])
    manh('khop_truoc', gop(nang(396, -1, 'y', 18, 365, 12.3), chu_thap(396), nang(396, 1, 'z', 17, 424)), (396, 0, 0), ('tru', 'x'))
    k = tien([(16.4, 424.4), (19, 430), (19, 502), (16.4, 507.6)], 'thep_den', 'x', 40)
    han = [vanh_x([(18.4, x - 1.6), (19.8, x - .6), (19.8, x + .6), (18.4, x + 1.6)], 'thep_ren', 40) for x in (431, 501)]
    can = lang(chu_nhat(462, 474, -5, 5, 1), 18.4, 20.6, 'kem', 'y', .5)
    manh('truc_cac_dang', gop(k, *han, can), (466, 0, 0), ('tru', 'x'))
    manh('khop_sau', gop(nang(536, -1, 'z', 17, 508), chu_thap(536), nang(536, 1, 'y', 18, 568, 12.3)), (536, 0, 0), ('tru', 'x'))


# ================================================================== CẦU SAU
XC = CAU[0]


def cau_sau():
    v = 'cau_son'
    goc = lambda rr, a0, a1, n: [(rr * math.sin(a), XC - rr * math.cos(a)) for a in np.linspace(a0, a1, n)]
    xm = 750.
    at = math.acos((XC - xm) / 96)
    k = tien(goc(96, .01, at, 12), v, 'x', 60)
    k = hop(k, tien([(25, 571), (27, 573), (27, 588), (33, 594), (37, 640), (50, 652)], v, 'x', 44), tx(102, xm - 6, xm, v, n=60, vat=.8))
    canh_tay = tien([(28.6, 60), (27.6, 90), (19, 108), (17.5, 112), (17.5, 164), (24, 165), (24, 172)], v, 'z', 40)
    k = hop(k, canh_tay.doi(x=XC), canh_tay.lat('z').doi(x=XC))
    gan = [giao(lang(np.array([(24, -2.4), (70, -2.4), (70, 2.4), (24, 2.4)]), 592, 652, v).quay(Mx(g)), tien([(33, 592), (62, 652)], v, 'x', 40)) for g in np.arange(8) * TAU / 8 + .39]
    k = hop(k, *gan)
    a2 = math.acos((XC - xm) / 90)
    k = tru(k, tien(goc(90, .01, a2, 12) + [(84.8, xm + 9)], v, 'x', 60), tien([(14, 560), (14, 582), (24, 583), (24, 632), (26, 634), (26, 660)], v, 'x', 40), tz(12.6, -190, 190, v, XC, n=32),
            tz(24.6, -96, 96, v, XC, n=40))
    phot = vanh_x([(13.5, 571.4), (24, 571.4), (24, 569.6), (13.5, 569.6)], 'nhua_den', 36)
    o1 = [gop(vanh_x([(13.4, x), (16.5, x), (16.5, x + 12), (13.4, x + 12)], 'thep_sang', 32), vanh_x([(20.5, x), (23.9, x), (23.9, x + 12), (20.5, x + 12)], 'thep_sang', 36),
              *[tx(2.2, x + 1.4, x + 10.6, 'thep_sang', 18.5 * math.cos(t), 18.5 * math.sin(t), 8) for t in np.arange(10) * TAU / 10]) for x in (586, 618)]
    manh('vo_cau', gop(k, phot, *o1), (XC, 0, 0))
    a3 = lambda rr, bat, n: [(rr * math.sin(a), XC - rr * math.cos(a)) for a in np.linspace(bat, math.pi - .01, n)]
    k = tien([(102, xm + .2), (102, xm + 5), (101, xm + 6)] + a3(96, math.acos(-.375), 8), v, 'x', 60)
    k = tru(k, tien([(84.8, xm - 1)] + a3(90, a2, 8), v, 'x', 60))
    oc = [oc_x(4.4, 3.4, xm + 6, 98 * math.cos(g), 98 * math.sin(g)) for g in (np.arange(12) + .5) * TAU / 12]
    nut = oc_x(8, 5, XC + 93.4, 20, 0)
    manh('nap_cau', gop(k, *oc, nut), (xm, 0, 0))

    # truyền lực chính
    mc = 2 * K['ban_kinh_vanh_chau'] / Z2
    q = banh_con(Z1, mc, Z2, 24, (-1, 0, 0), (0, 1, 0), -math.pi / 2, 30, 1, 3, 3).doi(*CAU)
    loi = tien([(11.4, 563.4), (12, 564), (12, 570), (13, 571), (13, 632), (16, 637), (16, 643.6), (11.2, 667.2), (9, 667.6)], 'thep_toi', 'x', 36)
    manh('qua_dua', gop(q, loi), (620, 0, 0), ('tru', 'x'))
    v_ = banh_con(Z2, mc, Z1, 24, (0, 0, 1), (1, 0, 0), math.pi + math.pi / Z2, 30, -1, 3, 2.4)
    than = tien([(50.6, 17.3), (73.6, 24.4), (73.6, 28), (70, 34.8), (50.6, 34.8)], 'thep_toi', 'z', 72, True)
    manh('vanh_chau', gop(v_, than).doi(*CAU), CAU, ('tru', 'z'))

    # vỏ vi sai: cầu rỗng, hai cửa sổ, mặt bích lắp vành chậu, hai cổ đỡ ổ bi
    g = 'gang'
    cau = lambda rr, n=14: tien([(rr * math.sin(a), -rr * math.cos(a)) for a in np.linspace(.01, math.pi - .01, n)], g, 'z', 48)
    k = hop(cau(42), tien([(48, 34.9), (64, 34.9), (64.6, 35.5), (64.6, 40), (63.6, 41), (30, 41), (24, 46), (23.4, 46), (23.4, 60), (22, 60.6)], g, 'z', 48), tien([(22, -60.6), (23.4, -60), (23.4, -46), (26, -44), (28, -30)], g, 'z', 48))
    k = tru(k, cau(36), tz(16.2, -80, 80, g, n=36), *[lang(chu_nhat(-29, 29, -25, 22, 7), *sorted((s * 12, s * 60)), g, 'x') for s in (1, -1)], tru_tron(7.1, -60, 60, g, 'y', 28))
    oc = [bu_long(4.4, 3.6, 'thep_den', 0, False).quay(Mx(math.pi / 2)).doi(57.5 * math.cos(a), 57.5 * math.sin(a), 41) for a in np.arange(8) * TAU / 8 + .2]
    obi = [vanh_x([(23.5, a), (28, a), (33, b), (23.5, b)], 'thep_sang', 36).quay(My(-math.pi / 2)) for a, b in ((47.5, 59.5), (-47.5, -59.5))]
    manh('vo_vi_sai', gop(k, *oc, *obi).doi(*CAU), CAU, ('tru', 'z'))
    manh('truc_ve_tinh', tien([(6.2, -43), (7, -42.2), (7, 42.2), (6.2, 43)], 'thep_sang', 'y', 28).doi(*CAU), CAU, ('tru', 'y'))

    mv = K['mo_dun_vi_sai']
    for i, s in ((1, 1), (2, -1)):
        o = banh_con(ZV, mv, ZB, 12, (0, s, 0), (0, 0, 1), 0., day=.6)
        th = tien([(7.15, 17.6 * s), (8, 17.7 * s), (13, 28.5 * s), (13, 32 * s), (7.15, 34.4 * s)], 'thep_toi', 'y', 36, True)
        manh(f've_tinh_{i}', gop(o, th).doi(*CAU), CAU, ('tru', 'y'))
    for ten, s in (('trai', 1), ('phai', -1)):
        o = banh_con(ZB, mv, ZV, 12, (0, 0, s), (0, 1, 0), math.pi / ZB, day=2)
        th = tien([(10, 12.5 * s), (14.8, 12.4 * s), (24.2, 19.9 * s), (24.2, 22.4 * s), (17.5, 27 * s), (15.8, 29 * s), (15.6, 46 * s), (10, 46 * s)], 'thep_toi', 'z', 40, True)
        manh(f'br_ban_truc_{ten}', gop(o, th).doi(*CAU), CAU, ('tru', 'z'))
        t = tien([(9.2, 13 * s), (9.9, 13.8 * s), (9.9, 176 * s), (11.6, 178 * s), (22, 180 * s), (22, 185.4 * s), (8.6, 185.6 * s), (8.6, 204 * s), (8, 205 * s)], 'thep_sang', 'z', 32)
        manh(f'ban_truc_{ten}', t.doi(*CAU), CAU + [0, 0, s * 100], ('tru', 'z'))
        manh(f'banh_xe_{ten}', banh_xe(s).doi(*CAU), CAU + [0, 0, s * 204], ('tru', 'z'))


def banh_xe(s):
    """Bánh xe thu nhỏ: lốp có rãnh, vành năm nan, vạch trắng để thấy tốc độ."""
    z = 204 * s
    lop = tien([(50, z - 13), (54, z - 15.5), (64, z - 15.5), (68.6, z - 12.5)] + [(r_, z + h) for r_, h in ((70, -11.6), (70, -2), (68, -1.8), (68, 1.8), (70, 2), (70, 11.6))] + [(68.6, z + 12.5), (64, z + 15.5), (54, z + 15.5), (50, z + 13)], 'cao_su', 'z', 50, True)
    vanh = tien([(46, z - 13), (51.6, z - 14.2), (51.6, z - 12), (49.4, z - 10), (49.4, z + 10), (51.6, z + 12), (51.6, z + 14.2), (46, z + 13), (45, z)], 'nhom_tien', 'z', 42, True)
    a, b = sorted((z - 16.6 * s, z + 8 * s))
    moay = tien([(17, z - 18 * s), (18, z - 17 * s), (18, z + 6 * s), (15, z + 9 * s), (9.05, z + 9 * s), (9.05, z - 18 * s)], 'nhom_tien', 'z', 30, True)
    nan = [lang(np.array([(15, -5.6), (47, -3.6), (47, 3.6), (15, 5.6)]) @ Mz(TAU * i / 5)[:2, :2].T, *sorted((z, z + 7 * s)), 'nhom_tien', 'z', 1.2) for i in range(5)]
    oc = [bu_long(2.8, 3, 'thep_den', 0, False).quay(Mx(math.pi / 2 * s)).doi(13 * math.cos(g), 13 * math.sin(g), z + 9 * s - .2 * s) for g in np.arange(5) * TAU / 5 + .3]
    vach = lang(np.array(cung(66, math.pi / 2 - .1, math.pi / 2 + .1, 5) + cung(53, math.pi / 2 + .12, math.pi / 2 - .12, 5)), z - 15.9, z + 15.9, 'phan', 'z')
    vach2 = lang(np.array(cung(70.5, math.pi / 2 - .1, math.pi / 2 + .1, 5) + cung(60, math.pi / 2 + .1, math.pi / 2 - .1, 5)), z - 11, z + 11, 'phan', 'z')
    return gop(lop, vanh, moay, *nan, *oc, vach, vach2)


# ================================================================== tư thế theo góc trục sơ cấp, tay số, góc lệch vi sai (cùng công thức với hoat_dong.js)
CK = R_['vao'][1] / R_['vao'][0]
TS = {'1': CK * R_['so_1'][0] / R_['so_1'][1], '2': CK * R_['so_2'][0] / R_['so_2'][1], '3': CK * R_['so_3'][0] / R_['so_3'][1], '4': 1., '5': CK * R_['so_5'][0] / R_['so_5'][1], 'R': -CK * z_l / z_c}
ONG = {'1': ('12', SAU), '2': ('12', TRUOC), '3': ('34', SAU), '4': ('34', TRUOC), '5': ('5r', SAU), 'R': ('5r', TRUOC)}


def tu_the(ten, u, so, d):
    u = math.radians(u)
    ra = u / TS[so] if so != 'N' else 0.
    ph = ra * Z1 / Z2
    M, t = np.eye(3), np.zeros(3)
    if ten in ('banh_da', 'dia_ma_sat', 'dia_ep', 'nap_li_hop', 'truc_so_cap'):
        M = Mx(u)
    elif ten == 'truc_trung_gian':
        M = Mx(-u / CK)
    elif ten == 'br_lui_trung_gian':
        M = Mx(u / CK * z_c / z_t)
    elif ten in ('br_so_1', 'br_so_2', 'br_so_3', 'br_so_5'):
        M = Mx(u / TS[ten[-1]])
    elif ten == 'br_so_lui':
        M = Mx(u / TS['R'])
    elif ten.startswith('dong_toc') or ten in ('truc_thu_cap', 'khop_truoc', 'truc_cac_dang', 'khop_sau', 'qua_dua'):
        M = Mx(ra)
    elif ten.startswith('ong_truot') or ten.startswith('cang_gat'):
        M = Mx(ra) if ten.startswith('ong') else M
        if so != 'N' and ONG[so][0] == ten.split('_')[-1]:
            t[0] = HT * ONG[so][1]
    elif ten == 'can_so' and so != 'N':
        k, h = ONG[so]
        tay = K['can_so']['tay_don']
        M = Mx(-math.asin(Z_THANH[k] / tay)) @ Mz(math.asin(HT * h / tay))
    elif ten in ('vanh_chau', 'vo_vi_sai', 'truc_ve_tinh'):
        M = Mz(ph)
    elif ten.startswith('ve_tinh'):
        M = Mz(ph) @ My((-1 if ten[-1] == '1' else 1) * d * ZB / ZV)
    elif ten.endswith('_trai'):
        M = Mz(ph + d)
    elif ten.endswith('_phai'):
        M = Mz(ph - d)
    return M, t


def kiem_va_cham():
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    tg, loi, dem = {}, {}, 0
    for ten, (k, *_ ) in MANH.items():
        me = bpy.data.meshes.new('kiem')
        me.from_pydata(k.V.tolist(), [], k.F)
        me.calc_loop_triangles()
        tg[ten] = [tuple(t.vertices) for t in me.loop_triangles]
    ds = list(MANH)
    tay = next((t[6:].split(',') for t in THAM if t.startswith('--tay=')), ['N', '1', '2', '3', '4', '5', 'R'])   # chia tay số cho nhiều tiến trình
    for so in tay:
        for i, u in enumerate((0, 7, 16, 29, 44, 71, 103, 190, 277)):
            d = math.radians(i * 13.7)
            V, cay = {}, {}
            for t in ds:
                k, tam, *_ = MANH[t]
                Mq, dd = tu_the(t, u, so, d)
                V[t] = k.V @ Mq.T + tam + dd
            bb = {t: (v.min(0), v.max(0)) for t, v in V.items()}
            for a in range(len(ds)):
                for b in range(a + 1, len(ds)):
                    p, q = ds[a], ds[b]
                    if (bb[p][0] > bb[q][1]).any() or (bb[q][0] > bb[p][1]).any():
                        continue
                    for t in (p, q):
                        if t not in cay:
                            cay[t] = BVHTree.FromPolygons([Vector(x) for x in V[t]], tg[t])
                    dem += 1
                    n = cay[p].overlap(cay[q])
                    if n:
                        c = np.mean([V[p][list(tg[p][x])].mean(0) for x, _ in n], 0)
                        r_ = [V[p][list(tg[p][x])].mean(0) for x, _ in n[:3]]
                        loi.setdefault(f'{p} × {q}', []).append((so, u, len(n), [round(float(x)) for x in c], [[round(float(y), 1) for y in x] for x in r_]))
    for k, x in loi.items():
        print('KIEM VA CHAM', k, len(x), 'tư thế', x[:1])
    print('KIEM', dem, 'lần so cặp,', len(tay) * 9, 'tư thế:', 'không cặp nào xuyên nhau' if not loi else f'{len(loi)} cặp xuyên nhau')
    return loi


# ================================================================== ánh sáng hốc (AO) nướng riêng từng mảnh
def nuong_ao(obs, co=2048, mau=24):
    """Mỗi mảnh tự che bóng chính nó (đúng cả khi lắp lẫn khi tách rời). UV thứ hai, một tấm chung."""
    sc = bpy.context.scene
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in obs:
        lay = o.data.uv_layers.new(name='AO')
        o.data.uv_layers.active = lay
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, area_weight=0)
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=.0008)
    bpy.ops.object.mode_set(mode='OBJECT')
    anh = bpy.data.images.new('ao', co, co, alpha=False)
    anh.colorspace_settings.name = 'Non-Color'
    nut = []
    for m in {s.material for o in obs for s in o.material_slots}:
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
    sc.world.light_settings.distance = .16
    sc.render.bake.margin = 4
    bpy.ops.object.bake(type='AO', uv_layer='AO')
    for o, M in goc.items():
        o.matrix_world = M
    px = np.empty(co * co * 4, np.float32)
    anh.pixels.foreach_get(px)
    g = px.reshape(co, co, 4)[..., 0]
    g = (g[0::2, 0::2] + g[1::2, 0::2] + g[0::2, 1::2] + g[1::2, 1::2]) / 4
    nho = bpy.data.images.new('ao_1024', co // 2, co // 2, alpha=False)
    nho.colorspace_settings.name = 'Non-Color'
    q = np.ones((co // 2, co // 2, 4), np.float32)
    q[..., :3] = g[..., None]
    nho.pixels.foreach_set(q.ravel())
    nho.filepath_raw, nho.file_format = str(RA / 'ao_1024.png'), 'PNG'
    nho.save()
    nhom = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    nhom.interface.new_socket('Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    for m, t in nut:
        t.image = nho
        gn = m.node_tree.nodes.new('ShaderNodeGroup')
        gn.node_tree = nhom
        m.node_tree.links.new(t.outputs[0], gn.inputs[0])
    for o in obs:
        o.data.uv_layers.active_index = 0
    print('KQ AO', round(float(g.mean()), 3))


# ================================================================== chạy
for f in (li_hop, vo, truc_rang, sang_so, cac_dang, cau_sau):
    f()
if '--dem' in THAM:
    print('KQ đếm', {t: sum(len(f) - 2 for f in k[0].F) for t, k in MANH.items()})
print('KQ hình', len(MANH), 'mảnh ·', sum(len(f) - 2 for k in MANH.values() for f in k[0].F), 'tam giác')
khai = {m['id'] for m in VAT['manh']}
assert khai == set(MANH), (khai - set(MANH), set(MANH) - khai)
if '--chi-kiem' in THAM:
    sys.exit(1 if kiem_va_cham() else 0)
for m in list(bpy.data.materials):
    bpy.data.materials.remove(m)
obs = [tao_doi_tuong(t, k, tam, M, 1 / VAT['don_vi_mm'], uv, **kw) for t, (k, tam, M, uv, kw) in MANH.items()]
if '--khong-ao' not in THAM:
    nuong_ao(obs)
bpy.ops.wm.save_as_mainfile(filepath=str(RA / 'hop_so_vi_sai.blend'))
bpy.ops.export_scene.gltf(filepath=str(RA / 'tho.glb'), export_format='GLB', export_yup=True, export_apply=True, export_extras=False, export_animations=False,
                          export_vertex_color='NONE', export_image_format='AUTO', export_tangents=False)
do = va_glb(RA / 'tho.glb')
hb = {t: [np.round((k.V + tam).min(0), 2).tolist(), np.round((k.V + tam).max(0), 2).tolist()] for t, (k, tam, *_ ) in MANH.items()}
(RA / 'do.json').write_text(json.dumps({**do, 'hop_bao_mm': hb}, ensure_ascii=False, indent=1), encoding='utf-8')
print('KQ GLB', {k: v for k, v in do.items() if k != 'theo_manh'})
print('KQ theo mảnh', do['theo_manh'])
for lenh in (['nen_glb.py', RA / 'tho.glb', RA / 'nen1.glb'], ['kham_pha_nen.py', RA / 'nen1.glb', NHA / 'hop_so_vi_sai.glb', '--meshopt']):
    kq = subprocess.run(['/usr/bin/python3', str(GOC / 'tools' / lenh[0]), *map(str, lenh[1:])], capture_output=True, text=True)
    print('KQ nén', kq.stdout.strip()[-300:], kq.stderr.strip()[-600:])
