#!/bin/bash
# Nướng vân mô rồi render ảnh 2D từ chính vân đó. bash tools/than_nuong.sh [vat …]   (không nêu vật = cả bốn). Đóng gói sang app: tools/than_dong_goi.py
# Từng Blender một, không chạy hai cái cùng lúc.
cd "$(dirname "$0")/.." || exit 1
ds="$*"; [ -n "$ds" ] || ds="he_tiet_nieu than_cat nephron gan_tuy"
for v in $ds; do
  bash tools/chay_blender.sh tools/vat_mau_chat_lieu.py --bai=than_chung "$v" 2>&1 | grep -E '^KQ|Error|line '
done
bash tools/chay_blender.sh tools/than_anh.py $ds 2>&1 | grep -E '^KQ|Error|line '
