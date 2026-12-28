import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife} from '../public/island.mjs';

function account(initial){
  let json;
  const storage={getItem:()=>json,setItem:(_,value)=>{json=value}};
  return {load:()=>islandLife(storage,()=>initial),expire(){
    const data=JSON.parse(json);data.custody.until=Date.now()-1;
    json=JSON.stringify(data);
  }};
}
test('Arrest survives reload, with a single fine and a single bail debit',()=>{
  const a=account(600);
  let life=a.load();
  const record=life.book(0,3,false,1);
  assert.equal(record.fine,150);
  assert.equal(life.book(0,3,false,1),record);
  life=a.load();
  assert.equal(life.custody.until,record.until);
  assert.equal(life.custody.station,1);
  assert.equal(life.cash,450);
  assert.equal(life.profile(0).reputation,48);
  assert.equal(life.discharge(),false);
  assert.equal(life.bail,145);
  assert.equal(life.discharge(true),true);
  assert.equal(life.discharge(true),false);
  assert.equal(a.load().cash,305);
  assert.equal(a.load().custody,null);
});
test('No cash left still allows timed release',()=>{
  const a=account(8);
  const life=a.load();
  assert.equal(life.book(1,2,false,0).fine,8);
  assert.equal(life.discharge(true),false);
  a.expire();
  assert.equal(a.load().remaining,0);
  assert.equal(a.load().discharge(),true);
  assert.equal(a.load().cash,0);
});
test('Recovery precedes surrender fine and release after expiry is free',()=>{
  const a=account(500),life=a.load();
  life.reportShop('mart',1,true);
  life.handover();
  const record=life.book(1,2,true,0,life.settleShop(true));
  assert.equal(record.seized,145);
  assert.equal(record.fine,50);
  assert.equal(life.cash,450);
  assert.equal(life.remaining<=24,true);
  a.expire();
  assert.equal(a.load().discharge(true),true);
  assert.equal(a.load().cash,450);
  assert.equal(a.load().incident,null);
});

test('Impound requires correct station, ID and release before a single payment',()=>{
  const a=account(500);
  let life=a.load();
  life.book(0,1,false,1,0,0);
  assert.equal(life.heldCar(0).station,1);
  assert.equal(life.verifyCar(0),false);
  assert.equal(life.reclaim(1,0),false);
  a.expire();life=a.load();life.discharge();
  assert.equal(life.reclaim(1,0),false);
  assert.equal(life.verifyCar(1),true);
  assert.equal(a.load().reclaim(1,1),false);
  assert.equal(a.load().reclaim(1,0),true);
  assert.equal(a.load().reclaim(1,0),false);
  assert.equal(a.load().cash,400);
});
test('Interview clearance allows recovery with no cash and survives reload',()=>{
  const a=account(0);
  a.load().book(1,2,true,0,0,5);
  a.expire();a.load().discharge();
  assert.equal(a.load().statement(0,5),false);
  a.load().verifyCar(0);
  assert.equal(a.load().reclaim(0,5),false);
  assert.equal(a.load().statement(0,5),true);
  assert.equal(a.load().reclaim(0,5),true);
  assert.equal(a.load().cash,0);
  assert.equal(a.load().heldCar(5),undefined);
});
