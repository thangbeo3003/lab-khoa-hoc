# Bảng dữ kiện · CHEM10-25 · Nhận biết ion halide bằng AgNO₃

Trạng thái: dựng mới ngày 04/12/2026 (đợt 01) theo bảng thiết kế `thiet_ke_bai/CHEM10-25.md`. **Bản dựng thử, chưa có giáo viên duyệt, chưa đối chiếu trực tiếp sách in.** Mọi dòng dữ kiện và con số dưới đây gắn đúng một trong 4 nguồn: `sach`, `stemlabs`, `khoa_hoc`, `bai_tu_dat`.

## 1. Xuất xứ bài học

- **Mã bài:** `CHEM10-25` (`app/src/lessons/h10_halide_bac_nitrat/`).
- **Vị trí trong chương trình:** Sách giáo khoa Hoá học 10 · bộ Kết nối tri thức với cuộc sống · Chương 7 *Nguyên tố nhóm halogen* · Bài 22 *Hydrogen halide. Muối halide* · trang 115–116 (qua mô tả danh mục của dự án STEMLabs `catalog/hoa-hoc.csv` dòng `CHEM10-25`).

## 2. Dữ kiện hoá học, phương trình và an toàn

| Mã | Dữ kiện dùng trong bài | Nguồn | Ghi chú |
|---|---|---|---|
| D1 | Hiện tượng của 4 dung dịch muối halide với `AgNO₃`: `NaF` không tạo kết tủa (vẫn trong suốt vì `AgF` tan); `NaCl` tạo kết tủa **trắng** (`AgCl`); `NaBr` tạo kết tủa **vàng nhạt** (`AgBr`); `NaI` tạo kết tủa **vàng** (`AgI`) | `sach` | Hoá 10 Kết nối tri thức tr. 115 (qua mô tả STEMLabs CSV) |
| D2 | Phương trình phân tử của ba phản ứng tạo kết tủa: `AgNO₃ + NaCl → AgCl↓ + NaNO₃`, `AgNO₃ + NaBr → AgBr↓ + NaNO₃`, `AgNO₃ + NaI → AgI↓ + NaNO₃` | `khoa_hoc` | Phản ứng trao đổi ion trong dung dịch tạo bạc halide ít tan |
| D3 | Phương trình ion rút gọn cho ba ion tạo kết tủa: `Ag⁺ + X⁻ → AgX↓` với `X = Cl, Br, I`; với `NaF` không có phản ứng kết tủa vì `AgF` tan trong nước | `khoa_hoc` | Chiều đậm dần của màu kết tủa: trắng (`AgCl`) → vàng nhạt (`AgBr`) → vàng (`AgI`) |
| D4 | Lưu ý an toàn: `AgNO₃` làm đen da, kích ứng mắt (đeo găng, kính); chất thải chứa bạc đổ vào cốc thải, không đổ xuống bồn | `stemlabs` | Mô tả an toàn của mục `CHEM10-25` trong danh mục STEMLabs |

## 3. Thông số định lượng, thời gian và mã màu hiển thị

| Mã | Đại lượng | Giá trị | Nơi khai | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| S1 | Thể tích dung dịch muối ban đầu mỗi ống | `2 mL` | `model.js` `V_MUOI_ML` | `bai_tu_dat` | Đặt sẵn trong 4 ống nghiệm ở đầu bước (`prefill: true`) |
| S2 | Nồng độ các dung dịch `NaF`, `NaCl`, `NaBr`, `NaI` | `0,1 M` | `model.js` `C_MUOI` | `bai_tu_dat` | Đồng nhất ở cả 4 ống để chỉ khác bản chất ion halide |
| S3 | Nồng độ dung dịch thuốc thử `AgNO₃` | `0,1 M` | `model.js` `C_AGNO3` | `stemlabs` | Theo thông số kịch bản `AgNO3_M=0.1` |
| S4 | Số giọt `AgNO₃` mỗi lần thử một ống | `5 giọt` | `model.js` `SO_GIOT` | `bai_tu_dat` | Nhỏ bằng ống hút rời của lọ nâu (`opts.pip = true`) |
| S5 | Thể tích quy ước một giọt | `0,05 mL` | `model.js` `GIOT_ML` | `bai_tu_dat` | Cùng quy ước `DROP_ML` của kho chung `free/tubechem.js` |
| S6 | Khối lượng mol `AgCl`, `AgBr`, `AgI` | `143,32` · `187,77` · `234,77 g/mol` | `chem/formula.js` `molarMass` | `khoa_hoc` | Tính từ nguyên tử khối chuẩn trong `chem/formula.js` (`143,318` · `187,772` · `234,772`) |
| S7 | Lượng chất trong một lần thử (`5 giọt`) | `0,025 mmol Ag⁺` và `0,20 mmol X⁻` | `model.js` `ketTua` | `khoa_hoc` | `Ag⁺` hết trước; tạo `0,025 mmol AgX` (`≈ 3,58 mg AgCl`, `4,69 mg AgBr`, `5,87 mg AgI`) |
| S8 | Mã màu hiển thị kết tủa và dung dịch trong suốt | `#f2f2ee` (`AgCl`), `#efe3b0` (`AgBr`), `#e9cf4f` (`AgI`), `#eef5f9` (dung dịch trong) | `model.js` `BANG_MUOI`, `MAU_TRONG` | `bai_tu_dat` | Màu minh hoạ trên màn hình, không phải số đo quang học |
| S9 | Thời gian hoạt cảnh kết tủa hiện dần rồi lắng | `1,5 s` | `model.js` `THOI_GIAN_KET_TUA` | `bai_tu_dat` | Tổng thời gian hiện dần rồi lắng kết tủa dưới đáy ống |
| S10 | Thời gian dung dịch vẩn đục lên đủ màu kết tủa | `0,9 s` | `model.js` `THOI_GIAN_LEN_MAU` | `bai_tu_dat` | Pha đầu của hoạt cảnh kết tủa trước khi lắng rõ ở đáy |
| S11 | Độ trễ bắt đầu lắng và thời gian dừng của ống không kết tủa | `0,35 s` | `model.js` `THOI_GIAN_TRE_LANG` | `bai_tu_dat` | Mốc bắt đầu tăng lớp kết tủa đáy ống và nhịp hoàn tất ngắn cho ống `NaF` |
| S12 | Sức chứa cốc thải trên bàn | `40 mL` | `model.js` `WASTE_ML` | `bai_tu_dat` | Truyền vào `rinse(WASTE_ML)` của `kit/khuon_ban.js` (4 ống × 2,25 mL mỗi lượt rửa) |
| S13 | Hạt giống và bước nhảy xáo ống `A–D` | `seed = 1` (bước 3), `seed >= 2` theo phiên (bước 4), bước nhảy `7` trên `22` hoán vị | `model.js` `SEED_AN`, `SEED_SAT_HACH`, `BUOC_NHAY_XAO`, `seedDauPhien` | `bai_tu_dat` | Lượt đầu bước 4 lấy `seed` theo thời điểm mở phiên (khác bước 3), Làm lại tăng `+1`, bước nhảy `7` để không xen kẽ đều |
| S14 | Độ đục dung dịch và độ dày lớp kết tủa hiển thị | `0,36` (trong suốt), `+0,38` (vẩn đục), `-0,08` (khi lắng), `0,65` (lớp kết tủa đáy) | `model.js` `DO_DUC_TRONG`, `DO_DUC_VAN`, `DO_DUC_GIAM_LANG`, `MUC_KET_TUA_DAY` | `bai_tu_dat` | Tham số hiển thị trên thang `0..1` truyền cho `look(...)` và `ppt(...)` của bộ máy |

## 4. Giản lược của mô hình

1. Xem các phản ứng tạo kết tủa `AgCl`, `AgBr`, `AgI` xảy ra hoàn toàn theo lượng chất thiếu (`min(n(Ag⁺), n(X⁻))`), bỏ qua tích số tan rất nhỏ của `AgX` trong nước.
2. Thứ tự bốn ống mất nhãn `A, B, C, D` được xáo tất định bằng hàm `xao(seed)` trong `model.js` (bước 3 dùng `seed = 1`; bước 4 Sát hạch lượt đầu lấy `seed` theo phiên mở bài qua `seedDauPhien()`, khác `seed` của bước 3, và mỗi lần Làm lại lấy `seed` kế tiếp), không dùng số ngẫu nhiên.

## 5. Kiểm thử

`node --test app/src/lessons/h10_halide_bac_nitrat/model.test.mjs`: kiểm tra khối lượng mol ba bạc halide, các hằng số định lượng và thời gian hoạt cảnh, hiện tượng và lượng kết tủa của 4 muối, chất hết trước ở 5 giọt và khi dư `AgNO₃`, tính chất hoán vị của `xao(seed)`, và chấm nhãn `kiemNhan` (đúng 4/4, đổi chỗ 2 nhãn, gán trùng).
