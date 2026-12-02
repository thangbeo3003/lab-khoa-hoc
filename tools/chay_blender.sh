#!/bin/bash
# Chạy một tập lệnh bpy bằng Blender 5.2.5 ở chế độ nền (không mở cửa sổ). 03/12/2026.
# Blender không cài vào /Applications: dùng ảnh đĩa trên SSD, tự gắn nếu chưa gắn.
# Dùng (chạy từ app/):  bash tools/chay_blender.sh tools/<tập_lệnh>.py [tham số cho tập lệnh...]
set -euo pipefail
SSD=/Volumes/KINGSTON/DINO_render/lab_khoa_hoc
[ -d "$SSD" ] || { echo "SSD chưa gắn: dừng (luật Lab: việc nặng ghi SSD)"; exit 2; }
BL=/Volumes/Blender/Blender.app/Contents/MacOS/Blender
[ -x "$BL" ] || hdiutil attach -nobrowse -readonly "$SSD/runtime/blender.dmg" >/dev/null
[ -x "$BL" ] || { echo "Không gắn được Blender từ $SSD/runtime/blender.dmg"; exit 3; }
PY="${1:?tập lệnh .py}"; shift
exec "$BL" -b --factory-startup --python-exit-code 1 --python "$PY" -- "$@"
