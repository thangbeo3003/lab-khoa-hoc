"""Dựng tàu cá vỏ thép và thiết bị bến bằng mét. Sau -- truyền .blend, .glb và thư mục nguồn Poly Haven."""
import gzip
import json
import math
import struct
import sys
from collections import defaultdict
from pathlib import Path
import bpy
import bmesh
import numpy as np
from mathutils import Vector

blend, glb, source = map(Path, sys.argv[sys.argv.index('--')+1:])
for dest in (blend, glb):
    dest.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
rng = np.random.default_rng(1203)

def linear(c):
    c = c/255
    return np.where(c<.04045, c/12.92, ((c+.055)/1.055)**2.4)

def material(name, color, rough=.72, metal=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    values=linear(np.array(list(bytes.fromhex(color))))
    rgba=(*values,1)
    m.diffuse_color=rgba
    shader.inputs['Base Color'].default_value=rgba
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    return m

hull=material('Sơn tàu bạc màu','425861',.64,.24)
steel=material('Thép trần','94a2a4',.4,.63)
navy=material('Viền sơn lam lục','1e4357',.43,.19)
ivory=material('Buồng lái sơn ngà','ebebdc',.62,.035)
wood=material('Gỗ tếch bạc màu','91765b')
rubber=material('Cao su đệm va','232829',.90)
rope=material('Dây neo gai','918365',.9)
glass=material('Kính buồng lái','ffffff',.125,.27)
brass=material('Đồng xỉn','aa8759',.5,.54)
red=material('Phao cứu sinh','c54824')
net=material('Lưới đánh cá','375756',.97)
rust=material('Thép nâu ôxy hoá','834b39')
ochre=material('Thép tời sơn cũ','bc893f',.58,.21)
concrete=material('Bê tông gờ kè','86857a',.89)
quayTop=material('Bê tông mặt bến','a39f90',.89)
wetWall=material('Bê tông vùng triều','414439',.91)
roof=material('Tôn mái cũ','65716b',.68,.39)
pale=material('Vôi và vải bạt','d9d7c9')
scratch=material('Mép sơn vỡ','966849')
water=material('Nước cảng','315966',.24)
water_tree=water.node_tree
water_bsdf=water_tree.nodes.get('Principled BSDF')
water_bsdf.inputs['IOR'].default_value=1.333
position=water_tree.nodes.new('ShaderNodeNewGeometry')
stretch=water_tree.nodes.new('ShaderNodeVectorMath')
stretch.operation='MULTIPLY'
stretch.inputs[1].default_value=(.36,1.16,1)
water_tree.links.new(position.outputs['Position'],stretch.inputs[0])
disturbance=water_tree.nodes.new('ShaderNodeTexNoise')
disturbance.inputs['Scale'].default_value=2.5
disturbance.inputs['Detail'].default_value=2.2
water_tree.links.new(stretch.outputs['Vector'],disturbance.inputs['Vector'])
water_bump=water_tree.nodes.new('ShaderNodeBump')
water_bump.inputs['Strength'].default_value=.29
water_bump.inputs['Distance'].default_value=.046
water_tree.links.new(disturbance.outputs['Fac'],water_bump.inputs['Height'])
water_tree.links.new(water_bump.outputs['Normal'],water_bsdf.inputs['Normal'])

# Gộp các chi tiết cùng vật liệu theo nhóm để giảm draw call trên web.
batches=defaultdict(lambda: [[],[]])
group='Ship'
def geom(mat, vertices, faces, part=None):
    pts,polys=batches[(part or group,mat)]
    offset=len(pts)
    pts.extend(vertices)
    polys.extend(tuple(offset+i for i in face) for face in faces)

def box(mat,x,y,z,w,h,d,part=None):
    pts=[(x+a*w/2,y+b*h/2,z+c*d/2) for a,b,c in
         [(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1),(-1,1,-1),(1,1,-1),(1,1,1),(-1,1,1)]]
    geom(mat,pts,[(0,1,2,3),(4,7,6,5),(3,2,6,7),(0,4,5,1),(1,5,6,2),(0,3,7,4)],part)

def tube(mat,a,b,r,r2=None,n=10):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    side=axis.cross(Vector((0,1,0)) if abs(axis.y)<.95 else Vector((1,0,0))).normalized()
    up=axis.cross(side)
    pts=[]
    for center,rad in [(a,r),(b,r if r2 is None else r2)]:
        pts.extend(tuple(center+rad*(side*math.cos(q*math.tau/n)+up*math.sin(q*math.tau/n))) for q in range(n))
    geom(mat,pts,[tuple(reversed(range(n))),tuple(range(n,2*n))]+
         [(q,(q+1)%n,(q+1)%n+n,q+n) for q in range(n)])

def ring(mat,center,u,v,r,thickness,n=24):
    o,u,v=map(Vector,(center,u,v))
    pts=[o+r*(u*math.cos(k*math.tau/n)+v*math.sin(k*math.tau/n)) for k in range(n)]
    for i in range(n):tube(mat,pts[i-1],pts[i],thickness,n=6)

def cable(mat,points,r):
    for a,b in zip(points,points[1:]):tube(mat,a,b,r,n=7)

# Biên dạng dùng Y hướng lên như trong bài. Khi tạo mesh mới đổi sang Z hướng lên của Blender.
stations=[(-8,.78,-.74,1.75),(-7.7,1.45,-1.16,1.68),(-7.0,1.82,-1.42,1.64),
          (-5.4,2.02,-1.65,1.59),(-2.7,2.09,-1.68,1.48),(.8,2.06,-1.64,1.47),
          (3.3,1.95,-1.51,1.55),(4.9,1.68,-1.32,1.68),(6.2,1.29,-1.04,1.84),
          (7.4,.75,-.74,2.05),(8.5,.04,.08,2.32)]
def hull_sections(stops,segments):
    dense=[]
    for i,(a,b) in enumerate(zip(stops,stops[1:])):
        before=stops[max(0,i-1)]
        after=stops[min(len(stops)-1,i+2)]
        for n in range(segments):
            t=n/segments
            curve=lambda v1,v2,v3,v4: v2+.5*t*(v3-v1+t*(2*v1-5*v2+4*v3-v4+t*(3*v2-3*v3+v4-v1)))
            dense.append((a[0]+t*(b[0]-a[0]),*(curve(before[j],a[j],b[j],after[j]) for j in range(1,4))))
    return [*dense,stops[-1]]

profiles=[]
for x,b,k,sheer in hull_sections(stations,4):
    half=[(x,sheer,b),(x,.27,b*.95),(x,k*.62,b*.76),(x,k,b*.22)]
    profiles.append(half+[(x,y,-z) for x,y,z in reversed(half)])
for a,b in zip(profiles,profiles[1:]):
    for j in range(7):geom(hull,[a[j],b[j],b[j+1],a[j+1]],[(3,2,1,0)],'Hull')
    geom(wood,[a[0],a[-1],b[-1],b[0]],[(3,2,1,0)])
for a,b in zip(profiles[::2],profiles[2::2]):
    for j in (0,7):
        tube(navy,a[j],b[j],.073)
        for lift in (.27,.54):
            tube(steel,(a[j][0],a[j][1]+lift,a[j][2]),(b[j][0],b[j][1]+lift,b[j][2]),.019)
        tube(ivory,a[j],(a[j][0],a[j][1]+.55,a[j][2]),.026)
        tube(rubber,(a[j][0],a[j][1]-.23,a[j][2]*.993),(b[j][0],b[j][1]-.23,b[j][2]*.993),.052)
for end in [profiles[0],profiles[-1]]:geom(hull,end,[tuple(range(8))],'Hull')
stations=hull_sections(stations,4)

# Nhà lái có cửa sổ ở hai bên và mặt trước, mái đua, ăng-ten, đèn hành trình.
box(ivory,-3.6,2.10,0,3.95,1.23,3.10)
box(navy,-3.58,2.76,0,4.17,.14,3.32)
cabin_outline=[(-5.02,2.77),(-1.84,2.77),(-2.14,3.69),(-4.92,3.69)]
cabin_pts=[(x,y,z) for z in (-1.345,1.345) for x,y in cabin_outline]
geom(ivory,cabin_pts,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(3,7,6,2),(0,4,7,3),(1,2,6,5)])
box(navy,-3.55,3.73,0,3.22,.10,2.95)
for side in (-1,1):
    for k in range(4):
        x=-4.66+k*.76
        box(wood,x,3.28,side*1.355,.66,.57,.045)
        box(glass,x,3.28,side*1.381,.56,.47,.024)
    for k in range(3):
        x=-4.95+k*.81
        box(navy,x,2.17,side*1.56,.56,.47,.045)
        box(glass,x,2.18,side*1.59,.45,.37,.024)
    box(wood,-2.02,2.12,side*1.56,.59,1.09,.04)
    box(glass,-2.02,2.36,side*1.59,.39,.37,.024)
    ring(red,(-3.98,2.12,side*1.64),(1,0,0),(0,1,0),.24,.068)
    for x in (-4.22,-3.74):box(pale,x,2.12,side*1.64,.09,.11,.13)
for i in range(3):
    z=(i-1)*.78
    for mat,lower,upper,half,offset in [(wood,2.98,3.55,.36,.015),(glass,3.04,3.49,.30,.025)]:
        x1=-1.84-(lower-2.77)*.30/.92+offset
        x2=-1.84-(upper-2.77)*.30/.92+offset
        geom(mat,[(x1,lower,z-half),(x1,lower,z+half),(x2,upper,z+half),(x2,upper,z-half)],[(3,2,1,0)])
tube(rubber,(-5.34,2.74,-.77),(-5.43,4.15,-.77),.155)
tube(ivory,(-3.51,3.78,0),(-3.51,4.62,0),.074,.04)
box(pale,-3.51,4.52,0,1.27,.12,.18)
tube(steel,(-4.44,3.78,.77),(-4.48,5.06,.77),.013)
for x in (-2.03,-2.49):tube(steel,(x,1.54,1.65),(x,2.83,1.65),.026)
for y in np.arange(1.68,2.84,.22):tube(steel,(-2.03,y,1.65),(-2.49,y,1.65),.025)
box(navy,3.6,1.71,0,2.95,.25,2.12)
box(wood,3.6,1.88,0,2.86,.10,2.07)
for x in np.arange(2.3,5.01,.26):box(rust,x,1.938,0,.012,.008,2.04)
# Cột buồm, tang tời và dây giằng của tàu đánh cá.
tube(ochre,(.25,1.48,0),(.13,5.78,0),.13,.073)
tube(ochre,(.16,4.85,0),(.16,4.85,1.48),.062)
tube(ochre,(.22,2.15,0),(3.88,3.34,0),.079,.052)
cable(steel,[(.13,5.65,0),(3.88,3.34,0),(3.88,2.56,0)],.015)
for side in (-1,1):
    tube(steel,(.13,5.55,0),(-.98,1.58,side*1.83),.017)
    tube(steel,(.13,5.55,0),(5.65,1.84,side*1.04),.013)
tube(net,(-.12,2.03,-.75),(-.12,2.03,.75),.37,n=22)
for z in np.arange(-.73,.75,.09):ring(rope,(-.12,2.03,z),(1,0,0),(0,1,0),.37,.019,20)
for z in (-.81,.81):tube(navy,(-.12,2.03,z-.05),(-.12,2.03,z+.05),.45,n=22)
for x in (-6.2,6.55):
    for z in (-.72,.72):
        tube(steel,(x,1.87,z),(x,2.10,z),.085)
        tube(steel,(x-.17,2.10,z),(x+.17,2.10,z),.065)
# Các lớp tại vết tróc đi theo tấm vỏ ngay dưới đường nước.
def hull_surface(x,y):
    left,right=next((a,b) for a,b in zip(stations,stations[1:]) if a[0]<=x<=b[0])
    t=(x-left[0])/(right[0]-left[0])
    def side(station):
        _,breadth,keel,_=station
        f=(y-.27)/(keel*.62-.27)
        return breadth*(.95+(.76-.95)*f)
    return (1-t)*side(left)+t*side(right)

patch_x,patch_y=-4.34,-.22
patch=(patch_x,patch_y,hull_surface(patch_x,patch_y))
patch_layers={'ChippedPrimer':.009,'SteelWitness':.015,'RustWitness':.021}
def witness(mat,name,rx,ry,dz):
    x,y,z=patch
    pts=[(x,y,z+dz)]
    for i in range(32):
        a=i*math.tau/32
        bump=1+.10*math.sin(7*a)+.06*math.cos(11*a)
        dy=ry*bump*math.sin(a)
        px,py=x+rx*bump*math.cos(a),y+dy
        pts.append((px,py,hull_surface(px,py)+dz))
    geom(mat,pts,[(0,i+1,(i+1)%32+1) for i in range(32)],name)
witness(scratch,'ChippedPrimer',.57,.23,patch_layers['ChippedPrimer'])
witness(steel,'SteelWitness',.53,.194,patch_layers['SteelWitness'])
witness(rust,'RustWitness',.526,.191,patch_layers['RustWitness'])

group='Port'
# Mái che phân loại ở cuối bến, mở về phía tuyến xe đẩy.
shed_x,shed_z=10.60,8.10
for x in (7.55,10.60,13.65):
    for z in (6.66,9.48):
        box(steel,x,2.63,z,.11,3.22,.11)
    tube(steel,(x,4.15,6.55),(x,4.45,8.10),.055,n=6)
    tube(steel,(x,4.45,8.10),(x,4.15,9.64),.055,n=6)
roof_outline=[(7.25,4.12,6.42),(13.90,4.12,6.42),(13.90,4.53,shed_z),(7.25,4.53,shed_z),
              (7.25,4.12,9.74),(13.90,4.12,9.74)]
geom(roof,roof_outline,[(0,1,2,3),(3,2,5,4)])
box(concrete,shed_x,2.30,9.53,6.17,2.56,.21)
tube(steel,(7.34,4.13,6.52),(13.82,4.13,6.52),.037,n=8)
for x in (8.54,12.28):
    box(steel,x,1.89,8.88,1.64,.07,.66)
    for dx in (-.71,.71):
        for z in (8.63,9.13):
            box(steel,x+dx,1.46,z,.05,.86,.05)

# Hai dây neo vào đúng bích trên boong và cọc bờ. Đệm va treo sát mặt kè.
for x in (-2.30,1.45,4.35):
    ring(rubber,(x,.52,2.48),(1,0,0),(0,1,0),.25,.081,n=16)
    for dx in (-.12,.12):tube(rope,(x+dx,1.038,2.64),(x+dx,.70,2.46),.015,n=6)
for x,shore in [(-6.2,-9.1),(6.55,9.0)]:
    cable(rope,[(x,2.10,.72),(x+(shore-x)*.35,1.47,1.46),(x+(shore-x)*.72,1.13,2.30),(shore,1.26,2.96)],.027)
for i in range(5):ring(rope,(5.92,1.047+i*.036,5.65),(1,0,0),(0,0,1),.34,.031)
box(wood,3.7,1.33,5.98,1.08,.095,.62)
for x in (3.36,4.04):
    for z in (5.62,6.34):tube(rubber,(x,1.18,z-.045),(x,1.18,z+.045),.15,n=16)
for z in (5.68,6.28):cable(steel,[(4.18,1.33,z),(4.30,1.99,z)],.033)
tube(steel,(4.30,1.99,5.68),(4.30,1.99,6.28),.033)
for x in (-9.1,9.0):
    tube(rubber,(x,1.01,2.96),(x,1.33,2.96),.13,.10,n=12)
    tube(rubber,(x,1.26,2.96),(x,1.33,2.96),.16,n=12)

# Y đứng, Z hướng ra máy. Cầu dịch vụ hở đầu, neo đuôi độc lập.
group='Quay'
a,b=-3.62,49
box(concrete,25,0,16,40,2,27)
box(quayTop,25,1.003,16,40,.024,27)
box(wetWall,25,.042,2.48,40,.65,.04)
box(concrete,25,.8,4.7,40,.42,4.4)
for x in [-3.37,.1,3.45]:
 for z in (2.83,6.87):
  tube(wetWall,(x,-2,z),(x,.51,z),.215,n=12)
  tube(concrete,(x,.31,z),(x,.89,z),.212,n=12)
  tube(rubber,(x,.52,z),(x,.64,z),.233,n=12)
 box(steel,x,.802,4.82,.21,.272,4.83)
for z in [2.45,3.94,5.29,7.15]:
 box(navy,.74,.85,z,8.75,.242,.19)
 box(steel,.74,.737,z,8.76,.035,.23)
for j in range(27):
 z=2.46+j*.18
 box(wood,.69,.978,z,8.62,.074,.172)
 for x in [-3.42,.1,3.48]:tube(steel,(x,1.012,z),(x,1.018,z),.014,n=6)
box(navy,-3.617,.914,4.816,.095,.207,4.9)
box(ochre,-3.56,1.019,4.82,.065,.014,4.83)
for z in (3.07,5.02,6.74):
 ring(rubber,(-3.75,.63,z),(0,0,1),(0,1,0),.274,.085,n=18)
 for a in [-.1,.1]:tube(rope,(-3.48,1.02,z+a),(-3.74,.88,z+a),.016,n=6)
for x in [-3.52,-1.5,.5,2.5,4.65]:
 tube(navy,(x,1,7.2),(x,2,7.2),.033)
 box(steel,x,1.025,7.2,.127,.05,.136)
for y in (1.5,2):tube(steel,(-3.52,y,7.2),(4.65,y,7.2),.031)
for x in [-9.1,9.0]:
 tube(wetWall,(x,-2,2.96),(x,.5,2.96),.26)
 tube(wood,(x,.35,2.96),(x,1.04,2.96),.26)
 for y in [.52,.77,1.03]:tube(rubber,(x,y-.04,2.96),(x,y+.04,2.96),.27)
for x in [-3.12,-2.76]:
 cable(steel,[(x,1.03,2.88),(x,1.26,2.75),(x,1.26,2.39),(x,-.5,2.39)],.024)
for y in np.arange(-.42,1.1,.27):tube(steel,(-3.12,y,2.39),(-2.76,y,2.39),.022)
# Cần nâng cụm máy, bệ quay và pa lăng trên kè
group='Port'
for y,r,h,m in [(1,.42,.12,steel),(1.12,.32,.32,navy),(1.44,.24,.14,ochre),(1.58,.172,3.81,navy),(5.39,.218,.27,ochre)]:
 tube(m,(5.97,y,3.62),(5.97,y+h,3.62),r,n=16)
for j in range(8):
 a=j*math.pi/4
 tube(steel,(5.97,1.38,3.62),(5.97+.37*math.cos(a),1.08,3.62+.37*math.sin(a)),.031)
for y in [4.72,4.99]:box(ochre,4.55,y,3.62,3.58,.055,.26)
box(ochre,4.55,4.85,3.62,3.58,.22,.065)
for x in [3.02,4.74]:tube(steel,(x,5,3.62),(5.97,5.61,3.62),.036)
box(navy,3.18,4.66,3.62,.38,.22,.34)
for x in [3.11,3.25]:tube(rubber,(x,4.6,3.62),(x,3.16,3.62),.012)
box(ochre,3.18,3.16,3.62,.21,.26,.12)
cable(steel,[(3.18,3.06,3.62),(3.18,2.86,3.62),(3.07,2.79,3.62),(2.99,2.83,3.62),(2.99,2.89,3.62)],.025)
for x in [-2.6,1.2,3.4]:
 ring(rubber,(x,.82,2.32),(1,0,0),(0,1,0),.238,.074,n=16)
# Cảng đối diện
group='Harbour'
tile=material('Ngói cũ','995c47')
mist=material('Vôi bạc','afbabb')
box(concrete,33,.05,-78,151,1.34,13)
for i in range(26):
 if i in (2,6,7,9,10,13,14,17,20,22):continue
 x=-35+i*5.63
 z=-79-rng.random()*2
 h=1.5+rng.random()*1.87
 wall=[mist,ivory,steel,pale][i%4]
 box(wall,x,.73+h*.5,z,4.91,h,4.1)
 for j in range(4):box(glass,x-1.89+1.22*j,h+.048,z+2.06,.76,.69,.035)
 for sign in (-1,1):
  geom(wall,[(x+sign*2.45,h+.73,z+q) for q in [-2.08,2.08]]+[(x+sign*2.45,h+1.6,z)],[(0,1,2) if sign<0 else (2,1,0)])
 for side in (-1,1):
  geom([tile,roof,navy,roof][i%4],[(x+a, .73+h+b,z+c*side) for a,b,c in [(-2.57,0,2.32),(2.57,0,2.32),(2.57,.87,0),(-2.57,.87,0)]],[(0,1,2,3) if side>0 else (3,2,1,0)])
for i in range(26):
 x=-20+4.62*i
 tube(wood,(x,-.5,-71.7),(x,1.1,-71.7),.13,n=6)
 if i%5==0:
  tube(steel,(x,.3,-71.7),(x,5.1,-71.7),.082,n=6)
  box(ivory,x,5.1,-71.7,1.27,.23,.44)
for j,(x,z) in enumerate([(-22,-16),(-10,-42),(0,-57),(28,-49),(39,-38),(46,-43)]):
 m=[navy,red,steel][j%3]
 path=[(-3.7,.62),(-2.8,1.06),(1.6,1.07),(3.45,.59),(4.25,0),(3.45,-.59),(1.6,-1.07),(-2.8,-1.06),(-3.7,-.62)]
 for y,h,k,l,c in [(-.27,1,.72,1,m),(.73,.13,1,1.02,pale),(.86,.14,1.02,1.03,m)]:
  geom(c,[(x+a*t,y+b+max(0,a-1.4)*.105,z+d*t) for b,t in [(0,k),(h,l)] for a,d in path],[(i,(i+1)%9,(i+1)%9+9,i+9) for i in range(9)]+[tuple(range(9,18))])
 box(ivory,x-1.59,1.5,z,2.05,1.26,1.76)
 box(glass,x-1.59,1.85,z,1.87,.38,1.78)
 box(m,x-1.59,2.16,z,2.4,.121,2.09)
 tube(ochre,(x,.93,z),(x,4.47,z),.063,.029,n=6)
 cable(rope,[(x-3,1,z),(x,4.38,z),(x+3.69,1.34,z)],.014)
 tube(wood,(x,2.86,z),(x+2,2.86,z),.037,n=6)
for x,z in [(-11,-18),(-7,-19),(8,-25),(12,-31)]:
 tube(red,(x,-.1,z),(x,.26,z),.23,.12,n=10)
 tube(ivory,(x,.24,z),(x,.37,z),.12,.07,n=10)

for i in range(7):
 x=2.57
 ring(rope,(x,1.035+i*.034,5.46),(1,0,0),(0,0,1),.315,.025,16)
for x in [-3.36,1.9]:
 tube(navy,(x,1.01,6.38),(x,1.28,6.38),.094,.087)
 tube(navy,(x-.18,1.28,6.38),(x+.18,1.28,6.38),.059)
for i in range(4):
 y=1.18+i*.17
 box(wood,1.96,y,3.92,1.33,.053,.81)
 for u in [-.58,.58,0]:box(wood,1.96+u,y-.091,3.92,.119,.127,.81)
for x in [.91,1.5]:
 tube(navy,(x,1.015,4.28),(x,1.79,4.28),.258,n=20)
 for y in [1.037,1.31,1.55,1.79]:tube(steel,(x,y,4.28),(x,y+.031,4.28),.266,n=20)
 tube(ochre,(x,1.639,4.28),(x,1.692,4.28),.26,n=20)
for x in [-6.6,-1.25,.05]:
 ring(rubber,(x,1.22,2.095 if x>-6 else 1.96),(1,0,0),(0,1,0),.246,.08,n=20)
 for a in [-.126,.126]:tube(rope,(x+a,1.477,2.095 if x>-6 else 1.96),(x+a,2.05,1.91 if x>-6 else 1.75),.011,n=7)
group='Coast'
# Mô phỏng đường bờ vùng Quy Nhơn ở xa. Cao độ và bề rộng được nén cho góc học.
with gzip.open(source/'N13E109.hgt.gz','rb') as tile:
    samples=np.frombuffer(tile.read(),dtype='>i2')
side=math.isqrt(len(samples))
heights=samples.reshape(side,side)
latitudes=np.linspace(13.752,13.853,36)
longitudes=np.linspace(109.211,109.339,56)
relief=heights[np.ix_(np.rint((14-latitudes)*(side-1)).astype(int),
                      np.rint((longitudes-109)*(side-1)).astype(int))]
relief=np.maximum(0,relief)
coast=material('Địa hình bờ Quy Nhơn','607972',.96)
coast_tree=coast.node_tree
vertex_tint=coast_tree.nodes.new('ShaderNodeVertexColor')
vertex_tint.layer_name='DiaMao'
coast_tree.links.new(vertex_tint.outputs['Color'],coast_tree.nodes.get('Principled BSDF').inputs['Base Color'])
rows,columns=relief.shape
for _ in range(3):
    edge=np.pad(relief.astype(float),1,mode='edge')
    relief=(edge[1:-1,1:-1]*4+edge[:-2,1:-1]+edge[2:,1:-1]+edge[1:-1,:-2]+edge[1:-1,2:])/8
elevations=relief*.044-.62
points=[(-75+295*i/(columns-1),elevations[j,i],-96-108*j/(rows-1)) for j in range(rows) for i in range(columns)]
faces=[]
for j in range(rows-1):
    for i in range(columns-1):
        if np.max(elevations[j:j+2,i:i+2])<=0:
            continue
        a=j*columns+i
        faces.append((a,a+1,a+columns+1,a+columns))
geom(coast,points,faces)
# Tô vân vỏ tàu theo UV: đường ghép tấm, sơn phai và vệt gỉ cũ phía trên đường nước.
w,h=2048,1024
u,v=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
def noise(nx,ny):
    samples=rng.random((ny,nx))
    xs=u[0]*(nx-1); ys=v[:,0]*(ny-1)
    a=np.array([np.interp(xs,np.arange(nx),r) for r in samples])
    return np.array([np.interp(ys,np.arange(ny),r) for r in a.T]).T
broad=noise(31,13);grain=rng.random((h,w));fine=noise(197,89)
height=v*4.25-1.75
rgb=np.empty((h,w,3))
for i,(top,under) in enumerate(zip((28,67,96),(118,45,32))):
    rgb[:,:,i]=np.where(height>.20,top,under)
stripe=(height>1.12)&(height<1.23)
rgb[stripe]=[219,206,163]
rgb+=(broad[:,:,None]-.5)*29+(grain[:,:,None]-.5)*17+(fine[:,:,None]-.5)*13
seam=(np.minimum((u*10+np.floor(v*5)*.42)%1,1-(u*10+np.floor(v*5)*.42)%1)<.007)|(np.minimum((v*5)%1,1-(v*5)%1)<.014)
rgb[seam]*=.76
streak=np.clip((noise(369,6)*.68+fine*.18+broad*.14-.684)*7,0,.79)*(height>.23)*np.clip(1.25-height*.11,0,1)
rgb=rgb*(1-streak[:,:,None])+np.array([126,62,32])*streak[:,:,None]
mottle=np.clip((fine*.42+broad*.40+grain*.18-.73)*4,0,.46)
rgb=rgb*(1-mottle[:,:,None])+np.array([162,143,116])*mottle[:,:,None]
# Vệt bám, bạc sơn và đường hàn trên vỏ tàu.
salt=np.exp(-((height-.11+.035*(fine-.5))/.105)**2)
rgb*=1-.46*salt[:,:,None]
rgb+=((noise(1200,5)-.5)*13)[:,:,None]
stain=np.clip((.65*noise(893,7)+.35*fine-.685)*5,0,.76)*(height>.26)*(height<1.51)
rgb=rgb*(1-stain[:,:,None])+np.array([104,55,33])*stain[:,:,None]
rgb*=1-.39*np.exp(-((height-1.405)/.061)**2)[:,:,None]
rgb *= (1-.16*np.clip((broad*.43+grain*.37+fine*.2-.6)*5,0,1))[:,:,None]
rgb*=1-.19*np.clip(1-height/.6,0,1)[:,:,None]
rgba=np.ones((h,w,4),np.float32);rgba[:,:,:3]=np.clip(rgb/255,0,1)
img=bpy.data.images.new('Sơn thép và vệt nước cũ',width=w,height=h,alpha=False)
img.pixels.foreach_set(rgba.ravel());img.pack()
nodes=hull.node_tree.nodes
tex=nodes.new('ShaderNodeTexImage');tex.image=img
hull.node_tree.links.new(tex.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
# Vân mặt sàn và vết tróc được đóng gói vào GLB, dùng được cả trong Blender lẫn web.
def surface_image(mat,name,colors):
    height,width=colors.shape[:2]
    pixels=np.ones((height,width,4),np.float32);pixels[:,:,:3]=np.clip(colors/255,0,1)
    im=bpy.data.images.new(name,width=width,height=height,alpha=False)
    im.pixels.foreach_set(pixels.ravel());im.pack()
    tree=mat.node_tree;node=tree.nodes.new('ShaderNodeTexImage');node.image=im
    tree.links.new(node.outputs['Color'],tree.nodes.get('Principled BSDF').inputs['Base Color'])
gr=grain[:256,:512]
wave=np.sin(np.arange(256)[:,None]*.71+np.sin(np.arange(512)[None,:]*.016)*1.9)
board=np.array([114,94,75])+(wave*7+(gr-.5)*32+(broad[:256,:512]-.5)*24+(noise(11,438)[:256,:512]-.5)*36+np.repeat(rng.uniform(-20,18,8),32)[:,None])[:,:,None]
board[::32]*=.39
surface_image(wood,'Thớ ván',board)
def source_image(group,suffix,non_color=False):
    path=source/group/(group+'_'+suffix)
    img=bpy.data.images.load(str(path),check_existing=True)
    if non_color:
        img.colorspace_settings.name='Non-Color'
    img.pack()
    return img

def pbr_maps(mat,group,normal_strength,base_color=True,uv_name=None):
    tree=mat.node_tree
    shader=tree.nodes.get('Principled BSDF')
    uv=None
    if uv_name:
        uv=tree.nodes.new('ShaderNodeUVMap')
        uv.uv_map=uv_name
    for suffix,socket in [('diff','Base Color'),('rough','Roughness'),('nor_gl','Normal')]:
        if socket=='Base Color' and not base_color:
            continue
        node=tree.nodes.new('ShaderNodeTexImage')
        node.image=source_image(group,suffix+'_1k.jpg',socket!='Base Color')
        if uv is not None:
            tree.links.new(uv.outputs['UV'],node.inputs['Vector'])
        if socket=='Normal':
            normal=tree.nodes.new('ShaderNodeNormalMap')
            normal.inputs['Strength'].default_value=normal_strength
            tree.links.new(node.outputs['Color'],normal.inputs['Color'])
            tree.links.new(normal.outputs['Normal'],shader.inputs[socket])
        else:
            tree.links.new(node.outputs['Color'],shader.inputs[socket])

pbr_maps(hull,'rusty_painted_metal',.30,base_color=False,uv_name='Vân thép')
pbr_maps(roof,'corrugated_iron',.75)
for surface in (concrete,quayTop,wetWall):
    pbr_maps(surface,'concrete_floor',.65,base_color=surface is not wetWall)
exposed=material('Thép ở vết tróc','919c98',.51,.46)
brushed=np.array([156,161,161])+((gr-.5)*28+wave*6+(broad[:256,:512]-.5)*48)[:,:,None]
surface_image(exposed,'Thép xước',brushed)
pitted=material('Gỉ mới trong vết tróc','975136',.94)
ox=np.array([136,61,31])+((fine[:256,:512]-.5)*65+(gr-.5)*34)[:,:,None]
# Vân bề mặt CC0 từ kho của dự án
def surface_file(m,path,channel='Base Color'):
    tree=m.node_tree
    im=bpy.data.images.load(str(path),check_existing=True)
    if channel!='Base Color':im.colorspace_settings.name='Non-Color'
    im.pack()
    tex=tree.nodes.new('ShaderNodeTexImage');tex.image=im
    dest=tree.nodes.get('Principled BSDF').inputs[channel]
    if channel=='Normal':
        node=tree.nodes.new('ShaderNodeNormalMap');node.inputs['Strength'].default_value=.78
        tree.links.new(tex.outputs[0],node.inputs['Color']);tree.links.new(node.outputs[0],dest)
    else:tree.links.new(tex.outputs[0],dest)
root=source.parents[1]
rust_dir=root/'kho_sa_ban_20261213/goc/rust_coarse_01'
surface_file(pitted,rust_dir/'Diffuse.jpg')
surface_file(pitted,rust_dir/'nor_gl.jpg','Normal')
surface_file(coast,root/'blender_boi_canh_lo_cao/nguon_poly_haven/grass_ground_diffuse.jpg')
# Lớp phản quang kính buồng lái, đậm hơn ở chân cửa kính.
vglass=np.linspace(0,1,128)[:,None,None]
glaze=np.array([17,34,39])+(np.array([50,79,94])-np.array([17,34,39]))*vglass**1.4
glaze=np.repeat(glaze,128,axis=1)
glaze[45:48]*=1.11
surface_image(glass,'Kính phản chiếu bầu trời',glaze)

for mat in (navy,steel,ochre,ivory):pbr_maps(mat,'rusty_painted_metal',.27,False)
assets=[]
for (name,mat),(pts,faces) in batches.items():
    objname=name if name in ('Hull','SteelWitness','RustWitness','ChippedPrimer') else name+'_'+mat.name
    mesh=bpy.data.meshes.new(objname)
    mesh.from_pydata([(x,-z,y) for x,y,z in pts],[],faces)
    mesh.materials.append(exposed if name=='SteelWitness' else pitted if name=='RustWitness' else mat)
    if mat==hull:
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0002)
        bmesh.ops.triangulate(bm,faces=list(bm.faces))
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        for face in bm.faces:
            face.smooth=abs(face.normal.x)<.89
        bm.to_mesh(mesh)
        bm.free()
        uv=mesh.uv_layers.new()
        detail=mesh.uv_layers.new(name='Vân thép')
        for face in mesh.polygons:
            for index in face.loop_indices:
                x,z,y=mesh.vertices[mesh.loops[index].vertex_index].co
                end=abs(face.normal.x)>.98
                bottom=abs(face.normal.z)>.84
                u=z if end else x
                v=z if bottom and not end else y
                uv.data[index].uv=((x+8.1+(z if end else 0))/16.7,(v+1.75)/4.25)
                detail.data[index].uv=(u/2.2,v/2.2)
    elif mat==glass:
        uv=mesh.uv_layers.new()
        for face in mesh.polygons:
            low=min(pts[k][1] for k in face.vertices)
            high=max(pts[k][1] for k in face.vertices)
            for i in face.loop_indices:
                x,y,z=pts[mesh.loops[i].vertex_index]
                uv.data[i].uv=(x,.02+.96*(y-low)/max(high-low,.01))
    elif mat==coast:
        uv=mesh.uv_layers.new()
        for li in mesh.loops:
            x,y,z=pts[li.vertex_index]
            uv.data[li.index].uv=(x/59+z/87,(z+y*.64)/48)
        tones=mesh.color_attributes.new(name='DiaMao',type='FLOAT_COLOR',domain='POINT')
        mesh.color_attributes.active_color=tones
        sand=linear(np.array([100,116,93]))
        scrub=linear(np.array([52,86,66]))
        ridge=linear(np.array([71,93,81]))
        for i,(_,y,_) in enumerate(pts):
            low=np.clip(y/2,0,1)
            high=np.clip(y/19,0,1)
            rgb=np.array([.62,.86,.68])*(1-.37*high)
            tones.data[i].color=(*rgb,1)
        for poly in mesh.polygons:
            poly.use_smooth=True
    elif mat in (wood,concrete,quayTop,wetWall,roof,navy,steel,ochre,ivory) or name in ('SteelWitness','RustWitness'):
        uv=mesh.uv_layers.new()
        for poly in mesh.polygons:
            for li in poly.loop_indices:
                x,y,z=pts[mesh.loops[li].vertex_index]
                if name in ('SteelWitness','RustWitness'):
                    uv.data[li].uv=((x-patch[0])/.98+.5,(y-patch[1])/.39+.5)
                elif mat==wood:
                    uv.data[li].uv=(x/2.9,((z-2.37) if abs(poly.normal.z)>.65 else y)/1.44)
                elif abs(poly.normal.z)>.62 or mat==roof:
                    uv.data[li].uv=(x/2.25,z/2.25)
                else:
                    along=x if abs(poly.normal.y)>abs(poly.normal.x) else z
                    uv.data[li].uv=(along/2.25,y/2.25)
    mesh.update()
    if name not in ('Hull','Coast'):
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
        bm.to_mesh(mesh);bm.free();mesh.update()
    obj=bpy.data.objects.new(objname,mesh);scene.collection.objects.link(obj);assets.append(obj)
    if name in ('SteelWitness','RustWitness','ChippedPrimer'):
        lift=patch_layers[name]
        pivot=Vector((patch[0],-patch[2]-lift,patch[1]))
        for vert in mesh.vertices:vert.co-=pivot
        obj.location=pivot
    obj.select_set(True)
def place_prop(asset,limit,placements):
    old=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(source/asset/(asset+'_1k.gltf')))
    mesh_objects=[obj for obj in bpy.data.objects if obj not in old and obj.type=='MESH']
    if len(mesh_objects)!=1:
        raise ValueError('Nguồn phải có một mesh: '+asset)
    obj=mesh_objects[0]
    bpy.context.view_layer.objects.active=obj
    obj.data.calc_loop_triangles()
    simplify=obj.modifiers.new('Giảm lưới cho bối cảnh','DECIMATE')
    simplify.ratio=min(1,limit/len(obj.data.loop_triangles))
    bpy.ops.object.modifier_apply(modifier=simplify.name)
    if asset=='metal_jerrycan':
        # Mẫu can nhìn từ xa. Giữ màu, độ nhám và bỏ normal ở các mặt lưới rút nhỏ.
        for mat in obj.data.materials:
            tree=mat.node_tree
            normal=tree.nodes.get('Principled BSDF').inputs['Normal']
            for link in list(normal.links):
                tree.links.remove(link)
    bounds=[Vector(co) for co in obj.bound_box]
    middle=Vector((sum(co.x for co in bounds)/len(bounds),sum(co.y for co in bounds)/len(bounds),min(co.z for co in bounds)))
    for vert in obj.data.vertices:
        vert.co-=middle
    for i,(x,y,z,yaw) in enumerate(placements):
        prop=obj if i==0 else obj.copy()
        if i:
            scene.collection.objects.link(prop)
        prop.name=f'Port_{asset}_{i+1}'
        prop.location=(x,-z,y)
        prop.rotation_euler.z=math.radians(yaw)
        assets.append(prop)

place_prop('plastic_crate_02',1400,[(4.91,1.016,5.48,8),(4.91,1.28,5.48,12),(8.73,1.016,7.20,-12)])
place_prop('metal_jerrycan',1000,[(12.65,1.016,6.72,-26)])

# Nhân viên cảng từ lưới MakeHuman, giữ một người đúng vai trò cạnh xe chất hàng.
worker_existing=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(source/'taylor.glb'))
worker_parts=[obj for obj in bpy.data.objects if obj not in worker_existing and obj.type=='MESH']
worker_placement=bpy.data.objects.new('Port_Taylor',None)
scene.collection.objects.link(worker_placement)
worker_placement.location=(4.06,-6.58,1.02)
worker_placement.rotation_euler.z=math.radians(135)
worker_placement.scale=(.96,.96,.96)
assets.append(worker_placement)
for part in worker_parts:
    if part.name in ('eyebrow006','eyelashes01','teeth_base','low-poly','Clipboard | original metal paper clip'):
        bpy.data.objects.remove(part,do_unlink=True)
        continue
    matrix=part.matrix_world.copy()
    part.parent=worker_placement
    part.matrix_parent_inverse.identity()
    part.matrix_basis=matrix
    bpy.context.view_layer.objects.active=part
    modifier=part.modifiers.new('Lưới người nhìn toàn cảnh','DECIMATE')
    modifier.ratio=.044 if part.name=='Taylor | anatomical body' else .19
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    part.name='Port_Taylor_'+part.name
    assets.append(part)
for mat in bpy.data.materials:
    if mat.name.startswith('Original high visibility citrus'):
        bsdf=mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value=(.47,.31,.055,1)

from mathutils import Matrix
old=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(source.parents[1]/'kho_sa_ban_20261213/goc/sf1.glb'))
bpy.context.view_layer.update()
parts=[o for o in bpy.data.objects if o not in old and o.type=='MESH']
pts=[o.matrix_world@v.co for o in parts for v in o.data.vertices]
lo,hi=[Vector(tuple(f(p[i] for p in pts) for i in range(3))) for f in (min,max)]
center=(lo+hi)*.5;center.z=lo.z
for t in parts:
 matrix=t.matrix_world.copy()
 t.parent=None
 for i,(x,y,h) in enumerate([(-16,74,7),(4,76,7),(6.5,77,9),(10,73,6),(23,77,9),(27,73,7),(33,74,9),(46,74,8),(48,75,5),(55,74,9),(62,73,7),(69,77,8),(72,74,6),(80,76,9),(10,-3.3,6.6),(11.6,-4,5.5)]):
  if i==0:o=t
  else:o=t.copy();scene.collection.objects.link(o)
  o.name='Dua_'+str(i)+'_'+str(parts.index(t))
  o.matrix_world=Matrix.Translation((x,y,.69 if y>0 else 1))@Matrix.Rotation(i*1.7,4,'Z')@Matrix.Scale(h/(hi.z-lo.z),4)@Matrix.Translation(-center)@matrix
  assets.append(o)

old=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=str(source.parents[1]/'kho_sa_ban_20261213/goc/sf24.glb'))
bpy.context.view_layer.update()
parts=[o for o in bpy.data.objects if o not in old and o.type=='MESH']
pts=[o.matrix_world@v.co for o in parts for v in o.data.vertices]
lo,hi=[Vector(tuple(f(p[i] for p in pts) for i in range(3))) for f in (min,max)]
center=(lo+hi)*.5;center.z=lo.z
for t in parts:
 matrix=t.matrix_world.copy()
 t.parent=None
 for i,x in enumerate([-2,2,4,6,11,18,22,25,28,31,34,36,43,46,51,52,54,60,65,70,73,82]):
  if i==0:o=t
  else:o=t.copy();scene.collection.objects.link(o)
  o.name='Tre_'+str(i)+'_'+str(parts.index(t))
  o.matrix_world=Matrix.Translation((x,74+i%3,.69))@Matrix.Rotation(i*1.7,4,'Z')@Matrix.Scale((1.45+.34*(i%5))/(hi.z-lo.z),4)@Matrix.Translation(-center)@matrix
  assets.append(o)

# Giảm texel cho web, các bản nguồn 1K giữ riêng trên SSD.
compact=blend.parent/'maps'
compact.mkdir(exist_ok=True)
used=set()
for obj in assets:
    for slot in obj.material_slots:
        if slot.material and slot.material.use_nodes:
            used.update(node.image for node in slot.material.node_tree.nodes if node.type=='TEX_IMAGE' and node.image)
for i,img in enumerate(sorted(used,key=lambda im:im.name)):
    if max(img.size)<=(1024 if img.name.startswith('Sơn thép') else 512):
        continue
    ratio=(1024 if img.name.startswith('Sơn thép') else 512)/max(img.size)
    img.scale(*(max(1,round(k*ratio)) for k in img.size))
    if img.packed_file:
        img.unpack(method='REMOVE')
    img.filepath_raw=str(compact/(str(i)+'.png'))
    img.file_format='PNG'
    img.save()
    img.pack()
bpy.ops.object.select_all(action='DESELECT')
for obj in assets:
    obj.select_set(True)
bpy.context.view_layer.objects.active=assets[0]

def strip_unused_tangents(path):
    data=path.read_bytes()
    length=struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:20+length])
    for mesh in doc['meshes']:
        for primitive in mesh['primitives']:
            mat=doc['materials'][primitive['material']]
            coat=mat.get('extensions',{}).get('KHR_materials_clearcoat',{})
            if 'normalTexture' not in mat and 'clearcoatNormalTexture' not in coat:
                primitive['attributes'].pop('TANGENT',None)
    body=json.dumps(doc,ensure_ascii=False,separators=(',',':')).encode()
    body+=b' '*(-len(body)%4)
    binary=data[20+length:]
    path.write_bytes(struct.pack('<4sIIII',b'glTF',2,20+len(body)+len(binary),
                                 len(body),0x4e4f534a)+body+binary)

bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',use_selection=True,export_yup=True,
                          export_vertex_color='ACTIVE',export_tangents=False,export_image_format='JPEG',export_image_quality=86)
strip_unused_tangents(glb)
bpy.data.objects['RustWitness'].hide_render=True
bpy.data.objects['RustWitness'].hide_set(True)
# Cảnh xem trong Blender có cầu tàu, đường nước và ánh sáng ban ngày.
def preview_box(name,mat,xyz,dim):
    x,y,z=xyz
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    ob=bpy.context.object;ob.name=name;ob.dimensions=(dim[0],dim[2],dim[1]);ob.data.materials.append(mat)
    return ob
preview_box('Nước',water,(0,-.013,-60),(480,.025,420))
water_shader=water.node_tree.nodes.get('Principled BSDF')
preview_box('Đáy biển',water.copy(),(0,-2.7,-60),(480,.15,420))
preview_box('Giá mẫu',wood,(0,1.745,4.10),(1.65,.07,.70))
for x in (-.75,.75):
    for z in (3.83,4.37):preview_box('Chân giá',steel,(x,1.38,z),(.05,.74,.05))
# Dụng cụ cùng thước để mở lại tệp .blend. Trong bài, Three.js điều khiển các món này.
preview_tools=[]
beaker=material('Kính dụng cụ','b7d4d1',.18)
beaker.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.32
def instrument(name,mat,x,y,z,r,h):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=h,location=(x,-z,y))
    ob=bpy.context.object;ob.name=name;ob.data.materials.append(mat);preview_tools.append(ob)
instrument('Cốc acid',beaker,-.38,1.89,4.10,.115,.22)
for dx,mat in [(-.048,steel),(.048,brass)]:
    preview_tools.append(preview_box('Điện cực',mat,(-.38+dx,1.93,4.10),(.023,.235,.011)))
preview_tools.append(preview_box('Khoá K',rubber,(-.14,1.81,4.14),(.18,.04,.09)))
preview_tools.append(preview_box('Đế bốn mẫu',wood,(.42,1.805,4.10),(.57,.05,.17)))
for i,metal in enumerate(['Fe','Fe-Zn','Fe-Cu','Fe-Sn']):
    x=.42+(i-1.5)*.137
    instrument(metal,beaker,x,1.90,4.10,.038,.22)
    instrument('Đinh '+metal,steel,x,1.90,4.10,.008,.17)
preview_tools.extend([preview_box('Khối Zn',steel,(-7.25,1.13,3.79),(.49,.13,.21)),
                      preview_box('Khối Cu',brass,(-7.25,1.13,4.28),(.49,.13,.21)),
                      preview_box('Gá cách điện',rubber,(-5.15,-.36,1.85),(.82,.22,.085))])
world=bpy.data.worlds.new('Trời ven biển');scene.world=world;world.use_nodes=True
world_tree=world.node_tree
nodes=world_tree.nodes
output=nodes.get('World Output')
lighting=nodes.get('Background')
lighting.inputs['Strength'].default_value=.60
environment=nodes.new('ShaderNodeTexEnvironment')
environment.image=source_image('simons_town_harbour','1k.exr')
world_tree.links.new(environment.outputs['Color'],lighting.inputs['Color'])
sky=nodes.new('ShaderNodeTexEnvironment')
sky.image=source_image('kloofendal_48d_partly_cloudy_puresky','1k.exr')
day=nodes.new('ShaderNodeBackground')
day.inputs['Strength'].default_value=.82
world_tree.links.new(sky.outputs['Color'],day.inputs['Color'])
light_path=nodes.new('ShaderNodeLightPath')
mix=nodes.new('ShaderNodeMixShader')
world_tree.links.new(light_path.outputs['Is Camera Ray'],mix.inputs[0])
world_tree.links.new(lighting.outputs[0],mix.inputs[1])
world_tree.links.new(day.outputs[0],mix.inputs[2])
world_tree.links.new(mix.outputs[0],output.inputs['Surface'])
bpy.ops.object.light_add(type='SUN',location=(-40,-29,39))
bpy.context.object.rotation_euler=(-bpy.context.object.location).to_track_quat('-Z','Y').to_euler()
bpy.context.object.data.energy=2.55
bpy.context.object.data.angle=.085
bpy.ops.object.camera_add()
camera=bpy.context.object;scene.camera=camera
look=Vector((-.30,-.80,2.15))
camera.location=look+Vector((-.38,-1,.115)).normalized()*26.5
camera.rotation_euler=(look-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type='PERSP'
camera.data.sensor_fit='VERTICAL'
camera.data.lens=43.3
scene.render.engine='CYCLES';scene.cycles.samples=18;scene.cycles.use_denoising=True
scene.render.resolution_x=1280;scene.render.resolution_y=720;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=90
for img,name,w,h in [(sky.image,'troi_bien',1024,512),(environment.image,'anh_sang_cang',512,256)]:
    original=img.size[:]
    img.scale(w,h)
    img.save_render(str(blend.parent/(name+'.jpg')),scene=scene)
    img.scale(*original)
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(blend.with_suffix('.png'))
bpy.context.preferences.filepaths.save_version=0

bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
