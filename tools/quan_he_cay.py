"""Cây cà chua con với thân và đất cắt mở (bài 11-50): lá, cuống của mẫu S48; thân (vẽ to hơn thật), mạch gỗ, mạch rây, rễ, đất tự dựng.   bash tools/chay_blender.sh tools/quan_he_cay.py"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import quan_he_chung as T  # noqa: E402

random.seed(11); V = 'cay'; s = T.dau(); la = T.nap_goc('S48', giu_vl=True); la = T.gop(la, 'la') if len(la) > 1 else la[0]; T.luu_van(V, la, 'la_mau'); T.han(la, .0002); XT, YT = -.05, None
v = np.array([p.co[:] for p in la.data.vertices]); d = v[np.abs(v[:, 0] - XT) < .03]; YT = float(np.median(d[d[:, 2] < .25][:, 1])); la.data.transform(__import__('mathutils').Matrix.Translation((-XT, -YT, 0)))
print('KQ thân', round(YT, 3), T.hop([la])); v = np.array([p.co[:] for p in la.data.vertices])
for z in (.1, .2, .3, .4, .5, .6, .7): q = v[(np.abs(v[:, 2] - z) < .02) & (np.hypot(v[:, 0], v[:, 1]) < .06)]; print('KQ lõi z', z, len(q), q.mean(0).round(3).tolist() if len(q) else None)
T.dat_vl(la, 'la'); T.cat(la, lambda x, y, z: z > .56 or (z > .10 and math.hypot(x, y) > .043))
# ---------- thân cắt mở nửa trước ----------
ZD, B = .60, .0055; lo, hi = (-.10, -.09, -.05), (.10, .09, .66); X, Y, Z = T.o_luoi(lo, hi, B); r = .051 - .014 * np.clip(Z / ZD, 0, 1); q = np.hypot(X, Y); F = np.maximum(q - r, Z - ZD); F = np.minimum(F, np.sqrt(X ** 2 + Y ** 2 + ((Z - ZD) * 1.4) ** 2) - .036)
F = np.maximum(F + .0012 * np.sin(np.arctan2(Y, X) * 14), np.where(Z < ZD - .05, -Y, -Y - (Z - ZD + .05) * 1.6)); go_ = np.hypot(np.abs(X) - .015 + .003 * np.clip(Z / ZD, 0, 1), Y) - .0073; ray_ = np.hypot(np.abs(X) - .033 + .008 * np.clip(Z / ZD, 0, 1), Y) - .0058
F = np.maximum(F, np.where(Z < ZD - .06, -np.minimum(go_, ray_), -9)); T.ten_mot(T.tu_sdf(F, lo, B, 'than_cay', lam=2, tam=8000), 'than_cay')
# ---------- mạch: gỗ ở trong, rây ở ngoài, nối lên cuống lá và xuống rễ ----------
c = la.data.vertices; dinh = [tuple(p.co) for p in c]; canh = {}
for ten, dau in (('p', 1), ('t', -1)): w = v[(v[:, 0] * dau > .30) & (v[:, 2] > .42)]; canh[ten] = w.mean(0); print('KQ tán', ten, canh[ten].round(3), len(w))
R = {}; go, ray = [], []
for ten, d in (('p', 1), ('t', -1)):
    GO = [((.015 - .003 * max(0, z) / ZD) * d, -.002, z) for z in (-.06, .1, .25, .4, .52)] + [(.022 * d, -.002, .585)]; RY = [(.033 * d - .008 * d * max(0, z) / ZD, -.002, z) for z in (-.06, .1, .25, .4, .52)] + [(.032 * d, -.004, .575)]
    go.append(T.ong('_g', [(*p, .0070) for p in GO], .008, canh=14, mau_=4)); ray.append(T.ong('_r', [(*p, .0055) for p in RY], .006, canh=14, mau_=4)); R['go_' + ten] = GO; R['ray_' + ten] = RY
T.ten_mot(go, 'mach_go'); T.ten_mot(ray, 'mach_ray')
# ---------- rễ: rễ cọc, rễ nhánh, lông hút mảnh ----------
re = [T.ong('_c', [(0, 0, .01, .050), (0, -.002, -.05, .040), (.006, -.004, -.14, .026), (-.004, -.004, -.24, .015), (.004, 0, -.33, .005)], .03, canh=36, mau_=8)]; DR = []
for i in range(15):
    a = (i % 2) * 2 - 1; z0 = -.05 - .016 * i; L = random.uniform(.16, .34) * (1 - .03 * i); y1 = random.uniform(-.055, .06); P = [(0, 0, z0), (a * L * .35, y1 * .5, z0 - .030), (a * L * .7, y1, z0 - .045 - random.uniform(0, .03)), (a * L, y1 * 1.1, max(-.35, z0 - .09 - random.uniform(0, .05)))]
    re.append(T.ong('_n', [(*p, k) for p, k in zip(P, (.011, .009, .0065, .003))], .008, canh=9, mau_=5)); DR.append(P)
    for j in range(5):
        t = .3 + .14 * j; k = min(2, int(t * 3)); f = t * 3 - k; m = [P[k][n] * (1 - f) + P[k + 1][n] * f for n in range(3)]; g = random.uniform(-2.6, -.5); l = random.uniform(.03, .065); re.append(T.ong('_h', [(*m, .0036), (m[0] + math.cos(g) * l * .5, m[1] - .006, m[2] + math.sin(g) * l * .5, .003), (m[0] + math.cos(g) * l, m[1] - .008, m[2] + math.sin(g) * l * .9, .0015)], .003, canh=6, mau_=2))
T.ten_mot(re, 're'); R['re_p'] = [DR[2][3], DR[2][2], DR[2][1], (.010, -.004, -.10), (.017, -.002, -.04)]; R['re_t'] = [DR[3][3], DR[3][2], DR[3][1], (-.010, -.004, -.10), (-.017, -.002, -.04)]
# ---------- đất: nửa khối sau, mặt trước lõm theo bộ rễ ----------
B = .0088; lo, hi = (-.47, -.05, -.42), (.47, .30, .05); X, Y, Z = T.o_luoi(lo, hi, B); hat = .006 * np.sin(X * 47 + Z * 23) * np.sin(Z * 53 - Y * 31) + .004 * np.sin(X * 97 + Y * 61) * np.sin(Z * 89); mat = .008 * np.sin(X * 13 + 1) + .006 * np.sin(Y * 19 + X * 7)
F = np.maximum.reduce([Z - mat, (np.hypot(X * .62, np.maximum(Y, 0)) - .27), .060 - Y - .02 * np.sin(X * 6), -.385 - Z]); F = np.maximum(F + hat, -(np.hypot(X, Y) - .058)); T.ten_mot(T.tu_sdf(F, lo, B, 'dat', lam=1, tam=8000), 'dat')
T.giam(bpy.data.objects['la'], 9000); T.giam(bpy.data.objects['re'], 10500)
R['la_p'] = [(.036, -.004, .575), (canh['p'][0] * .45, -.02, .62), tuple(canh['p'])]; R['la_t'] = [(-.036, -.004, .575), (canh['t'][0] * .45, -.02, .60), tuple(canh['t'])]
ra = T.xuat(V, 'S48 (CC BY 4.0) + thân, mạch, rễ, đất tự dựng', .35, giu_uv=True); T.ghi_duong(ra, {k: [tuple(float(x) for x in p) for p in P] for k, P in R.items()})
