import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mouthAt,facialRig} from '../public/face.mjs';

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
