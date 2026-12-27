import {test} from 'node:test';
import assert from 'node:assert/strict';
import {condition,advanceBody,mobility,clearCondition,integrateJoint,strike} from '../public/condition.mjs';
test('fatigue lingers after sprinting and gradually returns to rest',()=>{
  const body=condition({});
  for(let i=0;i<720;i++)advanceBody(body,1/120,6.05);
  const peak=body.effort;
  assert.ok(peak>.95);
  advanceBody(body,.1,0);
  assert.ok(body.effort>.9&&body.effort<peak);
  for(let i=0;i<1800;i++)advanceBody(body,1/120,0);
  assert.ok(body.effort<.04&&body.air>=0&&body.air<=1);
  body.energy=.05;
  assert.ok(mobility(body)<.9);
});
test('injury depends on speed and the struck side, rest helps and characters stay independent',()=>{
  const one={},a=condition(one),b=condition({});
  strike(a,1.7,1);assert.equal(a.hurt,0);
  strike(a,12,-1);assert.equal(a.side,-1);
  assert.ok(mobility(a)<mobility(b));
  strike(b,12,-1);
  for(let i=0;i<600;i++){advanceBody(a,1/120,0);advanceBody(b,1/120,6)}
  assert.ok(a.hurt<b.hurt&&a.trip===0);
  clearCondition(one);assert.equal(mobility(condition(one)),1);
});
test('joint constraints absorb ground impulses and settle without drift',()=>{
  const j={rate:0,bend:0,twist:.8,limit:.4,spring:76,damping:8};
  integrateJoint(j,1/120,60,0,false);
  assert.ok(j.bend>0);
  for(let i=0;i<300;i++){
    integrateJoint(j,1/120,0,0,true);
    assert.ok(Math.abs(j.bend)<=j.limit);
  }
  assert.ok(Math.abs(j.bend)<.001);
});
