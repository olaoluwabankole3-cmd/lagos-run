import test from 'node:test';
import assert from 'node:assert/strict';
import {glassState,wipeStep,rideStep} from '../public/motoring.mjs';

test('intermittent and fast sweeps respond to rain and airflow, then park',()=>{
 function cycles(rain,speed){
   const s=glassState();let completed=0;
   for(let i=0;i<20*60;i++){
     const prev=s.phase;
     wipeStep(s,1/60,rain,speed);
     if(s.phase===1&&prev<1)completed++;
   }
   return completed;
 }
 assert.ok(cycles(.22,25)>cycles(.22,0));
 assert.ok(cycles(1,0)>cycles(.22,25));
 const state=glassState();
 wipeStep(state,.4,1,0);assert.ok(state.phase>0&&state.phase<1);
 const held={...state};wipeStep(state,0,0,0);assert.deepEqual(state,held);
 wipeStep(state,.15,0,0,false);assert.ok(state.phase>held.phase);
 wipeStep(state,.4,0,0,false);assert.equal(state.phase,1);
 assert.ok(state.water>0);
 for(let i=0;i<100;i++)wipeStep(state,1,0,0);
 assert.ok(state.water<.001);
});
test('parked windscreens get wet without moving blades',()=>{
 const s=glassState();
 for(let i=0;i<120;i++)wipeStep(s,1/60,1,0,false);
 assert.equal(s.phase,1);assert.equal(s.completed,false);assert.ok(s.water>.9);
});
test('front axle lifts first on a step, tall suspension settles with bounded travel',()=>{
 for(const rate of [20,60,120]){
   const wheels=[-1,1,-1,1].map((x,index)=>({x,index,z:index<2?-1.3:1.3}));
   const s={grade:0,bank:0,lift:0,dy:0},p={x:0,y:0,z:0};
   const surface=(x,z)=>z<0?.4:0;
   for(let i=0;i<rate;i++)rideStep(s,1/rate,wheels,p,0,surface,true);
   assert.ok(s.grade>.02&&s.grade<.03&&s.lift>.03&&s.lift<.04);
   assert.ok(wheels.every(w=>Math.abs(w.travel)<=.072));
   for(let i=0;i<rate*2;i++)rideStep(s,1/rate,wheels,p,0,()=>0,true);
   assert.ok(Math.abs(s.lift)<.001&&Math.abs(s.grade)<.004);
 }
});
