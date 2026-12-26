#!/usr/bin/env python3
"""Nén thêm lưới của vật Lab khám phá, chạy SAU nen_glb.py (ảnh WebP, pháp tuyến int8). Không đổi tên node, tâm quay, vật liệu.

  /usr/bin/python3 tools/kham_pha_nen.py <vào.glb> <ra.glb> [--meshopt]

Vị trí float32 → int16 chuẩn hoá (nút mang thêm tỉ lệ đều; tâm và hướng của nút giữ nguyên); UV ảnh vân → int16 (KHR_texture_transform nhân lại);
UV thứ hai → uint16; màu đỉnh → uint8. three r160 đọc sẵn. Sai số vị trí ≤ nửa phần 32767 của mảnh lớn nhất, dưới 0,01 mm.
--meshopt: xếp lại thứ tự đỉnh rồi nén không mất dữ liệu bằng EXT_meshopt_compression (vật nhiều lưới, ví dụ hộp số). Cần Node và gói meshoptimizer
(thư mục node_modules ở biến KHAM_PHA_NM, mặc định SSD ben_bao_tri_1812). Bộ máy web có sẵn bộ giải nén.
"""
import os
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chinh_mau_glb import doc_glb, ghi_glb  # noqa: E402


NM = os.environ.get('KHAM_PHA_NM', '/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/ben_bao_tri_1812/node_modules')
JS = r'''
import { readFileSync, writeFileSync } from 'node:fs';
const [nm, vao, ra] = process.argv.slice(-3);
const goi = (await import(`${nm}/meshoptimizer/meshopt_encoder.js`)).default, E = goi.MeshoptEncoder ?? goi; await E.ready;
const b = readFileSync(vao), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n);
const bv = j.bufferViews, acc = j.accessors, xem = (i) => { const v = bv[i]; return new Uint8Array(bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)); };
const moi = new Map(), CO = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, SO = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
for (const m of j.meshes) for (const p of m.primitives) {
  const ai = acc[p.indices], raw = xem(ai.bufferView), I = new Uint32Array(ai.componentType === 5125 ? new Uint32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)) : new Uint16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)));
  const [remap, dung] = E.reorderMesh(I, true, true);
  const nho = dung <= 65535; ai.componentType = nho ? 5123 : 5125; delete ai.min; delete ai.max;
  const di = nho ? new Uint16Array(I) : I, bi = new Uint8Array(di.buffer, di.byteOffset, di.byteLength), k = nho ? 2 : 4;
  moi.set(ai.bufferView, { goc: bi.length, stride: k, count: I.length, mode: 'TRIANGLES', du: E.encodeGltfBuffer(bi, I.length, k, 'TRIANGLES'), chiSo: true });
  for (const a of new Set(Object.values(p.attributes))) {
    const A = acc[a], v = bv[A.bufferView]; if (moi.has(A.bufferView) || A.byteOffset) throw Error('khung nhìn dùng chung');
    const s = v.byteStride ?? CO[A.componentType] * SO[A.type], x = xem(A.bufferView), y = new Uint8Array(dung * s);
    for (let i = 0; i < A.count; i++) if (remap[i] !== 0xffffffff) for (let q = 0; q < s; q++) y[remap[i] * s + q] = x[i * s + q] ?? 0;
    A.count = dung; moi.set(A.bufferView, { goc: y.length, stride: s, count: dung, mode: 'ATTRIBUTES', du: E.encodeGltfBuffer(y, dung, s, 'ATTRIBUTES') });
  }
}
const phan = []; let dai = 0, bung = 0;
const them = (u) => { const o = dai; phan.push(Buffer.from(u)); dai += u.length; const l = -dai & 3; if (l) { phan.push(Buffer.alloc(l)); dai += l; } return o; };
bv.forEach((v, i) => {
  const m = moi.get(i); if (!m) { v.byteOffset = them(xem(i)); return; }
  v.buffer = 1; v.byteOffset = bung; v.byteLength = m.goc; bung += m.goc + (-m.goc & 3); if (!m.chiSo) v.byteStride = m.stride;
  v.extensions = { EXT_meshopt_compression: { buffer: 0, byteOffset: them(m.du), byteLength: m.du.length, byteStride: m.stride, count: m.count, mode: m.mode } };
});
j.buffers = [{ byteLength: dai }, { byteLength: bung, extensions: { EXT_meshopt_compression: { fallback: true } } }];
for (const k of ['extensionsUsed', 'extensionsRequired']) j[k] = [...new Set([...(j[k] ?? []), 'EXT_meshopt_compression'])].sort();
let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc(-t.length & 3, 32)]);
const h = Buffer.alloc(20); h.write('glTF', 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + t.length + dai, 8); h.writeUInt32LE(t.length, 12); h.write('JSON', 16);
const h2 = Buffer.alloc(8); h2.writeUInt32LE(dai, 0); h2.write('BIN\0', 4);
writeFileSync(ra, Buffer.concat([h, t, h2, ...phan]));
'''


def main():
    vao, ra = [a for a in sys.argv[1:] if not a.startswith('--')][:2]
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
    if '--meshopt' in sys.argv:
        subprocess.run(['node', '--input-type=module', '-e', JS, '--', NM, str(Path(ra).resolve()), str(Path(ra).resolve())], check=True)
    print('KQ', Path(ra).name, f'{Path(vao).stat().st_size / 1e6:.2f} → {Path(ra).stat().st_size / 1e6:.2f} MB', 'hệ số UV', he)


if __name__ == '__main__':
    main()
