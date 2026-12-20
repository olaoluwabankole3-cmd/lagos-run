import test from 'node:test';
import assert from 'node:assert/strict';
import {stickInput,mobileScale} from '../public/touch.mjs';

test('thumb jitter is ignored and a straight walk snaps to the doorway axis',()=>{
  assert.deepEqual(stickInput(.08,.08),{amount:0,steer:0,bearing:0});
  assert.equal(stickInput(.06,.6).bearing,0);
  assert.equal(stickInput(.6,.01).bearing,Math.PI/2);
  assert.equal(stickInput(-1,1).bearing,-Math.PI/4);
});
test('thumb travel spans walk, run and sprint, with independent steering',()=>{
  assert.ok(stickInput(0,.5).amount<.45);
  assert.ok(stickInput(0,.9).amount>.45&&stickInput(0,.9).amount<.83);
  assert.equal(stickInput(0,1.4).amount,1);
  assert.equal(stickInput(.6,1).steer,-stickInput(-.6,0).steer);
  assert.equal(stickInput(-2,1).steer,-1);
  assert.equal(stickInput(1,0).steer,1);
});
test('mobile rendering adapts to sustained load without chasing single hitches',()=>{
  const scale=mobileScale();
  const sample=(dt,n)=>{for(let i=0;i<n;i++)scale.sample(dt);};
  sample(.15,1);sample(.016,45);
  assert.equal(scale.value,1);
  sample(.06,60);
  assert.equal(scale.value,.66);
  scale.reset();
  sample(1/30,180);
  assert.equal(scale.value,.66);
  sample(1/60,960);
  assert.equal(scale.value,1.12);
});

test('automatic desktop quality falls quickly, holds at budget and recovers slowly',()=>{
  const control=mobileScale(1,true);
  const run=(dt,n)=>{for(let i=0;i<n;i++)control.sample(dt);};
  run(.9,1);run(1/60,80);
  assert.equal(control.tier,0);
  run(.07,22);
  assert.equal(control.tier,3);
  assert.equal(control.value,.66);
  run(.02,130);
  assert.equal(control.tier,3);
  run(1/60,120);control.reset();
  run(1/60,120);
  assert.equal(control.tier,3);
  run(1/60,580);
  assert.equal(control.tier,0);
  assert.equal(control.value,1);
});
test('automatic mobile quality tolerates steady 30 fps and ignores invalid samples',()=>{
  const control=mobileScale();
  for(const value of [0,-1,Infinity,NaN])assert.equal(control.sample(value),false);
  for(let i=0;i<150;i++)control.sample(1/30);
  assert.equal(control.tier,0);
  for(let i=0;i<13;i++)control.sample(.043);
  assert.equal(control.tier,1);
  assert.ok(control.value<1);
});
