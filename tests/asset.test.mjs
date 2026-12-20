import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {MeshoptDecoder} from 'meshoptimizer';

async function model(name){
  const file=await readFile('public/models/'+name+'.glb');
  const size=file.readUInt32LE(12);
  const data=JSON.parse(file.subarray(20,20+size));
  const faces=data.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+data.accessors[p.indices].count/3,0);
  return {file,data,faces,body:file.subarray(28+size)};
}
test('mobile rigs preserve every animation, skin, accessor and non-image buffer',async()=>{
  for(const id of ['resident','tare']){
    const a=await model(id),b=await model('performance/mobile-'+id);
    assert.ok(b.file.length<a.file.length);
    for(const key of ['animations','nodes','skins','accessors','meshes'])assert.deepEqual(b.data[key],a.data[key]);
    function meshBytes(asset){
      const end=Math.max(...asset.data.images.map(i=>{
        const view=asset.data.bufferViews[i.bufferView];
        return view.byteOffset+view.byteLength;
      }));
      return asset.body.subarray(8*Math.ceil(end/8));
    }
    assert.ok(meshBytes(a).equals(meshBytes(b)));
  }
});
test('compressed vehicles preserve all named components and full-detail faces',async()=>{
  for(const name of ['range','camry','g63','danfo','boat']){
    const original=await model('drive-'+name);
    for(const prefix of ['','mobile-']){
      const variant=await model('performance/'+prefix+name);
      assert.ok(variant.file.length<original.file.length);
      assert.equal(variant.faces,original.faces);
      assert.deepEqual(variant.data.nodes.map(n=>n.name).sort(),original.data.nodes.map(n=>n.name).sort());
    }
  }
});
test('mobile building cells retain island faces and the original collision metadata',async()=>{
  const a=await model('world/core'),b=await model('performance/mobile-core');
  assert.equal(a.faces,b.faces);
  assert.ok(b.file.length<a.file.length);
  assert.deepEqual(a.data.scenes[0].extras,b.data.scenes[0].extras);
});
test('packed character detail levels reproduce original indices exactly',async()=>{
  await MeshoptDecoder.ready;
  const original=await readFile('public/models/actor-lod.bin');
  const packed=await readFile('public/models/performance/actors.bin');
  let i=0,j=0;
  for(;i<original.length;){
    const count=original.readUInt32LE(i),vertices=original.readUInt32LE(i+4);
    assert.equal(packed.readUInt32LE(j),count);assert.equal(packed.readUInt32LE(j+4),vertices);
    assert.equal(packed.readUInt32LE(j+8),2);
    const sizes=[original.readUInt32LE(i+8),original.readUInt32LE(i+12)];
    i+=16;j+=12;
    for(const size of sizes){
      const length=packed.readUInt32LE(j+4);
      assert.equal(packed.readUInt32LE(j),size);j+=8;
      const result=new Uint16Array(size);
      MeshoptDecoder.decodeIndexSequence(new Uint8Array(result.buffer),size,2,packed.subarray(j,j+length));
      assert.ok(result.every((v,k)=>v===original.readUInt32LE(i+4*k)&&v<vertices));
      i+=size*4;j+=length;
    }
  }
  assert.equal(j,packed.length);
});
