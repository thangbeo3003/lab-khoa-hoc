"""Blender -b bo_thu_co2.blend --python render_ban_co2_2d.py -- assets/flat/h10_toc_do/"""
import sys
from pathlib import Path

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

scene = bpy.context.scene
stand = bpy.data.objects['StandBarrel']
paint = bpy.data.materials['Gang son men xanh'].node_tree.nodes.get('Principled BSDF')
paint.inputs['Base Color'].default_value = (.022, .085, .095, 1)
paint.inputs['Roughness'].default_value = .32
for obj in scene.objects:
    obj.hide_render = obj != stand

# Phần xi-lanh trong suốt và pít-tông được ghép từ ảnh dụng cụ để đọc đúng mL.
mesh = bmesh.new()
mesh.from_mesh(stand.data)
glass = [face for face in mesh.faces
         if stand.material_slots[face.material_index].name == 'Borosilicate']
bmesh.ops.delete(mesh, geom=glass, context='FACES')
mesh.to_mesh(stand.data)
mesh.free()

target = Vector((1.30, .24, 1.27))
bpy.ops.object.camera_add(location=target + Vector((0, -6, .67)))
cam = bpy.context.object
cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 2.78
scene.camera = cam
scene.world = scene.world or bpy.data.worlds.new('Studio')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.62, .68, .71, 1)
for xyz, size, power in [((-2,-3,4), 3, 160), ((3,1,3.2), 1.8, 125), ((0,-2,1), 1.2, 22)]:
    bpy.ops.object.light_add(type='AREA', location=xyz)
    light = bpy.context.object
    light.rotation_euler = (target - light.location).to_track_quat('-Z', 'Y').to_euler()
    light.data.energy, light.data.size = power, size
scene.render.engine = 'CYCLES'
scene.cycles.samples = 20
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 256, 640
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 94
scene.render.image_settings.color_mode = 'RGBA'
dest = Path(sys.argv[-1]).resolve()
scene.render.filepath = str(dest / 'gia_kep.webp')
bpy.context.view_layer.update()
for z in (0, 2.25):
    uv = world_to_camera_view(scene, cam, Vector((1.30, 0, z)))
    print('Anchor (px)', round(256 * uv.x, 2), round(640 * (1-uv.y), 2))
# Bosshead and front half of the retaining clip. The syringe moves behind these jaws.
steel = bpy.data.materials['Inox xuoc']
bs = steel.node_tree.nodes.get('Principled BSDF')
bs.inputs['Metallic'].default_value = .94
bs.inputs['Roughness'].default_value = .21
front = []
extra = []
def fitting(a, b, r, mat, n=48):
    axis = Vector(b)-Vector(a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=axis.length,location=(Vector(a)+Vector(b))/2)
    obj=bpy.context.object
    obj.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
    for face in obj.data.polygons:
        face.use_smooth=len(face.vertices)==4 and n>8
    obj.data.materials.append(mat)
    extra.append(obj)
    return obj

# Two machined cheeks and a thumb screw sit below the calibrated barrel.
fitting((1.30,.42,1.88),(1.30,.42,2.09),.105,steel,8)
fitting((1.30,-.14,1.99),(1.30,.42,1.99),.065,steel)
fitting((1.24,-.12,2.00),(1.19,-.13,2.18),.040,steel)
fitting((1.36,-.12,2.00),(1.41,-.13,2.18),.040,steel)
fitting((1.39,.41,1.98),(1.55,.41,1.98),.028,steel)
fitting((1.55,.41,1.89),(1.55,.41,2.07),.031,bpy.data.materials['Gioang than'])
for x in (1.20,1.40):
    front.append(fitting((x,-.13,2.12),(x,-.19,2.23),.039,steel))
    front.append(fitting((x,-.19,2.21),(x,-.186,2.28),.045,bpy.data.materials['Gioang than']))
for obj in front:
    obj.hide_render=True
world_node=scene.world.node_tree.nodes.get('Background')
world_node.inputs[0].default_value=(.22,.25,.29,1)
bpy.ops.render.render(write_still=True)
stand.hide_render=True
for obj in extra:
    obj.hide_render=obj not in front
scene.render.filepath=str(dest/'ngam_truoc.webp')
bpy.ops.render.render(write_still=True)
for obj in extra:
    obj.hide_render=True
world_node.inputs[0].default_value=(.62,.68,.71,1)

# Bàn dài 120 cm, mặt gỗ dày 1,9 cm và khung thép sơn. Camera giữ cùng góc với giá.
stand.hide_render = True
def finish(name, color, rough, metal=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bs = mat.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*color, 1)
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metal
    return mat

def box(xyz, dims, mat, radius):
    bpy.ops.mesh.primitive_cube_add(size=1, location=xyz)
    obj = bpy.context.object
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mod = obj.modifiers.new('Rounded edges', 'BEVEL')
    mod.width, mod.segments = radius, 3
    obj.modifiers.new('Face normals', 'WEIGHTED_NORMAL')
    obj.data.materials.append(mat)

oak = finish('Oiled oak', (.52,.31,.15), .45)
nodes = oak.node_tree.nodes
links = oak.node_tree.links
coords = nodes.new('ShaderNodeTexCoord')
scale = nodes.new('ShaderNodeVectorMath')
scale.operation = 'MULTIPLY'
scale.inputs[1].default_value = (1.3,.58,.032)
links.new(coords.outputs['Generated'],scale.inputs[0])
grain = nodes.new('ShaderNodeTexImage')
grain.image = bpy.data.images.load(str(dest.parent / 'wood_bench.webp'))
grain.projection = 'BOX'
links.new(scale.outputs[0],grain.inputs['Vector'])
sat = nodes.new('ShaderNodeHueSaturation')
sat.inputs['Saturation'].default_value = .88
links.new(grain.outputs['Color'],sat.inputs['Color'])
links.new(sat.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
enamel = finish('Graphite enamel', (.077,.095,.091), .41, .32)
foot = finish('Rubber foot', (.022,.024,.023), .81)
box((0,0,-.0095),(1.20,.46,.019),oak,.003)
box((0,-.174,-.032),(.81,.025,.026),enamel,.002)
for x in (-.39,.39):
    box((x,0,-.032),(.027,.38,.026),enamel,.002)
    for y in (-.174,.174):
        box((x,y,-.378),(.029,.031,.704),enamel,.002)
        box((x,y,-.731),(.030,.032,.011),foot,.001)
target = Vector((0,0,-.30))
cam.location = target + Vector((0,-4,.24))
cam.rotation_euler = (target - cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.ortho_scale = 1.30
scene.render.resolution_x, scene.render.resolution_y = 1560, 1020
scene.render.filepath = str(dest / 'ban_go.webp')
bpy.context.view_layer.update()
uv = world_to_camera_view(scene, cam, Vector((0,-.07,0)))
print('Table baseline (px)',round(1560*uv.x,2),round(1020*(1-uv.y),2))
bpy.ops.render.render(write_still=True)
