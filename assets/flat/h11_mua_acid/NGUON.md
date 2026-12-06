# Nguồn ảnh 2D CHEM11-16 (LOGIC_FINAL_SA_BAN mục 3b, 05/12/2026)

| Tệp | Nguồn | Cách làm lại |
|---|---|---|
| `canh_it_xe.webp`, `canh_nhieu_xe.webp` | Render chính diện (trực giao, nâng 22°) từ **hai GLB của bản 3D** (`assets/models/h11_mua_acid/`): giao thông thấp (ẩn `Xe_2`) và cao. 3600 × 1920 gồm lề cảnh 800/360 px mỗi bên quanh khung chính 2000 × 1200 (3b.7). Khối phố xa (`PhoXa`) ẩn ở ảnh 2D: ảnh trực giao không thu nhỏ vật xa nên khối hộp thành tường che nền; trời máy quay thấy là một màu sáng, ánh sáng từ HDR. | Từ `app/`: `bash tools/chay_blender.sh tools/render_mua_acid_2d.py` (`--thu` xem nhanh) |
| `moc_anh.json` | Xuất cùng lượt: vùng chạm `Mon_*`, hộp `Xe_1..3`, van, phễu, màn pH, neo thẻ `Moc_Ten_*` (cùng neo thẻ 3D), miệng ống khói, ống xả, vùng mây, tám góc khối mưa, cỡ một đơn vị sa bàn. | như trên |
| `khu_ven_ho.webp`, `car_side.webp`, `scooter.webp`, `dam_may.webp`, `nha_may_va_thap.webp`, `tram_hung_mua.webp` | Bản ghép ảnh kho cũ (01/12), chỉ dùng cho `&so-do=cu` (`so_do_2d_cu.js`). | — |

Trời: ánh sáng từ HDR [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) (CC0). Bản gốc PNG + `.blend`: SSD `blender_mua_acid_2d/`.
