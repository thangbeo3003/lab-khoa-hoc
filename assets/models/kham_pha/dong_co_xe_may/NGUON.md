# Nguồn: động cơ xe máy 4 kỳ (Lab khám phá 3D)

## Hình
| Tệp | Nguồn | Giấy phép |
|---|---|---|
| `dong_co_xe_may.glb` | Lab tự dựng bằng mã: `tools/dung_dong_co_xe_may.py` (Blender) và `tools/kham_pha_khoi.py`. Không dùng mẫu tải về, không dùng AI tạo hình | Của Lab |
| `vat.json` | Lab soạn | Của Lab |

Đây là động cơ mẫu điển hình, không phải bản sao của hãng hay đời xe nào.

## Vân bề mặt (nhúng trong GLB)
| Bộ | Dùng cho | Nguồn | Giấy phép |
|---|---|---|---|
| `nhom_duc` | vỏ máy, xi-lanh, nắp máy, cổ hút | Lab sinh bằng công thức, `tools/kham_pha_chat_lieu.py` | Của Lab |
| `kim_loai_tien` | pít-tông, trục, đĩa xích, xu-páp, ống xả | Lab sinh bằng công thức, `tools/kham_pha_chat_lieu.py` | Của Lab |
| `thep_son` | nắp che cò mổ | [Rusty Metal Sheet](https://polyhaven.com/a/rusty_metal_sheet), Poly Haven | CC0 |
| Bóng hốc (AO) | mọi mảnh trừ xích | nướng từ chính mẫu này | Của Lab |

## Số đo
| Số | Giá trị | Nguồn |
|---|---|---|
| Đường kính × hành trình | 50,0 × 55,6 mm (109,2 cm³) | `bai_tu_dat` |
| Tay quay của trục khuỷu | 27,8 mm (nửa hành trình) | `khoa_hoc` |
| Hình má khuỷu, đối trọng, then, ren | dáng điển hình, không theo bản vẽ của hãng | `bai_tu_dat` |
| Thanh truyền, tỉ số nén | 100 mm; 9,0 | `bai_tu_dat` |
| Xu-páp hút | mở 5° trước điểm chết trên, đóng 30° sau điểm chết dưới, nâng 6 mm | `bai_tu_dat` |
| Xu-páp xả | mở 30° trước điểm chết dưới, đóng 5° sau điểm chết trên, nâng 6 mm | `bai_tu_dat` |
| Đánh lửa, tốc độ quay | 15° trước điểm chết trên; 1.400 vòng/phút | `bai_tu_dat` |
| Áp suất nạp, tỉ số tăng áp khi cháy | 1,0 bar; 2,4 | `bai_tu_dat` |
| Vị trí pít-tông, trục cam quay bằng nửa trục khuỷu | công thức tay quay con trượt | `khoa_hoc` |
| Đường áp suất theo thể tích | chu trình Otto lí tưởng, số mũ 1,4 | `khoa_hoc` |

Cả Blender và web cùng đọc số từ `vat.json` (`thong_so`). Đổi số thì dựng lại: `bash tools/kham_pha_dong_goi.sh`.
