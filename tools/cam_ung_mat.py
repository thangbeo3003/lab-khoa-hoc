"""Cầu mắt cắt đôi (bài 11-05): tự dựng từ các lớp vỏ cầu, hình minh hoạ; bông hoa là vật được nhìn. Trục nhìn nằm ngang, ánh sáng từ trái.   bash tools/chay_blender.sh tools/cam_ung_mat.py"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cam_ung_chung as T  # noqa: E402

random.seed(5); V = 'mat'; s = T.dau(); B = .0060; lo, hi = (-.50, -.012, -.47), (.80, .46, .47); X, Y, Z = T.o_luoi(lo, hi, B); q = np.sqrt(Y ** 2 + Z ** 2); r = np.sqrt(X ** 2 + q ** 2); cc = np.sqrt((X + .205) ** 2 + q ** 2)  # tâm giác mạc
mat_ = np.maximum
def ra_(F, id_, tam, lam=2): return T.ten_mot(T.tu_sdf(F, lo, B, id_, cat_y=0, tam=tam, lam=lam), id_)


# dây thần kinh thị giác ra ở sau, hơi thấp
NX = [(.36, 0, -.075, .052), (.48, .0, -.105, .050), (.62, .0, -.165, .048), (.79, .0, -.215, .047)]; day = T.bau_sdf(NX, .05, X, Y, Z); vo_day = T.bau_sdf([(*p[:3], p[3] + .020) for p in NX], .05, X, Y, Z)
truoc = -.335 - X  # dương ở phần giác mạc
cung = mat_(mat_(np.minimum(r - .420, vo_day), -(r - .392)), truoc); cung = mat_(cung, -T.bau_sdf([(*p[:3], p[3] + .002) for p in NX], .05, X, Y, Z)); ra_(cung, 'mt_cung', 7000)
giac = mat_(mat_(cc - .272, -(cc - .250)), -(truoc + .004)); ra_(giac, 'mt_giac', 3500)
mach = mat_(mat_(r - .390, -(r - .372)), -(X + .235)); mach = mat_(mach, -day); ra_(mach, 'mt_mach', 4500)
vong = mat_(mat_(r - .370, -(r - .346)), -(X + .085)); diem = .010 * np.exp(-((X - .345) ** 2 + (Z - .045) ** 2 + Y ** 2) / .0011); vong = mat_(mat_(vong, -day), -(r - .346 - diem)); ra_(vong, 'mt_vong', 9000)
mong = mat_(np.abs(X + .262 - .05 * (q - .1)) - .0125 - .003 * np.sin(q * 90), mat_(q - .262, .078 - q)); ra_(mong, 'mt_mong', 5000, 1)
goc_ = np.arctan2(Z, Y); mi = np.sqrt(((X + .238) / 1.25) ** 2 + (q - .298) ** 2) - .040 - .007 * np.sin(goc_ * 34); mi = mat_(mi, r - .388); ra_(mi, 'mt_mi', 6000)
ra_(mat_(day, -(r - .349)), 'mt_day', 4000)
the = np.sqrt(((X + .165) / .098) ** 2 + (q / .176) ** 2) - 1; F = the * .098; o = T.tu_sdf(F, lo, B, 'mt_the', cat_y=0, tam=3500); L = [o]  # thuỷ tinh thể cắt đôi, có dây treo
for k in range(11):
    g = math.radians(-90 + 18 * k); 
    for dx in (-.03, .03): L.append(T.ong('_d', [(-.165 + dx * .6, max(.002, math.cos(g) * .172), math.sin(g) * .172, .0022), (-.215 + dx * .6, max(.002, math.cos(g) * .262), math.sin(g) * .262, .0022)], .002, canh=6, mau_=1))
T.ten_mot(L, 'mt_the')
# mạch máu toả trên mặt trong võng mạc, xuất phát từ chỗ dây thần kinh
G = []
def nhanh(th, ph, h, n, b, sau):  # đi trên mặt cầu bán kính .345: th kinh độ quanh trục y, ph độ lệch
    P = []
    for i in range(n):
        x, z = math.cos(ph) * math.cos(th), math.sin(th) * math.cos(ph); P.append((.3445 * x, .3445 * math.sin(ph), .3445 * z, b * (1 - .6 * i / n))); th += math.cos(h) * .085; ph += math.sin(h) * .085; h += random.uniform(-.28, .28)
        if ph < .06: h = abs(h) if math.cos(h) > 0 else math.pi - abs(h); ph = .06
        if sau and i in (n // 3, 2 * n // 3): nhanh(th, ph, h + random.choice((-.8, .8)), n // 2, b * .6, sau - 1)
        if math.cos(th) * math.cos(ph) < -.10: break
    if len(P) > 1: G.append(T.ong('_m', P, .004, canh=8, mau_=2))
for h in (.35, 1.0, 1.7, 2.3, 2.9): nhanh(-.20 + .05 * math.cos(h), .10, h, 15, .0060, 2)
g = T.ten_mot(G, 'mt_mau'); T.giam(g, 7000)
# hai cơ kéo mắt ở trên và dưới
C = [T.ong('_c', [(-.12, .02, d * .418, .010), (.05, .02, d * .432, .026), (.26, .02, d * .415, .034), (.50, .02, d * .345, .032), (.78, .02, d * .300 , .022)], .03, canh=16) for d in (1, -1)]
for c in C: c.data.transform(Matrix.Translation((0, .03, 0)) @ Matrix.Diagonal((1, 1.7, 1, 1)))
T.ten_mot(C, 'mt_co')
# bông hoa ở bên trái: thứ mắt đang nhìn
HX, HZ = -.80, .0; H = [T.ong('_s', [(HX, .05, HZ - .20, .008), (HX + .012, .05, HZ - .06, .008), (HX, .05, HZ + .09, .009)], .008, canh=10)]
for d in (-1, 1): 
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1); o = bpy.context.object; o.data.transform(Matrix.Translation((HX + d * .045, .05, HZ - .085)) @ Matrix.Rotation(math.radians(-d * 38), 4, 'Y') @ Matrix.Diagonal((.018, .010, .070, 1))); H.append(o)
la = T.ten_mot(H, 'mt_la'); H = []
for k in range(6):
    g = 2 * math.pi * k / 6; bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=1); o = bpy.context.object; o.data.transform(Matrix.Translation((HX + math.sin(g) * .052, .035, HZ + .145 + math.cos(g) * .052)) @ Matrix.Rotation(g, 4, 'Y') @ Matrix.Diagonal((.034, .015, .046, 1))); H.append(o)
bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=.030, location=(HX, .022, HZ + .145)); H.append(bpy.context.object); hoa = T.ten_mot(H, 'mt_hoa')
for o in (la, hoa): o.data.transform(Matrix.Translation((HX, 0, 0)) @ Matrix.Diagonal((1.55, 1.3, 1.55, 1)) @ Matrix.Translation((-HX, 0, 0)))
yy = -.016; D = {'tren': [(HX + .09, yy, HZ + .22), (-.58, yy, .125), (-.33, yy, .050), (-.165, yy, .012), (.06, yy, -.055), (.325, yy, -.135)], 'duoi': [(HX + .06, yy, HZ - .24), (-.58, yy, -.125), (-.33, yy, -.050), (-.165, yy, -.012), (.06, yy, .055), (.325, yy, .135)],
     'vt': [(.340, yy, -.135), (.352, yy, -.10), (.372, yy, -.078), (.48, yy, -.105), (.62, yy, -.165), (.79, yy, -.215)], 'vd': [(.340, yy, .135), (.362, yy, .06), (.362, yy, -.02), (.385, yy, -.075), (.48, yy, -.105), (.62, yy, -.165), (.79, yy, -.215)]}
ra = T.xuat(V, 'Dựng bằng tools/cam_ung_mat.py · hình minh hoạ', .06); T.ghi_duong(ra, D)
