# Dữ kiện và nguồn · CHEM11-27 · Alkane: C₆H₁₄ với nước Br₂ và dung dịch KMnO₄

Trạng thái: bản dựng thử, chưa có giáo viên Hoá duyệt, chưa mở sách in để đối chiếu trực tiếp.
Mọi số liệu và hiện tượng trong bài đối chiếu đúng với bảng thiết kế `thiet_ke_bai/CHEM11-27.md` mục 7 (luật cứng 18 `HUONG_DAN_THO_DUNG.md`).

## 1. Bảng số liệu và nguồn

| # | Dữ kiện / Con số | Giá trị | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| 1 | C₆H₁₄ + nước Br₂ lắc ở nhiệt độ thường rồi đặt vào nước ấm hoặc chiếu sáng thì màu nhạt dần | định tính | bàn `br`, phần Giải thích | `stemlabs` | `catalog/hoa-hoc.csv` dòng CHEM11-27 (`desc_2d`, `desc_3d`) |
| 2 | C₆H₁₄ + dung dịch KMnO₄ không đổi màu | định tính | bàn `kmno4` | `stemlabs` | `catalog/hoa-hoc.csv` dòng CHEM11-27 (`desc_2d`) |
| 3 | C₆H₁₄ dùng làm dung môi chiết dầu từ đậu nành, cám gạo mà không phản ứng với dầu; rất dễ cháy, Br₂ độc và gây bỏng | định tính | câu mở đầu bước 1, `note` an toàn hai bàn | `stemlabs` | `catalog/hoa-hoc.csv` dòng CHEM11-27 (`application`, `safety`) |
| 4 | Phương trình thế monobromo: `C₆H₁₄ + Br₂ → C₆H₁₃Br + HBr` | tỉ lệ mol `1 : 1` | `eq` bàn `br`, `model.js` | `khoa_hoc` | phản ứng thế gốc tự do của alkane khi có nhiệt hoặc ánh sáng |
| 5 | Khối lượng riêng d(C₆H₁₄) ở 20 °C | `0,659 g/mL` | `model.js` (`D_HEX`) | `khoa_hoc` | nhỏ hơn nước nên C₆H₁₄ nổi ở lớp trên |
| 6 | Khối lượng mol M(C₆H₁₄) và M(C₆H₁₃Br) | `86,18 g/mol` · `165,07 g/mol` | `model.js` (`M_HEX`, `M_SP`), `model.test.mjs` | `khoa_hoc` | tính từ nguyên tử khối C = 12,011; H = 1,008; Br = 79,904 |
| 7 | Nhiệt độ sôi của C₆H₁₄ ở 1 atm | `68,7 °C` | `model.js` (`T_SOI_HEX`) | `khoa_hoc` | giới hạn trên để chọn nhiệt độ nước ấm an toàn |
| 8 | Thể tích C₆H₁₄ và H₂O ban đầu trong mỗi ống | `1,0 mL` | `model.js` (`V_MAU`), hai bàn `br` và `kmno4` | `bai_tu_dat` | ứng với khoảng `7,65 mmol` C₆H₁₄, luôn rất dư so với Br₂ |
| 9 | Mức nước `fill` của cốc nước `bath` | `0,55` | `opts` của `bath` ở `giao_an.js` (`FILL_BATH`) | `bai_tu_dat` | hiện mực nước đồng nhất ở cả 2D và 3D |
| 10 | Nồng độ và mã màu nước Br₂ | `0,05 M`, `#ec8a2b` | lọ `br2`, hình bàn `br` (`C_BR2_GOC`, `MAU.br2`) | `bai_tu_dat` | khớp nồng độ và mã màu `Br2` trong `app/src/chem/data.js` |
| 11 | Nồng độ và mã màu dung dịch KMnO₄ | `0,01 M`, `#8d3a9c` | lọ `kmno4`, hình bàn `kmno4` (`C_KMNO4_GOC`, `MAU.kmno4`) | `bai_tu_dat` | khớp nồng độ và mã màu `KMnO4` trong `app/src/chem/data.js` |
| 12 | Mã màu chất lỏng không màu và màu thẻ hai bàn | `#dcecf5` · `#c2590c` · `#7b2cbf` | `MAU` trong `model.js` | `bai_tu_dat` | `#dcecf5` khớp `CLEAR` trong `app/src/free/tubechem.js` |
| 13 | Thể tích một giọt | `0,05 mL` | `model.js` (`DROP_ML`) | `bai_tu_dat` | bằng `DROP_ML` trong `app/src/free/tubechem.js` |
| 14 | Lượng Br₂ mỗi giọt (`0,05 mL × 0,05 M`) | `0,0025 mmol/giọt` | `model.js` (`MOL_GIOT_BR2`) | `bai_tu_dat` | suy từ thể tích giọt và nồng độ nước Br₂ |
| 15 | Lượng KMnO₄ mỗi giọt (`0,05 mL × 0,01 M`) | `0,0005 mmol/giọt` | `model.js` (`MOL_GIOT_KMNO4`) | `bai_tu_dat` | suy từ thể tích giọt và nồng độ dung dịch KMnO₄ |
| 16 | Số giọt ở từng bước | `4 giọt` Br₂ (bước 2); `5 giọt` KMnO₄ (bước 3); `4 · 6 · 8 giọt` Br₂ (bước 4) | `giao_an.js`, `model.js` | `bai_tu_dat` | cho ba nồng độ Br₂ `0,010 · 0,015 · 0,020 M` trong 1 mL C₆H₁₄ |
| 17 | Mặc định ban đầu của biến chọn | bước 2: `temp = 40 °C`; bước 4: `giot = 4 giọt`, `temp = 40 °C` | `MAC_DINH_BR` trong `model.js` | `bai_tu_dat` | ở bước 4 mặc định cho `20,0 s`, chưa đạt đích `14–16 s` |
| 18 | Sức chứa cốc thải `wasteMl` | `100 mL` | `rinse(WASTE_ML)` ở cả hai bàn | `bai_tu_dat` | đủ cho nhiều lượt làm lại |
| 19 | Các mức nhiệt độ khảo sát trên bàn `br` | `25 °C` (thường), `40 °C`, `50 °C` (nước ấm) | `DS_NHIET_BUOC2`, `DS_NHIET_BUOC4` | `bai_tu_dat` | thấp hơn nhiệt độ sôi `68,7 °C` của C₆H₁₄ |
| 20 | Tốc độ tiêu thụ Br₂ minh hoạ `TOC_DO` và cửa sổ chờ `CUA_SO` | `0` (25 °C) · `0,0005` (40 °C) · `0,0010 mmol/s` (50 °C); cửa sổ `20,0 s` | `model.js` | `bai_tu_dat` | rút ngắn thời gian để quan sát trên bàn |
| 21 | Hệ số tua thời gian `SPEED_BR` ở bàn `br` | `2,5` | `chem.speed` bàn `br` | `bai_tu_dat` | lượt bước 2 dài `4–8 s` thật; bước 4 dài `4–16 s` thật |
| 22 | Thời gian theo dõi ở bàn `kmno4` và thời gian lắc `THOI_LUONG_LAC` | `3,0 s` theo dõi · `1,5 s` lắc cổ tay | `giao_an.js`, `model.js` | `bai_tu_dat` | thời gian quan sát hai ống sau khi lắc xong |
| 23 | Khoảng thời gian đích bước 4 Sát hạch | `14,0–16,0 s` | `DICH_SAT_HACH` trong `model.js` | `bai_tu_dat` | đạt duy nhất ở `6 giọt` Br₂ và `50 °C` (`15,0 s`) |
| 24 | Dung sai so sánh số thực `EPS` | `1e-9` | `model.js`, `model.test.mjs` | `bai_tu_dat` | dung sai số thực theo đề mục 7 |
| 25 | Độ đục hiển thị `DO_DUC` và hệ số nội suy sắc độ `sacBr2`, `sacKMnO4` | `0,36` (trong) · `0,85` (Br₂ gốc) · `0,88` (KMnO₄ gốc); mũ `0,72` và `0,55` | `model.js`, `giao_an.js` | `bai_tu_dat` | hiển thị rõ ranh giới hai lớp và ba mức độ đậm `0,20 · 0,30 · 0,40` ở 2D/3D |
| 26 | Thời gian giữ cận cảnh `GIU_CAN_CANH`, nhịp cập nhật đồng hồ và vị trí khung phòng `mode3d` / thứ tự lỗ `hole(0, 1)`, `hole(0, 3)` | `1,6 s` cận cảnh · `180 ms` đồng hồ · lỗ `1, 3` | `model.js`, `giao_an.js` | `bai_tu_dat` | thông số hiển thị sân khấu theo khuôn `khuon_ban.js` và bài mốc `h10_toc_do_phan_ung_03` |

## 2. Giản lược của mô hình

- Sau khi lắc `C₆H₁₄` với nước `Br₂`, mô hình coi gần như toàn bộ lượng `Br₂` chuyển sang lớp `C₆H₁₄` `1,0 mL` phía trên, lớp nước dưới gần không màu.
- Tốc độ tiêu thụ `Br₂` ở mỗi mức nhiệt (`40 °C`, `50 °C`) coi không đổi theo thời gian vì lượng `C₆H₁₄` (`~7,65 mmol`) rất dư so với `Br₂` (`0,010–0,020 mmol`); sản phẩm `HBr` sinh ra không làm đổi màu lớp chất lỏng.
