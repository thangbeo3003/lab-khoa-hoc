"""Thiết bị của nhà máy ammonia (CHEM11-04), dựng chi tiết theo MÉT trong khung cục bộ của từng món.

Mỗi hàm nhận một Mon (tools/ammonia_kit.py) có gốc tại chỗ đặt AT của bài, dựng thân tĩnh vào m.chinh và các phần web điều khiển vào
khối riêng có tên (gốc toạ độ = chỗ xoay): Feed_Van, Comp_Dongho, Comp_Puli, Tower_VoTruoc, Tower_VoSau, Tower_LongVo, Tower_TangXucTac1..3,
Tower_Dongho, CatBox_DongHat, Sep_CuaKinh, Loop_Van, Panel_MatBang. Kích thước: bai_tu_dat (cỡ thường gặp của nhà máy ammonia), xem NGUON.md.
Chú thích chèn giữa dòng nhiều lệnh dùng /* */.
"""

import math
import random

import numpy as np

from ammonia_kit import (M_rx, M_ry, M_rz, M_truc, TAU, Khoi, chom_prof, lan_can_cung, lathe, moc_empty, san_cung, tay_van)

R_ONG = .30  # bán kính ống công nghệ (Ø 0,6 m); ống tuần hoàn cùng cỡ


# ---------------------------------------------------------------- phụ trợ dùng chung
def vong_bu_long(k, vai, cx, y, cz, R, n, rbu, cao=None, truc='y'):
    cao = cao or rbu * 1.1
    for i in range(n):
        a = TAU * (i + .5) / n
        V, F = lathe([(0, 0), (rbu, 0), (rbu, cao), (0, cao)], 6)
        k.them(vai, V, F, None, (cx + R * math.cos(a), y, cz + R * math.sin(a)), mem=False)


def thang_goc(k, cx, cz, r, a, y0, y1, **kw):
    """Thang có lồng áp vào thân trụ bán kính r tại góc a (đo từ +x quay về +z), tâm trục (cx, cz)."""
    from ammonia_kit import thang_long
    t = Khoi('tmp')
    thang_long(t, 0, y0, y1, r + .16, huong=1, **kw)
    k.nap(t, M_ry(math.pi / 2 - a), (cx, 0, cz))
    # chân bắt vào thân: hai kẹp
    for yy in np.arange(y0 + 1.0, y1 - .5, 4.0):
        x_, z_ = cx + (r + .08) * math.cos(a), cz + (r + .08) * math.sin(a)
        k.tru('toi', x_, yy, z_, .06, .3, 'y', n=6, mem=False)


def yen_dua_ong(k, x, z, y_ong, r=R_ONG, dai=0.0, truc='x'):
    """Giá đỡ ống thấp: bệ bê tông, cột thép, yên đỡ, quai ôm."""
    k.hop('betong', x, .15, z, 1.0, .3, .9)
    k.hop('toi', x, (.3 + y_ong - r) / 2, z, .22, y_ong - r - .3 - .1, .22)
    k.hop('toi', x, y_ong - r - .06, z, .55 if truc == 'x' else .3, .12, .3 if truc == 'x' else .55)


def dong_ho(m, ten, p, R=.8, mat_tren=''):
    """Đồng hồ kim: vỏ + viền đồng tĩnh (trong thân món), mặt số `ten` là khối riêng (web vẽ số, kim, vùng màu). p = tâm mặt số."""
    k = m.chinh
    k.tru('toi', p[0], p[1], p[2] - .17, R * 1.06, .3, 'z', n=32)
    k.vong('dong', p[0], p[1], p[2] + .01, R * 1.0, R * .09, 'z', n=32, m=6)
    face = m.them_khoi(ten, pivot=p, dong=False, uv=None)
    face.prop['mat_R_m'] = R
    ring = [(R * math.cos(TAU * i / 40), R * math.sin(TAU * i / 40), 0.) for i in range(40)]
    V = np.array([(0., 0., 0.)] + ring)
    F = [(0, 1 + i, 1 + (i + 1) % 40) for i in range(40)]
    face.them('matSo', V, F, None, p, mem=False)

    def uv(me, VV, R=R):
        out = []
        for poly in me.polygons:
            for vi in poly.vertices:
                out += [.5 + VV[vi][0] / (2 * R), .5 + VV[vi][1] / (2 * R)]
        return np.array(out)
    face.uv = uv
    m.moc.append(('Moc_' + ten, tuple(p)))


def bau_van(k, x, y, z, truc='x', r=.42, vai='thep'):
    """Thân van cầu/cổng trên ống Ø0,6: hai mặt bích, bầu van, nắp, giá đỡ trục, thân trục (tay van gắn ở trên)."""
    k.cau(vai, x, y, z, r, n=14)
    k.tru(vai, x, y, z, r * .8, r * 2.1, truc, n=16)
    for s in (-1, 1):
        d = np.zeros(3)
        d['xyz'.index(truc)] = s * r * 1.12
        k.bich('thep', x + d[0], y + d[1], z + d[2], R_ONG * 1.6, .14, truc, nbu=8, rbu=.05, n=20)
    k.tru(vai, x, y + r * 1.4, z, r * .55, r * 1.4, 'y', n=14)
    k.tru('thep', x, y + r * 2.2, z, r * .6, .14, 'y', n=14)
    for s in (-1, 1):
        k.hop('toi', x + s * r * .45, y + r * 2.9, z, .07, r * 1.4, .07)
    k.hop('toi', x, y + r * 3.65, z, r * 1.1, .08, .12)
    k.tru('thep', x, y + r * 3.0, z, .05, r * 2.0, 'y', n=8)


# ---------------------------------------------------------------- ① bồn khí N₂, H₂
def feed(m):
    k = m.chinh
    r, y_lo, y_hi = 1.5, 2.0, 13.0  # thân thẳng 11 m
    kh_d, kh_t = .5, .5
    for dx, ten, vai_dau in ((-3.6, 'N2', 'toi'), (3.6, 'H2', 'do')):
        # vỏ: đầu dưới elip 2:1, thân, đầu trên elip; dải đầu bồn sơn màu quy ước (N₂ xám đậm, H₂ đỏ)
        dau_d = chom_prof(r, kh_d, 10, cao=y_lo, tren=False)[::-1]
        ys = y_hi - .8
        k.quay('son2', dau_d + [(r, ys), (0, ys)], dx, 0, 0, n=40)
        k.quay(vai_dau, [(0, ys), (r, ys), (r, y_hi)] + chom_prof(r, kh_t, 10, cao=y_hi)[1:], dx, 0, 0, n=40)
        for sx, sz in ((-1, -1), (1, -1), (-1, 1), (1, 1)):  # bốn chân thép có tấm đế, giằng chéo
            px, pz = dx + sx * 1.04, sz * 1.04
            k.hop('toi', px, 1.2, pz, .28, 2.4, .28)
            k.hop('toi', px, .04, pz, .75, .08, .75)
            k.hop('toi', px, 2.42, pz, .5, .08, .5)
            vong_bu_long(k, 'thep', px, .08, pz, .26, 4, .04)
        for (ax, az), (bx, bz) in (((-1, -1), (1, -1)), ((-1, 1), (1, 1)), ((-1, -1), (-1, 1)), ((1, -1), (1, 1))):
            k.doan('toi', (dx + ax * 1.04, .35, az * 1.04), (dx + bx * 1.04, 2.1, bz * 1.04), .045, 6)
            k.doan('toi', (dx + ax * 1.04, 2.1, az * 1.04), (dx + bx * 1.04, .35, bz * 1.04), .045, 6)
        # cửa người chui trên đầu bồn + van an toàn ở đỉnh
        rr = .6
        yy = y_hi + kh_t * r * math.sqrt(1 - (rr / r) ** 2)
        k.tru('thep', dx + rr, yy + .1, 0, .34, .5, 'y', n=18)
        k.bich('thep', dx + rr, yy + .38, 0, .55, .12, 'y', nbu=12, rbu=.045)
        k.tru('toi', dx + rr, yy + .48, 0, .5, .08, 'y', n=20)
        k.tru('thep', dx, y_hi + kh_t * r + .3, 0, .16, .7, 'y', n=12)
        k.bich('thep', dx, y_hi + kh_t * r + .66, 0, .3, .08, 'y', nbu=8, rbu=.03)
        k.tru('thep', dx, y_hi + kh_t * r + 1.0, 0, .12, .7, 'y', n=10)
        k.tru('do', dx, y_hi + kh_t * r + 1.5, 0, .2, .3, 'y', n=12, r2=.12)
        # ống ra phía trước ở độ cao 3,36 m, nhánh nối ống góp
        k.tru('thep', dx, 3.36, r + .1, .3, .3, 'z', n=18)
        k.bich('thep', dx, 3.36, r + .3, .5, .12, 'z', nbu=8, rbu=.04)
        k.doan('ong_cn', (dx, 3.36, r + .3), (dx, 3.36, 4.88), .2, 12)
        k.cau('ong_cn', dx, 3.36, 4.88, .22, n=12)
        # thang có lồng ở mặt ngoài, sàn đỉnh nhỏ có lan can
        a = math.pi if dx < 0 else 0.0
        thang_goc(k, dx, 0, r, a, .3, 13.2)
        # tấm đế bê tông dưới mỗi chân đã có; bậc thềm chung
        k.hop('betong', dx, .05, 0, 4.1, .1, 4.1)
    # ống góp nằm ngang (cùng độ cao với đầu nối của tuyến a), có giá đỡ; hai đầu bích
    k.doan('ong_cn', (-3.6, 3.36, 4.88), (4.4, 3.36, 4.88), .22, 12)
    for x in (-3.6, -1.0, 2.4):
        yen_dua_ong(k, x, 4.88, 3.36, .22)
    # van khí ở giữa ống góp: tay van Feed_Van tách riêng (web vặn quanh trục đứng)
    xv = .4
    bau_van(k, xv, 3.36, 4.88, 'x', r=.4)
    vz = m.them_khoi('Feed_Van', pivot=(xv, 5.1, 4.88), dong=True)
    tay_van(vz, xv, 5.1, 4.88, .55, 'do', .05, 4)
    m.moc.append(('Moc_Feed_Van', (xv, 5.1, 4.88)))
    m.moc.append(('Moc_Feed_BienN2', (-3.6, 6.5, 1.5 + .02)))
    m.moc.append(('Moc_Feed_BienH2', (3.6, 6.5, 1.5 + .02)))
    m.prop.update(van_R_m=.55)


# ---------------------------------------------------------------- ② máy nén
def comp(m):
    k = m.chinh
    # bệ bê tông, khung đế thép, bu lông neo
    k.hop('betong', 0, .45, 0, 10.8, .9, 6.4)
    k.hop('toi', 0, .98, 0, 10.2, .16, 5.8)
    for ax in (-4.8, 4.8):
        for az in (-2.6, 2.6):
            k.tru('thep', ax, 1.12, az, .13, .16, 'y', n=6, mem=False)
    # bình đệm hút (nhận tuyến a ở x = −5,44 m, cao 3,36 m)
    xd, rd = -4.28, .66
    k.quay('son', chom_prof(rd, .4, 8, cao=1.9, tren=False)[::-1] + [(rd, 6.0), (0, 6.0)], xd, 0, 0, n=24)
    k.quay('son', [(0, 6.0), (rd, 6.0)] + chom_prof(rd, .4, 8, cao=6.0)[1:], xd, 0, 0, n=24)
    for sx, sz in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        k.hop('toi', xd + sx * .5, 1.45, sz * .5, .14, 1.0, .14)
    k.doan('thep', (xd - rd, 3.36, 0), (-5.34, 3.36, 0), .3, 14)
    k.bich('thep', -5.44, 3.36, 0, .48, .14, 'x', nbu=8, rbu=.04)
    # động cơ điện: trục theo z, thân Ø3,5 m, gân tản nhiệt, nắp quạt sau, hộp đấu dây, chân đỡ
    mx, my = -1.5, 3.1
    r_dc = 1.75
    k.tru('xanh', mx, my, -.8, r_dc, 3.4, 'z', n=36)
    for i in range(14):  # gân tản nhiệt (vành)
        k.vong('xanh', mx, my, -2.3 + i * .22, r_dc + .02, .07, 'z', n=36, m=6)
    k.tru('xanh', mx, my, .95, r_dc * .96, .3, 'z', n=36)  # nắp trước
    k.tru('sonToi', mx, my, -2.75, r_dc * .8, .3, 'z', n=28)  # nắp quạt sau
    for i in range(6):
        a = TAU * i / 6
    k.hop('xanh', mx + .2, my + r_dc + .38, -.6, 1.2, .8, .9)  # hộp đấu dây
    k.hop('toi', mx + .2, my + r_dc + .84, -.6, 1.35, .08, 1.05)
    for sx in (-1, 1):  # chân đỡ động cơ
        k.hop('toi', mx + sx * 1.3, 1.5, -.8, .3, 1.2, 3.2)
    k.tru('thep', mx, my, 1.25, .26, .7, 'z', n=14)  # đầu trục
    k.tru('toi', mx, my, 1.8, .55, .45, 'z', n=26)  # puli nhỏ của động cơ
    # thân máy nén (hộp trục khuỷu) và hai xi lanh đứng
    k.hop('luc', 3.3, 2.85, -.15, 4.0, 3.9, 3.3)
    k.hop('toi', 3.3, 4.9, -.15, 4.2, .15, 3.5)
    for cx, rc, hc in ((2.4, 1.1, 2.4), (4.3, .85, 1.7)):  # xi lanh cấp 1 (đẩy ra tuyến b) và cấp 2
        k.tru('thep', cx, 5.0 + hc / 2, -.15, rc, hc, 'y', n=28)
        k.bich('toi', cx, 5.0 + hc + .1, -.15, rc * 1.25, .2, 'y', nbu=12, rbu=.05)
        k.quay('thep', [(0, 5.0 + hc + .2), (rc * 1.0, 5.0 + hc + .2)] + chom_prof(rc, .4, 6, cao=5.0 + hc + .2)[1:], cx, 0, -.15, n=24)
    k.tru('thep', 2.4, 7.78, 0, .3, .5, 'y', n=16)  # cổ xả của xi lanh cấp 1 (đỉnh tuyến b)
    k.cau('ong_cong_nghe', 2.4, 8.0, 0, .31, n=14)
    for i in range(6):  # sườn đứng của hộp trục khuỷu
        k.hop('toi', 1.45 + i * .68, 2.85, 1.6, .12, 3.7, .1)
    # vỏ che dây đai giữa hai puli, bánh đà (Comp_Puli) quay trước mặt hộp trục khuỷu
    k.hop('sonToi', .8, 3.25, 1.8, 2.5, 2.5, .75)
    k.hop('toi', .8, 4.55, 1.8, 2.6, .1, .85)
    for i in range(7):
        k.hop('toi', -.4 + i * .3, 3.25, 2.2, .04, 2.2, .03)
    k.tru('thep', 2.6, 3.1, 1.6, .22, 1.0, 'z', n=14)  # trục bánh đà
    pz = m.them_khoi('Comp_Puli', pivot=(2.6, 3.1, 1.9), dong=True)
    pz.quay('toi', [(0, -.18), (1.0, -.18), (1.0, .18), (0, .18)], 2.6, 3.1, 1.9, n=36, M=M_truc('z'))
    # ba chấu và một vấu lệch để thấy bánh đà quay
    for i in range(3):
        pz.quay('thep', [(0, -.1), (.07, -.1), (.07, .1), (0, .1)], 2.6, 3.1, 1.9, n=8, M=M_ry(0) @ M_rz(math.pi * i / 3) @ M_truc('x'), mem=False)
    pz.tru('thep', 2.6 + .72, 3.1, 1.9 + .2, .1, .2, 'z', n=10)
    pz.tru('thep', 2.6, 3.1, 1.9 + .2, .26, .24, 'z', n=14)
    m.moc.append(('Moc_Comp_Puli', (2.6, 3.1, 1.9)))
    # tuyến hồi: bình hồi sau máy, nhận tuyến r (đầu tại x = 0, z = −3,2) qua đoạn nối
    xr, zr = 2.6, -2.55
    k.quay('son', chom_prof(.55, .4, 8, cao=1.9, tren=False)[::-1] + [(.55, 5.2), (0, 5.2)], xr, 0, zr, n=24)
    k.quay('son', [(0, 5.2), (.55, 5.2)] + chom_prof(.55, .4, 8, cao=5.2)[1:], xr, 0, zr, n=24)
    for sx, sz in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        k.hop('toi', xr + sx * .4, 1.45, zr + sz * .4, .12, 1.0, .12)
    k.ong_co('ong_th_dac', [(0, 3.36, -3.2), (xr, 3.36, -3.2), (xr, 3.36, zr - .55)], .3, bich=False)
    # đồng hồ áp suất trên đầu xả cấp 1 (Comp_Dongho)
    k.tru('thep', 2.4, 8.45, 0, .1, .9, 'y', n=8)
    dong_ho(m, 'Comp_Dongho', (2.4, 9.3, .2), R=.8)
    # biển tên, hộp kĩ thuật trên đế
    k.hop('sonToi', -2.5, 1.5, 2.9, 1.2, 1.0, .5)
    k.hop('sonToi', -3.9, 1.4, 2.7, .8, .8, .5)


# ---------------------------------------------------------------- ③ tháp tổng hợp
def tower(m):
    k = m.chinh
    r, y0, h = 2.56, 1.76, 24.0
    yt = y0 + h  # 25,76
    yd = 3.4  # cửa mở từ độ cao này lên
    # bệ bê tông, vòng đế thép, bu lông neo
    k.quay('betong', [(0, 0), (4.5, 0), (4.5, 1.1), (4.3, 1.2), (3.1, 1.2), (0, 1.2)], 0, 0, 0, n=16)
    k.quay('toi', [(0, 1.2), (3.4, 1.2), (3.4, 1.46), (3.1, 1.5), (0, 1.5)], 0, 0, 0, n=32)
    vong_bu_long(k, 'thep', 0, 1.5, 0, 3.0, 16, .13, cao=.3)
    k.quay('son', [(0, 1.5), (r + .12, 1.5), (r + .12, y0), (0, y0)], 0, 0, 0, n=40)  # chân váy
    # đầu elip trên, cổ nối tuyến b (cao 28,32 m)
    k.quay('son', chom_prof(r, .5, 10, cao=yt), 0, 0, 0, n=40)
    k.tru('thep', 0, yt + r * .5 + .35, 0, .55, 1.5, 'y', n=20)
    k.bich('thep', 0, 28.2, 0, .95, .16, 'y', nbu=12, rbu=.05)
    for sx in (-1, 1):  # tai nâng
        k.hop('toi', sx * 1.5, yt + .6, 0, .12, .5, .5)
    # miệng ra đáy tháp (tuyến c bắt đầu ở x = 2,56, độ cao 2,56)
    k.tru('thep', r + .05, 2.56, 0, .62, .35, 'x', n=20)
    # sàn thao tác, thang
    for yy in (13.76, 23.76):
        san_cung(k, 0, yy, 0, r, 1.3, math.pi + 1.15, TAU - .15, n=18)
    thang_goc(k, 0, 0, r, math.pi + .55, 1.3, 24.9)
    # nửa vỏ sau (cố định) kèm dải vỏ kín ở chân, bích dọc, mặt bích vòng
    vs = m.them_khoi('Tower_VoSau', dong=True)
    vs.quay('son', [(r, y0), (r, yd), (r - .12, yd), (r - .12, y0)], 0, 0, 0, n=36, kin=True)
    vs.quay('son', [(r, yd), (r, yt), (r - .12, yt), (r - .12, yd)], 0, 0, 0, n=24, a0=math.pi, a1=TAU, kin=True)
    for yy in (4.6, 8.6, 12.6, 16.6, 20.6, 24.6):
        vs.vong('thep', 0, yy, 0, r + .06, .09, 'y', n=24, a0=math.pi, a1=TAU, m=6)
    for sx in (-1, 1):  # bích dọc nơi hai nửa gặp nhau, bu lông
        vs.hop('thep', sx * (r + .16), (yd + yt) / 2, 0, .36, yt - yd, .1)
        for yy in np.arange(yd + .3, yt - .2, .6):
            vs.tru('thep', sx * (r + .22), yy, .08, .055, .1, 'z', n=6, mem=False)
    for yy in (5.5, 9.5, 13.5, 17.5, 21.5):  # ống bản lề phía cố định
        vs.tru('thep', -r - .22, yy + .5, 0, .22, .5, 'y', n=14)
    vs.tru('thep', -r - .22, (yd + yt) / 2, 0, .07, yt - yd, 'y', n=8)
    # cửa người chui phía sau
    vs.tru('thep', 0, 15.5, -r - .2, .5, .5, 'z', n=20)
    vs.bich('thep', 0, 15.5, -r - .5, .78, .12, 'z', nbu=12, rbu=.045)
    vs.tru('toi', 0, 15.5, -r - .6, .74, .1, 'z', n=24)
    # lòng vỏ sau tối, ống giữa, lưới đỡ tầng, vòng ống làm nguội giữa các tầng
    lv = m.them_khoi('Tower_LongVo', dong=True)
    lv.quay('longVo', [(r - .13, yd), (r - .13, yt), (r - .16, yt), (r - .16, yd)], 0, 0, 0, n=24, a0=math.pi, a1=TAU, kin=True)
    lv.tru('longVo', 0, yd - .05, 0, r - .13, .1, 'y', n=32)
    lv.tru('thep', 0, (yd + yt) / 2, 0, .36, yt - yd, 'y', n=18)
    cao_tang = (6.8, 13.6, 20.4)
    for i, c in enumerate(cao_tang):
        lv.quay('toi', [(.37, c - 1.62), (r - .16, c - 1.62), (r - .16, c - 1.5), (.37, c - 1.5)], 0, 0, 0, n=32, kin=True)
    for yy in (10.5, 17.2):
        lv.vong('thep', 0, yy, 0, r - .55, .1, 'y', n=28, m=6)
    # tầng xúc tác: web đổi vật liệu phát sáng theo nhiệt độ, ẩn khi rút Fe
    rng = random.Random(11)
    for i, c in enumerate(cao_tang):
        bed = m.them_khoi(f'Tower_TangXucTac{i + 1}', pivot=(0, c, 0), dong=True)
        bed.quay('hatFe', [(.4, c - 1.5), (r - .2, c - 1.5), (r - .2, c + 1.35), (.4, c + 1.35)], 0, 0, 0, n=32, kin=True)
        for _ in range(170):  # hạt xúc tác rải trên mặt tầng
            ro = (r - .3) * math.sqrt(rng.random()) + .1
            ang = rng.random() * TAU
            bed.cau('hatFe', ro * math.cos(ang), c + 1.36, ro * math.sin(ang), .1 + rng.random() * .05, n=6, sy=.8)
    # cửa mở được: nửa vỏ trước, gốc ở bản lề mép trái, kèm lòng tối riêng, cửa người chui, tay nắm
    vt = m.them_khoi('Tower_VoTruoc', pivot=(-r, 0, 0), dong=True)
    vt.quay('son', [(r, yd), (r, yt), (r - .12, yt), (r - .12, yd)], 0, 0, 0, n=24, a0=0, a1=math.pi, kin=True)
    vt.quay('longVo', [(r - .12, yd + .02), (r - .12, yt - .02), (r - .15, yt - .02), (r - .15, yd + .02)], 0, 0, 0, n=24, a0=0, a1=math.pi, kin=True)
    for yy in (4.6, 8.6, 12.6, 16.6, 20.6, 24.6):
        vt.vong('thep', 0, yy, 0, r + .06, .09, 'y', n=24, a0=0, a1=math.pi, m=6)
    for yy in np.arange(yd + .3, yt - .2, .6):
        vt.tru('thep', r + .22, yy, .08, .055, .1, 'z', n=6, mem=False)
    vt.hop('thep', r + .16, (yd + yt) / 2, .22, .36, yt - yd, .1)
    for yy in (7.5, 11.5, 15.5, 19.5, 23.5):  # ống bản lề phía cửa
        vt.tru('thep', -r - .22, yy + .5, 0, .22, .5, 'y', n=14)
    vt.tru('thep', 0, 6.8, r + .2, .5, .5, 'z', n=20)
    vt.bich('thep', 0, 6.8, r + .5, .78, .12, 'z', nbu=12, rbu=.045)
    vt.tru('toi', 0, 6.8, r + .6, .74, .1, 'z', n=24)
    vt.hop('vang', r - .1, 14.0, r + .5, .12, 1.0, .12)  # tay nắm cửa (vàng an toàn)
    # đồng hồ nhiệt trên giá cạnh thân
    gx, gy, gz = r + 1.9, 19.76, 1.0
    xs = math.sqrt(r * r - gz * gz)
    k.doan('thep', (xs - .1, 18.8, gz), (gx, 18.8, gz), .12, 10)
    k.doan('thep', (gx, 18.8, gz), (gx, gy - .8, gz - .3), .12, 10)
    k.cau('thep', gx, 18.8, gz, .13, n=8)
    dong_ho(m, 'Tower_Dongho', (gx, gy, gz), R=.8)
    m.prop.update(ban_kinh_vo_m=r, cao_chan_m=y0, cao_than_m=h, cao_cua_m=yd)


# ---------------------------------------------------------------- thùng hạt xúc tác Fe
def catbox(m):
    k = m.chinh
    k.hop('toi', 0, .12, 0, 3.4, .24, 2.6)  # bàn trượt xe nâng
    for sx in (-1.2, 1.2):
        k.hop('toi', sx, .05, 0, .5, .1, 2.8)
    # thùng thép tấm có vành, gân, tai nâng; miệng mở để thấy hạt
    k.hop('sonToi', 0, .62, 1.15, 3.2, .76, .1)
    k.hop('sonToi', 0, .62, -1.15, 3.2, .76, .1)
    for sx in (-1.55, 1.55):
        k.hop('sonToi', sx, .62, 0, .1, .76, 2.4)
    k.hop('toi', 0, .24, 0, 3.0, .08, 2.2)  # đáy
    for sz in (-1.15, 1.15):
        k.hop('toi', 0, 1.02, sz, 3.4, .1, .2)
    for sx in (-1.55, 1.55):
        k.hop('toi', sx, 1.02, 0, .2, .1, 2.6)
    for i in range(5):  # gân đứng
        k.hop('toi', -1.2 + i * .6, .62, 1.22, .1, .8, .06)
    for sx in (-1, 1):  # tai nâng
        k.hop('toi', sx * 1.75, 1.0, 0, .08, .45, .45)
    k.hop('sonToi', 0, .35, 1.22, .8, .38, .05)  # biển Fe
    # đống hạt (web ẩn khi hạt ở trong tháp), gốc ở mặt hạt trong thùng
    dh = m.them_khoi('CatBox_DongHat', pivot=(0, .9, 0), dong=True)
    rng = random.Random(7)
    n = 14
    V, F = [], []
    for i in range(n + 1):
        for j in range(n + 1):
            u, v = -1 + 2 * i / n, -1 + 2 * j / n
            rho = u * u + v * v
            hh = max(0.0, 1 - rho) ** .9 * .78 + (rng.random() - .5) * .07 * (1 - rho)
            V.append((u * 1.3, hh if rho <= 1 else 0.0, v * .95))
    for i in range(n):
        for j in range(n):
            a = i * (n + 1) + j
            F.append((a, a + 1, a + n + 2, a + n + 1))
    dh.them('hatFe', np.array(V, float), F, None, (0, .9, 0), mem=True)
    for _ in range(80):
        u, v = rng.uniform(-.7, .7), rng.uniform(-.7, .7)
        rho = u * u + v * v
        dh.cau('hatFe', u * 1.3, .9 + max(0, 1 - rho) ** .9 * .78 + .03, v * .95, .09 + rng.random() * .04, n=6, sy=.8)
    dh.dong = False
    dh.prop['day_pile'] = 1
    m.moc.append(('Moc_Catbox_Bien', (0, .35, 1.26)))


# ---------------------------------------------------------------- ④ bộ làm lạnh ống chùm
def cool(m):
    k = m.chinh
    r, cy = 2.3, 5.2
    L = 3.8  # nửa dài vỏ thân
    # hai yên đỡ: trụ bê tông, bản thép, ôm vỏ
    for dx in (-2.9, 2.9):
        k.hop('betong', dx, 1.36, 0, .8, 2.72, 2.6)
        k.hop('toi', dx, 2.8, 0, .7, .2, 2.0)
        for sz in (-.85, .85):
            k.hop('toi', dx, 3.35, sz, .6, 1.2, .14)
    # vỏ thân ống chùm, bích hai đầu, đầu hộp dài, nắp elip
    k.tru('son2', 0, cy, 0, r, 2 * L, 'x', n=40)
    for sx in (-1, 1):
        k.tru('son2', sx * 4.3, cy, 0, r, 1.0, 'x', n=40)
        for off in (3.9, 4.8):  # hai bích kề nhau ở thân/đầu hộp và đầu hộp/nắp
            k.tru('thep', sx * off, cy, 0, r * 1.15, .22, 'x', n=40)
        # nắp elip (trục x): từ bích 4,8 ra đỉnh 5,95
        prof = [(0, 4.8)] + [(r * math.cos(math.pi / 2 * i / 10), 4.8 + 1.15 * math.sin(math.pi / 2 * i / 10)) for i in range(11)]
        Mx = M_truc('x') if sx > 0 else np.array([[0., -1, 0], [1, 0, 0], [0, 0, 1]])
        V, F = lathe(prof, 40)
        k.them('son2', V, F, Mx, (0, cy, 0))
        for i in range(16):  # bu lông quanh mặt bích
            a = TAU * (i + .5) / 16
            k.tru('thep', sx * 4.3, cy + r * 1.07 * math.sin(a), r * 1.07 * math.cos(a), .06, 1.15, 'x', n=6, mem=False)
        # miệng nối ống công nghệ (đầu của tuyến c ở x = −6, tuyến d ở x = +6) trên nắp
        px = sx * 5.95
        k.tru('thep', sx * 5.75, 3.84, 0, .5, .9, 'x', n=20)
        k.bich('thep', sx * 6.0, 3.84, 0, .82, .16, 'x', nbu=12, rbu=.05)
    # ống nước làm lạnh phía trên: hai đường lên rồi ra sau, màu phụ trợ xanh ngọc
    for dx, sg in ((-2.24, 1), (2.24, -1)):
        k.ong_co('ong_phu_tro', [(dx, cy + r - .1, 0), (dx, 9.5, 0), (dx, 9.5, -2.6)], .2, bich=False)
        k.bich('thep', dx, 9.5, -2.6, .38, .1, 'z', nbu=8, rbu=.035)
        k.bich('thep', dx, 8.0, 0, .36, .1, 'y', nbu=8, rbu=.035)
        k.bich('thep', dx, cy + r + .1, 0, .42, .12, 'y', nbu=8, rbu=.04)
    # tai nâng, ống xả khí, biển tên
    for sx in (-1.5, 1.5):
        k.hop('toi', sx, cy + r + .15, 0, .5, .3, .12)
    k.tru('thep', 0, cy + r + .35, 0, .22, .6, 'y', n=10)
    k.bich('thep', 0, cy + r + .7, 0, .4, .1, 'y', nbu=6, rbu=.03)
    k.hop('sonToi', 0, cy + .4, r + .05, .9, .5, .05)
    m.prop.update(suong_r_m=r + .05, suong_dai_m=2 * L + .6, suong_y_m=cy)


# ---------------------------------------------------------------- ⑤ bồn tách NH₃ lỏng
def sep(m):
    k = m.chinh
    r = 3.36
    y_lo, y_hi = 1.92, 14.72
    # vỏ: đầu dưới nông, thân 12,8 m, đầu trên elip
    dau_d = chom_prof(r, .33, 10, cao=y_lo, tren=False)[::-1]
    k.quay('son', dau_d + [(r, y_hi), (0, y_hi)], 0, 0, 0, n=48)
    k.quay('son', [(0, y_hi), (r, y_hi)] + chom_prof(r, .45, 10, cao=y_hi)[1:], 0, 0, 0, n=48)
    for yy in (4.2, 8.4, 12.6):  # đai gia cường
        k.vong('thep', 0, yy, 0, r + .05, .08, 'y', n=48, m=6)
    k.vong('thep', 0, y_lo, 0, r + .06, .1, 'y', n=48, m=6)
    k.vong('thep', 0, y_hi, 0, r + .06, .1, 'y', n=48, m=6)
    # bốn chân thép có tấm đế, bệ bê tông
    for cx, cz in ((-2, -2), (2, -2), (-2, 2), (2, 2)):
        k.hop('toi', cx, 1.1, cz, .34, 2.2, .34)
        k.hop('toi', cx, 2.3, cz, .6, .1, .6)
        k.hop('betong', cx, .08, cz, 1.2, .16, 1.2)
        k.hop('toi', cx, .2, cz, .7, .08, .7)
    for a, b in ((-2, 2),):
        for (x1, z1, x2, z2) in ((-2, -2, 2, -2), (-2, 2, 2, 2), (-2, -2, -2, 2), (2, -2, 2, 2)):
            k.doan('toi', (x1, .5, z1), (x2, 2.0, z2), .05, 6)
            k.doan('toi', (x1, 2.0, z1), (x2, .5, z2), .05, 6)
    # miệng vào tuyến d: bích, miếng gia cường (ống đi vào thân ở x = −3,36)
    k.tru('thep', -r - .04, 3.84, 0, .55, .5, 'x', n=20)
    k.bich('thep', -r - .42, 3.84, 0, .9, .18, 'x', nbu=12, rbu=.05)
    # cổ ra ở đỉnh cho tuyến hồi (tuyến r đi lên từ trong bồn)
    k.tru('thep', 0, 16.4, 0, .62, .7, 'y', n=20)
    k.bich('thep', 0, 16.8, 0, .9, .14, 'y', nbu=12, rbu=.05)
    # cửa người chui + van an toàn trên đầu
    k.tru('thep', 1.5, 15.9, .3, .42, .8, 'y', n=18)
    k.bich('thep', 1.5, 16.32, .3, .68, .12, 'y', nbu=12, rbu=.04)
    # sàn thao tác nửa sau + thang có lồng
    san_cung(k, 0, 12.8, 0, r, 1.3, math.pi + .35, TAU - .35, n=18)
    thang_goc(k, 0, 0, r, math.pi + .1, .3, 13.9)
    # bình mực (cửa kính dọc): hai cổ nối từ thân, khung thép; kính do khối Sep_CuaKinh
    zs = math.sqrt(r * r - 1.0)
    zb = zs + .38
    for yy in (3.3, 9.4):
        k.tru('thep', 1.0, yy, zs + .2, .16, .6, 'z', n=10)
        k.tru('thep', 1.0, yy, zb, .24, .2, 'z', n=14)
    k.hop('toi', 1.0, 6.35, zb + .06, .94, 6.6, .18)  # thân bình mực
    ck = m.them_khoi('Sep_CuaKinh', pivot=(1.0, 3.3, zb + .24), dong=True, prop={'kinh_rong_m': .6, 'kinh_cao_m': 6.1})
    # khung cửa kính (thép) bao tấm kính tối; gốc = tâm đáy kính, mặt trước z = gốc
    ck.hop('thep', 1.0, 3.3 - .1, zb + .24 - .06, .9, .2, .14)
    ck.hop('thep', 1.0, 3.3 + 6.1 + .1, zb + .24 - .06, .9, .2, .14)
    for sx in (-1, 1):
        ck.hop('thep', 1.0 + sx * .38, 3.3 + 3.05, zb + .24 - .06, .14, 6.1, .14)
    ck.hop('kinhToi', 1.0, 3.3 + 3.05, zb + .24 - .11, .62, 6.1, .04)
    for yy in np.linspace(3.5, 9.2, 6):  # vạch chia
        ck.hop('thep', 1.0 + .36, yy, zb + .24 - .02, .04, .05, .05)
    k.tru('do', 1.0, 3.0, zb + .1, .12, .3, 'x', n=8)  # van xả đáy
    m.moc.append(('Moc_Sep_KinhTam', (1.0, 3.3 + 3.05, zb + .24)))
    m.prop.update(kinh_rong_m=.6, kinh_cao_m=6.1, kinh_day_y_m=3.3, kinh_z_m=zb + .24, kinh_x_m=1.0)


# ---------------------------------------------------------------- trạm van tuần hoàn
def loop(m):
    k = m.chinh
    # bệ bê tông, khung đế thép
    k.hop('betong', 0, .3, 1.0, 4.8, .6, 4.6)
    k.hop('toi', 0, .66, 1.0, 4.4, .12, 4.2)
    # bơm ly tâm: vỏ xoắn trục z, động cơ điện nối sau, chân
    k.quay('luc', [(0, -.45), (1.0, -.45), (1.0, .45), (0, .45)], 0, 1.9, 1.0, n=32, M=M_truc('z'))
    k.vong('thep', 0, 1.9, 1.45, 1.0, .06, 'z', n=32, m=6)
    k.tru('luc', 0, 1.9, 1.45, .45, .2, 'z', n=18)
    k.tru('xanh', 0, 1.9, 2.55, .78, 1.7, 'z', n=28)
    for i in range(7):
        k.vong('xanh', 0, 1.9, 1.85 + i * .22, .8, .045, 'z', n=28, m=5)
    k.hop('xanh', 0, 2.95, 2.5, .6, .35, .5)
    k.hop('toi', 0, 1.0, 1.7, 1.4, .5, 2.2)
    # ống nhánh qua bơm: hút từ x = −1,9, xả về x = +1,9 (màu tuần hoàn, đặc)
    k.ong_co('ong_th_dac', [(-1.9, 3.36, 0), (-1.9, 3.36, 1.0), (-1.9, 1.9, 1.0), (-1.0, 1.9, 1.0)], .22, bich=False)
    k.ong_co('ong_th_dac', [(0, 2.9, 1.0), (0, 3.9 - .2, 1.0), (1.9, 3.9 - .2, 1.0), (1.9, 3.36, 1.0), (1.9, 3.36, 0)], .22, bich=False)
    k.tru('thep', -1.0, 1.9, 1.0, .25, .4, 'x', n=14)
    k.bich('thep', -1.0 + .1, 1.9, 1.0, .5, .1, 'x', nbu=8, rbu=.035)
    k.tru('thep', 0, 2.75, 1.0, .25, .3, 'y', n=14)
    # van chặn trên đường chính tại x = +3,4 (tay van Loop_Van tách riêng)
    bau_van(k, 3.4, 3.36, 0, 'x', r=.42)
    vz = m.them_khoi('Loop_Van', pivot=(3.4, 5.35, 0), dong=True)
    tay_van(vz, 3.4, 5.35, 0, .6, 'luc', .055, 4)
    m.moc.append(('Moc_Loop_Van', (3.4, 5.35, 0)))
    # hai van chặn nhỏ ở đầu bơm
    m.prop.update(van_R_m=.6)


# ---------------------------------------------------------------- trạm điều khiển
def panel(m):
    """Trạm điều khiển 4 × 3 × 3 m có mái che. Dời lùi 1,2 m (oz) khỏi gốc AT để mái và bàn điều khiển không chạm ống tuần hoàn chạy ở z = +3,2 m
    ngay cả khi web xoay cả món −0,35 rad quanh gốc (giao_an.js: ry −0,35)."""
    k = m.chinh
    w, h, d, oz = 4.0, 3.0, 3.0, -1.2
    k.hop('betong', 0, .08, .5 + oz, 4.8, .16, 4.4)
    k.hop('son', 0, .16 + h / 2, oz, w, h, d)  # thân trạm
    k.hop('toi', 0, .22, oz, w + .1, .14, d + .1)  # chân trạm
    # mái che nhô ra phía trước + hai cột
    k.hop('toi', 0, h + .35, oz + .45, w + .8, .16, d + 1.6)
    k.hop('toi', 0, h + .25, oz + .45, w + .6, .1, d + 1.4)
    for sx in (-1, 1):
        k.hop('toi', sx * (w / 2 + .25), 1.8, oz + d / 2 + .1, .16, 3.0, .16)
    # bàn điều khiển nghiêng nhô ra từ tường trước
    k.hop('sonToi', 0, 1.15, oz + d / 2 + .5, 3.4, 1.9, .9)
    k.hop('toi', 0, .5, oz + d / 2 + .48, 3.5, .35, 1.0)
    # cửa bên, ô thông gió, đèn, cột thu lôi
    k.hop('toi', w / 2 + .03, 1.7, oz - .4, .06, 2.2, 1.0)
    k.hop('vang', w / 2 + .08, 1.7, oz, .05, .35, .08)
    for i in range(6):
        k.hop('toi', -w / 2 - .03, 2.3 + i * .12, oz - .5, .06, .06, 1.2)
    k.tru('do', -1.4, h + .6, oz, .2, .35, 'y', n=10)
    k.tru('thep', 1.4, h + 1.4, oz - .8, .04, 2.4, 'y', n=6)
    k.hop('toi', 1.9, h + .6, oz - 1.1, .4, .3, .4)
    # mặt bàn điều khiển nghiêng: web vẽ nút, thanh tiến độ, chữ (khối riêng, xoay theo mặt bàn)
    pz = oz + d / 2 + .98
    fz = m.them_khoi('Panel_MatBang', pivot=(0, 1.95, pz), rot=(-.32, 0, 0), dong=True, prop={'mat_rong_m': 3.2, 'mat_cao_m': 2.3})
    fz.hop('toi', 0, 1.95, pz, 3.2, 2.3, .08)
    m.moc.append(('Moc_Panel_Mat', (0, 1.95, pz)))
    m.prop.update(mat_rong_m=3.2, mat_cao_m=2.3, mat_nghieng_rad=-.32)
