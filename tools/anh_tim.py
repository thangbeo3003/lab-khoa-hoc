"""Ảnh xem thử bốn quả tim (một tiến trình, một lần nạp card đồ hoạ).  bash tools/chay_blender.sh tools/anh_tim.py [px] [vật:hướng ...]"""
import sys
import time
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tim_chung as T  # noqa: E402

a = sys.argv[sys.argv.index('--') + 1:]; px = int(a[0]) if a else 700
H = {'truoc': (0, -1, 0), 'sau': (0, 1, 0), 'nghieng': (.75, -1, .45)}
viec = a[1:] or ['tim_nguoi:truoc', 'tim_nguoi:nghieng', 'tim_nguoi:sau', 'tim_ca:truoc', 'tim_ca:nghieng', 'tim_ech:truoc', 'tim_ech:nghieng', 'tim_con_trung:truoc', 'tim_con_trung:nghieng']
cu = None
for v in viec:
    vat, h = v.split(':'); ra = T.KHO / 'vat_mau' / vat
    if vat != cu:
        bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(ra / (vat + '.glb'))); cu = vat
    t = time.time(); T.anh(ra, h, H[h], px=px, mau=16); print('KQ', v, '%.1f giây' % (time.time() - t), flush=True)
