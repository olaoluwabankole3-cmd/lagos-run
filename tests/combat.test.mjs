import {test} from 'node:test';
import assert from 'node:assert/strict';
import {begin,fighter,tickFight,impact,pose,facing} from '../public/combat.mjs';

function advance(f,n,guard=false,player=true){
  const events=[];
  for(let i=0;i<n;i++){
    const event=tickFight(f,1/120,guard,player);
    if(event)events.push(event);
  }
  return events;
}
test('a missed strike spends energy and only chains during recovery window',()=>{
  const f=fighter(),body={energy:1};
  assert.ok(begin(f,'jab',body));
  assert.deepEqual(advance(f,20),[]);
  assert.ok(pose(f).reach>.99);
  assert.equal(begin(f,'jab',body),false);
  assert.deepEqual(advance(f,30),['jab']);
  assert.ok(begin(f,'jab',body));
  assert.equal(f.move,'cross');
  assert.deepEqual(advance(f,150),['cross']);
  assert.ok(Math.abs(body.energy-.83)<.001);
  assert.ok(begin(f,'jab',body));
  advance(f,120);
  assert.ok(begin(f,'jab',body));
  assert.equal(f.move,'jab');
  advance(f,60);
  assert.equal(begin(f,'dodge',{energy:.04}),false);
});
test('a guard needs time to close, interrupts cancel contact, NPCs disengage',()=>{
  const f=fighter();
  assert.ok(begin(f,'counter',f));
  advance(f,18);
  impact(f,false,-1);
  assert.deepEqual(advance(f,40),[]);
  advance(f,3,true,false);
  assert.ok(f.guard<.59);
  advance(f,8,true,false);
  assert.ok(f.guard>.59);
  impact(f,true,1);
  assert.equal(f.stun,0);
  advance(f,240,true,false);
  assert.equal(f.ready,0);
});
test('strikes need a reachable target in the forward arc on the same level',()=>{
  const a={x:0,y:0,z:0};
  for(const [x,y,z,expected] of [[0,0,-.95,true],[0,0,-1.5,false],[0,0,.8,false],[.8,0,-.3,false],[0,.9,-.8,false]]){
    assert.equal(facing(a,0,{x,y,z},1),expected);
  }
});
test('draw, discharge, recoil decay, empty trigger and interrupted reload',()=>{
  const f=fighter(1);
  begin(f,'fire',f);
  assert.deepEqual(advance(f,33),[]);
  assert.deepEqual(advance(f,2),['fire']);
  assert.equal(f.ammo,0);
  assert.equal(f.kick,1);
  advance(f,30);
  assert.ok(f.kick<.08);
  begin(f,'fire',f);
  assert.equal(f.move,'reload');
  advance(f,85);
  impact(f,false,1);
  advance(f,60);
  assert.equal(f.ammo,0);
  begin(f,'reload',f);
  assert.deepEqual(advance(f,160),['reload']);
  assert.equal(f.ammo,10);
});
