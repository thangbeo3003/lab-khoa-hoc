# Bảng dữ kiện · CHEM11-42 · Phenol: phản ứng thế ở vòng benzene

Trạng thái: bản dựng thử đợt 01 (04/12/2026), chưa có giáo viên Hoá duyệt và chưa đối chiếu sách in Hoá học 11 Kết nối tri thức (chương 5, bài 21 Phenol, tr. 131–132). Mọi hiện tượng và con số trong mã đều ghi rõ một trong bốn nguồn hợp lệ (`sach`, `stemlabs`, `khoa_hoc`, `bai_tu_dat`).

## 1. Dữ kiện định tính và hoá học

| Mã | Dữ kiện | Nguồn | Ghi chú |
|---|---|---|---|
| D1 | Dung dịch phenol tác dụng với nước bromine ngay ở nhiệt độ thường tạo kết tủa trắng; phần nitro hoá chỉ minh hoạ màu vàng của sản phẩm, không hiển thị quy trình | `stemlabs` | Cột `desc_2d` dòng `CHEM11-42` trong danh mục dự án |
| D2 | Nhóm `–OH` đẩy electron vào vòng benzene, hoạt hoá ba vị trí `2, 4, 6` làm vòng phenol dễ tham gia phản ứng thế hơn hẳn benzene | `stemlabs` | Cột `desc_3d` dòng `CHEM11-42` trong danh mục dự án |
| D3 | Phenol và bromine rất độc, gây bỏng (ngoài thật chỉ làm trong tủ hút, đeo găng và kính); sản phẩm nitro hoá phenol khi khô dễ nổ nên ở trường chỉ quan sát màu minh hoạ | `stemlabs` | Cột `safety` dòng `CHEM11-42` trong danh mục dự án |
| D4 | Phương trình thế bromine và tỉ lệ mol `1 : 3` (`TI_LE_BR2 = 3`): `C₆H₅OH + 3Br₂ → C₆H₂Br₃OH↓ + 3HBr` | `khoa_hoc` | Ba nguyên tử `Br` thế vào vị trí `2, 4, 6` của vòng phenol |
| D5 | Phương trình nitro hoá phenol: `C₆H₅OH + 3HNO₃ → C₆H₂(NO₂)₃OH + 3H₂O` (xúc tác `H₂SO₄` đặc) | `khoa_hoc` | Ba nhóm `–NO₂` thế vào vị trí `2, 4, 6` của vòng phenol |
| D6 | Khối lượng mol `M(C₆H₂Br₃OH) = 330,80 g/mol` (`M_KET_TUA`) | `khoa_hoc` | Dùng tính khối lượng kết tủa (`0,01 mmol` tương ứng `3,31 mg`; `0,005 mmol` tương ứng `1,65 mg`) |

## 2. Con số của mô hình và hiển thị (mỗi số một dòng)

| Mã | Đại lượng trong mã | Giá trị | Nguồn | Dùng ở đâu |
|---|---|---|---|---|
| S1 | Thể tích dung dịch ban đầu mỗi ống ở bước 2 (`V_MAU_ML`) | `1 mL` | `bai_tu_dat` | Ống `tPh` (`C₆H₅OH`) và ống đối chứng `tW` (`Nước cất`) trên bàn `br` ở bước 2 |
| S2 | Thể tích dung dịch `C₆H₅OH` trong ống Sát hạch ở bước 4 (`V_SAT_HACH_ML`) | `0,5 mL` hoặc `1,5 mL` | `bai_tu_dat` | Chọn theo `xao(seed)` ở bước 4 để khác `1 mL` của bước 2 (`0,5 mL`: `0,005 mmol`, vừa đủ `6` giọt; `1,5 mL`: `0,015 mmol`, vừa đủ `18` giọt) |
| S3 | Nồng độ dung dịch `C₆H₅OH` (`C_PHENOL`) | `0,01 M` | `bai_tu_dat` | Dùng chung cho bước 2 (`1 mL` ứng với `N_PHENOL = 0,01 mmol`) và bước 4 (`V × 0,01 mmol`) |
| S4 | Nồng độ nước `Br₂` (`C_BR2`) | `0,05 M` | `bai_tu_dat` | Lọ nhỏ giọt `br2` trên kệ bàn `br` (khớp kho chung `chem/data.js`) |
| S5 | Thể tích một giọt (`DROP_ML`) | `0,05 mL` | `bai_tu_dat` | Mỗi giọt chứa `N_BR2_GIOT = 0,0025 mmol` `Br₂`; mỗi `1 mL` `C₆H₅OH 0,01 M` cần `GIOT_VUA_DU = 12` giọt (`N_BR2_TOI_DA = 0,03 mmol`) |
| S6 | Mã màu cam của nước `Br₂` (`MAU_BR2`) | `#ec8a2b` | `bai_tu_dat` | Màu giọt rơi từ `br2` và màu dung dịch khi còn `Br₂` tự do |
| S7 | Mã màu trắng của kết tủa `C₆H₂Br₃OH` (`MAU_KET_TUA`) | `#f1f1ee` | `bai_tu_dat` | Lớp kết tủa dưới đáy ống `tPh` trên bàn `br` |
| S8 | Mã màu vàng minh hoạ sản phẩm nitro hoá (`MAU_NITRO`) | `#f2d43a` | `bai_tu_dat` | Dung dịch làm sẵn trong ống `tN` trên bàn `nitro` |
| S9 | Độ đậm dung dịch vàng trong ống `tN` (`DO_DUC_NITRO`) | `0,78` | `bai_tu_dat` | Hiển thị dung dịch mẫu `C₆H₂(NO₂)₃OH` trên bàn `nitro` |
| S10 | Dải hệ số lượng kết tủa hiển thị trong `sacDoOng` (`kKetTua`) | `0,20–0,82` (`0,2 + 0,62 × ketTua / nPhenol`) | `bai_tu_dat` | Độ dày lớp kết tủa dưới đáy ống `tPh` |
| S11 | Dải hệ số sắc độ cam khi còn `Br₂` tự do trong `sacDoOng` (`kMau`) | `0,32–1,00` (`0,32 + 0,68 × conBr2 / mucBr2`) | `bai_tu_dat` | Độ đậm màu vàng cam của ống `tW` và ống `tPh` khi dư `Br₂` |
| S12 | Dải độ đục dung dịch khi còn `Br₂` tự do trong `sacDoOng` (`doDuc`) | `0,48–0,82` (`0,48 + 0,34 × kMau`) | `bai_tu_dat` | Độ đục của dung dịch màu vàng cam |
| S13 | Hệ số sắc độ đục trắng khi chưa dư `Br₂` trong `sacDoOng` | `0,26` | `bai_tu_dat` | Sắc độ dung dịch trong ống `tPh` khi đã có kết tủa trắng và chưa dư `Br₂` |
| S14 | Độ đục dung dịch có kết tủa trắng chưa dư `Br₂` trong `sacDoOng` | `0,56` | `bai_tu_dat` | Độ đục dung dịch trong ống `tPh` khi chưa dư `Br₂` |
| S15 | Độ đục nền của ống dung dịch trong suốt chưa nhỏ | `0,50` (mã màu nền `#ffffff`) | `bai_tu_dat` | Trạng thái ban đầu trong `sacDoOng` |
| S16 | Độ nhám bề mặt khi ống đục kết tủa trắng (`DO_NHAM_KET_TUA`) | `0,45` | `bai_tu_dat` | Tham số `rough` khi tô dung dịch kết tủa trong ống 3D |
| S17 | Độ nhám bề mặt dung dịch trong hoặc màu cam (`DO_NHAM_TRONG`) | `0,08` | `bai_tu_dat` | Tham số `rough` khi tô dung dịch không đục trong ống 3D |
| S18 | Lựa chọn số giọt mỗi đợt ở bước 2 (`GIOT_BUOC_2`) | `4 · 8 · 12 giọt` | `bai_tu_dat` | Việc `giot2` trên bàn `br` ở bước 2 (mức tham chiếu `ref.giot = 8`) |
| S19 | Lựa chọn số giọt mỗi đợt ở bước 4 Sát hạch (`GIOT_BUOC_4`) | `1 · 2 · 4 giọt` | `bai_tu_dat` | Việc `giot4` ở bước 4 để học sinh nhỏ cộng dồn từng ít một |
| S20 | Khoảng tổng giọt đạt đích theo thể tích `V` (`datDich`) | `G`–`G + 1` giọt với `G = 12 × V` (`0,5 mL`: `6–7`; `1 mL`: `12–13`; `1,5 mL`: `18–19`) | `bai_tu_dat` | `G` giọt vừa hết `C₆H₅OH`; giọt `G + 1` là giọt đầu tiên giữ màu |
| S21 | Ngưỡng báo dư `Br₂` theo thể tích `V` (`duBr2`) | từ `G + 2` giọt (`0,5 mL`: `8`; `1 mL`: `14`; `1,5 mL`: `20`) | `bai_tu_dat` | Từ `G + 2` giọt trở lên báo dư `Br₂`, chặn nhỏ tiếp và nhắc Làm lại |
| S22 | Sức chứa cốc thải trên bàn (`WASTE_ML`) | `250 mL` | `bai_tu_dat` | Truyền vào `rinse(WASTE_ML)` từ khuôn `kit/khuon_ban.js` |
| S23 | Thời lượng pha phản ứng sau mỗi đợt nhỏ (`THOI_GIAN_CHAY`) | `1,2 giây` | `bai_tu_dat` | Hàm `chem.frame` của bàn `br` |
| S24 | Thời điểm bật vòng sáng và lời báo trên bàn `br` (`MOC_XONG`) | `1,0 giây` | `bai_tu_dat` | Hàm `chem.marks` của bàn `br` |
| S25 | Thời lượng bước so màu trên bàn `nitro` (`THOI_GIAN_XEM`) | `0,25 giây` | `bai_tu_dat` | Hàm `chem.frame` của bàn `nitro` |
| S26 | Thời điểm bật vòng sáng ống `tN` trên bàn `nitro` (`MOC_XEM`) | `0,1 giây` | `bai_tu_dat` | Hàm `chem.marks` của bàn `nitro` |
| S27 | Thời gian giữ khung cận cảnh sau thao tác (`GIU_CAN_CANH`) | `1,6 giây` | `bai_tu_dat` | Trường `closeupHold` của hai bàn `br` và `nitro` |
| S28 | Số dòng lịch sử tối đa giữ lại mỗi bước (`GIOI_HAN_DONG`) | `18 dòng` | `bai_tu_dat` | Bảng kết quả trong `lesson.js` |
| S29 | Thời gian hiển thị lời báo nổi trên sân khấu (`THOI_GIAN_TOAST`) | `5,5 giây` | `bai_tu_dat` | Hộp `.lk-toast` trong `lesson.js` |
| S30 | Chu kỳ cập nhật ô đọc số (`CHU_KY_DOC`) | `0,1 giây` | `bai_tu_dat` | Hàm `tick` trong `lesson.js` |

## 3. Giản lược của mô hình

- Coi phản ứng thế ba nguyên tử `Br` vào `C₆H₅OH` xảy ra tức thời và hoàn toàn theo tỉ lệ mol `1 : 3` cho tới khi hết `C₆H₅OH` (mỗi `1 mL` `C₆H₅OH 0,01 M` chứa `0,01 mmol`, tiêu thụ tối đa `0,03 mmol` `Br₂` tức `12` giọt; với thể tích `V` bất kỳ thì vừa đủ ở `G = 12 × V` giọt).
- Bỏ qua độ tan rất nhỏ của `C₆H₂Br₃OH` trong nước ở nhiệt độ thường; lượng kết tủa tính thẳng bằng `phanUng / 3`.
- Ống đối chứng chứa `1 mL` nước cất chạy cùng hàm `nho(tongGiot, 0)` với số mol `C₆H₅OH` bằng `0`, toàn bộ `Br₂` nhỏ vào giữ nguyên màu cam để đối chiếu trực tiếp.

## 4. Kiểm thử mô hình

Chạy `node app/src/lessons/h11_phenol/model.test.mjs`: kiểm tra các mốc ở `1 mL` (`0`, `8`, `12` với `ketTua = 0,01 mmol` hay `3,31 mg`, `13`, `14` giọt với `conBr2 = 0,005 mmol`), các mức Sát hạch `0,5 mL` (`nho(6, 0.005)` cho `het === true`, `ketTua = 0,005 mmol` hay `1,65 mg`, `datDich` ở `6–7`, `duBr2` từ `8`) và `1,5 mL` (`datDich` ở `18–19`, `duBr2` từ `20`), hàm `xao(seed)`, ống nước cất đối chứng, lựa chọn giọt và chuỗi chip hiển thị.
