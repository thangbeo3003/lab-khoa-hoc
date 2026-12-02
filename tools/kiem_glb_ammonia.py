#!/usr/bin/env python3
"""Bộ kiểm hai GLB nhà máy ammonia (CHEM11-04) — chạy không cần Blender, 03/12/2026.

Soát:
  1. Đủ phần tách riêng có tên mà web điều khiển (nha_may_blender.js đòi đúng danh sách này).
  2. Mốc ống Moc_Ong_<tuyến>_<i> trùng từng điểm ROUTES đọc THẲNG từ lessons/h11_ammonia/sa_ban.js (sai ≤ 0,02 đơn vị sa bàn).
  3. Số tam giác và dung lượng (ngân sách brief: mỗi GLB ≤ 6 MB, thân thiết bị ≤ 150 nghìn tam giác).
  4. Ước E18 như window.__kiemChatLieu(): trong các món có thẻ tên, mỗi cặp (lưới, chất liệu) có extras.vai (trừ màu chức năng)
     thì đếm; có extras.anhVan thì tính là có vân thư viện. Mỗi primitive glTF là một lưới riêng ở three.js.
Dùng (từ app/):  python3 tools/kiem_glb_ammonia.py assets/models/h11_ammonia [tệp json ra]
"""
import json
import math
import re
import struct
import sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
TEN_BAT_BUOC = ['Feed_Van', 'Comp_Dongho', 'Comp_Puli', 'Tower_VoTruoc', 'Tower_VoSau', 'Tower_LongVo', 'Tower_TangXucTac1', 'Tower_TangXucTac2',
                'Tower_TangXucTac3', 'Tower_Dongho', 'CatBox_DongHat', 'Sep_CuaKinh', 'Loop_Van', 'Panel_MatBang']
MOC_BAT_BUOC = ['Moc_Feed_Van', 'Moc_Loop_Van', 'Moc_Comp_Dongho', 'Moc_Tower_Dongho', 'Moc_Sep_KinhTam']
MON_CO_THE = ['feed', 'comp', 'tower', 'catbox', 'cool', 'sep', 'loop', 'panel']  # món có thẻ tên trong giao_an.js (E18 chỉ đếm các món này)
CHUC = {'vang', 'kinhToi', 'do', 'dong'}  # do_mau.js: màu chức năng không tính
PL = 0.3


def doc_glb(duong):
    b = Path(duong).read_bytes()
    n = struct.unpack('<I', b[12:16])[0]
    return json.loads(b[20:20 + n]), len(b)


def routes_tu_js():
    src = (APP / 'src/lessons/h11_ammonia/sa_ban.js').read_text(encoding='utf-8')
    khoi = src[src.index('const ROUTES = {'):]
    khoi = khoi[:khoi.index('};')]
    ra = {}
    for m in re.finditer(r'^\s*(\w):\s*\[(.*?)\],', khoi, re.M):
        ra[m.group(1)] = [tuple(float(v) for v in p.split(',')) for p in re.findall(r'V\(([^)]*)\)', m.group(2))]
    return ra


def ma_tran(node):
    """Ma trận 4×4 (hàng) của một nút glTF."""
    if 'matrix' in node:
        m = node['matrix']
        return [[m[c * 4 + r] for c in range(4)] for r in range(4)]
    t = node.get('translation', [0, 0, 0])
    x, y, z, w = node.get('rotation', [0, 0, 0, 1])
    s = node.get('scale', [1, 1, 1])
    R = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
         [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
         [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
    return [[R[r][0] * s[0], R[r][1] * s[1], R[r][2] * s[2], t[r]] for r in range(3)] + [[0, 0, 0, 1]]


def nhan(A, B):
    return [[sum(A[r][k] * B[k][c] for k in range(4)) for c in range(4)] for r in range(4)]


def duyet(j):
    """{tên nút: (ma trận thế giới, chuỗi tổ tiên)}."""
    ra = {}
    con = {i for n in j['nodes'] for i in n.get('children', [])}
    goc = [i for i in range(len(j['nodes'])) if i not in con]

    def di(i, M, to):
        n = j['nodes'][i]
        W = nhan(M, ma_tran(n))
        ten = n.get('name', f'#{i}')
        ra[ten] = (W, to, i)
        for c in n.get('children', []):
            di(c, W, to + [ten])
    I = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]
    for g in goc:
        di(g, I, [])
    return ra


def tam_giac(j):
    n = 0
    for me in j.get('meshes', []):
        for p in me['primitives']:
            if 'indices' in p:
                n += j['accessors'][p['indices']]['count'] // 3
            else:
                n += j['accessors'][p['attributes']['POSITION']]['count'] // 3
    return n


def main():
    thu_muc = Path(sys.argv[1])
    ra_json = Path(sys.argv[2]) if len(sys.argv) > 2 else None
    kq = {'dat': True, 'loi': []}
    j, size = doc_glb(thu_muc / 'nha_may_ammonia.glb')
    jc, size_c = doc_glb(thu_muc / 'boi_canh_ammonia.glb')
    nut = duyet(j)
    thieu = [t for t in TEN_BAT_BUOC + MOC_BAT_BUOC + [f'Mon_{m}' for m in MON_CO_THE + ['pipes']] if t not in nut]
    kq['phan_co_ten_thieu'] = thieu
    if thieu:
        kq['loi'].append('thiếu phần có tên: ' + ', '.join(thieu))
    # mốc ống
    lech_max, so_moc = 0.0, 0
    for k, pts in routes_tu_js().items():
        for i, (x, y, z) in enumerate(pts):
            ten = f'Moc_Ong_{k}_{i}'
            if ten not in nut:
                kq['loi'].append('thiếu mốc ' + ten)
                continue
            W = nut[ten][0]
            d = math.dist((W[0][3], W[1][3], W[2][3]), (x, y - PL, z))
            lech_max = max(lech_max, d)
            so_moc += 1
    kq['moc_ong'] = {'so_moc': so_moc, 'lech_max_don_vi': round(lech_max, 4), 'dat': lech_max <= .02}
    if lech_max > .02:
        kq['loi'].append(f'mốc ống lệch {lech_max:.3f} > 0,02 đơn vị')
    # tam giác, dung lượng
    kq['nha_may'] = {'tam_giac': tam_giac(j), 'mb': round(size / 1e6, 2)}
    kq['boi_canh'] = {'tam_giac_luoi': tam_giac(jc), 'mb': round(size_c / 1e6, 2)}
    if kq['nha_may']['tam_giac'] > 150000:
        kq['loi'].append('thân thiết bị quá 150 nghìn tam giác')
    if size > 6e6 or size_c > 6e6:
        kq['loi'].append('GLB quá 6 MB')
    # E18 ước tính
    mats = j.get('materials', [])
    tong = co_van = 0
    thieu_van = set()
    for ten, (W, to, i) in nut.items():
        mon = next((a[4:] for a in to if a.startswith('Mon_')), None)
        if mon not in MON_CO_THE:
            continue
        n = j['nodes'][i]
        if 'mesh' not in n:
            continue
        for p in j['meshes'][n['mesh']]['primitives']:
            ex = mats[p['material']].get('extras', {}) if 'material' in p else {}
            vai = ex.get('vai')
            if not vai or vai in CHUC:
                continue
            tong += 1
            if ex.get('anhVan'):
                co_van += 1
                pb = mats[p['material']].get('pbrMetallicRoughness', {})
                if 'baseColorTexture' not in pb:
                    kq['loi'].append(f'chất liệu {mats[p["material"]]["name"]} ghi anhVan nhưng không có ảnh màu')
            else:
                thieu_van.add(vai)
    pc = round(co_van / tong * 100) if tong else 0
    kq['e18_uoc'] = {'luoi_than': tong, 'co_van': co_van, 'phan_tram': pc, 'vai_chua_co_van': sorted(thieu_van), 'dat': pc >= 90}
    # chất liệu
    kq['chat_lieu'] = sorted({m['name']: 0 for m in mats})
    kq['dat'] = not kq['loi']
    s = json.dumps(kq, ensure_ascii=False, indent=1)
    if ra_json:
        ra_json.write_text(s, encoding='utf-8')
    print(s)
    sys.exit(0 if kq['dat'] else 1)


if __name__ == '__main__':
    main()
