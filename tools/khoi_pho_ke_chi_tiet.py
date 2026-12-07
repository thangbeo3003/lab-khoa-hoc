"""Máy và phòng CHEM10-08. Chạy từ app/: bash tools/chay_blender.sh tools/khoi_pho_ke_chi_tiet.py"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

TOOLS = Path(__file__).resolve().parent
sys.path.insert(0, str(TOOLS))
import ammonia_kit as pbr
from ammonia_chi_tiet import doc_glb, ghi_glb, va_thu_vien_glb
import dung_khoi_pho_ke as tho

APP = TOOLS.parent
SSD = tho.DEFAULT.parent / 'chi_tiet_0312'
WEB = APP / 'assets/models/h10_khoi_pho_ke'
LIB = APP / 'assets/models/chung/chat_lieu'
ROLE = {'men': 'son', 'vo': 'sonToi', 'dem': 'toi', 'bang': 'toi', 'tay': 'dong',
        'kinh_mau': 'kinhTrong', 'phong': 'tuongPhong', 'cua_so': 'oKinh',
        'ban': 'matBanMay', 'tu': 'son2'}
pbr.VAI.update({'tuongPhong': ('#d8d9d5', .85, 0, False), 'oKinh': ('#e1e9e9', .25, 0, False),
                'matBanMay': ('#7b8788', .52, .08, False)})
pbr.CHUC_NANG['nutDo'] = '#8055ae'


def moc(ten, p):
    ob = bpy.data.objects.new(ten, None)
    bpy.context.collection.objects.link(ob)
    ob.location = pbr.bl(*p)
    ob.empty_display_size = .012
    return ob


def gan(ob, parent):
    bpy.context.view_layer.update()
    pose = ob.matrix_world.copy()
    ob.parent = parent
    ob.matrix_world = pose


def ong(ten, pts, r, vai, mon):
    data = bpy.data.curves.new(ten, 'CURVE')
    data.dimensions, data.resolution_u, data.bevel_depth = '3D', 5, r
    data.bevel_resolution = 2
    spline = data.splines.new('BEZIER')
    spline.bezier_points.add(len(pts)-1)
    for bp, p in zip(spline.bezier_points, pts):
        bp.co = pbr.bl(*p)
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
    ob = bpy.data.objects.new(ten, data)
    bpy.context.collection.objects.link(ob)
    ob['vai'], ob['mon'] = vai, mon
    return ob


def hop(ten, x, y, z, w, h, d, vai, mon=None):
    ob = tho.hop(ten, x, y, z, w, h, d, 'men', mon, bo=.012)
    ob['vai'] = vai
    return ob


def dia(ten, x, y, z, r, d, vai, mon, n=32, truc='z'):
    ob = tho.kit.tru(ten, x, y, z, r, d, 'men', mon, truc=truc, n=n)
    ob['vai'] = vai
    for face in ob.data.polygons:
        face.use_smooth = len(face.vertices) == 4
    return ob


def mat_pho(ten, x, y, z, w, h):
    # Mặt phẳng UV cho trạng thái detector và phổ trên máy tính.
    bpy.ops.mesh.primitive_plane_add(size=1, location=pbr.bl(x, y, z))
    ob = bpy.context.object
    ob.name = ten
    ob.scale = (w, h, 1)
    ob.rotation_euler.x = math.pi/2
    ob['vai'] = 'kinhToi'
    return ob


def chi_tiet():
    H, D = hop, dia
    # Vỏ liền, cụm nạp có hốc và mặt bích nằm gọn trong tấm trước.
    H('DaiNap',-.60,.508,.308,.240,.012,.008,'sonDai','nap')
    D('RonBich',-.60,.421,.303,.060,.014,'toi','nap')
    D('VongDauNap',-.60,.421,.321,.047,.022,'thep','nap')
    for j in range(6):
        a=j*math.tau/6
        D('OcBich',-.60+.053*math.cos(a),.421+.053*math.sin(a),.320,.0035,.007,'thep','nap',6)
    D('LongDauNap',-.60,.421,.338,.026,.020,'toi','nap')
    H('RayMau',-.60,.345,.335,.212,.018,.142,'thep','nap')
    H('DoRayMau',-.60,.323,.296,.197,.025,.045,'toi','nap')

    # Mối ghép và tay kéo âm. Phần ngoài cửa đi theo đúng trục bản lề.
    for x in (-.394,.315):
        H('RonDoc',x,.392,.268,.009,.56,.015,'toi','buong')
    for y in (.112,.671):
        H('RonNgang',-.04,y,.268,.714,.009,.015,'toi','buong')
    lid = bpy.data.objects['NapBuong']
    hinge = bpy.data.objects['BanLeNap']
    grip = D('DaoKhoet',-.04,.172,.282,.021,.155,'thep','buong',32,truc='x')
    hole = lid.modifiers.new('TayKeoAm','BOOLEAN')
    hole.operation, hole.object = 'DIFFERENCE', grip
    bpy.context.view_layer.objects.active = lid
    bpy.ops.object.modifier_apply(modifier=hole.name)
    bpy.data.objects.remove(grip,do_unlink=True)
    gan(H('LongTayKeo',-.04,.172,.276,.169,.052,.014,'toi'),hinge)
    gan(H('MepTayKeo',-.04,.153,.302,.155,.012,.012,'thep'),hinge)
    for x in (-.32,.24):
        D('ChotLe',x,.687,.274,.013,.085,'thep','buong',truc='x')
    gan(H('DaiNapBuong',-.04,.522,.295,.704,.014,.007,'sonDai'),hinge)

    # Các bản cực và hai má nam châm nằm sau quỹ đạo; ba cốc thu có dây tín hiệu về detector.
    for x in (-.318,-.285,-.252):
        D('DeDienCuc',x,.623,.213,.024,.018,'thep','buong')
    D('CucTuVai',-.125,.445,.207,.076,.018,'thep','buong')
    D('MaTu',-.125,.445,.221,.057,.010,'sonMay','buong')
    for i in range(3):
        x,y,z=tho.duong_ion(i,1)
        H('GoiThu',x-.036,y,.212,.070,.035,.022,'thep','buong')
        ong('DayTinHieu',[(x-.041,y,.220),(x-.063,y-.01,.216),(x-.067,.167-i*.012,.211),
                          (.24,.145-i*.012,.210),(.335,.176-i*.012,.212)],.0037,'dong','buong')
    bx, by, bz = .637,.217,.28
    D('VongNutDo',bx,by,bz,.028,.023,'thep','detector')
    bpy.data.objects['NutDo']['vai']='nutDo'
    bpy.data.objects['NutDo'].location.y -= .012
    for j in range(11):
        H('KheThongGio',.421+j*.015,.19,.278,.006,.041,.006,'toi','detector')
    for j in range(7):
        H('NanHongMay',.770,.33+j*.033,-.025,.007,.012,.29,'toi','detector')
    for x in (-.696,.70):
        for z in (-.19,.09):
            D('OcNoc',x,.668,z,.009,.008,'thep','khung',6,truc='y')
    for j in range(16):
        H('KheNoc',.51,.667,-.20+j*.013,.29,.005,.006,'toi','khung')
    for row in range(4):
        keys = [(.93+j*.022,.018) for j in range(13)] if row<3 else [(.95,.045),(1.062,.145),(1.176,.041)]
        for x,width in keys:
            H('Phim',x,.023,.079+row*.024,width,.004,.018,'toi','phong')
    ong('DayManHinh',[(1.05,.31,-.16),(1.05,.03,-.22),(.91,.012,-.33),(.72,.09,-.26)],.006,'toi','phong')
    # Giá có hai thành bên và lỗ giữ lọ. Mỗi lọ có vai chai, nhãn quấn thân và nắp gân.
    for x, el in zip((-1.27,-1.07,-.87),('Cl','Cu','Mg')):
        ob=D('VaiLo',x,.244,.31,.049,.025,'kinhTrong',el,truc='y')
        for j in range(12):
            a=j*math.tau/12
            D('GanNapLo',x+.04*math.cos(a),.282,.31+.04*math.sin(a),.0024,.022,'toi',el,6,truc='y')
        D('DaiNhan',x,.164,.31,.054,.075,'son2',el,truc='y')
    for x in (-1.357,-.783):
        H('ThanhGia',x,.055,.31,.015,.089,.22,'sonDai','phong')
    H('NapGia',-1.07,.072,.31,.556,.016,.185,'sonDai','phong')
    H('ChanMan',1.065,.025,-.12,.31,.018,.175,'toi','phong')
    for j in range(7):
        H('LaSach',-.28,1.63-j*.039,-1.59,2.83,.011,.055,'son2','phong')
    # Nối cao độ hai vế của mỗi đường ion với đúng khe nguồn và cốc thu trong GLB.
    moc('IonStart',tho.duong_ion(0,0))
    for i in range(3):
        moc('IonEnd'+str(i),tho.duong_ion(i,1))
        moc('IonApex'+str(i),tho.duong_ion(i,.5))
    mat_pho('PhoDetector',.557,.49,.3042,.338,.207)
    mat_pho('PhoMayTinh',1.065,.412,-.116,.455,.261)


def nhom(ob):
    if ob.parent:
        return None
    mon=ob.get('mon')
    if mon in ('nap','buong','detector','Cl','Cu','Mg'):
        return mon
    for el in ('Cl','Cu','Mg'):
        if ob.name.endswith('_'+el):
            return el
    if ob.name=='Chu_CỬA MẪU':
        return 'nap'
    if ob.name in ('Chu_DETECTOR','PhoDetector'):
        return 'detector'
    if ob.name=='BanLeNap':
        return 'buong'
    return 'phong'


def pbr_luoi(ob):
    role=ROLE.get(ob.get('vai'),ob.get('vai'))
    mat=pbr.vat_lieu(role,LIB)
    ob.data.materials.clear()
    ob.data.materials.append(mat)
    if ob.type=='FONT':
        ob.data.resolution_u=3
    if ob.type!='MESH' or not mat.get('anhVan'):
        return
    # Sơn tĩnh điện trong phòng: vân mịn. Vai CC0 giữ thước UV gốc của thư viện.
    tile = .018 if pbr.bo_cua(role)=='thep_son' else pbr.TILE_M
    mesh=ob.data
    layer=mesh.uv_layers.active or mesh.uv_layers.new()
    for face in mesh.polygons:
        axis=max(range(3),key=lambda i:abs(face.normal[i]))
        a,b=((1,2),(0,2),(0,1))[axis]
        for li in face.loop_indices:
            v=mesh.vertices[mesh.loops[li].vertex_index].co
            layer.data[li].uv=(v[a]*ob.scale[a]/tile,v[b]*ob.scale[b]/tile)


def bong_chan_may(parent):
    # Bóng tiếp xúc mềm dưới bốn chân. Một mesh với bốn mặt, còn đọc được ở mức nhẹ.
    verts, faces = [], []
    for x in (-.66,.66):
        for z in (-.20,.20):
            offset=len(verts)
            verts.extend(pbr.bl(x+dx,.0004,z+dz) for dx,dz in
                         [(-.104,-.085),(-.104,.085),(.104,.085),(.104,-.085)])
            faces.append(tuple(range(offset,offset+4)))
    mesh=bpy.data.meshes.new('BongChan')
    mesh.from_pydata(verts,[],faces)
    uv=mesh.uv_layers.new()
    for face in mesh.polygons:
        for i, pair in zip(face.loop_indices, [(0,1),(0,0),(1,0),(1,1)]):
            uv.data[i].uv=pair
    grid=np.linspace(-1,1,64)
    x,y=np.meshgrid(grid,grid)
    rgba=np.zeros((64,64,4),dtype=np.float32)
    rgba[:,:,:3]=.04
    rgba[:,:,3]=.26*np.maximum(0,1-x*x-y*y)**2
    image=bpy.data.images.new('BongTiepXuc',64,64,alpha=True)
    image.pixels.foreach_set(rgba.ravel())
    image.pack()
    mat=bpy.data.materials.new('Bóng tiếp xúc')
    mat.use_nodes=True
    tex=mat.node_tree.nodes.new('ShaderNodeTexImage')
    tex.image=image
    sh=mat.node_tree.nodes.get('Principled BSDF')
    for socket,target in [('Color','Base Color'),('Alpha','Alpha')]:
        mat.node_tree.links.new(tex.outputs[socket],sh.inputs[target])
    mesh.materials.append(mat)
    ob=bpy.data.objects.new('BongChanMay',mesh)
    bpy.context.collection.objects.link(ob)
    ob.parent=parent
    ob['bongTiepXuc']=True


def khung_blender():
    """Máy quay và đèn để mở tệp nguồn ở đúng góc duyệt của phòng."""
    scene=bpy.context.scene
    camera=tho.kit.may_quay('VaoBai',(-.035,.32,.08),14,-4,5.95,ong_kinh_doc=24)
    camera.data.clip_start=.02
    scene.camera=camera
    scene.render.resolution_x,scene.render.resolution_y=808,692
    scene.render.resolution_percentage=100
    scene.world=bpy.data.worlds.new('PhongPhanTich')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.7,.72,.73,1)
    scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.65
    lights=[]
    for name,pos,power,size in [('AnhCuaSo',(-1.3,1.65,-1.5),100,1.4),
                                ('HatSangTrongPhong',(.2,1.65,1.7),72,2)]:
        lamp=bpy.data.lights.new(name,'AREA')
        lamp.energy,lamp.size=power,size
        ob=bpy.data.objects.new(name,lamp)
        bpy.context.collection.objects.link(ob)
        ob.location=pbr.bl(*pos)
        ob.rotation_euler=(Vector(pbr.bl(0,.28,0))-ob.location).to_track_quat('-Z','Y').to_euler()
        lights.append(ob)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.shading.color_type='MATERIAL'
    return [camera,*lights]


def run():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system='METRIC'
    tho.phong()
    tho.gia_mau()
    tho.may()
    old_parts=('Moc170','DuongCl','Chu_CHỜ ĐO','Chu_BUỒNG','Chu_CỬA','Chu_DETECTOR')
    replaced={'CucTu','TayMo','Bich','DauNoi','HocNap','KhungMay'}
    for ob in list(bpy.context.scene.objects):
        if ob.name in replaced or ob.name.startswith(old_parts):
            bpy.data.objects.remove(ob,do_unlink=True)
    pbr.VAI.update({'sonMay':('#526875',.49,.12,True),
                    'sonNguon':('#919c9f',.60,.08,True),
                    'sonDai':('#507982',.48,.10,True)})
    for name, role in {'NapBuong':'sonMay','Nguon':'sonNguon','Detector':'sonNguon',
                       'DeMay':'toi','VienPho':'toi','ManHinhPhu':'toi','TruManHinh':'toi',
                       'BanPhim':'sonToi','GiaMau':'sonToi','MatPho':'kinhToi'}.items():
        bpy.data.objects[name]['vai']=role
    for side in (-1,1):
        hop('HongVo',side*.769,.385,-.03,.057,.613,.602,'sonNguon')
    hop('VoSau',0,.368,-.185,1.55,.598,.405,'sonNguon')
    hop('MuiVo',0,.699,-.042,1.585,.075,.625,'sonNguon')
    hop('LongMui',0,.657,.231,1.51,.027,.05,'sonMay')
    hop('VienHocNap',-.60,.421,.272,.239,.206,.027,'sonMay','nap')
    hop('LongHocNap',-.60,.421,.288,.211,.172,.013,'toi','nap')
    nut=bpy.data.objects['NutDo']
    nut.scale=(.68,.68,.75)
    chi_tiet()
    groups={s:moc('Cum_'+s,(0,0,0)) for s in ('nap','buong','detector','Cl','Cu','Mg','phong')}
    for ob in list(bpy.context.scene.objects):
        if ob in groups.values() or ob.name.startswith('Ion'):
            continue
        group=nhom(ob)
        if group:
            gan(ob,groups[group])
        if ob.type in ('MESH','CURVE','FONT'):
            pbr_luoi(ob)
    for name, pos in {'TagSample':(-.60,.70,.24),'TagCut':(-.04,.70,.24),'TagScan':(.56,.70,.24),
                      'TagCl':(-1.27,.068,.44),'TagCu':(-1.07,.068,.44),'TagMg':(-.87,.068,.44)}.items():
        moc(name,pos)
    bong_chan_may(groups['phong'])
    SSD.mkdir(parents=True,exist_ok=True)
    WEB.mkdir(parents=True,exist_ok=True)
    bpy.context.preferences.filepaths.save_version=0
    studio=khung_blender()
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(SSD/'khoi_pho_ke.blend'),compress=True)
    for obj in studio:
        bpy.data.objects.remove(obj,do_unlink=True)
    # Giữ từng chi tiết trong .blend; khi xuất web gộp theo vật liệu và trục chuyển động.
    keep = {'BongChanMay','PhoDetector', 'PhoMayTinh','NutDo','CuaNap','NapBuong','BanThu_0','BanThu_1','BanThu_2','KheNguon'}
    batches = {}
    for obj in list(bpy.context.scene.objects):
        if obj.type in ('MESH','CURVE','FONT') and obj.name not in keep:
            key = (obj.parent.name, obj.data.materials[0].name)
            batches.setdefault(key, []).append(obj)
    for (group, role), objects in batches.items():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.convert(target='MESH')
        if len(objects)>1:
            bpy.ops.object.join()
        bpy.context.object.name = group+'_'+role
    for ob in bpy.context.scene.objects:
        if ob.type=='MESH' and any(mat.get('phapManh') for mat in ob.data.materials):
            ob.modifiers.new('TamGiacKhiXuat','TRIANGULATE')
    bpy.ops.export_scene.gltf(filepath=str(WEB/'khoi_pho_ke.glb'),export_format='GLB',export_extras=True,
                              export_apply=True,export_animations=False,export_tangents=True,export_yup=True)


    # glTF exporter giữ ảnh dùng chung nhưng có thể bỏ hệ số màu ở node Multiply.
    # Ghi sắc sơn tuyến tính theo đúng bảng vật liệu, trên bản xuất để web đọc trực tiếp.
    path=WEB/'khoi_pho_ke.glb'
    doc, bin_chunk=doc_glb(path)
    for material in doc['materials']:
        role=material.get('extras',{}).get('vai')
        factors=material['pbrMetallicRoughness']
        if role in pbr.VAI and 'baseColorTexture' in factors:
            factors['baseColorFactor']=[*pbr.tuyen(pbr.VAI[role][0]),1]
    va_thu_vien_glb(doc,bin_chunk)
    ghi_glb(path,doc,bin_chunk)


if __name__=='__main__':
    run()
