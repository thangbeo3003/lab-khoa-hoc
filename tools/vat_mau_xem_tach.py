"""BỘ MÁY VẬT MẪU · ảnh soát lưới trước khi nướng vân: vật tách hai nửa (mảnh ben = -1 sang trái, +1 sang phải, 0 ẩn) + vật ghép liền, màu phẳng theo mảnh. Soát mảnh vụn và mép ranh giới.
bash tools/chay_blender.sh tools/vat_mau_xem_tach.py --bai=tim_chung <vật> --ben=<tệp json {vật: {mảnh: ben}}>   → SSD vat_mau/<vật>/xem_tach.png, xem_lien.png"""
import importlib
import json
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
THAM = sys.argv[sys.argv.index('--') + 1:]; T = importlib.import_module(next(a[6:] for a in THAM if a.startswith('--bai='))); vat = next(a for a in THAM if not a.startswith('--'))
BEN = json.loads(Path(next(a[6:] for a in THAM if a.startswith('--ben='))).read_text())[vat]; ra = T.KHO / 'vat_mau' / vat
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(ra / (vat + '.glb'))); s = bpy.context.scene
T.anh(ra, 'xem_lien', (0, -1, 0), px=900, mau=16)
for o in [x for x in s.objects if x.type == 'MESH']:
    b = BEN.get(o.name.split('.')[0], 0); o.hide_render = b == 0; o.location.x += b * .22
T.anh(ra, 'xem_tach', (0, -1, 0), cong=1.5, px=900, mau=16)
print('KQ xem tách', vat, flush=True)
