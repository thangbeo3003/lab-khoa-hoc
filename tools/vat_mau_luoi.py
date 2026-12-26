"""BỘ MÁY VẬT MẪU · dọn lưới sau khi gán nhãn mảnh, trước khi tách: bỏ đảo vụn, làm mượt ranh giới giữa các mảnh. Chạy trong Blender.
Dùng: import vat_mau_luoi as VL; L = VL.don(me, L)   (me: lưới một vật, L: nhãn mảnh cho từng mặt). Bài mốc: tools/tim_nguoi_tach.py.
Vì sao: nhãn loang theo mặt nên ranh giới chạy theo cạnh tam giác (răng cưa), và sót các cụm mặt lạc giữa mảnh khác; lúc tách mảnh chúng thành mảnh vụn."""
from collections import Counter

from mathutils.bvhtree import BVHTree


def ke_mat(me):
    """mặt kề nhau qua cạnh chung → [[mặt kề]]"""
    nb = {}
    for p in me.polygons:
        for e in p.edge_keys: nb.setdefault(e, []).append(p.index)
    ke = [[] for _ in me.polygons]
    for f in nb.values():
        if len(f) == 2: ke[f[0]].append(f[1]); ke[f[1]].append(f[0])
    return ke


def muot_nhan(L, ke, lap=2):
    """mặt theo số đông láng giềng: xoá gai một tam giác ở ranh giới"""
    L = list(L)
    for _ in range(lap):
        M = list(L)
        for i, k in enumerate(ke):
            if len(k) < 2: continue
            (n, c), = Counter(L[b] for b in k).most_common(1)
            if n != L[i] and c >= 2: M[i] = n
        L = M
    return L


def bo_dao(me, L, ke, ti_le=.05, giu=()):
    """cụm mặt liền nhau cùng nhãn mà diện tích < ti_le × diện tích cả nhãn → nhập vào nhãn láng giềng chung nhiều cạnh nhất. giu: nhãn không đụng tới. Trả (L, số cụm đã nhập)."""
    L = list(L); dt = [p.area for p in me.polygons]; tong = Counter(); da_nhap = 0
    for i, n in enumerate(L): tong[n] += dt[i]
    for _ in range(6):
        cum = [-1] * len(L); ds = []
        for i in range(len(L)):
            if cum[i] >= 0: continue
            k = len(ds); cum[i] = k; hang = [i]; mat = []
            while hang:
                a = hang.pop(); mat.append(a)
                for b in ke[a]:
                    if cum[b] < 0 and L[b] == L[i]: cum[b] = k; hang.append(b)
            ds.append(mat)
        doi = 0
        for mat in sorted(ds, key=len):
            n = L[mat[0]]
            if n in giu or sum(dt[a] for a in mat) >= ti_le * tong[n]: continue
            lg = Counter(L[b] for a in mat for b in ke[a] if cum[b] != cum[mat[0]] and L[b] != n)
            if not lg: continue
            m = lg.most_common(1)[0][0]
            for a in mat: L[a] = m
            doi += 1
        da_nhap += doi
        if not doi: break
    return L, da_nhap


def muot_ranh(me, L, lap=10, he_so=.5):
    """đỉnh nằm trên ranh giới hai mảnh trượt về giữa hai đỉnh ranh kề nó rồi bám lại mặt gốc: ranh giới răng cưa thành đường trơn, hai mảnh vẫn chung đỉnh nên không hở.
    Đỉnh ở chỗ ba mảnh gặp nhau và đỉnh trên mép hở của lưới đứng yên. Trả số đỉnh đã dời."""
    bv = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [p.vertices[:] for p in me.polygons])
    mat_canh = {}
    for p in me.polygons:
        for e in p.edge_keys: mat_canh.setdefault(e, []).append(p.index)
    ke = {}; khoa = set()
    for (a, b), f in mat_canh.items():
        if len(f) != 2: khoa.update((a, b)); continue
        if L[f[0]] != L[f[1]]: ke.setdefault(a, set()).add(b); ke.setdefault(b, set()).add(a)
    dong = [v for v, k in ke.items() if len(k) == 2 and v not in khoa]
    for _ in range(lap):
        moi = {}
        for v in dong:
            a, b = ke[v]; co = me.vertices[v].co; dich = co + ((me.vertices[a].co + me.vertices[b].co) / 2 - co) * he_so
            moi[v] = bv.find_nearest(dich)[0] or dich
        for v, co in moi.items(): me.vertices[v].co = co
    me.update(); return len(dong)


def don(me, L, ti_le=.05, giu=(), lap_nhan=2, lap_ranh=10):
    """trọn bộ: làm mượt nhãn → bỏ đảo vụn → làm mượt nhãn → trượt đỉnh ranh giới. Trả nhãn mới; in số liệu."""
    ke = ke_mat(me); n0 = sum(1 for i, k in enumerate(ke) for b in k if b > i and L[i] != L[b])
    L = muot_nhan(L, ke, lap_nhan); L, dao = bo_dao(me, L, ke, ti_le, giu); L = muot_nhan(L, ke, 1); L, dao2 = bo_dao(me, L, ke, ti_le, giu)
    n1 = sum(1 for i, k in enumerate(ke) for b in k if b > i and L[i] != L[b]); dinh = muot_ranh(me, L, lap_ranh)
    print('KQ dọn lưới · nhập %d đảo vụn · cạnh ranh giới %d → %d · trượt %d đỉnh ranh' % (dao + dao2, n0, n1, dinh), flush=True)
    return L
