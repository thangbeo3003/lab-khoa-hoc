"""Bộ dựng hình cho nhà máy ammonia (CHEM11-04): lưới numpy → mesh Blender, vật liệu theo vai, mốc Empty.

Dùng bởi dung_nha_may_ammonia.py (chế độ --chi-tiet). Mọi toạ độ ở đây là TOẠ ĐỘ WEB CỤC BỘ của món, ĐƠN VỊ MÉT
(x sang phải, y lên, z về phía người xem); chuyển sang trục Blender (x, -z, y) ở đúng hàm bl() / lúc tạo mesh.
Quy đổi mét → đơn vị sa bàn KHÔNG nằm ở đây: nằm ở xuat_quy_doi() của dung_nha_may_ammonia.py (một chỗ duy nhất, ngoài tu_bai()).

Chú thích chèn giữa dòng nhiều lệnh dùng /* */ (luật mã của Lab); chú thích cả dòng dùng dấu thăng của Python.
"""

import math

import bpy
import numpy as np

TAU = math.tau
TILE_M = 4.0  # một ô ảnh vân = 4 m trên thép sơn (ảnh vân của thư viện chung là vân loang, không có hướng)

# Bảng vai → [màu, độ nhám, độ kim loại, gắn ảnh vân thư viện]. Chép từ kit/chat_lieu.js BANG (một vai một màu cho mọi bài).
VAI = {
    'son': ('#eceae4', .55, .10, True), 'son2': ('#e3e7e8', .60, .10, True), 'sonToi': ('#8d9296', .55, .30, True),
    'toi': ('#3e4348', .60, .40, True), 'xanh': ('#3d6590', .45, .30, True), 'luc': ('#6c8a77', .50, .25, True),
    'thep': ('#878d93', .45, .60, True),  # thép trần: bộ thep_tran (BO_VAI), từ 03/12 không còn dùng tạm vân thép sơn
    'betong': ('#c4c0b7', .92, 0, True),  # bê tông: bộ be_tong (BO_VAI, Poly Haven CC0, 03/12)
    'vang': ('#d6a42a', .55, .20, False), 'do': ('#b3473c', .60, 0, False), 'dong': ('#b08d48', .40, .70, False),
    'kinhToi': ('#33454f', .15, .30, False),
    'longVo': ('#2a3238', .80, .10, False),  # lòng tháp tối (web cũng dùng #2a3238)
    'hatFe': ('#3a3f44', .95, 0, False),  # hạt xúc tác; web thay bằng vật liệu phát sáng 'hot'
    'kinhTrong': ('#8fb4c6', .12, 0, False),  # kính trong cửa soi
    'khoMau': ('#9aa0a6', .70, .10, False),  # nhà kho, mái tôn (cảnh)
    'matSo': ('#fbfcfc', .50, 0, False),  # mặt đồng hồ: web thay bằng ảnh số vẽ kim
}
# màu chức năng của ống (kit/chat_lieu.js CHUC_NANG): không vai, không ảnh vân
CHUC_NANG = {'ong_cong_nghe': '#3b7bff', 'ong_tuan_hoan': '#e07b2a', 'ong_phu_tro': '#13b8c6', 'ong_cn': '#3b7bff', 'ong_th_dac': '#e07b2a'}
VAI_CO_VAN = [k for k, v in VAI.items() if v[3]]
VAI_BANG = ['son', 'son2', 'betong', 'sonToi', 'thep', 'toi', 'vang', 'xanh', 'luc', 'do', 'dong', 'kinhToi']  # đúng các khoá BANG của kit/chat_lieu.js
# BỘ ẢNH CỦA VAI trong thư viện chung (DEFINE_CHAT_LIEU 2c luật 1–2; 03/12 thêm ba bộ CC0). Vai có ảnh vân mà không ghi ở đây dùng bộ thép sơn.
# Vai 'gach', 'gachToi' khai ở bài (mua_acid_thiet_bi.py): cùng vai gạch chịu lửa, gachToi chỉ là màu gạch sẫm của gờ (màu là tham số của món).
BO_VAI = {'betong': 'be_tong', 'thep': 'thep_tran', 'gach': 'gach_chiu_lua', 'gachToi': 'gach_chiu_lua'}
VAI_GOC = {'gachToi': 'gach'}  # tên vai ghi vào GLB (extras.vai) cho __kiemChatLieu (E17, E18)
BO_CC0 = ('be_tong', 'gach_chiu_lua', 'thep_tran')  # ba bộ có ảnh pháp tuyến, cỡ thật riêng và bù sáng (thep_son giữ nguyên như bản đã duyệt)
CANH_THU_VIEN = {  # vật liệu BỐI CẢNH (tên đặt ở ammonia_canh.py, mua_acid_canh.py) → bộ của thư viện; gắn bằng gan_thu_vien_canh()
    'Sân bê tông ấm': 'be_tong', 'Mép sân': 'be_tong', 'Bó vỉa': 'be_tong', 'Thép mạ rào': 'thep_tran', 'Thép cột đèn': 'thep_tran'}
_TV = {}


def thu_vien_json(thu_vien):
    """Số đo của thư viện (tools/lam_thu_vien_chat_lieu.py ghi): cỡ thật một ô ảnh, sáng tuyến tính TB, độ mạnh pháp tuyến."""
    if 'j' not in _TV:
        import json
        _TV['j'] = json.loads((thu_vien / 'thu_vien.json').read_text(encoding='utf-8'))
    return _TV['j']


def bo_cua(vai):
    if vai in BO_VAI:
        return BO_VAI[vai]
    return 'thep_son' if vai in VAI and VAI[vai][3] else None


def gan_ban_do(m, bo, rgb, thu_vien, nham, kim, mau_dinh=False):
    """Gắn bộ ảnh `bo` của thư viện vào vật liệu m (Principled BSDF). rgb: màu tuyến tính của vai.
    Bộ CC0: Mapping co ô ảnh về cỡ thật (UV của mọi lưới tính bằng mét / TILE_M), màu nhân hệ số bù sáng 1 / sáng tuyến tính TB của ảnh màu
    (màu trung bình của bề mặt = đúng màu vai, không tối đi), nhám G + kim loại B lấy cùng ảnh (bộ xuất glTF dùng thẳng ảnh thư viện),
    pháp tuyến OpenGL. Hệ số nhám, kim loại, tỉ lệ lặp ghi vào custom prop → extras → va_thu_vien_glb() đặt lại sau khi xuất.
    mau_dinh=True: màu đến từ màu đỉnh (sân bối cảnh) — nhân ảnh với nút màu đỉnh đang nối, bù sáng làm ở màu đỉnh."""
    nodes, links = m.node_tree.nodes, m.node_tree.links
    sh = nodes.get('Principled BSDF')
    tv = thu_vien_json(thu_vien)[bo]
    cc0 = bo in BO_CC0
    bu = 1 / tv['sang_tuyen_tb'] if cc0 else 1.0
    vec = None
    if cc0:
        tc = nodes.new('ShaderNodeTexCoord')
        mp = nodes.new('ShaderNodeMapping')
        s = TILE_M / tv['co_m']
        mp.inputs['Scale'].default_value = (s, s, 1)
        links.new(tc.outputs['UV'], mp.inputs['Vector'])
        vec = mp.outputs['Vector']
        m['lapVan'] = round(s, 4)

    def anh(ten, mau):
        t = nodes.new('ShaderNodeTexImage')
        t.image = anh_van(thu_vien / ten, mau)
        if vec is not None:
            links.new(vec, t.inputs['Vector'])
        return t
    tx = anh(tv['van'], True)
    mul = nodes.new('ShaderNodeMixRGB')
    mul.blend_type = 'MULTIPLY'
    mul.inputs[0].default_value = 1
    links.new(tx.outputs['Color'], mul.inputs[1])
    if mau_dinh and sh.inputs['Base Color'].is_linked:
        links.new(sh.inputs['Base Color'].links[0].from_socket, mul.inputs[2])
    else:
        mul.inputs[2].default_value = (*[min(1.0, c * bu) for c in rgb], 1)
        if cc0:
            m['mauBu'] = [round(min(1.0, c * bu), 5) for c in rgb]  # bộ xuất glTF bỏ hệ số màu khi nhân với ảnh: va_thu_vien_glb() đặt lại
    links.new(mul.outputs[0], sh.inputs['Base Color'])
    tn = anh(tv['nham'], False)
    sep = nodes.new('ShaderNodeSeparateColor')
    links.new(tn.outputs['Color'], sep.inputs['Color'])
    links.new(sep.outputs['Green'], sh.inputs['Roughness'])
    if cc0:
        links.new(sep.outputs['Blue'], sh.inputs['Metallic'])  # B = 1: hệ số kim loại của vai đặt lại sau khi xuất
        tp = anh(tv['phap'], False)
        nm = nodes.new('ShaderNodeNormalMap')
        nm.inputs['Strength'].default_value = tv['phap_manh']
        links.new(tp.outputs['Color'], nm.inputs['Color'])
        links.new(nm.outputs['Normal'], sh.inputs['Normal'])
        m['bo'], m['nham'], m['kimLoai'], m['buSang'], m['phapManh'] = bo, nham, kim, round(bu, 4), tv['phap_manh']
    m['anhVan'] = 'chung/chat_lieu/' + tv['van']
    return bu


def uv_hop_doi_tuong(ob, tile=TILE_M):
    """UV chiếu hộp theo mét (cùng cách uv_hop) cho lưới bối cảnh dựng bằng bc.mesh (chưa có UV): toạ độ đối tượng là mét."""
    me = ob.data
    if me.uv_layers:
        return False
    V = np.array([(v.co.x, v.co.z, -v.co.y) for v in me.vertices], float)  # Blender → web (x, y lên, z)
    loops = [list(p.vertices) for p in me.polygons]
    lay = me.uv_layers.new(name='Bề mặt')
    lay.data.foreach_set('uv', uv_hop(V, loops, tile))
    return True


def gan_thu_vien_canh(thu_vien, bang=None):
    """Bối cảnh: mọi lưới có vật liệu ở CANH_THU_VIEN nhận UV mét và bộ ảnh thư viện. Sân màu đỉnh: màu đỉnh nhân hệ số bù sáng (≤ 1).
    Trả {tên vật liệu: số lưới}."""
    bang = bang or CANH_THU_VIEN
    da, dem = set(), {}
    for ob in list(bpy.data.objects):
        if ob.type != 'MESH':
            continue
        mats = [s.material for s in ob.material_slots if s.material and s.material.name.split('.')[0] in bang]
        if not mats:
            continue
        uv_hop_doi_tuong(ob)
        for m in mats:
            ten = m.name.split('.')[0]
            dem[ten] = dem.get(ten, 0) + 1
            if m.name in da:
                continue
            da.add(m.name)
            sh = m.node_tree.nodes.get('Principled BSDF')
            mau_dinh = sh.inputs['Base Color'].is_linked
            rgb = tuple(sh.inputs['Base Color'].default_value[:3])
            bu = gan_ban_do(m, bang[ten], rgb, thu_vien, sh.inputs['Roughness'].default_value, sh.inputs['Metallic'].default_value, mau_dinh=mau_dinh)
            if mau_dinh:
                m['mauDinhBu'] = True
        for m in mats:
            if m.get('mauDinhBu') and ob.data.color_attributes:
                ca = ob.data.color_attributes[0]
                if not ob.data.get('daBuSang'):
                    for d in ca.data:
                        c = d.color
                        d.color = (min(1., c[0] * m['buSang']), min(1., c[1] * m['buSang']), min(1., c[2] * m['buSang']), c[3])
                    ob.data['daBuSang'] = True
    return dem


def tuyen(hex_):
    def lin(v):
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(lin(int(hex_[i:i + 2], 16) / 255) for i in (1, 3, 5))


def bl(x, y, z):
    """Toạ độ web (Y lên, +Z về phía người xem) → Blender (Z lên)."""
    return (x, -z, y)


def M_truc(truc):
    """Ma trận đưa trục Y cục bộ của hình quay sang trục đã chọn."""
    if truc == 'y':
        return np.eye(3)
    if truc == 'x':
        return np.array([[0., 1, 0], [-1, 0, 0], [0, 0, 1]])
    if truc == 'z':
        return np.array([[1., 0, 0], [0, 0, -1], [0, 1, 0]])
    raise ValueError(truc)


def M_ry(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0., s], [0, 1, 0], [-s, 0, c]])


def M_rx(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1., 0, 0], [0, c, -s], [0, s, c]])


def M_rz(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0.], [s, c, 0], [0, 0, 1]])


# ---------------------------------------------------------------- hình gốc (trả về đỉnh, mặt)
def lathe(prof, n=32, a0=0.0, a1=TAU, kin=False, cap=True):
    """Hình tròn xoay quanh trục Y. prof = [(bán kính, cao), ...]; kin=True: đường viền khép kín (tiết diện có độ dày)."""
    full = abs((a1 - a0) - TAU) < 1e-9
    cols = n if full else n + 1
    V, idx = [], [[None] * cols for _ in prof]
    for i, (r, h) in enumerate(prof):
        if abs(r) < 1e-9:
            V.append((0., h, 0.))
            for j in range(cols):
                idx[i][j] = len(V) - 1
        else:
            for j in range(cols):
                a = a0 + (a1 - a0) * j / n
                V.append((r * math.cos(a), h, r * math.sin(a)))
                idx[i][j] = len(V) - 1
    F = []

    def dedupe(q):
        out = []
        for x in q:
            if not out or out[-1] != x:
                out.append(x)
        if len(out) > 1 and out[0] == out[-1]:
            out.pop()
        return tuple(out) if len(out) >= 3 else None
    for i in list(range(len(prof) - 1)) + ([len(prof) - 1] if kin else []):
        i2 = (i + 1) % len(prof)
        for j in range(n):
            j2 = (j + 1) % cols if full else j + 1
            f = dedupe([idx[i][j], idx[i2][j], idx[i2][j2], idx[i][j2]])
            if f:
                F.append(f)
    if not full and cap:
        for col in (0, cols - 1):
            f = dedupe([idx[i][col] for i in range(len(prof))])
            if f:
                F.append(f)
    return np.array(V, float), F


def hop_hinh(w, h, d):
    x, y, z = w / 2, h / 2, d / 2
    V = np.array([(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)], float)
    return V, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (0, 4, 7, 3)]


def torus_hinh(R, r, n=28, m=8, a0=0.0, a1=TAU):
    prof = [(R + r * math.cos(TAU * i / m), r * math.sin(TAU * i / m)) for i in range(m)]
    return lathe(prof, n, a0, a1, kin=True)


def cau_hinh(r, n=14, m=8):
    prof = [(r * math.sin(math.pi * i / m), -r * math.cos(math.pi * i / m)) for i in range(m + 1)]
    return lathe(prof, n)


def chom_prof(r, k=.5, m=10, len_=0.0, cao=0.0, tren=True):
    """Đường viền đầu elip (2:1 khi k = 0,5) từ mép thân (bán kính r, cao `cao`) lên đỉnh. tren=False: đầu dưới."""
    pts = [(r * math.cos(math.pi / 2 * i / m), k * r * math.sin(math.pi / 2 * i / m)) for i in range(m + 1)]
    if tren:
        return [(x, cao + y) for x, y in pts]
    return [(x, cao - y) for x, y in pts]


# ---------------------------------------------------------------- khối chứa lưới
class Khoi:
    """Một đối tượng Blender (nhiều vật liệu). pivot = gốc toạ độ của đối tượng, nằm trong khung của món."""

    def __init__(s, ten, pivot=(0., 0., 0.), rot=(0., 0., 0.), prop=None, dong=True, uv='hop'):
        s.ten, s.pivot, s.rot, s.prop, s.dong, s.uv = ten, np.array(pivot, float), rot, prop or {}, dong, uv
        s.V, s.F, s.S, s.vl, s.n = [], [], [], [], 0

    def them(s, vai, V, F, M=None, t=(0, 0, 0), mem=True):
        V = np.asarray(V, float)
        if M is not None:
            V = V @ np.asarray(M).T
        V = V + np.asarray(t, float)
        s.V.append(V)
        s.F += [tuple(i + s.n for i in f) for f in F]
        s.S += [mem] * len(F)
        s.vl += [vai] * len(F)
        s.n += len(V)

    def nap(s, o, M=None, t=(0, 0, 0)):
        """Gộp khối khác (đã dựng ở gốc riêng) vào đây, có xoay M và dời t."""
        V = np.concatenate(o.V) if o.V else np.zeros((0, 3))
        if M is not None:
            V = V @ np.asarray(M).T
        s.V.append(V + np.asarray(t, float))
        s.F += [tuple(i + s.n for i in f) for f in o.F]
        s.S += o.S
        s.vl += o.vl
        s.n += len(V)

    # ---- hình thường dùng. (x, y, z) là TÂM.
    def hop(s, vai, x, y, z, w, h, d, ry=0.0):
        V, F = hop_hinh(w, h, d)
        s.them(vai, V, F, M_ry(ry) if ry else None, (x, y, z), mem=False)

    def tru(s, vai, x, y, z, r, h, truc='y', n=24, r2=None, mem=True, cap=True):
        r2 = r if r2 is None else r2
        V, F = lathe([(0, -h / 2), (r, -h / 2), (r2, h / 2), (0, h / 2)], n, cap=cap)
        s.them(vai, V, F, M_truc(truc), (x, y, z), mem=mem)

    def quay(s, vai, prof, x, y, z, truc='y', n=32, a0=0.0, a1=TAU, kin=False, mem=True, M=None):
        V, F = lathe(prof, n, a0, a1, kin)
        s.them(vai, V, F, M if M is not None else M_truc(truc), (x, y, z), mem=mem)

    def vong(s, vai, x, y, z, R, r, truc='y', n=28, a0=0.0, a1=TAU, m=8, M=None):
        V, F = torus_hinh(R, r, n, m, a0, a1)
        s.them(vai, V, F, M if M is not None else M_truc(truc), (x, y, z))

    def cau(s, vai, x, y, z, r, n=12, sx=1., sy=1., sz=1.):
        V, F = cau_hinh(r, n, max(4, n // 2))
        V = V * np.array([sx, sy, sz])
        s.them(vai, V, F, None, (x, y, z))

    def doan(s, vai, A, B, r, n=12, cap=True):
        """Ống thẳng từ A đến B (toạ độ web cục bộ)."""
        A, B = np.array(A, float), np.array(B, float)
        L = float(np.linalg.norm(B - A))
        if L < 1e-6:
            return
        d = (B - A) / L
        # ma trận đưa trục Y sang hướng d
        y = np.array([0., 1, 0])
        v = np.cross(y, d)
        c = float(np.dot(y, d))
        if np.linalg.norm(v) < 1e-9:
            M = np.eye(3) if c > 0 else np.diag([1., -1, -1])
        else:
            vx = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
            M = np.eye(3) + vx + vx @ vx * (1 / (1 + c))
        V, F = lathe([(0, -L / 2), (r, -L / 2), (r, L / 2), (0, L / 2)], n, cap=cap)
        s.them(vai, V, F, M, (A + B) / 2)

    def bich(s, vai, x, y, z, R, t, truc='y', nbu=8, rbu=None, vai_bu='thep', n=28):
        """Mặt bích: đĩa Ø2R dày t, vòng bu lông; đĩa nằm trên trục `truc`, tâm (x, y, z)."""
        s.tru(vai, x, y, z, R, t, truc, n=n)
        rbu = rbu or R * .13
        M = M_truc(truc)
        for i in range(nbu):
            a = TAU * (i + .5) / nbu
            P = M @ np.array([(R * .78) * math.cos(a), t / 2 + rbu * .45, (R * .78) * math.sin(a)])
            V, F = lathe([(0, -rbu * .5), (rbu, -rbu * .5), (rbu, rbu * .5), (0, rbu * .5)], 6)
            s.them(vai_bu, V, F, M, np.array([x, y, z]) + P, mem=False)

    def ong_co(s, vai, pts, r, vai_cut=None, vai_bich='thep', bich=True, n=12, cau_cut=True):
        """Ống chạy vuông góc qua các điểm; khuỷu bằng cầu; mặt bích hai đầu."""
        vai_cut = vai_cut or vai
        for i in range(1, len(pts)):
            s.doan(vai, pts[i - 1], pts[i], r, n)
            if cau_cut and i < len(pts) - 1:
                s.cau(vai_cut, *pts[i], r * 1.03, n=n)
        if bich:
            for i, j in ((0, 1), (len(pts) - 1, len(pts) - 2)):
                P, Q = np.array(pts[i], float), np.array(pts[j], float)
                d = (Q - P) / max(np.linalg.norm(Q - P), 1e-9)
                c = P + d * r * .12
                ax = 'x' if abs(d[0]) > .7 else ('y' if abs(d[1]) > .7 else 'z')
                s.bich(vai_bich, *c, r * 1.6, r * .26, ax, nbu=8, rbu=r * .13, n=20)


def lan_can_cung(k, vai, x, y, z, R, a0, a1, cao=1.1, n=24, rr=.035, vai_cot='vang', cot=0.0):
    """Lan can cao 1,1 m theo cung tròn bán kính R (góc a0→a1, đo từ +x quay về +z): hai thanh ngang, cột, chân ốp."""
    for h in (cao, cao * .5):
        k.vong(vai, x, y + h, z, R, rr, 'y', n=n, a0=a0, a1=a1, m=6)
    k.vong(vai, x, y + .05, z, R, rr * .8, 'y', n=n, a0=a0, a1=a1, m=6)  # chân ốp (toe board)
    nc = max(2, int(abs(a1 - a0) * R / 1.6))
    for i in range(nc + 1):
        a = a0 + (a1 - a0) * i / nc
        k.tru(vai_cot, x + R * math.cos(a), y + cao / 2, z + R * math.sin(a), rr * .9, cao, n=6, mem=False)


def san_cung(k, x, y, z, r_than, rong, a0, a1, vai='vang', n=28):
    """Sàn thao tác dạng cung (lưới thép) rộng `rong` quanh thân bán kính r_than, kèm lan can 1,1 m."""
    R0, R1 = r_than + .02, r_than + rong
    prof = [(R1, 0), (R0, 0), (R0, .12), (R1, .12)]
    k.quay(vai, prof, x, y, z, 'y', n=n, a0=a0, a1=a1, kin=True)
    # dầm đỡ hướng tâm bên dưới
    nd = max(2, int(abs(a1 - a0) * (r_than + rong / 2) / 1.8))
    for i in range(nd + 1):
        a = a0 + (a1 - a0) * i / nd
        c, s_ = math.cos(a), math.sin(a)
        k.doan('toi', (x + R0 * c, y - .05, z + R0 * s_), (x + (R1 - .1) * c, y - .55, z + (R1 - .1) * s_), .06, n=6)
    lan_can_cung(k, vai, x, y + .12, z, R1, a0, a1, n=n)


def thang_long(k, x, y0, y1, z, huong=1, vai='vang', rong=.55, long_tu=2.4, r_long=.42):
    """Thang đứng có lồng bảo vệ; thang nằm trong mặt phẳng x–y tại z; huong=+1: lồng quay về +z, −1: về −z."""
    for sx in (-1, 1):
        k.hop(vai, x + sx * rong / 2, (y0 + y1) / 2, z, .06, y1 - y0, .06)
    for i in range(int((y1 - y0) / .3)):
        k.tru(vai, x, y0 + .15 + i * .3, z, .02, rong, 'x', n=6, mem=False)
    zc = z + huong * .3
    ac = math.pi / 2 if huong > 0 else -math.pi / 2
    a0, a1 = ac - math.pi * .75, ac + math.pi * .75
    yy = y0 + long_tu
    while yy < y1 - .2:
        k.vong(vai, x, yy, zc, r_long, .018, 'y', n=14, a0=a0, a1=a1, m=5)
        yy += .9
    for t in (-.75, -.375, 0, .375, .75):
        a = ac + t * math.pi
        k.tru(vai, x + r_long * math.cos(a), (y0 + long_tu + y1) / 2, zc + r_long * math.sin(a), .014, y1 - y0 - long_tu, n=5, mem=False)


def tay_van(k, x, y, z, R, vai='do', r_nan=.05, nan=4):
    """Vô lăng nằm ngang (trục thẳng đứng): vành xuyến, nan, moay-ơ."""
    k.vong(vai, x, y, z, R, r_nan, 'y', n=24, m=6)
    for i in range(max(2, nan // 2)):
        k.quay(vai, [(0, -R), (r_nan * .7, -R), (r_nan * .7, R), (0, R)], x, y, z, n=6, M=M_ry(math.pi * i / max(2, nan // 2)) @ M_truc('x'), mem=False)
    k.tru(vai, x, y, z, R * .16, r_nan * 3, 'y', n=12)


# ---------------------------------------------------------------- món: tập hợp khối, tạo đối tượng Blender
class Mon:
    def __init__(s, ten, at_m, **prop):
        s.ten, s.at, s.prop = ten, at_m, prop  # at_m: vị trí gốc món trong sa bàn, MÉT (x, y, z) web
        s.khoi = {}
        s.moc = []  # (tên, (x, y, z)) điểm mốc trong khung món, mét
        s.chinh = s.them_khoi(f'{ten}_than')
        s.empty = None

    def them_khoi(s, ten, pivot=(0., 0., 0.), rot=(0., 0., 0.), prop=None, **kw):
        k = Khoi(ten, pivot, rot, prop, **kw)
        s.khoi[ten] = k
        return k


MAT_CACHE = {}


def anh_van(duong, mau=True):
    img = bpy.data.images.load(str(duong), check_existing=True)
    img.colorspace_settings.name = 'sRGB' if mau else 'Non-Color'
    return img


def vat_lieu(vai, thu_vien):
    """Vật liệu theo vai. thu_vien: thư mục chung/chat_lieu (bộ ảnh theo BO_VAI / bo_cua(), số đo ở thu_vien.json)."""
    if vai in MAT_CACHE:
        return MAT_CACHE[vai]
    if vai in CHUC_NANG:
        mau, nham, kl, co_van = CHUC_NANG[vai], .4, .15, False
        ten = 'Chức năng · ' + vai
    else:
        mau, nham, kl, co_van = VAI[vai]
        ten = 'Vai · ' + vai
    m = bpy.data.materials.new(ten)
    rgb = tuyen(mau)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    sh = nodes.get('Principled BSDF')
    sh.inputs['Base Color'].default_value = (*rgb, 1)
    sh.inputs['Roughness'].default_value = nham
    sh.inputs['Metallic'].default_value = kl
    if vai == 'kinhTrong':
        sh.inputs['Alpha'].default_value = .45
    bo = bo_cua(vai) if vai not in CHUC_NANG else None
    if bo:  # bộ ảnh của vai trong thư viện chung (thep_son như cũ; be_tong, thep_tran, gach_chiu_lua từ 03/12)
        gan_ban_do(m, bo, rgb, thu_vien, nham, kl)
    if vai in VAI:
        m['vai'] = vai
    if vai in CHUC_NANG:
        m['chucNang'] = vai
    MAT_CACHE[vai] = m
    return m


def uv_hop(V, F, tile=TILE_M):
    """UV chiếu hộp theo mét: mỗi mặt lấy hai trục ít lệch nhất với pháp tuyến. Trả mảng UV theo thứ tự góc mặt."""
    out = []
    for f in F:
        a, b, c = V[f[0]], V[f[1]], V[f[2]]
        nrm = np.abs(np.cross(b - a, c - a))
        ax = int(np.argmax(nrm))
        for i in f:
            p = V[i]
            u, v = ((p[2], p[1]), (p[0], p[2]), (p[0], p[1]))[ax]
            out.append((u / tile, v / tile))
    return np.array(out, float).ravel()


def tao_mesh(khoi, parent, thu_vien):
    """Khối → đối tượng Blender con của Empty món. dong=True: lưới đóng, tính lại pháp tuyến hướng ra ngoài."""
    import bmesh
    V = np.concatenate(khoi.V) if khoi.V else np.zeros((0, 3))
    if not len(V):
        return None
    V = V - khoi.pivot
    vai_list = list(dict.fromkeys(khoi.vl))
    me = bpy.data.meshes.new(khoi.ten)
    Vb = np.column_stack((V[:, 0], -V[:, 2], V[:, 1]))
    me.from_pydata(Vb.tolist(), [], khoi.F)
    me.update()
    for v in vai_list:
        me.materials.append(vat_lieu(v, thu_vien))
    idx = {v: i for i, v in enumerate(vai_list)}
    me.polygons.foreach_set('material_index', [idx[v] for v in khoi.vl])
    me.polygons.foreach_set('use_smooth', [bool(x) for x in khoi.S])
    dong, uv = khoi.dong, khoi.uv
    if dong:
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
    if uv == 'hop':
        lay = me.uv_layers.new(name='Bề mặt')
        loops = [list(p.vertices) for p in me.polygons]
        arr = uv_hop(V, loops)
        lay.data.foreach_set('uv', arr)
    elif uv is not None:
        lay = me.uv_layers.new(name='Bề mặt')
        lay.data.foreach_set('uv', uv(me, V))
    ob = bpy.data.objects.new(khoi.ten, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    ob.location = bl(*khoi.pivot)
    ob.rotation_euler = khoi.rot
    for k_, v in khoi.prop.items():
        ob[k_] = v
    return ob


def moc_empty(ten, parent, p, kich_thuoc=.5):
    e = bpy.data.objects.new(ten, None)
    e.empty_display_type = 'PLAIN_AXES'
    e.empty_display_size = kich_thuoc
    bpy.context.scene.collection.objects.link(e)
    e.parent = parent
    e.location = bl(*p)
    return e
