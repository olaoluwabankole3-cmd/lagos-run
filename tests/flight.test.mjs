import test from 'node:test';
import assert from 'node:assert/strict';
import {newFlight,flightStep,claimFlight,guidance} from '../public/flight.mjs';

for(const type of ['heli','jet'])test(type+' can complete a guided circuit and land for one reward',()=>{
 const f=newFlight(type),jet=type==='jet';
 assert.equal(claimFlight(f),0);
 for(let i=0;!f.result&&i<7200;i++){
   const {h,distance}=guidance(f),final=!h;
   const power=jet?(f.landed?-1:f.airborne?0:1):final&&distance<2?0:1;
   const aim=final?(jet?Math.max(-2,(f.z-450)*.29):distance>7?35:-2):h;
   const lift=aim-f.h-f.climb*.48>1?1:aim-f.h-f.climb*.48< -1?-1:0;
   flightStep(f,1/60,{power,lift});
 }
 assert.equal(f.result,'success');assert.equal(f.h,0);
 assert.equal(claimFlight(f),jet?650:380);assert.equal(claimFlight(f),0);
});
test('Runway speed is required, and a ground roll without rotation overruns',()=>{
 const f=newFlight('jet');
 for(let i=0;i<240;i++)flightStep(f,1/60,{lift:1});
 assert.equal(f.h,0);
 for(let i=0;i<600;i++)flightStep(f,1/60,{power:1});
 assert.equal(f.result,'Runway overrun');assert.equal(claimFlight(f),0);
});
test('Hover, manual steering and collision response',()=>{
 const f=newFlight('heli');f.assist=false;
 for(let i=0;i<180;i++)flightStep(f,1/60,{lift:1});
 for(let i=0;i<120;i++)flightStep(f,1/60,{steer:1});
 assert.ok(f.h>20&&f.turn>1&&f.climb===0);
 flightStep(f,1/60,{},()=>true);
 assert.equal(f.result,'Obstacle strike');assert.equal(claimFlight(f),0);
});
test('Landing rejects off-pad, steep, wrong-way and incomplete approaches',()=>{
 for(const [type,opts,message] of [
   ['heli',{x:-755},'Missed the helipad'],['heli',{climb:-7},'Hard landing'],
   ['heli',{},'Route incomplete'],['jet',{yaw:Math.PI,speed:20},'Unsafe landing speed or heading'],
   ['jet',{speed:20,x:-751},'Missed the runway']
 ]){
   const f=Object.assign(newFlight(type),{h:.01,climb:-2,airborne:true},opts);
   flightStep(f,1/60,{});assert.equal(f.result,message);assert.equal(claimFlight(f),0);
 }
});
