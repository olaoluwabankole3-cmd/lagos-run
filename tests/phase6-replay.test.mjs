import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife} from '../public/island.mjs';

test('Three repeatable jobs retain rewards across reloads on one save',()=>{
  let raw=JSON.stringify({story:{stage:'done'},district:{orders:1},air:{stage:'done',partner:'efe'}});
  const load=()=>islandLife({getItem:()=>raw,setItem:(_,value)=>{raw=value;}});
  let balance=0;
  for(let round=0;round<2;round++){
    const ride=load();
    assert.ok(ride.start('ride'));
    assert.ok(ride.step(1,false,0,true,true));
    const fare=450+50*round;
    assert.equal(ride.settle(),fare);
    balance+=fare;
    assert.equal(load().cash,balance);
    for(const [action,site] of [['accept','kitchen'],['collect','catch'],['deliver','kitchen']]){
      assert.ok(load().trade(action,site,960,0).ok);
    }
    balance+=250;
    assert.equal(load().cash,balance);
    const run=load();
    assert.ok(run.airAction('dispatch','efe',0).ok);
    run.tickRun(15);
    assert.ok(run.airAction('finishRun','studio',0).ok);
    balance+=100+10*round;
    assert.equal(load().cash,balance);
  }
});
