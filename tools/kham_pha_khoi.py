"""Bộ lưới cho Lab khám phá 3D: khối kín (đỉnh, mặt, vai vật liệu) + boolean + UV + xuất. Dùng bởi dung_dong_co_xe_may.py.

Mọi toạ độ là KHUNG CỦA VẬT, đơn vị mm: Y dọc trục xi-lanh, X dọc trục khuỷu, Z hướng cổ hút. Chỉ đổi sang trục Blender (x, −z, y) và
nhân tỉ lệ ở tao_doi_tuong(). Khối nào cũng KÍN (mặt cắt trên web dựa vào đó).
"""
import json
import math
import struct
from pathlib import Path

import bmesh
import bpy
import numpy as np

TAU = math.tau
GOC = Path(__file__).resolve().parent.parent
THU_VIEN = GOC / 'assets/models/chung/chat_lieu'
TV = json.loads((THU_VIEN / 'thu_vien.json').read_text(encoding='utf-8'))

# vai: (màu sRGB, kim loại, nhám, bộ vân hoặc None, độ mạnh pháp tuyến)
VAI = {
    'nhom_vo': ('#aeb3b6', .70, .50, 'nhom_duc', .45), 'nhom_xl': ('#c6c9c9', .70, .46, 'nhom_duc', .4),
    'nhom_tien': ('#d6d8d8', .92, .32, 'kim_loai_tien', .35), 'thep_sang': ('#d3d6d8', .97, .22, 'kim_loai_tien', .3),
    'thep_ren': ('#9da2a7', .90, .40, 'kim_loai_tien', .45), 'thep_dia': ('#8b9198', .92, .36, 'kim_loai_tien', .5),
    'thep_lo_xo': ('#33476e', .92, .28, None, 0), 'thep_den': ('#565b61', .85, .42, None, 0), 'kem': ('#c4bfae', .85, .34, None, 0),
    'gang': ('#777a7c', .80, .42, 'kim_loai_tien', .5), 'dong': ('#b98f48', .90, .34, None, 0), 'su': ('#f4f1e8', 0, .14, None, 0),
    'nhua_den': ('#1d1f23', 0, .62, None, 0), 'nam_cham': ('#3a3d43', .35, .55, None, 0), 'son_nap': ('#4b525c', .45, .46, 'thep_son', 0),
    'thep_nhiet': ('#ffffff', .95, .27, 'kim_loai_tien', .4), 'thep_xich': ('#a3a49f', .92, .33, None, 0),
    # truyền lực: mặt răng mài sáng trên thân thép tôi, đồng thau, bố ma sát, vỏ cầu sơn tối, cao su
    'rang_sang': ('#ccd1d6', .96, .24, 'kim_loai_tien', .3), 'thep_toi': ('#70767d', .90, .42, 'kim_loai_tien', .5), 'dong_thau': ('#cf9d3f', .94, .29, 'kim_loai_tien', .35),
    'bo_ma_sat': ('#75604a', .10, .86, 'bo_ma_sat', .7), 'cau_son': ('#39424a', .30, .46, 'nhom_duc', .55), 'cao_su': ('#25272b', 0, .82, 'bo_ma_sat', .5), 'phan': ('#f2f1ea', 0, .7, None, 0),
}
DS_VAI = list(VAI)
CO_MM = {'nhom_duc': 40, 'kim_loai_tien': 30, 'thep_son': 260, 'bo_ma_sat': 30}


def tuyen(h):
    f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))


# ------------------------------------------------------------------ khối
class L:
    def __init__(s, V, F, vai):
        s.V = np.asarray(V, float).reshape(-1, 3)
        s.F = [tuple(f) for f in F]
        s.vl = [vai] * len(s.F) if isinstance(vai, str) else list(vai)

    def doi(s, x=0, y=0, z=0):
        return L(s.V + np.array([x, y, z], float), s.F, s.vl)

    def quay(s, M):
        return L(s.V @ np.asarray(M).T, s.F, s.vl)

    def lat(s, truc):
        k = np.ones(3)
        k['xyz'.index(truc)] = -1
        return L(s.V * k, [f[::-1] for f in s.F], s.vl)


def Mx(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1., 0, 0], [0, c, -s], [0, s, c]])


def My(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0., s], [0, 1, 0], [-s, 0, c]])


def Mz(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0.], [s, c, 0], [0, 0, 1]])


M_TRUC = {'y': np.eye(3), 'x': np.array([[0., 1, 0], [-1, 0, 0], [0, 0, 1]]), 'z': np.array([[1., 0, 0], [0, 0, -1], [0, 1, 0]])}


def gop(*ds):
    V, F, vl, n = [], [], [], 0
    for o in ds:
        V.append(o.V)
        F += [tuple(i + n for i in f) for f in o.F]
        vl += o.vl
        n += len(o.V)
    return L(np.concatenate(V), F, vl)


def tien(prof, vai, truc='y', n=48, vong=False, a0=0., a1=TAU):
    """Khối tròn xoay. prof = [(bán kính, dọc trục)]; vong=True: tiết diện khép kín (vành), nếu không hai đầu phải có r = 0."""
    if not vong:
        prof = list(prof)
        if prof[0][0] > 1e-9:
            prof.insert(0, (0, prof[0][1]))
        if prof[-1][0] > 1e-9:
            prof.append((0, prof[-1][1]))
    kin = abs(a1 - a0 - TAU) < 1e-9
    cot = n if kin else n + 1
    V, idx, F = [], [], []
    for r, h in prof:
        if r < 1e-9:
            V.append((0, h, 0))
            idx.append([len(V) - 1] * cot)
        else:
            hang = []
            for j in range(cot):
                a = a0 + (a1 - a0) * j / n
                V.append((r * math.cos(a), h, r * math.sin(a)))
                hang.append(len(V) - 1)
            idx.append(hang)
    m = len(prof)
    for i in range(m if vong else m - 1):
        A, B = idx[i], idx[(i + 1) % m]
        for j in range(n):
            j2 = (j + 1) % cot
            q = [A[j], B[j], B[j2], A[j2]]
            q = [x for k, x in enumerate(q) if x != q[k - 1]]
            if len(q) >= 3:
                F.append(q)
    if not kin:
        for c in (0, cot - 1):
            F.append([idx[i][c] for i in range(m)])
    return L(V, F, vai).quay(M_TRUC[truc])


def tru_tron(r, a, b, vai, truc='y', n=32, vat=0., tai=(0, 0, 0)):
    """Trụ tròn từ a đến b dọc trục, vát mép `vat`."""
    p = [(r - vat, a), (r, a + vat), (r, b - vat), (r - vat, b)] if vat else [(r, a), (r, b)]
    return tien(p, vai, truc, n).doi(*tai)


def bao(tron, n=40):
    """Đa giác bao lồi của các hình tròn (a, b, r)."""
    P = np.array([(a + r * math.cos(TAU * i / n), b + r * math.sin(TAU * i / n)) for a, b, r in tron for i in range(n)])
    P = P[np.lexsort((P[:, 1], P[:, 0]))]

    def nua(ds):
        h = []
        for p in ds:
            while len(h) >= 2 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 1e-7:
                h.pop()
            h.append(p)
        return h[:-1]
    return np.array(nua(P) + nua(P[::-1]))


def chu_nhat(a0, a1, b0, b1, r, n=4):
    out = []
    for ca, cb, g in ((a1 - r, b1 - r, 0), (a0 + r, b1 - r, 1), (a0 + r, b0 + r, 2), (a1 - r, b0 + r, 3)):
        for i in range(n + 1):
            t = (g + i / n) * math.pi / 2
            out.append((ca + r * math.cos(t), cb + r * math.sin(t)))
    return np.array(out)


def thu(P, d):
    """Dời đa giác vào trong d (âm: ra ngoài) theo phân giác."""
    P = np.asarray(P, float)
    dt = np.sum(P[:, 0] * np.roll(P[:, 1], -1) - P[:, 1] * np.roll(P[:, 0], -1))
    if dt < 0:
        P = P[::-1]
    e = np.roll(P, -1, 0) - P
    e /= np.maximum(np.linalg.norm(e, axis=1, keepdims=True), 1e-9)
    n = np.stack([-e[:, 1], e[:, 0]], 1)
    n0 = np.roll(n, 1, 0)
    m = n + n0
    k = np.maximum(np.sum(m * n, 1), .3)
    return P + m / k[:, None] * d


def lang(P, a, b, vai, truc='x', vat=0., doan=1, vat_a=None):
    """Lăng trụ: đa giác P kéo từ a đến b dọc trục, bo mép (vat, số đoạn). vat_a: bo riêng ở đầu a.
    truc x: P = (y, z); truc y: P = (x, z); truc z: P = (x, y)."""
    va = vat if vat_a is None else vat_a
    lop = []
    if va:
        for i in range(doan + 1):
            t = i / doan * math.pi / 2
            lop.append((va * (1 - math.sin(t)), a + va * (1 - math.cos(t))) if doan > 1 else ((va, a), (0, a + va))[i])
    else:
        lop.append((0, a))
    if vat:
        for i in range(doan + 1):
            t = i / doan * math.pi / 2
            lop.append((vat * (1 - math.cos(t)), b - vat * (1 - math.sin(t))) if doan > 1 else ((0, b - vat), (vat, b))[i])
    else:
        lop.append((0, b))
    V, F, n = [], [], len(P)
    for d, h in lop:
        for p, q in thu(P, d):
            V.append({'x': (h, p, q), 'y': (p, h, q), 'z': (p, q, h)}[truc])
    for k in range(len(lop) - 1):
        for i in range(n):
            j = (i + 1) % n
            F.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
    F.append(tuple(range(n))[::-1])
    F.append(tuple(range((len(lop) - 1) * n, len(lop) * n)))
    return L(V, F, vai)


def ong(tam, r_ngoai, vai, r_trong=None, n=24):
    """Ống theo đường tâm (danh sách điểm 3D); r có thể là số hoặc danh sách. r_trong: ống rỗng hai đầu hở (vẫn kín khối)."""
    T = np.asarray(tam, float)
    m = len(T)
    ro = np.broadcast_to(np.asarray(r_ngoai, float), (m,))
    d = np.gradient(T, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    u = np.cross(d[0], [1., 0, 0])
    if np.linalg.norm(u) < 1e-3:
        u = np.cross(d[0], [0, 1., 0])
    V, F = [], []

    def vong(r):
        nonlocal u
        dau = len(V)
        w = u.copy()
        for i in range(m):
            w = w - d[i] * np.dot(w, d[i])
            w /= np.linalg.norm(w)
            b = np.cross(d[i], w)
            for j in range(n):
                a = TAU * j / n
                V.append(T[i] + r[i] * (math.cos(a) * w + math.sin(a) * b))
        for i in range(m - 1):
            for j in range(n):
                j2 = (j + 1) % n
                F.append((dau + i * n + j, dau + i * n + j2, dau + (i + 1) * n + j2, dau + (i + 1) * n + j))
        return dau
    A = vong(ro)
    if r_trong is None:
        F.append(tuple(range(A, A + n)))
        F.append(tuple(range(A + (m - 1) * n, A + m * n)))
    else:
        B = vong(np.broadcast_to(np.asarray(r_trong, float), (m,)))
        for k in (0, (m - 1) * n):
            for j in range(n):
                j2 = (j + 1) % n
                F.append((A + k + j, A + k + j2, B + k + j2, B + k + j))
    return L(V, F, vai)


def bezier(p0, p1, p2, p3, n=14):
    p0, p1, p2, p3 = (np.array(p, float) for p in (p0, p1, p2, p3))
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3


# ------------------------------------------------------------------ boolean
def _luoi(o, ten='tam'):
    me = bpy.data.meshes.new(ten)
    me.from_pydata(o.V.tolist(), [], o.F)
    for v in DS_VAI:
        me.materials.append(bpy.data.materials.get(v) or bpy.data.materials.new(v))
    me.polygons.foreach_set('material_index', [DS_VAI.index(v) for v in o.vl])
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    return me


def _doc(me):
    V = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get('co', V)
    return L(V.reshape(-1, 3), [tuple(p.vertices) for p in me.polygons], [DS_VAI[p.material_index] for p in me.polygons])


def ho(o):
    """Số cạnh không khép kín (0 = khối kín)."""
    dem = {}
    for f in o.F:
        for i, a in enumerate(f):
            b = f[(i + 1) % len(f)]
            k = (a, b) if a < b else (b, a)
            dem[k] = dem.get(k, 0) + 1
    return sum(1 for v in dem.values() if v % 2)


def _bool(A, Bs, op):
    sc = bpy.context.scene
    oa = bpy.data.objects.new('A', _luoi(A))
    sc.collection.objects.link(oa)
    for B in Bs:
        kq = None
        ob = bpy.data.objects.new('B', _luoi(B))
        sc.collection.objects.link(ob)
        for lan, giai in enumerate(('MANIFOLD', 'EXACT', 'MANIFOLD', 'EXACT')):
            if lan == 2:  # hai mặt trùng khít làm khối hở: dời khối cắt 3 µm rồi thử lại
                ob.location = (.0031, .0023, .0037)
            md = oa.modifiers.new('b', 'BOOLEAN')
            md.operation, md.object, md.solver = op, ob, giai
            bpy.context.view_layer.update()
            me = bpy.data.meshes.new_from_object(oa.evaluated_get(bpy.context.evaluated_depsgraph_get()))
            oa.modifiers.remove(md)
            k = _doc(me)
            if len(k.F) and ho(k) == 0:
                kq = me
                break
            kq = kq or me
        if ho(_doc(kq)):
            print('CANH BAO boolean hở', op, ho(_doc(kq)))
        oa.data = kq
        bpy.data.objects.remove(ob)
    out = _doc(oa.data)
    bpy.data.objects.remove(oa)
    return out


def hop(A, *B):
    return _bool(A, B, 'UNION')


def tru(A, *B):
    return _bool(A, B, 'DIFFERENCE')


def giao(A, *B):
    return _bool(A, B, 'INTERSECT')


def bu_long(r, cao, vai='thep_den', lo=0., dem=True):
    """Đầu bu lông (hoặc đai ốc có lỗ lo) dọc +Y, mặt tì ở y = 0."""
    n = 6
    P = np.array([(r * math.cos(TAU * i / n), r * math.sin(TAU * i / n)) for i in range(n)])
    k = lang(P, 0, cao, vai, 'y', vat=r * .1, vat_a=0)
    if lo:
        k = tru(k, tru_tron(lo, -1, cao + 1, vai, n=14))
    if dem:
        v = tien([(lo, 0), (r * 1.2, 0), (r * 1.2, r * .2), (lo, r * .2)], vai, n=14, vong=True) if lo else tru_tron(r * 1.2, 0, r * .2, vai, n=14)
        return gop(k.doi(y=r * .2), v)
    return k


# ------------------------------------------------------------------ đối tượng Blender
def uv_theo(o, kieu):
    """UV theo mm / cỡ ô ảnh của vai. kieu: 'hop' (chiếu hộp) | ('tru', trục): u chạy quanh trục, để vết dao tiện vòng quanh chi tiết."""
    out = []
    for f, v in zip(o.F, o.vl):
        P = o.V[list(f)]
        t = CO_MM.get(VAI[v][3], 40)
        e = P[1:] - P[0]
        n = np.zeros(3)
        for i in range(len(e) - 1):
            n += np.cross(e[i], e[i + 1])
        n /= max(np.linalg.norm(n), 1e-12)
        if kieu == 'hop':
            ax = int(np.argmax(np.abs(n)))
            uv = P[:, ((2, 1), (0, 2), (0, 1))[ax]]
        else:
            k = 'xyz'.index(kieu[1])
            a, b = [(1, 2), (2, 0), (0, 1)][k]
            r = np.hypot(P[:, a], P[:, b])
            g = np.arctan2(P[:, b], P[:, a])
            c = P.mean(0)
            g0 = math.atan2(c[b], c[a])
            g = g0 + (g - g0 + math.pi) % TAU - math.pi
            g = np.where(r < 1e-6, g0, g)
            rm = max(r.mean(), 3.)
            if len(f) > 8:  # nắp phẳng nhiều cạnh: chiếu phẳng
                uv = np.stack([P[:, a], P[:, b]], 1)
            elif abs(n[k]) > .8:
                uv = np.stack([g * rm, r], 1)
            else:
                uv = np.stack([g * round(rm), P[:, k] + r * .3], 1)
        out.append(uv / t)
    return np.concatenate(out).ravel()


def vat_lieu(vai):
    """Vật liệu Principled nối ảnh thư viện; hệ số màu, nhám, kim loại đặt lại ở va_glb() sau khi xuất."""
    m = bpy.data.materials.get(vai) or bpy.data.materials.new(vai)
    if m.get('xong'):
        return m
    mau, kl, nham, bo, phap = VAI[vai]
    m.use_nodes = True
    nt = m.node_tree
    sh = nt.nodes.get('Principled BSDF')
    sh.inputs['Base Color'].default_value = (*tuyen(mau), 1)
    sh.inputs['Metallic'].default_value, sh.inputs['Roughness'].default_value = kl, nham

    def anh(ten, la_mau):
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(str(THU_VIEN / ten), check_existing=True)
        t.image.colorspace_settings.name = 'sRGB' if la_mau else 'Non-Color'
        return t
    if bo:
        tv = TV[bo]
        nt.links.new(anh(tv['van'], True).outputs[0], sh.inputs['Base Color'])
        if 'phap' in tv:
            s = nt.nodes.new('ShaderNodeSeparateColor')
            nt.links.new(anh(tv['nham'], False).outputs[0], s.inputs[0])
            nt.links.new(s.outputs['Green'], sh.inputs['Roughness'])
            nt.links.new(s.outputs['Blue'], sh.inputs['Metallic'])
            k = nt.nodes.new('ShaderNodeNormalMap')
            k.inputs['Strength'].default_value = phap
            nt.links.new(anh(tv['phap'], False).outputs[0], k.inputs['Color'])
            nt.links.new(k.outputs[0], sh.inputs['Normal'])
    m['xong'] = 1
    return m


def huong_ngoai(o):
    """Mọi mặt quay ra ngoài khối (mặt trong của ống quay vào lòng ống). Mặt cắt trên web đếm mặt trước, mặt sau nên cần đúng chiều."""
    me = bpy.data.meshes.new('chieu')
    me.from_pydata(o.V.tolist(), [], o.F)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.faces.ensure_lookup_table()
    F = [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    bpy.data.meshes.remove(me)
    return L(o.V, F, o.vl)


def tao_doi_tuong(ten, o, tam, M, ti_le, uv='hop', goc_sac=32, mau_dinh=None, uv1=None):
    """Khối (toạ độ cục bộ mm quanh tâm) → đối tượng Blender có vật liệu, UV, cạnh sắc theo góc. M: tư thế nghỉ (cục bộ → khung vật)."""
    o = huong_ngoai(o)
    dung = [v for v in DS_VAI if v in set(o.vl)]
    me = bpy.data.meshes.new(ten)
    me.from_pydata((np.stack([o.V[:, 0], -o.V[:, 2], o.V[:, 1]], 1) * ti_le).tolist(), [], o.F)
    me.update()
    for v in dung:
        me.materials.append(vat_lieu(v))
    me.polygons.foreach_set('material_index', [dung.index(v) for v in o.vl])
    me.uv_layers.new(name='Bề mặt').data.foreach_set('uv', uv_theo(o, uv))
    if uv1 is not None:
        lay = me.uv_layers.new(name='Mắt xích')
        lay.data.foreach_set('uv', np.array([(uv1[i], 0.) for f in o.F for i in f]).ravel())
    if mau_dinh is not None:
        ca = me.color_attributes.new('Màu', 'FLOAT_COLOR', 'POINT')
        ca.data.foreach_set('color', np.concatenate([mau_dinh, np.ones((len(mau_dinh), 1))], 1).ravel())
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.set_sharp_from_angle(angle=math.radians(goc_sac))
    me.update()
    ob = bpy.data.objects.new(ten, me)
    bpy.context.scene.collection.objects.link(ob)
    S = np.array([[1., 0, 0], [0, 0, -1], [0, 1, 0]])  # khung vật → Blender
    R = S @ np.asarray(M) @ S.T
    T = np.eye(4)
    T[:3, :3] = R
    T[:3, 3] = S @ np.asarray(tam, float) * ti_le
    from mathutils import Matrix
    ob.matrix_world = Matrix(T.tolist())
    wn = ob.modifiers.new('pháp tuyến', 'WEIGHTED_NORMAL')
    wn.keep_sharp, wn.weight = True, 60
    return ob


# ------------------------------------------------------------------ xuất, vá GLB
def va_glb(duong):
    """Đặt lại hệ số vật liệu theo bảng VAI (bộ xuất bỏ hệ số khi có ảnh), bù sáng của ảnh vân; trả số đo của tệp."""
    b = Path(duong).read_bytes()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    con = b[20 + n:]
    for m in j['materials']:
        mau, kl, nham, bo, phap = VAI[m['name']]
        p = m.setdefault('pbrMetallicRoughness', {})
        bu = 1 / TV[bo]['sang_tuyen_tb'] if bo else 1
        p['baseColorFactor'] = [round(min(1., c * bu), 5) for c in tuyen(mau)] + [1]
        co_anh = 'metallicRoughnessTexture' in p
        p['metallicFactor'], p['roughnessFactor'] = kl, round(min(1., nham / TV[bo]['nham_tb']) if co_anh else nham, 4)
        if 'normalTexture' in m:
            m['normalTexture']['scale'] = phap
        m.pop('doubleSided', None)
    t = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode()
    t += b' ' * (-len(t) % 4)
    ra = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(t) + len(con)) + struct.pack('<II', len(t), 0x4E4F534A) + t + con
    Path(duong).write_bytes(ra)
    acc = j['accessors']
    tg = {nd['name']: sum(acc[p['indices']]['count'] // 3 for p in j['meshes'][nd['mesh']]['primitives']) for nd in j['nodes'] if 'mesh' in nd}
    dinh = sum(acc[p['attributes']['POSITION']]['count'] for m in j['meshes'] for p in m['primitives'])
    return {'mb': round(len(ra) / 1e6, 3), 'tam_giac': sum(tg.values()), 'dinh': dinh, 'manh': len(tg), 'theo_manh': tg}
