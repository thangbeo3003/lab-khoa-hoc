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

## Xuất lại

`app/tools/dung_cang_tau.py` nhận ba đường dẫn sau dấu `--`, lần lượt là tệp .blend, tệp .glb và thư mục nguồn.

Thư mục nguồn trên SSD là `blender_cang_tau/nguon_cang/`. Hai GLTF Poly Haven giữ đúng thư mục texture đi kèm. Tệp từ Innerscene lưu là `taylor.glb`. Các map và EXR được lưu trong thư mục theo tên asset. Cao độ lưu dưới tên `N13E109.hgt.gz`.

Script xuất ba khung `toan_cang.png`, `can_man.png`, `gia_thu.png` cùng `moc_anh.json`. Nén ảnh 2D sang WebP và đưa cùng tệp mốc vào `assets/flat/h12_an_mon/`. Hai ảnh `troi_bien.jpg` và `anh_sang_cang.jpg` được nén sang WebP trong thư mục này, cạnh GLB.
