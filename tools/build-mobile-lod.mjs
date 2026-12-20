// Extra index buffers only. The originals retain UVs, weights, morphs and full photo detail.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
import {writeFile} from 'node:fs/promises';
await Promise.all([MeshoptDecoder.ready,MeshoptSimplifier.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const parts=[];
for(const id of ['tomi','resident','tare',...Array.from({length:10},(_,i)=>'citizen-'+i)]){
  const doc=await io.read('public/models/'+id+'.glb');
  for(const mesh of doc.getRoot().listMeshes())for(const part of mesh.listPrimitives()){
    const indices=new Uint32Array(part.getIndices().getArray());
    if(indices.length<4500)continue;
    const name=part.getMaterial().getName();
    const hair=/curls|facial hair|coiled|woven gold/i.test(name);
    const pos=part.getAttribute('POSITION');
    const verts=Float32Array.from(pos.getArray());
    const skin=/skin|pigment/i.test(name);
    const reduced=[0,1].map(level=>{
      if(id==='tare'||id.startsWith('citizen')){
        const uv=part.getAttribute('TEXCOORD_0');
        const tex=Float32Array.from(uv.getArray(),x=>uv.getNormalized()?x/65535:x);
        const coords=Float32Array.from(verts,x=>pos.getNormalized()?x/32767:x);
        return MeshoptSimplifier.simplifyWithAttributes(indices,coords,3,tex,2,[.08,.08],null,3*(id==='tare'?(level?4200:19500):(level?1800:8200)),.05,['Prune','RegularizeLight'])[0];
      }
      const target=3*(hair?(level?380:2400):skin?(level?1600:7200):(level?650:3500));
      if(indices.length<=target)return indices;
      // Hair is made of many disconnected coils. Cluster them at a distance.
      if(hair)return MeshoptSimplifier.simplifySloppy(indices,verts,3,null,target,1)[0];
      return MeshoptSimplifier.simplify(indices,verts,3,target,level?.035:.008,['Prune','RegularizeLight'])[0];
    });
    console.log(name,indices.length/3,reduced.map(a=>a.length/3));
    parts.push(new Uint32Array([indices.length,pos.getCount(),...reduced.map(x=>x.length)]),...reduced);
  }
}
await writeFile('public/models/actor-lod.bin',Buffer.concat(parts.map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength))));
