# Nguồn hình 3D, 2D · BIO11-05

Giấy phép của năm mẫu: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Ghi công cũng hiện trong bài, tab Tham số.

| Vật | Mẫu gốc | Tác giả | Link | Đã đổi gì |
|---|---|---|---|---|
| `ba_dang` | "YPM ENT.626825 Orthoptera: Melanoplus spretus" (S42) | yalepeabodymuseum | https://sketchfab.com/3d-models/ab4aa9214bc64fa593441e28d749a10c | Bỏ kim ghim, đổi tư thế, tách đầu, thân, cánh, chân; giảm lưới, chỉnh màu vân, thêm hình lúc chân co |
| `ba_dang` | "Male Body" (S50) | Dessen | https://sketchfab.com/3d-models/15a422001834483c9750ce6117d59cc1 | Xoay lưng ra trước, giảm lưới, nướng vân mới, thêm hình lúc tay rụt |
| `ba_dang` | "Brain" (S55) | cvallance01 | https://sketchfab.com/3d-models/c973679113d740cb80d0b65f07ad17dc | Thu nhỏ, đặt vào đầu, giảm lưới, nướng vân mới |
| `cung` | "Male Body" (S52) | o0i0o | https://sketchfab.com/3d-models/c27d1cf59678408399ae36e7141f228c | Lấy một cánh tay, bẻ khuỷu, mở cửa sổ ở cánh tay, nướng vân mới, thêm hình lúc tay rụt |
| `tai` | "Ear anatomy" (S54) | maryswet9 | https://sketchfab.com/3d-models/da5b25e8ef0245658d573f3e44fc8eba | Giảm lưới, chỉnh màu vân, bỏ phần tai trong của mẫu, thay bằng hình tự dựng |
| `nao` | "Brain" (S55) | cvallance01 | https://sketchfab.com/3d-models/c973679113d740cb80d0b65f07ad17dc | Tách các vùng, giảm lưới, nướng vân mới |
| `neuron`, `synapse`, `mat` | không dùng mẫu nào | Lab Khoa Học | — | Dựng bằng `tools/cam_ung_neuron.py`, `cam_ung_synapse.py`, `cam_ung_mat.py` |

**Phần minh hoạ (tự dựng):** cả `neuron`, `synapse`, `mat`; thuỷ tức, hệ thần kinh vẽ nổi và que chạm của `ba_dang`; cơ, xương, cây có gai, lát cắt tuỷ sống, các dây và neuron của `cung`; màng nhĩ, xương tai, ốc tai, ống bán khuyên, dây thần kinh của `tai`; đường nối mới, tuyến nước bọt và ranh giới các vùng của `nao`. Các vật không cùng tỉ lệ.

**Vân mô** (`*_mau.webp`, `*_noi.webp`) nướng bằng `tools/vat_mau_chat_lieu.py`: châu chấu và tai dùng vân màu của chính mẫu rồi chỉnh màu; phần còn lại là vân thủ tục.

Ảnh 2D, mặt nạ, dải nhịp render từ chính các tệp 3D này bằng `tools/vat_mau_anh.py`, đóng gói bằng `tools/vat_mau_dong_goi.py --bai=cam_ung_chung`. Màu ảnh 2D cân theo màu đo ở 3D (`tools/cam_ung_chung_can_mau.json`).
