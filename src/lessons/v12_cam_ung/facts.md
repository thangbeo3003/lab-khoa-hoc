# Số liệu bài PHY12-04 (bản 4, 24/12/2026: theo đủ phạm vi sa bàn của STEMLabs)

| Số | Giá trị | Nguồn |
| --- | --- | --- |
| Tốc độ tua bin định mức | 125 vòng/phút | stemlabs (nhiệm vụ "Vì sao rôto Hoà Bình có 48 cực?") |
| Tần số lưới, số cặp cực | 50 Hz, 24 cặp (48 cực) | stemlabs |
| Số tổ máy, công suất mỗi tổ, điện áp máy phát | 8, 240 MW, 15,75 kV | stemlabs |
| Đường dây | 500 kV | stemlabs (bài PHY12-04, mục Thiết bị) |
| f = p·n/60 (n vòng/phút) | công thức | stemlabs (mục Lí thuyết), ghi theo VL12 Bài 17; chưa đối chiếu trang in |
| P = η·ρ·g·Q·H | công thức | stemlabs; khoa_hoc (thuỷ năng) |
| ρ, g | 1 000 kg/m³, 9,81 m/s² | khoa_hoc |
| Mực hồ đầy, mực hạ lưu, cột nước định mức | 117 m, 29 m, 88 m | stemlabs ("số tính của bài", bên đó ghi còn chờ kiểm nguồn) |
| Lưu lượng lớn nhất một tổ | 300 m³/s | stemlabs (số tính của bài) |
| Hiệu suất tua bin, máy phát | 0,93; 0,98 | stemlabs (số tính của bài) |
| Độ mở không tải, hằng số thời gian tăng tốc | 50 %, 4 s | stemlabs (số tính của bài) |
| Cửa sổ hoà lưới | 50 ± 0,2 Hz | stemlabs (quy ước của bài) |
| Ngưỡng vượt tốc | 1,4 × 125 = 175 vòng/phút | stemlabs (số tính của bài) |
| Mực hồ mùa khô | 90 m | stemlabs (phần Vận dụng) |
| Các mức đặt: cửa van 0/30/50/100 %, cặp cực 1/2/12/24, số tổ 1/4/8 | | bai_tu_dat (chọn trong khoảng của STEMLabs) |
| Thời gian mô phỏng một lượt | 30 s | bai_tu_dat |
| Rôto vượt tốc trước khi vào cửa sổ thì không hoà lưới được | luật | bai_tu_dat |
| Bán kính rôto trên hình, kích thước đập, gian máy | | bai_tu_dat (hình không theo tỉ lệ) |

Đáp số kiểm bằng `node --test mo_hinh.test.mjs` (7 phép thử): 24 cặp cực, 48 cực, ω = 13,1 rad/s; 1 cặp cực 2,08 Hz; cửa van 30 % → 75 vòng/phút, 30 Hz; một tổ ≈ 236 MW, 8 tổ ≈ 1 888 MW; hồ 90 m → H = 61 m, ≈ 1 309 MW; mở 100 % không hoà lưới → 250 vòng/phút, vượt tốc.

Đã bỏ khỏi sa bàn: mức 3 000 vòng/phút và tốc độ vành rôto (bán kính 4,0 m là số bài tự đặt; STEMLabs chỉ thử 3 000 vòng/phút trên khung dây ở Lab nguyên lí).

Đối chiếu với bài PHY12-04 trên nhánh `dev` của STEMLabs (bản 24/12): `SA_BAN_PHY12_04/DE_SA_BAN_PHY12_04.md` mục 10, 11. Chỉ lấy số và phạm vi, lời văn tự viết.
