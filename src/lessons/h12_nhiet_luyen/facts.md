# CHEM12-38 · Nhiệt luyện · nguồn của từng dữ kiện

Dựng lại 30/11/2026 theo giáo án chủ duyệt ("Duyệt, dựng đi"). Bản thử trước cất ở SSD `lab_khoa_hoc/ban_thu_1238_cu_3011/`.

| Dữ kiện trên màn hình | Loại nguồn | Nguồn | Ghi chú |
|---|---|---|---|
| Bản 2D: lò phản ứng, chọn oxide và chất khử, nung nóng, xem kim loại tạo thành và khí thải | `stemlabs` | `catalog/hoa-hoc.csv`, CHEM12-38, mô tả 2D | Từ 30/11 làm ngay trên lò cao của sa bàn (chủ duyệt), không dùng lò ống; đoạn cũiệm |
| Bản 3D: lò cao cắt dọc; quặng, than cốc đi xuống; CO đi lên; gang chảy ở đáy | `stemlabs` | `catalog/hoa-hoc.csv`, CHEM12-38, mô tả 3D | Dùng cho cả bài: Đặt vấn đề, Tiến hành (nạp oxide, đổi chất khử), Vận dụng |
| Ứng dụng: Hoà Phát Dung Quất, 6 lò cao | `stemlabs` | cột ứng dụng của CHEM12-38 | Nhiệm vụ Thực tế chưa dựng |
| Fe₂O₃ + 3CO → 2Fe + 3CO₂ (nung nóng) | `khoa_hoc` | Hoá học vô cơ chuẩn; steelUniversity, *Blast Furnace Process* | Chưa đối chiếu SGK Hoá 12 KNTT Bài 20, trang 94–98 |
| Fe₂O₃ + 3H₂ → 2Fe + 3H₂O (nung nóng) | `khoa_hoc` | Hoá học vô cơ chuẩn | Như trên |
| CuO + CO → Cu + CO₂ (nung nóng) | `khoa_hoc` | Hoá học vô cơ chuẩn | Như trên |
| CaO không bị CO, H₂ khử | `khoa_hoc` | Dãy hoạt động hoá học: Ca hoạt động mạnh | Như trên |
| Nhiệt luyện dùng cho oxide của kim loại hoạt động trung bình và yếu | `khoa_hoc` | Nội dung chuẩn của bài nhiệt luyện | Cần mở SGK trang 94–98 để dẫn đúng câu chữ |
| CO₂ làm nước vôi trong vẩn đục | `khoa_hoc` | Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O | |
| Đốt CO dư ở đầu ống ra | `khoa_hoc` | An toàn phòng thí nghiệm: CO độc | Thao tác của bài |
| Lò cao: than cốc cháy ở mắt gió tạo CO; CO đi lên khử oxide sắt; sắt hoà tan carbon thành gang; xỉ nhẹ nổi trên gang | `khoa_hoc` | steelUniversity, *Blast Furnace Process*; worldsteel | Định tính, không ghi số nhiệt độ |
| Kích thước thiết bị sa bàn (1 đơn vị = 8 m), màu chấm khí, thời lượng hoạt ảnh | `bai_tu_dat` | Bài đặt để quan sát | Theo DEFINE_SA_BAN.md mục 10 |
| Thổi H₂ vào lò thay than cốc cho sắt (Fe), khí ra là hơi nước | `bai_tu_dat` | Cách luyện sắt bằng hydrogen (khử trực tiếp) có thật ngoài đời, nhưng không phải lò cao truyền thống; sắt khử bằng H₂ thường ở thể rắn | Ghi chú tại chỗ trên màn hình; đáy lò ghi "sắt (Fe)", không ghi "gang" |
| Nạp CuO vào lò cao cho đồng lỏng | `bai_tu_dat` | Phép thử minh hoạ cho phản ứng CuO + CO; đồng ngoài đời không luyện trong lò cao | Ghi chú tại chỗ |
| CaO nạp vào lò đi vào xỉ, không cho kim loại | `khoa_hoc` | Trong lò cao thật, đá vôi (CaCO₃ → CaO) là chất trợ dung, kết hợp tạp chất thành xỉ; steelUniversity, *Blast Furnace Process* | |
| Chỉ thổi gió nóng, không có chất khử: oxide còn nguyên | `khoa_hoc` | Nhiệt độ một mình không tách oxygen khỏi Fe₂O₃, CuO trong điều kiện lò | Lượt đối chứng của bài |

## Mô phỏng chuyển oxygen

Mặt cắt và ô vi mô dùng chung cấu hình của lượt. Trong lò cao, phối liệu rắn đi xuống, khí khử đi lên và tiếp xúc với oxide. Ô vi mô đếm số nguyên tử theo phương trình tổng, vẽ một phần mạng oxide rắn và lược các oxide trung gian. Các nhịp trên màn hình để quan sát, thời gian và cách sắp hạt là quy ước. [Mô tả vùng phản ứng, giáo trình NPTEL](https://archive.nptel.ac.in/content/storage2/courses/113104060/lecture28/28_2.htm) · [Tổng quan luyện sắt bằng CO và H₂](https://doi.org/10.1038/s44296-024-00036-6)

Lượt Fe₂O₃ + CO nối tới cảnh tháo gang theo máng và xỉ nổi trên gang. Lượt H₂ cho sắt và hơi nước trong phép thử của bài. Ba nhịp trong ô vi mô có thể xem riêng với sa bàn và không tính thành lượt thí nghiệm.
