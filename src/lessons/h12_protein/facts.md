# Bảng dữ kiện và nguồn · CHEM12-24 · Đông tụ protein và phản ứng màu với nitric acid

Trạng thái: bản dựng thử, chưa có giáo viên Hoá duyệt, chưa đối chiếu trực tiếp sách in Hoá 12 Kết nối tri thức. Mỗi dữ kiện và mỗi con số trong mã của bài (`model.js`, `giao_an.js`, `lesson.js`) đều có đúng một nguồn trong bốn loại: `sach`, `stemlabs`, `khoa_hoc`, `bai_tu_dat` (đối chiếu từ mục 7 của bảng thiết kế `thiet_ke_bai/CHEM12-24.md`).

## 1. Hiện tượng và thông tin từ dự án (`stemlabs`)

| Dữ kiện | Giá trị / nội dung | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|
| Hiện tượng chính và hai tác nhân | Dung dịch lòng trắng trứng đun nóng bị đông tụ; thêm `HNO₃` đặc có kết tủa vàng; chọn tác nhân (nhiệt, acid) | Cấu trúc 2 bàn (`nhiet`, `hno3`), câu hỏi và kết luận | `stemlabs` | Danh mục `catalog/hoa-hoc.csv` dòng CHEM12-24 (`desc_2d`) |
| Biến đổi cấu trúc phân tử khi đun | Chuỗi protein đang cuộn gấp bị duỗi ra khi đun, rồi kết tụ thành mảng | Phần Giải thích, khối Từ cần biết (`tu`) | `stemlabs` | Danh mục `catalog/hoa-hoc.csv` dòng CHEM12-24 (`desc_3d`) |
| Bối cảnh đời sống gợi mở | Làm đậu phụ ở làng Mơ (Hà Nội) dùng nước chua kết tủa protein đậu nành; nấu riêu cua thấy protein đông thành mảng | Câu hỏi gợi mở bước 1 (bài tập ứng dụng thuộc mode Thực tế) | `stemlabs` | Danh mục `catalog/hoa-hoc.csv` dòng CHEM12-24 (`application`) |
| Yêu cầu an toàn với `HNO₃` đặc | `HNO₃` đặc gây bỏng, nhuộm vàng da; ngoài đời thực do giáo viên thực hiện, đeo găng tay và kính bảo hộ | `note` bàn `hno3`, `meta.disclaimer` | `stemlabs` | Danh mục `catalog/hoa-hoc.csv` dòng CHEM12-24 (`safety`, `rationale`) |
| Vị trí bài học trong chương trình | Hoá 12 Kết nối tri thức · Chương 3 Hợp chất chứa nitrogen · Bài 10 Protein và enzyme · tr. 47 | `meta.book` | `stemlabs` | Danh mục `catalog/hoa-hoc.csv` dòng CHEM12-24 |

## 2. Hằng số và phương trình hoá học (`khoa_hoc`)

| Dữ kiện | Giá trị | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|
| Tỉ lệ phản ứng thế nitro vào vòng phenol trên chuỗi protein | `R–C₆H₄OH : HNO₃ : R–C₆H₃(NO₂)OH : H₂O = 1 : 1 : 1 : 1` | Thẻ phương trình `EQ_HNO3`, hàm `thuHno3Dac` trong `model.js` | `khoa_hoc` | Nhóm `–NO₂` thế nguyên tử `H` trên vòng thơm hoạt hoá (như gốc tyrosine) của protein khi gặp `HNO₃` đặc |
| Khối lượng mol `M(HNO₃)` và `M(H₂O)` | `63,012 g/mol` · `18,015 g/mol` | `model.js`, `model.test.mjs` | `khoa_hoc` | Tính từ bảng nguyên tử khối `MASS` trong `app/src/chem/formula.js` |
| Độ tăng khối lượng mỗi mol mắt xích thơm bị thế một nhóm `–NO₂` | `ΔM = 63,012 − 18,015 = 44,997 g/mol` (mắt xích mẫu `C₉H₉NO₂` `163,176 g/mol` → `C₉H₈N₂O₄` `208,173 g/mol`) | `DELTA_M_NITRO` trong `model.js`, `model.test.mjs` | `khoa_hoc` | Kiểm chứng cân bằng nguyên tử bằng `equation(['C9H9NO2', 'HNO3'], ['C9H8N2O4', 'H2O'])` |

## 3. Lượng hoá chất, điều kiện và thông số hiển thị của bài (`bai_tu_dat`)

| Số / tham số | Giá trị | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|
| Nồng độ dung dịch lòng trắng trứng pha sẵn | `2 %` (`CM_PROTEIN = 20,0 mg/mL`), nồng độ quy đổi mắt xích thơm `R–C₆H₄OH` là `C_THOM = 0,010 M` (`10,0 µmol/mL`) | Lọ `prot`, mẫu trong ống cả hai bàn, `model.js` | `bai_tu_dat` | Đặt chẵn để tính khối lượng mảng đông tụ và lượng gốc nitro theo mô hình |
| Thể tích mẫu mỗi ống ở Tiến hành và bước bơm ống hút | `V_MAU_TIEN_HANH = 2,0 mL` (`40,0 mg` protein, `20,0 µmol` `R–C₆H₄OH`); `DRAW_ML_PROT = 1 mL` mỗi lần hút | Bàn `nhiet` (bước 2), bàn `hno3` (bước 3) | `bai_tu_dat` | Bước 2 lấy bằng ống hút rời (`ml: 2`, `drawMl: 1`); bước 3 có sẵn trong ống |
| Thể tích mẫu mỗi ống ở Sát hạch | `V_MAU_SAT_HACH = 1,5 mL` (`30,0 mg` protein, `15,0 µmol` `R–C₆H₄OH`) | Ống `tX`, `tY` trên bàn `hno3` (bước 4) | `bai_tu_dat` | Khác thể tích `2,0 mL` của Tiến hành theo luật CH6 |
| Nồng độ `HNO₃` đặc và số giọt thêm mỗi ống | `C_HNO3_DAC = 14 M`; bước 3: `GIOT_HNO3_BUOC3 = 8 giọt` (`0,40 mL`, `5,60 mmol`); bước 4: `GIOT_HNO3_BUOC4 = 6 giọt` (`0,30 mL`, `4,20 mmol`) | Lọ `hno3`, việc nhỏ giọt bước 3 và bước 4 | `bai_tu_dat` | Tương ứng `HNO₃` đặc phòng thí nghiệm; số giọt bước 4 khác bước 3 (CH6) |
| Thể tích một giọt | `DROP_ML = 0,05 mL` | `model.js` | `bai_tu_dat` | Bằng `DROP_ML` trong `app/src/free/tubechem.js` |
| Các mức nhiệt cốc nước nóng và nhiệt độ đối chứng | `MUC_NHIET_BUOC2 = [70, 85]` °C (mặc định `NHIET_MAC_DINH = 70 °C`), đối chứng `NHIET_DOI_CHUNG = 25 °C` | Bàn `nhiet` (bước 2) | `bai_tu_dat` | Nằm trên vùng biến tính đông tụ của lòng trắng trứng và dưới điểm sôi của nước |
| Cửa sổ theo dõi và tốc độ tua đồng hồ bàn `nhiet` | `WINDOW_NHIET = 90,0 s` mô hình, `SPEED_NHIET = 18` (`5,0 s` thật) | Đồng hồ và `chem` của bàn `nhiet` | `bai_tu_dat` | Dư `30,0 s` sau khi lượt chậm nhất (`70 °C`) đông tụ hoàn toàn |
| Thời gian đông tụ hoàn toàn theo nhiệt độ | `25 °C`: `null` · `70 °C`: `60,0 s` · `85 °C`: `30,0 s` | `BANG_T_DONG_TU` trong `model.js`, bảng số liệu bước 2 | `bai_tu_dat` | Số minh hoạ chiều hướng (nhiệt cao hơn đông tụ sớm hơn), đã rút ngắn so với thật |
| Thời gian lắc ống, cửa sổ theo dõi và tiến độ lúc mới nhỏ ở bàn `hno3` | `DUR_LAC = 1,5 s`, `WINDOW_HNO3 = 3,0 s`, `SPEED_HNO3 = 1`, `TIEN_DO_MOI_NHO = 0,4` | Bàn `hno3` (bước 3 và bước 4) | `bai_tu_dat` | Đạt nhịp thao tác H6 (`1,5–4 s`); lúc mới nhỏ hiện vẩn vàng nhạt trước khi lắc |
| Sức chứa cốc thải | `WASTE_ML = 150 mL` | `rinse(150)` cho cả hai bàn | `bai_tu_dat` | Đủ chứa nhiều lượt Làm lại |
| Độ đục kết tủa nhìn thấy `pptK` | Đông tụ trắng: `0,55` (`40,0 mg`); vẩn vàng lúc mới nhỏ: `0,25`; kết tủa vàng bước 3: `0,60` (`40,90 mg`), bước 4: `0,45` (`30,67 mg`) | `model.js`, hình ống 2D / 3D | `bai_tu_dat` | `pptK` đặt theo mắt cho từng loại kết tủa; trong cùng loại thì tỉ lệ với khối lượng |
| Bảng mã màu hiển thị | `#dcecf5` (trong suốt), `#f5f4ee` (mảng đông tụ trắng), `#f0dc7a` (vẩn vàng nhạt), `#e8c538` (kết tủa vàng), `#f5e79d` (lớp dịch ánh vàng nhạt), `#087b91` và `#c2410c` (màu thẻ hai bàn) | `MAU` trong `model.js`, hình 2D / 3D | `bai_tu_dat` | `#dcecf5` trùng `CLEAR` của `tubechem.js`; các màu còn lại minh hoạ |
| Thông số dựng cốc nước, độ mờ chất lỏng và nhịp giao diện | Cốc `caoCoc = 1,0`, `mucNuocCoc = 0,55`, `hoiCocNong = 0,35`; độ mờ `0,42 · 0,88 · 0,62 · 0,68`; giữ cận cảnh `1,4 s`; nhịp đồng hồ `180 ms`; nhịp ô đọc `0,1 s`; lời báo `5–5,5 s`; tối đa `8` dòng bảng | `HIEN_THI` trong `model.js`, `giao_an.js`, `lesson.js` | `bai_tu_dat` | Tham số hiển thị đồng bộ giữa 2D và 3D |
