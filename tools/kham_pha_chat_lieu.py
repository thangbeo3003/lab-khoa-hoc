#!/usr/bin/env python3
"""Thêm hai bộ vân kim loại vào thư viện chất liệu chung cho Lab khám phá 3D (25/12/2026).

Thư viện (tools/lam_thu_vien_chat_lieu.py) có thép sơn, thép trần nhà máy, bê tông, gạch; chưa có nhôm đúc cát và kim loại tiện.
Hai bộ này SINH BẰNG CÔNG THỨC (nhiễu lọc theo tần số, tự lặp mép), không lấy ảnh nào, nên không cần ghi công.
Cùng quy ước với thư viện: _van xám trung tính, _nham kiểu glTF (R = 1, G = nhám, B = 1), _phap kiểu OpenGL.

Dùng (chạy từ app/):  /usr/bin/python3 tools/kham_pha_chat_lieu.py
Chỉ THÊM khoá vào thu_vien.json, không đụng khoá cũ. Lưu ý: lam_thu_vien_chat_lieu.py ghi đè cả thu_vien.json, chạy lại nó thì chạy lại tệp này sau đó.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

RA = Path(__file__).resolve().parent.parent / 'assets/models/chung/chat_lieu'
N = 512
rng = np.random.default_rng(110)


def nhieu(bx, by, dai=0.6):
    """Nhiễu lặp mép có bước sóng quanh (bx, by) điểm ảnh; dai: độ rộng dải tần (lớn = lẫn nhiều cỡ)."""
    fx, fy = np.meshgrid(np.fft.fftfreq(N), np.fft.fftfreq(N))
    f = np.hypot(fx * bx, fy * by)
    loc = np.exp(-(np.log(np.maximum(f, 1e-6)) ** 2) / (2 * dai ** 2))
    loc[0, 0] = 0
    a = np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * loc).real
    return a / a.std()


def ghi(ten, cao, nham, van, co_m, phap_manh, vai, doc):
    """cao: độ cao (đơn vị điểm ảnh); nham, van: ảnh 0..1."""
    gx = (np.roll(cao, -1, 1) - np.roll(cao, 1, 1)) / 2
    gy = (np.roll(cao, -1, 0) - np.roll(cao, 1, 0)) / 2
    n = np.stack([-gx, gy, np.ones_like(cao)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    b8 = lambda a: (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)
    Image.fromarray(b8(n * 0.5 + 0.5)).save(RA / f'{ten}_phap.jpg', quality=88, optimize=True)
    Image.fromarray(b8(van)).save(RA / f'{ten}_van.jpg', quality=86, optimize=True)
    g = b8(nham)
    f = np.full_like(g, 255)
    Image.fromarray(np.stack([f, g, f], -1)).save(RA / f'{ten}_nham.jpg', quality=88, subsampling=0, optimize=True)
    a = np.asarray(Image.open(RA / f'{ten}_van.jpg')).astype(np.float32) / 255
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    return {'van': f'{ten}_van.jpg', 'nham': f'{ten}_nham.jpg', 'phap': f'{ten}_phap.jpg', 'vai': vai, 'nguon': 'Sinh bằng công thức · tools/kham_pha_chat_lieu.py (của Lab)',
            'co_m': co_m, 'phap_manh': phap_manh, 'nham_tb': round(float(np.clip(nham, 0, 1).mean()), 3), 'sang_tb': round(float(a.mean()), 3), 'bao_hoa_tb': 0.0,
            'sang_tuyen_tb': round(float(lin.mean()), 4), 'lech_chuan': round(float(a.std()), 3),
            'kb': {k: round((RA / f'{ten}_{k}').stat().st_size / 1024) for k in ('van.jpg', 'nham.jpg', 'phap.jpg')}, 'ghi_chu': doc}


def main():
    # Nhôm đúc cát: hạt cát lõm nông cỡ 0,4–1 mm (ô ảnh 40 mm = 512 điểm), thêm vệt loang rất nhẹ
    hat = nhieu(7, 7, .28)
    min_ = nhieu(4, 4, .4)
    loang = nhieu(120, 120, .5)
    cao = np.tanh(hat * .8) * 1.1 + min_ * .28
    van = np.clip(.9 + np.tanh(hat) * .008 + loang * .006, 0, 1)
    nham = np.clip(.9 + loang * .014 - np.tanh(hat) * .016, 0, 1)
    duc = ghi('nhom_duc', cao, nham, van, .04, .55, 'Nhôm đúc cát (vỏ máy, thân xi-lanh, nắp máy)', 'hạt cát 0,4–1 mm; UV chiếu hộp')
    # Kim loại tiện: vết dao chạy theo trục u (chu vi), rất mảnh theo trục v
    vet = nhieu(420, 3.2, .35) * .6 + nhieu(700, 9, .35) * .5
    xuoc = nhieu(160, 2.2, .3)
    cao = vet * .22 + xuoc * .06
    van = np.clip(.92 + vet * .012, 0, 1)
    nham = np.clip(.88 + vet * .055 + xuoc * .03, 0, 1)
    tien = ghi('kim_loai_tien', cao, nham, van, .03, .5, 'Kim loại tiện, mài (pít-tông, trục, đĩa xích, xu-páp)', 'vết dao chạy theo u; UV quấn quanh trục của chi tiết')
    p = RA / 'thu_vien.json'
    tv = json.loads(p.read_text(encoding='utf-8'))
    tv['nhom_duc'], tv['kim_loai_tien'] = duc, tien
    p.write_text(json.dumps(tv, ensure_ascii=False, indent=1), encoding='utf-8')
    for t in (duc, tien):
        print('KQ', t['van'], t['sang_tb'], t['lech_chuan'], t['nham_tb'], t['kb'])


def bo_ma_sat():
    """Bố ma sát (đĩa li hợp, má phanh): sợi ép lẫn vụn kim loại, lỗ rỗ li ti. Chỉ thêm khoá `bo_ma_sat`, không đụng hai bộ trên."""
    global rng
    rng = np.random.default_rng(326)
    hat, soi, vun = nhieu(5, 5, .35), nhieu(26, 4, .35) + nhieu(4, 26, .35), nhieu(9, 9, .22)
    dom = np.clip((vun - 1.55) * 1.6, 0, 1)  # vụn kim loại sáng, thưa
    ro = np.clip((-hat - 1.2) * .9, 0, 1)
    van = np.clip(.62 + np.tanh(soi * .5) * .07 + hat * .025 + dom * .34 - ro * .22, 0, 1)
    nham = np.clip(.9 - dom * .35 + ro * .08 + soi * .01, 0, 1)
    cao = hat * .35 + soi * .22 - ro * 1.2
    b = ghi('bo_ma_sat', cao, nham, van, .03, .7, 'Bố ma sát, cao su', 'sợi ép lẫn vụn kim loại; ô ảnh 30 mm')
    p = RA / 'thu_vien.json'
    tv = json.loads(p.read_text(encoding='utf-8'))
    tv['bo_ma_sat'] = b
    p.write_text(json.dumps(tv, ensure_ascii=False, indent=1), encoding='utf-8')
    print('KQ', b['van'], b['sang_tb'], b['nham_tb'], b['kb'])


if __name__ == '__main__':
    import sys
    bo_ma_sat() if '--bo-ma-sat' in sys.argv else main()
