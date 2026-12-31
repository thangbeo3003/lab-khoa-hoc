"""BỘ MÁY VẬT MẪU · bảng ảnh khối thô: nhiều hướng + từng mảnh đứng riêng, để soát mảnh trước khi đi tiếp.
bash tools/chay_blender.sh tools/vat_mau_bang_anh.py --bai=<mô-đun khai> <vật> …   → <lượt chạy>/bang/<vật>/*.png; rồi /usr/bin/python3 tools/vat_mau_ghep.py --bai=<mô-đun khai> <vật>"""
import importlib
import json
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
THAM = sys.argv[sys.argv.index('--') + 1:]; T = importlib.import_module(next(a[6:] for a in THAM if a.startswith('--bai=')))  # noqa: E402

for vat in [a for a in THAM if not a.startswith('--')]:
    s = T.dau(); bpy.ops.import_scene.gltf(filepath=str(T.KHO / 'vat_mau' / vat / (vat + '.glb'))); ds = {o.name: o for o in s.objects if o.type == 'MESH'}; ra = T.KHO / 'bang' / vat; ra.mkdir(parents=True, exist_ok=True)
    for f in ra.glob('*.png'): f.unlink()  # ảnh do chính tập lệnh này sinh ở lần chạy trước
    AN = getattr(T, 'AN', {}).get(vat, []); khung = T.hop([o for i, o in ds.items() if i not in AN]); c = (khung[0] + khung[1]) / 2; bang = {'huong': {}, 'manh': {}}
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'MATERIAL'; s.display.shading.show_cavity = True; s.view_settings.view_transform = 'Standard'; s.render.resolution_x = s.render.resolution_y = 800; w = bpy.data.worlds.new('w'); s.world = w; w.color = (1, 1, 1)
    for i, o in ds.items(): o.data.materials[0].diffuse_color = (*[v ** 2.2 for v in T.MANH[i][2]], 1)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(khung[1] - khung[0]) * 1.12; cam.data.clip_start = .01

    def chup(ten, d, hien):
        d = Vector(d).normalized(); cam.location = c + d * 4; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); bpy.context.view_layer.update()
        for i, o in ds.items(): o.hide_render = i not in hien
        s.render.filepath = str(ra / (ten + '.png')); bpy.ops.render.render(write_still=True); kq = {}
        for i in hien:
            o = ds[i]; vs = o.data.vertices; q = sum((v.co for v in vs), Vector()) / len(vs); q = min((v.co for v in vs), key=lambda p: (p - q).length); v = world_to_camera_view(s, cam, q); kq[i] = [round(v.x, 3), round(1 - v.y, 3)]
        return kq
    het = [i for i in ds if i not in AN]
    for ten, d in (('truoc', (0, -1, 0)), ('cheo_trai', (-1, -1, .35)), ('cheo_phai', (1, -1, .35)), ('sau', (0, 1, 0))): bang['huong'][ten] = chup(ten, d, het)
    if AN: bang['huong']['dong_kin'] = chup('dong_kin', (-.5, -1, .3), list(ds))
    for i in ds: chup('m_' + i, (0, -1, 0), [i]); bang['manh'][i] = T.MANH[i][0]
    (ra / 'bang.json').write_text(json.dumps(bang, ensure_ascii=False)); print('KQ bảng ảnh', vat, len(ds), 'mảnh', flush=True)
