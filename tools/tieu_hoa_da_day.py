"""Dạ dày cắt mở (bài 11-20): mẫu S07 giữ vân gốc, tách sáu mảnh theo màu vân và vị trí, thêm năm hình đích cho sóng co.
bash tools/chay_blender.sh tools/tieu_hoa_da_day.py"""
import math
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tieu_hoa_chung as T  # noqa: E402

s = T.dau(); o = T.nap_goc('S07', giu_vl=True)[0]; ra = T.KHO / 'vat_mau/da_day'; ra.mkdir(parents=True, exist_ok=True); anh = {}
for n in o.data.materials[0].node_tree.nodes:
    if n.type == 'TEX_IMAGE': k = 'goc_mau' if n.outputs[0].links[0].to_socket.name == 'Base Color' else 'goc_noi'; anh[k] = n.image; n.image.filepath_raw = str(ra / (k + '.png')); n.image.file_format = 'PNG'; n.image.save()
a = np.array(anh['goc_mau'].pixels[:], np.float32).reshape(anh['goc_mau'].size[1], anh['goc_mau'].size[0], -1)[..., :3]; H, W = a.shape[:2]
T.han(o, .0004); o.data.transform(Matrix.Rotation(math.radians(-90), 4, 'Z')); me = o.data; bm = bmesh.new(); bm.from_mesh(me)
for co, no in (((.045, 0, 0), (1, 0, 0)), ((-.118, 0, 0), (1, 0, 0)), ((-.078, 0, 0), (1, 0, 0)), ((0, 0, .175), (0, 0, 1)), ((0, 0, .568), (0, 0, 1)), ((.008, 0, .677), (-.49, 0, 1)), ((.032, 0, 0), (1, 0, 0))): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=co, plane_no=no)  # đường ranh thẳng giữa các mảnh
bm.to_mesh(me); bm.free(); uv = me.uv_layers[0].data; nhan = []
for p in me.polygons:
    q = [uv[i].uv for i in p.loop_indices]; cc = np.mean([a[int(min(.9999, max(0, u.y % 1)) * H), int(min(.9999, max(0, u.x % 1)) * W)] for u in [*q, sum(q, q[0] * 0) / len(q)]], 0); x, y, z = p.center; do = cc[1] / max(.01, cc[0]); ngoai = do > .50
    if x < .032 and z - .49 * x > .6731: i = 'thuc_quan'
    elif x < .046 and z - .49 * x > .6731 and z < .84: i = 'long_da_day'  # trong cửa sổ cắt: luôn là lòng dạ dày
    elif (x < -.118 and z < .52) or z < .175: i = 'ta_trang'
    elif x < -.078 and z < .47: i = 'mon_vi'
    elif y > .004 and ngoai: i = 'vo_ngoai'
    elif z > .568 and y < -.002: i = 'vo_ngoai'
    elif y < -.006 and z > .28: i = 'lop_co'
    else: i = 'vo_ngoai' if ngoai else 'long_da_day'
    nhan.append(i)
# gọn ranh: mặt lẻ theo số đông của các mặt kề
me.update(); canh = {}
for p in me.polygons:
    for e in p.edge_keys: canh.setdefault(e, []).append(p.index)
for _ in range(3):
    moi = list(nhan)
    for p in me.polygons:
        k = [nhan[j] for e in p.edge_keys for j in canh[e] if j != p.index]
        for u in set(k):
            if k.count(u) >= 2 and k.count(nhan[p.index]) == 0: moi[p.index] = u
    nhan = moi
xet = [False] * len(nhan)  # đốm lẻ (dưới 60 mặt): nhập vào mảnh bao quanh
for b in range(len(nhan)):
    if xet[b]: continue
    cum, hang, vien = [b], [b], []; xet[b] = True
    while hang:
        p = me.polygons[hang.pop()]
        for e in p.edge_keys:
            for j in canh[e]:
                if nhan[j] != nhan[b]: vien.append(nhan[j])
                elif not xet[j]: xet[j] = True; cum.append(j); hang.append(j)
    if len(cum) < 60 and vien:
        m = max(set(vien), key=vien.count)
        for j in cum: nhan[j] = m
print('KQ', {i: nhan.count(i) for i in set(nhan)}); M = T.tach_theo_nhan(o, nhan)
TRUC = np.array([(.14, 0, .84), (.18, 0, .72), (.18, 0, .60), (.15, 0, .48), (.08, 0, .40), (0, 0, .365), (-.095, 0, .365)])  # trục dạ dày: từ đáy vị tới môn vị


def hinh_dich(k, c):
    d = np.linalg.norm(np.diff(TRUC, axis=0), axis=1); S = np.concatenate([[0], np.cumsum(d)]); dai = S[-1]
    for i, x in M.items():
        P = np.empty(len(x.data.vertices) * 3, np.float32); x.data.vertices.foreach_get('co', P); P = P.reshape(-1, 3); G = P / k + np.array(c); s_ = np.zeros(len(G)); tam = np.zeros_like(G); gan = np.full(len(G), 9.)
        for j in range(len(TRUC) - 1):
            A, B = TRUC[j], TRUC[j + 1]; v = B - A; t = np.clip(((G - A) @ v) / (v @ v), 0, 1); q = A + t[:, None] * v; r = np.linalg.norm(G - q, axis=1); m = r < gan; gan[m] = r[m]; tam[m] = q[m]; s_[m] = S[j] + t[m] * d[j]
        cho = np.where((G[:, 0] < -.118) & (G[:, 2] < .52), np.clip(1 - (-.118 - G[:, 0]) / .03, 0, 1), 1) * np.where(G[:, 2] < .27, np.clip((G[:, 0] + .02) / .05, 0, 1), 1) * np.where((G[:, 0] < .05) & (G[:, 2] > .6), np.clip((G[:, 0] - .02) / .03, 0, 1), 1)
        x.shape_key_add(name='Basis')
        for n in range(T.SO_SONG):
            s0 = dai * (.34 + .56 * n / (T.SO_SONG - 1)); w = .062; g = np.exp(-((s_ - s0) / w) ** 2) * (.15 + .17 * n / (T.SO_SONG - 1)) * cho; kb = x.shape_key_add(name='song%d' % n); Q = ((tam - G) * g[:, None] + G - np.array(c)) * k; kb.data.foreach_set('co', Q.astype(np.float32).ravel()); kb.value = 0


T.xuat('da_day', 'S07 · Stomach · SAIKIRAN.PANDHINA · CC BY 4.0 · đã đổi: xoay, tách sáu mảnh, thêm hình co bóp', .30, giu_uv=True, sau=hinh_dich)
