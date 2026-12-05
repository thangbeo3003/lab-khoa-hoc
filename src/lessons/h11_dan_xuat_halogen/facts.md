# Bảng dữ kiện và nguồn · CHEM11-36 · Thuỷ phân bromoethane và nhận biết ion bromide

Trạng thái: bản dựng thử, chưa có giáo viên Hoá học duyệt và chưa đối chiếu trực tiếp sách in. Mọi dữ kiện và con số dưới đây khớp bảng thiết kế `thiet_ke_bai/CHEM11-36.md`; mỗi dòng gắn đúng một trong bốn loại nguồn (`sach`, `stemlabs`, `khoa_hoc`, `bai_tu_dat`).

## 1. Hiện tượng và phương trình hoá học

| Mã | Dữ kiện | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|
| H1 | Gia nhiệt `C₂H₅Br` với dung dịch kiềm, trung hoà rồi thêm `AgNO₃` thấy kết tủa vàng nhạt; đối chứng với ống chưa gia nhiệt; cho đổi thời gian gia nhiệt | lộ trình, bước 2–3, bảng kết quả | `stemlabs` | `catalog/hoa-hoc.csv` dòng `CHEM11-36`, cột `desc_2d` |
| H2 | Trong phản ứng thuỷ phân `C₂H₅Br`, ion `OH⁻` tấn công nguyên tử carbon mang Br và đẩy `Br⁻` ra khỏi phân tử | phần Giải thích, Từ cần biết | `stemlabs` | `catalog/hoa-hoc.csv` dòng `CHEM11-36`, cột `desc_3d` |
| H3 | An toàn: `C₂H₅Br` độc, dễ bay hơi; `NaOH` ăn da; `AgNO₃` làm đen da | `note` của bàn `dun` và bàn `thu` | `stemlabs` | `catalog/hoa-hoc.csv` dòng `CHEM11-36`, cột `safety` |
| H4 | Phương trình thuỷ phân: `C₂H₅Br + NaOH → C₂H₅OH + NaBr` (gia nhiệt); các sản phẩm tan và không màu trong dung dịch loãng | `eq` bước 2, `model.js`, Kết luận bước 2 | `khoa_hoc` | tỉ lệ mol `1 : 1`; CSV không ghi nguyên văn phương trình nên gắn `khoa_hoc` |
| H5 | Phương trình trung hoà kiềm dư: `HNO₃ + NaOH → NaNO₃ + H₂O`; phương trình nhận biết `Br⁻`: `AgNO₃ + NaBr → AgBr↓ + NaNO₃` | `eq` bước 3–4, `model.js` | `khoa_hoc` | tỉ lệ mol `1 : 1`; ion `NO₃⁻` không tạo kết tủa với `Ag⁺` |
| H6 | Nếu còn `OH⁻` dư khi thêm `AgNO₃`, ion `Ag⁺` tạo kết tủa `Ag₂O` nâu đen (`2Ag⁺ + 2OH⁻ → Ag₂O↓ + H₂O`) ở cả hai ống, che mất màu vàng nhạt của `AgBr` | phần Giải thích, Từ cần biết | `khoa_hoc` | lý do bắt buộc trung hoà kiềm dư bằng `HNO₃` trước khi nhỏ `AgNO₃` |
| H7 | Ở 25 °C không gia nhiệt: dung dịch `NaBr` cho ngay kết tủa vàng nhạt `AgBr` với `AgNO₃` (khớp kho chung `chem/data.js`); `C₂H₅Br` có liên kết cộng hoá trị C–Br nên không tự phân li ra `Br⁻`, không tạo kết tủa | bước 4 (Sát hạch), Kết luận bước 3–4 | `khoa_hoc` | cơ sở phân biệt hai ống mất nhãn `C₂H₅Br` và `NaBr` |

## 2. Bảng con số trong mô hình và giao diện

| Mã | Đại lượng / hằng số trong mã | Giá trị | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| S1 | `V_MAU_ML`, `C_MAU` | `1 mL`, `0,04 M` (`0,04 mmol`) | lượng tính cho một phần mẫu ở B1–B2 và mẫu bước 4 | `bai_tu_dat` | `C₂H₅Br` ngoài kho chung, `model.js` tự tính |
| S2 | `V_B1_GOC_ML` | `2 mL` | mực mẫu gốc ban đầu mỗi ống trên bàn `dun` | `bai_tu_dat` | chứa dư để bước 3 chỉ trích một phần sang ống thử |
| S3 | `C_NAOH`, `GIOT_NAOH_B1`, `GIOT_NAOH` | `1,0 M`, `12 giọt` vào mỗi ống gốc `2 mL` ở B1 (`0,60 mmol`), tức `6 giọt` (`0,30 mmol`) cho mỗi phần mẫu `1 mL` trích sang B2 | lọ `naoh`, việc 1 bàn `dun` và phần trích sang bước 3 | `bai_tu_dat` | nồng độ bằng kho chung `chem/data.js`; `NaOH` dư so với `C₂H₅Br`; khớp `theTichB1` (`2,6 mL`) = `2 ×` phần trích đầu `theTichB3` (`1,3 mL`) |
| S4 | `MUC_PHUT`, `PHUT_MAC_DINH`, `SO_MUC_BAT_BUOC` | `1 · 2 · 4 phút`, mặc định `2 phút`, bắt buộc `≥ 2 mức` | việc chọn thời gian bàn `dun`, điều kiện mở bước 4 | `bai_tu_dat` | hoàn tất ít nhất 2 mức thời gian ngâm khác nhau để so xu hướng |
| S5 | `PHUT_SANG_GIAY` | `60 s/phút` | đổi phút sang giây trên đồng hồ bàn `dun` (`60 · 120 · 240 s`) | `khoa_hoc` | quy đổi đơn vị thời gian chuẩn |
| S6 | `NHIET_NGAM`, `MUC_NUOC_COC`, `NHIET_PHONG` | `50 °C` (`fill: 0,55`) · `25 °C` | cốc nước ấm `bath` và ống đối chứng bàn `dun` | `bai_tu_dat` | dưới 60 °C, ngâm nước ấm thay cho đun lửa trần |
| S7 | `DIEM_SOI_C2H5BR` | `38,4 °C` (ở 1 atm) | `note` bàn `dun` | `khoa_hoc` | `C₂H₅Br` sôi thấp và hơi dễ cháy nên không đun trên đèn cồn hở |
| S8 | `THOI_GIAN_BAN_HUY_PHUT` | `1 phút` (`h = 1 - 0,5^phut`) | hàm `thuyPhan` trong `model.js` | `bai_tu_dat` | minh hoạ lượng `Br⁻` tăng dần theo thời gian ngâm (`50 % · 75 % · 93,75 %`) |
| S9 | `THOI_GIAN_NGAM_THUC` | `3,5 s` | thời lượng chạy thực của lượt ngâm trên bàn `dun` | `bai_tu_dat` | rút ngắn thời gian thực để vừa nhịp thao tác H6 (`1,5–4 s`) |
| S10 | `C_HNO3`, `GIOT_HNO3` | `1,0 M`, `7 giọt` (`0,35 mmol`) | lọ `hno3` và việc trung hoà ở bước 3 | `bai_tu_dat` | nồng độ bằng `chem/data.js`; trung hoà hết lượng `NaOH` dư (`0,2625–0,30 mmol`) |
| S11 | `C_AGNO3`, `GIOT_AG_B3`, `GIOT_AG_B4` | `0,1 M`, `10 giọt` (bước 3) · `5 giọt` (bước 4) | lọ `ag`, việc nhỏ `AgNO₃` ở bước 3 và bước 4 | `bai_tu_dat` | nồng độ bằng `chem/data.js`; bước 3 cho `0,05 mmol Ag⁺` dư, bước 4 cho `0,025 mmol Ag⁺` |
| S12 | `GIOT_ML` | `0,05 mL` | thể tích một giọt trong `model.js` | `bai_tu_dat` | bằng `DROP_ML` trong `app/src/free/tubechem.js` |
| S13 | `WASTE_ML` | `50 mL` | `rinse(50)` ở cả hai bàn | `bai_tu_dat` | sức chứa cốc thải cho nhiều lượt rửa ống nghiệm |
| S14 | `THOI_GIAN_KET_TUA` | `1,5 s` | hoạt cảnh hiện dần kết tủa `AgBr` ở bước 3–4 | `bai_tu_dat` | kết tủa hiện dần rồi lắng xuống đáy ống |
| S15 | `PPT_K_MAX` | `0,9` | hệ số độ dày lớp kết tủa tối đa (`pptK`) | `bai_tu_dat` | tỷ lệ hiển thị chiều cao lớp kết tủa trong ống |
| S16 | `MAU.trong`, `MAU.agbr` | `#dcecf5`, `#efe3b0` | màu dung dịch trong suốt và kết tủa vàng nhạt | `bai_tu_dat` | `#dcecf5` lấy từ `CLEAR` (`free/tubechem.js`), `#efe3b0` minh hoạ màu vàng nhạt |
| S17 | `M_C2H5BR`, `M_AGBR` | `108,966 g/mol` (`108,97`) · `187,772 g/mol` (`187,77`) | tính khối lượng `AgBr` theo mô hình và kiểm thử | `khoa_hoc` | tính từ `molarMass` trong `app/src/chem/formula.js` |
| S18 | Hằng số băm `xao(seed)` và `seedPhien` | `2654435761`, `13`, `1274126177`, `31`, `% 9000 + 11` | trộn thứ tự ống X, Y ở Sát hạch | `bai_tu_dat` | băm tất định không xen kẽ chẵn lẻ đều, hạt giống đầu lấy theo phiên |
| S19 | `GIU_CAN_CANH_S`, `DO_DUC_TRONG`, `DO_DUC_SAU_KIEM`, `DO_DUC_KET_TUA`, `TY_LE_PHA_MAU_AGBR`, `MUC_TAM_NUOC_AM` | `1,6 s`, `0,36`, `0,38`, `0,72`, `0,45`, `0,14` | thời gian giữ cận cảnh, độ đục dung dịch / huyền phù `AgBr` và mức lăn tăn cốc nước ấm | `bai_tu_dat` | thông số hiển thị minh hoạ trên bàn 2D / 3D |

## 3. Kiểm thử tự động

Chạy `node model.test.mjs`: kiểm tra khối lượng mol, đối chứng `0 phút` (`0 mg AgBr`), ba mức `1 · 2 · 4 phút` (`3,76 · 5,63 · 7,04 mg AgBr`), trường hợp chưa đủ `HNO₃` trung hoà, bảo toàn số mol, kết tủa Sát hạch (`4,69 mg` cho `NaBr`, `0 mg` cho `C₂H₅Br`) và tính không xen kẽ đều của `xao(seed)`.
