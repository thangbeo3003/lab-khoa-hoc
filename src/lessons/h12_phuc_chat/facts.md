# Dữ kiện và nguồn · CHEM12-05 · Phức chất của Cu²⁺: tạo phức và thế phối tử

Bản dựng thử theo bảng thiết kế `thiet_ke_bai/CHEM12-05.md` (Hoá 12 Kết nối tri thức · Chương 8 · Bài 29 · trang 139). Toàn bài chưa đối chiếu sách in và chưa có giáo viên Hoá học duyệt.

## 1. Dữ kiện hoá học và lượng chất

- D1 (`stemlabs`): Nồng độ dung dịch CuSO₄ ở bước 2 và bước 3 là 0,1 M (`C_CU_CHUAN = 0.1`, theo kịch bản `Cu_M=0.1` của STEMLabs `catalog/hoa-hoc.csv` dòng `CHEM12-05`).
- D2 (`bai_tu_dat`): Thể tích mẫu dung dịch CuSO₄ trong ống nghiệm ở các bước 2, 3, 4 là 1 mL (`V_CU_ML = 1`; suy ra ống bước 2 và bước 3 chứa 0,1 mmol Cu²⁺).
- D3 (`bai_tu_dat`): Ở bước 4 (Sát hạch), nồng độ CuSO₄ chọn theo `seed` trong ba mức 0,025 · 0,05 · 0,075 M (`NONG_DO_SAT_HACH`, tương ứng 0,025 · 0,05 · 0,075 mmol Cu²⁺; nằm trong khoảng khảo sát 0,01–0,5 M của nghiên cứu STEMLabs và khác mức 0,1 M của Tiến hành); dãy chỉ số `CHU_KY_SEED` dài 12 phần tử (`[0, 1, 2, 0, 2, 1, 0, 2, 0, 1, 2, 1]`) cân bằng ba mức và không lặp hai `seed` liên tiếp.
- D4 (`bai_tu_dat`): Dung dịch NH₃ dùng nhỏ giọt có nồng độ 1 M (`C_NH3 = 1`), bằng nồng độ dung dịch ammonia trong kho hoá học chung của dự án (`chem/data.js`).
- D5 (`bai_tu_dat`): Dung dịch HCl đặc dùng ở bước thế phối tử có nồng độ 12 M (`C_HCL = 12`).
- D6 (`bai_tu_dat`): Thể tích quy ước của mỗi giọt từ ống hút nhỏ giọt là 0,05 mL (`DROP_ML = 0.05`); suy ra mỗi giọt NH₃ 1 M cung cấp 0,05 mmol NH₃ (`NH3_MOI_GIOT = 0.05`) và mỗi giọt HCl 12 M cung cấp 0,6 mmol HCl (`HCL_MOI_GIOT = 0.6`).
- D7 (`khoa_hoc`): Khi lượng NH₃ còn ít, dung dịch NH₃ phản ứng với ion Cu²⁺ trong nước tạo kết tủa xanh lam Cu(OH)₂ theo tỉ lệ mol 1 Cu²⁺ : 2 NH₃ (`TI_LE_KET_TUA = 2`, phương trình `Cu²⁺ + 2NH₃ + 2H₂O → Cu(OH)₂↓ + 2NH₄⁺`; nghiên cứu STEMLabs viết gọn dưới dạng ion `Cu²⁺(aq) + 2OH⁻ → Cu(OH)₂↓`).
- D8 (`stemlabs`): Khi thêm tiếp NH₃ dư, kết tủa Cu(OH)₂ tan tạo phức chất tan màu xanh lam đậm `[Cu(NH₃)₄]²⁺` theo tỉ lệ 1 Cu(OH)₂ : 4 NH₃ (`TI_LE_HOA_TAN = 4`, phương trình `Cu(OH)₂ + 4NH₃ → [Cu(NH₃)₄]²⁺ + 2OH⁻` trong nghiên cứu STEMLabs). Tổng cộng cần 6 mol NH₃ cho mỗi mol Cu²⁺ để kết tủa vừa tan hết (12 giọt với 0,1 mmol Cu²⁺; 3 · 6 · 9 giọt ứng với 0,025 · 0,05 · 0,075 M ở Sát hạch).
- D9 (`khoa_hoc`): Khi nhỏ HCl đặc vào dung dịch phức `[Cu(NH₃)₄]²⁺`, ion H⁺ trung hoà NH₃ làm phá vỡ phức ammine đưa đồng về Cu²⁺ trong nước theo tỉ lệ 1 `[Cu(NH₃)₄]²⁺` : 4 H⁺ (`[Cu(NH₃)₄]²⁺ + 4H⁺ → Cu²⁺ + 4NH₄⁺`).
- D10 (`stemlabs`): Khi nồng độ Cl⁻ tăng cao, Cl⁻ thế chỗ phối tử nước quanh Cu²⁺ tạo phức `[CuCl₄]²⁻` màu vàng lục theo tỉ lệ 1 Cu²⁺ : 4 Cl⁻ (`[Cu(H₂O)₆]²⁺ + 4Cl⁻ ⇌ [CuCl₄]²⁻ + 6H₂O` trong nghiên cứu STEMLabs; thẻ phương trình bước 3 viết gọn `Cu²⁺ + 4Cl⁻ ⇌ [CuCl₄]²⁻`).

## 2. Quy ước hiển thị, bộ lựa chọn và hằng vận hành của mô hình

- M1 (`bai_tu_dat`): Mô hình tính theo tỉ lệ hợp thức từng chặng (không giải cân bằng phân bố phức), nên ngoài thực tế cần lượng NH₃ dư nhiều hơn số giọt tối thiểu tính từ phương trình.
- M2 (`bai_tu_dat`): Ở bước nhỏ HCl đặc, sau khi H⁺ trung hoà hết lượng NH₃ đã thêm, nồng độ `[Cl⁻]` (toàn bộ mol Cl⁻ đã nhỏ chia cho tổng thể tích ống; Cl⁻ không mất khi H⁺ trung hoà NH₃) được chia theo hai ngưỡng 2 M và 4 M (`NGUONG_CL = { xanhLuc: 2, vangLuc: 4 }`): dưới 2 M là xanh nhạt, từ 2 M đến 4 M là xanh lục, trên 4 M là vàng lục.
- M3 (`bai_tu_dat`): Mã màu minh hoạ trên màn hình gồm `#58b6ee` (dung dịch CuSO₄ xanh nhạt từ kho chung), `#5aa9d6` (kết tủa keo Cu(OH)₂ xanh lam), `#1f3fbf` (dung dịch phức `[Cu(NH₃)₄]²⁺` xanh lam đậm), `#b9c94a` (dung dịch giàu `[CuCl₄]²⁻` vàng lục; màu xanh lục ở khoảng 2–4 M pha hệ số 0,5 giữa `#58b6ee` và `#b9c94a`), cùng hai mã màu giọt nhỏ `#e6f2fa` (NH₃) và `#eef5d8` (HCl đặc).
- M4 (`bai_tu_dat`): Các bộ lựa chọn trên giao diện theo đề mục 5 (`LUA_CHON`): dự đoán B1 `4 · 8 · 12 · 20` giọt (`doanB1`), lượng nhỏ mỗi đợt B1 `1 · 2 · 4` giọt (`giotNh3`), lượng nhỏ mỗi đợt B2 `2 · 5 · 10` giọt (`giotHcl`), và dự đoán Sát hạch `3 · 6 · 9 · 12` giọt (`doanSh`).
- M5 (`bai_tu_dat`): Hằng vận hành và hiển thị trên bàn: sức chứa cốc thải 50 mL (`WASTE_ML = 50`), trần bảo vệ số giọt cộng dồn 32 giọt NH₃ ở B1 (`TRAN_GIOT_NH3 = 32`) và 40 giọt HCl đặc ở B2 (`TRAN_GIOT_HCL = 40`), thời lượng hoạt cảnh phản ứng 0,75 s (`THOI_GIAN_PHAN_UNG = 0.75`), thời gian giữ cận cảnh 1,6 s (`GIU_CAN_CANH = 1.6`), lưu tối đa 16 dòng kết quả mỗi bước (`SO_DONG_TOI_DA = 16`), mực hiển thị ống `mucOng` từ 0,36 ở 1 mL tăng 0,14 mỗi mL tới trần 0,85, hệ số lớp kết tủa `pptK` tối đa 0,75, và độ đục `op` trong dải 0,52–0,86.
- M6 (`stemlabs`): Lời nhắc an toàn trên bàn nêu rõ NH₃ và HCl đặc dễ bay hơi gây kích ứng mắt và đường thở (ngoài thực tế thao tác trong tủ hút), và dung dịch muối đồng độc với thuỷ sinh nên phải đổ vào cốc thải thay vì đổ xuống cống (cột `safety` của `catalog/hoa-hoc.csv` và `docs/research/hoa-hoc.md`).
