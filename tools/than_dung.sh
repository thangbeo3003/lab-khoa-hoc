#!/bin/bash
# Dựng khối thô các vật bài 11-26 rồi làm bảng ảnh có nhãn. Lần lượt từng Blender, không chạy hai cái cùng lúc.
# bash tools/than_dung.sh he gan_tuy nephron cat
cd "$(dirname "$0")/.." || exit 1
vat=""
for v in "$@"; do
  bash tools/chay_blender.sh "tools/than_$v.py" 2>&1 | grep -E '^KQ|KIEM|Error|line '
  case $v in he) vat="$vat he_tiet_nieu";; cat) vat="$vat than_cat";; *) vat="$vat $v";; esac
done
bash tools/chay_blender.sh tools/than_bang_anh.py $vat 2>&1 | grep -E '^KQ|Error|line '
/usr/bin/python3 tools/than_ghep.py bang $vat
