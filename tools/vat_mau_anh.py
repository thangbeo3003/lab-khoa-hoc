"""BỘ MÁY VẬT MẪU · ảnh 2D + mặt nạ mảnh cho mọi vật của một bài, chiếu từ chính tệp 3D đã nướng vân.
Mảnh ẩn (T.AN[vật]): ảnh phủ riêng. Vật có nắp (NAP): dải 12 ảnh mở nắp. Vật có nhịp (T.NHIP): dải 12 ảnh của một chu kì theo T.MOC, T.the_manh.
bash tools/chay_blender.sh tools/vat_mau_anh.py --bai=<mô-đun khai> <vật> … [--thu]   → <lượt chạy>/vat_mau/<vật>/anh_2d.png, mat_na.png, mat_na.json, phu_<mảnh>.png, nap_*.png, nhip_*.png"""
import importlib
import json
import math
import sys
import time
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
THAM = sys.argv[sys.argv.index('--') + 1:]; T = importlib.import_module(next(a[6:] for a in THAM if a.startswith('--bai='))); THU = '--thu' in THAM; AN = getattr(T, 'AN', {}); NAP = getattr(T, 'MO_NAP', None) or {}; NHIP = getattr(T, 'NHIP', [])


def vat_lieu(vat, id_, tint, van):
    nham, to, sang = T.MO_SO[T.loai_mo(vat, id_)]; m = bpy.data.materials.new('anh_' + id_); m.use_nodes = True; N = m.node_tree; n = N.nodes; n.clear(); lk = N.links.new
    R = n.new('ShaderNodeOutputMaterial'); B = n.new('ShaderNodeBsdfPrincipled'); lk(B.outputs[0], R.inputs[0]); B.inputs['Roughness'].default_value = nham; B.inputs['Coat Weight'].default_value = getattr(T, 'UOT', {}).get(T.loai_mo(vat, id_), .6); B.inputs['Coat Roughness'].default_value = .2
    if van:
        tm = n.new('ShaderNodeTexImage'); tm.image = van[0]; tn = n.new('ShaderNodeTexImage'); tn.image = van[1]; nm = n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = .85; lk(tn.outputs[0], nm.inputs['Color']); lk(nm.outputs[0], B.inputs['Normal'])
        bw = n.new('ShaderNodeRGBToBW'); lk(tm.outputs[0], bw.inputs[0]); d = n.new('ShaderNodeMapRange'); d.inputs[1].default_value = .35 * sang; d.inputs[2].default_value = 1.8 * sang; d.inputs[3].default_value = .35; d.inputs[4].default_value = 1.8; lk(bw.outputs[0], d.inputs[0])
        nen, k = tm.outputs[0], to
    else:  # loang: hai tầng nhiễu quanh màu mô
        g = n.new('ShaderNodeTexCoord'); tg = n.new('ShaderNodeMath'); tg.operation = 'ADD'; v = []
        for s_, k_ in ((9, .62), (38, .38)):
            x = n.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = s_; x.inputs['Detail'].default_value = 3; lk(g.outputs['Object'], x.inputs['Vector']); q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = k_; lk(x.outputs[0], q.inputs[0]); v.append(q.outputs[0])
        lk(v[0], tg.inputs[0]); lk(v[1], tg.inputs[1]); d = n.new('ShaderNodeMapRange'); d.inputs[1].default_value = .32; d.inputs[2].default_value = .68; d.inputs[3].default_value = .62; d.inputs[4].default_value = 1.34; lk(tg.outputs[0], d.inputs[0])
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .02; lk(tg.outputs[0], bp.inputs['Height']); lk(bp.outputs[0], B.inputs['Normal']); nen, k = None, 1
    nh = n.new('ShaderNodeMix'); nh.data_type = 'RGBA'; nh.blend_type = 'MULTIPLY'; nh.inputs['Factor'].default_value = 1; nh.inputs[6].default_value = tint; lk(d.outputs[0], nh.inputs[7]); x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs['Factor'].default_value = k
    if nen: lk(nen, x.inputs[6])
    lk(nh.outputs[2], x.inputs[7]); lk(x.outputs[2], B.inputs['Base Color']); return m


for vat in [a for a in THAM if not a.startswith('--')]:
    t = time.time(); ra = T.KHO / 'vat_mau' / vat; mo = ra / (vat + '_mo.glb'); co_van = vat in T.CO_VAN and mo.exists(); s = T.dau(); bpy.ops.import_scene.gltf(filepath=str(mo if co_van else ra / (vat + '.glb'))); ds = {o.name.split('.')[0]: o for o in s.objects if o.type == 'MESH'}; van = None
    if co_van: van = (bpy.data.images.load(str(ra / 'mau.png')), bpy.data.images.load(str(ra / 'noi.png'))); van[1].colorspace_settings.name = 'Non-Color'
    for i, o in ds.items():
        m = vat_lieu(vat, i, (*[c ** 2.2 for c in T.MANH[i][2]], 1), van); o.data.materials.clear(); o.data.materials.append(m)
        for p in o.data.polygons: p.use_smooth = True
    an = AN.get(vat, []); chinh = {i: o for i, o in ds.items() if i not in an}; khung = T.hop(list(chinh.values())); s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.exposure = .55 if co_van else .1; hien = lambda ids: [setattr(o, 'hide_render', i not in ids) for i, o in ds.items()]
    # đèn như bản 3D của web: trời yếu và ấm (trời trắng mạnh làm màu bạc đi), đèn chính mạnh
    hien(chinh); T.anh(ra, 'bo', px=16, mau=1, khung=khung); w = s.world.node_tree.nodes['Background'].inputs; w[0].default_value = (.88, .82, .80, 1); w[1].default_value = .34
    for L in [o for o in s.objects if o.type == 'LIGHT']: L.data.energy *= (1.55, 1.7, .55)[int(L.name[1])]
    T.anh(ra, 'anh_2d', px=500 if THU else 1000, mau=8 if THU else 32, khung=khung)
    for id_ in [i for i in an if i != NAP.get('manh')]: hien([id_]); T.anh(ra, 'phu_' + id_, px=1000, mau=16, khung=khung)  # mảnh chỉ hiện ở vài màn
    if NAP.get('vat') == vat:
        o = ds[NAP['manh']]; hien([NAP['manh']]); lo, hi = T.hop([o]); truc = Vector((lo.x, hi.y, 0)); g0 = o.matrix_world.copy()
        for k in range(12):
            o.matrix_world = Matrix.Translation(truc) @ Matrix.Rotation(-math.radians(NAP['goc'] * k / 11), 4, 'Z') @ Matrix.Translation(-truc) @ g0; bpy.context.view_layer.update(); T.anh(ra, 'nap_%02d' % k, px=600, mau=12, khung=khung)
        o.matrix_world = g0; print('KQ trục nắp x=%.4f y=%.4f' % (truc.x, truc.y))
    if vat in NHIP and not THU:  # một chu kì: mảnh trong mờ khi chạy thì bỏ ra, web phủ lại lên trên
        for o in ds.values():
            for kb in (o.data.shape_keys.key_blocks if o.data.shape_keys else []): kb.slider_min = -1
        hien([i for i in chinh if not T.trong_khi_chay(vat, i)])
        for k, tn in enumerate(T.MOC):
            for i, o in chinh.items():
                for ten, muc in T.the_manh(vat, i, T.hinh_the(tn)).items(): o.data.shape_keys.key_blocks[ten].value = muc
            T.anh(ra, 'nhip_%02d' % k, px=600, mau=16, khung=khung)
        for o in ds.values():
            for kb in (o.data.shape_keys.key_blocks if o.data.shape_keys else []): kb.value = 0
    hien(chinh); bang = {}
    for i, id_ in enumerate(sorted(chinh)):
        m = bpy.data.materials.new('na_%d' % i); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = ((i + 1) * 12 / 255, 0, 0, 1); r = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0], r.inputs[0]); o = chinh[id_]; o.data.materials.clear(); o.data.materials.append(m); bang[(i + 1) * 12] = id_
    T.anh(ra, 'bo', px=16, mau=1, khung=khung); s.render.resolution_x = s.render.resolution_y = 1000; s.cycles.samples = 1; s.cycles.use_denoising = False; s.cycles.filter_width = .01; s.view_settings.view_transform = 'Raw'; s.view_settings.exposure = 0; s.render.dither_intensity = 0; s.render.filepath = str(ra / 'mat_na.png'); bpy.ops.render.render(write_still=True)
    (ra / 'mat_na.json').write_text(json.dumps({'cao': round(khung[1].z - khung[0].z, 4), 'manh': bang})); print('KQ ảnh %s%s %.0f giây' % (vat, ' (vân nướng)' if co_van else '', time.time() - t), flush=True)
