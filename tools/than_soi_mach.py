"""Soi mạch của thận bổ dọc: chụp cận sáu ô mặt cắt, tô màu theo nhãn đang có. Gọi từ than_cat.py --mach (không chạy riêng).
Toạ độ in trên mép ảnh = điểm ảnh của soi/S05_mat_cat.png (1400 × 1400), đúng hệ toạ độ mà than_cat.py dùng để khai điểm."""
import bpy
from mathutils import Vector

O = {'tren_trai': (300, 40, 680, 420), 'tren_phai': (620, 40, 1000, 420), 'giua_trai': (300, 340, 680, 720), 'giua': (560, 340, 940, 720), 'duoi_trai': (330, 600, 710, 980), 'duoi_phai': (560, 600, 940, 980)}
MAU = {'tinh_mach': (.10, .22, .80), 'dong_mach': (.85, .06, .05), 'nghi': (1, .85, .0), 'phan_vo': (.75, .55, .48), 'phan_tuy': (.55, .30, .30), 'be_than': (.85, .78, .60)}


def chup(me, o, nhan, ra, XZ, px=1100):
    s = bpy.context.scene; ra.mkdir(parents=True, exist_ok=True); ids = sorted(set(nhan)); me.materials.clear()
    for i in ids: m = bpy.data.materials.new('s_' + (i or 'bo')); m.diffuse_color = (*MAU.get(i, (.5, .5, .5)), 1); me.materials.append(m)
    me.polygons.foreach_set('material_index', [ids.index(n) for n in nhan]); me.update()
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'MATERIAL'; s.display.shading.show_cavity = True; s.display.shading.cavity_type = 'BOTH'; s.view_settings.view_transform = 'Standard'; s.render.resolution_x = s.render.resolution_y = px
    cam = bpy.data.objects.new('c_soi', bpy.data.cameras.new('c_soi')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.clip_start = .01
    for ten, (x0, y0, x1, y1) in O.items():
        a, b = XZ((x0, y0)), XZ((x1, y1)); cam.data.ortho_scale = b[0] - a[0]; cam.location = ((a[0] + b[0]) / 2, -3, (a[1] + b[1]) / 2); cam.rotation_euler = Vector((0, 1, 0)).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = str(ra / (ten + '.png')); bpy.ops.render.render(write_still=True)
    print('KQ ảnh soi mạch →', ra)
