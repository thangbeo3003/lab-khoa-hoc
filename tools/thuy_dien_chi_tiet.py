"""NHÀ MÁY THUỶ ĐIỆN (PHY12-04, sa bàn Vật lí thử đầu tiên, 24/12/2026) — cảnh chi tiết và bản web, theo đúng cách làm của trạm nước 12-46.

Dùng lại bộ dựng cảnh của tools/xut_chi_tiet.py (đất, sân, đường, ruộng, rào, cây kho, ánh sáng, đo, xuất web). Riêng của khu:
- địa hình: sau đập đất nâng lên thành lòng hồ và hai vai núi; mặt nước 'Song' của bộ dựng cảnh được nâng lên làm mặt hồ chứa;
- món lấy từ gói video Vật lí (SSD goi_lab/dv2): nhập GLB, gộp lưới, thu về mét, gắn vào món (danh sách ở thuy_dien_thiet_bi.VIDEO, ROTO_VIDEO).
Thiết bị ở tools/thuy_dien_thiet_bi.py.

Chạy (từ app/):
  bash tools/chay_blender.sh tools/thuy_dien_chi_tiet.py <thư mục ra> --tho            # thiết bị trên nền phẳng: soát bố cục, đo E14
  bash tools/chay_blender.sh tools/thuy_dien_chi_tiet.py <thư mục ra> [--nhanh]        # ảnh Cycles
  bash tools/chay_blender.sh tools/thuy_dien_chi_tiet.py <thư mục ra> --web --ra-app assets/models/v12_cam_ung
"""
import json
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import ammonia_canh as CANH  # noqa: E402
import ammonia_kit as K  # noqa: E402
import dung_boi_canh_lo_cao as bc  # noqa: E402
import dung_nha_may_xut as kt  # noqa: E402  (máy quay, chụp)
import thuy_dien_thiet_bi as TD  # noqa: E402
import xut_chi_tiet as XC  # noqa: E402

WEB = XC.WEB
VIDEO_DIR = Path('/Volumes/KINGSTON/DINO_render/goi_lab/dv2')
XC.SAN = (-52., 62., -15., 13.5)
XC.DUONG_Z = (17., 24.)
XC.SONG_Z = (-150., -30.)  # dải nước của bộ dựng cảnh: ở bài này là hồ chứa sau đập (mặt nước nâng lên MUC_HO)
MUC_HO = TD.MUC_HO_Y
XC.KHU['co'] = XC.CO_AM
XC.KHU['anh_px'] = (1024, 640, 384)
XC.KHU.update({
    'bon_tron': [(36, -4.5, 3.0), (51, -5.5, 2.4)],
    'dau_loang': None,
    'vet_z': ((11.0, 12.6), -48, 58),
    'vet_x': ((27.4, 29.6), 9),
    'vai_trang': None,
    'cong': (25., 32.),
    'soi_them': [(29., 43., -10., 1.)],  # nền sỏi của trạm biến áp
    'tre': [(-70, 6, 11), (-73, -6, 12.5), (80, 4, 11), (83, -8, 12), (-84, 30, 11), (98, 31, 12)],
    'dua': [(-62, 8, 12.5), (-64, 0, 13.5), (71, 9, 13), (73, 1, 12), (-102, 33, 13), (116, 36, 12)],
    'dua_web': 5,
    'chuoi': [(-59, 11, 1.5, 3., 4, 4.2), (69.5, 11, 1.5, 3., 4, 4.)],
    'cay': [(-68, -18, 10), (-76, -30, 11), (-82, -8, 10.5), (-90, 12, 9.5), (78, -20, 10.5), (86, -32, 11), (92, -6, 12), (96, 14, 10),
            (-122, 34, 12), (138, 38, 11), (-66, 34, 8.5), (78, 34, 9), (-96, -44, 11), (106, -46, 11)],
    'tep': ('thuy_dien', 'boi_canh_thuy_dien_goc', 'moc_thuy_dien'),
    'phan': TD.TEN_BAT_BUOC,
    'moc_them': lambda: {'at': {t: list(v) for t, v in TD.AT.items()}, 'to': [TD.AT['may'][0] + TD.TO_X[0], TD.AT['may'][1] + TD.TO_Z], 'y_stato': TD.Y_STATO,
                         'roto_r': TD.ROTO_R, 'san_may': TD.SAN_MAY, 'muc_ho': MUC_HO, 'm_moi_met': TD.M_MOI_MET, 'day': TD.DAY, 'y_tuabin': TD.Y_TUABIN,
                         'to_x': [TD.AT['may'][0] + x for x in TD.TO_X], 'to_z': TD.AT['may'][1] + TD.TO_Z, 'o_x': TD.O_X, 'ho_z': list(TD.HO_Z), 'pen_dx': TD.PEN_DX,
                         'dap': {'cao': TD.DAP_CAO, 'sau': TD.DAP_SAU, 'chan': TD.DAP_CHAN}, 'nha_tp': [list(v) for v in TD.NHA_TP], **SO_VIDEO},
})
SO_VIDEO = {}  # số đo các món video sau khi thu về mét (ghi vào tệp mốc để web đặt cực từ, khung máy quay)
_cao_do_goc = XC.cao_do


def cao_do_thuy_dien(x, z):
    """Sau đập: lòng hồ (dưới mặt nước) trong tầm đập, hai vai núi ở hai đầu đập. Trước đập: như bộ dựng cảnh. Cảnh minh hoạ (bai_tu_dat)."""
    h = _cao_do_goc(x, z)
    sau = bc.soft((-32. - z) / 12.)
    vai = bc.soft((abs(x - 4.) - 52.) / 24.)
    h += sau * (6. + 33. * vai)
    h += bc.soft((abs(x - 4.) - 56.5) / 6.) * bc.soft((-13.5 - z) / 6.) * (TD.DAP_CAO + 4.) * (1 - .55 * sau)  # vai đập: đất dâng tới đỉnh đập ngay hai đầu
    return h


def khoet(ten, hop):
    """Khoét lỗ chữ nhật (x0, x1, z0, z1, toạ độ sa bàn) trên một lưới mặt đất: cắt theo bốn mặt phẳng rồi bỏ các mặt nằm trong."""
    import bmesh
    ob = bpy.data.objects.get(ten)
    if ob is None:
        return
    x0, x1, z0, z1 = hop
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    iw = ob.matrix_world.inverted()
    for co, no in (((x0, 0, 0), (1, 0, 0)), ((x1, 0, 0), (1, 0, 0)), ((0, -z0, 0), (0, 1, 0)), ((0, -z1, 0), (0, 1, 0))):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=iw @ Vector(co), plane_no=iw.to_3x3() @ Vector(no), dist=1e-5)
    bo = []
    for f in bm.faces:
        c = ob.matrix_world @ f.calc_center_median()
        if x0 < c.x < x1 and z0 < -c.y < z1:
            bo.append(f)
    bmesh.ops.delete(bm, geom=bo, context='FACES')
    bm.to_mesh(ob.data)
    bm.free()


def nap_luoi(tep, k, doi=(0., 0., 0.), loc=None):
    """Nhập một GLB của gói video, giữ các lưới qua bộ lọc, gộp làm một, thu tỉ lệ k, dời (toạ độ web, mét). Trả đối tượng ở gốc thế giới."""
    truoc = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(VIDEO_DIR / (tep + '.glb')))
    bpy.context.view_layer.update()
    moi = [o for o in bpy.data.objects if o not in truoc]
    luoi = [o for o in moi if o.type == 'MESH' and (loc is None or loc(o))]
    if not luoi:
        raise RuntimeError(f'{tep}: không còn lưới nào sau khi lọc')
    for o in luoi:
        mw = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = mw
    for o in moi:
        if o not in luoi:
            bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in luoi:
        o.select_set(True)
    bpy.context.view_layer.objects.active = luoi[0]
    if len(luoi) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.data.transform(Matrix.Translation(Vector(K.bl(*doi))) @ Matrix.Scale(k, 4) @ ob.matrix_world)
    ob.matrix_world = Matrix.Identity(4)
    for m in ob.data.materials:
        if m:
            m['nguon'] = 'goi_lab/dv2/' + tep
            if not m.name.startswith('Video · '):
                m.name = f'Video · {tep}'
    return ob


def hop_m(ob):
    """Hộp bao của lưới trong khung riêng, toạ độ web (mét): (x0, y0, z0, x1, y1, z1)."""
    P = np.array([(v.co.x, v.co.z, -v.co.y) for v in ob.data.vertices])
    return [round(float(v), 3) for v in (*P.min(0), *P.max(0))]


def cha_la(o, ten):
    """Lưới nằm ngay dưới nút tên `ten` (tên nút của video có thể mang đuôi .001 khi nhập nhiều lần)."""
    return o.parent is not None and o.parent.name.split('.')[0] == ten


def nap_video(empties):
    for tep, ten, mon, k, at, loc in TD.VIDEO:
        ob = nap_luoi(tep, k, loc=loc)
        ob.name = ten
        ob.parent = empties[mon]
        ob.location = K.bl(*at)
        SO_VIDEO['hop_' + ten] = hop_m(ob)
    # khối quay: trục + mâm rôto (bỏ tám khối cực của video: web vẽ cực theo số cặp cực) và tua bin; gốc toạ độ trên trục quay, y = 0 là nền
    phan = []
    for tep, k, y, giu in TD.ROTO_VIDEO:
        ob = nap_luoi(tep, k, (0., y, 0.), (lambda o: cha_la(o, 'r1')) if giu == 'truc' else None)
        SO_VIDEO['hop_' + tep] = hop_m(ob)
        phan.append(ob)
    kb = K.Khoi('BanhCongTac')  # bánh công tác và đoạn trục nối: dựng bằng mã, gốc tại trục quay
    TD.banh_cong_tac(kb)
    goc0 = bpy.data.objects.new('GocTam', None)
    bpy.context.scene.collection.objects.link(goc0)
    ob = K.tao_mesh(kb, goc0, XC.THU_VIEN)
    ob.parent = None
    bpy.data.objects.remove(goc0, do_unlink=True)
    phan.append(ob)
    st = bpy.data.objects['May_Stato1']
    SO_VIDEO['stato_r_trong'] = round(float(min(math.hypot(v.co.x, v.co.y) for v in st.data.vertices)), 3)
    bpy.ops.object.select_all(action='DESELECT')
    for o in phan:
        o.select_set(True)
    bpy.context.view_layer.objects.active = phan[0]
    bpy.ops.object.join()
    ro = bpy.context.view_layer.objects.active
    ro.name = 'May_Roto'
    ro.parent = empties['may']
    ro.location = K.bl(TD.TO_X[0], 0., TD.TO_Z)
    bpy.context.view_layer.update()


def dung_thiet_bi():
    mons = {}
    for ten, f in TD.DUNG.items():
        x, z = TD.AT[ten]
        m = K.Mon(ten, (x, 0., z))
        f(m)
        mons[ten] = m
    mp = K.Mon('pipes', (0., 0., 0.))
    R = TD.ong_chinh(mp)
    mons['pipes'] = mp
    empties = {}
    for ten, m in mons.items():
        e = bpy.data.objects.new('Mon_' + ten, None)
        e.empty_display_type, e.empty_display_size = 'PLAIN_AXES', 1.0
        bpy.context.scene.collection.objects.link(e)
        e.location = K.bl(*m.at)
        for k_, v in m.prop.items():
            e[k_] = v
        empties[ten] = e
        for khoi in m.khoi.values():
            K.tao_mesh(khoi, e, XC.THU_VIEN)
        for ten_moc, p in m.moc:
            K.moc_empty(ten_moc, e, p)
    nap_video(empties)
    return mons, empties, R


def hoan_thien_vat_lieu():
    mc = K.MAT_CACHE
    for vai, bo, lap in (('ton', 'corrugated_iron_02', 2.0), ('tonMai', 'corrugated_iron_02', 2.0)):
        if vai in mc:
            XC.gan_kho(mc[vai], bo, lap, K.tuyen(K.VAI[vai][0]))
    for vai, a in (('nuocHo', .78), ('kinhToi', 1.0)):
        if vai in mc:
            sh = mc[vai].node_tree.nodes.get('Principled BSDF')
            sh.inputs['Alpha'].default_value = a
            if hasattr(mc[vai], 'blend_method') and a < 1:
                mc[vai].blend_method = 'BLEND'
    for vai, chay, chan in () if WEB else (('son', 1., 1.), ('sonToi', .6, .9), ('xanh', .45, .8), ('toi', .25, .7), ('betong', .55, .9), ('tonMai', .3, 0.)):
        if vai in mc:
            XC.vet_dung(mc[vai], chay, chan)


def do_vat():
    """Người làm mốc 1,7 m, cột đèn."""
    m = K.Mon('do_vat', (0., 0., 0.))
    kn = m.them_khoi('Nguoi')
    for x, z, ry, ao, mu in [(-49.5, 9.5, 1.2, 'aoPQ', 'mu'), (26.5, 10.5, -.5, 'aoXanh', 'muVang'), (27.5, 2.2, 2.4, 'aoPQ', 'muVang'), (44.4, -1.6, .9, 'aoXanh', 'mu'),
                             (33.2, 11.2, -2.6, 'aoPQ', 'mu')]:
        XC.nguoi(kn, x, z, ry, ao, mu)
    mx, mz = TD.AT['may']
    XC.nguoi(kn, mx + TD.TO_X[0] - TD.O_X + .5, mz + TD.HO_Z[0] + .6, 2.2, 'aoPQ', 'mu', y0=TD.SAN_MAY)  # một người trên sàn máy phát, cạnh tổ máy mở
    XC.nguoi(kn, 24., -20.5, .4, 'aoXanh', 'muVang', y0=TD.DAP_CAO + .16)  # một người trên mặt đập
    e = bpy.data.objects.new('DoVat', None)
    bpy.context.scene.collection.objects.link(e)
    for khoi in m.khoi.values():
        K.tao_mesh(khoi, e, XC.THU_VIEN)
    thep = CANH.lam_mat('Thép cột đèn', '8a9096', .5, .6)
    den = CANH.lam_mat('Đèn', 'efe8cc', .4)
    p = []
    for x in (-51., 28., 60.):
        z = XC.SAN[3] - 1.2
        p += [CANH.hop('cot', thep, x, 4., z, .18, 8.0, .18), CANH.hop('can', thep, x, 7.8, z - 1.0, .1, .1, 2.2), CANH.hop('den', den, x, 7.7, z - 1.9, .5, .15, .3)]
    CANH.gop('CotDen', p)


def dung_canh():
    rng = random.Random(1204)
    XC.cao_do = cao_do_thuy_dien
    XC.dat()
    XC.mat_dat()
    ho = bpy.data.objects.get('Song')
    if ho is None:
        raise RuntimeError('Bộ dựng cảnh không tạo mặt nước "Song"')
    ho.location.z += MUC_HO + 1.7  # mặt nước của bộ dựng cảnh nằm ở −1,7 m: nâng lên thành mặt hồ chứa
    for ten in ('Terrain', 'San', 'KheSan'):
        khoet(ten, TD.ho_dao())
    XC.rao(rng)
    XC.cay_coi(rng)
    do_vat()
    XC.cao_do = _cao_do_goc


def main(args):
    ra = Path(args[0]).resolve()
    XC.ANH_WEB[0] = ra / 'anh_web'
    if WEB:
        XC.ANH_WEB[0].mkdir(parents=True, exist_ok=True)
    nhanh, tho = '--nhanh' in args, '--tho' in args
    ra.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system, sc.unit_settings.scale_length = 'METRIC', 1.0
    mons, empties, R = dung_thiet_bi()
    hoan_thien_vat_lieu()
    thieu = [t for t in TD.TEN_BAT_BUOC if t not in bpy.data.objects]
    if thieu:
        raise RuntimeError('Thiếu phần có tên: ' + ', '.join(thieu))
    print('SO VIDEO', json.dumps(SO_VIDEO))
    objs_than = list(bpy.data.objects)
    if tho:
        x0, x1, z0, z1 = XC.SAN
        XC.tam('NenTho', bc.material('Nền thô', 'cfcabf', .95), x0, x1, z0, z1, 0, 4.)
        XC.tam('CoTho', bc.material('Cỏ thô', '9fb07f', .95), -200, 200, -140, 80, -.05, 4.)
        XC.tam('HoTho', bc.material('Hồ thô', '6f9fb0', .3), -52, 60, -140, TD.AT['dap'][1] + TD.DAP_SAU, MUC_HO, 4.)
        for ten in ('NenTho', 'CoTho'):
            khoet(ten, TD.ho_dao())
    else:
        dung_canh()
    so_anh_web = XC.anh_canh_web([o for o in bpy.data.objects if o not in objs_than]) if WEB else 0
    if WEB:
        dv = bpy.data.objects['DoVat']
        empties['do_vat'] = dv
        objs_than += [dv] + list(dv.children)
    canh_tv = K.gan_thu_vien_canh(XC.THU_VIEN)
    objs_canh = [o for o in bpy.data.objects if o not in objs_than]
    goc = bpy.data.objects.new('Goc_BoiCanh', None)
    sc.collection.objects.link(goc)
    for o in objs_canh:
        if o.parent is None:
            o.parent = goc
    bpy.context.view_layer.update()
    if WEB:
        return XC.xuat_web(ra, args, empties, R, objs_than, objs_canh, goc, canh_tv, so_anh_web)

    XC.anh_sang(sc, 16 if tho else 24 if nhanh else 64)
    k = .5 if (nhanh or tho) else 1
    mai, vo = bpy.data.objects['May_MaiTruoc'], bpy.data.objects['May_VoTruoc']
    mx, mz = TD.AT['may']
    tx, tz = mx + TD.TO_X[0], mz + TD.TO_Z
    vao_bai = kt.may_quay('VaoBai', (5., 6., -4.), 24, -10, 225)
    xien = kt.may_quay('Xien', (0, 6., -4), 15, -36, 110)
    can_may = kt.may_quay('CanMay', (tx, -1., tz), 17, 6, 40, ong_kinh_doc=30)
    tu_tren = kt.may_quay('TuTren', (1, 0, -6), 89.9, 0, 300, truc_giao=96)
    so = {'video': SO_VIDEO}
    mai.hide_render = True  # trạng thái vào bài: web ẩn nửa mái trước của gian máy
    kt_ = bpy.data.objects['May_KhoiTruoc']
    kt.chup(vao_bai, ra / 'ct_vao_bai.png', int(1616 * k), int(1418 * k))
    so['e14_vao_bai'] = XC.do_e14(vao_bai, empties)
    kt.chup(xien, ra / 'ct_xien.png', int(1920 * k), int(1080 * k))
    if tho:
        kt.chup(tu_tren, ra / 'ct_tu_tren.png', 1400, 900)
    vo.hide_render = kt_.hide_render = True  # trạng thái soi: tổ máy 1 đã mở mặt cắt
    kt.chup(can_may, ra / 'ct_can_may.png', int(1616 * k), int(1418 * k))
    so['may_trong_khung_can'] = XC.do_e14(can_may, empties, {'may'})
    vo.hide_render = mai.hide_render = kt_.hide_render = False
    so['tam_giac'] = {'than': XC.tam_giac(objs_than), 'canh': XC.tam_giac(objs_canh), 'theo_mon': {t: XC.tam_giac([c for c in e.children]) for t, e in empties.items()}}
    so['tai_san_kho_da_dung'] = XC.DA_DUNG
    so['phan_co_ten'] = TD.TEN_BAT_BUOC
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(ra / ('thuy_dien_tho.blend' if tho else 'thuy_dien.blend')), compress=True)
    (ra / 'so_do_chi_tiet.json').write_text(json.dumps(so, ensure_ascii=False, indent=1), encoding='utf-8')
    print('CHI TIẾT XONG', json.dumps({k_: so[k_] for k_ in ('e14_vao_bai', 'may_trong_khung_can', 'tam_giac')}, ensure_ascii=False)[:900])


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--') + 1:])
