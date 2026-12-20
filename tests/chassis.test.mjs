import test from 'node:test';
import assert from 'node:assert/strict';
import {wheelDamage,suspensionStep,damagedGrip} from '../public/impacts.mjs';
import {roadResponse} from '../public/weather.mjs';
const wheels=[0,1,2,3].map(index=>({index,x:index%2?.88:-.88,z:index<2?-1.4:1.4}));
test('lateral impacts stay on the struck corner and repeated impacts accumulate',()=>{
 const state={};
 wheelDamage(state,wheels,-.94,-1.4,1);assert.equal(state.tyres,undefined);
 wheelDamage(state,wheels,-.94,-1.4,57);
 assert.ok(state.tyres[0]>.5&&state.bias<0);
 wheelDamage(state,wheels,-.94,-1.4,57);
 assert.deepEqual(state.tyres,[1,0,0,0]);
 wheelDamage(state,wheels,.94,-1.4,170);
 assert.equal(state.bias,0);
});
test('front and rear damage affect handling differently and compound wet grip loss',()=>{
 const front={},rear={};
 wheelDamage(front,wheels,.95,-1.4,150);wheelDamage(rear,wheels,.95,1.4,150);
 for(const wet of [0,1]){
   const base=roadResponse(wet),f=damagedGrip(base,front),r=damagedGrip(base,rear);
   assert.ok(f.cornering<r.cornering&&f.braking<base.braking);
   assert.ok(r.lateralGrip<f.lateralGrip&&r.traction<f.traction&&r.slip>base.slip);
 }
 assert.ok(damagedGrip(roadResponse(1),front).braking<damagedGrip(roadResponse(0),front).braking);
});
test('springs dive under braking, roll out of a turn and settle at different frame rates',()=>{
 for(const hz of [20,60,120]){
   const state={pitch:0,dp:0,roll:0,dr:0};
   for(let i=0;i<hz;i++)suspensionStep(state,1/hz,-10,8,false);
   assert.ok(state.pitch<-.03&&state.roll>.025);
   for(let i=0;i<hz*2;i++)suspensionStep(state,1/hz,0,0,false);
   assert.ok(Math.abs(state.roll)+Math.abs(state.pitch)<1e-6);
 }
});
