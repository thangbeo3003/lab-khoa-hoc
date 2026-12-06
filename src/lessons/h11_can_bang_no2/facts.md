# Dữ kiện và nguồn · CHEM11-01 · Chuyển dịch cân bằng 2NO₂ ⇌ N₂O₄ và thuỷ phân CH₃COONa

Bài dựng theo bảng thiết kế `thiet_ke_bai/CHEM11-01.md` (Hoá 11 Kết nối tri thức, chương 1 Cân bằng hoá học, bài 1 Khái niệm về cân bằng hoá học, tr. 10–11). Mọi chất ngoài kho chung (`NO₂`, `N₂O₄`, `CH₃COONa`) do `model.js` của bài tự tính, không sửa kho `app/src/chem/`.

## Bảng nguồn từng dữ kiện và con số trong mã

| Dữ kiện / Con số | Giá trị | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|
| Thí nghiệm 1: ống khí `NO₂ / N₂O₄` ngâm nước đá và nước nóng đổi màu theo nhiệt độ | định tính | bàn `no2`, `sat`, hiện tượng | `sach` | Hoá 11 KNTT Bài 1, tr. 10 (qua mô tả của dự án; chưa đối chiếu sách in) |
| Thí nghiệm thuỷ phân `CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻` (dung dịch `CH₃COONa` + phenolphthalein thu nhiệt, đun nóng màu hồng đậm hơn) | định tính | bàn `muoi`, hiện tượng, Giải thích | `stemlabs` | Danh mục và tài liệu nghiên cứu CHEM11-01 của dự án |
| Enthalpy phản ứng `2NO₂(g) ⇌ N₂O₄(g)` | `ΔrH° = −57,23 kJ/mol` | `model.js` (`DH_NO2`), phương trình, Giải thích | `stemlabs` | Tài liệu nhiệm vụ CHEM11-01 của dự án |
| Năng lượng tự do tạo thành chuẩn ở `25 °C`, `1 bar` và hằng số `Kp(25 °C)` | `ΔfG°(NO₂) = 51,31`, `ΔfG°(N₂O₄) = 97,89 kJ/mol` → `Kp(25 °C) = 6,74` | `model.js` (`DFG_NO2`, `DFG_N2O4`, `KP_NO2_298`) | `stemlabs` | Tài liệu nhiệm vụ CHEM11-01 (dẫn bảng CRC) |
| Phần mol `NO₂` ở áp suất cố định `1 bar` tại `0 · 25 · 80 °C` và tỉ lệ `[NO₂](80 °C)/[NO₂](0 °C)` | `12,5 % · 31,8 % · 86,2 %`; gấp `≈ 5,3 lần` | `model.js` (`canBangDangAp`), `model.test.mjs` | `stemlabs` | Đáp số đã kiểm của tài liệu nhiệm vụ CHEM11-01 |
| An toàn: `NO₂` rất độc, gây phù phổi muộn – không tự điều chế; ống kín chứa khí có thể vỡ khi đun | định tính | `opts: { kin: true }`, không lửa trần, `note` | `stemlabs` | Cột an toàn trong danh mục CHEM11-01 |
| Hằng số khí lí tưởng `R`, `R_BAR` và nhiệt độ chuẩn `T_KELVIN`, `T0` | `8,3144626 J/(mol·K)`, `0,083144626 L·bar/(mol·K)`, `273,15 K`, `298,15 K` | `model.js` (van't Hoff, `Kc`, `P`) | `khoa_hoc` | Hằng số vật lí chuẩn IUPAC |
| Khối lượng mol `M(NO₂)`, `M(N₂O₄)`, `M(CH₃COONa)`, `M(CH₃COOH)`, `M(H₂O)` | `46,005 · 92,010 · 82,034 · 60,052 · 18,015 g/mol` | `model.js`, `model.test.mjs` | `khoa_hoc` | Tính từ `MASS` trong `app/src/chem/formula.js` |
| Hằng số thuỷ phân `CH₃COO⁻` ở `25 °C` (`Kw`, `Ka`) và enthalpy thuỷ phân `ΔrH°(hyd)` | `Kw = 1,00×10⁻¹⁴`, `Ka(CH₃COOH) = 1,754×10⁻⁵` → `Kh(25 °C) = 5,701×10⁻¹⁰`; `ΔrH°(hyd) = +56,25 kJ/mol` | `model.js` (`thuyPhan`) trên bàn `muoi` | `khoa_hoc` | Số liệu nhiệt động dung dịch nước chuẩn (`ΔrH°(H₂O) = 55,84`, `ΔrH°(CH₃COOH) = −0,41 kJ/mol`) |
| Thể tích ống kín `vNo2Ml` và tổng lượng khí quy đổi `n0No2Mmol` | `15,0 mL`, `1,000 mmol` (`c₀ = 66,67 mM`, `P(25 °C) = 0,98 bar`) | bàn `no2`, `sat` (`model.js`) | `bai_tu_dat` | `15,0 mL` bằng dung tích ống `tube` trong bộ máy; `1,000 mmol` tiện kiểm bảo toàn nguyên tố |
| Các mức nhiệt độ cốc nước ở bước 2 (`no2`) và bước 3 (`muoi`) | bước 2: `0 · 50 · 80 °C` (bắt buộc `0`, `80`; mặc định `0`); bước 3: `0 · 60 · 80 °C` (bắt buộc `60`, `80`; mặc định `60`); đối chứng `25 °C` | `model.js`, `giao_an.js` | `bai_tu_dat` | `0`, `25`, `80 °C` lấy theo kịch bản dự án; thêm `50 °C` và `60 °C` làm mức trung gian |
| Khoảng chọn nhiệt độ `SAT_RANGE` và 3 khoảng mục tiêu `MUC_TIEU` ở bước 4 (`sat`) | `5–90 °C`, bước `5 °C`, mặc định `25 °C`; 3 mục tiêu: `18–26 %` (`10–15 °C`), `40–49 %` (`35–40 °C`), `68–76 %` (`65–70 °C`) | `model.js`, `giao_an.js` bàn `sat` | `bai_tu_dat` | Không mức đạt đích nào trùng `0 · 25 · 50 · 80 °C` của bước 2; mặc định `25 °C` nằm ngoài cả 3 đích |
| Dung dịch `CH₃COONa` có sẵn và lượng phenolphthalein nhỏ vào mỗi ống bàn `muoi` | `3,0 mL` `CH₃COONa 0,50 M` (`1,50 mmol`), `3 giọt` (`0,15 mL`) `pp` → `V = 3,15 mL`, `C = 0,4762 M` | `model.js`, `giao_an.js` bàn `muoi` | `bai_tu_dat` | Một giọt `DROP_ML = 0,05 mL` bằng `free/tubechem.js` |
| Cửa sổ theo dõi `WINDOW`, hệ số tua `SPEED`, hằng số truyền nhiệt `TAU` | `60 s`, `SPEED = 15` (`4,0 s` thật), `TAU = 12,0 s` | `model.js`, `giao_an.js` | `bai_tu_dat` | Lượt chạy `4,0 s ≤ 6,0 s` thật; hàm truyền nhiệt minh hoạ chiều hướng đạt cân bằng |
| Sức chứa cốc thải `cocThaiMl`, cỡ cốc `caoCoc`, mức nước `mucNuocCoc`, mã màu gốc | `150 mL`, `h = 1,0`, `fill = 0,55`; `#7a260a`, `#e0489a`, `#dcecf5`, `#f2f4f6`, màu thẻ bàn `#9a3412`, `#be185d`, `#087b91` | `model.js`, `giao_an.js` | `bai_tu_dat` | `#e0489a` bằng `INDICATOR.pp`, `#dcecf5` bằng `CLEAR` |
| Mốc chuẩn hoá nồng độ `NO₂` khi tính độ đậm màu `cMaxNo2` | `50,0 mM` | `model.js` (`THANG_MAU`) | `bai_tu_dat` | Gần `[NO₂](90 °C) = 50,20 mM` |
| Số mũ đường cong độ đậm màu khí `NO₂` (`muNo2`) | `0,62` | `model.js` (`THANG_MAU`) | `bai_tu_dat` | Tách biệt rõ 4 mức `0 · 25 · 50 · 80 °C` trên ảnh 2D/3D |
| Sàn độ đậm màu khí `NO₂` (`kMauMin`) | `0,12` | `model.js` (`THANG_MAU`) | `bai_tu_dat` | Giữ sắc nâu rất nhạt còn đọc được ở nhiệt độ thấp |
| Hệ số độ mờ đục khí `NO₂` (`opNo2Nen`, `opNo2Bien`) | `0,30` và `0,58` (`opacity = 0,30 + 0,58·kMau`) | `model.js` (`THANG_MAU`) | `bai_tu_dat` | Dải độ mờ đục `0,44 → 0,84` giữa `0 °C` và `80 °C` |
| Mốc chuẩn hoá nồng độ `[OH⁻]` khi tính độ đậm màu hồng (`ohMaxUm`) | `100,0 µM` | `model.js` (`THANG_MAU`) | `bai_tu_dat` | Gần `[OH⁻](80 °C) = 96,43 µM` |
| Số mũ đường cong độ đậm màu hồng phenolphthalein (`muHong`) | `0,65` | `model.js` (`THANG_MAU`) | `bai_tu_dat` | Tách biệt 4 sắc màu hồng |
| Sàn độ đậm màu hồng (`kHongMin`) | `0,08` | `model.js` (`THANG_MAU`) | `bai_tu_dat` | Giữ phớt hồng rất mờ ở `0 °C` |
| Hệ số độ mờ đục dung dịch hồng (`opHongNen`, `opHongBien`) | `0,34` và `0,52` (`opacity = 0,34 + 0,52·kHong`) | `model.js` (`THANG_MAU`) | `bai_tu_dat` | Dải độ mờ đục `0,42 → 0,85` giữa `0 °C` và `80 °C` |
| Các ngưỡng hiển thị giao diện (`HIEN_THI`) | giữ cận cảnh `1,5 s`, nhịp đồng hồ `180 ms`, nhịp ô đọc `0,18 s`, thời gian lời báo `4,5–5,0 s`, hẹn ảnh nhỏ `450/500/1600 ms`, ngưỡng xoay `0,35`, tối đa `12` dòng bảng, hơi nóng cốc `0,32` từ `50 °C` | `giao_an.js`, `lesson.js` | `bai_tu_dat` | Thông số mượt giao diện và đồng bộ cập nhật |
| Quy ước nhãn màu `nhanMauHong` và `soSanhMauNo2` | ranh giới nhiệt độ `10 · 45 · 70 °C` (màu hồng) và `25 · 65 °C` (màu khí) | `model.js` | `bai_tu_dat` | Gắn chữ mô tả ngắn cho bảng số liệu và chip |
| Hằng số băm xáo đề `xaoIdx` và dải khởi tạo `seedPhien` | hằng số băm 32-bit `0x9e3779b9`, `0x85ebca6b`, `0xc2b2ae35`; `seed` từ `1000` tới `900999` | `model.js` | `bai_tu_dat` | Xáo mục tiêu không xen kẽ chẵn lẻ đều |
