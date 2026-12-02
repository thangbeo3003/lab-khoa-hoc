"""Đường ống thật của nhà máy ammonia: dựng đúng theo ROUTES của bài (lessons/h11_ammonia/sa_ban.js makePipes).

Chép ROUTES ở đây (đơn vị sa bàn, độ cao tính trên mặt bàn, đã trừ đế PL) rồi đổi sang MÉT bằng tu_bai() của tập lệnh chính.
Hạt khí chạy trong ống do web vẽ nên đường tâm ống phải trùng từng điểm: mỗi đỉnh có một Empty `Moc_Ong_<tuyến>_<i>` xuất cùng GLB,
và tools/kiem_glb_ammonia.py đối chiếu với ROUTES trong sa_ban.js (sai ≤ 0,02 đơn vị = 0,16 m).
Chú thích chèn giữa dòng nhiều lệnh dùng /* */.
"""

import math

import numpy as np

from ammonia_kit import M_truc, TAU, Khoi

PL = .3  # chiều cao đế trưng bày của bài (sa_ban.js PL): toạ độ ống của bài tính trên mặt đế
ROUTES = {
    'a': [(-2.9, .72, .66), (-2.75, .72, .66), (-2.75, .72, .55), (-2.58, .72, .55)],  # bồn khí → máy nén
    'b': [(-1.6, 1.3, .55), (-1.6, 1.3, -.05), (-1.6, 3.98, -.05), (0, 3.98, -.05), (0, 3.84, -.05)],  # máy nén → đỉnh tháp
    'c': [(.32, .62, -.05), (.8, .62, -.05), (.8, .62, .55), (.8, .78, .55), (.95, .78, .55)],  # đáy tháp → làm lạnh
    'd': [(2.45, .78, .55), (2.75, .78, .55), (2.75, .78, .05), (2.99, .78, .05)],  # làm lạnh → bồn tách
    'r': [(3.25, 2.25, .05), (3.25, 2.45, .05), (3.25, 2.45, -1.2), (3.25, .72, -1.2), (-1.9, .72, -1.2), (-1.9, .72, .15)],  # tuần hoàn
}
R_ONG = .30
# mặt bích ở đầu tuyến: chỉ đầu bồn khí (các đầu còn lại bích nằm sẵn ở thiết bị hoặc ống đi vào thân)
BICH_DAU = {'a': True, 'b': False, 'c': False, 'd': False, 'r': False}
BICH_CUOI = {'a': False, 'b': False, 'c': False, 'd': False, 'r': False}
VAN_CON = [(-2.75, .72, .61), (.8, .62, .25), (2.75, .78, .3), (-.6, .72, -1.2)]  # van trên ống (sa_ban.js, "van con")
# vùng đã có thiết bị đứng (mét, x0, x1, z0, z1): không đặt giá đỡ ống ở đây
LOAI_GIA = [(-37, -21, -6, 7), (-21, -9.5, 0.5, 8), (4.5, 13.5, -11.5, -5.5), (-5.5, 5.5, -5, 5), (7, 20.5, 0, 8), (22, 30, -4, 4)]


def tu_bai_ong(tu_bai):
    """ROUTES → mét (toạ độ gốc sa bàn, y trên mặt sân). Quy đổi ở tu_bai() của tập lệnh chính."""
    return {k: [tu_bai(x, y - PL, z) for x, y, z in pts] for k, pts in ROUTES.items()}


def bich_o(k, p, d, r=R_ONG):
    """Mặt bích ống đặt tại p, trục theo vectơ đơn vị d."""
    ax = int(np.argmax(np.abs(d)))
    k.bich('thep', p[0], p[1], p[2], r * 1.55, r * .4, 'xyz'[ax], nbu=8, rbu=r * .13, n=20)


def cot_h(k, cx, cz, cao, truc='x', vai='toi', b=.30):
    """Cột thép chữ H (HEB 300) đứng trên bệ bê tông có tấm đế và bu lông neo. truc: hướng hai cánh ('x': cánh song song trục x)."""
    k.hop('betong', cx, .2, cz, .9, .4, .9)
    k.hop(vai, cx, .43, cz, .55, .05, .55)
    for sx in (-1, 1):
        for sz in (-1, 1):
            k.tru('thep', cx + sx * .2, .48, cz + sz * .2, .03, .06, 'y', n=6, mem=False)
    y0, h = .45, cao - .45
    if truc == 'x':
        for sz in (-1, 1):
            k.hop(vai, cx, y0 + h / 2, cz + sz * (b / 2 - .012), b, h, .024)
        k.hop(vai, cx, y0 + h / 2, cz, .016, h, b - .05)
    else:
        for sx in (-1, 1):
            k.hop(vai, cx + sx * (b / 2 - .012), y0 + h / 2, cz, .024, h, b)
        k.hop(vai, cx, y0 + h / 2, cz, b - .05, h, .016)
    k.hop(vai, cx, cao + .01, cz, b + .04, .02, b + .04)  # nắp đầu cột


def kep_dan_huong(k, cx, cz, px, pz, y, r=R_ONG, vai='toi'):
    """Giá dẫn hướng ống đứng: tay đỡ ngang từ cột (cx, cz) ra ống (px, pz) ở độ cao y, quai ôm quanh ống."""
    d = np.array([px - cx, 0., pz - cz])
    L = float(np.linalg.norm(d))
    d /= L
    a = np.array([cx, y, cz]) + d * .16
    b = np.array([px, y, pz]) - d * (r + .06)
    k.doan(vai, tuple(a), tuple(b), .06, 6)
    k.vong('thep', px, y, pz, r + .05, .035, 'y', n=18, m=5)


def gia_cong_son(k, cx, cz, y_dam, px, pz, vai='toi'):
    """Dầm công-xôn ở đầu cột đỡ đoạn ống nằm ngang (đáy ống ở y_dam), kèm thanh chống xiên dưới dầm và yên đỡ."""
    d = np.array([px - cx, 0., pz - cz])
    L = float(np.linalg.norm(d))
    u = d / L if L > 1e-6 else np.array([1., 0, 0])
    tip = np.array([px, y_dam - .09, pz]) + u * .35
    goc = np.array([cx, y_dam - .09, cz]) - u * .2
    k.doan(vai, tuple(goc), tuple(tip), .09, 6)
    k.doan(vai, (cx, y_dam - 1.4, cz), tuple(np.array([cx, y_dam - .15, cz]) + u * max(.6, L * .7)), .05, 6)
    k.hop(vai, px, y_dam - .02, pz, .45, .06, .45)


def dung_ong(m, tu_bai):
    """Dựng món 'pipes' (gốc ở (0,0,0) của sa bàn): ống đúng ROUTES, khuỷu, mặt bích, van con, giá đỡ ống thấp, cột chữ H đỡ hai ống đứng,
    giá bám đầu tháp. Trả về {tuyến: [điểm mét]}."""
    k = m.chinh
    R = tu_bai_ong(tu_bai)
    for key, pts in R.items():
        vai = 'ong_tuan_hoan' if key == 'r' else 'ong_cong_nghe'
        k.ong_co(vai, pts, R_ONG, vai_cut=vai, bich=False)
        for i, p in enumerate(pts):
            m.moc.append((f'Moc_Ong_{key}_{i}', tuple(p)))
        # mặt bích ở hai đầu (nếu cần) và cặp bích cạnh khuỷu trên đoạn dài (nối ống)
        for i, j, can in ((0, 1, BICH_DAU[key]), (len(pts) - 1, len(pts) - 2, BICH_CUOI[key])):
            if can:
                P, Q = np.array(pts[i], float), np.array(pts[j], float)
                d = (Q - P) / np.linalg.norm(Q - P)
                bich_o(k, P + d * R_ONG * .5, d)
        for i in range(1, len(pts)):
            P, Q = np.array(pts[i - 1], float), np.array(pts[i], float)
            L = float(np.linalg.norm(Q - P))
            if L < 3.0:
                continue
            d = (Q - P) / L
            for t in ((.9,), (L - .9,)):
                if (key == 'a' and i == 1):
                    continue
                bich_o(k, P + d * t[0], d)
    # van con trên ống: thân van, trục, tay van nhỏ (đứng yên)
    for v in VAN_CON:
        x, y, z = tu_bai(v[0], v[1] - PL, v[2])
        k.cau('thep', x, y, z, R_ONG * 1.5, n=12)
        k.tru('thep', x, y + R_ONG * 2.2, z, R_ONG * .5, R_ONG * 2.4, 'y', n=10)
        k.vong('do', x, y + R_ONG * 3.6, z, R_ONG * 1.2, R_ONG * .15, 'y', n=16, m=5)
        k.tru('do', x, y + R_ONG * 3.6, z, R_ONG * .2, R_ONG * .5, 'y', n=8)
    # giá đỡ ống thấp: ống nằm ngang dưới 4,5 m, cách nhau không quá 5,5 m, tránh vùng thiết bị
    for key, pts in R.items():
        for i in range(1, len(pts)):
            P, Q = np.array(pts[i - 1], float), np.array(pts[i], float)
            L = float(np.linalg.norm(Q - P))
            if L < 3.0 or abs(P[1] - Q[1]) > 1e-6 or P[1] > 4.5:
                continue
            n = int(L // 5.5) + 1
            d = (Q - P) / L
            ax = 'x' if abs(d[0]) > .7 else 'z'
            for j in range(1, n + 1):
                p = P + d * (L * j / (n + 1))
                if any(x0 < p[0] < x1 and z0 < p[2] < z1 for x0, x1, z0, z1 in LOAI_GIA):
                    continue
                k.hop('betong', p[0], .15, p[2], 1.1 if ax == 'z' else .9, .3, .9 if ax == 'z' else 1.1)
                k.hop('toi', p[0], (.3 + p[1] - R_ONG - .08) / 2, p[2], .24, p[1] - R_ONG - .38, .24)
                k.hop('toi', p[0], p[1] - R_ONG - .05, p[2], .75 if ax == 'z' else .35, .1, .35 if ax == 'z' else .75)
                k.hop('toi', p[0], p[1] + R_ONG * .5, p[2], .08, .08, .08)
    # ĐỠ HAI TUYẾN CAO (Lead soát 03/12: bỏ hai tháp giàn cao vô nghĩa). ROUTES của bài đúng là đưa khí lên ĐỈNH tháp (tuyến b, 29,4 m)
    # và đưa khí hồi từ đỉnh bồn tách ra sau (tuyến r, 17,2 m), nên ống đứng được đỡ như ở nhà máy thật: MỘT cột thép chữ H sát ống đứng,
    # giá dẫn hướng ôm ống mỗi 5 m, dầm công-xôn đỡ chân và đầu ống đứng; đoạn ngang trên cao tựa thêm vào giá bám đầu tháp.
    b = R['b']
    cbx, cbz = b[1][0], b[1][2] - .85  # cột sau ống đứng của tuyến b (phía sau, khuất sau ống ở khung vào bài)
    y_dinh = b[2][1] - R_ONG  # đáy ống ngang trên cao
    cot_h(k, cbx, cbz, y_dinh - .2, 'x')
    for y in np.arange(b[1][1] + 3.0, b[2][1] - 2.0, 5.0):
        kep_dan_huong(k, cbx, cbz, b[1][0], b[1][2], float(y))
    gia_cong_son(k, cbx, cbz, b[1][1] - R_ONG, b[1][0], b[1][2])  # đỡ chân ống đứng (khuỷu dưới)
    gia_cong_son(k, cbx, cbz, y_dinh, b[2][0], b[2][2])  # đỡ khuỷu trên
    # giá bám đầu tháp: trụ ngắn hàn trên chỏm elip (bán kính 2,0 m tính từ trục tháp), yên đỡ dưới đoạn ống ngang, thanh chống xiên
    tx, tz = b[3][0], b[3][2]
    px = tx - 2.0
    y_chom = 25.76 + 1.28 * math.sqrt(1 - (2.0 / 2.56) ** 2) - .05
    k.tru('toi', px, (y_chom + y_dinh - .06) / 2, tz, .11, y_dinh - .06 - y_chom, 'y', n=10)
    k.tru('toi', px, y_chom + .03, tz, .3, .06, 'y', n=14)
    k.hop('toi', px, y_dinh - .03, tz, .5, .06, .45)
    yc2 = 25.76 + 1.28 * math.sqrt(1 - (1.1 / 2.56) ** 2) - .05
    k.doan('toi', (tx - 1.1, yc2, tz), (px, y_dinh - .7, tz), .045, 6)
    r = R['r']
    crx, crz = r[2][0] + .85, r[2][2]  # cột bên phải ống đứng của tuyến hồi, sau bồn tách
    y_dinh_r = r[1][1] - R_ONG
    cot_h(k, crx, crz, y_dinh_r - .2, 'z')
    for y in np.arange(r[3][1] + 3.0, r[2][1] - 1.5, 4.5):
        kep_dan_huong(k, crx, crz, r[2][0], r[2][2], float(y))
    gia_cong_son(k, crx, crz, y_dinh_r, r[2][0], r[2][2])
    return R
