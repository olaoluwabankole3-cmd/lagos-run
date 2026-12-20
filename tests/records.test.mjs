import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife,islandRadio} from '../public/island.mjs';
import {districtState,shopTick,trade} from '../public/quay.mjs';

test('legacy saves and invalid shop data do not create inventory or cash',()=>{
  for(const saved of [{},{records:{stock:55,owned:'true',till:1000}}]){
    assert.deepEqual(districtState(saved).records,{owned:false,stock:0,till:0,elapsed:0,vinyl:false,sold:0});
  }
});
test('shop enforces opening hours, cash, ownership and stock capacity',()=>{
 const d=districtState();
 const buy=(action,cash=750,time=540)=>trade(d,action,'records',time,cash);
 assert.ok(!buy('deed',750,539).ok&&!buy('deed',750,1320).ok&&!buy('deed',749).ok);
 assert.ok(!buy('stock').ok&&!buy('takings').ok);
 assert.equal(buy('deed').delta,-750);
 assert.ok(!buy('deed').ok&&!buy('stock').ok);
 shopTick(d.records,1320,900);assert.equal(d.records.sold,0);
 shopTick(d.records,540,900);
 assert.equal(d.records.sold,6);assert.equal(d.records.stock,0);
 assert.equal(buy('takings').delta,270);assert.ok(!buy('takings').ok);
 assert.ok(!buy('stock',59).ok);assert.equal(buy('stock',60).delta,-60);
 assert.equal(d.records.stock,3);
});
test('partial sale progress, stock, wallet and record unlock survive reload',()=>{
 let text=JSON.stringify({balance:810});
 const load=()=>islandLife({getItem:()=>text,setItem:(k,v)=>text=v});
 const life=load();
 for(const action of ['deed','vinyl'])assert.ok(life.trade(action,'records',960,0).ok);
 assert.equal(life.cash,0);life.tradeTime(960,44);life.save();
 const next=load();next.tradeTime(960,1);
 assert.equal(load().district.records.till,45);
 assert.equal(load().district.records.stock,5);
 const radio=islandRadio(()=>next.district.records.vinyl);
 radio.spinRecord();assert.equal(radio.name,'Lagoon Sessions');assert.equal(radio.cycle(),'Radio off');
 assert.ok(!next.trade('vinyl','records',960,0).ok);
 assert.ok(next.trade('takings','records',960,0).ok);
 assert.equal(load().cash,45);assert.equal(load().district.records.till,0);
});
test('a listening preview returns to the previous station without granting the record',()=>{
 const radio=islandRadio(),ctx={currentTime:10};
 const previous=radio.cycle();
 radio.preview(ctx);assert.equal(radio.name,'Lagoon Sessions');
 ctx.currentTime+=12;radio.play(ctx,false);assert.equal(radio.name,previous);
 radio.spinRecord();assert.equal(radio.name,previous);
});
