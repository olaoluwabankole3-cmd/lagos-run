// Scatter roots on actual head triangles using the original base colour to
// separate hair, head wraps, skin and cloth. Output is in head-bone space.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
import {Matrix4,Vector3} from 'three';
import {writeFile} from 'node:fs/promises';
import sharp from 'sharp';
import {eyes} from '../public/portrait-detail.js';
await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
let seed=8573;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
// Regions relative to the centre of the eyes in millimetres.
// 1 crop, 2 curls, 3 beard, 4 temples, 5 swept hair, 6 coarse grey, 7 moustache
function region(i,x,y,z,r,g,b){
  const w=Math.abs(x),dark=r<84&&r-b<32,neutral=Math.abs(r-b)<38;
  if(y< -148||z< -50||w>176)return 0;
  if(i===10){
    if(y>70-.29*w-.35*z&&y>22-.28*z&&!(w>82&&y<38&&z<100))return 1;
    if(y< -93&&y> -141&&w<39+(y+115)*.25&&z<24&&neutral)return 3;
    return 0;
  }
  if(i===3){
    if(y< -58&&y> -142&&w>6&&z<39&&neutral&&(y< -92||w>34))return 6;
    if(y< -46&&y> -65&&z< -9&&w<33&&neutral)return 7;
    return 0;
  }
  if(i===2)return 0; // woven gele
  if(i===9)return neutral&&y>53-w*.4-z*.51&&y> -32?6:0;
  if(!dark)return 0;
  if(i===7)return y< -63&&z<55&&(y< -88||w>39)?3:0;
  if(i===5||i===6){
    if((w>72||z>94||y>57-w*.34)&&y> -146)return i===5?5:2;
    return 0;
  }
  if(i===1)return y>60-w*.30-z*.49&&y> -21?4:0;
  if(y>54-w*.38-z*.43&&y> -25)return i===8?2:1;
  if(y< -52&&z<28){
    if(i===8&&w<22&&y< -84)return 3;
    if((i===4||i===0)&&y< -85&&w<53)return 3;
    if(w<32&&y> -69&&y< -46)return 7;
  }
  return 0;
}
const chunks=[];
for(const [id,[lx,ly,rx,ry,depth]] of eyes.entries()){
  const model=id===10?'tare':'citizen-'+id;
  const root=(await io.read('public/models/'+model+'.glb')).getRoot();
  const node=root.listNodes().find(n=>n.getMesh());
  const part=node.getMesh().listPrimitives()[0],skin=node.getSkin();
  const head=skin.listJoints().findIndex(b=>b.getName()==='head');
  const bind=new Matrix4().fromArray(skin.getInverseBindMatrices().getElement(head,[]));
  const pos=part.getAttribute('POSITION'),uv=part.getAttribute('TEXCOORD_0'),norm=part.getAttribute('NORMAL');
  const idx=part.getIndices().getArray(),map=part.getMaterial().getBaseColorTexture();
  const {data,info:{width,height}}=await sharp(map.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const table=Array.from({length:pos.getCount()},(_,j)=>[new Vector3(...pos.getElement(j,[])),new Vector3(...norm.getElement(j,[])),uv.getElement(j,[])]);
  const centre=new Vector3((lx+rx)/2,(ly+ry)/2,depth);
  const output=[],totals={};
  for(let k=0;k<idx.length;k+=3){
    const [a,na,ua]=table[idx[k]],[b,nb,ub]=table[idx[k+1]],[c,nc,uc]=table[idx[k+2]];
    if(Math.max(a.y,b.y,c.y)<ly-.16)continue;
    const area=b.clone().sub(a).cross(c.clone().sub(a)).length()*.5;
    const count=Math.floor(area*(id===10?355000:172000)+rand());
    for(let j=0;j<count;j++){
      const f=Math.sqrt(rand()),v=1-f,u=f*rand(),w=f-u;
      const p=a.clone().multiplyScalar(v).addScaledVector(b,u).addScaledVector(c,w);
      const coord=t=>ua[t]*v+ub[t]*u+uc[t]*w;
      const offset=(Math.floor(coord(0)*width)+Math.floor(coord(1)*height)*width)*3;
      const r=data[offset],g=data[offset+1],blue=data[offset+2];
      const q=p.clone().sub(centre).multiplyScalar(1000);
      const type=region(id,q.x,q.y,q.z,r,g,blue);
      if(!type)continue;
      if(id===10&&type===1&&rand()>.57)continue;
      const normal=na.clone().multiplyScalar(v).addScaledVector(nb,u).addScaledVector(nc,w).transformDirection(bind);
      p.applyMatrix4(bind);
      const item=Buffer.alloc(11);
      for(let d=0;d<3;d++){
        item.writeInt16LE(Math.round(100000*p.getComponent(d)),d*2);
        item.writeInt8(Math.round(127*normal.getComponent(d)),d+6);
      }
      item[9]=type;item[10]=g;
      output.push(item);totals[type]=(totals[type]||0)+1;
    }
  }
  // Uniform subsampling lets compact clients take a shorter prefix.
  for(let i=output.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));[output[i],output[j]]=[output[j],output[i]];
  }
  output.length=Math.min(id===10?13600:6600,output.length);
  const header=Buffer.alloc(2);header.writeUInt16LE(output.length);
  chunks.push(header,...output);
  console.log(model,output.length,totals);
}
await writeFile('public/models/performance/groom.bin',Buffer.concat(chunks));
