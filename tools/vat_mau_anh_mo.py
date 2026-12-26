"""BỘ MÁY VẬT MẪU · ảnh 2D của một vật render từ CHÍNH chất liệu mô của bản 3D (vân nướng + màu chức năng tô lên nền mô, bóng ướt), để 2D khớp 3D.
Cùng khung với ảnh mặt nạ mảnh; 12 ảnh của một chu kì theo T.MOC, hình thế theo T.hinh_the, T.the_manh. Bài mốc: tim 11-23 (tools/tim_chung.py).
bash tools/chay_blender.sh tools/vat_mau_anh_mo.py --bai=tim_chung <vật> [--thu]   → SSD vat_mau/<vật>/mo_2d.png, mo_nhip_00…11.png"""
import importlib
import sys
import time
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
THAM = sys.argv[sys.argv.index('--') + 1:]; BAI = next((a[6:] for a in THAM if a.startswith('--bai=')), None)
assert BAI, 'thiếu --bai=<mô-đun khai của bài, ví dụ tim_chung>'
T = importlib.import_module(BAI)  # bản khai của bài: KHO, MANH, MO, MO_SO, loai_mo, MOC, hinh_the, the_manh, trong_khi_chay…

t0 = time.time(); vat = next(a for a in THAM if not a.startswith('--')); ra = T.KHO / 'vat_mau' / vat; THU = '--thu' in THAM
MOC, the = T.MOC, T.hinh_the
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(ra / (vat + '_mo.glb')))
s = bpy.context.scene; ds = {o.name.split('.')[0]: o for o in s.objects if o.type == 'MESH'}
mau = bpy.data.images.load(str(ra / 'mau.png')); noi = bpy.data.images.load(str(ra / 'noi.png')); noi.colorspace_settings.name = 'Non-Color'


def vat_lieu(id_, o):
    nham, to, sang = T.MO_SO[T.loai_mo(vat, id_)]; tint = tuple(next(n for n in o.data.materials[0].node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value)
    m = bpy.data.materials.new('anh_' + id_); m.use_nodes = True; N = m.node_tree; n = N.nodes; n.clear(); lk = N.links.new
    R = n.new('ShaderNodeOutputMaterial'); B = n.new('ShaderNodeBsdfPrincipled'); lk(B.outputs[0], R.inputs[0])
    B.inputs['Roughness'].default_value = nham; B.inputs['Coat Weight'].default_value = .6; B.inputs['Coat Roughness'].default_value = .2
    tm = n.new('ShaderNodeTexImage'); tm.image = mau; tn = n.new('ShaderNodeTexImage'); tn.image = noi
    nm = n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = .85; lk(tn.outputs[0], nm.inputs['Color']); lk(nm.outputs[0], B.inputs['Normal'])
    # màu chức năng tô lên nền mô, cùng công thức với shader của kit/vat_mau/san_3d.js: mix(nền, tint * clamp(sáng / chuẩn, .35, 1.8), mức)
    bw = n.new('ShaderNodeRGBToBW'); lk(tm.outputs[0], bw.inputs[0])
    d = n.new('ShaderNodeMapRange'); d.inputs[1].default_value = .35 * sang; d.inputs[2].default_value = 1.8 * sang; d.inputs[3].default_value = .35; d.inputs[4].default_value = 1.8; lk(bw.outputs[0], d.inputs[0])
    nh = n.new('ShaderNodeMix'); nh.data_type = 'RGBA'; nh.blend_type = 'MULTIPLY'; nh.inputs['Factor'].default_value = 1; nh.clamp_result = False; nh.inputs[6].default_value = tint; lk(d.outputs[0], nh.inputs[7])
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs['Factor'].default_value = to; lk(tm.outputs[0], x.inputs[6]); lk(nh.outputs[2], x.inputs[7]); lk(x.outputs[2], B.inputs['Base Color'])
    return m


for i, o in ds.items():
    m = vat_lieu(i, o); o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.exposure = .55  # sáng ngang bản 3D trên web
T.anh(ra, 'mo_2d', (0, -1, 0), px=500 if THU else 1000, mau=8 if THU else 32)
print('KQ 2d %.0f giây' % (time.time() - t0), flush=True)
if not THU:
    s.render.resolution_x = s.render.resolution_y = 800; s.cycles.samples = 16
    for i, o in ds.items(): o.hide_render = T.trong_khi_chay(vat, i)  # mảnh trong mờ khi chảy: web phủ lại lên trên
    for k, t in enumerate(MOC):
        h = the(t)
        for i, o in ds.items():
            kb = o.data.shape_keys.key_blocks if o.data.shape_keys else {}
            for ten, muc in T.the_manh(vat, i, h).items():
                if ten in kb: kb[ten].value = muc
        s.render.filepath = str(ra / ('mo_nhip_%02d.png' % k)); bpy.ops.render.render(write_still=True)
print('KQ ảnh %s %.0f giây' % (vat, time.time() - t0), flush=True)
