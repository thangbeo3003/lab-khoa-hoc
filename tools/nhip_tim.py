"""Nhịp tim cho bốn quả tim bài 11-23: gắn ba hình đích (morph) vào tệp 3D rồi render dãy ảnh 2D của một nhịp.
  nhi  = tâm nhĩ co (côn trùng: nửa sau ống tim)     that = tâm thất co (côn trùng: nửa trước ống tim)
  van  = van đổi trạng thái: tim người: van nhĩ thất ĐÓNG, van động mạch MỞ; tim dựng: van MỞ
Tim người: thất co và van lấy từ hoạt cảnh có sẵn của mẫu S01 (khung 5), phóng PHONG lần, thêm lực bóp vào tâm từng buồng thất để lòng buồng hẹp lại, thành dày lên; nhĩ co là tập lệnh thêm vào vì mẫu không có.
bash tools/chay_blender.sh tools/nhip_tim.py tim_nguoi|tim_ech|tim_ca|tim_con_trung [--anh | --thu] [--moc=0,6]   → SSD vat_mau/<vật>/<vật>_nhip.glb, nhip_00.png…"""
import json
import sys
import time
from pathlib import Path

import bpy
import numpy as np
from mathutils import kdtree

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tim_chung as T  # noqa: E402

t0 = time.time(); vat = sys.argv[sys.argv.index('--') + 1]; ra = T.KHO / 'vat_mau' / vat; PHONG = 1.35
MOC = [0, .03, .06, .10, .125, .15, .18, .22, .37, .41, .44, .48]  # trùng MOC của chu_ki.js
muot = lambda t, a, b: (lambda x: x * x * (3 - 2 * x))(max(0, min(1, (t - a) / (b - a))))
the = lambda t: {k: muot(t, a, b) * (1 - muot(t, c, d)) for k, (a, b, c, d) in {'nhi': (0, .05, .1, .17), 'that': (.1, .22, .36, .48), 'dong': (.1, .13, .41, .46), 'mo': (.13, .17, .38, .41)}.items()}
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(ra / (vat + '.glb')))
s = bpy.context.scene; ds = {o.name.split('.')[0]: o for o in s.objects if o.type == 'MESH'}
P = {}
for id_, o in ds.items():
    a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', a); M = np.array(o.matrix_world); P[id_] = a.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
D = {id_: {k: np.zeros_like(p) for k in ('nhi', 'that', 'van')} for id_, p in P.items()}


def bop(khoa, ids, luc, rong=1.35):
    """co về tâm của buồng: độ dời là hàm của vị trí nên hai mảnh chung mép không hở"""
    for i in ids:
        c = (P[i].min(0) + P[i].max(0)) / 2; R = np.sqrt(((P[i] - c) ** 2).sum(1).mean())
        for j, p in P.items(): v = p - c; D[j][khoa] -= luc * v * np.exp(-(np.linalg.norm(v, axis=1) / (rong * R)) ** 4)[:, None]


if vat == 'tim_nguoi':
    S = np.load(str(T.KHO / 'cong_cu/s01_nhip.npy')).astype(float); lo, hi = S[0].min(0), S[0].max(0); k = 1 / (hi - lo).max(); d5 = (S[5] - S[0]) * k; q = (S[0] - np.array([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]])) * k
    kd = kdtree.KDTree(len(q)); [kd.insert(v, i) for i, v in enumerate(q)]; kd.balance()
    bop('nhi', ['tam_nhi_phai', 'tam_nhi_trai'], .20); bop('that', ['tam_that_phai', 'tam_that_trai'], .17, 1.15); bop('that', ['mat_cat'], .07, 1.6)
    for i, p in P.items():
        r = [kd.find(v) for v in p]; assert max(x[2] for x in r) < 3e-2, i;  # đỉnh ranh giới đã trượt nhẹ (vat_mau_luoi.muot_ranh): lấy độ dời của đỉnh gốc gần nhất
        e = d5[[x[1] for x in r]]
        if i == 'van_dong_mach': D[i]['van'] += e * 1.4
        elif i in ('van_ba_la', 'van_hai_la'): D[i]['van'] += e * PHONG
        else: D[i]['that'] += e * PHONG
else:
    b = json.loads((ra / 'vat_mau.json').read_text())['bien']; k, c = b['k'], np.array(b['c']); goc = {i: p / k + c for i, p in P.items()}
    if vat == 'tim_con_trung':
        for i, p in goc.items():
            tr = .12 * np.cos(p[:, 0] * .5); v = np.stack([np.zeros(len(p)), p[:, 1], p[:, 2] - tr], 1); x = p[:, 0]
            w = np.clip((x - .2) / 1.7, 0, 1); w = w * w * (3 - 2 * w); dau = np.clip((x + 4.6) / 1.0, 0, 1)
            D[i]['nhi'] -= .34 * k * v * w[:, None]; D[i]['that'] -= .34 * k * v * ((1 - w) * dau)[:, None]
    else:
        if vat == 'tim_ca': bop('nhi', ['tam_nhi'], .24); bop('that', ['tam_that'], .24); bop('that', ['hanh_dong_mach'], -.12, 1.1)
        else: bop('nhi', ['tam_nhi_phai', 'tam_nhi_trai'], .20, 1.2); bop('that', ['tam_that_chung'], .24)
        V = {'tim_ca': [('van_nhi_that', (.47, 0, .12), (0, 0, -1), .42), ('van_dong_mach', (-1.98, 0, -.93), (-1, 0, .22), .36), ('van_nhi_that', (3.22, 0, 1.32), (-1, 0, .15), .34)],
             'tim_ech': [('van_nhi_that', (-1.22, -.55, .38), (.28, 0, -1), .42), ('van_nhi_that', (1.22, -.55, .38), (-.28, 0, -1), .42), ('van_dong_mach', (-.42, -.55, .42), (0, 0, 1), .30)]}[vat]  # như K['van'] của dung_tim_dong_vat.py
        for id_ in {v[0] for v in V}:
            p = goc[id_]; L = [v for v in V if v[0] == id_]; gan = np.argmin([np.linalg.norm(p - np.array(v[1]), axis=1) for v in L], 0)
            for n, (_, g, d, r) in enumerate(L):
                m = gan == n; d = np.array(d, float); d /= np.linalg.norm(d); u = np.cross(d, (0, 1, 0)); u /= np.linalg.norm(u); h = p[m] - np.array(g); t = np.clip(h @ d / (r * 1.05), 0, 1)
                mo = ((1.04 - .12 * t) / (1.04 - .80 * t ** 1.4) - 1)[:, None] * (h @ u)[:, None] * u * k; D[id_]['van'][m] += mo
                if vat == 'tim_ca' and n == 1 and id_ == 'van_nhi_that': D[id_]['nhi'][m] -= mo  # van xoang – nhĩ: khép khi nhĩ co
for i, o in ds.items():
    MI = np.linalg.inv(np.array(o.matrix_world))[:3, :3]; co = np.empty(len(P[i]) * 3); o.data.vertices.foreach_get('co', co); o.shape_key_add(name='goc', from_mix=False)
    for kh in ('nhi', 'that', 'van'):
        sk = o.shape_key_add(name=kh, from_mix=False); sk.data.foreach_set('co', (co.reshape(-1, 3) + D[i][kh] @ MI.T).ravel()); sk.value = 0
    print('KQ %-20s' % i, ' '.join('%s %.3f' % (kh, np.linalg.norm(D[i][kh], axis=1).max()) for kh in ('nhi', 'that', 'van')))
glb = ra / (vat + '_nhip.glb'); bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_animations=False, export_yup=True, export_morph=True, export_morph_normal=False, export_try_sparse_sk=True)
print('KQ', vat, '%.2f MB · %.0f giây' % (glb.stat().st_size / 1048576, time.time() - t0), flush=True)
THU = '--thu' in sys.argv; doan = [a for a in sys.argv if a.startswith('--moc=')]; doan = range(*map(int, doan[0][6:].split(','))) if doan else range(len(MOC))
if THU or '--anh' in sys.argv:
    s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; T.anh(ra, 'nhip_dem_%d' % doan[0], (0, -1, 0), px=64, mau=1); s.render.resolution_x = s.render.resolution_y = 300 if THU else 800; s.cycles.samples = 3 if THU else 14
    for i, o in ds.items(): o.hide_render = 'mach' in i and not i.startswith('van') and vat != 'tim_con_trung'
    for n in doan:
        h = the(MOC[n])
        for i, o in ds.items():
            kb = o.data.shape_keys.key_blocks; kb['nhi'].value, kb['that'].value = h['nhi'], h['that']
            kb['van'].value = h['mo'] if i == 'van_dong_mach' else h['dong'] if i in ('van_ba_la', 'van_hai_la') else 1 - h['dong'] if i == 'van_nhi_that' else 0
        s.render.filepath = str(ra / (('thu_%02d.png' if THU else 'nhip_%02d.png') % n)); bpy.ops.render.render(write_still=True)
    print('KQ ảnh', vat, '%.0f giây' % (time.time() - t0), flush=True)
