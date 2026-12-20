import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife,islandRadio} from '../public/island.mjs';
import {advanceWeather,readWeather} from '../public/weather.mjs';
function memory(){
  let data=null;
  return {getItem:()=>data,setItem:(_,v)=>{data=v;}};
}
test('a partner trip pays once, upgrades one vehicle and persists',()=>{
  const storage=memory();
  const game=islandLife(storage);
  assert.equal(game.service(0,'tune'),false);
  assert.ok(game.start('ride'));
  assert.equal(game.start('express'),false);
  assert.equal(game.step(1,false,0,true,false),false);
  assert.equal(game.settle(),undefined);
  assert.ok(game.step(1,false,0,true,true));
  assert.equal(game.settle(1),450);
  assert.equal(game.settle(),undefined);
  assert.equal(game.trust,1);
  assert.ok(game.service(0,'tune'));
  assert.equal(game.service(0,'tune'),false);
  game.consume(0,100,1);
  assert.ok(game.car(0).fuel<99);
  assert.ok(game.service(0,'fill'));
  const reload=islandLife(storage);
  assert.equal(reload.cash,100);
  assert.equal(reload.profile(1).fares,1);
  assert.equal(reload.profile(0).fares,0);
  assert.ok(reload.car(0).tuned);
  assert.equal(reload.car(1).tuned,false);
  assert.equal(reload.duty,null);
});
test('express counts boarding, records damage, and awards trust only for clean and timely work',()=>{
  const game=islandLife(memory());
  game.start('express');
  game.step(3,true,.12,false,false);
  game.step(23,false,0,true,true);
  assert.equal(game.settle(),175);
  assert.equal(game.trust,0);
  game.start('express');
  game.step(6,false,0,true,true);
  assert.equal(game.settle(),650);
  assert.equal(game.trust,1);
  game.start('express');game.cancel();
  assert.equal(game.settle(),undefined);
  assert.equal(game.cash,825);
});
test('no funds cannot overdraw, an empty car can request a reserve',()=>{
  const game=islandLife(memory());
  game.consume(1,20000,1);
  assert.equal(game.car(1).fuel,0);
  assert.equal(game.service(1,'repair'),false);
  assert.equal(game.service(1,'fill'),false);
  assert.ok(game.service(1,'reserve'));
  assert.equal(game.car(1).fuel,5);
  assert.equal(game.cash,0);
});
test('stamina, training and outfits are independent for each lead',()=>{
  const storage=memory(),game=islandLife(storage);
  for(let t=0;t<240;t++)game.activity(0,'foot',6,.1);
  assert.equal(game.profile(0).energy,0);
  assert.equal(game.profile(1).energy,1);
  game.rest(0);game.dress(0,3);
  const restored=islandLife(storage);
  assert.equal(restored.profile(0).energy,1);
  assert.ok(restored.profile(0).run>140);
  assert.equal(restored.profile(0).outfit,3);
  assert.equal(restored.profile(1).outfit,0);
});
test('after rain dries gradually, default weather retains its original timing',()=>{
  const a=readWeather({wetness:1}),b=readWeather(a);
  advanceWeather(a,22,.007);
  advanceWeather(b,22);
  assert.ok(a.wetness>.8&&a.wetness<1);assert.equal(b.wetness,0);
});
test('radio cycles including silence',()=>{
  const rx=islandRadio(),off=rx.name;
  const first=rx.cycle(),second=rx.cycle();
  assert.notEqual(first,second);assert.equal(rx.cycle(),off);
});
import {boatMotion,showerAt} from '../public/weather.mjs';
test('a shower travels through the map, with a continuous midnight boundary',()=>{
  assert.ok(showerAt(0,0,0)>.99);
  assert.equal(showerAt(500,0,0),0);
  assert.equal(showerAt(0,0,60),0);
  assert.equal(showerAt(0,0,0),showerAt(0,0,1440));
  const weather=readWeather({mode:'showers'});
  advanceWeather(weather,8,.065,0,0,0);assert.equal(weather.wetness,1);
  advanceWeather(weather,3,.065,500,0,0);assert.equal(weather.rain,0);assert.ok(weather.wetness>0);
});
test('storm motion is stronger in open water than in shelter',()=>{
  const sample=(rain,cover)=>boatMotion(-433,225,1.2,1,rain,0,cover);
  for(const axis of ['heave','pitch','roll']){
    assert.ok(Math.abs(sample(1,0)[axis])>Math.abs(sample(1,1)[axis]));
    assert.ok(Math.abs(sample(1,0)[axis])>Math.abs(sample(0,0)[axis]));
  }
});
test('exploration and reputation survive reload and affect only the correct driver',()=>{
  const memoryStore=memory();
  const game=islandLife(memoryStore);game.reputation(0,-13);
  assert.ok(game.explore(0));assert.equal(game.explore(0),false);game.save();
  const resume=islandLife(memoryStore);
  assert.ok(resume.districts.has(0));
  assert.equal(resume.profile(0).reputation,37);assert.equal(resume.profile(1).reputation,50);
});
test('one additional street vehicle can be registered and resold once',()=>{
  const storage=memory();
  const game=islandLife(storage,()=>250);
  assert.equal(game.register('police',0),false);
  assert.ok(game.register('bus',0xe9a923));
  assert.equal(game.register('car',123),false);
  const reloaded=islandLife(storage,()=>250);
  assert.deepEqual(reloaded.registration,{style:'bus',color:0xe9a923});
  assert.equal(reloaded.cash,50);
  assert.ok(reloaded.sell());assert.equal(reloaded.sell(),false);
  assert.equal(reloaded.cash,190);
  assert.equal(islandLife(storage).registration,null);
});
