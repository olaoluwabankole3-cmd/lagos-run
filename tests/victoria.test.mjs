import test from 'node:test';
import assert from 'node:assert/strict';
import {viState,viLap,viPose,viGap,clubOpen,hitBeat} from '../public/victoria.mjs';
import {districtState,trade,linkDeck} from '../public/quay.mjs';
import {venueAt} from '../public/lekki.mjs';
test('Victoria Island contracts survive reload, alternate and cannot be redeemed twice',()=>{
 let d=districtState();
 const act=(key,id)=>trade(d,key,id,600,0);
 assert.ok(act('accept','exchange').ok);
 d=districtState(JSON.parse(JSON.stringify(d)));
 assert.equal(act('contract','tide').ok,false);
 assert.equal(act('contract','pepper').delta,140);
 assert.equal(act('contract','pepper').ok,false);
 assert.ok(act('accept','exchange').ok);
 assert.equal(d.vi.target,'tide');
});
test('Valet ownership, restaurant eligibility and invalid saves',()=>{
 const d=districtState();
 assert.equal(trade(d,'valet','arc',0,299).ok,false);
 assert.equal(trade(d,'valet','arc',0,300).delta,-300);
 assert.equal(trade(d,'valet','arc',0,0).delta,0);
 assert.equal(trade(d,'order','tide',0,80,1).ok,false);
 assert.equal(trade(d,'order','tide',0,54,.2).ok,false);
 assert.equal(trade(d,'order','tide',0,55,.2).gain,.95);
 assert.deepEqual(viState({valet:['tide','arc','arc'],target:'pulse',runs:-3,best:13}),{valet:['arc'],target:null,runs:0,best:0});
});
test('Pulse closes at four, respects timing tolerance and awards a single prize',()=>{
 const d=districtState();
 assert.ok(clubOpen(1200)&&clubOpen(239)&&!clubOpen(240));
 assert.ok(hitBeat(1800,0)&&hitBeat(8400,11)&&!hitBeat(1950,0));
 assert.equal(trade(d,'score:12','pulse',600,0).ok,false);
 assert.equal(trade(d,'score:8','pulse',0,0).delta,0);
 assert.equal(trade(d,'score:9','pulse',0,0).delta,200);
 assert.equal(trade(districtState(d),'score:12','pulse',0,0).delta,0);
});
test('Continuous boulevard, indoor cameras, crossings in both directions',()=>{
 for(let x=-144;x<71;x+=.1)assert.ok(linkDeck(x,580,1.2));
 for(let i=0;i<viLap;i+=.1){
   const a=viPose(i),b=viPose(i+.1);
   assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.101&&linkDeck(a.x,a.z,2));
 }
 assert.equal(venueAt(252-91,413),'Lagoon Pearl');
 assert.equal(venueAt(252-18,607),'Pulse VI');
 assert.equal(viGap(48,2),0);
 assert.equal(viGap(48,7),Infinity);
 assert.equal(viGap(viLap/2+48,12),0);
});
