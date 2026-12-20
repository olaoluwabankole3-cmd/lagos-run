import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife,repairQuote} from '../public/island.mjs';

function setup(balance,cars=[]){
  let raw=JSON.stringify({balance,cars});
  return ()=>islandLife({getItem:()=>raw,setItem:(_,value)=>raw=value});
}
test('Repairs scale with impact damage and reject invalid or unaffordable quotes',()=>{
  const load=setup(65),life=load();
  for(const v of [NaN,Infinity,-1,0,undefined])assert.equal(life.service(0,'bayRepair',v),false);
  assert.equal(repairQuote(.2),25);
  assert.equal(repairQuote(1),65);
  assert.ok(life.service(0,'bayRepair',.2));
  assert.equal(life.service(0,'bayRepair',1),false);
  assert.equal(load().cash,40);
});
test('Paint stays with its car and factory restoration is free',()=>{
  const load=setup(100,[{finish:998}]),life=load();
  assert.equal(life.car(0).finish,0);
  assert.ok(life.service(0,'paint',3));
  assert.equal(life.service(0,'paint',3),false);
  assert.equal(life.service(0,'paint',1),false);
  assert.equal(load().car(0).finish,3);
  assert.equal(load().car(1).finish,0);
  assert.ok(life.service(0,'paint',0));
  assert.equal(load().cash,10);
  assert.equal(load().car(0).finish,0);
});
test('Quarter tank cannot overfill or overdraw',()=>{
  const load=setup(7,[{fuel:75},{fuel:10}]),life=load();
  assert.ok(life.service(0,'topup'));
  assert.equal(life.service(0,'topup'),false);
  assert.equal(life.service(1,'topup'),false);
  assert.equal(load().car(0).fuel,100);
  assert.equal(load().car(1).fuel,10);
  assert.equal(load().cash,0);
});
