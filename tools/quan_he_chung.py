"""BẢN KHAI của bài 11-50 (mối quan hệ giữa các quá trình sinh lí) cho các công cụ Vật mẫu (tools/vat_mau_*.py --bai=quan_he_chung). Hàm dựng hình ở vat_mau_dung.py.
co_the có nhịp (T.NHIP): phổi nở theo hơi thở, tim đập bốn lần mỗi hơi. la_cat: khí khổng mở và khép là hai mảnh thay nhau (T.AN). cay đứng yên, chỉ có hạt chảy."""
import math
import sys

import vat_mau_dung as D
from vat_mau_dung import *  # noqa: F401,F403

KHO = D.SSD / '_tk_runs/20261231_bai_11_50_quan_he'
THU_MUC_APP, TEN_SAO_LUU, VAT = 's11_quan_he', 'quan_he_11-50', ['co_the', 'cay', 'la_cat']
BAI_WEB = 'src/lessons/s11_quan_he'; TEP_MAT_NA = BAI_WEB + '/mat_na.js'; CO_VAN = list(VAT); NHIP = ['co_the']; MO_NAP = None
AN = {'la_cat': ['kk_mo', 'kk_khep']}; AO_RIENG = {'la_cat': ['kk_mo', 'kk_khep']}
TI_LE = {'co_the': 3.0, 'cay': 1.6}; MAT_CAT = {}
UV_TRONG_SO = {'co_the': {'tim': 2.2, 'da': .75, 'phoi': 1.3, 'gan': 1.2, 'da_day': 1.6, 'ruot_non': 1.2, 'than': 1.6, 'co_dui': .9}, 'cay': {'dat': .55, 'than_cay': 1.4, 're': 1.3}, 'la_cat': {'luc_lap': 1.0}}
PX_APP = {'co_the': (1792, 896), 'cay': (1280, 640), 'la_cat': (1280, 640)}; LUOI_NEN = '8192,16384,8,12'
TH = str(D.SSD / '_tk_runs/20261231_bai_11_20_tieu_hoa/vat_mau')
VAN_GOC = {'co_the': {'da': ('da_mau.png', None, .62, .88), 'khi_quan': ('kq_mau.png', None, .92, .95), 'phoi': ('phoi_mau.png', None, .95, .92), 'tim': ('tim_mau.png', None, 1.0, 1.45), 'da_day': (TH + '/da_day/goc_mau.png', TH + '/da_day/goc_noi.png', .86, .80, .485), 'ruot_non': (TH + '/he_tieu_hoa/non_mau.png', TH + '/he_tieu_hoa/non_noi.png', .90, .72, .485), 'ruot_gia': (TH + '/he_tieu_hoa/gia_mau.png', TH + '/he_tieu_hoa/gia_noi.png', .82, .86, .49)},
           'cay': {'la': ('la_mau.png', None, 1.0, 1.35)}}
DO, XANH = (.74, .13, .12), (.17, .28, .62)
MANH = {  # id: (tên hiện, loại mô, màu nền hiển thị)
    'da': ('Thân người', 'goc', (.62, .42, .34)), 'khi_quan': ('Khí quản', 'goc', (.86, .62, .54)), 'phoi': ('Phổi', 'goc', (.80, .44, .44)), 'tim': ('Tim', 'goc', (.62, .16, .15)), 'gan': ('Gan', 'gan', (.50, .17, .13)), 'da_day': ('Dạ dày', 'goc', (.88, .56, .46)), 'ruot_non': ('Ruột non', 'goc', (.90, .60, .46)), 'ruot_gia': ('Ruột già', 'goc', (.66, .42, .36)),
    'than': ('Thận', 'vo_than', (.60, .20, .17)), 'mau_giau': ('Mạch máu giàu O₂', 'mao', DO), 'mau_ngheo': ('Mạch máu nghèo O₂', 'mao', XANH), 'co_dui': ('Cơ đùi', 'co', (.66, .24, .22)),
    'la': ('Lá', 'goc_la', (.24, .46, .16)), 'than_cay': ('Thân cây, cắt mở', 'than_cay', (.62, .70, .42)), 'mach_go': ('Mạch gỗ', 'go', (.42, .62, .82)), 'mach_ray': ('Mạch rây', 'ray', (.92, .62, .24)), 're': ('Rễ', 're', (.88, .80, .62)), 'dat': ('Đất', 'dat', (.34, .23, .15)),
    'bieu_bi': ('Biểu bì', 'bieu_bi', (.82, .88, .66)), 'mo_giau': ('Tế bào mô giậu', 'giau', (.50, .70, .28)), 'luc_lap': ('Lục lạp', 'luc_lap', (.13, .42, .10)), 'mo_xop': ('Tế bào mô xốp', 'mo_xop', (.60, .76, .38)), 'go_la': ('Mạch gỗ', 'go', (.42, .62, .82)), 'ray_la': ('Mạch rây', 'ray', (.92, .62, .24)), 'kk_mo': ('Khí khổng', 'hat_dau', (.34, .62, .22)), 'kk_khep': ('Khí khổng', 'hat_dau', (.34, .62, .22)),
}
MO_SO = {  # nhám, mức tô màu chức năng, độ sáng chuẩn. PHẢI trùng MO_SO của khai_san.js
    'goc': (.36, 0, .22), 'gan': (.27, 0, .06), 'vo_than': (.38, 0, .16), 'mao': (.32, .85, .20), 'co': (.46, 0, .16),
    'goc_la': (.42, 0, .12), 'than_cay': (.44, 0, .42), 'go': (.34, 0, .36), 'ray': (.34, 0, .42), 're': (.46, 0, .50), 'dat': (.80, 0, .05),
    'bieu_bi': (.30, 0, .60), 'giau': (.32, 0, .34), 'luc_lap': (.34, 0, .08), 'mo_xop': (.32, 0, .44), 'hat_dau': (.32, 0, .22),
}
UOT = {'co': .3, 'bieu_bi': .3, 'dat': 0, 'goc_la': .22, 're': .15, 'than_cay': .35}  # lớp bóng ướt, mặc định .6; mặt khô thì hạ. PHẢI trùng uot trong MO_SO của khai_san.js
MO = {  # loại mô → (kiểu ở vat_mau_chat_lieu.py, màu chính, màu phụ, vệt sáng, nhám, nổi[, tỉ lệ ô[, đậm mép ô]])
    'goc': ('goc', '#ffffff', '#7c3a34', '#6d2a26', .36, .22), 'gan': ('gan', '#5e3022', '#3c1c13', '#804f38', .27, .12), 'vo_than': ('vo_than', '#7a2a24', '#4c1512', '#a4544a', .38, .14), 'mao': ('noi_mo', '#d6a093', '#a86558', '#ecc9bd', .32, .24), 'co': ('co_tron', '#9c3a34', '#651f1d', '#b4665c', .46, .28),
    'goc_la': ('goc', '#ffffff', '#2c4a16', '#3c5c1e', .42, .14), 'than_cay': ('te_bao', '#a8b878', '#74864a', '#d4deaa', .44, .18, 34, .5), 'go': ('noi_mo', '#8fb4cc', '#5c86a4', '#cfe3ee', .34, .05), 'ray': ('noi_mo', '#dca45a', '#a87030', '#f3d29c', .34, .05), 're': ('noi_mo', '#d8c69e', '#a08a5c', '#f4ead0', .46, .20), 'dat': ('hat_min', '#4a3726', '#2a1c12', '#7c6248', .85, .45),
    'bieu_bi': ('tron', '#d2dcae', '#a4b47c', '#f0f6da', .30, .06), 'giau': ('tron', '#8fb04c', '#668430', '#bcd67e', .32, .08), 'luc_lap': ('tron', '#2f6a1c', '#1b440f', '#5c9a3c', .34, .10), 'mo_xop': ('tron', '#a6c06a', '#7a9444', '#cfe09c', .32, .08), 'hat_dau': ('tron', '#6c9a3c', '#476c22', '#a4c86c', .32, .08),
}
D.dat(sys.modules[__name__])


def loai_mo(vat, id_): return MANH[id_][1]


TRONG = {'co_the': ['khi_quan', 'da_day', 'ruot_non', 'ruot_gia', 'mau_giau', 'mau_ngheo'], 'cay': ['mach_go', 'mach_ray'], 'la_cat': []}


def trong_khi_chay(vat, id_): return id_ in TRONG[vat]  # trùng K.trongKhiChay


# ---------- một chu kì = một hơi thở, tim đập bốn lần; trùng chu_ki.js của web ----------
CHU_KI = 1.2; NHIP_TIM = 4; MOC = [round(CHU_KI * i / 12, 4) for i in range(12)]


def hinh_the(t): f = (t % CHU_KI) / CHU_KI; return {'f': f, 'phong': (1 - math.cos(2 * math.pi * f)) / 2, 'dap': (1 - math.cos(2 * math.pi * NHIP_TIM * f)) / 2}


def the_manh(vat, id_, h): return {'hit': h['phong'] if h else 0} if id_ == 'phoi' else {'dap': h['dap'] if h else 0} if id_ == 'tim' else {}


def ghi_duong(ra, D_):
    """đường tâm và mốc của vật tự dựng, đổi sang toạ độ web [ngang, cao, ra trước]: hạt chảy đúng chỗ hình đang có"""
    import json
    b = json.loads((ra / 'vat_mau.json').read_text())['bien']; f = lambda p: [round((p[0] - b['c'][0]) * b['k'], 4), round((p[2] - b['c'][2]) * b['k'], 4), round(-(p[1] - b['c'][1]) * b['k'], 4)]; (ra / 'duong.json').write_text(json.dumps({k: [f([float(q) for q in p]) for p in v] for k, v in D_.items()})); print('KQ đường đã ghi', list(D_))


def luu_van(vat, o, ten):
    """lưu ảnh vân màu của mẫu tải về để nướng lại sang tấm chung"""
    ra = KHO / 'vat_mau' / vat; ra.mkdir(parents=True, exist_ok=True)
    A = [n for m in o.data.materials if m and m.node_tree for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image]; n = next((x for x in A if x.outputs[0].links and x.outputs[0].links[0].to_socket.name in ('Base Color', 'Emission Color')), A[0])
    n.image.filepath_raw = str(ra / (ten + '.png')); n.image.file_format = 'PNG'; n.image.save()
    while len(o.data.uv_layers) > 1: o.data.uv_layers.remove(o.data.uv_layers[-1])


def dat_vl(o, id_): o.name = o.data.name = id_; o.data.materials.clear(); o.data.materials.append(vat_lieu(id_)); return o


def cat(o, giu):
    """giữ các mặt có tâm thoả giu(x, y, z)"""
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not giu(*f.calc_center_median())], context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(o.data); bm.free(); return o


def xen(o, *mp):
    """rạch lưới theo các mặt phẳng (điểm, pháp tuyến) trước khi cắt: mép cắt thẳng, không răng cưa"""
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data)
    for co, no in mp: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=co, plane_no=no)
    bm.to_mesh(o.data); bm.free(); return o


def ban_sao(o):
    import bpy
    x = o.copy(); x.data = o.data.copy(); bpy.context.scene.collection.objects.link(x); return x


def ke(t, x): lo, hi = hop([x]); print('KQ', t, len(x.data.polygons), [round(v, 3) for v in lo], [round(v, 3) for v in hi])
