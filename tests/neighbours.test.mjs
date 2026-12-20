import test from 'node:test';
import assert from 'node:assert/strict';
import {streetMemory,giveRoutine,walkNeighbour,vehicleRisk,witness,greeting,onDuty} from '../public/neighbours.mjs';
import {islandLife} from '../public/island.mjs';
const clear=()=>false;
const player={x:5,y:0,z:6};
function person(x=0,z=0){
 const p={x,z,yaw:0,phase:0,speed:1.2,avatar:{position:{x,z,y:0,set(x,y,z){Object.assign(this,{x,y,z})}},rotation:{}}};
 giveRoutine(p,clear);return p
}
function tick(p,t,minute=960,talking=false,cars=[]){
 return walkNeighbour(p,[p],cars,player,t,1/60,minute,talking,clear,()=>0)
}
const van={x:.25,z:8,y:0,s:0,c:1,w:1,l:2,speed:9};
test('checks time to reach the pedestrian, direction and deck height',()=>{
 const p=person().avatar.position;
 assert.ok(vehicleRisk(p,[van]).eta<1);
 for(const change of [{speed:0},{speed:-7},{speed:2},{x:4},{y:5}])assert.equal(vehicleRisk(p,[{...van,...change}]),undefined);
 assert.ok(vehicleRisk(p,[{...van,z:-8,speed:-8}]));
});
test('dodges an approaching van during a conversation and stops when safe',()=>{
 const p=person();
 tick(p,0,960,true,[van]);assert.equal(p.mind.activity,'dodge');assert.ok(p.avatar.position.x<0);
 for(let j=1;j<120;j++)tick(p,j/60,960,true);
 assert.equal(p.mind.activity,'chat');assert.ok(p.mind.speed<.05)
});
test('local witnesses scatter or watch, then resume their routine',()=>{
 const crowd=[person(2),person(15),person(30)];
 witness(crowd,{x:0,y:0,z:0},0,'crash',true);
 crowd.forEach(p=>tick(p,0));
 assert.deepEqual(crowd.map(p=>p.mind.activity),['flee','watch','walking']);
 assert.match(greeting(crowd[0],4,960,'Ada'),/Abeg/);
 tick(crowd[0],6);assert.equal(crowd[0].mind.activity,'walking');
 assert.doesNotMatch(greeting(crowd[0],40,960,'Ada')??'',/Abeg/);
});
test('a vendor leaves after closing and cannot sell at a broken stall',()=>{
 const p=person();p.role='vendor';p.stall={broken:false};
 tick(p,0);assert.equal(p.mind.activity,'selling');tick(p,1,1200);assert.equal(p.mind.activity,'returning');
 p.stall.broken=true;assert.equal(onDuty(p,900),false)
});
test('purchases use the correct driver, save the balance and reject duplicate payment',()=>{
 let data;
 const storage={getItem:()=>data,setItem:(k,v)=>data=v};
 const game=islandLife(storage,()=>20);
 game.activity(1,'foot',6,8);
 assert.ok(game.drink(1));assert.equal(game.profile(1).energy,1);assert.equal(game.drink(1),false);
 assert.equal(islandLife(storage,()=>20).cash,10);
 const broke=islandLife(storage,()=>10);broke.activity(0,'foot',7,4);
 assert.equal(broke.drink(0),false);assert.ok(broke.profile(0).energy<1)
});
function book(){
 const data=new Map();
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 return ()=>streetMemory(storage)
}
test('residents remember the right lead and duplicate names stay separate',()=>{
 const load=book(),n=load(),p=person(),q=person(3);
 p.socialId=2;q.socialId=7;p.name=q.name='Amaka';
 const bond=n.connect(p,0);
 bond.meet();assert.ok(bond.checkIn(540));assert.equal(bond.checkIn(580),false);
 assert.equal(bond.checkIn(1340),false);assert.equal(bond.status,'Familiar');
 bond.checkIn(720);
 assert.equal(load().connect(p,0).status,'Trusted');
 assert.equal(n.connect(q,0).status,'New face');
 assert.equal(n.connect(p,1).status,'New face');
});
test('only nearby witnesses remember player incidents and apologies do not restore discounts',()=>{
 const load=book(),n=load(),p=person(),q=person(32);
 p.socialId='vendor';q.socialId='hawker';
 const a=n.connect(p,0),b=n.connect(q,0);
 a.meet();a.buy();a.buy();assert.equal(a.status,'Trusted');
 witness([p,q],{x:1,z:1},0,'crash',false);assert.equal(a.status,'Trusted');
 witness([p,q],{x:1,z:1},1,'takeover',true);
 assert.equal(b.status,'New face');
 const saved=load().connect(p,0);assert.equal(saved.status,'Wary');
 assert.equal(saved.checkIn(750),false);assert.ok(saved.apologise());
 assert.equal(saved.apologise(),false);assert.equal(load().connect(p,0).status,'Met');
});
test('lunch is interrupted by recognition and nearby danger',()=>{
 const p=person(4,6);p.socialId=2;p.role='resident';
 p.route[3]={x:4,z:6};
 tick(p,0,715);assert.equal(p.mind.activity,'lunch');
 const b=book()().connect(p,0);b.checkIn(540);b.checkIn(750);
 tick(p,1,715);assert.equal(p.mind.activity,'recognising');
 tick(p,4,715);assert.equal(p.mind.activity,'lunch');
 witness([p],{x:4,z:5},5,'crash',true);
 tick(p,5.1,715);assert.equal(p.mind.activity,'flee');
 tick(p,10,820);assert.equal(p.mind.activity,'avoiding');
});
