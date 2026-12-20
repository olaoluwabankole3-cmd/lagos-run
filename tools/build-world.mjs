// Run from the game directory after exporting lagos-island.glb.
// Keep every ground-level triangle in the core for prop binding and impacts.
import {NodeIO,Document} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';
import {copyToDocument} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
import {mkdir,writeFile,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const source=await io.read('public/models/lagos-island.glb'),scene=source.getRoot().listScenes()[0];
const dir='public/models/world';
await mkdir(dir,{recursive:true});
const chunks=new Map(),base=[],manifest=[];
let original=0,written=0;
function subset(prim,faces){
  const part=source.createPrimitive().setMaterial(prim.getMaterial());
  const remap=new Map(),ids=faces.map(v=>{
    if(!remap.has(v))remap.set(v,remap.size);
    return remap.get(v);
  });
  part.setIndices(prim.getIndices().clone().setArray(new (remap.size<65535?Uint16Array:Uint32Array)(ids)));
  for(const name of prim.listSemantics()){
    const attr=prim.getAttribute(name),array=attr.getArray(),stride=attr.getElementSize();
    const out=new array.constructor(remap.size*stride);
    for(const [old,id] of remap)out.set(array.subarray(old*stride,(old+1)*stride),id*stride);
    part.setAttribute(name,attr.clone().setArray(out));
  }
  return part;
}
for(const node of scene.listChildren()){
  const mesh=node.getMesh(),layer=node.getExtras().DetailLayer;
  const [x,y,z]=node.getTranslation(),[sx,sy,sz]=node.getScale();
  assert.deepEqual(node.getRotation(),[0,0,0,1]);
  const extra=source.createMesh(mesh.getName());
  const bounds=[Infinity,Infinity,-Infinity,-Infinity];
  for(const part of mesh.listPrimitives()){
    const ids=part.getIndices().getArray();
    original+=ids.length;
    if(layer==='district')continue;
    const pos=part.getAttribute('POSITION'),v=pos.getArray();
    assert.equal(pos.getNormalized(),true);assert.ok(v instanceof Int16Array);
    const low=[],high=[];
    for(let i=0;i<ids.length;i+=3){
      const a=ids[i],b=ids[i+1],c=ids[i+2];
      const floor=y+sy*Math.min(v[3*a+1],v[3*b+1],v[3*c+1])/32767;
      if(floor<=3.6){low.push(a,b,c);continue;}
      high.push(a,b,c);
      for(const j of [a,b,c]){
        const px=x+sx*v[3*j]/32767,pz=z+sz*v[3*j+2]/32767;
        bounds[0]=Math.min(bounds[0],px);bounds[1]=Math.min(bounds[1],pz);
        bounds[2]=Math.max(bounds[2],px);bounds[3]=Math.max(bounds[3],pz);
      }
    }
    if(!high.length)continue;
    mesh.removePrimitive(part);
    if(low.length)mesh.addPrimitive(subset(part,low));
    extra.addPrimitive(low.length?subset(part,high):part);
  }
  if(mesh.listPrimitives().length)base.push(node);
  if(!extra.listPrimitives().length)continue;
  const key=Math.floor(x/112)+'_'+Math.floor(z/112);
  if(!chunks.has(key))chunks.set(key,[]);
  chunks.get(key).push({node:source.createNode(node.getName()).setExtras(node.getExtras()).setTranslation(node.getTranslation()).setScale(node.getScale()).setMesh(extra),bounds,layer});
}
async function emit(name,nodes){
  const doc=new Document();
  const target=doc.createScene(name).setExtras(name==='core'?scene.getExtras():{});
  doc.getRoot().setDefaultScene(target);
  const map=copyToDocument(doc,source,nodes);
  for(const node of nodes)target.addChild(map.get(node));
  doc.createExtension(KHRMeshQuantization).setRequired(true);
  doc.createExtension(EXTMeshoptCompression).setRequired(true);
  const file=dir+'/'+name+'.glb';
  await io.write(file,doc);
  const check=await io.read(file);
  for(const m of check.getRoot().listMeshes())for(const p of m.listPrimitives())written+=p.getIndices().getCount();
  return (await stat(file)).size;
}
const core=await emit('core',base);
for(const [id,parts] of chunks){
  const bytes=await emit(id,parts.map(p=>p.node));
  manifest.push({id,bytes,boxes:parts.map(p=>[...p.bounds.map((n,i)=>i<2?Math.floor(n):Math.ceil(n)),p.layer==='frontage'?1:0])});
}
assert.equal(original,written);
await writeFile('public/world-index.mjs','export const worldIndex='+JSON.stringify(manifest)+';\n');
console.log({core,chunks:manifest.length,bytes:manifest.reduce((n,c)=>n+c.bytes,0),triangles:written/3});
