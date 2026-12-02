#!/usr/bin/env python3
"""Dựng thư viện chất liệu dùng chung cho mọi sa bàn từ tài sản đã có nguồn (DEFINE_CHAT_LIEU mục 2c, 02/12/2026).

Chủ 02/12: "còn vật liệu-chất liệu nữa mà-đâu chỉ bối cảnh". Một vai một bộ ảnh vân cho mọi sa bàn;
ảnh màu của vai là vân XÁM TRUNG TÍNH (sáng trung bình khoảng 0,9, bão hoà dưới 0,05) để tô theo màu sơn của từng món.

Nguồn duy nhất: GLB của bài 12-38 (chủ đã nghiệm thu). Không tải gì từ mạng.
Dùng (chạy từ app/):  /usr/bin/python3 tools/lam_thu_vien_chat_lieu.py
Ra: assets/models/chung/chat_lieu/thep_son_van.jpg, thep_son_nham.png
"""
import io
import json
import pathlib
import struct

import numpy as np
from PIL import Image

GOC = pathlib.Path(__file__).resolve().parent.parent
NGUON_GLB = GOC / 'assets/models/h12_nhiet_luyen/than_lo_cao.glb'
RA = GOC / 'assets/models/chung/chat_lieu'
SANG_TB = 0.95  # sáng trung bình của vân xám (luật 3)
TUONG_PHAN = 0.5  # giữ một nửa độ tương phản của tấm thép gỉ gốc: thép sơn nhà máy bẩn nhẹ, không loang như đá (soát ảnh cận Ammonia 02/12)


def anh_trong_glb(duong, ten):
    b = duong.read_bytes()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    binb = b[20 + n + 8:]
    for im in j['images']:
        if im.get('name') == ten:
            v = j['bufferViews'][im['bufferView']]
            s = v.get('byteOffset', 0)
            return Image.open(io.BytesIO(binb[s:s + v['byteLength']]))
    raise SystemExit(f'không thấy ảnh {ten} trong {duong.name}')


def main():
    RA.mkdir(parents=True, exist_ok=True)
    # 1. Vân thép sơn: ảnh màu "Rusty Metal Sheet" của thân lò → độ sáng → kéo trung bình về 0,90, giữ độ tương phản của vết bẩn, gỉ
    mau = np.asarray(anh_trong_glb(NGUON_GLB, 'thep_son_diff').convert('RGB')).astype(np.float32) / 255.0
    sang = mau @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    van = np.clip(SANG_TB + (sang - sang.mean()) / sang.mean() * SANG_TB * TUONG_PHAN, 0, 1)
    Image.fromarray((van * 255 + 0.5).astype(np.uint8)).convert('RGB').save(RA / 'thep_son_van.jpg', quality=90)
    # 2. Độ nhám: kênh xanh lá của ảnh ARM (glTF: R che bóng, G nhám, B kim loại) → chia trung bình để hệ số nhám của từng vai vẫn đúng nghĩa
    arm = np.asarray(anh_trong_glb(NGUON_GLB, 'thep_son_arm').convert('RGB')).astype(np.float32) / 255.0
    g = arm[..., 1]
    nham = np.clip(g / g.mean() * 0.95, 0, 1)
    Image.fromarray((nham * 255 + 0.5).astype(np.uint8)).save(RA / 'thep_son_nham.png', optimize=True)
    print(f'thep_son_van.jpg: sáng TB {van.mean():.2f}, lệch chuẩn {van.std():.3f} · thep_son_nham.png: TB {nham.mean():.2f}, lệch chuẩn {nham.std():.3f}')


if __name__ == '__main__':
    main()
