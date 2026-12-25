"""Đóng gói hình bốn quả tim bài 11-23 từ SSD sang app: vân màu (đã nhân bóng hốc) + vân nổi + GLB cho 3D, ảnh mặt cắt + dải 12 ảnh nhịp cho 2D.
/usr/bin/python3 tools/tim_dong_goi.py [3d] [2d] [ngoai] [tim_ca …]   (không ghi gì thì làm cả ba phần, cả bốn tim; ngoai = quả tim người nguyên). Tệp cũ trong app được chép sang SSD sao_luu/ trước khi ghi đè."""
import shutil
import sys
import time
from pathlib import Path

from PIL import Image, ImageChops

KHO = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/kho_sinh_20261222/vat_mau'); APP = Path(__file__).resolve().parent.parent / 'assets/models/s11_tuan_hoan'
LUU = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/sao_luu/tim_11-23_truoc_%s' % time.strftime('%d%m_%H%M'))
a = sys.argv[1:]; phan = [p for p in ('3d', '2d', 'ngoai') if p in a] or ['3d', '2d', 'ngoai']; vats = [v for v in a if v.startswith('tim_')] or ['tim_nguoi', 'tim_ca', 'tim_ech', 'tim_con_trung']


def ghi(ten, lam):
    d = APP / ten
    if d.exists(): LUU.mkdir(parents=True, exist_ok=True); shutil.copy2(d, LUU / ten)
    lam(d); print('  %-28s %5d KB' % (ten, d.stat().st_size // 1024))


if 'ngoai' in phan:  # quả tim nguyên: vân của mẫu, nâng vùng tối và độ đậm màu cho hợp nền tối
    import numpy as np
    k = KHO / 'tim_nguoi'; print('tim_nguoi_ngoai')
    x = np.asarray(Image.open(k / 'ngoai_mau.png').convert('RGB'), np.float32) / 255; x = x ** .95; xam = x.mean(axis=2, keepdims=True); x = np.clip(xam + (x - xam) * 1.25, 0, 1)
    ghi('tim_nguoi_ngoai_mau.webp', lambda d: Image.fromarray((x * 255).astype('uint8')).save(d, quality=86, method=6))
    ghi('tim_nguoi_ngoai_noi.webp', lambda d: Image.open(k / 'ngoai_noi.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(d, quality=88, method=6))
    ghi('tim_nguoi_ngoai.glb', lambda d: shutil.copy2(k / 'tim_nguoi_ngoai.glb', d))
for v in vats if '3d' in phan or '2d' in phan else []:
    k = KHO / v; print(v)
    if '3d' in phan:
        mau = Image.open(k / 'mau.png').convert('RGB'); ao = Image.open(k / 'ao.png').convert('L').point(lambda x: int(255 * (0.30 + 0.70 * (x / 255) ** 0.8)))
        ghi(v + '_mau.webp', lambda d: ImageChops.multiply(mau, Image.merge('RGB', (ao, ao, ao))).save(d, quality=84, method=6))
        ghi(v + '_noi.webp', lambda d: Image.open(k / 'noi.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(d, quality=88, method=6))
        ghi(v + '.glb', lambda d: shutil.copy2(k / (v + '_mo.glb'), d))
    if '2d' in phan:
        ghi(v + '.webp', lambda d: Image.open(k / 'mo_2d.png').convert('RGBA').save(d, quality=90, method=6))
        dai = Image.new('RGBA', (2400, 1800), (0, 0, 0, 0))  # 12 ảnh của một nhịp, xếp 4 × 3, mỗi ô 600
        for i in range(12): dai.paste(Image.open(k / ('mo_nhip_%02d.png' % i)).convert('RGBA').resize((600, 600), Image.LANCZOS), (600 * (i % 4), 600 * (i // 4)))
        ghi(v + '_nhip.webp', lambda d: dai.save(d, quality=86, method=6))
print('sao lưu tệp cũ:', LUU if LUU.exists() else 'không có tệp nào bị ghi đè')
