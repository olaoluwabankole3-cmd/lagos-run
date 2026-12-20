import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from 'three';

const source=(await readFile('public/render-budget.js','utf8'))
  .replace("'/three.module.js'",JSON.stringify(import.meta.resolve('three')))
  .replace("'/meshopt_decoder.module.js'",JSON.stringify(import.meta.resolve('meshoptimizer')));
const {clipInstances,buildingRuns}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const right={intersectsBox:b=>b.max.x>0};
const left={intersectsBox:b=>b.min.x<0};

test('static culling pairs colors with transforms and restores all instances after turns',()=>{
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),4);
 const root=new T.Group();root.position.x=-5;root.add(mesh);
 for(let i=0;i<4;i++){
   mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(i*3,0,0));
   mesh.setColorAt(i,new T.Color(i/4,1,0));
 }
 const matrices=mesh.instanceMatrix.array.slice(),colors=mesh.instanceColor.array.slice();
 clipInstances(mesh,right);
 assert.equal(mesh.count,2);
 assert.deepEqual(mesh.instanceColor.array.slice(0,6),colors.slice(6));
 assert.deepEqual(mesh.instanceMatrix.array.slice(0,32),matrices.slice(32));
 const version=mesh.instanceMatrix.version;
 clipInstances(mesh,right);assert.equal(mesh.instanceMatrix.version,version);
 clipInstances(mesh,left);assert.equal(mesh.count,2);
 clipInstances(mesh,{intersectsBox:()=>false});assert.equal(mesh.count,0);
 clipInstances(mesh,null);assert.equal(mesh.count,4);
 assert.deepEqual(mesh.instanceMatrix.array,matrices);
 assert.deepEqual(mesh.instanceColor.array,colors);
});

test('facade clipping keeps crossing triangles and bypasses fractured geometry',()=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-4,0,0,-3,1,0,-3,0,0,3,0,0,4,1,0,4,0,0],3));
 const ids=Array.from({length:640},(_,i)=>i<320?[0,1,2]:[3,4,5]).flat();
 ids.push(0,1,4);g.setIndex(ids);
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({name:'Game opaque details'}));
 const runs=buildingRuns(mesh);
 for(const view of [right,left,right]){
   runs.clip(view);
   assert.equal(mesh.geometry.drawRange.count,963);
   assert.equal(mesh.geometry.index.array[0],view===right?3:0);
   runs.restore();assert.equal(mesh.geometry,g);
 }
 assert.deepEqual(Array.from(g.index.array),ids);
 const broken=g.clone();mesh.geometry=broken;runs.clip(left);runs.restore();
 assert.equal(mesh.geometry,broken);
});
