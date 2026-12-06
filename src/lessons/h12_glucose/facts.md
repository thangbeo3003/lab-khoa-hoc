# Dữ kiện bài CHEM12-12 · Glucose: Cu(OH)₂ và thuốc thử Tollens

Trạng thái: lập theo bảng thiết kế `thiet_ke_bai/CHEM12-12.md` (đợt 01). **Bản dựng thử, chưa có giáo viên duyệt, chưa đối chiếu sách in.**

## 1. Dữ kiện hoá học, hiện tượng và an toàn

- **F1** (`stemlabs`): Ba đường glucose (`C₆H₁₂O₆`), fructose (`C₆H₁₂O₆`) và saccharose (`C₁₂H₂₂O₁₁`) ở nhiệt độ thường đều hoà tan kết tủa `Cu(OH)₂` thành dung dịch xanh lam trong suốt; khi ngâm nóng với thuốc thử Tollens thì glucose và fructose tạo lớp bạc sáng bám trên thành ống nghiệm, còn saccharose không tạo bạc (kịch bản bước 1, 2).
- **F2** (`stemlabs`): Phân tử fructose không có sẵn nhóm `–CHO`, nhưng trong môi trường base của thuốc thử Tollens fructose chuyển hoá thành glucose nên cũng tham gia phản ứng tráng bạc (đáp án giải thích câu a).
- **F3** (`khoa_hoc`): Phương trình phản ứng và khối lượng mol: `CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄`; `2C₆H₁₂O₆ + Cu(OH)₂ → (C₆H₁₁O₆)₂Cu + 2H₂O` (saccharose phản ứng tương tự theo tỉ lệ mol đường : `Cu(OH)₂` bằng `2 : 1`); khi đun nóng trong kiềm, glucose và fructose khử `Cu(II)` tạo kết tủa đỏ gạch `Cu₂O`, còn saccharose không khử; phản ứng tráng bạc của glucose: `CH₂OH[CHOH]₄CHO + 2[Ag(NH₃)₂]OH → CH₂OH[CHOH]₄COONH₄ + 2Ag↓ + 3NH₃ + H₂O`; khối lượng mol `M(C₆H₁₂O₆) = 180 g/mol`, `M(C₁₂H₂₂O₁₁) = 342 g/mol`.
- **F4** (`stemlabs`): An toàn phòng thí nghiệm: `NaOH` ăn da nên cần đeo găng và kính bảo hộ, muối đồng sau thí nghiệm đổ vào cốc thải; thuốc thử Tollens chỉ pha ngay khi dùng, không cất giữ lâu; `AgNO₃` dính da làm đen da.

## 2. Từng con số trong `model.js` và nguồn

- **S1** (`bai_tu_dat`): `DROP_ML = 0,05 mL` — thể tích quy ước của một giọt dung dịch từ ống hút nhỏ giọt.
- **S2** (`bai_tu_dat`): `LUONG.cuso4Ml = 1 mL` — thể tích dung dịch `CuSO₄` có sẵn trong mỗi ống nghiệm ở bàn `cuoh`.
- **S3** (`bai_tu_dat`): `LUONG.cuso4M = 0,1 M` — nồng độ dung dịch `CuSO₄` ở bàn `cuoh` (`1 mL` chứa `0,1 mmol` `Cu²⁺`).
- **S4** (`bai_tu_dat`): `LUONG.naohM = 1 M` — nồng độ dung dịch `NaOH` ở bàn `cuoh`.
- **S5** (`bai_tu_dat`): `LUONG.naohGiot = 10 giọt` — lượng `NaOH` `1 M` nhỏ vào mỗi ống ở bàn `cuoh` (`0,5 mL`, tức `0,5 mmol` `OH⁻`, dư so với `0,2 mmol` cần để kết tủa hết `0,1 mmol` `Cu²⁺`).
- **S6** (`bai_tu_dat`): `LUONG.duongPhanTram = 10 %` — nồng độ phần trăm của cả ba dung dịch đường glucose, fructose và saccharose.
- **S7** (`bai_tu_dat`): `LUONG.duongGiot = 20 giọt` — lượng dung dịch đường `10 %` thêm vào mỗi ống ở cả hai bàn (`1,0 mL` chứa `100 mg` đường, tương ứng `0,56 mmol` glucose hoặc fructose và `0,29 mmol` saccharose, đều lớn hơn `0,2 mmol` cần để hoà tan hết `0,1 mmol` `Cu(OH)₂`).
- **S8** (`bai_tu_dat`): `LUONG.tollensMl = 2 mL` — thể tích thuốc thử Tollens mới pha cho vào mỗi ống nghiệm bằng ống hút ở bàn `tollens`.
- **S9** (`bai_tu_dat`): `LUONG.tollensHutMl = 1 mL` — thể tích mỗi lần đong bằng ống hút từ lọ thuốc thử Tollens (`2 lần × 1 mL = 2 mL`).
- **S10** (`bai_tu_dat`): `LUONG.nhietCoc = 60 °C` — nhiệt độ nước trong cốc nước nóng dùng để ngâm ống nghiệm ở bàn `tollens`.
- **S11** (`bai_tu_dat`): `LUONG.ongMlMax = 15 mL` — dung tích ở mức đầy hình của ống nghiệm chuẩn trên bàn.
- **S12** (`bai_tu_dat`): `LUONG.cocThaiMl = 120 mL` — sức chứa cốc thải trên mỗi bàn để chứa dung dịch đổ bỏ qua các lượt làm lại.
- **S13** (`bai_tu_dat`): `LUONG.mucNuocCoc = 0,55` — tỉ lệ mực nước nóng đặt sẵn trong cốc thuỷ tinh `bath` ở bàn `tollens`.
- **S14** (`bai_tu_dat`): `THOI_GIAN.taoKetTua = 1,5 s` — thời gian minh hoạ quá trình tạo kết tủa `Cu(OH)₂`.
- **S15** (`bai_tu_dat`): `THOI_GIAN.lac = 1,5 s` — thời gian lắc ống nghiệm cho kết tủa `Cu(OH)₂` tan dần thành dung dịch xanh lam.
- **S16** (`bai_tu_dat`): `THOI_GIAN.chotTan = 0,2 s` — nhịp ngắn chốt kết quả và lời báo sau khi ống vừa lắc về lại giá.
- **S17** (`bai_tu_dat`): `THOI_GIAN.dun = 4 s` — thời gian hoạt cảnh đun nóng ống nghiệm trên đèn cồn ở bàn `cuoh`.
- **S18** (`bai_tu_dat`): `THOI_GIAN.trangBac = 6 s` — thời gian hoạt cảnh ngâm nóng tráng bạc trong cốc nước nóng ở bàn `tollens`.
- **S19** (`bai_tu_dat`): `MAU.cuso4Nhat = '#7cc2eb'` — mã màu minh hoạ dung dịch `CuSO₄` loãng đầu quá trình nhỏ `NaOH`.
- **S20** (`bai_tu_dat`): `MAU.giotTrong = '#e8f1f6'` — mã màu minh hoạ giọt dung dịch không màu (`NaOH`, thuốc thử Tollens và dung dịch đường).
- **S21** (`bai_tu_dat`): `MAU.cuoh2 = '#5aa9d6'` — mã màu minh hoạ kết tủa xanh lam dạng keo `Cu(OH)₂`.
- **S22** (`bai_tu_dat`): `MAU.phuc = '#2f6fd0'` — mã màu minh hoạ dung dịch phức đồng xanh lam đậm trong suốt.
- **S23** (`bai_tu_dat`): `MAU.cu2o = '#b5452b'` — mã màu minh hoạ kết tủa đỏ gạch `Cu₂O` khi đun nóng.
- **S24** (`bai_tu_dat`): `MAU.bac = '#c9cdd2'` — mã màu minh hoạ lớp bạc sáng phủ trên thành ống nghiệm.
- **S25** (`bai_tu_dat`): `SEED_MAX = 1000000` và bộ hằng trộn bit `32-bit` (`1831565813`, `15`, `7`, `61`, `14`, `11`) trong `seedPhien()` và `xao(seed)` — sinh mã xáo đề đầu phiên theo phiên và xáo hoán vị hai lọ mất nhãn không xen kẽ đều khi bấm Làm lại.
- **S26** (`khoa_hoc`): `DUONG.glucose.M = 180`, `DUONG.fructose.M = 180`, `DUONG.saccharose.M = 342` (`g/mol`) và hệ số quy đổi `10` (`1 mL × 1 % ≈ 10 mg` chất tan khi khối lượng riêng dung dịch loãng xấp xỉ `1 g/mL`) trong `luongChatCuOH2(duong)` — tính số milimol đường thực tế trong mỗi ống.
