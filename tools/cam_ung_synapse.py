"""Synapse hoá học cắt mở (bài 11-05): chuỳ synapse có túi và ti thể, khe, tế bào sau có thụ thể. Tự dựng, hình minh hoạ.   bash tools/chay_blender.sh tools/cam_ung_synapse.py"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cam_ung_chung as T  # noqa: E402

random.seed(21); V = 'synapse'; s = T.dau(); B = .0074; lo, hi = (-.66, -.02, -.02), (.66, .36, 1.02); X, Y, Z = T.o_luoi(lo, hi, B); uon = .003 * np.sin(X * 23 + Z * 17) + .003 * np.sin(Y * 31 + X * 11)
def ra_(F, id_, tam): return T.ten_mot(T.tu_sdf(F, lo, B, id_, cat_y=0, tam=tam), id_)


# chuỳ synapse: sợi trục từ trên xuống, phình ra, đáy phẳng
R = 1.05; than = np.sqrt((X / .40) ** 2 + (Y / .31) ** 2 + ((Z - .66) / .27) ** 2) - 1; than = than * .27; than = T.noi_muot(than, np.maximum(np.sqrt((X / 1.15) ** 2 + Y ** 2) - .115, .70 - Z), .10); than = np.maximum(than, .462 - Z + .010 * np.cos(X * 6)) + uon; vo = np.maximum(than, -(than + .020)); ra_(np.maximum(vo, Z - 1.0), 'sn_chuy', 15000)
# màng tế bào sau: mặt trên có nếp, phía dưới liền khối
mat_ = .335 + .012 * np.cos(X * 8) + uon; F = np.sqrt(np.maximum(np.abs(X) - .62 + .10, 0) ** 2 + np.maximum(Y - .31 + .06, 0) ** 2 + np.maximum(np.where(Z > .20, Z - mat_ + .10, .10 - Z), 0) ** 2) - .10 + 0 * Y; F = np.maximum(F, -(F + .022)); ra_(F, 'sn_sau', 14000)
# túi chứa chất trung gian: phần lớn nguyên quả, vài túi bị cắt mở thấy hạt bên trong; ba túi đã nằm sát màng
TUI = [(-.21, .030, .508), (0, .030, .508), (.21, .030, .508)]; thu = 0
while len(TUI) < 34 and thu < 9000:
    thu += 1; x, y, z = random.uniform(-.33, .33), random.uniform(.03, .22), random.uniform(.50, .82)
    if (x / .335) ** 2 + (y / .255) ** 2 + ((z - .66) / .20) ** 2 > 1 or z < .505 or any((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2 < .070 ** 2 for a, b, c in TUI) or math.hypot((x + .20) / 1.7, (z - .70)) < .090 and y < .16 or math.hypot((x - .19) / 1.7, (z - .755)) < .080 and y < .16: continue
    TUI.append((x, y, z))
L = []
for x, y, z in TUI: bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=.034, location=(x, y, z)); L.append(bpy.context.object)
T.ten_mot(L, 'sn_tui')
# hai ti thể cắt dọc, thấy các nếp gấp bên trong
def ti(cx, cz, k, xoay):
    u, w = (X - cx) * math.cos(xoay) + (Z - cz) * math.sin(xoay), -(X - cx) * math.sin(xoay) + (Z - cz) * math.cos(xoay); v = Y - .002; F = np.sqrt(np.maximum(np.abs(u) - .070 * k, 0) ** 2 + v ** 2 + w ** 2) - .050 * k; nep = np.minimum(np.abs(((u / (.030 * k)) % 1) - .5) * .030 * k - .0052, 9); nep = np.maximum(nep, np.where((np.floor(u / (.030 * k)) % 2) == 0, w - .022 * k, -w - .022 * k)); return np.minimum(np.maximum(F, -(F + .0115)), np.maximum(F, nep))
ra_(np.minimum(ti(-.20, .70, 1.0, .35), ti(.19, .755, .86, -.45)), 'sn_ti', 9000)
def kenh(x, y, z, k=1., nghieng=0.):  # kênh trên màng: hai nửa ôm một lỗ
    ds = []
    for d in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=1); o = bpy.context.object; o.data.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(nghieng, 4, 'Y') @ Matrix.Translation((d * .0185 * k, 0, 0)) @ Matrix.Rotation(d * .16, 4, 'Y') @ Matrix.Diagonal((.0135 * k, .022 * k, .036 * k, 1))); ds.append(o)
    return ds
T.ten_mot([o for x, g in ((-.352, -.55), (.352, .55)) for o in kenh(x, .012, .565, 1.1, math.pi / 2 + g)], 'sn_kenh')
TH = [-.42, -.21, 0, .21, .42]; T.ten_mot([o for x in TH for o in kenh(x, .010, .335 + .012 * math.cos(x * 8) + .004, 1.15)], 'sn_thu')
# enzyme phân huỷ nằm trong khe
E_ = []
for x in (-.315, -.105, .105, .315):
    for a, b, r in ((0, 0, .0145), (.017, .006, .0115), (-.012, .012, .0105)): bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=r, location=(x + a, .012, .386 + b)); E_.append(bpy.context.object)
T.ten_mot(E_, 'sn_enzim')
y = -.028; D = {'xung': [(-.128, y, 1.0), (-.150, y, .92), (-.250, y, .84), (-.365, y, .745), (-.402, y, .66)], 'xung2': [(.128, y, 1.0), (.150, y, .92), (.250, y, .84), (.365, y, .745), (.402, y, .66)], 'ca0': [(-.54, y, .47), (-.44, y, .52), (-.352, y, .565), (-.29, y, .59), (-.24, y, .575)], 'ca1': [(.54, y, .47), (.44, y, .52), (.352, y, .565), (.29, y, .59), (.24, y, .575)]}
for i, x in enumerate(TUI[:3]): D['ach%d' % i] = [(x[0], y, .515), (x[0], y, .462), (x[0], y, .415), (x[0], y, .372)]; D['ve%d' % i] = [(x[0], y, .375), (x[0] - .06, y, .392), (x[0] - .098, y, .392), (x[0] - .075, y, .44), (x[0] - .055, y, .50)]
for i, x in enumerate(TH): D['na%d' % i] = [(x + .035, y, .425), (x, y, .392), (x, y, .335), (x, y, .27), (x + .02, y, .22)]
D['sau0'] = [(0, y, .19), (-.20, y, .175), (-.40, y, .18), (-.585, y, .19)]; D['sau1'] = [(0, y, .19), (.20, y, .175), (.40, y, .18), (.585, y, .19)]
ra = T.xuat(V, 'Dựng bằng tools/cam_ung_synapse.py · hình minh hoạ', .000002); T.ghi_duong(ra, D)
