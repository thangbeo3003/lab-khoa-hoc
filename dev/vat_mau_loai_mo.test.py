"""Phép thử bộ máy Vật mẫu: bản khai Blender của bài (tools/<mô-đun>.py, dùng khi nướng vân và render ảnh 2D) trùng bản khai web (khai_san.js, dùng cho 3D)
ở: loại mô của từng mảnh, số chất liệu MO_SO, 12 mốc chu kì, hình thế từng mảnh, mảnh trong mờ khi chảy.
/usr/bin/python3 dev/vat_mau_loai_mo.test.py [mô-đun=tim_chung] [khai js=src/lessons/s11_tuan_hoan/khai_san.js]"""
import importlib, json, subprocess, sys, types
from pathlib import Path
G = Path(__file__).resolve().parent.parent; bai = sys.argv[1] if len(sys.argv) > 1 else 'tim_chung'; js = sys.argv[2] if len(sys.argv) > 2 else 'src/lessons/s11_tuan_hoan/khai_san.js'
sys.path.insert(0, str(G / 'tools')); sys.modules.setdefault('bpy', types.ModuleType('bpy')); sys.modules.setdefault('mathutils', types.SimpleNamespace(Vector=None, Matrix=None, noise=None)); T = importlib.import_module(bai)
MA = """const { K } = await import(process.argv[1]); const D = K.dongHo, ts = !D ? [] : [0, 0.07, 0.14, 0.2, 0.3, 0.4, 0.45, 0.6];
console.log(JSON.stringify({ vat: K.vat, so: K.MO_SO, moc: D ? D.MOC : null, loai: Object.fromEntries(K.vat.map((v) => [v, Object.fromEntries(Object.keys(K.MANH[v]).map((i) => [i, K.loaiMo(v, i)]))])),
  trong: Object.fromEntries(K.vat.map((v) => [v, Object.keys(K.MANH[v]).filter((i) => K.trongKhiChay(v, i))])),
  the: ts.map((t) => ({ t, h: D.hinhThe(t), m: Object.fromEntries(K.vat.map((v) => [v, Object.fromEntries(Object.keys(K.MANH[v]).map((i) => [i, K.the(v, i, D.hinhThe(t))]))])) })) }));"""
J = json.loads(subprocess.run(['node', '--input-type=module', '-e', MA.replace('process.argv[1]', json.dumps((G / js).as_uri()))], capture_output=True, text=True, check=True).stdout)
loi = []; n = 0; gan = lambda a, b: abs(a - b) < 1e-9
if sorted(J['vat']) != sorted(T.VAT): loi.append('lệch danh sách vật: py=%s js=%s' % (T.VAT, J['vat']))
for v, ms in J['loai'].items():
    for i, l in ms.items():
        n += 1
        if i not in T.MANH: loi.append('thiếu trong MANH của Blender: %s %s' % (v, i)); continue
        if T.loai_mo(v, i) != l: loi.append('lệch loại mô: %s %s py=%s js=%s' % (v, i, T.loai_mo(v, i), l))
        if T.loai_mo(v, i) not in T.MO: loi.append('loại mô chưa có chất liệu nướng (T.MO): %s' % T.loai_mo(v, i))
        if T.trong_khi_chay(v, i) != (i in J['trong'][v]): loi.append('lệch "trong khi chảy": %s %s' % (v, i))
for k in set(T.MO_SO) | set(J['so']):
    a, b = T.MO_SO.get(k), J['so'].get(k)
    if not a or not b or not all(gan(x, y) for x, y in zip(a, (b['nham'], b['to'], b['L']))): loi.append('lệch số chất liệu: %s py=%s js=%s' % (k, a, b))
for k, b in J['so'].items():
    if not gan(getattr(T, 'UOT', {}).get(k, .6), b.get('uot', .6)): loi.append('lệch độ ướt: %s' % k)
if J['moc'] is None:
    if hasattr(T, 'MOC'): loi.append('Blender có mốc nhịp mà web không khai dongHo')
elif len(T.MOC) != len(J['moc']) or not all(gan(a, b) for a, b in zip(T.MOC, J['moc'])): loi.append('lệch 12 mốc chu kì')
for x in J['the']:
    h = T.hinh_the(x['t'])
    if not all(gan(h[k], x['h'][k]) for k in x['h']): loi.append('lệch hình thế ở t=%s' % x['t']); continue
    for v, ms in x['m'].items():
        for i, w in ms.items():
            p = T.the_manh(v, i, h)
            if set(p) != set(w) or not all(gan(p[k], w[k]) for k in w): loi.append('lệch hình đích: %s %s t=%s py=%s js=%s' % (v, i, x['t'], p, w))
print('\n'.join(loi[:20]) or 'ĐẠT · %s: %d mảnh, %d loại mô, %s trùng giữa Blender (2D) và web (3D)' % (bai, n, len(J['so']), '12 mốc, hình thế %d thời điểm' % len(J['the']) if J['the'] else 'vật không có nhịp, chất liệu')); sys.exit(1 if loi else 0)
