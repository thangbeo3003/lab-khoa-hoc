# Nguồn cảnh cảng cá CHEM12-03

| Thành phần | Nguồn | Dùng trong bài |
| --- | --- | --- |
| Bố trí bến cá | [Cảng cá Quy Nhơn, ảnh và ghi nhận việc bốc dỡ](https://baogialai.com.vn/kiem-soat-san-pham-thuy-san-khai-thac-boc-do-tai-cang-ca-post380876.html) | Tham chiếu cách neo dọc kè, giao nhận cá và phân vai bến. Ảnh báo chỉ dùng để tham khảo. |
| Dáng vịnh xa | [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | Lấy mẫu ô `N13E109` quanh Quy Nhơn, lọc cao độ và nén khổ về đường bờ nền. Dữ liệu cao độ của U.S. Geological Survey. [Ghi công Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| Két nhựa | Fabi_G, [Plastic Crate 02](https://polyhaven.com/a/plastic_crate_02) | GLTF 1K, giảm lưới. Ba két cỡ 0,5 m dùng chung lưới ở điểm giao xe đẩy và mái che. |
| Can kim loại | Sean Buckley, [Metal Jerrycan](https://polyhaven.com/a/metal_jerrycan) | GLTF 1K, giảm lưới. Đặt ở mép khu phục vụ. |
| Nhân viên bến | Innerscene / MakeHuman, [Taylor](https://www.innerscene.com/tools/library/3d-parts/taylor-3d-person-worker-with-clipboard-4590fe0f) · CC0 | Rút lưới cho góc toàn cảnh, đổi màu áo và đặt một người cạnh xe đẩy. |
| Bê tông, mái tôn, thép | [Concrete Floor](https://polyhaven.com/a/concrete_floor), [Corrugated Iron](https://polyhaven.com/a/corrugated_iron), [Rusty Painted Metal](https://polyhaven.com/a/rusty_painted_metal) | Màu theo UV, normal, độ nhám. Riêng thân tàu giữ màu sơn và vạch đường nước của bài, dùng normal và roughness từ mẫu thép. |
| Trời và phản chiếu | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), [Simon's Town Harbour](https://polyhaven.com/a/simons_town_harbour) | Ảnh thứ nhất dùng phần trời. Ảnh thứ hai tạo ánh sáng môi trường trong Blender và phản chiếu trong Three.js. |

Tài sản Poly Haven dùng [CC0](https://polyhaven.com/license). Bến và tàu chính là mô hình minh hoạ. Vỏ, gá và vị trí vết tróc được dựng riêng để biểu diễn ba lượt trên cùng mảng thép.

## Bến bảo trì 3D

Cảnh minh hoạ ở Bình Định. Đã dựng lại cầu công tác, hệ cọc, đệm va, cần nâng, bờ cảng xa, tàu phụ và giá thử. Giữ thân tàu, điểm SteelWitness và RustWitness của bài 12-03. Tỉ lệ 1 m trong Blender bằng 1/8 đơn vị trên sân khấu chung. Hình ảnh, bố trí và ánh sáng có tính minh hoạ. Độ trong của nước thay đổi khi soi mạn. Kết quả và mức hao khối bảo vệ lấy từ mo_hinh.js của bài.

* [Coconut Tree Low poly](https://sketchfab.com/3d-models/8c5d6b661b2f4c37834d87cd187eb907) của Nodeaxis Interactive, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
* [Bamboo Bush](https://sketchfab.com/3d-models/bamboo-bush-d0d5eb345ff7420bb7f5c5239fcec637) của sujirour, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Hai cây lấy từ kho 13/12 qua [Objaverse](https://huggingface.co/datasets/allenai/objaverse) của Allen Institute for AI, [ODC-By 1.0](https://opendatacommons.org/licenses/by/1-0/). Đổi tỉ lệ, hướng, điểm đặt, tạo bản sao dùng chung lưới và giảm độ phân giải vật liệu.

### Màu và ánh sáng

Bản cập nhật dùng cùng góc máy và mốc thép lộ. Lớp gỉ lấy màu và pháp tuyến từ [Rust Coarse 01](https://polyhaven.com/a/rust_coarse_01) của Dimitrios Savva và Rico Cilliers. Bờ đồi dùng [Grass Ground](https://polyhaven.com/a/grass_ground) của Charlotte Baglioni. Hai bộ đều thuộc Poly Haven, CC0, có sẵn trong kho của dự án. Nước trong ảnh dùng vật liệu Cycles. Bản 3D dùng gợn sóng động và phản chiếu từ máy quay đối xứng trên mặt nước trong các khung rộng. Khi soi mạn, giảm độ đục để đọc mức gỉ. Màu là lựa chọn minh hoạ của bài.

## Dựng lại cảnh 3D

Từ thư mục `app`, đặt biến `S` trỏ đến thư mục gốc kho nguồn trên SSD. Thư mục `blender_cang_tau/nguon_cang` chứa hai glTF của Poly Haven cùng texture, `taylor.glb`, các map và EXR theo thư mục tài sản và `N13E109.hgt.gz`. Hai cây và bộ vân gỉ nằm trong `kho_sa_ban_20261213/goc/` với tên `sf1.glb`, `sf24.glb` và `rust_coarse_01/`. Ảnh cỏ nằm trong `blender_boi_canh_lo_cao/nguon_poly_haven/`.

```bash
out="$S/xuat_ben_12_03"
bash tools/chay_blender.sh tools/dung_cang_tau.py "$out/cang.blend" "$out/cang_tau.glb" "$S/blender_cang_tau/nguon_cang"
bash tools/chay_blender.sh tools/dung_gia_cang_tau.py "$out/cang.blend" "$out"
```

Chép `cang_tau.glb` và `gia.glb` vào `assets/models/h12_an_mon/`. Hai ảnh môi trường `troi_bien.webp` và `anh_sang_cang.webp` giữ nguyên từ bản trước. Tệp `Ben_bao_tri.blend` chứa cả cảnh và giá thử để xem trong Blender.

Bản 2D giữ bộ ảnh và mốc riêng trong `assets/flat/h12_an_mon/`. Có thể lấy lại công cụ dựng ảnh tương ứng bằng `git show 5a0ecfc:tools/dung_cang_tau.py`.
