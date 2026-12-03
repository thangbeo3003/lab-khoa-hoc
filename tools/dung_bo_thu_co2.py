"""Bộ thu CO₂ cho bàn Bề mặt của CHEM10-04. Một đơn vị của bàn bằng 10 cm.
Blender -b --python dung_bo_thu_co2.py -- output.blend output.glb [da_voi.png]
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

blend, glb, *sprite = [Path(s).resolve() for s in sys.argv[sys.argv.index('--') + 1:]]
tex = Path(__file__).resolve().parents[1] / 'assets/tex'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system = 'METRIC'
bpy.context.scene.unit_settings.scale_length = 0.1


def material(name, rgb, roughness, metal=0, opacity=1, texture=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bs = mat.node_tree.nodes.get('Principled BSDF')
    for key, val in [('Base Color', (*rgb, 1)), ('Roughness', roughness),
                     ('Metallic', metal), ('Alpha', opacity)]:
        bs.inputs[key].default_value = val
    if texture:
        img = mat.node_tree.nodes.new('ShaderNodeTexImage')
        img.image = bpy.data.images.load(str(tex / texture))
        tint = mat.node_tree.nodes.new('ShaderNodeMix')
        tint.data_type = 'RGBA'
        tint.blend_type = 'MULTIPLY'
        tint.inputs[0].default_value = 1
        tint.inputs[7].default_value = (*rgb, 1)
        mat.node_tree.links.new(img.outputs['Color'], tint.inputs[6])
        mat.node_tree.links.new(tint.outputs[2], bs.inputs['Base Color'])
    return mat


steel = material('Inox xuoc', (.55, .57, .6), .30, .76, texture='tex_steel.jpg')
rubber = material('Cao su', (.065, .06, .056), .80, texture='tex_rubber.jpg')
base = material('Gang son men xanh', (.055, .13, .15), .37, .32)
ink = material('Gioang than', (.018, .027, .035), .63)
glass = material('Borosilicate', (.76, .89, .88), .05, opacity=.14)
white = material('PTFE', (.83, .84, .80), .44)
brass = material('Dong thau', (.50, .29, .11), .30, .70)
parts = []


def finish(obj, mat):
    obj.data.materials.append(mat)
    parts.append(obj)
    return obj


def rod(a, b, radius, mat, lower=None, sides=40):
    axis = Vector(b) - Vector(a)
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=radius if lower is None else lower,
                                    radius2=radius, depth=axis.length,
                                    location=(Vector(a) + Vector(b)) / 2)
    obj = bpy.context.object
    obj.rotation_euler = axis.to_track_quat('Z', 'Y').to_euler()
    for poly in obj.data.polygons:
        poly.use_smooth = len(poly.vertices) == 4
    return finish(obj, mat)


def block(pos, dims, bevel, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mod = obj.modifiers.new('Bo canh duc', 'BEVEL')
    mod.width, mod.segments = bevel, 4
    bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.modifiers.new('Phap tuyen', 'WEIGHTED_NORMAL')
    bpy.ops.object.modifier_apply(modifier=obj.modifiers[-1].name)
    finish(obj, mat)


def turned(profile, mat, horizontal=False, origin=(0, 0, 0)):
    n = 72
    vertices, faces = [], []
    for radius, height in profile:
        for i in range(n):
            angle = 2 * math.pi * i / n
            u, v = radius * math.cos(angle), radius * math.sin(angle)
            xyz = (height, u, v) if horizontal else (u, v, height)
            vertices.append(tuple(a + b for a, b in zip(xyz, origin)))
    for j in range(len(profile) - 1):
        for i in range(n):
            k = j * n + i
            m = j * n + (i + 1) % n
            faces.append((k, m, m + n, k + n))
    mesh = bpy.data.meshes.new('Profil')
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new('Profil', mesh)
    bpy.context.collection.objects.link(obj)
    for poly in mesh.polygons:
        poly.use_smooth = True
    return finish(obj, mat)


def group(name, pivot=(0, 0, 0)):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.context.scene.cursor.location = pivot
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    parts.clear()


# Bình nón rỗng với gót cong, vai lượn và mép miệng cuốn; mực và bọt do bài vẽ.
turned([(.005,.006),(.365,.006),(.410,.020),(.427,.052),(.425,.086),(.415,.12),
        (.198,.92),(.177,.99),(.170,1.035),(.170,1.385),(.184,1.396),
        (.198,1.412),(.197,1.438),(.184,1.45),(.162,1.448),(.151,1.432),
        (.150,1.385),(.150,1.028),(.155,.98),(.179,.91),(.398,.104),
        (.398,.078),(.378,.055),(.340,.045),(.005,.045)], glass)
group('Flask')

# Giá kẹp có đế gang, chân cao su, thanh inox và vít chỉnh ngàm.
block((1.30,.35,.109), (.82,.70,.15), .055, base)
for x in (.99,1.61):
    for y in (.10,.60):
        rod((x,y,.003),(x,y,.048),.064,ink)
rod((1.30,.42,.18),(1.30,.42,.27),.095,brass)
rod((1.30,.42,.25),(1.30,.42,2.54),.037,steel)
block((1.30,.42,2.25),(.17,.20,.17),.035,base)
rod((1.30,.08,2.25),(1.30,.43,2.25),.041,steel)
rod((1.39,.42,2.25),(1.52,.42,2.25),.027,brass)
rod((1.49,.42,2.25),(1.55,.42,2.25),.071,ink, sides=12)
# Ngàm đỡ từ dưới, chừa mặt trước để đọc vạch.
for x in (1.22,1.38):
    turned([(.181,0),(.194,0),(.194,.037),(.181,.037),(.181,0)], steel, True,(x,0,2.25))
    block((x+.018,.173,2.25),(.06,.27,.083),.018,steel)
    rod((x+.018,.20,2.24),(x+.018,.20,2.34),.025,brass)
    rod((x+.018,.20,2.33),(x+.018,.20,2.365),.043,steel,sides=6)
# Thân xi-lanh và khớp côn nối đầu ống.
turned([(.04,.14),(.045,.34),(.112,.41),(.173,.45),(.181,.48),(.181,1.81),
        (.202,1.82),(.206,1.86),(.170,1.86),(.170,.49),(.105,.445),(.032,.35),(.032,.14)],
       glass,True,(0,0,2.25))
group('StandBarrel')

# Mặt trước gioăng là điểm đọc, trùng vạch số 0 ở x = 0,53.
for start, stop, radius, mat in [(0,.055,.169,ink),(.055,.085,.146,white),
                                 (.085,1.40,.046,steel),(1.39,1.45,.19,white)]:
    rod((.53+start,0,2.25),(.53+stop,0,2.25),radius,mat)
group('Piston',(.53,0,2.25))

rod((0,0,1.375),(0,0,1.565),.178,rubber,lower=.142)
rod((0,0,1.55),(0,0,1.65),.043,brass)
# Uốn ống mềm từ nút tới đầu nối, chung trục xoay tại đầu vòi.
curve = bpy.data.curves.new('Ong mem', 'CURVE')
curve.dimensions, curve.bevel_depth, curve.bevel_resolution = '3D', .035, 4
spline = curve.splines.new('BEZIER')
points = [(0,0,1.62),(-.07,.02,1.82),(-.10,.02,2.08),(-.04,0,2.22),(.14,0,2.25)]
spline.bezier_points.add(len(points)-1)
for bp, pos in zip(spline.bezier_points,points):
    bp.co = pos
    bp.handle_left_type = bp.handle_right_type = 'AUTO'
obj = bpy.data.objects.new('Ong mem',curve)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True)
bpy.ops.object.convert(target='MESH')
finish(bpy.context.object, rubber)
group('Stopper',(.14,0,2.25))

# Cùng một mẫu đá. Tám mảnh thu theo nửa chiều dài để tổng thể tích bằng viên.
stone = material('Da voi', (.81, .77, .67), .93, texture='tex_limestone.jpg')
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1, location=(0, 0, 0))
pebble = bpy.context.object
rng = random.Random(38)
for vert in pebble.data.vertices:
    x, y, z = vert.co
    relief = 1 + .12 * math.sin(4*x + y) * math.cos(3*y-z) + rng.uniform(-.045,.045)
    vert.co = (.152*x*relief, .119*y*relief, .105*z*relief)
floor = min(v.co.z for v in pebble.data.vertices)
for vert in pebble.data.vertices:
    vert.co.z -= floor
finish(pebble,stone)
group('Limestone')

for dest in (glb, blend):
    dest.parent.mkdir(parents=True, exist_ok=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(blend))
bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',export_yup=True)

if sprite:
    # Orthographic view of the very same mesh for the 2D dish, falling sample and flask.
    scene = bpy.context.scene
    stone_obj = bpy.data.objects['Limestone']
    for item in scene.objects:
        item.hide_render = item != stone_obj
    target = Vector((0, 0, .10))
    bpy.ops.object.camera_add(location=(.32,-.9,.47))
    camera = bpy.context.object
    camera.rotation_euler = (target - camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = .34
    camera.data.clip_start = .01
    scene.camera = camera
    for pos, power, size in [((-.55,-.65,.85),18,.60),((.45,.35,.55),7,.5)]:
        bpy.ops.object.light_add(type='AREA', location=pos)
        light = bpy.context.object
        light.data.energy, light.data.size = power, size
        light.rotation_euler = (target - light.location).to_track_quat('-Z','Y').to_euler()
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 12
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = 192
    scene.render.resolution_percentage = 100
    scene.render.image_settings.color_mode = 'RGBA'
    sprite[0].parent.mkdir(parents=True, exist_ok=True)
    scene.render.filepath = str(sprite[0])
    bpy.ops.render.render(write_still=True)
