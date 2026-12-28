import {test} from 'node:test';
import assert from 'node:assert/strict';
import {severity,dispatch,advance,roadsideFix,diversion} from '../public/incident.mjs';
test('minor bumps do not dispatch, disabled cars and injury get priority care',()=>{
 assert.equal(severity(.7),null);
 assert.equal(severity(3),'assist');
 assert.equal(severity(.7,true),'tow');
 assert.equal(severity(6),'tow');
 assert.equal(severity(9,true),'medical');
});
test('medical care precedes recovery and lane release regardless of frame rate',()=>{
 for(const dt of [1/120,.37,1]){
   const job=dispatch('medical'),seen=new Set();
   let step;
   while((step=advance(job,dt)))seen.add(step.unit+' '+step.phase);
   assert.deepEqual([...seen],['medical','tow'].flatMap(unit=>['dispatch','arrive','approach','work','return','depart'].map(phase=>unit+' '+phase)));
 }
});
test('rain delays dispatch and minor repairs never send a tow',()=>{
 assert.equal(advance(dispatch('assist',1),7.5).phase,'dispatch');
 assert.equal(advance(dispatch('assist'),7.5).phase,'arrive');
 assert.equal(advance(dispatch('assist'),30),null);
});
test('a safe pass waits for opposing traffic and merges behind the scene',()=>{
 assert.equal(diversion(12,0,true,0),0);
 assert.equal(diversion(12,0,false,0),-2.7);
 assert.equal(diversion(3,0,true,-2.7),-2.7);
 assert.equal(diversion(-7,0,false,-2),0);
 assert.equal(diversion(8,3,false,0),0);
});
test('roadside repair leaves cosmetic and tyre wear',()=>{
 const w={engine:1,damage:.88,pull:.04,drag:.6};
 roadsideFix(w);
 assert.deepEqual(w,{engine:.48,damage:.75,pull:.02,drag:.6});
});
