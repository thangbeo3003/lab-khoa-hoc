"""Chất liệu mô thật cho bốn quả tim bài 11-23: trải UV mới, dựng chất liệu mô bằng nút (cơ, mặt cắt, lòng ngăn, mạch, van), nướng thành vân màu + vân nổi.
Màu chức năng (đỏ giàu O₂, xanh nghèo O₂) KHÔNG nướng vào vân: web tô thêm lên nền mô.
bash tools/chay_blender.sh tools/tim_chat_lieu.py tim_nguoi [--px=2048] [--anh]   → SSD vat_mau/<vật>/<vật>_mo.glb, mau.png, noi.png, ao.png (+ xem_mo.png)"""
import sys
import time
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tim_chung as T  # noqa: E402

t0 = time.time(); vat = sys.argv[sys.argv.index('--') + 1]; ra = T.KHO / 'vat_mau' / vat
PX = int(next((a[5:] for a in sys.argv if a.startswith('--px=')), 2048))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(ra / (vat + '_nhip.glb')))
s = bpy.context.scene; ds = [o for o in s.objects if o.type == 'MESH']
for o in ds: o.name = o.data.name = o.name.split('.')[0]
mau_goc = {o.name: tuple(next(n for n in o.data.materials[0].node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value) for o in ds}  # màu chức năng đang dùng trên web
s.render.engine = 'CYCLES'; s.cycles.samples = 8; s.cycles.use_denoising = False
try:
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for x in p.devices: x.use = True
    s.cycles.device = 'GPU'
except Exception as e: print('GPU', e)

# ---------- UV mới, một tấm chung ----------
for o in ds:
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='UVMap')
bpy.ops.object.select_all(action='DESELECT')
for o in ds: o.select_set(True)
bpy.context.view_layer.objects.active = ds[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=0.0, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
bpy.ops.uv.pack_islands(margin=0.0035, rotate=True)
bpy.ops.object.mode_set(mode='OBJECT')

# ---------- chất liệu mô ----------
lin = lambda h: tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)) + (1,)
#        màu chính   màu phụ    vệt sáng   nhám  nổi
MO = {
    'co':   ('#8a2a22', '#5e1614', '#b4574a', .42, .55),   # mặt ngoài cơ tim
    'cat':  ('#a03a35', '#7a2422', '#c9766a', .46, .35),   # mặt cắt: thớ cơ, đỏ thịt (23/12 tối: bản hồng nhạt trông như vải trên nền tối)
    'ngan': ('#a03a34', '#7c2220', '#c26a5e', .30, .45),   # lòng ngăn
    'mach': ('#d6a093', '#b97468', '#ecc9bd', .36, .30),   # thành mạch
    'van':  ('#eee0cb', '#dcbfa2', '#fbf3e6', .30, .22),   # van, dây chằng
    'con_trung': ('#b9c06a', '#8f9a44', '#dfe2a8', .40, .40),
}
LOAI = lambda id_: T.loai_mo(vat, id_)
anh = {k: bpy.data.images.new(k, PX, PX, alpha=False, float_buffer=(k == 'noi')) for k in ('mau', 'ao', 'noi')}
anh['noi'].colorspace_settings.name = 'Non-Color'


def vat_lieu(id_):
    L = LOAI(id_); a, b, c, nham, noi = MO[L]; m = bpy.data.materials.new('mo_' + id_); m.use_nodes = True; N = m.node_tree; n = N.nodes; n.clear(); lk = N.links.new
    ra_ = n.new('ShaderNodeOutputMaterial'); B = n.new('ShaderNodeBsdfPrincipled'); lk(B.outputs[0], ra_.inputs[0]); B.inputs['Roughness'].default_value = nham
    g = n.new('ShaderNodeNewGeometry')

    def nhieu(ti_le, chi_tiet=5, nham_=.55, meo=0.0):
        x = n.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = ti_le; x.inputs['Detail'].default_value = chi_tiet; x.inputs['Roughness'].default_value = nham_; x.inputs['Distortion'].default_value = meo; lk(g.outputs['Position'], x.inputs['Vector']); return x

    def doc(v, a0, a1):
        r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = a0; r.inputs[2].default_value = a1; r.interpolation_type = 'SMOOTHSTEP'; lk(v, r.inputs[0]); return r.outputs[0]

    def tron(f, c1, c2):
        x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'
        if isinstance(f, (int, float)): x.inputs['Factor'].default_value = f
        else: lk(f, x.inputs['Factor'])
        for i, cc in ((6, c1), (7, c2)):
            if isinstance(cc, tuple): x.inputs[i].default_value = cc
            else: lk(cc, x.inputs[i])
        return x.outputs[2]

    to_ = nhieu(7, 4, .6, .8); vua = nhieu(26, 5, .6, .4); min_ = nhieu(140, 3, .7)
    mau = tron(doc(to_.outputs[0], .34, .68), lin(a), lin(b)); mau = tron(doc(vua.outputs[0], .52, .78), mau, lin(c))
    cao = min_.outputs[0]
    if L == 'cat':  # thớ cơ
        mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (64, 64, 4.5); mp.inputs['Rotation'].default_value = (0, .45, 0); lk(g.outputs['Position'], mp.inputs['Vector'])  # thớ cơ = nhiễu kéo dài theo một trục (sọc đều kiểu Wave nhìn gần như vải dệt)
        w = n.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 1; w.inputs['Detail'].default_value = 3; w.inputs['Roughness'].default_value = .6; lk(mp.outputs[0], w.inputs['Vector'])
        def nhe(x, k):  # sọc nhẹ thôi: thớ cơ chỉ gợi, không thành hoa văn
            m = n.new('ShaderNodeMath'); m.operation = 'MULTIPLY'; lk(x, m.inputs[0]); m.inputs[1].default_value = k; return m.outputs[0]
        mau = tron(nhe(doc(w.outputs[0], .55, .72), .45), mau, lin(c)); mau = tron(nhe(doc(w.outputs[0], .46, .30), .55), mau, lin(b)); cao = nhe(w.outputs[0], .5)
    if L == 'ngan':  # bè cơ trong lòng ngăn: các gờ cơ đan lưới, giữa các gờ là hốc sẫm
        meo = n.new('ShaderNodeMix'); meo.data_type = 'VECTOR'; meo.inputs['Factor'].default_value = .16; lk(g.outputs['Position'], meo.inputs[4]); lk(nhieu(5, 3, .5).outputs[1], meo.inputs[5])
        v = n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = 13; lk(meo.outputs[1], v.inputs['Vector'])
        go = doc(v.outputs[0], .13, .0)  # 1 trên gờ (sát mép ô), 0 trong hốc
        mau = tron(go, tron(.55, mau, lin(b)), tron(.45, mau, lin(c))); cao = go
    if L == 'co':  # mỡ vàng nhạt quanh rãnh nhĩ thất, loang theo nhiễu
        xyz = n.new('ShaderNodeSeparateXYZ'); lk(g.outputs['Position'], xyz.inputs[0])
        k = n.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; lk(doc(xyz.outputs['Z'], .30, .52), k.inputs[0]); lk(doc(nhieu(9, 5, .65, 1.2).outputs[0], .42, .62), k.inputs[1])
        mau = tron(k.outputs[0], mau, lin('#dcb98a'))
    if L == 'van':  # chân van ngả hồng
        mau = tron(doc(to_.outputs[0], .55, .8), mau, lin('#e0a79a'))
    if L in ('co', 'ngan', 'mach'):  # mạch máu nhỏ: đường mảnh nơi nhiễu đi qua mức giữa
        tru = n.new('ShaderNodeMath'); tru.operation = 'SUBTRACT'; lk(nhieu(4.5 if L == 'co' else 7, 6, .62, 1.6).outputs[0], tru.inputs[0]); tru.inputs[1].default_value = .5
        td = n.new('ShaderNodeMath'); td.operation = 'ABSOLUTE'; lk(tru.outputs[0], td.inputs[0])
        nhat = n.new('ShaderNodeMath'); nhat.operation = 'MULTIPLY'; lk(doc(td.outputs[0], .011 if L == 'co' else .006, .0), nhat.inputs[0]); lk(doc(nhieu(2.2, 2, .5).outputs[0], .40, .62), nhat.inputs[1])
        mau = tron(nhat.outputs[0], mau, lin('#4a1424' if L == 'co' else '#7a2b33'))
    lk(mau, B.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = min(1, noi * 2); bp.inputs['Distance'].default_value = .05
    cong = n.new('ShaderNodeMath'); cong.operation = 'ADD'; lk(cao, cong.inputs[0]); lk(vua.outputs[0], cong.inputs[1]); lk(cong.outputs[0], bp.inputs['Height']); lk(bp.outputs[0], B.inputs['Normal'])
    for k in ('mau', 'ao', 'noi'):
        t = n.new('ShaderNodeTexImage'); t.image = anh[k]; t.name = 'dich_' + k
    return m


for o in ds:
    o.data.materials.clear(); o.data.materials.append(vat_lieu(o.name))
    for kb in (o.data.shape_keys.key_blocks if o.data.shape_keys else []): kb.value = 0

# ---------- nướng ----------
bpy.ops.object.select_all(action='DESELECT')
for o in ds: o.select_set(True)
bpy.context.view_layer.objects.active = ds[0]


def nuong(k, loai, mau=8, **kw):
    for o in ds:
        nt = o.data.materials[0].node_tree; nt.nodes.active = nt.nodes['dich_' + k]
    s.cycles.samples = mau; t = time.time()
    bpy.ops.object.bake(type=loai, margin=8, use_clear=True, **kw)
    anh[k].filepath_raw = str(ra / (k + '.png')); anh[k].file_format = 'PNG'; anh[k].save(); print('KQ nướng %s %.0f giây' % (k, time.time() - t), flush=True)


w = bpy.data.worlds.new('w'); s.world = w; w.light_settings.distance = .16
s.render.bake.use_pass_direct = False; s.render.bake.use_pass_indirect = False; s.render.bake.use_pass_color = True
nuong('mau', 'DIFFUSE', 6)
nuong('noi', 'NORMAL', 6)
nuong('ao', 'AO', 48)

# ---------- xuất: lưới + UV + hình đích, không kèm ảnh ----------
for o in ds:  # màu chức năng của mảnh đi theo vật liệu (web đọc làm màu tô), không kèm ảnh
    for m in list(bpy.data.materials):
        if m.name == o.name: bpy.data.materials.remove(m)
    m = bpy.data.materials.new(o.name); m.use_nodes = True; next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = mau_goc[o.name]
    o.data.materials.clear(); o.data.materials.append(m)
glb = ra / (vat + '_mo.glb')
bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_animations=False, export_yup=True, export_morph=True, export_morph_normal=False, export_try_sparse_sk=True, export_texcoords=True, export_materials='EXPORT')
print('KQ %s · %d mảnh · %.2f MB · %.0f giây' % (vat, len(ds), glb.stat().st_size / 1048576, time.time() - t0), flush=True)
