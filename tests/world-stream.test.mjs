import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {streamTiles,ahead} from '../public/world-stream.mjs';
import {worldIndex} from '../public/world-index.mjs';
const origin={x:0,z:0},far={x:800,z:0};
const tile=(id,x)=>({id,bytes:30,boxes:[[x,0,x+1,1,0]]});
const asset=()=>({update(){}});
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('predictive streaming respects direction, buffers turns and releases distant scenery',async()=>{
 assert.equal(ahead(origin,{x:100,z:0}).x,105);
 const disposed=[];
 const s=streamTiles([tile('east',100)],{load:async()=>asset(),dispose:x=>disposed.push(x)});
 s.update(origin,{x:-25,z:0},true);assert.equal(s.stats.pending,0);
 s.update(origin,{x:25,z:0},true);await settle();
 assert.equal(s.stats.bytes,30);
 s.update(origin,null,true);assert.equal(disposed.length,0);
 s.update(far,null,true);assert.equal(disposed.length,1);assert.equal(s.stats.bytes,0);
});
test('teleports cancel pending requests and drop late decodes, concurrency stays bounded',async()=>{
 const waiting=[],disposed=[];
 const s=streamTiles([tile('ahead',40),tile('here',2),tile('third',50)],{
   load:(id,signal)=>new Promise(resolve=>waiting.push({id,signal,resolve})),dispose:a=>disposed.push(a)});
 for(let i=0;i<6;i++)s.update(origin,null,true);
 assert.equal(waiting[0].id,'here');assert.equal(waiting.length,2);
 s.update(far,null,true);
 for(const w of waiting){assert.ok(w.signal.aborted);w.resolve(asset());}
 await settle();assert.equal(disposed.length,2);
 assert.equal(s.stats.pending+s.stats.failed+s.stats.resident,0);
});
test('failed tiles retry with backoff and do not block other tiles',async()=>{
 let t=0;
 const s=streamTiles([tile('first',0),tile('next',10)],{now:()=>t,dispose(){},load:async id=>{
   if(!t&&id==='first')throw Error('simulated outage');return asset();
 }});
 for(let i=0;i<3;i++){s.update(origin,null,true);await settle();}
 assert.equal(s.stats.failed,1);assert.equal(s.stats.resident,1);
 t=8100;s.update(origin,null,true);await settle();assert.equal(s.stats.resident,2);
});
test('published core and manifest cover every triangle of the source island',async()=>{
 const dir='public/models/';
 async function count(name){
   const buf=await readFile(dir+name+'.glb');
   const gltf=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)).toString());
   return gltf.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+gltf.accessors[p.indices].count/3,0);
 }
 const source=await count('lagos-island');
 let result=await count('world/core');
 assert.ok(result>0&&result<source);
 for(const {id,bytes,boxes} of worldIndex){
   assert.ok(boxes.length&&boxes.every(b=>b.every(Number.isFinite)));
   assert.equal((await stat(dir+'world/'+id+'.glb')).size,bytes);
   result+=await count('world/'+id);
 }
 assert.equal(result,source);
});
test('stalled requests release their slots, then retry after the cooldown',async()=>{
 let time=0;
 const s=streamTiles([tile('slow',0)],{now:()=>time,dispose(){},load:async(id,signal)=>{
   if(time)return asset();
   return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('cancelled'))));
 }});
 s.update(origin,null,true);assert.equal(s.stats.pending,1);
 time=15001;s.update(origin,null,true);await settle();assert.equal(s.stats.pending,0);
 assert.equal(s.stats.failed,1);
 time=18500;s.update(origin,null,true);assert.equal(s.stats.pending,0);
 time=23010;s.update(origin,null,true);await settle();assert.equal(s.stats.resident,1);
});
test('offline streaming preserves local scenery and isolates abandoned decodes',async()=>{
 let online=true;
 const waiting=[],disposed=[];
 const s=streamTiles([tile('a',0),tile('b',1)],{
   online:()=>online,dispose:a=>disposed.push(a),
   load:()=>new Promise(resolve=>waiting.push(resolve))
 });
 const update=()=>s.update(origin,null,true);
 update();waiting[0](asset());await settle();
 update();online=false;update();update();
 assert.equal(s.stats.pending,0);assert.equal(s.stats.resident,1);
 assert.equal(waiting.length,2);
 online=true;update();
 const stale=asset();
 waiting[1](stale);await settle();
 assert.deepEqual(disposed,[stale]);assert.equal(s.stats.pending,1);
 waiting[2](asset());await settle();
 assert.equal(s.stats.resident,2);assert.equal(s.stats.pending,0);
});
