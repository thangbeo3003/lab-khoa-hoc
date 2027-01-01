"""Lát cắt lá phóng to (bài 11-50): biểu bì, mô giậu có lục lạp, mô xốp, bó mạch, khí khổng mở hoặc khép. Tự dựng, hình minh hoạ.   bash tools/chay_blender.sh tools/quan_he_la.py"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import quan_he_chung as T  # noqa: E402

random.seed(8); V = 'la_cat'; s = T.dau(); B = .0068; lo, hi = (-.72, -.02, -.04), (.72, .30, .86); X, Y, Z = T.o_luoi(lo, hi, B); vien = np.maximum(np.abs(X) - .68, np.maximum(-Y, Y - .27)); KH = (-.36, .34); uon = .003 * np.sin(X * 31 + Z * 19) + .003 * np.sin(Y * 37)


def vien_nang(x, y, z, a, b, c, r):  # khối hộp bo tròn
    return np.sqrt(np.maximum(np.abs(X - x) - a + r, 0) ** 2 + np.maximum(np.abs(Y - y) - b + r, 0) ** 2 + np.maximum(np.abs(Z - z) - c + r, 0) ** 2) - r


def cat_truoc(F): return np.maximum(F, -Y)


# biểu bì trên và dưới: hàng tế bào dẹt khít nhau
F = np.full(X.shape, 9., np.float32)
for z, dem in ((.765, None), (.045, KH)):
    for j, y in enumerate((.03, .15, .26)):
        x = -.66 + .04 * j
        while x < .70:
            w = random.uniform(.060, .078)
            if x + w < .672 and (dem is None or min(abs(x + w / 2 - k) for k in KH) > .100): F = np.minimum(F, vien_nang(x + w / 2, y, z + random.uniform(-.004, .004), w / 2 + .004, .062, .034, .022))
            x += w
F = np.where(Y < .062, np.maximum(F, -(F + .0095)), F); T.ten_mot(T.tu_sdf(np.maximum(cat_truoc(F + uon * .6), vien), lo, B, 'bieu_bi', cat_y=0, tam=9000), 'bieu_bi')
# mô giậu: hai hàng tế bào dài đứng sát nhau; cắt mở mặt trước nên thấy lục lạp bên trong
F = np.full(X.shape, 9., np.float32); O = []
for j, y in enumerate((.020, .125, .225)):
    for i in range(16):
        x = -.635 + i * .0845 + (.042 if j == 1 else 0); z = .600 + random.uniform(-.006, .006); c = .122 + random.uniform(-.008, .006)
        if x < .67: F = np.minimum(F, vien_nang(x, y, z, .0385, .050, c, .036)); O.append((x, y, z, .0385, c))
vo = np.maximum(F, -(F + .0095)); T.ten_mot(T.tu_sdf(np.maximum(cat_truoc(np.where(Y < .075, vo, F)), vien), lo, B, 'mo_giau', cat_y=0, tam=13000), 'mo_giau')
# bó mạch ở giữa: gỗ phía trên, rây phía dưới
def ong_rong(x, z, r, n=30):  # ống rỗng, thấy lòng ống ở mặt cắt
    vo = [(r, -.004), (r, .26), (r * .68, .10), (r * .68, -.004)]; P = [(x + q * math.cos(2 * math.pi * i / n), y, z + q * math.sin(2 * math.pi * i / n)) for q, y in vo for i in range(n)]; M = [(k * n + i, k * n + (i + 1) % n, ((k + 1) % 4) * n + (i + 1) % n, ((k + 1) % 4) * n + i) for k in range(4) if k != 1 for i in range(n)] + [tuple(range(2 * n, 3 * n))]  # đáy ống ở sâu .10, không nhìn xuyên ra nền
    m = bpy.data.meshes.new('_o'); m.from_pydata(P, [], M); m.validate(); o = bpy.data.objects.new('_o', m); s.collection.objects.link(o); return o


XM = -.01; ZM = .318; go = [ong_rong(XM + dx, ZM + dz, r) for dx, dz, r in ((-.040, .040, .027), (.018, .046, .029), (-.014, .088, .021), (.062, .066, .019))]; ray = [ong_rong(XM + dx, ZM + dz, r) for dx, dz, r in ((-.046, -.022, .020), (-.002, -.018, .022), (.042, -.016, .020), (-.022, -.053, .0145), (.022, -.052, .0150))]
T.ten_mot(go, 'go_la'); T.ten_mot(ray, 'ray_la')
# mô xốp: tế bào tròn méo, chừa khoang khí trên mỗi khí khổng
F = np.full(X.shape, 9., np.float32); XOP = []; thu = 0
for i in range(11):  # tế bào bao bó mạch: một vòng ôm sát gỗ và rây
    g = i / 11 * 2 * math.pi + .28; x, z = XM + .008 + math.cos(g) * .126, ZM + .014 + math.sin(g) * .122
    for y in (.018, .13, .24): XOP.append((x, y, z, .041)); F = T.noi_muot(F, np.sqrt((X - x) ** 2 + (Y - y) ** 2 + (Z - z) ** 2) - .041, .006)
while len(XOP) < 112 and thu < 14000:
    thu += 1; r = random.uniform(.040, .060); x, y, z = random.uniform(-.64, .64), random.choice((.018, .10, .19, .25)) + random.uniform(-.01, .01), random.uniform(.122, .435)
    if any(math.hypot(x - k, (z - .10) * .62) < .115 + r * .4 and y < .20 for k in KH) or (math.hypot(x - XM - .008, z - ZM - .014) < .150 + r * .8): continue
    if any((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2 < ((r + q) * .90) ** 2 for a, b, c, q in XOP): continue
    XOP.append((x, y, z, r)); e = random.uniform(.8, 1.2); F = T.noi_muot(F, np.sqrt(((X - x) / e) ** 2 + (Y - y) ** 2 + ((Z - z) * e) ** 2) - r, .012)
F = F + uon * 1.2; vo = np.maximum(F, -(F + .0090)); T.ten_mot(T.tu_sdf(np.maximum(cat_truoc(np.where(Y < .055, vo, F)), vien), lo, B, 'mo_xop', cat_y=0, tam=11000), 'mo_xop')
# lục lạp: hạt bầu dục xanh sẫm, dày ở mô giậu, thưa ở mô xốp
LL = []


def hat(x, y, z, a, b, c, xoay):
    if math.hypot(x - XM, z - ZM - .014) < .110: return  # không đâm vào bó mạch
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=5, radius=1, location=(0, 0, 0)); o = bpy.context.view_layer.objects.active
    for p in o.data.vertices: u, w = p.co.x * a, p.co.z * c; p.co = (x + u * math.cos(xoay) - w * math.sin(xoay), y + p.co.y * b, z + u * math.sin(xoay) + w * math.cos(xoay))
    LL.append(o)


for x, y, z, a, c in O:
    if y > .05: continue
    for k in range(5):
        for d in (-1, 1): hat(x + d * (a - .0185), random.uniform(.004, .016), z - c * .74 + k * c * .37 + random.uniform(-.006, .006), .0072, .0085, .0150, random.uniform(-.2, .2))
for x, y, z, r in XOP:
    if y > .05: continue
    for k in range(4): g = k * 1.57 + random.uniform(-.4, .4); hat(x + math.cos(g) * (r - .019), .010, z + math.sin(g) * (r - .019), .0070, .0080, .0135, g)
T.ten_mot(LL, 'luc_lap')
# khí khổng: hai tế bào hạt đậu, cắt ngang; trạng thái mở và khép là hai mảnh thay nhau
for ten, he, rx, rz in (('kk_mo', .0265, .030, .036), ('kk_khep', .0025, .032, .032)):
    F = np.full(X.shape, 9., np.float32)
    for x in KH:
        for d in (-1, 1):
            cx = x + d * (he + rx + .010 * np.clip((Y - .03) / .12, 0, 1) * (-1 if ten == 'kk_mo' else 0) * d * 0); F = np.minimum(F, (np.sqrt(((X - cx) / rx) ** 2 + ((Z - .042) / rz) ** 2) - 1) * min(rx, rz))
    F = np.maximum(F, Y - .13); T.ten_mot(T.tu_sdf(np.maximum(cat_truoc(F + uon * .3), vien), lo, B, ten, cat_y=0, tam=1800), ten)
D = {}
for t, x, d in (('t', KH[0], 1), ('p', KH[1], -1)):
    D['co2_' + t] = [(x - .05, -.012, -.09), (x, -.012, -.02), (x, -.012, .042), (x + .012, -.012, .12), (x + .02 * d, -.012, .24), (x - .055 * d, -.012, .37), (x - .042 * d, -.012, .45), (x - .040 * d, -.012, .56)]
    D['o2_' + t] = [(x + .085 * d, -.012, .60), (x + .082 * d, -.012, .47), (x + .070 * d, -.012, .38), (x + .045 * d, -.012, .22), (x + .012, -.012, .11), (x, -.012, .042), (x, -.012, -.02), (x + .06, -.012, -.09)]
    D['nuoc_' + t] = [(XM - d * .03, -.012, ZM + .04), (XM - d * .13, -.012, ZM + .03), (x + .15 * d, -.012, .25), (x + .06 * d, -.012, .15), (x, -.012, .10), (x, -.012, .042), (x, -.012, -.02), (x - .10 * d, -.012, -.09)]
    D['duong_' + t] = [(XM - d * .24, -.012, .56), (XM - d * .22, -.012, .46), (XM - d * .12, -.012, ZM + .03), (XM - d * .04, -.012, ZM - .02)]
ra = T.xuat(V, 'Dựng bằng tools/quan_he_la.py · hình minh hoạ', .0004); T.ghi_duong(ra, D)
