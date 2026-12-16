# CHEM10-02 · Liên kết ion, cộng hoá trị, tinh thể NaCl · bài mốc dạng mô hình hạt (bản dựng thử 11/12/2026)

Mọi số hiện trên màn phải có ở bảng dưới, kèm nhãn nguồn (`sach`, `stemlabs`, `khoa_hoc`, `bai_tu_dat`). Máy `__kiemHat()` (H5) đọc tệp này để soát.

| Số | Giá trị | Nguồn | Dùng ở đâu |
|---|---|---|---|
| Phạm vi bài | Hoá 10 KNTT, Chương 3, Bài 11 Liên kết ion, tr. 51–54 (liên quan Bài 12, 13) | `stemlabs` · catalog/hoa-hoc.csv dòng CHEM10-02, docs/research/hoa-hoc.md | meta.book |
| Câu hỏi chính | "Vì sao hạt muối Bạc Liêu không chảy dưới nắng?", đồng muối và cây nến phơi nắng 40 °C | `stemlabs` · docs/catalog/ung-dung-thuc-te-hoa-sinh.md, nhiệm vụ CHEM10-02 | Đặt vấn đề, chip "Nắng 40 °C" |
| Nhiệt độ nắng | 313 K (40 °C) | `stemlabs` · simPreset temperatureK=313 | chip cảnh mở bài |
| Độ âm điện Pauling | Na 0,93; Cl 3,16; C 2,55; H 2,20; O 3,44 | `stemlabs` · câu bậc thang (b) nhiệm vụ 10-02 | Tham số ba màn kéo cặp, dòng tính Δχ |
| Ngưỡng phân loại | Δχ < 0,4 không phân cực; 0,4 ≤ Δχ < 1,7 phân cực; Δχ ≥ 1,7 ion | `stemlabs` · thẻ 10-02 (docs/research) | kit/hat/du_lieu.js NGUONG, ghi chú Tham số |
| Δχ ba cặp | Na–Cl 2,23; C–H 0,35; O–H 1,24 | `stemlabs` · "Đáp số đã kiểm tra"; máy tính lại = abs(χA − χB) | chip Δχ, Bảng phân loại (ẩn tới khi chốt, L5) |
| Nhiệt độ nóng chảy | NaCl 801 °C; paraffin 46–68 °C; nước đá 0 °C | `stemlabs` · nhiệm vụ 10-02 | Giải thích, câu (a) Vận dụng, tổng kết |
| Số electron mỗi lớp | Na 2, 8, 1 (11 electron); Cl 2, 8, 7 (17 electron); C 2, 4; O 2, 6; H 1 | `khoa_hoc` · cấu hình electron (Hoá 10 Bài 3) | mô hình vỏ e, công thức Lewis |
| Bán kính ion | Na⁺ 102 pm, Cl⁻ 181 pm (Shannon, phối trí 6) | `khoa_hoc` · bảng chung free/ionmodel.js ION_PM | kiểu đặc khít của tinh thể (nút "Đặc khít"), ghi chú Tham số |
| Cỡ cầu kiểu cầu–que | Cl⁻ 0,30 d; Na⁺ 0,21 d (d = 283 pm), giữ thứ tự Na⁺ nhỏ hơn Cl⁻; không hiện số trên màn | `bai_tu_dat` · theo ảnh chủ duyệt 11/12 | kiểu cầu–que mặc định của tinh thể |
| Màu nguyên tố | Na⁺ #7b3fd6 tím đậm; Cl⁻ #1f9e3e xanh lá đậm; H trắng #eef0f3; O đỏ #d8262c; N lam #2f58d6; C xám than #3b4149 | `khoa_hoc` · quy ước màu CPK/Jmol, chỉnh đậm cho giống nhựa mô hình; Na⁺, Cl⁻ theo ảnh chủ duyệt 11/12 | kit/hat/mau_hat.js, cả 2D và 3D |
| Khoảng cách hai ion kề | 283 pm = 102 + 181 | `khoa_hoc` · suy từ bán kính Shannon | toạ độ mạng NaCl, thước cỡ |
| Thước cỡ | 0,1 nm; 0,2 nm; 0,5 nm; 1 nm; 2 nm (chọn theo mức phóng) | `khoa_hoc` · suy từ 283 pm | dải dữ liệu của tinh thể |
| Số ion sát mỗi Na⁺ trong NaCl | 6 | `khoa_hoc`; máy đếm lại từ toạ độ (H1) | câu chấm màn Tinh thể (ẩn tới khi chốt) |
| Ion ở đỉnh khối | 3 lân cận | `khoa_hoc` · máy đếm từ toạ độ | thứ tự nước kéo ion ra (Vận dụng) |
| Cạnh khối mặc định | 3 ion mỗi cạnh, 27 ion (mảnh mạng 3×3×3: góc khối là Cl⁻, tâm là Na⁺ có đủ 6 lân cận) | `bai_tu_dat` · chốt 11/12 (trước là 5 ion mỗi cạnh, 125 ion: chủ chê "kì dị") | màn Tinh thể, mở bài soi muối, Giải thích, Vận dụng |
| Bóc lớp | nhấc từng lớp (2 lớp trên, lớp đáy giữ), mỗi lớp 1,3 s; đổi cầu–que ↔ đặc khít 0,8 s | `bai_tu_dat` · LOGIC_FINAL mục 3a | màn Tinh thể |
| Đáp án lựa chọn số lân cận | 4, 6, 8 Cl⁻ | `bai_tu_dat` · phương án nhiễu | câu chấm màn Tinh thể |
| Thang nhiệt độ hai cụm | 100–400 K; bốn mức chọn 100, 200, 300, 400 K | `stemlabs` · thẻ 10-02 "nhiệt độ mô phỏng 100–400 K"; bốn mức `bai_tu_dat` | màn Nước và methane |
| Mốc tách của hai cụm | CH₄ ≈ 112 K (sôi −161,5 °C); H₂O 373 K (sôi 100 °C) | `khoa_hoc` · **chờ đối chiếu SGK Hoá 10 Bài 13 tr. 64** (mở đầu: nhiệt độ sôi H₂O so với CH₄) | mo_hinh.js trangThaiCum, không hiện số trên màn |
| Góc liên kết | H–O–H 104,5°; H–C–H 109,5° (tứ diện 109,47°) | `khoa_hoc` · VSEPR; thẻ STEMLabs ghi "chỉ để minh hoạ 3D, mở rộng ngoài SGK" | dựng H₂O, CH₄, mạch paraffin; máy đo lại (H1) |
| Độ dài vẽ phân tử | O–H 0,96; C–H 1,09; C–C 1,54 đơn vị cảnh | `bai_tu_dat` · sơ đồ minh hoạ, không hiện trên màn | du_lieu_hat.js DAI_VE |
| Cụm phân tử | 6 H₂O xếp vòng, O–O 2,76 đơn vị; 6 CH₄ cách đều | `bai_tu_dat` · sơ đồ minh hoạ | màn Nước và methane |
| Mạch paraffin | rút gọn 6 C (paraffin thật khoảng 20–40 C) | `bai_tu_dat` · sơ đồ minh hoạ | mở bài (soi nến), Giải thích |
| Vỏ electron | bán kính vẽ các lớp, khoảng cách kéo cặp | `bai_tu_dat` · sơ đồ minh hoạ, không theo tỉ lệ (thước ghi "sơ đồ minh hoạ, không theo tỉ lệ") | ba màn kéo cặp |
| Đồ thị thế năng | dạng Morse, chỉ hình dáng; **độ dài liên kết ở đáy chưa có nguồn**, không ghi số pm | `bai_tu_dat` · chờ số của sách Hoá 10 KNTT Bài 12 (LOGIC_FINAL mục 9) | tab Đồ thị, ghi chú "Sơ đồ minh hoạ, chờ số của sách" |
| Lượt thả nước | 3 lượt, mỗi lượt 2 ion rời mạng: 1 Cl⁻ ở đỉnh khối (3 lân cận) và 1 Na⁺ kề nó (tối đa 6 ion) | `bai_tu_dat`; số lân cận máy đếm từ toạ độ | Vận dụng |
| Số đếm trên màn | 0, 1, 2, 3, 4, 5, 6, 7, 8 (số ion đã đếm, số lượt đã thả, số đánh trên ion) | `bai_tu_dat` · số đếm thao tác, không phải số liệu | Tham số, nhãn số trên ion |
| Năm khoảnh khắc vật thao tác | K1 phóng to hạt muối (hạt muối → bậc lập phương → mạng ion); K2 đèn sưởi (nến chảy 46–68 °C, muối giữ khối tới 801 °C); K3 búa (lớp ion trượt nửa ô, ion cùng dấu đẩy nhau, muối vỡ dọc mặt; nến bẹp); K4 pin + bóng đèn (ion trong muối rắn dao động quanh nút mạng, đèn tắt; nước muối đèn sáng, Na⁺ về cực âm, Cl⁻ về cực dương); K5 cốc nước (O δ⁻ quay về Na⁺, H δ⁺ quay về Cl⁻, ion góc khối ra trước) | K2: `stemlabs` (số), `khoa_hoc` (hình hạt). K1, K5: `khoa_hoc`. K3, K4: `khoa_hoc` · **chờ đối chiếu sách Hoá 10 KNTT** (tính giòn của tinh thể ion; dung dịch dẫn điện) | giao_an.js KHOANH, khoanh_khac.js |
| Mức nhiệt đèn sưởi K2 | 40 °C (nắng), 46 °C, 68 °C (paraffin tách, chảy), 801 °C (NaCl nóng chảy); không có mức nào ngoài facts | `stemlabs` (như dòng nhiệt độ nóng chảy) | nút nhiệt độ K2, chip trên sân khấu |
| Khối NaCl 3 × 3 × 3 | 14 Cl⁻ và 13 Na⁺ trong 27 vị trí minh họa. Tỉ lệ Na⁺ : Cl⁻ trong tinh thể là 1 : 1 khi tính phần đóng góp của các ion ở biên. | `khoa_hoc` | Đếm trực tiếp từ MANG.hat. Số lân cận được tính riêng từ tọa độ. |
| Thước zoom K1 | 1 mm (hạt muối), 1 µm (bậc lập phương), rồi thước nm của mạng | `khoa_hoc` · bậc độ lớn; cỡ vẽ `bai_tu_dat` (sơ đồ) | thước góc phải dưới trong lúc phóng to lúp |
| Thước cột vật thật | 1 cm (1 mm với giọt nước): cỡ vẽ ước theo ảnh kho, không hiện số khác | `bai_tu_dat` · cột vật thật ② | dưới mỗi vật trong cột |
| Trượt nửa ô (K3) | lớp trên trượt một khoảng hai ion kề (283 pm), bằng nửa cạnh ô mạng NaCl | `khoa_hoc`; máy đếm cặp cùng dấu đối diện từ toạ độ | Giải thích, búa |
| Cận cảnh K5 | 3 H₂O minh hoạ quanh một ion được chọn, góc H–O–H 104,5° như bảng trên | `bai_tu_dat` · trích một phần mạng và vỏ nước, không biểu diễn số phối trí của ion trong dung dịch |
| Chuyển động trong phần Tiến hành | Na–Cl 5,8 s. C–H và O–H 14 s mỗi lượt. Cả ba có 3,7 s xét cặp. Sau đó mở rộng mô hình, xếp khối 1,6 s, cắt 1,25 s, xem lại mạng 6,4 s, tăng nhiệt 7,2 s, đổi mức riêng 2,1 s | `bai_tu_dat` · chuyen_dong.js, nhiệt độ tức thời nội suy giữa các mức 100–400 K |
| Thời gian quan sát | K1 4,2 s, K2 1,35 s mỗi khoảng, K3 3,2 s hoặc 2,4 s, K4 5 s, K5 1,6 s và 4,4 s, tốc độ chậm 0,35 lần | `bai_tu_dat` · thời gian phát minh hoạ, không phải thời gian của hiện tượng |
| Cách diêm dân giữ muối | che phủ, thu hoạch sớm | `stemlabs` · câu bậc thang (c) | câu (c) Vận dụng |

## Việc học sinh làm trên mô hình

| Màn | Việc ở cả hai mode | Bằng chứng, chỗ đọc |
|---|---|---|
| Muối và nến dưới nắng | Phóng to hạt muối, rồi tới sáp nến | mạng ion Na⁺ Cl⁻; mạch paraffin |
| Na–Cl, C–H, O–H | Đoán loại liên kết → kéo nguyên tử lại gần (kéo trên sân khấu, thanh Khoảng cách, hoặc nút) → Kiểm tra dự đoán | electron chuyển hẳn (Na⁺, Cl⁻) / góp chung gần giữa / lệch về O với mũi tên lưỡng cực; Δχ hiện ở dải dữ liệu sau khi kiểm |
| Tinh thể NaCl | Xếp khối 3 ion mỗi cạnh → nhấc từng lớp hoặc cắt đôi (đổi cầu–que ↔ đặc khít tuỳ ý) → chạm từng ion sát Na⁺ tâm → chọn số | ion đã đếm sáng lên và đánh số trên mạng; máy đếm lại từ toạ độ |
| Nước và methane | Chọn nhiệt độ | cụm CH₄ tách, cụm H₂O còn nét đứt liên kết hydrogen |
| Mưa trái mùa | Kéo tinh thể vào cốc nước, trả lời (a), (b), (c) | ion ở đỉnh khối rời mạng kèm phân tử nước |

## Từ cặp liên kết đến toàn cấu trúc

- C–H và O–H là trích đoạn. Trong mô hình CH₄ bổ sung 3 H. Trong mô hình H₂O bổ sung 1 H. Dùng số e lớp ngoài từ LOP_E và số liên kết đơn của cấu trúc để suy số cặp riêng của nguyên tử trung tâm. CH₄ có 4 cặp chung, H₂O có 2 cặp chung và 2 cặp riêng trên O. Mỗi phân tử có 8 e hoá trị. Các chấm là ký hiệu đếm, màu cam chỉ nguồn đóng góp trong sơ đồ.
- Mốc 3,7 s mở rộng khung, 5,7 s bắt đầu ghép tiếp, 9,7 s thu chấm, 10,6–14 s đọc hình học. Đây là thời gian dạy học tự đặt. Que và chấm cùng vị trí chỉ một liên kết. Hình Lewis biểu diễn liên kết và cặp riêng. Góc 3D và độ phân cực của cả phân tử thuộc phần mở rộng. Đối chiếu [OpenStax Chemistry 2e, mục 7.6](https://chem.libretexts.org/Bookshelves/General_Chemistry/Chemistry_2e_%28OpenStax%29/07%3A_Chemical_Bonding_and_Molecular_Geometry/7.07%3A_Molecular_Structure_and_Polarity).
- Trong mạng NaCl, màu cam giữ dấu cặp đang xét. Mảnh cắt 27 vị trí có 13 Na⁺ và 14 Cl⁻. Tỉ lệ 1 ∶ 1 mô tả công thức toàn tinh thể. Sáu ion trái dấu gần nhất được đếm quanh tâm trong lòng mạng.
- Mốc nhiệt của hai cụm chỉ giúp so sánh xu hướng tách phân tử ở áp suất thường. Không suy pha của nước trong toàn dải 100–400 K từ hình cụm này.
