import {cityCoat,cityLight} from '/realism.js';
import {fitGlazing} from '/glazing.js';
import {roadModel} from '/fleet.js';
import {sportsCoupe} from '/supra.js';
import {coast,skyReflection} from '/daylight.js';
import * as T from '/three.module.js';
import {mergeGeometries} from '/utils/BufferGeometryUtils.js';

const box = new T.BoxGeometry();
const tireProfile=[
  new T.Vector2(.255,-.159),new T.Vector2(.342,-.157),new T.Vector2(.396,-.120),
  new T.Vector2(.413,-.091),new T.Vector2(.416,.087),new T.Vector2(.397,.122),
  new T.Vector2(.344,.156),new T.Vector2(.255,.157),
];
const wheelGeo = new T.LatheGeometry(tireProfile,34).rotateZ(Math.PI/2);
const standard = (color, roughness = .83) => new T.MeshStandardMaterial({color,roughness});
const glass = new T.MeshStandardMaterial({color:0x263636,roughness:.26,metalness:.23});
const tire = standard(0x191b19);
const silver = standard(0xa4a6a0,.46);
const lamp = new T.MeshStandardMaterial({color:0xfff1cc,emissive:0xffcd89,emissiveIntensity:.9});
const tail = new T.MeshStandardMaterial({color:0xff2817,emissive:0xff1304,emissiveIntensity:.7});
const lightBlue = new T.MeshStandardMaterial({color:0x549aff,emissive:0x1365ff,emissiveIntensity:1});
const carShadow = new T.MeshBasicMaterial({
  map:canvasTexture(64,64,ctx=>{
    const gradient=ctx.createRadialGradient(32,32,6,32,32,31);
    gradient.addColorStop(0,'rgba(19,17,13,.73)');
    gradient.addColorStop(.57,'rgba(19,17,13,.53)');
    gradient.addColorStop(1,'rgba(19,17,13,0)');
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,64,64);
  }),
  transparent:true,
  depthWrite:false,
});
const plateTexture=canvasTexture(196,64,ctx=>{
  ctx.fillStyle='#e5e6d3';ctx.fillRect(0,0,196,64);
  ctx.fillStyle='#34774d';ctx.fillRect(0,0,196,12);
  ctx.font='800 32px sans-serif';ctx.fillStyle='#18231d';ctx.textAlign='center';ctx.fillText('EKO 416 LS',98,48,181);
});
const shadowPlane = new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
// Stretch the existing contact quad in world-space sunlight. Work in the
// object's local width/length units so turning a vehicle never turns the sun.
function groundProjection(program){
  program.uniforms.groundSun=coast.groundSun;
  const vary='varying vec2 contactPos, tip; varying float vehicle;\n';
  program.vertexShader=vary+'uniform vec3 groundSun;\n'+program.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    mat4 basis=modelMatrix;
    #ifdef USE_INSTANCING
      basis=modelMatrix*instanceMatrix;
    #endif
    vec2 right=basis[0].xz, axle=basis[2].xz;
    vehicle=step(2.1,length(right));
    tip=vec2(dot(right,groundSun.xy)/max(.01,dot(right,right)),
             dot(axle,groundSun.xy)/max(.01,dot(axle,axle)));
    tip*=mix(1.62,1.18,vehicle)*smoothstep(.01,.18,groundSun.z);
    transformed.xz+=.5*tip+position.xz*abs(tip);
    // Lift above the quantized road surface (typically 4–5 cm above the physics deck).
    transformed.y+=.044/max(.1,length(basis[1].xyz));
    contactPos=transformed.xz;
  `);
  program.fragmentShader=vary+'uniform vec3 groundSun;\n'+program.fragmentShader.replace('#include <map_fragment>',`
    vec4 baseShade=texture2D(map,contactPos+.5);
    float t=clamp(dot(contactPos,tip)/max(.001,dot(tip,tip)),0.,1.);
    float person=length(contactPos-tip*t)-mix(.10,.16,smoothstep(.3,.74,t));
    vec2 body=abs(contactPos-tip*.57)-vec2(.23,.302)-abs(tip)*.20;
    float car=length(max(body,vec2(0.)))+min(max(body.x,body.y),0.);
    float dist=mix(person,car,vehicle);
    float penumbra=mix(.064,.032,vehicle)*(1.+t);
    float shade=(1.-smoothstep(-penumbra,penumbra,dist))*groundSun.z;
    diffuseColor.rgb=vec3(.005,.010,.018);
    diffuseColor.a*=max(baseShade.a,shade*mix(.73,.47,vehicle));
  `);
}
export function makeContactShadow(width,length,opacity=1) {
  const material=opacity===1?carShadow:carShadow.clone();
  material.opacity=opacity;
  const mesh=new T.Mesh(shadowPlane,material);
  mesh.scale.set(width,1,length);
  mesh.userData.isContactShadow=true;
  return mesh;
}
// One draw for nearby street pedestrians, independent of their model detail.
export function crowdShade(scene){
  const stamp=makeContactShadow(1,1,.63);
  const batch=new T.InstancedMesh(stamp.geometry,stamp.material,48);
  batch.name='Street pedestrian shadows';
  batch.frustumCulled=false;batch.count=0;
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(batch);
  const pose=new T.Matrix4();
  return (people,focus,compact)=>{
    let count=0;
    const limit=compact?24:46;
    for(const person of people){
      const a=person.avatar;
      if(!a.visible||a.parent!==scene||person.riding||person.reacting||
         a.position.distanceToSquared(focus)>limit*limit)continue;
      const size=person.young?.78:1;
      pose.makeScale(size,1,1.12*size).setPosition(a.position.x,a.position.y+.042,a.position.z);
      batch.setMatrixAt(count++,pose);
      if(count===batch.instanceMatrix.count)break;
    }
    batch.visible=count>0;batch.count=count;
    if(count)batch.instanceMatrix.needsUpdate=true;
  };
}
function component(group, material, x,y,z,w,h,d, geometry = box) {
  const mesh = new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  group.add(mesh);
  return mesh;
}
export function batchParts(group, preserve=[]) {
  const batches=new Map();
  for(const mesh of group.children) {
    if(!mesh.isMesh||mesh.userData.isContactShadow||preserve.includes(mesh)) continue;
    const signature=String(Boolean(mesh.geometry.index))+':'+Object.keys(mesh.geometry.attributes).sort().join(',');
    const key=mesh.material.uuid+':'+signature;
    if(!batches.has(key)) batches.set(key,{material:mesh.material,parts:[]});
    batches.get(key).parts.push(mesh);
  }
  for(const {material,parts} of batches.values()) {
    if(parts.length<2) continue;
    const instances=parts.map(mesh=>{
      mesh.updateMatrix();
      return mesh.geometry.clone().applyMatrix4(mesh.matrix);
    });
    const combined=mergeGeometries(instances);
    for(const geometry of instances) geometry.dispose();
    if(!combined) continue;
    group.remove(...parts);
    const mesh=new T.Mesh(combined,material);
    mesh.castShadow=parts[0].castShadow;mesh.receiveShadow=parts[0].receiveShadow;
    group.add(mesh);
  }
}
function shell(rows, wheelArch=false) {
  if(wheelArch) rows=rows.flatMap((row,i)=>{
    if(!i) return [row];
    const last=rows[i-1],count=Math.ceil((row[0]-last[0])/.095);
    return Array.from({length:count},(_,j)=>last.map((value,k)=>T.MathUtils.lerp(value,row[k],(j+1)/count)));
  });
  const points=[];
  for (const [z,w,low,edge,high] of rows) {
    const wheelDistance=Math.abs(Math.abs(z)-1.4685);
    const arch=wheelArch&&wheelDistance<.43?Math.min(edge-.048,.432+Math.sqrt(.43**2-wheelDistance**2)):low;
    const skirt=Math.max(low,arch);
    points.push(
      [-w*.81,skirt,z],[-w*.96,Math.min(edge-.043,skirt+.07),z],[-w,Math.max(skirt,edge-.1),z],[-w*.97,edge,z],
      [-w*.78,high-.027,z],[0,high,z],[w*.78,high-.027,z],[w*.97,edge,z],
      [w,Math.max(skirt,edge-.1),z],[w*.96,Math.min(edge-.043,skirt+.07),z],[w*.81,skirt,z],
    );
  }
  const indices=[],stride=11;
  for(let i=1;i<rows.length;i++) for(let s=1;s<stride;s++) {
    const a=(i-1)*stride+s-1,b=a+1,c=a+stride,d=c+1;
    indices.push(a,c,b,b,c,d);
  }
  for(const start of [0,(rows.length-1)*stride]) {
    for(let side=1;side<stride-1;side++) {
      if(start===0) indices.push(start,start+side,start+side+1);
      else indices.push(start,start+side+1,start+side);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
const sedanBody=shell([
  [-2.28,.78,.46,.72,.76],[-2.20,.90,.43,.81,.85],[-2.03,.97,.40,.91,.96],
  [-1.39,.99,.40,.94,1.01],[-.92,.99,.39,.95,1.035],[-.31,.98,.39,.97,1.04],
  [.68,.98,.39,.96,1.01],[1.2,.985,.39,.94,.97],[1.78,.97,.39,.91,.95],
  [2.09,.90,.41,.86,.92],[2.23,.81,.47,.80,.84],
],true);
const sedanCabin=shell([
  [-1.11,.84,.90,.98,1.01],[-.89,.845,.92,1.07,1.10],[-.32,.735,.94,1.43,1.48],
  [.06,.72,.94,1.49,1.54],[.47,.72,.94,1.48,1.53],[.75,.735,.92,1.40,1.44],
  [1.18,.827,.90,1.035,1.085],[1.32,.829,.90,.94,.98],
]);
const roofSkin=shell([
  [-.35,.729,1.381,1.427,1.483],[-.16,.725,1.39,1.469,1.521],
  [.09,.719,1.398,1.49,1.552],[.47,.718,1.396,1.473,1.545],[.72,.731,1.363,1.407,1.463],
]);

const fastbackCabin=shell([
  [-1.12,.847,.925,1.00,1.02],[-.72,.82,.93,1.14,1.23],[-.34,.744,.94,1.46,1.51],
  [.06,.732,.94,1.49,1.555],[.48,.746,.93,1.457,1.52],[.89,.771,.92,1.329,1.39],
  [1.30,.844,.91,1.15,1.23],[1.65,.905,.91,1.00,1.045],
]);

const darkMetal=new T.MeshStandardMaterial({color:0x252829,metalness:.59,roughness:.38});
const rimMetal=new T.MeshStandardMaterial({color:0xa0a9a8,metalness:.79,roughness:.31});
const rimGeo=new T.TorusGeometry(.304,.018,8,32).rotateY(Math.PI/2);
const treadGeo=new T.TorusGeometry(.407,.004,5,34).rotateY(Math.PI/2);
const hubGeo=new T.CylinderGeometry(.21,.21,.023,24).rotateZ(Math.PI/2);
const rotorGeo=new T.CylinderGeometry(.29,.29,.028,24).rotateZ(Math.PI/2);
const wheelTrim=new T.MeshStandardMaterial({color:0x313537,roughness:.39,metalness:.73});
const clearGlass=new T.MeshPhysicalMaterial({transparent:true,opacity:.43,depthWrite:false,color:0x25393c,roughness:.18,metalness:.28,clearcoat:.85,side:T.DoubleSide});
// Reflect the same HDR panorama as the background, including on low-power devices.
function skyCoat(material,strength){
  const paint=material.name==='Automotive paint';
  const pane=material.name==='Safety glazing';
  material.customProgramCacheKey=()=> 'coastal-'+strength+'-'+paint+'-'+pane;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,coast,cityLight);
    shader.fragmentShader=`
      uniform vec3 sunBearing;
      uniform float sunlight,amber,cloudCover;
      ${skyReflection}
      ${cityCoat}
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 viewToEye=normalize(vViewPosition);
      vec3 reflectionDir=reflect(-viewToEye,normal)*mat3(viewMatrix);
      vec3 skySample=coastalReflection(reflectionDir);
      float edge=pow(1.-clamp(abs(dot(viewToEye,normal)),0.,1.),4.);
      vec3 panel=cameraPosition-vViewPosition*mat3(viewMatrix);
      float d=length(vViewPosition);
      vec3 district=paintReflection(skySample,reflectionDir,panel,d);
      float openness=sampleDistrict(panel.xz).g;
      float alignment=max(0.,dot(reflectionDir,sunBearing));
      float spec=pow(alignment,540.)*sunlight*(1.-cloudCover);
      float strength=${strength.toFixed(3)};
      ${paint?`
        // Dielectric top coat above a coloured base. Preserve dark trim and
        // wheel arches on the single-atlas vehicles.
        float varnish=smoothstep(.003,.028,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b));
        strength=varnish*(strength+.16);
        float shoulder=smoothstep(-.6,.18,reflectionDir.y);
        outgoingLight*=.84+.16*openness;
        outgoingLight+=district*strength*(.36+.64*edge)*(.48+.52*shoulder);
        outgoingLight+=vec3(1.,.86,.68)*spec*varnish*openness*1.4;
      `:pane?`
        float paneAlpha=.06+.16*edge;
        diffuseColor.a=mix(diffuseColor.a,.94,paneAlpha);
        outgoingLight=outgoingLight*.72+district*strength*(.60+.72*edge);
        outgoingLight+=vec3(.72,.87,1.)*spec*openness*.82;
      `:`
        outgoingLight+=district*strength*(.52+.48*edge);
      `}
      #include <opaque_fragment>
    `);
  };
}
clearGlass.name='Safety glazing';
skyCoat(clearGlass,.55);
skyCoat(rimMetal,.27);
// Keep the door skin and safety glass on the hinge, separate from the
// static shell. The same apertures are used on traffic and garage cars.
function cabin(group,paint,bus,gtd){
  const glass=clearGlass;
  const doors={};
  const hinge=bus?-2.36:-.91,seatZ=bus?-1.55:.16;
  const trim=new T.Group();
  group.add(trim);
  for(const side of [-1,1]){
    const pivot=new T.Group(),skin=new T.Group();
    pivot.name=side<0?'Left door':'Right door';
    pivot.position.set(side*.953,0,hinge);
    skin.position.copy(pivot.position).negate();
    pivot.add(skin);group.add(pivot);
    doors[side]={pivot,skin};
  }
  function shellPanels(geometry,material,upper){
    const indices=geometry.index.array,pos=geometry.attributes.position;
    const bins={'-1':[],0:[],1:[]};
    const strips=(pos.count/11-1)*60;
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],d=indices[i+2];
      const z=(pos.getZ(a)+pos.getZ(b)+pos.getZ(d))/3;
      const strip=Math.floor((i%60)/6);
      const middle=strip===4||strip===5;
      if(!upper&&i<strips&&middle&&z>-1.03&&z<1.19)continue;
      const center=(pos.getZ(Math.floor(i/60)*11)+pos.getZ((Math.floor(i/60)+1)*11))*.5;
      const movable=i<strips&&!middle&&center>(upper?-.75:-.91)&&center<(upper?.4:.42);
      bins[movable?(strip<5?-1:1):0].push(a,b,d);
    }
    for(const side of [-1,0,1]){
      const section=geometry.clone().setIndex(bins[side]);
      component(side?doors[side].skin:group,material,0,0,0,1,1,1,section);
    }
  }
  if(bus){
    component(group,paint,0,.93,.80,1.94,1.12,3.50);
    component(group,glass,0,1.67,.73,1.77,.77,3.29);
    component(group,paint,0,.88,-2.44,1.93,1.02,.22);
    component(group,glass,0,1.674,-2.35,1.81,.76,.052);
    component(group,paint,0,2.07,0,1.83,.12,4.91);
  }else{
    shellPanels(sedanBody,paint,false);
    shellPanels(gtd?fastbackCabin:sedanCabin,glass,true);
    component(group,paint,0,gtd?.007:0,0,1,gtd?1.002:1,1,roofSkin);
  }
  for(const side of [-1,1]){
    const {skin}=doors[side];
    if(bus){
      component(skin,paint,side*.932,.92,-1.65,.078,1.10,1.40);
      component(skin,glass,side*.905,1.68,-1.65,.036,.68,1.38);
      component(skin,tire,side*.978,1.03,-1.65,.035,.12,1.4);
      component(skin,paint,side*.91,1.68,-2.31,.065,.77,.075);
    }else{
      component(skin,tire,side*.91,1.05,-.72,.2,.04,.085);
      component(skin,paint,side*1.003,1.105,-.735,.25,.102,.19);
      component(skin,silver,side*.984,.925,.26,.035,.037,.205);
      component(group,silver,side*.984,.925,.78,.035,.037,.205);
      component(group,tire,side*.989,.512,0,.032,.09,2.58);
      component(skin,tire,side*.743,1.224,.348,.048,.42,.042);
    }
    component(skin,darkMetal,side*.895,bus?.955:.72,seatZ-.3,.083,bus?.77:.42,1.19);
    component(skin,rimMetal,side*.843,bus?1.15:.80,seatZ-.31,.032,.04,.215);
    component(trim,tire,side*.405,bus?.87:.527,seatZ,.57,.14,.55);
    component(trim,darkMetal,side*.405,bus?1.146:.8,seatZ+.23,.545,.59,.117).rotation.x=.13;
    component(trim,tire,side*.405,bus?1.47:1.14,seatZ+.26,.29,.22,.13);
    batchParts(skin);
  }
  const wheelY=bus?1.29:.967;
  component(trim,tire,0,wheelY-.14,seatZ-.78,1.62,.23,.32);
  const steering=component(trim,wheelTrim,-.405,wheelY,seatZ-.48,1,1,1,new T.TorusGeometry(.17,.023,8,24));
  steering.rotation.x=-.32;
  component(trim,tire,-.405,wheelY,seatZ-.48,.326,.048,.04);
  batchParts(trim);
  group.userData.door=(side,t)=>{doors[side].pivot.rotation.y=side*t*1.13;};
  group.userData.doorPivot=side=>doors[side].pivot;
  group.userData.wheel=steering;
}

// All plate meshes on the same vehicle share one registration, even when
// the garage replaces a low-detail shell with the downloaded body.
export function setRegistration(car,id,style){
  if(car.userData.registration===id)return;
  car.userData.registration=id;
  const texture=canvasTexture(256,80,g=>{
    g.fillStyle='#f4f4e7';g.fillRect(0,0,256,80);
    g.strokeStyle='#167147';g.lineWidth=5;g.strokeRect(3,3,250,74);
    g.fillStyle='#167147';g.textAlign='center';g.font='bold 15px Arial';
    g.fillText('LAGOS',128,19);
    g.fillStyle='#18356c';g.font='bold 42px Arial';g.fillText(id,128,57,229);
    g.fillStyle='#167147';g.font='bold 11px Arial';g.fillText('CENTRE OF EXCELLENCE',128,72);
  });
  const placed=new Set();
  car.traverse(m=>{
    if(m.material?.map!==plateTexture&&!m.userData.registrationFace)return;
    if(m.userData.registrationFace)m.material.map.dispose();
    m.userData.registrationFace=true;m.material.map=texture;
    placed.add(Math.sign(m.position.z));
    if(m.position.z<0)m.rotation.y=Math.PI;
  });
  const shell=car.getObjectByName('body');
  for(const side of [-1,1]){
    if(placed.has(side))continue;
    const y=style==='bus'?.56:style==='supra'?.43:.61;
    let z=side*(style==='bus'?2.57:2.22);
    if(shell){
      shell.updateWorldMatrix(true,false);
      const origin=car.localToWorld(new T.Vector3(0,y,side*3.6));
      const ray=new T.Raycaster(origin,new T.Vector3(0,0,-side).transformDirection(car.matrixWorld));
      const hit=ray.intersectObject(shell,false)[0];
      if(hit)z=car.worldToLocal(hit.point).z+side*.025;
    }
    const m=component(car,new T.MeshBasicMaterial({map:texture}),0,y,z,.47,.15,.022);
    m.userData.registrationFace=true;if(side<0)m.rotation.y=Math.PI;
  }
}

export function makeCar(color, style='car') {
  return fitGlazing(buildVehicle(color,style),style);
}
function buildVehicle(color,style){
  const recovered=roadModel(style,{makeContactShadow,skyCoat,batchParts,plateTexture});
  if(recovered)return recovered;
  if(style==='supra')return sportsCoupe(color,{component,batchParts,skyCoat,plateTexture,makeContactShadow});
  const group = new T.Group();
  const paint = new T.MeshPhysicalMaterial({color,roughness:.34,metalness:.31,clearcoat:.75,clearcoatRoughness:.2,side:T.DoubleSide});
  paint.name='Automotive paint';
  skyCoat(paint,.15);
  const bus = style === 'bus';
  const gtd=style==='gtd';
  const baseLength = bus ? 5.1 : 4.45;
  const wheels=[];
  const stopLamp=tail.clone();
  const lens=new T.MeshPhysicalMaterial({color:0xf0ecdc,roughness:.20,clearcoat:1,emissive:0xffd8a0,emissiveIntensity:.45});

  lens.name='Running lamps';
  component(group,tire,0,.46,0,1.82,.22,baseLength-.12);
  cabin(group,paint,bus,gtd);
  if(!bus) {
    component(group,tire,0,.52,2.20,1.52,.14,.06);
    component(group,silver,0,.54,2.24,1.27,.028,.035);
    component(group,darkMetal,0,.673,-2.236,1.11,.19,.073);
    for(let i=0;i<5;i++) component(group,silver,0,.618+i*.023,-2.279,1.01,.009,.02);
    const frontPlate=component(group,new T.MeshBasicMaterial({map:plateTexture}),0,.572,-2.28,.37,.115,.014);
    frontPlate.material.fog=true;
    component(group,silver,0,.772,-2.23,1.05,.028,.047);
    const plate=component(group,new T.MeshBasicMaterial({map:plateTexture}),0,.68,2.239,.48,.17,.015);
    plate.material.fog=true;
  }
  for (const side of [-1,1]) {
    if(bus) component(group,lens,side*.655,.783,-baseLength*.5,.39,.123,.057);
    else {
      const front=component(group,darkMetal,side*.663,.814,-2.203,.455,.117,.105);
      front.rotation.y=-side*.21;
      component(group,lens,side*.666,.826,-2.257,.34,.036,.079).rotation.y=-side*.21;
      component(group,lens,side*.594,.802,-2.267,.118,.057,.027).rotation.y=-side*.16;
      component(group,darkMetal,side*.657,.806,2.206,.44,.127,.067).rotation.y=side*.16;
    }
    component(group,stopLamp,side*.647,.811,baseLength*.498,.35,.078,.064);
    if(!bus) component(group,silver,side*.65,.74,2.224,.34,.022,.035);
    for (const end of [-1,1]) {
      const pivot=new T.Group(), wheel=new T.Group();
      pivot.position.set(side*.95,.421,end*baseLength*.33);
      pivot.add(wheel);
      group.add(pivot);
      wheels.push({pivot,wheel,front:end===-1});
      component(wheel,tire,0,0,0,1,1,1,wheelGeo);
      component(wheel,rimMetal,side*.154,0,0,1,1,1,rimGeo);
      component(wheel,wheelTrim,side*.140,0,0,1,1,1,rotorGeo);
      component(wheel,rimMetal,side*.168,0,0,.68,.41,.41,hubGeo);
      for(const offset of [-.078,-.031,.031,.078]) component(wheel,darkMetal,offset,0,0,1,1,1,treadGeo);
      for(let i=0;i<(bus?5:7);i++) {
        const angle=i*2*Math.PI/(bus?5:7);
        const spoke=component(wheel,rimMetal,side*.166,Math.cos(angle)*.174,Math.sin(angle)*.174,.022,.252,.036);
        spoke.rotation.x=angle+side*.13;
      }
      batchParts(wheel);
    }
    if (bus) {
      component(group,tire,side*.978,1.03,.74,.035,.12,3.31);
      for (const z of [-.95,0,1.25]) component(group,paint,side*.896,1.68,z,.055,.82,.10);
    }
  }
  if(gtd) {
    group.scale.set(1.09,.984,1.105);
    component(group,tire,0,.55,-2.244,1.67,.23,.12);
    component(group,tire,0,.98,-1.19,.47,.07,.48);
    component(group,tire,0,1.52,1.97,1.93,.09,.31).rotation.x=.12;
    for(const side of [-1,1]) {
      component(group,tire,side*.59,1.18,1.92,.063,.63,.13).rotation.x=-.13;
      component(group,tire,side*.91,1.56,1.97,.067,.19,.35);
      component(group,tire,side*.64,.79,2.247,.43,.165,.071);
      for(let i=0;i<3;i++) component(group,tail,side*.64+(i-1)*.104,.795,2.291,.056,.126,.052);
    }
  }
  if (style === 'police') {
    component(group,tire,0,1.55,.2,.95,.10,.28);
    group.userData.red = component(group,tail,-.25,1.65,.2,.44,.12,.28);
    group.userData.blue = component(group,lightBlue,.25,1.65,.2,.44,.12,.28);
  }
  const contact=makeContactShadow(3.6,baseLength+1.3);
  contact.position.y=.025;
  group.add(contact);
  batchParts(group,[group.userData.red,group.userData.blue]);
  group.traverse(part=>{
    if(part.isMesh&&!part.userData.isContactShadow) {
      part.castShadow=true;
      part.receiveShadow=true;
    }
  });
  // At road distance keep the rolling tyres, body, glass and lights.
  // Skip brake discs, hub hardware, cabin trim and individual tread draws.
  let distant=false;
  const trim=[];
  for(const {wheel} of wheels)for(const part of wheel.children){
    if(part.geometry!==wheelGeo&&part.material!==rimMetal)trim.push(part);
  }
  for(const part of group.userData.wheel.parent.children)if(part.isMesh)trim.push(part);
  group.userData.distant=value=>{
    if(value===distant)return;
    distant=value;
    for(const part of trim)value?part.layers.disable(0):part.layers.enable(0);
  };
  group.userData.driveArt=(dt,speed,steer=0,brake=0,hand=0)=>{
    for(const {pivot,wheel,front} of wheels) {
      if(front||!hand)wheel.rotation.x=(wheel.rotation.x-dt*speed/.416)%(Math.PI*2);
      if(front) pivot.rotation.y=-steer*.39;
    }
    group.userData.wheel.rotation.z=-steer*.85;
    stopLamp.emissiveIntensity=.36+brake*1.72;
  };
  group.userData.axles=wheels.map(({front,pivot,mount})=>{
    const hub=pivot??mount,{x,y,z}=hub.position;
    return {hub,x,y,z,radius:.416,index:(front?0:2)+(x>0?1:0)};
  });
  return group;
}
function canvasTexture(width,height,draw) {
  const canvas = Object.assign(document.createElement('canvas'),{width,height});
  draw(canvas.getContext('2d'));
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// The four original curbside vehicles were merged into Blender's district
// tiles. Replace just those triangles with driveable models, leaving the
// pavement, street furniture and storefronts intact.
export function curbsideCars(city,obstacles){
  if(!city||obstacles.length<4)return [];
  city.updateMatrixWorld(true);
  const spaces=obstacles.slice(0,4).map((outline,i)=>{
    const [[ax,az],[bx,bz],[cx,cz]]=outline;
    const len=Math.hypot(bx-ax,bz-az);
    const yaw=Math.atan2((bx-ax),(bz-az))+(i%2?Math.PI:0);
    return {x:(ax+cx)/2,z:(az+cz)/2,yaw,c:(bx-ax)/len,s:(bz-az)/len,
      style:len<4.32?'bus':'car',color:[0xe8a428,0xe2ded4,0x42615a,0xe9a932][i]};
  });
  const a=new T.Vector3(),b=a.clone(),d=a.clone();
  city.traverse(mesh=>{
    if(!mesh.isMesh||!/^Game (opaque details|paintwork|glazing|metalwork)$/.test(mesh.material.name))return;
    const bounds=new T.Box3().setFromObject(mesh);
    const list=spaces.filter(p=>bounds.distanceToPoint(a.set(p.x,1,p.z))<2.9);
    if(!list.length)return;
    const g=mesh.geometry,attr=g.attributes.position,index=g.index;
    const keep=[],count=index?.count??attr.count;
    for(let k=0;k<count;k+=3){
      const i=index?index.getX(k):k,j=index?index.getX(k+1):k+1,l=index?index.getX(k+2):k+2;
      a.fromBufferAttribute(attr,i).add(b.fromBufferAttribute(attr,j)).add(d.fromBufferAttribute(attr,l)).multiplyScalar(1/3).applyMatrix4(mesh.matrixWorld);
      if(a.y>.05&&a.y<2.04&&list.some(p=>{
        const x=a.x-p.x,z=a.z-p.z;
        return Math.abs(x*p.c+z*p.s)<2.34&&Math.abs(z*p.c-x*p.s)<1.19;
      }))continue;
      keep.push(i,j,l);
    }
    if(keep.length<count)mesh.geometry=g.clone().setIndex(keep);
  });
  for(let i=0;i<spaces.length;i++)obstacles[i]=null;
  return spaces;
}
