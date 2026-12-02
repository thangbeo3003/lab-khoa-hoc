# Nguồn cảnh 3D CHEM11-04 · Nhà máy tổng hợp NH₃ (bản Blender, 03/12/2026)

Hai tệp: `nha_may_ammonia.glb` (thân thiết bị, ống, phần tách có tên cho web điều khiển) và `boi_canh_ammonia.glb` (đất, đồi xa, sân, đường, rào, cây, nhà kho, xe bồn, người). Dựng bằng `tools/dung_nha_may_ammonia.py --chi-tiet` (gọi `ammonia_chi_tiet.py`, `ammonia_kit.py`, `ammonia_thiet_bi.py`, `ammonia_ong.py`, `ammonia_canh.py`), chạy qua `bash tools/chay_blender.sh`. Bản gốc chưa chỉnh màu, tệp `.blend` và ảnh kiểm ở SSD `DINO_render/lab_khoa_hoc/blender_nha_may_ammonia/chi_tiet_0312/`.

**Thước:** dựng theo MÉT trong Blender; quy đổi sang đơn vị sa bàn (1 đơn vị = 8 m, SA_BAN 10.2) ở đúng một chỗ: mỗi món là nút `Mon_<món>` tỉ lệ 1/8 trong GLB, web nhân `KM = 1/8` khi đọc số mét (`sa_ban.js`). Vị trí giữ nguyên `AT` của bài.

**Kích thước** (đo trong `.blend`, loại số `bai_tu_dat`: Lead đặt theo cỡ thường gặp của nhà máy ammonia, chưa có nguồn số cụ thể):

| Món | Rộng × sâu × cao (m) |
|---|---|
| Hai bồn khí N₂, H₂ (cả cụm, có ống góp) | 12,0 × 7,5 × 15,4 |
| Máy nén | 10,9 × 6,7 × 10,2 |
| Tháp tổng hợp (cả sàn, thang, đế) | 9,8 × 9,0 × 28,3 |
| Thùng hạt Fe | 3,6 × 2,8 × 1,8 |
| Bộ làm lạnh | 12,4 × 5,3 × 9,9 |
| Bồn tách NH₃ lỏng | 8,8 × 8,5 × 16,9 |
| Trạm van tuần hoàn | 6,5 × 4,7 × 5,4 |
| Trạm điều khiển (cả mái che) | 4,8 × 4,7 × 5,6 |

Tam giác: thân 108 nghìn, bối cảnh 145 nghìn.

| Thành phần | Nguồn | Chuyển đổi |
|---|---|---|
| Vân thép sơn của thân thiết bị | Thư viện chung `assets/models/chung/chat_lieu/` (lấy từ [Rusty Metal Sheet](https://polyhaven.com/a/rusty_metal_sheet) của 12-38) | Vân xám tô theo màu sơn từng vai (DEFINE_CHAT_LIEU 2c). Màu chức năng (vàng an toàn, đỏ, kính, ống công nghệ, ống tuần hoàn) không gắn vân. **Bê tông chưa có vân** (chờ chủ duyệt tải bộ vân bê tông): màu phẳng. |
| Cỏ và đất | [Leafy Grass](https://polyhaven.com/a/leafy_grass) (cùng ảnh `co_mat.jpg` của 12-38) | `tools/chinh_mau_glb.py --bai 11-04`: bão hoà × 0,50 như mức D; **sáng × 1,45** (chủ 03/12 "màu sắc đừng tối"). |
| Cây | [Tree Small 02](https://polyhaven.com/a/tree_small_02), [Jacaranda Tree](https://polyhaven.com/a/jacaranda_tree) | Cùng cách dựng của 12-38 (`tree_parts`); tán lá bão hoà × 0,75. |
| Trời (ảnh render Blender) | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Chỉ dùng để render ảnh kiểm. Trời trên web nạp từ `assets/models/chung/` qua `src/kit/troi_ngoai.js`. |
| Đồi xa, sân, đường, rào, nhà kho, xe bồn, người | dựng trong tập lệnh | màu phẳng theo bảng màu nền DEFINE_SA_BAN 14.5 |

Ảnh và mô hình Poly Haven dùng [giấy phép CC0](https://polyhaven.com/license). Không tải thêm gì từ mạng cho bài này.
