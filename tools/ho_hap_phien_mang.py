"""Phiến mang phóng to (bài 11-21): một sợi mang có hàng phiến mang, phiến ngoài cùng mở mặt trước lộ mao mạch. Tự dựng, hình minh hoạ.   bash tools/chay_blender.sh tools/ho_hap_phien_mang.py"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ho_hap_chung as T  # noqa: E402

s = T.dau(); B = .0068; lo, hi = (-.56, -.06, -.02), (.56, .62, .74); X, Y, Z = T.o_luoi(lo, hi, B); DAY = .150
uon = .004 * np.sin(X * 19 + Z * 13) + .003 * np.sin(Y * 31 + X * 9)
elip = lambda y0, a, h, d: np.maximum((np.sqrt((X / a) ** 2 + (np.maximum(Z - DAY, 0) / h) ** 2) - 1) * min(a, h), np.abs(Y - y0 - .012 * np.sin(X * 6)) - d)
# phiến: hàng tấm mỏng đứng song song, tấm đầu khoét mặt trước
PH = [(0, .47, .37), (.145, .478, .425), (.29, .484, .478), (.435, .488, .530)]; ds = []
for i, (y, a, h) in enumerate(PH):
    F = elip(y, a, h, .030) + uon; F = np.maximum(F, DAY - .02 - Z)
    if i == 0:
        e = (np.sqrt((X / (a - .030)) ** 2 + (np.maximum(Z - DAY, 0) / (h - .030)) ** 2) - 1) * (h - .03); cua = np.maximum(e, Y - .006); F = np.maximum(F, -cua)
    ds.append(T.tu_sdf(F, lo, B, '_p', tam=5200 if i == 0 else 3000))
T.ten_mot(ds, 'phien')
soi = np.maximum(np.sqrt(np.maximum(np.abs(X) - .40, 0) ** 2 + ((Z - .085) / 1.0) ** 2) - .085, np.maximum(-.045 - Y, Y - .54)) + uon; T.ten_mot(T.tu_sdf(soi, lo, B, 'truc_mang', tam=5000), 'truc_mang')
# mạch chính trong sợi: máu tới ở bên phải, máu rời ở bên trái (nước chảy từ trái sang phải)
VX, RX, MZ = .40, -.40, .085; T.ten_mot(T.ong('mach_den', [(VX, -.075, MZ), (VX, .20, MZ), (VX, .555, MZ)], .046, canh=48), 'mach_den'); T.ten_mot(T.ong('mach_di', [(RX, -.075, MZ), (RX, .20, MZ), (RX, .555, MZ)], .046, canh=48), 'mach_di')
# mao mạch trong phiến: sáu tầng cung, chia ba đoạn theo chiều máu (phải → trái)
nhom = {'mp_vao': [], 'mp_giua': [], 'mp_ra': []}; D_ = {}; Yc = -.004; HANG = (.055, .104, .153, .202, .251, .300); mx = lambda h: .395 * math.sqrt(1 - (h / .345) ** 2)  # mx: mép ống gom ở độ cao h, nằm gọn trong khoang phiến
for k, z in enumerate(HANG):
    a = mx(z * .62); Pf = lambda t: (a * (1 - 2 * t), Yc, DAY + z * (.62 + .38 * (1 - (2 * t - 1) ** 2)))
    P = [Pf(t) for t in np.linspace(.0, 1, 17)]; D_['m%d' % k] = P
    for ten, i, j in (('mp_vao', 0, 6), ('mp_giua', 5, 12), ('mp_ra', 11, 17)): nhom[ten].append(T.ong('_m', [(*p, .0165) for p in P[i:j]], .016, canh=10, mau_=3))
# hai ống gom chạy theo mép phiến
mep = lambda q: [(q * mx(h), Yc, DAY + h) for h in (.0, .04, .08, .12, .16, .19)]
nhom['mp_vao'].append(T.ong('_g', [(VX, -.03, MZ + .02, .026), *[(*p, .024 - .0022 * i) for i, p in enumerate(mep(1))]], .02, canh=12, mau_=4)); nhom['mp_ra'].append(T.ong('_g', [(RX, -.03, MZ + .02, .026), *[(*p, .024 - .0022 * i) for i, p in enumerate(mep(-1))]], .02, canh=12, mau_=4))
for x_ in (-.17, -.06, .05, .16):  # cầu nối dọc giữa các tầng
    for k in range(len(HANG) - 1):
        z0, z1 = HANG[k], HANG[k + 1]; f = lambda z: mx(z * .62)
        if abs(x_) < f(z1) - .03: c = lambda z, x: (x, Yc + .003, DAY + z * (.62 + .38 * (1 - (x / f(z)) ** 2))); nhom['mp_vao' if x_ > .145 else 'mp_ra' if x_ < -.145 else 'mp_giua'].append(T.ong('_c', [(*c(z0, x_ + .012 * (-1) ** k), .0115), (*c(z1, x_ - .012 * (-1) ** k), .0115)], .011, canh=8, mau_=2))
for i, L in nhom.items(): T.giam(T.ten_mot(L, i), 6000)
ra = T.xuat('phien_mang', 'Dựng bằng tools/ho_hap_phien_mang.py · hình minh hoạ', .0006); T.ghi_duong(ra, D_)
