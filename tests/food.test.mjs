import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife} from '../public/island.mjs';
import {districtState,trade} from '../public/quay.mjs';

test('Basket is unpaid until a single valid checkout',()=>{
 const d=districtState();
 const buy=(k,cash=28,time=600)=>trade(d,k,'mart',time,cash);
 assert.equal(buy('water').delta,0);
 assert.equal(buy('bread').delta,0);
 assert.equal(buy('checkout',27).ok,false);
 assert.equal(buy('checkout',28,1320).ok,false);
 assert.deepEqual(d.bag,[]);
 assert.equal(buy('checkout').delta,-28);
 assert.deepEqual(d.bag,['water','bread']);
 assert.equal(buy('checkout').ok,false);
});
test('Only paid food survives reload and stamina never exceeds full',()=>{
 let raw=JSON.stringify({balance:100});
 const storage={getItem:()=>raw,setItem:(_,v)=>raw=v};
 let life=islandLife(storage);
 const use=(key,site='bag')=>life.trade(key,site,900,0);
 use('fish','kitchen');use('zobo','mart');
 life=islandLife(storage);
 assert.equal(life.cash,64);
 assert.deepEqual(life.district.basket,[]);
 assert.equal(use('fish').ok,false);
 life.activity(0,'foot',6,5);
 assert.ok(use('fish').ok);
 assert.equal(life.profile(0).energy,1);
 assert.equal(use('fish').ok,false);
 assert.deepEqual(islandLife(storage).district.bag,[]);
});
test('Capacity is shared by groceries and takeaway',()=>{
 const d=districtState({bag:['invalid',...Array(9).fill('nuts')]});
 assert.equal(d.bag.length,8);
 assert.equal(trade(d,'moi','kitchen',600,100).ok,false);
 trade(d,'bread','mart',600,100);
 assert.equal(trade(d,'checkout','mart',600,100).ok,false);
 assert.deepEqual(d.basket,['bread']);
});
