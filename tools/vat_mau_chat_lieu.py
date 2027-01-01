"""BỘ MÁY VẬT MẪU · chất liệu mô thật cho một vật: trải UV mới, dựng chất liệu mô bằng nút theo KIỂU (co, cat, ngan, mach, van, tron; thận: vo_than, hat_min, tia), nướng thành vân màu + vân nổi.
Bảng T.MO của bài: loại mô → (kiểu, màu chính, màu phụ, vệt sáng, nhám, nổi). Bài mốc: tim 11-23 (tools/tim_chung.py).
Màu chức năng (đỏ giàu O₂, xanh nghèo O₂) KHÔNG nướng vào vân: web tô thêm lên nền mô.
bash tools/chay_blender.sh tools/vat_mau_chat_lieu.py --bai=tim_chung tim_nguoi [--px=2048]   → SSD vat_mau/<vật>/<vật>_mo.glb, mau.png, noi.png, ao.png (+ xem_mo.png)"""
import importlib
import sys
import time
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
THAM = sys.argv[sys.argv.index('--') + 1:]; BAI = next((a[6:] for a in THAM if a.startswith('--bai=')), None)
assert BAI, 'thiếu --bai=<mô-đun khai của bài, ví dụ tim_chung>'
T = importlib.import_module(BAI)  # bản khai của bài: KHO, MANH, MO, MO_SO, loai_mo, MOC, hinh_the, the_manh, trong_khi_chay…

t0 = time.time(); vat = next(a for a in THAM if not a.startswith('--')); ra = T.KHO / 'vat_mau' / vat
PX = int(next((a[5:] for a in sys.argv if a.startswith('--px=')), 2048))
bpy.ops.wm.read_factory_settings(use_empty=True); vao = ra / (vat + '_nhip.glb'); bpy.ops.import_scene.gltf(filepath=str(vao if vao.exists() else ra / (vat + '.glb')))  # vật không có nhịp: nướng thẳng từ tệp dựng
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
VAN_GOC = getattr(T, 'VAN_GOC', {}).get(vat, {})  # {mảnh: (ảnh màu, ảnh nổi)}: mảnh giữ vân của mẫu tải về (kiểu 'goc'), nướng lại sang tấm UV chung
for o in ds:
    if o.name in VAN_GOC: o.data.uv_layers[0].name = 'goc'
    while len(o.data.uv_layers) > (o.name in VAN_GOC): o.data.uv_layers.remove(o.data.uv_layers[-1])
    u = o.data.uv_layers.new(name='UVMap'); o.data.uv_layers.active = o.data.uv_layers['UVMap']; o.data.uv_layers['UVMap'].active_render = True
bpy.ops.object.select_all(action='DESELECT')
for o in ds: o.select_set(True)
bpy.context.view_layer.objects.active = ds[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=0.0, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
TS = getattr(T, 'UV_TRONG_SO', {}).get(vat, {})  # mảnh nhỏ mà hay xem gần (răng, miệng): phóng mẩu vân lên trước khi xếp, được nhiều điểm ảnh hơn
if TS:
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in ds:
        if o.name in TS:
            u_ = o.data.uv_layers['UVMap'].data; q_ = [0.0] * (len(u_) * 2); u_.foreach_get('uv', q_); u_.foreach_set('uv', [x * TS[o.name] for x in q_])
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.pack_islands(margin=0.0018, rotate=True)
bpy.ops.object.mode_set(mode='OBJECT')

# ---------- chất liệu mô ----------
lin = lambda h: tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)) + (1,)
MO = T.MO  # loại mô → (kiểu, màu chính, màu phụ, vệt sáng, nhám, nổi)
LOAI = lambda id_: T.loai_mo(vat, id_)
anh = {k: bpy.data.images.new(k, PX, PX, alpha=False, float_buffer=(k == 'noi')) for k in ('mau', 'ao', 'noi')}
anh['noi'].colorspace_settings.name = 'Non-Color'


def vat_lieu(id_):  # L: kiểu chất liệu của loại mô (cột đầu của T.MO)
    L, a, b, c, nham, noi, *rieng_ = MO[LOAI(id_)]; m = bpy.data.materials.new('mo_' + id_); m.use_nodes = True; N = m.node_tree; n = N.nodes; n.clear(); lk = N.links.new
    ra_ = n.new('ShaderNodeOutputMaterial'); B = n.new('ShaderNodeBsdfPrincipled'); lk(B.outputs[0], ra_.inputs[0]); B.inputs['Roughness'].default_value = nham
    g = n.new('ShaderNodeNewGeometry'); vt = g.outputs['Position']; tl = getattr(T, 'TI_LE', {}).get(vat)
    if tl:  # vật nhỏ trong khung: vân mịn theo (T.TI_LE); không khai thì giữ nguyên
        q = n.new('ShaderNodeVectorMath'); q.operation = 'SCALE'; lk(vt, q.inputs[0]); q.inputs['Scale'].default_value = tl; vt = q.outputs[0]

    def nhieu(ti_le, chi_tiet=5, nham_=.55, meo=0.0):
        x = n.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = ti_le; x.inputs['Detail'].default_value = chi_tiet; x.inputs['Roughness'].default_value = nham_; x.inputs['Distortion'].default_value = meo; lk(vt, x.inputs['Vector']); return x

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
    if L in ('vo_than', 'hat_min', 'tia'):  # ba kiểu mô thận, chỉ chạy khi bản khai của bài dùng tới
        def nhan(x, k):
            q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; lk(x, q.inputs[0]); q.inputs[1].default_value = k; return q.outputs[0]
        if L == 'vo_than':  # vỏ bọc nhẵn: mạch nhỏ toả hình cây, mờ
            q = n.new('ShaderNodeMath'); q.operation = 'SUBTRACT'; lk(nhieu(6, 6, .6, 1.8).outputs[0], q.inputs[0]); q.inputs[1].default_value = .5; td = n.new('ShaderNodeMath'); td.operation = 'ABSOLUTE'; lk(q.outputs[0], td.inputs[0])
            mau = tron(nhan(doc(td.outputs[0], .010, .0), .55), mau, lin('#3d0d10')); cao = nhan(min_.outputs[0], .35)
        if L == 'hat_min':  # phần vỏ: hạt li ti (cầu thận) lẫn trong mô
            v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 62; lk(g.outputs['Position'], v.inputs['Vector']); cham = doc(v.outputs[0], .30, .12)
            mau = tron(nhan(cham, .55), mau, lin(b)); mau = tron(nhan(doc(min_.outputs[0], .55, .75), .4), mau, lin(c)); cao = nhan(cham, .6)
        if L == 'tia':  # phần tuỷ: sọc chạy dồn về bể thận (toạ độ góc quanh T.TAM_TIA)
            xyz = n.new('ShaderNodeSeparateXYZ'); lk(g.outputs['Position'], xyz.inputs[0]); tx, tz = getattr(T, 'TAM_TIA', (0, .5)); d = []
            for ten, t0_ in (('X', tx), ('Z', tz)):
                q = n.new('ShaderNodeMath'); q.operation = 'SUBTRACT'; lk(xyz.outputs[ten], q.inputs[0]); q.inputs[1].default_value = t0_; d.append(q.outputs[0])
            goc = n.new('ShaderNodeMath'); goc.operation = 'ARCTAN2'; lk(d[1], goc.inputs[0]); lk(nhan(d[0], -1), goc.inputs[1]); dv = n.new('ShaderNodeCombineXYZ'); lk(d[0], dv.inputs[0]); lk(d[1], dv.inputs[1]); dai = n.new('ShaderNodeVectorMath'); dai.operation = 'LENGTH'; lk(dv.outputs[0], dai.inputs[0])
            tv = n.new('ShaderNodeCombineXYZ'); lk(nhan(goc.outputs[0], 34), tv.inputs[0]); lk(nhan(dai.outputs['Value'], 5), tv.inputs[1]); lk(nhan(xyz.outputs['Y'], 14), tv.inputs[2]); w = n.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 1; w.inputs['Detail'].default_value = 4; w.inputs['Roughness'].default_value = .62; w.inputs['Distortion'].default_value = .5; lk(tv.outputs[0], w.inputs['Vector'])
            mau = tron(nhan(doc(w.outputs[0], .50, .78), .45), mau, lin(c)); mau = tron(nhan(doc(w.outputs[0], .50, .28), .60), mau, lin(b)); cao = nhan(w.outputs[0], .30)  # chuyển êm, nổi nhẹ: sọc sâu làm lớp ướt loé vệt trắng
    if L in ('gan', 'thuy', 'te_bao', 'noi_mo', 'co_tron', 'ruot', 'bao'):  # mô gan, tuỵ, ống thận, mao mạch, cơ trơn, ruột, bao nhẵn (bài thận 11-26)
        def nhan(x, k):
            q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; lk(x, q.inputs[0]); q.inputs[1].default_value = k; return q.outputs[0]

        def cong2(x, y):
            q = n.new('ShaderNodeMath'); q.operation = 'ADD'; lk(x, q.inputs[0]); lk(y, q.inputs[1]); return q.outputs[0]

        def o_te_bao(ti_le, meo=.0, canh=True):  # ô Voronoi: khoảng tới mép ô (canh) hoặc tới tâm ô
            v = n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE' if canh else 'F1'; v.inputs['Scale'].default_value = ti_le; nguon = vt
            if meo:
                x = n.new('ShaderNodeMix'); x.data_type = 'VECTOR'; x.inputs['Factor'].default_value = meo; lk(vt, x.inputs[4]); lk(nhieu(9, 3, .5).outputs[1], x.inputs[5]); nguon = x.outputs[1]
            lk(nguon, v.inputs['Vector']); return v.outputs[0]

        def mach_nho(ti_le, day, muc, mau_, nen):  # mạch nhỏ toả hình cây: chỗ nhiễu đi qua mức giữa
            q = n.new('ShaderNodeMath'); q.operation = 'SUBTRACT'; lk(nhieu(ti_le, 6, .6, 1.7).outputs[0], q.inputs[0]); q.inputs[1].default_value = .5; td = n.new('ShaderNodeMath'); td.operation = 'ABSOLUTE'; lk(q.outputs[0], td.inputs[0]); return tron(nhan(doc(td.outputs[0], day, .0), muc), nen, lin(mau_))
        mau = tron(nhan(doc(to_.outputs[0], .34, .68), .75), lin(a), lin(b)); mau = tron(nhan(doc(vua.outputs[0], .52, .80), .45), mau, lin(c))  # nền loang dịu hơn các kiểu trên
        if L == 'gan':  # bao nhẵn; dưới bao lấm tấm tiểu thuỳ rất mịn, viền nhạt, giữa sẫm
            mau = tron(nhan(doc(o_te_bao(150, .04), .12, .01), .30), mau, lin(c)); mau = tron(nhan(doc(o_te_bao(150, .04, False), .36, .05), .36), mau, lin(b)); mau = mach_nho(5, .006, .35, '#2a0a0a', mau); cao = nhan(min_.outputs[0], .10); vua_k = .35
        if L == 'thuy':  # thuỳ tuỵ: rãnh hồng sẫm, đỉnh thuỳ vàng, trong thuỳ có nang nhỏ
            lon, nho = o_te_bao(27, .06), o_te_bao(80, .04); mau = tron(nhan(doc(lon, .13, .0), .75), mau, lin(b)); mau = tron(nhan(doc(nho, .09, .0), .42), mau, lin(b)); mau = tron(nhan(doc(lon, .16, .42), .40), mau, lin(c)); mau = mach_nho(6, .006, .45, '#8a2a2c', mau); cao = cong2(nhan(doc(lon, .0, .26), .30), nhan(doc(nho, .0, .20), .10)); vua_k = .3
        if L == 'te_bao':  # thành ống: một lớp tế bào, mép ô sẫm, mặt ô phồng, nhân tím; mép cắt sáng và thấy hàng ô
            tl_ = rieng_[0]; canh_ = o_te_bao(tl_); mau = tron(nhan(doc(o_te_bao(tl_, 0, False), .30, .16), .62), mau, lin('#6b3558')); mc = getattr(T, 'MAT_CAT', {}).get(vat)
            if mc is not None:
                xyz = n.new('ShaderNodeSeparateXYZ'); lk(g.outputs['Position'], xyz.inputs[0]); d = n.new('ShaderNodeMath'); d.operation = 'SUBTRACT'; lk(xyz.outputs['Y'], d.inputs[0]); d.inputs[1].default_value = mc; dd = n.new('ShaderNodeMath'); dd.operation = 'ABSOLUTE'; lk(d.outputs[0], dd.inputs[0]); mau = tron(nhan(doc(dd.outputs[0], .0022, .0006), .60), mau, lin(c))
            dam_ = rieng_[1] if len(rieng_) > 1 else .62; mau = tron(nhan(doc(canh_, .060, .008), dam_), mau, lin(b)); cao = nhan(doc(canh_, .0, .20), .16 * dam_ / .62); vua_k = .15
        if L == 'noi_mo':  # mao mạch: tế bào nội mô dẹt, nhân lồi thưa
            nh_ = o_te_bao(46, .03, False); mau = tron(nhan(doc(nh_, .26, .12), .55), mau, lin(b)); mau = tron(nhan(doc(o_te_bao(46, .03), .05, .0), .35), mau, lin(b)); cao = nhan(doc(nh_, .30, .08), .14); vua_k = .2
        if L == 'co_tron':  # cơ trơn: hai lớp thớ chéo nhau, bó to nhỏ xen kẽ
            cao = None
            for (x_, y_), k_ in (((0, .55), 1), ((0, -.55), .8), ((0, 0), .7)):
                mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (46, 46, 4.2); mp.inputs['Rotation'].default_value = (x_, y_, 0); lk(vt, mp.inputs['Vector']); w = n.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 1; w.inputs['Detail'].default_value = 3; w.inputs['Roughness'].default_value = .6; w.inputs['Distortion'].default_value = .4; lk(mp.outputs[0], w.inputs['Vector'])
                mau = tron(nhan(doc(w.outputs[0], .54, .72), .48 * k_), mau, lin(c)); mau = tron(nhan(doc(w.outputs[0], .46, .30), .55 * k_), mau, lin(b)); h_ = nhan(w.outputs[0], .20 * k_); cao = h_ if cao is None else cong2(cao, h_)
            mau = mach_nho(5, .007, .6, '#7a2027', mau); vua_k = .25
        if L == 'ruot':  # tá tràng: thanh mạc hồng có mạch nhỏ; nếp niêm mạc nổi theo độ lồi của lưới, mặt mịn như nhung
            mau = tron(nhan(doc(g.outputs['Pointiness'], .502, .545), .70), mau, lin(c)); mau = tron(nhan(doc(g.outputs['Pointiness'], .498, .455), .75), mau, lin(b)); mau = tron(nhan(doc(o_te_bao(120, .03), .10, .0), .30), mau, lin(b)); mau = mach_nho(6, .008, .60, '#7a1f28', mau); cao = nhan(min_.outputs[0], .22); vua_k = .4
        if L == 'bao':  # túi mật: bao nhẵn bóng, vài mạch mảnh
            mau = mach_nho(7, .007, .45, '#26300f', mau); cao = nhan(min_.outputs[0], .06); vua_k = .2
        vua = type('nho', (), {'outputs': [nhan(vua.outputs[0], vua_k)]})  # tầng nổi vừa nhẹ đi theo từng kiểu
    goc_noi = None
    if L == 'goc' and id_ in VAN_GOC:  # vân màu của mẫu: chỉnh đậm và ấm cho hợp nền tối, thêm loang và mạch nhỏ
        uv = n.new('ShaderNodeUVMap'); uv.uv_map = 'goc'; tg = n.new('ShaderNodeTexImage'); tg.image = bpy.data.images.load(str(ra / VAN_GOC[id_][0]), check_existing=True); lk(uv.outputs[0], tg.inputs[0]); hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = VAN_GOC[id_][3] if len(VAN_GOC[id_]) > 3 else 1.12; hs.inputs['Hue'].default_value = VAN_GOC[id_][4] if len(VAN_GOC[id_]) > 4 else .5; hs.inputs['Value'].default_value = VAN_GOC[id_][2] if len(VAN_GOC[id_]) > 2 else .8; lk(tg.outputs[0], hs.inputs['Color'])
        gm = n.new('ShaderNodeGamma'); gm.inputs[1].default_value = 1.25; lk(hs.outputs[0], gm.inputs[0]); q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; lk(doc(to_.outputs[0], .38, .72), q.inputs[0]); q.inputs[1].default_value = .24; mau = tron(q.outputs[0], gm.outputs[0], lin(b))
        d_ = n.new('ShaderNodeMath'); d_.operation = 'SUBTRACT'; lk(nhieu(6, 6, .6, 1.7).outputs[0], d_.inputs[0]); d_.inputs[1].default_value = .5; e_ = n.new('ShaderNodeMath'); e_.operation = 'ABSOLUTE'; lk(d_.outputs[0], e_.inputs[0]); q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; lk(doc(e_.outputs[0], .007, .0), q.inputs[0]); q.inputs[1].default_value = .4; mau = tron(q.outputs[0], mau, lin(c))
        bw = n.new('ShaderNodeRGBToBW'); lk(tg.outputs[0], bw.inputs[0]); q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; lk(bw.outputs[0], q.inputs[0]); q.inputs[1].default_value = .55; lk(min_.outputs[0], q.inputs[2]); cao = q.outputs[0]
        if VAN_GOC[id_][1]: ti = n.new('ShaderNodeTexImage'); ti.image = bpy.data.images.load(str(ra / VAN_GOC[id_][1]), check_existing=True); ti.image.colorspace_settings.name = 'Non-Color'; lk(uv.outputs[0], ti.inputs[0]); nm = n.new('ShaderNodeNormalMap'); nm.uv_map = 'goc'; lk(ti.outputs[0], nm.inputs['Color']); goc_noi = nm.outputs[0]
    lk(mau, B.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = min(1, noi * 2); bp.inputs['Distance'].default_value = .05
    cong = n.new('ShaderNodeMath'); cong.operation = 'ADD'; lk(cao, cong.inputs[0]); lk(vua.outputs[0], cong.inputs[1]); lk(cong.outputs[0], bp.inputs['Height']); lk(bp.outputs[0], B.inputs['Normal'])
    if goc_noi: lk(goc_noi, bp.inputs['Normal'])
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


def nuong(k, loai, mau=8, xoa=True, **kw):
    for o in ds:
        nt = o.data.materials[0].node_tree; nt.nodes.active = nt.nodes['dich_' + k]
    s.cycles.samples = mau; t = time.time()
    bpy.ops.object.bake(type=loai, margin=0, use_clear=xoa, **kw)  # không dùng lề của Blender: lề của mảnh sau đè lên mẩu vân của mảnh trước. Tràn màu ở tran_nen()
    anh[k].filepath_raw = str(ra / (k + '.png')); anh[k].file_format = 'PNG'; anh[k].save(); print('KQ nướng %s %.0f giây' % (k, time.time() - t), flush=True)


w = bpy.data.worlds.new('w'); s.world = w; w.light_settings.distance = .16
s.render.bake.use_pass_direct = False; s.render.bake.use_pass_indirect = False; s.render.bake.use_pass_color = True
nuong('mau', 'DIFFUSE', 6)
nuong('noi', 'NORMAL', 6)
# AO: mảnh che tạm thời (nắp, sỏi…: T.AO_RIENG[vật]) nướng riêng, không để in bóng lên mảnh đứng sau nó
rieng = [o for o in ds if o.name in getattr(T, 'AO_RIENG', {}).get(vat, [])]


def chi(nhom):
    for o in ds: o.hide_render = o not in nhom; o.select_set(o in nhom)
    bpy.context.view_layer.objects.active = nhom[0]


if rieng: chi([o for o in ds if o not in rieng])
nuong('ao', 'AO', 48)
for o in rieng: chi([o]); nuong('ao', 'AO', 48, xoa=False)


def tran_nen():
    """điền chỗ trống giữa các mẩu vân bằng điểm có vân gần nhất (nhảy bước giảm dần), không đụng vào mẩu nào: nền đen lẫn vào mép khi thu ảnh thành đốm đen"""
    import numpy as np
    A = {}
    for k in anh: b = np.empty(PX * PX * 4, np.float32); anh[k].pixels.foreach_get(b); A[k] = b.reshape(PX, PX, 4)
    co = A['mau'][..., :3].max(-1) > .004; Y, X = np.mgrid[0:PX, 0:PX].astype(np.int32); sy, sx = np.where(co, Y, -9999), np.where(co, X, -9999); kc = np.where(co, 0, 1 << 30).astype(np.int64)
    for b in (32, 16, 8, 4, 2, 1):
        for dy in (-b, 0, b):
            for dx in (-b, 0, b):
                if dy or dx: ty, tx = np.roll(sy, (dy, dx), (0, 1)), np.roll(sx, (dy, dx), (0, 1)); d = (ty - Y).astype(np.int64) ** 2 + (tx - X).astype(np.int64) ** 2; d[ty < 0] = 1 << 30; t = d < kc; sy[t], sx[t], kc[t] = ty[t], tx[t], d[t]
    ok = sy >= 0
    for k, a in A.items():
        a[ok] = a[sy[ok], sx[ok]]; a[~ok] = (.5, .5, 1, 1) if k == 'noi' else (*A['mau'][co][:, :3].mean(0), 1) if k == 'mau' else (1, 1, 1, 1); anh[k].pixels.foreach_set(a.ravel()); anh[k].update(); anh[k].save()
    print('KQ tràn nền: %.0f %% tấm có vân' % (100 * co.mean()), flush=True)


tran_nen()
for o in ds: o.hide_render = False; o.select_set(True)

for o in ds:  # lớp toạ độ của mẫu chỉ dùng lúc nướng; để lại thì tệp xuất lấy nhầm nó làm lớp đầu
    if 'goc' in o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers['goc'])
# độ sáng trung bình của vân (tuyến tính, đã nhân bóng hốc như công cụ đóng gói): dùng để đặt L trong MO_SO
import numpy as np  # noqa: E402
_m = np.empty(PX * PX * 4, np.float32); anh['mau'].pixels.foreach_get(_m); _a = np.empty(PX * PX * 4, np.float32); anh['ao'].pixels.foreach_get(_a); _m = _m.reshape(PX, PX, 4)[..., :3] * (.30 + .70 * _a.reshape(PX, PX, 4)[..., :1] ** .8); _l = (np.clip(_m, 0, 1) ** 2.2) @ np.array([.3, .59, .11])
for o in ds:
    q = np.empty(len(o.data.loops) * 2, np.float32); o.data.uv_layers[0].data.foreach_get('uv', q); q = np.clip((q.reshape(-1, 2) * PX).astype(int), 0, PX - 1); print('KQ L %s (%s) = %.3f' % (o.name, LOAI(o.name), _l[q[:, 1], q[:, 0]].mean()))

# ---------- xuất: lưới + UV + hình đích, không kèm ảnh ----------
for o in ds:  # màu chức năng của mảnh đi theo vật liệu (web đọc làm màu tô), không kèm ảnh
    for m in list(bpy.data.materials):
        if m.name == o.name: bpy.data.materials.remove(m)
    m = bpy.data.materials.new(o.name); m.use_nodes = True; next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = mau_goc[o.name]
    o.data.materials.clear(); o.data.materials.append(m)
glb = ra / (vat + '_mo.glb')
bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_animations=False, export_yup=True, export_morph=True, export_morph_normal=False, export_try_sparse_sk=True, export_texcoords=True, export_materials='EXPORT')
print('KQ %s · %d mảnh · %.2f MB · %.0f giây' % (vat, len(ds), glb.stat().st_size / 1048576, time.time() - t0), flush=True)
