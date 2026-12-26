"""Ảnh 2D bốn quả tim bài 11-23: ảnh nền trong + mặt nạ mảnh (mỗi mảnh một mức đỏ), chiếu từ chính tệp 3D.
bash tools/chay_blender.sh tools/anh_2d_tim.py   → SSD kho_sinh/vat_mau/<vật>/2d.png, mat_na.png, mat_na.json"""
import json
import sys
import time
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tim_chung as T  # noqa: E402

PX = 1000
for vat in ('tim_con_trung', 'tim_ca', 'tim_ech', 'tim_nguoi'):
    t = time.time(); ra = T.KHO / 'vat_mau' / vat
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(ra / (vat + '.glb')))
    s = bpy.context.scene; s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'
    T.anh(ra, '2d', (0, -1, 0), px=PX, mau=24)
    ds = sorted((o for o in s.objects if o.type == 'MESH'), key=lambda o: o.name); bang = {}
    for i, o in enumerate(ds):
        m = bpy.data.materials.new('na_%d' % i); m.use_nodes = True; n = m.node_tree; n.nodes.clear()
        e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = ((i + 1) * 12 / 255, 0, 0, 1); r = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0], r.inputs[0])
        o.data.materials.clear(); o.data.materials.append(m); bang[(i + 1) * 12] = o.name.split('.')[0]
    s.cycles.samples = 1; s.cycles.use_denoising = False; s.cycles.filter_width = .01; s.view_settings.view_transform = 'Raw'; s.render.dither_intensity = 0  # không rung màu: mức đỏ phải đúng từng đơn vị
    s.render.filepath = str(ra / 'mat_na.png'); bpy.ops.render.render(write_still=True)
    lo, hi = T.hop(ds); (ra / 'mat_na.json').write_text(json.dumps({'cao': round(hi.z - lo.z, 4), 'manh': bang}))
    print('KQ', vat, len(ds), 'mảnh', '%.1f giây' % (time.time() - t), flush=True)
