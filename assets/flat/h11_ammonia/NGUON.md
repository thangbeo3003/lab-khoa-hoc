# Nguồn ảnh 2D CHEM11-04 · Nhà máy tổng hợp NH₃ (04/12/2026)

Theo LOGIC_FINAL_SA_BAN mục 3b (chủ 04/12 "Làm bản thật"): ảnh 2D chiếu chính diện từ CHÍNH cảnh 3D, không ghép ảnh kho.

| Tệp | Là gì |
|---|---|
| `vo_dong.webp` | Toàn cảnh, vỏ tháp đóng |
| `vo_mo.webp` | Cùng máy quay, nửa vỏ trước tháp xoay −1,95 rad (như web) thấy 3 tầng Fe |
| `moc_anh.json` | Toạ độ ảnh (2000 × 1200) của kim đồng hồ, van, cửa kính bồn, tầng Fe, tủ điều khiển, đường ống `Moc_Ong_*`, vùng chạm, neo chip; tên trùng tên phần trong GLB |

- Dựng lại: từ `app/`, `bash tools/chay_blender.sh tools/render_ammonia_2d.py` (thêm `--thu` để xem nhanh, `--cycles` nếu EEVEE không chạy). Tập lệnh nhập đúng hai GLB web dùng (`assets/models/h11_ammonia/`), trời HDR Kloofendal + nắng như ảnh kiểm của bài, máy quay trực giao nâng 18°, EEVEE 64 mẫu.
- Chạy lại cho ra `moc_anh.json` trùng từng byte (đã soát md5 04/12); ảnh WEBP lệch vài byte do nhiễu lấy mẫu, hình không đổi.
- Bản gốc PNG và tệp `.blend` của lượt render: SSD `DINO_render/lab_khoa_hoc/blender_nha_may_ammonia/anh_2d_0412/`.
- Đổi GLB 3D (dời món, đổi màu) thì chạy lại tập lệnh: 2D tự theo, mã không phải sửa toạ độ.
- Bản 2D cũ (ảnh kho LAB-014 ghép trên nền phẳng): `&so-do=cu`, mã `src/lessons/h11_ammonia/so_do_2d_cu.js`.
