# Bảng dữ kiện và nguồn · CHEM10-12 · Oxide và hydroxide chu kì 3

Trạng thái: dựng theo bảng thiết kế `thiet_ke_bai/CHEM10-12.md` đã duyệt (05/12/2026). Chưa có giáo viên Hoá duyệt, chưa mở đối chiếu sách in gốc.

Mỗi con số và hiện tượng dùng trong `model.js`, `giao_an.js`, `lesson.js` đều dẫn về đúng một trong bốn loại nguồn (`sach`, `stemlabs`, `khoa_hoc`, `bai_tu_dat`).

## 1. Dữ kiện hiện tượng và biến chọn

| Mã | Dữ kiện / con số | Giá trị trong mã | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| D1 | Khảo sát Na₂O, MgO, P₂O₅ cho vào nước rồi thử quỳ tím; nhỏ Na₂CO₃ vào HNO₃ loãng thấy sủi khí CO₂ | — | cấu trúc bàn `oxide` và bàn `co2` | `stemlabs` | `catalog/hoa-hoc.csv` dòng CHEM10-12 (`desc_2d`) |
| D2 | Biến cho chọn: oxide khảo sát, chất chỉ thị, lượng chất | — | các việc `choose` / `prepare` trên hai bàn | `stemlabs` | `catalog/hoa-hoc.csv` dòng CHEM10-12 (`desc_2d`) |
| D3 | An toàn: P₂O₅ hút ẩm mạnh và ăn mòn, Na₂O ăn da, HNO₃ gây bỏng; dùng lượng nhỏ, đeo kính và găng | — | `note` của hai bàn | `stemlabs` | `catalog/hoa-hoc.csv` dòng CHEM10-12 (`safety`) |
| D4 | Phương trình phản ứng của Na₂O, MgO, P₂O₅ với H₂O và Na₂CO₃ với HNO₃ | `PHUONG_TRINH_OXIDE`, `eq` hai bàn | dải phương trình, bảng, kết luận | `khoa_hoc` | cân bằng hoá học vô cơ chuẩn |

## 2. Hằng số khoa học (`khoa_hoc`)

| Mã | Đại lượng | Giá trị | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| K1 | Khối lượng mol M(Na₂O), M(MgO), M(P₂O₅), M(CO₂) | `61,98 · 40,31 · 141,94 · 44,01 g/mol` | `model.js` (`M_NA2O`, `M_MGO`, `M_P2O5`, `M_CO2`) | `khoa_hoc` | tính từ nguyên tử khối chuẩn |
| K2 | Khối lượng mol M(H₂O) và khối lượng riêng nước ở 25 °C | `18,02 g/mol · 1,00 g/mL` | `model.js` (`M_H2O`, `D_H2O`) | `khoa_hoc` | 3 mL nước ≈ 166,5 mmol H₂O (nước rất dư so với bột oxide) |
| K3 | Tích số tan Ksp(Mg(OH)₂) ở 25 °C | `5,61 × 10⁻¹²` | `model.js` (`KSP_MGOH2`) | `khoa_hoc` | độ tan cân bằng s = (Ksp / 4)^(1/3) ≈ 1,12 × 10⁻⁴ M, pH ≈ 10,35 |
| K4 | Hằng số phân li nấc 1 Ka1(H₃PO₄) ở 25 °C | `7,1 × 10⁻³` | `model.js` (`KA1_H3PO4`) | `khoa_hoc` | tính [H⁺] và pH dung dịch H₃PO₄ |
| K5 | pH nước cất ở 25 °C và trần thang pH dung dịch nước thường gặp | `7,0` và `14,0` | `model.js` (`PH_NUOC_CAT`, `PH_TRAN`) | `khoa_hoc` | thang pH chuẩn ở 25 °C |

## 3. Tham số bài tự đặt (`bai_tu_dat`)

| Mã | Tham số | Giá trị | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| B1 | Thể tích nước cất ban đầu mỗi ống bàn `oxide` | `3 mL` | `V_NUOC_OXIDE_ML` | `bai_tu_dat` | vừa cỡ hiển thị trong ống nghiệm 15 mL |
| B2 | Mức lượng bột oxide ước lượng trên thìa | `≈ 0,02 · ≈ 0,05 · ≈ 0,10 g` (mặc định `0,05 g`) | `MUC_LUONG_BOT`, `LUONG_BOT_MAC_DINH` | `bai_tu_dat` | ước lượng bằng thìa, không dùng cân |
| B3 | Thời gian lắc ống nghiệm hoà tan bột | `1,5 s` | `THOI_GIAN_LAC` | `bai_tu_dat` | đạt nhịp thao tác H6 (1,5–4 s) |
| B4 | Thời gian màu chỉ thị lan đều trong ống | `1,2 s` | `THOI_GIAN_LAN_MAU` | `bai_tu_dat` | hiệu ứng chuyển màu mượt sau khi nhỏ giọt |
| B5 | Số giọt chỉ thị nhỏ vào mỗi ống | `3 giọt` | `SO_GIOT_CHI_THI` | `bai_tu_dat` | đồng bộ mức giọt chỉ thị với bài mốc |
| B6 | Ngưỡng màu đậm / nhạt theo pH | quỳ: `< 5` đỏ, `5–8` vẫn tím, `8–12` xanh nhạt, `≥ 12` xanh đậm; PP: `≤ 8,2` không đổi màu, `8,2–12` hồng nhạt, `≥ 12` hồng đậm | `NGUONG_QUY_DO`, `NGUONG_QUY_TIM_TREN`, `NGUONG_PP_DOI_MAU`, `NGUONG_KIEM_MANH` | `bai_tu_dat` | tách vùng base yếu (~10,35) và kiềm mạnh (> 13); PP trong NaOH hiện màu hồng ngay khi nhỏ, bài không dựng hiện tượng phai màu trong kiềm đặc |
| B7 | Thể tích mỗi ống bàn `co2` và nồng độ HNO₃ loãng | `2 mL`, `0,25 M` (`0,500 mmol` HNO₃) | `V_BAN_CO2_ML`, `C_HNO3` | `bai_tu_dat` | vừa hết acid ở đúng 10 giọt Na₂CO₃ 0,5 M |
| B8 | Nồng độ dung dịch Na₂CO₃ | `0,5 M` | `C_NA2CO3` | `bai_tu_dat` | bằng nồng độ Na₂CO₃ trong kho chung `chem/data.js` |
| B9 | Lựa chọn số giọt Na₂CO₃ mỗi đợt và trần tổng giọt | `5 · 10 · 15 giọt` (mặc định `5 giọt`), tối đa `60 giọt` | `MUC_GIOT_CO3`, `GIOT_CO3_MAC_DINH`, `GIOT_CO3_TOI_DA` | `bai_tu_dat` | tổng ≥ 11 giọt ở đợt không sủi thêm bọt thì hoàn thành màn; trần 60 giọt giữ thể tích ≤ 5 mL trong ống |
| B10 | Thời gian diễn ra sủi bọt khí CO₂ mỗi đợt | `2,0 s` | `THOI_GIAN_SUI_CO2` | `bai_tu_dat` | bọt khí nổi rõ rồi dịu dần |
| B11 | Thể tích một giọt | `0,05 mL` | `GIOT_ML` | `bai_tu_dat` | bằng `DROP_ML` trong `free/tubechem.js` |
| B12 | Sức chứa cốc thải `wasteMl` | `100 mL` | `WASTE_ML` | `bai_tu_dat` | truyền vào `rinse(WASTE_ML)` |
| B13 | Tỉ lệ độ dày lớp cặn trắng MgO dưới đáy ống | `0,45` | `MUC_CAN_MGO` | `bai_tu_dat` | nhìn rõ lớp cặn trắng ở cả 2D và 3D |
| B14 | Mã màu hiển thị nước, chỉ thị và cặn trắng | `#dcecf5`, `#1f5cc0`, `#6ea3e8`, `#d64545`, `#8a5ad6`, `#e0489a`, `#f2a7cc`, `#f2f4f6`, `#f2f2ee` | các hằng `MAU_*` trong `model.js` | `bai_tu_dat` | màu minh hoạ trên màn hình |
