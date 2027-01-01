"""BẢN KHAI của bài 11-05 (cảm ứng ở động vật) cho các công cụ Vật mẫu (tools/vat_mau_*.py --bai=cam_ung_chung). Hàm dựng hình ở vat_mau_dung.py, hàm cắt ghép ở quan_he_chung.py.
Một chu kì = một lần cảm ứng: chạm (0–0,05), xung chạy (tới 0,5), co lại (0,5–0,68), giữ, trở về (0,84–0,97). ba_dang và cung có dải ảnh nhịp (T.NHIP); các vật khác đứng yên, chỉ có xung và chất chạy theo cùng đồng hồ."""
import sys

import quan_he_chung as Q
import vat_mau_dung as D
from vat_mau_dung import *  # noqa: F401,F403
from quan_he_chung import ban_sao, cat, dat_vl, ghi_duong, ke, xen  # noqa: F401

KHO = D.SSD / '_tk_runs/20261231_bai_11_05_cam_ung'; Q.KHO = KHO
THU_MUC_APP, TEN_SAO_LUU, VAT = 's11_cam_ung', 'cam_ung_11-05', ['ba_dang', 'neuron', 'synapse', 'cung', 'mat', 'tai', 'nao']
BAI_WEB = 'src/lessons/s11_cam_ung'; TEP_MAT_NA = BAI_WEB + '/mat_na.js'; CO_VAN = list(VAT); NHIP = ['ba_dang', 'cung']; MO_NAP = None
AN = {'nao': ['no_lk']}; AO_RIENG = {'nao': ['no_lk']}
TI_LE = {'ba_dang': 2.4, 'neuron': 2.0, 'synapse': 1.5, 'cung': 1.8, 'mat': 1.5, 'tai': 1.6, 'nao': 1.4}; MAT_CAT = {}
UV_TRONG_SO = {'ba_dang': {'ng_da': .8, 'ng_nao': 2.0, 'cc_chan': 1.8, 'cc_dau': 1.3}, 'neuron': {'nr_than': 1.3}, 'synapse': {'sn_sau': .8}, 'cung': {'tay_co': 1.3, 'tuy_xam': 1.4}, 'mat': {'mt_mong': 2.0, 'mt_the': 1.4}, 'tai': {'ta_nhi': 2.0, 'ta_xt': 2.0, 'ta_oc': 1.6}, 'nao': {}}
PX_APP = {'ba_dang': (1152, 512), 'neuron': (1024, 512), 'synapse': (1024, 512), 'cung': (1088, 512), 'mat': (1024, 512), 'tai': (1152, 512), 'nao': (960, 512)}; LUOI_NEN = '8192,16384,8,12'
CC = str(D.SSD / '_tk_runs/20261231_bai_11_21_ho_hap/vat_mau/chau_chau/cc_mau.png')
VAN_GOC = {'ba_dang': {i: (CC, None, 1.0, 1.05) for i in ('cc_dau', 'cc_than', 'cc_canh', 'cc_chan')}, 'tai': {i: ('tai_mau.png', None, .78, 2.1) for i in ('ta_vanh', 'ta_xuong')}}
VANG, LUC, CAM = (.95, .76, .26), (.42, .74, .40), (.92, .48, .20)
MANH = {  # id: (tên hiện, loại mô, màu nền hiển thị)
    'tt_than': ('Thuỷ tức', 'thuy_tuc', (.70, .72, .42)), 'tt_luoi': ('Lưới thần kinh', 'tk', VANG), 'cc_dau': ('Đầu châu chấu', 'goc', (.70, .40, .16)), 'cc_than': ('Thân châu chấu', 'goc', (.62, .36, .16)), 'cc_canh': ('Cánh', 'goc', (.45, .26, .16)), 'cc_chan': ('Chân bị chạm', 'goc', (.70, .36, .14)), 'cc_chuoi': ('Chuỗi hạch thần kinh', 'tk', VANG),
    'ng_da': ('Thân người, nhìn từ sau', 'da', (.80, .58, .46)), 'ng_nao': ('Não', 'nao', (.80, .52, .48)), 'ng_day': ('Tuỷ sống và dây thần kinh', 'tk', VANG), 'que': ('Que chạm', 'que', (.70, .82, .90)),
    'nr_than': ('Thân neuron', 'than_nr', (.86, .56, .36)), 'nr_nhanh': ('Sợi nhánh', 'than_nr', (.86, .56, .36)), 'nr_nhan': ('Nhân', 'nhan', (.44, .22, .46)), 'nr_truc': ('Sợi trục', 'truc', VANG), 'nr_bao': ('Bao myelin', 'myelin', (.88, .86, .78)), 'nr_eo': ('Eo Ranvier', 'eo', CAM), 'nr_chuy': ('Chuỳ synapse', 'than_nr', (.86, .56, .36)), 'nr_tran': ('Sợi không có bao myelin', 'truc', VANG),
    'sn_chuy': ('Chuỳ synapse', 'mang_tb', (.90, .62, .42)), 'sn_tui': ('Túi chứa chất trung gian', 'tui', (.52, .68, .86)), 'sn_ti': ('Ti thể', 'ti_the', (.76, .36, .30)), 'sn_kenh': ('Kênh Ca²⁺', 'thu_the', (.36, .62, .40)), 'sn_sau': ('Tế bào sau synapse', 'mang_sau', (.70, .44, .52)), 'sn_thu': ('Thụ thể', 'thu_the', (.36, .62, .40)), 'sn_enzim': ('Enzyme phân huỷ', 'enzim', (.62, .46, .76)),
    'tay_da': ('Cánh tay', 'da', (.80, .58, .46)), 'tay_co': ('Cơ gấp cánh tay', 'co', (.66, .24, .22)), 'tay_xuong': ('Xương cánh tay', 'xuong', (.90, .86, .74)), 'gai': ('Cây có gai', 'cay_gai', (.36, .56, .30)), 'day_cg': ('Dây cảm giác', 'tk_xanh', (.32, .58, .86)), 'hach': ('Hạch gai', 'tk_xanh', (.32, .58, .86)), 'tuy_trang': ('Chất trắng của tuỷ sống', 'chat_trang', (.90, .86, .78)), 'tuy_xam': ('Chất xám của tuỷ sống', 'chat_xam', (.70, .50, .48)), 'nr_tg': ('Neuron trung gian', 'tk_luc', LUC), 'day_vd': ('Dây vận động', 'tk_cam', CAM), 'day_len': ('Đường lên não', 'tk_tim', (.66, .46, .84)),
    'mt_hoa': ('Bông hoa', 'hoa', (.86, .22, .26)), 'mt_la': ('Cuống và lá hoa', 'cay_gai', (.36, .56, .30)), 'mt_cung': ('Màng cứng', 'cung_mac', (.92, .88, .84)), 'mt_giac': ('Giác mạc', 'giac_mac', (.72, .84, .90)), 'mt_mach': ('Màng mạch', 'mang_mach', (.46, .16, .14)), 'mt_vong': ('Võng mạc', 'vong_mac', (.90, .56, .40)), 'mt_mau': ('Mạch máu nuôi mắt', 'mach_nho', (.62, .12, .12)), 'mt_mong': ('Mống mắt', 'mong_mat', (.32, .50, .62)), 'mt_mi': ('Cơ thể mi', 'mang_mach', (.46, .16, .14)), 'mt_the': ('Thuỷ tinh thể', 'the', (.93, .88, .68)), 'mt_day': ('Dây thần kinh thị giác', 'tk', VANG), 'mt_co': ('Cơ vận động mắt', 'co', (.66, .24, .22)),
    'ta_vanh': ('Vành tai và ống tai', 'goc_tai', (.80, .56, .46)), 'ta_xuong': ('Xương quanh tai', 'goc_tai', (.80, .76, .68)), 'ta_nhi': ('Màng nhĩ', 'mang_nhi', (.92, .80, .74)), 'ta_xt': ('Chuỗi xương tai', 'xuong', (.90, .86, .74)), 'ta_oc': ('Ốc tai', 'oc_tai', (.62, .46, .76)), 'ta_bk': ('Ống bán khuyên', 'ban_khuyen', (.36, .62, .66)), 'ta_day': ('Dây thần kinh thính giác', 'tk', VANG),
    'no_truoc': ('Đại não', 'nao', (.80, .52, .48)), 'no_nhin': ('Vùng thị giác', 'nao_nhin', (.34, .60, .80)), 'no_nghe': ('Vùng thính giác', 'nao_nghe', (.90, .66, .26)), 'no_vi': ('Vùng vị giác', 'nao_vi', (.42, .70, .42)), 'no_tieu': ('Tiểu não', 'tieu_nao', (.72, .46, .42)), 'no_than': ('Thân não', 'chat_trang', (.90, .86, .78)), 'no_lk': ('Đường liên hệ mới', 'tk_moi', (1.0, .84, .30)), 'no_tuyen': ('Tuyến nước bọt', 'tuyen', (.90, .66, .50)),
}
MO_SO = {  # nhám, mức tô màu chức năng, độ sáng chuẩn. PHẢI trùng MO_SO của khai_san.js
    'thuy_tuc': (.34, 0, .40), 'tk': (.34, 0, .50), 'goc': (.36, 0, .22), 'goc_tai': (.52, 0, .30), 'da': (.50, 0, .34), 'nao': (.34, 0, .26), 'que': (.20, 0, .55), 'than_nr': (.36, 0, .32), 'nhan': (.36, 0, .10), 'truc': (.34, 0, .50), 'myelin': (.32, 0, .60), 'eo': (.34, 0, .30),
    'mang_tb': (.34, 0, .40), 'tui': (.30, 0, .40), 'ti_the': (.36, 0, .16), 'mang_sau': (.36, 0, .26), 'thu_the': (.32, 0, .28), 'enzim': (.34, 0, .24), 'co': (.44, 0, .10), 'xuong': (.48, 0, .62), 'cay_gai': (.46, 0, .20), 'tk_xanh': (.34, 0, .26), 'chat_trang': (.40, 0, .60), 'chat_xam': (.42, 0, .26), 'tk_luc': (.34, 0, .36), 'tk_cam': (.34, 0, .26), 'tk_tim': (.34, 0, .24),
    'hoa': (.40, 0, .12), 'cung_mac': (.32, 0, .64), 'giac_mac': (.16, 0, .55), 'mang_mach': (.38, 0, .06), 'vong_mac': (.34, 0, .30), 'mach_nho': (.32, 0, .05), 'mong_mat': (.30, 0, .18), 'the': (.16, 0, .62), 'mang_nhi': (.26, 0, .54), 'oc_tai': (.32, 0, .24), 'ban_khuyen': (.32, 0, .30),
    'nao_nhin': (.34, 0, .24), 'nao_nghe': (.34, 0, .38), 'nao_vi': (.34, 0, .32), 'tieu_nao': (.36, 0, .22), 'tk_moi': (.30, 0, .55), 'tuyen': (.34, 0, .38),
}
UOT = {'goc_tai': .15, 'nao': .5, 'nao_nhin': .5, 'nao_nghe': .5, 'nao_vi': .5, 'da': .22, 'xuong': .25, 'cay_gai': .15, 'chat_trang': .35, 'chat_xam': .35, 'hoa': .2, 'co': .45, 'tk': .4, 'myelin': .4}  # PHẢI trùng uot trong MO_SO của khai_san.js
MO = {  # loại mô → (kiểu ở vat_mau_chat_lieu.py, màu chính, màu phụ, vệt sáng, nhám, nổi[, tỉ lệ ô[, đậm mép ô]])
    'thuy_tuc': ('noi_mo', '#b4b070', '#7f8644', '#dcd8a0', .34, .18), 'tk': ('noi_mo', '#e6bc58', '#b4822c', '#f8e2a0', .34, .05), 'goc': ('goc', '#ffffff', '#7c3a34', '#6d2a26', .36, .22), 'goc_tai': ('goc', '#ffffff', '#7c3a34', '#6d2a26', .52, .16), 'da': ('tron', '#c89474', '#a87058', '#dcb094', .50, .10), 'nao': ('bao', '#b87c70', '#8e5048', '#d8a69a', .34, .12), 'que': ('tron', '#b4d2e2', '#8cb0c6', '#e2f2fa', .20, .02),
    'than_nr': ('noi_mo', '#cc8a5c', '#9c5c34', '#eabc94', .36, .16), 'nhan': ('tron', '#6c3a70', '#43204a', '#94609a', .36, .12), 'truc': ('noi_mo', '#e6bc58', '#b4822c', '#f8e2a0', .34, .05), 'myelin': ('tron', '#ded8c4', '#b8ae94', '#f6f2e6', .32, .10), 'eo': ('tron', '#d87a34', '#a8521c', '#f0a468', .34, .05),
    'mang_tb': ('noi_mo', '#dca478', '#b07448', '#f2cca8', .34, .12), 'tui': ('tron', '#7ca8d0', '#4c7aa8', '#b0d0ea', .30, .06), 'ti_the': ('noi_mo', '#b05c48', '#78301f', '#d48a74', .36, .16), 'mang_sau': ('noi_mo', '#b47c8c', '#844e60', '#d6a8b4', .36, .12), 'thu_the': ('tron', '#5ca468', '#357442', '#94d09c', .32, .08), 'enzim': ('tron', '#9470b4', '#684888', '#bca0d4', .34, .10),
    'co': ('co_tron', '#8e322c', '#5c1a18', '#a8584e', .44, .30), 'xuong': ('tron', '#dcd0b0', '#b4a47c', '#f4ecd4', .48, .14), 'cay_gai': ('tron', '#5c8444', '#365424', '#90b46c', .46, .16), 'tk_xanh': ('noi_mo', '#5c94d0', '#3464a0', '#9cc4ec', .34, .05), 'chat_trang': ('tron', '#dcd2bc', '#b8a888', '#f4ecdc', .40, .08), 'chat_xam': ('hat_min', '#a87872', '#784c48', '#cca09a', .42, .16), 'tk_luc': ('noi_mo', '#6cb068', '#3e7c3c', '#a8d8a0', .34, .05), 'tk_cam': ('noi_mo', '#dc7c3c', '#a85020', '#f4ac78', .34, .05), 'tk_tim': ('noi_mo', '#a07ccc', '#70509c', '#c8b0e4', .34, .05),
    'hoa': ('tron', '#c8383c', '#8c1a22', '#e87070', .40, .10), 'cung_mac': ('bao', '#e2d8ce', '#bcaca0', '#f8f2ec', .32, .06), 'giac_mac': ('tron', '#b8d0dc', '#94b4c4', '#e0f0f8', .16, .02), 'mang_mach': ('noi_mo', '#6e2820', '#421410', '#94463a', .38, .12), 'vong_mac': ('noi_mo', '#d08c64', '#a86040', '#ecb894', .34, .06), 'mach_nho': ('noi_mo', '#8c2420', '#5a1210', '#b04c44', .32, .06), 'mong_mat': ('noi_mo', '#4c7890', '#284c62', '#88b0c4', .30, .24), 'the': ('tron', '#e6dca4', '#ccbc7c', '#faf4d4', .16, .02), 'mang_nhi': ('bao', '#dcc0b0', '#b89484', '#f4e0d4', .26, .05), 'oc_tai': ('noi_mo', '#9470b4', '#684888', '#bca0d4', .32, .10), 'ban_khuyen': ('noi_mo', '#4c9ca4', '#2c6c74', '#8cccd0', .32, .10),
    'nao_nhin': ('bao', '#5890bc', '#346490', '#98c0de', .34, .12), 'nao_nghe': ('bao', '#d4a044', '#a0701c', '#f0cc84', .34, .12), 'nao_vi': ('bao', '#6ca86c', '#3f7842', '#a4d0a0', .34, .12), 'tieu_nao': ('bao', '#a86a60', '#7a4038', '#cc968a', .36, .12), 'tk_moi': ('noi_mo', '#f4cc50', '#c4942c', '#fff0b0', .30, .04), 'tuyen': ('thuy', '#d8a480', '#a87050', '#f0cca8', .34, .16, 27),
}
D.dat(sys.modules[__name__])


def loai_mo(vat, id_): return MANH[id_][1]


TRONG = {'ba_dang': [], 'neuron': [], 'synapse': [], 'cung': [], 'mat': [], 'tai': [], 'nao': []}


def trong_khi_chay(vat, id_): return id_ in TRONG[vat]  # trùng K.trongKhiChay


# ---------- một chu kì; PHẢI trùng chu_ki.js của web ----------
CHU_KI = 1.2; MOC = [round(CHU_KI * f, 4) for f in (0, .05, .5, .545, .575, .605, .64, .68, .84, .89, .93, .97)]


def em(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)


def hinh_the(t): f = (t % CHU_KI) / CHU_KI; return {'f': f, 'co': em((f - .5) / .18) * (1 - em((f - .84) / .13)), 'cham': em(f / .05) * (1 - em((f - .40) / .10))}


CO = {'ba_dang': ['tt_than', 'tt_luoi', 'cc_chan', 'cc_chuoi', 'ng_da', 'ng_day'], 'cung': ['tay_da', 'tay_co', 'day_cg']}


def the_manh(vat, id_, h): return {'co': h['co'] if h else 0} if id_ in CO.get(vat, []) else {'cham': h['cham'] if h else 0} if id_ == 'que' else {}


def them_dich(o, ten, f):
    """thêm hình đích: f(Vector toạ độ dựng) → Vector. Gọi SAU khi đã gộp, trước khi xuất (phép chuẩn hoá áp cho cả hình đích ở dich_theo)"""
    if not o.data.shape_keys: o.shape_key_add(name='Basis', from_mix=False)
    k = o.shape_key_add(name=ten, from_mix=False); k.value = 0
    for v, d in zip(o.data.vertices, k.data): d.co = f(v.co.copy())


def dich_theo(viec):
    """trả hàm sau(k, c) cho xuat(): viec = [(vật, tên đích, f)], f viết theo toạ độ dựng"""
    def sau(k, c):
        c = Vector(c)
        for o, ten, f in viec: them_dich(o, ten, lambda p: (Vector(f(p / k + c)) - c) * k)
    return sau
