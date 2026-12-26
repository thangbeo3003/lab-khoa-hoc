# Nguồn: hộp số và bộ vi sai ô tô (Lab khám phá 3D)

## Hình
| Tệp | Nguồn | Giấy phép |
|---|---|---|
| `hop_so_vi_sai.glb` | Lab tự dựng bằng mã: `tools/dung_hop_so_vi_sai.py` (Blender), `tools/kham_pha_banh_rang.py`, `tools/kham_pha_khoi.py`. Không dùng mẫu tải về, không dùng AI tạo hình | Của Lab |
| `vat.json` | Lab soạn | Của Lab |

Đây là hộp số mẫu, không phải bản sao của hãng hay đời xe nào. Trục các đăng, cầu sau và bánh xe vẽ ngắn, nhỏ lại cho vừa khung.

## Vân bề mặt (nhúng trong GLB)
| Bộ | Dùng cho | Nguồn | Giấy phép |
|---|---|---|---|
| `nhom_duc` | vỏ hộp số, vỏ bao li hợp, nắp; vỏ cầu (tô màu thép sơn tối) | Lab sinh bằng công thức, `tools/kham_pha_chat_lieu.py` | Của Lab |
| `kim_loai_tien` | bánh răng, trục, ống trượt, vành đồng tốc, bánh đà, càng gạt | Lab sinh bằng công thức, `tools/kham_pha_chat_lieu.py` | Của Lab |
| `bo_ma_sat` | mặt đĩa ma sát, lốp | Lab sinh bằng công thức, `tools/kham_pha_chat_lieu.py --bo-ma-sat` | Của Lab |
| Bóng hốc (AO) | các mảnh | nướng từ chính mẫu này | Của Lab |

## Số răng và tỉ số truyền
Tỉ số tính từ số răng của mô hình, không ghi số rời. Cặp vào: 20 răng (trục sơ cấp) kéo 30 răng (trục trung gian).

| Tay số | Răng trên trục trung gian → trên trục thứ cấp | Tỉ số | Nguồn |
|---|---|---|---|
| Số 1 | 15 → 35 | 3,50 | `stemlabs` TECH11-10 |
| Số 2 | 21 → 29 | 2,07 | `bai_tu_dat` |
| Số 3 | 26 → 24 | 1,38 | `bai_tu_dat` |
| Số 4 | nối thẳng hai trục | 1,00 | `khoa_hoc` |
| Số 5 | 30 → 16 | 0,80 | `stemlabs` TECH11-10 |
| Số lùi | 14 → 17 (trung gian) → 30 | 3,21, đổi chiều | `bai_tu_dat` |
| Truyền lực chính | 11 → 41 | 3,73 | `bai_tu_dat` |
| Bộ vi sai | vệ tinh 10, bán trục 16 | | `bai_tu_dat` |

## Số đo khác
| Số | Giá trị | Nguồn |
|---|---|---|
| Mô-men đưa vào | 150 N·m | `stemlabs` TECH11-10 |
| Số răng, mô-đun 2,7, hai trục cách nhau 67,5 mm, kích thước chi tiết | theo mẫu | `bai_tu_dat` |
| Vòng tua | 800 đến 3.000 vòng/phút | `bai_tu_dat` |
| Vết bánh xe, bán kính bánh, bán kính cua nhỏ nhất | 1,5 m; 0,3 m; 4 m | `bai_tu_dat` |
| Tỉ số truyền, mô-men ra (bỏ qua ma sát), tổng tốc độ hai bánh bằng hai lần tốc độ vỏ vi sai | công thức | `khoa_hoc` |

Cả Blender và web cùng đọc số từ `vat.json` (`thong_so`). Đổi số răng hay kích thước thì dựng lại: `bash tools/chay_blender.sh tools/dung_hop_so_vi_sai.py`.
