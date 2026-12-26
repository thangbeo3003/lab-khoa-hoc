"""Bánh răng thật cho Lab khám phá 3D: trụ (thẳng, nghiêng), côn (thẳng, xoắn), then hoa. Dùng chung cho mọi vật, đi kèm kham_pha_khoi.py.

Quy ước: góc răng đo từ e1 sang e2. Bánh trụ quanh X: e1 = +Y, e2 = +Z, nên quay dương quanh X là góc tăng.
`pha` là góc của TÂM MỘT RĂNG ở lát giữa. pha_an_khop() cho pha của bánh bị dẫn để răng nằm đúng rãnh.
Răng thân khai; đoạn dưới vòng cơ sở đi hướng tâm. Mặt răng chia đoạn thẳng nằm trong thân khai nên không lấn sang răng đối diện.
"""
import math

import numpy as np

from kham_pha_khoi import L, TAU, gop, tien


def bien_dang(z, m, goc_ep=20., cao_dau=1., cao_chan=1.2, ho=.06):
    """Một răng: [(bán kính, góc)] 8 điểm từ chân trái qua đỉnh tới chân phải, tâm răng ở góc 0. ho: khe hở cạnh răng (phần của m)."""
    r = m * z / 2
    a = math.radians(goc_ep)
    rb, ra, rf = r * math.cos(a), r + cao_dau * m, r - cao_chan * m
    inv = lambda x: math.tan(x) - x
    giua = math.pi / (2 * z) - ho * m / (2 * r)

    def nua(p):
        q = max(p, rb)
        return giua + inv(a) - inv(math.acos(min(1., rb / q)))
    chan = max(rf + .22 * m, min(rb, r - .5 * m))
    h = [(rf, nua(chan) + .22 * (math.pi / z - nua(chan))), (chan, nua(chan)), (r + .12 * m, nua(r + .12 * m)), (ra, nua(ra))]
    return [(p, -g) for p, g in h] + [(p, g) for p, g in h[::-1]]


def pha_an_khop(huong, pha_a, za, zb):
    """huong: góc của đường nối tâm A → B. Trả pha (tâm răng) của B để một rãnh của B đón đúng răng của A."""
    buoc = TAU / za
    lech = (pha_a - huong + buoc / 2) % buoc - buoc / 2
    return huong + math.pi - lech * za / zb + math.pi / zb


def _khoi_rang(ngoai, trong, z, n_rang, vai_rang, vai_mat):
    """ngoai: danh sách lát (mỗi lát z·n_rang điểm); trong: hai vòng đáy (đầu, cuối), mỗi vòng 2 điểm mỗi răng. Khối vành kín."""
    N, K = z * n_rang, len(ngoai)
    V = np.concatenate(list(ngoai) + list(trong))
    F, vl = [], []
    for k in range(K - 1):
        for i in range(N):
            j = (i + 1) % N
            F.append((k * N + i, k * N + j, (k + 1) * N + j, (k + 1) * N + i))
            vl.append(vai_rang)
    A, B = K * N, K * N + 2 * z
    for dau, nen in ((0, A), ((K - 1) * N, B)):
        for t in range(z):
            t2 = (t + 1) % z
            F.append(tuple([dau + t * n_rang + i for i in range(n_rang)] + [nen + 2 * t + 1, nen + 2 * t]))
            F.append((dau + t * n_rang + n_rang - 1, dau + t2 * n_rang, nen + 2 * t2, nen + 2 * t + 1))
            vl += [vai_mat, vai_mat]
    for i in range(2 * z):
        j = (i + 1) % (2 * z)
        F.append((A + i, A + j, B + j, B + i))
        vl.append(vai_mat)
    return L(V, F, vl)


def vanh_rang(z, m, x0, x1, r_trong, pha=0., nghieng=0., tay=1, lat=3, vai_rang='rang_sang', vai_mat='thep_toi', **bd):
    """Vành răng trụ quanh trục X từ x0 tới x1. nghieng: độ, tay: chiều xoắn (hai bánh ăn khớp phải trái tay nhau)."""
    P = bien_dang(z, m, **bd)
    r, giua = m * z / 2, (x0 + x1) / 2
    xs = np.linspace(x0, x1, lat if nghieng else 2)
    xoan = lambda x: tay * (x - giua) * math.tan(math.radians(nghieng)) / r
    dia = lambda x, ds: np.array([(x, p * math.cos(g), p * math.sin(g)) for p, g in ds])
    rang = lambda x: [(p, pha + xoan(x) + TAU * t / z + g) for t in range(z) for p, g in P]
    trong = lambda x: [(r_trong, pha + xoan(x) + TAU * t / z + s * P[-1][1]) for t in range(z) for s in (-1, 1)]
    return _khoi_rang([dia(x, rang(x)) for x in xs], [dia(x, trong(x)) for x in (x0, x1)], z, len(P), vai_rang, vai_mat)


def banh_tru(z, m, x0, x1, r_lo, pha=0., nghieng=0., tay=1, moay=None, lom=2.6, n=40, **kw):
    """Cả bánh răng trụ: vành răng + thân có rãnh lõm hai mặt. moay: bán kính ngoài phần ôm trục."""
    rf = m * z / 2 - 1.2 * m
    moay = moay or r_lo + 5
    if rf - moay < 7:  # bánh nhỏ: thân đặc
        return vanh_rang(z, m, x0, x1, r_lo, pha, nghieng, tay, **kw)
    vanh = rf - 3.2
    k = vanh_rang(z, m, x0, x1, vanh, pha, nghieng, tay, **kw)
    a, b = x0 + .15, x1 - .15
    p = [(r_lo, a), (moay, a), (moay + .8, a + lom), (vanh - .5, a + lom), (vanh + .4, a + lom), (vanh + .4, b - lom), (vanh - .5, b - lom), (moay + .8, b - lom), (moay, b), (r_lo, b)]
    return gop(k, tien(p, kw.get('vai_mat', 'thep_toi'), 'x', n, True))


def banh_con(z, m, z_ban, rong, truc, e1, pha=0., goc_xoan=0., tay=1, lat=2, day=3., vai_rang='rang_sang', vai_mat='thep_toi', nua_goc=None, **bd):
    """Vành răng côn, đỉnh côn ở gốc toạ độ. z_ban: số răng bánh ăn khớp (hai trục vuông góc). rong: bề rộng răng theo đường sinh.
    truc: hướng từ đỉnh côn ra đầu lớn; e1: hướng góc 0; e2 = truc × e1. day: bề dày vành dưới chân răng ở đầu lớn.
    Dạng răng lấy trên mặt côn phụ (bánh trụ tương đương), thu nhỏ đều về đỉnh nên ăn khớp suốt bề rộng."""
    d = nua_goc if nua_goc is not None else math.atan2(z, z_ban)
    truc, e1 = np.asarray(truc, float), np.asarray(e1, float)
    e2 = np.cross(truc, e1)
    Rl = m * z / 2 / math.sin(d)
    P = bien_dang(z / math.cos(d), m, **bd)
    rv = m * z / 2 / math.cos(d)

    def diem(R, ds):
        out = []
        for p, g in ds:
            h = (p - rv) * R / Rl
            r_, x_ = R * math.sin(d) + h * math.cos(d), R * math.cos(d) - h * math.sin(d)
            out.append(truc * x_ + r_ * (math.cos(g) * e1 + math.sin(g) * e2))
        return np.array(out)
    xoan = lambda R: tay * math.tan(math.radians(goc_xoan)) / math.sin(d) * math.log(R / (Rl - rong / 2)) if goc_xoan else 0.
    he = 1 / math.cos(d)
    rang = lambda R: [(p, pha + xoan(R) + TAU * t / z + g * he) for t in range(z) for p, g in P]
    p_trong = P[0][0] - day
    trong = lambda R: [(p_trong, pha + xoan(R) + TAU * t / z + s * P[-1][1] * he) for t in range(z) for s in (-1, 1)]
    Rs = np.linspace(Rl - rong, Rl, lat)
    return _khoi_rang([diem(R, rang(R)) for R in Rs], [diem(R, trong(R)) for R in (Rs[0], Rs[-1])], z, len(P), vai_rang, vai_mat)


def then_hoa(z, r_chan, r_dinh, x0, x1, r_nen, trong=False, pha=0., ty_le=.44, vai='thep_dia', vat=0.):
    """Vành then hoa (răng vấu) quanh X. trong=False: răng chĩa ra ngoài, thân từ r_nen ra; trong=True: răng chĩa vào trong, thân ra tới r_nen.
    vat: vát nhọn đầu răng hai phía (cho ống trượt, vành đồng tốc)."""
    b = TAU / z
    ho = ty_le * b / 2

    def vong(x, co=1.):
        P = []
        for t in range(z):
            g = pha + b * t
            for r, s in ((r_chan, -1.12), (r_dinh, -.9 * co), (r_dinh, .9 * co), (r_chan, 1.12)):
                P.append((x, r * math.cos(g + s * ho), r * math.sin(g + s * ho)))
        return np.array(P)
    nen = lambda x: np.array([(x, r_nen * math.cos(pha + b * t + s * ho), r_nen * math.sin(pha + b * t + s * ho)) for t in range(z) for s in (-1, 1)])
    lat = [vong(x0, .35), vong(x0 + vat), vong(x1 - vat), vong(x1, .35)] if vat else [vong(x0), vong(x1)]
    return _khoi_rang(lat, [nen(x0), nen(x1)], z, 4, vai, vai)
