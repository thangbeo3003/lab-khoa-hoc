# Dữ kiện và nguồn · CHEM12-35 · Kim loại tác dụng với dung dịch muối (đinh sắt trong CuSO₄)

Tài liệu đối chiếu từ bảng thiết kế `thiet_ke_bai/CHEM12-35.md` (vòng 1, Lead đã duyệt). Mọi con số, mã màu và hằng số xuất hiện trong `model.js`, `giao_an.js`, `lesson.js` của bài đều có một dòng nguồn dưới đây (`stemlabs`, `khoa_hoc` hoặc `bai_tu_dat`).

## 1. Hiện tượng và an toàn từ danh mục dự án (`stemlabs`)

- **D1 (`stemlabs`)**: Ngâm đinh sắt trong dung dịch `CuSO₄` thấy bề mặt đinh sắt phủ lớp đồng màu đỏ và dung dịch nhạt màu dần; bài cho chọn cặp kim loại – dung dịch muối và thời gian ngâm — nguồn `catalog/hoa-hoc.csv` dòng `CHEM12-35` (`title`, `desc_2d`).
- **D2 (`stemlabs`)**: Ở mô phỏng không gian 3D, bề mặt đinh sắt phủ dần lớp `Cu`, đồng thời ion `Fe²⁺` đi vào dung dịch thay chỗ `Cu²⁺` — nguồn `catalog/hoa-hoc.csv` dòng `CHEM12-35` (`desc_3d`).
- **D3 (`stemlabs`)**: Muối đồng độc với sinh vật thuỷ sinh nên toàn bộ dung dịch sau thí nghiệm phải thu gom vào cốc thải để xử lý, không đổ thẳng xuống bồn rửa — nguồn `catalog/hoa-hoc.csv` dòng `CHEM12-35` (`safety`).

## 2. Hằng số và quy luật hoá học (`khoa_hoc`)

- **K1 (`khoa_hoc`)**: Thứ tự tính khử trong dãy hoạt động hoá học `Zn > Fe > Cu > Ag`: kim loại đứng trước (không khử nước ở nhiệt độ thường) đẩy được kim loại đứng sau ra khỏi dung dịch muối tạo lớp kim loại bám (`Cu` màu đỏ, `Ag` màu trắng xám), chiều ngược lại không xảy ra — khớp `SERIES`, `METAL_LOOK` và `metalRule` trong `app/src/chem/data.js`, `app/src/chem/engine.js`.
- **K2 (`khoa_hoc`)**: Phương trình cân bằng `Fe + CuSO₄ → FeSO₄ + Cu` (tỉ lệ mol `1 : 1 : 1 : 1`) và `Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag` (tỉ lệ mol `1 : 2 : 1 : 2`) — kiểm bằng hàm `equation` của `app/src/chem/formula.js`.
- **K3 (`khoa_hoc`)**: Khối lượng mol tính từ nguyên tử khối chuẩn trong `MASS` của `app/src/chem/formula.js`: `M(Fe) = 55,845 g/mol`, `M(Cu) = 63,546 g/mol`, `M(Ag) = 107,868 g/mol`, `M(CuSO₄) = 159,602 g/mol`, `M(FeSO₄) = 151,901 g/mol`, `M(ZnSO₄) = 161,436 g/mol`, `M(AgNO₃) = 169,872 g/mol`, `M(Cu(NO₃)₂) = 187,554 g/mol`.

## 3. Tham số thí nghiệm và hiển thị do bài tự đặt (`bai_tu_dat`)

- **B1 (`bai_tu_dat`)**: Thể tích dung dịch muối trong mỗi ống nghiệm ở cả bàn `ngam` và bàn `an` là `3,0 mL` (ở bàn `ngam` hút bóp bằng ống hút rời `1,5 mL` mỗi đợt, cộng `2` đợt thành `3,0 mL`), tạo cột chất lỏng cao khoảng `1,5–2,0 cm` ở đáy ống nghiệm `15 mL`.
- **B2 (`bai_tu_dat`)**: Nồng độ và mã màu hai dung dịch muối trên bàn `ngam` là `0,1 M` (`0,300 mmol` trong `3,0 mL`), gồm `CuSO₄` màu xanh lam `#58b6ee` (`0x58b6ee`) và `FeSO₄` màu lục nhạt `#cfe6cf` (`0xcfe6cf`), khớp nồng độ `0.1` và mã màu trong `app/src/chem/data.js`.
- **B3 (`bai_tu_dat`)**: Nồng độ và mã màu hai dung dịch mẫu ẩn `AgNO₃` và `ZnSO₄` có sẵn trong ống `tX`, `tY` trên bàn `an` là `0,05 M` (`0,150 mmol` trong `3,0 mL`, khác nồng độ `0,1 M` của bước 2), màu ban đầu trong suốt không màu `#dcecf5` (khớp `CLEAR` của `app/src/free/tubechem.js`); sau `10 phút` ngâm với dây `Cu`, ống `AgNO₃` có `[Cu²⁺] ≈ 0,0234 M` (độ đậm `≈ 23,4 %` so với mốc `0,10 M`) cho màu xanh lam nhạt `#bddff3`.
- **B4 (`bai_tu_dat`)**: Kích thước, khối lượng và số lượng mẩu kim loại trên đĩa: mẩu đinh `Fe` nhỏ dài khoảng `1,5 cm`, nặng `0,50 g` (`1` mẩu trên đĩa `dFe` bàn `ngam`); đoạn dây `Cu` dài khoảng `1,5 cm`, nặng `0,30 g` (`1` mẩu trên đĩa `dCu` bàn `ngam`, `2` mẩu trên đĩa `dCu` bàn `an`), nằm ngập ở đáy ống trong `3,0 mL` dung dịch (khối lượng khớp `PIECE.Fe` và `PIECE.Cu` trong `app/src/free/tubechem.js`).
- **B5 (`bai_tu_dat`)**: Mã màu kim loại, lớp bám và màu nhận diện bàn: `Fe` xám `#6e7379` (3D `0x6f757b`), lớp `Cu` và dây `Cu` đỏ `#b5552e` (3D `0xc7713f`), lớp `Ag` trắng xám `#dfe3e8` (3D `0xe6e8ea`), màu nhấn bàn `ngam` `#087b91`, màu nhấn bàn `an` `#0f766e`.
- **B6 (`bai_tu_dat`)**: Các mốc thời gian ngâm trên bàn `ngam` là `5 · 15 · 30 phút` (`300 · 900 · 1800 s`, mức mặc định `15 phút`); điều kiện hoàn thành bước 2 để mở khoá bước 3 là chạy đủ ít nhất `2` mốc thời gian khác nhau của cặp `Fe + CuSO₄` và ít nhất `1` lượt đối chiếu `Cu + FeSO₄`.
- **B7 (`bai_tu_dat`)**: Thời gian ngâm theo dõi trên bàn `an` cố định là `10 phút` (`600 s`, khác cả ba mốc thời gian ở bước 2).
- **B8 (`bai_tu_dat`)**: Thời gian bán phản ứng bậc nhất biểu kiến minh hoạ `t1/2` trong `model.js` là `5,0 phút` đối với cặp `Fe + CuSO₄` và `2,5 phút` đối với cặp `Cu + AgNO₃`.
- **B9 (`bai_tu_dat`)**: Thời gian chạy thực trên sân khấu và tham số giao diện: lượt bàn `ngam` chạy thực `3,6 s` (`speed = tg × 60 / 3,6`), lượt bàn `an` chạy thực `3,5 s` (`speed = 600 / 3,5`), giữ cận cảnh `1,6 s`, độ mờ dung dịch hiển thị `0,42` (không màu), `0,46` (`FeSO₄`) và `0,66` (`CuSO₄`, trong trẻo để nhìn rõ lớp kim loại bám trên đinh/dây ở đáy ống), nhịp cập nhật mặt đồng hồ `190 ms`, nhịp cập nhật ô đọc `0,1 s`, lời báo hiện `5 · 5,5 s`, ngưỡng xoay camera `0,08` (`nguongXoayCam`), ngưỡng độ phủ hiện trạng thái đang phủ trên chip `0,08` (`nguongDangPhu`), tối đa `8` dòng lưu trong bảng số liệu bước 2, hẹn chụp ảnh nhỏ bước 1 ở `400 · 1500 · 4500 ms`.
- **B10 (`bai_tu_dat`)**: Sức chứa cốc thải `wasteMl = 100 mL` dùng cho `rinse(100)` ở cả hai bàn.
- **B11 (`bai_tu_dat`)**: Nhiệt độ phòng thí nghiệm trên cả hai bàn `ngam` và `an` đặt là `25 °C` (`NHIET_DO_C = 25`, khớp dòng điều kiện `cond` của đề).
