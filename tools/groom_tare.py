"""Fit hair, beard and a rope chain to Tare's existing bound mesh in Blender."""
import bpy
from math import pi, sin, cos, exp, sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from pathlib import Path
from random import Random
import sys

dest = Path(sys.argv[sys.argv.index('--')+1])
rng = Random(211)
body = next(o for o in bpy.context.scene.objects if 'face, arms' in o.name)
rig = body.parent
for child in list(rig.children):
    if 'strands' in child.name:
        bpy.data.objects.remove(child,do_unlink=True)

bpy.ops.object.select_all(action='DESELECT')
body.select_set(True)
bpy.context.view_layer.objects.active = body
modifier = body.modifiers.new("Skin contours","SUBSURF")
modifier.levels = 1
bpy.ops.object.modifier_move_to_index(modifier=modifier.name,index=0)
bpy.ops.object.modifier_apply(modifier=modifier.name)
tree = BVHTree.FromPolygons([v.co for v in body.data.vertices],[p.vertices[:] for p in body.data.polygons])

# The upper lid travels over the cornea while the lower lid rises slightly.
body.shape_key_add(name='Basis')
blink=body.shape_key_add(name='Blink')
for v in blink.data:
    x,y,z=v.co
    width=abs(abs(x)-.034)
    if width>.022 or y<.136 or abs(z-1.744)>.015:
        continue
    falloff=min(1,(.022-width)/.009)*min(1,(y-.136)/.004)
    if z>1.744:
        v.co.z-=.0069*falloff*min(1,(1.759-z)/.009)
        v.co.y+=.0013*falloff
    else:
        v.co.z+=.0023*falloff*min(1,(z-1.729)/.009)
        v.co.y+=.0015*falloff

def material(name,color,rough,metal=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*color,1)
    node.inputs['Metallic'].default_value=metal
    node.inputs['Roughness'].default_value=rough
    return m

hair=material('Tare · coiled crop',(.014,.010,.008),.8)
facial=material('Tare · short dark facial hair',(.012,.008,.006),.91)
gold=material('Tare · woven gold',(.98,.54,.12),.25,.56)
points=[]
faces=[]

def finish(name,mat,bone):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(points,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    body.users_collection[0].objects.link(obj)
    obj.parent=rig
    obj.data.materials.append(mat)
    for poly in mesh.polygons:
        poly.use_smooth=True
    group=obj.vertex_groups.new(name=bone)
    group.add(list(range(len(points))),1,'REPLACE')
    obj.modifiers.new('Bound to Tare','ARMATURE').object=rig
    points.clear()
    faces.clear()

def tuft(center,axis,radius,height):
    axis=axis.normalized()
    tangent=axis.orthogonal().normalized()
    side=axis.cross(tangent)
    start=len(points)
    phase=rng.random()*pi
    for k in range(5):
        t=phase+2*pi*k/5
        points.append(center+(tangent*cos(t)+side*sin(t))*radius*rng.uniform(.83,1.19))
    points.append(center+axis*height+tangent*radius*.35)
    points.append(center-axis*height)
    for k in range(5):
        a=start+k
        b=start+(k+1)%5
        faces.extend([(a,b,start+5),(b,a,start+6)])

def saturate(x):
    return min(1,max(0,x))

# Build a continuous clipped cap underneath the irregular curl silhouettes.
center=Vector((0,.054,1.752))
def scalp(theta,t):
    front=cos(theta)
    angle=(1.45-.385*front+.093*sin(theta)**2)*t
    direction=Vector((sin(angle)*sin(theta),sin(angle)*front,cos(angle)))
    point,normal,_,_=tree.ray_cast(center+direction*.25,-direction)
    return point,normal

columns=100
for row in range(25):
    for col in range(columns):
        p,n=scalp(col*2*pi/columns,(row+.01)/24.01)
        points.append(p+n*(.001+.012*(1-(row/24)**3)*rng.uniform(.72,1)))
        if row:
            a=(row-1)*columns+col
            b=(row-1)*columns+(col+1)%columns
            faces.append((a,b,b+columns,a+columns))
for i in range(5300):
    t=sqrt(rng.random())
    p,n=scalp(rng.random()*pi*2,t)
    fade=1-t**4
    radius=rng.uniform(.0024,.0046)*(.32+.78*fade)
    tuft(p+n*(.001+.012*fade),n,radius,radius*rng.uniform(1,1.55))
finish('Tare · textured low fade',hair,'head')

def forehead(x,z):
    return tree.ray_cast(Vector((x,.32,z)),Vector((0,-1,0)))[:2]

for sign in [-1,1]:
    for i in range(410):
        t=rng.random()
        x=sign*(.014+.047*t)
        width=.0034*(1-t**3)
        z=1.760+.005*sin(t*2.85)-.002*t+rng.uniform(-width,width)
        p,n=forehead(x,z)
        tuft(p+n*.001,Vector((sign*.85,-.37,.34-.69*t)),.00075,.003)
    # Taper beard at the temples and trim the lip line.
    for i in range(6500):
        x=rng.uniform(0,.078)
        z=rng.uniform(1.623,1.72)
        p,n=forehead(x*sign,z)
        if not p or p.y<.081:
            continue
        chin=1.655+.055*(x/.078)**3.45+rng.uniform(-.0025,.0025)
        moustache=x<.04 and 1.672-.009*(x/.04)**3 < z < 1.683-.012*(x/.04)**3
        if z>chin and not moustache and not (.029<x<.042 and z<1.675):
            continue
        if z<1.632+.023*(x/.078)**2 or (x<.03 and 1.656<z<1.672):
            continue
        extent=.0016 if moustache else .0013+.0031*saturate((1.68-z)/.035)
        tuft(p+n*extent*.38, n+Vector((sign*.3,0,-.68)),rng.uniform(.00065,.00128),extent*rng.uniform(.75,1.16))
finish('Tare · boxed beard and brows',facial,'head')

# Two helices follow the neckline. The low point rests against the vest.
# Ray-cast against both cloth and skin, including the folded neckline.
surfaces = [tree] + [BVHTree.FromPolygons([v.co for v in o.data.vertices],
    [p.vertices[:] for p in o.data.polygons]) for o in rig.children if o.name.startswith("Tank")]
def necklace(t):
    front=max(0,cos(t))
    z=1.583-.123*front**2.35+.014*max(0,-cos(t))
    origin=Vector(((.067+.018*front)*sin(t),.023+.068*cos(t),z))
    normal=Vector((sin(t)*.36,cos(t),1.3-.79*front)).normalized()
    hits=[surface.ray_cast(origin+normal*.25,-normal,.50)[0] for surface in surfaces]
    found=[v for v in hits if v is not None]
    return max(found,key=lambda v: v.dot(normal))+normal*.0055 if found else origin

path=[necklace(i*2*pi/360) for i in range(360)]
for _ in range(8):
    path=[(path[i-1]+2*p+path[(i+1)%360])/4 for i,p in enumerate(path)]
for strand in [-1,1]:
    base=len(points)
    for i,p in enumerate(path):
        tangent=(path[(i+1)%360]-path[i-1]).normalized()
        u=tangent.cross(Vector((0,0,1))).normalized()
        v=tangent.cross(u)
        turn=i*2*pi*55/360
        core=p+(u*cos(turn)+v*sin(turn))*.00115*strand
        for j in range(6):
            angle=j*pi/3
            points.append(core+.00165*(u*cos(angle)+v*sin(angle)))
            a=base+i*6+j
            b=base+i*6+(j+1)%6
            faces.append((a,b,base+(b-base+6)%2160,base+(a-base+6)%2160))
finish('Tare · twisted rope chain',gold,'spine01')

for child in rig.children:
    child.select_set(True)
    for mat in child.data.materials:
        if mat and 'ribbed cotton' in mat.name:
            mat.node_tree.nodes.get('Principled BSDF').inputs['Sheen Weight'].default_value=.06
rig.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Tare Studio.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(dest/'Tare Studio.glb'),export_format='GLB',use_selection=True,
                          export_animations=False,export_yup=True,export_rest_position_armature=True)
