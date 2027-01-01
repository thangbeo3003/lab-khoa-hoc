"""Hệ tiết niệu (bài 11-26): mẫu S04 (hai thận, gốc niệu quản, động mạch, tĩnh mạch) + niệu quản nối dài và bàng quang dựng bằng tập lệnh (minh hoạ).
bash tools/chay_blender.sh tools/than_he.py"""
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import than_chung as T  # noqa: E402

s = T.dau(); ds = T.nap_goc('S04'); im = next(i for i in list(bpy.data.images) if i.size[0]); W, H = im.size; px = np.array(im.pixels[:]).reshape(H, W, -1); nhom = {}
for o in ds:
    for x in T.tach_roi(o):  # mẫu tô màu theo bộ phận: đỏ = thận hoặc động mạch, vàng = niệu quản, xanh = tĩnh mạch
        me = x.data; uv = np.array([l.uv[:] for l in me.uv_layers[0].data]) % 1; r, g, b = np.median(px[(uv[:, 1] * (H - 1)).astype(int), (uv[:, 0] * (W - 1)).astype(int)][:, :3], 0); lo, hi = T.hop([x]); ben = 'trai' if (lo.x + hi.x) > 0 else 'phai'  # người quay mặt về ta: bên phải cơ thể ở bên trái hình
        id_ = 'tinh_mach' if b > r else 'nieu_quan_' + ben if g > .4 else 'than_' + ben if len(me.polygons) > 9000 else 'dong_mach'; me.materials.clear(); nhom.setdefault(id_, []).append(x)
# tĩnh mạch thận trái của mẫu cụt giữa đường: nối bằng một đoạn ống vào tĩnh mạch lớn, vòng trước động mạch lớn (minh hoạ, đúng thứ tự trước–sau của giải phẫu)
tam = lambda x: (T.hop([x])[0] + T.hop([x])[1]) / 2; dai = lambda x: T.hop([x])[1] - T.hop([x])[0]; tm = max(nhom['tinh_mach'], key=lambda x: dai(x).z); dm = max(nhom['dong_mach'], key=lambda x: dai(x).z); cut = max((x for x in nhom['tinh_mach'] if x is not tm and tam(x).x > tam(tm).x + .02), key=lambda x: len(x.data.vertices))
a0, b0 = tam(dm), tam(tm); X_CAT = a0.x + dai(dm).x / 2 + .018  # phần gốc của mẫu khuất sau động mạch lớn: cắt bỏ, nối lại từ mép ngoài động mạch
bm = bmesh.new(); bm.from_mesh(cut.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(X_CAT, 0, 0), plane_no=(1, 0, 0), clear_inner=True); bm.to_mesh(cut.data); bm.free(); v = np.array([p.co[:] for p in cut.data.vertices])
xa_ = np.quantile(v[:, 0], .92); trong_ = v[v[:, 0] > xa_].mean(0); mep = v[v[:, 0] < X_CAT + .002]; g = Vector(mep.mean(0).tolist()); xa = v[(v[:, 0] > X_CAT + .022) & (v[:, 0] < X_CAT + .034)].mean(0); huong = (g - Vector(xa.tolist())).normalized(); r_ = max(.010, float(np.linalg.norm(mep - mep.mean(0), axis=1).mean())); truoc = T.hop([dm])[0].y - r_ * 1.1
print('KQ nối tĩnh mạch thận trái: đầu cụt', [round(q, 3) for q in g], 'bán kính', round(r_, 4), 'động mạch lớn x', round(a0.x, 3), 'mặt trước y', round(truoc, 3), 'tĩnh mạch lớn', [round(q, 3) for q in b0])
nhom['tinh_mach'].remove(cut); bpy.data.objects.remove(cut)  # khúc của mẫu chỉ là nửa vỏ rách: thay bằng ống liền từ trong rốn thận ra
nhom['tinh_mach'].append(T.ong('_noi', [(*trong_.tolist(), r_ * .95), (*g, r_), (a0.x + .010, truoc, g.z + .024, r_ * 1.06), ((a0.x + b0.x) / 2, (truoc * .6 + b0.y * .4), g.z + .030, r_ * 1.12), (b0.x + .004, b0.y, g.z + .032, r_ * 1.2)], r_, canh=20, mau_=12))
P = {i: T.gop(v, i) for i, v in nhom.items()}
for i, o in P.items(): T.han(o, .0004); o.data.materials.append(T.vat_lieu(i))
BQ = Vector((0, -.02, -.60))
for ben, dau, z0 in (('trai', 1, .146), ('phai', -1, .094)):  # nối tiếp gốc niệu quản có sẵn xuống bàng quang
    x0 = .0685 * dau; y0 = -.005 * dau
    k = T.ong('_nq', [(x0, y0, z0 + .05, .0195), (x0 + .003 * dau, y0, z0 - .03, .0195), (x0 + .035 * dau, -.03, -.12, .0185), (x0 + .050 * dau, -.03, -.32, .018), (x0 + .034 * dau, -.01, -.47, .018), (.060 * dau, .02, -.565, .018)], .018, canh=16, mau_=10)
    P['nieu_quan_' + ben] = T.gop([P['nieu_quan_' + ben], k], 'nieu_quan_' + ben); P['nieu_quan_' + ben].data.materials.clear(); P['nieu_quan_' + ben].data.materials.append(T.vat_lieu('nieu_quan_' + ben))
bpy.ops.mesh.primitive_uv_sphere_add(segments=56, ring_count=36, radius=1, location=(0, 0, 0)); b = bpy.context.view_layer.objects.active; b.name = b.data.name = 'bang_quang'
for v in b.data.vertices:
    z = v.co.z; ng = max(0, -z) ** 2; v.co = BQ + Vector((v.co.x * (.155 - .045 * ng), v.co.y * (.115 - .03 * ng), z * (.115 - .012 * z)))
co = T.ong('_co', [(0, -.02, -.70, .032), (0, -.02, -.755, .024), (0, -.02, -.80, .022)], .024, canh=20); b = T.gop([b, co], 'bang_quang'); b.data.materials.clear(); b.data.materials.append(T.vat_lieu('bang_quang'))
for i in ('than_trai', 'than_phai'): T.giam(P[i], 11000)
T.xuat('he_tiet_nieu', 'S04 · Human Kidney · neshallads · CC BY 4.0 · https://sketchfab.com/3d-models/e1476ceb1e3b4412af5418eee9c5ed08 · đã đổi: tách và đặt tên mảnh, giảm lưới, nối dài niệu quản, thêm bàng quang và đoạn nối tĩnh mạch thận trái (minh hoạ)', .45, bien=(0.5879523638906224, (0, 0, -.800000011920929)))
