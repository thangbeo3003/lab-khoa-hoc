"""Dựng giá thử 12-03 từ cang.blend. Đơn vị mét, trục Z hướng lên."""
import bpy as b,sys,math
from pathlib import Path
from mathutils import Vector as V
src,out=map(Path,sys.argv[sys.argv.index('--')+1:])
out.mkdir(parents=True,exist_ok=True)
b.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
s=b.context.scene;get=b.data.objects.get
s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.cycles.samples=11;s.cycles.use_denoising=True;s.cycles.max_bounces=5
base=s.camera
bg=set(s.objects)
for ob in s.objects:
 if ob.type=='MESH' and (ob.name.startswith(('Harbour','Coast','Tre_')) or ob.name.startswith('Dua_') and ob.location.y>30):
  for slot in ob.material_slots:
   if not slot.material:continue
   mat=slot.material.copy();slot.link='OBJECT';slot.material=mat
   sh=mat.node_tree.nodes.get('Principled BSDF')
   if sh:
    sh.inputs['Emission Color'].default_value=(.43,.62,.82,1)
    sh.inputs['Emission Strength'].default_value=.108 if ob.name.startswith('Coast') else .089

tools=['Cốc acid','Điện cực','Điện cực.001','Khoá K','Đế bốn mẫu','Fe','Fe-Cu','Fe-Sn','Fe-Zn','Khối Zn','Khối Cu','Gá cách điện']+['Đinh '+i for i in ['Fe','Fe-Cu','Fe-Sn','Fe-Zn']]
for name in tools:get(name).hide_render=False
get('RustWitness').hide_render=True
patch=get('SteelWitness');orig=patch.location.copy()
metal=get('Chân giá').active_material
def paint(name,c,m=.0,r=.5):
 mat=b.data.materials.new(name);mat.use_nodes=True
 sh=mat.node_tree.nodes.get('Principled BSDF');sh.inputs['Base Color'].default_value=(*c,1);sh.inputs['Metallic'].default_value=m;sh.inputs['Roughness'].default_value=r
 return mat
grey=paint('Sơn xưởng',(.079,.159,.181),.33)
light=paint('Tấm hứng',(.71,.755,.746),.105)
rim=paint('Inox',(.53,.60,.64),.72,.34)
wire=paint('Dây nối',(.036,.041,.043))
copper=paint('Cu thử',(.59,.194,.069),.65,.31)
orange=paint('Tay gạt',(.73,.145,.067))
def box(n,m,x,y,z,w,d,h,bev=.004):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=b.context.object;o.name=n;o.dimensions=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if bev:
  q=o.modifiers.new('Mép','BEVEL');q.width=bev;q.segments=1
 return o
def bar(m,a,d,r):
 axis=V(d)-V(a);b.ops.mesh.primitive_cylinder_add(vertices=24 if r>.03 else 8,radius=r,depth=axis.length,location=(V(a)+V(d))/2)
 o=b.context.object;o.data.materials.append(m);o.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
 return o
def ring(m,x,y,z,r,t=.002):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=26,minor_segments=5,location=(x,y,z));b.context.object.data.materials.append(m)
def lamp(pos,target,power):
 b.ops.object.light_add(type='AREA',location=pos)
 o=b.context.object;o.data.energy=power;o.visible_glossy=False;o.data.shape='DISK';o.data.size=1.5;o.data.color=(.75,.925,1)
 o.rotation_euler=(V(target)-V(pos)).to_track_quat('-Z','Y').to_euler()
 return o
lamp((-4.66,-3.25,.12),orig,0)
lamp((-5.63,-2.63,-.03),orig,0)
get('Nước').active_material.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.35
# Xét bề mặt công tác. Mép hốc x=-3,65. Hở 0,35 m ở đầu bàn. Chừa mặt đứng liên tục dọc bờ.
Y=-3.8
get('Giá mẫu').location=(-1.9,Y,1.745);get('Giá mẫu').dimensions=(2.8,.82,.07)
for o in list(s.objects):
 if o.name.startswith('Chân giá'):
  o.location.x=-1.9+(1.3 if o.location.x>0 else -1.3);o.location.y=Y+(.32 if o.location.y>-4.1 else -.32);o.location.z=1.362;o.dimensions=(.052,.052,.695)

# Giá mở, nhìn thấy thiết bị dưới mặt bàn
for o in s.objects:
 if o.name.startswith('Chân giá'):
  o.location.z=1.418;o.dimensions.z=.588
  box('Patin',wire,o.location.x,o.location.y,1.074,.115,.115,.123)
  box('Bague',rim,o.location.x,o.location.y,1.155,.072,.072,.064)
for d in [-.33,.33]:
 for z in [1.214,1.675]:box('Traverse',grey,-1.90,Y+d,z,2.69,.047,.062)
for x in [-3.20,-.60]:
 for z in [1.214,1.675]:box('Traverse',grey,x,Y,z,.05,.69,.064)
 bar(grey,(x,Y-.305,1.24),(x,Y+.305,1.65),.021)
for i in range(8):box('Étagère',metal,-1.9,Y-.28+i*.08,1.247,2.6,.058,.018)
for x in [-2.81,-1.9]:
 box('Coffret',grey,x,Y,1.378,.702,.501,.238,.019)
 box('Couvercle',grey,x,Y,1.504,.716,.515,.052,.012)
 for a in [-1,1]:box('Attache',rim,x+.245*a,Y-.257,1.477,.052,.024,.088)
 box('Poignée',wire,x,Y-.267,1.426,.194,.035,.032)
for i in range(5):ring(wire,-1.015,Y,1.284+i*.032,.192,.016)
for x in [-2.83,-1.9,-.97]:
 box('Khay',light,x,Y,1.789,.844,.672,.018,.008)
 for a in [-1,1]:box('Gờ khay',rim,x+.417*a,Y,1.803,.01,.665,.026)
for n in tools:
 o=get(n)
 if n.startswith(('Đinh','Fe','Đế bốn')):
  o.location+=V((-2.32,.30,.018))
 elif n.startswith(('Cốc','Điện','Khoá')):
  o.location+=V((-.725,.30,.018))
for i,n in enumerate(['Khối Zn','Khối Cu']):
 o=get(n);o.location=(-2.85,Y+.16-i*.146,1.845);o.dimensions=(.386,.111,.094);o.data.materials[0]=rim if not i else copper
box('Cân Zn',metal,-2.835,Y-.193,1.848,.55,.196,.1)
box('Mặt cân',light,-2.835,Y-.195,1.907,.49,.162,.018)
box('Cửa số',wire,-2.835,Y-.294,1.852,.235,.007,.052)
def tag(word,x,y,z,h):
 b.ops.object.text_add(location=(x,y,z),rotation=(math.pi/2,0,0))
 o=b.context.object;o.name='Nhãn '+word;o.data.resolution_u=3;o.data.body=word;o.data.size=h;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.materials.append(light)
get('Cốc acid').active_material.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.155
box('Đế nhãn',grey,-1.90,Y-.094,1.825,.58,.021,.051)
for i,n in enumerate(['Fe','Fe-Zn','Fe-Cu','Fe-Sn']):
 o=get(n);x=o.location.x
 tag(n,x,Y-.105,1.825,.027)
 bar(metal,(x,Y,2.001),(x,Y,2.009),.014)
 ring(rim,x,Y,2.028,.038);ring(light,x,Y,1.94,.037,.0015)
 if i:
  pts=[(x+.012*math.cos(j*.63),Y+.012*math.sin(j*.63),1.867+.055*j/39) for j in range(40)]
  curve=b.data.curves.new('Cuộn tiếp xúc','CURVE');curve.dimensions='3D';curve.bevel_depth=.004;curve.bevel_resolution=0;curve.use_fill_caps=True
  sp=curve.splines.new('POLY');sp.points.add(len(pts)-1)
  for q,(a,d,f) in zip(sp.points,pts):q.co=(a-x,d-Y,f-1.8945,1)
  coil=b.data.objects.new(['','CoilZn','CoilCu','CoilSn'][i],curve);coil.location=(x,Y,1.8945);s.collection.objects.link(coil);coil.data.materials.append([metal,rim,copper,grey][i])
 box('Đỡ sau',light,x,Y+.085,1.93,.13,.018,.22)
box('Lưng khay',grey,-1.9,Y+.117,1.94,.638,.03,.264)
ring(rim,-1.105,Y,2.018,.115)
ring(light,-1.105,Y,1.929,.114,.0015)
liquid=paint('Dung dịch',(.31,.58,.62))
liquid.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.13
bar(liquid,(-1.105,Y,1.8),(-1.105,Y,1.929),.114)
for i in range(4):
 x=-1.9+(i-1.5)*.137
 bar(liquid,(x,Y,1.85),(x,Y,1.939),.036)
box('Mốc K',grey,-.862,Y-.092,1.824,.154,.015,.05)
tag('K',-.862,Y-.101,1.824,.034)
for x,name in [(-1.16,'Zn'),(-1.05,'Cu')]:
 box('Mốc điện cực',grey,x,Y-.134,1.825,.092,.012,.048)
 tag(name,x,Y-.141,1.825,.025)

get('Điện cực.001').data.materials[0]=copper
for dx,end in [(-.048,-.916),(.048,-.797)]:
 bar(wire,(-1.105+dx,Y,2.058),(-1.105+dx,Y+dx,2.102),.004)
 bar(wire,(-1.105+dx,Y+dx,2.102),(end,Y+dx,2.102),.004)
 bar(wire,(end,Y+dx,2.102),(end,Y+.026,1.872),.004)
 bar(wire,(end,Y+.026,1.872),(end,Y-.04,1.872),.004)
 bar(rim,(end,Y-.04,1.843),(end,Y-.04,1.881),.012)
 bar(rim,(end,Y-.04,1.881),(end,Y-.04,1.886),.015)
bar(orange,(-.916,Y-.04,1.886),(-.815,Y-.04,1.956),.011).name='SwitchArm'
# Đồng hồ cạnh giá ống nghiệm
box('Đồng hồ',grey,-2.262,Y-.105,1.868,.117,.055,.139)
bar(light,(-2.262,Y-.134,1.87),(-2.262,Y-.14,1.87),.05)
bar(wire,(-2.262,Y-.142,1.87),(-2.247,Y-.142,1.9),.003)
box('Nút chạy',orange,-2.262,Y-.105,1.945,.04,.023,.018)
get('Gá cách điện').location.x=-5.38
def inox(x,z,r):
 bar(rim,(x,-1.893,z),(x,-1.921,z),r)
for x in [-5.744,-5.016]:
 for z in [-.295,-.425]:inox(x,z,.018)
assert (patch.location-orig).length<1e-6
# Giữ tách riêng những phần thay đổi theo lượt, gộp chi tiết tĩnh theo vật liệu
def export_tools():
 b.context.view_layer.update()
 b.ops.object.select_all(action='DESELECT')
 tracked=[o for o in s.objects if o.type in ('MESH','FONT','CURVE') and (o not in bg or o.name in tools or o.name.startswith(('Chân giá','Giá mẫu')))]
 for o in tracked:o.select_set(True)
 b.context.view_layer.objects.active=tracked[0]
 b.ops.object.convert(target='MESH')
 groups={}
 for o in list(b.context.selected_objects):
  mat=o.active_material
  if mat in [liquid,get('Cốc acid').active_material]:mat.surface_render_method='BLENDED'
  key= next((t for t in ['Đế bốn mẫu','SwitchArm','CoilZn','Khối Zn','Khối Cu','Khoá K','Cân Zn','Gá cách điện','Đồng hồ','Giá mẫu','Điện cực','Điện cực.001','Cốc acid','Fe','Fe-Cu','Fe-Zn','Fe-Sn'] if t==o.name),None)
  if key:continue
  groups.setdefault(mat,[]).append(o)
 for mat,items in groups.items():
  b.ops.object.select_all(action='DESELECT')
  for ob in items:ob.select_set(True)
  b.context.view_layer.objects.active=items[0]
  if len(items)>1:b.ops.object.join()
  o=items[0];o.name='Rack_'+mat.name
 b.ops.object.select_all(action='DESELECT')
 for o in s.objects:
  if o.type=='MESH' and (o not in bg or o.name in tools or o.name.startswith(('Chân giá','Giá mẫu','Rack_'))):o.select_set(True)
 b.ops.export_scene.gltf(filepath=str(out/'gia.glb'),export_format='GLB',use_selection=True,export_yup=True,export_materials='EXPORT',export_image_format='JPEG',export_image_quality=86)
 b.ops.object.select_all(action='DESELECT')
export_tools()

water=get('Nước');W=water.active_material;bs=W.node_tree.nodes.get('Principled BSDF')
bs.inputs['Alpha'].default_value=1;bs.inputs['Roughness'].default_value=.133
bs.inputs['Base Color'].default_value=(.024,.098,.108,1)
bs.inputs['Metallic'].default_value=.36
for q in W.node_tree.nodes:
 if q.type=='BUMP':q.inputs['Strength'].default_value=.76;q.inputs['Distance'].default_value=.118
 if q.type=='TEX_NOISE':q.inputs['Scale'].default_value=2.8
# Ánh sáng ban ngày, một nguồn nắng xiên và ánh trời tán xạ.
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=.25
for ob in s.objects:
 if ob.type=='LIGHT' and ob.data.type=='SUN':
  ob.data.color=(1,.923,.838);ob.data.energy=3.68;ob.data.angle=.052
  ob.rotation_euler=V((.82,.36,-.93)).to_track_quat('-Z','Y').to_euler()
for q in s.world.node_tree.nodes:
 if q.type=='BACKGROUND':
  q.inputs['Strength'].default_value=.68 if q.name=='Background' else 1.18
# Trời xám xanh, tạo độ sâu khí quyển theo hướng nhìn
tree=s.world.node_tree
for n in list(tree.nodes):
 if n.type=='TEX_ENVIRONMENT' and 'kloofendal' in n.image.name:
  for l in list(n.outputs[0].links):
   sock=l.to_socket
   tint=tree.nodes.new('ShaderNodeMixRGB');tint.blend_type='MIX';tint.inputs[0].default_value=.42;tint.inputs[2].default_value=(.51,.755,1,1)
   tree.links.new(n.outputs[0],tint.inputs[1]);tree.links.new(tint.outputs[0],sock)
bs.inputs['Roughness'].default_value=.105
bs.inputs['Metallic'].default_value=.08
bs.inputs['Base Color'].default_value=(.016,.057,.068,1)
for node in W.node_tree.nodes:
 if node.type=='BUMP':node.inputs['Strength'].default_value=.59;node.inputs['Distance'].default_value=.095
 if node.type=='TEX_NOISE':node.inputs['Scale'].default_value=2.65;node.inputs['Detail'].default_value=3.2
 if node.type=='VECT_MATH':node.inputs[1].default_value=(.54,1.2,1)
# Thay đổi sắc độ theo độ gợn sóng, giữ phản chiếu của vỏ tàu.
wt=W.node_tree
macro=wt.nodes.new('ShaderNodeTexNoise');macro.inputs['Scale'].default_value=.18;macro.inputs['Detail'].default_value=3.8
wt.links.new(next(o for o in wt.nodes if o.type=='NEW_GEOMETRY').outputs['Position'],macro.inputs[0])
ramp=wt.nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.17;ramp.color_ramp.elements[0].color=(.012,.041,.061,1)
ramp.color_ramp.elements[1].position=.79;ramp.color_ramp.elements[1].color=(.041,.103,.117,1)
wt.links.new(macro.outputs[0],ramp.inputs[0]);wt.links.new(ramp.outputs[0],bs.inputs['Base Color'])
# Ngả xanh phần cỏ, mờ dần mặt nước ở khoảng cách xa.
for ob in s.objects:
 if ob.name.startswith('Coast_'):
  m=ob.active_material
  links=m.node_tree.links
  rgbin=m.node_tree.nodes.get('Principled BSDF').inputs['Base Color']
  old=rgbin.links[0].from_socket
  node=m.node_tree.nodes.new('ShaderNodeMixRGB')
  node.blend_type='MULTIPLY';node.inputs[0].default_value=1;node.inputs[2].default_value=(.21,.56,.46,1)
  links.new(old,node.inputs[1]);links.new(node.outputs[0],rgbin)
cam=wt.nodes.new('ShaderNodeCameraData')
fade=wt.nodes.new('ShaderNodeMapRange')
fade.inputs['From Min'].default_value=94;fade.inputs['From Max'].default_value=210
fade.inputs['To Max'].default_value=.47
wt.links.new(cam.outputs['View Distance'],fade.inputs['Value'])
bs.inputs['Emission Color'].default_value=(.49,.68,.82,1)
wt.links.new(fade.outputs[0],bs.inputs['Emission Strength'])

base.data.sensor_fit='HORIZONTAL'
base.data.angle=math.radians(33)
direction=V((-.47,-1,.155))
base.location=V((-.55,-1.2,2.52))+direction.normalized()*(20.2/(2*math.tan(base.data.angle/2)))
base.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
s.render.filepath=str(out/'toan_canh.png')
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(out/'Ben_bao_tri.blend'),compress=True)
