# Nguồn hình 3D, 2D · BIO11-50

Giấy phép của tám mẫu: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Ghi công cũng hiện trong bài, tab Tham số.

| Vật | Mẫu gốc | Tác giả | Link | Đã đổi gì |
|---|---|---|---|---|
| `co_the` | "Human No Organs" (S51) | Samwell82 | https://sketchfab.com/3d-models/ca60aebca06541a2bf8c6b9f575cc4df | Cắt bỏ đầu và phần dưới háng, vuốt mịn mặt da, giảm lưới, chỉnh màu vân |
| `co_the` | "Realistic Human Lungs" (S03) | neshallads | https://sketchfab.com/3d-models/ce09f4099a68467880f46e61eb9a3531 | Lấy phổi, khí quản; đổi cỡ, cắt bớt thanh quản, giảm lưới, chỉnh màu vân, thêm hình lúc hít vào |
| `co_the` | "Realistic Human Heart" (S02) | neshallads | https://sketchfab.com/3d-models/3f8072336ce94d18b3d0d055a1ece089 | Đổi cỡ, giảm lưới, chỉnh màu vân, thêm hình lúc tim co |
| `co_the` | "Human liver and gallbladder" (S09) | ElliotSS | https://sketchfab.com/3d-models/6c4e9bd0d49f4828b804259330c0c6c4 | Lấy gan, đổi cỡ, giảm lưới, nướng vân mới |
| `co_the` | "Stomach" (S07) | SAIKIRAN PANDHINA | https://sketchfab.com/3d-models/29b78b9373c943a8bb6c5c2cf4592967 | Đổi cỡ, giảm lưới, chỉnh màu vân |
| `co_the` | "Small and large intestine" (S08) | antonia.sundberg | https://sketchfab.com/3d-models/8a1ca8e3ca224cdeb9264674416bde38 | Lấy ruột non, ruột già; đổi cỡ, giảm lưới, chỉnh màu vân |
| `co_the` | "Human Kidney" (S04) | neshallads | https://sketchfab.com/3d-models/e1476ceb1e3b4412af5418eee9c5ed08 | Lấy hai quả thận, dời sang hai bên, giảm lưới, nướng vân mới |
| `cay` | "Baby Tomato Plant Scan (Low Poly)" (S48) | marcosramone25 | https://sketchfab.com/3d-models/3febc177a4d44144a83d8ed6a971cef4 | Bỏ thân chính, giữ lá và cuống, giảm lưới, chỉnh màu vân |
| `la_cat` | không dùng mẫu nào | Lab Khoa Học | — | Dựng bằng `tools/quan_he_la.py` |

**Phần minh hoạ (tự dựng):** cả `la_cat`; mạch máu, cơ đùi của `co_the`; thân cắt mở, mạch gỗ, mạch rây, rễ, đất của `cay`. Các vật không cùng tỉ lệ; thân cây vẽ to hơn thật, hai quả thận vẽ lệch ra hai bên.

**Vân mô** (`*_mau.webp`, `*_noi.webp`) nướng bằng `tools/vat_mau_chat_lieu.py`: da, phổi, khí quản, tim, dạ dày, ruột, lá dùng vân màu của chính mẫu rồi chỉnh màu; phần còn lại là vân thủ tục.

Ảnh 2D, mặt nạ, dải nhịp render từ chính các tệp 3D này bằng `tools/vat_mau_anh.py`, đóng gói bằng `tools/vat_mau_dong_goi.py --bai=quan_he_chung`. Màu ảnh 2D cân theo màu đo ở 3D (`tools/quan_he_chung_can_mau.json`).
