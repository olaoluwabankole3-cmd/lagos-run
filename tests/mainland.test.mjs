import test from 'node:test';
import assert from 'node:assert/strict';
import {mainlandState,markets,railPose,rideDuration,stopsML} from '../public/mainland.mjs';
import {districtState,trade,linkDeck} from '../public/quay.mjs';
import {venueAt} from '../public/lekki.mjs';

test('Market freight persists, costs money and only sells once in the other district',()=>{
 let d=districtState();
 const act=(key,id,cash=0)=>trade(d,key,id,720,cash);
 for(const m of markets){
   assert.ok(!act('source',m.id,m.price-1).ok);
   assert.equal(act('source',m.id,m.price).delta,-m.price);
   d=districtState(JSON.parse(JSON.stringify(d)));
   assert.ok(!act('source',m.id,900).ok);
   assert.ok(!act('sell',m.id).ok);
   const dest=markets[1-m.i].id;
   assert.equal(act('sell',dest).delta,m.payout);
   assert.ok(!act('sell',dest).ok);
 }
 assert.equal(d.mainland.deals,2);
});
test('Ticket, groceries and home keys enforce eligibility',()=>{
 const d=districtState();
 const act=(key,id,cash=0)=>trade(d,key,id,720,cash);
 assert.ok(!act('ride','rail0',9).ok);
 assert.equal(act('ride','rail1',10).delta,-10);
 assert.equal(d.mainland.rides,1);
 assert.equal(act('stock','foodML0',20).delta,-20);
 assert.deepEqual(d.bag,['bread']);
 d.bag=Array(8).fill('bread');
 assert.ok(!act('stock','foodML1',50).ok);
 assert.ok(!act('rest','flatML0').ok);
 assert.equal(act('deed','flatML0',1250).delta,-1250);
 assert.ok(!act('deed','flatML0',1250).ok);
 assert.ok(act('rest','flatML0').ok);
 assert.deepEqual(mainlandState({load:'fake',owned:['flatML0','fake','flatML0'],rides:-5}),{load:null,owned:['flatML0'],rides:0,deals:0});
});
test('M1 brakes before opening doors and clears the rails at each end',()=>{
 for(const {i,x} of stopsML){
   let prev=x;
   for(let n=0;n<=rideDuration*60;n++){
     const p=railPose(i,n/60);
     assert.ok(Math.abs(p.x-prev)<=.200001);
     if(Math.abs(p.x-prev)>1e-6)assert.ok(!p.door&&p.walk===1);
     assert.ok(p.door>=0&&p.door<=1);
     prev=p.x;
   }
   assert.equal(prev,stopsML[1-i].x);
   assert.equal(railPose(i,16).walk,0);
 }
});
test('The Mainland road has continuous clearance and both flats have indoor cameras',()=>{
 for(let x=-624;x<=-355;x+=.1)assert.ok(linkDeck(x,580,1.25));
 assert.equal(venueAt(-202,608),'Sabo Court');
 assert.equal(venueAt(-322,608),'Bode Thomas Court');
 assert.equal(venueAt(-202,580),undefined);
});
