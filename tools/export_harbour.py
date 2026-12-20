"""Export the playable course and bicycle from the Harbour Drop Blender scene."""
from pathlib import Path
import json
import sys
from math import cos, pi, radians, sin, sqrt, tau
from mathutils import Quaternion, Vector
import bpy
import bmesh

project = Path(__file__).resolve().parents[1]
output = project.parent / 'harbour-drop'
scene = bpy.context.scene
shared_only = '--' in sys.argv and 'shared' in sys.argv[sys.argv.index('--')+1:]
stage = bpy.data.objects['Harbour Drop | course coordinates']
rider = bpy.data.objects['BMX | recorded position']
pose = bpy.data.objects['BMX | pitch and banking']

def export(name, objects, animations=False):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(output / (name + '.glb')),
        use_selection=True, export_animations=animations, export_yup=True, export_apply=True,
        export_frame_range=False, export_animation_mode='ACTIVE_ACTIONS',
    )

def localize_city(obj, inverse):
    matrix = inverse @ obj.matrix_world
    bounds = [matrix @ vertex.co for vertex in obj.data.vertices]
    if not bounds:
        return False
    if not any(-240 < co.x < 650 and abs(co.y) < 460 for co in bounds):
        return False
    obj.parent = None
    obj.matrix_world = matrix
    if all(-250 < co.x < 660 and abs(co.y) < 480 for co in bounds):
        return True
    # The district contains material-batched meshes that span the island.
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    outside = []
    for face in bm.faces:
        points = [matrix @ v.co for v in face.verts]
        if (max(v.x for v in points) < -250 or min(v.x for v in points) > 660
            or min(v.y for v in points) > 480 or max(v.y for v in points) < -480):
            outside.append(face)
    bmesh.ops.delete(bm, geom=outside, context='FACES')
    has_faces = bool(bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    return has_faces

inverse = stage.matrix_world.inverted()
city = []
coast = []
for col in scene.collection.children:
    if col.name.startswith(('01  Lagos', '02  Streets', 'District study · Shoreline',
                            'District study · Concept', 'District study · Roofs',
                            'District study · Street trees', '03  Broad Street architecture')):
        for obj in col.objects:
            if col.name.startswith('03 ') and obj.name.startswith(('Aluminium glazing frames', 'Window sills', 'Roller shutter slats', 'Recessed reveals')):
                continue
            if obj.type == 'MESH' and 'water' not in obj.name.lower() and localize_city(obj, inverse):
                city.append(obj)
                if col.name.startswith(('District study · Concept infill', 'District study · Street trees')):
                    coast.append(obj)
stage.location = (0, 0, 0)
stage.rotation_euler = (0, 0, 0)
bpy.context.view_layer.update()
route = list(bpy.data.collections['Harbour Drop | elevated route'].objects)
# Procedural colour ramps are not part of glTF. Preserve each authored
# surface's base colour so that the exported model retains its palette.
for mat in {m for obj in city for m in obj.data.materials if m and m.use_nodes}:
    shader = next((n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not shader:
        continue
    base = shader.inputs['Base Color']
    if base.is_linked and base.links[0].from_node.type == 'VALTORGB':
        mat.node_tree.links.remove(base.links[0])
        base.default_value = mat.diffuse_color
for obj in route:
    if obj.type == 'MESH' and any(m and m.name == 'Worn charcoal asphalt' for m in obj.data.materials):
        obj.location.z += .017
if not shared_only:
    export('harbour-environment-raw', route + city)
export('harbour-course-raw', route + coast)
district=json.loads((project.parent/'reference-review/district-data.json').read_text())
obstacles=[]
for item in district['infill']:
    x,y,_=item['p']
    local=inverse @ Vector((x,y,0))
    if not (-250 < local.x < 660 and abs(local.y)<480):
        continue
    c,s=cos(item['angle']),sin(item['angle'])
    w,d=item['width']/2,item['depth']/2
    obstacles.append([[round(x+u*c-v*s,3),round(-(y+u*s+v*c),3)]
                      for u,v in [(-w,-d),(w,-d),(w,d),(-w,d)]])
(project/'public/harbour-obstacles.json').write_text(json.dumps(obstacles,separators=(',',':'))+'\n')
if shared_only:
    sys.exit(0)

for obj in (rider, pose, *list(pose.children)):
    obj.animation_data_clear()
rider.parent = None
rider.location = (0, 0, 0)
pose.rotation_euler = (0, 0, 0)
for obj in pose.children:
    if 'wheel spin' in obj.name:
        obj.rotation_euler = (0, 0, 0)
crank = bpy.data.objects.new('BMX pedal axle', None)
bpy.data.collections['Harbour Drop | BMX and Tare'].objects.link(crank)
crank.parent = pose
crank.location = (-.05, 0, .39)
for name in ('Crank arm', 'Pedal', 'Crank arm.001', 'Pedal.001'):
    obj = bpy.data.objects[name]
    obj.parent = crank
    obj.location -= crank.location

armature = next(o for o in pose.children if o.type == 'ARMATURE')
bones = armature.pose.bones
def update():
    bpy.context.view_layer.update()

def aim(bone, direction):
    bind = bone.bone.matrix_local
    if bone.parent:
        bind = bone.parent.matrix @ bone.parent.bone.matrix_local.inverted() @ bind
    q = bind.to_quaternion()
    desired = (q @ Vector((0, 1, 0))).rotation_difference(direction.normalized()) @ q
    bone.rotation_quaternion = q.inverted() @ desired
    update()

def reach(upper, lower, target, pole):
    start = upper.head.copy()
    delta = target - start
    length = min(delta.length, upper.length + lower.length - .001)
    unit = delta.normalized()
    bend = (pole - unit * pole.dot(unit)).normalized()
    along = (upper.length**2 - lower.length**2 + length**2) / (2 * length)
    joint = start + unit * along + bend * sqrt(max(upper.length**2 - along**2, 0))
    aim(upper, joint - start)
    aim(lower, start + unit * length - joint)

for bone in bones:
    bone.rotation_mode = 'QUATERNION'
    bone.rotation_quaternion = Quaternion()
    bone.location = Vector()
hip = (bones['upperleg01.L'].bone.head_local + bones['upperleg01.R'].bone.head_local) * .5
root = bones['root']
root.location = root.bone.matrix_local.to_quaternion().inverted() @ (Vector((0, -.22, 1.025)) - hip)
for name, angle in [('spine05', -13), ('spine03', -13), ('spine01', -7), ('head', 20)]:
    bone = bones[name]
    axis = bone.bone.matrix_local.to_quaternion().inverted() @ Vector((1, 0, 0))
    bone.rotation_quaternion = Quaternion(axis, radians(angle))
update()
for side, sign in [('L', -1), ('R', 1)]:
    reach(bones['upperarm01.' + side], bones['lowerarm01.' + side],
          Vector((sign * .286, .302, 1.188)), Vector((sign * .50, -.23, -.7)))
    aim(bones['wrist.' + side], Vector((0, 1, -.08)))

for frame in range(1, 26):
    angle = (frame - 1) * tau / 24
    for side, sign in [('L', -1), ('R', 1)]:
        reach(bones['upperleg01.' + side], bones['lowerleg01.' + side],
              Vector((sign * .15, -.142 - sign * .135 * sin(angle), .45 - sign * .135 * cos(angle))),
              Vector((sign * .25, 1, .23)))
        aim(bones['foot.' + side], Vector((0, 1, -.07)))
    for bone in bones:
        bone.keyframe_insert('location', frame=frame, group=bone.name)
        bone.keyframe_insert('rotation_quaternion', frame=frame, group=bone.name)
    crank.rotation_euler.y = angle
    crank.keyframe_insert('rotation_euler', frame=frame)
armature.animation_data.action.name = 'Tare Pedal'
crank.animation_data.action.name = 'BMX Crank'
scene.frame_start, scene.frame_end = 1, 25
scene.frame_set(1)
bpy.context.view_layer.update()
export('harbour-bike-raw', [rider, *rider.children_recursive], animations=True)
