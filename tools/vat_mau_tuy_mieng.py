"""BỘ MÁY VẬT MẪU · tách mẫu S39 (tuỵ có ống tuỵ, túi mật có ống mật) và S38 (miệng, răng) của kho thành mảnh sạch để các bài dùng chung (thận 11-26, tiêu hoá 11-20).
Người quay mặt về ta (−y); miệng: bổ dọc giữa mặt, mặt quay sang trái hình, chỉ giữ nửa phía sau.
bash tools/chay_blender.sh tools/vat_mau_tuy_mieng.py   → kho_sinh/vat_mau/tuy_mieng/tuy_mieng.blend + ảnh xem"""
import math
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tieu_hoa_chung as T  # noqa: E402

ra = T.D.KHO_GOC / 'vat_mau/tuy_mieng'; ra.mkdir(parents=True, exist_ok=True); s = T.dau()


def nap(ma):
    cu = set(s.objects); bpy.ops.import_scene.gltf(filepath=str(T.D.KHO_GOC / 'goc' / (ma + '.glb'))); moi = [o for o in s.objects if o not in cu]; ds = [o for o in moi if o.type == 'MESH']; bpy.context.view_layer.update()
    for o in ds: mw = o.matrix_world.copy(); o.parent = None; o.data.transform(mw); o.matrix_world.identity()
    for o in moi:
        if o.type != 'MESH': bpy.data.objects.remove(o)
    lo, hi = T.hop(ds); k = 1 / max(hi - lo); c = (lo + hi) / 2
    for o in ds: o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation((-c.x, -c.y, -lo.z)))
    return ds


# ---------- S39: chọn phần rời theo hộp bao (đo 31/12) ----------
g = []
for o in nap('S39'): T.han(o, .0001); g += T.tach_roi(o)
HOP = {x: T.hop([x]) for x in g}
def tim(lo, hi): return min(g, key=lambda x: (HOP[x][0] - Vector(lo)).length + (HOP[x][1] - Vector(hi)).length)


tuy = tim((-.361, -.111, .103), (.243, .063, .414)); ong = tim((-.311, -.06, .169), (.228, .054, .328)); m1 = tim((.196, -.092, .239), (.5, .087, .487)); m2 = tim((.161, -.091, .24), (.499, .086, .55)); m3 = tim((.16, -.092, .246), (.5, .037, .549))
for t, x in (('tuy', tuy), ('ong', ong), ('m1', m1), ('m2', m2), ('m3', m3)): print('KQ', t, len(x.data.polygons), [round(v, 3) for v in HOP[x][0]], [round(v, 3) for v in HOP[x][1]], x.data.materials[0].name if x.data.materials else '')
giu = {tuy: 'tuy_tang', ong: 'ong_tuy', m1: 'mat_a', m2: 'mat_b', m3: 'mat_c'}
for x in g:
    if x not in giu: bpy.data.objects.remove(x)
QUAY = Matrix.Rotation(math.pi, 4, 'Z')
for x, i in giu.items(): x.name = x.data.name = i; x.data.transform(QUAY)
for n in tuy.data.materials[0].node_tree.nodes:
    if n.type == 'TEX_IMAGE' and n.outputs[0].links:
        k = 'mau' if n.outputs[0].links[0].to_socket.name == 'Base Color' else 'noi' if n.outputs[0].links[0].to_node.type == 'NORMAL_MAP' else None
        if k: n.image.scale(1024, 1024); n.image.filepath_raw = str(ra / ('tuy_%s.png' % k)); n.image.file_format = 'PNG'; n.image.save(); print('KQ vân tuỵ', k)


def thuy(o, co, cao):  # mặt tuỵ chia thuỳ: ô Voronoi hai cỡ, rãnh lõm nông. Lưới mẫu liền nên không còn đường ghép
    T.chon([o]); m_ = o.modifiers.new('chia', 'SUBSURF'); m_.levels = 1; bpy.ops.object.modifier_apply(modifier='chia'); me = o.data; me.update(); N_ = [v.normal.copy() for v in me.vertices]
    for v, n in zip(me.vertices, N_):
        q = v.co + noise.noise_vector(v.co * 14) * .006; h = 0
        for c_, k_ in ((co, .7), (co * 2.3, .3)): d = noise.voronoi(q * c_)[0]; h += k_ * min(1, max(0, d[1] - d[0]) / .45) ** .6
        v.co = v.co + n * (h - .62) * cao
    me.update()


T.han(tuy, .0004); thuy(tuy, 26, .0075); T.giam(tuy, 12000); T.giam(ong, 4200); T.giam(m2, 4000); T.gop([tuy, ong], 'tuy_tang')  # ống tuỵ đi liền với tuỵ
for x in (m1, m3): bpy.data.objects.remove(x)
m2.name = m2.data.name = 'tui_mat'
# ---------- S38: miệng: bổ dọc giữa mặt, khép hàm dưới, bịt mặt cắt ----------
HONG = (.11, .532, .36)  # (ngang, cao, dốc của lưng lưỡi): bỏ phần họng phía sau, phía trên đường này
KHEP, CHOT = 21, (.05, .85)  # khép hàm dưới bấy nhiêu độ quanh khớp thái dương hàm (ngang, cao)
m = nap('S38'); rang = next(x for x in m if x.data.materials[0].name.startswith('teeth')); mg = next(x for x in m if x.data.materials[0].name.startswith('mouth'))
for x in m:
    if x not in (rang, mg): bpy.data.objects.remove(x)  # lớp nước bọt trong suốt của mẫu
for x, i in ((rang, 'rang'), (mg, 'mieng')):
    x.name = x.data.name = i
    for n in x.data.materials[0].node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.outputs[0].links:
            k = n.outputs[0].links[0].to_socket.name; k = 'mau' if k == 'Base Color' else 'noi' if n.outputs[0].links[0].to_node.type == 'NORMAL_MAP' else None
            if k: im = n.image; im.scale(1024, 1024); im.filepath_raw = str(ra / ('%s_%s.png' % (i, k))); im.file_format = 'PNG'; im.save()
    x.data.transform(Matrix.Rotation(math.radians(-90), 4, 'Z')); T.han(x, .0004)
def bo_chan(o):  # bỏ chân răng nằm khuất trong lợi: từng răng là một phần rời, hàm trên có tâm cao
    ds = T.tach_roi(o); giu = []
    for x in ds:
        lo, hi = T.hop([x]); tren = (lo.z + hi.z) / 2 > .67; z_ = .775 if tren else hi.z - (.050 if lo.y < .012 else .085);  # răng chạm mặt cắt: chân dài thì chọc qua lợi
        b_ = bmesh.new(); b_.from_mesh(x.data); bmesh.ops.bisect_plane(b_, geom=b_.verts[:] + b_.edges[:] + b_.faces[:], plane_co=(0, 0, z_), plane_no=(0, 0, 1 if tren else -1), clear_outer=True); b_.to_mesh(x.data); b_.free()
        giu.append(x) if len(x.data.polygons) else bpy.data.objects.remove(x)
    return T.gop(giu, 'rang')


T.chon([mg]); q = mg.modifiers.new('chia', 'SUBSURF'); q.levels = 1; bpy.ops.object.modifier_apply(modifier='chia')
def bit_luoi(bm):
    """mặt cắt lưỡi và sàn miệng là khối cơ đặc: khép đường viền lưỡi bằng ba điểm phía dưới rồi lấp. Để hở thì nhìn vào lòng rỗng, tối đen"""
    ke = {}
    for e in bm.edges:
        if e.is_boundary and all(abs(v.co.y - .002) < 1e-3 for v in e.verts):
            for v in e.verts: ke.setdefault(v, []).append(e)
    dau = min((v for v in ke if len(ke[v]) == 1), key=lambda v: abs(v.co.x - .2) + abs(v.co.z - .485)); day, canh, v = [dau], [], dau
    while True:
        n = [e for e in ke[v] if e.other_vert(v) not in day]
        if not n: break
        canh.append(n[0]); v = n[0].other_vert(v); day.append(v)
    uv = bm.loops.layers.uv.active; g = min(day, key=lambda v: abs(v.co.x + .05) + abs(v.co.z - .57)); u0 = g.link_loops[0][uv].uv.copy(); them = [bm.verts.new((a, .002, b)) for a, b in ((-.40, .33), (-.10, .32), (.20, .37))]; vong = [day[-1], *them, day[0]]
    canh += [bm.edges.new((a, b)) for a, b in zip(vong, vong[1:])]; r = bmesh.ops.triangle_fill(bm, edges=canh, use_beauty=True, normal=(0, -1, 0)); fs = [f for f in r['geom'] if isinstance(f, bmesh.types.BMFace)]
    for f in fs:
        for l in f.loops: l[uv].uv = (u0.x + l.vert.co.x * .02, u0.y + l.vert.co.z * .02)
    print('KQ bịt lưỡi', len(day), 'điểm viền,', len(fs), 'mặt')


for x in (rang, mg):
    for v in x.data.vertices:
        dx, dz = v.co.x - CHOT[0], v.co.z - CHOT[1]; f = math.degrees(math.atan2(-dz, -dx)) % 360; w = min(1, max(0, (f - 27) / 13)); w = w * w * (3 - 2 * w); w2 = min(1, max(0, (125 - f) / 45)); w *= w2 * w2 * (3 - 2 * w2); w = w if f < 200 else 0
        a = -math.radians(KHEP) * w; v.co.x, v.co.z = CHOT[0] + dx * math.cos(a) - dz * math.sin(a), CHOT[1] + dx * math.sin(a) + dz * math.cos(a)
    bm = bmesh.new(); bm.from_mesh(x.data)
    r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, .002, 0), plane_no=(0, 1, 0), clear_inner=True)
    if x is mg: r2 = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(.20, 0, 0), plane_no=(1, 0, 0), clear_outer=True)
    if x is mg:
        bit_luoi(bm)  # dứt họng gọn ở trước lưỡi gà: cắt ngang giữa lưỡi gà thì còn vạt rủ như giẻ rách
        tren = lambda c: c.x > HONG[0] and c.z > HONG[1] - (c.x - HONG[0]) * HONG[2]
        for co, no in (((HONG[0], 0, 0), (1, 0, 0)), ((HONG[0], 0, HONG[1]), (HONG[2], 0, 1))):
            fs = [f for f in bm.faces if any(tren(v.co) for v in f.verts) and not all(abs(v.co.y - .002) < 1e-3 for v in f.verts)]; bmesh.ops.bisect_plane(bm, geom=list({v for f in fs for v in f.verts}) + list({e for f in fs for e in f.edges}) + fs, plane_co=co, plane_no=no)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if tren(f.calc_center_median())], context='FACES')
    bmesh.ops.triangle_fill(bm, edges=[e for e in bm.edges if e.is_boundary and all(abs(v.co.y - .002) < 1e-4 for v in e.verts)], use_beauty=True, normal=(0, -1, 0)); bm.to_mesh(x.data); bm.free(); x.data.update(); lo, hi = T.hop([x]); print('KQ', x.name, len(x.data.polygons), [round(v, 3) for v in lo], [round(v, 3) for v in hi])
rang = bo_chan(rang); T.giam(rang, 5200)
for x in s.objects:
    if x.type == 'MESH':
        for p in x.data.polygons: p.use_smooth = True
bpy.ops.wm.save_as_mainfile(filepath=str(ra / 'tuy_mieng.blend'))
hien = lambda ids: [setattr(o, 'hide_render', o.name not in ids) for o in s.objects if o.type == 'MESH']
for ids, ten in ((['mieng', 'rang'], 'mieng'), (['rang'], 'rang'), (['tuy_tang', 'tui_mat'], 'tuy')):
    hien(ids); T.anh(ra, 'soi_' + ten, px=640, mau=8, khung=T.hop([bpy.data.objects[i] for i in ids]))
