# Bảng dữ kiện và nguồn · CHEM12-07 · Thuỷ phân ester trong môi trường acid và base

Trạng thái: dựng theo bảng thiết kế `thiet_ke_bai/CHEM12-07.md` đã được Lead duyệt (05/12/2026). Chưa có giáo viên Hoá duyệt, chưa mở đối chiếu trực tiếp sách in gốc.

Mỗi con số và hiện tượng dùng trong `model.js`, `giao_an.js`, `lesson.js` đều dẫn về đúng một trong bốn loại nguồn (`sach`, `stemlabs`, `khoa_hoc`, `bai_tu_dat`).

## 1. Dữ kiện hiện tượng và kịch bản (`stemlabs`)

| Mã | Dữ kiện / con số | Giá trị trong mã | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| D1 | Khảo sát ba ống môi trường `H₂O`, `H₂SO₄`, `NaOH` đun cách thuỷ ở `60 °C` trong tối đa `15 phút`; lặp lại ống `H₂SO₄` ở `40 °C` | `NHIET_BUOC_2 = 60`, `TG_BUOC_3 = 15`, mức `40 °C` ở `DS_NHIET_BUOC_3` | cấu trúc hai bàn `mt`, `nhiet` và biến chọn | `stemlabs` | kịch bản nhiệm vụ `CHEM12-07` (`bathT_C=60`, `40`, `t_max_min=15`) và `catalog/hoa-hoc.csv` (`desc_2d`) |
| D2 | Thể tích `CH₃COOC₂H₅` thêm vào mỗi ống ở phần Tiến hành | `V_ESTER_TIEN_HANH = 2,0 mL` (`20,48 mmol`) | bước 2 (`mt`), bước 3 (`nhiet`) | `stemlabs` | nhiệm vụ `CHEM12-07` (`simPreset: ester=ethylAcetate; ester_mL=2`) |
| D3 | Thứ tự tốc độ giảm lớp ester `NaOH > H₂SO₄ > H₂O`; ống `NaOH` mất hết lớp, ống `H₂SO₄` còn lớp ester (phản ứng thuận nghịch); ở `40 °C` chậm hơn ở `60 °C` | định tính | hiện tượng hai lớp, bảng số liệu, câu Kết luận | `stemlabs` | tiêu chí thành công trong nhiệm vụ `CHEM12-07` và `catalog/hoa-hoc.csv` (`desc_2d`, `desc_3d`) |
| D4 | An toàn: `NaOH`, `H₂SO₄` gây bỏng; ester dễ cháy – chỉ đun cách thuỷ, không dùng ngọn lửa trần | định tính | dùng cốc nước nóng `bath`, `note` trên hai bàn | `stemlabs` | `catalog/hoa-hoc.csv` cột `safety` và nhiệm vụ `CHEM12-07` |

## 2. Hằng số và phương trình khoa học (`khoa_hoc`)

| Mã | Đại lượng / phương trình | Giá trị trong mã | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| K1 | Phương trình thuỷ phân thuận nghịch trong acid (`CH₃COOC₂H₅ + H₂O ⇌ CH₃COOH + C₂H₅OH`) và xà phòng hoá một chiều trong kiềm (`CH₃COOC₂H₅ + NaOH → CH₃COONa + C₂H₅OH`) | `EQ_BUOC_2`, `EQ_BUOC_3` (tỉ lệ mol `1 : 1`) | dải phương trình, `model.js`, câu Kết luận | `khoa_hoc` | phương trình hoá hữu cơ chuẩn, kiểm chứng cân bằng bằng `equation()` trong `model.test.mjs` |
| K2 | Khối lượng riêng `d(CH₃COOC₂H₅)` ở 20 °C và độ tan nhẹ trong nước | `D_ESTER = 0,902 g/mL` (`< 1,00 g/mL`); `DO_TAN_ESTER_G_100ML = 8 g/100 mL` | tách hai lớp (ester nổi trên), tính `C_ESTER ≈ 10,2377 mmol/mL` | `khoa_hoc` | nhẹ hơn nước nên nổi thành lớp trên; mô hình bỏ qua phần ester tan vào lớp nước |
| K3 | Nhiệt độ sôi của `CH₃COOC₂H₅` ở 1 atm | `NHIET_SOI_ESTER = 77,1 °C` | giới hạn nhiệt độ cốc nước (`≤ 65 °C`), `note`, Kết luận bước 3 | `khoa_hoc` | hằng số vật lí ở 1 atm |
| K4 | Khối lượng mol `M(CH₃COOC₂H₅)`, `M(CH₃COOH)`, `M(C₂H₅OH)`, `M(CH₃COONa)`, `M(H₂O)` | `88,106 · 60,052 · 46,069 · 82,034 · 18,015 g/mol` | `M_ESTER`, `M_ACID`, `M_ETOH`, `M_ACNA`, `M_H2O` trong `model.js` | `khoa_hoc` | tính từ nguyên tử khối chuẩn trong `app/src/chem/formula.js` |

## 3. Tham số bài tự đặt (`bai_tu_dat`)

| Mã | Tham số | Giá trị trong mã | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| B1 | Thể tích và nồng độ dung dịch môi trường có sẵn trong mỗi ống | `V_DD = 4,0 mL`: `H₂O` · `H₂SO₄` `C_H2SO4 = 2,0 M` (`8,00 mmol`) · `NaOH` `C_NAOH = 6,0 M` (`24,00 mmol`) | mọi ống trên bàn `mt`, `nhiet` | `bai_tu_dat` | nhiệm vụ STEMLabs ghi "NaOH loãng"; bài tự đặt `NaOH 6,0 M` (đặc hơn) để NaOH dư so với ester (`24,00 mmol > 20,48 mmol` theo tỉ lệ `1 : 1` khi lớp ester mất hết) |
| B2 | Điều kiện riêng của bước Sát hạch | `V_ESTER_SAT_HACH = 1,5 mL` (`15,36 mmol`), `NHIET_SAT_HACH = 65 °C`, `TG_SAT_HACH = 12 phút` | bước 4 trên bàn `mt` | `bai_tu_dat` | khác mọi lượt ở Tiến hành để đáp số chưa từng xuất hiện trước đó |
| B3 | Các mức lựa chọn thời gian (bước 2), nhiệt độ (bước 3) và nhiệt độ đối chứng | bước 2: `DS_TG_BUOC_2 = [5, 10, 15]` phút (mặc định `5`, bắt buộc `5` và `15`); bước 3: `DS_NHIET_BUOC_3 = [40, 50, 60]` °C (mặc định `40`, bắt buộc `40` và `60`), `NHIET_DOI_CHUNG = 25 °C` | bảng việc hai bàn `mt`, `nhiet` | `bai_tu_dat` | mở thêm các mốc trung gian `5, 10 phút` và `50 °C` để quan sát diễn biến |
| B4 | Tham số động học và cân bằng minh hoạ của mô hình | `heSoNhiet(T) = 2^((T - 60)/10)`, `R_BASE_60 = 0,25 mL/phút`, `ALPHA_EQ_ACID = 0,36`, `TAU_ACID_60 = 3,75 phút`, `R_WATER_60 = 0,004 mL/phút`, `TRAN_NUOC = 0,05` | `trangThaiEster` trong `model.js` | `bai_tu_dat` | số minh hoạ chiều hướng tốc độ và giới hạn cân bằng |
| B5 | Hệ số tua thời gian `SPEED_CHEM`, đổi phút sang giây, thời gian lắc `THOI_LUONG_LAC` và sức chứa cốc thải `WASTE_ML` | `SPEED_CHEM = 150` (`2,0–6,0 s` thực, `PHUT_SANG_GIAY = 60`), `THOI_LUONG_LAC = 1,5 s`, `WASTE_ML = 150 mL` | `chem.speed`, `shake`, `rinse(150)` | `bai_tu_dat` | lượt chạy dài nhất `6,0 s` thật (`≤ 6 s`, CD9); động tác lắc `1,5 s` (đúng H6 `1,5–4 s`) |
| B6 | Chiều cao, mức nước `fill` của cốc `bath` và mã màu, độ đục hiển thị | `CAO_COC_BATH = 1,0`, `FILL_BATH = 0,55`; lớp dưới `#dcecf5` (`0,32`), lớp ester trên `#f3e2a8` (`0,72`); màu bàn `#087b91`, `#c2410c` | `MAU`, `DO_DUC`, `opts` của `bath` | `bai_tu_dat` | `#dcecf5` bằng `CLEAR` trong `free/tubechem.js`; `#f3e2a8` ánh vàng rơm nhạt minh hoạ chiết suất lớp ester để đọc rõ vạch ranh giới |
