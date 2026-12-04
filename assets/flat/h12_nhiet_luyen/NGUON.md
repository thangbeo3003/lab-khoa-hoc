# Nguồn ảnh 2D CHEM12-38 (LOGIC_FINAL_SA_BAN mục 3b, 04/12/2026)

| Tệp | Nguồn | Cách làm lại |
|---|---|---|
| `lo_dong.webp`, `lo_mo.webp` | Render chính diện (trực giao, nâng 14°), 3600 × 1920 gồm lề cảnh 800/360 px mỗi bên quanh khung chính 2000 × 1200 từ **chính cảnh 3D của bài**: thân lò + bối cảnh Blender (`assets/models/h12_nhiet_luyen/`) cộng các món dựng bằng mã (lò gió nóng, bồn H₂, cầu nạp liệu, bãi liệu, nhà đúc, toa). | 1. Mở `http://127.0.0.1:5183/xuat_canh_2d.html` (dựng cảnh bằng hàm của bài, xuất GLB về SSD `compare_look/canh_lo_cao_2d.jpg`). 2. Từ `app/`: `bash tools/chay_blender.sh tools/render_lo_cao_2d.py` |
| `moc_anh.json` | Xuất cùng lượt render: vùng chạm `Mon_*`, neo thẻ `Moc_The_*` (cùng `tagAt` của 3D), đường chấm khí gió nóng và H₂ (ghi từ chính chấm chạy của 3D), mép trong mặt cắt (biên dạng `LO.rAt`), mức gang, xỉ, mắt gió, mặt liệu và độ cao 3D của chúng (`muc3d`), cửa tháo, miệng toa. | như trên; chạy lại ra đúng từng byte |

Trời: ánh sáng từ HDR [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) (CC0); nền trời máy quay nhìn thấy là dải màu (ảnh trực giao chỉ nhìn một hướng). Đồi xa cắt sau món xa nhất 9 đơn vị. Bộ xuất GLB: `tools/vendor/GLTFExporter.js` (three.js 0.186.1, MIT). Bản gốc PNG + `.blend`: SSD `blender_lo_cao_2d/`.
