import {test} from 'node:test';
import assert from 'node:assert/strict';
import {passengerState,ticketAction,nextService,shuttlePose,turnaround,arrival} from '../public/terminal.mjs';

test('shuttle checks station, sequence, tag and repeat claims in both directions',()=>{
 let s=passengerState();
 for(const origin of [0,1,1,0]){
   const dest=1-origin,total=s.total;
   assert.ok(ticketAction(s,origin,'check'));
   assert.equal(nextService(s).id,'drop'+origin);
   assert.equal(ticketAction(s,dest,'check'),false);
   assert.equal(ticketAction(s,origin,'land'),false);
   assert.equal(ticketAction(s,dest,'drop'),false);
   assert.ok(ticketAction(s,origin,'drop'));
   assert.equal(nextService(s).id,'gate'+origin);
   s=passengerState(JSON.parse(JSON.stringify(s)));
   assert.equal(ticketAction(s,dest,'claim',s.tag),false);
   assert.ok(ticketAction(s,origin,'land'));
   assert.equal(nextService(s).id,'claim'+dest);
   assert.equal(ticketAction(s,origin,'cancel'),false);
   assert.equal(ticketAction(s,origin,'claim',s.tag),false);
   assert.equal(ticketAction(s,dest,'claim',(s.tag+1)%3),false);
   const tag=s.tag;
   assert.ok(ticketAction(s,dest,'claim',tag));
   assert.equal(ticketAction(s,dest,'claim',tag),false);
   assert.equal(s.total,total+1);
   assert.equal(nextService(s),undefined);
 }
});
test('invalid saved passes and cancelled check-ins do not strand the passenger',()=>{
 const s=passengerState({from:7,stage:'claim',total:-5});
 assert.deepEqual(s,passengerState());
 ticketAction(s,1,'check');ticketAction(s,1,'drop');
 assert.ok(ticketAction(s,1,'cancel'));
 assert.deepEqual(s,passengerState());
});
test('shuttle follows a continuous taxi and flight path with ground clearance',()=>{
 let last=shuttlePose(0);
 for(let n=1;n<=turnaround*60;n++){
   const p=shuttlePose(n/60);
   assert.ok(Math.hypot(p.x-last.x,p.z-last.z,p.h-last.h)<.9);
   assert.ok(p.h>=0&&p.h<=120);
   assert.ok(Number.isFinite(p.bank+p.pitch+p.yaw));
   if(p.h<12)assert.ok(p.x< -730);
   last=p;
 }
 assert.equal(shuttlePose(45).h>90,true);
 assert.equal(shuttlePose(92).h,0);
 assert.deepEqual(last,shuttlePose(arrival));
});
