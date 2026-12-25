#!/bin/bash
# Động cơ xe máy, chạy từ app/: dựng bằng Blender và kiểm va chạm 72 góc (hai tiến trình cùng lúc), rồi nén GLB vào app.
#   bash tools/kham_pha_dong_goi.sh [--khong-ao]     (--khong-ao: bỏ nướng bóng hốc, dùng lúc sửa hình)
# Nén: ảnh WebP + pháp tuyến int8 (nen_glb.py), rồi lượng tử hoá vị trí và UV (kham_pha_nen.py). Tệp thô ở SSD.
set -euo pipefail
S=/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_kham_pha/dong_co_xe_may
D=assets/models/kham_pha/dong_co_xe_may/dong_co_xe_may.glb
LOC='KQ|KIEM|CANH BAO|Error|Traceback'
bash tools/chay_blender.sh tools/dung_dong_co_xe_may.py --chi-kiem 2>&1 | grep -E "$LOC" | sed 's/^/[kiểm] /' &
bash tools/chay_blender.sh tools/dung_dong_co_xe_may.py "$@" 2>&1 | grep -E "$LOC" | sed 's/^/[dựng] /'
/usr/bin/python3 tools/nen_glb.py "$S/tho.glb" "$S/nen1.glb"
/usr/bin/python3 tools/kham_pha_nen.py "$S/nen1.glb" "$D"
wait
