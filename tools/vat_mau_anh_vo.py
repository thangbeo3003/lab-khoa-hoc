"""BỘ MÁY VẬT MẪU · ảnh 2D của VỎ NGOÀI (vật nguyên vẹn, T.VO) render từ chính tệp 3D và vân của nó, nền trong, nhìn chính diện, để bản 2D mở màn giống bản 3D.
bash tools/chay_blender.sh tools/vat_mau_anh_vo.py --bai=tim_chung   → SSD vat_mau/<vật>/ngoai_2d.png (tools/vat_mau_dong_goi.py chép sang app thành <tệp vỏ>.webp)"""
import importlib
import sys
import time
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
THAM = sys.argv[sys.argv.index('--') + 1:]; BAI = next((a[6:] for a in THAM if a.startswith('--bai=')), None)
assert BAI, 'thiếu --bai=<mô-đun khai của bài, ví dụ tim_chung>'
T = importlib.import_module(BAI); VO = T.VO; t0 = time.time(); ra = T.KHO / 'vat_mau' / VO['vat']
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(ra / (VO['tep'] + '.glb')))
s = bpy.context.scene; mau = bpy.data.images.load(str(ra / 'ngoai_mau.png')); noi = bpy.data.images.load(str(ra / 'ngoai_noi.png')); noi.colorspace_settings.name = 'Non-Color'
for o in [x for x in s.objects if x.type == 'MESH']:
    ten = o.name.split('.')[0]; m = bpy.data.materials.new('vo_' + ten); m.use_nodes = True; N = m.node_tree; B = next(n for n in N.nodes if n.type == 'BSDF_PRINCIPLED'); B.inputs['Coat Weight'].default_value = .6
    if ten in VO.get('ong', {}): B.inputs['Base Color'].default_value = (*VO['ong'][ten], 1); B.inputs['Roughness'].default_value = .3; B.inputs['Coat Roughness'].default_value = .12  # ống mạch nổi: màu tuyến tính, trùng K.vo.ong của web
    else:
        tm = N.nodes.new('ShaderNodeTexImage'); tm.image = mau; tn = N.nodes.new('ShaderNodeTexImage'); tn.image = noi; nm = N.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 1.1
        N.links.new(tm.outputs[0], B.inputs['Base Color']); N.links.new(tn.outputs[0], nm.inputs['Color']); N.links.new(nm.outputs[0], B.inputs['Normal']); B.inputs['Roughness'].default_value = .36; B.inputs['Coat Roughness'].default_value = .16
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.exposure = VO.get('sang_2d', .55)
T.anh(ra, 'ngoai_2d', (0, -1, 0), px=1000, mau=48)
print('KQ ảnh vỏ ngoài %.0f giây' % (time.time() - t0), flush=True)
