"""Blender -b bo_thu_co2.blend --python render_kinh_co2_2d.py -- assets/flat/h10_toc_do"""
import sys
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector

dest = Path(sys.argv[-1]).resolve()
scene = bpy.context.scene
flask, barrel, piston = [bpy.data.objects[k] for k in ('Flask', 'StandBarrel', 'Piston')]
for obj in scene.objects:
    obj.hide_render = True
mesh = bmesh.new()
mesh.from_mesh(barrel.data)
keep = 'Borosilicate'
bmesh.ops.delete(mesh, geom=[f for f in mesh.faces if barrel.material_slots[f.material_index].name != keep], context='FACES')
mesh.to_mesh(barrel.data)
mesh.free()
glass = bpy.data.materials[keep].node_tree.nodes.get('Principled BSDF')
for key, value in [('Base Color', (.97,.99,.986,1)), ('Roughness', .035), ('IOR', 1.47), ('Transmission Weight',1), ('Alpha',1)]:
    glass.inputs[key].default_value = value

# Grey photographed through the glass becomes transparent with hard-light compositing.
# Reflection cards are visible only to glossy rays, giving the lips and heel clean dark lines.
scene.world = scene.world or bpy.data.worlds.new('Glass studio')
scene.world.use_nodes = True
world = scene.world.node_tree
bg = world.nodes.get('Background')
bg.inputs[0].default_value = (.21586,.21586,.21586,1)
for pos, dims, energy in [((-1.5,-1,1.2),(.43,4),9.5),((2,-.8,1.5),(.29,4),6.5),
                           ((-2,.6,1.4),(1.65,5),.006),((2.4,.5,1.5),(1.2,5),.012),
                           ((0,-1,4),(4,1),3)]:
    bpy.ops.mesh.primitive_plane_add(size=1, location=pos)
    card = bpy.context.object
    card.rotation_euler = (Vector((.4,0,1.2))-card.location).to_track_quat('Z','Y').to_euler()
    card.scale = (*dims,1)
    card.visible_camera = card.visible_transmission = False
    m = bpy.data.materials.new('Studio card')
    m.use_nodes = True
    emission = m.node_tree.nodes.new('ShaderNodeEmission')
    emission.inputs['Strength'].default_value = energy
    m.node_tree.links.new(emission.outputs[0],m.node_tree.nodes.get('Material Output').inputs['Surface'])
    card.data.materials.append(m)

bpy.ops.object.camera_add()
cam = bpy.context.object
scene.camera = cam
cam.data.type = 'ORTHO'
scene.render.engine = 'CYCLES'
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 98
scene.render.image_settings.color_mode = 'RGBA'

def render(obj, target, width, height, scale, name, alpha):
    obj.hide_render = False
    target = Vector(target)
    cam.location = target + Vector((0,-6,.12))
    cam.rotation_euler = (target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale = scale
    scene.render.resolution_x, scene.render.resolution_y = width,height
    scene.render.film_transparent = alpha
    scene.render.filepath = str(dest / (name+'.webp'))
    bpy.ops.render.render(write_still=True)
    obj.hide_render = True

render(flask,(0,0,.725),720,1200,1.50,'binh_thuy_tinh',False)
render(barrel,(1,0,2.25),1200,320,1.83,'than_xi_lanh',False)
render(piston,(1.255,0,2.25),1040,320,1.56,'pit_tong',True)
