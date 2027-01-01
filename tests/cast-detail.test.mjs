import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {blinkAt,facialRig,exchange,streetExpression} from '../public/face.mjs';
import {eyes} from '../public/portrait-detail.js';

test('each cadence has a full lid seal, including at a 24 Hz animation step',()=>{
  const signatures=new Set();
  for(let i=0;i<13;i++){
    const seed=(i*2.39)%7.3;
    const samples=Array.from({length:24*10},(_,k)=>blinkAt(k/24,seed));
    assert.ok(samples.every(n=>n>=0&&n<=1));
    assert.ok(samples.filter(n=>n===1).length>=2);
    assert.ok(samples.filter(n=>n>0).length<26);
    signatures.add(samples.map(n=>Number(n>.5)).join(''));
  }
  assert.equal(signatures.size,13);
  assert.ok(blinkAt(1.62+.055)>blinkAt(1.62+.19));
});
test('a background actor can smile at rest and ease back to neutral',()=>{
  const rig=facialRig();
  rig.background=true;
  rig.expression='Smile';
  for(let i=0;i<20;i++)rig.update(.025,0,0,0);
  assert.ok(rig.mood.value[1]>.96);
  rig.expression='Natural';
  rig.update(.025,0,0,0);
  assert.ok(rig.mood.value[1]>.65);
  for(let i=0;i<60;i++)rig.update(.025,0,0,0);
  assert.ok(Math.abs(rig.mood.value[1])<.05);
});
test('listener redirects gaze without speaking or inheriting the speaker’s facial state',()=>{
  const a=facialRig(),b=facialRig();
  const conversation=exchange({userData:{face:a}},{userData:{face:b}},'Welcome! How was your journey?','Trusted');
  for(let k=0;k<36;k++){
    conversation.tick(1/60);a.update(1/60,0,0,0);b.update(1/60,0,0,0);
  }
  assert.ok(b.gaze.value[1]<-.0014);
  assert.ok(a.gaze.value[1]>-.0002);
  assert.ok(a.mood.value[1]>b.mood.value[1]);
  assert.deepEqual(Array.from(b.mouth.value),[0,0,0,0]);
  a.cloth.value[2]=1;
  assert.equal(b.cloth.value[2],0);
  conversation.stop();
  for(let k=0;k<25;k++)b.update(1/60,0,0,0);
  assert.ok(Math.abs(b.gaze.value[1])<.0001);
});
test('all uploaded characters have paired eyelid arcs and individually spaced irises',()=>{
  assert.equal(eyes.length,11);
  for(const [x,y,u,v,,width,top,bottom,tilt,radius] of eyes){
    assert.ok(x-u>.06&&x-u<.09&&Math.abs(y-v)<.007);
    assert.ok(width>radius*2&&Math.abs(tilt)<top&&bottom>0);
  }
});
test('head-space fibres are bounded, have unit normals and exclude Sade’s head wrap',async()=>{
  const bytes=await readFile('public/models/performance/groom.bin');
  let i=0;
  for(let id=0;id<11;id++){
    const n=bytes.readUInt16LE(i);i+=2;
    assert.ok(n<=13600);
    assert.equal(n===0,id===2);
    for(let k=0;k<n;k++,i+=11){
      const norm=Math.hypot(bytes.readInt8(i+6),bytes.readInt8(i+7),bytes.readInt8(i+8));
      assert.ok(norm>125&&norm<129);
      assert.ok(bytes[i+9]>=1&&bytes[i+9]<=7);
    }
  }
  assert.equal(i,bytes.length);
});
test('a trusted greeting gives way to a near miss, then the face settles',()=>{
  const face=facialRig();
  face.background=true;
  const step=(activity,speed=0)=>{
    face.expression=streetExpression(activity);
    for(let tick=0;tick<20;tick++)face.update(.025,speed,0,0);
  };
  step('recognising');
  assert.ok(face.mood.value[1]>.9);
  step('dodge',3.35);
  assert.ok(face.mouth.value[0]>.18&&face.mood.value[0]>.65&&face.mood.value[1]<0);
  step('walking');step('walking');step('walking');
  assert.equal(face.mouth.value[0],0);
  assert.equal(streetExpression('avoiding'),'Doubt');
});
