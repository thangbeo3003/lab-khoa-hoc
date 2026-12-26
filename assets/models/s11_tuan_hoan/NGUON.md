# Nguồn hình bài BIO11-23

| Tệp | Nguồn | Giấy phép |
|---|---|---|
| `tim_nguoi.*` | "Beating-heart" của jalmer (Sketchfab, https://sketchfab.com/3d-models/d9845afb1ee64ad094adc96320c67d98), bản sửa từ "Beating Heart" của Dreamwasabducted (https://skfb.ly/owVVo). Đã đổi: bỏ vân, hàn đỉnh, tách và đặt tên 15 mảnh | CC BY 4.0 |
| `tim_ca.*`, `tim_ech.*`, `tim_con_trung.*` | Tự dựng bằng `tools/dung_tim_dong_vat.py`. Hình minh hoạ theo sơ đồ, không đo từ mẫu thật | của dự án |

Chuyển động (23/12, `tools/nhip_tim.py`): thất co và van của tim người lấy từ hoạt cảnh có sẵn của mẫu trên, có phóng thêm; nhĩ co là phần tự thêm. Tim cá, ếch, côn trùng tự dựng. Mỗi `.glb` có ba hình đích `nhi`, `that`, `van`; `_nhip.webp` là 12 ảnh của một nhịp cho bản 2D.

Ảnh `.webp` và `_mat_na.png` chiếu từ chính tệp 3D bằng `tools/anh_2d_tim.py`.

Chất liệu (23/12):
- `tim_nguoi_ngoai.glb`, `tim_nguoi_ngoai_mau.webp`, `tim_nguoi_ngoai_noi.webp`: quả tim người nguyên vẹn, "Realistic Human Heart" của neshallads trên Sketchfab (https://sketchfab.com/3d-models/3f8072336ce94d18b3d0d055a1ece089), giấy phép CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/); đổi tỉ lệ và vị trí, giữ vân của mẫu (`tools/tim_ngoai.py`).
- `tim_nguoi_mau.webp`, `tim_nguoi_noi.webp`: vân màu và vân nổi của tim cắt mở, tự làm và nướng trong Blender (`tools/vat_mau_chat_lieu.py`), không dùng vân của mẫu gốc. `tim_nguoi.glb` từ 23/12 có UV mới; màu vật liệu trong tệp là màu chức năng để web tô.
- Từ 23/12 tối, cả bốn quả tim: `<vật>_mau.webp`, `<vật>_noi.webp` tự nướng (`tools/vat_mau_chat_lieu.py`); `<vật>.webp`, `<vật>_nhip.webp` render từ chính chất liệu đó (`tools/vat_mau_anh_mo.py`); đóng gói bằng `tools/vat_mau_dong_goi.py`. `_mat_na.png` giữ nguyên (tới 26/12).
- 23/12 khuya: `tim_nguoi_ngoai.glb` thêm hai lưới `mach_dong`, `mach_tinh` (mạch vành nổi, sinh bằng `tools/tim_ngoai.py`, minh hoạ, không đo từ mẫu). Vân bốn tim nướng lại (bè cơ, mặt cắt đỏ thịt).
- 26/12: lưới bốn tim dọn lại (`tools/vat_mau_luoi.py`: bỏ mảnh vụn, làm mượt ranh mảnh; van tim cá, ếch hai lá; đắp kín khe chân vách tim ếch). Năm tệp `.glb` nén meshopt (`tools/vat_mau_nen.cjs`, toạ độ giữ số thực; web giải nén bằng `vendor/meshoptimizer`, giấy phép MIT). `_mat_na.png` chỉnh về đúng từng mức đỏ (một mức một mảnh). Tệp mới `tim_nguoi_ngoai.webp`: ảnh 2D của quả tim nguyên, render từ `tim_nguoi_ngoai.glb` (mẫu "Realistic Human Heart" của neshallads, CC BY 4.0, link ở trên) bằng `tools/vat_mau_anh_vo.py`.
