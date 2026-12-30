import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceWeather,readWeather} from '../public/weather.mjs';
import {basin,fill,stormState,advanceStorm,quayGrade,streetGrade,wade,resistance,passage,treeBlocks} from '../public/flood.mjs';

test('a short drizzle drains, a downpour backs up and continues running off',()=>{
  const b=basin();
  const run=(seconds,rain)=>{for(let i=0;i<seconds*30;i++)fill(b,1/30,rain,.011)};
  run(60,.5);assert.equal(b.level,0);
  run(18,1);const peak=b.level;assert.ok(peak>.14);
  run(1,0);assert.ok(b.level>peak);
  run(46,0);assert.equal(b.level,0);
});
test('a squall can pass without changing the player weather choice',()=>{
  const b=readWeather({mode:'dry'});
  for(let i=0;i<90;i++)advanceWeather(b,1/30,.065,0,0,600,1);
  assert.equal(b.rain,1);assert.equal(b.mode,'dry');
  for(let i=0;i<90;i++)advanceWeather(b,1/30);
  assert.equal(b.rain,0);assert.ok(b.wetness>0);
});
test('pump speeds drainage and a tripped feeder waits for dry ground and a crew',()=>{
  const a=stormState(),b=stormState();
  const run=(s,rain)=>{for(let i=0;i<s*30;i++)for(const e of [a,b])advanceStorm(e,1/30,rain,4)};
  run(24,1);assert.ok(a.isolated&&!a.grid&&a.fall===1);
  a.safe=a.pumping=true;
  run(6,1);assert.ok(a.level<b.level&&!a.cleared);
  run(18,0);assert.ok(a.cleared&&!a.grid&&!b.cleared);
  a.technician=true;
  run(5,0);assert.ok(!a.grid);
  run(1,0);assert.ok(a.grid);
});
test('dry shelter, wading and bidirectional vehicle drag follow water depth',()=>{
  assert.ok(quayGrade(0,16)>.6&&quayGrade(0,2)<.05);
  assert.ok(streetGrade(0,0)<streetGrade(4,0));
  assert.ok(wade(0)===1&&wade(.45)<wade(.17)&&wade(1)>.15);
  assert.equal(resistance(7,0,.05),7);
  const r=resistance(9,.24,.05);
  assert.ok(r>0&&r<9&&r===-resistance(-9,.24,.05));
});
test('assembly routes consider deep water, fallen trunk and corners',()=>{
  const start={x:16,z:9},end={x:2,z:17};
  const dry=(x,z)=>x>8&&x<12&&z<9?.55:0;
  const path=passage(start,end,(x,z)=>!treeBlocks(x,z,.3),dry);
  assert.deepEqual(path.at(-1),end);
  assert.ok(path.every(({x,z})=>!treeBlocks(x,z,.3)&&!dry(x,z)));
  assert.deepEqual(passage(start,end,(x,z)=>x!==8,()=>0),[]);
});
