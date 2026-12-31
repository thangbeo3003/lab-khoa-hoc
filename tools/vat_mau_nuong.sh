#!/bin/bash
# BỘ MÁY VẬT MẪU · nướng vân mô rồi render ảnh 2D từ chính vân đó. bash tools/vat_mau_nuong.sh <mô-đun khai> <vật> …   Đóng gói sang app: tools/vat_mau_dong_goi.py
# Từng Blender một, không chạy hai cái cùng lúc.
cd "$(dirname "$0")/.." || exit 1
bai="$1"; shift
for v in "$@"; do
  bash tools/chay_blender.sh tools/vat_mau_chat_lieu.py --bai="$bai" "$v" 2>&1 | grep -E '^KQ|Error|line '
  bash tools/chay_blender.sh tools/vat_mau_anh.py --bai="$bai" "$v" 2>&1 | grep -E '^KQ|Error|line '
done
