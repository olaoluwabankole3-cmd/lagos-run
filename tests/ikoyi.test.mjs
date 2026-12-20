import test from 'node:test';
import assert from 'node:assert/strict';
import {districtState,trade,linkDeck} from '../public/quay.mjs';
import {ikoyiTrafficPose,ikoyiLap,marinaAccess} from '../public/lekki.mjs';

test('Ikoyi membership and ownership use separate access paths',()=>{
  const state=districtState({ikoyi:{owned:['oryx','invalid'],member:1}});
  const act=(key,id,cash)=>trade(state,key,id,900,cash);
  assert.equal(marinaAccess(state.ikoyi),false);
  assert.equal(act('rest','oryx',119).ok,false);
  assert.equal(act('deed','oryx',5000).ok,false);
  assert.equal(act('rest','iroko',5000).ok,false);
  assert.equal(act('deed','iroko',2399).ok,false);
  assert.equal(marinaAccess(state.ikoyi),false);
  assert.equal(act('deed','iroko',2400).delta,-2400);
  assert.equal(act('deed','iroko',2400).ok,false);
  assert.equal(act('rest','iroko',0).delta,0);
  assert.ok(marinaAccess(districtState(state).ikoyi));
  state.ikoyi.owned=[];
  assert.equal(act('rest','lagosPearl',180).delta,-180);
  assert.ok(marinaAccess(districtState(state).ikoyi));
});
test('Continuous walk from the bridge to both piers with navigable water on either side',()=>{
  for(let x=-252;x<=-110;x+=.1)assert.ok(linkDeck(x,434,.34));
  for(const x of [-191,-110]){
    for(let z=434;z<=485;z+=.1)assert.ok(linkDeck(x,z,.34));
    for(const dx of [-2,2])assert.ok(!linkDeck(x+dx,481));
    assert.ok(!linkDeck(x,487));
  }
});
test('Hotel traffic follows continuous bends and pulls in at both stops',()=>{
  let prev=ikoyiTrafficPose(0);
  for(let u=.1;u<ikoyiLap*2;u+=.1){
    const p=ikoyiTrafficPose(u);
    assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<.11);
    assert.ok(linkDeck(p.x,p.z,2));
    prev=p;
  }
  for(const t of [12,106])assert.ok(ikoyiTrafficPose(ikoyiLap/2+t).z<428);
});
