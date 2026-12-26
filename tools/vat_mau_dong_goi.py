"""BỘ MÁY VẬT MẪU · đóng gói hình của một bài từ SSD sang app: vân màu (đã nhân bóng hốc) + vân nổi + GLB cho 3D, ảnh chính diện + dải 12 ảnh một chu kì cho 2D.
/usr/bin/python3 tools/vat_mau_dong_goi.py --bai=tim_chung [3d] [2d] [ngoai] [tên vật …] [--ra=<thư mục>]
(không ghi gì thì làm cả ba phần, mọi vật của bài; ngoai = vỏ ngoài T.VO). Tệp cũ trong app được chép sang SSD sao_luu/ trước khi ghi đè. --ra: ghi sang thư mục khác để so, không đụng app."""
import importlib
import json
import shutil
import subprocess
import sys
import time
import types
from pathlib import Path

from PIL import Image, ImageChops

sys.path.insert(0, str(Path(__file__).resolve().parent)); sys.modules.setdefault('bpy', types.ModuleType('bpy')); sys.modules.setdefault('mathutils', types.SimpleNamespace(Vector=None))  # bản khai dùng được ngoài Blender
a = sys.argv[1:]; BAI = next((x[6:] for x in a if x.startswith('--bai=')), None); assert BAI, 'thiếu --bai=<mô-đun khai của bài, ví dụ tim_chung>'
T = importlib.import_module(BAI); RA = next((x[5:] for x in a if x.startswith('--ra=')), None); a = [x for x in a if not x.startswith('--')]
KHO = T.KHO / 'vat_mau'; APP = Path(RA) if RA else Path(__file__).resolve().parent.parent / 'assets/models' / T.THU_MUC_APP; APP.mkdir(parents=True, exist_ok=True)
LUU = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/sao_luu/%s_truoc_%s' % (T.TEN_SAO_LUU, time.strftime('%d%m_%H%M')))
phan = [p for p in ('3d', '2d', 'ngoai') if p in a] or ['3d', '2d', 'ngoai']; vats = [v for v in a if v in T.VAT] or list(T.VAT); VO = getattr(T, 'VO', None)


def ghi(ten, lam):
    d = APP / ten
    if d.exists(): LUU.mkdir(parents=True, exist_ok=True); shutil.copy2(d, LUU / ten)
    lam(d); print('  %-28s %5d KB' % (ten, d.stat().st_size // 1024))


def mat_na(k):  # mức đỏ về đúng mức gần nhất trong bảng (ảnh render có thể lệch ±1 do rung màu), giữ kênh trong; điểm không khớp mảnh nào thì bỏ
    import numpy as np
    muc = np.array(sorted(int(x) for x in json.loads((k / 'mat_na.json').read_text())['manh'])); a = np.asarray(Image.open(k / 'mat_na.png').convert('RGBA')).copy()
    r = a[..., 0].astype(int); gan = muc[np.abs(r[..., None] - muc).argmin(-1)]; ok = (a[..., 3] > 0) & (np.abs(gan - r) <= 3)
    a[..., 0] = np.where(ok, gan, 0); a[..., 1] = a[..., 2] = 0; a[..., 3] = np.where(ok, 255, 0); return Image.fromarray(a, 'RGBA')


def nen(nguon):  # GLB cho web luôn qua máy nén (tools/vat_mau_nen.cjs); tệp chưa nén nằm lại ở SSD
    def lam(d):
        r = subprocess.run(['node', str(Path(__file__).resolve().parent / 'vat_mau_nen.cjs'), str(nguon), str(d)], capture_output=True, text=True); print('   ', (r.stdout.strip().splitlines() or [r.stderr.strip()[-200:]])[-1])
        if r.returncode: raise SystemExit('nén trượt: %s' % nguon)
    return lam


if 'ngoai' in phan and VO:  # vỏ ngoài: giữ vân của mẫu, chỉnh gamma và độ đậm màu cho hợp nền (số ở T.VO)
    import numpy as np
    k = KHO / VO['vat']; print(VO['tep'])
    x = np.asarray(Image.open(k / 'ngoai_mau.png').convert('RGB'), np.float32) / 255; x = x ** VO['gamma']; xam = x.mean(axis=2, keepdims=True); x = np.clip(xam + (x - xam) * VO['dam'], 0, 1)
    ghi(VO['tep'] + '_mau.webp', lambda d: Image.fromarray((x * 255).astype('uint8')).save(d, quality=86, method=6))
    ghi(VO['tep'] + '_noi.webp', lambda d: Image.open(k / 'ngoai_noi.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(d, quality=88, method=6))
    ghi(VO['tep'] + '.glb', nen(k / (VO['tep'] + '.glb')))
    if (k / 'ngoai_2d.png').exists(): ghi(VO['tep'] + '.webp', lambda d: Image.open(k / 'ngoai_2d.png').convert('RGBA').save(d, quality=90, method=6))  # vỏ ngoài cho bản 2D, cùng khung với ảnh mặt cắt
for v in vats if '3d' in phan or '2d' in phan else []:
    k = KHO / v; print(v)
    if '3d' in phan:
        mau = Image.open(k / 'mau.png').convert('RGB'); ao = Image.open(k / 'ao.png').convert('L').point(lambda x: int(255 * (0.30 + 0.70 * (x / 255) ** 0.8)))
        ghi(v + '_mau.webp', lambda d: ImageChops.multiply(mau, Image.merge('RGB', (ao, ao, ao))).save(d, quality=84, method=6))
        ghi(v + '_noi.webp', lambda d: Image.open(k / 'noi.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(d, quality=88, method=6))
        ghi(v + '.glb', nen(k / (v + '_mo.glb')))
    if '2d' in phan:
        ghi(v + '.webp', lambda d: Image.open(k / 'mo_2d.png').convert('RGBA').save(d, quality=90, method=6))
        ghi(v + '_mat_na.png', lambda d: mat_na(k).save(d, optimize=True))  # mỗi mảnh một mức đỏ; bảng ở mat_na.js
        dai = Image.new('RGBA', (2400, 1800), (0, 0, 0, 0))  # 12 ảnh của một nhịp, xếp 4 × 3, mỗi ô 600
        for i in range(12): dai.paste(Image.open(k / ('mo_nhip_%02d.png' % i)).convert('RGBA').resize((600, 600), Image.LANCZOS), (600 * (i % 4), 600 * (i // 4)))
        ghi(v + '_nhip.webp', lambda d: dai.save(d, quality=86, method=6))
if '2d' in phan and not RA:  # bảng mặt nạ của mọi vật trong bài: mức đỏ → tên mảnh; cao = chiều cao vật khi cạnh dài = 1
    bang = {v: json.loads((KHO / v / 'mat_na.json').read_text()) for v in T.VAT}; d = Path(__file__).resolve().parent.parent / T.TEP_MAT_NA
    d.write_text('// Tự sinh từ tools/vat_mau_dong_goi.py (mặt nạ do tools/anh_2d_tim.py chiếu): mức đỏ trong ảnh mặt nạ → tên mảnh; cao = chiều cao vật khi cạnh dài = 1.\nexport const MAT_NA = %s;\n' % json.dumps(bang, ensure_ascii=False), encoding='utf-8'); print('  bảng mặt nạ →', T.TEP_MAT_NA)
print('sao lưu tệp cũ:', LUU if LUU.exists() else 'không có tệp nào bị ghi đè')
