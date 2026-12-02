"""Dựng địa hình, sân, đường và cây cho CHEM12-38 bằng Blender Python.

blender -b -t 4 --python tools/dung_boi_canh_lo_cao.py -- <tệp.blend> <tệp.glb> <thư mục nguồn>
"""

import gzip
import json
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector, noise


# Hệ toạ độ sa bàn: 1 đơn vị = 8 m. Hố đường ray dưới sân nhà đúc.
RAIL_PIT = (-3.0, 19.4, 1.70, 2.58)
RAIL_BED_Y = -.48
METERS_PER_UNIT = 8

# [x, z] là vị trí trồng, theo dải ven đường hoặc cụm sau hàng rào. Cao tính bằng mét.
GREENERY = {
    'TreesNear': [(-12.9, 1.73, 6.7), (-11.3, 1.77, 7.0), (-9.7, 1.80, 6.4),
                  (-7.76, -4.77, 7.8), (-6.24, -5.12, 9.0), (-4.79, -4.84, 7.3),
                  (7.9, -4.8, 7.1), (9.3, -5.5, 8.3), (8.8, -6.8, 6.9)],
    'TreesDistant': [(-16.1, -14.3, 9.3), (-14.3, -13.5, 10.0), (-12.8, -14.9, 7.5),
                     (-15.5, -16.2, 8.6), (14.5, -14.0, 8.6), (16.1, -13.1, 9.7),
                     (17.6, -14.6, 8.2)],
}


def in_rail_pit(x, z):
    x0, x1, z0, z1 = RAIL_PIT
    return x0 < x < x1 and z0 < z < z1


def unit(value):
    return max(0, min(1, value))


def soft(value):
    t = unit(value)
    return t*t*(3 - 2*t)


def linear(rgb):
    return tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4
                 for v in (int(rgb[i:i+2], 16)/255 for i in (0, 2, 4)))


def material(name, rgb, roughness=1, vertex_color=False):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*linear(rgb), 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = mat.diffuse_color
    shader.inputs['Roughness'].default_value = roughness
    if vertex_color:
        attr = mat.node_tree.nodes.new('ShaderNodeVertexColor')
        attr.layer_name = 'Color'
        mat.node_tree.links.new(attr.outputs['Color'], shader.inputs['Base Color'])
    return mat


def image_texture(mat, path, socket, *, strength=1, alpha=False):
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get('Principled BSDF')
    node = nodes.new('ShaderNodeTexImage')
    node.image = bpy.data.images.load(str(path), check_existing=True)
    if socket == 'Normal':
        node.image.colorspace_settings.name = 'Non-Color'
        normal = nodes.new('ShaderNodeNormalMap')
        normal.inputs['Strength'].default_value = strength
        links.new(node.outputs['Color'], normal.inputs['Color'])
        links.new(normal.outputs['Normal'], shader.inputs[socket])
    else:
        slot = shader.inputs[socket]
        color = node.outputs['Color']
        if socket == 'Base Color' and slot.is_linked:
            multiply = nodes.new('ShaderNodeMixRGB')
            multiply.blend_type = 'MULTIPLY'
            multiply.inputs[0].default_value = 1
            links.new(color, multiply.inputs[1])
            links.new(slot.links[0].from_socket, multiply.inputs[2])
            color = multiply.outputs[0]
        links.new(color, slot)
    if alpha:
        cutoff = nodes.new('ShaderNodeMath')
        cutoff.operation = 'GREATER_THAN'
        cutoff.inputs[1].default_value = .32
        links.new(node.outputs['Alpha'], cutoff.inputs[0])
        links.new(cutoff.outputs[0], shader.inputs['Alpha'])


def mesh(name, points, faces, mat, *, smooth=False, colors=None, uv=None):
    data = bpy.data.meshes.new(name)
    data.from_pydata([(x, -z, y) for x, y, z in points], [], faces, shade_flat=not smooth)
    data.validate(verbose=False)
    data.update()
    data.materials.append(mat)
    if colors:
        layer = data.color_attributes.new(name='Color', type='BYTE_COLOR', domain='POINT')
        for i, color in enumerate(colors):
            layer.data[i].color = (*color, 1)
    if uv is not None:
        layer = data.uv_layers.new()
        for loop, coord in zip(layer.uv, (uv[loop.vertex_index] for loop in data.loops)):
            loop.vector = coord
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return obj


def join(name, parts):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    parts[0].name = name
    return parts[0]


def variety(x, z, frequency):
    return noise.noise(Vector((x*frequency + 7.2, z*frequency + 14.3, 4.7)))


def road_z(x):
    return 3.23 + math.copysign(.0019*(max(0, abs(x)-6)**2), x)


def lower_grade(x, z):
    # Cốt thấp trước nhà đúc, nối về mặt đất bằng đoạn dốc dọc đường.
    _, east, back, front = RAIL_PIT
    along_road = soft((x+19)/14) * (1-soft((x-east)/15))
    return RAIL_BED_Y * along_road * soft((z-back)/(front-back))


def make_height(source):
    # Cao độ SRTM vùng trung du Thái Nguyên. Hạ cao độ tương đối và san khoảng sân.
    with gzip.open(source/'N21E105.hgt.gz', 'rb') as file:
        dem = np.frombuffer(file.read(), '>i2').reshape(3601, 3601)
    row, col = (22-21.590)*3600, (105.725-105)*3600
    level = float(dem[round(row), round(col)])

    def height(x, z):
        i, j = row + z*.59, col + x*.65
        iy, ix = math.floor(i), math.floor(j)
        u, v = j-ix, i-iy
        north = float(dem[iy, ix])*(1-u) + float(dem[iy, ix+1])*u
        south = float(dem[iy+1, ix])*(1-u) + float(dem[iy+1, ix+1])*u
        relief = max(-.42, (north*(1-v) + south*v - level)*.030)
        out = soft(max(abs(x)-7.1, abs(z)-4.4)/23)
        across = soft((abs(z-road_z(x))-.59)/2.0)
        road = across + (1-across)*soft((abs(x)-9)/16)
        return out * road * relief + lower_grade(x,z)

    return height


def terrain(height, source):
    near = [i*.5 for i in range(-26, 27)]
    far = [14.5, 16.3, 18.4, 21, 24, 27, 30, 34, 38, 43, 48, 53, 59, 66, 74, 83, 93]
    grid = [-v for v in reversed(far)] + near + far
    x0, x1, z0, z1 = RAIL_PIT
    xs = sorted(set(grid + [x0, x1]))
    zs = sorted(set(grid + [z0, z1]))
    points, uv, colors, faces = [], [], [], []
    trees = [(x, z) for group in GREENERY.values() for x, z, _ in group]
    for z in zs:
        for x in xs:
            points.append((x, height(x, z)-.013, z))
            uv.append(((x + .17*z)/3.3, (z - .17*x)/3.3))
            belt = max(0, 1-min(math.hypot(x-tx, z-tz) for tx, tz in trees)/1.7)
            field = unit(.77 + variety(x, z, .055)*.32 + variety(x, z, .15)*.13)
            colors.append((field*(.94-.23*belt), field*(1-.12*belt), field*(.89-.13*belt)))
    n = len(xs)
    for row, (za, zb) in enumerate(zip(zs, zs[1:])):
        for col, (xa, xb) in enumerate(zip(xs, xs[1:])):
            if not in_rail_pit((xa+xb)/2, (za+zb)/2):
                k = row*n + col
                faces.append((k, k+n, k+n+1, k+1))
    grass = material('Cỏ và đất vùng trung du', 'ffffff', vertex_color=True)
    image_texture(grass, source/'co_mat.jpg', 'Base Color')
    image_texture(grass, source/'co_normal.jpg', 'Normal', strength=.29)
    mesh('Terrain', points, faces, grass, smooth=True, colors=colors, uv=uv)


def hard_surfaces(height):
    concrete = material('Sân bê tông ấm', 'ffffff', vertex_color=True)
    asphalt = material('Nhựa đường khô', 'ffffff', .91, vertex_color=True)
    shoulder = material('Lề đường sỏi', 'b3a483')
    stripe = material('Vạch đường cũ', 'ded7b4')

    # Sân cùng cao độ với đất, cạnh theo ranh giới sử dụng chứ không có thành đế.
    points, colors, faces = [], [], []
    x0, x1, z0, z1 = RAIL_PIT
    zs = sorted([-3.25 + 6.02*i/12 for i in range(13)] + [z0, z1])
    rows = []
    for z in zs:
        t = (z+3.25)/6.02
        left = -6.58 + .65*max(0, 1-5*t)
        right = 6.64 - .52*max(0, 1-6*(1-t))
        xs = list(np.linspace(left, x0, 9)[:-1]) + list(np.linspace(x0, right, 25))
        rows.append(xs)
        for x in xs:
            points.append((x, lower_grade(x,z), z))
            tone = 1 + variety(x,z,.68)*.09 + variety(x,z,.19)*.11
            colors.append(tuple(unit(v*tone) for v in linear('b7b3a6')))
    n = len(rows[0])
    for row, (za, zb) in enumerate(zip(zs, zs[1:])):
        for col in range(n-1):
            x = (rows[row][col]+rows[row+1][col+1])/2
            if not in_rail_pit(x, (za+zb)/2):
                k = row*n + col
                faces.append((k, k+n, k+n+1, k+1))
    mesh('Yard', points, faces, concrete, colors=colors)

    # Thành bê tông và đáy đường ray có cùng kích thước với khoảng cắt đất/sân.
    wall = material('Bê tông hố đường ray', '8f8b82')
    bed = material('Đáy hố đường ray', '787069')
    xs = list(np.linspace(x0, x1, 29))
    corners = [(x, z0) for x in xs] + [(x, z1) for x in reversed(xs)]
    shell = []
    for x, z in corners:
        rim = lower_grade(x,z) if x < 6.12 else height(x,z)-.013
        shell.extend(((x, RAIL_BED_Y, z), (x, max(RAIL_BED_Y+.002,rim), z)))
    walls = [(i, i+1, (i+3)%len(shell), (i+2)%len(shell)) for i in range(0,len(shell),2)]
    mesh('RailPitWalls', shell, walls, wall)
    mesh('RailPitFloor', [(x0,RAIL_BED_Y,z0), (x0,RAIL_BED_Y,z1),
                          (x1,RAIL_BED_Y,z1), (x1,RAIL_BED_Y,z0)], [(0,1,2,3)], bed)

    def strip(name, offsets, xs, mat, lift, color=None, dashed=False):
        coords = [(x, offset) for x in xs for offset in offsets]
        pp = [(x, height(x, road_z(x)+z)+lift, road_z(x)+z) for x,z in coords]
        ff = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(xs)-1) if not dashed or i%2 == 0]
        cc = [tuple(v*(1 + .16*variety(x,z, .64)) for v in color) for x,z in coords] if color else None
        return mesh(name, pp, ff, mat, colors=cc)

    xs = [i*.70 for i in range(-77,78)]
    strip('RoadShoulder', [-.53,.56], xs, shoulder, .0005)
    strip('Road', [-.43,.43], xs, asphalt, .007, linear('696e6c'))
    road_marks = [strip('Vạch mép', [z,z+.018], xs, stripe, .009) for z in (-.396,.378)]
    road_marks.append(strip('Vạch tim', [-.015,.015], [i*.52 for i in range(-104,105)], stripe, .009, dashed=True))
    join('RoadMarks', road_marks)


def tree_parts(source, name):
    folder = source/name
    model = json.loads((folder/f'{name}.gltf').read_text())
    raw = (folder/f'{name}.bin').read_bytes()

    def accessor(index):
        spec = model['accessors'][index]
        view = model['bufferViews'][spec['bufferView']]
        width = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[spec['type']]
        dtype = {5123: '<u2', 5125: '<u4', 5126: '<f4'}[spec['componentType']]
        return np.frombuffer(raw, dtype, spec['count']*width,
                             view.get('byteOffset', 0)+spec.get('byteOffset', 0)).reshape(-1, width)

    def geometry(primitive):
        attrs = primitive['attributes']
        return (accessor(attrs['POSITION']), accessor(attrs['TEXCOORD_0']),
                accessor(primitive['indices']).reshape(-1, 3))

    primitives = model['meshes'][0]['primitives']
    leaves = next(p for p in primitives if model['materials'][p['material']].get('alphaMode'))
    stem = next(p for p in primitives if p is not leaves and geometry(p)[0][:, 1].min() < .05)
    leaf_pos, _, _ = geometry(leaves)
    stem_pos, stem_uv, stem_triangles = geometry(stem)
    bottom = stem_pos[:, 1].min()
    scale = float(max(leaf_pos[:, 1].max(), stem_pos[:, 1].max()) - bottom)

    def points(values):
        result = values.copy()
        result[:, 1] -= bottom
        return (result/scale).tolist()

    def coords(values):
        return np.column_stack((values[:, 0], 1-values[:, 1])).tolist()

    bark = material(f'Vỏ cây · {name}', 'ffffff', .92)
    image_texture(bark, folder/'bark.jpg', 'Base Color')
    trunk = mesh(f'Thân · {name}', points(stem_pos), stem_triangles.tolist(), bark,
                 smooth=True, uv=coords(stem_uv))
    bpy.context.view_layer.objects.active = trunk
    decimate = trunk.modifiers.new('Thân cây cho trình duyệt', 'DECIMATE')
    decimate.ratio = .022 if name == 'jacaranda_tree' else .065
    bpy.ops.object.modifier_apply(modifier=decimate.name)

    # Lấy tâm theo phân bố lá của lưới nguồn. Cả nhánh lá trên cùng ảnh alpha
    # được dùng làm một mặt, đủ phủ theo các góc nhìn mà vẫn giữ hình dáng tán gốc.
    rng = np.random.default_rng(82)
    fern = name == 'jacaranda_tree'
    count = 1900 if fern else 1500
    indices = rng.choice(len(leaf_pos), count, replace=False)
    if fern:
        atlas = ((.14,.026), (.989,.026), (.989,.469), (.14,.469))
    else:
        atlas = ((.026,.019), (.405,.019), (.405,.39), (.026,.39))
    cards, card_uvs, faces = [], [], []
    for center in leaf_pos[indices]:
        az = rng.uniform(0, math.tau)
        tilt = rng.uniform(.22, 1.37) * rng.choice((-1, 1))
        size = scale * rng.uniform(.054, .095)
        across = size * np.array((math.cos(az), 0, math.sin(az)))
        depth = size * (.57 if fern else .83) * np.array(
            (-math.sin(az)*math.sin(tilt), math.cos(tilt), math.cos(az)*math.sin(tilt)))
        first = len(cards)
        for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1)):
            vertex = center + x*across + y*depth
            vertex[1] = min(vertex[1], bottom+scale)
            cards.append(vertex)
        card_uvs.extend(atlas)
        faces.append((first, first+1, first+2, first+3))

    foliage = material(f'Tán lá · {name}', 'ffffff', .88)
    image_texture(foliage, folder/'leaves_rgba.png', 'Base Color', alpha=True)
    crown = mesh(f'Tán · {name}', points(np.array(cards)), faces, foliage,
                 uv=coords(np.array(card_uvs)))
    return trunk, crown


def vegetation(height, source):
    tree_models = [tree_parts(source, name) for name in ('tree_small_02', 'jacaranda_tree')]
    rng = random.Random(1238)
    for group, trees in GREENERY.items():
        parent = bpy.data.objects.new(group, None)
        bpy.context.collection.objects.link(parent)
        for i, (x, z, meters) in enumerate(trees):
            if abs(road_z(x)-z) < 1.1 or (abs(x) <= 6.7 and z > -4.2) or in_rail_pit(x,z):
                raise ValueError(f'Cây lấn đường hoặc sân: {x}, {z}')
            h = meters / METERS_PER_UNIT
            angle = rng.uniform(0, math.tau)
            model = tree_models[0 if group == 'TreesNear' and i < 3 else (1 if i%3 != 0 else 0)]
            for prototype in model:
                part = bpy.data.objects.new(prototype.name, prototype.data)
                bpy.context.collection.objects.link(part)
                part.parent = parent
                part.location = (x, -z, height(x,z)-.025)
                part.rotation_euler.z = angle
                part.scale = (h, h, h)
    for prototypes in tree_models:
        for obj in prototypes:
            bpy.data.objects.remove(obj, do_unlink=True)


def main(blend_file, glb_file, source):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    height = make_height(source)
    terrain(height, source)
    hard_surfaces(height)
    vegetation(height, source)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.export_scene.gltf(filepath=str(glb_file), export_format='GLB', export_animations=False,
                             export_gpu_instances=True, export_vertex_color='ACTIVE', export_image_quality=82)
    bpy.ops.file.pack_all()
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_file), compress=True)


if __name__ == '__main__':
    main(*(Path(value).resolve() for value in sys.argv[sys.argv.index('--')+1:]))
