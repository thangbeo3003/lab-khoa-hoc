"""Ảnh 2D của bốn quả tim bài 11-23 render từ CHÍNH chất liệu mô của bản 3D (vân nướng + màu chức năng tô lên nền mô, bóng ướt), để 2D khớp 3D.
Cùng khung, cùng mốc nhịp với anh_2d_tim.py và nhip_tim.py nên mặt nạ mảnh cũ vẫn dùng được.
bash tools/chay_blender.sh tools/tim_anh_mo.py <vật> [--thu]   → SSD vat_mau/<vật>/mo_2d.png, mo_nhip_00…11.png"""
import sys
import time
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tim_chung as T  # noqa: E402

t0 = time.time(); vat = sys.argv[sys.argv.index('--') + 1]; ra = T.KHO / 'vat_mau' / vat; THU = '--thu' in sys.argv
MOC = [0, .03, .06, .10, .125, .15, .18, .22, .37, .41, .44, .48]  # trùng MOC của chu_ki.js và nhip_tim.py
muot = lambda t, a, b: (lambda x: x * x * (3 - 2 * x))(max(0, min(1, (t - a) / (b - a))))
the = lambda t: {k: muot(t, a, b) * (1 - muot(t, c, d)) for k, (a, b, c, d) in {'nhi': (0, .05, .1, .17), 'that': (.1, .22, .36, .48), 'dong': (.1, .13, .41, .46), 'mo': (.13, .17, .38, .41)}.items()}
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
    # màu chức năng tô lên nền mô, cùng công thức với shader của san_3d.js: mix(nền, tint * clamp(sáng / chuẩn, .35, 1.8), mức)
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
    for i, o in ds.items(): o.hide_render = 'mach' in i and not i.startswith('van') and vat != 'tim_con_trung'
    for k, t in enumerate(MOC):
        h = the(t)
        for i, o in ds.items():
            kb = o.data.shape_keys.key_blocks; kb['nhi'].value, kb['that'].value = h['nhi'], h['that']
            kb['van'].value = h['mo'] if i == 'van_dong_mach' else h['dong'] if i in ('van_ba_la', 'van_hai_la') else 1 - h['dong'] if i == 'van_nhi_that' else 0
        s.render.filepath = str(ra / ('mo_nhip_%02d.png' % k)); bpy.ops.render.render(write_still=True)
print('KQ ảnh %s %.0f giây' % (vat, time.time() - t0), flush=True)
