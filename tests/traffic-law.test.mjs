import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trafficLaw,controlledRoads,parkingRestriction} from '../public/traffic-law.mjs';
import {viLight,viGap} from '../public/victoria.mjs';
import {islandLife} from '../public/island.mjs';
const roads=controlledRoads([{x:0,z:0,phase:0,arms:[{dx:0,dz:1,width:8,line:6,axis:0,name:'Broad Street'}]}]);
const bays=[{name:'Davies',x:55,z:0,yaw:0}];
const base={x:1.5,z:9,length:2,plate:'EKO 101 AL',yaw:0,vx:0,vz:-10,speed:10,time:15};
function cross(t,x=1.5,after=7.5){
  const l=trafficLaw(roads,bays);
  l.drive({...base,time:t,x,z:8.5},.1);
  return l.drive({...base,time:t+.1,x,z:after},.1).ticket;
}
test('Only a forward bumper crossing on red incurs a fine',()=>{
 assert.equal(cross(14).kind,'red');
 assert.equal(cross(3),undefined);
 assert.equal(cross(10),undefined);
 assert.equal(cross(11.94),undefined);
 assert.equal(cross(11.96).kind,'red');
 assert.equal(cross(14,-2),undefined);
 assert.equal(cross(14,1.5,8.1),undefined);
 assert.equal(cross(14,1.5,1),undefined);
});
test('VI pedestrian phases match both the NPC gap and the player stop bar',()=>{
 const l=trafficLaw(roads,bays);
 for(const [time,color] of [[5,'red'],[6,'green'],[19,'amber']])assert.equal(viLight(-47,time),color);
 assert.equal(viGap(48,2),0);
 assert.equal(viGap(45,20,8),Infinity);
 const p={...base,x:-53,z:584,vx:8,vz:0,yaw:-Math.PI/2,length:2.3,time:2,vi:true};
 assert.equal(l.drive(p,.2).light.gap,1);
 assert.equal(l.drive({...p,x:-51.5,time:2.2},.2).ticket.kind,'red');
});
test('Speeding needs observation and duration, with one citation per continuous event',()=>{
 const l=trafficLaw([],[]),tickets=[];
 for(let j=0;j<600;j++){
   const result=l.drive({...base,speed:21,time:j*.1,witness:j>=20},.1);
   if(j<28)assert.ok(!result.ticket);
   if(result.ticket)tickets.push(result.ticket.kind);
 }
 assert.deepEqual(tickets,['speed']);
});
test('A brief slide is forgiven. Sustained wrong-way driving and extreme speed escalate once',()=>{
 for(const extra of [{x:-1.7},{speed:34},{hand:1,vx:7,speed:12}]){
   const l=trafficLaw(roads,[]),events=[];
   for(let i=0;i<30;i++){
     const r=l.drive({...base,z:17,time:i*.1,...extra},.1);
     if(i<10)assert.ok(!r.ticket);
     if(r.ticket)events.push(r.ticket.kind);
   }
   assert.deepEqual(events,['reckless']);
 }
});
test('Parking requires leaving a vehicle in a marked zone through the grace period',()=>{
 const l=trafficLaw(roads,bays);
 assert.equal(parkingRestriction(roads,bays,{x:55,z:7}),'');
 assert.equal(l.park({x:55,z:1},'A'),'Davies bus stop');
 assert.equal(l.parking(19,{x:55,z:1}),undefined);
 assert.equal(l.parking(2,null),undefined);
 assert.equal(l.park({x:1,z:4},'A'),'Broad Street junction');
 assert.equal(l.parking(20,{x:1,z:4}).kind,'parking');
 assert.equal(l.parking(20,{x:1,z:4}),undefined);
});
test('Tickets survive reload, reject insufficient funds and can be paid once',()=>{
 let json,amount=10;
 const load=()=>islandLife({getItem:()=>json,setItem:(_,v)=>json=v},()=>amount);
 const a=load();a.cite({kind:'red',plate:'A',place:'Broad Street'});
 const b=load(),[ticket]=b.tickets;
 assert.equal(b.payTicket(ticket),false);amount=90;
 assert.equal(b.payTicket(ticket),true);assert.equal(b.payTicket(ticket),false);
 assert.equal(load().cash,40);assert.equal(load().tickets.length,0);
});

import {blockedExit} from '../public/traffic.mjs';
test('wait before a blocked exit, clear the junction once committed',()=>{
  const route={distance:100,lights:[{arm:{line:6},at:50}]};
  assert.equal(blockedExit(route,240,2,16),2);
  assert.equal(blockedExit(route,40,2,21),Infinity);
  assert.equal(blockedExit(route,40,4,21),0);
  assert.equal(blockedExit(route,44,2,10),Infinity);
  assert.equal(blockedExit(route,40,2,1),Infinity);
});
