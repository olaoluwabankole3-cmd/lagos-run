import {test} from 'node:test';
import assert from 'node:assert/strict';
import {graphicsProfile,mobileScale} from '../public/touch.mjs';
import {frameTrial} from '../public/monitor.mjs';

test('low hardware hints outweigh high core count, missing values stay balanced',()=>{
 for(const mobile of [true,false]){
   assert.equal(graphicsProfile({mobile,cores:0,memory:0}).label,mobile?'Balanced mobile':'Balanced desktop');
   const capable={mobile,cores:8,memory:8,textureSize:16384,floatColor:true};
   assert.equal(graphicsProfile(capable).target,60);
   for(const low of [{memory:2},{cores:4},{textureSize:4096}]){
     const p=graphicsProfile({...capable,...low});
     assert.equal(p.tier,2);assert.equal(p.target,30);
     assert.ok(p.pixels<graphicsProfile(capable).pixels);
   }
   assert.equal(graphicsProfile({...capable,software:true}).label,'Software rendering');
 }
});
test('budget starts reduced, holds 30 FPS, then recovers at 60 FPS',()=>{
 const p=graphicsProfile({cores:4,mobile:true});
 const scale=mobileScale(p.scale,false,p);
 assert.equal(scale.tier,2);
 for(let i=0;i<150;i++)scale.sample(1/30);
 assert.equal(scale.tier,2);
 for(let i=0;i<650;i++)scale.sample(1/60);
 assert.equal(scale.tier,0);
});
test('enhanced phone trades resolution for smoother frames under pressure',()=>{
 const p=graphicsProfile({cores:8,memory:8,mobile:true,textureSize:8192,floatColor:true});
 const scale=mobileScale(p.scale,false,p);
 assert.equal(scale.value,1.12);
 for(let i=0;i<90;i++)scale.sample(1/30);
 assert.equal(scale.tier,3);
 assert.ok(scale.value<.8);
});
test('timed check excludes warm-up and pauses but keeps long frame stalls',()=>{
 const t=frameTrial(1000,200);
 t.sample(0);t.sample(200);
 for(let i=1;i<=20;i++)t.sample(200+i*20);
 t.pause();t.sample(50000);
 const result=t.sample(50600);
 assert.equal(result.seconds,1);assert.equal(result.frames,21);
 assert.equal(result.fps,21);assert.equal(result.worst,600);
 assert.equal(result.p95,20);assert.equal(result.over50,1);
});

import {sessionTrial} from '../public/monitor.mjs';
test('extended diagnostics exclude menus, compare minutes and recommend Performance under strain',()=>{
 let now=0,result;
 const t=sessionTrial(()=>({quality:'auto',heapMiB:null}));
 t.sample(now);t.sample(now+=2000);
 for(let i=0;i<10;i++){
   t.pause();t.sample(now+=90000);
   const step=i<5?20:50;
   for(let j=0;j<60000/step;j++)result=t.sample(now+=step);
 }
 assert.equal(result.minutes.length,10);
 assert.equal(result.summary.seconds,600);
 assert.equal(result.changePct,-60);
 assert.equal(result.quality,'low');
 assert.equal(result.end.heapMiB,null);
});
test('quick sessions avoid false trend claims and keep smooth manual quality',()=>{
 const t=sessionTrial(()=>({quality:'high'}),30000,0);
 let report;
 for(let i=0;i<=30000;i+=20)report=t.sample(i);
 assert.equal(report.changePct,null);
 assert.equal(report.quality,'high');
 assert.equal(report.summary.fps,50);
});

test('fast phones earn extra detail and shed it on sustained frame drops',()=>{
 const p=graphicsProfile({cores:8,memory:8,mobile:true,textureSize:8192,floatColor:true});
 const scale=mobileScale(p.scale,false,p);
 for(let i=0;i<250;i++)scale.sample(1/60);
 assert.equal(scale.value,1.45);
 scale.sample(.05);
 assert.equal(scale.value,1.45);
 scale.sample(.05);scale.sample(.05);
 assert.equal(scale.value,p.scale);
});
