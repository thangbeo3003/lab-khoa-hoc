"""BẢN KHAI của bài hô hấp 11-21 cho các công cụ Vật mẫu (tools/vat_mau_*.py --bai=ho_hap_chung). Hàm dựng hình ở vat_mau_dung.py.
Hai vật có nhịp thở (T.NHIP): he_ho_hap (phổi, lồng ngực, cơ hoành), chim (túi khí). Cá có nắp mang úp mở (MO_NAP). Các vật còn lại đứng yên, chỉ có hạt chảy."""
import math
import sys

import vat_mau_dung as D
from vat_mau_dung import *  # noqa: F401,F403

KHO = D.SSD / '_tk_runs/20261231_bai_11_21_ho_hap'
THU_MUC_APP, TEN_SAO_LUU, VAT = 's11_ho_hap', 'ho_hap_11-21', ['he_ho_hap', 'phe_nang', 'ca', 'phien_mang', 'chau_chau', 'ong_khi', 'giun_dat', 'chim']
BAI_WEB = 'src/lessons/s11_ho_hap'; TEP_MAT_NA = BAI_WEB + '/mat_na.js'; CO_VAN = list(VAT); NHIP = ['he_ho_hap', 'chim']; MO_NAP = {'vat': 'ca', 'manh': 'nap_mang', 'goc': 70, 'truc': 'z'}
AN = {'ca': ['nap_mang'], 'chau_chau': ['ong_than']}; AO_RIENG = {'ca': ['nap_mang'], 'chau_chau': ['ong_than']}
TI_LE = {'he_ho_hap': 2.2, 'chim': 2.2, 'ca': 2.0}; MAT_CAT = {'phe_nang': 0.0, 'ong_khi': 0.0, 'giun_dat': 0.0}
UV_TRONG_SO = {'he_ho_hap': {'phe_quan': 1.5, 'suon': .6, 'co_hoanh': .7}, 'ca': {'nap_mang': 1.6, 'soi_mang': 1.5, 'cung_mang': 1.4}, 'chau_chau': {'lo_tho': 1.6}, 'chim': {'phoi_chim': 2.2}}
PX_APP = {'he_ho_hap': (1280, 640), 'phe_nang': (1024, 512), 'ca': (1280, 512), 'phien_mang': (960, 448), 'chau_chau': (1152, 448), 'ong_khi': (960, 448), 'giun_dat': (960, 448), 'chim': (1216, 512)}; LUOI_NEN = '8192,16384,8,12'
VAN_GOC = {'he_ho_hap': {**{i: ('kq_mau.png', None, .92, .95) for i in ('khi_quan', 'thanh_quan', 'hong')}, **{i: ('phoi_mau.png', None, .95, .92) for i in ('phoi_phai', 'phoi_trai')}},
           'ca': {i: ('ca_mau.png', None, 1.0, 1.0) for i in ('than_ca', 'nap_mang')}, 'chau_chau': {i: ('cc_mau.png', None, 1.0, 1.05) for i in ('dau_cc', 'than_cc', 'canh')},
           'chim': {'than_chim': ('chim_mau.png', None, 1.05, 1.0), 'noi_tang': ('noi_tang_mau.png', None, .80, .85)}}
DO, XANH, TIM = (.74, .13, .12), (.17, .28, .62), (.48, .20, .42)
MANH = {  # id: (tên hiện, loại mô, màu nền hiển thị)
    'khi_quan': ('Khí quản', 'goc', (.86, .62, .54)), 'hong': ('Họng', 'goc', (.80, .56, .50)), 'thanh_quan': ('Thanh quản', 'goc', (.70, .58, .52)), 'phe_quan': ('Phế quản', 'sun', (.86, .60, .50)), 'phoi_phai': ('Phổi phải', 'goc', (.78, .42, .42)), 'phoi_trai': ('Phổi trái', 'goc', (.78, .42, .42)), 'mo_phoi': ('Phổi trái, mặt cắt', 'xop', (.62, .24, .24)), 'pn_nho': ('Phế nang', 'nang', (.92, .60, .54)), 'co_hoanh': ('Cơ hoành', 'co', (.66, .26, .24)), 'suon': ('Xương sườn', 'xuong', (.80, .74, .60)),
    'tieu_pq': ('Phế quản nhỏ', 'co_tron', (.72, .36, .32)), 'thanh_pn': ('Thành phế nang', 'bieu_mo', (.86, .58, .50)), 'pn_ben': ('Phế nang bên cạnh', 'bieu_mo2', (.80, .50, .44)), 'mm_den': ('Mao mạch, máu tới phổi', 'mao', XANH), 'mm_giua': ('Mao mạch quanh phế nang', 'mao', TIM), 'mm_di': ('Mao mạch, máu rời phổi', 'mao', DO),
    'than_ca': ('Thân cá', 'goc', (.60, .56, .36)), 'nap_mang': ('Nắp mang', 'goc', (.66, .60, .40)), 'khoang_mang': ('Khoang mang', 'khoang', (.42, .14, .15)), 'cung_mang': ('Cung mang', 'sun_mang', (.88, .74, .62)), 'soi_mang': ('Sợi mang', 'mang', (.72, .10, .12)), 'thit_ca': ('Thịt cá, mặt cắt', 'thit', (.80, .52, .46)),
    'phien': ('Phiến mang', 'phien', (.86, .48, .44)), 'mp_vao': ('Mao mạch, đầu máu vào', 'mao', XANH), 'mp_giua': ('Mao mạch trong phiến', 'mao', TIM), 'mp_ra': ('Mao mạch, đầu máu ra', 'mao', DO), 'truc_mang': ('Sợi mang', 'sun_mang', (.88, .70, .58)), 'mach_den': ('Mạch tới mang', 'mao', XANH), 'mach_di': ('Mạch rời mang', 'mao', DO),
    'dau_cc': ('Đầu', 'goc', (.70, .46, .20)), 'than_cc': ('Thân và chân', 'goc', (.58, .36, .18)), 'canh': ('Cánh', 'goc', (.40, .26, .18)), 'lo_tho': ('Lỗ thở', 'lo', (.16, .08, .05)), 'ong_than': ('Hệ ống khí', 'khi_ong', (.86, .84, .74)),
    'vo_cung': ('Vỏ cơ thể', 'kitin', (.56, .34, .16)), 'van': ('Van lỗ thở', 'kitin2', (.70, .46, .22)), 'ong_lon': ('Ống khí lớn', 'khi_ong', (.86, .84, .74)), 'ong_nho': ('Ống khí nhỏ', 'khi_ong', (.84, .82, .72)), 'ong_tan': ('Ống khí tận', 'tan', (.76, .86, .86)), 'te_bao': ('Tế bào cơ', 'te_co', (.76, .34, .32)),
    'da_giun': ('Da giun', 'da_giun', (.70, .40, .36)), 'co_giun': ('Lớp cơ', 'co_tron', (.66, .30, .28)), 'ruot': ('Ống tiêu hoá', 'ruot', (.66, .54, .38)), 'mach_lung': ('Mạch lưng', 'mao', DO), 'mach_bung': ('Mạch bụng', 'mao', XANH), 'tim_ben': ('Các tim bên', 'mao', (.60, .14, .20)), 'mao_da': ('Mao mạch da', 'mao', TIM),
    'than_chim': ('Thân chim', 'goc', (.42, .44, .48)), 'noi_tang': ('Nội tạng', 'goc', (.52, .30, .28)), 'kq_chim': ('Khí quản', 'sun', (.88, .70, .62)), 'phoi_chim': ('Phổi', 'xop', (.86, .34, .36)), 'tui_truoc': ('Túi khí trước', 'tui', (.70, .84, .92)), 'tui_sau': ('Túi khí sau', 'tui', (.62, .80, .90)),
}
MO_SO = {  # nhám, mức tô màu chức năng, độ sáng chuẩn. PHẢI trùng MO_SO của khai_san.js
    'goc': (.36, 0, .22), 'sun': (.34, 0, .34), 'xop': (.42, 0, .16), 'nang': (.32, 0, .34), 'co': (.36, 0, .18), 'xuong': (.46, 0, .40), 'co_tron': (.36, 0, .22), 'bieu_mo': (.34, 0, .34), 'bieu_mo2': (.36, 0, .28), 'mao': (.32, .85, .20), 'khoang': (.40, 0, .08), 'sun_mang': (.34, 0, .46), 'mang': (.30, 0, .10), 'thit': (.40, 0, .28), 'phien': (.32, 0, .28),
    'lo': (.40, 0, .03), 'kitin': (.34, 0, .12), 'kitin2': (.30, 0, .24), 'khi_ong': (.26, 0, .50), 'tan': (.24, 0, .50), 'te_co': (.36, 0, .16), 'da_giun': (.30, 0, .20), 'ruot': (.38, 0, .22), 'tui': (.22, 0, .50)}
MO = {  # loại mô → (kiểu ở vat_mau_chat_lieu.py, màu chính, màu phụ, vệt sáng, nhám, nổi[, tỉ lệ ô[, đậm mép ô]])
    'goc': ('goc', '#ffffff', '#7c3a34', '#6d2a26', .36, .22), 'sun': ('noi_mo', '#d29c86', '#a9685a', '#f0cdb8', .34, .18), 'xop': ('te_bao', '#94423f', '#5c2224', '#c67a70', .42, .34, 58, .8), 'nang': ('te_bao', '#d99a88', '#a35a50', '#f4cbb8', .32, .20, 60), 'co': ('co_tron', '#9c4640', '#662523', '#c98078', .36, .32), 'xuong': ('bao', '#d2c4a0', '#a99770', '#efe6cc', .46, .12), 'co_tron': ('co_tron', '#a3564c', '#74322f', '#d39a88', .36, .34),
    'bieu_mo': ('te_bao', '#d49a86', '#9c574c', '#f2ccb6', .34, .26, 26), 'bieu_mo2': ('te_bao', '#c0806f', '#87483f', '#e4b3a0', .36, .28, 26), 'mao': ('noi_mo', '#d6a093', '#a86558', '#ecc9bd', .32, .24), 'khoang': ('noi_mo', '#5c2020', '#351012', '#874040', .40, .20), 'sun_mang': ('noi_mo', '#e0c0a4', '#b98a70', '#f6e2cc', .34, .16), 'mang': ('tron', '#a51f22', '#74090f', '#d2504a', .30, .16), 'thit': ('co_tron', '#cf8f7c', '#a5604f', '#ecc2b0', .40, .26), 'phien': ('te_bao', '#cf8878', '#985048', '#efbdac', .32, .22, 22),
    'lo': ('tron', '#2a170e', '#180b06', '#5a3820', .40, .06), 'kitin': ('bao', '#7c4f28', '#532f15', '#b07a44', .34, .16), 'kitin2': ('bao', '#a5713a', '#754a20', '#d6a564', .30, .12), 'khi_ong': ('noi_mo', '#dcd6bc', '#b3a988', '#f7f3e2', .26, .10), 'tan': ('tron', '#c5dede', '#94b9bb', '#eefafa', .24, .04), 'te_co': ('co_tron', '#a2443e', '#6c2422', '#cf7d72', .36, .30),
    'da_giun': ('te_bao', '#a8604e', '#74382e', '#cf9280', .30, .14, 40, .4), 'ruot': ('co_tron', '#a08058', '#70552f', '#c8ab80', .38, .28), 'tui': ('noi_mo', '#c2dbe6', '#94b6c6', '#eaf6fb', .22, .08),
}
D.dat(sys.modules[__name__])


def loai_mo(vat, id_): return MANH[id_][1]


TRONG = {'he_ho_hap': ['khi_quan', 'thanh_quan', 'hong', 'phe_quan'], 'phe_nang': ['mm_den', 'mm_giua', 'mm_di', 'tieu_pq'], 'ca': [], 'phien_mang': ['mp_vao', 'mp_giua', 'mp_ra'], 'chau_chau': ['than_cc', 'canh'], 'ong_khi': ['ong_tan'], 'giun_dat': ['mach_lung', 'mach_bung', 'tim_ben', 'mao_da'], 'chim': ['kq_chim', 'tui_truoc', 'tui_sau', 'phoi_chim']}


def trong_khi_chay(vat, id_): return id_ in TRONG[vat]  # trùng K.trongKhiChay


# ---------- nhịp thở: 0 → nửa chu kì hít vào (phồng dần), nửa sau thở ra; trùng chu_ki.js của web ----------
CHU_KI = 1.2; MOC = [round(CHU_KI * i / 12, 4) for i in range(12)]


def hinh_the(t): f = (t % CHU_KI) / CHU_KI; return {'f': f, 'phong': (1 - math.cos(2 * math.pi * f)) / 2}


def the_manh(vat, id_, h): return {'hit': h['phong'] if h else 0} if vat == 'he_ho_hap' or (vat == 'chim' and id_.startswith('tui')) else {}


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
