import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife} from '../public/island.mjs';
import {readCare,recover} from '../public/care.mjs';
import {condition,strike,advanceBody} from '../public/condition.mjs';
function setup(){
  let data;
  const storage={getItem:()=>data,setItem:(_,v)=>{data=v}};
  const load=(money=0)=>islandLife(storage,()=>money);
  const b=condition({});strike(b,16,1);
  load().recover(1,b,0,0);
  return {load,b};
}
test('emergency admission never requires cash and persists per character',()=>{
  const {load,b}=setup(),game=load();
  const fee=game.treat(1,b,true);
  assert.ok(fee>35&&b.hurt>0&&b.hurt<.5);
  assert.equal(game.treat(1,b,true),0);
  assert.equal(game.payHospital(1),0);
  assert.equal(load().profile(0).health.injury,0);
  const partial=load(20);assert.equal(partial.payHospital(1),20);
  assert.equal(partial.cash,0);assert.equal(load().profile(1).health.transport,15);
  const last=load(500);assert.equal(last.payHospital(1),fee-20);
  assert.equal(load(500).payHospital(1),0);
});
test('walk-in treatment excludes transport and fresh injury can be treated again',()=>{
  const {load,b}=setup(),game=load();
  assert.ok(game.treat(1,b,false)>0);
  assert.equal(game.profile(1).health.transport,0);
  strike(b,12,-1);game.recover(1,b,.016,0);
  assert.ok(game.treat(1,b,false)>0);
});
test('rest helps more than sprinting and reset cannot bypass recovery',()=>{
  const {load,b}=setup();load().treat(1,b,false);
  const game=load(),c=game.profile(1).health;
  const runner=readCare(c),body=condition({});
  for(let i=0;i<600;i++){
    advanceBody(body,1/60,0);game.recover(1,body,1/60,0);recover(runner,b,1/60,6);
  }
  assert.ok(c.injury>0&&c.injury<runner.injury);
  game.save();assert.equal(load().profile(1).health.injury,c.injury);
  game.recover(1,body,100,0);assert.equal(body.hurt,0);
});
