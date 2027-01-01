#!/usr/bin/env python3
"""BỘ MÁY VẬT MẪU · đóng gói hình của một bài sang app: GLB nén, ảnh 2D, mặt nạ, dải mở nắp, dải nhịp, ảnh phủ, vân nướng, bảng mặt nạ, đường tâm.
/usr/bin/python3 tools/vat_mau_dong_goi.py --bai=<mô-đun khai> [tên vật …]   Cỡ ảnh vân theo T.PX_APP[vật] = (màu, nổi); số mũ cân màu ở tools/<mô-đun khai>_can_mau.json (nếu có)"""
import importlib
import json
import os
import subprocess
import sys
import types
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops

GOC = Path(__file__).resolve().parent; sys.path.insert(0, str(GOC)); sys.modules.setdefault('bpy', types.ModuleType('bpy')); sys.modules.setdefault('mathutils', types.SimpleNamespace(Vector=None, Matrix=None))
BAI = next(a[6:] for a in sys.argv if a.startswith('--bai=')); T = importlib.import_module(BAI)  # noqa: E402

KHO = T.KHO / 'vat_mau'; APP = GOC.parent / 'assets/models' / T.THU_MUC_APP; APP.mkdir(parents=True, exist_ok=True)


def ghi(im, ten, **kw): im.save(APP / ten, **kw); print('  %-26s %5d KB' % (ten, (APP / ten).stat().st_size // 1024))


for v in [a for a in sys.argv[1:] if a in T.VAT] or T.VAT:
    k = KHO / v; print(v); van = v in T.CO_VAN and (k / (v + '_mo.glb')).exists(); r = subprocess.run(['node', str(GOC / 'vat_mau_nen.cjs'), str(k / (v + ('_mo.glb' if van else '.glb'))), str(APP / (v + '.glb'))], capture_output=True, text=True, env={**os.environ, **({'VAT_MAU_LUOI': T.LUOI_NEN} if hasattr(T, 'LUOI_NEN') else {})}); print('   ', (r.stdout.strip().splitlines() or [r.stderr[-300:]])[-1])
    if r.returncode: raise SystemExit('nén trượt')
    muc = np.array(sorted(int(x) for x in json.loads((k / 'mat_na.json').read_text())['manh'])); a = np.asarray(Image.open(k / 'mat_na.png').convert('RGBA')).copy(); r = a[..., 0].astype(int); gan = muc[np.abs(r[..., None] - muc).argmin(-1)]; ok = (a[..., 3] > 0) & (np.abs(gan - r) <= 3); a[..., 0] = np.where(ok, gan, 0); a[..., 1] = a[..., 2] = 0; a[..., 3] = np.where(ok, 255, 0)
    ghi(Image.fromarray(a, 'RGBA'), v + '_mat_na.png', optimize=True)
    # cân màu ảnh 2D theo bản 3D đang chạy: số mũ từng mảnh, từng kênh trong tools/<bài>_can_mau.json
    CAN = GOC / (BAI + '_can_mau.json'); hs = json.loads(CAN.read_text()).get(v, {}) if CAN.exists() else {}; b = np.asarray(Image.open(k / 'anh_2d.png').convert('RGBA')).astype(np.float32).copy(); G = np.ones(b.shape[:2] + (3,), np.float32)
    for m, i in json.loads((k / 'mat_na.json').read_text())['manh'].items(): G[a[..., 0] == int(m)] = hs.get(i, (1, 1, 1))
    vien = (a[..., 3] == 0) & (b[..., 3] > 0)  # điểm mép ảnh không có trong mặt nạ: lấy hệ số của điểm bên cạnh
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (0, 2), (0, -2), (2, 0), (-2, 0)): q = np.roll(a[..., 3], (dy, dx), (0, 1)) > 0; t = vien & q; G[t] = np.roll(G, (dy, dx), (0, 1))[t]; vien &= ~q
    x = b[..., :3] / 255; b[..., :3] = 255 * x ** G;  # số mũ: giữ nguyên chỗ đen và điểm sáng trắng
    ghi(Image.fromarray(b.round().astype(np.uint8), 'RGBA'), v + '.webp', quality=90, method=6)
    for f in k.glob('phu_*.png'):  # mảnh phủ cũng cân theo số mũ của chính nó (nếu đã đo)
        p = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32).copy(); p[..., :3] = 255 * (p[..., :3] / 255) ** np.array(hs.get(f.stem[4:], (1, 1, 1)), np.float32); ghi(Image.fromarray(p.round().astype(np.uint8), 'RGBA'), '%s_%s.webp' % (v, f.stem[4:]), quality=88, method=6)
    if (k / 'nap_11.png').exists():
        dai = Image.new('RGBA', (2400, 1800), (0, 0, 0, 0))
        for i in range(12): dai.paste(Image.open(k / ('nap_%02d.png' % i)).convert('RGBA'), (600 * (i % 4), 600 * (i // 4)))
        ghi(dai, v + '_nap.webp', quality=84, method=6)
    if (k / 'nhip_11.png').exists():
        dai = Image.new('RGBA', (2400, 1800), (0, 0, 0, 0))
        for i in range(12): dai.paste(Image.open(k / ('nhip_%02d.png' % i)).convert('RGBA'), (600 * (i % 4), 600 * (i // 4)))
        n = np.asarray(dai).astype(np.float32).copy(); dv = np.concatenate([np.concatenate([np.asarray(Image.fromarray((G * 80).clip(0, 255).astype(np.uint8)).resize((600, 600)))] * 4, 1)] * 3, 0) / 80; n[..., :3] = 255 * (n[..., :3] / 255) ** dv; ghi(Image.fromarray(n.round().astype(np.uint8), 'RGBA'), v + '_nhip.webp', quality=82, method=6)
    if van:
        pm, pn = getattr(T, 'PX_APP', {}).get(v, (2048, 1024)); mau = Image.open(k / 'mau.png').convert('RGB'); ao = Image.open(k / 'ao.png').convert('L').point(lambda x: int(255 * (.30 + .70 * (x / 255) ** .8))); ghi(ImageChops.multiply(mau, Image.merge('RGB', (ao, ao, ao))).resize((pm, pm), Image.LANCZOS), v + '_mau.webp', quality=84, method=6); ghi(Image.open(k / 'noi.png').convert('RGB').resize((pn, pn), Image.LANCZOS), v + '_noi.webp', quality=88, method=6)
bang = {v: json.loads((KHO / v / 'mat_na.json').read_text()) for v in T.VAT if (KHO / v / 'mat_na.json').exists()}; tep = GOC.parent / T.TEP_MAT_NA; tep.parent.mkdir(parents=True, exist_ok=True)
tep.write_text('// Tự sinh từ tools/vat_mau_dong_goi.py: mức đỏ trong ảnh mặt nạ → tên mảnh; cao = chiều cao vật khi cạnh dài = 1.\nexport const MAT_NA = %s;\n' % json.dumps(bang, ensure_ascii=False), encoding='utf-8')
duong = {v: json.loads((KHO / v / 'duong.json').read_text()) for v in T.VAT if (KHO / v / 'duong.json').exists()}
if duong: (tep.parent / 'duong.js').write_text('// Tự sinh từ tools/vat_mau_dong_goi.py: đường tâm của vật tự dựng, toạ độ 3D của web [ngang, cao, ra trước]. Hạt chảy theo đúng các đường này.\nexport const DUONG = %s;\n' % json.dumps(duong), encoding='utf-8')
print('bảng mặt nạ, đường tâm →', tep.parent); print('CẢ BÀI %.2f MB' % (sum(f.stat().st_size for f in APP.iterdir()) / 1048576))
