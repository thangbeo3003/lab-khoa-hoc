# Tài sản dùng chung cho mọi sa bàn

Từ 02/12/2026 (DEFINE_SA_BAN mục 14.6, 15.3): một ảnh trời cho mọi bài ngoài trời, gọi qua `src/kit/troi_ngoai.js`. Chuyển từ thư mục bài 12-38, nội dung tệp không đổi.

| Tệp | Nguồn | Giấy phép | Đã biến đổi |
|---|---|---|---|
| `troi_kloofendal.webp` (4096 × 2048) | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), Poly Haven | CC0 | Cân màu HDRI và nén ảnh toàn cảnh 360° dùng trên web |
| `co_mat_D.jpg` (512 × 512) | ảnh vân cỏ của 12-38 (`co_mat`, nguồn ở `h12_nhiet_luyen/NGUON.md`) | theo nguồn gốc | Trích nguyên từ `boi_canh_lo_cao.glb` sau bước chỉnh màu mức D (cỏ × 0,50, `tools/chinh_mau_glb.py`). Mặt cỏ dùng chung cho bài dựng bằng mã (`kit/troi_ngoai.js` `datMatCo`) |

## Thư viện chất liệu `chat_lieu/` (DEFINE_CHAT_LIEU mục 2c, 02–03/12)

Làm bằng `tools/lam_thu_vien_chat_lieu.py` từ GLB thân lò 12-38, không tải gì từ mạng. Chạy lại ra lại đúng hai tệp.

| Tệp | Vai | Làm từ | Đo |
|---|---|---|---|
| `thep_son_van.jpg` (1024 × 1024) | thép sơn, khung sơn, thép trần (tạm) | ảnh màu "Rusty Metal Sheet" (Poly Haven, CC0) của thân lò → độ sáng → kéo trung bình về 0,95, giữ một nửa độ tương phản | sáng TB 0,95, lệch chuẩn 0,039, bão hoà 0 |
| `thep_son_nham.png` (512 × 512) | như trên | kênh nhám (G) của ảnh ARM cùng bộ, chia trung bình × 0,95 | TB 0,95, lệch chuẩn 0,046 |
