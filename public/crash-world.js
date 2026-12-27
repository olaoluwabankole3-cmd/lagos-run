import {condition,strike,integrateJoint} from './condition.mjs';
import * as T from '/three.module.js';
import {clamp,surfaces,launchVelocity} from '/impacts.mjs';
import {circleTouches,moveWithCollision} from '/collision.js';
import {registerPanel,roads,nodes,gapAt,spawn} from '/streets.js';
import {makeContactShadow} from '/city.js';

// The GLB batches nearby objects by material. Bind triangles to the original
// street furniture in world metres, preserving the rest of each draw call.
// Only allocate an editable index buffer on the first break in a tile.
export function bindStreetProps(city,obstacles){
  if(!city)return [];
  city.updateMatrixWorld(true);
  const records=[],parts=[],modified=new Map();
  function prop(name,x,z,c,s,w,d,height,kind,scope){
    const group=new T.Group();
    group.position.set(x,0,z);group.rotation.y=Math.atan2(s,c);
    city.add(group);
    const p={x,z,c,s,w,d,height,kind,name,group,scope,broken:false,work:0,width:w*2,
      points:[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+c*u+s*v,z-s*u+c*v]),
      faces:new Map()};
    p.fracture=()=>{
      for(const [mesh,triangles] of p.faces){
        if(!modified.has(mesh)){
          const source=mesh.geometry;
          modified.set(mesh,source);
          const geo=source.clone();
          if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));
          mesh.geometry=geo;
        }
        const attr=mesh.geometry.index;
        for(const i of triangles)attr.setX(i+1,attr.getX(i)).setX(i+2,attr.getX(i));
        attr.needsUpdate=true;
      }
    };
    records.push(p);
  }
  const bench=obstacles[4];
  if(bench&&obstacles.length===6){
    // The exported bench footprint is the local coordinate frame of the
    // Broad Street furniture set. Keep the shop shell behind the displays.
    const [[ax,az],[bx,bz]]=bench;
    const len=Math.hypot(bx-ax,bz-az),c=(bx-ax)/len,s=(az-bz)/len;
    const point=(u,v)=>[ax+c*(u+.9)-s*(v+.26),az-s*(u+.9)-c*(v+.26)];
    function item(name,u,v,w,d,h,kind){
      prop(name,...point(u,v),c,s,w,d,h,kind,'shop');
    }
    item('Bench',0,0,.92,.27,.9,'wood');
    item('Wayfinding sign',1.815,.155,.54,.072,1.89,'metal');
    item('Produce stand',4.31,1.506,.46,.232,.94,'wood');
    for(const [u,v] of [[3.64,1.41],[5.54,1.51],[6.13,1.52]])item('Market crates',u,v,.28,.22,.59,'plastic');
    obstacles[4]=null;
    obstacles[5]=[point(3.04,1.79),point(6.86,1.79),point(6.86,4.30),point(3.04,4.30)];
  }
  const a=new T.Vector3(),b=a.clone(),c0=a.clone(),mid=a.clone();
  function eachTriangle(mesh,fn){
    const g=mesh.geometry,attr=g.attributes.position,idx=g.index;
    const read=(v,i)=>v.fromBufferAttribute(attr,idx?idx.getX(i):i).applyMatrix4(mesh.matrixWorld);
    for(let i=0;i<(idx?.count??attr.count);i+=3){
      read(a,i);read(b,i+1);read(c0,i+2);
      fn(i);
    }
  }
  city.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const label=mesh.material.name;
    const shop=/^(Broad Street|Provisions)/.test(label);
    if(!shop&&!/^Game (Weathered hardwood|metalwork|Awning canvas|paintwork|opaque details)/.test(label))return;
    const bounds=new T.Box3().setFromObject(mesh);
    if(bounds.min.y>2.6||bounds.max.y<.02)return;
    parts.push({mesh,bounds,scope:shop?'shop':'stall'});
    if(shop){mesh.userData.hasPropHull=true;return;}
    if(!/hardwood/.test(label))return;
    // Identify each 2.30 x 0.85 m tabletop by its upper two triangles.
    eachTriangle(mesh,()=>{
      if(Math.max(Math.abs(a.y-.935),Math.abs(b.y-.935),Math.abs(c0.y-.935))>.035)return;
      const edges=[[a,b],[b,c0],[c0,a]].sort(([p,q],[r,t])=>p.distanceToSquared(q)-r.distanceToSquared(t));
      const [[t,u],[l,r],[e,f]]=edges,len=l.distanceTo(r);
      if(Math.abs(len-2.3)>.05||Math.abs(t.distanceTo(u)-.85)>.05)return;
      mid.addVectors(e,f).multiplyScalar(.5);
      if(records.some(p=>Math.hypot(p.x-mid.x,p.z-mid.z)<.16))return;
      prop('Street stall',mid.x,mid.z,(l.x-r.x)/len,(r.z-l.z)/len,1.49,1.17,2.56,'wood','stall');
    });
  });
  for(const {mesh,scope,bounds} of parts){
    const candidates=records.filter(p=>p.scope===scope&&bounds.distanceToPoint(mid.set(p.x,p.height*.5,p.z))<2.4);
    if(!candidates.length)continue;
    eachTriangle(mesh,i=>{
      mid.copy(a).add(b).add(c0).multiplyScalar(1/3);
      if(mid.y<-.014||mid.y>2.61)return;
      let nearest=null,distance=Infinity;
      const label=mesh.material.name;
      for(const p of candidates){
        if(scope==='shop'){
          if(/plaster/.test(label))continue;
          if(/crate|interior shadow/.test(label)&&p.name!=='Market crates')continue;
          if(/slats|greens|tomato|citrus/.test(label)&&p.name==='Market crates')continue;
        }
        const x=mid.x-p.x,z=mid.z-p.z,d=x*x+z*z;
        if(d>=distance||mid.y>p.height||Math.abs(x*p.c-z*p.s)>p.w+.014||Math.abs(x*p.s+z*p.c)>p.d+.014)continue;
        nearest=p;distance=d;
      }
      if(!nearest)return;
      if(!nearest.faces.has(mesh))nearest.faces.set(mesh,[]);
      nearest.faces.get(mesh).push(i);
    });
    if(!mesh.userData.hasPropHull){
      const assigned=new Set();
      for(const p of candidates)for(const i of p.faces.get(mesh)??[])assigned.add(i);
      mesh.userData.propFaces=assigned;
    }
  }
  records.restore=()=>{
    for(const [mesh,original] of modified){
      mesh.geometry.dispose();mesh.geometry=original;
    }
    modified.clear();
  };
  return records;
}

export function buildPartitions(scene,trialKind) {
  const panels=[],unit=new T.BoxGeometry();
  const palette={masonry:0xbc8865,wood:0x98613c,metal:0x536e71,plaster:0xd4c09b,concrete:0x989994};
  const material=new T.MeshStandardMaterial({roughness:.89});
  const glass=new T.MeshPhysicalMaterial({color:0x92e1ec,roughness:.14,metalness:.17,transparent:true,opacity:.51});
  function add(x,z,yaw,kind,bench=false) {
    const group=new T.Group();
    const w=bench?1.01:kind==="glass"?.93:2.18,h=bench?1.02:kind==="glass"?1.84:1.39,d=bench?.29:kind==="glass"?.035:.21,c=Math.cos(yaw),s=Math.sin(yaw);
    group.name='Roadside partition · '+kind;
    group.position.set(x,0,z);group.rotation.y=yaw;
    const panel={x,z,c,s,w,d,bench,width:w*2,height:h,group,kind,broken:false,work:0,
      points:[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+c*a+s*b,z-s*a+c*b])};
    panel.setSurface=kind=>{
      for(const piece of [...group.children]){
        if(piece.isInstancedMesh)piece.dispose();
        group.remove(piece);
      }
      panel.kind=kind;
      panel.frame=null;
      group.name='Roadside partition · '+kind;
      const sections=[];
      const part=(x,y,z,a,b,c,tint)=>sections.push([new T.Matrix4().makeScale(a,b,c).setPosition(x,y,z),new T.Color(tint)]);
      if(bench){
        for(const side of [-.81,.81]){
          for(const z of [-.211,.211])part(side,.21,z,.085,.42,.085,0x724529);
          part(side,.70,-.238,.072,.62,.067,0x704022);
          part(side,.394,0,.105,.065,.56,0x613c28);
        }
        for(let i=0;i<4;i++)part(0,.46,i*.14-.21,2,.067,.13,i%2?0xac6637:0x91502b);
        for(let i=0;i<3;i++)part(0,.625+i*.155,-.166,2,.138,.067,i%2?0xb97444:0x99532f);
      }else if(kind==='masonry'){
        part(0,h/2,0,w*2-.014,h-.015,.373,0x6c6762);
        for(let row=0;row<7;row++)for(let k=0;k<9;k++){
          const length=w/4,left=Math.max(-w,-w+length*(k-.5*(row%2))),right=Math.min(w,-w+length*(k+1-.5*(row%2)));
          if(right<=left)continue;
          part((left+right)*.5,(row+.5)*h/7,0,right-left-.012,h/7-.012,.41,
            [0xb17857,0xc38f6b,0xb38060,0x9e6347,0xb77755][(row*7+k*13)%5]);
        }
      }else if(kind==='glass'){
        for(const x of [-w,w])part(x,h/2,0,.034,h,.06,0x36565a);
        for(const y of [1.08,1.16])part(0,y,0,2*w,.028,.046,0xe4dbad);
        for(const y of [.045,h-.045])part(0,y,0,2*w,.09,.073,0x29383c);
        // Keep the uprights and rails, excluding the vinyl safety stripes.
        panel.frame=[sections[0],sections[1],sections[4],sections[5]];
        const pane=new T.Mesh(unit,glass);
        pane.position.y=h*.5;pane.scale.set(2*w,h,.04);group.add(pane);
      }else{
        const strips=kind==='wood'?23:kind==='metal'?36:4;
        for(let i=0;i<strips;i++){
          const width=w*2/strips;
          part(-w+width*(i+.5),h/2,0,width-.007,h,.39-(i%2)*.035,palette[kind]);
        }
        for(const side of [-1,1]){
          part(side*(w-.08),h*.5,0,.15,h+.07,.43,0x434842);
          for(const y of [.24,1.14])part(0,y,.204*side,w*2,.082,.035,kind==='wood'?0x654331:0x414c48);
        }
      }
      // Store the original bricks, boards or metal sheets so each fragment
      // starts at its own position with its original finish.
      panel.parts=bench?sections:kind==='masonry'?sections.slice(1):kind==='wood'?sections.slice(0,23):kind==='metal'?sections.slice(0,36):null;
      const pieces=new T.InstancedMesh(unit,material,sections.length);
      sections.forEach(([m,color],i)=>{pieces.setMatrixAt(i,m);pieces.setColorAt(i,color);});
      pieces.castShadow=pieces.receiveShadow=true;group.add(pieces);
      // Keep offsets on the same matrices used by the fracture simulation.
      panel.deform=(hit,amount)=>{
        if(!panel.parts)return;
        const point=hit?.point??hit;
        const along=point?(point.x-x)*c-(point.z-z)*s:0;
        const sign=hit?-Math.sign(hit.nx*s+hit.nz*c):0;
        const depth=bench?.085:kind==='metal'?.165:kind==='wood'?.105:.046;
        const offset=kind==='masonry'?1:0;
        panel.parts.forEach(([matrix,tint],i)=>{
          const e=matrix.elements;
          const falloff=Math.exp(-1.65*((e[12]-along)**2+(e[13]-.65)**2));
          const base=matrix.restZ??=e[14];
          e[14]=hit?base+Math.max(-depth,Math.min(depth,e[14]-base+sign*depth*amount*falloff)):base;
          pieces.setMatrixAt(i+offset,matrix);
          pieces.setColorAt(i+offset,tint.clone().multiplyScalar(1-.36*Math.abs(e[14]-base)/depth));
        });
        pieces.instanceMatrix.needsUpdate=pieces.instanceColor.needsUpdate=true;
      };
    };
    panel.setSurface(kind);
    if(bench||kind==='glass'){
      const shade=makeContactShadow(2.06,bench?1.04:.31,.58);
      shade.position.y=.027;
      group.add(shade);
    }
    scene.add(group);panels.push(panel);registerPanel(panel);
  }
  if(trialKind)add(spawn.x-Math.sin(spawn.yaw)*26,spawn.z-Math.cos(spawn.yaw)*26,spawn.yaw,trialKind);
  // Fit partitions along open shoulders, clear of traffic lanes and mission areas.
  for(const [,name,width,ids] of roads){
    if(!name||panels.length>=36)continue;
    for(let i=1;i<ids.length;i++){
      const [x0,z0]=nodes[ids[i-1]],[x1,z1]=nodes[ids[i]];
      const len=Math.hypot(x1-x0,z1-z0);
      if(len<21)continue;
      const c=(x1-x0)/len,s=(z0-z1)/len;
      const side=(i%2?1:-1)*(width*.5+2.6);
      const x=(x0+x1)/2+side*s,z=(z0+z1)/2+side*c;
      if(Math.hypot(x-spawn.x,z-spawn.z)<45||Math.hypot(x+424,z-157)<85||
        panels.some(p=>Math.hypot(x-p.x,z-p.z)<54)||![-2,-1,0,1,2].every(t=>gapAt(x+c*t,z-s*t,.69)))continue;
      const angle=Math.atan2(s,c);
      if(panels.length%6===4){
        add(x-c*1.14,z+s*1.14,angle,'glass');
        add(x+c*1.07,z-s*1.07,angle,'wood',true);
      }else add(x,z,angle,Object.keys(palette)[(panels.length%6+Math.floor(panels.length/6))%5]);
      break;
    }
  }
  return panels;
}
export function resistance(panel){
  return Math.max(1,(panel.bench?5:surfaces[panel.kind].breakKJ)*(1-.75*(panel.wear||0))-panel.work);
}
export function loadPanel(panel,event,hit) {
  if(event.fractured){ panel.broken=true;panel.group.visible=false;panel.fracture?.(); }
  else if(event.energy>1){
    panel.work+=event.energy*.68;
    if(hit)panel.deform?.(hit,Math.min(1,event.energy/surfaces[panel.kind].breakKJ*1.7));
  }
}

// A reaction temporarily owns the civilian rig. Linear motion and ground
// contact are integrated at the same fixed timestep as the vehicle.
export function pedestrianPhysics(scene,blocked,ground,touchesCar,clearBodies){
  const active=new Map(),shadows=[];
  function launch(person,box,velocity,speed) {
    if(active.has(person)||speed<.05)return;
    const avatar=person.avatar,pos=avatar.position;
    const heading=Math.atan2(-velocity.x,-velocity.z);
    const dx=-Math.sin(heading),dz=-Math.cos(heading);
    const offset=((pos.x-box.x)*(-dz)+(pos.z-box.z)*dx)/box.w;
    const side=offset<0?-1:1;
    const kick=launchVelocity(speed,offset,side);
    const shadow=shadows.pop()??makeContactShadow(1.22,1.63,.67);
    scene.add(shadow);
    const actor=person.rig??avatar;
    const body=condition(actor);
    if(!person.rig)body.controlled=false;
    strike(body,speed,side,!kick.fall);
    const joints=[];
    for(const [name,angle,twist] of [
      ['spine03',-.48,.12],['neck01',.43,-.17],['upperarm01L',-.74,.81],
      ['upperarm01R',.68,-.97],['lowerarm01L',.47,-.41],['lowerarm01R',.9,.67],
      ['upperleg01L',.34,-.24],['upperleg01R',-.32,.18],
      ['lowerleg01L',.32,.16],['lowerleg01R',.28,-.21]
    ]){
      const bone=actor.getObjectByName(name);
      if(bone){
        const long=/arm|leg/.test(name),factor=long?1:.43;
        const gait=avatar.userData.stride??0;
        const phase=Math.sin(gait*Math.PI*2+(name.endsWith('L')?Math.PI:0));
        const parent=name.startsWith('lower')?joints.find(j=>j.bone.name===name.replace('lower','upper')):joints[0];
        joints.push({bone,parent,limit:long?.58:.23,base:new T.Quaternion(),angle,twist,bend:0,
          rate:factor*(angle+phase*.4)*Math.min(speed,20)*.48,
          spring:long?76:145,damping:long?8:15});
      }
    }
    // Keep the contact patch under the actual spine during the prone
    // transition, including when the actor is facing across the impact.
    const torso=actor.getObjectByName('spine01');
    const lift=person.air??0,up=kick.up+Math.max(0,person.vertical??0)*.5;
    const state={joints,torso,actor,body,shadow,t:0,heading,side,up,lift,floor:pos.y-lift,stage:'flight',
      vx:dx*kick.forward-dz*kick.side,vz:dz*kick.forward+dx*kick.side,fall:kick.fall,
      duration:Math.max(.26,(up+Math.sqrt(up*up+19.62*lift))/9.81),speed,start:pos.clone(),yaw:avatar.rotation.y,groundTime:0};
    active.set(person,state);
    person.reacting=true;avatar.visible=true;
    avatar.rotation.order='YXZ';
  }
  function clearOffsets(s){
    if(!s.posed)return;
    for(const joint of s.joints)joint.bone.quaternion.copy(joint.base);
    s.posed=false;
  }
  function release(person,s,reset){
    clearOffsets(s);
    const a=person.avatar;
    if(reset)a.position.copy(s.start);
    a.rotation.set(0,reset||!s.fall?s.yaw:s.heading,0);
    if(person.speed!==undefined) person.yaw=a.rotation.y;
    if(person.mind){person.mind.speed=0;person.mind.think=0;}
    if(person.rig)a.rotation.y=s.yaw;
    s.actor.userData.react?.(0,0,0,'Idle',0,true);
    s.shadow.removeFromParent();shadows.push(s.shadow);
    person.reacting=false;active.delete(person);
  }
  function update(dt,time){
    for(const [p,s] of active){
      const a=p.avatar,pos=a.position;
      clearOffsets(s);
      s.t+=dt;
      const animate=s.actor.userData.react??s.actor.userData.animate;
      const escaping=touchesCar(pos.x,pos.z,.38);
      if(s.stage==='flight'){
        const hit=moveWithCollision(pos,s.vx*dt,s.vz*dt,(x,z)=>!blocked(x,z,.24));
        const shock=clamp((hit.hitX?s.vx:hit.hitZ?s.vz:0)*.42,-6,6);
        if(hit.hitX)s.vx*=-.18;
        if(hit.hitZ)s.vz*=-.18;
        const floor=ground(pos.x,pos.z,s.floor);
        s.lift+=s.floor-floor;
        s.floor=floor;
        s.up-=9.81*dt;
        s.lift=Math.max(0,s.lift+s.up*dt);
        const onGround=s.lift<=0;
        const contact=onGround&&s.up<-.5?Math.min(6,-s.up):0;
        for(const j of s.joints)integrateJoint(j,dt,shock+contact,j.parent?.bend??0,onGround);
        if(onGround){
          if(s.up<-3.6&&!s.bounced){s.up*=-.17;s.bounced=true;}
          else s.up=0;
          const speed=Math.hypot(s.vx,s.vz);
          const loss=Math.max(0,1-(s.fall?6.3:5.1)*dt/(speed||1));
          s.vx*=loss;s.vz*=loss;
          s.groundTime+=dt;
          if(speed<.45&&s.t>=s.duration)s.stage='rest';
        }
        const u=clamp(s.t/s.duration);
        const spin=s.fall?Math.sin(u*Math.PI):0;
        const scale=clamp(s.speed/13);
        const pitch=scale*spin*(u*1.5-.69),bank=s.side*spin*scale*.88;
        const delta=Math.atan2(Math.sin(s.heading-s.yaw),Math.cos(s.heading-s.yaw));
        const turn=p.rig||!s.fall?0:T.MathUtils.smoothstep(u,0,.82);
        a.rotation.set(pitch,s.yaw+delta*turn+s.side*.57*spin,bank,'YXZ');
        pos.y=s.floor+s.lift+spin*scale*.13;
        if(s.fall) {
          if(u<.52)animate(time,0,dt,'Jump',0,false,.22+.57*u);
          else animate(time,0,dt,'Prone');
          // Follow-through is strongest during flight and decays before
          // contact so the support forearms can settle onto the floor.
          const swing=scale*spin*(1-T.MathUtils.smoothstep(u,.54,.95));
          const settle=Math.exp(-9*s.groundTime);
          if(swing>0||settle>.01){
            for(const joint of s.joints){
              joint.base.copy(joint.bone.quaternion);
              joint.bone.rotateX((joint.angle*swing+joint.bend*settle)*s.side);
              joint.bone.rotateZ(joint.twist*swing);
            }
            s.posed=true;
          }
        }else animate(time,Math.min(1.75,Math.hypot(s.vx,s.vz)),dt,'Walk',s.side*.38);
      }else{
        pos.y=s.floor;
        if(escaping){
          // Never stand up through a bonnet. Roll clear to the nearer side.
          const vx=Math.cos(s.heading)*s.side,vz=-Math.sin(s.heading)*s.side;
          const advance=(x,z)=>!blocked(x,z,.26);
          const r=moveWithCollision(pos,vx*dt*1.6,vz*dt*1.6,advance);
          if(r.hitX||r.hitZ)s.side*=-1;
          s.floor=ground(pos.x,pos.z,s.floor);
        }
        s.rest=(s.rest??0)+dt;
        if(s.stage==='rest'&&!escaping&&s.rest>(s.fall?.48+clamp(s.speed/24)+s.body.hurt*.57:.12)){
          s.stage='recover';s.rest=0;
        }
        if(!s.fall){
          animate(time,0,dt,'Idle');
          if(s.stage==='recover')release(p,s,false);
        }else if(s.stage==='rest')animate(time,0,dt,'Prone');
        else{
          // Push up, pause on one knee, then transfer weight onto the feet.
          if(escaping){s.stage='rest';s.rest=0;continue}
          const t=s.rest/(1+.56*s.body.hurt);
          if(t<.74)animate(time,0,dt,'GoProne',0,false,1-T.MathUtils.smoothstep(t,0,.74));
          else if(t<1.03)animate(time,0,dt,'Crouch');
          else if(t<1.44)animate(time,0,dt,'Idle');
          else release(p,s,false);
        }
      }
      if(s.lift<1.47)clearBodies(pos,s);
      if(!p.reacting)continue;
      const patch=s.shadow.position;
      if(s.torso)s.torso.getWorldPosition(patch);else patch.copy(pos);
      const flat=s.fall?1-T.MathUtils.smoothstep(patch.y-s.floor,.31,.94):0;
      patch.lerp(pos,.35+.65*(1-flat));
      patch.y=s.floor+(s.floor===0?.095:.04);
      s.shadow.rotation.y=a.rotation.y;
      s.shadow.scale.set(1.17*a.scale.x,1,(1.29+1.23*flat)*a.scale.x);
      s.shadow.material.opacity=(.61+.31*flat)/(1+s.lift);
    }
  }
  return {launch,update,active,cancel(p){if(active.has(p))release(p,active.get(p),false)},reset(){for(const [p,s] of active)release(p,s,true);}};
}
