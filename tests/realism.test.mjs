import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,open} from 'node:fs/promises';
import sharp from 'sharp';

async function shapes(name){
  const file=await open('public/models/'+name+'.glb');
  try{
    const start=Buffer.alloc(20);
    await file.read(start);
    const json=Buffer.alloc(start.readUInt32LE(12));
    await file.read(json);
    const {meshes,accessors}=JSON.parse(json);
    return meshes.flatMap(m=>m.primitives.map(p=>accessors[p.attributes.POSITION].count+':'+accessors[p.indices].count));
  }finally{await file.close();}
}
test('contact bake covers the full and compact cast, cars, bus and boat',async()=>{
  const data=await readFile('public/models/performance/contact.bin'),keys=new Set();
  for(let i=0;i<data.length;){
    const n=data.readUInt32LE(i),m=data.readUInt32LE(i+4);
    const key=n+':'+m;
    assert.ok(n>0&&m>0&&m%3===0&&!keys.has(key));
    keys.add(key);i+=8;
    assert.ok(i+n<=data.length&&data.subarray(i,i+n).some(x=>x>4));i+=n;
  }
  const unused=new Set(keys);
  const ids=['tomi','tare','resident',...Array.from({length:10},(_,i)=>'citizen-'+i),
    ...['range','g63','danfo','camry','boat'].map(n=>'performance/'+n)];
  for(const id of ids){
    const mobile=id==='tomi'?id:id.includes('/')?id.replace('/','/mobile-'):
      id.startsWith('citizen-')?id.replace('citizen-','lite-'):'performance/mobile-'+id;
    const match=(await shapes(id)).filter(k=>keys.has(k));
    assert.ok(match.length,id);
    assert.deepEqual((await shapes(mobile)).filter(k=>keys.has(k)),match,mobile);
    match.forEach(k=>unused.delete(k));
  }
  assert.equal(unused.size,0);
});
test('island bake contains building heights, open water, shelter and road edges',async()=>{
  const {data,info}=await sharp('public/island-light.webp').raw().toBuffer({resolveWithObject:true});
  assert.deepEqual([info.width,info.height,info.channels],[2048,2048,3]);
  const sample=(x,z)=>{
    const i=3*(Math.floor((z+800)*1.28)*2048+Math.floor((x+800)*1.28));
    return [...data.subarray(i,i+3)];
  };
  assert.ok(sample(-420,174)[0]>0,'Old Marina service building');
  assert.equal(sample(-92,-61)[0],0,'Broad Street must remain open');
  assert.ok(sample(-92,-61)[1]<240);
  assert.ok(sample(-530,470)[1]>230);
  assert.ok(data.some((value,i)=>i%3===2&&value>90));
});
