// Rebuild with node tools/bake-island-light.mjs after re-exporting the Blender island.
// RGB = height in half metres, hemispherical visibility, proximity to a road edge.
// One shared field covers the high and compact meshes, even while tiles stream.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
import sharp from 'sharp';
import assert from 'node:assert/strict';

await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const source=await io.read('public/models/world/core.glb');
const n=2048,scale=n/1600;
const heights=new Uint8Array(n*n),roads=new Uint8Array(n*n);
function raster(field,points,value){
  const [a,b,c]=points;
  const first=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])));
  const last=Math.min(n-1,Math.floor(Math.max(a[1],b[1],c[1])));
  for(let y=first;y<=last;y++){
    const xs=[];
    for(let i=0;i<3;i++){
      const p=points[i],q=points[(i+1)%3];
      if((p[1]>y)!==(q[1]>y))xs.push(p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]));
    }
    if(xs.length!==2)continue;
    const left=Math.max(0,Math.ceil(Math.min(...xs))),right=Math.min(n-1,Math.floor(Math.max(...xs)));
    for(let k=y*n+left;k<=y*n+right;k++)field[k]=Math.max(field[k],value);
  }
}
for(const node of source.getRoot().listScenes()[0].listChildren()){
  const [x,y,z]=node.getTranslation(),[sx,sy,sz]=node.getScale();
  assert.deepEqual(node.getRotation(),[0,0,0,1]);
  for(const prim of node.getMesh().listPrimitives()){
    const name=prim.getMaterial().getName(),roof=/Concrete roofs/.test(name);
    if(!roof&&!/asphalt aggregate/.test(name))continue;
    const xyz=prim.getAttribute('POSITION'),ids=prim.getIndices().getArray();
    const pts=Array.from({length:xyz.getCount()},(_,i)=>{
      const [a,b,c]=xyz.getElement(i,[]);
      return [(x+sx*a+800)*scale-.5,(z+sz*c+800)*scale-.5,y+sy*b];
    });
    for(let i=0;i<ids.length;i+=3){
      const tri=[pts[ids[i]],pts[ids[i+1]],pts[ids[i+2]]];
      const h=tri.reduce((s,p)=>s+p[2],0)/3;
      if(!roof||h>2)raster(roof?heights:roads,tri,roof?Math.min(255,Math.round(2*h)):255);
    }
  }
}
// Horizon angles from multiple distances give cool ambient shade to narrow lanes.
// Quantize diffuse values to keep the offline file small.
const data=Buffer.alloc(n*n*3);
const dirs=Array.from({length:12},(_,i)=>[1,3,7,13,23,41].map(r=>{
  const a=i*Math.PI/6;
  return [Math.round(Math.cos(a)*r)+n*Math.round(Math.sin(a)*r),4*r*r/(scale*scale)];
}));
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=y*n+x,h=heights[k];
  let horizon=0,edge=0;
  if(x>=42&&y>=42&&x<n-42&&y<n-42){
    for(const dir of dirs){
      let top=0;
      for(const [offset,r2] of dir){
        const altitude=heights[k+offset];
        if(altitude)top=Math.max(top,altitude**2/(altitude**2+r2));
      }
      horizon+=top;
      edge+=roads[k+dir[0][0]]!==roads[k]?1:roads[k+dir[1][0]]!==roads[k]?.36:0;
    }
  }
  data[3*k]=h;
  data[3*k+1]=h?32:Math.round(31-22*horizon/12)*8;
  data[3*k+2]=Math.min(255,Math.round(edge*2.5)*12);
}
assert(heights.some(v=>v>24)&&roads.includes(255));
const info=await sharp(data,{raw:{height:n,width:n,channels:3}}).webp({lossless:true,effort:5}).toFile('public/island-light.webp');
console.log('Island lighting field',info.size,'bytes');
