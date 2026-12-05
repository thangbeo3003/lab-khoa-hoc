# Bảng dữ kiện · CHEM12-21 · Aniline với nước Br₂

Trạng thái: dựng theo bảng thiết kế `thiet_ke_bai/CHEM12-21.md` (cập nhật 05/12/2026). Toàn bài chưa có giáo viên Hoá học duyệt và chưa mở sách giáo khoa bản in để đối chiếu trực tiếp.

## 1. Nguồn dữ kiện

| Ký hiệu | Nguồn | Trạng thái |
|---|---|---|
| `stemlabs` | Danh mục `catalog/hoa-hoc.csv` và nhiệm vụ `docs/catalog/ung-dung-thuc-te-hoa-sinh.md` mục CHEM12-21 của kho STEMLabs | Đã soát qua bảng thiết kế |
| `khoa_hoc` | Phương trình phân tử cân bằng chuẩn và tính độc của các hợp chất thơm trong phòng thí nghiệm | Kiến thức hoá học phổ thông chuẩn |
| `bai_tu_dat` | Tham số thể tích, nồng độ, mức giọt, sức chứa dụng cụ, thời gian hoạt cảnh, mã màu và hệ số pha màu/độ đục hiển thị do bài tự đặt | Minh hoạ cho mô hình |

(Ghi chú: chưa gắn nguồn `sach` cho dòng nào ở bảng dưới vì chưa mở sách giáo khoa Hoá học 12 Kết nối tri thức bản in trang 39 để đối chiếu.)

## 2. Dữ kiện hoá học và từng con số trong mã

| Mã | Dữ kiện / Hằng số | Giá trị | Dùng ở đâu | Nguồn |
|---|---|---|---|---|
| D1 | C₆H₅NH₂ và C₆H₅OH đều làm mất màu nước Br₂ ngay ở điều kiện thường và tạo kết tủa trắng | mất màu, kết tủa trắng | `model.js`, bước 2, 3, 4 | `stemlabs` |
| D2 | C₆H₆ không làm mất màu nước Br₂ và không tạo kết tủa ở điều kiện thường | `phanUng = 0`, `M_KET_TUA.benzene = 0` | `model.js`, bước 2, 4 | `stemlabs` |
| D3 | Tỉ lệ mol Br₂ phản ứng tối đa với C₆H₅NH₂ (nhóm –NH₂ hoạt hoá ba vị trí 2, 4, 6) | `TI_LE = 3` (`3 : 1`) | `model.js`, bảng, Giải thích | `stemlabs` |
| D4 | Phương trình thế của aniline với nước bromine | `C₆H₅NH₂ + 3Br₂ → C₆H₂Br₃NH₂↓ + 3HBr` | `meta.equation`, `benches[0].eq`, `steps[2].eq` | `khoa_hoc` |
| D5 | Phương trình thế của phenol với nước bromine (tỉ lệ mol Br₂ : C₆H₅OH = 3 : 1) | `C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr` | `model.js`, `steps[2].eq` | `khoa_hoc` |
| D6 | Khối lượng mol kết tủa 2,4,6-tribromoaniline `M(C₆H₂Br₃NH₂)` | `329,82 g/mol` | `M_KET_TUA.aniline`, `model.test.mjs` | `stemlabs` |
| D7 | Khối lượng mol kết tủa 2,4,6-tribromophenol `M(C₆H₂Br₃OH)` | `330,80 g/mol` | `M_KET_TUA.phenol`, `model.test.mjs` | `stemlabs` |
| D8 | Cảnh báo an toàn từ STEMLabs: C₆H₅NH₂ độc qua da, nước Br₂ gây bỏng; làm trong tủ hút, đeo găng và kính | lời nhắc an toàn | `SAFETY`, `note`, `disclaimer` | `stemlabs` |
| D9 | Cảnh báo an toàn bổ sung cho cả bộ hợp chất thơm trên bàn: C₆H₅OH và C₆H₆ cũng độc, cần thao tác trong tủ hút | lời nhắc an toàn | `SAFETY` ở `giao_an.js` | `khoa_hoc` |
| D10 | Thể tích dung dịch hợp chất thơm có sẵn trong mỗi ống nghiệm | `V_ONG = 1 mL` | ống `tA`, `tBz`, `tPh`, `tX` | `bai_tu_dat` |
| D11 | Sức chứa mặc định của một ống nghiệm theo kho chung `app/src/free/tubechem.js` (`MAX_ML`) | `SUC_CHUA_ONG = 12 mL` | `model.js`, kiểm tra trần thể tích | `bai_tu_dat` |
| D12 | Nồng độ dung dịch đầu của C₆H₅NH₂, C₆H₅OH, C₆H₆ và mẫu X | `C_CHAT = 0,01 M` | `model.js`, `cond` bàn | `bai_tu_dat` |
| D13 | Nồng độ nước Br₂ trong lọ thuốc thử (trùng nồng độ nước Br₂ trong `app/src/chem/data.js`) | `C_BR2 = 0,05 M` | lọ `br2`, `model.js` | `bai_tu_dat` |
| D14 | Thể tích một giọt từ ống hút nhỏ giọt (trùng `DROP_ML` trong `app/src/free/tubechem.js`) | `DROP_ML = 0,05 mL` | `model.js` | `bai_tu_dat` |
| D15 | Bốn mức chọn số giọt nước Br₂ cho mỗi lần nhỏ cộng dồn | `GIOT_CHON = [4, 8, 12, 16]` giọt | việc `giot` trên bàn | `bai_tu_dat` |
| D16 | Số giọt mặc định ban đầu khi mở bàn | `GIOT_MAC_DINH = 8` giọt | `benches[0].ref.giot`, `model.js` | `bai_tu_dat` |
| D17 | Mốc số giọt chuẩn hoá độ đậm tối đa của màu cam nước Br₂ trên hình | `GIOT_MAU_MAX = 16` giọt | `nho()` trong `model.js` | `bai_tu_dat` |
| D18 | Trần số giọt cộng dồn trong một lượt thử trước khi nhắc rửa dụng cụ (`48 × 0,05 = 2,4 mL`, tổng `3,4 mL ≤ 12 mL` sức chứa ống của kho) | `GIOT_TOI_DA = 48` giọt | `model.js`, `guard` việc nhỏ ở `giao_an.js` | `bai_tu_dat` |
| D19 | Thể tích quy ước ghi nhận vào cốc thải mỗi lần Làm lại (`rinse(WASTE_ML)`) | `WASTE_ML = 60 mL` | `model.js`, `RINSE` ở `giao_an.js` | `bai_tu_dat` |
| D20 | Mã màu dung dịch trong suốt ban đầu (trùng `CLEAR` trong `app/src/free/tubechem.js`) | `MAU_NEN = #dcecf5` | `model.js`, hình 2D/3D | `bai_tu_dat` |
| D21 | Mã màu cam của nước Br₂ (trùng kho chung `app/src/chem/data.js`) | `MAU_BR2 = #ec8a2b` | `model.js`, giọt nhỏ, hình 2D/3D | `bai_tu_dat` |
| D22 | Mã màu kết tủa trắng 2,4,6-tribromo | `MAU_KET_TUA = #f1f1ee` | `model.js`, lớp kết tủa `V.ppt` | `bai_tu_dat` |
| D23 | Mã màu nền vàng nhạt pha với màu cam khi Br₂ dư trên nền kết tủa trắng | `MAU_DU_NEN = #f5e6c8` | `model.js`, hình 2D/3D | `bai_tu_dat` |
| D24 | Thời gian giữ khung cận cảnh sau thao tác nhỏ giọt trên bàn | `CLOSEUP_HOLD = 1,8 s` | `closeupHold` ở `giao_an.js` | `bai_tu_dat` |
| D25 | Thời gian chạy chốt đợt nhỏ trong `chem.frame` để mở lại thao tác kế tiếp | `THOI_GIAN_CHAY = 1,0 s` | `chem.frame` ở `giao_an.js` | `bai_tu_dat` |
| D26 | Độ đục hiển thị của dung dịch trong suốt ban đầu khi `g = 0` | `DO_DUC_NEN = 0,45` | `nho()` trong `model.js` | `bai_tu_dat` |
| D27 | Hệ số pha màu cam khởi đầu của ống không phản ứng (`C₆H₆`) khi có mặt nước Br₂ | `K_CAM_DAU = 0,34` | `nho()` trong `model.js` | `bai_tu_dat` |
| D28 | Hệ số tăng thêm độ đậm màu cam theo lượng Br₂ ở ống không phản ứng | `K_CAM_BIEN = 0,66` | `nho()` trong `model.js` | `bai_tu_dat` |
| D29 | Độ đục nền của dung dịch màu cam ở ống không phản ứng | `DO_DUC_CAM_DAU = 0,5` | `nho()` trong `model.js` | `bai_tu_dat` |
| D30 | Hệ số tăng độ đục theo độ đậm màu cam ở ống không phản ứng | `DO_DUC_CAM_BIEN = 0,34` | `nho()` trong `model.js` | `bai_tu_dat` |
| D31 | Hệ số pha màu cam khởi đầu khi nước Br₂ bắt đầu dư trên nền kết tủa trắng | `K_DU_DAU = 0,45` | `nho()` trong `model.js` | `bai_tu_dat` |
| D32 | Hệ số tăng thêm độ đậm màu cam theo lượng Br₂ dư trên nền kết tủa trắng | `K_DU_BIEN = 0,55` | `nho()` trong `model.js` | `bai_tu_dat` |
| D33 | Độ đục hiển thị của dung dịch khi nước Br₂ dư trên nền kết tủa trắng | `DO_DUC_DU = 0,72` | `nho()` trong `model.js` | `bai_tu_dat` |
| D34 | Hệ số pha màu trắng kết tủa vào dung dịch khi chưa dư nước Br₂ | `K_TRANG_BIEN = 0,45` | `nho()` trong `model.js` | `bai_tu_dat` |
| D35 | Độ đục nền của dung dịch khi có kết tủa trắng (chưa dư Br₂) | `DO_DUC_TUA_DAU = 0,52` | `nho()` trong `model.js` | `bai_tu_dat` |
| D36 | Hệ số tăng độ đục theo mức kết tủa trắng (chưa dư Br₂) | `DO_DUC_TUA_BIEN = 0,28` | `nho()` trong `model.js` | `bai_tu_dat` |
| D37 | Tỉ lệ chiều cao lớp kết tủa tối thiểu trong ống khi bắt đầu xuất hiện kết tủa | `PPT_CAO_DAU = 0,28` | `nho()` trong `model.js`, `veOng()` ở `giao_an.js` | `bai_tu_dat` |
| D38 | Hệ số tăng chiều cao lớp kết tủa theo tỉ lệ kết tủa tạo thành | `PPT_CAO_BIEN = 0,72` | `nho()` trong `model.js`, `veOng()` ở `giao_an.js` | `bai_tu_dat` |
| D39 | Thời điểm xuất hiện dấu báo (`mark`) đầu tiên trong `chem.marks` sau khi nhỏ | `MARK_DAU = 0,65 s` | `chem.marks` ở `giao_an.js` | `bai_tu_dat` |
| D40 | Khoảng cách thời gian giữa các dấu báo (`mark`) của từng ống trong cùng đợt nhỏ | `MARK_BUOC = 0,1 s` | `chem.marks` ở `giao_an.js` | `bai_tu_dat` |
| D41 | Độ dài chu kỳ xáo mẫu X ở bước 4 (`4` lượt mỗi chất trong `3` chất) | `SO_LUOT_XAO = 12` | `CHUOI_XAO` ở `model.js`, khởi tạo `seed` ở `lesson.js` | `bai_tu_dat` |
| D42 | Số dòng tối đa lưu trong bảng kết quả mỗi bước | `SO_DONG_BANG = 12` | `ghiDotNho()` ở `lesson.js` | `bai_tu_dat` |

## 3. Phép tính suy ra trong mô hình (có kiểm thử ở `model.test.mjs`)

- Lượng hợp chất thơm phản ứng được trong mỗi ống (`C₆H₅NH₂` hoặc `C₆H₅OH`): `1 mL × 0,01 M = 0,01 mmol`.
- Lượng `Br₂` trong mỗi giọt nhỏ vào: `0,05 mL × 0,05 M = 0,0025 mmol`.
- Số giọt nước `Br₂` vừa đủ để phản ứng hết `0,01 mmol` `C₆H₅NH₂` hoặc `C₆H₅OH`: `(3 × 0,01) / 0,0025 = 12 giọt` (`0,03 mmol` `Br₂` phản ứng, tạo `0,01 mmol` kết tủa).
- Ở `12 giọt`: khối lượng kết tủa ở ống `C₆H₅NH₂` là `0,01 mmol × 329,82 mg/mmol = 3,30 mg`; ở ống `C₆H₅OH` là `0,01 mmol × 330,80 mg/mmol = 3,31 mg`.
- Từ giọt thứ `13` trở đi (ví dụ `16 giọt = 0,04 mmol` `Br₂`): lượng `Br₂` dư (`0,01 mmol` ở `16 giọt`) không còn chất để thế nên dung dịch giữ màu vàng cam trên nền kết tủa trắng.
- Ở bước 4 (Sát hạch): mẫu X được chọn từ `['aniline', 'phenol', 'benzene']` qua `xao(seed)` (dãy 12 phần tử cân bằng `4 : 4 : 4`, không có hai phần tử kề nhau trùng chất và không lặp chu kỳ đều `0, 1, 2`, đảm bảo mọi cửa sổ 4 lượt liên tiếp đều gặp đủ cả ba chất).
- Ở trần `48 giọt`: tổng thể tích trong ống là `1 + 48 × 0,05 = 3,4 mL`, nằm gọn trong sức chứa `12 mL` của ống nghiệm trong kho `app/src/free/tubechem.js`.
- Giản lược của mô hình: `C₆H₆` không tan trong nước nhưng mô hình chỉ xét lượng `Br₂` phản ứng bằng `0` và màu cam của `Br₂` đậm dần theo số giọt, không mô phỏng tách hai lớp chất lỏng.
