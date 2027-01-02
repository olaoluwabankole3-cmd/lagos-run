import test from 'node:test';
import assert from 'node:assert/strict';
import {fabricState,advanceFabric,changeFabric,cuts} from '../public/fabric.mjs';

function simulate(s,seconds,pose,fps=60){
  for(let i=0;i<Math.round(seconds*fps);i++)advanceFabric(s,1/fps,pose);
  return s;
}

test('wind catches free hems, reverses with the wind and decays after entering shelter',()=>{
  const light=simulate(fabricState(3),1,{windX:6});
  const vest=simulate(fabricState(10),1,{windX:6});
  assert.ok(light.move[0]>2*vest.move[0]&&vest.move[0]>0);
  const before=light.move[0];
  advanceFabric(light,1/60,{windX:-6});
  assert.ok(light.move[0]<before&&light.move[0]>0);
  simulate(light,1,{windX:-6});
  assert.ok(light.move[0]<-.025);
  simulate(light,1.6,{windX:-6,shelter:1});
  assert.ok(Math.abs(light.move[0])<.00001);
});

test('a fast stop and a landing preserve momentum for a short time',()=>{
  const suit=simulate(fabricState(9),1,{speed:6});
  const atSpeed=suit.move[1];
  advanceFabric(suit,.02,{speed:0,landing:1});
  assert.ok(suit.move[1]>0&&suit.move[1]<atSpeed&&suit.velocity[2]<0);
  const copy=JSON.stringify(suit);
  advanceFabric(suit,0,{speed:12,rain:1});
  assert.equal(JSON.stringify(suit),copy);
  simulate(suit,2,{});
  // The vertical equilibrium retains the tiny weight of absorbed sweat.
  assert.ok(suit.move.every((x,i)=>Math.abs(x-suit.drive[i])<.00001));
});

test('sweat builds on skin, wicks into a shirt, and dries independently',()=>{
  const s=fabricState(10),other=fabricState(10);
  advanceFabric(s,.15,{effort:1});
  assert.equal(s.sweat,0);
  simulate(s,6,{effort:1});
  assert.ok(s.heat>s.sweat&&s.sweat>s.stain&&s.stain>.1);
  simulate(s,10,{effort:1});
  const shirt=s.stain;
  simulate(s,20,{});
  assert.ok(s.sweat<s.stain&&s.stain>0&&s.stain<shirt);
  assert.equal(other.sweat+other.stain,0);
  const before=s.sweat;
  changeFabric(s);
  assert.equal(s.stain+s.upper+s.lower,0);
  assert.equal(s.sweat,before);
});

test('rain loads shoulders before trousers, umbrellas shield them and floodwater wets the cuffs',()=>{
  const s=simulate(fabricState(0),3,{rain:1,windX:5});
  const shielded=simulate(fabricState(0),3,{rain:1,umbrella:1,windX:5});
  const flooded=simulate(fabricState(0),3,{splash:1});
  assert.ok(s.upper>s.lower&&s.skin>s.upper);
  assert.ok(shielded.upper<.06&&shielded.lower>shielded.upper);
  assert.ok(flooded.lower>.85&&flooded.upper===0);
  assert.ok(Math.abs(s.move[0])<Math.abs(shielded.move[0]));
  const wet=s.upper;
  simulate(s,1,{rain:1,shelter:1});
  assert.ok(s.upper>.8*wet&&s.upper<wet);
  simulate(s,120,{rain:1,shelter:1});
  assert.ok(s.upper<.01&&s.lower<.02);
});

test('all cuts stay bounded across gusts and stalls, independent of frame rate',()=>{
  assert.equal(cuts.length,13);
  for(const id of cuts.keys()){
    const input={speed:4,windX:3,effort:.84,rain:.62,phase:.24};
    const a=simulate(fabricState(id),4,input,30),b=simulate(fabricState(id),4,input,120);
    assert.ok(a.move.every((v,i)=>Math.abs(v-b.move[i])<.0002));
    assert.ok(a.water.every((v,i)=>Math.abs(v-b.water[i])<.003));
    for(const dt of [.14,.04,.78,3.5,1/240,.01]){
      advanceFabric(a,dt,{windX:60,turn:-9,speed:-43,rain:2});
      assert.ok(a.move.every(x=>Math.abs(x)<.079));
      assert.ok(a.water.every(x=>x>=0&&x<=1));
    }
  }
});
