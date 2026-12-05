# Dữ kiện và nguồn · CHEM11-35 · Oxi hoá C₆H₅CH₃ và C₆H₆ bằng dung dịch KMnO₄

Tệp ghi nguồn cho mọi con số và hiện tượng trong `model.js`, `giao_an.js`, `lesson.js`, khớp bảng số ở `thiet_ke_bai/CHEM11-35.md` mục 7. Bài chưa đối chiếu trực tiếp sách giáo khoa bản in và chưa có giáo viên Hoá duyệt.

| Mục | Giá trị trong mã | Dùng ở đâu | Nguồn | Ghi chú |
|---|---|---|---|---|
| Sách và vị trí bài | Kết nối tri thức · Hoá 11 · Chương 4 Hydrocarbon · Bài 17 Arene (Hydrocarbon thơm) · tr. 107 | `meta.book` | `stemlabs` | dòng `CHEM11-35` trong `catalog/hoa-hoc.csv` |
| Hiện tượng chính | C₆H₆ giữ màu tím; C₆H₅CH₃ làm mất màu KMnO₄ khi làm nóng; bật/tắt gia nhiệt và theo dõi thời gian | `giao_an.js`, `lesson.js` | `stemlabs` | cột `desc_2d` dòng `CHEM11-35` |
| Giải thích và ứng dụng | Vòng benzene phẳng có hệ electron π bền; nhóm –CH₃ của C₆H₅CH₃ bị oxi hoá; C₆H₅CH₃ có trong sơn, keo dán ở xưởng giày và đồ gỗ; phòng thí nghiệm trường tránh dùng C₆H₆ vì gây ung thư | `q` bước 1, màn Giải thích, `note` | `stemlabs` | cột `desc_3d`, `application`, `rationale` dòng `CHEM11-35` |
| Cảnh báo an toàn | C₆H₆ và C₆H₅CH₃ dễ cháy, độc; đun cách thuỷ, không dùng lửa trần | dùng cốc nước nóng thay đèn cồn, `note` | `stemlabs` | cột `safety` dòng `CHEM11-35` |
| Khối lượng riêng ở 20 °C và tính tách lớp | `d(C₆H₅CH₃) = 0,87 g/mL`, `d(C₆H₆) = 0,88 g/mL`, hầu như không tan trong nước | `KHOI_LUONG_RIENG`, tách hai lớp chất lỏng (arene nổi ở trên) | `khoa_hoc` | tính mol mẫu dư: 1,0 mL C₆H₅CH₃ ≈ 9,44 mmol, 1,0 mL C₆H₆ ≈ 11,27 mmol |
| Nhiệt độ sôi ở 1 atm | `80,1 °C` (C₆H₆) · `110,6 °C` (C₆H₅CH₃) | `NHIET_SOI`, `note` hơi C₆H₆ bay mạnh khi làm nóng | `khoa_hoc` | cơ sở đặt mức nước nóng cao nhất là 70 °C thấp hơn điểm sôi của C₆H₆ |
| Phương trình và tỉ lệ mol | `C₆H₅CH₃ + 2KMnO₄ → C₆H₅COOK + 2MnO₂↓ + KOH + H₂O` (tỉ lệ `1 : 2 : 1 : 2`) | `PHUONG_TRINH`, `model.js`, `eq` | `khoa_hoc` | oxi hoá nhánh –CH₃ bằng dung dịch KMnO₄ trung tính khi làm nóng |
| Khối lượng mol | `C₆H₆: 78,11` · `C₆H₅CH₃: 92,14` · `KMnO₄: 158,03` · `C₆H₅COOK: 160,21` · `MnO₂: 86,94` g/mol | `KHOI_LUONG_MOL`, kiểm thử | `khoa_hoc` | tính từ bảng `MASS` trong `app/src/chem/formula.js` |
| Thể tích mẫu ban đầu mỗi ống | `1,0 mL` (`prefill`) | `LUONG.mauMl`, bàn `thu` và `an` | `bai_tu_dat` | dư rất nhiều so với 2,5 µmol C₆H₅CH₃ cần phản ứng |
| Dung dịch KMnO₄ | `0,01 M`, màu tím `#8d3a9c` | `LUONG.kmno4M`, `MAU.kmno4` | `bai_tu_dat` | khớp nồng độ `0.01` và màu `#8d3a9c` trong `app/src/chem/data.js` |
| Số giọt KMnO₄ mỗi ống | `10 giọt` (`0,50 mL` = `5,0 µmol`) | `LUONG.kmno4Giot` | `bai_tu_dat` | tạo lớp nước 0,50 mL phía dưới lớp hữu cơ 1,0 mL (`phanLopTren = 2/3`) |
| Thể tích một giọt | `0,05 mL` | `DROP_ML` | `bai_tu_dat` | khớp `DROP_ML` của `app/src/free/tubechem.js` |
| Sức chứa cốc thải và cỡ cốc nước | `wasteMl = 150 mL`; cốc `bath` `h = 1,0`, `fill = 0,55` | `LUONG`, `rinse(150)` | `bai_tu_dat` | đủ chứa dịch thải qua nhiều lượt Làm lại |
| Các mức nhiệt cốc nước pha sẵn | `25 °C` · `60 °C` · `70 °C` (Sát hạch: `25 °C` · `70 °C`) | `MUC_NHIET_THU`, `MUC_NHIET_AN` | `bai_tu_dat` | giản lược thay cho bộ đun cách thuỷ đầy đủ |
| Cửa sổ theo dõi, tốc độ phát, thời lượng lắc | `WINDOW = 240 s`, `SPEED = 40` (6,0 s thật), `SHAKE_DUR = 1,5 s` | `model.js`, `giao_an.js` | `bai_tu_dat` | dư ít nhất 60 s sau khi lượt 60 °C mất màu |
| Bảng thời gian mất hết màu tím `tMatMau` | `25 °C: null` · `60 °C: 180,0 s` · `70 °C: 90,0 s` (cho C₆H₅CH₃ với 10 giọt KMnO₄) | `BANG_T_MAT_MAU` | `bai_tu_dat` | số minh hoạ chiều hướng tăng nhiệt độ thì mất màu nhanh hơn, rút ngắn so với thật |
| Mức vẽ lớp cặn mỏng MnO₂ và mã màu | `PPT_MAX = 0,18`; không màu `#dcecf5`; nâu đen `#3b2f2a`; màu thẻ bàn `#087b91`, `#475569` | `PPT_MAX`, `MAU` | `bai_tu_dat` | thể hiện vẩn nâu đen lắng một lớp mỏng ứng với 0,43 mg MnO₂ |
| Thông số hiển thị hai lớp, hơi ấm, nhịp đồng hồ và lời nhắc | độ đục lớp trên `0,36`, lớp KMnO₄ `0,82` (giảm `0,44` khi hết tím), hơi cốc nóng `0,14`, giữ cận cảnh `1,6 s`, nhịp đồng hồ `180 ms`, nhịp ô đọc `0,12 s`, ngưỡng báo nhạt màu `0,02` / `0,05`, tối đa `6` dòng bảng, lời nhắc `5,5 · 6,0 · 6,5 s` | `HIEN_THI`, `giao_an.js`, `lesson.js` | `bai_tu_dat` | thông số kỹ thuật giao diện để chuyển màu mượt và đọc rõ số |
