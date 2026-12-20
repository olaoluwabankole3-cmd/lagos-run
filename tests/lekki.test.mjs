import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife} from '../public/island.mjs';
import {lekkiState} from '../public/lekki.mjs';

function save(balance=0){
 let raw=JSON.stringify({balance});
 return ()=>islandLife({getItem:()=>raw,setItem:(_,s)=>raw=s});
}
test('Ember orders alternate between estates and survive reload without repeat payments',()=>{
 const load=save(),act=(id,key)=>load().trade(key,id,800,0).ok;
 assert.ok(act('grill','pack'));
 assert.equal(act('grill','pack'),false);
 assert.equal(act('palm','handover'),false);
 assert.equal(load().cash,0);
 assert.ok(act('coral','handover'));
 assert.equal(act('coral','handover'),false);
 assert.ok(act('grill','pack'));
 assert.ok(act('palm','handover'));
 assert.equal(load().cash,290);
 assert.equal(load().district.lekki.deliveries,2);
 assert.ok(act('grill','pack'));assert.ok(act('grill','cancel'));
 assert.equal(act('coral','handover'),false);
});
test('Villa purchases and sleep respect ownership, site and balance',()=>{
 const load=save(2200),act=(id,key)=>load().trade(key,id,800,0).ok;
 assert.equal(act('palm','deed'),false);assert.equal(act('palmHome','rest'),false);
 assert.ok(act('palmHome','deed'));assert.equal(load().cash,0);
 assert.equal(act('palmHome','deed'),false);assert.equal(act('coralHome','deed'),false);
 assert.ok(act('palmHome','rest'));
 assert.deepEqual(load().district.lekki.owned,['palm']);
 assert.deepEqual(lekkiState({owned:['coral','coral','fake'],deliveries:-3,order:'fake'}),{owned:['coral'],deliveries:0,order:null});
});
test('Shopping shares the existing wardrobe and food bag',()=>{
 const load=save(300),act=(id,key)=>load().trade(key,id,800,1).ok;
 assert.ok(act('adire','buy'));assert.equal(act('adire','buy'),false);
 assert.equal(load().profile(1).outfit,4);assert.equal(load().profile(0).outfit,0);
 for(let i=0;i<8;i++)assert.ok(act('market','bread'));
 assert.equal(act('market','bread'),false);assert.equal(load().cash,20);
 assert.equal(act('grill','meal'),false);
});
