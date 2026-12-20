"""Add a relaxed finger pose to Tare, preserving original grips on vehicles."""
import bpy
import math
import sys
from mathutils import Vector
from pathlib import Path

dest=Path(sys.argv[sys.argv.index('--')+1])
body=next(o for o in bpy.context.scene.objects if 'face, arms' in o.name)
rig=body.parent
keys=body.data.shape_keys.key_blocks
if 'RelaxedHands' in keys:
    body.shape_key_remove(keys['RelaxedHands'])
relaxed=body.shape_key_add(name='RelaxedHands',from_mix=False)
# Project the neutral hand into a local frame from wrist to fingertips.
along=Vector((-.3122,.7292,-.6089))
wide=Vector((.6375,.6360,.4348))
palm=Vector((.7044,-.2524,-.6635))
origin=Vector((-.515,.228,1.161))

for vert in relaxed.data:
    co=vert.co.copy()
    if abs(co.x)<.455 or co.y<.218 or co.z>1.22:
        continue
    sign=-1 if co.x>0 else 1
    co.x*=sign
    delta=co-origin
    u,v,w=delta.dot(along),delta.dot(wide),delta.dot(palm)
    if v>.055 and u<.13:
        # Draw the thumb toward the forefinger without deforming the palm.
        co-=wide*(max(0,v-.055)*.49)
        co+=palm*(max(0,v-.055)*.29)
    elif u>.095:
        # Fold the fingers gradually, increasing the bend toward the little finger.
        knuckle=.109+.19*v
        length=max(0,u-knuckle)
        theta=(12.8-55*v)*length
        if theta>0:
            radius=length/theta
            co+=along*((radius-w)*math.sin(theta)-length)
            co+=palm*((radius-w)*(1-math.cos(theta)))
            co-=wide*(v*min(.38,4.2*length))
    co.x*=sign
    vert.co=co
bpy.ops.object.select_all(action='DESELECT')
for child in rig.children: child.select_set(True)
rig.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Tare Studio.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(dest/'Tare Studio.glb'),export_format='GLB',use_selection=True,
                          export_animations=False,export_yup=True,export_rest_position_armature=True)
