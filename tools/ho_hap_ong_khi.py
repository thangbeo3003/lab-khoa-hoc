"""Cận cảnh một lỗ thở và nhánh ống khí của côn trùng, bổ dọc (bài 11-21): lỗ thở có van → ống lớn → ống nhỏ → ống tận áp vào tế bào. Tự dựng, minh hoạ.   bash tools/chay_blender.sh tools/ho_hap_ong_khi.py"""
import math
import random
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ho_hap_chung as T  # noqa: E402

random.seed(4); s = T.dau(); B = .0068; lo, hi = (-.56, -.06, -.04), (.56, .26, .70); X, Y, Z = T.o_luoi(lo, hi, B); uon = .005 * np.sin(X * 23 + Z * 17) + .004 * np.sin(Y * 27 + Z * 31)
ZT = .37; XV = -.40  # tâm lỗ thở, vị trí tấm vỏ
# vỏ kitin đứng bên trái, có lỗ phễu
vo = np.maximum(np.abs(X - XV - .02 * np.cos((Z - ZT) * 4)) - .045, np.maximum(np.abs(Z - ZT) - .30, Y - .20)); ph = np.sqrt(Y ** 2 + (Z - ZT) ** 2) - (.062 + .25 * np.maximum(0, XV - .005 - X) + .10 * np.maximum(0, X - XV)); vo = np.maximum(vo + uon, -ph); T.ten_mot(T.tu_sdf(vo, lo, B, 'vo_cung', cat_y=0, tam=7000), 'vo_cung')
# hai lá van ở mặt trong của vỏ, đang mở
la = lambda k: np.maximum(np.sqrt(((X - XV - .075) * math.cos(.3) + k * (Z - ZT - k * .060) * math.sin(.3)) ** 2 / 9 + (-(X - XV - .075) * k * math.sin(.3) + (Z - ZT - k * .060) * math.cos(.3)) ** 2) - .0125, np.abs(Y) - .050)  # gốc lá bám mép lỗ, đầu lá không chạm thành ống
T.ten_mot(T.tu_sdf(np.minimum(la(1), la(-1)), lo, B, 'van', cat_y=0, tam=1600), 'van')
# ống khí lớn bổ dọc, thành có gờ xoắn giữ ống không xẹp
TAM = [(XV + .04, 0, ZT), (-.24, 0, ZT), (-.10, 0, ZT + .012), (.02, 0, ZT)]; q = np.clip((X - XV) / .42, 0, 1); zt = ZT + .012 * np.sin(np.clip((X + .3) / .3, 0, 1) * math.pi); d = np.sqrt(Y ** 2 + (Z - zt) ** 2); R = .088 - .012 * q; go = .0065 * np.clip(np.sin(X * 150 + np.arctan2(Y, Z - zt)) * 2, -1, 1)
RE = {'a': [(-.03, 0, ZT + .02), (.06, 0, ZT + .10), (.15, .0, ZT + .165), (.225, 0, ZT + .195)], 'b': [(-.03, 0, ZT), (.08, 0, ZT + .005), (.18, 0, ZT - .01), (.225, 0, ZT - .005)], 'c': [(-.03, 0, ZT - .02), (.05, 0, ZT - .10), (.14, 0, ZT - .175), (.220, 0, ZT - .210)]}
bong = np.sqrt((X - .0) ** 2 + Y ** 2 + (Z - ZT) ** 2); trong_ = np.minimum(np.maximum(d - R, X), bong - .077); nh = np.full(X.shape, 9., np.float32)
for P in RE.values(): nh = np.minimum(nh, T.bau_sdf([(*p, r) for p, r in zip(P, (.050, .044, .036, .024))], .04, X, Y, Z))
lon = np.maximum.reduce([np.minimum(np.maximum(d - R - .018 - go, X + .01), T.noi_muot(np.minimum(np.maximum(d - R - .015, X), bong - .092), nh - .014, .02) + 9 * (X < -.02)), -np.minimum(trong_, nh), XV + .052 - X]); nho_ = np.maximum.reduce([nh - .013 - .0035 * np.sin(X * 230) * (X > .05), -nh, X - .300, .0 - X, -trong_])
ca = T.ten_mot(T.tu_sdf(np.minimum(lon, nho_), lo, B, 'ong_lon', cat_y=0, tam=15000), 'ong_lon'); T.xen(ca, ((.055, 0, 0), (1, 0, 0))); sau_ = T.ban_sao(ca); T.cat(ca, lambda x, y, z: x < .055); T.cat(sau_, lambda x, y, z: x >= .055); T.dat_vl(sau_, 'ong_nho')
# tế bào cơ: khối tròn cạnh xếp kín bên phải; ống tận len vào khe và áp lên mặt tế bào
TB = []; F = np.full(X.shape, 9., np.float32)
for i, x in enumerate((.335, .47)):
    for j in range(4):
        z = .075 + j * .175 + (i % 2) * .045; TB.append((x, z)); F = np.minimum(F, np.sqrt(np.maximum(np.abs(X - x) - .034, 0) ** 2 + np.maximum(np.abs(Y - .055) - .06, 0) ** 2 + np.maximum(np.abs(Z - z) - .050, 0) ** 2) - .029)
T.ten_mot(T.tu_sdf(np.maximum(F + uon * .8, Z - .68), lo, B, 'te_bao', cat_y=0, tam=9000), 'te_bao')
D_ = {}; tan = []; DAU = {k: P[-1] for k, P in RE.items()}
DICH = {'a': [(.300, .60), (.385, .665), (.300, .50), (.40, .51)], 'b': [(.300, .43), (.402, .43), (.300, .33), (.402, .30)], 'c': [(.300, .16), (.402, .235), (.300, .06), (.402, .07)]}
for k, L in DICH.items():
    p = DAU[k]
    for i, (x, z) in enumerate(L):
        y = -.026; m = ((p[0] + .268) / 2 + .004, -.012, p[2] + (z - p[2]) * .55); Pt = [(p[0] - .012, 0, p[2], .0155), (*m, .0125), (.276, y, z + (.012 if i % 2 else 0), .0105)]
        if x > .35: Pt += [(.335, y - .012, z + .004, .0098), (x, y - .004, z, .009), (x + .05, y - .006, z - .012, .0075)]
        else: Pt += [(x + .02, y - .010, z, .009), (x + .06, y - .012, z - .014, .0075)]
        tan.append(T.ong('_t', Pt, .012, canh=8, mau_=4)); D_['t_%s%d' % (k, i)] = [(XV - .13, 0, ZT + (i - 1.5) * .02), (XV, 0, ZT), (XV + .10, 0, ZT), *[(a[0], -.005, a[2]) for a in RE[k]][0:3], *[q_[:3] for q_ in Pt[1:]]]
T.giam(T.ten_mot(tan, 'ong_tan'), 5000)
ra = T.xuat('ong_khi', 'Dựng bằng tools/ho_hap_ong_khi.py · hình minh hoạ', .0005); T.ghi_duong(ra, D_)
