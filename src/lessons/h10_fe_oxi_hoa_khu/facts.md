# Dữ kiện và nguồn · CHEM10-17 · Xác định chất oxi hoá, chất khử: Fe với CuSO₄ và với H₂SO₄ loãng

Toàn bộ con số và hiện tượng sử dụng trong `model.js`, `giao_an.js` và `lesson.js` đều lấy từ bảng thiết kế `thiet_ke_bai/CHEM10-17.md` đã được duyệt. Bài chưa đối chiếu trực tiếp sách in và chưa có giáo viên Hoá duyệt.

## 1. Bảng số và nguồn

| Dữ kiện / con số | Giá trị trong mã | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|
| Đinh Fe trong dung dịch CuSO₄ có lớp Cu màu đỏ bám lên bề mặt và dung dịch nhạt màu xanh lam; trong H₂SO₄ loãng sủi bọt khí H₂ | định tính | hiện tượng hai bàn `cuso4`, `h2so4`, phần Giải thích | `stemlabs` | mô tả `desc_2d` và `desc_3d` dòng `CHEM10-17` của `catalog/hoa-hoc.csv` |
| Người học đổi nồng độ dung dịch và thời gian quan sát | hai biến chọn `conc`, `tg` | bảng việc bàn `cuso4` và `h2so4` | `stemlabs` | `desc_2d` dòng `CHEM10-17` và bảng phân dạng 78 bài dòng `10-17` |
| Cảnh báo an toàn: H₂SO₄ loãng gây kích ứng, khí H₂ dễ cháy cần tránh lửa; muối đồng độc, không đổ xuống cống | lời ghi chú `note` | `note` trên hai bàn `cuso4` và `h2so4` | `stemlabs` | cột `safety` dòng `CHEM10-17` của `catalog/hoa-hoc.csv` |
| Phương trình hoá học `Fe + CuSO₄ → FeSO₄ + Cu` và `Fe + H₂SO₄ → FeSO₄ + H₂↑` (tỉ lệ mol 1 : 1, mỗi nguyên tử Fe nhường `ELECTRON_MOI_FE = 2` electron) | tỉ lệ 1 : 1, `2` e/nguyên tử Fe | `EQ_CUSO4`, `EQ_H2SO4`, `phanUngCuSO4`, `phanUngH2SO4` | `khoa_hoc` | phương trình oxi hoá – khử chuẩn phổ thông |
| Khối lượng mol nguyên tử và phân tử: `M(Fe)`, `M(Cu)`, `M(H₂)` | `55,85` · `63,55` · `2,016` g/mol | `model.js`, `model.test.mjs` | `khoa_hoc` | nguyên tử khối và phân tử khối chuẩn phổ thông |
| Thể tích mol chất khí ở điều kiện chuẩn (25 °C, 1 bar) `V_MOL_25` | `24,79` L/mol (`24,79` mL/mmol) | quy đổi số mmol H₂ sang mL H₂ ở đkc trong `phanUngH2SO4` | `khoa_hoc` | hằng số khí ở điều kiện chuẩn chương trình GDPT 2018 |
| Đổi đơn vị phút sang giây `GIAY_MOI_PHUT` | `60` s/phút | đổi thời gian `tg` (phút) sang giây đồng hồ | `khoa_hoc` | quy ước thời gian chuẩn |
| Khối lượng một đinh sắt sạch `M0_FE_G` và số đinh trên đĩa `SO_DINH_MOI_DIA` | `0,50` g (`≈ 8,9526` mmol), `1` đinh | món `fe` (`dish`) trên cả hai bàn | `bai_tu_dat` | khớp khối lượng 1 đinh sắt `PIECE.Fe` trong `app/src/free/tubechem.js` |
| Thể tích dung dịch mỗi ống ở phần Tiến hành `V_TIEN_HANH` và mỗi lần hút `DRAW_TIEN_HANH` | `3,0` mL (`1,5` mL × 2 lần hút) | việc `nap1`, `nap2` ở bước 2 và bước 3 | `bai_tu_dat` | ngập trọn đinh sắt trong ống nghiệm 15 mL |
| Thể tích dung dịch ống phản ứng ở bước Sát hạch `V_SAT_HACH` và mỗi lần hút `DRAW_SAT_HACH` | `4,0` mL (`2,0` mL × 2 lần hút) | việc `nap4_1`, `nap4_2` ở bước 4 | `bai_tu_dat` | nâng lượng Cu²⁺ ban đầu để tới đúng mốc 8 phút mới vừa hết Cu²⁺, cho đáp số khác bước 2 |
| Hai mức nồng độ dung dịch CuSO₄ `MUC_CONC_CU` | `0,10` M · `0,20` M | lọ `cu1`, `cu2` và lựa chọn `conc` / `conc4` bàn `cuso4` | `bai_tu_dat` | mức `0,10` M bằng nồng độ `CuSO4` trong kho chung `app/src/chem/data.js` |
| Hai mức nồng độ dung dịch H₂SO₄ loãng `MUC_CONC_AC` | `0,25` M · `0,50` M | lọ `ac1`, `ac2` và lựa chọn `conc` bàn `h2so4` | `bai_tu_dat` | mức `0,50` M bằng nồng độ `H2SO4` trong kho chung `app/src/chem/data.js` |
| Hai mốc thời gian theo dõi ở phần Tiến hành `MUC_TG_TIEN_HANH` | `3` phút (`180` s) · `6` phút (`360` s) | việc `tg` ở bước 2 và bước 3 | `bai_tu_dat` | dùng chung mốc thời gian giữa hai bàn để so sánh ngang hàng |
| Ba mốc thời gian theo dõi ở bước Sát hạch `MUC_TG_SAT_HACH` | `2` phút (`120` s) · `5` phút (`300` s) · `8` phút (`480` s) | việc `tg4` ở bước 4 | `bai_tu_dat` | khác các mốc 3 và 6 phút của bước 2 để mọi đáp số chưa từng xuất hiện |
| Hệ số tốc độ minh hoạ trên 1 đinh Fe: `K_CU` và `K_H2` | `0,50` mmol/(M·phút) · `0,40` mmol/(M·phút) | `phanUngCuSO4`, `phanUngH2SO4` trong `model.js` | `bai_tu_dat` | hằng số động học nội bộ minh hoạ tốc độ theo nồng độ và thời gian |
| Thời lượng hoạt cảnh thực mỗi lượt chạy `THOI_LUONG_THUC` và hệ số kết thúc `ketThucDu` | `4,0` s thực (`speed = tgGiay / 4,0`), `1,005` | `chem.speed`, `chem.frame` hai bàn | `bai_tu_dat` | vừa nhịp 1,5–4,0 s của luật thao tác H6 |
| Bốn khoảng mục tiêu khối lượng Cu đỏ ở bước Sát hạch `DE_SAT_HACH` | `12,0–13,5` · `15,0–16,5` · `31,0–32,5` · `50,0–51,5` mg | `mucTieu`, `datMucTieu` ở bước 4 | `bai_tu_dat` | mỗi khoảng khớp duy nhất 1 trong 6 tổ hợp `(conc, tg)` trên 4,0 mL |
| Sức chứa cốc thải `WASTE_ML` | `100` mL | `rinse(100)` từ khuôn ở cả hai bàn | `bai_tu_dat` | đủ chứa dung dịch thải của nhiều lượt rửa ống |
| Mã màu dung dịch, kim loại và thẻ bàn `MAU` | `#58b6ee`, `#2f8fd8`, `#cfe6cf`, `#dcecf5`, `#6e7379`, `#b5552e`, `#087b91`, `#c2410c` | hiển thị dung dịch, lớp Cu đỏ bám đinh Fe và màu bàn | `bai_tu_dat` | khớp màu `CuSO4`, `FeSO4`, `CLEAR`, `Fe`, `Cu` của kho chung |
| Ngưỡng phủ kín lớp Cu đỏ trên bề mặt đinh `mCuPhuKinMg`, cường độ bọt khí `bubbles` và độ mờ dung dịch `HIEN_THI` | `25,42` mg; bọt `0,30` / `0,60` (sau dừng `0,12` / `0,22`); độ mờ `0,62` · `0,48` · `0,36`; pha màu lục tối đa ở acid `0,72` tại mốc `0,50` M | `doPhuCu`, `chem.frame` hai bàn | `bai_tu_dat` | tham số hiển thị trực quan ở 2D và 3D |
| Hằng số băm hoán vị đề `HASH_MUL`, `SEED_MOD`, `SEED_CONG`, sai số số thực `EPS` và nhịp giao diện (`giuCanCanh`, `nhipDongHoMs`, `nhipOdocGiay`, `nguongXoayCam`, `toast*`, `henAnhNho*`, `toiDaDongBang`) | `2654435761`, `100000`, `17`, `1e-9`, `1,6` s, `190` ms, `0,12` s, `0,08`, `5,5` s, `500`/`1500`/`350` ms, `12` dòng | `model.js`, `giao_an.js`, `lesson.js` | `bai_tu_dat` | hằng số kỹ thuật cho bộ xáo đề và nhịp cập nhật khung bài |
| Vị trí hai bàn trong phòng 3D, góc máy toàn cảnh và thứ tự trái → phải của món riêng `BO_TRI` | bàn `(-9,0; -5,9)` và `(9,0; -5,9)`, lỗ giá `1` và `3`, góc nâng `22°`/`25°`, thứ tự ngang lọ `(-2,4; -1,5)` và đồ lớp trước `(-0,8; -0,3; 0,6)` | `giao_an.js` | `bai_tu_dat` | gợi ý thứ tự cho bộ xếp lớp chung `xepLop` và cảnh phòng 3D như bài mốc |

## 2. Tóm tắt kiểm chứng mol theo phương trình

- Đinh Fe ban đầu `0,50 g` chứa `0,50 / 55,85 = 0,0089526 mol ≈ 8,9526 mmol` Fe, luôn rất dư so với lượng `CuSO₄` (`0,300–0,800 mmol`) và `H₂SO₄` (`0,750–1,500 mmol`) trong mọi lượt trên cả hai bàn.
- Ở bước 2 (`3,0 mL` CuSO₄): sau `3 phút` phản ứng được một nửa lượng `Cu²⁺` (`9,53 mg` Cu ở `0,10 M`; `19,07 mg` Cu ở `0,20 M`); sau `6 phút` toàn bộ `Cu²⁺` vừa phản ứng hết (`19,07 mg` Cu ở `0,10 M`; `38,13 mg` Cu ở `0,20 M`), dung dịch chuyển hẳn sang `FeSO₄` màu lục nhạt.
- Ở bước 3 (`3,0 mL` H₂SO₄ loãng): sau `3 phút` và `6 phút` acid vẫn còn dư nên khí `H₂` tiếp tục thoát ra, thể tích `H₂` ở đkc đạt `7,44 mL` và `14,87 mL` tại `0,25 M`, đạt `14,87 mL` và `29,75 mL` tại `0,50 M`.
- Ở bước 4 Sát hạch (`4,0 mL` CuSO₄, các mốc `2 · 5 · 8 phút`): sáu tổ hợp cho sáu khối lượng Cu đôi một khác nhau (`6,36 · 12,71 · 15,89 · 25,42 · 31,78 · 50,84 mg`), không trùng số nào của bước 2.
- Trong cả hai phản ứng, ion `SO₄²⁻` không tham gia nhường – nhận electron nên tổng số mol và nồng độ `[SO₄²⁻]` trong ống không đổi.
