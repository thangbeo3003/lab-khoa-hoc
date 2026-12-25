#!/usr/bin/env python3
"""Nén thêm lưới của vật Lab khám phá, chạy SAU nen_glb.py (ảnh WebP, pháp tuyến int8). Không đổi tên node, tâm quay, vật liệu.

  /usr/bin/python3 tools/kham_pha_nen.py <vào.glb> <ra.glb>

Vị trí float32 → int16 chuẩn hoá (nút mang thêm tỉ lệ đều; tâm và hướng của nút giữ nguyên); UV ảnh vân → int16 (KHR_texture_transform nhân lại);
UV thứ hai → uint16; màu đỉnh → uint8. three r160 đọc sẵn. Sai số vị trí ≤ nửa phần 32767 của mảnh lớn nhất, dưới 0,01 mm.
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chinh_mau_glb import doc_glb, ghi_glb  # noqa: E402


def main():
    vao, ra = sys.argv[1:3]
    j, views = doc_glb(vao)
    acc, bv = j['accessors'], j['bufferViews']

    def doc(i, n):
        a = acc[i]
        assert a['componentType'] == 5126 and not a.get('byteOffset') and 'byteStride' not in bv[a['bufferView']], i
        return np.frombuffer(bytes(views[a['bufferView']]), '<f4', a['count'] * n).reshape(-1, n).astype(np.float64)

    def ghi(i, x, buoc, loai, mm=False):
        a = acc[i]
        a['componentType'], a['normalized'] = loai, True
        a.pop('min', None), a.pop('max', None)
        if mm:
            a['min'], a['max'] = [int(v) for v in x[:, :3].min(0)], [int(v) for v in x[:, :3].max(0)]
        views[a['bufferView']] = bytearray(x.tobytes())
        bv[a['bufferView']]['byteStride'] = buoc
    prims = [(m, p) for m in j['meshes'] for p in m['primitives']]
    # UV ảnh vân: một hệ số chung cho cả tệp
    uv0 = {p['attributes']['TEXCOORD_0'] for _, p in prims if 'TEXCOORD_0' in p['attributes']}
    he = float(np.ceil(max(np.abs(doc(i, 2)).max() for i in uv0)))
    for i in uv0:
        ghi(i, np.rint(doc(i, 2) / he * 32767).astype('<i2'), 4, 5122)
    for m in j['materials']:
        p = m.get('pbrMetallicRoughness', {})
        for t in (p.get('baseColorTexture'), p.get('metallicRoughnessTexture'), m.get('normalTexture')):
            if t and not t.get('texCoord'):
                t.setdefault('extensions', {})['KHR_texture_transform'] = {'scale': [he, he]}
    for i in {p['attributes']['TEXCOORD_1'] for _, p in prims if 'TEXCOORD_1' in p['attributes']}:
        ghi(i, np.rint(np.clip(doc(i, 2), 0, 1) * 65535).astype('<u2'), 4, 5123)
    for i in {p['attributes']['COLOR_0'] for _, p in prims if 'COLOR_0' in p['attributes']}:
        a = acc[i]
        if a['componentType'] == 5126:
            n = 4 if a['type'] == 'VEC4' else 3
            c = np.concatenate([doc(i, n)[:, :3], np.ones((a['count'], 1))], 1)
            a['type'] = 'VEC4'
            ghi(i, np.rint(np.clip(c, 0, 1) * 255).astype('u1'), 4, 5121)
    # vị trí: tỉ lệ đều theo từng lưới
    for k, m in enumerate(j['meshes']):
        ds = {p['attributes']['POSITION'] for p in m['primitives']}
        V = {i: doc(i, 3) for i in ds}
        s = max(np.abs(v).max() for v in V.values())
        for i, v in V.items():
            q = np.zeros((len(v), 4), '<i2')
            q[:, :3] = np.rint(v / s * 32767)
            ghi(i, q, 8, 5122, True)
        for nd in j['nodes']:
            if nd.get('mesh') == k:
                assert 'scale' not in nd or np.allclose(nd['scale'], 1, atol=1e-5), nd
                nd['scale'] = [float(s)] * 3
    for k in ('extensionsUsed', 'extensionsRequired'):
        j[k] = sorted(set(j.get(k, [])) | {'KHR_mesh_quantization', 'KHR_texture_transform'})
    ghi_glb(ra, j, views)
    print('KQ', Path(ra).name, f'{Path(vao).stat().st_size / 1e6:.2f} → {Path(ra).stat().st_size / 1e6:.2f} MB', 'hệ số UV', he)


if __name__ == '__main__':
    main()
