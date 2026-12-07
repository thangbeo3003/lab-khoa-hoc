# CHEM10-08 · Khối phổ kế trong phòng phân tích

Bản nghiệm thu ngày 03/12/2026. Mặt bằng dựa trên khối thô đã duyệt và bản thử 01/12. Thân máy rộng 1,54 m và cao 0,70 m theo quy ước trưng bày trong `facts.md`. Gốc ở tâm máy trên mặt bàn. Blender và GLB dùng mét. `may_blender.js` đổi sang đơn vị sa bàn đúng một lần ở gốc mô hình, với 1 đơn vị = 8 m.

| Phần | Nguồn và xử lý |
|---|---|
| Máy, cửa nạp, bản lề và cửa soi, đầu nguồn, cực từ, cốc thu, detector, màn phụ, giá và lọ mẫu, bàn và phòng | Hình do dự án dựng trong Blender 5.2.5. `app/tools/khoi_pho_ke_chi_tiet.py` dùng mặt bằng của `dung_khoi_pho_ke.py`. Các chi tiết đứng yên gộp theo vật liệu trong từng cụm khi xuất web. |
| Thân thép sơn, khung và thép trần | `chung/chat_lieu/thep_son_van.jpg` (1024 × 1024) và `thep_son_nham.png` (512 × 512), từ Rusty Metal Sheet của Poly Haven, CC0. Thép trần dùng bộ `thep_tran` trong thư viện chung. Mảng sơn tĩnh điện của máy dùng chu kỳ UV 0,018 m để vân mịn ở góc bài. Lúc xuất, script ghi hệ số màu sơn tuyến tính và thông số bộ thép trần theo thư viện. |
| Kính, nút đo tím, màu quỹ đạo ion | Màu chức năng và kính dùng vật liệu theo vai. Detector hiển thị trạng thái Chờ đo, Đang đo hoặc Đã ghi phổ. Màn máy tính hiển thị phổ tính từ kết quả lượt. |
| Tường, sàn, mặt bàn | Tường và sàn trung tính, đèn chính hướng từ phía cửa sổ, môi trường phản chiếu trong nhà của sân khấu chung. Bóng tiếp xúc dưới chân máy dùng ảnh alpha 64 × 64 sinh trong script Blender. |
| Chỗ khớp với web | `BanLeNap` là trục mở nắp. `Tag*` neo nhãn và nút chọn lọ. `IonStart`, `IonEnd0…2`, `IonApex0…2` khớp khe nguồn và cốc thu với đường minh hoạ từ `may.js`. `PhoDetector`, `PhoMayTinh` có UV riêng để nhận trạng thái và phổ. |

- Dựng lại từ thư mục `app/` bằng `bash tools/chay_blender.sh tools/khoi_pho_ke_chi_tiet.py`. Tệp nguồn `khoi_pho_ke.blend` và ảnh QA nằm ở `/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_khoi_pho_ke/chi_tiet_0312/`.
- Bộ xác thực glTF báo 0 lỗi, 0 cảnh báo. GLB sau chỉnh vỏ 3,50 MB và 36.357 tam giác.
- Muốn duyệt trong bài dùng `index.html?bai=CHEM10-08&mode=3d&canh=blender`. Trang `so_sanh_khoi_pho_ke.html` cho mở mặt cắt hai bản cùng góc. Bản dựng 01/12 có tham số `canh=cu`.

## Ảnh phòng 2D

Bản `mode=2d&canh=blender` dùng hai ảnh WebP góc chính diện chiếu trực giao từ cùng cảnh Blender. Cả hai có đủ cửa sổ, máy, giá lọ, màn phụ, mặt bàn và chân tủ. Chạy `bash tools/chay_blender.sh tools/render_khoi_pho_ke_2d.py` từ `app/` để xuất ảnh nắp đóng, nắp mở và `moc_anh.json` vào `assets/flat/h10_khoi_pho_ke/`. Tập lệnh chiếu mốc cửa nạp, buồng, detector, lọ và màn hình lên ảnh. Phổ và đường ion vẽ từ dữ liệu của lượt tại các mốc ấy.

Vỏ cụm nguồn và tay mở dùng hình học thiết kế riêng cho bài. Tham chiếu hình thức thiết bị để bàn, vỏ liền và khe thông gió ở [Agilent 5977C](https://www.agilent.com/en/product/gas-chromatography-mass-spectrometry-gc-ms/gc-ms-instruments/5977c-gc-msd). Các bộ phận và đường ion trong bài theo mô hình minh họa ở `facts.md`.


### Vật liệu nhìn từ khung 2D

- Vỏ máy 2D dùng ảnh kho LAB-014 `assets/flat/mass_spectrometer.webp`. Ảnh mở buồng `assets/flat/h10_khoi_pho_ke/anh_may_mo.webp` được tạo từ chính ảnh đó bằng ImageGen tích hợp. Hai ảnh được đặt ở cùng vị trí trong cảnh Blender và xuất cùng bàn, phòng, giá lọ. Lưới của máy trong cảnh vẫn đổ bóng.
- Mặt bàn dùng lớp epoxy satin với `assets/tex/tex_epoxy.jpg`. Chân máy và gioăng dùng cao su. Vỏ màn hình, phím và chân đế phân biệt nhựa ABS đen mờ với mặt kính phủ chống chói. Trạng thái và phổ vẽ phủ đúng bốn góc mặt hiển thị xuất từ Blender.
- Lọ cầm tay dùng ảnh kho mới [lo_mau_thuy_tinh.webp](../../flat/lo_mau_thuy_tinh.webp). Ảnh tạo bằng ImageGen tích hợp, bản gốc và bản nâng 4K bằng Real-ESRGAN lưu ở SSD `gen/lo_mau_khoi_pho_ke_0312/` và `gen/lo_mau_khoi_pho_ke_0312_4k/`. WebP cắt lề trong, giữ alpha. Đáy lọ lấy mốc mặt giá từ Blender, bóng do nguồn sáng của cảnh.

Prompt ảnh kho dùng trong ImageGen

> Photorealistic catalog cutout for a school chemistry simulation, single generic glass laboratory sample vial (a short wide straight-sided 30–40 mL borosilicate screw-cap sample vial, roughly height 1.88 times the width including cap). Isolated with genuine transparent background. Straight-on with camera 12 degrees above horizontal, no yaw, vertical sides parallel, full vial including base, centered and large in frame. Clear colorless real glass, slightly rounded shoulder, visibly thick transparent heel, controlled highlights and actual-looking refraction, no milky frosted appearance or blue tint. Closed black matte polypropylene ribbed screw cap, realistic fine vertical ribs and seam. An off-white unprinted small paper strip wraps around the midsection, covering one third of the body height so glass is plainly visible above and below. Empty vial, no fluid, no people, no text, no markings, no branding, no other objects, no floor and no cast shadow. Soft daylight from upper left, subtle fill, neutral tones, photographic texture, modest specular reflections, material definition should hold up at thumbnail size. A real photographed item look, restrained scientific product photography.


### Nguồn ảnh mở buồng

PNG gốc và bản nâng 4K bằng Real-ESRGAN lưu trên SSD ở `gen/khoi_pho_ke_mat_cat_0312/` và `gen/khoi_pho_ke_mat_cat_0312_4k/`. WebP nguồn rộng 1440 px, giữ kênh alpha. Máy quay Blender chiếu vị trí mặt hiển thị, cửa ra điện cực và tâm ba đầu thu đo trên ảnh ra `moc_anh.json`. Quỹ đạo ion vẽ khi mở buồng theo mô hình của bài.

Prompt ImageGen cho ảnh mở buồng

> Precisely edit the supplied transparent cutout of a benchtop mass spectrometer for an educational simulation. The input is the definitive reference for the exact perspective, entire outer silhouette, framing, body proportions, base, LEFT inlet module and RIGHT screen module. Preserve those, pixel alignment critical. Replace ONLY the large central plain silver service panel between the two vertical module seams with a cutaway of a compact laboratory magnetic sector ion analyzer. Open the central cover just above its own opening, at the existing top seam, viewed very foreshortened; leave the original silhouette and top largely in place. Show a real deep charcoal vacuum chamber backplate, small brushed stainless rim and bolt heads, low-sheen coated surfaces, realistic soft directional reflections, and real small machined parts with micro-detail. Within this middle opening, near its top-left about one fifth of the way from the left edge, place three small silver flat electrodes and an aperture facing right. On the same left side below them place exactly three very small silver-and-brass signal pickup pads, aligned vertically, around 54%, 68%, and 82% down in the opening. Keep the broad middle and right of the chamber clear for later graphic overlays. Front-on camera, no change to perspective or sizes. Photorealistic catalog photography, like the original. No drawn, glowing, or painted trajectories, no labels, no numbers or letters, no extra objects, maintain the background fully transparent.
