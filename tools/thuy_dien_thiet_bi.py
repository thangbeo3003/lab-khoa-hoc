"""Thiết bị NHÀ MÁY THUỶ ĐIỆN (PHY12-04, sa bàn Vật lí thử đầu tiên, 24/12/2026) — dựng bằng bộ khối ammonia_kit, theo LOGIC_FINAL_SA_BAN mục 3.

Dựng THEO MÉT, toạ độ web (x phải, y lên, z về phía người xem). Kích thước là cỡ Lead đặt cho sa bàn (bai_tu_dat): đập vẽ thấp hơn đập thật rất nhiều,
tổ máy vẽ to hơn tỉ lệ so với đập để đọc được rôto. Không số nào ở tệp này là số của Thuỷ điện Hoà Bình.
Năm món có thẻ tên: dap (đập, cửa nhận nước, đập tràn), may (gian máy hai tổ máy, tổ 1 mở mặt cắt), tba (trạm biến áp), luoi (cột đường dây), dk (trạm điều khiển).
Món 'pipes': đường ống áp lực, ống xả, thanh cái điện, dây lên lưới.
MÓN LẤY TỪ GÓI VIDEO VẬT LÍ (SSD goi_lab/dv2, bài MB_VL12_B16, MB_VL12_B18): tua bin, trục và mâm rôto, stato cuộn dây, vỏ tổ máy, cột điện cao thế.
Tệp này chỉ khai chỗ đặt (VIDEO); thuy_dien_chi_tiet.py nhập GLB rồi gắn vào món. Cực N, S của rôto do web vẽ theo số cặp cực học sinh chọn.
Phần tách riêng cho web (TEN_BAT_BUOC): nửa mái trước gian máy, vỏ tổ máy 1, khối quay (rôto + trục + tua bin), mặt bảng điều khiển.
"""
import math

import ammonia_kit as K
from ammonia_kit import TAU
import tram_nuoc_thiet_bi as TN  # nha_mai: nhà khung thép mái tôn, nửa mái trước tách riêng
import xut_thiet_bi as TB  # trạm điều khiển, van, lan can; vai tôn, sứ
from xut_thiet_bi import lan_can_thang

VAI_BAI = {
    'nuocHo': ('#6fa9bf', .10, 0, False),  # nước ở bể xả
    'cucDo': ('#b82a22', .45, 0, False), 'cucXanh': ('#2c4fc4', .45, 0, False),  # dự phòng: web vẽ cực N, S cùng hai màu này
}
ONG_BAI = {'ong_nuoc': '#3b9ee8', 'ong_dien': '#e0a12a'}  # màu chức năng: nước có áp, điện
K.VAI.update(VAI_BAI)
K.CHUC_NANG.update(ONG_BAI)

AT = {'dap': (4., -19.), 'may': (-12., -3.6), 'tba': (36., -4.5), 'luoi': (51., -5.5), 'dk': (30., 8.), 'tp': (51., 6.8)}
SAN_Y = TN.SAN_Y
# BẢN 4 (24/12 khuya, chủ: "Theo đủ STEMLabs"): sa bàn theo bài PHY12-04 của STEMLabs: đập đá đổ, đập tràn, 8 cửa nhận nước, 8 đường ống áp lực, gian máy 8 tổ,
# bàn điều khiển, trạm biến áp, đường dây 500 kV, thành phố, cọc thuỷ chí. Kích thước vẫn là cỡ của sa bàn (bai_tu_dat), không theo tỉ lệ Hoà Bình.
SO_TO = 8
DAP_DAI, DAP_CAO, DAP_SAU, DAP_CHAN = 112., 20., -3.5, 9.  # dài theo x, cao, mép sau và chân trước (z trong khung món)
O_X = 4.4  # nửa bề rộng ô sàn của một tổ máy
TO_X = tuple(-O_X * (SO_TO - 1) + 2 * O_X * i for i in range(SO_TO))  # tâm tám tổ máy trong khung món 'may'; tổ 1 ở đầu trái
TO_Z = -.1
NHA_W, NHA_D, NHA_H = 2 * O_X * SO_TO + 1.6, 10.4, 7.
# HAI TẦNG CHÌM DƯỚI SÂN (SO_DO_BO_TRI.svg, K2–K5): mặt sàn gian máy ngang sân; hố máy phát và tầng tua bin (buồng xoắn, bánh công tác, ống hút) nằm trong hố đào có tường chắn;
# kênh xả hạ lưu là hào thấp trước gian máy. thuy_dien_chi_tiet.py khoét mặt đất và sân theo ho_dao().
SAN_MAY = SAN_Y
DAY = SAN_MAY - 4.2  # cao độ đáy hố
Y_TUABIN = DAY + 1.3  # cao độ tâm bánh công tác và tâm buồng xoắn
BANH_R, BANH_CAO = 1.15, .9
XOAN_R, XOAN_r = 2.15, .6
BUONG_R = 2.95
TRAN_Y = (DAY + 2.7, DAY + 2.9)  # bản bê tông ngăn hai tầng
HO_MP_R, KHOI_R = 3.95, 4.25
HO_Z = (-4.9, 4.7, 9.2)  # hố đào trong khung món: mép sau, vách ngăn gian máy với kênh xả, mép trước kênh xả
HO_X = O_X * SO_TO + .4
MUC_HA_LUU = DAY + .95
PEN_DX = -XOAN_R  # ống áp lực đi lệch tâm tổ máy: vào buồng xoắn theo tiếp tuyến
K_STATO, K_ROTO, K_COT = .2355, .25, .41  # stato thu để bán kính lòng còn 2,15 m: khe tới vành cực 0,15 m (K7)
ROTO_R = 2.0  # m, bán kính vành ngoài cực từ trên hình (bai_tu_dat)
Y_STATO = TRAN_Y[1]
# cọc thuỷ chí (thước mực nước hồ): mực 117 m vẽ ở MUC_HO, mỗi mét mực nước là M_MOI_MET trên hình
MUC_HO_Y, M_MOI_MET, THUOC = DAP_CAO - 1.5, .21, (-30., DAP_SAU - 24.)  # THUOC: chỗ cắm cọc trong khung món 'dap'
TEN_BAT_BUOC = ['May_MaiTruoc', 'May_VoTruoc', 'May_KhoiTruoc', 'May_Roto', 'DK_MatBang']
VIDEO = [
    ('sta_to', 'May_Stato1', 'may', K_STATO, (TO_X[0], Y_STATO, TO_Z), None),
    ('cot_dien_cao_the', 'Luoi_Cot', 'luoi', K_COT, (0., .3, 0.), None),
]
ROTO_VIDEO = [('ro_to_nam_cham', K_ROTO, Y_STATO + .05, 'truc')]  # bánh công tác và đoạn trục nối dựng bằng mã (banh_cong_tac)
K.VAI.update({'daDo': ('#8d7f6c', .96, 0, False), 'daDo2': ('#a39480', .96, 0, False), 'nha': ('#d9d4c8', .85, 0, False), 'nha2': ('#b9c3cc', .8, 0, False)})


def lang_tru(k, vai, prof_zy, x0, x1):
    """Lăng trụ: đường viền lồi (z, y) kéo dọc trục x."""
    n = len(prof_zy)
    V = [(x0, y, z) for z, y in prof_zy] + [(x1, y, z) for z, y in prof_zy]
    F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    k.them(vai, V, F, mem=False)


# ---------------------------------------------------------------- ① đập đá đổ, tám cửa nhận nước, đập tràn, cọc thuỷ chí
def dap(m):
    import random
    k = m.chinh
    L = DAP_DAI / 2
    lang_tru(k, 'daDo', [(DAP_SAU - 8., 0.), (DAP_CHAN, 0.), (0., DAP_CAO), (DAP_SAU, DAP_CAO)], -L, L)  # thân đập đá đổ: hai mái dốc
    k.hop('betong', 0, DAP_CAO + .08, DAP_SAU / 2, DAP_DAI, .16, -DAP_SAU)  # đường trên mặt đập
    rng = random.Random(124)
    for _ in range(260):  # đá hộc lộ trên mái hạ lưu
        x, t = rng.uniform(-L + .6, L - .6), rng.uniform(.03, .97)
        c = rng.uniform(.45, 1.1)
        k.hop('daDo2' if rng.random() < .6 else 'daDo', x, DAP_CAO * (1 - t) + .05, DAP_CHAN * t + .05, c * 1.5, c * .5, c, ry=rng.uniform(-.5, .5))
    for z in (DAP_SAU + .1, -.1):
        lan_can_thang(k, (-L, DAP_CAO + .16, z), (20.5, DAP_CAO + .16, z))
    for tx in TO_X:  # tám tháp cửa nhận nước, thẳng hàng với tám tổ máy
        x = AT['may'][0] + tx + PEN_DX - AT['dap'][0]
        k.hop('betong', x, DAP_CAO + 1.3, DAP_SAU + .9, 3.0, 2.6, 2.4)
        k.hop('vang', x, DAP_CAO + 3.0, DAP_SAU + .9, 2.0, .8, 1.4)  # tời nâng cửa
        k.hop('toi', x, DAP_CAO + 3.5, DAP_SAU + .9, 2.4, .14, 1.8)
        k.hop('sonToi', x, DAP_CAO - 2.6, DAP_SAU - 1.2, 2.2, 4.6, .18)  # cửa van phía hồ
    # đập tràn ba khoang ở đầu phải, có dốc nước bê tông xuống chân đập
    x0, buoc = 22., 7.2
    for i in range(4):
        k.hop('betong', x0 + i * buoc, DAP_CAO + 2.2, -1.2, 1.3, 4.4, 5.6)
    for i in range(3):
        xc = x0 + (i + .5) * buoc
        k.hop('do', xc, DAP_CAO + 1.5, -2.2, buoc - 1.3, 3.0, .3)  # cửa van cung
        k.doan('toi', (xc - 2.2, DAP_CAO + 3.6, -.4), (xc - 2.2, DAP_CAO + 1.2, -2.0), .1, n=6)
        k.doan('toi', (xc + 2.2, DAP_CAO + 3.6, -.4), (xc + 2.2, DAP_CAO + 1.2, -2.0), .1, n=6)
    lang_tru(k, 'betong', [(-.2, 0.), (DAP_CHAN + .5, 0.), (.25, DAP_CAO + .1), (-.2, DAP_CAO + .1)], x0, x0 + 3 * buoc)  # dốc nước
    for i in range(4):
        lang_tru(k, 'betong', [(.2, 0.), (DAP_CHAN + .8, 0.), (DAP_CHAN + .8, 1.2), (.6, DAP_CAO + 1.)], x0 + i * buoc - .3, x0 + i * buoc + .3)  # tường dẫn dòng
    k.hop('sonToi', x0 + 1.5 * buoc, DAP_CAO + 4.6, -1.2, 3 * buoc + 1.6, .4, 3.4)  # cầu công tác trên đập tràn
    lan_can_thang(k, (x0 - .6, DAP_CAO + 4.8, .4), (x0 + 3 * buoc + .6, DAP_CAO + 4.8, .4))
    # cọc thuỷ chí trong hồ: vạch mỗi 5 m mực nước từ 80 tới 120 m
    cx, cz = THUOC
    y80, y120 = MUC_HO_Y - (117 - 80) * M_MOI_MET, MUC_HO_Y + 3 * M_MOI_MET
    k.hop('betong', cx, y80 / 2 - 1., cz, 1.6, y80 + 2., 1.6)
    k.hop('son', cx, (y80 + y120) / 2, cz, .7, y120 - y80, .7)
    for mm in range(80, 121, 5):
        y = MUC_HO_Y - (117 - mm) * M_MOI_MET
        k.hop('toi', cx, y, cz + .37, 1.1 if mm % 10 == 0 else .75, .1, .06)
    k.hop('do', cx, y120 + .25, cz, 1.0, .5, 1.0)
    m.moc.append(('Moc_Dap_Dinh', (-8., DAP_CAO, -1.6)))
    m.moc.append(('Moc_Dap_Ho', (-22., DAP_CAO - 1.5, DAP_SAU - 12.)))
    m.moc.append(('Moc_Dap_Thuoc', (cx, MUC_HO_Y, cz)))
    m.moc.append(('Moc_Dap_Tran', (x0 + 1.5 * buoc, DAP_CAO + 5., -1.2)))
    m.prop.update(cao_m=DAP_CAO, dai_m=DAP_DAI)


# ---------------------------------------------------------------- ② gian máy hai tầng, tám tổ máy: tổ 1 mở được mặt cắt, bảy tổ còn lại đậy kín
def banh_cong_tac(k):
    """Bánh công tác tua bin phản lực (nước vào quanh vành theo hướng kính, ra theo trục xuống dưới) + đoạn trục nối lên rôto. Gốc trên trục quay, y theo nền."""
    s = BANH_R / 2.3
    y0, y1 = Y_TUABIN - BANH_CAO / 2, Y_TUABIN + BANH_CAO / 2
    k.quay('thep', [(0, y1 + .25 * s), (BANH_R, y1 + .25 * s), (BANH_R, y1), (1.0 * s, y0 + .75 * s), (.55 * s, y0 - .1 * s), (0, y0 - .25 * s)], 0, 0, 0, n=32)  # mayơ hình chuông
    k.quay('thep', [(BANH_R - .12 * s, y0), (BANH_R + .04 * s, y0), (BANH_R + .04 * s, y0 + .55 * s), (BANH_R - .12 * s, y0 + .55 * s)], 0, 0, 0, n=32, kin=True)  # vành dưới
    for i in range(13):  # cánh cong: tấm mỏng đặt xiên so với bán kính
        a = TAU * i / 13
        r = 1.55 * s
        k.hop('vang', r * math.cos(a), Y_TUABIN - .05 * s, r * math.sin(a), 1.55 * s, BANH_CAO - .35 * s, .1 * s, ry=-a + .6)
    k.tru('thep', 0, (y1 + Y_STATO + .2) / 2, 0, .42 * s, Y_STATO + .2 - y1, n=20)  # trục nối tua bin với rôto


def khoi_to_may(k, tx, a0, a1, xoan=True):
    """Tiết diện bê tông quanh một tổ máy, quay quanh trục tổ máy: thành buồng tua bin, bản ngăn tầng (có lỗ trục), thành hố máy phát. Nửa vòng thì hai đầu là mặt cắt."""
    prof = [(BUONG_R, DAY), (KHOI_R, DAY), (KHOI_R, SAN_MAY), (HO_MP_R, SAN_MAY), (HO_MP_R, TRAN_Y[1]), (.5, TRAN_Y[1]), (.5, TRAN_Y[0]), (BUONG_R, TRAN_Y[0])]
    k.quay('betong', prof, tx, 0, TO_Z, n=40 if xoan else 24, a0=a0, a1=a1, kin=True, mem=False)
    if xoan:
        k.vong('xanh', tx, Y_TUABIN, TO_Z, XOAN_R, XOAN_r, n=40, a0=a0, a1=a1, m=14)  # buồng xoắn bao quanh bánh công tác
    # mặt sàn gian máy quanh miệng hố máy phát: từ vành khối ra tới mép ô chữ nhật của tổ máy
    zs, zt = HO_Z[0] - TO_Z, HO_Z[1] - TO_Z
    nb = 24 if xoan else 16
    goc = [a0 + (a1 - a0) * i / nb for i in range(nb + 1)] + [a for a in (math.atan2(zt, O_X), math.atan2(zt, -O_X), math.atan2(zs, -O_X) + TAU, math.atan2(zs, O_X) + TAU) if a0 < a < a1]
    goc = sorted(set(round(a, 6) for a in goc))
    y0, y1 = SAN_MAY - .3, SAN_MAY
    for a, b in zip(goc[:-1], goc[1:]):
        V = []
        for g in (a, b):
            c, sn = math.cos(g), math.sin(g)
            t = min(O_X / abs(c) if abs(c) > 1e-6 else 1e9, ((zt if sn > 0 else -zs) / abs(sn)) if abs(sn) > 1e-6 else 1e9)
            for r in (KHOI_R - .02, t):
                V += [(tx + r * c, y0, TO_Z + r * sn), (tx + r * c, y1, TO_Z + r * sn)]
        k.them('betong', V, [(0, 2, 6, 4), (1, 5, 7, 3), (0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6)], mem=False)


def nap_may(k, tx):
    """Nắp máy phát dựng bằng mã (bản 4 bỏ vỏ của video: tám tổ cùng một kiểu nắp thấp, không nhô cao trên sàn)."""
    R = HO_MP_R + .12
    k.quay('vang', [(0, SAN_MAY + .02), (R, SAN_MAY + .02), (R, SAN_MAY + .3), (0, SAN_MAY + .3)], tx, 0, TO_Z, n=32)
    k.quay('xanh', [(0, SAN_MAY + .3), (R - .3, SAN_MAY + .3), (R - .5, SAN_MAY + .62), (1.5, SAN_MAY + .95), (0, SAN_MAY + .95)], tx, 0, TO_Z, n=32)
    k.quay('son', [(0, SAN_MAY + .95), (1.1, SAN_MAY + .95), (1.0, SAN_MAY + 1.55), (0, SAN_MAY + 1.6)], tx, 0, TO_Z, n=24)  # chụp máy kích từ


def may(m):
    k = m.chinh
    W, D, H = NHA_W, NHA_D, NHA_H
    TN.nha_mai(m, 'May_MaiTruoc', W, D, H, (-W / 2 + .25, -W / 6, W / 6, W / 2 - .25), doc=1.5)
    k.V[0][:, 1] += DAY - .3 - SAN_Y  # tấm nền của nha_mai (khối đầu tiên): hạ xuống làm đáy hố đào dưới gian máy
    # tổ 1: nửa sau ở khối chính, nửa trước là phần riêng (web làm mờ khi học sinh mở tổ máy); tổ 2…8 kín
    tx = TO_X[0]
    truoc = m.them_khoi('May_KhoiTruoc', (tx, 0., TO_Z), prop={'phan': 'nửa trước khối bê tông, sàn và buồng xoắn tổ máy 1'})
    vo = m.them_khoi('May_VoTruoc', (tx, 0., TO_Z), prop={'phan': 'nắp máy phát tổ máy 1'})
    khoi_to_may(k, tx, math.pi, TAU)
    khoi_to_may(truoc, tx, 0., math.pi)
    nap_may(vo, tx)
    for x in TO_X[1:]:
        khoi_to_may(k, x, 0., TAU, xoan=False)
        nap_may(k, x)
    for i, x in enumerate(TO_X):  # cột đèn báo của từng tổ (bóng đèn do web vẽ)
        k.tru('toi', x + O_X - .5, SAN_MAY + .9, HO_Z[0] + .35, .07, 1.8, n=8)
    for s in (-1, 1):  # mặt cắt buồng xoắn tổ 1: đĩa nước ở hai đầu nửa vòng
        k.tru('ong_nuoc', tx + s * XOAN_R, Y_TUABIN, TO_Z + .03, XOAN_r - .08, .05, truc='z', n=24)
    # tường chắn quanh hố đào, vách giữa các tổ máy, vách ngăn gian máy với kênh xả
    zs, zv, zt = HO_Z
    hc, yc = SAN_MAY - .04 - DAY, (SAN_MAY - .04 + DAY) / 2
    for s in (-1, 1):
        k.hop('betong', s * (HO_X - .2), yc, (zs + zt) / 2, .4, hc, zt - zs)
    k.hop('betong', 0, yc, zs - .2, 2 * HO_X, hc, .4)
    k.hop('betong', 0, yc, zt + .2, 2 * HO_X + .8, hc, .4)
    k.hop('betong', tx + O_X, yc, (zs + zv) / 2, .1, hc, zv - zs)  # vách sau mặt cắt: ngăn tổ 1 với tổ 2
    x1 = tx + O_X
    k.hop('betong', (x1 + HO_X) / 2, yc, zv + .2, HO_X - x1, hc, .4)
    truoc.hop('betong', (x1 - HO_X) / 2, yc, zv + .2, HO_X + x1, hc, .4)
    # kênh xả hạ lưu: hào thấp trước gian máy, mực nước cao hơn miệng ống hút
    k.hop('betong', 0, DAY - .15, (zv + zt) / 2 + .2, 2 * HO_X, .3, zt - zv + .4)
    k.hop('nuocHo', 0, (DAY + MUC_HA_LUU) / 2, (zv + .4 + zt) / 2, 2 * HO_X - .8, MUC_HA_LUU - DAY, zt - zv - .4)
    lan_can_thang(k, (-HO_X, SAN_MAY, zt + .3), (HO_X, SAN_MAY, zt + .3))
    for s in (-1, 1):
        lan_can_thang(k, (s * (HO_X + .1), SAN_MAY, zv + .5), (s * (HO_X + .1), SAN_MAY, zt + .3))
    lan_can_thang(k, (x1 + .3, SAN_MAY, zv + .1), (HO_X, SAN_MAY, zv + .1))
    # cầu trục trong gian máy
    k.hop('toi', 0, H - 1.2, -(D / 2 - .7), W - 1., .3, .3)
    m.khoi['May_MaiTruoc'].hop('toi', 0, H - 1.2, D / 2 - .7, W - 1., .3, .3)  # ray trước đi cùng nửa mái trước: web ẩn mái thì ray không chắn tổ máy
    k.hop('vang', 14., H - .85, 0, 1.0, .7, D - 1.0)
    k.hop('vang', 14., H - 1.6, -1., 1.2, .6, 1.2)
    k.doan('thep', (14., H - 1.9, -1.), (14., H - 3.4, -1.), .04, n=5)
    m.moc.append(('Moc_May_Tam', (tx, Y_STATO + .6, TO_Z)))
    m.moc.append(('Moc_May_TuaBin', (tx, Y_TUABIN, TO_Z)))
    m.moc.append(('Moc_May_Vo', (tx + O_X - .3, SAN_MAY + .4, TO_Z + 2.6)))
    m.moc.append(('Moc_May_Cuon', (tx, Y_STATO + .6, TO_Z + 2.7)))
    m.moc.append(('Moc_May_Xoan', (tx - XOAN_R, Y_TUABIN, TO_Z)))
    m.moc.append(('Moc_May_OngHut', (tx, DAY + .4, TO_Z + 2.4)))
    m.moc.append(('Moc_May_Giua', (0., SAN_MAY + 1., TO_Z)))
    m.prop.update(to_x_m=tx, to_z_m=TO_Z, y_stato_m=Y_STATO, roto_r_m=ROTO_R)


def ho_dao():
    """Hố đào trên mặt đất, toạ độ sa bàn (x0, x1, z0, z1): gian máy và kênh xả."""
    mx, mz = AT['may']
    return (mx - HO_X, mx + HO_X, mz + HO_Z[0] - .4, mz + HO_Z[2] + .4)


# ---------------------------------------------------------------- ③ trạm biến áp
def tba(m):
    k = m.chinh
    k.hop('betong', 0, .15, 0, 13., .3, 10.)
    for dx in (-3., 3.):
        k.hop('betong', dx, .5, .6, 4.4, .4, 3.4)
        k.hop('sonToi', dx, 2.0, .6, 3.2, 2.6, 2.2)  # thùng máy
        for s in (-1, 1):
            for j in range(5):  # cánh tản nhiệt
                k.hop('toi', dx + s * 1.85, 1.9, .6 - .8 + j * .4, .5, 2.0, .12)
        k.tru('sonToi', dx, 3.95, 1.3, .42, 2.4, 'x', n=16)  # bình dầu phụ
        for j in (-1, 0, 1):  # ba sứ cao áp
            k.tru('su', dx + j * .9, 4.1, .1, .17, 1.6, n=10)
            for t in range(4):
                k.tru('su', dx + j * .9, 3.6 + t * .32, .1, .26, .08, n=10)
            k.cau('thep', dx + j * .9, 4.95, .1, .12, n=8)
            k.doan('dong', (dx + j * .9, 4.95, .1), (dx + j * .9, 9.0, -3.2), .04, n=4)
    for s in (-1, 1):  # giàn thanh cái
        k.hop('thep', s * 5.6, 4.7, -3.2, .36, 9.4, .36)
        k.hop('betong', s * 5.6, .35, -3.2, 1.1, .4, 1.1)
    k.hop('thep', 0, 9.3, -3.2, 11.6, .4, .4)
    for dx in (-3.9, -3., -2.1, 2.1, 3., 3.9):
        k.tru('su', dx, 8.7, -3.2, .12, .9, n=8)
    for s in (-1, 1):  # rào vàng thấp hai bên
        k.hop('vang', s * 6.3, .9, 1., .08, .08, 7.6)
        for dz in (-2.8, 1., 4.8):
            k.hop('toi', s * 6.3, .55, dz, .08, .8, .08)
    m.moc.append(('Moc_TBA', (0., 3.4, 2.)))
    m.moc.append(('Moc_TBA_Gian', (0., 9.3, -3.2)))


# ---------------------------------------------------------------- ④ cột đường dây (hình cột lấy từ gói video)
def luoi(m):
    k = m.chinh
    for sx in (-1, 1):
        for sz in (-1, 1):
            k.hop('betong', sx * 2.6, .3, sz * 2.6, 1.2, .6, 1.2)
    m.moc.append(('Moc_Luoi_Dinh', (0., 20., 0.)))


def dk(m):
    TB.dk(m)


# ---------------------------------------------------------------- ⑥ thành phố: mấy dãy nhà nhỏ, cửa sổ do web thắp theo tổng công suất
NHA_TP = [(-5.6, -2.4, 3.0, 5.4, 2.6), (-2.0, -2.6, 2.6, 7.6, 2.4), (1.5, -2.4, 3.0, 4.6, 2.6), (5.2, -2.5, 2.8, 6.4, 2.6),
          (-5.2, 2.2, 3.2, 3.4, 2.8), (-1.4, 2.4, 2.6, 4.8, 2.4), (2.2, 2.3, 3.0, 3.0, 2.6), (5.6, 2.3, 2.6, 5.2, 2.4)]  # (x, z, rộng, cao, sâu) trong khung món


def tp(m):
    k = m.chinh
    k.hop('betong', 0, .1, 0, 16., .2, 9.4)
    for i, (x, z, w, h, d) in enumerate(NHA_TP):
        k.hop('nha' if i % 2 else 'nha2', x, .2 + h / 2, z, w, h, d)
        k.hop('toi', x, .2 + h + .1, z, w + .2, .2, d + .2)
    k.hop('sonToi', 0, .22, 0, 15.4, .04, 1.2)  # đường giữa hai dãy nhà
    k.tru('thep', 7.4, 2.7, -.2, .12, 5.0, n=8)  # cột điện vào phố
    k.hop('thep', 7.4, 5.0, -.2, .12, .12, 2.0)
    m.moc.append(('Moc_TP', (0., 8.4, 0.)))
    m.moc.append(('Moc_TP_Cot', (7.4, 5.1, -.2)))


# ---------------------------------------------------------------- tuyến ống, thanh cái, dây (món 'pipes', mét, toạ độ sa bàn)
def ong_chinh(m):
    k = m.chinh
    mx, mz = AT['may']
    dz = AT['dap'][1]
    tx_, tz_ = AT['tba']
    lx, lz = AT['luoi']
    px, pz = AT['tp']
    R = {}
    y_tren = 16.6
    for i, tx in enumerate(TO_X):
        x, z = mx + tx, mz + TO_Z
        xp, yb = x + PEN_DX, Y_TUABIN  # ống áp lực: từ cửa nhận nước dốc theo mái đập xuống, vào buồng xoắn theo tiếp tuyến
        zc = dz + DAP_CHAN + .6
        R[f'nuoc{i + 1}'] = [(xp, y_tren, dz + DAP_CHAN * (1 - y_tren / DAP_CAO) + .65), (xp, 1.2, dz + DAP_CHAN * (1 - 1.2 / DAP_CAO) + .65), (xp, yb, zc + 1.4), (xp, yb, z)]
        yh = Y_TUABIN - BANH_CAO / 2 - .1  # ống hút: từ dưới bánh công tác đi xuống rồi ra kênh xả, miệng ống ngập dưới mực hạ lưu
        R[f'xa{i + 1}'] = [(x, yh, z), (x, DAY + .4, z), (x, DAY + .4, mz + HO_Z[1] + .7)]
        k.ong_co('ong_nuoc', R[f'nuoc{i + 1}'][:2], .55, bich=False, n=12)  # đoạn lộ trên mái đập
        if i == 0:
            k.ong_co('ong_nuoc', R[f'nuoc{i + 1}'][1:], .5, bich=False, n=12)  # đoạn chui xuống buồng xoắn: chỉ tổ 1 mở mặt cắt mới thấy
            k.ong_co('ong_nuoc', R[f'xa{i + 1}'], .34, bich=False, n=12)
        for t in (.25, .6):  # gối đỡ ống trên mái đập
            A, B = R[f'nuoc{i + 1}'][0], R[f'nuoc{i + 1}'][1]
            p = [A[j] + (B[j] - A[j]) * t for j in range(3)]
            k.hop('betong', p[0], p[1] - .5, p[2] - .2, 1.7, .5, .9)
    xr = mx + NHA_W / 2 + 1.0  # thanh cái: chạy dọc mép sau gian máy, gom tám tổ rồi ra trạm biến áp
    zb = mz + HO_Z[0] - .9
    R['dien'] = [(mx + TO_X[0], SAN_MAY + .45, zb), (xr, SAN_MAY + .45, zb), (xr, 1.3, tz_ + .6), (tx_ - 3., 1.3, tz_ + .61)]
    k.ong_co('ong_dien', R['dien'], .14, bich=False, n=8)
    R['cao'] = [(tx_, 9.3, tz_ - 3.2), (lx, 19.6, lz), (lx + 44., 17., lz - 46.)]
    R['pho'] = [(lx, 17.2, lz), (px + 7.4, 5.1, pz - .2)]
    for ten, lech in (('cao', (-1.6, 0., 1.6)), ('pho', (-.5, .5))):
        for dx in lech:
            for A, B in zip(R[ten][:-1], R[ten][1:]):
                n = 6
                for j in range(n):  # dây võng: chia đoạn, hạ giữa nhịp
                    t0, t1 = j / n, (j + 1) / n
                    vong = 1.4 if ten == 'cao' else .8
                    p0 = (A[0] + (B[0] - A[0]) * t0, A[1] + (B[1] - A[1]) * t0 - vong * math.sin(math.pi * t0), A[2] + (B[2] - A[2]) * t0 + dx)
                    p1 = (A[0] + (B[0] - A[0]) * t1, A[1] + (B[1] - A[1]) * t1 - vong * math.sin(math.pi * t1), A[2] + (B[2] - A[2]) * t1 + dx)
                    k.doan('thep', p0, p1, .045, n=4, cap=False)
    return R


DUNG = {'dap': dap, 'may': may, 'tba': tba, 'luoi': luoi, 'dk': dk, 'tp': tp}
