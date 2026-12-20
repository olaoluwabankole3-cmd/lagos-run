import test from 'node:test';
import assert from 'node:assert/strict';
import {deckAt,sailing,secondsToDock,centerX,docks,districtState,trade} from '../public/quay.mjs';
import {islandLife} from '../public/island.mjs';

test('A fish run pays once and survives a reload at every stage',()=>{
  let data;
  const storage={getItem:()=>data,setItem:(_,v)=>{data=v;}};
  const load=()=>islandLife(storage);
  const use=(act,shop)=>load().trade(act,shop,960,0).ok;
  assert.equal(use('buy','cloth'),false);
  assert.equal(use('deliver','kitchen'),false);
  assert.equal(use('collect','catch'),false);
  assert.ok(use('accept','kitchen'));
  assert.equal(use('collect','kitchen'),false);
  assert.ok(use('collect','catch'));
  assert.equal(use('accept','kitchen'),false);
  assert.ok(use('deliver','kitchen'));
  assert.equal(use('deliver','kitchen'),false);
  assert.equal(load().cash,250);
  assert.equal(load().profile(0).reputation,53);
  assert.ok(use('deposit','bank'));
  assert.equal(load().district.savings,50);
  assert.ok(use('buy','cloth'));
  assert.equal(use('buy','cloth'),false);
  assert.equal(load().profile(0).outfit,4);
  assert.equal(load().profile(1).outfit,0);
  const a=load();a.profile(0).energy=.2;
  assert.ok(a.trade('meal','kitchen',950,0).ok);
  assert.equal(load().profile(0).energy,1);
  assert.equal(load().cash,40);
  assert.equal(use('deposit','bank'),false);
  assert.ok(use('withdraw','bank'));
  assert.equal(use('withdraw','bank'),false);
  assert.equal(load().cash,90);
});
test('Closed stores reject transactions without losing the cooler or balance',()=>{
  const d=districtState({order:'return',savings:50});
  assert.equal(trade(d,'withdraw','bank',1080,0).ok,false);
  assert.equal(trade(d,'deliver','kitchen',355,0).ok,false);
  assert.equal(d.order,'return');assert.equal(d.savings,50);
  assert.ok(trade(d,'deliver','kitchen',360,0).ok);
});
test('Shuttle timing always leaves time to board and disembark at the opposite pier',()=>{
  for(const i of [0,1])for(let t=0;t<72;t+=.25){
    const departure=t+secondsToDock(t,i);
    assert.equal(sailing(departure).z,docks[i].z);
    assert.equal(sailing(departure+1.6).z,docks[i].z);
    assert.equal(sailing(departure+19.6).z,docks[1-i].z);
  }
  for(const {z} of docks){
    assert.ok(deckAt(centerX,z,.34));assert.ok(!deckAt(centerX+1.9,z,.34));
  }
  assert.equal(deckAt(centerX,306),false);
  assert.equal(deckAt(centerX,405),true);
});
