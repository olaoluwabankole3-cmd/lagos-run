import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {meshopt,prune} from '@gltf-transform/functions';
import {MeshoptEncoder} from 'meshoptimizer';
import sharp from 'sharp';
import {readFileSync} from 'node:fs';
for(let id=0;id<10;id++){if(process.argv[2]&&!process.argv[2].includes(String(id)))continue;
const path='../npc-build/'+id+'/';
await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const doc=await io.read('../motion/Tare Game.glb'),root=doc.getRoot(),nodes=root.listNodes().filter(n=>n.getMesh()),buf=root.listBuffers()[0];
const node=nodes.shift();for(const n of nodes)n.dispose();
const texture=i=>doc.createTexture().setMimeType('image/jpeg').setImage(readFileSync(path+i+'.jpg'));
const mat=doc.createMaterial('Lagos citizen '+id).setBaseColorTexture(texture(0)).setNormalTexture(texture(2)).setNormalScale(.5).setMetallicFactor(0).setRoughnessFactor(.7).setDoubleSided(true);
const part=doc.createPrimitive().setMaterial(mat);
for(const [key,type,format] of [['POSITION','VEC3'],['NORMAL','VEC3'],['TEXCOORD_0','VEC2'],['JOINTS_0','VEC4',Uint8Array],['WEIGHTS_0','VEC4'],['index','SCALAR',Uint32Array]]){
 const array=new (format||Float32Array)(new Uint8Array(readFileSync(path+key+'.bin')).buffer);
 const attr=doc.createAccessor().setType(type).setArray(array).setBuffer(buf);
 if(key==='index')part.setIndices(attr);else part.setAttribute(key,attr);
}
node.setName('Citizen '+id).setMesh(doc.createMesh('Citizen '+id).addPrimitive(part));
root.listNodes().find(n=>n.getName()==='Tare Briggs')?.setName('Citizen rig');
await doc.transform(prune(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
await io.write('public/models/citizen-'+id+'.glb',doc);
for(const [j,tex] of root.listTextures().entries())tex.setImage(await sharp(tex.getImage()).resize(j?512:1024).jpeg({quality:82}).toBuffer());
await io.write('public/models/lite-'+id+'.glb',doc);
}
