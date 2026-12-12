# Bảng dữ kiện và nguồn · CHEM11-32 · Điều chế và thử tính chất của acetylene

Trạng thái: đối chiếu trực tiếp với bảng thiết kế đã duyệt `thiet_ke_bai/CHEM11-32.md` (mục 6, 7, 8). Bài CHƯA có giáo viên Hoá duyệt, CHƯA đối chiếu sách in (lấy qua mô tả dự án `catalog/hoa-hoc.csv` dòng `CHEM11-32`).

Ba nhãn nguồn dùng trong bài theo quy ước của Lab:
- `stemlabs`: mô tả bài học trong `docs/catalog/hoa-hoc.csv` dòng `CHEM11-32`.
- `khoa_hoc`: hằng số vật lí – hoá học chuẩn, nguyên tử khối IUPAC và phương trình hoá học chuẩn.
- `bai_tu_dat`: thông số định lượng, dung tích dụng cụ, tốc độ nhỏ giọt và thời lượng mô phỏng do bài tự đặt để khớp phương trình và an toàn.

## 1. Bảng toàn bộ dữ kiện và con số dùng trong mã

| # | Dữ kiện / Con số | Giá trị trong mã (`model.js`, `giao_an.js`) | Nguồn | Ghi chú kiểm chứng |
|---|---|---|---|---|
| 1 | Kịch bản thí nghiệm: nhỏ `H₂O` vào đất đèn (`CaC₂`), dẫn khí qua nước `Br₂`, `KMnO₄`, `AgNO₃/NH₃` (`[Ag(NH₃)₂]OH`, kết tủa vàng) và đốt khí; khảo sát đổi tốc độ nhỏ nước và thuốc thử | bước 2–5 | `stemlabs` | cột `desc_2d` dòng `CHEM11-32` của `catalog/hoa-hoc.csv` |
| 2 | Cấu trúc phân tử `HC≡CH` mạch thẳng (`180°`) với liên kết ba `C≡C` (`1σ + 2π`); an toàn làm lượng nhỏ ở nơi thông gió vì `C₂H₂` dễ cháy nổ và đất đèn sinh tạp chất khí độc | Phần 4 Giải thích, `MIX.tu`, `note` | `stemlabs` | cột `desc_3d` và cột `safety` dòng `CHEM11-32` của `catalog/hoa-hoc.csv` |
| 3 | Hàm lượng `CaC₂` nguyên chất trong mẫu đất đèn kĩ thuật | `HAM_LUONG_CAC2 = 0,80` (`80 %` theo khối lượng) | `stemlabs` | lấy theo tỉ lệ `80 % CaC₂` ở cột `application` của `catalog/hoa-hoc.csv` |
| 4 | Khối lượng mol nguyên tử / phân tử các chất và phần trăm khối lượng carbon | `M(C) = 12,011`; `M(CaC₂) = 64,10`; `M(H₂O) = 18,015`; `M(C₂H₂) = 26,038` (`%C = 92,3 %`); `M(CH₄) = 16,043` (`%C = 74,9 %`); `M(C₂H₂Br₄) = 345,654`; `M(MnO₂) = 86,936`; `M(C₂Ag₂) = 239,758 g/mol` | `khoa_hoc` | nguyên tử khối chuẩn IUPAC; kiểm thử ở `model.test.mjs` |
| 5 | Thể tích mol chất khí ở `25 °C, 1 bar` và khối lượng riêng nước lỏng | `VM_25_1BAR = 24,79 mL/mmol` (`24,79 L/mol`); `RHO_H2O = 1,00 g/mL` | `khoa_hoc` | điều kiện chuẩn chương trình GDPT 2018 môn Hoá học |
| 6 | Phương trình hoá học điều chế, rửa tạp chất và thử tính chất của `C₂H₂` | `CaC₂ + 2H₂O → C₂H₂↑ + Ca(OH)₂`; `H₂S + CuSO₄ → CuS↓ + H₂SO₄`; `2PH₃ + 3CuSO₄ → Cu₃P₂↓ + 3H₂SO₄`; `C₂H₂ + 2Br₂ → C₂H₂Br₄`; `3C₂H₂ + 8KMnO₄ → 3K₂C₂O₄ + 8MnO₂↓ + 2KOH + 2H₂O`; `C₂H₂ + 2[Ag(NH₃)₂]OH → C₂Ag₂↓ + 4NH₃ + 2H₂O`; `2C₂H₂ + 5O₂ → 4CO₂ + 2H₂O` | `khoa_hoc` | bình rửa `CuSO₄` giữ cả `H₂S` và `PH₃` để `C₂H₂` sạch |
| 7 | Hiện tượng cháy của `C₂H₂` ngoài không khí thường và quy tắc an toàn với `Br₂`, `C₂Ag₂`, `[Ag(NH₃)₂]OH` | lửa vàng sáng kèm khói đen muội than; đuổi sạch không khí trước khi châm lửa; giữ ẩm `C₂Ag₂`, pha mới `[Ag(NH₃)₂]OH` | `khoa_hoc` | do `%C = 92,3 %` rất cao nên thiếu `O₂` sinh hạt muội `C` nóng sáng |
| 8 | Nhiệt độ phòng thí nghiệm giữ cố định | `NHIET_DO_PHONG = 25 °C` | `bai_tu_dat` | giữ cố định ở mọi bàn |
| 9 | Khối lượng mẫu đất đèn ở bước 2–5 và 4 mức đề ngẫu nhiên ở bước 6 Sát hạch | bước 2–5: `0,32 g` (`3,9938 mmol CaC₂` → `99,0 mL C₂H₂`); bước 6: `MUC_M_SAT = [0,16; 0,24; 0,40; 0,48] g` (`49,5 · 74,3 · 123,8 · 148,5 mL`), sai số cho phép `± 2,0 mL` | `bai_tu_dat` | lượng nhỏ an toàn; 4 mức Sát hạch khác `0,32 g` của Thiết lập |
| 10 | Dung tích bình cầu, phễu nhỏ giọt, lượng `H₂O` nhỏ và hai mức tốc độ nhỏ | `flask` `100 mL`; `funnel` `10 mL` nạp đầy `10,0 mL H₂O`, mỗi lượt nhỏ `2,0 mL` (`0,1439 mL` phản ứng hết `0,32 g` đất đèn, `1,856 mL` hoà huyền phù); `r_cham = 0,0125 mL/s` (`11,5 s`), `r_nhanh = 0,0375 mL/s` (`3,8 s`); đuổi không khí bước 5: `2,5 s` (`21,5 mL`) | `bai_tu_dat` | Làm lại nạp đầy lại `10,0 mL H₂O` cho phễu |
| 11 | Dung tích, độ đầy, màu dung dịch bình rửa khí, bình thu khí và các thuốc thử bước 3–4 | `washer` (`gaswash`): `CAP_WASHER = 100 mL`, chứa `V_CUSO4 = 50,0 mL CuSO₄ 0,10 M` (`opts.fill = 0,5`, `opts.color = MAU.cuso4 = '#58b6ee'`); `jar`: `200 mL`; mỗi ống nhận `2,0 mL`: `Nước Br₂ 0,05 M` (`#ec8a2b`), `KMnO₄ 0,01 M` (`#8d3a9c`), `[Ag(NH₃)₂]OH 0,05 M` (`#dcecf5`) | `bai_tu_dat` | màu xanh lam `CuSO₄` (`#58b6ee`), cam `Br₂` (`#ec8a2b`), tím `KMnO₄` (`#8d3a9c`) nhất quán với `app/src/chem/data.js` (dòng `CuSO4`, `Br2`, `KMnO4`) để 2D và 3D cùng màu dung dịch |
| 12 | Mã màu hiện tượng, dải thanh chọn Sát hạch, hệ số tốc độ / thời lượng chạy thật và sức chứa cốc thải | `Ca(OH)₂` `#e8ecef`, `MnO₂↓` `#4a3525`, `C₂Ag₂↓` `#f0cf3a`, lửa `#ffcf33` + muội `#2c2c33`, khí `#dfe6ea`; `range` `20–180 mL` (bước `1 mL`, mặc định `100 mL`); `speed` `3,0` (chậm) và `1,0` (nhanh), chạy `3,8–4,0 s` thật; cốc thải `200 mL` (`dieu_che`, `suc_khi`) và `100 mL` (`dot`) | `bai_tu_dat` | thời lượng hoạt cảnh `≤ 6,0 s` theo chuẩn bài bàn thí nghiệm |

## 2. Kiểm thử tự động

Chạy `node app/src/lessons/h11_acetylene/model.test.mjs`: kiểm tra cân bằng mol và thể tích khí ở cả hai tốc độ nhỏ nước, lượng sản phẩm/kết tủa của cả 3 thuốc thử (`17,28 mg C₂H₂Br₄`, `1,74 mg MnO₂`, `11,99 mg C₂Ag₂`), lượng khí đuổi không khí (`21,50 mL`), thể tích Sát hạch ở cả 4 mức khối lượng, ngưỡng chấm `± 2,0 mL` và tính đổi đề của `seedMoi`.
