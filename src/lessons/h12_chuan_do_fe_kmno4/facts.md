# Bảng dữ kiện · CHEM12-48 · Chuẩn độ muối Fe(II) bằng dung dịch thuốc tím

Trạng thái: lập 07/12/2026 cho bản dựng pha 2 của `CHEM12-48` (`app/src/lessons/h12_chuan_do_fe_kmno4/`). **Bản dựng thử, chưa có giáo viên Hoá duyệt và chưa đối chiếu trực tiếp trang sách in.**

## 1. Nguồn tra cứu trong dự án

| Ký hiệu | Nguồn | Trạng thái |
|---|---|---|
| N1 (`sach`) | SGK Hoá học 12 Kết nối tri thức · chương 8 Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất · bài 27 Đại cương về kim loại chuyển tiếp dãy thứ nhất · tr. 132 (lấy qua bảng đối chiếu trong `THONG_KE_78_BAI_LUOI_CHUOI.md` dòng `12-48` và `DEFINE_UX_BAI_HOC.md` mục 6b.3; chưa mở sách in) | Đối chiếu qua tài liệu dự án |
| N2 (`stemlabs`) | Bảng danh mục `catalog/hoa-hoc.csv` dòng `CHEM12-48` (`desc_2d`, `desc_3d`, `safety`, `application`) | Đã đọc trực tiếp |
| N3 (`khoa_hoc`) | Phương trình oxi hoá – khử, khối lượng mol trong `app/src/chem/formula.js`, bảng màu tham chiếu trong `app/src/chem/data.js`, thể tích giọt trong `app/src/free/tubechem.js` và quy tắc chuẩn độ permanganate (`FINAL_DANG_BAN.md` mục 7b G1) | Đã kiểm bằng mã |
| N4 (`bai_tu_dat`) | Hằng số thực hành do bảng thiết kế `thiet_ke_bai/CHEM12-48.md` đặt để mô phỏng trên buret 25,0 mL | Minh hoạ có kiểm chứng mol |

## 2. Dữ kiện hoá học và số liệu đang dùng trong mã

| Mã | Dữ kiện / Con số | Dùng ở đâu | Nguồn | Ghi chú kiểm chứng |
|---|---|---|---|---|
| D1 | Quy tắc thực hiện đủ **3 phép đo chuẩn độ lặp hợp lệ** (`SO_LUOT_LAP = 3`, tính `V̄` trên đúng 3 lượt hợp lệ đầu tiên) | `model.js` (`vTrungBinh`), `giao_an.js`, `lesson.js` | `sach` (tr. 132) | Các lượt `'chưa tới điểm cuối'` và `'quá điểm cuối'` ghi vào bảng nhưng không tính vào `V̄` |
| D2 | Nhỏ dung dịch `KMnO₄` từ buret xuống bình chứa `Fe²⁺` trong môi trường `H₂SO₄` loãng tới khi xuất hiện màu hồng nhạt bền ở giọt dư đầu tiên; chỉnh hai tốc độ mở khoá và xác định mẫu ẩn | `giao_an.js`, `lesson.js` | `stemlabs` | `KMnO₄` đóng vai trò chất tự chỉ thị, không thêm chất chỉ thị ngoài |
| D3 | Lưu ý an toàn: `KMnO₄` là chất oxi hoá mạnh, dây ra da gây vết nâu; `H₂SO₄` loãng gây kích ứng da và mắt; dùng quả bóp cao su cho pipette bầu và xả dung dịch sau chuẩn độ vào cốc thải | `lab.benches[0].note` trong `giao_an.js` | `stemlabs` | Viết lại bằng lời riêng theo cột `safety` |
| D4 | Phương trình phân tử `10FeSO₄ + 2KMnO₄ + 8H₂SO₄ → 5Fe₂(SO₄)₃ + 2MnSO₄ + K₂SO₄ + 8H₂O` và phương trình ion rút gọn `5Fe²⁺ + MnO₄⁻ + 8H⁺ → 5Fe³⁺ + Mn²⁺ + 4H₂O` (tỉ lệ `5 Fe²⁺ : 1 MnO₄⁻ : 8 H⁺`) | `model.js` (`PHAN_UNG_CHUAN_DO`, `EQ_CHUAN_DO`), `meta.equation`, Giải thích | `khoa_hoc` | Kiểm cân bằng tự động bằng `equation()` trong `model.test.mjs` |
| D5 | Khối lượng mol (`g/mol`): `M(Fe) = 55,845`; `M(FeSO₄) = 151,901`; `M(KMnO₄) = 158,032`; `M(H₂SO₄) = 98,072`; `M(Fe₂(SO₄)₃) = 399,858`; `M(MnSO₄) = 150,994`; `M(K₂SO₄) = 174,252`; `M(H₂O) = 18,015` | `model.js` (`KHOI_LUONG_MOL`), `model.test.mjs` | `khoa_hoc` | Bảo toàn khối lượng hai vế bằng `2619,650 g/mol` |
| D6 | Đọc vạch buret ở **mép trên mặt khum** (`mep: 'tren'`) đối với dung dịch `KMnO₄` tím đậm che khuất đáy mặt khum lõm; màu hồng nhạt điểm cuối bền tối thiểu `30 s` | `docDau2/3`, `docCuoi2/3`, Giải thích | `khoa_hoc` | Áp thống nhất cho cả `V đầu` và `V cuối` để triệt tiêu sai số hệ thống |
| D7 | Dung dịch chuẩn `KMnO₄` `C_KMNO4 = 0,020 M` (màu tím `#8d3a9c`); thể tích mẫu hút bằng pipette bầu `V_MAU = 10,0 mL`; lượng acid thêm vào mỗi lượt `V_ACID = 5,0 mL` dung dịch `H₂SO₄` `C_ACID = 1,0 M` (giao diện ghi `khoảng 5 mL H₂SO₄ 1,0 M`) | `model.js`, `giao_an.js` | `bai_tu_dat` | `5,0 mL H₂SO₄ 1,0 M` chứa `10,000 mmol H⁺`, gấp ít nhất `4,63` lần lượng `H⁺` phản ứng ở mức mẫu cao nhất `0,135 M` (`2,160 mmol H⁺`) |
| D8 | Buret `CAP_BURET = 25,0 mL`, độ chia `VACH_BURET = 0,1 mL`; lượng tráng buret `V_TRANG_BURET = 5,0 mL`; lượng `KMnO₄ 0,020 M` rót ra cốc rót mỗi lượt `V_ROT_COC = 30,0 mL` (`25,0 + 5,0 mL`); dãy vạch đầu `V_DAU_MAU = [0,00 ; 0,20 ; 0,10 ; 0,30] mL` | `model.js`, `giao_an.js` | `bai_tu_dat` | Đủ tráng (`5 mL`) và nạp đầy buret (`≤ 25 mL`) qua cốc rót `50 mL` không đổ thẳng từ chai lên buret; rèn phép tính `V dùng = V cuối − V đầu` |
| D9 | Thể tích giọt `DROP_ML = 0,05 mL`; hai mức mở khoá `MUC_TITRATE = [{ ten: 'Chảy nhanh', ml: 1.00 }, { ten: 'Từng giọt', ml: 0.05 }]`; vùng báo gần điểm cuối `GAN_DIEM_CUOI_ML = 1,00 mL`; ngưỡng đổi sang tím đậm `DU_TIM_DAM_ML = 1,00 mL` | `model.js`, `nhoChuanDo2/3` | `bai_tu_dat` | Bấm toàn mức nhanh `1,00 mL` không bao giờ rơi vào cửa sổ điểm cuối hợp lệ `[V_tđ + 0,05 ; V_tđ + 0,20] mL` |
| D10 | Mẫu A bước 2 `C_MAU_B2 = 0,100 M` (`V_tđ = 10,00 mL`, điểm cuối hợp lệ `10,05–10,20 mL`); mẫu ẩn bước 3 thuộc `MIEN_AN = [0,060 ; 0,140] M` với 4 mức `MUC_AN = [0,064 ; 0,085 ; 0,114 ; 0,135] M` (`V_tđ = [6,40 ; 8,50 ; 11,40 ; 13,50] mL`) chọn bằng phép băm 32-bit | `model.js`, `giao_an.js`, `lesson.js` | `bai_tu_dat` | Cả 4 mức ẩn cách `0,100 M` ít nhất `0,014 M` và nằm gọn trong buret `25,0 mL` |
| D11 | Khoảng đặt nồng độ `RANGE_C = { min: 0.050, max: 0.150, step: 0.001, digits: 3, unit: 'M' }` và sai số chấm `SAI_SO_CHAM = 0,003 M` tính quanh `tinhNongDo(vTrungBinh(rows))` | `model.js`, `tinhNongDo2`, `chotNongDo3` | `bai_tu_dat` | Mức đầu `0,050 M` luôn sai ở cả 5 mức mẫu; bước nhảy `0,005 M` trên thanh chạy Trình chiếu luôn có nấc đạt |
| D12 | Sức chứa bình tam giác `CAP_FLASK = 100 mL`, cốc rót `CAP_CUP = 50 mL`, cốc thải `WASTE_ML = 600 mL`; mã màu: không màu `#dcecf5`, `FeSO₄` `#cfe6cf`, đầu lượt `#d7e9db`, sát `V_tđ` `#ebe8d5`, hồng nhạt bền `#f2bfd6`, quá điểm cuối `#bf5ea8`, `KMnO₄` tím đậm `#8d3a9c` | `model.js`, `giao_an.js` | `bai_tu_dat` | Lượt đầu xả `45,0 mL`, các lượt sau xả `40,0 mL` → cốc thải `600 mL` chứa tới `14` lượt qua cả hai bước |

## 3. Giản lược của mô hình

1. Mỗi nhịp mở khoá buret (`titrate`) đã gồm thao tác xoay lắc bình tam giác nên phản ứng khử `MnO₄⁻` bởi `Fe²⁺` trong môi trường acid được coi là hoàn tất ngay cuối nhịp đó.
2. Phân loại điểm cuối và màu dung dịch trong bình tam giác được tính theo thể tích `KMnO₄ 0,020 M` dư `duMl = vThem − V_tđ` (`0,05–0,20 mL` tức `1–4` giọt dư cho màu hồng nhạt bền `#f2bfd6`; từ `0,25 mL` tức `≥ 5` giọt dư cho màu tím hồng đậm `#bf5ea8` và nhãn `'quá điểm cuối'`), thống nhất trên cả 5 mức nồng độ mẫu.
3. Bài toán hoà tan viên sắt bổ sung `FeSO₄` trong cột `application` của CSV thuộc trang Thực tế, không đưa vào bàn chuẩn độ ở đợt này.

## 4. Kiểm thử tự động

`node --test app/src/lessons/h12_chuan_do_fe_kmno4/model.test.mjs` (6 phép kiểm, ĐẠT): cân bằng phương trình và bảo toàn khối lượng mol `2619,650 g/mol`; sức chứa cốc thải `600 mL` và lượng dư `H₂SO₄`; diễn biến số mol, ion khán giả `SO₄²⁻`, `K⁺` và màu ở các mốc `0 · 8,00 · 9,50 · 10,00 · 10,05 · 10,25 · 11,00 mL` của bước 2; loại lượt `'quá điểm cuối'` và giữ nguyên `V̄` trên đúng 3 lượt hợp lệ đầu tiên kể cả khi đo thêm lượt thứ 4; bấm toàn mức nhanh `1,00 mL` không bao giờ trúng cửa sổ hợp lệ; băm `seed` không xen kẽ đều và đổi đề `seedMoi`.
