"""Giun đất, đoạn đầu mở mặt trước (bài 11-21): mạch lưng, mạch bụng, các tim bên, mao mạch da. Tự dựng, minh hoạ.   bash tools/chay_blender.sh tools/ho_hap_giun.py"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ho_hap_chung as T  # noqa: E402

s = T.dau(); B = .0072; lo, hi = (-.60, -.14, -.02), (.60, .16, .36); X, Y, Z = T.o_luoi(lo, hi, B)
zt = lambda x: .165 + .028 * np.sin((x + .15) * 4.2); R = .118 * np.clip(1 - np.maximum(0, (-.40 - X) / .175) ** 2 - np.maximum(0, (X - .36) / .21) ** 2, .0, 1) ** .5; d = np.sqrt(Y ** 2 + (Z - zt(X)) ** 2)
dot = .0075 * np.abs(np.sin(X * math.pi / .052)) ** .5 - .006; dai = .012 * np.exp(-((X - .27) / .05) ** 4)  # rãnh đốt, đai sinh dục
da = np.maximum.reduce([d - R - (dot + dai) * np.clip(R / .05, 0, 1), X - .566, -.571 - X]); XA, XB = -.40, .14; RT = R - .026; lom = d - RT
o_ = np.maximum.reduce([lom, XA - .06 - X, X - XB - .05]); cua = np.maximum.reduce([Y - .012, XA - X, X - XB, d - .3]); goc_b = np.sqrt(np.maximum(XA + .04 - X, 0) ** 2 + np.maximum(X - XB + .04, 0) ** 2) - .04
da_ = np.maximum(np.maximum(da, -o_), -np.maximum(cua, goc_b)); T.ten_mot(T.tu_sdf(da_, lo, B, 'da_giun', tam=20000), 'da_giun')
co = np.maximum.reduce([d - RT + .001, -(d - RT + .015), XA - .045 - X, X - XB - .035, -np.maximum(cua, goc_b) + 0 * X, .012 - Y]); T.ten_mot(T.tu_sdf(co, lo, B, 'co_giun', tam=6000), 'co_giun')
Zc = lambda x: float(zt(x)); XS = np.linspace(XA - .03, XB + .03, 14)
T.ten_mot(T.ong('ruot', [(x, .012, Zc(x), .034 + (.007 if i % 2 else 0) + (.012 if x < -.27 else 0)) for i, x in enumerate(np.linspace(XA - .03, XB + .04, 26))], .03, canh=20), 'ruot')
lung = [(x, -.018, Zc(x) + .066) for x in XS]; bung = [(x, -.018, Zc(x) - .064) for x in XS]; T.ten_mot(T.ong('mach_lung', [(*p, .0135) for p in lung], .013, canh=14, mau_=3), 'mach_lung'); T.ten_mot(T.ong('mach_bung', [(*p, .0125) for p in bung], .012, canh=14, mau_=3), 'mach_bung')
tim = []; D_ = {'lung': lung, 'bung': bung}; XT = (-.30, -.255, -.21, -.165, -.12)
for k, x in enumerate(XT):
    P = [(x, -.018, Zc(x) + .066), (x + .004, -.052, Zc(x) + .040), (x + .006, -.062, Zc(x)), (x + .004, -.052, Zc(x) - .040), (x, -.018, Zc(x) - .064)]; D_['tim%d' % k] = P; tim.append(T.ong('_t', [(*p, r) for p, r in zip(P, (.009, .0145, .0165, .0145, .009))], .012, canh=12, mau_=4))
T.ten_mot(tim, 'tim_ben')
# mao mạch da: từ mạch bụng toả ra sát da rồi về mạch lưng, ở các đốt sau và viền cửa mở
mao = []
for k, x in enumerate((-.055, -.005, .045, .095)):
    r = .079; z0 = Zc(x); vong = lambda a, x_: (x_, r * math.sin(a), z0 - r * math.cos(a)); P = [(x, -.018, z0 - .064), *[vong(a, x + .008 * math.sin(a * 5)) for a in np.linspace(-.62, -math.pi + .62, 9)], (x, -.018, z0 + .066)]
    # phía trước mở nên cung mao mạch ở mặt người xem đi sát mép da
    D_['da%d' % k] = P; mao.append(T.ong('_m', [(*p, .0062) for p in P], .006, canh=8, mau_=2))
    for j in (2, 4, 6, 8): a, b = P[j], P[min(j + 1, 9)]; mao.append(T.ong('_m', [(*a, .0045), (a[0] + .025, a[1] * 1.03, (a[2] + b[2]) / 2, .004), (b[0] + (.05 if k < 3 else .085), b[1], b[2], .0045)], .004, canh=6, mau_=2))
T.ten_mot(mao, 'mao_da')
ra = T.xuat('giun_dat', 'Dựng bằng tools/ho_hap_giun.py · hình minh hoạ', .06); T.ghi_duong(ra, D_)
