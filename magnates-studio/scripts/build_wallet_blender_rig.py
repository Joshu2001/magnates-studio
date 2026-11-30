"""Build the Blender-authored bifold wallet rig and Magnates native scene package.

Run with:
  blender --background --python scripts/build_wallet_blender_rig.py

The .blend and GLB retain the Blender armature and animation. The companion
scene JSON bakes each rigid wallet part's evaluated transform into the native
Magnates scene format so it can be edited in the existing 3D workshop.
"""
from __future__ import annotations

import base64
import json
import math
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/regaarder-wallet-check-reveal/wallet-rig"
OUT.mkdir(parents=True, exist_ok=True)
FPS = 24
DURATION = 6.25
FRAME_END = 1 + round(FPS * DURATION)
TEXTURE_PATH = OUT / "wallet-leather.png"


def make_leather_texture(path: Path) -> None:
    import random
    random.seed(42)
    size = 384
    image = bpy.data.images.new("Worn Brown Leather", width=size, height=size, alpha=False)
    pixels = [0.0] * (size * size * 4)
    pores = {}
    for _ in range(2500):
        px, py = random.randrange(size), random.randrange(size)
        pores[(px, py)] = random.random() * .35 + .1
    for y in range(size):
        for x in range(size):
            wave = math.sin(x * .19 + math.sin(y * .07)) * 2.7 + math.sin(y * .31) * 1.4
            grain = math.sin(x * .81 + y * .13) * .85 + math.sin(x * .17 - y * .93) * .8
            noise = random.random() * 4.2 - 2.1
            pore = 0.0
            for px in range(x - 1, x + 2):
                for py in range(y - 1, y + 2):
                    depth = pores.get((px, py), 0)
                    if depth:
                        pore = max(pore, depth * (1 - math.hypot(x - px, y - py) / 3))
            value = wave + grain + noise - pore * 14
            idx = (y * size + x) * 4
            pixels[idx:idx + 4] = [
                max(0, min(1, (.235 * 255 + value) / 255)),
                max(0, min(1, (.112 * 255 + value * .58) / 255)),
                max(0, min(1, (.052 * 255 + value * .32) / 255)),
                1.0,
            ]
    image.pixels.foreach_set(pixels)
    image.filepath_raw = str(path)
    image.file_format = 'PNG'
    image.save()
    image.pack()


def set_scene() -> None:
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.armatures):
        for block in list(datablocks):
            if block.users == 0:
                datablocks.remove(block)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 24
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = FRAME_END
    scene.render.image_settings.file_format = 'PNG'
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'AgX'
    scene.world.color = (.035, .04, .055)


def material(name: str, color: tuple[float, float, float], roughness=.65, metallic=0.0, texture=False):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metallic
    if texture:
        img = bpy.data.images.load(str(TEXTURE_PATH), check_existing=True)
        tex = mat.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image = img
        mat.node_tree.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    return mat


def create_armature():
    arm_data = bpy.data.armatures.new('Wallet Hinge Skeleton')
    arm = bpy.data.objects.new('Wallet Rig · Armature', arm_data)
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for existing in list(arm_data.edit_bones):
        arm_data.edit_bones.remove(existing)
    bones = {}
    definitions = {
        'wallet_root': ((0, 0, 0), (0, .25, 0), None),
        'base_panel': ((.02, 0, 0), (.02, .22, 0), 'wallet_root'),
        'cover_hinge': ((0, 0, 0), (0, .24, 0), 'wallet_root'),
        'paper_exit': ((.62, 0, .18), (.62, .22, .18), 'wallet_root'),
    }
    for name, (head, tail, parent) in definitions.items():
        bone = arm_data.edit_bones.new(name)
        bone.head = head
        bone.tail = tail
        bone.use_connect = False
        if parent:
            bone.parent = bones[parent]
        bones[name] = bone
    bpy.ops.object.mode_set(mode='OBJECT')
    arm.show_in_front = True
    arm.display_type = 'WIRE'
    return arm


def rounded_panel(name, center, dimensions, mat, bone, bevel=.06, part='leather'):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    mod = obj.modifiers.new('Soft stitched leather edge', 'BEVEL')
    mod.width = bevel
    mod.segments = 4
    mod.profile = .5
    obj.modifiers.new('Weighted corner normals', 'WEIGHTED_NORMAL')
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.modifiers.clear()
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    obj['wallet_rig_part'] = part
    parent_to_bone(obj, bone)
    return obj


def parent_to_bone(obj, bone_name):
    arm = bpy.data.objects['Wallet Rig · Armature']
    world = obj.matrix_world.copy()
    obj.parent = arm
    obj.parent_type = 'BONE'
    obj.parent_bone = bone_name
    parent_matrix = arm.matrix_world @ arm.data.bones[bone_name].matrix_local
    obj.matrix_parent_inverse = parent_matrix.inverted()
    obj.matrix_world = world


def curve_line(name, points, bevel, mat, bone, part='stitch'):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.resolution_u = 2
    curve.bevel_depth = bevel
    curve.bevel_resolution = 2
    spline = curve.splines.new('POLY')
    spline.points.add(len(points) - 1)
    for point, co in zip(spline.points, points):
        point.co = (*co, 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    obj['wallet_rig_part'] = part
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.object
    obj.select_set(False)
    parent_to_bone(obj, bone)
    return obj


def create_text(name, content, location, size, mat, bone, part):
    curve = bpy.data.curves.new(name, 'FONT')
    curve.body = content
    curve.size = size
    curve.extrude = .001
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.data.materials.append(mat)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.object
    obj.select_set(False)
    obj['wallet_rig_part'] = part
    parent_to_bone(obj, bone)
    return obj


def animate(arm):
    scene = bpy.context.scene
    scene.frame_set(1)
    root = arm.pose.bones['wallet_root']
    hinge = arm.pose.bones['cover_hinge']
    paper = arm.pose.bones['paper_exit']
    for bone in (root, hinge, paper):
        bone.rotation_mode = 'XYZ'

    def frame(time):
        scene.frame_set(1 + round(time * FPS))

    for t, y, s in [(0, -.55, .20), (1.33, -.16, .56), (6.25, -.16, .56)]:
        frame(t)
        root.location = (0, y, 0)
        root.scale = (s, s, s)
        root.keyframe_insert('location', group='Root · Lift / Scale', frame=scene.frame_current)
        root.keyframe_insert('scale', group='Root · Lift / Scale', frame=scene.frame_current)
    for t, degrees in [(0, 0), (1.33, 0), (1.52, 90), (1.73, 180), (6.25, 180)]:
        frame(t)
        hinge.rotation_euler = (0, math.radians(degrees), 0)
        hinge.keyframe_insert('rotation_euler', group='Hinge · Open', frame=scene.frame_current)
    for t, loc, scale in [
        (0, (.62, .02, .19), .015),
        (2.07, (.62, .02, .19), .12),
        (2.30, (.48, .18, .32), .40),
        (3.32, (.10, .98, .48), 1.10),
        (5.80, (-.10, 1.18, .92), 2.05),
        (6.25, (-.10, 1.18, .92), 2.05),
    ]:
        frame(t)
        paper.location = loc
        paper.scale = (scale, scale, scale)
        paper.keyframe_insert('location', group='Paper · Pocket Exit', frame=scene.frame_current)
        paper.keyframe_insert('scale', group='Paper · Pocket Exit', frame=scene.frame_current)
    action = arm.animation_data.action
    action.name = 'Wallet · Lift, Hinge Open, Check Exit'
    for fc in action.fcurves:
        for key in fc.keyframe_points:
            key.interpolation = 'BEZIER'
            key.handle_left_type = 'AUTO_CLAMPED'
            key.handle_right_type = 'AUTO_CLAMPED'
    scene.frame_set(1)


def configure_camera_and_lights():
    bpy.ops.object.camera_add(location=(2.4, 1.9, 5.2))
    camera = bpy.context.object
    camera.name = 'Wallet Preview Camera'
    camera.data.lens = 52
    direction = Vector((0, .10, 0)) - camera.location
    camera.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = camera
    for name, loc, power, color, size in [
        ('Key · softbox', (1.4, 3.4, 3.5), 460, (1.0, .78, .56), 4.0),
        ('Fill · cool', (-3.0, 1.3, 2.2), 250, (.58, .70, 1.0), 4.0),
        ('Rim · edge', (1.0, 2.5, -2.7), 420, (.92, .78, .58), 3.0),
    ]:
        bpy.ops.object.light_add(type='AREA', location=loc)
        light = bpy.context.object
        light.name = name
        light.data.energy = power
        light.data.shape = 'DISK'
        light.data.size = size
        light.data.color = color
        light.rotation_euler = (Vector((0, 0, 0)) - light.location).to_track_quat('-Z', 'Y').to_euler()


def make_wallet(arm):
    leather = material('Leather · worn umber', (.25, .115, .052), .74, texture=True)
    inner = material('Leather · interior', (.16, .075, .034), .82, texture=True)
    edge = material('Burnished seam', (.075, .035, .021), .6)
    stitch = material('Warm thread', (.58, .36, .19), .82)
    card = material('Card · charcoal blue', (.14, .19, .22), .42)
    card2 = material('Card · muted gray', (.38, .39, .37), .5)
    paper = material('Check · warm ivory', (.91, .88, .78), .8)
    ink = material('Check · charcoal ink', (.12, .14, .16), .72)
    brass = material('Small brass snap', (.55, .34, .11), .28, .72)

    # Main body and the cover are separate rigid surfaces on the real hinge bone.
    rounded_panel('Base · outer leather shell', (.60, 0, 0), (1.25, 1.60, .14), leather, 'base_panel', .10, 'base')
    rounded_panel('Base · inner leather lining', (.60, 0, .078), (1.17, 1.51, .018), inner, 'base_panel', .08, 'base')
    rounded_panel('Hinged cover · outer face', (.60, 0, .15), (1.22, 1.57, .12), leather, 'cover_hinge', .10, 'cover')
    rounded_panel('Hinged cover · inner lining', (.60, 0, .078), (1.14, 1.47, .022), inner, 'cover_hinge', .08, 'cover')

    # Three visible card pockets on the fixed half and three on the moving flap.
    for bone, z, prefix in [('base_panel', .105, 'Base pocket'), ('cover_hinge', -.103, 'Cover pocket')]:
        for i, y in enumerate((.40, .06, -.28), 1):
            rounded_panel(f'{prefix} {i}', (.61, y, z), (1.02, .36, .035), inner, bone, .055, 'pocket')
            rounded_panel(f'{prefix} lip {i}', (.61, y + .065, z + (-.023 if bone == 'cover_hinge' else .023)), (.90, .19, .018), leather, bone, .035, 'pocket')
        # Insert cards protruding from their slots.
        for i, y in enumerate((.43, .09, -.25), 1):
            rounded_panel(f'{prefix} card {i}', (.61, y, z + (-.042 if bone == 'cover_hinge' else .042)), (.77, .29, .012), card if i != 2 else card2, bone, .025, 'card')

    # Center ID window and a discreet snap detail.
    rounded_panel('ID window frame', (.61, -.55, .108), (.80, .38, .035), edge, 'base_panel', .05, 'detail')
    rounded_panel('ID window insert', (.61, -.55, .13), (.68, .27, .012), card2, 'base_panel', .035, 'detail')
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=.055, location=(1.09, -.61, .19))
    snap = bpy.context.object
    snap.name = 'Brass snap'
    snap.scale = (1, 1, .34)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    snap.data.materials.append(brass)
    snap['wallet_rig_part'] = 'detail'
    parent_to_bone(snap, 'cover_hinge')

    # Perimeter seams as real, bevelled curves grouped by the panel they follow.
    cover_perimeter = [(.08, .68, .218), (1.12, .68, .218), (1.18, .62, .218), (1.18, -.62, .218), (1.12, -.68, .218), (.08, -.68, .218)]
    base_perimeter = [(.08, .68, .10), (1.12, .68, .10), (1.18, .62, .10), (1.18, -.62, .10), (1.12, -.68, .10), (.08, -.68, .10)]
    curve_line('Cover · perimeter stitching', cover_perimeter, .006, stitch, 'cover_hinge', 'stitch')
    curve_line('Base · perimeter stitching', base_perimeter, .005, stitch, 'base_panel', 'stitch')

    # Small paper check sits in the wallet and is driven by the separate paper bone.
    rounded_panel('Regaarder check · paper', (.62, .02, .20), (1.15, .72, .018), paper, 'paper_exit', .025, 'paper')
    rounded_panel('Check · top rule', (.62, .265, .214), (.96, .012, .004), ink, 'paper_exit', .003, 'paper-ink')
    rounded_panel('Check · signature rule', (.68, -.15, .214), (.62, .008, .004), ink, 'paper_exit', .002, 'paper-ink')
    create_text('Check · bank heading', 'NORTHSTAR TRUST', (.15, .245, .218), .075, ink, 'paper_exit', 'paper-ink')
    create_text('Check · payee', 'REGAARDER', (.15, .075, .218), .10, ink, 'paper_exit', 'paper-ink')
    create_text('Check · amount', '$ 60.00', (.67, .075, .218), .075, ink, 'paper_exit', 'paper-ink')
    create_text('Check · memo', 'MONTHLY SUBSCRIPTION', (.15, -.265, .218), .047, ink, 'paper_exit', 'paper-ink')

    # Reveal thread, cards and stitched construction as named parts in the source.
    for obj in bpy.context.scene.objects:
        if obj.type == 'MESH' and obj.parent_bone:
            obj['wallet_rig_bone'] = obj.parent_bone
    animate(arm)
    return leather


def linear_to_hex(color):
    def convert(v):
        v = max(0, min(1, v))
        v = 12.92 * v if v <= .0031308 else 1.055 * (v ** (1 / 2.4)) - .055
        return round(v * 255)
    return '#%02x%02x%02x' % tuple(convert(c) for c in color[:3])


def build_native_scene(texture_data):
    scene = bpy.context.scene
    depsgraph = bpy.context.evaluated_depsgraph_get()
    frames = [0, .5, 1.0, 1.33, 1.50, 1.73, 2.07, 2.30, 3.32, 4.2, 5.8, 6.25]
    nodes = [
        {'id': 'wallet-camera', 'type': 'camera', 'name': 'Wallet camera', 'position': [1.85, 1.45, 4.0], 'rotation': [0, 0, 0], 'scale': [1, 1, 1], 'visible': True, 'target': [0, .12, 0], 'fov': 36},
        {'id': 'wallet-key', 'type': 'light', 'name': 'Wallet key softbox', 'position': [2.3, 3.1, 3.5], 'rotation': [-35, 25, 0], 'scale': [1, 1, 1], 'visible': True, 'lightType': 'directional', 'color': '#ffe2bd', 'intensity': 3.0, 'castShadow': True},
        {'id': 'wallet-fill', 'type': 'light', 'name': 'Wallet cool fill', 'position': [-3, 1.7, 2.2], 'rotation': [-18, -40, 0], 'scale': [1, 1, 1], 'visible': True, 'lightType': 'directional', 'color': '#b4c8ef', 'intensity': 1.25},
        {'id': 'wallet-rim', 'type': 'light', 'name': 'Wallet warm rim', 'position': [1.1, 2.8, -3], 'rotation': [-150, 20, 0], 'scale': [1, 1, 1], 'visible': True, 'lightType': 'directional', 'color': '#f5d5a3', 'intensity': 2.0},
    ]
    scene = bpy.context.scene
    mesh_objects = [o for o in scene.objects if o.type == 'MESH' and o.get('wallet_rig_part')]
    for object_index, obj in enumerate(mesh_objects):
        name = obj.name
        safe = ''.join(c.lower() if c.isalnum() else '-' for c in name).strip('-')
        mesh = obj.to_mesh(preserve_all_data_layers=True, depsgraph=depsgraph)
        mesh.calc_loop_triangles()
        uv_layer = mesh.uv_layers.active
        positions, normals, uvs, indices = [], [], [], []
        lookup = {}
        for tri in mesh.loop_triangles:
            for loop_index in tri.loops:
                loop = mesh.loops[loop_index]
                v_index = loop.vertex_index
                uv = tuple(round(float(c), 6) for c in (uv_layer.data[loop_index].uv if uv_layer else (0, 0)))
                normal = tuple(round(float(c), 6) for c in loop.normal)
                key = (v_index, uv, normal)
                if key not in lookup:
                    lookup[key] = len(positions) // 3
                    positions.extend(float(c) for c in mesh.vertices[v_index].co)
                    normals.extend(normal)
                    uvs.extend(uv)
                indices.append(lookup[key])
        obj.to_mesh_clear()
        if not indices:
            continue
        material_def = obj.data.materials[0] if obj.data.materials else None
        color = linear_to_hex(material_def.diffuse_color if material_def else (.4, .3, .2, 1))
        roughness = float(material_def.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value) if material_def and material_def.use_nodes else .6
        pbr = {'color': color, 'roughness': roughness, 'metalness': 0}
        if material_def and material_def.name == 'Leather · worn umber' and obj.name in ('Base · outer leather shell', 'Hinged cover · outer face'):
            pbr['maps'] = {'color': texture_data}
        if material_def and material_def.name.startswith('Brass'):
            pbr['metalness'] = .72
        obj['wallet_rig_node_id'] = safe
        obj['wallet_rig_part'] = str(obj.get('wallet_rig_part', 'detail'))
        track_keys = {'position': [], 'rotation': [], 'scale': []}
        for time in frames:
            scene.frame_set(1 + round(time * FPS))
            depsgraph.update()
            evaluated_obj = obj.evaluated_get(depsgraph)
            loc, quat, scale = evaluated_obj.matrix_world.decompose()
            euler = quat.to_euler('XYZ')
            values = {
                'position': [round(float(v), 6) for v in loc],
                'rotation': [round(math.degrees(float(v)), 5) for v in euler],
                'scale': [max(.001, round(abs(float(v)), 6)) for v in scale],
            }
            for prop, value in values.items():
                track_keys[prop].append({'time': time, 'value': value, 'ease': 'smooth'})
        first = {prop: keys[0]['value'] for prop, keys in track_keys.items()}
        nodes.append({
            'id': 'wallet-' + safe,
            'type': 'mesh',
            'name': name,
            'position': first['position'],
            'rotation': first['rotation'],
            'scale': first['scale'],
            'visible': True,
            'walletRigPart': obj['wallet_rig_part'],
            'walletRigBone': str(obj.get('wallet_rig_bone', '')),
            'material': pbr,
            'meshData': {'positions': positions, 'indices': indices, 'uv': uvs, 'normal': normals},
            'tracks': track_keys,
        })
    return {
        'schema': 'regaarder-native3d-v1',
        'version': 1,
        'name': 'Blender wallet rig · Regaarder check reveal',
        'duration': DURATION,
        'cameraId': 'wallet-camera',
        'background': '#151820',
        'transparentBackground': True,
        'lighting': {'exposure': .92, 'ambient': .72},
        'walletRig': {'source': 'Blender armature → rigid part transform tracks', 'hingeNode': 'cover_hinge', 'paperNode': 'paper_exit'},
        'nodes': nodes,
    }


def export_assets():
    set_scene()
    make_leather_texture(TEXTURE_PATH)
    arm = create_armature()
    make_wallet(arm)
    configure_camera_and_lights()
    scene = bpy.context.scene
    scene.render.filepath = str(OUT / 'wallet-rig-preview.png')
    scene.frame_set(1 + round(4.2 * FPS))
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'regaarder-wallet-rig.blend'))
    try:
        bpy.ops.export_scene.gltf(filepath=str(OUT / 'regaarder-wallet-rig.glb'), export_format='GLB', use_selection=False, export_animations=True, export_skins=True, export_materials='EXPORT', export_apply=False)
    except Exception as exc:
        raise RuntimeError(f'GLB export failed: {exc}') from exc

    image_uri = 'data:image/png;base64,' + base64.b64encode(TEXTURE_PATH.read_bytes()).decode('ascii')
    native_scene = build_native_scene(image_uri)
    (OUT / 'regaarder-wallet-rig.scene.json').write_text(json.dumps(native_scene, separators=(',', ':')))
    scene.render.filepath = str(OUT / 'wallet-rig-preview.png')
    scene.frame_set(1 + round(4.2 * FPS))
    bpy.ops.render.render(write_still=True)
    print('WALLET_RIG_ASSETS_READY', json.dumps({
        'blend': str(OUT / 'regaarder-wallet-rig.blend'),
        'glb': str(OUT / 'regaarder-wallet-rig.glb'),
        'scene': str(OUT / 'regaarder-wallet-rig.scene.json'),
        'preview': str(OUT / 'wallet-rig-preview.png'),
        'nodes': len(native_scene['nodes']),
        'mesh_parts': len(native_scene['nodes']) - 4,
        'rig_bones': [b.name for b in arm.data.bones],
    }))


if __name__ == '__main__':
    export_assets()
