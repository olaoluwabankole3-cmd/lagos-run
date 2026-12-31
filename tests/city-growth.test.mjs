import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceGrowth,phase,price,hours,readDevelopment,projects,capacity} from '../public/city-growth.mjs';
import {districtState,trade} from '../public/quay.mjs';
import {islandLife} from '../public/island.mjs';
const [bread,kit]=projects;
test('both plots follow the existing daylight shifts and open on separate days',()=>{
  const d=readDevelopment();
  advanceGrowth(d,720,60);advanceGrowth(d,1080,780);
  assert.equal(d.bakehouse.built,0);
  advanceGrowth(d,420,3*1440);
  assert.equal(d.bakehouse.built,bread.finish);
  assert.equal(d.showroom.built,1800);
  assert.equal(phase(kit,d.showroom),3);
  assert.ok(hours(bread,d.bakehouse,420)&&!hours(bread,d.bakehouse,1200));
  assert.equal(hours(kit,d.showroom,600),false);
});
test('clock skips, frame ticks and save boundaries produce identical sales, stock and growth',()=>{
  const jump=readDevelopment();let tick=readDevelopment();
  const duration=10*1440+119;
  advanceGrowth(jump,990,duration);
  for(let i=0;i<duration;i++){
    advanceGrowth(tick,(990+i)%1440,1);
    if(i%300===0)tick=readDevelopment(JSON.parse(JSON.stringify(tick)));
  }
  assert.deepEqual(jump,tick);
  for(const p of projects){
    const s=jump[p.id];
    assert.equal(phase(p,s),6);assert.ok(price(p,s)<p.cost);
    assert.ok(s.sales>0&&s.stock<=capacity(p,s)&&s.stock>=0);
  }
});
test('only a paid sale at a linked stall helps finance the building',()=>{
  const d=districtState(),s=d.development.bakehouse;
  assert.equal(trade(d,'stock','foodML0',540,0).ok,false);assert.equal(s.built,0);
  trade(d,'stock','foodML1',540,100);assert.equal(s.built,0);
  trade(d,'stock','foodML0',540,100);assert.equal(s.built,24);
  assert.equal(d.development.showroom.built,0);
});
test('dispatch notes survive reload, reject wrong addresses and pay only once per day',()=>{
  const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
  let life=islandLife(storage);
  const act=(a,id)=>life.trade(a,id,540,0);
  assert.ok(act('dispatch','foodML0').ok);
  life=islandLife(storage);
  assert.equal(life.district.development.parcel,bread.id);
  assert.ok(!act('dispatch',kit.supplier).ok&&!act('unload',kit.id).ok);
  const cash=life.cash;
  assert.ok(act('unload',bread.id).ok);
  assert.ok(!act('unload',bread.id).ok&&!act('dispatch',bread.supplier).ok);
  assert.equal(life.cash-cash,bread.fee);assert.equal(life.district.development.bakehouse.built,150);
  life.develop(1439,1);life.save();life=islandLife(storage);
  assert.ok(act('dispatch',bread.supplier).ok);
});
test('supplies, opening hours and carrying capacity constrain sales',()=>{
 const d=districtState(),s=d.development.showroom;
 const act=(a,minute=600,cash=200)=>trade(d,a,kit.id,minute,cash);
 assert.ok(!act('retail').ok);
 s.built=kit.finish;s.stock=1;
 assert.ok(!act('retail',500).ok&&!act('retail',600,0).ok&&!act('special').ok);
 assert.equal(act('retail').delta,-80);assert.equal(s.stock,0);
 assert.equal(trade(d,'sell','bolts',600,200).delta,190);
 assert.ok(!act('retail').ok);
 advanceGrowth(d.development,600,120);assert.ok(s.missed>0&&s.stock===0);
 assert.ok(trade(d,'dispatch',kit.supplier,730,0).ok&&act('unload').ok);
 assert.equal(s.stock,9);
 s.capital=kit.threshold;assert.equal(act('special').delta,-66);
 assert.equal(s.stock,7);
 assert.ok(!act('retail').ok);assert.equal(s.stock,7);
 const bakery=d.development.bakehouse;
 bakery.built=bread.finish;bakery.stock=3;bakery.capital=bread.threshold;
 d.bag=Array(8).fill('water');
 assert.ok(!trade(d,'special',bread.id,600,50).ok);
 assert.equal(bakery.stock,3);
 d.bag=[];assert.equal(trade(d,'special',bread.id,600,50).delta,-12);
 assert.deepEqual(d.bag,['zobo']);
});
test('footfall raises the next day’s resale price at the destination, with the actual cost carried through saves',()=>{
 const d=districtState(),city=d.development;
 Object.assign(city.bakehouse,{built:bread.finish,today:24});
 Object.assign(city.showroom,{built:kit.finish,stock:3,capital:kit.threshold*3});
 assert.equal(trade(d,'special','showroom',600,100).delta,-58);
 advanceGrowth(city,1439,1);
 const saved=districtState(JSON.parse(JSON.stringify(d)));
 const deal=trade(saved,'sell','bolts',600,0);
 assert.equal(deal.delta,214);assert.match(deal.message,/156 profit/);
 assert.equal(saved.mainland.load,null);
 advanceGrowth(saved.development,1439,1);
 assert.equal(trade(saved,'source','shirts',600,100).delta,-80);
 assert.equal(trade(saved,'sell','bolts',600,0).delta,190);
});
test('corrupt and older saves receive finite, bounded development records',()=>{
 const d=readDevelopment({parcel:'garage',bakehouse:{built:1e20,demand:-1,stock:200,capital:70000}});
 assert.equal(d.parcel,null);assert.equal(d.bakehouse.stock,0);
 assert.equal(d.bakehouse.built,0);assert.equal(phase(bread,d.bakehouse),0);
 assert.deepEqual(d.showroom,readDevelopment().showroom);
});
