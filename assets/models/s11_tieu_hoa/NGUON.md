# Nguồn hình 3D, 2D · BIO11-20

Giấy phép của bốn mẫu: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Ghi công cũng hiện trong bài, tab Tham số.

| Vật | Mẫu gốc | Tác giả | Link | Đã đổi gì |
|---|---|---|---|---|
| `da_day` | "Stomach" (S07) | SAIKIRAN PANDHINA | https://sketchfab.com/3d-models/29b78b9373c943a8bb6c5c2cf4592967 | Tách thành mảnh có tên, giảm lưới, chỉnh màu vân của mẫu, thêm nhịp co dồn về môn vị |
| `he_tieu_hoa` | "Stomach" (S07) | SAIKIRAN PANDHINA | https://sketchfab.com/3d-models/29b78b9373c943a8bb6c5c2cf4592967 | Lấy dạ dày, thu nhỏ, đặt vào hệ tiêu hoá, chỉnh màu vân của mẫu |
| `he_tieu_hoa` | "Small and large intestine" (S08) | antonia.sundberg | https://sketchfab.com/3d-models/8a1ca8e3ca224cdeb9264674416bde38 | Tách ruột non, ruột già, trực tràng; giảm lưới; chỉnh màu vân của mẫu |
| `he_tieu_hoa` | "Human liver and gallbladder" (S09) | ElliotSS | https://sketchfab.com/3d-models/6c4e9bd0d49f4828b804259330c0c6c4 | Tách gan, túi mật; dời túi mật cho lộ ra; giảm lưới; nướng vân mô mới |
| `he_tieu_hoa` | "Human Pancreas Cross section" (S10) | arloopa | https://sketchfab.com/3d-models/f7b30e11b5df445fbdfe0e262e777c85 | Lấy tuỵ và tá tràng, giảm lưới, nướng vân mô mới |
| `long_ruot`, `thuy_tuc`, `than_lo` | không dùng mẫu nào | Lab Khoa Học | — | Dựng bằng `tools/tieu_hoa_long_ruot.py`, `tieu_hoa_thuy_tuc.py`, `tieu_hoa_than_lo.py` |

**Phần minh hoạ (tự dựng):** cả `long_ruot`, `thuy_tuc`, `than_lo`; đầu, miệng, răng, tuyến nước bọt, thực quản của `he_tieu_hoa`. Các vật không cùng tỉ lệ. Túi mật đặt thấp hơn vị trí thật để nhìn thấy.

**Vân mô** (`*_mau.webp`, `*_noi.webp`) nướng bằng `tools/vat_mau_chat_lieu.py`. Cả vật `da_day`, và dạ dày, ruột của `he_tieu_hoa` nướng từ vân màu của chính mẫu S07, S08 rồi chỉnh màu; phần còn lại là vân thủ tục.

Ảnh 2D, mặt nạ, dải nhịp render từ chính các tệp 3D này bằng `tools/vat_mau_anh.py`, đóng gói bằng `tools/vat_mau_dong_goi.py --bai=tieu_hoa_chung`. Màu ảnh 2D cân theo màu đo ở 3D (`tools/tieu_hoa_chung_can_mau.json`).
