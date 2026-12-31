#!/usr/bin/env python3
"""Bản khai Blender (than_chung.py, dùng cho ảnh 2D) trùng bản khai web (khai_san.js, dùng cho 3D): vật, loại mô, số chất liệu, mảnh trong mờ, nắp, vật đã nướng.
Như dev/vat_mau_loai_mo.test.py nhưng cho bài KHÔNG có nhịp (tệp kia bắt buộc có dongHo). /usr/bin/python3 tools/than_loai_mo.py"""
import json
import subprocess
import sys
import types
from pathlib import Path

G = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(G / 'tools')); sys.modules.setdefault('bpy', types.ModuleType('bpy')); sys.modules.setdefault('mathutils', types.SimpleNamespace(Vector=None, Matrix=None)); import than_chung as T  # noqa: E402
MA = "const { K } = await import(%s); const M = (f) => Object.fromEntries(K.vat.map((v) => [v, Object.fromEntries(Object.keys(K.MANH[v]).map((i) => [i, f(v, i)]))])); console.log(JSON.stringify({ vat: K.vat, so: K.MO_SO, loai: M(K.loaiMo), trong: M((v, i) => !!K.trongKhiChay(v, i)), ten: M((v, i) => K.MANH[v][i].ten), nap: K.nap, van: K.vat.filter((v) => K.coVan(v)) }));" % json.dumps((G / 'src/lessons/s11_bai_tiet/khai_san.js').as_uri())
J = json.loads(subprocess.run(['node', '--input-type=module', '-e', MA], capture_output=True, text=True, check=True).stdout); loi = []; n = 0
if J['vat'] != T.VAT: loi.append('lệch danh sách vật')
if J['van'] != T.CO_VAN: loi.append('lệch vật đã nướng: %s %s' % (J['van'], T.CO_VAN))
if any(J['nap'][k] != T.MO_NAP[k] for k in ('vat', 'manh', 'goc')): loi.append('lệch nắp')
for v, ms in J['loai'].items():
    for i, l in ms.items():
        n += 1
        if i not in T.MANH: loi.append('thiếu ở Blender: ' + i); continue
        if T.MANH[i][1] != l: loi.append('lệch loại mô %s: %s %s' % (i, T.MANH[i][1], l))
        if v in T.CO_VAN and l not in T.MO: loi.append('loại mô chưa có chất liệu nướng: ' + l)
        if bool(T.trong_khi_chay(v, i)) != J['trong'][v][i]: loi.append('lệch trong khi chảy: %s %s' % (v, i))
for k in set(T.MO_SO) | set(J['so']):
    a, b = T.MO_SO.get(k), J['so'].get(k)
    if not a or not b or any(abs(x - y) > 1e-9 for x, y in zip(a, (b['nham'], b['to'], b['L']))): loi.append('lệch số chất liệu ' + k)
print('\n'.join(loi) or 'ĐẠT · than_chung: %d mảnh, %d loại mô, nắp, vật nướng trùng giữa Blender (2D) và web (3D)' % (n, len(J['so']))); sys.exit(1 if loi else 0)
