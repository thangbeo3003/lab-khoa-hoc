"""Ảnh 2D từ cảnh đã duyệt. Từ app/: bash tools/chay_blender.sh tools/render_khoi_pho_ke_2d.py"""
import json
import math
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

APP = Path(__file__).resolve().parent.parent
SSD = Path('/Volumes/KINGSTON/DINO_render/lab_khoa_hoc/blender_khoi_pho_ke/chi_tiet_0312')
W, H = 1300, 1050
FIT_WIDTH = 1000


def xy(scene, cam, p):
    q = world_to_camera_view(scene, cam, Vector((p[0], -p[2], p[1])))
    return [round(W*q.x, 2), round(H*(1-q.y), 2)]


def srgb(hex_value):
    def linear(v):
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055)**2.4
    return tuple(linear(int(hex_value[i:i+2],16)/255) for i in (0,2,4))


def surface(name, color, roughness, metal=0.0, coat=0.0, texture=None):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    tree=mat.node_tree
    sh=tree.nodes.get('Principled BSDF')
    tint=(*srgb(color),1)
    sh.inputs['Base Color'].default_value=tint
    sh.inputs['Roughness'].default_value=roughness
    sh.inputs['Metallic'].default_value=metal
    sh.inputs['Coat Weight'].default_value=coat
    sh.inputs['Coat Roughness'].default_value=.24
    if texture:
        tex=tree.nodes.new('ShaderNodeTexImage')
        tex.image=bpy.data.images.load(str(APP/'assets/tex'/texture),check_existing=True)
        mix=tree.nodes.new('ShaderNodeMixRGB')
        mix.blend_type='MULTIPLY'
        mix.inputs[0].default_value=.38
        mix.inputs[1].default_value=tint
        tree.links.new(tex.outputs['Color'],mix.inputs[2])
        tree.links.new(mix.outputs['Color'],sh.inputs['Base Color'])
    return mat


def gan_mat(phu, *prefixes):
    for obj in bpy.data.objects:
        if obj.type=='MESH' and obj.name.startswith(prefixes):
            obj.data.materials[0]=phu


def hoan_thien_be_mat(scene):
    # Cảnh dùng lại hình và vân theo vai. Điều chỉnh lớp hoàn thiện để phân biệt
    # sơn tĩnh điện, inox, kính, ABS, epoxy và cao su trong ảnh chụp 2D.
    for name, coat, scale in [('sonNguon',.26,.48),('sonMay',.30,.48),('son2',.17,.58),('son',.17,.58)]:
        mat=bpy.data.materials['Vai · '+name]
        tree=mat.node_tree
        shader=tree.nodes.get('Principled BSDF')
        shader.inputs['Coat Weight'].default_value=coat
        shader.inputs['Coat Roughness'].default_value=.24
        roughness=shader.inputs['Roughness']
        if roughness.is_linked:
            source=roughness.links[0].from_socket
            factor=tree.nodes.new('ShaderNodeMath')
            factor.operation='MULTIPLY'
            factor.inputs[1].default_value=scale
            tree.links.new(source,factor.inputs[0])
            tree.links.new(factor.outputs[0],roughness)
    bench=surface('Mặt epoxy satin','515b60',.48,coat=.19,texture='tex_epoxy.jpg')
    polymer=surface('Vỏ ABS đen mờ','24282d',.40,coat=.14)
    keys=surface('Phím ABS nhám','33383b',.59)
    rubber=surface('Cao su đế máy','25282b',.72,texture='tex_rubber.jpg')
    screen=surface('Kính màn hình phủ chống chói','253138',.18,coat=.36)
    liner=surface('Lòng buồng phủ đen mờ','343a3c',.63,metal=.22)
    cable=surface('Vỏ cáp mềm','67605a',.53)
    gan_mat(bench,'MatBan')
    rack=bpy.data.materials['Vai · thep']
    gan_mat(rack,'GiaMau','NapGia','ThanhGia')
    # Mặt lót nằm nổi trên khay. Hai mặt trùng cao độ sẽ làm mặt giá loang đen.
    bpy.data.objects['NapGia'].location.z+=.002
    gan_mat(polymer,'BanPhim','ManHinhPhu','VienPho','ChanMan','TruManHinh')
    gan_mat(keys,'Phim')
    gan_mat(screen,'MatPho','MatManHinhPhu','PhoDetector','PhoMayTinh')
    gan_mat(rubber,'ChanMay','ChanTu','RonBich','RonDoc','RonNgang')
    gan_mat(liner,'LungBuong','LongHocNap')
    gan_mat(cable,'DayTinHieu','DayManHinh')
    scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.43
    window=bpy.data.objects['AnhCuaSo']
    window.location=(-1.55,-.72,1.75)
    window.rotation_euler=(Vector((0,0,.20))-window.location).to_track_quat('-Z','Y').to_euler()
    window.data.energy=210
    window.data.size=1.15
    fill=bpy.data.objects['HatSangTrongPhong']
    fill.location=(1.25,-1.1,1.22)
    fill.rotation_euler=(Vector((0,0,.20))-fill.location).to_track_quat('-Z','Y').to_euler()
    fill.data.energy=54
    fill.data.size=1.55


# Cùng điểm đứng trên bàn với thân máy. Tọa độ u, v đo trong ảnh kho.
STATUS_RECT=(.756,.145,.973,.425)
BODY_W,BODY_H=1.56,.747
PHOTO_CENTER=Vector((-.004,-.282,.374))
PHOTO_OUT=APP/'assets/flat/h10_khoi_pho_ke'


def projected_photo(scene,cam,u,v):
    offset=cam.rotation_euler.to_matrix() @ Vector(((u-.5)*BODY_W,(.5-v)*BODY_H,0))
    p=PHOTO_CENTER+offset
    return xy(scene,cam,(p.x,p.z,-p.y))


def plate(cam,name,path):
    """Ảnh kho đặt trong Blender. Tấm ảnh chỉ thấy qua máy quay, bóng do hình gốc đổ."""
    bpy.ops.mesh.primitive_plane_add(size=1,location=PHOTO_CENTER)
    obj=bpy.context.object
    obj.name=name
    obj.rotation_euler=cam.rotation_euler
    obj.scale=(BODY_W,BODY_H,1)
    obj.visible_shadow=False
    obj.visible_diffuse=False
    obj.visible_glossy=False
    obj.visible_transmission=False
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    tree=mat.node_tree
    tex=tree.nodes.new('ShaderNodeTexImage')
    tex.image=bpy.data.images.load(str(path),check_existing=True)
    light=tree.nodes.new('ShaderNodeEmission')
    light.inputs['Strength'].default_value=.76
    mix=tree.nodes.new('ShaderNodeMixShader')
    transparent=tree.nodes.new('ShaderNodeBsdfTransparent')
    tree.links.new(tex.outputs['Color'],light.inputs['Color'])
    tree.links.new(tex.outputs['Alpha'],mix.inputs[0])
    tree.links.new(transparent.outputs[0],mix.inputs[1])
    tree.links.new(light.outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes.get('Material Output').inputs['Surface'])
    obj.data.materials.append(mat)
    return obj


def mount_photos(cam):
    for group in ('nap','buong','detector'):
        for obj in bpy.data.objects['Cum_'+group].children_recursive:
            if obj.type in {'MESH','FONT','CURVE'}:
                obj.visible_camera=False
    for obj in bpy.data.objects:
        if obj.type=='MESH' and obj.name.startswith(
                ('ChanMay','VoSau','HongVo','MuiVo','LongMui','DeMay','OcNoc','KheNoc')):
            obj.visible_camera=False
    closed=plate(cam,'Ảnh kho thân máy',APP/'assets/flat/mass_spectrometer.webp')
    opened=plate(cam,'Ảnh máy mở buồng',PHOTO_OUT/'anh_may_mo.webp')
    return closed,opened


def run():
    bpy.ops.wm.open_mainfile(filepath=str(SSD / 'khoi_pho_ke.blend'))
    scene = bpy.context.scene
    cam = scene.camera
    angle = math.radians(14)
    target = Vector((0, 0, .18))
    cam.location = target + 4.5 * Vector((0,-math.cos(angle),math.sin(angle)))
    cam.rotation_euler = (target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type = 'ORTHO'
    cam.data.sensor_fit = 'HORIZONTAL'

    cam.data.ortho_scale = 3.20 * W / FIT_WIDTH
    scene.render.resolution_x, scene.render.resolution_y = 1950, 1575
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 20
    scene.cycles.use_denoising = True
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.quality = 88
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.view_settings.exposure = .62
    hoan_thien_be_mat(scene)
    # Lọ 2D lấy từ ảnh kho. Lưới 3D vẫn ở cảnh để tạo bóng thật trên giá.
    for element in ('Cl','Cu','Mg'):
        for obj in bpy.data.objects['Cum_'+element].children_recursive:
            if obj.type in {'MESH','FONT'}:
                obj.visible_camera = False
    out = APP / 'assets/flat/h10_khoi_pho_ke'
    out.mkdir(parents=True,exist_ok=True)
    lid = bpy.data.objects['BanLeNap']
    closed_photo,opened_photo=mount_photos(cam)
    for name, rotation in [('phong_dong',0),('phong_mo',-1.822)]:
        lid.rotation_euler.x = rotation
        opened_photo.hide_render=(rotation==0)
        closed_photo.hide_render=(rotation!=0)
        bpy.context.view_layer.update()
        scene.render.filepath = str(out / (name+'.webp'))
        bpy.ops.render.render(write_still=True)

    def rect(x0,y0,x1,y1,z):
        points=[xy(scene,cam,(x,y,z)) for x in (x0,x1) for y in (y0,y1)]
        u,v=zip(*points)
        return [min(u),min(v),max(u),max(v)]

    def screen_quad(x,y,z,w,h):
        return [xy(scene,cam,(u,v,z)) for u,v in
                ((x-w/2,y+h/2),(x+w/2,y+h/2),(x-w/2,y-h/2))]

    anchors = {}
    for name in ('IonStart','IonEnd0','IonEnd1','IonEnd2','IonApex0','IonApex1','IonApex2',
                 'TagCl','TagCu','TagMg','TagSample','TagCut','TagScan'):
        p = bpy.data.objects[name].matrix_world.translation
        anchors[name] = xy(scene,cam,(p.x,p.z,-p.y))
    def photo_point(u,v):
        return projected_photo(scene,cam,u,v)

    def bounds(l,t,r,b):
        left,top=photo_point(l,t)
        right,bottom=photo_point(r,b)
        return [left,top,right,bottom]

    regions={
        'sample':bounds(.010,.10,.229,.935),
        'cut':bounds(.229,.075,.723,.935),
        'scan':bounds(.723,.075,.990,.935),
        'vial:Cl':rect(-1.33,.08,-1.21,.30,.36),
        'vial:Cu':rect(-1.13,.08,-1.01,.30,.36),
        'vial:Mg':rect(-.93,.08,-.81,.30,.36),
    }
    for label,u in [('TagSample',.118),('TagCut',.48),('TagScan',.86)]:
        anchors[label]=photo_point(u,.018)
    # Các điểm trên ảnh mở: cửa ra điện cực và tâm ba đầu thu đã đo
    # theo tọa độ chuẩn hóa của chính ảnh, rồi chiếu cùng máy quay ra canvas.
    source_v=.328
    anchors['IonStart']=photo_point(.373,source_v)
    for i,(end,apex) in enumerate(zip((.542,.633,.722),(.520,.592,.663))):
        anchors['IonEnd'+str(i)]=photo_point(.280,end)
        anchors['IonApex'+str(i)]=photo_point(apex,(end+source_v)/2)

    # Đáy lọ bám đúng mặt giá, ở sau mép trước. Ảnh giữ tỉ lệ của lọ.
    vials = {el:rect(x-.056,.082,x+.056,.300,.335)
             for el,x in (('Cl',-1.27),('Cu',-1.07),('Mg',-.87))}
    # Nhãn tương tác nằm bên dưới mép giá để không che phần thuỷ tinh.
    for element,x in (('Cl',-1.27),('Cu',-1.07),('Mg',-.87)):
        anchors['Tag'+element]=xy(scene,cam,(x,-.015,.44))
    l,t,r,b=STATUS_RECT
    screens=[[photo_point(l,t),photo_point(r,t),photo_point(l,b)],
             screen_quad(1.065,.412,-.116,.455,.261)]
    (out/'moc_anh.json').write_text(json.dumps({'width':W,'height':H,'fitWidth':FIT_WIDTH,'anchors':anchors,'regions':regions,'vials':vials,'screens':screens},indent=2)+'\n')


if __name__=='__main__':
    run()
