"""Soi mẫu gốc của bài thận 11-26 (chỉ đọc kho): hàn đỉnh, tách phần rời, xếp theo cỡ, ảnh bốn hướng mỗi phần một màu + bảng toạ độ nhãn.
bash tools/chay_blender.sh tools/than_soi.py S05 [--han=.0005] [--toi_thieu=40]   → SSD <thư mục lượt chạy>/soi/<mã>_{truoc,sau,trai,phai}.png, <mã>.json"""
import colorsys
import json
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

KHO = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/kho_sinh_20261222'); RA = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/_tk_runs/20261231_0012_bai_11_26_than/soi'); RA.mkdir(parents=True, exist_ok=True)
A = sys.argv[sys.argv.index('--') + 1:]; HAN = float(next((a[6:] for a in A if a.startswith('--han=')), .0005)); IT = int(next((a[12:] for a in A if a.startswith('--toi_thieu=')), 40))
for ma in [a for a in A if not a.startswith('--')]:
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(KHO / 'chuan' / (ma + '.glb'))); s = bpy.context.scene
    ds = [o for o in s.objects if o.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT')
    for o in ds: mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw; o.select_set(True)
    for o in list(s.objects):
        if o.type != 'MESH': bpy.data.objects.remove(o)
    bpy.context.view_layer.objects.active = ds[0]
    if len(ds) > 1: bpy.ops.object.join()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=HAN); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
    P = sorted((o for o in s.objects if o.type == 'MESH'), key=lambda o: -len(o.data.polygons)); print('KQ ===', ma, len(P), 'phần rời', sum(len(o.data.polygons) for o in P), 'mặt'); bang = {}
    for i, o in enumerate(P):
        c = colorsys.hsv_to_rgb((i * .381966) % 1, .75, .95) if len(o.data.polygons) >= IT else (.25, .25, .25)
        m = bpy.data.materials.new('p%d' % i); m.diffuse_color = (*c, 1); o.data.materials.clear(); o.data.materials.append(m); o['thu'] = i
        C = [v.co for v in o.data.vertices]; lo = [min(p[k] for p in C) for k in range(3)]; hi = [max(p[k] for p in C) for k in range(3)]
        if len(o.data.polygons) >= IT: print('KQ %3d mặt %6d · x %.3f…%.3f y %.3f…%.3f z %.3f…%.3f' % (i, len(o.data.polygons), lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]))
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'MATERIAL'; s.display.shading.show_cavity = True; s.view_settings.view_transform = 'Standard'; s.render.resolution_x = s.render.resolution_y = 900
    w = bpy.data.worlds.new('w'); s.world = w; w.color = (1, 1, 1)
    L = [min(v.co[k] for o in P for v in o.data.vertices) for k in range(3)]; H = [max(v.co[k] for o in P for v in o.data.vertices) for k in range(3)]; c = Vector([(a + b) / 2 for a, b in zip(L, H)]); R = max(b - a for a, b in zip(L, H))
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = R * 1.12
    for ten, d in (('truoc', (0, -1, 0)), ('sau', (0, 1, 0)), ('trai', (-1, 0, 0)), ('phai', (1, 0, 0))):
        d = Vector(d); cam.location = c + d * R * 3; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); bpy.context.view_layer.update(); s.render.filepath = str(RA / f'{ma}_{ten}.png'); bpy.ops.render.render(write_still=True)
        bang[ten] = [[o['thu'], *[round(q, 3) for q in world_to_camera_view(s, cam, sum((v.co for v in o.data.vertices), Vector()) / len(o.data.vertices))][:2]] for o in P if len(o.data.polygons) >= IT]
    (RA / f'{ma}.json').write_text(json.dumps(bang))
