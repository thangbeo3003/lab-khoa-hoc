#!/usr/bin/env python3
"""BỘ MÁY VẬT MẪU · bản khai Blender (ảnh 2D) trùng bản khai web (3D): vật, loại mô, số chất liệu, mảnh trong mờ, nắp, nhịp, hình đích theo nhịp.
/usr/bin/python3 tools/vat_mau_loai_mo.py --bai=<mô-đun khai> (mô-đun khai có THU_MUC_APP = tên thư mục bài ở src/lessons)"""
import importlib
import json
import subprocess
import sys
import types
from pathlib import Path

G = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(G / 'tools')); sys.modules.setdefault('bpy', types.ModuleType('bpy')); sys.modules.setdefault('mathutils', types.SimpleNamespace(Vector=None, Matrix=None))
BAI = next(a[6:] for a in sys.argv if a.startswith('--bai=')); T = importlib.import_module(BAI)
MA = "const { K } = await import(%s); const M = (f) => Object.fromEntries(K.vat.map((v) => [v, Object.fromEntries(Object.keys(K.MANH[v]).map((i) => [i, f(v, i)]))])), D = K.dongHo; console.log(JSON.stringify({ vat: K.vat, so: K.MO_SO, loai: M(K.loaiMo), trong: M((v, i) => !!K.trongKhiChay(v, i)), nap: K.nap || null, van: K.vat.filter((v) => K.coVan(v)), nhip: D ? K.nhip || K.vat : [], moc: D ? D.MOC : [], the: D && K.the ? D.MOC.map((t) => M((v, i) => K.the(v, i, D.hinhThe(t)))) : [] }));" % json.dumps((G / 'src/lessons' / T.THU_MUC_APP / 'khai_san.js').as_uri())
J = json.loads(subprocess.run(['node', '--input-type=module', '-e', MA], capture_output=True, text=True, check=True).stdout); loi = []; n = m = 0
if J['vat'] != list(T.VAT): loi.append('lệch danh sách vật')
if J['van'] != list(T.CO_VAN): loi.append('lệch vật đã nướng: %s %s' % (J['van'], T.CO_VAN))
if J['nap'] and any(J['nap'][k] != T.MO_NAP[k] for k in ('vat', 'manh', 'goc')): loi.append('lệch nắp')
if J['nhip'] != list(getattr(T, 'NHIP', [])): loi.append('lệch vật có nhịp: %s %s' % (J['nhip'], getattr(T, 'NHIP', [])))
for v, ms in J['loai'].items():
    for i, l in ms.items():
        n += 1
        if i not in T.MANH: loi.append('thiếu ở Blender: ' + i); continue
        g = T.loai_mo(v, i)
        if g != l: loi.append('lệch loại mô %s.%s: %s %s' % (v, i, g, l))
        if l not in T.MO: loi.append('loại mô chưa có chất liệu nướng: ' + l)
        if bool(T.trong_khi_chay(v, i)) != J['trong'][v][i]: loi.append('lệch trong khi chảy: %s %s' % (v, i))
for k in set(T.MO_SO) | set(J['so']):
    a, b = T.MO_SO.get(k), J['so'].get(k)
    if not a or not b or any(abs(x - y) > 1e-9 for x, y in zip(a, (b['nham'], b['to'], b['L']))): loi.append('lệch số chất liệu ' + k)
for t, bang in zip(J['moc'], J['the']):
    for v in J['nhip']:
        for i, w in bang[v].items():
            g = T.the_manh(v, i, T.hinh_the(t)) or {}
            for ten in set(g) | set(w):
                m += 1
                if abs(g.get(ten, 0) - w.get(ten, 0)) > 1e-3: loi.append('lệch hình đích %s.%s %s ở %.2f giây: %s %s' % (v, i, ten, t, g.get(ten), w.get(ten)))
print('\n'.join(loi[:20]) or 'ĐẠT · %s: %d mảnh, %d loại mô, %d mức hình đích trùng giữa Blender (2D) và web (3D)' % (BAI, n, len(J['so']), m)); sys.exit(1 if loi else 0)
