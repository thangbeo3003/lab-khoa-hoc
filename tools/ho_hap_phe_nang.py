"""Một chùm phế nang bổ dọc, mao mạch bao quanh (bài 11-21): tự dựng, hình minh hoạ theo cấu tạo sách nêu.   bash tools/chay_blender.sh tools/ho_hap_phe_nang.py"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ho_hap_chung as T  # noqa: E402

s = T.dau(); B = .0068; lo, hi = (-.60, -.03, -.06), (.60, .40, 1.04); X, Y, Z = T.o_luoi(lo, hi, B)
uon = .006 * np.sin(X * 21 + Z * 11) + .005 * np.sin(Y * 25 - Z * 17 + 1)
CAU = [(-.188, 0, .575, .120), (.186, 0, .560, .124), (-.226, 0, .335, .130), (.228, 0, .318, .128), (-.148, 0, .120, .122), (.140, 0, .108, .126), (-.10, .20, .52, .12), (.13, .20, .46, .12), (-.17, .21, .28, .12), (.02, .22, .27, .125), (.21, .20, .27, .11)]
ONG = [(0, 0, 1.10, .060), (0, 0, .74, .060)]; TUI = [(0, 0, .72, .078), (.004, 0, .52, .098), (0, 0, .30, .108), (0, 0, .20, .10)]
cau = lambda x, y, z, r: np.sqrt((X - x) ** 2 + (Y - y) ** 2 + (Z - z) ** 2) - r
trong = T.bau_sdf(TUI, .1, X, Y, Z)
for c in CAU: trong = T.noi_muot(trong, cau(*c), .019)
trong = trong + uon * .6; DAY = .017; ngoai = trong - DAY; rong_ = T.bau_sdf(TUI, .1, X, Y, Z)
for c in CAU[:6]: rong_ = T.noi_muot(rong_, cau(*c), .075)
ngoai = np.minimum(ngoai, np.maximum(rong_ - DAY * .6, .03 - Y))
for x_, z_ in ((-.12, .455), (.127, .434), (.10, .166), (-.12, .20)): ngoai = np.minimum(ngoai, cau(x_, .062, z_, .052))
ngoai = np.maximum(ngoai, -trong + 0 * X - 9 * (trong > 0)); tieu = T.bau_sdf(ONG, .06, X, Y, Z)
vo = np.maximum.reduce([ngoai, -np.minimum(trong, tieu), Z - .755]); T.ten_mot(T.tu_sdf(vo, lo, B, 'thanh_pn', cat_y=0, tam=17000), 'thanh_pn')
goc = np.arctan2(Y, X); van_ = .0045 * np.sin(Z * 62 + goc * 1.0); tq = np.maximum.reduce([tieu - .034 - van_, -tieu, .735 - Z, Z - 1.0]); T.ten_mot(T.tu_sdf(tq, lo, B, 'tieu_pq', cat_y=0, tam=5000), 'tieu_pq')
# chùm nguyên bên cạnh, lùi ra sau
F = np.full(X.shape, 9., np.float32)
for x, y, z, r in ((-.47, .20, .62, .10), (-.478, .22, .44, .11), (-.46, .24, .25, .10), (-.38, .27, .10, .10), (-.36, .24, .74, .09), (.47, .20, .60, .11), (.478, .22, .40, .11), (.45, .24, .22, .11), (.33, .27, .08, .10), (.36, .24, .73, .09), (-.33, .30, .42, .11), (.33, .30, .45, .11)): F = T.noi_muot(F, cau(x, y, z, r), .018)
F = np.maximum(F + uon * .6, -(ngoai - .035)); T.ten_mot(T.tu_sdf(np.maximum(F, Y - .36), lo, B, 'pn_ben', tam=9000), 'pn_ben')
# ---------- mao mạch ôm mặt ngoài thành phế nang ----------
def sd(p):  # khoảng cách tới mặt ngoài tại một điểm: nội suy ba chiều
    q = np.array([(p[i] - lo[i]) / B for i in range(3)]); q = np.clip(q, 0, np.array(ngoai.shape) - 1.001); a = q.astype(int); f = q - a; k = ngoai[a[0]:a[0] + 2, a[1]:a[1] + 2, a[2]:a[2] + 2]
    return float(np.einsum('ijk,i,j,k', k, [1 - f[0], f[0]], [1 - f[1], f[1]], [1 - f[2], f[2]]))


def vien(y, cach):  # đường viền ngoài ở lát cắt y, đi từ trên trái, vòng dưới, lên trên phải
    P = []
    for g in np.linspace(math.radians(112), math.radians(428), 150):
        r = next((r for r in np.arange(.62, .05, -.004) if sd((math.cos(g) * r, y, .38 + math.sin(g) * r)) < cach), None)
        if r: P.append((math.cos(g) * r, y, .38 + math.sin(g) * r))
    P = np.array(P); K = np.array([.25, .5, .25])
    for _ in range(3): P[1:-1] = K[0] * P[:-2] + K[1] * P[1:-1] + K[2] * P[2:]
    return P


V0 = vien(.004, .020); n = len(V0); a, b = int(n * .36), int(n * .64); DEN = [(-.115, -.004, 1.0), (-.112, -.002, .88), (-.118, 0, .78)]; DI = [(.118, 0, .78), (.112, -.002, .88), (.115, -.004, 1.0)]
P0 = [*DEN, *map(tuple, V0[4:a + 1:4])]; P1 = [*map(tuple, V0[a - a % 4 + (4 if a % 4 else 0) - 4:b + 1:4])]; P2 = [*map(tuple, V0[a - a % 4 + (4 if a % 4 else 0) - 4 + ((b - (a - a % 4 + (4 if a % 4 else 0) - 4)) // 4) * 4:n - 4:4]), *DI]; r_ = lambda P, r: [(*p, r) for p in P]
den = [T.ong('_a', r_(P0, .0165), .016, canh=12, mau_=3)]; giua = [T.ong('_a', r_(P1, .0165), .016, canh=12, mau_=3)]; di = [T.ong('_a', r_(P2, .0165), .016, canh=12, mau_=3)]
CH = lambda z, x: 'den' if x < -.12 and z > .16 else 'di' if x > .12 and z > .16 else 'giua'; NH = {'den': den, 'giua': giua, 'di': di}
for y in (.085, .17):  # các lát sau: ôm lưng phế nang, nối nhau bằng cung ngang
    W = vien(y, .011); L = []
    for p in W[::4]:
        k = CH(p[2], p[0])
        if L and L[-1][0] != k: L[-1][1].append(tuple(p)); L.append((k, [tuple(p)]))
        elif L: L[-1][1].append(tuple(p))
        else: L.append((k, [tuple(p)]))
    for k, P in L:
        if len(P) > 1: NH[k].append(T.ong('_b', r_(P, .0098), .009, canh=8, mau_=2))
W1, W2 = vien(.085, .011), vien(.17, .011)
for f in np.linspace(.05, .95, 19): p, q, w = V0[int(f * (n - 1))], W1[int(f * (len(W1) - 1))], W2[int(f * (len(W2) - 1))]; NH[CH(p[2], p[0])].append(T.ong('_c', r_([tuple(p), tuple(q), tuple(w)], .0085), .008, canh=8, mau_=2))
T.ten_mot(den, 'mm_den'); T.ten_mot(giua, 'mm_giua'); T.ten_mot(di, 'mm_di')
for o in s.objects:
    if o.name in ('mm_den', 'mm_giua', 'mm_di'): T.giam(o, 6500)
ra = T.xuat('phe_nang', 'Dựng bằng tools/ho_hap_phe_nang.py · hình minh hoạ', .0008); T.ghi_duong(ra, dict(mau=[*DEN, *map(tuple, V0[4:n - 4:5]), *DI]))
