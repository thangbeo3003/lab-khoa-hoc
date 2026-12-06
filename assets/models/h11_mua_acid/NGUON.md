# Nguồn cảnh 3D CHEM11-16 · Mưa acid (bản Blender, 03/12/2026)

Hai tệp: `thanh_pho_mua_acid.glb` (các món có thẻ tên: nhà máy, tháp xử lí SO₂, trạm hứng mưa, xe; thêm bia đá và các mốc) và `boi_canh_mua_acid.glb` (đất, đồi xa, sân nhà máy, đường, vỉa hè, hồ, lối đi, rào, dãy nhà phố, phố xa, cây, đèn, ghế, bụi, người). Dựng bằng `tools/dung_thanh_pho_mua_acid.py --chi-tiet --ra-app assets/models/h11_mua_acid` (gọi `mua_acid_thiet_bi.py`, `mua_acid_canh.py`; dùng lại `ammonia_kit.py`, `ammonia_chi_tiet.py`, `ammonia_thiet_bi.py`, `ammonia_canh.py` và `dung_boi_canh_lo_cao.py` của 12-38), chạy qua `bash tools/chay_blender.sh`. Blender 5.2.5 LTS. Bản gốc chưa chỉnh màu, tệp `.blend`, ảnh kiểm ở SSD `DINO_render/lab_khoa_hoc/blender_mua_acid/` (`kho_tho_0312/`, `chi_tiet_0312/`, `anh_0312/`).

**Thước:** dựng theo MÉT trong Blender; quy đổi sang đơn vị sa bàn (1 đơn vị = 8 m, SA_BAN 10.2) ở đúng một chỗ: `xuat_quy_doi()` — mỗi món là nút `Mon_<món>` ở chỗ đặt của bài chia 8, tỉ lệ 1/8; bối cảnh là nút `Goc_BoiCanh` tỉ lệ 1/8. Web đọc số mét trong GLB thì nhân `KM = 1/8` (`sa_ban_3d.js`). Mặt bằng giữ của bản mã `canh_3d.js` + `khu_pho.js`. Người 1,7 m làm mốc.

**Kích thước** (đo trong `.blend`; loại số `bai_tu_dat`: Lead đặt theo cỡ thường gặp, chưa có nguồn số cụ thể; ống khói 30,4 m giữ đúng bản mã đã ghi ở DEFINE_SA_BAN mục CHEM11-16):

| Món | Rộng × sâu × cao (m) | Ghi chú |
|---|---|---|
| Nhà máy (lò đốt, ống khói, bãi than, ống dẫn khói) | 42,6 × 29,6 × 30,7 | Ống khói gạch Ø 4,8 → 2,6 m, cao 30,4 m; lò 16 × 13 × 13,4 m; ống dẫn khói Ø 1,8 m |
| Tháp hấp thụ SO₂ (cả bơm, bồn sữa đá vôi, sàn, thang) | 12,1 × 9,7 × 17,5 | Vỏ Ø 6,6 m; sàn đỉnh 15 m; vô lăng van Ø 0,84 m ở cao 2,05 m |
| Trạm hứng mưa | 5,4 × 4,4 × 4,8 | Nhà trạm 2,8 × 2,1 × 2,5 m; phễu Ø 0,66 m, miệng cao 2,08 m; mặt hiển thị 1,1 × 0,7 m |
| Bia đá vôi | 4,4 × 3,0 × 4,0 | |
| Xe 1 (ô tô con) · Xe 3 (xe tải nhỏ) | 4,8 × 2,0 × 1,44 · 5,2 × 1,9 × 1,95 | Xe 2: ô tô 4,2 m + ba xe máy 1,9 m có người lái (cả cụm ẩn khi giảm giao thông) |

**Tam giác:** thân 54.350 (lưới riêng), bối cảnh 37.920 lưới riêng (178 nghìn tính cả bản sao cây). Khung vào bài vẽ 233 nghìn tam giác, 122 lượt vẽ. Dung lượng: thân 2,86 MB, bối cảnh 2,87 MB. **03/12 sau khi gắn thư viện CC0:** thân 2,86 → 4,36 MB, bối cảnh 2,87 → 3,56 MB (≤ 6 MB); bản gốc, `.blend`, ảnh kiểm ở SSD `blender_mua_acid/chi_tiet_cc0_0312/`.

| Thành phần | Nguồn | Chuyển đổi |
|---|---|---|
| Vân thép sơn của thân thiết bị (vai son, son2, sonToi, toi, xanh, luc; sơn riêng của vỏ tháp `sonThap` #646c72) | Thư viện chung `assets/models/chung/chat_lieu/` (từ [Rusty Metal Sheet](https://polyhaven.com/a/rusty_metal_sheet) của 12-38) | Vân xám nhân màu sơn từng vai (DEFINE_CHAT_LIEU 2c). Vỏ tháp sơn xám sẫm thay trắng để tách khỏi sân sáng (E15). |
| Bê tông: bệ, móng, sân trạm (vai `betong`); sân nhà máy, mép sân, bó vỉa (bối cảnh) | Thư viện chung `be_tong_van.jpg`, `_nham.jpg`, `_phap.jpg` ([Concrete Floor Worn 001](https://polyhaven.com/a/concrete_floor_worn_001), CC0) — từ 03/12 | Ô ảnh 3 m. Màu × 1,269 bù sáng (sân màu đỉnh cũng × 1,269, ≤ 1); nhám 1,0; có pháp tuyến. |
| Gạch chịu lửa: thân ống khói (`gach` #a27868) và gờ sẫm (`gachToi` #7e5d52), cùng vai `gach` | Thư viện chung `gach_chiu_lua_van.jpg`, `_nham.jpg`, `_phap.jpg` ([Factory Brick](https://polyhaven.com/a/factory_brick), CC0) — từ 03/12 | Ô ảnh 1,5 m (hàng gạch ≈ 9 cm). Màu × 1,321 bù sáng; ghi `extras.vai = 'gach'` để E18 đếm. |
| Thép trần: mặt bích, trục, ống nhánh (vai `thep`); rào, cột đèn (bối cảnh) | Thư viện chung `thep_tran_*` ([Green Metal Rust](https://polyhaven.com/a/green_metal_rust), chuyển xám, CC0) — từ 03/12 | Ô ảnh 1 m. Màu × 1,270; nhám 0,5; kim loại 0,6 (rào 0,5); pháp tuyến 0,5. |
| Đá vôi bia, than | — | **Chưa có bộ vân**: màu phẳng. Đá vôi #d6cdbb, than #3c3e40. |
| Màu chức năng | — | Không vân: vàng an toàn (sàn, thang), ống sữa đá vôi xanh ngọc (ống phụ trợ), vô lăng van (web tô đỏ đóng / xanh mở), kính. |
| Cỏ và đất | [Leafy Grass](https://polyhaven.com/a/leafy_grass) (cùng ảnh `co_mat.jpg` của 12-38) | `tools/chinh_mau_glb.py --bai 11-16`: bão hoà × 0,50 (mức D), **sáng × 1,45** như 11-04 (chủ 03/12 "màu sắc đừng tối"). |
| Cây | [Tree Small 02](https://polyhaven.com/a/tree_small_02), [Jacaranda Tree](https://polyhaven.com/a/jacaranda_tree) | Cùng cách dựng của 12-38 (`tree_parts`); tán lá bão hoà × 0,75. |
| Trời (ảnh render Blender) | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Chỉ dùng render ảnh kiểm. Trời web nạp từ `assets/models/chung/` qua `src/kit/troi_ngoai.js`. |
| Nhà phố, phố xa, đường, vỉa hè, hồ, rào, đèn, ghế, bụi, người, xe | dựng trong tập lệnh | Màu phẳng theo bảng màu nền DEFINE_SA_BAN 14.5 (bão hoà ≤ 0,30). |

Ảnh và mô hình Poly Haven dùng [giấy phép CC0](https://polyhaven.com/license), lấy từ bản đã có trên SSD `blender_boi_canh_lo_cao/nguon_poly_haven/`. Không tải thêm gì từ mạng cho bài này.
