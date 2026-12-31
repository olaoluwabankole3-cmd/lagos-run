import {treatSurface} from '/blender-city.js';
import {wind} from '/breeze.mjs';
import {paneCoordinates,harbourTrees} from '/realism.js';
import * as T from '/three.module.js';
import { GLTFLoader } from '/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '/meshopt_decoder.module.js';
import { makeContactShadow,batchParts } from '/city.js';
import { elevation, deckAt } from '/harbour/ride.mjs';
import { circleTouches } from '/collision.js';

export async function loadCycling() {
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [course,bicycle,{scene:route},asphalt,obstacles]=await Promise.all([
    fetch('/harbour/course.json').then(response=>{
      if(!response.ok) throw new Error('The course layout could not be loaded');
      return response.json();
    }),
    loader.loadAsync('/models/harbour-bike.glb'),
    loader.loadAsync('/models/harbour-course.glb'),
    new T.TextureLoader().loadAsync('/road-color.jpg').catch(()=>null),
    fetch('/harbour/obstacles.json').then(response=>response.json()),
  ]);
  const heading=T.MathUtils.degToRad(course.blender_heading_degrees);
  const origin=new T.Vector3(course.blender_origin[0],course.blender_origin[2],-course.blender_origin[1]);
  const axis=new T.Vector3(0,1,0);
  const world=(x,y,z)=>new T.Vector3(x,y,-z).applyAxisAngle(axis,heading).add(origin);
  const local=(x,z)=>{
    const dx=x-origin.x,dz=z-origin.z;
    return {x:dx*Math.cos(heading)-dz*Math.sin(heading),y:-dx*Math.sin(heading)-dz*Math.cos(heading)};
  };
  const surface=(x,z,margin=0)=>{
    const point=local(x,z), deck=deckAt(course,point.x);
    return deck&&Math.abs(point.y)<=deck.half_width-margin?elevation(deck,point.x):null;
  };
  const supports=course.sections.flatMap(deck=>{
    const columns=[];
    for(let x=deck.from+4;x<deck.to-2;x+=11) {
      if(elevation(deck,x)<1.51) continue;
      for(const side of [-1,1]) columns.push(world(x,0,side*(deck.half_width-.62)));
    }
    return columns;
  });

  if(asphalt) {
    asphalt.colorSpace=T.SRGBColorSpace;
    asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;
    asphalt.anisotropy=4;
  }
  route.traverse(mesh=>{
    if(!mesh.isMesh) return;
    mesh.receiveShadow=true;
    const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];
    if(mats.every(mat=>mat.name==='Worn charcoal asphalt')) mesh.visible=false;
    if(mats.every(mat=>/Warm (white|yellow) road paint/.test(mat.name))) mesh.position.y+=.027;
  });
  const positions=[], uv=[], indices=[];
  for(const deck of course.sections) {
    const start=positions.length/3,w=deck.half_width;
    for(const [x,y,z] of [[deck.from,deck.start_z,-w],[deck.from,deck.start_z,w],[deck.to,deck.end_z,-w],[deck.to,deck.end_z,w]]) {
      positions.push(x,y+.027,z);
      uv.push(x*.34,z*.34);
    }
    indices.push(start,start+1,start+2,start+1,start+3,start+2);
  }
  const deckGeometry=new T.BufferGeometry();
  deckGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  deckGeometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  deckGeometry.setIndex(indices);
  deckGeometry.computeVertexNormals();
  const road=new T.Mesh(deckGeometry,new T.MeshStandardMaterial({name:'Harbour asphalt',color:asphalt?0xbfc0b8:0x454746,map:asphalt,roughness:.92}));
  road.receiveShadow=true;
  route.add(road);
  route.position.copy(origin);
  route.rotation.y=heading;
  route.updateMatrixWorld(true);
  const dressed=new Set();
  route.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const mat=mesh.material;
    if(/^Island glazing/.test(mat.name))paneCoordinates(mesh);
    if(dressed.has(mat))return;
    dressed.add(mat);
    if(/^Island canopy/.test(mat.name))harbourTrees(mat,wind);
    else if(/^Island (glazing|street infill|roof)/.test(mat.name))treatSurface(mat);
  });

  return { course, route, bicycle, obstacles, yaw:heading-Math.PI/2, world, local, surface,
    pierContact:hull=>supports.some(point=>circleTouches(hull,point.x,point.z,.73)),
    nearPier:(x,z,radius)=>supports.some(point=>(x-point.x)**2+(z-point.z)**2<(.69+radius)**2) };
}

export function makeBicycle(bundle,copy) {
  const model=new T.Group();
  const gltf=copy(bundle.scene);
  gltf.rotation.y=Math.PI/2;
  model.add(gltf);
  const human=[], wheels=[];
  gltf.traverse(part=>{
    if(part.isMesh) {
      part.castShadow=true;
      if(part.isSkinnedMesh) part.frustumCulled=false;
      const materials=Array.isArray(part.material)?part.material:[part.material];
      if(materials.every(mat=>!mat.name.startsWith('Bicycle'))) human.push(part);
    }
    if(/^BMX.*wheel_spin/.test(part.name)) wheels.push(part);
  });
  const mixer=new T.AnimationMixer(gltf);
  const clip=bundle.animations[0];
  // Merge rigid siblings in their local space. Keep wheel pivots, pedal
  // anchors, animation targets and the reference human rig intact.
  const targets=new Set(clip.tracks.map(track=>T.PropertyBinding.parseTrackName(track.name).nodeName));
  const parents=new Set();
  gltf.traverse(o=>{if(o.isMesh)parents.add(o.parent);});
  for(const parent of parents){
    const preserve=parent.children.filter(o=>o.isMesh&&(o.isSkinnedMesh||o.children.length||
      !o.material.name?.startsWith('Bicycle')||targets.has(o.name)||/pedal|wheel_spin/i.test(o.name)));
    batchParts(parent,preserve);
  }
  mixer.clipAction(clip).play();
  let pedal=0, roll=0;
  // The imported rider is a reference rig only. Never swap the player's wardrobe.
  human.forEach(part=>{part.visible=false;});
  model.userData.rider=()=>{};
  const pedals=[gltf.getObjectByName('Pedal001'),gltf.getObjectByName('Pedal')];
  model.userData.pedal=side=>{
    const pedal=pedals[side<0?0:1];
    return pedal&&model.worldToLocal(pedal.getWorldPosition(new T.Vector3()));
  };
  model.userData.update=(dt,speed,pedalling)=>{
    if(pedalling) pedal=(pedal+dt*clip.duration*Math.min(1.7,.55+speed*.081))%clip.duration;
    mixer.setTime(pedal);
    roll+=dt*speed/.338;
    for(const wheel of wheels) wheel.rotation.z=-roll;
  };
  model.userData.rider(false);
  model.userData.update(0,0,false);
  const contact=makeContactShadow(.95,1.9,.70);
  contact.position.y=.019;
  model.add(contact);
  return model;
}

const black=new T.MeshStandardMaterial({color:0x191a20,roughness:.84});
const rubber=new T.MeshStandardMaterial({color:0x252622,roughness:.91});
const metal=new T.MeshStandardMaterial({color:0x818884,metalness:.75,roughness:.35});
const painted=new T.MeshPhysicalMaterial({color:0x415e42,roughness:.32,metalness:.47,clearcoat:.85});
const light=new T.MeshStandardMaterial({color:0xfff3ce,emissive:0xffdb91,emissiveIntensity:.6});
const red=new T.MeshStandardMaterial({color:0x8a231e,emissive:0xd12612,emissiveIntensity:.4});
const box=new T.BoxGeometry();
const sphere=new T.SphereGeometry(1,22,14);
const cylinder=new T.CylinderGeometry(1,1,1,24);
function part(group,geometry,material,x,y,z,width,height,length) {
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  mesh.scale.set(width,height,length);
  mesh.castShadow=true;
  group.add(mesh);
  return mesh;
}
function strut(group,material,a,b,radius) {
  const end=new T.Vector3(...b),start=new T.Vector3(...a);
  const middle=start.clone().lerp(end,.5);
  const mesh=part(group,cylinder,material,middle.x,middle.y,middle.z,radius,start.distanceTo(end),radius);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
}
export function makeMotorbike() {
  const model=new T.Group();
  const wheels=[];
  for(const z of [-.89,.85]) {
    const wheel=new T.Group();
    wheel.position.set(0,.343,z);
    model.add(wheel);
    wheels.push(wheel);
    part(wheel,new T.TorusGeometry(.274,.07,10,34).rotateY(Math.PI/2),rubber,0,0,0,1,1,1.08);
    part(wheel,new T.TorusGeometry(.236,.018,7,30).rotateY(Math.PI/2),metal,0,0,0,1,1,1);
    part(wheel,cylinder,metal,0,0,0,.07,.18,.07).rotation.z=Math.PI/2;
    for(let i=0;i<8;i++) {
      const spoke=part(wheel,box,metal,0,0,0,.017,.475,.019);
      spoke.rotation.x=i*Math.PI/8;
    }
  }
  for(const side of [-1,1]) {
    const x=side*.13;
    strut(model,metal,[x,.349,-.89],[x,.98,-.55],.047);
    strut(model,painted,[0,.71,.31],[x,.34,.85],.05);
    strut(model,metal,[x,.42,.07],[x,.63,.54],.03);
    strut(model,black,[side*.23,.54,.17],[side*.23,.48,.91],.039);
  }
  part(model,sphere,painted,0,.85,-.23,.24,.20,.40);
  part(model,sphere,black,0,.82,.34,.205,.075,.43);
  part(model,sphere,painted,0,.62,.60,.186,.17,.27);
  part(model,box,black,0,.49,.04,.39,.31,.4);
  for(let i=0;i<7;i++) part(model,box,metal,0,.41+i*.031,-.029,.40,.012,.28);
  part(model,sphere,black,0,.979,-.62,.174,.133,.151);
  part(model,sphere,light,0,.981,-.747,.137,.094,.028);
  part(model,box,red,0,.706,.89,.19,.075,.045);
  part(model,box,metal,0,.49,.96,.18,.13,.018).rotation.x=.24;
  strut(model,metal,[-.375,1.12,-.49],[.375,1.12,-.49],.022);
  for(const side of [-1,1]) {
    strut(model,black,[side*.29,1.12,-.49],[side*.41,1.12,-.49],.033);
    strut(model,metal,[side*.27,1.13,-.49],[side*.39,1.33,-.52],.013);
    part(model,sphere,black,side*.405,1.33,-.52,.075,.034,.049);
  }
  const contact=makeContactShadow(1.25,2.4,.77);
  contact.position.y=.019;
  model.add(contact);
  model.userData.rider=()=>{};
  model.userData.update=(dt,speed)=>{for(const wheel of wheels) wheel.rotation.x-=dt*speed/.343;};
  return model;
}
