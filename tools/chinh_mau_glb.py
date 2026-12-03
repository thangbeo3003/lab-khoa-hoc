#!/usr/bin/env python3
"""Chỉnh màu VAI NỀN của tệp GLB sa bàn ngay sau khi xuất từ Blender (bước cuối của lệnh xuất, GUIDE_SA_BAN 3a.6).

Vì sao có bước này (02/12/2026):
- DEFINE_SA_BAN mục 14.4–14.5: nền (cỏ, đồi, tán cây…) phải nhạt hơn thiết bị một nấc — đo bằng window.__kiemMau() (QA E13).
- Mục 15.1: chủ chọn "Dùng mức D" sau khi xem bốn mức thử trên 12-38.
- Máy làm việc không có Blender, và hệ số màu trong GLB không vượt 1 nên không nhuộm bằng nó được.
  Bước này hạ độ bão hoà ngay trên ảnh vân và màu đỉnh của đúng các vật liệu vai nền, giữ sắc độ và độ sáng.
  Chạy lại được bất cứ lúc nào, kể cả sau khi xuất lại từ Blender: hệ số tính so với bản xuất gốc.

Dùng:
    /usr/bin/python3 tools/chinh_mau_glb.py <tệp vào .glb> <tệp ra .glb> [--bai 12-38]
Bản xuất gốc (chưa chỉnh) giữ ở SSD; không chạy chồng hai lần lên cùng một tệp đã chỉnh.
"""
import argparse
import colorsys
import io
import json
import struct
import sys

import numpy as np
from PIL import Image

# Hệ số nhân độ bão hoà theo tiền tố tên vật liệu (tên đặt trong tập lệnh dựng Blender).
# Số chốt bằng đo: chạy xong mở bài, `await window.__kiemMau()` ở khung vào bài, 1440 × 900 và 850 × 820.
QUY_TAC = {
    '12-38': {  # mức D (chủ 02/12: "Dùng mức D"). Đo 02/12 khung vào bài: 1440 → bão hoà khung 0,24, cỏ 0,28, màu đậm 10 %; 850 → 0,25, 0,28, 9 %
        'Cỏ và đất vùng trung du': 0.50,  # ảnh vân cỏ + màu đỉnh của địa hình
        'Tán lá ·': 0.75,  # ảnh lá của hai loại cây
    },
    '11-04': {  # Ammonia bản Blender (03/12): CÙNG hệ số mức D như 12-38, theo tên vật liệu của tools/ammonia_canh.py
        # Chủ 03/12 "màu sắc đừng tối đấy nhé": trên web cỏ ô liu sẫm hơn hẳn ảnh Blender → thêm hệ số sáng 1,45 (nhân trên giá trị TUYẾN TÍNH của ảnh vân).
        # Dò trên trình duyệt 03/12 khung vào bài 940 px: sáng khung 0,63 → 0,70 (12-38: 0,63), bão hoà khung 0,23 → 0,22, cỏ 0,29 → 0,28.
        'Cỏ và đất vùng đồng bằng': (0.50, 1.45),  # (bão hoà, sáng): ảnh vân cỏ + màu đỉnh của địa hình (cùng ảnh co_mat.jpg của 12-38)
        'Tán lá ·': 0.75,  # ảnh lá hai loại cây Poly Haven (cùng tập lệnh tree_parts của 12-38)
        # Bụi cây là màu phẳng: đã hạ bão hoà ngay trong ammonia_canh.py (hệ số màu không đi qua bước này)
    },
    '11-16': {  # Mưa acid bản Blender (03/12): CÙNG hệ số với '11-04' (mức D + cỏ sáng × 1,45, chủ 03/12 "màu sắc đừng tối"); địa hình dựng bằng ammonia_canh.dat_co
        'Cỏ và đất vùng đồng bằng': (0.50, 1.45),
        'Tán lá ·': 0.75,
    },
}


def doc_glb(duong):
    b = open(duong, 'rb').read()
    magic, ver, _ = struct.unpack('<4sII', b[:12])
    if magic != b'glTF' or ver != 2:
        sys.exit('không phải GLB 2.0: ' + duong)
    n_json = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n_json])
    o = 20 + n_json
    n_bin = struct.unpack('<I', b[o:o + 4])[0]
    bin_ = b[o + 8:o + 8 + n_bin]
    views = []
    for v in j['bufferViews']:
        s = v.get('byteOffset', 0)
        views.append(bytearray(bin_[s:s + v['byteLength']]))
    return j, views


def ghi_glb(duong, j, views):
    out = bytearray()
    for i, v in enumerate(views):
        while len(out) % 4:
            out.append(0)
        j['bufferViews'][i]['byteOffset'] = len(out)
        j['bufferViews'][i]['byteLength'] = len(v)
        out += v
    while len(out) % 4:
        out.append(0)
    j['buffers'][0]['byteLength'] = len(out)
    js = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    while len(js) % 4:
        js += b' '
    tong = 12 + 8 + len(js) + 8 + len(out)
    with open(duong, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, tong))
        f.write(struct.pack('<I4s', len(js), b'JSON')); f.write(js)
        f.write(struct.pack('<I4s', len(out), b'BIN\x00')); f.write(out)


def ha_bao_hoa_rgb(rgb, k):
    """rgb: mảng (..., 3) trong 0..1. Nhân bão hoà với k, giữ sắc độ và độ sáng (HSV)."""
    mx = rgb.max(axis=-1, keepdims=True)
    # Kéo mỗi kênh về phía kênh lớn nhất: S' = k·S, V giữ nguyên
    return mx - (mx - rgb) * k


def tach_he_so(v):
    """Quy tắc là số (chỉ bão hoà) hoặc (bão hoà, sáng)."""
    return (float(v[0]), float(v[1])) if isinstance(v, (tuple, list)) else (float(v), 1.0)


def nang_sang_srgb(rgb, sang):
    """Nhân độ sáng trên giá trị tuyến tính (đúng như nhân hệ số màu trong trình duyệt), rồi trả về sRGB."""
    if sang == 1.0:
        return rgb
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4) * sang
    lin = np.clip(lin, 0, 1)
    return np.where(lin <= 0.0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - 0.055)


def chinh_anh(byte_anh, mime, k):
    k, sang = tach_he_so(k)
    im = Image.open(io.BytesIO(bytes(byte_anh)))
    co_alpha = im.mode in ('RGBA', 'LA') or 'transparency' in im.info
    im = im.convert('RGBA' if co_alpha else 'RGB')
    a = np.asarray(im).astype(np.float32) / 255.0
    a[..., :3] = nang_sang_srgb(ha_bao_hoa_rgb(a[..., :3], k), sang)
    im2 = Image.fromarray(np.clip(a * 255.0 + 0.5, 0, 255).astype(np.uint8))
    buf = io.BytesIO()
    if mime == 'image/png':
        im2.save(buf, 'PNG', optimize=True)
    else:
        im2.save(buf, 'JPEG', quality=90, subsampling=0)
    return bytearray(buf.getvalue())


KIEU = {5121: (np.uint8, 255.0), 5123: (np.uint16, 65535.0), 5126: (np.float32, 1.0)}


def chinh_mau_dinh(j, views, acc_idx, k):
    a = j['accessors'][acc_idx]
    dt, mx = KIEU[a['componentType']]
    so = {'VEC3': 3, 'VEC4': 4}[a['type']]
    v = j['bufferViews'][a['bufferView']]
    stride = v.get('byteStride', 0)
    if stride and stride != so * np.dtype(dt).itemsize:
        sys.exit('màu đỉnh xen kẽ, bước này chưa hỗ trợ')
    s = a.get('byteOffset', 0)
    raw = views[a['bufferView']]
    arr = np.frombuffer(bytes(raw[s:s + a['count'] * so * np.dtype(dt).itemsize]), dtype=dt).reshape(-1, so).astype(np.float32) / mx
    arr[:, :3] = ha_bao_hoa_rgb(arr[:, :3], tach_he_so(k)[0])  # màu đỉnh: chỉ bão hoà (sáng đã nhân ở ảnh vân)
    moi = (np.clip(arr * mx + (0.5 if mx > 1 else 0), 0, mx)).astype(dt).tobytes()
    raw[s:s + len(moi)] = moi


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('vao'); ap.add_argument('ra'); ap.add_argument('--bai', default='12-38')
    ap.add_argument('--he-so', help='ghi đè, dạng "Tiền tố=0.4;Tiền tố khác=0.7" (dùng khi dò mức)')
    t = ap.parse_args()
    luat = dict(QUY_TAC[t.bai])
    if t.he_so:
        for cap in t.he_so.split(';'):
            ten, k = cap.rsplit('=', 1); luat[ten.strip()] = float(k)
    j, views = doc_glb(t.vao)
    he_so_vl = {}
    for i, m in enumerate(j['materials']):
        for tien_to, k in luat.items():
            if m.get('name', '').startswith(tien_to):
                he_so_vl[i] = k
    if not he_so_vl:
        sys.exit('không có vật liệu nào khớp quy tắc ' + t.bai)
    da_anh = {}
    for i, k in he_so_vl.items():
        pb = j['materials'][i].get('pbrMetallicRoughness', {})
        if 'baseColorTexture' in pb:
            src = j['textures'][pb['baseColorTexture']['index']]['source']
            img = j['images'][src]
            bv = img['bufferView']
            if bv in da_anh:
                continue
            views[bv] = chinh_anh(views[bv], img.get('mimeType', 'image/jpeg'), k); da_anh[bv] = k
            print(f"ảnh {img.get('name')} ({j['materials'][i]['name']}): bão hoà × {k}")
    so_dinh = 0
    for me in j['meshes']:
        for pr in me['primitives']:
            k = he_so_vl.get(pr.get('material'))
            if k is not None and 'COLOR_0' in pr['attributes']:
                chinh_mau_dinh(j, views, pr['attributes']['COLOR_0'], k); so_dinh += 1
                print(f"màu đỉnh {me.get('name')}: bão hoà × {k}")
    j.setdefault('asset', {}).setdefault('extras', {})['chinh_mau_vai_nen'] = {'bai': t.bai, 'he_so': luat, 'cong_cu': 'tools/chinh_mau_glb.py'}
    ghi_glb(t.ra, j, views)
    print(f'xong: {len(da_anh)} ảnh, {so_dinh} lưới màu đỉnh → {t.ra}')


if __name__ == '__main__':
    main()
