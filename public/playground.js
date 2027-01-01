import {streetExpression} from '/face.mjs';
import {streetRain} from '/weather.mjs';
import {streetBreak,setTask,smallTalk} from '/daily.js';
import {scheduledStep,walkerStride} from '/traffic.mjs';
import {giveRoutine,walkNeighbour} from '/neighbours.mjs';
import {lagoonModel} from '/fleet.js';
import * as T from '/three.module.js';
import {circleTouches,footprint,footprintsOverlap,pedestrianRadius} from '/collision.js';
const riderResponse=await fetch('/watercraft-rig.json');
if(!riderResponse.ok) throw new Error('Watercraft rig could not be loaded');
const riderRig=await riderResponse.json();

export const garage=[
  {name:'Toyota GR Supra 3.0 AT',style:'supra',color:0xc81823,sixty:3.9,top:155,steer:1.59},
  {name:'Ford Mustang GTD',style:'gtd',color:0x43678a,sixty:2.8,top:202,steer:1.43},
  null, // reserved for a registered street vehicle
  {name:'Range Rover Sport',style:'range',color:0xbbaa96,sixty:5.4,top:150,steer:1.28},
  {name:'Mercedes-AMG G 63',style:'g63',color:0x17181b,sixty:4.5,top:137,steer:1.23},
  {name:'Toyota Camry LE',style:'car',color:0xc1c3c7,sixty:7.6,top:135,steer:1.48},
  {name:'Lagos Danfo',style:'bus',color:0xf4b01b,sixty:16.7,top:78,steer:1.14},
];
export function engineAcceleration(spec,speed) {
  const sixty=26.8224,limit=spec.top*.44704;
  const taper=T.MathUtils.clamp((Math.abs(speed)-sixty)/(limit-sixty),0,1);
  return (sixty/spec.sixty)*(1-.9*taper);
}
export const marina={x:-424,z:160,yaw:Math.atan2(32,-52)};
const bridgePoints=[[-424,157],[-456,209],[-410,239],[-374,208]];
const bridgeWidth=7.8;
export const vessels=[
  {name:'Lagoon speedboat',style:'boat',x:-453,z:218,yaw:1.25,top:68,color:0xedeee5,halfWidth:1.275,halfLength:3.7},
  {name:'Jet ski',style:'jetski',x:-429,z:233,yaw:-2.45,top:88,color:0xf7a42c,halfWidth:.57,halfLength:1.61},
];
const bridgeSpans=bridgePoints.slice(1).map(([bx,bz],i)=>{
  const [ax,az]=bridgePoints[i];
  return footprint((ax+bx)/2,(az+bz)/2,Math.atan2(bx-ax,bz-az),bridgeWidth/2,Math.hypot(bx-ax,bz-az)/2);
});
const bridgeJoints=bridgePoints.slice(1,-1);
export function onBridge(x,z,margin=0) {
  if(bridgeSpans.some(({x:bx,z:bz,c,s,w,l},i)=>{
    const dx=x-bx,dz=z-bz;
    const along=dx*s+dz*c;
    // Keep the outer ends square. Overlap adjacent pieces so safety margins
    // shrink the outer edge rather than cutting cracks across the joins.
    const nearEnd=i===0?-l:-l-margin;
    const farEnd=i===bridgeSpans.length-1?l:l+margin;
    return along>=nearEnd&&along<=farEnd&&Math.abs(dx*c-dz*s)<=w+margin;
  })) return true;
  return bridgeJoints.some(([x0,z0])=>Math.hypot(x-x0,z-z0)<=bridgeWidth/2+margin);
}
const marinaDocks=Array.from({length:12},(_,i)=>footprint(-459+i*2.18,222+i*1.35,.45,1.15,1.15));
marinaDocks.push(footprint(-432.4,181.3,-.55,1.80,5.10));
export function hullTouchesMarina(hull,blenderArt) {
  if(bridgeSpans.some(span=>footprintsOverlap(span,hull))) return true;
  if(bridgeJoints.some(([x,z])=>circleTouches(hull,x,z,bridgeWidth/2))) return true;
  return blenderArt&&marinaDocks.some(dock=>footprintsOverlap(dock,hull));
}
export function paintBridge(ctx,point) {
  ctx.lineCap='round';
  ctx.strokeStyle='#9c9d8a';
  ctx.lineWidth=3;
  ctx.beginPath();
  bridgePoints.forEach((p,i)=>i===0?ctx.moveTo(...point(...p)):ctx.lineTo(...point(...p)));
  ctx.stroke();
}
const box=new T.BoxGeometry();
const ball=new T.SphereGeometry(1,14,10);
const capsule=new T.CapsuleGeometry(.5,1,4,10);
const cylinder=new T.CylinderGeometry(1,1,1,12);
const paint=(color,roughness=.76)=>new T.MeshStandardMaterial({color,roughness});
const dark=paint(0x282c2b);
const steel=paint(0x5a635e);
const pane=new T.MeshPhysicalMaterial({color:0x273940,roughness:.2,metalness:.35,clearcoat:.8});
const wood=paint(0x80705a);
const concrete=paint(0x93948a);
const orange=paint(0xe39e37);
const signal=new T.MeshBasicMaterial({color:0xffe38e});
const lineMaterial=new T.MeshBasicMaterial({color:0xffc869});
const shotGeometry=new T.BoxGeometry(.025,.025,1.85);

function shape(parent,geometry,material,x,y,z,w,h,d) {
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  parent.add(mesh);
  return mesh;
}
const block=(parent,material,...args)=>shape(parent,box,material,...args);
export function makeBridge(scene) {
  for(let i=1;i<bridgePoints.length;i++) {
    const [ax,az]=bridgePoints[i-1],[bx,bz]=bridgePoints[i];
    const section=new T.Group(),length=Math.hypot(bx-ax,bz-az);
    section.position.set((ax+bx)/2,0,(az+bz)/2);
    section.rotation.y=Math.atan2(bx-ax,bz-az);
    block(section,concrete,0,.035,0,bridgeWidth,.34,length+.92).receiveShadow=true;
    for(const side of [-1,1]) {
      block(section,steel,side*(bridgeWidth/2-.13),.94,0,.085,.085,length);
      block(section,concrete,side*(bridgeWidth/2-.13),.30,0,.24,.21,length);
      for(let x=-length/2+2;x<length/2;x+=4) block(section,steel,side*(bridgeWidth/2-.13),.61,x,.085,.73,.085);
    }
    for(let along=-length/2+4;along<length/2;along+=9) {
      block(section,orange,0,.213,along,.115,.016,3.1);
      for(const side of [-1,1]) shape(section,cylinder,concrete,side*2,-.81,along,.35,1.6,.35);
    }
    scene.add(section);
  }
  const sign=labelSprite('MARINA BRIDGE');
  sign.position.set(-421,2.57,160);
  sign.scale.set(2.85,.54,1);
  scene.add(sign);
  block(scene,steel,-421,1.2,160,.085,2.38,.085);
} 
function labelSprite(text) {
  const canvas=Object.assign(document.createElement('canvas'),{width:384,height:72});
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#1f372eea';ctx.fillRect(0,0,384,72);
  ctx.strokeStyle='#c4d8a4';ctx.lineWidth=3;ctx.strokeRect(2,2,380,68);
  ctx.fillStyle='#f3f1db';ctx.font='700 33px sans-serif';ctx.textAlign='center';
  ctx.fillText(text,192,47,359);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.Sprite(new T.SpriteMaterial({map,depthTest:true}));

}
export function joinBridgeDeck(scene,height,material=concrete) {
  const geometry=new T.CircleGeometry(bridgeWidth/2,40).rotateX(-Math.PI/2);
  const uv=geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*1.23,uv.getY(i)*1.23);
  const concreteJoint=material.clone();
  concreteJoint.vertexColors=false;
  concreteJoint.polygonOffset=true;
  concreteJoint.polygonOffsetFactor=-1;
  concreteJoint.polygonOffsetUnits=-3;
  for(const [x,z] of bridgeJoints) {
    const joint=new T.Mesh(geometry,concreteJoint);
    joint.name='Bridge deck joint';
    joint.position.set(x,height+.014,z);
    joint.receiveShadow=true;
    scene.add(joint);
  }
}
export function makeMarinaTrial(deckHeight,hasLanding,guideAvatar,office,layout) {
  const [[x,z],[endX,endZ]]=bridgePoints;
  const length=Math.hypot(endX-x,endZ-z);
  const dx=(endX-x)/length,dz=(endZ-z)/length;
  const locate=(along,side=0)=>new T.Vector3(x+dx*along-dz*side,deckHeight,z+dz*along+dx*side);
  const start=office?new T.Vector3().copy(office.point(22.55,-1.42)):locate(16,.7);
  const car=locate(28,.25);
  const pickup=locate(26.5,-1.85);
  const finish=locate(length-2);
  const yaw=Math.atan2(-dx,-dz);
  const entry=office?new T.Vector3().copy(office.point(...layout.entry)):null;
  const threshold=office?office.point((layout.door[0]+layout.door[1])/2,-4.50):null;
  const startYaw=threshold?Math.atan2(start.x-threshold.x,start.z-threshold.z):yaw;
  const paper=office?new T.Vector3().copy(office.point(...layout.paper)):locate(22,2.45);
  const inside=office?new T.Vector3().copy(office.point(...layout.pickupCheckpoint)):locate(22,1.24);
  const group=new T.Group();
  const attendant=guideAvatar??makePerson({shirt:0x817e43,skin:0x74472f,trousers:0x465351});
  attendant.position.copy(office?office.point(...layout.clerk):locate(22,2.45));
  attendant.rotation.y=yaw+Math.PI*(office?1:.56);
  group.add(attendant);
  const guide={avatar:attendant,name:'Kemi',line:office?'Take the dispatch papers from the counter. The car is out on the bridge. Bring it to the marked bay and stop. The delivery pays ₦250.':'I have the dispatch papers here. Take them, then bring the marina car to the marked bay.'};
  const fadedPaint=paint(0xc7aa63);
  if (!hasLanding) {
    const sign=labelSprite('MARINA LANDING');
    sign.position.copy(locate(23,-3.13)).y+=1.94;
    sign.scale.set(2.15,.40,1);
    group.add(sign);
    block(group,steel,sign.position.x,deckHeight+.94,sign.position.z,.06,1.88,.06);

    const rubber=paint(0x252525);
    for (const along of [21,22.4,23.8]) {
      const post=locate(along,3.18);
      const base=shape(group,cylinder,rubber,post.x,deckHeight+.04,post.z,.19,.08,.19);
      base.receiveShadow=true;
      shape(group,cylinder,fadedPaint,post.x,deckHeight+.41,post.z,.062,.75,.062);
      shape(group,cylinder,rubber,post.x,deckHeight+.65,post.z,.064,.13,.064);
    }
  }
  for (let along=31;along<length-4;along+=5) {
    const paintMark=locate(along);
    const stripe=block(group,fadedPaint,paintMark.x,deckHeight+(hasLanding?.029:.012),paintMark.z,.095,.009,1.28);
    stripe.rotation.y=yaw;
  }
  const bay=new T.Group();
  bay.position.copy(finish).y+=.045;
  bay.rotation.y=yaw;
  const bayPaint=new T.MeshBasicMaterial({color:0xc7f38b,transparent:true,opacity:.78,depthWrite:false});
  for(const side of [-1,1]) {
    block(bay,bayPaint,side*1.52,0,0,.095,.01,5.7);
    for(const end of [-1,1]) block(bay,bayPaint,side*1.04,0,end*2.83,.99,.01,.095);
  }
  const sign=labelSprite('DELIVERY BAY');
  sign.position.set(0,2.56,-3.1);
  sign.scale.set(2.75,.56,1);
  bay.add(sign);
  bay.visible=false;
  group.add(bay);
  group.visible=false;
  return {group,guide,start,startYaw,car,pickup,finish,bay,yaw,entry,paper,inside};
}
export function makePerson({shirt=0xe2a243,skin=0x794632,trousers=0x344954}={}) {
  const person=new T.Group();
  const face=paint(skin),top=paint(shirt),pants=paint(trousers);
  shape(person,capsule,top,0,1.16,0,.36,.34,.24);
  shape(person,ball,face,0,1.64,-.012,.132,.162,.132);
  shape(person,ball,dark,0,1.724,.014,.136,.091,.139);
  const arms=[],legs=[];
  for(const side of [-1,1]) {
    const leg=new T.Group();
    leg.position.set(side*.103,.89,0);
    shape(leg,capsule,pants,0,-.305,0,.144,.382,.148);
    block(leg,dark,0,-.734,-.033,.145,.084,.246);
    person.add(leg);legs.push(leg);
    const arm=new T.Group();
    arm.position.set(side*.223,1.36,0);
    shape(arm,capsule,top,0,-.145,0,.117,.137,.12);
    shape(arm,capsule,face,0,-.358,-.008,.097,.133,.102);
    person.add(arm);arms.push(arm);
  }
  person.userData.animate=(time,speed)=>{
    const stride=Math.sin(time*10)*Math.min(.77,speed*.3);
    legs[0].rotation.x=stride;legs[1].rotation.x=-stride;
    arms[0].rotation.x=-stride*.54;arms[1].rotation.x=stride*.54;
  };
  return person;
}
const characterLines=[
  ['Bisi','My auntie sells fabric on Balogun Street. If you see the green awning, you’re close.'],
  ['Femi','Try the marina after the afternoon rush. There’s a speedboat and a jet ski by the bridge.'],
  ['Amaka','The faster car is tempting. You still have to make the corner on Broad Street.'],
  ['Tunde','The harbour makes more sense from the water. Follow the channel past the bridge.'],
  ['Zainab','I’m heading to Tinubu Square. There’s more room to breathe over there.'],
];
export function makeCrowd(scene,spawn,blocked,details,workplaces=[]) {
  const spots=[
    [spawn.x+1.05,spawn.z-3.4,spawn.yaw],[spawn.x-17,spawn.z-7,spawn.yaw],
    [spawn.x-43,spawn.z-14,spawn.yaw],[marina.x-7,marina.z+9,marina.yaw],
    [marina.x+4,marina.z-6,marina.yaw],[273,85,0],[267,80,1.7],[249,73,2.5],
    [-289,-224,1.3],[-294,-240,.9],[-264,-258,2],[-430,-165,-1.7],
    [-385,-144,.8],[-493,-188,-.8],[-371,197,.5],[-447,189,2.1],
  ];
  for(const work of workplaces)spots.push([work.x,work.z,work.yaw]);
  const youth=[
    ['Sade','I’m meeting my family by the market entrance.'],
    ['Kola','We saw the boats from the bridge earlier.'],
    ['Moyo','I’m waiting here for my big sister.'],
  ];
  return spots.flatMap(([ox,oz,yaw],index)=>{
    let x=ox,z=oz;
    const valid=(px,pz)=>!blocked(px,pz,.32);
    for(let i=0;i<12&&!valid(x,z);i++) {
      x=ox+Math.sin(i*2.399)*(1+i*.6);z=oz+Math.cos(i*2.399)*(1+i*.6);
    }
    if(!valid(x,z)) return [];
    const young=[5,10,15].includes(index);
    const avatar=details?.({index,young,street:true})??makePerson({shirt:[0xdaa34c,0x61765e,0xb06355,0x8d8cab,0xe2d0ac][index%5],skin:[0x64392c,0x845138,0x9b6042][index%3]});
    const [name,line]=young?youth[Math.floor(index/5)-1]:characterLines[index%characterLines.length];
    avatar.position.set(x,0,z);
    avatar.rotation.y=yaw;
    scene.add(avatar);
    const work=workplaces[index-16];
    const person={socialId:work?.role??index,avatar,name,line,yaw,x,z,phase:index*.61,poseTime:0,young,speed:index===0?.75:young?.83:1.16,
      role:index===1?'hawker':'resident',...work};
    giveRoutine(person,blocked);
    if(work)work.person=person;
    return [person];
  });
}
export function updateCrowd(crowd,time,dt,blocked,player,vehicles,groundHeight,minute,speaker,visibleRange=180,rain=0) {
  let updated=0;
  const tick=Math.round(time/dt);
  for(let i=0;i<crowd.length;i++) {
    const person=crowd[i];
    if(person.defending||person.reacting||person.riding){
      if(person.avatar.userData.face)person.avatar.userData.face.expression='Natural';
      setTask(person.avatar,null,time);
      person.chat?.(0,false);
      if(person.mind)person.mind.pendingTime=0;
      continue;
    }
    const {avatar}=person;
    const distance=avatar.position.distanceToSquared(player);
    if(!person.mind)giveRoutine(person,blocked);
    avatar.visible=distance<visibleRange**2;
    person.poseTime+=dt;
    const stride=walkerStride(distance,person.mind,speaker===person);
    const step=scheduledStep(person.mind,dt,stride,i,tick);
    if(!step)continue;
    updated++;
    streetRain(person,rain,step,person===speaker);
    const speed=walkNeighbour(person,crowd,vehicles,player,time,step,minute,speaker===person,blocked,groundHeight);
    if(person.buyer&&!person.managed){
      const buyer=person.buyer;
      const together=distance<24**2&&speaker!==person&&speaker!==buyer&&!buyer.reacting&&
        buyer.mind?.activity==='shopping'&&person.mind.activity==='selling'&&
        buyer.avatar.position.distanceToSquared(avatar.position)<4;
      if(together)person.chat??=smallTalk(buyer.avatar,avatar,['Aunty, how much for this one?','For you, ten naira.']);
      person.chat?.(step,together);
    }
    const interval=distance<22**2 ? 1/48 : 1/18;
    if(avatar.visible&&person.poseTime>=interval) {
      const sale=person===speaker&&avatar.userData.sale;
      setTask(avatar,sale|| (distance<22**2?streetBreak(person,time,speed,person===speaker):null),time);
      const busy=person===speaker||['flee','dodge'].includes(person.mind.activity);
      if(avatar.userData.face)avatar.userData.face.expression=streetExpression(person.mind.activity);
      avatar.userData.notice?.(busy||distance>12?null:player,time);
      avatar.userData.supportHeight=groundHeight;
      avatar.userData.distantPose=distance>22**2;
      avatar.userData.animate(time+person.phase,speed,Math.min(person.poseTime,.15));
      person.poseTime=0;
    }
  }
  return updated;
}
function vesselHull(material,length,width) {
  const outline=new T.Shape();
  outline.moveTo(0,-length*.57);
  outline.bezierCurveTo(width*.45,-length*.45,width*.53,-length*.13,width*.5,length*.42);
  outline.quadraticCurveTo(0,length*.5,-width*.5,length*.42);
  outline.bezierCurveTo(-width*.53,-length*.13,-width*.45,-length*.45,0,-length*.57);
  const geometry=new T.ExtrudeGeometry(outline,{depth:.25,bevelEnabled:true,bevelSize:.09,bevelThickness:.09,bevelSegments:2,steps:1,curveSegments:12});
  geometry.rotateX(Math.PI/2);
  const hull=new T.Mesh(geometry,material);
  hull.position.y=.28;
  return hull;
}
export function makeVessel(record) {
  if(record.style==='boat'){
    const hull=lagoonModel();
    if(hull){
      const label=labelSprite('SPEEDBOAT');label.position.y=1.69;label.scale.set(2.42,.43,1);
      hull.userData.label=label;hull.userData.ridingClip=riderRig.boat.clip;hull.add(label);
      addWake(hull).position.z=3.06;
      return hull;
    }
  }
  const boat=new T.Group();
  const jetski=record.style==='jetski';
  const rig=riderRig[record.style];
  const color=paint(record.color,.44);
  boat.add(vesselHull(color,jetski?2.65:5.4,jetski?1:2.1));
  const stroke=paint(0x153848,.38);
  const leather=paint(0x9d542f,.63);
  const railMetal=new T.MeshStandardMaterial({color:0xb5c1c4,roughness:.27,metalness:.49});
  const trim=vesselHull(stroke,jetski?2.68:5.445,jetski?1.04:2.145);
  trim.position.y=.293;
  trim.scale.y=.168;
  boat.add(trim);
  function rail(coords,radius,material){
    const path=new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p)));
    boat.add(new T.Mesh(new T.TubeGeometry(path,coords.length*4,radius,7,false),material));
  }
  const steering=new T.Group();
  steering.name='Watercraft steering controls';
  steering.position.fromArray(rig.pivot);
  boat.add(steering);
  boat.userData.ridingClip=rig.clip;
  boat.userData.controls={pivot:steering,grip:rig.grip,radius:.026};
  boat.userData.turnControls=input=>{
    const angle=input*rig.steeringDegrees*Math.PI/180;
    if(jetski) steering.rotation.y=angle;
    else steering.rotation.z=-angle;
  };
  if(jetski) {
    shape(boat,ball,color,0,.43,-.45,.36,.26,.71);
    shape(boat,ball,dark,0,.57,.27,.25,.105,.62);
    block(boat,steel,0,.73,rig.pivot[2],.062,.27,.062);
    block(steering,steel,0,0,0,.65,.035,.034);
    for(const side of [-1,1]) {
      block(steering,dark,side*rig.grip,0,0,.115,.052,.051);
      block(boat,dark,side*.32,.286,0,.21,.041,.76);
    }
  } else {
    // Wrap the existing contact rig in a moulded cockpit with a bow rail.
    block(boat,stroke,0,.492,-.814,1.61,.39,.55).rotation.x=-.09;
    block(boat,color,0,.671,-.89,1.66,.052,.55);
    block(boat,railMetal,0,.963,-.65,1.58,.029,.034);
    for(const side of [-1,1]) {
      rail([[side*1.03,.34,2.18],[side*1.034,.54,1.69],[side*1.01,.53,.17],[side*.91,.55,-1.11],[side*.64,.51,-2.04],[0,.409,-3.015]],.083,color);
      rail([[side*.90,.56,-1.04],[side*.87,.759,-1.27],[side*.68,.72,-1.94],[side*.32,.71,-2.58],[0,.704,-2.85]],.018,railMetal);
      rail([[side*.68,.48,-1.94],[side*.68,.72,-1.94]],.014,railMetal);
      rail([[side*.775,.67,-.58],[side*.775,.964,-.65],[side*.83,.70,.045],[side*.893,.54,.44]],.022,railMetal);
      rail([[side*.987,.50,.68],[side*.979,.68,.91],[side*.975,.68,1.43],[side*.961,.49,1.64]],.022,railMetal);
      const nav=side<0?0xdd3829:0x25d1ac;
      shape(boat,ball,new T.MeshStandardMaterial({color:nav,emissive:nav}),side*.903,.639,-1.18,.062,.035,.07);
    }
    block(boat,pane,0,.81,-.61,1.55,.29,.075).rotation.x=-.28;
    block(boat,steel,rig.pivot[0],.52,-.43,.22,.46,.21);
    block(boat,steel,rig.pivot[0],rig.pivot[1]-.035,rig.pivot[2]-.14,.06,.075,.29);
    const rim=new T.Mesh(new T.TorusGeometry(rig.grip,.026,7,24),dark);
    steering.add(rim);
    block(steering,steel,0,0,0,rig.grip*1.95,.028,.029);
    block(steering,steel,0,-rig.grip*.45,0,.028,rig.grip,.029);
    const cockpit=paint(0xd1b590,.74);
    for(const x of [-rig.hip[0],rig.hip[0]]) {
      block(boat,dark,x,.39,rig.hip[2]+.035,.14,.25,.17);
      shape(boat,ball,cockpit,x,.526,rig.hip[2]+.035,.257,.085,.29);
      shape(boat,ball,cockpit,x,.709,rig.hip[2]+.235,.247,.205,.085).rotation.x=-.14;
    }
    for(let i=0;i<11;i++) {
      const x=(i-5)*.145;
      shape(boat,ball,cockpit,x,.50,1.65,.11,.102,.37);
      shape(boat,ball,leather,x,.69,1.955,.105,.26,.106).rotation.x=.16;
    }
    block(boat,stroke,0,.543,2.21,1.83,.389,.175);
    for(const x of [-.385,.385]){
      block(boat,steel,x,.32,2.43,.241,.67,.22);
      shape(boat,ball,dark,x,.63,2.56,.248,.372,.356);
      shape(boat,ball,stroke,x,.738,2.56,.253,.276,.359);
      block(boat,railMetal,x,.771,2.898,.208,.032,.027);
    }
  }
  const label=labelSprite(jetski?'JET SKI':'SPEEDBOAT');
  label.position.y=1.43;
  label.scale.set(2.42,.43,1);
  boat.add(label);
  boat.userData.label=label;
  addWake(boat,jetski);
  return boat;
}
export function addWake(boat,jetski=false){
  const wake=new T.Group();
  const foam=new T.MeshBasicMaterial({color:0xdaf5e9,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
  const foamTime={value:0};
  foam.onBeforeCompile=shader=>{
    shader.uniforms.foamTime=foamTime;
    shader.vertexShader='varying vec2 wakeUV;\n'+shader.vertexShader.replace(
      '#include <uv_vertex>','#include <uv_vertex>\n wakeUV=uv;',
    );
    shader.fragmentShader='varying vec2 wakeUV;\nuniform float foamTime;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        float edge=sin(wakeUV.x*3.141593);
        float ripples=.58+.42*sin(wakeUV.y*36.0-foamTime*6.0+sin(wakeUV.x*9.0)*1.4);
        diffuseColor.a*=edge*(1.0-smoothstep(.24,1.0,wakeUV.y))*ripples;
      `,
    );
  };
  for(const side of [-1,1]) {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute([
      side*.22,0,0, side*.40,0,.12, side*1.24,0,2.9,
      side*.22,0,0, side*1.24,0,2.9, side*1.08,0,2.6,
    ],3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));
    wake.add(new T.Mesh(geometry,foam));
  }
  wake.position.set(0,-.019,jetski?1.14:2.24);
  wake.visible=false;
  boat.add(wake);
  boat.userData.animateWake=(time,speed,surfaceOffset)=>{
    foamTime.value=time;
    wake.visible=speed>1.2;
    if(surfaceOffset!==undefined) wake.position.y=surfaceOffset;
    wake.scale.set(1+speed*.032,1,.50+speed*.138);
    foam.opacity=Math.min(.60,(speed-1)*.084);
  };
  return wake;
}
export function makeHelicopter() {
  const helicopter=new T.Group();
  const body=paint(0xdee0d1,.42),blue=paint(0x263d55,.37);
  shape(helicopter,ball,body,0,0,0,1.24,1.06,2.1);
  shape(helicopter,ball,pane,0,.07,-.97,1.08,.75,1.41);
  shape(helicopter,ball,blue,0,-.36,.55,1.14,.47,1.68);
  block(helicopter,body,0,.05,2.55,.34,.4,3.73);
  block(helicopter,blue,0,.57,4.25,.17,1.12,.69).rotation.x=-.3;
  for(const x of [-.92,.92]) {
    block(helicopter,steel,x,-1.2,0,.11,.1,3.46);
    block(helicopter,steel,x,-.83,-.75,.10,.69,.11);
    block(helicopter,steel,x,-.83,1,.10,.69,.11);
  }
  const rotor=new T.Group();
  rotor.position.y=1.19;
  block(rotor,steel,0,0,0,7.4,.06,.16);
  block(rotor,steel,0,0,0,.16,.06,7.4);
  helicopter.add(rotor);
  const beam=new T.Mesh(new T.ConeGeometry(4.1,26,20,1,true),new T.MeshBasicMaterial({color:0xffedd1,transparent:true,opacity:.1,side:T.DoubleSide,depthWrite:false}));
  beam.rotation.x=Math.PI;
  beam.position.set(0,-14.4,-.82);
  helicopter.add(beam);
  shape(helicopter,ball,signal,0,-.9,-.82,.23,.1,.23);
  helicopter.userData.spin=(time)=>{rotor.rotation.y=time*28;};
  return helicopter;
}
export function makeShot(scene,position,yaw,shots) {
  const pulse=new T.Mesh(shotGeometry,lineMaterial);
  pulse.position.copy(position);
  pulse.position.y+=1.46;
  pulse.rotation.y=yaw;
  scene.add(pulse);
  shots.push({pulse,dx:-Math.sin(yaw),dz:-Math.cos(yaw),ttl:.42});
}
export function updateShots(scene,shots,dt,blocked,hit) {
  for(let i=shots.length-1;i>=0;i--) {
    const shot=shots[i],{pulse}=shot;
    shot.ttl-=dt;
    const samples=Math.ceil(dt*68/.16);
    let contact=false;
    for(let j=0;j<samples&&shot.ttl>0;j++){
      pulse.position.x+=shot.dx*68*dt/samples;
      pulse.position.z+=shot.dz*68*dt/samples;
      if(blocked(pulse.position.x,pulse.position.z,.05,shot)||hit(pulse.position)){contact=true;break;}
    }
    if(shot.ttl>0&&!contact)continue;
    scene.remove(pulse);
    shots.splice(i,1);
  }
}
