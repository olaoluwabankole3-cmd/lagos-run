import {test} from 'node:test';
import assert from 'node:assert/strict';
import {incidentDesk,localCaller,stars,pursuitState} from '../public/pursuit.mjs';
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
