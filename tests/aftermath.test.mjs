import {test} from 'node:test';
import assert from 'node:assert/strict';
import {condition,clearCondition,exert,advanceBody,reactToBlow,changeShirt,mobility} from '../public/condition.mjs';
import {facialRig} from '../public/face.mjs';

test('guard and training reactions leave skin and cloth clean',()=>{
  const b=condition({});
  reactToBlow(b,'guard',1,1);
  reactToBlow(b,'face',1,1,true);
  reactToBlow(b,'torso',-1,1,true);
  assert.ok(b.pain>0&&b.fatigue>0&&b.ribs>0);
  assert.deepEqual([...b.marks],[0,0,0,0]);
});
test('marks are local to one actor and clothing wear follows a change of outfit',()=>{
  const a={},b=condition(a),other=condition({});
  changeShirt(b,1);
  reactToBlow(b,'torso',1,.8);
  reactToBlow(b,'face',-1,.9);
  changeShirt(b,1);
  assert.ok(b.marks[0]>.5&&b.marks[3]>.5&&b.marks[1]===0&&b.marks[2]===0);
  assert.ok(other.marks.every(x=>x===0));
  changeShirt(b,2);
  assert.ok(b.marks[0]>.5&&b.marks[3]===0);
  clearCondition(a);assert.ok(condition(a).marks.every(x=>x===0));
});
test('a wince fades before the bruise and breath does not override dialogue',()=>{
  const rig=facialRig(),b=condition({});
  rig.background=true;
  reactToBlow(b,'face',1,.88);
  assert.ok(rig.update(.05,0,0,0,b)>.8);
  assert.ok(rig.mood.value[1]<0&&rig.mouth.value[0]>0);
  rig.track={time:.1,sample(t,out){out.set([.73,.21,0,0])},beats:[]};
  rig.update(.05,0,0,0,b);assert.ok(Math.abs(rig.mouth.value[0]-.73)<1e-5);
  for(let i=0;i<180;i++)advanceBody(b,1/120,0);
  assert.equal(b.pain,0);assert.ok(b.marks[1]>.5);
});
test('stopping allows the fighter to regain breath faster than sprinting',()=>{
  const a=condition({}),b=condition({});
  exert(a,.9);exert(b,.9);
  for(let i=0;i<800;i++){advanceBody(a,1/120,0);advanceBody(b,1/120,6);}
  assert.ok(a.effort<b.effort&&mobility(a)>mobility(b));
  for(let i=0;i<2000;i++)advanceBody(a,1/120,0);
  assert.ok(!a.fatigue&&a.effort<.1);
});
