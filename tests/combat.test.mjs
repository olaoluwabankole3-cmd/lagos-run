import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initiative,contactLoad,evasive,begin,fighter,tickFight,impact,pose,facing} from '../public/combat.mjs';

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

test('style changes alter strike timing, cost and arc',()=>{
  const f=fighter();f.style=1;
  begin(f,'jab',f);
  assert.equal(f.move,'body');
  assert.deepEqual(advance(f,52),['body']);
  begin(f,'jab',f);
  assert.equal(f.move,'hook');
  advance(f,17);assert.ok(pose(f).hook>.9);
  assert.ok(Math.abs(f.energy-.79)<1e-6);
  const counter=fighter();counter.style=2;
  impact(counter,true,-1);begin(counter,'jab',counter);
  assert.equal(counter.move,'riposte');
  advance(counter,60);impact(counter,true,1);advance(counter,70);
  begin(counter,'jab',counter);assert.equal(counter.move,'jab');
});

test('a timed grip has one contact and a trip needs sufficient stamina',()=>{
  const f=fighter();
  begin(f,'grab',f);
  assert.deepEqual(advance(f,30),[]);
  assert.ok(pose(f).grip>.99);
  assert.deepEqual(advance(f,45),['grab']);
  assert.equal(begin(f,'trip',{energy:.1}),false);
  assert.ok(begin(f,'trip',f,-1));
  advance(f,36);assert.ok(pose(f).turn<-.9);
  assert.deepEqual(advance(f,60),['trip']);
});

test('swept shoves stop at thin barriers and slide further on wet ground',async()=>{
  const {recoilStep}=await import('../public/combat.mjs');
  function run(drag,dt,wall){
    const p={x:0,z:0,speed:3.55,dx:1,dz:0,drag};
    let hit;
    while(p.speed)hit=recoilStep(p,dt,x=>wall&&x>.55&&x<.61?'metal':null);
    return {hit,x:p.x};
  }
  assert.ok(Math.abs(run(5.1,1/120).x-run(5.1,.1).x)<1e-6);
  assert.ok(run(4,1/120).x>run(5.1,1/120).x);
  const stopped=run(5.1,.3,true);
  assert.ok(stopped.x<=.55&&stopped.hit.contact==='metal'&&stopped.hit.speed>1);
});

test('a committed opponent owns the exchange and a fresh partner can rotate in',()=>{
  const first={...fighter(),team:true,ready:25,distanceToLead:1,last:0,next:0};
  const next={...first,distanceToLead:1.4};
  assert.equal(initiative([first,next],5),first);
  begin(first,'swing',first);
  assert.equal(initiative([first,next],5),null);
  advance(first,112,false,false);
  assert.ok(first.ready>23);
  first.last=5;
  assert.equal(initiative([first,next],6),next);
  next.exposed=7;
  first.stun=.25;
  assert.equal(initiative([first,next],6),null);
});
test('incoming momentum, stamina, injury and blocking affect the reaction',()=>{
  const hard=contactLoad(true,false,1,3,.5);
  const glancing=contactLoad(false,false,1,-3,0);
  const protectedHit=contactLoad(true,true,1,3,.5);
  assert.ok(hard.speed>glancing.speed&&hard.strain>glancing.strain);
  assert.ok(protectedHit.blocked&&protectedHit.speed===0&&protectedHit.strain<hard.strain);
  assert.equal(contactLoad(true,true,.01,3,.5).blocked,false);
});
test('backsteps have a limited timing window and disarms consume energy once',()=>{
  const f=fighter();begin(f,'dodge',f);f.back=true;
  assert.equal(evasive(f),false);advance(f,20);
  assert.ok(evasive(f)&&pose(f).back>.9&&!pose(f).duck);
  advance(f,30);assert.equal(evasive(f),false);
  begin(f,'strip',f);assert.deepEqual(advance(f,65),['strip']);
  assert.ok(Math.abs(f.energy-.82)<1e-6);
});
