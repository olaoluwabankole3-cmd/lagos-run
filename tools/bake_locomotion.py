"""Bake locomotion in metres at 60 Hz. The game controls horizontal travel and jump height.
--walk updates the walk and idle, --movement updates athletic and low poses.
"""
import bpy
import math
import sys
from mathutils import Quaternion, Vector
from pathlib import Path

scene = bpy.context.scene
rig = next(obj for obj in scene.objects if obj.type == 'ARMATURE')
bones = rig.pose.bones
targets = Path(sys.argv[sys.argv.index('--') + 1])
targets.mkdir(parents=True, exist_ok=True)
name = 'tare' if 'Tare' in rig.name else 'tomi'
walk_only='--walk' in sys.argv
movement_only='--movement' in sys.argv
durations={'Run':42/60,'Sprint':34/60,'Crouch':2.5,'Sneak':70/60,'Takeoff':.10,'Jump':52/60,'Leap':52/60,'Land':.30,'Roll':.9,'Prone':2.5,'Crawl':1.3,'GoProne':40/60}
actions = tuple(durations) if movement_only else ('Idle','Walk') if walk_only else ('Crouch', 'Sneak','Pivot') if '--low' in sys.argv else ('Walk', 'Run', 'Sprint', 'Jump', 'Land', 'Roll')
for track in list(rig.animation_data.nla_tracks):
    if track.name in actions:
        rig.animation_data.nla_tracks.remove(track)
    else:
        track.mute = True

X, Y, Z = Vector((1,0,0)), Vector((0,1,0)), Vector((0,0,1))
durations.update(Walk=1.,Idle=2.50,Pivot=.74)

def update():
    bpy.context.view_layer.update()

def turn(name,x=0,y=0,z=0):
    bone=bones[name]
    frame=bone.bone.matrix_local.to_quaternion()
    world=Quaternion(X,math.radians(x)) @ Quaternion(Y,math.radians(y)) @ Quaternion(Z,math.radians(z))
    bone.rotation_quaternion=frame.inverted() @ world @ frame

def shift(x=0,y=0,z=0):
    root=bones['root']
    root.location=root.bone.matrix_local.to_quaternion().inverted() @ Vector((x,y,z))

def world_orientation(bone):
    rest=bone.bone.matrix_local
    if bone.parent:
        rest=bone.parent.matrix @ bone.parent.bone.matrix_local.inverted() @ rest
    return rest.to_quaternion()

def orient(bone,world):
    bone.rotation_quaternion=world_orientation(bone).inverted() @ world
    update()

def aim(bone,direction):
    orientation=world_orientation(bone)
    delta=(orientation @ Y).rotation_difference(direction.normalized())
    orient(bone,delta @ orientation)

def reach(upper,lower,goal,pole):
    start=upper.head.copy()
    delta=goal-start
    distance=max(.028,min(delta.length,upper.length+lower.length-.003))
    direction=delta.normalized()
    lateral=(pole-direction*pole.dot(direction)).normalized()
    along=(upper.length**2-lower.length**2+distance**2)/(2*distance)
    bend=math.sqrt(max(0,upper.length**2-along**2))
    joint=start+direction*along+lateral*bend
    aim(upper,joint-start)
    aim(lower,start+direction*distance-joint)

def reset():
    for bone in bones:
        bone.rotation_mode='QUATERNION'
        bone.rotation_quaternion=Quaternion()
        bone.location=Vector()

# Coordinates are metres. +Y is forward. Phase zero is left heel contact.
def gait_curve(p, points):
    """Cubic Hermite with tangents expressed per gait cycle."""
    for (a,h,dh),(b,k,dk) in zip(points,points[1:]):
        if p <= b:
            u=(p-a)/(b-a)
            return h+(k-h)*u*u*(3-2*u)+(b-a)*u*(1-u)*(dh*(1-u)-dk*u)
    return points[-1][1]

def step_path(p, sign, ankle, idle):
    # Roll around the heel, plant the sole, then pivot on the ball of the foot.
    # The same pitch/tangent on both sides of take-off and landing prevents pops.
    sole=ankle.z+(.003 if name=='tare' else -.009)
    opening=math.radians(-sign*5)
    pitch=gait_curve(p,[(0,16,-115),(.095,0,0),(.345,0,0),(.50,-21,-231),
                   (.606,-47,-139),(.644,-50,0),(.764,-19,321),
                   (.863,2,128),(.97,18,0),(1,16,-115)])
    axis=math.radians(pitch)
    home=.381
    def roll(angle):
        pivot=-.060 if angle>0 else .191
        return (pivot*(1-math.cos(angle))-sole*math.sin(angle),
                sole*math.cos(angle)-pivot*math.sin(angle))
    along,h=roll(axis)
    y=home-p*1.65+along*math.cos(opening)
    x=sign*.079-along*math.sin(opening)
    bend=0
    if p>.345:
        bend=gait_curve(p,[(.345,0,0),(.505,9,136),(.602,24,0),(.765,0,0),(1,0,0)])
    if p>.606:
        # Leave the toe behind briefly before the shin unfolds on the forward swing.
        back,high=roll(math.radians(-47))
        front,low=roll(math.radians(16))
        y=gait_curve(p,[(.606,home-.606*1.65+back*math.cos(opening),-1.16),
                   (.637,-.497,0),(.769,-.066,4.71),(.893,.326,1.91),
                   (.963,.387,0),(1,home+front*math.cos(opening),-1.52)])
        h=gait_curve(p,[(.606,high,.16),(.694,high+.056,0),(.805,sole+.062,-.92),
                   (.88,sole+.033,-.07),(.937,sole+.028,-.12),(1,low,-.064)])
        x=gait_curve(p,[(.606,sign*.079-back*math.sin(opening),sign*.044),(.732,sign*.117,0),
                   (.938,sign*.079,0),(1,sign*.079-front*math.sin(opening),sign*.013)])
    # The fitted sole rounds away from the ankle at both ends.
    h-=gait_curve(p,[(0,.017,0),(.067,.012,-.128),(.165,.003,-.04),(.32,0,0),
                (.40,-.001,0),(.484,.010,0),(.56,.006,0),(.605,.002,-.08),
                (.70,0,0),(.91,0,0),(1,.017,0)])
    if name=='tomi':
        h+=gait_curve(p,[(0,.012,0),(.11,0,0),(.46,0,0),(.56,.002,0),(.75,0,0),(.92,0,0),(1,.012,0)])
    if idle:
        x,y,h=sign*.114,.012+sign*.034,sole
        opening,axis,bend=math.radians(-sign*9),0,0
    return Vector((x,y,h)), Quaternion(Z,opening) @ Quaternion(X,axis), bend

def promenade(t,idle):
    a=math.tau*t
    # Travel over the loaded leg. The opposite hip drops during single support.
    sway=-.033*math.sin(a-.16)+.003*math.sin(3*a-.2)
    yaw=-6.4*math.cos(a-.045)
    roll=3.1*math.sin(a+.17)
    height=gait_curve(t%.5,[(0,-.074,-.22),(.054,-.080,0),(.15,-.048,.38),
                       (.269,-.021,0),(.35,-.030,-.24),(.455,-.061,-.36),(.5,-.074,-.22)])
    lift=height+(.002*math.sin(a-.4))
    fore=.005*math.sin(2*a+.26)
    pitch=-3.3+1.15*math.sin(2*a-.65)
    if idle:
        sway=.009+.005*math.sin(a)
        roll=.65+.31*math.sin(a)
        yaw=1.5+.52*math.sin(a-.5)
        pitch=-1.2
        lift=-.018+.0017*math.sin(a)
        fore=0
    shift(sway,fore,lift)
    turn('root',pitch,roll,yaw)
    # Let the rib cage trail the hips. Stabilise the head independently.
    recoil=(.27 if idle else 1)*math.cos(a-.28)
    balance=(.22 if idle else 1)*math.sin(a-.21)
    turn('spine05',-.6,-1.80*balance,4.3*recoil)
    turn('spine03',-.53,-1.62*balance,4.75*recoil)
    turn('spine01',.3+.36*math.sin(2*a),-.47*balance,3.32*recoil)
    turn('neck01',-pitch*.56+.48*math.sin(2*a-.6),.77*balance,-2.64*recoil)
    turn('head',-pitch*.37+.56*math.cos(2*a),.6*balance,-2.28*recoil)
    for side,sign in [('L',-1),('R',1)]:
        turn('clavicle.'+side,0,-sign*(1.05+.56*math.cos(2*a)),1.45*recoil)
    update()
    for side,sign,offset in [('L',-1,0),('R',1,.5)]:
        p=(t+offset)%1
        foot=bones['foot.'+side]
        goal,rot,bend=step_path(p,sign,foot.bone.head_local,idle)
        reach(bones['upperleg01.'+side],bones['lowerleg01.'+side],goal,Vector((sign*.126,1,0)))
        orient(foot,rot @ foot.bone.matrix_local.to_quaternion())
        turn('toe1-1.'+side,x=bend)

        # A pendulum from the shoulder with delayed elbow extension and wrist follow-through.
        phase=math.tau*p
        range_factor=.963 if sign>0 else 1.015
        upper=-9.2-range_factor*21.2*math.cos(phase-.17)
        lower=18.7-range_factor*29.2*math.cos(phase-.33)+3.4*math.sin(2*phase-.5)
        out=.196+.043*math.sin(phase-.5)
        if idle:
            upper=-8.1-.92*math.cos(phase)
            lower=13.2-1.4*math.cos(phase-.38)
            out=.165
        def arm_vec(swing,sideways):
            theta=math.radians(swing)
            return Vector((sign*sideways,math.sin(theta),-math.cos(theta)))
        aim(bones['upperarm01.'+side],arm_vec(upper,out))
        aim(bones['lowerarm01.'+side],arm_vec(lower,.039 if idle else -.013+.062*math.cos(phase-.46)))
        turn('wrist.'+side,-9 if idle else -6+5.5*math.cos(phase-.57),sign*3,-sign*8)

def pivot(t):
    phase=t*math.tau
    stride=.16*.74*.57
    bounce=.075*(.5-.5*math.cos(phase*2-.59))
    shift(math.sin(phase+.16)*.033,0,-.091+bounce)
    turn('root',-4,2.5*math.sin(phase),6*math.cos(phase))
    turn('spine05',0,-math.sin(phase)*2,-4*math.cos(phase))
    turn('spine03',-1,-math.sin(phase)*2,-5*math.cos(phase))
    turn('spine01',-1,math.sin(phase)*1.5,-3.4*math.cos(phase))
    turn('neck01',4*.37,0,1.8*math.cos(phase))
    turn('head',4*.15,0,1.6*math.sin(phase))
    update()
    for side,sign,offset in sides:
        p=(t+offset)%1
        at=math.cos(p*math.tau)
        if p<.57:
            u=p/.57
            forward=stride*(.5-u)
            raise_foot=max(0,(u-.70)/.30)*.065
            pitch=13*max(0,1-u*5)-18*max(0,(u-.70)/.30)
        else:
            u=(p-.57)/.43
            forward=stride*(-.5+(u-math.sin(u*math.tau)*.13))
            raise_foot=.075*math.sin(math.pi*u)+.061*(1-u)**3
            pitch=13*math.sin(math.pi*u)-18*(1-u)**5+13*u**4
        ankle=bones['foot.'+side].bone.head_local
        foot_at(side,sign,.116,forward+ankle.y,ankle.z+raise_foot,pitch,max(0,-pitch)*.42,0,.19)
        reach(bones['upperarm01.'+side],bones['lowerarm01.'+side],
              Vector((sign*.245,.055-at*.063,1.11-at*.085)),Vector((sign*.48,-.97,-.56)))
        turn('wrist.'+side,-5,0,-sign*8)

sides=[('L',-1,0),('R',1,.5)]
def smooth(v):
    u=min(1,max(0,v))
    return u*u*(3-2*u)

def limb(angle,out):
    a=math.radians(angle)
    return Vector((out,math.sin(a),-math.cos(a)))

def arm(side,sign,upper,fore,splay=.24,inward=-.09,wrist=-8):
    aim(bones['upperarm01.'+side],limb(upper,sign*splay))
    aim(bones['lowerarm01.'+side],limb(fore,sign*inward))
    turn('wrist.'+side,wrist,sign*4,-sign*8)

def sole(side):
    return bones['foot.'+side].bone.head_local.z+(.003 if name=='tare' else -.009)

def foot_at(side,sign,x,y,z,angle,toe=0,spread=5,knee=.14):
    foot=bones['foot.'+side]
    reach(bones['upperleg01.'+side],bones['lowerleg01.'+side],Vector((x*sign,y,z)),Vector((sign*knee,1,0)))
    orient(foot,Quaternion(Z,-sign*math.radians(spread)) @ Quaternion(X,math.radians(angle)) @ foot.bone.matrix_local.to_quaternion())
    turn('toe1-1.'+side,toe)

def running(t,fast):
    # Shorter ground contact, higher knee drive and a longer flight at full speed.
    stride,off,front=(6.05*34/60,.257,.342) if fast else (3.55*42/60,.338,.324)
    a=t*math.tau
    load=t%.5
    descent=gait_curve(load,[(0,-.063,-.55),(.41*off,-.138 if fast else -.128,0),
        (off,-.049,.61),(.5*off+.25,-.006 if fast else -.026,0),(.5,-.063,-.55)])
    shift(-(.023 if fast else .029)*math.sin(a+.26),0,descent)
    twist=math.cos(a+.29)
    lean=(14 if fast else 8)+1.8*math.sin(2*a-.47)
    turn('root',-lean,3.1*math.sin(a+.64),-(10 if fast else 8)*twist)
    turn('spine05',-1,-2.7*math.sin(a+.45),6.5*twist)
    turn('spine03',-2,-1.4*math.sin(a),7.5*math.cos(a+.05))
    turn('spine01',-.6,1.1*math.sin(a),(7 if fast else 5)*math.cos(a-.08))
    turn('neck01',lean*.58,0,-6*math.cos(a+.09))
    turn('head',lean*.29+1.8+.6*math.sin(2*a),0,-3.7*math.cos(a))
    for side,sign,_ in sides:
        turn('clavicle.'+side,0,-sign*(2+1.2*math.sin(2*a)),3*math.cos(a))
    update()
    for side,sign,offset in sides:
        p=(t+offset)%1
        base=sole(side)
        heel=-4 if fast else 7
        stretch=-48 if fast else -40
        pitch=gait_curve(p,[(0,heel,-76),(off*.28,0,0),(off*.55,-4,-150),
          (off,stretch,-345),(.46,-84 if fast else -68,0),(.646,-41,351),
          (.835,-5,116),(.94,heel+3,0),(1,heel,-76)])
        def rocker(deg):
            rad=math.radians(deg)
            ball=.184 if deg<0 else -.042
            return ball*(1-math.cos(rad))-base*math.sin(rad),base*math.cos(rad)-ball*math.sin(rad)
        dx,h=rocker(pitch)
        y=front-stride*p+dx
        if p>off:
            start,high=rocker(stretch)
            end,low=rocker(heel)
            y=gait_curve(p,[(off,front-stride*off+start,-stride+1.03),(off+.081,-.523 if fast else -.489,0),
                (.60,-.238 if fast else -.259,2.8),(.759,.132 if fast else .096,1.88),
                (.93,front+.061,0),(1,front+end,-stride+.14)])
            h=gait_curve(p,[(off,high,.77),(.52,.69 if fast else .505,0),(.72,.455 if fast else .314,-2.13),
                (.916,base+.066,-.78),(1,low,-.47)])
        bend=gait_curve(p,[(0,0,0),(off*.6,1,50),(off,19,0),(.54,0,0),(1,0,0)])
        foot_at(side,sign,.076+.027*math.sin(math.pi*p)**2,y,h,pitch,bend,knee=.106)
        wave=p*math.tau
        upper=-19-(44 if fast else 34)*math.cos(wave+.32)
        fore=64-(57 if fast else 45)*math.cos(wave+.094)+6*math.sin(wave*2)
        arm(side,sign,upper,fore,.214+.058*math.sin(wave),-.155-.11*math.sin(wave-.9),-5)

def low_walk(t,moving):
    a=t*math.tau
    pressure=math.sin(a-.18) if moving else .14*math.sin(a)
    reach_yaw=math.cos(a) if moving else .43+.06*math.cos(a)
    shift(-.049*pressure,-.129,-.371+(.018*math.sin(2*a-.94) if moving else .005*math.cos(a)))
    turn('root',-23,-1+3*pressure,-7.8*reach_yaw)
    turn('spine05',-5,-1.6*pressure,6*reach_yaw)
    turn('spine03',-4,-3*pressure,6.4*reach_yaw)
    turn('spine01',2,1.2*pressure,5*reach_yaw)
    turn('neck01',16,0,-5*reach_yaw)
    turn('head',11+math.sin(a)*.84,0,-4*reach_yaw)
    update()
    for side,sign,offset in sides:
        p=(t+offset)%1
        base=sole(side)
        if moving:
            # 1.08 metres/second, with overlapping planted intervals.
            angle=gait_curve(p,[(0,4,-64),(.092,0,0),(.39,0,0),(.607,-29,-105),
                (.685,-35,0),(.84,-8,118),(.96,5,0),(1,4,-64)])
            theta=math.radians(angle)
            pivot=.181 if angle<0 else -.052
            h=base*math.cos(theta)-pivot*math.sin(theta)
            y=.30-1.26*p+pivot*(1-math.cos(theta))-base*math.sin(theta)
            if p>.607:
                y=gait_curve(p,[(.607,-.402,-.96),(.662,-.43,0),(.82,-.044,3.59),(.963,.315,0),(1,.294,-1.16)])
                h=gait_curve(p,[(.607,base+.075,.21),(.70,base+.105,0),(.875,base+.047,-.36),(1,base+.003,-.05)])
            gesture=math.cos(math.tau*p-.16)
        else:
            y=-.161*sign
            angle=-9 if sign>0 else 0
            h=base+(.026 if sign>0 else 0)
            gesture=-sign*.48+.03*math.sin(a)
        foot_at(side,sign,.133+.015*pressure*sign,y,h,angle,max(0,-angle)*.44,10,.34)
        arm(side,sign,-16-24*gesture,48-37*gesture,.351,-.039,-14)

def jump_pose(t,leap=False):
    # The controller provides all vertical travel. Local ankle targets give
    # the free leg time to fold, pass the loaded leg and extend before landing.
    tuck=math.sin(math.pi*t)**1.38
    wind=math.sin(math.tau*t)
    shift(-.024*wind,0,-.041+.012*tuck)
    turn('root',-8-11*tuck,3*wind,-6-5*tuck)
    turn('spine05',-5*tuck,-2*wind,6*tuck)
    turn('spine03',-6*tuck,-2*wind,7*tuck)
    turn('spine01',-3*tuck,0,6*tuck)
    turn('neck01',4+10*tuck)
    turn('head',3+8*tuck,0,-3*tuck)
    update()
    for side,sign,_ in sides:
        lead=sign<0
        lift=(.493 if lead else .341) if leap else (.32 if lead else .24)
        p=math.sin(math.pi*t)**1.24
        y=(-sign*(.18 if leap else .092))-.092*wind
        y+=(.095 if lead else -.208)*tuck
        h=sole(side)+(.026*(1-t) if not lead else 0)+lift*p
        angle=-9*(1-t)-p*(19 if lead else 51)
        foot_at(side,sign,.124+.037*tuck,y,h,angle,0,6,.16)
        swing=math.sin(math.pi*min(1,t*1.24+.08))
        upper=(-18-40*tuck if lead else 5+63*swing) if leap else -9+54*swing
        arm(side,sign,upper,upper+32+38*swing,.27+.45*tuck,-.055,-9)

def brace(t,takeoff):
    if takeoff:
        load=math.sin(math.pi*t)**1.35
        end=smooth((t-.38)/.62)
    else:
        load=math.sin(math.pi*(t**.72))**1.6
        end=1-smooth(t)
    shift(0,-.073*load,-.02-.021*end-.175*load)
    turn('root',-3-5*end-17*load,0,-6*end)
    turn('spine05',-4*load)
    turn('spine03',-6*load)
    turn('neck01',3+7*load)
    turn('head',1+5*load)
    update()
    for side,sign,_ in sides:
        y=-sign*(.09*end+.032*load)
        foot_at(side,sign,.118+.036*load,y,sole(side),0,0,6,.18)
        swing=(-31 if takeoff else 19)*load
        arm(side,sign,-9+swing,16+swing+18*load,.174+.33*load,-.05)

def crawl_pose(t,moving):
    a=t*math.tau
    reach_phase=math.cos(a) if moving else .35
    pressure=math.sin(a) if moving else math.sin(a)*.087
    shift(.034*pressure,0,-.816+.011*math.cos(2*a))
    turn('root',-87,5.5*pressure,6*reach_phase)
    turn('spine05',4,-4*pressure,-5*reach_phase)
    turn('spine03',6,-3*pressure,-6*reach_phase)
    turn('spine01',5,0,-5*reach_phase)
    turn('neck01',27,0,3*reach_phase)
    turn('head',18+1.3*math.sin(a),2*pressure,4*reach_phase)
    update()
    for side,sign,offset in sides:
        p=(t+offset)%1
        # Load one forearm while drawing up the opposite knee.
        advance=gait_curve(p,[(0,.172,-.78),(.5,-.218,-.78),(.555,-.24,0),(.81,.069,1.48),(.952,.192,0),(1,.172,-.78)]) if moving else -.068*sign
        raised=math.sin(math.pi*max(0,(p-.5)*2))**2 if moving else 0
        elbow=Vector((sign*(.325+.107*raised),.55+advance,.060+.107*raised))
        upper=bones['upperarm01.'+side]
        aim(upper,elbow-upper.head)
        lower=bones['lowerarm01.'+side]
        aim(lower,Vector((sign*.251,.824+advance,.048+.094*raised))-lower.head)
        turn('wrist.'+side,6,sign*12,0)
        fold=.5+.48*sign*reach_phase
        thigh=bones['upperleg01.'+side]
        aim(thigh,Vector((sign*(.042+.52*fold),-1+.50*fold,-.195)))
        calf=bones['lowerleg01.'+side]
        aim(calf,Vector((-sign*(.09+.45*fold),-1,.274+.117*fold)))
        foot=bones['foot.'+side]
        orient(foot,Quaternion(Z,-sign*.15) @ Quaternion(X,math.radians(-59-14*fold)) @ foot.bone.matrix_local.to_quaternion())

def lower_to_floor(t):
    # Drop from a squat to one knee, brace on both palms, then extend the legs.
    a=smooth(t/.65)
    b=smooth((t-.26)/.74)
    shift(.041*math.sin(math.pi*t),-.129*(1-a),-.366-.45*a)
    turn('root',-23-64*b,0,-3+5*b)
    turn('spine05',-5+9*b)
    turn('spine03',-4+10*b)
    turn('spine01',2+3*b)
    turn('neck01',16+11*b)
    turn('head',11+7*b)
    update()
    for side,sign,_ in sides:
        fall=smooth((t-(.22 if sign<0 else 0))/.68)
        y=-.161*sign*(1-fall)-.84*fall
        foot_at(side,sign,.139+.074*fall,y,sole(side)+.087*fall,-67*fall,0,7,.4+fall)
        palm=smooth(t/.63)
        lower=bones['lowerarm01.'+side]
        upper=bones['upperarm01.'+side]
        reach(upper,lower,Vector((sign*.319,.20+.57*palm,.764-.68*palm)),Vector((sign*.53,-.84,-.36)))
        turn('wrist.'+side,32*palm)

def roll(t):
    pitch=gait_curve(t,[(0,-5,0),(.17,-39,-380),(.31,-86,-443),(.48,-158,-515),
                         (.66,-257,-565),(.82,-312,-320),(1,-365,0)])
    tuck=smooth(t/.356)*smooth((1-t)/.31)
    bank=math.sin(math.pi*t)**2
    turn('root',pitch,-23*bank,14*bank)
    turn('spine05',-24*tuck,4*bank,5*tuck)
    turn('spine03',-23*tuck,5*bank,-11*tuck)
    turn('spine01',-19*tuck,0,-10*tuck)
    turn('neck01',-28*tuck,13*bank,8*tuck)
    turn('head',-21*tuck,6*bank,12*tuck)
    for side,sign,_ in sides:
        turn('upperleg01.'+side,(114+sign*8)*tuck,sign*8*tuck)
        turn('lowerleg01.'+side,-136*tuck)
        turn('foot.'+side,32*tuck)
    update()
    frame=Quaternion(X,math.radians(pitch-66*tuck))
    for side,sign,_ in sides:
        lead=math.exp(-((t-.218)/.108)**2)
        aim(bones['upperarm01.'+side],frame @ limb(-7+(44+sign*9)*tuck+64*lead,sign*(.19+.46*tuck)))
        aim(bones['lowerarm01.'+side],frame @ limb(12+106*tuck+29*lead,-sign*.33))
        turn('wrist.'+side,-9+31*lead)
    shift(-.079*bank,0,0)
    if t<=.65: return
    # Plant the feet beneath the centre of mass and drive through a squat.
    rolled=[(b.rotation_quaternion.copy(),b.location.copy()) for b in bones]
    reset()
    stand=smooth((t-.765)/.235)
    reach_forward=1-stand
    settle=smooth((t-.65)/.137)
    shift(-.033*reach_forward,0,-.018-.70*reach_forward)
    turn('root',-5-23*reach_forward,0,-7*reach_forward)
    turn('spine05',-11*reach_forward)
    turn('spine03',-12*reach_forward)
    turn('spine01',-6*reach_forward)
    turn('neck01',14*reach_forward)
    turn('head',12*reach_forward)
    update()
    for side,sign,_ in sides:
        y=(.096+.35*(1-smooth((t-.739)/.15))-.045*sign)*reach_forward
        foot_at(side,sign,.116+.079*reach_forward,y,sole(side)+.059*reach_forward,-21*reach_forward,10*reach_forward,9,.38)
        arm(side,sign,-6+54*reach_forward,13+58*reach_forward,.22+.21*reach_forward,-.06)
    for b,(r,loc) in zip(bones,rolled):
        b.rotation_quaternion=r.slerp(b.rotation_quaternion,settle)
        b.location=loc.lerp(b.location,settle)

def floor_contact():
    # Find the support point on the skinned surface as weight shifts
    # from hands to shoulder, back, hip and finally shoes.
    import numpy as np
    update()
    deps=bpy.context.evaluated_depsgraph_get()
    bottom=10.
    for obj in rig.children:
        if obj.type!='MESH' or obj.hide_render: continue
        mesh=obj.evaluated_get(deps)
        verts=mesh.data.vertices
        if not len(verts): continue
        points=np.empty(len(verts)*3,dtype=np.float32)
        verts.foreach_get('co',points)
        x,y,z,w=mesh.matrix_world[2]
        bottom=min(bottom,(x*points[::3]+y*points[1::3]+z*points[2::3]).min()+w)
    if bottom<2:
        bones['root'].location+=bones['root'].bone.matrix_local.to_quaternion().inverted() @ Vector((0,0,.003-bottom))

def floor_transition(t):
    lower_to_floor(t)
    if .26<=t<=.68: return
    pose=[(b.rotation_quaternion.copy(),b.location.copy()) for b in bones]
    reset()
    if t<.26: low_walk(0,False)
    else: crawl_pose(0,False)
    blend=smooth(min(t/.26,(1-t)/.32))
    for b,(rot,loc) in zip(bones,pose):
        b.rotation_quaternion=b.rotation_quaternion.slerp(rot,blend)
        b.location=b.location.lerp(loc,blend)

source_fps=scene.render.fps/scene.render.fps_base
scene.render.fps=60
scene.render.fps_base=1
scene.frame_end=180
baked=[]
for clip in actions:
    duration=durations[clip]
    last=round(duration*60)
    samples=range(0,last+1,5 if clip in ("Idle","Crouch","Prone") else 1)
    action=bpy.data.actions.new(clip+' authored')
    rig.animation_data.action=action
    previous={}
    for i in samples:
        scene.frame_set(i+1)
        reset()
        t=i/last
        if clip in ('Run','Sprint'): running(t,clip=='Sprint')
        elif clip in ('Crouch','Sneak'): low_walk(t,clip=='Sneak')
        elif clip in ('Jump','Leap'): jump_pose(t,clip=='Leap')
        elif clip in ('Takeoff','Land'): brace(t,clip=='Takeoff')
        elif clip=='Roll': roll(t)
        elif clip in ('Prone','Crawl'): crawl_pose(t,clip=='Crawl')
        elif clip=='GoProne': floor_transition(t)
        elif clip=='Pivot': pivot(t)
        elif clip in ('Walk','Idle'): promenade(t,clip=='Idle')
        else: raise ValueError(clip)
        if clip in ('Roll','Prone','Crawl','GoProne'): floor_contact()
        for bone in bones:
            rotation=bone.rotation_quaternion.copy()
            if bone.name in previous and rotation.dot(previous[bone.name])<0:
                rotation.negate()
            bone.rotation_quaternion=rotation
            previous[bone.name]=rotation.copy()
            bone.keyframe_insert('rotation_quaternion',frame=i+1,group=bone.name)
            if bone.name=='root':
                bone.keyframe_insert('location',frame=i+1,group='root')
    for curve in action.fcurves:
        for point in curve.keyframe_points:
            point.interpolation='LINEAR'
    rig.animation_data.action=None
    track=rig.animation_data.nla_tracks.new()
    track.name=clip
    track.strips.new(clip,1,action)
    track.mute=True
    baked.append(track)

# Keep the existing clips at their original playback speed when
# combining them with the 60 FPS locomotion samples.
for track in rig.animation_data.nla_tracks:
    if track not in baked:
        for strip in track.strips:
            strip.scale*=60/source_fps
    track.mute=track.name not in ('Neutral A-pose','Idle')
scene.frame_set(1)
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
for obj in rig.children:
    if obj.type=='MESH':
        obj.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(targets/(name+' Locomotion.blend')),compress=True)
for track in rig.animation_data.nla_tracks:
    track.mute=(walk_only or movement_only) and track not in baked
if walk_only or movement_only:
    for obj in rig.children: obj.select_set(False)
bpy.ops.export_scene.gltf(filepath=str(targets/(name+'-locomotion-raw.glb')),export_format='GLB',use_selection=True,
                         export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True)
