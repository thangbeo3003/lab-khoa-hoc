# Nguồn số liệu và thông số · CHEM11-05 · Chưng cất và chiết hợp chất hữu cơ

Mọi con số xuất hiện trong `model.js`, `giao_an.js` và `lesson.js` của bài `CHEM11-05` đều được kê khai dưới đây theo ba nhóm nguồn chuẩn của dự án (`stemlabs`, `khoa_hoc`, `bai_tu_dat`). Không dùng liên kết mạng.

## 1. Dữ liệu từ kho nghiên cứu dự án (`stemlabs`)

| Hạng mục / biến | Giá trị | Nơi dùng | Diễn giải nguồn dự án |
|---|---|---|---|
| Cấu trúc hai hoạt động tách chất | Chưng cất thường `C₂H₅OH – H₂O` và chiết lỏng – lỏng `C₄₀H₅₆` sang `C₆H₁₄` | `giao_an.js` (2 bàn `cat`, `chiet`) | Dòng `CHEM11-05` trong danh mục Hoá học và hồ sơ nghiên cứu Hoá 11 bài 11 |
| Miền phần trăm thể tích `C₂H₅OH` ban đầu và công suất bếp đun | `%V₀ ∈ [10, 60] %`; `P ∈ [100, 500] W`, mức chuẩn `P_BEP_W = 300 W` | `model.js`, bàn `cat` | Hồ sơ nghiên cứu và mục ứng dụng thực tế `CHEM11-05` (`heaterW = 300`) |
| Nhiệt độ sôi chuẩn ở `1 atm` của `C₂H₅OH` và `H₂O` | `T_SOI_ETOH = 78,4 °C` · `T_SOI_H2O = 100,0 °C` | `model.js`, vạch tham chiếu `RunGraph`, lời giải thích | Tài liệu ứng dụng thực tế và hồ sơ nghiên cứu `CHEM11-05` |
| Miền tham số và quy luật chiết lặp nhiều lần | `V_o ∈ [5, 50] mL` · `n ∈ [1, 4]` · `K_D ∈ [5, 100]` · `q_n = [V_n / (V_n + K_D · V_o)]ⁿ` | `model.js` (`chietNhieuLan`), phần Giải thích | Hồ sơ nghiên cứu Hoá học mục `CHEM11-05` |
| Quy tắc an toàn phòng thí nghiệm | Không dùng lửa trần cho `C₂H₅OH` và `C₆H₁₄`, có đá bọt, hệ chưng cất hở đầu ra, mở khoá phễu chiết xả áp | `giao_an.js` (`hotplate`, `stones`, `vent`, `note`) | Cột an toàn trong danh mục Hoá học và hồ sơ nghiên cứu `CHEM11-05` |

## 2. Hằng số vật lý – hoá học phổ quát (`khoa_hoc`)

| Hạng mục / biến | Giá trị | Nơi dùng | Diễn giải khoa học |
|---|---|---|---|
| Khối lượng mol `M_H2O`, `M_ETOH`, `M_HEX`, `M_CAR` | `18,015` · `46,069` · `86,178` · `536,888 g/mol` | `model.js`, `model.test.mjs` | Tính trực tiếp từ hàm `molarMass` trong `app/src/chem/formula.js` cho `H₂O`, `C₂H₅OH`, `C₆H₁₄`, `C₄₀H₅₆` |
| Khối lượng riêng ở `20 °C`: `D_ETOH`, `D_H2O`, `D_HEX` | `0,789` · `0,998` · `0,659 g/mL` | `model.js`, thứ tự hai lớp trên bàn `chiet` | Hằng số vật lý ở `20 °C`: đổi thể tích sang số mol (`17,1265` và `55,3983 mmol/mL`); `0,659 < 0,998 g/mL` nên `C₆H₁₄` nổi lên lớp trên |
| Điểm đẳng phí hệ `C₂H₅OH – H₂O` ở `1 atm` | `T_AZ = 78,2 °C` · `X_AZ = 0,894` · `PHAN_TRAM_KL_AZ = 95,6 %` khối lượng (`PHAN_TRAM_TT_AZ = 96,5 %` thể tích cộng gộp, xấp xỉ `97 %` thể tích) | `model.js`, Kết luận bước 2, Từ cần biết | Giới hạn nhiệt động của hỗn hợp đẳng phí ethanol – nước ở áp suất thường |
| Bản chất phân cực của `C₄₀H₅₆` (`β-carotene`) | Chất màu vàng cam, hydrocarbon không phân cực ưa pha hữu cơ `C₆H₁₄` | `giao_an.js`, Kết luận bước 3, Giải thích | Quy tắc hoà tan theo độ phân cực giữa hydrocarbon liên hợp `C₄₀H₅₆`, `C₆H₁₄` và `H₂O` |

## 3. Tham số mô phỏng, cỡ mẫu và hiển thị của bài (`bai_tu_dat`)

| Hạng mục / biến | Giá trị | Nơi dùng | Lý do đặt |
|---|---|---|---|
| Thể tích nạp chưng cất và hai mức thành phần đầu | `V0_CAT = 50,0 mL` · `MUC_PHAN_TRAM_CAT = [25, 50] %` | `model.js`, chai `eth25`, `eth50` trên bàn `cat` | Nạp nửa bình cầu nhánh `100 mL`, hai mức `25 %` và `50 %` nằm gọn trong miền `10–60 %` của dự án |
| Nhiệt độ đầu, sau nguội, mặt bếp và hai mốc ngắt mô hình | `T_PHONG = 25,0 °C` · `T_NGUOI = 35,0 °C` · `T_BEP_DUN = 250,0 °C` · `MOC_NGAT = { bac_dau: 85,0; qua_bac: 99,0 } °C` | `model.js`, `giao_an.js` bàn `cat` | `85,0 °C` đánh dấu điểm đường nhiệt độ hơi vừa rời bậc sôi bắt đầu dốc vọt trong mô hình; `35,0 °C ≤ 40 °C` thoả ngưỡng đã nguội `G4.3` trước khi khoá nước |
| Hàm cân bằng lỏng – hơi đơn giản hoá và nhịp thời gian chưng cất | `α(u) = 1 + 14,0·(1 − u)^1,4` · `T_hơi(y) = 78,2 + 21,8·(1 − y/0,894)^3,0` · `T_LEN_SOI_300W = 30,0 s` · `TOC_DO_HOI_300W = 9,0 mmol/s` · `DT_CAT = 0,5 s` · `SPEED_CAT = 30` | `model.js`, `chem` của bàn `cat` | Tạo bậc nhiệt độ hơi phẳng gần `78,4 °C` rồi uốn lên `99,0 °C`; tổng thời gian mô hình `71,5–136,5 s` chạy trong `2,4–4,6 s` thực (`≤ 6 s`) |
| Cường độ sủi tâm sôi và mật độ giọt ngưng tụ | `FIZZ_CAT = 0,55` · `NGUNG_CAT = 0,85` (khi chạm mốc ngắt trước lúc tắt bếp: `0,15` và `0,18`; lúc đun ấm: `0,12`) | `model.js`, `giao_an.js` bàn `cat` | Hiển thị rõ bọt sôi quanh đá bọt trong `distill` và giọt dịch cất rơi từ đầu ra `cond` vào `recv` |
| Hệ số phân bố mô phỏng trên bàn `chiet` | `KD_CAR = 6,0` | `model.js`, bàn `chiet` bước 3 và bước 4 | Nằm trong miền `5–100` của dự án, đặt đủ nhỏ để tạo chênh lệch rõ giữa chiết `1 lần` (`75,0 %`) và `2 lần` (`84,0 %`) |
| Mẫu A ở bước 3 và hai phương án chia `20,0 mL C₆H₁₄` | `MAU_A = { vNuoc: 40,0 mL; c0: 0,100 g/L; m0: 4,00 mg }` · `1 × 20,0 mL` và `2 × 10,0 mL` | `model.js`, `giao_an.js` bước 3 | Tổng thể tích trong phễu chiết tối đa `60,0 mL < 100 mL`, đối chứng đúng một yếu tố là cách chia nhỏ dung môi |
| Mẫu B ở bước 4 Sát hạch và ba khoảng hiệu suất mục tiêu | `MAU_B = { vNuoc: 30,0 mL; c0: 0,160 g/L; m0: 4,80 mg }` · `V_o ∈ {10,0; 20,0} mL` · `n ∈ {1; 2}` · `MUC_TIEU_CHIET`: `65,0–68,5 %`, `78,5–81,5 %`, `87,5–90,5 %` | `model.js`, `giao_an.js` bước 4 | Khác hẳn thể tích và khối lượng bước 3; mỗi khoảng chỉ khớp duy nhất một cặp `(V_o, n)` hợp lệ (`66,7 %`, `80,0 %`, `88,9 %`) và loại cấu hình dư dung môi `2 × 20,0 mL` (`96,0 %`) |
| Thang màu nội suy theo nồng độ `mauLop(gPerL)` và độ đục hiển thị | `0 g/L → #dcecf5` · `C_MAU_GIUA = 0,080 g/L → #f2b749` (mũ `MU_MAU_DAU = 0,75`) · `C_MAU_DAM = 0,200 g/L → #e06d1b` · `OPACITY_TRONG = 0,45` · `OPACITY_LOP_CHIET = 0,72` | `model.js`, `giao_an.js` | Một hàm màu duy nhất cho cả hai chai mẫu, lớp nước dưới và lớp `C₆H₁₄` trên, đảm bảo nồng độ cao hơn luôn đậm màu hơn |
| Dung tích bình, đá bọt, thời lượng lắc và sức chứa cốc thải | `CAP_BINH_ML = 100 mL` · `SO_VIEN_DA_BOT = 2` viên màu `0xd8d3c8` · `DUR_LAC_PHEU = 1,5 s` · `WASTE_CAT_ML = 350 mL` (`7 × 50 mL`) · `WASTE_CHIET_ML = 800 mL` (`> 2 × 60 + 9 × 70 = 750 mL`) | `model.js`, `giao_an.js` | Khớp dung tích chuẩn kho G4, nhịp thao tác `1,5–4 s` và đảm bảo cốc thải không tràn qua nhiều lượt liên tiếp |
| Thông số khung cảnh 3D, đồ thị `RunGraph` và nhịp giao diện `UI_SO` | Bàn `cat` ở `[-5,6; -2,2]` (`y` kẹp `2,6` và `2,2`, nhiệt kế `[0; 1,75; 0]` đặt bầu ở `y = 1,78` ngang nhánh bình cất, `view` `[0,2; 1,35; 0,2]` `w = 8,6; h = 3,5; el = 23; az = -4`), bàn `chiet` ở `[5,6; -2,2]` (cốc `h = 0,9`, ống đong `h = 1,6; r = 0,17`, `view` `[0,3; 1,35; 0,2]` `w = 8,4; h = 3,5; el = 23; az = 4`), toàn cảnh `w = 19,0; h = 12,0; el = 22; fov = 38; maxDist = 62`, ghế đẩu `[±5,6; 0,2]`, `closeupHold = 1,2 s`; trục tung đồ thị `20–100 °C` bước `20 °C`; `toastGiay = 5 s`, `nhipDocGiay = 0,1 s`, `nguongXoayCam = 0,08`, `toiDaDongBang = 8`, hẹn chụp ảnh nhỏ `400 / 1500 / 4500 ms` | `giao_an.js`, `lesson.js` | Theo kích thước khuôn `banLapBo` trong `app/src/kit/khuon_ban.js`, toạ độ nhánh `makeBinhCat` (`y = 1,78`), bài mốc `h10_toc_do_phan_ung_03` và khung đồ thị `RunGraph` |
