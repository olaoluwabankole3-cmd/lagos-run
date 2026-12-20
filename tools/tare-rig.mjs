import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {meshopt,prune} from '@gltf-transform/functions';
import {MeshoptEncoder} from 'meshoptimizer';
import sharp from 'sharp';
import {readFileSync} from 'node:fs';
const path='../tare-import/';
await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const doc=await io.read('../motion/Tare Game.glb'),root=doc.getRoot(),nodes=root.listNodes().filter(n=>n.getMesh()),buf=root.listBuffers()[0];
const node=nodes.shift();for(const n of nodes)n.dispose();
const texture=async(i,res,quality)=>doc.createTexture().setMimeType('image/jpeg').setImage(await sharp(path+i+'.jpg').resize(res).jpeg({quality,chromaSubsampling:'4:4:4'}).toBuffer());
const mat=doc.createMaterial('Tare Briggs · Tripo').setBaseColorTexture(await texture(0,3072,94)).setMetallicRoughnessTexture(await texture(1,1024,85)).setNormalTexture(await texture(2,2048,91)).setNormalScale(.76).setMetallicFactor(.65);
const part=doc.createPrimitive().setMaterial(mat);
for(const [key,type,format] of [['POSITION','VEC3'],['NORMAL','VEC3'],['TEXCOORD_0','VEC2'],['JOINTS_0','VEC4',Uint8Array],['WEIGHTS_0','VEC4'],['index','SCALAR',Uint32Array]]){
 const array=new (format||Float32Array)(new Uint8Array(readFileSync(path+key+'.bin')).buffer);
 const attr=doc.createAccessor().setType(type).setArray(array).setBuffer(buf);
 if(key==='index')part.setIndices(attr);else part.setAttribute(key,attr);
}
part.addTarget(doc.createPrimitiveTarget('RelaxedHands').setAttribute('POSITION',doc.createAccessor().setType('VEC3').setArray(new Float32Array(new Uint8Array(readFileSync(path+'curl.bin')).buffer)).setBuffer(buf)));
node.setName('Tare Briggs body').setMesh(doc.createMesh('Tare Briggs').addPrimitive(part).setWeights([0]).setExtras({targetNames:['RelaxedHands']}));
await doc.transform(prune(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
await io.write(path+'rigged.glb',doc);
