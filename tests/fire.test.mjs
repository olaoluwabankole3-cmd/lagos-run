import {islandLife} from '../public/island.mjs';
import {advanceBody,condition} from '../public/condition.mjs';

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ignite,burn,strongest,escapeRoute,exposure,inhale} from '../public/fire.mjs';

test('fire propagates along adjacent fuel but cannot jump a gap',()=>{
  const f=ignite([[0,0,0],[2,0,0],[4,0,0],[9,0,0]],true);
  for(let i=0;i<480;i++)burn(f,.05,0);
  assert.deepEqual(f.cells.map(c=>c.lit),[true,true,true,false]);
});
test('cooling knocks down fire, leaves residual smoke and prevents reignition',()=>{
  const f=ignite([[0,0,0],[1.7,0,0],[3,0,0]],true);
  for(let i=0;i<240;i++)burn(f,.05,0);
  let target;
  for(let i=0;strongest(f)&&i<300;i++){
    if(!target?.lit)target=strongest(f);
    burn(f,.05,0,target);
  }
  assert.equal(strongest(f),null);
  assert.ok(f.cells.some(c=>c.smoke>.2));
  for(let i=0;i<300;i++)burn(f,.05,0);
  assert.ok(f.clearTime>=15&&f.cells.every(c=>!c.lit&&c.smoke<.01));
});
test('outdoor rain reduces heat and smoke follows the wind',()=>{
  const inside=ignite([[0,0,0]],true),outside=ignite([[0,0,0]],false);
  for(let i=0;i<300;i++)for(const f of [inside,outside])burn(f,.05,1);
  assert.ok(outside.cells[0].heat<inside.cells[0].heat);
  const at=x=>exposure(outside,{x,z:0},[2,0]);
  assert.ok(at(3).smoke>at(-3).smoke);
});
test('exposure builds before coughing, low posture reduces dose and clean air clears it',()=>{
  const breath={dose:0,timer:0},f=ignite([[0,0,0]],true);
  const p={x:1.8,z:0};
  f.cells[0].smoke=1;
  const high=exposure(f,p,[0,0]),low=exposure(f,p,[0,0],true);
  assert.ok(low.smoke<high.smoke);
  let injury=0,count=0;
  for(let i=0;i<180;i++){
    const s=inhale(breath,high,.05);
    if(s.cough)count++;
    injury+=s.injury;
  }
  assert.ok(count>1&&count<10&&injury>0);
  for(let i=0;i<250;i++)inhale(breath,{heat:0,smoke:0},.05);
  assert.equal(breath.dose,0);
});
test('escape route navigates around the counter and avoids a burning aisle',()=>{
  const valid=(x,z)=>Math.abs(x)>3.5||Math.abs(z-5)>.5;
  const path=escapeRoute({x:0,z:8},{x:0,z:0},valid,(x,z)=>x>3&&z>3);
  assert.ok(path.some(p=>p.x<-3.5));
  assert.ok(path.every(({x,z})=>valid(x,z)));
  assert.deepEqual(path.at(-1),{x:0,z:0});
  assert.deepEqual(escapeRoute({x:0,z:8},{x:0,z:0},(x,z)=>Math.abs(z-5)>1),[]);
});

test('small doses survive physics ticks, save per player and allow hospital treatment',()=>{
  let saved;
  const storage={getItem:()=>saved,setItem:(_,v)=>{saved=v}};
  const life=islandLife(storage),body=condition({}),breath={dose:0,timer:0};
  for(let tick=1;tick<=120*5;tick++){
    advanceBody(body,1/120,0);
    life.recover(0,body,1/120,0);
    if(tick%4===0){
      const hit=inhale(breath,{heat:0,smoke:.72},1/30);
      life.expose(0,body,hit.injury);
    }
  }
  assert.ok(body.hurt>.01&&body.hurt<.1);
  life.save();
  const resume=islandLife(storage);
  assert.equal(resume.profile(0).health.injury,body.hurt);
  assert.equal(resume.profile(1).health.injury,0);
  assert.ok(resume.treat(0,body,false)>0);
  assert.equal(resume.treat(0,body,false),0);
  resume.expose(0,body,.0005);
  assert.equal(resume.profile(0).health.treated,false);
});
