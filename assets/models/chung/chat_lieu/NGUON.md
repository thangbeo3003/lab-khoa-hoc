# Thư viện chất liệu chung cho sa bàn (DEFINE_CHAT_LIEU mục 2c)

Một vai một bộ ảnh vân cho mọi sa bàn, dựng bằng mã (`src/kit/chat_lieu.js`, `vatLieu({ banDo: true })`) hay bằng Blender (`tools/ammonia_kit.py`, `BO_VAI`). Mọi ảnh do `tools/lam_thu_vien_chat_lieu.py` làm (chạy từ `app/`); số đo ghi ở `thu_vien.json`. Ảnh màu là **vân xám trung tính** (luật 3): chỉ giữ độ sáng, bão hoà 0, nên tô theo màu của vai mà không đổi màu.

| Bộ | Tệp | Vai | Lấy từ | Tác giả | Giấy phép | Cỡ thật một ô ảnh |
|---|---|---|---|---|---|---|
| `thep_son` | `thep_son_van.jpg`, `thep_son_nham.png` | Thép sơn (son, son2, sonToi, toi, xanh, luc) | [Rusty Metal Sheet](https://polyhaven.com/a/rusty_metal_sheet), lấy từ GLB thân lò 12-38 | Poly Haven | CC0 | bài Blender: 4 m; khối mã: 3 × 3 một mặt |
| `be_tong` | `be_tong_van.jpg`, `be_tong_nham.jpg`, `be_tong_phap.jpg` | Bê tông: bệ, sân, móng, nền nhà máy, mép sân, bó vỉa | [Concrete Floor Worn 001](https://polyhaven.com/a/concrete_floor_worn_001) | Dimitrios Savva (chụp), Rico Cilliers (xử lý) | CC0 | 3 × 3 m |
| `gach_chiu_lua` | `gach_chiu_lua_van.jpg`, `_nham.jpg`, `_phap.jpg` | Gạch chịu lửa: ống khói gạch, lót lò | [Factory Brick](https://polyhaven.com/a/factory_brick) | Rob Tuytel | CC0 | 1,5 × 1,5 m |
| `thep_tran` | `thep_tran_van.jpg`, `_nham.jpg`, `_phap.jpg` | Thép trần: ống nhánh, mặt bích, trục, bu lông, giá đỡ, rào và cột đèn không sơn | [Green Metal Rust](https://polyhaven.com/a/green_metal_rust) (chuyển xám) | Rob Tuytel | CC0 | 1 × 1 m |
| `nhom_duc` | `nhom_duc_van.jpg`, `_nham.jpg`, `_phap.jpg` | Nhôm đúc cát: vỏ máy, thân xi-lanh, nắp máy (Lab khám phá 3D) | Sinh bằng công thức, `tools/kham_pha_chat_lieu.py` | Lab | Của Lab | 0,04 × 0,04 m |
| `kim_loai_tien` | `kim_loai_tien_van.jpg`, `_nham.jpg`, `_phap.jpg` | Kim loại tiện, mài: pít-tông, trục, đĩa xích, xu-páp (Lab khám phá 3D) | Sinh bằng công thức, `tools/kham_pha_chat_lieu.py` | Lab | Của Lab | 0,03 × 0,03 m, vết dao chạy theo u |
| `bo_ma_sat` | `bo_ma_sat_van.jpg`, `_nham.jpg`, `_phap.jpg` | Bố ma sát, cao su: đĩa li hợp, lốp (Lab khám phá 3D) | Sinh bằng công thức, `tools/kham_pha_chat_lieu.py --bo-ma-sat` | Lab | Của Lab | 0,03 × 0,03 m |

`nhom_duc`, `kim_loai_tien` thêm 25/12/2026, `bo_ma_sat` thêm 26/12/2026; cỡ 512 px, không dùng ảnh nào. `lam_thu_vien_chat_lieu.py` ghi lại cả `thu_vien.json`; chạy lại nó thì chạy tiếp `kham_pha_chat_lieu.py` rồi `kham_pha_chat_lieu.py --bo-ma-sat` để ba khoá này không mất.

Ba bộ CC0 tải bản 2K JPG ngày 03/12/2026 (chủ: "Tải đi"); ảnh gốc ở SSD `DINO_render/lab_khoa_hoc/goc_chat_lieu_polyhaven/` (có `NGUON.md`). Không tải thêm gì. Poly Haven không có bộ thép trần sạch; các bộ "rusty metal" gỉ quá nặng cho ống nhà máy, nên chọn `green_metal_rust` (vân xước nhẹ, ít gỉ) rồi bỏ màu xanh.

**Cách chuyển (bộ CC0):**
- Ảnh màu `_van.jpg`: thu 2048 → 1024 px; lấy độ sáng Rec. 709 (bỏ hẳn màu, nên vân xanh của tấm thép thành xám); kéo trung bình về 0,90 và giữ một phần độ tương phản (bê tông 0,6, gạch 0,9, thép trần 0,6). JPEG một kênh, chất lượng 88.
- Ảnh nhám `_nham.jpg`: 512 px, chia trung bình về 0,90; đặt theo kiểu ảnh glTF (R = 1, G = nhám, B = 1) để bộ xuất Blender dùng thẳng tệp này làm `metallicRoughnessTexture`. Hệ số nhám của vai = nhám vai / 0,90 (≤ 1); hệ số kim loại = của vai. JPEG 4:4:4 (không trộn kênh), chất lượng 90.
- Ảnh pháp tuyến `_phap.jpg`: kiểu OpenGL (+Y), đúng quy ước glTF; thu 1024 px, chuẩn hoá lại độ dài vectơ. Độ mạnh: bê tông, gạch 1,0; thép trần 0,5.
- **Bù sáng:** màu của vai nhân 1 / (sáng tuyến tính trung bình của ảnh màu) (bê tông 1,269; gạch 1,321; thép trần 1,270; không vượt 1), để màu trung bình của bề mặt đúng màu vai, không tối hơn bản màu phẳng (chủ 03/12: "màu sắc đừng tối"). Bộ thép sơn giữ như bản đã duyệt 02/12 (không bù).
- Cỡ 1024 (không 2048): ở sa bàn một ô ảnh 1–3 m chỉ chiếm vài chục điểm ảnh, 2048 không thấy khác mà gấp bốn dung lượng; GLB của bài phải giữ ≤ 6 MB.

**Số đo (03/12):**

| Ảnh màu | Sáng TB (sRGB) | Bão hoà TB | Sáng tuyến tính TB | Lệch chuẩn | Dung lượng bộ (màu · nhám · pháp) |
|---|---|---|---|---|---|
| `thep_son_van.jpg` | 0,949 | 0,000 | — | — | 207 kB · 119 kB (PNG) · — |
| `be_tong_van.jpg` | 0,900 | 0,000 | 0,788 | 0,024 | 181 · 85 · 102 kB |
| `gach_chiu_lua_van.jpg` | 0,871 | 0,000 | 0,757 | 0,135 | 406 · 147 · 338 kB |
| `thep_tran_van.jpg` | 0,899 | 0,000 | 0,788 | 0,031 | 139 · 34 · 33 kB |

Gạch 0,871 thấp hơn 0,90 một chút vì mạch vữa sáng chạm trần 1,0 khi giữ 0,9 độ tương phản (mạch vữa phải đọc được).

**Bài đang dùng:** 11-04 Ammonia (thép sơn, bê tông, thép trần), 11-16 Mưa acid (thép sơn, bê tông, thép trần, gạch chịu lửa). 12-38 có bộ thép sơn gốc trong GLB thân lò; gạch, thép xước, bê tông của 12-38 chưa gán thư viện (xem đề xuất ở báo cáo 03/12).
