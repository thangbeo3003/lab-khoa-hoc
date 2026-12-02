"""Dựng thân lò của CHEM12-38 và xuất .blend, .glb bằng Blender.

blender -b -t 4 --python tools/dung_than_lo_cao.py -- <tệp.blend> <tệp.glb> <thư mục nguồn>
"""

import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector


# Cùng đường biên và điểm nối với makeLoCao() trong bài.
PROFILE = [(0, .62), (.85, .62), (1.55, .82), (1.85, .82),
           (4, .52), (4.25, .50), (4.55, .30)]


def radius(height):
    for (y0, r0), (y1, r1) in zip(PROFILE, PROFILE[1:]):
        if height <= y1:
            return r0 + (r1 - r0) * (height - y0) / (y1 - y0)
    return PROFILE[-1][1]


def material(name, rgb, roughness, metallic=0):
    def linear(value):
        return value / 12.92 if value <= .04045 else ((value + .055) / 1.055) ** 2.4

    color = tuple(linear(int(rgb[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = color
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = color
    shader.inputs['Metallic'].default_value = metallic
    shader.inputs['Roughness'].default_value = roughness
    return mat


def mesh(name, points, faces, mat, *, smooth=()):
    # Đổi hệ tọa độ web (Y lên, +Z phía mở) sang Blender (Z lên).
    data = bpy.data.meshes.new(name)
    data.from_pydata([(x, -z, y) for x, y, z in points], [], faces)
    data.update()
    data.materials.append(mat)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    for index in smooth:
        data.polygons[index].use_smooth = True
    return obj


def round_edges(obj, bevel):
    bpy.context.view_layer.objects.active = obj
    mod = obj.modifiers.new('Mép bo', 'BEVEL')
    mod.width, mod.segments = bevel, 2
    mod.limit_method = 'ANGLE'
    mod.harden_normals = True
    bpy.ops.object.modifier_apply(modifier=mod.name)


def uv_map(obj, coordinates):
    layer = obj.data.uv_layers.new(name='Bề mặt')
    for corner in obj.data.loops:
        layer.data[corner.index].uv = coordinates[corner.vertex_index]


def sector(name, profile, start, stop, mat, *, segments=32, bevel=0, mapped=False):
    """Đùn tiết diện kín quanh trục. Profile là cặp (cao, bán kính)."""
    n = len(profile)
    points = []
    for i in range(segments + 1):
        angle = start + (stop - start) * i / segments
        points.extend((r * math.cos(angle), y, r * math.sin(angle)) for y, r in profile)
    faces = [tuple(range(n - 1, -1, -1)), tuple(segments * n + i for i in range(n))]
    for i in range(segments):
        for j in range(n):
            k = (j + 1) % n
            faces.append((i*n + j, i*n + k, (i+1)*n + k, (i+1)*n + j))
    curved = [2 + i*n + j for i in range(segments) for j in range(n)
              if profile[j][0] != profile[(j + 1) % n][0]]
    obj = mesh(name, points, [tuple(reversed(face)) for face in faces], mat, smooth=curved)
    if mapped:
        uv_map(obj, [((start + (stop - start) * i / segments) * 4 / math.tau, y * .85)
                     for i in range(segments + 1) for y, _ in profile])
    if bevel:
        round_edges(obj, bevel)
    return obj


def wall_profile(outside, inside):
    return [(y, r + outside) for y, r in reversed(PROFILE)] + [(y, r + inside) for y, r in PROFILE]


def ring_profile(y, h, inner, outer):
    return [(y + h, outer), (y, outer), (y, inner), (y + h, inner)]


def group(name, objects):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    merged = bpy.context.object
    merged.name = name
    return merged


def bolt(y, r, angle, mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=.022, depth=.018,
                                       location=(r * math.cos(angle), -r * math.sin(angle), y))
    obj = bpy.context.object
    normal = Vector((math.cos(angle), -math.sin(angle), 0))
    obj.rotation_mode = 'QUATERNION'
    obj.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(normal)
    obj.data.materials.append(mat)
    return obj


def shell(name, start, stop, paint, flange, steel, port=None):
    parts = [sector('Thép tấm', wall_profile(.063, .015), start, stop, paint, bevel=.008, mapped=True)]
    for y in [.39, .89, 1.33, 1.73, 2.27, 2.86, 3.45, 4.08]:
        r = radius(y)
        h = .064 if y in (.39, 1.73, 4.08) else .038
        parts.append(sector('Đai gia cường', ring_profile(y, h, r + .035, r + .093),
                            start, stop, flange, bevel=.007))
        if h > .04:
            parts.extend(bolt(y + h / 2, r + .101, start + math.pi * (n + .5) / 8, steel) for n in range(8))
    if port:
        x, z, y = 0, .701, .218
        for ro, ri, y0, height, mat in [(.115, .068, z - .045, .084, flange), (.075, .049, z + .027, .029, steel)]:
            fitting = sector('Cổ cửa tháo', ring_profile(y0, height, ri, ro), 0, math.tau,
                             mat, segments=20, bevel=.004)
            fitting.rotation_euler.x = math.pi / 2
            fitting.location = (x, 0, y)
            parts.append(fitting)
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.049, depth=.006, location=(x, -z - .031, y))
        plug = bpy.context.object
        plug.rotation_euler.x = math.pi / 2
        plug.data.materials.append(port)
        parts.append(plug)
    return group(name, parts)


def lining(mortar, bricks):
    start, stop = math.pi, math.tau
    parts = [sector('Lòng lò', wall_profile(.016, -.100), start, stop, mortar, bevel=.008)]
    rng = random.Random(38)
    for row in range(27):
        y = .04 + row * .164
        y1 = min(y + .147, 4.54)
        # Những hàng gạch nổi ở hai mép mặt cắt, giãn theo độ côn của thân.
        for sign in [-1, 1]:
            for col in range(3):
                u = col * .181 + (.048 if row % 2 and col else 0)
                a0, a1 = (start + u, start + u + .165) if sign < 0 else (stop - u - .165, stop - u)
                r0, r1 = radius(y), radius(y1)
                outer = .024 if col == 0 else .081
                cross = [(y1, r1 - outer), (y, r0 - outer), (y, r0 - .119), (y1, r1 - .119)]
                brick = sector('Viên gạch', cross, a0, a1, rng.choice(bricks), segments=3)
                if col == 0:
                    brick.location.y -= .007  # Mép gạch nhô trước mặt vữa để không nhấp nháy.
                parts.append(brick)
    parts.append(hearth('Gạch đáy', .004, .05, mortar, r=.517))
    return group('CutLining', parts)


def charge_surface(mat):
    # Bề mặt cong nhẹ thụt vào trong, nằm sau lớp chấm khí và các vùng có màu động.
    cols = 16
    heights = [1.55, 1.65, 1.75, 1.85, *[2 + .1*i for i in range(21)], 4.125, 4.25, 4.34, 4.42]
    points = []
    for y in heights:
        for j in range(cols + 1):
            u = 2 * j / cols - 1
            points.append((u * (radius(y) - .117), y, -.022 - .16 * u*u))
    faces = [(i*(cols+1)+j, i*(cols+1)+j+1, (i+1)*(cols+1)+j+1, (i+1)*(cols+1)+j)
             for i in range(len(heights) - 1) for j in range(cols)]
    obj = mesh('ChargeFace', points, faces, mat, smooth=range(len(faces)))
    # Khi Three.js gắn lại vân CanvasTexture, loader đã đổi UV theo glTF.
    uv_map(obj, [((x + 1) / 2, 1 - y / 4.6) for x, y, _ in points])


def hearth(name, bottom, top, mat, *, r=.505):
    segments = 32
    n = segments + 1
    points = [(r * math.cos(angle), y, .012 + r * math.sin(angle))
              for y in (bottom, top)
              for angle in (math.pi + math.pi * i / segments for i in range(n))]
    faces = [tuple(range(n)), tuple(range(2*n - 1, n - 1, -1))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, n+i, n+j, j))
    return mesh(name, points, faces, mat, smooth=range(2, n + 1))


def paint_maps(paint, source):
    nodes, links = paint.node_tree.nodes, paint.node_tree.links
    shader = nodes.get('Principled BSDF')

    def texture(file, color_space):
        tex = nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(str(source/file))
        tex.image.colorspace_settings.name = color_space
        return tex.outputs['Color']

    links.new(texture('thep_son_diff.jpg', 'sRGB'), shader.inputs['Base Color'])
    normal = nodes.new('ShaderNodeNormalMap')
    normal.inputs['Strength'].default_value = .58
    links.new(texture('thep_son_normal.jpg', 'Non-Color'), normal.inputs['Color'])
    links.new(normal.outputs['Normal'], shader.inputs['Normal'])
    channels = nodes.new('ShaderNodeSeparateColor')
    links.new(texture('thep_son_arm.jpg', 'Non-Color'), channels.inputs['Color'])
    links.new(channels.outputs['Green'], shader.inputs['Roughness'])


def main(blend_file, glb_file, source):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    paint = material('Thép sơn xám xanh', '54636a', .46, .29)
    paint_maps(paint, source)
    flange = material('Đai thép sẫm', '36444a', .36, .63)
    steel = material('Thép xước', '9a9e99', .38, .70)
    port = material('Lòng cửa tháo', '222625', .90)
    mortar = material('Vữa chịu lửa', '624537', .96)
    bricks = [material(f'Gạch chịu lửa {i+1}', c, .88)
              for i, c in enumerate(['ae7d56', '947252', 'b88961', 'a16c4c', '966246'])]
    shell('ShellFront', 0, math.pi, paint, flange, steel, port)
    shell('ShellRear', math.pi, math.tau, paint, flange, steel)
    lining(mortar, bricks)
    charge_surface(mortar)
    hearth('HearthMetal', .05, .36, mortar)
    hearth('HearthSlag', .36, .56, mortar)

    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.export_scene.gltf(filepath=str(glb_file), export_format='GLB', export_animations=False,
                             export_image_quality=83)
    bpy.ops.file.pack_all()
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_file), compress=True)


if __name__ == '__main__':
    main(*(Path(value).resolve() for value in sys.argv[sys.argv.index('--') + 1:]))
