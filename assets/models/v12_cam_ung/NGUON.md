# Nguồn sa bàn Thuỷ điện Hoà Bình PHY12-04 (bản 4, 24/12/2026)

Hình dựng bằng `tools/thuy_dien_chi_tiet.py --web` (thiết bị: `tools/thuy_dien_thiet_bi.py`, khung cảnh dùng chung `tools/xut_chi_tiet.py`), Blender 5.2.5; bối cảnh qua `tools/chinh_mau_glb.py --bai 12-46`, cả hai qua `tools/nen_glb.py`. Bản chưa nén ở SSD `blender_thuy_dien/web/`.

| Tệp | Dung lượng | Nội dung |
| --- | --- | --- |
| `thuy_dien.glb` | 2,91 MB · 76 nghìn tam giác (bản 4) | Đập đá đổ, 8 cửa nhận nước, 8 đường ống áp lực, đập tràn, cọc thuỷ chí, gian máy hai tầng 8 tổ (tổ 1 mở được mặt cắt), trạm biến áp, cột cao thế, trạm điều khiển, thành phố |
| `boi_canh_thuy_dien.glb` | 1,98 MB · 114 nghìn tam giác | Đất, hồ chứa, vai núi, sân, đường, ruộng, rào, cây |
| `moc_thuy_dien.json` | 5 KB | Hộp bao từng món, mốc, tuyến ống và dây, toạ độ 8 tổ máy, nhà thành phố (mét) |

| Thành phần | Nguồn | Ghi chú |
| --- | --- | --- |
| Trục và mâm rôto, stato có cuộn dây, vỏ tổ máy, cột điện cao thế (bản 2 bỏ `tua_bin` vì sai kiểu bánh công tác) | Gói asset của luồng video Vật lí (SSD `goi_lab/dv2`: `ro_to_nam_cham`, `sta_to`, `vo_to_may`, `cot_dien_cao_the`; cảnh gốc `MB_VL12_B16_cam_ung_dien_tu`) | Thu về mét trong Blender. **Chưa đối chiếu bảng giấy phép `05_MO_HINH_TAI_NGOAI/GIAY_PHEP.csv` của gói (không thấy tệp này trên SSD)**: phải soát trước khi commit lên kho công khai |
| Đập, khối bê tông gian máy, buồng xoắn, bánh công tác, ống hút, kênh xả, trạm biến áp, trạm điều khiển | Dựng bằng mã | |
| Cây, cỏ, đường, mái tôn, thép, bê tông | Như `assets/models/h12_nuoc_cung/NGUON.md` (Sketchfab CC BY 4.0: evolveduk, Nodeaxis Interactive, Marbles studio; Poly Haven CC0; thư viện `assets/models/chung/`) | Cùng lô đã tải 22/12, không tải thêm |

Cực từ, vành rôto, đèn báo, chấm nước, chấm điện, mặt số do web vẽ (`lessons/v12_cam_ung/thuy_dien.js`); màu là màu chỉ báo chức năng.

Bản 4: bỏ món `vo_to_may` của video (nắp máy phát dựng bằng mã cho cả 8 tổ); còn dùng 3 món video: `ro_to_nam_cham`, `sta_to`, `cot_dien_cao_the`. Giấy phép của gói video chưa soát. Web vẽ thêm: đèn từng tổ máy, cửa sổ thành phố, mặt hồ lên xuống theo mực hồ.
