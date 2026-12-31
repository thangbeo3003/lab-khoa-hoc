#!/bin/bash
# Dựng khối thô + bảng ảnh, render ảnh 2D, đóng gói sang app cho cả bốn vật bài 11-26. bash tools/than_tron_goi.sh
cd "$(dirname "$0")/.." || exit 1
bash tools/than_dung.sh he gan_tuy nephron cat
bash tools/chay_blender.sh tools/than_anh.py nephron than_cat he_tiet_nieu gan_tuy 2>&1 | grep -E '^KQ|Error|line '
/usr/bin/python3 -W ignore tools/than_dong_goi.py
