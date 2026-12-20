import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mouthAt,facialRig,exchange,subtitleTrack} from '../public/face.mjs';

test('Dead Air closes on b, rounds u, opens on now and rests in pauses',()=>{
  const out=[0,0,0,0];
  for(const t of [0,.67,2.46,5.27,7.15]){
    mouthAt(t,out);
    assert.deepEqual(out,[0,0,0,0]);
  }
  mouthAt(.2,out);assert.ok(out[1]>.7);
  mouthAt(2.9,out);assert.ok(out[0]>.9);
  mouthAt(.82,out);assert.ok(out[3]>.8);
});
test('Tare tracks audio time independently of frame rate or other actors',()=>{
  const a=facialRig(),b=facialRig();
  a.track={time:2.9};
  a.update(.016,0,0,0);
  const held=[...a.mouth.value];
  a.update(.1,0,0,0);
  assert.deepEqual([...a.mouth.value],held);
  assert.deepEqual([...b.mouth.value],[0,0,0,0]);
  a.track.time=2.46;
  a.update(.01,0,0,0);
  assert.deepEqual([...a.mouth.value],[0,0,0,0]);
  b.expression='Smile';b.update(.1,0,0,0);
  assert.ok(b.mood.value[1]>.5);
});
test('subtitle performances hold a bilabial seal, round vowels and rest at punctuation',()=>{
  const line=subtitleTrack('Moo, me!');
  const pose=[0,0,0,0];
  line.sample(.12,pose);assert.deepEqual(pose,[0,0,0,0]);
  line.sample(.215,pose);assert.ok(pose[1]>.75);
  line.sample(.41,pose);assert.deepEqual(pose,[0,0,0,0]);
  line.sample(line.duration,pose);assert.deepEqual(pose,[0,0,0,0]);
  assert.ok(line.warm);
});
test('a wary speaker, a silent listener, and a new turn are independent',()=>{
  const a={userData:{face:facialRig()}},b={userData:{face:facialRig()}};
  const first=exchange(a,b,'You saw the crash?','Wary');
  first.tick(.21);
  for(const actor of [a,b])actor.userData.face.update(.21,0,0,0);
  assert.ok(a.userData.face.mouth.value[0]>0);
  assert.ok(a.userData.face.mood.value[1]<0);
  assert.ok(b.userData.face.mood.value[1]<0);
  assert.deepEqual([...b.userData.face.mouth.value],[0,0,0,0]);
  const second=exchange(a,b,'Welcome back!','Trusted');
  first.stop();
  assert.equal(a.userData.face.track,second.track);
  assert.equal(b.userData.face.listening,second.track);
  second.tick(30);
  assert.equal(a.userData.face.track,null);
  assert.equal(b.userData.face.listening,null);
  assert.deepEqual([...a.userData.face.mouth.value],[0,0,0,0]);
});
