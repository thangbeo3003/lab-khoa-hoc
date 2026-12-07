#!/usr/bin/env python3
"""Dựng thư viện chất liệu dùng chung cho mọi sa bàn từ tài sản đã có nguồn (DEFINE_CHAT_LIEU mục 2c, 02/12/2026; thêm ba vai CC0 03/12/2026).

Chủ 02/12: "còn vật liệu-chất liệu nữa mà-đâu chỉ bối cảnh". Một vai một bộ ảnh vân cho mọi sa bàn;
ảnh màu của vai là vân XÁM TRUNG TÍNH (sáng trung bình khoảng 0,9, bão hoà dưới 0,05) để tô theo màu sơn của từng món.

Nguồn: (1) GLB của bài 12-38 (chủ đã nghiệm thu) cho thép sơn; (2) ba bộ Poly Haven CC0 bản 2K đã tải về SSD
(chủ 03/12 "Tải đi"): bê tông, gạch chịu lửa, thép trần. Không tải gì từ mạng.
Dùng (chạy từ app/):  /usr/bin/python3 tools/lam_thu_vien_chat_lieu.py [--chi-cc0]
Ra (assets/models/chung/chat_lieu/):
  thep_son_van.jpg, thep_son_nham.png                         (từ GLB 12-38, như 02/12)
  <bộ>_van.jpg  · ảnh màu: vân xám trung tính 1024 px, JPEG một kênh
  <bộ>_nham.jpg · độ nhám 512 px, JPEG 4:4:4 ba kênh theo kiểu glTF (R = 1, G = nhám, B = 1 → độ kim loại = hệ số của vai)
  <bộ>_phap.jpg · pháp tuyến kiểu OpenGL (+Y lên, đúng quy ước glTF) 1024 px
  thu_vien.json · cỡ thật của một ô ảnh (mét), sáng trung bình tuyến tính của ảnh màu (để bù sáng), độ nhám trung bình, độ mạnh pháp tuyến
Cỡ 1024 (không 2048): ở sa bàn một ô ảnh 1–3 m chỉ chiếm vài chục điểm ảnh trên màn hình, 2048 không thấy khác mà gấp bốn dung lượng;
GLB của bài phải giữ ≤ 6 MB (GUIDE_SA_BAN 3a.4). Độ nhám 512 vì là vân mịn, không có nét.
"""
import io
import json
import pathlib
import struct
import sys

import numpy as np
from PIL import Image

GOC = pathlib.Path(__file__).resolve().parent.parent
NGUON_GLB = GOC / 'assets/models/h12_nhiet_luyen/than_lo_cao.glb'
NGUON_CC0 = pathlib.Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/goc_chat_lieu_polyhaven')
RA = GOC / 'assets/models/chung/chat_lieu'
SANG_TB = 0.95  # sáng trung bình của vân xám thép sơn (luật 3; giữ như bản 02/12 đã duyệt)
TUONG_PHAN = 0.5  # giữ một nửa độ tương phản của tấm thép gỉ gốc: thép sơn nhà máy bẩn nhẹ, không loang như đá (soát ảnh cận Ammonia 02/12)
LUMA = np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)

# Ba vai mới (03/12). co_m: cỡ thật một ô ảnh (Poly Haven ghi trên trang bộ ảnh). sang: sáng trung bình sRGB của vân xám (luật 3: khoảng 0,9).
# tuong_phan: phần độ tương phản độ sáng giữ lại. phap_manh: độ mạnh pháp tuyến gợi ý (normalTexture.scale).
BO_CC0 = {
    'be_tong': {'goc': 'concrete_floor_worn_001', 'co_m': 3.0, 'sang': 0.90, 'tuong_phan': 0.6, 'phap_manh': 1.0,
                'vai': 'Bê tông (bệ, sân, móng, nền nhà máy)'},
    'gach_chiu_lua': {'goc': 'factory_brick', 'co_m': 1.5, 'sang': 0.90, 'tuong_phan': 0.9, 'phap_manh': 1.0,
                      'vai': 'Gạch chịu lửa (ống khói gạch, lót lò)'},
    'thep_tran': {'goc': 'green_metal_rust', 'co_m': 1.0, 'sang': 0.90, 'tuong_phan': 0.6, 'phap_manh': 0.5,
                  'vai': 'Thép trần (ống nhánh, mặt bích, trục, giá đỡ không sơn)'},
}
NHAM_TB = 0.90  # độ nhám trung bình của ảnh nhám ba vai mới; hệ số nhám của vai = nhám vai / NHAM_TB (≤ 1)


def anh_trong_glb(duong, ten):
    b = duong.read_bytes()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    binb = b[20 + n + 8:]
    for im in j['images']:
        if im.get('name') == ten:
            v = j['bufferViews'][im['bufferView']]
            s = v.get('byteOffset', 0)
            return Image.open(io.BytesIO(binb[s:s + v['byteLength']]))
    raise SystemExit(f'không thấy ảnh {ten} trong {duong.name}')


def tuyen(a):
    return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)


def do_anh(duong):
    """Đo một ảnh màu đã ghi: sáng TB (trung bình kênh lớn nhất, sRGB 0..1), bão hoà TB (HSV), sáng TB tuyến tính."""
    a = np.asarray(Image.open(duong).convert('RGB')).astype(np.float32) / 255.0
    mx, mn = a.max(-1), a.min(-1)
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return {'sang_tb': round(float(mx.mean()), 3), 'bao_hoa_tb': round(float(s.mean()), 4), 'sang_tuyen_tb': round(float(tuyen(a).mean()), 4),
            'lech_chuan': round(float(mx.std()), 3)}


def thep_son():
    # 1. Vân thép sơn: ảnh màu "Rusty Metal Sheet" của thân lò → độ sáng → kéo trung bình về 0,95, giữ độ tương phản của vết bẩn, gỉ
    mau = np.asarray(anh_trong_glb(NGUON_GLB, 'thep_son_diff').convert('RGB')).astype(np.float32) / 255.0
    sang = mau @ LUMA
    van = np.clip(SANG_TB + (sang - sang.mean()) / sang.mean() * SANG_TB * TUONG_PHAN, 0, 1)
    Image.fromarray((van * 255 + 0.5).astype(np.uint8)).convert('RGB').save(RA / 'thep_son_van.jpg', quality=90)
    # 2. Độ nhám: kênh xanh lá của ảnh ARM (glTF: R che bóng, G nhám, B kim loại) → chia trung bình để hệ số nhám của từng vai vẫn đúng nghĩa
    arm = np.asarray(anh_trong_glb(NGUON_GLB, 'thep_son_arm').convert('RGB')).astype(np.float32) / 255.0
    g = arm[..., 1]
    nham = np.clip(g / g.mean() * 0.95, 0, 1)
    Image.fromarray((nham * 255 + 0.5).astype(np.uint8)).save(RA / 'thep_son_nham.png', optimize=True)
    print(f'thep_son_van.jpg: sáng TB {van.mean():.2f}, lệch chuẩn {van.std():.3f} · thep_son_nham.png: TB {nham.mean():.2f}, lệch chuẩn {nham.std():.3f}')


def bo_cc0(ten, c):
    """Một bộ Poly Haven 2K → ba ảnh thư viện. Ảnh màu: chỉ lấy ĐỘ SÁNG (Rec. 709) → bão hoà 0 (xám trung tính), kéo trung bình về c['sang']."""
    g = NGUON_CC0 / c['goc']
    if not g.is_dir():
        raise SystemExit(f'thiếu ảnh gốc {g} (SSD chưa gắn?): dừng')
    # ảnh màu: thu 2048 → 1024 trên giá trị sRGB, rồi bỏ màu
    im = Image.open(g / f"{c['goc']}_diff_2k.jpg").convert('RGB').resize((1024, 1024), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255.0
    sang = a @ LUMA
    van = np.clip(c['sang'] + (sang - sang.mean()) / sang.mean() * c['sang'] * c['tuong_phan'], 0, 1)
    Image.fromarray((van * 255 + 0.5).astype(np.uint8)).save(RA / f'{ten}_van.jpg', quality=88, optimize=True)
    # độ nhám: ảnh xám → 512, chia trung bình về NHAM_TB; R = B = 1 để ảnh dùng thẳng làm metallicRoughnessTexture của glTF
    r = np.asarray(Image.open(g / f"{c['goc']}_rough_2k.jpg").convert('L').resize((512, 512), Image.LANCZOS)).astype(np.float32) / 255.0
    nham = np.clip(r / r.mean() * NHAM_TB, 0, 1)
    n8 = (nham * 255 + 0.5).astype(np.uint8)
    full = np.full_like(n8, 255)
    Image.fromarray(np.stack([full, n8, full], -1)).save(RA / f'{ten}_nham.jpg', quality=90, subsampling=0, optimize=True)  # JPEG 4:4:4 (không trộn kênh): nhỏ hơn PNG ba lần, giữ ngân sách GLB
    # pháp tuyến: OpenGL (+Y) như glTF; thu 1024 rồi chuẩn hoá lại độ dài vectơ
    p = np.asarray(Image.open(g / f"{c['goc']}_nor_gl_2k.jpg").convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(np.float32) / 255.0 * 2 - 1
    p /= np.maximum(np.linalg.norm(p, axis=-1, keepdims=True), 1e-6)
    Image.fromarray(((p * 0.5 + 0.5) * 255 + 0.5).clip(0, 255).astype(np.uint8)).save(RA / f'{ten}_phap.jpg', quality=88, optimize=True)
    d = do_anh(RA / f'{ten}_van.jpg')
    ket = {'vai': c['vai'], 'nguon': f"Poly Haven · {c['goc']} (CC0) · https://polyhaven.com/a/{c['goc']}", 'co_m': c['co_m'], 'phap_manh': c['phap_manh'],
           'nham_tb': round(float(nham.mean()), 3), **d,
           'kb': {k: round((RA / f'{ten}_{k}').stat().st_size / 1024) for k in ('van.jpg', 'nham.jpg', 'phap.jpg')}}
    print(f"{ten}: ảnh màu sáng TB {d['sang_tb']}, bão hoà TB {d['bao_hoa_tb']}, sáng tuyến tính TB {d['sang_tuyen_tb']}, lệch chuẩn {d['lech_chuan']} · "
          f"nhám TB {ket['nham_tb']} · {ket['kb']} kB")
    return ket


def main():
    RA.mkdir(parents=True, exist_ok=True)
    if '--chi-cc0' not in sys.argv:
        thep_son()
    tv = {'ghi_chu': 'Do tools/lam_thu_vien_chat_lieu.py ghi. Dùng ở tools/ammonia_kit.py (Blender) và đối chiếu số ở src/kit/chat_lieu.js (THU_VIEN_BO).',
          'nham_tb': NHAM_TB, 'thep_son': {'van': 'thep_son_van.jpg', 'nham': 'thep_son_nham.png', **do_anh(RA / 'thep_son_van.jpg')}}
    for ten, c in BO_CC0.items():
        tv[ten] = {'van': f'{ten}_van.jpg', 'nham': f'{ten}_nham.jpg', 'phap': f'{ten}_phap.jpg', **bo_cc0(ten, c)}
    print(f"thep_son_van.jpg (đo lại): sáng TB {tv['thep_son']['sang_tb']}, bão hoà TB {tv['thep_son']['bao_hoa_tb']}")
    (RA / 'thu_vien.json').write_text(json.dumps(tv, ensure_ascii=False, indent=1), encoding='utf-8')


if __name__ == '__main__':
    main()
