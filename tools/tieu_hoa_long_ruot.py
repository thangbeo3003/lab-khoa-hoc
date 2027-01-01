"""Một lông ruột bổ dọc giữa các lông ruột nguyên (bài 11-20): tự dựng, hình minh hoạ theo cấu tạo sách nêu (lông ruột, tế bào niêm mạc, vi nhung mao, mạch máu, mạch bạch huyết).
bash tools/chay_blender.sh tools/tieu_hoa_long_ruot.py"""
import math
import random
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tieu_hoa_chung as T  # noqa: E402

s = T.dau(); random.seed(5); B = .0075; lo, hi = (-.56, -.06, -.02), (.56, .42, .98); X, Y, Z = T.o_luoi(lo, hi, B); DAY = .16
uon = .010 * np.sin(X * 23 + Z * 9) + .008 * np.sin(Y * 27 - Z * 13 + 1) + .006 * np.sin(Z * 31 + X * 11)
tam = lambda F, y0=0: np.maximum(F, -(Y - y0))
GIAP = DAY - .012; hop = np.maximum.reduce([np.abs(X) - .53, Z - GIAP, -Z, Y - .38, -Y]); BEN = [(-.31, .055, .115, .74), (.315, .06, .112, .69), (-.155, .235, .10, .80), (.15, .25, .10, .84), (-.465, .125, .10, .66), (.468, .13, .098, .72), (0, .33, .09, .70)]  # hai cái ngoài cùng đứng gần phía trước: để lùi sâu thì lộ đáy phẳng ở mép khối, bắt đèn thành ô sáng vuông
F = np.maximum(np.minimum(hop, 9), 0) * 0 + 9
for x, y, r, c in BEN: F = T.noi_muot(F, T.bau_sdf([(x, y, DAY - .02, r * 1.02), (x + .012, y, (DAY + c) / 2, r * .95), (x + .02 * (1 if x < 0 else -1), y, c - r * .8, r * .82)], r, X, Y, Z) + uon * .7, .03)
F = T.noi_muot(F, np.maximum.reduce([np.abs(X) - .53, Z - DAY - .028 - uon * 1.6, DAY - .03 - Z, Y - .38]), .04); F = np.maximum.reduce([F, GIAP - Z, np.abs(X) - .53, Y - .38]); TR = [(0, 0, DAY - .02, .158), (.004, 0, .50, .148), (0, 0, .77, .128)]; ngoai = T.bau_sdf(TR, .15, X, Y, Z) + uon * .55
F = np.maximum(F, -(ngoai - .012)); lr = T.tu_sdf(np.maximum(F, -(Y - .004)), lo, B, 'long_ruot', tam=17000); T.ten_mot(lr, 'long_ruot')
nen = np.maximum(hop, -np.maximum(T.bau_sdf([(0, 0, .11, .11), (0, 0, .9, .11)], .11, X, Y, Z), -1)); T.ten_mot(T.tu_sdf(np.maximum(nen, -(Y - .004)), lo, B, 'thanh_ruot', tam=4500), 'thanh_ruot')
trong = T.bau_sdf([(p[0], p[1], p[2], p[3] - .045) for p in TR], .1, X, Y, Z) + uon * .2; vo = np.maximum.reduce([ngoai, -trong, DAY - .015 - Z]); T.ten_mot(T.tu_sdf(vo, lo, B, 'te_bao', cat_y=0, tam=8500), 'te_bao')
# vi nhung mao: sợi mảnh dựng trên mặt ngoài của lớp tế bào, dày nhất ở mép cắt
def mat(a, z, y):  # điểm trên mặt ngoài theo tia ngang từ trục
    for r in np.arange(.05, .24, .001):
        p = (r * math.cos(a), r * math.sin(a), z); q = (uon_o(*p), sd(*p)); 
        if q[1] + q[0] * .55 > 0: return p
    return None


uon_o = lambda x, y, z: .010 * math.sin(x * 23 + z * 9) + .008 * math.sin(y * 27 - z * 13 + 1) + .006 * math.sin(z * 31 + x * 11)
def sd(x, y, z):
    d = 9
    for a, b in zip(TR, TR[1:]): t = min(1, max(0, (z - a[2]) / (b[2] - a[2]))); q = [a[i] + (b[i] - a[i]) * t for i in range(4)]; d = min(d, math.dist((x, y, z), q[:3]) - q[3])
    return d


soi = []; dinh = TR[-1]
for hang, (goc, buoc) in enumerate(((.02, .0085), (.10, .0105), (.20, .0125), (.34, .017), (.55, .022))):
    for ben in (0, 1):
        z = DAY + .035
        while z < dinh[2]:
            a = goc if ben == 0 else math.pi - goc; p = mat(a, z + random.uniform(-.002, .002), 0)
            if p: n = (math.cos(a), math.sin(a), .10); soi.append((p, tuple(p[i] + n[i] * .021 for i in range(3)), .0028))
            z += buoc
    for k in range(int(math.pi * dinh[3] / buoc)):  # vòm đỉnh
        a = math.pi * (k + .5) / int(math.pi * dinh[3] / buoc); d = (math.cos(a) * math.cos(goc), math.sin(goc) * .999, math.sin(a) * math.cos(goc))
        for r in np.arange(.08, .2, .001):
            p = tuple(dinh[i] + d[i] * r for i in range(3))
            if sd(*p) + uon_o(*p) * .55 > 0: break
        soi.append((p, tuple(p[i] + d[i] * .021 for i in range(3)), .0028))
print('KQ vi nhung mao', len(soi)); T.ten_mot(T.soi_tru(soi, '_vnm', 5), 'vi_nhung_mao')
# mạch: động mạch nhỏ lên bên trái, mạng mao mạch quanh lõi, tĩnh mạch xuống bên phải; mạch bạch huyết ở giữa
DM = [(-.60, -.004, .075), (-.30, -.006, .078), (-.13, -.008, .085), (-.072, -.008, .14), (-.076, -.004, .30), (-.074, 0, .50), (-.064, .004, .68), (-.040, .008, .775)]; TM = [(.040, .008, .775), (.066, .004, .68), (.077, 0, .50), (.078, -.004, .30), (.074, -.008, .14), (.13, -.008, .085), (.30, -.006, .078), (.60, -.004, .075)]
BH = [(0, .004, .735), (.004, 0, .55), (0, -.002, .32), (0, -.006, .16), (.012, -.006, .115), (.06, -.006, .035), (.30, -.004, .028), (.60, -.004, .028)]
mm = [T.ong('_dm', [(*p, r) for p, r in zip(DM, (.017, .017, .016, .014, .012, .011, .010, .009))], .01, canh=14, mau_=8)]; NG = []
for i, z in enumerate((.24, .34, .44, .54, .64, .72)):
    for y_ in (.042, -.018): P = [(-.074, 0, z - .012), (-.045, y_ * .8, z + .008), (0, y_ * 1.25, z + .018 * (1 if i % 2 else .3)), (.045, y_ * .8, z + .005), (.077, 0, z - .012)]; NG.append(P); mm.append(T.ong('_n', [(*p, .0062) for p in P], .006, canh=8, mau_=5))
P = [(-.040, .008, .775), (0, .004, .792), (.040, .008, .775)]; NG.append(P); mm.append(T.ong('_n', [(*p, .008) for p in P], .008, canh=10, mau_=6)); T.ten_mot(mm, 'mao_mach')
T.ten_mot(T.ong('tinh_mach', [(*p, r) for p, r in zip(TM, (.009, .011, .013, .014, .016, .018, .019, .019))], .01, canh=14, mau_=8), 'tinh_mach'); T.ten_mot(T.ong('bach_huyet', [(*p, r) for p, r in zip(BH, (.017, .023, .024, .021, .018, .016, .016, .016))], .02, canh=16, mau_=8), 'bach_huyet')
ra = T.xuat('long_ruot', 'Dựng bằng tools/tieu_hoa_long_ruot.py · hình minh hoạ', .001); T.ghi_duong(ra, dict(dm=DM, tm=TM, bh=BH, **{'ng%d' % i: p for i, p in enumerate(NG)}))
