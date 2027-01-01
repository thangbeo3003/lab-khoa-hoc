# Nguồn hình 3D, 2D · BIO11-21

Giấy phép của sáu mẫu: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Ghi công cũng hiện trong bài, tab Tham số.

| Vật | Mẫu gốc | Tác giả | Link | Đã đổi gì |
|---|---|---|---|---|
| `he_ho_hap` | "Realistic Human Lungs" (S03) | neshallads | https://sketchfab.com/3d-models/ce09f4099a68467880f46e61eb9a3531 | Tách họng, thanh quản, khí quản, hai phổi; cắt mở phổi trái; giảm lưới; chỉnh màu vân của mẫu; thêm hình lúc hít vào |
| `he_ho_hap` | "240112_diaphragm" (S45) | marcguntow | https://sketchfab.com/3d-models/61b68dd7ef564ebe9fb793c0c494efe7 | Lấy cơ hoành, đổi cỡ, cắt bớt chân, giảm lưới, nướng vân mới, thêm hình lúc hít vào |
| `he_ho_hap` | "Male Human Skeleton - ZBrush - Anatomy Study" (S12) | ruslangadzhiev | https://sketchfab.com/3d-models/665890c542be433fb18ef235cf987cef | Lấy lồng ngực và cột sống, bỏ nửa trước, đổi cỡ, giảm lưới, nướng vân mới, thêm hình lúc hít vào |
| `ca` | "Carp Fish" (S30) | huykhoi2407 | https://sketchfab.com/3d-models/ef0c406d4ca84242a0464abecb7d7037 | Tách nắp mang, giảm lưới, chỉnh màu vân của mẫu |
| `chau_chau` | "YPM ENT.626825 Orthoptera: Melanoplus spretus" (S42) | yalepeabodymuseum | https://sketchfab.com/3d-models/ab4aa9214bc64fa593441e28d749a10c | Tách đầu, thân, cánh; vá chỗ thủng ở mút cánh; giảm lưới; chỉnh màu vân của mẫu |
| `chim` | "Pigeon Anatomy" (S47) | nastun | https://sketchfab.com/3d-models/c4f17f8643c64903a04e59beeffbf740 | Lấy thân và nội tạng, giảm lưới, chỉnh màu vân của mẫu |
| `phe_nang`, `phien_mang`, `ong_khi`, `giun_dat` | không dùng mẫu nào | Lab Khoa Học | — | Dựng bằng `tools/ho_hap_phe_nang.py`, `ho_hap_phien_mang.py`, `ho_hap_ong_khi.py`, `ho_hap_giun.py` |

**Phần minh hoạ (tự dựng):** cả `phe_nang`, `phien_mang`, `ong_khi`, `giun_dat`; cây phế quản, chùm phế nang và mặt cắt phổi của `he_ho_hap`; khoang mang, cung mang, sợi mang của `ca`; lỗ thở và hệ ống khí của `chau_chau`; khí quản, phổi, túi khí của `chim`. Các vật không cùng tỉ lệ; lỗ thở, ống khí, phế nang vẽ to hơn thật để nhìn thấy.

**Vân mô** (`*_mau.webp`, `*_noi.webp`) nướng bằng `tools/vat_mau_chat_lieu.py`: phần lấy từ mẫu S03, S30, S42, S47 dùng vân màu của chính mẫu rồi chỉnh màu; phần còn lại là vân thủ tục.

Ảnh 2D, mặt nạ, dải nhịp render từ chính các tệp 3D này bằng `tools/vat_mau_anh.py`, đóng gói bằng `tools/vat_mau_dong_goi.py --bai=ho_hap_chung`. Màu ảnh 2D cân theo màu đo ở 3D (`tools/ho_hap_chung_can_mau.json`).
