# Nguồn cảnh 3D CHEM12-38

| Thành phần | Nguồn | Chuyển đổi cho bài học |
| --- | --- | --- |
| Cây | [Tree Small 02](https://polyhaven.com/a/tree_small_02), [Jacaranda Tree](https://polyhaven.com/a/jacaranda_tree) | Giữ dải cây ven đường và các cụm cây lá rộng sau hàng rào trên cùng thước 8 m/đơn vị. Dùng chung lưới cho cây cùng mẫu. |
| Địa hình | [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | Lấy một vùng từ ô SRTM `N21E105`, nén cao độ tương đối, san sân và tạo cốt thấp ở tuyến ray nhận gang. Sa bàn minh hoạ, vị trí nhà máy là giả định. |
| Cỏ và đất | [Leafy Grass](https://polyhaven.com/a/leafy_grass) | Chỉnh màu cỏ và dùng bản đồ pháp tuyến để giữ độ gồ ghề. |
| Trời và mây | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Cân màu HDRI và nén ảnh toàn cảnh 360° dùng trên web. **Từ 02/12 tệp nằm ở `assets/models/chung/` và nạp qua `src/kit/troi_ngoai.js`, dùng chung cho mọi sa bàn ngoài trời.** |
| Toa nhận gang | [China Steel 300 Ton Torpedo Car](https://www.csmc.com.tw/en/Products/IronFactory/IronFactoryTorpedoCar) | Lấy mốc 20 m cho toàn toa, 16 m cho thân thùng. Dựng lại hình minh hoạ trên khổ ray của bài. |
| Bãi liệu | [Gray Rocks](https://polyhaven.com/a/gray_rocks) | Dùng vân đá chung, phối màu riêng để phân biệt quặng, than cốc, CuO và CaO trên sa bàn. |
| Thép thân lò | [Rusty Metal Sheet](https://polyhaven.com/a/rusty_metal_sheet) | Cân màu thép xanh xám, gán bản đồ màu, pháp tuyến và độ nhám theo UV thân lò. |

Ảnh và mô hình Poly Haven dùng [giấy phép CC0](https://polyhaven.com/license). SRTM data courtesy of the U.S. Geological Survey. [Ghi công dữ liệu địa hình](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)

Hai tập lệnh Blender trong `tools/` nhận đường dẫn đến thư mục nguồn đã chuẩn bị. `dung_boi_canh_lo_cao.py` dùng `N21E105.hgt.gz`, `co_mat.jpg`, `co_normal.jpg` và hai thư mục mẫu cây. Mỗi thư mục cây chứa `.gltf`, `.bin`, `bark.jpg` và `leaves_rgba.png`. `dung_than_lo_cao.py` dùng `thep_son_diff.jpg`, `thep_son_normal.jpg` và `thep_son_arm.jpg`.

## Bảng vai → bộ bản đồ (DEFINE_CHAT_LIEU mục 2b, Lead soát 02/12/2026)

Đọc từ hai tệp GLB và hai tập lệnh dựng, không ghi theo trí nhớ.

| Vai | Chất liệu trong GLB | Bộ bản đồ | Nguồn |
| --- | --- | --- | --- |
| Thép sơn thân lò | Thép sơn xám xanh | màu, pháp tuyến, kim loại–độ nhám (1024 px) | Rusty Metal Sheet, cân lại màu |
| Đai và tấm thép | Đai thép sẫm, Thép xước | không bản đồ, chỉ độ nhám 0,36–0,38 và độ kim loại 0,63–0,70 | đặt trong tập lệnh |
| Gạch chịu lửa | Gạch chịu lửa 1–5, Vữa chịu lửa | không bản đồ, độ nhám 0,88–0,96 | đặt trong tập lệnh |
| Lòng cửa tháo | Lòng cửa tháo | không bản đồ, độ nhám 0,90 | đặt trong tập lệnh |
| Cỏ và đất | Cỏ và đất vùng trung du | màu, pháp tuyến (512 px) | Leafy Grass |
| Đá bãi liệu | dùng ở web, không nằm trong GLB | màu, pháp tuyến, độ nhám (512 px) | Gray Rocks |
| Vỏ cây, tán lá | Vỏ cây và Tán lá của từng mẫu cây | màu (512 px) | Tree Small 02, Jacaranda Tree |
| Đường, lề, sân, hố ray | Nhựa đường khô, Vạch đường cũ, Lề đường sỏi, Sân bê tông ấm, Bê tông hố đường ray, Đáy hố đường ray | không bản đồ | đặt trong tập lệnh |
| Trời và phản chiếu | ảnh toàn cảnh 360° (4096 × 2048) | — | Kloofendal 48d Partly Cloudy |

**Phiên bản và quy ước.** Dựng và xuất bằng Blender 5.2.5 (bộ xuất glTF v5.2.42). Cảnh này dựng thẳng theo **đơn vị bàn: 1 đơn vị = 8 m**, người cao 1,7 m = 0,2125 đơn vị; đo trong Blender thì nhân 8 để ra mét (GUIDE_SA_BAN mục 3a.3 ghi đây là lệch đã biết so với bài dựng theo mét). Mốc cao độ 0 là **mặt sân nhà máy**; tuyến ray nhận gang hạ 3,84 m so với mặt sân.

**Soát năm phép thử của DEFINE_CHAT_LIEU mục 2b** (Lead, 02/12):

| Phép thử | Kết quả |
| --- | --- |
| 1. Một vai một bộ bản đồ | **Cần soát:** thép sơn, cỏ, vỏ cây, tán lá mỗi vai một bộ (Đạt), nhưng gạch chịu lửa có 5 chất liệu cùng vai, chỉ khác màu lớp xây. Gộp lại khi xuất lần sau. |
| 2. Ảnh màu không in sẵn bóng | Đạt theo nguồn: bộ bản đồ Poly Haven là ảnh vật liệu, bóng và nắng do trình duyệt tạo. Chưa soi từng ảnh một. |
| 3. Màu chức năng giữ nguyên | Đạt: trong hai GLB không có màu chức năng nào. Vàng an toàn, màu ống, màu khí vẫn do `kit/chat_lieu.js` đặt ở phần dựng bằng mã. |
| 4. Cùng một tông sáng | Đạt theo ảnh chụp 02/12 ở 1440 × 900 và 850 × 820: thân lò, kho, bồn, toa cùng tông; bối cảnh nhạt hơn một nấc. |
| 5. Ảnh vân ≤ 2048 px | Đạt: ảnh vân lớn nhất 1024 px. Ảnh trời 360° là 4096 × 2048, đúng ngoại lệ của GUIDE_SA_BAN mục 3a.4. |

**Bộ kiểm glTF (02/12).** `than_lo_cao.glb`: 0 lỗi, 2 cảnh báo. `boi_canh_lo_cao.glb`: 0 lỗi, 1 cảnh báo. Cảnh báo là loại không chặn: bộ kiểm chưa đọc được phần mở rộng `EXT_mesh_gpu_instancing`, và một chất liệu cần không gian tiếp tuyến do trình duyệt tự dựng. Kết quả đầy đủ ở SSD `12_38_du_chuan_0212/kiem_*.json`.

## Chỉnh màu vai nền sau khi xuất · 02/12/2026 (chủ: "Dùng mức D")

`boi_canh_lo_cao.glb` trong app = bản xuất gốc từ Blender (giữ ở SSD `truoc_mau_D_0212/boi_canh_lo_cao.glb`) chạy qua `tools/chinh_mau_glb.py --bai 12-38`. Chạy lại lệnh từ bản gốc ra đúng từng byte tệp trong app.

| Vật liệu | Hệ số bão hoà | Áp lên |
|---|---|---|
| Cỏ và đất vùng trung du | × 0,50 | ảnh vân `co_mat` và màu đỉnh của lưới `Terrain` |
| Tán lá · jacaranda_tree, Tán lá · tree_small_02 | × 0,75 | ảnh `leaves_rgba` |

Đo bằng `__kiemMau()` ở khung vào bài: 1440 × 900 bão hoà khung 0,37 → **0,24**, màu đậm 60 → **10 %**, cỏ 0,52 → **0,28**; 850 × 820 0,39 → **0,25**, 66 → **9 %**, cỏ 0,52 → **0,28**. Qua hết E13 (DEFINE_SA_BAN 14.4). Vỏ cây, đường, bê tông, thân lò không đổi. Ảnh trước–sau: `lab_khoa_hoc_20261118/anh_define/12_38_truoc_sau_muc_D.jpg`.

