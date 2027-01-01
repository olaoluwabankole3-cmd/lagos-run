import {MeshoptDecoder} from '/meshopt_decoder.module.js';
import {contactLight,packedIndices} from '/render-budget.js';
import * as T from '/three.module.js';
import {GLTFLoader} from '/loaders/GLTFLoader.js';

// Body stations in metres, measured in the recovered local coordinate system.
const dims={
 range:[.965,-.97,.29,.375,1.25,.72,.07,.435],
 g63:[.909,-.94,.19,.46,1.28,.798,-.04,.435],
 danfo:[.916,-1.96,-.76,.77,1.206,.927,-1.14,.371],
 camry:[.811,-1.01,.18,.26,.958,.487,-.022,.37],
};
// Trace the lamp across the curved body panels once per vehicle type.
const lenses=new Map();
function traceLens(source,id,side,x,y,front=false){
 const key=id+side+(front?"front":"back");
 if(!lenses.has(key)){
  const skin=source.getObjectByName('body'),points=[];
  skin.updateMatrixWorld(true);
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,front?1:-1));
  for(let j=-4;j<=4;j++){
   ray.ray.origin.set(side*(x+.025*j),y,front?-3:3);
   const hit=ray.intersectObject(skin,false)[0];
   if(hit)points.push(hit.point.add(new T.Vector3(0,0,front?-.012:.006)));
  }
  if(points.length<2)return null;
  lenses.set(key,new T.TubeGeometry(new T.CatmullRomCurve3(points),12,.014,6));
 }
 return lenses.get(key)
}
const templates=new Map(),pending=new Map(),reduced=new WeakMap();
let mobileAssets=false;
export function configureFleet(compact){mobileAssets=compact;}
function registerLevels(scene,levels){
 if(!levels)return;
 scene.traverse(o=>{
   const g=o.geometry;
   if(!g?.index||o.name==='far')return;
   const buffer=levels.get(g.index.count+':'+g.attributes.position.count)?.[0];
   if(!buffer)return;
   const alt=new T.BufferGeometry();
   alt.attributes=g.attributes;
   alt.setIndex(new T.BufferAttribute(buffer,1));
   reduced.set(g,alt);
 });
}
// Alternate indices are installed only during rendering. A dented mesh
// owns its own geometry and never aliases a clean vehicle's detail level.
const swapped=[],location=new T.Vector3(),parts=new WeakMap();
export function vehicleDetail(root,camera,threshold){
 if(!root?.visible||!root.userData.fleet||root.userData.farActive)return;
 if(root.getWorldPosition(location).distanceToSquared(camera.position)<threshold*threshold)return;
 if(!parts.has(root)){
   const meshes=[];
   root.traverse(o=>{if(o.isMesh)meshes.push(o);});
   parts.set(root,meshes);
 }
 for(const mesh of parts.get(root)){
   const alt=reduced.get(mesh.geometry);
   if(alt){swapped.push(mesh,mesh.geometry);mesh.geometry=alt;}
 }
}
export function restoreVehicles(){
 while(swapped.length){const geometry=swapped.pop();swapped.pop().geometry=geometry;}
}
const file=style=>style==='bus'?'danfo':style==='car'?'camry':style;
export const fleetReady=style=>templates.has(file(style));
export function loadFleet(style){
 const id=file(style);
 if(!dims[id]&&id!=='boat')return Promise.resolve();
 if(!pending.has(id)){
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const model=loader.loadAsync('/models/performance/'+(mobileAssets?'mobile-':'')+id+'.glb')
    .catch(()=>loader.loadAsync('/models/drive-'+id+'.glb'));
  pending.set(id,Promise.all([model,packedIndices(id).catch(()=>null)]).then(async ([{scene},levels])=>{
   await contactLight(scene);
   registerLevels(scene,levels);
   const far=scene.getObjectByName('far');
   if(far)far.geometry.computeVertexNormals();
   templates.set(id,scene);
  }).catch(e=>{pending.delete(id);throw e}));
 }
 return pending.get(id);
}
const fabric=new T.MeshStandardMaterial({color:0x26252a,roughness:.83});
const dark=new T.MeshStandardMaterial({color:0x101214,roughness:.58});
const silver=new T.MeshStandardMaterial({color:0x85898d,metalness:.51});
const cushion=new T.SphereGeometry(1,12,8);
const wheelRim=new T.TorusGeometry(.16,.018,8,26);
const column=new T.CylinderGeometry(.04,.04,.25,12).rotateX(Math.PI/2);
const tyre=new T.CylinderGeometry(1,1,1,32).rotateZ(Math.PI/2);
const box=new T.BoxGeometry();
function part(g,m,x,y,z,w,h,d,geo=box){
 const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);obj.scale.set(w,h,d);g.add(obj);return obj;
}
export function roadModel(style,{makeContactShadow,skyCoat,batchParts,plateTexture}){
 const id=file(style),source=templates.get(id);
 if(!source||!dims[id])return;
 const [width,hinge,end,sill,belt,seat,z,radius]=dims[id];
 const root=new T.Group(),cab=new T.Group(),doors={},wheels=[];
 const base=.09,hip=seat+base,bar=hip+.377,xSeat=id==='camry'?.365:.425;
 const mesh=name=>source.getObjectByName(name).clone();
 const body=mesh('body'),paint=body.material.clone();
 paint.name='Automotive paint';
 paint.roughness=id==='danfo'?.43:.31;
 paint.metalness=id==='danfo'?.16:.29;
 skyCoat(paint,id==='danfo'?.065:.132);
 const glass=new T.MeshStandardMaterial({color:0x20303b,transparent:true,opacity:.49,depthWrite:false,side:T.DoubleSide,metalness:.2,roughness:.19});
 glass.name='Safety glazing';skyCoat(glass,.49);
 const front=mesh('glass');front.material=glass;body.material=paint;
 body.position.y=front.position.y=base;
 root.add(body,front,cab);
 const brake=new T.MeshStandardMaterial({color:0x86000a,emissive:0xff0010});
 const cabinWidth=width-.108;
 const rim=new T.Group();rim.position.set(-xSeat,bar,z-.425);rim.rotation.x=-.28;
 cab.add(rim);part(rim,dark,0,0,0,1,1,1,wheelRim);
 part(rim,silver,0,0,0,.29,.026,.02);part(rim,dark,0,0,0,.065,.06,.04,cushion);
 part(cab,dark,-xSeat,bar-.03,z-.555,1,1,1,column);
 part(cab,dark,0,bar-.128,z-.697,cabinWidth*1.64,.189,.303);
 part(cab,dark,0,sill+base-.018,z,cabinWidth*2,.058,1.68);
 part(cab,fabric,0,hip+.12,z+.56,cabinWidth*2,.14,.25);
 part(cab,dark,0,hip,z-.16,.166,.21,.66);
 const led=new T.MeshStandardMaterial({color:0xdee9ef,emissive:id==='danfo'?0xffca80:0xf5faff});
 led.name='Running lamps';
 const height={range:1.015,g63:.98,camry:.815,danfo:.728}[id];
 const rear={range:[.655,1.211],camry:[.605,.96],g63:[.718,.747],danfo:[.664,.64]}[id];
 for(const side of [-1,1]){
  const tag=side<0?'left':'right',pivot=new T.Group(),door=mesh('door-'+tag),window=mesh('window-'+tag);
  doors[side]=pivot;pivot.position.set(width*side,base,hinge);root.add(pivot);
  door.material=paint;window.material=glass;
  for(const o of [door,window]){o.position.set(-side*width,0,-hinge);pivot.add(o)}
  const len=end-hinge;
  part(pivot,fabric,-side*(id==='danfo'?.181:.126),(sill+belt)/2,len*.5,.057,belt-sill-.027,len-.055);
  part(pivot,dark,-side*(id==='danfo'?.229:.174),belt-.18,len*.55,.098,.058,.39);
  part(pivot,silver,-side*(id==='danfo'?.217:.164),belt-.098,len*.27,.026,.026,.124);
  part(cab,fabric,side*xSeat,hip-.061,z,.263,.095,.305,cushion);
  part(cab,fabric,side*xSeat,hip+.227,z+.244,.256,.35,.098,cushion).rotation.x=.18;
  part(cab,dark,side*xSeat,hip+.582,z+.31,.135,.111,.08,cushion);
  for(const front of [true,false]){
   const wheel=mesh((front?'front-':'rear-')+tag),mount=new T.Group();
   mount.position.copy(wheel.position);mount.position.y+=base;
   wheel.position.set(0,0,0);mount.add(wheel);root.add(mount);
   if(id!=='camry')part(mount,dark,-side*.105,0,0,.116,radius*.921,radius*.921,tyre);
   wheels.push({mount,wheel,front});
  }
  const strip=traceLens(source,id,side,.64,height,true);
  if(strip)part(cab,led,0,base,0,1,1,1,strip);
  const lens=traceLens(source,id,side,rear[0],rear[1]);
  if(lens)part(cab,brake,0,base,0,1,1,1,lens);
 }
 batchParts(cab);batchParts(rim);
 const contact=makeContactShadow(3.5,5.87);contact.position.y=base+.012;root.add(contact);
 const near=[...root.children].filter(o=>o!==contact);
 let far;
 if(source.getObjectByName('far')){
  far=mesh('far');far.position.y=base;far.visible=false;root.add(far);
 }
 Object.assign(root.userData,{
  fleet:id,seat:{hip,z,x:xSeat,bar,foot:sill+base+.06,handle:[.022,belt-.112,end-hinge-.15]},
  wheel:rim,doorPivot:s=>doors[s],door:(s,t)=>{doors[s].rotation.y=s*1.13*t},
  distant:flag=>{
   if(!far||far.visible===flag)return;
   root.userData.farActive=flag;far.visible=flag;for(const o of near)o.visible=!flag;
  },
  driveArt:(dt,speed,steer=0,stop=0,hand=0)=>{
   for(const {mount,wheel,front} of wheels){
    if(front||!hand)wheel.rotation.x=(wheel.rotation.x-dt*speed/radius)%(2*Math.PI);
    if(front)mount.rotation.y=-steer*.39;
   }
   rim.rotation.z=-steer*.85;brake.emissiveIntensity=.23+stop*2.7;
  }
 });
 root.userData.axles=wheels.map(({front,pivot,mount})=>{
    const hub=pivot??mount,{x,y,z}=hub.position;
    return {hub,x,y,z,radius:radius,index:(front?0:2)+(x>0?1:0)};
  });
  return root
}
export function lagoonModel(){
 const source=templates.get('boat');
 if(!source)return;
 const model=source.clone(),motor=model.getObjectByName('motor');
 const root=new T.Group(),hull=model.getObjectByName('body');
 hull.scale.y=.83;hull.position.y=-.685;
 motor.scale.y=.83;motor.position.y=.145;
 root.add(hull,motor);
 const seat=new T.MeshStandardMaterial({color:0xab8052,roughness:.74});
 for(const side of [-1,1]){
  part(root,seat,side*.51,.598,.664,.283,.088,.285,cushion);
  part(root,seat,side*.51,.788,.91,.279,.28,.101,cushion).rotation.x=.17;
 }
 const helm=new T.Group();helm.position.set(.51,1.013,.176);root.add(helm);
 part(helm,dark,0,0,0,1.11,1.11,1.11,wheelRim);
 part(helm,silver,0,0,0,.337,.029,.026);part(helm,dark,0,0,0,.061,.061,.05,cushion);
 part(root,dark,.51,.981,-.014,1,1,1.56,column);
 root.userData.fleet='boat';
 root.userData.controls={pivot:helm,grip:.16*1.11,radius:.018*1.11};
 root.userData.turnControls=input=>{helm.rotation.z=-input*.49;motor.rotation.y=-input*.38};
 return root
}
