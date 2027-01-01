"""BẢN KHAI của bài tiêu hoá 11-20 cho các công cụ Vật mẫu (tools/vat_mau_*.py --bai=tieu_hoa_chung). Hàm dựng hình ở vat_mau_dung.py.
Hai vật có nhịp (T.NHIP): da_day co thành sóng, than_lo có roi đập. Ba vật còn lại đứng yên, chỉ có hạt chảy."""
import math
import sys

import vat_mau_dung as D
from vat_mau_dung import *  # noqa: F401,F403

KHO = D.SSD / '_tk_runs/20261231_bai_11_20_tieu_hoa'; KHO_GAN = D.SSD / '_tk_runs/20261231_0946_lam_dep_11_26/vat_mau/gan_tuy/gan_tuy.blend'  # gan, túi mật, tuỵ dùng lại từ bài thận
THU_MUC_APP, TEN_SAO_LUU, VAT = 's11_tieu_hoa', 'tieu_hoa_11-20', ['he_tieu_hoa', 'da_day', 'long_ruot', 'thuy_tuc', 'than_lo']
BAI_WEB = 'src/lessons/s11_tieu_hoa'; TEP_MAT_NA = BAI_WEB + '/mat_na.js'; CO_VAN = list(VAT); NHIP = ['da_day', 'than_lo']; MO_NAP = None
AN = {'thuy_tuc': ['moi']}  # mảnh chỉ hiện ở vài màn: ảnh 2D phủ riêng
TI_LE = {'he_tieu_hoa': 2.6}; MAT_CAT = {'long_ruot': 0.0, 'thuy_tuc': 0.0}; AO_RIENG = {'thuy_tuc': ['moi']}
UV_TRONG_SO = {'he_tieu_hoa': {'rang': 3.2, 'mieng': 2.4, 'nuoc_bot': 1.8, 'tuy_tang': 1.5, 'tui_mat': 1.3, 'dau': .8, 'gan': .8, 'ruot_gia': .85, 'ruot_non': .85}}
PX_APP = {'he_tieu_hoa': (1792, 1024), 'da_day': (1408, 768), 'long_ruot': (1280, 768), 'thuy_tuc': (1024, 640), 'than_lo': (1024, 640)}  # cạnh ảnh vân màu, vân nổi khi đóng gói
TM = D.KHO_GOC / 'vat_mau/tuy_mieng'; VAN_GOC = {'da_day': {i: ('goc_mau.png', 'goc_noi.png', .92, .88, .49) for i in ('thuc_quan', 'vo_ngoai', 'lop_co', 'long_da_day', 'mon_vi', 'ta_trang')},
           'he_tieu_hoa': {**{i: ('../da_day/goc_mau.png', '../da_day/goc_noi.png', .86, .80, .485) for i in ('da_day',)}, **{i: ('gia_mau.png', 'gia_noi.png', .82, .86, .49) for i in ('ruot_gia', 'truc_trang')}, 'ruot_non': ('non_mau.png', 'non_noi.png', .90, .72, .485), **{i: (str(TM / (i + '_mau.png')), str(TM / (i + '_noi.png')), v, b) for i, v, b in (('mieng', 1.15, .95), ('rang', 1.10, .75))}, 'tuy_tang': (str(TM / 'tuy_mau.png'), None, .95, 1.1)}}  # mảnh giữ vân của mẫu
DO, XANH = (.74, .13, .12), (.17, .28, .62)
MANH = {  # id: (tên hiện, loại mô, màu nền hiển thị)
    'dau': ('Đầu và cổ', 'da', (.62, .46, .40)), 'mieng': ('Miệng', 'luoi', (.78, .36, .36)), 'rang': ('Răng', 'men', (.93, .90, .82)), 'nuoc_bot': ('Tuyến nước bọt', 'tuyen', (.88, .66, .42)), 'thuc_quan': ('Thực quản', 'goc', (.82, .48, .42)),
    'gan': ('Gan', 'gan', (.50, .17, .13)), 'tui_mat': ('Túi mật', 'mat', (.36, .50, .24)), 'da_day': ('Dạ dày', 'goc', (.88, .56, .46)), 'tuy_tang': ('Tuỵ', 'tuyen', (.80, .52, .33)),
    'ruot_non': ('Ruột non', 'goc', (.90, .60, .46)), 'ruot_gia': ('Ruột già', 'goc', (.66, .42, .36)), 'truc_trang': ('Trực tràng', 'goc', (.60, .36, .30)),
    'vo_ngoai': ('Vỏ ngoài dạ dày', 'goc', (.88, .56, .46)), 'lop_co': ('Lớp cơ', 'goc', (.72, .24, .28)), 'long_da_day': ('Lòng dạ dày', 'goc', (.52, .14, .17)), 'mon_vi': ('Môn vị', 'goc', (.70, .24, .26)), 'ta_trang': ('Đoạn đầu ruột non', 'goc', (.70, .26, .28)),
    'long_ruot': ('Lông ruột', 'nhung', (.80, .42, .38)), 'te_bao': ('Tế bào niêm mạc ruột', 'bieu_mo', (.84, .56, .46)), 'vi_nhung_mao': ('Vi nhung mao', 'long_mao', (.92, .74, .56)), 'mao_mach': ('Mạch máu nhỏ', 'mao_do', DO), 'tinh_mach': ('Tĩnh mạch về gan', 'mao_do', XANH), 'bach_huyet': ('Mạch bạch huyết', 'bach', (.84, .78, .46)), 'thanh_ruot': ('Thành ruột', 'co_tron', (.64, .30, .28)),
    'lop_ngoai': ('Lớp tế bào ngoài', 'bi_ngoai', (.58, .52, .28)), 'lop_trong': ('Tế bào thành túi', 'bi_trong', (.74, .46, .26)), 'tua': ('Tua miệng', 'bi_ngoai', (.62, .56, .30)), 'mieng_tt': ('Miệng', 'bi_mieng', (.80, .60, .34)), 'moi': ('Con mồi', 'mo_moi', (.62, .62, .56)),
    'co_ao': ('Tế bào cổ áo', 'te_co', (.78, .54, .34)), 'roi': ('Roi', 'roi', (.94, .84, .66)), 'amip': ('Tế bào amip', 'te_amip', (.50, .40, .66)), 'bi_mo': ('Lớp tế bào ngoài', 'te_bi', (.70, .46, .34)), 'chat_nen': ('Lớp giữa', 'keo', (.66, .50, .40)),
}
MO_SO = {  # nhám, mức tô màu chức năng, độ sáng chuẩn. PHẢI trùng MO_SO của khai_san.js (tools/vat_mau_khai.py --bai=tieu_hoa_chung)
    'da': (.55, 0, .16), 'thuc': (.34, 0, .24), 'luoi': (.36, 0, .24), 'men': (.22, 0, .60), 'tuyen': (.40, 0, .32), 'goc': (.32, 0, .24), 'goc_rang': (.22, 0, .55), 'goc_mieng': (.38, 0, .20), 'gan': (.27, 0, .06), 'mat': (.24, 0, .10), 'nhung': (.40, 0, .26), 'bieu_mo': (.36, 0, .32), 'long_mao': (.42, 0, .50), 'mao_do': (.32, .85, .18), 'bach': (.32, .85, .31), 'co_tron': (.36, 0, .30),
    'bi_ngoai': (.36, 0, .24), 'bi_trong': (.36, 0, .24), 'bi_mieng': (.34, 0, .34), 'mo_moi': (.30, 0, .34), 'te_co': (.36, 0, .28), 'roi': (.34, 0, .60), 'te_amip': (.32, 0, .16), 'te_bi': (.38, 0, .24), 'keo': (.30, 0, .24)}
MO = {  # loại mô → (kiểu ở vat_mau_chat_lieu.py, màu chính, màu phụ, vệt sáng, nhám, nổi[, tỉ lệ ô])
    'thuc': ('co_tron', '#b3685c', '#85403c', '#dba493', .34, .28), 'men': ('tron', '#efe8d6', '#d8cba6', '#ffffff', .22, .03), 'da': ('bao', '#6f4c42', '#5a3a33', '#8a6355', .55, .10), 'luoi': ('hat_min', '#b4605a', '#8f4040', '#d08a80', .36, .24), 'tuyen': ('thuy', '#d49a72', '#a9634b', '#efcfa0', .40, .34),
    'goc': ('goc', '#ffffff', '#8c3438', '#7a1f28', .32, .30), 'goc_rang': ('goc', '#ffffff', '#d9c9a2', '#cdb98c', .22, .10), 'goc_mieng': ('goc', '#ffffff', '#8c3438', '#7a1f28', .38, .07), 'gan': ('gan', '#50291e', '#361911', '#724732', .27, .12), 'mat': ('bao', '#5a6428', '#3a441a', '#7f8a45', .24, .10),
    'nhung': ('te_bao', '#b5645a', '#7d3338', '#e0a394', .40, .30, 44), 'bieu_mo': ('te_bao', '#c98b6e', '#8f5040', '#efc7a6', .36, .34, 30), 'long_mao': ('hat_min', '#e6c092', '#c2925f', '#f7e6c8', .42, .34),
    'mao_do': ('noi_mo', '#d6a093', '#a86558', '#ecc9bd', .32, .24), 'bach': ('noi_mo', '#d9d0a8', '#b3a56c', '#f0ead0', .32, .20), 'co_tron': ('co_tron', '#a3564c', '#74322f', '#d39a88', .36, .34),
    'bi_ngoai': ('te_bao', '#8f8440', '#5d5526', '#c6ba74', .36, .34, 30), 'bi_trong': ('te_bao', '#a8683a', '#6f3d20', '#dca068', .36, .36, 26), 'bi_mieng': ('te_bao', '#c29148', '#8a5f2a', '#ecc684', .34, .30, 34), 'mo_moi': ('bao', '#8f9384', '#666b5e', '#c4c7b4', .30, .14),
    'te_co': ('te_bao', '#b67a4c', '#7f4d2e', '#e6b684', .36, .20, 12), 'roi': ('tron', '#ecd6a8', '#d0b27c', '#fff2d6', .34, .06), 'te_amip': ('noi_mo', '#6f5894', '#47356a', '#a48cc8', .32, .30), 'te_bi': ('te_bao', '#a5684c', '#6d3e2e', '#d79c7c', .38, .30, 12), 'keo': ('noi_mo', '#a07a64', '#7a5748', '#c9a68e', .30, .16),
}
D.dat(sys.modules[__name__])


def loai_mo(vat, id_): return 'thuc' if (vat, id_) == ('he_tieu_hoa', 'thuc_quan') else 'goc_rang' if id_ == 'rang' else 'goc_mieng' if id_ == 'mieng' else 'goc' if id_ == 'tuy_tang' else MANH[id_][1]  # thực quản của hệ là ống tự dựng, không có vân mẫu


TRONG = {'he_tieu_hoa': ['thuc_quan', 'da_day', 'ruot_non', 'ruot_gia', 'truc_trang'], 'da_day': ['vo_ngoai', 'lop_co'], 'long_ruot': ['mao_mach', 'tinh_mach', 'bach_huyet'], 'thuy_tuc': [], 'than_lo': ['co_ao']}


def trong_khi_chay(vat, id_): return id_ in TRONG[vat]  # trùng K.trongKhiChay


# ---------- nhịp: một chu kì CHU_KI (đơn vị đồng hồ của khuôn), 12 mốc đều nhau; trùng chu_ki.js của web ----------
CHU_KI = 1.2; MOC = [round(CHU_KI * i / 12, 4) for i in range(12)]; SO_SONG = 5


def hinh_the(t): return {'f': (t % CHU_KI) / CHU_KI}


def the_manh(vat, id_, h):
    f = h['f'] if h else None
    if vat == 'da_day':  # sóng co chạy từ thân dạ dày về môn vị: năm hình đích nối nhau, luôn có hai sóng cách nhau nửa đường
        ra = {}
        for i in range(SO_SONG):
            c = i / SO_SONG; d = 0 if f is None else max(0, 1 - abs(((f - c + .5) % 1) - .5) * SO_SONG); ra['song%d' % i] = d
        return ra
    if vat == 'than_lo' and id_ == 'roi': return {'roi_a': 0 if f is None else math.cos(2 * math.pi * 2 * f), 'roi_b': 0 if f is None else math.sin(2 * math.pi * 2 * f)}
    return {}


def ghi_duong(ra, D_):
    """đường tâm và mốc của vật tự dựng, đổi sang toạ độ web [ngang, cao, ra trước]: hạt chảy đúng chỗ hình đang có"""
    import json
    b = json.loads((ra / 'vat_mau.json').read_text())['bien']; f = lambda p: [round((p[0] - b['c'][0]) * b['k'], 4), round((p[2] - b['c'][2]) * b['k'], 4), round(-(p[1] - b['c'][1]) * b['k'], 4)]; (ra / 'duong.json').write_text(json.dumps({k: [f([float(q) for q in p]) for p in v] for k, v in D_.items()})); print('KQ đường đã ghi', list(D_))
