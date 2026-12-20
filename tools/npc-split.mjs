import {readFileSync as read,readdirSync,writeFileSync as write} from 'node:fs';
import {NodeIO} from '@gltf-transform/core';
import {MeshoptSimplifier as S} from 'meshoptimizer';
await S.ready;
const d='../npc-build/',src='../npc-inbox/';
for(const [i,f] of readdirSync(src).filter(n=>n.endsWith('.glb')).sort().entries()){
 const doc=await new NodeIO().read(src+f),root=doc.getRoot();
 const prim=root.listMeshes()[0].listPrimitives()[0],v=prim.getAttribute('POSITION').getArray(),uv=prim.getAttribute('TEXCOORD_0').getArray();
 const labels=new Uint32Array(new Uint8Array(read(d+i+'.labels')).buffer);
 for(const j of [0,1]){
 const ids=prim.getIndices().getArray().filter(k=>labels[k]===j);
 const [out,err]=S.simplifyWithAttributes(ids,v,3,uv,2,[.055,.055],null,3*28500,.02,['Prune','RegularizeLight']);
 const id=2*i+j;
 console.log(id,ids.length/3,out.length/3,err);
 write(d+id+'.idx',out);
 }
}
