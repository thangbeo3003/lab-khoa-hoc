# Nguồn hình 3D, 2D · BIO11-26

Giấy phép của năm mẫu: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Ghi công cũng hiện trong bài, tab Tham số.

| Vật | Mẫu gốc | Tác giả | Link | Đã đổi gì |
|---|---|---|---|---|
| `he_tiet_nieu` | "Human Kidney" (S04) | neshallads | https://sketchfab.com/3d-models/e1476ceb1e3b4412af5418eee9c5ed08 | Tách thận phải, thận trái, động mạch, tĩnh mạch; giảm lưới; nướng vân mô mới. Dựng thêm niệu quản nối dài, bàng quang và đoạn nối tĩnh mạch thận trái |
| `than_cat` | "Kidney Cross-section" (S05) | thunderpig | https://sketchfab.com/3d-models/b59cc02d4e964af7a2c1fcb0001919d8 | Gộp 32 lưới thành mảnh có tên, bỏ tuyến trên thận, cắt ngắn niệu quản, giảm lưới, nướng vân mô mới. Dựng lại mặt ngoài và nửa thận phía trước; dựng thêm sỏi |
| `gan_tuy` | "Human liver and gallbladder" (S09) | ElliotSS | https://sketchfab.com/3d-models/6c4e9bd0d49f4828b804259330c0c6c4 | Tách gan; bỏ đoạn tĩnh mạch chủ; giảm lưới; nướng vân mô mới |
| `gan_tuy` | "Human Pancreas Cross section" (S10) | arloopa | https://sketchfab.com/3d-models/f7b30e11b5df445fbdfe0e262e777c85 | Chỉ lấy tá tràng; giảm lưới; nướng vân mô mới |
| `gan_tuy` | "Pancreas" (S39) | CAPTAAINRO | https://sketchfab.com/3d-models/393c64c5d3644a5ea9a598354ce6e749 | Lấy tuỵ, ống tuỵ, túi mật và ống mật; thêm thuỳ nổi nhẹ cho tuỵ; giảm lưới; tuỵ giữ vân màu của mẫu, túi mật nướng vân mới. Dựng thêm mạch nối tuỵ với gan |
| `nephron` | không dùng lưới của mẫu nào | Lab Khoa Học | — | Dựng bằng `tools/than_nephron.py`. Chỉ xem dáng ở "[Free] Nephron 3D Model" (S06), Novsred, https://sketchfab.com/3d-models/c945a7258923402ea1d10fe9463840cc |

**Phần minh hoạ (tự dựng):** cả `nephron`; niệu quản, bàng quang và đoạn nối tĩnh mạch thận trái vào tĩnh mạch lớn của `he_tiet_nieu`; mặt ngoài, nửa thận phía trước, sỏi của `than_cat`; mạch nối tuỵ với gan của `gan_tuy`. Các vật không cùng tỉ lệ.

**Mạch trong `than_cat`:** động mạch, tĩnh mạch gán theo từng cụm lưới liền nhau, mỗi nhánh một màu.

**Chưa chắc:** ba đoạn mạch bị đứt trong mẫu (364, 45 và 6 mặt tam giác) nối theo nhánh gần nhất. Cần giáo viên xem.

**Vân mô** (`*_mau.webp`, `*_noi.webp`) là vân thủ tục nướng bằng `tools/vat_mau_chat_lieu.py`, không lấy từ ảnh chụp mô thật; riêng tuỵ của `gan_tuy` nướng từ vân màu của mẫu S39.

Ảnh 2D (`*.webp`), mặt nạ (`*_mat_na.png`), dải mở nắp (`than_cat_nap.webp`) render từ chính các tệp 3D này bằng `tools/than_anh.py`, đóng gói bằng `tools/than_dong_goi.py`. Màu ảnh 2D cân theo màu đo ở 3D (`tools/than_can_mau.json`).
