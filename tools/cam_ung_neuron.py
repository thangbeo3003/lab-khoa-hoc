"""Hai neuron đặt cạnh nhau (bài 11-05): trên có bao myelin, dưới không có. Tự dựng, hình minh hoạ.   bash tools/chay_blender.sh tools/cam_ung_neuron.py"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cam_ung_chung as T  # noqa: E402

random.seed(11); V = 'neuron'; s = T.dau(); B = .0058
def sach(o):  # bỏ các mẩu rời ở đầu sợi nhánh
    p = T.tach_roi(o); p.sort(key=lambda x: -len(x.data.polygons)); lon = [x for x in p if len(x.data.polygons) > 260] or p[:1]; [bpy.data.objects.remove(x) for x in p if x not in lon]; return T.gop(lon, 's') if len(lon) > 1 else lon[0]


def than(cx, cz, k, canh_, id_than, id_nhanh=None, r0=.082):
    """thân neuron nhiều góc, sợi nhánh toả ra và chia nhỏ; phần nhánh xa thân là mảnh riêng"""
    lo, hi = (cx - .30 * k, -.16 * k, cz - .30 * k), (cx + .20 * k, .16 * k, cz + .30 * k); X, Y, Z = T.o_luoi(lo, hi, B); r = np.sqrt((X - cx) ** 2 + (Y * 1.15) ** 2 + (Z - cz) ** 2); F = r - r0 * k; N = []
    for g, dai in canh_:
        P = [(cx, 0, cz, .040 * k)]; a = math.radians(g); x, z, y = cx, cz, 0
        for i in range(1, 7): x += math.cos(a) * dai * k / 6; z += math.sin(a) * dai * k / 6; y += random.uniform(-.014, .014) * k; a += random.uniform(-.20, .20); P.append((x, y, z, k * (.036 * (1 - i / 6) ** 1.3 + .0085)))
        N.append(P)
        for i, d in ((3, .62), (4, -.58), (5, .5)):
            b, (x1, y1, z1, r1) = a + d, P[i]; Q = [(x1, y1, z1, r1 * .8)]
            for j in range(1, 5): x1 += math.cos(b) * .028 * k; z1 += math.sin(b) * .028 * k; y1 += random.uniform(-.008, .008); b += random.uniform(-.22, .22); Q.append((x1, y1, z1, max(.0058, r1 * .8 * (1 - j / 6))))
            N.append(Q)
    for P in N: F = T.noi_muot(F, T.bau_sdf(P, .01, X, Y, Z), .020 * k)
    F = F + .0022 * np.sin(X * 70) * np.sin(Z * 63 + Y * 40)
    if not id_nhanh: return sach(T.tu_sdf(F, lo, B, id_than, tam=8000))
    cat_ = np.sqrt((X - cx) ** 2 + (Z - cz) ** 2) - .128 * k; T.ten_mot(T.tu_sdf(np.maximum(np.maximum(F - .0011, cat_ - .012), .0 - (np.sqrt((X - cx + .004) ** 2 + (Y + .115 * k) ** 2 + (Z - cz) ** 2) - .066 * k)), lo, B, id_than, tam=6500), id_than); return T.ten_mot(T.tu_sdf(np.maximum(F, -cat_ - .012), lo, B, id_nhanh, tam=9000), id_nhanh)


def cuc(x, z, k, huong=1):
    """chuỳ synapse: sợi trục chia nhánh, đầu mỗi nhánh phình ra"""
    L = []
    for d in (.62, .24, -.18, -.58): P = [(x, 0, z, .0125 * k), (x + .055 * k, random.uniform(-.01, .01), z + math.sin(d) * .050 * k, .0095 * k), (x + .115 * k, random.uniform(-.02, .02), z + math.sin(d) * .125 * k, .0082 * k), (x + .150 * k, 0, z + math.sin(d) * .165 * k, .0090 * k)]; L.append(T.ong('_c', P, .01, canh=12)); bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=.0235 * k, location=(P[-1][0] + .012 * k, 0, P[-1][2])); L.append(bpy.context.object)
    return L


# neuron trên: có bao myelin
Z1, Z2 = .46, .0; than(-.56, Z1, 1.0, ((205, .235), (158, .24), (112, .22), (252, .22), (62, .19), (300, .18)), 'nr_than', 'nr_nhanh')
bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=.034, location=(-.562, -.040, Z1)); T.ten_mot(bpy.context.object, 'nr_nhan')
bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=.011, location=(-.570, -.072, Z1 + .006)); T.ten_mot([bpy.data.objects['nr_nhan'], bpy.context.object], 'nr_nhan')
truc = lambda x: Z1 + .016 * math.sin((x + .5) * 5.2); XA, XE = -.475, .555; T.ten_mot(T.ong('nr_truc', [(x, 0, truc(x), .0165 + .014 * max(0, 1 - (x - XA) / .05)) for x in np.linspace(XA, XE, 34)], .016, canh=16, mau_=2), 'nr_truc')
n = 6; d = (XE - XA - .075) / n; EO = [XA + .055 + d * i for i in range(n + 1)]; lo, hi = (XA, -.06, Z1 - .08), (XE + .02, .06, Z1 + .08); X, Y, Z = T.o_luoi(lo, hi, .0050); tz = Z1 + .016 * np.sin((X + .5) * 5.2); q = np.sqrt(Y ** 2 + (Z - tz) ** 2); F = np.full(X.shape, 9., np.float32)
for i in range(n): c = (EO[i] + EO[i + 1]) / 2; u = np.maximum(np.abs(X - c) - (d / 2 - .049), 0); F = np.minimum(F, np.sqrt(u ** 2 + q ** 2) - .0335 - .0014 * np.sin(q * 900))
cua = (EO[3] + EO[4]) / 2; F = np.maximum(F, -np.maximum(np.maximum(np.abs(X - cua) - .040, Y + .002), -(q - .0))); vo = np.maximum(F, -(q - .0185)); T.ten_mot(T.tu_sdf(vo, lo, .0050, 'nr_bao', tam=12000), 'nr_bao')
E_ = []
for x in EO[1:-1]: E_.append(T.ong('_e', [(x - .0140, 0, truc(x - .0140), .0215), (x + .0140, 0, truc(x + .0140), .0215)], .0195, canh=20, mau_=2))
T.ten_mot(E_, 'nr_eo'); T.ten_mot(cuc(XE - .005, truc(XE), 1.0), 'nr_chuy')
# neuron dưới: sợi trục trần, mảnh hơn
truc2 = lambda x: Z2 + .012 * math.sin((x + .5) * 5.6); a = than(-.56, Z2, .62, ((200, .24), (150, .24), (105, .22), (250, .22)), 'nr_tran', r0=.080); T.ten_mot([a, T.ong('_t', [(x, 0, truc2(x), .0105 + .012 * max(0, 1 - (x + .52) / .05)) for x in np.linspace(-.52, XE, 34)], .010, canh=14, mau_=2), *cuc(XE - .005, truc2(XE), .8)], 'nr_tran')
y = -.040; D = {'nhay': [(XA - .03, y, truc(XA))] + [(x, y + .010, truc(x)) for x in EO] + [(XE + .15, y + .01, truc(XE) + .06)], 'lien': [(x, y + .022, truc2(x)) for x in np.linspace(-.545, XE, 24)] + [(XE + .13, y + .015, truc2(XE) + .05)]}
ra = T.xuat(V, 'Dựng bằng tools/cam_ung_neuron.py · hình minh hoạ', .001); T.ghi_duong(ra, D)
