import {test} from 'node:test';
import assert from 'node:assert/strict';
import {incidentDesk,localCaller,stars,pursuitState,description,identified,sector,canDetain,checkpoint} from '../public/pursuit.mjs';
import {witness} from '../public/neighbours.mjs';

test('a nearby adult reports only the incident they witnessed',()=>{
  const point={x:0,y:0,z:0};
  const crowd=[1,2,3,6,40].map(x=>({avatar:{position:{x,y:0,z:0}},phase:0,mind:{}}));
  crowd[0].young=true;crowd[1].riding=true;crowd[2].reacting=true;
  witness(crowd,point,4,'crash',true);
  assert.equal(localCaller(crowd,point,'crash',4),crowd[3]);
  assert.equal(localCaller(crowd,point,'takeover',4),undefined);
  assert.equal(localCaller(crowd,point,'crash',9),undefined);
  crowd[3].reacting=true;
  assert.equal(localCaller(crowd,point,'crash',4),undefined);
});
test('pending reports copy the location, prioritise direct reports and clear on reset',()=>{
  const desk=incidentDesk(),point={x:1,y:0,z:2};
  assert.equal(desk.notify('crash',point,0),undefined);
  desk.notify('crash',point,0,{caller:'Femi'});
  desk.notify('crash',point,.1,{caller:'Kunle'});
  point.x=40;
  assert.equal(desk.pending,1);
  assert.equal(desk.take(1),undefined);
  desk.notify('takeover',point,1,{officer:true,amount:2});
  assert.equal(desk.take(1).amount,2);
  assert.equal(desk.take(2.31).point.x,1);
  desk.notify('alarm',point,5,{caller:'Iya Bola'});
  desk.clear();assert.equal(desk.take(30),undefined);
});
test('both reports and sustained pursuit stop at five stars',()=>{
  const p=pursuitState();p.report(4);
  for(let i=0;i<60*45;i++)p.step(1/60,{visible:true});
  assert.equal(p.s.level,5);
  p.report(2);assert.equal(stars(p.s.level),'★★★★★');
  assert.equal(stars(2),'★★☆☆☆');
});

test('Vehicle changed out of sight requires close identification',()=>{
  const v={x:0,z:16};
  const car=description('car','Gold SUV',2,v);
  v.x=32;
  assert.equal(car.vx,0);
  const bus=description('car','Danfo',2,v);
  assert.equal(identified(car,bus,0,30),true);
  assert.equal(identified(car,bus,2,30),false);
  assert.equal(identified(car,bus,2,5),true);
  assert.equal(identified(car,bus,2,5,true),false);
  assert.equal(identified(car,car,2,50),true);
  assert.equal(identified(car,description('foot',null,2,v),3,12),true);
  assert.equal(identified(car,description('foot',null,3,v),3,12),false);
});
test('Independent search sectors expand around the sighting',()=>{
  const car=description('car','Danfo',2,{x:0,z:12});
  const goals=[0,1,2,3].map(i=>sector(car,i,2));
  assert.equal(new Set(goals.map(p=>JSON.stringify(p))).size,4);
  assert.equal(goals[0].z>0&&goals[1].x>0&&goals[2].x<0&&goals[3].z<0,true);
  const later=sector(car,0,5);
  assert.equal(Math.hypot(later.x,later.z)>goals[0].z,true);
});
test('Checkpoint fits forward street and ignores unsuitable routes',()=>{
  const suspect=description('car','Saloon',0,{x:0,z:20});
  const nodes=[[0,0],[0,120],[0,-120],[-50,88],[50,88],[2,120]];
  const roads=[['pedestrian','Walk',8,[0,1]],['primary','Narrow',3,[0,1]],
    ['primary','Behind',9,[0,2]],['primary','Across',8,[3,4]]];
  assert.equal(checkpoint(nodes,roads,{x:0,z:0},suspect),null);
  roads.push(['primary','Marina',9,[5,0]]);
  const b=checkpoint(nodes,roads,{x:0,z:0},suspect);
  assert.equal(b.name,'Marina');
  assert.equal(Math.abs(b.z-88)<1&&b.dz>0,true);
  assert.equal(checkpoint(nodes,roads,{x:0,z:0},{...suspect,mode:'foot'}),null);
});
test('No remote arrests from behind cover, another floor or a speeding car',()=>{
  const p=pursuitState();p.report(2);
  const tick=(near,stopped=true)=>p.step(.1,{visible:true,near,stopped});
  for(let i=0;i<20;i++){
    tick(canDetain(3,false,0,0));tick(canDetain(3,true,0,4));tick(canDetain(3,true,12,0));
  }
  assert.equal(p.s.hold,0);
  for(let i=0;i<8;i++)tick(canDetain(3,true,1,0));
  for(let i=0;i<4;i++)tick(true,false);
  assert.equal(p.s.hold,0);
  for(let i=0;i<17;i++)tick(canDetain(3,true,1,0));
  assert.equal(p.s.stage,'caught');
});
