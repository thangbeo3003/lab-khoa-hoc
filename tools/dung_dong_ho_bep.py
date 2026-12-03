"""Blender -b --python dung_dong_ho_bep.py -- app_dir. Units: 10 cm."""
import json
import math
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

app = Path(sys.argv[-1]).resolve()
dst = app / 'assets/flat/h10_toc_do'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
def mat(name, rgb, roughness, metal=0, grain=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bs = nt.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*rgb, 1)
    bs.inputs['Roughness'].default_value = roughness
    bs.inputs['Metallic'].default_value = metal
    if grain:
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(str(app / 'assets/tex' / grain), check_existing=True)
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type, mix.blend_type = 'RGBA', 'MULTIPLY'
        mix.inputs[0].default_value = 1
        mix.inputs[7].default_value = (*rgb,1)
        nt.links.new(tex.outputs[0],mix.inputs[6])
        nt.links.new(mix.outputs[2],bs.inputs['Base Color'])
    return m

steel = mat('Brushed stainless',(.78,.81,.84),.29,.88,'tex_steel.jpg')
alloy = mat('Hairline aluminium',(.66,.69,.71),.34,.69,'tex_aluminium.jpg')
enamel = mat('Graphite enamel',(.052,.071,.079),.34,.36)
rubber = mat('Rubber grip',(.035,.039,.042),.82,0,'tex_rubber.jpg')
porcelain = mat('Glazed ceramic',(.76,.76,.70),.26)
lcd = mat('LCD polarizer',(.31,.39,.32),.28)
ink = mat('Printed charcoal',(.012,.021,.023),.58)
white = mat('Warm white print',(.78,.81,.79),.6)
amber = mat('Heater indicator',(.46,.19,.032),.24)
button = mat('Green pushbutton',(.055,.18,.14),.48)

def root(name):
    g = bpy.data.objects.new(name,None)
    scene.collection.objects.link(g)
    return g

def part(obj, material, name):
    obj.name = name
    obj.data.materials.append(material)
    obj.parent = group
    return obj

def box(name, center, dims, bevel, material):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    o = bpy.context.object
    o.dimensions = dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod = o.modifiers.new('Rolled edge','BEVEL')
    mod.width,mod.segments = bevel,4
    o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return part(o,material,name)

def disk(name, center, r, depth, material, front=False):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r, depth=depth, location=center, rotation=(math.pi/2 if front else 0,0,0))
    o=bpy.context.object
    for p in o.data.polygons:
        p.use_smooth=len(p.vertices)==4
    mod=o.modifiers.new('Machined edge','BEVEL')
    mod.width,mod.segments=min(depth*.19,r*.09),3
    o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return part(o,material,name)

def print_front(text, x, y, z, size, material):
    bpy.ops.object.text_add(location=(x,y,z),rotation=(math.pi/2,0,0))
    o=bpy.context.object
    o.data.body,o.data.size,o.data.align_x=text,size,'CENTER'
    bpy.ops.object.convert(target='MESH')
    return part(bpy.context.object,material,'Print')

def feet(w,d):
    for x in (-w,w):
        for y in (-d,d):
            disk('Rubber foot',(x,y,.025),.055,.05,rubber)

def screw(x,y,z):
    disk('Screw',(x,y,z),.021,.012,steel,True)
    box('Slot',(x,y-.007,z),(.025,.0015,.003),.0006,ink)

group=timer=root('BenchTimer')
feet(.33,.13)
box('Shell',(0,0,.245),(.86,.39,.41),.054,alloy)
box('Base seam',(0,0,.085),(.84,.39,.024),.009,enamel)
box('Faceplate',(0,-.196,.265),(.78,.02,.302),.026,enamel)
box('LCD bezel',(0,-.210,.286),(.665,.019,.201),.013,rubber)
box('LCD',(0,-.221,.286),(.61,.008,.16),.007,lcd)
print_front('LAB TIMER',-.21,-.209,.137,.023,white)
for x in (-.363,.363):
    screw(x,-.208,.263)
for x, m in [(-.18,rubber),(.17,button)]:
    box('Key surround',(x,.005,.453),(.225,.136,.025),.012,enamel)
    box('Switch',(x,.005,.473),(.194,.108,.038),.016,m)

group=plate=root('BenchHotplate')
feet(.68,.59)
box('Lower skirt',(0,0,.103),(1.57,1.53,.16),.061,enamel)
box('Folded steel case',(0,0,.243),(1.58,1.55,.29),.06,steel)
box('Top gasket',(0,.07,.39),(1.48,1.26,.033),.014,rubber)
box('Ceramic top',(0,.07,.444),(1.48,1.26,.083),.033,porcelain)
box('Control fascia',(0,-.773,.242),(1.44,.022,.216),.017,enamel)
for x in (-.666,.666):
    screw(x,-.789,.245)
for i in range(7):
    box('Vent',(-.39+i*.13,-.779,.109),(.08,.012,.016),.006,ink)
disk('Control collar',(.375,-.795,.239),.110,.027,alloy,True)
disk('Knurled dial',(.375,-.837,.239),.091,.089,rubber,True)
box('Index',(.375,-.884,.285),(.012,.008,.051),.001,white)
for i in range(8):
    a=math.radians(-115 + i*32)
    tick=box('Dial mark',(.375+.132*math.sin(a),-.788,.239+.132*math.cos(a)),(.007,.003,.026),.001,white)
    tick.rotation_euler.y=a
print_front('HOTPLATE',-.22,-.787,.238,.067,white)
disk('Lamp bezel',(-.535,-.792,.242),.043,.019,alloy,True)
disk('Pilot',(-.535,-.806,.242),.029,.015,amber,True)
bpy.ops.export_scene.gltf(filepath=str(app/'assets/models/h10_toc_do/dong_ho_bep.glb'),export_format='GLB',export_apply=True)

scene.world=bpy.data.worlds.new('Light tent')
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.32,.35,.38,1)
for pos,energy,w,h in [((-1.5,-2,3),110,1.15,3),((2.5,-.55,1.25),78,.32,2.3),((-.4,1.65,2),80,2,.65)]:
    bpy.ops.object.light_add(type='AREA',location=pos)
    o=bpy.context.object
    o.rotation_euler=(Vector((0,0,.25))-o.location).to_track_quat('-Z','Y').to_euler()
    o.data.shape='RECTANGLE'
    o.data.energy,o.data.size,o.data.size_y=energy,w,h
bpy.ops.object.camera_add()
cam=bpy.context.object
cam.data.type='ORTHO'
scene.camera=cam
scene.render.engine='CYCLES'
scene.cycles.samples=20
scene.render.film_transparent=True
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.quality=96
anchors={}
for kind,g,w,h,span,z,offset in [('timer',timer,800,540,.94,.23,(0,-5,1.25)),('hotplate',plate,900,610,2.06,.28,(.78,-5,2.05))]:
    for obj in (*timer.children,*plate.children):
        obj.hide_render=obj.parent!=g
    target=Vector((0,0,z))
    cam.location=target+Vector(offset)
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=span
    scene.render.resolution_x,scene.render.resolution_y=w,h
    bpy.context.view_layer.update()
    def xy(p):
        uv=world_to_camera_view(scene,cam,Vector(p))
        return [round(uv.x*w,2),round((1-uv.y)*h,2)]
    # PNG/webp placement in centimetres. Bottom is the front feet's contact line.
    info={'w':w,'h':h,'cx':w/2,'bottom':xy((0,-(.13 if kind=='timer' else .59),0))[1],
          'top':xy((0,.05,.49) if kind=='timer' else (0,.70,.486))[1], 'cmPerPx':span*10/w}
    if kind=='timer':
        info['lcd']=[*xy((-.28,-.226,.357)),*xy((.28,-.226,.214))]
    else:
        info['pilot']=xy((-.535,-.816,.242))
        info['deck']=xy((0,.07,.486))
    anchors[kind]=info
    scene.render.filepath=str(dst/(kind+'.webp'))
    bpy.ops.render.render(write_still=True)
(dst/'mat_dung_cu.json').write_text(json.dumps(anchors,indent=2)+'\n')
